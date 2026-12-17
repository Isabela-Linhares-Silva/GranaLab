(() => {

    const API_BASE_URL =
        window.GRANALAB_API_URL || window.location.origin;

    const modoDemo =
        new URLSearchParams(window.location.search)
            .get('demo') === '1';

    // DADOS TEMPORÁRIOS PARA DEMONSTRAÇÃO

    const turmasDemo = [
        {
            idTurma: 1,
            codigo: 'GRANA01',
            titulo: '1º ano A',
            mentor: 'Ana Souza'
        },
        {
            idTurma: 2,
            codigo: 'GRANA02',
            titulo: 'Finanças na prática',
            mentor: 'Lucas Lima'
        },
        {
            idTurma: 3,
            codigo: 'GRANA03',
            titulo: 'Consumo consciente',
            mentor: 'Carla Alves'
        }
    ];

    const atividadesDemo = [
        {
            titulo: 'Seu dinheiro no dia a dia',
            tipo: 'Quiz',
            imagem: 'Quizzes.png',
            cor: 'turma-ciano',
            data: '2026-12-15',
            concluida: false,
            link: 'quizzes.html?quiz=dinheiro&demo=1'
        },
        {
            titulo: 'Vale a pena comprar agora?',
            tipo: 'Videoaula',
            imagem: 'Videos.png',
            cor: 'turma-amarelo',
            data: '2026-12-17',
            concluida: true
        },
        {
            titulo: 'Oferta boa ou cilada?',
            tipo: 'Desmonte o anúncio',
            imagem: 'Desmonte.png',
            cor: 'turma-roxo',
            data: '2026-12-18',
            concluida: false
        },
        {
            titulo: 'Planejando sua mesada',
            tipo: 'Conteúdo escrito',
            cor: 'turma-verde',
            data: '2026-12-20',
            concluida: true
        }
    ];


    // SESSÃO DO USUÁRIO

    const token = sessionStorage.getItem('granalab.token');

    let usuario = null;

    try {
        usuario = JSON.parse(
            sessionStorage.getItem('granalab.usuario') || 'null'
        );
    } catch {
        usuario = null;
    }

    if (!modoDemo) {

        if (!token || !usuario) {
            window.location.replace('../index.html');
            return;
        }

        if (String(usuario.tipoPerfil).toLowerCase() !== 'aluno') {
            window.location.replace('menu.html');
            return;
        }
    }


    // ELEMENTOS DA TELA
  

    const telaTurmas = document.getElementById('tela-turmas');
    const telaAtividades = document.getElementById('tela-atividades');

    const turmasVazio = document.getElementById('turmas-vazio');
    const listaTurmas = document.getElementById('lista-turmas');

    const subtituloTurmas =
        document.getElementById('subtitulo-turmas');

    const carregandoTurmas =
        document.getElementById('carregando-turmas');

    const mensagemTurmas =
        document.getElementById('mensagem-turmas');

    const btnTentarNovamente =
        document.getElementById('btn-tentar-novamente');

    const btnEntrarTopo =
        document.getElementById('btn-entrar-topo');

    const modalTurma =
        document.getElementById('modal-turma');

    const formEntrar =
        document.getElementById('form-entrar-turma');

    const codigoTurma =
        document.getElementById('codigo-turma');

    const mensagemCodigo =
        document.getElementById('mensagem-codigo');

    const listaAtividades =
        document.getElementById('lista-atividades');

    const avisoAtividades =
        document.getElementById('aviso-atividades');

    let minhasTurmas = [];
    let enviandoMatricula = false;

    const chaveDemo = 'granalab.turmas.demonstracao';


    // FUNÇÕES AUXILIARES

    function criarElemento(tag, classe, texto) {

        const elemento = document.createElement(tag);

        if (classe) {
            elemento.className = classe;
        }

        if (texto !== undefined) {
            elemento.textContent = texto;
        }

        return elemento;
    }

    function formatarData(data) {

        if (!data) {
            return 'Data não informada';
        }

        const partes = data.split('-');

        if (partes.length !== 3) {
            return data;
        }

        return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }

    function mostrarMensagem(elemento, texto) {

        elemento.textContent = texto;
        elemento.hidden = false;
    }

    function limparMensagem(elemento) {

        elemento.textContent = '';
        elemento.hidden = true;
    }


    // CONSULTAR TURMAS

    async function carregarTurmas() {

        carregandoTurmas.hidden = false;

        turmasVazio.hidden = true;
        listaTurmas.hidden = true;
        btnEntrarTopo.hidden = true;
        subtituloTurmas.hidden = true;
        btnTentarNovamente.hidden = true;

        limparMensagem(mensagemTurmas);

        try {

            if (modoDemo) {

                let ids = [];

                try {
                    const dados = JSON.parse(
                        sessionStorage.getItem(chaveDemo) || '[]'
                    );

                    if (Array.isArray(dados)) {
                        ids = dados;
                    }

                } catch {
                    ids = [];
                }

                minhasTurmas = turmasDemo.filter(turma =>
                    ids.includes(turma.idTurma)
                );

            } else {

                // Consulta real ao backend
                const resposta = await fetch(
                    `${API_BASE_URL}/turmas`,
                    {
                        method: 'GET',
                        headers: {
                            'Accept': 'application/json',
                            'Authorization': `Bearer ${token}`
                        }
                    }
                );

                if (resposta.status === 401) {

                    sessionStorage.removeItem('granalab.token');
                    sessionStorage.removeItem('granalab.usuario');

                    window.location.replace('../index.html');
                    return;
                }

                if (!resposta.ok) {
                    throw new Error(
                        'Não foi possível consultar suas turmas.'
                    );
                }

                const dados = await resposta.json();

                if (!Array.isArray(dados)) {
                    throw new Error(
                        'Resposta inesperada do servidor.'
                    );
                }

                minhasTurmas = dados;
            }

            renderizarTurmas();

        } catch (erro) {

            mostrarMensagem(
                mensagemTurmas,
                erro.message || 'Erro ao carregar as turmas.'
            );

            btnTentarNovamente.hidden = false;

        } finally {

            carregandoTurmas.hidden = true;
        }
    }


    // EXIBIR TURMAS DO ALUNO

    function renderizarTurmas() {

        listaTurmas.replaceChildren();

        const possuiTurmas = minhasTurmas.length > 0;

        turmasVazio.hidden = possuiTurmas;
        listaTurmas.hidden = !possuiTurmas;

        btnEntrarTopo.hidden = !possuiTurmas;
        subtituloTurmas.hidden = !possuiTurmas;

        const cores = [
            'turma-ciano',
            'turma-amarelo',
            'turma-roxo',
            'turma-verde'
        ];

        minhasTurmas.forEach((turma, indice) => {

            const card = criarElemento(
                'button',
                `turma-card ${cores[indice % cores.length]}`
            );

            card.type = 'button';

            const imagem = criarElemento(
                'img',
                'turma-card-img'
            );

            imagem.src = '../resources/img/Turmas.png';
            imagem.alt = '';

            const titulo = criarElemento(
                'span',
                'turma-card-titulo',
                turma.titulo
            );

            card.append(imagem, titulo);

            // O backend atual ainda não retorna o mentor.
            if (turma.mentor) {

                const mentor = criarElemento(
                    'span',
                    'turma-card-mentor',
                    `Mentor: ${turma.mentor}`
                );

                card.appendChild(mentor);
            }

            const acessar = criarElemento(
                'span',
                'turma-acessar',
                'Acessar turma →'
            );

            card.appendChild(acessar);

            card.addEventListener('click', () => {
                abrirTurma(turma);
            });

            listaTurmas.appendChild(card);
        });
    }


    // ABRIR E FECHAR MODAL

    function abrirModal() {

        formEntrar.reset();
        limparMensagem(mensagemCodigo);

        modalTurma.showModal();
        codigoTurma.focus();
    }

    function fecharModal() {

        modalTurma.close();
        formEntrar.reset();
        limparMensagem(mensagemCodigo);
    }

    btnEntrarTopo.addEventListener('click', abrirModal);

    document.getElementById('btn-entrar-vazio')
        .addEventListener('click', abrirModal);

    document.getElementById('fechar-modal')
        .addEventListener('click', fecharModal);

    modalTurma.addEventListener('click', evento => {

        if (enviandoMatricula) {
            return;
        }

        if (evento.target !== modalTurma) {
            return;
        }

        const limites = modalTurma.getBoundingClientRect();

        const fora =
            evento.clientX < limites.left ||
            evento.clientX > limites.right ||
            evento.clientY < limites.top ||
            evento.clientY > limites.bottom;

        if (fora) {
            fecharModal();
        }
    });

    modalTurma.addEventListener('cancel', evento => {
        if (enviandoMatricula) {
            evento.preventDefault();
        }
    });


    // ENTRAR EM UMA TURMA PELO CÓDIGO

    formEntrar.addEventListener('submit', async evento => {

        evento.preventDefault();

        limparMensagem(mensagemCodigo);

        const codigo = codigoTurma.value.trim();

        if (!codigo) {

            mostrarMensagem(
                mensagemCodigo,
                'Informe o código da turma.'
            );

            return;
        }

        if (modoDemo) {

            // Matrícula fictícia, somente para testar o frontend.
            const turma = turmasDemo.find(item =>
                item.codigo === codigo.toUpperCase()
            );

            if (!turma) {

                mostrarMensagem(
                    mensagemCodigo,
                    'Código inválido. Confira e tente novamente.'
                );

                return;
            }

            const jaParticipa = minhasTurmas.some(item =>
                item.idTurma === turma.idTurma
            );

            if (jaParticipa) {

                mostrarMensagem(
                    mensagemCodigo,
                    'Você já participa desta turma.'
                );

                return;
            }

            minhasTurmas.push(turma);

            try {

                sessionStorage.setItem(
                    chaveDemo,
                    JSON.stringify(
                        minhasTurmas.map(item => item.idTurma)
                    )
                );

            } catch {
                // A demonstração continua funcionando em memória.
            }

            fecharModal();
            renderizarTurmas();
            mostrarMensagem(mensagemTurmas, 'Você entrou na turma com sucesso.');
            return;
        }

        if (enviandoMatricula) return;

        enviandoMatricula = true;
        const botaoEnviar = formEntrar.querySelector('button[type="submit"]');
        const botaoFechar = document.getElementById('fechar-modal');
        const textoOriginal = botaoEnviar.textContent;

        botaoEnviar.disabled = true;
        botaoEnviar.textContent = 'Entrando...';
        botaoFechar.disabled = true;
        formEntrar.setAttribute('aria-busy', 'true');

        try {
            const resposta = await fetch(`${API_BASE_URL}/turmas/entrar`, {
                method: 'POST',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ codigo })
            });

            if (resposta.status === 401) {
                sessionStorage.removeItem('granalab.token');
                sessionStorage.removeItem('granalab.usuario');
                window.location.replace('../index.html');
                return;
            }

            let dados;
            try {
                dados = await resposta.json();
            } catch {
                dados = null;
            }

            if (!resposta.ok) {
                const mensagensPorCodigo = {
                    EX001: 'Informe o código da turma.',
                    EX002: 'Código inválido. Confira e tente novamente.',
                    EX004: 'Você já participa desta turma.',
                    EX005: 'Não foi possível concluir sua entrada. Tente novamente.',
                    EX006: 'Falha na comunicação com o sistema. Tente novamente.',
                    EX007: 'Sua sessão expirou. Faça login novamente.'
                };
                const mensagem = mensagensPorCodigo[dados?.codigo]
                    || dados?.erro
                    || 'Não foi possível entrar na turma. Tente novamente.';
                throw new Error(mensagem);
            }

            if (dados?.idTurma == null || !dados?.titulo) {
                throw new Error('O servidor não retornou os dados da turma. Tente atualizar a lista.');
            }

            minhasTurmas.push(dados);
            renderizarTurmas();
            fecharModal();
            mostrarMensagem(
                mensagemTurmas,
                `Você entrou na turma “${dados.titulo}” com sucesso.`
            );

        } catch (erro) {
            mostrarMensagem(
                mensagemCodigo,
                erro instanceof TypeError
                    ? 'Não foi possível comunicar com o sistema. Tente novamente.'
                    : erro.message || 'Não foi possível comunicar com o sistema. Tente novamente.'
            );
        } finally {
            enviandoMatricula = false;
            botaoEnviar.disabled = false;
            botaoEnviar.textContent = textoOriginal;
            botaoFechar.disabled = false;
            formEntrar.removeAttribute('aria-busy');
        }
    });


    // ACESSAR ATIVIDADES DE UMA TURMA

    function abrirTurma(turma) {

        telaTurmas.hidden = true;
        telaAtividades.hidden = false;

        const nomeTurma =
            document.getElementById('nome-turma');

        nomeTurma.textContent = turma.titulo;

        listaAtividades.replaceChildren();
        avisoAtividades.hidden = true;

        const quantidade =
            document.getElementById('quantidade-atividades');

        quantidade.textContent = '';

        // A consulta real das atividades ainda depende da API.
        if (!modoDemo) {

            mostrarMensagem(
                avisoAtividades,
                'A consulta das atividades desta turma ainda não está disponível.'
            );

        } else {

            // A primeira turma contém as atividades de exemplo.
            const atividades = turma.idTurma === 1
                ? atividadesDemo
                : [];

            renderizarAtividades(atividades);
        }

        window.scrollTo(0, 0);
        nomeTurma.focus();
    }


    // EXIBIR ATIVIDADES

    function renderizarAtividades(atividades) {

        listaAtividades.replaceChildren();

        document.getElementById('quantidade-atividades')
            .textContent = `${atividades.length} atividades`;

        if (atividades.length === 0) {

            mostrarMensagem(
                avisoAtividades,
                'Nenhuma atividade foi adicionada a esta turma.'
            );

            return;
        }

        atividades.forEach(atividade => {

            const card = criarElemento(
                atividade.link ? 'a' : 'article',
                'atividade-card'
            );

            if (atividade.link) {

                card.href = atividade.link;

            } else {

                card.classList.add(
                    'atividade-card-indisponivel'
                );

                card.title = 'Tela ainda em desenvolvimento';
            }

            const icone = criarElemento(
                'span',
                `atividade-icone ${atividade.cor}`
            );

            if (atividade.imagem) {

                const imagem = criarElemento('img');

                imagem.src =
                    `../resources/img/${atividade.imagem}`;

                imagem.alt = '';

                icone.appendChild(imagem);

            } else {

                icone.textContent = '▤';
            }

            icone.setAttribute('aria-hidden', 'true');

            const texto = criarElemento(
                'span',
                'atividade-texto'
            );

            const nome = criarElemento(
                'span',
                'atividade-nome',
                atividade.titulo
            );

            const tipo = criarElemento(
                'span',
                'atividade-tipo',
                atividade.tipo +
                    (atividade.link ? '' : ' · Em desenvolvimento')
            );

            texto.append(nome, tipo);

            const data = criarElemento(
                'span',
                'atividade-data',
                formatarData(atividade.data)
            );

            const status = criarElemento(
                'span',
                'atividade-status',
                atividade.concluida
                    ? '✓ Concluída'
                    : '○ Pendente'
            );

            if (atividade.concluida) {
                status.classList.add('concluida');
            }

            const seta = criarElemento(
                'span',
                'atividade-seta',
                atividade.link ? '›' : ''
            );

            seta.setAttribute('aria-hidden', 'true');

            card.append(
                icone,
                texto,
                data,
                status,
                seta
            );

            listaAtividades.appendChild(card);
        });
    }


    // VOLTAR PARA A LISTA DE TURMAS

    document.getElementById('voltar-turmas')
        .addEventListener('click', () => {

            telaAtividades.hidden = true;
            telaTurmas.hidden = false;

            window.scrollTo(0, 0);

            document.getElementById('titulo-turmas').focus();
        });

    btnTentarNovamente.addEventListener(
        'click',
        carregarTurmas
    );


    // DROPDOWN DO USUÁRIO
    function configurarDropdown() {

        const toggle =
            document.getElementById('dropdown-toggle');

        const menu =
            document.getElementById('user-menu');

        const seta =
            toggle.querySelector('.seta-dropdown');

        document.getElementById('nome-dropdown-menu')
            .textContent = usuario?.nome || 'Visitante';

        document.getElementById('tipo-dropdown-menu')
            .textContent = modoDemo
                ? 'Demonstração'
                : usuario.tipoPerfil;

        if (usuario?.urlAvatar) {

            document.getElementById('avatar-menu').src =
                usuario.urlAvatar;

            document.getElementById('avatar-dropdown-menu').src =
                usuario.urlAvatar;
        }

        function definirDropdown(aberto) {

            menu.hidden = !aberto;

            toggle.setAttribute(
                'aria-expanded',
                String(aberto)
            );

            seta.textContent = aberto ? '⌃' : '⌄';
        }

        toggle.addEventListener('click', () => {

            definirDropdown(menu.hidden);
        });

        document.addEventListener('click', evento => {

            if (
                !toggle.contains(evento.target) &&
                !menu.contains(evento.target)
            ) {
                definirDropdown(false);
            }
        });

        document.addEventListener('keydown', evento => {

            if (evento.key === 'Escape' && !menu.hidden) {

                definirDropdown(false);
                toggle.focus();
            }
        });

        document.getElementById('sair-turmas')
            .addEventListener('click', () => {

                sessionStorage.removeItem('granalab.token');
                sessionStorage.removeItem('granalab.usuario');
            });
    }


    if (modoDemo) {

        document.getElementById('aviso-demo').hidden = false;

        const ajuda = document.getElementById('ajuda-codigo');

        ajuda.textContent =
            'Códigos de teste: GRANA01, GRANA02 e GRANA03.';

        ajuda.hidden = false;
    }

    configurarDropdown();
    carregarTurmas();

})();
