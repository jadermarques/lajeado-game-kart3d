// A música da pista começa na tela de montagem e não para até a corrida; as fotos dos pilotos ficam prontas antes da contagem.
// Uso: node scripts/testes/testa-largada.js [pasta] [pista, contada do 0]   (uns 35 s; precisa do Playwright)
require('../monta').escreve(); // o jogo.js não fica no repositório: é montado aqui
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const RAIZ = path.resolve(process.argv[2] || path.join(__dirname, '../..')), CI = +(process.argv[3] || 1);
const TIPO = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(RAIZ, u === '/' ? 'index.html' : u); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TIPO[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
(async () => {
  await new Promise(r => srv.listen(0, r)); const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 320, height: 240 } }); p.setDefaultTimeout(90000);
  const erros = []; p.on('pageerror', e => erros.push(e.message)); await p.route(/^(?!http:\/\/localhost)/, r => r.abort());
  await p.goto(`http://localhost:${srv.address().port}/?perf=auto`); await p.waitForFunction(() => window.lbkEval && (() => { try { return lbkEval("state==='title'"); } catch (e) { return false; } })());
  await p.evaluate(async ci => {
    const E = lbkEval; E('if(window.LBKM)LBKM.filme=false;audioInit();music=true;musSetup(AC,mG)'); const X = E('AC');
    // o silêncio é medido na linha do áudio, que não trava junto com o jogo
    const fonte = "registerProcessor('silencio',class extends AudioWorkletProcessor{constructor(){super();this.q=null}process(i){const c=i[0][0];let m=0;if(c)for(const v of c)m=Math.max(m,Math.abs(v));if(m<.0006){if(this.q===null)this.q=currentTime}else if(this.q!==null){if(currentTime-this.q>.3)this.port.postMessage([this.q,currentTime]);this.q=null}return true}})";
    await X.audioWorklet.addModule(URL.createObjectURL(new Blob([fonte], { type: 'text/javascript' }))); const w = new AudioWorkletNode(X, 'silencio'); E('mG').connect(w); w.connect(X.destination);
    const T = window.__t = { sil: [], ev: {}, foto: 0 }; w.port.onmessage = e => T.sil.push(e.data);
    const f = R3D.dbg.R.readRenderTargetPixels; R3D.dbg.R.readRenderTargetPixels = function (...a) { if (['count', 'race'].includes(E('state'))) T.foto++; return f.apply(this, a); };
    setInterval(() => { const s = E('state'); if (!(s in T.ev)) T.ev[s] = [X.currentTime, E('MU.key')]; }, 20); E(`cc=1;sel=0;e1Corre(${ci})`);
  }, CI);
  await p.waitForFunction(() => lbkEval("state==='race'&&raceT>2"));
  const r = await p.evaluate(async () => { const E = lbkEval, b = E('MU.bus'); const o = { ...__t }; E("MU.end=null;state='select';pick=0;musicTick()"); o.trocou = E('MU.bus') !== b && E('MU.key') === 't0'; await new Promise(q => setTimeout(q, 400)); o.antiga = b.gain.value; return o; });
  const buracos = r.sil.filter(([a, z]) => z > r.ev.loading[0]); let mau = 0; const t = (ok, n) => { console.log(ok ? 'ok ' : 'ERRO', n); if (!ok) mau++; };
  t(!buracos.length, 'sem buraco na música entre a montagem e a corrida ' + JSON.stringify(buracos.map(([a, z]) => +(z - a).toFixed(1))));
  t(r.ev.count[1] === 't' + CI, 'a contagem já começa com a música da pista (' + r.ev.count[1] + ')');
  t(!r.foto, 'nenhuma foto de piloto tirada com a corrida andando (' + r.foto + ')'); t(r.trocou && r.antiga < .01, 'ao trocar de trilha a antiga se cala'); t(!erros.length, 'sem erro na página ' + erros);
  await b.close(); srv.close(); process.exit(mau ? 1 : 0);
})();
