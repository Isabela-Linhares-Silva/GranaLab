// Permite sobrescrever a API em ambientes separados; por padrão usa a mesma origem da página.
const API_BASE_URL = window.GRANALAB_API_URL || window.location.origin;

const APRESENTACAO_CATEGORIAS = {
    1: {
        titulo: 'Quizzes',
        classe: 'card-ciano',
        botao: 'btn-ciano-cor',
        imagem: 'Quizzes.png',
        descricao: 'Teste seus conhecimentos de um jeito divertido.',
        destino: 'quizzes.html'
    },
    2: {
        titulo: 'Videoaulas',
        classe: 'card-amarelo',
        botao: 'btn-amarelo-cor',
        imagem: 'Videos.png',
        descricao: 'Entenda o dinheiro com explicações simples.',
        destino: 'videoaulas.html'
    },
    3: {
        titulo: 'Desmonte do Anúncio',
        classe: 'card-roxo',
        botao: 'btn-roxo-cor',
        imagem: 'Desmonte.png',
        descricao: 'Descubra o que está por trás das promessas.',
        destino: 'quizzes.html?quiz=anuncios'
    },
    4: {
        titulo: 'Turmas',
        classe: 'card-verde',
        botao: 'btn-verde-cor',
        imagem: 'Turmas.png',
        descricao: 'Aprenda e compartilhe descobertas com sua turma.'
    }
};

document.addEventListener('DOMContentLoaded', () => {
    const cadastro = document.getElementById('form-cadastro');
    const login = document.getElementById('form-login');
    const recuperar = document.getElementById('form-recuperar-senha');
    const redefinir = document.getElementById('form-redefinir-senha');

    if (cadastro) configurarCadastro(cadastro);
    if (login) configurarLogin(login);
    if (recuperar) configurarRecuperacao(recuperar);
    if (redefinir) configurarRedefinicao(redefinir);
    document.querySelectorAll('form').forEach(configurarLimpezaDeErroDeCampo);
    configurarPaginaDePerfil();
    configurarMenuPrincipal();
    configurarLogout();
});

function configurarLogout() {
    document.querySelectorAll('a.link-sair').forEach((link) => {
        link.addEventListener('click', () => {
            sessionStorage.removeItem('granalab.token');
            sessionStorage.removeItem('granalab.usuario');
        });
    });
}

function configurarCadastro(form) {
    const camposAluno = document.getElementById('campos-aluno');
    const camposMentor = document.getElementById('campos-mentor');
    const perfilAluno = document.getElementById('perfil-aluno');
    const perfilMentor = document.getElementById('perfil-mentor');
    const dataNascimento = document.getElementById('data-nascimento');
    const mensagem = document.getElementById('mensagem-erro');
    const botao = document.getElementById('btn-cadastrar');

    if (dataNascimento) dataNascimento.max = dataLocalISO();

    const atualizarPerfil = () => {
        const alunoSelecionado = perfilAluno.checked;
        camposAluno.hidden = !alunoSelecionado;
        camposMentor.hidden = alunoSelecionado;
        dataNascimento.required = alunoSelecionado;
        document.getElementById('genero').required = alunoSelecionado;
    };
    perfilAluno.addEventListener('change', atualizarPerfil);
    perfilMentor.addEventListener('change', atualizarPerfil);
    atualizarPerfil();

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        limparMensagem(mensagem);
        limparInvalidos(form);

        const perfil = perfilAluno.checked ? 'aluno' : 'mentor';
        const nome = document.getElementById('nome').value.trim();
        const email = document.getElementById('email').value.trim();
        const senha = document.getElementById('senha').value;
        const confirmaSenha = document.getElementById('confirma-senha').value;
        const campos = perfil === 'aluno'
            ? [document.getElementById('nome'), dataNascimento, document.getElementById('genero'), document.getElementById('email'), document.getElementById('senha'), document.getElementById('confirma-senha')]
            : [document.getElementById('nome'), document.getElementById('email'), document.getElementById('senha'), document.getElementById('confirma-senha')];

        if (!validarObrigatorios(campos, mensagem)) return;
        if (!validarEmail(email, document.getElementById('email'), mensagem)) return;
        if (senha.length < 8) return invalidar(document.getElementById('senha'), mensagem, 'A senha deve possuir no mínimo 8 caracteres.');
        if (/\s/.test(senha)) return invalidar(document.getElementById('senha'), mensagem, 'A senha não deve conter espaços em branco.');
        if (senha !== confirmaSenha) return invalidar(document.getElementById('confirma-senha'), mensagem, 'As senhas não correspondem.');
        if (perfil === 'aluno' && dataNascimento.value > dataNascimento.max) {
            return invalidar(dataNascimento, mensagem, 'A data de nascimento não pode ser futura.');
        }

        const payload = perfil === 'aluno'
            ? { nome, dataNascimento: dataNascimento.value, genero: document.getElementById('genero').value, email, senha, confirmaSenha }
            : { nome, escolaAtua: document.getElementById('escola').value.trim() || null, email, senha, confirmaSenha };

        await enviarFormulario({
            form, button: botao, message: mensagem, url: `/auth/cadastro/${perfil}`,
            payload,
            successMessage: 'Cadastro realizado com sucesso. Você será direcionado para o login.',
            onSuccess: () => window.setTimeout(() => { window.location.href = '../index.html'; }, 1200)
        });
    });
}

function configurarLogin(form) {
    const mensagem = document.getElementById('mensagem-erro-login');
    const botao = document.getElementById('btn-login');
    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        limparMensagem(mensagem);
        limparInvalidos(form);

        const emailInput = document.getElementById('email');
        const senhaInput = document.getElementById('senha');
        const email = emailInput.value.trim();
        if (!validarObrigatorios([emailInput, senhaInput], mensagem)) return;
        if (!validarEmail(email, emailInput, mensagem)) return;

        await enviarFormulario({
            form, button: botao, message: mensagem, url: '/auth/login', payload: { email, senha: senhaInput.value },
            onSuccess: (data) => {
                const usuario = data.usuario || data;
                const token = data.token;
                if (!token || !usuario.tipoPerfil) {
                    mostrarMensagem(mensagem, 'A resposta do servidor não contém as informações de sessão esperadas.');
                    return;
                }
                sessionStorage.setItem('granalab.token', token);
                sessionStorage.setItem('granalab.usuario', JSON.stringify(usuario));
                const perfil = normalizarPerfil(usuario.tipoPerfil);
                window.location.href = perfil === 'aluno' ? 'pages/aluno.html' : 'pages/mentor.html';
            }
        });
    });
}

function configurarRecuperacao(form) {
    const mensagem = document.getElementById('mensagem-recuperacao');
    const botao = document.getElementById('btn-recuperar');
    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        limparMensagem(mensagem);
        limparInvalidos(form);
        const emailInput = document.getElementById('email');
        const email = emailInput.value.trim();
        if (!validarObrigatorios([emailInput], mensagem)) return;
        if (!validarEmail(email, emailInput, mensagem)) return;
        sessionStorage.setItem('granalab.email-recuperacao', email);

        await enviarFormulario({
            form, button: botao, message: mensagem, url: '/auth/redefinir-senha', payload: { email },
            successMessage: 'Solicitação recebida. O envio automático do token por e-mail ainda não está habilitado no servidor.'
        });
    });
}

function configurarRedefinicao(form) {
    const mensagem = document.getElementById('mensagem-redefinicao');
    const emailInput = document.getElementById('email');
    const emailSalvo = sessionStorage.getItem('granalab.email-recuperacao');
    const parametros = new URLSearchParams(window.location.search);
    if (emailSalvo) emailInput.value = emailSalvo;
    if (parametros.has('email')) emailInput.value = parametros.get('email');
    if (parametros.has('token')) document.getElementById('token').value = parametros.get('token');

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        limparMensagem(mensagem);
        limparInvalidos(form);
        const tokenInput = document.getElementById('token');
        const senhaInput = document.getElementById('nova-senha');
        const confirmaInput = document.getElementById('confirma-senha');
        const email = emailInput.value.trim();
        const senha = senhaInput.value;
        const confirmaSenha = confirmaInput.value;

        if (!validarObrigatorios([emailInput, tokenInput, senhaInput, confirmaInput], mensagem)) return;
        if (!validarEmail(email, emailInput, mensagem)) return;
        if (senha.length < 8) return invalidar(senhaInput, mensagem, 'A nova senha deve possuir no mínimo 8 caracteres.');
        if (/\s/.test(senha)) return invalidar(senhaInput, mensagem, 'A nova senha não deve conter espaços em branco.');
        if (senha !== confirmaSenha) return invalidar(confirmaInput, mensagem, 'As senhas não correspondem.');
        // A API atual só solicita a emissão do token e não valida token nem altera senha.
        senhaInput.value = '';
        confirmaInput.value = '';
        mostrarMensagem(mensagem, 'A redefinição não foi concluída: o servidor ainda não disponibiliza a validação do token e a atualização da senha. Sua senha permanece inalterada.');
    });
}

function configurarPaginaDePerfil() {
    const destino = document.getElementById('perfil-usuario');
    if (!destino) return;
    const token = sessionStorage.getItem('granalab.token');
    if (!token) {
        window.location.replace('../index.html');
        return;
    }

    fetch(`${API_BASE_URL}/usuarios/me`, {
        headers: { 'Accept': 'application/json', 'Authorization': `Bearer ${token}` }
    })
        .then(async (response) => {
            const perfil = await lerResposta(response);
            if (!response.ok) throw new Error(mensagemDaApi(perfil, response.status));

            sessionStorage.setItem('granalab.usuario', JSON.stringify(perfil));
            destino.textContent = `Olá, ${perfil.nome}. Abrindo seu menu...`;
            window.location.replace('menu.html');
        })
        .catch((error) => {
            destino.textContent = error.message || 'Não foi possível carregar seus dados. Tente entrar novamente.';
        });
}

async function configurarMenuPrincipal() {
    const elementoNome = document.getElementById('nome-menu');
    if (!elementoNome) return;

    const token = sessionStorage.getItem('granalab.token');
    const usuario = lerUsuarioDaSessao();
    if (!token || !usuario) {
        window.location.replace('../index.html');
        return;
    }

    const nome = usuario.nome || '@usuario';
    elementoNome.textContent = nome;

    const perfil = normalizarPerfil(usuario.tipoPerfil);
    if (perfil !== 'aluno' && perfil !== 'mentor') {
        sessionStorage.removeItem('granalab.token');
        sessionStorage.removeItem('granalab.usuario');
        window.location.replace('../index.html');
        return;
    }

    const nomeDropdown = document.getElementById('nome-dropdown-menu');
    const tipoDropdown = document.getElementById('tipo-dropdown-menu');
    if (nomeDropdown) nomeDropdown.textContent = nome;
    if (tipoDropdown) tipoDropdown.textContent = usuario.tipoPerfil || 'Aluno';

    const avatar = usuario.urlAvatar;
    if (avatar) {
        const avatarMenu = document.getElementById('avatar-menu');
        const avatarDropdown = document.getElementById('avatar-dropdown-menu');
        if (avatarMenu) avatarMenu.src = avatar;
        if (avatarDropdown) avatarDropdown.src = avatar;
    }
    const dropdownToggle = document.getElementById('dropdown-toggle');
    const userMenu = document.getElementById('user-menu');

    if (dropdownToggle && userMenu) {
        dropdownToggle.addEventListener('click', () => {
            userMenu.style.display =
                userMenu.style.display === 'none' ? 'block' : 'none';
        });

        document.addEventListener('click', (evento) => {
            if (!dropdownToggle.contains(evento.target) &&
                !userMenu.contains(evento.target)) {
                userMenu.style.display = 'none';
            }
        });
    }

    const elementosCategorias = {
        carregando: document.getElementById('categorias-carregando'),
        vazio: document.getElementById('categorias-vazio'),
        erro: document.getElementById('categorias-erro'),
        mensagemErro: document.getElementById('categorias-mensagem-erro'),
        tentar: document.getElementById('tentar-categorias'),
        grade: document.getElementById('grid-categorias')
    };

    if (!Object.values(elementosCategorias).every(Boolean)) return;

    const carregarCategorias = async () => {
        elementosCategorias.carregando.hidden = false;
        elementosCategorias.vazio.hidden = true;
        elementosCategorias.erro.hidden = true;
        elementosCategorias.grade.hidden = true;
        elementosCategorias.grade.setAttribute('aria-busy', 'true');
        elementosCategorias.grade.replaceChildren();

        try {
            const response = await fetch(`${API_BASE_URL}/categorias`, {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });
            const categorias = await lerResposta(response);

            if (response.status === 401) {
                sessionStorage.removeItem('granalab.token');
                sessionStorage.removeItem('granalab.usuario');
                window.location.replace('../index.html');
                return;
            }

            if (!response.ok) {
                throw new Error(mensagemDaApi(categorias, response.status));
            }
            if (!Array.isArray(categorias)) {
                throw new Error('O servidor retornou uma lista de categorias inválida.');
            }

            elementosCategorias.carregando.hidden = true;
            if (categorias.length === 0) {
                elementosCategorias.vazio.hidden = false;
                elementosCategorias.grade.setAttribute('aria-busy', 'false');
                return;
            }
            if (categorias.length !== Object.keys(APRESENTACAO_CATEGORIAS).length) {
                throw new Error('O catálogo de categorias está incompleto. Tente novamente.');
            }

            const idsEncontrados = new Set();
            const cards = categorias.map((categoria) => {
                const idCategoria = Number(categoria.idCategoria);
                const apresentacao = APRESENTACAO_CATEGORIAS[idCategoria];

                if (!apresentacao || categoria.titulo !== apresentacao.titulo || idsEncontrados.has(idCategoria)) {
                    throw new Error('O catálogo de categorias retornou dados inesperados.');
                }
                idsEncontrados.add(idCategoria);

                return criarCardCategoria(categoria, apresentacao, perfil);
            });

            elementosCategorias.grade.replaceChildren(...cards);
            elementosCategorias.grade.hidden = false;
            elementosCategorias.grade.setAttribute('aria-busy', 'false');
        } catch (error) {
            elementosCategorias.carregando.hidden = true;
            elementosCategorias.grade.hidden = true;
            elementosCategorias.grade.setAttribute('aria-busy', 'false');
            elementosCategorias.mensagemErro.textContent = error.message
                || 'Não foi possível carregar as categorias. Tente novamente.';
            elementosCategorias.erro.hidden = false;
        }
    };

    elementosCategorias.tentar.addEventListener('click', carregarCategorias);
    await carregarCategorias();
}

function criarCardCategoria(categoria, apresentacao, perfil) {
    const card = document.createElement('article');
    card.className = `card-categoria ${apresentacao.classe}`;

    const imagem = document.createElement('img');
    imagem.src = `../resources/img/${apresentacao.imagem}`;
    imagem.alt = '';
    imagem.className = 'categoria-img';
    imagem.loading = 'lazy';

    const titulo = document.createElement('h3');
    titulo.textContent = categoria.titulo;

    const descricao = document.createElement('p');
    descricao.textContent = apresentacao.descricao;

    const explorar = document.createElement('a');
    explorar.className = `btn-explorar ${apresentacao.botao}`;
    explorar.textContent = 'Explorar →';
    explorar.setAttribute('aria-label', `Explorar categoria ${categoria.titulo}`);

    if (Number(categoria.idCategoria) === 4) {
        explorar.href = perfil === 'mentor' ? 'turmasMentor.html' : 'turmas.html';
    } else {
        explorar.href = apresentacao.destino;
    }

    card.append(imagem, titulo, descricao, explorar);
    return card;
}

async function enviarFormulario({ form, button, message, url, payload, successMessage, onSuccess }) {
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    try {
        const response = await fetch(`${API_BASE_URL}${url}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await lerResposta(response);
        if (!response.ok || data?.sucesso === false) {
            const camposInvalidos = marcarCamposDaApi(form, data);
            mostrarMensagem(message, camposInvalidos
                ? 'Revise os campos destacados.'
                : mensagemDaApi(data, response.status));
            return;
        }
        if (successMessage) mostrarMensagem(message, successMessage, 'success');
        if (onSuccess) onSuccess(data);
    } catch (error) {
        mostrarMensagem(message, 'Não foi possível conectar ao servidor. Tente novamente em instantes.');
    } finally {
        button.disabled = false;
        button.removeAttribute('aria-busy');
    }
}

async function lerResposta(response) {
    const texto = await response.text();
    if (!texto) return {};
    try { return JSON.parse(texto); } catch { return { mensagem: texto }; }
}

function mensagemDaApi(data, status) {
    if (typeof data === 'string') return data;
    if (!data || typeof data !== 'object') {
        return 'Não foi possível concluir a solicitação. Confira os dados e tente novamente.';
    }
    const mensagensPorCodigo = {
        EX001: 'Preencha os campos obrigatórios.',
        EX002: 'Informe um e-mail válido.',
        EX003: 'Este e-mail já está cadastrado.',
        EX004: 'As senhas não correspondem.',
        EX005: 'Não foi possível concluir o cadastro. Tente novamente.',
        EX006: 'O domínio do e-mail informado é inválido.',
        EX007: 'A data de nascimento informada é inválida.',
        EX008: 'A senha deve possuir no mínimo 8 caracteres.',
        EX009: 'A senha não deve conter espaços em branco.',
        EX010: 'E-mail não cadastrado.',
        EX011: 'Senha incorreta.',
        NOME_DUPLICADO: 'Este nome já está em uso.',
        AVATAR_INVALIDO: 'Selecione um avatar válido do catálogo.',
        SENHA_ATUAL_INCORRETA: 'A senha atual está incorreta.',
        SENHA_INVALIDA: 'A nova senha não atende às regras informadas.'
    };
    if (data.codigo && mensagensPorCodigo[data.codigo]) return mensagensPorCodigo[data.codigo];
    const mensagem = data.erro || data.message || data.mensagem || data.detail;
    if (mensagem) return mensagem;
    if (data.errors && typeof data.errors === 'object') return Object.values(data.errors).join(' ');
    if (status === 409) return 'Este e-mail já está cadastrado.';
    if (status === 401) return 'E-mail ou senha inválidos.';
    return 'Não foi possível concluir a solicitação. Confira os dados e tente novamente.';
}

function validarObrigatorios(campos, mensagem) {
    const vazio = campos.find((campo) => !campo.value.trim());
    if (!vazio) return true;
    const label = document.querySelector(`label[for="${vazio.id}"]`);
    invalidar(vazio, mensagem, `Preencha o campo ${label ? label.textContent.replace('(opcional)', '').trim() : 'obrigatório'}.`);
    return false;
}

function validarEmail(email, input, mensagem) {
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return true;
    invalidar(input, mensagem, 'Informe um e-mail em formato válido.');
    return false;
}

function invalidar(campo, mensagem, texto) {
    campo.setAttribute('aria-invalid', 'true');
    const temMensagemInline = mostrarErroDoCampo(campo, texto);
    campo.focus();
    mostrarMensagem(mensagem, temMensagemInline ? 'Revise o campo indicado.' : texto);
    return false;
}

function marcarCamposDaApi(form, data) {
    const erros = errosDeCampo(data);
    const entradas = Object.entries(erros);
    if (entradas.length === 0) {
        const nomeCampo = campoDoCodigo(data && data.codigo);
        if (nomeCampo) entradas.push([nomeCampo, mensagemDaApi(data)]);
    }

    const camposComErro = entradas.map(([nome, texto]) => {
        const campo = campoDoFormulario(form, nome);
        if (!campo || typeof campo.setAttribute !== 'function') return null;
        campo.setAttribute('aria-invalid', 'true');
        mostrarErroDoCampo(campo, String(texto));
        return campo;
    }).filter(Boolean);

    if (camposComErro.length > 0) camposComErro[0].focus();
    return camposComErro.length > 0;
}

function limparInvalidos(form) {
    form.querySelectorAll('[aria-invalid="true"]').forEach((campo) => limparErroDoCampo(campo));
    form.querySelectorAll('[data-field-error-for]').forEach((mensagem) => {
        mensagem.textContent = '';
        mensagem.hidden = true;
    });
}

function configurarLimpezaDeErroDeCampo(form) {
    ['input', 'change'].forEach((evento) => form.addEventListener(evento, (event) => {
        if (event.target.matches('[aria-invalid="true"]')) limparErroDoCampo(event.target);
    }));
}

function errosDeCampo(data) {
    if (!data || typeof data !== 'object') return {};
    const erros = data.campos || data.errors || data.fieldErrors;
    return erros && typeof erros === 'object' && !Array.isArray(erros) ? erros : {};
}

function campoDoCodigo(codigo) {
    return ({
        EX001: null,
        EX002: 'email', EX003: 'email', EX004: 'confirmaSenha', EX006: 'email',
        EX007: 'dataNascimento', EX008: 'senha', EX009: 'senha',
        EX010: 'email', EX011: 'senha', NOME_DUPLICADO: 'nome',
        AVATAR_INVALIDO: 'urlAvatar', SENHA_ATUAL_INCORRETA: 'senhaAtual',
        SENHA_INVALIDA: 'novaSenha'
    })[codigo] || null;
}

function campoDoFormulario(form, nome) {
    const aliases = {
        confirmarSenha: 'confirmaSenha', confirmacaoNovaSenha: 'confirmarSenha',
        urlAvatar: 'urlAvatar'
    };
    const chave = aliases[nome] || nome;
    const controle = form.elements.namedItem(chave);
    if (controle instanceof RadioNodeList) {
        return Array.from(controle).find((item) => !item.closest('[hidden]')) || controle[0];
    }
    if (controle && !controle.closest('[hidden]')) return controle;
    const porId = form.querySelector(`#${CSS.escape(chave)}`);
    return porId && !porId.closest('[hidden]') ? porId : null;
}

function mostrarErroDoCampo(campo, texto) {
    const mensagem = campo.closest('.field, .campo, .campo-perfil')
        ?.querySelector('[data-field-error-for]');
    if (!mensagem) return false;
    mensagem.textContent = texto;
    mensagem.hidden = false;
    if (mensagem.id) {
        const ids = new Set((campo.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
        ids.add(mensagem.id);
        campo.setAttribute('aria-describedby', [...ids].join(' '));
    }
    return true;
}

function limparErroDoCampo(campo) {
    campo.removeAttribute('aria-invalid');
    const mensagem = campo.closest('.field, .campo, .campo-perfil')
        ?.querySelector('[data-field-error-for]');
    if (!mensagem) return;
    mensagem.textContent = '';
    mensagem.hidden = true;
    if (mensagem.id) {
        const ids = (campo.getAttribute('aria-describedby') || '').split(/\s+/).filter((id) => id && id !== mensagem.id);
        if (ids.length) campo.setAttribute('aria-describedby', ids.join(' '));
        else campo.removeAttribute('aria-describedby');
    }
}

function limparMensagem(elemento) {
    elemento.hidden = true;
    elemento.textContent = '';
    elemento.removeAttribute('data-kind');
}

function mostrarMensagem(elemento, texto, tipo = 'error') {
    elemento.textContent = texto;
    elemento.dataset.kind = tipo;
    elemento.hidden = false;
}

function normalizarPerfil(tipo) {
    return String(tipo).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function dataLocalISO() {
    const hoje = new Date();
    const deslocamento = hoje.getTimezoneOffset() * 60000;
    return new Date(hoje.getTime() - deslocamento).toISOString().slice(0, 10);
}

function lerUsuarioDaSessao() {
    try { return JSON.parse(sessionStorage.getItem('granalab.usuario') || 'null'); }
    catch { return null; }
}
