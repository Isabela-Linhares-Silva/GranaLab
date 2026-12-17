
// ==========================================
// QUIZZES - GRANALAB
// ==========================================

(async () => {

    const API_BASE_URL = window.GRANALAB_API_URL || window.location.origin;
    const parametros = new URLSearchParams(window.location.search);
    const modoDemo = parametros.get('demo') === '1';
    const token = sessionStorage.getItem('granalab.token');
    let usuario = null;

    if (!modoDemo) {
        if (!token) {
            window.location.replace('../index.html');
            return;
        }

        try {
            usuario = JSON.parse(sessionStorage.getItem('granalab.usuario') || 'null');
        } catch {
            usuario = null;
        }

        if (!usuario) {
            sessionStorage.removeItem('granalab.token');
            sessionStorage.removeItem('granalab.usuario');
            window.location.replace('../index.html');
            return;
        }

        try {
            const respostaSessao = await fetch(`${API_BASE_URL}/usuarios/me`, {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            if (respostaSessao.status === 401) {
                sessionStorage.removeItem('granalab.token');
                sessionStorage.removeItem('granalab.usuario');
                window.location.replace('../index.html');
                return;
            }
            if (!respostaSessao.ok) {
                throw new Error('Não foi possível validar a sessão.');
            }

            usuario = await respostaSessao.json();
            sessionStorage.setItem('granalab.usuario', JSON.stringify(usuario));
        } catch {
            window.location.replace('../index.html');
            return;
        }
    }

    // BANCO TEMPORÁRIO DE QUESTÕES

    const quizzes = {

        dinheiro: {
            titulo: 'Seu dinheiro no dia a dia',

            questoes: [
                {
                    pergunta: 'Você recebeu R$ 100 e gastou R$ 30. Quanto sobrou?',
                    alternativas: [
                        'R$ 30',
                        'R$ 60',
                        'R$ 70',
                        'R$ 130'
                    ],
                    correta: 2,
                    explicacao: 'R$ 100 menos R$ 30 resulta em R$ 70.'
                },
                {
                    pergunta: 'Você tem R$ 50 e quer guardar R$ 15. Quanto pode gastar?',
                    alternativas: [
                        'R$ 15',
                        'R$ 35',
                        'R$ 50',
                        'R$ 65'
                    ],
                    correta: 1,
                    explicacao: 'R$ 50 menos R$ 15 deixa R$ 35 para gastar.'
                },
                {
                    pergunta: 'Qual atitude ajuda a organizar melhor seu dinheiro?',
                    alternativas: [
                        'Anotar os ganhos e os gastos',
                        'Gastar tudo de uma vez',
                        'Comprar sem pesquisar',
                        'Ignorar os preços'
                    ],
                    correta: 0,
                    explicacao: 'Registrar ganhos e gastos ajuda a entender para onde seu dinheiro está indo.'
                },
                {
                    pergunta: 'Você guarda R$ 10 por semana. Quanto terá depois de quatro semanas?',
                    alternativas: [
                        'R$ 10',
                        'R$ 20',
                        'R$ 30',
                        'R$ 40'
                    ],
                    correta: 3,
                    explicacao: 'Guardando R$ 10 durante quatro semanas, você terá R$ 40.'
                },
                {
                    pergunta: 'Para que serve um orçamento pessoal?',
                    alternativas: [
                        'Para gastar todo o dinheiro',
                        'Para planejar ganhos e gastos',
                        'Para comprar tudo o que quiser',
                        'Para aumentar as dívidas'
                    ],
                    correta: 1,
                    explicacao: 'O orçamento ajuda a organizar os recursos disponíveis e planejar suas escolhas.'
                }
            ]
        },

        necessidade: {
            titulo: 'Necessidade ou desejo?',

            questoes: [
                {
                    pergunta: 'Qual destes itens representa uma necessidade básica?',
                    alternativas: [
                        'Um celular recém-lançado',
                        'Um jogo novo',
                        'Água potável',
                        'Um tênis de coleção'
                    ],
                    correta: 2,
                    explicacao: 'A água potável é essencial para a saúde e a sobrevivência.'
                },
                {
                    pergunta: 'Você já possui uma mochila em bom estado, mas quer outra porque está na moda. Isso é:',
                    alternativas: [
                        'Um desejo',
                        'Uma necessidade básica',
                        'Uma emergência',
                        'Uma conta obrigatória'
                    ],
                    correta: 0,
                    explicacao: 'Nesse caso, a compra está relacionada a uma preferência, e não a uma necessidade.'
                },
                {
                    pergunta: 'Se o dinheiro estiver limitado, o que deve ser priorizado?',
                    alternativas: [
                        'Produtos da moda',
                        'Itens colecionáveis',
                        'Compras por impulso',
                        'Despesas essenciais'
                    ],
                    correta: 3,
                    explicacao: 'Priorizar despesas essenciais ajuda a atender às necessidades mais importantes.'
                },
                {
                    pergunta: 'O que é uma compra por impulso?',
                    alternativas: [
                        'Uma compra planejada',
                        'Uma compra feita sem refletir',
                        'Uma compra após comparar preços',
                        'Uma compra necessária e prevista'
                    ],
                    correta: 1,
                    explicacao: 'Uma compra por impulso acontece quando decidimos comprar sem avaliar suficientemente a decisão.'
                },
                {
                    pergunta: 'Qual pergunta ajuda a praticar o consumo consciente?',
                    alternativas: [
                        'Todo mundo tem esse produto?',
                        'A embalagem é bonita?',
                        'Preciso disso e posso pagar?',
                        'O anúncio tem muitas curtidas?'
                    ],
                    correta: 2,
                    explicacao: 'Refletir sobre a necessidade e o orçamento ajuda a tomar decisões mais conscientes.'
                },
                {
                    pergunta: 'Comprar algo que desejamos é sempre errado?',
                    alternativas: [
                        'Não, desde que a compra seja planejada e caiba no orçamento',
                        'Sim, em qualquer situação',
                        'Sim, mesmo quando temos dinheiro reservado',
                        'Não, podemos comprar sem nenhum planejamento'
                    ],
                    correta: 0,
                    explicacao: 'Os desejos também podem fazer parte do orçamento, desde que sejam considerados junto às necessidades e aos recursos disponíveis.'
                }
            ]
        },

        anuncios: {
            titulo: 'Por trás dos anúncios',

            questoes: [
                {
                    pergunta: 'Qual é um dos principais objetivos de um anúncio comercial?',
                    alternativas: [
                        'Impedir as compras',
                        'Convencer o consumidor a comprar',
                        'Garantir que todos os produtos sejam baratos',
                        'Eliminar a concorrência'
                    ],
                    correta: 1,
                    explicacao: 'Anúncios comerciais procuram despertar interesse por produtos e serviços.'
                },
                {
                    pergunta: 'Um anúncio diz: "Últimas unidades! Compre agora!". Qual estratégia está sendo utilizada?',
                    alternativas: [
                        'Planejamento financeiro',
                        'Comparação de preços',
                        'Educação financeira',
                        'Criação de um senso de urgência'
                    ],
                    correta: 3,
                    explicacao: 'O senso de urgência procura incentivar uma decisão rápida, com menos tempo para reflexão.'
                },
                {
                    pergunta: 'Um produto custa R$ 100 e está com 20% de desconto. Qual é o preço final?',
                    alternativas: [
                        'R$ 80',
                        'R$ 20',
                        'R$ 90',
                        'R$ 120'
                    ],
                    correta: 0,
                    explicacao: '20% de R$ 100 equivale a R$ 20. O preço final será R$ 80.'
                },
                {
                    pergunta: 'Qual é uma boa atitude antes de comprar um produto anunciado?',
                    alternativas: [
                        'Comprar imediatamente',
                        'Confiar em todas as promessas',
                        'Pesquisar preços, condições e características do produto',
                        'Escolher apenas pela aparência'
                    ],
                    correta: 2,
                    explicacao: 'Pesquisar informações permite avaliar se a oferta realmente vale a pena.'
                }
            ]
        }
    };


    // ==========================================
    // SESSÃO DO USUÁRIO
    // ==========================================

    // Identifica a conta autenticada para separar os resultados locais.
    const identificador = usuario?.idUser ?? usuario?.id ?? usuario?.email;

    const chaveResultados = identificador != null
        ? `granalab.quizzes.${identificador}`
        : null;


    // ==========================================
    // ELEMENTOS DA TELA
    // ==========================================

    const telaLista = document.getElementById('tela-lista');
    const telaPergunta = document.getElementById('tela-pergunta');
    const telaResultado = document.getElementById('tela-resultado');

    const tituloQuiz = document.getElementById('titulo-quiz');
    const contadorQuestoes = document.getElementById('contador-questoes');
    const barraProgresso = document.getElementById('barra-progresso');

    const textoPergunta = document.getElementById('texto-pergunta');
    const listaAlternativas = document.getElementById('lista-alternativas');

    const feedbackQuestao = document.getElementById('feedback-questao');
    const explicacaoResposta = document.getElementById('explicacao-resposta');
    const btnProxima = document.getElementById('proxima-questao');

    const cronometro = document.getElementById('cronometro');

    const tituloResultado = document.getElementById('titulo-resultado');
    const totalAcertos = document.getElementById('total-acertos');
    const mensagemResultado = document.getElementById('mensagem-resultado');

    const cards = document.querySelectorAll('.quiz-card');


    // ==========================================
    // ESTADO DO QUIZ
    // ==========================================

    let quizAtual = null;
    let questaoAtual = 0;
    let acertos = 0;
    let respondeu = false;

    let inicioQuiz = 0;
    let intervaloCronometro = null;

    let resultados = carregarResultados();


    // ==========================================
    // RESULTADOS LOCAIS
    // ==========================================

    function carregarResultados() {

        if (!chaveResultados) {
            return {};
        }

        try {
            const dados = JSON.parse(
                localStorage.getItem(chaveResultados) || '{}'
            );

            return dados && typeof dados === 'object'
                && !Array.isArray(dados)
                ? dados
                : {};

        } catch {
            return {};
        }
    }

    function salvarResultado() {

        resultados[quizAtual] = {
            acertos: acertos,
            total: quizzes[quizAtual].questoes.length,
            concluido: true
        };

        if (!chaveResultados) {
            return false;
        }

        try {
            localStorage.setItem(
                chaveResultados,
                JSON.stringify(resultados)
            );

            return true;

        } catch {
            return false;
        }
    }

    function atualizarLista() {

        cards.forEach(card => {

            const id = card.dataset.quiz;
            const quiz = quizzes[id];

            const status = card.querySelector('.quiz-status');
            const total = card.querySelector('.total-questoes');

            total.textContent = `${quiz.questoes.length} questões`;

            const concluido = resultados[id]?.concluido === true;

            status.textContent = concluido
                ? '✓ Feito'
                : '○ A fazer';

            status.classList.toggle('feito', concluido);
        });
    }


    // ==========================================
    // NAVEGAÇÃO ENTRE TELAS
    // ==========================================

    function mostrarTela(tela) {

        telaLista.hidden = tela !== 'lista';
        telaPergunta.hidden = tela !== 'pergunta';
        telaResultado.hidden = tela !== 'resultado';

        window.scrollTo(0, 0);

        if (tela === 'lista') {
            document.getElementById('titulo-lista').focus();
        }
    }


    // ==========================================
    // CRONÔMETRO
    // ==========================================

    function atualizarCronometro() {

        const segundos = Math.max(
            0,
            Math.floor((Date.now() - inicioQuiz) / 1000)
        );

        const minutos = Math.floor(segundos / 60);
        const segundosRestantes = segundos % 60;

        cronometro.textContent =
            String(minutos).padStart(2, '0') +
            ':' +
            String(segundosRestantes).padStart(2, '0');
    }

    function iniciarCronometro() {

        pararCronometro();

        inicioQuiz = Date.now();

        atualizarCronometro();

        intervaloCronometro = setInterval(
            atualizarCronometro,
            1000
        );
    }

    function pararCronometro() {

        clearInterval(intervaloCronometro);

        intervaloCronometro = null;
    }


    // ==========================================
    // INICIAR QUIZ
    // ==========================================

    function iniciarQuiz(id) {

        if (!quizzes[id]) {
            return;
        }

        quizAtual = id;
        questaoAtual = 0;
        acertos = 0;
        respondeu = false;

        tituloQuiz.textContent = quizzes[id].titulo;

        mostrarTela('pergunta');
        iniciarCronometro();
        exibirQuestao();
    }


    // ==========================================
    // EXIBIR QUESTÃO
    // ==========================================

    function exibirQuestao() {

        const quiz = quizzes[quizAtual];
        const questao = quiz.questoes[questaoAtual];

        respondeu = false;

        textoPergunta.textContent = questao.pergunta;

        contadorQuestoes.textContent =
            `Questão ${questaoAtual + 1} de ${quiz.questoes.length}`;

        barraProgresso.max = quiz.questoes.length;
        barraProgresso.value = questaoAtual + 1;

        feedbackQuestao.hidden = true;

        listaAlternativas.replaceChildren();

        questao.alternativas.forEach((alternativa, indice) => {

            const botao = document.createElement('button');

            botao.type = 'button';
            botao.className = 'quiz-alternativa';

            const texto = document.createElement('span');
            texto.textContent = alternativa;

            botao.appendChild(texto);

            botao.addEventListener('click', () => {
                verificarResposta(indice);
            });

            listaAlternativas.appendChild(botao);
        });

        textoPergunta.focus();
    }


    // ==========================================
    // VERIFICAR RESPOSTA
    // ==========================================

    function verificarResposta(indiceSelecionado) {

        // Impede que uma questão seja respondida duas vezes
        if (respondeu) {
            return;
        }

        respondeu = true;

        const quiz = quizzes[quizAtual];
        const questao = quiz.questoes[questaoAtual];

        const alternativas =
            listaAlternativas.querySelectorAll('.quiz-alternativa');

        const acertou = indiceSelecionado === questao.correta;

        if (acertou) {
            acertos++;
        }

        alternativas.forEach((botao, indice) => {

            botao.disabled = true;

            const rotulo = document.createElement('span');
            rotulo.className = 'rotulo-resposta';

            if (indice === questao.correta) {

                botao.classList.add('correta');

                rotulo.textContent = acertou
                    ? '✓ Você acertou'
                    : '✓ Correta';

                botao.appendChild(rotulo);

            } else if (indice === indiceSelecionado) {

                botao.classList.add('incorreta');
                rotulo.textContent = '⊗ Sua resposta';

                botao.appendChild(rotulo);
            }
        });

        explicacaoResposta.textContent =
            (acertou ? 'Você acertou! ' : 'Não foi dessa vez. ') +
            questao.explicacao;

        feedbackQuestao.hidden = false;

        const ultimaQuestao =
            questaoAtual === quiz.questoes.length - 1;

        btnProxima.textContent = ultimaQuestao
            ? 'Ver resultado →'
            : 'Próxima questão →';

        btnProxima.focus();
    }


    // ==========================================
    // PRÓXIMA QUESTÃO
    // ==========================================

    function proximaQuestao() {

        if (!respondeu || !quizAtual) {
            return;
        }

        const quiz = quizzes[quizAtual];

        if (questaoAtual < quiz.questoes.length - 1) {

            questaoAtual++;

            exibirQuestao();

        } else {

            finalizarQuiz();
        }
    }


    // ==========================================
    // RESULTADO FINAL
    // ==========================================

    function finalizarQuiz() {

        pararCronometro();

        const quiz = quizzes[quizAtual];

        tituloResultado.textContent = quiz.titulo;

        totalAcertos.textContent =
            `${acertos}/${quiz.questoes.length}`;

        const salvo = salvarResultado();

        mensagemResultado.textContent = salvo
            ? 'Seu resultado foi salvo neste navegador.'
            : 'Resultado concluído. Não foi salvo permanentemente.';

        mostrarTela('resultado');

        tituloResultado.focus();
    }


    // ==========================================
    // VOLTAR PARA A LISTA
    // ==========================================

    function voltarParaLista() {

        pararCronometro();

        quizAtual = null;
        questaoAtual = 0;
        acertos = 0;
        respondeu = false;

        atualizarLista();
        mostrarTela('lista');
    }


    // ==========================================
    // DROPDOWN DO USUÁRIO
    // ==========================================

    function configurarDropdown() {

        const dropdownToggle =
            document.getElementById('dropdown-toggle');

        const userMenu =
            document.getElementById('user-menu');

        const seta =
            dropdownToggle.querySelector('.seta-dropdown');

        if (usuario) {

            document.getElementById('nome-dropdown-menu').textContent =
                usuario.nome || '@usuario';

            document.getElementById('tipo-dropdown-menu').textContent =
                usuario.tipoPerfil || 'Aluno';

            if (usuario.urlAvatar) {

                document.getElementById('avatar-menu').src =
                    usuario.urlAvatar;

                document.getElementById('avatar-dropdown-menu').src =
                    usuario.urlAvatar;
            }

        } else {

            document.getElementById('nome-dropdown-menu').textContent =
                'Visitante';

            document.getElementById('tipo-dropdown-menu').textContent =
                'Demonstração';
        }

        function definirDropdown(aberto) {

            userMenu.hidden = !aberto;

            dropdownToggle.setAttribute(
                'aria-expanded',
                String(aberto)
            );

            seta.textContent = aberto ? '⌃' : '⌄';
        }

        dropdownToggle.addEventListener('click', () => {

            definirDropdown(userMenu.hidden);

        });

        document.addEventListener('click', evento => {

            if (
                !dropdownToggle.contains(evento.target) &&
                !userMenu.contains(evento.target)
            ) {
                definirDropdown(false);
            }
        });

        document.addEventListener('keydown', evento => {

            if (evento.key === 'Escape' && !userMenu.hidden) {

                definirDropdown(false);

                dropdownToggle.focus();
            }
        });

        document.getElementById('sair-quiz')
            .addEventListener('click', () => {

                sessionStorage.removeItem('granalab.token');
                sessionStorage.removeItem('granalab.usuario');
            });
    }


    // ==========================================
    // EVENTOS DOS BOTÕES
    // ==========================================

    cards.forEach(card => {

        card.addEventListener('click', () => {

            iniciarQuiz(card.dataset.quiz);

        });
    });

    btnProxima.addEventListener(
        'click',
        proximaQuestao
    );

    document.getElementById('voltar-quizzes')
        .addEventListener('click', voltarParaLista);

    document.getElementById('voltar-lista')
        .addEventListener('click', () => {

            const confirmar = window.confirm(
                'Deseja sair do quiz? As respostas desta tentativa serão perdidas.'
            );

            if (confirmar) {
                voltarParaLista();
            }
        });


    // ==========================================
    // INICIALIZAÇÃO
    // ==========================================

    configurarDropdown();

    atualizarLista();

    const quizDaUrl =
        new URLSearchParams(window.location.search)
            .get('quiz');

    if (
        quizDaUrl &&
        Object.prototype.hasOwnProperty.call(quizzes, quizDaUrl)
    ) {
        iniciarQuiz(quizDaUrl);
    }

    })();
