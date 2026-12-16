(() => {

    const $ = id => document.getElementById(id);

    const parametros = new URLSearchParams(
        window.location.search
    );

    const modoDemo = parametros.get('demo') === '1';


    // ==========================================
    // CATÁLOGO DE ANÚNCIOS
    // ==========================================

    const anuncios = {

        dinheiro: {
            titulo: 'Dinheiro fácil, será?',
            cor: 'anuncio-ciano',
            imagem: 'AnuncioDinheiro.png',

            posterTexto:
                'O anúncio afirma que é possível ganhar dinheiro sem esforço, sem apresentar provas e sem explicar os riscos envolvidos.',

            alternativas: [
                'Informações transparentes sobre os riscos',
                'Promessa de ganho fácil',
                'Omissão de informações importantes',
                'Promessa sem comprovação'
            ],

            corretas: [1, 2, 3],

            explicacao:
                'Promessas de ganhos fáceis, ausência de provas e omissão de riscos são sinais de alerta. Apostas não são uma forma confiável de ganhar dinheiro.'
        },


        retorno: {
            titulo: 'Promessa de retorno garantido',
            cor: 'anuncio-roxo',
            imagem: 'AnuncioRetorno.png',

            posterTexto:
                'A publicidade afirma que o consumidor terá retorno financeiro garantido, mas não informa as condições nem apresenta evidências que sustentem essa afirmação.',

            alternativas: [
                'Promessa de retorno garantido',
                'Explicação detalhada das condições',
                'Ausência de comprovação',
                'Informações completas sobre os riscos'
            ],

            corretas: [0, 2],

            explicacao:
                'Uma promessa publicitária não garante que haverá retorno financeiro. É importante desconfiar de garantias sem comprovação e da ausência de informações sobre riscos.'
        },


        influenciador: {
            titulo: 'Quando o influenciador recomenda',
            cor: 'anuncio-amarelo',
            imagem: 'AnuncioInfluenciador.png',

            posterTexto:
                'Uma pessoa famosa recomenda um produto, afirma que utiliza o serviço e tenta convencer seus seguidores. A publicação não esclarece se existe patrocínio.',

            alternativas: [
                'Comparação objetiva de diferentes produtos',
                'Uso da popularidade para gerar confiança',
                'Comprovação independente da qualidade',
                'Falta de transparência sobre patrocínio'
            ],

            corretas: [1, 3],

            explicacao:
                'A popularidade de um influenciador não comprova a qualidade de um produto. Recomendações comerciais devem ser analisadas criticamente, inclusive quanto à existência de patrocínio.'
        },


        bonus: {
            titulo: 'Bônus que parece presente',
            cor: 'anuncio-verde',
            imagem: 'AnuncioBonus.png',

            posterTexto:
                'Uma oferta apresenta um bônus como gratuito e informa que estará disponível por pouco tempo. As condições necessárias para recebê-lo não estão claras.',

            alternativas: [
                'Uso da ideia de gratuidade',
                'Criação de senso de urgência',
                'Apresentação completa das condições',
                'Falta de transparência nas regras'
            ],

            corretas: [0, 1, 3],

            explicacao:
                'Um bônus anunciado como gratuito pode possuir condições e custos associados. A urgência não deve substituir a leitura das regras e a avaliação consciente da oferta.'
        }

    };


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

        const perfil = String(usuario.tipoPerfil)
            .toLowerCase()
            .trim();

        if (perfil !== 'aluno') {

            window.location.replace('menu.html');
            return;
        }
    }


    // ==========================================
    // ELEMENTOS DA INTERFACE
    // ==========================================

    const telaAnuncios = $('tela-anuncios');
    const telaAnalise = $('tela-analise');
    const telaResultado = $('tela-resultado');

    const listaAnuncios = $('lista-anuncios');
    const listaRespostas = $('lista-respostas');

    const formAnalise = $('form-analise');

    const btnConfirmar = $('confirmar-resposta');
    const btnResultado = $('ver-resultado');

    const feedback = $('feedback-anuncio');

    let anuncioAtual = null;
    let respondeu = false;
    let acertou = false;

    let selecionadas = [];

    const identificador = usuario?.id ?? usuario?.email;

    const chaveResultados = !modoDemo && identificador != null
        ? `granalab.desmonte.${identificador}`
        : null;

    let resultados = carregarResultados();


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

    function anuncioExiste(id) {

        return Object.prototype.hasOwnProperty.call(
            anuncios,
            id
        );
    }


    // ==========================================
    // ARMAZENAMENTO LOCAL
    // ==========================================

    function carregarResultados() {

        if (!chaveResultados) {
            return {};
        }

        try {

            const dados = JSON.parse(
                localStorage.getItem(
                    chaveResultados
                ) || '{}'
            );

            return dados &&
                typeof dados === 'object' &&
                !Array.isArray(dados)
                    ? dados
                    : {};

        } catch {

            return {};
        }
    }


    function salvarResultado() {

        resultados[anuncioAtual] = {

            concluido: true,
            acertou: acertou,
            respostas: [...selecionadas]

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


    // ==========================================
    // NAVEGAÇÃO ENTRE TELAS
    // ==========================================

    function mostrarTela(tela) {

        telaAnuncios.hidden = tela !== 'lista';
        telaAnalise.hidden = tela !== 'analise';
        telaResultado.hidden = tela !== 'resultado';

        window.scrollTo(0, 0);
    }


    // ==========================================
    // LISTAGEM DOS ANÚNCIOS
    // ==========================================

    function renderizarAnuncios() {

        listaAnuncios.replaceChildren();

        Object.entries(anuncios).forEach(([id, anuncio]) => {

            const card = criarElemento(
                'button',
                'anuncio-card'
            );

            card.type = 'button';

            const icone = criarElemento(
                'span',
                `anuncio-card-icone ${anuncio.cor}`
            );

            icone.setAttribute('aria-hidden', 'true');

            // Ícone fixo de análise de uma etiqueta.
            icone.innerHTML = `
                <svg viewBox="0 0 48 48"
                     fill="none"
                     stroke="currentColor"
                     stroke-width="2"
                     stroke-linecap="round"
                     stroke-linejoin="round">

                    <path d="M6 6H20L34 20L20 34L6 20Z"/>

                    <circle cx="13" cy="13" r="2"/>

                    <circle cx="29" cy="29" r="10"/>

                    <path d="M36 36L44 44"/>

                </svg>
            `;

            const texto = criarElemento(
                'span',
                'anuncio-card-texto'
            );

            const titulo = criarElemento(
                'span',
                'anuncio-card-titulo',
                anuncio.titulo
            );

            const quantidade = criarElemento(
                'span',
                'anuncio-card-questoes',
                '1 questão'
            );

            texto.append(titulo, quantidade);

            const concluido =
                resultados[id]?.concluido === true;

            const status = criarElemento(
                'span',
                'anuncio-status',
                concluido
                    ? '✓ Concluído'
                    : '○ Pendente'
            );

            status.classList.toggle(
                'concluido',
                concluido
            );

            const seta = criarElemento(
                'span',
                'anuncio-seta',
                '›'
            );

            seta.setAttribute('aria-hidden', 'true');

            card.append(
                icone,
                texto,
                status,
                seta
            );

            card.addEventListener('click', () => {

                abrirAnuncio(id);

            });

            listaAnuncios.appendChild(card);

        });
    }


    // ==========================================
    // ABRIR UM ANÚNCIO
    // ==========================================

    function abrirAnuncio(id) {

        if (!anuncioExiste(id)) {
            return;
        }

        anuncioAtual = id;
        respondeu = false;
        acertou = false;
        selecionadas = [];

        const anuncio = anuncios[id];

        
        // Carregar a imagem do anúncio selecionado

        const imagemAnuncio = $('imagem-anuncio');

        imagemAnuncio.src =
            `../resources/img/${anuncio.imagem}`;

        imagemAnuncio.alt =
            anuncio.posterTexto;


        feedback.hidden = true;

        feedback.className = 'feedback-anuncio';

        $('mensagem-validacao').hidden = true;

        btnConfirmar.hidden = false;
        btnResultado.hidden = true;

        $('instrucao-final').hidden = false;

        renderizarAlternativas();

        mostrarTela('analise');

        $('titulo-analise').focus();
    }


    // ==========================================
    // EXIBIR ALTERNATIVAS
    // ==========================================

    function renderizarAlternativas() {

        listaRespostas.replaceChildren();

        const anuncio = anuncios[anuncioAtual];

        anuncio.alternativas.forEach((alternativa, indice) => {

            const label = criarElemento(
                'label',
                'anuncio-alternativa'
            );

            const checkbox = document.createElement('input');

            checkbox.type = 'checkbox';
            checkbox.name = 'resposta';
            checkbox.value = indice;

            const letra = String.fromCharCode(
                65 + indice
            );

            const texto = criarElemento(
                'span',
                'alternativa-texto',
                `${letra}) ${alternativa}`
            );

            checkbox.addEventListener('change', () => {

                $('mensagem-validacao').hidden = true;

            });

            label.append(checkbox, texto);

            listaRespostas.appendChild(label);

        });
    }


    // ==========================================
    // CONFIRMAR RESPOSTA
    // ==========================================

    formAnalise.addEventListener('submit', evento => {

        evento.preventDefault();

        if (respondeu || !anuncioAtual) {
            return;
        }

        const anuncio = anuncios[anuncioAtual];

        const checkboxes = Array.from(
            listaRespostas.querySelectorAll(
                'input[type="checkbox"]'
            )
        );

        selecionadas = checkboxes

            .filter(checkbox => checkbox.checked)

            .map(checkbox => Number(checkbox.value));


        // É necessário selecionar pelo menos uma opção.

        if (selecionadas.length === 0) {

            $('mensagem-validacao').textContent =
                'Selecione pelo menos uma alternativa.';

            $('mensagem-validacao').hidden = false;

            checkboxes[0]?.focus();

            return;
        }

        $('mensagem-validacao').hidden = true;

        respondeu = true;


        // Verifica se todas as respostas estão corretas,
        // sem alternativas erradas ou faltantes.

        acertou =

            selecionadas.length === anuncio.corretas.length &&

            anuncio.corretas.every(indice =>
                selecionadas.includes(indice)
            );


        // ==========================================
        // CORREÇÃO VISUAL
        // ==========================================

        checkboxes.forEach((checkbox, indice) => {

            checkbox.disabled = true;

            const label = checkbox.closest(
                '.anuncio-alternativa'
            );

            const alternativaCorreta =
                anuncio.corretas.includes(indice);

            const rotulo = criarElemento(
                'span',
                'rotulo-correcao'
            );


            if (alternativaCorreta && checkbox.checked) {

                label.classList.add('correta');

                rotulo.textContent = '✓ Correta';

            } else if (!alternativaCorreta && checkbox.checked) {

                label.classList.add('incorreta');

                rotulo.textContent = '✕ Incorreta';

            } else if (alternativaCorreta && !checkbox.checked) {

                label.classList.add('faltante');

                rotulo.textContent = 'Faltou marcar';

            } else {

                rotulo.textContent = '';
            }

            if (rotulo.textContent) {

                label.appendChild(rotulo);
            }

        });


        // ==========================================
        // EXIBIR FEEDBACK
        // ==========================================

        feedback.className = acertou

            ? 'feedback-anuncio sucesso'

            : 'feedback-anuncio erro';

        $('feedback-titulo').textContent = acertou

            ? '✓ Resposta correta!'

            : '✕ Resposta incorreta';


        const letrasCorretas = anuncio.corretas

            .map(indice =>
                String.fromCharCode(65 + indice)
            )

            .join(', ');


        $('feedback-texto').textContent =

            acertou

                ? anuncio.explicacao

                : `As alternativas corretas são: ${letrasCorretas}. ${anuncio.explicacao}`;


        feedback.hidden = false;

        btnConfirmar.hidden = true;
        btnResultado.hidden = false;

        $('instrucao-final').hidden = true;

        btnResultado.focus();

    });


    // ==========================================
    // RESULTADO FINAL
    // ==========================================

    function mostrarResultado() {

        if (!respondeu || !anuncioAtual) {

            return;
        }

        const anuncio = anuncios[anuncioAtual];

        $('resultado-titulo').textContent =
            anuncio.titulo;

        $('resultado-pontuacao').textContent =
            acertou ? '1/1' : '0/1';

        document.querySelector('.resultado-resumo span')
            .textContent = 'questão correta';

        $('resultado-explicacao').textContent =
            anuncio.explicacao;

        const salvo = salvarResultado();

        $('resultado-salvamento').textContent =

            modoDemo

                ? 'Resultado de demonstração — não enviado ao servidor.'

                : salvo

                    ? 'Seu resultado foi salvo neste navegador.'

                    : 'Não foi possível salvar o resultado permanentemente.';

        mostrarTela('resultado');

        $('resultado-titulo').focus();
    }

    btnResultado.addEventListener(
        'click',
        mostrarResultado
    );


    // ==========================================
    // TENTAR NOVAMENTE
    // ==========================================

    $('repetir-atividade')
        .addEventListener('click', () => {

            if (anuncioAtual) {

                abrirAnuncio(anuncioAtual);
            }

        });


    // ==========================================
    // VOLTAR PARA A LISTAGEM
    // ==========================================

    function voltarAnuncios() {

        anuncioAtual = null;
        respondeu = false;
        acertou = false;
        selecionadas = [];

        renderizarAnuncios();

        mostrarTela('lista');

        $('titulo-lista').focus();
    }

    $('voltar-lista').addEventListener('click', () => {

        voltarAnuncios();

    });

    $('voltar-anuncios').addEventListener(

        'click',

        voltarAnuncios

    );


    // ==========================================
    // DROPDOWN DO USUÁRIO
    // ==========================================

    function configurarDropdown() {

        const toggle = $('dropdown-toggle');

        const menu = $('user-menu');

        const seta = toggle.querySelector(
            '.seta-dropdown'
        );

        $('nome-dropdown-menu').textContent =
            usuario?.nome || 'Visitante';

        $('tipo-dropdown-menu').textContent =
            modoDemo ? 'Demonstração' : usuario.tipoPerfil;


        // Carregar avatar do usuário.

        if (usuario?.urlAvatar) {

            let avatar = usuario.urlAvatar;

            if (avatar.startsWith('/resources/')) {

                avatar = '..' + avatar;
            }

            $('avatar-menu').src = avatar;

            $('avatar-dropdown-menu').src = avatar;
        }


        // Abrir e fechar o dropdown.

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


        // Encerrar sessão.

        $('sair-desmonte').addEventListener('click', () => {

            if (!modoDemo) {

                sessionStorage.removeItem('granalab.token');

                sessionStorage.removeItem('granalab.usuario');
            }

        });
    }


    // ==========================================
    // INICIALIZAÇÃO
    // ==========================================

    $('aviso-demo').hidden = !modoDemo;

    configurarDropdown();

    renderizarAnuncios();


    // Permite acessar uma atividade diretamente,
    // futuramente através da área de turmas.

    const anuncioDaUrl = parametros.get('anuncio');

    if (anuncioDaUrl && anuncioExiste(anuncioDaUrl)) {

        abrirAnuncio(anuncioDaUrl);
    }

})();
