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
  const nome = (p.get("n") || "").trim().split(/\s+/)[0];
  const ola = nome ? `Olá, ${nome}! Tudo bem?` : "Olá! Tudo bem?";
  let msg;
  if (p.get("t") === "p") {
    const marca = (p.get("m") || "").trim();
    msg = `${ola} Aqui é da produção do Natal Metal 2026 🤘 Recebemos o interesse ${marca ? "da " + marca : "da sua marca"} em apoiar o evento. Vamos conversar sobre como sua marca pode estar com a gente nessa noite?`;
  } else {
    const q = parseInt(p.get("q"), 10) || 1;
    const lote = (p.get("l") || "").trim();
    const total = (p.get("v") || "").trim();
    msg = `${ola} Aqui é da produção do Natal Metal 2026 🤘 Recebemos seu pedido de ${q === 1 ? "1 ingresso" : q + " ingressos"}${lote ? " do " + lote : ""}${total ? ", total de R$ " + total : ""}. Vou te passar os dados do pagamento para garantir seu ingresso.`;
  }
  res.statusCode = 302;
  res.setHeader("Location", `https://wa.me/${tel}?text=${encodeURIComponent(msg)}`);
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex");
  res.end();
};
