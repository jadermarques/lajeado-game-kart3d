// Monta o jogo.js: junta as peças de scripts/motor/ordem.json, põe as pistas de circuitos/ordem.json pelos encaixes e abre ao
// mundo 3D os nomes que ele usa. Rodar de novo quando uma peça mudar: node scripts/monta.js
// Aqui não se troca texto do jogo: para mudar o jogo, editar a peça.
const fs = require('fs'), path = require('path'), K = path.join(__dirname, '..');
const le = f => fs.readFileSync(path.join(K, f), 'utf8');

// variáveis do jogo que o mundo 3D lê (sempre o valor do momento)
const VER = `K sel PODS PODX PODH PODC cam CAMH camE camP camL H0 F CX VH VW WL Y0 CIR CI D L N DS S0 P2P LF LAPS TX TY TNX TNY HWA WLA WRA TLA TRA ELV SLP HMP HV DKL DKR FAC FARF SPR TREES PLACES LM2 BOXES PEELS SHOTS SPL XTRA WALK WOK NWK KARTS PL state lightState time raceT paused count DUSK NW WIN rainK RAIN PUD NLT MALL TL TCW TCH RES BX0 BY0 GROUND ledOrd LEDP SPRITES KSPR KF CHARS CTB EDG MODE cobK NF MOONA BRL BRV RS6 POD PODS TGRID FANT`.split(/\s+/);
const FUN = `standModel elv belv hmp elo ptAt idxOf proj onTrack wetAt tilt7 facCol kartModel mallWalk mallPlane stepNWK drawBR drawRS rsPath moonSpr cobY rnd adiff clamp altN dixN CORTE elvK slpK dvCena`.split(/\s+/);

// pintura: o texto passa por scripts/fachadas/pintura.js, que põe os detalhes desenhados só nas folhas de fachada
function jogo(pintura) {
  const ordem = JSON.parse(le('scripts/motor/ordem.json')), fim = ordem.pop(); // a última peça liga o jogo: os nomes abertos entram antes dela
  let s = ordem.map(le).join('');
  const tem = n => new RegExp(`(function|const|let|,|var)\\s*${n}\\b\\s*(=|\\(|,|;)`).test(s);
  const falta = [...VER, ...FUN].filter(n => !tem(n)); if (falta.length) throw Error('nomes que o mundo 3D lê e o jogo não tem: ' + falta.join(' '));
  for (const d of JSON.parse(le('circuitos/ordem.json'))) s = require(`../circuitos/${d}/circuito`)(s);
  if (pintura) s = require('./fachadas/pintura')(s);
  const v3 = /VERSAO3D *= *'([^']+)'/.exec(le('mundo.js'));
  return `// GERADO por scripts/monta.js com as peças de scripts/motor e circuitos. Não editar aqui.
// Lajeado Bit Kart: corrida de kart pelas ruas reais de Lajeado. Mundo em metros (x leste, y sul). Ruas e prédios: OpenStreetMap e Overture Maps.
'use strict';
{
const V3D='${v3 ? v3[1] : ''}';
${s}window.KG={${VER.map(n => `get ${n}(){return ${n}}`).join(',')},${FUN.join(',')}};${pintura ? 'window.__ev=x=>eval(x);' : ''}
${le(fim)}}
`;
}
// grava só se mudou, e de uma vez: vários testes podem montar ao mesmo tempo
function escreve() { const a = path.join(K, 'jogo.js'), s = jogo(false); if (!fs.existsSync(a) || fs.readFileSync(a, 'utf8') !== s) { const t = a + '.' + process.pid; fs.writeFileSync(t, s); fs.renameSync(t, a); } return s.length; }
module.exports = { jogo, escreve };
if (require.main === module) { console.log('jogo.js', escreve()); }
