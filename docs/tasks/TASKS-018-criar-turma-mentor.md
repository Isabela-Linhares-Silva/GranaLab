# TASKS-018 - criar-turma-mentor

Responsabilidade do arquivo: detalhar as tarefas necessárias para que um Mentor autenticado crie turmas e receba o código exclusivo gerado pelo sistema, conforme a SPEC-018.

SPEC relacionada: `SPEC-018-criar-turma-mentor.md` — RF018.

## Regra de acesso

Somente uma conta autenticada com perfil **Mentor** pode criar turmas. O perfil Aluno não pode acessar a ação de criação nem criar turmas chamando a API diretamente. A verificação definitiva deve ocorrer no back-end; ocultar botões no front-end não é suficiente.

## Análise do estado anterior à implementação

- `Turma`, `TurmaRepository`, `TurmaService` e `TurmaController` já existem para consultar turmas. O endpoint atual é `GET /turmas`; não há operação de criação.
- A entidade Java `Turma` ainda não mapeia `codigo`. `TurmaResponse` também não retorna esse campo, embora a tela do Mentor espere o código ao listar turmas.
- Na linha de base analisada antes da implementação, `turma.codigo` era `VARCHAR(100) NOT NULL`, sem unicidade, e `turma.titulo` era `VARCHAR(100) NOT NULL`; o DER não marcava o código como único.
- O ID da turma é `INT` sem `AUTO_INCREMENT`; o projeto já dispõe de `IdGeneratorService` e armazena IDs inteiros. A implementação deve manter a compatibilidade com esse modelo.
- `turmasMentor.html` já tem modal, campo, confirmação/cancelamento e apresentação/cópia do código. Porém, `turmasMentor.js` cria registros e códigos somente em modo de demonstração; no uso real, informa que a criação não está disponível.
- O formulário atual limita o nome a 100 caracteres. A SPEC-018 diz que não há limite funcional de caracteres, então esse limite precisa ser removido ou resolvido na persistência sem introduzir um limite de produto.
- O perfil de Mentor já é verificado pela tela, mas a criação ainda precisa validar o perfil pelo contexto autenticado no back-end.

## Consistência e decisões refletidas

- A SPEC usa “professor” em alguns trechos; neste projeto, o perfil equivalente é `Mentor`.
- Nomes de turma podem repetir. Somente o código é único, globalmente, com seis caracteres alfanuméricos.
- O código não expira enquanto a turma existir. Não há limite de quantidade de turmas ou de alunos.
- O `VARCHAR(100)` atual conflita com a ausência de limite funcional para o nome. A tarefa de persistência deve remover o limite de aplicação e adotar um tipo SQL adequado a texto longo, registrando no DER o limite técnico inerente ao MySQL, sem criar um máximo funcional novo.
- A geração do código e a gravação da turma devem formar uma operação atômica: o sistema só confirma a criação depois de persistir uma turma com código válido e exclusivo.
- Permanecem fora destas tarefas: entrar em turma, editar/excluir turma, gerenciar alunos, atribuir atividades e acompanhar desempenho.

## Tarefas

### Back-end

#### T001 - Adequar persistência e mapeamento da turma

- Camada: back-end / banco de dados
- Status: Concluída
- Dependências: Nenhuma.
- Critérios de conclusão:
  - Mapear `codigo` na entidade `Turma` e manter o relacionamento obrigatório com o Mentor responsável.
  - Atualizar o modelo SQL para armazenar códigos com seis caracteres alfanuméricos e impor unicidade global e obrigatoriedade no banco.
  - Remover o limite funcional de 100 caracteres do nome da turma e ajustar o tipo SQL/Mapeamento JPA para texto longo, documentando o limite técnico do banco sem definir limite de produto.
  - Permitir nomes iguais para turmas diferentes e para Mentores diferentes.
  - Manter `id_turma` compatível com o tipo inteiro e com a estratégia de geração de IDs já adotada; não introduzir `AUTO_INCREMENT` sem necessidade justificada.
  - Atualizar `scriptSQLgranalabteste.sql` e a tabela `turma` no DER para refletir as restrições desta SPEC.

#### T002 - Criar estruturas de entrada, resposta e consulta de código

- Camada: back-end
- Status: Concluída
- Dependências: T001.
- Critérios de conclusão:
  - Criar DTO de entrada com o nome da turma (`titulo`), sem receber ID do Mentor ou código do cliente.
  - Criar/adequar DTO de resposta para retornar identificador da turma, nome e código gerado; garantir que `codigo` também possa ser retornado nas consultas do Mentor.
  - Disponibilizar no repositório consulta para verificar se um código já existe.
  - Não criar regra de unicidade para o nome da turma.

#### T003 - Gerar código alfanumérico exclusivo

- Camada: back-end / serviço
- Status: Concluída
- Dependências: T001 e T002.
- Critérios de conclusão:
  - Gerar no back-end um código de exatamente seis caracteres alfanuméricos; não aceitar código recebido do front-end.
  - Verificar unicidade em relação a todas as turmas, não apenas às turmas do Mentor atual.
  - Tratar colisões, inclusive concorrência, usando a restrição única do banco como garantia final e repetindo a geração quando apropriado.
  - Retornar falha de forma controlada se não for possível gerar e persistir um código válido (EX03); nunca apresentar uma criação sem código como concluída.
  - Manter o código válido enquanto a turma existir; não implementar expiração.

#### T004 - Implementar serviço transacional de criação de turma

- Camada: back-end / serviço
- Status: Concluída
- Dependências: T001, T002 e T003.
- Critérios de conclusão:
  - Obter o usuário pelo principal autenticado e confirmar que seu perfil é Mentor; não aceitar `id_mentor` enviado pelo cliente.
  - Validar que o nome foi informado depois de aplicar `trim`; rejeitar valor vazio (EX01), sem impor limite funcional de caracteres.
  - Gerar o ID inteiro de forma compatível com o modelo atual, associar a turma ao Mentor autenticado, gerar código e persistir os dados em uma transação.
  - Em qualquer falha de persistência ou geração, não deixar turma parcialmente criada nem retornar sucesso (EX02/EX03).
  - Permitir múltiplas turmas pelo mesmo Mentor e nomes repetidos.
  - Retornar os dados necessários à confirmação da criação, incluindo o código.

#### T005 - Disponibilizar endpoint autenticado de criação

- Camada: back-end / controller e segurança
- Status: Concluída
- Dependências: T004.
- Critérios de conclusão:
  - Disponibilizar `POST /turmas` para receber o DTO de criação e retornar a turma persistida e seu código.
  - Exigir autenticação e permitir a operação somente ao perfil Mentor (RN01).
  - Responder com erro de acesso para Aluno e usuário não autenticado (EX04), mesmo que chamem a API diretamente.
  - Não alterar o comportamento nem as permissões do `GET /turmas` existente.

#### T006 - Padronizar erros da criação de turma

- Camada: back-end
- Status: Concluída
- Dependências: T003, T004 e T005.
- Critérios de conclusão:
  - Mapear nome ausente/vazio (EX01), falha de persistência (EX02), falha na geração do código (EX03) e falta de autenticação/perfil (EX04) para respostas HTTP e mensagens consistentes com o contrato atual da API.
  - Mapear violação de unicidade do código para nova tentativa de geração ou erro controlado, sem expor detalhes SQL.
  - Não retornar sucesso parcial nem dados de código que não estejam persistidos.

## Plano de implementação do back-end (T001–T006)

O plano partiu do estado anterior à implementação descrito acima. As classes existentes de turma e a consulta `GET /turmas` foram evoluídas, sem recriar essas estruturas. A implementação do back-end está concluída nas tarefas T001–T006; T007–T008 continuam no escopo do front-end.

### T001 - Adequar persistência e mapeamento da turma

- Situação antes da implementação: a tabela e a entidade `Turma` já existiam com `id_turma`, `titulo` e `id_mentor`. O código existia somente como coluna `VARCHAR(100)`, sem unicidade, e não estava mapeado na entidade. O nome estava limitado a `VARCHAR(100)`.
- Plano:
  1. Manter a chave `id_turma INT` e o relacionamento obrigatório com Mentor, respeitando a estrutura atual.
  2. Ajustar `codigo` para armazenamento obrigatório com seis caracteres e restrição `UNIQUE` global no banco.
  3. Remover o limite de produto para `titulo`; usar tipo de texto longo no SQL/JPA e documentar o limite técnico inevitável do tipo escolhido, sem adicionar validação `@Size`.
  4. Atualizar a entidade `Turma` com o campo `codigo` e o mapeamento do nome compatível com o novo tipo SQL.
  5. Atualizar `scriptSQLgranalabteste.sql` e a tabela `turma` no DER, sem alterar as demais relações.
- Arquivos previstos: `backend/granalab/src/main/java/com/example/granalab/model/Turma.java`, `scriptSQLgranalabteste.sql` e `docs/arthitecture/DER.md`.

### T002 - Criar estruturas de entrada, resposta e consulta de código

- Situação: `TurmaResponse` já existe com `idTurma` e `titulo`; `TurmaRepository` já consulta turmas do Aluno e do Mentor. Não existe DTO de criação nem consulta de existência do código.
- Plano:
  1. Criar DTO de entrada contendo apenas `titulo`, com validação de não vazio e sem máximo funcional.
  2. Estender `TurmaResponse` para também incluir `codigo`, em vez de criar um segundo DTO de resposta para a mesma turma.
  3. Adicionar ao repositório existente uma consulta de código (`existsByCodigo`) para verificar colisões.
  4. Preservar os métodos atuais de consulta e seus comportamentos.
- Arquivos previstos: novo DTO em `backend/granalab/src/main/java/com/example/granalab/dto/`, `dto/TurmaResponse.java` e `repository/TurmaRepository.java`.

### T003 - Gerar código alfanumérico exclusivo

- Situação: há geração de código apenas no JavaScript de demonstração; nenhum gerador ou consulta de unicidade está disponível no back-end.
- Plano:
  1. Criar serviço de geração no back-end, reutilizando o alfabeto alfanumérico já usado pelo modo de demonstração quando adequado.
  2. Gerar seis caracteres, consultar `existsByCodigo` e repetir a tentativa em caso de colisão.
  3. Usar a constraint `UNIQUE` do banco como garantia final contra duas requisições concorrentes.
  4. Limitar as tentativas para evitar loop infinito e transformar esgotamento/falha em EX03; não devolver código antes de a persistência concluir.
- Arquivos previstos: novo serviço em `backend/granalab/src/main/java/com/example/granalab/service/`, `TurmaRepository.java` e a constraint já prevista em T001.

### T004 - Implementar serviço transacional de criação de turma

- Situação: `TurmaService` já implementa `consultarDoUsuario` e `UsuarioRepository` já permite localizar a conta autenticada. A criação ainda não existe.
- Plano:
  1. Adicionar operação de criação ao `TurmaService` existente e reutilizar `UsuarioRepository`, `TurmaRepository` e `IdGeneratorService`.
  2. Validar que a conta do principal autenticado existe e tem `TipoPerfil.MENTOR`; o ID do Mentor será derivado do principal, nunca do corpo da requisição.
  3. Aplicar `trim` no nome, rejeitar vazio e não impor limite de caracteres na aplicação.
  4. Gerar `id_turma` usando a mesma estratégia inteira já aplicada pelo projeto (`UUID.hashCode()`), criar o código no serviço T003, preencher o Mentor autenticado e salvar dentro de `@Transactional`.
  5. Retornar a resposta com ID, nome e código persistidos. Em falha, a transação não deve deixar registro parcial.
- Arquivos previstos: `service/TurmaService.java` e `repository/UsuarioRepository.java` (reutilização, sem mudança prevista salvo necessidade descoberta durante a implementação).

### T005 - Disponibilizar endpoint autenticado de criação

- Situação: `TurmaController` já expõe `GET /turmas`; `SecurityConfig` já exige autenticação nas rotas fora de `/auth/**`. Ainda não existe `POST /turmas` nem autorização por tipo de perfil para criar.
- Plano:
  1. Adicionar `POST /turmas` ao controller existente, recebendo o DTO de T002 e o principal `UsuarioAutenticado`.
  2. Delegar a criação a `TurmaService`; retornar `201 Created` com o DTO persistido.
  3. Manter `GET /turmas` inalterado.
  4. Reaproveitar a exigência global de autenticação em `SecurityConfig`; a verificação de Mentor ocorre no serviço, inclusive para chamadas diretas de Aluno.
- Arquivos previstos: `controller/TurmaController.java`; `SecurityConfig.java` somente se a revisão confirmar que a regra atual não protege a nova rota.

### T006 - Padronizar erros da criação de turma

- Situação: `GlobalExceptionHandler` já traduz `ErroApiException` e trata violações de integridade de forma geral. Não há erros de domínio para criação de turma.
- Plano:
  1. Lançar erro de domínio `EX01`/HTTP 400 para nome ausente ou vazio.
  2. Responder `EX04`/HTTP 401 para ausência de autenticação e HTTP 403 para usuário autenticado com perfil Aluno.
  3. Mapear falhas de persistência para EX02 e falha de geração/esgotamento de tentativas para EX03, sem expor SQL ou detalhes internos.
  4. Tratar colisão concorrente de código com nova geração quando a transação permitir; caso contrário, retornar erro controlado EX03, sem sucesso parcial.
- Arquivos previstos: `exception/GlobalExceptionHandler.java`, `exception/ErroApiException.java` ou exceções de domínio específicas, e `service/TurmaService.java`/serviço de código.

### Ordem de execução e validação

1. T001 atualiza o modelo físico e Java; T002 adiciona o contrato e a consulta de código.
2. T003 passa a gerar códigos sobre a constraint única de T001.
3. T004 implementa a operação de domínio transacional e a autorização de Mentor.
4. T005 expõe o endpoint sem alterar o `GET /turmas` existente.
5. T006 fecha o contrato de erros para falhas de validação, acesso, código e persistência.
6. Validar compilação e integração do endpoint com requests autenticadas de Mentor/Aluno e uma consulta direta ao banco para conferir persistência e unicidade.

## Plano de implementação do front-end (T007–T008)

A revisão encontrou o modal de criação já existente na página do Mentor, mas limitado a 100 caracteres e conectado apenas ao modo de demonstração. O modo real já consulta `GET /turmas` com o token salvo em `sessionStorage`; o endpoint `POST /turmas` está disponível no back-end.

### T007 - Adequar acesso e formulário de criação para Mentor

- Plano: preservar a proteção de acesso da página e os controles atuais do modal; validar o nome após `trim`; retirar o limite de 100 caracteres; manter a criação local exclusivamente quando a página estiver em modo de demonstração.
- Implementação: executada em `backend/granalab/frontend/pages/turmasMentor.html` e `backend/granalab/frontend/resources/js/turmasMentor.js`.
- Status: Concluída.

### T008 - Integrar a criação à API e apresentar confirmação/código

- Plano: enviar `POST /turmas` com Bearer token e somente `{ titulo }`; bloquear envios simultâneos e indicar carregamento; mapear EX01–EX04 para mensagens ao Mentor; preservar o conteúdo do formulário em caso de falha; incluir a resposta persistida na lista e apresentar seus detalhes e código para cópia após sucesso.
- Implementação: executada em `backend/granalab/frontend/resources/js/turmasMentor.js`; reutiliza a tela de detalhes e o controle de cópia já existentes.
- Status: Concluída.

### Front-end

#### T007 - Adequar acesso e formulário de criação para Mentor

- Camada: front-end
- Status: Concluída
- Dependências: Nenhuma.
- Critérios de conclusão:
  - Manter a opção e o modal de criação disponíveis somente na área do Mentor autenticado.
  - Não exibir ação de criação em `turmas.html` para Aluno; tentativa de acesso direto deve retornar ao fluxo apropriado.
  - Manter as ações existentes de abrir, cancelar e fechar o modal; cancelar não deve enviar requisição nem criar registro.
  - Validar o preenchimento do nome antes do envio e remover `maxlength="100"` e a validação correspondente de 100 caracteres, pois a SPEC não define limite funcional.
  - Não gerar ID ou código no navegador para uma turma real.

#### T008 - Integrar a criação à API e apresentar confirmação/código

- Camada: front-end
- Status: Concluída
- Dependências: T005 e T007.
- Critérios de conclusão:
  - Enviar `POST /turmas` com o token de autenticação e somente o nome informado pelo Mentor.
  - Exibir carregamento e impedir submissões duplicadas enquanto a requisição estiver em andamento.
  - Em sucesso, atualizar a lista de turmas com a resposta persistida e apresentar confirmação com o código retornado pelo servidor.
  - Manter a ação de copiar o código e mostrar feedback após a cópia.
  - Em erro de validação, autorização, persistência ou geração, apresentar mensagem adequada no formulário e preservar o nome digitado quando a criação não for concluída.
  - Remover, para contas reais, o fluxo de criação local em `sessionStorage`; manter eventual modo de demonstração isolado do fluxo autenticado.

## Revisão de cobertura dos critérios da SPEC

| Critério da SPEC-018 | Tarefas responsáveis |
| --- | --- |
| Somente Mentor autenticado pode criar turma | T004, T005, T007 |
| Nome obrigatório e validado | T004, T006, T007, T008 |
| Turma persistida associada ao Mentor autenticado | T001, T004, T005 |
| Código alfanumérico de seis caracteres gerado automaticamente e único | T001, T002, T003, T004 |
| Confirmação e código apresentados ao Mentor e disponíveis para cópia | T002, T008 |
| Erros impedem confirmação falsa ou gravação parcial | T004, T006, T008 |
| Código permanece válido enquanto a turma existir | T001, T003 |

O acesso do Aluno por código pertence à RF011 e não é implementado neste arquivo.
