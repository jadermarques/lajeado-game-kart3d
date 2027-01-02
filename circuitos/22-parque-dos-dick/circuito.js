// Pista 22, "Parque dos Dick": o Parque Professor Theobaldo Dick, no centro de Lajeado, misturado com as ruas em volta.
// Larga na Rua Santos Filho, na frente do letreiro de Lajeado com o coração, contorna o lago pela margem leste, entra na trilha da
// mata, sai pelo estacionamento para a Rua João Abott, dá a volta na quadra do centro (Pinheiro Machado e Benjamin Constant, na
// frente do Hospital Bruno Born), volta pela Santos Filho, contorna a rótula, corta o gramado sul pela pista de corrida, passa ao
// lado das quadras de areia e da concha acústica e fecha em volta do ginásio. Traçado, lago, arroio e relevo: circuitos/22-parque-dos-dick/circuito.py.
// `parque` liga os sons e o piso do parque (circuitos/21-parque-do-engenho/engenho.js); `dick` troca o cenário do Engenho pelo do Parque dos Dick (dick.js)
// e devolve postes, fios e zebras aos trechos de rua. `pq` = trechos da volta que são dentro do parque.
const fs = require('fs'), path = require('path');
module.exports = (s, troca) => {
  const M = JSON.parse(fs.readFileSync(path.join(__dirname, 'circuito.json'), 'utf8')), rel = M.relevo; delete M.relevo;
  // clareiras [x, y, raio]: onde não entra árvore (skate, quadras de areia, campo, pracinha, quiosque, letreiro, concha, ginásio, rótula e o lago)
  M.limpa = [[-403, 505, 27], [-566, 476, 13], [-548, 470.5, 13], [-478, 486, 19], [-492, 530, 29], [-462, 524, 29], [-432, 518, 29], [-352, 488, 13], [-507, 487, 11], [-565, 436, 17], [-601, 552, 13], [-634, 529, 30], [-670, 526, 30], [M.rot[0], M.rot[1], 15],
    [M.rodaXY[0], M.rodaXY[1], 34], [-585, 340, 45], [-600, 280, 26], [-590, 405, 24]];
  M.subida = M.smata; M.roda = M.estac; // nomes que circuitos/21-parque-do-engenho/engenho.js usa para saber onde é mata fechada (sem pato)
  const mus = fs.readFileSync(path.join(__dirname, 'musica.js'), 'utf8'), pq = M.pq, [a, b] = pq;
  s = troca(s, 'const CIRCS=[', `// ---------------------------------------------------------------- circuito 22: Parque dos Dick
const C22=${JSON.stringify(M)};
const CIRC22={n:'PARQUE DOS DICK',sub:'Letreiro de Lajeado · lago · mata · Benjamin · pista de corrida · ginásio',file:'data22.json',id:22,hz:22,casas:1,parque:C22,dick:1,limpaXY:C22.limpa,mata3:[],nomes:[[0,C22.slago,'RUA SANTOS FILHO'],[C22.slago,C22.smata,'MARGEM DO LAGO'],[C22.smata,C22.estac,'TRILHA DA MATA'],[C22.estac,C22.abott,'ESTACIONAMENTO DO PARQUE'],[C22.abott,C22.pinheiro,'RUA JOÃO ABOTT'],[C22.pinheiro,C22.benj,'RUA PINHEIRO MACHADO'],[C22.benj,C22.santos,'AV. BENJAMIN CONSTANT'],[C22.santos,C22.sul,'RUA SANTOS FILHO'],[C22.sul,C22.corrida,'GRAMADO DO PARQUE'],[C22.corrida,C22.sconcha,'PISTA DE CORRIDA'],[C22.sconcha,C22.schmatz,'CONCHA ACÚSTICA'],[C22.schmatz,C22.sthal,'RUA NORBERTO D. SCHMATZ'],[C22.sthal,C22.santos2,'RUA ROBERTO STHALSCHMIDT'],[C22.santos2,C22.L+2,'RUA SANTOS FILHO']],km:'${(M.L / 1000).toFixed(1).replace('.', ',')} km por volta · 3 voltas · parque, lago e a quadra do centro',laps:3,vmul:[1.6,1.55,1.55],sk:2,dmax:1.25,draft:1,svd:45,party:1,
 cobble:[[0,${a[0]}],[C22.rotula-50,${b[0]}],[${b[1]},C22.L+2]],gravel:[[${a[0]},C22.smata,0],[C22.smata,C22.estac,1],[C22.estac,${a[1]},0],[${b[0]},C22.corrida,0],[C22.corrida,${b[1]},3]],wood:C22.pontes.map(c=>[c-7,c+7]),hump:C22.pontes.map(c=>[c-15,c-5,c+5,c+15,1.1]),vary:[[0,C22.L,VPQ,VPQT,0]],xb:[],flatX:[],zebra:[],veg:[],crowd:[[C22.benj+40,C22.benj+120],[C22.santos+30,C22.santos+100]],stu:[],sz:40,boxs:[300,640,980,1380,1760],res:2,tex:140,hill:0,fans:.14,hw2:1,
 SV:[],SPEC:{},SIGNS:[],LM2:[['RUA JOÃO ABOTT',C22.abott+60,1],['RUA PINHEIRO MACHADO',C22.pinheiro+50,-1],['AV. BENJAMIN CONSTANT',C22.benj+60,1],['RUA SANTOS FILHO',C22.santos+60,-1],['RUA NORBERTO D. SCHMATZ',C22.schmatz+30,1]],PROPS:[]};
const CIRCS=[`);
  const n0 = s.length; s = s.replace(/(CIRC5,CIRC6,CIRC7(?:,CIRC\d+)*)\];/, '$1,CIRC22];'); if (s.length === n0) throw Error('lista CIRCS mudou');
  s = troca(s, 'const RELEVOS={', `const RELEVOS={V22:${JSON.stringify(rel)},`);
  s = troca(s, '//M7>', mus + '\n//M7>');
  s = s.replace(/Os (\d+) circuitos em ordem/, (m, n) => `Os ${+n + 1} circuitos em ordem`);
  // nas ruas desta pista a plateia da largada e a mureta voltam ao normal; no parque continuam como na pista 21
  s = troca(s, '(((s-S0+L*1.5)%L)-L/2)<(CIR.parque?17:40);if(!near', '(((s-S0+L*1.5)%L)-L/2)<(CIR.parque?CIR.dick?24:17:40);if(!near');
  s = troca(s, 'const c=GR[q[2]|0];', 'const c=GR[q[2]|0]||GR[1];'); // desenho 2D de apoio: a pista de corrida (tipo 3) usa a cor do saibro
  return s;
};
