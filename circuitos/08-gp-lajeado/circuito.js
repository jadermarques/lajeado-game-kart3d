// Circuito 8, GP Lajeado (só no Kart 3D): três voltas entre o Triângulo da Faleiro e a torre Lyall.
// O traçado sai de circuitos/08-gp-lajeado/circuito.py (data8.json e circuito8.json). Aqui a pista entra na lista do jogo com o cenário
// das pistas 4 e 7 levado para a posição nova, o shopping de dia, a tarde que vira noite ao longo das voltas e a trilha.
// Mudou aqui: rodar monta.js e gera.js 8.
const fs = require('fs'), path = require('path');
module.exports = (s, troca) => {
  const M = JSON.parse(fs.readFileSync(path.join(__dirname, 'circuito.json'), 'utf8')), rel = M.relevo; delete M.relevo;
  const mus = fs.readFileSync(path.join(__dirname, 'musica.js'), 'utf8');
  s = troca(s, 'const CIRCS=[', `// ---------------------------------------------------------------- circuito 8: GP Lajeado (trechos das pistas 4 e 7)
const C8=${JSON.stringify(M)},c8a=s=>s>=C8.A4&&s<=C8.B4?(s-C8.A4)*C8.k:null,c8b=s=>s>=C8.A7&&s<=C8.B7?C8.oB+(s-C8.A7)*C8.k:null;
const c8F=(T,f)=>T.map(r=>{const a=f(r[0]),b=f(r[1]);return a==null||b==null?null:[a,b].concat(r.slice(2))}).filter(Boolean);   // [s0,s1,...]
const c8P=(T,f)=>T.map(r=>{if(r[4]==='xy')return r;const a=f(r[1]);return a==null?null:[r[0],a].concat(r.slice(2))}).filter(Boolean); // [nome,s,...]
const c8X=(T,f)=>T.map(o=>{const a=f(o.s0),b=f(o.s1);return a==null||b==null?null:Object.assign({},o,{s0:a,s1:b})}).filter(Boolean);
const c8R=(T,f,lo,hi)=>T.map(([a,b])=>[f(Math.max(a,lo)),f(Math.min(b,hi))]).filter(q=>q[0]!=null&&q[1]!=null&&q[1]>q[0]+4);
const C8Z=C8.sz-30;/* a linha fica na frente da Galo Pneus (do outro lado do canteiro); 30 m antes do ponto medido, para a loja aparecer à esquerda desde o fim do grid */ // largada em frente à Galo Pneus (que fica do outro lado da avenida), sentido norte, ao lado do McDonald's
const CIRC8={n:'GP LAJEADO',sub:'Valeiro · viaduto · shopping · Lial · SeuCredito',file:'data8.json',km:'3,9 km por volta · 3 voltas · a tarde vira noite',laps:3,gp:1,galo:C8.galo,cruz:C8.cruz,dupla:C8.dupla,paineis:[C8Z-650,C8Z-470,C8Z-290,C8Z-120],dusk:1,vmul:[1.7,1.65,1.65],sk:2.4,dmax:1.2,draft:1,svd:45,party:1,
 vary:[[0,C8.L,VPQ,VPQT,.4]],xb:[],fx:c8X(FX7,c8b),flatX:[],zebra:[],veg:[],crowd:[[C8Z-95,C8Z+110]],stu:[[C8Z-150,C8Z+60]].concat(c8R(CIRC7.stu,c8b,C8.A7,C8.B7)),sz:C8Z,boxs:[400,900,1500,2100,2700,3300],res:2,tex:140,hill:0,fans:.4,hw2:1,
 cut:['GRADESCO','LOJAS BAÍA','DROGA PRAIA','CHIQUITO','LOJAS COLIBRI','CONECTA','PONTE DO RIO TAQUARI','RAVAN','PRAÇA DA LIAL','UNIVALES'],logo:{'BANCO BRASILEIRO':['#ffe600','#1f3f9a']},
 SV:c8F(SV4,c8a).concat(c8F(SV7,c8b)),SPEC:SPEC6,SIGNS:c8P(SIGNS4,c8a).concat(c8P(SIGNS7,c8b)),LM2:c8P(LM24,c8a).concat(c8P(LM27,c8b)),PROPS:c8P(PROPS4,c8a).concat(c8P(PROPS7,c8b).filter(p=>!PROPS4.some(q=>q[0]===p[0]&&q[1]===p[1]&&q[2]===p[2])))};
// de dia a pista 8 só precisa do shopping da pista 7 (paredes, lojas e piso); as luzes da noite ficam de fora
function gp8(){mall7();/* ipês amarelos no canteiro da avenida (inventado: decoração do evento) */const [a,b]=C8.dupla[1];for(let s=a+13;s<b;s+=26){const i=idxOf(s);if(TLA[i]!==4||WLA[i]-HWA[i]<3.2/* canteiro estreito: a copa cairia sobre a pista */||Math.hypot(TX[i]+53,TY[i]+1110)<55||(s>S0-70&&s<S0+24)/* a Galo Pneus fica à vista da largada */||CIR.paineis.some(p=>Math.abs(p-s)<9))continue;const q=ptAt(s,-WLA[i]);SPR.push({x:q[0],y:q[1],z:0,img:'treeipe',w:5.2})}
/* cavaletes de orientação. fora(x,y,j): o ponto não cai no asfalto de nenhum outro trecho (j = índice do próprio trecho) */
const fora=(x,y,j,m)=>{for(let i=0;i<N;i++){const dj=Math.abs(i-j);if(Math.min(dj,N-dj)<25)continue;const dx=x-TX[i],dy=y-TY[i];if(dx*dx+dy*dy<(HWA[i]+m)*(HWA[i]+m))return false}return true};
const cav=(s,d,m)=>{const q=ptAt(s,d);if(fora(q[0],q[1],idxOf(s),m))SPR.push({x:q[0],y:q[1],z:0,img:'cav',w:2.6,gp:1})};
/* 1) no cruzamento ao norte do viaduto: cada braço ganha cavaletes dos dois lados, com passagem só onde o outro braço cruza */
for(let n=SPR.length-1;n>=0;n--)if(SPR[n].img==='cav'&&!SPR[n].gp&&C8.cruz.some(c=>{const p=ptAt(c,0);return Math.hypot(SPR[n].x-p[0],SPR[n].y-p[1])<70}))SPR.splice(n,1);
for(const c of C8.cruz)for(let s=c-58;s<=c+58;s+=4){const i=idxOf(s);for(const sd of [-1,1])if((sd<0?TLA:TRA)[i]===2)cav(s,sd*(HWA[i]+.55),1.5)}
/* 2) onde os dois sentidos dividem o mesmo asfalto (sob o viaduto e perto dele): fileira de cavaletes no meio */
{const [a,b]=C8.dupla[0];for(let s=a;s<b;s+=6){const i=idxOf(s);if(TLA[i]===4&&WLA[i]-HWA[i]<1.3)cav(s,-WLA[i],.12)}}}
const CIRCS=[`);
  s = troca(s, 'CIRC5,CIRC6,CIRC7];', 'CIRC5,CIRC6,CIRC7,CIRC8];');
  s = troca(s, 'if(CIR.night)night7();buildMini();', 'if(CIR.night)night7();else if(CIR.gp)gp8();buildMini();');
  // a tarde vira noite ao longo de todas as voltas, não só da primeira
  s = troca(s, 'PL?clamp(PL.prog/LF,0,1)', 'PL?clamp(PL.prog/(LF*LAPS),0,1)', 2);
  s = troca(s, 'const RELEVOS={', `const RELEVOS={8:${JSON.stringify(rel)},`);
  s = troca(s, 'function altN(q,i){', 'ALTURAS[7]=ALTURAS[6];function altN(q,i){'); // mesmos prédios da pista 7, na mesma ordem
  s = troca(s, '//M7>', mus + '\n//M7>');
  s = troca(s, 'Os 7 circuitos em ordem', 'Os 8 circuitos em ordem');
  return s;
};
