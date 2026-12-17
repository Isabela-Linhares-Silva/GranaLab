
// ==========================================
// VIDEOAULAS - GRANALAB
// ==========================================

(async () => {

    const $ = id => document.getElementById(id);
    const API_BASE_URL = window.GRANALAB_API_URL || window.location.origin;

    const parametros = new URLSearchParams(
        window.location.search
    );

    const modoDemo = parametros.get('demo') === '1';


    // ==========================================
    // CATÁLOGO DE VIDEOAULAS
    // ==========================================

    const videoaulas = [

        {
            id: 'ozlcLofrB8s',
            titulo: 'Cocoricó | Educação Financeira | Cartão de crédito',
            duracao: '3:30'
        },

        {
            id: 'dF7K-fnOYF8',
            titulo: 'As SIMPLES Técnicas p/ GASTAR Menos Dinheiro (Educação Financeira | Ep. 01)',
            duracao: '8:53'
        },

        {
            id: 'ZXuywvZdVc0',
            titulo: 'Como Poupar Dinheiro TODOS OS MESES Mesmo Ganhando Pouco (Educação Financeira | Ep. 02)',
            duracao: '8:54'
        },

        {
            id: 'yDmBrigKqu0',
            titulo: 'Passos FUNDAMENTAIS p/ Começar a INVESTIR do Zero (Educação Financeira | Ep. 03)',
            duracao: '10:24'
        },

        {
            id: 'ekIx91XiWCw',
            titulo: 'Melhores Tipos de INVESTIMENTOS Que Geram RENDIMENTOS Mensais (Educação Financeira | Ep. 04)',
            duracao: '11:10'
        }

    ];


    // ==========================================
    // SESSÃO DO USUÁRIO
    // ==========================================

    let usuario = null;
    let token = null;

    if (!modoDemo) {

        try {

            token = sessionStorage.getItem(
                'granalab.token'
            );

            if (token) {

                usuario = JSON.parse(
                    sessionStorage.getItem(
                        'granalab.usuario'
                    ) || 'null'
                );
            }

        } catch {

            usuario = null;
        }

        if (!token || !usuario) {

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


    // ==========================================
    // ELEMENTOS DA TELA
    // ==========================================

    const telaVideoaulas = $('tela-videoaulas');
    const telaReproducao = $('tela-reproducao');

    const listaVideoaulas = $('lista-videoaulas');
    const listaProximos = $('lista-proximos');

    const videoPlayer = $('video-player');

    const tituloVideo = $('titulo-video');
    const linkYoutube = $('link-youtube');

    let videoAtual = null;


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


    // ==========================================
    // OBTER MINIATURA DO YOUTUBE
    // ==========================================

    function obterMiniatura(id) {

        return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
    }


    // ==========================================
    // CRIAR MINIATURA
    // ==========================================

    function criarMiniatura(video, exibirDuracao = true) {

        const miniatura = criarElemento(
            'span',
            'video-miniatura'
        );

        const imagem = criarElemento('img');

        imagem.src = obterMiniatura(video.id);
        imagem.alt = '';
        imagem.loading = 'lazy';

        imagem.addEventListener('error', () => {

            imagem.hidden = true;
        });

        miniatura.appendChild(imagem);

        const play = criarElemento(
            'span',
            'video-play',
            '▶'
        );

        play.setAttribute('aria-hidden', 'true');

        miniatura.appendChild(play);

        // Exibe a duração somente quando informada.

        if (video.duracao && exibirDuracao) {

            const duracao = criarElemento(
                'span',
                'video-duracao',
                video.duracao
            );

            miniatura.appendChild(duracao);
        }

        return miniatura;
    }


    // ==========================================
    // LISTAR VIDEOAULAS
    // ==========================================

    function renderizarVideoaulas() {

        listaVideoaulas.replaceChildren();

        videoaulas.forEach(video => {

            const card = criarElemento(
                'button',
                'video-card'
            );

            card.type = 'button';

            const miniatura = criarMiniatura(video);

            const titulo = criarElemento(
                'span',
                'video-card-titulo',
                video.titulo
            );

            card.append(
                miniatura,
                titulo
            );

            card.addEventListener('click', () => {

                abrirVideo(video.id);

            });

            listaVideoaulas.appendChild(card);
        });
    }


    // ==========================================
    // ABRIR VIDEOAULA
    // ==========================================

    function abrirVideo(id) {

        const video = videoaulas.find(
            item => item.id === id
        );

        if (!video) {

            return;
        }

        videoAtual = video;

        telaVideoaulas.hidden = true;
        telaReproducao.hidden = false;

        tituloVideo.textContent = video.titulo;

        // Remove o vídeo anterior, caso exista.

        videoPlayer.replaceChildren();


        // CRIAR PLAYER DO YOUTUBE

        const iframe = document.createElement('iframe');

        iframe.src =
            `https://www.youtube-nocookie.com/embed/${video.id}?rel=0`;

        iframe.title = video.titulo;

        iframe.allow =
            'accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen';

        iframe.allowFullscreen = true;

        iframe.referrerPolicy =
            'strict-origin-when-cross-origin';

        videoPlayer.appendChild(iframe);


        // LINK ALTERNATIVO

        linkYoutube.href =
            `https://www.youtube.com/watch?v=${video.id}`;


        // ATUALIZAR PRÓXIMOS CONTEÚDOS

        renderizarProximosVideos();

        window.scrollTo(0, 0);

        tituloVideo.focus();
    }


    // ==========================================
    // LISTAR PRÓXIMOS CONTEÚDOS
    // ==========================================

    function renderizarProximosVideos() {

        listaProximos.replaceChildren();

        const outrosVideos = videoaulas.filter(
            video => video.id !== videoAtual.id
        );

        outrosVideos.forEach(video => {

            const card = criarElemento(
                'button',
                'proximo-video'
            );

            card.type = 'button';

            const miniatura =
                criarMiniatura(video, false);

            const texto = criarElemento(
                'span',
                'proximo-video-texto'
            );

            const titulo = criarElemento(
                'span',
                'proximo-video-titulo',
                video.titulo
            );

            texto.appendChild(titulo);

            if (video.duracao) {

                const duracao = criarElemento(
                    'span',
                    'proximo-video-duracao',
                    video.duracao
                );

                texto.appendChild(duracao);
            }

            card.append(
                miniatura,
                texto
            );

            card.addEventListener('click', () => {

                abrirVideo(video.id);

            });

            listaProximos.appendChild(card);
        });
    }


    // ==========================================
    // VOLTAR PARA A LISTA DE VIDEOAULAS
    // ==========================================

    function voltarVideoaulas() {

        // Remove o iframe para interromper a reprodução.

        videoPlayer.replaceChildren();

        videoAtual = null;

        telaReproducao.hidden = true;
        telaVideoaulas.hidden = false;

        window.scrollTo(0, 0);

        $('titulo-videoaulas').focus();
    }

    $('voltar-videoaulas').addEventListener(
        'click',
        voltarVideoaulas
    );


    // ==========================================
    // DROPDOWN DO USUÁRIO
    // ==========================================

    function configurarDropdown() {

        const toggle = $('dropdown-toggle');
        const menu = $('user-menu');

        const seta =
            toggle.querySelector('.seta-dropdown');

        // DADOS DO USUÁRIO

        $('nome-dropdown-menu').textContent =
            usuario?.nome || 'Visitante';

        $('tipo-dropdown-menu').textContent =
            modoDemo
                ? 'Demonstração'
                : usuario.tipoPerfil;


        // AVATAR

        if (usuario?.urlAvatar) {

            let avatar = usuario.urlAvatar;

            // Compatibilidade com caminhos do frontend.

            if (avatar.startsWith('/resources/')) {

                avatar = '..' + avatar;
            }

            $('avatar-menu').src = avatar;

            $('avatar-dropdown-menu').src = avatar;
        }


        // ABRIR E FECHAR DROPDOWN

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


        // FECHAR AO CLICAR FORA

        document.addEventListener('click', evento => {

            if (
                !toggle.contains(evento.target) &&
                !menu.contains(evento.target)
            ) {

                definirDropdown(false);
            }
        });


        // FECHAR COM ESC

        document.addEventListener('keydown', evento => {

            if (
                evento.key === 'Escape' &&
                !menu.hidden
            ) {

                definirDropdown(false);

                toggle.focus();
            }
        });


        // ENCERRAR SESSÃO

        $('sair-videoaulas')
            .addEventListener('click', () => {

                if (!modoDemo) {

                    sessionStorage.removeItem(
                        'granalab.token'
                    );

                    sessionStorage.removeItem(
                        'granalab.usuario'
                    );
                }
            });
    }


    // ==========================================
    // INICIALIZAÇÃO
    // ==========================================

    $('aviso-demo').hidden = !modoDemo;

    configurarDropdown();

    renderizarVideoaulas();


    // Permite abrir diretamente uma videoaula pela URL.

    const videoDaUrl = parametros.get('video');

    if (videoDaUrl) {

        abrirVideo(videoDaUrl);
    }

})();
