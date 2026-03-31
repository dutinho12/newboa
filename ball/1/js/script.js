// PASSAR PARAMETROS
const DESTINO = "https://goldepremiados.netlify.app/ball/2/";
const qs = window.location.search || "";
const cta = document.getElementById("cta");
cta.href = DESTINO + (qs ? (DESTINO.includes("?") ? "&" + qs.slice(1) : qs) : "");

// VIDEO PLAY
const card = document.getElementById('videoCard');
const btn = document.getElementById('playBtn');
const vid = document.getElementById('player');

btn.addEventListener('click', async () => {
  card.classList.add('is-playing');
  try { await vid.play(); } catch (e) { console.log('Autoplay bloqueado', e); }
});