const D = window.NATAL_METAL || {};
const lotes = Array.isArray(D.lotes) ? D.lotes : [];
const atracoes = Array.isArray(D.atracoes) ? D.atracoes : [];
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: Number.isInteger(v) ? 0 : 2 });
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const local = ["localhost", "127.0.0.1", ""].includes(location.hostname);

// Instagram
const igUrl = `https://instagram.com/${D.instagram || "natal.metal_2026"}`;
$$("[data-ig]").forEach((a) => { a.href = igUrl; a.target = "_blank"; a.rel = "noopener"; });

// O álbum só vira um link quando houver uma URL pública configurada.
function configurarAlbum(endereco) {
  if (!endereco) return;
  let url;
  try { url = new URL(endereco); } catch { return; }
  if (!["https:", "http:"].includes(url.protocol)) return;
  const album = $("[data-album]");
  if (!album) return;
  album.href = url.href;
  album.target = "_blank";
  album.rel = "noopener noreferrer";
  $("[data-album-label]", album).textContent = "Ver fotos ↗";
}
configurarAlbum(D.fotos2026);

// A capa e a seção de ingressos ampliam o mesmo cartaz, sem sair da página.
const ampliado = $("#lineup-ampliado");
if (ampliado && typeof ampliado.showModal === "function") {
  $$("[data-lineup-open]").forEach((link) => link.addEventListener("click", (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (!$("img", ampliado)) {
      const imagem = $("img", link);
      const copia = new Image();
      copia.src = imagem.src;
      copia.alt = imagem.alt;
      ampliado.append(copia);
    }
    ampliado.showModal();
  }));
  ampliado.addEventListener("click", (e) => {
    if (e.target === ampliado) ampliado.close();
  });
}

// Topo fica sólido depois do hero
const topbar = $("[data-topbar]");
const hero = $(".hero");
new IntersectionObserver(([e]) => topbar.classList.toggle("solid", !e.isIntersecting), { rootMargin: "-80px 0px 0px 0px" }).observe(hero);

// Vídeo do hero: pausa fora da tela e com movimento reduzido
const heroVideo = $("[data-hero-video]");
if (reduced) { heroVideo.removeAttribute("autoplay"); heroVideo.pause(); }
else new IntersectionObserver(([e]) => { e.isIntersecting ? heroVideo.play().catch(() => {}) : heroVideo.pause(); }).observe(hero);

// Parallax: imagem dos ingressos mais lenta que a rolagem; conteúdo do hero sobe e some ao sair
const parallaxImg = $("[data-parallax]");
const tickets = $("#ingressos");
const heroCenter = $(".hero-center");
if (!reduced) {
  let pedido = false;
  const rolar = () => {
    pedido = false;
    const vh = innerHeight;
    const r = tickets.getBoundingClientRect();
    if (r.bottom > 0 && r.top < vh) {
      const p = (vh - r.top) / (vh + r.height); // 0 entrando, 1 saindo
      parallaxImg.style.transform = `translate3d(0, ${(p - 0.5) * -22}%, 0) scale(1.05)`;
    }
    const h = hero.getBoundingClientRect();
    if (h.bottom > 0) {
      const q = Math.min(1, Math.max(0, -h.top / h.height));
      heroCenter.style.transform = `translate3d(0, ${q * 28}vh, 0)`;
      heroCenter.style.opacity = String(1 - q * 1.3);
    }
  };
  addEventListener("scroll", () => { if (!pedido) { pedido = true; requestAnimationFrame(rolar); } }, { passive: true });
  addEventListener("resize", rolar);
  rolar();
}

// Data e local
const setFact = (key, value) => {
  const el = $(`[data-fact="${key}"]`);
  if (!value) { el.classList.add("pending"); return; }
  el.textContent = value;
};
setFact("data", [D.data, D.abertura].filter(Boolean).join(" · "));
setFact("local", D.local ? `${D.local}${D.cidade ? `, ${D.cidade}` : ""}` : "");

// Palavras curtas ("O", "do", "de") ficam presas à seguinte para a linha não quebrar no lugar errado
const colar = (nome) => nome.replace(/(^|\s)(\S{1,2})\s+/g, "$1$2\u00a0");

/* ---------- Cartaz das atrações ---------- */
const poster = $("[data-lineup]");
const posterModal = $("[data-poster]");
const sheet = $("[data-poster-sheet]");
const posterBackdrop = $(".poster-backdrop", posterModal);
const posterOpen = $("[data-poster-open]");
let posterClosing = false;

const modal = $("[data-band-modal]");
const panel = $("[data-band-panel]");
const backdrop = $(".band-backdrop", modal);
const bandName = $("[data-band-name]");
const bandVideo = $("[data-band-video]");
const lado = $("[data-band-lado]");
let opener = null;
let closing = false;

const lote1 = lotes.find((l) => l.status === "disponivel" && typeof l.preco === "number");
$("[data-poster-price]").textContent = [D.cidade, lote1 ? `${lote1.nome} ${brl(lote1.preco)}` : ""].filter(Boolean).join(" · ");

if (!atracoes.length) {
  poster.hidden = true;
  $("[data-lineup-empty]").hidden = false;
} else {
  atracoes.forEach((a, i) => {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    b.className = a.nome.length > 18 ? "poster-band longo" : "poster-band";
    b.setAttribute("aria-haspopup", "dialog");
    const t = document.createElement("span");
    t.textContent = colar(a.nome);
    b.append(t);
    b.addEventListener("click", () => abrirBanda(a, i, b));
    li.append(b);
    poster.append(li);
  });
}

const posterTextos = () => [...$$(".rise-p", posterModal), ...$$(".poster-band > span", posterModal)];

function abrirCartaz() {
  window.NMSom.guizo(1);
  setTimeout(() => window.NMSom.papel(0.8), 120);
  posterModal.showModal();
  posterOpen.setAttribute("aria-expanded", "true");
  document.documentElement.style.overflow = "hidden";
  sheet.scrollTop = 0;
  if (reduced) { sheet.style.clipPath = "inset(0 0 0 0)"; posterBackdrop.style.opacity = 1; return; }
  posterBackdrop.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: "forwards" });
  // o cartaz desenrola a partir do guizo, balança e assenta
  sheet.animate([
    { clipPath: "inset(0 0 100% 0)", transform: "translateY(-50px) scale(.6) rotate(-6deg)" },
    { clipPath: "inset(0 0 0% 0)", transform: "translateY(0) scale(1) rotate(1.2deg)", offset: 0.7 },
    { clipPath: "inset(0 0 0% 0)", transform: "rotate(0deg)" },
  ], { duration: 1150, easing: "cubic-bezier(.9,0,.1,1)", fill: "forwards" });
  posterTextos().forEach((el, n) => el.animate(
    [{ transform: "translateY(115%)" }, { transform: "translateY(0)" }],
    { duration: 700, delay: 420 + n * 75, easing: "cubic-bezier(.7,0,.3,1)", fill: "both" },
  ));
}

function fecharCartaz(depois) {
  if (posterClosing || !posterModal.open) return;
  posterClosing = true;
  const fim = () => {
    posterModal.close();
    posterModal.getAnimations({ subtree: true }).forEach((an) => an.cancel());
    sheet.style.clipPath = "";
    posterBackdrop.style.opacity = "";
    document.documentElement.style.overflow = "";
    posterOpen.setAttribute("aria-expanded", "false");
    posterClosing = false;
    if (depois) depois(); else posterOpen.focus({ preventScroll: true });
  };
  window.NMSom.papel(0.4);
  if (reduced) return fim();
  posterBackdrop.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, delay: 150, fill: "forwards" });
  sheet.animate([
    { clipPath: "inset(0 0 0% 0)", transform: "rotate(0deg)" },
    { clipPath: "inset(0 0 100% 0)", transform: "translateY(-30px) rotate(-1.5deg)" },
  ], { duration: 650, easing: "cubic-bezier(.9,0,.1,1)", fill: "forwards" }).finished.then(fim);
}

posterOpen.setAttribute("aria-expanded", "false");
posterOpen.addEventListener("click", abrirCartaz);
let ultimoGuizo = 0;
posterOpen.addEventListener("pointerenter", () => {
  if (!reduced) guizoEmpurrar(6);
  if (performance.now() - ultimoGuizo < 1200) return;
  ultimoGuizo = performance.now();
  window.NMSom.guizo(0.45);
});

// Guizo como pêndulo: balança sozinho de leve e reage à rolagem. Descendo a página ele joga
// para um lado, subindo para o outro, e o fio vai ficando mais comprido conforme a página desce.
let guizoEmpurrar = () => {};
if (!reduced) {
  let ang = 0, vel = 0, ultimoY = scrollY, ultimoT = performance.now();
  const secoesForm = [$("#ingressos"), $("#patrocinio")];
  guizoEmpurrar = (f) => { vel += f; };
  function pendulo(t) {
    const dt = Math.min(0.05, (t - ultimoT) / 1000); ultimoT = t;
    const y = scrollY;
    const dy = y - ultimoY; ultimoY = y;
    vel += Math.max(-40, Math.min(40, dy)) * 0.9;                    // a rolagem empurra o pêndulo
    const brisa = Math.sin(t / 1700) * 2.6;                          // vaivém leve de sempre
    vel += (-(ang - brisa) * 26 - vel * 2.6) * dt;                   // mola + amortecimento
    ang = Math.max(-22, Math.min(22, ang + vel * dt));
    // leituras de layout primeiro, escritas depois: evita recalcular a página duas vezes por quadro
    const total = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const recolher = secoesForm.some((sec) => { const r = sec.getBoundingClientRect(); return r.top < innerHeight * 0.35 && r.bottom > innerHeight * 0.5; });
    posterOpen.style.setProperty("--fio", `${30 + Math.min(1, y / total) * 46}px`);
    posterOpen.style.transform = `rotate(${(-ang).toFixed(2)}deg)`;
    // na seção de ingressos o guizo sobe e some atrás do topo, para não cobrir o formulário
    posterOpen.classList.toggle("recolhido", recolher);
    requestAnimationFrame(pendulo);
  }
  requestAnimationFrame(pendulo);
}

// Botão de som
const somBtn = $("[data-som]");
const somTxt = $("[data-som-txt]");
const pintarSom = (on) => {
  somBtn.setAttribute("aria-pressed", String(on));
  somBtn.setAttribute("aria-label", on ? "Desligar o som" : "Ligar o som");
  somTxt.textContent = on ? "Som ligado" : "Som desligado";
};
window.NMSom.aoMudar(pintarSom);
pintarSom(window.NMSom.ligado);
somBtn.addEventListener("click", () => window.NMSom.alternar());
$$("[data-poster-close]", posterModal).forEach((el) => el.addEventListener("click", (e) => {
  const link = el.getAttribute("href");
  if (link) {
    e.preventDefault();
    fecharCartaz(() => document.querySelector(link).scrollIntoView({ behavior: reduced ? "auto" : "smooth" }));
  } else fecharCartaz();
}));
posterModal.addEventListener("cancel", (e) => { e.preventDefault(); if (!modal.open) fecharCartaz(); });

/* ---------- Modal da atração ---------- */

function montarNome(nome) {
  bandName.textContent = "";
  bandName.setAttribute("aria-label", nome);
  // quebra em linhas por palavra, cada uma sobe sozinha
  colar(nome).split(" ").forEach((palavra) => {
    const line = document.createElement("span");
    line.className = "line";
    line.setAttribute("aria-hidden", "true");
    const inner = document.createElement("span");
    inner.textContent = palavra;
    line.append(inner);
    bandName.append(line);
  });
}

// Nome longo (ex.: “apenas1teste”) diminui até cada palavra caber na largura do painel
function ajustarNome() {
  bandName.style.fontSize = "";
  let tam = parseFloat(getComputedStyle(bandName).fontSize);
  const largura = () => Math.max(...$$(".line > span", bandName).map((s) => s.getBoundingClientRect().width));
  let voltas = 0;
  while (largura() > bandName.clientWidth && tam > 28 && voltas < 30) {
    tam *= 0.94;
    bandName.style.fontSize = `${tam}px`;
    voltas += 1;
  }
}

function abrirBanda(a, i, botao) {
  opener = botao;
  montarNome(a.nome);
  $("[data-band-meta]").textContent = [a.estilo, a.origem, a.horario].filter(Boolean).join(" · ") || "Confirmada no Natal Metal 2026";
  $("[data-band-sobre]").textContent = a.sobre || `A apresentação de ${a.nome} chega em breve. Enquanto isso, acompanhe as novidades no @${D.instagram}.`;
  const ig = $("[data-band-ig]");
  const yt = $("[data-band-yt]");
  const sp = $("[data-band-sp]");
  ig.hidden = !a.instagram;
  if (a.instagram) { ig.href = `https://instagram.com/${a.instagram}`; ig.textContent = a.instagramRotulo || `@${a.instagram}`; }
  // Segundo Instagram (ex.: especial com duas bandas)
  const ig2 = $("[data-band-ig2]");
  ig2.hidden = !a.instagram2;
  if (a.instagram2) { ig2.href = `https://instagram.com/${a.instagram2}`; ig2.textContent = a.instagram2Rotulo || `@${a.instagram2}`; }
  // Com links de duas bandas, os botões viram uma grade de tamanhos iguais
  $("[data-band-links]").classList.toggle("grade", Boolean(a.spotify2 || a.instagram2));
  yt.hidden = !a.youtube;
  if (a.youtube) { yt.href = a.youtube; yt.textContent = a.youtubeRotulo || "YouTube"; }
  sp.hidden = !a.spotify;
  if (a.spotify) { sp.href = a.spotify; sp.textContent = a.spotifyRotulo || (a.spotify.includes("open.spotify.com") ? "Spotify" : "Spotify e plataformas"); }
  // Segundo Spotify (ex.: especial com duas bandas)
  const sp2 = $("[data-band-sp2]");
  sp2.hidden = !a.spotify2;
  if (a.spotify2) { sp2.href = a.spotify2; sp2.textContent = a.spotify2Rotulo || "Spotify"; }
  $("[data-band-links]").hidden = !a.instagram && !a.youtube && !a.spotify;
  modal.showModal();
  ajustarNome();
  document.documentElement.style.overflow = "hidden";
  if (!reduced) {
    bandVideo.currentTime = (i * 4.1) % 16;
    bandVideo.play().catch(() => {});
  }
  if (reduced) {
    panel.style.clipPath = "inset(0 0 0 0)";
    backdrop.style.opacity = 1;
    return;
  }
  backdrop.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, easing: "ease-out", fill: "forwards" });
  panel.animate([{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)" }], { duration: 1000, easing: "cubic-bezier(.9,0,.1,1)", fill: "forwards" });
  // depois da cortina vermelha, o lado escuro corre por cima e o texto sobe linha a linha
  const empilhado = matchMedia("(max-width: 760px)").matches;
  lado.animate([{ clipPath: empilhado ? "inset(100% 0 0 0)" : "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: 850, delay: 520, easing: "cubic-bezier(.9,0,.1,1)", fill: "both" });
  textos().forEach((el, n) => {
    el.animate([{ transform: "translateY(110%)" }, { transform: "translateY(0)" }], { duration: 650, delay: 900 + n * 70, easing: "cubic-bezier(.7,0,.3,1)", fill: "both" });
  });
}

function textos() {
  return [...$$(".band-name .line > span", modal), ...$$(".rise", modal)];
}

function fecharBanda() {
  if (closing || !modal.open) return;
  closing = true;
  const fim = () => {
    modal.close();
    bandVideo.pause();
    modal.getAnimations({ subtree: true }).forEach((an) => an.cancel());
    panel.style.clipPath = "";
    backdrop.style.opacity = "";
    if (!posterModal.open) document.documentElement.style.overflow = "";
    closing = false;
    if (opener) opener.focus({ preventScroll: true });
  };
  if (reduced) return fim();
  textos().forEach((el) => el.animate([{ transform: "translateY(0)" }, { transform: "translateY(110%)" }], { duration: 300, easing: "cubic-bezier(.7,0,.3,1)", fill: "forwards" }));
  lado.animate([{ clipPath: "inset(0 0 0 0)" }, { clipPath: matchMedia("(max-width: 760px)").matches ? "inset(100% 0 0 0)" : "inset(0 100% 0 0)" }], { duration: 420, delay: 80, easing: "cubic-bezier(.9,0,.1,1)", fill: "forwards" });
  backdrop.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, delay: 150, fill: "forwards" });
  panel.animate([{ clipPath: "inset(0 0 0% 0)" }, { clipPath: "inset(100% 0 0% 0)" }], { duration: 620, delay: 120, easing: "cubic-bezier(.9,0,.1,1)", fill: "forwards" }).finished.then(fim);
}

$$("[data-band-close]", modal).forEach((el) => el.addEventListener("click", (e) => {
  const link = el.getAttribute("href");
  fecharBanda();
  if (link) {
    e.preventDefault();
    const ir = () => document.querySelector(link).scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    setTimeout(() => (posterModal.open ? fecharCartaz(ir) : ir()), reduced ? 0 : 650);
  }
}));
modal.addEventListener("cancel", (e) => { e.preventDefault(); fecharBanda(); });

/* ---------- Lotes e pedido ---------- */
const lotsEl = $("[data-lots]");
const form = $("#order-form");
const submit = $("[data-submit]");
const note = $("[data-order-note]");
const qty = $("#qty");
let selecionado = null;
const statusTexto = { disponivel: "À venda", esgotado: "Esgotado", "em-breve": "Em breve" };
const vendaConectada = Boolean(D.envioPedidos);
const zapVendas = String(D.whatsappVendas || "").replace(/\D/g, "");
const abrirZap = (texto) => window.open(`https://wa.me/${zapVendas}?text=${encodeURIComponent(texto)}`, "_blank", "noopener");

function travarFormulario(textoBotao, textoLote) {
  submit.disabled = true;
  submit.textContent = textoBotao;
  $("[data-order-lot]").textContent = textoLote;
  $$("input, [data-qty]", form).forEach((el) => { el.disabled = true; });
}

function atualizarTotal() {
  const q = Math.min(10, Math.max(1, parseInt(qty.value, 10) || 1));
  qty.value = q;
  $("[data-total]").textContent = selecionado ? brl(selecionado.preco * q) : "R$ 0";
}

function selecionar(lote, botao) {
  selecionado = lote;
  $$(".lot", lotsEl).forEach((b) => { b.setAttribute("aria-checked", String(b === botao)); b.tabIndex = b === botao ? 0 : -1; });
  $("[data-order-lot]").textContent = `${lote.nome} · ${brl(lote.preco)} cada`;
  atualizarTotal();
}

if (!lotes.length) {
  lotsEl.hidden = true;
  $("[data-lots-empty]").hidden = false;
  travarFormulario("Venda abre em breve", "A venda abre junto com o primeiro lote.");
} else {
  lotes.forEach((lote) => {
    const ativo = lote.status === "disponivel";
    const b = document.createElement("button");
    b.type = "button";
    b.className = `lot${lote.status === "esgotado" ? " soldout" : ""}`;
    b.setAttribute("role", "radio");
    b.setAttribute("aria-checked", "false");
    b.tabIndex = -1;
    if (!ativo) b.setAttribute("aria-disabled", "true");
    b.innerHTML = `<span class="lot-main"><span class="lot-name"></span><span class="lot-detail"></span></span><span class="lot-price"></span><span class="lot-status"></span>`;
    $(".lot-name", b).textContent = lote.nome;
    $(".lot-detail", b).textContent = lote.detalhe || "Entrada geral";
    const temPreco = typeof lote.preco === "number";
    $(".lot-price", b).textContent = temPreco ? brl(lote.preco) : statusTexto[lote.status] || "";
    if (temPreco) $(".lot-status", b).textContent = statusTexto[lote.status] || "";
    else $(".lot-status", b).hidden = true;
    if (ativo) b.addEventListener("click", () => selecionar(lote, b));
    lotsEl.append(b);
  });

  const primeiro = $$(".lot", lotsEl).find((b) => b.getAttribute("aria-disabled") !== "true");
  if (primeiro) primeiro.click();
  else travarFormulario("Ingressos esgotados", "Todos os lotes estão esgotados ou ainda não abriram.");

  lotsEl.addEventListener("keydown", (e) => {
    if (!["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
    const ativos = $$(".lot", lotsEl).filter((b) => b.getAttribute("aria-disabled") !== "true");
    const i = ativos.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    const prox = ativos[(i + (e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1) + ativos.length) % ativos.length];
    prox.focus();
    prox.click();
  });

  // Publicado sem a planilha conectada, o site não finge receber pedido
  if (!vendaConectada && !zapVendas && !local && primeiro) travarFormulario("Venda abre em breve", "A venda pelo site abre em breve.");
}

$$("[data-qty]").forEach((b) => b.addEventListener("click", () => {
  qty.value = (parseInt(qty.value, 10) || 1) + Number(b.dataset.qty);
  atualizarTotal();
}));
qty.addEventListener("change", atualizarTotal);

// WhatsApp: celular brasileiro com DDD, sem código do país. Exatamente 11 números: DDD + 9 + 8 dígitos.
const DDDS = new Set("11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 51 53 54 55 61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99".split(" "));
const soNumeros = (v) => {
  let n = String(v || "").replace(/\D/g, "");
  if (n.length > 11 && n.startsWith("55")) n = n.slice(2); // quem digitou +55 não perde o número
  n = n.replace(/^0+/, ""); // 0 de ligação interurbana
  return n.slice(0, 11);
};
// Diz o que está errado no número, ou "" quando está certo
function problemaZap(v) {
  const n = soNumeros(v);
  if (!n) return "Coloque seu WhatsApp com DDD.";
  if (n.length < 11) { const f = 11 - n.length; return `Número incompleto: falta${f > 1 ? "m" : ""} ${f} dígito${f > 1 ? "s" : ""}.`; }
  if (!DDDS.has(n.slice(0, 2))) return "Esse DDD não existe. Confira os dois primeiros números.";
  if (n[2] !== "9") return "O celular precisa começar com 9 depois do DDD.";
  return "";
}
function mascaraZap(input, erroEl) {
  input.addEventListener("input", () => {
    const n = soNumeros(input.value);
    let v = n;
    if (n.length > 2) v = `(${n.slice(0, 2)}) ${n.slice(2)}`;
    if (n.length > 7) v = `(${n.slice(0, 2)}) ${n.slice(2, n.length - 4)}-${n.slice(-4)}`;
    input.value = v;
    // se já estava marcado como errado, o aviso some assim que o número fica certo
    if (input.getAttribute("aria-invalid") === "true" && !problemaZap(v)) { input.setAttribute("aria-invalid", "false"); erroEl.hidden = true; }
  });
  // ao sair do campo, avisa na hora se falta número
  input.addEventListener("blur", () => {
    if (!input.value) return;
    const msg = problemaZap(input.value);
    input.setAttribute("aria-invalid", String(Boolean(msg)));
    if (msg) erroEl.textContent = msg;
    erroEl.hidden = !msg;
  });
}
const zap = form.elements.whatsapp;
mascaraZap(zap, $('[data-error-for="whatsapp"]'));

const regras = {
  nome: (v) => v.trim().split(/\s+/).filter(Boolean).length >= 2,
  whatsapp: (v) => !problemaZap(v),
  consentimento: (_, el) => el.checked,
};

function validar() {
  let primeiroErro = null;
  Object.entries(regras).forEach(([nome, ok]) => {
    const el = form.elements[nome];
    const valido = ok(el.value, el);
    el.setAttribute("aria-invalid", String(!valido));
    if (nome === "whatsapp" && !valido) $(`[data-error-for="${nome}"]`).textContent = problemaZap(el.value);
    $(`[data-error-for="${nome}"]`).hidden = valido;
    if (!valido && !primeiroErro) primeiroErro = el;
  });
  if (primeiroErro) primeiroErro.focus();
  return !primeiroErro;
}


// Evita envio repetido: o mesmo pedido em até 30 minutos pede confirmação antes de sair de novo.
const JANELA_REPETIDO = 30 * 60 * 1000;
function envioRecente(chave) {
  try {
    const vistos = JSON.parse(localStorage.getItem("nm-envios") || "{}");
    const t = vistos[chave];
    return t && Date.now() - t < JANELA_REPETIDO ? Math.max(1, Math.round((Date.now() - t) / 60000)) : 0;
  } catch { return 0; }
}
function marcarEnvio(chave) {
  try {
    const vistos = JSON.parse(localStorage.getItem("nm-envios") || "{}");
    Object.keys(vistos).forEach((k) => { if (Date.now() - vistos[k] > JANELA_REPETIDO) delete vistos[k]; });
    vistos[chave] = Date.now();
    localStorage.setItem("nm-envios", JSON.stringify(vistos));
  } catch {}
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!selecionado || submit.disabled || !validar()) return;

  const q = parseInt(qty.value, 10);
  const pedido = {
    tipo: "ingresso",
    data_pedido: new Date().toISOString(),
    lote: selecionado.nome,
    preco_unitario: selecionado.preco,
    quantidade: q,
    total: selecionado.preco * q,
    nome: form.elements.nome.value.trim(),
    whatsapp: soNumeros(zap.value),
  };

  const chavePedido = ["ingresso", pedido.whatsapp, pedido.lote, q].join("|");
  const haMin = envioRecente(chavePedido);
  if (haMin && !window.confirm(`Você já enviou esse mesmo pedido há ${haMin} min e ele chegou para a produção. Quer enviar de novo mesmo assim?`)) {
    note.textContent = "Seu pedido já foi recebido. A produção vai te chamar no WhatsApp para finalizar o pagamento.";
    return;
  }

  if (vendaConectada) {
    submit.disabled = true;
    submit.textContent = "Enviando…";
    note.textContent = "";
    try {
      const r = await fetch(D.envioPedidos, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(pedido) });
      if (!r.ok) throw new Error(String(r.status));
    } catch {
      submit.disabled = false;
      submit.textContent = "Ingressos esgotados";
      note.textContent = "Não deu para enviar agora. Confira sua internet e tente de novo. Seus dados continuam no formulário.";
      return;
    }
  }
  marcarEnvio(chavePedido);

  const primeiroNome = pedido.nome.split(/\s+/)[0];
  const pelaConversa = !vendaConectada && zapVendas;
  if (pelaConversa) {
    abrirZap(`Olá! Quero garantir meu ingresso do Natal Metal 2026.\n\nNome: ${pedido.nome}\nLote: ${pedido.lote}\nQuantidade: ${q}\nTotal: ${brl(pedido.total)}\nMeu WhatsApp: ${zap.value}`);
  }
  $("[data-done-summary]").textContent = `${q} × ${selecionado.nome} · ${brl(pedido.total)}`;
  $("[data-done-text]").textContent = `${primeiroNome}, tá anotado. Em breve você recebe uma mensagem no WhatsApp ${zap.value} com os dados para finalizar o pagamento e garantir o ingresso.`;
  if (pelaConversa) $("[data-done-text]").textContent = `${primeiroNome}, abrimos o WhatsApp da produção com seu pedido pronto. É só tocar em enviar que a gente responde com os dados do pagamento.`;
  $("[data-done-test]").hidden = vendaConectada || pelaConversa;
  form.hidden = true;
  const done = $("[data-done]");
  done.hidden = false;
  done.focus();
});

$("[data-again]").addEventListener("click", () => {
  form.reset();
  submit.disabled = false;
  submit.textContent = "Ingressos esgotados";
  $$("[aria-invalid]", form).forEach((el) => el.removeAttribute("aria-invalid"));
  $$(".error", form).forEach((el) => { el.hidden = true; });
  $("[data-done]").hidden = true;
  form.hidden = false;
  if (selecionado) atualizarTotal();
  form.elements.nome.focus();
});


/* ---------- Patrocínio ---------- */
// Vai para o mesmo webhook dos ingressos com tipo "patrocinio": no n8n, cai na aba Patrocinadores da planilha.
const pForm = $("#patro-form");
const pSubmit = $("[data-psubmit]");
Array.from(pForm.querySelectorAll("input, select, textarea")).forEach((el) => { el.disabled = true; });
const pZap = pForm.elements.whatsapp;
mascaraZap(pZap, $('[data-perror-for="whatsapp"]'));
const pRegras = {
  nome: (v) => v.trim().split(/\s+/).filter(Boolean).length >= 2,
  marca: (v) => v.trim().length >= 2,
  whatsapp: (v) => !problemaZap(v),
};
pForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (pSubmit.disabled) return;
  let erro = null;
  Object.entries(pRegras).forEach(([nome, ok]) => {
    const el = pForm.elements[nome];
    const valido = ok(el.value);
    el.setAttribute("aria-invalid", String(!valido));
    if (nome === "whatsapp" && !valido) $(`[data-perror-for="${nome}"]`).textContent = problemaZap(el.value);
    $(`[data-perror-for="${nome}"]`).hidden = valido;
    if (!valido && !erro) erro = el;
  });
  if (erro) { erro.focus(); return; }

  const contato = {
    tipo: "patrocinio",
    data_contato: new Date().toISOString(),
    nome: pForm.elements.nome.value.trim(),
    marca: pForm.elements.marca.value.trim(),
    whatsapp: soNumeros(pZap.value),
    instagram: pForm.elements.instagram.value.trim().replace(/^@/, ""),
    forma: pForm.elements.forma.value,
    mensagem: pForm.elements.mensagem.value.trim(),
  };
  const chaveContato = ["patrocinio", contato.whatsapp, contato.marca.toLowerCase()].join("|");
  const haMinP = envioRecente(chaveContato);
  if (haMinP && !window.confirm(`Você já mandou esse contato há ${haMinP} min e ele chegou para a produção. Quer enviar de novo mesmo assim?`)) {
    $("[data-pnote]").textContent = "Seu contato já foi recebido. A produção vai te chamar no WhatsApp.";
    return;
  }
  const conectado = Boolean(D.envioPedidos);
  if (conectado) {
    pSubmit.disabled = true;
    pSubmit.textContent = "Enviando…";
    $("[data-pnote]").textContent = "";
    try {
      const r = await fetch(D.envioPedidos, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(contato) });
      if (!r.ok) throw new Error(String(r.status));
    } catch {
      pSubmit.disabled = false;
      pSubmit.textContent = "Quero apoiar o rock";
      $("[data-pnote]").textContent = "Não deu para enviar agora. Confira sua internet e tente de novo.";
      return;
    }
  } else if (zapVendas) {
    abrirZap(`Olá! Quero ser patrocinador do Natal Metal 2026.\n\nNome: ${contato.nome}\nMarca: ${contato.marca}\nWhatsApp: ${pZap.value}${contato.instagram ? `\nInstagram: @${contato.instagram}` : ""}\nComo quero apoiar: ${contato.forma}${contato.mensagem ? `\nRecado: ${contato.mensagem}` : ""}`);
  } else if (!local) {
    $("[data-pnote]").innerHTML = "";
    const a = document.createElement("a");
    a.href = igUrl; a.target = "_blank"; a.rel = "noopener"; a.textContent = "Instagram do evento";
    $("[data-pnote]").append("O formulário abre em breve. Por enquanto, chama a gente no ", a, ".");
    return;
  }
  marcarEnvio(chaveContato);
  $("[data-pdone-text]").textContent = `Valeu, ${contato.nome.split(/\s+/)[0]}. A produção vai chamar no WhatsApp ${pZap.value} para montar a ativação da ${contato.marca}.`;
  if (!conectado && zapVendas) $("[data-pdone-text]").textContent = `Valeu, ${contato.nome.split(/\s+/)[0]}. Abrimos o WhatsApp da produção com seus dados prontos. É só tocar em enviar.`;
  $("[data-pdone-test]").hidden = conectado || Boolean(zapVendas);
  pForm.hidden = true;
  const done = $("[data-pdone]");
  done.hidden = false;
  done.focus();
});
