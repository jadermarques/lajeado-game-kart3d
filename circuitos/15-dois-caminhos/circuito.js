// Pista 15, "Dois Caminhos": Castelo Branco, Benjamin Constant, 7 de Setembro e Carlos Spohr Filho, com dois atalhos pelo bairro.
// A bifurcação (escolha do caminho, posições, mapa) está em scripts/motor/desvio.js; traçado, prédios e relevo em data15.json (circuitos/15-dois-caminhos/circuito.py).
// `id:15` e `hz:15` dizem onde estão fachadas, horizonte e ruas. Os trechos dos atalhos ficam DEPOIS do fim da volta (s >= L).
const fs = require('fs'), path = require('path'), desvio = require('../../scripts/motor/desvio');
module.exports = (s, troca) => {
  const M = JSON.parse(fs.readFileSync(path.join(__dirname, 'circuito.json'), 'utf8'));
  const mus = fs.readFileSync(path.join(__dirname, 'musica.js'), 'utf8');
  s = desvio.cena(s, troca);
  s = troca(s, 'const CIRCS=[', `// ---------------------------------------------------------------- circuito 15: Dois Caminhos
const C15=${JSON.stringify(M)};
// dvp: chance de um rival ir pelo atalho em cada bifurcação; dvv: quanto o piso de cada atalho segura a velocidade (50, 100 e 150cc), para o atalho limpo ganhar só um pouco da avenida
const CIRC15={n:'DOIS CAMINHOS',sub:'Castelo Branco · Benjamin · 7 de Setembro · Carlos Spohr',file:'data15.json',id:15,hz:15,casas:1,cruz:1,dvp:[.4,.4],dvv:[[.7,.72,.74],[.47,.49,.49]],nomes:[[0,C15.benj[0],'AV. PRESIDENTE CASTELO BRANCO'],[C15.benj[0],C15.benj[1],'AV. BENJAMIN CONSTANT'],[C15.sete[0],C15.sete[1],'AV. 7 DE SETEMBRO'],[C15.spohr[0],C15.spohr[1],'RUA CARLOS SPOHR FILHO'],[C15.spohr[1],C15.L+2,'AV. PRESIDENTE CASTELO BRANCO'],[C15.br[0][0],C15.br[0][1]+2,'ATALHO DA WALDEMAR ELY'],[C15.br[1][0],C15.br[1][1]+2,'ATALHO DA RIACHUELO']],km:'${(M.L / 1000).toFixed(1).replace('.', ',')} km por volta · 2 voltas · avenida ou atalho: você escolhe',laps:2,vmul:[1.7,1.65,1.65],sk:2,dmax:1.25,draft:1,svd:45,party:1,
 cobble:[[C15.br[0][0]+72,C15.br[0][1]-66]],gravel:[[C15.br[1][0]+72,C15.br[1][1]-66]],openX:C15.openX,vary:[[0,1e9,VPQ,VPQT,0]],xb:[],flatX:[],zebra:[],veg:[],crowd:[[C15.L-420,C15.L-300],[C15.br[0][2]+20,C15.br[0][2]+90],[C15.br[1][2]+10,C15.br[1][2]+80],[C15.br[0][3]-90,C15.br[0][3]-20]],stu:[],sz:200,boxs:[700,1300,1900,2500,3000],res:2,tex:140,hill:0,fans:.22,hw2:1,
 SV:[],SPEC:{},SIGNS:[],LM2:[['AV. CASTELO BRANCO',420,1],['AV. 7 DE SETEMBRO',C15.sete[0]+420,1]],PROPS:[]};
const CIRCS=[`);
  const n0 = s.length; s = s.replace(/(CIRC5,CIRC6,CIRC7(?:,CIRC\d+)*)\];/, '$1,CIRC15];'); if (s.length === n0) throw Error('lista CIRCS mudou');
  s = troca(s, '//M7>', mus + '\n//M7>');
  s = s.replace(/Os (\d+) circuitos em ordem/, (m, n) => `Os ${+n + 1} circuitos em ordem`);
  return s;
};
