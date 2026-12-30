// Guarda, para horizonte.py e ruas.py, a pista e as paredes que o jogo já tem em cada circuito.
// node scripts/coleta.js <pasta> [circuitos]  ->  <pasta>/pista1.json ... pista7.json
const fs = require('fs'), path = require('path'), S = process.argv[2], quais = process.argv.slice(3).map(Number);
(async () => {
  const { b, p } = await require('./abre')(+(process.env.PT || 8124));
  for (const c of quais.length ? quais : [1, 2, 3, 4, 5, 6, 7]) {
    const r = await p.evaluate(`(async()=>{const k=__ev('CIRCS.findIndex(q=>q.id===${c})');await __ev('loadCircuit('+(k>=0?k:${c - 1})+')');return __ev(\`JSON.stringify({T:Array.from({length:N},(_,i)=>[i*DS,+TX[i].toFixed(2),+TY[i].toFixed(2),+ELV[i].toFixed(2),HMP?+HMP[i].toFixed(2):0,0,0,HWA[i],WLA[i],WRA[i],TLA[i],TRA[i]].map(v=>+(+v).toFixed(2))),laco:!P2P,box:D.box,P:FAC.filter(f=>!f.k&&f.zt>2.2).map(f=>[+((f.x1+f.x2)/2).toFixed(1),+((f.y1+f.y2)/2).toFixed(1),+f.x1.toFixed(1),+f.y1.toFixed(1),+f.x2.toFixed(1),+f.y2.toFixed(1),+f.zt.toFixed(1),0]),B:(CTB&&CTB.B||[]).filter(b=>b.q).map(b=>b.q),grav:CIR.gravel||[],cob:CIR.cobble||[],bank:CIR.bank||[],over:CIR.over||0})\`)})()`);
    fs.writeFileSync(path.join(S, `pista${c}.json`), r); console.log(c, r.length >> 10, 'KB');
  }
  await b.close(); process.exit();
})();
