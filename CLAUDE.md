# Site da Harmonização Humana · orientações

Este arquivo é lido sozinho no começo de toda conversa sobre este repositório. Ele é o ponto de partida:
leia-o, e só abra outros arquivos quando a tarefa pedir. Ele diz só o que a sessão do site faz e como, do jeito
que vale hoje: o porquê e a história de cada decisão vão em `docs/decisoes.md`, e o que falta fazer, na lista
"Para fazer depois" do `README.md`. Com quem falar: o Filipe Morgado (dono do projeto),
sempre em português, em linguagem simples, sem jargão técnico, uma coisa de cada vez.

## O projeto em 1 minuto

- **O que é:** site da Harmonização Humana (leitura energética e transformação), de Filipe Morgado.
  No ar em https://harmonizacaohumana.com.br. Versão visual "Solar". Versão 1 no ar desde 06/10/2026; a versão 2.0
  está em construção no branch `versao-2.0` (ver "Publicação", abaixo). Na versão 2.0, cinco páginas no menu:
  Início (o gancho, as três portas, a live com os guias das três últimas lives, os depoimentos), uma página por
  escopo (Relaxamento, Orientação e Transformação: a dor primeiro, depois os produtos em ordem crescente, cada um com
  o seu botão de WhatsApp, a próxima live, a playlist da página e a ligação com o escopo seguinte) e Sobre. O
  endereço antigo `/a-jornada` leva para a Transformação.
- **Como funciona:** site estático, Node 22 sem dependências. `node scripts/build.mjs` monta `dist/` a partir de
  `paginas/*.mjs` (textos em HTML), `scripts/partes.mjs` (topo, rodapé, head) e `site.config.json`
  (valores únicos: WhatsApp, links, Umami). Estilo em `src/css/site.css`; comportamento em `src/js/site.js`.
- **Publicação:** o Netlify publica o `main` a cada envio (projeto "harmonizacaohumana"). DNS no Registro.br.
  leituraenergetica.com.br (com e sem www) redireciona para o domínio principal (`netlify.toml`).
- **Automático (GitHub Actions):** "Atualizar lives" (todo dia, às 8h e às 17h): as 3 últimas lives
  que já aconteceram, da playlist PLQbbN3rDJtEM, na ordem da playlist, com data da transmissão, guia em PDF lido
  da descrição do vídeo e miniatura baixada de novo todo dia; os episódios da página dos guias,
  `data/episodios.json`, com um resumo automático tirado da descrição inteira, que é só proteção até a sessão do
  site escrever o dela (ver "Resumo de cada live", abaixo); e a live agendada da semana, lida da aba "Ao vivo" do
  canal, em `data/live-agendada.json`, só na segunda e no dia da live que está nesse arquivo, seja qual for o dia da
  semana (às 8h e às 17h). O dia nunca é fixo no código: uma live fora da quinta entra do mesmo jeito. Lê sempre
  quando rodada à mão, sem o arquivo, quando a última leitura não achou live agendada, e quando a live do arquivo já
  terminou (90 minutos depois do início), para a seguinte entrar logo (numa live às 19h, no dia seguinte às 8h).
  A live que ainda vai acontecer não ganha card, mesmo depois de entrar na playlist: o site mostra o que a pessoa
  pode ver agora. No horário dela, todas as páginas mostram no
  alto a faixa da live, com o link: nos 10 minutos antes do início, a contagem ("Ao vivo em 8 min"); da hora do
  início até 90 minutos depois, "Ao vivo agora". Antes do início ela nunca diz "agora": quem entra e encontra a
  live sem ter começado acha que está errado. Quem decide o que a faixa mostra é o `site.js`, pelo relógio de
  quem visita. A hora vem do YouTube, nunca fixa no código: mudou o horário da live, o site acompanha na leitura
  seguinte (a das 17h do dia da live pega uma mudança no próprio dia).
  **Aviso de live fora do dia de sempre:** o dia e a hora de
  sempre estão em `site.config.json` (`liveDeSempre`: quinta, 19h). Quando a live agendada cai em outro dia ou em
  outra hora, todas as páginas ganham uma faixa dourada no alto ("Mudou o dia da live · A próxima é na terça,
  DD/MM, às 19h · Ativar lembrete") e uma janela central na primeira visita, uma vez por live em cada aparelho.
  Liga e desliga sozinho: a faixa sai 10 minutos antes do início, quando entra a faixa "Ao vivo" (as duas nunca
  aparecem juntas; uma janela aberta fecha junto), e na primeira leitura depois que a live termina a ação troca
  a live do arquivo pela próxima. Os textos fixos "quintas, 19h"
  do site não mudam.
  **Aviso de pausa das lives:** quando o Filipe decide um período sem live, preencher `semLive` em
  `site.config.json` (`de` = quando o aviso começa; `voltaEm` = início da live que volta). Todas as páginas ganham uma
  faixa dourada no alto com o dia e a hora da volta, sem janela. Vai por essas duas datas, não pelo
  `data/live-agendada.json`: liga e desliga sozinha pelo relógio de quem visita, e sai 10 minutos antes de `voltaEm`,
  quando entra a faixa "Ao vivo". Enquanto `voltaEm` não passa, o aviso "Mudou o dia" não entra. Mudou a data da
  volta: trocar `voltaEm`. O texto da faixa está em `scripts/partes.mjs` (o título é o da pausa em curso e se troca a
  cada pausa), e a regra de quando aparece, em `src/js/site.js`; texto novo passa pela regra de ouro dos textos.
  Manuais:
  "Conferir texto no ar", "Conferir links do WhatsApp", "Teste de velocidade" (relatório em `docs/velocidade.md`).
- **WhatsApp:** função do Netlify em `netlify/edge-functions/whatsapp/`, no subdomínio
  whatsapp.harmonizacaohumana.com.br (ver a seção WhatsApp abaixo e o README).
- **Estatística:** Umami, sem cookies (cliques nos botões e acessos a cada link de WhatsApp como eventos).
- **Busca:** Google Search Console (propriedade de domínio) e Bing com o sitemap enviado.
- **Design System** (cores, fontes, componentes, regras de linguagem):
  https://claude.ai/artifact/7YVsRVReoy3F5L5yWbi4gg. Quando o site e ele divergirem, o site vale e o DS é atualizado.
- **Pendências:** lista "Para fazer depois" no README.

## Leia junto, antes de escrever ou mudar qualquer texto do site

As regras de escrita e de oferta não têm versão própria aqui; cada uma mora no arquivo dono, e a sessão abre os arquivos antes de mexer em texto (o site fica fora da pasta da casa, então eles não chegam sozinhos):

- `Terapeuta Consciencial/regras/escrita.md` (raiz da casa): "Meu nome é Filipe" (nunca "Sou Filipe" nem "Eu sou o Filipe"), frase sem pronome oblíquo no começo, sem travessão como pontuação.
- `harmonizacao-humana/regras/escrita-hh.md`: o aviso legal palavra por palavra, o convite como pergunta, o verbo "buscando", sem emoji, a orientação sobre gênero.
- `harmonizacao-humana/00-documentacao/projeto/oferta.md`: a Mensagem descrita pelo que aparece, nunca como tratamento ou harmonização.
- `harmonizacao-humana/00-documentacao/site/principal.md`, "Limites": o aviso de saúde no rodapé não sai.

## Como trabalhar

- Antes de mexer: `git pull` no branch em que vai trabalhar (a tarefa das lives faz commits sozinha no `main`).
  Ajuste da versão no ar vai para o `main`; a construção da versão 2.0, para o `versao-2.0` (ver "Publicação", abaixo).
- Teste local: `node scripts/build.mjs` e `node scripts/serve.mjs` (http://localhost:8080). Este ambiente não
  abre o site no ar nem o YouTube: para conferir o que está publicado, rode no GitHub as tarefas "Conferir…".
- Mudança pequena e direta: faça, confira, envie e diga em poucas linhas o que mudou. Texto novo ou mudança em
  texto revisado: mostre antes e depois e espere o "pode" do Filipe.
- Commits em português, descrevendo o que muda para quem usa o site.

## Regra de ouro dos textos

A regra de que texto já revisado pelo Filipe não muda sem ele pedir mora em
`harmonizacao-humana/regras/escrita-hh.md` (a dona; aqui não há versão própria dela). Do site é o registro: toda
mudança de texto fica em `docs/historico-de-textos.md` (data, onde, antes, depois, quem pediu).

## Resumo de cada live (página dos guias)

O resumo de cada episódio em `/ao-vivo/guias` é escrito pela sessão do site, no campo `resumo` de
`data/episodios.json`, que prevalece sobre o automático (`resumoYoutube`, que a ação "Atualizar lives" refaz
todo dia e só aparece enquanto o `resumo` está vazio). Ele nasce na sessão do episódio, a que a gerente do
pós-live abre com "Ep NN no site: guia e temas.", depois que a ação trouxe o episódio com o guia:

- **Ler a descrição do vídeo inteira**, não só as primeiras linhas, e escrever a versão do site em um parágrafo.
  A descrição abre com uma dor, um problema ou a saída que a live mostra; numa live com mensagem espiritual, a
  linha da mensagem, com o minuto em que ela começa, vem logo depois dessa abertura, seguida de um parágrafo dela
  (com meditação, a abertura termina com a menção a ela e o minuto); a leitura vem depois. O resumo fala da
  abertura, da mensagem e da leitura. Porquê: o topo da descrição não resume a live inteira, e a linha da mensagem
  não é a primeira dele (a forma do topo: `skill-pos-live/referencia/templates.md`, "Três linhas do topo da
  descrição").
- **Sem o minuto do vídeo** ("A mensagem começa em 10:02") e sem o que só faz sentido no YouTube (capítulos, o
  aviso do vídeo só da mensagem). Do tamanho dos outros resumos da página (até umas 460 letras), com as regras de
  "Leia junto" (acima) e só o que a descrição diz, sem acrescentar.
- **Antes de propor, abrir a conferência:** um subagente só de leitura, num
  modelo barato (Sonnet ou Haiku, nunca Opus nem Fable), que recebe o resumo escrito e lê só o que o arquivo dono
  manda. Quem recebe o quê, o que lê e o que responde: `harmonizacao-humana/regras/conferencia-texto-curto.md`
  (o site não tem versão própria dele). Corrigir o que não passou e levar ao Filipe o texto com o resultado dela
  numa linha. Vale também para qualquer outro texto público curto que a sessão escreva.
- É texto novo: vai ao Filipe (pelo relatório à gerente) com o texto proposto e o resultado da conferência, e entra no `main` depois do
  "pode" dele, registrado em `docs/historico-de-textos.md`. Até lá a página mostra o automático, e o guia e os
  temas não esperam pelo resumo.

Publicação: o Netlify publica o branch `main` em harmonizacaohumana.com.br.
As versões guardadas: o `claude/site-solar` (o começo da versão 1) e o `versao-1.0` (a versão 1 como estava no ar
quando a 2.0 começou) ficam parados, como registro.
A versão 2.0 (uma página por escopo: Relaxamento, Orientação e Transformação) se constrói no branch `versao-2.0`,
separado do `main`, para nada mudar no site que está no ar durante a construção; ela só vai para o `main`, e daí
para o ar, quando estiver pronta e o Filipe disser que pode. Até lá, o `main` recebe só os
ajustes da versão no ar e os commits da tarefa das lives, e o `versao-2.0` traz o `main` de tempos em tempos (merge),
para não ficar para trás nos dados das lives.
A tarefa diária das lives faz commits no `main`: antes de enviar, trazer o `main` (pull/merge).
Imagens: quando uma parte pedir imagem nova, deixar o lugar reservado no site (`.imagem-reservada`) e
escrever o prompt em `docs/imagens-a-gerar.md`. Quem gera e como:
`Terapeuta Consciencial/Projetos/Departamento de Marketing/regras/imagens.md`.

WhatsApp: todo link (no site e fora dele) é whatsapp.harmonizacaohumana.com.br/<origem>, nunca wa.me direto. Única exceção: o perfil da empresa no Google Maps, que recusa o nosso endereço; lá vai o wa.me com o número e a mensagem da origem "maps".
Mensagens e origens em site.config.json; mensagem nova ou alterada passa pela regra de ouro dos textos.
REGRA FIXA: toda vez que um link de WhatsApp for criado, editado ou removido (endereço, mensagem, sinal, onde usar),
o artifact do mapa (https://claude.ai/artifact/LT4bHRpJ5iJhwrQgn2p1SM) é atualizado na mesma hora, sem o Filipe pedir:
rodar `node scripts/mapa-whatsapp.mjs` e publicar `docs/links-whatsapp.html` nesse mesmo endereço com a ferramenta
Artifact (action publish, com url). A tarefa só termina depois disso, e a resposta ao Filipe confirma que o mapa foi atualizado.
Os links e as mensagens prontas são do Marketing; responder a quem chega é do Departamento de Vendas. Quando mudar o texto de uma mensagem
pronta ou criar um link novo, avisar o Vendas com um pedido em `Terapeuta Consciencial/Projetos/Departamento de Vendas/pedidos/`,
porque o manual de relacionamento dele usa esse texto para saber de onde a pessoa veio.

Como mexer no site: ver README.md.
Por que cada decisão foi tomada (SEO, velocidade, WhatsApp, cookies, lives, hospedagem, estatística): `docs/decisoes.md`.
O que o site é e os limites dele: `00-documentacao/site/principal.md`, no iCloud da HH, e depois dele `projeto/identidade.md` e `projeto/principal.md`.
