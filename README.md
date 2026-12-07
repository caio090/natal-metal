# Natal Metal

Frontend original para um evento de rock com tema natalino e atmosfera sombria.
O layout usa navegação por capítulos, hero audiovisual, programação, formulário
de solicitação e mensagem pós-envio demonstrativa.

## Rodar localmente

Na pasta do projeto, execute:

```sh
python3 -m http.server 4173
```

Abra `http://localhost:4173`.

## Vídeo de fundo

Adicione um MP4 próprio ou licenciado em `assets/natal-metal-bg.mp4`. O site
usa esse arquivo no hero, sem áudio e em loop. Até o arquivo ser adicionado, a
marca do evento permanece visível e um aviso indica que o vídeo está pendente.
Não reutilize o vídeo do site de referência Korn.

## Identidade visual

A identidade segue a arte fornecida para a edição 2026: vermelho `#e41000`,
contraste preto e branco, logotipo gótico com gorro natalino e referência à cena
underground de Floriano. O recorte do logotipo está em
`assets/natal-metal-logo-2026.png`.

## Formulário e dados

O formulário coleta nome, e-mail, quantidade e WhatsApp opcional somente para
a demonstração no navegador. Nenhum dado é enviado ou salvo; não há gateway de
pagamento. A mensagem pós-envio deixa explícito que o pedido não foi registrado,
nenhum dado foi enviado e nenhuma cobrança aconteceu. A confirmação real depende
da integração futura com n8n e planilha, com endpoint e consentimento definidos.

Preços, data, local, horários e atrações estão marcados como pendentes para não
apresentar informações de evento ainda não fornecidas.

## Estrutura e referências

O ZIP fornecido não contém o HTML original da página: a entrada
`daddyyankee.com/index.html` é apenas a mensagem `No Content`. Os recursos
incluem pistas de navegação em tela cheia por capítulos, seções, sliders e
rodapé. Este projeto adapta esses padrões de estrutura sem reutilizar textos,
código visual, imagens ou identidade do site do ZIP.

Como referências visuais, foram inspecionados os sites oficiais do
[Korn](https://kornofficial.com/) (hero audiovisual e eventos em linhas),
[Ghost](https://ghost-official.com/) (imagem teatral e contraste gótico) e
[Wacken Open Air](https://www.wacken.com/en/) (hierarquia de festival e
informações de evento). A busca no Pinterest por `natal metal social media`
foi bloqueada por solicitação de login; os sites oficiais serviram como
alternativa. Foram aproveitados apenas princípios gerais, sem copiar textos,
layouts ou ativos. A tipografia existente do projeto permanece: Oswald para
títulos, DM Sans para leitura e DM Mono para metadados.
