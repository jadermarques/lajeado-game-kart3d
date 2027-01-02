// Pista 16, "Rio Taquari": pista aberta pela beira do rio, da frente do Parque Ney Santos Arruda até a Rua da Amizade.
// Asfalto na largada, areia na margem, pista flutuante de madeira por baixo da ponte da BR-386 até a altura da Bento Rosa, 1952,
// areia de novo, trilha da várzea e o asfalto da Bento Rosa pelos fundos da Univates. Dia de sol de verão (verao.js).
// Traçado, prédios e relevo em data16.json (circuitos/16-rio-taquari/circuito.py). `id:16` e `hz:16` dizem onde estão fachadas, horizonte e ruas.
// areia = trechos de areia (também entram em gravel com tipo 2, que dá a poeira e a trepidação do saibro);
// flut = pista flutuante; emenda = tamanho de cada módulo; a física e o som estão em circuitos/16-rio-taquari/rio.js, o cenário em rio.js (raiz).
const fs = require('fs'), path = require('path');
module.exports = (s, troca) => {
  const M = JSON.parse(fs.readFileSync(path.join(__dirname, 'circuito.json'), 'utf8'));
  const mus = fs.readFileSync(path.join(__dirname, 'musica.js'), 'utf8');
  s = troca(s, 'const CIRCS=[', `// ---------------------------------------------------------------- circuito 16: Rio Taquari
const C16=${JSON.stringify(M)};
const CIRC16={n:'RIO TAQUARI',sub:'Parque Ney Santos Arruda · ponte da BR-386 · Bento Rosa · Rua da Amizade',file:'data16.json',id:16,hz:16,verao:1,rural:[[C16.bento,C16.fin+60]],rio16:Object.assign({rioRef:[1500,300],parque:[504,828]},C16),casas:1,km:'${(M.L / 1000).toFixed(1).replace('.', ',')} km · só largada e chegada · areia e pista flutuante no rio',laps:1,p2p:1,vmul:[1.24,1.2,1.2],sk:2.2,dmax:1.22,draft:1,svd:45,party:1,
 areia:C16.areia,flut:C16.mad,emenda:C16.emenda,gravel:C16.areia.map(q=>[q[0],q[1],2]),cobble:[],beira:[C16.areia[1][0],C16.varzea],alto:[C16.tecno+200,C16.tecno+700],vista:[[0,C16.tecno+100]],
 nomes:[[0,C16.areia[0][0],'RUA OSVALDO ARANHA'],[C16.areia[0][0],C16.mad[0][0],'AREIA DA MARGEM'],[C16.mad[0][0],C16.mad[0][1],'PISTA FLUTUANTE · RIO TAQUARI'],[C16.mad[0][1],C16.varzea,'AREIA DA MARGEM'],[C16.varzea,C16.bento,'TRILHA DA VÁRZEA'],[C16.bento,C16.amizade,'RUA BENTO ROSA'],[C16.amizade,C16.L,'RUA DA AMIZADE']],
 vary:[[0,C16.L,VPQ,VPQT,0]],xb:[],flatX:[],zebra:[],veg:[],crowd:[[C16.sz-70,C16.sz+150],[C16.fin-120,C16.fin+40]],stu:[],sz:C16.sz,boxs:[600,1200,1800,2400,3000,3700,4300],res:2,tex:140,hill:0,fans:.22,hw2:1,
 SV:[],SPEC:{},SIGNS:[],LM2:[['PARQUE NEY SANTOS ARRUDA',C16.sz+60,-1],['RAVAN',C16.havan,-1],['PONTE DA BR-386',C16.ponte-60,1],['PÍER 386',C16.pier,-1],['RIO TAQUARI',1700,1],['BENTO ROSA, 1952',C16.br1952,-1],['FUNDOS DA UNIVALES',C16.tecno,-1],['RUA DA AMIZADE',C16.amizade-40,1]],PROPS:[]};
const CIRCS=[`);
  const n0 = s.length; s = s.replace(/(CIRC5,CIRC6,CIRC7(?:,CIRC\d+)*)\];/, '$1,CIRC16];'); if (s.length === n0) throw Error('lista CIRCS mudou');
  // terceira cor de piso solto: areia de rio (as duas primeiras são o saibro cinza e o chão batido)
  s = troca(s, "['#a5775a','#ae7f61','#99704f','#b78a6c','#8d644a']]", "['#a5775a','#ae7f61','#99704f','#b78a6c','#8d644a'],['#d9c391','#e3cf9f','#cdb680','#ead9ad','#c4ac76']]");
  s = troca(s, '//M7>', mus + '\n//M7>');
  s = s.replace(/Os (\d+) circuitos em ordem/, (m, n) => `Os ${+n + 1} circuitos em ordem`);
  return s;
};
