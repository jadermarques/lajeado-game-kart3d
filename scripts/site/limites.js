// Mede a volta de referência (o computador sozinho na pista, a mesma do ouro no contra o relógio) em cada pista e cilindrada
// e grava scripts/site/limites.json, que os recordes da cidade usam para recusar tempo impossível.
// Rodar em toda pista nova e quando a velocidade dos karts mudar:  node scripts/site/limites.js   (CORRE=1 compara com corridas simuladas)
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright'), RAIZ = path.join(__dirname, '../..');
const TIPO = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const srv = http.createServer((q, r) => { const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TIPO[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
(async () => {
  await new Promise(r => srv.listen(0, r)); const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log('erro na página:', e.message));
  await p.addInitScript(() => { const r = window.requestAnimationFrame; window.__raf = true; window.requestAnimationFrame = f => window.__raf ? r(f) : 0; });
  await p.goto('http://localhost:' + srv.address().port + '/?perf=1'); await p.waitForFunction(() => window.lbkEval && (() => { try { return lbkEval("state==='title'"); } catch (e) { return false; } })(), null, { timeout: 180000 });
  await p.evaluate(() => { window.__raf = false; }); const N = await p.evaluate(() => lbkEval('CIRCS.length')), R = [];
  for (let ci = 0; ci < N; ci++) {
    await p.evaluate(ci => lbkEval('loadCircuit(' + ci + ')'), ci); const o = await p.evaluate(() => lbkEval(`({n:CIR.n.replace(/^CIRCUITO (D[AEO]S? )?/,''),laps:CIR.laps,ref:[0,1,2].map(c=>{cc=c;CH=null;NET=null;TTM=null;newRace();const S=simStart();S.k.tb=0;for(let i=0;i<4000&&!S.done;i++)simRun(S,400);return S.best?Math.round(S.best*1000):0})})`));
    if (o.ref.some(t => !t)) throw Error('volta sem fim em ' + o.n); R.push(o);
    if (process.env.CORRE) { const c = await p.evaluate(() => lbkEval(`[0,1,2].map(c=>{cc=c;newRace();PERF.auto=true;for(let i=0;i<60*900&&state!=='result';i++)update(1/60);const f=Math.min(...KARTS.filter(k=>k.fin).map(k=>k.fin)),v=Math.min(...KARTS.flatMap(k=>k.laps));PERF.auto=false;return[f,v]})`)); console.log(o.n, o.laps, c.map((x, i) => `corrida ${(x[0] * 1000 / o.ref[i] / o.laps).toFixed(3)} volta ${(x[1] * 1000 / o.ref[i]).toFixed(3)}`).join(' | ')); }
    else console.log(o.n, o.laps, o.ref.join(' '));
  }
  fs.writeFileSync(path.join(__dirname, 'limites.json'), JSON.stringify(R).replace(/\},/g, '},\n') + '\n'); await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
