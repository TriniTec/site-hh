// Página /agendar: escolha do serviço, calendário, dados e pagamento.
// Tudo no horário de Brasília (UTC-3, sem horário de verão), seja qual for o fuso de quem visita.
// Modo "teste" (site.config.json): os horários vêm só da configuração e o pagamento é simulado.
// Etapa 2 do plano: os horários ocupados virão de /api/horarios (agenda do Google) e o pagamento de /api/pagar.
(function () {
  var raiz = document.getElementById('agenda');
  if (!raiz) return;
  var cfg = JSON.parse(raiz.getAttribute('data-config'));
  var FUSO = 'America/Sao_Paulo';
  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

  var estado = { servico: null, slot: null, nome: '', nascimento: '', whatsapp: '', pagamento: null };
  var historico = [];
  var atual = 'servico';

  function $(sel, el) { return (el || raiz).querySelector(sel); }
  function $$(sel, el) { return Array.prototype.slice.call((el || raiz).querySelectorAll(sel)); }
  function evento(nome, dados) { try { if (window.umami) window.umami.track(nome, dados); } catch (e) { /* sem estatística */ } }

  // ---------- Datas em Brasília ----------
  function hojeBrasilia() {
    var p = new Intl.DateTimeFormat('en-CA', { timeZone: FUSO, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    return p; // aaaa-mm-dd
  }
  function somaDias(ymd, n) {
    var d = new Date(ymd + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  function diaDaSemana(ymd) { return new Date(ymd + 'T12:00:00Z').getUTCDay(); }
  function instante(ymd, hora) { return new Date(ymd + 'T' + hora + ':00-03:00'); }
  function horaCurta(hora) { var p = hora.split(':'); return Number(p[0]) + 'h' + (p[1] === '00' ? '' : p[1]); }
  function dataLonga(ymd) {
    var t = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(ymd + 'T12:00:00Z'));
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  function reais(v) { return v == null ? 'Valor a definir' : v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); }

  // ---------- Horários livres ----------
  var ocupados = {}; // "aaaa-mm-ddTHH:MM": true (etapa 2: vem da agenda do Google)
  function horariosLivres() {
    var hoje = hojeBrasilia();
    var limite = Date.now() + cfg.antecedenciaHoras * 3600 * 1000;
    var porDia = {};
    for (var i = 0; i < cfg.semanas * 7; i++) {
      var ymd = somaDias(hoje, i);
      var horas = cfg.leitura.horarios[String(diaDaSemana(ymd))] || [];
      horas.forEach(function (h) {
        if (instante(ymd, h).getTime() < limite) return;
        if (ocupados[ymd + 'T' + h]) return;
        (porDia[ymd] = porDia[ymd] || []).push(h);
      });
    }
    return porDia;
  }

  // ---------- Etapas ----------
  function mostrar(nome, voltando) {
    if (!voltando && atual !== nome) historico.push(atual);
    atual = nome;
    $$('.agenda__etapa').forEach(function (el) { el.hidden = el.getAttribute('data-etapa') !== nome; });
    var ordem = estado.servico === 'mensagem' ? ['servico', 'dados', 'pagamento'] : ['servico', 'horario', 'dados', 'pagamento'];
    var pos = ordem.indexOf(nome);
    $$('.agenda__passos li').forEach(function (li) {
      var etapa = li.getAttribute('data-etapa');
      var i = ordem.indexOf(etapa);
      li.hidden = i === -1;
      var num = li.querySelector('span');
      if (i !== -1) num.textContent = String(i + 1);
      li.classList.toggle('feito', nome === 'pronto' || (i !== -1 && i < pos));
      if (etapa === nome) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    $('.agenda__passos').hidden = nome === 'pronto';
    $$('[data-so]').forEach(function (el) {
      if (el.closest('.agenda__passos')) return;
      el.hidden = el.getAttribute('data-so') !== estado.servico;
    });
    if (nome === 'dados') $('[data-resumo-curto]').textContent = estado.servico === 'leitura' ? 'Leitura · ' + quandoTexto() : 'Mensagem em áudio';
    var alvo = $('.agenda__etapa[data-etapa="' + nome + '"]');
    var titulo = alvo.querySelector('.agenda__titulo') || alvo;
    titulo.setAttribute('tabindex', '-1');
    var topo = raiz.getBoundingClientRect().top + window.scrollY - 96;
    if (Math.abs(window.scrollY - topo) > 40) window.scrollTo({ top: topo, behavior: 'smooth' });
    titulo.focus({ preventScroll: true });
  }

  $$('[data-voltar]').forEach(function (b) {
    b.addEventListener('click', function () { var ant = historico.pop(); if (ant) mostrar(ant, true); });
  });

  // 1. Escolha
  $$('[data-servico]').forEach(function (b) {
    b.addEventListener('click', function () {
      estado.servico = b.getAttribute('data-servico');
      evento('agendar-escolha', { servico: estado.servico });
      prepararDados();
      if (estado.servico === 'leitura') { montarCalendario(); mostrar('horario'); } else { mostrar('dados'); }
    });
  });

  // 2. Calendário
  var livres = {};
  var mesVisto = null; // "aaaa-mm"
  var diaEscolhido = null;

  function montarCalendario() {
    livres = horariosLivres();
    var dias = Object.keys(livres).sort();
    $('[data-sem-horarios]').hidden = dias.length > 0;
    $('.calendario').hidden = dias.length === 0;
    if (!mesVisto) mesVisto = (dias[0] || hojeBrasilia()).slice(0, 7);
    desenharMes();
  }

  function desenharMes() {
    var dias = Object.keys(livres).sort();
    var primeiroMes = (dias[0] || hojeBrasilia()).slice(0, 7);
    var ultimoMes = (dias[dias.length - 1] || hojeBrasilia()).slice(0, 7);
    var p = mesVisto.split('-').map(Number);
    $('[data-mes-nome]').textContent = MESES[p[1] - 1].charAt(0).toUpperCase() + MESES[p[1] - 1].slice(1) + ' de ' + p[0];
    $('[data-mes="-1"]').disabled = mesVisto <= primeiroMes;
    $('[data-mes="1"]').disabled = mesVisto >= ultimoMes;

    var caixa = $('[data-dias]');
    caixa.innerHTML = '';
    var primeiro = mesVisto + '-01';
    var vazios = diaDaSemana(primeiro);
    for (var v = 0; v < vazios; v++) caixa.appendChild(document.createElement('span'));
    var hoje = hojeBrasilia();
    for (var d = primeiro; d.slice(0, 7) === mesVisto; d = somaDias(d, 1)) {
      var tem = !!livres[d];
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'dia' + (tem ? ' dia--livre' : '') + (d === hoje ? ' dia--hoje' : '') + (d === diaEscolhido ? ' dia--escolhido' : '');
      b.textContent = String(Number(d.slice(8)));
      b.disabled = !tem;
      b.setAttribute('aria-label', dataLonga(d) + (tem ? ', ' + livres[d].length + (livres[d].length > 1 ? ' horários livres' : ' horário livre') : ', sem horário'));
      if (d === diaEscolhido) b.setAttribute('aria-pressed', 'true');
      b.setAttribute('data-dia', d);
      b.addEventListener('click', escolherDia);
      caixa.appendChild(b);
    }
  }

  $$('[data-mes]').forEach(function (b) {
    b.addEventListener('click', function () {
      var p = mesVisto.split('-').map(Number);
      var m = p[1] - 1 + Number(b.getAttribute('data-mes'));
      var data = new Date(Date.UTC(p[0], m, 1));
      mesVisto = data.toISOString().slice(0, 7);
      desenharMes();
    });
  });

  function escolherDia(e) {
    diaEscolhido = e.currentTarget.getAttribute('data-dia');
    desenharMes();
    var caixa = $('[data-horas]');
    caixa.hidden = false;
    $('[data-horas-dia]').textContent = dataLonga(diaEscolhido);
    var lista = $('[data-horas-lista]');
    lista.innerHTML = '';
    livres[diaEscolhido].forEach(function (h) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'hora';
      b.textContent = horaCurta(h);
      var local = noSeuHorario(diaEscolhido, h);
      if (local) { var sm = document.createElement('small'); sm.textContent = local + ' no seu fuso'; b.appendChild(sm); }
      b.addEventListener('click', function () {
        estado.slot = { dia: diaEscolhido, hora: h };
        evento('agendar-horario');
        mostrar('dados');
        $('input[name="nome"]').focus();
      });
      lista.appendChild(b);
    });
    if (window.matchMedia('(max-width: 759px)').matches) caixa.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // Quem está em outro fuso (Manaus, Acre, Noronha, outro país) vê também a hora do próprio aparelho.
  function noSeuHorario(ymd, hora) {
    var t = instante(ymd, hora);
    var local = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(t);
    var brasilia = new Intl.DateTimeFormat('pt-BR', { timeZone: FUSO, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(t);
    return local === brasilia ? '' : horaCurta(local);
  }
  function quandoTexto() {
    if (!estado.slot) return '';
    var local = noSeuHorario(estado.slot.dia, estado.slot.hora);
    return dataLonga(estado.slot.dia) + ', às ' + horaCurta(estado.slot.hora) + ' (horário de Brasília)' + (local ? '. No seu fuso: ' + local : '');
  }
  function entregaYmd() {
    var d = hojeBrasilia(), n = cfg.mensagem.diasUteisParaEntrega;
    while (n > 0) { d = somaDias(d, 1); var s = diaDaSemana(d); if (s !== 0 && s !== 6) n--; }
    return d;
  }

  // 3. Dados
  var form = $('form[data-etapa="dados"]');
  function prepararDados() {
    var m = estado.servico === 'mensagem';
    $('[data-rotulo-nome]').textContent = m ? 'Nome completo' : 'Seu nome';
    $('[data-ajuda-nome]').hidden = !m;
    $('input[name="nascimento"]').required = m;
    $('[data-ajuda-whatsapp]').textContent = m ? 'É nele que a Mensagem chega, em áudio.' : 'É por ele que eu falo com você e mando o link da videochamada.';
  }

  var nasc = $('input[name="nascimento"]');
  nasc.addEventListener('input', function () {
    var n = nasc.value.replace(/\D/g, '').slice(0, 8);
    nasc.value = n.length > 4 ? n.slice(0, 2) + '/' + n.slice(2, 4) + '/' + n.slice(4) : n.length > 2 ? n.slice(0, 2) + '/' + n.slice(2) : n;
  });
  var zap = $('input[name="whatsapp"]');
  zap.addEventListener('input', function () {
    if (/^\s*\+/.test(zap.value)) return; // número de fora do Brasil: deixa como a pessoa escreveu
    var n = zap.value.replace(/\D/g, '').slice(0, 11);
    zap.value = n.length > 7 ? '(' + n.slice(0, 2) + ') ' + n.slice(2, n.length - 4) + '-' + n.slice(-4) : n.length > 2 ? '(' + n.slice(0, 2) + ') ' + n.slice(2) : n;
  });

  function dataValida(t) {
    var m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(t);
    if (!m) return false;
    var d = new Date(Date.UTC(+m[3], +m[2] - 1, +m[1]));
    var ano = new Date().getFullYear();
    return d.getUTCDate() === +m[1] && d.getUTCMonth() === +m[2] - 1 && +m[3] > ano - 120 && +m[3] <= ano;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var erro = $('[data-erro]');
    var nome = form.nome.value.trim().replace(/\s+/g, ' ');
    var digitos = zap.value.replace(/\D/g, '');
    var problema = '';
    if (nome.length < 2) problema = 'Escreva seu nome.';
    else if (estado.servico === 'mensagem' && nome.split(' ').length < 2) problema = 'Para a Mensagem, escreva o nome completo.';
    else if (estado.servico === 'mensagem' && !dataValida(nasc.value)) problema = 'Confira a data de nascimento (dia/mês/ano).';
    else if (digitos.length < 10 || digitos.length > 13) problema = 'Confira o WhatsApp, com o DDD.';
    erro.hidden = !problema;
    erro.textContent = problema;
    if (problema) return;
    estado.nome = nome;
    estado.nascimento = estado.servico === 'mensagem' ? nasc.value : '';
    estado.whatsapp = zap.value.trim();
    montarResumo();
    evento('agendar-dados', { servico: estado.servico });
    mostrar('pagamento');
  });

  // 4. Pagamento
  function montarResumo() {
    var s = estado.servico, linhas = [];
    linhas.push(['Atendimento', s === 'leitura' ? 'Leitura por videochamada' : 'Mensagem em áudio']);
    if (s === 'leitura') linhas.push(['Quando', quandoTexto()]);
    else linhas.push(['Entrega', 'até ' + dataLonga(entregaYmd()).toLowerCase()]);
    linhas.push([s === 'mensagem' ? 'Nome completo' : 'Nome', estado.nome]);
    if (s === 'mensagem') linhas.push(['Nascimento', estado.nascimento]);
    linhas.push(['WhatsApp', estado.whatsapp]);
    linhas.push(['Valor', reais(cfg[s].valor)]);
    var dl = $('[data-resumo]');
    dl.innerHTML = '';
    linhas.forEach(function (l) {
      var dt = document.createElement('dt'); dt.textContent = l[0];
      var dd = document.createElement('dd'); dd.textContent = l[1];
      var div = document.createElement('div'); div.appendChild(dt); div.appendChild(dd);
      dl.appendChild(div);
    });
    $('[data-pix]').hidden = true;
    $('[data-cartao]').hidden = true;
    $$('[data-pagar]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
  }

  $$('[data-pagar]').forEach(function (b) {
    b.addEventListener('click', function () {
      estado.pagamento = b.getAttribute('data-pagar');
      $$('[data-pagar]').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      $('[data-pix]').hidden = estado.pagamento !== 'pix';
      $('[data-cartao]').hidden = estado.pagamento !== 'cartao';
      evento('agendar-pagar', { servico: estado.servico, forma: estado.pagamento });
      // Etapa 3 e 4 do plano: aqui o site pede a cobrança em /api/pagar (Pix: Mercado Pago; cartão: InfinitePay).
    });
  });

  $$('[data-simular]').forEach(function (b) {
    b.addEventListener('click', function () { concluir(); });
  });

  // 5. Pronto
  function concluir() {
    var leitura = estado.servico === 'leitura';
    $('[data-pronto-leitura]').hidden = !leitura;
    $('[data-pronto-mensagem]').hidden = leitura;
    if (leitura) $('[data-pronto-quando]').textContent = quandoTexto();
    else $('[data-pronto-entrega]').textContent = 'Previsão de entrega: até ' + dataLonga(entregaYmd()).toLowerCase() + '.';
    evento('agendar-pronto', { servico: estado.servico, forma: estado.pagamento, teste: cfg.modo === 'teste' });
    historico = [];
    mostrar('pronto');
  }

  // Link direto para um serviço: /agendar?leitura ou /agendar?mensagem (para mandar pelo WhatsApp)
  var pedido = /[?&](leitura|mensagem)\b/.exec(location.search);
  if (pedido) { var botao = $('[data-servico="' + pedido[1] + '"]'); if (botao) botao.click(); }
})();
