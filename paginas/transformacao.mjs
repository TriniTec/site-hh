// Página Transformação (versão 2.0). O tratamento, em que a pessoa muda: é aqui que mora o "querer mudar".
// Da página inicial da versão 1 vêm, sem mudança de texto: a abertura (com o olho "Transformação" e outra foto),
// "Você não precisa saber a pergunta", "Como acontece", "Entender não basta", "Nada é escolhido antes", os
// depoimentos e a chamada final. Da página "A Jornada" vem "Como a Jornada se desenvolve".
// O bloco online tem três destaques (a Ativação de 7 Dias entra dentro do cartão da Ativação); o presencial vai sem
// destaque. A Leitura de 30 minutos não aparece (oferta só da conversa). Sem valores.
import { esc, botaoConversar, jsonldBase, breadcrumb, sol } from '../scripts/partes.mjs';
import { iconeEscopo, espelho, caminhos, proximaLive, depoimento } from '../scripts/blocos.mjs';

export default function transformacao({ cfg, L, depoimentos, aoVivo }) {
  const base = jsonldBase(cfg);
  const prontos = depoimentos.filter((d) => d.trecho && (d.prova === 'video' ? d.videoId : d.imagem));
  const videos = prontos.filter((d) => d.prova === 'video').map((d) => ({
    '@type': 'VideoObject', name: `Depoimento de ${d.nome}`, description: d.trecho,
    ...(d.imagem ? { thumbnailUrl: cfg.dominio + d.imagem } : {}), embedUrl: `https://www.youtube-nocookie.com/embed/${d.videoId}`,
    contentUrl: `https://www.youtube.com/watch?v=${d.videoId}`,
    ...(d.uploadDate ? { uploadDate: d.uploadDate } : {}), ...(d.transcricao ? { transcript: d.transcricao } : {}),
  }));
  const jsonld = { '@context': 'https://schema.org', '@graph': [base.servico, base.person, breadcrumb(cfg, [['Início', '/'], ['Transformação', '/transformacao']]), ...videos] };

  const conteudo = `
  <section class="abertura">
    <div class="dentro abertura__grade">
      <div>
        <p class="olho surge">${iconeEscopo.transformacao}Transformação</p>
        <h1 class="surge" style="--atraso:.08s">Você sabe que quer <em>mudar.</em><br>Mas sozinha ainda não conseguiu.</h1>
        <p class="lead surge" style="--atraso:.16s">Uma experiência de leitura e transformação para revelar o que precisa ser visto e trabalhar o que precisa mudar.</p>
        <div class="acoes surge" style="--atraso:.24s">
          ${botaoConversar(L, { evento: 'quero-conversar-transformacao-topo' })}
          <a class="seta" href="#como">Como funciona <span aria-hidden="true">→</span></a>
        </div>
      </div>
      <div class="retrato retrato--sorrindo surge" style="--atraso:.1s">
        <div class="retrato__halo"></div>
        ${sol({ id: 'h' })}
        <div class="retrato__foto">
          <img src="/img/filipe-retrato-sorrindo-640.webp" srcset="/img/filipe-retrato-sorrindo-640.webp 640w, /img/filipe-retrato-sorrindo-1200.webp 1200w"
               sizes="(min-width: 900px) 520px, 90vw" width="640" height="360" fetchpriority="high"
               alt="Filipe Morgado sorrindo, de camiseta amarela, numa parede clara com luz do sol e uma planta ao fundo.">
        </div>
      </div>
    </div>
  </section>
${espelho({
    id: 'espelho',
    lead: 'Você já tentou de vários jeitos e já entendeu muita coisa sobre si. Mesmo assim, algo continua no mesmo lugar: no trabalho, no dinheiro, nos relacionamentos, na cobrança que não deixa nada ser suficiente.',
    frases: [
      'O mesmo padrão volta. Mesmo quando eu tento fazer diferente.',
      'Sinto que minha vida está travada. Nada vai pra frente.',
      'Já entendi tanta coisa. E continuo no mesmo lugar.',
      'Eu me cobro demais. E nada parece suficiente.',
      'Eu quero tanto. E parece que eu mesma me impeço.',
      'Chega. Eu quero mudar.',
    ],
    fecho: 'Alguma delas é sua? A boa notícia vem a seguir.',
  })}

  <section class="bloco declaracao" data-tema="indigo" aria-labelledby="pergunta">
    <div class="declaracao__luz" aria-hidden="true">${sol({ id: 'd', raios: 48, onda: 1.2 })}</div>
    <div class="dentro">
      <h2 class="surge" id="pergunta">Você não precisa saber a <span class="ouro">pergunta.</span></h2>
      <p class="lead surge">Nem contar sua história. A leitura começa sem nada prévio, e é o próprio processo que revela o que precisa ser visto. Inclusive o que você ainda não conseguia enxergar sozinha.</p>
      <p class="assinatura surge">A leitura conduz. Você só precisa estar presente.</p>
    </div>
  </section>

  <section class="bloco" id="como" aria-labelledby="como-titulo">
    <div class="dentro">
      <p class="olho surge">Como acontece</p>
      <h2 class="grande surge" id="como-titulo">Do que aparece<br>ao que se transforma.</h2>
      <div class="caminho-caixa">
        <span class="caminho__linha" aria-hidden="true"><i></i></span>
        <ol class="caminho">
          <li class="surge"><h3>Percepção</h3><p>O que precisa aparecer começa a se revelar: sensações, imagens, palavras, padrões, memórias.</p></li>
          <li class="surge" style="--atraso:.1s"><h3>Consciência</h3><p>Eu traduzo o que aparece e compartilho com você, de forma simples.</p></li>
          <li class="surge" style="--atraso:.2s"><h3>Orientação</h3><p>A leitura aprofunda até o ponto que importa e traz direção.</p></li>
          <li class="surge" style="--atraso:.3s"><h3>Transformação</h3><p>O que precisa ser trabalhado é trabalhado ali mesmo, ainda durante a leitura.</p></li>
        </ol>
      </div>
      <p class="caminho__fecho surge">Não existe roteiro. Cada leitura encontra o próprio caminho.</p>
    </div>
  </section>

  <section class="bloco bloco--areia basta" aria-labelledby="basta">
    <div class="dentro">
      <div class="par basta__topo">
        <h2 class="citacao surge" id="basta">Entender<br>não basta.</h2>
        <p class="basta__frase surge" style="--atraso:.1s">O que prende costuma estar <strong>mais fundo</strong> do que a compreensão alcança.</p>
      </div>
      <ol class="basta__passos">
        <li class="surge"><span>1</span><em><b>Ver</b> o que prende</em></li>
        <li class="surge" style="--atraso:.1s"><span>2</span><em><b>Soltar</b> o que trava</em></li>
        <li class="surge" style="--atraso:.2s"><span>3</span><em><b>Escolher</b> diferente</em></li>
      </ol>
      <div class="par basta__fim">
        <p class="lead surge">Por isso, o que emerge na leitura é trabalhado energeticamente, buscando dissolver, transmutar e reprogramar o que trava. Para você recuperar a <strong>liberdade de escolher diferente.</strong></p>
        <p class="basta__selo surge" style="--atraso:.1s">Não é uma leitura e depois um tratamento. <span>A transformação acontece dentro da leitura.</span></p>
      </div>
    </div>
  </section>

  <section class="bloco surgir" aria-labelledby="surgir">
    <div class="dentro">
      <p class="olho surge">Uma experiência espiritual</p>
      <h2 class="grande surge" id="surgir">Nada é escolhido antes.<br><span class="laranja">Nem por você, nem por mim.</span></h2>
      <div class="par surgir__par">
        <p class="lead surge">Durante a leitura podem surgir aspectos intuitivos, energéticos e simbólicos, conteúdos dos Registros Akáshicos, orientações. Não é um cardápio: os recursos se combinam dentro da própria leitura, conforme o que o processo revela.</p>
        <p class="lead forte surge" style="--atraso:.1s">Você não precisa conhecer nenhuma dessas práticas. Nem pertencer a nenhum grupo. Só se abrir para a experiência.</p>
      </div>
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
${caminhos({
    classe: 'bloco--areia',
    titulo: 'Do primeiro passo à jornada.',
    lead: 'Online, de onde você estiver, do primeiro passo ao aprofundamento.',
    itens: [
      {
        id: 'ativacao', tag: 'Horário marcado · sem videochamada', nome: 'Ativação Energética',
        para: 'O primeiro passo, para uma questão que está pesando.',
        textos: ['Você me diz numa frase o que quer trabalhar. No horário marcado, eu envio energia com esse propósito, buscando trabalhar o que trava. Você se deita, relaxa, com um copo de água por perto, e recebe.'],
        extra: `<p class="formato__mais"><b>Ativação Energética de 7 Dias:</b> a energia continua por mais uma semana, também durante a noite. <a href="${esc(L.whatsappAtivacao7)}" target="_blank" rel="noopener" data-umami-event="quero-ativacao-7-dias">Quero a de 7 dias</a></p>`,
        botao: 'Quero a Ativação Energética', href: L.whatsappAtivacao, evento: 'quero-ativacao', L,
      },
      {
        id: 'leitura', tag: 'Cerca de 1 hora · videochamada', nome: 'Leitura Energética',
        para: 'Uma leitura completa para o seu momento.',
        textos: [
          'Nos primeiros minutos eu explico como vai ser. Depois a leitura flui: eu traduzo em voz alta o que aparece, e você recebe. Quando possível, abro espaço para uma pergunta.',
          'Não precisa preparar nada nem chegar com um problema definido. Já no primeiro encontro pode começar a surgir clareza.',
        ],
        botao: 'Quero uma Leitura Energética', href: L.whatsappLeitura, evento: 'quero-leitura', L,
      },
      {
        id: 'jornada', tag: '10 sessões · 1 por semana', nome: 'Jornada de Harmonização Humana', destaque: true, recomendada: true,
        para: 'Para quem quer mudar profundamente.',
        textos: [
          'É o caminho para ir mais fundo. Semana a semana, o processo acessa e trabalha camadas diferentes, buscando soltar o que prende e abrir espaço para uma nova forma de viver.',
          '<a class="seta seta--clara" href="#como-jornada">Como a Jornada se desenvolve <span aria-hidden="true">↓</span></a>',
        ],
        prazo: 'Os horários são limitados: cada jornada ocupa o mesmo horário durante dez semanas.',
        botao: 'Quero fazer a Jornada', href: L.whatsappJornada, evento: 'quero-conversar-jornada', L,
      },
    ],
  })}

  <section class="bloco" data-tema="indigo" id="como-jornada" aria-labelledby="como-jornada-titulo">
    <div class="dentro">
      <p class="olho surge">A Jornada de Harmonização Humana · 10 semanas</p>
      <h2 class="grande surge" id="como-jornada-titulo">Como a Jornada <span class="ouro">se desenvolve.</span></h2>
      <p class="lead surge" style="margin-top:24px;max-width:34em">O trabalho se desenvolve ao longo do tempo: diferentes camadas são acessadas e trabalhadas, progressivamente.</p>
      <div class="linha-tempo">
        <div class="etapa surge"><b>Sessões 1 a 4</b><h3>Começa aberta</h3><p>Sem tema. O próprio processo organiza o campo e revela o que precisa ser trabalhado.</p></div>
        <div class="etapa surge" style="--atraso:.1s"><b>Sessões 5 a 10</b><h3>Você indica o território</h3><p>Se fizer sentido, traga um tema amplo: relacionamentos, trabalho, família, prosperidade, autoestima. O processo conduz o resto.</p></div>
      </div>
      <p class="jornada__regra surge">Na Jornada, você pode trazer um tema. <span class="ouro">Não precisa trazer uma história.</span></p>

      <h3 class="surge" style="margin-top:88px;font-size:clamp(1.5rem,2.4vw,2rem)">O que vem junto</h3>
      <div class="linha-tempo linha-tempo--tres">
        <div class="etapa surge"><b>Todos os dias</b><h3>Durante as dez semanas</h3><p>Energias enviadas também durante a noite, uma energia que acompanha você as 24 horas e o envio de Amor Incondicional.</p></div>
        <div class="etapa surge" style="--atraso:.1s"><b>Quando precisar</b><h3>Entre as sessões</h3><p>Uma Ativação Energética por semana, se precisar. E o Momento de Silêncio e o Eleva Ambiente, sempre que quiser.</p></div>
        <div class="etapa surge" style="--atraso:.2s"><b>Depois</b><h3>Dois meses de cuidado</h3><p>Depois da última sessão: as energias da noite, o Momento de Silêncio e o Eleva Ambiente toda semana, e uma sessão extra com valor de pacote, se precisar.</p></div>
      </div>

      <h3 class="surge" style="margin-top:88px;font-size:clamp(1.5rem,2.4vw,2rem)">O que a Jornada busca</h3>
      <div class="busca surge">
        <div>
          <b>Ver</b>
          <ul class="chips"><li>Mais consciência sobre si</li><li>Clareza sobre padrões que se repetem</li><li>Novas perspectivas</li><li>Orientação</li></ul>
        </div>
        <div>
          <b>Transformar</b>
          <ul class="chips chips--fortes"><li>Dissolver e reprogramar o que trava</li><li>Transformar o que se revela</li><li>Movimento onde havia estagnação</li><li>Liberdade para escolher diferente</li></ul>
        </div>
      </div>
      <p class="lead surge" style="margin-top:56px;max-width:34em">A Jornada existe para a transformação acontecer. Soltar o que prende e abrir espaço para uma nova versão de você. Cada processo é único e o resultado só se conhece percorrendo o caminho.</p>
      <p class="jornada__curtas surge">Também há jornadas mais curtas, de 6 e de 4 semanas. Pergunte na conversa.</p>
      <p style="margin-top:36px" class="surge">${botaoConversar(L, { texto: 'Quero fazer a Jornada', href: L.whatsappJornada, evento: 'quero-fazer-jornada' })}</p>
    </div>
  </section>

  <section class="bloco presencial" id="presencial" aria-labelledby="presencial-titulo">
    <div class="dentro par">
      <div class="surge">
        <p class="olho">Presencial</p>
        <h2 class="medio" id="presencial-titulo">Também é possível fazer a leitura presencialmente.</h2>
      </div>
      <div class="surge" style="--atraso:.1s">
        <p class="lead">Você fica deitada, e eu faço a leitura com as mãos na sua cabeça ou no seu corpo. A Jornada também pode ser presencial. Para saber onde e quando, vamos conversar.</p>
        <p style="margin-top:28px">${botaoConversar(L, { texto: 'Quero a leitura presencial', href: L.whatsappPresencial, evento: 'quero-presencial' })}</p>
      </div>
    </div>
  </section>
${proximaLive({ cfg, L, aoVivo, playlist: {
    url: L.playlistLeituras, nome: 'Leituras', evento: 'playlist-leituras',
    texto: 'Cada leitura das lives, num vídeo só dela.',
  } })}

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
    caminho: '/transformacao', arquivo: 'transformacao.html', atual: 'transformacao',
    titulo: 'Leitura energética e transformação | Harmonização Humana',
    descricao: 'Você sabe que quer mudar, mas sozinha ainda não conseguiu. Ativação Energética, Leitura Energética e a Jornada de Harmonização Humana, sem precisar contar sua história.',
    jsonld,
    preload: ['<link rel="preload" as="image" href="/img/filipe-retrato-sorrindo-640.webp" imagesrcset="/img/filipe-retrato-sorrindo-640.webp 640w, /img/filipe-retrato-sorrindo-1200.webp 1200w" imagesizes="(min-width: 900px) 520px, 90vw" fetchpriority="high">'],
    conteudo,
  };
}
