// Lê a playlist das lives e atualiza data/lives.json com as três mais novas,
// baixando as miniaturas para src/img/lives/ (hospedadas no site, não puxadas do YouTube).
// Roda uma vez por dia no GitHub Actions (.github/workflows/lives.yml). Só altera arquivos se entrou live nova.
//
// Dois caminhos: primeiro o feed público da playlist; se o YouTube não entregar o feed (aconteceu com
// os IDs curtos destas playlists: 404), lê a página pública da playlist, a mesma que se abre no navegador.
import { readFile, writeFile, readdir, rm, mkdir, access } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(await readFile(path.join(raiz, 'site.config.json'), 'utf8'));
const pastaMini = path.join(raiz, 'src/img/lives');
const arqLives = path.join(raiz, 'data/lives.json');
const arqEpisodios = path.join(raiz, 'data/episodios.json');
const pastaGuias = path.join(raiz, 'src/img/guias');
const id = cfg.playlistLives;
const cabecalhos = { 'accept-language': 'pt-BR,pt;q=0.9', 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36', cookie: 'CONSENT=YES+1; SOCS=CAI' };

const desfazer = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const meses = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
// Datas no fuso de São Paulo (a live é às 19h de Brasília, que já é o dia seguinte em UTC)
const diaSP = (iso) => new Date(iso).toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
const extenso = (iso) => {
  const [a, m, d] = diaSP(iso).split('-').map(Number);
  return `${d} de ${meses[m - 1]} de ${a}`;
};

async function peloFeed() {
  const url = `https://www.youtube.com/feeds/videos.xml?playlist_id=${id}`;
  const r = await fetch(url, { headers: cabecalhos });
  if (!r.ok) { console.log(`Feed respondeu ${r.status} (${url}). Tentando a página da playlist.`); return null; }
  const xml = await r.text();
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => ({
    videoId: e.match(/<yt:videoId>([^<]+)/)?.[1],
    titulo: desfazer(e.match(/<title>([^<]*)/)?.[1] || ''),
  })).filter((e) => e.videoId);
}

async function pelaPagina() {
  const url = `https://www.youtube.com/playlist?list=${id}&hl=pt-BR`;
  const r = await fetch(url, { headers: cabecalhos });
  if (!r.ok) throw new Error(`Página da playlist respondeu ${r.status}: ${url}`);
  const html = await r.text();
  const dados = html.match(/var ytInitialData = (\{[\s\S]*?\});<\/script>/)?.[1];
  if (!dados) throw new Error('Não encontrei os dados da playlist na página (a playlist é pública?).');
  const itens = [];
  (function andar(o) {
    if (!o || typeof o !== 'object') return;
    const v = o.playlistVideoRenderer || o.playlistPanelVideoRenderer;
    if (v?.videoId) itens.push({ videoId: v.videoId, titulo: v.title?.runs?.map((x) => x.text).join('') || v.title?.simpleText || '' });
    // Formato mais novo da página do YouTube: cada vídeo vem como "lockupViewModel"
    const l = o.lockupViewModel;
    if (l?.contentId && /VIDEO/.test(l.contentType || '')) itens.push({ videoId: l.contentId, titulo: l.metadata?.lockupMetadataViewModel?.title?.content || '' });
    for (const k in o) andar(o[k]);
  })(JSON.parse(dados));
  if (!itens.length) {
    console.log(`Página da playlist: ${html.length} caracteres, título: ${html.match(/<title>([^<]*)/)?.[1] ?? '?'}; formatos achados: ${[...new Set(dados.match(/"[a-zA-Z]+(?:Renderer|ViewModel)"/g) || [])].slice(0, 40).join(' ')}`);
    throw new Error('A playlist está vazia ou não é pública.');
  }
  return itens.filter((x, n) => itens.findIndex((y) => y.videoId === x.videoId) === n);
}

// A live da semana, para a faixa "Ao vivo agora" do site. Desde o Ep 10 ela só entra na playlist das lives na semana
// dela (quando ganha a miniatura), mas fica agendada no canal desde a live anterior: vem da aba "Ao vivo" do canal
// (a que mostra "Programado para…"). A hora exata vem da página do vídeo (scheduledStartTime, um carimbo de tempo,
// sem confusão de fuso). Nada de hora fixa no código: se o Filipe mudar o horário, o site acompanha na execução seguinte.
async function liveAgendada() {
  const r = await fetch(`${cfg.youtube}/streams?hl=pt-BR`, { headers: cabecalhos });
  if (!r.ok) throw new Error(`Aba "Ao vivo" do canal respondeu ${r.status}`);
  const html = await r.text();
  const dados = html.match(/var ytInitialData = (\{[\s\S]*?\});<\/script>/)?.[1];
  if (!dados) throw new Error('Não encontrei os dados da aba "Ao vivo" do canal.');
  const programadas = [];
  let videos = 0;
  (function andar(o) {
    if (!o || typeof o !== 'object') return;
    const l = o.lockupViewModel;
    if (l?.contentId) videos++;
    if (o.videoRenderer?.videoId) videos++;
    if (l?.contentId && /Programad|Scheduled|Premieres|Estreia/i.test(JSON.stringify(l.metadata || {}))) {
      programadas.push({ videoId: l.contentId, titulo: l.metadata?.lockupMetadataViewModel?.title?.content || '' });
    }
    const v = o.videoRenderer; // formato antigo da página
    if (v?.videoId && v.upcomingEventData) programadas.push({ videoId: v.videoId, titulo: v.title?.runs?.map((x) => x.text).join('') || '' });
    for (const k in o) andar(o[k]);
  })(JSON.parse(dados));
  const achadas = [];
  for (const p of programadas.filter((x, n) => programadas.findIndex((y) => y.videoId === x.videoId) === n)) {
    const pv = await (await fetch(`https://www.youtube.com/watch?v=${p.videoId}&hl=pt-BR`, { headers: cabecalhos })).text();
    const t = pv.match(/"scheduledStartTime":"(\d+)"/)?.[1];
    if (t) achadas.push({ ...p, inicio: new Date(t * 1000).toISOString() });
  }
  // Só se diz "nenhuma live agendada" quando a aba veio com vídeos e nenhum estava programado. Aba sem vídeo
  // nenhum (formato novo do YouTube) ou live programada sem hora na página dela é falha de leitura: fica a anterior.
  if (!videos) throw new Error('A aba "Ao vivo" veio sem nenhum vídeo (o formato da página pode ter mudado).');
  if (programadas.length && !achadas.length) throw new Error(`Live programada sem hora na página do vídeo (${programadas.map((p) => p.videoId).join(' ')}).`);
  // A mais próxima que ainda não terminou (a faixa some 90 minutos depois do início)
  return achadas.filter((x) => new Date(x.inicio) > new Date(Date.now() - 90 * 60e3)).sort((a, b) => a.inicio.localeCompare(b.inicio))[0] ?? null;
}

// Data da live: o início da transmissão (ou o horário agendado, se ainda não aconteceu). A data de
// publicação não serve: numa live agendada é o dia em que ela foi agendada, e numa live que já passou
// pode cair no dia seguinte (quando o vídeo termina de processar).
// Em live que já passou, a página traz o dia em texto: "Transmitido ao vivo em 1 de out. de 2026"
function aoVivoEm(p) {
  const m = p.match(/Transmitido ao vivo em (\d{1,2}) de ([a-zç]{3})\.? de (\d{4})/i);
  const mes = m && meses.findIndex((n) => n.slice(0, 3) === m[2].toLowerCase()) + 1;
  if (mes) return `${m[3]}-${String(mes).padStart(2, '0')}-${m[1].padStart(2, '0')}T12:00:00-03:00`;
  // Nos primeiros dias depois da live o YouTube troca a data por um texto relativo: "Transmissão ao vivo realizada
  // há 22 horas" (visto no Ep 11, 27/11). Conta para trás a partir de agora: a precisão de horas basta para achar o dia.
  const r = p.match(/Transmiss[ãa]o ao vivo realizada h[áa] (\d+) (minutos?|horas?|dias?)/i);
  if (!r) return null;
  const unidade = { m: 60e3, h: 3600e3, d: 86400e3 }[r[2][0].toLowerCase()];
  return new Date(Date.now() - Number(r[1]) * unidade).toISOString();
}

// Link do guia em PDF: o pós-live coloca na descrição do vídeo. Vale o link na linha que fala do guia
// (ou na seguinte); sem isso, o primeiro link do Google Drive. Sem link, o cartão fica sem o botão.
function descricao(p) {
  const textos = [
    p.match(/"shortDescription":"((?:[^"\\]|\\.)*)"/)?.[1],
    p.match(/"attributedDescription":\{"content":"((?:[^"\\]|\\.)*)"/)?.[1],
    p.match(/"attributedDescriptionBodyText":\{"content":"((?:[^"\\]|\\.)*)"/)?.[1],
  ].filter(Boolean).map((b) => { try { return JSON.parse(`"${b}"`); } catch { return ''; } });
  return textos.sort((a, b) => b.length - a.length)[0] ?? '';
}

function guiaNaDescricao(p) {
  const texto = descricao(p);
  if (!texto) return null;
  const linhas = texto.split('\n');
  const url = (l) => l?.match(/https?:\/\/\S+/)?.[0];
  for (let i = 0; i < linhas.length; i++) {
    if (/guia/i.test(linhas[i])) {
      const achado = url(linhas[i]) || url(linhas[i + 1]);
      if (achado) return achado;
    }
  }
  return texto.match(/https?:\/\/(?:drive|docs)\.google\.com\/\S+/)?.[0] ?? null;
}

// O YouTube encurta links longos no texto da descrição ("https://drive.google.com/file/d/1pwrZ...").
// O endereço inteiro está no próprio link (youtube.com/redirect?...&q=ENDEREÇO): pega o que começa igual.
function linkCompleto(p, curto) {
  if (!curto || !/(\.\.\.|…)$/.test(curto)) return curto;
  const inicio = curto.replace(/(\.\.\.|…)$/, '');
  const alvos = [...p.matchAll(/[?&\\u0026]q=(https?%3A[^&"\\]+)/g)].map((m) => { try { return decodeURIComponent(m[1]); } catch { return ''; } });
  const diretos = [...p.matchAll(/"url":"(https?:\/\/(?:drive|docs)\.google\.com\/[^"]+)"/g)].map((m) => m[1].replace(/\\u0026/g, '&'));
  return [...alvos, ...diretos].find((u) => u.startsWith(inicio)) ?? null;
}

// Miniatura: baixada em toda execução, porque o YouTube troca a imagem (a da live agendada muda depois que
// ela vai ao ar). O nome do arquivo leva um pedaço da impressão digital da imagem: imagem nova, nome novo,
// e o navegador não fica preso à antiga guardada em cache.
async function miniatura(videoId) {
  for (const nome of ['hqdefault.jpg', 'mqdefault.jpg']) {
    const r = await fetch(`https://i.ytimg.com/vi/${videoId}/${nome}`, { headers: { 'cache-control': 'no-cache' } });
    if (!r.ok) continue;
    const bytes = Buffer.from(await r.arrayBuffer());
    const arquivo = `${videoId}-${createHash('sha1').update(bytes).digest('hex').slice(0, 8)}.jpg`;
    await mkdir(pastaMini, { recursive: true });
    try { await access(path.join(pastaMini, arquivo)); } catch { await writeFile(path.join(pastaMini, arquivo), bytes); }
    return `/img/lives/${arquivo}`;
  }
  throw new Error(`Miniatura de ${videoId} não encontrada`);
}

// Resumo automático para a página dos guias. É só uma proteção: o resumo de verdade a sessão do site escreve
// no campo "resumo" de data/episodios.json, que prevalece, lendo a descrição inteira (CLAUDE.md, "Resumo de cada live").
// Lê o texto inteiro do episódio na descrição (tudo antes dos capítulos e do bloco fixo), não só o topo: numa live
// com mensagem espiritual a descrição abre com uma dor, um problema ou a saída que a live mostra, a linha da mensagem
// vem logo depois, e a leitura depois dela. Ficam de fora as linhas com link e o rótulo de um link ("Guia:"), o minuto
// do vídeo (a frase que só diz o minuto, "A mensagem começa em 06:33", sai; numa frase que diz mais, como "uma meditação
// guiada, que começa em 38:17", sai só o trecho do minuto), o aviso do vídeo só da mensagem e o parágrafo do depoimento
// ("como foi", "fez sentido"), que fora do YouTube não fazem sentido.
// Para caber (até 460 caracteres, frases inteiras, sem reticências) pega a primeira frase de cada parágrafo, depois a
// segunda de cada um, e assim por diante, e devolve na ordem do texto: assim a mensagem e a leitura aparecem as duas.
function frasesDe(paragrafo) {
  const frases = [];
  let atual = '', aspas = 0;
  for (const pedaco of paragrafo.split(/(\s+)/)) {
    atual += pedaco;
    if (!pedaco.trim()) continue;
    aspas += (pedaco.match(/["“”]/g) || []).length;
    // Não corta dentro de uma fala entre aspas ("E aí, como foi? Fez sentido?")
    if (/[.?!]["”]?$/.test(pedaco) && aspas % 2 === 0) { frases.push(atual.trim()); atual = ''; }
  }
  if (atual.trim()) frases.push(atual.trim());
  return frases;
}

// Tira o trecho com o minuto do vídeo ("..., que começa em 38:17"). Se a frase só dizia o minuto (sobram até 3
// palavras, como "A mensagem"), devolve vazio para ela sair do resumo.
function semMinuto(frase) {
  if (!/\b\d{1,2}:\d{2}\b/.test(frase)) return frase;
  const resto = frase.replace(/[,;]?\s*(?:(?:que|e)\s+)?(?:começa|começando|inicia|a partir d[eo]s?|aos?|no minuto)?\s*(?:em\s+)?\b\d{1,2}:\d{2}(?::\d{2})?\b/g, '').replace(/[\s,;]+([.?!]["”]?)$/, '$1').trim();
  const palavras = resto.replace(/[.?!"”]/g, '').split(/\s+/).filter(Boolean);
  if (palavras.length <= 3 || /\b\d{1,2}:\d{2}\b/.test(resto)) return '';
  return /[.?!]["”]?$/.test(resto) ? resto : `${resto}.`;
}

function resumoDaDescricao(texto = '') {
  const paragrafos = [];
  for (const linha of texto.split('\n')) {
    if (/^\s*(\d{1,2}:\d{2}|#|CAP[IÍ]TULOS|─)/i.test(linha)) break;
    if (/https?:\/\//.test(linha) || (/:\s*$/.test(linha) && linha.trim().length < 60)) continue;
    if (linha.trim()) paragrafos.push(linha.trim());
  }
  const blocos = paragrafos
    .filter((p) => !/como (é que )?foi|fez (algum )?sentido|o que disso/i.test(p))
    .map((p) => frasesDe(p).map(semMinuto).filter((f) => f && !/•|\.\.\.$|…$|vídeo só dela/i.test(f)))
    .filter((b) => b.length);
  const escolhidas = new Set();
  let total = 0;
  for (let r = 0, cabe = true; cabe && blocos.some((b) => b.length > r); r++) {
    for (let b = 0; b < blocos.length && cabe; b++) {
      const f = blocos[b][r];
      if (!f) continue;
      if (total && total + 1 + f.length > 460) { cabe = false; break; }
      escolhidas.add(`${b}.${r}`);
      total += (total ? 1 : 0) + f.length;
    }
  }
  return blocos.flatMap((b, i) => b.filter((_, r) => escolhidas.has(`${i}.${r}`))).join(' ');
}

// Miniatura da página dos guias, em WebP (mais leve), guardada em src/img/guias com o mesmo esquema de nome.
async function miniaturaGuia(videoId) {
  for (const url of [`https://i.ytimg.com/vi_webp/${videoId}/hqdefault.webp`, `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`]) {
    const r = await fetch(url, { headers: { 'cache-control': 'no-cache' } });
    if (!r.ok) continue;
    const bytes = Buffer.from(await r.arrayBuffer());
    const ext = url.endsWith('.webp') ? 'webp' : 'jpg';
    const arquivo = `${videoId}-${createHash('sha1').update(bytes).digest('hex').slice(0, 8)}.${ext}`;
    await mkdir(pastaGuias, { recursive: true });
    try { await access(path.join(pastaGuias, arquivo)); } catch { await writeFile(path.join(pastaGuias, arquivo), bytes); }
    return `/img/guias/${arquivo}`;
  }
  return '';
}

const lidas = new Map();
async function dataDaLiveUmaVez(videoId) {
  if (!lidas.has(videoId)) lidas.set(videoId, await dataDaLive(videoId));
  return lidas.get(videoId);
}

async function dataDaLive(videoId) {
  // Live que acabou de terminar: a página pode vir sem a data, mas com a descrição e o guia. Não perder o guia.
  let parcial = null;
  for (let tentativa = 1; tentativa <= 3; tentativa++) {
    const r = await fetch(`https://www.youtube.com/watch?v=${videoId}&hl=pt-BR&bpctr=9999999999&has_verified=1`, { headers: cabecalhos });
    const p = await r.text();
    const inicio = p.match(/"liveBroadcastDetails":\{[^}]*?"startTimestamp":"([^"]+)"/)?.[1]
      || p.match(/"scheduledStartTime":"(\d+)"/)?.[1]?.replace(/^\d+$/, (t) => new Date(t * 1000).toISOString());
    const quando = inicio
      || aoVivoEm(p)
      || p.match(/"(?:publishDate|uploadDate)":"([^"]+)"/)?.[1]
      || p.match(/itemprop="(?:startDate|datePublished|uploadDate)" content="([^"]+)"/)?.[1];
    const guia = linkCompleto(p, guiaNaDescricao(p));
    if (!guia) {
      const desc = descricao(p);
      console.log(`Sem guia em ${videoId}. Descrição com ${desc.length} caracteres; links: ${(desc.match(/https?:\S+/g) || []).join(' ') || 'nenhum'}; menciona guia: ${/guia/i.test(desc)}`);
      if (desc) console.log(`  Descrição inteira de ${videoId}: ${JSON.stringify(desc)}`);
      if (!desc) for (const chave of ['Description', 'description"']) { const i = p.indexOf(chave); if (i >= 0) console.log(`  ${chave}: ${p.slice(Math.max(0, i - 60), i + 160).replace(/\s+/g, ' ')}`); }
    }
    if (quando) return { quando, inicio, guia, descricao: descricao(p) };
    if (guia) parcial = { quando: null, inicio: null, guia, descricao: descricao(p) };
    console.log(`Sem data na página de ${videoId} (tentativa ${tentativa}, resposta ${r.status}, ${p.length} caracteres, título: ${p.match(/<title>([^<]*)/)?.[1] ?? '?'}).`);
    for (const chave of ['startTimestamp', 'publishDate', 'uploadDate', 'dateText']) {
      const i = p.indexOf(chave);
      if (i >= 0) console.log(`  ${chave}: ${p.slice(Math.max(0, i - 40), i + 120).replace(/\s+/g, ' ')}`);
    }
    await new Promise((ok) => setTimeout(ok, 3000));
  }
  return parcial;
}

// Ordem: a da playlist (o Filipe a mantém com a live mais nova primeiro). A data que o YouTube informa
// pode ser a de publicação do vídeo editado, e não a da live, então não serve para ordenar.
const atuais = JSON.parse(await readFile(arqLives, 'utf8'));
const entradas = (await peloFeed()) ?? (await pelaPagina());
// Os cards mostram só lives que já aconteceram: a que ainda vai acontecer não ganha card, mesmo depois de entrar
// na playlist (decisão do Filipe, unificação do Ep 10: "melhor deixar conteúdo real que a pessoa pode ver agora").
// Na hora dela, quem avisa é a faixa "Ao vivo agora" (data/live-agendada.json, abaixo).
const novas = [];
for (const e of entradas) {
  if (novas.length === 3) break;
  const { quando, inicio, guia } = (await dataDaLiveUmaVez(e.videoId)) ?? {};
  if (inicio && new Date(inicio) > new Date()) { console.log(`Ainda não aconteceu, sem card: ${e.titulo}`); continue; }
  const antes = atuais.find((l) => l.videoId === e.videoId);
  // Se o YouTube não entregar a data agora, fica a que já estava no site. Live nova sem data fica sem card nesta
  // execução (pode ser a live agendada, que não tem card nem antes); a ação não para por isso.
  if (!quando && !antes) { console.log(`Sem data da live ${e.videoId} (${e.titulo}): fica sem card por agora.`); continue; }
  novas.push({
    videoId: e.videoId,
    titulo: e.titulo,
    data: quando ? diaSP(quando) : antes.data,
    dataExtenso: quando ? extenso(quando) : antes.dataExtenso,
    miniatura: await miniatura(e.videoId),
    ...(guia ? { guia } : !quando && antes?.guia ? { guia: antes.guia } : {}),
  });
}
console.log(`Encontradas ${entradas.length} lives; as três mais novas:\n` + novas.map((l) => `- ${l.dataExtenso}: ${l.titulo}${l.guia ? `\n  guia: ${l.guia}` : ''}`).join('\n'));

// Arquivo de todos os episódios (página /ao-vivo/guias). Os campos que vêm do YouTube são atualizados a cada
// execução; os que o Filipe preenche à mão (resumo, carrossel, carrosselAlt, categorias) são mantidos.
// Episódio que sai da playlist continua no arquivo.
let episodios = [];
try { episodios = JSON.parse(await readFile(arqEpisodios, 'utf8')); } catch { /* primeira vez */ }
const episodiosAntes = JSON.stringify(episodios);
for (const e of entradas) {
  const info = await dataDaLiveUmaVez(e.videoId);
  const antes = episodios.find((x) => x.videoId === e.videoId);
  // Live recém-terminada costuma vir sem data do YouTube: vale a da lista das lives para criar o episódio
  if (!info?.quando && !antes && !novas.some((l) => l.videoId === e.videoId)) continue;
  if (info?.inicio && new Date(info.inicio) > new Date()) continue; // ainda não aconteceu
  const ep = antes ?? { videoId: e.videoId, resumo: '', carrossel: '', carrosselAlt: '', categorias: [] };
  ep.titulo = e.titulo;
  if (info?.quando) { ep.data = diaSP(info.quando); ep.dataExtenso = extenso(info.quando); }
  // Sem data do YouTube nesta execução: fica a que a lista das lives já tem (live recém-terminada, por ex.)
  const naLista = novas.find((l) => l.videoId === e.videoId);
  if (!ep.data && naLista) { ep.data = naLista.data; ep.dataExtenso = naLista.dataExtenso; }
  if (info?.guia) ep.guia = info.guia;
  if (info?.descricao) ep.resumoYoutube = resumoDaDescricao(info.descricao);
  if (ep.guia) ep.miniatura = (await miniaturaGuia(e.videoId)) || ep.miniatura || '';
  if (!antes) episodios.push(ep);
}
episodios.sort((a, b) => (b.data || '').localeCompare(a.data || ''));
const mudouEpisodios = JSON.stringify(episodios) !== episodiosAntes;
if (mudouEpisodios) {
  await writeFile(arqEpisodios, JSON.stringify(episodios, null, 2) + '\n');
  const usadas = new Set(episodios.map((x) => x.miniatura && path.basename(x.miniatura)).filter(Boolean));
  try { for (const f of await readdir(pastaGuias)) if (/\.(webp|jpg)$/.test(f) && !usadas.has(f)) await rm(path.join(pastaGuias, f)); } catch { /* sem pasta */ }
  console.log(`Guias: ${episodios.filter((x) => x.guia).length} episódios com guia (data/episodios.json atualizado).`);
}

// A live da semana para a faixa "Ao vivo agora". Se o YouTube falhar, fica o que já estava (a faixa não some à toa).
// Lida na segunda (para ver se mudou algo na semana) e no dia da live que está no arquivo, seja qual for o dia da
// semana (às 8h e às 17h, a tempo de pegar uma mudança antes da live): "no dia da live e mais um outro dia da semana
// já tá bom" (Filipe, 24/11). O dia vem do arquivo, nunca fixo: as lives de 22/12 e 29/12/2026 são na terça.
// Nos outros dias a ação roda só pelas lives e pelos guias. Lê sempre quando rodada à mão, quando não há arquivo e
// quando a última leitura não achou live agendada (aí não há dia da live para esperar), e no dia depois da live do
// arquivo (ela já terminou): assim a seguinte entra logo, e o aviso de live fora do dia de sempre aparece com a
// semana inteira de antecedência, não só na segunda.
const arqAgendada = path.join(raiz, 'data/live-agendada.json');
const diaDaSemana = new Date().toLocaleDateString('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short' });
let agendadaAntes = null;
try { agendadaAntes = JSON.parse(await readFile(arqAgendada, 'utf8')); } catch { /* sem arquivo ou ilegível: lê */ }
const diaDaLive = agendadaAntes?.inicio ? diaSP(agendadaAntes.inicio) : null;
const jaPassou = diaDaLive && Date.parse(agendadaAntes.inicio) + 90 * 60e3 < Date.now();
const lerAgendada = process.env.GITHUB_EVENT_NAME === 'workflow_dispatch' || !diaDaLive || jaPassou || diaDaSemana === 'Mon' || diaSP(Date.now()) === diaDaLive;
if (!lerAgendada) {
  console.log(`Hora da live não lida hoje (${diaSP(Date.now())}): só na segunda e no dia da live (${diaDaLive}).`);
} else try {
  const ag = await liveAgendada();
  const texto = JSON.stringify(ag ?? {}, null, 2) + '\n';
  let antesAg = '';
  try { antesAg = await readFile(arqAgendada, 'utf8'); } catch { /* primeira vez */ }
  if (texto !== antesAg) await writeFile(arqAgendada, texto);
  console.log(ag ? `Live agendada: ${ag.titulo}, início ${ag.inicio}` : 'Nenhuma live agendada no canal.');
} catch (erro) {
  console.log(`Não consegui ler a live agendada (fica a que já estava): ${erro.message}`);
}

if (JSON.stringify(atuais) === JSON.stringify(novas)) {
  console.log(mudouEpisodios ? 'Lives iguais; só o arquivo dos guias mudou.' : 'Nada mudou (lives, datas, guias e miniaturas iguais).');
  process.exit(0);
}

// Apaga miniaturas que saíram da lista ou foram trocadas por uma imagem nova
const manter = new Set(novas.map((l) => path.basename(l.miniatura)));
for (const f of await readdir(pastaMini)) if (f.endsWith('.jpg') && !manter.has(f)) await rm(path.join(pastaMini, f));

await writeFile(arqLives, JSON.stringify(novas, null, 2) + '\n');
console.log('Lives atualizadas.');
