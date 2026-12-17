# SPEC-018 — Criar Turma

ID: SPEC-018
Funcionalidade: Criar turma
Requisito relacionado: RF018 — Criar turma
Prioridade: Essencial

# 1. Objetivo
Permitir que o professor crie uma turma na plataforma GranaLab, informando seu nome.
Após a criação, o sistema deverá gerar automaticamente um código exclusivo para
identificar a turma.

# 2. Descrição
O sistema deverá disponibilizar ao professor uma funcionalidade para criar novas turmas.
Para isso, o professor deverá informar o nome desejado para a turma e confirmar a criação.
Após a confirmação, o sistema deverá registrar a turma e gerar automaticamente um código
que permitirá sua identificação. Esse código poderá ser utilizado pelos alunos para entrar na
turma, conforme definido na RF011 — Entrar em Turma.

# 3. Escopo
Incluído:
● Disponibilizar a opção de criar turma para o professor.
● Permitir que o professor informe o nome da turma.
● Validar o preenchimento do nome.
● Registrar a nova turma no sistema.
● Gerar automaticamente um código para a turma.
● Apresentar a confirmação da criação e o código gerado.

Fora do escopo:
● Editar ou excluir turmas.
● Gerenciar alunos vinculados à turma.
● Atribuir atividades à turma.
● Visualizar o desempenho dos alunos.
● Permitir que alunos entrem na turma por meio do código (RF011).

# 4. Atores
● Professor: responsável por criar a turma e informar seu nome.
● Sistema: responsável por validar os dados, registrar a turma e gerar o código de
identificação.

5. Entradas
- Campo Descrição
- Nome da turma
- Nome informado pelo professor para identificar a
turma

Saída do sistema:
● Confirmação de criação da turma.
● Código gerado automaticamente para a turma.

# 6. Regras de negócio
● RN01: A criação de turmas deve ser realizada por um professor autenticado.
● RN02: O nome da turma deve ser informado para que a criação seja realizada.
● RN03: O sistema deverá validar o preenchimento do nome antes de registrar a
turma.
● RN04: O código da turma deverá ser gerado automaticamente pelo sistema após a
criação.
● RN05: O código gerado deverá identificar a turma e permitir sua localização no
processo de entrada de alunos.
● RN06: Cada turma deverá possuir um código que a identifique de forma exclusiva.

# 7. Fluxo principal
1. O professor acessa a plataforma e realiza o login.
2. O professor acessa a opção de criação de turma.
3. O sistema apresenta o campo para informar o nome da turma.
4. O professor informa o nome desejado.
5. O professor confirma a criação.
6. O sistema valida o preenchimento do nome.
7. O sistema registra a nova turma.
8. O sistema gera automaticamente um código para a turma.
9. O sistema apresenta uma mensagem de confirmação e exibe o código gerado.

# 8. Fluxos alternativos

FA01 — Professor cancela a criação
1. O professor acessa a tela de criação.
2. Decide cancelar a operação.
3. O sistema interrompe a criação e retorna à tela anterior.
4. Nenhuma turma é registrada.

FA02 — Código gerado
1. O sistema conclui o registro da turma.
2. O sistema gera o código de identificação.
3. O professor visualiza o código para compartilhá-lo com os alunos.

# 9. Exceções
● EX01: Nome da turma não informado: o sistema deverá impedir a criação e solicitar
o preenchimento do campo.
● EX02: Falha ao registrar a turma: o sistema deverá informar que não foi possível
concluir a operação.
● EX03: Falha na geração do código: o sistema deverá informar o problema e não
apresentar a criação como concluída sem que exista um código válido.
● EX04: Professor não autenticado: o sistema deverá impedir o acesso à funcionalidade de criação de turma.

# 10. Pós-condições
● A turma deverá estar registrada no sistema.
● A turma deverá possuir um código gerado automaticamente.
● O professor deverá receber a confirmação da criação.
● O código deverá estar disponível para ser utilizado pelos alunos na RF011.

# 11. Critérios de aceitação
● O professor autenticado consegue acessar a funcionalidade de criação de turma.
● O sistema disponibiliza um campo para informar o nome da turma.
● O sistema impede a criação quando o nome não é informado.
● O sistema registra a turma após a confirmação e validação dos dados.
● O sistema gera automaticamente um código para a turma.
● O código gerado identifica exclusivamente a turma.
● O sistema apresenta uma confirmação de criação.
● O código gerado pode ser utilizado no processo de entrada de alunos na turma.

# 12. Impactos na arquitetura
Banco de Dados:
● Necessidade de uma entidade ou tabela para armazenar as turmas.
● Armazenamento do nome da turma.
● Armazenamento do código gerado.
● Relacionamento entre a turma e o professor responsável.
● Restrição de unicidade para o código da turma.

Backend:
● Implementar a operação de criação de turma.
● Validar os dados recebidos.
● Verificar a autenticação e a autorização do professor.
● Gerar automaticamente um código exclusivo.
● Persistir os dados da turma.
● Retornar a confirmação e o código gerado.

Frontend:
● Criar a interface de cadastro de turma.
● Disponibilizar o campo para informar o nome.
● Implementar o botão de confirmação da criação.
● Exibir mensagens de validação e erros.
● Apresentar o código gerado após a criação.

# 13. Pontos pendentes de definição
● O nome da turma poderá ser repetido pelo mesmo professor ou por professores diferentes?
R: O nome pode ser igual para o mesmo professor ou professor diferente. O código da turma que não pode ser igual.

● Existe um limite de caracteres para o nome da turma?
R: Não.

● Qual será o formato do código gerado (números, letras ou combinação)?
R: Combinação de letras e números.

● O código deverá possuir uma quantidade fixa de caracteres?
R: Sim, devem ser 6 caracteres, para ficar simples de digitar.

● O professor poderá visualizar e copiar o código posteriormente?
R: Sim.

● O professor poderá criar várias turmas?
R: Sim. 

● A turma terá alguma capacidade máxima de alunos?
R: Não, sem limites.

● O código terá prazo de validade ou permanecerá ativo até alguma alteração?
R: Permanecerá ativa enquanto a turma existir.