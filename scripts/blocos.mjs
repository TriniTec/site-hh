// Blocos das páginas de escopo (Relaxamento, Orientação, Transformação) e das portas da página inicial.
// A ordem de cada página de escopo (00-documentacao/site/principal.md, "As páginas"): primeiro a pessoa se
// reconhece na dor; depois as soluções, do mais simples ao mais fundo; depois a próxima live e a playlist da página;
// por fim, a ligação com o escopo seguinte e o convite para conversar.
import { esc, botaoConversar, sol, youtubeIcone, quandoLive } from './partes.mjs';

// Ícones em traço, um por escopo (portas da página inicial e topo das páginas de escopo).
export const iconeEscopo = {
  relaxamento: '<svg class="escopo__icone" viewBox="0 0 48 48" aria-hidden="true"><path d="M8 18c4-4 8-4 12 0s8 4 12 0 8-4 8-4M8 26c4-4 8-4 12 0s8 4 12 0 8-4 8-4M8 34c4-4 8-4 12 0s8 4 12 0 8-4 8-4"/></svg>',
  orientacao: '<svg class="escopo__icone" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="16"/><path d="M30 18l-4 10-8 2 4-10z"/></svg>',
  transformacao: '<svg class="escopo__icone" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="7"/><path d="M24 7v6M24 35v6M7 24h6M35 24h6M12 12l4 4M32 32l4 4M36 12l-4 4M16 32l-4 4"/></svg>',
};

const ytPlay = '<svg class="yt" viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="20" rx="5" fill="#FF0000"/><path d="M11.2 5.6v8.8l7.4-4.4z" fill="#fff"/></svg>';

// Abertura de uma página de escopo: o nome do escopo e a dor, com o sol da marca ao fundo.
export function entradaEscopo({ escopo, icone, titulo, lead, L, evento }) {
  return `
  <section class="entrada entrada--escopo">
    <div class="entrada__sol" aria-hidden="true">${sol({ id: 'e' })}</div>
    <div class="dentro">
      <p class="olho surge">${iconeEscopo[icone] || ''}${esc(escopo)}</p>
      <h1 class="surge" style="--atraso:.08s">${titulo}</h1>
      <p class="lead surge" style="--atraso:.16s">${lead}</p>
      <div class="acoes surge" style="--atraso:.24s">
        ${botaoConversar(L, { evento })}
        <a class="seta" href="#caminhos">Por onde começar <span aria-hidden="true">↓</span></a>
      </div>
    </div>
  </section>`;
}

// A dor bem trabalhada: um parágrafo que descreve o momento e as frases em que a pessoa se reconhece.
export function espelho({ id, titulo = 'Alguma dessas frases<br>já passou pela sua cabeça?', lead, frases, fecho }) {
  const atraso = (i) => (i % 3 ? ` style="--atraso:${(i % 3) * 0.08}s"` : '');
  return `
  <section class="bloco bloco--areia" aria-labelledby="${id}">
    <div class="dentro">
      <p class="olho surge">Talvez seja você</p>
      <h2 class="grande surge" id="${id}">${titulo}</h2>
      ${lead ? `<p class="lead espelho__lead surge">${lead}</p>` : ''}
      <ul class="espelho">
        ${frases.map((f, i) => `<li class="surge"${atraso(i)}>${esc(f)}</li>`).join('\n        ')}
      </ul>
      <p class="espelho__fecho surge">${fecho}</p>
    </div>
  </section>`;
}

// Um cartão de produto. Cada produto tem o seu botão, com a mensagem pronta dele no WhatsApp.
export function cartao(p, i = 0) {
  const atraso = i ? ` style="--atraso:${i * 0.1}s"` : '';
  const botao = p.youtube
    ? `<a class="botao botao--claro botao--yt" href="${esc(p.youtube)}" target="_blank" rel="noopener" data-umami-event="${esc(p.evento)}">${ytPlay}${esc(p.botao)}</a>`
    : botaoConversar(p.L, { texto: p.botao, href: p.href, evento: p.evento });
  return `
        <article class="formato${p.destaque ? ' formato--destaque' : ''} surge" id="${esc(p.id)}"${atraso}>
          ${p.recomendada ? '<span class="formato__recomendada">Recomendada</span>' : ''}
          <p class="formato__tag">${esc(p.tag)}</p>
          <h3>${esc(p.nome)}</h3>
          <p class="formato__para">${esc(p.para)}</p>
          ${(p.textos || []).map((t) => `<p>${t}</p>`).join('\n          ')}
          ${p.lista ? `<ul class="formato__lista">${p.lista.map((t) => `<li>${t}</li>`).join('')}</ul>` : ''}
          ${p.extra || ''}
          ${p.prazo ? `<p class="formato__prazo">${esc(p.prazo)}</p>` : ''}
          <p class="empurra">${botao}</p>
        </article>`;
}

export function caminhos({ id = 'caminhos', olho = 'Por onde começar', titulo, lead, itens, nota = '', classe = '' }) {
  return `
  <section class="bloco ${classe}" id="${id}" aria-labelledby="${id}-titulo">
    <div class="dentro">
      <p class="olho surge">${esc(olho)}</p>
      <h2 class="grande surge" id="${id}-titulo">${titulo}</h2>
      ${lead ? `<p class="lead caminhos__lead surge">${lead}</p>` : ''}
      <div class="formatos">${itens.map(cartao).join('')}
      </div>
      ${nota ? `<p class="caminhos__nota surge">${nota}</p>` : ''}
    </div>
  </section>`;
}

// A próxima live e, embaixo, a playlist da página (a ideia do Filipe, 10/12/2026). A data vem de
// data/live-agendada.json, que a ação "Atualizar lives" lê do canal. Depois que a live termina (90 minutos depois do
// início), o site.js troca a data pelo texto de sempre, até a ação trazer a seguinte. Sem live agendada, vai o texto
// de sempre. O histórico das lives fica no canal: aqui, só o link para a playlist delas.
export function proximaLive({ cfg, L, aoVivo, playlist }) {
  const temLive = aoVivo?.inicio && aoVivo.videoId && Date.parse(aoVivo.inicio) + 90 * 60e3 > Date.now();
  // O texto de sempre é o do bloco "Veja uma leitura acontecendo" da página inicial (revisado pelo Filipe).
  const sempre = 'Toda quinta, às 19h, eu faço leituras ao vivo no YouTube. É aberto, de graça, sem compromisso e sem precisar entender nada antes. Quer receber uma? É só escrever no chat.';
  const linkLive = temLive ? `https://www.youtube.com/watch?v=${esc(aoVivo.videoId)}` : esc(cfg.youtube);
  const quando = temLive ? quandoLive(aoVivo.inicio) : '';
  const blocoPlaylist = playlist.url
    ? `<a class="playlist surge" href="${esc(playlist.url)}" target="_blank" rel="noopener" data-umami-event="${esc(playlist.evento)}">
          <span class="playlist__capa" aria-hidden="true">${ytPlay}</span>
          <span class="playlist__texto"><span class="playlist__olho">Playlist no YouTube</span><b>${esc(playlist.nome)}</b><span>${esc(playlist.texto)}</span></span>
          <span class="playlist__ir">Ver a playlist <span aria-hidden="true">→</span></span>
        </a>`
    : `<figure class="imagem-reservada imagem-reservada--playlist surge"><span>Lugar da playlist "${esc(playlist.nome)}", que ainda vai ser criada no canal</span></figure>`;
  return `
  <section class="bloco ao-vivo" data-tema="indigo" aria-labelledby="proxima-live">
    <div class="dentro">
      <div class="par">
        <div class="surge">
          <p class="selo-vivo"><i></i>Ao vivo no YouTube · quintas, 19h</p>
          <h2 class="grande" id="proxima-live">A próxima <span class="ouro">live.</span></h2>
        </div>
        <div class="surge" style="--atraso:.1s">
          ${temLive ? `<p class="lead live-proxima" data-live-proxima="${esc(aoVivo.inicio)}"><b class="live-proxima__quando">${esc(quando.charAt(0).toUpperCase() + quando.slice(1))}.</b> Leitura energética ao vivo, aberta e de graça. Quer receber uma leitura? É só escrever no chat.</p>` : ''}
          <p class="lead" data-live-sempre${temLive ? ' hidden' : ''}>${sempre}</p>
          <p class="ao-vivo__acoes">
            <a class="botao botao--claro botao--yt" href="${linkLive}" target="_blank" rel="noopener" data-live-link data-umami-event="proxima-live">${ytPlay}<span data-live-rotulo>${temLive ? 'Ativar lembrete no YouTube' : 'Ir para o canal'}</span></a>
            <a class="seta seta--clara" href="${esc(L.playlist)}" target="_blank" rel="noopener" data-umami-event="lives-historico">Ver todas as lives <span aria-hidden="true">→</span></a>
          </p>
        </div>
      </div>
      ${blocoPlaylist}
    </div>
  </section>`;
}

// A ligação com o escopo seguinte (a esteira dentro do site).
export function ligacao({ id, olho, titulo, textos, href, rotulo, icone }) {
  return `
  <section class="bloco ligacao" aria-labelledby="${id}">
    <div class="dentro par">
      <div class="surge">
        <p class="olho">${iconeEscopo[icone] || ''}${esc(olho)}</p>
        <h2 class="medio" id="${id}">${titulo}</h2>
      </div>
      <div class="surge" style="--atraso:.1s">
        ${textos.map((t) => `<p class="lead">${t}</p>`).join('\n        ')}
        <p class="ligacao__ir"><a class="seta" href="${href}">${esc(rotulo)} <span aria-hidden="true">→</span></a></p>
      </div>
    </div>
  </section>`;
}

// O fim de cada página de escopo: Quero conversar. O texto é o do cartão "Vamos conversar" da página inicial da
// versão 1 (revisado pelo Filipe).
export function vamosConversar({ L, evento }) {
  return `
  <section class="bloco bloco--areia" aria-labelledby="conversar">
    <div class="dentro par">
      <div class="surge">
        <p class="olho">Na dúvida</p>
        <h2 class="grande" id="conversar">Vamos conversar</h2>
      </div>
      <div class="surge" style="--atraso:.1s">
        <p class="lead">Você me conta, do seu jeito, o que trouxe você até aqui. Vemos junto qual formato faz sentido para você agora.</p>
        <p style="margin-top:32px">${botaoConversar(L, { evento })}</p>
      </div>
    </div>
  </section>`;
}

// Depoimentos e cards das lives: vieram da página inicial da versão 1, sem mudança.
// Play no estilo do YouTube: a pessoa reconhece na hora que é um vídeo.
const play = `<span class="depo__play" aria-hidden="true"><svg viewBox="0 0 68 48"><path d="M66.5 7.7c-.8-2.9-3-5.2-5.9-6C55.3.3 34 .3 34 .3s-21.3 0-26.6 1.4c-2.9.8-5.1 3.1-5.9 6C.1 13 .1 24 .1 24s0 11 1.4 16.3c.8 2.9 3 5.1 5.9 5.9C12.7 47.7 34 47.7 34 47.7s21.3 0 26.6-1.5c2.9-.8 5.1-3 5.9-5.9C67.9 35 67.9 24 67.9 24s0-11-1.4-16.3z" fill="#FF0000"/><path d="M45 24 27 14v20z" fill="#fff"/></svg></span>`;

export function depoimento(d, i) {
  // Palavras das próprias pessoas, sem reescrever. O trecho em destaque sai da transcrição (data/depoimentos.json).
  const pronto = d.trecho && (d.prova === 'video' ? d.videoId : d.imagem);
  const trecho = d.trecho
    ? `<blockquote>${esc(d.trecho)}</blockquote>`
    : `<div class="depo__reservado" aria-hidden="true"><i></i><i></i><i></i></div>`;
  let prova;
  if (d.prova === 'video') {
    prova = d.videoId
      ? `<button class="depo__prova depo__prova--short" type="button" data-video="${esc(d.videoId)}" aria-label="Assistir ao depoimento de ${esc(d.nome)}" data-umami-event="depoimento-play">${d.imagem ? `<img src="${esc(d.miniatura || d.imagem)}" ${d.miniatura ? `srcset="${esc(d.miniatura)} 480w, ${esc(d.imagem)} 720w" sizes="(min-width: 900px) 340px, 90vw"` : ''} alt="" loading="lazy" width="480" height="853">` : ''}${play}</button>`
      : `<div class="depo__prova depo__prova--vazia">${play}<span>Depoimento em vídeo</span></div>`;
  } else {
    prova = d.imagem
      ? `<a class="depo__prova depo__prova--print" href="${esc(d.imagem)}" data-ampliar="ampliado-${i}" aria-label="Ampliar o print da mensagem de ${esc(d.nome)}"><img src="${esc(d.miniatura || d.imagem)}" alt="${esc(d.alt || 'Print da mensagem de ' + d.nome)}" loading="lazy" width="640" height="650"><span class="depo__selo">Toque para ampliar</span></a>`
      : `<div class="depo__prova depo__prova--vazia"><span>Print da conversa no WhatsApp</span></div>`;
  }
  const paragrafos = (d.transcricao || '').split(/\n\s*\n/).map((p) => `<p>${esc(p)}</p>`).join('');
  // Vídeo: transcrição abre no próprio cartão. Print: abre grande na página (diálogo), com a mensagem inteira ao lado.
  const transcricao = !d.transcricao ? ''
    : d.prova === 'video'
      ? `<details><summary>Ler a transcrição</summary>${paragrafos}</details>`
      : `<button class="depo__ler" type="button" data-ampliar="ampliado-${i}">Ler a mensagem inteira</button>
         <dialog class="ampliado" id="ampliado-${i}" aria-label="Depoimento de ${esc(d.nome)}">
           <div class="ampliado__caixa">
             <button class="ampliado__fechar" type="button" data-fechar aria-label="Fechar">×</button>
             <div class="ampliado__print"><img src="${esc(d.imagem)}" alt="${esc(d.alt || 'Print da mensagem de ' + d.nome)}" loading="lazy"></div>
             <div class="ampliado__texto"><h2>${esc(d.nome)}</h2>${paragrafos}</div>
           </div>
         </dialog>`;
  return `<figure class="depo surge${pronto ? '' : ' depo--reservado'}" style="--atraso:${i * 0.1}s">${prova}${trecho}<figcaption>${esc(d.nome)}</figcaption>${transcricao}</figure>`;
}

// Os cards são só de lives que já aconteceram (a ação "Atualizar lives" não traz a que ainda vai acontecer).
// No horário da live, quem avisa é a faixa "Ao vivo agora" do alto da página (scripts/partes.mjs).
export function cardLive(l, guias, i) {
  const guia = l.guia || guias[l.videoId];
  return `<article class="live surge" style="--atraso:${i * 0.1}s">
          <img src="${esc(l.miniatura)}" alt="" loading="lazy" width="320" height="180">
          <div class="live__corpo">
            <h3><a href="https://www.youtube.com/watch?v=${esc(l.videoId)}" target="_blank" rel="noopener">${esc(l.titulo)}</a></h3>
            <p>${esc(l.dataExtenso)}</p>
            ${guia ? `<a class="guia" href="${esc(guia)}" target="_blank" rel="noopener">Ver o guia da live</a>` : ''}
          </div>
        </article>`;
}
