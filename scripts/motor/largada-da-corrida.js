// Cilindradas, criação dos karts e começo de uma corrida.
// ---------------------------------------------------------------- corrida
// velocidade de cada cilindrada (pedido de Jader, 20 dez): 50cc como antes; 100cc +20%; 150cc +20% sobre o 100cc
const CC=[{n:'50cc',v:22},{n:'100cc',v:31.8},{n:'150cc',v:38.16}];
let pick=0,KARTS=[],PL,BOXES=[],PEELS=[],SHOTS=[],time=0,state='load',raceT=0,count=0,lightState=0,cc=1,sel=0,menuI=0,results=null,msg='',msgT=0,paused=false,finT=0,bestLap=null,lastName='',nameT=0,wrongT=0;
// dificuldade por cilindrada: v = velocidade máx. da IA, al = quanto da aderência a IA usa nas curvas, var = quanto ela se afasta do traçado ideal,
// rub = ajuda/atraso do elástico (atrás, à frente), q = tempo de qualificação da IA (multiplica a volta simulada)
const GRIP=26;// aderência lateral do kart no seco (m/s²): passar disso faz o kart escorregar para fora e perder velocidade
const DIF=[{v:.95,al:.58,var:1.7,rub:[.06,.10],q:1.045},{v:.99,al:.68,var:1.1,rub:[.07,.13],q:1.012},{v:1.015,al:.75,var:.7,rub:[.07,.15],q:1.0}];
// opções da próxima corrida (campeonato): {q:1} qualificação, {grid:[ci...],rain} largada pela ordem da qualificação
let NXT=null,QL=null,CH=null,CHP='',FF=0;
function mkKart(ci,g,pid,NS,me){const s=S0-6-g*7,d=gridD(g);const p=ptAt(s,d);const a=Math.atan2(TNY[Math.floor(((s%L)+L)%L/DS)],TNX[Math.floor(((s%L)+L)%L/DS)]);
  const k={ci,x:p[0],y:p[1],a,m:a,v:0,hz:0,hv:0,drift:0,dc:0,boost:0,spin:0,item:0,roul:0,sd:1,pz:[0,0,0,0],pux:rnd()<.5?-1:1,tb:QL?0:TBN,tt:0,tp:0,lap:0,idx:-1,s:0,d:0,prog:0,cpN:0,cpT:[],half:false,fin:0,lapStart:0,laps:[],steer:0,ai:NS?(pid===-1&&NET.host):ci!==sel,pid,net:NS?(pid!==me&&!(pid===-1&&NET.host)):false,pname:NS&&pid>=0?((NET.players.find(p=>p.id===pid)||{}).name||''):'',
    lane:(rnd()-.5)*2,laneT:0,skill:.94+((ci*37)%7)/100,itemT:2+rnd()*4,bump:0,place:g+1,dq:0,stopT:0,pk:null};
  const pr=proj(k.x,k.y,-1);k.idx=pr.i;k.s=pr.s;k.prog=-((S0-pr.s+L)%L);return k}
function newRace(net){
  if(net&&net.t==='start'&&NET)avNet(net.slots.filter(q=>q.pid>=0).map(q=>({...NET.players.find(p=>p.id===q.pid),ci:q.ci}))),ncOn()&&ncAv();else avSet(CH?{[CH.sel]:avMeu()}:null);
  if(net&&net.t==='start'&&!NET)net=null;if(net&&net.t==='start')cc=net.cc;
  const O=(!net&&NXT)||{};NXT=null;if(net||CH)TTM=null;if(TTM&&!O.q){O.tt=1;O.rain=null}QL=O.q?{t0:0,sim:null,ai:null}:null;LAPS=O.q?qLaps():CIR.laps;
  recStart();paused=false;
  RAIN=null;restorePud();
  if(net&&net.t==='start'){RAIN=net.rain;if(RAIN&&CIR.pud){if(net.pud){PUD=net.pud.map(a=>({s:a[0],d:a[1],r:a[2],x:a[3],y:a[4]}));paintPud()}else makePud()}}
  else if(O.rain!==undefined){RAIN=O.rain;if(RAIN&&CIR.pud)makePud()}
  else if(CIR.rain&&Math.random()<CIR.rain){const len=1700+Math.random()*1500;RAIN={a:(S0+500+Math.random()*(L-len-700))%L,len};if(CIR.pud)makePud()}
  if(CIR.pocas)PUD=CIR.pocas.filter(p=>cc>=(p[3]||0)).map(p=>{const q=ptAt(p[0],p[1]);return{s:p[0],d:p[1],r:p[2],k:1,x:q[0],y:q[1]}});
  if(CH)CH.rain=RAIN;TMPO=null;
  KARTS=[];PEELS=[];SHOTS=[];const order=[];for(let i=0;i<8;i++)if(i!==sel)order.push(i);
  const NS=net&&net.t==='start'?net.slots:null,me=NET?NET.myId:0;
  // player sai em 5º; no campeonato pela ordem da qualificação; na qualificação sai sozinho
  const slots=NS?NS.map(q=>q.ci):O.q||O.tt?[sel]:O.grid?O.grid:[...order.slice(0,4),sel,...order.slice(4)];
  slots.forEach((ci,g)=>{const pid=NS?NS[g].pid:(ci===sel?0:-1);const k=mkKart(ci,g,pid,NS,me);KARTS.push(k);if(NS?pid===me:!k.ai)PL=k});
  BOXES=[];if(false)for(const off of BOXS)for(const f of[-.62,-.21,.21,.62]){const p=ptAt(S0+off,f*HWA[idxOf(S0+off)]);BOXES.push({x:p[0],y:p[1],t:0})}
  tpIni(O.q||O.tt);if(QL)QL.sim=simStart();ttIni(O.tt);
  cam.a=PL.a;cam.x=PL.x-CAMD*Math.cos(cam.a);cam.y=PL.y-CAMD*Math.sin(cam.a);
  state='count';count=CIR.pro?11.5:4.8;raceT=0;finT=0;gapT=0;gapN=0;results=null;lightState=0;msg=O.q?'QUALIFICAÇÃO':'';msgT=O.q?3:0;rocket=0;FGAP=false;SDF=SDQ=0;if(!MUS||MUS.t!==TX)muroSuave();trafInit();hlStart()}
// volta simulada: um kart da IA sozinho na pista, com a mesma física, 2 voltas; dá o tempo de referência da qualificação.
// roda aos pedaços (um pouco a cada quadro) para não travar a tela
// qualificação: 2 voltas nos circuitos curtos; 1 volta nos longos (os de volta única, 7 a 8 km), pedido de Jader
function qLaps(){return CIR.laps===1?1:2}
function simStart(){const k=mkKart(0,0,-1,null,0);k.ai=true;k.skill=.97;k.rub=1;k.sim=1;return{k,t:0,ts:[],lap:0,done:false,best:null}}
function simRun(S,steps){if(!S||S.done)return;const sv=KARTS,k=S.k;KARTS=[k];
  try{for(let n=0;n<steps;n++){k.rub=1;dvDe(k);const inp=aiInput(k,DT);physics(k,inp,DT);S.t+=DT;
    const nl=Math.floor(k.prog/LF)+1;if(k.prog>0&&nl>S.lap){S.ts.push(S.t);S.lap=nl;if(S.ts.length>qLaps()){S.done=true;break}}
    if(S.t>60+3*L/2){S.done=true;break}}}finally{KARTS=sv;obLiga(obV(PL));dvLiga(0)}
  if(S.done){const lp=[];for(let i=1;i<S.ts.length;i++)lp.push(S.ts[i]-S.ts[i-1]);S.laps=lp;S.best=lp.length?Math.min(...lp):S.t}}

