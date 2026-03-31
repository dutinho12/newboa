// ===== TIMER DO TOPO =====
let totalSeconds = 16 * 60 + 38;

const hoursSpan = document.getElementById("hours");
const minutesSpan = document.getElementById("minutes");
const secondsSpan = document.getElementById("seconds");

function updateTimer() {
    if (totalSeconds <= 0) {
        totalSeconds = 0;
        return;
    }

    totalSeconds--;

    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;

    hoursSpan.textContent = String(h).padStart(2, "0");
    minutesSpan.textContent = String(m).padStart(2, "0");
    secondsSpan.textContent = String(s).padStart(2, "0");
}

setInterval(updateTimer, 1000);

// ===== MÚSICA =====
const music = new Audio("https://onlinettk.com/RiJsI29/assets/music.mp3");
music.loop = true;

const musicButton = document.getElementById("musicButton");
const musicIcon = document.getElementById("musicIcon");

let isMuted = false;

function updateMusicIcon() {
    if (isMuted) {
        musicIcon.src = "https://onlinettk.com/RiJsI29/assets/images/music-svgrepo-off.webp";
        musicIcon.alt = "Música desligada";
    } else {
        musicIcon.src = "https://onlinettk.com/RiJsI29/assets/images/music-svgrepo-com.svg";
        musicIcon.alt = "Música ligada";
    }
}

updateMusicIcon();

window.addEventListener("load", () => {
    music.play().catch(() => {
        isMuted = true;
        updateMusicIcon();

        const startOnFirstInteraction = () => {
            music.play().then(() => {
                isMuted = false;
                updateMusicIcon();
            }).catch(() => { });
        };

        window.addEventListener("click", startOnFirstInteraction, {
            once: true
        });
        window.addEventListener("touchstart", startOnFirstInteraction, {
            once: true
        });
    });
});

musicButton.addEventListener("click", () => {
    if (isMuted) {
        music.play().then(() => {
            isMuted = false;
            updateMusicIcon();
        }).catch(err => {
            console.error("Erro ao tocar música:", err);
        });
    } else {
        music.pause();
        isMuted = true;
        updateMusicIcon();
    }
});

// ===== SONS =====
const rewardSound = new Audio("https://onlinettk.com/RiJsI29/assets/reward-sound.mp3");
rewardSound.volume = 0.8;

const crowdSounds = [
    new Audio("https://onlinettk.com/RiJsI29/assets/torcida-feliz.mp3"),
    new Audio("https://onlinettk.com/RiJsI29/assets/efeito-caixa.mp3")
];
crowdSounds.forEach(s => s.volume = 0.9);

const chuteEfeitoSound = new Audio("https://onlinettk.com/RiJsI29/assets/chute-efeito.mp3");
chuteEfeitoSound.volume = 0.9;

function playRandomCrowd() {
    const index = Math.floor(Math.random() * crowdSounds.length);
    const sfx = crowdSounds[index];
    try {
        sfx.currentTime = 0;
        sfx.play().catch(() => { });
    } catch (e) { }
}

function playChuteEfeito() {
    try {
        chuteEfeitoSound.currentTime = 0;
        chuteEfeitoSound.play().catch(() => { });
    } catch (e) { }
}

// ===== helper para manter parâmetros da URL =====
function goToVenda1() {
    const query = window.location.search || "";
    const hash = window.location.hash || "";
    window.location.href = "https://goldepremiados.netlify.app/ball/3/" + query + hash;
}

// ===== CHUTES E SALDO =====
const kickBtn = document.getElementById("kickHotspot");
const ballEl = document.getElementById("kickBall");
const legEl = document.getElementById("kickLeg");
const saldoSpan = document.getElementById("saldoValor");
const shotsCounterEl = document.getElementById("shotsCounter");
const withdrawBtn = document.querySelector(".btn-resgatar");

const rewardFlash = document.getElementById("rewardFlash");
const rewardFlashValue = document.getElementById("rewardFlashValue");

const initialSaldo = 0;
let saldo = initialSaldo;
let kicking = false;

// controle de saque
let canWithdraw = false;

// botão de resgatar do topo começa desabilitado
if (withdrawBtn) {
    withdrawBtn.disabled = true;
    withdrawBtn.addEventListener("click", () => {
        if (!canWithdraw) return;
        goToVenda1();
    });
}

const rewards = [110, 37, 14, 110, 387, 37, 110, 664]; // 8 chutes
const totalShots = rewards.length;
let shotIndex = 0;

function updateShotsCounter() {
    const remaining = totalShots - shotIndex;
    shotsCounterEl.textContent = `Chances restantes: ${remaining}/${totalShots}`;
}

const ballStart = {
    bottom: "11%",
    left: "50%",
    scale: 1
};

function resetBall() {
    ballEl.style.bottom = ballStart.bottom;
    ballEl.style.left = ballStart.left;
    ballEl.style.transform = `translateX(-50%) scale(${ballStart.scale})`;
}

resetBall();
updateShotsCounter();

const tilePositions = {
    "110": {
        bottom: "74%",
        left: "74%",
        scale: 0.8
    }, // <- ajustado
    "37": {
        bottom: "76%",
        left: "21%",
        scale: 0.8
    },
    "14": {
        bottom: "52%",
        left: "21%",
        scale: 0.8
    },
    "387": {
        bottom: "52%",
        left: "60%",
        scale: 0.8
    },
    "664": {
        bottom: "52%",
        left: "60%",
        scale: 0.8
    }
};

function moveBallToValue(value) {
    const pos = tilePositions[String(value)];
    if (!pos) return;
    ballEl.style.bottom = pos.bottom;
    ballEl.style.left = pos.left;
    ballEl.style.transform = `translateX(-50%) scale(${pos.scale})`;
}

function animateSaldo(from, to, duration = 800) {
    const start = performance.now();

    function step(now) {
        const progress = Math.min((now - start) / duration, 1);
        const current = Math.round(from + (to - from) * progress);
        saldoSpan.textContent = current;
        if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
}

function showReward(value) {
    if (!rewardFlash) return;

    try {
        rewardSound.currentTime = 0;
        rewardSound.play().catch(() => { });
    } catch (e) { }

    rewardFlash.classList.remove("is-animating");
    void rewardFlash.offsetWidth;
    rewardFlash.classList.add("is-animating");

    const duration = 900;
    const start = performance.now();

    function step(now) {
        const progress = Math.min((now - start) / duration, 1);
        const current = Math.round(value * progress);
        rewardFlashValue.textContent = current;
        if (progress < 1) {
            requestAnimationFrame(step);
        }
    }

    requestAnimationFrame(step);
}

// ===== MODAL PRÊMIO =====
const modalScreen = document.getElementById("two");
const modalCloseBtn = document.querySelector("[data-modal-close]");
const popupValorSpan = document.getElementById("popupValorBig");
const popupTimerSpan = document.getElementById("popupTimer");
let popupTimerInterval = null;

function startPopupTimer(totalSecs) {
    if (popupTimerInterval) clearInterval(popupTimerInterval);

    function render() {
        const h = Math.floor(totalSecs / 3600);
        const m = Math.floor((totalSecs % 3600) / 60);
        const s = totalSecs % 60;
        popupTimerSpan.textContent =
            `${String(h).padStart(2, "0")} : ${String(m).padStart(2, "0")} : ${String(s).padStart(2, "0")}`;
    }
    render();
    popupTimerInterval = setInterval(() => {
        if (totalSecs <= 0) {
            clearInterval(popupTimerInterval);
            return;
        }
        totalSecs--;
        render();
    }, 1000);
}

function openModal() {
    // usa o saldo numérico direto (valor correto)
    const numeroSaldo = saldo;

    popupValorSpan.textContent = numeroSaldo.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });

    startPopupTimer(15 * 60);
    modalScreen.classList.add("is-modal");
    modalScreen.setAttribute("aria-hidden", "false");
}

function closeModal() {
    modalScreen.classList.remove("is-modal");
    modalScreen.setAttribute("aria-hidden", "true");
    if (popupTimerInterval) clearInterval(popupTimerInterval);
}

// botão RESGATAR do popup -> /venda1 (com parâmetros)
if (modalCloseBtn) {
    modalCloseBtn.addEventListener("click", () => {
        goToVenda1();
    });
}

// ===== BOTÃO VOLTAR MOSTRA POPUP =====
const backButton = document.getElementById("backButton");
if (backButton) {
    backButton.addEventListener("click", (e) => {
        e.preventDefault();
        openModal();
    });
}

// ===== MODAL CONVITE / MAIS CHANCES =====
const inviteModal = document.getElementById("inviteModal");
const btnMaisChances = document.getElementById("btnMaisChances");
const btnShareInvite = document.getElementById("btnShareInvite");
const inviteCloseBtns = document.querySelectorAll("[data-invite-close]");
const shareUrl = "https://www.tiktok.com";

function openInviteModal() {
    inviteModal.classList.add("is-modal");
    inviteModal.setAttribute("aria-hidden", "false");
}

function closeInviteModal() {
    inviteModal.classList.remove("is-modal");
    inviteModal.setAttribute("aria-hidden", "true");
}

inviteCloseBtns.forEach(btn => {
    btn.addEventListener("click", closeInviteModal);
});

async function shareTikTokLink() {
    const shareData = {
        title: "Gol de Prêmios",
        text: "Vem ganhar prêmios comigo no TikTok!",
        url: shareUrl
    };

    if (navigator.share) {
        try {
            await navigator.share(shareData);
        } catch (e) { }
    } else if (navigator.clipboard) {
        try {
            await navigator.clipboard.writeText(shareUrl);
            alert("Link copiado: " + shareUrl);
        } catch (e) {
            window.prompt("Copie o link abaixo:", shareUrl);
        }
    } else {
        window.open(shareUrl, "_blank");
    }
}

if (btnMaisChances) {
    btnMaisChances.addEventListener("click", () => {
        openInviteModal();
        shareTikTokLink();
    });
}

if (btnShareInvite) {
    btnShareInvite.addEventListener("click", () => {
        shareTikTokLink();
    });
}

// ===== MODAL QR CODE =====
const qrModal = document.getElementById("qrModal");
const btnQrCode = document.getElementById("btnQrCode");
const qrCloseBtns = document.querySelectorAll("[data-qr-close]");

function openQrModal() {
    qrModal.classList.add("is-modal");
    qrModal.setAttribute("aria-hidden", "false");
}

function closeQrModal() {
    qrModal.classList.remove("is-modal");
    qrModal.setAttribute("aria-hidden", "true");
}

if (btnQrCode) {
    btnQrCode.addEventListener("click", openQrModal);
}
qrCloseBtns.forEach(btn => btn.addEventListener("click", closeQrModal));

// ===== TUTORIAL INICIAL =====
const tutorialOverlay = document.getElementById("tutorialOverlay");

function hideTutorial() {
    if (!tutorialOverlay || tutorialOverlay.classList.contains("hidden")) return;
    tutorialOverlay.classList.add("hidden");
    setTimeout(() => {
        if (tutorialOverlay && tutorialOverlay.parentNode) {
            tutorialOverlay.parentNode.removeChild(tutorialOverlay);
        }
    }, 260);
}

if (tutorialOverlay) {
    tutorialOverlay.addEventListener("click", hideTutorial);
    window.addEventListener("load", () => {
        setTimeout(hideTutorial, 3000);
    });
}

// CLICK DO CHUTE
kickBtn.addEventListener("click", () => {
    if (kicking) return;

    playChuteEfeito();

    if (shotIndex >= rewards.length) {
        openModal();
        return;
    }

    kicking = true;
    const reward = rewards[shotIndex];
    const isLastShot = (shotIndex === rewards.length - 1);

    legEl.classList.add("visible");
    ballEl.classList.add("visible");
    resetBall();
    void ballEl.offsetWidth;

    setTimeout(() => {
        legEl.classList.add("kicking");
        moveBallToValue(reward);
    }, 80);

    setTimeout(() => {
        legEl.classList.remove("kicking");
        legEl.classList.remove("visible");
    }, 810);

    setTimeout(() => {
        const oldSaldo = saldo;
        const newSaldo = saldo + reward;
        saldo = newSaldo;

        showReward(reward);
        animateSaldo(oldSaldo, newSaldo, 900);

        setTimeout(() => {
            playRandomCrowd();
        }, 1000);

        shotIndex += 1;
        updateShotsCounter();

        if (isLastShot) {
            if (withdrawBtn) {
                canWithdraw = true; // agora pode sacar
                withdrawBtn.disabled = false;
                withdrawBtn.classList.add("btn-resgatar--white");
            }
            setTimeout(openModal, 3000);
        }
    }, 1400);

    setTimeout(() => {
        ballEl.classList.remove("visible");
        resetBall();
        kicking = false;
    }, 2300);
});