// Página Relaxamento (versão 2.0). O escopo do bem-estar: sentir-se melhor, relaxar, voltar para si.
// A dor (cansaço, sem energia, cabeça que não desliga) é tema de saúde: descreve a situação, sem diagnóstico e sem
// promessa (00-documentacao/projeto/dores.md). Produtos em ordem crescente: Meditação Guiada (gratuita),
// Momento de Silêncio e Eleva Ambiente. Liga à Orientação.
import { jsonldBase, breadcrumb } from '../scripts/partes.mjs';
import { entradaEscopo, espelho, caminhos, proximaLive, ligacao, vamosConversar } from '../scripts/blocos.mjs';

export default function relaxamento({ cfg, L, aoVivo }) {
  const base = jsonldBase(cfg);
  const jsonld = { '@context': 'https://schema.org', '@graph': [base.servico, base.person, breadcrumb(cfg, [['Início', '/'], ['Relaxamento', '/relaxamento']])] };

  const conteudo = `${entradaEscopo({
    escopo: 'Relaxamento', icone: 'relaxamento', L, evento: 'quero-conversar-relaxamento-topo',
    titulo: 'Sem energia pra nada. E a cabeça <em class="laranja">não desliga.</em>',
    lead: 'Para quando você quer se sentir melhor, relaxar e voltar para si.',
  })}
${espelho({
    id: 'espelho-relaxamento',
    lead: 'O dia acaba, e o cansaço continua. A cabeça segue cheia, mesmo quando você para. Às vezes falta só um momento para respirar e voltar para si.',
    frases: [
      'Estou sem energia pra nada.',
      'Durmo, acordo, e continuo cansada.',
      'Minha cabeça não para. Nem na hora de dormir.',
      'Cansada de tudo que tira minha paz.',
      'Faz tempo que eu não paro para cuidar de mim.',
      'Eu só queria um pouco de paz.',
    ],
    fecho: 'Alguma delas é sua? Comece pelo mais simples.',
  })}
${caminhos({
    titulo: 'Três jeitos de voltar para si.',
    lead: 'Comece pela meditação, que é gratuita. Quando quiser ir além, há as práticas em grupo, toda semana.',
    itens: [
      {
        id: 'meditacao', tag: 'Gratuita · no YouTube', nome: 'Meditação Guiada',
        para: 'Para relaxar e voltar para si, onde você estiver.',
        textos: ['Toda live termina com uma meditação guiada. Você pode fazer junto, ao vivo, ou quando quiser, no vídeo de cada uma.'],
        botao: 'Meditar no YouTube', youtube: L.playlistMeditacao || L.youtube, evento: 'meditacao-youtube',
      },
      {
        id: 'momento-de-silencio', tag: 'Toda semana · horário marcado', nome: 'Momento de Silêncio',
        para: 'Uma meditação com ajuda, para quando é difícil se concentrar sem apoio.',
        textos: [
          'No horário marcado, você se deita, sem tela e sem chamada, e recebe a energia que eu envio para o grupo. Um mergulho em si, buscando também abrir caminhos.',
          'Se quiser, à parte, você pode trazer uma questão sua, e eu faço junto uma Ativação Energética para ela.',
        ],
        botao: 'Quero o Momento de Silêncio', href: L.whatsappMomentoSilencio, evento: 'quero-momento-de-silencio', L,
      },
      {
        id: 'eleva-ambiente', tag: 'Toda semana · você não precisa fazer nada', nome: 'Eleva Ambiente',
        para: 'Para a sua casa ou o seu trabalho.',
        textos: ['A limpeza e a elevação da energia dos ambientes onde você vive e trabalha. No horário marcado, eu faço para todos os ambientes do grupo ao mesmo tempo. Você não precisa fazer nada nem prestar atenção ao horário.'],
        botao: 'Quero o Eleva Ambiente', href: L.whatsappElevaAmbiente, evento: 'quero-eleva-ambiente', L,
      },
    ],
    nota: 'As práticas são em grupo, com um número limitado de pessoas por horário.',
  })}
${proximaLive({ cfg, L, aoVivo, playlist: {
    url: L.playlistMeditacao, nome: 'Meditação Guiada', evento: 'playlist-meditacao',
    texto: 'A meditação de cada live, num vídeo só dela. Para fazer quando quiser.',
  } })}
${ligacao({
    id: 'ligacao-orientacao', olho: 'Orientação', icone: 'orientacao',
    titulo: 'E quando, além de descansar, você precisa de uma direção?',
    textos: ['Às vezes o cansaço vem junto com a dúvida sobre o caminho. Para entender o que está acontecendo e para onde ir, existe a Orientação.'],
    href: '/orientacao', rotulo: 'Conhecer a Orientação',
  })}
${vamosConversar({ L, evento: 'quero-conversar-relaxamento' })}`;

  return {
    caminho: '/relaxamento', arquivo: 'relaxamento.html', atual: 'relaxamento',
    titulo: 'Meditação guiada e relaxamento | Harmonização Humana',
    descricao: 'Sem energia pra nada e a cabeça não desliga? Meditação guiada gratuita, o Momento de Silêncio e o Eleva Ambiente, com Filipe Morgado.',
    jsonld, conteudo,
  };
}
