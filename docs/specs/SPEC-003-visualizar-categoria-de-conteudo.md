# SPEC-003 — Visualizar Categorias de Conteúdos

ID: SPEC-004
Requisito relacionado: RF004 — Visualizar categorias de conteúdos
Funcionalidade: Visualização das categorias de conteúdos
Prioridade: Essencial

# 1. Objetivo
Permitir que o aluno visualize as categorias de conteúdos disponíveis na plataforma
GranaLab, facilitando a identificação e o acesso aos materiais e atividades de educação
financeira.

# 2. Descrição
O sistema deverá apresentar ao aluno as categorias de conteúdos disponíveis na
plataforma, organizadas de forma clara para facilitar a navegação.
As categorias previstas são:
● Quizzes: atividades com perguntas para testar os conhecimentos do aluno.
● Vídeo-aulas: conteúdos educativos apresentados em formato de vídeo.
● Desmonte o Anúncio: conteúdos e atividades voltados à análise de anúncios,
identificando estratégias de divulgação e possíveis influências sobre o consumidor.
● Campanhas: conteúdos relacionados às campanhas educativas disponíveis na
plataforma.
Ao selecionar uma categoria, o aluno poderá acessar os conteúdos relacionados a ela,
conforme as funcionalidades previstas nos requisitos correspondentes.

# 3. Escopo
Dentro do escopo:
- Apresentar as categorias de conteúdos disponíveis.
- Identificar cada categoria por seu nome.
- Permitir que o aluno selecione uma categoria.
- Direcionar o aluno para a visualização dos conteúdos associados à categoria
selecionada.

Fora do escopo:
- Criar ou cadastrar novas categorias.
- Editar ou excluir categorias.
- Cadastrar, editar ou excluir conteúdos.
- Buscar conteúdos pelo nome.
- Visualizar prévias dos conteúdos.

Essas funcionalidades são tratadas ou poderão ser detalhadas em outros requisitos.

# 4. Atores envolvidos
- Aluno: usuário que acessa a plataforma para visualizar e selecionar as categorias
de conteúdos.

# 5. Entradas
- Solicitação de visualização: ação realizada pelo aluno ao acessar a área de
categorias.
- Categoria selecionada: escolha realizada pelo aluno entre as categorias
disponíveis.

# 6. Regras de negócio
- RN01: Somente alunos autenticados poderão acessar as categorias de conteúdos.
- RN02: O sistema deverá apresentar as categorias disponíveis na plataforma.
- RN03: As categorias previstas são Quizzes, Vídeo-aulas, Desmonte o Anúncio e
Campanhas.
- RN04: O aluno poderá selecionar uma das categorias apresentadas.
- RN05: Ao selecionar uma categoria, o sistema deverá direcionar o aluno para a área
correspondente.
- RN06: O sistema não deverá apresentar categorias indisponíveis para visualização
pelo aluno.

# 7. Fluxo principal
1. O aluno acessa a plataforma GranaLab.
2. O aluno realiza login.
3. O aluno acessa a área de categorias de conteúdos.
4. O sistema consulta as categorias disponíveis.
5. O sistema apresenta as categorias ao aluno.
6. O aluno visualiza as opções disponíveis.
7. O aluno seleciona uma categoria.
8. O sistema identifica a categoria selecionada.
9. O sistema direciona o aluno para a visualização dos conteúdos relacionados.

# 8. Fluxos alternativos

## FA001 — Nenhuma categoria disponível
1. O aluno acessa a área de categorias.
2. O sistema verifica que não existem categorias disponíveis.
3. O sistema apresenta uma mensagem informando que não há categorias disponíveis
no momento.

## FA002 — Aluno não seleciona uma categoria
1. O sistema apresenta as categorias disponíveis.
2. O aluno decide não selecionar nenhuma opção.
3. O sistema permanece na área de visualização das categorias.

# 9. Exceções
- EX001: Falha ao carregar as categorias disponíveis.
- EX002: Erro na comunicação com o banco de dados.
- EX003: Categoria selecionada indisponível no momento do acesso.

Em caso de erro, o sistema deverá informar o problema ao aluno e evitar o direcionamento
para uma categoria indisponível.

# 10. Pós-condições
Em caso de sucesso:
● As categorias disponíveis são apresentadas ao aluno.
● A categoria selecionada é identificada pelo sistema.
● O aluno é direcionado para a área correspondente.

Em caso de falha:
● As categorias não são apresentadas corretamente.
● O sistema informa o problema ao aluno.
● O aluno permanece na tela atual ou recebe a opção de tentar novamente.

# 11. Critérios de aceitação
● O aluno autenticado consegue acessar a área de categorias.
● O sistema apresenta as categorias disponíveis.
● As categorias previstas no MVP são identificadas corretamente.
● O aluno consegue selecionar uma categoria.
● O sistema direciona o aluno para a categoria selecionada.
● O sistema informa quando não existem categorias disponíveis.
● O sistema apresenta mensagens adequadas em caso de falha no carregamento.

# 12. Impactos na arquitetura
Banco de dados:
● Consulta às categorias cadastradas na plataforma.
● Identificação dos conteúdos associados a cada categoria.
● Utilização dos registros existentes para apresentar as categorias disponíveis.

Backend:
● Implementação da consulta das categorias disponíveis.
● Recuperação das informações das categorias.
● Verificação da disponibilidade das categorias.
● Disponibilização dos dados para o frontend.

Frontend:
● Criação da tela ou seção de categorias.
● Apresentação visual das categorias disponíveis.
● Implementação da seleção de categorias.
● Direcionamento para a área de conteúdos correspondente.
● Exibição de mensagens de carregamento, ausência de categorias ou erros.
A implementação deverá respeitar a arquitetura e as tecnologias já utilizadas no projeto.
1
# 13. Pontos pendentes de definição
1. As categorias serão fixas ou poderão ser cadastradas e modificadas pelo
administrador?
2. Cada categoria será apresentada com uma descrição ou apenas com seu nome?
3. As categorias terão ícones ou imagens para facilitar a identificação?
4. O aluno poderá visualizar todas as categorias ou algumas dependerão de
permissões específicas?
5. Quando uma categoria não possuir conteúdos cadastrados, ela deverá continuar
aparecendo?
6. A seleção de uma categoria deverá abrir uma nova página ou apresentar os
conteúdos na mesma tela?

# Design referente a essa spec:
PDF -> tela-inicial-padrao.pdf
é o modelo de tela esperado