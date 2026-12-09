// Preloader: sinos de caveira pendurados na corrente, balançando enquanto a página carrega.
// A música começa junto (ou no primeiro toque, se o navegador barrar) e a página abre sozinha no fim.
// ?nopre na URL pula o preloader (útil para testes).
(() => {
  const params = new URLSearchParams(location.search);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const MIN = reduced ? 400 : 2800;
  const MAX = 8000;
  const inicio = performance.now();
  let carregou = false;
  window.addEventListener("load", () => { carregou = true; });

  document.addEventListener("DOMContentLoaded", () => {
    const el = document.querySelector("[data-preloader]");
    const entrouEvento = () => window.dispatchEvent(new Event("natalmetal:entrou"));
    if (window.NMSom) window.NMSom.autoLigar();
    if (!el) { entrouEvento(); return; }
    if (params.has("nopre")) { el.remove(); document.body.classList.remove("preloading"); entrouEvento(); return; }

    const count = el.querySelector("[data-count]");
    const sinos = el.querySelector("[data-sinos]");

    // os sinos só balançam devagar no fio (CSS); um toque leve do guizo no começo
    if (!reduced) setTimeout(() => window.NMSom && window.NMSom.guizo(0.5), 700);

    let valor = 0;
    let antes = performance.now();
    function contar(agora = performance.now()) {
      const dt = Math.min(100, agora - antes); antes = agora;
      const passou = agora - inicio;
      const alvo = carregou || passou > MAX ? 100 : Math.min(90, (passou / MIN) * 90);
      valor += (alvo - valor) * (1 - Math.pow(0.92, dt / 16.7));
      if (alvo === 100 && valor > 99.4) valor = 100;
      const v = Math.floor(valor);
      count.textContent = String(v).padStart(2, "0");
      el.style.setProperty("--p", (valor / 100).toFixed(3));
      el.setAttribute("aria-valuenow", v);
      if (v >= 100 && passou >= MIN) return sair();
      requestAnimationFrame(contar);
    }
    requestAnimationFrame(contar);

    function sair() {
      const fim = () => { el.remove(); entrouEvento(); };
      document.body.classList.remove("preloading");
      if (reduced) {
        el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" }).finished.then(fim);
        return;
      }
      // os sinos sobem devagar pelo fio e a cortina abre
      if (window.NMSom) window.NMSom.guizo(0.6);
      sinos.animate([{ translate: "0 0", opacity: 1 }, { translate: "0 -40%", opacity: 0 }], { duration: 1100, easing: "cubic-bezier(.5,0,.2,1)", fill: "forwards" });
      count.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" });
      el.animate([{ clipPath: "inset(0 0 0 0)" }, { clipPath: "inset(0 0 100% 0)" }], { duration: 1100, delay: 450, easing: "cubic-bezier(.9,0,.1,1)", fill: "forwards" }).finished.then(fim);
    }
  });
})();
