# SPEC-011 — Entrar em Turma

ID: SPEC-011
Requisito relacionado: RF011 — Entrar em turma
Funcionalidade: Entrada de aluno em turma
Prioridade: Essencial

# 1. Objetivo
Permitir que o aluno entre em uma turma existente na plataforma GranaLab por meio da
inserção de um código de identificação fornecido pelo professor responsável pela turma.

# 2. Descrição
O sistema deverá disponibilizar ao aluno uma funcionalidade para ingressar em uma turma
por meio de um código específico.
Para realizar essa ação, o aluno deverá estar cadastrado e autenticado na plataforma. Ao
informar o código da turma, o sistema deverá verificar se ele é válido e corresponde a uma
turma existente.
Após a validação, o sistema deverá permitir a entrada do aluno na turma, vinculando sua
conta à turma selecionada.
# 3. Escopo
Dentro do escopo:
● Disponibilizar uma opção para entrar em uma turma.
● Permitir que o aluno informe o código da turma.
● Validar o código informado.
● Verificar a existência da turma correspondente.
● Vincular o aluno à turma após a validação.
● Informar ao aluno se a entrada na turma foi realizada com sucesso.

Fora do escopo:
● Criar novas turmas.
● Gerar ou modificar códigos de turma.
● Atribuir atividades às turmas.
● Visualizar atividades disponibilizadas na turma.
● Gerenciar alunos e informações da turma.
Essas funcionalidades são tratadas em outros requisitos do projeto.

# 4. Atores envolvidos
● Aluno: usuário cadastrado e autenticado que deseja entrar em uma turma.
● Professor: responsável pela turma e pelo fornecimento do código de acesso aos
alunos.

Observação: o professor participa indiretamente dessa funcionalidade, fornecendo o código
necessário para a entrada do aluno.

# 5. Entradas
● Identificação do aluno: informações da conta autenticada.
● Código da turma: código informado pelo aluno para identificar a turma desejada.
● Comando de confirmação: ação realizada pelo aluno para enviar o código e
solicitar a entrada na turma.

# 6. Regras de negócio
● RN01: Somente alunos cadastrados e autenticados poderão entrar em uma turma.
● RN02: O aluno deverá informar um código de turma para solicitar a entrada.
● RN03: O código informado deverá corresponder a uma turma existente na
plataforma.
● RN04: O sistema deverá verificar a validade do código antes de permitir a entrada.
● RN05: Após a validação do código, o sistema deverá vincular o aluno à turma
correspondente.
● RN06: O sistema não deverá permitir que o aluno entre em uma turma utilizando um
código inválido.
● RN07: O sistema deverá informar ao aluno o resultado da solicitação de entrada.

# 7. Fluxo principal
1. O aluno acessa a plataforma GranaLab.
2. O aluno realiza login com sua conta cadastrada.
3. O aluno acessa a opção de entrar em uma turma.
4. O sistema apresenta um campo para inserção do código.
5. O aluno informa o código fornecido pelo professor.
6. O aluno confirma a solicitação de entrada.
7. O sistema recebe o código informado.
8. O sistema verifica se o código corresponde a uma turma existente e válida.
9. O sistema identifica a turma correspondente.
10. O sistema vincula o aluno à turma.
11. O sistema apresenta uma mensagem confirmando a entrada na turma.

# 8. Fluxos alternativos

FA001 — Código inválido
1. O aluno informa um código de turma.
2. O sistema verifica o código.
3. O sistema identifica que o código não corresponde a uma turma válida.
4. O sistema apresenta uma mensagem informando que o código é inválido.
5. O aluno poderá informar outro código.

FA002 — Aluno já participa da turma
1. O aluno informa o código de uma turma.
2. O sistema valida o código.
3. O sistema identifica que o aluno já está vinculado àquela turma.
4. O sistema informa que o aluno já faz parte da turma.
5. O sistema não realiza um novo vínculo.

FA003 — Aluno cancela a operação
1. O aluno acessa a funcionalidade de entrada em turma.
2. O aluno informa ou não o código.
3. O aluno seleciona a opção de cancelar.
4. O sistema encerra a operação sem realizar o vínculo.
5. O aluno retorna à tela anterior.

# 9. Exceções
● EX001: Campo do código não preenchido.
● EX002: Código de turma inexistente ou inválido.
● EX003: Turma indisponível para receber novos alunos.
● EX004: Aluno já vinculado à turma.
● EX005: Falha ao realizar o vínculo entre aluno e turma.
● EX006: Erro na comunicação com o sistema ou banco de dados.
● EX007: Sessão de autenticação inválida ou expirada.
Em caso de erro, o sistema deverá apresentar uma mensagem informativa e impedir a
realização de vínculos incorretos.

# 10. Pós-condições
Em caso de sucesso:
● O código informado é validado.
● A turma correspondente é identificada.
● O aluno é vinculado à turma.
● O sistema confirma a entrada por meio de uma mensagem.

Em caso de falha:
● O aluno não é vinculado à turma.
● Nenhuma associação indevida é registrada.
● O sistema apresenta uma mensagem informando o motivo da falha.

# 11. Critérios de aceitação
● O aluno autenticado consegue acessar a funcionalidade de entrada em turma.
● O sistema disponibiliza um campo para informar o código.
● O aluno consegue inserir e enviar o código da turma.
● O sistema verifica se o código informado é válido.
● O sistema identifica a turma correspondente ao código.
● O aluno consegue entrar em uma turma existente e disponível.
● O sistema impede a entrada quando o código é inválido.
● O sistema identifica quando o aluno já participa da turma.
● O sistema confirma a entrada ou informa o motivo da falha.

# 12. Impactos na arquitetura
Banco de dados:
● Consulta ao registro da turma correspondente ao código informado.
● Identificação do aluno que solicita a entrada.
● Registro do vínculo entre aluno e turma.
● Verificação de vínculos existentes para evitar associações duplicadas.

Backend:
● Implementação da funcionalidade de entrada em turma.
● Validação do código informado.
● Verificação da existência e disponibilidade da turma.
● Verificação de vínculo anterior entre aluno e turma.
● Registro da associação entre aluno e turma.

Frontend:
● Criação da interface de entrada em turma.
● Disponibilização de um campo para inserção do código.
● Implementação do botão de confirmação.
● Exibição de mensagens de sucesso, erro e validação.
● Retorno visual confirmando a entrada na turma.
A implementação deverá respeitar a arquitetura, as tecnologias e a estrutura de banco de
dados já utilizadas no projeto.

# 13. Pontos pendentes de definição
1. O código da turma terá prazo de validade?
R: Não. Enquanto a turma existir, tem código ativo.

2. O código poderá ser utilizado por qualquer quantidade de alunos?
R: Sim.

3. O aluno poderá participar de várias turmas ao mesmo tempo?
R: Várias. 

4. Existirá um limite máximo de alunos por turma?
R: Não.

5. O professor precisará aprovar a entrada do aluno ou o vínculo será realizado
automaticamente após a validação do código?
R: Não, a entrada na turma é apenas inserir o código e confirmar.

6. O aluno poderá sair de uma turma depois de entrar?
R: Por enquanto, não.

7. O código da turma será gerado automaticamente pelo sistema?
R: Sim, já existe um cálculo pra isso.