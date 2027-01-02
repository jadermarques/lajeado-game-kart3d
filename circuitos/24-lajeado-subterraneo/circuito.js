// Pista 24, "Lajeado Subterrâneo": volta pelo centro que mergulha três vezes para baixo das ruas.
// Av. Benjamin Constant (largada), obra da galeria, túnel 1 por baixo da esquina da Pinheiro Machado, Rua Bento Gonçalves,
// túnel 2 (adutora com água) por baixo da Bento, Rua Cel. Francisco Oscar Karnal e túnel 3 (tubos gêmeos) de volta à Benjamin.
// Traçado, prédios, relevo e profundidade em data24.json e circuito.json (circuito.py, nesta pasta).
// `tubo` liga a base de pista abaixo do chão (tubo.js na raiz e scripts/motor/tubo.js); o cenário próprio desta pista é galeria.js.
// INVENTADOS: os túneis, as valas, as rampas e a obra. As ruas, os prédios e o relevo de cima são os do mapa.
const fs = require('fs'), path = require('path');
module.exports = (s, troca) => {
  const M = JSON.parse(fs.readFileSync(path.join(__dirname, 'circuito.json'), 'utf8')), rel = M.relevo; delete M.relevo;
  const f = path.join(__dirname, 'musica.js'), mus = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
  const [t1, t2, t3] = M.cob, v = M.vala;
  // trechos da base (scripts/motor/tubo.js): [de, até, opções]. r = raio do tubo; mat = parede; agua = lâmina em metros; aberto = vala sem teto
  const tr = [
    ...v.map(([a, b]) => [a, b, { aberto: 1, mat: 'concreto', folga: .5 }]),
    [t1[0], t1[1], { r: 6.2, h: 5.2, mat: 'concreto' }],
    [t2[0], t2[1], { r: 6.2, h: 5.2, mat: 'aco', agua: .16 }],
    [t3[0], t3[1], { r: 6.2, h: 5.2, mat: 'concreto' }]];
  s = troca(s, 'const CIRCS=[', `// ---------------------------------------------------------------- circuito 24: Lajeado Subterrâneo
const C24=${JSON.stringify(M)};
const CIRC24={n:'LAJEADO SUBTERRÂNEO',sub:'Benjamin · galeria em obras · Pinheiro Machado · Bento Gonçalves · Karnal',file:'data24.json',id:24,hz:24,casas:1,cruz:1,tubo:{alt:C24.alt,tr:${JSON.stringify(tr)},cima:C24.cima},galeria:C24,salto:C24.saltos,hump:[[-9e5,-9e5+1,9e6,9e6+1,0]],nomes:[[0,C24.kos+8,'AV. BENJAMIN CONSTANT'],[C24.kos+8,C24.cob[0][0],'OBRA DA GALERIA'],[C24.cob[0][0],C24.cob[0][1],'GALERIA DA BENJAMIN'],[C24.cob[0][1],C24.bento,'RUA PINHEIRO MACHADO'],[C24.bento,C24.cob[1][0],'RUA BENTO GONÇALVES'],[C24.cob[1][0],C24.cob[1][1],'ADUTORA DA BENTO'],[C24.cob[1][1],C24.karnal,'RUA BENTO GONÇALVES'],[C24.karnal,C24.cob[2][0],'RUA CEL. FRANCISCO OSCAR KARNAL'],[C24.cob[2][0],C24.cob[2][1],'TUBOS DA KARNAL'],[C24.cob[2][1],C24.L+2,'AV. BENJAMIN CONSTANT']],km:'${(M.L / 1000).toFixed(1).replace('.', ',')} km por volta · 4 voltas · três mergulhos por baixo das ruas',laps:4,vmul:[1.7,1.65,1.65],sk:2,dmax:1.22,draft:1,svd:45,party:1,
 cobble:[],gravel:[],vary:[[0,1e9,VPQ,VPQT,0]],xb:[],flatX:[],zebra:[],veg:[],crowd:[[C24.L-70,C24.L],[0,60],[C24.julio+6,C24.bento-20]],stu:[],sz:60,boxs:[500,1010],res:2,tex:140,hill:0,fans:.2,hw2:1,
 SV:[],SPEC:{},SIGNS:[],LM2:[['AV. BENJAMIN CONSTANT',20,1],['RUA BENTO GONÇALVES',C24.bento+40,1]],PROPS:[]};
const CIRCS=[`);
  const n0 = s.length; s = s.replace(/(CIRC5,CIRC6,CIRC7(?:,CIRC\d+)*)\];/, '$1,CIRC24];'); if (s.length === n0) throw Error('lista CIRCS mudou');
  s = troca(s, 'const RELEVOS={', `const RELEVOS={V24:${JSON.stringify(rel)},`);
  if (mus) s = troca(s, '//M7>', mus + '\n//M7>');
  s = s.replace(/Os (\d+) circuitos em ordem/, (m, n) => `Os ${+n + 1} circuitos em ordem`);
  return s;
};
