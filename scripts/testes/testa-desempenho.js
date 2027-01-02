// Confere o ajuste automático de nitidez e de qualidade do mundo 3D (ajusta, em mundo.js, e scripts/motor/desempenho.js).
// Abre o jogo, larga uma corrida e desenha quadros com um relógio de mentira, para simular computador lento ou rápido.
// Uso: node scripts/testes/testa-desempenho.js      Sai com erro se algum caso falhar.
require('../monta').escreve(); // o jogo.js não fica no repositório: é montado aqui
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '../..'), tipos = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp4': 'video/mp4' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(RAIZ, u === '/' ? 'index.html' : u); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
(async () => {
  await new Promise(r => srv.listen(0, r)); const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 640, height: 480 } }); p.setDefaultTimeout(180000);
  const erros = []; p.on('pageerror', e => erros.push(e.message)); await p.route(/^(?!http:\/\/localhost)/, r => r.abort());
  await p.addInitScript(() => { const r = requestAnimationFrame.bind(window); window.__raf = true; window.requestAnimationFrame = f => window.__raf ? r(f) : 0; const real = performance.now.bind(performance); window.__t = null; performance.now = () => window.__t === null ? real() : window.__t; });
  await p.goto('http://localhost:' + srv.address().port + '/?perf=1'); await p.waitForFunction(() => window.lbkEval && (() => { try { return lbkEval("state==='title'") } catch (e) { return false } })());
  const R = await p.evaluate(() => {
    window.__raf = false; const E = lbkEval, o = {}; window.__t = performance.now(); R3D.dbg.R.render = () => { }; // só a conta do ajuste interessa: sem desenhar, o teste cabe em um minuto
    // quadros(ms, segundos): desenha quadros espaçados de ms; ms pode ser função da nitidez do momento
    const quadros = (ms, seg) => { for (let t = 0; t < seg * 1000;) { const d = typeof ms === 'function' ? ms(R3D.nitidez) : ms; window.__t += d; t += d; R3D.quadro(); } };
    const zera = q => { E(`CFG.q=${q};delete CFG.aq;AUTOQ=-1;MODE=CFG.mode=0;setQ(qual());NET=null;CH=null;TTM=null;TTS=null;paused=false;newRace()`); for (let i = 0; i < 600 && E('state') !== 'race'; i++)E('update(1/60)'); R3D.auto = true; window.__t += 5000; R3D.quadro(); quadros(16, 3); };
    const ve = () => ({ nit: +R3D.nitidez.toFixed(2), q: E('qual()'), aq: E('CFG.aq') || null, cfg: E('CFG.q') });
    zera(-1); o.inicio = ve(); o.estado = E('state');
    E("state='count'"); quadros(40, 20); o.contagem = ve(); E("state='race'"); quadros(40, 1.5); o.largada = ve(); zera(-1);
    quadros(40, 4); o.lento4s = ve(); quadros(40, 8); o.lento12s = ve(); quadros(40, 30); o.lento42s = ve();
    o.salvo = JSON.parse(localStorage.getItem('lbk3-cfg') || '{}').aq || null;
    quadros(16, 40); o.depoisRapido = ve();
    zera(-1); let sub = 0, ant = R3D.nitidez; const vai = n => n > .8 ? 40 : 16; for (let i = 0; i < 150; i++) { quadros(vai, 1); const n = R3D.nitidez; if (n > ant + .001) sub++; ant = n; } o.oscila = { subidas: sub, ...ve() };
    zera(-1); quadros(16, 3); window.__t += 2000; R3D.quadro(); quadros(16, 5); o.engasgo = ve();
    zera(-1); quadros(16, 3); for (let i = 0; i < 6; i++) { window.__t += 400; R3D.quadro(); quadros(16, 4); } o.engasgosRepetidos = ve();
    zera(-1); quadros(300, 6); o.muitoLento6s = ve();
    zera(1); quadros(40, 60); o.manual = ve();
    zera(-1); E('paused=true'); quadros(40, 20); o.pausado = ve(); E('paused=false');
    zera(-1); R3D.auto = false; quadros(40, 20); o.desligado = ve();
    return o;
  });
  const casos = [
    ['larga na ALTA, nitidez cheia', R.estado === 'race' && R.inicio.nit === 1 && R.inicio.q === 1],
    ['na contagem e nos 2 s depois da largada não mede', R.contagem.nit === 1 && R.contagem.q === 1 && R.largada.nit === 1],
    ['pesado por 4 s: a nitidez cai, a qualidade ainda não', R.lento4s.nit < 1 && R.lento4s.nit >= .7 && R.lento4s.q === 1],
    ['pesado por 12 s: a qualidade automática desce um degrau', R.lento12s.q === 0 || R.lento12s.q === 2],
    ['pesado por 42 s: chega na LEVE e no piso da nitidez', R.lento42s.q === 2 && R.lento42s.nit === .45],
    ['a escolha automática fica guardada no aparelho', !!R.salvo && R.salvo[1] === 2 && R.lento42s.cfg === -1],
    ['sobrou folga: a nitidez volta a 1 (a qualidade fica)', R.depoisRapido.nit === 1 && R.depoisRapido.q === 2],
    ['não oscila: no máximo 5 tentativas de subir em 2 min e meio', R.oscila.subidas <= 5 && R.oscila.nit <= .84],
    ['um engasgo de 2 s não muda nada', R.engasgo.nit === 1 && R.engasgo.q === 1],
    ['engasgos repetidos e espaçados não mudam nada', R.engasgosRepetidos.nit === 1 && R.engasgosRepetidos.q === 1],
    ['muito lento (3 quadros por segundo): reage em 6 s', R.muitoLento6s.nit < 1],
    ['qualidade escolhida na mão não é trocada', R.manual.q === 1 && R.manual.cfg === 1 && R.manual.nit === .45],
    ['jogo pausado não mede', R.pausado.nit === 1 && R.pausado.q === 1],
    ['com ?perf (testes e capturas) fica desligado', R.desligado.nit === 1 && R.desligado.q === 1],
    ['sem erro na página', !erros.length],
  ];
  let ruins = 0; for (const [n, ok] of casos) { if (!ok) ruins++; console.log((ok ? '✓ ' : '✗ ') + n); }
  if (ruins || process.env.VER) console.log(JSON.stringify(R), erros);
  await b.close(); srv.close(); process.exit(ruins ? 1 : 0);
})();
