// Seleciona todos os botões do menu
const botoes = document.querySelectorAll(".botao-menu");

// Seleciona todas as telas
const telas = document.querySelectorAll(".tela");

// Percorre os botões
botoes.forEach(botao => {

    botao.addEventListener("click", () => {

        // Remove a seleção de todos os botões
        botoes.forEach(item => {
            item.classList.remove("ativo");
        });

        // Ativa o botão clicado
        botao.classList.add("ativo");

        // Esconde todas as telas
        telas.forEach(tela => {
            tela.classList.remove("ativa");
        });

        // Mostra a tela escolhida
        const telaEscolhida = botao.dataset.tela;

        document.getElementById(telaEscolhida).classList.add("ativa");
        window.scrollTo(0, 0);

    });

});
// Atalhos da página inicial

const atalhos = document.querySelectorAll(".botao-destaque");

atalhos.forEach(botao => {

    botao.addEventListener("click", () => {

        const tela = botao.dataset.tela;

        const botaoMenu = document.querySelector(
            `.botao-menu[data-tela="${tela}"]`
        );

        if (botaoMenu) {
            botaoMenu.click();
        }

    });

});
// FUNCIONALIDADE DO MURAL DE IDEIAS

const campoAutor = document.getElementById("autor-ideia");
const campoTitulo = document.getElementById("nome-ideia");
const campoCategoria = document.getElementById("categoria-ideia");
const campoDescricao = document.getElementById("descricao-ideia");
const campoFoto = document.getElementById("foto-ideia");
const formularioMural = document.getElementById("formulario-mural");
const avisoLoginPublicar = document.getElementById("aviso-login-publicar");
const ideiasPublicadas = document.getElementById("ideias-publicadas");
const avisoListaIdeias = document.getElementById("aviso-lista-ideias");
const mensagemMural = document.getElementById("mensagem-mural");
const mensagemFeed = document.getElementById("mensagem-feed");
const formularioAutenticacao = document.getElementById("formulario-autenticacao");
const formularioRecuperarSenha = document.getElementById("formulario-recuperar-senha");
const formularioNovaSenha = document.getElementById("formulario-nova-senha");
const contaConectada = document.getElementById("conta-conectada");
const emailConectado = document.getElementById("email-conectado");
const mensagemAutenticacao = document.getElementById("mensagem-autenticacao");
const botoesAutenticacao = formularioAutenticacao.querySelectorAll("button");

// PRÉ-VISUALIZAÇÃO DA FOTO

const previewFoto = document.getElementById("preview-foto");
const imagensPreview = document.getElementById("imagens-preview");
let enderecosPreview = [];
let ideias = [];
let modoRedefinicaoSenha = false;
let sessaoAtual = null;
const maxFotosIdeia = 5;

function mostrarMensagemAutenticacao(texto) {
    mensagemAutenticacao.textContent = texto;
}

function atualizarConta(user) {
    sessaoAtual = user || null;
    if (modoRedefinicaoSenha) {
        formularioAutenticacao.hidden = true;
        formularioRecuperarSenha.hidden = true;
        formularioNovaSenha.hidden = false;
        contaConectada.hidden = true;
        formularioMural.hidden = true;
        avisoLoginPublicar.hidden = false;
        renderizarIdeias();
        return;
    }

    const autenticado = Boolean(user);
    formularioAutenticacao.hidden = autenticado;
    document.getElementById("esqueci-senha").hidden = autenticado;
    formularioRecuperarSenha.hidden = true;
    formularioNovaSenha.hidden = true;
    contaConectada.hidden = !autenticado;
    formularioMural.hidden = !autenticado;
    avisoLoginPublicar.hidden = autenticado;
    emailConectado.textContent = autenticado ? user.email : "";
    renderizarIdeias();
}

function mostrarMensagem(texto) {
    mensagemMural.textContent = texto;
}

if (!window.supabaseClient) {
    mostrarMensagemAutenticacao("A conexão com o Supabase ainda não está configurada.");
    botoesAutenticacao.forEach(botao => {
        botao.disabled = true;
    });
} else {
    window.supabaseClient.auth.onAuthStateChange((evento, sessao) => {
        if (evento === "PASSWORD_RECOVERY") {
            modoRedefinicaoSenha = true;
            mostrarMensagemAutenticacao("Defina uma nova senha para sua conta.");
        } else if (evento === "SIGNED_OUT") {
            modoRedefinicaoSenha = false;
        }
        atualizarConta(sessao && sessao.user);
    });

    window.supabaseClient.auth.getSession().then(({ data, error }) => {
        if (error) {
            console.error("Erro ao verificar a sessão:", error);
            mostrarMensagemAutenticacao("Não foi possível verificar sua sessão. Tente recarregar a página.");
            return;
        }

        atualizarConta(data.session && data.session.user);
    });

    formularioAutenticacao.addEventListener("submit", async evento => {
        evento.preventDefault();
        const botaoEntrar = document.getElementById("entrar-conta");
        const botaoCriar = document.getElementById("criar-conta");
        botoesAutenticacao.forEach(botao => {
            botao.disabled = true;
        });
        mostrarMensagemAutenticacao("Entrando...");

        try {
            const { error } = await window.supabaseClient.auth.signInWithPassword({
                email: document.getElementById("email-conta").value.trim(),
                password: document.getElementById("senha-conta").value
            });

            if (error) {
                throw error;
            }

            formularioAutenticacao.reset();
            mostrarMensagemAutenticacao("");
        } catch (erro) {
            console.error("Erro ao entrar na conta:", erro);
            mostrarMensagemAutenticacao("Não foi possível entrar. Confira o e-mail e a senha e tente novamente.");
        } finally {
            botaoEntrar.disabled = false;
            botaoCriar.disabled = false;
        }
    });

    document.getElementById("esqueci-senha").addEventListener("click", () => {
        document.getElementById("email-recuperacao").value =
            document.getElementById("email-conta").value.trim();
        formularioAutenticacao.hidden = true;
        document.getElementById("esqueci-senha").hidden = true;
        formularioRecuperarSenha.hidden = false;
        mostrarMensagemAutenticacao("");
    });

    document.getElementById("voltar-login").addEventListener("click", () => {
        formularioRecuperarSenha.hidden = true;
        formularioAutenticacao.hidden = false;
        document.getElementById("esqueci-senha").hidden = false;
        mostrarMensagemAutenticacao("");
    });

    formularioRecuperarSenha.addEventListener("submit", async evento => {
        evento.preventDefault();
        const botao = formularioRecuperarSenha.querySelector("button[type='submit']");
        botao.disabled = true;
        mostrarMensagemAutenticacao("Enviando solicitação...");

        try {
            const { error } = await window.supabaseClient.auth.resetPasswordForEmail(
                document.getElementById("email-recuperacao").value.trim(),
                {
                    redirectTo: `${window.location.origin}${window.location.pathname}`
                }
            );

            if (error) {
                throw error;
            }

            mostrarMensagemAutenticacao(
                "Se houver uma conta com esse e-mail, enviaremos um link para redefinir a senha."
            );
        } catch (erro) {
            console.error("Erro ao solicitar redefinição de senha:", erro);
            mostrarMensagemAutenticacao("Não foi possível enviar o link. Confira o e-mail e tente novamente.");
        } finally {
            botao.disabled = false;
        }
    });

    formularioNovaSenha.addEventListener("submit", async evento => {
        evento.preventDefault();
        const novaSenha = document.getElementById("nova-senha").value;
        const confirmacao = document.getElementById("confirmar-nova-senha").value;

        if (novaSenha !== confirmacao) {
            mostrarMensagemAutenticacao("As senhas não coincidem.");
            return;
        }

        const botao = formularioNovaSenha.querySelector("button[type='submit']");
        botao.disabled = true;
        mostrarMensagemAutenticacao("Atualizando sua senha...");

        try {
            const { data, error } = await window.supabaseClient.auth.updateUser({
                password: novaSenha
            });

            if (error) {
                throw error;
            }

            modoRedefinicaoSenha = false;
            formularioNovaSenha.reset();
            atualizarConta(data.user);
            mostrarMensagemAutenticacao("Senha atualizada. Você já pode entrar com ela.");
        } catch (erro) {
            console.error("Erro ao atualizar a senha:", erro);
            mostrarMensagemAutenticacao("Não foi possível atualizar a senha. Solicite um novo link e tente novamente.");
        } finally {
            botao.disabled = false;
        }
    });

    document.getElementById("criar-conta").addEventListener("click", async () => {
        if (!formularioAutenticacao.reportValidity()) {
            return;
        }

        const botaoEntrar = document.getElementById("entrar-conta");
        const botaoCriar = document.getElementById("criar-conta");
        botoesAutenticacao.forEach(botao => {
            botao.disabled = true;
        });
        mostrarMensagemAutenticacao("Criando sua conta...");

        try {
            const { data, error } = await window.supabaseClient.auth.signUp({
                email: document.getElementById("email-conta").value.trim(),
                password: document.getElementById("senha-conta").value,
                options: {
                    emailRedirectTo: window.location.href
                }
            });

            if (error) {
                throw error;
            }

            formularioAutenticacao.reset();
            mostrarMensagemAutenticacao(
                data.session
                    ? "Conta criada e acesso iniciado."
                    : "Cadastro iniciado. Confira seu e-mail para confirmar a conta."
            );
        } catch (erro) {
            console.error("Erro ao criar a conta:", erro);
            mostrarMensagemAutenticacao("Não foi possível criar a conta. Confira os dados e tente novamente.");
        } finally {
            botaoEntrar.disabled = false;
            botaoCriar.disabled = false;
        }
    });

    document.getElementById("sair-conta").addEventListener("click", async () => {
        try {
            const { error } = await window.supabaseClient.auth.signOut();
            if (error) {
                throw error;
            }
            mostrarMensagemAutenticacao("Você saiu da sua conta.");
        } catch (erro) {
            console.error("Erro ao sair da conta:", erro);
            mostrarMensagemAutenticacao("Não foi possível sair da conta. Tente novamente.");
        }
    });
}

function normalizarIdeia(publicacao) {
    const fotosSalvas = Array.isArray(publicacao.fotos) ? publicacao.fotos : [];
    const fotos = fotosSalvas
        .map(foto => typeof foto === "string" ? foto : foto && foto.url)
        .filter(endereco => typeof endereco === "string");

    if (!fotos.length && publicacao.foto_url) {
        fotos.push(publicacao.foto_url);
    }

    return {
        id: publicacao.id,
        usuarioId: publicacao.usuario_id,
        autor: publicacao.autor,
        titulo: publicacao.titulo,
        categoria: publicacao.categoria,
        descricao: publicacao.descricao,
        fotos,
        criadoEm: publicacao.criado_em,
        curtidas: Array.isArray(publicacao.curtidas)
            ? publicacao.curtidas.map(curtida => curtida.usuario_id)
            : [],
        comentarios: Array.isArray(publicacao.comentarios)
            ? publicacao.comentarios
                .map(comentario => ({
                    id: comentario.id,
                    autor: comentario.autor,
                    texto: comentario.texto,
                    criadoEm: comentario.criado_em
                }))
                .sort((a, b) => Date.parse(a.criadoEm) - Date.parse(b.criadoEm))
            : []
    };
}

async function carregarIdeiasRemotas() {
    if (!window.supabaseClient) {
        mensagemFeed.textContent = "O mural compartilhado não está configurado.";
        avisoListaIdeias.hidden = true;
        return;
    }

    mensagemFeed.textContent = "Carregando as publicações...";

    try {
        const { data, error } = await window.supabaseClient
            .from("ideias")
            .select("id, usuario_id, autor, titulo, categoria, descricao, foto_url, fotos, criado_em, curtidas(usuario_id), comentarios(id, autor, texto, criado_em)")
            .order("criado_em", { ascending: false });

        if (error) {
            throw error;
        }

        ideias = data.map(normalizarIdeia);
        mensagemFeed.textContent = "";
        renderizarIdeias();
    } catch (erro) {
        console.error("Erro ao carregar as ideias do Supabase:", erro);
        mensagemFeed.textContent = "Não foi possível carregar o mural. Atualize a página ou tente novamente mais tarde.";
        avisoListaIdeias.hidden = true;
    }
}

function criarComentario(comentario) {
    const item = document.createElement("article");
    item.className = "comentario-item";

    const cabecalho = document.createElement("div");
    cabecalho.className = "comentario-cabecalho";

    const autor = document.createElement("strong");
    autor.textContent = comentario.autor;
    cabecalho.appendChild(autor);

    const data = document.createElement("time");
    data.dateTime = comentario.criadoEm;
    data.textContent = new Intl.DateTimeFormat("pt-BR", {
        dateStyle: "medium",
        timeStyle: "short"
    }).format(new Date(comentario.criadoEm));
    cabecalho.appendChild(data);
    item.appendChild(cabecalho);

    const texto = document.createElement("p");
    texto.textContent = comentario.texto;
    item.appendChild(texto);

    return item;
}

function criarCartaoIdeia(ideia) {
    const cartao = document.createElement("article");
    cartao.className = "ideia-card";
    cartao.dataset.ideiaId = ideia.id;

    const cabecalho = document.createElement("div");
    cabecalho.className = "ideia-autoria";

    const autor = document.createElement("strong");
    autor.textContent = ideia.autor;
    cabecalho.appendChild(autor);

    const data = document.createElement("time");
    data.dateTime = ideia.criadoEm;
    data.textContent = new Intl.DateTimeFormat("pt-BR", {
        dateStyle: "medium",
        timeStyle: "short"
    }).format(new Date(ideia.criadoEm));
    cabecalho.appendChild(data);
    cartao.appendChild(cabecalho);

    const titulo = document.createElement("h4");
    titulo.textContent = ideia.titulo;
    cartao.appendChild(titulo);

    const categoria = document.createElement("span");
    categoria.className = "ideia-categoria";
    categoria.textContent = ideia.categoria;
    cartao.appendChild(categoria);

    const descricao = document.createElement("p");
    descricao.textContent = ideia.descricao;
    cartao.appendChild(descricao);

    const fotos = Array.isArray(ideia.fotos)
        ? ideia.fotos
        : (ideia.foto ? [ideia.foto] : []);
    if (fotos.length) {
        const galeria = document.createElement("div");
        galeria.className = "ideia-fotos";
        fotos.forEach((endereco, indice) => {
            const foto = document.createElement("img");
            foto.src = endereco;
            foto.alt = `Foto ${indice + 1} da ideia: ${ideia.titulo}`;
            galeria.appendChild(foto);
        });
        cartao.appendChild(galeria);
    }

    const interacoes = document.createElement("div");
    interacoes.className = "ideia-interacoes";

    const podeInteragir = Boolean(sessaoAtual) && !modoRedefinicaoSenha;
    const curtiu = podeInteragir && ideia.curtidas.includes(sessaoAtual.id);
    const botaoCurtir = document.createElement("button");
    botaoCurtir.type = "button";
    botaoCurtir.className = `botao-curtir${curtiu ? " curtiu" : ""}`;
    botaoCurtir.dataset.ideiaId = ideia.id;
    botaoCurtir.hidden = !podeInteragir;
    botaoCurtir.setAttribute("aria-pressed", String(curtiu));
    botaoCurtir.textContent = curtiu ? "♥ Curtido" : "♡ Curtir";
    interacoes.appendChild(botaoCurtir);

    const contadorCurtidas = document.createElement("span");
    contadorCurtidas.className = "contador-curtidas";
    contadorCurtidas.textContent = `${ideia.curtidas.length} ${ideia.curtidas.length === 1 ? "curtida" : "curtidas"}`;
    interacoes.appendChild(contadorCurtidas);
    cartao.appendChild(interacoes);

    const areaComentarios = document.createElement("section");
    areaComentarios.className = "ideia-comentarios";

    const tituloComentarios = document.createElement("h5");
    tituloComentarios.textContent = "Comentários";
    areaComentarios.appendChild(tituloComentarios);

    const listaComentarios = document.createElement("div");
    listaComentarios.className = "lista-comentarios";
    ideia.comentarios.forEach(comentario => {
        listaComentarios.appendChild(criarComentario(comentario));
    });
    areaComentarios.appendChild(listaComentarios);

    const formularioComentario = document.createElement("form");
    formularioComentario.className = "formulario-comentario";
    formularioComentario.dataset.ideiaId = ideia.id;
    formularioComentario.hidden = !podeInteragir;

    const autorComentario = document.createElement("input");
    autorComentario.name = "autor-comentario";
    autorComentario.type = "text";
    autorComentario.placeholder = "Seu nome";
    autorComentario.maxLength = 60;
    autorComentario.required = true;
    autorComentario.setAttribute("aria-label", "Seu nome para o comentário");
    formularioComentario.appendChild(autorComentario);

    const textoComentario = document.createElement("textarea");
    textoComentario.name = "texto-comentario";
    textoComentario.placeholder = "Escreva um comentário...";
    textoComentario.maxLength = 500;
    textoComentario.rows = 2;
    textoComentario.required = true;
    textoComentario.setAttribute("aria-label", "Escreva um comentário");
    formularioComentario.appendChild(textoComentario);

    const botaoComentar = document.createElement("button");
    botaoComentar.type = "submit";
    botaoComentar.textContent = "Comentar";
    formularioComentario.appendChild(botaoComentar);
    areaComentarios.appendChild(formularioComentario);

    const avisoLoginComentario = document.createElement("p");
    avisoLoginComentario.className = "aviso-login-comentario";
    avisoLoginComentario.textContent = "Entre na sua conta para curtir ou comentar nesta ideia.";
    avisoLoginComentario.hidden = podeInteragir;
    areaComentarios.appendChild(avisoLoginComentario);

    const mensagem = document.createElement("p");
    mensagem.className = "mensagem-interacao";
    mensagem.setAttribute("role", "status");
    mensagem.setAttribute("aria-live", "polite");
    areaComentarios.appendChild(mensagem);

    cartao.appendChild(areaComentarios);

    return cartao;
}

function renderizarIdeias() {
    ideias.sort((a, b) => Date.parse(b.criadoEm) - Date.parse(a.criadoEm));
    ideiasPublicadas.replaceChildren(...ideias.map(criarCartaoIdeia));
    avisoListaIdeias.hidden = ideias.length > 0 || Boolean(mensagemFeed.textContent);
    if (!ideias.length && !mensagemFeed.textContent) {
        avisoListaIdeias.textContent = "Ainda não há publicações. Seja a primeira pessoa a compartilhar uma ideia!";
    }
}

function prepararFoto(arquivo) {
    return new Promise((resolve, reject) => {
        const endereco = URL.createObjectURL(arquivo);
        const imagem = new Image();

        imagem.onload = () => {
            URL.revokeObjectURL(endereco);
            try {
                const escala = Math.min(1, 1200 / Math.max(imagem.width, imagem.height));
                const canvas = document.createElement("canvas");
                canvas.width = Math.round(imagem.width * escala);
                canvas.height = Math.round(imagem.height * escala);

                const contexto = canvas.getContext("2d");
                if (!contexto) {
                    throw new Error("Não foi possível preparar a foto.");
                }

                contexto.drawImage(imagem, 0, 0, canvas.width, canvas.height);
                canvas.toBlob(blob => {
                    if (!blob) {
                        reject(new Error("Não foi possível compactar a foto."));
                        return;
                    }
                    resolve(blob);
                }, "image/webp", 0.82);
            } catch (erro) {
                reject(erro);
            }
        };

        imagem.onerror = () => {
            URL.revokeObjectURL(endereco);
            reject(new Error("Não foi possível abrir a foto selecionada."));
        };

        imagem.src = endereco;
    });
}

function limparPreviewFotos() {
    enderecosPreview.forEach(endereco => URL.revokeObjectURL(endereco));
    enderecosPreview = [];
    imagensPreview.replaceChildren();
    previewFoto.hidden = true;
}

carregarIdeiasRemotas();

ideiasPublicadas.addEventListener("click", async evento => {
    if (!(evento.target instanceof Element)) {
        return;
    }

    const botao = evento.target.closest(".botao-curtir");
    if (!botao) {
        return;
    }

    const ideia = ideias.find(item => item.id === botao.dataset.ideiaId);
    if (!ideia) {
        return;
    }

    if (!sessaoAtual || modoRedefinicaoSenha) {
        botao.closest(".ideia-card").querySelector(".mensagem-interacao").textContent =
            "Entre na sua conta para curtir esta ideia.";
        return;
    }

    const usuarioId = sessaoAtual.id;
    const curtiu = ideia.curtidas.includes(usuarioId);
    botao.disabled = true;
    try {
        const resultado = curtiu
            ? await window.supabaseClient
                .from("curtidas")
                .delete()
                .eq("ideia_id", ideia.id)
                .eq("usuario_id", usuarioId)
            : await window.supabaseClient
                .from("curtidas")
                .insert({ ideia_id: ideia.id, usuario_id: usuarioId });

        if (resultado.error) {
            throw resultado.error;
        }

        ideia.curtidas = curtiu
            ? ideia.curtidas.filter(id => id !== usuarioId)
            : [...ideia.curtidas, usuarioId];

        const quantidade = ideia.curtidas.length;
        botao.classList.toggle("curtiu", !curtiu);
        botao.setAttribute("aria-pressed", String(!curtiu));
        botao.textContent = curtiu ? "♡ Curtir" : "♥ Curtido";
        botao.parentElement.querySelector(".contador-curtidas").textContent =
            `${quantidade} ${quantidade === 1 ? "curtida" : "curtidas"}`;
        botao.closest(".ideia-card").querySelector(".mensagem-interacao").textContent =
            curtiu ? "Curtida removida." : "Você curtiu esta ideia.";
    } catch (erro) {
        console.error("Erro ao salvar a curtida no Supabase:", erro);
        botao.closest(".ideia-card").querySelector(".mensagem-interacao").textContent =
            "Não foi possível salvar sua curtida. Tente novamente.";
    } finally {
        botao.disabled = false;
    }
});

ideiasPublicadas.addEventListener("submit", async evento => {
    const formulario = evento.target;
    if (!(formulario instanceof HTMLFormElement) || !formulario.matches(".formulario-comentario")) {
        return;
    }
    evento.preventDefault();

    const cartao = formulario.closest(".ideia-card");
    const mensagem = cartao.querySelector(".mensagem-interacao");

    if (!sessaoAtual || modoRedefinicaoSenha) {
        formulario.hidden = true;
        cartao.querySelector(".aviso-login-comentario").hidden = false;
        mensagem.textContent = "Entre na sua conta para comentar nesta ideia.";
        return;
    }

    const ideiaId = formulario.dataset.ideiaId;
    const ideia = ideias.find(item => item.id === ideiaId);
    const autor = formulario.elements.namedItem("autor-comentario").value.trim();
    const texto = formulario.elements.namedItem("texto-comentario").value.trim();

    if (!ideia || !autor || !texto) {
        mensagem.textContent = "Preencha seu nome e comentário antes de enviar.";
        return;
    }

    const botaoComentar = formulario.querySelector("button[type='submit']");
    botaoComentar.disabled = true;
    try {
        const { data, error } = await window.supabaseClient
            .from("comentarios")
            .insert({
                ideia_id: ideia.id,
                usuario_id: sessaoAtual.id,
                autor,
                texto
            })
            .select("id, autor, texto, criado_em")
            .single();

        if (error) {
            throw error;
        }

        const comentario = {
            id: data.id,
            autor: data.autor,
            texto: data.texto,
            criadoEm: data.criado_em
        };
        ideia.comentarios.push(comentario);
        cartao.querySelector(".lista-comentarios").appendChild(criarComentario(comentario));
        formulario.reset();
        mensagem.textContent = "Comentário publicado.";
    } catch (erro) {
        console.error("Erro ao salvar o comentário no Supabase:", erro);
        mensagem.textContent = "Não foi possível publicar o comentário. Tente novamente.";
    } finally {
        botaoComentar.disabled = false;
    }
});

campoFoto.addEventListener("change", () => {

    limparPreviewFotos();
    const arquivos = Array.from(campoFoto.files);
    if (!arquivos.length) {
        return;
    }

    if (arquivos.length > maxFotosIdeia) {
        mostrarMensagem(`Escolha no máximo ${maxFotosIdeia} fotos por ideia.`);
        campoFoto.value = "";
        return;
    }

    if (arquivos.some(arquivo => !arquivo.type.startsWith("image/"))) {
        mostrarMensagem("Selecione apenas arquivos de imagem.");
        campoFoto.value = "";
        return;
    }

    arquivos.forEach((arquivo, indice) => {
        const endereco = URL.createObjectURL(arquivo);
        enderecosPreview.push(endereco);
        const imagem = document.createElement("img");
        imagem.src = endereco;
        imagem.alt = `Pré-visualização da foto ${indice + 1}`;
        imagensPreview.appendChild(imagem);
    });

    previewFoto.hidden = false;
    mostrarMensagem("");

});

formularioMural.addEventListener("submit", async evento => {
    evento.preventDefault();

    if (!sessaoAtual || modoRedefinicaoSenha) {
        mostrarMensagem("Entre na sua conta para publicar uma ideia.");
        return;
    }

    const usuarioId = sessaoAtual.id;
    const autor = campoAutor.value.trim();
    const titulo = campoTitulo.value.trim();
    const categoria = campoCategoria.value;
    const descricao = campoDescricao.value.trim();

    if (!autor || !titulo || !categoria || !descricao) {
        mostrarMensagem("Preencha seu nome, título, categoria e descrição antes de publicar.");
        return;
    }

    const arquivos = Array.from(campoFoto.files);
    if (arquivos.length > maxFotosIdeia) {
        mostrarMensagem(`Escolha no máximo ${maxFotosIdeia} fotos por ideia.`);
        return;
    }
    if (arquivos.some(arquivo => !arquivo.type.startsWith("image/"))) {
        mostrarMensagem("Selecione apenas arquivos de imagem.");
        return;
    }

    const botaoPublicar = formularioMural.querySelector("button[type='submit']");
    botaoPublicar.disabled = true;
    mostrarMensagem("Preparando sua publicação...");

    const fotosEnviadas = [];
    try {
        for (const arquivo of arquivos) {
            const blob = await prepararFoto(arquivo);
            if (blob.size > 5 * 1024 * 1024) {
                throw new Error("Uma das fotos compactadas ficou maior que 5 MB. Escolha uma imagem menor.");
            }

            const identificador = window.crypto && typeof window.crypto.randomUUID === "function"
                ? window.crypto.randomUUID()
                : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
            const caminho = `${usuarioId}/${identificador}.webp`;
            const { error: erroUpload } = await window.supabaseClient
                .storage
                .from("mural-fotos")
                .upload(caminho, blob, { contentType: "image/webp", upsert: false });

            if (erroUpload) {
                throw erroUpload;
            }

            const { data: urlPublica } = window.supabaseClient
                .storage
                .from("mural-fotos")
                .getPublicUrl(caminho);
            fotosEnviadas.push({ url: urlPublica.publicUrl, path: caminho });
        }

        const { data, error } = await window.supabaseClient
            .from("ideias")
            .insert({
                usuario_id: usuarioId,
                autor,
                titulo,
                categoria,
                descricao,
                foto_url: fotosEnviadas.length ? fotosEnviadas[0].url : null,
                fotos: fotosEnviadas
            })
            .select("id, usuario_id, autor, titulo, categoria, descricao, foto_url, fotos, criado_em")
            .single();

        if (error) {
            throw error;
        }

        ideias.unshift(normalizarIdeia(data));
        renderizarIdeias();
        formularioMural.reset();
        limparPreviewFotos();
        mostrarMensagem("Sua ideia foi publicada para toda a comunidade.");
    } catch (erro) {
        console.error("Erro ao publicar a ideia no Supabase:", erro);
        if (fotosEnviadas.length) {
            try {
                const { error: erroRemocao } = await window.supabaseClient
                    .storage
                    .from("mural-fotos")
                    .remove(fotosEnviadas.map(foto => foto.path));
                if (erroRemocao) {
                    console.error("Não foi possível remover as fotos após a falha na publicação:", erroRemocao);
                }
            } catch (erroRemocao) {
                console.error("Não foi possível remover as fotos após a falha na publicação:", erroRemocao);
            }
        }

        mostrarMensagem(
            erro.message && erro.message.startsWith("Uma das fotos compactadas")
                ? erro.message
                : "Não foi possível publicar no mural compartilhado. Confira a conexão e tente novamente."
        );
    } finally {
        botaoPublicar.disabled = false;
    }
});

window.addEventListener("pagehide", () => {
    enderecosPreview.forEach(endereco => URL.revokeObjectURL(endereco));
});
// SISTEMA DE VÍDEO AULAS

const botoesAulas = document.querySelectorAll(".assistir-aula");

const gradeAulas = document.querySelector(".grade-aulas");
const tituloAulas = document.querySelector(".titulo-aulas");
const playerAula = document.getElementById("player-aula");

const tituloVideo = document.getElementById("titulo-video");
const descricaoVideo = document.getElementById("descricao-video");
const videoAula = document.getElementById("video-aula");
const videoFallback = document.getElementById("video-fallback");
const linkVideoYoutube = document.getElementById("link-video-youtube");

const voltarAulas = document.getElementById("voltar-aulas");

const videos = [
    {
        titulo: "Conhecendo o projeto e o site",
        descricao: "Apresentação do Tech Sustentável na Palma da Mão, explicação do que você vai aprender e como navegar no site.",
        youtubeId: "af-Bcl_6fLs"
    },
    {
        titulo: "WhatsApp Business básico",
        descricao: "Aprenda a configurar o WhatsApp Business, criar catálogo, mensagem de ausência e organizar clientes de forma simples.",
        youtubeId: "jt4thbJHs6I"
    },
    {
        titulo: "Controle de gastos & Google Planilhas",
        descricao: "Como criar uma planilha no celular para anotar entradas, saídas e controlar melhor o dinheiro e os materiais.",
        youtubeId: "XExzXKkXEpE"
    },
    {
        titulo: "Canva simples – fazendo artes",
        descricao: "Aprenda a criar artes bonitas e rápidas no Canva, sem precisar saber design, para divulgar seu trabalho.",
        youtubeId: "i9ilc1wM7DQ"
    },
    {
        titulo: "Editando fotos no PicsArt",
        descricao: "Aprenda a editar fotos de forma simples no PicsArt: cortar, ajustar brilho, fundo e deixar suas imagens mais profissionais.",
        youtubeId: "8PAhqqnhOO0"
    },
    {
        titulo: "Encerramento + CapCut",
        descricao: "Resumo de tudo o que aprendemos e uma introdução rápida ao CapCut para criar vídeos simples de divulgação.",
        youtubeId: "A6klN7g3LrQ"
    }
];
// ABRIR A AULA ESCOLHIDA

botoesAulas.forEach(botao => {

    botao.addEventListener("click", () => {

        const numeroAula = Number(botao.dataset.aula);
        const aula = videos[numeroAula - 1];

        tituloVideo.textContent = aula.titulo;
        descricaoVideo.textContent = aula.descricao;
        if (aula.youtubeId) {
            const origem = encodeURIComponent(window.location.origin);
            videoAula.src =
                `https://www.youtube.com/embed/${aula.youtubeId}?rel=0&origin=${origem}`;
            linkVideoYoutube.href = `https://www.youtube.com/watch?v=${aula.youtubeId}`;
            videoFallback.hidden = false;
        } else {
            videoAula.removeAttribute("src");
            videoFallback.hidden = true;
        }

        tituloAulas.style.display = "none";
        gradeAulas.style.display = "none";
        playerAula.style.display = "block";

    });

});
// VOLTAR PARA A LISTA DE AULAS

voltarAulas.addEventListener("click", () => {

    videoAula.removeAttribute("src");
    videoFallback.hidden = true;
    playerAula.style.display = "none";
    tituloAulas.style.display = "block";
    gradeAulas.style.display = "grid";

});