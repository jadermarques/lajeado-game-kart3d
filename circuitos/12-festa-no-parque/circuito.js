// Circuito 10, Festa no Parque (só no Kart 3D): três voltas com chegada dentro do Parque do Imigrante.
// O traçado sai de circuitos/12-festa-no-parque/circuito.py (data10.json e circuito10.json). Aqui a pista entra na lista do jogo: a tarde
// que vira noite mais cedo, os trechos de paralelepípedo, a torcida na rua e a trilha. A festa (roda gigante, palco,
// luzes e fogos) é desenhada em festa.js. Mudou aqui: rodar monta.js e gera.js 10.
const fs = require('fs'), path = require('path');
module.exports = (s, troca) => {
  const M = JSON.parse(fs.readFileSync(path.join(__dirname, 'circuito.json'), 'utf8')), rel = M.relevo; delete M.relevo;
  const mus = fs.readFileSync(path.join(__dirname, 'musica.js'), 'utf8'), S = M.S;
  s = troca(s, 'const CIRCS=[', `// ---------------------------------------------------------------- circuito 10: Festa no Parque (Parque do Imigrante)
const C10=${JSON.stringify(M)};
const CIRC10={n:'FESTA NO PARQUE',sub:'BR-386 · Alberto Müller · Parque do Imigrante',file:'data10.json',id:10,hz:7,rz:10,km:'2,7 km por volta · 3 voltas · a noite cai e a festa começa',laps:3,festa:{portal:${S.portal[0] + 34},parque:[[0,${S.campo[1] - 12}],[${S.portal[0] + 10},C10.L]],campo:[1062,-742,80],roda:[1061,-757],rodaRot:1.066,palco:[1070,-702],palcoRot:-2.75,barracas:[[104,1],[118,1],[132,1],[146,1],[214,-1],[230,-1],[246,-1],[262,-1],[290,-1],[306,-1],[322,-1],[338,-1],[354,-1],[370,-1]]},dusk:1,d0:.3,d1:.85,vmul:[1.7,1.65,1.65],sk:2.4,dmax:1.2,draft:1,svd:45,party:1,
 vary:[[${S.campo[1] - 10},${S.portal[0] + 10},VPQ,VPQT,.12]],xb:[],fx:[],flatX:[],zebra:[],veg:[],cobble:C10.piso,crowd:[[0,${S.campo[1]}],[${S.portal[0]},C10.L]],stu:[],sz:66,boxs:[300,700,1100,1500,1900,2300],res:2,tex:140,hill:0,fans:.8,hw2:1,
 cut:[],logo:{},SV:[],SPEC:SPEC6,SIGNS:[],PROPS:[],
 LM2:[['PARQUE DO IMIGRANTE',20,-1],['RODA GIGANTE',${S.campo[0] + 60},1],['AV. PARQUE DO IMIGRANTE',${S.avparque[0] + 40},1],['AV. ALBERTO MÜLLER',${S.muller[0] + 30},1],['BR-386',${S.br386[0] + 40},-1],['TORRE DA LIAL',${S.br386[0] + 200},-1],['RUA ADÃO ELY SOBRINHO',${S.adao[0] + 40},1],['RUA JOSÉ ALFREDO SPOHR',${S.spohr[0] + 60},1],['RUA EMÍLIO ALFREDO VEIT',${S.veit[0] + 40},1],['AV. DAS AZALEIAS',${S.azaleias[0] + 20},1],['PORTAL DO PARQUE',${S.portal[0] + 10},1],['PAVILHÕES DA EXPOVALE',${S.pavilhoes[0] + 40},-1]]};
const CIRCS=[`);
  const n0 = s.length; s = s.replace(/(CIRC\d+)\];/, '$1,CIRC10];'); if (s.length === n0) throw new Error('circuito10: lista CIRCS');
  // a noite chega mais cedo nesta pista: começa no fim da tarde e a última volta inteira é noite fechada
  s = troca(s, 'PL?clamp(PL.prog/(LF*LAPS),0,1)', 'PL?clamp((CIR.d0||0)+PL.prog/(LF*LAPS)*(CIR.d1||1),0,1)', 2);
  // som dos fogos (circuitos/12-festa-no-parque/fogos.js), tocado pelo festa.js a cada estouro
  s = troca(s, 'function sfx(k){', fs.readFileSync(path.join(__dirname, 'fogos.js'), 'utf8') + 'function sfx(k){');
  s = troca(s, 'const RELEVOS={', `const RELEVOS={10:${JSON.stringify(rel)},`);
  if (s.includes('const A=RELEVOS[CI+1];')) s = troca(s, 'const A=RELEVOS[CI+1];', 'const A=RELEVOS[CIR.id||CI+1];'); // a pista 11 já faz esta troca
  s = troca(s, '//M7>', mus + '\n//M7>');
  s = s.replace(/Os (\d+) circuitos em ordem/, (m, n) => `Os ${+n + 1} circuitos em ordem`);
  return s;
};
