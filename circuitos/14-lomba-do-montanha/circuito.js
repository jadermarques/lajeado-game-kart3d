// Pista 14, "Lomba do Montanha": uma volta no morro do bairro Montanha, em ruas que nenhuma outra pista usa. Amanhecer com
// neblina no vale e sol no topo (neblina.js), saltos de ladeira e embalo na descida (scripts/motor/ladeira.js), três pisos na volta.
// Traçado, prédios e relevo em data14.json (circuitos/14-lomba-do-montanha/circuito.py). `id:14` e `hz:14` dizem onde estão fachadas, horizonte e ruas.
const fs = require('fs'), path = require('path');
module.exports = (s, troca) => {
  const M = JSON.parse(fs.readFileSync(path.join(__dirname, 'circuito.json'), 'utf8')), rel = M.relevo; delete M.relevo;
  const mus = fs.readFileSync(path.join(__dirname, 'musica.js'), 'utf8');
  s = troca(s, 'const CIRCS=[', `// ---------------------------------------------------------------- circuito 14: Lomba do Montanha
const C14=${JSON.stringify(M)};
// nebl: [cota em que a neblina é fechada, cota em que acaba]; salto: onde ficam as lombas (scripts/motor/ladeira.js)
const CIRC14={n:'LOMBA DO MONTANHA',sub:'Av. dos Ipês · Benjamin · Castro Alves · Albino Korndörfer',file:'data14.json',id:14,hz:14,casas:1,nebl:[12,34],nomes:[[0,150,'ACESSO À CARLOS SPOHR FILHO'],[150,C14.ipes[0],'RUA CARLOS SPOHR FILHO'],[C14.ipes[0],C14.ipes[1],'AV. DOS IPÊS'],[C14.topo[0],C14.pico,'RUA OSWALDO MATHIAS ELY'],[C14.desce[0],C14.desce[1],'RUA ALBINO KORNDÖRFER'],[C14.chao[0]+70,C14.L,'RUA ALCÍDIO BRUINSMA']],salto:C14.saltos,km:'${(M.L / 1000).toFixed(1).replace('.', ',')} km por volta · 2 voltas · saltos, ladeira e neblina',laps:2,vmul:[1.7,1.65,1.65],sk:2.4,dmax:1.34,draft:1,svd:45,party:1,
 cobble:[C14.desce],gravel:[C14.chao],vary:[[0,C14.L,VPQ,VPQT,0]],xb:[],flatX:[],zebra:[],veg:[],crowd:[[C14.sz-95,C14.sz+110],[C14.pico-70,C14.pico+90]],stu:[],sz:C14.sz,boxs:[700,1300,1900,2500,3000],res:2,tex:140,hill:0,fans:.22,hw2:1,
 SV:[],SPEC:{},SIGNS:[],LM2:[['AV. DOS IPÊS',C14.sz+140,-1],['AV. BENJAMIN CONSTANT',C14.ipes[1]+30,1],['ALTO DO MONTANHA',C14.pico,-1],['RUA ALBINO KORNDÖRFER',C14.desce[0]+70,1],['RUA ALCÍDIO BRUINSMA',C14.chao[0]+120,-1]],PROPS:[]};
const CIRCS=[`);
  const n0 = s.length; s = s.replace(/(CIRC5,CIRC6,CIRC7(?:,CIRC\d+)*)\];/, '$1,CIRC14];'); if (s.length === n0) throw Error('lista CIRCS mudou');
  // nome da rua onde o mapa não tem nome (acesso ao lado da rodovia) ou erra de rua (topo)
  s = troca(s, "replace('Senador Alberto','Sen. Alberto').toUpperCase());", "replace('Senador Alberto','Sen. Alberto').toUpperCase());if(CIR.nomes)for(const [a,b,n] of CIR.nomes)for(let i=Math.floor(a/DS);i<b/DS&&i<N;i++)NAME[i]=n;");
  s = troca(s, 'const RELEVOS={', `const RELEVOS={V14:${JSON.stringify(rel)},`);
  s = troca(s, '//M7>', mus + '\n//M7>');
  s = s.replace(/Os (\d+) circuitos em ordem/, (m, n) => `Os ${+n + 1} circuitos em ordem`);
  return s;
};
