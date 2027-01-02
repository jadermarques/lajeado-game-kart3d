// Pista 18, "Noite na Mata": uma volta de noite pela mata entre a Carlos Spohr Filho e o Santo Antônio. Noite escura com lua
// grande, cerração, faróis, chão batido nos dois trechos de mata e bichos que atravessam a pista (mata.js e circuitos/18-noite-na-mata/susto.js).
// Traçado, prédios e relevo em data18.json (circuitos/18-noite-na-mata/circuito.py). `breu` liga a noite desta pista (não é o `night` da pista 7,
// que traz o cenário próprio dela). `mata3` = [posição, lado] dos trechos de mata fechada, tirados do mapa de cobertura do solo.
const fs = require('fs'), path = require('path');
module.exports = (s, troca) => {
  const M = JSON.parse(fs.readFileSync(path.join(__dirname, 'circuito.json'), 'utf8')), rel = M.relevo; delete M.relevo;
  const mus = fs.readFileSync(path.join(__dirname, 'musica.js'), 'utf8');
  const m3 = []; M.mata.forEach((l, k) => l.forEach(([a, b]) => { const n = Math.max(1, Math.round((b - a) / 190)); for (let i = 0; i < n; i++) m3.push([Math.round(a + (b - a) * (i + .5) / n), k ? 1 : -1]); }));
  // chão batido (INVENTADO: o mapa não diz o piso) nos dois trechos de mata fechada
  const chao = [[M.lenz + 40, M.dell - 10], [M.mata[1][8][0] - 150, M.mata[1][8][1] + 40]];
  // nos dois trechos de chão batido a mata fecha dos dois lados (ADENSADO: onde o mapa mostra roça ou campo de um dos lados, a mata foi completada)
  for (const [a, b] of chao) for (const sd of [-1, 1]) for (let x = a + 60; x < b; x += 150) if (!m3.some(q => q[1] === sd && Math.abs(q[0] - x) < 95)) m3.push([Math.round(x), sd]);
  s = troca(s, 'const CIRCS=[', `// ---------------------------------------------------------------- circuito 18: Noite na Mata
const C18=${JSON.stringify(M)};
// breu: noite escura; susto: trechos de mata onde um bicho pode atravessar (circuitos/18-noite-na-mata/susto.js); mata3: mata fechada (mundo.js)
const CIRC18={n:'NOITE NA MATA',sub:'Carlos Spohr Filho · Frederico Dellbrugge · Henrique Stein Filho · Arnoldo Uhry',file:'data18.json',id:18,hz:18,casas:1,breu:1,mata3:${JSON.stringify(m3)},susto:${JSON.stringify(chao.map(([a, b]) => [a + 60, b - 40]))},nomes:[[C18.acesso,C18.lenz,'ACESSO À RS-130']],km:'${(M.L / 1000).toFixed(1).replace('.', ',')} km por volta · 2 voltas · noite, cerração e mata fechada',laps:2,vmul:[1.7,1.65,1.65],sk:2.4,dmax:1.2,draft:1,svd:45,party:1,
 cobble:[],gravel:${JSON.stringify(chao)},vary:[[0,C18.L,VPQ,VPQT,0]],xb:[],flatX:[],zebra:[],veg:[],crowd:[[0,120]],stu:[],sz:40,boxs:[500,1000,1500,2000,2500,3000,3500,4000],res:2,tex:140,hill:0,fans:.12,hw2:1,
 SV:[],SPEC:{},SIGNS:[],LM2:[['RUA CARLOS SPOHR FILHO',140,-1],['ACESSO À RS-130',C18.acesso+60,1],['RUA FREDERICO H. DELLBRUGGE',C18.lenz+90,1],['AV. HENRIQUE STEIN FILHO',C18.stein+60,-1],['RUA ARNOLDO UHRY',C18.uhry+80,1],['MATA DO ARNOLDO UHRY',C18.mata-120,-1]],PROPS:[]};
const CIRCS=[`);
  const n0 = s.length; s = s.replace(/(CIRC5,CIRC6,CIRC7(?:,CIRC\d+)*)\];/, '$1,CIRC18];'); if (s.length === n0) throw Error('lista CIRCS mudou');
  s = troca(s, 'const RELEVOS={', `const RELEVOS={V18:${JSON.stringify(rel)},`);
  s = troca(s, '//M7>', mus + '\n//M7>');
  s = s.replace(/Os (\d+) circuitos em ordem/, (m, n) => `Os ${+n + 1} circuitos em ordem`);
  return s;
};
