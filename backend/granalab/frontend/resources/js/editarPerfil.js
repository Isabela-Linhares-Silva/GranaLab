
// Gerenciamento da tela de edição de perfil do GranaLab.
// Depende do token salvo pelo app.js em sessionStorage.

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('form-editar-perfil');
    if (!form) return;

    const API_BASE_URL = window.GRANALAB_API_URL || window.location.origin;
    const token = sessionStorage.getItem('granalab.token');

    const elementos = {
        avatarSecao: document.getElementById('secao-avatar'),
        avatarAtual: document.getElementById('avatar-atual'),
        avatarNavbar: document.getElementById('avatar-navbar'),
        avatarDropdown: document.getElementById('avatar-dropdown'),
        dadosAluno: document.getElementById('dados-aluno'),
        dadosMentor: document.getElementById('dados-mentor'),
        nomeAluno: document.getElementById('nome-aluno'),
        dataNascimento: document.getElementById('data-nascimento'),
        genero: document.getElementById('genero'),
        emailAluno: document.getElementById('email-aluno'),
        nomeMentor: document.getElementById('nome-mentor'),
        instituicao: document.getElementById('instituicao'),
        emailMentor: document.getElementById('email-mentor'),
        senhaAtual: document.getElementById('senha-atual'),
        novaSenha: document.getElementById('nova-senha'),
        confirmarSenha: document.getElementById('confirmar-senha'),
        nomeDropdown: document.getElementById('nome-dropdown'),
        tipoDropdown: document.getElementById('tipo-dropdown'),
        mensagem: document.getElementById('mensagem-perfil'),
        salvar: document.getElementById('btn-salvar'),
        editar: document.getElementById('btn-editar'),
        cancelar: document.getElementById('btn-cancelar')
    };

    let perfilOriginal = null;
    let avatarSelecionado = null;
    let tipoPerfil = null;
    let modoEdicao = false;

    const camposEditaveis = [
        elementos.nomeAluno,
        elementos.dataNascimento,
        elementos.genero,
        elementos.nomeMentor,
        elementos.instituicao,
        elementos.senhaAtual,
        elementos.novaSenha,
        elementos.confirmarSenha
    ].filter(Boolean);

    function mostrarMensagem(texto, tipo = 'erro') {
        elementos.mensagem.textContent = texto;
        elementos.mensagem.dataset.kind = tipo;
        elementos.mensagem.setAttribute('role', tipo === 'sucesso' ? 'status' : 'alert');
        elementos.mensagem.setAttribute('aria-live', tipo === 'sucesso' ? 'polite' : 'assertive');
        elementos.mensagem.hidden = false;
    }

    function limparMensagem() {
        elementos.mensagem.hidden = true;
        elementos.mensagem.textContent = '';
        delete elementos.mensagem.dataset.kind;
        elementos.mensagem.setAttribute('role', 'status');
        elementos.mensagem.setAttribute('aria-live', 'polite');
    }

    async function lerResposta(response) {
        const texto = await response.text();
        if (!texto) return null;

        try {
            return JSON.parse(texto);
        } catch {
            return { mensagem: texto };
        }
    }

    function mensagemErro(data, status) {
        if (data && typeof data === 'object') {
            const mensagensPorCodigo = {
                NOME_DUPLICADO: 'Este nome já está em uso.',
                AVATAR_INVALIDO: 'Selecione um avatar válido do catálogo.',
                SENHA_ATUAL_INCORRETA: 'A senha atual está incorreta.',
                SENHA_INVALIDA: 'A nova senha não atende às regras informadas.',
                DADOS_INVALIDOS: 'Revise os dados informados.',
                FALHA_PERSISTENCIA: 'Não foi possível salvar as alterações. Tente novamente.',
                CONFLITO_PERSISTENCIA: 'Os dados enviados conflitam com dados já existentes.'
            };
            if (data.codigo && mensagensPorCodigo[data.codigo]) return mensagensPorCodigo[data.codigo];
            if (status === 401 || status === 403) return 'Sua sessão não está autorizada. Entre novamente e tente de novo.';
            if (status === 409) return 'Os dados enviados conflitam com informações existentes.';
            if (status >= 500) return 'O servidor não conseguiu concluir a operação. Tente novamente.';
            return data.mensagem || data.message || data.erro || data.detail ||
                (Object.values(data.campos || data.errors || data.fieldErrors || {}).join(' ') || null) ||
                `Não foi possível concluir a operação (HTTP ${status}).`;
        }

        return data || 'Não foi possível concluir a operação. Confira os dados e tente novamente.';
    }

    async function requisicao(url, metodo = 'GET', corpo = undefined) {
        const opcoes = {
            method: metodo,
            headers: {
                'Accept': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        };

        if (corpo !== undefined) {
            opcoes.headers['Content-Type'] = 'application/json';
            opcoes.body = JSON.stringify(corpo);
        }

        const response = await fetch(`${API_BASE_URL}${url}`, opcoes);
        const data = await lerResposta(response);

        if (!response.ok || data?.sucesso === false) {
            const erro = new Error(mensagemErro(data, response.status));
            erro.status = response.status;
            erro.codigo = data && data.codigo;
            erro.campos = data && (data.campos || data.errors || data.fieldErrors) || {};
            throw erro;
        }

        return data;
    }

    function controlePorCampo(nome) {
        if (nome === 'urlAvatar') return document.getElementById('lista-avatares');
        if (nome === 'nome') return tipoPerfil === 'mentor' ? elementos.nomeMentor : elementos.nomeAluno;
        if (nome === 'confirmarSenha' || nome === 'confirmacaoNovaSenha') return elementos.confirmarSenha;
        const controle = form.elements.namedItem(nome);
        if (controle instanceof RadioNodeList) {
            return Array.from(controle).find((item) => !item.closest('[hidden]')) || controle[0];
        }
        return controle;
    }

    function erroInlineDoControle(controle, nome) {
        if (nome === 'urlAvatar') return document.getElementById('erro-avatar');
        return controle?.closest('.campo-perfil')?.querySelector('.field-error') || null;
    }

    function mostrarErroCampo(nome, texto) {
        const controle = controlePorCampo(nome);
        if (!controle) return null;
        controle.setAttribute('aria-invalid', 'true');
        const mensagem = erroInlineDoControle(controle, nome);
        if (mensagem) {
            mensagem.textContent = texto;
            mensagem.hidden = false;
            if (mensagem.id) {
                const ids = new Set((controle.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
                ids.add(mensagem.id);
                controle.setAttribute('aria-describedby', [...ids].join(' '));
            }
        }
        return controle;
    }

    function campoDoCodigo(codigo) {
        return ({
            NOME_DUPLICADO: 'nome', AVATAR_INVALIDO: 'urlAvatar',
            SENHA_ATUAL_INCORRETA: 'senhaAtual', SENHA_INVALIDA: null
        })[codigo] || null;
    }

    function apresentarErrosApi(erro) {
        const entradas = Object.entries(erro.campos || {});
        if (entradas.length === 0) {
            const nome = campoDoCodigo(erro.codigo);
            if (nome) entradas.push([nome, erro.message]);
        }

        const invalidos = entradas.map(([nome, texto]) => mostrarErroCampo(nome, String(texto))).filter(Boolean);
        if (invalidos.length > 0) invalidos[0].focus();
        return invalidos.length > 0;
    }

    function limparErroCampo(controle) {
        controle.removeAttribute('aria-invalid');
        const mensagem = controle.closest('.campo-perfil')?.querySelector('.field-error')
            || (controle.id === 'lista-avatares' ? document.getElementById('erro-avatar') : null);
        if (!mensagem) return;
        mensagem.textContent = '';
        mensagem.hidden = true;
        if (mensagem.id) {
            const ids = (controle.getAttribute('aria-describedby') || '').split(/\s+/).filter((id) => id && id !== mensagem.id);
            if (ids.length) controle.setAttribute('aria-describedby', ids.join(' '));
            else controle.removeAttribute('aria-describedby');
        }
    }

    function limparErrosCampos() {
        form.querySelectorAll('[aria-invalid="true"]').forEach(limparErroCampo);
        form.querySelectorAll('.field-error').forEach((mensagem) => {
            mensagem.textContent = '';
            mensagem.hidden = true;
        });
    }

    function invalidarCampo(nome, texto) {
        const controle = mostrarErroCampo(nome, texto);
        if (controle) controle.focus();
        mostrarMensagem(controle ? 'Revise o campo indicado.' : texto);
        return false;
    }

    form.addEventListener('input', (evento) => {
        if (evento.target.matches('[aria-invalid="true"]')) limparErroCampo(evento.target);
    });
    form.addEventListener('change', (evento) => {
        if (evento.target.matches('[aria-invalid="true"]')) limparErroCampo(evento.target);
    });
    document.querySelectorAll('.opcao-avatar').forEach((botao) => {
        botao.addEventListener('click', () => {
            if (document.getElementById('lista-avatares')?.getAttribute('aria-invalid') === 'true') {
                limparErroCampo(document.getElementById('lista-avatares'));
            }
        });
    });

    function caminhoImagem(caminho) {
        if (!caminho) return '../resources/img/Tartaruga.jpeg';

        if (/^(https?:|data:)/i.test(caminho)) {
            return caminho;
        }

        return `../${String(caminho).replace(/^\/+/, '')}`;
    }

    function atualizarAvatarNaTela(caminho) {
        const src = caminhoImagem(caminho);

        if (elementos.avatarAtual) elementos.avatarAtual.src = src;
        if (elementos.avatarNavbar) elementos.avatarNavbar.src = src;
        if (elementos.avatarDropdown) elementos.avatarDropdown.src = src;
    }

    function selecionarAvatar(caminho) {
        avatarSelecionado = caminho;
        atualizarAvatarNaTela(caminho);

        document.querySelectorAll('.opcao-avatar').forEach((botao) => {
            const selecionado = String(caminho || '').endsWith(botao.dataset.avatar);

            botao.classList.toggle('selecionado', selecionado);
            botao.setAttribute('aria-pressed', String(selecionado));
        });
    }

    function preencherTela(perfil, limparSenhas = true) {
        tipoPerfil = String(perfil.tipoPerfil || '').toLowerCase();

        const ehAluno = tipoPerfil === 'aluno';

        elementos.avatarSecao.hidden = !ehAluno;
        elementos.dadosAluno.hidden = !ehAluno;
        elementos.dadosMentor.hidden = ehAluno;

        if (ehAluno) {
            elementos.nomeAluno.value = perfil.nome || '';
            elementos.dataNascimento.value = perfil.dataNascimento || '';
            elementos.genero.value = perfil.genero || '';
            elementos.emailAluno.value = perfil.email || '';

            selecionarAvatar(perfil.urlAvatar);
        } else {
            elementos.nomeMentor.value = perfil.nome || '';
            elementos.instituicao.value = perfil.escolaAtua || '';
            elementos.emailMentor.value = perfil.email || '';

            atualizarAvatarNaTela(perfil.urlAvatar);
        }

        elementos.nomeDropdown.textContent = perfil.nome || '@usuario';
        elementos.tipoDropdown.textContent = ehAluno ? 'Aluno' : 'Mentor';

        perfilOriginal = { ...perfil };

        if (limparSenhas) limparCamposSenha();
    }

    function limparCamposSenha() {
        elementos.senhaAtual.value = '';
        elementos.novaSenha.value = '';
        elementos.confirmarSenha.value = '';
    }

    function definirModoEdicao(ativo) {
        modoEdicao = ativo;

        camposEditaveis.forEach((campo) => {
            if (campo) campo.disabled = !ativo;
        });

        elementos.emailAluno.disabled = true;
        elementos.emailMentor.disabled = true;

        document.querySelectorAll('.opcao-avatar').forEach((botao) => {
            botao.disabled = !ativo || tipoPerfil !== 'aluno';
        });

        elementos.editar.hidden = ativo;
        elementos.salvar.disabled = !ativo;
        elementos.cancelar.hidden = !ativo;
    }

    function restaurarPerfilOriginal() {
        if (perfilOriginal) {
            preencherTela(perfilOriginal);
        }

        limparMensagem();
        definirModoEdicao(false);
    }

    function validarFormulario() {
        limparErrosCampos();
        const nome = tipoPerfil === 'aluno'
            ? elementos.nomeAluno.value.trim()
            : elementos.nomeMentor.value.trim();

        if (nome.length < 5 || nome.length > 100) {
            return invalidarCampo('nome', 'O nome deve possuir entre 5 e 100 caracteres.');
        }

        if (tipoPerfil === 'aluno') {
            if (!elementos.dataNascimento.value) {
                return invalidarCampo('dataNascimento', 'Informe sua data de nascimento.');
            }

            if (elementos.dataNascimento.value >= new Date().toISOString().slice(0, 10)) {
                return invalidarCampo('dataNascimento', 'A data de nascimento deve ser anterior à data atual.');
            }

            if (!elementos.genero.value) {
                return invalidarCampo('genero', 'Selecione uma opção de gênero.');
            }
        }

        if (
            tipoPerfil === 'mentor' &&
            elementos.instituicao.value.trim().length > 100
        ) {
            return invalidarCampo('escolaAtua', 'A instituição deve ter no máximo 100 caracteres.');
        }

        const senhaAtual = elementos.senhaAtual.value;
        const novaSenha = elementos.novaSenha.value;
        const confirmarSenha = elementos.confirmarSenha.value;

        const iniciouAlteracaoSenha = senhaAtual || novaSenha || confirmarSenha;

        if (iniciouAlteracaoSenha) {
            if (!senhaAtual || !novaSenha || !confirmarSenha) {
                const campo = !senhaAtual ? 'senhaAtual' : !novaSenha ? 'novaSenha' : 'confirmacaoNovaSenha';
                return invalidarCampo(campo, 'Para alterar a senha, preencha os três campos.');
            }

            if (
                novaSenha.length < 8 ||
                novaSenha.length > 255 ||
                /\s/.test(novaSenha)
            ) {
                return invalidarCampo('novaSenha', 'A nova senha deve ter entre 8 e 255 caracteres e não pode conter espaços.');
            }

            if (novaSenha !== confirmarSenha) {
                return invalidarCampo('confirmacaoNovaSenha', 'A nova senha e a confirmação não correspondem.');
            }
        }

        return true;
    }

    async function salvarPerfil(evento) {
        evento.preventDefault();

        if (!modoEdicao || !validarFormulario()) return;

        elementos.salvar.disabled = true;
        limparMensagem();

        const payload = tipoPerfil === 'aluno'
            ? {
                nome: elementos.nomeAluno.value.trim(),
                dataNascimento: elementos.dataNascimento.value,
                genero: elementos.genero.value,
                urlAvatar: avatarSelecionado
            }
            : {
                nome: elementos.nomeMentor.value.trim(),
                escolaAtua: elementos.instituicao.value.trim()
            };

        const dadosSenha = {
            senhaAtual: elementos.senhaAtual.value,
            novaSenha: elementos.novaSenha.value,
            confirmacaoNovaSenha: elementos.confirmarSenha.value
        };

        const temAlteracaoSenha = Boolean(
            dadosSenha.senhaAtual ||
            dadosSenha.novaSenha ||
            dadosSenha.confirmacaoNovaSenha
        );

        let perfilAtualizado = null;
        let etapa = 'perfil';
        try {
            perfilAtualizado = await requisicao(
                '/usuarios/me',
                'PATCH',
                payload
            );

            preencherTela(perfilAtualizado, !temAlteracaoSenha);

            if (temAlteracaoSenha) {
                etapa = 'senha';
                await requisicao(
                    '/usuarios/me/senha',
                    'POST',
                    dadosSenha
                );

                limparCamposSenha();
            }

            try {
                const usuarioSessao = JSON.parse(
                    sessionStorage.getItem('granalab.usuario') || '{}'
                );

                usuarioSessao.nome = perfilAtualizado.nome;
                usuarioSessao.urlAvatar = perfilAtualizado.urlAvatar;

                sessionStorage.setItem(
                    'granalab.usuario',
                    JSON.stringify(usuarioSessao)
                );
            } catch (_) {
                // A sessão será consultada novamente pelo backend na próxima tela.
            }

            definirModoEdicao(false);

            mostrarMensagem(
                temAlteracaoSenha
                    ? 'Perfil e senha atualizados com sucesso!'
                    : 'Perfil atualizado com sucesso!',
                'sucesso'
            );

        } catch (erro) {
            const possuiErrosDeCampo = apresentarErrosApi(erro);
            const mensagemFalha = erro.status
                ? erro.message
                : 'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.';
            if (etapa === 'senha' && perfilAtualizado) {
                mostrarMensagem(possuiErrosDeCampo
                    ? 'O perfil foi atualizado, mas a senha não. Revise os campos de senha indicados.'
                    : `O perfil foi atualizado, mas a senha não: ${mensagemFalha}`);
            } else {
                mostrarMensagem(possuiErrosDeCampo
                    ? 'Revise os campos indicados.'
                    : mensagemFalha);
            }

        } finally {
            elementos.salvar.disabled = !modoEdicao;
        }
    }

    async function iniciar() {
        if (!token) {
            mostrarMensagem('Sua sessão expirou. Faça login novamente.');
            elementos.editar.disabled = true;
            return;
        }

        try {
            const perfil = await requisicao('/usuarios/me');

            preencherTela(perfil);
            definirModoEdicao(false);

        } catch (erro) {
            mostrarMensagem(
                erro.status
                    ? erro.message
                    : 'Não foi possível conectar ao servidor para carregar seu perfil.'
            );

            elementos.editar.disabled = true;
        }
    }

    elementos.editar.addEventListener('click', () => {
        limparMensagem();
        definirModoEdicao(true);
    });

    elementos.cancelar.addEventListener('click', restaurarPerfilOriginal);

    form.addEventListener('submit', salvarPerfil);

    document.querySelectorAll('.opcao-avatar').forEach((botao) => {
        botao.addEventListener('click', () => {
            if (!modoEdicao || tipoPerfil !== 'aluno') return;

            selecionarAvatar(`/resources/img/${botao.dataset.avatar}`);
        });
    });

    document.querySelectorAll('.mostrar-senha').forEach((botao) => {
        botao.addEventListener('click', () => {
            const campo = document.getElementById(botao.dataset.target);

            if (!campo) return;

            campo.type = campo.type === 'password' ? 'text' : 'password';

            botao.setAttribute(
                'aria-label',
                campo.type === 'password' ? 'Mostrar senha' : 'Ocultar senha'
            );
        });
    });

    const dropdownToggle = document.getElementById('dropdown-toggle');
    const userMenu = document.getElementById('user-menu');

    if (dropdownToggle && userMenu) {
        dropdownToggle.addEventListener('click', () => {
            userMenu.style.display =
                userMenu.style.display === 'none' ? 'block' : 'none';
        });

        document.addEventListener('click', (evento) => {
            if (
                !dropdownToggle.contains(evento.target) &&
                !userMenu.contains(evento.target)
            ) {
                userMenu.style.display = 'none';
            }
        });
    }

    iniciar();
});
