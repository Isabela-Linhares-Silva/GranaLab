
// ==========================================
// TURMAS - ÁREA DO MENTOR
// GRANALAB
// ==========================================

(() => {

    const API_BASE_URL =
        window.GRANALAB_API_URL || window.location.origin;

    const modoDemo =
        new URLSearchParams(window.location.search)
            .get('demo') === '1';

    const $ = id => document.getElementById(id);


    // ==========================================
    // SESSÃO DO USUÁRIO
    // ==========================================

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

        if (
            String(usuario.tipoPerfil).toLowerCase() !== 'mentor'
        ) {

            window.location.replace('menu.html');
            return;
        }
    }


    // ==========================================
    // CATÁLOGO TEMPORÁRIO DE ATIVIDADES
    // ==========================================

    const catalogoAtividades = {

        dinheiro: {
            titulo: 'Seu dinheiro no dia a dia',
            tipo: 'Quiz',
            imagem: 'Quizzes.png',
            cor: 'turma-ciano'
        },

        necessidade: {
            titulo: 'Necessidade ou desejo?',
            tipo: 'Quiz',
            imagem: 'Quizzes.png',
            cor: 'turma-ciano'
        },

        anuncios: {
            titulo: 'Por trás dos anúncios',
            tipo: 'Quiz',
            imagem: 'Quizzes.png',
            cor: 'turma-ciano'
        },

        video: {
            titulo: 'Vale a pena comprar agora?',
            tipo: 'Videoaula',
            imagem: 'Videos.png',
            cor: 'turma-amarelo'
        },

        desmonte: {
            titulo: 'Oferta boa ou cilada?',
            tipo: 'Desmonte o anúncio',
            imagem: 'Desmonte.png',
            cor: 'turma-roxo'
        },

        conteudo: {
            titulo: 'Planejando sua mesada',
            tipo: 'Conteúdo escrito',
            imagem: null,
            cor: 'turma-verde'
        }
    };


    // ==========================================
    // ELEMENTOS DA INTERFACE
    // ==========================================

    const telaTurmas = $('tela-turmas');
    const telaAtividades = $('tela-atividades');

    const listaTurmas = $('lista-turmas');
    const turmasVazio = $('turmas-vazio');

    const modalCriar = $('modal-criar');
    const modalAtividade = $('modal-atividade');

    const formCriar = $('form-criar-turma');
    const formAtividade = $('form-adicionar-atividade');

    const listaAtividades = $('lista-atividades');

    let minhasTurmas = [];
    let turmaAtual = null;
    let requisicaoCriando = false;

    const chaveDemo = 'granalab.turmas.mentor.demo';


    // ==========================================
    // FUNÇÕES AUXILIARES
    // ==========================================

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

    function mostrarMensagem(id, texto) {

        $(id).textContent = texto;
        $(id).hidden = false;
    }

    function limparMensagem(id) {

        $(id).textContent = '';
        $(id).hidden = true;
    }

    function formatarData(data) {

        if (!data) {
            return 'Data não informada';
        }

        const partes = data.split('-');

        return partes.length === 3
            ? `${partes[2]}/${partes[1]}/${partes[0]}`
            : data;
    }


    // ==========================================
    // ARMAZENAMENTO DA DEMONSTRAÇÃO
    // ==========================================

    function salvarDemo() {

        try {

            sessionStorage.setItem(
                chaveDemo,
                JSON.stringify(minhasTurmas)
            );

            return true;

        } catch {

            return false;
        }
    }


    // ==========================================
    // CONSULTAR TURMAS DO MENTOR
    // ==========================================

    async function carregarTurmas() {

        $('carregando-turmas').hidden = false;
        $('tentar-novamente').hidden = true;

        turmasVazio.hidden = true;
        listaTurmas.hidden = true;

        $('btn-criar-topo').hidden = true;
        $('subtitulo-turmas').hidden = true;

        limparMensagem('mensagem-turmas');

        try {

            if (modoDemo) {

                const dados = JSON.parse(
                    sessionStorage.getItem(chaveDemo) || '[]'
                );

                minhasTurmas = Array.isArray(dados)
                    ? dados
                    : [];

            } else {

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
                        'Não foi possível carregar suas turmas.'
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
                'mensagem-turmas',
                erro.message || 'Erro ao consultar turmas.'
            );

            $('tentar-novamente').hidden = false;

        } finally {

            $('carregando-turmas').hidden = true;
        }
    }


    // ==========================================
    // EXIBIR TURMAS
    // ==========================================

    function renderizarTurmas() {

        listaTurmas.replaceChildren();

        const possuiTurmas = minhasTurmas.length > 0;

        turmasVazio.hidden = possuiTurmas;
        listaTurmas.hidden = !possuiTurmas;

        $('btn-criar-topo').hidden = !possuiTurmas;
        $('subtitulo-turmas').hidden = !possuiTurmas;

        $('titulo-turmas').textContent = possuiTurmas
            ? 'Minhas turmas'
            : 'Turmas';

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

            const codigo = criarElemento(
                'span',
                'turma-card-codigo',
                turma.codigo
                    ? `Código: ${turma.codigo}`
                    : 'Código ainda não disponível'
            );

            const acessar = criarElemento(
                'span',
                'turma-acessar',
                'Acessar turma →'
            );

            card.append(
                imagem,
                titulo,
                codigo,
                acessar
            );

            card.addEventListener('click', () => {

                abrirTurma(turma);

            });

            listaTurmas.appendChild(card);
        });
    }


    // ==========================================
    // ABRIR E FECHAR MODAIS
    // ==========================================

    function abrirModalCriar() {

        formCriar.reset();

        limparMensagem('erro-criar-turma');

        modalCriar.showModal();

        $('titulo-nova-turma').focus();
    }

    $('btn-criar-vazio')
        .addEventListener('click', abrirModalCriar);

    $('btn-criar-topo')
        .addEventListener('click', abrirModalCriar);

    document.querySelectorAll('[data-fechar]')
        .forEach(botao => {

            botao.addEventListener('click', () => {

                $(botao.dataset.fechar).close();

            });
        });

    // Fechar o modal ao clicar fora dele.

    [modalCriar, modalAtividade].forEach(modal => {

        modal.addEventListener('click', evento => {

            if (evento.target !== modal) return;

            const limites = modal.getBoundingClientRect();

            const fora =
                evento.clientX < limites.left ||
                evento.clientX > limites.right ||
                evento.clientY < limites.top ||
                evento.clientY > limites.bottom;

            if (fora) {
                modal.close();
            }

        });
    });


    // ==========================================
    // GERAR CÓDIGO FICTÍCIO DA TURMA
    // ==========================================

    function gerarCodigoDemo() {

        const caracteres =
            'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

        let codigo;

        do {

            codigo = 'GL';

            for (let i = 0; i < 4; i++) {

                const indice = Math.floor(
                    Math.random() * caracteres.length
                );

                codigo += caracteres[indice];
            }

        } while (
            minhasTurmas.some(turma => turma.codigo === codigo)
        );

        return codigo;
    }


    // ==========================================
    // CRIAR TURMA
    // ==========================================

    formCriar.addEventListener('submit', async evento => {

        evento.preventDefault();

        limparMensagem('erro-criar-turma');

        const titulo = $('titulo-nova-turma').value.trim();

        if (!titulo) {

            mostrarMensagem(
                'erro-criar-turma',
                'Informe o nome da turma.'
            );

            return;
        }

        if (modoDemo) {

            const novaTurma = {
                idTurma: Date.now(),
                titulo,
                codigo: gerarCodigoDemo(),
                atividades: []
            };

            minhasTurmas.push(novaTurma);
            const salvo = salvarDemo();
            modalCriar.close();
            formCriar.reset();
            renderizarTurmas();

            if (!salvo) {
                mostrarMensagem(
                    'mensagem-turmas',
                    'Turma criada na demonstração, mas não foi possível manter os dados após recarregar.'
                );
            }
            return;
        }

        if (requisicaoCriando) return;
        requisicaoCriando = true;

        const botaoEnviar = $('btn-enviar-turma');
        const textoOriginal = botaoEnviar.textContent;
        botaoEnviar.disabled = true;
        botaoEnviar.textContent = 'Criando turma...';

        try {
            const resposta = await fetch(`${API_BASE_URL}/turmas`, {
                method: 'POST',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ titulo })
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
                    EX01: 'Informe o nome da turma.',
                    EX02: 'Não foi possível registrar a turma. Tente novamente.',
                    EX03: 'Não foi possível gerar um código exclusivo. Tente novamente.',
                    EX04: 'Somente Mentores autenticados podem criar turmas.'
                };
                const codigo = dados?.codigo;
                const mensagem = mensagensPorCodigo[codigo]
                    || dados?.erro
                    || 'Não foi possível criar a turma. Tente novamente.';
                throw new Error(mensagem);
            }

            if (dados?.idTurma == null || !dados?.titulo || !dados?.codigo) {
                throw new Error('O servidor retornou dados incompletos para a turma.');
            }

            minhasTurmas.push(dados);
            renderizarTurmas();
            modalCriar.close();
            formCriar.reset();
            abrirTurma(dados);
            $('feedback-codigo').textContent =
                'Turma criada com sucesso. Compartilhe este código com seus alunos.';

        } catch (erro) {
            mostrarMensagem(
                'erro-criar-turma',
                erro.message || 'Não foi possível criar a turma. Tente novamente.'
            );
        } finally {
            requisicaoCriando = false;
            botaoEnviar.disabled = false;
            botaoEnviar.textContent = textoOriginal;
        }
    });


    // ==========================================
    // ACESSAR TURMA
    // ==========================================

    function abrirTurma(turma) {

        turmaAtual = turma;

        telaTurmas.hidden = true;
        telaAtividades.hidden = false;

        $('nome-turma').textContent = turma.titulo;

        $('codigo-turma').textContent =
            turma.codigo || 'Indisponível';

        $('copiar-codigo').hidden = !turma.codigo;

        $('feedback-codigo').textContent = '';

        listaAtividades.replaceChildren();

        limparMensagem('aviso-atividades');

        $('quantidade-atividades').textContent = '';

        if (modoDemo) {

            renderizarAtividades();

        } else {

            mostrarMensagem(
                'aviso-atividades',
                'A consulta das atividades desta turma ainda não está disponível no servidor.'
            );
        }

        window.scrollTo(0, 0);

        $('nome-turma').focus();
    }


    // ==========================================
    // COPIAR CÓDIGO DA TURMA
    // ==========================================

    $('copiar-codigo').addEventListener('click', async () => {

        const codigo = turmaAtual?.codigo;

        if (!codigo) return;

        try {

            await navigator.clipboard.writeText(codigo);

            $('feedback-codigo').textContent =
                'Código copiado!';

        } catch {

            $('feedback-codigo').textContent =
                'Não foi possível copiar automaticamente. Selecione o código e copie manualmente.';
        }

    });


    // ==========================================
    // ADICIONAR ATIVIDADE
    // ==========================================

    $('btn-adicionar-atividade')
        .addEventListener('click', () => {

            if (!turmaAtual) return;

            formAtividade.reset();

            limparMensagem('erro-atividade');

            modalAtividade.showModal();

            $('atividade-selecionada').focus();
        });


    formAtividade.addEventListener('submit', evento => {

        evento.preventDefault();

        limparMensagem('erro-atividade');

        if (!turmaAtual) return;

        const id = $('atividade-selecionada').value;

        const data = $('data-atividade').value;

        if (
            !Object.prototype.hasOwnProperty.call(
                catalogoAtividades, id
            ) || !data
        ) {

            mostrarMensagem(
                'erro-atividade',
                'Selecione uma atividade e informe a data.'
            );

            return;
        }

        // Publicação real depende do backend.

        if (!modoDemo) {

            mostrarMensagem(
                'erro-atividade',
                'A publicação de atividades ainda não está disponível no servidor.'
            );

            return;
        }

        const atividades = turmaAtual.atividades || [];

        const jaAdicionada = atividades.some(
            atividade => atividade.id === id
        );

        if (jaAdicionada) {

            mostrarMensagem(
                'erro-atividade',
                'Esta atividade já foi adicionada à turma.'
            );

            return;
        }

        atividades.push({

            id: id,
            data: data

        });

        turmaAtual.atividades = atividades;

        const salvo = salvarDemo();

        modalAtividade.close();

        formAtividade.reset();

        renderizarAtividades();

        if (!salvo) {

            mostrarMensagem(
                'aviso-atividades',
                'Atividade adicionada, mas os dados não serão mantidos após recarregar.'
            );
        }
    });


    // ==========================================
    // LISTAR ATIVIDADES
    // ==========================================

    function renderizarAtividades() {

        listaAtividades.replaceChildren();

        limparMensagem('aviso-atividades');

        const atividades = (turmaAtual.atividades || [])
            .filter(item =>

                Object.prototype.hasOwnProperty.call(
                    catalogoAtividades, item.id
                )

            );

        $('quantidade-atividades').textContent =
            atividades.length === 1
                ? '1 atividade'
                : `${atividades.length} atividades`;

        if (atividades.length === 0) {

            mostrarMensagem(
                'aviso-atividades',
                'Nenhuma atividade foi adicionada a esta turma.'
            );

            return;
        }

        atividades.forEach(item => {

            const atividade =
                catalogoAtividades[item.id];

            const card = criarElemento(
                'article',
                'atividade-card'
            );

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
                atividade.tipo
            );

            texto.append(nome, tipo);

            const data = criarElemento(
                'span',
                'atividade-data',
                formatarData(item.data)
            );

            const status = criarElemento(
                'span',
                'atividade-status publicada',
                'Publicada'
            );

            card.append(
                icone,
                texto,
                data,
                status
            );

            listaAtividades.appendChild(card);
        });
    }


    // ==========================================
    // VOLTAR PARA MINHAS TURMAS
    // ==========================================

    $('voltar-turmas').addEventListener('click', () => {

        turmaAtual = null;

        telaAtividades.hidden = true;
        telaTurmas.hidden = false;

        renderizarTurmas();

        window.scrollTo(0, 0);

        $('titulo-turmas').focus();
    });

    $('tentar-novamente')
        .addEventListener('click', carregarTurmas);


    // ==========================================
    // DROPDOWN E AVATAR DO MENTOR
    // ==========================================

    function configurarDropdown() {

        const toggle = $('dropdown-toggle');
        const menu = $('user-menu');

        const seta = toggle.querySelector('.seta-dropdown');

        $('nome-dropdown-menu').textContent =
            modoDemo
                ? 'Mentor de demonstração'
                : usuario.nome || '@usuario';

        // Carrega o avatar atribuído pelo backend.

        if (!modoDemo && usuario?.urlAvatar) {

            $('avatar-menu').src = usuario.urlAvatar;

            $('avatar-dropdown-menu').src =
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

            if (
                evento.key === 'Escape' &&
                !menu.hidden
            ) {

                definirDropdown(false);

                toggle.focus();
            }
        });

        $('sair-mentor').addEventListener('click', () => {

            sessionStorage.removeItem('granalab.token');

            sessionStorage.removeItem('granalab.usuario');
        });
    }


    // ==========================================
    // INICIALIZAÇÃO
    // ==========================================

    $('aviso-demo').hidden = !modoDemo;

    configurarDropdown();

    carregarTurmas();

})();
