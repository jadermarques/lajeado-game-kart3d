// Pista 19, "Primavera Florida": uma volta pelas ruas com nome de árvore ao lado do Jardim Botânico (Av. dos Ipês, das Cerejeiras,
// das Laranjeiras, dos Cinamomos...), na época da florada. Traçado, prédios e relevo em data19.json (circuitos/19-primavera-florida/circuito.py).
// `primav` liga o cenário da estação (primavera.js): árvores floridas, tapete de pétalas, pétalas no ar, canteiros, nuvens e borboletas.
// `flora` = [de, até, espécie, espaço entre as árvores] por trecho da volta. As pétalas são só enfeite: não mexem na aderência.
const fs = require('fs'), path = require('path');
module.exports = (s, troca) => {
  const M = JSON.parse(fs.readFileSync(path.join(__dirname, 'circuito.json'), 'utf8')), rel = M.relevo; delete M.relevo;
  const mus = fs.readFileSync(path.join(__dirname, 'musica.js'), 'utf8');
  const m3 = []; M.mata.forEach((l, k) => l.forEach(([a, b]) => { const n = Math.max(1, Math.round((b - a) / 190)); for (let i = 0; i < n; i++) m3.push([Math.round(a + (b - a) * (i + .5) / n), k ? 1 : -1]); }));
  const fl = [[0, M.benj, 'ipe', 13], [M.benj, M.sebas, 'rosa', 17], [M.sebas, M.cerej, 'jaca', 14], [M.cerej, M.paulo, 'cereja', 11], [M.paulo, M.laranj, 'jaca', 15], [M.laranj, M.schmidt, 'branca', 12], [M.schmidt, M.weiler, 'rosa', 13], [M.weiler, M.cinam, 'ipe', 14], [M.cinam, M.korn, 'lilas', 12], [M.korn, M.ipes, 'cereja', 13], [M.ipes, M.L, 'ipe', 13]];
  s = troca(s, 'const CIRCS=[', `// ---------------------------------------------------------------- circuito 19: Primavera Florida
const C19=${JSON.stringify(M)};
const CIRC19={n:'PRIMAVERA FLORIDA',sub:'Av. dos Ipês · Benjamin · Cerejeiras · Laranjeiras · Cinamomos',file:'data19.json',id:19,hz:19,casas:1,primav:1,mata3:${JSON.stringify(m3)},flora:${JSON.stringify(fl)},nomes:[[0,C19.benj,'AVENIDA DOS IPÊS'],[C19.benj,C19.sebas,'AV. BENJAMIN CONSTANT'],[C19.sebas,C19.cerej,'RUA JOÃO SEBASTIANY'],[C19.cerej,C19.paulo,'RUA DAS CEREJEIRAS'],[C19.paulo,C19.laranj,'RUA PAULO JOSÉ SCHLABITZ'],[C19.laranj,C19.schmidt,'RUA DAS LARANJEIRAS'],[C19.schmidt,C19.weiler,'AV. JOÃO ALBERTO SCHMIDT'],[C19.weiler,C19.cinam,'RUA JOÃO WEILER KLEIN'],[C19.cinam,C19.korn,'RUA DOS CINAMOMOS'],[C19.weiler2,C19.ipes,'RUA JOÃO WEILER KLEIN'],[C19.ipes,C19.L+2,'AVENIDA DOS IPÊS']],km:'${(M.L / 1000).toFixed(1).replace('.', ',')} km por volta · 2 voltas · ruas floridas, sobe e desce',laps:2,vmul:[1.7,1.65,1.65],sk:2,dmax:1.25,draft:1,svd:45,party:1,
 cobble:[],gravel:[],vary:[[0,C19.L,VPQ,VPQT,0]],xb:[],flatX:[],zebra:[],veg:[],crowd:[[0,110],[C19.cerej+60,C19.cerej+140],[C19.cinam+60,C19.cinam+130]],stu:[],sz:40,boxs:[500,1000,1500,2000,2500,3000,3500],res:2,tex:140,hill:0,fans:.18,hw2:1,
 SV:[],SPEC:{},SIGNS:[],LM2:[['AVENIDA DOS IPÊS',110,1],['AV. BENJAMIN CONSTANT',C19.benj+70,-1],['RUA JOÃO SEBASTIANY',C19.sebas+70,1],['RUA DAS CEREJEIRAS',C19.cerej+50,-1],['RUA PAULO J. SCHLABITZ',C19.paulo+70,1],['RUA DAS LARANJEIRAS',C19.laranj+45,1],['AV. JOÃO ALBERTO SCHMIDT',C19.schmidt+70,-1],['RUA DOS CINAMOMOS',C19.cinam+50,1]],PROPS:[]};
const CIRCS=[`);
  const n0 = s.length; s = s.replace(/(CIRC5,CIRC6,CIRC7(?:,CIRC\d+)*)\];/, '$1,CIRC19];'); if (s.length === n0) throw Error('lista CIRCS mudou');
  s = troca(s, 'const RELEVOS={', `const RELEVOS={V19:${JSON.stringify(rel)},`);
  s = troca(s, '//M7>', mus + '\n//M7>');
  s = s.replace(/Os (\d+) circuitos em ordem/, (m, n) => `Os ${+n + 1} circuitos em ordem`);
  return s;
};
