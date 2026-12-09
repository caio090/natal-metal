# Natal Metal 2026

Página de venda de ingressos do Natal Metal, em Floriano (PI). Feita com o fluxo LKT
(pagina-e-site → design-front-end → texto-natural-pt-br). Direção visual em
`docs/direcao-visual.md`.

## Rodar localmente

```sh
python3 -m http.server 4173
```

Abra `http://localhost:4173`.

## Onde mudar os dados

Tudo sai de `dados.js`: data, local, lotes, atrações e o endereço que recebe os pedidos.
Hoje o 1º lote está a R$ 15 e o 2º lote está como "em breve".

## Pedidos (n8n → planilha)

O formulário pede lote, quantidade, nome e WhatsApp e envia por POST em JSON para
`envioPedidos`:

```json
{ "tipo": "ingresso", "data_pedido": "ISO", "lote": "1º lote", "preco_unitario": 15,
  "quantidade": 2, "total": 30, "nome": "Nome Sobrenome", "whatsapp": "89999998888" }
```

O formulário "Seja patrocinador" usa o **mesmo** webhook, com `tipo: "patrocinio"`. No n8n,
um nó Switch pelo campo `tipo` manda ingresso para a aba de pedidos e patrocínio para a aba
Patrocinadores da mesma planilha:

```json
{ "tipo": "patrocinio", "data_contato": "ISO", "nome": "Nome Sobrenome", "marca": "Loja X",
  "whatsapp": "89999998888", "instagram": "lojax", "forma": "Cota em dinheiro",
  "mensagem": "texto livre ou vazio" }
```

Publicado sem webhook, o formulário de patrocínio não registra nada e indica o Instagram do evento.

Sem `envioPedidos` preenchido:
- no localhost o formulário funciona em modo de teste e avisa que nada foi registrado;
- publicado, o botão fica como "Venda abre em breve", para o site não fingir que recebeu pedido.

Depois do envio, a pessoa vê "Seu nome tá na lista." e o aviso de que a finalização do pagamento
chega pelo WhatsApp.

## Arquivos de mídia

- `assets/natal-metal-logo-recorte.png`: logo 2026 com o fundo vermelho removido
  (recorte por cor a partir das bordas, com borda suave e limpeza do vermelho no contorno).
  O original continua em `assets/natal-metal-logo-2026.png`.
- `assets/natal-metal-bg.webm` / `.mp4` / `-poster.jpg`: b-roll de 17 s em preto e branco
  montado com clipes da Mixkit (licença gratuita da Mixkit, uso em sites permitido; não
  redistribuir os clipes avulsos). Clipes usados: 22707, 22587, 22723, 52304, 12489, 22710,
  22724, 19490, 52312, 48299, 3759.

- `assets/intro-blackmetal.mp3`: 75 s de "Existence In Death", de Brudywr (álbum *I Am The Voice*,
  Jamendo 162894), licença CC BY 3.0. Trecho cortado, normalizado e com fade. O crédito está
  no rodapé e precisa continuar lá.
- `assets/preloader-sinos.webp`: arte dos sinos de caveira enviada pelo cliente, com o fundo
  vermelho removido para os sinos balançarem sobre o vermelho da tela.
- `assets/natal-metal-parallax.jpg`: quadro do b-roll usado no parallax da seção de ingressos.

## Faixa de cruzes

Entre a seção de ingressos e a da cena corre uma faixa de cruzinhas invertidas vermelho-sangue,
sem fim, em CSS puro (`.cruzes`).

## Preloader e som

Sinos de caveira pendurados na corrente, balançando devagar sobre fundo vermelho, com contador e
barra embaixo. A página
abre sozinha quando termina de carregar, sem pergunta. A música entra sozinha e sobe devagar (6,5 s) até
um volume baixo (28%). Se o navegador barrar o autoplay com som, a faixa já começa a rodar muda e
o som sobe no primeiro toque, clique ou tecla (rolar a página não conta como gesto para o
navegador). Quem
silenciar fica sem som também nas próximas visitas. O botão de som fica no canto inferior esquerdo. Os efeitos (guizo ao
passar o mouse e abrir o cartaz, papel ao desenrolar) são sintetizados em `som.js` e só tocam com
o som ligado. `?nopre` na URL pula o preloader.

## Animação das atrações

O guizo "Atrações", pendurado abaixo do topo e balançando de leve, faz descer um cartaz de papel
com as bandas. Ao clicar numa atração, o painel abre com cortina vermelha de cima para baixo e o b-roll do hero
(`assets/natal-metal-bg.*`) rodando em vermelho. Em seguida o lado escuro corre da esquerda (de baixo,
no celular) com a apresentação da banda: nome, estilo/origem, texto e Instagram, todos vindos de
`atracoes` em `dados.js`. Sem texto preenchido, aparece um aviso de "apresentação em breve". Inspirado no comportamento do modal do site de
referência do ZIP, com código próprio (Web Animations API, sem GSAP). Esc, "Fechar" ou clique
fora fecham na ordem inversa. Com movimento reduzido ativado, abre sem animação.

## Fontes dos textos das bandas

Montados só com o que está nas descrições dos vídeos no YouTube (consultados em dez/2026).
Instagram da Alambic, Bloodfire e Decepador e Spotify da Bloodfire enviados pelo cliente;
Spotify d'O Breca tirado da descrição do vídeo oficial; o da Alambic é o link de lançamento (ONErpm).
- Alambic HCN: "Alambic HC aos Vivos em Oficina do Rock" (show no Natal de 2013) e "Alambic HCN -
  Caranguejo (Demo)" (single "Lavagem Cerebral", 28/06/2023, Instagram atual @alambic.hcn, enviado pelo cliente).
- Bloodfire: "BLOODFIRE - Save The World From War" (EP "Dangerous Game"), "Rock in Rua 2014 -
  Barão de Grajaú" e "Aniversário de 1 ano de Taverna dos Piratas".
- Decepador: "DECEPADOR - Terroristas Cristãos" (2011, "Trash Death Metal de Floriano-PI") e
  "Decepador - Live South Dragon Festival (18/09/2015)".
- O Breca: canal oficial, "Coisas Simples (Webclipe)" e "Amor Fati" (EP "Simples", 2019,
  formação e Instagram @bandaobreca). A origem em Floriano veio do cliente.

## Publicação

O site está na Vercel (projeto `natal-metal-2026`, time CAIO), publicado pela CLI a partir
desta pasta, sem ligação com o GitHub. Para atualizar: `vercel deploy --prod` aqui dentro.
O GitHub Pages foi desligado; o repositório só guarda o código.
