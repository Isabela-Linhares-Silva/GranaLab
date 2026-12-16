# SPEC-004 — Visualizar Conteúdos de uma Categoria Específica

ID: SPEC-004
Requisito relacionado: RF007 — Visualizar conteúdos de uma categoria específica
Funcionalidade: Visualização de conteúdos por categoria
Prioridade: Essencial

# 1. Objetivo
Permitir que o aluno selecione uma categoria de conteúdo e visualize a listagem dos materiais disponíveis nela, facilitando o acesso aos conteúdos de educação financeira oferecidos pela plataforma GranaLab.

# 2. Descrição
O sistema deverá permitir que o aluno acesse uma categoria previamente apresentada na
plataforma e visualize os conteúdos associados a ela.
Após selecionar uma categoria, o sistema deverá consultar os conteúdos vinculados e
apresentar uma listagem com as informações necessárias para identificá-los.
Os conteúdos poderão incluir quizzes, vídeo-aulas, atividades do tipo "Desmonte o Anúncio"
e campanhas educativas, conforme a categoria selecionada e os materiais cadastrados na
plataforma.

# 3. Escopo
Dentro do escopo:
● Selecionar uma categoria de conteúdo.
● Consultar os conteúdos associados à categoria selecionada.
● Apresentar a listagem dos conteúdos disponíveis.
● Permitir que o aluno selecione um conteúdo da listagem para acessá-lo.
Fora do escopo:
● Criar, editar ou excluir conteúdos.
● Criar ou modificar categorias.
● Buscar conteúdos pelo nome.
● Visualizar prévias dos conteúdos.
● Realizar atividades e acompanhar resultados.

Essas funcionalidades são tratadas em outros requisitos do projeto.

# 4. Atores envolvidos
● Aluno: usuário que seleciona uma categoria e visualiza os conteúdos disponíveis
nela.

# 5. Entradas
● Categoria selecionada: categoria escolhida pelo aluno.
● Solicitação de consulta: ação realizada pelo aluno ao acessar uma categoria.

# 6. Regras de negócio
● RN01: Somente alunos autenticados poderão acessar os conteúdos das categorias.
● RN02: O aluno deverá selecionar uma categoria disponível para visualizar seus
conteúdos.
● RN03: O sistema deverá apresentar somente os conteúdos associados à categoria
selecionada.
● RN04: O sistema deverá apresentar apenas conteúdos disponíveis para
visualização.
● RN05: Cada conteúdo deverá possuir informações que permitam sua identificação
na listagem.
● RN06: Caso não existam conteúdos disponíveis na categoria selecionada, o sistema
deverá informar essa condição ao aluno.
● RN07: Ao selecionar um conteúdo, o sistema deverá direcionar o aluno para a
funcionalidade correspondente.

# 7. Fluxo principal
1. O aluno acessa a área de categorias da plataforma.
2. O sistema apresenta as categorias disponíveis.
3. O aluno seleciona uma categoria.
4. O sistema identifica a categoria selecionada.
5. O sistema consulta os conteúdos associados à categoria.
6. O sistema recupera os conteúdos disponíveis.
7. O sistema apresenta a listagem de conteúdos ao aluno.
8. O aluno visualiza os conteúdos apresentados.
9. O aluno seleciona um conteúdo.
10. O sistema direciona o aluno para a funcionalidade correspondente ao conteúdo
selecionado.

# 8. Fluxos alternativos

FA001 — Categoria sem conteúdos disponíveis
1. O aluno seleciona uma categoria.
2. O sistema consulta os conteúdos associados.
3. O sistema identifica que não existem conteúdos disponíveis.
4. O sistema apresenta uma mensagem informando que não há conteúdos nessa
categoria no momento.

FA002 — Aluno retorna às categorias
1. O aluno está visualizando a listagem de conteúdos de uma categoria.
2. O aluno seleciona a opção de voltar.
3. O sistema retorna à área de categorias.

FA003 — Aluno não seleciona um conteúdo
1. O sistema apresenta a listagem de conteúdos.
2. O aluno visualiza as opções disponíveis, mas não seleciona nenhuma.
3. O sistema permanece na listagem da categoria.

# 9. Exceções
● EX001: Categoria selecionada não encontrada.
● EX002: Falha ao consultar os conteúdos associados à categoria.
● EX003: Erro na comunicação com o banco de dados.
● EX004: Conteúdo selecionado indisponível no momento do acesso.
Em caso de erro, o sistema deverá informar o problema ao aluno e evitar apresentar
informações incorretas ou direcionar para conteúdos indisponíveis.

# 10. Pós-condições
Em caso de sucesso:
● A categoria selecionada é identificada pelo sistema.
● Os conteúdos associados são consultados.
● A listagem de conteúdos é apresentada ao aluno.
● O aluno pode selecionar um conteúdo para acessá-lo.
Em caso de falha:
● A listagem não é apresentada corretamente.
● O sistema informa o problema ao aluno.
● O aluno permanece na tela atual ou recebe a opção de tentar novamente.

# 11. Critérios de aceitação
● O aluno autenticado consegue acessar as categorias disponíveis.
● O aluno consegue selecionar uma categoria.
● O sistema identifica corretamente a categoria selecionada.
● O sistema apresenta somente os conteúdos associados à categoria.
● Os conteúdos disponíveis são apresentados em uma listagem.
● O aluno consegue selecionar um conteúdo da listagem.
● O sistema direciona o aluno para a funcionalidade correspondente.
● O sistema informa quando uma categoria não possui conteúdos disponíveis.
● O sistema apresenta mensagens adequadas em caso de falhas na consulta.

# 12. Impactos na arquitetura

Banco de dados:
● Consulta aos registros de conteúdos cadastrados.
● Identificação do relacionamento entre conteúdos e categorias.
● Recuperação das informações necessárias para montar a listagem.

Backend:
● Implementação da consulta de conteúdos por categoria.
● Filtragem dos conteúdos conforme a categoria selecionada.
● Verificação da disponibilidade dos conteúdos.
● Disponibilização dos dados consultados para o frontend.

Frontend:
● Apresentação da listagem de conteúdos da categoria selecionada.
● Exibição das informações de identificação de cada conteúdo.
● Implementação da seleção de conteúdo.
● Opção para retornar à área de categorias.
● Exibição de mensagens de carregamento, ausência de conteúdos ou erros.
A implementação deverá respeitar a arquitetura, as tecnologias e a estrutura de banco de
dados já utilizadas no projeto.

# 13. Pontos pendentes de definição
1. Quais informações deverão aparecer na listagem de cada conteúdo? (Nome, descrição, tipo, duração etc.)
R: Deve aparecer somente o nome da categoria, e a lista de conteúdos daquela categoria com título, quantidade de questões e status indicando se foi "Feito" ou "A fazer"

2. Os conteúdos serão apresentados em ordem alfabética, por data de publicação ou
por algum outro critério?
R: Não existe ordem específica. é como for colocado por nós manualmente.

3. O sistema deverá apresentar todos os conteúdos de uma vez ou utilizar paginação?
R: Todos de uma vez, pois, por enquanto, não são muitos.

4. Os conteúdos indisponíveis ou ainda não publicados deverão aparecer na listagem?
R: Não.

5. A seleção de um conteúdo deverá abrir uma nova página ou iniciar diretamente a
atividade?
R: Iniciar diretamente a atividade. Sem tela intermediária.

6. Cada categoria poderá possuir diferentes tipos de conteúdo?
R: Não. Na categoria "Quizzes" terão apenas quizzes, "Videoaulas" apenas as videoaulas e assim por diante.
