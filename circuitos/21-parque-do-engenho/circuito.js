// Pista 21, "Parque do Engenho": volta só por dentro do Parque Municipal Schlabitz, o Parque do Engenho, em Lajeado.
// Contorna o lago, entra na mata do Arroio do Engenho, sobe a encosta, desce o acesso calçado e passa ao lado da roda d'água.
// Traçado, lago, arroio e relevo em data21.json (circuitos/21-parque-do-engenho/circuito.py). Não há rua nem carro: o piso é brita, chão batido, paralelepípedo e madeira.
// `parque` liga o cenário (engenho.js, na raiz) e os sons (circuitos/21-parque-do-engenho/engenho.js), e desliga postes, fios e o resto do que é rua.
const fs = require('fs'), path = require('path');
module.exports = (s, troca) => {
  const M = JSON.parse(fs.readFileSync(path.join(__dirname, 'circuito.json'), 'utf8')), rel = M.relevo; delete M.relevo;
  M.rodaXY = [256.5, -322]; // eixo da roda d'água, no canal do vertedouro
  const mus = fs.readFileSync(path.join(__dirname, 'musica.js'), 'utf8');
  s = troca(s, 'const CIRCS=[', `// ---------------------------------------------------------------- circuito 21: Parque do Engenho
const C21=${JSON.stringify(M)};
const CIRC21={n:'PARQUE DO ENGENHO',sub:'Lago · Arroio do Engenho · mata · roda d\\'água do moinho',file:'data21.json',id:21,hz:21,casas:1,parque:C21,mata3:[],nomes:[[0,C21.mata,'MARGEM DO LAGO'],[C21.mata,C21.lagoO,'MATA DO ARROIO DO ENGENHO'],[C21.lagoO,C21.subida,'MARGEM DO LAGO'],[C21.subida,C21.acesso,'TRILHA DA MATA'],[C21.acesso,C21.roda,'ACESSO DO PARQUE'],[C21.roda,C21.lagoL,'RODA D\\'ÁGUA DO ENGENHO'],[C21.lagoL,C21.L+2,'MARGEM DO LAGO']],km:'1,0 km por volta · 5 voltas · só dentro do parque, em volta do lago',laps:5,vmul:[1.46,1.42,1.42],sk:2,dmax:1.25,draft:1,svd:45,party:1,
 cobble:[[C21.acesso,C21.roda-4]],gravel:[[0,C21.mata,0],[C21.mata,C21.lagoO,1],[C21.lagoO,C21.subida,0],[C21.subida,C21.acesso,1],[C21.roda-4,C21.L+2,0]],wood:C21.pontes.map(c=>[c-7,c+7]),hump:C21.pontes.map(c=>[c-15,c-5,c+5,c+15,1.3]),vary:[[0,C21.L,VPQ,VPQT,0]],xb:[],flatX:[],zebra:[],veg:[],crowd:[],stu:[],sz:40,boxs:[210,420,700],res:2,tex:140,hill:0,fans:.07,hw2:1,
 SV:[],SPEC:{},SIGNS:[],LM2:[],PROPS:[]};
const CIRCS=[`);
  const n0 = s.length; s = s.replace(/(CIRC5,CIRC6,CIRC7(?:,CIRC\d+)*)\];/, '$1,CIRC21];'); if (s.length === n0) throw Error('lista CIRCS mudou');
  s = troca(s, 'const RELEVOS={', `const RELEVOS={V21:${JSON.stringify(rel)},`);
  s = troca(s, '//M7>', mus + '\n//M7>');
  s = s.replace(/Os (\d+) circuitos em ordem/, (m, n) => `Os ${+n + 1} circuitos em ordem`);
  // pontes de madeira do parque: uma só pista, sem a mureta de concreto do viaduto; e pouca gente, como num passeio de domingo
  s = troca(s, 'DKL[i]=P2P?WLA[i]+.7:WLA[i]+HWA[i]+2.3', 'DKL[i]=P2P||CIR.parque?WLA[i]+.7:WLA[i]+HWA[i]+2.3');
  s = troca(s, 'if(eh<.4)continue;const IR=', 'if(eh<.4||CIR.parque)continue;const IR=');
  s = troca(s, '(((s-S0+L*1.5)%L)-L/2)<40;if(!near', '(((s-S0+L*1.5)%L)-L/2)<(CIR.parque?17:40);if(!near');
  s = troca(s, "g.fillStyle='#3f86b8'", "g.fillStyle=CIR.parque?'#5b5f3a':'#3f86b8'"); // fundo do lago: lodo, e não azul, onde a beira aparece
  return s;
};
