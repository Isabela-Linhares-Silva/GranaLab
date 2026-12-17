# TASKS-011 - entrar-em-turma

Responsabilidade do arquivo: detalhar apenas o trabalho ainda necessário para que um Aluno autenticado entre em uma turma por meio do código fornecido pelo Mentor, conforme a SPEC-011.

SPEC relacionada: `SPEC-011-entrar-em-turma.md` — RF011.

## Estado identificado antes da implementação

- `frontend/pages/turmas.html` já oferece a tela de turmas do Aluno, o modal de entrada, o campo do código, o envio do formulário e o controle para fechar/cancelar a operação.
- `frontend/resources/js/turmas.js` já exigia sessão e perfil Aluno, consultava as turmas reais por `GET /turmas` com token e tratava o campo vazio. A validação de código existente, duplicidade e vínculo em `sessionStorage` funcionava somente no modo de demonstração. No fluxo real, o formulário informava que a entrada não estava disponível no servidor.
- O serviço de turmas já consultava, para o Aluno autenticado, as turmas associadas por `aluno_turma`. A associação constava no SQL e no DER; porém, ainda não havia entidade/repositório de matrícula nem operação de criação do vínculo no backend.
- A criação de turmas por Mentor e a geração do código pertencem à SPEC-018. Esta funcionalidade deve consultar o código já persistido e não deve gerar nem alterar códigos.
- A API já usa autenticação por token e obtém o usuário do principal autenticado. A identificação do Aluno para a matrícula deve seguir esse padrão, sem confiar em IDs enviados pelo navegador.

## Regras e limites considerados

- Apenas Alunos autenticados entram em turmas; Mentores não podem usar a operação de matrícula.
- Um Aluno pode participar de várias turmas, cada turma pode receber qualquer quantidade de Alunos e não há aprovação do Mentor nem expiração do código.
- O Aluno não pode sair da turma nesta funcionalidade.
- Antes da implementação, a tabela `aluno_turma` permitia referências nulas e não declarava unicidade para o par Aluno–turma. O vínculo precisa impedir duplicidade também em requisições concorrentes.
- A SPEC-018 define os códigos existentes como alfanuméricos de seis caracteres e exclusivos. A entrada apenas verifica um código persistido; não gera outro.
- A rota abaixo é uma proposta para separar a matrícula do endpoint `POST /turmas`, já usado por Mentores para criar turmas: `POST /turmas/entrar`, com corpo contendo somente `codigo`.
- A exceção EX003 (“turma indisponível”) não tem condição de negócio definida enquanto não há limite de alunos, aprovação ou expiração. Turma inexistente deve ser tratada como EX002; não se deve inventar uma regra de indisponibilidade.

## Tarefas

### Back-end

#### T001 - Mapear e proteger a persistência do vínculo Aluno–turma

- Camada: back-end / banco de dados
- Status: Concluída
- Dependências: Nenhuma.
- Critérios de conclusão:
  - Mapear a tabela `aluno_turma` existente na entidade de associação e no repositório, preservando `id_aluno_turma`, `id_aluno`, `id_turma` e os campos já existentes.
  - Manter o ID inteiro compatível com o modelo atual e com o gerador de identificadores do projeto.
  - Exigir referências não nulas para Aluno e turma.
  - Impor unicidade para o par `(id_aluno, id_turma)` no banco, além da verificação no serviço, para impedir vínculos duplicados em chamadas simultâneas.
  - Atualizar `scriptSQLgranalabteste.sql` e a tabela correspondente em `docs/arthitecture/DER.md` somente para refletir essas restrições; não alterar tabelas ou relações fora da matrícula.

#### T002 - Criar contrato de entrada e consultas de matrícula

- Camada: back-end / DTO e repositórios
- Status: Concluída
- Dependências: T001.
- Critérios de conclusão:
  - Criar DTO de entrada contendo apenas o código da turma; não aceitar `id_aluno`, `id_user` ou outro identificador de usuário do cliente.
  - Validar que o código foi informado, permitindo que a operação retorne EX001 para campo ausente ou vazio.
  - Disponibilizar consulta da turma pelo código persistido.
  - Disponibilizar consulta do vínculo existente por Aluno e turma e persistência de um novo vínculo.
  - Reutilizar `TurmaRepository` e os repositórios existentes; não criar consulta de turmas por código em memória ou no navegador.

#### T003 - Implementar serviço transacional para entrada em turma

- Camada: back-end / serviço
- Status: Concluída
- Dependências: T001 e T002.
- Critérios de conclusão:
  - Derivar a identidade do Aluno do usuário autenticado e confirmar que o perfil é Aluno.
  - Validar o código informado e localizar a turma existente; código inexistente ou inválido deve produzir EX002.
  - Verificar se o vínculo já existe antes de inserir; nesse caso, não criar outro vínculo e retornar EX004.
  - Criar o vínculo usando o identificador do Aluno autenticado e da turma localizada, sem aceitar IDs de associação enviados pelo cliente.
  - Gravar o vínculo em transação, sem persistência parcial, e retornar os dados da turma necessários para atualizar a tela.
  - Permitir que o mesmo Aluno participe de várias turmas e que uma turma receba vários Alunos, sem aprovação, limite ou expiração.
  - Não implementar saída da turma nem ações de conteúdo/atividades.

#### T004 - Disponibilizar endpoint autenticado de entrada

- Camada: back-end / controller e segurança
- Status: Concluída
- Dependências: T003.
- Critérios de conclusão:
  - Disponibilizar `POST /turmas/entrar` recebendo o DTO de T002 e delegando a operação ao serviço.
  - Exigir autenticação e permitir a operação somente para o perfil Aluno.
  - Retornar confirmação e dados da turma após a persistência bem-sucedida.
  - Não alterar o comportamento de `GET /turmas` nem o `POST /turmas`, usado pelo Mentor para criar turma.

#### T005 - Padronizar exceções da entrada em turma

- Camada: back-end / tratamento de erros
- Status: Concluída
- Dependências: T003 e T004.
- Critérios de conclusão:
  - Mapear código ausente/vazio para EX001, código inexistente/inválido para EX002 e vínculo já existente para EX004.
  - Mapear falha ao gravar o vínculo para EX005 e falha de comunicação com a API ou banco para EX006, sem expor detalhes internos.
  - Mapear sessão ausente, inválida ou expirada para EX007 e preservar o status HTTP apropriado para autenticação.
  - Mapear tentativas concorrentes de matrícula duplicada para EX004, usando a restrição de unicidade de T001 como garantia final.
  - Não criar resposta de sucesso antes da confirmação da persistência.
  - Não implementar uma condição para EX003 sem regra de indisponibilidade definida; conforme as decisões atuais, não há limite, aprovação nem expiração.

### Front-end

#### T006 - Integrar o formulário existente à API de matrícula

- Camada: front-end
- Status: Concluída
- Dependências: T004.
- Critérios de conclusão:
  - Reutilizar a tela e o modal existentes em `turmas.html`, sem recriar formulário, botão, fluxo de cancelamento ou proteção de acesso já implementados.
  - No fluxo real, enviar `POST /turmas/entrar` com Bearer token e somente o código informado.
  - Remover a mensagem de funcionalidade indisponível e não simular matrícula real com `sessionStorage`.
  - Manter o uso local de `sessionStorage` isolado ao modo de demonstração (`demo=1`).
  - Indicar envio em andamento e impedir submissões repetidas enquanto a solicitação estiver ativa.
  - Não enviar solicitação se o Aluno cancelar/fechar o modal.

#### T007 - Apresentar o resultado da solicitação ao Aluno

- Camada: front-end
- Status: Concluída
- Dependências: T005 e T006.
- Critérios de conclusão:
  - Em sucesso, fechar o modal, informar que a entrada foi realizada e atualizar a lista com os dados confirmados pelo servidor ou por nova consulta autenticada a `GET /turmas`.
  - Em código inválido, vínculo já existente ou falha de persistência/comunicação, exibir mensagem correspondente sem limpar o código digitado, permitindo nova tentativa.
  - Para EX001, destacar que o código é obrigatório; manter também a validação existente no navegador.
  - Em sessão expirada/ausente (EX007/HTTP 401), limpar as credenciais locais e encaminhar o Aluno ao login conforme o padrão das demais telas.
  - Não apresentar a turma na lista nem uma confirmação de matrícula antes de o servidor confirmar o vínculo.

## Cobertura dos critérios da SPEC

| Critério da SPEC-011 | Tarefas responsáveis |
| --- | --- |
| Aluno autenticado acessa e envia o código pela interface existente | T006 |
| Sistema valida código e identifica turma existente | T002, T003 |
| Apenas Aluno autenticado pode solicitar entrada | T003, T004 |
| Persistência do vínculo sem duplicidade | T001, T003, T005 |
| Código inválido ou vínculo prévio não cria associação | T003, T005, T007 |
| Sucesso/erro informado e lista atualizada | T005, T007 |
| Cancelamento não realiza matrícula | T006 |

O estado vazio, o modal, o campo, o envio, o fechamento/cancelamento, a proteção da tela e a consulta `GET /turmas` já existem e não são tarefas de recriação neste arquivo. A simulação atual desses comportamentos serve apenas ao modo de demonstração.
