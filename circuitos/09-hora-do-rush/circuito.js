// Circuito 9, Hora do Rush (só no Kart 3D): a volta da pista 3 (Taquari) sem o quarteirão da Praça da Matriz, no fim da
// tarde, com trânsito de verdade na ponte, na BR-386 e na Alberto Pasqualini (scripts/motor/transito.js).
// O traçado sai de circuitos/09-hora-do-rush/circuito.py (data9.json e circuito9.json). Mudou aqui: rodar monta.js e gera.js 9.
const fs = require('fs'), path = require('path');
module.exports = (s, troca) => {
  const M = JSON.parse(fs.readFileSync(path.join(__dirname, 'circuito.json'), 'utf8')), rel = M.relevo; delete M.relevo;
  const mus = fs.readFileSync(path.join(__dirname, 'musica.js'), 'utf8');
  s = troca(s, 'const CIRCS=[', `// ---------------------------------------------------------------- circuito 9: Hora do Rush (pista 3 sem a Praça da Matriz)
const C9=${JSON.stringify(M)},c9=s=>s<=C9.a?s:s>=C9.b?s-C9.corte:null;
const c9F=T=>T.map(r=>{const a=c9(r[0]),b=c9(r[1]);return a==null||b==null?null:[a,b].concat(r.slice(2))}).filter(Boolean);   // [s0,s1,...]
const c9P=T=>T.map(r=>{if(r[4]==='xy')return r;const a=c9(r[1]);return a==null?null:[r[0],a].concat(r.slice(2))}).filter(Boolean); // [nome,s,...]
const c9H=h=>h.slice(0,4).map(c9).concat(h.slice(4));
// trânsito (scripts/motor/transito.js): [início, fim, tipo, faixas]; tipo 0 = avenida (carros e motos), 1 = rodovia (caminhões, ônibus e carros).
// Fica só onde a pista é larga; some antes do retorno apertado depois da ponte e na alça do viaduto, como na rua de verdade:
// quem está na rodovia segue reto para Estrela ou para Soledade, e o kart é que sai dela.
const C9T=[[40,760,0,[-.5,.5]],[3150,3430,1,[-.6,0,.6]],[4325,6765,1,[-.6,0,.6]]]; // faixas em fração da meia largura do asfalto
const CIRC9={n:'HORA DO RUSH',sub:'Benjamin · Taquari · Ravan · Ponte · BR-386 · Pasqualini',file:'data9.json',km:'7,4 km · volta única · trânsito na pista',laps:1,rush:1,traf:C9T,vmul:[1.83,1.782,1.782],draft:1,svd:45,dusk:1,
 vary:[[660,c9(2560),VPQ,VPQT,.34],[c9(7470),C9.L,VPQ,VPQT,.34],[0,660,VPQ,VPQT,.34],[c9(2560),c9(7470),VBR,VBRT,.08]],sz:640,boxs:[1100,1700,2300,2900,3450,4200,5000,5800,6600,7300].map(c9).concat(300),res:2,tex:140,hill:0,fans:.2,hw2:1,
 hump:[[3392,3527,3727,3852,8],[4720,4845,5045,5180,8]].map(c9H),wide:[[c9(2380),c9(3050)]],flatX:[[C9.a-20,c9(2450)]],
 SV:c9F(SV3),SPEC:SPEC3,SIGNS:c9P(SIGNS3),LM2:c9P(LM23),PROPS:c9P(PROPS3),cut:['POSTO VALEIRO','RAVAN','PARQUE BEIRA RIO','PRAÇA DA MATRIZ','IGREJA MATRIZ']};
const CIRCS=[`);
  s = troca(s, 'CIRC7,CIRC8];', 'CIRC7,CIRC8,CIRC9];');
  s = troca(s, 'const RELEVOS={', `const RELEVOS={9:${JSON.stringify(rel)},`);
  // tabuleiro da ponte do Taquari: o da pista 3, na posição nova
  s = troca(s, 'function pontes3D(N,DS){', 'PONTES3D[9]=PONTES3D[3].map(([a,b,T])=>[c9(a),c9(b),T]);function pontes3D(N,DS){');
  s = troca(s, 'function altN(q,i){', 'ALTURAS[8]=ALTURAS[2];function altN(q,i){'); // mesmos prédios da pista 3, na mesma ordem
  s = troca(s, '//M7>', mus + '\n//M7>');
  s = troca(s, 'Os 8 circuitos em ordem', 'Os 9 circuitos em ordem');
  return s;
};
