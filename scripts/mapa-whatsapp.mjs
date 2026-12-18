// Gera a página "Links de WhatsApp da HH" (docs/links-whatsapp.html) a partir de site.config.json.
// É a página publicada em https://claude.ai/artifact/LT4bHRpJ5iJhwrQgn2p1SM (privada, do Filipe).
// Rodar: node scripts/mapa-whatsapp.mjs ; depois republicar o arquivo no mesmo link do artifact.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(await readFile(path.join(raiz, 'site.config.json'), 'utf8'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const sub = cfg.whatsappSubdominio;
const origens = Object.entries(cfg.whatsapp.origens);
const linhas = origens.map(([o, v]) => {
  const fora = !/^Site:/.test(v.onde);
  return `
      <tr>
        <td data-rotulo="Link"><div class="link"><code>${sub}/<b>${o}</b></code><button type="button" class="copiar" data-texto="https://${sub}/${o}" aria-label="Copiar o link ${o}">Copiar</button></div></td>
        <td data-rotulo="Onde usar"><span class="chip ${fora ? 'chip--fora' : 'chip--site'}">${fora ? 'Fora do site' : 'No site'}</span>${esc(v.onde.replace(/^(Site|Instagram|YouTube): /, ''))}</td>
        <td data-rotulo="Para que serve">${esc(v.para)}</td>
        <td data-rotulo="Mensagem pronta"><q>${esc(cfg.whatsapp[v.texto])}</q></td>
        <td data-rotulo="Sinal"><b>${esc(v.sinal || '')}</b></td>
      </tr>`;
}).join('');
// De onde vem cada origem, na lista dos sinais. Origem nova sem rótulo aqui aparece com o próprio nome.
const rotulos = {
  site: 'site (botões gerais)', sessao: 'antigo cartão da sessão individual (versão 1)', jornada: 'cartão da Jornada',
  mensagem: 'botão da Mensagem', leitura: 'cartão da Leitura Energética', ativacao: 'cartão da Ativação Energética',
  'ativacao-7-dias': 'Ativação Energética de 7 Dias', presencial: 'bloco da leitura presencial',
  'mensagem-tema': 'botão da Mensagem com Tema', acompanhamento: 'cartão do Acompanhamento Espiritual',
  'momento-de-silencio': 'cartão do Momento de Silêncio', 'eleva-ambiente': 'cartão do Eleva Ambiente',
  instagram: 'Instagram', youtube: 'YouTube', 'youtube-mensagem': 'vídeos de mensagem do YouTube',
  'youtube-meditacao': 'vídeo da meditação do YouTube', 'youtube-leitura': 'vídeo da leitura do YouTube', live: 'chat das lives', guias: 'página dos guias', maps: 'Google Maps',
};
const sinais = origens.map(([o, v]) => `\n      <li><b>${esc(v.sinal)}</b> → ${rotulos[o] || o}</li>`).join('');

const html = `<title>Links de WhatsApp da HH</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@500;700&family=Manrope:wght@400;600&display=swap">
<style>
/* Layout: uma coluna de leitura com a tabela como peça central; no celular, cada linha vira um cartão. */
:root { --fundo: #FFF7E7; --texto: #082B61; --suave: #4a5d80; --linha: #e6d9bd; --laranja: #C2600C; --ouro: #D6A332; --cartao: #ffffff; --chip-site: #f6e7c4; --chip-fora: #fde3cc;
  --t: "DM Sans", system-ui, sans-serif; --c: Manrope, system-ui, sans-serif; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --fundo: #061F47; --texto: #FFF7E7; --suave: #c3cde0; --linha: #23406f; --laranja: #F39A4C; --ouro: #FECD41; --cartao: #0b2a5c; --chip-site: #234a7d; --chip-fora: #5a3a1c; color-scheme: dark } }
:root[data-theme="dark"] { --fundo: #061F47; --texto: #FFF7E7; --suave: #c3cde0; --linha: #23406f; --laranja: #F39A4C; --ouro: #FECD41; --cartao: #0b2a5c; --chip-site: #234a7d; --chip-fora: #5a3a1c; color-scheme: dark }
body { background: var(--fundo); color: var(--texto); font-family: var(--c); font-size: 16px; line-height: 1.55; padding-inline: 16px; padding-block: 40px 64px; }
main { max-width: 1080px; margin: 0 auto; display: grid; gap: 28px; }
h1, h2 { font-family: var(--t); font-weight: 700; letter-spacing: -0.02em; text-wrap: balance; margin: 0; }
h1 { font-size: clamp(1.75rem, 4vw, 2.5rem); line-height: 1.1; }
h1 span { color: var(--laranja); }
h2 { font-size: 1.25rem; }
p { margin: 0; max-width: 68ch; }
.olho { font-family: var(--t); font-weight: 700; font-size: .75rem; letter-spacing: .16em; text-transform: uppercase; color: var(--laranja); }
.topo { display: grid; gap: 12px; }
.regra { border-left: 0; background: var(--cartao); border-radius: 14px; padding: 18px 20px; display: grid; gap: 6px; box-shadow: 0 1px 0 var(--linha); }
.regra b { font-family: var(--t); }
.tabela { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; background: var(--cartao); border-radius: 14px; overflow: hidden; }
th, td { text-align: left; vertical-align: top; padding: 14px 16px; border-bottom: 1px solid var(--linha); }
th { font-family: var(--t); font-size: .75rem; letter-spacing: .12em; text-transform: uppercase; color: var(--suave); font-weight: 700; }
tr:last-child td { border-bottom: 0; }
code { font-family: ui-monospace, "SF Mono", Menlo, monospace; font-size: .85rem; word-break: break-all; }
code b { color: var(--laranja); }
.link { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.copiar { font: 600 .8rem var(--c); color: var(--texto); background: transparent; border: 1px solid var(--linha); border-radius: 999px; padding: 4px 12px; cursor: pointer; }
.copiar:hover, .copiar:focus-visible { border-color: var(--laranja); outline: none; }
.chip { display: inline-block; font: 700 .7rem var(--t); letter-spacing: .08em; text-transform: uppercase; padding: 2px 8px; border-radius: 999px; margin: 0 8px 4px 0; }
.chip--site { background: var(--chip-site); } .chip--fora { background: var(--chip-fora); }
q { quotes: "\\201C" "\\201D"; font-style: italic; }
.notas { display: grid; gap: 14px; }
.notas ul { margin: 0; padding-left: 20px; display: grid; gap: 8px; max-width: 72ch; }
@media (max-width: 760px) {
  table, tbody, tr, td { display: block; width: 100%; } thead { display: none; }
  table { background: transparent; } tr { background: var(--cartao); border-radius: 14px; margin-bottom: 12px; padding: 6px 0; }
  td { border: 0; padding: 8px 16px; } td::before { content: attr(data-rotulo); display: block; font: 700 .7rem var(--t); letter-spacing: .12em; text-transform: uppercase; color: var(--suave); margin-bottom: 2px; }
}
</style>
<main>
  <header class="topo">
    <p class="olho">Harmonização Humana · mapa</p>
    <h1>Links de WhatsApp <span>da Harmonização Humana</span></h1>
    <p>Todo contato pelo WhatsApp passa por um endereço da Harmonização Humana. Cada link abre o WhatsApp do Filipe com uma mensagem pronta, diferente para cada origem. O número fica guardado num lugar só, no site: se ele mudar, todos os links abaixo continuam funcionando, sem trocar nada nas plataformas.</p>
  </header>
  <div class="regra"><b>Regra</b><p>${esc(cfg.regraLinksWhatsapp.replace('{onde}', 'página'))}</p></div>
  <section aria-labelledby="t-links" style="display:grid;gap:12px">
    <h2 id="t-links">Os links</h2>
    <div class="tabela"><table>
      <thead><tr><th>Link</th><th>Onde usar</th><th>Para que serve</th><th>Mensagem pronta no WhatsApp</th><th>Sinal</th></tr></thead>
      <tbody>${linhas}
      </tbody>
    </table></div>
  </section>
  <section class="notas" aria-labelledby="t-sinal">
    <h2 id="t-sinal">Como saber de onde a pessoa veio</h2>
    <p>A mensagem não diz de onde a pessoa veio. Cada origem tem uma palavra-chave discreta, que só a gente conhece:</p>
    <ul>${sinais}
    </ul>
    <p>Se a pessoa reescrever a mensagem inteira, o sinal se perde. Na maioria dos casos ela só toca em enviar.</p>
  </section>
  <section class="notas" aria-labelledby="t-notas">
    <h2 id="t-notas">Como funciona</h2>
    <ul>
      <li><b>Endereço sem nada depois</b> (<code>whatsapp.harmonizacaohumana.com.br</code>) ou com um final que não está na tabela, como um erro de digitação: abre o WhatsApp com a mensagem do site, <q>${esc(cfg.whatsapp.textoGeral)}</q>. Ninguém cai numa página de erro.</li>
      <li><b>Contagem:</b> cada acesso aparece no Umami, em Eventos, como <code>whatsapp-site</code>, <code>whatsapp-instagram</code> e assim por diante. Sem cookie e sem guardar nada da pessoa.</li>
      <li><b>Trocar o número ou uma mensagem:</b> pedir na conversa do site. Muda em um arquivo só (site.config.json) e vale para todos os links na hora em que o site é publicado.</li>
      <li><b>Link novo</b> (por exemplo, para um evento ou uma campanha): pedir na conversa do site, com o nome do final do link e a mensagem pronta.</li>
    </ul>
  </section>
</main>
<script>
document.querySelectorAll(".copiar").forEach(function (b) {
  b.addEventListener("click", function () {
    var t = b.getAttribute("data-texto");
    var ok = function () { b.textContent = "Copiado"; setTimeout(function () { b.textContent = "Copiar"; }, 1600); };
    var falhou = function () { var r = document.createRange(); r.selectNodeContents(b.previousElementSibling); var sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); b.textContent = "Selecionado, copie"; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, falhou); else falhou();
  });
});
</script>`;
await writeFile(path.join(raiz, 'docs/links-whatsapp.html'), html);
console.log('docs/links-whatsapp.html');
