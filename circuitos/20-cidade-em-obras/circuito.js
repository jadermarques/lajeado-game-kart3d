// Pista 20, "Cidade em Obras": Av. 7 de Setembro, Pedro Kolling, Irmão Emílio Conrado, Benjamin Constant e Carlos Jacob Kieling, 3 voltas.
// Em cada volta a obra está em outro lugar: a corrida ora segue pela rua, ora é jogada para um desvio pelo bairro.
// A mecânica está em circuitos/20-cidade-em-obras/obras.js (em cima de scripts/motor/desvio.js), o desenho em canteiro.js; traçado, prédios e relevo em data20.json
// (circuitos/20-cidade-em-obras/circuito.py). `id:20` e `hz:20` dizem onde estão fachadas, horizonte e ruas.
const fs = require('fs'), path = require('path');
module.exports = (s, troca) => {
  const M = JSON.parse(fs.readFileSync(path.join(__dirname, 'circuito.json'), 'utf8'));
  const mus = fs.readFileSync(path.join(__dirname, 'musica.js'), 'utf8');
  // planos: [desvio sul, desvio leste, desvio norte] em cada volta; z: obras no meio da rua em cada volta (ver circuitos/20-cidade-em-obras/obras.js)
  const obras = {
    planos: [[1, 0, 0], [0, 1, 1], [1, 0, 1]],
    z: [
      [{ t: 'f', a: 230, b: 320, l: 1 }, { t: 'f', a: 1240, b: 1330, l: -1 }, { t: 'f', a: 1450, b: 1550, l: 1 }, { t: 'f', a: 2420, b: 2500, l: -1 }],
      [{ t: 'f', a: 195, b: 255, l: -1 }, { t: 'f', a: 335, b: 415, l: 1 }, { t: 'r', s: 930 }, { t: 'r', s: 2440 }],
      [{ t: 'i', a: 215, b: 335, w: 1.5 }, { t: 'r', s: 1250 }, { t: 'f', a: 1440, b: 1540, l: -1 }, { t: 'f', a: 2410, b: 2490, l: 1 }]] };
  s = troca(s, 'const CIRCS=[', `// ---------------------------------------------------------------- circuito 20: Cidade em Obras
const C20=${JSON.stringify(M)};
const CIRC20={n:'CIDADE EM OBRAS',sub:'7 de Setembro · Pedro Kolling · Irmão Emílio Conrado · Benjamin',file:'data20.json',id:20,hz:20,casas:1,cruz:1,obras:${JSON.stringify(obras)},gruas:[[-1040,390,-5,30],[-838,-383,4.6,34],[-1126,-549,2.6,28]],nomes:[[0,C20.koll,'AV. 7 DE SETEMBRO'],[C20.koll,C20.conr,'RUA PEDRO KOLLING'],[C20.conr,C20.benj,'RUA IRMÃO EMÍLIO CONRADO'],[C20.benj,C20.kiel,'AV. BENJAMIN CONSTANT'],[C20.kiel,C20.sete,'RUA CARLOS JACOB KIELING'],[C20.sete,C20.L+2,'AV. 7 DE SETEMBRO'],[C20.br[0][0],C20.br[0][1]+2,'DESVIO DA JOSÉ SCHMATZ'],[C20.br[1][0],C20.br[1][1]+2,'DESVIO DA PADRE THEODORO AMSTAD'],[C20.br[2][0],C20.br[2][1]+2,'DESVIO DA ZÉLIA DUTRA ABICHEQUER']],km:'${(M.L / 1000).toFixed(1).replace('.', ',')} km por volta · 3 voltas · os desvios mudam a cada volta',laps:3,vmul:[1.7,1.65,1.65],sk:2,dmax:1.22,draft:1,svd:45,party:1,
 cobble:[[C20.br[1][0]+64,C20.br[1][1]-60]],gravel:[[C20.br[0][0]+64,C20.br[0][1]-60,1],[C20.br[2][0]+64,C20.br[2][1]-60]],openX:C20.openX,vary:[[0,1e9,VPQ,VPQT,0]],xb:[],flatX:[],zebra:[],veg:[],crowd:[[40,200],[1090,1130],[1735,1790]],stu:[],sz:130,boxs:[450,900,1350,1800,2250],res:2,tex:140,hill:0,fans:.2,hw2:1,
 SV:[],SPEC:{},SIGNS:[],LM2:[['AV. 7 DE SETEMBRO',120,1],['RUA IRMÃO EMÍLIO CONRADO',1090,1]],PROPS:[]};
const CIRCS=[`);
  const n0 = s.length; s = s.replace(/(CIRC5,CIRC6,CIRC7(?:,CIRC\d+)*)\];/, '$1,CIRC20];'); if (s.length === n0) throw Error('lista CIRCS mudou');
  s = troca(s, '//M7>', mus + '\n//M7>');
  s = s.replace(/Os (\d+) circuitos em ordem/, (m, n) => `Os ${+n + 1} circuitos em ordem`);
  return s;
};
