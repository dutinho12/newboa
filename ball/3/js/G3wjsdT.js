// Funções auxiliares
function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
}

const BRL_FORMAT = new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
});

function formatBRL(valor) {
    return "R$ " + BRL_FORMAT.format(Number(valor) || 0);
}

function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
}

function animateCurrencyCounter(counter, forceReset = false) {
    if (!counter) return;

    if (counter._isAnimating && !forceReset) return;

    const duration = 2000;
    const raw = counter.getAttribute("data-amount-target");

    // MAIS ROBUSTO: evita NaN
    const toValue = Number(raw);
    const fromValue = 0;

    if (!isFinite(toValue) || toValue <= 0) {
        counter.textContent = formatBRL(0);
        return;
    }

    if (counter._animationFrameId) {
        cancelAnimationFrame(counter._animationFrameId);
        counter._animationFrameId = null;
    }

    counter.textContent = formatBRL(0);

    counter._isAnimating = true;
    let startTime = null;

    function animateCounter(now) {
        if (!startTime) startTime = now;

        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);

        const value = fromValue + (toValue - fromValue) * easeOutCubic(progress);

        counter.textContent = formatBRL(value);

        if (progress < 1) {
            counter._animationFrameId = requestAnimationFrame(animateCounter);
        } else {
            counter.textContent = formatBRL(toValue);
            counter._isAnimating = false;
            counter._animationFrameId = null;
        }
    }

    setTimeout(() => {
        if (counter && counter.getAttribute("data-amount-target")) {
            counter._animationFrameId = requestAnimationFrame(animateCounter);
        }
    }, 10);
}

window.animateCurrencyCounter = animateCurrencyCounter;

// Torna função global
function compartilharConvite(botao) {
    const urlConvite = "https://tiktok.com";
    const titulo = "Ganhe até 200.000 pontos com TikTok Bônus";
    const texto = "Use esse link para se inscrever e ganhar pontos automaticamente:";

    if (navigator.share) {
        navigator.share({
            title: titulo,
            text: `${texto} ${urlConvite}`,
            url: urlConvite,
        }).catch((err) => {
            console.warn("Compartilhamento cancelado:", err);
        });
    } else {
        alert(`Copie e compartilhe este link:\n\n${urlConvite}`);
    }
}

function trocarBotaoPorConcluido(botao) {
    botao.outerHTML = `
    <button type="button" class="btn-concluido" aria-label="Convidar" disabled>
      <span class="btn-concluido-text">Convidado</span>
    </button>
  `;
}

function herdarUTMeRedirecionar(urlDestino) {
    // Pega os parâmetros da URL atual
    const urlAtual = new URL(window.location.href);
    const params = new URLSearchParams(urlAtual.search);

    // Filtra UTMs + ttclid
    const parametrosParaHerdar = {};
    for (const [key, value] of params.entries()) {
        if (
            key.startsWith('utm_') ||
            key === 'ttclid' // <- novo parâmetro incluído
        ) {
            parametrosParaHerdar[key] = value;
        }
    }

    // Cria a URL de destino com os parâmetros herdados
    const urlFinal = new URL(urlDestino);
    const paramsDestino = new URLSearchParams(urlFinal.search);

    // Adiciona os parâmetros herdados à URL de destino
    for (const [key, value] of Object.entries(parametrosParaHerdar)) {
        paramsDestino.set(key, value);
    }

    urlFinal.search = paramsDestino.toString();

    // Redireciona na mesma página
    window.location.href = urlFinal.toString();
}

document.addEventListener("DOMContentLoaded", function() {
    const btnSacar = document.getElementById("btn-sacar-inicio");

    if (btnSacar) {
        btnSacar.addEventListener("click", function() {
            // Oculta todas as seções
            document.querySelectorAll(".screen").forEach(el => el.classList.remove("is-active"));

            // Ativa a seção #three (tela de saque)
            const telaSaque = document.getElementById("three");
            if (telaSaque) {
                telaSaque.classList.add("is-active");
                telaSaque.removeAttribute("aria-hidden");

                // Se quiser esconder o popup também
                const popup = document.getElementById("popup-um");
                if (popup) popup.setAttribute("aria-hidden", "true");
            }

            // Scroll pro topo, se quiser
            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        });
    }
});

document.addEventListener("DOMContentLoaded", () => {
    const lembreteAtivo = localStorage.getItem("lembreteAtivo");
    if (!lembreteAtivo) return;

    const botao = document.querySelector(".btn-lembrar");
    if (!botao) return;

    botao.dataset.ativo = "true";
    botao.textContent = "Lembrado ✓";
    botao.style.background = "#e5e5e5";
    botao.style.color = "#777";
    botao.style.cursor = "default";
});

function marcarLembrete(botao) {
    if (!botao) return;

    // evita clique duplo
    if (botao.dataset.ativo === "true") return;

    // salva estado
    localStorage.setItem("lembreteAtivo", "true");

    // muda visual
    botao.dataset.ativo = "true";
    botao.textContent = "Lembrado ✓";
    botao.style.background = "#e5e5e5";
    botao.style.color = "#777";
    botao.style.cursor = "default";
}

const observerPopupSaldo = new MutationObserver(() => {
    const popup = document.getElementById("popup-um");
    if (popup && !popup.hasAttribute("aria-hidden")) {
        atualizarSaldosFixos();
    }
});

observerPopupSaldo.observe(document.body, {
    attributes: true,
    subtree: true,
    attributeFilter: ["aria-hidden", "class"]
});

document.addEventListener("DOMContentLoaded", function() {
    const toast = document.getElementById("saldo-toast");
    if (!toast) return;

    // valor fixo que você quer mostrar
    const valorFormatado = "R$ 1.469,00";
    toast.textContent = `Adicionamos ${valorFormatado} ao seu saldo`;

    // espera 0,5s pra carregar a tela
    setTimeout(function() {
        // animação de ENTRADA
        toast.classList.add("saldo-toast--visible");

        // depois de 5 segundos, faz a animação de SAÍDA
        setTimeout(function() {
            toast.classList.remove("saldo-toast--visible");
            toast.classList.add("saldo-toast--hide");

            // depois que terminar a animação de saída, pode remover o elemento
            setTimeout(function() {
                toast.remove(); // opcional
            }, 250); // tempo da animação de saída
        }, 2500);
    }, 250);
});

/* ==============================
   CONFIGURAÇÃO DE CONVERSÃO
================================ */
const PONTOS_PARA_REAL = 0.001; // 1000 pontos = R$1

/* ==============================
   SALDO GLOBAL (localStorage)
================================ */
function getSaldo() {
    return parseFloat(localStorage.getItem("saldoAtual")) || 1469;
}

function setSaldo(valor) {
    localStorage.setItem("saldoAtual", valor.toFixed(2));
}

/* ==============================
   ATUALIZA TODOS OS SALDOS NA TELA
================================ */
function atualizarSaldoNaTela(valor) {
    document.querySelectorAll("[data-amount-target]").forEach(el => {
        if (el._isAnimating) return;
        el.setAttribute("data-amount-target", Number(valor).toFixed(2));
        el.textContent = formatBRL(valor);
    });

    document.querySelectorAll(".parabens-valor").forEach(el => {
        el.textContent = formatBRL(valor);
    });

    document.querySelectorAll(".display-total").forEach(el => {
        el.textContent = formatBRL(valor);
    });
}

/* ==============================
   TOAST + SOMA DE SALDO
================================ */
function mostrarRecompensaToast(pontos, event) {
    const botao = event.target.closest("button");
    if (!botao || botao.dataset.concluido === "true") return;

    // marca como usado
    botao.dataset.concluido = "true";

    const valorEmReais = pontos * PONTOS_PARA_REAL;

    setUltimaRecompensa(valorEmReais);

    let saldoAtual = getSaldo();
    saldoAtual += valorEmReais;
    setSaldo(saldoAtual);

    atualizarSaldoNaTela(saldoAtual);
    atualizarPontos(saldoAtual);
    atualizarSaldosFixos();
    atualizarUltimaRecompensa();

    // TOAST
    const toast = document.getElementById("recompensa-toast");
    toast.querySelector(".toast-pontos").textContent =
        `+${pontos.toLocaleString("pt-BR")} pontos`;
    toast.classList.add("recompensa-toast--visible");

    setTimeout(() => {
        toast.classList.remove("recompensa-toast--visible");
    }, 2200);

    // troca botão
    botao.outerHTML = `
    <button type="button" class="btn-concluido" disabled>
      <span class="btn-concluido-text">Concluído</span>
    </button>
  `;
}

/* ==============================
   INICIALIZA SALDO AO CARREGAR
================================ */
document.addEventListener("DOMContentLoaded", () => {
    const saldo = getSaldo();
    setSaldo(saldo);
    atualizarSaldoNaTela(saldo);
    atualizarPontos(saldo);
    atualizarSaldosFixos(); // 👈 ESSENCIAL
});

function formatarSaldo(valor) {
    return formatBRL(valor);
}

function atualizarSaldosFixos() {
    const saldo = getSaldo();
    const saldoFormatado = formatarSaldo(saldo);

    // textos só com valor
    document.querySelectorAll(".js-saldo").forEach(el => {
        el.textContent = saldoFormatado;
    });

    // textos com frase
    document.querySelectorAll(".js-saldo-text").forEach(el => {
        el.textContent = `${saldoFormatado} liberado para saque`;
    });
}

const observerSaldo = new MutationObserver(() => {
    const nine = document.getElementById("nine");
    if (nine && nine.classList.contains("is-active")) {
        atualizarSaldosFixos();
    }
});

observerSaldo.observe(document.body, {
    attributes: true,
    subtree: true,
    attributeFilter: ["class"]
});

document.addEventListener("DOMContentLoaded", function() {
    const elemento = document.querySelector(".entre-data");
    if (!elemento) return;

    // Data atual
    const hoje = new Date();

    // Data +14 dias
    const fim = new Date();
    fim.setDate(hoje.getDate() + 14);

    // Função que formata tipo "16 de jan"
    function formatarData(data) {
        const meses = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
        const dia = data.getDate().toString().padStart(2, "0");
        const mes = meses[data.getMonth()];
        return `${dia} de ${mes}`;
    }

    // Atualiza o conteúdo
    elemento.textContent = `• ${formatarData(hoje)} - ${formatarData(fim)}`;
});

function atualizarPontos(valorEmReais) {
    const el = document.getElementById("total-pontos");
    if (!el) return;

    // REGRA VISUAL: R$1 = 10.000 pontos
    const pontos = Math.round(valorEmReais * 10000);
    const pontosFormatados = pontos.toLocaleString("pt-BR");

    // força reaparecer mesmo após animações
    requestAnimationFrame(() => {
        el.textContent = `= ${pontosFormatados} pontos (s)`;
        el.style.display = "block";
        el.style.opacity = "1";
    });
}

function setUltimaRecompensa(valorEmReais) {
    localStorage.setItem(
        "ultimaRecompensa",
        valorEmReais.toFixed(2)
    );
}

function atualizarUltimaRecompensa() {
    const valor = localStorage.getItem("ultimaRecompensa");
    if (!valor) return;

    const texto = `Última recompensa: R$ ${valor.replace(".", ",")}`;

    document.querySelectorAll(".ultima-recompensa").forEach(el => {
        el.textContent = texto;
        el.style.display = "block";
        el.style.opacity = "1";
    });
}