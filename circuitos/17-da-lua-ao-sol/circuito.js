// Pista 17, "Da Lua ao Sol": pista aberta que larga de madrugada na BR-386 e chega com os primeiros raios de sol no Shopping do Vale.
// BR-386, alça, Italo Reali, Parque Ney Santos Arruda, areia da margem, pista flutuante por baixo da ponte, retorno na areia,
// Bento Rosa, alça e BR-386. Traçado, prédios e relevo em data17.json (circuitos/17-da-lua-ao-sol/circuito.py). `id:17` e `hz:17`: fachadas, horizonte e ruas.
// Reaproveita a pista 16 (circuitos/16-rio-taquari/rio.js e rio.js: areia, módulos que boiam, ponte com trânsito, chafariz) e a 13 (gp386.js: shopping,
// passarelas, placas e frentes da BR). Só desta pista: luar = [[metro, quanto do amanhecer já passou]], lido por circuitos/17-da-lua-ao-sol/luar.js (hora da
// corrida) e luar.js (céu, lua cheia, sol nascendo, iates e lanchas navegando, luzes).
const fs = require('fs'), path = require('path');
module.exports = (s, troca) => {
  const M = JSON.parse(fs.readFileSync(path.join(__dirname, 'circuito.json'), 'utf8')), D13 = 5679, d13 = 2.6; // metro da pista 13 -> metro desta (mesma pista e sentido da BR)
  const mus = fs.readFileSync(path.join(__dirname, 'musica.js'), 'utf8');
  s = troca(s, 'const CIRCS=[', `// ---------------------------------------------------------------- circuito 17: Da Lua ao Sol
const C17=${JSON.stringify(M)};
const TOT17=TOT13.filter(t=>t[1]>1100&&t[1]<1700).map(t=>[t[0],t[1]+${D13},t[2],t[3]]),OUT17=OUT13.filter(t=>t[1]>1100&&t[1]<1780).map(t=>[t[0],t[1]+${D13},t[2],t[3]]);
const CIRC17={n:'DA LUA AO SOL',sub:'BR-386 · Parque Ney Santos Arruda · rio Taquari · Bento Rosa · Shopping do Vale',file:'data17.json',id:17,hz:17,
 rio16:Object.assign({},C17,{rioRef:[1500,300],parque:[504,800],sz:C17.parque-190,passeios:[[C17.italo+40,C17.parque-20],[C17.osv-40,C17.areia[0][0]-10],[C17.bento+60,C17.alca[0]-50]]}),
 casas:1,km:'${((M.fin - M.sz) / 1000).toFixed(1).replace('.', ',')} km · só largada e chegada · da madrugada ao amanhecer',laps:1,p2p:1,vmul:[1.42,1.38,1.38],sk:2.2,dmax:1.22,draft:1,svd:45,party:1,
 luar:[[C17.sz,0],[C17.mad[0][0],.1],[C17.mad[0][0]+800,.24],[C17.retorno,.4],[C17.bento+550,.54],[C17.alca[0],.66],[C17.rs130,.82],[C17.pasq,.92],[C17.fin,1]],
 areia:C17.areia,flut:C17.mad,emenda:C17.emenda,gravel:C17.areia.map(q=>[q[0],q[1],2]),cobble:[],vista:[[C17.areia[0][0]-60,C17.alca[0]-150]],hump:C17.hump,openX:[[6690,6812]],rural:[C17.rural],humpNs:['VIADUTO DA PASQUALINI'],
 fica:[[-375,-1400,150]],shop:{frente:[-467,-1428,-304,-1319,-282,-1350],lado:1,alt:11,torre:42},passarela:[1498+${D13},-19.8,12.2,[11.3,-4.2-3.9,-18.8]],passarelas:[[1652+${D13},-18.9,13.1,[12.2,-8.1,-17.9]]],
 mureta:[[7070,7440,-7.9]],frentes:[['kia',1376+${D13},7,[-309.2,-1297.4,-286.9,-1281.9]],['zag',7120,4.6,null,-33,24],['arco',7256,8,[-498,-1337.8,-527,-1343.5]]],totens:TOT17,outdoors:OUT17,
 palmas:[1396,1418,1440,1462,1530,1552,1574].map(s=>[s+${D13},13+${d13}]),limpo:[[1380,1620,1],[1340,1410,1]].map(q=>[q[0]+${D13},q[1]+${D13},q[2]]).concat([[7080,7160,-1],[7220,7300,-1]],TOT17.concat(OUT17).map(t=>[t[1]-34,t[1]+34,t[2]])),
 nomes:[[0,C17.rampa[0],'BR-386'],[C17.rampa[0],C17.italo,'ALÇA DA BENTO ROSA'],[C17.italo,C17.parque+30,'RUA ITALO REALI'],[C17.parque+30,C17.areia[0][0],'RUA OSVALDO ARANHA'],[C17.areia[0][0],C17.mad[0][0],'AREIA DA MARGEM'],[C17.mad[0][0],C17.mad[0][1],'PISTA FLUTUANTE · RIO TAQUARI'],[C17.mad[0][1],C17.bento,'RETORNO DE AREIA'],[C17.bento,C17.alca[0],'RUA BENTO ROSA'],[C17.alca[0],C17.alca[1],'ALÇA DA BR-386'],[C17.alca[1],C17.L,'BR-386']],
 vary:[[0,C17.rampa[0],VBR,VBRT,.08],[C17.rampa[0],C17.alca[1],VPQ,VPQT,0],[C17.alca[1],C17.L,VBR,VBRT,.08]],xb:[],flatX:[],zebra:[],veg:[],crowd:[[C17.sz-60,C17.sz+130],[C17.parque-120,C17.osv],[C17.retorno+20,C17.bento-10],[C17.fin-120,C17.fin+20]],stu:[],sz:C17.sz,boxs:[620,1300,1900,2600,3300,4000,4700,5400,6100,6900],res:2,tex:140,hill:0,fans:.16,hw2:1,
 SV:[],SPEC:{},SIGNS:[],LM2:[['PARQUE NEY SANTOS ARRUDA',C17.parque-90,1],['PONTE DA BR-386',C17.ponte-60,1],['RIO TAQUARI',2700,1],['BENTO ROSA',C17.bento+40,-1],['TREVO DA RS-130',C17.rs130,1],['SHOPPING DO VALE',C17.fin-60,1]],PROPS:[]};
const CIRCS=[`);
  const n0 = s.length; s = s.replace(/(CIRC5,CIRC6,CIRC7(?:,CIRC\d+)*)\];/, '$1,CIRC17];'); if (s.length === n0) throw Error('lista CIRCS mudou');
  s = troca(s, 'const curva3D=', `PONTES3D[CIRCS.indexOf(CIRC17)+1]=${JSON.stringify(M.pontes)};\nconst curva3D=`);
  s = troca(s, '//M7>', mus + '\n//M7>');
  s = s.replace(/Os (\d+) circuitos em ordem/, (m, n) => `Os ${+n + 1} circuitos em ordem`);
  return s;
};
