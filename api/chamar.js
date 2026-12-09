// Link curto dos avisos do n8n: responde com redirecionamento direto (302) para o WhatsApp,
// sem página no meio. O tipo decide a saudação:
// t=i ingresso (n nome, q quantidade, l lote, v total) · t=p patrocínio (n nome, m marca) · w WhatsApp
module.exports = (req, res) => {
  const p = new URL(req.url, "https://natal-metal-2026.vercel.app").searchParams;
  let tel = (p.get("w") || "").replace(/\D/g, "");
  if (tel.length === 10 || tel.length === 11) tel = "55" + tel;
  if (tel.length < 12 || tel.length > 13) {
    res.statusCode = 400;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    return res.end("Esse link não trouxe um WhatsApp válido. Confira o número na planilha.");
  }
  // Valores vindos do link: sem asterisco/sublinhado (não quebram o negrito do WhatsApp) e com tamanho limitado
  const limpo = (v, max = 60) => String(v || "").replace(/[*_~`]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
  const nome = limpo(p.get("n")).split(" ")[0];
  const ola = nome ? `Olá, *${nome}*! Tudo bem?` : "Olá! Tudo bem?";
  const linhas = [ola, "", "Aqui é da produção do *Natal Metal 2026* 🤘", ""];
  if (p.get("t") === "p") {
    const marca = limpo(p.get("m"));
    linhas.push(`Recebemos o interesse ${marca ? `da *${marca}*` : "da sua marca"} em apoiar o evento.`, "", "Vamos conversar sobre como sua marca pode estar com a gente nessa noite?");
  } else {
    const q = Math.min(99, Math.max(1, parseInt(p.get("q"), 10) || 1));
    const lote = limpo(p.get("l"), 30);
    const total = limpo(p.get("v"), 12).replace(/[^\d.,]/g, "");
    linhas.push("Recebemos seu pedido:", `*Quantidade:* ${q === 1 ? "1 ingresso" : q + " ingressos"}`);
    if (lote) linhas.push(`*Lote:* ${lote}`);
    if (total) linhas.push(`*Total:* R$ ${total}`);
    linhas.push("", "Vou te passar os dados do pagamento para garantir seu ingresso.");
  }
  const msg = linhas.join("\n");
  res.statusCode = 302;
  res.setHeader("Location", `https://wa.me/${tel}?text=${encodeURIComponent(msg)}`);
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex");
  res.end();
};
