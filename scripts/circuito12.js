// Pista 12, "Verão na Beira Rio": dia de sol forte por ruas que nenhuma outra pista usa. Traçado, prédios e relevo em
// data12.json (scripts/circuito12.py); céu, nuvens, sol, miragem, pandorgas e barcos em verao.js.
// `id:12` diz em que pasta estão as fachadas, o horizonte e as ruas (c12, relevo12...), seja qual for a posição na lista.
const fs = require('fs'), path = require('path');
module.exports = (s, troca) => {
  const M = JSON.parse(fs.readFileSync(path.join(__dirname, 'circuito12.json'), 'utf8')), rel = M.relevo; delete M.relevo;
  const mus = fs.readFileSync(path.join(__dirname, 'musica12.js'), 'utf8');
  s = troca(s, 'const CIRCS=[', `// ---------------------------------------------------------------- circuito 12: Verão na Beira Rio
const C12=${JSON.stringify(M)},C12Q=C12.loc;
const CIRC12={n:'VERÃO NA BEIRA RIO',sub:'Beira Rio · São Leopoldo · Arnoldo Uhry · Dois Irmãos',file:'data12.json',id:12,verao:1,casas:1,km:'${(M.L / 1000).toFixed(1).replace('.', ',')} km por volta · 2 voltas · sol e muito calor',laps:2,vmul:[1.7,1.65,1.65],sk:2.4,dmax:1.2,draft:1,svd:45,party:1,
 beira:C12.beira,vista:[[330,790],[1540,2110]],alto:C12.alto,vary:[[0,C12.L,VPQ,VPQT,0]],xb:[],flatX:[],zebra:[],veg:[],crowd:[[C12.sz-95,C12.sz+110]],stu:[[C12Q.eeem[0]-90,C12Q.eeem[0]+70]],chairs:[[C12.sz-60,C12.beira[1]-40],[C12.alto[0]+40,C12.alto[1]-200]],sz:C12.sz,boxs:[700,1500,2300,3200,4100,5000],res:2,tex:140,hill:0,fans:.22,hw2:1,
 SV:[],SPEC:{},SIGNS:[['ESCOLA SANTO ANTÔNIO',C12Q.eeem[0],C12Q.eeem[1],'#1f5fb8','#ffffff',2.7,.8,24],['UBS NOVO TEMPO',C12Q.ubs[0],C12Q.ubs[1],'#ffffff','#1f7a4a',2.7,.8,24],['RÁDIO TOTAL FM',C12Q.radio[0],C12Q.radio[1],'#d42a2a','#ffffff',2.6,.8,24],['FARMÁCIA DO CEDRO',C12Q.farm[0],C12Q.farm[1],'#1f7a3a','#ffffff',2.6,.8,24]],
 LM2:[['AV. BEIRA RIO',C12.sz+160,-1],['RIO TAQUARI',1750,-1],['ESCOLA SANTO ANTÔNIO',C12Q.eeem[0],C12Q.eeem[1]],['POSTO DE SAÚDE NOVO TEMPO',C12Q.ubs[0],C12Q.ubs[1]],['ALTO DA ARNOLDO UHRY',C12Q.ubs[0]+130,1],['RÁDIO TOTAL FM',C12Q.radio[0],C12Q.radio[1]],['FARMÁCIA DO CEDRO',C12Q.farm[0],C12Q.farm[1]]],PROPS:[]};
// gente de cadeira e guarda-sol nos trechos abertos (verao.js põe os guarda-sóis em CIR.praia); cleanTrack() roda depois
function praia12(){CIR.praia=[];for(let s=CIR.beira[0]+40,n=0;s<CIR.alto[1]+700;s+=(n%3===2?74:9),n++){const i=idxOf(s),g=TLA[i]===4?-1:TRA[i]===4?1:0;if(!g||Math.abs(K[i])>1/90)continue;const d=g*(HWA[i]+6.4),q=ptAt(s,d);if(FAC.some(f=>Math.hypot((f.x1+f.x2)/2-q[0],(f.y1+f.y2)/2-q[1])<5))continue;CIR.praia.push(q);for(const o of[-1.1,1.2]){const c=ptAt(s+o,d-g*.9);SPR.push({x:c[0],y:c[1],z:0,img:'chair'+((n*2+(o>0))%6),w:1.35,anim:n%6})}}}
const CIRCS=[`);
  s = troca(s, 'cleanTrack();if(CIR.night)night7();', 'if(CIR.verao)praia12();cleanTrack();if(CIR.night)night7();');
  const n0 = s.length; s = s.replace(/(CIRC5,CIRC6,CIRC7(?:,CIRC\d+)*)\];/, '$1,CIRC12];'); if (s.length === n0) throw Error('lista CIRCS mudou');
  // na pista 12 as casas têm a altura medida por satélite; as cores continuam variadas, e casa não vira loja
  s = troca(s, 'if(vb&&!ZM){H=hs||vb[0];', 'if(vb&&!ZM){H=CIR.casas?h:hs||vb[0];');
  s = troca(s, 'shop:H>3.5&&!NS&&ST!==13&&ST!==7,', 'shop:H>3.5&&!NS&&ST!==13&&ST!==7&&!(CIR.casas&&bi%4),');
  s = troca(s, 'const RELEVOS={', `const RELEVOS={V12:${JSON.stringify(rel)},`);
  s = troca(s, 'const A=RELEVOS[CI+1];', "const A=RELEVOS[CIR.id?'V'+CIR.id:CI+1];");
  s = troca(s, 'const a=ALTURAS[CI];', 'const a=CIR.id?null:ALTURAS[CI];');
  s = troca(s, 'of PONTES3D[CI+1]||[]', 'of CIR.id?[]:PONTES3D[CI+1]||[]');
  s = troca(s, 'of REV3D[CI + 1] || []', 'of (CIR.id ? 0 : REV3D[CI + 1]) || []');
  s = troca(s, '//M7>', mus + '\n//M7>');
  s = s.replace(/Os (\d+) circuitos em ordem/, (m, n) => `Os ${+n + 1} circuitos em ordem`);
  return s;
};
