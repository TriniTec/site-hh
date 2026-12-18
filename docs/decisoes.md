# Decisões do site, com o motivo

Aqui ficam as decisões do site da Harmonização Humana que têm um porquê que o código e o `site.config.json` não mostram. Elas vieram da Parte 7 e da Parte 8 do antigo documento 02 da documentação (versão 1, que deixou de ser documento vivo em 09/12/2026): desde então as decisões técnicas moram só aqui. O que o site é e os limites dele moram na documentação (`00-documentacao/site/principal.md`); o texto e o como fazer são deste repositório. Os trechos foram copiados por comando. As citações da documentação apontam os arquivos da versão 2, em `harmonizacao-humana/00-documentacao/` (abaixo, `00-documentacao/`).

Quando uma decisão daqui mudar, este arquivo muda junto, e o motivo novo entra no lugar do antigo.

## Títulos e descrições para o Google

Recomendação do próprio Google (Search Central, verificado em 24/09): título descritivo e conciso, um diferente para cada página, nome do site no começo ou no fim, separadores como hífen, dois-pontos ou barra vertical. Não existe limite oficial de caracteres; na prática, cerca de 60 aparecem inteiros. "Leitura energética" tem busca e vai na frente; "harmonização humana" ainda não tem e vai no fim (`00-documentacao/youtube/principal.md`, "As palavras", e `00-documentacao/pesquisa/busca-no-youtube.md`).

| Página | Título |
|---|---|
| Início | `Leitura energética, mensagem espiritual e meditação \| Harmonização Humana` |
| Relaxamento | `Meditação guiada e relaxamento \| Harmonização Humana` |
| Orientação | `Mensagem espiritual e orientação \| Harmonização Humana` |
| Transformação | `Leitura energética e transformação \| Harmonização Humana` |
| Sobre | `Filipe Morgado \| Harmonização Humana` |

Na versão 2.0 cada página de escopo leva no título o nome do produto que as pessoas já buscam (meditação guiada, mensagem espiritual, leitura energética), os mesmos nomes das playlists e dos títulos das lives; a página inicial junta os três.

O Sobre leva o nome do Filipe porque é ali que deve cair quem busca "Filipe Morgado" depois de ver uma live.

**Descrições** (o texto cinza embaixo do título, na busca):

| Página | Descrição |
|---|---|
| Início | `Entender de onde vem o que você está vivendo e qual caminho seguir. Meditação, mensagens espirituais e leitura energética, com Filipe Morgado.` |
| Relaxamento | `Sem energia pra nada e a cabeça não desliga? Meditação guiada gratuita, o Momento de Silêncio e o Eleva Ambiente, com Filipe Morgado.` |
| Orientação | `Não sabe qual caminho seguir? Mensagem Espiritual em áudio, com ou sem tema, e o Acompanhamento Espiritual, com Filipe Morgado.` |
| Transformação | `Você sabe que quer mudar, mas sozinha ainda não conseguiu. Ativação Energética, Leitura Energética e a Jornada de Harmonização Humana, sem precisar contar sua história.` |
| Sobre | `Quem é Filipe Morgado e como engenharia, fotografia e espiritualidade se encontram num trabalho de leitura e transformação.` |

Nenhuma descrição fala de valor, para não precisar mudar se os valores entrarem no site.

## SEO de cada página e buscas por IA

A base é a pesquisa feita para a skill de sites de posicionamento da Trini, no teste com o site da Professora Arlete (`trini/skills/mkt-trini-site-posicionamento/01-base-conhecimento.md`, seções 7 a 12). Aqui, o que vale para este site.

**Em cada página**

- `<html lang="pt-BR">`, com título e descrição próprios (tabela acima).
- **Um único H1 por página**: na página Início, o gancho; em cada página de escopo, a dor daquele escopo (na Transformação, a frase do Hero da versão 1); no Sobre, "Um Humano do Silêncio, aquele que restaura a Harmonia.". Depois, H2 e H3 em ordem.
- Texto de verdade em HTML, nunca dentro de imagem. Texto alternativo em todas as imagens.
- Endereços limpos: `/`, `/relaxamento`, `/orientacao`, `/transformacao`, `/sobre`. O `/a-jornada` da versão 1 redireciona (301) para `/transformacao`, para nenhum link já compartilhado quebrar, e o `/a-jornada#mensagem` vai para `/orientacao#mensagem` (o `site.js`).
- `canonical` em cada página, `sitemap.xml` e `robots.txt`.
- Links internos entre as páginas: o menu, as portas da página inicial, a ligação de cada escopo com o seguinte e, no rodapé, os produtos de cada escopo.

## Robôs e IAs, `llms.txt`

**Robôs e IAs.** Todos liberados no `robots.txt`, inclusive os de IA, de busca e de treinamento. É o padrão definido pelo Filipe em 25/09 para os sites da Trini: o site existe para o trabalho ser conhecido. Um `llms.txt` pode entrar porque não custa nada, sem expectativa de efeito.

## Dados estruturados

**Dados estruturados (JSON-LD)**, só com o que aparece no texto visível:

- `Person`: Filipe Morgado, com foto, endereço do site e `sameAs` para o YouTube e o Instagram.
- `ProfessionalService`: Harmonização Humana, com o Filipe como fundador, atendimento online no Brasil e os produtos de cada escopo (Relaxamento, Orientação e Transformação) como serviços, **sem preço** (o preço entra aqui só quando os valores entrarem na página).
- `WebSite` e `BreadcrumbList`.
- `VideoObject` para cada depoimento em vídeo que aparecer na página.
Nos depoimentos em vídeo: *A transcrição de cada vídeo vai também nos dados estruturados do vídeo (campo `transcript` do `VideoObject`).*

## Velocidade

**Velocidade**, que também conta para o Google: meta de 95 ou mais no Lighthouse, no modo celular, nas quatro categorias. Página com meta de 300 KB na primeira carga e limite de 500 KB (se não couber nos 300, não estragar o site para caber); foto principal até 150 KB, em AVIF ou WebP; fontes em WOFF2, só os pesos usados; vídeos com a imagem antes do player (ver "Cookies e vídeos").

Meta definida pelo Filipe em 09/12/2026 para os sites de posicionamento.

## Depois de publicar, e o que pesa nas IAs

**Depois de publicar**

- Google Search Console e Bing Webmaster Tools, com o `sitemap.xml` enviado (em 12/10/2026).
- Guardar a captura do PageSpeed Insights com as quatro notas.
- O `leituraenergetica.com.br` redirecionando com 301 (já previsto).
- Perfil da Empresa no Google (Google Maps): o campo de WhatsApp do perfil leva o link direto, a única exceção à regra dos links ("Links do WhatsApp", abaixo, a linha do `/maps`).

**O que mais pesa para aparecer nas respostas das IAs**, segundo o estudo citado na base da Trini: o nome sendo dito e escrito em outros lugares, principalmente no YouTube. O endereço do site está na descrição de cada vídeo e na do canal (`00-documentacao/youtube/principal.md`, "Nome e endereço", e `links-do-canal.md`, na mesma pasta), e é dito em voz alta no fecho das lives (`00-documentacao/live/principal.md`, "Parte 5 · O fecho").

## Links do WhatsApp: os motivos

**Como saber de onde a pessoa veio.** A mensagem não diz a origem com todas as letras: cada uma tem uma palavra discreta, o sinal da tabela. Se a pessoa reescrever a mensagem inteira, o sinal se perde; na maioria das vezes ela só toca em enviar. A mensagem pronta também vence o travamento de quem não sabe como começar a conversa.

- **Subdomínio, e não `/whatsapp/` no fim do endereço:** quem vê o link lê "whatsapp" logo no começo e já sabe para onde vai.

> **O YouTube leva ao WhatsApp pelo endereço dele:** o bloco fixo da descrição de todo vídeo longo traz o `/youtube`; o vídeo da mensagem traz também o `/youtube-mensagem` no convite, o da meditação, o `/youtube-meditacao`, e o da leitura, o `/youtube-leitura` (14/12). Como o endereço passa pelo site, o número não aparece na descrição, e trocar o número não muda nenhum vídeo. **O guia em PDF continua apontando para o site:** é arquivo distribuído; quem copiou, copiou. A fonte única dos links é o mapa citado acima (o artifact "HH Links de WhatsApp").

> **Se um dia o nome de usuário do WhatsApp substituir o número** (`@filipemorgado.wa`, reservado; `00-documentacao/projeto/principal.md`, "Contato"), a troca também é só no `site.config.json`. Antes, conferir se o link por nome de usuário aceita a mensagem pronta: se não aceitar, o sinal de origem se perde, e vale pesar saber a origem contra não expor o número (a origem pode ser perguntada na conversa).

## Imagem de compartilhamento

### Imagem de compartilhamento

Derivada da primeira dobra da Home, sem botão. A frase do Hero é a mais forte do projeto, e quem recebe o link no WhatsApp vê a mesma coisa que vai ver ao abrir.

- **Não é uma captura de tela.** A primeira dobra muda de forma entre celular e computador. A imagem é uma composição própria, em **1200 × 630 pixels**, com os mesmos elementos: a frase, a foto e o logo pequeno.
- **Texto longe das bordas.** WhatsApp e redes cortam as beiradas, e alguns mostram a imagem quadrada. A frase fica no terço central.
- **Legível pequena.** A prévia do WhatsApp é miúda. Se a frase não couber grande o suficiente, usar só a primeira metade: *"Você sabe que quer mudar."*

Não depende de mais nada: a frase está decidida e as fotos já existem. É feita junto com a construção do site.

## As últimas lives

### As últimas lives

Três cards automáticos no bloco 8: miniatura, título, data e, quando houver, o link do guia. O site não fica refém do YouTube, fica mais leve, e cada card pode carregar o guia e o que mais se quiser acrescentar.

**Ninguém recarrega nada.** Uma tarefa automática no GitHub roda todo dia, às 8h e às 17h de Brasília, lê a página pública da playlist "Leitura Energética Ao Vivo" (o feed do YouTube não responde para ela) e refaz o bloco só se algo mudou: live nova, ordem, data ou guia. Para atualizar na hora: GitHub, Actions, "Atualizar lives", Run workflow.

O que isso pede do pós-live:

- **A ordem da playlist manda.** O site mostra os três primeiros vídeos na ordem em que estão na playlist, sem reordenar. A mais nova fica no topo (ordem automática por data de inclusão, `00-documentacao/youtube/principal.md`, "As playlists"). A live agendada nasce fora da playlist e entra quando ganha a miniatura, na semana dela: a playlist compartilhada mostra a imagem da primeira live da lista, e a agendada ainda tem a imagem genérica.
- **A data do card** é o dia em que a live foi ao vivo. A live que ainda vai acontecer não ganha card, mesmo depois de entrar na playlist: o site mostra o que a pessoa pode ver agora.
- **A faixa da live.** No horário da live, todas as páginas mostram no alto uma faixa com o link dela: nos 10 minutos antes do início, "Ao vivo em N min", contando minuto a minuto; do início até 90 minutos depois, "Ao vivo agora". Antes do início ela nunca diz "agora". A hora vem da aba "Ao vivo" do canal, lida na segunda e no dia da live, seja qual for o dia da semana (às 8h e às 17h), e nada fica fixo no código, nem o dia: se o horário mudar, o site acompanha na leitura seguinte.
- **O botão "Ver o guia da live"** aparece sozinho quando o link do PDF está na descrição do vídeo, numa linha com a palavra "guia" (a linha do guia, logo abaixo das três do topo; `skill-pos-live/referencia/templates.md`, "Três linhas do topo da descrição"). O site não lê o comentário fixado.

Para quem implementar:

- As miniaturas são baixadas e hospedadas junto com o site. O card leva para o vídeo no YouTube: nas lives, a pessoa vai para lá comentar e interagir.
- Por que a playlist e não o canal: o canal traz tudo, inclusive Reels. A playlist traz só as lives.
- Três e não cinco: no celular, cinco viram rolagem longa no meio da Home.
- Quando a página de acervo existir, o botão `Ver todas as leituras` passa a apontar para ela.

*Nota: os três cards se atualizam sozinhos (seção "As últimas lives", acima). Cada card leva para o vídeo no YouTube, onde a pessoa pode comentar e interagir. Este é o único bloco do site que muda com frequência, e muda sem ninguém mexer.*

### Os avisos das lives: de onde veio cada um

- **O card só da live que já aconteceu:** decisão do Filipe na unificação do Ep 10. O site mostra o que a pessoa pode ver agora.
- **O aviso de live fora do dia de sempre** nasceu de um pedido do Filipe, em 24/11/2026: "um aviso bem gritante". Na época, as lives de 22/12 e 29/12/2026 estavam marcadas para a terça; em 16/12 ele decidiu que não haveria live nessas semanas, e o aviso ficou para a próxima vez em que a live mudar de dia.
- **O aviso de pausa das lives** nasceu no fim de ano de 2026 (pedido do Filipe em 17/12): sem live em 24/12 e 31/12, a live volta na quinta 07/01/2027, às 19h. A faixa diz "Sem live no fim de ano · A live volta na quinta, 07/01, às 19h", das 20h30 de 17/12 (o fim da faixa "Ao vivo" da live desse dia) até 10 minutos antes das 19h de 07/01, sem janela: é um aviso, e a janela é para quem chegaria na hora errada por uma mudança de dia. Vai por duas datas fixas em `site.config.json` (`semLive`), e não pelo `data/live-agendada.json`, para ligar e desligar sem depender da ação "Atualizar lives" nem de alguém mexer no site nesses dias.

## Guias das leituras ao vivo

- **O resumo do episódio** não se prende ao topo da descrição: o Filipe pediu isso na unificação do Ep 10, e a forma do topo mudou na unificação do Ep 12 (`skill-pos-live/referencia/templates.md`, "Três linhas do topo da descrição"), sem a linha da mensagem ser mais a primeira. A conferência do resumo por uma leitura separada, antes de propor, é pedido do Filipe de 10/12 e 12/12/2026.

- **O nome da pessoa lida** aparece como no título do vídeo (o primeiro nome).
- **Os temas** (os botões do filtro) são o que é central na live: as dores e as questões que a leitura e a mensagem trabalham. O que é central entra, seja a dor, um tema de vida ou o que a leitura traz. Cada botão é uma ideia só: duas ideias viram dois temas, e uma ideia pode ter mais de uma palavra. Quem propõe é a skill de criar (núcleo YouTube, seção 5b), e a lista fica em `harmonizacao-humana/temas-das-leituras-ao-vivo.md`.

## Cookies e vídeos

### Cookies e vídeos

**A janelinha de cookies não é necessária.** Nada de terceiros carrega sozinho na página, e a estatística escolhida (Umami) não usa cookies. Se um dia entrar uma ferramenta que use cookies, como o Google Analytics, aí a janelinha entra, sem drama.

O guia da ANPD sobre cookies (2022) diz que cookies estritamente necessários não pedem consentimento, e que o aviso com opção de recusar é para os cookies **não necessários**: estatística, publicidade, rastreio. *(Não é orientação jurídica; é o que o guia diz.)*

**Os vídeos:**

- **Depoimentos tocam na própria página.** Aparece uma imagem com o botão de play; ao tocar, a imagem é trocada pelo player do YouTube ali mesmo, e a pessoa continua no site.
- **Lives abrem no YouTube.** Os cards levam para o vídeo no YouTube, onde a pessoa pode comentar e interagir.
- **A imagem antes do player fica pela velocidade**, mais do que pelos cookies. Cada player do YouTube pesa, mesmo sem ninguém apertar o play; com a imagem, a página abre leve no celular e o player só carrega para quem quer assistir.
- **A imagem antes do player é hospedada junto com o site**, não puxada do YouTube. Se viesse do YouTube, a página já falaria com o YouTube antes do toque, e a linha de Privacidade deixaria de ser verdade.
- **Depois do toque, o player usa o modo de privacidade avançada do YouTube** (o endereço `youtube-nocookie.com`).
- **No fim de um depoimento**, o player é configurado para sugerir só vídeos do próprio canal. O YouTube não permite desligar as sugestões por completo, e o site não troca o player sozinho quando o vídeo acaba: seria invasivo demais e tiraria a liberdade de quem está assistindo.

**Fontes:** DM Sans e Manrope hospedadas junto com o site, não carregadas do Google Fonts (`00-documentacao/projeto/identidade.md`, "As fontes").

## Comportamento e infraestrutura

### Comportamento e infraestrutura

- Site estático, responsivo, **mobile-first**: a maioria das pessoas virá do Instagram, no celular.
- Botão de WhatsApp acessível de forma fixa no mobile.
- Carregamento rápido.
- Acessibilidade mínima: textos alternativos em imagens, navegação por teclado funcionando, fonte que escala, contraste conforme as referências de `00-documentacao/projeto/identidade.md` ("Contraste fora do site") e o Design System.

## Hospedagem

### Hospedagem

Site estático, construído pelo Claude no modo Claude Code, sem mensalidade. Três peças, todas gratuitas e já com conta do Filipe:

| Peça | Serviço | Para quê |
|---|---|---|
| Onde o código mora | **GitHub**, um repositório | Guarda o site e roda a tarefa das lives |
| Onde o site fica no ar | **Netlify** | Publica sozinho a cada mudança no repositório |
| A tarefa das lives | **GitHub Actions**, todo dia, às 8h e às 17h | Lê a playlist e, só se algo mudou, atualiza o bloco |

**As versões guardadas no repositório:** o `claude/site-solar` é o começo da versão 1, a versão alfa, fechada em 06/10/2026, o dia em que a versão 1 foi ao ar; o `versao-1.0` é a versão 1 com os ajustes feitos depois, uma cópia exata do que estava no ar em 10/12/2026, quando começou a versão 2.0. A versão 2.0 se constrói num branch separado e só vai para o `main` quando estiver pronta e o Filipe disser que pode (Filipe, 10/12/2026).

**Por que Netlify:** o Filipe já tem vários sites lá e gosta da plataforma. O movimento previsto é baixo: cerca de uma publicação por semana, por causa das lives.

**O limite a acompanhar** (verificado na documentação do Netlify em 26/09): no plano gratuito por créditos, a conta tem 300 créditos por mês, com limite rígido. Cada publicação custa 15, e tráfego também consome. **O saldo é da conta, somado entre todos os sites dela**, e quando acaba, todos os sites da conta ficam fora do ar até o mês virar. Contas antigas podem estar no plano anterior, com outras regras: vale conferir uma vez no painel de uso. Se um dia apertar, a troca para o Cloudflare Pages é simples, porque o site é estático e o código está no GitHub.

**GitHub Actions:** gratuito em repositório público; em repositório privado o plano gratuito tem minutos incluídos. A tarefa leva menos de um minuto por dia.

**Domínio:** o `harmonizacaohumana.com.br` continua registrado no registro.br e passa a apontar para o Netlify. O redirecionamento do `leituraenergetica.com.br` também pode ser configurado ali.

As versões leves das imagens (cortadas, em WebP ou AVIF) são feitas na construção e ficam no repositório do site, não na pasta do iCloud.

## Estatística

### Estatística

**Umami, no plano grátis, desde o lançamento** (decisão de 29/09), mais o **Google Search Console**.

- **Umami:** não usa cookies (a janelinha continua desnecessária). Conta as visitas por página, de onde as pessoas vieram e **cada acesso aos links de WhatsApp**, por origem (`whatsapp-site`, `whatsapp-instagram` e os outros, em Eventos). É o que responde se o site está cumprindo o objetivo: quantas pessoas visitaram e quantas chamaram.
- **Plano grátis (conferido em 29/09):** até 100 mil eventos por mês (cada página vista e cada clique contam um), 6 meses de histórico. Folga larga para o movimento previsto.
- **Por que o Umami:** das ferramentas grátis e sem cookies, é a que conta clique em botão e tem empresa estabelecida por trás (código aberto desde 2020, investimento em 2022). O GoatCounter faz o essencial, mas é mantido por uma pessoa só; o Cloudflare não conta cliques; o Plausible é pago.
- **Search Console:** grátis, não coloca nada no site e mostra o que as pessoas buscaram no Google para chegar (já previsto em "Depois de publicar").
- **Para os outros projetos:** as fontes divergem sobre quantos sites o plano grátis aceita (um ou três). Conferir na página de preços ao criar a conta, antes de usar para outro projeto.

## Manutenção: o que fica fácil de editar

Deixar fácil de editar:

- **Trocar o número do WhatsApp, uma mensagem pronta, ou passar para o nome de usuário quando ele ficar ativo:** muda só o `site.config.json` (seção "Links do WhatsApp: os motivos", acima).
- Acrescentar depoimentos que surgirem das próprias lives.
- A linha sobre horários limitados de jornada, quando os cinco estiverem ocupados: vira lista de espera.
- O prazo da Mensagem ("em geral em um ou dois dias úteis"), se a fila crescer. É uma linha num lugar só.
- A linha de Privacidade do rodapé, se um dia a estatística trocar por uma que use cookies.
- Eventualmente, a mini jornada de 4 sessões, se decidir mostrar pacotes explicitamente.

O bloco das últimas lives não entra nesta lista: se atualiza sozinho.
