// Gravação e reprise dos melhores momentos.
// ---------------------------------------------------------------- final do campeonato: clipe do campeão (20 s) e pódio na largada do centro
// Durante cada corrida do campeonato o jogo guarda a posição dos karts perto do jogador (10 por segundo). Quando acontece um lance
// (ultrapassagem, pinhão na mosca, derrapagem com turbo, largada foguete, chegada), os 4 s em volta dele viram um "lance" guardado no campeonato.
// Os quadros do clipe são desenhados pelo próprio jogo nas telas de resultado (com o circuito ainda montado), para o final não precisar esperar.
const HLN=5,HLSEC=20,HLKEEP=3;
let HR=null,HLF=new Map(),HLJ=null,HLT=0;
const hlId=h=>h.r+':'+h.t;
function hlStart(){HR=null;HLJ=null;if(!CH||NET||QL)return;CH.hl=(CH.hl||[]).filter(h=>h.r!==CH.round);CH.wx=CH.wx||{};
  CH.wx[CH.round]=RAIN?{a:RAIN.a,len:RAIN.len,pud:PUD.map(p=>[p.s,p.d,p.r,p.x,p.y])}:null;
  HR={a:0,buf:[],ah:{},cur:null,dr:0,fin:false,go:rocket===1}}
function hlEv(ty,sc,ci){const R=HR;if(!R)return;if(R.cur){R.cur.sc+=sc*.8;R.cur.l.push([ty,ci,PL.place]);R.cur.end=Math.min(R.cur.t0+2.6,raceT+1.6)}
  else R.cur={t0:raceT,end:raceT+1.6,sc,l:[[ty,ci,PL.place]]}}
function hlTick(dt){const R=HR;if(!R||!PL||PL.dq)return;const c=v=>Math.round(v*100);
  R.a-=dt;if(R.a<=0){R.a+=.1;const ks=[];for(const k of [PL,...KARTS]){if(k.dq||(k===PL&&ks.length)||Math.hypot(k.x-PL.x,k.y-PL.y)>75)continue;
      ks.push([k.ci,c(k.x),c(k.y),c(k.a),c(k.hz),c(k.prog),(k.drift+1)|(k.dc>2?2:k.dc>.9?1:0)<<2|(k.fin?16:0)])}
    const ob=[];for(const [A,ty] of [[PEELS,0],[SHOTS,1]])for(const p of A)if(Math.hypot(p.x-PL.x,p.y-PL.y)<60)ob.push([ty,c(p.x),c(p.y)]);
    R.buf.push([c(raceT),PL.place,PL.lap,ks,ob]);if(R.buf.length>44)R.buf.shift()}
  if(R.go&&raceT>.5){R.go=false;hlEv('go',3)}
  if(!PL.fin){const last=PL.prog>=(LAPS-1)*LF+(LAPS>1?0:.75*LF);
    for(const k of KARTS){if(k===PL||k.dq)continue;const d=PL.prog-k.prog,s=R.ah[k.ci];if(d>1.5){if(s===-1&&raceT>4&&!k.fin)hlEv('ot',4+(PL.place===1?3:0)+(last?1.5:0)+Math.min(2,Math.abs(KR[PL.idx])*40)+(PL.boost>0?1:0)+(wetAt(PL.s)>.3?1:0),k.ci);R.ah[k.ci]=1}else if(d<-1.5)R.ah[k.ci]=-1}
    if(R.dr>2&&!PL.drift&&PL.boost>0)hlEv('dr',2);R.dr=PL.drift?PL.dc:0}
  else if(!R.fin){R.fin=true;if(R.cur)hlSave(R.cur);R.cur={t0:raceT,end:raceT+1.9,sc:PL.place===1?8:PL.place<=3?3:1,l:[['fin',PL.place,PL.place]],f:1}}
  if(R.cur&&raceT>=R.cur.end){hlSave(R.cur);R.cur=null}}
function hlSave(q){const s=HR.buf.filter(b=>b[0]>=(raceT-4.05)*100);if(s.length<20)return;
  CH.hl.push({r:CH.round,t:Math.round(raceT*10),sc:Math.round(q.sc*10)/10,l:q.l,f:q.f||0,s:JSON.parse(JSON.stringify(s))});
  // guarda os melhores de cada etapa e sempre a chegada
  const mine=CH.hl.filter(h=>h.r===CH.round&&!h.f).sort((a,b)=>b.sc-a.sc).slice(0,HLKEEP);CH.hl=CH.hl.filter(h=>h.r!==CH.round||h.f||mine.includes(h))}
// escolhe os lances: a melhor chegada fecha o clipe; antes, o melhor lance de cada etapa e depois os de maior nota, em ordem de corrida
function hlPick(){const A=(CH&&CH.hl)||[];if(!A.length)return[];const fin=A.filter(h=>h.f).sort((a,b)=>b.sc-a.sc||b.r-a.r)[0],o=[];
  const far=h=>o.every(q=>q.r!==h.r||Math.abs(q.t-h.t)>=30)&&(!fin||fin.r!==h.r||Math.abs(fin.t-h.t)>=30);
  const B=A.filter(h=>h!==fin).sort((a,b)=>b.sc-a.sc),n=HLN-(fin?1:0);
  for(const h of B)if(o.length<n&&!h.f&&!o.some(q=>q.r===h.r)&&far(h))o.push(h);
  for(const h of B)if(o.length<n&&!o.includes(h)&&far(h))o.push(h);
  o.sort((a,b)=>a.r-b.r||a.t-b.t);if(fin)o.push(fin);return o}
function hlCap(h){const nm=q=>nomeDe(q[1]),ot=h.l.filter(q=>q[0]==='ot'),lead=ot.some(q=>q[2]===1);
  if(h.f){const p=h.l[0][1];return p===1?'VITÓRIA!':'CHEGADA EM '+p+'º LUGAR'}
  if(ot.length>1)return ot.length+' ULTRAPASSAGENS'+(lead?' E A LIDERANÇA!':' SEGUIDAS!');
  if(ot.length)return lead?'PASSOU '+nm(ot[0])+' E ASSUMIU A PONTA!':'ULTRAPASSAGEM SOBRE '+nm(ot[0]);
  const ty=h.l[0][0];return ty==='hit'?'PINHÃO NA MOSCA: '+nm(h.l[0]):ty==='go'?'LARGADA FOGUETE!':'DERRAPAGEM COM TURBO!'}
// tempo do clipe (0 a 1) -> tempo do lance: câmera lenta no meio
function hlWarp(u){return u<.32?u/.32*.4:u<.72?.4+(u-.32)/.4*.23:.63+(u-.72)/.28*.37}
function hlN(){return Math.max(1,hlPick().length)}
const hlFps=()=>MODE===0?20:15;
// desenha um quadro do lance h no buf, sem mexer na corrida que está na memória
function hlDraw(h,u){const sv=[KARTS,PL,state,cam,raceT,time,camP,camL,lastR,rainK,PEELS,SHOTS,BOXES,SPL,lightState,LAPS];const S=h.s,T0=S[0][0]/100,T1=S[S.length-1][0]/100,tt=T0+(T1-T0)*hlWarp(u);
  const at=t=>{let i=0;while(i<S.length-2&&S[i+1][0]/100<=t)i++;const a=S[i],b=S[i+1];return[a,b,clamp((t-a[0]/100)/((b[0]-a[0])/100||1),0,1)]};
  try{const [A,B,f]=at(tt);KARTS=[];
    for(const a of A[3]){const b=B[3].find(q=>q[0]===a[0])||a,li=j=>(a[j]+(b[j]-a[j])*f)/100,an=a[3]/100+adiff(b[3]/100,a[3]/100)*f;
      const x=li(1),y=li(2),p=proj(x,y,-1),fl=a[6];KARTS.push({ci:a[0],x,y,a:an,m:an,hz:li(4),prog:li(5),s:p.s,d:p.d,idx:p.i,drift:(fl&3)-1,dc:[0,1.2,2.2][fl>>2&3],fin:fl&16?1:0,dq:0,place:A[1],lap:A[2],v:10,boost:0,spin:0})}
    PL=KARTS[0];state='race';LAPS=CIR.laps;raceT=tt;time=tt;lightState=4;BOXES=[];SPL=[];
    PEELS=A[4].filter(o=>!o[0]).map(o=>({x:o[1]/100,y:o[2]/100}));SHOTS=A[4].filter(o=>o[0]).map(o=>({x:o[1]/100,y:o[2]/100}));
    // câmera de replay: atrás do kart, girando devagar de um lado para o outro, sem entrar na parede
    const [C,E,g]=at(Math.max(T0,tt-.22)),hd=C[3][0][3]/100+adiff(E[3][0][3]/100,C[3][0][3]/100)*g,ta=Math.atan2(TNY[PL.idx],TNX[PL.idx]);
    const side=(h.t%2?1:-1),base=ta+clamp(adiff(hd,ta),-.5,.5),ang=base+side*(.30-.60*u),ds=CAMD*(1.12-.27*Math.sin(Math.PI*u));
    let cx=PL.x-ds*Math.cos(ang),cy=PL.y-ds*Math.sin(ang);const q=proj(cx,cy,PL.idx),lim=Math.max(1,(q.d>0?WRA[q.i]:WLA[q.i])-1.2);if(Math.abs(q.d)>lim){const e=(Math.abs(q.d)-lim)*Math.sign(q.d);cx-=q.nx*e;cy-=q.ny*e}
    cam={x:cx,y:cy,a:Math.atan2(PL.y-cy,PL.x-cx)};
    const cp=proj(cx,cy,PL.idx);camP=SLP[cp.i]*.6;camL=HV?2.2*smst(1,7,HMP?hmp(cp.s):elv(cp.s)):0;lastR=performance.now();rainK=wetAt(PL.s);render()}
  finally{[KARTS,PL,state,cam,raceT,time,camP,camL,lastR,rainK,PEELS,SHOTS,BOXES,SPL,lightState,LAPS]=sv}}
// quadros prontos: HLF[id] = {n, fr:[Blob]}
function hlOne(h,nc){const n=Math.round(HLSEC/nc*hlFps()),id=hlId(h);let F0=HLF.get(id);if(!F0||F0.n!==n){F0={n,k:0,fr:[]};HLF.set(id,F0)}if(F0.k>=n)return true;
  const i=F0.k++;hlDraw(h,i/(n-1));const sc=MODE===0?Math.min(1.5,RS):Math.min(1,RS),c=cnv(Math.round(WL*sc),Math.round(448*sc)),g=c.getContext('2d');g.drawImage(window.R3D&&R3D.on?R3D.tela:buf,0,0,c.width,c.height);if(window.R3D&&R3D.on&&state==='result')render();
  F0.w=(F0.w||0)+1;c.toBlob(b=>{F0.fr[i]=b;F0.w--},'image/jpeg',.82);return F0.k>=n}
// adianta o trabalho nas telas de resultado e de classificação: um quadro por vez
function hlBack(dt){if(!CH||NET||!CH.last||LOADED!==CH.last.ci||(state!=='result'&&!(state==='camp'&&CHP==='table')))return;
  HLT-=dt;if(HLT>0)return;if(!HLJ){const A=(CH.hl||[]).filter(h=>h.r===LOADED);HLJ=[...A.filter(h=>!h.f).sort((a,b)=>b.sc-a.sc).slice(0,2),...A.filter(h=>h.f)]}
  if(!HLJ.length)return;const t=performance.now();if(hlOne(HLJ[0],HLN))HLJ.shift();HLT=(performance.now()-t)/1000*1.2}
