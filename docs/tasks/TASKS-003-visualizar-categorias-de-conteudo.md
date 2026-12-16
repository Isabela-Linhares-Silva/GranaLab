# TASKS-003 - visualizar-categorias-de-conteudo

Responsabilidade do arquivo: detalhar o trabalho necessário para apresentar as quatro categorias fixas do GranaLab e permitir que o usuário selecione uma categoria na tela atual.

SPEC relacionada: `SPEC-003-visualizar-categoria-de-conteudo.md` — RF004. A visualização dos conteúdos de uma categoria específica será detalhada na próxima SPEC.

## Decisões de escopo aplicadas

- O catálogo do MVP contém exatamente **Quizzes**, **Videoaulas**, **Desmonte do Anúncio** e **Turmas**. Campanhas não faz parte do MVP.
- As categorias são fixas. Sua carga inicial é feita diretamente no banco/script SQL; a aplicação não terá operações de criação, edição ou remoção de categorias.
- Selecionar uma categoria atualiza a área de conteúdo na mesma tela. A apresentação dos conteúdos em si será especificada posteriormente.
- Até a tela de conteúdo específica ser implementada, os cards que ainda não possuem destino podem manter `href="#"`, como no menu atual.
- A categoria **Turmas** tem comportamento por perfil: Aluno consulta as turmas às quais está associado; Mentor consulta as turmas que criou.
- A regra de acesso por perfil registrada neste arquivo incorpora as decisões mais recentes do projeto para a categoria Turmas.

## Análise do estado atual

- `backend/granalab/frontend/pages/menu.html` já apresenta os quatro cards decididos, com títulos e imagens: Quizzes, Videoaulas, Desmonte do Anúncio e Turmas. O conteúdo está estático; Quizzes aponta para `quizzes.html` e os outros cards usam `href="#"`, comportamento provisório aceito enquanto seus destinos não forem implementados.
- `backend/granalab/frontend/resources/css/style.css` já contém estilos para a grade e os cards de categoria.
- `scriptSQLgranalabteste.sql` cria `categoria` (`id_categoria`, `titulo`, `descricao`), as tabelas `turma` e `aluno_turma`, as relações de associação e já inclui a carga inicial das quatro categorias.
- O back-end já possui entidades, repositórios, serviços e endpoints autenticados para consultar as categorias e as turmas do usuário.
- O menu ainda não consulta categorias dinamicamente, não atualiza a área corrente ao selecionar uma categoria e não carrega turmas segundo o perfil autenticado.
- O PDF `docs/design/tela-inicial-padrao.pdf` mostra a composição horizontal para desktop e a composição vertical para celular. As duas versões exibem as mesmas quatro categorias, textos de apoio, ícones e cores: ciano para Quizzes, amarelo para Videoaulas, roxo para Desmonte do Anúncio e verde para Turmas. A versão mobile empilha os cards verticalmente; não é uma alternativa de layout ainda pendente de escolha.

## Pontos de consistência e dependências

- As decisões de escopo estão definidas: quatro categorias fixas, sem CRUD; seleção na tela atual; placeholders `href="#"` permitidos enquanto os conteúdos correspondentes não estiverem implementados; e consulta de Turmas de acordo com o perfil. Não há pendência de decisão para essas tarefas.
- A SPEC-003 ainda diverge do escopo aprovado em dois pontos de conteúdo: seu cabeçalho informa `ID: SPEC-004`, e o texto lista Campanhas/restringe o acesso a Alunos. Essa divergência documental não altera as decisões de implementação registradas aqui, mas a SPEC precisará ser sincronizada em revisão própria.
- O esquema existente já permite obter as turmas do Aluno por `aluno_turma` e as turmas do Mentor por `turma.id_mentor`; portanto, as tarefas não dependem de mudança no modelo do banco.
- As listagens de conteúdos de Quizzes, Videoaulas e Desmonte do Anúncio permanecem dependentes da próxima SPEC. Os `href="#"` atuais podem ser mantidos até que esses destinos sejam definidos.
- Não há tarefa de CRUD de categorias neste arquivo.

## Tarefas

### Back-end

#### T001 - Inicializar o catálogo fixo de categorias

- Camada: banco de dados
- Status: Concluída
- Dependências: Nenhuma.
- Critérios de conclusão:
  - Usar a tabela `categoria` já existente, sem criar tabela ou alterar o modelo.
  - Inserir exatamente as quatro categorias do MVP: Quizzes, Videoaulas, Desmonte do Anúncio e Turmas.
  - Não inserir Campanhas.
  - Fazer a carga diretamente por SQL, com identificadores estáveis e sem lógica de CRUD na aplicação.
  - Não inventar conteúdo para a coluna opcional `descricao`; ela pode ficar nula até que a decisão de persistir as descrições do design seja especificada.

#### T002 - Disponibilizar consulta autenticada das categorias fixas

- Camada: back-end
- Status: Concluída
- Dependências: T001 e mecanismo de autenticação existente.
- Critérios de conclusão:
  - Disponibilizar consulta REST autenticada que retorne identificador e título das quatro categorias fixas.
  - Obter a identidade pelo contexto autenticado e validar a conta, sem confiar em identificador ou perfil enviado pelo cliente.
  - Retornar as quatro categorias para ambos os perfis autenticados, Aluno e Mentor. O perfil não deve filtrar o catálogo.
  - Não criar endpoints para criar, editar ou excluir categorias.
  - Diferenciar lista vazia de falha de consulta; a falha não deve ser convertida em resposta vazia.

#### T003 - Consultar turmas conforme o perfil autenticado

- Camada: back-end
- Status: Concluída
- Dependências: mecanismo de autenticação existente e categoria Turmas disponível em T001/T002.
- Critérios de conclusão:
  - Para Aluno, consultar somente as turmas relacionadas ao seu registro em `aluno_turma`.
  - Para Mentor, consultar somente as turmas cujo `id_mentor` corresponde ao mentor autenticado.
  - Derivar a identidade e o perfil do contexto autenticado; não aceitar o ID do aluno ou mentor como autoridade enviado pelo cliente.
  - Reutilizar as entidades e relações existentes no modelo, sem alterar o banco para esta tarefa.
  - Restringir esta tarefa à consulta das turmas exibidas pela categoria; criação, edição, participação e demais ações de turma não fazem parte dela.

### Front-end

#### T004 - Integrar os cards do menu ao catálogo de categorias

- Camada: front-end
- Status: Em andamento
- Dependências: T002.
- Critérios de conclusão:
  - Carregar os títulos e identificadores da API em vez de manter os títulos como fonte de dados fixa no HTML.
  - Apresentar exatamente Quizzes, Videoaulas, Desmonte do Anúncio e Turmas, sem Campanhas.
  - Reutilizar os estilos e imagens já existentes sempre que compatíveis com o PDF de design.
  - Usar texto seguro na renderização.
  - Não manter cards estáticos como fallback se a consulta falhar ou retornar vazia.
  - Usar os textos de apoio apresentados no PDF como referência visual/copy dos cards, sem torná-los requisito de dados da API enquanto a SPEC não determinar persistência de descrições.

#### T005 - Atualizar a área atual conforme a categoria selecionada

- Camada: front-end
- Status: Em andamento
- Dependências: T003 e T004.
- Critérios de conclusão:
  - Selecionar uma categoria deve atualizar a área de conteúdo na mesma tela, sem exigir navegação para uma nova página.
  - Para Turmas, carregar e apresentar a resposta de T003, que já é filtrada pelo perfil autenticado.
  - Para as outras categorias, manter provisoriamente os destinos `href="#"` enquanto as telas/listagens específicas não forem implementadas na próxima SPEC; não criar a funcionalidade futura nesta tarefa.
  - Não apresentar uma categoria que não tenha sido retornada pela API.
  - Não implementar busca, prévia ou gestão de conteúdos.

#### T006 - Apresentar carregamento, lista vazia e falhas

- Camada: front-end
- Status: A fazer
- Dependências: T002, T003 e T004.
- Critérios de conclusão:
  - Exibir estado de carregamento enquanto categorias ou turmas são consultadas.
  - Para lista vazia, informar que não há categorias ou turmas disponíveis no momento, conforme o contexto.
  - Para falha de comunicação ou carregamento, exibir mensagem compreensível e opção de tentar novamente.
  - Permanecer na tela atual em caso de falha e não apresentar dados estáticos como se fossem resposta da API.
  - Diferenciar visualmente carregamento, lista vazia e erro.

#### T007 - Proteger e tornar acessível a seleção de categorias

- Camada: front-end
- Status: A fazer
- Dependências: T002, T004 e T005.
- Critérios de conclusão:
  - Direcionar usuários sem sessão válida ao login.
  - Apresentar as quatro categorias tanto para Aluno quanto para Mentor; aplicar diferenças de comportamento somente após a seleção, sem substituir a autorização obrigatória no back-end.
  - Permitir selecionar cards por teclado e fornecer nome acessível para cada ação.
  - Se o usuário não selecionar categoria, manter a tela atual (FA002).
  - Não iniciar atualização da área de conteúdo antes da identificação de uma categoria válida.

## Revisão de cobertura dos critérios

| Critério funcional | Tarefas responsáveis |
| --- | --- |
| Catálogo fixo com as quatro categorias do MVP | T001, T002, T004 |
| Aluno e Mentor visualizam as quatro categorias | T002, T004 |
| Aluno seleciona uma categoria | T005, T007 |
| Seleção atualiza a área na tela corrente | T005 |
| Aluno vê somente as turmas às quais está associado | T003, T005 |
| Mentor vê as turmas que criou ao acessar Turmas | T003, T005, T007 |
| Lista vazia e falhas são informadas adequadamente | T002, T003, T006 |
| Categorias não podem ser gerenciadas pelo sistema | T001, T002 |

A cobertura da seleção e da consulta de Turmas não inclui a implementação das listagens de quizzes, videoaulas ou Desmonte do Anúncio. Essas telas serão definidas pela próxima SPEC. A regra de perfil para Turmas e os nomes canônicos precisam ser refletidos na SPEC-003 para eliminar a divergência documental.
