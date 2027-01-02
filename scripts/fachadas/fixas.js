// Fachadas fixas: cada endereço da cidade tem um desenho só, em todas as pistas (regra de Jader, 29 dez 2026).
// O dono de um endereço é a primeira pista (1 a 7) que passa na frente dele (ou a mais próxima); as outras mostram o prédio do dono, com a pintura do dono.
// Rode depois de gera.js: node scripts/fachadas/fixas.js && node scripts/fachadas/fixas.js manter
// (a segunda passada tira os prédios que o próprio dono já não mostra, porque o do vizinho ficou no lugar); confira com scripts/testes/testa-fachadas.js
// Sai em pistas/fixas/: donos.json (eixo das pistas donas) e N.json (prédios de outras pistas que a pista N mostra).
const fs = require('fs'), path = require('path'), zlib = require('zlib'), R = path.join(__dirname, '../..'), OUT = path.join(R, 'pistas/fixas');
const DONAS = [1, 2, 3, 4, 5, 6, 7], VE = 150, EXTRA = { 18: { 8: 12 }, 19: { 8: 14 } }; // EXTRA: pista nova que divide um trecho com outra que não é dona (a 18 e a 12 na Arnoldo Uhry, a 19 e a 14 na Av. dos Ipês). {código livre de 8 a 9: pista que empresta os prédios da beira da rua dela}
const EMP = [...new Set(Object.values(EXTRA).flatMap(o => Object.values(o)))]; // VE: até onde, a partir do eixo, a outra pista mostra o prédio do dono
const le = n => JSON.parse(fs.readFileSync(path.join(R, `data${n === 1 ? '' : n}.json`), 'utf8')).tk.map(r => [r[0], r[1]]);
(async () => {
  const todas = fs.readdirSync(R).map(f => /^data(\d*)\.json$/.exec(f)).filter(Boolean).map(m => +(m[1] || 1)).sort((a, b) => a - b), T = {}, usa = {}; for (const n of todas) T[n] = le(n);
  const perto = (A, x, y, r) => A.some(p => Math.abs(p[0] - x) < r && Math.hypot(p[0] - x, p[1] - y) < r);
  for (const n of todas) usa[n] = DONAS.filter(d => d !== n && T[n].some((p, i) => i % 4 === 0 && perto(T[d], p[0], p[1], VE)));
  const manter = process.argv[2] === 'manter'; fs.mkdirSync(OUT, { recursive: true }); if (!manter) for (const f of fs.readdirSync(OUT)) fs.unlinkSync(path.join(OUT, f));
  const donos = { eixo: {} }; for (const d of DONAS) donos.eixo[d] = T[d].filter((_, i) => i % 3 === 0).flatMap(p => [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10]); fs.writeFileSync(path.join(OUT, 'donos.json'), JSON.stringify(donos)); if (!manter) for (const n of todas) fs.writeFileSync(path.join(OUT, n + '.json'), '{"alt":[],"g":[]}');
  const { b } = await require('../abre')(8399, false), saida = {}, fila = [...DONAS, ...EMP]; const um = async d => { const p = await b.newPage(); p.on('console', m => { if (/fixas|fachadas|error/i.test(m.type() + m.text()) && !/404/.test(m.text())) console.log(' >', m.text().slice(0, 300)); }); await p.addInitScript('window.LBK_JA=1');
    await p.goto('http://localhost:8399/?perf=auto'); await p.waitForFunction(() => window.lbkEval && window.KG && window.R3D && R3D.on && KG.state !== 'load' && !document.getElementById('load') && R3D.marcos, null, { timeout: 40000 });
    if (d !== 1) { await p.evaluate(`R3D.marcos=null;window.__ok=0;lbkEval("(async()=>{const i=CIRCS.findIndex(c=>c.id===${d});await loadCircuit(i<0?${d - 1}:i);newRace();window.__ok=1})()")`); await p.waitForFunction(() => window.__ok && R3D.marcos, null, { timeout: 60000 }); }
    let man = JSON.parse(fs.readFileSync(path.join(R, `pistas/c${d}/fachadas.json`), 'utf8')); if (typeof man.z === 'string') man = JSON.parse(zlib.inflateSync(Buffer.from(man.z, 'base64')).toString());
    const vis = todas.filter(n => n !== d && (usa[n].includes(d) || Object.values(EXTRA[n] || {}).includes(d))).map(n => T[n].filter((_, i) => i % 6 === 0));
    const g = await p.evaluate(([m, d, vis, VE]) => {
      const { FAC, FARF, EDG } = KG, PLN = R3D.marcos.PLN, F = [...FAC, ...FARF], B = new Map(), r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1e3) / 1e3, r4 = v => Math.round(v * 1e4) / 1e4, lets = new Map(); let ix = 0;
      for (const s of m.s || []) { if (!lets.has(s[0])) lets.set(s[0], []); lets.get(s[0]).push(s.slice(1).map(r4)); }
      F.forEach((f, n) => { const a = m.f[ix++]; let w = null; if (a >= 0) { w = [a, m.f[ix], m.f[ix + 1], m.f[ix + 2], m.f[ix + 3]]; ix += 4; }
        if (f.k || f.far || f.some3 || f.tr || f.nx === undefined || f.bi === undefined && !(f.cb >= 0) || PLN.sai.has(f)) return; const k = f.bi !== undefined ? 'b' + f.bi : 'c' + f.cb; if (!B.has(k)) B.set(k, []);
        const E = f.eid !== undefined ? EDG[f.eid] : null, o = { x1: r3(f.x1), y1: r3(f.y1), x2: r3(f.x2), y2: r3(f.y2), zb: r2(f.zb), zt: r2(f.zt), u0: r2(f.u0), u1: r2(f.u1), nx: r4(f.nx), ny: r4(f.ny), col: f.col }; if (w) o.m = w; if (f.sty) o.sty = f.sty; if (f.telha != null) o.telha = f.telha; if (f.shop) o.shop = 1; if (f.st) o.st = f.st; if (f.eid !== undefined) o.ei = f.eid; if (E && E.sg.length && E.pc.length > 1) o.jt = 1; // peças da mesma parede com letreiro ficam na mesma altura
        if (m.r && m.r[n]) o.r = m.r[n]; if (lets.has(n)) o.s = lets.get(n); B.get(k).push(o); });
      const out = []; for (const l of B.values()) { if (!l.some(f => f.m) || PLN.dono(l) !== d) continue; let x = 0, y = 0; for (const f of l) { x += (f.x1 + f.x2) / 2 / l.length; y += (f.y1 + f.y2) / 2 / l.length; } if (vis.some(A => A.some(q => Math.hypot(q[0] - x, q[1] - y) < VE + 20))) out.push(l); } return out; }, [man, d, vis, VE]);
    saida[d] = { alt: man.alt, g }; console.log('pista', d, g.length, 'prédios'); await p.close(); };
  await Promise.all([0, 1, 2, 3].map(async () => { while (fila.length) await um(fila.shift()); })); // quatro por vez
  for (const n of todas) { // um arquivo por pista, só com os prédios que ela mostra
    const alt = [], g = []; for (const d of DONAS) if (d !== n && usa[n].includes(d)) { const A = T[n].filter((_, i) => i % 4 === 0), l = saida[d].g.filter(l => { let x = 0, y = 0; for (const f of l) { x += (f.x1 + f.x2) / 2 / l.length; y += (f.y1 + f.y2) / 2 / l.length; } return perto(A, x, y, VE + 10); }); if (!l.length) continue; saida[d].alt.forEach((v, i) => alt[d * 100 + i] = v); g.push(...l.map(k => [d, k])); } // folha i da pista d = código d*100+i
    const ex = {}, pasta = {}; for (const [c, d] of Object.entries(EXTRA[n] || {})) { // só os lotes com parede a menos de 45 m do eixo da pista que empresta (a mesma conta de dono() em marcos.js)
      const E = T[d].filter((_, i) => i % 3 === 0).map(p => [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10]), A = T[n].filter((_, i) => i % 4 === 0), de = (x, y) => { let m = 1e9; for (const p of E) m = Math.min(m, Math.hypot(p[0] - x, p[1] - y)); return m; };
      const l = saida[d].g.filter(l => { let x = 0, y = 0, v = 1e9; for (const f of l) { x += (f.x1 + f.x2) / 2 / l.length; y += (f.y1 + f.y2) / 2 / l.length; for (const t of [0, .25, .5, .75, 1]) v = Math.min(v, de(f.x1 + (f.x2 - f.x1) * t, f.y1 + (f.y2 - f.y1) * t)); } return v < 45 && perto(A, x, y, VE + 10); });
      saida[d].alt.forEach((v, i) => alt[c * 100 + i] = v); g.push(...l.map(k => [+c, k])); ex[c] = E.flat(); pasta[c] = d; }
    const f = path.join(OUT, n + '.json'); fs.writeFileSync(f, JSON.stringify({ z: zlib.deflateSync(JSON.stringify(Object.keys(ex).length ? { alt, g, ex, pasta } : { alt, g }), { level: 9 }).toString('base64') })); console.log('  usa', n, g.length, 'prédios', Math.round(fs.statSync(f).size / 1024) + ' KB'); }
  await b.close(); process.exit();
})().catch(e => { console.log('FALHA', e.message); process.exit(1); });
