// Teto de peso da cena: conta triângulos e chamadas de desenho em 4 pontos de cada pista, na LEVE e na ALTA.
// Uso: node scripts/testes/testa-peso.js [pistas, ex.: 1,5,18 ou 11+]      Sai com erro se alguma pista passar do teto.
// A conta não depende da placa de vídeo. Pista nova que passar do teto precisa ser aliviada, não o teto levantado.
require('../monta').escreve(); // o jogo.js não fica no repositório: é montado aqui
const TETO = { LEVE: [620, 460], ALTA: [1250, 800] }; // mil triângulos, chamadas
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const RAIZ = process.env.RAIZ || path.join(__dirname, '../..'), tipos = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') u = '/index.html'; fs.readFile(path.join(RAIZ, u), (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': tipos[path.extname(u)] || 'application/octet-stream' }); r.end(b); }); });
(async () => {
  await new Promise(r => srv.listen(0, r)); const b = await chromium.launch(), erros = []; let ruim = 0;
  const abre = async () => {
    const c = await b.newContext({ viewport: { width: 400, height: 330 } }), p = await c.newPage(); p.setDefaultTimeout(120000); p.on('pageerror', e => erros.push(e.message)); await p.route(/^(?!http:\/\/localhost)/, r => r.abort());
    await p.addInitScript(() => { const r = requestAnimationFrame.bind(window); window.__raf = true; window.requestAnimationFrame = f => window.__raf ? r(f) : 0; });
    await p.goto('http://localhost:' + srv.address().port + '/?perf=1'); await p.waitForFunction(() => window.lbkEval && (() => { try { return lbkEval("state==='title'"); } catch (e) { return false; } })()); await p.evaluate(() => { window.__raf = false; }); return p;
  };
  let p = await abre(); const n = await p.evaluate(() => lbkEval('CIRCS.length')); await p.close();
  const fila = /\+$/.test(process.argv[2]) ? [...Array(n).keys()].slice(parseInt(process.argv[2]) - 1) : process.argv[2] ? process.argv[2].split(',').map(x => x - 1) : [...Array(n).keys()];
  const um = async () => { for (let ci; (ci = fila.shift()) !== undefined;) {
    const p = await abre(); const o = await p.evaluate(async ci => {
      const E = lbkEval; E(`NET=null;CH=null;TTM=null;CI=${ci}`); const L = E(`loadCircuit(${ci})`); if (L && L.then) await L; E('newRace();PERF.auto=true');
      const info = R3D.dbg.R.info.render, o = { LEVE: [0, 0], ALTA: [0, 0] }; R3D.auto = false; for (let i = 0; i < 900 && E('state') !== 'race'; i++) E('update(1/60)');
      for (const s of [2, 15, 15, 15]) { E(`for(let i=0;i<${s * 60}&&state==='race';i++)update(1/60)`); for (const [k, q] of [['LEVE', 2], ['ALTA', 1]]) { E(`CFG.q=${q};setQ(${q})`); R3D.quadro(); R3D.quadro(); o[k][0] = Math.max(o[k][0], Math.round(info.triangles / 1000)); o[k][1] = Math.max(o[k][1], info.calls); } }
      return o;
    }, ci);
    const mal = Object.entries(o).filter(([k, v]) => v[0] > TETO[k][0] || v[1] > TETO[k][1]); if (mal.length) ruim++;
    console.log(mal.length ? 'PASSOU DO TETO' : 'ok', 'pista', ci + 1, Object.entries(o).map(([k, v]) => `${k} ${v[0]} mil tri ${v[1]} ch`).join(' | ')); await p.close();
  } };
  await Promise.all(Array.from({ length: 4 }, um)); await b.close(); srv.close(); for (const e of erros) console.log('ERRO', e); process.exit(ruim || erros.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
