# Site da Harmonização Humana

harmonizacaohumana.com.br · site estático, sem mensalidade, publicado no Netlify.

Referências: a documentação da HH (`00-documentacao/site/principal.md` no iCloud, e depois dele
`projeto/identidade.md` e `projeto/principal.md`), as decisões com o motivo em `docs/decisoes.md` e o
[Design System](https://claude.ai/artifact/7YVsRVReoy3F5L5yWbi4gg).

## Onde mexer

| Quero mudar… | Arquivo |
| --- | --- |
| Número ou textos do WhatsApp (geral, cada produto, Instagram, YouTube) | `site.config.json` → `whatsapp` |
| Links de WhatsApp (`whatsapp.harmonizacaohumana.com.br/<origem>`) e onde usar cada um | `site.config.json` → `whatsapp.origens` (mapa em `docs/links-whatsapp.md`) |
| Prazo da Mensagem | `site.config.json` → `mensagemPrazo` |
| Link da apresentação em PDF (vazio = escondido) | `site.config.json` → `apresentacaoPdf` |
| Estatística (Umami, sem cookies) | `site.config.json` → `umamiWebsiteId` |
| Depoimentos | `data/depoimentos.json` (imagens em `src/img/depoimentos/`) |
| Link do guia de uma live | sozinho: o link do PDF na descrição do vídeo (linha com "guia"). Para forçar: `data/guias.json` |
| Textos das páginas | `paginas/inicio.mjs`, `paginas/relaxamento.mjs`, `paginas/orientacao.mjs`, `paginas/transformacao.mjs`, `paginas/sobre.mjs` |
| Blocos das páginas de escopo (dor, cartões dos produtos, próxima live e playlist, ligação) | `scripts/blocos.mjs` |
| Playlists de cada página (Meditação Guiada, Mensagem Espiritual para Hoje, leituras; vazio = lugar reservado) | `site.config.json` → `playlists` |
| Cores, tamanhos, espaços | `src/css/site.css` |

As três últimas lives (`data/lives.json`) se atualizam sozinhas: o GitHub roda
`scripts/atualizar-lives.mjs` todo dia às 8h e só publica quando algo mudou: live nova, ordem, data, guia ou
miniatura (a imagem é baixada de novo todo dia, porque o YouTube troca a da live agendada depois que ela vai ao ar).

## Guias das leituras ao vivo (/ao-vivo/guias)

Página reservada (fora do menu, do rodapé e do sitemap, com noindex), para o link do direct do Instagram
(palavra HARMONIA no SendPulse) e do chat da live. Mostra todo episódio que tem guia, do mais novo para o mais
antigo, com busca por texto e filtro por tema. Link direto para um guia: `/ao-vivo/guias#2026-10-08` (a data).

Os dados ficam em `data/episodios.json`. A tarefa diária das lives preenche sozinha: título, data, link do guia
(da descrição do vídeo), miniatura do YouTube em WebP e `resumoYoutube` (o topo da descrição, num parágrafo só,
sem as frases com minuto do vídeo, cortado numa frase inteira até uns 460 caracteres). O episódio só aparece na página
quando tem guia, miniatura e resumo. A página não tem lista de capítulos.
À mão, no mesmo arquivo, sem mexer no código:

| Campo | O que é |
| --- | --- |
| `resumo` | Resumo próprio para a página. Vazio: usa o `resumoYoutube`. |
| `carrossel` | Capa do carrossel do Instagram (4:5, o formato dos posts, 1080×1350 no Instagram; no site em WebP, ex. 600×750) em `src/img/guias/`, ex. `/img/guias/2026-10-08-carrossel.webp`. Vazio: só a miniatura do YouTube. |
| `carrosselAlt` | Texto alternativo da capa do carrossel. |
| `categorias` | Lista de temas, ex. `["Vidas passadas", "Medo"]`. Os botões de filtro aparecem sozinhos a partir deles. |

Cliques contados no Umami: `guia-abrir` e `guia-video`, com a data da leitura. O link do direct pode levar
`?utm_source=instagram&utm_medium=dm` (o Umami lê sozinho).

## WhatsApp por origem

Todo link de WhatsApp, no site e fora dele, é `whatsapp.harmonizacaohumana.com.br/<origem>`, nunca o wa.me
direto (única exceção: o perfil da empresa no Google Maps, que recusa o nosso endereço e leva o link direto; a regra está em `regraLinksWhatsapp`, no `site.config.json`). O mapa completo (link, onde usar, para que serve, mensagem pronta e o sinal de cada origem) está em
`docs/links-whatsapp.md`, gerado no build a partir de `site.config.json`. A mesma tabela, como página, é o artifact
https://claude.ai/artifact/LT4bHRpJ5iJhwrQgn2p1SM (privado, fixado na barra lateral do Filipe no claude.ai): ao mudar
links ou mensagens, rodar `node scripts/mapa-whatsapp.mjs` e republicar `docs/links-whatsapp.html` nesse link. Trocar o número ali atualiza todos os links de uma vez.
A função fica em `netlify/edge-functions/whatsapp/`: redireciona (302) e conta cada acesso no Umami como
evento `whatsapp-<origem>`, sem cookie. Nova origem: acrescente em `whatsapp.origens` e o caminho em
`config.path` da função (o build avisa se faltar). Para testar: GitHub → Actions → "Conferir links do WhatsApp".

## Rodar no computador

```sh
node scripts/build.mjs     # monta o site em dist/ e lista o que falta preencher
node scripts/serve.mjs     # http://localhost:8080
```

Precisa só do Node 22. Não há dependências para instalar.

## Estrutura

```
site.config.json        valores únicos (WhatsApp, links, botão, Umami)
paginas/                as páginas (texto em HTML): início, uma por escopo, sobre e os guias
scripts/partes.mjs      topo, rodapé, <head>, dados estruturados
scripts/blocos.mjs      blocos das páginas de escopo e das portas da página inicial
scripts/build.mjs       monta dist/ + sitemap.xml, robots.txt, llms.txt, 404
scripts/atualizar-lives.mjs   tarefa diária das lives
data/                   depoimentos, lives, guias
src/                    fontes WOFF2, imagens, CSS, JS, favicons (copiados como estão)
netlify.toml            build e cabeçalhos do Netlify
```

## Depoimentos

`data/depoimentos.json`: nome, trecho em destaque (palavras exatas da transcrição), vídeo (`videoId` do YouTube)
ou print (`imagem`), e a transcrição completa. Vídeo: a capa vai em `src/img/depoimentos/` (vertical, 480 e 720 px
de largura) e entra em `imagem`/`miniatura`. Sem capa, o site baixa a do YouTube ao montar (pode vir um quadro do
vídeo em vez da capa escolhida; por isso a capa própria é o caminho certo). O print vai como veio, sem edição.

## Para fazer depois (TODO)

- Modo noite desenhado (índigo como fundo, ouro como luz). Hoje o site é sempre claro, de propósito,
  mesmo com o aparelho no modo escuro (`color-scheme: light`).
- Imagens: foto real para a trajetória no Sobre e foto de corpo inteiro em alta resolução (ver `docs/imagens-a-gerar.md`).
- Versão de teste com mais respiro, em branch separado (a faixa de palavras já saiu).
- Depois de 07/01/2027: tirar o `semLive` do `site.config.json`. O aviso de pausa já não aparece depois da volta; é só limpeza, e o código fica para a próxima pausa.
- Critérios de site (`docs/criterios-site-de-posicionamento-v2.md`): ver com a Mel os pontos que não ficaram claros para ela no site, para virarem critérios; confirmar as autorizações de uso dos três depoimentos.

## Apresentação em PDF

Em revisão pelo Filipe, ainda fora do ar. Arquivo atual: `docs/apresentacao/harmonizacao-humana-apresentacao.pdf`.
Para refazer: `node scripts/apresentacao.mjs` gera `docs/apresentacao/apresentacao.html`; abra no Chrome,
Imprimir → Salvar como PDF, A4, sem margens, com gráficos de fundo.
O lugar reservado era o bloco "Ainda em dúvida?" da página A Jornada, que saiu na versão 2.0: quando o PDF for publicado, escolher o lugar dele nas páginas de escopo. Para publicar, copie o PDF para
`src/` e preencha `apresentacaoPdf` em `site.config.json` (ex.: `/harmonizacao-humana-apresentacao.pdf`).

## Textos

Texto revisado pelo Filipe só muda com aprovação dele. Histórico: `docs/historico-de-textos.md`.

## Imagem de compartilhamento

Ativa: `src/img/compartilhamento.jpg` (versão Solar, retrato no sol). Alternativa guardada:
`src/img/compartilhamento-foto.jpg` (foto à direita). Para trocar, copie a alternativa por cima da ativa
e aumente o `?v=` do `og:image` em `scripts/partes.mjs` (o WhatsApp guarda a imagem antiga).
