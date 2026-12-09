// Preloader: silhueta de bode, cruz e data sincronizadas; combustão distribuída.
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
    const fire = el.querySelector("[data-fire]");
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
      // Combustão por textura: focos espalhados pela superfície, bordas carbonizadas e brasas.
      // Canvas de baixa resolução para manter a transição leve também no celular.
      const ctx = fire.getContext("2d");
      if (!ctx) { el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: "forwards" }).finished.then(fim, fim); return; }
      const ratio = window.innerWidth / Math.max(1, window.innerHeight);
      const w = Math.round(256 * Math.min(1, ratio)), h = Math.round(256 * Math.min(1, 1 / ratio));
      fire.width = Math.max(1, w); fire.height = Math.max(1, h);
      const frame = ctx.createImageData(fire.width, fire.height);
      const pixels = frame.data, field = new Float32Array(fire.width * fire.height);
      const hash = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7 + 19.3) * 43758.5453; return n - Math.floor(n); };
      function noise(x, y) {
        const i = Math.floor(x), j = Math.floor(y);
        let u = x - i, v = y - j;
        u = u*u*(3-2*u); v = v*v*(3-2*v);
        const a = hash(i,j)*(1-u)+hash(i+1,j)*u, b = hash(i,j+1)*(1-u)+hash(i+1,j+1)*u;
        return a*(1-v)+b*v;
      }
      for (let y=0; y<h; y++) for (let x=0; x<w; x++) {
        const u=x/w, v=y/h;
        const n=.52*noise(u*5,v*6)+.28*noise(u*13,v*15)+.13*noise(u*36,v*40)+.07*noise(u*105,v*108);
        field[y*w+x] = n;
      }
      function desenhar(p) {
        const fronteira = -.15 + p*1.28;
        for (let i=0;i<field.length;i++) {
          const x=i%w, y=Math.floor(i/w), off=i*4, d=field[i]-fronteira;
          const grao=hash(x,y), vignette=1-.36*Math.min(1,Math.hypot((x/w-.5)*1.4,(y/h-.5)*1.2));
          if(d < 0) { pixels[off+3]=0; continue; }
          if(d < .018) { pixels[off]=247; pixels[off+1]=Math.round(94+grao*99); pixels[off+2]=Math.round(18+grao*55); }
          else if(d < .048) { const t=(d-.018)/.03; pixels[off]=Math.round(174*(1-t)+19*t); pixels[off+1]=Math.round(45*(1-t)+3*t); pixels[off+2]=Math.round(6*(1-t)+2*t); }
          else if(d < .085) { const t=(d-.048)/.037; pixels[off]=Math.round(19*(1-t)+140*vignette*t); pixels[off+1]=2; pixels[off+2]=3; }
          else { pixels[off]=Math.round(140*vignette+grao*5); pixels[off+1]=1; pixels[off+2]=3; }
          pixels[off+3]=255;
        }
        ctx.putImageData(frame,0,0);
      }
      setTimeout(() => {
        if (terminou) return;
        desenhar(0);
        el.classList.add("pre-burning");
        const begin = performance.now(), duration = 1300;
        function queimar(t) {
          if (terminou) return;
          const p = Math.min(1, (t-begin)/duration);
          desenhar(p);
          if(p < 1) requestAnimationFrame(queimar); else fim();
        }
        requestAnimationFrame(queimar);
      }, 520);
      setTimeout(fim, 2400);
    }
  });
})();
