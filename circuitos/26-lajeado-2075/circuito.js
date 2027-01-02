// Pista 26, "Lajeado 2075": uma volta em pista de vidro sobre a Lajeado de 2075 (cidade INVENTADA sobre o mapa real das ruas).
// Larga rente à Rua Bento Gonçalves, ao lado da Igreja Matriz, sobe entre as torres do centro, passa pela fábrica da Fruti, salta a BR-386,
// contorna o distrito das torres (Lyall e as novas), desce e corre rente ao canteiro da Av. Senador Alberto Pasqualini, passa baixo no lago do Parque dos Dick e volta pela beira do rio.
// Traçado, altura e prédios em data26.json (circuitos/26-lajeado-2075/circuito.py). `aereo` liga a pista de vidro (aereo.js) e a cidade de baixo (cidade.js);
// `futuro` liga o que é de 2075 (futuro.js, na raiz): torres novas, carros voadores, drones, trem magnético, hologramas e o kart elétrico que flutua.
const fs = require('fs'), path = require('path');
const encaixe = require('../../scripts/encaixes');
module.exports = s => {
  const M = JSON.parse(fs.readFileSync(path.join(__dirname, 'circuito.json'), 'utf8')), rel = M.relevo; delete M.relevo;
  const f = path.join(__dirname, 'musica.js'), mus = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
  s = encaixe.codigo(s, `// ---------------------------------------------------------------- circuito 26: Lajeado 2075
const C26=${JSON.stringify(M)};
const CIRC26={n:'LAJEADO 2075',sub:'Pista de vidro · Matriz · fábrica da Fruti · distrito das torres · Av. Alberto Pasqualini · Parque dos Dick',file:'data26.json',id:26,hz:26,casas:1,aereo:C26,futuro:C26.fut||{},flutua:1,semFixo:[[-508,492,28]],salto:C26.saltos,vao:{a:C26.vao[0],b:C26.vao[1]},vidro:[[0,C26.L]],hump:[[-9e5,-9e5+1,9e6,9e6+1,30]],nomes:[[0,C26.matriz,'RENTE À RUA BENTO GONÇALVES'],[C26.matriz,C26.fab,'ENTRE AS TORRES DO CENTRO'],[C26.fab,C26.vao[0]-60,'FÁBRICA DA FRUTI'],[C26.vao[0]-60,C26.vao[1]+70,'SALTO SOBRE A BR-386'],[C26.vao[1]+70,C26.torres,'RUMO AO DISTRITO DAS TORRES'],[C26.torres,C26.torresF,'DISTRITO DAS TORRES'],[C26.torresF,C26.pasq,'DESCIDA PARA A AVENIDA'],[C26.pasq,C26.pasqF,'RENTE À AV. ALBERTO PASQUALINI'],[C26.pasqF,C26.dick,'SOBRE OS TELHADOS VERDES'],[C26.dick,C26.dickF,'LAGO DO PARQUE DOS DICK'],[C26.dickF,C26.rioF,'BEIRA DO RIO TAQUARI'],[C26.rioF,C26.L+2,'CHEGADA NA IGREJA MATRIZ']],km:'${(M.L / 1000).toFixed(1).replace('.', ',')} km · 1 volta · a cidade em 2075, do alto e rente à rua',laps:1,vmul:[1.7,1.65,1.65],sk:2,dmax:1.25,draft:1,svd:45,party:1,
 cobble:[],gravel:[],vary:[[0,C26.L,VPQ,VPQT,0]],xb:[],flatX:[],zebra:[],veg:[],crowd:[],stu:[],sz:40,boxs:[700,1400,2100,2800,3400,4100,4900,5600,6300,6900],res:2,tex:140,hill:0,fans:0,hw2:1,
 SV:[],SPEC:{},SIGNS:[],LM2:[],PROPS:[]};
`);
  s = encaixe.lista(s, 'CIRC26');
  s = encaixe.relevo(s, 'V26', rel);
  if (mus) s = encaixe.musica(s, mus);
  return s;
};
