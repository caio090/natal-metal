// Fonte única dos dados do evento. A página lê tudo daqui.
// Campo vazio aparece como "a anunciar"; lista vazia mostra o estado de "em breve".
window.NATAL_METAL = {
  data: "Sábado, 26 de dezembro",
  abertura: "",        // ex.: "19h"
  local: "Teatro Maria Bonita (Cais Beira Rio)", // ex.: "Nome do espaço"
  cidade: "Floriano, PI",
  instagram: "natal.metal_2026",
  fotos2026: "", // Cole a URL pública do álbum aqui. Vazio mantém “Fotos em breve” sem clique.

  // status: "disponivel" | "esgotado" | "em-breve". Sem preco, o lote mostra "Em breve".
  lotes: [
    { nome: "1º lote", preco: 15, status: "esgotado", detalhe: "Entrada geral" },
    { nome: "2º lote", preco: 20, status: "esgotado", detalhe: "Entrada geral" },
  ],

  // Ordem do cartaz. Tudo além do nome é opcional e aparece no painel da banda quando preenchido:
  // estilo, origem, sobre (2 a 4 frases), instagram (usuário sem @), youtube e spotify (links) e horario.
  // spotify aceita o perfil (open.spotify.com) ou um link de lançamento com todas as plataformas.
  // Textos montados a partir das descrições dos vídeos oficiais e de shows no YouTube (dez/2026).
  atracoes: [
    {
      nome: "Alambic HCN",
      estilo: "Hardcore Nordeste",
      origem: "Floriano, PI",
      sobre: "O hardcore de Floriano: HCN é de Hardcore Nordeste. A banda já fazia barulho na cidade no Natal de 2013, num show na Oficina do Rock. Em 2023 lançou o primeiro single, “Lavagem Cerebral”, que mistura ritmos e mira pesado no sistema.",
      instagram: "alambic.hcn",
      youtube: "https://www.youtube.com/watch?v=tgoGfQb-s2g",
      spotify: "https://onerpm.link/369111620331",
    },
    {
      nome: "Bloodfire",
      estilo: "Heavy metal",
      origem: "Floriano, PI",
      sobre: "Heavy metal de Floriano. Gravou o EP “Dangerous Game”, de onde saiu “Save The World From War”, e rodou a região em noites como o Rock in Rua, em Barão de Grajaú, e o aniversário da Taverna dos Piratas.",
      instagram: "bloodfireband",
      youtube: "https://www.youtube.com/watch?v=XrWhQp7FlQk",
      spotify: "https://open.spotify.com/artist/0WamL6HLoLHi4uQFvklpYO",
    },
    {
      nome: "Decepador",
      estilo: "Death / thrash metal",
      origem: "Floriano, PI",
      sobre: "Death/thrash feito em Floriano, na ativa desde 2008. Lançou “Terroristas Cristãos” e levou o peso da cidade para o palco do South Dragon Festival em 2015.",
      instagram: "decepadorband",
      youtube: "https://www.youtube.com/watch?v=Hv1NO7FVTBc",
      spotify: "",
    },
    {
      nome: "Especial “apenas1teste”",
      estilo: "Rock",
      origem: "Floriano, PI",
      sobre: "Especial do Natal Metal com a APENAS1teste Records, estúdio e selo musical de Floriano e Parnaíba. Nessa noite, o projeto apresenta ao vivo duas bandas, O Breca e Resíduos orgânicos, num show feito para o evento.",
      instagram: "apenas1testerecords",
      youtube: "https://www.youtube.com/watch?v=7Z1AGI0E6Ww",
      spotify: "https://open.spotify.com/artist/6HsG66YWiDKXwlYjbaR5uU",
      youtubeRotulo: "YouTube O Breca",
      spotifyRotulo: "Spotify O Breca",
      spotify2: "https://open.spotify.com/artist/3bbiTa03oSTzqkopqXpriN",
      spotify2Rotulo: "Spotify Resíduos",
      instagramRotulo: "IG apenas1teste",
      instagram2: "residuosorganicosbanda",
      instagram2Rotulo: "IG Resíduos",
    },
  ],

  // URL do webhook (n8n → planilha) que recebe os pedidos.
  // Fluxo "NATAL METAL | Site → Planilha" no n8n da Lokat. Vazio: o pedido vai pelo WhatsApp (whatsappVendas).
  envioPedidos: "https://awkwardlookingoctopus-n8n.cloudfy.live/webhook/natal-metal",

  // WhatsApp da Lokat (só números, com 55). Enquanto o webhook não existe, o pedido e o contato
  // de patrocínio abrem uma conversa com esse número, com a mensagem pronta.
  whatsappVendas: "5589994217181",
};
