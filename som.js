// Som da página: música da intro, botão de liga/desliga e efeitos (guizo e papel) sintetizados.
// A página já entra com som. Se o navegador bloquear o autoplay, a música começa no primeiro
// toque, clique ou tecla da pessoa. Quem silenciar uma vez continua sem som nas próximas visitas.
window.NMSom = (() => {
  let ligado = false;
  let ctx = null;
  let musica = null;
  const ouvintes = [];

  const audioCtx = () => {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === "suspended") ctx.resume();
    return ctx;
  };

  let fadeId = 0; // só o fade mais recente vale (evita pausar a música depois de religar)
  function fade(alvo, ms, depois) {
    if (!musica) return;
    const id = ++fadeId;
    const de = musica.volume;
    const t0 = performance.now();
    const passo = (t) => {
      if (id !== fadeId) return;
      const k = Math.min(1, (t - t0) / ms);
      musica.volume = Math.min(1, Math.max(0, de + (alvo - de) * k));
      if (k < 1) requestAnimationFrame(passo); else if (depois) depois();
    };
    requestAnimationFrame(passo);
  }

  const VOLUME = 0.28;      // teto baixo: a música fica de fundo, não estoura
  const SUBIDA = 6500;      // ms para chegar no teto quando a página abre (vem chegando aos poucos)

  // ligar(lento): lento = true na entrada da página; o clique no botão de som usa uma subida curta
  function ligar(lento = false) {
    musica = musica || document.querySelector("[data-musica]");
    ligado = true;
    audioCtx();
    if (musica) {
      const subir = () => fade(VOLUME, lento ? SUBIDA : 1500);
      if (!musica.paused && !musica.muted) subir();
      else {
        musica.volume = 0;
        musica.muted = false;
        musica.play().then(subir).catch(() => {});
      }
    }
    try { localStorage.setItem("nm-som", "1"); } catch {}
    ouvintes.forEach((f) => f(true));
  }

  function desligar() {
    musica = musica || document.querySelector("[data-musica]");
    ligado = false;
    if (musica) fade(0, 500, () => musica.pause());
    try { localStorage.setItem("nm-som", "0"); } catch {}
    ouvintes.forEach((f) => f(false));
  }

  // guizo: parciais metálicos agudos, várias batidas curtas como sino de trenó
  function guizo(forca = 1) {
    if (!ligado) return;
    const c = audioCtx();
    if (!c) return;
    const agora = c.currentTime;
    const batidas = 2 + Math.round(Math.random() * 2 * forca);
    for (let b = 0; b < batidas; b++) {
      const t = agora + b * (0.055 + Math.random() * 0.04);
      const base = 2400 + Math.random() * 900;
      [1, 1.47, 2.09, 2.76].forEach((m, i) => {
        const o = c.createOscillator();
        const g = c.createGain();
        o.type = "sine";
        o.frequency.value = base * m;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime((0.07 * forca) / (i + 1), t + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35 + Math.random() * 0.2);
        o.connect(g).connect(c.destination);
        o.start(t);
        o.stop(t + 0.6);
      });
    }
  }

  // papel: ruído filtrado com envelope, como um cartaz desenrolando
  function papel(dur = 0.7) {
    if (!ligado) return;
    const c = audioCtx();
    if (!c) return;
    const n = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, n, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) {
      const crepita = Math.random() < 0.02 ? 3 : 1; // estalos do papel
      d[i] = (Math.random() * 2 - 1) * crepita;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 0.9;
    const t = c.currentTime;
    bp.frequency.setValueAtTime(900, t);
    bp.frequency.exponentialRampToValueAtTime(3800, t + dur * 0.8);
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.16, t + 0.05);
    g.gain.setValueAtTime(0.12, t + dur * 0.6);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(bp).connect(g).connect(c.destination);
    src.start(t);
  }

  // tenta tocar sozinho; se o navegador barrar, espera o primeiro gesto da pessoa
  // Entrada da página: tenta tocar com som, subindo devagar. Se o navegador barrar o autoplay com
  // som, a faixa já começa a rodar muda (isso é permitido) e o som sobe no primeiro toque, clique
  // ou tecla. Rolar a página não conta como gesto para o navegador. Assim a música parece "vir chegando" em vez de começar do zero.
  function autoLigar() {
    let preferencia = null;
    try { preferencia = localStorage.getItem("nm-som"); } catch {}
    if (preferencia === "0") { ouvintes.forEach((f) => f(false)); return; }
    musica = musica || document.querySelector("[data-musica]");
    if (!musica) return;
    ligado = true;
    ouvintes.forEach((f) => f(true));
    musica.volume = 0;
    musica.muted = false;
    musica.play().then(() => fade(VOLUME, SUBIDA)).catch(() => {
      musica.muted = true;
      musica.play().catch(() => {});
      const eventos = ["pointerdown", "pointerup", "keydown", "touchend"]; // só eventos que o navegador aceita como gesto
      const soltar = () => eventos.forEach((e) => window.removeEventListener(e, gesto, true));
      function gesto(ev) {
        soltar();
        if (ev.target.closest && ev.target.closest("[data-som]")) return; // clique no botão de som: ele decide
        if (ligado) ligar(true);
      }
      eventos.forEach((e) => window.addEventListener(e, gesto, { capture: true, passive: true }));
    });
  }

  return {
    get ligado() { return ligado; },
    ligar, desligar, autoLigar, guizo, papel,
    alternar() { (ligado ? desligar : ligar)(); },
    aoMudar(f) { ouvintes.push(f); },
  };
})();
