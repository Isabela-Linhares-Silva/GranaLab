# TASKS-002 - tratando-excecoes
Responsabilidade do arquivo: detalha tarefas de interação para identificar e apresentar erros de validação, autenticação e persistência ao usuário.

SPECs relacionadas: SPEC-001 - Cadastro e login de usuário; SPEC-002 - Gerenciamento de perfil.
Requisitos relacionados: RF001 - Fazer cadastro; RF002 - Efetuar login; RF003 - Gerenciar perfil.

## Análise do estado atual

- O formulário de cadastro contém validações no frontend, mas as mensagens são apresentadas principalmente em uma área geral; nem todas as respostas do backend identificam o campo que precisa de correção.
- O JavaScript procura erros de campo em `errors` ou `fieldErrors`, enquanto `GlobalExceptionHandler` retorna esses dados sob `campos`.
- Parte dos erros de negócio é identificada apenas por texto ou por códigos genéricos, o que dificulta a associação confiável entre a resposta da API e o campo da interface.
- O login precisa distinguir as situações previstas na SPEC-001: e-mail não cadastrado (EX010) e senha incorreta (EX011).
- As integrações de recuperação de senha e de gerenciamento de perfil também precisam apresentar o resultado da operação correspondente, sem confirmar sucesso quando a API retornar erro.

## Tarefas

1. Back-end

Contrato de erros

### T001 - Padronizar erros acionáveis da API para os formulários
- Camada: back-end
- Status: Concluída
- Dependências: T021 (TASKS-001) e T008 (TASKS-002-gerenciamento-de-perfil).
- Critérios de conclusão:
  - Definir e documentar uma estrutura estável de resposta de erro compatível com o contrato existente, contendo código, mensagem e, quando aplicável, erros associados aos campos.
  - Usar nomes de campos compatíveis com os nomes enviados nos DTOs, como `nome`, `email`, `dataNascimento`, `genero`, `senha` e `confirmaSenha`.
  - Associar respostas de cadastro às exceções EX001–EX009 da SPEC-001, incluindo obrigatoriedade, e-mail, domínio, unicidade, data de nascimento, tamanho da senha, espaços e confirmação.
  - Associar respostas de login às situações EX010 e EX011, distinguindo e-mail não cadastrado de senha incorreta, conforme a SPEC-001.
  - Associar erros de perfil aos códigos já definidos para nome duplicado, campos inválidos, avatar inválido e senha atual incorreta.
  - Retornar status HTTP coerentes com a categoria do erro, conforme a arquitetura, sem depender de a interface interpretar textos livres.
  - Não incluir stack traces, mensagens internas do banco, hash de senha ou outros dados sensíveis nas respostas.
  - Retornar uma mensagem segura e identificável para falhas inesperadas ou de persistência, sem indicar sucesso.

#### Contrato de erro implementado

As respostas de erro mantêm os campos já existentes (`sucesso`, `codigo` e `erro`) e acrescentam `campos` apenas quando a resposta puder ser associada a um ou mais atributos do DTO. `erro` contém a mensagem destinada à interface; `codigo` é o identificador estável para tratamento programático. Os nomes em `campos` correspondem às propriedades recebidas pela API.

```json
{
  "sucesso": false,
  "codigo": "EX003",
  "erro": "E-mail já está em uso",
  "campos": {
    "email": "E-mail já está em uso"
  }
}
```

Cadastro usa HTTP 400 para dados inválidos (EX001, EX002, EX004, EX006, EX007, EX008 e EX009), HTTP 409 para e-mail duplicado (EX003) e HTTP 500 para falha de persistência (EX005). Login usa HTTP 404 para e-mail não cadastrado (EX010) e HTTP 401 para senha incorreta (EX011). Erros de perfil mantêm seus códigos existentes e identificam os campos quando aplicável. Falhas inesperadas retornam mensagem genérica sem detalhes internos.

2. Front-end

Cadastro

### T002 - Apresentar validações de cadastro junto aos campos
- Camada: front-end
- Status: Concluída
- Dependências: T001, T025 (TASKS-001) e T026 (TASKS-001).
- Critérios de conclusão:
  - Associar cada erro recebido da API ao campo correspondente do formulário de Aluno ou Mentor.
  - Adaptar o tratamento do frontend ao contrato padronizado da API, incluindo a propriedade `campos` quando ela for usada.
  - Exibir mensagens específicas para os campos obrigatórios, e-mail inválido, domínio inválido, e-mail já utilizado, data inválida, senha fora das regras e confirmação diferente.
  - Marcar visualmente os campos inválidos e direcionar o foco ao primeiro campo com erro.
  - Manter os valores preenchidos após erro do backend para que o usuário possa corrigir apenas o necessário.
  - Remover ou atualizar a mensagem de erro quando o usuário corrigir e reenviar o formulário.
- Arquivos alterados: `backend/granalab/frontend/resources/js/app.js`, `backend/granalab/frontend/pages/cadastro.html`, `backend/granalab/frontend/resources/css/style.css`.

### T003 - Informar claramente o resultado do envio de cadastro
- Camada: front-end
- Status: Concluída
- Dependências: T001 e T026 (TASKS-001).
- Critérios de conclusão:
  - Apresentar confirmação e redirecionar ao login somente quando a API confirmar o cadastro com sucesso.
  - Em conflito de unicidade, indicar se a causa corresponde ao e-mail ou ao nome/nickname, usando o código retornado pela API.
  - Em falha de persistência ou erro inesperado, informar que o cadastro não foi concluído e manter os dados do formulário.
  - Em falha de conexão, apresentar uma mensagem compreensível e permitir nova tentativa sem mostrar detalhes técnicos internos.
- Arquivos alterados: `backend/granalab/frontend/resources/js/app.js`, `backend/granalab/frontend/pages/cadastro.html`.

Login

### T004 - Apresentar erros de login de forma identificável
- Camada: front-end
- Status: Concluída
- Dependências: T001 e T028 (TASKS-001).
- Critérios de conclusão:
  - Apresentar mensagem específica para e-mail não cadastrado (EX010) e senha incorreta (EX011), conforme o código da API.
  - Identificar o campo relacionado quando a resposta indicar um campo específico; caso contrário, apresentar uma mensagem geral junto ao formulário.
  - Manter o e-mail informado após falha e limpar a senha somente conforme o comportamento de interação definido para o formulário.
  - Não armazenar token nem redirecionar o usuário quando a autenticação falhar.
  - Apresentar uma mensagem compreensível para falhas de conexão ou erros inesperados, sem exibir detalhes internos da API.
- Arquivos alterados: `backend/granalab/frontend/resources/js/app.js`, `backend/granalab/frontend/index.html`, `backend/granalab/frontend/resources/css/style.css`.

Recuperação e redefinição de senha

### T005 - Apresentar erros e estados das operações de recuperação de senha
- Camada: front-end
- Status: A fazer
- Dependências: T001, T019 (TASKS-001), T030 (TASKS-001), T031 (TASKS-001) e T032 (TASKS-001).
- Critérios de conclusão:
  - Apresentar mensagens junto ao e-mail, token, nova senha ou confirmação conforme o erro retornado pela API.
  - Diferenciar solicitação de recuperação de senha de redefinição efetivamente concluída.
  - Apresentar confirmação ou redirecionar somente após a API confirmar a operação correspondente.
  - Preservar os valores não sensíveis após falha e não reapresentar senhas após erro.
  - Tratar token inválido/expirado, campos inválidos, senha fora das regras, confirmação diferente, falha de conexão e falha do servidor com mensagens adequadas, quando esses resultados forem definidos pelo backend.
- Arquivos alterados parcialmente: `backend/granalab/frontend/resources/js/app.js`, `backend/granalab/frontend/pages/recuperar-senha.html`, `backend/granalab/frontend/pages/redefinir-senha.html`, `backend/granalab/frontend/resources/css/style.css`; T005 permanece `A fazer` até existir endpoint no back-end que valide o token e atualize a senha.

Gerenciamento de perfil

### T006 - Vincular erros de perfil aos campos e ações correspondentes
- Camada: front-end
- Status: Concluída
- Dependências: T008 (TASKS-002-gerenciamento-de-perfil), T011 (TASKS-002-gerenciamento-de-perfil) e T013 (TASKS-002-gerenciamento-de-perfil).
- Critérios de conclusão:
  - Apresentar erro de nome duplicado junto ao campo de nome/nickname.
  - Apresentar validações de data de nascimento, gênero, instituição/escola e avatar junto ao campo ou controle correspondente.
  - Identificar erro de senha atual, nova senha inválida, reutilizada ou confirmação diferente junto aos campos de senha.
  - Diferenciar erros de validação, conflito e falha de persistência usando o código e o status HTTP retornados pela API.
  - Manter os dados de perfil não salvos quando uma atualização falhar e não apresentar confirmação de sucesso.
  - Apresentar falhas de conexão ou erros inesperados sem apagar os dados digitados nem expor detalhes técnicos.
- Arquivos alterados: `backend/granalab/frontend/resources/js/editarPerfil.js`, `backend/granalab/frontend/pages/editarPerfil.html`, `backend/granalab/frontend/resources/css/style.css`.

Feedback e acessibilidade

### T007 - Tornar mensagens de erro perceptíveis e acessíveis
- Camada: front-end
- Status: Concluída
- Dependências: T002, T004, T005 e T006.
- Critérios de conclusão:
  - Associar mensagens de erro aos campos correspondentes com atributos acessíveis, como `aria-describedby` e `aria-invalid`.
  - Anunciar erros e confirmações por meio de regiões apropriadas para leitores de tela.
  - Manter mensagens visíveis até que sejam corrigidas, substituídas por novo resultado ou dispensadas conforme a interação definida.
  - Diferenciar visualmente erro, aviso e sucesso sem depender somente da cor.
  - Não apresentar uma mesma falha em mensagens conflitantes ou duplicadas na tela.
- Arquivos alterados: `backend/granalab/frontend/resources/js/app.js`, `backend/granalab/frontend/resources/js/editarPerfil.js`, `backend/granalab/frontend/index.html`, `backend/granalab/frontend/pages/cadastro.html`, `backend/granalab/frontend/pages/recuperar-senha.html`, `backend/granalab/frontend/pages/redefinir-senha.html`, `backend/granalab/frontend/pages/editarPerfil.html`, `backend/granalab/frontend/resources/css/style.css`.

