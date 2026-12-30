// Circuito 13, GP da BR-386 (só no Kart 3D): só a rodovia, da Fruki ao trevo da RS-130, ida por uma pista e volta pela outra.
// O traçado sai de scripts/circuito13.py (data13.json e circuito13.json). Aqui a pista entra na lista do jogo.
// A pasta das fachadas e do horizonte é sempre a 13 (CIR.id), seja qual for a posição da pista na lista.
// Mudou aqui: rodar monta.js e gera.js 13.
const fs = require('fs'), path = require('path');
module.exports = (s, troca) => {
  const M = JSON.parse(fs.readFileSync(path.join(__dirname, 'circuito13.json'), 'utf8')), rel = M.relevo, pon = M.pontes; delete M.relevo; delete M.pontes;
  const reg = (re, por) => { if (!re.test(s)) throw new Error('circuito13: trecho mudou: ' + re); s = s.replace(re, por); };
  s = troca(s, 'const CIRCS=[', `// ---------------------------------------------------------------- circuito 13: GP da BR-386 (só a rodovia, com arquibancadas)
const C13=${JSON.stringify(M)};
const c13f=s=>{const a=C13.m2[Math.floor(s/10)];return a===undefined||a<0?null:(a+s%10)%C13.L}; // metro da pista 2 -> metro desta pista (mesmo lugar e sentido)
const CIRC13={n:'GP DA BR-386',sub:'Fruki · viaduto · shopping · trevo da RS-130',file:'data13.json',km:'4,8 km por volta · 2 voltas · arquibancadas cheias',laps:2,pro:1,id:13,hz:13,arq:C13.arq,vmul:[1.83,1.782,1.782],draft:1,svd:45,party:1,
 vary:[[0,C13.pasq[0]-90,VBR,VBRT,.08],[C13.pasq[0]-90,C13.pasq[0]+90,VPQ,VPQT,.34],[C13.pasq[0]+90,C13.pasq[1]-90,VBR,VBRT,.08],[C13.pasq[1]-90,C13.pasq[1]+90,VPQ,VPQT,.34],[C13.pasq[1]+90,C13.L,VBR,VBRT,.08]],sz:C13.sz,boxs:[700,1500,2300,3100,3900,4500],res:2,tex:140,hill:0,fans:.05,hw2:1,hump:C13.hump,humpNs:['VIADUTO DA PASQUALINI','VIADUTO DA RS-130','VIADUTO DA PASQUALINI'],crowd:[],SV:c8F(SV2,c13f).filter(r=>r[1]>r[0]),SPEC:SPEC2,SIGNS:c8P(SIGNS2,c13f),LM2:c8P(LM22,c13f),PROPS:c8P(PROPS2.filter(p=>p[4]!=='xy'),c13f),cut:['POSTO FALEIRO','HAVAN']};
const CIRCS=[`);
  reg(/(CIRC5,CIRC6,CIRC7[A-Z0-9,]*)\];/, '$1,CIRC13];');
  reg(/const curva3D=/, `{const k=CIRCS.indexOf(CIRC13)+1;RELEVOS[13]=${JSON.stringify(rel)};PONTES3D[k]=${JSON.stringify(pon)}}\nconst curva3D=`);
  s = troca(s, "msg=CIR.humpN?", "msg=CIR.humpNs?(CIR.humpNs[CIR.hump.findIndex(h=>pr.s>=h[0]-12&&pr.s<=h[3]+12)]||''):CIR.humpN?");
  s = troca(s, "state='count';count=4.8;", "state='count';count=CIR.pro?11.5:4.8;"); // pista 13: as equipes preparam os karts e liberam a pista antes das luzes
  s = troca(s, "count-=dt;const ls=count>4?0:", "count-=dt;if(CIR.pro){if(count>4.7){msg=count>8.2?'EQUIPES NO GRID':'LIBEREM A PISTA!';msgT=.25}else if(msg==='LIBEREM A PISTA!')msg=''}const ls=count>4?0:");
  s = troca(s, '//M7>', fs.readFileSync(path.join(__dirname, 'musica13.js'), 'utf8') + '\n//M7>');
  reg(/Os (\d+) circuitos em ordem/, (m, n) => `Os ${+n + 1} circuitos em ordem`);
  return s;
};
