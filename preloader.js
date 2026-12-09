// Preloader: caveira pirata devora a cruz; a data aparece com o progresso.
// ?nopre pula o preloader para testes.
(() => {
  const params = new URLSearchParams(location.search);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const MIN = reduced ? 400 : 2800;
  const MAX = 8000;
  const inicio = performance.now();
  let carregou = document.readyState === "complete";
  window.addEventListener("load", () => { carregou = true; }, { once: true });

  document.addEventListener("DOMContentLoaded", () => {
    const el = document.querySelector("[data-preloader]");
    const entrouEvento = () => window.dispatchEvent(new Event("natalmetal:entrou"));
    if (window.NMSom) window.NMSom.autoLigar();
    if (!el) { document.body.classList.remove("preloading"); entrouEvento(); return; }
    if (params.has("nopre")) { el.remove(); document.body.classList.remove("preloading"); entrouEvento(); return; }
    const ritual = el.querySelector("[data-sinos]");
    const fire = el.querySelector("[data-fire]");
    const data = el.querySelector(".pre-data");
    // Mantém o ritual proporcional ao tempo mínimo, mesmo com os recursos em cache.
    let valor = 0;
    let antes = performance.now();
    function contar(agora = performance.now()) {
      const dt = Math.min(100, agora - antes); antes = agora;
      const passou = agora - inicio;
      const tempo = Math.min(1, passou / MIN);
      const alvo = (carregou || passou >= MAX) ? 100 * tempo : Math.min(90, 90 * tempo);
      valor += (alvo - valor) * (1 - Math.pow(0.92, dt / 16.7));
      if (alvo === 100 && valor > 99.4) valor = 100;
      el.style.setProperty("--p", (valor / 100).toFixed(3));
      el.setAttribute("aria-valuenow", Math.floor(valor));
      if (valor >= 100 && passou >= MIN) return sair();
      requestAnimationFrame(contar);
    }
    requestAnimationFrame(contar);

    function sair() {
      let terminou = false;
      const fim = () => {
        if (terminou) return;
        terminou = true;
        el.remove();
        document.body.classList.remove("preloading");
        entrouEvento();
      };
      if (reduced || !fire || typeof el.animate !== "function") {
        if (typeof el.animate === "function") el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" }).finished.then(fim, fim);
        else fim();
        return;
      }
      // O fogo sobe com a borda irregular da cortina e revela o hero.
      const duration = 1500, delay = 450;
      if (ritual) ritual.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, delay, fill: "forwards" });
      if (data) data.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, delay: delay + 100, fill: "forwards" });
      setTimeout(() => { if (!terminou) el.classList.add("pre-burning"); }, delay);
      const opts = { duration, delay, easing: "cubic-bezier(.5,0,.32,1)", fill: "both" };
      fire.animate([{ transform: "translateY(0)" }, { transform: "translateY(" + (-window.innerHeight * 1.15) + "px)" }], opts);
      const edge = (y) => "polygon(0 0,100% 0,100% " + y + "%,87% " + (y-2) + "%,74% " + (y+1) + "%,61% " + (y-4) + "%,49% " + y + "%,37% " + (y-2) + "%,24% " + (y+1) + "%,12% " + (y-3) + "%,0 " + y + "%)";
      const anim = el.animate([{ clipPath: edge(104) }, { clipPath: edge(-11) }], opts);
      anim.finished.then(fim, fim);
      setTimeout(fim, delay + duration + 400);
    }
  });
})();
