// Página Orientação (versão 2.0). A orientação espiritual que vem, sem tratamento: as Mensagens Espirituais.
// A Mensagem é descrita pelo que aparece, nunca como tratamento ou harmonização (00-documentacao/projeto/oferta.md).
// Produtos em ordem crescente: Mensagem Espiritual, Mensagem Espiritual com Tema, Acompanhamento Espiritual.
// Liga à Transformação com a linha obrigatória "A Mensagem aponta. A sessão trabalha."
import { jsonldBase, breadcrumb } from '../scripts/partes.mjs';
import { entradaEscopo, espelho, caminhos, proximaLive, ligacao, vamosConversar } from '../scripts/blocos.mjs';

export default function orientacao({ cfg, L, aoVivo }) {
  const base = jsonldBase(cfg);
  const jsonld = { '@context': 'https://schema.org', '@graph': [base.servico, base.person, breadcrumb(cfg, [['Início', '/'], ['Orientação', '/orientacao']])] };

  const conteudo = `${entradaEscopo({
    escopo: 'Orientação', icone: 'orientacao', L, evento: 'quero-conversar-orientacao-topo',
    titulo: 'Não sei qual caminho <em class="laranja">seguir.</em>',
    lead: 'Para quando você quer entender o que está acontecendo e para onde ir.',
  })}
${espelho({
    id: 'espelho-orientacao',
    lead: 'A vida pede uma escolha, e tudo parece confuso. Você quer entender o que está acontecendo, ter uma direção e confiar no próximo passo.',
    frases: [
      'Estou perdida. Não sei o que fazer da minha vida.',
      'Tem alguma coisa acontecendo comigo. Só não sei o quê.',
      'E se eu escolher errado?',
      'Eu só queria uma luz. Uma resposta para o que estou vivendo.',
      'Preciso de uma confirmação antes de decidir.',
      'Eu nem sei qual seria a pergunta.',
    ],
    fecho: 'Alguma delas é sua? Veja por onde começar.',
  })}
${caminhos({
    titulo: 'Orientação, do jeito que você precisa.',
    lead: 'Do primeiro pedido ao acompanhamento de todo mês. As Mensagens chegam em áudio, sem horário marcado.',
    itens: [
      {
        id: 'mensagem', tag: 'Até 5 minutos · em áudio', nome: 'Mensagem Espiritual',
        para: 'Para quando você busca uma luz, uma orientação, uma resposta.',
        textos: ['Você envia seu nome completo e sua data de nascimento. Eu devolvo, em áudio, o que aparecer para você naquele momento. Sem horário marcado.'],
        prazo: cfg.mensagemPrazo,
        botao: 'Pedir uma Mensagem', href: L.whatsappMensagem, evento: 'pedir-mensagem', L,
      },
      {
        id: 'mensagem-tema', tag: 'Até 5 minutos · em áudio', nome: 'Mensagem Espiritual com Tema',
        para: 'Para quando você tem uma pergunta ou uma questão que quer olhar.',
        textos: ['Você envia seu nome completo, sua data de nascimento e o tema, numa frase: uma pergunta, uma situação, uma área da vida. Eu devolvo, em áudio, o que aparecer para você sobre ele.'],
        botao: 'Pedir uma Mensagem com Tema', href: L.whatsappMensagemTema, evento: 'pedir-mensagem-tema', L,
      },
      {
        id: 'acompanhamento', tag: 'Todo mês · sem fidelidade', nome: 'Acompanhamento Espiritual', destaque: true,
        para: 'Para ter orientação por perto, de forma contínua.',
        lista: [
          'Duas Mensagens com Tema por mês, uma a cada quinze dias.',
          'O Momento de Silêncio, toda semana.',
          'O Eleva Ambiente, toda semana.',
        ],
        extra: `<p><a class="seta seta--clara" href="/relaxamento#momento-de-silencio">Como são as práticas em grupo <span aria-hidden="true">→</span></a></p>`,
        botao: 'Quero o Acompanhamento', href: L.whatsappAcompanhamento, evento: 'quero-acompanhamento', L,
      },
    ],
  })}
${proximaLive({ cfg, L, aoVivo, playlist: {
    url: L.playlistMensagem, nome: 'Mensagem Espiritual para Hoje', evento: 'playlist-mensagem',
    texto: 'A mensagem espiritual de cada live, num vídeo só dela.',
  } })}
${ligacao({
    id: 'ligacao-transformacao', olho: 'Transformação', icone: 'transformacao',
    titulo: 'A Mensagem aponta. A sessão <span class="laranja">trabalha.</span>',
    textos: [
      'São experiências e profundidades diferentes.',
      'Às vezes a orientação que você procura pede mais tempo e mais profundidade. Para ver e trabalhar o que prende, o caminho é a Transformação.',
    ],
    href: '/transformacao', rotulo: 'Conhecer a Transformação',
  })}
${vamosConversar({ L, evento: 'quero-conversar-orientacao' })}`;

  return {
    caminho: '/orientacao', arquivo: 'orientacao.html', atual: 'orientacao',
    titulo: 'Mensagem espiritual e orientação | Harmonização Humana',
    descricao: 'Não sabe qual caminho seguir? Mensagem Espiritual em áudio, com ou sem tema, e o Acompanhamento Espiritual, com Filipe Morgado.',
    jsonld, conteudo,
  };
}
