// Corrida gravada: prova que uma mudança de organização ou de desempenho não mexeu na corrida.
// Em cada pista e cilindrada o computador corre com o sorteio fixo; tempos, ordem de chegada e saúde têm de sair iguais aos
// de scripts/testes/corridas.json.  Uso: node scripts/testes/testa-corrida.js [pistas pela ordem do menu: 1,2,20]   (todas: uns 4 min; 15+ = da 15 em diante)
// Mudou de propósito a física, os rivais ou uma pista? Grave de novo só o que mudou:  node scripts/testes/testa-corrida.js grava 1,20
require('../monta').escreve(); // o jogo.js não fica no repositório: é montado aqui
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright'), RAIZ = path.join(__dirname, '../..'), ARQ = path.join(__dirname, 'corridas.json');
const A = process.argv.slice(2), GRAVA = A[0] === 'grava'; if (GRAVA) A.shift(); const QUAL = process.env.Q, TIPO = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const srv = http.createServer((q, r) => { const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TIPO[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
(async () => {
  await new Promise(r => srv.listen(0, r)); const b = await chromium.launch(), abre = async () => {
    const p = await b.newPage({ viewport: { width: 320, height: 280 } }); p.setDefaultTimeout(240000); p.on('pageerror', e => { console.log('erro na página:', e.message); falhas++; }); await p.route(/^(?!http:\/\/localhost)/, r => r.abort());
    // o sorteio vira uma conta repetível, e o relógio da página não interfere: a corrida anda de 1/60 em 1/60
    await p.addInitScript(() => { const r = window.requestAnimationFrame; window.__raf = true; window.requestAnimationFrame = f => window.__raf ? r(f) : 0; let z = 1; window.__sorte = n => { z = n; }; Math.random = () => { z = z + 0x6D2B79F5 | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; });
    await p.goto('http://localhost:' + srv.address().port + '/?perf=1'); await p.waitForFunction(() => window.lbkEval && (() => { try { return lbkEval("state==='title'"); } catch (e) { return false; } })()); await p.evaluate(() => { window.__raf = false; }); return p; };
  let falhas = 0; const TEM = fs.existsSync(ARQ) ? JSON.parse(fs.readFileSync(ARQ, 'utf8')) : {}, p0 = await abre(), ids = await p0.evaluate(() => lbkEval("CIRCS.map((c,i)=>[c.id===undefined?i+1:c.id||i+1,c.n])")); await p0.close();
  const fila = /\+$/.test(A[0]) ? ids.map((_, i) => i).slice(parseInt(A[0]) - 1) : A[0] ? A[0].split(',').map(n => n - 1) : ids.map((_, i) => i);
  const um = async () => { for (let ci; (ci = fila.shift()) !== undefined;) { const p = await abre(), k = ids[ci][1]; if (QUAL) await p.evaluate(q => lbkEval(`CFG.q=${q};setQ(qual())`), QUAL);
    await p.evaluate(ci => lbkEval(`loadCircuit(${ci})`), ci); await p.waitForTimeout(300); const o = [];
    for (let c = 0; c < 3; c++) o.push(await p.evaluate(([c]) => { __sorte(1000 + c); return lbkEval(`(()=>{cc=${c};CH=null;NET=null;TTM=null;time=0;newRace();PERF.auto=true;let i=0;for(;i<60*900&&state!=='result';i++)update(1/60);PERF.auto=false;return KARTS.map(k=>[k.ci,k.fin?Math.round(k.fin*1000):0,Math.round((k.sd===undefined?1:k.sd)*1000)]).sort((a,b)=>(a[1]||1e9)-(b[1]||1e9))})()`); }, [c]));
    await p.close(); const t = o.map(r => (r.find(x => x[1]) || [0, 0])[1] / 1000); if (GRAVA || !TEM[k]) { if (!GRAVA) { console.log('SEM GRAVAÇÃO', ci + 1, k); falhas++; } TEM[k] = GRAVA ? o : undefined; if (GRAVA) console.log('gravada', ci + 1, k, t.join(' / ')); continue; }
    const dif = o.map((r, c) => JSON.stringify(r) === JSON.stringify(TEM[k][c])); if (dif.every(Boolean)) console.log('igual', ci + 1, k, t.join(' / ')); else { falhas++; dif.forEach((v, c) => v || console.log('MUDOU', ci + 1, k, [50, 100, 150][c] + 'cc', JSON.stringify(TEM[k][c]), '->', JSON.stringify(o[c]))); } } };
  await Promise.all([um(), um(), um(), um()]); if (GRAVA) fs.writeFileSync(ARQ, '{\n' + ids.map(i => i[1]).concat(Object.keys(TEM).filter(k => !ids.some(i => i[1] === k))).filter(k => TEM[k]).map(k => JSON.stringify(k) + ':' + JSON.stringify(TEM[k])).join(',\n') + '\n}\n');
  await b.close(); srv.close(); console.log(falhas ? falhas + ' diferença(s)' : 'a corrida é a mesma'); process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
