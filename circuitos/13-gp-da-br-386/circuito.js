// Circuito 13, GP da BR-386 (só no Kart 3D): só a rodovia, da Fruki ao trevo da RS-130, ida por uma pista e volta pela outra.
// O traçado sai de circuitos/13-gp-da-br-386/circuito.py (data13.json e circuito13.json). Aqui a pista entra na lista do jogo.
// A pasta das fachadas e do horizonte é sempre a 13 (CIR.id), seja qual for a posição da pista na lista.
// Mudou aqui: rodar monta.js e gera.js 13.
const fs = require('fs'), path = require('path');
module.exports = (s, troca) => {
  const M = JSON.parse(fs.readFileSync(path.join(__dirname, 'circuito.json'), 'utf8')), rel = M.relevo, pon = M.pontes; delete M.relevo; delete M.pontes;
  const reg = (re, por) => { if (!re.test(s)) throw new Error('circuito13: trecho mudou: ' + re); s = s.replace(re, por); };
  s = troca(s, 'const CIRCS=[', `// ---------------------------------------------------------------- circuito 13: GP da BR-386 (só a rodovia, com arquibancadas)
const C13=${JSON.stringify(M)};
const c13f=s=>{const a=C13.m2[Math.floor(s/10)];return a===undefined||a<0?null:(a+s%10)%C13.L}; // metro da pista 2 -> metro desta pista (mesmo lugar e sentido)
// totens de beira de estrada no trecho novo (nomes do Overture Maps Places; [nome, s, lado, grande])
const TOT13=[['MOTOMECÂNICA|LOCADORA',1236,1],['HOTEL|LOCATELLO',1284,1],['CROSSFIT|LAJEADO',1330,1],['REI DO BURGER',1566,1],['DOCES E SALGADOS|DA BABI',1668,1],['RAKASA|TUBOS E CONEXÕES',3040,1],['JUCA DAS PEÇAS',3096,1],['IGREJA BELÉM',3822,1],['COLETÂNIA|MÓVEIS',3862,1]];
// outdoors lidos nas fotos de rua (Mapillary, 2019 e 2023); o lugar de cada um é aproximado
const OUT13=[['ANUNCIE AQUI',1168,1,['#ffffff','#b3202a']],['SÃO PEDRO|FARMÁCIAS',1436,1,['#ffd400','#0a6b3a']],['ANUNCIE AQUI',1730,1,['#ffffff','#1d3fa3']],['ANUNCIE AQUI',1900,1,['#1d2f7a','#ffffff']],
 ['ANUNCIE AQUI',3176,1,['#c2202c','#ffffff']],['SECOBRE',3302,1,['#0e7d5c','#ffffff']],['UNI DUNI TÁ|FESTAS INFANTIS',3424,1,['#fff7d6','#d2378a']],['UNIVALES|GRADUAÇÃO',3486,1,['#1d3fa3','#ffd23f']],['ANUNCIE AQUI',3640,1,['#c2202c','#ffffff']]];
const CIRC13={n:'GP DA BR-386',sub:'Fruti · viaduto · shopping · trevo da RS-130',file:'data13.json',km:'4,8 km por volta · 2 voltas · arquibancada cheia na largada',laps:2,pro:1,id:13,hz:13,fica:[[-375,-1400,150]],totens:TOT13,shop:{frente:[-467,-1428,-304,-1319,-282,-1350],lado:1,alt:11,torre:42},passarela:[1498,-22.4,9.6,[8.7,-6.8,-21.4]],passarelas:[[1652,-22.4,9.6,[8.7,-6.8,-21.4]]],mureta:[[1380,1900,-6.85]],frentes:[['kia',1376,7,[-309.2,-1297.4,-286.9,-1281.9]],['zag',3344,4.6,null,21,24],['arco',3208,8,[-498,-1337.8,-527,-1343.5]]],outdoors:OUT13,palmas:[1396,1418,1440,1462,1530,1552,1574].map(s=>[s,13]),limpo:[[1380,1620,1],[1340,1410,1],[3306,3384,1],[3170,3250,1],[1400,1478,-1],[1534,1614,-1],[3374,3444,-1],...TOT13.concat(OUT13).map(t=>[t[1]-34,t[1]+34,t[2]])],arq:C13.arq.filter(a=>a[0]<C13.sz&&a[1]>C13.sz-140&&a[1]-a[0]>80),/* uma arquibancada só, ao lado do grid */vmul:[1.83,1.782,1.782],draft:1,svd:45,party:1,
 vary:[[0,C13.pasq[0]-90,VBR,VBRT,.08],[C13.pasq[0]-90,C13.pasq[0]+90,VPQ,VPQT,.34],[C13.pasq[0]+90,C13.pasq[1]-90,VBR,VBRT,.08],[C13.pasq[1]-90,C13.pasq[1]+90,VPQ,VPQT,.34],[C13.pasq[1]+90,C13.L,VBR,VBRT,.08]],sz:C13.sz,boxs:[700,1500,2300,3100,3900,4500],res:2,tex:140,hill:0,fans:.05,hw2:1,hump:C13.hump,humpNs:['VIADUTO DA PASQUALINI','VIADUTO DA RS-130','VIADUTO DA PASQUALINI'],crowd:[],SV:c8F(SV2,c13f).filter(r=>r[1]>r[0]),SPEC:SPEC2,SIGNS:c8P(SIGNS2,c13f),LM2:[...c8P(LM22,c13f),['SHOPPING DO VALE',1470,1],['TREVO DA RS-130',2090,1],['HOTEL LOCATELLO',1284,1]],PROPS:c8P(PROPS2.filter(p=>p[4]!=='xy'),c13f),cut:['POSTO VALEIRO','RAVAN']};
const CIRCS=[`);
  reg(/(CIRC5,CIRC6,CIRC7[A-Z0-9,]*)\];/, '$1,CIRC13];');
  reg(/const curva3D=/, `{const k=CIRCS.indexOf(CIRC13)+1;RELEVOS[13]=${JSON.stringify(rel)};PONTES3D[k]=${JSON.stringify(pon)}}\nconst curva3D=`);
  s = troca(s, "msg=CIR.humpN?", "msg=CIR.humpNs?(CIR.humpNs[CIR.hump.findIndex(h=>pr.s>=h[0]-12&&pr.s<=h[3]+12)]||''):CIR.humpN?");
  s = troca(s, "state='count';count=4.8;", "state='count';count=CIR.pro?11.5:4.8;"); // pista 13: as equipes preparam os karts e liberam a pista antes das luzes
  s = troca(s, "count-=dt;const ls=count>4?0:", "count-=dt;if(CIR.pro){if(count>4.7){msg=count>8.2?'EQUIPES NO GRID':'LIBEREM A PISTA!';msgT=.25}else if(msg==='LIBEREM A PISTA!')msg=''}const ls=count>4?0:");
  s = troca(s, '//M7>', fs.readFileSync(path.join(__dirname, 'musica.js'), 'utf8') + '\n//M7>');
  reg(/Os (\d+) circuitos em ordem/, (m, n) => `Os ${+n + 1} circuitos em ordem`);
  return s;
};
