# Natal Metal 2026: direção visual (LKT)

Fluxo: pagina-e-site → design-front-end → texto-natural-pt-br. Decisões do Caio em 08/12/2026.

## Objetivo
Vender ingresso. Toda seção leva ao bloco de ingressos; o botão de compra fica fixo no topo.

## O que foi mantido
Logotipo gótico com gorro (fundo exato `#e41000`) e o vermelho da arte 2026. O resto foi refeito.

## Arquitetura
1. Topo fixo: nome do evento, links (Line-up, Ingressos, A cena) e botão "Comprar ingresso".
2. Hero vermelho: título, texto curto, botão de compra, logo grande e faixa com data, local e menor preço.
3. Line-up: lista em escala de cartaz (atração principal maior).
4. Ingressos: lotes em formato de ingresso destacável + formulário de pedido.
5. A cena: texto sobre a cena underground de Floriano.
6. Rodapé: Instagram e cidade.

## Tipografia
- Grenze Gotisch (500/600/700): títulos, nomes de bandas e a marca no topo. Gótica com cara de black
  metal, mas legível; sempre em caixa baixa normal (gótica em caixa alta não se lê).
- Grenze (400/500/600): texto corrido. É a romana da mesma família, mantém o clima sem cansar.
- Chakra Petch (500/600/700): rótulos, botões, preços e o contador do preloader, em caixa alta.
  É o lado cyber/técnico.

## Formas
- Moldura gótica: botões, lotes e os painéis dos formulários são retângulos retos com cantoneiras
  finas vermelhas marcando só as quinas, como moldura de cartaz antigo ou capa de disco.
  Nos botões a cantoneira fica solta, um pouco para fora, e abre mais no hover.
  Nada de cantos arredondados nem chanfrados.

## Paleta
- Vermelho `#e41000`: única cor de destaque (hero, botão principal, lote selecionado, preço).
- Preto `#0d0908` e papel `#f3ede6`: fundos alternados.
- Erro de formulário: borda e texto em vermelho com mensagem específica do campo.

## Regras aplicadas
- Sem rótulo pequeno acima de título, sem dica decorativa no hero, sem ícone de enfeite.
- Rótulos pequenos só para nomear dado (Data, Local, A partir de) e campos de formulário.
- Estados vazios: sem atrações, o line-up mostra aviso de anúncio no Instagram; sem lotes, o bloco
  de ingressos avisa que os valores saem em breve e o formulário fica desativado.
- Todo dado do evento vem de `dados.js` (fonte única). Nada de data, local ou preço inventado.

## Responsivo
- Até 860px: hero empilha (logo acima do título), nav vira só o botão de compra, lotes e formulário empilham.
- Alvo de toque mínimo de 44px; contraste AA em todos os textos.
