// Página "Agendar" (/agendar): a pessoa marca uma leitura ou pede uma Mensagem e paga na hora.
// Reservada por enquanto: fora do menu e do sitemap, com noindex; o Filipe manda o link pelo WhatsApp.
// Plano completo: Google Drive, "2026-12-02 · Plano · Agendamento e pagamento no site da HH".
// Os textos ficam aqui; o comportamento (calendário, passos, pagamento) em src/js/agendar.js.
// Horários, valores e regras em site.config.json (agendamento). Com modo "teste", nada é cobrado
// e o calendário mostra os horários fixos sem olhar a agenda do Google.
// TEXTOS NOVOS: rascunho para aprovação do Filipe (regra de ouro).
import { botaoConversar, esc, sol } from '../scripts/partes.mjs';

const reais = (v) => (v == null ? 'Valor a definir' : v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }));

export default function agendar({ cfg, L }) {
  const a = cfg.agendamento;
  const teste = a.modo === 'teste';
  const dados = {
    modo: a.modo,
    leitura: { valor: a.leitura.valor, duracaoMinutos: a.leitura.duracaoMinutos, horarios: a.leitura.horarios },
    mensagem: { valor: a.mensagem.valor, diasUteisParaEntrega: a.mensagem.diasUteisParaEntrega },
    antecedenciaHoras: a.antecedenciaHoras, semanas: a.semanas, seguraMinutos: a.seguraMinutos,
  };

  const conteudo = `
  ${teste ? `<p class="agenda-teste" role="status"><b>Página em teste</b> Nenhum pagamento é cobrado e nenhum horário é reservado de verdade.</p>` : ''}
  <section class="entrada entrada--agenda">
    <div class="entrada__sol" aria-hidden="true">${sol({ id: 'g' })}</div>
    <div class="dentro">
      <p class="olho">Agendar</p>
      <h1>Marque sua leitura ou <em class="laranja" style="font-style:normal">peça sua Mensagem.</em></h1>
      <p class="lead">Escolha, preencha seus dados e pague por Pix ou cartão. Leva poucos minutos.</p>
    </div>
  </section>

  <section class="bloco agenda-bloco" aria-label="Agendamento">
    <div class="dentro">
      <div class="agenda" id="agenda" data-config="${esc(JSON.stringify(dados))}">

        <ol class="agenda__passos" aria-label="Etapas">
          <li data-etapa="servico" aria-current="step"><span>1</span>Escolha</li>
          <li data-etapa="horario" data-so="leitura"><span>2</span>Horário</li>
          <li data-etapa="dados"><span data-num>3</span>Seus dados</li>
          <li data-etapa="pagamento"><span data-num>4</span>Pagamento</li>
        </ol>

        <!-- 1. Escolha -->
        <div class="agenda__etapa" data-etapa="servico">
          <h2 class="agenda__titulo">O que você quer agendar?</h2>
          <div class="agenda__servicos">
            <button type="button" class="servico" data-servico="leitura">
              <span class="servico__tag">Cerca de 1 hora · videochamada</span>
              <span class="servico__nome">Leitura</span>
              <span class="servico__texto">Uma sessão individual, ao vivo, para o seu momento. Você escolhe o dia e o horário.</span>
              <span class="servico__valor">${esc(reais(a.leitura.valor))}</span>
              <span class="servico__ir">Escolher horário <span aria-hidden="true">→</span></span>
            </button>
            <button type="button" class="servico" data-servico="mensagem">
              <span class="servico__tag">Até 5 minutos · em áudio</span>
              <span class="servico__nome">Mensagem</span>
              <span class="servico__texto">Você envia seu nome completo e sua data de nascimento. Eu devolvo, em áudio, o que aparecer para você. Sem horário marcado.</span>
              <span class="servico__valor">${esc(reais(a.mensagem.valor))}</span>
              <span class="servico__ir">Pedir minha Mensagem <span aria-hidden="true">→</span></span>
            </button>
          </div>
          <p class="agenda__nota">A Mensagem aponta. A sessão trabalha. São experiências e profundidades diferentes.</p>
        </div>

        <!-- 2. Horário (só leitura) -->
        <div class="agenda__etapa" data-etapa="horario" hidden>
          <h2 class="agenda__titulo">Escolha o dia e o horário</h2>
          <p class="agenda__sub agenda__fuso">Todos os horários estão no <b>horário de Brasília</b>.</p>
          <div class="calendario" aria-live="polite">
            <div class="calendario__topo">
              <button type="button" class="calendario__seta" data-mes="-1" aria-label="Mês anterior">‹</button>
              <p class="calendario__mes" data-mes-nome></p>
              <button type="button" class="calendario__seta" data-mes="1" aria-label="Próximo mês">›</button>
            </div>
            <div class="calendario__semana" aria-hidden="true"><span>Dom</span><span>Seg</span><span>Ter</span><span>Qua</span><span>Qui</span><span>Sex</span><span>Sáb</span></div>
            <div class="calendario__dias" data-dias></div>
          </div>
          <div class="horas" data-horas hidden>
            <p class="horas__dia" data-horas-dia></p>
            <p class="horas__fuso">Horário de Brasília</p>
            <div class="horas__lista" data-horas-lista></div>
          </div>
          <p class="agenda__vazio" data-sem-horarios hidden>Os horários das próximas semanas já foram preenchidos. Fale comigo no WhatsApp que a gente encontra um horário.</p>
          <p class="agenda__voltar"><button type="button" class="seta" data-voltar><span aria-hidden="true">←</span> Voltar</button></p>
        </div>

        <!-- 3. Dados -->
        <form class="agenda__etapa" data-etapa="dados" hidden novalidate>
          <h2 class="agenda__titulo">Seus dados</h2>
          <p class="agenda__escolha" data-resumo-curto></p>
          <div class="campos">
            <label class="campo">
              <span data-rotulo-nome>Seu nome</span>
              <input name="nome" type="text" autocomplete="name" required>
              <small data-ajuda-nome hidden>Como está no seu documento. Ele faz parte da leitura da Mensagem.</small>
            </label>
            <label class="campo" data-so="mensagem">
              <span>Data de nascimento</span>
              <input name="nascimento" type="text" inputmode="numeric" placeholder="dd/mm/aaaa" maxlength="10" autocomplete="bday">
            </label>
            <label class="campo">
              <span>WhatsApp com DDD</span>
              <input name="whatsapp" type="tel" inputmode="tel" placeholder="(11) 99999-9999" autocomplete="tel" required>
              <small data-ajuda-whatsapp>É por ele que eu falo com você.</small>
            </label>
          </div>
          <p class="campo__erro" data-erro role="alert" hidden></p>
          <p class="agenda__privacidade">Seus dados servem só para este atendimento e não são compartilhados com ninguém.</p>
          <p><button type="submit" class="botao botao--principal">Continuar para o pagamento</button></p>
          <p class="agenda__voltar"><button type="button" class="seta" data-voltar><span aria-hidden="true">←</span> Voltar</button></p>
        </form>

        <!-- 4. Pagamento -->
        <div class="agenda__etapa" data-etapa="pagamento" hidden>
          <h2 class="agenda__titulo">Pagamento</h2>
          <dl class="resumo" data-resumo></dl>
          <p class="agenda__sub" data-segura data-so="leitura">Seu horário fica guardado por ${a.seguraMinutos} minutos enquanto você paga.</p>
          <div class="pagar">
            <button type="button" class="pagar__opcao" data-pagar="pix">
              <span class="pagar__nome">Pix</span>
              <span class="pagar__texto">O código aparece aqui mesmo. A confirmação é na hora.</span>
            </button>
            <button type="button" class="pagar__opcao" data-pagar="cartao">
              <span class="pagar__nome">Cartão de crédito</span>
              <span class="pagar__texto">À vista ou parcelado. A taxa do cartão e os juros do parcelamento ficam por conta de quem paga.</span>
            </button>
          </div>
          <div class="pix" data-pix hidden>
            <p class="pix__teste">Em teste: aqui vai aparecer o QR Code do Pix e o botão para copiar o código.</p>
            <div class="imagem-reservada pix__qr">QR Code do Pix (gerado pelo Mercado Pago na hora)</div>
            <p><button type="button" class="botao botao--principal" data-simular>Simular pagamento aprovado</button></p>
          </div>
          <div class="pix" data-cartao hidden>
            <p class="pix__teste">Em teste: aqui a pessoa vai para a página segura da InfinitePay, escolhe as parcelas, paga e volta para cá.</p>
            <p><button type="button" class="botao botao--principal" data-simular>Simular pagamento aprovado</button></p>
          </div>
          <p class="agenda__voltar"><button type="button" class="seta" data-voltar><span aria-hidden="true">←</span> Voltar</button></p>
        </div>

        <!-- 5. Pronto -->
        <div class="agenda__etapa agenda__pronto" data-etapa="pronto" hidden tabindex="-1">
          <div class="pronto__sol" aria-hidden="true">${sol({ id: 'p', raios: 20 })}</div>
          <p class="olho">Pagamento confirmado</p>
          <div data-pronto-leitura hidden>
            <h2 class="agenda__titulo">Sua leitura está marcada.</h2>
            <p class="pronto__quando" data-pronto-quando></p>
            <p>Antes do horário, eu chamo você no WhatsApp com o link da videochamada. Não precisa preparar nada.</p>
          </div>
          <div data-pronto-mensagem hidden>
            <h2 class="agenda__titulo">Recebi seu pedido.</h2>
            <p class="pronto__quando" data-pronto-entrega></p>
            <p>A Mensagem chega em áudio no seu WhatsApp.</p>
          </div>
          <p class="pronto__duvida">Alguma dúvida? ${botaoConversar(L, { texto: 'Falar comigo', evento: 'agendar-duvida', classe: 'botao--claro' })}</p>
        </div>

        <noscript><p>Para agendar por aqui, ative o JavaScript do navegador. Ou fale comigo no WhatsApp: ${botaoConversar(L, { evento: 'agendar-sem-js' })}</p></noscript>
      </div>
    </div>
  </section>
  <script src="/js/agendar.js" defer></script>`;

  return {
    caminho: '/agendar', arquivo: 'agendar.html', atual: '', indexar: false,
    titulo: 'Agendar | Harmonização Humana',
    descricao: 'Marque sua leitura ou peça sua Mensagem e pague por Pix ou cartão.',
    jsonld: { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Agendar' },
    conteudo,
  };
}
