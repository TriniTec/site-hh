// Página Início (versão 2.0). Junta tudo: o gancho que une as dores, as três portas (cada uma com a sua dor, sem
// produto e sem valor), a confiança (quem conduz, a leitura ao vivo com os guias das três últimas lives, o que as
// pessoas dizem) e o convite para o WhatsApp (00-documentacao/site/principal.md, "As páginas").
// O gancho ainda está em definição (00-documentacao/a-definir.md): o título é a proposta a partir do ponto de partida.
// Da versão 1 ficam, sem mudança de texto: "Oi, meu nome é Filipe", "Veja uma leitura acontecendo", os depoimentos e a
// chamada final. O resto da página inicial da versão 1 foi para a Transformação.
import { esc, botaoConversar, jsonldBase, breadcrumb, sol } from '../scripts/partes.mjs';
import { depoimento, cardLive, iconeEscopo } from '../scripts/blocos.mjs';

// As três portas: a frase em que a pessoa se reconhece, para que serve e para onde leva.
const portas = [
  ['relaxamento', 'Relaxamento', '/relaxamento', 'Estou sem energia pra nada. A cabeça não desliga.', 'Para se sentir melhor, relaxar e voltar para si.'],
  ['orientacao', 'Orientação', '/orientacao', 'Estou perdida. Não sei qual caminho seguir.', 'Para entender o que está acontecendo e para onde ir.'],
  ['transformacao', 'Transformação', '/transformacao', 'Sinto que minha vida está travada. Eu quero mudar.', 'Para mudar o que prende e voltar a escolher diferente.'],
];

export default function inicio({ cfg, L, depoimentos, lives, guias }) {
  const base = jsonldBase(cfg);
  const prontos = depoimentos.filter((d) => d.trecho && (d.prova === 'video' ? d.videoId : d.imagem));
  const videos = prontos.filter((d) => d.prova === 'video').map((d) => ({
    '@type': 'VideoObject', name: `Depoimento de ${d.nome}`, description: d.trecho,
    ...(d.imagem ? { thumbnailUrl: cfg.dominio + d.imagem } : {}), embedUrl: `https://www.youtube-nocookie.com/embed/${d.videoId}`,
    contentUrl: `https://www.youtube.com/watch?v=${d.videoId}`,
    ...(d.uploadDate ? { uploadDate: d.uploadDate } : {}), ...(d.transcricao ? { transcript: d.transcricao } : {}),
  }));
  const jsonld = { '@context': 'https://schema.org', '@graph': [base.website, base.servico, base.person, breadcrumb(cfg, [['Início', '/']]), ...videos] };

  const conteudo = `
  <section class="abertura">
    <div class="dentro abertura__grade">
      <div>
        <p class="olho surge">Harmonização Humana</p>
        <h1 class="surge" style="--atraso:.08s">Entender de onde vem o que você está <em>vivendo.</em><br>E qual caminho seguir.</h1>
        <p class="lead surge" style="--atraso:.16s">Às vezes é cansaço. Às vezes é não saber para onde ir. Às vezes é a vida que não sai do lugar. Cada momento pede um caminho.</p>
        <div class="acoes surge" style="--atraso:.24s">
          ${botaoConversar(L, { evento: 'quero-conversar-hero' })}
          <a class="seta" href="#portas">Por onde começar <span aria-hidden="true">↓</span></a>
        </div>
      </div>
      <div class="retrato surge" style="--atraso:.1s">
        <div class="retrato__halo"></div>
        ${sol({ id: 'h' })}
        <div class="retrato__foto">
          <img src="/img/filipe-rosto-800.webp" srcset="/img/filipe-rosto-480.webp 480w, /img/filipe-rosto-800.webp 800w"
               sizes="(min-width: 900px) 340px, 60vw" width="800" height="800" fetchpriority="high"
               alt="Filipe Morgado sorrindo, de camiseta amarela, numa parede clara iluminada pelo sol.">
        </div>
      </div>
    </div>
  </section>

  <section class="bloco portas-bloco" id="portas" aria-labelledby="portas-titulo">
    <div class="dentro">
      <p class="olho surge">Por onde começar</p>
      <h2 class="grande surge" id="portas-titulo">Qual destas frases<br>é a sua agora?</h2>
      <div class="portas">
        ${portas.map(([id, nome, href, frase, para], i) => `<a class="porta porta--${id} surge" href="${href}" style="--atraso:${i * 0.1}s" data-umami-event="porta-${id}">
          <span class="porta__frase">${esc(frase)}</span>
          <span class="porta__para">${esc(para)}</span>
          <span class="porta__nome">${iconeEscopo[id]}${esc(nome)} <span aria-hidden="true">→</span></span>
        </a>`).join('')}
      </div>
      <p class="portas__fecho surge">Não sabe qual é a sua? ${botaoConversar(L, { texto: 'Vamos conversar', evento: 'quero-conversar-portas', classe: 'botao--pequeno' })}</p>
    </div>
  </section>

  <section class="bloco bloco--areia" aria-labelledby="filipe">
    <div class="dentro par par--foto-esq">
      <div class="surge">
        <p class="olho">Quem conduz</p>
        <h2 class="oi" id="filipe">Oi, meu nome é Filipe.</h2>
        <p class="lead">Escuto antes de interferir. Percebo antes de interpretar. O que aparece na leitura eu digo de forma simples, com calma, sem promessa e sem espetáculo.</p>
        <p class="filipe__marca">Sou um Humano do Silêncio, aquele que restaura a Harmonia.</p>
        <a class="seta" href="/sobre">Conhecer minha história <span aria-hidden="true">→</span></a>
      </div>
      <div class="filipe__foto surge" style="--atraso:.1s">
        <img src="/img/filipe-sentado-sorrindo-640.webp" srcset="/img/filipe-sentado-sorrindo-640.webp 640w, /img/filipe-sentado-sorrindo-1000.webp 1000w"
             sizes="(min-width: 900px) 480px, 100vw" width="640" height="800" loading="lazy"
             alt="Filipe Morgado sentado, sorrindo, de camiseta amarela, numa sala clara com luz natural.">
        <span class="filipe__selo"><img src="/img/hh-logo-96.webp" width="32" height="32" alt="">Filipe Morgado</span>
      </div>
    </div>
  </section>

  <section class="bloco ao-vivo" data-tema="indigo" aria-labelledby="vivo">
    <div class="dentro">
      <div class="par">
        <div class="surge">
          <p class="selo-vivo"><i></i>Ao vivo no YouTube · quintas, 19h</p>
          <h2 class="grande" id="vivo">Veja uma leitura <span class="ouro">acontecendo.</span></h2>
        </div>
        <div class="surge" style="--atraso:.1s">
          <p class="lead">Toda quinta, às 19h, eu faço leituras ao vivo no YouTube. É aberto, de graça, sem compromisso e sem precisar entender nada antes. Quer receber uma? É só escrever no chat.</p>
          <p style="margin-top:32px"><a class="botao botao--claro botao--yt" href="${esc(lives.length ? L.playlist : cfg.youtube)}" target="_blank" rel="noopener"><svg class="yt" viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="20" rx="5" fill="#FF0000"/><path d="M11.2 5.6v8.8l7.4-4.4z" fill="#fff"/></svg>Assistir no YouTube</a></p>
        </div>
      </div>
      ${lives.length ? `<div class="lives__topo surge"><h3>Episódios recentes</h3><a class="seta seta--clara" href="${esc(L.playlist)}" target="_blank" rel="noopener">Ver todos no canal <span aria-hidden="true">→</span></a></div>
      <div class="lives">${lives.slice(0, 3).map((l, i) => cardLive(l, guias, i)).join('')}</div>` : ''}
    </div>
  </section>

  <section class="bloco" aria-labelledby="dizem">
    <div class="dentro">
      <div class="par" style="align-items:end">
        <div>
          <p class="olho surge">Quem já viveu</p>
          <h2 class="grande surge" id="dizem">O que as pessoas dizem</h2>
        </div>
        <p class="lead surge" style="--atraso:.1s">O que mais aparece nas palavras de quem passou pela leitura não é espetáculo. É <span class="forte">clareza, precisão, acolhimento e direção.</span></p>
      </div>
      <div class="depos">${depoimentos.map(depoimento).join('')}</div>
    </div>
  </section>

  <section class="final" aria-labelledby="final">
    <div class="final__foto">
      <img src="/img/filipe-corpo-inteiro-640.webp" srcset="/img/filipe-corpo-inteiro-640.webp 640w, /img/filipe-corpo-inteiro-1200.webp 1200w"
           sizes="100vw" width="640" height="427" loading="lazy"
           alt="Filipe Morgado de pé, sorrindo, com as mãos nos bolsos, num ambiente claro e ensolarado.">
    </div>
    <div class="dentro final__texto">
      <div class="surge">
        <h2 id="final">Você não precisa saber por onde começar.</h2>
        <p class="lead">Sente que chegou a hora de olhar mais fundo para o que está acontecendo? Então vamos conversar.</p>
        ${botaoConversar(L, { evento: 'quero-conversar-final' })}
      </div>
    </div>
  </section>`;

  return {
    caminho: '/', arquivo: 'index.html', atual: 'inicio',
    titulo: 'Leitura energética, mensagem espiritual e meditação | Harmonização Humana',
    descricao: 'Entender de onde vem o que você está vivendo e qual caminho seguir. Meditação, mensagens espirituais e leitura energética, com Filipe Morgado.',
    jsonld,
    preload: ['<link rel="preload" as="image" href="/img/filipe-rosto-800.webp" imagesrcset="/img/filipe-rosto-480.webp 480w, /img/filipe-rosto-800.webp 800w" imagesizes="(min-width: 900px) 340px, 60vw" fetchpriority="high">'],
    conteudo,
  };
}
