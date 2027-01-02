// Pista 25, "Fundo do Taquari": um tubo de vidro pelo leito do Rio Taquari, do nordeste da cidade até depois do centro.
// Pedido de Jader (1 jan 2027): pista dentro do rio, por toda a extensão dele, em tubulação transparente de onde se vê o rio
// por fora, com peixes, barcos, jet skis e iates bem visíveis.
// O tubo muda de fundura: F = no fundo, S = logo abaixo da superfície, M = meio fora da água, A = ao ar livre por cima da água.
// `tubo` liga a base de pista abaixo do chão (tubo.js na raiz e scripts/motor/tubo.js); aqui o "chão" é o nível da água.
// `leito` liga o cenário do rio (leito.js, na raiz): fundo, superfície, peixes, barcos, iates e jet skis.
// INVENTADOS: o tubo e a fundura do rio. O curso do rio e a ponte da BR-386 são os do mapa.
const fs = require('fs'), path = require('path');
module.exports = (s, troca) => {
  const M = JSON.parse(fs.readFileSync(path.join(__dirname, 'circuito.json'), 'utf8')), rel = M.relevo; delete M.relevo;
  const f = path.join(__dirname, 'musica.js'), mus = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
  const vid = { r: 4.85, h: 5.4, mat: 'vidro', luz: 0, berco: 1 };
  // fundo e logo abaixo da superfície: tubo fechado da base, de vidro. Meio fora da água: a base só abre o buraco no "chão" (a água)
  // e o vidro é desenhado por leito.js, porque ali o tubo fica acima da linha d'água. Ao ar livre: nada, é pista sobre a água.
  const tr = [...M.F, ...M.S].map(([a, b]) => [a, b, vid]).concat(M.M.map(([a, b]) => [a, b, { aberto: 1, casca: 0 }]), M.A.map(([a, b]) => [a, b, { aberto: 1 }])).sort((a, b) => a[0] - b[0]);
  const nomes = []; for (const [k, n] of [['F', 'NO FUNDO DO RIO'], ['S', 'LOGO ABAIXO DA SUPERFÍCIE'], ['M', 'LINHA D\'ÁGUA · IATES E JET SKIS'], ['A', 'AO AR LIVRE SOBRE O RIO']]) for (const [a, b] of M[k]) nomes.push([a, b, n]); nomes.sort((a, b) => a[0] - b[0]);
  s = troca(s, 'const CIRCS=[', `// ---------------------------------------------------------------- circuito 25: Fundo do Taquari
const C25=${JSON.stringify(M)};
const CIRC25={n:'FUNDO DO TAQUARI',sub:'Tubo de vidro pelo leito do rio · cardumes · ponte da BR-386 · iates e jet skis',file:'data25.json',id:25,hz:25,verao:1,tubo:{alt:C25.alt,tr:${JSON.stringify(tr)}},leito:C25,hump:[[-9e5,-9e5+1,9e6,9e6+1,0]],nomes:${JSON.stringify(nomes)},km:'${(M.L / 1000).toFixed(1).replace('.', ',')} km · só largada e chegada · por dentro do Rio Taquari',laps:1,p2p:1,vmul:[1.24,1.2,1.2],sk:2.2,dmax:1.22,draft:1,svd:45,party:1,
 beira:[0,0],alto:[-900,-900],vista:[],cobble:[],gravel:[],vary:[[0,1e9,VPQ,VPQT,0]],xb:[],flatX:[],zebra:[],veg:[],crowd:[],stu:[],sz:C25.sz,boxs:[900,1900,3000,4100,5200,6300,7300],res:2,tex:140,hill:0,fans:0,hw2:1,
 SV:[],SPEC:{},SIGNS:[],LM2:[['RIO TAQUARI',200,1],['PONTE DA BR-386',C25.ponte-80,1]],PROPS:[]};
const CIRCS=[`);
  const n0 = s.length; s = s.replace(/(CIRC5,CIRC6,CIRC7(?:,CIRC\d+)*)\];/, '$1,CIRC25];'); if (s.length === n0) throw Error('lista CIRCS mudou');
  s = troca(s, 'const RELEVOS={', `const RELEVOS={V25:${JSON.stringify(rel)},`);
  if (mus) s = troca(s, '//M7>', mus + '\n//M7>');
  s = s.replace(/Os (\d+) circuitos em ordem/, (m, n) => `Os ${+n + 1} circuitos em ordem`);
  return s;
};
