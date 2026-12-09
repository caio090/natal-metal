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
    const lascas = [...el.querySelectorAll("[data-pre-lascas] path")];
    const vetores = [[-34, -9], [28, -17], [-19, -23], [41, 3], [-42, 8], [17, -7], [-12, 4]];
    const limitar = (n) => Math.max(0, Math.min(1, n));
    const suave = (n) => { const a = limitar(n); return a*a*(3-2*a); };
    const NS = "http://www.w3.org/2000/svg";
    const escorre = el.querySelector("[data-pre-escorre]");
    const mancha = el.querySelector("[data-pre-mancha]");
    const quedas = el.querySelector("[data-pre-quedas]");
    const filetes = [], gotas = [];
    let mordidaFeita = -1, tAnterior = performance.now();
    // Data em letras soltas: cada uma acende em brasa e esfria em preto conforme o carregamento
    const dataEl = el.querySelector(".pre-data span");
    let letras = [];
    if (dataEl) {
      const texto = dataEl.dataset.text || dataEl.textContent;
      dataEl.textContent = "";
      letras = [...texto].map((c) => { const l = document.createElement("span"); l.className = "l"; l.textContent = c; dataEl.append(l); return l; });
    }
    function marcarData(p) {
      const n = letras.length;
      letras.forEach((l, i) => {
        const t = limitar((p * (n + 3) - i) / 3);
        l.style.setProperty("--t", t.toFixed(3));
        // brasa: acende quando a letra chega e apaga devagar
        l.style.setProperty("--fogo", (t > 0 && t < 1 ? Math.sin(t * Math.PI) : 0).toFixed(3));
      });
    }
    // Filete de sangue na madeira: nasce na beira mordida e desce devagar, engrossando na ponta
    function novoFilete(borda) {
      const x = 177 + Math.random() * 18, w = 2.6 + Math.random() * 2.6;
      const e = document.createElementNS(NS, "path");
      e.setAttribute("class", "pre-sangue-gota");
      escorre.append(e);
      filetes.push({ e, x, w, topo: borda - 1, max: 28 + Math.random() * 120, idade: 0, ritmo: .5 + Math.random() * .9 });
    }
    function desenharFilete(f) {
      const comp = f.max * (1 - Math.exp(-f.idade * f.ritmo));
      const y = f.topo + comp, r = f.w * .85, x0 = f.x - f.w / 2, x1 = f.x + f.w / 2;
      f.e.setAttribute("d", `M${x0} ${f.topo}H${x1}V${y - r}A${r} ${r * 1.25} 0 1 1 ${x0} ${y - r}Z`);
    }
    // Gota que pinga do queixo e cai
    function novaGota() {
      const e = document.createElementNS(NS, "ellipse");
      e.setAttribute("class", "pre-sangue-queda");
      quedas.append(e);
      gotas.push({ e, x: 182 + Math.random() * 8, y: 178, v: 10 + Math.random() * 20, r: 2.2 + Math.random() * 1.8 });
    }
    function sangrar(borda, dt) {
      mancha.setAttribute("y", (borda - 3).toFixed(2));
      filetes.forEach((f) => { f.idade += dt; desenharFilete(f); });
      for (let i = gotas.length - 1; i >= 0; i--) {
        const g = gotas[i];
        g.v += 420 * dt; g.y += g.v * dt;
        const estica = Math.min(2.4, 1 + g.v / 260);
        g.e.setAttribute("cx", g.x.toFixed(2)); g.e.setAttribute("cy", g.y.toFixed(2));
        g.e.setAttribute("rx", (g.r / Math.sqrt(estica)).toFixed(2)); g.e.setAttribute("ry", (g.r * estica).toFixed(2));
        if (g.y > 380) { g.e.remove(); gotas.splice(i, 1); }
      }
    }
    function mastigar(p) {
      marcarData(p);
      if (reduced) return;
      const ciclo = Math.min(7.999999, p*8);
      const n = Math.floor(ciclo), f = ciclo - n;
      // Abre a mandíbula, arranca um trecho da cruz e fecha; a data mantém o avanço contínuo.
      const mordida = suave((f-.25)/.25);
      const abertura = suave(f/.24)*(1-suave((f-.30)/.23));
      el.style.setProperty("--bite", ((n+mordida)/8).toFixed(5));
      el.style.setProperty("--jaw", abertura.toFixed(3));
      // depois da mordida o bode mói de lado, como bode de verdade
      const moer = f > .5 ? Math.sin((f - .5) / .5 * Math.PI * 3) * (1 - suave((f - .82) / .18)) : 0;
      el.style.setProperty("--moer", (p >= 1 ? 0 : moer).toFixed(3));
      const agora = performance.now(), dt = Math.min(.05, (agora - tAnterior) / 1000); tAnterior = agora;
      const borda = 151 + ((n + mordida) / 8) * 214;
      if (f > .5 && mordidaFeita < n && p < 1) {
        mordidaFeita = n;
        const quantos = 1 + Math.round(Math.random() * 2);
        for (let k = 0; k < quantos; k++) novoFilete(borda);
        novaGota();
        setTimeout(novaGota, 220 + Math.random() * 200);
      }
      sangrar(borda, dt);
      lascas.forEach((lasca,i) => {
        const delay = .38+(i%3)*.045;
        const t = (f-delay)/(.60-delay+.25);
        if(t<=0 || t>=1 || p>=1) { lasca.style.opacity="0"; return; }
        const [vx,vy]=vetores[i];
        const flip = n%2 ? -1 : 1;
        const x=186+(i%3-1)*6+vx*t*flip;
        const y=152+(i%2)*3+vy*t+46*t*t;
        const rot=(i%2 ? 1 : -1)*(30+n*11+110*t);
        lasca.setAttribute("transform","translate("+x.toFixed(2)+" "+y.toFixed(2)+") rotate("+rot.toFixed(1)+")");
        lasca.style.opacity=(Math.min(1,t*9)*(1-suave((t-.48)/.52))*.9).toFixed(3);
      });
    }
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
      mastigar(valor / 100);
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
