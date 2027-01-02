// Circuito 11, Minuano (só no Kart 3D): duas voltas pelo centro e pela beira do Taquari com o tempo virando em temporal.
// O traçado sai de circuitos/10-minuano/circuito.py (data11.json e circuito11.json). De 0 a C11.A7 a distância é a mesma da pista 7, então as
// tabelas dela valem sem conta; o contorno do Pirâmide vem da pista 1. O clima fica em circuitos/10-minuano/tempestade.js.
// Mudou aqui: rodar monta.js e gera.js com o número da pista na lista. `id` dá o nome das pastas; `hz` diz de que pista vêm o horizonte e as ruas.
const fs = require('fs'), path = require('path');
module.exports = (s, troca) => {
  const M = JSON.parse(fs.readFileSync(path.join(__dirname, 'circuito.json'), 'utf8')), rel = M.relevo; delete M.relevo;
  const mus = fs.readFileSync(path.join(__dirname, 'musica.js'), 'utf8');
  s = troca(s, 'const CIRCS=[', `// ---------------------------------------------------------------- circuito 11: Minuano (pista 7 até a Júlio e contorno da pista 1)
const C11=${JSON.stringify(M)},c11k=C11.A7-1339.9,c11a=T=>T.filter(r=>Math.max(r[0],r[1])<C11.A7-2),c11s=T=>T.filter(r=>r[4]==='xy'||r[1]<C11.A7-2),
 c11b=T=>T.filter(r=>r[0]>1360&&r[1]<1490).map(r=>[r[0]+c11k,r[1]+c11k].concat(r.slice(2))),c11g=T=>T.filter(r=>r[4]!=='xy'&&r[1]>1350&&r[1]<1488).map(r=>[r[0],r[1]+c11k].concat(r.slice(2)));
const CIRC11={n:'MINUANO',sub:'Benjamin · Parque dos Dick · Taquari · Matriz · Júlio',file:'data11.json',id:11,hz:7,temp:1,km:'4,8 km · 2 voltas · do sol ao temporal',laps:2,winter:1,vmul:[1.7,1.65,1.65],sk:2.4,dmax:1.2,draft:1,svd:45,party:1,
 vary:[[0,C11.L,VPQ,VPQT,.5]],xb:[],fx:FX7.filter(o=>o.s1<C11.A7-2),flatX:[],zebra:CIRC7.zebra.filter(a=>a<C11.A7),veg:[],crowd:[[55,275],[900,1020],[2700,2860],[3690,3760],[4440,4530]],stu:[[300,760],[840,1180],[2480,2900],[3660,3900],[4200,4500]],sz:150,boxs:[420,1210,1900,2560,3320,3960],res:2,tex:140,hill:0,fans:.22,hw2:1,
 cut:CIRC7.cut,logo:CIRC7.logo,SV:c11a(CIRC7.SV).concat(c11b(SV1)),SPEC:CIRC7.SPEC,SIGNS:c11s(CIRC7.SIGNS).concat(c11g(SIGNS1)),LM2:c11s(LM27),PROPS:c11s(PROPS7)};
const CIRCS=[`);
  s = troca(s, 'CIRC8,CIRC9];', 'CIRC8,CIRC9,CIRC11];');
  s = troca(s, 'const A=RELEVOS[CI+1];', 'const A=RELEVOS[CIR.id||CI+1];');
  s = troca(s, 'const RELEVOS={', `const RELEVOS={11:${JSON.stringify(rel)},`);
  s = troca(s, 'ALTURAS[CI]', 'ALTURAS[CIR.id?CIR.id-1:CI]'); s = troca(s, 'function altN(q,i){', 'ALTURAS[10]=ALTURAS[6];function altN(q,i){'); // mesmos prédios da pista 7, na mesma ordem
  s = troca(s, '//M7>', mus + '\n//M7>');
  s = troca(s, 'Os 9 circuitos em ordem', 'Os 10 circuitos em ordem');
  return s;
};
