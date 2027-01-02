// GERADO por scripts/monta.js a partir de base/game.js. Não editar aqui.
// Lajeado Bit Kart — corrida de kart pseudo-3D (estilo 16 bits) pelas ruas reais do centro de Lajeado.
// Mundo em metros (x leste, y sul). Dados: ruas e prédios (OpenStreetMap / Overture Maps) em data.json.
'use strict';
{
const QRS=[1,2,.5],QNAME=['NORMAL','ALTA','LEVE'];// qualidade: 0 NORMAL, 1 ALTA, 2 LEVE (meia resolução)
let RS=1,CS=1,WL=512,VW=512,CX=256,OX=0;let VH=448,H0=156,F=360;const CAMD=8.0;let CAMH=3.0,camL=0;let RES=3;
let P2P=false,LF=1,HMP=null;let SLP=null,ELV=null,camE=0,Y0=H0,camP=0,lastR=0;
// altura do chão (m) num ponto s do circuito, para a lomba
let DKL=null,DKR=null,HV=null;
const smst=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const humpAt=s=>{if(CIR.aereo){const A=CIR.aereo.alt,n=A.length,q=(((s%L)+L)%L)/4,i=Math.floor(q)%n,f=q-Math.floor(q);return(A[i]*(1-f)+A[(i+1)%n]*f)/10}let e=0;if(CIR.hump)for(const h of CIR.hump)e+=h[4]*smst(h[0],h[1],s)*(1-smst(h[2],h[3],s));return e};
const humpNear=s=>(!!CIR.hump&&CIR.hump.some(h=>s>h[0]-200&&s<h[3]+200))||(!!CIR.wide&&CIR.wide.some(h=>s>h[0]&&s<h[1]));
const elo=(x,y)=>{const p=proj(x,y,-1),e=elv(p.s);if(DKL){const h=HMP?hmp(p.s):e;if(h>.03&&(p.d>DKR[p.i]+.4||p.d<-DKL[p.i]-.4))return HMP?e-h:0}return e};
// HMP: só a altura do viaduto ou da ponte, separada do relevo (circuito com relevo e ponte juntos); belv = chão embaixo da ponte
const hmp=s=>{if(P2P)s=Math.max(0,Math.min(L-DS*1.01,s));const q=(((s%L)+L)%L)/DS,i=Math.floor(q)%N,f=q-Math.floor(q);return HMP[i]*(1-f)+HMP[(i+1)%N]*f},belv=s=>HMP?elv(s)-hmp(s):0;
const elv=s=>{if(P2P)s=Math.max(0,Math.min(L-DS*1.01,s));const q=(((s%L)+L)%L)/DS,i=Math.floor(q)%N,f=q-Math.floor(q);return ELV[i]*(1-f)+ELV[(i+1)%N]*f};
let HWA,WLA,WRA,TLA,TRA; // por amostra: meia largura do asfalto, parede real à esquerda/direita, tipo (0 prédio, 1 muro, 2 rua fechada)
let LAPS=3;const DT=1/60;
const cv=document.getElementById('scr'),ctx=cv.getContext('2d');
const buf=document.createElement('canvas');buf.width=VW;buf.height=VH;let bctx=buf.getContext('2d');
let IMG=bctx.createImageData(VW,VH),PX=new Uint32Array(IMG.data.buffer),ZB=new Float32Array(VW*VH);
// imagem larga: em TV, celular deitado ou tela cheia a largura interna acompanha a proporção da tela (512 a 800 px, sempre 448 de altura)
// RS = escala da qualidade (0,5 LEVE, 1 NORMAL, 2 ALTA): só o número de pixels muda, a cena e a física são as mesmas
// CS = escala do canvas da tela (nunca abaixo de 1): na LEVE a cena é ampliada, mas placar e menus continuam nítidos
function setW(w,force){if(w===WL&&!force)return;WL=w;VW=w*RS;CX=VW/2;OX=(w-512)/2;buf.width=VW;buf.height=VH;bctx=buf.getContext('2d');IMG=bctx.createImageData(VW,VH);PX=new Uint32Array(IMG.data.buffer);ZB=new Float32Array(VW*VH);
  cv.width=WL*CS;cv.height=448*CS;document.documentElement.style.setProperty('--ar',String(VW/VH));if(SKY)buildSky()}
const rgb=(r,g,b)=>((255<<24)|(b<<16)|(g<<8)|r)>>>0;
const hex=h=>rgb(parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16));
const shade=(c,k)=>rgb(Math.min(255,(c&255)*k)|0,Math.min(255,(c>>8&255)*k)|0,Math.min(255,(c>>16&255)*k)|0);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const adiff=(a,b)=>{let d=a-b;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d};
let seed=12345;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const FONT='"Press Start 2P",monospace';

// ---------------------------------------------------------------- pista
let SZ=150,BOXS=[300,760,1150],D,N,TX,TY,TNX,TNY,TS,K,NAME,L,DS=2,S0;
function resample(p,ds){const o=[];let acc=0;const n=p.length;o.push(p[0].slice());
  for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];let seg=Math.hypot(b[0]-a[0],b[1]-a[1]),t=0;
    while(acc+seg-t>=ds){t+=ds-acc;acc=0;const f=t/seg;o.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f])}acc+=seg-t}
  if(Math.hypot(o[o.length-1][0]-o[0][0],o[o.length-1][1]-o[0][1])<ds*.5)o.pop();return o}
function smooth(p,w){const n=p.length,o=[];for(let i=0;i<n;i++){let x=0,y=0;for(let k=-w;k<=w;k++){const q=p[(i+k+n)%n];x+=q[0];y+=q[1]}o.push([x/(2*w+1),y/(2*w+1)])}return o}

// ---- pista com bifurcação (scripts/desvio.js)
let DV=null,DVC=null,DVON=0,DVM=null,DVA=null,DVNT=0;
const CORTE=i=>P2P&&i===N-1||DVC!==null&&DVC[i]===1;
const dvPed=i=>{if(i<=DV.nm)return -1;for(let q=0;q<DV.br.length;q++)if(i<=DV.br[q][1])return q;return -1};
const dixN=(i,j)=>{const d=Math.abs(i-j);if(!DV||DV.ok)return P2P?d:Math.min(d,N-d);const a=dvPed(i);return a!==dvPed(j)?1e6:a<0?Math.min(d,DV.nm-d):d};
function dvTrilho(){DV=DVC=DVM=DVA=null;DVON=0;if(!D.dv)return;DV={nm:D.dv.nm,br:D.dv.br,ok:0};DVNT=N;DVC=new Uint8Array(N);DVC[DV.nm]=1;for(const b of DV.br)DVC[b[1]]=1;
  const viz=(i,o)=>{const p=dvPed(i);if(p<0)return((i+o)%DV.nm+DV.nm)%DV.nm;return clamp(i+o,DV.br[p][0],DV.br[p][1])};
  for(let i=0;i<N;i++){const a=viz(i,-1),b=viz(i,1),x=TX[b]-TX[a],y=TY[b]-TY[a],l=Math.hypot(x,y)||1;TNX[i]=x/l;TNY[i]=y/l}
  for(let i=0;i<N;i++){const a=viz(i,-4),b=viz(i,4);K[i]=adiff(Math.atan2(TNY[b],TNX[b]),Math.atan2(TNY[a],TNX[a]))/(8*DS)}}
function dvRampa(){if(DV)for(let i=0;i<N;i++)if(DVC[i])SLP[i]=i?SLP[i-1]:0}
function buildTrack(){DV=DVC=null;DVON=0;
  const tk=D.tk;N=tk.length;TX=new Float32Array(N);TY=new Float32Array(N);TNX=new Float32Array(N);TNY=new Float32Array(N);K=new Float32Array(N);
  HWA=new Float32Array(N);WLA=new Float32Array(N);WRA=new Float32Array(N);TLA=new Uint8Array(N);TRA=new Uint8Array(N);
  for(let i=0;i<N;i++){const t=tk[i];TX[i]=t[0];TY[i]=t[1];HWA[i]=t[2];WLA[i]=t[3];WRA[i]=t[4];TLA[i]=t[5];TRA[i]=t[6]}P2P=!!CIR.p2p;benjaLarga();
  for(let i=0;i<N;i++){const a=(i+N-1)%N,b=(i+1)%N;let dx=TX[b]-TX[a],dy=TY[b]-TY[a],l=Math.hypot(dx,dy);TNX[i]=dx/l;TNY[i]=dy/l}
  if(P2P){TNX[0]=TNX[1];TNY[0]=TNY[1];TNX[N-1]=TNX[N-2];TNY[N-1]=TNY[N-2]}
  for(let i=0;i<N;i++){const a=(i+N-4)%N,b=(i+4)%N;K[i]=adiff(Math.atan2(TNY[b],TNX[b]),Math.atan2(TNY[a],TNX[a]))/(8*DS)}
  if(P2P)for(let i=0;i<5;i++)K[i]=K[N-1-i]=0;
  dvTrilho();L=N*DS;LF=P2P?D.fin-D.s0:L;
  NAME=new Array(N).fill('');
  const segs=[];for(const r of D.roads)if(r[1]){const q=r[2];for(let i=0;i+3<q.length;i+=2)segs.push([q[i],q[i+1],q[i+2],q[i+3],r[1]])}
  for(let i=0;i<N;i+=3){let best=18,nm='';for(const s of segs){const d=dseg(TX[i],TY[i],s[0],s[1],s[2],s[3]);if(d<best){best=d;nm=s[4]}}for(let k=0;k<3&&i+k<N;k++)NAME[i+k]=nm}
  for(let i=0;i<N;i++)if(!NAME[i])NAME[i]=NAME[(i+N-1)%N];
  NAME=NAME.map(n=>n.replace(/^Rodovia Governador Leonel de Moura Brizola$/i,'Rodovia BR-386').replace('Avenida','Av.').replace('Senador Alberto','Sen. Alberto').toUpperCase());if(CIR.nomes)for(const [a,b,n] of CIR.nomes)for(let i=Math.floor(a/DS);i<b/DS&&i<N;i++)NAME[i]=n;
  S0=SZ=P2P?D.s0:CIR.sz;BOXS=CIR.boxs;LAPS=CIR.laps;buildLine()}
// traçado ideal: a linha de menor curvatura dentro do asfalto (abre, tangencia e abre de novo), por relaxação.
// RL = deslocamento lateral da linha em cada amostra; KR = curvatura da linha. A IA segue esta linha e mede por ela a velocidade de curva.
let RL=null,KR=null;
function buildLine(){const n=N;RL=new Float32Array(n);KR=new Float32Array(n);const lim=new Float32Array(n),oL=i=>OBG?OBG.lo[i]:-lim[i],oH=i=>OBG?OBG.hi[i]:lim[i];for(let i=0;i<n;i++)lim[i]=P2P&&(i<30||i>=n-30)?0:Math.max(0,HWA[i]-1.0);
  for(const [st,it] of [[24,60],[12,120],[6,160],[3,200]])for(let r=0;r<it;r++)for(let i=0;i<n;i++){const a=(i+n-st)%n,b=(i+st)%n;
    const mx=(TX[a]-TNY[a]*RL[a]+TX[b]-TNY[b]*RL[b])*.5,my=(TY[a]+TNX[a]*RL[a]+TY[b]+TNX[b]*RL[b])*.5;
    const d=-(mx-TX[i])*TNY[i]+(my-TY[i])*TNX[i];let v=RL[i]+(d-RL[i])*.7;RL[i]=v<oL(i)?oL(i):v>oH(i)?oH(i):v}
  // refino pela curvatura de verdade (raio do círculo por 3 pontos): a relaxação acima puxa demais para dentro nos retornos fechados
  {const px=i=>TX[i]-TNY[i]*RL[i],py=i=>TY[i]+TNX[i]*RL[i];
   const men=(a,b,c)=>{const ax=px(a),ay=py(a),bx=px(b),by=py(b),cx=px(c),cy=py(c);const cr=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);const l=Math.hypot(bx-ax,by-ay)*Math.hypot(cx-bx,cy-by)*Math.hypot(cx-ax,cy-ay);return l>1e-9?2*cr/l:0};
   for(const st of [8,4])for(const dl of [.6,.25,.1])for(let r=0;r<10;r++)for(let i=0;i<n;i++){const a=(i+n-st)%n,a2=(i+n-2*st)%n,b=(i+st)%n,b2=(i+2*st)%n,d0=RL[i];
     const E=()=>{const k1=men(a,i,b),k2=men(a2,a,i),k3=men(i,b,b2);return k1*k1+k2*k2+k3*k3};let be=E(),bd=d0;
     for(const d of [d0-dl,d0+dl]){if(d<oL(i)||d>oH(i))continue;RL[i]=d;const e=E();if(e<be){be=e;bd=d}}RL[i]=bd}}
  // alisa as quinas onde a linha encosta no limite da pista
  for(let r=0;r<6;r++){const T=Float32Array.from(RL);for(let i=0;i<n;i++){let a=0;for(let j=-3;j<=3;j++)a+=T[(i+j+n)%n];const v=a/7;RL[i]=v<oL(i)?oL(i):v>oH(i)?oH(i):v}}
  const PX=new Float32Array(n),PY=new Float32Array(n);for(let i=0;i<n;i++){PX[i]=TX[i]-TNY[i]*RL[i];PY[i]=TY[i]+TNX[i]*RL[i]}
  const H=new Float32Array(n);for(let i=0;i<n;i++){const a=(i+n-2)%n,b=(i+2)%n;H[i]=Math.atan2(PY[b]-PY[a],PX[b]-PX[a])}
  for(let i=0;i<n;i++){const a=(i+n-4)%n,b=(i+4)%n;let ln=0;for(let j=a;j!==b;j=(j+1)%n){const q=(j+1)%n;ln+=Math.hypot(PX[q]-PX[j],PY[q]-PY[j])}KR[i]=adiff(H[b],H[a])/Math.max(1,ln)}
  if(P2P)for(let i=0;i<12;i++)KR[i]=KR[n-1-i]=0}
const idxOf=s=>Math.floor((((s%L)+L)%L)/DS)%N;
function dseg(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy||1,t=clamp(((px-ax)*dx+(py-ay)*dy)/l,0,1);return Math.hypot(px-ax-t*dx,py-ay-t*dy)}
// projeção na pista: i (amostra), s (m), d (lateral, + = direita)
let PJB=null;function projBlocos(){const n=Math.ceil(N/16),b=new Float64Array(n*4);for(let q=0;q<n;q++){let a=1e9,c=-1e9,d=1e9,e=-1e9;for(let k=q*16;k<=q*16+16&&k<=N;k++){const i=k%N;a=Math.min(a,TX[i]);c=Math.max(c,TX[i]);d=Math.min(d,TY[i]);e=Math.max(e,TY[i])}b.set([a,c,d,e],q*4)}return PJB={t:TX,b}}
function proj(x,y,hint){let bi=0,bd=1e9,bt=0;const from=hint<0?0:hint-14,to=hint<0?N:hint+14;let B=null,lim=0;if(hint<0){B=(PJB&&PJB.t===TX?PJB:projBlocos()).b;lim=1e18;for(let i=0;i<N;i+=16){const a=x-TX[i],b=y-TY[i],d=a*a+b*b;if(d<lim)lim=d}lim=lim*1.000001+.01}
  for(let k=from;k<to;k++){if(B&&!(k&15)){const q=k>>2,a=Math.max(B[q]-x,0,x-B[q+1]),b=Math.max(B[q+2]-y,0,y-B[q+3]);if(a*a+b*b>lim){k+=15;continue}}const i=(k+N)%N;if(CORTE(i))continue;const j=(i+1)%N,dx=TX[j]-TX[i],dy=TY[j]-TY[i],l=dx*dx+dy*dy,t=clamp(((x-TX[i])*dx+(y-TY[i])*dy)/l,0,1),
    ex=x-TX[i]-t*dx,ey=y-TY[i]-t*dy,d=ex*ex+ey*ey;if(d<bd){bd=d;bi=i;bt=t}}
  const j=(bi+1)%N,dx=TX[j]-TX[bi],dy=TY[j]-TY[bi],l=Math.hypot(dx,dy),cx=TX[bi]+bt*dx,cy=TY[bi]+bt*dy;
  return{i:bi,s:(bi+bt)*DS,d:((x-cx)*(-dy)+(y-cy)*dx)/l,nx:-dy/l,ny:dx/l}}
const ptAt=(s,d)=>{s=((s%L)+L)%L;const i=Math.floor(s/DS)%N,j=CORTE(i)?i:(i+1)%N,f=s/DS-Math.floor(s/DS);const x=TX[i]+(TX[j]-TX[i])*f,y=TY[i]+(TY[j]-TY[i])*f;
  const nx=-(TNY[i]*(1-f)+TNY[j]*f),ny=TNX[i]*(1-f)+TNX[j]*f,l=Math.hypot(nx,ny);return[x+nx/l*d,y+ny/l*d,Math.atan2(-nx/l,ny/l)]};

// ---------------------------------------------------------------- textura do chão (Mode 7), em blocos de 256 px só perto da pista
let TL,TCW,TCH,TW,TH,BX0,BY0,GROUND;const TSZ=256;
const ROADW={motorway:16,trunk:14,primary:13,secondary:12,tertiary:10,residential:8,unclassified:8,living_street:7,service:5};
const bbox=q=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let i=0;i<q.length;i+=2){a=Math.min(a,q[i]);c=Math.max(c,q[i]);b=Math.min(b,q[i+1]);d=Math.max(d,q[i+1])}return[a,b,c,d]};
function buildTexture(){
  RES=CIR.res*RS;[BX0,,BY0]=D.box;const bx1=D.box[1],by1=D.box[3];TW=Math.ceil((bx1-BX0)*RES);TH=Math.ceil((by1-BY0)*RES);
  TCW=Math.ceil(TW/TSZ);TCH=Math.ceil(TH/TSZ);TL=new Array(TCW*TCH).fill(null);
  const need=new Uint8Array(TCW*TCH);
  for(let i=0;i<N;i+=2){const x=(TX[i]-BX0)*RES,y=(TY[i]-BY0)*RES,r=(humpNear(i*DS)?520:CIR.tex)*RES;
    for(let ty=Math.max(0,(y-r)/TSZ|0);ty<=Math.min(TCH-1,(y+r)/TSZ|0);ty++)for(let tx=Math.max(0,(x-r)/TSZ|0);tx<=Math.min(TCW-1,(x+r)/TSZ|0);tx++)need[ty*TCW+tx]=1}
  const rd=D.roads.filter(r=>ROADW[r[0]]).map(r=>[r,bbox(r[2])]);const wat=(D.water||[]).map(q=>[q,bbox(q)]);
  const roofs=['#b0553a','#c46a45','#8e8e8e','#a3a3a0','#d9d2c2','#9c4a32','#7d7f86','#c9b38a'];
  const polys=[...D.blds.map(b=>b[1]),...D.b3.map((b,k)=>CIR.drop&&CIR.drop.includes(k)?[-9999,-9999,-9998,-9999,-9998,-9998]:b[3])].map((q,k)=>[q,bbox(q),k]);
  const c=cnv(TSZ,TSZ),g=c.getContext('2d',{willReadFrequently:true});
  const SP=[],SL=[];for(let i=0;i<N;i++){const p=ptAt(i*DS,0);SP.push(p)}
  for(let t=0;t<TCW*TCH;t++){if(!need[t])continue;const tx=t%TCW,ty=t/TCW|0;
    const wx0=BX0+tx*TSZ/RES,wy0=BY0+ty*TSZ/RES,wx1=wx0+TSZ/RES,wy1=wy0+TSZ/RES;
    const inb=(b,m)=>b[2]>=wx0-m&&b[0]<=wx1+m&&b[3]>=wy0-m&&b[1]<=wy1+m;
    const near=(i,m)=>{const x=TX[i],y=TY[i];return x>=wx0-m&&x<=wx1+m&&y>=wy0-m&&y<=wy1+m};
    seed=1000+t*7919;
    g.setTransform(1,0,0,1,0,0);g.fillStyle='#5f8f45';g.fillRect(0,0,TSZ,TSZ);
    for(let k=0;k<800;k++){g.fillStyle=['#55833e','#6a9a4c','#4f7a39','#73a253'][k&3];g.fillRect(rnd()*TSZ|0,rnd()*TSZ|0,3+rnd()*4|0,3+rnd()*4|0)}
    g.setTransform(RES,0,0,RES,-wx0*RES,-wy0*RES);g.lineJoin='round';g.lineCap='round';
    const line=(q,w,col,dash)=>{g.beginPath();g.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)g.lineTo(q[i],q[i+1]);g.lineWidth=w;g.strokeStyle=col;g.setLineDash(dash||[]);g.stroke();g.setLineDash([])};
    for(const [q,b] of wat)if(inb(b,2)){g.beginPath();g.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)g.lineTo(q[i],q[i+1]);g.closePath();g.fillStyle=CIR.parque?'#5b5f3a':'#3f86b8';g.fill();g.save();g.clip();g.fillStyle='#9fd0ea';for(let k=0;k<260;k++)g.fillRect(wx0+rnd()*(wx1-wx0),wy0+rnd()*(wy1-wy0),2+rnd()*3,.25);g.restore()}
    for(const [r,b] of rd)if(inb(b,12))line(r[2],ROADW[r[0]]+5,'#b9b2a3');
    for(const [r,b] of rd)if(inb(b,12))line(r[2],ROADW[r[0]],'#4d4f55');
    const poly=(q,o)=>{g.beginPath();g.moveTo(q[0]+o,q[1]+o);for(let i=2;i<q.length;i+=2)g.lineTo(q[i]+o,q[i+1]+o);g.closePath()};
    for(const [q,b] of polys)if(inb(b,3)){poly(q,1.6);g.fillStyle='rgba(20,30,20,.45)';g.fill()}
    for(const [q,b,k] of polys)if(inb(b,1)){poly(q,0);const b3=D.b3[k-D.blds.length];g.fillStyle=b3&&b3[2]==='Posto Valeiro'?'#bdb9b1':roofs[(k*7)%roofs.length];g.fill();g.lineWidth=.5;g.strokeStyle='#3b3631';g.stroke()}
    // pista com a largura real de cada trecho
    const quad=(i,dl,dr,col)=>{const j=(i+1)%N,s=i*DS,a=ptAt(s,dl(i)),b=ptAt(s,dr(i)),c2=ptAt(s+DS,dr(j)),e=ptAt(s+DS,dl(j));g.fillStyle=col;g.strokeStyle=col;g.lineWidth=.12;
      g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c2[0],c2[1]);g.lineTo(e[0],e[1]);g.closePath();g.fill();g.stroke()};
    const ids=[];for(let i=0;i<(P2P?N-1:N);i++)if(near(i,40)&&!CORTE(i))ids.push(i);
    const sideCol=T=>T===4?'#6f9a52':T===3?'#8a8f86':'#cfc6b2';
    for(const i of ids){quad(i,i=>-WLA[i]-.3,()=>0,sideCol(TLA[i]));quad(i,()=>0,i=>WRA[i]+.3,sideCol(TRA[i]))}
    for(const i of ids){for(const sd of[-1,1]){if((sd>0?TRA[i]:TLA[i])>=3)continue;const w=sd>0?WRA[i]:WLA[i];for(let d=HWA[i]+.6;d<w;d+=1.2){const q=ptAt(i*DS+(d*3%2),sd*d);g.fillStyle='#c2b9a5';g.fillRect(q[0]-.05,q[1]-.05,.12,.12)}}}
    const runs=[];for(const i of ids){const r=runs[runs.length-1];if(r&&r[r.length-1]===i-1)r.push(i);else runs.push([i])}
    const strip=(r,e,col)=>{g.beginPath();for(let k=0;k<=r.length;k++){const i=k<r.length?r[k]:r[k-1]+1,j=i%N,a=ptAt(i*DS,-HWA[j]-e);k?g.lineTo(a[0],a[1]):g.moveTo(a[0],a[1])}for(let k=r.length;k>=0;k--){const i=k<r.length?r[k]:r[k-1]+1,j=i%N,a=ptAt(i*DS,HWA[j]+e);g.lineTo(a[0],a[1])}g.closePath();g.fillStyle=col;g.fill()};
    for(const r of runs)strip(r,.25,'#ece7da');for(const r of runs)strip(r,0,'#56585e');
    if(CIR.cobble)for(const i of ids){const s0=i*DS;if(!CIR.cobble.some(([a,b])=>s0>=a&&s0<b))continue;quad(i,i=>-HWA[i],i=>HWA[i],'#6e6a63');
      for(let k=0;k<26;k++){const q=ptAt(s0+rnd()*DS,(rnd()*2-1)*HWA[i]);g.fillStyle=['#5f5b55','#7d786f','#57534d','#857f75'][k&3];g.fillRect(q[0]-.2,q[1]-.2,.38,.38)}}
    if(CIR.gravel){const GR=[['#93857a','#9d8f83','#887b70','#a5988b','#7c7066'],['#a5775a','#ae7f61','#99704f','#b78a6c','#8d644a'],['#d9c391','#e3cf9f','#cdb680','#ead9ad','#c4ac76']],gk=i=>{const s0=i*DS;for(const q of CIR.gravel)if(s0>=q[0]&&s0<q[1])return q;return null};
      for(const i of ids){const q=gk(i);if(!q||!q[3])continue;quad(i,i=>-HWA[i]-q[3],i=>HWA[i]+q[3],'#4c5a2e');for(let k=0;k<44;k++){const d=HWA[i]+.2+rnd()*q[3],p=ptAt(i*DS+rnd()*DS,k&1?d:-d);g.fillStyle=['#5d5a30','#3e4d26','#6e5a38','#48622e','#7a6a40'][k%5];g.fillRect(p[0]-.3,p[1]-.2,.7,.5)}}
      for(const i of ids){const q=gk(i);if(!q)continue;const c=GR[q[2]|0]||GR[1];quad(i,i=>-HWA[i]-.3,i=>HWA[i]+.3,c[0]);for(const o of[-1.45,1.45])quad(i,()=>o-.42,()=>o+.42,c[2]);
        for(let k=0;k<30;k++){const p=ptAt(i*DS+rnd()*DS,(rnd()*2-1)*HWA[i]);g.fillStyle=c[1+(k&3)];g.fillRect(p[0]-.2,p[1]-.2,.45,.35)}
        for(let k=0;k<3;k++){const e=rnd()*2-1,p=ptAt(i*DS+rnd()*DS,Math.sign(e)*Math.pow(Math.abs(e),.55)*HWA[i]);g.fillStyle='#5c5049';g.fillRect(p[0]-.2,p[1]-.1,.6,.55);g.fillStyle=['#c2b6a8','#b4a698','#9c8f82'][(i+k)%3];g.fillRect(p[0]-.2,p[1]-.2,.5,.45)}}}
    if(CIR.zebra)for(const zs of CIR.zebra){const i=idxOf(zs);if(!near(i,12))continue;const hw=HWA[i];for(let d=-hw+.3;d<hw-.2;d+=.9){const a=ptAt(zs-1.6,d),b=ptAt(zs-1.6,d+.5),c=ptAt(zs+1.6,d+.5),e=ptAt(zs+1.6,d);g.fillStyle='#efefe8';g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c[0],c[1]);g.lineTo(e[0],e[1]);g.closePath();g.fill()}}
    for(const i of ids){if(i%4)continue;const a=ptAt(i*DS,((i*7919%1000)/1000-.5)*2*HWA[i]);g.fillStyle='#4a4c51';g.fillRect(a[0],a[1],.4,.4)}
    const inW=j=>CIR.wood&&CIR.wood.some(([a,b])=>j*DS>=a&&j*DS<=b);
    // tabuleiro de madeira da Ponte de Ferro: dormentes atravessados e as duas trilhas de tábuas compridas
    if(CIR.wood)for(const i of ids){if(!inW(i))continue;const s0=i*DS;quad(i,i=>-HWA[i]-.5,i=>HWA[i]+.5,'#3a3532');for(let k=0;k<5;k++){const a=ptAt(s0+k*.4,-HWA[i]-.4),b=ptAt(s0+k*.4,HWA[i]+.4);line([a[0],a[1],b[0],b[1]],.3,['#8a7f74','#7a7066','#94897d','#6f665d'][(i*3+k*7)&3])}
      for(const c0 of[-1.5,1.5])for(let k=-2;k<=2;k++){const d=c0+k*.38,a=ptAt(s0,d),b=ptAt(s0+DS,d);line([a[0],a[1],b[0],b[1]],.33,['#a89c8e','#9a8e81','#b3a798'][((i>>2)+k+9)%3])}}
    const offLine=(fn,cond,w,col,dash)=>{let q=[];const flush=()=>{if(q.length>3)line(q,w,col,dash);q=[]};for(let i=0;i<=(P2P?N-1:N);i++){const j=i%N;if(DVC&&i&&DVC[i-1])flush();if(!cond(j)||!near(j,30)||(CIR.wood&&inW(j))||(CIR.gravel&&CIR.gravel.some(([a,b])=>j*DS>=a&&j*DS<=b))){flush();continue}const p=ptAt(i*DS,fn(j));q.push(p[0],p[1])}flush()};
    const wide=i=>CIR.hw2?HWA[i]>6.5:HWA[i]>5.6,two=i=>CIR.hw2&&HWA[i]>4.4&&HWA[i]<=6.5;
    const LW=CIR.hw2?.36:.18,DSH=CIR.hw2?[4,8]:[3,6];offLine(i=>-HWA[i]/3,wide,LW,'#f2f2f2',DSH);offLine(i=>HWA[i]/3,wide,LW,'#f2f2f2',DSH);offLine(()=>0,two,LW,'#f2f2f2',DSH);
    offLine(()=>0,i=>!wide(i)&&!two(i)&&!CIR.hw2,.18,'#f2c230',[3,5]);
    offLine(i=>-HWA[i]+.45,()=>true,LW,CIR.hw2?'#f2c230':'#f0f0f0');offLine(i=>HWA[i]-.45,()=>true,LW,'#f0f0f0');
    if(CIR.hump)for(const r of runs){const q=r.filter(i=>{if(humpAt(i*DS)<1)return false;for(let j=0;j<N;j+=3){const di=dixN(i,j);if(di>60&&humpAt(j*DS)<1&&Math.hypot(TX[i]-TX[j],TY[i]-TY[j])<13)return true}return false});
      if(q.length>1){const rr=[];for(const i of q){const l=rr[rr.length-1];if(l&&l[l.length-1]===i-1)l.push(i);else rr.push([i])}for(const l of rr)strip(l,0,'#56585e')}}
    // zebras nas curvas
    for(const i of ids){if(Math.abs(K[i])<1/45||onGrv(i*DS))continue;const s=i*DS,h=HWA[i],h2=HWA[(i+1)%N];
      for(const sd of[-1,1]){const a=ptAt(s,sd*(h-.1)),b=ptAt(s,sd*(h+1.1)),c2=ptAt(s+DS,sd*(h2+1.1)),e=ptAt(s+DS,sd*(h2-.1));
        g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c2[0],c2[1]);g.lineTo(e[0],e[1]);g.fillStyle=(i&1)?'#e33b2e':'#f4f4f4';g.fill()}}
    if(P2P&&near(idxOf(D.fin),60)){const h=HWA[idxOf(D.fin)],n=Math.round(2*h),w=2*h/n;for(let r=0;r<4;r++)for(let k=0;k<n;k++){const d=-h+k*w,a=ptAt(D.fin+r,d),b=ptAt(D.fin+r,d+w),c2=ptAt(D.fin+r+1,d+w),e=ptAt(D.fin+r+1,d);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c2[0],c2[1]);g.lineTo(e[0],e[1]);g.fillStyle=(r+k)&1?'#111':'#fafafa';g.fill()}}
    // largada quadriculada e grid
    if(near(idxOf(S0),60)){const h=HWA[idxOf(S0)],n=Math.round(2*h),w=2*h/n;for(let r=0;r<2;r++)for(let k=0;k<n;k++){const d=-h+k*w;const a=ptAt(S0+r,d),b=ptAt(S0+r,d+w),c2=ptAt(S0+r+1,d+w),e=ptAt(S0+r+1,d);
      g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c2[0],c2[1]);g.lineTo(e[0],e[1]);g.fillStyle=(r+k)&1?'#111':'#fafafa';g.fill()}
      for(let q=0;q<8;q++){const s=S0-8-q*7,d=gridD(q);const a=ptAt(s,d-1.2),b=ptAt(s,d+1.2);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineWidth=.3;g.strokeStyle='#fff';g.stroke()}
      const p=ptAt(S0+18,0);g.save();g.translate(p[0],p[1]);g.rotate(p[2]+Math.PI/2);g.font='bold 3px sans-serif';g.textAlign='center';g.fillStyle='rgba(255,210,63,.85)';g.fillText('LAJEADO',0,0);g.restore()}
    TL[t]=new Uint32Array(g.getImageData(0,0,TSZ,TSZ).data.buffer)}
  GROUND=hex('#5f8f45')}
const gridD=q=>{const i=idxOf(S0-6-q*7);return (q&1?1:-1)*Math.min(2.6,HWA[i]-1.6)};

// ---------------------------------------------------------------- cenário 3D: prédios reais extrudados, muros, sprites
const FAC=[],SPR=[],TREES=[];
const WALLC=['#f2efe8','#e9e1cf','#d9d6d0','#efe6d2','#c9c6c0','#e6dcc4','#f5f3ee','#b9b6b0','#a8452f','#e8d9b0','#dfe4e8','#cfc2a8'].map(hex);
// Fachadas conferidas no Google Street View (dez/2026): [de s, até s, lado (-1 esq., 1 dir.), altura m, cor, estilo, cor do toldo, sem loja]
// estilo: 0 janelas, 2 sacadas, 3 vidro azul, 4 faixas de vidro, 5 casa antiga, 6 Ed. Pirâmide, 7 obra, 8 tijolo (CEAT),
// 9 Hospital Bruno Born, 10 Benoit, 11 loja do posto, 12 pedra escura (Bifão II), 13 cobertura do posto
// A regra vale para cada pedaço de parede (até 5 m), pela posição dele no circuito. A primeira faixa que serve vence.
const SV1=[[286,300,1,25,"#e4e4e0",44,"#f4f4f2",1],[371,392,1,34,"#3a78b8",41,"#f4f6f8",1],[392,412,1,44,"#3f7f8f",45,"#d9c9a8",1],[412,429,1,30,"#f2f2f0",42,"#2d5fa8",1],[430,446,1,46,"#2c6070",40,"#cfd8dc",1],[446,480,1,36,"#3a4a58",46,"#eceae4",1],[480,498,1,28,"#2d5fa8",45,"#e8eaec",1],[498,524,1,40,"#efe9dc",42,"#c8622a",1],[528,553,1,34,"#2b323c",47,"#0f8a3c"],[1120,1148,-1,8,"#f4f4f2",29,"#1f3fb8",1],[1148,1178,-1,14,"#efe8dc",29,"#141414",1],[1178,1208,-1,8,"#f7f7f5",29,"#cc1f2a",1],[1208,1238,-1,8,"#e9e9e6",29,"#1c1c1f",1],[1238,1266,-1,8,"#f4f4f2",29,"#d42a2a",1],[1266,1292,-1,8,"#f4f4f2",29,"#1f9ad8",1],[1334,1366,-1,9,"#2e3036",29,"#141414",1],[1420,1452,-1,7,"#f7f7f5",29,"#3a3c42",1],[1452,1490,-1,7,"#f7f7f5",29,"#2a4fa8",1],[588,606,1,8,"#2b2b2b",0,"#2fb3a3"],[606,644,1,6,"#e9a7b0",0,"#3a8a4a"],[644,671,1,9,"#f4f4f2",0,"#d42a2a"],[676,724,1,1.3,"#7fae5a",28,"#4a4f52",1],[724,772,1,5,"#f2f0ea",0,"#9a3a2a",1],[590,624,-1,5,"#e6a9bb",0,"#ffffff",1],[624,640,-1,6,"#d42a2a",0,"#ffffff"],[640,662,-1,15,"#dcdcd8",2,"#555555"],[662,671,-1,7,"#cdbb9a",5,"#e8b81c"],[676,690,-1,6,"#e8ecea",0,"#1f7a4a"],[690,749,-1,8,"#dccfb4",5,"#a8553c"],[749,772,-1,7,"#e6e6e2",0,"#2f6f9f"],[772,802,-1,4.5,"#e9b7ae",5,"#7a3a2a",1],[1028,1038,1,7,"#ebebe8",0,"#c9853a"],[1038,1048,1,7,"#ebebe8",0,"#c9853a"],[100,200,1,42,"#2a5aa8",23,"#f4f6f8",1],[205,228,1,5,"#d63a7a",0,"#d63a7a"],[228,240,1,48,"#f2f2f0",2,"#9aa0a6",1],[240,272,1,21,"#f4f4f2",25,"#3aa04a",1],[272,286,1,9,"#f4f4f2",0,"#1f3f9a"],[286,300,1,10,"#f4f4f2",0,"#3a3a3a"],[300,370,1,46,"#2d5fa8",23,"#d9c9a8"],[430,446,1,30,"#3f7f8f",23,"#cfd8dc",1],[446,480,1,15,"#eeeeea",2,"#ffd23f"],[240,262,-1,12,"#e6dccb",0,"#8a6a3a"],[262,284,-1,12,"#d8d2c4",0,"#3a7a4a"],[284,300,-1,10,"#1f2a4a",3,"#1f2a4a"],[1124,1140,-1,8,"#f4f1ea",0,"#c2468a"],[1124,1150,1,7,"#3a3a40",0,"#141414"],[1198,1214,-1,8,"#17171a",0,"#c9a23a"],[300,338,-1,10,"#ebe3cf",17,"#1f4fb8",1],[1210,1234,1,8.5,"#f6f6f4",19,"#1f3f9a",1],[1234,1272,1,7.5,"#d9603a",18,"#f4f4f4",1],[72,99,-1,6,"#2547b8",0,"#ffffff"],[72,99,1,9,"#e8562a",0,"#ffffff"],[371,429,-1,13,"#efe6d2",17,"#1f4fb8",1],[371,429,1,4.5,"#f4f4f4",0,"#3aa04a"],[531,589,-1,7,"#c9a0a0",5,"#8a5a3a",1],[528,553,1,24,"#8c939c",6,"#0f8a3c"],[553,569,1,15,"#bdbab2",7,"#2a2a2a",1],[569,600,1,6,"#8e8c88",12,"#e2571f"],[600,660,-1,5,"#d42a2a",0,"#ffffff"],[600,670,1,8,"#a8d8c0",0,"#c9a77a"],[691,749,-1,8,"#8f9aa6",0,"#e88aa0"],[691,749,1,5,"#f4f4f4",0,"#2f6f9f"],[820,880,1,13,"#a8553c",8,"#c9a23a"],[1004,1024,1,9.5,"#cfd2d4",14,"#1f5a2a",1],[855,905,-1,4.5,"#ece6da",0,"#1f2f5a"],[851,1020,-1,7,"#9a9ca0",0,"#555555"],[851,1020,1,12,"#3a3f48",2,"#5a3a22"],[1395,1435,1,16,"#d8202a",10,"#1f4fb8"],[1251,1309,-1,2.4,"#bdb6a6",0,"#555555",1],[1251,1309,1,8,"#efe6d2",0,"#d42a2a"],[1411,1490,-1,7,"#f4f4f2",0,"#1f4fb8"],[1436,1490,1,7,"#e8552a",0,"#ffffff"],[0,70,-1,8,"#cfcac2",3,"#e8762a"],[0,70,1,5,"#f2efe8",0,"#9c4a32"],[100,200,-1,4.5,"#e8c23a",0,"#b5452c",1],[100,200,1,30,"#3e6fa8",2,"#2b5fc8"],[200,240,-1,4.5,"#e8c23a",0,"#b5452c",1],[240,300,-1,14,"#8fb3b8",0,"#2aa7a0"],[200,255,1,40,"#3a5f8f",2,"#c2185b"],[255,300,1,10,"#f4f4f2",0,"#3a3f48"],[338,370,-1,11,"#f2efe8",17,"#1f4fb8",1],[300,370,1,14,"#e8dfc8",0,"#2b2b2b"],[430,480,-1,16,"#f4f4f2",17,"#1f4fb8",1],[480,530,-1,1.8,"#6f7a6a",0,"#555555",1],[430,480,1,12,"#c9ccd0",3,"#ffd23f"],[480,530,1,9,"#ece4cf",0,"#d42a2a"],[590,690,-1,12,"#b9b9b6",0,"#555555"],[590,690,1,11,"#e9e2d6",0,"#d42a2a"],[750,850,-1,8,"#d9c49c",0,"#8a6a3a"],[750,850,1,12,"#c9ccd0",0,"#2f6f9f"],[1215,1250,-1,8,"#1f6fd8",0,"#3aa04a"],[1150,1250,-1,9,"#f4f4f4",0,"#cc1f2a"],[1150,1250,1,8,"#f4f4f4",0,"#1f4fb8"],[1310,1410,-1,8,"#3c3f45",3,"#222222"],[1310,1410,1,9,"#7e8794",0,"#1f4fb8"]];
// prédios especiais pelo nome do contorno: [altura, cor, estilo, cor do toldo]
const SPEC1={'CEAT':[20.5,'#a8553c',26,'#8f949a'],'Centro Clínico Alberto Sabino':[30,'#3d6f9e',27,'#25292e'],'Edificio Pirâmide':[34,'#2b323c',47,'#0f8a3c'],'Centro de Tecnologia Avançado Bruno Born':[55,'#f4f6f8',9,'#1f3f9a'],
 'Lojas Benito filial Lajeado III':[16,'#d8202a',10,'#1f4fb8'],'CEAT':[13,'#a8553c',8,'#c9a23a'],
 'Valeiro Concha Select':[4.6,'#f4f4f4',11,'#d42a2a'],'Posto Valeiro':[5.4,'#d42a2a',13,'#ffd23f']};
// letreiros vistos no Street View: [texto, s, lado, fundo, letra, altura da base, altura da placa]
const SIGNS1=[["PANVAL",1132,-1,"#1f3fb8","#ffffff",3.7,1.4,16],["FLORA ELIEL",1162,-1,"#141414","#ffffff",3.7,1.1,16],["MANJUÁ",1222,-1,"#1c1c1f","#e8d9a8",3.7,1.4,16],["LOJAS BENITO",1252,-1,"#d42a2a","#ffffff",3.7,1.4,16],["BOTOCLÍNICA",1432,-1,"#3a3c42","#ffffff",3.6,1,16],["ESQUADRO",1462,-1,"#ffffff","#2a4fa8",3.7,1.1,16],["CARLITA",596,1,"#1a1a1a","#3fc9b8",3,1.1,16],["LIGA DAS GURIAS",612,-1,"#ffffff","#c2407a",2.4,0.7,16],["HORTELÃ DOCE",664,-1,"#f2e8d0","#2f7a5a",3,0.8,16],["ÓTICAS",668,-1,"#f2c21c","#1e1e1e",3.4,0.9,16],["O PERFUMÁRIO",682,-1,"#1f7a4a","#ffffff",3,1.1,16],["NONA FAZ CUCA",1032,1,"#ffffff","#8a4a2a",3,1.3,16],["NONA FAZ CUCA",1043,1,"#ffffff","#8a4a2a",3,1.3,16],["SORVETES",214,1,"#d63a7a","#ffffff",3.2,1.3,20],["SAPATÊNIS.COM",297,1,"#1e1e1e","#ffffff",3,1,16],["ESTRELA MODAS",308,1,"#e8e4dc","#c8202a",3.1,1.2,20],["O GRANDE PASTEL",266,-1,"#3a7a4a","#ffffff",2.9,1.2,16],["CAMISARIA",292,-1,"#1f2a4a","#ffffff",3,1.3,16],["OURO PHONE",1129,1,"#141414","#e8e0c8",3.6,1.2,30],["LOJA PARISI",1139,1,"#8a8f96","#ffffff",3.6,1.2,30],["SAFIRA",1148,1,"#f4f4f2","#1f7a3a",3.6,1.1,30],["REGRA",30,-1,"#e8762a","#ffffff"],["TRICARRO",88,-1,"#1f3f9a","#ffd23f",2.9,1.2,35],["INSTITUTO MESCLA",84,1,"#e8562a","#ffffff"],["DA IOLANDA",96,1,"#1e1e1e","#7ad07a",2.9,1.2,35],["ESTACIONAMENTO ZANIS",170,-1,"#e8c23a","#141414",1.3,1.1,35],["MAYA ÓTICA",262,-1,"#ffd23f","#1e1e1e",2.9,1.15,35],["HEMOVIDA",340,-1,"#ffffff","#d42a2a"],["AVENTURA",326,1,"#e8e4dc","#3a3a3a",2.9,1.15,35],["CENTRO OFFICE",440,1,"#c9ccd0","#2a2a2a"],["HFARMÁCIA",452,1,"#ffd23f","#1f3f9a"],["MULTICRED",466,1,"#2a2f3a","#ffffff"],["TUDO EM SEMENTES",506,1,"#d42a2a","#ffffff"],["DALCÉLIS",518,1,"#ffffff","#141414"],["LOJAS KORO'S",630,-1,"#ffffff","#d42a2a",2.6,1.2,35],["LUNA ROSA",702,-1,"#e88aa0","#ffffff"],["CASA NOITES",866,-1,"#1f2f5a","#ffffff"],["CASTANHA",878,-1,"#1f4a3a","#ffffff"],["CONFORTO",922,-1,"#ffffff","#1f3f9a"],["FRATELLO",908,-1,"#1e1e1e","#ffffff"],["PONTO BARATO",1160,1,"#ffffff","#d42a2a"],["MANU CELL",1176,1,"#1f3f9a","#ffffff"],["MILÃO",1284,1,"#ffffff","#e8a21a"],["INTERNET",1344,-1,"#1f3f9a","#ffffff"],["GERAL CELL",1352,-1,"#141414","#ffffff"],["DOCE FRAMBOESA+",1372,1,"#d42a2a","#ffffff"],["ESQUADRO",8,-1,"#ffffff","#1f3f9a"],["VALEIRO",44,-1,"#d42a2a","#ffffff",2.9,1.1],["PET TERRA",80,1,"#e2571f","#ffffff"],["TCHÊ CELULARES",236,-1,"#f07a1a","#ffffff"],["MARFINO",258,-1,"#141414","#ffffff"],["SAÚDE 70+ RS",318,-1,"#ffffff","#1f7a3a"],["PARCEIRO",310,1,"#ffd23f","#1f3f9a"],["DIAMANTE TOWER",334,1,"#2a2f3a","#e8e8e8",3,1.3],["HOSPITAL BRUNO BEM · ATENDIMENTO 24H",398,-1,"#ffffff","#1f3f9a",2.95,0.75],["FRAGRÂNCIA",404,1,"#3aa04a","#ffffff"],["TECA ART",486,1,"#1f8a4a","#ffffff"],["LEBIS",533,1,"#0f8a3c","#ffffff",4.4,3.2],["ED. ESFINGE",546,1,"#15191f","#ffffff",9.5,1.8],["BIG STEAK II",580,1,"#2b2a2a","#ffffff",3,1.1],["EMPÓRIO",640,1,"#d42a2a","#ffffff"],["CEAT",840,1,"#3a3430","#ffffff",3,1.5,45],["CEAT",856,1,"#5a5048","#ffd23f",3,1.1,45],["SOFIE E CIA",880,1,"#4a2e1c","#f0e0c0"],["PÃO MORNINHO",1014,1,"#1e2a22","#ffffff",3.75,1.6],["PADARIA · CONFEITARIA · CAFÉ",1014,1,"#1e2a22","#e8d9b0",3.25,0.45],["TOM",1206,1,"#1f3f9a","#ffffff"],["LOJAS DECKER",1222,1,"#1f3f9a","#ffffff",3.15,1.5],["IMEX",1250,1,"#1f4fb8","#ffffff",3.9,1.1],["FARMÁCIA",1276,-1,"#1f9a9a","#ffffff"],["VITA FARMÁCIAS",1296,1,"#d42a2a","#ffffff"],["AFQ RACING",1356,-1,"#3c3f45","#ffffff"],["SEBRAS",1366,1,"#1f4fb8","#ffffff"],["BENITO",1412,1,"#d8202a","#ffffff",11.6,3.4],["ALMINHA",1434,-1,"#ffffff","#141414"],["AVATÃ",1446,-1,"#1f9a7a","#ffffff"],["OUTLET",1458,-1,"#d42a2a","#ffffff"],["SORRISO FÁCIL",1442,1,"#1f6fd8","#ffffff"],["KM COSMÉTICOS",1454,1,"#2a2f3a","#ffffff"],["AICELL",1462,1,"#3c3f45","#ffffff"]];
// circuito 2: cada prédio sem fachada própria sorteia uma das fachadas reais da avenida (cores vistas no Street View)
const VPQ=[[7,'#f3f2ee',3,'#5fc3bf'],[7,'#dcd8cf',0,'#1d1d1f'],[7,'#e9e4d8',0,'#b8312f'],[5,'#f4f3f0',0,'#1f3a7a'],[4.5,'#cfcabd',0,'#e9e6df'],[7,'#ece7de',5,'#b8312f'],[8,'#9ca1a5',0,'#f2c230'],
 [7,'#e4e5e3',0,'#f2c230'],[7,'#4a4f55',3,'#1d1d1f'],[7,'#d8d2c4',0,'#f08a2a'],[8,'#73777b',12,'#3a3f46'],[10,'#bcbfc1',0,'#d0202a'],[6,'#efece4',0,'#3a3f46'],[10,'#e2dccf',5,'#8a5a3a'],
 [11,'#f5f5f3',17,'#2a5aa0'],[5,'#f2f0ea',19,'#1f4fa0'],[9,'#3a3e44',3,'#1d1d1f'],[6,'#cbb59c',0,'#f4f4f2'],[7,'#e8e8e6',0,'#c8202a'],[8,'#d3d6d8',0,'#d0306a']];
const VPQT=[[24,'#eeeae0',2,'#8a6a3a'],[27,'#d9dbdc',2,'#b8312f'],[20,'#c3beb0',2,'#d9d4ca'],[27,'#f1eee5',2,'#2f8a6a'],[17,'#f4f2ee',1,'#2a5aa0'],[38,'#e3dccb',2,'#555555'],[30,'#f4f2ee',2,'#f08a2a'],
 [17,'#4a4d52',3,'#2f3438'],[24,'#cfc4b4',2,'#3a3f46'],[33,'#9aa0a6',2,'#2f3438'],[17,'#8fa6b6',3,'#f08a2a'],[20,'#e2e4e4',2,'#b8312f']];
const VBR=[[8,'#e9e9e6',15,'#8a8f96'],[7,'#d8d2c2',15,'#8a6a3a'],[7,'#2f3236',15,'#d42a2a'],[8,'#eef0f2',3,'#1f3f9a'],[7,'#3a3d42',3,'#1e1e1e'],[9,'#c9ccd0',15,'#1f4fb8'],[7,'#e6e2d6',15,'#d42a2a'],
 [8,'#f4f4f2',15,'#1f8a3c'],[6,'#b9a591',15,'#e9e6df'],[10,'#dfe4e8',15,'#5a6a7a'],[7,'#9aa0a6',15,'#f08a2a'],[6,'#ebe6da',0,'#8a6a3a']];
const VBRT=[[13,'#e8dcc0',2,'#8a6a3a'],[16,'#f4f2ee',2,'#2a5aa0']];
const VARY2=[[690,2560,VPQ,VPQT,.34],[0,690,VBR,VBRT,.08],[2560,8200,VBR,VBRT,.08]];
// circuito 2 (BR-386): preenchido mais abaixo
const SV2=[[360,408,1,7,'#2a2d32',3,'#2f9a4a'],[408,440,1,7,'#d8403a',0,'#f2c230'],[1715,1758,1,9,'#f4f4f6',19,'#1f3f9a'],[1758,1792,1,36,'#7fb0e0',3,'#f4f4f2'],[2985,3058,1,7,'#f2c230',15,'#d42a2a'],[3230,3318,1,9,'#b9bcbf',15,'#8a8f96'],[3500,3572,1,15,'#6fa3d0',3,'#f4f4f2'],[4380,4440,1,6,'#f0ede6',0,'#2b7bd8'],[4500,4560,1,7,'#8a8f96',3,'#1e1e1e'],[6990,7085,1,7,'#9a9da0',15,'#141414'],[7405,7470,1,7,'#d42a2a',0,'#ffd23f'],[7340,7404,1,7,'#f4f4f2',0,'#141414'],

 [890,915,1,12,'#2a2a2c',3,'#e8562a'],[915,940,1,7,'#d9506a',0,'#1e1e1e'],[985,1005,1,7,'#e8a890',0,'#1e1e1e'],[1005,1030,1,9,'#f2f0ea',0,'#5a3a2a'],[1030,1045,1,8,'#e8b0b8',5,'#8a5a3a'],
 [1075,1092,1,9,'#f4f4f2',0,'#1e1e1e'],[1092,1118,1,8,'#f6f6f4',19,'#d42a2a',1],[1195,1215,1,5.5,'#f2c230',15,'#d42a2a',1],[1215,1232,1,11,'#8a5a4a',3,'#3a3d42'],
 [1292,1308,1,9,'#2a6ad0',0,'#e8762a'],[1308,1322,1,9,'#2a2a30',3,'#c9a77a'],[1390,1402,1,9,'#f4f4f2',0,'#1f3f9a'],[1402,1428,1,7,'#f2c230',19,'#1f3f9a',1],
 [1492,1506,1,9,'#c9c2b4',7,'#555555',1],[1506,1526,1,10,'#b9b9b6',0,'#5a3a2a'],[1592,1606,1,7,'#f4f4f2',0,'#d42a2a'],[1606,1622,1,22,'#5b86c8',3,'#333333'],[1622,1650,1,6,'#f4f4f2',15,'#1f7a4a'],
 [1790,1825,1,8,'#2a2f4a',3,'#8a5a3a'],[1982,2020,1,10,'#d9c0a8',0,'#d42a2a'],[2085,2125,1,7,'#3fc08a',15,'#f2c230'],[2180,2198,1,9,'#f4f4f2',0,'#1e1e1e'],[2198,2212,1,6,'#e8b0b8',5,'#1e1e1e'],
 [2212,2228,1,14,'#c9b060',2,'#8a6a3a'],[2488,2530,1,16,'#d9c8a8',2,'#1e1e1e'],
 [1120,1180,1,9,'#f2f2f0',0,'#1e1e1e'],[1230,1270,1,12,'#efe3c8',0,'#c9a23a'],[1270,1300,1,7,'#3a3d42',0,'#ffd23f'],[1320,1380,1,10,'#f4f4f2',0,'#1f2f5a'],
 [1430,1470,1,10,'#e8e8e6',0,'#0f5a5a'],[1530,1580,1,8,'#c9ccd0',0,'#1f4fb8'],[1630,1680,1,9,'#d42a2a',0,'#ffffff'],
 [1830,1880,1,10,'#e8a8a0',0,'#c9a23a'],[1930,1980,1,7,'#1f3f9a',0,'#d42a2a'],[2030,2080,1,10,'#e8b0a8',0,'#e8762a'],[2130,2180,1,9,'#f2f2f0',0,'#c9b38a'],
 [2230,2280,1,6,'#6b4a2e',12,'#3a2a1a'],[2340,2375,1,7,'#d42a2a',0,'#ffffff'],
 [2850,3200,1,9,'#f4f4f2',0,'#1e1e1e'],[60,160,1,7,'#3a3d42',3,'#1e1e1e'],[250,350,1,7,'#c9ccc6',0,'#1f8a3c'],[250,350,-1,7,'#f2c230',0,'#d42a2a'],
 [7350,7450,1,7,'#2a2a2a',0,'#d42a2a'],[7100,7200,1,8,'#c9c6c0',0,'#555555'],
 [952,970,1,10,'#f2f0ea',20,'#e8372a',1],[940,980,1,10,'#f2f0ea',0,'#d42a2a'],

[2430,2460,1,5.5,'#f4f4f4',3,'#1f3f9a'],

 [1876,1894,1,7,'#4a4f55',0,'#2f3a40'],[1894,1912,1,7,'#f2c230',0,'#e9e6df'],[1606,1624,1,7,'#e8e2d6',0,'#b8312f'],[1936,1954,1,5,'#e9e6df',0,'#1f3a7a'],[1953,1971,1,4.5,'#2f5a3a',0,'#2f5a3a'],[1556,1574,1,5,'#f2f0ea',0,'#1f4fa0'],[1541,1559,1,24,'#e3d6bf',2,'#d9d4ca'],[1996,2014,1,11,'#d9dcdf',0,'#2a5aa0'],[2012,2030,1,7,'#e8b4b8',0,'#e8b4b8'],[1486,1504,1,27,'#d9dbdc',2,'#b8312f'],[1469,1487,1,20,'#7d7f4a',2,'#d9d4ca'],[2056,2074,1,8,'#8d9196',0,'#f2c230'],[2072,2090,1,7,'#efb7c0',0,'#efb7c0'],[1426,1444,1,27,'#efe6c8',2,'#2f8a6a'],[1442,1460,1,17,'#f4f2ee',2,'#d9d4ca'],[2116,2134,1,14,'#d6cbb8',2,'#3a3f46'],[2132,2150,1,7,'#3a9a4a',0,'#f2c230'],[1366,1384,1,17,'#efe6c8',2,'#f2c230'],[1350,1368,1,40,'#e3d6bf',2,'#d9d4ca'],[2174,2192,1,7,'#9a9da1',0,'#1d1d1f'],[2186,2204,1,7,'#f2f0ea',0,'#3a9a4a'],[2198,2216,1,7,'#f0d6d6',0,'#1d1d1f'],[1306,1324,1,7,'#1f4fc0',0,'#f08a2a'],[1290,1308,1,8,'#5a3a2a',0,'#3a3f46'],[1246,1264,1,20,'#d9dbdc',2,'#b8312f'],[2296,2314,1,27,'#9aa0a6',2,'#3a3f46'],[1186,1204,1,27,'#d9dbdc',2,'#d9d4ca'],[1126,1144,1,30,'#f4f2ee',2,'#f08a2a'],[1110,1128,1,17,'#4a3a30',3,'#2f3438'],[1094,1112,1,10,'#a9acaf',0,'#d0202a'],[1066,1084,1,8,'#f4f2ee',0,'#d0202a'],[1080,1098,1,10,'#2f3438',3,'#2f3438'],[2461,2479,1,20,'#e3d6bf',2,'#d9d4ca'],[1006,1024,1,6,'#d9d4ca',0,'#3a3f46'],[990,1008,1,10,'#efb7c0',0,'#efb7c0'],[974,992,1,24,'#a0523a',2,'#3a3f46'],[961,979,1,16,'#f2f0ea',2,'#2a5aa0'],[886,904,1,17,'#7f9bb0',3,'#f08a2a'],[870,888,1,7,'#a0523a',0,'#d0202a']];
const SPEC2={'Valeiro Concha Select':[4.6,'#f4f4f4',11,'#d42a2a'],'Posto Valeiro':[5.4,'#d42a2a',13,'#ffd23f'],
 'Lojas Benito filial Lajeado III':[16,'#d8202a',10,'#1f4fb8'],
 'Fruti':[14,'#eef0ee',21,'#1f6a35'],'Ravan':[17,'#f6f6f2',16,'#1f3f9a'],'Desconto':[11,'#d42a2a',15,'#f4f4f4'],
 "MecRonalds":[6.5,'#d9d6d0',15,'#d42a2a'],'Veicolo':[9,'#e9edf2',15,'#1f3f9a'],'Riundai Convesa':[8,'#dfe4e8',3,'#1f3f6a'],
 'Frederico':[7,'#ffd23f',0,'#d42a2a']};
// letreiros do circuito 2 (Street View 2026): o 8º campo é o alcance da busca da fachada, para prédios recuados
const SIGNS2=[['LAJEANA LOCADORA',384,1,'#2a2d32','#ffffff',4.4,1.3,50],['TRICARRO',1736,1,'#1f3f9a','#ffffff',4.5,1.4,40],['REDE HIPER',3020,1,'#f2c230','#d42a2a',4.5,1.6,70],['MERCÊS-BENZ',7035,1,'#141414','#ffffff',4.5,1.4,80],['TCHIBUM',4408,1,'#2b7bd8','#ffffff',3.6,1.3,60],['VALECRÓS',902,1,'#e8562a','#ffffff',3,1.1,30],['GP PNEUS',926,1,'#1e1e1e','#ffffff',3,1,30],['ARTE NA TRANÇA',1016,1,'#5a3a2a','#ffffff',3,1.2,30],['WAVE',1104,1,'#d42a2a','#ffffff',3.2,1.2,30],
 ['POSTO XARRUA',1204,1,'#f2c230','#d42a2a',4,1.1,30],['SUPRE',1314,1,'#f4f4f2','#3a3a3a',3,1,30],['GVC',1414,1,'#f2c230','#1f3f9a',3.2,1.4,30],['CORALINA',1394,1,'#1f3f9a','#ffffff',3,1,30],
 ['CAMPEIRA',1636,1,'#1f7a4a','#ffffff',4,1.4,30],['AFQ RACING',1806,1,'#8a5a3a','#ffffff',3,1.2,30],['BEM-TE-VI',2104,1,'#f2c230','#1f7a4a',4.5,1.6,40],['GUT',2188,1,'#1e1e1e','#d42a2a',3,1.1,30],
 ['THE BEAST',2204,1,'#1e1e1e','#f2c230',3,1,30],['MEGALAÇO',2508,1,'#1e1e1e','#c9a23a',3,1.1,30],
 ['BOMTIJOLO',1150,1,'#1e1e1e','#ffffff',3,1.3,30],['BIRELLI',1285,1,'#ffd23f','#d42a2a',3,1.2,30],['CENAIR',1345,1,'#1f2f5a','#ffffff',3,1.1,30],
 ['LOJA PARATY',1360,1,'#ffffff','#d42a2a',3,1.1,30],['TZ BEBIDAS',1376,1,'#141414','#ffffff',3,1.1,30],['SECOBRE',1450,1,'#0f5a5a','#ffffff',3,1.4,30],
 ['HACON',1545,1,'#1f4fb8','#ffffff',3,1.2,30],['SÓ DO CAMPO',1652,1,'#ffffff','#3a7a2a',3,1.3,30],['ATACADAÇO DOS MÓVEIS',1650,-1,'#141414','#ffd23f',3,1.2,60],
 ['BAZAR',1850,1,'#f2e6c8','#5a3a1a',3,1,30],['LAR DO CICLISTA',1950,1,'#1f3f9a','#ff4a3a',3,1.6,30],['VERDIÊ',2050,1,'#e8b0a8','#5a3a2a',3,1,30],['URBANO',2062,1,'#e8762a','#ffffff',3,1,30],
 ['AMOBÍLIA',2150,1,'#c9b38a','#b8261f',3,1.3,30],['CENAC',2138,1,'#f08a12','#1f3f9a',3,1.1,30],['IGREJA',2342,1,'#141414','#ffffff',3,1.1,40],['SORVETES',2360,1,'#d42a2a','#ffffff',4,1.6,40],
 ['27FIT',2950,1,'#141414','#ffffff',5,1.6,60],['LOCADORA',3100,1,'#141414','#ffffff',5,1.6,60],['INJETA DIESEL',7375,1,'#141414','#ffffff',4,1.5,60],
 ['REDE POLAR',300,-1,'#f2c230','#d42a2a',4,1.6,70],['SLG MÁQUINAS',300,1,'#1f8a3c','#ffffff',4.5,1.4,60],['HENAULT',100,1,'#141414','#ffffff',4.5,1.2,60],['NISSEI',90,1,'#3a3d42','#ffffff',4.5,1.1,60],
 ['CHAVESLET',120,1,'#1f4fb8','#ffd23f',4.5,1.2,70],['CANHOTA',650,1,'#3a3d42','#ffffff',5,1.3,40],['INTELSUL',655,1,'#1f8a4a','#ffffff',3,1,40],
['GALO PNEUS',962,1,'#141414','#ffd23f',2.95,2.5],['SOCORRO BEBIDAS',976,1,'#141414','#ffffff'],
 ['BENITO',1657,1,'#d8202a','#ffffff',11.6,3.4],['QUISIERA CAFÉ',1905,1,'#4a2e1c','#f0e0c0'],['SUBVIA',1844,1,'#0f8a3c','#ffd23f'],
 ['HOTEL MARIANO',1266,1,'#1f3f6a','#ffffff',5,1.4],['POSTO GIOVANETTI',1208,1,'#1f5fb8','#ffffff',3,1.3],
 ['FREDERICO',2238,1,'#d42a2a','#ffd23f',3,1.5],['SUL MANIA',2325,1,'#0f8a3c','#ffd23f'],
 ['DESCONTO',2393,1,'#d42a2a','#ffffff',6.6,3.4,110],['AQUI RENDE MAIS.',2393,1,'#d42a2a','#ffffff',4.2,1.6,110],
 ['FARMÁCIAS SÃO PEDRO',2443,1,'#f4f4f4','#1f3f9a',3,1.2],["MECRONALDS",2483,1,'#d42a2a','#ffc72c',3.6,1.6,40],
 ['FRUTI',3333,1,'#f4f4f4','#1f8a3c',6.5,4.2,100],['FRUTI BEBIDAS',3541,1,'#f4f4f4','#1f8a3c',6,3,80],
 ['CAMPOS ELÍSEOS',4501,1,'#2a2f3a','#e8d9b0',6,2,70],['RAVAN',4827,1,'#1f3f9a','#ffffff',10.5,4.4,170],
 ['APOMEDAL VEÍCULOS',6991,1,'#d42a2a','#ffffff',4,1.6,80],['VEICOLO',7226,1,'#1f3f9a','#ffffff',5,2,70],['XYZ ATACADO',7435,1,'#ffd23f','#d42a2a',4,1.8,70],
 ['POSTO FORMIDÁVEL',7526,1,'#1f5fb8','#ffffff',4,1.5,90],['BOI NA BRASA',7648,1,'#5a2a1a','#ffd23f',4,1.6,60],['JARDIM FESTAS',7779,1,'#1f7a3a','#ffffff',4,1.5,60],
 ['RIUNDAI',8190,1,'#1f3f6a','#ffffff',4.5,1.5,70]];
// objetos especiais: [sprite, s, lado×distância, largura] ou [sprite, x, y, largura, 'xy']
const PROPS2=[['statue',949.5,565.9,10,'xy'],['wtower',2352,44,5],['chimney',2362,50,2.2],['mcm',2470,13,2.4],
 ['silo',3465,35,4.4],['silo',3465,41,4.4],['silo',3465,47,4.4],['silo',3465,53,4.4],['silo',3472,35,4.4],['silo',3472,41,4.4],['silo',3472,47,4.4],['silo',3472,53,4.4],['silo',3479,35,4.4],['silo',3479,41,4.4],['silo',3479,47,4.4],['silo',3479,53,4.4],['silo',3486,35,4.4],['silo',3486,41,4.4],['silo',3486,47,4.4],['silo',3486,53,4.4]];
const LM22=[['RAVAN',4790,1],['GALO PNEUS',962,1],['POSTO VALEIRO',1713,1],['BENITO',1657,1],['FRUTI BEBIDAS',8070,-1],['RAVAN · VOLTA',6650,-1]];
// locais vistos no Street View: [nome, s, lado]
const PROPS1=[["umtotem", 244, 8.6, 1.7]];
const LM21=[["NONA FAZ CUCA",1036,1],["DIAMANTE TOWER",330,1],["SAÚDE 70+",320,-1],["SEBRAS",1365,1],["LEBIS",533,1],["BIG STEAK II",580,1],["PÃO MORNINHO",1020,1]];
let PLACES=[],EDG=[],SV,SPEC,SIGNS,LM2,CIR,CI=0,FARF=[],LOADED=-1;
// circuitos: 1 centro (ruas), 2 BR-386 e Pasqualini
const SV3=[[730, 828, 1, 42, "#2a5aa8", 23, "#f4f6f8", 1], [832, 856, 1, 5, "#d63a7a", 0, "#d63a7a"], [856, 868, 1, 48, "#f2f2f0", 2, "#9aa0a6", 1], [868, 900, 1, 21, "#f4f4f2", 25, "#3aa04a", 1], [900, 914, 1, 9, "#f4f4f2", 0, "#1f3f9a"], [914, 928, 1, 10, "#f4f4f2", 0, "#3a3a3a"], [928, 998, 1, 46, "#2d5fa8", 23, "#d9c9a8"], [1058, 1074, 1, 30, "#3f7f8f", 23, "#cfd8dc", 1], [1074, 1108, 1, 15, "#eeeeea", 2, "#ffd23f"], [868, 890, -1, 12, "#e6dccb", 0, "#8a6a3a"], [890, 912, -1, 12, "#d8d2c4", 0, "#3a7a4a"], [912, 928, -1, 10, "#1f2a4a", 3, "#1f2a4a"],[1165,1215,-1,26,'#3a4468',2,'#2f9a4a'],[1165,1215,1,10,'#d8cdb8',3,'#1e1e1e'],[1225,1290,-1,14,'#e3d6bf',2,'#3a3a3a'],[1225,1290,1,12,'#cdbf9f',0,'#1e1e1e'],[1295,1350,-1,5.4,'#f2c230',15,'#1f4fb8'],[1300,1350,1,7,'#e8c890',0,'#8a6a3a'],[1440,1490,-1,5,'#3a3d42',0,'#f2c230'],[1440,1490,1,9,'#e6dcc6',0,'#141414'],[1500,1570,-1,7,'#f4f4f2',19,'#1f4fb8'],[1500,1570,1,8,'#f1efe8',0,'#555555'],[1580,1640,-1,8,'#eef1f4',3,'#1f4fb8'],[1580,1640,1,6,'#f4f4f2',0,'#1e1e1e'],[1650,1700,-1,7,'#d42a2a',15,'#ffffff'],[1710,1770,-1,6,'#6a6d72',0,'#d42a2a'],[1710,1770,1,9,'#f4f1ea',0,'#d86a3a'],[1780,1840,-1,7,'#e8c45a',0,'#f4f4f2'],[1780,1840,1,8,'#f6f6f4',3,'#1e1e1e'],[1850,1905,1,6,'#f0e6c0',0,'#f4f4f2'],[1960,2000,1,8,'#f0c860',0,'#f4f4f2'],[2005,2040,1,7,'#8a93b8',0,'#4a4f6a'],[2040,2085,1,6,'#f4f4f2',0,'#1f3f9a'],[2085,2130,1,8,'#e8a8b0',0,'#f4f4f2'],[2130,2150,1,14,'#b8643c',2,'#d42a2a'],[2150,2200,1,9,'#b9bcbf',0,'#d42a2a'],[2210,2270,1,8,'#f4f4f2',0,'#1f3f9a'],[2280,2340,-1,8,'#f4f4f2',3,'#7a5ab0'],[2350,2400,1,7,'#a8482c',0,'#f4f4f2'],[2420,2470,-1,13,'#e8a8a0',2,'#f4f4f2'],[2420,2470,1,7,'#ece4d0',0,'#d86a3a'],[2490,2550,-1,8,'#e89088',0,'#f2c230'],[928,966,-1,10,'#ebe3cf',17,'#1f4fb8',1],[998,1056,-1,13,'#efe6d2',17,'#1f4fb8',1],[998,1056,1,4.5,'#f4f4f4',0,'#3aa04a'],[730,828,-1,4.5,'#e8c23a',0,'#b5452c',1],[730,828,1,30,'#3e6fa8',2,'#2b5fc8'],[828,868,-1,4.5,'#e8c23a',0,'#b5452c',1],[868,928,-1,14,'#e3d6b8',0,'#2aa7a0'],[828,882,1,40,'#3a5f8f',2,'#555555'],[882,926,1,10,'#f4f4f2',0,'#3a3f48'],[966,998,-1,11,'#f2efe8',17,'#1f4fb8',1],[928,998,1,14,'#e8dfc8',0,'#2b2b2b'],[1058,1108,-1,16,'#f4f4f2',17,'#1f4fb8',1],[1108,1152,-1,1.8,'#6f7a6a',0,'#555555',1],[1058,1108,1,12,'#c9ccd0',3,'#ffd23f'],[1108,1152,1,9,'#ece4cf',0,'#d42a2a'],[5530,5624,1,7,'#9a9da0',15,'#141414'],[5944,6008,1,7,'#d42a2a',0,'#ffd23f'],[5880,5944,1,7,'#f4f4f2',0,'#141414'],[7626,7650,1,12,'#2a2a2c',3,'#e8562a'],[7650,7674,1,7,'#d9506a',0,'#1e1e1e'],[7720,7740,1,7,'#e8a890',0,'#1e1e1e'],[7740,7764,1,9,'#f2f0ea',0,'#5a3a2a'],[7766,4,1,8,'#e8b0b8',5,'#8a5a3a'],[34,50,1,9,'#f4f4f2',0,'#1e1e1e'],[52,78,1,8,'#f6f6f4',19,'#d42a2a',1],[154,174,1,5.5,'#f2c230',15,'#d42a2a',1],[174,190,1,11,'#8a5a4a',3,'#3a3d42'],[252,268,1,9,'#2a6ad0',0,'#e8762a'],[268,282,1,9,'#2a2a30',3,'#c9a77a'],[350,362,1,9,'#f4f4f2',0,'#1f3f9a'],[362,388,1,7,'#f2c230',19,'#1f3f9a',1],[452,466,1,9,'#c9c2b4',7,'#555555',1],[466,486,1,10,'#b9b9b6',0,'#5a3a2a'],[552,566,1,7,'#f4f4f2',0,'#d42a2a'],[566,582,1,22,'#5b86c8',3,'#333333'],[582,610,1,6,'#f4f4f2',15,'#1f7a4a'],[80,140,1,9,'#f2f2f0',0,'#1e1e1e'],[190,230,1,12,'#efe3c8',0,'#c9a23a'],[230,260,1,7,'#3a3d42',0,'#ffd23f'],[280,340,1,10,'#f4f4f2',0,'#1f2f5a'],[390,430,1,10,'#e8e8e6',0,'#0f5a5a'],[490,540,1,8,'#c9ccd0',0,'#1f4fb8'],[590,640,1,9,'#d42a2a',0,'#ffffff'],[6796,6896,1,7,'#3a3d42',3,'#1e1e1e'],[6986,7086,1,7,'#c9ccc6',0,'#1f8a3c'],[6986,7086,-1,7,'#f2c230',0,'#d42a2a'],[5890,5990,1,7,'#2a2a2a',0,'#d42a2a'],[5640,5740,1,8,'#c9c6c0',0,'#555555'],[7688,7706,1,10,'#f2f0ea',20,'#e8372a',1],[7676,7716,1,10,'#f2f0ea',0,'#d42a2a'],[566,584,1,7,'#e8e2d6',0,'#b8312f'],[516,534,1,5,'#f2f0ea',0,'#1f4fa0'],[500,518,1,24,'#e3d6bf',2,'#d9d4ca'],[446,464,1,27,'#d9dbdc',2,'#b8312f'],[428,446,1,20,'#7d7f4a',2,'#d9d4ca'],[386,404,1,27,'#efe6c8',2,'#2f8a6a'],[402,420,1,17,'#f4f2ee',2,'#d9d4ca'],[326,344,1,17,'#efe6c8',2,'#f2c230'],[310,328,1,40,'#e3d6bf',2,'#d9d4ca'],[266,284,1,7,'#1f4fc0',0,'#f08a2a'],[250,268,1,8,'#5a3a2a',0,'#3a3f46'],[206,224,1,20,'#d9dbdc',2,'#b8312f'],[146,164,1,27,'#d9dbdc',2,'#d9d4ca'],[86,104,1,30,'#f4f2ee',2,'#f08a2a'],[70,88,1,17,'#4a3a30',3,'#2f3438'],[54,72,1,10,'#a9acaf',0,'#d0202a'],[26,44,1,8,'#f4f2ee',0,'#d0202a'],[40,58,1,10,'#2f3438',3,'#2f3438'],[7742,7760,1,6,'#d9d4ca',0,'#3a3f46'],[7726,7744,1,10,'#efb7c0',0,'#efb7c0'],[7710,7728,1,24,'#a0523a',2,'#3a3f46'],[7696,7714,1,16,'#f2f0ea',2,'#2a5aa0'],[7622,7640,1,17,'#7f9bb0',3,'#f08a2a'],[7606,7624,1,7,'#a0523a',0,'#d0202a']];
const SIGNS3=[["SEISS", 816, 1, "#1f3f9a", "#ffffff", 2.9, 1, 20], ["SORVETES", 842, 1, "#d63a7a", "#ffffff", 3.2, 1.3, 20], ["UNIVIDA", 884, 1, "#3aa04a", "#ffffff", 18.2, 2.2, 20], ["PERSONALIS", 918, 1, "#f4f4f4", "#3a3a3a", 3, 1.1, 16], ["SAPATÊNIS.COM", 924, 1, "#1e1e1e", "#ffffff", 3, 1, 16], ["ESTRELA MODAS", 936, 1, "#e8e4dc", "#c8202a", 3.1, 1.2, 20], ["O GRANDE PASTEL", 894, -1, "#3a7a4a", "#ffffff", 2.9, 1.2, 16], ["CAMISARIA", 920, -1, "#1f2a4a", "#ffffff", 3, 1.3, 16],['LEBIS',1190,-1,'#2f9a4a','#ffffff',3.6,1.3,30],['PURINHA',1190,1,'#d8cdb8','#b8261f',3.8,1.4,30],['IPIRAMA',1322,-1,'#f2c230','#1f4fb8',4.2,1.2,40],['COLÉGIO MADRE BÁBARA',1535,-1,'#f4f4f2','#3a3a3a',5.4,1,50],['NAURI VEÍCULOS',1675,-1,'#d42a2a','#ffffff',4,1.3,40],['COMETA',1810,-1,'#f4f4f2','#555555',3.5,1.1,30],['DOM BRASA',2060,1,'#1f3f9a','#ffffff',3.6,1.2,30],['CASA DE CULTURA',2105,1,'#e8a8b0','#5a2a2a',5,1,30],['POLLY CÃO',2175,1,'#b8261f','#ffffff',3.5,1.2,30],['SORVETERIA',2525,-1,'#f2c230','#1f3f9a',3.6,1.3,40],['GRAMA',2498,-1,'#141414','#ffffff',3.6,1.2,30],['DA IOLANDA',726,1,'#1e1e1e','#7ad07a',2.9,1.2,35],['ESTACIONAMENTO ZANIS',798,-1,'#e8c23a','#141414',1.3,1.1,35],['MAYA ÓTICA',890,-1,'#ffd23f','#1e1e1e',2.9,1.15,35],['GARCÊS DE SOUSA',906,-1,'#3a3d42','#ffffff'],['NA HORA',900,1,'#ffffff','#1f3f9a'],['HEMOVIDA',968,-1,'#ffffff','#d42a2a'],['AVENTURA',954,1,'#e8e4dc','#3a3a3a',2.9,1.15,35],['CENTRO OFFICE',1068,1,'#c9ccd0','#2a2a2a'],['HFARMÁCIA',1080,1,'#ffd23f','#1f3f9a'],['MULTICRED',1094,1,'#2a2f3a','#ffffff'],['TUDO EM SEMENTES',1134,1,'#d42a2a','#ffffff'],['DALCÉLIS',1146,1,'#ffffff','#141414'],['TCHÊ CELULARES',864,-1,'#f07a1a','#ffffff'],['MARFINO',886,-1,'#141414','#ffffff'],['SAÚDE 70+ RS',946,-1,'#ffffff','#1f7a3a'],['PARCEIRO',938,1,'#ffd23f','#1f3f9a'],['DIAMANTE TOWER',962,1,'#2a2f3a','#e8e8e8',3,1.3],['HOSPITAL BRUNO BEM · ATENDIMENTO 24H',1026,-1,'#ffffff','#1f3f9a',2.95,0.75],['FRAGRÂNCIA',1032,1,'#3aa04a','#ffffff'],['TECA ART',1114,1,'#1f8a4a','#ffffff'],['MERCÊS-BENZ',5574,1,'#141414','#ffffff',4.5,1.4,80],['VALECRÓS',7638,1,'#e8562a','#ffffff',3,1.1,30],['GP PNEUS',7662,1,'#1e1e1e','#ffffff',3,1,30],['ARTE NA TRANÇA',7752,1,'#5a3a2a','#ffffff',3,1.2,30],['WAVE',64,1,'#d42a2a','#ffffff',3.2,1.2,30],['POSTO XARRUA',164,1,'#f2c230','#d42a2a',4,1.1,30],['SUPRE',274,1,'#f4f4f2','#3a3a3a',3,1,30],['GVC',374,1,'#f2c230','#1f3f9a',3.2,1.4,30],['CORALINA',354,1,'#1f3f9a','#ffffff',3,1,30],['CAMPEIRA',596,1,'#1f7a4a','#ffffff',4,1.4,30],['BOMTIJOLO',110,1,'#1e1e1e','#ffffff',3,1.3,30],['BIRELLI',244,1,'#ffd23f','#d42a2a',3,1.2,30],['CENAIR',304,1,'#1f2f5a','#ffffff',3,1.1,30],['LOJA PARATY',320,1,'#ffffff','#d42a2a',3,1.1,30],['TZ BEBIDAS',336,1,'#141414','#ffffff',3,1.1,30],['SECOBRE',410,1,'#0f5a5a','#ffffff',3,1.4,30],['HACON',504,1,'#1f4fb8','#ffffff',3,1.2,30],['SÓ DO CAMPO',612,1,'#ffffff','#3a7a2a',3,1.3,30],['ATACADAÇO DOS MÓVEIS',610,-1,'#141414','#ffd23f',3,1.2,60],['INJETA DIESEL',5914,1,'#141414','#ffffff',4,1.5,60],['REDE POLAR',7036,-1,'#f2c230','#d42a2a',4,1.6,70],['SLG MÁQUINAS',7036,1,'#1f8a3c','#ffffff',4.5,1.4,60],['HENAULT',6836,1,'#141414','#ffffff',4.5,1.2,60],['NISSEI',6826,1,'#3a3d42','#ffffff',4.5,1.1,60],['CHAVESLET',6856,1,'#1f4fb8','#ffd23f',4.5,1.2,70],['GALO PNEUS',7698,1,'#141414','#ffd23f',2.95,2.5],['SOCORRO BEBIDAS',7712,1,'#141414','#ffffff'],['BENITO',616,1,'#d8202a','#ffffff',11.6,3.4],['HOTEL MARIANO',226,1,'#1f3f6a','#ffffff',5,1.4],['POSTO GIOVANETTI',168,1,'#1f5fb8','#ffffff',3,1.3],['APOMEDAL VEÍCULOS',5530,1,'#d42a2a','#ffffff',4,1.6,80],['VEICOLO',5766,1,'#1f3f9a','#ffffff',5,2,70],['XYZ ATACADO',5974,1,'#ffd23f','#d42a2a',4,1.8,70],['POSTO FORMIDÁVEL',6066,1,'#1f5fb8','#ffffff',4,1.5,90],['BOI NA BRASA',6188,1,'#5a2a1a','#ffd23f',4,1.6,60],['JARDIM FESTAS',6318,1,'#1f7a3a','#ffffff',4,1.5,60],['RIUNDAI',6730,1,'#1f3f6a','#ffffff',4.5,1.5,70]];
const PROPS3=[["umtotem", 872, 8.6, 1.7],['tree',241,588,5.6,'xy'],['tree',261,580,5.8,'xy'],['tree',211,621,5.9,'xy'],['tree',239,577,4.2,'xy'],['tree',243,625,5.1,'xy'],['tree',255,639,4.4,'xy'],['tree',216,585,5.5,'xy'],['tree',212,596,4.3,'xy'],['tree',255,630,4.0,'xy'],['tree',269,618,4.4,'xy'],['tree',260,570,4.6,'xy'],['tree',266,593,5.4,'xy'],['tree',211,585,5.4,'xy'],['tree',258,569,4.6,'xy'],['tree',239,633,4.3,'xy'],['tree',217,631,5.2,'xy'],['tree',205,608,4.7,'xy'],['tree',220,591,5.0,'xy'],['tree',228,613,5.4,'xy'],['tree',201,587,4.0,'xy'],['tree',246,578,4.0,'xy'],['tree',260,610,5.2,'xy'],['statue',949.5,565.9,10,'xy'],['church',293,574,9,'xy'],['church',301,592,9,'xy']];
const LM23=[['DIAMANTE TOWER',958,1],['SAÚDE 70+',948,-1],['GALO PNEUS',7698,1],['POSTO VALEIRO',672,1],['BENITO',616,1],['FRUTI BEBIDAS',6610,-1],['RAVAN · VOLTA',5190,-1],['PRAÇA DA MATRIZ',1915,-1],['IGREJA MATRIZ',1925,1],['RIO TAQUARI',2500,1],['MOINHOS DE COMETA',2560,1],['PONTE DO TAQUARI',2700,1],['RAVAN',3330,1]];
const SPEC3=Object.assign({},SPEC1,SPEC2,{'Igreja Matriz Santo Inácio de Loyola':[17,'#f0d2a8',22,'#f4e8d2'],'Casa de Cultura':[9,'#e8a8b0',0,'#f4f4f2']});
const VARY3=[[660,2560,VPQ,VPQT,.34],[7470,7780,VPQ,VPQT,.34],[0,660,VPQ,VPQT,.34],[2560,7470,VBR,VBRT,.08]];
const SV4=[[2448, 2528, 1, 15, "#f2f0ea", 2, "#3a3a3a", 1], [4660, 4740, -1, 15, "#f2f0ea", 2, "#3a3a3a", 1], [2448, 2528, -1, 9, "#d9cbb0", 3, "#0f8a3c"], [4660, 4740, 1, 9, "#d9cbb0", 3, "#0f8a3c"], [2346, 2426, 1, 8, "#a6a6a4", 3, "#d42a2a"], [4760, 4840, -1, 8, "#a6a6a4", 3, "#d42a2a"], [2341, 2431, -1, 2.6, "#2a5ab8", 0, "#2a5ab8", 1], [4755, 4845, 1, 2.6, "#2a5ab8", 0, "#2a5ab8", 1], [2241, 2331, 1, 7, "#f2f0ea", 0, "#1e1e1e"], [4855, 4945, -1, 7, "#f2f0ea", 0, "#1e1e1e"], [2141, 2231, -1, 10, "#d8d8d8", 4, "#d42a2a"], [4955, 5045, 1, 10, "#d8d8d8", 4, "#d42a2a"], [2049, 2139, 1, 9, "#b89a7a", 3, "#1f8a7a"], [5055, 5145, -1, 9, "#b89a7a", 3, "#1f8a7a"], [2049, 2139, -1, 8, "#f4f4f2", 0, "#e8762a"], [5055, 5145, 1, 8, "#f4f4f2", 0, "#e8762a"], [1261, 1351, 1, 14, "#5a7a90", 4, "#3a3a3a", 1], [5155, 5245, -1, 14, "#5a7a90", 4, "#3a3a3a", 1], [1261, 1351, -1, 8, "#2a2a2c", 3, "#1f4fb8"], [5155, 5245, 1, 8, "#2a2a2c", 3, "#1f4fb8"], [1159, 1249, 1, 5, "#ece9e2", 0, "#3a3a3a", 1], [5255, 5345, -1, 5, "#ece9e2", 0, "#3a3a3a", 1], [1159, 1249, -1, 8, "#6a8aa0", 4, "#3a9a3a"], [5255, 5345, 1, 8, "#6a8aa0", 4, "#3a9a3a"], [1057, 1147, 1, 5, "#8a5a3a", 3, "#f08a12"], [5355, 5445, -1, 5, "#8a5a3a", 3, "#f08a12"], [1057, 1147, -1, 12, "#e8dcc0", 2, "#b8563a", 1], [5355, 5445, 1, 12, "#e8dcc0", 2, "#b8563a", 1], [955, 1045, -1, 7, "#f4f2ee", 2, "#d42a6a"], [5455, 5545, 1, 7, "#f4f2ee", 2, "#d42a6a"], [855, 945, 1, 12, "#f2f2f0", 2, "#3a3a3a", 1], [5555, 5645, -1, 12, "#f2f2f0", 2, "#3a3a3a", 1], [855, 945, -1, 6, "#2a2a2c", 3, "#c9a96a"], [5555, 5645, 1, 6, "#2a2a2c", 3, "#c9a96a"], [755, 845, 1, 10, "#e6e6e4", 2, "#3a3a3a", 1], [5655, 5745, -1, 10, "#e6e6e4", 2, "#3a3a3a", 1], [665, 755, 1, 6, "#f2c230", 0, "#b8563a"], [5755, 5845, -1, 6, "#f2c230", 0, "#b8563a"], [465, 555, 1, 10, "#7a8a96", 4, "#3a3a3a"], [5905, 5995, -1, 10, "#7a8a96", 4, "#3a3a3a"], [465, 555, -1, 4, "#f4f4f2", 0, "#f4f4f2", 1], [5905, 5995, 1, 4, "#f4f4f2", 0, "#f4f4f2", 1], [367, 457, 1, 18, "#e8dcc8", 2, "#8a5a3a", 1], [6005, 6095, -1, 18, "#e8dcc8", 2, "#8a5a3a", 1], [267, 357, 1, 12, "#6a8090", 4, "#3a3a3a", 1], [6105, 6195, -1, 12, "#6a8090", 4, "#3a3a3a", 1], [167, 257, 1, 12, "#f4f4f2", 1, "#3a3a3a", 1], [6205, 6295, -1, 12, "#f4f4f2", 1, "#3a3a3a", 1], [67, 157, 1, 5, "#f2d060", 0, "#3a7a2a"], [6305, 6395, -1, 5, "#f2d060", 0, "#3a7a2a"], [67, 157, -1, 14, "#f4f4f2", 2, "#c46a3a", 1], [6305, 6395, 1, 14, "#f4f4f2", 2, "#c46a3a", 1], [6700, 6800, -1, 16, "#f4f4f2", 2, "#1f4fa8", 1], [6882, 6982, 1, 16, "#f4f4f2", 2, "#1f4fa8", 1], [6810, 6890, 1, 14, "#c46a3a", 2, "#f4f4f2", 1], [6810, 6890, -1, 16, "#f4f4f2", 4, "#e8762a", 1], [1325, 1415, -1, 7, "#f4f4f4", 0, "#e8562a"], [5093, 5183, 1, 7, "#f4f4f4", 0, "#e8562a"], [1425, 1515, -1, 10, "#b8a890", 7, "#3a3a3a", 1], [1967, 2057, 1, 10, "#b8a890", 7, "#3a3a3a", 1], [1425, 1515, 1, 9, "#5a8a6a", 4, "#3aa040"], [1967, 2057, -1, 9, "#5a8a6a", 4, "#3aa040"], [1525, 1615, -1, 10, "#a8a8a6", 0, "#3a3a3a", 1], [1867, 1957, 1, 10, "#a8a8a6", 0, "#3a3a3a", 1], [2106, 2166, 1, 10, "#dfe6ea", 4, "#1f4fb8"], [5020, 5080, -1, 10, "#dfe6ea", 4, "#1f4fb8"], [1224, 1284, -1, 8, "#f2f0ea", 0, "#3a3a3a"], [5220, 5280, 1, 8, "#f2f0ea", 0, "#3a3a3a"], [1022, 1082, -1, 7, "#f2f0ea", 0, "#1f8a8a"], [5420, 5480, 1, 7, "#f2f0ea", 0, "#1f8a8a"], [818, 878, 1, 10, "#c8ccd0", 3, "#3a3f46"], [5620, 5680, -1, 10, "#c8ccd0", 3, "#3a3f46"], [422, 502, 1, 18, "#d9cbb8", 2, "#3a3a3a", 1], [5960, 6040, -1, 18, "#d9cbb8", 2, "#3a3a3a", 1], [22, 102, 1, 14, "#eeeeec", 2, "#8a4528", 1], [6360, 6440, -1, 14, "#eeeeec", 2, "#8a4528", 1], [1395, 1445, -1, 8, "#e8dcc0", 4, "#1f8ab8"], [2035, 2085, 1, 8, "#e8dcc0", 4, "#1f8ab8"], [1490, 1550, -1, 4, "#e8735a", 0, "#e8735a", 1], [1932, 1992, 1, 4, "#e8735a", 0, "#e8735a", 1], [1590, 1650, -1, 8, "#d8606a", 3, "#1e1e1e"], [1832, 1892, 1, 8, "#d8606a", 3, "#1e1e1e"], [1472, 1552, 1, 12, "#b8bcc0", 4, "#3a3f46", 1], [1930, 2010, -1, 12, "#b8bcc0", 4, "#3a3f46", 1],[3588,3594,-1,6,'#2547b8',0,'#ffffff'],[3588,3594,1,9,'#e8562a',0,'#ffffff'],[3540,3618,1,9,'#f4f4f6',19,'#1f3f9a'],[3622,3658,1,36,'#7fb0e0',3,'#f4f4f2'],[2716,2740,1,12,'#2a2a2c',3,'#e8562a'],[2740,2764,1,7,'#d9506a',0,'#1e1e1e'],[2810,2830,1,7,'#e8a890',0,'#1e1e1e'],[2830,2854,1,9,'#f2f0ea',0,'#5a3a2a'],[2856,2870,1,8,'#e8b0b8',5,'#8a5a3a'],[2900,2916,1,9,'#f4f4f2',0,'#1e1e1e'],[2918,2944,1,8,'#f6f6f4',19,'#d42a2a',1],[3020,3040,1,5.5,'#f2c230',15,'#d42a2a',1],[3040,3056,1,11,'#8a5a4a',3,'#3a3d42'],[3118,3134,1,9,'#2a6ad0',0,'#e8762a'],[3134,3148,1,9,'#2a2a30',3,'#c9a77a'],[3216,3228,1,9,'#f4f4f2',0,'#1f3f9a'],[3228,3254,1,7,'#f2c230',19,'#1f3f9a',1],[3318,3332,1,9,'#c9c2b4',7,'#555555',1],[3332,3352,1,10,'#b9b9b6',0,'#5a3a2a'],[3418,3432,1,7,'#f4f4f2',0,'#d42a2a'],[3432,3448,1,22,'#5b86c8',3,'#333333'],[3448,3476,1,6,'#f4f4f2',15,'#1f7a4a'],[3656,3690,1,8,'#2a2f4a',3,'#8a5a3a'],[3848,3886,1,10,'#d9c0a8',0,'#d42a2a'],[3950,3990,1,7,'#3fc08a',15,'#f2c230'],[4046,4064,1,9,'#f4f4f2',0,'#1e1e1e'],[4064,4078,1,6,'#e8b0b8',5,'#1e1e1e'],[4078,4094,1,14,'#c9b060',2,'#8a6a3a'],[4354,4396,1,16,'#d9c8a8',2,'#1e1e1e'],[2946,3006,1,9,'#f2f2f0',0,'#1e1e1e'],[3056,3096,1,12,'#efe3c8',0,'#c9a23a'],[3096,3126,1,7,'#3a3d42',0,'#ffd23f'],[3146,3206,1,10,'#f4f4f2',0,'#1f2f5a'],[3256,3296,1,10,'#e8e8e6',0,'#0f5a5a'],[3356,3406,1,8,'#c9ccd0',0,'#1f4fb8'],[3456,3506,1,9,'#d42a2a',0,'#ffffff'],[3696,3746,1,10,'#e8a8a0',0,'#c9a23a'],[3796,3846,1,7,'#1f3f9a',0,'#d42a2a'],[3896,3946,1,10,'#e8b0a8',0,'#e8762a'],[3996,4046,1,9,'#f2f2f0',0,'#c9b38a'],[4096,4146,1,6,'#6b4a2e',12,'#3a2a1a'],[4206,4240,1,7,'#d42a2a',0,'#ffffff'],[2778,2796,1,10,'#f2f0ea',20,'#e8372a',1],[2766,2806,1,10,'#f2f0ea',0,'#d42a2a'],[4296,4326,1,5.5,'#f4f4f4',3,'#1f3f9a'],[3742,3760,1,7,'#4a4f55',0,'#2f3a40'],[3760,3778,1,7,'#f2c230',0,'#e9e6df'],[3432,3450,1,7,'#e8e2d6',0,'#b8312f'],[3802,3820,1,5,'#e9e6df',0,'#1f3a7a'],[3818,3836,1,4.5,'#2f5a3a',0,'#2f5a3a'],[3382,3400,1,5,'#f2f0ea',0,'#1f4fa0'],[3366,3384,1,24,'#e3d6bf',2,'#d9d4ca'],[3862,3880,1,11,'#d9dcdf',0,'#2a5aa0'],[3878,3896,1,7,'#e8b4b8',0,'#e8b4b8'],[3312,3330,1,27,'#d9dbdc',2,'#b8312f'],[3294,3312,1,20,'#7d7f4a',2,'#d9d4ca'],[3922,3940,1,8,'#8d9196',0,'#f2c230'],[3938,3956,1,7,'#efb7c0',0,'#efb7c0'],[3252,3270,1,27,'#efe6c8',2,'#2f8a6a'],[3268,3286,1,17,'#f4f2ee',2,'#d9d4ca'],[3982,4000,1,14,'#d6cbb8',2,'#3a3f46'],[3998,4016,1,7,'#3a9a4a',0,'#f2c230'],[3192,3210,1,17,'#efe6c8',2,'#f2c230'],[3176,3194,1,40,'#e3d6bf',2,'#d9d4ca'],[4040,4058,1,7,'#9a9da1',0,'#1d1d1f'],[4052,4070,1,7,'#f2f0ea',0,'#3a9a4a'],[4064,4082,1,7,'#f0d6d6',0,'#1d1d1f'],[3132,3150,1,7,'#1f4fc0',0,'#f08a2a'],[3116,3134,1,8,'#5a3a2a',0,'#3a3f46'],[3072,3090,1,20,'#d9dbdc',2,'#b8312f'],[4162,4180,1,27,'#9aa0a6',2,'#3a3f46'],[3012,3030,1,27,'#d9dbdc',2,'#d9d4ca'],[2952,2970,1,30,'#f4f2ee',2,'#f08a2a'],[2936,2954,1,17,'#4a3a30',3,'#2f3438'],[2920,2938,1,10,'#a9acaf',0,'#d0202a'],[2892,2910,1,8,'#f4f2ee',0,'#d0202a'],[2906,2924,1,10,'#2f3438',3,'#2f3438'],[4326,4344,1,20,'#e3d6bf',2,'#d9d4ca'],[2832,2850,1,6,'#d9d4ca',0,'#3a3f46'],[2816,2834,1,10,'#efb7c0',0,'#efb7c0'],[2800,2818,1,24,'#a0523a',2,'#3a3f46'],[2786,2804,1,16,'#f2f0ea',2,'#2a5aa0'],[2712,2730,1,17,'#7f9bb0',3,'#f08a2a'],[2696,2714,1,7,'#a0523a',0,'#d0202a']];
const SIGNS4=[["INTELSUL", 2488, -1, "#0f8a3c", "#ffffff", 3, 1.1, 16], ["INTELSUL", 4700, 1, "#0f8a3c", "#ffffff", 3, 1.1, 16], ["CBNY", 2396, 1, "#b4b4b2", "#d42a2a", 3.4, 1.4, 16], ["CBNY", 4790, -1, "#b4b4b2", "#d42a2a", 3.4, 1.4, 16], ["CANTINA SABOR DIVINO", 2298, 1, "#141414", "#f2e6c8", 3, 1.1, 16], ["CANTINA SABOR DIVINO", 4890, -1, "#141414", "#f2e6c8", 3, 1.1, 16], ["CABELEIREIROS", 2276, 1, "#141414", "#f2c230", 3, 1.1, 16], ["CABELEIREIROS", 4910, -1, "#141414", "#f2c230", 3, 1.1, 16], ["IPIRAMA", 2282, -1, "#ffd23f", "#1f3f9a", 4.6, 1.3, 22], ["IPIRAMA", 4905, 1, "#ffd23f", "#1f3f9a", 4.6, 1.3, 22], ["NOVOLAR", 2196, -1, "#1e1e1e", "#ffffff", 3.4, 1.2, 16], ["NOVOLAR", 4990, 1, "#1e1e1e", "#ffffff", 3.4, 1.2, 16], ["TUBÉTIMO", 2176, -1, "#dcdcdc", "#d42a2a", 3.8, 1.4, 16], ["TUBÉTIMO", 5010, 1, "#dcdcdc", "#d42a2a", 3.8, 1.4, 16], ["SEUCREDITO", 2094, 1, "#1f8a7a", "#ffffff", 3.4, 1.3, 22], ["SEUCREDITO", 5100, -1, "#1f8a7a", "#ffffff", 3.4, 1.3, 22], ["BANRIVALE", 2094, -1, "#1f4fb8", "#ffffff", 3.4, 1.3, 16], ["BANRIVALE", 5100, 1, "#1f4fb8", "#ffffff", 3.4, 1.3, 16], ["LAB. HERMANO", 1316, -1, "#1f4fb8", "#ffffff", 3, 1.1, 16], ["LAB. HERMANO", 5190, 1, "#1f4fb8", "#ffffff", 3, 1.1, 16], ["BARBEARIA", 1292, -1, "#2a2a2a", "#f4f4f4", 3, 1.1, 16], ["BARBEARIA", 5212, 1, "#2a2a2a", "#f4f4f4", 3, 1.1, 16], ["BEMLEVE", 1214, -1, "#f4f4f4", "#3a9a3a", 3, 1.1, 16], ["BEMLEVE", 5290, 1, "#f4f4f4", "#3a9a3a", 3, 1.1, 16], ["BICHO CENTER", 1198, -1, "#f4f4f4", "#1f3f9a", 3, 1.2, 16], ["BICHO CENTER", 5306, 1, "#f4f4f4", "#1f3f9a", 3, 1.2, 16], ["LEALI", 1186, -1, "#b8306a", "#ffffff", 3, 1, 16], ["LEALI", 5318, 1, "#b8306a", "#ffffff", 3, 1, 16], ["CENAI", 1102, 1, "#f08a12", "#ffffff", 3.4, 1.3, 16], ["CENAI", 5400, -1, "#f08a12", "#ffffff", 3.4, 1.3, 16], ["QUIZ", 1000, -1, "#d42a6a", "#ffffff", 3, 1.4, 16], ["QUIZ", 5500, 1, "#d42a6a", "#ffffff", 3, 1.4, 16], ["EMPÓRIO GOURMET", 900, -1, "#2a2a2c", "#e8d9a0", 3.4, 1.3, 16], ["EMPÓRIO GOURMET", 5600, 1, "#2a2a2c", "#e8d9a0", 3.4, 1.3, 16], ["VIVÊ", 710, 1, "#ffffff", "#d42a2a", 3, 1.2, 16], ["VIVÊ", 5800, -1, "#ffffff", "#d42a2a", 3, 1.2, 16], ["REDE", 520, 1, "#3a3a3a", "#ffffff", 3.4, 1.1, 16], ["REDE", 5940, -1, "#3a3a3a", "#ffffff", 3.4, 1.1, 16], ["ALEVATO", 502, 1, "#e6e6e4", "#3a3a3a", 3.4, 1.2, 16], ["ALEVATO", 5960, -1, "#e6e6e4", "#3a3a3a", 3.4, 1.2, 16], ["MILLER", 2146, 1, "#ffffff", "#2a8a4a", 3, 1.1, 16], ["MILLER", 5040, -1, "#ffffff", "#2a8a4a", 3, 1.1, 16], ["SERTEL", 2128, 1, "#1f4fb8", "#ffffff", 3, 1.1, 16], ["SERTEL", 5058, -1, "#1f4fb8", "#ffffff", 3, 1.1, 16], ["FOTO OLHAR", 1254, -1, "#2a2a2a", "#f4f4f4", 3, 1.1, 16], ["FOTO OLHAR", 5250, 1, "#2a2a2a", "#f4f4f4", 3, 1.1, 16], ["AGROPET PASCOALINI", 1052, -1, "#1f8a8a", "#ffffff", 3, 1.1, 16], ["AGROPET PASCOALINI", 5450, 1, "#1f8a8a", "#ffffff", 3, 1.1, 16], ["PETSHOP", 858, 1, "#3a3f46", "#ffffff", 3, 1, 16], ["PETSHOP", 5640, -1, "#3a3f46", "#ffffff", 3, 1, 16], ["ARRUDA & MUNIZ", 840, 1, "#f4f4f4", "#1f3f6a", 3.4, 1.1, 16], ["ARRUDA & MUNIZ", 5660, -1, "#f4f4f4", "#1f3f6a", 3.4, 1.1, 16], ["SECOBRE", 1415, -1, "#1f8ab8", "#ffffff", 3, 1.2, 16], ["SECOBRE", 2066, 1, "#1f8ab8", "#ffffff", 3, 1.2, 16], ["DI BENITO", 1428, -1, "#e8402a", "#ffffff", 3, 1.1, 16], ["DI BENITO", 2054, 1, "#e8402a", "#ffffff", 3, 1.1, 16], ["TEU ESCRITÓRIO", 1625, -1, "#1e1e1e", "#f4f4f4", 3, 1.2, 16], ["TEU ESCRITÓRIO", 1858, 1, "#1e1e1e", "#f4f4f4", 3, 1.2, 16], ["ÁSTER", 1370, -1, "#f4f4f4", "#1f4fb8", 4, 1.4, 16], ["ÁSTER", 5138, 1, "#f4f4f4", "#1f4fb8", 4, 1.4, 16], ["PETROVALE", 1375, 1, "#0f8a3c", "#ffd23f", 4.4, 1.2, 22], ["PETROVALE", 5134, -1, "#0f8a3c", "#ffd23f", 4.4, 1.2, 22], ["SEUCREDITO", 1470, 1, "#3aa040", "#ffffff", 5.6, 1.6, 22], ["SEUCREDITO", 2012, -1, "#3aa040", "#ffffff", 5.6, 1.6, 22],['TRICARRO',3588,-1,'#1f3f9a','#ffd23f',2.9,1.2,35],['DA IOLANDA',3592,1,'#1e1e1e','#7ad07a',2.9,1.2,35],['TRICARRO',3562,1,'#1f3f9a','#ffffff',4.5,1.4,40],['VALECRÓS',2728,1,'#e8562a','#ffffff',3,1.1,30],['GP PNEUS',2752,1,'#1e1e1e','#ffffff',3,1,30],['ARTE NA TRANÇA',2842,1,'#5a3a2a','#ffffff',3,1.2,30],['WAVE',2930,1,'#d42a2a','#ffffff',3.2,1.2,30],['POSTO XARRUA',3030,1,'#f2c230','#d42a2a',4,1.1,30],['SUPRE',3140,1,'#f4f4f2','#3a3a3a',3,1,30],['GVC',3240,1,'#f2c230','#1f3f9a',3.2,1.4,30],['CORALINA',3220,1,'#1f3f9a','#ffffff',3,1,30],['CAMPEIRA',3462,1,'#1f7a4a','#ffffff',4,1.4,30],['AFQ RACING',3672,1,'#8a5a3a','#ffffff',3,1.2,30],['BEM-TE-VI',3970,1,'#f2c230','#1f7a4a',4.5,1.6,40],['GUT',4054,1,'#1e1e1e','#d42a2a',3,1.1,30],['THE BEAST',4070,1,'#1e1e1e','#f2c230',3,1,30],['MEGALAÇO',4374,1,'#1e1e1e','#c9a23a',3,1.1,30],['BOMTIJOLO',2976,1,'#1e1e1e','#ffffff',3,1.3,30],['BIRELLI',3110,1,'#ffd23f','#d42a2a',3,1.2,30],['CENAIR',3170,1,'#1f2f5a','#ffffff',3,1.1,30],['LOJA PARATY',3186,1,'#ffffff','#d42a2a',3,1.1,30],['TZ BEBIDAS',3202,1,'#141414','#ffffff',3,1.1,30],['SECOBRE',3276,1,'#0f5a5a','#ffffff',3,1.4,30],['HACON',3370,1,'#1f4fb8','#ffffff',3,1.2,30],['SÓ DO CAMPO',3478,1,'#ffffff','#3a7a2a',3,1.3,30],['ATACADAÇO DOS MÓVEIS',3476,-1,'#141414','#ffd23f',3,1.2,60],['BAZAR',3716,1,'#f2e6c8','#5a3a1a',3,1,30],['LAR DO CICLISTA',3816,1,'#1f3f9a','#ff4a3a',3,1.6,30],['VERDIÊ',3916,1,'#e8b0a8','#5a3a2a',3,1,30],['URBANO',3928,1,'#e8762a','#ffffff',3,1,30],['AMOBÍLIA',4016,1,'#c9b38a','#b8261f',3,1.3,30],['CENAC',4004,1,'#f08a12','#1f3f9a',3,1.1,30],['IGREJA',4208,1,'#141414','#ffffff',3,1.1,40],['SORVETES',4226,1,'#d42a2a','#ffffff',4,1.6,40],['GALO PNEUS',2788,1,'#141414','#ffd23f',2.95,2.5],['SOCORRO BEBIDAS',2802,1,'#141414','#ffffff'],['BENITO',3482,1,'#d8202a','#ffffff',11.6,3.4],['QUISIERA CAFÉ',3770,1,'#4a2e1c','#f0e0c0'],['SUBVIA',3710,1,'#0f8a3c','#ffd23f'],['HOTEL MARIANO',3092,1,'#1f3f6a','#ffffff',5,1.4],['POSTO GIOVANETTI',3034,1,'#1f5fb8','#ffffff',3,1.3],['FREDERICO',4104,1,'#d42a2a','#ffd23f',3,1.5],['SUL MANIA',4190,1,'#0f8a3c','#ffd23f'],['DESCONTO',4258,1,'#d42a2a','#ffffff',6.6,3.4,110],['AQUI RENDE MAIS.',4258,1,'#d42a2a','#ffffff',4.2,1.6,110],['FARMÁCIAS SÃO PEDRO',4308,1,'#f4f4f4','#1f3f9a',3,1.2],["MECRONALDS",4348,1,'#d42a2a','#ffc72c',3.6,1.6,40]];
const PROPS4=[["utotem", 504.0, -2005.7, 2.4, "xy"], ["uboard", 824.3, -2037.5, 9, "xy"], ["ccult", 1111.5, -1845.1, 46, "xy"], ["sicr", 1318.0, -1719.6, 16, "xy"], ["ubld", 1365.1, -1760.0, 26, "xy"], ["ubld", 1016.8, -1911.1, 22, "xy"], ["truss", -163.9, -1690.8, 30, "xy"], ["chimney", -32.5, -1627.1, 2.6, "xy"], ["utotem", 687.1, -2096.0, 2.4, "xy"], ["utotem", 1413.1, -1731.5, 2.4, "xy"], ["tree", 48.8, -1473.2, 4.6, "xy"], ["tree", 54.5, -1486.2, 5.8, "xy"], ["tree", 60.0, -1498.9, 5.5, "xy"], ["tree", 65.6, -1511.8, 5.199999999999999, "xy"], ["tree", 63.0, -1528.0, 4.8999999999999995, "xy"], ["tree", 297.3, -1900.4, 4.6, "xy"], ["tree", 308.5, -1907.2, 5.8, "xy"], ["tree", 320.2, -1915.0, 5.5, "xy"], ["tree", 330.3, -1922.3, 5.199999999999999, "xy"], ["tree", 341.1, -1931.2, 4.8999999999999995, "xy"], ["tree", 1098.8, -1936.7, 4.6, "xy"], ["tree", 1106.8, -1925.5, 5.199999999999999, "xy"], ["tree", 1119.5, -1921.4, 5.8, "xy"], ["tree", 1131.7, -1916.7, 4.8999999999999995, "xy"], ["tree", 1138.4, -1904.6, 5.5, "xy"], ["tree", 1219.7, -1833.7, 4.6, "xy"], ["tree", 1227.9, -1827.2, 4.6, "xy"], ["tree", 1240.2, -1828.5, 4.6, "xy"], ["tree", 1248.0, -1821.9, 4.6, "xy"], ["tree", 1255.8, -1815.3, 4.6, "xy"], ["tree", 1263.8, -1808.5, 4.6, "xy"], ["tree", 1271.8, -1801.4, 4.6, "xy"], ["tree", 1284.6, -1801.2, 4.6, "xy"], ["tree", 1291.9, -1793.6, 4.6, "xy"], ["tree", 1299.0, -1785.8, 4.6, "xy"], ["tree", 881.2, -2041.7, 4.6, "xy"], ["tree", 893.7, -2039.9, 5.199999999999999, "xy"], ["tree", 906.1, -2037.9, 5.8, "xy"], ["tree", 915.1, -2027.2, 4.8999999999999995, "xy"], ["tree", 927.5, -2024.5, 5.5, "xy"], ["tree", 939.8, -2021.7, 4.6, "xy"], ["tree", 947.9, -2010.6, 5.199999999999999, "xy"], ["tree", 959.9, -2007.6, 5.8, "xy"], ["tree", 971.8, -2004.6, 4.8999999999999995, "xy"], ["tree", 548.8, -2080.5, 4.6, "xy"], ["tree", 557.5, -2091.2, 4.6, "xy"], ["tree", 556.7, -2104.5, 4.6, "xy"], ["tree", 555.9, -2115.7, 4.6, "xy"], ["tree", 564.3, -2123.4, 4.6, "xy"], ["tree", 565.3, -2131.8, 4.6, "xy"], ["tree", 566.4, -2136.9, 4.6, "xy"], ["tree", 576.0, -2133.7, 4.6, "xy"], ["tree", 585.9, -2138.8, 4.6, "xy"], ["tree", 897.5, -2003.4, 5.3, "xy"], ["tree", 905.4, -1993.1, 5.3, "xy"], ["tree", 917.2, -1990.6, 5.3, "xy"], ["tree", 929.0, -1987.9, 5.3, "xy"], ["tree", 936.6, -1977.0, 5.3, "xy"], ["tree", 948.7, -1973.9, 5.3, "xy"], ["tree", 960.7, -1970.9, 5.3, "xy"], ["tree", 1203.8, -1802.6, 4.6, "xy"], ["tree", 1214.2, -1801.6, 5.3, "xy"], ["tree", 1220.4, -1792.5, 4.6, "xy"], ["tree", 1231.1, -1791.2, 5.3, "xy"], ["tree", 1237.4, -1782.0, 4.6, "xy"], ["tree", 1247.9, -1780.8, 5.3, "xy"], ["tree", 1257.9, -1779.4, 4.6, "xy"], ["tree", 1262.9, -1770.1, 5.3, "xy"], ["tree", 1273.1, -1767.7, 4.6, "xy"], ["tree", 1277.9, -1757.9, 5.3, "xy"], ["tree", -43.7, -1685.3, 4.6, "xy"], ["tree", -54.4, -1686.2, 5.3, "xy"], ["tree", -61.1, -1695.1, 4.6, "xy"], ["tree", -71.8, -1696.0, 5.3, "xy"], ["tree", -78.5, -1705.0, 4.6, "xy"], ["tree", -89.2, -1705.9, 5.3, "xy"],['wtower',4218,44,5],['chimney',4228,50,2.2],['mcm',4336,13,2.4]];
const LM24=[['GALO PNEUS',2788,1],['POSTO VALEIRO',3538,1],['BENITO',3482,1],['UNIVALES',6200,1],['PRAÇA DA PONTE',1660,-1],['CENTRO CULTURAL UNIVALES',6470,1],['SEUCREDITO UNIVALES',6740,1],['PRÉDIO 13 UNIVALES',6840,-1],['ED. LIAL',1700,1]];
const SPEC4=Object.assign({},SPEC1,SPEC2,{'Prédio 1':[13,'#f4f4f2',2,'#1f4fa8'],'Prédio 2':[16,'#f4f4f2',4,'#1f4fa8'],'Prédio 3':[16,'#eeeeec',2,'#1f4fa8'],'Prédio 7':[13,'#f4f4f2',2,'#1f4fa8'],'Prédio 8':[16,'#f2f2f0',4,'#1f4fa8'],'Prédio 9':[19,'#f4f4f2',2,'#1f4fa8'],'Prédio 11':[16,'#c46a3a',2,'#f4f4f2'],'Prédio 12':[19,'#f4f4f2',4,'#c46a3a'],'Prédio 13 - Ginásio das Piscinas':[12,'#c46a3a',3,'#f4f4f2'],'Univales - Prédio 16':[19,'#f4f4f2',4,'#e8762a'],'Univales - Centro Cultural':[18,'#f2f3f4',3,'#a9d0e8'],'Anfiteatro Univales':[10,'#f4f4f2',3,'#1f4fa8'],'Lial 300':[160,'#cfdbe4',2,'#2a4a6a'],'Residencial São Cristóvão':[150,'#eef0f2',2,'#3a3a3a']});
const SV5=[[104, 254, -1, 8, "#a4553a", 26, "#8a2a20", 1], [104, 149, 1, 9, "#5a5f66", 3, "#26292e", 0], [152, 186, 1, 5, "#f08a2a", 0, "#1f4fa8", 0], [188, 234, 1, 30, "#e8e6e0", 2, "#3a3f46", 1], [264, 305, -1, 7, "#2a2a2c", 12, "#1f7a3a", 0], [254, 310, 1, 5, "#3a7ac8", 0, "#f4f4f2", 0], [310, 390, -1, 6, "#b4b4b0", 0, "#7a7a78", 1], [312, 390, 1, 17, "#d9cbb0", 2, "#8a6a3a", 0], [392, 472, -1, 6, "#e8dcc4", 0, "#a4553a", 1], [392, 472, 1, 17, "#f2f2f0", 2, "#7a8088", 1], [474, 550, -1, 10, "#9aa0a6", 2, "#3a3f46", 0], [474, 550, 1, 27, "#8d98a4", 23, "#5a86b0", 1], [708, 784, -1, 15, "#e3d08a", 2, "#8a6a3a", 1], [784, 862, -1, 27, "#8d9196", 2, "#3a3f46", 1], [784, 862, 1, 27, "#ece0c4", 2, "#a08050", 1], [867, 934, 1, 14, "#f0e8ea", 2, "#d0509a", 0], [936, 1012, -1, 14, "#eceef0", 2, "#2a2e34", 0], [936, 984, 1, 30, "#e8ecf0", 41, "#3a6ab0", 1], [984, 1012, 1, 7, "#f0b4c0", 0, "#b04a6a", 1], [1014, 1092, -1, 36, "#d8dcde", 2, "#5a6068", 1], [1014, 1092, 1, 30, "#e4d8c4", 2, "#7a5230", 1], [1270, 1330, 1, 15, "#a4553a", 26, "#1f7a3a", 1], [1335, 1410, 1, 7, "#8a5a34", 12, "#5a3a1c", 1], [1412, 1490, -1, 7, "#efe6d8", 0, "#a4553a", 1], [1412, 1490, 1, 14, "#efe4c8", 2, "#a08050", 1], [1492, 1570, -1, 10, "#a4a8ac", 2, "#3a3f46", 0], [1576, 1640, -1, 7, "#a43a2a", 12, "#1e1e1e", 0], [1578, 1600, 1, 6, "#1e1e20", 29, "#1e1e20", 0], [1602, 1640, 1, 7, "#7a4a2a", 12, "#3a2a1a", 1], [1645, 1720, -1, 7, "#3a7ac8", 29, "#f08a2a", 0], [1725, 1800, 1, 7, "#f4f4f2", 0, "#7a8088", 1], [1805, 1870, -1, 8, "#2c2e32", 29, "#c8202a", 0], [1872, 1915, -1, 4, "#2a5ab8", 0, "#2a5ab8", 1], [2020, 2105, -1, 6, "#f08a2a", 0, "#1f3f9a", 0], [2020, 2110, 1, 8, "#c8cbce", 15, "#e8e8e6", 0], [2110, 2150, -1, 7, "#6a3a24", 12, "#1e1e1e", 0], [2152, 2195, -1, 7, "#f2d05a", 0, "#a4553a", 1], [2200, 2285, -1, 24, "#f2f2f0", 27, "#4a4f55", 0], [2285, 2362, 1, 7, "#e8dcc4", 0, "#8a2a20", 0], [2352, 2432, -1, 7, "#f08a2a", 0, "#f2d020", 0], [2438, 2488, -1, 14, "#a4a8ac", 30, "#8a8f96", 0], [2490, 2536, -1, 7, "#f4f4f2", 3, "#c8202a", 0], [2566, 2756, 1, 7, "#f2ece0", 0, "#a4553a", 1], [2566, 2756, -1, 7, "#eceef0", 3, "#3a3f46", 1], [2758, 2956, 1, 8, "#f4f4f2", 3, "#5a6068", 1], [2758, 2956, -1, 7, "#e6d6b8", 0, "#a4553a", 1], [2958, 3266, 1, 7, "#f4f4f2", 0, "#a4553a", 1], [3574, 3709, -1, 16, "#f0f2f2", 2, "#2f8a6a", 0], [3574, 3624, 1, 14, "#f0843a", 3, "#f4f4f2", 0], [3629, 3704, 1, 14, "#a4a8ac", 2, "#f0843a", 0], [3714, 3789, -1, 40, "#3a3f46", 40, "#2a5ab8", 1], [3794, 3864, 1, 8, "#f4f4f2", 3, "#4a8a5a", 0], [3869, 3954, 1, 27, "#f4f4f2", 2, "#2a5ab8", 0], [3794, 3954, -1, 7, "#efe6d8", 0, "#a4553a", 1], [3959, 4006, -1, 8, "#f4f4f2", 29, "#7a8088", 0], [3959, 4006, 1, 7, "#f4f4f2", 0, "#a4553a", 1], [4056, 4206, -1, 7, "#f4f4f2", 3, "#5a6068", 1], [4056, 4206, 1, 7, "#e6d6b8", 0, "#a4553a", 1], [4208, 4426, -1, 6, "#f0e8d8", 0, "#a4553a", 1], [4208, 4416, 1, 7, "#f4f4f2", 3, "#8a8f96", 1], [4418, 4496, 1, 17, "#8d9196", 2, "#4a4f55", 1], [4656, 4746, -1, 7, "#eceef0", 3, "#3a3f46", 1], [4736, 4816, 1, 7, "#a4553a", 26, "#f0e8d8", 1], [4818, 4896, 1, 8, "#c8a24a", 0, "#8a5a2a", 1], [4898, 4971, 1, 6, "#b03a2a", 12, "#7a2a1a", 1], [4982, 5048, 1, 7, "#f4f4f2", 15, "#1f5fb8", 0], [5050, 5138, 1, 8, "#f4f4f2", 15, "#1f4fa8", 0], [5208, 5278, -1, 8, "#f4f4f2", 29, "#f08a2a", 0], [5280, 5358, -1, 9, "#a4553a", 26, "#f2c230", 0], [5378, 5458, -1, 6, "#f08a3a", 0, "#a4553a", 1], [5488, 5568, 1, 7, "#f4f4f2", 29, "#d02a2a", 0], [5598, 5678, 1, 14, "#4a4f55", 2, "#2a2e34", 1], [5598, 5738, -1, 6, "#e6d6b8", 0, "#a4553a", 1], [5818, 5908, 1, 6, "#f2d05a", 0, "#a4553a", 1], [5928, 6008, -1, 6, "#f0e8d8", 0, "#a4553a", 1], [5998, 6058, 1, 7, "#f2e6c8", 0, "#8a2a20", 0], [6038, 6118, -1, 17, "#eceef0", 2, "#8d9196", 1], [6148, 6238, -1, 8, "#a4a8ac", 15, "#c8202a", 0], [6368, 6448, 1, 5, "#7a5a3a", 12, "#5a3a1c", 1], [6478, 6578, -1, 7, "#3a7ac8", 0, "#f4f4f2", 1]];
const SIGNS5=[["DIAMANTE IMOBILIÁRIA", 114, 1, "#1e2126", "#ffffff", 3.0, 1.25, 22], ["BEURER FERRAMENTAS", 168, 1, "#1f4fa8", "#ffffff", 3.0, 1.25, 22], ["KING'S CASTLE PUB", 282, -1, "#141414", "#5ad07a", 3.0, 1.25, 22], ["MINATO SUSHI SUL", 1582, 1, "#141414", "#ffffff", 3.0, 1.25, 22], ["DR. BICHO VETERINÁRIO 24H", 1680, -1, "#1f5fb8", "#ffffff", 3.0, 1.25, 22], ["VOAUP", 1835, -1, "#141414", "#f2c230", 3.0, 1.25, 22], ["FLORICULTURA PINCEL", 1890, -1, "#2a5ab8", "#ffffff", 3.0, 1.25, 22], ["SUPERGASUL", 2060, -1, "#f07a1a", "#1f3f9a", 3.0, 1.25, 22], ["O PÁTIO STEAKHOUSE", 2132, -1, "#141414", "#f2e6c8", 3.0, 1.25, 22], ["VALE PARQUE HOTEL", 2242, -1, "#2a2e34", "#ffffff", 3.0, 1.25, 22], ["PANORAMA", 2317, 1, "#8a2a20", "#ffffff", 3.0, 1.25, 22], ["PIZZARIA CONDAIS", 2392, -1, "#f2c230", "#b8202a", 3.0, 1.25, 22], ["ROTESMO", 2464, -1, "#4a4f55", "#ffffff", 3.0, 1.25, 22], ["RÁDIO LIVRE", 2512, -1, "#c8202a", "#ffffff", 3.0, 1.25, 22], ["UNIVALES", 3654, -1, "#1f4fa8", "#ffffff", 3.0, 1.25, 22], ["UNIVALES", 3599, 1, "#f0843a", "#ffffff", 3.0, 1.25, 22], ["OLÁ CENTER", 3826, 1, "#f4f4f2", "#2f7a4a", 3.0, 1.25, 22], ["PISCINAS E FERRAGENS", 5013, 1, "#1f5fb8", "#ffffff", 3.0, 1.25, 22], ["INDUGELO", 5093, 1, "#1f4fa8", "#ffffff", 3.0, 1.25, 22], ["BENITO", 5246, -1, "#f08a2a", "#ffffff", 3.0, 1.25, 22], ["VERSALHE MERCADO DE BAIRRO", 5528, 1, "#d02a2a", "#ffffff", 3.0, 1.25, 22], ["PADARIA CHUSTER", 6026, 1, "#8a2a20", "#f2e6c8", 3.0, 1.25, 22], ["MOBÍLIA SUL", 6190, -1, "#c8202a", "#ffffff", 3.0, 1.25, 22]];
const PROPS5=[["caixadagua", 140, -19, 5], ["chimney", 199, -17, 2.4], ["caixadagua", 1710, 30, 6], ["caixadagua", 1722, 38, 6], ["certel", 5198, 17, 10], ["torre", 5023, 22, 5], ["torre", 5228, 34, 6], ["univ5", 3534, -11, 2.6], ["parque5", 2330, 9.5, 7], ["play5", 2518, 13, 7], ["play5", 2546, 16, 7], ["igreja5", 5820, -60, 11], ["boibrasa", 1908, 24, 5], ["placario", 7113, 8.5, 2.6], ["placaam", 7300, 8.5, 3.4], ["placarot", 3476, 8.2, 2.6], ["stop", 3659, 10, 4], ["stop", 4298, -8.5, 4], ["stop", 5423, 8.5, 4], ["redbarn", 7613, -22, 14], ["jcar2", 3421, -6.6, 4.2], ["jcar2", 3433, -6.6, 4.2], ["jcar2", 3445, -6.6, 4.2], ["jcar2", 3457, -6.6, 4.2], ["jcar2", 3469, -6.6, 4.2], ["jcar2", 3481, -6.6, 4.2], ["jcar2", 3493, -6.6, 4.2], ["jcar0", 128, 7.4, 4.2], ["jcar2", 142, -7.4, 4.2], ["jcar1", 156, 7.4, 4.2], ["jcar1", 174, -7.4, 4.2], ["jcar2", 214, -7.4, 4.2], ["jcar0", 230, -7.4, 4.2], ["jcar1", 246, -7.4, 4.2]];
const LM25=[["AV. ACVAT", 164, -1], ["VIADUTO DA BR-386", 1870, 1], ["PARQUE DO IMIGRANTE", 2362, 1], ["AV. ALBERTO MÜLLER", 2576, 1], ["UNIVALES", 3556, -1], ["RUA SABIÁ", 4031, 1], ["AV. ALBERTO PASQUALINI", 4998, 1], ["PONTE DE FERRO", 7088, -1], ["ARROIO DO MEIO", 7338, 1]];
const VEG5=[[555, 698, -1, "t", 7, 3, 3, 0.8], [555, 658, 1, "t", 11, 3, 1, 0.6], [1112, 1170, -1, "p", 11, 3, 2, 0.9], [1180, 1320, -1, "t", 12, 5, 1, 0.6], [1335, 1410, 0, "t", 9, 4, 2, 0.7], [1492, 1570, 1, "t", 7, 3, 2, 0.8], [1710, 1805, -1, "p", 13, 3, 1, 0.9], [1730, 1870, 1, "t", 14, 9, 2, 0.5], [2285, 2476, 1, "t", 6, 5, 4, 0.8], [2362, 2616, 1, "p", 13, 2.5, 1, 0.95], [2476, 2616, 1, "t", 8, 9, 3, 0.7], [2486, 3256, 0, "t", 17, 2.4, 1, 0.75], [2656, 3256, 1, "p", 34, 3, 1, 0.9], [3261, 3556, 1, "t", 5, 3, 4, 0.9], [3261, 3536, -1, "t", 15, 9, 2, 0.6], [3546, 3574, 1, "p", 9, 3, 1, 0.9], [4006, 4056, 1, "p", 12, 3, 1, 1], [4211, 4291, -1, "c", 6, 2.6, 1, 0.95], [4431, 4496, -1, "t", 5, 3, 4, 0.9], [4576, 4651, -1, "t", 5, 3, 4, 0.9], [4751, 4816, -1, "t", 5, 3, 4, 0.9], [4946, 4976, 1, "p", 12, 3, 1, 1], [5058, 5198, -1, "t", 8, 3, 2, 0.8], [5148, 5238, 1, "t", 9, 12, 2, 0.7], [5678, 5818, 0, "t", 7, 4, 3, 0.75], [5828, 5918, 1, "p", 18, 3, 1, 0.9], [6038, 6478, 0, "t", 26, 5, 1, 0.6], [6458, 6628, 1, "m", 2.4, 2.5, 5, 1], [6628, 6838, -1, "m", 2.4, 2.5, 5, 1], [6638, 6818, 1, "t", 28, 12, 2, 0.6], [6838, 6968, 1, "m", 2.4, 2.5, 5, 1], [6848, 6978, -1, "t", 30, 14, 2, 0.6], [6968, 7088, -1, "m", 2.4, 2.5, 4, 1], [7078, 7150, 0, "t", 5, 2.5, 5, 0.95], [7268, 7508, 0, "t", 5.5, 2.6, 5, 0.92], [7478, 7694, -1, "e", 12, 4, 2, 0.9], [7518, 7936, 1, "t", 12, 8, 2, 0.7], [7694, 7986, -1, "t", 9, 4, 2, 0.8]];
const SPEC5=Object.assign({},SPEC1,SPEC2,SPEC4);
// circuito 5 (pedido de Jader, 22 dez): aberto, só largada e chegada, da Av. ACVAT até o outro lado da Ponte de Ferro
const CIRC5={n:'CIRCUITO DA PONTE DE FERRO',sub:'ACVAT · Imigrante · Univales · Sabiá · Ponte de Ferro',file:'data5.json',km:'7,6 km · só largada e chegada · sobe e desce',laps:1,p2p:1,vmul:[1.7,1.65,1.65],sk:2.4,dmax:1.2,draft:1,svd:45,wx:1,party:1,vary:[[0,9000,VPQ,VPQT,.3]],
 hump:[[1908, 1932, 2008, 2034, 7], [7136, 7162, 7244, 7274, 11]],humpN:['VIADUTO DA BR-386','PONTE DE FERRO'],iron:[7160, 7248],wood:[[7160, 7248]],br:1,cobble:[[44,270]],veg:VEG5,sz:104,boxs:[718, 1410, 2190, 2956, 3556, 4346, 5238, 6138, 6888],res:2,tex:140,hill:0,fans:.25,hw2:1,stu:[[3536,3914]],crowd:[[79,174],[2302,2362],[7649,7714]],SV:SV5,SPEC:SPEC5,SIGNS:SIGNS5,LM2:LM25,PROPS:PROPS5};
//<C6
const FX6=[{"s0": 2564.0, "s1": 2588.0, "sd": -1, "h": 6.6, "c": "#f6f6f8", "j": "x", "x": "brincasa", "g": "v", "d": 12.2},
{"s0": 2589.0, "s1": 2602.0, "sd": -1, "h": 4.8, "c": "#d83a86", "j": "j", "S": [["CAOBÁ", "#d83a86", "#ffffff", 0.1, 0.9, 3.3, 4.6]], "d": 11.0},
{"s0": 2618.0, "s1": 2637.0, "sd": -1, "h": 7.6, "c": "#e8e4e0", "n": 1, "j": "j", "S": [["AMORA MASCAVO", "#c8263a", "#ffffff", 0.05, 0.95, 3.2, 4.3]], "x": "mural", "d": 9},
{"s0": 2638.0, "s1": 2647.0, "sd": -1, "h": 8.4, "c": "#f4f2f0", "j": "x", "S": [["Júlia", "#f4f2f0", "#3a3a3a", 0.08, 0.92, 5.6, 7.8], ["PONCHO", "#f4f2f0", "#6a6a6a", 0.25, 0.75, 4.6, 5.6]], "it": 1, "d": 9},
{"s0": 2647.0, "s1": 2674.0, "sd": -1, "h": 7.4, "c": "#4a4e54", "n": 1, "j": "r", "S": [["ATACADO E VAREJO", "#2c2f34", "#f0e4d0", 0.05, 0.45, 3.3, 4.2]], "a": "#2c2f34", "d": 11.7},
{"s0": 2684.0, "s1": 2708.0, "sd": -1, "h": 5.6, "c": "#26292d", "j": "x", "x": "runmore", "g": "v", "d": 12.3},
{"s0": 2710.0, "s1": 2721.0, "sd": -1, "h": 15, "c": "#d8ccb4", "n": 4, "j": "b", "a": "#8a7a62", "d": 12},
{"s0": 2722.0, "s1": 2740.0, "sd": -1, "h": 5.6, "c": "#dcd9d2", "j": "j", "S": [["VESTE TRI", "#dcd9d2", "#3a3a3a", 0.3, 0.7, 4.1, 5.2]], "a": "#b8a88c", "d": 11.2},
{"s0": 2741.0, "s1": 2748.0, "sd": -1, "h": 5.2, "c": "#f6f6f4", "j": "j", "S": [["ARISCO", "#f6f6f4", "#1c1c1c", 0.12, 0.88, 3.7, 4.7]], "d": 9},
{"s0": 2749.0, "s1": 2755.0, "sd": -1, "h": 4.8, "c": "#2c2e33", "j": "j", "S": [["Dona Diva's", "#2c2e33", "#f0e4d0", 0.06, 0.94, 3.4, 4.5]], "d": 9},
{"s0": 2756.0, "s1": 2770.0, "sd": -1, "h": 16, "c": "#d8a860", "n": 4, "j": "b", "a": "#a87838", "S": [["MARASCO", "#d0202a", "#ffffff", 0.03, 0.97, 3.1, 4.5]], "x": "marasca", "d": 9},
{"s0": 2771.0, "s1": 2793.0, "sd": -1, "h": 13.6, "c": "#d8cfc0", "n": 3, "j": "b", "a": "#b0a490", "S": [["MK MÓVEIS", "#3a1f1c", "#f0d8b0", 0.35, 0.97, 3, 4.1]], "d": 9},
{"s0": 2795.0, "s1": 2804.0, "sd": -1, "h": 10, "c": "#c8b094", "n": 2, "j": "j", "d": 24},
{"s0": 2814.0, "s1": 2838.0, "sd": -1, "h": 9.2, "c": "#f7f7f7", "j": "x", "k": "z", "S": [["NAPOLITANO", "#8d8f94", "#ffffff", 0.06, 0.62, 3.4, 4.9]], "x": "schutz", "d": 12.0},
{"s0": 2838.0, "s1": 2851.0, "sd": -1, "h": 8, "c": "#5a5e64", "j": "x", "k": "z", "S": [["KIKA SULZBACH", "#2f3338", "#ffffff", 0.06, 0.94, 3.2, 4.3]], "d": 12.9},
{"s0": 2853.0, "s1": 2871.0, "sd": -1, "h": 6.6, "c": "#c8c4bc", "n": 1, "j": "v", "a": "#7a4a2c", "d": 25, "x": "pilares"},
{"s0": 2872.0, "s1": 2876.0, "sd": -1, "h": 8, "c": "#d0202a", "j": "x", "g": "x", "dep": 1, "d": 12, "S": [["RIUNDAI", "#d0202a", "#ffffff", 0.05, 0.95, 5.2, 6.6]], "x": "hyundai"},
{"s0": 2898.0, "s1": 2917.0, "sd": -1, "h": 8, "c": "#eef0f2", "n": 1, "j": "x", "g": "x", "d": 28},
{"s0": 2918.0, "s1": 2935.0, "sd": -1, "h": 6.4, "c": "#f4f4f4", "j": "x", "g": "x", "d": 18, "S": [["superimec.com.br", "#f4f4f4", "#e8622a", 0.05, 0.95, 3.6, 5.2]]},
{"s0": 2936.0, "s1": 2950.0, "sd": -1, "h": 9, "c": "#d8622e", "j": "x", "g": "v", "x": "imec", "d": 12.5},
{"s0": 2930.0, "s1": 2962.0, "sd": -1, "h": 26, "c": "#f4f5f7", "n": 7, "j": "r", "a": "#4a5058", "d": 32, "dep": 14, "x": "faixas"},
{"s0": 2964.0, "s1": 2989.0, "sd": -1, "h": 18, "c": "#7ab0dc", "n": 4, "j": "v", "a": "#1f6fc0", "g": "p", "S": [["COFRE", "#1f5fb0", "#ffffff", 0.55, 0.95, 3.4, 4.7]], "x": "caixa", "d": 9},
{"s0": 2993.0, "s1": 3010.0, "sd": -1, "h": 4.6, "c": "#eef0f0", "j": "j", "S": [["OPÇÃO VEÍCULOS", "#f4f4ee", "#1c1c1c", 0.03, 0.97, 3.1, 4.4]], "d": 16, "x": "seta"},
{"s0": 3024.0, "s1": 3034.0, "sd": -1, "h": 14.5, "c": "#d4d2cc", "n": 3, "j": "b", "a": "#4a3a30", "S": [["VALE", "#8a3a1c", "#ffd890", 0.04, 0.4, 3, 4.5], ["ENTREGAS", "#8a3a1c", "#ffd890", 0.4, 0.96, 3, 4.5]], "d": 9},
{"s0": 3034.5, "s1": 3046.0, "sd": -1, "h": 14.5, "c": "#f2f1ec", "n": 3, "j": "b", "a": "#c8c4b8", "g": "x", "d": 9},
{"s0": 3046.5, "s1": 3052.0, "sd": -1, "h": 7.5, "c": "#f0efea", "n": 1, "j": "j", "g": "g", "d": 9},
{"s0": 3052.5, "s1": 3065.0, "sd": -1, "h": 6, "c": "#eef4f0", "j": "x", "S": [["REATIVA", "#1f8a5a", "#ffffff", 0.12, 0.92, 3.5, 5.4]], "x": "ativa", "gc": "#3aa85a", "d": 9},
{"s0": 3067.0, "s1": 3077.0, "sd": -1, "h": 6.4, "c": "#eeeae2", "j": "j", "k": "c", "r": "#b0563a", "d": 17},
{"s0": 3091.0, "s1": 3102.0, "sd": -1, "h": 8, "c": "#f2ece2", "n": 1, "j": "j", "S": [["ESTRELA", "#4a2a7a", "#ffffff", 0.03, 0.6, 3, 4.5], ["", "#e8702a", "#ffffff", 0.6, 0.97, 3, 4.5]], "d": 9},
{"s0": 3104.0, "s1": 3126.0, "sd": -1, "h": 22, "c": "#8fb0c8", "n": 6, "j": "v", "a": "#9aa4ac", "d": 26, "dep": 14},
{"s0": 3118.0, "s1": 3127.0, "sd": -1, "h": 4.4, "c": "#c0222c", "j": "j", "S": [["BOCA MULTIMARCAS", "#c0222c", "#ffffff", 0.04, 0.96, 3, 4.2]], "d": 14},
{"s0": 3128.0, "s1": 3137.0, "sd": -1, "h": 7.8, "c": "#f6f6f6", "n": 1, "j": "x", "g": "v", "x": "cobogo", "d": 12.6},
{"s0": 3137.5, "s1": 3153.0, "sd": -1, "h": 8.2, "c": "#2a7ac8", "n": 1, "j": "j", "S": [["ANTARIS", "#dfe6ec", "#1f4fa8", 0.12, 0.95, 3.2, 4.8]], "x": "antares", "d": 12.6},
{"s0": 3154.0, "s1": 3163.0, "sd": -1, "h": 4.6, "c": "#2c2e32", "j": "j", "S": [["SEGUE VEÍCULOS", "#2c2e32", "#f08a2a", 0.04, 0.96, 3.2, 4.4]], "d": 14},
{"s0": 3164.0, "s1": 3181.0, "sd": -1, "h": 7.6, "c": "#1f9a4a", "j": "x", "x": "quero", "g": "v", "d": 9},
{"s0": 3182.0, "s1": 3199.0, "sd": -1, "h": 9.4, "c": "#a8adb2", "n": 1, "j": "r", "S": [["FÉ VIVA", "#1f3f8a", "#ffffff", 0.08, 0.92, 3.4, 5]], "a": "#8a9098", "d": 9},
{"s0": 3201.0, "s1": 3231.0, "sd": -1, "h": 2.2, "c": "#7a6e62", "j": "x", "k": "m", "x": "pedra", "d": 9},
{"s0": 3242.0, "s1": 3256.0, "sd": -1, "h": 7, "c": "#b8643c", "n": 1, "j": "j", "g": "x", "a": "#8a4426", "x": "tijolo", "d": 9},
{"s0": 3257.0, "s1": 3270.0, "sd": -1, "h": 7.6, "c": "#33363b", "n": 1, "j": "x", "S": [["FLOU", "#33363b", "#ffffff", 0.1, 0.5, 5.2, 7], ["AUTOMOTIVO", "#33363b", "#d83a2a", 0.5, 0.95, 5.4, 6.6]], "g": "d", "d": 9},
{"s0": 3271.0, "s1": 3285.0, "sd": -1, "h": 8, "c": "#f2f0ee", "n": 1, "j": "j", "S": [["DELIVERY", "#f2f0ee", "#c8302a", 0.1, 0.9, 3.2, 4.4]], "d": 9},
{"s0": 3306.0, "s1": 3318.0, "sd": -1, "h": 6.2, "c": "#f4f4f4", "j": "x", "S": [["FEK CHURCH", "#1c1c1e", "#ffffff", 0.12, 0.88, 3.9, 5.4]], "g": "d", "d": 12.6},
{"s0": 3320.0, "s1": 3335.0, "sd": -1, "h": 5.6, "c": "#e6e6e4", "j": "x", "k": "g", "d": 16, "S": [["UNIASSUL", "#26282c", "#ffd23f", 0.3, 0.7, 3, 4.1]]},
{"s0": 3339.0, "s1": 3365.0, "sd": -1, "h": 5.8, "c": "#1f8a5a", "j": "x", "k": "p", "tc": "#ffffff", "S": [["XARRUA", "#d0202a", "#ffffff", 0.72, 0.98, 4.5, 5.7]], "d": 11},
{"s0": 3371.0, "s1": 3391.0, "sd": -1, "h": 31, "c": "#f4f3f0", "n": 9, "j": "b", "a": "#a8b0b8", "S": [["PERFEITA VETERINÁRIA", "#5a2a2a", "#ffffff", 0.05, 0.95, 3, 4.3]], "dep": 16, "d": 9},
{"s0": 3400.0, "s1": 3420.0, "sd": -1, "h": 30, "c": "#f2f2f0", "n": 9, "j": "j", "d": 36, "dep": 14},
{"s0": 3424.0, "s1": 3444.0, "sd": -1, "h": 4.2, "c": "#f4f6f6", "j": "x", "k": "p", "tc": "#d8dce0", "S": [["LÍBANO AUTOMÓVEIS", "#1f3f7a", "#ffffff", 0.2, 0.8, 3.2, 4.1]], "d": 17},
{"s0": 3458.0, "s1": 3477.0, "sd": -1, "h": 17, "c": "#f6f6f6", "n": 4, "j": "j", "g": "d", "S": [["SENSUPEG", "#1f5fa8", "#ffffff", 0.55, 0.95, 3.4, 4.6]], "d": 12},
{"s0": 3478.0, "s1": 3501.0, "sd": -1, "h": 4.8, "c": "#8a5a40", "j": "x", "S": [["CHURRASCARIA RÓTULA", "#c81e1e", "#ffd23f", 0.03, 0.97, 3.2, 4.7]], "a": "#a83020", "d": 9},
{"s0": 3516.0, "s1": 3543.0, "sd": -1, "h": 14, "c": "#f4f3ef", "n": 3, "j": "j", "S": [["AZ PNEUS", "#f2b428", "#1c1c1c", 0.03, 0.45, 3, 4.5], ["DUNLOPE", "#f2b428", "#1c1c1c", 0.5, 0.97, 3, 4.5]], "d": 9},
{"s0": 3545.0, "s1": 3559.0, "sd": -1, "h": 5.4, "c": "#e8b0c4", "j": "x", "S": [["KOMAT", "#f4f4f4", "#1f8a3a", 0.08, 0.92, 3.5, 5.2]], "a": "#c02a3a", "d": 11},
{"s0": 3560.5, "s1": 3598.0, "sd": -1, "h": 9.6, "c": "#f6f6f4", "n": 1, "j": "x", "x": "apolo", "g": "v", "d": 9},
{"s0": 3610.0, "s1": 3648.0, "sd": -1, "h": 9.6, "c": "#f6f6f4", "n": 1, "j": "x", "x": "apolo2", "g": "g", "d": 9},
{"s0": 3649.0, "s1": 3658.0, "sd": -1, "h": 5.6, "c": "#3a62a8", "j": "j", "S": [["VOZ", "#3a62a8", "#ffffff", 0.25, 0.75, 3.4, 5]], "d": 9},
{"s0": 3658.5, "s1": 3671.0, "sd": -1, "h": 7.4, "c": "#c8b490", "n": 1, "j": "j", "S": [["", "#1f3f7a", "#ffffff", 0.05, 0.95, 3.1, 4.3]], "d": 9},
{"s0": 3675.0, "s1": 3706.0, "sd": -1, "h": 8.2, "c": "#2a4a8a", "j": "x", "x": "quinta", "g": "v", "d": 9},
{"s0": 3709.0, "s1": 3724.0, "sd": -1, "h": 5.6, "c": "#ead8c0", "j": "j", "k": "c", "r": "#b0563a", "d": 14},
{"s0": 3726.0, "s1": 3743.0, "sd": -1, "h": 12.4, "c": "#e2e2e0", "n": 3, "j": "b", "a": "#a8adb0", "S": [["EMPÓRIO LENTES", "#1c1c1e", "#ffffff", 0.3, 0.95, 3, 4.3]], "d": 9},
{"s0": 3758.0, "s1": 3779.0, "sd": -1, "h": 15, "c": "#8d949a", "n": 4, "j": "v", "a": "#6a7076", "S": [["SOLUCIONA", "#f2f2f2", "#2a3a5a", 0.08, 0.7, 3.2, 4.9]], "x": "resolve", "d": 9},
{"s0": 3831.0, "s1": 3851.0, "sd": -1, "h": 10.6, "c": "#c4c6ca", "n": 2, "j": "j", "S": [["MERCADO PIOVESANO", "#5a2228", "#f0dcc0", 0.04, 0.96, 3, 4.5]], "a": "#6a6e74", "d": 9},
{"s0": 3858.0, "s1": 3871.0, "sd": -1, "h": 5.4, "c": "#c8dce4", "j": "j", "k": "c", "r": "#8a8f94", "d": 15},
{"s0": 3873.0, "s1": 3885.0, "sd": -1, "h": 7.4, "c": "#7fb4c8", "n": 1, "j": "j", "k": "c", "r": "#c8c8c4", "d": 14},
{"s0": 3887.0, "s1": 3904.0, "sd": -1, "h": 14.5, "c": "#c8b49a", "n": 4, "j": "b", "a": "#8a6a4c", "d": 9},
{"s0": 3906.0, "s1": 3919.0, "sd": -1, "h": 6.4, "c": "#e8c832", "j": "x", "g": "v", "S": [["VIDA", "#f4f4f4", "#c8263a", 0.45, 0.95, 3.4, 5.2]], "d": 15},
{"s0": 3921.0, "s1": 3939.0, "sd": -1, "h": 15, "c": "#f2ead8", "n": 4, "j": "b", "a": "#26221e", "k": "t", "r": "#5a3a2a", "x": "arcos", "d": 9},
{"s0": 3945.0, "s1": 3962.0, "sd": -1, "h": 5.4, "c": "#eae4da", "j": "j", "k": "c", "r": "#7a4a3a", "d": 13},
{"s0": 3963.0, "s1": 3980.0, "sd": -1, "h": 7.4, "c": "#d8b8a0", "n": 1, "j": "j", "k": "c", "r": "#6a4030", "d": 15},
{"s0": 3990.0, "s1": 4004.0, "sd": -1, "h": 5.2, "c": "#e8dcc8", "j": "j", "k": "c", "r": "#b0563a", "d": 17},
{"s0": 4006.0, "s1": 4020.0, "sd": -1, "h": 5.4, "c": "#d8c8b0", "j": "j", "k": "c", "r": "#b0563a", "d": 17},
{"s0": 4030.0, "s1": 4044.0, "sd": -1, "h": 5.8, "c": "#e4dcc8", "j": "j", "k": "c", "r": "#8a5a44", "d": 16},
{"s0": 4046.0, "s1": 4060.0, "sd": -1, "h": 7.6, "c": "#8a4a38", "n": 1, "j": "j", "k": "c", "r": "#5a3a34", "d": 17},
{"s0": 4071.0, "s1": 4097.0, "sd": -1, "h": 11, "c": "#eceef0", "n": 2, "j": "j", "a": "#b0b8c0", "d": 13},
{"s0": 4122.0, "s1": 4138.0, "sd": -1, "h": 5.4, "c": "#e8dcc4", "j": "j", "k": "c", "r": "#d8583a", "d": 15},
{"s0": 4144.0, "s1": 4162.0, "sd": -1, "h": 24, "c": "#4a5058", "n": 6, "j": "j", "d": 48, "dep": 14},
{"s0": 4163.0, "s1": 4198.0, "sd": -1, "h": 2.3, "c": "#c4c8cc", "j": "x", "k": "m", "d": 9},
{"s0": 4210.0, "s1": 4228.0, "sd": -1, "h": 14, "c": "#e6ddd0", "n": 4, "j": "b", "a": "#9a8a78", "d": 16},
{"s0": 4230.0, "s1": 4244.0, "sd": -1, "h": 15.5, "c": "#cfcac4", "n": 4, "j": "b", "a": "#4a4e58", "k": "t", "r": "#8a8684", "d": 13},
{"s0": 4246.0, "s1": 4259.0, "sd": -1, "h": 15.5, "c": "#cfcac4", "n": 4, "j": "b", "a": "#4a4e58", "k": "t", "r": "#8a8684", "d": 13},
{"s0": 4262.0, "s1": 4299.0, "sd": -1, "h": 14.5, "c": "#c4683e", "n": 4, "j": "b", "a": "#7a4350", "S": [["ED. PARQUE VERDE", "#4a2a22", "#f0dcc0", 0.3, 0.7, 2.9, 3.6]], "g": "g", "x": "tijolo", "d": 9},
{"s0": 4348.0, "s1": 4370.0, "sd": -1, "h": 6.4, "c": "#ece8de", "j": "j", "g": "g", "d": 17},
{"s0": 4372.0, "s1": 4387.0, "sd": -1, "h": 5.6, "c": "#e8d4c0", "j": "j", "k": "c", "r": "#c84a34", "d": 16},
{"s0": 4391.0, "s1": 4420.0, "sd": -1, "h": 6.6, "c": "#f0e6d0", "j": "j", "k": "c", "r": "#c8443a", "d": 17},
{"s0": 4425.0, "s1": 4441.0, "sd": -1, "h": 14.5, "c": "#e6d8ae", "n": 4, "j": "b", "a": "#c05048", "g": "g", "d": 9},
{"s0": 4443.0, "s1": 4458.0, "sd": -1, "h": 8, "c": "#e8e6e0", "n": 1, "j": "x", "g": "d", "a": "#a8acb0", "d": 9},
{"s0": 4459.0, "s1": 4474.0, "sd": -1, "h": 9, "c": "#eceef0", "n": 1, "j": "x", "x": "fbnet", "g": "v", "d": 9},
{"s0": 4489.0, "s1": 4499.0, "sd": -1, "h": 8.4, "c": "#e8dcc0", "n": 1, "j": "b", "a": "#3a8a6a", "d": 9},
{"s0": 4499.5, "s1": 4510.0, "sd": -1, "h": 8.4, "c": "#e0c8a8", "n": 1, "j": "b", "a": "#b85a48", "d": 9},
{"s0": 4513.0, "s1": 4532.0, "sd": -1, "h": 7.2, "c": "#cfe4d4", "n": 1, "j": "j", "k": "c", "r": "#e4e8e4", "d": 11},
{"s0": 4560.0, "s1": 4562.5, "sd": -1, "h": 5, "c": "#c81e2a", "j": "x", "g": "x", "dep": 0.6, "d": 10, "S": [["SAMU", "#c81e2a", "#ffffff", 0.05, 0.95, 3.8, 4.8], ["192", "#f4f4f4", "#c81e2a", 0.05, 0.95, 2.6, 3.7]]},
{"s0": 4548.0, "s1": 4558.0, "sd": -1, "h": 5.4, "c": "#e8d8c0", "j": "j", "k": "c", "r": "#b0563a", "d": 26},
{"s0": 4564.0, "s1": 4588.0, "sd": -1, "h": 5.4, "c": "#c86a4a", "j": "j", "k": "c", "r": "#8a3a2a", "d": 22},
{"s0": 4612.0, "s1": 4631.0, "sd": -1, "h": 8.4, "c": "#f6f6f6", "n": 1, "j": "b", "a": "#c8ccd0", "d": 9},
{"s0": 4674.0, "s1": 4696.0, "sd": -1, "h": 2.4, "c": "#b8bec2", "j": "x", "k": "m", "d": 9},
{"s0": 4680.0, "s1": 4698.0, "sd": -1, "h": 5.4, "c": "#e8e0d0", "j": "j", "k": "c", "r": "#b8644a", "d": 20},
{"s0": 4706.0, "s1": 4724.0, "sd": -1, "h": 5.4, "c": "#f4f4f2", "j": "x", "g": "d", "d": 16},
{"s0": 4744.0, "s1": 4758.0, "sd": -1, "h": 5.8, "c": "#c8583a", "j": "j", "k": "c", "r": "#9a3a28", "d": 14},
{"s0": 4760.0, "s1": 4778.0, "sd": -1, "h": 8, "c": "#f6f4ee", "n": 1, "j": "b", "a": "#b84a30", "d": 12},
{"s0": 4778.5, "s1": 4797.0, "sd": -1, "h": 8, "c": "#f6f4ee", "n": 1, "j": "b", "a": "#b84a30", "d": 12},
{"s0": 4805.0, "s1": 4822.0, "sd": -1, "h": 6, "c": "#f0eadc", "j": "j", "k": "c", "r": "#a8503a", "d": 14},
{"s0": 4828.0, "s1": 4844.0, "sd": -1, "h": 6, "c": "#233a80", "j": "x", "S": [["GARÇA", "#233a80", "#ffffff", 0.05, 0.6, 3.4, 5.4], ["MOTOS", "#f4f4f4", "#233a80", 0.62, 0.96, 3.7, 5]], "g": "d", "d": 9},
{"s0": 4846.0, "s1": 4880.0, "sd": -1, "h": 3, "c": "#f4f4f2", "j": "x", "k": "m", "d": 9},
{"s0": 4887.0, "s1": 4912.0, "sd": -1, "h": 8.4, "c": "#f4f6f8", "j": "x", "x": "clube", "g": "p", "d": 15},
{"s0": 4915.0, "s1": 4930.0, "sd": -1, "h": 7.4, "c": "#c8b090", "j": "x", "k": "t", "r": "#a0583c", "g": "p", "d": 11},
{"s0": 4933.0, "s1": 4961.0, "sd": -1, "h": 4, "c": "#f2f2f0", "j": "x", "k": "m", "d": 9},
{"s0": 4954.0, "s1": 4987.0, "sd": -1, "h": 10.5, "c": "#a8b0b8", "n": 1, "j": "x", "g": "x", "d": 17, "x": "chapa"},
{"s0": 5002.0, "s1": 5017.0, "sd": -1, "h": 8, "c": "#d8e0b8", "n": 1, "j": "b", "a": "#8a9a68", "k": "t", "r": "#a06048", "d": 13},
{"s0": 5019.0, "s1": 5029.0, "sd": -1, "h": 7.4, "c": "#e8dcc8", "n": 1, "j": "j", "k": "c", "r": "#b0563a", "d": 14},
{"s0": 5031.0, "s1": 5053.0, "sd": -1, "h": 8.4, "c": "#9a8478", "n": 1, "j": "b", "a": "#3a3634", "S": [["COMANDA", "#1c1c1e", "#ffffff", 0.05, 0.5, 3, 4.3], ["FINATTA", "#1c1c1e", "#ffffff", 0.5, 0.95, 3, 4.3]], "d": 12},
{"s0": 5108.0, "s1": 5129.0, "sd": -1, "h": 4.8, "c": "#d8b090", "j": "j", "k": "c", "r": "#8a4a38", "d": 15},
{"s0": 5154.0, "s1": 5170.0, "sd": -1, "h": 5.4, "c": "#c4c8cc", "j": "x", "d": 24, "S": [["", "#1f5fa8", "#ffffff", 0.1, 0.6, 3.4, 4.8]], "g": "d"},
{"s0": 5180.0, "s1": 5187.0, "sd": -1, "h": 4.8, "c": "#eeeeea", "j": "x", "g": "d", "d": 13},
{"s0": 5189.0, "s1": 5203.0, "sd": -1, "h": 8.4, "c": "#3ab0b0", "n": 1, "j": "v", "a": "#e8e8e4", "d": 22},
{"s0": 5206.0, "s1": 5220.0, "sd": -1, "h": 5, "c": "#4a90c0", "j": "j", "k": "c", "r": "#a8a8a0", "d": 24},
{"s0": 5230.0, "s1": 5245.0, "sd": -1, "h": 14, "c": "#cfcac0", "n": 4, "j": "j", "g": "p", "d": 17},
{"s0": 5284.0, "s1": 5298.0, "sd": -1, "h": 5.2, "c": "#e4d0b0", "j": "j", "k": "c", "r": "#b0563a", "d": 20},
{"s0": 5318.0, "s1": 5340.0, "sd": -1, "h": 5.4, "c": "#d8b898", "j": "j", "k": "c", "r": "#a85a44", "d": 17},
{"s0": 5344.0, "s1": 5357.0, "sd": -1, "h": 5.6, "c": "#e0a070", "j": "j", "k": "c", "r": "#7a4030", "d": 15},
{"s0": 5359.0, "s1": 5367.0, "sd": -1, "h": 4.6, "c": "#2f9a6a", "j": "j", "S": [["", "#d83a5a", "#ffffff", 0.05, 0.95, 3.1, 4.4]], "d": 12},
{"s0": 5368.0, "s1": 5387.0, "sd": -1, "h": 6, "c": "#1c1d20", "j": "v", "S": [["Neurí Veículos", "#141518", "#ffffff", 0.03, 0.97, 4.3, 5.8]], "g": "v", "d": 11},
{"s0": 5389.0, "s1": 5403.0, "sd": -1, "h": 8.6, "c": "#eee6d8", "n": 1, "j": "b", "a": "#9a4a34", "k": "t", "r": "#9a5038", "d": 13},
{"s0": 5414.0, "s1": 5424.0, "sd": -1, "h": 5.2, "c": "#a8c4a0", "j": "j", "k": "c", "r": "#8aa08a", "d": 12},
{"s0": 5426.0, "s1": 5446.0, "sd": -1, "h": 5.2, "c": "#e8c8a0", "j": "j", "k": "c", "r": "#8a5040", "d": 17},
{"s0": 5450.0, "s1": 5464.0, "sd": -1, "h": 7.8, "c": "#f2f3f4", "j": "x", "S": [["JACKSON GARAGEM", "#1c1d20", "#ffffff", 0.1, 0.9, 4.6, 6.6]], "g": "d", "x": "chapa", "d": 11},
{"s0": 5466.0, "s1": 5482.0, "sd": -1, "h": 4, "c": "#c8a880", "j": "j", "k": "c", "r": "#5a4236", "d": 11},
{"s0": 5512.0, "s1": 5538.0, "sd": -1, "h": 7, "c": "#f2c81e", "j": "x", "k": "p", "tc": "#f2c81e", "S": [["XARRUA", "#f2c81e", "#d0202a", 0.45, 0.95, 5.5, 6.9]], "x": "charrua", "d": 14, "dep": 14},
{"s0": 5540.0, "s1": 5559.0, "sd": -1, "h": 6.6, "c": "#1f9aa8", "j": "x", "S": [["conveniência", "#1f9aa8", "#ffffff", 0.05, 0.7, 4.4, 6]], "a": "#f07a2a", "gc": "#f07a2a", "d": 20},
{"s0": 5538.6, "s1": 5541.0, "sd": -1, "h": 8.4, "c": "#f2c81e", "j": "x", "g": "x", "dep": 0.6, "d": 10.5, "x": "totchar"},
{"s0": 5636.0, "s1": 5652.0, "sd": -1, "h": 4.6, "c": "#c4c4bc", "j": "j", "k": "c", "r": "#8a7a70", "d": 14},
{"s0": 5656.0, "s1": 5670.0, "sd": -1, "h": 5, "c": "#eccf7a", "j": "j", "k": "c", "r": "#a86a4c", "d": 13},
{"s0": 5672.0, "s1": 5688.0, "sd": -1, "h": 6.8, "c": "#d8dcde", "j": "x", "k": "g", "g": "x", "d": 15, "x": "portao"},
{"s0": 5690.0, "s1": 5710.0, "sd": -1, "h": 7.8, "c": "#e8562a", "j": "v", "S": [["SÓ ALUMÍNIOS", "#e8e8e8", "#c8202a", 0.05, 0.6, 5.8, 7.2]], "g": "v", "d": 16},
{"s0": 5712.0, "s1": 5727.0, "sd": -1, "h": 5, "c": "#c8c4b8", "j": "x", "S": [["AGROPECUÁRIA MILA", "#8a1f24", "#ffffff", 0.03, 0.97, 3.2, 4.6]], "d": 15},
{"s0": 5732.0, "s1": 5775.0, "sd": -1, "h": 7.8, "c": "#26292e", "n": 1, "j": "v", "a": "#26292e", "g": "v", "S": [["BRIGADA MILITAR", "#f4f4f4", "#1c1c1e", 0.02, 0.42, 6.2, 7.7], ["COMANDO REGIONAL DO VALE DO TAQUARI", "#f4f4f4", "#1c1c1e", 0.58, 0.98, 6.2, 7.7]], "x": "brigada", "d": 19},
{"s0": 5792.0, "s1": 5808.0, "sd": -1, "h": 7, "c": "#b8683e", "j": "j", "k": "c", "r": "#2a6ac0", "d": 14},
{"s0": 5818.0, "s1": 5846.0, "sd": -1, "h": 5, "c": "#e4e8ea", "j": "x", "k": "p", "tc": "#c8d0d6", "d": 20},
{"s0": 5847.0, "s1": 5851.0, "sd": -1, "h": 1.8, "c": "#ffffff", "j": "x", "g": "x", "dep": 0.4, "d": 10, "S": [["PortoSeco", "#ffffff", "#17191c", 0.04, 0.96, 0.3, 1.6]]},
{"s0": 5853.0, "s1": 5881.0, "sd": -1, "h": 3, "c": "#f0f0ee", "j": "x", "k": "m", "S": [["PORTOSEGUE", "#1f6fb8", "#ffffff", 0.2, 0.6, 0.5, 2.5], ["", "#1c1c1e", "#e83a2a", 0.64, 0.94, 0.5, 2.5]], "d": 13},
{"s0": 5890.0, "s1": 5912.0, "sd": -1, "h": 8.4, "c": "#ecdcb8", "n": 1, "j": "j", "k": "c", "r": "#a8604a", "d": 15},
{"s0": 5914.0, "s1": 5931.0, "sd": -1, "h": 5.4, "c": "#eceae4", "j": "x", "g": "d", "d": 22},
{"s0": 5936.0, "s1": 5953.0, "sd": -1, "h": 6, "c": "#1e2126", "j": "x", "S": [["", "#1e2126", "#ffffff", 0.2, 0.9, 3.2, 4.8]], "d": 14},
{"s0": 5972.0, "s1": 6044.0, "sd": -1, "h": 3.2, "c": "#a8b0ba", "j": "x", "k": "m", "d": 16},
{"s0": 6180.0, "s1": 6208.0, "sd": -1, "h": 6, "c": "#eceae6", "n": 1, "j": "r", "a": "#8a7a70", "k": "t", "r": "#5a4a44", "d": 38},
{"s0": 6261.0, "s1": 6285.0, "sd": -1, "h": 8.6, "c": "#f0dfb8", "n": 1, "j": "b", "a": "#c8a878", "S": [["MINI MERCADO", "#1f6fc0", "#ffffff", 0.25, 0.8, 3.2, 4.7]], "d": 11},
{"s0": 6293.0, "s1": 6310.0, "sd": -1, "h": 5, "c": "#a85a3a", "j": "x", "k": "g", "g": "x", "x": "tijolo", "d": 14},
{"s0": 6311.0, "s1": 6321.0, "sd": -1, "h": 5.4, "c": "#c4c8ca", "j": "x", "g": "d", "d": 16},
{"s0": 6329.0, "s1": 6347.0, "sd": -1, "h": 16, "c": "#d8d9d6", "n": 4, "j": "j", "d": 20},
{"s0": 6368.0, "s1": 6400.0, "sd": -1, "h": 5.6, "c": "#f0eeea", "j": "j", "k": "c", "r": "#6a5a50", "d": 18},
{"s0": 6422.0, "s1": 6440.0, "sd": -1, "h": 4.6, "c": "#25262a", "j": "x", "S": [["BARBA HOUSE", "#25262a", "#ffffff", 0.05, 0.95, 3.1, 4.4]], "a": "#a8452a", "d": 11},
{"s0": 6452.0, "s1": 6490.0, "sd": -1, "h": 12.5, "c": "#d8dadc", "n": 2, "j": "r", "a": "#e07a2a", "d": 38, "x": "brf", "g": "d"},
{"s0": 6492.0, "s1": 6542.0, "sd": -1, "h": 9, "c": "#aab2ba", "j": "x", "g": "x", "x": "chapa", "d": 30},
{"s0": 6493.0, "s1": 6536.0, "sd": -1, "h": 2.4, "c": "#b8b4ac", "j": "x", "k": "m", "x": "pedra", "d": 9},
{"s0": 6545.0, "s1": 6550.0, "sd": -1, "h": 3.2, "c": "#f4f4f4", "j": "x", "g": "v", "d": 12, "dep": 3},
{"s0": 6552.0, "s1": 6608.0, "sd": -1, "h": 8.4, "c": "#e4e7ea", "j": "x", "g": "x", "x": "chapa", "d": 34, "S": [["BRV", "#e4e7ea", "#f07a1e", 0.42, 0.58, 4.6, 7.8]]},
{"s0": 6612.0, "s1": 6656.0, "sd": -1, "h": 9, "c": "#eceded", "n": 1, "j": "j", "g": "x", "x": "brfred", "d": 9},
{"s0": 6657.0, "s1": 6674.0, "sd": -1, "h": 8, "c": "#eceded", "n": 1, "j": "j", "k": "g", "g": "x", "d": 10, "x": "brfred"},
{"s0": 7156.0, "s1": 7178.0, "sd": -1, "h": 10, "c": "#a8e0c8", "n": 2, "j": "b", "a": "#e8f4ee", "k": "t", "r": "#b0583e", "d": 16},
{"s0": 7158.5, "s1": 7160.5, "sd": -1, "h": 4.2, "c": "#d0202a", "j": "x", "g": "x", "dep": 0.5, "d": 10, "x": "extintor"},
{"s0": 7192.0, "s1": 7206.0, "sd": -1, "h": 4.8, "c": "#a8c4d4", "j": "j", "k": "c", "r": "#a85a44", "d": 22},
{"s0": 7208.0, "s1": 7220.0, "sd": -1, "h": 4.6, "c": "#e8dcc8", "j": "j", "k": "c", "r": "#b0563a", "d": 24},
{"s0": 7263.0, "s1": 7294.0, "sd": -1, "h": 8, "c": "#2c2f36", "j": "x", "x": "linda", "g": "v", "d": 16},
{"s0": 7310.0, "s1": 7333.0, "sd": -1, "h": 7, "c": "#e0e0de", "j": "x", "k": "e", "S": [["ASSOC. SÃO ZÉ", "#e0e0de", "#4a4a4a", 0.25, 0.75, 4.2, 5.4]], "g": "x", "x": "porta", "d": 18},
{"s0": 7296.0, "s1": 7308.0, "sd": -1, "h": 4.6, "c": "#c87a50", "j": "j", "k": "c", "r": "#b0563a", "d": 18},
{"s0": 7420.0, "s1": 7442.0, "sd": -1, "h": 7.8, "c": "#b8e0c0", "n": 1, "j": "b", "a": "#3a7a50", "g": "d", "d": 14},
{"s0": 7450.0, "s1": 7508.0, "sd": -1, "h": 6.4, "c": "#c0603c", "j": "r", "a": "#e8e4dc", "d": 20, "x": "tijolo", "S": [["EMEF SÃO JOÃO", "#f2f2ee", "#1f4f9a", 0.35, 0.65, 4.5, 5.7]]},
{"s0": 7642.0, "s1": 7680.0, "sd": -1, "h": 7, "c": "#f3f5ee", "j": "x", "x": "upa", "g": "x", "d": 21, "dep": 16, "a": "#9cc06a"},
{"s0": 7628.0, "s1": 7656.0, "sd": -1, "h": 0.95, "c": "#f4f5f2", "j": "x", "x": "muroupa", "k": "m", "d": 12.4, "dep": 0.5},
{"s0": 7666.0, "s1": 7684.0, "sd": -1, "h": 0.95, "c": "#f4f5f2", "j": "x", "x": "muroupa", "k": "m", "d": 12.4, "dep": 0.5},
{"s0": 7632.0, "s1": 7635.4, "sd": -1, "h": 4.4, "c": "#ffffff", "j": "x", "x": "placaupa", "k": "q", "d": 13.6, "dep": 0.3},
{"s0": 7657.0, "s1": 7664.5, "sd": -1, "h": 2.7, "c": "#1f3f8a", "j": "x", "x": "abrigoupa", "k": "q", "d": 10.6, "dep": 1.6},
{"s0": 7858.0, "s1": 7896.0, "sd": 1, "h": 4, "c": "#3a444a", "j": "x", "x": "estufa", "k": "q", "d": 8.6, "dep": 10},
{"s0": 7862.0, "s1": 7886.0, "sd": -1, "h": 3.8, "c": "#3a444a", "j": "x", "x": "estufa", "k": "q", "d": 9, "dep": 9},
{"s0": 7908.0, "s1": 7928.0, "sd": -1, "h": 4.4, "c": "#c8ccc8", "j": "j", "k": "g", "g": "x", "d": 12, "dep": 14},
{"s0": 8091.0, "s1": 8123.0, "sd": 1, "h": 6.6, "c": "#9a5240", "j": "x", "x": "sede", "k": "t", "g": "x", "d": 12.5, "dep": 11, "r": "#8a4c38"},
{"s0": 7981.0, "s1": 7995.0, "sd": -1, "h": 1.25, "c": "#7c6a54", "j": "x", "x": "guarda", "k": "q", "d": 7.3, "dep": 0.2},
{"s0": 7981.0, "s1": 7995.0, "sd": 1, "h": 1.25, "c": "#7c6a54", "j": "x", "x": "guarda", "k": "q", "d": 7.3, "dep": 0.2},
{"s0": 8142.0, "s1": 8156.0, "sd": -1, "h": 1.25, "c": "#7c6a54", "j": "x", "x": "guarda", "k": "q", "d": 7.3, "dep": 0.2},
{"s0": 8142.0, "s1": 8156.0, "sd": 1, "h": 1.25, "c": "#7c6a54", "j": "x", "x": "guarda", "k": "q", "d": 7.3, "dep": 0.2},
{"s0": 8172.0, "s1": 8189.6, "sd": -1, "h": 11.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 18, "dep": 0.4},
{"s0": 8172.0, "s1": 8189.6, "sd": 1, "h": 11.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 18, "dep": 0.4},
{"s0": 8189.0, "s1": 8206.6, "sd": -1, "h": 11.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 17, "dep": 0.4},
{"s0": 8189.0, "s1": 8206.6, "sd": 1, "h": 11.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 17, "dep": 0.4},
{"s0": 8206.0, "s1": 8223.6, "sd": -1, "h": 10.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 16, "dep": 0.4},
{"s0": 8206.0, "s1": 8223.6, "sd": 1, "h": 10.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 16, "dep": 0.4},
{"s0": 8223.0, "s1": 8240.6, "sd": -1, "h": 10.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 19, "dep": 0.4},
{"s0": 8223.0, "s1": 8240.6, "sd": 1, "h": 10.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 19, "dep": 0.4},
{"s0": 8240.0, "s1": 8257.6, "sd": -1, "h": 9.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 18, "dep": 0.4},
{"s0": 8257.0, "s1": 8274.6, "sd": -1, "h": 11.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 17, "dep": 0.4},
{"s0": 8274.0, "s1": 8289.6, "sd": -1, "h": 11.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 16, "dep": 0.4},
{"s0": 8274.0, "s1": 8289.6, "sd": 1, "h": 11.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 16, "dep": 0.4},
{"s0": 8289.0, "s1": 8306.6, "sd": -1, "h": 10.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 19, "dep": 0.4},
{"s0": 8289.0, "s1": 8306.6, "sd": 1, "h": 10.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 19, "dep": 0.4},
{"s0": 8306.0, "s1": 8323.6, "sd": -1, "h": 10.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 18, "dep": 0.4},
{"s0": 8306.0, "s1": 8323.6, "sd": 1, "h": 10.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 18, "dep": 0.4},
{"s0": 8323.0, "s1": 8340.6, "sd": -1, "h": 9.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 17, "dep": 0.4},
{"s0": 8323.0, "s1": 8340.6, "sd": 1, "h": 9.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 17, "dep": 0.4},
{"s0": 8340.0, "s1": 8357.6, "sd": -1, "h": 11.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 16, "dep": 0.4},
{"s0": 8340.0, "s1": 8357.6, "sd": 1, "h": 11.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 16, "dep": 0.4},
{"s0": 8357.0, "s1": 8374.0, "sd": -1, "h": 11.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 19, "dep": 0.4},
{"s0": 8357.0, "s1": 8374.0, "sd": 1, "h": 11.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 19, "dep": 0.4},
{"s0": 8374.0, "s1": 8389.6, "sd": -1, "h": 10.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 18, "dep": 0.4},
{"s0": 8374.0, "s1": 8389.6, "sd": 1, "h": 10.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 18, "dep": 0.4},
{"s0": 8389.0, "s1": 8406.6, "sd": -1, "h": 10.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 17, "dep": 0.4},
{"s0": 8389.0, "s1": 8406.6, "sd": 1, "h": 10.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 17, "dep": 0.4},
{"s0": 8406.0, "s1": 8423.6, "sd": -1, "h": 9.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 16, "dep": 0.4},
{"s0": 8406.0, "s1": 8423.6, "sd": 1, "h": 9.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 16, "dep": 0.4},
{"s0": 8423.0, "s1": 8440.6, "sd": -1, "h": 11.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 19, "dep": 0.4},
{"s0": 8423.0, "s1": 8440.6, "sd": 1, "h": 11.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 19, "dep": 0.4},
{"s0": 8440.0, "s1": 8457.6, "sd": -1, "h": 11.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 18, "dep": 0.4},
{"s0": 8440.0, "s1": 8457.6, "sd": 1, "h": 11.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 18, "dep": 0.4},
{"s0": 8457.0, "s1": 8474.6, "sd": -1, "h": 10.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 17, "dep": 0.4},
{"s0": 8457.0, "s1": 8474.6, "sd": 1, "h": 10.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 17, "dep": 0.4},
{"s0": 8474.0, "s1": 8491.6, "sd": -1, "h": 10.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 16, "dep": 0.4},
{"s0": 8474.0, "s1": 8491.6, "sd": 1, "h": 10.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 16, "dep": 0.4},
{"s0": 8491.0, "s1": 8508.6, "sd": -1, "h": 9.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 19, "dep": 0.4},
{"s0": 8491.0, "s1": 8508.6, "sd": 1, "h": 9.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 19, "dep": 0.4},
{"s0": 8508.0, "s1": 8525.6, "sd": -1, "h": 11.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 18, "dep": 0.4},
{"s0": 8508.0, "s1": 8525.6, "sd": 1, "h": 11.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 18, "dep": 0.4},
{"s0": 8525.0, "s1": 8540.6, "sd": -1, "h": 11.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 17, "dep": 0.4},
{"s0": 8525.0, "s1": 8540.6, "sd": 1, "h": 11.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 17, "dep": 0.4},
{"s0": 8540.0, "s1": 8557.6, "sd": -1, "h": 10.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 16, "dep": 0.4},
{"s0": 8540.0, "s1": 8557.6, "sd": 1, "h": 10.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 16, "dep": 0.4},
{"s0": 8557.0, "s1": 8574.6, "sd": -1, "h": 10.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 19, "dep": 0.4},
{"s0": 8557.0, "s1": 8574.6, "sd": 1, "h": 10.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 19, "dep": 0.4},
{"s0": 8574.0, "s1": 8591.6, "sd": -1, "h": 9.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 18, "dep": 0.4},
{"s0": 8574.0, "s1": 8591.6, "sd": 1, "h": 9.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 18, "dep": 0.4},
{"s0": 8591.0, "s1": 8608.6, "sd": -1, "h": 11.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 17, "dep": 0.4},
{"s0": 8591.0, "s1": 8608.6, "sd": 1, "h": 11.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 17, "dep": 0.4},
{"s0": 8608.0, "s1": 8625.6, "sd": -1, "h": 11.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 16, "dep": 0.4},
{"s0": 8625.0, "s1": 8642.6, "sd": -1, "h": 10.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 19, "dep": 0.4},
{"s0": 8642.0, "s1": 8659.6, "sd": -1, "h": 10.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 18, "dep": 0.4},
{"s0": 8659.0, "s1": 8676.6, "sd": -1, "h": 9.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 17, "dep": 0.4},
{"s0": 8659.0, "s1": 8676.6, "sd": 1, "h": 9.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 17, "dep": 0.4},
{"s0": 8676.0, "s1": 8693.6, "sd": -1, "h": 11.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 16, "dep": 0.4},
{"s0": 8676.0, "s1": 8693.6, "sd": 1, "h": 11.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 16, "dep": 0.4},
{"s0": 8693.0, "s1": 8710.6, "sd": -1, "h": 11.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 19, "dep": 0.4},
{"s0": 8693.0, "s1": 8710.6, "sd": 1, "h": 11.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 19, "dep": 0.4},
{"s0": 8710.0, "s1": 8727.6, "sd": -1, "h": 10.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 18, "dep": 0.4},
{"s0": 8710.0, "s1": 8727.6, "sd": 1, "h": 10.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 18, "dep": 0.4},
{"s0": 8727.0, "s1": 8744.6, "sd": -1, "h": 10.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 17, "dep": 0.4},
{"s0": 8727.0, "s1": 8744.6, "sd": 1, "h": 10.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 17, "dep": 0.4},
{"s0": 8744.0, "s1": 8761.6, "sd": -1, "h": 9.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 16, "dep": 0.4},
{"s0": 8744.0, "s1": 8761.6, "sd": 1, "h": 9.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 16, "dep": 0.4},
{"s0": 8761.0, "s1": 8778.6, "sd": -1, "h": 11.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 19, "dep": 0.4},
{"s0": 8761.0, "s1": 8778.6, "sd": 1, "h": 11.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 19, "dep": 0.4},
{"s0": 8778.0, "s1": 8795.6, "sd": -1, "h": 11.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 18, "dep": 0.4},
{"s0": 8778.0, "s1": 8795.6, "sd": 1, "h": 11.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 18, "dep": 0.4},
{"s0": 8795.0, "s1": 8812.6, "sd": -1, "h": 10.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 17, "dep": 0.4},
{"s0": 8795.0, "s1": 8812.6, "sd": 1, "h": 10.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 17, "dep": 0.4},
{"s0": 8812.0, "s1": 8827.6, "sd": -1, "h": 10.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 16, "dep": 0.4},
{"s0": 8812.0, "s1": 8827.6, "sd": 1, "h": 10.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 16, "dep": 0.4},
{"s0": 8827.0, "s1": 8844.6, "sd": -1, "h": 9.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 19, "dep": 0.4},
{"s0": 8827.0, "s1": 8844.6, "sd": 1, "h": 9.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 19, "dep": 0.4},
{"s0": 8844.0, "s1": 8861.6, "sd": -1, "h": 11.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 18, "dep": 0.4},
{"s0": 8844.0, "s1": 8861.6, "sd": 1, "h": 11.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 18, "dep": 0.4},
{"s0": 8861.0, "s1": 8878.6, "sd": -1, "h": 11.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 17, "dep": 0.4},
{"s0": 8861.0, "s1": 8878.6, "sd": 1, "h": 11.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 17, "dep": 0.4},
{"s0": 8878.0, "s1": 8895.6, "sd": -1, "h": 10.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 16, "dep": 0.4},
{"s0": 8878.0, "s1": 8895.6, "sd": 1, "h": 10.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 16, "dep": 0.4},
{"s0": 8895.0, "s1": 8912.6, "sd": -1, "h": 10.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 19, "dep": 0.4},
{"s0": 8895.0, "s1": 8912.6, "sd": 1, "h": 10.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 19, "dep": 0.4},
{"s0": 8912.0, "s1": 8929.6, "sd": -1, "h": 9.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 18, "dep": 0.4},
{"s0": 8912.0, "s1": 8929.6, "sd": 1, "h": 9.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 18, "dep": 0.4},
{"s0": 8929.0, "s1": 8946.6, "sd": -1, "h": 11.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 17, "dep": 0.4},
{"s0": 8929.0, "s1": 8946.6, "sd": 1, "h": 11.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 17, "dep": 0.4},
{"s0": 8946.0, "s1": 8963.6, "sd": -1, "h": 11.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 16, "dep": 0.4},
{"s0": 8946.0, "s1": 8963.6, "sd": 1, "h": 11.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 16, "dep": 0.4},
{"s0": 8963.0, "s1": 8980.6, "sd": -1, "h": 10.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 19, "dep": 0.4},
{"s0": 8963.0, "s1": 8980.6, "sd": 1, "h": 10.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 19, "dep": 0.4},
{"s0": 8980.0, "s1": 8997.6, "sd": -1, "h": 10.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 18, "dep": 0.4},
{"s0": 8980.0, "s1": 8997.6, "sd": 1, "h": 10.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 18, "dep": 0.4},
{"s0": 8997.0, "s1": 9014.6, "sd": -1, "h": 9.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 17, "dep": 0.4},
{"s0": 8997.0, "s1": 9014.6, "sd": 1, "h": 9.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 17, "dep": 0.4},
{"s0": 9014.0, "s1": 9031.6, "sd": -1, "h": 11.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 16, "dep": 0.4},
{"s0": 9014.0, "s1": 9031.6, "sd": 1, "h": 11.5, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 16, "dep": 0.4},
{"s0": 9031.0, "s1": 9048.6, "sd": -1, "h": 11.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 19, "dep": 0.4},
{"s0": 9031.0, "s1": 9048.6, "sd": 1, "h": 11.0, "c": "#28481f", "j": "x", "x": "mata", "k": "q", "d": 19, "dep": 0.4},
{"s0": 2488.0, "s1": 2502.0, "sd": 1, "h": 8.6, "c": "#f0a81e", "j": "x", "x": "cresci", "g": "v", "d": 10.3},
{"s0": 2503.0, "s1": 2522.0, "sd": 1, "h": 16, "c": "#a4a49e", "n": 4, "j": "r", "a": "#6a6c6a", "g": "d", "d": 10.3},
{"s0": 2544.0, "s1": 2547.0, "sd": 1, "h": 5, "c": "#1f3f8a", "j": "x", "g": "x", "dep": 0.6, "d": 10, "S": [["Classic", "#1f3f8a", "#ffffff", 0.03, 0.97, 3.4, 4.8]]},
{"s0": 2554.0, "s1": 2578.0, "sd": 1, "h": 5.8, "c": "#2c4a6a", "j": "x", "S": [["BANRIVALE", "#1f4f9a", "#ffffff", 0.3, 0.7, 3.9, 5.4]], "g": "v", "gc": "#3a5a7a", "d": 17},
{"s0": 2582.0, "s1": 2606.0, "sd": 1, "h": 7.8, "c": "#eceae8", "n": 1, "j": "j", "S": [["LAB. HERMANO", "#1f4fa8", "#ffffff", 0.02, 0.34, 3.2, 4.6], ["VIALUX", "#1c1c1e", "#ffffff", 0.36, 0.64, 3.2, 4.6], ["CIAA", "#1f8a4a", "#ffffff", 0.66, 0.98, 3.2, 4.6]], "d": 14},
{"s0": 2607.0, "s1": 2632.0, "sd": 1, "h": 7.8, "c": "#f2f0ee", "n": 1, "j": "j", "S": [["PERFORMANCE", "#6a2a8a", "#ffffff", 0.02, 0.4, 3.2, 4.6], ["TOSTI", "#c8302a", "#ffffff", 0.42, 0.6, 3.2, 4.6], ["REI ARTUR", "#2a2c30", "#e8c060", 0.62, 0.98, 3.2, 4.6]], "d": 14},
{"s0": 2634.0, "s1": 2647.0, "sd": 1, "h": 6.4, "c": "#f4f6fa", "j": "x", "x": "azulgeo", "g": "v", "d": 13},
{"s0": 2648.0, "s1": 2658.0, "sd": 1, "h": 5.4, "c": "#7a1f2c", "j": "x", "S": [["PADARIA ALPINA", "#7a1f2c", "#f4e0c0", 0.04, 0.96, 3.4, 4.9]], "d": 17},
{"s0": 2659.0, "s1": 2675.0, "sd": 1, "h": 8.2, "c": "#f2f4f2", "n": 1, "j": "r", "a": "#c8d4d8", "S": [["METEORO", "#3ab0c4", "#ffffff", 0.05, 0.95, 3.1, 4.4]], "d": 12},
{"s0": 2681.0, "s1": 2693.0, "sd": 1, "h": 11, "c": "#4a5668", "n": 2, "j": "b", "a": "#2c3442", "S": [["bibi", "#f4f4f4", "#f0702a", 0.3, 0.7, 3, 4.3]], "gc": "#c8d4dc", "d": 9},
{"s0": 2694.0, "s1": 2708.0, "sd": 1, "h": 6.2, "c": "#e0cfa8", "j": "j", "k": "c", "r": "#8a6a50", "S": [["EMERTINO", "#e0cfa8", "#5a3a2a", 0.25, 0.75, 2.9, 3.9]], "d": 12},
{"s0": 2713.0, "s1": 2727.0, "sd": 1, "h": 5.8, "c": "#f0eeea", "j": "x", "S": [["vera meyer", "#7a4426", "#ffffff", 0.03, 0.97, 3.9, 5.5]], "a": "#7a4426", "d": 9},
{"s0": 2740.0, "s1": 2754.0, "sd": 1, "h": 6.4, "c": "#f2f2f0", "j": "x", "g": "x", "d": 9},
{"s0": 2755.0, "s1": 2764.0, "sd": 1, "h": 6.6, "c": "#c0a8a0", "n": 1, "j": "x", "S": [["GIGA COLCHÕES", "#6a2a24", "#ffd870", 0.03, 0.97, 3.1, 4.6]], "d": 9},
{"s0": 2765.0, "s1": 2775.0, "sd": 1, "h": 8.4, "c": "#e8e6e0", "n": 1, "j": "j", "x": "tapume", "g": "x", "d": 9},
{"s0": 2777.0, "s1": 2802.0, "sd": 1, "h": 7.6, "c": "#c4c8ce", "j": "v", "a": "#8a9098", "S": [["FMP", "#f4f4f4", "#e88a1e", 0.55, 0.9, 5, 6.8]], "g": "v", "d": 9},
{"s0": 2804.0, "s1": 2814.0, "sd": 1, "h": 6, "c": "#8a4030", "j": "x", "S": [["QUERUBINS COLCHÕES", "#8a4030", "#ffffff", 0.04, 0.96, 3.6, 5]], "d": 9},
{"s0": 2814.5, "s1": 2826.0, "sd": 1, "h": 5.6, "c": "#d8d0c0", "j": "x", "S": [["", "#d8d0c0", "#4a3a2a", 0.05, 0.95, 3.5, 4.8]], "a": "#3a3c40", "d": 9},
{"s0": 2828.0, "s1": 2845.0, "sd": 1, "h": 16.5, "c": "#a8cc8c", "n": 4, "j": "r", "a": "#7aa868", "S": [["ESPETINHO CASAVELHA", "#2f6a3a", "#ffffff", 0.03, 0.97, 3, 4.2]], "d": 9},
{"s0": 2847.0, "s1": 2865.0, "sd": 1, "h": 7, "c": "#e8a0b8", "j": "j", "k": "c", "r": "#a8604c", "d": 12},
{"s0": 2877.0, "s1": 2898.0, "sd": 1, "h": 5.6, "c": "#1f3f9a", "j": "x", "S": [["Panval", "#1f3f9a", "#ffffff", 0.3, 0.7, 3.9, 5.4]], "x": "panvel", "g": "v", "d": 15},
{"s0": 2912.0, "s1": 2949.0, "sd": 1, "h": 16.5, "c": "#989da6", "n": 4, "j": "b", "a": "#6a7480", "S": [["dohka", "#1e1f23", "#f08a2a", 0.72, 0.98, 3, 4.5], ["CARIMBOS SCHMITT", "#e8eaf0", "#1f3f8a", 0.4, 0.7, 3.2, 4.5], ["LUMIAR", "#1f5fc0", "#ffffff", 0.03, 0.38, 3, 4.5]], "x": "outimec", "d": 9},
{"s0": 2957.0, "s1": 2974.0, "sd": 1, "h": 5.6, "c": "#eef2f8", "j": "x", "S": [["LOTERIAS", "#1f5fb8", "#ffffff", 0.35, 0.95, 3.7, 5.1]], "a": "#1f4fa8", "d": 9},
{"s0": 2975.0, "s1": 2987.0, "sd": 1, "h": 6.2, "c": "#1e2024", "j": "x", "S": [["DEMARQUI", "#1e2024", "#ffffff", 0.08, 0.92, 3.6, 5.2]], "g": "v", "d": 9},
{"s0": 2989.0, "s1": 3015.0, "sd": 1, "h": 6.6, "c": "#1f8a4a", "j": "x", "k": "p", "tc": "#1f8a4a", "x": "br", "d": 12, "dep": 14},
{"s0": 3014.0, "s1": 3016.4, "sd": 1, "h": 7.4, "c": "#1f7a3a", "j": "x", "g": "x", "dep": 0.6, "d": 10.4, "x": "totbr"},
{"s0": 2980.0, "s1": 3002.0, "sd": 1, "h": 34, "c": "#b8b4b0", "n": 10, "j": "j", "d": 60, "dep": 14},
{"s0": 3031.0, "s1": 3047.0, "sd": 1, "h": 8, "c": "#f2f4f4", "n": 1, "j": "j", "x": "verde", "d": 17},
{"s0": 3053.0, "s1": 3078.0, "sd": 1, "h": 9.6, "c": "#1f4fa8", "n": 1, "j": "v", "a": "#1f4fa8", "S": [["DRIVE THRU", "#f4f6fa", "#1f4fa8", 0.55, 0.95, 3.2, 5.2], ["São Pedro", "#f4f6fa", "#1f3f9a", 0.08, 0.5, 3.2, 5.2]], "g": "v", "d": 17, "dep": 14},
{"s0": 3079.5, "s1": 3082.0, "sd": 1, "h": 8, "c": "#1f3f9a", "j": "x", "g": "x", "dep": 0.6, "d": 10.6, "x": "totsj"},
{"s0": 3080.0, "s1": 3098.0, "sd": 1, "h": 26, "c": "#b0705a", "n": 7, "j": "b", "a": "#8a4a3a", "d": 44, "dep": 14},
{"s0": 3095.0, "s1": 3115.0, "sd": 1, "h": 8.6, "c": "#7f98a8", "n": 1, "j": "v", "a": "#5a7080", "S": [["NEXA", "#2f3f4c", "#ffffff", 0.25, 0.75, 3.3, 4.7]], "d": 9},
{"s0": 3116.0, "s1": 3134.0, "sd": 1, "h": 7.8, "c": "#e8e2d4", "n": 1, "j": "r", "a": "#b8b0a0", "S": [["GUAPA RESTAURANTE", "#c0282a", "#ffffff", 0.1, 0.9, 3.1, 4.3]], "d": 9},
{"s0": 3135.0, "s1": 3146.0, "sd": 1, "h": 8.4, "c": "#b8c0cc", "n": 1, "j": "j", "S": [["GRÁFICA DO LAJEADO", "#e8ecf4", "#1f3f8a", 0.03, 0.97, 3.2, 4.6]], "gc": "#1f4fb8", "a": "#1f4fb8", "d": 9},
{"s0": 3148.0, "s1": 3164.0, "sd": 1, "h": 5, "c": "#b0c0c4", "j": "x", "S": [["QUITANDA", "#2a4a5a", "#ffffff", 0.2, 0.8, 3.3, 4.6]], "d": 11},
{"s0": 3166.0, "s1": 3177.0, "sd": 1, "h": 5, "c": "#4a2a2a", "j": "x", "S": [["", "#a82a24", "#ffffff", 0.2, 0.8, 3.2, 4.5]], "d": 15},
{"s0": 3179.0, "s1": 3200.0, "sd": 1, "h": 10.6, "c": "#9ac4dc", "n": 2, "j": "j", "a": "#4a80a8", "g": "d", "d": 9},
{"s0": 3202.0, "s1": 3214.0, "sd": 1, "h": 5.6, "c": "#3a80c4", "j": "x", "k": "t", "r": "#c06a4a", "S": [["PINAPAR", "#1f4f9a", "#ffffff", 0.05, 0.95, 3, 4.1]], "d": 9},
{"s0": 3216.0, "s1": 3227.0, "sd": 1, "h": 6.8, "c": "#2a5ab8", "j": "x", "k": "g", "S": [["QUITANDA DA COLÔNIA", "#d83a2a", "#ffffff", 0.06, 0.94, 3, 4.2]], "a": "#d83a2a", "d": 13},
{"s0": 3228.0, "s1": 3243.0, "sd": 1, "h": 8.4, "c": "#f4f6f4", "n": 1, "j": "j", "x": "sicredi", "g": "v", "d": 9},
{"s0": 3255.0, "s1": 3274.0, "sd": 1, "h": 11, "c": "#a8a8a6", "n": 2, "j": "b", "a": "#7a7c7c", "S": [["SERTEL", "#e8622a", "#ffffff", 0.05, 0.95, 3, 4.4]], "d": 9},
{"s0": 3275.0, "s1": 3286.0, "sd": 1, "h": 11.4, "c": "#c0c0be", "n": 2, "j": "b", "a": "#6a6c70", "S": [["CHAVEIRO", "#1c1d20", "#ffffff", 0.05, 0.95, 3, 4.9]], "d": 9},
{"s0": 3287.0, "s1": 3303.0, "sd": 1, "h": 15, "c": "#d8dce0", "n": 3, "j": "b", "a": "#2f6ab0", "x": "azulmeio", "S": [["BERTELLI SUL", "#f4f4f4", "#c8202a", 0.3, 0.7, 3.1, 4.2]], "d": 9},
{"s0": 3304.5, "s1": 3315.0, "sd": 1, "h": 5.6, "c": "#4a6a88", "j": "x", "g": "g", "d": 9},
{"s0": 3317.0, "s1": 3336.0, "sd": 1, "h": 1.8, "c": "#3a3c40", "j": "x", "k": "m", "d": 9},
{"s0": 3339.0, "s1": 3361.0, "sd": 1, "h": 7, "c": "#c81e24", "j": "x", "S": [["IOCOAMA", "#1c1c1e", "#ffffff", 0.05, 0.5, 4.6, 6.6], ["CENTRO CAR", "#c81e24", "#ffffff", 0.52, 0.96, 4.8, 6.4]], "g": "v", "gc": "#2c2e32", "d": 16},
{"s0": 3373.0, "s1": 3397.0, "sd": 1, "h": 10.4, "c": "#b8a894", "n": 2, "j": "b", "a": "#8a4a3a", "x": "toldo", "S": [["LAR DO PÃO", "#a83a2a", "#ffe8c0", 0.1, 0.9, 3.3, 4.5]], "d": 9},
{"s0": 3398.5, "s1": 3413.0, "sd": 1, "h": 7.6, "c": "#e6e8ee", "n": 1, "j": "j", "S": [["MODA JOVEM", "#4aa0d8", "#ffffff", 0.05, 0.95, 3.1, 4.6]], "a": "#1f4fa8", "d": 9},
{"s0": 3414.5, "s1": 3437.0, "sd": 1, "h": 15, "c": "#a8a4aa", "n": 3, "j": "j", "x": "persiana", "S": [["KUNTZ", "#e6e6f0", "#5a4a9a", 0.3, 0.75, 3, 4.2]], "g": "x", "d": 9},
{"s0": 3487.0, "s1": 3501.0, "sd": 1, "h": 7.4, "c": "#dfe2e4", "j": "v", "a": "#4a4e54", "g": "v", "gc": "#c4d4d0", "d": 12},
{"s0": 3502.5, "s1": 3517.0, "sd": 1, "h": 7, "c": "#1f2024", "j": "x", "S": [["KT PNEUS", "#1f2024", "#ffffff", 0.05, 0.95, 4.8, 6.6], ["MIXELIN", "#c81e24", "#ffffff", 0.05, 0.95, 3.3, 4.6]], "g": "d", "d": 12},
{"s0": 3518.0, "s1": 3545.0, "sd": 1, "h": 9, "c": "#c8b48c", "n": 1, "j": "j", "a": "#8a4a34", "S": [["XIS-LÊ", "#1c1c1e", "#ffffff", 0.05, 0.35, 3, 4.3], ["VARSÓVIA MÓVEIS", "#1f7ac0", "#ffffff", 0.62, 0.97, 3, 4.3]], "x": "venez", "d": 9},
{"s0": 3554.0, "s1": 3573.0, "sd": 1, "h": 19, "c": "#a0a4ac", "n": 5, "j": "r", "a": "#24272c", "S": [["ELETROTÉCNICA LAJENSE", "#f4f4f4", "#c8202a", 0.4, 0.97, 3, 4.4], ["GARAGEM", "#3aa84a", "#ffffff", 0.03, 0.38, 3, 4.4]], "g": "d", "gc": "#26282c", "d": 9},
{"s0": 3574.5, "s1": 3587.0, "sd": 1, "h": 5, "c": "#1d1e21", "j": "x", "S": [["JAZER MOTOS", "#1d1e21", "#e83a2a", 0.05, 0.95, 3.2, 4.7]], "d": 9},
{"s0": 3587.5, "s1": 3598.0, "sd": 1, "h": 5, "c": "#2a6ac0", "j": "x", "S": [["LAGO PISCINAS", "#2a8ad0", "#ffffff", 0.05, 0.95, 3.2, 4.7]], "d": 9},
{"s0": 3607.0, "s1": 3628.0, "sd": 1, "h": 5.8, "c": "#f2f6f6", "j": "x", "a": "#3ab0c0", "g": "v", "x": "teal", "d": 22},
{"s0": 3630.0, "s1": 3647.0, "sd": 1, "h": 8.4, "c": "#e2e2de", "n": 1, "j": "r", "S": [["NILSO", "#1c1c1e", "#e83a2a", 0.03, 0.4, 3.1, 4.9], ["MOTOS", "#1c1c1e", "#ffffff", 0.4, 0.97, 3.1, 4.9]], "a": "#8a8c88", "d": 11},
{"s0": 3650.0, "s1": 3664.0, "sd": 1, "h": 12, "c": "#eef0f2", "n": 2, "j": "x", "g": "d", "d": 15},
{"s0": 3666.0, "s1": 3679.0, "sd": 1, "h": 14.4, "c": "#e0e4e8", "n": 3, "j": "j", "S": [["BRASMAQUI", "#f4f4f4", "#d0202a", 0.5, 0.97, 3.1, 4.9], ["CONSERTO DE FERRAMENTAS", "#1f4fb0", "#ffffff", 0.02, 0.5, 3.1, 4.9]], "g": "g", "d": 9},
{"s0": 3681.0, "s1": 3696.0, "sd": 1, "h": 7.6, "c": "#e8a088", "n": 1, "j": "b", "a": "#c8785c", "k": "t", "r": "#b05a40", "d": 13},
{"s0": 3700.0, "s1": 3729.0, "sd": 1, "h": 6.6, "c": "#f2f5f7", "j": "x", "x": "autec", "g": "d", "d": 16},
{"s0": 3731.0, "s1": 3742.0, "sd": 1, "h": 7.4, "c": "#c89a74", "n": 1, "j": "b", "a": "#6a3a2a", "k": "t", "r": "#a0523a", "d": 13},
{"s0": 3748.0, "s1": 3774.0, "sd": 1, "h": 8.8, "c": "#3c3a38", "n": 1, "j": "v", "a": "#eceef0", "S": [["EQUILIBRE", "#33312f", "#5ac0a0", 0.08, 0.5, 3.2, 4.7]], "x": "deck", "d": 11},
{"s0": 3776.0, "s1": 3788.0, "sd": 1, "h": 6.4, "c": "#e8c040", "j": "j", "k": "c", "r": "#b0563a", "d": 17},
{"s0": 3791.0, "s1": 3808.0, "sd": 1, "h": 5.2, "c": "#5a9a7a", "j": "j", "k": "c", "r": "#c4c8c4", "d": 16},
{"s0": 3824.0, "s1": 3842.0, "sd": 1, "h": 6.4, "c": "#6a6e74", "j": "x", "k": "g", "g": "x", "x": "bola", "d": 14},
{"s0": 3854.0, "s1": 3874.0, "sd": 1, "h": 18.5, "c": "#4a8ac0", "n": 4, "j": "v", "a": "#3a6a94", "gc": "#2f7a68", "g": "v", "S": [["SCHUK E MARTIM", "#1f4a44", "#ffffff", 0.1, 0.6, 3.4, 4.4]], "dep": 16, "d": 9},
{"s0": 3832.0, "s1": 3850.0, "sd": 1, "h": 30, "c": "#f2f2f0", "n": 8, "j": "b", "a": "#a8b0b8", "d": 52, "dep": 14},
{"s0": 3875.5, "s1": 3887.0, "sd": 1, "h": 7, "c": "#26282b", "j": "v", "a": "#26282b", "S": [["FAIXA PRETA", "#1c1d20", "#ffffff", 0.05, 0.6, 3.4, 4.8]], "g": "v", "d": 9},
{"s0": 3888.5, "s1": 3904.0, "sd": 1, "h": 11.6, "c": "#f2f0ea", "n": 2, "j": "j", "a": "#9a7a5a", "g": "g", "d": 9},
{"s0": 3906.0, "s1": 3920.0, "sd": 1, "h": 6, "c": "#c86a3a", "j": "x", "S": [["KANSAS BURGER", "#3a1f1a", "#ffb84a", 0.05, 0.95, 3.3, 4.8]], "d": 12},
{"s0": 3945.0, "s1": 3964.0, "sd": 1, "h": 14.4, "c": "#b8c0cc", "n": 3, "j": "j", "a": "#6a7484", "g": "x", "d": 9},
{"s0": 3965.5, "s1": 3982.0, "sd": 1, "h": 14.4, "c": "#a8b2c0", "n": 3, "j": "b", "a": "#5a7a9a", "g": "x", "d": 9},
{"s0": 3988.0, "s1": 4005.0, "sd": 1, "h": 15, "c": "#d89a98", "n": 3, "j": "j", "a": "#efe0c0", "x": "creme", "g": "p", "d": 9},
{"s0": 4008.0, "s1": 4022.0, "sd": 1, "h": 6.4, "c": "#b86a40", "j": "j", "k": "c", "r": "#b0563a", "d": 15},
{"s0": 4026.0, "s1": 4052.0, "sd": 1, "h": 16.4, "c": "#f4f5f6", "n": 4, "j": "b", "a": "#3a3a38", "g": "g", "d": 13},
{"s0": 4066.0, "s1": 4089.0, "sd": 1, "h": 17, "c": "#f4f5f6", "n": 4, "j": "b", "a": "#2f3238", "g": "p", "d": 13},
{"s0": 4104.0, "s1": 4122.0, "sd": 1, "h": 5, "c": "#c8785a", "j": "j", "k": "c", "r": "#b0563a", "d": 26},
{"s0": 4147.0, "s1": 4162.0, "sd": 1, "h": 5.6, "c": "#f6f2e6", "j": "j", "k": "c", "r": "#b86a50", "d": 16},
{"s0": 4164.0, "s1": 4178.0, "sd": 1, "h": 5.6, "c": "#e8c49a", "j": "j", "k": "c", "r": "#b0563a", "d": 16},
{"s0": 4284.0, "s1": 4310.0, "sd": 1, "h": 12, "c": "#f0f2f2", "n": 3, "j": "j", "d": 44},
{"s0": 4320.0, "s1": 4348.0, "sd": 1, "h": 12, "c": "#f0f2f2", "n": 3, "j": "j", "d": 48},
{"s0": 4507.0, "s1": 4515.8, "sd": 1, "h": 11, "c": "#eadfc0", "n": 2, "j": "b", "a": "#fbf7ee", "k": "g", "g": "g", "d": 12},
{"s0": 4516.2, "s1": 4525.0, "sd": 1, "h": 11, "c": "#eadfc0", "n": 2, "j": "b", "a": "#fbf7ee", "k": "g", "g": "g", "d": 12},
{"s0": 4525.4, "s1": 4534.2, "sd": 1, "h": 11, "c": "#eadfc0", "n": 2, "j": "b", "a": "#fbf7ee", "k": "g", "g": "g", "d": 12},
{"s0": 4544.0, "s1": 4566.0, "sd": 1, "h": 13.4, "c": "#a89c8c", "n": 3, "j": "j", "a": "#6a6058", "g": "x", "d": 13},
{"s0": 4590.0, "s1": 4603.0, "sd": 1, "h": 4.8, "c": "#d8dce0", "j": "j", "k": "c", "r": "#7a7e84", "d": 13},
{"s0": 4605.0, "s1": 4618.0, "sd": 1, "h": 4.8, "c": "#b8b0c4", "j": "j", "k": "c", "r": "#8a8f94", "d": 14},
{"s0": 4626.0, "s1": 4640.0, "sd": 1, "h": 5, "c": "#8a5a40", "j": "j", "k": "c", "r": "#8a4a34", "d": 13},
{"s0": 4648.0, "s1": 4661.0, "sd": 1, "h": 4.8, "c": "#d8d4cc", "j": "j", "k": "c", "r": "#a8a8a4", "d": 14},
{"s0": 4670.0, "s1": 4682.0, "sd": 1, "h": 4.8, "c": "#c8ccd0", "j": "j", "k": "c", "r": "#b0563a", "d": 14},
{"s0": 4684.0, "s1": 4699.0, "sd": 1, "h": 8, "c": "#e0a088", "n": 1, "j": "b", "a": "#f0e0d0", "k": "t", "r": "#a85a44", "d": 13},
{"s0": 4745.0, "s1": 4764.0, "sd": 1, "h": 8, "c": "#7a8288", "n": 1, "j": "j", "S": [["", "#c8307a", "#ffffff", 0.04, 0.36, 3, 4.4], ["RELÂMPAGO", "#3a2a5a", "#ffd23f", 0.6, 0.97, 3, 4.4]], "a": "#4a5056", "d": 9},
{"s0": 4770.0, "s1": 4784.0, "sd": 1, "h": 4.8, "c": "#8a7a70", "j": "j", "k": "c", "r": "#5a5a5a", "d": 14},
{"s0": 4812.0, "s1": 4830.0, "sd": 1, "h": 7.6, "c": "#f0f2f4", "n": 1, "j": "b", "a": "#8a9098", "d": 17},
{"s0": 4832.0, "s1": 4848.0, "sd": 1, "h": 7.4, "c": "#a8aeb4", "n": 1, "j": "x", "g": "g", "d": 15},
{"s0": 4862.0, "s1": 4880.0, "sd": 1, "h": 8, "c": "#d8c8c0", "n": 1, "j": "b", "a": "#8a5a4c", "k": "t", "r": "#a8604a", "d": 14},
{"s0": 4900.0, "s1": 4914.0, "sd": 1, "h": 7.6, "c": "#ecbc58", "n": 1, "j": "j", "a": "#b87a5a", "g": "d", "d": 11},
{"s0": 4914.3, "s1": 4929.0, "sd": 1, "h": 7.6, "c": "#ecbc58", "n": 1, "j": "j", "a": "#b87a5a", "g": "d", "d": 11},
{"s0": 4980.0, "s1": 5004.0, "sd": 1, "h": 5.4, "c": "#e6d8bc", "j": "j", "g": "x", "d": 16},
{"s0": 4992.0, "s1": 5014.0, "sd": 1, "h": 43, "c": "#eceae4", "n": 13, "j": "j", "a": "#b86a50", "d": 52, "dep": 16},
{"s0": 5022.0, "s1": 5057.0, "sd": 1, "h": 9, "c": "#54585c", "n": 1, "j": "v", "a": "#3a3e42", "S": [["VIVENÇA", "#e08a60", "#ffffff", 0.3, 0.55, 3.4, 5], ["IMÓVEIS", "#f4f4f4", "#3a3a3a", 0.06, 0.28, 3.4, 5]], "x": "vivance", "g": "v", "d": 14},
{"s0": 5026.0, "s1": 5052.0, "sd": 1, "h": 45, "c": "#f0efea", "n": 14, "j": "b", "a": "#c0704e", "d": 52, "dep": 16},
{"s0": 5106.0, "s1": 5126.0, "sd": 1, "h": 8.4, "c": "#eef2ee", "n": 1, "j": "j", "k": "g", "g": "x", "d": 13},
{"s0": 5204.0, "s1": 5238.0, "sd": 1, "h": 5.4, "c": "#e6e8ec", "j": "r", "a": "#5a6474", "g": "x", "d": 13},
{"s0": 5242.0, "s1": 5262.0, "sd": 1, "h": 5, "c": "#8d96a2", "j": "x", "g": "g", "d": 12},
{"s0": 5263.0, "s1": 5278.0, "sd": 1, "h": 3.2, "c": "#4a4440", "j": "x", "k": "m", "d": 9},
{"s0": 5330.0, "s1": 5346.0, "sd": 1, "h": 34, "c": "#e8e6e0", "n": 10, "j": "j", "a": "#a8a49c", "d": 60, "dep": 14},
{"s0": 5350.0, "s1": 5366.0, "sd": 1, "h": 4.8, "c": "#e0dcd0", "j": "j", "k": "c", "r": "#8a8a88", "d": 20},
{"s0": 5382.0, "s1": 5400.0, "sd": 1, "h": 9.6, "c": "#f8f8f8", "n": 2, "j": "x", "g": "x", "a": "#c8ccd0", "d": 13},
{"s0": 5412.0, "s1": 5443.0, "sd": 1, "h": 8, "c": "#5a6b80", "j": "x", "S": [["CEO CAR", "#4a9ad8", "#ffffff", 0.55, 0.78, 5.2, 7], ["VÍPER", "#e8ecf0", "#1f4fa8", 0.04, 0.34, 4.6, 6]], "g": "d", "d": 19},
{"s0": 5449.0, "s1": 5467.0, "sd": 1, "h": 9.4, "c": "#ccd49a", "n": 1, "j": "b", "a": "#8a9a5a", "S": [["MÓVEIS VAISS", "#f4f4e8", "#3a6a3a", 0.2, 0.7, 3.2, 4.4]], "g": "d", "d": 12},
{"s0": 5470.0, "s1": 5484.0, "sd": 1, "h": 7.4, "c": "#d8bc94", "n": 1, "j": "j", "k": "c", "r": "#8a5a44", "d": 16},
{"s0": 5488.0, "s1": 5501.0, "sd": 1, "h": 8.4, "c": "#e8d8bc", "n": 1, "j": "j", "k": "c", "r": "#8a5038", "d": 14},
{"s0": 5502.0, "s1": 5512.0, "sd": 1, "h": 7, "c": "#fafafa", "n": 1, "j": "x", "g": "x", "d": 18},
{"s0": 5513.0, "s1": 5529.0, "sd": 1, "h": 5, "c": "#eceef0", "j": "x", "S": [["BORRACHARIA", "#eceef0", "#c8202a", 0.05, 0.7, 3, 4.7]], "g": "d", "gc": "#1f4fb0", "x": "borr", "d": 9},
{"s0": 5552.0, "s1": 5570.0, "sd": 1, "h": 4.8, "c": "#eee6d8", "j": "j", "k": "c", "r": "#b0563a", "d": 16},
{"s0": 5572.0, "s1": 5598.0, "sd": 1, "h": 24, "c": "#e4e8ec", "n": 7, "j": "j", "a": "#a8b0ba", "d": 44, "dep": 14},
{"s0": 5580.0, "s1": 5597.0, "sd": 1, "h": 9, "c": "#1f7a74", "n": 2, "j": "b", "a": "#e8f0ee", "d": 15},
{"s0": 5652.0, "s1": 5670.0, "sd": 1, "h": 7, "c": "#c4ccd4", "j": "j", "k": "c", "r": "#6a6e78", "d": 18},
{"s0": 5692.0, "s1": 5721.0, "sd": 1, "h": 7, "c": "#a8c4d8", "j": "r", "a": "#1f5fb0", "S": [["MECAMORRO", "#1f4fa8", "#ffffff", 0.55, 0.9, 5, 6.4]], "g": "x", "d": 20},
{"s0": 5699.0, "s1": 5720.0, "sd": 1, "h": 2.8, "c": "#b0503a", "j": "x", "g": "x", "d": 11, "x": "container", "dep": 2.6},
{"s0": 5723.0, "s1": 5738.0, "sd": 1, "h": 8, "c": "#eef2f6", "n": 1, "j": "x", "a": "#1f4fa8", "g": "g", "d": 17},
{"s0": 5896.0, "s1": 5924.0, "sd": 1, "h": 6.6, "c": "#1f8a4a", "j": "x", "k": "p", "tc": "#1f8a4a", "x": "br", "d": 15, "dep": 14},
{"s0": 5925.0, "s1": 5936.0, "sd": 1, "h": 5.4, "c": "#f2f4f4", "j": "x", "S": [["SUL MANIA", "#f2c81e", "#1f6a3a", 0.1, 0.9, 3.5, 5]], "d": 18},
{"s0": 5942.0, "s1": 5956.0, "sd": 1, "h": 14, "c": "#c06a4c", "n": 4, "j": "j", "d": 44},
{"s0": 5958.0, "s1": 5970.0, "sd": 1, "h": 4.6, "c": "#b85c3a", "j": "j", "k": "c", "r": "#b0563a", "d": 18},
{"s0": 5972.0, "s1": 5980.0, "sd": 1, "h": 4.8, "c": "#4a7ab0", "j": "x", "g": "g", "d": 18},
{"s0": 5981.0, "s1": 5996.0, "sd": 1, "h": 6, "c": "#f0d878", "j": "j", "k": "c", "r": "#8a5a3c", "d": 14},
{"s0": 5986.0, "s1": 6002.0, "sd": 1, "h": 22, "c": "#c89a98", "n": 6, "j": "j", "d": 55, "dep": 12},
{"s0": 6022.0, "s1": 6038.0, "sd": 1, "h": 3.8, "c": "#7a5a44", "j": "x", "S": [["TOCA DOS GRAXAIM", "#c81e24", "#ffffff", 0.02, 0.7, 2.6, 3.7], ["GRAMA", "#c81e24", "#ffffff", 0.72, 0.98, 2.6, 3.7]], "d": 10},
{"s0": 6049.0, "s1": 6067.0, "sd": 1, "h": 6.4, "c": "#2a2526", "j": "x", "S": [["WA", "#c82a3a", "#ffffff", 0.05, 0.35, 4.4, 6.2], ["", "#c82a3a", "#ffffff", 0.36, 0.95, 4.4, 6.2]], "a": "#a84a2a", "d": 12},
{"s0": 6104.0, "s1": 6118.0, "sd": 1, "h": 5.6, "c": "#c87a3a", "j": "j", "k": "c", "r": "#8a5a3c", "d": 20},
{"s0": 6142.0, "s1": 6156.0, "sd": 1, "h": 7.4, "c": "#a85a48", "n": 1, "j": "j", "k": "c", "r": "#b0563a", "d": 24},
{"s0": 6170.0, "s1": 6184.0, "sd": 1, "h": 5.4, "c": "#d8b480", "j": "j", "k": "c", "r": "#b0563a", "d": 20},
{"s0": 6188.0, "s1": 6206.0, "sd": 1, "h": 8, "c": "#c4c8cc", "n": 1, "j": "b", "a": "#5a6066", "k": "t", "r": "#7a5a50", "d": 22},
{"s0": 6292.0, "s1": 6320.0, "sd": 1, "h": 3.6, "c": "#7a4a38", "j": "x", "k": "m", "x": "pedra", "S": [["BRINCAR APRENDENDO", "#f4f4f4", "#1f4f9a", 0.06, 0.34, 1.6, 3]], "d": 9},
{"s0": 6450.0, "s1": 6472.0, "sd": 1, "h": 5.4, "c": "#e6e0d4", "j": "j", "k": "t", "r": "#8a6a58", "S": [["", "#c8202a", "#ffffff", 0.25, 0.75, 3.9, 5.3]], "d": 17},
{"s0": 6495.0, "s1": 6504.0, "sd": 1, "h": 4.4, "c": "#c81e24", "j": "x", "g": "x", "dep": 0.4, "d": 12, "x": "vagas"},
{"s0": 6570.0, "s1": 6596.0, "sd": 1, "h": 4.4, "c": "#c81e24", "j": "x", "S": [["MARTA LANCHES", "#c81e24", "#ffffff", 0.18, 0.78, 3, 4.3]], "x": "brahma", "gc": "#3a2a26", "d": 9.6},
{"s0": 6599.0, "s1": 6608.0, "sd": 1, "h": 5, "c": "#f2f2f4", "j": "x", "g": "x", "dep": 0.4, "d": 11, "x": "placaroxa"},
{"s0": 6615.0, "s1": 6628.0, "sd": 1, "h": 8.6, "c": "#eef0f4", "n": 1, "j": "j", "S": [["PANIFICADORA", "#6a2438", "#ffffff", 0.05, 0.95, 3.1, 5]], "a": "#c8482a", "d": 14},
{"s0": 6656.0, "s1": 6678.0, "sd": 1, "h": 5.4, "c": "#1f4fb8", "j": "x", "k": "t", "r": "#8a7a6c", "S": [["MEC LANCHES", "#1f4fb8", "#ffffff", 0.1, 0.7, 2.6, 3.8]], "d": 13},
{"s0": 6680.0, "s1": 6686.0, "sd": 1, "h": 4, "c": "#f4f4f2", "j": "x", "g": "v", "d": 13},
{"s0": 7102.0, "s1": 7140.0, "sd": 1, "h": 8, "c": "#7a828c", "n": 1, "j": "j", "a": "#4a5058", "S": [["", "#c8303a", "#ffffff", 0.62, 0.98, 3.2, 4.4]], "d": 24},
{"s0": 7142.0, "s1": 7152.0, "sd": 1, "h": 7.4, "c": "#a82a34", "j": "x", "g": "g", "d": 26},
{"s0": 7154.0, "s1": 7170.0, "sd": 1, "h": 7.6, "c": "#b4bcc4", "n": 1, "j": "j", "a": "#8a929a", "g": "d", "d": 16},
{"s0": 7184.0, "s1": 7222.0, "sd": 1, "h": 7.6, "c": "#c85a2a", "j": "x", "k": "p", "tc": "#c85a2a", "x": "obra", "d": 16, "dep": 16},
{"s0": 7230.0, "s1": 7248.0, "sd": 1, "h": 5.6, "c": "#e8c878", "j": "j", "k": "c", "r": "#b0563a", "d": 24},
{"s0": 7272.0, "s1": 7288.0, "sd": 1, "h": 5.4, "c": "#f0e2b8", "j": "j", "k": "c", "r": "#7a4a38", "d": 19},
{"s0": 7303.0, "s1": 7321.0, "sd": 1, "h": 5.8, "c": "#c44a50", "j": "j", "k": "c", "r": "#8a4a34", "d": 17, "x": "branco"},
{"s0": 7344.0, "s1": 7378.0, "sd": 1, "h": 7.4, "c": "#25282c", "j": "x", "x": "matjb", "g": "v", "gc": "#3a3f36", "d": 17},
{"s0": 7382.0, "s1": 7398.0, "sd": 1, "h": 7.6, "c": "#f4f4f0", "n": 1, "j": "j", "a": "#3a7a4a", "S": [["FRUTEIRA", "#f2f2ea", "#2f8a3a", 0.1, 0.6, 3.2, 4.5]], "d": 15},
{"s0": 7472.0, "s1": 7490.0, "sd": 1, "h": 4.6, "c": "#d8d4cc", "j": "j", "k": "c", "r": "#c8c8c4", "d": 22},
{"s0": 7494.0, "s1": 7516.0, "sd": 1, "h": 4.4, "c": "#e0b8a0", "j": "j", "k": "c", "r": "#b0563a", "d": 24},
{"s0": 7592.0, "s1": 7608.0, "sd": 1, "h": 4.6, "c": "#a8b0c0", "j": "j", "k": "c", "r": "#7a8088", "d": 26},
{"s0": 998.5, "s1": 1019.5, "sd": 1, "h": 9.6, "c": "#ffffff", "j": "x", "g": "x", "x": "pref1", "d": 12.5, "dep": 18},
{"s0": 1019.5, "s1": 1024.5, "sd": 1, "h": 8.6, "c": "#f4f6f7", "j": "x", "g": "x", "x": "pref2", "d": 14, "dep": 14},
{"s0": 1024.5, "s1": 1031.0, "sd": 1, "h": 12.6, "c": "#bd5f2e", "j": "x", "g": "x", "x": "pref3", "d": 11.6, "dep": 16},
{"s0": 1031.0, "s1": 1048.0, "sd": 1, "h": 11.6, "c": "#ffffff", "j": "x", "g": "x", "x": "pref4", "d": 12.2, "dep": 18},
{"s0": 992.5, "s1": 998.0, "sd": 1, "h": 9.5, "c": "#ffffff", "j": "x", "g": "x", "x": "bandeiras", "d": 10.6, "dep": 0.3},
{"s0": 6054.0, "s1": 6065.5, "sd": -1, "h": 3.3, "c": "#f2f4f2", "j": "x", "g": "x", "x": "viasul", "dep": 2.6, "d": 13},
{"s0": 6067.0, "s1": 6078.5, "sd": -1, "h": 3.3, "c": "#f2f4f2", "j": "x", "g": "x", "x": "viasul", "dep": 2.6, "d": 17},
{"s0": 6080.0, "s1": 6091.5, "sd": -1, "h": 3.3, "c": "#f2f4f2", "j": "x", "g": "x", "x": "viasul", "dep": 2.6, "d": 13},
{"s0": 6104.0, "s1": 6110.0, "sd": -1, "h": 3.2, "c": "#f2b81e", "j": "x", "k": "q", "g": "x", "x": "maquina", "dep": 2.4, "d": 27},
{"s0": 6122.0, "s1": 6128.0, "sd": -1, "h": 3.2, "c": "#f2b81e", "j": "x", "k": "q", "g": "x", "x": "maquina", "dep": 2.4, "d": 25},
{"s0": 6144.0, "s1": 6149.0, "sd": -1, "h": 3.2, "c": "#f2b81e", "j": "x", "k": "q", "g": "x", "x": "maquina", "dep": 2.4, "d": 28},
{"s0": 6158.0, "s1": 6164.0, "sd": -1, "h": 3.2, "c": "#f2b81e", "j": "x", "k": "q", "g": "x", "x": "maquina", "dep": 2.4, "d": 28}];
const SV6=[[286, 301, 1, 25, "#e4e4e0", 44, "#f4f4f2", 1], [370, 391, 1, 34, "#3a78b8", 41, "#f4f6f8", 1], [392, 413, 1, 44, "#3f7f8f", 45, "#d9c9a8", 1], [412, 429, 1, 30, "#f2f2f0", 42, "#2d5fa8", 1], [430, 447, 1, 46, "#2c6070", 40, "#cfd8dc", 1], [446, 481, 1, 36, "#3a4a58", 46, "#eceae4", 1], [2148, 2167, -1, 8, "#f4f4f2", 29, "#1f3fb8", 1], [2166, 2197, -1, 14, "#efe8dc", 29, "#141414", 1], [2196, 2227, -1, 8, "#f7f7f5", 29, "#cc1f2a", 1], [2226, 2257, -1, 8, "#e9e9e6", 29, "#1c1c1f", 1], [2256, 2285, -1, 8, "#f4f4f2", 29, "#d42a2a", 1], [2284, 2311, -1, 8, "#f4f4f2", 29, "#1f9ad8", 1], [2352, 2385, -1, 9, "#2e3036", 29, "#141414", 1], [2438, 2471, -1, 7, "#f7f7f5", 29, "#3a3c42", 1], [100, 201, 1, 42, "#2a5aa8", 23, "#f4f6f8", 1], [204, 227, 1, 5, "#d63a7a", 0, "#d63a7a"], [228, 241, 1, 48, "#f2f2f0", 2, "#9aa0a6", 1], [240, 273, 1, 21, "#f4f4f2", 25, "#3aa04a", 1], [272, 287, 1, 9, "#f4f4f2", 0, "#1f3f9a"], [286, 301, 1, 10, "#f4f4f2", 0, "#3a3a3a"], [300, 371, 1, 46, "#2d5fa8", 23, "#d9c9a8"], [430, 447, 1, 30, "#3f7f8f", 23, "#cfd8dc", 1], [446, 481, 1, 15, "#eeeeea", 2, "#ffd23f"], [240, 263, -1, 12, "#e6dccb", 0, "#8a6a3a"], [262, 285, -1, 12, "#d8d2c4", 0, "#3a7a4a"], [284, 301, -1, 10, "#1f2a4a", 3, "#1f2a4a"], [2148, 2159, -1, 8, "#f4f1ea", 0, "#c2468a"], [2148, 2169, 1, 7, "#3a3a40", 0, "#141414"], [2216, 2233, -1, 8, "#17171a", 0, "#c9a23a"], [300, 339, -1, 10, "#ebe3cf", 17, "#1f4fb8", 1], [2228, 2253, 1, 8.5, "#f6f6f4", 19, "#1f3f9a", 1], [2252, 2291, 1, 7.5, "#d9603a", 18, "#f4f4f4", 1], [72, 99, -1, 6, "#2547b8", 0, "#ffffff"], [72, 99, 1, 9, "#e8562a", 0, "#ffffff"], [370, 429, -1, 13, "#efe6d2", 17, "#1f4fb8", 1], [370, 429, 1, 4.5, "#f4f4f4", 0, "#3aa04a"], [2412, 2453, 1, 16, "#d8202a", 10, "#1f4fb8"], [2268, 2327, -1, 2.4, "#bdb6a6", 0, "#555555", 1], [2268, 2327, 1, 8, "#efe6d2", 0, "#d42a2a"], [0, 71, -1, 8, "#cfcac2", 3, "#e8762a"], [0, 71, 1, 5, "#f2efe8", 0, "#9c4a32"], [100, 201, -1, 4.5, "#e8c23a", 0, "#b5452c", 1], [100, 201, 1, 30, "#3e6fa8", 2, "#2b5fc8"], [200, 241, -1, 4.5, "#e8c23a", 0, "#b5452c", 1], [240, 301, -1, 14, "#8fb3b8", 0, "#2aa7a0"], [200, 255, 1, 40, "#3a5f8f", 2, "#c2185b"], [254, 299, 1, 10, "#f4f4f2", 0, "#3a3f48"], [338, 371, -1, 11, "#f2efe8", 17, "#1f4fb8", 1], [300, 371, 1, 14, "#e8dfc8", 0, "#2b2b2b"], [430, 481, -1, 16, "#f4f4f2", 17, "#1f4fb8", 1], [430, 481, 1, 12, "#c9ccd0", 3, "#ffd23f"], [2232, 2267, -1, 8, "#1f6fd8", 0, "#3aa04a"], [2168, 2269, -1, 9, "#f4f4f4", 0, "#cc1f2a"], [2168, 2269, 1, 8, "#f4f4f4", 0, "#1f4fb8"], [2328, 2429, -1, 8, "#3c3f45", 3, "#222222"], [2328, 2429, 1, 9, "#7e8794", 0, "#1f4fb8"], [536, 587, -1, 26, "#3a4468", 2, "#2f9a4a"], [536, 587, 1, 10, "#d8cdb8", 3, "#1e1e1e"], [596, 661, -1, 14, "#e3d6bf", 2, "#3a3a3a"], [596, 661, 1, 12, "#cdbf9f", 0, "#1e1e1e"], [666, 721, -1, 5.4, "#f2c230", 15, "#1f4fb8"], [672, 723, 1, 7, "#e8c890", 0, "#8a6a3a"], [812, 849, -1, 5, "#3a3d42", 0, "#f2c230"], [812, 849, 1, 9, "#e6dcc6", 0, "#141414"], [1290, 1345, -1, 6, "#f0e6c0", 0, "#f4f4f2"], [1196, 1237, -1, 8, "#f0c860", 0, "#f4f4f2"], [480, 525, -1, 1.8, "#6f7a6a", 0, "#555555", 1], [480, 525, 1, 9, "#ece4cf", 0, "#d42a2a"], [854.0, 884.0, -1, 5, "#e8ecf0", 0, "#1f4fa8", 1], [892.0, 972.0, -1, 8, "#f0f2f4", 3, "#2a3038", 1], [862.0, 917.0, 1, 14, "#2f6fb8", 3, "#f4f6f8", 1], [917.0, 982.0, 1, 14, "#a8643a", 2, "#d42a2a", 0], [992.0, 1014.0, -1, 6, "#a8adb2", 0, "#3a3f46", 0], [1016.0, 1042.0, -1, 6, "#f0d070", 5, "#a4553a", 1], [1067.0, 1093.0, -1, 9, "#4a4f56", 3, "#f4f4f2", 0], [1058.0, 1094.0, 1, 18, "#eceef0", 2, "#8a9098", 1], [1106.0, 1136.0, 1, 7, "#c4c8cc", 3, "#3a3f46", 1], [1274.0, 1300.0, -1, 8, "#c4c4c0", 0, "#c8202a", 0], [1300.0, 1328.0, -1, 8, "#8a8f5a", 3, "#4a5030", 1], [1370.0, 1396.0, -1, 14, "#f2f2f0", 2, "#a08050", 1], [1396.0, 1442.0, -1, 8, "#f0c84a", 5, "#8a4a2a", 0], [1374.0, 1442.0, 1, 8, "#f2d470", 5, "#b8622a", 0], [1502.0, 1572.0, -1, 16, "#e6dccb", 2, "#4f8f94", 0], [1502.0, 1572.0, 1, 9, "#f4f1ea", 0, "#1f7a5a", 0], [1582.0, 1662.0, -1, 7, "#d8c4a0", 0, "#b8312f", 0], [1582.0, 1662.0, 1, 24, "#d9dbdc", 2, "#2a5aa0", 0], [1672.0, 1762.0, -1, 28, "#4a7a94", 45, "#e8e4da", 1], [1672.0, 1762.0, 1, 8, "#f2c230", 0, "#1d1d1f", 0], [1772.0, 1852.0, -1, 8, "#eef1f4", 3, "#1f4fb8", 0], [1772.0, 1852.0, 1, 14, "#e3d6bf", 2, "#8a6a3a", 0], [1862.0, 1942.0, -1, 20, "#f2f2f0", 42, "#6f7f74", 0], [1862.0, 1942.0, 1, 9, "#c8d0d4", 0, "#d86a3a", 0], [1952.0, 2042.0, -1, 8, "#e8b4b8", 5, "#b8312f", 0], [1952.0, 2042.0, 1, 26, "#3a4a58", 46, "#eceae4", 1], [2052.0, 2132.0, -1, 14, "#efe6c8", 2, "#2f8a6a", 0], [2052.0, 2132.0, 1, 8, "#8d9196", 0, "#f2c230", 0], [7687.0, 8240.0, -1, 4, "#a4553a", 5, "#7a3a2a", 1], [7687.0, 8240.0, 1, 4, "#a4553a", 5, "#7a3a2a", 1]];
const SIGNS6=[["PANVAL", 2150, -1, "#1f3fb8", "#ffffff", 3.7, 1.4, 16], ["FLORA ELIEL", 2180, -1, "#141414", "#ffffff", 3.7, 1.1, 16], ["MANJUÁ", 2240, -1, "#1c1c1f", "#e8d9a8", 3.7, 1.4, 16], ["LOJAS BENITO", 2270, -1, "#d42a2a", "#ffffff", 3.7, 1.4, 16], ["BOTOCLÍNICA", 2450, -1, "#3a3c42", "#ffffff", 3.6, 1, 16], ["ESQUADRO", 2480, -1, "#ffffff", "#2a4fa8", 3.7, 1.1, 16], ["SORVETES", 214, 1, "#d63a7a", "#ffffff", 3.2, 1.3, 20], ["SAPATÊNIS.COM", 296, 1, "#1e1e1e", "#ffffff", 3, 1, 16], ["ESTRELA MODAS", 308, 1, "#e8e4dc", "#c8202a", 3.1, 1.2, 20], ["O GRANDE PASTEL", 266, -1, "#3a7a4a", "#ffffff", 2.9, 1.2, 16], ["CAMISARIA", 292, -1, "#1f2a4a", "#ffffff", 3, 1.3, 16], ["OURO PHONE", 2148, 1, "#141414", "#e8e0c8", 3.6, 1.2, 30], ["LOJA PARISI", 2156, 1, "#8a8f96", "#ffffff", 3.6, 1.2, 30], ["SAFIRA", 2166, 1, "#f4f4f2", "#1f7a3a", 3.6, 1.1, 30], ["REGRA", 30, -1, "#e8762a", "#ffffff"], ["TRICARRO", 88, -1, "#1f3f9a", "#ffd23f", 2.9, 1.2, 35], ["INSTITUTO MESCLA", 84, 1, "#e8562a", "#ffffff"], ["DA IOLANDA", 96, 1, "#1e1e1e", "#7ad07a", 2.9, 1.2, 35], ["ESTACIONAMENTO ZANIS", 170, -1, "#e8c23a", "#141414", 1.3, 1.1, 35], ["MAYA ÓTICA", 262, -1, "#ffd23f", "#1e1e1e", 2.9, 1.15, 35], ["HEMOVIDA", 340, -1, "#ffffff", "#d42a2a"], ["AVENTURA", 326, 1, "#e8e4dc", "#3a3a3a", 2.9, 1.15, 35], ["CENTRO OFFICE", 440, 1, "#c9ccd0", "#2a2a2a"], ["HFARMÁCIA", 452, 1, "#ffd23f", "#1f3f9a"], ["MULTICRED", 466, 1, "#2a2f3a", "#ffffff"], ["PONTO BARATO", 2178, 1, "#ffffff", "#d42a2a"], ["MANU CELL", 2194, 1, "#1f3f9a", "#ffffff"], ["MILÃO", 2302, 1, "#ffffff", "#e8a21a"], ["INTERNET", 2362, -1, "#1f3f9a", "#ffffff"], ["GERAL CELL", 2370, -1, "#141414", "#ffffff"], ["DOCE FRAMBOESA+", 2390, 1, "#d42a2a", "#ffffff"], ["ESQUADRO", 8, -1, "#ffffff", "#1f3f9a"], ["VALEIRO", 44, -1, "#d42a2a", "#ffffff", 2.9, 1.1], ["PET TERRA", 80, 1, "#e2571f", "#ffffff"], ["TCHÊ CELULARES", 236, -1, "#f07a1a", "#ffffff"], ["MARFINO", 258, -1, "#141414", "#ffffff"], ["SAÚDE 70+ RS", 318, -1, "#ffffff", "#1f7a3a"], ["PARCEIRO", 310, 1, "#ffd23f", "#1f3f9a"], ["DIAMANTE TOWER", 334, 1, "#2a2f3a", "#e8e8e8", 3, 1.3], ["HOSPITAL BRUNO BEM · ATENDIMENTO 24H", 398, -1, "#ffffff", "#1f3f9a", 2.95, 0.75], ["FRAGRÂNCIA", 404, 1, "#3aa04a", "#ffffff"], ["TECA ART", 480, 1, "#1f8a4a", "#ffffff"], ["TOM", 2224, 1, "#1f3f9a", "#ffffff"], ["LOJAS DECKER", 2240, 1, "#1f3f9a", "#ffffff", 3.15, 1.5], ["IMEX", 2268, 1, "#1f4fb8", "#ffffff", 3.9, 1.1], ["FARMÁCIA", 2294, -1, "#1f9a9a", "#ffffff"], ["VITA FARMÁCIAS", 2314, 1, "#d42a2a", "#ffffff"], ["AFQ RACING", 2374, -1, "#3c3f45", "#ffffff"], ["SEBRAS", 2384, 1, "#1f4fb8", "#ffffff"], ["BENITO", 2430, 1, "#d8202a", "#ffffff", 11.6, 3.4], ["ALMINHA", 2452, -1, "#ffffff", "#141414"], ["AVATÃ", 2464, -1, "#1f9a7a", "#ffffff"], ["OUTLET", 2476, -1, "#d42a2a", "#ffffff"], ["SORRISO FÁCIL", 2460, 1, "#1f6fd8", "#ffffff"], ["KM COSMÉTICOS", 2472, 1, "#2a2f3a", "#ffffff"], ["AICELL", 2480, 1, "#3c3f45", "#ffffff"], ["LEBIS", 562, -1, "#2f9a4a", "#ffffff", 3.6, 1.3, 30], ["PURINHA", 562, 1, "#d8cdb8", "#b8261f", 3.8, 1.4, 30], ["IPIRAMA", 694, -1, "#f2c230", "#1f4fb8", 4.2, 1.2, 40], ["TUDO EM SEMENTES", 506, 1, "#d42a2a", "#ffffff"], ["DALCÉLIS", 518, 1, "#ffffff", "#141414"], ["TECA ART", 486, 1, "#1f8a4a", "#ffffff"], ["UBS CENTRO", 870.0, -1, "#1f4fa8", "#ffffff", 3.0, 1.25, 22], ["XARRUA", 1176.0, -1, "#1f7a3a", "#ffffff", 3.0, 1.25, 22]];
const PROPS6=[["umtotem", 244, 8.6, 1.7], ["tree", 241, 588, 5.6, "xy"], ["tree", 261, 580, 5.8, "xy"], ["tree", 211, 621, 5.9, "xy"], ["tree", 239, 577, 4.2, "xy"], ["tree", 243, 625, 5.1, "xy"], ["tree", 255, 639, 4.4, "xy"], ["tree", 216, 585, 5.5, "xy"], ["tree", 212, 596, 4.3, "xy"], ["tree", 255, 630, 4, "xy"], ["tree", 269, 618, 4.4, "xy"], ["tree", 260, 570, 4.6, "xy"], ["tree", 266, 593, 5.4, "xy"], ["tree", 211, 585, 5.4, "xy"], ["tree", 258, 569, 4.6, "xy"], ["tree", 239, 633, 4.3, "xy"], ["tree", 217, 631, 5.2, "xy"], ["tree", 205, 608, 4.7, "xy"], ["tree", 220, 591, 5, "xy"], ["tree", 228, 613, 5.4, "xy"], ["tree", 201, 587, 4, "xy"], ["tree", 246, 578, 4, "xy"], ["tree", 260, 610, 5.2, "xy"], ["church", 293, 574, 9, "xy"], ["church", 301, 592, 9, "xy"], ["torre", 876.0, -30, 5], ["torre", 5982.0, -26, 6], ["torre", 6006.0, -34, 7], ["torre", 6030.0, -28, 6], ["charrua", 1171.0, -15, 15], ["arau", 3080.0, -16, 9], ["arau", 3088.0, -22, 10], ["arau", 4330.0, 15, 10], ["arau", 4342.0, 22, 11], ["arau", 4354.0, 14, 9], ["arau", 5921.0, 17, 11], ["arau", 5930.0, 24, 9], ["igreja6", 5168.0, 24, 12], ["cruz6", 5214.0, 13, 3], ["jbplaca", 7704.0, -9.5, 6], ["gate6", 7752.0, 0, 22], ["jbmapa", 7764.0, 7.4, 3.2], ["jbseta", 7780.0, -7.2, 1.7], ["escult", 7776.0, -10, 2.4], ["escult", 7816.0, 10.5, 2.4], ["banco6", 7798.0, 8.4, 2.4], ["banco6", 7812.0, -8.4, 2.4], ["jbseta", 7932.0, 7, 1.7], ["banco6", 7944.0, 7.6, 2.4], ["banco6", 7962.0, 7.4, 2.4], ["banco6", 8022.0, 7.6, 2.4], ["banco6", 8048.0, 7.6, 2.4], ["escult", 8070.0, -8.6, 2.4], ["jbmapa", 8082.0, 7.2, 3.2], ["jbseta", 8136.0, -7, 1.7], ["banco6", 8610.0, 8.4, 2.4], ["certel", 2670.0, -13, 8], ["br100", 6399.0, 14, 14], ["br100", 6414.0, 19, 14], ["br000", 6424.0, 15, 14], ["br100", 6489.0, -17, 14], ["jcar2", 882.0, -6.2, 4.2], ["jcar0", 899.0, -6.2, 4.2], ["jcar1", 916.0, -6.2, 4.2], ["jcar1", 933.0, -6.2, 4.2], ["jcar2", 950.0, -6.2, 4.2], ["jcar0", 967.0, -6.2, 4.2], ["jcar0", 984.0, -6.2, 4.2], ["jcar1", 1274.0, 6.4, 4.2], ["jcar0", 1283.0, 6.4, 4.2], ["jcar2", 1294.0, 6.4, 4.2], ["jcar2", 1307.0, 6.4, 4.2], ["jcar1", 1320.0, 6.4, 4.2], ["jcar0", 1333.0, 6.4, 4.2], ["jcar0", 1346.0, 6.4, 4.2], ["jcar2", 1359.0, 6.4, 4.2], ["jcar2", 1392.0, -7, 4.2], ["jcar2", 1407.0, -7, 4.2], ["jcar2", 1422.0, -7, 4.2], ["jcar2", 1437.0, -7, 4.2], ["jcar2", 1452.0, -7, 4.2], ["jcar2", 1467.0, -7, 4.2], ["jcar1", 2530.0, 7.6, 4.2], ["jcar0", 2542.0, 7.6, 4.2], ["jcar2", 2554.0, 7.6, 4.2], ["jcar1", 2566.0, 7.6, 4.2], ["jcar0", 2868.0, -13, 4.2], ["jcar1", 2877.0, -13, 4.2], ["jcar2", 2886.0, -13, 4.2], ["jcar0", 2895.0, -13, 4.2], ["jcar1", 2904.0, -13, 4.2], ["jcar2", 2913.0, -13, 4.2], ["jcar0", 2922.0, -13, 4.2], ["jcar0", 3388.0, -14, 4.2], ["jcar1", 3397.0, -14, 4.2], ["jcar2", 3406.0, -14, 4.2], ["jcar0", 3415.0, -14, 4.2], ["jcar1", 3424.0, -14, 4.2], ["jcar1", 3608.0, 11, 4.2], ["jcar2", 3617.0, 11, 4.2], ["jcar0", 3626.0, 11, 4.2], ["jcar1", 3635.0, 11, 4.2], ["jcar2", 3644.0, 11, 4.2], ["jcar0", 3653.0, 11, 4.2], ["jcar1", 5036.0, 7.4, 4.2], ["jcar0", 5048.0, 7.4, 4.2], ["jcar2", 5060.0, 7.4, 4.2], ["jcar1", 5072.0, 7.4, 4.2], ["jcar0", 5084.0, 7.4, 4.2], ["jcar1", 5116.0, -7.4, 4.2], ["jcar0", 5129.0, -7.4, 4.2], ["jcar2", 5142.0, -7.4, 4.2], ["jcar2", 5155.0, -7.4, 4.2], ["jcar1", 6239.0, 15, 4.2], ["jcar2", 6247.0, 15, 4.2], ["jcar2", 6255.0, 15, 4.2], ["jcar0", 6263.0, 15, 4.2], ["jcar1", 6271.0, 15, 4.2], ["jcar1", 6279.0, 15, 4.2], ["jcar1", 6554.0, -16, 4.2], ["jcar2", 6562.0, -16, 4.2], ["jcar2", 6570.0, -16, 4.2], ["jcar0", 6578.0, -16, 4.2], ["jcar1", 6586.0, -16, 4.2], ["jcar1", 6594.0, -16, 4.2], ["jcar2", 6602.0, -16, 4.2], ["jcar0", 6610.0, -16, 4.2], ["jcar0", 7480.0, -9, 4.2], ["jcar0", 7488.0, -9, 4.2], ["jcar1", 7496.0, -9, 4.2], ["jcar2", 7504.0, -9, 4.2], ["jcar2", 7512.0, -9, 4.2], ["jcar1", 7620.0, -16, 4.2], ["jcar2", 7628.0, -16, 4.2], ["jcar0", 7636.0, -16, 4.2], ["jcar0", 7644.0, -16, 4.2], ["poste6", 2520.0, 6.9, 2.1], ["poste6", 2557.0, 6.9, 2.1], ["poste6", 2594.0, 6.9, 2.1], ["poste6", 2631.0, 6.9, 2.1], ["poste6", 2668.0, 6.9, 2.1], ["poste6", 2705.0, 6.9, 2.1], ["poste6", 2740.0, 6.9, 2.1], ["poste6", 2777.0, 6.9, 2.1], ["poste6", 2814.0, 6.9, 2.1], ["poste6", 2851.0, 6.9, 2.1], ["poste6", 2888.0, 6.9, 2.1], ["poste6", 2925.0, 6.9, 2.1], ["poste6", 2962.0, 6.9, 2.1], ["poste6", 2999.0, 6.9, 2.1], ["poste6", 3036.0, 6.9, 2.1], ["poste6", 3073.0, 6.9, 2.1], ["poste6", 3110.0, 6.9, 2.1], ["poste6", 3147.0, 6.9, 2.1], ["poste6", 3184.0, 6.9, 2.1], ["poste6", 3221.0, 6.9, 2.1], ["poste6", 3258.0, 6.9, 2.1], ["poste6", 3295.0, 6.9, 2.1], ["poste6", 3332.0, 6.9, 2.1], ["poste6", 3369.0, 6.9, 2.1], ["poste6", 3406.0, 6.9, 2.1], ["poste6", 3443.0, 6.9, 2.1], ["poste6", 3478.0, 6.9, 2.1], ["poste6", 3515.0, 6.9, 2.1], ["poste6", 3552.0, 6.9, 2.1], ["poste6", 3589.0, 6.9, 2.1], ["poste6", 3618.0, 7.1, 2.1], ["poste6", 3659.0, 7.1, 2.1], ["poste6", 3700.0, 7.1, 2.1], ["poste6", 3741.0, 7.1, 2.1], ["poste6", 3782.0, 7.1, 2.1], ["poste6", 3823.0, 7.1, 2.1], ["poste6", 3864.0, 7.1, 2.1], ["poste6", 3905.0, 7.1, 2.1], ["poste6", 3946.0, 7.1, 2.1], ["poste6", 3987.0, 7.1, 2.1], ["poste6", 4028.0, 7.1, 2.1], ["poste6", 4069.0, 7.1, 2.1], ["poste6", 4110.0, 7.1, 2.1], ["poste6", 4151.0, 7.1, 2.1], ["poste6", 4192.0, 7.1, 2.1], ["poste6", 4233.0, 7.1, 2.1], ["poste6", 4274.0, 7.1, 2.1], ["poste6", 4315.0, 7.1, 2.1], ["poste6", 4356.0, 7.1, 2.1], ["poste6", 4397.0, 7.1, 2.1], ["poste6", 4438.0, 7.1, 2.1], ["poste6", 4479.0, 7.1, 2.1], ["poste6", 4520.0, 7.1, 2.1], ["poste6", 4561.0, 7.1, 2.1], ["poste6", 4602.0, 7.1, 2.1], ["poste6", 4643.0, 7.1, 2.1], ["poste6", 4684.0, 7.1, 2.1], ["poste6", 4725.0, 7.1, 2.1], ["poste6", 4766.0, 7.1, 2.1], ["poste6", 4806.0, 7.1, 2.1], ["poste6", 4846.0, 7.1, 2.1], ["poste6", 4887.0, 7.1, 2.1], ["poste6", 4928.0, 7.1, 2.1], ["poste6", 4969.0, 7.1, 2.1], ["poste6", 5010.0, 7.1, 2.1], ["poste6", 5051.0, 7.1, 2.1], ["poste6", 5092.0, 7.1, 2.1], ["poste6", 5133.0, 7.1, 2.1], ["poste6", 5184.0, -7.1, 2.1], ["poste6", 5219.0, -7.1, 2.1], ["poste6", 5262.0, -7.1, 2.1], ["poste6", 5305.0, -7.1, 2.1], ["poste6", 5348.0, -7.1, 2.1], ["poste6", 5391.0, -7.1, 2.1], ["poste6", 5434.0, -7.1, 2.1], ["poste6", 5477.0, -7.1, 2.1], ["poste6", 5520.0, -7.1, 2.1], ["poste6", 5563.0, -7.1, 2.1], ["poste6", 5606.0, -7.1, 2.1], ["poste6", 5649.0, -7.1, 2.1], ["poste6", 5692.0, -7.1, 2.1], ["poste6", 5735.0, -7.1, 2.1], ["poste6", 5778.0, -7.1, 2.1], ["poste6", 5821.0, -7.1, 2.1], ["poste6", 5864.0, -7.1, 2.1], ["poste6", 5907.0, -7.1, 2.1], ["poste6", 5950.0, -7.1, 2.1], ["poste6", 5993.0, -7.1, 2.1], ["poste6", 6036.0, -7.1, 2.1], ["poste6", 6079.0, -7.1, 2.1], ["poste6", 6122.0, -7.1, 2.1], ["poste6", 6163.0, -7.1, 2.1], ["poste6", 6206.0, -7.1, 2.1], ["poste6", 6249.0, -7.1, 2.1], ["poste6", 6292.0, -7.1, 2.1], ["poste6", 6335.0, -7.1, 2.1], ["poste6", 6378.0, -7.1, 2.1], ["poste6", 6421.0, -7.1, 2.1], ["poste6", 6464.0, -7.1, 2.1], ["poste6", 6507.0, -7.1, 2.1], ["poste6", 6550.0, -7.1, 2.1], ["poste6", 6593.0, -7.1, 2.1], ["poste6", 6636.0, -7.1, 2.1], ["poste6", 6677.0, -7.1, 2.1], ["poste6", 7170.0, 6.9, 2.1], ["poste6", 7213.0, 6.9, 2.1], ["poste6", 7256.0, 6.9, 2.1], ["poste6", 7299.0, 6.9, 2.1], ["poste6", 7342.0, 6.9, 2.1], ["poste6", 7385.0, 6.9, 2.1], ["poste6", 7428.0, 6.9, 2.1], ["poste6", 7471.0, 6.9, 2.1], ["poste6", 7514.0, 6.9, 2.1], ["poste6", 7557.0, 6.9, 2.1], ["poste6", 7600.0, 6.9, 2.1], ["poste6", 7643.0, 6.9, 2.1], ["jcar2", 3000.9, -12.8, 4.2], ["jcar1", 3120.5, -10.8, 4.2], ["jcar1", 3156.5, -10.8, 4.2], ["jcar1", 3322.5, -12.8, 4.2], ["jcar2", 3327.9, -12.8, 4.2], ["jcar1", 3908.5, -11.8, 4.2], ["jcar2", 3913.9, -11.8, 4.2], ["jcar1", 5542.5, -16.8, 4.2], ["jcar2", 5547.9, -16.8, 4.2], ["jcar0", 5553.3, -16.8, 4.2], ["jcar1", 5692.5, -12.8, 4.2], ["jcar2", 5697.9, -12.8, 4.2], ["jcar0", 5703.3, -12.8, 4.2], ["jcar1", 5714.5, -11.8, 4.2], ["jcar2", 5719.9, -11.8, 4.2], ["jcar1", 5734.5, -15.8, 4.2], ["jcar2", 5739.9, -15.8, 4.2], ["jcar0", 5745.3, -15.8, 4.2], ["jcar0", 5756.1, -15.8, 4.2], ["jcar2", 5766.9, -15.8, 4.2], ["jcar1", 5855.5, -9.8, 4.2], ["jcar0", 5866.3, -9.8, 4.2], ["jcar2", 5871.7, -9.8, 4.2], ["jcar0", 5877.1, -9.8, 4.2], ["jcar1", 7312.5, -14.8, 4.2], ["jcar2", 7317.9, -14.8, 4.2], ["jcar0", 7323.3, -14.8, 4.2], ["jcar1", 2584.5, 10.8, 4.2], ["jcar2", 2589.9, 10.8, 4.2], ["jcar0", 2595.3, 10.8, 4.2], ["jcar2", 2600.7, 10.8, 4.2], ["jcar2", 2614.9, 10.8, 4.2], ["jcar2", 2625.7, 10.8, 4.2], ["jcar1", 2650.5, 13.8, 4.2], ["jcar2", 2655.9, 13.8, 4.2], ["jcar2", 2884.9, 11.8, 4.2], ["jcar2", 2895.7, 11.8, 4.2], ["jcar2", 3060.9, 13.8, 4.2], ["jcar2", 3071.7, 13.8, 4.2], ["jcar1", 3218.5, 9.8, 4.2], ["jcar2", 3223.9, 9.8, 4.2], ["jcar1", 3341.5, 12.8, 4.2], ["jcar0", 3352.3, 12.8, 4.2], ["jcar2", 3357.7, 12.8, 4.2], ["jcar1", 5414.5, 15.8, 4.2], ["jcar2", 5419.9, 15.8, 4.2], ["jcar0", 5425.3, 15.8, 4.2], ["jcar0", 5436.1, 15.8, 4.2], ["jcar1", 5694.5, 16.8, 4.2], ["jcar2", 5699.9, 16.8, 4.2], ["jcar0", 5705.3, 16.8, 4.2], ["jcar0", 5716.1, 16.8, 4.2], ["jcar1", 5927.5, 14.8, 4.2], ["jcar1", 6617.5, 10.8, 4.2], ["jcar1", 6658.5, 9.8, 4.2], ["jcar2", 6662.0, 9.8, 4.2], ["jcar0", 6667.3, 9.8, 4.2], ["jcar2", 6672.7, 9.8, 4.2], ["jcar1", 7384.5, 11.8, 4.2], ["jcar2", 7389.9, 11.8, 4.2], ["jcar0", 7395.3, 11.8, 4.2], ["samuf", 7636.0, -8.3, 5.6, "", 2], ["samus", 7649.0, -15.4, 6, "", 2], ["samug", 7672.0, -8.2, 5.6, "", 2], ["treepalm", 7645.0, -17.6, 2.5], ["treepalm", 7652.0, -17.6, 2.5], ["treepalm", 7669.0, -17.6, 2.5], ["treepalm", 7674.0, -17.6, 2.5], ["treepalm", 7678.0, -17.6, 2.5], ["fonte6", -3166, -364, 15, "xy", 1], ["cascata", -3037, -575, 13, "xy", 1], ["orquid6", -3069, -343, 12, "xy"], ["iris6", -3196, -376, 2.6, "xy"], ["iris6", -3186, -374, 2.6, "xy"], ["iris6", -3174, -378, 2.6, "xy"], ["iris6", -3160, -381, 2.6, "xy"], ["iris6", -3148, -383, 2.6, "xy"], ["iris6", -3209, -346, 2.6, "xy"], ["iris6", -3209, -360, 2.6, "xy"], ["canteiro6", 7760.0, -6.1, 4.2], ["canteiro6", 7766.0, 6.1, 4.2], ["canteiro6", 7772.0, -6.1, 4.2], ["canteiro6", 7778.0, 6.1, 4.2], ["canteiro6", 7784.0, -6.1, 4.2], ["canteiro6", 7790.0, 6.1, 4.2], ["canteiro6", 7796.0, -6.1, 4.2], ["canteiro6", 7802.0, 6.1, 4.2], ["canteiro6", 7808.0, -6.1, 4.2], ["canteiro6", 7814.0, 6.1, 4.2], ["canteiro6", 7820.0, -6.1, 4.2], ["canteiro6", 7826.0, 6.1, 4.2], ["canteiro6", 7830.0, -6.1, 4.2], ["agap6", 7912.0, -6.4, 1.8], ["agap6", 7941.0, 6.4, 1.8], ["agap6", 7972.0, -6.4, 1.8], ["agap6", 8003.0, 6.4, 1.8], ["agap6", 8034.0, -6.4, 1.8], ["agap6", 8065.0, 6.4, 1.8], ["agap6", 8096.0, -6.4, 1.8], ["agap6", 8127.0, 6.4, 1.8], ["pedra60", 7837.0, -5.3, 0.7], ["pedra61", 7850.0, 6.4, 1.18], ["pedra62", 7863.0, 5.96, 0.86], ["pedra60", 7876.0, -5.52, 1.3399999999999999], ["pedra61", 7889.0, 6.62, 1.02], ["pedra62", 7902.0, 6.18, 0.7], ["pedra60", 7915.0, -5.74, 1.18], ["pedra61", 7926.0, 5.3, 0.86], ["pedra62", 7939.0, 6.4, 1.3399999999999999], ["pedra60", 7952.0, -5.96, 1.02], ["pedra61", 7965.0, 5.52, 0.7], ["pedra62", 7978.0, 6.62, 1.18], ["pedra60", 7991.0, -6.18, 0.86], ["pedra61", 8004.0, 5.74, 1.3399999999999999], ["pedra62", 8017.0, 5.3, 1.02], ["pedra60", 8030.0, -6.4, 0.7], ["pedra61", 8043.0, 5.96, 1.18], ["pedra62", 8056.0, 5.52, 0.86], ["pedra60", 8069.0, -6.62, 1.3399999999999999], ["pedra61", 8082.0, 6.18, 1.02], ["pedra62", 8095.0, 5.74, 0.7], ["pedra60", 8108.0, -5.3, 1.18], ["pedra61", 8121.0, 6.4, 0.86], ["pedra62", 8134.0, 5.96, 1.3399999999999999], ["pedra60", 8147.0, -5.52, 1.02], ["pedra61", 8160.0, 6.62, 0.7], ["pedra62", 8173.0, 6.18, 1.18], ["pedra60", 8186.0, -5.74, 0.86], ["pedra61", 8199.0, 5.3, 1.3399999999999999], ["pedra62", 8212.0, 6.4, 1.02], ["pedra60", 8225.0, -5.96, 0.7], ["pedra61", 8238.0, 5.52, 1.18], ["pedra62", 8251.0, 6.62, 0.86], ["pedra60", 8264.0, -6.18, 1.3399999999999999], ["pedra61", 8277.0, 5.74, 1.02], ["pedra62", 8288.0, 5.3, 0.7], ["pedra60", 8301.0, -6.4, 1.18], ["pedra61", 8314.0, 5.96, 0.86], ["pedra62", 8327.0, 5.52, 1.3399999999999999], ["pedra60", 8340.0, -6.62, 1.02], ["pedra61", 8353.0, 6.18, 0.7], ["pedra62", 8366.0, 5.74, 1.18], ["pedra60", 8377.0, -5.3, 0.86], ["pedra61", 8390.0, 6.4, 1.3399999999999999], ["pedra62", 8403.0, 5.96, 1.02], ["pedra60", 8416.0, -5.52, 0.7], ["pedra61", 8429.0, 6.62, 1.18], ["pedra62", 8442.0, 6.18, 0.86], ["pedra60", 8455.0, -5.74, 1.3399999999999999], ["pedra61", 8468.0, 5.3, 1.02], ["pedra62", 8481.0, 6.4, 0.7], ["pedra60", 8494.0, -5.96, 1.18], ["pedra61", 8507.0, 5.52, 0.86], ["pedra62", 8520.0, 6.62, 1.3399999999999999], ["pedra60", 8533.0, -6.18, 1.02], ["pedra61", 8544.0, 5.74, 0.7], ["pedra62", 8557.0, 5.3, 1.18], ["pedra60", 8570.0, -6.4, 0.86], ["pedra61", 8583.0, 5.96, 1.3399999999999999], ["pedra62", 8596.0, 5.52, 1.02], ["pedra60", 8609.0, -6.62, 0.7], ["pedra61", 8622.0, 6.18, 1.18], ["pedra62", 8635.0, 5.74, 0.86], ["pedra60", 8648.0, -5.3, 1.3399999999999999], ["pedra61", 8661.0, 6.4, 1.02], ["pedra62", 8674.0, 5.96, 0.7], ["pedra60", 8687.0, -5.52, 1.18], ["pedra61", 8700.0, 6.62, 0.86], ["pedra62", 8713.0, 6.18, 1.3399999999999999], ["pedra60", 8726.0, -5.74, 1.02], ["pedra61", 8739.0, 5.3, 0.7], ["pedra62", 8752.0, 6.4, 1.18], ["pedra60", 8765.0, -5.96, 0.86], ["pedra61", 8778.0, 5.52, 1.3399999999999999], ["pedrisco6", 7756.0, -4.1, 0.55], ["pedrisco6", 7763.0, -0.44457831325301206, 0.55], ["pedrisco6", 7770.0, 3.2108433734939754, 0.55], ["pedrisco6", 7777.0, -1.3337349397590361, 0.55], ["pedrisco6", 7784.0, 2.321686746987951, 0.55], ["pedrisco6", 7791.0, -2.2228915662650603, 0.55], ["pedrisco6", 7798.0, 1.4325301204819272, 0.55], ["pedrisco6", 7805.0, -3.112048192771084, 0.55], ["pedrisco6", 7812.0, 0.543373493975904, 0.55], ["pedrisco6", 7819.0, -4.001204819277108, 0.55], ["pedrisco6", 7826.0, -0.34578313253012066, 0.55], ["pedrisco6", 7831.0, 3.3096385542168676, 0.55], ["pedrisco6", 7838.0, -1.2349397590361444, 0.55], ["pedrisco6", 7845.0, 2.4204819277108434, 0.55], ["pedrisco6", 7852.0, -2.1240963855421686, 0.55], ["pedrisco6", 7859.0, 1.5313253012048191, 0.55], ["pedrisco6", 7866.0, -3.013253012048193, 0.55], ["pedrisco6", 7873.0, 0.6421686746987949, 0.55], ["pedrisco6", 7880.0, -3.902409638554216, 0.55], ["pedrisco6", 7887.0, -0.24698795180722877, 0.55], ["pedrisco6", 7894.0, 3.4084337349397584, 0.55], ["pedrisco6", 7901.0, -1.1361445783132529, 0.55], ["pedrisco6", 7908.0, 2.519277108433735, 0.55], ["pedrisco6", 7915.0, -2.025301204819277, 0.55], ["pedrisco6", 7922.0, 1.6301204819277109, 0.55], ["pedrisco6", 7927.0, -2.9144578313253007, 0.55], ["pedrisco6", 7934.0, 0.7409638554216867, 0.55], ["pedrisco6", 7941.0, -3.803614457831325, 0.55], ["pedrisco6", 7948.0, -0.14819277108433737, 0.55], ["pedrisco6", 7955.0, 3.50722891566265, 0.55], ["pedrisco6", 7962.0, -1.0373493975903616, 0.55], ["pedrisco6", 7969.0, 2.618072289156626, 0.55], ["pedrisco6", 7976.0, -1.9265060240963852, 0.55], ["pedrisco6", 7983.0, 1.728915662650602, 0.55], ["pedrisco6", 7990.0, -2.8156626506024094, 0.55], ["pedrisco6", 7997.0, 0.8397590361445787, 0.55], ["pedrisco6", 8004.0, -3.7048192771084336, 0.55], ["pedrisco6", 8011.0, -0.04939759036144594, 0.55], ["pedrisco6", 8018.0, 3.606024096385542, 0.55], ["pedrisco6", 8025.0, -0.9385542168674696, 0.55], ["pedrisco6", 8032.0, 2.716867469879518, 0.55], ["pedrisco6", 8039.0, -1.8277108433734939, 0.55], ["pedrisco6", 8046.0, 1.8277108433734939, 0.55], ["pedrisco6", 8053.0, -2.716867469879518, 0.55], ["pedrisco6", 8060.0, 0.9385542168674696, 0.55], ["pedrisco6", 8067.0, -3.606024096385542, 0.55], ["pedrisco6", 8074.0, 0.04939759036144548, 0.55], ["pedrisco6", 8081.0, 3.704819277108433, 0.55], ["pedrisco6", 8088.0, -0.8397590361445783, 0.55], ["pedrisco6", 8095.0, 2.81566265060241, 0.55], ["pedrisco6", 8102.0, -1.7289156626506024, 0.55], ["pedrisco6", 8109.0, 1.9265060240963856, 0.55], ["pedrisco6", 8116.0, -2.618072289156626, 0.55], ["pedrisco6", 8123.0, 1.0373493975903616, 0.55], ["pedrisco6", 8130.0, -3.50722891566265, 0.55], ["pedrisco6", 8137.0, 0.14819277108433737, 0.55], ["pedrisco6", 8144.0, 3.803614457831325, 0.55], ["pedrisco6", 8151.0, -0.7409638554216867, 0.55], ["pedrisco6", 8158.0, 2.9144578313253007, 0.55], ["pedrisco6", 8165.0, -1.6301204819277104, 0.55], ["pedrisco6", 8172.0, 2.0253012048192764, 0.55], ["pedrisco6", 8179.0, -2.5192771084337346, 0.55], ["pedrisco6", 8186.0, 1.1361445783132524, 0.55], ["pedrisco6", 8193.0, -3.408433734939759, 0.55], ["pedrisco6", 8200.0, 0.24698795180722924, 0.55], ["pedrisco6", 8207.0, 3.9024096385542166, 0.55], ["pedrisco6", 8214.0, -0.6421686746987949, 0.55], ["pedrisco6", 8221.0, 3.013253012048193, 0.55], ["pedrisco6", 8228.0, -1.5313253012048191, 0.55], ["pedrisco6", 8235.0, 2.1240963855421686, 0.55], ["pedrisco6", 8242.0, -2.4204819277108434, 0.55], ["pedrisco6", 8249.0, 1.2349397590361444, 0.55], ["pedrisco6", 8256.0, -3.3096385542168676, 0.55], ["pedrisco6", 8263.0, 0.3457831325301202, 0.55], ["pedrisco6", 8270.0, 4.001204819277108, 0.55], ["pedrisco6", 8277.0, -0.5433734939759035, 0.55], ["pedrisco6", 8282.0, 3.1120481927710837, 0.55], ["pedrisco6", 8289.0, -1.4325301204819276, 0.55], ["pedrisco6", 8296.0, 2.2228915662650603, 0.55], ["pedrisco6", 8303.0, -2.321686746987951, 0.55], ["pedrisco6", 8310.0, 1.3337349397590361, 0.55], ["pedrisco6", 8317.0, -3.2108433734939754, 0.55], ["pedrisco6", 8324.0, 0.44457831325301206, 0.55], ["pedrisco6", 8331.0, -4.1, 0.55], ["pedrisco6", 8338.0, -0.44457831325301206, 0.55], ["pedrisco6", 8345.0, 3.2108433734939754, 0.55], ["pedrisco6", 8352.0, -1.3337349397590361, 0.55], ["pedrisco6", 8359.0, 2.321686746987951, 0.55], ["pedrisco6", 8366.0, -2.2228915662650603, 0.55], ["pedrisco6", 8373.0, 1.4325301204819272, 0.55], ["pedrisco6", 8378.0, -3.112048192771084, 0.55], ["pedrisco6", 8385.0, 0.543373493975904, 0.55], ["pedrisco6", 8392.0, -4.001204819277108, 0.55], ["pedrisco6", 8399.0, -0.34578313253012066, 0.55], ["pedrisco6", 8406.0, 3.3096385542168676, 0.55], ["pedrisco6", 8413.0, -1.2349397590361444, 0.55], ["pedrisco6", 8420.0, 2.4204819277108434, 0.55], ["pedrisco6", 8427.0, -2.1240963855421686, 0.55], ["pedrisco6", 8434.0, 1.5313253012048191, 0.55], ["pedrisco6", 8441.0, -3.013253012048193, 0.55], ["pedrisco6", 8448.0, 0.6421686746987949, 0.55], ["pedrisco6", 8455.0, -3.902409638554216, 0.55], ["pedrisco6", 8462.0, -0.24698795180722877, 0.55], ["pedrisco6", 8469.0, 3.4084337349397584, 0.55], ["pedrisco6", 8476.0, -1.1361445783132529, 0.55], ["pedrisco6", 8483.0, 2.519277108433735, 0.55], ["pedrisco6", 8490.0, -2.025301204819277, 0.55], ["pedrisco6", 8497.0, 1.6301204819277109, 0.55], ["pedrisco6", 8504.0, -2.9144578313253007, 0.55], ["pedrisco6", 8511.0, 0.7409638554216867, 0.55], ["pedrisco6", 8518.0, -3.803614457831325, 0.55], ["pedrisco6", 8525.0, -0.14819277108433737, 0.55], ["pedrisco6", 8532.0, 3.50722891566265, 0.55], ["pedrisco6", 8538.0, -1.0373493975903616, 0.55], ["pedrisco6", 8544.0, 2.618072289156626, 0.55], ["pedrisco6", 8551.0, -1.9265060240963852, 0.55], ["pedrisco6", 8558.0, 1.728915662650602, 0.55], ["pedrisco6", 8565.0, -2.8156626506024094, 0.55], ["pedrisco6", 8572.0, 0.8397590361445787, 0.55], ["pedrisco6", 8579.0, -3.7048192771084336, 0.55], ["pedrisco6", 8586.0, -0.04939759036144594, 0.55], ["pedrisco6", 8593.0, 3.606024096385542, 0.55], ["pedrisco6", 8600.0, -0.9385542168674696, 0.55], ["pedrisco6", 8607.0, 2.716867469879518, 0.55], ["pedrisco6", 8614.0, -1.8277108433734939, 0.55], ["pedrisco6", 8621.0, 1.8277108433734939, 0.55], ["pedrisco6", 8628.0, -2.716867469879518, 0.55], ["pedrisco6", 8635.0, 0.9385542168674696, 0.55], ["pedrisco6", 8642.0, -3.606024096385542, 0.55], ["pedrisco6", 8649.0, 0.04939759036144548, 0.55], ["pedrisco6", 8656.0, 3.704819277108433, 0.55], ["pedrisco6", 8663.0, -0.8397590361445783, 0.55], ["pedrisco6", 8670.0, 2.81566265060241, 0.55], ["pedrisco6", 8677.0, -1.7289156626506024, 0.55], ["pedrisco6", 8684.0, 1.9265060240963856, 0.55], ["pedrisco6", 8691.0, -2.618072289156626, 0.55], ["pedrisco6", 8698.0, 1.0373493975903616, 0.55], ["pedrisco6", 8705.0, -3.50722891566265, 0.55], ["pedrisco6", 8712.0, 0.14819277108433737, 0.55], ["pedrisco6", 8719.0, 3.803614457831325, 0.55], ["pedrisco6", 8726.0, -0.7409638554216867, 0.55], ["pedrisco6", 8733.0, 2.9144578313253007, 0.55], ["pedrisco6", 8740.0, -1.6301204819277104, 0.55], ["pedrisco6", 8747.0, 2.0253012048192764, 0.55], ["pedrisco6", 8754.0, -2.5192771084337346, 0.55], ["pedrisco6", 8761.0, 1.1361445783132524, 0.55], ["pedrisco6", 8768.0, -3.408433734939759, 0.55], ["pedrisco6", 8775.0, 0.24698795180722924, 0.55], ["pedrisco6", 8782.0, 3.9024096385542166, 0.55], ["pedrisco6", 8789.0, -0.6421686746987949, 0.55], ["pedrisco6", 8796.0, 3.013253012048193, 0.55], ["pedrisco6", 8803.0, -1.5313253012048191, 0.55], ["pedrisco6", 8810.0, 2.1240963855421686, 0.55], ["pedrisco6", 8815.0, -2.4204819277108434, 0.55], ["pedrisco6", 8822.0, 1.2349397590361444, 0.55], ["pedrisco6", 8829.0, -3.3096385542168676, 0.55], ["pedrisco6", 8836.0, 0.3457831325301202, 0.55], ["pedrisco6", 8843.0, 4.001204819277108, 0.55], ["pedrisco6", 8850.0, -0.5433734939759035, 0.55], ["pedrisco6", 8857.0, 3.1120481927710837, 0.55], ["pedrisco6", 8864.0, -1.4325301204819276, 0.55], ["pedrisco6", 8871.0, 2.2228915662650603, 0.55], ["pedrisco6", 8878.0, -2.321686746987951, 0.55], ["pedrisco6", 8885.0, 1.3337349397590361, 0.55], ["pedrisco6", 8892.0, -3.2108433734939754, 0.55], ["pedrisco6", 8899.0, 0.44457831325301206, 0.55], ["pedrisco6", 8906.0, -4.1, 0.55], ["pedrisco6", 8913.0, -0.44457831325301206, 0.55], ["pedrisco6", 8920.0, 3.2108433734939754, 0.55], ["pedrisco6", 8927.0, -1.3337349397590361, 0.55], ["pedrisco6", 8934.0, 2.321686746987951, 0.55], ["pedrisco6", 8941.0, -2.2228915662650603, 0.55], ["pedrisco6", 8948.0, 1.4325301204819272, 0.55], ["pedrisco6", 8955.0, -3.112048192771084, 0.55], ["pedrisco6", 8962.0, 0.543373493975904, 0.55], ["pedrisco6", 8969.0, -4.001204819277108, 0.55], ["pedrisco6", 8976.0, -0.34578313253012066, 0.55], ["pedrisco6", 8983.0, 3.3096385542168676, 0.55], ["pedrisco6", 8990.0, -1.2349397590361444, 0.55], ["pedrisco6", 8997.0, 2.4204819277108434, 0.55]];
const LM26=[["SAÚDE 70+", 320, -1], ["DIAMANTE TOWER", 330, 1], ["PREFEITURA DE LAJEADO", 1002.0, 1], ["PRAÇA DA MATRIZ", 1221.0, 1], ["IGREJA MATRIZ", 1236.0, -1], ["RUA JÚLIO DE CASTILHOS", 1442.0, 1], ["SEBRAS", 2382, 1], ["POSTO VALEIRO", 2440.0, 1], ["AV. BENJAMIN CONSTANT", 2570.0, -1], ["AV. 7 DE SETEMBRO", 3638.0, -1], ["RUA CARLOS SPOHR FILHO", 5236.0, 1], ["VIADUTO DA RS-130", 6840.0, -1], ["UPA 24H", 7610.0, -1], ["JARDIM BOTÂNICO DE LAJEADO", 7704.0, 1], ["ALAMEDA DO JARDIM BOTÂNICO", 7759.0, 1], ["ESTUFAS E VIVEIRO", 7857.0, 1], ["LAGOA DO JARDIM", 7960.0, 1], ["SEDE DO JARDIM BOTÂNICO", 8086.0, 1], ["PONTE DO RIACHO", 8140.0, 1], ["CASCATA DO JARDIM", 8235.0, 1], ["AÇUDE DA MATA", 8599.0, 1]];
const VEG6=[[1191.0, 1274.0, 1, "t", 8, 3, 2, 0.8], [1282.0, 1363.0, 1, "t", 8, 4, 3, 0.85], [1196.0, 1363.0, 1, "p", 26, 2.6, 1, 0.9], [2591.0, 2616.0, -1, "t", 9, 3, 1, 0.9], [3028.0, 3043.0, -1, "t", 6, 3, 2, 0.8], [3463.0, 3526.0, 1, "t", 14, 10, 2, 0.4], [3793.0, 3826.0, -1, "t", 6, 3, 2, 0.9], [3813.0, 3828.0, 1, "p", 7, 3, 1, 1], [3600.0, 4058.0, -1, "t", 44, 2.2, 1, 0.8], [4070.0, 4198.0, 1, "t", 7, 4, 3, 0.85], [4128.0, 4208.0, -1, "t", 6, 3, 3, 0.9], [4198.0, 4308.0, 1, "t", 10, 5, 3, 0.7], [4308.0, 4473.0, 1, "t", 6, 4, 3, 0.9], [4518.0, 4553.0, 1, "c", 5, 3, 1, 0.9], [4513.0, 4553.0, 1, "t", 8, 6, 2, 0.9], [4638.0, 4798.0, -1, "t", 5, 3, 4, 0.9], [4658.0, 4788.0, -1, "p", 36, 3, 1, 0.9], [4966.0, 5031.0, 1, "t", 9, 4, 2, 0.8], [5036.0, 5096.0, -1, "t", 16, 9, 2, 0.5], [5161.0, 5346.0, -1, "t", 9, 4, 2, 0.75], [5171.0, 5236.0, 1, "c", 13, 5, 1, 0.9], [5246.0, 5341.0, 1, "t", 7, 5, 2, 0.8], [5471.0, 5516.0, 1, "t", 7, 4, 2, 0.85], [5516.0, 5561.0, -1, "p", 12, 4, 1, 0.8], [5566.0, 5656.0, 0, "t", 5, 3, 4, 0.9], [5796.0, 5818.0, -1, "t", 6, 4, 2, 0.9], [5826.0, 5876.0, -1, "p", 14, 4, 1, 0.9], [5746.0, 5911.0, 1, "t", 26, 12, 2, 0.6], [5956.0, 5986.0, -1, "t", 10, 8, 1, 0.7], [6016.0, 6141.0, 1, "t", 6, 4, 3, 0.9], [6076.0, 6144.0, -1, "t", 14, 20, 2, 0.7], [6194.0, 6244.0, 1, "t", 6, 4, 2, 0.9], [6204.0, 6239.0, -1, "t", 7, 3, 2, 0.9], [6244.0, 6289.0, 1, "p", 18, 4, 1, 1], [6294.0, 6364.0, 1, "t", 6, 3, 3, 0.9], [6369.0, 6454.0, -1, "t", 7, 4, 2, 0.85], [6444.0, 6534.0, 1, "t", 9, 8, 2, 0.8], [6596.0, 6659.0, 1, "t", 5, 3, 3, 0.9], [6690.0, 6800.0, 1, "t", 9, 8, 2, 0.8], [6919.0, 7132.0, 1, "t", 9, 8, 2, 0.85], [7205.0, 7245.0, -1, "t", 6, 3, 2, 0.85], [7220.0, 7265.0, -1, "t", 5, 3, 3, 0.95], [7372.0, 7480.0, 1, "t", 10, 6, 2, 0.7], [7430.0, 7520.0, -1, "t", 7, 5, 2, 0.8], [7520.0, 7620.0, -1, "m", 2.4, 4, 5, 1], [7520.0, 7681.0, 1, "t", 7, 5, 3, 0.85], [7758.0, 7828.0, 0, "j", 7.5, 2.4, 1, 1], [7764.0, 7814.0, 1, "i", 9, 11, 2, 0.8], [7760.0, 7837.0, -1, "t", 11, 10, 2, 0.7], [7819.0, 7842.0, 0, "t", 9, 8, 2, 0.8], [7902.0, 7950.0, -1, "t", 9, 16, 2, 0.7], [7940.0, 7980.0, -1, "t", 9, 6, 2, 0.8], [8000.0, 8085.0, -1, "t", 9, 6, 2, 0.8], [7970.0, 7982.0, 1, "p", 6, 3, 1, 0.8], [8086.0, 8132.0, 1, "j", 9, 2.6, 1, 1], [8090.0, 8145.0, -1, "t", 8, 7, 3, 0.8], [8160.0, 8232.0, 0, "t", 7, 2.8, 2, 0.9], [8232.0, 8276.0, -1, "t", 7, 2.8, 2, 0.9], [8276.0, 8604.0, 0, "t", 7, 2.8, 2, 0.9], [8236.0, 8274.0, 1, "t", 5, 19, 2, 1], [8165.0, 8240.0, 0, "b", 12, 3.6, 1, 0.8], [8293.0, 8376.0, 0, "b", 14, 3.4, 1, 0.7], [8466.0, 8594.0, 0, "b", 17, 3.6, 1, 0.6], [8604.0, 8649.0, -1, "t", 7, 3, 2, 0.9], [8652.0, 9022.0, 0, "t", 7.5, 2.8, 2, 0.9], [8684.0, 8744.0, 0, "b", 12, 3.4, 1, 0.7]];
const SPEC6=Object.assign({},SPEC3,SPEC4);
// circuito 6 (pedido de Jader, 22 dez): sai da largada do centro, contorna a Praça da Matriz e termina dentro do Jardim Botânico
const CIRC6={n:'CIRCUITO DO JARDIM BOTÂNICO',sub:'Prefeitura · Matriz · 7 de Setembro · UPA · trilha da cascata',file:'data6.json',km:'8,6 km · só largada e chegada · sobe e desce',laps:1,p2p:1,vmul:[1.7,1.65,1.65],sk:2.4,dmax:1.2,draft:1,svd:45,wx:1,party:1,vary:[[0,7124.0,VPQ,VPQT,.3]],
 xb:[],fx:FX6,flatX:[[0, 70], [932, 1052], [1508, 1628], [2450.0, 2610.0]],over:1,bank:[[6685.0, 6840.0, 1, 3.4], [6916.0, 7127.0, 1, 4.6]],cobble:[[856.0, 992.0], [1274.0, 1370.0]],wood:[[7981.0, 7995.0], [8142.0, 8156.0]],gravel:[[7750.0,7837.0,0],[7837.0,8156.0,0],[8156.0,9072,1,7]],siren:[7636.0, 7649.0, 7672.0],zebra:[1090.0, 1264.0, 2132.0, 3576.0, 5126.0],veg:VEG6,sz:150,boxs:[420.0, 1146.0, 1722.0, 2400.0, 3168.0, 3908.0, 4658.0, 5446.0, 6244.0, 7074.0],res:2,tex:140,hill:0,fans:.25,hw2:1,crowd:[[55, 275], [1196.0, 1358.0], [8706, 8796]],cut:['GRADESCO','LOJAS BAÍA','DROGA PRAIA','CHIQUITO','LOJAS COLIBRI','CONECTA'],logo:{'BANCO BRASILEIRO':['#ffe600','#1f3f9a']},SV:SV6,SPEC:SPEC6,SIGNS:SIGNS6,LM2:LM26,PROPS:PROPS6};
//C6>
//<C7
// circuito 7 (pedido de Jader, 22 dez): Lajeado à noite, do centro ao Parque Histórico, por dentro do shopping
const SV7=[[4334, 4352, -1, 8, "#f4f4f2", 29, "#1f3fb8", 1], [4352, 4382, -1, 14, "#efe8dc", 29, "#141414", 1], [4382, 4412, -1, 8, "#f7f7f5", 29, "#cc1f2a", 1], [4412, 4442, -1, 8, "#e9e9e6", 29, "#1c1c1f", 1], [4442, 4470, -1, 8, "#f4f4f2", 29, "#d42a2a", 1], [4470, 4496, -1, 8, "#f4f4f2", 29, "#1f9ad8", 1], [4538, 4570, -1, 9, "#2e3036", 29, "#141414", 1], [4334, 4354, 1, 7, "#3a3a40", 0, "#141414"], [4414, 4438, 1, 8.5, "#f6f6f4", 19, "#1f3f9a", 1], [4438, 4476, 1, 7.5, "#d9603a", 18, "#f4f4f4", 1], [3712, 3736, 1, 6, "#f0d070", 5, "#a4553a", 1], [3660, 3684, 1, 9, "#4a4f56", 3, "#f4f4f2", 0], [3660, 3694, -1, 18, "#eceef0", 2, "#8a9098", 1], [3768, 3846, -1, 7, "#d8c4a0", 0, "#b8312f", 0], [3768, 3846, 1, 24, "#d9dbdc", 2, "#2a5aa0", 0], [3858, 3946, -1, 28, "#4a7a94", 45, "#e8e4da", 1], [3858, 3946, 1, 8, "#f2c230", 0, "#1d1d1f", 0], [3958, 4036, -1, 8, "#eef1f4", 3, "#1f4fb8", 0], [3958, 4036, 1, 14, "#e3d6bf", 2, "#8a6a3a", 0], [4048, 4126, -1, 20, "#f2f2f0", 42, "#6f7f74", 0], [4048, 4126, 1, 9, "#c8d0d4", 0, "#d86a3a", 0], [4138, 4226, -1, 8, "#e8b4b8", 5, "#b8312f", 0], [4138, 4226, 1, 26, "#3a4a58", 46, "#eceae4", 1], [4238, 4316, -1, 14, "#efe6c8", 2, "#2f8a6a", 0], [4238, 4316, 1, 8, "#8d9196", 0, "#f2c230", 0], [2608, 2666, -1, 8, "#e89088", 0, "#f2c230"], [4948, 4960, -1, 9, "#2a2a30", 3, "#c9a77a"], [4868, 4878, -1, 9, "#f4f4f2", 0, "#1f3f9a"], [4842, 4866, -1, 7, "#f2c230", 19, "#1f3f9a", 1], [4764, 4776, -1, 9, "#c9c2b4", 7, "#555555", 1], [4744, 4762, -1, 10, "#b9b9b6", 0, "#5a3a2a"], [4664, 4676, -1, 7, "#f4f4f2", 0, "#d42a2a"], [4648, 4662, -1, 22, "#5b86c8", 3, "#333333"], [4620, 4646, -1, 6, "#f4f4f2", 15, "#1f7a4a"], [4890, 4948, -1, 10, "#f4f4f2", 0, "#1f2f5a"], [4800, 4838, -1, 10, "#e8e8e6", 0, "#0f5a5a"], [4690, 4738, -1, 8, "#c9ccd0", 0, "#1f4fb8"], [4784, 4800, -1, 20, "#7d7f4a", 2, "#d9d4ca"], [6812, 6900, 1, 10, "#b8a890", 7, "#3a3a3a", 1], [6812, 6900, -1, 9, "#5a8a6a", 4, "#3aa040"], [4984, 4996, 1, 14, "#c9b060", 2, "#8a6a3a"], [5258, 5298, 1, 16, "#d9c8a8", 2, "#1e1e1e"], [5000, 5048, 1, 6, "#6b4a2e", 12, "#3a2a1a"], [5110, 5142, 1, 7, "#d42a2a", 0, "#ffffff"], [5200, 5228, 1, 5.5, "#f4f4f4", 3, "#1f3f9a"], [5066, 5082, 1, 27, "#9aa0a6", 2, "#3a3f46"], [5230, 5246, 1, 20, "#e3d6bf", 2, "#d9d4ca"]];
const SIGNS7=[["PANVAL", 4336, -1, "#1f3fb8", "#ffffff", 3.7, 1.4, 16], ["FLORA ELIEL", 4366, -1, "#141414", "#ffffff", 3.7, 1.1, 16], ["OURO PHONE", 4334, 1, "#141414", "#e8e0c8", 3.6, 1.2, 30], ["LOJA PARISI", 4342, 1, "#8a8f96", "#ffffff", 3.6, 1.2, 30], ["SAFIRA", 4352, 1, "#f4f4f2", "#1f7a3a", 3.6, 1.1, 30], ["PONTO BARATO", 4364, 1, "#ffffff", "#d42a2a"], ["MANU CELL", 4380, 1, "#1f3f9a", "#ffffff"], ["SORVETERIA", 2642, -1, "#f2c230", "#1f3f9a", 3.6, 1.3, 40], ["GRAMA", 2616, -1, "#141414", "#ffffff", 3.6, 1.2, 30], ["SUPRE", 4954, -1, "#f4f4f2", "#3a3a3a", 3, 1, 30], ["GVC", 4854, -1, "#f2c230", "#1f3f9a", 3.2, 1.4, 30], ["CORALINA", 4874, -1, "#1f3f9a", "#ffffff", 3, 1, 30], ["CAMPEIRA", 4632, -1, "#1f7a4a", "#ffffff", 4, 1.4, 30], ["CENAIR", 4924, -1, "#1f2f5a", "#ffffff", 3, 1.1, 30], ["LOJA PARATY", 4908, -1, "#ffffff", "#d42a2a", 3, 1.1, 30], ["TZ BEBIDAS", 4892, -1, "#141414", "#ffffff", 3, 1.1, 30], ["SECOBRE", 4818, -1, "#0f5a5a", "#ffffff", 3, 1.4, 30], ["HACON", 4724, -1, "#1f4fb8", "#ffffff", 3, 1.2, 30], ["SÓ DO CAMPO", 4616, -1, "#ffffff", "#3a7a2a", 3, 1.3, 30], ["ATACADAÇO DOS MÓVEIS", 4618, 1, "#141414", "#ffd23f", 3, 1.2, 60], ["BENITO", 4612, -1, "#d8202a", "#ffffff", 11.6, 3.4], ["SEUCREDITO", 6946, 1, "#1f8a7a", "#ffffff", 3.4, 1.3, 22], ["BANRIVALE", 6946, -1, "#1f4fb8", "#ffffff", 3.4, 1.3, 16], ["DI BENITO", 6898, 1, "#e8402a", "#ffffff", 3, 1.1, 16], ["MEGALAÇO", 5278, 1, "#1e1e1e", "#c9a23a", 3, 1.1, 30], ["IGREJA", 5112, 1, "#141414", "#ffffff", 3, 1.1, 40], ["SORVETES", 5130, 1, "#d42a2a", "#ffffff", 4, 1.6, 40], ["FREDERICO", 5008, 1, "#d42a2a", "#ffd23f", 3, 1.5], ["SUL MANIA", 5094, 1, "#0f8a3c", "#ffd23f"], ["DESCONTO", 5162, 1, "#d42a2a", "#ffffff", 6.6, 3.4, 110], ["AQUI RENDE MAIS.", 5162, 1, "#d42a2a", "#ffffff", 4.2, 1.6, 110], ["FARMÁCIAS SÃO PEDRO", 5212, 1, "#f4f4f4", "#1f3f9a", 3, 1.2], ["MECRONALDS", 5252, 1, "#d42a2a", "#ffc72c", 3.6, 1.6, 40], ["CLARÃO", 3884, -1, "#d8121c", "#ffffff", 3.2, 1.2, 16], ["JOALHERIA HEXEL", 3900, 1, "#2a1a3a", "#f0d890", 3.2, 1.2, 16], ["CASA BRASILEIRA", 3926, -1, "#1f3f8a", "#ffffff", 3.2, 1.2, 16], ["LOJAS CALCE", 3940, 1, "#f2c230", "#1c1c1c", 3.2, 1.2, 16], ["PLEICELL", 3984, 1, "#1a1a2a", "#60e0a0", 3.2, 1.2, 16], ["MAXISOM", 4010, -1, "#e06a10", "#ffffff", 3.2, 1.2, 16], ["AÇAÍ DA PRAIA", 4040, 1, "#5a1f7a", "#ffffff", 3.2, 1.2, 16], ["BANCO BRASILEIRO", 4088, -1, "#ffe600", "#1f3f9a", 3.2, 1.2, 16], ["O PERFUMÁRIO", 4090, 1, "#0f5a3c", "#ffffff", 3.2, 1.2, 16], ["ÓPTICA NILSON", 4110, 1, "#1f4fa0", "#ffffff", 3.2, 1.2, 16], ["MEGA ECONÔMICA", 4132, -1, "#d8121c", "#ffe45a", 3.2, 1.2, 16], ["LOJA FORMOSA", 4150, 1, "#d8408a", "#ffffff", 3.2, 1.2, 16], ["MULTICEL", 4172, -1, "#20242c", "#60c8ff", 3.2, 1.2, 16], ["ÓTICAS MUNIZ", 4172, 1, "#c8161c", "#ffffff", 3.2, 1.2, 16], ["CACAU FESTA", 4206, -1, "#4a2414", "#f0d0a0", 3.2, 1.2, 16], ["ALÔ FASHION", 4226, -1, "#1c8a8a", "#ffffff", 3.2, 1.2, 16], ["DON JOÃO", 4244, -1, "#1c1c1f", "#e8d9a8", 3.2, 1.2, 16], ["ÓTICA SUECA", 4276, 1, "#d8121c", "#ffffff", 3.2, 1.2, 16], ["YOUNG'S", 4290, 1, "#26292d", "#ffffff", 3.2, 1.2, 16], ["LEIA SORVETERIA", 4288, -1, "#ff7ad9", "#5a2a6a", 3.2, 1.2, 16], ["LIVE", 4316, -1, "#6a1f9a", "#ffffff", 3.2, 1.2, 16], ["COFRE", 4318, 1, "#1f5fb0", "#ffffff", 3.2, 1.2, 16], ["CARTEIROS", 560, -1, "#ffd21a", "#1f3f8a", 3.2, 1.2, 16], ["MAGO GASTROPUB", 2690, -1, "#1c1c1f", "#ffd23f", 3.2, 1.2, 16], ["LANCHERIA DA PRAÇA", 1472, -1, "#d84a2a", "#ffffff", 3.2, 1.2, 16], ["COSTEIRA", 6500, 1, "#d8381c", "#ffffff", 3.2, 1.2, 16], ["OUTLET", 6576, -1, "#e8a020", "#8a1c1c", 3.2, 1.2, 16], ["EU QUERO CREPES", 7012, -1, "#e8b030", "#3a2010", 3.2, 1.2, 16], ["FARMÁCIA SÃO PEDRO", 6928, 1, "#c8161c", "#ffffff", 3.2, 1.2, 16], ["DOCES INSTANTES", 6970, 1, "#ff9ac0", "#5a1a3a", 3.2, 1.2, 16]];
const LM27=[["SAÚDE 70+", 248, -1], ["DIAMANTE TOWER", 258, 1], ["RIO TAQUARI", 2618, 1], ["PARQUE DOS DICK", 980, 1], ["PARQUE NEY SANTOS ARRUDA", 2820, -1], ["PREFEITURA DE LAJEADO", 3726, -1], ["CASA DE CULTURA", 3816, 1], ["RUA JÚLIO DE CASTILHOS", 4060, 1], ["TRIÂNGULO DA VALEIRO", 4500, -1], ["SHOPPING DO VALE", 5844, -1], ["VIADUTO", 5952, 1], ["REI DO BURGER", 6024, -1], ["TORRE DA LIAL", 6648, 1], ["PARQUE HISTÓRICO", 8526, 1]];
const PROPS7=[["umtotem", -239.1, -15.8, 1.7, "xy"], ["jcar1", 76.8, 508.1, 4.2, "xy"], ["jcar2", 93.5, 501.5, 4.2, "xy"], ["jcar0", 108.4, 495.5, 4.2, "xy"], ["jcar0", 125.1, 488.8, 4.2, "xy"], ["truss", -163.9, -1690.8, 30, "xy"], ["chimney", -32.5, -1627.1, 2.6, "xy"], ["tree", 63, -1528, 4.8999999999999995, "xy"], ["tree", -43.7, -1685.3, 4.6, "xy"], ["tree", -54.4, -1686.2, 5.3, "xy"], ["tree", -61.1, -1695.1, 4.6, "xy"], ["tree", -71.8, -1696, 5.3, "xy"], ["tree", -78.5, -1705, 4.6, "xy"], ["tree", -89.2, -1705.9, 5.3, "xy"], ["wtower", -148.8, -758.5, 5, "xy"], ["chimney", -141.8, -768.2, 2.2, "xy"], ["mcm", -167.8, -878.7, 2.4, "xy"], ["wtower", -148.8, -757.7, 5, "xy"], ["chimney", -141.9, -767.3, 2.2, "xy"], ["mcm", -167.9, -877.9, 2.4, "xy"]];
const FX7=[{"s0": 3732, "s1": 3750, "sd": -1, "h": 9.6, "c": "#ffffff", "j": "x", "g": "x", "x": "pref1", "d": 12.5, "dep": 18}, {"s0": 3727, "s1": 3732, "sd": -1, "h": 8.6, "c": "#f4f6f7", "j": "x", "g": "x", "x": "pref2", "d": 14, "dep": 14}, {"s0": 3720.5, "s1": 3727, "sd": -1, "h": 12.6, "c": "#bd5f2e", "j": "x", "g": "x", "x": "pref3", "d": 11.6, "dep": 16}, {"s0": 3704, "s1": 3720.5, "sd": -1, "h": 11.6, "c": "#ffffff", "j": "x", "g": "x", "x": "pref4", "d": 12.2, "dep": 18}, {"s0": 8560, "s1": 8573, "sd": 1, "h": 6.6, "c": "#fbf6ea", "k": "c", "a": "#a84a28", "j": "x", "x": "enx7", "d": 11.5, "dep": 8}, {"s0": 8562, "s1": 8574, "sd": -1, "h": 5.4, "c": "#f6efe0", "k": "c", "a": "#a84a28", "j": "x", "x": "enx7", "d": 11.5, "dep": 8}, {"s0": 8578, "s1": 8588, "sd": -1, "h": 6.6, "c": "#f8f0dc", "k": "c", "a": "#a84a28", "j": "x", "x": "enx7", "d": 11.5, "dep": 8}, {"s0": 8594, "s1": 8604, "sd": 1, "h": 5.6, "c": "#f8f0dc", "k": "c", "a": "#a84a28", "j": "x", "x": "enx7", "d": 11.5, "dep": 8}, {"s0": 8620, "s1": 8632, "sd": -1, "h": 7, "c": "#fbf6ea", "k": "c", "a": "#a84a28", "j": "x", "x": "enx7", "d": 11.5, "dep": 8}, {"s0": 8628, "s1": 8640, "sd": 1, "h": 5.8, "c": "#fbf6ea", "k": "c", "a": "#a84a28", "j": "x", "x": "enx7", "d": 11.5, "dep": 8}, {"s0": 8642, "s1": 8654, "sd": -1, "h": 5.2, "c": "#f6efe0", "k": "c", "a": "#a84a28", "j": "x", "x": "enx7", "d": 11.5, "dep": 8}, {"s0": 8648, "s1": 8660, "sd": 1, "h": 6.8, "c": "#f6efe0", "k": "c", "a": "#a84a28", "j": "x", "x": "enx7", "d": 11.5, "dep": 8}, {"s0": 8664, "s1": 8676, "sd": -1, "h": 6.2, "c": "#fbf6ea", "k": "c", "a": "#a84a28", "j": "x", "x": "enx7", "d": 11.5, "dep": 8}, {"s0": 8670, "s1": 8682, "sd": 1, "h": 5.4, "c": "#f8f0dc", "k": "c", "a": "#a84a28", "j": "x", "x": "enx7", "d": 11.5, "dep": 8}, {"s0": 8690, "s1": 8700, "sd": -1, "h": 6.8, "c": "#f8f0dc", "k": "c", "a": "#a84a28", "j": "x", "x": "enx7", "d": 11.5, "dep": 8}, {"s0": 8692, "s1": 8704, "sd": 1, "h": 6.2, "c": "#fbf6ea", "k": "c", "a": "#a84a28", "j": "x", "x": "enx7", "d": 11.5, "dep": 8}, {"s0": 8714, "s1": 8726, "sd": 1, "h": 6.4, "c": "#f8f0dc", "k": "c", "a": "#a84a28", "j": "x", "x": "enx7", "d": 11.5, "dep": 8}, {"s0": 8742, "s1": 8754, "sd": -1, "h": 5.6, "c": "#fbf6ea", "k": "c", "a": "#a84a28", "j": "x", "x": "enx7", "d": 11.5, "dep": 8}, {"s0": 8764, "s1": 8776, "sd": 1, "h": 6.6, "c": "#f6efe0", "k": "c", "a": "#a84a28", "j": "x", "x": "enx7", "d": 11.5, "dep": 8}, {"s0": 8780, "s1": 8792, "sd": -1, "h": 6.2, "c": "#f8f0dc", "k": "c", "a": "#a84a28", "j": "x", "x": "enx7", "d": 11.5, "dep": 8}, {"s0": 8794, "s1": 8806, "sd": 1, "h": 5.6, "c": "#fbf6ea", "k": "c", "a": "#a84a28", "j": "x", "x": "enx7", "d": 11.5, "dep": 8}, {"s0": 8816, "s1": 8828, "sd": -1, "h": 6.8, "c": "#fbf6ea", "k": "c", "a": "#a84a28", "j": "x", "x": "enx7", "d": 11.5, "dep": 8}, {"s0": 8826, "s1": 8838, "sd": 1, "h": 6.2, "c": "#f6efe0", "k": "c", "a": "#a84a28", "j": "x", "x": "enx7", "d": 11.5, "dep": 8}, {"s0": 588, "s1": 606, "sd": -1, "d": 8.83, "dep": 13, "h": 32, "c": "#9ab4c4", "n": 9, "j": "v", "a": "#3a3f48", "g": "v"}, {"s0": 606, "s1": 626, "sd": -1, "d": 8.7, "dep": 13, "h": 9.6, "c": "#b8bcc4", "n": 2, "j": "r", "a": "#8a4a30", "g": "v"}, {"s0": 626, "s1": 648, "sd": -1, "d": 8.7, "dep": 13, "h": 28, "c": "#e8e2d6", "n": 8, "j": "b", "a": "#6a7078", "g": "v"}, {"s0": 648, "s1": 668, "sd": -1, "d": 8.7, "dep": 13, "h": 6.4, "c": "#efe6d0", "n": 1, "j": "r", "a": "#c8762a", "g": "v"}, {"s0": 670, "s1": 684, "sd": -1, "d": 8.7, "dep": 10, "h": 37, "c": "#f4f2ec", "n": 11, "j": "b", "a": "#5a6470", "g": "v"}, {"s0": 702, "s1": 712, "sd": -1, "d": 9.0, "dep": 6, "h": 9.6, "c": "#a8684a", "n": 2, "j": "r", "a": "#6a7078", "g": "v"}, {"s0": 712, "s1": 734, "sd": -1, "d": 9.0, "dep": 13, "h": 24, "c": "#6a94b8", "n": 7, "j": "v", "a": "#3a3f48", "g": "v"}, {"s0": 734, "s1": 744, "sd": -1, "d": 9.0, "dep": 9, "h": 16, "c": "#d8d2c6", "n": 4, "j": "r", "a": "#2a5a7a", "g": "v"}, {"s0": 490, "s1": 504, "sd": 1, "d": 10.0, "dep": 10, "h": 37, "c": "#f0ead8", "n": 11, "j": "b", "a": "#1f6fc0", "g": "p"}, {"s0": 520, "s1": 530, "sd": 1, "d": 9.79, "dep": 6, "h": 9.6, "c": "#a8684a", "n": 2, "j": "j", "a": "#1f6fc0", "g": "v"}, {"s0": 550, "s1": 560, "sd": 1, "d": 9.3, "dep": 6, "h": 9.6, "c": "#e8e2d6", "n": 2, "j": "b", "a": "#1f6fc0", "g": "v"}, {"s0": 586, "s1": 596, "sd": 1, "d": 8.92, "dep": 9, "h": 12.8, "c": "#f0ead8", "n": 3, "j": "j", "a": "#1f6fc0", "g": "v"}, {"s0": 660, "s1": 682, "sd": 1, "d": 8.7, "dep": 13, "h": 25, "c": "#e8e2d6", "n": 7, "j": "b", "a": "#8a4a30", "g": "v"}, {"s0": 702, "s1": 712, "sd": 1, "d": 8.7, "dep": 6, "h": 9.6, "c": "#efe6d0", "n": 2, "j": "r", "a": "#8a4a30", "g": "v"}, {"s0": 714, "s1": 734, "sd": 1, "d": 8.7, "dep": 13, "h": 25, "c": "#f0ead8", "n": 7, "j": "b", "a": "#2a5a7a", "g": "v"}, {"s0": 734, "s1": 744, "sd": 1, "d": 8.7, "dep": 9, "h": 9, "c": "#f4f2ec", "n": 2, "j": "r", "a": "#c8762a", "g": "v"}, {"s0": 746, "s1": 756, "sd": 1, "d": 8.7, "dep": 9, "h": 12.8, "c": "#d9b89a", "n": 3, "j": "r", "a": "#6a7078", "g": "v"}, {"s0": 1372, "s1": 1394, "sd": -1, "d": 9.3, "dep": 13, "h": 37, "c": "#9ab4c4", "n": 11, "j": "v", "a": "#2a5a7a", "g": "v"}, {"s0": 1396, "s1": 1418, "sd": -1, "d": 9.3, "dep": 13, "h": 28, "c": "#9ab4c4", "n": 8, "j": "v", "a": "#2a5a7a", "g": "v"}, {"s0": 1522, "s1": 1532, "sd": -1, "d": 9.3, "dep": 6, "h": 16, "c": "#efe6d0", "n": 4, "j": "r", "a": "#1f6fc0", "g": "v"}, {"s0": 1560, "s1": 1570, "sd": -1, "d": 8.94, "dep": 6, "h": 12.8, "c": "#e8e2d6", "n": 3, "j": "r", "a": "#8a4a30", "g": "v"}, {"s0": 1572, "s1": 1588, "sd": -1, "d": 8.39, "dep": 12, "h": 37, "c": "#9ab4c4", "n": 11, "j": "v", "a": "#6a7078", "g": "v"}, {"s0": 1440, "s1": 1452, "sd": 1, "d": 8.31, "dep": 13, "h": 6.4, "c": "#7ab8c8", "n": 0, "j": "j", "k": "c", "r": "#9a4a34"}, {"s0": 1454, "s1": 1466, "sd": 1, "d": 8.2, "dep": 13, "h": 6.4, "c": "#7ab8c8", "n": 0, "j": "j", "k": "c", "r": "#7a4a3a"}, {"s0": 1466, "s1": 1484, "sd": 1, "d": 8.34, "dep": 13, "h": 31, "c": "#f4f2ec", "n": 9, "j": "b", "a": "#8a4a30", "g": "p"}, {"s0": 1484, "s1": 1496, "sd": 1, "d": 8.34, "dep": 13, "h": 6.4, "c": "#a8684a", "n": 0, "j": "j", "k": "c", "r": "#7a4a3a"}, {"s0": 1496, "s1": 1506, "sd": 1, "d": 8.5, "dep": 9, "h": 16, "c": "#f0ead8", "n": 4, "j": "b", "a": "#1f3f8a", "g": "v"}, {"s0": 1520, "s1": 1532, "sd": 1, "d": 9.3, "dep": 13, "h": 7.4, "c": "#f0ead8", "n": 0, "j": "j", "k": "c", "r": "#7a4a3a"}, {"s0": 1532, "s1": 1552, "sd": 1, "d": 9.3, "dep": 13, "h": 7.4, "c": "#c9a878", "n": 1, "j": "j", "a": "#b8312f", "g": "v"}, {"s0": 1554, "s1": 1570, "sd": 1, "d": 9.21, "dep": 12, "h": 6.6, "c": "#dfe6ea", "n": 1, "j": "j", "a": "#3a3f48", "g": "v"}, {"s0": 1666, "s1": 1684, "sd": 1, "d": 9.3, "dep": 13, "h": 16, "c": "#efe6d0", "n": 4, "j": "b", "a": "#c8762a", "g": "v"}, {"s0": 1684, "s1": 1704, "sd": 1, "d": 9.3, "dep": 13, "h": 16, "c": "#d9b89a", "n": 4, "j": "j", "a": "#c8762a", "g": "v"}, {"s0": 1718, "s1": 1734, "sd": 1, "d": 9.3, "dep": 12, "h": 16, "c": "#c9a878", "n": 4, "j": "j", "a": "#6a4a8a", "g": "v"}, {"s0": 1736, "s1": 1756, "sd": 1, "d": 9.3, "dep": 13, "h": 7.4, "c": "#c87a5a", "n": 1, "j": "j", "a": "#b8312f", "g": "v"}, {"s0": 1758, "s1": 1770, "sd": 1, "d": 9.14, "dep": 13, "h": 5.6, "c": "#7ab8c8", "n": 0, "j": "j", "k": "c", "r": "#9a4a34"}, {"s0": 1770, "s1": 1782, "sd": 1, "d": 9.17, "dep": 13, "h": 5.6, "c": "#e0b8a8", "n": 0, "j": "j", "k": "c", "r": "#9a4a34"}, {"s0": 1782, "s1": 1792, "sd": 1, "d": 9.07, "dep": 9, "h": 16, "c": "#e8e2d6", "n": 4, "j": "b", "a": "#3a3f48", "g": "v"}, {"s0": 1854, "s1": 1870, "sd": 1, "d": 9.3, "dep": 12, "h": 28, "c": "#c8ccd2", "n": 8, "j": "v", "a": "#8a4a30", "g": "p"}, {"s0": 1948, "s1": 1958, "sd": 1, "d": 9.6, "dep": 6, "h": 5.6, "c": "#8a9aa8", "n": 0, "j": "j", "k": "c", "r": "#b0563a"}, {"s0": 2024, "s1": 2042, "sd": 1, "d": 9.6, "dep": 13, "h": 31, "c": "#dfe6ea", "n": 9, "j": "v", "a": "#1f6fc0", "g": "p"}, {"s0": 1684, "s1": 1696, "sd": -1, "d": 9.3, "dep": 13, "h": 7.4, "c": "#c87a5a", "n": 0, "j": "j", "k": "c", "r": "#7a4a3a"}, {"s0": 1698, "s1": 1708, "sd": -1, "d": 9.3, "dep": 9, "h": 16, "c": "#e0b8a8", "n": 4, "j": "b", "a": "#b8312f", "g": "v"}, {"s0": 1730, "s1": 1746, "sd": -1, "d": 9.3, "dep": 12, "h": 25, "c": "#d9b89a", "n": 7, "j": "b", "a": "#3a3f48", "g": "p"}, {"s0": 1748, "s1": 1758, "sd": -1, "d": 9.24, "dep": 9, "h": 16, "c": "#f4f2ec", "n": 4, "j": "j", "a": "#c8762a", "g": "v"}, {"s0": 1780, "s1": 1792, "sd": -1, "d": 9.07, "dep": 13, "h": 6.4, "c": "#c9a878", "n": 0, "j": "j", "k": "c", "r": "#9a4a34"}, {"s0": 1856, "s1": 1866, "sd": -1, "d": 9.3, "dep": 9, "h": 6.6, "c": "#dfe6ea", "n": 1, "j": "j", "a": "#2a6a5a", "g": "v"}, {"s0": 1892, "s1": 1904, "sd": -1, "d": 9.3, "dep": 13, "h": 6.4, "c": "#c9a878", "n": 0, "j": "j", "k": "c", "r": "#b0563a"}, {"s0": 2002, "s1": 2012, "sd": -1, "d": 9.6, "dep": 9, "h": 16, "c": "#f4f2ec", "n": 4, "j": "j", "a": "#1f3f8a", "g": "g"}, {"s0": 2212, "s1": 2230, "sd": -1, "d": 9.52, "dep": 13, "h": 31, "c": "#dfe6ea", "n": 9, "j": "v", "a": "#8a4a30", "g": "p"}, {"s0": 2336, "s1": 2348, "sd": -1, "d": 8.7, "dep": 12, "h": 6.4, "c": "#c87a5a", "n": 0, "j": "j", "k": "c", "r": "#9a4a34"}, {"s0": 2372, "s1": 2382, "sd": -1, "d": 9.75, "dep": 6, "h": 9.6, "c": "#d9b89a", "n": 2, "j": "b", "a": "#3a3f48", "g": "p"}, {"s0": 2384, "s1": 2394, "sd": -1, "d": 10.0, "dep": 6, "h": 6.6, "c": "#efe6d0", "n": 1, "j": "j", "a": "#b8312f", "g": "v"}, {"s0": 3290, "s1": 3308, "sd": -1, "d": 9.3, "dep": 13, "h": 28, "c": "#8a9aa8", "n": 8, "j": "b", "a": "#6a7078", "g": "p"}, {"s0": 3310, "s1": 3326, "sd": -1, "d": 9.3, "dep": 12, "h": 9.6, "c": "#efe6d0", "n": 2, "j": "j", "a": "#8a4a30", "g": "v"}, {"s0": 3394, "s1": 3408, "sd": -1, "d": 9.3, "dep": 10, "h": 16, "c": "#b8bcc4", "n": 4, "j": "r", "a": "#5a6470", "g": "v"}, {"s0": 3408, "s1": 3418, "sd": -1, "d": 9.3, "dep": 9, "h": 16, "c": "#f4f2ec", "n": 4, "j": "j", "a": "#3a3f48", "g": "v"}, {"s0": 3482, "s1": 3504, "sd": -1, "d": 9.3, "dep": 13, "h": 32, "c": "#9ab4c4", "n": 9, "j": "v", "a": "#8a4a30", "g": "v"}, {"s0": 3504, "s1": 3524, "sd": -1, "d": 9.3, "dep": 13, "h": 6.4, "c": "#dfe6ea", "n": 1, "j": "r", "a": "#b8312f", "g": "v"}, {"s0": 3524, "s1": 3540, "sd": -1, "d": 9.3, "dep": 12, "h": 24, "c": "#9ab4c4", "n": 7, "j": "v", "a": "#5a6470", "g": "v"}, {"s0": 3560, "s1": 3570, "sd": -1, "d": 9.3, "dep": 9, "h": 6.4, "c": "#a8684a", "n": 1, "j": "r", "a": "#6a4a8a", "g": "v"}, {"s0": 3580, "s1": 3596, "sd": -1, "d": 8.9, "dep": 12, "h": 31, "c": "#8a9aa8", "n": 9, "j": "b", "a": "#3a3f48", "g": "p"}, {"s0": 3626, "s1": 3648, "sd": -1, "d": 8.3, "dep": 13, "h": 37, "c": "#7fa8c8", "n": 11, "j": "v", "a": "#2a5a7a", "g": "v"}, {"s0": 3680, "s1": 3690, "sd": -1, "d": 8.21, "dep": 6, "h": 9.6, "c": "#d8d2c6", "n": 2, "j": "r", "a": "#2a5a7a", "g": "v"}, {"s0": 3440, "s1": 3456, "sd": 1, "d": 9.3, "dep": 12, "h": 28, "c": "#efe6d0", "n": 8, "j": "b", "a": "#3a3f48", "g": "p"}, {"s0": 3482, "s1": 3502, "sd": 1, "d": 9.3, "dep": 13, "h": 28, "c": "#b8bcc4", "n": 8, "j": "b", "a": "#5a6470", "g": "v"}, {"s0": 3504, "s1": 3524, "sd": 1, "d": 9.3, "dep": 13, "h": 24, "c": "#6a94b8", "n": 7, "j": "v", "a": "#5a6470", "g": "v"}, {"s0": 3526, "s1": 3544, "sd": 1, "d": 9.3, "dep": 13, "h": 31, "c": "#efe6d0", "n": 9, "j": "b", "a": "#1f6fc0", "g": "v"}, {"s0": 3556, "s1": 3578, "sd": 1, "d": 9.3, "dep": 13, "h": 25, "c": "#f0ead8", "n": 7, "j": "b", "a": "#5a6470", "g": "p"}, {"s0": 3580, "s1": 3590, "sd": 1, "d": 8.9, "dep": 9, "h": 9.6, "c": "#e8e2d6", "n": 2, "j": "b", "a": "#5a6470", "g": "v"}, {"s0": 3664, "s1": 3674, "sd": 1, "d": 8.9, "dep": 9, "h": 9.6, "c": "#efe6d0", "n": 2, "j": "j", "a": "#3a3f48", "g": "v"}, {"s0": 3782, "s1": 3798, "sd": -1, "d": 8.44, "dep": 12, "h": 6.4, "c": "#b8bcc4", "n": 1, "j": "r", "a": "#6a4a8a", "g": "v"}, {"s0": 4354, "s1": 4364, "sd": -1, "d": 8.2, "dep": 9, "h": 12.8, "c": "#8a9aa8", "n": 3, "j": "b", "a": "#6a7078", "g": "v"}, {"s0": 3780, "s1": 3802, "sd": 1, "d": 8.44, "dep": 13, "h": 32, "c": "#7fa8c8", "n": 9, "j": "v", "a": "#5a6470", "g": "v"}, {"s0": 3804, "s1": 3824, "sd": 1, "d": 8.2, "dep": 13, "h": 37, "c": "#7fa8c8", "n": 11, "j": "v", "a": "#2a5a7a", "g": "v"}, {"s0": 4044, "s1": 4058, "sd": 1, "d": 8.2, "dep": 10, "h": 22, "c": "#c9a878", "n": 6, "j": "b", "a": "#2a5a7a", "g": "v"}, {"s0": 4262, "s1": 4278, "sd": 1, "d": 8.94, "dep": 12, "h": 37, "c": "#b8bcc4", "n": 11, "j": "b", "a": "#6a7078", "g": "v"}, {"s0": 4622, "s1": 4638, "sd": -1, "d": 8.8, "dep": 12, "h": 31, "c": "#a8684a", "n": 9, "j": "b", "a": "#6a7078", "g": "p"}, {"s0": 4790, "s1": 4808, "sd": -1, "d": 8.8, "dep": 13, "h": 22, "c": "#d9b89a", "n": 6, "j": "b", "a": "#1f6fc0", "g": "v"}, {"s0": 4842, "s1": 4862, "sd": -1, "d": 8.8, "dep": 13, "h": 25, "c": "#a8684a", "n": 7, "j": "b", "a": "#6a7078", "g": "v"}, {"s0": 5050, "s1": 5066, "sd": 1, "d": 9.9, "dep": 12, "h": 32, "c": "#5f86a8", "n": 9, "j": "v", "a": "#2a5a7a", "g": "v"}, {"s0": 5114, "s1": 5124, "sd": 1, "d": 9.9, "dep": 9, "h": 12.8, "c": "#a8684a", "n": 3, "j": "b", "a": "#3a3f48", "g": "v"}, {"s0": 5124, "s1": 5144, "sd": 1, "d": 9.9, "dep": 13, "h": 31, "c": "#a8684a", "n": 9, "j": "b", "a": "#2a5a7a", "g": "p"}, {"s0": 5144, "s1": 5154, "sd": 1, "d": 9.9, "dep": 6, "h": 12.8, "c": "#f4f2ec", "n": 3, "j": "b", "a": "#3a3f48", "g": "v"}, {"s0": 5160, "s1": 5170, "sd": 1, "d": 9.9, "dep": 6, "h": 12.8, "c": "#d8d2c6", "n": 3, "j": "r", "a": "#6a7078", "g": "v"}, {"s0": 5170, "s1": 5184, "sd": 1, "d": 9.9, "dep": 10, "h": 32, "c": "#9ab4c4", "n": 9, "j": "v", "a": "#3a3f48", "g": "v"}, {"s0": 5186, "s1": 5204, "sd": 1, "d": 9.9, "dep": 13, "h": 6.4, "c": "#d9b89a", "n": 1, "j": "r", "a": "#1f3f8a", "g": "v"}, {"s0": 5220, "s1": 5242, "sd": 1, "d": 9.9, "dep": 13, "h": 37, "c": "#b8bcc4", "n": 11, "j": "b", "a": "#6a7078", "g": "v"}, {"s0": 5262, "s1": 5272, "sd": 1, "d": 9.9, "dep": 9, "h": 9.6, "c": "#e8e2d6", "n": 2, "j": "j", "a": "#5a6470", "g": "v"}, {"s0": 5292, "s1": 5302, "sd": 1, "d": 9.9, "dep": 9, "h": 9, "c": "#dfe6ea", "n": 2, "j": "r", "a": "#6a4a8a", "g": "v"}, {"s0": 5304, "s1": 5314, "sd": 1, "d": 9.9, "dep": 6, "h": 9.6, "c": "#b8bcc4", "n": 2, "j": "j", "a": "#2a5a7a", "g": "v"}, {"s0": 5316, "s1": 5326, "sd": 1, "d": 9.9, "dep": 9, "h": 12.8, "c": "#c8ccd2", "n": 3, "j": "j", "a": "#1f6fc0", "g": "v"}];
const CIRC7={n:'LAJEADO BY NIGHT',sub:'Dick · Taquari · Valeiro · shopping · Lial',file:'data7.json',km:'8,4 km · só largada e chegada · noite de lua cheia',laps:1,p2p:1,night:1,rio:1,vmul:[1.7,1.65,1.65],sk:2.4,dmax:1.2,draft:1,svd:45,party:1,
 vary:[[0,6384,VPQ,VPQT,.55],[6684,8526,VPQ,VPQT,.3]],xb:[],fx:FX7,flatX:[],zebra:[1240,3700,3770,4400,6734],veg:[],crowd:[[55, 275], [900, 1020], [2700, 2860], [3690, 3760], [4440, 4570], [8434, 8526]],stu:[[300, 760], [840, 1180], [2480, 2900], [3660, 3900], [4200, 4700], [6424, 6704]],sz:150,boxs:[420,1210,1900,2560,3320,3960,4680,5560,6514,7204,7964],res:2,tex:140,hill:0,fans:.35,hw2:1,cobble:[[8374,9999]],
 cut:['GRADESCO','LOJAS BAÍA','DROGA PRAIA','CHIQUITO','LOJAS COLIBRI','CONECTA'],logo:{'BANCO BRASILEIRO':['#ffe600','#1f3f9a']},SV:SV7.concat(SV6.filter(q=>q[1]<540)),SPEC:SPEC6,SIGNS:SIGNS7.concat(SIGNS6.filter(q=>q[1]<540)),LM2:LM27,PROPS:PROPS7};
//C7>
// ---------------------------------------------------------------- circuito 8: GP Lajeado (trechos das pistas 4 e 7)
const C8={"dupla":[[686,1532],[1788,2636]],"galo":836,"sz":2464,"cruz":[630,2690],"A4":1936,"B4":3950,"A7":4950,"B7":6736,"oB":2104.3,"k":1.0001,"L":3934},c8a=s=>s>=C8.A4&&s<=C8.B4?(s-C8.A4)*C8.k:null,c8b=s=>s>=C8.A7&&s<=C8.B7?C8.oB+(s-C8.A7)*C8.k:null;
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
// ---------------------------------------------------------------- circuito 9: Hora do Rush (pista 3 sem a Praça da Matriz)
const C9={"a":1800,"b":2218,"fil":37.2,"corte":380.8,"L":7380.5,"L3":7761.3},c9=s=>s<=C9.a?s:s>=C9.b?s-C9.corte:null;
const c9F=T=>T.map(r=>{const a=c9(r[0]),b=c9(r[1]);return a==null||b==null?null:[a,b].concat(r.slice(2))}).filter(Boolean);   // [s0,s1,...]
const c9P=T=>T.map(r=>{if(r[4]==='xy')return r;const a=c9(r[1]);return a==null?null:[r[0],a].concat(r.slice(2))}).filter(Boolean); // [nome,s,...]
const c9H=h=>h.slice(0,4).map(c9).concat(h.slice(4));
// trânsito (scripts/transito.js): [início, fim, tipo, faixas]; tipo 0 = avenida (carros e motos), 1 = rodovia (caminhões, ônibus e carros).
// Fica só onde a pista é larga; some antes do retorno apertado depois da ponte e na alça do viaduto, como na rua de verdade:
// quem está na rodovia segue reto para Estrela ou para Soledade, e o kart é que sai dela.
const C9T=[[40,760,0,[-.5,.5]],[3150,3430,1,[-.6,0,.6]],[4325,6765,1,[-.6,0,.6]]]; // faixas em fração da meia largura do asfalto
const CIRC9={n:'HORA DO RUSH',sub:'Benjamin · Taquari · Ravan · Ponte · BR-386 · Pasqualini',file:'data9.json',km:'7,4 km · volta única · trânsito na pista',laps:1,rush:1,traf:C9T,vmul:[1.83,1.782,1.782],draft:1,svd:45,dusk:1,
 vary:[[660,c9(2560),VPQ,VPQT,.34],[c9(7470),C9.L,VPQ,VPQT,.34],[0,660,VPQ,VPQT,.34],[c9(2560),c9(7470),VBR,VBRT,.08]],sz:640,boxs:[1100,1700,2300,2900,3450,4200,5000,5800,6600,7300].map(c9).concat(300),res:2,tex:140,hill:0,fans:.2,hw2:1,
 hump:[[3392,3527,3727,3852,8],[4720,4845,5045,5180,8]].map(c9H),wide:[[c9(2380),c9(3050)]],flatX:[[C9.a-20,c9(2450)]],
 SV:c9F(SV3),SPEC:SPEC3,SIGNS:c9P(SIGNS3),LM2:c9P(LM23),PROPS:c9P(PROPS3),cut:['POSTO VALEIRO','RAVAN','PARQUE BEIRA RIO','PRAÇA DA MATRIZ','IGREJA MATRIZ']};
// ---------------------------------------------------------------- circuito 11: Minuano (pista 7 até a Júlio e contorno da pista 1)
const C11={"A7":4539.756647327888,"L":4766,"o6":2185.8,"s6":2353.9},c11k=C11.A7-1339.9,c11a=T=>T.filter(r=>Math.max(r[0],r[1])<C11.A7-2),c11s=T=>T.filter(r=>r[4]==='xy'||r[1]<C11.A7-2),
 c11b=T=>T.filter(r=>r[0]>1360&&r[1]<1490).map(r=>[r[0]+c11k,r[1]+c11k].concat(r.slice(2))),c11g=T=>T.filter(r=>r[4]!=='xy'&&r[1]>1350&&r[1]<1488).map(r=>[r[0],r[1]+c11k].concat(r.slice(2)));
const CIRC11={n:'MINUANO',sub:'Benjamin · Parque dos Dick · Taquari · Matriz · Júlio',file:'data11.json',id:11,hz:7,temp:1,km:'4,8 km · 2 voltas · do sol ao temporal',laps:2,winter:1,vmul:[1.7,1.65,1.65],sk:2.4,dmax:1.2,draft:1,svd:45,party:1,
 vary:[[0,C11.L,VPQ,VPQT,.5]],xb:[],fx:FX7.filter(o=>o.s1<C11.A7-2),flatX:[],zebra:CIRC7.zebra.filter(a=>a<C11.A7),veg:[],crowd:[[55,275],[900,1020],[2700,2860],[3690,3760],[4440,4530]],stu:[[300,760],[840,1180],[2480,2900],[3660,3900],[4200,4500]],sz:150,boxs:[420,1210,1900,2560,3320,3960],res:2,tex:140,hill:0,fans:.22,hw2:1,
 cut:CIRC7.cut,logo:CIRC7.logo,SV:c11a(CIRC7.SV).concat(c11b(SV1)),SPEC:CIRC7.SPEC,SIGNS:c11s(CIRC7.SIGNS).concat(c11g(SIGNS1)),LM2:c11s(LM27),PROPS:c11s(PROPS7)};
// ---------------------------------------------------------------- circuito 12: Verão na Beira Rio
const C12={"L":5534,"beira":[272,2134],"morro":[2134,3136],"alto":[3136,4466],"volta":[4466,5534],"sz":562,"loc":{"ubs":[3220,-1],"eeem":[3078,1],"radio":[3682,1],"farm":[3950,1],"metal":[1824,1],"ser":[4842,1],"auto":[4294,1],"gg":[3872,-1],"split":[4246,1]}},C12Q=C12.loc;
const CIRC12={n:'VERÃO NA BEIRA RIO',sub:'Beira Rio · São Leopoldo · Arnoldo Uhry · Dois Irmãos',file:'data12.json',id:12,hz:12,verao:1,casas:1,km:'5,5 km por volta · 2 voltas · sol e muito calor',laps:2,vmul:[1.7,1.65,1.65],sk:2.4,dmax:1.2,draft:1,svd:45,party:1,
 beira:C12.beira,vista:[[330,790],[1540,2110]],alto:C12.alto,vary:[[0,C12.L,VPQ,VPQT,0]],xb:[],flatX:[],zebra:[],veg:[],crowd:[[C12.sz-95,C12.sz+110]],stu:[[C12Q.eeem[0]-90,C12Q.eeem[0]+70]],chairs:[[C12.sz-60,C12.beira[1]-40],[C12.alto[0]+40,C12.alto[1]-200]],sz:C12.sz,boxs:[700,1500,2300,3200,4100,5000],res:2,tex:140,hill:0,fans:.22,hw2:1,
 SV:[],SPEC:{},SIGNS:[['ESCOLA SÃO TONHO',C12Q.eeem[0],C12Q.eeem[1],'#1f5fb8','#ffffff',2.7,.8,24],['UBS NOVO TEMPO',C12Q.ubs[0],C12Q.ubs[1],'#ffffff','#1f7a4a',2.7,.8,24],['RÁDIO GERAL FM',C12Q.radio[0],C12Q.radio[1],'#d42a2a','#ffffff',2.6,.8,24],['FARMÁCIA DO PINHEIRO',C12Q.farm[0],C12Q.farm[1],'#1f7a3a','#ffffff',2.6,.8,24]],
 LM2:[['AV. BEIRA RIO',C12.sz+160,-1],['RIO TAQUARI',1750,-1],['ESCOLA SÃO TONHO',C12Q.eeem[0],C12Q.eeem[1]],['POSTO DE SAÚDE NOVO TEMPO',C12Q.ubs[0],C12Q.ubs[1]],['ALTO DA ARNOLDO UHRY',C12Q.ubs[0]+130,1],['RÁDIO GERAL FM',C12Q.radio[0],C12Q.radio[1]],['FARMÁCIA DO PINHEIRO',C12Q.farm[0],C12Q.farm[1]]],PROPS:[]};
// gente de cadeira e guarda-sol nos trechos abertos (verao.js põe os guarda-sóis em CIR.praia); cleanTrack() roda depois
function praia12(){CIR.praia=[];for(let s=CIR.beira[0]+40,n=0;s<CIR.alto[1]+700;s+=(n%3===2?74:9),n++){if(CIR.rural&&CIR.rural.some(q=>s>=q[0]&&s<q[1]))continue;const i=idxOf(s),g=TLA[i]===4?-1:TRA[i]===4?1:0;if(!g||Math.abs(K[i])>1/90)continue;const d=g*(HWA[i]+6.4),q=ptAt(s,d);if(FAC.some(f=>Math.hypot((f.x1+f.x2)/2-q[0],(f.y1+f.y2)/2-q[1])<5))continue;CIR.praia.push(q);for(const o of[-1.1,1.2]){const c=ptAt(s+o,d-g*.9);SPR.push({x:c[0],y:c[1],z:0,img:'chair'+((n*2+(o>0))%6),w:1.35,anim:n%6})}}}
// ---------------------------------------------------------------- circuito 10: Festa no Parque (Parque do Imigrante)
const C10={"L":2654,"S":{"chegada":[0,160],"campo":[160,434],"avparque":[434,666],"muller":[666,822],"br386":[822,1244],"adao":[1244,1474],"spohr":[1474,1718],"veit":[1718,1986],"muller2":[1986,2120],"azaleias":[2120,2236],"portal":[2236,2370],"pavilhoes":[2370,2654]},"piso":[[1244,1474],[1474,1718],[1718,1986],[2236,2370],[2370,2654]]};
const CIRC10={n:'FESTA NO PARQUE',sub:'BR-386 · Alberto Müller · Parque do Imigrante',file:'data10.json',id:10,hz:7,rz:10,km:'2,7 km por volta · 3 voltas · a noite cai e a festa começa',laps:3,festa:{portal:2270,parque:[[0,422],[2246,C10.L]],campo:[1062,-742,80],roda:[1061,-757],rodaRot:1.066,palco:[1070,-702],palcoRot:-2.75,barracas:[[104,1],[118,1],[132,1],[146,1],[214,-1],[230,-1],[246,-1],[262,-1],[290,-1],[306,-1],[322,-1],[338,-1],[354,-1],[370,-1]]},dusk:1,d0:.3,d1:.85,vmul:[1.7,1.65,1.65],sk:2.4,dmax:1.2,draft:1,svd:45,party:1,
 vary:[[424,2246,VPQ,VPQT,.12]],xb:[],fx:[],flatX:[],zebra:[],veg:[],cobble:C10.piso,crowd:[[0,434],[2236,C10.L]],stu:[],sz:66,boxs:[300,700,1100,1500,1900,2300],res:2,tex:140,hill:0,fans:.8,hw2:1,
 cut:[],logo:{},SV:[],SPEC:SPEC6,SIGNS:[],PROPS:[],
 LM2:[['PARQUE DO IMIGRANTE',20,-1],['RODA GIGANTE',220,1],['AV. PARQUE DO IMIGRANTE',474,1],['AV. ALBERTO MÜLLER',696,1],['BR-386',862,-1],['TORRE DA LIAL',1022,-1],['RUA ADÃO ELY SOBRINHO',1284,1],['RUA JOSÉ ALFREDO SPOHR',1534,1],['RUA EMÍLIO ALFREDO VEIT',1758,1],['AV. DAS AZALEIAS',2140,1],['PORTAL DO PARQUE',2246,1],['PAVILHÕES DA EXPOVALE',2410,-1]]};
// ---------------------------------------------------------------- circuito 13: GP da BR-386 (só a rodovia, com arquibancadas)
const C13={"m2":[416,426,436,446,456,466,476,486,496,506,516,526,536,546,556,566,576,586,596,606,616,626,636,646,656,666,676,686,696,706,716,726,736,746,756,766,776,786,796,806,816,826,836,846,856,866,876,886,896,904,914,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,3892,3900,3910,3920,3930,3940,3950,3960,3970,3980,3990,4000,4010,4020,4030,4040,4050,4060,4070,4080,4090,4100,4110,4120,4130,4140,4150,4160,4170,4180,4190,4200,4210,4220,4230,4240,4250,4260,4270,4280,4290,4300,4310,4320,4330,4340,4350,4360,4370,4380,4390,4400,4410,4420,4430,4440,4450,4460,4470,4480,4490,4500,4510,4520,4530,4540,4550,4560,4570,4580,4590,4600,4610,4620,4630,4640,4650,4660,4670,4680,4690,4700,4710,4720,4730,4740,4750,4760,4770,4778,4778,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,4796,0,10,20,30,40,50,60,70,80,90,100,110,120,130,140,150,160,170,180,190,200,210,220,230,240,250,260,270,280,290,300,310,320,330,340,350,360,370,380,390,400,410],"L":4802,"sz":292,"hump":[[1014,1044,1096,1126,7.1],[2314,2344,2410,2440,6.8],[3660,3690,3742,3772,7]],"arq":[[96,134,1],[156,280,1],[436,488,1],[588,696,1],[1256,1298,1],[1456,1538,1],[1580,1616,1],[1638,1800,1],[1938,1978,1],[2762,2824,1],[3004,3062,1],[3078,3196,1],[3248,3308,1],[3326,3416,1],[3448,3490,1],[3560,3610,1],[3954,4012,1],[4326,4378,1],[4568,4652,1]],"retorno":[4742,30],"alcas":[2088,2302,2450,2680],"baixo":[2034,2752],"pasq":[1070,3716],"fruki":292,"volta":4490};
const c13f=s=>{const a=C13.m2[Math.floor(s/10)];return a===undefined||a<0?null:(a+s%10)%C13.L}; // metro da pista 2 -> metro desta pista (mesmo lugar e sentido)
// totens de beira de estrada no trecho novo (nomes do Overture Maps Places; [nome, s, lado, grande])
const TOT13=[['MOTOMECÂNICA|LOCADORA',1236,1],['HOTEL|LOCATELLO',1284,1],['CROSSFIT|LAJEADO',1330,1],['REI DO BURGER',1566,1],['DOCES E SALGADOS|DA BABI',1668,1],['RAKASA|TUBOS E CONEXÕES',3040,1],['JUCA DAS PEÇAS',3096,1],['IGREJA BELÉM',3822,1],['COLETÂNIA|MÓVEIS',3862,1]];
// outdoors lidos nas fotos de rua (Mapillary, 2019 e 2023); o lugar de cada um é aproximado
const OUT13=[['ANUNCIE AQUI',1168,1,['#ffffff','#b3202a']],['SÃO PEDRO|FARMÁCIAS',1436,1,['#ffd400','#0a6b3a']],['ANUNCIE AQUI',1730,1,['#ffffff','#1d3fa3']],['ANUNCIE AQUI',1900,1,['#1d2f7a','#ffffff']],
 ['ANUNCIE AQUI',3176,1,['#c2202c','#ffffff']],['SECOBRE',3302,1,['#0e7d5c','#ffffff']],['UNI DUNI TÁ|FESTAS INFANTIS',3424,1,['#fff7d6','#d2378a']],['UNIVALES|GRADUAÇÃO',3486,1,['#1d3fa3','#ffd23f']],['ANUNCIE AQUI',3640,1,['#c2202c','#ffffff']]];
const CIRC13={n:'GP DA BR-386',sub:'Fruti · viaduto · shopping · trevo da RS-130',file:'data13.json',km:'4,8 km por volta · 2 voltas · arquibancada cheia na largada',laps:2,pro:1,id:13,hz:13,fica:[[-375,-1400,150]],totens:TOT13,shop:{frente:[-467,-1428,-304,-1319,-282,-1350],lado:1,alt:11,torre:42},passarela:[1498,-22.4,9.6,[8.7,-6.8,-21.4]],passarelas:[[1652,-22.4,9.6,[8.7,-6.8,-21.4]]],mureta:[[1380,1900,-6.85]],frentes:[['kia',1376,7,[-309.2,-1297.4,-286.9,-1281.9]],['zag',3344,4.6,null,21,24],['arco',3208,8,[-498,-1337.8,-527,-1343.5]]],outdoors:OUT13,palmas:[1396,1418,1440,1462,1530,1552,1574].map(s=>[s,13]),limpo:[[1380,1620,1],[1340,1410,1],[3306,3384,1],[3170,3250,1],[1400,1478,-1],[1534,1614,-1],[3374,3444,-1],...TOT13.concat(OUT13).map(t=>[t[1]-34,t[1]+34,t[2]])],arq:C13.arq.filter(a=>a[0]<C13.sz&&a[1]>C13.sz-140&&a[1]-a[0]>80),/* uma arquibancada só, ao lado do grid */vmul:[1.83,1.782,1.782],draft:1,svd:45,party:1,
 vary:[[0,C13.pasq[0]-90,VBR,VBRT,.08],[C13.pasq[0]-90,C13.pasq[0]+90,VPQ,VPQT,.34],[C13.pasq[0]+90,C13.pasq[1]-90,VBR,VBRT,.08],[C13.pasq[1]-90,C13.pasq[1]+90,VPQ,VPQT,.34],[C13.pasq[1]+90,C13.L,VBR,VBRT,.08]],sz:C13.sz,boxs:[700,1500,2300,3100,3900,4500],res:2,tex:140,hill:0,fans:.05,hw2:1,hump:C13.hump,humpNs:['VIADUTO DA PASQUALINI','VIADUTO DA RS-130','VIADUTO DA PASQUALINI'],crowd:[],SV:c8F(SV2,c13f).filter(r=>r[1]>r[0]),SPEC:SPEC2,SIGNS:c8P(SIGNS2,c13f),LM2:[...c8P(LM22,c13f),['SHOPPING DO VALE',1470,1],['TREVO DA RS-130',2090,1],['HOTEL LOCATELLO',1284,1]],PROPS:c8P(PROPS2.filter(p=>p[4]!=='xy'),c13f),cut:['POSTO VALEIRO','RAVAN']};
// ---------------------------------------------------------------- circuito 14: Lomba do Montanha
const C14={"L":3184,"ipes":[240,1482],"topo":[1578,1860],"desce":[1860,2738],"chao":[2738,3184],"sz":390,"pico":1734,"saltos":[2152,2286,2438,3012],"zmin":1.7,"zmax":60.1};
// nebl: [cota em que a neblina é fechada, cota em que acaba]; salto: onde ficam as lombas (scripts/ladeira.js)
const CIRC14={n:'LOMBA DO MONTANHA',sub:'Av. dos Ipês · Benjamin · Castro Alves · Albino Korndörfer',file:'data14.json',id:14,hz:14,casas:1,nebl:[12,34],nomes:[[0,150,'ACESSO À CARLOS SPOHR FILHO'],[150,C14.ipes[0],'RUA CARLOS SPOHR FILHO'],[C14.ipes[0],C14.ipes[1],'AV. DOS IPÊS'],[C14.topo[0],C14.pico,'RUA OSWALDO MATHIAS ELY'],[C14.desce[0],C14.desce[1],'RUA ALBINO KORNDÖRFER'],[C14.chao[0]+70,C14.L,'RUA ALCÍDIO BRUINSMA']],salto:C14.saltos,km:'3,2 km por volta · 2 voltas · saltos, ladeira e neblina',laps:2,vmul:[1.7,1.65,1.65],sk:2.4,dmax:1.34,draft:1,svd:45,party:1,
 cobble:[C14.desce],gravel:[C14.chao],vary:[[0,C14.L,VPQ,VPQT,0]],xb:[],flatX:[],zebra:[],veg:[],crowd:[[C14.sz-95,C14.sz+110],[C14.pico-70,C14.pico+90]],stu:[],sz:C14.sz,boxs:[700,1300,1900,2500,3000],res:2,tex:140,hill:0,fans:.22,hw2:1,
 SV:[],SPEC:{},SIGNS:[],LM2:[['AV. DOS IPÊS',C14.sz+140,-1],['AV. BENJAMIN CONSTANT',C14.ipes[1]+30,1],['ALTO DO MONTANHA',C14.pico,-1],['RUA ALBINO KORNDÖRFER',C14.desce[0]+70,1],['RUA ALCÍDIO BRUINSMA',C14.chao[0]+120,-1]],PROPS:[]};
// ---------------------------------------------------------------- circuito 15: Dois Caminhos
const C15={"L":3786,"benj":[1098,1430],"sete":[1430,3000],"spohr":[3000,3364],"br":[[3788,4390,900,1744],[4392,4854,2714,3564]],"openX":[[954,968],[1676,1692],[2766,2782],[3498,3512],[3784,3856],[4324,4458],[4788,4858]]};
// dvp: chance de um rival ir pelo atalho em cada bifurcação; dvv: quanto o piso de cada atalho segura a velocidade (50, 100 e 150cc), para o atalho limpo ganhar só um pouco da avenida
const CIRC15={n:'DOIS CAMINHOS',sub:'Castelo Branco · Benjamin · 7 de Setembro · Carlos Spohr',file:'data15.json',id:15,hz:15,casas:1,cruz:1,dvp:[.4,.4],dvv:[[.7,.72,.74],[.47,.49,.49]],nomes:[[0,C15.benj[0],'AV. PRESIDENTE CASTELO BRANCO'],[C15.benj[0],C15.benj[1],'AV. BENJAMIN CONSTANT'],[C15.sete[0],C15.sete[1],'AV. 7 DE SETEMBRO'],[C15.spohr[0],C15.spohr[1],'RUA CARLOS SPOHR FILHO'],[C15.spohr[1],C15.L+2,'AV. PRESIDENTE CASTELO BRANCO'],[C15.br[0][0],C15.br[0][1]+2,'ATALHO DA WALDEMAR ELY'],[C15.br[1][0],C15.br[1][1]+2,'ATALHO DA RIACHUELO']],km:'3,8 km por volta · 2 voltas · avenida ou atalho: você escolhe',laps:2,vmul:[1.7,1.65,1.65],sk:2,dmax:1.25,draft:1,svd:45,party:1,
 cobble:[[C15.br[0][0]+72,C15.br[0][1]-66]],gravel:[[C15.br[1][0]+72,C15.br[1][1]-66]],openX:C15.openX,vary:[[0,1e9,VPQ,VPQT,0]],xb:[],flatX:[],zebra:[],veg:[],crowd:[[C15.L-420,C15.L-300],[C15.br[0][2]+20,C15.br[0][2]+90],[C15.br[1][2]+10,C15.br[1][2]+80],[C15.br[0][3]-90,C15.br[0][3]-20]],stu:[],sz:200,boxs:[700,1300,1900,2500,3000],res:2,tex:140,hill:0,fans:.22,hw2:1,
 SV:[],SPEC:{},SIGNS:[],LM2:[['AV. CASTELO BRANCO',420,1],['AV. 7 DE SETEMBRO',C15.sete[0]+420,1]],PROPS:[]};
// ---------------------------------------------------------------- circuito 16: Rio Taquari
const C16={"L":4816,"sz":78,"fin":4656,"areia":[[426,668],[2764,3494]],"mad":[[668,2764]],"ponte":800,"emenda":24,"zr":-31.4,"havan":602,"pier":972,"br1952":2782,"varzea":3208,"bento":3494,"tecno":3654,"amizade":4584,"zmin":-30.5,"zmax":21.1};
const CIRC16={n:'RIO TAQUARI',sub:'Parque Ney Santos Arruda · ponte da BR-386 · Bento Rosa · Rua da Amizade',file:'data16.json',id:16,hz:16,verao:1,rural:[[C16.bento,C16.fin+60]],rio16:Object.assign({rioRef:[1500,300],parque:[504,828]},C16),casas:1,km:'4,8 km · só largada e chegada · areia e pista flutuante no rio',laps:1,p2p:1,vmul:[1.24,1.2,1.2],sk:2.2,dmax:1.22,draft:1,svd:45,party:1,
 areia:C16.areia,flut:C16.mad,emenda:C16.emenda,gravel:C16.areia.map(q=>[q[0],q[1],2]),cobble:[],beira:[C16.areia[1][0],C16.varzea],alto:[C16.tecno+200,C16.tecno+700],vista:[[0,C16.tecno+100]],
 nomes:[[0,C16.areia[0][0],'RUA OSVALDO ARANHA'],[C16.areia[0][0],C16.mad[0][0],'AREIA DA MARGEM'],[C16.mad[0][0],C16.mad[0][1],'PISTA FLUTUANTE · RIO TAQUARI'],[C16.mad[0][1],C16.varzea,'AREIA DA MARGEM'],[C16.varzea,C16.bento,'TRILHA DA VÁRZEA'],[C16.bento,C16.amizade,'RUA BENTO ROSA'],[C16.amizade,C16.L,'RUA DA AMIZADE']],
 vary:[[0,C16.L,VPQ,VPQT,0]],xb:[],flatX:[],zebra:[],veg:[],crowd:[[C16.sz-70,C16.sz+150],[C16.fin-120,C16.fin+40]],stu:[],sz:C16.sz,boxs:[600,1200,1800,2400,3000,3700,4300],res:2,tex:140,hill:0,fans:.22,hw2:1,
 SV:[],SPEC:{},SIGNS:[],LM2:[['PARQUE NEY SANTOS ARRUDA',C16.sz+60,-1],['RAVAN',C16.havan,-1],['PONTE DA BR-386',C16.ponte-60,1],['PÍER 386',C16.pier,-1],['RIO TAQUARI',1700,1],['BENTO ROSA, 1952',C16.br1952,-1],['FUNDOS DA UNIVALES',C16.tecno,-1],['RUA DA AMIZADE',C16.amizade-40,1]],PROPS:[]};
// ---------------------------------------------------------------- circuito 17: Da Lua ao Sol
const C17={"rural":[3574,4430],"L":7466,"sz":80,"fin":7150,"areia":[[1766,2008],[3408,3574]],"mad":[[2008,3408]],"ponte":2140,"emenda":24,"zr":-31.4,"pasq":6750,"hump":[[6694,6724,6776,6806,6.1]],"pontes":[[6694,6806,[85,90,94,98,100,102,103,104,104,103,102,101]]],"rampa":[608,940],"italo":998,"parque":1550,"osv":1688,"havan":1942,"pier":2312,"retorno":3408,"bento":3574,"alca":[4668,4982],"rs130":5932,"zmin":-30.5,"zmax":10.1};
const TOT17=TOT13.filter(t=>t[1]>1100&&t[1]<1700).map(t=>[t[0],t[1]+5679,t[2],t[3]]),OUT17=OUT13.filter(t=>t[1]>1100&&t[1]<1780).map(t=>[t[0],t[1]+5679,t[2],t[3]]);
const CIRC17={n:'DA LUA AO SOL',sub:'BR-386 · Parque Ney Santos Arruda · rio Taquari · Bento Rosa · Shopping do Vale',file:'data17.json',id:17,hz:17,
 rio16:Object.assign({},C17,{rioRef:[1500,300],parque:[504,800],sz:C17.parque-190,passeios:[[C17.italo+40,C17.parque-20],[C17.osv-40,C17.areia[0][0]-10],[C17.bento+60,C17.alca[0]-50]]}),
 casas:1,km:'7,1 km · só largada e chegada · da madrugada ao amanhecer',laps:1,p2p:1,vmul:[1.42,1.38,1.38],sk:2.2,dmax:1.22,draft:1,svd:45,party:1,
 luar:[[C17.sz,0],[C17.mad[0][0],.1],[C17.mad[0][0]+800,.24],[C17.retorno,.4],[C17.bento+550,.54],[C17.alca[0],.66],[C17.rs130,.82],[C17.pasq,.92],[C17.fin,1]],
 areia:C17.areia,flut:C17.mad,emenda:C17.emenda,gravel:C17.areia.map(q=>[q[0],q[1],2]),cobble:[],vista:[[C17.areia[0][0]-60,C17.alca[0]-150]],hump:C17.hump,openX:[[6690,6812]],rural:[C17.rural],humpNs:['VIADUTO DA PASQUALINI'],
 fica:[[-375,-1400,150]],shop:{frente:[-467,-1428,-304,-1319,-282,-1350],lado:1,alt:11,torre:42},passarela:[1498+5679,-19.8,12.2,[11.3,-4.2-3.9,-18.8]],passarelas:[[1652+5679,-18.9,13.1,[12.2,-8.1,-17.9]]],
 mureta:[[7070,7440,-7.9]],frentes:[['kia',1376+5679,7,[-309.2,-1297.4,-286.9,-1281.9]],['zag',7120,4.6,null,-33,24],['arco',7256,8,[-498,-1337.8,-527,-1343.5]]],totens:TOT17,outdoors:OUT17,
 palmas:[1396,1418,1440,1462,1530,1552,1574].map(s=>[s+5679,13+2.6]),limpo:[[1380,1620,1],[1340,1410,1]].map(q=>[q[0]+5679,q[1]+5679,q[2]]).concat([[7080,7160,-1],[7220,7300,-1]],TOT17.concat(OUT17).map(t=>[t[1]-34,t[1]+34,t[2]])),
 nomes:[[0,C17.rampa[0],'BR-386'],[C17.rampa[0],C17.italo,'ALÇA DA BENTO ROSA'],[C17.italo,C17.parque+30,'RUA ITALO REALI'],[C17.parque+30,C17.areia[0][0],'RUA OSVALDO ARANHA'],[C17.areia[0][0],C17.mad[0][0],'AREIA DA MARGEM'],[C17.mad[0][0],C17.mad[0][1],'PISTA FLUTUANTE · RIO TAQUARI'],[C17.mad[0][1],C17.bento,'RETORNO DE AREIA'],[C17.bento,C17.alca[0],'RUA BENTO ROSA'],[C17.alca[0],C17.alca[1],'ALÇA DA BR-386'],[C17.alca[1],C17.L,'BR-386']],
 vary:[[0,C17.rampa[0],VBR,VBRT,.08],[C17.rampa[0],C17.alca[1],VPQ,VPQT,0],[C17.alca[1],C17.L,VBR,VBRT,.08]],xb:[],flatX:[],zebra:[],veg:[],crowd:[[C17.sz-60,C17.sz+130],[C17.parque-120,C17.osv],[C17.retorno+20,C17.bento-10],[C17.fin-120,C17.fin+20]],stu:[],sz:C17.sz,boxs:[620,1300,1900,2600,3300,4000,4700,5400,6100,6900],res:2,tex:140,hill:0,fans:.16,hw2:1,
 SV:[],SPEC:{},SIGNS:[],LM2:[['PARQUE NEY SANTOS ARRUDA',C17.parque-90,1],['PONTE DA BR-386',C17.ponte-60,1],['RIO TAQUARI',2700,1],['BENTO ROSA',C17.bento+40,-1],['TREVO DA RS-130',C17.rs130,1],['SHOPPING DO VALE',C17.fin-60,1]],PROPS:[]};
// ---------------------------------------------------------------- circuito 18: Noite na Mata
const C18={"acesso":724,"lenz":1136,"dell":1684,"stein":2664,"uhry":3030,"mata":[[[838,1138],[1302,1372],[1538,1638],[3624,3966]],[[104,208],[300,446],[514,612],[904,1138],[1272,1522],[1590,1716],[2246,2398],[2506,2634],[3636,4016]]],"spohr":4104,"L":4262,"zmin":-25.7,"zmax":1.4};
// breu: noite escura; susto: trechos de mata onde um bicho pode atravessar (scripts/susto.js); mata3: mata fechada (mundo.js)
const CIRC18={n:'NOITE NA MATA',sub:'Carlos Spohr Filho · Frederico Dellbrugge · Henrique Stein Filho · Arnoldo Uhry',file:'data18.json',id:18,hz:18,casas:1,breu:1,mata3:[[913,-1],[1063,-1],[1337,-1],[1588,-1],[3710,-1],[3881,-1],[156,1],[373,1],[563,1],[1021,1],[1397,1],[1653,1],[2322,1],[2570,1],[3731,1],[3921,1],[1236,-1],[1236,1],[1536,1],[3546,-1],[3996,-1],[3546,1]],susto:[[1236,1634],[3546,4016]],nomes:[[C18.acesso,C18.lenz,'ACESSO À RS-130']],km:'4,3 km por volta · 2 voltas · noite, cerração e mata fechada',laps:2,vmul:[1.7,1.65,1.65],sk:2.4,dmax:1.2,draft:1,svd:45,party:1,
 cobble:[],gravel:[[1176,1674],[3486,4056]],vary:[[0,C18.L,VPQ,VPQT,0]],xb:[],flatX:[],zebra:[],veg:[],crowd:[[0,120]],stu:[],sz:40,boxs:[500,1000,1500,2000,2500,3000,3500,4000],res:2,tex:140,hill:0,fans:.12,hw2:1,
 SV:[],SPEC:{},SIGNS:[],LM2:[['RUA CARLOS SPOHR FILHO',140,-1],['ACESSO À RS-130',C18.acesso+60,1],['RUA FREDERICO H. DELLBRUGGE',C18.lenz+90,1],['AV. HENRIQUE STEIN FILHO',C18.stein+60,-1],['RUA ARNOLDO UHRY',C18.uhry+80,1],['MATA DO ARNOLDO UHRY',C18.mata-120,-1]],PROPS:[]};
// ---------------------------------------------------------------- circuito 20: Cidade em Obras
const C20={"L":2662,"koll":566,"conr":860,"benj":1806,"kiel":1940,"sete":2182,"br":[[2664,3054,670,1070],[3056,3816,1112,1720],[3818,4200,1964,2358]],"openX":[[714,732],[1008,1024],[1158,1174],[1658,1674],[2008,2026],[2296,2312],[2704,2724],[2994,3016],[3094,3116],[3756,3778],[3860,3878],[4140,4170]]};
const CIRC20={n:'CIDADE EM OBRAS',sub:'7 de Setembro · Pedro Kolling · Irmão Emílio Conrado · Benjamin',file:'data20.json',id:20,hz:20,casas:1,cruz:1,obras:{"planos":[[1,0,0],[0,1,1],[1,0,1]],"z":[[{"t":"f","a":230,"b":320,"l":1},{"t":"f","a":1240,"b":1330,"l":-1},{"t":"f","a":1450,"b":1550,"l":1},{"t":"f","a":2420,"b":2500,"l":-1}],[{"t":"f","a":195,"b":255,"l":-1},{"t":"f","a":335,"b":415,"l":1},{"t":"r","s":930},{"t":"r","s":2440}],[{"t":"i","a":215,"b":335,"w":1.5},{"t":"r","s":1250},{"t":"f","a":1440,"b":1540,"l":-1},{"t":"f","a":2410,"b":2490,"l":1}]]},gruas:[[-1040,390,-5,30],[-838,-383,4.6,34],[-1126,-549,2.6,28]],nomes:[[0,C20.koll,'AV. 7 DE SETEMBRO'],[C20.koll,C20.conr,'RUA PEDRO KOLLING'],[C20.conr,C20.benj,'RUA IRMÃO EMÍLIO CONRADO'],[C20.benj,C20.kiel,'AV. BENJAMIN CONSTANT'],[C20.kiel,C20.sete,'RUA CARLOS JACOB KIELING'],[C20.sete,C20.L+2,'AV. 7 DE SETEMBRO'],[C20.br[0][0],C20.br[0][1]+2,'DESVIO DA JOSÉ SCHMATZ'],[C20.br[1][0],C20.br[1][1]+2,'DESVIO DA PADRE THEODORO AMSTAD'],[C20.br[2][0],C20.br[2][1]+2,'DESVIO DA ZÉLIA DUTRA ABICHEQUER']],km:'2,7 km por volta · 3 voltas · os desvios mudam a cada volta',laps:3,vmul:[1.7,1.65,1.65],sk:2,dmax:1.22,draft:1,svd:45,party:1,
 cobble:[[C20.br[1][0]+64,C20.br[1][1]-60]],gravel:[[C20.br[0][0]+64,C20.br[0][1]-60,1],[C20.br[2][0]+64,C20.br[2][1]-60]],openX:C20.openX,vary:[[0,1e9,VPQ,VPQT,0]],xb:[],flatX:[],zebra:[],veg:[],crowd:[[40,200],[1090,1130],[1735,1790]],stu:[],sz:130,boxs:[450,900,1350,1800,2250],res:2,tex:140,hill:0,fans:.2,hw2:1,
 SV:[],SPEC:{},SIGNS:[],LM2:[['AV. 7 DE SETEMBRO',120,1],['RUA IRMÃO EMÍLIO CONRADO',1090,1]],PROPS:[]};
// ---------------------------------------------------------------- circuito 19: Primavera Florida
const C19={"benj":530,"sebas":978,"cerej":1542,"paulo":1828,"laranj":2462,"schmidt":2618,"weiler":3124,"cinam":3282,"korn":3462,"weiler2":3506,"ipes":3768,"L":3836,"zmin":1.6,"zmax":52.8,"mata":[[[3122,3228]],[[210,600]]]};
const CIRC19={n:'PRIMAVERA FLORIDA',sub:'Av. dos Ipês · Benjamin · Cerejeiras · Laranjeiras · Cinamomos',file:'data19.json',id:19,hz:19,casas:1,primav:1,mata3:[[3175,-1],[308,1],[503,1]],flora:[[0,530,"ipe",13],[530,978,"rosa",17],[978,1542,"jaca",14],[1542,1828,"cereja",11],[1828,2462,"jaca",15],[2462,2618,"branca",12],[2618,3124,"rosa",13],[3124,3282,"ipe",14],[3282,3462,"lilas",12],[3462,3768,"cereja",13],[3768,3836,"ipe",13]],nomes:[[0,C19.benj,'AVENIDA DOS IPÊS'],[C19.benj,C19.sebas,'AV. BENJAMIN CONSTANT'],[C19.sebas,C19.cerej,'RUA JOÃO SEBASTIANY'],[C19.cerej,C19.paulo,'RUA DAS CEREJEIRAS'],[C19.paulo,C19.laranj,'RUA PAULO JOSÉ SCHLABITZ'],[C19.laranj,C19.schmidt,'RUA DAS LARANJEIRAS'],[C19.schmidt,C19.weiler,'AV. JOÃO ALBERTO SCHMIDT'],[C19.weiler,C19.cinam,'RUA JOÃO WEILER KLEIN'],[C19.cinam,C19.korn,'RUA DOS CINAMOMOS'],[C19.weiler2,C19.ipes,'RUA JOÃO WEILER KLEIN'],[C19.ipes,C19.L+2,'AVENIDA DOS IPÊS']],km:'3,8 km por volta · 2 voltas · ruas floridas, sobe e desce',laps:2,vmul:[1.7,1.65,1.65],sk:2,dmax:1.25,draft:1,svd:45,party:1,
 cobble:[],gravel:[],vary:[[0,C19.L,VPQ,VPQT,0]],xb:[],flatX:[],zebra:[],veg:[],crowd:[[0,110],[C19.cerej+60,C19.cerej+140],[C19.cinam+60,C19.cinam+130]],stu:[],sz:40,boxs:[500,1000,1500,2000,2500,3000,3500],res:2,tex:140,hill:0,fans:.18,hw2:1,
 SV:[],SPEC:{},SIGNS:[],LM2:[['AVENIDA DOS IPÊS',110,1],['AV. BENJAMIN CONSTANT',C19.benj+70,-1],['RUA JOÃO SEBASTIANY',C19.sebas+70,1],['RUA DAS CEREJEIRAS',C19.cerej+50,-1],['RUA PAULO J. SCHLABITZ',C19.paulo+70,1],['RUA DAS LARANJEIRAS',C19.laranj+45,1],['AV. JOÃO ALBERTO SCHMIDT',C19.schmidt+70,-1],['RUA DOS CINAMOMOS',C19.cinam+50,1]],PROPS:[]};
// ---------------------------------------------------------------- circuito 21: Parque do Engenho
const C21={"mata":108,"lagoO":488,"subida":616,"acesso":766,"roda":876,"lagoL":946,"L":990,"zmin":-10.1,"zmax":-0.1,"pontes":[132,275,890],"vert":[890],"lago":[241.7,-343.6,241.6,-342.6,242.4,-342.2,252.2,-345.2,263.7,-354.9,266.5,-356.1,268.9,-354.2,274.9,-351.8,281.1,-350.5,284.9,-352,291.6,-356.5,297.6,-362.7,302.5,-369.9,306.4,-377.8,308.5,-384.6,310.1,-393.1,307,-410.3,305.1,-416.4,303.8,-436.5,304.4,-447.2,302.7,-454.5,296.3,-461.2,287.7,-466.5,272.8,-467.8,268.1,-466.5,264.4,-462.4,262.4,-452.3,263.7,-442.1,267.5,-435.4,269.7,-424.7,269.7,-404,268.7,-393.3,266.5,-382.8,261.5,-365.5,241.7,-343.6],"arroio":[420,-700,424,-683,418,-658,400,-611,385,-574,366,-535,351,-513,340,-492,334,-470,332,-452,331,-425,331.5,-398,328,-374,319.5,-351,303,-335,286,-325,258,-317,229,-307,219,-302,204,-291,185,-270,185,-258,193,-238],"vertedouro":[246,-350,250,-338,254,-326,258,-317],"parque":[[311.4,-573.7,288.4,-548.8,303.9,-534.3,256.7,-482.8,241.1,-448.7,228.6,-390.3,225.7,-371.5,158.5,-384.8,156.2,-344.6,135.6,-318.1,82.9,-282.2,135.9,-227.6,197.5,-261.8,193.3,-270.5,241.3,-302.7,256.9,-284.7,295,-312.7,304.9,-324.3,320.1,-349.6,339.3,-377.8,341.3,-403.2,332.5,-421.7,447.4,-586.5,374.9,-633.6,311.4,-573.7]],"rodaXY":[256.5,-322]};
const CIRC21={n:'PARQUE DO ENGENHO',sub:'Lago · Arroio do Engenho · mata · roda d\'água do moinho',file:'data21.json',id:21,hz:21,casas:1,parque:C21,mata3:[],nomes:[[0,C21.mata,'MARGEM DO LAGO'],[C21.mata,C21.lagoO,'MATA DO ARROIO DO ENGENHO'],[C21.lagoO,C21.subida,'MARGEM DO LAGO'],[C21.subida,C21.acesso,'TRILHA DA MATA'],[C21.acesso,C21.roda,'ACESSO DO PARQUE'],[C21.roda,C21.lagoL,'RODA D\'ÁGUA DO ENGENHO'],[C21.lagoL,C21.L+2,'MARGEM DO LAGO']],km:'1,0 km por volta · 5 voltas · só dentro do parque, em volta do lago',laps:5,vmul:[1.46,1.42,1.42],sk:2,dmax:1.25,draft:1,svd:45,party:1,
 cobble:[[C21.acesso,C21.roda-4]],gravel:[[0,C21.mata,0],[C21.mata,C21.lagoO,1],[C21.lagoO,C21.subida,0],[C21.subida,C21.acesso,1],[C21.roda-4,C21.L+2,0]],wood:C21.pontes.map(c=>[c-7,c+7]),hump:C21.pontes.map(c=>[c-15,c-5,c+5,c+15,1.3]),vary:[[0,C21.L,VPQ,VPQT,0]],xb:[],flatX:[],zebra:[],veg:[],crowd:[],stu:[],sz:40,boxs:[210,420,700],res:2,tex:140,hill:0,fans:.07,hw2:1,
 SV:[],SPEC:{},SIGNS:[],LM2:[],PROPS:[]};
// ---------------------------------------------------------------- circuito 22: Parque dos Dick
const C22={"letreiro":58,"lago":[-610.4,345.2,-598.1,367.9,-594.1,393.8,-596.4,406,-603.1,416.7,-624,432.5,-625.3,434.5,-625.3,436.4,-624.6,437.3,-622.9,437.7,-618.4,437.2,-593.8,431.7,-571.9,425,-521,417.4,-517.3,415.7,-514.5,412.2,-513.9,409,-529.3,357.5,-542.4,330.8,-549.8,318.5,-556.7,308.7,-569.9,296.5,-580.7,288.4,-608.2,270.9,-615.7,268.7,-627,269.3,-638.7,273.2,-645.2,277.7,-648.8,284.3,-650.8,291,-650.6,298.9,-646.9,309.2,-635,326.3,-610.4,345.2],"mata":[[[244,448],[2016,2172]],[[134,444],[1440,1484]]],"estac":428,"abott":518,"pinheiro":788,"benj":944,"hosp":1078,"santos":1328,"rotula":1464,"sul":1552,"corrida":1726,"concha":[-592,561.6,-597.7,539,-611,542.3,-605.3,564.9,-592,561.6],"schmatz":1938,"sthal":2032,"santos2":2114,"L":2172,"zmin":-26,"zmax":-5.6,"zl":-25.96,"pontes":[274,1656],"ilha":[-584,372.4,-585.4,371,-585.8,369.6,-584.9,364.9,-583.7,360.5,-580.6,356.7,-578.2,356.9,-574.6,359.5,-573.3,359.7,-561.4,355,-554.5,354.6,-552,355.2,-550.5,358,-550.7,359.3,-554.7,361.7,-570.8,367.5,-582.2,372.7,-584,372.4],"arroio":[-699.9,163.5,-695.9,166.3,-599.4,207.1,-588.5,207.1,-576.6,196.3,-554.2,222.1,-544.9,242.2,-513.4,293.8,-491.8,306.2,-480.1,332.6,-479.9,373.6,-447.1,402.3,-432.8,431.7,-424.5,438.9,-414.6,443.3,-398.5,441.3,-382.4,445.6,-375.6,460.1,-373.8,470.9,-366.5,493.4,-353.3,511.5,-347.8,522.8,-343.1,554.3,-352.2,563.9,-362.1,569,-382.9,574.5,-393.3,578.8,-432.8,585,-455.9,594.3,-474.9,622.2,-494.1,640.3,-531.1,662.7,-539.4,670,-545.4,683.1,-563,709.5],"parque":[[-736.7,541,-481.2,587.4,-337.5,580.3,-190.1,525.3,-257.6,361.2,-322.5,198,-393.8,237.1,-449.9,189.9,-550.9,164.2,-637.6,162.5,-699.6,157.3,-726.9,452,-736.7,541],[-272.7,642,-231.1,630.3,-256.7,564.2,-369.8,613.1,-272.7,642]],"trilhas":[[-550.5,569.4,-633.8,565.4],[-538.8,452.9,-573.9,465.9,-561.5,499.3],[-503.6,416.6,-621.8,440.9,-628,438.6,-627.3,433.8,-607.3,413,-601.7,404,-599.7,393.7,-603.5,369.7,-614.8,348.9,-639,330.2,-652.2,311.4,-656.7,290.4,-646,270,-624.6,261.4,-603.1,264.3,-558.3,293.5,-541.8,315.7,-521,356.8,-517.9,367.4],[-517.9,367.4,-503.6,416.6],[-503.6,416.6,-498.9,433.7],[-474.3,358.9,-484.6,360.8,-517.9,367.4],[-462.6,426.1,-453.5,438.5],[-404.9,398.8,-404.3,382.6,-416.2,347],[-371.5,312.7,-373.6,322.5,-386.1,331.8,-403.7,342.6,-416.2,347,-421.4,348.8,-454.2,354.5,-474.3,358.9],[-423.7,401.9,-428.8,395.2,-434.9,392.1,-438.8,384.2,-446.9,379.3,-474.3,358.9],[-541.8,315.7,-515.6,299.4,-513.8,298.5,-505,293.9,-481.4,281.5,-444.1,271.7,-417.3,276.8,-391.9,293.8,-371.5,312.7,-365,318.9,-361.6,326.1],[-420.3,417.7,-423.7,401.9,-404.9,398.8,-394.6,397.1,-386.1,391.4,-379.3,385.2,-372,371.3,-368.4,357.9,-371.8,347.5,-380.8,341.3,-403.7,342.6],[-332.9,382,-341.1,382.7,-368.4,357.9],[-290,301.2,-355.1,310.6,-359.3,316.6,-360.8,323,-361.6,326.1,-380.8,341.3]],"ginasio":[-615.1,506,-685.6,499.7,-690,549.3,-619.5,555.6,-615.1,506],"rot":[-244,378,13.5],"pq":[[122,510],[1552,1938]],"slago":122,"smata":254,"sconcha":1920,"rodaXY":[-559.2,382.9],"limpa":[[-403,505,27],[-566,476,13],[-548,470.5,13],[-478,486,19],[-492,530,29],[-462,524,29],[-432,518,29],[-352,488,13],[-507,487,11],[-565,436,17],[-601,552,13],[-634,529,30],[-670,526,30],[-244,378,15],[-559.2,382.9,34],[-585,340,45],[-600,280,26],[-590,405,24]],"subida":254,"roda":428};
const CIRC22={n:'PARQUE DOS DICK',sub:'Letreiro de Lajeado · lago · mata · Benjamin · pista de corrida · ginásio',file:'data22.json',id:22,hz:22,casas:1,parque:C22,dick:1,limpaXY:C22.limpa,mata3:[],nomes:[[0,C22.slago,'RUA SANTOS FILHO'],[C22.slago,C22.smata,'MARGEM DO LAGO'],[C22.smata,C22.estac,'TRILHA DA MATA'],[C22.estac,C22.abott,'ESTACIONAMENTO DO PARQUE'],[C22.abott,C22.pinheiro,'RUA JOÃO ABOTT'],[C22.pinheiro,C22.benj,'RUA PINHEIRO MACHADO'],[C22.benj,C22.santos,'AV. BENJAMIN CONSTANT'],[C22.santos,C22.sul,'RUA SANTOS FILHO'],[C22.sul,C22.corrida,'GRAMADO DO PARQUE'],[C22.corrida,C22.sconcha,'PISTA DE CORRIDA'],[C22.sconcha,C22.schmatz,'CONCHA ACÚSTICA'],[C22.schmatz,C22.sthal,'RUA NORBERTO D. SCHMATZ'],[C22.sthal,C22.santos2,'RUA ROBERTO STHALSCHMIDT'],[C22.santos2,C22.L+2,'RUA SANTOS FILHO']],km:'2,2 km por volta · 3 voltas · parque, lago e a quadra do centro',laps:3,vmul:[1.6,1.55,1.55],sk:2,dmax:1.25,draft:1,svd:45,party:1,
 cobble:[[0,122],[C22.rotula-50,1552],[1938,C22.L+2]],gravel:[[122,C22.smata,0],[C22.smata,C22.estac,1],[C22.estac,510,0],[1552,C22.corrida,0],[C22.corrida,1938,3]],wood:C22.pontes.map(c=>[c-7,c+7]),hump:C22.pontes.map(c=>[c-15,c-5,c+5,c+15,1.1]),vary:[[0,C22.L,VPQ,VPQT,0]],xb:[],flatX:[],zebra:[],veg:[],crowd:[[C22.benj+40,C22.benj+120],[C22.santos+30,C22.santos+100]],stu:[],sz:40,boxs:[300,640,980,1380,1760],res:2,tex:140,hill:0,fans:.14,hw2:1,
 SV:[],SPEC:{},SIGNS:[],LM2:[['RUA JOÃO ABOTT',C22.abott+60,1],['RUA PINHEIRO MACHADO',C22.pinheiro+50,-1],['AV. BENJAMIN CONSTANT',C22.benj+60,1],['RUA SANTOS FILHO',C22.santos+60,-1],['RUA NORBERTO D. SCHMATZ',C22.schmatz+30,1]],PROPS:[]};
// ---------------------------------------------------------------- circuito 23: Lajeado do Alto
const C23={"matriz":146,"rio":526,"rioF":1238,"dick":1678,"dickF":2248,"pasq":2960,"trevo":3508,"trevoF":3916,"lyall":4072,"lyallF":4510,"br":4942,"eng":5538,"engF":5850,"centro":5978,"julio":6478,"saltos":[1420,2560,4640,4950,5500],"L":6850,"zmin":-14,"zmax":84.4,"alt":[334,334,334,333,332,331,330,329,327,325,323,320,318,315,313,310,307,304,301,297,294,290,286,282,278,273,269,264,260,255,251,247,243,240,237,235,233,232,231,230,230,230,231,231,232,234,235,236,238,240,242,243,245,247,249,250,252,254,255,256,258,259,260,261,262,263,264,265,266,267,267,268,268,268,269,269,269,269,269,269,269,269,269,270,270,270,271,271,271,272,272,273,274,275,276,277,279,281,284,287,290,293,297,301,305,309,312,315,318,320,322,322,323,323,322,321,319,317,316,314,312,310,309,307,305,304,302,300,299,297,295,293,291,289,287,285,283,280,278,275,272,269,266,263,260,257,253,250,246,242,238,234,230,226,222,217,213,209,205,203,200,198,196,194,193,191,190,188,187,185,184,183,182,181,180,179,179,178,178,177,177,176,176,175,175,175,175,175,175,174,175,175,175,175,175,175,176,176,176,177,177,178,179,179,180,181,181,182,183,183,184,185,186,186,187,188,188,189,189,189,190,190,190,191,191,191,191,191,191,191,191,191,191,191,191,191,191,191,191,191,191,191,191,192,192,192,192,193,193,193,194,194,195,195,195,196,196,196,197,197,197,197,197,198,198,198,197,197,197,197,197,197,197,196,196,196,196,196,196,196,196,197,197,197,198,198,199,200,201,201,202,203,205,206,207,209,210,212,213,215,217,218,220,222,224,226,228,230,232,235,237,239,241,244,246,248,250,253,255,257,260,262,264,267,269,271,273,275,278,280,282,284,286,288,290,292,293,295,297,298,300,301,302,304,305,306,306,307,308,308,309,309,311,315,319,321,313,310,310,310,310,310,309,309,309,309,308,308,308,307,307,307,306,306,305,305,304,304,303,302,301,301,300,299,298,296,295,294,293,291,290,288,287,285,283,282,280,278,277,275,273,271,270,268,267,265,264,262,261,259,258,256,255,254,253,251,250,249,248,247,246,245,244,243,242,241,240,239,238,237,236,235,234,233,232,231,229,228,227,226,225,224,223,222,220,219,218,217,216,215,214,214,213,212,212,211,210,210,210,209,209,209,209,209,209,209,209,210,210,210,211,211,211,212,212,213,213,214,215,215,216,217,218,218,219,220,222,223,224,226,227,229,230,232,234,236,238,240,242,245,247,249,252,254,257,259,262,265,267,270,272,275,278,280,283,285,288,290,293,295,298,300,302,305,307,309,311,313,315,317,319,322,324,327,329,332,334,336,338,340,342,344,345,347,348,350,351,352,353,355,356,357,358,359,360,361,362,363,364,365,366,367,368,369,370,372,373,374,376,377,378,379,381,383,385,387,389,391,394,396,399,402,404,407,410,414,417,420,424,427,431,435,438,442,446,450,454,458,462,466,468,470,472,473,474,474,474,473,472,471,469,466,464,461,457,454,451,448,445,442,440,438,436,435,433,432,431,430,429,428,427,426,425,424,423,422,421,422,424,427,427,418,414,413,412,411,410,408,407,406,405,404,403,403,402,401,400,399,399,398,398,397,397,397,396,396,396,396,396,396,396,396,396,396,396,396,396,397,397,397,397,398,398,399,400,401,403,404,406,409,411,414,417,420,423,427,430,433,435,438,440,443,445,446,448,450,451,452,453,454,455,456,456,456,457,457,457,457,456,456,456,456,455,455,454,454,453,452,451,450,449,448,446,445,443,441,438,436,433,430,428,425,422,419,416,413,410,407,404,402,399,398,396,395,394,393,393,393,393,393,394,395,396,396,398,399,400,401,402,404,405,406,408,409,411,412,414,415,417,418,420,421,422,424,425,426,427,428,429,430,431,431,432,432,432,433,433,433,433,433,433,432,432,432,431,431,431,430,430,429,428,428,427,427,426,426,425,424,424,423,422,421,421,420,419,418,418,417,416,415,414,413,412,411,410,409,408,407,405,404,403,402,401,399,398,397,396,394,393,392,391,390,388,387,386,385,384,383,382,381,380,379,378,377,377,376,375,375,374,374,374,373,373,373,373,373,374,374,374,375,375,376,377,377,378,379,380,380,381,382,383,383,384,385,386,386,387,388,388,389,389,390,390,391,391,392,392,393,394,394,395,396,397,398,399,401,402,404,406,409,412,414,417,420,423,427,430,433,436,439,442,445,448,452,455,458,461,465,468,471,475,478,481,484,487,490,493,495,498,501,503,506,509,512,515,518,521,525,528,531,535,538,542,545,549,552,556,559,562,566,569,573,576,579,583,586,590,594,597,601,605,609,612,616,620,624,629,633,637,641,645,649,654,658,662,666,670,675,679,683,687,691,695,699,703,707,711,715,719,722,726,730,734,737,741,745,748,752,755,759,763,766,770,773,777,780,784,787,791,794,797,800,804,807,810,813,816,819,821,824,826,829,831,834,836,838,840,842,844,845,847,848,850,851,852,853,854,855,855,856,856,857,857,857,856,856,855,855,854,853,852,850,849,847,845,843,840,838,835,832,829,826,822,819,815,812,807,803,798,793,788,783,778,773,768,763,758,753,749,744,739,734,729,725,720,715,710,706,701,696,692,687,683,678,673,669,664,660,655,651,646,641,637,632,628,623,618,614,609,604,600,595,592,588,585,582,578,576,573,570,567,564,562,559,557,554,551,549,546,544,541,539,536,534,531,529,526,526,527,528,527,517,511,509,506,504,501,499,496,494,491,489,487,484,482,480,478,476,474,472,470,468,467,465,464,462,461,459,458,456,455,454,452,451,450,448,447,446,445,443,442,441,440,438,437,436,435,433,432,431,430,428,427,426,425,424,422,421,420,419,418,417,416,415,414,414,413,412,412,411,411,410,410,410,410,413,417,420,418,411,411,412,412,413,414,415,416,417,418,419,420,422,423,424,426,427,429,431,432,434,435,437,439,441,442,444,446,448,449,451,453,455,456,458,460,462,463,465,466,468,469,471,472,474,475,476,477,478,479,480,480,481,481,482,482,482,483,483,483,483,482,482,482,481,481,480,480,479,479,478,477,476,475,474,473,472,471,470,469,468,466,465,464,462,461,460,458,457,455,453,452,450,448,446,445,443,441,439,437,434,432,430,427,425,422,420,417,414,411,408,406,403,400,397,394,391,388,385,381,378,375,372,369,366,363,360,356,353,350,347,343,340,338,339,339,337,326,319,316,312,309,305,302,298,295,291,288,284,281,277,274,271,267,264,261,258,255,252,249,246,243,240,238,235,232,230,228,225,223,221,219,218,216,214,213,212,211,210,209,209,208,208,208,208,208,209,210,211,212,213,214,216,218,219,221,223,225,227,229,232,234,236,238,241,243,246,248,251,253,256,260,263,268,273,279,284,290,296,303,309,315,322,328,335,341,348,355,362,369,375,382,389,396,403,409,416,423,429,436,442,448,454,460,466,471,475,479,482,484,486,487,488,488,488,488,488,488,488,488,489,489,490,490,491,492,493,494,496,497,498,499,500,502,503,504,505,506,508,509,510,512,513,514,516,517,519,520,521,523,524,526,527,529,530,532,533,535,536,538,539,540,542,543,545,546,547,549,550,552,553,555,556,557,559,560,561,562,564,565,566,567,567,568,569,569,570,570,570,570,571,570,570,570,570,569,569,568,568,567,566,566,565,564,563,562,561,560,559,557,556,554,553,551,549,547,545,543,541,538,536,533,531,528,525,522,519,516,513,510,506,503,500,497,493,490,487,483,480,477,474,471,468,465,462,459,456,453,450,448,445,442,440,438,435,433,431,428,426,424,422,419,417,415,413,411,409,406,404,402,400,398,396,394,392,390,389,388,387,387,387,388,390,392,395,398,402,406,410,413,417,420,422,424,426,427,427,427,427,427,427,426,425,425,424,423,422,422,421,420,418,417,415,412,408,404,400,396,391,387,382,377,372,367,362,358,353,349,345,342,339,337,336,335]};
const CIRC23={n:'LAJEADO DO ALTO',sub:'Pista aérea · Matriz · Rio Taquari · Parque dos Dick · duas torres · centro',file:'data23.json',id:23,hz:23,casas:1,aereo:C23,semFixo:[[-508,492,28]],salto:C23.saltos,vidro:[[120,C23.L-60]],hump:[[-9e5,-9e5+1,9e6,9e6+1,30]],nomes:[[0,C23.rio,'SOBRE A PRAÇA DA MATRIZ'],[C23.rio,C23.rioF,'SOBRE O RIO TAQUARI'],[C23.rioF,C23.dick,'RUMO AO PARQUE DOS DICK'],[C23.dick,C23.dickF,'SOBRE O PARQUE DOS DICK'],[C23.dickF,C23.pasq,'RUMO À AV. ALBERTO PASQUALINI'],[C23.pasq,C23.trevo,'SOBRE A AV. ALBERTO PASQUALINI'],[C23.trevo,C23.trevoF,'SOBRE O TREVO DA BR-386'],[C23.trevoF,C23.lyallF,'ENTRE AS DUAS TORRES'],[C23.lyallF,C23.eng,'SOBRE A BR-386'],[C23.eng,C23.engF,'SOBRE O PARQUE DO ENGENHO'],[C23.engF,C23.L-330,'ENTRE OS PRÉDIOS DO CENTRO'],[C23.L-330,C23.L+2,'CHEGADA SOBRE A PRAÇA DA MATRIZ']],km:'6,8 km · 1 volta · pista aérea, de 17 a 86 m acima da cidade',laps:1,vmul:[1.7,1.65,1.65],sk:2,dmax:1.25,draft:1,svd:45,party:1,
 cobble:[],gravel:[],vary:[[0,C23.L,VPQ,VPQT,0]],xb:[],flatX:[],zebra:[],veg:[],crowd:[],stu:[],sz:40,boxs:[600,1300,2000,2700,3400,4100,4800,5500,6200],res:2,tex:140,hill:0,fans:0,hw2:1,
 SV:[],SPEC:{},SIGNS:[],LM2:[],PROPS:[]};
const CIRCS=[
 {n:'CIRCUITO DO CENTRO',sub:'Benjamin · Alberto Torres · Bento · Saldanha · Júlio',centro:1,file:'data.json',km:'1,5 km por volta · 3 voltas',laps:3,sz:150,boxs:[300,760,1150],res:3,tex:200,hill:1,fans:.42,vac:1,party:1,crowd:[[-95,125]],SV:SV1,SPEC:SPEC1,SIGNS:SIGNS1,LM2:LM21,PROPS:PROPS1,cut:['GRADESCO','LOJAS BAÍA','DROGA PRAIA','CHIQUITO','LOJAS COLIBRI','CONECTA'],logo:{'BANCO BRASILEIRO':['#ffe600','#1f3f9a']},drop:[216,271,273],patio:[836,868],openX:[[664,684]],tl:[[665,-5.8],[665,5.8],[683,-5.8],[683,5.8]],zebra:[666.5,681.5],bump:[[664,684,.6]],cobble:[[530,700],[1122,1456]],faixaV:[[544,660]],church2:[687,14.5],xsigns:[['CEAT',138.4,130,'#8f949a','#ffffff',17.4,2.7,8],['CEAT',101.1,119.1,'#8f949a','#ffffff',17.3,2.4,8],['CEAT',135,127.6,'#8f949a','#ffffff',15.6,.9,8],['ALBERTO SABINO',146,149,'#25292e','#ffffff',3.4,.9,10]],banner:[105.2,131.6],ceatsign:[113.6,137.2,20.6,11]},
 {n:'CIRCUITO BR-386',sub:'Fruti · Pasqualini · Valeiro · Ravan · Ponte do Taquari',file:'data2.json',km:'8,2 km · volta única · até 300 km/h na BR',laps:1,vmul:[1.83,1.782,1.782],draft:1,svd:45,dusk:1,vary:VARY2,sz:8050,boxs:[400,1150,1900,2600,3300,4000,4800,5600,6400,7200],res:2,tex:140,hill:0,fans:.05,hw2:1,hump:[[4850,4985,5185,5310,8],[6180,6305,6505,6640,8]],SV:SV2,SPEC:SPEC2,SIGNS:SIGNS2,LM2:LM22,PROPS:PROPS2,cut:['POSTO VALEIRO','RAVAN']},
 {n:'CIRCUITO DO TAQUARI',sub:'Valeiro · Praça da Matriz · Beira do Taquari · Ravan · Ponte',file:'data3.json',km:'7,8 km · volta única · inverno, pode chover',laps:1,vmul:[1.83,1.782,1.782],draft:1,svd:45,winter:1,rain:.85,pud:26,vary:VARY3,sz:640,boxs:[1100,1700,2300,2900,3450,4200,5000,5800,6600,7300,300],res:2,tex:140,hill:0,fans:.12,hw2:1,hump:[[3392,3527,3727,3852,8],[4720,4845,5045,5180,8]],wide:[[2380,3050]],flatX:[[1950,2450]],SV:SV3,SPEC:SPEC3,SIGNS:SIGNS3,LM2:LM23,PROPS:PROPS3,cut:['POSTO VALEIRO','RAVAN','PARQUE BEIRA RIO','PRAÇA DA MATRIZ','IGREJA MATRIZ']},
 {n:'CIRCUITO DA UNIVALES',sub:'Valeiro · Pasqualini · Univales · Piraí · Lial',file:'data4.json',km:'7,2 km · volta única · sobe e desce, até 280 km/h',laps:1,vmul:[1.7,1.65,1.65],sk:2.4,dmax:1.2,draft:1,svd:45,wx:1,rain:.7,pud:26,vary:[[0,8000,VPQ,VPQT,.34]],sz:3654,boxs:[4200,5000,5900,6600,300,1100,1900,2600,3200],res:2,tex:140,hill:0,fans:.3,hw2:1,stu:[[5960,6700],[6960,7200],[0,470]],chairs:[[4620,5840],[640,1360],[2110,2580],[2620,3500]],crowd:[[3560,3760]],SV:SV4,SPEC:SPEC4,SIGNS:SIGNS4,LM2:LM24,PROPS:PROPS4,cut:['PONTE DO RIO TAQUARI','RAVAN','POSTO VALEIRO','PRAÇA DA LIAL','UNIVALES']},
  CIRC5,CIRC6,CIRC7,CIRC8,CIRC9,CIRC11,CIRC12,CIRC10,CIRC13,CIRC14,CIRC15,CIRC16,CIRC17,CIRC18,CIRC20,CIRC19,CIRC21,CIRC22,CIRC23];
const AWN=['#d83b2d','#2b7bd8','#2f9a4a','#e0a21f','#7a3fb0','#1f8a8a'].map(hex);
const MUROC=hex('#d9d2c0'),RAILC=hex('#c9ced4');
let SPRITES={};
// ---------------------------------------------------------------- circuito 6: Jardim Botânico, Prefeitura e RS-130
function art6(S){
  {const c=cnv(48,200),g=c.getContext('2d');R_(g,'#a8a49c',21,4,6,196);R_(g,'#c8c4bc',21,4,2,196);R_(g,'#7a6a58',4,12,40,4);R_(g,'#7a6a58',8,34,32,4);for(const x of[5,15,31,41]){R_(g,'#e8ecee',x,7,3,5);R_(g,'#e8ecee',x,30,3,4)}R_(g,'#8a949c',28,44,11,20);R_(g,'#6a747c',28,60,11,4);R_(g,'#e8ecee',30,40,2,4);R_(g,'#e8ecee',35,40,2,4);S.poste6=thresh(toSpr(c))}const cc=(w,h)=>{const c=cnvH(w,h,3);return[c,c.getContext('2d')]},dot=(g,x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
  // ipê amarelo da Alameda dos Ipês
  {const [c,g]=cc(44,50);g.strokeStyle='#5a4632';g.lineWidth=3;g.beginPath();g.moveTo(22,50);g.lineTo(22,26);g.moveTo(22,34);g.lineTo(12,20);g.moveTo(22,32);g.lineTo(33,18);g.stroke();for(const [x,y,r] of [[22,14,12],[10,20,8],[34,19,8],[16,9,7],[29,8,7]])dot(g,x,y,r,'#d89a10');for(const [x,y,r] of [[20,11,9],[9,18,5],[34,16,5],[28,7,5]])dot(g,x,y,r,'#f4c41e');for(const [x,y,r] of [[17,7,4],[27,12,3],[8,16,2.5],[35,14,2.5]])dot(g,x,y,r,'#ffe560');S.treeipe=thresh(toSpr(c))}
  // araucária
  {const [c,g]=cc(48,70);g.fillStyle='#5a4230';g.fillRect(22,12,4,58);for(let k=0;k<5;k++){const y=8+k*8,w=23-k*3.2;g.strokeStyle='#2a4a2c';g.lineWidth=2;g.beginPath();g.moveTo(24,y+7);g.quadraticCurveTo(24-w*.6,y+9,24-w,y);g.moveTo(24,y+7);g.quadraticCurveTo(24+w*.6,y+9,24+w,y);g.stroke();for(const t of [-1,-.72,-.42,.42,.72,1])dot(g,24+w*t,y+(1-Math.abs(t))*7,3.4,k&1?'#1f4a2a':'#2f6236')}dot(g,24,7,5,'#2f6236');S.arau=thresh(toSpr(c))}
  // posto Charrua: cobertura amarela e vermelha, bombas e loja
  {const [c,g]=cc(170,70);g.fillStyle='#e8e4da';g.fillRect(104,24,64,44);g.fillStyle='#1f9a8a';g.fillRect(104,24,64,8);g.fillStyle='#9cc9e8';for(const x of [109,129,149])g.fillRect(x,38,16,22);g.fillStyle='#d8dade';for(const x of [14,62,108])g.fillRect(x,22,4,46);g.fillStyle='#f2c21e';g.fillRect(0,6,122,17);g.fillStyle='#c8202a';g.fillRect(0,18,122,5);g.fillRect(0,6,26,17);g.fillStyle='#fff';g.fillRect(6,11,14,3);g.fillStyle='#c8202a';g.font='bold 11px '+FONT;g.textBaseline='top';g.fillText('XARRUA',34,8,82);for(const x of [28,42,78,92]){g.fillStyle='#f4f4f2';g.fillRect(x,44,8,24);g.fillStyle='#c8202a';g.fillRect(x,44,8,5);g.fillStyle='#22252a';g.fillRect(x+2,51,4,4)}S.charrua=thresh(toSpr(c))}
  // UPA 24H em frente ao Jardim Botânico
  {const [c,g]=cc(230,60);g.fillStyle='#f4f4f0';g.fillRect(0,16,230,44);g.fillStyle='#a8c47a';g.fillRect(0,10,230,9);g.fillStyle='#8aa860';g.fillRect(0,17,230,2);g.fillStyle='#8fb4c4';for(let x=8;x<220;x+=20)if(x<88||x>140)g.fillRect(x,30,12,12);g.fillStyle='#e4e4de';g.fillRect(88,4,54,56);g.fillStyle='#2a6ab8';g.fillRect(92,8,46,15);g.fillStyle='#fff';g.font='bold 9px '+FONT;g.textBaseline='top';g.fillText('UPA 24H',94,11,42);g.fillStyle='#5a7480';g.fillRect(98,32,34,28);g.fillStyle='#d42a2a';g.fillRect(146,24,4,12);g.fillRect(142,28,12,4);S.upa=thresh(toSpr(c))}
  // igreja e cruz da Carlos Spohr
  {const [c,g]=cc(130,110);g.fillStyle='#b4b2ac';g.beginPath();g.moveTo(66,0);g.quadraticCurveTo(74,50,104,64);g.lineTo(30,64);g.quadraticCurveTo(58,50,66,0);g.fill();g.fillStyle='#8f8d88';g.beginPath();g.moveTo(66,0);g.quadraticCurveTo(74,50,104,64);g.lineTo(70,64);g.fill();g.fillStyle='#6f7680';g.fillRect(0,62,130,9);g.fillStyle='#c8c6c0';g.fillRect(4,71,122,39);g.fillStyle='#4a5058';for(const x of [14,34,88,108])g.fillRect(x,80,10,18);g.fillStyle='#5a3a2a';g.fillRect(56,78,20,32);S.igreja6=thresh(toSpr(c))}
  {const [c,g]=cc(34,54);g.fillStyle='#8a5a30';g.fillRect(14,0,6,54);g.fillRect(2,12,30,6);g.fillStyle='#a87440';g.fillRect(14,0,2,54);g.fillRect(2,12,30,2);S.cruz6=thresh(toSpr(c))}
  // placa da entrada, casa de tijolos com cerca, escultura branca e banco de madeira
  {const [c,g]=cc(120,62);g.fillStyle='#5a3a22';g.fillRect(10,8,6,54);g.fillRect(104,8,6,54);g.fillStyle='#2f5a30';g.fillRect(2,6,116,36);g.fillStyle='#f2e6c8';g.fillRect(4,8,112,1.5);g.fillRect(4,38,112,1.5);g.font='11px '+FONT;g.textBaseline='top';g.textAlign='center';g.fillText('JARDIM',60,12,100);g.fillText('BOTÂNICO',60,25,104);g.fillStyle='#8a5a30';g.fillRect(0,0,120,5);S.jbplaca=thresh(toSpr(c))}
  {const [c,g]=cc(170,60);g.fillStyle='#3a3a3c';g.fillRect(0,28,86,18);g.fillStyle='#a4553a';g.fillRect(0,44,86,16);g.fillRect(80,26,86,34);g.fillStyle='#8a4430';for(let y=30;y<60;y+=4)g.fillRect(0,y>44?y:44,166,.8);g.fillStyle='#b8623e';g.beginPath();g.moveTo(72,28);g.lineTo(96,6);g.lineTo(152,6);g.lineTo(170,28);g.fill();g.fillStyle='#8f4a30';g.fillRect(72,26,98,3);g.fillStyle='#4a2e1c';g.fillRect(116,36,13,24);g.fillStyle='#cfe4ec';g.fillRect(92,36,14,12);g.fillRect(140,36,14,12);S.jbcasa=thresh(toSpr(c))}
  {const [c,g]=cc(28,44);g.fillStyle='#b8b4aa';g.fillRect(5,36,18,8);g.fillStyle='#f4f4f0';g.beginPath();g.moveTo(9,36);g.quadraticCurveTo(2,20,13,12);g.quadraticCurveTo(8,4,15,1);g.quadraticCurveTo(23,4,17,12);g.quadraticCurveTo(27,20,19,36);g.fill();g.fillStyle='#cfcdc6';g.beginPath();g.moveTo(15,36);g.quadraticCurveTo(24,22,17,12);g.quadraticCurveTo(27,20,19,36);g.fill();g.fillStyle='#8f9a94';g.beginPath();g.ellipse(13,24,2.4,5,.2,0,7);g.fill();S.escult=thresh(toSpr(c))}
  {const [c,g]=cc(44,22);g.fillStyle='#4a2e1c';g.fillRect(5,8,3,14);g.fillRect(36,8,3,14);g.fillStyle='#a8342a';g.fillRect(1,2,42,3);g.fillRect(1,6.4,42,2.6);g.fillStyle='#c8483a';g.fillRect(0,12,44,3.4);S.banco6=thresh(toSpr(c))}}
const TERRA=['#a8482a','#b8552f','#8f3c24','#c4663a'].map(hex),GRAMA=['#5f8f45','#4f7a39','#73a253','#8a9a4a'].map(hex),PEDRA=['#a8a49a','#98948a','#b4b0a6'].map(hex);
// k 9 barranco (terra vermelha com capim) ou aterro gramado; k 10 tabuleiro do viaduto; k 11 encontro de blocos
function col6(f,u,h){if(f.k===9){const n=HSH(u*2.5+400,h*3+90);if(f.aw){const v=(h-f.zb)/(f.zt-f.zb),e=.72+((HSH(u*.8+200,3)%30)-15)/100;return shade(v>e||v<.12||n%9===0?GRAMA[n%4]:TERRA[HSH(u*.7+90,h*1.6)%4],f.lit)}return shade(GRAMA[n%4],f.lit)}
  if(f.k===10){const v=h-f.zb;if(v>1.25){const m=u%2.4;return v>2.05||v<1.4||m<.3?shade(CONC2,f.lit):shade(CONC,f.lit*.9)}return shade(v<.12?M_DK:v>1.12?CONC2:hex('#b4b1a8'),f.lit)}
  const r=Math.floor(h/.5),m=(u+(r&1)*.6)%1.2;return h%.5<.05||m<.05?shade(M_DK,f.lit*1.6):shade(PEDRA[HSH(u/1.2+(r&1)*.5+50,r)%3],f.lit)}
// RS-130 passando por cima do retorno: aterro gramado dos dois lados, encontros de pedra e tabuleiro com trânsito
let RS6=null;
function rsPath(){const q=[],B=D.br[0];for(let i=0;i<B.length;i+=2)q.push([B[i],B[i+1]]);const c=[0];for(let i=1;i<q.length;i++)c.push(c[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));
  const at=(t,o)=>{let i=1;while(i<c.length-1&&c[i]<t)i++;const a=q[i-1],b=q[i],l=c[i]-c[i-1]||1,k=(t-c[i-1])/l,dx=(b[0]-a[0])/l,dy=(b[1]-a[1])/l;return[a[0]+(b[0]-a[0])*k-dy*o,a[1]+(b[1]-a[1])*k+dx*o,dx,dy]};
  let bd=1e9,m=0,si=0;for(let t=0;t<c[c.length-1];t+=1){const p=at(t,0),r=proj(p[0],p[1],-1);if(Math.abs(r.d)<bd){bd=Math.abs(r.d);m=t;si=r.i}}
  const H=t=>{const e=t<m?-3.2:2.4;return e+(5.9-e)*(1-smst(45,170,Math.abs(t-m)))};return RS6={D,at,m,len:c[c.length-1],H,s:si*DS,E:elv(si*DS)}}
function rsBridge(){const R=rsPath(),W=6.4,G=12;
  const F=(a,b,zb,zt,k,col,aw,lit)=>{const e=elo((a[0]+b[0])/2,(a[1]+b[1])/2);FAC.push({x1:a[0],y1:a[1],x2:b[0],y2:b[1],zb:zb+(k===9?0:R.E-e),zt:zt+R.E-e,el:e||.01,col:hex(col),aw,u0:0,u1:Math.hypot(b[0]-a[0],b[1]-a[1]),k,lit})};
  for(const sd of[-1,1]){const n=R.at(R.m-G,sd*W),o=R.at(R.m+G,sd*W);F(n,o,4.6,6.8,10,'#b4b1a8',0,sd>0?.85:1);
    for(let t=R.m-168;t<R.m+168;t+=6){const a=Math.abs(t-R.m)<G+.1?0:1,t2=t+6;if(!a||(t<R.m-G&&t2>R.m-G))continue;const A=t<R.m?Math.min(t2,R.m-G):t2,h=(R.H(t)+R.H(A))/2;const Hv=t=>5.9*(1-smst(45,170,Math.abs(t-R.m))),hv=(Hv(t)+Hv(A))/2;if(hv<.3)continue;F(R.at(t,sd*(W+.2)),R.at(A,sd*(W+.2)),0,hv,9,'#5f8f45',0,sd>0?.85:1);const z=R.at((t+A)/2,sd*(W+.2)),q3=FAC[FAC.length-1];q3.z3=h;q3.some3=R.E+h-elo(z[0],z[1])<.3}
    F(R.at(R.m+sd*G,-W-.2),R.at(R.m+sd*G,W+.2),0,4.7,11,'#a8a49a',0,.8)}}
function bankWalls(){for(const [a,b,sd,h] of CIR.bank)for(let s=a;s<b;s+=4){const W=x=>sd>0?WRA[idxOf(x)]:WLA[idxOf(x)],p=ptAt(s,sd*(W(s)+1.2)),q=ptAt(s+4,sd*(W(s+4)+1.2)),f=Math.min(1,(s-a+4)/30,(b-s)/30);FAC.push({x1:p[0],y1:p[1],x2:q[0],y2:q[1],zb:0,zt:Math.max(.5,h*f*(.88+rnd()*.24)),col:TERRA[0],aw:1,u0:s,u1:s+4,k:9,lit:sd>0?.88:1})}}
function drawRS(add,cs,ca,sa){if(!RS6||RS6.D!==D)return;const R=RS6;if(Math.abs(cs-R.s)>420)return;
  for(const [o,v,z] of[[2.4,21,0],[-2.4,18,1]]){let s=z*17,n=z*5;while(s<560){const nn=n%BRV.length,t=R.m-290+((s+time*v)%600);s+=BRV[nn][0]+16+((n*37)%22);n++;if(t<4||t>R.len-4)continue;const p=R.at(z?2*R.m-t<4?4:2*R.m-t>R.len-4?R.len-4:2*R.m-t:t,o),tt=z?2*R.m-t:t,dx=z?-p[2]:p[2],dy=z?-p[3]:p[3],zz=(p[0]-cam.x)*ca+(p[1]-cam.y)*sa;if(zz<1||zz>240)continue;
    const fw=dx*ca+dy*sa,lt=-dx*sa+dy*ca,vw=Math.abs(lt)>.8?0:fw<0?1:2,S=SPRITES['br'+nn+vw+(lt<0?1:0)];add(p[0],p[1],R.H(tt),S,S.w/20,undefined,R.E)}}}
// ---------------------------------------------------------------- circuito 5: Ponte de Ferro, trânsito da BR-386, plantas e objetos
const BRV=[[18,4.1,'bau'],[18.5,4,'tanque'],[4.3,1.55,'carro'],[19,3.8,'lona'],[4.4,1.6,'carro'],[13,3.7,'onibus'],[5.2,1.9,'pick'],[17,4.1,'bau'],[4.2,1.5,'carro'],[18,3.9,'lona'],[4.6,1.7,'pick'],[9,3.3,'toco']];
const BRC=['#e8e6e0','#c9ccd0','#c8202a','#f08a2a','#f4f4f2','#1f5fb8','#2a2e36','#2a7a4a','#8d9196','#1f4fa8','#b8261f','#f2c230'],BRK=['#1f5fb8','#c8202a','#000','#f4f4f2','#000','#000','#000','#f2c230','#000','#2a7a4a','#000','#f4f4f2'];
function art5(S){const P=10,wheel=(g,x,y,r)=>{g.fillStyle='#141414';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.fillStyle='#9a9ea2';g.beginPath();g.arc(x,y,r*.45,0,7);g.fill()};
  // veículos da BR vistos de lado (v0) e de três quartos, mostrando a frente (v1) ou a traseira (v2); f1 = virado
  BRV.forEach(([L0,H0,kd],n)=>{for(let v=0;v<3;v++){const fw=v?18:0,sx=v?.7:1,W=Math.ceil(L0*P*sx+fw+2),H=Math.ceil(H0*P+2),[c,g]=c2(W,H),col=BRC[n],cb=BRK[n],yb=H-4;g.save();g.translate(v===2?fw:0,0);g.scale(sx,1);const l=L0*P;
    if(kd==='carro'||kd==='pick'){const h=H0*P;g.fillStyle=col;g.fillRect(1,yb-h*.62,l-2,h*.56);g.beginPath();if(kd==='carro'){g.moveTo(l*.14,yb-h*.6);g.lineTo(l*.26,1);g.lineTo(l*.66,1);g.lineTo(l*.82,yb-h*.6)}else{g.moveTo(l*.42,yb-h*.6);g.lineTo(l*.45,1);g.lineTo(l*.7,1);g.lineTo(l*.82,yb-h*.6)}g.fill();
      g.fillStyle='#8fb8d0';if(kd==='carro'){g.fillRect(l*.27,3,l*.17,h*.28);g.fillRect(l*.47,3,l*.2,h*.28)}else g.fillRect(l*.47,3,l*.22,h*.3);g.fillStyle='#ffe9a0';g.fillRect(l-4,yb-h*.5,3,2.5);g.fillStyle='#d42a2a';g.fillRect(1,yb-h*.5,2,3);wheel(g,l*.2,yb,3.3);wheel(g,l*.8,yb,3.3)}
    else if(kd==='onibus'){g.fillStyle=col;g.fillRect(1,1,l-2,yb-3);g.fillStyle='#22303c';g.fillRect(4,6,l-8,11);g.fillStyle=col;for(let x=20;x<l-10;x+=15)g.fillRect(x,6,1.2,11);g.fillStyle='#c8202a';g.fillRect(1,21,l-2,4);wheel(g,24,yb-1,4.6);wheel(g,l-26,yb-1,4.6)}
    else{const ct=26,tr=l-ct-4;g.fillStyle='#33363a';g.fillRect(2,yb-7,l-6,4);
      if(kd==='tanque'){g.fillStyle='#d4d8dc';g.beginPath();g.roundRect(1,6,tr,yb-13,9);g.fill();g.fillStyle='#f4f6f8';g.fillRect(8,9,tr-16,3);g.fillStyle='#e07a1a';g.fillRect(4,yb-20,tr-6,3);g.fillStyle='#8f959a';for(let x=30;x<tr;x+=32)g.fillRect(x,6,1.2,yb-13)}
      else if(kd==='lona'){g.fillStyle=col;g.beginPath();g.moveTo(1,yb-7);g.lineTo(1,8);g.quadraticCurveTo(tr/2,-1,tr,8);g.lineTo(tr,yb-7);g.fill();g.fillStyle='rgba(0,0,0,.18)';for(let x=12;x<tr;x+=14)g.fillRect(x,6,1.4,yb-20);g.fillStyle='#7a4a26';g.fillRect(1,yb-16,tr,9)}
      else{g.fillStyle=col;g.fillRect(1,1,tr,yb-8);g.fillStyle='rgba(0,0,0,.14)';for(let x=8;x<tr;x+=9)g.fillRect(x,3,.9,yb-12);g.fillStyle=cb;g.fillRect(14,11,tr-34,9);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(1,yb-10,tr,2)}
      g.fillStyle=cb;g.beginPath();g.moveTo(l-ct,yb-3);g.lineTo(l-ct,7);g.lineTo(l-7,7);g.lineTo(l-2,20);g.lineTo(l-1,yb-3);g.fill();g.fillStyle='#9cc4dc';g.fillRect(l-16,11,10,9);g.fillStyle='#ffe9a0';g.fillRect(l-4,yb-9,3,3);
      for(const x of kd==='toco'?[18,l-12]:[12,23,34,l-34,l-12])wheel(g,x,yb-1,4.8)}
    g.restore();
    if(v){const x0=v===1?W-fw-2:0,h=yb-(kd==='carro'||kd==='pick'?H0*P*.62:0),tp=kd==='carro'||kd==='pick'?1:v===1&&kd!=='onibus'?7:1;const big=!(kd==='carro'||kd==='pick');g.fillStyle=big?(v===1&&kd!=='onibus'?cb:kd==='tanque'?'#b4b8bc':col):col;
      if(big){g.fillRect(x0,tp,fw,yb-tp-2);g.fillStyle=v===1?'#8fb8d0':'rgba(0,0,0,.25)';if(v===1)g.fillRect(x0+2,tp+4,fw-4,9);else g.fillRect(x0+fw/2-.6,tp+2,1.2,yb-tp-8);g.fillStyle=v===1?'#ffe9a0':'#d42a2a';g.fillRect(x0+1.5,yb-9,3.5,3);g.fillRect(x0+fw-5,yb-9,3.5,3);g.fillStyle='#22252a';g.fillRect(x0,yb-4,fw,3)}
      else{g.fillStyle=col;g.fillRect(x0,h-1,fw-2,yb-h);g.fillStyle='#8fb8d0';g.fillRect(x0+2,2,fw-7,h-3);g.fillStyle=v===1?'#ffe9a0':'#d42a2a';g.fillRect(x0+1,h+1,3.5,2.5);g.fillRect(x0+fw-7,h+1,3.5,2.5)}}
    const s=thresh(toSpr(c)),m=new Uint32Array(s.px.length);for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++)m[y*s.w+x]=s.px[y*s.w+s.w-1-x];S['br'+n+v+'0']=s;S['br'+n+v+'1']={w:s.w,h:s.h,px:m}}});
  const dot=(g,x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
  {const [c,g]=c2(30,46);g.fillStyle='#8a7a62';g.fillRect(13.6,12,2.8,34);g.fillStyle='#6a5c48';for(let y=14;y<46;y+=3)g.fillRect(13.6,y,2.8,.8);g.lineWidth=2.6;for(const [a,col] of [[0,'#2f6a2a'],[1,'#4f9a3c']])for(let k=0;k<8;k++){const t=Math.PI*(k+a*.5)/7.5,ex=15-Math.cos(t)*13,ey=13-Math.sin(t)*9+5;g.strokeStyle=col;g.beginPath();g.moveTo(15,12);g.quadraticCurveTo(15-Math.cos(t)*8,3-Math.sin(t)*2,ex,ey);g.stroke()}S.treepalm=thresh(toSpr(c))}
  {const [c,g]=c2(26,30);g.lineWidth=1.6;for(let k=0;k<6;k++){const x=2.5+k*4.2;g.strokeStyle=k&1?'#5a9a34':'#77b440';g.beginPath();g.moveTo(x,30);g.lineTo(x,4+(k*5)%6);g.stroke();for(let y=9;y<28;y+=5){g.beginPath();g.moveTo(x,y+3);g.quadraticCurveTo(x+3,y-3,x+5,y+2);g.moveTo(x,y+5);g.quadraticCurveTo(x-3,y-1,x-5,y+4);g.stroke()}g.fillStyle='#d8c070';g.fillRect(x-1,2+(k*5)%6,2,4)}S.treemilho=thresh(toSpr(c))}
  {const [c,g]=c2(14,40);g.fillStyle='#4a3018';g.fillRect(6,36,2,4);g.fillStyle='#1f5030';g.beginPath();g.moveTo(7,0);g.quadraticCurveTo(14,22,11,37);g.lineTo(3,37);g.quadraticCurveTo(0,22,7,0);g.fill();g.fillStyle='#2f6e42';g.beginPath();g.moveTo(7,2);g.quadraticCurveTo(9,22,6,36);g.lineTo(3.5,36);g.quadraticCurveTo(2,20,7,2);g.fill();S.treecip=thresh(toSpr(c))}
  {const [c,g]=c2(30,64);g.fillStyle='#c8b8a0';g.fillRect(13,14,3.4,50);g.fillStyle='#8a7a66';g.fillRect(15.4,14,1,50);for(const [x,y,r] of [[14,10,9],[7,18,6],[22,17,7],[10,27,5],[21,30,5]])dot(g,x,y,r,'#3a6a48');for(const [x,y,r] of [[11,7,5],[21,14,4],[6,16,3]])dot(g,x,y,r,'#5a8a5e');S.treeeuc=thresh(toSpr(c))}
  {const [c,g]=c2(40,40);g.fillStyle='#4a3018';g.fillRect(18,28,5,12);for(const [x,y,r] of [[20,17,15],[9,21,9],[31,20,9]])dot(g,x,y,r,'#1c4f24');for(const [x,y,r] of [[14,13,9],[27,14,8],[8,21,5],[33,22,5]])dot(g,x,y,r,'#2c6e30');for(const [x,y,r] of [[12,9,4],[25,9,4],[20,18,5]])dot(g,x,y,r,'#4b9440');S.tree2=thresh(toSpr(c))}
  {const [c,g]=c2(30,72);g.fillStyle='#e8eaec';g.fillRect(9,18,12,54);g.fillStyle='#c4c8cc';g.fillRect(17,18,4,54);g.fillStyle='#f2f4f5';g.fillRect(2,2,26,18);g.fillStyle='#ccd0d4';g.fillRect(20,2,8,18);g.fillStyle='#2a6ab8';g.fillRect(2,12,26,2.4);S.caixadagua=thresh(toSpr(c))}
  {const [c,g]=c2(60,44);g.fillStyle='#5a5f66';g.fillRect(10,24,3,20);g.fillRect(47,24,3,20);g.fillStyle='#1f5fb8';g.fillRect(0,0,60,26);g.fillStyle='#2f7fd8';g.fillRect(0,0,60,4);g.font='13px '+FONT;g.fillStyle='#fff';g.textBaseline='top';g.fillText('Sertel',6,8,48);S.certel=thresh(toSpr(c))}
  {const [c,g]=c2(24,100);g.strokeStyle='#9aa0a6';g.lineWidth=1.6;g.beginPath();g.moveTo(2,100);g.lineTo(11,0);g.moveTo(22,100);g.lineTo(13,0);let a=1;for(let y=98;y>4;y-=9){const w=(y/100)*10,w2=((y-9)/100)*10;g.moveTo(12-w*a,y);g.lineTo(12+w2*a,y-9);a=-a}g.stroke();g.fillStyle='#d42a2a';g.fillRect(9,0,6,4);S.torre=thresh(toSpr(c))}
  const placa=(k,w,h,bg,fg,ls,post)=>{const [c,g]=c2(w,h);g.fillStyle='#7a7e82';g.fillRect(w*.18,h-post,2,post);g.fillRect(w*.8,h-post,2,post);g.fillStyle=fg;g.fillRect(0,0,w,h-post);g.fillStyle=bg;g.fillRect(1.2,1.2,w-2.4,h-post-2.4);g.fillStyle=fg;g.textBaseline='top';g.textAlign='center';const lh=(h-post-5)/ls.length;g.font=Math.min(10,lh*.85)+'px '+FONT;ls.forEach((t,i)=>g.fillText(t,w/2,3.5+i*lh,w-6));S[k]=thresh(toSpr(c))};
  placa('placario',74,46,'#1f7a3a','#ffffff',['RIO','FORQUETA'],20);placa('placaam',90,56,'#1f7a3a','#ffffff',['ARROIO','DO MEIO'],24);placa('placarot',64,44,'#1f7a3a','#ffffff',['UNIVALES','SABIÁ'],22);placa('parque5',130,54,'#5a3a22','#f2e6c8',['PARQUE DO','IMIGRANTE'],16);
  {const [c,g]=c2(22,66);g.fillStyle='#f4f4f2';g.fillRect(2,0,18,66);g.fillStyle='#c8202a';g.fillRect(2,0,18,9);g.fillRect(2,58,18,8);g.fillStyle='#1f4fa8';g.save();g.translate(6,55);g.rotate(-Math.PI/2);g.font='9px '+FONT;g.textBaseline='top';g.fillText('UNIVALES',0,0,45);g.restore();S.univ5=thresh(toSpr(c))}
  {const [c,g]=c2(80,40);g.fillStyle='#7a4a26';for(const x of [6,22,50,72])g.fillRect(x,8,2.4,32);g.fillStyle='#c8202a';g.beginPath();g.moveTo(2,12);g.lineTo(15,0);g.lineTo(28,12);g.fill();g.fillStyle='#8a5a30';g.fillRect(4,20,22,2.5);g.strokeStyle='#f2c230';g.lineWidth=3;g.beginPath();g.moveTo(26,21);g.quadraticCurveTo(38,30,46,38);g.stroke();g.fillStyle='#2a6ab8';g.fillRect(49,8,27,2.4);g.fillStyle='#555';for(const x of [56,60,66,70])g.fillRect(x,10,.9,20);g.fillStyle='#d42a2a';g.fillRect(55,30,7,1.8);g.fillRect(65,30,7,1.8);S.play5=thresh(toSpr(c))}
  {const [c,g]=c2(60,84);g.fillStyle='#a4553a';g.fillRect(0,48,60,36);g.fillRect(21,18,18,66);g.fillStyle='#8a4430';g.fillRect(33,18,6,66);g.fillStyle='#5a3a30';g.beginPath();g.moveTo(19,19);g.lineTo(30,3);g.lineTo(41,19);g.fill();g.fillStyle='#e8d9a0';g.fillRect(29.4,0,1.2,5);g.fillStyle='#3a2a22';for(const x of [6,14,43,51]){g.fillRect(x,58,4,13)}g.fillRect(27,26,6,9);g.fillRect(26,68,8,16);S.igreja5=thresh(toSpr(c))}
  {const [c,g]=c2(40,110);g.fillStyle='#8a1a1e';g.fillRect(14,40,4,70);g.fillRect(23,40,4,70);g.fillStyle='#d0202a';g.fillRect(0,0,40,44);g.fillStyle='#fff';g.fillRect(3,3,34,38);g.fillStyle='#d0202a';g.fillRect(4.5,4.5,31,35);g.fillStyle='#fff';g.font='9px '+FONT;g.textBaseline='top';g.textAlign='center';g.fillText('BOI NA',20,10,28);g.fillText('BRASA',20,23,28);S.boibrasa=thresh(toSpr(c))}
  {const [c,g]=c2(90,40);g.fillStyle='#a83226';g.fillRect(2,16,86,24);g.fillStyle='#6a5a50';g.beginPath();g.moveTo(0,18);g.lineTo(14,2);g.lineTo(76,2);g.lineTo(90,18);g.fill();g.fillStyle='#f4f0e6';for(const x of [10,28,56,74])g.fillRect(x,22,8,8);g.fillRect(42,22,9,18);S.redbarn=thresh(toSpr(c))}}
// Ponte de Ferro sobre o Rio Forqueta: treliça ferrugem dos dois lados, travessas no alto, corrimão de cano e portal amarelo nas pontas
const FE1=hex('#8a3a26'),FE2=hex('#6e2c1e'),FE3=hex('#a04a30'),CANO=hex('#b8bec4'),AMAR=hex('#f2c230');
function ironBridge(){const [a,b]=CIR.iron,pn=(b-a)/12;
  for(let s=a;s<b-.1;s+=2){const e0=Math.min(b,s+2),i=idxOf(s),j=idxOf(e0);for(const sd of[-1,1]){const p=ptAt(s,sd*(HWA[i]+.75)),q=ptAt(e0,sd*(HWA[j]+.75));FAC.push({x1:p[0],y1:p[1],x2:q[0],y2:q[1],zb:-1.1,zt:7.2,el:elv((s+e0)/2)||.01,col:FE1,aw:0,u0:s-a,u1:e0-a,k:5,lit:sd>0?.88:1,pn,ln:b-a})}}
  const X=(s,k,zb,zt)=>{const i=idxOf(s),w=HWA[i]+.75,p=ptAt(s,-w),q=ptAt(s,w);FAC.push({x1:p[0],y1:p[1],x2:q[0],y2:q[1],zb,zt,el:elv(s)||.01,col:FE1,aw:0,u0:0,u1:2*w,k,lit:.92,ln:2*w})};
  for(let n=1;n<12;n++)X(a+n*pn,6,5.7,7.2);X(a-7,7,0,5.4);X(b+7,7,0,5.4)}
function ironCol(f,u,h){if(f.k>=9)return col6(f,u,h);const w=f.ln;
  // guarda do viaduto: mureta baixa de concreto e tela de arame (dá para ver a BR através dela)
  if(f.k===8){if(h<.5)return shade(h>.4?WHITE:f.col,f.lit);const m=u%2;if(m<.12||h>1.52)return shade(CANO,f.lit);const q=(u*3+h*3)%1,r=(u*3-h*3+30)%1;return q<.13||r<.13?shade(CANO,f.lit*.9):0}
  if(f.k===7)return u<.35||u>w-.35?shade(AMAR,f.lit):h>4.6?shade((((u+h)*1.2|0)&1)?AMAR:BLACK,f.lit):0;
  if(f.k===6){const v=(h-f.zb)/(f.zt-f.zb),t=(u/w*3)%1;return v>.84||v<.14?shade(FE2,f.lit):Math.abs(t-v)<.09||Math.abs(1-t-v)<.09?shade(FE3,f.lit):0}
  if(h<-.25)return shade(((u%1.1)<.12)?FE2:FE1,f.lit*.85);if(h<.22)return shade(FE3,f.lit);
  const p=f.pn,n=Math.floor(u/p),t=u/p-n,H=7,v=h/H,last=Math.round(f.ln/p)-1;
  if(n===0){if(v>t+.045)return 0;if(Math.abs(v-t)<.05)return shade(FE1,f.lit)}else if(n>=last){if(v>1-t+.045)return 0;if(Math.abs(v-1+t)<.05)return shade(FE1,f.lit)}
  if(h>6.6)return shade((u%.7)<.1?FE2:FE1,f.lit);
  if(t*p<.17||(1-t)*p<.17)return shade(FE2,f.lit);
  if(n>0&&n<last){const d=n<(last+1)/2?1-t:t;if(Math.abs(v-d)<.032)return shade(FE3,f.lit);if((n===5||n===6)&&Math.abs(v-1+d)<.028)return shade(FE3,f.lit)}
  if(Math.abs(h-1.05)<.055||Math.abs(h-.62)<.045)return shade(CANO,f.lit);return 0}
function finishGate(){const s=D.fin+.5,i=idxOf(s),p=ptAt(s,-WLA[i]+.3),q=ptAt(s,WRA[i]-.3);FAC.push({x1:p[0],y1:p[1],x2:q[0],y2:q[1],zb:5.2,zt:6.8,k:2,u0:0,u1:1,lit:1,fin:1})}
// ---------------------------------------------------------------- 0.28.0: ambulâncias do SAMU e o Jardim Botânico por dentro (fotos do Google Maps)
function art7(S){const FT='sans-serif',P=(g,c,...q)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<q.length;i+=2)g[i?'lineTo':'moveTo'](q[i],q[i+1]);g.closePath();g.fill()},O=(g,c,x,y,r,r2,a)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,r2||r,a||0,0,7);g.fill()},R=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},put=(n,c)=>{S[n]=thresh(toSpr(c))};let q=7;const rr=()=>(q=(q*16807)%2147483647)/2147483647;
  const star=(g,x,y,r,c)=>{g.save();g.translate(x,y);g.fillStyle=c;for(let i=0;i<3;i++){g.fillRect(-r*.24,-r,r*.48,r*2);g.rotate(Math.PI/3)}g.restore()};
  const roda=(g,x,y,r)=>{O(g,'#17181b',x,y,r*.92,r);O(g,'#8d939a',x,y,r*.56,r*.62);O(g,'#c9ced3',x,y,r*.4,r*.45);O(g,'#3a3f45',x,y,r*.16,r*.18)};
  // furgão visto de frente em três quartos, fr = qual lado do giroflex acende
  for(let fr=0;fr<2;fr++){const c=cnv(190,120),g=c.getContext('2d');O(g,'rgba(10,10,14,.99)',96,112,84,5);
    // lateral: branca, teto e faixa de baixo vermelhos
    P(g,'#f6f7f8',10,30,104,20,118,100,14,96);P(g,'#d8191f',10,32,14,22,50,10,100,8,108,22,104,30,12,40);P(g,'#b01016',12,38,104,28,104,30,12,40);
    P(g,'#d8191f',12,76,116,80,118,101,14,97);P(g,'#30343a',12,80,116,84,116,90,13,85);
    P(g,'#d3d7db',62,27,63,27,65,98,64,98);P(g,'#d3d7db',38,30,39,30,40,96,39,96);
    // janela com a estrela da vida
    P(g,'#20242a',42,42,62,39,63,58,43,59);P(g,'#c9d6de',44,44,60,41.5,61,56,45,57);star(g,52.5,49.5,5.4,'#d8191f');
    g.save();g.transform(1,-.09,0,1,0,0);g.textBaseline='middle';g.textAlign='center';g.fillStyle='#ef7a1a';g.font='bold 9px '+FT;g.fillText('SAMU',26,49,24);g.fillStyle='#d8191f';g.font='bold 15px '+FT;g.fillText('192',26,63,24);g.fillStyle='#ffd9d4';g.font='bold 5px '+FT;g.fillText('UNIDADE DE SUPORTE BÁSICO',46,33,62);g.restore();
    R(g,'#1f4fb0',49,66,3.4,9);R(g,'#1f4fb0',46.2,68.8,9,3.4);
    // porta e vidro do motorista
    P(g,'#f6f7f8',66,28,104,24,120,60,118,84,66,80);P(g,'#23292f',70,34,92,30,106,55,72,57);P(g,'#6f8c9c',72,36,90,32.5,100,50,74,53);P(g,'#cfd4d8',66,28,67,28,68,82,67,82);R(g,'#2a2e33',72,64,8,2.4);
    // frente: para-brisa, capô com AMBULÂNCIA espelhado, faróis, para-choque preto
    P(g,'#f6f7f8',104,22,160,24,176,62,178,92,116,92,108,58);P(g,'#d8191f',100,8,150,10,164,28,106,26);P(g,'#20262c',108,28,160,29,173,56,118,57);P(g,'#7f9dad',112,31,157,32,168,53,121,54);P(g,'#b9d0da',118,33,134,33,130,53,122,53);g.strokeStyle='#16191d';g.lineWidth=1.4;g.beginPath();g.moveTo(124,55);g.lineTo(148,47);g.moveTo(148,56);g.lineTo(168,49);g.stroke();
    P(g,'#e9ecee',118,58,173,57,177,72,120,74);star(g,147,62,3.6,'#d8191f');g.save();g.translate(148,69.5);g.scale(-1,1);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#d8191f';g.font='bold 7px '+FT;g.fillText('AMBULÂNCIA',0,0,44);g.restore();
    P(g,'#fdfefe',119,70,134,73,135,82,121,80);P(g,'#9fb4c0',121,72,131,74,131,79,122,78);P(g,'#fdfefe',164,73,178,69,179,79,165,82);P(g,'#26292d',136,74,163,74,164,86,137,86);for(let y=76;y<86;y+=3)R(g,'#5b6168',138,y,25,1);P(g,'#2f3338',112,84,181,83,182,103,150,107,114,105);R(g,'#e9eef2',138,95,24,7);R(g,'#1f4fb0',138,95,24,2);
    R(g,'#1b1d20',101,46,6,13);R(g,'#1b1d20',176,46,5,11);roda(g,34,99,11);roda(g,113,102,12.5);
    // giroflex vermelho no teto + lanternas laterais e da grade piscando alternadas
    const on='#ff5a4a',hi='#fff2ea',of='#8c0f14';P(g,'#26292e',101,8,152,10,152,13,101,11);R(g,fr?of:on,102,1.5,23,7.5);R(g,fr?on:of,128,2.5,23,7.5);R(g,'#f2f4f6',125,2,3,8);R(g,fr?'#c0282c':hi,107,3,12,3.4);R(g,fr?hi:'#c0282c',134,4,12,3.4);
    R(g,fr?hi:of,17,25,6,4);R(g,fr?of:hi,70,14,7,4);R(g,fr?hi:'#6b7178',141,78,6,3);R(g,fr?'#6b7178':hi,154,78,6,3);if(fr){O(g,'#ffffff',127,77,5,3.6)}else O(g,'#ffffff',171,76,5,3.6);
    put('samuf'+fr,c);const c2_=cnv(190,120),h=c2_.getContext('2d');h.translate(190,0);h.scale(-1,1);h.drawImage(c,0,0);
    // espelhada: reescreve as letras no sentido certo
    h.setTransform(1,0,0,1,0,0);P(h,'#f6f7f8',152,44,178,46,177,71,152,69);h.save();h.transform(1,.09,0,1,0,0);h.textBaseline='middle';h.textAlign='center';h.fillStyle='#ef7a1a';h.font='bold 9px '+FT;h.fillText('SAMU',164,33,24);h.fillStyle='#d8191f';h.font='bold 15px '+FT;h.fillText('192',164,46,24);h.restore();P(h,'#d8191f',86,24,176,33,176,38,86,29);put('samug'+fr,c2_);
    // de lado
    {const c=cnv(200,96),g=c.getContext('2d');O(g,'#101114',100,90,92,4);P(g,'#f6f7f8',8,20,138,18,164,46,190,54,194,82,8,84);P(g,'#d8191f',8,26,12,12,30,7,128,7,146,16,152,30,146,26,8,30);R(g,'#d8191f',8,64,184,18);R(g,'#30343a',8,68,172,6);P(g,'#23292f',122,28,140,28,158,48,122,49);P(g,'#7f9dad',124,30,139,30,154,47,124,47);
      R(g,'#20242a',62,30,38,20);R(g,'#c9d6de',64,32,34,16);R(g,'#8a969e',64,39,34,1);R(g,'#d3d7db',58,24,1,58);R(g,'#d3d7db',104,24,1,58);R(g,'#d3d7db',118,24,1,58);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ef7a1a';g.font='bold 12px '+FT;g.fillText('SAMU',34,35,36);g.fillStyle='#d8191f';g.font='bold 20px '+FT;g.fillText('192',34,51,36);g.fillStyle='#ffe2de';g.font='bold 5.5px '+FT;g.fillText('UNIDADE DE SUPORTE BÁSICO',58,19,80);
      g.fillStyle='#1f4fb0';g.font='bold 8px '+FT;g.fillText('SUS',72,57,18);R(g,'#1f4fb0',86,52,3.4,10);R(g,'#1f4fb0',82.7,55.3,10,3.4);star(g,111,40,5.5,'#d8191f');R(g,'#2a2e33',122,54,8,2.4);P(g,'#2f3338',168,66,194,64,197,86,166,86);P(g,'#fdfefe',180,55,192,56,193,64,178,63);roda(g,40,82,12);roda(g,156,82,12);
      P(g,'#26292e',108,5,136,5,138,8,106,8);R(g,fr?of:on,108,0,14,6);R(g,fr?on:of,122,0,14,6);R(g,fr?'#c0282c':hi,111,1.5,8,2.6);R(g,fr?hi:'#c0282c',125,1.5,8,2.6);R(g,fr?hi:of,14,14,7,4);R(g,fr?of:hi,90,12,7,4);put('samus'+fr,c)}}
  // jerivá alto da alameda: tronco claro anelado e folhas caídas
  {const c=cnv(84,150),g=c.getContext('2d');g.lineCap='round';P(g,'#8f8778',39,40,45,40,46.5,150,37.5,150);P(g,'#6f6759',43,40,45,40,46.5,150,43.5,150);for(let y=50;y<148;y+=7)R(g,'#5f584c',38,y,8,1);for(let l=0;l<3;l++)for(let k=0;k<13;k++){const t=Math.PI*(k+l*.35)/12.4,dx=Math.cos(t),ex=42-dx*(38-l*4),ey=34-Math.sin(t)*20+Math.abs(dx)*34;g.strokeStyle=['#2c5a26','#3f7a30','#5f9a3e'][l];g.lineWidth=3.6-l*.7;g.beginPath();g.moveTo(42,34);g.quadraticCurveTo(42-dx*26,8-Math.sin(t)*10+l*4,ex,ey);g.stroke();for(let f=.35;f<1;f+=.13){const u=1-f,px=u*u*42+2*u*f*(42-dx*26)+f*f*ex,py=u*u*34+2*u*f*(8-Math.sin(t)*10+l*4)+f*f*ey;g.lineWidth=1.3;g.beginPath();g.moveTo(px,py);g.lineTo(px-dx*2,py+9);g.stroke()}}O(g,'#a8842e',47,44,3,5);put('jeriva',c)}
  // pórtico de toras na entrada, com a guarita e a cerca de madeira
  {const c=cnv(300,120),g=c.getContext('2d');for(const [x,w] of [[0,82],[220,80]]){for(let k=0;k<w;k+=20)R(g,'#5a4430',x+k,92,5,28);R(g,'#6e543a',x,96,w,4);R(g,'#6e543a',x,108,w,4)}for(const x of [82,208]){R(g,'#5a2f22',x,14,11,106);R(g,'#7a4030',x,14,4,106);R(g,'#3f2018',x,40,11,2);R(g,'#3f2018',x,84,11,2)}R(g,'#5a2f22',74,20,153,9);R(g,'#7a4030',74,20,153,3);R(g,'#5a2f22',82,36,137,5);
    R(g,'#2f5a30',98,42,104,18);R(g,'#f2e6c8',98,42,104,1.5);R(g,'#f2e6c8',98,58.5,104,1.5);g.fillStyle='#f6ecd0';g.textAlign='center';g.textBaseline='middle';g.font='bold 12px '+FT;g.fillText('JARDIM BOTÂNICO',150,51.5,98);
    R(g,'#a4553a',232,72,46,48);for(let y=75;y<120;y+=4)R(g,'#8a4430',232,y,46,.8);P(g,'#b8623e',224,74,240,52,270,52,286,74);P(g,'#8f4a30',224,74,286,74,286,77,224,77);R(g,'#cfe4ec',238,82,14,12);R(g,'#4a2e1c',258,82,12,38);put('gate6',c)}
  // painel com o mapa ilustrado do parque
  {const c=cnv(74,64),g=c.getContext('2d');R(g,'#4a2c1e',4,6,7,58);R(g,'#4a2c1e',62,4,8,60);R(g,'#1c2a30',9,7,54,40);R(g,'#35b48a',11,9,50,36);P(g,'#3aa0d8',11,9,40,9,26,14,11,18);O(g,'#3a8ad8',44,16,6,4);P(g,'#8f9ac0',16,43,20,44,48,22,45,19);for(let i=0;i<34;i++)O(g,i%4?'#1f6a3a':'#d88a2a',13+rr()*46,13+rr()*30,1.6);R(g,'#c8402e',47,18,5,4);R(g,'#c8402e',28,24,4,3);g.strokeStyle='#8a4a30';g.lineWidth=1.6;g.beginPath();g.moveTo(54,24);g.quadraticCurveTo(60,16,56,11);g.stroke();for(let y=30;y<44;y+=3)R(g,'#d8ecdc',46,y,13,1);put('jbmapa',c)}
  // poste das setas coloridas
  {const c=cnv(44,110),g=c.getContext('2d');R(g,'#e0a030',20,4,4,106);[['#e8584a',1],['#8a3aa0',-1],['#f0c040',1],['#c8303a',1],['#2f6ab8',-1],['#f0a030',1],['#2f8ab8',-1]].forEach(([k,d],i)=>{const y=8+i*10;d>0?P(g,k,8,y,34,y-1,42,y+3.5,34,y+8,8,y+7):P(g,k,36,y,10,y-1,2,y+3.5,10,y+8,36,y+7);R(g,'rgba(255,255,255,.99)',14,y+3,16,1.4)});put('jbseta',c)}
  // Cascata do Jardim: água entre as pedras grandes, com o poço embaixo
  for(let fr=0;fr<2;fr++){const c=cnv(190,110),g=c.getContext('2d');q=99;for(let i=0;i<26;i++)O(g,['#2c4a24','#38602c','#24401e'][i%3],rr()*190,8+rr()*22,10+rr()*8,9);for(let i=0;i<18;i++)O(g,i%2?'#24401e':'#2c4a24',i%3?4+rr()*22:164+rr()*22,28+rr()*50,10,10);O(g,'#2a2620',95,56,86,36);
    for(const [x,y,a,b,k] of [[18,40,26,16,0],[60,34,22,11,1],[150,38,30,16,0],[182,56,22,20,1],[12,68,24,18,1],[44,60,20,13,0],[136,64,22,15,1],[168,78,24,14,0],[88,30,18,8,0]]){O(g,'#4a3a30',x,y+2,a,b);O(g,k?'#7a5a48':'#6a5a50',x,y,a,b*.86);O(g,k?'#9a7860':'#8a786a',x-a*.2,y-b*.35,a*.6,b*.36)}
    P(g,'#dff0f6',70,38,86,36,92,52,80,56);P(g,'#eef8fc',92,36,122,38,126,66,116,86,88,86,96,60);P(g,'#cfe6ee',76,54,92,50,98,86,72,86);for(let i=0;i<46;i++){const x=78+rr()*44,y=40+((rr()*44+fr*9)%46);R(g,i%3?'#ffffff':'#9cc4d4',x,y,1.6,6)}
    O(g,'#5f8a86',100,98,84,13);O(g,'#7fa8a2',100,95,60,8);O(g,'#f2fafc',102,88,30,5);for(let i=0;i<20;i++)R(g,'#cfe4e4',30+rr()*140,92+rr()*12+fr,8,1);for(const [x,y,a,b] of [[24,102,24,8],[66,107,22,5],[150,104,28,7],[182,98,14,9]]){O(g,'#5a4a42',x,y,a,b);O(g,'#8a7468',x-2,y-2,a*.8,b*.6)}put('cascata'+fr,c)}
  // chafariz da lagoa
  for(let fr=0;fr<2;fr++){const c=cnv(120,52),g=c.getContext('2d');O(g,'#8ab0c0',60,47,54,4);O(g,'#cfe4ec',60,47,40,2.6);for(let k=-9;k<=9;k++){const a=k/9;g.strokeStyle=k&1?'#ffffff':'#c4dfea';g.lineWidth=1.6;g.setLineDash([5,2]);g.lineDashOffset=fr*3.5;g.beginPath();g.moveTo(60,46);g.quadraticCurveTo(60+a*26,-14+Math.abs(a)*16,60+a*52,44);g.stroke()}g.setLineDash([]);put('fonte6'+fr,c)}
  // lírios amarelos da beira da lagoa, canteiro da alameda, agapantos
  {const c=cnv(60,36),g=c.getContext('2d');for(let i=0;i<30;i++){const x=4+rr()*52;P(g,i%2?'#3f7a30':'#5f9a3e',x,36,x+2,36,x+rr()*10-4,6+rr()*14)}for(const [x,y] of [[12,9],[28,6],[44,11],[20,17],[52,20],[36,18]]){O(g,'#f0b810',x,y,4.2,2.4,.5);O(g,'#ffd83a',x+1,y-1.6,2.2,3)}put('iris6',c)}
  {const c=cnv(90,20),g=c.getContext('2d');R(g,'#3f6a2a',0,8,90,12);for(let i=0;i<150;i++)O(g,['#f4b81a','#ffd83a','#f08a1a','#e8e0f0','#c83a6a','#4a8a34'][rr()*6|0],2+rr()*86,3+rr()*14,2);R(g,'#8a4a34',0,18,90,2);put('canteiro6',c)}
  {const c=cnv(50,40),g=c.getContext('2d');for(let i=0;i<22;i++){const x=4+rr()*42;P(g,'#4a8a3a',x,40,x+2,40,x+rr()*14-7,14+rr()*12)}for(const [x,y] of [[14,8],[30,6],[42,13]]){R(g,'#4a7a3a',x-.5,y,1.4,28);for(let i=0;i<12;i++)O(g,i%2?'#6a5ad0':'#8f82ea',x+rr()*10-5,y+rr()*8-4,1.8)}put('agap6',c)}
  // taquaral, cerca, pedras
  {const c=cnv(90,150),g=c.getContext('2d');for(let i=0;i<24;i++){const x=16+rr()*58,b=(x-45)*.9+rr()*14-7;g.strokeStyle=['#6a8a3a','#8aa048','#557a30'][i%3];g.lineWidth=2.2;g.beginPath();g.moveTo(x,150);g.quadraticCurveTo(x+b*.1,70,x+b,14+rr()*22);g.stroke()}for(let i=0;i<150;i++)O(g,['#3f7230','#5a9238','#78a848'][i%3],4+rr()*82,4+rr()*70,5,2,rr()*3);put('bambu6',c)}
  {const c=cnv(80,26),g=c.getContext('2d');for(let x=2;x<80;x+=24)R(g,'#5a4430',x,0,5,26);R(g,'#7a5e42',0,5,80,4);R(g,'#7a5e42',0,16,80,4);put('cerca6',c)}
  for(let n=0;n<3;n++){const c=cnv(40,24),g=c.getContext('2d');O(g,'#4a4038',20,18,18-n*3,6);O(g,['#7f7268','#8a6a58','#6f6a66'][n],20,14,17-n*3,9-n);O(g,'#a89a8c',15,10,8-n,4);put('pedra6'+n,c)}
  {const c=cnv(30,10),g=c.getContext('2d');for(let i=0;i<9;i++){const x=3+rr()*24,y=4+rr()*5;O(g,'#5a4c40',x,y+.8,2.2,1.4);O(g,['#a89c90','#c4b8a8','#8a7868'][i%3],x,y,2,1.3)}put('pedrisco6',c)}
  // Orquidário: casinha de tijolo e madeira com telhado de quatro águas
  {const c=cnv(150,110),g=c.getContext('2d');R(g,'#8a4a36',30,56,92,48);for(let y=59;y<104;y+=4)R(g,'#743a2a',30,y,92,.8);R(g,'#5a3222',58,58,34,46);for(let x=60;x<92;x+=4)R(g,'#74462e',x,58,1.4,46);R(g,'#3f2216',74,62,1.4,42);for(const x of [36,98]){R(g,'#4a2a1c',x,64,18,20);R(g,'#8fb0b8',x+2,66,14,16);R(g,'#4a2a1c',x+8,66,2,16)}P(g,'#7f4630',14,60,64,10,86,10,138,60);for(let y=16;y<60;y+=5){const t=(y-10)/50;R(g,'#5f3222',64-50*t,y,22+102*t,1.4)}P(g,'#5a3020',14,60,138,60,138,64,14,64);P(g,'#b89a78',66,104,84,104,96,110,54,110);for(const [x,r] of [[24,9],[42,7],[110,8],[130,10]])O(g,'#3f7a34',x,101,r,8);put('orquid6',c)}
  for(let fr=0;fr<2;fr++){const c=cnv(22,18),g=c.getContext('2d');O(g,'#b08a6a',11,11,fr?9:8,fr?5:6);O(g,'#c8a684',9,8,5,3.4);put('po'+fr,c)}
}
// vegetação de cada trecho, como nas fotos: mata, palmeiras, ciprestes, eucaliptos e lavoura de milho
function plantVeg(){const T={t:['tree','tree2'],p:['treepalm'],c:['treecip'],m:['treemilho'],e:['treeeuc'],i:['treeipe'],j:['jeriva'],b:['bambu6']},Z={j:[6.2,7.2],b:[5,6.4],i:[5,6],t:[5,8],p:[4.2,5.6],c:[2,2.6],m:[2.2,2.7],e:[6,8]};
  for(const [a,b,side,k,stp,dm,rows,ch] of CIR.veg)for(const sd of side?[side]:[-1,1])for(let r=0;r<rows;r++)for(let s=a+(r&1)*stp*.5;s<b;s+=stp){if(rnd()>ch)continue;const i=idxOf(s),W=sd>0?WRA[i]:WLA[i],lat=Math.min(W,HWA[i]+4)+dm*.6+.6+r*(k==='m'?1.9:4.2)+rnd()*(k==='m'?.4:2.2);
    const q=ptAt(Math.min(L-3,s+rnd()*stp*.4),sd*lat),im=T[k][rnd()*T[k].length|0],w=Z[k][0]+rnd()*(Z[k][1]-Z[k][0]);SPR.push({x:q[0],y:q[1],z:0,img:im,w})}}
// trânsito da BR-386 embaixo do viaduto: caminhões, ônibus e carros nos dois sentidos
let BRL=null;
function brLanes(){const mk=(pts)=>{const q=[];for(let i=0;i<pts.length;i+=2)q.push([pts[i],pts[i+1]]);const ext=(a,b,m)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[b[0]+(b[0]-a[0])/l*m,b[1]+(b[1]-a[1])/l*m]};q.unshift(ext(q[1],q[0],120));q.push(ext(q[q.length-2],q[q.length-1],120));const c=[0];for(let i=1;i<q.length;i++)c.push(c[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));return{q,c,len:c[c.length-1]}};
  const B=D.br,A=mk(B[0].concat(B[2].slice(2))),C=mk(B[1]),R=[];
  [A,C].forEach((P,z)=>[[1.8,19],[-1.8,24]].forEach(([o,v],m)=>{let s=z*11+m*17,n=z*5+m*3;const car=[];while(s<P.len-22){car.push([s,n%BRV.length]);s+=(BRV[n%BRV.length][0]+BRV[(n+1)%BRV.length][0])/2+7+((n*37)%15);n++}R.push({P,o,v,car})}));return R}
function drawBR(add,cs,ca,sa){const m=(CIR.hump[0][1]+CIR.hump[0][2])/2;if(Math.abs(cs-m)>300)return;if(!BRL||BRL.D!==D){BRL=brLanes();BRL.D=D}
  for(const {P,o,v,car} of BRL)for(const [s0,n] of car){const s=(s0+time*v)%P.len;let i=1;while(i<P.c.length-1&&P.c[i]<s)i++;const a=P.q[i-1],b=P.q[i],l=P.c[i]-P.c[i-1]||1,t=(s-P.c[i-1])/l,dx=(b[0]-a[0])/l,dy=(b[1]-a[1])/l,x=a[0]+(b[0]-a[0])*t-dy*o,y=a[1]+(b[1]-a[1])*t+dx*o;
    const zz=(x-cam.x)*ca+(y-cam.y)*sa;if(zz<1||zz>260)continue;const fw=dx*ca+dy*sa,lt=-dx*sa+dy*ca,vw=Math.abs(lt)>.86?0:fw<0?1:2,fl=lt<0?1:0,S=SPRITES['br'+n+vw+fl];add(x,y,0,S,S.w/20,undefined,belv(cs+zz))}}
// placa pintada na parede (letras do jogo, fundo da loja)
// letreiros desenhados à mão, iguais às fotos
const ART={'GALO PNEUS':(g,w,h)=>{g.fillStyle='#161616';g.fillRect(0,0,w,h);
  g.fillStyle='#e8372a';g.beginPath();g.moveTo(w*.30,0);g.lineTo(w*.75,0);g.lineTo(w*.64,h*.8);g.lineTo(w*.19,h*.8);g.closePath();g.fill();
  for(const o of[.245,.275]){g.beginPath();g.moveTo(w*(o+.03),0);g.lineTo(w*(o+.045),0);g.lineTo(w*(o-.08),h*.8);g.lineTo(w*(o-.095),h*.8);g.closePath();g.fill()}
  g.fillStyle='#0d0d0d';g.fillRect(0,h*.8,w,h*.2);g.fillStyle='#d9d9d9';g.fillRect(0,h*.8,w,1);
  g.textBaseline='middle';g.textAlign='center';g.font='bold 15px sans-serif';g.fillStyle='#fff';g.fillText('GALO',w*.5,h*.25);
  g.fillStyle='#161616';g.fillRect(w*.37,h*.43,w*.26,h*.27);g.fillStyle='#fff';g.font='bold 12px sans-serif';g.fillText('PNEUS',w*.5,h*.57);
  g.fillStyle='#f4f4f4';g.beginPath();g.arc(w*.335,h*.36,h*.2,0,7);g.fill();g.fillStyle='#e8372a';g.beginPath();g.arc(w*.345,h*.34,h*.12,0,7);g.fill();g.fillStyle='#f4f4f4';g.fillRect(w*.32,h*.18,3,4);
  g.font='bold 9px sans-serif';g.fillStyle='#e8372a';g.fillText('Y',w*.03,h*.4);g.fillStyle='#fff';g.textAlign='left';g.fillText('YOKOHAMA',w*.045,h*.4);
  g.fillStyle='#4cc23a';g.font='bold 11px sans-serif';g.fillText('PRINX',w*.8,h*.33);g.font='5px sans-serif';g.fillStyle='#9a9a9a';g.fillText('PNEUS DE ALTA PERFORMANCE',w*.78,h*.5);
  g.fillStyle='#e8e8e8';g.font='5px sans-serif';g.fillText('PNEUS · FREIOS · SUSPENSÃO · TROCA DE ÓLEO · GEOMETRIA · BALANCEAMENTO',w*.01,h*.9);g.fillText('3714-3070  99869-6518',w*.75,h*.9)}};
function wallSign(t,bg,fg,big){if(ART[t]){const w=220,h=60,c=cnvH(w,h),g=c.getContext('2d');ART[t](g,w,h);const s=toSpr(c);for(let i=0;i<s.px.length;i++)s.px[i]=(s.px[i]|0xff000000)>>>0;return s}const g0=cnvH(8,8).getContext('2d');g0.font='16px '+FONT;const tw=Math.ceil(g0.measureText(t).width);const w=tw+(big?26:16),H=big?30:24;
  const c=cnvH(w,H),g=c.getContext('2d');
  if(big){g.fillStyle='#111';g.fillRect(0,0,w,H);g.fillStyle='#ffd23f';g.fillRect(2,2,w-4,H-4);g.fillStyle=bg;g.fillRect(5,5,w-10,H-10)}
  else{g.fillStyle='#111';g.fillRect(0,0,w,H);g.fillStyle=bg;g.fillRect(1,1,w-2,H-2);g.fillStyle='rgba(255,255,255,.2)';g.fillRect(1,1,w-2,4)}
  g.font='16px '+FONT;g.textBaseline='middle';g.textAlign='center';g.fillStyle='rgba(0,0,0,.35)';g.fillText(t,w/2+1,H/2+2);g.fillStyle=fg;g.fillText(t,w/2,H/2+1);
  const s=toSpr(c);for(let i=0;i<s.px.length;i++)s.px[i]=(s.px[i]|0xff000000)>>>0;return s}
// procura a parede de frente para a rua mais perto do ponto s e cola a placa nela
function putSign(t,s,sd,bg,fg,z0,hg,big,reach,P0){const i=idxOf(s),W=sd>0?WRA[i]:WLA[i];const P=P0||ptAt(s,sd*(W-1));let best=null,bd=reach||13;
  for(const f of FAC){if(f.k!==0||f.sty===13||f.eid===undefined)continue;const dx=f.x2-f.x1,dy=f.y2-f.y1,l2=dx*dx+dy*dy;if(l2<.5)continue;
    if((P[0]-f.x1)*f.nx+(P[1]-f.y1)*f.ny<=.2)continue;const t0=clamp(((P[0]-f.x1)*dx+(P[1]-f.y1)*dy)/l2,0,1);
    const d=Math.hypot(f.x1+dx*t0-P[0],f.y1+dy*t0-P[1]);if(d<bd){bd=d;best=[f,t0]}}
  if(!best)return false;const [f,t0]=best,E=EDG[f.eid];const sp=wallSign(t,bg,fg,big),asp=sp.w/sp.h;
  let H=hg||(big?1.5:1.15),Z=z0||2.95;const top=E.h-(E.h>5?.5:.4);if(Z+H>top){H=top-Z;if(H<.7){Z=Math.max(2.4,top-.9);H=top-Z}}
  let w=H*asp;const len=E.u1-E.u0;if(w>len-.3){w=len-.3;H=w/asp}if(H<.45)return false;
  const uc=f.u0+t0*(f.u1-f.u0);let ua=clamp(uc-w/2,E.u0+.15,E.u1-.15-w);
  for(const o of E.sg)if(ua<o.ub&&ua+w>o.ua&&Z<o.z1&&Z+H>o.z0){ua=o.ub+.3;if(ua+w>E.u1-.1)return false}
  const g={t,s:sp,ua,ub:ua+w,z0:Z,z1:Z+H,flip:E.flip};E.sg.push(g);for(const p of E.pc)if(p.u1>g.ua&&p.u0<g.ub)(p.sigs||(p.sigs=[])).push(g);return true}
// ---------------------------------------------------------------- prédios desenhados à mão do Circuito do Centro (fotos de Jader, 22/dez/2026)
// Só cenário: nada aqui entra na pista nem na colisão. Cada caixa: {q:[4 cantos], h, col, aw, st, art, ...}; a face 0 é a da rua.
const HSH=(a,b)=>{let h=Math.imul(a|0,73856093)^Math.imul(b|0,19349663);h=Math.imul(h^(h>>>13),1274126177);return(h^(h>>>16))>>>0};
const M_DK=hex('#15191f'),M_TEAL=['#2c6070','#3a7486','#24505f','#4f8c9c','#1f4552'].map(hex),M_NIGHT=['#2b323c','#3a4048','#22272f','#5a5444','#8a7a58'].map(hex),M_PLANT=['#3f8a3a','#2f6f30','#58a04a'].map(hex),M_GREY=hex('#c3c5c6'),M_CAR=['#b8303a','#f0f0f0','#2d5fa8','#1c1c1f','#c0c4c8'].map(hex),M_SKY=hex('#bfe0f2');
function modCol(f,u,h,st){const top=f.zt,v=u-f.u0,len=f.u1-f.u0,L0=f.lit;
  if(f.sl){const cut=top-f.sl*(f.slr?1-v/len:v/len);if(h>cut)return 0;if(cut-h<1.1)return shade(M_DK,L0)}
  else if(top-h<.5)return shade(st===40||st===47?M_DK:WHITE,L0);
  if(st===44){// pilotis com carros estacionados e andares em faixas (prédio em frente ao Beef House)
    if(h<5.2){if(h>4.4)return shade(M_GREY,L0);const m=u%6;if(m<.6)return shade(M_GREY,L0*.9);if(h<.25)return shade(CONC,L0);const c=u%3;if(h<1.5&&c>.35&&c<2.7){if(h>.95&&(c<.8||c>2.3))return shade(M_DK,L0);return shade(h>1&&h<1.4?GLASS:h<.45&&((c>.6&&c<1.1)||(c>1.9&&c<2.4))?BLACK:M_CAR[HSH(u/3,3)%5],L0)}return shade(h>4?WARM2:hex2c,L0)}
    if(f.bx&&(v<1||v>len-1))return shade(f.aw,L0);const fy=(h-5.2)%3.5,fl=(h-5.2)/3.5|0;if(fy<1.45)return shade(fy<.12?CONC2:f.col,L0);if((u%1.7)<.09)return shade(M_DK,L0);
    return shade(((u*.6+h*.5)%13)<2?GLASS4:M_NIGHT[HSH(u/1.7,fl)%3],L0*1.15)}
  if(h<4.2){if(h<.3)return shade(M_DK,L0);if(h>3.5)return shade(f.aw,L0);const m=u%4.8;if(m<.28||(m>2.4&&m<2.47))return shade(M_DK,L0);const w=HSH(u/4.8,7)%3;return shade(w===0?(h>1.2&&h<2.4&&(u%.8)<.5?f.aw:WARM2):w===1?GLASS2:(((u+h)%3)<.8?WHITE:M_SKY),L0)}
  const H=h-4.2;
  if(st===40||st===47){// torre escura de vidro com moldura preta
    if(f.bx&&(v<1.1||v>len-1.1))return shade(M_DK,L0);
    if(st===40&&h<13&&f.bx){if(h>11.8||h<5||v<2.6)return shade(M_DK,L0)}
    const gx=u%1.5,gy=H%1.75;if(gx<.1||gy<.12)return shade(M_DK,L0);const P=st===40?M_TEAL:M_NIGHT,rf=(u*.5+h*.42)%17;
    return shade(rf<2.6?(st===40?GLASS2:hex2c2):rf<3.4?P[3]:P[HSH(u/1.5,H/1.75)%(st===40?5:12)|0]||P[0],L0*(.85+.3*h/top))}
  if(st===41){// torre branca com faixas de vidro azul
    if(f.bx&&v<.9)return shade(f.aw,L0);const fy=H%3.6;if(fy<.85)return shade(fy<.1?CONC2:f.aw,L0);if((u%1.6)<.09||(fy>2.2&&fy<2.28))return shade(f.col,L0*.5);const rf=(u*.5+h*.4)%12;return shade(rf<1.8?GLASS2:rf<2.5?GLASS4:f.col,L0*(.85+.35*h/top))}
  if(st===42){// residencial novo: sacadas de vidro e prumada colorida
    const fy=H%3.1,m=u%7.6,c=f.bx?v-len*.46:m-3.7;if(c>0&&c<1.7)return shade(f.aw,L0);
    if(m<3.6){if(fy<.3)return shade(WHITE,L0);if(m<.12||m>3.48)return shade(f.col,L0*.85);if(fy<1.3)return shade((m%1.15)<.05?WHITE:GLASS2,L0);return shade(HSH(u/7.6,H/3.1)%5===0?WARM2:(m%1.7)<.08?WHITE:DARKG,L0)}
    if(fy>.9&&fy<2.35&&m>4.6&&m<6.9)return shade((m>5.7&&m<5.78)?WHITE:fy>1.8?GLASS2:GLASS,L0);return shade(fy<.08?shade(f.col,.8):f.col,L0)}
  if(st===45){// aletas verticais
    if((u%1.25)<.26)return shade(f.aw,L0);const fy=H%3.5;if(fy<.22)return shade(M_DK,L0);const rf=(u*.45+h*.5)%14;return shade(rf<2?GLASS2:HSH(u/1.25,H/3.5)%9===0?GLASS4:f.col,L0*(.85+.3*h/top))}
  // 46: lajes largas, madeira e jardim nas sacadas
  const fy=H%3.4,m=u%6;if(fy<.55)return shade(f.aw,L0);if(fy<1.15&&HSH(u/1.1,H/3.4)%5<2)return shade(M_PLANT[HSH(u*2,h*3)%3],L0);if(fy<1.3)return shade((u%1.4)<.05?WHITE:GLASS2,L0);if(m<1.5)return shade((u%.4)<.06?WOODD:WOODF,L0);return shade((m%1.5)<.08?WHITE:HSH(u/6,H/3.4)%6===0?WARM2:f.col,L0)}
const hex2c2=hex('#a08c60');
// pinturas de fachada inteira: [largura px, altura px, desenho(g,w,h,quadro)]
const T_=(g,t,x,y,sz,c,al,ft)=>{g.font=(ft||'bold')+' '+sz+'px sans-serif';g.textAlign=al||'center';g.textBaseline='middle';g.fillStyle=c;g.fillText(t,x,y)};
const R_=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const pers=(g,x,y,s,skin,hair,shirt,arm)=>{R_(g,shirt,x-3*s,y,6*s,8*s);R_(g,skin,x-2*s,y-5*s,4*s,5*s);R_(g,hair,x-2.5*s,y-6*s,5*s,2.4*s);R_(g,skin,arm?x+3*s:x-4.6*s,arm?y-3*s:y+1*s,1.7*s,5*s)};
const vit=(g,x,y,w,h,c)=>{R_(g,'#1a1f26',x,y,w,h);R_(g,c||'#9cc9e8',x+2,y+2,w-4,h-4);g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.moveTo(x+w*.2,y+2);g.lineTo(x+w*.4,y+2);g.lineTo(x+w*.2,y+h-2);g.lineTo(x+2,y+h-2);g.fill()};
const PAINT={
 mega:[264,156,(g,w,h)=>{R_(g,'#24386e',0,0,w,h);R_(g,'#1a2a56',0,0,w,5);R_(g,'#2c4687',70,8,w-74,74);
   g.fillStyle='#31509a';g.beginPath();g.arc(34,34,30,Math.PI,0);g.lineTo(64,96);g.lineTo(4,96);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(34,20);g.lineTo(50,38);g.lineTo(50,84);g.lineTo(18,84);g.lineTo(18,38);g.fill();T_(g,'M',34,62,28,'#24386e');R_(g,'#24386e',32,28,4,4);
   T_(g,'MEGA',166,34,46,'#fff');T_(g,'COMPRA',166,67,30,'#8fd0ff');R_(g,'#5a3fc0',70,86,w-74,15);T_(g,'#VEMPROMEGA',168,94,12,'#fff');
   for(let i=0;i<4;i++)vit(g,8+i*64,106,56,48,i%2?'#dff0fa':'#ffe2a0');for(const x of[70,134,198]){R_(g,'#2f7de0',x-4,104,8,52);R_(g,'#fff',x-4,112,8,4);R_(g,'#fff',x-4,128,8,4)}}],
 lebes:[216,138,(g,w,h)=>{R_(g,'#9aa35c',0,0,w,h);R_(g,'#818a49',0,0,w,5);for(const x of[54,108,162])R_(g,'#848d4c',x,5,4,56);R_(g,'#12805a',0,50,w,38);R_(g,'#e8622a',0,86,w,3);T_(g,'Lebis',96,68,42,'#fff','center','italic bold');g.fillStyle='#fff';g.beginPath();g.arc(190,69,11,0,7);g.fill();g.fillStyle='#12805a';g.beginPath();g.moveTo(190,60);g.lineTo(196,72);g.lineTo(184,78);g.fill();
   for(let i=0;i<4;i++)vit(g,4+i*53,93,49,45,i===1?'#ffe9b0':'#a8dcc4');R_(g,'#5ac83a',60,96,40,9)}],
 styllo:[126,150,(g,w,h)=>{R_(g,'#e4e0d6',0,0,w,h);R_(g,'#8a7a5c',0,0,w,5);for(const x of[12,58,104]){R_(g,'#8a7a5c',x,5,3,60);R_(g,'#8a7a5c',x+6,5,3,60)}for(const x of[24,72]){vit(g,x,28,30,32);R_(g,'#f4f4f4',x+6,14,18,11);R_(g,'#9a9a9a',x+9,17,10,5)}
   R_(g,'#15130f',0,68,w,32);T_(g,'Styllo',50,81,24,'#fff');T_(g,'CASA',50,95,10,'#e8c878');T_(g,'eko7',104,83,14,'#6fd06a');vit(g,6,104,72,46,'#3a3430');R_(g,'#e8c878',16,116,22,24);R_(g,'#b85a3a',44,112,24,28);R_(g,'#7a4a30',82,100,44,50);vit(g,88,106,30,44,'#ffd9a0')}],
 ortho:[180,138,(g,w,h)=>{R_(g,'#8696ab',0,0,w,h);R_(g,'#6b7a90',0,0,w,5);for(const x of[60,120])R_(g,'#75859a',x,5,2,54);for(const x of[10,70,130])vit(g,x,20,40,32,'#dcecf6');R_(g,'#1c7ae0',0,58,w,36);R_(g,'#3f9af5',0,58,w,6);g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.arc(20,77,11,0,7);g.stroke();g.beginPath();g.arc(20,75,5,.2,2.9);g.stroke();T_(g,'OrthoDontic',106,77,23,'#fff');
   R_(g,'#f2f2ee',0,94,w,44);for(const x of[6,66,126]){R_(g,'#8a5a32',x-2,97,50,38);vit(g,x,99,46,34,'#2a86c8');pers(g,x+30,117,1.6,'#e8b48a','#4a2e1c','#fff')}}],
 out1:[260,116,(g,w,h)=>{const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'#12306e');q.addColorStop(1,'#1f6fd8');g.fillStyle=q;g.fillRect(0,0,w,h);R_(g,'#1f9a5a',0,h-20,w,20);T_(g,'BEM-VINDO A',88,24,20,'#fff');T_(g,'LAJEADO',90,55,38,'#ffd23f');T_(g,'CAPITAL DO VALE DO TAQUARI',w/2,h-10,13,'#fff');
   // capivara de capacete
   g.fillStyle='#8a5a32';g.beginPath();g.ellipse(212,66,26,22,0,0,7);g.fill();R_(g,'#8a5a32',222,62,30,20);R_(g,'#5a3820',246,64,7,7);R_(g,'#111',222,58,5,5);g.fillStyle='#e8372a';g.beginPath();g.arc(206,50,24,Math.PI,.1);g.fill();R_(g,'#fff',184,44,46,5);g.strokeStyle='#fff';g.lineWidth=3;g.strokeRect(1.5,1.5,w-3,h-3)}],
 kiosk:[140,34,(g,w,h)=>{R_(g,'#f4f4f4',0,0,w,14);R_(g,'#4a5670',0,14,w,20);for(let x=48;x<96;x+=5)R_(g,'#c8ccd4',x,8,3,24);R_(g,'#ffd23f',108,6,14,24);T_(g,'←',115,18,14,'#d42a2a')}],
 unient:[170,60,(g,w,h)=>{R_(g,'#d4d0c8',0,0,w,h);R_(g,'#a8a49a',0,0,w,9);T_(g,'UNIVIDA',62,20,17,'#12805a');vit(g,30,30,58,20,'#6f8f98');for(const x of[44,58,72])R_(g,'#e8e8e8',x,30,1.5,20);for(let i=0;i<5;i++)R_(g,i&1?'#7a4f38':'#9a6a4c',22-i*4,48+i*2.4,74+i*8,2.4);R_(g,'#fff',14,40,2,18);R_(g,'#fff',14,40,12,2);R_(g,'#fff',102,40,2,18);R_(g,'#fff',92,40,12,2);
   R_(g,'#8a867c',118,9,18,51);g.save();g.translate(127,36);g.rotate(-Math.PI/2);T_(g,'Univida',0,0,14,'#fff');g.restore();for(const x of[0,142]){R_(g,'#f0f0ec',x,50,24,10);g.fillStyle='#3f8a3a';for(let i=0;i<5;i++)g.fillRect(x+2+i*4,42+(i%2)*3,4,9)}}],
 radio:[210,156,(g,w,h,fr)=>{R_(g,'#f2f2f0',0,0,w,h);g.fillStyle='#434c55';g.fillRect(0,0,w,16);g.fillStyle='#59636d';for(let x=0;x<w;x+=6)for(let y=0;y<16;y+=5)g.fillRect(x+(y&1)*3,y,4,3);
   R_(g,'#f8f8f8',16,18,178,38);T_(g,'102.9',70,37,36,'#1f3f9a');T_(g,'RÁDIO',152,28,17,'#7a828a');T_(g,'NA HORA',152,46,18,'#1f3f9a');R_(g,'#d42a2a',16,56,178,3);
   // estúdio: gente no microfone, bancada e luz "NO AR"
   R_(g,'#1a1f26',10,62,190,42);R_(g,'#ffe2a8',12,64,186,38);for(let x=14;x<196;x+=12)R_(g,'#d9a860',x,66,8,14);R_(g,fr?'#ff3a2a':'#c01a10',88,64,34,10);T_(g,'NO AR',105,69,9,'#fff');
   const P=[['#f0c8a0','#e8c050','#ff7ab8'],['#c68a5a','#1a1a1a','#1f3f9a'],['#e8b48a','#4a2e1c','#2a8a4a'],['#8a5a3a','#111','#ffd23f']];P.forEach((p,i)=>{const x=34+i*47;pers(g,x,86+((fr+i)&1),1.7,p[0],p[1],p[2],(fr+i)&1);R_(g,'#222',x-6,78,3,8);R_(g,'#222',x+4,78,3,8);R_(g,'#3a3f46',x+12,78,3,18);R_(g,'#111',x+9,74,8,7)});R_(g,'#6a4a2a',12,95,186,7);
   g.fillStyle='#434c55';g.fillRect(0,104,w,9);T_(g,'NA HORA',62,122,18,'#1f3f9a');vit(g,8,132,56,24);vit(g,118,116,40,40);vit(g,162,116,42,40,'#ffe2a8');R_(g,'#1a1f26',72,130,38,26);R_(g,'#9cc9e8',75,133,15,23);R_(g,'#9cc9e8',92,133,15,23);pers(g,180+(fr?2:0),136,1.7,'#e8b48a','#c8a040','#d42a2a',fr)}],
 stop:[150,46,(g,w,h)=>{g.clearRect(0,0,w,h);R_(g,'#ffffff',0,0,w,11);R_(g,'#d8dce0',0,9,w,2);T_(g,'PARADA CENTRO',w/2,5.5,8,'#1f6fd8');for(let x=0;x<=w;x+=29)R_(g,'#f4f4f4',Math.min(x,w-3),11,3,35);R_(g,'#f4f4f4',0,43,w,3);R_(g,'#b0602a',16,32,54,4);R_(g,'#b0602a',84,32,54,4);R_(g,'#b0602a',16,25,54,3);R_(g,'#b0602a',84,25,54,3);for(const x of[20,64,88,132])R_(g,'#444',x,36,2,8);pers(g,42,25,1.3,'#c68a5a','#2a1a10','#d42a2a');pers(g,108,25,1.3,'#f0c8a0','#e8c050','#ff7ab8');g.fillStyle='rgba(200,232,246,.95)';for(let x=6;x<w;x+=29)for(let i=0;i<9;i++)g.fillRect(x+9-i,14+i*2,2,2)}],
 stopside:[30,46,(g,w,h)=>{g.clearRect(0,0,w,h);R_(g,'#fff',0,0,w,11);R_(g,'#f4f4f4',0,11,3,35);R_(g,'#f4f4f4',w-3,11,3,35);R_(g,'#1f6fd8',6,14,18,26);T_(g,'BUS',15,22,8,'#fff');T_(g,'GP',15,33,9,'#ffd23f')}],
 lojasE:[126,52,(g,w,h)=>{R_(g,'#1f2a4a',0,0,42,h);R_(g,'#3a7a4a',42,0,42,h);R_(g,'#141414',84,0,42,h);T_(g,'CAMISARIA',21,11,7,'#fff');T_(g,'O GRANDE PASTEL',63,11,7,'#fff');T_(g,'MARFINO',105,11,7,'#fff');for(const x of[3,45,87])vit(g,x,21,36,31,x===45?'#ffe2a8':'#9cc9e8')}],
 lojasD:[190,52,(g,w,h)=>{R_(g,'#f0f0ee',0,0,w,h);R_(g,'#e8e4dc',4,3,88,15);T_(g,'PERSONALIS',48,11,12,'#3a3a3a');R_(g,'#c8202a',98,3,88,15);T_(g,'ESTRELA MODAS',142,11,13,'#fff');for(const x of[4,51,98,145])vit(g,x,21,43,31,x===51?'#ffe2a8':'#9cc9e8')}],
 unitop:[150,42,(g,w,h)=>{R_(g,'#1f9a4a',0,0,w,h);T_(g,'UNIVIDA',w/2,h/2+2,34,'#fff')}],
 copyg:[150,26,(g,w,h)=>{R_(g,'#1f9a6a',0,0,w,h);T_(g,'COPYVERDE',w/2,h/2+1,21,'#fff')}],
 beef:[190,80,(g,w,h)=>{R_(g,'#e9b0a4',0,0,w,h);R_(g,'#b8303a',0,0,w,6);R_(g,'#8a4a40',0,72,w,8);for(const x of[8,66,130]){R_(g,'#b8303a',x-2,34,50,32);vit(g,x,36,46,28,'#5a4038')}R_(g,'#5a1f1a',30,10,130,20);T_(g,'CASA DO BIFE',95,20,18,'#f4e2c0')}],
 garcez:[200,70,(g,w,h)=>{R_(g,'#4f8f94',0,0,w,h);for(let i=0;i<5;i++)vit(g,6+i*39,6,34,24,'#2d4a5a');R_(g,'#1e2024',0,36,w,14);T_(g,'GARCÊS DE SOUSA',62,43,11,'#fff');T_(g,'ÓTICA',160,43,11,'#ffd23f');for(let i=0;i<5;i++)vit(g,4+i*40,52,34,18,i&1?'#ffe2a8':'#9cc9e8')}]};
// ---------------------------------------------------------------- fachadas reais por ficha (CIR.fx): cada prédio do Street View vira uma caixa com a frente e os lados pintados
// ficha: {s0,s1,sd,h,c,n,j,g,S,a,k,x,...} (ver scripts/circuito6/fx6.py). Tudo em metros; z sobe a partir da calçada.
function fxTxt(g,s,x0,x1,y0,y1,c,it){let z=Math.max(4,(y1-y0)*.8);const F=q=>(it?'italic bold ':'bold ')+q+'px '+(it?'serif':'sans-serif');g.font=F(z);const w=g.measureText(s).width,m=(x1-x0)*.93;if(w>m){z=Math.max(4,z*m/w);if(z<(y1-y0)*.42)z=Math.min((y1-y0)*.62,z*1.25)}
  g.font=F(z);g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(s,(x0+x1)/2,(y0+y1)/2+z*.05,m)}
const fxMix=(c,k)=>{const v=parseInt(c.slice(1),16),f=q=>Math.max(0,Math.min(255,k>0?q+(255-q)*k:q*(1+k)))|0;return'rgb('+f(v>>16)+','+f(v>>8&255)+','+f(v&255)+')'};
function fxPaint(o,L,side){const H=o.h,m=Math.min(H>18?6:H>11?8:12,340/L),W=Math.max(8,L*m|0),HH=Math.max(8,H*m|0);return[W,HH,g=>{
  const R=(c,x,z0,w,z1)=>{g.fillStyle=c;g.fillRect(x*m,(H-z1)*m,w*m,(z1-z0)*m)},T=(s,x0,x1,z0,z1,c,it)=>fxTxt(g,s,x0*m,x1*m,(H-z1)*m,(H-z0)*m,c,it);
  const P=(c,...q)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<q.length;i+=2)g[i?'lineTo':'moveTo'](q[i]*m,(H-q[i+1])*m);g.fill()},O=(c,x,z,r,r2)=>{g.fillStyle=c;g.beginPath();g.ellipse(x*m,(H-z)*m,r*m,(r2||r)*m,0,0,7);g.fill()};
  const vid=(x,z0,w,z1,c,fr)=>{R(fr||'#23272d',x,z0,w,z1);const b=.1;R(c||'#8fbedd',x+b,z0+b,w-2*b,z1-b);P('rgba(255,255,255,.38)',x+w*.15,z1-b,x+w*.45,z1-b,x+w*.25,z0+b,x+b,z0+b,x+b,z0+(z1-z0)*.4)};
  const a=o.a||fxMix(o.c,-.3),dk=fxMix(o.c,-.16),lt=fxMix(o.c,.4),k=o.k;
  // formas com recorte (o resto fica transparente)
  if(k==='p'){if(side){R(o.tc,0,H-1.3,L,H);R('#f6f6f6',0,H-.5,L,H-.3);return}const np=Math.max(2,Math.round(L/9));for(let i=0;i<np;i++){const x=1.2+i*(L-2.9)/(np-1);R('#d8dce0',x,0,.5,H-1.2);R('#9aa0a8',x+.36,0,.14,H-1.2)}
    if(o.x!=='obra'&&!/AUTOM/.test((o.S||[['']])[0][0]))for(let i=0;i<np-1;i++){const x=1.2+(i+.5)*(L-2.9)/(np-1);R('#f4f4f4',x-.7,.2,1.5,1.9);R(o.x==='charrua'?'#d0202a':o.tc,x-.7,1.5,1.5,1.9);R('#22262c',x-.4,1,.9,1.35)}
    else if(o.x!=='obra')for(let i=0;i<L/3.1-1;i++){const c=['#b8303a','#f0f0f0','#2d5fa8','#26282c','#c0c4c8'][i*3%5],x=.6+i*3.1;R(c,x,.35,2.7,.95);R(c,x+.5,.9,1.6,1.4);R('#9cc9e8',x+.65,.95,1.3,1.32);O('#141414',x+.6,.35,.32);O('#141414',x+2.1,.35,.32)}
    R(o.tc,0,H-1.4,L,H);R(o.x==='br'?'#f2c81e':o.x==='charrua'?'#d0202a':'#f4f6f6',0,H-1.4,L,H-1.15);R('rgba(255,255,255,.35)',0,H-.2,L,H)}
  else if(k==='c'||k==='t'){const ev=Math.min(H*.34,2.3),e=H-ev,rf=o.r||'#a8583e';if(side){R(o.c,0,0,L,e);R(dk,0,0,L,.4);for(let i=0;i<L/3.4-.6;i++)vid(1+i*3.4,1.1,1.3,2.4,'#7aa4bc','#f4f0e6');R(rf,0,e-.35,L,e);return}
    if(k==='c')P(rf,0,e-.2,L*.24,H,L*.76,H,L,e-.2);else P(rf,0,e-.15,.7,H,L-.7,H,L,e-.15);g.globalAlpha=.3;for(let z=e;z<H;z+=.34)R('#3a1a10',0,z,L,z+.09);g.globalAlpha=1;
    // apaga o que as telhas pintaram fora do telhado
    g.globalCompositeOperation='destination-in';if(k==='c')P('#000',0,e-.2,L*.24,H,L*.76,H,L,e-.2);else P('#000',0,e-.15,.7,H,L-.7,H,L,e-.15);g.globalCompositeOperation='source-over';
    R(o.c,.45,0,L-.9,e-.15);R(fxMix(o.c,-.3),.45,e-.45,L-.9,e-.15);R(dk,.45,0,L-.9,.35);
    if(k==='c'){const f2=e>4.4;for(let z=0;z<(f2?2:1);z++){const b=z*2.75;for(let i=0;i<Math.max(2,L/3.6|0);i++){const x=1.2+i*(L-3.9)/Math.max(1,(L/3.6|0)-1);if(!z&&i===1)R('#6a4028',x+.15,.1,1.1,2.35);else{vid(x,b+1,1.5,b+2.35,'#86b4cc','#f8f4ea');R(fxMix(rf,-.2),x-.4,b+1,.35,b+2.35);R(fxMix(rf,-.2),x+1.55,b+1,.35,b+2.35)}}if(z)R('#f4f0e8',1,b-.1,L-2,b+.12)}
      if(!f2){P(rf,L*.52,2.6,L*.6,3.5,L*.88,3.5,L*.96,2.6);R('#f0ece2',L*.56,0,.22,2.6);R('#f0ece2',L*.9,0,.22,2.6)}}}
  else if(k==='g'||k==='z'||k==='e'){const e=H*.68;if(side){R(o.c,0,0,L,e);R(dk,0,0,L,.4);for(let x=.7;x<L;x+=1.1)R(dk,x,.4,.08,e);R('#7a8088',0,e-.3,L,e);return}
    if(k==='g'){P(o.c,0,0,0,e,L/2,H,L,e,L,0);P('#6a7078',0,e,L/2,H,L,e,L,e-.35,L/2,H-.4,0,e-.35)}
    else if(k==='z'){const n=L>18?2:1;for(let i=0;i<n;i++){const x=i*L/n,w=L/n;P(o.c,x,0,x,e,x+w/2,H,x+w,e,x+w,0);P(fxMix(o.c,-.25),x,e,x+w/2,H,x+w,e,x+w,e-.3,x+w/2,H-.35,x,e-.3)}}
    else for(let i=0;i<5;i++)R(i?o.c:o.c,i*L*.07,0,L*(1-i*.14),e+i*(H-e)/4)}
  else if(k==='m'){R(o.c,0,0,L,H);R(lt,0,H-.22,L,H);if(!side&&o.x!=='pedra')for(let x=0;x<L;x+=3)R(dk,x,0,.14,H)}
  else{R(o.c,0,0,L,H);R(lt,0,H-.35,L,H);R(dk,0,H-.45,L,H-.35)}
  if(side){// lado: parede lisa com poucas janelas, na mesma altura dos andares da frente
    if(!k&&o.dep!==.6&&o.dep!==.5&&o.dep!==.4&&o.dep!==1){R(fxMix(o.c,-.1),0,0,L,H-.45);const n=o.n||0,fh=n?(H-4.3)/n:0;
      if(o.j==='v')for(let z=.6;z<H-1;z+=1.7)for(let x=.4;x<L-1.2;x+=1.9)vid(x,z,1.8,z+1.6,fxMix('#6aa0c8',((x+z)*3|0)%3*.12),'#2c3a48');
      else for(let i=0;i<n;i++)for(let x=1.4;x<L-1.4;x+=3.6)if(o.j!=='x')vid(x,4.4+i*fh,1.4,4.4+i*fh+Math.min(1.5,fh*.55),'#7aa8c4','#e8ecee');
      if(o.S&&o.S.length&&o.S[0][0]&&!n){const q=o.S[0];R(q[1],.4,q[5],L-.8,q[6]);T(q[0],.6,L-.6,q[5],q[6],q[2])}}
    if(FXX[o.x]&&FXX[o.x].length>9)FXX[o.x](R,T,P,O,L,H,vid,o,g,1);return}
  // andares de cima
  const G=o.n?3.1:0,bs=o.S&&o.S.length?Math.max(...o.S.map(q=>q[5]<4.7?q[6]:0)):0,z0=Math.max(G+.3,bs+.15),n=o.n||0,fh=n?(H-.6-z0)/n:0;
  if(k!=='p'&&k!=='m')for(let i=0;i<n;i++){const b=z0+i*fh,t=b+fh;if(i)R(dk,0,b-.06,L,b+.08);
    if(o.j==='r'){R('#20262e',.5,b+fh*.24,L-1,t-fh*.16);for(let x=.6;x<L-1.3;x+=1.5)vid(x,b+fh*.27,1.4,t-fh*.19,((x*2|0)+i)%5?'#5f8cac':'#a8d0e6','#20262e')}
    else if(o.j==='j'){const c=Math.max(1,Math.round((L-1)/3)),s=(L-.8)/c;for(let q=0;q<c;q++)vid(.4+q*s+s*.22,b+fh*.24,s*.56,t-fh*.2,(q+i*2)%4?'#7fb0cc':'#f0d898','#f6f6f2')}
    else if(o.j==='b'){const c=Math.max(1,Math.round(L/7)),s=L/c;for(let q=0;q<c;q++){const x=q*s;vid(x+s*.06,b+fh*.28,s*.2,t-fh*.2,'#8ab8d0','#f4f4f0');vid(x+s*.74,b+fh*.28,s*.2,t-fh*.2,(q+i)%3?'#8ab8d0':'#f0d898','#f4f4f0');R('#2a3038',x+s*.32,b+.1,s*.36,t-.25);vid(x+s*.36,b+.2,s*.28,t-.45,'#5f88a0','#1c2026');R(a,x+s*.29,b,s*.42,b+fh*.36);R(fxMix(a.length===7?a:'#888888',.35),x+s*.29,b+fh*.33,s*.42,b+fh*.38)}}
    else if(o.j==='v'){R('#1f3448',.25,b,L-.5,t);for(let x=.3,q=0;x<L-.9;x+=1.7,q++)for(let y=0;y<2;y++)R(['#5f9ccc','#7ab8e0','#4a84b4','#a4d4ee','#6aa8d4'][(q*2+y*3+i*4)%5],x,b+y*fh/2+.06,1.6,b+(y+1)*fh/2-.04)}}
  if(!n&&o.j==='v'&&!k)for(let x=.4,q=0;x<L-1;x+=2.1,q++)vid(x,bs?.3:.3,2,Math.min(H-.8,bs>4.7?H-2:H-.8),q%3?'#7fb0d0':'#a8d4ea','#30363e');
  if(!n&&o.j==='r'){R('#20262e',.6,H*.55,L-1.2,H*.82);for(let x=.7;x<L-1.6;x+=1.8)vid(x,H*.56,1.7,H*.81,'#6f9cb8','#e8ecee')}
  if(!n&&o.j==='j'&&!k)for(let x=1;x<L-2.4;x+=3.6)vid(x,1.2,2,2.7,'#7fb0cc','#f6f6f2');
  // térreo
  const gr=o.g||(o.S&&o.S.length?'v':'x');if(k!=='c'&&k!=='p'&&k!=='m'){const t=Math.min(3,H-.6);
    if(gr==='v'&&!(o.j==='v'&&!n)){R('#1c2026',.35,0,L-.7,t);for(let x=.5,q=0;x<L-1.6;x+=2.3,q++){const c=['#f4dca8','#cfe6f2','#ffe9bc','#b8d8ea'][(q*3+(L|0))%4];vid(x,.35,2.15,t-.1,o.gc&&q%2?o.gc:c,'#1c2026');if(q%2===0){R(['#c8584a','#4a7ab0','#e0b040','#6a8a5a'][(q+(L|0))%4],x+.4,.4,.45,1.5);R(['#3a3f46','#b0608a','#5a9a9a','#a87040'][(q*5+(L|0))%4],x+1.1,.4,.5,1.7)}}R(fxMix(o.c,-.35),0,0,L,.35);if(o.S&&o.S.length){R(fxMix(a.length===7?a:'#444444',-.1),0,t-.12,L,t+.14)}}
    else if(gr==='g'){for(let x=.6;x<L-2.6;x+=3.4){R('#8a9098',x,0,2.8,2.6);for(let z=.4;z<2.6;z+=.42)R('#6a7078',x,z,2.8,z+.08)}}
    else if(gr==='d'){for(let x=.8,q=0;x<L-2.8;x+=3.8,q++){R(o.gc||(q%2?'#3a4048':'#9aa2aa'),x,0,3,2.8);for(let z=.35;z<2.8;z+=.35)R('rgba(0,0,0,.18)',x,z,3,z+.07);R(lt,x-.1,2.8,3.2,2.95)}}
    else if(gr==='p'){R('#2a2f36',.3,0,L-.6,2.9);for(let x=.3;x<L-.4;x+=3.4)R(lt,x,0,.5,2.9);for(let x=1.2,q=0;x<L-2;x+=3.4,q++)if(q%2)vid(x,.1,2,2.6,'#ffe2a0');else{R(['#b8303a','#e8e8e8','#2d5fa8'][q%3],x-.1,.3,2.1,1);O('#101010',x+.3,.3,.28);O('#101010',x+1.6,.3,.28)}}
    else R(dk,0,0,L,.5)}
  if(FXX[o.x])FXX[o.x](R,T,P,O,L,H,vid,o,g,0);
  for(const q of o.S||[]){const x=q[3]*L,w=(q[4]-q[3])*L;R(q[1],x,q[5],w,q[6]);if(q[1]!==o.c)R(fxMix(q[1],-.3),x,q[5],w,q[5]+.1);if(q[0])T(q[0],x,x+w,q[5],q[6],q[2],o.it)}
  if(FXX[o.x+'_'])FXX[o.x+'_'](R,T,P,O,L,H,vid,o,g)}]}
// desenho próprio de cada estabelecimento (logos e detalhes); com "_" no fim, por cima dos letreiros. x em m a partir da esquerda de quem olha a fachada
const FXX={
 brincasa:(R,T,P,O,L,H,v)=>{P('#f04a9a',L*.42,5.9,L*.58,6.5,L*.74,5.9,L*.74,5.6,L*.58,6.15,L*.42,5.6);T('brinca',L*.24,L*.53,4.1,5.8,'#2a62c8');T('lar',L*.55,L*.78,4.1,5.8,'#2a62c8');P('#f04a9a',L*.42,3.95,L*.58,3.6,L*.74,3.95,L*.74,4.15,L*.58,3.85,L*.42,4.15);R('#f4b8d0',0,3.05,L,3.3);for(let i=0;i<3;i++)P('#e84a90',2+i*8,3.05,3+i*8,3.05,3.6+i*8,2.4,2.8+i*8,2.2);for(let i=0;i<4;i++){R('#2a4a9a',.8,3.7+i*.6,.4,4.1+i*.6);R('#6a7a9a',1.5,3.8+i*.6,2.6,4+i*.6)}},
 mural:(R,T,P,O,L,H,v)=>{P('#b8564a',-.1,H-.9,0,H,L,H,L,H-.9);O('#2f5fb0',3,5.6,1.7,1.1);O('#d83a4a',5.2,5.4,1.5,1);O('#f4f0ea',4.1,5.7,.8,.7);O('#1f3f7a',2.6,5.2,.7);R('#c8263a',8.5,4.6,1,6.4);v(11,4.8,2.2,6.2);v(15,4.8,2.2,6.2)},
 runmore:(R,T,P,O,L,H)=>{R('#1d2023',0,3.1,L,5.6);for(let x=0;x<L;x+=.55)R('#3c4147',x,3.1,.14,5.5);T('CORRE MAIS',1,9,3.9,5.1,'#ffffff');for(const x of[11.5,20.5]){R('#5a8a34',x,2.9,2.8,5.6);for(let i=0;i<46;i++)O(['#7fb04a','#3f6a28','#a0c868','#5f9a3a'][i%4],x+(i*7%27)/10,2.4+(i*11%31)/10,.24)}R('#4f7f30',11.8,.2,1.2,3)},
 marasca:(R)=>{R('#c89048',9.5,4.7,.5,15.3)},
 schutz:(R,T,P,O,L,H)=>{for(let i=0;i<2;i++){const x=L*(.25+i*.5);R('#5a5e66',x-1.5,5.3,3,7.7);R('#fafafa',x-1.38,5.42,2.76,7.58);T('SCHATZ',x-1.3,x+1.3,6.9,7.5,'#26282c');P('#6a6e76',x-.6,5.6,x+.6,5.6,x+.4,6.6,x-.3,6.7)}},
 pilares:(R,T,P,O,L,H)=>{for(let x=1;x<L;x+=5.4)R('#7a4a2c',x,0,.9,H)},
 hyundai:(R,T,P,O,L,H,v,o,g)=>{R('#f4f4f4',0,0,L,3.4);O('#ffffff',L/2,7.3,1.1,.62);O('#d0202a',L/2,7.3,.9,.46);T('H',L/2-.7,L/2+.7,6.9,7.7,'#fff',1)},
 imec:(R,T,P,O,L,H)=>{R('#b8502a',0,0,1.2,H);R('#b8502a',L-1.2,0,1.2,H);for(let z=.4;z<H;z+=.5)R('rgba(255,220,190,.16)',0,z,L,z+.09);O('#ffffff',L/2,6.6,4.3,1.75);O('#1f2f8a',L/2,6.6,4,1.5);T('imex',L/2-3,L/2+3,5.7,7.6,'#ffffff',1);R('#d0202a',L/2-2.2,5.45,4.4,5.7)},
 faixas:(R,T,P,O,L,H)=>{for(let i=0;i<4;i++)R('#4a5058',4+i*8,4,1.8,H-.6)},
 caixa_:(R,T,P,O,L,H)=>{R('#1f6fc0',0,4.7,L,5.7);P('rgba(255,255,255,.28)',3,H,9,H,5,6,1,6);P('rgba(255,255,255,.2)',15,H,18,H,13,6,10,6);R('#dfe4e8',0,H-.7,L,H)},
 seta_:(R,T,P,O,L,H)=>{P('#f2c81e',.4,3.75,1.2,4.45,2,3.75,1.2,3.15);P('#1c1c1c',.8,3.5,1.2,4.1,1.6,3.5)},
 ativa_:(R,T,P,O,L,H)=>{for(let x=0;x<L;x+=.5)R('rgba(120,150,140,.3)',x,3,.1,H-.4);R('#1f8a5a',1.4,3.5,L-2.6,5.4);T('REATIVA',4.2,L-1.4,3.6,5.3,'#fff');P('#a8d84a',1.8,3.9,2.8,5.1,3.8,3.9);P('#f2d23a',2.4,3.9,2.8,4.4,3.2,3.9)},
 cobogo:(R,T,P,O,L,H)=>{R('#fafafa',0,3.1,L,H);for(let z=3.4;z<H-.4;z+=.5)for(let x=.3;x<L-.3;x+=.5)R('#b8bec6',x+((z*2|0)&1)*.2,z,.22,z+.22);for(const x of[1.4,5.2])R('#4f8a3a',x,5.2,2.2,5.9)},
 antares_:(R,T,P,O,L,H)=>{P('#1f4fa8',1.1,3.4,1.9,4.6,2.7,3.4,2.2,3.4,1.9,3.9,1.6,3.4);R('#f07a2a',L*.62,5.4,4.6,7.4);T('ALUGUE',L*.63,L*.63+4.2,6.2,7.2,'#fff')},
 quero:(R,T,P,O,L,H)=>{R('#f4f4f0',1.5,5.4,L-3,H-.6);for(let i=0;i<4;i++)R('#1f9a4a',3+i*3.7,5.4,.7,H-.6);R('#1f9a4a',0,3.2,L,5.1);R('#f2d01e',0,3,L,3.25);T('BEM-TE-VI',1,L-1,3.4,5,'#fff');R('#f2d01e',0,0,1,3);R('#f2d01e',L-1,0,1,3)},
 pedra:(R,T,P,O,L,H)=>{for(let z=0,i=0;z<H;z+=.42,i++)for(let x=(i&1)*-.4;x<L;x+=.9)R(['#8a7c6e','#6a5e54','#9a8c7c','#5f5349'][(x*7+i*3|0)&3],x,z,.82,z+.35)},
 tijolo:(R,T,P,O,L,H,v,o)=>{for(let z=.5;z<H-.5;z+=.55)R('rgba(255,235,215,.13)',0,z,L,z+.08)},
 apolo:(R,T,P,O,L,H)=>{R('#1f6a3a',0,H-1.1,L,H);for(let x=0;x<L;x+=6.2)R('#1f6a3a',x,0,.55,H);R('#f8faf8',.6,3.1,L-1.2,5.7);for(let i=0;i<26;i++)O(['#8a6ac0','#3a8ac0','#5ab06a'][i%3],1+i*L/27,5.35,.24,.14);T('AUTO PEÇAS',2,L*.45,3.3,5,'#1f8a3a');T('APOLÔNIO',L*.46,L-2,3.1,5.4,'#12a03a')},
 apolo2:(R,T,P,O,L,H)=>{R('#1f6a3a',0,H-1,L,H);R('#1f6a3a',0,4.6,L,5);for(let x=0;x<L-.3;x+=6.1)R('#1f6a3a',x,0,.5,H);R('#f8faf8',L-11,3,10,4.6);T('APOLÔNIO',L-10.6,L-1.4,3,4.6,'#12a03a');for(let x=2;x<L-6;x+=6.1)R('#5f7f92',x,5.7,3.6,7.6)},
 quinta:(R,T,P,O,L,H,v)=>{R('#f08a1e',0,6.4,L,H);for(let x=1;x<L*.55;x+=3)v(x,3.4,2.8,6,'#4a7ab8','#1f3a74');R('#1f3f8a',L*.55,3.2,L*.42,5.9);O('#f4f4f4',L*.6,4.55,.9);O('#1f3f8a',L*.6,4.55,.45);T('SEXTA RODA',L*.64,L*.96,3.6,5.5,'#fff');R('#1f3a74',0,3,L,3.3)},
 resolve_:(R,T,P,O,L,H)=>{R('#f07a2a',2.2,3.5,.7,4.6);R('#2a62c8',3,3.5,.7,4.1)},
 arcos:(R,T,P,O,L,H,v)=>{},
 fbnet:(R,T,P,O,L,H)=>{R('#25282e',2,4.2,L-3,H-.6);T('BF',3,L*.42,5.6,7.4,'#4aa0e8');T('REDE',L*.42,L*.8,5.6,7.4,'#7ad84a');for(let i=0;i<3;i++)R('#4aa0e8',L*.82,5.8+i*.5,1.6-i*.3,6.05+i*.5)},
 clube:(R,T,P,O,L,H,v)=>{R('#26303a',1.4,0,L-2.8,H-2.2);for(let x=1.8;x<L-3;x+=3)v(x,.3,2.8,H-2.5,'#9cc4d8');for(let x=.2;x<L;x+=L/5-.2)R('#ffffff',x,0,.8,H-2);R('#ffffff',0,H-2.2,L,H);T('CLUBE OITO DE SETEMBRO',1.5,L-1.5,H-1.8,H-.5,'#1f4f9a')},
 chapa:(R,T,P,O,L,H)=>{for(let x=0;x<L;x+=.8)R('rgba(40,50,60,.16)',x,3,.2,H-.4)},
 charrua_:(R,T,P,O,L,H)=>{O('#ffffff',L*.32,H-.75,1.15,.62);P('#d0202a',L*.32-.8,H-1,L*.32+.9,H-.35,L*.32+.2,H-1.05,L*.32-.1,H-.75)},
 totchar:(R,T,P,O,L,H)=>{R('#d0202a',0,H-1.6,L,H);T('XARRUA',.05,L-.05,H-2.2,H-1.65,'#d0202a');P('#fff',.4,H-1.1,2,H-.4,1.3,H-1.2);for(let i=0;i<4;i++){R('#1d2230',.3,1.8+i,L-.6,2.6+i);T(['5,79','6,19','4,29','6,05'][i],.3,L-.3,1.8+i,2.6+i,'#ffe04a')}},
 portao:(R)=>{R('#a83a34',5,0,5,4);for(let z=.4;z<4;z+=.4)R('#8a2c28',5,z,5,z+.08)},
 brigada_:(R,T,P,O,L,H)=>{R('#f4f4f4',L*.42,5.6,L*.16,7.8);O('#1f7a5a',L*.5,6.7,1,1);O('#f2d23a',L*.5,6.7,.6);O('#1f4fa8',L*.5,6.7,.35);R('#f4f4f4',0,3.3,L,3.7)},
 brf:(R,T,P,O,L,H)=>{for(let x=0;x<L;x+=4.6)R('#e0702a',x,0,.45,H);for(let z=3.2;z<H;z+=3)R('#e0702a',0,z,L,z+.3);R('#f4f6f8',2.2,.2,8,3.4);R('#f4f6f8',12,.2,8,3.4);R('#2a3038',2.2,0,17.8,.4)},
 brfred:(R,T,P,O,L,H,v,o,g,sd)=>{for(let z=2;z<H-.6;z+=.42)R('rgba(130,136,144,.22)',0,z,L,z+.07);R('#a82a2a',0,0,L,1.3);R('#7a828c',0,4,L,4.4);for(let x=0;x<L;x+=6)R('#8a929c',x,1.3,.5,H-.5)},
 extintor:(R,T,P,O,L)=>{O('#fff',L/2,1.7,.55,1.1);O('#d0202a',L/2,1.6,.4,.9);T('AMBIENTAL',.05,L-.05,3.2,4,'#fff')},
 linda:(R,T,P,O,L,H,v)=>{R('#f4f4f2',0,0,L*.62,3.9);for(let x=1;x<L*.6-2;x+=4.4)v(x,.6,3,3.2,'#31404c');for(let x=L*.66;x<L-2.4;x+=3.2)v(x,4,3,7.4,'#6f9ab4');for(let i=-2;i<3;i++){O(i%2?'#f0906a':'#f8b89a',3.7+i*.75,5.7+(2-Math.abs(i))*.2,.55,1.15)}T('BONITA',L*.34,L*.6,5.6,7.2,'#ffffff');T('import',L*.42,L*.58,4.6,5.5,'#f0a088',1);for(let i=0;i<4;i++)R('#c8ccd4',6.4,5+i*.5,3.4,5.16+i*.5)},
 porta:(R,T,P,O,L,H,v)=>{R('#f4f4f4',L*.42,0,3.4,2.8);v(3,1.2,2.4,2.6);v(L-5.4,1.2,2.4,2.6)},
 // UPA 24h de Lajeado (Street View mar/2026): branca, térrea, beiral verde-claro inteiro, janelas em faixas verdes, porta de vidro recuada no alto da escada, guarda-corpo da rampa
 upa:(R,T,P,O,L,H,v)=>{const f=1.5,G='#9cc06a',G2='#86ab56',w=L/40;R('#f3f5ee',0,f,L,H);R('#dfe4d8',0,f,L,f+.35);
  for(const x of [2.2,6.6,11.4,22.6,26.4,31.2,36])if(1){R(G,x*w-.15,f,1.9*w+.3,H-1.7);R('#f8f9f6',x*w-.05,f+1.05,1.9*w+.1,f+2.75);v(x*w,f+1.1,.95*w,f+2.7,'#33434e','#f8f9f6');v((x+.95)*w,f+1.1,.95*w,f+2.7,'#3f525e','#f8f9f6')}
  // entrada recuada, porta dupla de vidro, luz acesa
  R('#c9d0c4',16*w,f,5.6*w,f+3.1);R('#2c3a42',16.4*w,f,4.8*w,f+2.9);v(16.6*w,f+.05,1.1*w,f+2.75,'#ffe9b0','#f6f8f6');v(17.8*w,f+.05,1.05*w,f+2.75,'#cfe6ee','#f6f8f6');v(18.85*w,f+.05,1.05*w,f+2.75,'#cfe6ee','#f6f8f6');v(20*w,f+.05,1.1*w,f+2.75,'#ffe9b0','#f6f8f6');R('#d0202a',18.55*w,f+1.9,.7,f+2.1);R('#d0202a',18.8*w,f+1.65,.2,f+2.35);
  R('#f6f7f3',15.6*w,f,.4,f+3.1);R('#f6f7f3',21.6*w,f,.4,f+3.1);R('#dde2e4',13.4*w,f+1.9,1.2,f+2.6);
  // beiral verde e a placa branca
  R('#6f8f48',0,H-1.85,L,H-1.65);R(G,0,H-1.65,L,H);R('#b4d284',0,H-.2,L,H);R(G2,0,H-1.65,L,H-1.5);for(let x=2;x<L;x+=3.3)R(G2,x,H-1.5,.07,H-.2);
  R('#c8ccc8',14.6*w-.1,H-2.1,8.4*w+.2,H+.0);R('#ffffff',14.6*w,H-2,8.4*w,H-.08);T('UPA',14.8*w,18.1*w,H-1.55,H-.12,'#1f8a4a');T('24h',18*w,20.4*w,H-1.55,H-.12,'#2f6ac0');P('#f7d51e',17.3*w,H-1.05,17.6*w,H-.85,17.9*w,H-1.05,17.6*w,H-1.25);T('UNIDADE DE PRONTO ATENDIMENTO',14.8*w,20.4*w,H-2,H-1.55,'#3a6a4a');R('#1f8a4a',20.9*w,H-.7,.8,H-.45);R('#2f6ac0',20.9*w,H-1.2,.8,H-.95);R('#1f4fb0',22*w,H-1.25,.2,H-.6);R('#1f4fb0',21.8*w,H-1.02,.6,H-.83);
  // rampa de grama, escada e guarda-corpo
  R('#6f9a48',0,0,L,f);R('#86b058',0,f-.3,L,f);for(let i=0;i<L*1.4;i++)R(i%2?'#5f8a3e':'#7ea650',(i*7.3)%L,(i*.37)%1.2,.4,(i*.37)%1.2+.16);for(let i=0;i<5;i++)R(i%2?'#8a5a44':'#a87058',16.6*w-.2*(4-i),i*.3,4.6*w+.4*(4-i),i*.3+.3);
  for(const [a,b] of [[0,16.2],[21.4,40]]){for(let z=f+.35;z<f+1.1;z+=.3)R('#8a9290',a*w,z,(b-a)*w,z+.08);for(let x=a;x<b;x+=2)R('#6c7472',x*w,f,.12,f+1.08)}R('#8a9290',16.2*w,0,.14,f+1);R('#8a9290',21.3*w,0,.14,f+1)},
 muroupa:(R,T,P,O,L,H,v,o,g,sd)=>{R('#f4f5f2',0,0,L,H);R('#ffffff',0,H-.18,L,H);for(let x=0;x<L;x+=.8)R('#d9dcd6',x,.1,.05,H-.2);R('#dfe2dc',0,H*.5,L,H*.5+.05)},
 placaupa:(R,T,P,O,L,H,v,o,g,sd)=>{g.clearRect(0,0,g.canvas.width,g.canvas.height);if(sd)return;R('#8a9094',.5,0,.18,H);R('#8a9094',L-.7,0,.18,H);R('#ffffff',.1,H-2,L-.2,H-.1);T('UPA',.2,L*.58,H-1.2,H-.15,'#1f8a4a');T('24h',L*.55,L-.2,H-1.2,H-.15,'#2f6ac0');R('#3f9a4a',.1,H-2,L-.2,H-1.35);T('PRONTO ATENDIMENTO',.2,L-.2,H-1.95,H-1.4,'#ffffff')},
 abrigoupa:(R,T,P,O,L,H,v,o,g,sd)=>{g.clearRect(0,0,g.canvas.width,g.canvas.height);if(sd){R('#1f3f8a',0,1.1,L,H-.35);R('#f4f5f6',0,0,L,1.1);return}R('#1f3f8a',.1,1.1,L-.2,H-.3);for(let x=.3;x<L;x+=.45)R('#16306c',x,1.1,.12,H-.3);R('#f4f5f6',.1,.12,L-.2,1.1);R('#c8ccd0',.4,.5,L-.8,.62);R('#c8a43a',L*.35,.6,.8,1);R('#ffffff',0,H-.35,L,H-.1);R('#4a4f56',0,H-.12,L,H);for(const x of [0,L-.16])R('#e8eaec',x,0,.16,H)},
 // estufas de sombrite: cobertura escura em arco sobre postes, mudas nos canteiros
 estufa:(R,T,P,O,L,H,v,o,g,sd)=>{g.clearRect(0,0,g.canvas.width,g.canvas.height);R('rgba(28,40,30,1)',0,0,L,H-1.1);for(let z=0;z<3;z++)for(let x=.3;x<L-.6;x+=1.15)O(['#3f7a34','#5a9a40','#2f6428'][(x*3+z|0)%3],x+.4,.75+z*.42,.62,.3);R('#b08a62',0,0,L,.18);for(let x=.6;x<L;x+=5.2){R('#6a5038',x,.18,3.6,.5);R('#4a5a52',x,.45,3.6,.62)}for(let x=0;x<L;x+=3.2)R('#b9b3a4',x,0,.18,H-.6);R('#2b3338',0,H-1.15,L,H-.25);P('#3a444a',0,H-.3,L*.03,H,L*.97,H,L,H-.3);for(let x=0;x<L;x+=3.2)R('#6f7a80',x,H-1.15,.12,H);R('#8a969c',0,H-1.2,L,H-1.1)},
 // sede: tijolo à vista, telhado comprido e a varanda de madeira na porta
 sede:(R,T,P,O,L,H,v,o)=>{const e=H-2.3;for(let z=.3;z<e-.4;z+=.28)R('#7c4030',.45,z,L-.9,z+.05);for(const x of [.09,.22,.68,.82]){R('#f0e6b8',x*L,1,2.7,2.7);v(x*L+.15,1.12,1.15,2.58,'#4aa0b8','#f0e6b8');v(x*L+1.4,1.12,1.15,2.58,'#5ab0c4','#f0e6b8')}
  const m=L*.48;R('#2a1c14',m-2.6,0,5.2,3);v(m-1.9,.1,1.2,2.5,'#7ac0d0','#e8dcb0');v(m-.62,.1,1.2,2.5,'#8accd8','#e8dcb0');v(m+.68,.1,1.2,2.5,'#7ac0d0','#e8dcb0');P('#3a2418',m-4,2.9,m,5.2,m+4,2.9);P('#5a3a26',m-3.2,2.95,m,4.8,m+3.2,2.95);R('#3a2418',m-2.8,0,.25,3.4);R('#3a2418',m+2.6,0,.25,3.4);P('#e0c890',m-.5,3.9,m+.5,3.9,m+.4,3.1,m,2.9,m-.4,3.1);P('#4a3222',m-8,.3,m-7.6,.3,m-3.6,3.1,m-4,3.1);P('#4a3222',m+8,.3,m+7.6,.3,m+3.6,3.1,m+4,3.1);for(let x=.6;x<L-1;x+=1.1)if(Math.abs(x-m)>3)O(x*7%2>1?'#3f7a34':'#c03a4a',x,.35,.6,.35);O('#b8623e',m-2.4,.4,.35,.4);O('#b8623e',m+2.4,.4,.35,.4);O('#2f6a30',m-2.4,1.2,.4,.7);O('#2f6a30',m+2.4,1.2,.4,.7)},
 // guarda-corpo de toras das pontezinhas
 guarda:(R,T,P,O,L,H,v,o,g)=>{g.clearRect(0,0,g.canvas.width,g.canvas.height);for(let x=0;x<=L;x+=L/5){R('#6a5a48',Math.min(x,L-.24),0,.24,H);R('#8f7e68',Math.min(x,L-.24),0,.09,H)}R('#7c6a54',0,H-.32,L,H-.1);R('#9c8a70',0,H-.16,L,H-.08);R('#6a5a48',0,H*.45,L,H*.45+.16)},
 // parede de mata fechada: copas recortadas, troncos e cipós
 mata:(R,T,P,O,L,H,v,o,g,sd)=>{g.clearRect(0,0,g.canvas.width,g.canvas.height);if(sd)return;let q=(o.s0*13|0)+7;const r=()=>(q=(q*16807)%2147483647)/2147483647;R('#1c3018',0,0,L,H*.66);for(let i=0;i<L*1.6;i++){const x=r()*L;R(['#4a3c2c','#5e4e3a','#352a20'][i%3],x,0,.12+r()*.2,H*(.4+r()*.3))}for(let i=0;i<L*3;i++)O(['#1f3a1a','#28481f','#30562a'][i%3],r()*L,H*(.42+r()*.4),.9+r()*.8,.7+r()*.5);for(let i=0;i<L*4;i++)O(['#2f5a28','#3f7032','#548640'][i%3],r()*L,H*(.55+r()*.33),.5+r()*.6,.4+r()*.4);for(let i=0;i<L*3;i++)O(['#2a5024','#4a7c38','#3a6630'][i%3],r()*L,r()*.8,.5+r()*.5,.4)},
 cresci:(R,T,P,O,L,H)=>{R('#f4f4f0',L*.36,5.3,L*.34,H);T('CRESCI',L*.37,L*.69,6.9,8.2,'#2a2a2a');T('E LARGUEI',L*.37,L*.69,5.7,6.9,'#2a2a2a');R('#d86a2a',L*.72,5.6,.5,7.8);O('#d86a2a',L*.72+.5,7.9,.6,.4);R('#6ac4ec',0,3.1,L,5.2);O('#e8f6fc',2,4.8,1.2,.4);O('#e8f6fc',11,4.7,1.2,.4);R('#d83a2a',1,3.4,5.4,4.6);T('NÃO SERVE MAIS',1.1,6.3,3.9,4.6,'#fff');T('VEM RODAR',7.2,L-.6,3.4,4.8,'#f2c81e')},
 azulgeo:(R,T,P,O,L,H)=>{P('#1f4fb8',0,3.2,L*.45,H,L*.8,H,L*.35,3.2);P('#3a8ae0',L*.35,3.2,L*.8,H,L,H,L,4.2,L*.7,3.2);R('#1f4fb8',0,3,L,3.3)},
 panvel_:(R,T,P,O,L,H)=>{R('#f07a1e',L*.42,0,2.6,3.2);R('#f07a1e',L*.8,0,1.2,3.2);R('#f4f6fa',0,3.3,L,3.6);O('#f07a1e',L*.26,4.7,.7)},
 outimec:(R,T,P,O,L,H,v,o,g,sd)=>{if(!sd)return;R('#1f2f8a',1,8.6,L-2,H-1);R('#e8622a',1,5.2,L-2,8.6);O('#f4f4f4',L/2,12.4,3,1.5);O('#1f2f8a',L/2,12.4,2.7,1.25);T('imex',2.4,L-2.4,11.3,13.4,'#fff',1);T('PERTO DE VOCÊ',1.3,L-1.3,6.2,7.8,'#fff')},
 br_:(R,T,P,O,L,H)=>{R('#f4f6f4',L*.62,H-1.2,3.2,H-.2);T('SUL',L*.62,L*.62+3.2,H-1.2,H-.2,'#1f7a3a');P('#f2c81e',L*.2,H-1.1,L*.24,H-.2,L*.3,H-.2,L*.26,H-1.1)},
 totbr:(R,T,P,O,L,H)=>{R('#f4f6f4',0,H-2,L,H);T('SUL',.1,L-.1,H-1.9,H-.1,'#1f7a3a');R('#f2c81e',0,H-2.3,L,H-2);for(let i=0;i<4;i++){R('#12301c',.2,1+i,L-.4,1.8+i);T(['5,89','6,29','4,35','6,09'][i],.2,L-.2,1+i,1.8+i,'#fff')}},
 verde:(R,T,P,O,L,H)=>{R('#4f7f30',1,3.6,4.4,7.2);for(let i=0;i<50;i++)O(['#7fb04a','#3f6a28','#5f9a3a'][i%3],1.2+(i*7%40)/10,3.8+(i*11%33)/10,.25);R('#1f3f8a',8,3.8,7,7);R('#d83a4a',8,3.8,7,4.6)},
 totsj:(R,T,P,O,L,H,v,o,g)=>{R('#f4f6fa',.15,1.4,L-.3,6.4);g.save();const m=g.canvas.height/H;g.translate(L/2*m,(H-3.9)*m);g.rotate(-Math.PI/2);T_(g,'São Pedro',0,0,1.1*m,'#1f3f9a');g.restore();O('#d0202a',L/2,7.2,.6);R('#fff',L/2-.4,7.05,.8,7.35);R('#fff',L/2-.15,6.8,.3,7.6)},
 sicredi:(R,T,P,O,L,H,v)=>{for(let x=1;x<L-2.4;x+=3.4)v(x,5.3,2.4,7.2,'#7ab0d0');R('#3aa03a',0,3.1,L,4.8);P('#ffffff',1.6,3.35,1.6,4.6,2.8,3.97);T('SeuCredito',3.2,L*.75,3.2,4.7,'#fff');R('#8ad04a',0,3,L,3.15)},
 azulmeio:(R,T,P,O,L,H)=>{R('#2f64a8',0,4.6,L,8);for(let x=0;x<L;x+=1.5)R('#1c3f74',x,4.6,.14,8);R('#4a86cc',3,5,4,7.7)},
 toldo:(R,T,P,O,L,H)=>{for(let x=0,i=0;x<L;x+=.7,i++)R(i&1?'#c8382a':'#f6f0e4',x,2.4,.7,3.3);P('#7a5a4a',0,H-1,.3,H,L-.3,H,L,H-1)},
 persiana:(R,T,P,O,L,H,v)=>{},
 venez:(R,T,P,O,L,H)=>{R('#7a4a30',13,.2,6,2.8);for(let x=13.2;x<19;x+=.5)R('#a87048',x,.3,.24,2.7);R('#2f7a4a',2,5,.8,7);R('#2f7a4a',5,5,.8,7)},
 teal:(R,T,P,O,L,H)=>{R('#3ab0c0',0,3.4,2,H);R('#e8f0f0',2,3.3,L-2,3.5);O('#d83a4a',L*.45,4.5,.45);O('#d83a4a',L*.45+.6,4.5,.45);P('#d83a4a',L*.45-.42,4.4,L*.45+1.02,4.4,L*.45+.3,3.6)},
 autec:(R,T,P,O,L,H,v)=>{R('#1f5fb0',0,0,L,1.1);R('#e8f0ec',0,4.7,L,H);for(let i=0;i<12;i++)R('#7ac0a8',1+i*2.3,5.2,1.7,6);R('#26282c',8,0,4.6,3.4);R('#26282c',15,0,4,3.4);v(1.4,.8,5,3.2);T('ALTEC',1.2,8,3.5,4.7,'#1f4fa8')},
 deck:(R,T,P,O,L,H)=>{R('#eceef0',0,6.4,L,H);for(let i=0;i<4;i++){R('#2f5a34',L-7+i*1.6,.2,1.1,6.4);O('#3f7a40',L-6.45+i*1.6,6.2,.55,1)}R('#c8702a',2,0,2.4,2.9);for(let i=0;i<60;i++)R('rgba(255,255,255,.12)',(i*13%200)/10,(i*7%30)/10,.8,(i*7%30)/10+.2)},
 bola:(R,T,P,O,L,H,v)=>{O('#f4f4f4',L/2,3.7,1.65);O('#1a1b1e',L/2,3.7,1.5);T('IGREJA',L/2-1.35,L/2+1.35,3.2,4.2,'#fff');R('#e8eaec',L/2-3,0,6,.3);v(1.6,1.2,2,2.6);v(L-3.6,1.2,2,2.6)},
 creme:(R,T,P,O,L,H)=>{R('#efe2c4',L*.3,3.2,L*.42,H-1);R('#c87c7c',L*.3,3.1,L*.42,3.4)},
 vivance:(R,T,P,O,L,H)=>{R('#c4c8cc',0,3.1,L,3.35);for(let x=0;x<L;x+=1.4)R('#2a2d32',x,H-1.4,.18,H);R('#2a2d32',0,H-1.5,L,H-1.3);R('#c8663a',L*.42,0,2.2,3)},
 borr:(R)=>{R('#c8202a',0,0,3,1.4);R('#1f4fb0',3,0,12,1.2)},
 container:(R,T,P,O,L,H)=>{for(let x=0;x<L;x+=.6)R('#8a3a28',x,.15,.22,H-.15);R('#f0d8c8',2,1.6,3,2.2)},
 brahma_:(R,T,P,O,L,H)=>{T('GRAMA',.2,L*.17,3.2,4.1,'#fff');T('GRAMA',L*.8,L-.2,3.2,4.1,'#fff');R('#d8352a',2,.3,7,2);T('PROSA',2.1,8.9,.6,1.8,'#fff');R('#e8882a',L-8,.3,6.6,2);T('LANCHES',L-7.9,L-1.6,.6,1.8,'#fff')},
 vagas:(R,T,P,O,L,H)=>{R('#8a5a34',0,0,L,1.6);T('TEMOS VAGAS',.2,L-.2,2.6,4.1,'#fff');T('BRV',2.5,L-2.5,1.7,2.6,'#ffd23f')},
 placaroxa:(R,T,P,O,L,H)=>{R('#5a5e66',0,0,L,2.4);R('#7a5ab0',0,2.6,2.4,H-.3);O('#fff',1.2,3.7,.7)},
 obra:(R,T,P,O,L,H)=>{for(let x=0;x<L;x+=1.2)R('#8a3a18',x,H-1.4,.16,H);R('#e8eaec',4,0,14,3.4);R('#2a2e34',6,.2,3,2.6);R('#2a2e34',12,.2,3,2.6);P('#a87a4a',L-9,0,L-6,2.4,L-2,0)},
 branco:(R)=>{},
 matjb:(R,T,P,O,L,H)=>{R('#2f6a34',0,3.2,L,3.45);T('JARDIM BOTÂNICO',L*.2,L*.8,5.3,7.1,'#7ae04a');T('ELÉTRICA · FERRAGENS · TINTAS · HIDRÁULICA',.6,L-.6,3.6,5,'#6ad83a');R('#f2c81e',5,.4,1,1.6);R('#c8402a',9,.4,1.4,1.3);R('#3a7ac0',22,.4,1.6,1.8)},
 tapume:(R,T,P,O,L)=>{for(let x=1;x<L-1.4;x+=1.3)R(x*3%2<1?'#c8a070':'#b88c5c',x,.2,1.2,3)},
 viasul:(R,T,P,O,L,H,v,o,g,sd)=>{R('#f4f6f4',0,.5,L,H);R('#1f6a4a',0,.6,L,1.6);R('#26303a',.3,1.7,L-.6,2.8);if(sd)return;for(let x=1.6;x<L;x+=1.7)R('#f4f6f4',x,1.7,.1,2.8);T('VIASSUL',2.4,7.4,.6,1.6,'#ffffff',1);P('#f07a1e',7.8,.6,8.6,1.6,9.4,1.6,8.6,.6);P('#f2c81e',8.8,.6,9.6,1.6,10.2,1.6,9.4,.6);R('#3a3f46',0,.3,L,.55);O('#141414',2,.45,.45);O('#141414',9,.45,.45)},
 maquina:(R,T,P,O,L,H,v,o,g,sd)=>{g.clearRect(0,0,g.canvas.width,g.canvas.height);if(sd)return;R('#26282c',.3,0,3.6,.8);R('#f2b81e',.4,.8,3.4,1.8);R('#f2b81e',1.4,1.8,1.6,3);R('#4a6a80',1.6,1.9,1.2,2.8);P('#e0a010',3,1.6,4.4,3.1,4.8,2.9,3.6,1.3);P('#e0a010',4.4,3.1,5.4,1,5,.9,4.3,2.7);P('#3a3f46',4.7,1.1,5.8,1.1,5.5,.3,4.8,.4)},
 // prefeitura (Rua Cel. Júlio May): bloco branco com o brasão, torre de aço corten com o jardim vertical, corpo de vidro
 pref1:(R,T,P,O,L,H,v,o,g,sd)=>{const B='#ffffff';R('#c4c9cc',0,0,L,1.5);R('#dfe3e5',0,1.4,L,1.55);
  if(sd){R(B,0,1.5,L,H);R('#c8652e',1,1.7,L-1,H-1.2);for(let x=1;x<L;x+=1.5)R('#a44c20',x,1.7,.1,H-1.2);for(let z=2.6;z<H-1.2;z+=1.3)R('#e08a50',1,z,L-1,z+.08);P('#3f7fb8',2,H-1.6,L,H-1.6,L,H-3.6,5,H-3.6);P('#8fd0f4',3,H-1.8,L-3,H-1.8,L-5,H-3.4,5.4,H-3.4);return}
  R(B,0,4.4,L,H);for(let x=0;x<L;x+=1.7)R('#d3d9dd',x,4.4,.08,H);for(let z=5.6;z<H;z+=1.2)R('#d3d9dd',0,z,L,z+.08);
  R('#c8652e',1.5,1.55,L-3,3.7);for(let x=1.5;x<L-1.5;x+=1.6)R('#a44c20',x,1.55,.1,3.7);R('#e89458',1.5,3.2,L-3,3.35);R('#ffe6a8',1.5,3.6,L-3,3.72);R('#262b31',0,3.75,L,4.5);R('#4a525b',0,4.38,L,4.5);
  const x=L*.36;O('#23282e',x,6.7,.95,1.05);O('#fff',x,6.75,.68,.78);O('#23282e',x,6.55,.42,.5);R('#23282e',x-.8,7.5,.35,8.1);R('#23282e',x-.18,7.5,.36,8.3);R('#23282e',x+.45,7.5,.35,8.1);R('#23282e',x-1.2,5.35,2.4,5.6);
  T('PREFEITURA DE',L*.46,L*.8,7,7.7,'#3a4148');T('LAJEADO',L*.45,L*.93,5.5,7.1,'#1c2126');for(let i=0;i<3;i++)R('#3a4046',2+i*5.5,.4,3,1.1)},
 pref2:(R,T,P,O,L,H,v)=>{R('#f4f6f7',0,0,L,H);v(.2,4.6,L-.4,H-.5,'#7cc0ea','#39434d');for(let x=1.6;x<L-.5;x+=1.6)R('#39434d',x,4.6,.12,H-.5);R('#262b31',0,3.75,L,4.5);R('#fff0c4',.2,1.5,L-.4,3.75);for(let x=.2;x<L;x+=1.5)R('#59636c',x,1.5,.12,3.75);for(let i=0;i<6;i++)R(i&1?'#d8dcde':'#c2c8cc',0,i*.25,L,(i+1)*.25);R('#8a9298',.3,.9,.1,2.3);R('#8a9298',L-.4,.9,.1,2.3)},
 pref3:(R,T,P,O,L,H,v,o,g,sd)=>{R('#bd5f2e',0,0,L,H);for(let z=0,i=0;z<H;z+=1.35,i++)for(let x=0;x<L;x+=1.5)R(['#c8642c','#d87a40','#b85824','#dc8248'][(x*2+i*3|0)&3],x+.05,z+.05,1.42,z+1.3);if(sd)return;
  R('#3f8f34',L*.36,.6,L*.3,H-.2);for(let i=0;i<150;i++)O(['#74c04c','#2f7a2c','#98dc68','#55a83c'][i%4],L*.38+(i*17%(L*2.6|0))/10,.9+(i*37%((H-1.4)*10|0))/10,.2);R('#ffe6a8',L*.34,.3,L*.34,.6)},
 enx7:(R,T,P,O,L,H,v,o,g,sd)=>{const e=Math.max(2.9,H*.56),t='#7c1f22',n=Math.max(2,Math.round(L/3));R(t,.4,0,L-.8,.4);R(t,.4,e-.3,L-.8,e);for(let i=0;i<=n;i++){const x=.45+i*(L-1.15)/n;R(t,x,0,.26,e)}const w=(L-1.15)/n;for(let i=0;i<n;i++){const x=.7+i*w;if(!sd&&i===(n>>1)){R('#5a3018',x+.2,0,w-.6,2.2)}else{R('#6aa0e8',x+w*.22,1,w*.42,2.1);R(t,x+w*.42,1,.08,2.1)}}},
 pref4:(R,T,P,O,L,H,v,o,g,sd)=>{R('#c4c9cc',0,0,L,1.6);R('#ffffff',0,1.6,L,H);for(let z=2.3,i=0;z<H-1.1;z+=1.6,i++)for(let x=.9,q=0;x<L-1.8;x+=2,q++)R(['#6fbcec','#93d4f8','#58a6dc','#b4e6fc'][(q*3+i*2)&3],x,z,1.9,Math.min(H-.8,z+1.5));P('rgba(255,255,255,.42)',L*.2,H-.8,L*.42,H-.8,L*.22,2.3,L*.02+.9,2.3);
  if(sd)return;R('#bd5f2e',L*.52,1.6,L*.48,5.4);for(let x=L*.52;x<L;x+=1.5)R('#a44c20',x,1.6,.1,5.4);for(let z=2.8;z<5.4;z+=1.3)R('#e08a50',L*.52,z,L*.48,z+.08);R('#dfe3e5',0,1.5,L,1.65);R('#ffe6a8',.6,1.7,L*.5,1.85)},
 bandeiras:(R,T,P,O,L,H,v,o,g,sd)=>{g.clearRect(0,0,g.canvas.width,g.canvas.height);if(sd)return;for(let i=0;i<3;i++){const x=.6+i*L/3.1;R('#e8ecee',x,0,.14,H);const y=H-1.9;if(i===0){R('#1f9a4a',x+.14,y,2.2,H-.2);P('#f7d51e',x+.4,H-1.05,x+1.24,H-.4,x+2.1,H-1.05,x+1.24,H-1.7);O('#1f3f9a',x+1.24,H-1.05,.36)}else if(i===1){P('#1f9a4a',x+.14,y+.6,x+.14,H-.2,x+1.7,H-.2);P('#d83a2a',x+.14,y+.6,x+1.7,H-.2,x+2.34,H-.2,x+2.34,y+1.1,x+.7,y);P('#f7d51e',x+.14,y,x+.7,y,x+2.34,y+1.1,x+2.34,y)}else{R('#ffffff',x+.14,y,2.2,H-.2);R('#1f5fc0',x+.14,y+.6,2.2,y+1.15);O('#d83a2a',x+1.24,H-1.05,.34)}}}
};
function fxBoxes(B){CIR.fx.forEach((o,i)=>{const L=o.s1-o.s0,dep=o.dep||10,tr=o.k==='p'||o.k==='c'||o.k==='t'||o.k==='g'||o.k==='z'||o.k==='e'||o.k==='q'||o.x==='bandeiras';
  PAINT['fx'+i]=fxPaint(o,L,0);PAINT['fs'+i]=fxPaint(o,dep,1);
  ruaBox(B,o.s0,o.s1,o.sd*o.d,dep,{h:o.h,col:o.c,aw:'#7a8088',st:1,art:'fx'+i,side:'fs'+i,far:o.d>31?1:0,tr:tr?1:0,ev:o.k==='p'?0:o.k==='c'||o.k==='t'?Math.min(o.h*.34,2.3):o.k==='g'||o.k==='z'||o.k==='e'?o.h*.32:0,ca:o.k==='p'?1.4:o.x==='bandeiras'||o.k==='q'?.01:0})})}
const PNTC={};function paintSpr(n,fr){const k=n+(fr|0);if(PNTC[k])return PNTC[k];const [w,h,d]=PAINT[n],c=cnv(w,h),g=c.getContext('2d');d(g,w,h,fr|0);return PNTC[k]=thresh(toSpr(c))}
// lista de caixas do centro. rua(s0,s1,d,prof): d com sinal (+ direita, - esquerda); eixo: prolonga a rua além da curva
function ruaBox(B,s0,s1,d,dep,o){const a=ptAt(s0,d),b=ptAt(s1,d),sg=Math.sign(d),c=ptAt((s0+s1)/2,d),e=ptAt((s0+s1)/2,d+sg);const nx=e[0]-c[0],ny=e[1]-c[1];B.push({q:[a[0],a[1],b[0],b[1],b[0]+nx*dep,b[1]+ny*dep,a[0]+nx*dep,a[1]+ny*dep],s0,s1,sd:sg,...o})}
// ===== relevo real do circuito do centro (só no Kart 3D) =====
// Altura da rua em relação à largada, um ponto a cada 10 m. Largada: perto de 48 m acima do nível do mar.
// Fonte: Copernicus DEM GLO-30 (© DLR e.V. 2010-2014 e © Airbus Defence and Space GmbH 2014-2018, fornecido pela União Europeia e pela ESA)
// comparado com SRTM, só com os pontos de rua (sem telhados), e suavizado. Precisão perto de 2 m.
const RELEVO=[0,-0.06,-0.17,-0.33,-0.53,-0.76,-1,-1.27,-1.54,-1.81,-2.09,-2.35,-2.62,-2.88,-3.13,-3.39,-3.65,-3.91,-4.18,-4.46,-4.75,-5.06,-5.38,-5.71,-6.05,-6.39,-6.73,-7.07,-7.41,-7.74,-8.06,-8.37,-8.67,-8.96,-9.25,-9.53,-9.79,-10.05,-10.28,-10.49,-10.67,-10.81,-10.92,-11.01,-11.07,-11.13,-11.17,-11.21,-11.25,-11.28,-11.31,-11.34,-11.37,-11.39,-11.41,-11.43,-11.44,-11.45,-11.45,-11.43,-11.39,-11.34,-11.27,-11.18,-11.09,-10.99,-10.89,-10.8,-10.73,-10.67,-10.64,-10.64,-10.68,-10.76,-10.9,-11.09,-11.35,-11.68,-12.08,-12.52,-12.99,-13.48,-13.97,-14.43,-14.85,-15.2,-15.48,-15.67,-15.77,-15.81,-15.77,-15.68,-15.51,-15.27,-14.94,-14.52,-14.03,-13.46,-12.86,-12.24,-11.62,-11.04,-10.48,-9.98,-9.51,-9.08,-8.68,-8.3,-7.95,-7.61,-7.3,-7.01,-6.73,-6.48,-6.23,-5.99,-5.75,-5.5,-5.24,-4.97,-4.69,-4.39,-4.08,-3.77,-3.47,-3.2,-2.96,-2.75,-2.59,-2.45,-2.33,-2.21,-2.11,-2,-1.89,-1.78,-1.67,-1.55,-1.42,-1.29,-1.14,-0.98,-0.81,-0.63,-0.46,-0.29,-0.15,-0.05,0];
function relevo3D(N,DS){const n=RELEVO.length,o=new Array(N),L=N*DS;for(let i=0;i<N;i++){const q=i*DS/L*n,k=Math.floor(q)%n,f=q-Math.floor(q),a=RELEVO[(k+n-1)%n],b=RELEVO[k],c=RELEVO[(k+1)%n],d=RELEVO[(k+2)%n];o[i]=b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))}return o}
// ===== relevo real dos circuitos 2 a 7 (só no Kart 3D): gerado por scripts/relevos.py =====
// cotas em decímetros a cada 10 m; PONTES3D = [início, fim, tabuleiro a cada 10 m]
const RELEVOS={V23:[-190,-189,-188,-186,-185,-184,-182,-181,-179,-178,-176,-175,-173,-171,-170,-168,-166,-165,-163,-161,-160,-158,-157,-156,-154,-153,-152,-151,-150,-149,-148,-147,-147,-146,-146,-146,-145,-145,-145,-146,-146,-146,-147,-147,-148,-148,-149,-150,-151,-152,-153,-154,-155,-156,-157,-158,-159,-160,-161,-163,-164,-165,-166,-167,-167,-168,-169,-170,-171,-171,-172,-172,-173,-173,-174,-174,-175,-175,-175,-175,-176,-176,-176,-176,-177,-177,-177,-177,-177,-178,-178,-178,-179,-179,-180,-180,-181,-182,-182,-183,-184,-185,-187,-188,-189,-191,-193,-195,-197,-199,-201,-203,-206,-208,-211,-214,-217,-220,-223,-226,-229,-233,-236,-239,-243,-246,-249,-253,-256,-259,-262,-266,-269,-272,-274,-277,-280,-283,-285,-287,-290,-292,-294,-296,-297,-299,-300,-302,-303,-304,-305,-306,-307,-308,-309,-309,-310,-311,-311,-311,-312,-312,-312,-313,-313,-313,-313,-313,-313,-313,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-313,-313,-313,-313,-313,-313,-313,-312,-312,-312,-311,-311,-310,-310,-309,-309,-308,-307,-306,-305,-304,-303,-302,-301,-299,-298,-296,-295,-293,-291,-289,-287,-285,-283,-280,-278,-275,-273,-270,-268,-265,-263,-260,-257,-255,-252,-249,-247,-244,-241,-239,-236,-234,-232,-229,-227,-225,-223,-221,-219,-217,-215,-214,-212,-211,-209,-208,-207,-206,-205,-204,-203,-202,-201,-201,-200,-200,-199,-199,-199,-199,-199,-199,-198,-198,-199,-199,-199,-199,-199,-199,-200,-200,-200,-200,-201,-201,-201,-201,-202,-202,-202,-202,-203,-203,-203,-204,-204,-204,-204,-205,-205,-205,-205,-206,-206,-206,-206,-207,-207,-207,-208,-208,-209,-209,-209,-210,-210,-211,-211,-212,-213,-213,-214,-214,-215,-216,-216,-217,-218,-218,-219,-220,-220,-221,-221,-222,-222,-223,-224,-224,-224,-225,-225,-226,-226,-227,-227,-227,-228,-228,-229,-229,-229,-230,-230,-231,-231,-232,-232,-233,-234,-234,-235,-236,-236,-237,-238,-239,-240,-241,-241,-242,-243,-244,-245,-246,-247,-248,-248,-249,-250,-251,-252,-252,-253,-254,-254,-255,-255,-256,-256,-257,-257,-257,-258,-258,-258,-258,-258,-258,-259,-259,-259,-259,-259,-259,-259,-259,-259,-259,-259,-258,-258,-258,-258,-258,-258,-258,-258,-257,-257,-257,-257,-257,-257,-256,-256,-256,-256,-255,-255,-255,-255,-254,-254,-254,-254,-254,-253,-253,-253,-253,-253,-252,-252,-252,-252,-252,-252,-252,-252,-252,-252,-252,-252,-252,-252,-253,-253,-253,-253,-253,-253,-253,-253,-253,-253,-253,-253,-252,-252,-252,-251,-251,-250,-250,-249,-248,-247,-246,-245,-244,-242,-241,-239,-238,-236,-234,-232,-230,-227,-225,-223,-220,-217,-214,-211,-208,-205,-202,-199,-195,-192,-188,-184,-181,-177,-173,-169,-165,-161,-157,-153,-149,-145,-141,-137,-133,-129,-125,-121,-117,-114,-110,-106,-103,-99,-96,-92,-89,-86,-83,-80,-77,-74,-71,-69,-66,-64,-62,-60,-58,-56,-54,-52,-50,-49,-47,-46,-45,-44,-43,-42,-41,-40,-39,-38,-37,-37,-36,-36,-35,-34,-34,-33,-33,-32,-32,-31,-31,-30,-29,-29,-28,-27,-26,-25,-25,-24,-23,-22,-20,-19,-18,-17,-16,-14,-13,-12,-10,-9,-7,-6,-4,-3,-1,0,2,3,5,6,7,9,10,11,12,13,15,15,16,17,18,19,19,20,20,21,21,21,21,21,21,21,21,21,20,20,20,19,19,18,17,17,16,16,15,14,14,13,13,12,11,11,10,10,10,9,9,9,9,8,8,8,8,9,9,9,10,10,11,11,12,13,14,15,16,17,18,19,21,22,23,25,27,28,30,32,34,35,37,39,41,43,46,48,50,52,54,56,59,61,63,65,68,70,72,74,76,78,80,82,84,86,88,89,91,93,94,96,97,98,99,100,101,102,103,104,104,105,105,105,106,106,106,105,105,105,104,104,103,103,102,101,101,100,99,98,97,96,95,94,93,92,90,89,88,87,86,85,84,83,82,81,80,79,78,77,76,75,74,73,73,72,71,70,69,68,68,67,66,65,65,64,63,63,62,62,61,61,60,60,59,59,58,58,58,58,57,57,57,57,57,57,57,57,57,58,58,58,58,59,59,59,60,60,60,61,61,62,62,62,63,63,64,64,64,65,65,65,66,66,66,67,67,67,67,68,68,68,68,69,69,69,69,70,70,71,71,71,72,73,73,74,75,75,76,77,78,79,80,81,82,83,84,85,86,88,89,90,91,93,94,95,96,97,98,99,100,101,102,103,104,105,105,106,106,106,107,107,107,106,106,106,105,104,104,103,102,100,99,97,96,94,92,90,88,86,84,82,80,77,75,72,70,67,65,62,60,57,54,52,49,47,44,42,40,37,35,33,31,28,26,24,22,20,19,17,15,13,12,10,9,7,6,4,3,2,1,0,-2,-3,-4,-5,-6,-6,-7,-8,-9,-9,-10,-11,-11,-12,-12,-12,-13,-13,-13,-14,-14,-14,-14,-14,-14,-14,-14,-14,-14,-14,-14,-14,-14,-13,-13,-13,-13,-13,-13,-13,-13,-13,-13,-12,-12,-12,-12,-12,-12,-12,-12,-12,-12,-12,-12,-12,-12,-12,-12,-13,-13,-13,-13,-13,-13,-13,-13,-13,-13,-13,-13,-13,-13,-13,-13,-12,-12,-12,-12,-12,-12,-12,-12,-12,-12,-12,-12,-12,-12,-11,-11,-11,-11,-11,-11,-11,-10,-10,-10,-10,-10,-10,-9,-9,-9,-9,-9,-9,-9,-9,-9,-9,-9,-9,-9,-9,-9,-9,-9,-9,-9,-10,-10,-10,-10,-11,-11,-11,-12,-12,-13,-13,-13,-14,-14,-15,-15,-16,-16,-16,-17,-17,-18,-18,-18,-19,-19,-19,-20,-20,-20,-21,-21,-22,-22,-22,-23,-23,-23,-24,-24,-24,-24,-25,-25,-25,-26,-26,-26,-27,-27,-27,-27,-27,-28,-28,-28,-28,-28,-28,-28,-28,-28,-27,-27,-27,-27,-27,-26,-26,-25,-25,-24,-24,-23,-23,-22,-21,-20,-20,-19,-18,-17,-16,-15,-14,-13,-12,-11,-10,-9,-8,-7,-6,-5,-4,-3,-1,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,16,17,18,18,19,20,20,21,21,21,22,22,22,22,23,23,23,23,23,23,22,22,22,21,21,21,20,19,19,18,17,17,16,15,14,13,12,10,9,8,6,5,4,2,0,-1,-3,-5,-6,-8,-10,-12,-14,-15,-17,-19,-21,-23,-25,-27,-28,-30,-32,-34,-36,-38,-39,-41,-43,-45,-46,-48,-50,-51,-53,-54,-56,-57,-59,-60,-62,-63,-65,-66,-67,-69,-70,-71,-72,-73,-74,-75,-76,-77,-78,-78,-79,-80,-80,-81,-81,-82,-82,-82,-82,-82,-83,-83,-83,-83,-83,-83,-82,-82,-82,-82,-82,-82,-82,-82,-82,-82,-82,-82,-82,-82,-82,-82,-83,-83,-83,-84,-84,-84,-85,-85,-86,-86,-87,-88,-88,-89,-89,-90,-91,-91,-92,-92,-93,-93,-94,-94,-94,-95,-95,-95,-95,-95,-95,-95,-95,-95,-94,-94,-93,-93,-92,-91,-90,-90,-89,-88,-87,-86,-84,-83,-82,-81,-80,-79,-78,-77,-76,-75,-74,-73,-72,-71,-70,-70,-69,-69,-69,-68,-68,-68,-68,-68,-68,-69,-69,-69,-70,-70,-71,-71,-72,-72,-73,-73,-74,-75,-75,-76,-76,-77,-77,-77,-78,-78,-79,-79,-79,-79,-80,-80,-80,-80,-81,-81,-81,-82,-82,-82,-83,-84,-84,-85,-86,-87,-88,-89,-90,-91,-93,-94,-95,-97,-99,-100,-102,-104,-106,-108,-110,-111,-113,-115,-117,-118,-120,-122,-123,-124,-126,-127,-128,-129,-129,-130,-130,-131,-131,-131,-130,-130,-129,-129,-128,-127,-126,-125,-123,-122,-120,-118,-117,-115,-113,-111,-109,-106,-104,-102,-100,-98,-95,-93,-91,-89,-87,-85,-83,-81,-79,-77,-76,-74,-73,-71,-70,-69,-68,-67,-66,-65,-65,-64,-64,-64,-64,-64,-64,-64,-64,-65,-65,-66,-67,-67,-68,-69,-70,-71,-72,-73,-75,-76,-77,-78,-80,-81,-82,-84,-85,-87,-88,-89,-91,-92,-94,-95,-96,-98,-99,-100,-102,-103,-104,-106,-107,-108,-109,-111,-112,-113,-114,-115,-116,-117,-118,-119,-120,-121,-122,-122,-123,-124,-124,-125,-125,-125,-126,-126,-126,-126,-126,-126,-126,-126,-126,-125,-125,-125,-125,-124,-124,-124,-123,-123,-123,-123,-123,-122,-122,-122,-122,-123,-123,-123,-123,-124,-124,-125,-126,-126,-127,-128,-129,-130,-131,-132,-133,-134,-135,-136,-138,-139,-140,-141,-142,-143,-145,-146,-147,-148,-149,-150,-151,-152,-153,-154,-155,-156,-157,-158,-159,-160,-161,-162,-163,-164,-166,-167,-168,-169,-170,-172,-173,-174,-175,-177,-178,-179,-180,-182,-183,-184,-185,-187,-188,-189,-190,-191,-191,-192,-193,-194,-194,-195,-195,-196,-196,-196,-196,-196,-196,-196,-196,-195,-195,-194,-194,-193,-192,-191,-190],V22:[-245,-247,-248,-250,-251,-252,-253,-254,-254,-255,-255,-256,-256,-257,-257,-257,-257,-258,-258,-258,-258,-258,-258,-259,-259,-259,-259,-259,-259,-259,-259,-259,-259,-259,-259,-259,-259,-260,-260,-260,-260,-260,-260,-260,-259,-259,-259,-259,-259,-259,-258,-258,-258,-257,-256,-255,-254,-253,-251,-249,-247,-244,-242,-239,-235,-232,-228,-224,-220,-216,-212,-207,-203,-199,-194,-190,-186,-183,-179,-176,-173,-171,-169,-167,-165,-164,-164,-164,-164,-165,-166,-167,-169,-171,-174,-176,-179,-182,-185,-188,-191,-194,-197,-200,-202,-205,-208,-210,-212,-214,-216,-218,-219,-220,-221,-222,-223,-223,-224,-224,-224,-224,-224,-224,-224,-224,-223,-223,-223,-222,-222,-221,-221,-221,-221,-220,-220,-220,-220,-220,-219,-219,-219,-219,-218,-218,-218,-217,-216,-215,-214,-213,-212,-211,-209,-207,-205,-203,-201,-198,-196,-193,-190,-187,-183,-180,-177,-173,-169,-166,-162,-158,-154,-150,-146,-142,-139,-135,-131,-127,-124,-120,-117,-113,-110,-107,-104,-101,-99,-96,-94,-92,-90,-88,-86,-84,-83,-82,-81,-80,-79,-78,-78,-77,-77,-77,-77,-76,-76,-76,-76,-76,-75,-75,-75,-74,-74,-73,-72,-71,-71,-70,-69,-68,-67,-65,-64,-63,-62,-61,-60,-59,-58,-58,-57,-57,-56,-56,-56,-56,-57,-57,-58,-59,-60,-61,-63,-64,-66,-68,-70,-72,-74,-76,-78,-80,-81,-83,-85,-87,-89,-90,-92,-93,-94,-95,-96,-97,-98,-99,-100,-100,-101,-101,-101,-101,-101,-101,-101,-101,-101,-100,-100,-100,-99,-99,-98,-98,-97,-97,-97,-96,-96,-96,-96,-97,-97,-98,-98,-99,-100,-101,-102,-103,-105,-106,-108,-110,-111,-113,-115,-117,-119,-121,-123,-125,-127,-129,-131,-133,-136,-138,-140,-142,-145,-147,-150,-152,-155,-157,-160,-163,-166,-169,-172,-175,-178,-181,-184,-187,-190,-193,-196,-199,-201,-204,-207,-209,-211,-214,-216,-218,-220,-222,-223,-225,-227,-228,-229,-231,-232,-233,-234,-235,-236,-236,-237,-238,-238,-239,-239,-240,-240,-241,-241,-241,-241,-242,-242,-242,-242,-242,-243,-243,-243,-243,-243,-243,-243,-244,-244,-244,-244,-244,-245,-245,-246,-246,-247,-247,-248,-249,-249,-250,-251,-252,-252,-253,-254,-254,-255,-256,-256,-257,-257,-258,-258,-258,-259,-259,-259,-259,-259,-259,-259,-259,-259,-259,-259,-259,-259,-259,-259,-259,-259,-259,-258,-258,-258,-258,-258,-258,-258,-258,-258,-257,-257,-257,-257,-257,-257,-256,-256,-255,-255,-255,-254,-253,-253,-252,-251,-250,-249,-247,-246,-245,-243,-242,-240,-238,-237,-235,-233,-231,-229,-227,-225,-223,-221,-219,-216,-214,-212,-209,-207,-204,-202,-199,-197,-194,-192,-189,-187,-184,-182,-180,-178,-176,-174,-173,-171,-170,-170,-169,-169,-169,-169,-170,-171,-172,-173,-175,-176,-178,-180,-182,-184,-187,-189,-191,-194,-196,-198,-201,-203,-205,-208,-210,-212,-215,-217,-219,-222,-224,-227,-229,-231,-234,-236,-238,-240,-242,-244],V21:[-86,-86,-86,-86,-86,-86,-86,-86,-86,-85,-85,-85,-85,-84,-84,-83,-82,-81,-80,-79,-78,-77,-75,-74,-72,-71,-69,-68,-66,-65,-64,-62,-61,-60,-59,-58,-58,-57,-57,-57,-57,-57,-58,-59,-60,-61,-62,-64,-65,-67,-69,-71,-73,-76,-78,-80,-82,-85,-87,-89,-90,-92,-94,-95,-96,-97,-98,-99,-99,-100,-100,-100,-100,-100,-101,-100,-100,-100,-100,-100,-100,-99,-99,-98,-98,-97,-96,-96,-95,-94,-93,-92,-91,-89,-88,-87,-86,-85,-84,-83,-82,-82,-81,-81,-80,-80,-80,-80,-80,-81,-81,-81,-82,-82,-83,-83,-84,-84,-84,-85,-85,-85,-85,-85,-85,-85,-85,-85,-85,-85,-85,-84,-84,-84,-84,-83,-83,-83,-82,-81,-81,-80,-79,-77,-76,-74,-71,-69,-66,-62,-59,-55,-50,-46,-41,-37,-32,-27,-23,-19,-16,-12,-10,-7,-5,-3,-2,-1,-1,-1,-1,-1,-2,-3,-5,-7,-9,-11,-13,-16,-19,-22,-25,-28,-31,-34,-37,-40,-43,-46,-48,-50,-52,-53,-54,-55,-55,-55,-55,-55,-54,-54,-53,-52,-52,-51,-51,-51,-51,-52,-53,-54,-55,-57,-59,-62,-64,-66,-69,-71,-73,-76,-77,-79,-80,-82,-83,-83,-84,-85,-85,-85,-85,-86,-86,-86,-86,-86,-86,-86,-86,-86,-86,-86,-86,-86,-86,-86],V19:[258,259,260,261,262,263,264,265,266,267,268,269,270,271,272,274,275,276,277,279,280,281,283,284,285,287,288,290,292,293,295,296,298,300,302,303,305,307,309,311,313,315,318,320,322,325,327,330,332,335,338,341,344,348,351,355,358,362,366,370,374,378,383,387,392,396,401,406,411,416,421,426,431,436,440,445,450,455,460,464,469,473,477,481,484,488,491,494,496,499,501,502,504,505,506,507,507,507,507,507,507,506,506,505,504,503,502,501,500,499,498,497,496,495,495,494,493,493,493,492,492,492,492,493,493,493,494,495,496,497,498,499,500,502,503,505,507,508,510,512,513,515,517,518,520,521,523,524,525,526,527,527,528,528,528,528,528,527,527,526,525,524,522,521,519,517,516,514,512,510,507,505,503,500,498,495,493,490,487,484,482,479,475,472,469,466,462,459,455,451,447,443,439,435,431,427,422,418,414,409,405,400,396,391,387,383,378,374,370,365,361,357,353,349,345,342,338,334,331,328,324,321,318,316,313,310,308,306,304,302,300,299,298,297,296,295,295,295,295,295,296,297,298,299,300,302,303,305,307,309,311,314,316,318,321,323,325,328,330,332,334,336,338,340,341,343,344,345,347,348,348,349,350,351,351,351,352,352,352,352,352,352,353,353,352,352,352,352,352,352,352,352,352,352,352,352,352,353,353,353,353,354,354,354,355,356,356,357,358,359,360,361,362,363,364,365,366,367,368,369,370,371,372,373,373,374,374,375,375,375,375,375,375,374,374,373,373,372,372,371,371,370,369,369,368,368,367,367,366,366,366,365,365,365,365,364,364,364,364,364,364,363,363,363,362,362,361,360,359,358,357,356,355,353,352,350,349,347,345,344,342,340,339,337,335,334,332,331,330,328,327,326,325,324,323,322,321,319,318,317,316,314,313,312,310,308,306,305,303,301,298,296,294,292,289,287,284,282,279,277,274,272,269,267,264,262,259,257,254,252,249,247,244,242,239,236,234,231,229,226,223,220,218,215,212,210,207,204,202,199,197,195,193,191,189,187,186,185,184,183,182,182,181,181,181,182,182,183,183,184,185,186,187,188,189,190,191,192,193,194,195,195,196,197,197,198,198,198,198,198,198,198,197,197,196,196,195,195,194,193,192,191,190,189,187,186,185,184,182,181,179,178,177,175,174,173,171,170,169,167,166,165,164,163,162,162,161,160,160,159,158,158,158,157,157,157,157,157,156,156,156,156,156,156,156,156,157,157,157,157,157,158,158,158,159,159,160,161,161,162,163,164,166,167,169,170,172,174,176,178,181,184,186,189,193,196,199,203,207,211,215,219,223,228,232,236,241,246,250,255,259,264,268,272,276,281,284,288,292,295,298,301,304,307,309,311,313,315,316,318,319,320,321,322,322,323,323,324,324,325,325,326,326,327,328,328,329,330,331,332,333,334,335,336,337,339,340,341,343,344,345,346,347,348,349,350,351,351,352,352,352,352,352,351,350,350,349,348,346,345,343,342,340,338,336,334,332,330,328,326,323,321,319,316,314,311,309,307,304,302,300,297,295,293,291,289,287,285,283,281,280,278,276,275,273,272,271,269,268,267,266,265,264,263,262,261,260,259,258,257,256,255,255,254,253,252,252,251,250,250,249,248,248,247,247,246,246,245,245,244,244,243,243,243,242,242,241,241,240,240,239,239,238,238,237,237,236,235,235,234,233,233,232,231,230,229,228,227,226,224,223,222,221,219,218,216,215,213,211,209,207,205,203,200,198,195,192,189,186,183,180,176,173,169,165,161,157,152,148,144,139,135,130,126,121,117,112,108,104,100,95,91,87,84,80,76,73,69,66,63,59,56,53,51,48,45,43,40,38,36,34,32,30,28,27,26,24,23,22,21,20,19,19,18,18,17,17,17,17,16,16,16,16,16,16,17,17,17,17,17,18,18,18,18,19,19,20,20,21,21,22,22,23,24,24,25,26,27,28,29,30,31,32,33,35,36,38,39,41,43,45,47,49,52,54,57,60,63,66,69,73,76,80,84,88,92,96,100,104,108,112,116,120,124,128,131,135,139,142,145,148,152,155,158,161,164,167,170,173,176,179,182,185,188,192,195,198,201,205,208,211,214,217,219,222,224,227,229,231,233,235,236,238,240,241,242,244,245,246,247,248,249,250,251,252,253,255,256,257],V18:[-42,-43,-44,-46,-48,-49,-51,-53,-55,-57,-59,-61,-63,-65,-67,-69,-70,-72,-74,-76,-77,-79,-80,-82,-83,-84,-86,-87,-88,-89,-90,-91,-93,-94,-95,-96,-97,-98,-99,-100,-101,-103,-104,-105,-106,-107,-108,-109,-111,-112,-113,-114,-115,-115,-116,-117,-118,-118,-119,-119,-119,-120,-120,-120,-120,-120,-120,-120,-119,-119,-118,-118,-117,-117,-116,-116,-115,-114,-113,-113,-112,-111,-110,-110,-109,-108,-107,-107,-106,-106,-105,-105,-104,-104,-103,-103,-103,-103,-102,-102,-102,-102,-102,-102,-102,-102,-101,-101,-101,-101,-101,-100,-100,-100,-99,-99,-98,-98,-97,-96,-96,-95,-94,-93,-92,-91,-90,-89,-87,-86,-84,-83,-81,-80,-78,-76,-74,-72,-70,-68,-66,-64,-62,-60,-57,-55,-52,-50,-47,-45,-42,-40,-37,-35,-32,-30,-27,-25,-23,-20,-18,-16,-14,-12,-11,-9,-8,-6,-5,-4,-4,-3,-2,-2,-2,-2,-2,-2,-3,-3,-4,-5,-6,-7,-8,-9,-10,-11,-13,-14,-16,-17,-19,-20,-22,-23,-25,-27,-28,-30,-32,-34,-35,-37,-39,-41,-43,-44,-46,-48,-50,-52,-54,-56,-58,-60,-63,-65,-67,-69,-72,-74,-77,-79,-82,-85,-87,-90,-93,-96,-99,-102,-105,-108,-112,-115,-118,-121,-124,-127,-130,-133,-136,-138,-141,-143,-145,-147,-149,-151,-153,-154,-156,-157,-158,-159,-160,-160,-161,-161,-161,-162,-162,-162,-162,-161,-161,-161,-161,-160,-160,-159,-159,-158,-157,-156,-156,-155,-154,-153,-152,-151,-150,-149,-147,-146,-145,-144,-142,-141,-140,-138,-137,-136,-134,-133,-132,-131,-130,-129,-128,-127,-127,-126,-126,-126,-126,-126,-126,-126,-126,-127,-127,-128,-129,-130,-131,-132,-133,-134,-135,-136,-137,-139,-140,-141,-142,-144,-145,-146,-148,-149,-150,-152,-153,-155,-156,-158,-159,-161,-162,-164,-165,-167,-168,-169,-171,-172,-174,-175,-176,-178,-179,-180,-181,-182,-183,-184,-185,-186,-187,-187,-188,-189,-189,-190,-190,-190,-191,-191,-191,-191,-191,-191,-191,-191,-191,-191,-191,-191,-191,-191,-191,-191,-191,-190,-190,-190,-189,-189,-188,-188,-187,-186,-186,-185,-184,-183,-182,-180,-179,-178,-176,-175,-173,-172,-170,-168,-166,-164,-162,-160,-158,-156,-154,-151,-149,-147,-144,-142,-140,-137,-135,-132,-130,-127,-125,-122,-120,-117,-115,-112,-110,-108,-105,-103,-100,-98,-96,-93,-91,-89,-87,-84,-82,-80,-78,-76,-74,-72,-70,-68,-66,-64,-62,-60,-58,-56,-54,-53,-51,-49,-47,-45,-44,-42,-40,-38,-36,-34,-33,-31,-29,-27,-25,-23,-21,-19,-17,-15,-13,-11,-10,-8,-6,-4,-3,-1,1,2,4,5,6,7,8,9,10,11,12,12,13,13,13,13,14,14,14,14,13,13,13,13,12,12,12,11,10,10,9,9,8,7,6,5,4,3,2,1,0,-1,-3,-4,-5,-7,-8,-10,-12,-13,-15,-17,-19,-21,-23,-25,-27,-30,-32,-34,-37,-39,-42,-45,-47,-50,-53,-56,-59,-62,-65,-68,-71,-75,-78,-81,-84,-87,-90,-93,-96,-99,-102,-105,-108,-111,-113,-116,-118,-121,-123,-125,-128,-130,-132,-134,-135,-137,-139,-141,-142,-144,-145,-146,-147,-148,-149,-150,-151,-152,-152,-153,-153,-154,-154,-154,-154,-154,-154,-154,-154,-154,-154,-154,-153,-153,-153,-152,-152,-152,-151,-151,-151,-150,-150,-150,-150,-149,-149,-148,-148,-148,-147,-146,-146,-145,-144,-143,-142,-141,-140,-138,-137,-135,-133,-131,-129,-127,-125,-122,-120,-117,-114,-111,-108,-105,-102,-99,-96,-93,-89,-86,-83,-80,-76,-73,-70,-67,-64,-61,-58,-55,-52,-49,-46,-43,-41,-38,-35,-33,-30,-28,-25,-23,-21,-18,-16,-14,-12,-10,-8,-7,-5,-3,-2,-1,1,2,2,3,4,4,5,5,5,5,5,4,4,3,3,2,1,0,-2,-3,-4,-6,-8,-9,-11,-13,-15,-17,-19,-22,-24,-26,-28,-31,-33,-35,-38,-40,-42,-44,-46,-48,-50,-52,-54,-56,-57,-59,-60,-61,-62,-63,-64,-65,-66,-67,-68,-68,-69,-69,-70,-70,-71,-71,-72,-72,-72,-72,-73,-73,-73,-73,-73,-74,-74,-73,-73,-73,-73,-73,-72,-72,-71,-70,-70,-69,-68,-67,-66,-65,-64,-63,-62,-60,-59,-58,-57,-55,-54,-53,-52,-51,-50,-48,-48,-47,-46,-45,-45,-44,-44,-44,-44,-44,-44,-45,-45,-46,-47,-48,-50,-51,-53,-55,-57,-59,-61,-64,-66,-69,-72,-75,-78,-81,-84,-87,-91,-94,-97,-101,-104,-108,-111,-115,-118,-122,-125,-129,-132,-135,-139,-142,-145,-149,-152,-155,-158,-161,-165,-168,-171,-174,-177,-181,-184,-187,-190,-193,-196,-199,-202,-205,-208,-211,-213,-216,-219,-221,-224,-226,-228,-230,-233,-235,-237,-238,-240,-242,-243,-245,-246,-247,-249,-250,-251,-252,-252,-253,-254,-255,-255,-256,-256,-256,-256,-257,-257,-257,-256,-256,-256,-255,-254,-253,-252,-251,-250,-249,-247,-245,-243,-241,-239,-237,-235,-232,-230,-228,-225,-222,-220,-217,-215,-212,-210,-208,-206,-204,-202,-200,-198,-197,-196,-195,-194,-193,-193,-192,-192,-192,-192,-193,-193,-194,-195,-196,-197,-198,-199,-201,-202,-204,-206,-207,-209,-211,-213,-214,-216,-218,-220,-221,-223,-224,-225,-227,-228,-228,-229,-230,-230,-230,-230,-230,-229,-228,-227,-226,-224,-223,-220,-218,-216,-213,-210,-206,-203,-199,-195,-191,-187,-182,-178,-173,-169,-164,-159,-154,-149,-144,-139,-134,-129,-125,-120,-115,-111,-107,-102,-98,-94,-90,-87,-83,-80,-77,-74,-71,-68,-66,-63,-61,-59,-57,-55,-54,-52,-51,-49,-48,-47,-46,-45,-44,-43,-43,-42,-41,-41,-40,-39,-39,-38,-38,-37,-37,-36,-36,-36,-36,-35,-35,-35,-36,-36,-36,-37,-37,-38,-39,-40,-41],V14:[70,69,67,66,65,64,63,61,60,59,57,56,55,53,52,50,49,47,46,44,43,41,40,38,37,35,34,32,31,29,28,27,26,24,23,22,21,21,20,19,19,18,18,18,17,17,18,18,18,19,19,20,21,22,23,24,25,27,28,30,31,33,35,37,39,42,44,46,49,51,54,57,59,62,65,68,71,74,77,80,83,87,90,93,96,99,102,106,109,112,115,118,121,124,127,129,132,134,137,139,141,143,145,147,149,150,151,152,153,154,155,155,155,155,155,155,155,154,153,153,152,150,149,148,146,144,142,141,138,136,134,132,129,127,124,122,119,117,114,111,109,106,103,100,97,95,92,89,87,84,81,79,76,74,71,69,66,64,62,60,58,56,54,52,50,49,47,46,45,43,42,41,41,40,39,39,39,39,39,39,39,40,41,42,43,44,46,47,49,51,54,56,59,62,65,68,72,75,79,83,87,91,95,100,105,109,114,119,124,129,134,139,144,149,154,158,163,168,173,178,182,186,191,195,199,203,207,211,214,218,221,224,227,230,233,235,238,240,242,244,246,248,250,252,254,255,257,259,260,262,263,265,266,267,269,270,271,273,274,276,277,279,280,282,283,285,286,288,290,291,293,295,297,299,301,303,305,307,309,311,314,316,319,321,324,326,329,332,335,338,341,344,347,351,354,358,361,365,369,373,376,380,384,388,393,397,401,405,410,414,418,422,427,431,435,439,443,447,451,455,458,462,465,469,472,475,478,480,483,485,487,489,491,493,494,495,496,497,498,499,499,500,500,500,500,500,500,500,500,500,499,499,499,499,498,498,498,498,498,498,498,498,498,498,499,499,500,500,501,502,502,503,504,505,506,507,508,510,511,512,514,515,516,518,519,521,522,524,525,527,528,530,531,533,535,536,538,539,541,543,544,546,548,550,552,554,556,558,560,562,564,566,568,570,573,575,577,579,581,583,585,587,589,591,593,594,596,597,598,599,600,601,601,601,601,601,601,600,599,598,597,596,594,592,590,588,585,583,580,577,574,571,568,564,561,557,553,549,545,542,538,534,530,525,521,517,513,509,505,501,497,493,489,484,480,476,472,468,464,460,456,452,448,444,440,436,431,427,423,419,415,410,406,402,397,393,389,384,380,375,371,366,362,358,353,349,344,340,336,332,327,323,319,315,311,307,303,299,295,291,288,284,281,277,274,270,267,264,261,258,255,252,249,246,243,242,243,244,244,233,228,225,223,221,218,216,214,212,210,208,206,204,202,200,198,196,194,192,190,188,186,184,182,180,178,176,174,172,171,172,174,175,170,160,158,156,153,151,149,147,144,142,140,138,135,133,131,129,126,124,122,120,118,115,113,111,109,107,105,103,101,100,98,96,94,93,91,93,95,96,93,83,81,80,78,77,75,74,72,71,69,68,66,65,64,62,61,59,58,56,55,54,52,51,49,48,47,45,44,43,41,40,39,38,36,35,34,33,32,31,30,29,28,28,27,26,26,25,24,24,23,23,23,22,22,22,22,22,22,22,22,23,23,24,24,25,25,26,27,28,29,30,32,33,34,36,38,40,42,44,46,48,50,53,55,58,61,64,67,70,73,76,79,82,86,89,92,96,99,102,106,109,112,116,119,122,125,128,131,134,136,139,141,143,145,147,149,151,152,153,154,155,156,156,157,157,157,156,156,155,155,154,153,151,150,149,147,145,144,142,142,143,145,145,134,129,127,125,123,121,119,117,115,112,111,109,107,105,103,101,100,98,97,95,94,92,91,90,89,87,86,85,84,83,82,81,80,79,78,77,76,75,74,73,72,71],10:[156,157,158,159,161,164,167,169,172,176,179,182,186,190,193,197,201,204,206,207,207,206,204,201,197,194,190,187,183,179,174,169,163,157,150,143,136,130,123,117,112,108,104,102,101,102,103,105,107,110,113,116,119,123,127,131,135,138,140,142,143,142,140,137,132,127,121,115,109,103,98,92,87,82,77,72,68,63,59,55,51,47,44,40,36,32,29,26,23,20,17,15,12,10,7,5,2,-2,-5,-9,-13,-18,-22,-26,-31,-35,-39,-43,-47,-50,-53,-56,-59,-62,-65,-69,-72,-75,-78,-81,-84,-86,-88,-89,-90,-90,-90,-89,-88,-87,-85,-83,-81,-78,-75,-72,-69,-65,-62,-57,-53,-48,-43,-37,-32,-26,-21,-17,-14,-12,-11,-10,-10,-11,-11,-12,-13,-14,-15,-15,-16,-16,-16,-15,-15,-14,-12,-10,-8,-6,-3,0,2,4,5,7,8,8,9,10,11,12,13,15,18,21,26,30,36,42,49,56,64,72,80,88,96,104,110,115,119,122,123,123,122,121,120,119,119,120,122,125,130,135,142,149,157,165,173,181,189,197,203,208,212,213,212,208,204,198,192,185,180,175,171,168,166,165,165,165,165,166,166,165,165,163,162,160,159,157,156,155,154,153,152,152,152,152,153,154,155,156,156,156,156,156],12:[-239,-239,-238,-238,-237,-235,-234,-233,-231,-229,-228,-226,-224,-222,-220,-218,-216,-215,-214,-212,-212,-211,-211,-211,-212,-213,-214,-216,-218,-220,-223,-226,-229,-232,-236,-240,-243,-247,-251,-255,-259,-262,-266,-269,-272,-275,-278,-280,-283,-285,-286,-288,-289,-291,-292,-292,-293,-294,-294,-294,-295,-295,-295,-295,-295,-295,-295,-295,-295,-295,-294,-294,-293,-293,-292,-291,-289,-288,-286,-285,-283,-281,-279,-276,-274,-272,-270,-267,-265,-263,-260,-258,-256,-253,-251,-249,-247,-245,-243,-240,-239,-237,-235,-233,-231,-230,-228,-227,-225,-224,-223,-222,-220,-219,-218,-217,-216,-214,-213,-211,-210,-208,-206,-204,-202,-200,-198,-196,-194,-192,-190,-189,-187,-186,-185,-184,-183,-182,-182,-181,-181,-181,-181,-181,-181,-181,-181,-181,-181,-181,-181,-181,-181,-180,-180,-180,-179,-179,-179,-179,-179,-179,-179,-179,-179,-180,-181,-181,-182,-183,-185,-186,-187,-189,-191,-192,-194,-196,-198,-200,-202,-203,-205,-207,-209,-211,-212,-214,-216,-217,-218,-220,-221,-222,-223,-223,-224,-224,-225,-225,-225,-225,-224,-224,-223,-222,-221,-220,-219,-217,-215,-213,-211,-209,-206,-203,-199,-196,-192,-188,-183,-178,-172,-166,-160,-153,-146,-138,-130,-121,-112,-102,-92,-82,-71,-59,-47,-35,-23,-11,2,14,27,39,51,63,74,85,95,105,115,124,132,139,146,153,158,163,168,172,176,179,182,185,187,189,191,193,195,197,198,200,202,203,205,207,208,210,212,213,215,217,219,221,223,225,228,230,232,234,236,238,240,242,243,244,245,246,247,247,247,247,247,247,247,248,248,249,250,252,254,257,260,264,268,273,278,284,289,295,302,308,314,320,326,332,337,342,347,351,355,358,360,362,363,364,364,363,362,360,357,354,351,347,342,337,331,325,318,311,304,296,288,280,271,262,254,245,235,226,217,208,199,190,181,173,164,156,148,140,133,126,119,113,107,101,96,91,87,83,80,78,76,74,73,73,72,73,73,74,75,77,78,79,81,82,83,84,85,85,85,85,84,83,81,79,77,74,71,68,64,60,55,51,46,41,37,31,26,21,16,11,6,1,-4,-9,-14,-19,-23,-28,-32,-36,-40,-44,-48,-51,-55,-58,-61,-64,-67,-70,-72,-75,-77,-80,-82,-85,-87,-90,-93,-96,-98,-101,-104,-107,-110,-113,-116,-119,-123,-126,-129,-132,-135,-138,-141,-145,-148,-151,-154,-158,-161,-164,-168,-171,-174,-177,-180,-184,-187,-189,-192,-195,-197,-200,-202,-204,-206,-208,-209,-211,-212,-213,-214,-216,-217,-218,-219,-220,-221,-222,-223,-224,-226,-227,-228,-230,-231,-233,-234,-236,-237,-238,-239,-240,-241,-241,-242,-242,-242,-241,-241,-240,-239,-238,-237,-236,-235,-234,-234,-233,-232,-232,-231,-231,-231,-231,-232,-232,-233,-234,-234,-235,-236,-237,-237,-238,-239,-239,-239,-240,-240,-239],11:[-6,-8,-11,-15,-18,-23,-27,-31,-35,-39,-43,-47,-51,-55,-59,-64,-68,-73,-79,-84,-89,-94,-99,-103,-107,-110,-113,-115,-117,-119,-119,-120,-120,-120,-120,-120,-120,-120,-120,-121,-123,-125,-128,-132,-136,-140,-145,-149,-154,-159,-163,-168,-173,-178,-183,-189,-194,-200,-205,-211,-216,-220,-224,-228,-230,-233,-235,-236,-237,-237,-237,-237,-236,-234,-233,-232,-231,-230,-230,-229,-229,-229,-229,-229,-229,-229,-229,-229,-229,-229,-230,-230,-231,-233,-235,-237,-239,-242,-245,-248,-250,-252,-254,-256,-257,-258,-258,-258,-258,-258,-258,-258,-258,-257,-257,-256,-255,-255,-254,-253,-252,-251,-250,-250,-249,-248,-248,-247,-246,-246,-245,-244,-244,-243,-242,-242,-241,-240,-239,-238,-236,-235,-233,-232,-229,-226,-223,-220,-217,-214,-211,-208,-205,-203,-201,-199,-198,-197,-197,-198,-199,-201,-203,-206,-209,-212,-215,-217,-219,-221,-223,-224,-224,-225,-224,-224,-223,-221,-219,-217,-215,-213,-211,-209,-207,-205,-203,-202,-201,-200,-200,-199,-199,-199,-198,-198,-198,-197,-197,-196,-195,-194,-194,-194,-194,-194,-196,-198,-201,-206,-211,-218,-225,-231,-238,-244,-249,-254,-258,-262,-265,-268,-271,-275,-278,-280,-282,-283,-283,-283,-281,-279,-277,-275,-272,-270,-269,-267,-266,-265,-264,-263,-262,-261,-260,-259,-259,-258,-258,-258,-257,-257,-257,-257,-258,-258,-258,-259,-259,-260,-260,-261,-261,-262,-262,-262,-262,-262,-261,-260,-259,-257,-256,-254,-253,-252,-251,-251,-250,-250,-250,-249,-247,-246,-244,-242,-239,-237,-234,-231,-228,-226,-223,-220,-217,-214,-211,-209,-207,-206,-205,-205,-205,-205,-205,-206,-206,-207,-207,-207,-207,-207,-207,-206,-206,-205,-205,-205,-205,-205,-205,-205,-205,-206,-206,-207,-208,-210,-212,-214,-216,-219,-222,-225,-229,-232,-235,-237,-240,-241,-243,-245,-246,-247,-248,-249,-250,-251,-251,-252,-252,-252,-251,-250,-249,-247,-245,-243,-240,-237,-233,-228,-223,-218,-213,-207,-201,-194,-188,-181,-175,-169,-163,-158,-152,-147,-143,-139,-135,-132,-128,-124,-120,-116,-113,-109,-105,-102,-99,-97,-95,-94,-93,-93,-93,-94,-95,-96,-97,-98,-99,-100,-101,-101,-101,-101,-101,-100,-100,-99,-99,-99,-99,-98,-98,-98,-97,-96,-96,-95,-93,-92,-90,-89,-87,-85,-83,-81,-79,-77,-74,-72,-70,-67,-65,-62,-60,-58,-56,-54,-52,-50,-49,-47,-46,-46,-45,-44,-43,-42,-41,-39,-37,-35,-32,-31,-31,-30,-29,-28,-27,-26,-24,-23,-21,-20,-18,-16,-15,-13,-12,-10,-9,-8,-7,-7,-6],9:[45,45,46,47,47,48,49,51,52,54,55,57,60,62,64,67,69,72,75,78,81,83,86,89,91,93,95,96,96,96,95,93,90,86,82,77,71,65,59,53,46,40,34,28,23,18,14,10,6,3,0,-2,-4,-6,-7,-8,-9,-9,-10,-10,-10,-10,-10,-10,-10,-10,-10,-11,-11,-12,-14,-15,-18,-20,-23,-26,-30,-33,-37,-41,-45,-49,-53,-57,-61,-66,-70,-75,-80,-84,-89,-93,-97,-101,-105,-108,-110,-112,-114,-116,-117,-118,-119,-119,-120,-121,-121,-123,-124,-126,-128,-130,-133,-136,-139,-142,-145,-149,-152,-155,-157,-159,-160,-161,-161,-161,-160,-159,-157,-156,-154,-152,-150,-148,-146,-145,-144,-143,-142,-141,-141,-141,-140,-141,-141,-141,-141,-141,-141,-142,-142,-142,-143,-143,-144,-145,-147,-148,-150,-152,-154,-156,-158,-159,-161,-162,-163,-164,-164,-164,-164,-164,-163,-162,-161,-160,-159,-158,-157,-157,-156,-157,-158,-159,-161,-163,-165,-167,-169,-171,-173,-174,-176,-177,-178,-180,-181,-183,-186,-189,-192,-196,-200,-205,-210,-216,-222,-228,-233,-238,-243,-247,-250,-253,-255,-257,-258,-258,-258,-257,-257,-256,-255,-254,-253,-252,-251,-250,-249,-248,-247,-246,-244,-243,-241,-238,-236,-234,-231,-229,-226,-224,-221,-219,-217,-214,-212,-211,-209,-208,-208,-208,-208,-208,-209,-210,-212,-213,-215,-217,-219,-222,-224,-226,-229,-232,-234,-237,-240,-242,-244,-246,-247,-249,-250,-250,-251,-251,-250,-250,-249,-248,-247,-245,-243,-241,-239,-236,-233,-230,-227,-224,-220,-217,-215,-212,-210,-209,-207,-207,-207,-207,-207,-207,-208,-213,-224,-239,-253,-266,-277,-287,-295,-302,-307,-312,-313,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-313,-312,-308,-300,-291,-278,-267,-258,-248,-234,-220,-206,-194,-191,-190,-190,-189,-189,-188,-188,-188,-188,-189,-190,-191,-192,-193,-195,-196,-198,-199,-200,-201,-202,-202,-202,-203,-203,-204,-205,-206,-208,-211,-215,-219,-223,-228,-233,-239,-243,-247,-251,-253,-254,-254,-253,-250,-245,-239,-233,-226,-219,-211,-204,-198,-192,-189,-186,-184,-183,-184,-185,-188,-192,-196,-201,-206,-210,-215,-220,-224,-228,-231,-233,-235,-236,-236,-234,-232,-229,-226,-222,-218,-214,-210,-206,-203,-200,-198,-196,-194,-193,-192,-192,-192,-192,-192,-193,-193,-194,-194,-195,-199,-211,-228,-243,-255,-266,-277,-289,-297,-304,-309,-313,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-313,-311,-307,-302,-295,-287,-278,-268,-257,-244,-230,-218,-212,-211,-211,-211,-211,-211,-211,-212,-213,-214,-216,-217,-219,-220,-221,-222,-222,-222,-222,-220,-218,-216,-213,-209,-206,-202,-198,-194,-190,-186,-182,-179,-175,-172,-169,-166,-163,-161,-158,-156,-153,-151,-149,-147,-145,-143,-141,-139,-137,-135,-132,-130,-127,-124,-121,-118,-114,-111,-107,-103,-98,-94,-89,-84,-79,-74,-69,-64,-60,-56,-51,-47,-44,-40,-37,-34,-31,-28,-25,-23,-20,-17,-14,-10,-7,-4,0,4,8,12,16,20,25,29,33,38,42,46,50,54,58,62,66,69,73,76,78,80,82,84,84,84,83,82,81,79,76,72,69,65,61,57,53,49,44,40,37,33,29,26,23,20,17,14,11,8,5,2,-1,-5,-8,-11,-15,-19,-23,-27,-30,-34,-38,-42,-46,-49,-53,-56,-59,-62,-65,-68,-71,-74,-76,-78,-80,-83,-85,-86,-87,-88,-88,-88,-88,-88,-87,-86,-85,-84,-83,-81,-79,-77,-76,-74,-72,-70,-68,-66,-64,-62,-60,-58,-56,-53,-51,-49,-46,-44,-41,-39,-37,-35,-32,-30,-28,-26,-24,-23,-21,-19,-17,-16,-14,-13,-11,-10,-9,-8,-6,-5,-4,-3,-2,0,2,4,6,9,12,15,19,22,25,28,31,33,35,36,38,38,39,39,39,39,38,38,38,38,38,38,38,39,39,40,41,41,42,42,43,43,44,44,44,45,45],8:[-13,-13,-12,-10,-9,-8,-7,-6,-4,-3,-1,0,1,2,2,2,1,-1,-3,-6,-9,-11,-14,-17,-19,-21,-23,-25,-27,-28,-29,-29,-30,-30,-30,-29,-29,-28,-27,-26,-25,-23,-21,-19,-16,-14,-11,-9,-6,-4,-1,2,5,8,12,16,19,23,27,34,39,42,42,42,42,42,42,42,41,41,40,39,38,37,37,37,37,37,38,39,40,41,42,43,44,44,44,44,44,44,44,44,44,45,45,46,46,47,48,50,51,53,55,57,59,62,64,67,69,72,75,78,81,84,88,92,95,98,101,102,103,102,101,99,96,91,86,80,73,66,58,51,44,36,30,23,18,13,9,5,1,-2,-4,-6,-7,-8,-9,-10,-11,-11,-11,-11,-11,-11,-11,-10,-9,-9,-8,-7,-7,-7,-7,-7,-7,-8,-8,-9,-10,-11,-12,-13,-14,-15,-16,-17,-17,-18,-18,-17,-17,-16,-15,-13,-12,-10,-8,-6,-4,-1,2,6,10,15,21,27,33,40,48,55,62,64,66,70,75,81,86,92,96,99,101,100,97,94,91,87,83,80,76,73,70,67,64,62,59,57,54,52,49,47,45,43,42,41,40,39,38,38,38,38,37,37,37,37,37,36,35,34,34,33,32,31,31,31,32,33,34,35,36,38,39,40,41,42,43,42,42,42,42,42,44,49,54,58,63,67,72,76,80,83,85,86,87,86,85,82,80,76,73,69,65,61,57,53,49,44,40,36,32,29,26,23,21,19,18,17,16,16,16,16,16,16,16,15,14,13,12,10,8,6,4,2,0,-1,-3,-3,-4,-5,-5,-5,-5,-5,-4,-4,-4,-3,-3,-3,-3,-3,-3,-3,-3,-3,-3,-3,-3,-3,-3,-3,-3,-3,-3,-3,-3,-4,-4,-5,-7,-8,-10,-12,-14,-16,-18,-19,-20,-21,-22,-22,-22,-22,-22,-21,-21,-20,-20,-20,-20,-19,-19,-19,-19,-19,-18,-18,-18,-17,-17,-16,-16,-15,-14],2:[-74,-76,-79,-81,-83,-84,-86,-87,-88,-88,-88,-88,-88,-88,-87,-86,-84,-83,-82,-80,-78,-76,-74,-73,-71,-69,-67,-65,-63,-61,-58,-56,-54,-52,-49,-47,-45,-43,-40,-38,-36,-34,-31,-29,-27,-25,-23,-22,-20,-18,-16,-15,-13,-12,-10,-9,-7,-6,-4,-3,-1,1,3,5,8,10,13,16,19,22,25,28,31,33,35,37,38,39,39,39,39,39,39,39,38,38,38,38,38,38,39,39,40,40,41,42,42,43,43,44,44,44,45,45,45,45,46,47,47,48,49,51,52,54,56,58,60,62,64,67,69,72,75,78,81,84,86,89,91,93,95,96,96,96,94,92,90,86,82,77,72,66,60,53,47,41,35,29,24,18,14,10,6,3,0,-2,-4,-6,-7,-8,-9,-9,-10,-10,-10,-10,-10,-10,-10,-10,-9,-9,-9,-9,-10,-10,-10,-11,-12,-12,-13,-14,-14,-15,-15,-15,-15,-15,-15,-14,-14,-12,-11,-10,-8,-6,-3,0,3,7,11,15,20,26,31,37,43,49,56,62,67,73,78,82,85,88,90,91,91,91,90,89,87,84,82,79,76,74,71,68,65,62,60,57,55,53,51,49,47,45,44,42,41,40,40,39,38,38,38,37,37,36,36,35,35,34,33,32,31,31,30,29,28,27,27,26,25,25,24,23,23,22,21,20,19,17,16,14,12,10,7,5,2,-1,-5,-8,-11,-15,-18,-22,-25,-28,-31,-35,-38,-41,-44,-46,-49,-52,-55,-57,-59,-62,-64,-66,-69,-71,-73,-75,-77,-78,-80,-82,-83,-85,-86,-87,-88,-89,-89,-89,-89,-88,-87,-86,-85,-83,-81,-79,-77,-74,-72,-69,-66,-63,-59,-56,-53,-49,-45,-42,-38,-34,-30,-26,-23,-19,-15,-12,-8,-5,-2,1,4,7,10,12,15,18,22,25,29,32,36,40,45,49,54,58,62,66,70,74,77,80,82,83,84,85,85,84,82,80,78,75,72,69,65,62,57,53,49,45,40,36,32,28,24,20,16,12,9,6,2,-1,-4,-6,-9,-12,-14,-17,-20,-23,-26,-30,-34,-38,-42,-47,-52,-57,-63,-68,-73,-78,-83,-88,-93,-98,-102,-106,-110,-114,-117,-121,-124,-127,-129,-132,-134,-137,-139,-141,-143,-145,-147,-149,-151,-154,-156,-158,-161,-164,-166,-170,-173,-176,-180,-184,-188,-192,-196,-200,-204,-208,-212,-215,-218,-220,-222,-223,-224,-223,-223,-221,-220,-218,-216,-215,-213,-212,-210,-210,-209,-209,-209,-210,-210,-210,-215,-227,-241,-255,-267,-279,-289,-296,-302,-308,-312,-313,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-313,-312,-307,-300,-289,-276,-266,-258,-247,-233,-219,-205,-193,-191,-190,-190,-189,-189,-188,-188,-188,-188,-189,-190,-191,-192,-194,-195,-196,-198,-199,-200,-201,-202,-202,-202,-203,-203,-204,-205,-207,-209,-212,-215,-219,-224,-229,-234,-239,-244,-248,-251,-253,-254,-254,-253,-250,-245,-240,-233,-226,-219,-212,-205,-198,-193,-188,-185,-184,-183,-184,-186,-188,-192,-196,-200,-205,-210,-215,-219,-224,-228,-231,-233,-235,-236,-235,-234,-232,-230,-226,-223,-219,-215,-211,-207,-204,-201,-198,-196,-194,-193,-192,-192,-191,-192,-192,-192,-193,-194,-194,-195,-196,-209,-225,-241,-253,-264,-275,-287,-295,-303,-309,-313,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-313,-311,-308,-303,-296,-289,-280,-270,-260,-248,-234,-221,-212,-212,-212,-211,-211,-212,-212,-212,-213,-214,-216,-217,-219,-220,-221,-222,-222,-222,-221,-220,-218,-216,-213,-210,-207,-203,-199,-195,-191,-187,-184,-180,-176,-173,-170,-167,-164,-161,-159,-157,-154,-152,-150,-148,-146,-144,-142,-140,-138,-135,-133,-131,-128,-125,-122,-119,-116,-112,-108,-104,-100,-96,-91,-86,-81,-77,-72,-67,-62,-57,-53,-49,-45,-42,-38,-35,-32,-30,-27,-24,-21,-18,-15,-12,-9,-5,-2,2,6,10,14,19,23,27,31,36,40,44,48,52,56,60,64,68,71,74,77,79,81,83,84,84,84,83,82,80,77,74,71,67,64,59,55,51,47,43,39,35,32,28,25,22,19,16,13,10,7,4,1,-2,-6,-9,-13,-16,-20,-24,-28,-32,-36,-39,-43,-47,-50,-54,-57,-60,-64,-67,-69,-72],3:[45,45,46,47,47,48,49,51,52,54,55,57,60,62,64,67,69,72,75,78,81,83,86,89,91,93,95,96,96,96,95,93,90,86,82,77,72,66,60,54,47,41,35,29,24,19,14,10,6,3,0,-2,-4,-6,-7,-8,-9,-9,-10,-10,-10,-10,-10,-10,-10,-10,-10,-11,-11,-12,-14,-15,-17,-20,-22,-25,-29,-32,-36,-40,-44,-48,-52,-56,-60,-65,-69,-74,-79,-83,-88,-92,-96,-100,-104,-107,-110,-112,-114,-116,-117,-118,-119,-119,-120,-121,-121,-122,-124,-125,-127,-129,-132,-135,-138,-141,-144,-148,-151,-154,-156,-158,-160,-161,-161,-161,-160,-159,-158,-156,-155,-153,-151,-149,-147,-145,-144,-143,-142,-141,-141,-141,-140,-141,-141,-141,-141,-141,-141,-142,-142,-142,-143,-143,-144,-145,-146,-148,-149,-151,-153,-155,-157,-159,-160,-162,-163,-164,-164,-164,-164,-164,-163,-162,-161,-160,-159,-158,-157,-157,-156,-156,-156,-156,-157,-157,-157,-158,-158,-158,-158,-158,-158,-158,-157,-157,-157,-156,-155,-154,-153,-152,-150,-148,-146,-144,-142,-140,-138,-137,-137,-136,-137,-138,-139,-141,-143,-145,-148,-151,-154,-156,-159,-162,-164,-166,-168,-170,-172,-173,-175,-176,-177,-179,-180,-182,-184,-187,-190,-193,-197,-202,-207,-212,-218,-224,-230,-235,-240,-244,-248,-251,-254,-256,-257,-258,-258,-258,-257,-257,-256,-255,-254,-253,-252,-251,-250,-249,-248,-247,-245,-244,-242,-240,-238,-236,-233,-231,-228,-226,-223,-221,-219,-216,-214,-212,-211,-209,-208,-208,-208,-208,-208,-209,-210,-212,-213,-215,-217,-220,-222,-224,-227,-230,-232,-235,-237,-240,-242,-244,-246,-247,-249,-250,-250,-251,-251,-250,-250,-249,-248,-247,-245,-243,-241,-239,-236,-233,-230,-227,-224,-220,-217,-215,-212,-210,-209,-207,-207,-207,-207,-207,-207,-208,-213,-225,-240,-254,-267,-278,-288,-295,-302,-307,-312,-313,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-313,-312,-308,-300,-291,-278,-267,-258,-248,-234,-220,-206,-194,-191,-190,-190,-189,-189,-188,-188,-188,-188,-189,-190,-191,-192,-193,-195,-196,-198,-199,-200,-201,-202,-202,-202,-203,-203,-204,-205,-206,-208,-211,-215,-219,-223,-228,-233,-238,-243,-247,-251,-253,-254,-254,-253,-250,-246,-240,-234,-227,-220,-212,-205,-199,-193,-189,-186,-184,-183,-184,-185,-188,-191,-195,-200,-205,-209,-214,-219,-223,-227,-231,-233,-235,-236,-236,-234,-233,-230,-227,-223,-219,-215,-211,-207,-204,-201,-198,-196,-194,-193,-192,-192,-192,-192,-192,-193,-193,-194,-194,-195,-196,-207,-223,-240,-252,-263,-274,-286,-295,-303,-308,-313,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-314,-313,-312,-308,-304,-297,-290,-281,-271,-261,-249,-235,-221,-212,-211,-211,-211,-211,-211,-211,-212,-213,-214,-215,-217,-218,-220,-221,-222,-222,-222,-222,-221,-219,-217,-214,-211,-207,-204,-200,-196,-192,-188,-184,-180,-177,-173,-170,-167,-164,-162,-159,-157,-154,-152,-150,-148,-146,-144,-142,-140,-138,-136,-133,-131,-128,-125,-122,-119,-116,-112,-109,-105,-100,-96,-92,-87,-82,-77,-72,-67,-62,-58,-54,-49,-46,-42,-39,-36,-33,-30,-27,-24,-22,-19,-16,-12,-9,-6,-2,2,6,10,14,18,22,27,31,35,40,44,48,52,56,60,64,67,71,74,77,79,81,83,84,84,84,83,82,80,78,75,71,68,64,60,56,52,47,43,39,36,32,28,25,22,19,16,13,10,7,4,1,-2,-6,-9,-12,-16,-20,-24,-28,-31,-35,-39,-43,-47,-50,-54,-57,-60,-63,-66,-69,-72,-75,-77,-79,-81,-83,-85,-86,-87,-88,-88,-88,-88,-88,-87,-86,-85,-84,-83,-81,-79,-77,-76,-74,-72,-70,-68,-66,-64,-62,-60,-58,-55,-53,-51,-48,-46,-44,-41,-39,-37,-35,-32,-30,-28,-26,-24,-23,-21,-19,-17,-16,-14,-13,-11,-10,-9,-8,-6,-5,-4,-3,-2,0,2,4,6,9,12,15,19,22,25,28,31,33,35,36,38,38,39,39,39,39,38,38,38,38,38,38,38,39,39,40,41,41,42,42,43,43,44,44,44,45,45],4:[315,311,307,303,299,295,291,287,283,280,277,274,272,270,269,269,269,270,271,273,276,279,282,285,289,293,297,300,304,308,311,315,319,322,326,330,334,338,341,344,347,349,351,353,354,354,355,354,354,353,352,350,348,345,341,336,331,324,317,310,302,294,286,279,274,269,265,263,261,260,260,261,262,263,265,268,271,274,277,281,284,288,291,295,299,302,305,308,311,313,314,314,314,312,310,307,303,298,292,287,281,274,268,261,254,247,241,234,227,220,213,206,199,191,184,176,169,161,153,144,136,127,119,111,103,96,89,82,76,69,63,57,51,45,39,33,28,24,20,16,12,9,6,4,1,-1,-3,-4,-6,-7,-9,-10,-11,-12,-13,-14,-15,-15,-15,-16,-16,-15,-15,-15,-14,-13,-12,-11,-10,-9,-8,-7,-6,-6,-6,-6,-7,-8,-9,-10,-11,-12,-13,-14,-14,-15,-16,-16,-16,-16,-16,-15,-15,-14,-13,-13,-12,-10,-9,-8,-7,-6,-4,-3,-1,0,1,2,2,2,1,0,-2,-4,-7,-10,-12,-15,-18,-20,-22,-24,-26,-27,-28,-29,-29,-30,-30,-30,-29,-29,-28,-27,-26,-24,-22,-20,-18,-15,-13,-10,-8,-5,-3,0,3,6,9,13,17,20,24,28,31,34,37,39,40,41,42,42,42,41,41,40,39,38,37,37,37,37,37,38,39,40,41,42,43,44,44,44,44,44,44,44,44,44,45,45,46,46,47,48,50,51,53,55,57,60,62,65,67,70,73,76,79,82,85,89,92,95,98,101,102,103,102,101,98,95,90,85,79,72,65,57,50,43,35,29,22,17,12,8,4,1,-2,-4,-6,-7,-8,-9,-10,-11,-11,-11,-11,-11,-11,-11,-10,-9,-9,-8,-7,-7,-7,-7,-7,-7,-8,-8,-9,-10,-11,-12,-13,-14,-15,-16,-17,-17,-18,-18,-17,-17,-16,-15,-14,-12,-11,-9,-7,-5,-2,1,5,9,14,19,25,31,38,46,53,60,67,74,80,86,90,94,96,98,98,98,96,94,91,88,84,81,78,74,71,69,66,63,61,58,55,53,51,48,46,44,43,41,40,39,39,38,38,38,38,37,37,37,37,36,36,35,34,33,32,31,31,31,31,32,32,34,35,36,38,39,40,41,41,40,40,38,36,33,30,26,23,18,14,10,6,2,-2,-6,-9,-12,-14,-16,-18,-20,-22,-24,-25,-27,-28,-30,-31,-31,-32,-32,-32,-32,-32,-31,-30,-28,-27,-25,-23,-21,-18,-16,-13,-9,-6,-3,1,4,7,11,14,18,22,26,30,35,40,45,51,56,62,68,74,81,87,94,101,109,117,125,133,141,149,157,165,172,179,186,193,200,207,214,221,228,235,243,250,258,265,273,280,287,293,300,305,310,314,316,318,319,320,319,318,316,314,312,309,307,304,302,299,296,294,291,288,285,282,280,278,277,277,278,280,283,287,292,298,305,312,319,325,331,336,340,343,346,348,349,350,351,351,351,351,350,348,347,344,342,339,335,332,328,324,321,317,314,310,307,303,300,296,292,289,285,282,278,275,273,271,269,269,268,268,269,271,273,276,279,282,286,290,295,299,303,308,312,316,321,326,332,337,343,349,355,360,365,369,373,375,375,375,373,370,366,361,355,348,341,333,325,317,309,302,295,288,283,277,273,268,265,261,259,257,256,256,256,258,260,264,268,272,277,282,288,294,300,307,314,321,328,335,342,348,353,358,362,365,367,369,369,367,365,362,357,352,347,341,335,330,325,320,316],5:[74,72,70,68,66,64,62,60,58,56,54,52,51,50,49,48,47,46,46,45,44,44,43,42,40,39,37,34,32,29,26,23,20,16,13,10,6,3,0,-3,-6,-8,-11,-14,-16,-18,-20,-22,-24,-25,-26,-27,-27,-28,-28,-29,-30,-31,-33,-37,-41,-46,-51,-57,-64,-70,-75,-81,-85,-88,-90,-91,-90,-90,-88,-86,-85,-83,-81,-80,-80,-79,-80,-80,-81,-83,-86,-89,-92,-96,-101,-106,-111,-116,-122,-127,-132,-137,-142,-146,-149,-152,-153,-154,-154,-153,-151,-148,-144,-140,-135,-129,-123,-116,-110,-104,-97,-92,-86,-81,-77,-73,-69,-66,-62,-59,-55,-51,-47,-43,-39,-34,-31,-28,-26,-25,-24,-25,-27,-29,-32,-34,-36,-38,-40,-40,-39,-38,-36,-32,-29,-24,-19,-14,-8,-2,3,9,15,20,26,31,37,43,49,55,60,66,71,75,79,82,84,86,87,87,87,86,85,84,83,82,81,80,79,78,78,78,78,78,78,78,78,78,79,79,80,81,83,85,88,92,96,101,106,112,118,124,130,135,140,144,146,148,148,148,146,144,141,138,135,132,129,127,125,124,124,124,126,128,130,133,136,138,140,141,141,140,138,136,133,130,127,124,122,121,121,121,121,122,123,124,125,127,128,130,132,133,135,135,136,135,135,134,132,130,129,127,124,122,120,118,117,115,114,113,112,112,112,113,114,116,118,120,123,125,128,130,132,134,136,138,140,142,144,146,148,150,153,156,160,164,168,173,178,183,188,193,198,204,209,214,220,225,231,237,243,249,256,262,269,276,282,288,293,298,301,304,305,306,305,303,301,298,295,292,289,286,284,282,280,278,276,275,273,272,270,268,266,264,262,260,258,256,254,253,252,250,249,248,247,246,245,243,241,238,236,233,230,228,225,222,220,218,217,215,214,212,211,209,206,203,199,194,188,181,174,166,158,150,141,133,124,117,109,103,97,93,91,89,89,90,92,95,98,101,104,107,110,112,113,114,115,115,114,114,112,111,110,108,107,106,105,104,104,104,104,104,104,105,106,107,109,112,115,118,122,127,132,138,144,151,158,165,172,179,186,192,199,206,213,220,227,234,241,249,256,264,272,280,288,296,304,311,318,325,331,336,342,347,352,357,362,367,372,377,382,388,393,398,403,408,413,417,420,423,426,428,430,431,432,433,433,432,431,430,428,426,423,421,418,415,412,407,403,397,390,382,374,365,355,346,337,328,320,313,306,300,294,289,285,280,276,272,268,264,260,257,253,249,246,243,240,237,235,232,230,228,225,223,221,219,217,216,214,213,212,211,210,210,209,208,208,207,206,205,204,203,201,199,197,194,192,189,186,183,179,174,168,161,154,145,136,126,116,107,98,90,83,78,73,69,66,65,63,62,62,62,62,62,62,62,62,63,63,64,65,65,66,66,66,66,65,63,61,58,54,49,44,38,31,24,16,8,-1,-10,-18,-27,-35,-43,-50,-56,-61,-66,-70,-73,-76,-77,-78,-78,-78,-77,-75,-73,-71,-68,-65,-62,-59,-55,-53,-50,-48,-47,-47,-47,-48,-50,-52,-55,-58,-61,-65,-68,-71,-73,-76,-78,-80,-82,-84,-87,-90,-93,-96,-101,-106,-111,-117,-124,-131,-138,-145,-152,-159,-165,-171,-177,-182,-187,-191,-194,-197,-200,-201,-203,-203,-204,-203,-203,-202,-202,-201,-200,-199,-198,-198,-197,-197,-196,-196,-196,-196,-196,-197,-197,-197,-198,-198,-197,-199,-206,-219,-234,-250,-263,-271,-284,-301,-308,-309,-304,-295,-284,-269,-255,-242,-226,-212,-201,-195,-193,-192,-191,-191,-191,-192,-193,-195,-197,-199,-202,-204,-206,-207,-207,-207,-206,-203,-201,-197,-193,-188,-184,-179,-174,-168,-163,-158,-153,-148,-143,-139,-134,-130,-127,-124,-121,-119,-118,-118,-118,-119,-121,-123,-126,-130,-134,-138,-142,-147,-151,-156,-160,-164,-168,-171,-175,-178,-180,-183,-185,-186,-188,-188,-189,-189,-189,-189],6:[11,11,9,8,6,4,1,-2,-6,-9,-13,-18,-22,-26,-30,-35,-39,-42,-46,-50,-54,-59,-63,-68,-73,-78,-83,-89,-94,-98,-103,-106,-110,-113,-115,-117,-118,-119,-120,-120,-120,-120,-120,-120,-120,-120,-121,-123,-125,-128,-131,-135,-140,-144,-149,-153,-157,-160,-163,-165,-166,-166,-166,-164,-163,-161,-158,-156,-153,-150,-148,-146,-143,-142,-140,-140,-139,-139,-139,-139,-140,-140,-140,-140,-139,-139,-137,-136,-135,-134,-132,-132,-131,-131,-131,-132,-134,-136,-138,-142,-146,-150,-155,-160,-166,-172,-177,-182,-186,-190,-192,-193,-193,-191,-189,-186,-182,-178,-174,-170,-166,-163,-161,-159,-158,-157,-157,-158,-158,-159,-159,-159,-158,-158,-156,-155,-153,-151,-148,-145,-142,-139,-136,-133,-131,-129,-128,-128,-128,-129,-129,-131,-132,-133,-134,-134,-135,-134,-133,-132,-130,-127,-124,-120,-117,-113,-109,-106,-102,-99,-97,-95,-94,-93,-93,-93,-94,-95,-96,-97,-98,-99,-100,-100,-101,-101,-101,-101,-100,-100,-99,-99,-99,-99,-98,-98,-98,-97,-97,-96,-95,-94,-92,-90,-89,-87,-85,-83,-81,-79,-76,-74,-72,-69,-67,-65,-62,-60,-57,-55,-53,-52,-50,-49,-48,-47,-46,-45,-44,-43,-42,-41,-39,-37,-34,-32,-29,-25,-22,-18,-15,-11,-8,-5,-2,0,3,5,7,8,10,12,13,14,16,17,18,20,21,23,25,27,28,30,32,34,36,38,40,41,43,45,46,48,49,51,53,55,57,59,61,64,67,69,73,76,79,82,86,89,93,97,101,105,109,114,118,122,126,130,133,136,138,139,140,141,141,142,141,141,141,141,142,142,143,144,145,146,148,149,151,152,154,155,156,157,158,158,158,158,158,158,157,156,155,154,153,152,151,149,148,146,144,142,139,137,134,131,128,125,122,119,116,114,112,110,109,108,108,109,110,112,115,118,121,124,127,129,130,131,131,129,127,125,121,117,112,107,102,98,93,89,85,81,78,75,73,70,68,66,64,62,60,58,55,53,51,49,47,45,42,40,37,34,31,28,24,21,17,14,10,7,3,0,-3,-7,-10,-13,-16,-18,-21,-23,-26,-29,-32,-35,-39,-44,-50,-56,-63,-70,-77,-83,-90,-96,-101,-106,-111,-114,-117,-120,-122,-124,-125,-126,-126,-125,-125,-123,-121,-118,-115,-111,-107,-102,-96,-91,-86,-80,-75,-71,-66,-62,-58,-55,-51,-48,-45,-41,-38,-35,-31,-27,-24,-20,-17,-13,-10,-7,-4,-1,1,3,4,5,6,6,5,5,3,2,0,-1,-3,-5,-8,-10,-12,-14,-16,-19,-21,-23,-25,-27,-30,-32,-34,-36,-38,-41,-43,-46,-48,-51,-54,-56,-59,-61,-63,-64,-66,-67,-68,-70,-71,-73,-74,-75,-76,-76,-76,-76,-75,-73,-71,-69,-66,-63,-59,-55,-50,-46,-42,-38,-34,-31,-29,-27,-27,-27,-28,-29,-31,-34,-36,-39,-41,-43,-44,-45,-46,-47,-47,-47,-47,-46,-46,-46,-46,-46,-46,-46,-46,-46,-45,-45,-44,-44,-43,-43,-42,-42,-41,-41,-40,-39,-38,-36,-35,-34,-34,-34,-35,-37,-40,-44,-49,-54,-59,-64,-68,-72,-76,-79,-82,-84,-87,-90,-92,-96,-99,-103,-106,-110,-113,-116,-118,-119,-120,-120,-120,-119,-118,-116,-114,-112,-110,-108,-106,-104,-103,-102,-101,-101,-100,-100,-100,-100,-100,-100,-99,-97,-96,-93,-91,-87,-83,-79,-74,-69,-64,-58,-52,-46,-39,-33,-27,-21,-15,-10,-5,-1,2,5,8,10,13,15,18,20,23,25,28,30,32,33,34,35,36,36,37,38,39,41,43,46,50,53,57,61,64,66,68,69,69,69,68,66,64,62,59,55,52,47,43,38,33,28,24,20,16,13,11,9,9,9,11,12,15,18,21,25,29,33,38,43,48,53,57,60,63,64,65,65,64,63,62,62,61,61,62,62,63,65,66,67,67,67,67,65,63,59,56,51,47,42,38,34,30,26,22,19,16,13,10,7,3,0,-5,-9,-14,-19,-25,-30,-36,-42,-47,-53,-58,-63,-67,-71,-75,-78,-81,-83,-85,-86,-87,-88,-88,-88,-88,-88,-88,-88,-88,-87,-87,-87,-86,-86,-85,-84,-83,-82,-80,-78,-76,-73,-70,-66,-62,-57,-51,-45,-38,-31,-24,-16,-8,0,9,17,25,33,41,49,55,61,66,70,72,74,76,77,79,82,86,90,95,101,106,111,115,119,122,125,127,128,129,130,131,131,131,131,129,128,126,124,121,119,117,115,114,113,113,114,116,118,121,124,128,133,137,142,146,151,154,158,161,164,167,169,172,174,176,178,180,182,184,185,187,187,187,187,185,183,180,176,172,167,163,159,155,152],7:[-6,-8,-11,-15,-18,-23,-27,-31,-35,-39,-43,-47,-51,-55,-59,-64,-68,-73,-79,-84,-89,-94,-99,-103,-107,-110,-113,-115,-117,-119,-119,-120,-120,-120,-120,-120,-120,-120,-120,-121,-123,-125,-128,-132,-136,-140,-145,-149,-154,-159,-163,-168,-173,-178,-183,-189,-194,-200,-205,-211,-216,-220,-224,-228,-230,-233,-235,-236,-237,-237,-237,-237,-236,-234,-233,-232,-231,-230,-230,-229,-229,-229,-229,-229,-229,-229,-229,-229,-229,-229,-230,-230,-231,-233,-235,-237,-239,-242,-245,-248,-250,-252,-254,-256,-257,-258,-258,-258,-258,-258,-258,-258,-258,-257,-257,-256,-255,-255,-254,-253,-252,-251,-250,-250,-249,-248,-248,-247,-246,-246,-245,-244,-244,-243,-242,-242,-241,-240,-239,-238,-236,-235,-233,-232,-229,-226,-223,-220,-217,-214,-211,-208,-205,-203,-201,-199,-198,-197,-197,-198,-199,-201,-203,-206,-209,-212,-215,-217,-219,-221,-223,-224,-224,-225,-224,-224,-223,-221,-219,-217,-215,-213,-211,-209,-207,-205,-203,-202,-201,-200,-200,-199,-199,-199,-198,-198,-198,-197,-197,-196,-195,-194,-194,-194,-194,-194,-196,-198,-202,-207,-212,-219,-226,-232,-239,-245,-250,-255,-259,-262,-265,-268,-272,-275,-278,-280,-282,-283,-283,-283,-281,-279,-277,-275,-272,-270,-269,-267,-266,-265,-264,-263,-262,-261,-260,-259,-259,-258,-258,-258,-257,-257,-257,-257,-258,-258,-258,-259,-259,-260,-260,-261,-261,-262,-262,-262,-262,-262,-261,-260,-259,-257,-256,-254,-253,-252,-251,-251,-250,-250,-250,-249,-247,-246,-244,-241,-239,-236,-233,-230,-228,-225,-222,-219,-216,-213,-211,-209,-207,-206,-205,-205,-205,-205,-205,-206,-206,-207,-207,-207,-207,-207,-207,-206,-206,-205,-205,-205,-205,-205,-205,-205,-205,-206,-206,-207,-208,-210,-212,-214,-217,-220,-223,-226,-230,-233,-235,-238,-240,-241,-243,-245,-246,-247,-248,-249,-250,-251,-251,-252,-252,-252,-251,-250,-249,-247,-245,-242,-239,-236,-232,-227,-222,-217,-212,-206,-199,-193,-186,-180,-174,-167,-162,-156,-151,-146,-142,-138,-134,-131,-127,-123,-119,-115,-112,-108,-104,-101,-98,-96,-95,-93,-93,-93,-93,-94,-95,-96,-97,-98,-99,-100,-101,-101,-101,-101,-101,-100,-100,-99,-99,-99,-99,-98,-98,-98,-97,-96,-96,-94,-93,-91,-90,-88,-86,-84,-82,-80,-78,-76,-73,-71,-69,-66,-64,-61,-59,-57,-55,-53,-51,-50,-48,-47,-46,-46,-45,-44,-43,-42,-40,-38,-36,-34,-31,-28,-25,-22,-20,-18,-16,-14,-13,-13,-12,-11,-11,-10,-10,-9,-8,-6,-5,-3,0,3,6,10,15,20,26,33,40,47,55,62,70,76,83,88,93,97,100,102,102,101,100,97,94,91,87,83,80,76,73,70,67,64,62,59,57,54,52,49,47,45,43,42,41,40,39,38,38,38,38,37,37,37,37,37,36,35,34,34,33,32,31,31,31,32,33,34,35,36,38,39,40,41,42,43,43,43,44,45,46,48,51,54,58,63,67,72,76,80,83,85,86,87,86,85,82,80,76,73,69,65,61,57,53,49,44,40,36,32,29,26,23,21,19,18,17,16,16,16,16,16,16,16,15,14,13,12,10,8,6,4,2,0,-1,-3,-3,-4,-5,-5,-5,-5,-5,-4,-4,-4,-3,-3,-3,-3,-3,-3,-3,-3,-3,-3,-3,-3,-3,-3,-3,-3,-3,-3,-3,-3,-4,-4,-5,-7,-8,-10,-12,-14,-16,-18,-19,-20,-21,-22,-22,-22,-22,-22,-21,-21,-20,-20,-20,-20,-19,-19,-19,-19,-19,-18,-18,-18,-17,-17,-16,-16,-15,-14,-14,-13,-12,-11,-9,-8,-7,-5,-4,-2,0,2,4,6,8,10,12,14,16,17,19,20,21,21,22,22,21,20,19,17,15,13,11,9,7,6,5,4,4,3,3,3,3,2,2,2,3,3,5,6,9,11,14,18,21,25,29,33,38,42,47,52,57,63,68,73,78,82,86,88,90,90,90,88,85,81,76,71,65,60,55,51,47,44,42,40,39,39,39,40,42,45,48,52,56,60,64,67,70,73,75,77,78,78,78,78,77,76,75,74,72,70,69,67,66,65,65,65,65,66,68,70,72,75,78,82,86,90,95,100,105,111,117,123,129,136,144,151,159,167,175,183,191,199,206,214,220,227,232,236,239,242,243,243,243,242,241,239,236,233,229,226,222,218,214,209,205,199,194,188,181,174,167,159,152,144,137,129,122,115,108,101,94,87,82,76,72,69,66,64,63,62,60,59,57,55,52,48,44,40,36,32,29,26,25,24,24,24]},PONTES3D={2:[[4850,5310,[-209,-209,-209,-209,-209,-208,-207,-206,-204,-203,-201,-199,-197,-195,-193,-191,-189,-187,-186,-184,-183,-182,-181,-180,-180,-179,-179,-179,-180,-180,-181,-181,-182,-183,-184,-185,-186,-186,-187,-188,-188,-188,-189,-189,-189,-188,-188]],[6180,6640,[-192,-192,-192,-192,-192,-192,-192,-191,-191,-190,-189,-188,-187,-186,-185,-184,-184,-183,-183,-182,-182,-182,-182,-183,-183,-184,-185,-187,-188,-190,-191,-193,-195,-197,-199,-201,-203,-204,-206,-208,-209,-210,-210,-211,-211,-211,-211]]],3:[[3392,3852,[-207,-207,-207,-206,-206,-205,-205,-203,-202,-201,-199,-197,-195,-193,-191,-189,-187,-186,-184,-183,-181,-180,-180,-179,-178,-178,-178,-178,-179,-179,-180,-181,-181,-182,-183,-184,-185,-186,-187,-187,-188,-188,-188,-189,-189,-188,-188]],[4720,5180,[-192,-192,-192,-192,-192,-192,-192,-191,-191,-190,-189,-188,-187,-186,-185,-184,-184,-183,-182,-182,-182,-182,-182,-183,-183,-184,-185,-186,-188,-189,-191,-193,-194,-196,-198,-200,-202,-204,-205,-207,-208,-209,-210,-210,-210,-211,-211]]],4:[],5:[[7090,7320,[-197,-197,-195,-193,-190,-187,-184,-181,-179,-176,-175,-174,-174,-175,-176,-178,-181,-184,-187,-189,-191,-192,-192,-192]]],6:[],7:[]};
{const k=CIRCS.indexOf(CIRC13)+1;RELEVOS[13]=[83,80,75,70,65,59,54,49,44,39,35,31,28,25,22,19,16,14,11,8,5,2,-1,-5,-8,-12,-16,-19,-23,-27,-31,-36,-40,-44,-47,-51,-55,-58,-62,-65,-68,-71,-73,-76,-79,-81,-84,-86,-88,-89,-90,-91,-91,-91,-90,-89,-87,-85,-83,-81,-80,-78,-76,-74,-73,-71,-69,-67,-64,-62,-60,-57,-54,-52,-49,-45,-42,-38,-34,-30,-27,-23,-19,-15,-11,-6,-2,3,9,16,23,31,38,46,53,61,68,76,83,90,97,101,98,71,45,42,42,42,42,42,45,71,99,105,104,104,104,105,105,106,105,104,103,100,96,92,88,84,79,75,71,67,63,59,56,53,49,46,42,39,36,33,30,28,26,24,23,22,21,20,20,19,18,17,16,15,14,13,11,10,9,8,7,7,6,6,6,6,7,7,8,9,11,13,16,20,24,28,34,39,45,50,56,61,65,69,73,77,81,86,92,97,102,107,111,115,119,123,128,132,136,138,140,140,140,140,140,139,138,137,137,138,140,142,146,150,155,160,165,170,176,182,187,191,195,197,198,199,201,204,207,208,201,171,144,140,140,140,140,140,140,140,158,190,202,193,184,174,164,154,145,138,134,132,131,130,128,127,126,125,125,125,126,126,127,128,129,130,132,135,137,139,140,140,140,140,140,139,137,133,127,121,115,110,107,103,99,96,92,88,85,82,79,77,73,69,64,58,51,45,38,32,27,22,17,14,11,10,8,8,8,8,8,8,8,9,9,10,11,13,14,16,17,19,20,22,22,23,23,23,23,24,25,26,27,29,32,34,38,41,45,50,54,59,63,67,71,75,78,80,82,84,86,87,89,91,93,95,96,97,98,99,100,101,102,103,104,90,59,42,42,42,42,42,42,54,83,101,98,94,88,81,74,67,59,52,44,37,29,22,15,8,3,-2,-6,-10,-14,-19,-23,-27,-32,-36,-40,-43,-47,-50,-53,-56,-59,-61,-63,-66,-68,-70,-72,-74,-76,-78,-80,-82,-84,-85,-87,-89,-90,-91,-91,-91,-91,-90,-88,-87,-85,-84,-82,-80,-78,-75,-72,-69,-66,-63,-60,-56,-53,-49,-46,-42,-38,-33,-29,-25,-20,-16,-13,-9,-6,-2,1,4,7,10,13,15,18,21,24,28,32,37,42,48,53,60,66,72,77,82,85,85,84];PONTES3D[k]=[[1014,1126,[103,105,108,110,111,112,112,112,110,108,107,105]],[2314,2440,[208,208,208,208,208,208,208,208,208,208,208,208,205]],[3660,3772,[104,106,108,110,111,112,112,112,110,108,105,102]]]}
PONTES3D[CIRCS.indexOf(CIRC17)+1]=[[6694,6806,[85,90,94,98,100,102,103,104,104,103,102,101]]];
const curva3D=(A,q,laco)=>{const n=A.length,p=k=>laco?A[(k%n+n)%n]:A[Math.max(0,Math.min(n-1,k))],k=Math.floor(q),f=q-k,a=p(k-1),b=p(k),c=p(k+1),d=p(k+2);return(b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a))))/10};
function relevosN(N,DS){const A=RELEVOS[CIR.id||CI+1];if(!A)return null;const o=new Array(N);for(let i=0;i<N;i++)o[i]=curva3D(A,i*DS/(P2P?10:N*DS/A.length),!P2P);return o}
// altura do tabuleiro sobre o leito do rio; fora das pontes vale a regra do jogo
PONTES3D[9]=PONTES3D[3].map(([a,b,T])=>[c9(a),c9(b),T]);function pontes3D(N,DS){if(!HMP)return;for(const [a,b,T] of PONTES3D[CI+1]||[])for(let i=0;i<N;i++){const s=i*DS;if(s<=a||s>=b){if(s>a-200&&s<b+200)HMP[i]=0;continue}HMP[i]=Math.max(0,curva3D(T,(s-a)/10,0)-ELV[i])}}
// Nivelamento das ruas do Kart 3D, por cima do relevo medido (relevos.js)
// o piso do shopping é plano: a pista lá dentro também (antes o asfalto furava o piso na entrada e o kart afundava 1 m na saída)
function pisoPlano(o,N,DS){if(o&&D.mall){const [a,b]=[D.mall[0]-3,D.mall[1]+3],z=o[Math.round((a+b)/2/DS)],R=60;for(let k=0;k<N;k++){const s=k*DS,x=Math.max(0,1-Math.max(0,a-s,s-b)/R);o[k]+=(z-o[k])*x*x*(3-2*x)}}
  return o}
// viaduto da BR-386 na Ponte de Ferro: subia 7 m em 24 m (43%); o aterro agora começa antes e a descida se junta ao morro do outro lado
// a altura da ponte (HMP) não muda, só o chão das cabeceiras, para não mexer nos guarda-corpos nem nas fachadas pintadas
function rampaBR(N,DS){if(!CIR.br||!HMP)return;const H=s=>{const i=Math.round(s/DS);return ELV[i]+HMP[i]};for(const [a,b] of[[1812,1936],[2004,2112]]){const A=H(a),B=H(b);for(let i=Math.ceil(a/DS);i<=b/DS;i++)ELV[i]=A+(B-A)*smst(a,b,i*DS)-HMP[i]}}
// onde a pista cruza ou encosta nela mesma no mesmo nível, os dois trechos passam na mesma altura (senão o asfalto de um cobre o kart no outro)
// a correção se dilui em 60 m; pistas lado a lado com canteiro de até 3 m contam; pontes (diferença grande) ficam como estão
function nivela3D(N,DS){const H=i=>ELV[i]+(HMP?HMP[i]:0),C=new Map(),K=(x,y)=>Math.floor(x/16)*8192+Math.floor(y/16),par=new Int32Array(N).fill(-1);
  for(let i=0;i<N;i++){const k=K(TX[i],TY[i]);if(!C.has(k))C.set(k,[]);C.get(k).push(i)}
  for(let i=0;i<N;i++){let m=1e9;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const j of C.get(K(TX[i]+a*16,TY[i]+b*16))||[]){const di=Math.abs(i-j);if((P2P?di:Math.min(di,N-di))<=40)continue;const d=Math.hypot(TX[i]-TX[j],TY[i]-TY[j]);if(d<HWA[i]+HWA[j]+3&&d<m&&Math.abs(H(i)-H(j))<1.6){m=d;par[i]=j}}}
  const e=Float64Array.from({length:N},(_,i)=>H(i));for(let n=0;n<60;n++)for(let i=0;i<N;i++){const j=par[i];if(j>=0)e[i]=e[j]=(e[i]+e[j])/2}
  for(let i=0;i<N;i++)if(par[i]>=0&&i>par[i])e[i]+=.02; // 2 cm: o asfalto da segunda passagem fica por cima, sem piscar
  const T=new Float64Array(N),W=new Float64Array(N),D0=i=>e[i]-H(i),R=Math.round(60/DS),M=P2P?N:3*N;for(const s of[1,-1]){let u=-1,q=1e9;for(let k=0;k<M;k++){const i=s>0?k%N:(M-1-k)%N;if(par[i]>=0){u=i;q=0}else q++;if(k<M-N||u<0||par[i]>=0||q>R)continue;const w=1-q/R;T[i]+=D0(u)*w;W[i]+=w}}
  for(let i=0;i<N;i++)if(par[i]>=0)T[i]=D0(i);else if(W[i]>1)T[i]/=W[i];
  const V=Math.round(10/DS);for(let n=0;n<3;n++){const A=T.slice();for(let i=0;i<N;i++){let a=0,c=0;for(let k=-V;k<=V;k++){const j=P2P?i+k:(i+k+N)%N;if(j>=0&&j<N){a+=A[j];c++}}T[i]=a/c}}
  for(let n=0;n<12;n++){for(let i=0;i<N;i++){const j=par[i];if(j<0||i<j)continue;const d=(ELV[i]+T[i]-ELV[j]-T[j]+(HMP?HMP[i]-HMP[j]:0)-.02)/2;T[i]-=d;T[j]+=d}if(n<11){const A=T.slice();for(let i=1;i<N-1;i++)T[i]=(A[i-1]+2*A[i]+A[i+1])/4}}
  for(let i=0;i<N;i++)ELV[i]+=T[i];for(let i=0;i<N;i++)SLP[i]=(ELV[(i+1)%N]-ELV[i])/DS;if(P2P)SLP[N-1]=SLP[N-2]}
// Gerado por scripts/alturas.py. Não editar aqui.
const ALTURAS={"1":["568454659a5076h7780935500090005a000576897946456504b366554525563ad878779dc6a8j9847359576866565055ba9je58880489g85873c856390007b796785545848c977b47044467746b7565656356656646475556a656806637986074777273545766kn75466770664695cf335474909e87e688479626229799c008597088c88798g87977a96d7578685c799540699599d5c93g03cceb770a9an093a7668879796c88a89cc867Zba9c7ao4987gbe787jg86gD86e4E77555b98bb776pa26Eg96uceg4j5066652989bA088da556b338ca8a758450c689aA46ack4779jl6aab76870j9f658b8ncla7ce668a99e7990C7645lbnAahsv77XhCke589ZZ97kja8b577e49cbcbgcaj67gdkt687edfbgbha6aB6477f43ibc45ykNBa6975d56a6eihg75785p7f57755b748k79743a5788b7p5cd9ccad9d7637b995ao865v8l98686769jD6749a8aaad588068h46rfi77860685777666557239d3ae0cf75778763577089b777b047c6a483e968764578046877a7600076c537850h976466868aa554f7a5Xa8y67504439aa89997860076dkbbcb0005b06ad8bc9950d7","f0579ab4967596e644d069759995eb870b50b9436888c707ad8759937lo6766b99ec6o497cd5879a6c6702369j967668566264766678456076674640458079766585654659ca99ec4jy8655555a9b9486455545670a7c897746775773487886b590hkeahlljgfk58d9lo0n87c5qyc3yg4897ga0e6me000096433559KHEHDszCwdqwAACEzrxqdbfgigDBGFoJKt900tqz33a7866667990f477b7540hb9acc7644567746564846607h8864874d574dde8777787a80b5546656076aa88e77893495b99698a7i4888b79c889ada58654776i5778966996867a989884465602a8g47ca643675838556556644655766a666856786gh56ab574657889c6647780499979454656886565a6678087547675357778557ac7748f98d6bb658666745676534664550666864805797697778789a9768a7957665986507a65578a59a66554665588e688777a685886787a6956055554a95097008456kb7af777b87e3887g6ehhc995065447766667c6c49adfcz70904987ai6c79cr9989659bj92700b456ihf04mgIm9F9576758k54b68ax8Z8f95a5na78eQKyP78979756k84a38065c9ciqbja8acc887fvoda977586d8q2Aa8acU7j6hggM0fmJl44elu959mdp8i5aigaOg6887qkcade8888n888decbai47l946866865547ci89gvZ823f7666676aik9cKncAhkf78c6a8557kbea7d957mbvhha7H6mcj9l5uk580b97fcdc30f986adchakb6Bg56f95cd7068yfb7b69bac9c9delz9dlbpEbhkcaaaAk7ceb88357xef599a76na8aaa089aie9c9xcaLi466seag874556986bgHbM896C697K78vnq77u99766l7ba45c95dMh6a98787if7f08675473666884474498u76cb9hG88j8a39j9779996cd550586f998abbeb635a9bm7c8ibdea397087ag66jb6k7hjakj9hh987e6s96979b49e54c84066a994677c859air9bb09b0a55775ac996a48bddcb897ad57b488bca990l677938847ff0535997766646868897d7a5889ec6943548095585697636536446756555853554764575597bag746767a9649ba44d085486955455f354c75678e65b3am8cd8dhcjRO9jcfdfvc5fkd6k9cq2609bpf99f4474li297d796baSb80a8886bcl0fpdbdd8ff8c9u66ka75608hp0g906hhg4d34974776662j0had3aMfd4809000hmef5bd760a600h54a7987i704970700dkbne0e0f0q777639638a83b5974bb4b8a758978b77685904m959659ca497a759979be67ca669c5544669799687ehf66003a96a95386657a74538a802609585b8ad5b89665876b8889c95754885d6879664768383984776b6774777533a7684506376677657972567547b5768a7677a6568d763b860636e3f7960007775cdKca999cd6Jg7S58de43626670a8ZZd9Z8ba96875b5Nc8750c7t87878c8ba8c88e85b83ot5755b606779ad8b967098LT0969gb9kE0do6g677a9ab8k87jh4Zb458ib066075d96is0EDx9557757e9iZa9bdba8a888c838ba78ofa96ib68d877e805c9b86K0c608979c9a79Q8a660MQ87a0be7dGKAnadBrpgbZfsbl884a37t4f7c89aa5a9668n8989n7777797EGa456465a5456786be77475f87557668h6a77di88774lhcd6e93h4868f75563877472579967895ab6b73756k7608a7a587a6084677979944778966776604346476aaa5778474a70f579a66635454947070692766498665535a8859888b746649895gal77789h7c0fHaeb7acb877a77458883305756667475544334500454344554554465366657b44356675356676865763ac48636a8685789c758528873087686867d776659a898877787895739a789b98a4266568a778487666585679645kDc57a568864566678abec6e6664808574764678747c74504596855365435574664567555457675447338747b70765556408f5438686765655576585566893745b97375456063eb79a76d638ca70458g3679h7g97a6687763206a5556b44650355665a77886960599abe7888bj36a9a873a7896575808956357a397976045a397066682658cd66687854e4858776a8df8y5j37887987be93466308635687687979557a446668564378998a8gba79a56c8b09ai0874878a93a7c8966b6659a668a85d873a505788436437878796c87ffa92459a7575347aa783b3559b88667c8586806a488645470699aa67b7390"],"2":["568454659a5076h7780935500090005a000576897946456504b366554525563ad878779dc6a8j984735957686656505500alljgfk58d9lo0n807c5r50yf3yg489e8e778934999698a7i48688b479c889ada58654776i867675528c6667c6cdfcz764mgIm9F9k54b68ax8Z8f95a5nbaa978eQKyP78979756k84a38065c9ciqbka8acb887f56voda977586d8q2Aa8U7j6hggMfmJl44elu959mdp8i5gg6887qkdeai457l9468664865547ci89gvZ23f76666768574xef599aa8aaa8089aeceag874556986b4gZHbM896C697K78vnq77u979766k7ba45c95dMh6a98787if7f40867547366688447u76cb9hG88546j8a39j94779996cd73550586f998abbeb635a9bm7c8ibdea397087ah466jb6k7hjakj9hh9687e6s96979b439e654c8066a995937b488bca90lje58880489g85873c85639000745848c977b4704746b7565656356656646475556a65680663798477275457n75466770664695cf335474909e87e6884796262297999788c88798g87977a96d7578685c799540699599d5c93g03cceb770a9an0668879796c88acc86Zagbe787jg86gD86e4E77555b98bb776pa26Eg96uce4j5066652989bAgZfsb088da556b338ca8a758450c689aA46ackl84779a3jl6aab76870j9f658b8ncla7ce668a99e7990C7645lbnAahsv77XhCke589ZZ97kja8b577e49cbcbgcaj67gdkt687edfbgbha6aB6477f43ibc45ykNBa6975d56a6eihg75785p7f57755b748k79743a5788b7p5cd9ccad9d7637b995ao865v8l98686769jD6749a8aaad588046rfi7786068577739d3aec67089b777b047c6a483e968764578046877a7600076c537850h976466868aa554f7a5Xa8y67504439aa89997860076dkbbcb0005b06ad8bc9950d7","f0579ab4967596e644d069759995eb870b50b9436888c707ad8759937lo6766b99ec6o497cd5879a6c6702369j967668566264766678456076674640458079766585654659ca99ec4jy8655555a9b9486455545670a7c897746775773487886b59hkeh7ga0e6me000096433559KHEHDszCwdqwAACEzrxqdbfgigDBGFoJKt900tqz33a7866667990f477b7540hb9acc7644567746564846607h8864874d574dd8777787a80b5546656076aa85b5778966996a989884465602a8g47ca64338556556644655766a666856786gh56ab574657889c6647780499979454656886565a6678087547675357778557ac7748f98d6bb658666745676534664550666864805797697778789a9768a7957665986507a65578a59a66554665568578e688777a685886787a69563704555554a95097008456kb7af777b87e3887g6ehh9950654477649a0904987ai6c79cr9989659bj982700b45ihf0576758acaiaOcade8888n888cb8aik9cKncAhkf78c6a8557kbea7d957mbvhha7H6mcj9l5uk580b97fcdc30f986adchakb6Bg56f95cd7068yfb7b69bac9c9delz9dlbpEbhkcaaaAk7ceb8376ni99xcaLi466s449844677c8air9bb09b0a55775ac996a48bddcb897ad5967b77938847ff0535997766646868897d7a5889ec694354809558569763653644675695655853554764575597bag77855444676067677a79649ba44d085486955455f354c75678e65b3am8cd8dhcjRO9jcfdfvc5fkd6k9cq2609bpf99f4474li297d796baSb80a8886bcl0fpdbdd8ff8c9u66ka75608hp0g906hhg4d34974776662j0had3aMfd4809000hmef5bd760a600h54a7987i704970700dkbne0e0f0q777639638a83b5974bb4b8a758978b77685904m959659c36a64kc097a759979be8657ca6609c5544669799687ehf66003a96a95386657a74538a802609585b8ad5b89665876b8889c95754885d687966476838399a7884776b67747797533a7684506376677657972567547b5768a7677a6568d763b860636e3f7960007775cdKca999cd6Jg7S58de436276670a8ZZb97d9aZ8ba96875b5Nc8750c7t87878c8ba8c88e85b83ot5755b606779ad8b967098LT0969gb9kE0do6g677a9ab8k87jh4Zb458ib066075d96is0EDx9557757e9iZa9bdba8a888c838ba78ofa96ib68d877oe80549c9b86K0c608979c9a79Q8a660MQ87a0be7dGKAnadBrp8gb847t4f7c89aa5a98668n888989n7777797EGa456465a5456786be77475f87557668h76a77di887764jlhcd6e93h4868f75563877472579967j895ab6b73756k7608a7a587a6084677979944778966776604346476aaa57786h6665572047f75477a70f579a6663548754947035770692766498665535a8859888b746649895gal77789h7c0fHaeb7acb877a77458883305756667475544334500454344554554465366657b44356675356676865763ac48636a8685789c758528873087686867d776659a898877787895739a789b98a4266568a778487666585679645kDc57a568864566678abec6e6664808574764678747c74504596855365435574664567555457675447338747b70765556408f5438686765655576585566893745b97375456063eb79a76d638ca70458g3679h7g97a6687763206a5556b44650355665a77886960599abe7888bj36a9a873a7896575808956357a397976045a397066682658cd66687854e4858776a8df8y5j37887987be93466308635687687979557a446668564378998a8gba79a56c8b09ai0874878a93a7c8966b6659a668a85d873a505788436437878796c87ffa92459a7575347aa783b3559b88667c8586806a488645470699aa67b7390"],"3":["gInbaa9cc867Zba9c7ao4987gbe787jg86gD86e4E77555b98bb776pa26Eg96uceg4j5066652989bAb088da556b338ca8a758450c689aA46ackl84779a3jl6aab76870j9f658b8ncla7ce668a99e7990C7645lbnAahsv77XhCke589ZZ97kja8b577e49cbcbgcaj67gdkt687edfbgbha6aB6477f43ibc45ykNBa6975d56a6eihg75785p7f57755b748k79743a57788b7p5cd9ccad9d7637b995ao865v8l98686769jD6749a8aaad5880h46rfi778606857776639d550h9764927675f6466864h4958766855aa554f795Xa8y67504433988b8b7463476347786a6ab59a7680ec5b779aa6977a9cf0a9f6d60f7b6589863449e7c886365637765575d8588404a070Te68356665446h7878g48f747067506b78g684434485736580834573b09c9656537937066488FZR767Zhfea8bmjcb5cbt6aha55a45964ae536c7837d75b86e9a878586b47g8aa688dha09cd683a8eh87367a9aye9b67w66b8f6briaa5776349586f877587597q5a6625586664695332608666a6787784434e8697677600cw8sgB5z4z6487795cdcb8aA93887nik85900053000wb230KO4ab80a7a9aba97c76578s5HIqu57gip589gbh9l0did3vC78qj9458b9xS50x0u6949944ij8886f9obh0Ato099377a","bb899658306699b698f2d8afeabbf05709ab69699939ba397be449967596e644d069759995eb870b50b9436888c707ad8759937lo6766b99ec6o497568cd5879a6c670bb8e0233069jedcc38d8609a3329bf676667845654826ihf04mm78eQP78979756k84a36676aikncAhfcj9l5uk5809775556a803798606778e65b3amd8dhcjRO9j0had3aMfd4809000hmef5bd760a600h54a7987i704970700dkbne0e0f0q777639638a83b5974bb4b8a758978b77685904m959659c727354576a64kn7546677066469cf3354799e87e6884796629799c097a759979be8657ca66970889cc88798g87977a96d7578685c799540554466699599799687ehfdc9g03cceb770a9a660n003a96a95386657a74538a802609585b8ad5b89665876b8889c95754885d687966476838399a76688799c8a884776b67747797533a7684506376677657972567547b5768a7677a6568d763b860636e3f7960007775cdKca999cd6Jg7S58de43626670a8ZZd9Z8ba96875b5Nc8750c7t87878c8ba8c88e85b83ot5755b606779ad8b967098LT0969gb9kE0do6g677a9ab8k87jh4Zb458ib066075d96is0EDx9557757e9iZa9bdba8a888c838ba78ofa96ib68d877e805c9b86K0c608979c9a79Q8a660MQ87a0be7dGKAnadBrpgbZfs847t4f7c89aa5a98668n888989n7777797EGa456465a5456786be77475f87557668h76a77di887764jlhcd6e93h4868f75563877472579967j895ab6b73756k7608a7a587a6084677979944778966776604346476aaa5786655723ae0c47f75477a70f579a666354876549470357770089b77b047c6a483e9676457846877a760766c3785a885988793c7dd555564dika0550cc79b86576cai958echja7685476664554859895gal7789h70fHaeb7acb876477a774588833d364556577786e85696a86897a7625625964685758769975556577c9b566664853876563575653x4533ad66a99603686757574756a356377685749487685868775864a8943b66768765a4786766463d3677695dao576655466745676056564665a74876955a66655375565555a656578798caa807675686887607655456476946674564655k6j9676644574070065936568698688a648686509568e66465586763433235898578ab962e978687299d05c59833807987486864556664765478466545346556333506456668955a693538380d687522866a553887776566978b9a6a980a90ab79ab56b8M37f866bl6c86f5ebcm569t8444b466ekm8ba8a7F884870b7566j78579768769jJpo68378899756b7a8bJ9a8j989988b5b968776cbdFbaabb448c7464485794U76c6466345665797643386645777344647557865997964577364994654764773756673d4C6c8698bb8957bac66665674577b825559584a36568476057756a679576686c3m36495646067586544767ao8y9i09rfw48dedPWPq9c54b8053776568597905767576666566667866665747768646756874553545454568695434645643639466705686623686533646666455585a045575666747554433450045434455455445665046436466355535657b44356675356676865763ac48636a8685789c75852887308766869746957767978348577548Fxb758a958a954s87ca047748838987789b84d3b7566M76676753554865655454346766754657ea72569767dg6737ad849ab779860387D8g59424mu8e8b78856448934957689555c649a567677bba9d54756776867d776659a7778779i898877787895739a789b98a4266568a778487666585679645kDc57a568864566678aebedc6e66648085644074764678747c74504596855365435574664567555457675447338747b70765556408f5438686765655576585566893745b97375456063eb79aaa76d899697860076dkbbcb005b06ad838bc995dc7a70458g3679h7g97a6687763206a5556b44650355665a77886960599abe7888bj36a9a873a7896575808956357a397976045a397066682658cd66687854e4858776a8df8y5j37887987be93466308635687687979557a446668564378998a8gba79a56c8b09ai0874878a93a7c8966b6659a668a85d885b86736a505786876889777a86799768683586jba96d573477277a979268a5c9g358843643787876999796c87ffa92459a7575347aa783b3559b886677c077556c564763485246350885858680674645647352397543666j65085653988735569735507484632575964497398778399agd8caa4886454796780699954672a976679a9aabf67b7390dd96657599889698998a8454687988873067964466860773879088365626366626569966968989878e666b768776a7786660445665766726685457477675758b36eca648675337077a888a8b6759c6cd893600855300038499587a4789668599467766646987985686698977577b57b8945375676657365548758668b8776635778286954575365765656643766878655565804675535486a4h77868m9779488553876685635576768765435546373683c700ga80499c847977893567664"],"4":["eb870b050cjuk598606767aa44d08548454c75678e65b3am8cd8dhcjRO9jf44ad3aMfd45809000hmef5bd7a600970700dkbned0e0f0q777643a638a823b5974bb4b8a758978b776804m959659c727354576a64kn75677064335474909e87688479626229799c0097a759988g87977a98d7578685c99405544666999599799687ehf9g379727547b5768a57677a6568d763b6e3f796000acc87775cdMca999c4d6Jg7S548de43626766Z796875b5Nc8750c7t87878c8ba8c88e875b606779ad8b9670988LTb9695gb9kE0do6g6a9ab8k87jh43Zb458aic0667ada6is0EDx9557757e9iZa9dba8a8e8b86K4c46089679c9a79Q8a6MQ787aaja8b577e49cbcbdj7gdkt687ed0fbgbha6aE6477f43yNBa6975dg5785p7fCsb6c868aab9a987c76bb8957bac6666567455774b5096357a23597976045a37907066682cd6668854e4858776a89643789980a8gb2a79a56c8b09ai0874878a7c89366b6659a668a85d885b867a5056j8d5734770277a9979268a5c9g35884478769997976c87ffa92459a77575a776453975543689460b9849a80454687998569596968989878e666b7685776a77876604456657667266854574477677583438675337077a88886a8b67059cb6b768865060379945cb74399a7ac9q8ab34b33cd89a336945l0id3vC78qj9230000y6b545375676657365548758668b87766357782869545375365763787865505465800465535386a4h77868m97794885538766856d565679748775603342444004009536346054344565585ktwfhenec07ecd6065544444b0405047704743502064434055365453476546655645350553745665847925dhi58663655557446464665588dc434536545766243535674536756464756256067c47gq454B65857646670690693668943407c738acb85t44447888867785aa67953354555205b40573676a3399750a3700gf0088if8dcb9ca50jde50fek2if7f9dd585547608563366554794a47665743a949576457079b07683307774869047878005645668666540509","5bdncAhkf7H6m9l580b97fd569636756a68066377479649b695555f3cfdfvq9bpf9974li0h600hi70405946669e79be659707975dc0d5b89665876c98d53a7684506667765756860630a8ZZb8a5b83ot5577b888c838boa96ib68d77o0549c9600be7dGKAndBrpucegj5A7797668a99eXhi7kca6iac45i56aeih5567f5be774749a8a9c507f0579a66635449470cw8g20KO4a0a7785HIua7053665758856587df876568779557a4466856a933678687998358ba9636378347a83bb858686464735266j3408798969366559868498880773870852636662665b6eca65f8b8a28b804470a9c878c0855d458b38a799ij888f9obhAto9977ab89656564667438557677607e49a80830c573577633485557775604006669490uu674930687798750aa3774887575a96a59686587578i598c83a8697d678d46a90007234546"],"5":["06604066486f0c27485066586648555b9853556505553d7789454j3b7cc5ac5530c42436554300085ekn30095gfcaa5bbee0d67857745047885449446563609928b55669434667599876a77bbb8804887068476456d76566683a3779a37c78495675597t368a785676466456433b403388724899ba8acfih65554464f876766677a69v644aeb57576796664665d579695587ab4q453343i48350567699655chagk9666467B756d874a98abb87cl35755a9cebda8697ed68f6666550497f6364i0476667546655e8x5769a87767842767897848557b7866669a767768a4875693a7586386696c8ifaaf8703689459ea997777a8bba976g4800090878n588kbbkel89ci8I88e69ai7c70bxajltB99i766378e8J5gk777677c847665797486686b6h87h99Fbba5leb45J4fri77764b6640h476w8555jh953887446794464644567gbbdfbilq8538a8af6bh8d79a3gc88h566665660a7aa9566aaa44a9507668677665l7777708d888e45357a56966446644ra640777799384545678506676k8ba9b9c868522e8664cd35504e437c48996944a5746753597a99946b68666777695466305655870c7696775557b4576659878q6gg6647j8855549ba44887ca576e88645755696aa87958afd2b77287mge5f8a6ab904377g7837856a849g0bb955835777668876668565675767678e266z375l6667854556643556755436rL3976666936579676777776i5a9bnj6d77667748ambna73576489a78866c76m785787k5m68w844k80cakmekk54oq049b89b55j7da976e6e85sd66567gb65655549434466686ea54n5770688df774587r8669fbb0887p00005594ga476654678b766a48a8el7485a045660868epqn66l769078900j0006o9hc8a60e0200a832808600b846c96565666a9bc8ab97788ot84hWf34887a7b8b8a855908074667867798a77a3c6a20967c756aalljgfka7i48688b6667c6cdfcz764mgIm9Fk54b68ax8Z8f95a5nbaa978eQKyP78979756k84a38065c9ciqbja8acc887f56zoda977586d8q2AaU7j6hggMfmJl44elu959mdp8i5aigaOg6887qkdade8888n888decbai457l9468664865547ci89gvZ823f7666676aik9cKncAkf78c6a8557kbea7d957mbvHf95cd7068fb7b69bac9c9dedlpEhkcaaaAk7ceb883574yef599a786na9aaa8089aif9c9xcaLi466teag874556986b4gZHbM896C697K78vnq77u979766l7ba45c95dMh6a98787if7f40867547366688546j8aj9477996cd73550586f998abbeb635a9bm7c8ibdea397087ag466jb6k7hjakj9hh9687e6s96979b439e654c84066a994677c8593b8888c838ba78oha96ib68d77oj7555bb776pa26Eg9e4j5066652989bAgbZfsb088da556b338ca8a758450c689aA46ackl84779a47jl6a656565d497ac89aaab76870j9f65na9bb387676","f75a4990550575474554396546544dmeh0a547666d03hne08b335690b407766387736848678694077754676663646667356b07085556633935555b80a8676407635367d0b99666777d7886db8995688836844a2788550853530690xiaga7596p45486s7568566654664466y849887v66357755b7678757ica6667777787h3aF9l69sj8be276f79779o70c678b57c99bf65464k099758647g8Z7C6mm5658y769a98o54x353kb7zhqJ86479a8d7JK2446k879454b776744580a869adi7867iyr70757856b007747667596387653666b78786655564566668845364456555578767497646566476645577675689d476766546548555555565665566767776455666666755636bc6557577h8987673977637899964537686ojjca5650640888999p5ea459f0h00d054757687976a7664767e346667676766ajjcd46650993b7547866a977656755466854666656566677566666889fe77657keh58d889349969879c889ada558777b8hhc654477649aai6c9200b45ihf09576788achhha76mcj9lbdc0akb6Bg6ylz9bb84474498u76cb9hG8399ZbDx955775e9iZa9dba8a8e80549c9b86Kbe787gg86e3E7b986ucg8437t94af75a588cla7c568n77cG7a645l"],"6":["9c0756499b464776650000559f05709995e0000hkea9lo0n07c5r50yc3yg489ic9acc7644567746564846607h88684874d57c49dde8777787a80b5546656076aa85b99898844656025a8g4756644655766a666856786gh56ab5746573889c66477804999794544656886565a66780875476750357778557ac77548f98d6bb5676065346645508866995097000568456kb7af7747b87e3887g6ehic69950654457766667c6c49adfcz7090487a9964mgIm9Fk54b68ax8Z8f95a5nbaa978eQKyP78979756k84a38065c9ciqbja8acc887f56zoda977586d8q2Aa8acU7j6hggMfmJl44elu959mdp8i5aigaOg6887qkdade8888n888decbai457l9468664865547ci89gvZ823f7666676aik9cKncAkf78c6a8557kbea7d957mbvHf95cd7068fb7b69bac9c9dedlpEhkcaaaAk7ceb883574xef599a786na9aaa8089aif9c9xcaLi466teag874556986b4gZHbM896C697K7877u97964cMh6a98787i86754736844743497eb635a9bm7c8ibdeahh9687e6s96979b439e654c84066a994677c85938a7758bddcb89757b488bca9cl0f0cc86Zb8888c838ba78oha96ib68d77obe787jg86gD86e3E77555b98bb776pa26Eg96ue4j5066652989bAgbZfsb088da556b338ca8a758450c689aA46ackl84779ajl6aab76870j9f658b8nclac668a99e79945lbnAahsv77XhCje589ZZ97kja8b577e49cbcbecaj67gdkt687ed0fbgbha6aB6477f43iac45yiNBa6975d56aeg5785p7fb083a6476a5a6a57778897p5ad80cc6d9d7637b998v8l98686769jD6749a8a9ac588046rfi7786068577739d0h9764967a5Xy5a885988788b8476a6ab59a76893c50ec7dd5b779aa6977a9cf0555564e8dika550550cc769b86576cai958ec6hja76854766645548509895gal77789h7ce0fHaeb7acb87664776d364556577786e85696a8687970a36977696625676563565x57d8588404a507Te06FZR667heea8bma55a45964ae536c7836bMdac85789c575g59424mu8e8b584389349567689555c6776867d776466599a977783779i789887778789575739a789b98a4266568a778487666585679645kDc57a568864566678a6e6677747c74504597685536543557466456755545786754473387437b73065554765557635855668937345b737545606eb78g33679h760687763206a555356b844650355665a778869605929abe76888bj36a9a8997976045a37907066682658cd6668e4858776a8df8y7a8b97a848Rh79857a9778807N8aZ7Cs876llj8f8778aib8a8796778896a86irbs87if9halkc9kBybvnlad996b7a6jf68d8c69pfkhpgd97bef6dKc9Jge977g987jh7ix989bKc99M07dBg9f779ab8nl89n7797ahae77688hh9f76877ac70c","366bb5c73644356549885eaadb84a4760046599978hfdab09ab66b449967596b87b5079hlk58d88e77893499698a79c557786699687a9ca6436758385565658666746668648579977787a9777a685787a555554a9i6c7crgb9200b45ihf0957678hhha76mcj9lbdc0akb6Bg6ylz9bbvnq76l7ba595df7f06688u6chG88j8950586f998abb397087akj9ir9bb09b0a55ac996a4ad906696baSb8a8886bpdbdd8f0p0g87ehf007773627667a8ZZba97d9aZbZbDx955775e9iZa9dba8a8e80549c9b86KdBrp8gcg8437t94af75a547656565ac89aa75a9b668n89ne7777797EGC7a6ih4565a546675be774773h4775587556k387777k587a6467796974657766043445ao6586h66655723ae0f75477a70666c57827675f66864h58766855aa55fa867504339b7463476378a7f7b6589863449a77458883525964685754a67863856666485387534577655683566446h70576537baa98640a90ab8ab58jc2b56ah837f86775b6ekm87586576346366885288ea7b80387D87856449a567677bb9d54756ebedc6480857464687608f43868665939a76d838dc045g97a873a708956357a378545j7887956c09ai067b730d"]};
ALTURAS[7]=ALTURAS[6];ALTURAS[8]=ALTURAS[2];ALTURAS[10]=ALTURAS[6];function altN(q,i){const a=ALTURAS[CIR.id?CIR.id-1:CI];return a&&a[q][i]?'0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'.indexOf(a[q][i]):0};
// ===== Benjamin Constant com três pistas em toda a extensão (só no Kart 3D) =====
// Onde a rua do Kart era mais estreita, o asfalto alarga e a calçada, as paredes e os prédios recuam juntos.
const BENJA={ini:0,fim:534,pista:6.05,calc:2.15,recuo:[[1,424.5,456,3.2],[1,456,477.8,.3],[1,477.8,499,1.8],[-1,353,431,.7],[-1,474,493,.7]],paradas:[58,264,406]};
function benjaRecuo(s,sd){for(const r of BENJA.recuo)if(r[0]===sd&&s>=r[1]&&s<r[2])return r[3];return 0}
function benjaLarga(){if(!Q3.on())return;
  // sem mureta na frente da Benoit e da Essência
  for(const [a,b]of[[386,399],[1395,1405]])for(let i=a/DS|0;i*DS<=b;i++)if(TRA[i]===1)TRA[i]=0;
  for(let i=0;i<N;i++){const s=i*DS;if(s>BENJA.fim)break;
  const k=Math.min(1,s/12,(BENJA.fim-s)/10),h=Math.max(HWA[i],HWA[i]+(BENJA.pista-HWA[i])*k);HWA[i]=h;
  WLA[i]=Math.max(WLA[i]+benjaRecuo(s,-1),h+BENJA.calc*Math.max(.8,k));WRA[i]=Math.max(WRA[i]+benjaRecuo(s,1),h+BENJA.calc*Math.max(.8,k));
  for(const p of BENJA.paradas)if(Math.abs(s-p)<5){WRA[i]=Math.min(WRA[i],h+BENJA.calc+.1);TRA[i]=0}}}
// prédio inteiro recua junto, sem entortar
function benjaCaixas(B){if(!Q3.on())return;for(let i=B.length-1;i>=0;i--){const b=B[i];
    // sai a parada pintada (agora é um abrigo em 3D) e as torres inventadas no fim das ruas (agora o horizonte é o do mapa)
    if(b.art==='stop'||b.far||b.s0===undefined&&b.h>=30){B.splice(i,1);continue}
    if(b.s0===undefined||b.s0>BENJA.fim)continue;const m=(b.s0+b.s1)/2,sd=b.sd||1,r=benjaRecuo(m,sd);if(!r)continue;const j=idxOf(m),nx=-TNY[j]*sd*r,ny=TNX[j]*sd*r;for(let k=0;k<8;k+=2){b.q[k]+=nx;b.q[k+1]+=ny}}}
// Circuito do centro inteiro, só no 3D: prédio por prédio, pelos dois lados, na ordem da corrida.
// Fontes: fotos do Mapillary (autores santamariense, 21/02/2024, e sulriograndense, 25/04 e 04/06/2023, CC BY-SA 4.0)
// e a lista de 127 pontos do circuito. As fotos não entram no jogo: tudo aqui é desenho, em metros, como em quadra.js.
// ===== peças de fachada (c = pincéis de q3Pinta) =====
const Z3={
  txt:(c,t,x,z,a,b,cor,ft,k)=>{if(Q3R&&Q3R.u)for(let i=Q3R.u.length-1;i>=0&&i>Q3R.u.length-30;i--){const q=Q3R.u[i],u=x+a/2,w=z+b/2;if(u>q[0]&&u<q[0]+q[2]&&w>q[1]&&w<q[1]+q[3]&&q[2]>.8&&q[3]>.3){if(q[3]<1.9)q3F(...q,.34);break}}const{g,h,kx,ky}=c;let sz=b*(k||.62)*ky;g.font=(ft||'bold')+' '+sz+'px sans-serif';const m=g.measureText(t).width,mx=a*.92*kx;if(m>mx)sz*=mx/m;g.font=(ft||'bold')+' '+sz+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=cor;g.fillText(t,(x+a/2)*kx,h-(z+b/2)*ky)},
  // parede com degradê leve, manchas e rodapé
  par:(c,a,b,q)=>{const{D,S,R,W,H}=c;D(a,b||a,0,0,W,H);S(0,0,W,H,q==null?Math.round(W*.7):q);R('rgba(40,40,40,.28)',0,0,W,.25)},
  // fileira de janelas
  jan:(c,x0,x1,z,n,a,b,o={})=>{const p=(x1-x0)/n;for(let i=0;i<n;i++){const x=x0+p*i+(p-a)/2;if(o.fora&&o.fora.includes(i))continue;if(o.t==='J')c.J(x,z,a,b,((i*7+z*3|0)%5)/6);else c.V(x,z,a,b,o);if(o.peit)c.R(o.peit,x-.1,z-.14,a+.2,.1);if(o.ac&&(i+(z|0))%o.ac===0)Z3.ar(c,x+a*.2,z-.85)}},
  gr:(c,x0,x1,z0,dz,nz,n,a,b,o)=>{for(let k=0;k<nz;k++)Z3.jan(c,x0,x1,z0+k*dz,n,a,b,o)},
  ar:({R,O},x,z)=>{q3F(x,z,.85,.6,.32);R('rgba(0,0,0,.3)',x+.05,z-.08,.9,.62);R('#e4e4e0',x,z,.85,.6);O('#8d9294',x+.34,z+.3,.23);O('#c6caca',x+.34,z+.3,.09);R('#b2b4b2',x+.66,z+.08,.13,.44)},
  // vitrine: vidro escuro com luz e silhuetas de produtos
  vit:(c,x,z,a,b,n,o={})=>{c.V(x,z,a,b,{m:o.m||'#24282b',n:n||3,a:o.a||'#7e959e',b:o.b||'#1d2528'});q3F(x,z,a,b,-.55);const q=o.q||['#c8b48c','#8a9aa8','#d8d2c4','#a05a48'];if(!o.lisa)for(let i=0;i<a*1.6;i++)c.R(q[i%q.length],x+.2+i*.62*(a-.5)/(a),z+.08,.24,b*(.22+((i*37)%7)*.055));for(let i=.6;i<a;i+=1.5)c.R('rgba(255,244,214,.55)',x+i,z+b-.28,.5,.08)},
  por:({R},x,a,h,cor,m)=>{q3F(x,0,a,h,-.4);R(m||'#2a2624',x-.08,0,a+.16,h+.08);R(cor,x,0,a,h);R('rgba(0,0,0,.25)',x+a/2-.02,0,.04,h);R('#d8c890',x+a*.4,h*.45,.06,.14)},
  gar:({R},x,a,h,cor)=>{q3F(x,0,a,h,-.3);R('rgba(0,0,0,.45)',x-.07,0,a+.14,h+.07);R(cor||'#b9bcbc',x,0,a,h);for(let z=.12;z<h;z+=.16)R('rgba(0,0,0,.16)',x,z,a,.03)},
  tij:({R,D},x,z,a,b,c1='#a2583a',c2='#8a4527')=>{D(c1,c2,x,z,a,b);for(let q=z,i=0;q<z+b;q+=.17,i++){R('rgba(60,24,12,.24)',x,q,a,.03);for(let u=x+(i&1)*.2;u<x+a;u+=.42)R('rgba(60,24,12,.17)',u,q,.03,.17)}},
  rip:({R},x,z,a,b,c1,c2,p=.24,v)=>{R(c1,x,z,a,b);if(v)for(let u=x;u<x+a;u+=p)R(c2,u,z,p*.42,b);else for(let u=z;u<z+b;u+=p)R(c2,x,u,a,p*.42)},
  ped:({R,O},x,z,a,b,cs=['#b8a78c','#a08d74','#c9bba2','#8d7c66'])=>{R('#6d6254',x,z,a,b);let i=0;for(let q=z+.02;q<z+b-.1;q+=.3)for(let u=x+(i%2)*.2;u<x+a-.1;u+=.5+((i*13)%5)*.06){R(cs[(i*7+3)%cs.length],u,q,Math.min(.44+((i*13)%5)*.06,x+a-u),.26);i++}},
  sac:({R,D},x,z,a,cor,h=1,vid)=>{R('rgba(0,0,0,.45)',x,z+h,a,1.25);if(vid)D(cor,'rgba(60,90,100,.9)',x,z,a,h);else R(cor,x,z,a,h);R('rgba(255,255,255,.35)',x,z+h-.07,a,.07);R('rgba(0,0,0,.35)',x,z-.12,a,.12)},
  gra:({R},x,z,a,b,cor,p=.16)=>{for(let u=x;u<x+a;u+=p)R(cor,u,z,.045,b);R(cor,x,z+b-.07,a,.07);R(cor,x,z+.08,a,.07)},
  tol:({R},x,z,a,b,c1,c2)=>{R('rgba(0,0,0,.35)',x,z-.3,a,.3);R(c1,x,z,a,b);if(c2)for(let u=x;u<x+a;u+=.8)R(c2,u,z,Math.min(.4,x+a-u),b);R('rgba(255,255,255,.2)',x,z+b*.8,a,b*.2)},
  limpa:({g})=>{const m=g.getTransform();if(!m.e&&!m.f&&!g.nu3)g.clearRect(0,0,g.canvas.width,g.canvas.height)}};
// placa com texto que se ajusta: [x,z,largura,altura,fundo,texto,cor,fonte]; linhas extras: [texto,fração z,fração altura,cor]
const L3=(x,z,a,b,bg,t,cor,ft,ex)=>{const f=c=>{const{R,W,H}=c;if(bg)R(bg,0,0,W,H);if(bg)R('rgba(0,0,0,.18)',0,0,W,.04);const l=ex||[];if(t)Z3.txt(c,t,0,l.length?H*.3:0,W,l.length?H*.7:H,cor,ft);for(const[tt,fz,fh,cc,fo]of l)Z3.txt(c,tt,0,H*fz,W,H*fh,cc||cor,fo||'bold',.8);if(typeof t==='function')t(c)};f.nu=!bg;return[x,z,a,b,f]};
const X3=(x,z,a,b,fn)=>[x,z,a,b,fn];
/* placas com Z3.limpa: não apagam a parede já pintada atrás */
const VELHAS=[[112,1],[163,1],[182,1],[242.5,1],[268,-1],[291.5,-1],[287.5,1],[950,-1],[961,1]];
const FICAM3=['LEBIS','ED. ESFINGE'];
function centroTira(B){for(let i=B.length-1;i>=0;i--)if(!B[i].far&&VELHAS.some(v=>v[0]===B[i].s0&&v[1]===B[i].sd))B.splice(i,1)}
function centro3D(B,C){
  const grade=(n,s0,s1,d0,d1,h,base,cor,mb)=>C(n,s0,s1,d0,d1,.22,{h,col:base||'#999',tr:1,ca:.01},c=>{Z3.limpa(c);const{R,W,H}=c,b=mb||0;if(b){if(base==='pedra')Z3.ped(c,0,0,W,b);else if(base==='tijolo')Z3.tij(c,0,0,W,b);else{R(base,0,0,W,b);c.S(0,0,W,b,W|0)}R('rgba(255,255,255,.3)',0,b-.06,W,.06)}if(H>b+.2){Z3.gra(c,0,b,W,H-b,cor);for(let x=0;x<W;x+=2.6)R(cor,x,0,.12,H)}});
  const muro=(n,s0,s1,d0,d1,h,cor,fn)=>C(n,s0,s1,d0,d1,.3,{h,col:cor,laje:1},c=>{Z3.par(c,cor,cor);c.R('rgba(255,255,255,.22)',0,c.H-.12,c.W,.12);if(fn)fn(c)},c=>Z3.par(c,cor));
  const chao=(n,s0,s1,d0,d1,dep,h,cor)=>{const f=c=>{Z3.par(c,cor||'#b0aba0');for(let z=.17;z<c.H;z+=.17)c.R('rgba(0,0,0,.22)',0,z,c.W,.03)};C(n,s0,s1,d0,d1,dep,{h,col:cor||'#b0aba0',laje:1},f,f)};
  const casa=(n,s0,s1,d,dep,h,cor,fn,telha=0)=>C(n,s0,s1,d,d,dep,{h,col:cor,telha},c=>{Z3.par(c,cor);if(fn)fn(c);else Z3.jan(c,.6,c.W-.6,1,Math.max(2,c.W/3.4|0),1.3,1.4,{m:'#f4f4f0'})},c=>{Z3.par(c,cor);Z3.jan(c,.6,c.W-.6,1,Math.max(1,c.W/4.5|0),1.2,1.3,{m:'#f4f4f0'})});
  const lat=(cor,nz,z0,dz,n,o={})=>c=>{Z3.par(c,cor);if(nz)Z3.gr(c,.8,c.W-.8,z0,dz,nz,n||3,o.a||1.2,o.b||1.2,{m:'#e9e9e4',...o})};
  centroBenjamin({B,C,grade,muro,chao,casa,lat});
  // 34 praça da esquina: muro de pedra e grade branca
  grade('i34a',489.2,503,-8.35,-8.35,1.85,'pedra','#e2e4e2',.8);grade('i34b',503,516.4,-8.35,-8.35,1.85,'pedra','#e2e4e2',.8);
  // 35 Tudo em Grãos e Master Farma, até a esquina
  C('i35a',518.1,521.4,11.2,11.4,8,{h:5.4,col:'#c8302a',laje:1},c=>{const{R,W}=c;R('#d0342c',0,0,W,5.4);R('#6a6e70',0,5.1,W,.3);R('#5a2a20',0,0,W,2.95);Z3.vit(c,.3,.15,W-.6,2.6,2,{q:['#c87a30','#e8dcc0','#6a3a20']})},null,[L3(.1,3.1,3.1,1.85,'#d83a2c','Tudo em Sementes','#fff','italic bold')]);
  C('i35m',521.6,527,11.4,11.4,8,{h:5.6,col:'#1f7a4a',laje:1},c=>{const{R,W}=c;R('#f0f2ef',0,0,W,5.6);R('#1f8a50',0,3,W,2.1);R('#f2c21c',0,2.95,W,.12);Z3.vit(c,.3,.15,W-.6,2.6,3,{m:'#e8ece9',q:['#3aa060','#f4f4f2','#c8202a']})},c=>{const{R,W}=c;R('#f0f2ef',0,0,W,5.6);R('#1f8a50',0,3,W,2.1);Z3.vit(c,.5,.15,W-1,2.6,4,{m:'#e8ece9',q:['#3aa060','#f4f4f2']})},[L3(.3,3.25,4.7,1.6,'#1f8a50','Master Farma','#fff')]);
  // 24 placa vertical da Unicred na lateral do prédio das sacadas
  C('i24u',427.95,428.2,6.6,6.6,2.6,{h:10.4,zb:3.8,col:'#0f6a5a',laje:1},c=>c.R('#0f6a5a',0,0,c.W,c.H),c=>{c.D('#138a74','#0c5a4c',0,0,c.W,c.H);'MULTICRED'.split('').forEach((t,i)=>Z3.txt(c,t,.5,5.6-i*.86,1.6,.8,'#fff'))});
  if(typeof centroAlberto==='function')centroAlberto({B,C,grade,muro,chao,casa,lat});
  if(typeof centroBento==='function')centroBento({B,C,grade,muro,chao,casa,lat});
  if(typeof centroJulio==='function')centroJulio({B,C,grade,muro,chao,casa,lat})}
// ===== Benjamin Constant, da curva da largada até a rua do hospital =====
function centroBenjamin({B,C,grade,muro,chao,casa,lat}){
  // 121 centro comercial da ponta, lado da Benjamin: módulos bege inclinados e a Norma
  C('i121',9,45,-11.2,-14.4,4.5,{h:7.6,col:'#d3cbbb',laje:1},c=>{const{R,P,W,H}=c;Z3.par(c,'#d8d0c0','#cbc2b1');const n=6,p=W/n;for(let i=0;i<n;i++){const x=i*p;P('#c2b8a5',x+.2,3.4,x+p-.2,3.4,x+p-.2,H-.3,x+.2,H-1.2);P('#e6dfd0',x+.35,3.6,x+p*.5,3.6,x+p*.5,H-.95,x+.35,H-1.25);c.V(x+p*.56,3.9,p*.36,2.2,{m:'#4a4640',n:2});Z3.vit(c,x+.3,.1,p-.6,2.6,3);R('#8f8676',x-.08,0,.16,H)}R('#b5ab98',0,2.9,W,.35)},lat('#cfc6b4'),
    [L3(6.6,3.35,5.2,1.5,'#ee7a22','REGRA','#fff'),L3(18.6,3.35,5.2,1.5,'#ee7a22','REGRA','#fff',null,[['CASA E DECORAÇÃO',.06,.24,'#fff']]),L3(30,3.45,4.8,1.2,'#f4f1ea','VALEIRO','#c8202a')]);
  // 122 terreno das casas antigas: muro de pedra branca com grade, árvores e casas
  grade('i122a',29,54,11.4,11.9,2.15,'pedra','#f1f1ee',.75);grade('i122b',54,79.5,11.9,10.3,2.15,'pedra','#f1f1ee',.75);
  casa('i122c',32,42,20,9,4.3,'#d9d6cc');casa('i122d',50,63,18.5,11,4.6,'#e4dccb',c=>{Z3.jan(c,.8,c.W-3,1,2,1.8,1.7,{m:'#fbfbf8',n:3});c.P('#e4dccb',c.W-4,0,c.W,0,c.W,4.4,c.W-4,4.4);c.V(c.W-3,1,2,2,{m:'#fff',n:3});Z3.tij(c,c.W-3.2,0,2.4,.9)});casa('i122e',69,79,19.5,9,4,'#c9c3b4');
  // 124 prédio branco do Instituto Mix e da Fundef
  C('i124',81,104.6,9.9,9.9,24,{h:14.6,col:'#eceae6',laje:1},c=>{const{R,V,D,O,W,H}=c;Z3.par(c,'#f1efec','#dfddd9');R('#cfcdc9',0,H-.35,W,.35);
    Z3.jan(c,.4,8.8,12.3,3,2.4,1.5,{m:'#33373a',n:3,a:'#6e7d84',b:'#2c3438'});Z3.jan(c,W-9.5,W-.4,12.3,3,2.5,1.5,{m:'#33373a',n:3,a:'#6e7d84',b:'#2c3438'});
    const an=['#e8b820','#a8352c','#d9a51c','#7a2a88','#2f8fd0','#c94a30','#b04038','#e0c040'];for(const[z,k]of[[9.95,0],[7.75,3]])for(const[x0,x1,q]of[[.4,W*.42,3],[W*.56,W-.4,3]])for(let i=0;i<q;i++){const a=(x1-x0)/q-.35,x=x0+i*(x1-x0)/q+.15;R('#33373a',x-.07,z-.07,a+.14,1.74);R(an[(i+k+(x0>5?2:0))%8],x,z,a,1.6);O('#e8c8a8',x+a*.22,z+.85,.28,.4);R('rgba(255,255,255,.85)',x+a*.45,z+1.05,a*.45,.16);R('rgba(255,255,255,.7)',x+a*.45,z+.7,a*.35,.12);R('#33373a',x+a/2-.03,z,.06,1.6)}
    D('#8d8f90','#5d6062',W*.445,7.6,W*.1,4.3);Z3.ar(c,W*.46,10);Z3.ar(c,W*.46,8);
    R('#b9433a',0,5.95,W,1.55);R('#f4f4f2',0,4.35,W,1.6);for(let i=0;i<6;i++){const x=.3+i*(W-.6)/6;R('#dfe6ec',x,4.45,(W-.6)/6-.3,1.4);O(['#8a5a3a','#3a4048','#1f3f9a','#c8a080','#4a5a68','#e0b090'][i],x+1,5.1,.5,.45);R('#1f3f9a',x+1.9,4.95,1.3,.14)}
    R('#1f2f7a',0,2.95,W,1.4);for(let x=W*.38;x<W*.68;x+=.32)for(let z=3.1;z<4.3;z+=.3)O('#c9d4ee',x,z,.1);O('#c4c8cc',W*.6,3.6,1.1);O('#e9ecee',W*.6,3.6,.8);
    R('#e9e7e3',0,0,W,2.95);Z3.gar(c,.6,4,2.6,'#a9adad');R('#1b2a6e',6,.6,4.2,1.9);R('#1b2a6e',10.8,.5,3.4,2.1);for(let i=0;i<5;i++)R('#c8d2ee',11.1,.75+i*.34,2.6,.14);Z3.vit(c,W-8.4,.15,3.4,2.5,2);R('#4a4e52',W-4.4,0,3.8,2.6);R('#1f2022',W-4.1,0,1.5,2.4)},lat('#dcdad6',3,4.8,3.4,4),
    [L3(8.4,6.05,6.4,1.35,null,'INSTITUTO MESCLA','#fff',null,[['DE PROFISSÕES',.02,.3,'#fff']]),X3(6.6,6.1,1.5,1.3,({O,T})=>{O('#f2b01c',.75,.65,.68,.6);T('im',.75,.6,.8,'#fff')}),L3(3.2,3.1,4.4,1.05,null,'FUNDEF','#fff'),L3(6.1,1,4,1.1,null,'FUNDEF','#fff'),L3(16.8,3.1,4.4,1.05,null,'FUNDEF','#fff')]);
  // 126 Diamond Center: base preta com lojas, moldura no terraço e torre de vidro escuro
  C('i126b',118.4,133.4,17.5,17.5,20,{h:35,col:'#1d2a30',laje:1},c=>{const{R,D,P,W,H}=c;D('#7fa9b8','#1a2a32',0,0,W,H);P('rgba(255,255,255,.22)',2,H,9,H,W*.7,6,W*.45,6);P('rgba(255,255,255,.16)',W*.7,H,W*.85,H,W,18,W,12);for(let z=0;z<H;z+=1.75)R('rgba(8,14,18,.55)',0,z,W,.06);for(let x=0;x<W;x+=1.6)R('rgba(8,14,18,.45)',x,0,.05,H);R('#101416',W*.62,0,1.2,H);for(const[x,z]of[[3,22],[7,15],[11,27],[12,18]])P('#0d1214',x,z,x+1.1,z+.2,x+1.3,z+1.4,x+.1,z+1.2)},c=>{c.D('#6b8f9c','#17242b',0,0,c.W,c.H);for(let z=0;z<c.H;z+=1.75)c.R('rgba(8,14,18,.55)',0,z,c.W,.06);for(let x=0;x<c.W;x+=1.6)c.R('rgba(8,14,18,.45)',x,0,.05,c.H)});
  C('i126',106.4,133.6,12.4,12.4,24,{h:6.4,col:'#191c1f',laje:1},c=>{const{R,O,W}=c;R('#191c1f',0,0,W,6.4);R('#2a2e32',0,4.9,W,1.5);R('#0d0f11',0,4.8,W,.12);const n=4,p=W/n;for(let i=0;i<n;i++){const x=i*p;Z3.vit(c,x+.35,.6,p-.7,2.6,3,{a:'#6f8a94'});R('#0f1113',x,.0,.3,4.9)}Z3.vit(c,p*1+.4,3.3,p-.8,1.4,3,{lisa:1,a:'#8fb0bc',b:'#52707c'});R('#7d5aa0',p*2+.8,3.3,p-1.6,1.4);O('#c9b8e8',p*2+3.2,4,.6,.45);R('#4c5054',0,0,W,.6);Z3.gra(c,0,.6,W,.9,'#c9cccd',1.2)},c=>{Z3.par(c,'#1b1e21');for(let i=0;i<3;i++)Z3.vit(c,1+i*7.4,.6,6.4,3.6,4,{a:'#6f8a94'})},
    [L3(5,5.15,13,.95,null,'O  DIAMOND CENTER','#d8dcde','normal'),L3(.6,3.3,5,.9,'#111315','brito','#f4f4f4'),L3(7,1.9,2.8,.7,null,'LIVE!','#fff'),L3(13.6,2.1,2.2,1,'#111315','Pz','#fff'),L3(20.6,3.25,5.6,1.4,'#1a2c6a','BASE','#fff',null,[['IMÓVEIS',.05,.28,'#fff']]),L3(7.2,3.3,5.2,1,'#141618','Usaflex','#fff')]);
  C('i126m',107,120,12.5,12.5,5,{h:11.4,zb:6.4,col:'#14171a',tr:1,ca:.01,vaz:1},c=>{Z3.limpa(c);const{R,D,W,H}=c;R('#14171a',0,0,W,.5);R('#14171a',0,H-.9,W,.9);R('#14171a',0,0,.9,H);R('#14171a',W-.9,0,.9,H);D('rgba(150,190,200,.5)','rgba(60,90,100,.6)',.9,.5,W-1.8,1.1)},c=>{Z3.limpa(c);const{R,W,H}=c;R('#14171a',0,H-.9,W,.9);R('#14171a',0,0,.9,H);R('#14171a',W-.9,0,.9,H);R('#14171a',0,0,W,.5)});
  // 1 torre de vidro azul com faixas brancas, escadaria e pilares altos
  C('i1',151,187,18,18,20,{h:40,col:'#e9ecee',laje:1},c=>{const{R,D,P,W,H}=c;D('#8fb8ea','#2a4f8e',0,7,W,H-7);P('rgba(255,255,255,.4)',5,H,14,H,W*.8,14,W*.62,14);P('rgba(255,255,255,.22)',W*.75,H,W*.9,H,W,26,W,20);for(let z=7;z<H;z+=3.3){R('#f2f4f5',W*.38,z,W*.62,.42);R('rgba(20,40,80,.4)',0,z+1.7,W,.05)}for(let x=0;x<W;x+=1.5)R('rgba(20,40,80,.38)',x,7,.05,H-7);
     for(let k=0;k<4;k++){R('#f4f6f7',0,9+k*3.6,W*(.36-k*.03),1.5);D('#5f8fd4','#24468a',0,10.5+k*3.6,W*(.36-k*.03),2.1)}R('#eef1f2',0,25,W*.24,H-25);for(let z=26;z<H-2;z+=3)Z3.jan(c,0,W*.24,z,3,1.5,1.5,{m:'#dfe4e6'});R('#f6f8f9',0,H-.6,W,.6);
     D('#6d8792','#1d2a30',0,0,W,7);for(let x=.8;x<W;x+=1.7)R('#2b3338',x,0,.08,7);for(const x of[0,6.5,13,21,28,W-1.5])R('#f0f3f4',x,0,1.4,7);R('#dfe4e6',0,6.6,W,.5)},c=>{const{R,W,H}=c;Z3.par(c,'#e2e5e7','#cdd1d4');for(let z=9;z<H-2;z+=3.3)Z3.jan(c,W*.55,W-.8,z,3,1.6,1.4,{m:'#c9ced2'});R('#f4f6f7',0,H-.6,W,.6)});
  chao('i1e',152,186,13.4,13.4,4.8,.68,'#c4beb2');C('i1b',163.4,164.6,12.9,12.9,.15,{h:3.3,col:'#2a6fc0',laje:1},({R,T,W,H})=>{R('#2a6fc0',0,0,W,H);for(let i=0;i<5;i++)R('#dfe9f6',.3,.7+i*.45,.6,.14)});
  // 3 loja de telha metálica com o triângulo laranja
  C('i3',189.6,200.4,10.7,10.7,15,{h:5.2,col:'#d4d7d9',laje:1},c=>{const{R,P,O,W,H}=c;R('#c9ccd0',0,0,W,H);Z3.rip(c,0,2.7,W,2.5,'#c2c6ca','#e6e8ea',.32,1);P('#e2603a',W*.42,2.7,W*.72,2.7,W*.72,5.2);P('#ee8a5a',W*.42,2.7,W*.72,2.7,W*.72,3.6);O('#f2f2f0',W*.84,4.3,.95,.75);for(const[a,b,k]of[[-.3,.2,'#f2a51c'],[.3,.25,'#2f9ad0'],[0,-.25,'#3aa060'],[-.1,.35,'#e2404a']])O(k,W*.84+a,4.3+b,.34,.3);R('#8d8f90',0,0,W,2.7);R('#e2e2de',.2,.1,W-.4,2.5);Z3.vit(c,.5,.4,3,1.9,2,{q:['#f2c21c','#e2404a','#2f9ad0','#3aa060']});Z3.vit(c,3.9,.4,3,1.9,2,{q:['#2f9ad0','#f2a51c','#e8e8e4']});R('#5a3a78',7.4,.1,.5,2.4);Z3.por(c,8.3,1.6,2.3,'#6d8790')},lat('#b9bcbe'),[L3(6.9,2.9,3.6,.85,null,'Suel Tintas','#5a6268','italic bold')]);
  // 4 Sorvebom
  C('i4',201.6,219.6,8.9,8.9,11,{h:4.9,col:'#ece9e4',laje:1},c=>{const{R,D,W,H}=c;R('#ece9e4',0,0,W,H);D('#dd3140','#bc1f30',0,2.95,W,1.95);R('#e23a86',0,2.95,W*.32,1.95);R('#f6d8dc',0,2.9,W,.08);for(const[x,a]of[[.5,4.6],[5.5,5.6],[11.5,3.4]])Z3.vit(c,x,.75,a,2.05,Math.round(a/1.2),{m:'#efece6',q:['#e23a86','#f2c21c','#f4f4f2','#8ad0c8']});Z3.por(c,15.6,1.7,2.4,'#7f979f','#efece6')},c=>{const{R,W,H}=c;R('#ece9e4',0,0,W,H);R('#c92436',0,2.95,W,1.95);Z3.vit(c,.6,.75,4.4,2.05,3,{m:'#efece6'})},
    [L3(.4,3.1,5,1.6,null,'Sorvetes','#fff','italic bold'),L3(6.3,3.1,10.5,1.5,null,'SORVETE · PICOLÉ · AÇAÍ · MILKSHAKE','#fff',null,[['BUFFET E LOJA DE FÁBRICA',.05,.32,'#fff']])]);
  casa('i4c',221.5,234,14,9,4.4,'#e9e8e2');
  // 5 prédio antigo da Unimed: quatro andares com grade branca de janelas
  C('i5',241.5,257.6,11.2,11.2,22,{h:17,col:'#eceeed',laje:1},c=>{const{R,D,W,H}=c;Z3.par(c,'#eef0ee','#dcdedc');for(let k=0;k<4;k++){const z=1.1+k*3.9+(k?.3:0);D('#6f8288','#28343a',0,z,W,2.5);for(let x=0;x<W;x+=1.15){R('#f6f7f6',x,z-.4,.34,3.4);R('#b9bdbb',x+.34,z-.4,.07,3.4)}R('#f6f7f6',0,z+1.2,W,.2)}R('#f8f9f8',0,H-.7,W,.7);R('#c9ccca',0,4.3,W,.35)},lat('#e4e6e4',4,1.4,3.95,4),[]);
  // 7 base cinza da Unimed (item mantido): a mesma pintura de antes, na frente do prédio novo
  {q3Caixa(B,241.8,257.3,10.6,10.6,.55,{h:5.5,col:'#d4d0c8',laje:1,art:'unient'})}
  // 11 Personallis: volume de concreto claro na frente e a torre escura em faixas
  C('i11',286.6,303.6,13.2,13.2,20,{h:27,col:'#4b4d50',laje:1},c=>{const{R,D,W,H}=c;R('#4b4d50',0,0,W,H);for(let z=8.4;z<H-1;z+=3){D('#5f7078','#23292d',0,z+1.05,W,1.65);for(let x=0;x<W;x+=1.4)R('#2c2f31',x,z+1.05,.07,1.65);R('#5b5e61',0,z,W,1.05);R('#6d7073',0,z+.95,W,.1)}for(const[x,z]of[[3,11.2],[4.2,11.2],[8,14.2],[9.3,14.2],[13,11.2],[5,17.2],[6.3,17.2],[11,20.2],[14,17.3],[2,20.2],[15,23.1]])Z3.ar(c,x,z)},lat('#46484b',6,9.4,3,6,{m:'#3a3d40'}));
  C('i11b',286.4,303.8,11.5,11.5,2,{h:8.2,col:'#b7b6b1',laje:1},c=>{const{R,D,W,H}=c;Z3.par(c,'#bdbcb7','#a3a29d',22);D('#59676d','#262d31',2.6,5,W-4,1.5);for(let x=2.6;x<W-1.4;x+=1.2)R('#33383a',x,5,.07,1.5);for(const x of[1.5,7,10.6,11.8,14.5])Z3.ar(c,x,6.75);R('#8f8e89',0,3.75,W,.3);R('#2b2d2f',0,0,W,3.75);Z3.vit(c,.5,.35,2.6,2.3,2);Z3.vit(c,3.5,.35,4.2,2.3,3);Z3.vit(c,8.6,.1,2.6,2.6,2);Z3.vit(c,11.6,.1,2.4,2.6,2);Z3.rip(c,12.6,2.85,4.2,.8,'#b08a3a','#8a6826',.2,1);Z3.vit(c,14.3,.1,2.7,2.6,2)},c=>Z3.par(c,'#a9a8a3'),
    [L3(3.2,2.8,4.8,.8,'#4a4d50','PERSONALIS','#f0f0ee','normal'),L3(8.7,2.85,3.2,.7,'#1a1b1d','SAPO.COM','#fff'),L3(12.7,2.95,4,.6,null,'LAR DOS ÓCULOS','#fff')]);
  // 13 Diamond Tower: vidro azul, faixas bege, marquise de madeira
  C('i13',312.4,335,12.6,12.6,26,{h:37,col:'#2f4f7e',laje:1},c=>{const{R,D,P,W,H}=c;D('#8fb4dc','#22406e',0,6,W,H-6);P('rgba(255,255,255,.32)',1,H,8,H,W*.55,12,W*.35,12);for(let x=0;x<W;x+=1.4)R('rgba(14,28,54,.45)',x,6,.05,H-6);for(let z=6;z<H;z+=1.55)R('rgba(14,28,54,.4)',0,z,W*.45,.05);for(let z=8.6;z<H;z+=3.5){R('#c3b6a2',W*.45,z,W*.55,1.15);R('#9c907e',W*.45,z,W*.55,.1)}R('#c3b6a2',0,H-1,W,1);
    R('#141618',0,0,W,6);R('#7a5a3a',0,5.1,W,.95);R('#5a4028',0,5.05,W,.12);Z3.vit(c,.5,.1,6.4,4.4,5,{lisa:1});Z3.vit(c,7.4,.1,6.6,2.9,4,{q:['#e23a86','#f4f4f2','#2f6fd0','#f2c21c','#1a1a1a']});Z3.vit(c,14.6,.1,7.4,2.9,5,{q:['#c8303a','#f4f4f2','#2a2a2a','#d8b48c']});R('#1c1e21',7.2,3.2,W-7.2,1.8)},c=>{const{D,R,P,W,H}=c;D('#7ea6d2','#1f3b66',0,0,W,H);P('rgba(255,255,255,.3)',2,H,10,H,W,10,W*.7,10);for(let x=0;x<W;x+=1.5)R('rgba(14,28,54,.45)',x,0,.05,H);for(let z=0;z<H;z+=1.75)R('rgba(14,28,54,.45)',0,z,W,.05)},
    [L3(15,3.3,6.6,1.3,null,'ESTRELA MODAS','#e23040'),L3(7.8,3.25,5.6,1.4,'#ffd23f','PARCEIRO','#1f3f9a'),L3(.8,5.2,6,.75,null,'DIAMANTE TOWER','#f0e6d2','normal')]);
  // 15 Sandri: três andares com janelas altas
  C('i15',336.2,346.8,9.6,9.6,22,{h:10.8,col:'#b9ad98',laje:1},c=>{const{R,D,W,H}=c;Z3.par(c,'#c4b8a3','#a99d88',20);for(let i=0;i<3;i++){const x=.45+i*(W-.6)/3,a=(W-.6)/3-.5;R('#e9e6dc',x-.08,4.9,a+.16,5);D('#7c98a4','#26343c',x,5,a,4.8);for(let k=1;k<4;k++)R('#e9e6dc',x+a*k/4-.04,5,.08,4.8);for(const z of[6.5,8.2])R('#e9e6dc',x,z,a,.08);R('#3a2f28',x+a*.3,8.7,a*.32,.7)}R('#d6ccb8',0,10.3,W,.5);
    R('#cfc9bd',0,4.35,W,.35);R('#2a2826',0,0,W,2.95);Z3.vit(c,.3,.2,4.2,2.6,3,{q:['#8a5a3a','#c8a878','#e8e0d0']});Z3.vit(c,4.9,.2,3.2,2.6,2,{q:['#8a5a3a','#c8a878']});R('#4a4642',8.4,0,1.9,2.9);R('#8f8b84',W-2.6,2.95,2.6,1.4)},lat('#b3a792',2,5,3,4),
    [X3(0,2.95,7.9,1.42,c=>{const{R,P,O}=c;R('#f4f1ea',0,0,9,2);Z3.txt(c,'SANDRO BARDEN',.1,.62,6.2,.8,'#5a4632');Z3.txt(c,'Móveis e Decorações',.4,.06,5.6,.62,'#6e1f3a','italic bold');P('#c83a6a',6.5,.75,7.1,1.25,7.7,.75);R('#c83a6a',6.65,.25,.9,.5);R('#f4f1ea',6.95,.25,.3,.35)})]);
  // 17 Oral Unic
  C('i17',347.1,353.6,9.6,9.6,18,{h:8.2,col:'#7a2438',laje:1},c=>{const{R,D,W,H}=c;R('#dedbd6',0,0,W,H);R('#7a2438',0,6.4,W,1.8);D('#7e98a4','#2a373e',.3,4.7,W-.6,1.6);for(let x=.3;x<W;x+=1.2)R('#e8e6e2',x,4.7,.07,1.6);R('#f6f5f2',0,3.1,W,1.5);R('#5a1828',0,0,.5,3.1);R('#5a1828',W-.5,0,.5,3.1);Z3.vit(c,.7,.15,3.2,2.7,3,{lisa:1});Z3.por(c,4.4,1.4,2.6,'#8fa6ae','#5a1828')},lat('#cfccc6'),[X3(1,3.15,4.5,1.4,c=>{Z3.txt(c,'Oral',.2,.35,2,.9,'#2a8a8a');Z3.txt(c,'Unic',2.2,.35,2,.9,'#a82a4a');Z3.txt(c,'ODONTOLOGIA',.6,.05,3.3,.4,'#7a7a78')})]);
  // 18 Edifício Juliana Sofia: residencial bege com sacadas
  C('i18',354,366.4,8.6,8.6,26,{h:27,col:'#b5a690',laje:1},c=>{const{R,D,W,H}=c;Z3.par(c,'#c2b39b','#ab9c85',18);for(let z=8;z<H-1.6;z+=2.95){c.J(1.6,z+.5,2.3,1.35,((z*3|0)%4)/4);Z3.ar(c,1.3,z-.25);R('#2a3034',5,z+.9,.9,.6);R('#8d806c',7,z-.2,4.3,2.9);D('#6c7c80','#2a3336',7.3,z+.8,3.7,1.75);R('#cbbca4',6.9,z-.25,4.5,.95);R('#e4d8c2',6.9,z+.68,4.5,.1);q3F(7.3,z+.78,3.7,1.77,-.6);q3F(6.9,z-.25,4.5,1.03,.75)}R('#9c8d76',6.2,4.4,.35,H-4.4);R('#d2c4ac',0,H-.5,W,.5);
    D('#8a7c68','#5f5648',0,0,W,4.6);R('#c9baa2',0,6.9,W,.4);D('#5f7078','#232b2f',.5,4.7,W-1,2.1);for(let x=.5;x<W-.4;x+=1.1)R('#e4e0d6',x,4.7,.08,2.1);R('#d8cdb8',0,3.4,W,.95);R('#4a4640',.6,.05,4.2,2.9);Z3.por(c,5.4,1.3,2.5,'#7a4a2a');Z3.vit(c,7.3,.1,3.9,2.8,3)},c=>{Z3.par(c,'#8f7f6a','#7d6e5b',26);for(let z=8;z<c.H-2;z+=2.95)Z3.jan(c,9,c.W-2,z+.5,4,1.1,1.1,{m:'#d8d0c0'})},[L3(5.4,3.45,6,.85,null,'Ed. Juliana Sofia','#3a3228','bold'),L3(.5,3.5,4.4,.7,null,'Salas Comerciais','#5a5040','normal')]);
  // 20 clínica azul com o painel turquesa
  C('i20',367.4,381,12.6,12.6,16,{h:4.6,col:'#24399a',laje:1},c=>{const{R,O,W,H}=c;Z3.par(c,'#2a42aa','#1f3288',10);R('#1a2a78',0,H-.35,W,.35);R('#141a3a',1,.05,3.6,2.8);Z3.vit(c,1.2,.1,3.2,2.6,3,{lisa:1});R('#141a3a',5.6,.05,3,2.8);Z3.vit(c,5.8,.1,2.6,2.6,2,{lisa:1});R('#1fa8b0',W-4.2,.3,3.9,2.7);for(let i=0;i<5;i++){O('#d6f2f2',W-3.6+(i%3)*1.35,i<3?2.2:1,.42,.42);O('#7a5a4a',W-3.6+(i%3)*1.35,i<3?2.2:1,.2,.28)}},c=>Z3.par(c,'#22368f'),[L3(1,3.05,3.6,.95,'#1a2a78','CLÍNICA','#fff','normal'),X3(5.2,2.95,3.6,1.2,c=>{const{R,O}=c;R('#1a2a78',0,0,4,2);for(let i=0;i<5;i++)O('#dfe8fa',.45+i*.16,.85-i*.05,.08);O('#dfe8fa',.95,.45,.6,.18);R('#c8d4f0',1.7,.6,1.6,.14);R('#c8d4f0',1.7,.3,1.2,.1)})]);
  // 22 Essência: casa verde-clara com telhado, toldos e escada
  C('i22',397.4,411.4,14.2,14.2,15,{h:5,col:'#9ccb86',telha:1},c=>{const{R,P,W}=c;Z3.par(c,'#a8d492','#8fbf79');Z3.vit(c,.8,.5,3.2,2.1,2,{q:['#3a8a4a','#f4f4f2','#d8c8a0']});Z3.vit(c,W/2-2.2,.1,4.4,2.7,4,{q:['#3a8a4a','#f4f4f2','#d8c8a0']});Z3.vit(c,W-4,.5,3.2,2.1,2);for(const[x,a]of[[.4,4.1],[W/2-2.5,5],[W-4.4,4.1]])Z3.tol(c,x,2.55,a,.6,'#d9d4c8')},lat('#9ccb86',1,1.2,3,4));
  C('i22p',400,408.8,13.7,13.7,.25,{h:5.6,zb:3.1,col:'#f2f5f0',laje:1},c=>{const{R,P,W,H}=c;R('#f4f7f2',0,0,W,H);P('#2f8a4a',0,0,1.2,0,0,1.6);P('#6fbf5a',0,H,1,H,0,H-1.2);P('#2f8a4a',W,0,W-1.2,0,W,1.6);P('#6fbf5a',W,H,W-1,H,W,H-1.2);Z3.txt(c,'FRAGRÂNCIA',1.4,1,W-2.8,1.1,'#2f7a44');Z3.txt(c,'Farmácia de Manipulação',1.4,.25,W-2.8,.7,'#4a5a4a','normal')});
  chao('i22e',400.6,408,12.3,12.3,2,.7,'#c8bfa8');
  // 23 clínica branca com escada e rampa
  C('i23',413,427.8,14.6,14.6,14,{h:4.6,col:'#eef0f0',telha:2},c=>{Z3.par(c,'#f2f4f4','#dfe3e4');Z3.jan(c,.6,9.6,1.1,3,1.5,1.5,{m:'#7d868a',n:2});c.R('#d8dcde',10.2,0,c.W-10.2,4.6);Z3.por(c,11.4,1.6,2.6,'#6d7f86','#aab2b4')},lat('#e6e9ea',1,1.1,3,3));
  chao('i23r',413.6,427,12,12,2.8,.6,'#c9cccc');grade('i23g',414,424,11.9,11.9,1.5,'#d8dada','#c9cfd0',.6);
  // ---------- lado esquerdo ----------
  // 125 Triauto
  // (vídeo de Jader, 1º jan 2027) casa azul de dois andares: janelas pequenas de moldura branca em cima, vãos fechados em branco embaixo,
  // painel branco de texto no alto e a estrela amarela; o telão de LED fica num poste na calçada (mundo.js)
  const tri=(c,n,pn)=>{const{R,W,H}=c;Z3.par(c,'#2b4fc4','#2443ae',16);R('#1c3590',0,3.95,W,.16);R('#eef1f6',0,H-.3,W,.3);R('#1c3590',0,H-.42,W,.12);R('#1c3590',0,0,W,.35);const p=(W-1)/n;
    for(let i=0;i<n;i++){const x=.5+i*p+p*.16,a=p*.68;q3F(x,.55,a,2.5,-.18);R('#1c3590',x-.1,.45,a+.2,2.7);R('#f1f3f6',x,.55,a,2.5);R('rgba(0,0,0,.08)',x,.55,a,.12);
      if(pn&&i<pn)continue;const w=Math.min(1.25,a*.5);for(const k of(a>2.6?[.27,.73]:[.5])){const u=x+a*k-w/2;R('#f4f6fa',u-.1,4.85,w+.2,1.65);c.V(u,4.95,w,1.45,{m:'#f4f6fa'})}}};
  C('i125',97.4,110.2,-12.6,-12.6,26,{h:8,col:'#2443ae',laje:1},c=>{tri(c,3,1);const{R}=c;R('#1c3590',.5,4.55,4.3,2.5);R('#f4f6fa',.6,4.65,4.1,2.3);Z3.txt(c,'PROTEÇÃO',.8,5.85,3.7,.8,'#2443ae','bold');Z3.txt(c,'VEICULAR',.8,4.9,3.7,.8,'#2443ae','bold')},
    c=>{tri(c,6,2);const{R,P,W}=c;R('#1c3590',.5,4.5,7.3,2.6);R('#f4f6fa',.6,4.6,7.1,2.4);Z3.txt(c,'A melhor proteção',.9,6,6.5,.75,'#2443ae','bold');Z3.txt(c,'veicular do',.9,5.3,6.5,.65,'#2443ae','bold');Z3.txt(c,'Rio Grande do Sul',.9,4.7,6.5,.6,'#2443ae','bold')},
    [X3(5,4.5,1.3,1.35,c=>{Z3.limpa(c);const q=[];for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i&1?.27:.64;q.push(.65+Math.cos(a)*r,.66+Math.sin(a)*r)}c.P('#ffd23f',...q)}),L3(6.4,4.55,5.9,1.25,null,'TRICARRO','#ffd23f'),L3(6.1,4.12,6.2,.42,null,'PROTEÇÃO VEICULAR','#ffffff')]);
  // 127 cabine de energia e muro azulado
  C('i127',111.4,117,-17,-17,7,{h:3.5,col:'#e6dcc0',laje:1},c=>{Z3.par(c,'#ece2c8','#d9ceb2');c.R('#6f9bd0',0,3,c.W,.5);Z3.por(c,3.6,1.1,2.2,'#8fa8c4');c.R('#5a6a78',1,1.9,1.4,.6)},c=>{Z3.par(c,'#e2d7bb');c.R('#6f9bd0',0,3,c.W,.5)});
  grade('i127m',118,133,-11.6,-11.6,1.7,'#7f9cc8','#c9d4e4',.85);grade('i127p',110.6,117.6,-11.9,-11.6,1.9,'#8fa8c4','#dfe4e8',.1);
  // 2 terreno do Estacionamento Zanus: muro com partes de tijolo, letreiro amarelo e o mato atrás
  C('i2',148.4,175,-11.6,-11.6,.35,{h:2.7,col:'#e2b93a',laje:1},c=>{const{W}=c;Z3.par(c,'#e6bf42','#cfa52c',22);Z3.tij(c,W*.42,0,5.5,2.55);Z3.tij(c,W*.84,0,W*.16,2.55);c.R('#f2dc92',0,2.55,W,.15)},null,[L3(1.2,.75,9,1.5,'#ffd23f','ESTACIONAMENTO','#141414',null,[['ZANUS',.02,.36,'#c8202a']])]);
  C('i2b',188,228,-11.4,-11.6,.35,{h:2.6,col:'#6f8f72',laje:1},c=>{const{W}=c;Z3.par(c,'#7c9b7e','#64836a',30);for(const x of[6,16.5,29])Z3.tij(c,x,0,5,2.45);c.R('#a8bca6',0,2.45,W,.15);c.P('rgba(230,240,230,.35)',11.6,.4,12.4,2,12.8,.5,13.6,2.1,14.2,.6)});
  // 6 prédio bege de quatro andares com janelas onduladas e três lojas
  C('i6',230.6,262.6,-13.6,-11.4,14,{h:14.2,col:'#cdbd9f',laje:1},c=>{const{R,O,D,W,H}=c;Z3.par(c,'#d6c7aa','#c0b092',34);Z3.ped(c,0,4.2,3.4,H-4.4,['#8f8f62','#7d7d52','#a2a274']);for(let b=0;b<2;b++){const x0=b?18.4:4.4;for(let k=0;k<3;k++)for(let i=0;i<4;i++){const x=x0+i*2.9;R('#b3a486',x+2.35,4.3,.3,9.3);R('#e6dac0',x+2.2,4.3,.16,9.3);c.J(x+.25,5+k*3.05,1.85,1.7,((i*3+k*5+b)%6)/7);D('#a99a7c','#c9ba9c',x+.1,4.75+k*3.05,2.1,.22)}}
    R('#bfae90',16,4.2,2.2,H-4.2);for(let z=5.6;z<H;z+=3){O('#2f3230',17.1,z,.42);O('#8a8f8a',17.1,z,.3);O('#3a4a50',17.1,z,.22)}R('#a99a7e',0,H-.45,W,.45);R('#8d8069',0,3.9,W,.35);R('#2e2b28',0,0,W,3.9);for(let i=0;i<3;i++){R('#d2c3a6',i*1.35,0,.35,3.9);O('#d2c3a6',.85+i*1.35,3.9,.5,.5)}Z3.gar(c,5,5.6,3.3,'#c4bfb4');Z3.vit(c,11.6,.1,4.2,2.6,3,{q:['#f07a1a','#2a2a2a','#f4f4f2','#3a8ad0']});c.V(16.3,.1,1.7,2.7,{m:'#8fa08c'});Z3.vit(c,18.6,.1,6.2,2.7,4,{q:['#2a2a2a','#5a6a78','#c8b48c']});Z3.vit(c,25.4,.1,6,2.7,4,{q:['#e88aa8','#f4f4f2','#d8b8c8']})},lat('#c9b99b',3,5,3.05,4,{t:'J'}),
    [L3(11.4,2.8,4.6,1.1,'#ef6a1a','TCHÊ CELULARES','#fff'),L3(18.6,2.85,6.2,1,'#17181a','MARFINO','#fff'),L3(25.4,2.85,6,1,'#e8a8bc','Marina Flor','#fff','italic bold')]);
  // 8 prédio bege de sacadas azul-turquesa
  C('i8',263.4,279.6,-10.8,-10.8,18,{h:27.5,col:'#ddc7b3',laje:1},c=>{const{R,D,W,H}=c;Z3.par(c,'#e6d2be','#d0baa5',18);for(let z=7.4;z<H-2.2;z+=2.85){c.J(1.2,z+.6,1.6,1.3,((z*5|0)%5)/6);c.J(4.2,z+.6,1.6,1.3,((z*3|0)%5)/6);Z3.ar(c,2.9,z+.3);R('#39423f',8.2,z+.2,W-8.6,2.4);D('#5c6f6c','#2a3432',8.6,z+.9,W-9.2,1.6);R('#5fa8a4',8,z-.1,W-8.2,1.05);R('#8fc9c4',8,z+.9,W-8.2,.1);q3F(8.6,z+1,W-9.2,1.5,-.6);q3F(8,z-.1,W-8.2,1.1,.75)}R('#4f9a96',0,H-1.7,W,1.7);R('#2f3a3a',0,0,W,7);R('#4a8a86',0,6.4,W,.6);D('#54656a','#20282a',1,4.4,W-2,1.8);for(let x=1;x<W-1;x+=1.3)R('#e4e4de',x,4.4,.08,1.8);Z3.vit(c,.5,.1,4.8,2.7,3);Z3.vit(c,5.9,.1,4.6,2.7,3,{q:['#2a4aa8','#f4f4f2','#c8303a']});Z3.vit(c,11,.1,4.7,2.7,3,{q:['#d8a83a','#f4f4f2']})},lat('#dcc6b1',7,7.8,2.85,3,{t:'J'}),
    [L3(.4,2.95,4.9,1.2,'#2f7a4c','CANTO DO SABOR','#fff'),L3(5.8,2.95,4.8,1.2,'#1f2f6a','NOSSA ÓTICA','#fff'),L3(11,2.95,4.7,1.2,'#d9a03a','EL PRIMERO CAFÉ','#2a1a10')]);
  // 10 e 12 base verde-escura com Garcez de Souza, Ótica Cristal e a Camisaria; duas torres bege acima
  C('i10t',281.4,291.4,-14.4,-14.4,16,{h:28.5,col:'#e2cfbb',laje:1},c=>{const{R,W,H}=c;Z3.par(c,'#ead7c4','#d6c1ac',14);for(let z=8.6;z<H-3;z+=2.85){c.J(1.2,z,1.5,1.3,((z*5|0)%5)/6);Z3.ar(c,3.1,z-.2);c.J(6.6,z,1.5,1.3,((z*3|0)%5)/6)}R('#5fa8a4',0,H-2,W,2);R('#8fc9c4',0,H-.2,W,.2)},lat('#dcc8b3',7,8.6,2.85,3,{t:'J'}));
  C('i10u',292.4,300.4,-17.4,-17.4,13,{h:25.6,col:'#dfcbb6',laje:1},c=>{const{R,W,H}=c;Z3.par(c,'#e6d3bf','#d3bea9',12);for(let z=8.6;z<H-3;z+=2.85){c.J(1,z,1.5,1.3,.4);c.J(5,z,1.5,1.3,.2)}R('#5fa8a4',0,H-1.8,W,1.8)},lat('#d9c5b0',6,8.6,2.85,3,{t:'J'}));
  C('i10',280,303.6,-10.9,-10.9,19,{h:7,col:'#2f5f5c',laje:1},c=>{const{R,D,W,H}=c;R('#33625f',0,0,W,H);R('#4f8f8a',0,6.35,W,.65);D('#5d6f72','#1e2627',.5,4.2,W-1,2);for(let x=.5;x<W-.4;x+=1.5)R('#28403f',x,4.2,.14,2);R('#111315',0,0,W,4);for(const x of[.6,4,8.4])Z3.vit(c,x,.1,2.9,2.6,2,{q:['#c8b48c','#e8e0d0','#8a6a4a']});Z3.vit(c,11.9,.1,2.8,2.6,2);Z3.vit(c,15,.1,4,2.7,3,{q:['#f4f4f2','#6a8ac8','#2a2a2a']});Z3.vit(c,19.4,.1,3.8,2.7,3,{q:['#f4f4f2','#6a8ac8','#c8303a']})},c=>{const{R,W,H}=c;R('#33625f',0,0,W,H);R('#4f8f8a',0,6.35,W,.65);c.D('#5d6f72','#1e2627',.5,4.2,W-1,2);R('#111315',0,0,W,4);Z3.vit(c,.5,.1,6,2.7,4)},
    [L3(.4,2.85,7,1.05,'#1a1c1f','GARCÊS DE SOUSA','#e4e4e2','normal'),L3(8,2.85,3.6,1.05,'#1e1a10','Cristal','#e8c84a','italic bold'),L3(11.8,2.85,2.8,1.05,'#8fb0c4','ÓTICA','#fff')]);
  C('i12',294.6,304.4,-9.7,-9.7,1.3,{h:4.1,zb:2.95,col:'#0e1014',laje:1},({R,W,H})=>{R('#0e1014',0,0,W,H);R('#23262c',0,H-.08,W,.08)},({R,W,H})=>R('#0e1014',0,0,W,H),[L3(1,.08+2.95,7.6,1,null,'CAMISARIA','#f4f4f4','bold')]);
  C('i12v',303.7,304.1,-10.2,-10.2,1.6,{h:9.2,zb:4.4,col:'#1c2c72',laje:1},({R,W,H})=>R('#1c2c72',0,0,W,H),c=>{const{R,g,W,H}=c;R('#1c2c72',0,0,W,H);'CAMISARIA'.split('').forEach((t,i)=>Z3.txt(c,t,.1,H-.62-i*.48,W-.2,.5,'#fff'))});
  // 14 Saúde 60+ RS: corpo da entrada mais alto, faixa azul e painel colorido
  const saude=(c,z)=>{const{R,W}=c;R('#1f5fc0',0,z,W,1);R('#7fb8f0',0,z+.82,W,.18)};
  C('i14',310.6,324.6,-12.8,-12.8,15,{h:7.2,col:'#dcdedd',laje:1},c=>{const{R,W,H}=c;Z3.par(c,'#e4e6e5','#cbcecd',22);R('#b9bcbb',0,H-.35,W,.35);for(let x=0;x<W;x+=2.8){R('#f0f1f0',x,0,.4,H);c.V(x+.6,4.8,2,1.6,{m:'#5a5e60',n:3,a:'#6e7d84',b:'#2c3438'});c.V(x+.7,1.6,1.8,.9,{m:'#e8eaea',n:2})}saude(c,3.3)},c=>{const{R,W,H}=c;Z3.par(c,'#dcdedd','#c9cccb');Z3.jan(c,.5,W-.5,4.8,5,1.8,1.6,{m:'#5a5e60',n:3});Z3.jan(c,.5,W-.5,1.6,5,1.4,.9);saude(c,3.3)},[L3(1.6,3.35,9,.8,null,'SAÚDE 70+ RS','#fff','italic bold')]);
  C('i14c',325,337,-9.4,-9.4,19,{h:8.4,zb:3.4,col:'#dcdedd',laje:1},c=>{const{R,W,H}=c;Z3.par(c,'#eceeed','#d2d5d4',14);saude(c,0);for(let i=0;i<5;i++)c.V(.6+i*2.25,1.7,1.9,1.7,{m:'#5a5e60',n:3,a:'#6e7d84',b:'#2c3438'});R('#c9cccb',0,H-.3,W,.3)},c=>{const{R,W,H}=c;Z3.par(c,'#dfe1e0');saude(c,0);for(let i=0;i<8;i++)R(['#e8b020','#2f9a5a','#e2603a','#2f7fd0'][i%4],1+i*.9,1.6,.9,2.4)},[L3(1.4,3.45,9,.8,null,'SAÚDE 70+ RS','#fff','italic bold')]);
  C('i14e',326,336.4,-12.8,-12.8,14,{h:3.5,col:'#8f9698',laje:1},c=>{Z3.par(c,'#6d7476','#54595b');Z3.vit(c,.4,.1,c.W-.8,2.9,6,{lisa:1})},c=>Z3.par(c,'#9aa0a2'));
  for(const[i,s]of[[0,325.3],[1,330.8],[2,336.2]])C('i14p'+i,s,s+.6,-9.8,-9.8,.6,{h:3.45,col:'#e2e4e3',laje:1},({R,W,H})=>R('#e2e4e3',0,0,W,H),({R,W,H})=>R('#cfd1d0',0,0,W,H));
  // 16 Hemovale: concreto com pilares, letreiro largo, grade azul, gramado e palmeiras
  C('i16',338.4,355.2,-15.4,-15.4,16,{h:7.4,col:'#c6c6c1',laje:1},c=>{const{R,O,P,W,H}=c;Z3.par(c,'#cfcfca','#b0b0ab',30);for(let x=0;x<W;x+=2.8){c.V(x+.55,4.9,2,1.5,{m:'#4a4e50',n:3,a:'#6e7d84',b:'#2c3438'});c.V(x+.6,.7,1.9,2,{m:'#dcdedd',n:2,a:'#a8b8bc',b:'#64747a'});R('#dededa',x,0,.45,H);R('#8f8f8a',x+.45,0,.08,H)}R('#e4e4e0',0,H-.4,W,.4);R('#f6f6f4',0,3.15,W,1.3)},lat('#c2c2bd',2,.8,4,4),[X3(3.4,3.2,8.6,1.2,c=>{const{O,P}=c;P('#d42a2a',.55,1.12,.95,.5,.15,.5);O('#d42a2a',.55,.45,.4,.34);Z3.txt(c,'HEMOVIDA',1.2,.36,7,.8,'#c8202a');Z3.txt(c,'CENTRO DE HEMATOLOGIA E HEMOTERAPIA',1.2,.02,7,.42,'#555')})]);
  grade('i16g',338,355.6,-9.9,-9.9,1.9,'#b9b9b2','#3a68b8',.3);
  // 19 e 21 Hospital Bruno Born: quatro andares cor creme, beiral azul, aparelhos de ar e a faixa azul no térreo
  const hbb=(c,semBase)=>{const{R,W,H}=c;Z3.par(c,'#eadcb2','#d9c998',Math.round(W*.8));R('#d3cbb4',0,9.9,W,H-10.5);for(const z of[3.55,6.6,9.75]){R('#cdbd8c',0,z,W,.12);R('#f4ead0',0,z+.12,W,.05)}for(let k=0;k<3;k++)for(let i=0;i<W/3.4-.5;i++){const x=.8+i*3.4,q=(i*7+k*5)%9;if(q===4){c.V(x+.5,4.9+k*3.05,.75,.7,{m:'#8a8470',n:1});Z3.ar(c,x+1.7,4.6+k*3.05)}else{c.J(x+.2,4.5+k*3.05,1.9,1.4,(q%5)/6);if(q%2)Z3.ar(c,x+2.3,4.4+k*3.05)}}for(let i=0;i<W;i+=7.3)R('#c4b488',i,3.6,.08,H-4.2);for(let x=0;x<W;x+=.35)R(x%.7<.35?'#2f5a7a':'#274c68',x,H-.75,.35,.75);R('#8fa8b4',0,H-.78,W,.06)};
  C('i19',355.8,379.8,-7.7,-7.7,16,{h:13.4,col:'#e2d4a8',laje:1},c=>{const{g,R,P,W}=c;hbb(c);R('#1c3c9e',0,0,W,3.7);const kx=g.canvas.width/W,ky=g.canvas.height/c.H;g.strokeStyle='#4a8ae0';g.lineWidth=.55*ky;for(const x of[1.5,9.5]){g.beginPath();g.moveTo(x*kx,g.canvas.height-3.6*ky);g.quadraticCurveTo((x+2)*kx,g.canvas.height-1.2*ky,(x+4)*kx,g.canvas.height-3.2*ky);g.stroke()}for(let i=0;i<4;i++)Z3.gar(c,.5+i*2.6,2.3,2.1,'#c9ced2');Z3.vit(c,12.4,.1,3.4,2.4,3,{lisa:1});Z3.por(c,17.6,1.6,2.5,'#8fb0d8','#122a78');Z3.vit(c,20,.4,3.4,2,2,{lisa:1})},lat('#e4d6aa',3,4.6,3.05,4,{t:'J'}),
    [L3(.8,2.35,6,1.1,null,'nosco!','#fff'),X3(12.6,2.5,6.4,1.1,c=>{for(let i=0;i<6;i++)c.O('#fff',.35+(i%3)*.26,.72-(i/3|0)*.34,.12);Z3.txt(c,'Laboratório',1.2,.5,4.2,.6,'#fff');Z3.txt(c,'Univales',1.2,.05,3.6,.6,'#fff')})]);
  C('i21',380,430.6,-7.7,-7.7,16,{h:13.4,col:'#e2d4a8',laje:1},c=>{const{R,D,W}=c;hbb(c);R('#8d8b84',0,0,W,1.5);Z3.jan(c,29,W-.5,1.9,8,1.6,1.1,{m:'#e4e2d8',n:2});R('#1c3c9e',0,0,28,3.9);R('#d4d8da',0,2.75,14,.85);D('#9fb4bc','#3c4a50',.6,.7,10.5,1.95);for(let x=.6;x<11;x+=2.6)R('#e8ecec',x,.7,.06,1.95);R('#d8dcde',.6,0,10.5,.7);R('#121619',11.6,0,2.8,2.7);R('#c9cdcf',14.2,2.85,12.6,.55);Z3.vit(c,17,.1,6,2.5,5,{lisa:1});R('#1c3c9e',15,0,.9,3.5);R('#1c3c9e',25.4,0,.9,3.5);for(let i=0;i<9;i++)c.O(['#3f7a34','#5a9a44'][i%2],1+i*1.1,.75,.3,.4)},lat('#e4d6aa',3,4.6,3.05,4,{t:'J'}),
    [L3(1.2,2.78,10,.78,null,'BORN   ACESSO VISITANTES','#2a2e34','italic bold'),L3(14.4,2.75,12,.75,'#d8dcde','HOSPITAL BRUNO BEM','#1a1c20',null,[['ATENDIMENTO 24 HORAS',.02,.34,'#c8202a']])]);
  C('i21m',394.4,406.6,-6.9,-6.9,1,{h:3.35,zb:2.85,col:'#b9bec0',laje:1},({R,W,H})=>{R('#c9cdcf',0,0,W,H);R('#1c3c9e',0,0,W,.12)},({R,W,H})=>R('#aeb3b5',0,0,W,H));
  // 25 esquina curva do hospital: três faces, sacadas azuis e o letreiro
  const curva=(n,s0,s1,d0,d1,pl)=>{C(n,s0,s1,d0,d1,9,{h:13.4,col:'#e2d4a8',laje:1},c=>{const{R,D,W,H}=c;Z3.par(c,'#e6d8ae','#d6c696',8);for(const z of[5,8.6]){R('#e8dcb8',0,z-.1,W,2.3);D('#6d7f88','#28343a',.15,z,W-.3,1.9);for(let x=.15;x<W;x+=.75)R('#e9e6da',x,z,.07,1.9);R('#e9e6da',0,z+.95,W,.07);q3F(.15,z,W-.3,1.9,-.4)}R('#1c3c9e',0,7.5,W,1);R('#4a68c0',0,8.42,W,.08);R('#1c3c9e',0,4.1,W,.75);R('#4a4136',0,11.8,W,1.6);for(let x=0;x<W;x+=.3)R('#5f5446',x,11.8,.1,1.6);R('#2a2622',0,0,W,3.1);Z3.vit(c,.4,.1,W-.8,2.8,3,{lisa:1})},lat('#e0d2a6',3,4.6,3.05,3,{t:'J'}),pl)};
  curva('i25a',430.7,434.6,-7.75,-8.6);curva('i25b',434.6,438.2,-8.6,-11,[L3(.25,3.15,3.7,.9,'#e8dcb8','HOSPITAL','#3a3228',null,[['BRUNO BORN',.03,.45,'#3a3228']])]);curva('i25c',438.2,440.4,-11,-14.6)}
// ===== Alberto Torres: da Benjamin até a Bento =====
function centroAlberto({C,grade,muro,chao,casa,lat}){
  // 38 prédio em obras: esqueleto de concreto, andaimes e tapume preto
  C('i38',558,570,8.9,8.9,20,{h:15.4,col:'#a8a49c',laje:1},c=>{const{R,D,P,W,H}=c;D('#3c3d3e','#232425',0,0,W,H);for(let z=3.4;z<H;z+=3){R('#b5b1a8',0,z,W,.4);R('#8d897f',0,z,W,.07)}for(let i=0;i<=3;i++)R('#aca89f',i*(W-.45)/3,2.5,.45,H-2.5);for(let x=.7;x<W;x+=1.9)R('#c98a3a',x,2.4,.06,H-2.6);for(let z=4.6;z<H;z+=1.9)R('#b87c30',0,z,W,.06);for(let z=4.6;z<H-2;z+=3.8)P('rgba(200,150,70,.8)',.7,z,.8,z,W-.6,z+1.9,W-.7,z+1.9);R('#191a1b',0,0,W,2.5);for(let x=0;x<W;x+=1.2)R('#2b2d2e',x,0,.05,2.5)},c=>{Z3.par(c,'#8f8b83');for(let z=3.4;z<c.H;z+=3)c.R('#b5b1a8',0,z,c.W,.4)},[L3(3.6,1.1,5,.8,'#f2b81c','OBRA · CUIDADO','#141414')]);
  // 39 Bifão II
  C('i39',570.6,588.8,8,8,24,{h:7.4,col:'#84868a',laje:1},c=>{const{R,O,W,H}=c;Z3.par(c,'#8f9195','#77797d',18);Z3.rip(c,0,3.4,W,H-3.8,'#85878b','#7a7c80',1.2,1);R('#5b5d60',0,H-.4,W,.4);R('#3a3b3d',0,2.95,W,.45);Z3.vit(c,.6,.4,4.4,2.3,4);Z3.por(c,5.8,1.9,2.6,'#3a2418');Z3.vit(c,8.6,.4,4.4,2.3,4);Z3.vit(c,13.6,.4,4.2,2.3,4)},lat('#7d7f83'),[X3(5.3,3.7,3.2,3.1,c=>{c.O('#c8202a',1.6,1.55,1.5);Z3.txt(c,'B',.3,.2,2.6,2.7,'#fff','bold',.95)}),L3(9,4.4,6.4,1.6,'#2b2c2e','BIG STEAK II','#fff',null,[['RESTAURANTE',.04,.28,'#d8d8d8']])]);
  // 41 Carlota
  C('i41',589.2,597.6,8.3,8.3,20,{h:7,col:'#1d1e20',laje:1},c=>{const{R,W,H}=c;R('#1d1e20',0,0,W,H);Z3.rip(c,0,4.4,W,2.4,'#222427','#2c2f33',.3);R('#2fb8aa',0,3,W,.12);Z3.vit(c,.5,.2,4.4,2.6,3,{q:['#2fb8aa','#f2d8e0','#e8c8a0','#f4f4f2']});Z3.por(c,5.7,1.7,2.6,'#3a4a4c','#2fb8aa')},lat('#26282b'),[L3(.8,3.3,6.6,1.3,'#141517','Carlita','#3fd0c0','italic bold')]);
  // 42 e 45 placas brancas, marrons e verdes: Kids, Gold Phone e Empório
  const placas=(c,z0)=>{const{R,W,H}=c;const cs=['#eceae4','#eceae4','#8a6a4c','#eceae4','#7fa45a','#eceae4','#a5825e'];let i=0;for(let z=z0;z<H-.1;z+=1.25)for(let x=0;x<W;x+=1.9){R(cs[(i*5+(z*3|0))%7],x+.03,z+.03,1.84,1.19);i++}R('rgba(0,0,0,.25)',0,z0-.08,W,.08)};
  C('i42',598,614,9,9.6,20,{h:8.4,col:'#dedbd4',laje:1},c=>{const{R,W}=c;R('#6d655c',0,0,W,c.H);placas(c,4.4);R('#26282a',0,0,W,3.1);R('#e8e6e0',0,3.1,W,1.3);Z3.vit(c,.5,.2,4.6,2.6,3,{q:['#e8c84a','#2a2a2a','#f4f4f2']});Z3.vit(c,6.2,.2,4.4,2.6,3,{q:['#e23a86','#2f9ad0','#f2c21c','#3aa060']});Z3.vit(c,11.2,.2,4.2,2.6,3,{q:['#e23a86','#2f9ad0','#f2c21c','#3aa060']})},lat('#d4d0c8',1,5,3,4),[L3(.5,3.15,4.8,1.15,'#141414','OURO PHONE','#e8c84a'),X3(7,3.15,6.4,1.2,c=>{c.R('#f4f4f2',0,0,9,2);['M','A','I','S','','K','I','D','S'].forEach((t,i)=>Z3.txt(c,t,.2+i*.68,.08,.66,1.05,['#e23a86','#2f9ad0','#f2a51c','#3aa060'][i%4],'bold',.9))})]);
  C('i45',614.4,636,10.2,10.2,14,{h:7.8,col:'#dedbd4',laje:1},c=>{const{R,W}=c;R('#6d655c',0,0,W,c.H);placas(c,3.8);R('#e6e3dc',0,0,W,3.8);for(let i=0;i<4;i++)Z3.vit(c,4.9+i*4.1,.35,3.4,2.7,3,{q:['#c8303a','#e8dcc0','#4a5a68','#a08060']});R('#c01f2a',.5,0,3.8,4.6);R('#8f141d',.5,4.5,3.8,.1);Z3.por(c,1.2,2.4,3,'#6d7f86','#f2e8e8')},lat('#d4d0c8',1,4.4,3,3),[L3(.6,3.35,3.6,1.1,'#c01f2a','EMPÓRIO','#fff')]);
  muro('i45m',636.2,646.2,10.4,10.4,3,'#c9c2b2',c=>{Z3.por(c,1.5,2.6,2.5,'#7a2a22');Z3.por(c,6,2.6,2.5,'#7a2a22')});
  // 47 Empório: sobrado branco antigo, balcão de ferro e cinco vitrines
  C('i47',646.4,665,9.9,9.9,15,{h:9.6,col:'#eceae4',laje:1},c=>{const{R,O,W,H}=c;Z3.par(c,'#f2f0ea','#dcd9d1',20);R('#d3cfc5',0,H-.9,W,.25);R('#f8f6f0',0,H-.6,W,.6);R('#cfcac0',0,4.55,W,.25);const p=W/5;for(let i=0;i<5;i++){const x=i*p;R('#e2ded5',x,0,.4,H-.9);R('#d6d1c6',x+p*.24,4.9,p*.56,3.1);O('#d6d1c6',x+p*.52,8,p*.28,.45);c.V(x+p*.3,5,p*.44,2.7,{m:'#6a4a34',n:2});Z3.vit(c,x+.65,.3,p-.95,3.2,2,{m:'#4a3a2c',q:['#c8303a','#e8dcc0','#4a5a68']});R('#c01f2a',x+.6,3.6,p-.85,.55)}R('#d8d4ca',p*1.2,4.75,p*2.6,.15);for(let x=p*1.2;x<p*3.8;x+=.16)R('#26282a',x,4.9,.05,.95);R('#26282a',p*1.2,5.82,p*2.6,.08)},lat('#e2dfd7',2,1.4,4,4),[L3(6.4,3.55,5.6,.75,'#c01f2a','EMPÓRIO','#fff')]);
  // 49 e 51 grade cinza sobre pedra e a nave nova: beiral inclinado, vitral e parede branca
  grade('i51g1',694,712,9.4,9.4,2.7,'pedra','#8f9a9c',.85);grade('i51g2',712,736,9.4,9.4,2.7,'pedra','#8f9a9c',.85);
  const NW=24.4,nave=(c,ox)=>{const{g,R,P,W,H}=c;const p=(cor,...q)=>P(cor,...q.map((v,i)=>i&1?v:v-ox));R('#f0f1ee',0,0,W,H);const y=x=>4.2+x*.45;p('#dfe2de',0,0,NW,0,NW,4,0,4);
    p('#5f84a4',9.2,6.2,NW-1.2,6.2,NW-1.2,y(NW)-2.4,9.2,y(9.2)-2.2);for(let x=9.2;x<NW-1;x+=1.15)p('#e9ebe8',x,6.2,x+.13,6.2,x+.13,y(x)-1.6,x,y(x)-1.6);for(let z=7;z<13;z+=1.05)p('#e9ebe8',Math.max(9.2,(z-2)/.45),z,NW-1.2,z,NW-1.2,z+.12,Math.max(9.2,(z-2)/.45),z+.12);for(let i=0;i<46;i++){const x=9.4+(i*37%130)/10,z=6.5+(i*53%60)/10;if(z<y(x)-2.6)p(['rgba(200,60,60,.55)','rgba(240,200,80,.55)','rgba(60,120,200,.55)','rgba(80,170,120,.55)'][i%4],x,z,x+.8,z,x+.6,z+.7)}
    p('#b9b6a6',0,y(0)-1.3,NW,y(NW)-1.3,NW,y(NW),0,y(0));p('#8f8c7e',0,y(0)-1.4,NW,y(NW)-1.4,NW,y(NW)-1.25,0,y(0)-1.25);p('#fbfcfa',5,3.4,NW-3,5.8,NW-3,6.3,5,3.9);p('#c9cbc4',5,2.9,NW-3,5.3,NW-3,5.8,5,3.4);p('#4a5458',11,0,15.6,0,15.6,3,11,3);for(const x of[11,12.5,14])p('#2f383c',x,.1,x+1.35,.1,x+1.35,2.8,x,2.8)};
  for(let i=0;i<6;i++){const a=i*NW/6,s1=726.4-a,s0=726.4-(i+1)*NW/6;C('i51n'+i,s0,s1,15.4,15.4,24,{h:4.2+(a+NW/6)*.45,col:'#e6e8e4',laje:1},c=>nave(c,a),c=>Z3.par(c,'#e2e5e1','#cfd2ce',10))}
  chao('i51e',707,716,12.4,12.4,3.1,.75,'#b8a78c');
  // 53 casas claras com jardim e o estacionamento rotativo
  C('i53a',729,736,11.6,11.6,9,{h:3.9,col:'#eeefec',laje:1},c=>{const{R,W}=c;Z3.par(c,'#f2f3f0');R('#e2e4e0',0,3.1,W,.8);R('#5b6d86',.4,0,W-3.2,2.9);for(let x=.4;x<W-2.8;x+=.4)R('#48586e',x,0,.05,2.9);c.V(W-2.2,1.1,1.5,1.2,{m:'#6d6f78'})},lat('#e6e8e4'),[L3(.6,3.12,5.6,.74,'#f2f3f0','ESTACIONAMENTO ROTATIVO','#a8303a')]);
  casa('i53b',736.6,747.4,11.4,12,4.5,'#dfb9ac',c=>{Z3.par(c,'#e6c2b6','#d2aa9c');c.R('#8a7a76',0,0,c.W,1);Z3.jan(c,.6,c.W-3,1.5,2,2,1.5,{m:'#fbf8f4',n:3});Z3.por(c,c.W-2.2,1.2,2.5,'#7a4a34','#fbf8f4')},3);
  // 55 jardim da esquina: muro salmão, árvores floridas e a casa no fundo
  C('i55m',748.4,762.6,9.3,9.6,.4,{h:1.55,col:'#cf8f6a',laje:1},c=>{Z3.par(c,'#d99a74','#c4835e');for(let x=1;x<c.W;x+=2.6){c.R('#e2a884',x,0,.6,1.55);c.R('#b87450',x,1.45,.6,.1)}});
  casa('i55c',750.4,763,17.5,11,6.8,'#d8b49c',c=>{Z3.par(c,'#e0bda6');Z3.jan(c,.8,c.W-.8,1.1,3,1.6,1.5,{m:'#fbf8f4'});Z3.jan(c,.8,c.W-.8,4.1,3,1.6,1.5,{m:'#fbf8f4'})},0);
  // ---------- lado esquerdo ----------
  // 37 casa do Dr. Cláudio
  casa('i37',556,569,-9.2,8,7.2,'#d6a6a0',c=>{const{R,P,W}=c;Z3.par(c,'#deb0aa','#c8938c');R('#f0e4de',0,3.55,W,.2);Z3.jan(c,.6,W-4.8,4.2,2,1.5,1.7,{m:'#fbf6f0'});Z3.jan(c,.6,W-4.8,1,2,1.6,1.7,{m:'#fbf6f0'});P('#e8c4be',W-4.6,0,W-.2,0,W-.2,5.6,W-2.4,7.1,W-4.6,5.6);P('#fbf6f0',W-4.7,5.5,W-2.4,7.1,W-2.4,7.25,W-4.8,5.6);P('#fbf6f0',W-.1,5.5,W-2.4,7.1,W-2.4,7.25,W,5.6);c.V(W-3.3,4,1.8,1.5,{m:'#fbf6f0'});Z3.por(c,W-3.1,1.4,2.6,'#6a3a24','#fbf6f0')},2);
  C('i37m',555.6,569.4,-6.2,-6.2,.35,{h:1.3,col:'#a59a88',laje:1},c=>Z3.ped(c,0,0,c.W,1.3));C('i37p',558.4,561.6,-6.05,-6.05,.12,{h:2.7,zb:1.45,col:'#f4f4f2',laje:1},c=>{c.R('#f6f6f4',0,0,c.W,c.H);Z3.txt(c,'DR. CLÁUDIO SUL',.1,.5,c.W-.2,.6,'#2a4a7a');Z3.txt(c,'CONSULTÓRIO',.1,.1,c.W-.2,.38,'#6a6a6a')});
  // 40 casas antigas com jardim atrás do muro
  muro('i40m',570.4,600,-6.4,-7.2,1.7,'#c6bcaa',c=>{for(const x of[7,20]){c.R('#5a5148',x,0,2.6,1.7);Z3.gra(c,x,0,2.6,1.7,'#a8a298',.2)}for(let x=0;x<c.W;x+=3)c.R('#d8d0be',x,0,.4,1.7)});
  casa('i40a',572,584,-15.8,9,4.6,'#d8cfae',null,2);casa('i40b',587.4,599.4,-14,12,4.8,'#c9b6a0',null,1);
  // 43 casa rosa
  casa('i43',606.6,619.6,-7.3,9.4,5.2,'#e48fae',c=>{const{R,O,W}=c;Z3.par(c,'#ec9dba','#d47e9e');R('#fbeef2',0,4.6,W,.4);for(const x of[1,W-3]){R('#fbeef2',x-.15,.9,2.1,2.8);c.V(x,1,1.8,2.5,{m:'#fbeef2'});Z3.gra(c,x,1,1.8,2.5,'#3a3436',.3)}R('#fbeef2',W/2-1,0,2,3.9);Z3.por(c,W/2-.75,1.5,3.5,'#7a3a2a','#fbeef2');R('#fff',W/2-2.4,3.98,4.8,.56);Z3.txt(c,'LIGA DAS GURIAS',W/2-2.3,4.03,4.6,.44,'#c2407a')},0);
  // 44 Lojas Kouro's
  C('i44',620.2,630.8,-8,-8,13,{h:5.4,col:'#d42a2a',laje:1},c=>{const{R,W}=c;R('#f4efe8',0,0,W,5.4);for(let x=0;x<W;x+=.9)R('#d42a2a',x,0,.45,5.4);R('#a81c1f',0,2.9,W,.1);R('#2a2422',.3,0,W-.6,2.8);Z3.vit(c,.5,.15,3.6,2.5,3,{q:['#8a5a3a','#2a2a2a','#a8703a','#d8b48c']});Z3.por(c,4.6,1.7,2.5,'#7d8f96');Z3.vit(c,6.8,.15,3.3,2.5,3,{q:['#8a5a3a','#2a2a2a','#a8703a']})},c=>{c.R('#f4efe8',0,0,c.W,5.4);for(let x=0;x<c.W;x+=.9)c.R('#d42a2a',x,0,.45,5.4)},[L3(1.2,3.15,8.2,1.7,'#fbfbf9',"KORO'S",'#c8202a','italic bold',[['CALÇADOS E ACESSÓRIOS',.04,.26,'#444']])]);
  // 46 Banco do Brasil: granito cinza, base de pedra e painel amarelo na ponta
  C('i46',631.2,665.8,-5.9,-5.9,19,{h:14.6,col:'#a9abad',laje:1},c=>{const{R,D,P,W,H}=c;Z3.par(c,'#b9bbbd','#9a9c9e',26);for(let z=2.2;z<H;z+=1.3)R('rgba(50,54,58,.2)',0,z,W,.04);for(let x=0;x<W;x+=1.7)R('rgba(50,54,58,.16)',x,2.2,.04,H-2.2);for(let k=0;k<3;k++){const z=3.2+k*3.75;D('#6f8692','#273239',1,z,W-7,2);for(let x=1;x<W-6;x+=1.45)R('#c6c8ca',x,z-.2,.42,2.4);R('#8f9193',1,z-.3,W-7,.2)}R('#d2d4d6',0,H-.5,W,.5);Z3.ped(c,0,0,W,2.1,['#8f8a82','#7d786f','#a19c93','#6f6a62']);Z3.vit(c,W*.38,.05,5.4,2.5,5,{lisa:1});R('#f7d51d',W-5,2.4,4.6,H-3.4);R('#d8b80f',W-5,2.4,.12,H-3.4)},lat('#a4a6a8',3,3.2,3.75,4),[X3(29.9,8.2,4,4,({P,R,g,W,H})=>{R('#f7d51d',0,0,9,9);const s=(ox,oz,a)=>P('#1f3f9a',ox,oz+a,ox+a*.95,oz,ox,oz-a,ox-a*.95,oz);s(2,2,1.6);for(const[ox,oz]of[[1.45,2.35],[2.55,1.65]])P('#f7d51d',ox,oz+.62,ox+.6,oz,ox,oz-.62,ox-.6,oz);P('#1f3f9a',1.45,2.68,1.78,2.35,1.45,2,1.12,2.35);P('#1f3f9a',2.55,2,2.88,1.65,2.55,1.3,2.22,1.65)})]);
  // 48 O Boticário na esquina, verde com marquise larga
  C('i48',678.6,692.4,-7.4,-7.4,12,{h:5.6,col:'#1f6b48',laje:1},c=>{const{R,W}=c;Z3.par(c,'#247a52','#1a5a3c',10);R('#123f2a',0,0,W,2.95);Z3.vit(c,.4,.2,4.6,2.6,3,{q:['#e8d8a0','#c8a0d0','#f4f4f2','#a8d8c0']});Z3.por(c,5.6,1.8,2.6,'#8fb0a4','#e8efe8');Z3.vit(c,8,.2,5.2,2.6,4,{q:['#e8d8a0','#f0b8c8','#f4f4f2','#a8d8c0']})},c=>{Z3.par(c,'#22734d');Z3.vit(c,.6,.2,5,2.6,4);Z3.vit(c,6.2,.2,5,2.6,4)},[L3(3,3.75,7.8,1.4,'#1f6b48','O Perfumário','#fff','bold')]);
  C('i48t',678.2,692.8,-6.1,-6.1,1.4,{h:3.45,zb:3.05,col:'#17543a',laje:1},c=>c.R('#17543a',0,0,c.W,c.H),c=>c.R('#17543a',0,0,c.W,c.H));
  // 50 lojas rosa e Luxxo com cobertura de vidro
  C('i50',693.8,710,-7.8,-7.8,15,{h:5.4,col:'#e08aa6',laje:1},c=>{const{R,W}=c;Z3.par(c,'#e896b0','#d27a97',8);R('#17181a',W*.55,0,W*.45,5.4);R('#fbeef2',.3,0,W*.55-.6,2.9);Z3.vit(c,.5,.15,3.6,2.6,3,{q:['#f0a8c0','#fbeef2','#c8708c']});Z3.vit(c,4.5,.15,3.6,2.6,3,{q:['#f0a8c0','#fbeef2','#a8d0d8']});Z3.vit(c,W*.55+.4,.15,3,2.6,2,{q:['#c8a45a','#f4f4f2']});Z3.vit(c,W*.55+3.8,.15,3,2.6,2,{q:['#c8a45a','#f4f4f2']})},lat('#d8b0bc'),[L3(1,3.6,6.8,1.3,'#e896b0','LUNA ROSA','#fff','italic bold'),L3(9.8,3.6,5.6,1.3,'#17181a','LUXO','#e4c878')]);
  C('i50t',693.6,710.2,-6.1,-6.1,1.8,{h:3.35,zb:3.15,col:'#7f98a0',laje:1},c=>{c.R('#9fb8c0',0,0,c.W,c.H);for(let x=0;x<c.W;x+=1.4)c.R('#4a5256',x,0,.08,c.H)},c=>c.R('#8fa8b0',0,0,c.W,c.H));
  // 52 prédio bege do antigo colégio: janelas em caixas de concreto alternadas
  C('i52',712.4,736,-8.4,-8.4,16,{h:14.6,col:'#cdbd9e',laje:1},c=>{const{R,D,W,H}=c;Z3.par(c,'#d6c7a9','#beae90',26);const p=W/7;for(let k=0;k<4;k++)for(let i=0;i<7;i++){const x=i*p+((k&1)?p*.36:.12),z=1.4+k*3.35;if(x+p*.62>W)continue;R('rgba(60,52,40,.45)',x+.12,z-.25,p*.62,1.95);R('#8d8c86',x,z-.12,p*.62,1.95);D('#4f5a60','#20272b',x+.22,z+.1,p*.62-.44,1.5);R('#c9c8c0',x+p*.3,z+.1,.06,1.5)}R('#b0a184',0,H-.4,W,.4);Z3.por(c,W-3,1.6,2.5,'#5a4a3a')},lat('#c9b999',4,1.5,3.35,4));
  // 54 colégio com painéis de furos redondos
  const furos=(c,ent)=>{const{R,O,D,W,H}=c;Z3.par(c,'#d8c6a6','#c4b290',Math.round(W));D('#5b5348','#3c362f',0,4.3,W,H-5);const p=2.1;for(let x=0;x<W-.3;x+=p){R('#bcae94',x+1.05,4.3,.95,H-5);for(let z=4.65;z<H-1;z+=.62)O('#3a342c',x+1.52,z,.13,.13);c.V(x+.1,4.9,.85,H-6.1,{m:'#4a4238',n:1,a:'#59656a',b:'#23292c'})}R('#cfc0a2',0,H-.7,W,.7);R('#8f826a',0,3.95,W,.35);R('#ab9d82',0,4.1,W,.1);Z3.jan(c,.5,W-(ent?6:.5),2.5,Math.round(W/2.7),1.5,.8,{m:'#6a604e',n:3});if(ent){R('#8d9398',W-5.6,0,5.2,3.4);Z3.vit(c,W-5.2,.05,4.4,2.6,4,{lisa:1})}};
  C('i54',740.6,768.6,-8.9,-6.4,10.4,{h:9.4,col:'#cfbd9c',laje:1},c=>furos(c,1),c=>furos(c,0),[L3(22.7,2.8,4.6,.6,'#8d9398','COLÉGIO','#fff')])}
// ===== Bento Gonçalves e Saldanha Marinho =====
function centroBento({C,grade,muro,chao,casa,lat}){
  // 56 CEAT da esquina: parede de tijolo, andares em faixas, vitrine azul e cobertura de vidro
  const ceat=(c,tij)=>{const{R,D,W,H}=c;Z3.par(c,'#8d929a','#70757e',14);if(tij)Z3.tij(c,W*.66,4.3,W*.34,H-4.3,'#a8553c','#8a4430');else{Z3.tij(c,0,4.3,W,11.7,'#b0644a','#95503a');R('#6d737c',0,15.95,W,.3)}for(let k=0;k<4;k++){const z=5.4+k*3.7,b=tij?W*.64:W-.6;D('#64798a','#1f2a34',.5,z,b-.5,1.7);for(let x=.5;x<b;x+=1.3)R('#d8dadc',x,z,.07,1.7);R('#a9aeb4',0,z-.3,b,.22);if(tij){D('#64798a','#1f2a34',W*.72,z,W*.2,1.7);R('#d8dadc',W*.82,z,.07,1.7)}}R('#5a5f68',0,0,W,4.2);R('#c9ccd0',0,H-.35,W,.35)};
  C('i56',780.4,805.6,8,8,34,{h:20,col:'#7f848c',laje:1},c=>{ceat(c,1);const{R,D,W}=c;D('#2a62b8','#12306e',9,.6,14.6,2.9);for(let x=9;x<23.7;x+=1.62)R('#20242a',x,.6,.1,2.9);R('#17191d',.4,.1,7.8,3.3);Z3.gra(c,.4,.1,7.8,3.3,'#3a3f46',.22)},c=>ceat(c,0),[L3(12,1.5,6.4,1.6,'#1f4f9c','CEAT','#fff',null,[['REDE DE EDUCAÇÃO',.04,.3,'#cfe0f8']])]);
  C('i56t',780.6,805.4,6.4,6.4,1.7,{h:4.25,zb:4,col:'#8fa4ac',laje:1},c=>{c.R('#a8bcc4',0,0,c.W,c.H);for(let x=0;x<c.W;x+=1.5)c.R('#3f454a',x,0,.1,c.H)},c=>c.R('#8fa4ac',0,0,c.W,c.H));
  C('i56p',781,805,8.2,8.2,20,{h:21.6,zb:20,col:'#8d9298',tr:1,ca:.01},c=>{Z3.limpa(c);c.R('#b9bdc2',0,1.35,c.W,.25);for(let x=0;x<c.W;x+=2.4)c.R('#b9bdc2',x,0,.14,1.6)});
  // 58 SafePark
  C('i58',805.8,832,7.6,7.6,30,{h:15.6,col:'#7a8494',laje:1},c=>{const{R,D,W,H}=c;Z3.par(c,'#8a94a4','#6d7686',22);Z3.jan(c,1,W-1,5.6,7,1.1,1.5,{m:'#4a525e',n:1});for(let z=8.4;z<H-1;z+=.42)R('#3a4250',.6,z,W-1.2,.26);for(let x=.6;x<W;x+=3.1)R('#59626f',x,8.2,.18,H-9);R('#56606e',0,0,W,1);R('#1a1d22',7.2,0,10,3);for(const x of[7.5,12.6]){D('#0e1013','#2a2e34',x,0,4.3,2.7)}R('#c9cfd8',12.1,0,.3,3);Z3.gar(c,18.6,3.6,2.6,'#59626f');Z3.jan(c,.8,6.4,1.4,2,1.5,1.3,{m:'#4a525e'})},lat('#7a8494',3,5.4,3.4,5),
    [X3(6.6,3.05,12.4,1.25,c=>{const{R,O,P}=c;R('#2356a8',0,0,20,2);R('#f0a030',.2,.15,.95,.95);Z3.txt(c,'E',.2,.15,.95,.95,'#fff','bold',.9);Z3.txt(c,'Saída',1.6,.25,2,.75,'#fff','normal');P('#e84a3a',4.1,.3,4.5,1,4.9,.3);Z3.txt(c,'SafePark',5.2,.1,3.8,1.05,'#fff','italic bold');Z3.txt(c,'Entrada',9.2,.25,2.4,.75,'#fff','normal')})]);
  // 60 entrada do colégio: portal cinza e amarelo, pátio coberto, grade e bandeiras
  C('i60p',832.4,843.4,10.6,10.6,8,{h:6,zb:3.3,col:'#5a5f66',laje:1},c=>{const{R,W,H}=c;R('#50555c',0,0,W,H);R('#f2c21c',0,0,W,.35);R('#f2c21c',W-.5,0,.5,H)},c=>c.R('#50555c',0,0,c.W,c.H),[L3(.3,3.9,10,1.6,'#50555c','CEAT','#fff')]);
  C('i60q',832.4,833.6,10.4,10.4,7,{h:3.4,col:'#2e3238',laje:1},c=>c.R('#2e3238',0,0,c.W,c.H),c=>c.R('#3a3f46',0,0,c.W,c.H));C('i60r',842.2,843.4,10.4,10.4,7,{h:3.4,col:'#2e3238',laje:1},c=>{c.R('#2e3238',0,0,c.W,c.H);'CEAT'.split('').forEach((t,i)=>Z3.txt(c,t,.2,2.4-i*.72,.8,.72,'#f2c21c','bold',.9))},c=>c.R('#3a3f46',0,0,c.W,c.H));
  C('i60b',833,858,22,22,20,{h:12.4,col:'#a8553c',laje:1},c=>{Z3.tij(c,0,0,c.W,c.H,'#b0603f','#94492f');Z3.gr(c,1,c.W-1,4.6,3.6,2,6,2,1.6,{m:'#d8dadc'})},c=>{Z3.tij(c,0,0,c.W,c.H,'#a8553c','#8a4430');Z3.gr(c,1,c.W-1,4.6,3.6,2,4,2,1.6,{m:'#d8dadc'})});
  C('i60c',844,861,12.6,12.6,6,{h:3.6,zb:3.2,col:'#3a3e42',laje:1},c=>c.R('#2e3236',0,0,c.W,c.H),c=>c.R('#2e3236',0,0,c.W,c.H));
  C('i60v',844,861,17,17,1.5,{h:3.2,col:'#23262a',laje:1},c=>{c.R('#23262a',0,0,c.W,c.H);Z3.vit(c,.4,.1,c.W-.8,2.8,10,{lisa:1})},null,[L3(3,1.4,3,1,'#1d2226','CEAT','#f2c21c'),L3(10,1.4,3,1,'#1d2226','CEAT','#f2c21c')]);
  grade('i60g',833,862,6.9,6.9,1.15,'#7a8084','#8f979c');
  [835,846,856].forEach((s,i)=>C('i60f'+i,s,s+.9,7.4,7.4,.1,{h:4.8,zb:1.6,col:'#1f4f9c',laje:1},c=>{c.R(i&1?'#f2c21c':'#1f4f9c',0,0,c.W,c.H);'CEAT'.split('').forEach((t,j)=>Z3.txt(c,t,.1,2.3-j*.66,.7,.64,i&1?'#1f3f7a':'#fff'))}));
  // 63 residencial cinza com sacadas arredondadas; Sofia e Cia
  C('i63',871.8,903.8,6.2,6.2,22,{h:23.4,col:'#7d8084',laje:1},c=>{const{R,O,D,W,H}=c;Z3.par(c,'#8a8d91','#727579',24);for(let z=4.8;z<H-1.8;z+=2.9){for(const x of[4,20.4]){R('#5a5d61',x-.1,z-.2,6.4,2.6);D('#5f7488','#26313b',x+.3,z+.95,5.6,1.4);D(z>10?'#5f8fc0':'#8f9296',z>10?'#2f5580':'#77797d',x-.4,z-.25,7,1.15);O(z>10?'#4a78a8':'#84878b',x-.4,z+.32,.35,.57);O(z>10?'#4a78a8':'#84878b',x+6.6,z+.32,.35,.57);R('#c9cbcd',x-.4,z+.86,7,.08);q3F(x+.3,z+.94,5.6,1.4,-.55);q3F(x-.7,z-.25,7.6,1.19,.8)}for(const x of[1.2,12.2,15.6,28.6]){c.J(x,z+.3,1.7,1.3,((z*3+x|0)%5)/6);if((z*2+x|0)%2)Z3.ar(c,x+1.8,z-.1)}}R('#a5a8ab',0,H-.5,W,.5);R('#3a3c3f',0,0,W,4);for(let i=0;i<5;i++)Z3.vit(c,.6+i*6.3,.15,5.4,2.7,4,{q:['#f0b8c8','#f4f4f2','#8ac0d8','#e8c84a']})},lat('#75787c',6,4.8,2.9,4,{t:'J'}),[L3(13,3,6.8,.95,'#4a2e1c','SOFIE E CIA','#f0e0c0'),L3(1,3,4.6,.9,'#d8d4cc','MODA INFANTIL','#c8486a')]);
  // 66 prédio bege de janelas arredondadas e toldo azul; 69 sacadas de tijolo e Assados Duvale
  C('i66',905.2,916.4,6.2,6.2,20,{h:13.4,col:'#cbb99c',laje:1},c=>{const{R,O,W,H}=c;Z3.par(c,'#d4c3a7','#bdab8d',14);for(let z=4.6;z<H-2;z+=2.9)for(const x of[1.2,6.6]){R('#9a836a',x-.35,z-.5,3.3,2.7);O('#d9c9ae',x+1.3,z+.6,1.55,1.3);c.J(x+.3,z,2,1.4,((z+x)*2|0)%5/6);Z3.ar(c,x+.8,z-.7)}R('#b7a486',0,3.75,W,.25);R('#5a5048',0,0,W,3.7);Z3.vit(c,.5,.1,4.6,2.5,4,{q:['#f4f4f2','#8ab8e0','#d8e8f4']});Z3.vit(c,5.8,.1,4.8,2.5,4,{q:['#f4f4f2','#8ab8e0']})},lat('#c4b294',3,4.6,2.9,4,{t:'J'}));
  C('i66t',905.6,916,5.9,5.9,.9,{h:3.6,zb:2.7,col:'#1f58b0',laje:1},c=>{Z3.tol(c,0,0,c.W,c.H,'#2360bc','#1b4c98');Z3.txt(c,'LAVANDERIA',1,.1,c.W-2,.8,'#fff')},c=>c.R('#1f58b0',0,0,c.W,c.H));
  C('i69',916.6,927.8,6.2,6.2,18,{h:13.4,col:'#c6b294',laje:1},c=>{const{R,D,W,H}=c;Z3.par(c,'#cfbc9e','#b8a486',12);for(let z=4.6;z<H-2;z+=2.9){Z3.sac(c,.7,z-.25,4.6,'rgba(150,190,196,.9)',1,1);Z3.tij(c,5.5,z-.3,1,2.6,'#b05a34','#94482a');Z3.sac(c,6.7,z-.25,4,'rgba(150,190,196,.9)',1,1);c.V(1.4,z+.8,2.4,1.3,{m:'#e8e4da'});c.V(7.4,z+.8,2.2,1.3,{m:'#e8e4da'})}R('#54483e',0,0,W,3.8);Z3.vit(c,.5,.1,5.6,2.6,4,{q:['#c87a30','#a85020','#e8b060']});Z3.por(c,6.9,1.7,2.6,'#8fa0a4','#c9b88a');Z3.gar(c,9,1.9,2.6)},lat('#c0ac8d',3,4.6,2.9,4,{t:'J'}),[L3(.4,2.8,6,.95,'#c8202a','ASSADOS DOVALE','#ffe14a')]);
  // 71 loja preta da esquina
  C('i71',928.2,937.8,6.4,6.4,14,{h:5.2,col:'#5c6064',laje:1},c=>{const{R,W}=c;Z3.par(c,'#6a6e72','#54585c',6);R('#17191b',0,0,W,3.7);Z3.vit(c,.2,.15,W-.4,3.3,6,{lisa:1,b:'#12181b',a:'#4f626a'})},c=>{Z3.par(c,'#6a6e72','#54585c',8);c.R('#17191b',c.W*.0,0,c.W*.5,3.7);Z3.vit(c,.3,.15,c.W*.5-.5,3.3,4,{lisa:1,b:'#12181b',a:'#4f626a'})});
  // 73 Beef House e a casa azul-turquesa ao lado
  C('i73',954.8,970.8,9,9,17,{h:7,col:'#dba48e',laje:1},c=>{const{R,O,P,D,W}=c;Z3.par(c,'#e6b3a0','#cf9985',10);R('#5a2420',0,6.35,W,.65);R('#7a3028',0,6.3,W,.1);O('#5a2420',2.6,4.4,1.9,1.9);R('#5a2420',.7,2.9,3.8,1.6);O('#59696c',2.6,4.4,1.65,1.65);R('#59696c',.95,3.1,3.3,1.4);for(let i=1;i<6;i++){const a=i*Math.PI/6;P('#3a1a16',2.55,4.4,2.65,4.4,2.65+Math.cos(a)*1.65,4.4+Math.sin(a)*1.65,2.55+Math.cos(a)*1.65,4.4+Math.sin(a)*1.65)}R('#3a1a16',.95,4.35,3.3,.09);R('#2a1512',1,0,3.2,2.7);D('#4a3a30','#1f1714',1.2,0,2.8,2.5);for(const x of[5.6,8.9,12.2]){R('#5a2420',x-.16,.9,2.92,2.1);c.V(x,1.05,2.6,1.8,{m:'#7a3028',n:3})}},c=>{Z3.par(c,'#dfab97','#c8917d');c.R('#5a2420',0,6.35,c.W,.65);for(let x=1.4;x<c.W-3;x+=4.4){c.R('#5a2420',x-.16,.9,3.32,2.1);c.V(x,1.05,3,1.8,{m:'#7a3028',n:3})}},[X3(6,3.6,8.6,2.2,c=>{const{R,O}=c;R('#5a1c1c',0,0,12,3);R('#e8c08a',0,0,12,.08);R('#e8c08a',0,2.12,12,.08);Z3.txt(c,'CASA DO BIFE',.3,.55,8,1.55,'#f8e4c0');Z3.txt(c,'CHURRASCARIA',2,.1,4.6,.6,'#e8c08a')})]);
  C('i73t',971.2,977,9.2,9.2,14,{h:7.4,col:'#2fb0a4',telha:4},c=>{const{R,P,W,H}=c;Z3.par(c,'#38bfb2','#289a90',6);c.V(.5,.4,1.8,2.4,{m:'#5a4a30'});c.V(W-2.4,3.4,1.7,2,{m:'#5a4a30'});c.V(W-2.4,.4,1.7,2.4,{m:'#5a4a30'});Z3.por(c,2.6,1.1,2.5,'#6a4a2a')},lat('#2ea89d'));
  // 75 Genius: sobrado cinza com lojas e telhado cerâmico
  C('i75',977.6,985.4,9.8,9.8,14,{h:7,col:'#a5a6a6',telha:2},c=>{const{R,W}=c;Z3.par(c,'#b4b5b5','#9a9b9b',8);Z3.jan(c,.4,W-.4,4.4,2,2.2,1.5,{m:'#f4f4f2',n:3});R('#2a2c2e',0,0,W,3.7);Z3.vit(c,.3,.15,3.3,2.6,3);Z3.vit(c,4.1,.15,3.3,2.6,3)},lat('#a3a4a4',1,4.4,3,3),[L3(.5,2.85,6.6,.85,'#1f4f9a','GÊNIO','#ffd23f')]);
  // 77 prédio claro de base de tijolo e a casa de sacada em arco
  C('i77',986,998.6,10.4,10.4,15,{h:10.4,col:'#d9d2c6',laje:1},c=>{const{R,W,H}=c;Z3.par(c,'#e2dbd0','#cbc3b6',12);Z3.tij(c,0,0,W,3.4,'#a85a38','#8d4729');q3F(.4,.1,3.3,2.8,-.9);R('#1d1b1a',.4,.1,3.3,2.8);Z3.gra(c,.4,.1,3.3,2.8,'#55504a',.2);Z3.gar(c,4.6,2.6,2.5,'#9a9c9c');Z3.vit(c,8,.5,3.6,2.3,3,{lisa:1});for(const z of[3.9,7.1]){R('#6d665c',0,z-.2,W,.15);q3F(.3,z,3.8,2.6,-.8);R('#8f887c',.3,z,3.8,2.6);c.V(1.2,z+.1,1.7,2.1,{m:'#f0ece4'});for(let x=0;x<W;x+=.25)R('#8f8a82',x,z,.05,.9);R('#8f8a82',0,z+.88,W,.07);c.J(5,z+.5,2,1.6,.4);c.V(8.4,z+.5,2.4,1.5,{m:'#f0ece4',n:3});Z3.ar(c,11.2,z+1.3)}R('#5a3a2c',0,H-.4,W,.4)},lat('#cfc7ba',2,4.2,3.2,4));
  grade('i77s',998.6,1000.4,10.8,10.8,1.7,'#b8b0a0','#d8d4c8',.5);
  // casa creme de arcos, com sacada e garagem dupla, e o jardim com muro de pedra na esquina (fotos de 21/02/2024)
  const arc=({R,O},x,z,a,b,cor)=>{q3F(x,z,a,b,-.25);R('#f8f5ea',x-.16,z-.1,a+.32,b+.1);O('#f8f5ea',x+a/2,z+b,a/2+.16);R(cor,x,z,a,b);O(cor,x+a/2,z+b,a/2)};
  C('i77c',1000.4,1010,10.4,10.4,13,{h:6.6,col:'#ddd6bd',telha:3},c=>{const{R,W}=c;Z3.par(c,'#e6e0c8','#d1caaf',8);R('#c9c2a6',0,3.05,W,.22);arc(c,1.1,4,1.6,1.1,'#33302e');R('#6a3226',2.75,3.95,.6,1.75);arc(c,5.3,3.4,1.6,1.75,'#3a2622');for(let x=4.5;x<7.7;x+=.2)R('#3a241c',x,3.4,.07,.95);R('#3a241c',4.4,4.3,3.4,.1);R('#b8a890',4.4,3.2,3.4,.18);R('#4a3428',4.7,5.5,.2,.35);R('#4a3428',7.3,5.5,.2,.35);arc(c,8.7,4.3,.42,.6,'#2c3a44');Z3.gar(c,1.4,2.8,2.4,'#3f2c24');Z3.gar(c,4.7,2.8,2.4,'#3f2c24')},c=>{const{W}=c;Z3.par(c,'#e2dcc4','#cfc8ae',8);arc(c,W/2-1.7,3.3,.8,2.1,'#2e3a42');arc(c,W/2+.5,3.3,.8,2.1,'#2e3a42');for(const x of[W/2-3.6,W/2+2.6])arc(c,x,.7,.9,.8,'#2e3a42')});
  C('i77e',1001.7,1006.7,10.05,10.05,.35,{h:9.2,col:'#ddd6bd',tr:1,ca:.01},c=>{Z3.limpa(c);const{P,W}=c;P('#6d4a38',0,6.3,W/2,9.2,W,6.3,W-.5,6.3,W/2,8.6,.5,6.3);P('#e6e0c8',.45,6.3,W/2,8.7,W-.45,6.3);c.R('#f8f5ea',W/2-.32,6.75,.64,.75);c.O('#f8f5ea',W/2,7.5,.32);c.R('#2e3a42',W/2-.2,6.85,.4,.65);c.O('#2e3a42',W/2,7.5,.2)});
  grade('i77j',1010.2,1016,9,9,2.1,'pedra','#2c2a28',1.1);grade('i77k',1016,1016.04,24,9,2.1,'pedra','#2c2a28',1.1);
  // 78 Pão Quente: na outra esquina da Saldanha, em frente à Vovó Faz Bolo (corrigido por Jader e pela foto)
  {const placa=(x,z,r)=>X3(x,z,r*2,r*2,c=>{Z3.limpa(c);c.O('#d8c9a0',r,r,r);c.O('#1b1916',r,r,r*.95);c.O('#e0a83a',r,r*1.52,r*.34,r*.2);c.R('#1b1916',r*.6,r*1.28,r*.8,r*.2);Z3.txt(c,'Pão Morninho',r*.1,r*.62,r*1.8,r*.72,'#f4ecd4','italic bold',.9);Z3.txt(c,'PADARIA E CAFÉ',r*.35,r*.36,r*1.3,r*.26,'#d8b86a')}),comida=(c,x0,x1)=>{const q=['#c8862e','#e8c88a','#a8381f','#6d8a3a','#f0dcb0','#8a4a22'];for(let x=x0,i=0;x<x1-.3;x+=1.25,i++){const a=Math.min(1.18,x1-x);c.R(i&1?'#efe4cc':'#5a1f18',x,.25,a,1.15);for(let k=0;k<4;k++)c.O(q[(i*3+k)%6],x+.25+k*.23,.55+(k*7+i)%3*.22,.2,.15)}};
   const mad=(c,x,a)=>{c.R('#8a5430',x,3.1,a,1.45);q3F(x,3.1,a,1.45,.5);for(let z=3.1,i=0;z<4.5;z+=.24,i++)c.R(i&1?'#9a6238':'#7a4828',x,z,a,.21)};
   // frente para a Bento: a esquina fica à direita de quem olha
   C('i78',1023.17,1025.97,15.72,31.3,17,{h:8.6,col:'#ddd8ce',laje:1},c=>{const{R,W,H}=c;Z3.par(c,'#ece8e0','#d6d1c6',10);
     Z3.vit(c,W-7.4,.2,6.9,2.85,4,{lisa:1,a:'#5a5148',b:'#221c18'});comida(c,W-7.3,W-.6);mad(c,W-7.8,7.8);c.V(W-6.9,4.75,6.3,2.6,{m:'#e8e6e0',n:4,a:'#a8c0cc',b:'#5a7480'});
     R('#3e2a28',W-9.2,0,1.4,H);R('#3a2826',0,0,W-9.2,3.1);Z3.vit(c,.5,.2,4.2,2.6,3);Z3.vit(c,5.2,.2,4.4,2.6,3);mad(c,0,W-9.2);R('#4a3230',0,4.55,W-9.2,H-4.55);R('#e8e4da',.6,5,4,2.6);R('#c8302a',.8,5.2,1.6,2.2);R('#e8a84a',2.6,5.2,1.8,2.2);c.V(5.4,5,4.2,2.4,{m:'#2c2422',n:3})},c=>{Z3.par(c,'#d8d2c6')},[placa(19.6-4,2.45,1.4)]);
   // frente para a Saldanha: a esquina fica à esquerda de quem olha
   C('i78s',1020.32,1023.09,30.4,15.4,.32,{h:8.6,col:'#4a3230',laje:1},c=>{const{R,W,H}=c;Z3.par(c,'#ece8e0','#d6d1c6',6);
     Z3.vit(c,.5,.2,3.6,2.85,3,{lisa:1,a:'#5a5148',b:'#221c18'});comida(c,.6,4);mad(c,0,4.6);c.V(.5,4.75,3.4,2.6,{m:'#e8e6e0',n:2,a:'#a8c0cc',b:'#5a7480'});R('#3e2a28',4.6,0,8,H);Z3.vit(c,5.1,.2,3.4,2.4,3,{lisa:1,a:'#5a5148',b:'#221c18'});comida(c,5.2,8.4);Z3.por(c,9,1.5,2.5,'#2a2220');Z3.vit(c,10.8,.9,1.6,1.6,1,{lisa:1});Z3.jan(c,5,12.4,3.2,5,1.1,.95,{m:'#2a2220'});R('#e8e6e0',4.6,4.6,W-4.6,.5);q3F(4.6,4.6,W-4.6,.5,1.1);
     R('#ece8e0',12.6,0,W-12.6,4.6);Z3.vit(c,12.9,.2,W-13.4,2.9,3);R('#2a3034',12.6,3.3,W-12.6,1.2)},null,[placa(.9,2.45,1.4)]);}
  // ---------- lado esquerdo da Bento ----------
  // 57 prédio antigo bege com a caixa de janelas de moldura branca e o anexo de reboco grosso
  C('i57',788,803.6,-7,-7,15,{h:11.4,col:'#c6b08e',laje:1},c=>{const{R,D,W,H}=c;Z3.par(c,'#d0bb9a','#b7a17f',22);R('#d9d9d4',1.2,5.2,W-3.4,4.6);R('#8f8f8a',1.2,5.1,W-3.4,.14);D('#4f5a5c','#1c2224',1.6,5.6,W-4.2,3.8);for(let x=1.6;x<W-2.6;x+=1.15)R('#8d918f',x,5.6,.07,3.8);R('#8d918f',1.6,7.8,W-4.2,.07);R('#bda785',0,H-.5,W,.5);Z3.jan(c,.6,5,1.2,2,1.1,1.4,{m:'#8d7a60'});Z3.por(c,5.6,1.1,2.5,'#2f3430','#8d7a60');Z3.jan(c,7.4,12.6,1.2,2,1.4,1.4,{m:'#8d7a60'});Z3.por(c,13.4,1.6,2.7,'#2a2f2c','#8d7a60')},lat('#c4ae8c',2,5.4,3,4));
  C('i57a',803.8,818,-7,-7,9,{h:4.7,col:'#bfa983',laje:1},c=>{const{R,O,W}=c;Z3.par(c,'#cbb590','#b39c76',30);for(let i=0;i<220;i++)O(i&1?'rgba(90,70,45,.16)':'rgba(255,240,210,.2)',(i*37%141)/10,(i*53%38)/10,.17,.09);Z3.jan(c,.6,W-.6,3.7,4,2.2,.6,{m:'#7a684e',n:3,a:'#3a3f40',b:'#1c2021'});Z3.por(c,.8,1.1,2.3,'#3f4440','#8d7a60');Z3.por(c,5.8,1.3,2.5,'#3f4440','#8d7a60');Z3.gar(c,9.6,3.2,2.7,'#4a4f4c')},lat('#bda780'));
  // 59 barranco gramado, mureta de pedra e o portão antigo
  C('i59m',818.4,840.4,-7.4,-7.4,.5,{h:1.15,col:'#b39f7c',laje:1},c=>{Z3.par(c,'#c4b08c','#a8946f');Z3.ped(c,0,0,c.W,1.15,['#c0ad8a','#ae9a76','#cdbb98','#9f8b69'])});
  C('i59g',818.6,840,-8.2,-9.2,12,{h:2.3,col:'#7d9a48',laje:1},c=>{c.D('#8fae54','#6d8a3e',0,0,c.W,c.H);for(let i=0;i<240;i++)c.R(['#7f9e4a','#9aba5e','#a39a5a'][i%3],(i*37%219)/10,(i*53%21)/10,.05,.22)});
  C('i59b',815,836,-34,-34,11,{h:12.4,col:'#d3c39d',laje:1},c=>{Z3.par(c,'#dccda8','#c6b68f');Z3.gr(c,.6,c.W-.6,3.4,3,3,9,1.5,1.4,{m:'#6a6252'})},lat('#cfbf98',3,3.4,3,4));
  C('i59p',838.4,842,-8,-8,.8,{h:3.5,col:'#c9b896',laje:1},c=>{Z3.ped(c,0,0,c.W,c.H,['#d8cbb0','#c4b494','#e2d8c2','#b3a282']);c.R('#4a5a5c',1,0,1.6,2.8);Z3.gra(c,1,0,1.6,2.8,'#8fa0a0',.25)});
  // 61 Climei; 62 Casa Dias e Noz
  C('i61',857.4,867.4,-9.2,-8,13,{h:6.6,col:'#8fc4e0',laje:1},c=>{const{R,W,H}=c;Z3.par(c,'#a4d4ec','#84b8d4',8);R('#d8ecf6',0,H-.4,W,.4);Z3.rip(c,0,3.6,W,2.5,'#7fb8d8','#8fc6e2',.5,1);R('#e4eef2',0,0,W,3.5);Z3.vit(c,.5,.4,4,2.6,3,{q:['#f4f4f2','#c8d4dc','#8aa8b8']});Z3.por(c,5.1,1.4,2.6,'#8fb0c0','#fff');Z3.vit(c,7,.4,2.6,2.6,2,{q:['#f4f4f2','#c8d4dc']})},c=>{Z3.par(c,'#a4d4ec','#84b8d4');c.R('#e4eef2',0,0,c.W,3.5);Z3.vit(c,1,.5,4,2.4,3);Z3.vit(c,7,.5,4,2.4,3)},[L3(1.2,3.9,7.2,1.7,'#1f5fa8','CLÍMAX','#fff',null,[['AR-CONDICIONADO',.05,.28,'#cfe6f8']])]);
  C('i62',867.8,889,-6.8,-6.1,15,{h:5,col:'#3a3634',laje:1},c=>{const{R,W}=c;R('#cfc8bc',0,0,W*.5,5);R('#1f1c1b',W*.5,0,W*.5,5);Z3.rip(c,0,3.3,W*.5,1.7,'#2a2826','#36332f',.3,1);R('#4a463f',0,4.8,W,.2);Z3.vit(c,.6,.45,4,2.5,3,{q:['#1f2f5a','#e8e0d0','#a8703a']});Z3.por(c,5,1.3,2.6,'#5a4a3a');Z3.vit(c,6.8,.45,3.2,2.5,3,{q:['#1f2f5a','#e8e0d0','#a8703a']});Z3.vit(c,W*.5+.5,.45,5.6,3,4,{q:['#1f4a3a','#e8dcc0','#c8a45a'],b:'#14110f'});Z3.por(c,W*.5+6.8,1.5,2.7,'#4a3a2a');R('#8a7a5a',W-.6,0,.3,4.6)},lat('#bfb8ac'),[L3(1,3.4,8.4,1.2,'#1f2f5a','CASA NOITES','#fff'),L3(12,3.6,7.6,1.1,'#1f4a3a','CASTANHA','#e8d8a0')]);
  // 64 SS Estacionamento
  grade('i64',889.4,895.8,-6.8,-6.8,2.1,'#8f8a80','#a8302a',.3);
  C('i64p',889.4,895.8,-6.9,-6.9,.2,{h:3.7,zb:2.3,col:'#1f7a44',laje:1},c=>{const{R}=c;R('#f4f6f2',0,0,c.W,c.H);R('#1f7a44',0,0,c.W,.28);R('#1f7a44',0,1.15,c.W,.25);c.O('#f2c21c',.8,.72,.5,.42);Z3.txt(c,'SS',.35,.4,.9,.62,'#1f4f34');Z3.txt(c,'ESTACIONAMENTO',1.5,.35,c.W-1.7,.75,'#1a4a30')},c=>c.R('#1f7a44',0,0,c.W,c.H));
  // 65 loja recuada cinza com pátio de concreto
  C('i65',896.4,905.2,-15,-15,14,{h:7.8,col:'#8f9396',laje:1},c=>{const{R,W,H}=c;Z3.par(c,'#9fa3a6','#83878a',8);R('#3a3e42',.6,0,W-1.2,H-1.2);Z3.vit(c,.9,.1,W-1.8,2.9,4,{q:['#e8641a','#3a8a4a','#f4f4f2']});Z3.vit(c,.9,3.7,3,2.6,2,{lisa:1});R('#dfe3e4',4.2,3.7,W-5.1,2.6);R('#5a5e62',.6,3.1,W-1.2,.5)},lat('#8a8e91'),[L3(2.4,6.75,4.6,.85,'#2a2d30','QUINTA','#f4f4f4')]);
  C('i65l',904.6,905.1,-7.5,-7.5,7.5,{h:3,col:'#8f9396',laje:1},c=>c.R('#8f9396',0,0,c.W,c.H),c=>Z3.par(c,'#8f9396'));C('i65o',897,898.6,-7.6,-7.6,.2,{h:2.8,zb:.3,col:'#e8641a',laje:1},c=>{c.R('#e8641a',0,0,c.W,c.H);c.R('#fff',.2,1.2,c.W-.4,.2);c.R('#fff',.2,.8,c.W-.4,.2)});
  // 67 JS Motos; 68 Suporte; 70 três frontões
  C('i67',905.6,912.8,-6.4,-6.4,12,{h:4.9,col:'#8f9294',laje:1},c=>{const{R,W}=c;Z3.par(c,'#a3a6a8','#888b8d',6);R('#6a6d70',0,4.4,W,.5);Z3.vit(c,.5,.1,2.9,2.7,2,{q:['#c8202a','#2a2a2a','#2f6fd0']});Z3.vit(c,3.9,.1,2.9,2.7,2,{q:['#c8202a','#2a2a2a','#f2c21c']})},lat('#8d9092'),[L3(.4,3.05,6.4,1.15,'#141517','SJ MOTOS','#f4f4f4','italic bold')]);
  C('i68',913,919.4,-6.4,-6.4,12,{h:4.9,col:'#2358a8',laje:1},c=>{const{R,W}=c;R('#2a64bc',0,0,W,4.9);Z3.vit(c,.9,.1,4.6,2.7,4,{q:['#1f3f9a','#f4f4f2','#8ab8e0']});for(const x of[0,W-.7])Z3.tij(c,x,0,.7,4.9,'#a85a38','#8d4729')},lat('#8d9092'),[L3(1,3.1,4.5,1.2,'#fbfbfb','SUPORTE','#1f3f9a')]);
  C('i70',919.8,934.6,-6.4,-6.4,12,{h:3.6,col:'#4a4d50',laje:1},c=>{const{R,W}=c;R('#4f5255',0,0,W,3.6);Z3.vit(c,.4,.1,4.2,2.5,3,{q:['#c87a30','#e8dcc0','#3a8a4a']});Z3.vit(c,5.2,.1,4.4,2.5,3,{q:['#a08060','#f4f4f2']});Z3.vit(c,10.2,.1,4.2,2.5,3,{q:['#1a1a1a','#c8a45a']})},c=>{c.R('#4a4d50',0,0,c.W,3.6);Z3.vit(c,1,.3,5,2.4,4,{lisa:1})},[L3(.5,2.65,4.2,.85,'#8a5a34','BANQUINHA','#f8e8c8'),L3(5.3,2.65,4.2,.85,'#5a4a3c','HORTIFRUTI','#cfe8a0'),L3(10.2,2.65,4.2,.85,'#17181a','BARBEARIA','#f4f4f4')]);
  C('i70f',919.8,934.6,-6.2,-6.2,.25,{h:7,zb:3.6,col:'#5a5d60',tr:1,ca:.01},c=>{Z3.limpa(c);const p=c.W/3;for(let i=0;i<3;i++){const x=i*p;c.P('#3a3c3f',x-.05,0,x+p/2,3.35,x+p+.05,0);c.P('#6d7073',x+.35,.12,x+p/2,2.9,x+p-.35,.12);c.O('#4a4d50',x+p/2,1.15,.42);c.O('#85888b',x+p/2,1.15,.28)}});
  for(let i=0;i<3;i++)C('i70r'+i,920.4+i*4.93,924+i*4.93,-7.4,-7.4,10,{h:5,zb:3.6,col:'#6a6d70',laje:1},c=>c.R('#5a5d60',0,0,c.W,c.H),c=>c.R('#6a6d70',0,0,c.W,c.H));
  // 72 Digicar: prédio de concreto em faixas
  C('i72',953.6,975.4,-9.2,-9.2,22,{h:27,col:'#6d6f70',laje:1},c=>{const{R,D,W,H}=c;D('#343638','#232527',0,0,W,H);for(let z=4.8;z<H;z+=2.9){D('#93958f','#7b7d78',0,z,W,1.35);R('#5a5c58',0,z,W,.1);D('#5d6d72','#20282b',.5,z+1.4,W-1,1.4);for(let x=.5;x<W;x+=1.8)R('#4a4e50',x,z+1.4,.08,1.4);c.S(0,z,W,1.3,6)}R('#8d8f8a',0,H-.8,W,.8);R('#1f3a2c',0,0,W,4.4);Z3.vit(c,.8,.2,7.6,3,6,{b:'#142019',a:'#4f6a5c',q:['#c8303a','#3a3a3a','#8a9298']});Z3.vit(c,9.2,.2,4,3,3,{b:'#142019',a:'#4f6a5c',lisa:1});D('#0f1011','#2c2e30',14.4,0,6.8,3.9);R('#b8bab6',14,0,.4,4.4)},c=>{const{R,D,W,H}=c;R('#4a4d4e',0,0,W,H);for(let z=4.8;z<H;z+=2.9){D('#8a8c87','#747671',0,z,W,1.35);D('#5d6d72','#20282b',.5,z+1.4,W-1,1.4)}R('#1f3a2c',0,0,W,4.4)},[L3(1,3.25,7.6,1.05,'#1f5a3a','DIGICARRO','#fff')]);
  // 74 prédio lilás de pastilha com térreo branco
  C('i74',976,985.4,-7,-7,17,{h:13.6,col:'#6f6586',laje:1},c=>{const{R,O,W,H}=c;R('#7a7092',0,0,W,H);for(let z=3.8;z<H;z+=.3)R('rgba(255,255,255,.09)',0,z,W,.04);for(let x=0;x<W;x+=.3)R('rgba(255,255,255,.07)',x,3.8,.04,H-3.8);for(let z=7;z<H-2;z+=3){c.J(.8,z,2.4,1.6,((z*2|0)%5)/6);c.J(5.6,z,2.4,1.6,.3);Z3.ar(c,3.6,z);R('#5f5578',0,z-.75,W,.2)}R('#eef0ee',0,0,W,3.7);for(let z=0;z<3.7;z+=.28)R('rgba(80,90,90,.2)',0,z,W,.03);for(let x=0;x<W;x+=.42)R('rgba(80,90,90,.18)',x,0,.03,3.7);R('#141517',.6,.9,2.3,2.1);R('#1d1b1e',3.2,.9,2.1,2.1);Z3.por(c,6.1,1.9,2.6,'#2a2c30')},lat('#7a7090',3,5,3,4,{t:'J'}),[X3(.8,4,7.6,1.6,c=>{const{R,O}=c;R('#4a4aa8',0,0,9,2);c.D('#5f6fd0','#3a3a90',0,0,9,1.6);O('#fff',1.1,.95,.42);O('#fff',1.25,.45,.7,.28);Z3.txt(c,'Auxiliar',2.1,.15,5,1.3,'#fff','italic bold')}),L3(.7,1.7,2.1,.8,'#141517','SALÃO','#d8d0e0'),L3(3.3,1.1,1.9,.5,'#1d1b1e','BELEZA','#fff','normal')]);
  // 76 garagem coberta e prédio amarelado
  C('i76',986,992.8,-7.2,-7.2,15,{h:3.8,col:'#a8a49a',laje:1},c=>{const{R,D,W}=c;D('#17181a','#33363a',0,0,W,3.2);R('#b8b4a8',0,3.2,W,.6);Z3.rip(c,0,3.2,W,.6,'#aaa69a','#c4c0b4',.3,1);Z3.gra(c,.2,0,W-1.6,2,'#6a6e70',.18);R('#e2d8bc',W-1.3,0,1.2,3)},lat('#b4b0a4'),[X3(3.4,2,2.6,1.7,({O,R,g,...c})=>{const k={O,R,g,...c};R('#1d1f22',0,0,3,2);O('#2c2f33',1.3,.9,1.2,.75);Z3.txt(k,'Bavária',.2,.75,2.2,.7,'#f0e8d0','italic bold');Z3.txt(k,'ESTACIONAMENTO',.2,.3,2.2,.35,'#e8c84a')})]);
  C('i76b',993.2,1001,-7.4,-7.4,18,{h:8.2,col:'#e2d3a8',laje:1},c=>{const{R,W,H}=c;Z3.par(c,'#ecdeb6','#d8c898',10);R('#d8a83a',0,3.4,W,.75);Z3.rip(c,0,H-1.1,W,1.1,'#d8a040','#c08a30',.22);for(const z of[4.6]){Z3.vit(c,.6,z,W-1.2,2.2,4,{lisa:1,b:'#2a2a2c',a:'#6a6f74'})}Z3.gar(c,.5,W-1,2.8,'#cfd2d0')},lat('#dccd9f',1,4.6,3,4),[L3(1.6,5.4,4.6,.8,'#3a3c40','Casa Vieira','#fff','italic normal')]);
  // 79 La Mafia Barbearia
  C('i79',1001.4,1019.4,-8.4,-8.4,15,{h:8.2,col:'#e4d29c',telha:4},c=>{const{R,P,W,H}=c;Z3.par(c,'#f0dfae','#dccb94',14);for(const x of[0,8.4,W-1])Z3.ped(c,x,0,1,H,['#7d7f80','#6a6c6e','#8f9192']);Z3.rip(c,1,6.4,W-2,H-6.4,'#d8a040','#c08a30',.24);Z3.vit(c,2,.6,4.6,2.6,4,{lisa:1});Z3.vit(c,10.4,.6,5.6,2.6,4,{lisa:1});R('#141517',0,3.6,W,1.7)},c=>{const{R,W,H}=c;Z3.par(c,'#eadaa8','#d4c38c');Z3.rip(c,0,6.4,W,H-6.4,'#d8a040','#c08a30',.24);R('#141517',0,3.6,W,1.7);Z3.vit(c,1.5,.6,5,2.6,4,{lisa:1})},[X3(3,3.7,10.5,1.5,c=>{c.R('#141517',0,0,12,2);c.O('#f0f0ee',.9,.75,.62);c.O('#141517',.9,.75,.54);Z3.txt(c,'M',.4,.35,1,.8,'#f0f0ee');Z3.txt(c,'LA FAMÍLIA',2,.45,7.6,1,'#f4f4f2');Z3.txt(c,'BARBEARIA',2,.05,7.6,.45,'#c8a45a')})]);
  // ===== Saldanha =====
  // 80 Vovó Faz Bolo: loja branca com varanda
  C('i80',1030,1043.4,11,11,14,{h:4.9,col:'#eceae4',laje:1},c=>{const{R,W}=c;Z3.par(c,'#f4f2ec','#e0ddd5',8);R('#e4e1da',0,3.3,W,1.6);Z3.vit(c,.6,.6,5,2.4,4,{m:'#f8f6f0',q:['#8a5a3a','#e8c89a','#f4e8d0']});Z3.por(c,6.2,1.7,2.6,'#8a5a3a','#f8f6f0');Z3.vit(c,8.6,.6,4.2,2.4,3,{m:'#f8f6f0',q:['#8a5a3a','#e8c89a']})},lat('#e6e3dc'),[X3(1.2,3.35,10.6,1.45,c=>{c.R('#fbfaf6',0,0,12,2);c.O('#c8303a',.9,.72,.58);c.O('#fbfaf6',.9,.72,.46);c.O('#8a4a2a',.9,.66,.26,.2);Z3.txt(c,'Nona Faz Cuca',1.8,.1,8.6,1.25,'#a8303a','italic bold')})]);
  grade('i80g',1029.6,1043.8,9.2,9.2,1.6,'#e2dfd8','#f2f0ea',.5);
  // 82 casa branca antiga; 83 Atelier Costura; 85 Guimarães; 86 casa cinza; 88 Alameda
  casa('i82',1048,1056.4,8.6,12,4.6,'#eceae6',c=>{const{W}=c;Z3.par(c,'#f2f0ec','#dcd9d3');Z3.jan(c,.4,W-2.4,1.1,2,1.7,1.7,{m:'#c9c4b8'});for(const x of[.95,3.9])Z3.gra(c,x,1.1,1.8,1.7,'#5a5650',.24);Z3.por(c,W-2,1.2,2.6,'#5a4a3a','#c9c4b8')},1);
  C('i83',1056.8,1067.6,8.4,8.4,18,{h:10.4,col:'#ded8cc',laje:1},c=>{const{R,W,H}=c;Z3.par(c,'#e6e0d4','#cfc8ba',10);Z3.gr(c,.6,W-.6,4.6,2.9,2,3,2,1.5,{m:'#f8f6f0',n:3});R('#c4bcab',0,H-.4,W,.4);R('#17181a',0,2.9,W,1.3);Z3.vit(c,.5,.15,6,2.6,4,{q:['#e88aa8','#f4f4f2','#8a5aa8','#c8303a']});Z3.por(c,7.4,1.8,2.6,'#7d8f96')},lat('#d6cfc2',2,4.6,2.9,4),[L3(.8,2.95,9,1.2,'#17181a','ATELIER COSTURA','#f0d8c0')]);
  C('i83b',1068,1073.6,9.4,9.4,14,{h:18,col:'#d3ccc0',laje:1},c=>{Z3.par(c,'#dad3c7','#c2bbae',6);Z3.gr(c,.4,c.W-.4,4.4,2.8,5,2,1.8,1.4,{t:'J'});Z3.gar(c,.6,c.W-1.2,2.8)},lat('#cfc8bb',5,4.4,2.8,3,{t:'J'}));
  C('i85',1074,1081.4,8.4,8.4,15,{h:14.6,col:'#1d2428',laje:1},c=>{const{R,D,P,W,H}=c;D('#5a7480','#141b1f',0,0,W,H);P('rgba(255,255,255,.2)',1,H,3,H,W-.5,6,W-2,6);for(let z=0;z<H;z+=1.6)R('rgba(6,10,12,.6)',0,z,W,.06);for(let x=0;x<W;x+=1.23)R('rgba(6,10,12,.5)',x,0,.05,H);R('#14181b',0,0,W,.5);Z3.por(c,W/2-.9,1.8,2.7,'#4f666f','#c8a45a')},lat('#2a3136'),[X3(1.2,3.6,5,1.9,c=>{c.R('#12171a',0,0,6,3);c.O('#c8a45a',2.5,1.35,.42);c.O('#12171a',2.5,1.35,.3);Z3.txt(c,'G',2.1,.95,.8,.8,'#c8a45a');Z3.txt(c,'MAGALHÃES',.2,.15,4.6,.7,'#d8b46a')})]);
  casa('i86',1082,1098.4,8.6,16,5.4,'#a9abad',c=>{const{R,P,W}=c;Z3.par(c,'#b6b8ba','#9a9c9e');Z3.jan(c,.6,W-6,1.2,3,1.8,1.7,{m:'#f4f4f2',n:3});P('#c4c6c8',W-6,0,W-.4,0,W-.4,4.2,W-3.2,5.4,W-6,4.2);R('#f4f4f2',W-6.1,4.1,5.8,.14);c.V(W-5.2,1.2,1.8,1.7,{m:'#f4f4f2'});Z3.por(c,W-2.6,1.3,2.6,'#5a3a2a','#f4f4f2')},0);
  C('i88',1099.2,1114.8,9.6,8.8,9,{h:8.2,col:'#8d9092',laje:1},c=>{const{R,W,H}=c;Z3.par(c,'#a0a3a5','#85888a',10);R('#e4e2dc',W*.34,0,W*.32,H);for(let i=0;i<14;i++)c.P('rgba(120,120,125,.4)',W*.34+i*.35,i*.6%H,W*.34+i*.35+.08,i*.6%H,W*.34+i*.35+1.1,(i*.6%H)+1.6,W*.34+i*.35+1,(i*.6%H)+1.6);R('#2a2d30',W*.38,0,W*.24,3.2);Z3.gra(c,W*.38,0,W*.24,3.2,'#c8a45a',.24);Z3.vit(c,.5,.2,4.2,2.9,3);Z3.vit(c,W-4.8,.2,4.2,2.9,3);Z3.jan(c,.4,W*.32,4.8,2,1.8,1.8,{m:'#3a3e42'});Z3.jan(c,W*.68,W-.4,4.8,2,1.8,1.8,{m:'#3a3e42'})},lat('#8d9092',1,4.8,3,4),[L3(4.9,3.7,5.9,1.8,'#e4e2dc','ALAMEDA','#3a3c40',null,[['SALDANHA MARINHO',.06,.34,'#5a5c60']])]);
  // 81 5àsec, Ciclos Farma e bar: telhado escuro com frontões de madeira
  C('i81',1041.6,1061.8,-8.8,-8.8,14,{h:4.2,col:'#6a5a4c',laje:1},c=>{const{R,W}=c;R('#5a4c40',0,0,W,4.2);const p=W/3,cs=['#5a2a86','#b48ad0','#b8242c'];for(let i=0;i<3;i++){const x=i*p;R(cs[i],x+.2,3.05,p-.4,1.1);Z3.vit(c,x+.5,.15,p*.55,2.7,4,{q:[['#e8e8f0','#8a5ac0','#f4f4f2'],['#f4f4f2','#3aa060','#c8d8f0'],['#c8a45a','#5a3020','#e8dcc0']][i]});Z3.por(c,x+p*.66,1.8,2.6,'#7d8b90');R('#8a6a4a',x,0,.25,4.2)}},c=>{c.R('#5a4c40',0,0,c.W,4.2);Z3.vit(c,1,.3,5,2.5,4,{lisa:1})},[L3(.6,3.1,5.4,1,'#5a2a86','5àsec','#fff'),L3(7.2,3.1,5.8,1,'#b48ad0','CÍRCULOS FARMA','#fff'),L3(14.2,3.1,5.2,1,'#b8242c','BAR','#ffe8c0')]);
  C('i81f',1041.6,1061.8,-8.4,-8.4,.25,{h:8,zb:4.2,col:'#3a302a',tr:1,ca:.01},c=>{Z3.limpa(c);const p=c.W/3;for(let i=0;i<3;i++){const x=i*p;c.P('#2f2a28',x-.1,0,x+p/2,3.7,x+p+.1,0);c.P('#9a6a40',x+.7,.15,x+p/2,3,x+p-.7,.15);for(let u=x+1;u<x+p-.8;u+=.45)c.R('rgba(60,30,10,.35)',u,.15,.05,Math.max(0,2.7-Math.abs(u-x-p/2)*1.05))}});
  C('i81r',1042.4,1061,-10.5,-10.5,10,{h:6.2,zb:4.2,col:'#3f3a38',laje:1},c=>c.R('#3f3a38',0,0,c.W,c.H),c=>c.R('#3f3a38',0,0,c.W,c.H));
  // 84 residencial branco de sete andares com jardim
  C('i84',1062.6,1084.8,-13,-13,20,{h:23,col:'#e4e4e0',laje:1},c=>{const{R,W,H}=c;Z3.par(c,'#eeeeea','#d6d6d1',18);for(let z=4;z<H-1.8;z+=2.8){for(const x of[1,W-7]){Z3.sac(c,x,z-.2,6,'#dcdcd6');c.V(x+.8,z+.85,3.6,1.3,{m:'#f8f8f4',n:3})}Z3.jan(c,7.6,W-7.6,z+.4,3,1.5,1.4,{t:'J'})}R('#c9c9c4',0,H-.5,W,.5);Z3.vit(c,W/2-2.5,.05,5,2.8,4,{lisa:1})},lat('#dededa',7,4.2,2.8,4,{t:'J'}));
  grade('i84g',1062.2,1085.2,-8.6,-8.6,1.9,'#d8d6ce','#4a4e50',.5);
  // 87 Caixa: janelas em ângulo e totem azul
  C('i87',1085.8,1113.4,-8.6,-8.6,24,{h:20,col:'#e2e4e4',laje:1},c=>{const{R,P,D,W,H}=c;Z3.par(c,'#eceeee','#d2d5d6',20);const p=W/9;for(let k=0;k<4;k++)for(let i=0;i<9;i++){const x=i*p,z=4.8+k*3.7;P('#b4babd',x+.2,z,x+p*.62,z,x+p*.62,z+2.6,x+.2,z+2.6);D('#6a86a0','#22303c',x+.35,z+.15,p*.62-.6,2.3);P('#fafbfb',x+p*.62,z-.2,x+p*.95,z+.2,x+p*.95,z+2.9,x+p*.62,z+2.6)}R('#1f5fa8',0,3.3,W,.9);R('#f08a1c',0,3.2,W,.12);for(const x of[1,8,20])Z3.vit(c,x,.1,6,2.8,5,{lisa:1});Z3.por(c,15.4,3,2.8,'#8fa8b8','#1f5fa8')},lat('#d6d9da',4,5,3.7,5),[L3(10.4,3.32,7,.85,'#1f5fa8','COFRE','#fff')]);
  C('i87t',1110.8,1112.8,-7.6,-7.6,.5,{h:7,col:'#1f5fa8',laje:1},c=>{c.R('#1f5fa8',0,0,c.W,c.H);c.R('#e8ecf0',0,0,c.W,1.4);Z3.txt(c,'COFRE',.1,5,c.W-.2,.9,'#fff');c.P('#fff',.5,3.4,1,3.4,1.6,4.6,1.1,4.6);c.P('#f08a1c',.5,4.6,1,4.6,1.6,3.4,1.1,3.4)},c=>c.R('#1b5596',0,0,c.W,c.H))}
// ===== Júlio de Castilhos: da Saldanha até a largada =====
function centroJulio({C,grade,muro,chao,casa,lat}){
  const loja=(cor,q,m)=>c=>{const{R,W,H}=c;Z3.par(c,cor);R('rgba(0,0,0,.35)',0,2.85,W,.12);const p=Math.max(1,Math.round(W/4.6)),w=W/p;for(let i=0;i<p;i++)Z3.vit(c,i*w+.35,.15,w-.7,2.6,3,{q,m})};
  // ---------- lado direito ----------
  // 89 Gold Phone: loja preta estreita
  C('i89',1133.2,1138.9,7.2,7.2,15,{h:7.4,col:'#1a1b1d',laje:1},c=>{const{R,W,H}=c;R('#1b1c1e',0,0,W,H);Z3.rip(c,0,4.7,W,H-4.7,'#222325','#2c2d30',.32);R('#c8a23a',0,3,W,.1);Z3.por(c,.4,1.4,2.6,'#5a6468','#c8a23a');Z3.vit(c,2.1,.15,W-2.5,2.7,3,{q:['#e8c84a','#2f6fd0','#f4f4f2']})},lat('#222325'),[L3(.35,3.2,5,1.3,'#101112','OURO PHONE','#e8c84a')]);
  // 91 Calci: faixa verde sobre a loja, parede branca e pano escuro inclinado
  C('i91',1139.2,1150,7,7,16,{h:9.4,col:'#dcdcd8',laje:1},c=>{const{R,P,W,H}=c;Z3.par(c,'#e6e6e2','#cfcfca',10);P('#55585a',0,5.4,1.8,5.4,3.4,H,0,H);P('#6b6e70',0,5.4,.6,5.4,1.6,H,0,H);R('#23262a',0,0,W,3);Z3.vit(c,.4,.15,4.6,2.7,3,{q:['#c8303a','#e8dcc0','#2a2a2a','#8a5a3a']});Z3.por(c,5.4,1.6,2.6,'#6d7f86');Z3.vit(c,7.4,.15,3,2.7,2,{q:['#c8303a','#e8dcc0','#2a2a2a']})},lat('#d5d5d0'),[X3(.1,3.15,10.6,2.1,c=>{const{R,P}=c;R('#1f8a4c',0,0,12,3);P('#e8641a',0,1.7,0,1.95,10.6,1.95,10.6,1.78);Z3.txt(c,'LOJAS',5.2,1.35,1.5,.35,'#fff');Z3.txt(c,'calci',5,.12,4.6,1.4,'#fff','bold')})]);
  // 94 Casa Bertozzi: prédio bege de cinco andares, vidro no alto, painel do B e a placa "desde 1939"
  C('i94',1150.4,1173,6.8,6.8,26,{h:17.6,col:'#a8987c',laje:1},c=>{const{R,D,P,W,H}=c;Z3.par(c,'#b5a588','#978769',20);for(let k=0;k<3;k++){const z=8.2+k*3;for(const x of[1,6.4]){R('#4a4438',x,z,3.6,1.7);c.J(x+.1,z+.1,1.6,1.5,.4);c.J(x+1.9,z+.1,1.6,1.5,.7);Z3.ar(c,x+3.8,z)}for(let x=11;x<W-1.5;x+=3.6)if(k<2)c.J(x,z+.2,1.9,1.4,(x+k)%3/3)}P('#1c2022',.6,5.2,10.8,5.2,10.8,7.6,.6,7.6);for(let i=0;i<8;i++)P(i%3===1?'#cfe0dc':'#5d7a78',.8+i*1.25,5.35,1.95+i*1.25,5.35,1.95+i*1.25,7.45,.8+i*1.25,7.45);R('#22252a',0,0,W,3.1);for(let i=0;i<4;i++)Z3.vit(c,.5+i*5.6,.15,4.8,2.7,4,{q:i<3?['#1f4f9c','#f4f4f2','#c8a45a']:['#f4f4f2','#f0d8e0']})},c=>{Z3.par(c,'#ab9b7e','#8d7d60');Z3.gr(c,1,c.W-1,5,3,4,5,1.4,1.4,{t:'J'})},[
    X3(.3,3.15,14.6,1.85,c=>{const{R,O}=c;R('#1f4fa0',0,0,16,3);O('#fff',1.1,.92,.86);O('#1f4fa0',1.1,.92,.76);Z3.txt(c,'B',.55,.25,1.1,1.35,'#fff');Z3.txt(c,'BERTOSSI',2.4,.42,8.6,1.35,'#fff');Z3.txt(c,'Tudo num só lugar',5.6,.06,5.4,.34,'#fff','italic')}),
    X3(11.2,5.2,3.4,3.3,c=>{c.R('#22308a',0,0,4,4);Z3.txt(c,'desde',.5,1.95,2.4,.75,'#cfd8f0','normal');Z3.txt(c,'1939',.3,.7,2.8,1.2,'#e8ecf8')}),
    X3(15.1,3.15,7.3,2.1,c=>{c.R('#141517',0,0,8,3);c.R('#8f2420',0,0,8,.1);Z3.txt(c,'CENTRAL DA',.4,1.5,2.8,.42,'#f0ece4');Z3.txt(c,'Costura',.5,.5,5,1.1,'#ff5a44','italic bold');Z3.txt(c,'LINHAS · FIOS · AVIAMENTOS',.5,.16,5,.3,'#d8b48c')})]); // (vídeo de Jader, 1º jan 2027) a Central da Costura fica antes da Bertossi
  C('i94o',1151.4,1163.4,7.4,7.4,.4,{h:22.4,zb:17.8,col:'#1f4fa0',laje:1},c=>{const{R,O,W,H}=c;R('#fff',0,0,W,H);R('#2358b0',.12,.12,W-.24,H-.24);O('#fff',W/2,2.95,3,1.45);O('#2358b0',W/2,2.95,2.7,1.25);Z3.txt(c,'B',W/2-1,2.05,2,1.8,'#fff');Z3.txt(c,'CASA',.6,1.4,2.2,.6,'#fff');Z3.txt(c,'BERTOSSI',.6,.3,W-1.2,1.15,'#fff')},c=>c.R('#1f4fa0',0,0,c.W,c.H));
  // 93 Central da Costura e 96 Ponto Econômico, República, Báh e TIM
  C('i93',1173.2,1178.2,6.4,6.4,15,{h:6.4,col:'#1b2f9c',laje:1},c=>{const{R,W}=c;R('#1b2f9c',0,0,W,6.4);Z3.vit(c,.4,.1,2.6,2.6,2,{q:['#e0408a','#f4f4f2','#2f6fd0','#f2c21c'],m:'#1b2f9c'});Z3.por(c,3.3,1.4,2.6,'#24305a','#1b2f9c')},lat('#1b2f9c'),[X3(.2,3.1,4.6,3,c=>{const{R}=c;R('#1a2a90',0,0,5,4);Z3.txt(c,'CELULARES',.2,1.7,4.2,1,'#ffffff','italic bold');R('#ff4f9a',.3,1.55,4,.1);Z3.txt(c,'VENDA · TROCA · ASSISTÊNCIA',.25,1,4.1,.35,'#dfe6ff');Z3.txt(c,'PORTABILIDADE',.9,.4,2.8,.38,'#dfe6ff')})]);
  C('i96a',1178.4,1183.6,6.2,6.2,16,{h:6.6,col:'#d8501e',laje:1},c=>{const{R,W}=c;R('#d8501e',0,0,W,6.6);for(let x=0;x<W;x+=.24)R('#b23c12',x,2.9,.1,3.7);Z3.vit(c,.3,.1,W-.6,2.6,3,{q:['#c8202a','#2f9ad0','#f4f4f2']})},lat('#c84a1c'),[L3(.45,3.3,4.3,2.6,'#fbf7f0','PONTO','#c8202a','bold',[['ECONÔMICO',.12,.26,'#222']])]);
  C('i96b',1183.8,1187.6,6.2,6.2,16,{h:6,col:'#2f3132',laje:1},c=>{c.R('#2f3132',0,0,c.W,6);Z3.vit(c,.3,.1,c.W-.6,2.6,2,{q:['#1a1a1a','#a08060','#5a6a8a']})},null,[L3(.2,3.5,3.4,1.3,'#26282a','IMPÉRIO','#d8c89a')]);
  C('i96c',1187.8,1191.4,6.2,6.2,16,{h:6.2,col:'#1c2fae',laje:1},c=>{c.R('#1c2fae',0,0,c.W,6.2);c.R('#14217c',0,2.95,c.W,.14);Z3.vit(c,.3,.1,c.W-.6,2.6,2,{q:['#c8303a','#3a8a4a','#e8c84a']})},null,[L3(.3,3.5,3,1.9,'#1c2fae','BÁH!','#ffffff','bold')]);
  C('i96d',1191.6,1196,6.1,6.1,16,{h:6.2,col:'#3f9ae6',laje:1},c=>{c.R('#3f9ae6',0,0,c.W,6.2);Z3.vit(c,.3,.1,c.W-.6,2.6,2,{q:['#1f4fb8','#f4f4f2']})},c=>{c.R('#e6e7e4',0,0,c.W,c.H);c.R('#3f9ae6',0,3,c.W*.45,3.2);Z3.vit(c,.4,.1,4,2.6,2)},[X3(.3,3.3,3.8,1.6,c=>{c.R('#3f9ae6',0,0,4,2);c.R('#e23a3a',.3,.55,.7,.12);c.R('#e23a3a',.3,.8,.7,.12);c.R('#e23a3a',.3,1.05,.7,.12);Z3.txt(c,'TOM',1.2,.25,2.3,1.1,'#fff')})]);
  // 98 Becker: parede branca que sobe em ponta, faixa azul com o raio amarelo
  const bk=(c,n)=>{const{R,P,W,H}=c;Z3.par(c,'#f6f7f4','#e4e6e2',16);for(let z=.5;z<H;z+=.36)R('rgba(120,126,130,.13)',0,z,W,.03);R('#d8dad6',0,H-.25,W,.25);for(let i=0;i<n;i++)Z3.vit(c,1+i*(W-1)/n,.9,(W-1)/n-2.2,2.1,2,{m:'#3a3f46',q:['#1f3f9a','#f2c21c','#f4f4f2']});R('#2a55a8',0,0,W,.4);R('#1a2a9c',0,3.35,W,1.8);P('#f2c81c',0,3.35,W*.2,3.35,0,3.95);P('#f2c81c',W,3.35,W*.78,3.35,W,4)};
  C('i98',1206.4,1229,7.4,7.4,30,{h:9.6,col:'#e2e4e1',laje:1},c=>{bk(c,4);for(const x of[3,5.6])c.V(x,6.6,1.2,1.7,{m:'#8a8d8c'})},c=>{bk(c,4);c.V(20,6.4,2.4,1.6,{m:'#8a8d8c'})},[X3(7.4,2.95,11,3.9,c=>{const{R,P}=c;Z3.limpa(c);P('#1a2a9c',.1,.35,10.7,.15,10.9,2.75,7.7,2.85,7.5,3.7,6.7,3.7,6.2,2.95,3.7,3,3.6,3.7,.5,3.7,.4,2.7,0,2.6);Z3.txt(c,'LOJAS',.6,2.75,2.8,.85,'#ffd21c','italic bold');Z3.txt(c,'DECKER',.45,.5,10,2.1,'#ffffff','italic bold');P('#ffd21c',5.9,2.55,6.9,3.6,7.5,3.6,6.6,2.5)})]);
  C('i98p',1206.6,1222,9.5,9.5,26,{h:11.4,zb:9.6,col:'#dfe1de',tr:1,ca:.01},c=>{Z3.limpa(c);c.P('#e6e8e5',0,0,c.W,0,c.W,.4,c.W*.5,1.7,0,.5);c.P('#c2c4c1',0,.4,c.W*.5,1.6,c.W,.3,c.W,.42,c.W*.5,1.75,0,.55)});
  // 102 Imec: coluna alta com o logo, torre residencial, galeria de colunas e torreão terracota
  const imec=(c,cor)=>{const{R,O}=c;O('#fff',c.W/2,c.H/2,c.W*.44,c.H*.42);O('#d8352a',c.W/2,c.H/2,c.W*.4,c.H*.37);O('#1f3f9a',c.W/2,c.H/2,c.W*.4,c.H*.2);Z3.txt(c,'imec',c.W*.18,c.H*.34,c.W*.64,c.H*.36,'#fff','italic bold')};
  C('i102r',1238,1254,27,27,14,{h:31,col:'#a29a84',laje:1},c=>{const{R,W,H}=c;Z3.par(c,'#b0a890','#918971',16);for(let z=5;z<H-2;z+=2.75){R('#7a5a4c',0,z-.45,W,.5);R('#4a4238',.5,z,4.6,1.9);R('#8f8670',.4,z,4.8,.75);R('#4f7a3c',.6,z+.6,3.8,.35);Z3.jan(c,6,W-.5,z+.4,4,1.3,1.3,{t:'J'})}},c=>{Z3.par(c,'#a89f88','#8a816b');for(let z=5;z<c.H-2;z+=2.75)c.R('#7a5a4c',0,z-.45,c.W,.5);Z3.gr(c,1,c.W-1,5.4,2.75,9,4,1,1.2,{t:'J'})});
  C('i102c',1232,1237.4,24,24,5.4,{h:36,col:'#b7b09a',laje:1},c=>{Z3.par(c,'#bdb6a0','#a29b85')},c=>Z3.par(c,'#b3ac96','#989179'));
  C('i102l',1231.6,1237.8,23.5,23.5,6.4,{h:40.6,zb:36,col:'#c8302a',laje:1},c=>{c.R('#c8302a',0,0,c.W,c.H);c.R('#8f1f1a',0,0,c.W,.5);c.R('#8f1f1a',0,c.H-.4,c.W,.4);Z3.txt(c,'imec',.7,1.1,c.W-1.4,2.3,'#fff','italic bold')},c=>{c.R('#b82a24',0,0,c.W,c.H);Z3.txt(c,'imec',.7,1.1,c.W-1.4,2.3,'#fff','italic bold')});
  C('i102g',1238.4,1262.6,13.2,12.4,14,{h:8.6,col:'#efeeea',laje:1},c=>{const{R,D,W,H}=c;D('#2a2c2c','#151717',0,0,W,3.4);Z3.vit(c,.6,.1,W-1.2,2.9,8,{lisa:1});R('#f4f3ef',0,3.4,W,1.2);R('#b8af9a',0,3.4,W,.12);R('#ece6d8',0,4.6,W,.35);R('#e2661c',0,4.95,W,2);for(let x=0;x<W;x+=W/6)R('#4a5658',x+1.3,5.15,W/6-1.9,1.5);for(let x=0;x<=W;x+=W/6)R('#e2661c',Math.min(x,W-.7),4.95,.7,2);R('#d9d8d2',0,6.95,W,.5);R('#f4f3ef',0,7.45,W,H-7.45);for(let x=0;x<=W;x+=W/6)R('#d8d0be',Math.min(x,W-.6),0,.6,3.4)},lat('#e9e8e3'));
  C('i102q',1263,1273.4,9.6,10,14,{h:9.4,col:'#9c9f8e',laje:1},c=>{const{R,O,W,H}=c;Z3.par(c,'#a9ac9b','#8f9282',8);R('#ecebe6',0,0,W,.6);R('#f6f5f1',0,H-1,W,1);R('#b8af9a',0,H-1.1,W,.12);R('#f6f5f1',W/2-.95,2,1.9,2.7);O('#f6f5f1',W/2,4.7,.95);R('#f6efe2',W/2-.7,2.2,1.4,2.5);O('#f6efe2',W/2,4.7,.7);for(let z=2.3;z<5.2;z+=.25)R('#c8604a',W/2-.62,z,1.24,.06);for(let x=W/2-.6;x<W/2+.6;x+=.25)R('#c8604a',x,2.25,.05,2.8)},c=>{const{R,O,W,H}=c;Z3.par(c,'#9c9f8e','#888b7b',8);R('#f6f5f1',0,H-1,W,1);R('#f6f5f1',0,3.3,W,.4);for(let x=2;x<W-1;x+=3.6){R('#f6f5f1',x-.85,3.9,1.7,2);O('#f6f5f1',x,5.9,.85);R('#b85a34',x-.65,4,1.3,1.9);O('#b85a34',x,5.9,.65)}},[X3(3.7,5.9,3,2,c=>{Z3.limpa(c);imec(c)})]);
  C('i102f',1263.2,1273.2,10.6,10.9,.3,{h:12.6,zb:9.4,col:'#c8c4ba',tr:1,ca:.01},c=>{Z3.limpa(c);const{P,W}=c;P('#cfccc2',0,0,W/2,2.9,W/2,3.2,0,.35);P('#cfccc2',W,0,W/2,2.9,W/2,3.2,W,.35);for(const x of[W*.25,W*.5,W*.75])P('#bdb9ae',x-.12,0,x+.12,0,W/2+.1,2.9,W/2-.1,2.9);P('#cfccc2',0,0,W,0,W,.25,0,.25)});
  // 105 Vida Farmácias na esquina, vermelha e branca
  const vf=(c)=>{const{R,W,H}=c;Z3.par(c,'#efeeea','#d8d6d0');R('#efeeea',0,5.1,W,H-5.1);R('#d42a2e',0,3.2,W,1.9);R('#a81c22',0,3.1,W,.12);const n=Math.max(2,Math.round(W/4));for(let i=0;i<n;i++)Z3.vit(c,.5+i*(W-.6)/n,.3,(W-.6)/n-.6,2.6,2,{q:['#c8202a','#3aa060','#f4f4f2','#2f9ad0']})};
  C('i105',1286,1300,8.6,8,16,{h:6.2,col:'#e6e4de',laje:1},vf,vf,[L3(.6,3.35,6,1.55,'#d42a2e','Vita Farmácias','#fff','italic bold'),L3(7.6,3.35,6,1.55,'#d42a2e','Vita Farmácias','#fff','italic bold')]);
  C('i105t',1291,1309,29,29,14,{h:25.8,col:'#c9c2b0',laje:1},c=>{Z3.par(c,'#d2cbb9','#b8b09c');Z3.gr(c,1,c.W-1,5,2.9,7,5,1.6,1.4,{t:'J'})},lat('#c2bba8',7,5,2.9,4,{t:'J'}));
  // 106 Roma, Luna e Art Modas
  C('i106a',1300.2,1308.6,7.9,7.7,18,{h:6.2,col:'#d9d8d4',laje:1},c=>{const{R,P,W}=c;Z3.par(c,'#e2e1dd','#c9c8c3');Z3.vit(c,.4,.15,4.6,2.7,3,{q:['#2f6fb0','#e8e0d0','#c8a45a']});Z3.por(c,5.3,1.5,2.5,'#7a8a90');Z3.vit(c,7,.15,1.2,2.7,1,{q:['#e8e0d0']});P('#c8c6c0',0,3,W,3,W,3.3,0,3.3)},null,[L3(1.2,3.5,6.2,1.8,'#efc51f','MILÃO','#fff','italic bold',[['MODA NO LAR',.05,.24,'#5a3a7a']])]);
  C('i106b',1308.8,1316,7.6,7.5,18,{h:7,col:'#e87a1c',laje:1},c=>{const{R,W}=c;R('#ee7f1e',0,0,W,7);R('#c9c8c2',0,6.2,W,.8);R('#c9640f',0,3,W,.14);Z3.vit(c,.4,.15,W-.8,2.7,4,{m:'#c9640f',q:['#f0a8c0','#fbeef2','#c8303a']})},null,[L3(.3,3.2,6.6,2.4,'#ee7f1e','ÓTICA','#ffffff','bold')]);
  C('i106c',1316.2,1324,7.5,7.5,18,{h:6.4,col:'#17181a',laje:1},c=>{const{R,P,W}=c;R('#17181a',0,0,W,6.4);P('#7a4a38',0,6,W/2,6.4,W,6,W,5.7,0,5.7);Z3.vit(c,.4,.2,3.4,2.9,2,{b:'#1a2428',a:'#5a7078',q:['#2f6fb0','#1a1a1a']});Z3.vit(c,4.2,.2,3.2,2.9,2,{b:'#1a2428',a:'#5a7078',q:['#c8a45a','#1a1a1a']})},null,[L3(.6,3.7,6.6,1.5,'#141517','Art Modas','#4fb8e8','bold')]);
  // 108 galeria de telhados cerâmicos em ponta
  const G8=[['#e84f93','LUNA','#fff','#8a4a72'],['#8f9a58','','#fff','#4a4d50'],['#17181a','MARMITAS','#e0b860','#3a3d40'],['#f4f2e6','MODA','#3a3a34','#6a6d70'],['#f4f2e6','OUTLET','#b08a2a','#6a6d70'],['#3a2a20','SER TRI','#f4f4f2','#7a7d80']]; // cores pelo vídeo de Jader (1º jan 2027)
  C('i108',1324.2,1347.6,7.5,8.6,16,{h:4.6,col:'#6e6256',laje:1},c=>{const{R,W}=c,p=W/6;for(let i=0;i<6;i++){const x=(5-i)*p;R(G8[i][3],x,0,p,4.6);R('#3a322a',x,0,.3,4.6);Z3.vit(c,x+.45,.15,p-1.9,2.5,2,{q:[['#e8dcc0','#c8303a'],['#8a5a3a','#f4f4f2'],['#e8c0d8','#f4f4f2'],['#2f6fb0','#f07020'],['#c8a45a','#5a3a2a'],['#f4f4f2','#3a8ac0']][i]});Z3.por(c,x+p-1.3,1.05,2.4,'#6d7a7e','#e8e4da');if(G8[i][1])continue;R(G8[i][0],x+.3,2.9,p-.4,1.1)}},c=>{Z3.par(c,'#7a6e62');Z3.vit(c,1,.3,5,2.4,3)},G8.map((g,i)=>g[1]&&L3((5-i)*3.9+.4,2.95,3.3,1.25,g[0],g[1],g[2])).filter(Boolean));
  for(let i=0;i<6;i++){C('i108f'+i,1324.3+i*3.9,1328.1+i*3.9,7.6+i*.19,7.7+i*.19,.2,{h:6.7,zb:4.6,col:'#5a4a40',tr:1,ca:.01},c=>{Z3.limpa(c);const{P,W}=c;P('#8a4a34',0,0,W/2,2.1,W,0);P('#4a4038',.55,.08,W/2,1.65,W-.55,.08);P('#a3a8ae',0,0,W/2,2.1,W/2,1.85,.3,0);P('#a3a8ae',W,0,W/2,2.1,W/2,1.85,W-.3,0)});C('i108r'+i,1325+i*3.9,1327.4+i*3.9,9+i*.19,9+i*.19,10,{h:5.8,zb:4.6,col:'#9a5238',laje:1},c=>c.R('#8a4a34',0,0,c.W,c.H),c=>c.R('#9a5238',0,0,c.W,c.H))}
  C('i108s',1348.2,1351.4,7.4,7.4,.4,{h:7.6,zb:4.6,col:'#cfd0cc',tr:1,ca:.01},c=>{Z3.limpa(c);const{P}=c;P('#3a3c3e',.7,0,2.5,0,3.2,1.5,2.5,3,.7,3,0,1.5);P('#e2e3df',.8,.15,2.4,.15,3.03,1.5,2.4,2.85,.8,2.85,.17,1.5);Z3.txt(c,'CENTRO',.6,1.8,2,.5,'#3a3c3e');Z3.txt(c,'COMERCIAL',.45,1.2,2.3,.45,'#3a3c3e');Z3.txt(c,'JÚLIO DE CASTILHOS',.6,.75,2,.28,'#5a5c5e')});C('i108h',1349.7,1349.95,7.5,7.5,.2,{h:4.6,col:'#26282a',laje:1},c=>c.R('#26282a',0,0,c.W,c.H));
  // 110 centro de vidro e grafite: Sebrae, Doce Amora e Greda
  const gf=c=>{const{R,D,W,H}=c;D('#46494c','#2f3235',0,0,W,H);D('#6f8a98','#1f2a30',.4,.3,W-.8,4.9);for(let x=.4;x<W-.3;x+=1.55)R('#23272a',x,.3,.1,4.9);R('#23272a',.4,2.8,W-.8,.08);R('#3a3d40',0,5.2,W,H-5.2);R('#54585b',0,H-.2,W,.2)};
  C('i110',1352,1372,13.4,15.4,20,{h:7.8,col:'#3f4245',laje:1},c=>{gf(c);c.R('#1b2690',0,5.3,c.W*.66,c.H-5.3)},c=>{gf(c);c.R('#1b2690',0,5.3,c.W,c.H-5.3);Z3.txt(c,'SEBRAS',c.W*.3,5.7,c.W*.4,1.5,'#ffffff','bold')},[L3(13.4,5.4,6.2,1.9,'#7a2438','Doce Amora','#fff','italic bold'),L3(5.6,5.4,6.6,1.9,'#1b2690','SEBRAS','#fff'),L3(.9,1.4,3.4,1.1,'#2f3235','GRIDA','#d8b45a')]);
  // 113 Benoit de vidro: parede vermelha e fachada curva de três andares
  const bn=c=>{const{R,D,W,H}=c;D('#8ab0c8','#2f4452',0,0,W,H);for(let z=3.9;z<H;z+=3.45)R('#dfe6ea',0,z,W,.28);for(let x=0;x<W;x+=1.6)R('#c8d2d8',x,0,.09,H);for(let i=0;i<34;i++)R(i&1?'rgba(255,255,255,.22)':'rgba(20,34,44,.25)',(i*37%W|0)-(i*37%W|0)%1.6,4.2+(i*5%8)*1.72,1.55,1.3);D('#4a5a64','#1a2228',0,0,W,3.3);for(let x=0;x<W;x+=2.4)R('#8f9ba2',x,0,.12,3.3);R('#c4252b',0,H-1.1,W,1.1)};
  C('i113',1404.6,1430.6,8.8,8.8,22,{h:18.6,col:'#c4252b',laje:1},c=>{bn(c);c.R('#c4252b',0,0,2.6,c.H);c.R('#a31c22',2.45,0,.15,c.H);c.R('#dfe3e4',2.6,3.3,c.W-2.6,.55)},bn,[L3(9.4,4.6,10.6,2.7,'#c4252b','BENITO','#fff','italic bold')]);
  C('i113l',1430.8,1431.2,8.7,8.7,16,{h:20.4,col:'#c4252b',laje:1},c=>c.R('#c4252b',0,0,c.W,c.H),c=>c.R('#c4252b',0,0,c.W,c.H));
  C('i113t',1404.4,1428,6.9,6.9,1.9,{h:3.85,zb:3.35,col:'#d8dcdd',laje:1},c=>c.R('#e4e8e9',0,0,c.W,c.H),c=>c.R('#d0d4d5',0,0,c.W,c.H));
  // 114 prédio escuro de dois andares: MK e Alma Pampa
  C('i114',1432.6,1446.6,8.6,8,16,{h:8.4,col:'#6f6350',laje:1},c=>{const{R,D,W,H}=c;Z3.par(c,'#85775f','#675b47',12);R('#5a4e3c',0,H-.5,W,.5);D('#5f6a6c','#262c2e',.4,4.6,W-.8,2.3);for(let x=.4;x<W;x+=1.7)R('#b8ac94',x,4.6,.1,2.3);R('#a08e70',0,3.7,W,.6);R('#4a3a2c',0,3.3,W,.45);for(let i=0;i<3;i++){Z3.vit(c,.7+i*4.6,.15,3.8,2.9,3,{q:[['#f0b8c8','#f4f4f2'],['#c8a45a','#6a4a3a'],['#c8a45a','#e8dcc0']][i]});R('#d8d2c4',i*4.6,0,.5,3.3)}},lat('#6f6350',1,4.7,3,3),[L3(8.6,4.7,4.6,2.1,'#1a1b1c','MK','#e8e8e4','normal',[['COSMÉTICOS',.05,.26,'#e8e8e4']]),L3(1,4.8,5.6,1.7,'#5a3420','ALMA GAÚCHA','#e8c88a')]);
  // 116 Sorrifácil azul com jardim
  C('i116',1447,1457.4,7.8,8.4,16,{h:6.8,col:'#1f7ae0',laje:1},c=>{const{R,O,D,W,H}=c;R('#2a84ea',0,0,W,H);R('#1b66c0',0,3,W,.15);D('#1a2a3a','#2f4458',.6,0,5.2,2.8);R('#1b66c0',6.4,0,3.4,2.9);Z3.vit(c,6.7,.2,2.8,2.4,2,{q:['#f4f4f2','#8ac8f8']})},lat('#1f74d6'),[X3(.5,3.4,9.4,2.7,c=>{const{R,O,P}=c;R('#2a84ea',0,0,12,4);Z3.txt(c,'sorriso fácil',.5,.9,6.6,1.5,'#fff','bold');Z3.txt(c,'sorrir é uma conquista',1.4,.3,5.6,.5,'#dbeaff','normal');O('#fff',8.2,1.7,.85,.75);O('#2a84ea',8.2,2,.95,.62)})]);
  C('i116j',1447.4,1450.6,7,7,.7,{h:.7,col:'#4f8a3c',laje:1},c=>{c.R('#5a9444',0,0,c.W,c.H);c.R('#8a5a3a',0,0,c.W,.15)});
  // 117 Schuh laranja
  C('i117',1457.8,1468,8.6,8.6,18,{h:6.4,col:'#efece4',laje:1},c=>{const{R,P,W}=c;Z3.par(c,'#f2efe8','#dcd8ce',6);R('#e0561c',0,4.1,W,2.3);R('#b8420f',0,4.05,W,.12);R('#8a6a4a',0,3.4,W,.65);Z3.vit(c,.6,.8,3.6,2.1,2,{m:'#6a4a30'});R('#3a2418',4.7,.2,2,3.1);for(let z=.32,k=0;z<3.2;z+=.34,k++)for(let x=4.82+(k&1)*.16;x<6.5;x+=.36)P('#efe6d6',x,z,x+.24,z+.05,x+.27,z+.2,x+.1,z+.27,x-.03,z+.14);Z3.por(c,7.4,1.9,2.6,'#5a3a24','#c8a070')},lat('#e4e0d6'),[X3(1.2,3.8,5.4,2.4,c=>{const{P}=c;Z3.limpa(c);P('#e8c83a',.1,.75,2.6,.05,5.3,.75,5.3,1.7,2.6,2.35,.1,1.7);P('#e85a1c',.25,.85,2.6,.2,5.15,.85,5.15,1.6,2.6,2.2,.25,1.6);Z3.txt(c,'Schuh',.7,.5,4,1.45,'#fff','italic bold')})]);
  // 119 Cresci e Perdi amarela e azul, no prédio de empena inclinada
  C('i119',1468.4,1474.6,9.4,10,14,{h:6.4,col:'#3f4346',laje:1},c=>{const{R,W}=c;R('#f2c81e',0,0,W,6.4);R('#1f8ad0',0,0,W,.8);R('#1f8ad0',0,3,W,.2);Z3.vit(c,.5,.9,3.4,2,2,{q:['#e23a86','#2f9ad0','#f4f4f2']});Z3.por(c,4.4,1.8,2.6,'#6d8fa0','#1f8ad0');Z3.vit(c,6.7,.9,3.4,2,2,{q:['#e23a86','#3aa060','#f4f4f2']})},lat('#44484b'),[L3(1,3.6,8.6,2.2,'#1f8ad0','Cresci e Larguei','#ffe23a','bold')]);
  C('i119f',1468.4,1474.6,9.6,10.2,12,{h:9.6,zb:6.4,col:'#44484b',laje:1},c=>{c.R('#4a4e51',0,0,c.W,c.H);c.V(1,.7,2.4,1.4,{m:'#6a6e70'});c.V(6.6,.7,2.4,1.4,{m:'#6a6e70'})},c=>c.R('#44484b',0,0,c.W,c.H));
  // ---------- lado esquerdo ----------
  // 90 Quinta e Quentão e Visão Solidária: lojas azuis
  // (vídeo de Jader, 1º jan 2027) na esquina fica a farmácia: térreo branco com vidro e painéis amarelos, faixa alta azul-anil com o nome;
  // depois dela a 5Quentão, de faixa anil e vitrine escura, e a loja azul pequena
  C('i90',1126,1147.8,-8.8,-8.8,18,{h:8.4,col:'#22246e',laje:1},c=>{const{R,W,H}=c,A=12.6,B=18.6;R('#f3f4f6',0,0,A,3.5);R('#22246e',0,3.5,A,H-3.5);R('#f2c230',0,3.38,A,.14);R('#23257a',0,H-.3,A,.3);
      for(let i=0;i<3;i++){const x=.5+i*4.05;Z3.vit(c,x,i===1?.12:1.25,3.5,i===1?3:1.9,3,{m:'#e8eaee',a:'#a9c4d0',b:'#4a6676',q:['#f4f4f2','#22246e','#f2c230','#5ab0d8']});if(i!==1)R('#f2c230',x,.12,3.5,1.1)}
      R('#1d1f62',A,0,B-A,H);R('#1b1e5e',A,3.3,B-A,.14);Z3.vit(c,A+.4,.15,B-A-.8,2.9,3,{q:['#f2c21c','#c8202a','#f4f4f2']});
      R('#2f7fd0',B,0,W-B,H);R('#fff',B,3.1,W-B,.12);R('#2466ad',B,H-.5,W-B,.5);Z3.vit(c,B+.3,.15,W-B-.6,2.7,2,{q:['#f4f4f2','#8ac8f8']})},
    c=>{const{R,W,H}=c;R('#f3f4f6',0,0,W,3.5);R('#22246e',0,3.5,W,H-3.5);R('#f2c230',0,3.38,W,.14);R('#23257a',0,H-.3,W,.3);const n=Math.max(2,W/4.4|0),p=(W-1)/n;for(let i=0;i<n;i++){const x=.5+i*p+.3;Z3.vit(c,x,1.25,p-.6,1.9,3,{m:'#e8eaee',a:'#a9c4d0',b:'#4a6676',q:['#f4f4f2','#22246e','#f2c230']});R('#f2c230',x,.12,p-.6,1.1)}Z3.txt(c,'PANVAL',W*.28,4.9,W*.44,1.7,'#ffffff','bold');Z3.txt(c,'FARMÁCIAS',W*.36,4.25,W*.28,.55,'#ffffff','bold')},
    [L3(2.6,4.85,7.4,1.9,null,'PANVAL','#ffffff','bold'),L3(4.4,4.2,3.8,.6,null,'FARMÁCIAS','#ffffff','bold'),L3(12.9,4.5,5.4,1.5,null,'5QUENTÃO','#ffffff','bold'),L3(18.8,3.6,2.8,1.1,'#f6fafc','OLHAR SOLIDÁRIO','#1f6fb0')]);
  // 92 muro de tijolo com topo inclinado e portão
  C('i92',1148.2,1161.4,-7.6,-7.6,.4,{h:3.4,col:'#94472c',tr:1,ca:.01},c=>{const{g,P,R,W}=c;Z3.limpa(c);R('#4a4c4e',0,0,3.4,2.5);for(let x=0;x<3.4;x+=.25)R('#5d6062',x,0,.12,2.5);R('#c9c4b8',3.4,0,.5,3);g.save();g.beginPath();const k=c.kx,ky=c.ky,y=z=>c.h-z*ky;g.moveTo(3.9*k,y(0));g.lineTo(W*k,y(0));g.lineTo(W*k,y(3.3));g.lineTo(3.9*k,y(2.2));g.closePath();g.clip();Z3.tij(c,3.9,0,W-3.9,3.4,'#a8553a','#87402a');g.restore();P('#c9c4b8',3.9,2.2,W,3.3,W,3.4,3.9,2.32);for(let x=6;x<W;x+=2.6)R('#87402a',x,0,.35,2.2+(x-3.9)*.11)});
  // 95 Flavia Eliel: painéis de tijolo, brises escuros e ar-condicionado
  C('i95',1161.8,1175.2,-8.4,-8.4,17,{h:14.2,col:'#7a7d80',laje:1},c=>{const{R,W,H}=c;Z3.par(c,'#8d9093','#74777a',12);for(let z=4.4;z<H-1.6;z+=3.05)for(let i=0;i<4;i++){const x=.5+i*3.25;Z3.tij(c,x,z-.6,1.05,2.6,'#a8553a','#87402a');R('#2f3335',x+1.15,z-.1,1.8,1.9);c.J(x+1.2,z,1.7,1.7,((i*3+z|0)%5)/6);if((i+(z|0))%2)Z3.ar(c,x+1.4,z-.85)}R('#4a4d50',0,3.3,W,.5);R('#17181a',0,0,W,3.3);Z3.vit(c,.5,.15,5.6,2.4,3,{q:['#c8a45a','#f4f4f2','#8a5aa8']});Z3.por(c,6.6,1.6,2.5,'#6a7478');Z3.vit(c,8.8,.15,4,2.4,2,{q:['#c8a45a','#f4f4f2']})},c=>{Z3.par(c,'#a9acae','#8d9092');for(let z=3;z<c.H;z+=3.6)c.R('#7f8285',0,z,c.W,.08)},[L3(3.2,2.6,7,.7,'#17181a','FLORA ELIEL','#e8d8b0')]);
  // 97 prédio branco com a faixa vermelha ondulada
  C('i97',1175.6,1195.4,-7.6,-7.6,20,{h:10.4,col:'#eceae6',laje:1},c=>{const{R,P,D,W,H}=c;Z3.par(c,'#f4f3f0','#dcdad5',16);D('#8aa4ac','#3a4a52',2,6,5.6,3.2);D('#8aa4ac','#3a4a52',11,6,6.4,3.2);for(const x of[3.8,5.7,13.1,15.2])R('#eceae6',x,6,.12,3.2);const on=(z,a,cor)=>{const q=[];for(let x=0;x<=W+.01;x+=W/24)q.push(x,z+Math.sin(x/W*6.5)*.35);for(let x=W;x>=-.01;x-=W/24)q.push(x,z+a+Math.sin(x/W*6.5+.7)*.35);P(cor,...q)};on(3.5,1.5,'#d04a50');on(4.1,.3,'#e27478');for(let i=0;i<4;i++)Z3.vit(c,.6+i*4.9,.15,4.2,2.7,3,{lisa:1})},c=>{Z3.par(c,'#efeeea','#d6d4cf');c.R('#d04a50',0,3.6,c.W,1.4);Z3.vit(c,1,.15,6,2.7,4,{lisa:1});Z3.jan(c,1,c.W-1,6.2,4,2,2.4,{m:'#f4f3f0'})});
  // 100 Solar azul da esquina; 99 Monjuá; Vício Fatal e 101 Benoit
  // (vídeo de Jader, 1º jan 2027) na esquina, prédio branco baixo com portas de enrolar e marquise de treliça; depois Manjuá verde-clara, Solar azul-clara e Benito
  C('i100',1206.6,1218.8,-8,-8,20,{h:7.4,col:'#e9e9e5',laje:1},c=>{const{R,P,W,H}=c;Z3.par(c,'#f1f1ed','#dededa',14);R('#d2d3cf',0,H-.9,W,.16);R('#c4c6c2',0,0,W,.3);for(let i=0;i<4;i++){const x=.5+i*2.95;R('#8f9496',x,.15,2.4,2.9);for(let z=.25;z<3;z+=.2)R('#767b7e',x,z,2.4,.05);R('#5f6467',x,3.02,2.4,.08)}R('#9aa0a3',0,3.5,W,.14);R('#9aa0a3',0,5,W,.14);for(let x=0;x<W;x+=1.5){P('#9aa0a3',x,3.6,x+.1,3.6,x+.8,5,x+.7,5);P('#9aa0a3',x+1.5,3.6,x+1.4,3.6,x+.7,5,x+.8,5);R('#9aa0a3',x,3.5,.08,1.5)}},c=>{Z3.par(c,'#efefeb','#dadad6');c.R('#d2d3cf',0,c.H-1.3,c.W,.18)},[]);
  C('i99',1219,1227.4,-7.9,-7.9,20,{h:7.4,col:'#bcd8c4',laje:1},c=>{const{R,W,H}=c;R('#bcd8c4',0,0,W,H);R('#174a34',0,0,.7,H);R('#174a34',0,H-.25,W,.25);R('#9dbfa8',0,3.2,W,.14);Z3.vit(c,1,.2,W-1.4,2.8,4,{m:'#dfe8e0',q:['#8a5a3a','#c8303a','#e8dcc0','#2f9ad0']})},lat('#a9c8b2'),[X3(1.1,3.7,6.9,2.7,c=>{const{R}=c;R('#bcd8c4',0,0,8,3);R('#8fb020',0,.1,.7,2.5);Z3.txt(c,'MANJUÁ',.95,.5,5.8,1.7,'#e8b400','bold')})]);
  C('i99b',1227.6,1235.6,-7.8,-7.8,18,{h:6.8,col:'#5fb2ea',laje:1},c=>{const{R,W,H}=c;R('#62b6ee',0,0,W,H);R('#3f8fc8',0,3.1,W,.14);R('#2a3540',.3,.15,3.6,2.85);for(let z=.3;z<3;z+=.2)R('#3a4651',.3,z,3.6,.05);Z3.vit(c,4.2,.15,W-4.6,2.8,3,{q:['#f4f4f2','#f2c21c','#8ab8f0']})},null,[X3(.4,3.5,7.2,2.5,c=>{const{R,P}=c;R('#62b6ee',0,0,8,3);Z3.txt(c,'LOJAS',.2,.55,2.5,1.1,'#ffffff','bold');P('#3c9a3a',2.95,.35,2.95,1.75,3.6,2.35,4.25,1.75,4.25,.35);P('#62b6ee',3.15,.55,3.15,1.65,3.6,2.05,4.05,1.65,4.05,.55);P('#e8641a',3.3,.85,3.9,.85,3.9,1,3.3,1);Z3.txt(c,'SOLAR',4.4,.55,2.6,1.1,'#ffffff','bold')})]);
  C('i101',1235.8,1247.6,-7.7,-7.7,20,{h:6.6,col:'#c4252b',laje:1},c=>{const{R,W}=c;R('#e8e6e2',0,0,W,6.6);R('#d23a44',0,3.1,W,2.9);R('#f4f2ee',0,2.95,W,.35);Z3.vit(c,.5,.2,5,2.6,3,{q:['#f4f4f2','#c4252b','#8a9aa8']});Z3.vit(c,6.2,.2,5,2.6,3,{q:['#f4f4f2','#c4252b','#8a9aa8']})},lat('#dcdad5'),[L3(1.6,3.45,8.4,2.1,'#c01824','BENITO','#fff','italic bold')]);
  C('i101t',1236,1236.5,-5.6,-5.6,2,{h:10.6,zb:3.2,col:'#b81f28',laje:1},c=>c.R('#b81f28',0,0,c.W,c.H),c=>{c.R('#b81f28',0,0,c.W,c.H);const{g,kx,ky,h}=c;g.save();g.translate(1*kx,h-.5*ky);g.rotate(-Math.PI/2);g.fillStyle='#fff';g.textAlign='left';g.textBaseline='middle';g.font='italic bold '+Math.round(1.35*kx)+'px "Liberation Sans",Arial,sans-serif';const m=g.measureText('BENITO').width;g.scale(Math.min(1.5,6.2*ky/m),1);g.fillText('BENITO',0,0);g.restore()});
  // 103 Filvale e as arcadas brancas; 104 farmácia clara da esquina
  C('i103',1248,1262.8,-7.8,-7.8,20,{h:9,col:'#bba97f',laje:1},c=>{const{R,O,P,W,H}=c;Z3.par(c,'#c9b78e','#b09c72',12);const p=W/4;for(let i=0;i<4;i++){const x=i*p;R('#f8f6f0',x+.25,0,p-.5,2.5);O('#f8f6f0',x+p/2,2.5,p/2-.25);R('#3a4448',x+.55,0,p-1.1,2.45);O('#3a4448',x+p/2,2.45,p/2-.55);Z3.vit(c,x+.65,.1,p-1.3,2.2,2);R('#f8f6f0',x+.7,5,p-1.4,1.9);O('#f8f6f0',x+p/2,6.9,p/2-.7);c.V(x+.95,5.1,p-1.9,1.8,{m:'#8a7a60'})}R('#f8f6f0',0,4.3,W,.2);for(let x=0;x<W;x+=.3){R('#f8f6f0',x,4.5,.12,.8)}R('#f8f6f0',0,5.25,W,.12);R('#f8f6f0',0,8.1,W,.3);P('#eae4d6',W/2-3,8.4,W/2,9,W/2+3,8.4)},lat('#bba97f',2,1.4,3.6,3),[L3(4.2,3.55,6.4,.72,'#2a5a3a','FILVALES','#f4f0e0')]);
  C('i104',1263,1277.2,-7.8,-7.8,20,{h:9.4,col:'#e6e4dc',laje:1},c=>{const{R,W,H}=c;Z3.par(c,'#f2f0ea','#dfdcd3',12);R('#b9a276',0,0,1.5,H);R('#f8f7f2',0,H-.5,W,.5);for(let i=0;i<3;i++)c.V(2.2+i*4,5.4,3.3,2.5,{m:'#8d9698',n:3});R('#eceef2',0,3.1,W,1.7);R('#16264e',W*.72,4,W*.28,.8);R('#2447b0',W*.72,3.1,W*.28,.9);R('#c9ced8',0,3,W,.12);for(let i=0;i<3;i++)Z3.vit(c,1.8+i*4.15,.2,3.5,2.6,3,{q:['#3aa0d8','#f4f4f2','#5ac0a0','#f0b8c8']})},c=>{const{R,W,H}=c;Z3.par(c,'#eeece5','#d9d6cc');R('#f8f7f2',0,H-.5,W,.5);R('#eceef2',0,3.1,W*.6,1.7);R('#2447b0',0,3.1,W*.18,1.7);Z3.vit(c,1,.2,5,2.6,4,{q:['#3aa0d8','#f4f4f2']});Z3.jan(c,1,W-1,5.4,4,2.2,2.4,{m:'#8d9698'})},[L3(3,3.25,6.4,1.35,'#eceef2','FARMÁCIA','#4a5470')]);
  // 107 muro antigo do jardim: base grafite, pilares claros, cerca viva e escada
  const mv=(c)=>{const{R,W,H}=c;Z3.par(c,'#a9a69c','#8f8c82',Math.round(W/2));R('#45484a',0,0,W,1.35);R('#cfccc2',0,H-.16,W,.16);for(let x=0;x<W;x+=3.1){R('#c4c1b6',x,1.35,.55,H-1.35);R('#dedbd0',x-.08,H-.1,.7,.1)}};
  C('i107a',1286,1311,-7.4,-7.4,.5,{h:2.6,col:'#a9a69c',laje:1},mv);C('i107b',1315,1334.4,-7.4,-7.4,.5,{h:2.6,col:'#a9a69c',laje:1},mv);
  for(const[n,a,b]of[['c',1286,1311],['d',1315,1334.4]])C('i107'+n,a,b,-8,-8,1.2,{h:3.1,col:'#5f8f38',laje:1},c=>{c.D('#a4b83a','#4f7a2c',0,0,c.W,c.H);for(let i=0;i<c.W*14;i++)c.R(['#c8cc4a','#6d9a34','#8fb03c'][i%3],(i*.61803%1)*c.W,2.4+(i*.4142%1)*.7,.09,.09)});
  for(let k=0;k<6;k++)C('i107e'+k,1311.2,1314.8,-7.5-k*.42,-7.5-k*.42,.44,{h:.22*(k+1),col:'#6d6a62',laje:1},c=>c.R(k&1?'#7a776e':'#6d6a62',0,0,c.W,c.H));
  casa('i107h',1296,1308,-19,11,7.6,'#d8c89a',c=>{Z3.par(c,'#dccda0','#c6b78a');Z3.jan(c,.8,c.W-.8,3.9,3,1.7,1.6,{m:'#f4f0e4'})},2);
  // 109 parede cega grafite, moldura branca com vidro, torre de madeira e painel azul da Unifique
  C('i109',1335.2,1347.6,-7.4,-7.4,24,{h:9,col:'#4b4e51',laje:1},c=>{const{R,D,W,H}=c;R('#55585b',0,0,W,H);R('#e2e3df',.3,3.2,5,5);D('#6f8590','#26323a',.75,3.7,4.1,4);for(const x of[2,3.4])R('#dfe1de',x,3.7,.1,4);R('#dfe1de',.3,0,.5,3.2);Z3.vit(c,1,.15,4,2.8,3);Z3.rip(c,5.6,3.1,W-5.6,H-3.1,'#8a5a38','#6b4226',.24,1);R('#1f2224',5.6,0,W-5.6,3.1);Z3.vit(c,6,.15,5.8,2.7,4,{q:['#1f5fd0','#f4f4f2']})},c=>{Z3.par(c,'#4f5255','#44474a');c.R('#3a3d40',0,c.H-.3,c.W,.3)},[X3(6.4,4.6,4.8,2.4,c=>{c.R('#1548b8',0,0,6,3);c.D('#2a6ae0','#1238a0',0,0,4.8,2.4);Z3.txt(c,'Internet',.4,.7,4,1.2,'#fff','bold')})]);
  // 111 Total Cell, Tiger dourado e AFK Racing com o carro saindo da parede
  C('i111',1347.8,1363.4,-7.4,-7.4,24,{h:8.4,col:'#1c1d1f',laje:1},c=>{const{R,O,P,D,W,H}=c;R('#1b1c1e',0,0,W,H);D('#e0ac3c','#b8842a',4.4,3.4,5.6,H-3.4);for(let z=4;z<H;z+=.9)R('rgba(90,60,10,.2)',4.4,z,5.6,.04);Z3.vit(c,.4,.2,3.6,2.8,3,{q:['#2f6fd0','#f4f4f2','#1a1a1a']});Z3.vit(c,4.7,.2,5,2.8,4,{q:['#1a1a1a','#d8a83a','#c8202a']});R('#3a3d40',10,3.2,W-10,H-3.2);Z3.vit(c,10.4,.2,4.8,2.8,3,{lisa:1})},c=>{const{R}=c;R('#2c2e30',0,0,c.W,c.H);Z3.vit(c,.6,.2,6,2.8,4,{lisa:1})},[L3(.3,3.9,3.8,1.5,'#111214','GERAL CELL','#fff'),X3(4.7,4.2,5,2.9,c=>{c.R('#cf9a34',0,0,6,4);c.O('#1a1a1a',2.5,2.15,.62,.55);c.O('#cf9a34',2.25,2.25,.14);c.O('#cf9a34',2.75,2.25,.14);c.P('#1a1a1a',1.9,2.4,2.1,2.85,2.4,2.6);c.P('#1a1a1a',3.1,2.4,2.9,2.85,2.6,2.6);Z3.txt(c,'TIGRE',.4,.3,4.2,1.35,'#1a1a1a','italic bold')}),L3(10.3,5.6,4.9,1.6,'#26282a','AFQ RACING','#e23a3a','italic bold')]);
  C('i111c',1359.6,1361.4,-5.9,-5.9,1.6,{h:5.1,zb:3.5,col:'#121314',laje:1},c=>{const{R,O}=c;R('#151617',0,0,c.W,c.H);R('#4a5a62',.15,.95,c.W-.3,.5);R('#3a3d40',.3,.3,1.2,.2);c.O('#f4f0d8',.3,.6,.16);c.O('#f4f0d8',1.5,.6,.16)},c=>{const{R,O}=c;R('#151617',0,0,c.W,c.H);R('#3a4850',.5,.95,1,.45);O('#2a2c2e',.9,.25,.32);O('#8a8d90',.9,.25,.18)});
  // 115 centro comercial branco em módulos: Botoclinic, Alma, Avatim
  const M=[['#1a1b1d','BOTOCLÍNICA','#e8c8a0'],['#2a2030','AÇAÍ','#c8e04a'],['#f0b8c4','ALMINHA','#7a3a4a'],['#26282a','SMART','#fff'],['#d8dedd','AVATÃ','#2f6a5a'],['#1f7a5a','VERDE','#e8f4e0']];
  // as costas dos módulos dão para a Benjamin: mesma cara do 121
  const costas=c=>{const{R,P,W,H}=c;Z3.par(c,'#d8d0c0','#cbc2b1');const n=Math.max(1,Math.round(W/5)),p=W/n;for(let i=0;i<n;i++){const x=i*p;P('#c2b8a5',x+.2,3.4,x+p-.2,3.4,x+p-.2,H-.3,x+.2,H-1.2);c.V(x+p*.5,3.9,p*.36,2.1,{m:'#4a4640',n:2});Z3.vit(c,x+.3,.1,p-.6,2.6,2)}R('#b5ab98',0,2.9,W,.35);R('#b5ab98',0,H-.25,W,.25)};
  for(let i=0;i<6;i++){const s=1436.4+i*4;C('i115'+i,s,s+3.9,-14.4,-14.4,14,{h:(i&1)?6.8:7.3,col:'#eceeec',laje:1,tras:costas},c=>{const{R,D,W,H}=c;Z3.par(c,'#f6f7f5','#e0e2e0',5);R('#d2d4d2',W-.14,0,.14,H);Z3.vit(c,.45,.15,W-.9,2.7,2,{m:'#f4f4f2',q:[['#f0c8a8','#fff'],['#6a2a8a','#c8e04a'],['#f0b8c4','#fff'],['#2a2a2a','#8ab8e0'],['#c8e0d0','#8a5a3a'],['#3aa060','#fff']][i]});R(M[i][0],.4,3.1,W-.8,2.7)},i===5?costas:c=>{Z3.par(c,'#eceeec','#d6d8d6');for(let z=3;z<6;z+=.4)c.R('#6a6e70',3,z,3,.2)},[X3(.5,3.5,2.9,1.8,c=>{c.R(M[i][0],0,0,4,3);if(i===1)c.O('#c8e04a',1.45,.95,.85),c.O('#2a2030',1.45,.95,.72);if(i===2)c.O('#fff',1.45,1.3,.32);Z3.txt(c,M[i][1],.15,i===2?.2:.45,2.6,i===2?.75:.85,M[i][2],i&1?'bold':'normal')})])}
  // 118 Compasso: ponta branca com o logo e toldos azuis
  C('i118',1460.8,1486,-13.7,-9.1,5,{h:7.4,col:'#eceeec',laje:1,tras:costas},c=>{const{R,O,W,H}=c;Z3.par(c,'#f6f7f5','#e0e2e0',10);for(let i=0;i<2;i++){const x=.3+i*3.5;Z3.vit(c,x,.2,3.1,2.3,3,{q:['#1f2f7a','#f4f4f2','#c8a45a']});}R('#d0d2d0',0,H-.25,W,.25)},c=>{Z3.par(c,'#f2f3f1','#dadcda');Z3.vit(c,.8,.2,4,2.3,3)},[X3(.9,3.5,5.6,3.2,c=>{c.R('#c9cdd0',0,0,7,4);c.O('#1f2f7a',2.8,2.15,.72);c.O('#c9cdd0',2.8,2.15,.55);c.P('#1f2f7a',2.65,2.15,2.8,2.8,2.95,2.15,2.8,1.5);Z3.txt(c,'ESQUADRO',.5,.75,4.6,.62,'#1f2f7a');Z3.txt(c,'CENTRO COMERCIAL VALEIRO',.4,.25,4.8,.36,'#3a3e42')})]);
  C('i118t',1461.4,1485.6,-12.7,-8.3,1.1,{h:3.3,zb:2.5,col:'#1f3a9a',laje:1},c=>{c.D('#2a4ab8','#182e80',0,0,c.W,c.H);for(let x=0;x<c.W;x+=.5)c.R('rgba(255,255,255,.12)',x,0,.06,c.H)},c=>c.R('#1f3a9a',0,0,c.W,c.H))}
// ===== árvores, palmeiras e arbustos vistos nas fotos: [desenho, s, d, largura] =====
const VERDE3=[
  // Benjamin
  ['tree',36,17,5.4],['tree',45,15.5,6],['tree',47,22,6.4],['tree',66,16,5.6],['tree',74,15,5],['jeriva',58,14.2,4.4],
  ['tree',118,9.4,2.6],['tree',129,9.4,2.6],['treepalm',154,9.6,3.2],['treepalm',170,9.6,3.2],['treepalm',184,9.6,3.2],
  ['tree',151,-15,6],['tree',158,-18,6.6],['tree',165,-14.6,6],['tree',172,-17,6.4],['tree',180,-20,6.6],['tree',192,-15,6],['tree',200,-18,6.6],['tree',208,-14.8,5.8],['tree',216,-17.5,6.4],['tree',224,-15,6],
  ['tree',121,-15,5],['tree',128,-14.6,4.6],['treepalm',341,-12,3.4],['treepalm',347,-12,3.4],['treepalm',352.6,-12,3.4],
  // copas grandes à esquerda antes da Alberto Torres (vídeo de Jader, 1º jan 2027)
  ['treerosa',441,-10.4,5],['tree',482,-11.4,6.6],['tree',488,-12.6,7.2],['tree',494,-11.2,6.4],['tree',500,-12.4,6.8],
  // Alberto Torres
  ['tree',541,-7.3,3.8],['tree',551,-7.3,4],['tree',561,-7.4,3.8],['treerosa',570,-7.3,3.6],['tree',601,-7.4,3.8],['tree',609,-7.4,3.6],['tree',548,7.2,3.6],['tree',604,7.3,4],
  ['tree',575,-9.6,4],['tree',593,-9.8,4.4],['treerosa',585.6,-10,3.6],['treecip',714.6,12.4,1.5],['treepalm',698,11.6,3.2],['treepalm',703,12,3],['tree',733.5,-7.2,3],
  ['treerosa',750.6,11.4,4.2],['tree',754.4,12.4,4.6],['treerosa',758.4,11.4,4.2],['treepalm',761.8,11.6,3.6],['tree',738.8,10.4,2.4],
  // Bento e Saldanha
  ['treecip',800.8,6.3,1.1],['tree',822,-11,3.6],['tree',828.4,-13,4.6],['tree',834.4,-11.6,4],['treecip',826,-9.9,1],['treecip',831,-9.8,1],
  ['treepalm',870.6,-6.35,1.5],['treepalm',877,-6.3,1.5],['treepalm',939.6,7.6,4.6],['treepalm',956.4,-8.2,1.6],['treepalm',962,-8.2,1.6],['treerosa',1015,20,4.6],['treepalm',1012.6,12.6,3.4],['tree',1012.6,7.5,2.8],
  ['tree',1064,-10.6,3.4],['treepalm',1071,-10.6,3.2],['tree',1080,-10.8,3.6],['tree',1094,7.6,2.4],
  // Júlio
  ['tree',1174,-6.2,3.4],['jeriva',1145,6.2,2.6],['jeriva',1236.4,8.4,3.2],['tree',1277,12,5],['tree',1282.6,15,5],
  ['tree',1289,-12,5.4],['tree',1295.4,-13,5.8],['tree',1302,-12.4,5.4],['tree',1309.6,-12,4.6],['treecip',1317.4,-10,1.8],['tree',1322,-11.6,4.4],['tree',1329,-12,4.6],
  ['jeriva',1351,9.6,4.2],['jeriva',1373.4,11,4.4],['treepalm',1439.6,-11.4,2.2],['treepalm',1448,-11.4,2.2],['treepalm',1456,-11.4,2.2],['jeriva',1433,6.8,3]];
function centroVerde(a){for(const[im,s,d,w]of VERDE3)a(im,s,d,w)}
// Benjamin Constant entre a rua do hospital e a Alberto Torres, só no 3D (circuito 1): cada fachada segue a foto de rua.
// Referência visual: imagens 360 do Mapillary, autor santamariense, 21/02/2024, CC BY-SA 4.0. As fotos não entram no jogo: tudo aqui é desenho.
// Medidas em metros. Nas pinturas, x cresce para a direita de quem olha o prédio da rua e z sobe a partir da calçada.
const Q3={on:()=>!!(CIR&&CIR.centro),px:9,s0:430,s1:530,fora:['CENTRO OFFICE','HFARMÁCIA','MULTICRED','TUDO EM SEMENTES','DALCÉLIS','TECA ART']};
function q3Zonas(){if(!Q3.on())return;SV=SV.filter(z=>!(z[0]>=Q3.s0&&z[1]<=Q3.s1));SIGNS=SIGNS.filter(t=>FICAM3.includes(t[0]))}
// relevo das fachadas: cada pintura anota o que é fundo (vidro, porta) e o que é saliente (faixa, pilar, peitoril, ar-condicionado)
let Q3R=null;const Q3D={},q3F=(x,z,a,b,d)=>{if(Q3R)Q3R.r.push([x,z,a,b,d])};
function q3Pinta(n,W,H,fn,furo,fina){const p=Math.min(Q3.px,1500/Math.max(W,H));PAINT[n]=[Math.max(4,Math.round(W*p)),Math.max(4,Math.round(H*p)),(g,w,h)=>{
  // placa sem fundo próprio: pinta antes o pedaço da parede que fica atrás dela
  if(!furo&&!fina)Q3D[n]={W,H,r:[]};Q3R=null;
  if(fn.par){const{x,z,W:fW,H:fH,fn:pf}=fn.par,kx=w/W,ky=h/H;g.save();g.translate(-x*kx,z*ky);pf(q3Ctx(g,h,kx,ky,fW,fH));g.restore();g.nu3=1}
  if(!furo&&!fina){Q3R=Q3D[n];if(H>2.2&&W>2)q3F(0,H-.26,W,.26,.24)}
  fn(q3Ctx(g,h,w/W,h/H,W,H));Q3R=null;
  if(!furo){g.globalCompositeOperation='screen';g.fillStyle='#202020';g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over'}}]}
function q3Ctx(g,h,kx,ky,W,H){
  const faixa=(c,x,z,a,b)=>{if(!Q3R||typeof c!=='string'||c[0]!=='#')return;(Q3R.u||(Q3R.u=[])).push([x,z,a,b]);if(a>W*.55&&b>=.14&&b<=1.35&&z>.3)q3F(x,z,a,b,z>2.3&&z<4.7&&b<1.1&&z+b<H-.8?.42:b<.32?.17:.13);else if(b>H*.6&&b<H*.995&&a>=.26&&a<=1.3)q3F(x,z,a,b,.18)};
  const R=(c,x,z,a,b)=>{faixa(c,x,z,a,b);g.fillStyle=c;g.fillRect(x*kx,h-(z+b)*ky,a*kx,b*ky)};
  const T=(t,x,z,sz,c,al,ft)=>{g.font=(ft||'bold')+' '+sz*ky+'px sans-serif';g.textAlign=al||'center';g.textBaseline='middle';g.fillStyle=c;g.fillText(t,x*kx,h-z*ky)};
  const P=(c,...q)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<q.length;i+=2)g.lineTo(q[i]*kx,h-q[i+1]*ky);g.fill()};
  const O=(c,x,z,a,b)=>{g.fillStyle=c;g.beginPath();g.ellipse(x*kx,h-z*ky,a*kx,(b||a)*ky,0,0,7);g.fill()};
  const D=(ca,cb,x,z,a,b)=>{faixa(ca,x,z,a,b);const q=g.createLinearGradient(0,h-(z+b)*ky,0,h-z*ky);q.addColorStop(0,ca);q.addColorStop(1,cb);g.fillStyle=q;g.fillRect(x*kx,h-(z+b)*ky,a*kx,b*ky)};
  // vidro com reflexo do céu e caixilho
  const V=(x,z,a,b,o={})=>{if(a*b>.3){q3F(x,z,a,b,z<.9&&b>1.8?-.4:-.28);if(z>.9&&a<4)q3F(x-.09,z-.13,a+.18,.12,.16)}R(o.m||'#e6e8e8',x-.06,z-.06,a+.12,b+.12);D(o.a||'#7fa6c4',o.b||'#26384a',x,z,a,b);P('rgba(255,255,255,.22)',x+a*.1,z+b,x+a*.38,z+b,x+a*.12,z,x,z,x,z+b*.7);const n=o.n||2;for(let i=1;i<n;i++)R(o.m||'#e6e8e8',x+a*i/n-.035,z,.07,b);R('rgba(0,0,0,.28)',x,z+b-.1,a,.1)};
  // persiana de enrolar branca, meio aberta
  const J=(x,z,a,b,ab)=>{V(x,z,a,b,{n:2});const c=b*(1-ab);R('#eceae4',x,z+b-c,a,c);for(let q=z+b-c+.12;q<z+b;q+=.14)R('rgba(60,60,60,.2)',x,q,a,.035)};
  // manchas de chuva e sujeira do reboco
  const S=(x,z,a,b,q)=>{for(let i=0;i<q;i++){const u=(i*37%101)/101,v=(i*53%89)/89,l=.5+v*b*.35;D('rgba(40,42,44,.17)','rgba(40,42,44,0)',x+u*a,z+b-l,.05+v*.16,l)}};
  return{g,R,T,P,O,D,V,J,S,W,H,h,kx,ky}}
// caixa com frente em d0 (começo) e d1 (fim); d positivo é a direita
function q3Caixa(B,s0,s1,d0,d1,dep,o){const sg=Math.sign(d0),a=ptAt(s0,d0),b=ptAt(s1,d1),c=ptAt((s0+s1)/2,0),L=Math.hypot(b[0]-a[0],b[1]-a[1]);let nx=(b[1]-a[1])/L,ny=-(b[0]-a[0])/L;if((a[0]+nx-c[0])**2+(a[1]+ny-c[1])**2<(a[0]-nx-c[0])**2+(a[1]-ny-c[1])**2){nx=-nx;ny=-ny}
  B.push({q:[a[0],a[1],b[0],b[1],b[0]+nx*dep,b[1]+ny*dep,a[0]+nx*dep,a[1]+ny*dep],s0,s1,sd:sg,aw:'#7a8088',st:0,wall:1,q3:1,L,dep,...o});return L}
function q3Predios(B){if(!Q3.on())return;centroTira(B);
  const C=(nome,s0,s1,d0,d1,dep,o,frente,lado,placas)=>{const L=q3Caixa(B,s0,s1,d0,d1,dep,o),b=B[B.length-1],h=o.h-(o.zb||0);
    if(frente){q3Pinta('q3'+nome,L,h,frente,o.tr||o.vaz,dep<1);b.art='q3'+nome}if(lado){q3Pinta('q3'+nome+'L',dep,h,lado,o.vaz,L<1.2);b.side='q3'+nome+'L'}if(o.tras){q3Pinta('q3'+nome+'T',L,h,o.tras);b.tras='q3'+nome+'T'}
    b.pl=(placas||[]).map(([x,z,a,c,fn],i)=>{const k='q3'+nome+'p'+i;if(frente&&(fn.nu||/Z3\.limpa/.test(fn+'')))fn.par={x,z:z-(o.zb||0),W:L,H:h,fn:frente};q3Pinta(k,a,c,fn);return[k,d0>0?L-x-a:x,d0>0?L-x:x+a,z,z+c]})};
  // ===== lado direito (oeste), do hospital para a Alberto Torres =====
  // 1) esquina: prédio claro de quatro andares, sacadas de vidro verde e painéis metálicos
  const chapa=(R,x,z,a,b)=>{R('#c3c6ca',x,z,a,b);for(let i=0;i<a;i+=.22){R('#e2e4e7',x+i,z,.1,b);R('#8f949a',x+i+.16,z,.04,b)}};
  C('sac',428.3,440.4,5.95,5.95,20,{h:13.2,col:'#d3d3d2'},({R,D,V,S,P,W,H})=>{R('#d3d3d2',0,0,W,H);D('#6a6f74','#565b60',0,0,W,3.7);for(let x=.5;x<W-1.6;x+=2.35){R('#3a3f44',x,.1,2.15,3.1);D('#7d8a92','#3f484e',x+.08,.15,2,2.9)}R('#6d7276',0,3.35,W,.5);R('#e0e0de',0,3.85,W,.3);
    for(const z of[4.15,7.15,10.05]){const topo=z>10;R('#7d7f80',0,z,W,topo?2.1:2.75);const t=W/2;for(let i=0;i<2;i++){const x=i*t;D('#8e9091','#b9bab9',x+1.9,z,t-2.2,topo?2.1:2.7);for(const u of[x+2.4,x+4]){R('#f1efe6',u,z,1.05,2.05);for(let q=z+.1;q<z+2;q+=.13)R('#c9c4b2',u+.06,q,.93,.04);R('#8a8574',u+.5,z,.05,2.05)}
        D('rgba(150,222,208,.92)','rgba(58,138,128,.95)',x+1.75,z-.05,t-1.95,1.05);R('#eef2f2',x+1.75,z+1,t-1.95,.06);P('rgba(255,255,255,.3)',x+2.2,z+1,x+3,z+1,x+2.5,z,x+1.9,z);chapa(R,x+.05,z-.1,1.7,topo?2.2:2.95);q3F(x+1.9,z+1.06,t-2.2,topo?1:1.6,-.55);q3F(x+1.75,z-.05,t-1.95,1.11,.6)}R('#e6e6e4',0,z-.3,W,.3);R('#9b9d9e',0,z-.33,W,.05)}
    R('#e6e6e4',0,12.1,W,.35);D('rgba(160,232,224,.95)','rgba(80,170,164,.95)',0,12.42,W,.78);for(let x=0;x<W;x+=1.5)R('#dff2f0',x,12.42,.05,.78);S(0,4,W,8,14)},
   ({R,S,T,O,D,W,H})=>{R('#d8d8d6',0,0,W,12.45);R('#4a4e52',0,0,W,.5);D('rgba(160,232,224,.95)','rgba(80,170,164,.95)',0,12.42,W,.78);S(0,0,W,12.4,26);for(const z of[6,9])for(const x of[9.5,14.5]){R('#f2f2f0',x-.08,z-.08,1.36,1.16);D('#6f8494','#2c3a46',x,z,1.2,1)}},
   []);
  // 2) Agafarma: prédio antigo com nervuras verticais e persianas brancas
  const nerv=({R,D,J,S,W,H},z0)=>{D('#a9acb0','#97999d',0,z0,W,H-z0);for(let z=z0+.35;z<H-1.6;z+=2.75){R('rgba(50,52,56,.35)',0,z+2.42,W,.08);for(const x of[1.0,4.6]){J(x+.1,z+.75,1.9,1.45,(Math.round(z*7+x*3)%5)/6);R('#7e8186',x-.05,z,2.2,.66);R('#c4c6c9',x-.1,z+.66,2.3,.09)}
      R('#2c3036',3.42,z+1.2,.62,.8);for(let q=0;q<4;q++)R('#6a6f75',3.42,z+1.28+q*.18,.62,.05);R('#1e2124',W-2.9,z-.25,2.6,2.6);D('#3a3e42','#5a5e62',W-2.8,z-.2,2.4,2.4);R('#d8d4c8',W-2.35,z-.2,.95,2);R('#1c1f22',W-2.9,z+.72,2.6,.07);for(let q=W-2.85;q<W-.35;q+=.17)R('#23262a',q,z-.2,.04,.92)}
      for(const x of[.35,3.15,4.22,6.9,W-3.25,W-.32]){R('#c9cbce',x,z0,.24,H-z0);R('#75787d',x+.24,z0,.07,H-z0)}R('#bfc1c4',0,H-.5,W,.5);S(0,z0,W,H-z0,24)};
  C('aga',440.5,452.4,6,6,23,{h:17.4,col:'#a4a7ab'},c=>{const{R,D,V,W}=c;nerv(c,4.9);R('#3b3f43',0,0,W,4.9);D('#15181a','#2c3033',W-3,0,2.7,3.6);R('#b8babc',.0,0,.3,4.9);R('#f1efe8',.3,0,W-3.4,3.2);V(.5,.35,3.6,2.6,{m:'#f4f4f2',n:3,a:'#9fc0cc',b:'#3a4c50'});for(let i=0;i<7;i++)R(['#35a0a8','#4fb39a','#e8e4d8'][i%3],.7+i*.47,.45,.38,.75+(i%3)*.2);R('#ffcf1f',4.25,0,.7,3.2);R('#ffcf1f',8.0,0,.45,3.2);V(5.05,.12,2.9,2.8,{m:'#22282c',n:4,a:'#7e969c',b:'#26302f'});R('#ffcf1f',5.05,1.25,2.9,.12)},
   ({R,S,D,W,H})=>{D('#a6a9ad','#8f9296',0,0,W,H);S(0,0,W,H,34);for(let z=4.6;z<H-2;z+=2.75)for(const x of[5,10.5,16,20]){R('#d9d9d6',x-.07,z-.07,1.24,1.14);D('#5e7280','#27323b',x,z,1.1,1)}R('#8a8d91',0,H-.45,W,.45)});
  C('agam',443.4,452.5,5.05,5.05,1,{h:4.95,zb:3.15,col:'#ffcf1f'},({R,W,H})=>{R('#ffcf1f',0,0,W,H);R('#e0ae0a',0,0,W,.08)},({R,W,H})=>R('#ffcf1f',0,0,W,H),
   [[1.9,.0+3.55,4.5,1.05,({R,T,O,W})=>{R('#ffcf1f',0,0,W,2);T('HFarmácia',1.92,.5,.8,'#1c2f9c');O('#1c2f9c',4.1,.5,.31);O('#ffcf1f',4.1,.5,.24);O('#1c2f9c',4.03,.55,.11);O('#1c2f9c',4.18,.55,.11);}],[7.1,3.5,1.55,.85,({R,T,W})=>{R('#ffcf1f',0,0,W,2);T('Espaço',.72,.6,.32,'#2a4a8a');T('Clínico',.72,.25,.32,'#2a4a8a')}]]);
  // 3) Central Office: torre de vidro azul em moldura verde-água, recuada, com rampa e totem do estacionamento
  const verde='#a9cdc8';
  C('cof',454.6,475.6,17.1,17.1,20,{h:30.5,col:'#a9cdc8',s0:453,s1:478},({g,R,D,P,S,V,W,H})=>{D('#b4d6d1','#8fb8b3',0,0,W,H);const x0=5,x1=W-4.6,a=x1-x0;D('#8fc0ea','#1f3e63',x0,4.6,a,H-6.4);P('rgba(255,255,255,.5)',x0+a*.05,26,x0+a*.45,28,x0+a*.7,25.5,x0+a*.5,22.5,x0+a*.15,23);P('rgba(255,255,255,.35)',x0+a*.5,17,x0+a*.95,19,x0+a*.9,14,x0+a*.6,13.5);P('rgba(12,22,36,.45)',x0,4.6,x1,4.6,x1,9,x0+a*.7,11.5,x0+a*.45,9.5,x0+a*.2,12,x0,10);
     for(let x=x0;x<=x1+.01;x+=a/8)R('rgba(18,34,52,.75)',x-.03,4.6,.06,H-6.4);for(let z=4.6;z<H-1.8;z+=1.25)R('rgba(18,34,52,.7)',x0,z,a,.055);for(const [u,z]of[[2,12],[5,15.8],[3,20.8],[6,24.6]])R('#16222e',x0+a*u/8,z,a/8,1.2);
     for(let z=6.2;z<H-3;z+=2.85)for(const x of[.9,2.8,W-3.7,W-1.8]){R('#dfeeec',x-.06,z-.06,1.12,1.32);D('#5f8fc0','#23405f',x,z,1,1.2)}S(0,4,W,H-5,14);R('#1b2529',x0-3,0,a+6,4.4);D('#2c3a40','#4d5c60',x0-2.8,.1,a+5.6,4);for(const x of[x0-1,x0+a*.35,x0+a*.7,x1+1])R(verde,x,0,.55,4.6)},
   ({R,D,S,W,H})=>{D('#b4d6d1','#96beb9',0,0,W,H);for(let z=5;z<H-2.2;z+=2.85)for(const x of[1.6,5.8,10,14.2]){R('#dcebe9',x-.07,z-.07,3.14,1.24);D('#6f9cc8','#26425f',x,z,3,1.1);R('#dcebe9',x+1.46,z,.08,1.1)}S(0,0,W,H,20)});
  C('cofm',455.5,475.4,14.2,14.2,3,{h:5.2,zb:3.7,col:verde},({R,W,H})=>{R(verde,0,0,W,H);R('#86b0ab',0,0,W,.1);R('#d2e6e3',0,H-.1,W,.1)},({R,W,H})=>R('#9cc4bf',0,0,W,H),[[5.2,4.05,9.4,.95,({R,T,W})=>{R(verde,0,0,W,2);T('CENTRO OFFICE',4.7,.48,.92,'#5d7f7e');T('CENTRO OFFICE',4.66,.52,.92,'#f4faf9')}]]);
  C('cofw',453,454.4,8.2,8.2,16,{h:10.5,col:'#8db5af'},({R,D,W,H})=>D('#9cc4bf','#7fa7a2',0,0,W,H),({R,D,S,W,H})=>{D('#9cc4bf','#86aea9',0,0,W,H);S(0,0,W,H,18)});
  const piso=({R,W,H})=>{R('#b5b1a7',0,0,W,H);R('#cbc7bd',0,H-.1,W,.1)};C('cofp',454.5,477.4,8.1,8.1,9.1,{h:.62,col:'#a8a49a',laje:1},piso,piso);// piso do recuo
  C('cofr',459,473,9.3,9.3,.35,{h:1.25,col:'#b9b6ae',tr:1,ca:.01},({g,R,W,H})=>{g.clearRect(0,0,g.canvas.width,g.canvas.height);R('#b9b6ae',0,0,W,.35);for(const z of[.55,.85,1.14])R('#f2f4f4',0,z,W,.075);for(let x=0;x<W;x+=1.7)R('#f2f4f4',x,0,.08,1.2)});
  C('coft',474.2,475.1,8.6,8.6,.35,{h:4.7,col:'#2c5a55'},({g,R,T,O,W,H})=>{R('#eef2f1',0,0,W,H);R('#2c5a55',0,0,W,.35);O('#2c5a55',W/2,H-.5,.34);T('E',W/2,H-.52,.5,'#fff');[...'ESTACIONA'].forEach((c,i)=>T(c,W/2,H-1.18-i*.36,.36,'#2c5a55'))},({R,W,H})=>R('#e2e8e6',0,0,W,H));
  // 4) Vida Doce: pilastras brancas, painéis de pedra e sacadas do lado do hospital
  C('vid',477.6,489,7.15,7.15,18,{h:16.2,col:'#dcdcd8'},({R,D,J,S,O,V,T,W,H})=>{R('#e4e4e0',0,0,W,H);for(let z=4.1;z<H-1.4;z+=2.8){for(const x of[.5,3.75]){R('#77746f',x,z-.1,2.5,1.05);for(let i=0;i<60;i++)O(['#5f5c58','#8d8a84','#a19d96'][i%3],x+.08+(i*41%59)/59*2.34,z-.05+(i*29%47)/47*.93,.075,.05);J(x+.05,z+1.0,2.4,1.45,(Math.round(z*5+x*7)%6)/7);R('#d0d0cc',x,z+2.5,2.5,.12)}
     const x=W-4.1;R('#5d6062',x,z-.25,3.6,2.65);D('#77797a','#94969a',x+.1,z-.2,3.4,2.5);R('#6b5a48',x+.5,z-.2,1.1,2.1);V(x+1.95,z+.6,1.2,1.3,{n:2});D('rgba(196,216,214,.92)','rgba(120,140,140,.95)',x,z-.25,3.6,1);R('#e8eaea',x,z+.74,3.6,.06);R('#e6e6e2',x-.1,z-.42,3.8,.2);q3F(x+.1,z+.8,3.4,1.5,-.55);q3F(x-.1,z-.42,3.8,1.22,.7)}
     for(const x of[0,3.05,6.35,W-.45]){R('#f2f2ef',x,3.7,.65,H-3.7);R('#b3b3ae',x+.65,3.7,.07,H-3.7)}R('#f4f4f0',0,H-.55,W,.55);S(0,3.8,W,H-4,18);
     R('#3a3734',0,0,W,3.7);R('#f28c1c',0,0,.35,3.4);V(.5,.5,3.3,2.5,{m:'#e8e4da',n:3,a:'#a6b6b8',b:'#4a5654'});for(let i=0;i<9;i++)O(['#e84a8a','#f2c21c','#3aa0d8','#8a4ab8'][i%4],.8+i*.34,.75+(i%3)*.24,.13);R('#f2a51c',3.95,0,.75,3.3);R('#d8661c',4.05,1.1,.55,.45);R('#d8661c',4.05,1.8,.55,.45);V(4.8,.1,2.6,2.6,{m:'#5a5650',n:4});R('#f2a51c',7.5,0,.55,3.3);R('#cfcfca',W-3.1,0,3.1,3.7);R('#4a4c4e',W-2.8,.05,2.5,2.9);for(let x=W-2.75;x<W-.35;x+=.16)R('#d8dad8',x,.05,.06,2.9);R('#d8dad8',W-2.8,1.5,2.5,.08)},
   ({R,D,S,W,H})=>{D('#e0e0dc','#d0d0cc',0,0,W,H);D('#a9cdc8','#93bab5',4,0,W-4,9.6);S(0,0,W,H,26);for(let z=10.2;z<H-1.6;z+=2.8)for(const x of[5.5,9.5,13.5]){R('#f4f4f2',x-.07,z-.07,1.34,1.14);D('#6f8494','#2c3a46',x,z,1.2,1)}for(let z=4.1;z<H-1.4;z+=2.8){R('#5d6062',.4,z-.25,2.4,2.65);D('rgba(196,216,214,.92)','rgba(120,140,140,.95)',.4,z-.25,2.4,1);R('#e6e6e2',.3,z-.42,2.6,.2)}},
   [[.35,2.95,3.6,.95,({R,T,W})=>{R('#7a3a86',0,0,W,2);R('#c86aa8',0,0,W,.12);T('Vida Mel',W/2,.52,.6,'#ffe14a','center','italic bold')}]]);
  C('vidt',480.9,484.9,6.55,6.55,.62,{h:4.35,zb:2.75,col:'#f28c1c'},({R,D,T,W,H})=>{D('#ff9a2c','#ee7f14',0,0,W,H);T('Vida Mel',W/2,1.16,.52,'#8a2a72','center','italic bold');T('(51) 3748.4308',W/2,.66,.42,'#fff');T('FB.COM/VIDADOCEFESTA',W/2,.25,.24,'#fff');for(let x=0;x<W;x+=.3)R('#fff2e0',x,0,.15,.07)},({R,W,H})=>R('#d8720f',0,0,W,H));
  // 5) Tere Art: dois andares, beiral e moldura verde-escuros
  C('ter',489.2,499.3,7.6,9.85,14,{h:7.9,col:'#e6e6e0'},({R,D,V,S,W,H})=>{R('#e8e7e1',0,0,W,H);R('#1d4a33',0,7.1,W,.8);R('#2a6245',0,7.1,W,.12);for(const x of[0,W*.66,W-.45])R('#1d4a33',x,0,.45,H);const p=(x,a)=>{R('#f2f1ec',x-.1,4.55,a+.2,2.1);D('#5d6f78','#22292e',x,4.65,a,1.9);for(let i=0;i<4;i++){R('#3a2f28',x+i*a/4+.03,4.65,a/4-.06,1.9);for(let q=4.75;q<6.5;q+=.13)R('#5c4c40',x+i*a/4+.08,q,a/4-.16,.05)}};p(1.1,2.4);p(4.1,1.9);p(W*.66+.95,1.9);
     R('#dcdbd4',0,3.95,W,.35);for(let x=.5;x<W-.4;x+=.2)R('#2b3330',x,4.3,.05,.95);R('#2b3330',.45,5.22,W-.9,.08);for(let i=0;i<16;i++)R(['#3f7a34','#5a9a44','#2f5f2a'][i%3],3+i*.13,5.25+(i%4)*.07,.2,.22);
     R('#101214',0,0,W,3.95);D('#26282b','#07080a',.5,0,3.1,3);R('#1d4a33',0,0,.45,3.95);V(4.1,.35,2.5,2.45,{m:'#1c1e20',n:2,a:'#6f7f86',b:'#1c2224'});R('#efe6d6',4.4,.4,.7,1.9);R('#b89a78',5.2,.4,.5,1.7);R('#7a8a5a',5.9,.4,.45,2);V(7.1,.1,1.5,2.7,{m:'#1c1e20',n:2,a:'#6f7f86',b:'#1c2224'});V(W-1.5,.35,1.05,2.4,{m:'#1c1e20',n:1,a:'#6f7f86',b:'#1c2224'});S(.4,4,W-.8,3,8)},
   ({R,D,S,W,H})=>{D('#dcdbd5','#c8c7c0',0,0,W,H);R('#1d4a33',0,7.1,W,.8);R('#1d4a33',0,0,.4,H);S(0,0,W,7,18)},
   [[3.75,3.0,6.2,.85,({R,T,W})=>{R('#0c0d0f',0,0,W,2);T('Teca Art',3.05,.45,.62,'#fff','center','italic bold');T('CORTINAS E',.72,.56,.2,'#e8e8e8');T('PERSIANAS',.72,.3,.2,'#e8e8e8');T('PAPEL DE',5.45,.56,.2,'#e8e8e8');T('PAREDE',5.45,.3,.2,'#e8e8e8')}],[.5,3.05,3.1,.75,({R,T,O,W})=>{R('#c9d4d2',0,0,W,2);O('#1f7a72',.36,.38,.24);T('GREGÓRIO & FONTANA',1.82,.48,.25,'#24423f');T('CORRETORA',1.82,.2,.17,'#24423f')}]]);
  // 6) Munay: dois andares, pilares e janelas em faixa
  C('mun',499.4,507.6,10.05,10.25,13,{h:7.5,col:'#c9cac8'},({R,D,V,S,O,W,H})=>{R('#cfd0ce',0,0,W,H);R('#e6e6e3',0,6.7,W,.8);R('#9a9c9b',0,6.62,W,.08);for(let i=0;i<3;i++){const x=.35+i*(W-.3)/3;V(x,4.5,(W-.3)/3-.42,1.7,{m:'#e2e4e2',n:4,a:'#5c6b74',b:'#23292d'})}for(let i=0;i<4;i++){R('#e9e9e6',i*(W-.3)/3,3.4,.3,H-3.4);R('#8f918f',i*(W-.3)/3+.3,3.4,.06,H-3.4)}R('#d9dad8',0,3.3,W,.9);
     R('#b9bab8',0,0,W,3.3);V(.3,.3,2.9,2.4,{m:'#d8dad8',n:3,a:'#a8bcc0',b:'#4a585c'});for(let i=0;i<5;i++)O(['#d84a4a','#3a8ad8','#e8b83a'][i%3],.7+i*.5,.9+(i%2)*.4,.2);R('#f0f0ee',3.45,0,1.15,2.6);R('#a8b2b4',3.6,.2,.85,2.2);R('#e4e5e3',4.8,0,W-5,3);for(let z=.15;z<2.9;z+=.62)R('#9aa3a4',5,z,W-5.4,.5);S(0,3.4,W,4,16)},
   ({R,D,S,W,H})=>{D('#c6c7c5','#b2b3b1',0,0,W,H);S(0,0,W,H,16)});
  C('munt',503.4,507.5,9.3,9.4,.8,{h:3.45,zb:2.8,col:'#4fb8b4'},({R,W,H})=>{for(let x=0;x<W;x+=.5)R(x%1<.5?'#4fb8b4':'#7fd4cf',x,0,.5,H);R('#eafaf8',0,0,W,.07)},({R,W,H})=>R('#3f9a96',0,0,W,H));
  C('munp',502.9,505.3,9.2,9.25,.15,{h:4.75,zb:3.45,col:'#e6efe8',tr:1,ca:.01},({g,R,T,O,W,H})=>{g.clearRect(0,0,g.canvas.width,g.canvas.height);O('#8aa89c',W/2,H/2,W/2,H/2);O('#eef4ee',W/2,H/2,W/2-.07,H/2-.07);T('Munai',W/2,H/2-.12,.55,'#c8385a','center','italic bold');O('#e8b83a',W/2-.3,H/2+.35,.1,.16);O('#4a9ad8',W/2,H/2+.4,.1,.16);O('#d84a4a',W/2+.3,H/2+.35,.1,.16)});
  // 7) Odonto Center e Dalcelis: lojas baixas no pé da torre
  C('odo',507.7,514.2,10.3,10.75,8,{h:5.4,laje:1,col:'#8b9094'},({R,D,V,W,H})=>{D('#a4a9ad','#8b9094',0,0,W,H);R('#6d7276',0,5.1,W,.3);R('#17191c',0,0,W,3);V(.3,.15,3.2,2.6,{m:'#25282b',n:3,a:'#5f7078',b:'#161b1e'});R('#16296e',3.75,.1,1.5,2.7);for(let i=0;i<6;i++)R('#9ab4e8',3.95,.5+i*.36,1.1,.09);V(5.45,.1,W-5.7,2.6,{m:'#25282b',n:1,a:'#5f7078',b:'#161b1e'})},
   ({R,D,W,H})=>D('#b0b3b5','#9a9d9f',0,0,W,H),[[1.75,3.05,4.7,1.3,({R,T,O,P,W})=>{R('#14246e',0,0,W,2);R('#2a48b0',0,0,W,.08);O('#fff',.62,.82,.36,.3);P('#fff',.28,.8,.96,.8,.86,.25,.74,.22,.64,.55,.56,.55,.48,.22,.36,.25);O('#14246e',.62,.9,.2,.16);T('DENTE CENTER',2.85,.78,.44,'#fff');T('CLÍNICA ODONTOLÓGICA',2.85,.36,.22,'#b8c8f0')}],[.1,3.05,1.6,1.3,({R,P,W})=>{R('#c9ced2',0,0,W,2);for(let i=0;i<8;i++){const a=i*Math.PI/4,b=a+.39;P(i&1?'#eef1f3':'#a2a8ad',.8,.65,.8+Math.cos(a)*.75,.65+Math.sin(a)*.6,.8+Math.cos(b)*.75,.65+Math.sin(b)*.6)}}]]);
  C('dal',514.3,517.9,10.8,11.1,8,{h:5.4,laje:1,col:'#dcdcda'},({R,D,V,W,H})=>{R('#dcdcda',0,0,W,H);R('#b9b9b6',0,5.1,W,.3);R('#1b1d20',0,0,W,3);V(.2,.15,W-.4,2.65,{m:'#e6e6e4',n:3,a:'#8fa2aa',b:'#2e383c'})},null,[[.1,3.05,3.6,1.25,({R,T,W})=>{R('#fbfbfa',0,0,W,2);T('DALCÉLIS',1.8,.74,.56,'#141414');T('MULTIMARCAS',1.8,.28,.26,'#444')}]]);
  // torre branca e de vidro azul atrás das lojas
  C('tor',506.5,517.6,19.2,19.2,20,{h:29.4,col:'#eceeee'},({R,D,P,W,H})=>{R('#eef0f0',0,0,W,H);const f=(x,a)=>{D('#9cc8ee','#3a6a98',x,0,a,H-.8);P('rgba(255,255,255,.4)',x,22,x+a,25,x+a,20,x,17);P('rgba(255,255,255,.28)',x,12,x+a,14,x+a,11,x,9);for(let z=0;z<H-1;z+=1.4)R('rgba(30,60,90,.55)',x,z,a,.05);for(let q=x;q<x+a;q+=.95)R('rgba(30,60,90,.5)',q,0,.05,H-.8)};R('#6e1f22',0,0,2.6,14);f(0,2.4);R('#6e1f22',0,0,2.5,14.5);f(3.6,3.4);R('#17191c',8.4,0,.55,H-1.6);for(let z=3;z<H-3;z+=2.9){R('#7fa8c8',7.45,z,.6,.8);R('#5d7f9a',7.45,z,.6,.25)}R('#d5d8d8',7.1,0,.12,H)},
   ({R,D,S,W,H})=>{D('#f0f2f2','#d9dcdc',0,0,W,H);D('#202428','#0e1012',3.2,12,7.2,H-14);for(let z=12;z<H-2;z+=2.8)R('#3a4046',3.2,z,7.2,.08);S(0,0,W,H,16)});
  // ===== lado esquerdo (leste) =====
  // 8) casa antiga com jardim, muro escuro e telhado de telha
  C('cas',457.2,469.4,-13.4,-13.4,11.6,{h:4.7,col:'#b9b2a4'},({R,D,V,S,W,H})=>{D('#c4bdae','#aaa294',0,0,W,H);R('#6d665c',0,0,W,.7);for(const x of[1.1,4.4,9.2]){V(x,1.5,1.5,1.7,{m:'#efece4',n:2});R('#5a4632',x-.55,1.5,.45,1.7);R('#5a4632',x+1.6,1.5,.45,1.7)}R('#4a3626',7.2,.7,1.15,2.4);R('#efece4',0,H-.25,W,.25);S(0,0,W,H,14)},({R,D,V,W,H})=>{D('#c4bdae','#aaa294',0,0,W,H);R('#6d665c',0,0,W,.7);for(const x of[2,7])V(x,1.5,1.5,1.7,{m:'#efece4',n:2})});
  C('casp',455.8,470.7,-9.5,-8.9,17,{h:.62,col:'#a8a49a',laje:1},piso,piso);
  C('casm',455.6,470.8,-9.3,-8.6,.3,{h:2.3,col:'#34322f'},({R,D,S,W,H})=>{D('#454340','#2a2826',0,0,W,H);for(let x=0;x<W;x+=2.4)R('#55524d',x,0,.3,H);R('#1b1a19',4.9,0,2.9,2.15);for(let x=5;x<7.7;x+=.22)R('#3c3b3a',x,.05,.08,2.05);R('#5f5c57',0,H-.12,W,.12);S(0,0,W,H,16)},({R,W,H})=>R('#34322f',0,0,W,H));
  // 9) prédio baixo de dois andares: Ferreira's Barber Shop e lanchonete
  C('fer',471,478.1,-8.45,-8.2,10,{h:7.3,col:'#c4c6c8'},({R,D,V,S,T,W,H})=>{D('#ced0d2','#b9bbbd',0,0,W,H);R('#a6a8aa',0,6.35,W,.55);T('TRILHER',W/2,6.62,.42,'#8b8e91');R('#8f9294',0,H-.12,W,.12);V(.45,4.3,W-.9,1.55,{m:'#eceeee',n:8,a:'#7f93a0',b:'#28323a'});R('#e0e2e2',.45,4.3,2.4,1.55);for(let x=.45;x<2.8;x+=.8)R('#a9acae',x,4.3,.05,1.55);R('#d6d8d9',0,4.02,W,.2);R('#26282a',0,0,W,3);V(.35,.1,2.6,2.6,{m:'#1a1c1e',n:3,a:'#5a6870',b:'#15191c'});R('#c4c6c8',3.3,0,.4,3);V(3.95,.1,2.8,2.6,{m:'#3a2a20',n:2,a:'#a88a5a',b:'#3a2a1c'});S(0,3.2,W,4,16)},
   ({R,D,S,W,H})=>{D('#c2c4c6','#adafb1',0,0,W,H);S(0,0,W,H,16)},[[.1,3.0,3.55,1.15,({R,T,O,W})=>{R('#17211d',0,0,W,2);T("FERREIRA'S",1.35,.72,.42,'#f0ead8');T('BARBER SHOP',1.35,.34,.27,'#f0ead8');O('#e2c2a2',3.0,.68,.24,.28);R('#2a1c14',2.76,.76,.48,.24);O('#2a1c14',3.0,.5,.2,.18);R('#f2f2f0',2.65,0,.72,.3)}],[3.7,3.0,3.3,1.15,({R,T,O,D,W})=>{D('#ff9a2a','#e8640f',0,0,W,1.15);R('#ffd23f',.3,.2,.3,.7);R('#e8a21c',.75,.2,.3,.6);R('#c83a2a',1.2,.2,.28,.65);O('#fff',2.45,.4,.55,.24);O('#6a3a1c',2.45,.46,.42,.14)}]]);
  // 10) prédio de tijolo à vista: IdealCred
  C('idc',478.3,488.6,-8.15,-7.75,12,{h:11,col:'#8a4a30'},({g,R,D,V,S,W,H})=>{D('#a2583a','#8a4527',0,0,W,H);for(let z=3.9,i=0;z<10.1;z+=.16,i++){R('rgba(60,24,12,.22)',0,z,W,.03);for(let x=(i&1)*.2;x<W;x+=.4)R('rgba(60,24,12,.16)',x,z,.03,.16)}R('#6b5a4c',0,10.1,W,.9);R('#7d6a5a',0,10.1,W,.1);R('#8d7a6c',0,6.95,W,.3);
     for(const z of[4.35,7.65]){for(const x of[.55,W-3.1]){R('#2a1a14',x-.12,z-.12,2.5,1.75);R('#eef0ee',x,z,2.26,1.5);for(let q=z+.1;q<z+1.45;q+=.12)R('#cfd3d2',x+.05,q,2.16,.04);R('#7d8486',x+1.1,z,.06,1.5);R('#8f9698',x,z+.72,2.26,.04)}for(const x of[3.9,5.5]){R('#1a1210',x,z-.15,.5,1.9);R('#4a2a1c',x+.42,z-.15,.08,1.9)}}
     R('#e9e8e4',0,0,W,3.9);R('#1b1f24',.4,.1,2.5,2.65);R('#1b1f24',3.3,.1,2.6,2.65);D('#3f5a4a','#1d2a24',3.45,.2,2.3,2.4);for(let i=0;i<7;i++)R('#cfe0c8',3.65,.5+i*.28,1.9,.1);R('#9da1a2',6.3,.1,1.4,2.65);for(let z=.2;z<2.7;z+=.16)R('#7e8284',6.3,z,1.4,.04);R('#d2d1cc',8.2,0,W-8.2,3.9);S(0,3.9,W,6.5,14)},
   ({R,D,S,W,H})=>{D('#8a5038','#74412c',0,0,W,H);R('#6b5a4c',0,10.1,W,.9);S(0,0,W,H,24)},[[.6,2.85,8.6,.95,({R,T,O,W})=>{R('#14265e',0,0,W,2);R('#e8ecf4',0,0,W,.05);T('EMPRÉSTIMOS',4.3,.47,.52,'#fff');for(const x of[.95,7.65]){T('IdealCred',x,.32,.34,'#fff');for(let i=0;i<4;i++)O(['#f2c21c','#3aa0e8','#3ab86a','#e84a3a'][i],x-.4+i*.26,.7,.09)}}]]);
  // 11) terreno arborizado até a esquina: muro de pedra com grade branca (scripts/centro.js)
  centro3D(B,C)}
function q3Verde(){if(!Q3.on())return;
  // sai o verde sorteado que cairia na frente das fachadas; entram só as plantas das fotos
  const longe=(x,y)=>{const p=proj(x,y,-1),l=p.d<0;return Math.abs(p.d)>20||l&&(p.s>1364&&p.s<1404||p.s>45&&p.s<80)};
  for(let i=SPR.length-1;i>=0;i--)if(/^(tree|palm|jeriva|moita|bush|arbust|vaso|canteiro|agap|iris)/.test(SPR[i].img)&&!longe(SPR[i].x,SPR[i].y))SPR.splice(i,1);
  for(let i=TREES.length-1;i>=0;i--)if(!longe(TREES[i][0],TREES[i][1]))TREES.splice(i,1);
  const a=(img,s,d,w)=>{const q=ptAt(s,d);SPR.push({x:q[0],y:q[1],z:0,img,w});const i=idxOf(s);if(Math.abs(d)<(d<0?WLA:WRA)[i])TREES.push(q)};
  const e3=typeof R3D!=='undefined',rosa=e3?'treerosa':'tree';a(rosa,459.5,-11,3.4);a(rosa,463.8,-10.9,2.9);a('tree',469.2,-11.2,2.6);
  for(const [s,d,w]of[[491,-13,3.6],[494.5,-19,4.8],[497,-11.4,4],[500.5,-15.5,5.2],[503,-23,4.6],[505.5,-11.6,4.4],[508.5,-17.5,5.2],[511.5,-12.4,4.2],[514,-20,4.6],[491.5,-24.5,4.4],[498.6,-27.5,4.4]])a('tree',s,d,w);
  if(e3)for(const s of[455.4,456.7,458,473.2])a('treecip',s,12.4+((s*10|0)%3)*.15,1.1);
  // gente esperando o ônibus nas paradas do lado direito
  for(const p of BENJA.paradas)for(let n=0;n<4;n++){const q=ptAt(p-2+n*1.15,WRA[idxOf(p)]+1.1+(n&1)*.35);SPR.push({x:q[0],y:q[1],z:.16,img:'stu'+(p+n*3)%8,w:.95,anim:n*1.3})}
  centroVerde((im,s,d,w)=>a(im==='treerosa'?rosa:im,s,d,w));
  for(const f of FAC)if(f.bi===96){f.col=hex('#7a2622');f.aw=hex('#d42a2a')}}
function centroBoxes(){const B=[];
  const rua=(s0,s1,d,dep,o)=>ruaBox(B,s0,s1,d,dep,o);
  const eixo=(s,sp)=>{const a=ptAt(sp,0),b=ptAt(s,0),l=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/l,dy=(b[1]-a[1])/l,P=(t,d)=>[b[0]+dx*t-dy*d,b[1]+dy*t+dx*d];
    return{P,box:(t0,t1,d,dep,o)=>{const sg=Math.sign(d)||1;B.push({q:[...P(t0,d),...P(t1,d),...P(t1,d+sg*dep),...P(t0,d+sg*dep)],...o})}}};
  const W='#f4f6f8';
  // 1) fim da Júlio: Mega Compra, Lebes, Styllo Casa e OrthoDontic de frente para quem chega na curva
  const X=-357.5,loja=(y0,y1,h,art,col)=>B.push({q:[X,y0,X,y1,X-14,y1,X-14,y0],h,col,aw:col,st:0,art,wall:1});
  loja(-272,-250,13,'mega','#24386e');loja(-250,-232,11.5,'lebes','#9aa35c');loja(-232,-221.5,12.5,'styllo','#e4e0d6');loja(-221.5,-206.5,11.5,'ortho','#8696ab');
  const quad=(x,y,w,d,h,o)=>B.push({q:[x,y,x,y+w,x-d,y+w,x-d,y],h,...o});
  quad(-392,-262,20,16,31,{col:'#b0604a',aw:'#2a2a2a',st:7,far:1});quad(-398,-236,18,18,52,{col:'#2d6fa8',aw:W,st:41,far:1});quad(-388,-214,14,16,40,{col:'#efe6da',aw:'#4f8f94',st:42,far:1});quad(-430,-290,22,20,58,{col:'#3f7f8f',aw:'#d9c9a8',st:45,far:1});quad(-425,-200,20,20,64,{col:'#2b323c',aw:W,st:40,far:1});quad(-470,-250,24,22,74,{col:'#4a5a68',aw:'#eceae4',st:46,far:1});
  // 2) largada: outdoor grande sobre o quiosque
  {const a=ptAt(180,-12.2),b=ptAt(175,-27);const nx=ptAt(186,0)[0]-ptAt(180,0)[0],ny=ptAt(186,0)[1]-ptAt(180,0)[1];const q=[a[0],a[1],b[0],b[1],b[0]+nx*.12,b[1]+ny*.12,a[0]+nx*.12,a[1]+ny*.12];B.push({q,h:11.2,zb:4.2,col:'#3a3f46',aw:W,st:0,art:'out1',wall:1});
   const k=[a[0],a[1],b[0],b[1],b[0]+nx,b[1]+ny,a[0]+nx,a[1]+ny];B.push({q:k,h:3.6,col:'#4a5670',aw:W,st:0,art:'kiosk',wall:1,s0:176,s1:186,sd:-1})}
  // 3) e 7) direita da largada: escritório claro e as duas torres modernas
  rua(112,142,12.4,18,{h:17,col:'#5d8fb8',aw:'#e8622a',st:41});
  rua(163,181,16.5,20,{h:62,col:'#2c6070',aw:'#15191f',st:40,sl:14});
  rua(182,192.5,11.4,16,{h:46,col:'#2d6fb8',aw:W,st:41});
  // 4) torre residencial alta atrás da Sorvebom e a Unimed
  rua(223,240,13.6,18,{h:66,col:'#f2f2f0',aw:'#6f7f74',st:42});
  rua(242.5,258,10.6,20,{h:27,col:W,aw:'#3aa04a',st:25,over:['unient',0,15.5,0,5.5],top:['unitop',5,22.6,25.4]});
  // 5) parada de ônibus moderna em frente à Unimed
  rua(259.5,270.5,5.95,2.2,{h:3.4,col:W,aw:W,st:0,art:'stop',side:'stopside',wall:1});
  // 6) estúdios da Rádio A Hora
  rua(271.5,285.5,11.7,16,{h:10.6,col:'#f2f2f0',aw:'#434c55',st:0,art:'radio',anim:1,rep:1,wall:1});
  // esquerda: residencial bege com térreo verde-água
  rua(268,290,-10.2,16,{h:38,col:'#e2d6c6',aw:'#4f8f94',st:42,over:['garcez',0,22,0,7.6]});
  // lojas que já existiam: Camisaria, O Pastelão e Marffino à esquerda; Personallis e Star Modas à direita (foto 6: prédio branco em faixas)
  rua(291.5,303,-11,14,{h:11,col:'#e9e1cf',aw:'#1f2a4a',st:42,over:['lojasE',0,11.5,0,4.8]});
  rua(287.5,305,11.6,14,{h:25,col:'#e4e4e0',aw:'#f4f4f2',st:44,over:['lojasD',0,17.5,0,5.2]});
  // segunda fila à direita: a cidade atrás da avenida
  [[120,20,50,41,'#2d5fa8',W],[215,18,56,45,'#3f7f8f',W],[262,20,60,46,'#3a4a58','#eceae4'],[312,22,64,41,'#3f7f9f','#d9c9a8'],[352,18,58,42,'#efe9dc','#2d5fa8'],[396,20,66,45,'#2d5fa8','#d8dce0'],[436,20,60,40,'#2c6070',W],[476,20,70,46,'#4a5a68',W]].forEach(([s,w,h,st,col,aw],i)=>rua(s,s+w,46+(i%3)*9,20,{h,st,col,aw,far:1}));
  // 8) fim da Benjamin: torre de vidro na esquina da direita e a avenida continua entre prédios modernos
  const A=eixo(490,440);const L1=[[41,'#2f66b0',W],[45,'#3f7f8f','#d9c9a8'],[42,'#f2f2f0','#b5452c'],[46,'#3a4a58','#eceae4'],[40,'#2c6070',W],[42,'#e6dccb','#2d5fa8'],[45,'#2d5fa8','#e8eaec'],[41,'#3f8f9f','#e8dcc0']];
  const fila=(E,sd,t0,t1,d,k,hh)=>{let t=t0,i=k;while(t<t1){const w=16+(i*7)%9,o=L1[i%8];E.box(t,t+w,sd*d,20,{h:hh[i%hh.length],st:o[0],col:o[1],aw:o[2],far:t>t0+60?1:0});t+=w+3;i++}};
  A.box(66,90,10.5,22,{h:54,col:'#3a78b8',aw:W,st:41});fila(A,1,94,330,10.5,1,[42,60,36,52,66]);fila(A,-1,96,330,11,4,[48,38,62,44,56]);
  for(let i=0;i<9;i++)A.box(350+(i%3)*34,372+(i%3)*34,-78+i*18,16,{h:[62,88,54,96,74,104,66,84,58][i],st:L1[(i*3)%8][0],col:L1[(i*3)%8][1],aw:L1[(i*3)%8][2],far:1});
  // 9) Bento: prédio em frente ao Beef House e o próprio Beef House
  rua(950,981,-10.2,22,{h:36,col:'#a9adb1',aw:'#e8eaec',st:44,over:['copyg',9,22,32.2,34.6],over2:1});
  rua(961,976,9.2,14,{h:6.4,col:'#e9b0a4',aw:'#b8303a',st:0,art:'beef',rep:1,wall:1});
  // 10) depois da Pão Quente a Bento segue até um horizonte cheio de prédios
  const C=eixo(1000,960);fila(C,1,44,300,10,2,[34,52,44,64,40]);fila(C,-1,52,300,10,6,[40,58,36,48,62]);
  for(let i=0;i<9;i++)C.box(318+(i%3)*30,338+(i%3)*30,-80+i*18,16,{h:[70,56,92,64,106,78,60,98,68][i],st:L1[(i*5+1)%8][0],col:L1[(i*5+1)%8][1],aw:L1[(i*5+1)%8][2],far:1});
  for(const i of[0,2,4,6,7])/* 1, 3 e 5 cairiam em cima do Imec, da Becker e de outra loja da Júlio */C.box(70+i*30,88+i*30,(i&1?-1:1)*(44+(i%3)*10),18,{h:58+(i*17)%36,st:L1[(i*3+2)%8][0],col:L1[(i*3+2)%8][1],aw:L1[(i*3+2)%8][2],far:1});
  q3Predios(B);benjaCaixas(B);return{B,A,C}}
let CTB=null;
const inPoly=(x,y,q)=>{let c=false;for(let i=0,n=q.length/2,j=n-1;i<n;j=i++){const yi=q[2*i+1],yj=q[2*j+1];if((yi>y)!==(yj>y)&&x<(q[2*j]-q[2*i])*(y-yi)/(yj-yi)+q[2*i])c=!c}return c};
// contorno real que fica embaixo de um prédio desenhado à mão sai (menos os que têm nome próprio no jogo)
function underBox(q,nm){if(!CTB||SPEC[nm]&&!(Q3.on()&&/^(CEAT|Colégio Evangélico|Lojas Benito filial Lajeado III)/.test(nm)))return false;let cx=0,cy=0;const n=q.length/2;for(let i=0;i<n;i++){cx+=q[2*i]/n;cy+=q[2*i+1]/n}
  for(const b of CTB.B){if(b.q.length<8)continue;if(inPoly(cx,cy,b.q))return true;for(let i=0;i<n;i++)if(inPoly(q[2*i],q[2*i+1],b.q))return true;for(let i=0;i<4;i++)if(inPoly(b.q[2*i],b.q[2*i+1],q))return true}return false}
const noMuro=(sd,s)=>!!CTB&&CTB.B.some(b=>b.sd===sd&&!b.far&&s>=b.s0-1&&s<=b.s1);
function addBoxes(){const sun=[-.6,-.8];for(const b of CTB.B){const q=b.q;let A=0;for(let i=0;i<4;i++){const j=(i+1)%4;A+=q[2*i]*q[2*j+1]-q[2*j]*q[2*i+1]}
    const cx=(q[0]+q[2]+q[4]+q[6])/4,cy=(q[1]+q[3]+q[5]+q[7])/4,el=elo((q[0]+q[2])/2,(q[1]+q[3])/2);
    for(let i=0;i<4;i++){const j=(i+1)%4,x1=q[2*i],y1=q[2*i+1],x2=q[2*j],y2=q[2*j+1],dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy);let nx=dy/l,ny=-dx/l;if(A<0){nx=-nx;ny=-ny}
      const f={x1,y1,x2,y2,zb:b.zb||0,zt:b.h,col:hex(b.col),aw:hex(b.aw),u0:0,u1:l,k:0,lit:.8+.2*Math.max(0,nx*sun[0]+ny*sun[1]),nx,ny,shop:false,sty:b.st,el,bx:1,far:b.far,tr:b.sl||b.art==='stop'?1:0};
      const flip=(dx*ny-dy*nx)<0,sig=(n,ua,ub,z0,z1)=>{(f.sigs||(f.sigs=[])).push({n,s:paintSpr(n,0),s2:b.anim?paintSpr(n,1):null,ua,ub,z0,z1,flip})};
      if(b.tr){if(i===2)continue;if(i===0)f.tr=2;else{if(b.ca)f.zb=b.h-b.ca;if(b.ev)f.zt=b.h-b.ev}}
      if(b.sl){if(i===0||i===2){f.sl=b.sl;f.slr=i===2}else if(i===1)f.zt=b.h-b.sl}
      if(b.q3)f.q3=1;if(b.laje)f.shop=true;if(b.telha!=null)f.telha=b.telha;if(b.pl&&i===0)for(const o of b.pl)sig(...o);if(b.tras&&i===2)sig(b.tras,0,l,f.zb,f.zt);if(b.art&&i===0)sig(b.art,0,l,f.zb,f.zt);else if(b.side&&(i===1||i===3))sig(b.side,0,l,f.zb,f.zt);else if(b.art==='stop'&&i===2)sig('stop',0,l,f.zb,f.zt);
      if(b.over&&i===0){const o=b.over;sig(o[0],o[1],Math.min(l,o[2]),o[3],o[4])}if(b.over2&&i===3)sig(b.over[0],2,15,b.over[3],b.over[4]);if(b.over&&i===3&&b.over[0]==='garcez')sig('garcez',0,l,0,7.6);if(b.rep&&i===3)sig(b.art,0,l,f.zb,f.zt);if(b.top&&(i===0||i===3)){const m=l/2;sig(b.top[0],m-b.top[1],m+b.top[1],b.top[2],b.top[3])}
      f.cb=CTB.B.indexOf(b);(b.far?FARF:FAC).push(f)}}
  const put=(p,img,w,z,o)=>SPR.push({x:p[0],y:p[1],z:z||0,img,w,...o});
  put(ptAt(199,-14.2),'duo0',7.6,0,{scr:1});put(ptAt(279,16),'antena',7,10.4,{blk:1});put([-104,256],'piram',17,34);if(CTB.A)put([-381,-268],'antena',8,0,{blk:1});
  // árvores altas do lado esquerdo (foto 4) e nas calçadas dos trechos fechados
  for(const [s,d,w] of [[204,-17,10],[212,-20,12],[221,-17,10],[229,-19,11],[208,-15.5,9],[216,-15.5,10],[236,-16,9]])put(ptAt(s,d),'tree',w);
  for(const E of CTB.A?[CTB.A,CTB.C]:[])for(let t=E===CTB.A?66:46;t<190;t+=17)for(const d of[-7.4,7.4])put(E.P(t,d),'tree',5)}
// outdoor fixo com painel de LED embaixo, antena da rádio e pirâmide de vidro
function centroArt(S){const AD=[[['BEM-VINDO','A LAJEADO'],'#0d2a6a','#ffffff','#ffd23f'],[['GP DE','LAJEADO'],'#7a1410','#ffd23f','#ffffff'],[['VALE DO','TAQUARI'],'#0f5a34','#ffffff','#9ae86a'],[['BOA SORTE,','PILOTOS!'],'#3a1a6a','#5fd2ff','#ffffff']];
  const lo=cnv(60,32),lg=lo.getContext('2d');AD.forEach((a,n)=>{for(let f=0;f<2;f++){lg.fillStyle=a[1];lg.fillRect(0,0,60,32);lg.textBaseline='alphabetic';lg.textAlign='center';lg.font='bold 10px sans-serif';lg.fillStyle=f?a[3]:a[2];lg.fillText(a[0][0],30,14,57);lg.fillStyle=f?a[2]:a[3];lg.fillText(a[0][1],30,26,57);for(let x=0;x<60;x+=4){lg.fillStyle=((x>>2)+f)&1?'#fff':a[1];lg.fillRect(x,30,4,2);lg.fillRect(x,0,4,2)}
    const d=lg.getImageData(0,0,60,32).data,c=cnv(128,236),g=c.getContext('2d');R_(g,'#3a3f46',57,146,14,90);R_(g,'#5a616a',57,146,4,90);R_(g,'#2a2e33',48,229,32,7);R_(g,'#16181c',0,0,128,146);
    R_(g,'#1f4fb8',3,3,122,62);R_(g,'#12306e',3,46,122,19);T_(g,'GP DE',64,15,16,'#fff');T_(g,'LAJEADO',64,33,23,'#ffd23f');T_(g,'EU AMO MINHA CIDADE',64,56,10,'#fff');
    const s=toSpr(c);for(let y=0;y<32;y++)for(let x=0;x<60;x++){const k=(y*60+x)*4;for(let yy=0;yy<2;yy++)for(let xx=0;xx<2;xx++){const m=yy&&xx?.6:yy||xx?.85:1;s.px[(76+y*2+yy)*128+4+x*2+xx]=(255<<24|((d[k+2]*m)|0)<<16|((d[k+1]*m)|0)<<8|((d[k]*m)|0))>>>0}}
    S['duo'+(n*2+f)]=thresh(s)}});
  for(let f=0;f<2;f++){const c=cnv(72,280),g=c.getContext('2d');g.lineWidth=2.5;for(let i=0;i<14;i++){const y0=276-i*18,y1=y0-18,a=26*(1-i/15),b=26*(1-(i+1)/15);g.strokeStyle=i&1?'#f4f4f4':'#d8281e';g.beginPath();g.moveTo(36-a,y0);g.lineTo(36-b,y1);g.lineTo(36+a,y0);g.lineTo(36+b,y1);g.moveTo(36+b,y1);g.lineTo(36-b,y1);g.lineTo(36+a,y0);g.stroke()}R_(g,'#d8281e',34.5,6,3,20);for(const y of[70,104])for(const x of[-1,1]){R_(g,'#f4f4f4',36+x*14-3,y,6,18)}g.fillStyle='#e8ecef';g.beginPath();g.arc(22,140,9,0,7);g.arc(50,164,8,0,7);g.fill();g.fillStyle=f?'#ff2a1a':'#701008';g.beginPath();g.arc(36,6,f?6:4,0,7);g.fill();S['antena'+f]=thresh(toSpr(c))}
  {const c=cnv(160,112),g=c.getContext('2d');g.fillStyle='#2f7fa8';g.beginPath();g.moveTo(80,4);g.lineTo(2,110);g.lineTo(98,110);g.fill();g.fillStyle='#8fd8f2';g.beginPath();g.moveTo(80,4);g.lineTo(98,110);g.lineTo(158,110);g.fill();g.strokeStyle='#f4fbff';g.lineWidth=2;for(let i=1;i<6;i++){const y=4+i*18,k=i*18/106;g.beginPath();g.moveTo(80-78*k,y);g.lineTo(80+18*k,y);g.lineTo(80+78*k,y);g.stroke()}for(const x of[2,34,66,98,118,138,158]){g.beginPath();g.moveTo(80,4);g.lineTo(x,110);g.stroke()}g.fillStyle='#ffd23f';g.beginPath();g.arc(80,6,5,0,7);g.fill();S.piram=thresh(toSpr(c))}}
function buildScene(){q3Zonas();CTB=CIR.centro?centroBoxes():null;if(D.bx){CTB={B:D.bx.slice()};for(const b of CIR.xb||[])ruaBox(CTB.B,...b);if(CIR.fx){for(const k in PNTC)if(/^f[xs]\d/.test(k))delete PNTC[k];fxBoxes(CTB.B)}}
  const sun=[-.6,-.8];
  D.b3.forEach((b,bi)=>{if(CIR.drop&&CIR.drop.includes(bi))return;if(underBox(b[3],b[2]))return;const hs=altN(0,bi),h=hs||b[0],q=b[3],n=q.length/2;let A=0;for(let i=0;i<n;i++){const j=(i+1)%n;A+=q[2*i]*q[2*j+1]-q[2*j]*q[2*i+1]}
    const col=WALLC[(bi*7+3)%WALLC.length],aw=AWN[bi%AWN.length],sty=h>20?2-(bi%2):bi%5===0?1:0;let u=bi*3.7;const sp=SPEC[b[2]];const BP=[];
    let vb=null;if(CIR.vary&&!sp&&!(CIR.night&&h>=20)){let cx=0,cy=0;for(let i=0;i<n;i++){cx+=q[2*i];cy+=q[2*i+1]}const pc=proj(cx/n,cy/n,-1),hh=Math.imul(bi+17,2654435761)>>>0;
      for(const v of CIR.vary)if(pc.s>=v[0]&&pc.s<v[1]){const tw=Math.abs(A)/2>230&&((hh>>>8)%1000)<v[4]*1000;const P=tw?v[3]:v[2];vb=P[(hh>>>18)%P.length];break}}
    for(let i=0;i<n;i++){const j=(i+1)%n,X1=q[2*i],Y1=q[2*i+1],X2=q[2*j],Y2=q[2*j+1],dx=X2-X1,dy=Y2-Y1,l=Math.hypot(dx,dy);if(l<.4)continue;
      let nx=dy/l,ny=-dx/l;if(A<0){nx=-nx;ny=-ny}
      const lit=.8+.2*Math.max(0,nx*sun[0]+ny*sun[1]);const np=sp?1:Math.max(1,Math.ceil(l/5));
      const E={u0:u,u1:u+l,h:0,flip:(dx*ny-dy*nx)<0,sg:[],pc:[]};const eid=EDG.length;EDG.push(E);
      for(let k=0;k<np;k++){const x1=X1+dx*k/np,y1=Y1+dy*k/np,x2=X1+dx*(k+1)/np,y2=Y1+dy*(k+1)/np,pl=l/np;
        let H=h,C=col,AW=aw,ST=sty,NS=0,ZM=0;
        if(sp){H=sp[0];C=hex(sp[1]);ST=sp[2];AW=hex(sp[3])}
        let PD=1e9;if(!sp){const pp=proj((x1+x2)/2,(y1+y2)/2,-1),sd=pp.d>0?1:-1,W=sd>0?WRA[pp.i]:WLA[pp.i];PD=Math.abs(pp.d);
          if(Math.abs(pp.d)<W+(CIR.svd||14))for(const z of SV)if(z[2]===sd&&pp.s>=z[0]&&pp.s<=z[1]){H=z[3];C=hex(z[4]);ST=z[5];AW=hex(z[6]);NS=z[7]||0;ZM=1;break}
          if(vb&&!ZM){H=CIR.casas?h:hs||vb[0];C=hex(vb[1]);ST=vb[2];AW=hex(vb[3])}}
        const f={x1,y1,x2,y2,zb:ST===13?4.5:0,zt:H,col:C,aw:AW,u0:u,u1:u+pl,k:0,lit,nx,ny,shop:H>3.5&&!NS&&ST!==13&&ST!==7&&!(CIR.casas&&bi%4),sty:ST,eid};
        E.h=E.h?Math.min(E.h,H):H;f.bi=bi;E.pc.push(f);FAC.push(f);BP.push([f,ZM,PD,E]);u+=pl}}
    // o prédio inteiro segue a fachada da rua: laterais e fundos com a mesma altura e cor (senão sobra só a parede da frente)
    {let best=null;for(const r of BP)if(r[1]&&(!best||r[2]<best[2]))best=r;
     if(best){const F0=best[0];for(const [f,zm,,E] of BP){f.zt=F0.zt;if(!zm){f.col=F0.col;f.aw=F0.aw;f.sty=[13,7,28].includes(F0.sty)?0:F0.sty;f.shop=false}}
       for(const r of BP)r[3].h=0;for(const [f,,,E] of BP)E.h=E.h?Math.min(E.h,f.zt):f.zt}}
    if(sp&&sp[2]===13){// cobertura do posto: pilares e bombas
      let cx=0,cy=0;for(let i=0;i<n;i++){cx+=q[2*i];cy+=q[2*i+1]}cx/=n;cy/=n;
      for(let i=0;i<n;i++){const x=q[2*i]+(cx-q[2*i])*.18,y=q[2*i+1]+(cy-q[2*i+1])*.18;SPR.push({x,y,z:0,img:'pillar',w:.5})}
      for(const t of[-.28,.28]){const x=cx+(q[0]-cx)*t,y=cy+(q[1]-cy)*t;SPR.push({x,y,z:0,img:'pump',w:1.0});SPR.push({x:x+(q[4]-cx)*.25,y:y+(q[5]-cy)*.25,z:0,img:'pump',w:1.0});
        for(const o of[.12,.4])SPR.push({x:x+(q[4]-cx)*o+(q[2]-cx)*.1,y:y+(q[5]-cy)*o+(q[3]-cy)*.1,z:0,img:'fren',w:.95,anim:rnd()*6})}}});
  // cruzamentos da própria pista (o retorno da ponte passa por baixo da BR): sem mureta ali e com viaduto por cima
  const XM=new Uint8Array(N),cell=new Map(),ck=(x,y)=>(Math.floor(x/12)+500)*4000+Math.floor(y/12)+2000;
  for(let i=0;i<N;i++){const k=ck(TX[i],TY[i]);if(!cell.has(k))cell.set(k,[]);cell.get(k).push(i)}
  const XP=[];for(let i=0;i<N;i++){const cx=Math.floor(TX[i]/12),cy=Math.floor(TY[i]/12);
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L2=cell.get((cx+a+500)*4000+cy+b+2000);if(!L2)continue;for(const j of L2){const di=dixN(i,j);if(di<40)continue;const dd=Math.hypot(TX[i]-TX[j],TY[i]-TY[j]);if(dd<HWA[j]+WLA[i]+6){XM[i]=1;if(dd<2)XP.push([i,j])}}}}
  for(const [i,j] of XP){if(HWA[i]<HWA[j]||(HWA[i]===HWA[j]&&i>j))continue;// o trecho mais largo (a BR) passa por cima
    if(DV)continue;if(XP.some(([a,b])=>a!==i&&Math.abs(a-i)<6&&HWA[a]>=HWA[b]&&a<i))continue;
    if(CIR.flatX&&CIR.flatX.some(([a,b])=>i*DS>=a&&i*DS<=b))continue;
    // vigas do viaduto: só aparecem para quem passa por baixo (no retorno), não para quem está em cima na BR
    const sp=HWA[j]+2.5;for(const sd of[-1,1]){const W=sd>0?WRA:WLA,o=sd*(W[i]+1.2);const a=ptAt(i*DS-sp,o),b=ptAt(i*DS+sp,o),c0=ptAt(i*DS,0),c1=ptAt(i*DS,sd*10);
      const nl=Math.hypot(c1[0]-c0[0],c1[1]-c0[1]);FAC.push({x1:a[0],y1:a[1],x2:b[0],y2:b[1],zb:4.6,zt:6.6,el:0,col:hex('#b4b1a8'),aw:0,u0:0,u1:2*sp,k:1,lit:.8,nx:(c1[0]-c0[0])/nl,ny:(c1[1]-c0[1])/nl})}
  }
  if(CIR.patio){const [a,b]=CIR.patio;for(let i=Math.floor(a/DS);i<=b/DS;i++){TRA[i]=1;if(i%5===0)for(const dd of[5,11]){const q=ptAt(i*DS+dd,WRA[i]+dd*.9);SPR.push({x:q[0],y:q[1],z:0,img:'tree',w:3.8})}}}
  for(const sd of[-1,1]){const W=sd>0?WRA:WLA,T=sd>0?TRA:TLA;
    for(let i=0;i<(P2P?N-1:N);i++){if(CORTE(i))continue;const j=(i+1)%N;
      if(XM[i]||XM[j])continue;
      if(T[i]===3&&T[j]===3){const a=ptAt(i*DS,sd*W[i]),b=ptAt(i*DS+DS,sd*W[j]);FAC.push({x1:a[0],y1:a[1],x2:b[0],y2:b[1],zb:0,zt:.85,col:RAILC,aw:0,u0:i*DS,u1:i*DS+DS,k:3,lit:sd>0?.85:1})}
      if(T[i]>=3&&i%7===0&&rnd()<.35&&!(CIR.draft&&(sd<0||T[i]===4))&&humpAt(i*DS)<.4){const q=ptAt(i*DS,sd*(W[i]+(T[i]===4?.8:3+rnd()*9)));SPR.push({x:q[0],y:q[1],z:0,img:'tree',w:3.4+rnd()*1.6})}
      if(T[i]===1&&T[j]===1&&!noMuro(sd,i*DS)){const a=ptAt(i*DS,sd*W[i]),b=ptAt(i*DS+DS,sd*W[j]);FAC.push({x1:a[0],y1:a[1],x2:b[0],y2:b[1],zb:0,zt:1.4,col:MUROC,aw:0,u0:i*DS,u1:i*DS+DS,k:1,lit:sd>0?.85:1})}
      if(T[i]===2&&i%2===0&&!(CIR.openX&&CIR.openX.some(([a,b])=>i*DS>=a&&i*DS<=b))){const q=ptAt(i*DS,sd*(W[i]-.3));SPR.push({x:q[0],y:q[1],z:0,img:'cav',w:2.6})}
      if(T[i]<2&&W[i]-HWA[i]>2.6&&rnd()<.07&&Math.abs(K[i])<1/40){const q=ptAt(i*DS,sd*(HWA[i]+1.1));TREES.push(q);SPR.push({x:q[0],y:q[1],z:0,img:'tree',w:3.6})}}}
  if(CIR.tl)for(const [ts,td] of CIR.tl){const q=ptAt(ts,td);SPR.push({x:q[0],y:q[1],z:0,img:'tl',tl:1,w:.85})}
  if(CIR.xcars)for(const [cs,cd,cn] of CIR.xcars){const q=ptAt(cs,cd);SPR.push({x:q[0],y:q[1],z:0,img:'jcar'+cn,w:4.2})}
  if(CIR.church2){const q=ptAt(CIR.church2[0],CIR.church2[1]);SPR.push({x:q[0],y:q[1],z:0,img:'church2',w:9})}
  SPR.push({x:LEDP[0],y:LEDP[1],z:0,img:'led0',w:8.6,led:1});ledOrd=[...Array(SPRITES.ledN||LEDN).keys()].sort(()=>Math.random()-.5);
  if(CIR.ceatsign)SPR.push({x:CIR.ceatsign[0],y:CIR.ceatsign[1],z:CIR.ceatsign[2],img:'ceatsign',w:CIR.ceatsign[3]});
  if(CIR.banner)SPR.push({x:CIR.banner[0],y:CIR.banner[1],z:5.2,img:'b130',w:1.7});
  for(const p of CIR.PROPS){const q=p[4]==='xy'?[p[1],p[2]]:ptAt(p[1],p[2]);SPR.push({x:q[0],y:q[1],z:0,img:p[0],w:p[3],...(p[5]?{anim:p[5]===2?(p[1]*7%10)/10:rnd()*2,gl:p[5]===2?1:0}:{})})}
  // letreiros das lojas pintados nas fachadas
  const done=new Set();for(const [t,s,sd,bg,fg,z0,hg,rc] of SIGNS)if(putSign(t,s,sd,bg,fg,z0,hg,false,rc))done.add(t);
  if(CIR.xsigns)for(const [t,x,y,bg,fg,z0,hg,rc] of CIR.xsigns)putSign(t,0,1,bg,fg,z0,hg,false,rc,[x,y]);
  // cobertura do posto: nome nas quatro faixas
  for(const f of FAC)if(f.sty===13){const E=EDG[f.eid];const len=E.u1-E.u0;if(len<5)continue;const sp=wallSign('VALEIRO','#d42a2a','#ffffff',false);const H=.62,w=Math.min(len-.6,H*sp.w/sp.h);
    const g={s:sp,ua:E.u0+(len-w)/2,ub:E.u0+(len+w)/2,z0:4.62,z1:4.62+H,flip:E.flip};f.sigs=[g]}
  const cut=CIR.cut||[],logo=CIR.logo||{};
  const lms=D.lm.filter(l=>!cut.includes(l[0])).map(([nm,x,y])=>{const p=proj(x,y,-1);return[nm==='CTA BRUNO BEM'?'HOSPITAL BRUNO BEM':nm,p.s,p.d>0?1:-1,1]}).concat(LM2.map(l=>[l[0],l[1],l[2],0]));
  for(const [nm,ps,sd,big] of lms){if(logo[nm]){if(!done.has(nm)&&putSign(nm,ps,sd,logo[nm][0],logo[nm][1],3.0,1.1,false,20))done.add(nm);continue}
    if(PLACES.some(p=>p.n===nm))continue;PLACES.push({n:nm,s:ps,sd});if(done.has(nm)||!big)continue;
    if(putSign(nm,ps,sd,['#1f5fb8','#b8261f','#1f7a3a','#5a2a8a'][nm.length%4],'#ffffff',3.0,1.25,false)){done.add(nm);continue}
    /* sem placa flutuante: atrapalhava a visão (fica só o aviso amarelo no alto) */}
  PLACES.sort((a,b)=>a.s-b.s);
  // prédios bem altos fora da pista, vistos ao longe
  FARF.length=0;for(const [h,nm,q,fc,fzb,fpl] of (D.far||[])){if(h<45&&!fc)continue;const n=q.length/2;let A=0;for(let i=0;i<n;i++){const j=(i+1)%n;A+=q[2*i]*q[2*j+1]-q[2*j]*q[2*i+1]}let u=0;
    for(let i=0;i<n;i++){const j=(i+1)%n,x1=q[2*i],y1=q[2*i+1],x2=q[2*j],y2=q[2*j+1],l=Math.hypot(x2-x1,y2-y1);if(l<.4)continue;let nx=(y2-y1)/l,ny=-(x2-x1)/l;if(A<0){nx=-nx;ny=-ny}
      FARF.push({x1,y1,x2,y2,zb:fzb||0,zt:h,col:hex(fc||(/Lyall/.test(nm)?'#cfdbe4':'#eef0f2')),aw:AWN[0],u0:u,u1:u+l,k:fpl?1:0,lit:.75+.25*Math.max(0,-.6*nx-.8*ny),nx,ny,shop:false,sty:2,el:0,far:1});u+=l}}
  // lomba da Bento Gonçalves (sobe depois do CEAT) e descida suave da Benjamin
  const sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
  SLP=new Float32Array(N);if(CIR.hill)for(let i=0;i<N;i++){const s=i*DS;SLP[i]=.125*sm(836,860,s)*(1-sm(922,946,s))-.03*sm(70,110,s)*(1-sm(470,510,s))}
  ELV=new Float32Array(N);let e=0;for(let i=0;i<N;i++){ELV[i]=e;e+=SLP[i]*DS}for(let i=0;i<N;i++)ELV[i]-=e*i/N;
  if(CIR.bump){for(const [a,b,hh] of CIR.bump)for(let i=0;i<N;i++){const s0=i*DS;if(s0>a&&s0<b)ELV[i]+=hh*Math.pow(Math.sin(Math.PI*(s0-a)/(b-a)),2)}for(let i=0;i<N;i++)SLP[i]=(ELV[(i+1)%N]-ELV[i])/DS}
  DKL=DKR=HV=null;
  if(Q3.on())D.elv=relevo3D(N,DS);else if(!DV)D.elv=pisoPlano(relevosN(N,DS),N,DS)||D.elv;if(D.elv&&D.elv.length===N){for(let i=0;i<N;i++)ELV[i]=D.elv[i];for(let i=0;i<N;i++)SLP[i]=(ELV[(i+1)%N]-ELV[i])/DS}
  HMP=null;if(CIR.hump&&D.elv){HMP=new Float32Array(N);for(let i=0;i<N;i++)HMP[i]=humpAt(i*DS);pontes3D(N,DS);rampaBR(N,DS)}if(D.elv&&!DV)nivela3D(N,DS);dvRampa();
  if(CIR.hump){for(let i=0;i<N;i++)ELV[i]+=HMP?HMP[i]:humpAt(i*DS);for(let i=0;i<N;i++)SLP[i]=(ELV[(i+1)%N]-ELV[i])/DS;if(P2P)SLP[N-1]=SLP[N-2];const HE=HMP||ELV;
    DKL=new Float32Array(N);DKR=new Float32Array(N);HV=new Uint8Array(N);
    for(let i=0;i<N;i++){DKR[i]=WRA[i]+.7;DKL[i]=P2P||CIR.parque||CIR.aereo?WLA[i]+.7:WLA[i]+HWA[i]+2.3}
    let c=0;for(let i=2*N-1;i>=0;i--){if(HE[i%N]>.03)c=P2P?170:380;else c--;if(c>0)HV[i%N]=1}
    // tabuleiro e pilares da ponte
    const CC2=hex('#a9a69d'),CP=hex('#8f8c84');
    for(let i=0;i<N;i++){const j=(i+1)%N,e=(ELV[i]+ELV[j])/2,eh=(HE[i]+HE[j])/2;if(eh<.4||CIR.parque||CIR.aereo)continue;const IR=CIR.iron&&i*DS>=CIR.iron[0]-2&&i*DS<=CIR.iron[1];
      const a=ptAt(i*DS,DKR[i]),b=ptAt(i*DS+DS,DKR[j]);if(P2P&&!IR){const a2=ptAt(i*DS,-DKL[i]),b2=ptAt(i*DS+DS,-DKL[j]);FAC.push({x1:a2[0],y1:a2[1],x2:b2[0],y2:b2[1],zb:-1.2,zt:1.6,el:e,col:CC2,aw:0,u0:i*DS,u1:i*DS+DS,k:8,lit:.95})}
      if(P2P&&!IR)FAC.push({x1:a[0],y1:a[1],x2:b[0],y2:b[1],zb:-1.2,zt:1.6,el:e,col:CC2,aw:0,u0:i*DS,u1:i*DS+DS,k:8,lit:.8});else if(!IR)FAC.push({x1:a[0],y1:a[1],x2:b[0],y2:b[1],zb:-1.6,zt:1.05,el:e,col:CC2,aw:0,u0:i*DS,u1:i*DS+DS,k:1,lit:.8});
      if(i%18===0&&eh>2.2)for(const o of[DKR[i]-1.2,-DKL[i]/2+1]){const q=ptAt(i*DS-1.3,o),r=ptAt(i*DS+1.3,o),q2=ptAt(i*DS,o-1.6),r2=ptAt(i*DS,o+1.6);
        FAC.push({x1:q[0],y1:q[1],x2:r[0],y2:r[1],zb:-eh,zt:-1.6,el:e,col:CP,aw:0,u0:0,u1:2.6,k:1,lit:.7});FAC.push({x1:q2[0],y1:q2[1],x2:r2[0],y2:r2[1],zb:-eh,zt:-1.6,el:e,col:CP,aw:0,u0:0,u1:3.2,k:1,lit:.9})}}}
  if(CTB)addBoxes();q3Verde();
  if(CIR.iron)ironBridge();if(CIR.over)rsBridge();if(CIR.bank)bankWalls();if(CIR.veg)plantVeg();if(P2P)finishGate();
  const i0=idxOf(S0),pl=ptAt(S0+.5,-WLA[i0]+.3),pr=ptAt(S0+.5,WRA[i0]-.3);FAC.push({x1:pl[0],y1:pl[1],x2:pr[0],y2:pr[1],zb:5.2,zt:6.8,k:2,u0:0,u1:1,lit:1});
  for(const p of[pl,pr])SPR.push({x:p[0],y:p[1],z:0,img:'pole',w:.4});
  const c=ptAt(S0+.5,0);SPR.push({x:c[0],y:c[1],z:4.0,img:'light',w:2.2,light:1});
  for(let s=0;s<L;s+=1.6)for(const sd of[-1,1]){const i=idxOf(s),T=sd>0?TRA[i]:TLA[i],W=sd>0?WRA[i]:WLA[i],sp=W-HWA[i];if(sp<1.1)continue;
    const near=Math.abs(((s-S0+L*1.5)%L)-L/2)<(CIR.parque?CIR.dick?24:17:40);if(!near&&(T>=2||rnd()>CIR.fans))continue;const q=ptAt(s+rnd(),sd*(W-.35-rnd()*.3));SPR.push({x:q[0],y:q[1],z:0,img:'fan'+(rnd()*NF|0),w:.95,anim:rnd()*6})}
  WALK=[];pubAnda();
  if(CIR.stu)for(const [a,b] of CIR.stu){for(let s=a;s<b;s+=1.3)for(const sd of[-1,1]){const i=idxOf(s),T=sd>0?TRA[i]:TLA[i],W=sd>0?WRA[i]:WLA[i];if(T===4||W-HWA[i]<1.1||rnd()<.55)continue;const q=ptAt(s+rnd(),sd*(W-.3-rnd()*.8));SPR.push({x:q[0],y:q[1],z:0,img:rnd()<.6?'stu'+(rnd()*8|0):'fan'+(rnd()*NF|0),w:.95,anim:rnd()*6})}
    for(let s=a+40;s<b;s+=120)for(const sd of[-1,1]){const i=idxOf(s),T=sd>0?TRA[i]:TLA[i],W=sd>0?WRA[i]:WLA[i];if(T===4||W-HWA[i]<1.1)continue;const q=ptAt(s,sd*(W+.3));SPR.push({x:q[0],y:q[1],z:0,img:'stop',w:4.2});for(let n=0;n<4;n++){const q2=ptAt(s-1.6+n*1.1,sd*(W-.1));SPR.push({x:q2[0],y:q2[1],z:0,img:'stu'+(rnd()*8|0),w:.95,anim:rnd()*6})}}
    for(let n=0;n<Math.round((b-a)/14);n++){const sd=rnd()<.5?-1:1,out=rnd()<.35;WALK.push({a,b,s:a+rnd()*(b-a),sd,v:(rnd()<.5?-1:1)*(1+rnd()*.8),k:rnd()*8|0,ph:rnd()*4,o:0,out})}}
  if(CIR.chairs)for(const [a,b] of CIR.chairs)for(let s=a;s<b;s+=5)for(const sd of[-1,1]){const i=idxOf(s),T=sd>0?TRA[i]:TLA[i],W=sd>0?WRA[i]:WLA[i];if(T===4||W-HWA[i]<1.3||rnd()<.4)continue;const q=ptAt(s+rnd()*2,sd*Math.min(W-.55,HWA[i]+1.3+rnd()*.5));SPR.push({x:q[0],y:q[1],z:0,img:'chair'+(rnd()*6|0),w:1.35,anim:rnd()*6})}
  if(CIR.crowd)for(const [a,b] of CIR.crowd)for(let s=a;s<b;s+=1.15)for(const sd of[-1,1]){const i=idxOf(s),T=sd>0?TRA[i]:TLA[i],W=sd>0?WRA[i]:WLA[i];if((T>=2&&!(CIR.over&&T===4))||W-HWA[i]<1.1||rnd()<.45)continue;const q=ptAt(s+rnd(),sd*(W-.25-rnd()*.75));SPR.push({x:q[0],y:q[1],z:0,img:'fan'+(rnd()*NF|0),w:.95,anim:rnd()*6})}
}

// ---------------------------------------------------------------- pixel art procedural (em 2x)
// Entra só na pintura das fachadas (gera.js): letreiros com letra comum em alta definição e paredes comuns com
// vitrine, porta, caixilho, cortina, ar-condicionado e marcas do tempo. As cores e a posição são as do Kart.
const HDK = 4;
function cnvH(w, h, k = HDK) { const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); const g = c.getContext('2d', { willReadFrequently: true }); g.scale(k, k); return letraHD(c, g); }
function letraHD(c, g) { const p = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'font'); Object.defineProperty(g, 'font', { configurable: true, get() { return p.get.call(this); }, set(v) { const m = /(\d+(?:\.\d+)?)px "Press Start 2P"/.exec(v); p.set.call(this, m ? `bold ${m[1] * 1.22}px "Liberation Sans",Arial,Helvetica,sans-serif` : v); } }); return c; }
// Revisão das pistas pelas fotos de rua do Google (dezembro de 2026): cor de prédio, marquise e letreiro.
// [posição na pista em metros, lado (-1 esquerda, 1 direita), {c: parede, m: marquise, t: letreiro, f: fundo, l: letra, a: ângulo}]
const REV3D = {
  1: [[0, -1, { c: '#eef0f2', m: '#1f5fb8' }], [100, -1, { c: '#24409a', m: '#e8eaf0' }], [100, 1, { t: 'PET TERRA', f: '#1c1c1e', l: '#d8e04a' }], [1000, -1, { c: '#eadfc4', m: '#d8b878' }], [1100, -1, { c: '#f0f0ee' }], [900, 1, { m: '#2a4fb0' }]],
  2: [[200, -1, { c: '#f2b51e', m: '#f2b51e', t: 'REDE POLAR', f: '#d8261c', l: '#ffffff' }], [400, -1, { c: '#e6e8ea', m: '#2a2d33' }], [1000, 1, { c: '#e0a090', m: '#3a3230' }], [1600, 1, { c: '#f2f2f0', m: '#d02a24' }], [2200, 1, { c: '#d8d6d0', m: '#1c1c1e', t: 'LANTERNA LANCHES', f: '#1c1c1e', l: '#ffffff' }], [2400, 1, { c: '#e2ded8', m: '#d8261c', t: 'DESCONTO', f: '#d8261c', l: '#ffffff' }], [2600, -1, { c: '#c8483a', m: '#e8b43a' }], [7400, 1, { c: '#d8d8d6', m: '#1c1c1e', t: 'INJETADIESEL', f: '#1c1c1e', l: '#ffffff' }]],
  3: [[1400, -1, { c: '#f0eeea', m: '#8a3a2a' }], [1400, 1, { c: '#f2ead2', m: '#5a4a3a' }], [1600, -1, { c: '#3a4148', m: '#1f4fc8' }], [1600, 1, { c: '#f2f2f0', m: '#2a2d33' }], [2200, -1, { c: '#e2dcca', m: '#a89c84' }], [2200, 1, { c: '#f0f0ec', m: '#2a2d33' }], [2400, 1, { c: '#a9adb2', m: '#3a3d42' }]],
  4: [[1000, -1, { c: '#ead9b8', m: '#c83a78' }], [1200, -1, { c: '#e6e8ea', m: '#7a2a5a' }], [1400, 1, { c: '#f2f2f0', m: '#1f4fa8', t: 'SÃO PEDRO', f: '#ffffff', l: '#c8202a' }], [1600, -1, { c: '#f2f2f0', m: '#ffffff', t: 'KAPEL', f: '#ffffff', l: '#d02a34' }], [5600, 1, { c: '#e8e2d2', m: '#22303c', t: 'EMPÓRIO', f: '#22303c', l: '#f0ece0' }], [5800, -1, { c: '#f2c84a', m: '#a8452a' }]],
  5: [[0, 1, { c: '#6a5648', m: '#3a2a20' }], [400, -1, { c: '#8a4a34' }], [800, 1, { c: '#eef0f0', m: '#2f8a5a', t: 'ESPORTE VIDA', f: '#ffffff', l: '#c8202a' }], [1000, -1, { c: '#a8705e' }], [1000, 1, { c: '#e6e2d8' }], [1400, -1, { c: '#e2dce4' }], [1400, 1, { c: '#dba284' }], [1600, 1, { c: '#ece2c6' }], [3600, 1, { c: '#dd6a42' }], [4400, -1, { c: '#6f9a72' }], [4400, 1, { c: '#ece4ce' }]],
  6: [[600, 1, { c: '#d8c49a', m: '#8a7040' }], [800, -1, { c: '#f0f0f2', m: '#6a3a8a' }], [1200, -1, { c: '#e8e0ce', m: '#c8bca0' }], [1800, -1, { c: '#e6e4de', m: '#2f8a4a' }], [2000, -1, { c: '#8d8a84', m: '#d8261c', t: 'MULTICEL', f: '#d8261c', l: '#ffffff' }], [2000, 1, { t: 'MATERIAL ESCOLAR', f: '#4a4d50', l: '#f0ece0' }]],
  7: [[3600, 1, { c: '#cfe0c4', m: '#8a2a24' }], [3800, -1, { c: '#2a5ac8', m: '#e8ecf4', t: 'MUNDO REAL', f: '#1f4ab8', l: '#ffffff' }], [3800, 1, { t: 'ITU', f: '#1f3a8a', l: '#ff8a1a' }], [4800, -1, { t: 'SECOBRE', f: '#0f4a44', l: '#c8e84a' }], [5000, -1, { c: '#3a4440', t: 'PRIMEIRA', f: '#2a302e', l: '#e8dcb8' }], [5200, -1, { c: '#d8261c', m: '#ffffff', t: 'BENITO', f: '#d8261c', l: '#ffffff' }], [5200, 1, { c: '#f0f0f0', m: '#1f4fa8', t: 'SÃO PEDRO', f: '#ffffff', l: '#c8202a' }]] };
function revisa3D() { for (const [s, sd, r] of REV3D[CI + 1] || []) { const p = ptAt(s, 0), i = idxOf(s); let best = null, bt = 75;
    for (const an of r.a ? [r.a] : [1.05, 1.3, .85, 1.5]) { const a = Math.atan2(TNY[i], TNX[i]) + sd * an, dx = Math.cos(a), dy = Math.sin(a); for (const f of FAC) { if (f.k || f.nx === undefined || f.tr || f.zb > 1 || f.zt < 2.6 || dx * f.nx + dy * f.ny > -.05 || f.sigs && f.sigs.some(g => (g.ub - g.ua) * (g.z1 - g.z0) > .5 * (f.u1 - f.u0) * f.zt)) continue; const ex = f.x2 - f.x1, ey = f.y2 - f.y1, D = dx * ey - dy * ex; if (Math.abs(D) < 1e-6) continue; const t = ((f.x1 - p[0]) * ey - (f.y1 - p[1]) * ex) / D, w = ((f.x1 - p[0]) * dy - (f.y1 - p[1]) * dx) / D; if (t > 2 && t < bt && w >= 0 && w <= 1) { bt = t; best = f; } } if (best) break; }
    if (!best) { console.log('revisão sem parede', CI + 1, s, sd); continue; }
    for (const f of FAC) if (f === best || !f.k && (best.bi !== undefined ? f.bi === best.bi : best.cb !== undefined && f.cb === best.cb)) { if (r.c) f.col = hex(r.c); if (r.m) f.aw = hex(r.m); }
    if (r.t) { const E = best.eid !== undefined ? EDG[best.eid] : null, u0 = E ? E.u0 : best.u0, u1 = E ? E.u1 : best.u1, pc = E && E.pc.length ? E.pc : [best], sp = wallSign(r.t, r.f, r.l, false); let H = Math.min(1.5, (u1 - u0) * .9 * sp.h / sp.w); const w = H * sp.w / sp.h, m = clamp((best.u0 + best.u1) / 2, u0 + w / 2, u1 - w / 2), z0 = best.zt > 5 ? 3.05 : Math.max(2.2, best.zt - H - .4), ex = best.x2 - best.x1, ey = best.y2 - best.y1, g = { t: r.t, s: sp, ua: m - w / 2, ub: m + w / 2, z0, z1: z0 + H, flip: E ? E.flip : ex * best.ny - ey * best.nx < 0 };
      for (const f of pc) { if (f.sigs) f.sigs = f.sigs.filter(q => q.ub < g.ua || q.ua > g.ub || q.z0 > g.z1 || q.z1 < g.z0); if (f.u1 > g.ua && f.u0 < g.ub) (f.sigs || (f.sigs = [])).push(g); } if (E) E.sg.push(g); } } }
function toSpr(c){const d=c.getContext('2d').getImageData(0,0,c.width,c.height);return{w:c.width,h:c.height,px:new Uint32Array(d.data.buffer)}}
function cnv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function c2(w,h){const c=cnvH(w,h,6);return[c,c.getContext("2d")]}
function makeSign(t){const g0=cnvH(8,8).getContext('2d');g0.font='16px '+FONT;const w=Math.ceil(g0.measureText(t).width)+20;const c=cnvH(w,32),g=c.getContext('2d');
  g.fillStyle='#111';g.fillRect(0,0,w,32);g.fillStyle='#ffd23f';g.fillRect(2,2,w-4,28);g.fillStyle=['#1f5fb8','#b8261f','#1f7a3a','#5a2a8a'][t.length%4];g.fillRect(5,5,w-10,22);g.fillStyle='rgba(255,255,255,.2)';g.fillRect(5,5,w-10,5);
  g.font='16px '+FONT;g.textBaseline='top';g.fillStyle='#000';g.fillText(t,11,10);g.fillStyle='#fff';g.fillText(t,10,9);return thresh(toSpr(c))}
function thresh(s){for(let i=0;i<s.px.length;i++){const a=s.px[i]>>>24;s.px[i]=a<128?0:(s.px[i]|0xff000000)>>>0}return s}
function makeArt(){
  const S={};
  {const [c,g]=c2(28,32);g.fillStyle='#5a3a1c';g.fillRect(12,18,4,14);g.fillStyle='#3f2812';g.fillRect(12,18,1.5,14);
    const blob=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
    blob(14,12,11,'#1f5e25');blob(9,14,7,'#2a7a31');blob(19,11,7,'#2a7a31');blob(13,8,6,'#3f9a40');blob(18,15,4,'#3f9a40');blob(10,7,2.5,'#5cb85a');blob(17,9,2,'#5cb85a');S.tree=thresh(toSpr(c))}
  {const [c,g]=c2(28,32);g.fillStyle='#4a3420';g.fillRect(12.5,14,3,18);g.strokeStyle='#4a3420';g.lineWidth=1.2;
    for(const [x1,y1,x2,y2] of [[14,16,6,6],[14,15,21,5],[14,19,4,13],[14,18,24,11],[14,13,14,2],[8,9,5,3],[19,8,23,3],[10,10,12,4],[17,9,17,3]]){g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()}
    g.fillStyle='#b8862e';for(const [x,y] of [[6,6],[21,5],[5,12],[23,10],[13,3],[9,8],[18,7],[16,11],[11,13]])g.fillRect(x,y,1.6,1.6);g.fillStyle='#8a5a22';for(const [x,y] of [[8,5],[19,4],[4,10],[22,12],[15,5]])g.fillRect(x,y,1.4,1.4);S.treew=thresh(toSpr(c))}
  for(let fr=0;fr<2;fr++){const [c,g]=c2(6,6);g.fillStyle=fr?'#d8ecff':'#9cc8f0';g.beginPath();g.arc(3,3,fr?2.2:2.8,0,7);g.fill();g.fillStyle='#ffffff';g.fillRect(2,1.5,1.2,1.2);S['drop'+fr]=thresh(toSpr(c))}
  for(let fr=0;fr<2;fr++){const [c,g]=c2(24,12);g.fillStyle='#e8f4ff';g.beginPath();g.moveTo(0,12);g.quadraticCurveTo(fr?8:10,fr?0:2,24,fr?3:6);g.lineTo(24,8);g.quadraticCurveTo(12,6,6,12);g.closePath();g.fill();g.fillStyle='#9cc8f0';for(let k=0;k<7;k++){g.beginPath();g.arc(3+k*3.2,8-k*.7+(k&1)*1.5,1.1,0,7);g.fill()}S['wave'+fr]=thresh(toSpr(c))}
  for(let k=0;k<8;k++)for(let fr=0;fr<2;fr++){const [c,g]=c2(12,20);const sh=['#2b6cd8','#e8e8e8','#1f8a5a','#d84a3a','#3a3a44','#f2c230','#8a4ac8','#e88aa0'][k],skin=['#e8b48a','#c68a5a','#8a5a3a','#f0c8a0'][k&3],hair=['#321','#a62','#111','#552','#c93','#222'][k%6],bp=['#141414','#c8302a','#2a4aa8','#3a6a2a'][k&3];
    g.fillStyle=bp;g.fillRect(1.6,5.4,2.6,6);g.fillStyle=skin;g.fillRect(4,1,4,4);g.fillStyle=hair;g.fillRect(4,0,4,1.6);if(k&1)g.fillRect(3.6,0,1,4);g.fillStyle=sh;g.fillRect(3.4,5,5.6,7);g.fillStyle=bp;g.fillRect(3.4,5,1,5);g.fillRect(8,5,1,5);
    g.fillStyle=skin;g.fillRect(9,6,1.4,5);if(k%3===0){g.fillStyle='#d8d0c0';g.fillRect(8.6,9,2.8,3.4)}g.fillStyle=['#2a3a6a','#333','#5a4a3a','#1d1d22'][k&3];
    if(fr){g.fillRect(3.6,12,2.4,8);g.fillRect(6.6,12,2.4,8)}else{g.fillRect(2.8,12,2.4,8);g.fillRect(7.4,12,2.4,8)}S['stu'+k+fr]=thresh(toSpr(c))}
  for(let k=0;k<6;k++)for(let fr=0;fr<2;fr++){const [c,g]=c2(16,16);const st=[['#e83a3a','#f4f4f4'],['#2b7bd8','#f2c230'],['#2f9a4a','#f4f4f4'],['#f28a1a','#2b7bd8'],['#c83a9a','#f4f4f4'],['#f2c230','#e83a3a']][k],skin=['#e8b48a','#c68a5a','#8a5a3a','#f0c8a0'][k&3];
    g.fillStyle='#8a8f96';g.fillRect(2,14,1,2);g.fillRect(13,14,1,2);g.fillRect(3,11,1,4);g.fillRect(12,11,1,4);for(let j=0;j<5;j++){g.fillStyle=st[j&1];g.fillRect(2+j*2.4,5,2.4,7)}
    g.fillStyle=['#e33','#36c','#fc3','#f6f6f6','#3b6','#93c'][k];g.fillRect(5.4,4,5.2,5.5);g.fillStyle=skin;g.fillRect(6,0,4,4);g.fillStyle='#321';g.fillRect(6,0,4,1.2);g.fillStyle=['#235','#4a3a2a','#2a4a8a'][k%3];g.fillRect(5.4,9.5,5.2,2.2);g.fillStyle=skin;g.fillRect(5.6,11.6,1.4,3.4);g.fillRect(9,11.6,1.4,3.4);
    g.fillStyle=skin;if(fr){g.fillRect(10.6,-0,1.4,5)}else{g.fillRect(10.6,4,3,1.4)}if(k%2===0){g.fillStyle='#f4e8c8';g.fillRect(3.4,6.6,2,2.6)}S['chair'+k+fr]=thresh(toSpr(c))}
  {const [c,g]=c2(40,30);g.fillStyle='#5a6068';g.fillRect(2,4,2,26);g.fillRect(36,4,2,26);g.fillStyle='#3a6ea8';g.fillRect(0,0,40,5);g.fillStyle='#f4f4f4';g.font='4px sans-serif';g.fillText('ÔNIBUS',13,4);
    g.fillStyle='rgba(170,210,235,.55)';g.fillRect(4,6,32,14);g.fillStyle='#7a5a3a';g.fillRect(6,20,28,2);g.fillStyle='#4a4f55';g.fillRect(7,22,1.5,6);g.fillRect(31,22,1.5,6);S.stop=thresh(toSpr(c))}
  {const mk=fr=>{const [c,g]=c2(20,24);g.fillStyle='#5a3a1c';g.fillRect(6,2,4,2);g.fillStyle='#f0c39a';g.fillRect(6,3.5,4,3.5);g.fillStyle='#f4f4f4';g.fillRect(5,7,6,8);g.fillStyle='#223355';g.fillRect(5,15,2.6,8);g.fillRect(8.4,15,2.6,8);
      g.fillStyle='#f0c39a';g.fillRect(10.5,6,2,2);g.fillStyle='#444';g.fillRect(11.6,0,1,9);
      for(let i=0;i<7;i++)for(let j=0;j<5;j++){g.fillStyle=(i+j)&1?'#111':'#fff';g.fillRect(12.6+i,.5+j+Math.round(Math.sin(i*.9+(fr?1.6:0))),1,1)}return thresh(toSpr(c))};S.flag0=mk(0);S.flag1=mk(1)}
  {const [c,g]=c2(20,56);g.fillStyle='#ead9bd';g.fillRect(4,18,12,38);g.fillStyle='#d6c2a2';g.fillRect(4,18,3,38);g.fillStyle='#f4e8d2';g.fillRect(3,30,14,1.5);g.fillRect(3,42,14,1.5);
    g.fillStyle='#5a4632';for(const y of [22,34,46]){g.fillRect(8,y,4,6);g.beginPath();g.arc(10,y,2,Math.PI,0);g.fill()}
    g.fillStyle='#6b7f8c';g.beginPath();g.moveTo(3,18);g.lineTo(10,3);g.lineTo(17,18);g.closePath();g.fill();g.fillStyle='#55676f';g.beginPath();g.moveTo(3,18);g.lineTo(10,3);g.lineTo(8,18);g.closePath();g.fill();
    g.fillStyle='#e8d9a0';g.fillRect(9.5,0,1,4);g.fillRect(8.3,1,3.4,1);S.church=thresh(toSpr(c))}
  {const [c,g]=c2(26,12);g.fillStyle='#222';g.fillRect(2,4,2,8);g.fillRect(22,4,2,8);for(let i=0;i<6;i++){g.fillStyle=i&1?'#f4f4f4':'#e0301f';g.fillRect(i*4+1,1,4,5)}S.cav=thresh(toSpr(c))}
  {const [c,g]=c2(4,60);g.fillStyle='#777';g.fillRect(0,0,4,60);g.fillStyle='#aaa';g.fillRect(1,0,1,60);S.pole=toSpr(c)}
  {const [c,g]=c2(5,56);g.fillStyle='#f2f2f2';g.fillRect(0,0,5,56);g.fillStyle='#cfcfcf';g.fillRect(3.5,0,1.5,56);g.fillStyle='#d42a2a';g.fillRect(0,48,5,8);S.pillar=toSpr(c)}
  {const [c,g]=c2(10,18);g.fillStyle='#555';g.fillRect(0,15,10,3);g.fillStyle='#f4f4f4';g.fillRect(1,3,8,12);g.fillStyle='#d42a2a';g.fillRect(1,0,8,4);g.fillStyle='#ffd23f';g.fillRect(1,4,8,1);g.fillStyle='#1d2b3a';g.fillRect(2.5,6,5,3);g.fillStyle='#333';g.fillRect(8,7,2,6);S.pump=thresh(toSpr(c))}
  // torcida: 24 tipos (homens, mulheres, loiras altas de salto, crianças, idosos, terno e gravata) com gestos; desenho em 16x32 com sombra e rosto
  {const SK=['#f2cfac','#e8b892','#c98f62','#93603c','#6a4128'],TOPS=['#d8312e','#2f62c4','#f0b92a','#2f9a5a','#f2f2ee','#e2774f','#8a48c0','#1a7a42','#3a7ad8','#c4463a','#e8c23a','#e68aa6'];
   const TYP=['man','woman','blonde','child','elder','suit','man','woman','blonde','child','elder','suit','man','girl','blonde','child','elder','suit','woman','man','girl','elder','suit','blonde','blonde','woman','blonde','man','blonde','child','blonde','blonde'];
   const GES=['both','wave','clap','flag','look','cheer','wave','look','clap','wave','cane','both','flag','wave','phone','both','wave','look','cheer','phone','both','clap','look','flag','wave','look','clap','both','phone','wave','cheer','look'];
   const dk=(c,f)=>{const n=parseInt(c.slice(1),16);const r=(n>>16)*f|0,g=((n>>8)&255)*f|0,b=(n&255)*f|0;return'#'+((1<<24)|(Math.min(255,r)<<16)|(Math.min(255,g)<<8)|Math.min(255,b)).toString(16).slice(1)};
   for(let k=0;k<NF;k++)for(let fr=0;fr<2;fr++){const [c,g]=c2(16,32);const t=TYP[k],ge=GES[k];
    const bi=TYP.slice(0,k).filter(x=>x==='blonde').length,skin=t==='blonde'?SK[k%2]:SK[(k*3)%5],top=t==='blonde'?['#e8609a','#f4a6c8','#121318','#d42a6a','#ff8ab8','#1f2a5a','#e8609a','#a81c28','#f4a6c8','#6a2a9a','#2a8a7a','#f4f2ee'][bi%12]:TOPS[(k*5)%12];
    const H=t==='child'?18:t==='girl'?21:t==='blonde'?32:t==='woman'?27.5:t==='elder'?26.5:29.5,y0=32-H,s=H/29.5;
    const R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(8+x*s,y0+y*s,w*s,h*s)};
    const fem=t==='woman'||t==='blonde'||t==='girl';
    const hair=t==='blonde'?'#f0d27a':t==='elder'?'#d6d6d2':fem?['#1a1008','#3a2414','#111','#5a3a1a','#2a1a10'][k%5]:['#24160c','#4a3018','#111','#6a4422','#33241a'][k%5];
    const pants=t==='suit'?'#1c1e25':['#27365e','#2e2e33','#4e4234','#1d1d22','#35557e'][k%5];
    const bob=(ge==='both'||ge==='cheer')&&fr?-.7:0,B=bob;
    // sombra no chão
    g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(8,31.4,4.5*s,.9,0,0,7);g.fill();
    // pernas
    const dress=t==='blonde'||(fem&&t!=='girl'&&k%3===0);
    if(t==='blonde'){R(-2.1,19+B,1.6,9.6,skin);R(.6,19+B,1.6,9.6,dk(skin,.9));R(-2.5,28.2,2.2,.9,'#0e0e10');R(.4,28.2,2.2,.9,'#0e0e10');R(-2.5,28.9,.6,1.6,'#0e0e10');R(2,28.9,.6,1.6,'#0e0e10')}
    else if(dress){R(-2.2,19+B,1.8,9,skin);R(.5,19+B,1.8,9,dk(skin,.9));R(-2.6,27.8,2.4,1.4,'#2a1a14');R(.3,27.8,2.4,1.4,'#2a1a14')}
    else{R(-3,18.6+B,2.8,9.6,pants);R(.2,18.6+B,2.8,9.6,dk(pants,.78));R(-.2,18.6+B,.4,7,dk(pants,.6));R(-3.4,27.6,3.4,1.6,'#18181a');R(0,27.6,3.4,1.6,'#18181a');R(-3.4,27.6,3.4,.4,'#3a3a3e')}
    // tronco: ombros largos, cintura mais fina, metade direita na sombra
    const body=t==='suit'?'#22262e':t==='elder'?(k%2?'#7a6a58':'#56687a'):top;
    if(t==='blonde'){R(-3.4,8.4+B,6.8,6,body);R(.2,8.4+B,3.2,6,dk(body,.8));R(-4,14+B,8,6.4,body);R(.4,14+B,3.6,6.4,dk(body,.8));R(-3.2,13.8+B,6.4,.8,'#c9a23a');R(-1,8.4+B,2,1.4,skin);R(-1.6,8.4+B,.4,1.6,'#f0e6c8');R(1.2,8.4+B,.4,1.6,'#f0e6c8')}
    else if(dress){R(-3.8,8.4+B,7.6,7,body);R(.4,8.4+B,3.4,7,dk(body,.8));R(-4.6,15+B,9.2,5,body);R(.6,15+B,4,5,dk(body,.78))}
    else{R(-4.2,8.4+B,8.4,10.6,body);R(.6,8.4+B,3.6,10.6,dk(body,.8));R(-4.2,17.6+B,8.4,1.2,dk(body,.65))}
    if(t==='suit'){R(-1.3,8.4+B,2.6,4.6,'#f4f4f4');R(-.5,8.8+B,1,5.4,['#b8261f','#1f4fa8','#c9a23a'][k%3]);R(-.7,8.6+B,1.4,.9,dk(['#b8261f','#1f4fa8','#c9a23a'][k%3],.7));R(-1.6,9+B,.5,5,'#3a3e48');R(1.1,9+B,.5,5,'#3a3e48')}
    else if(t==='elder')R(-4.2,8.4+B,8.4,1.4,'#e8e2d4');
    else if(t==='child'){R(-4.2,11+B,8.4,1.6,'#ffffff');R(-4.2,14+B,8.4,1.6,'#ffffff')}
    else if(!dress&&k%4===1){R(-2,11+B,4,2.6,'#ffffff');R(-1.4,11.6+B,2.8,1.4,dk(top,.6))}// estampa
    // pescoço e cabeça (cabeça menor, rosto com sombra)
    R(-.9,6.6+B,1.8,2,dk(skin,.85));R(-2.3,1.2+B,4.6,5.6,skin);R(.9,1.2+B,1.4,5.6,dk(skin,.88));R(-2.7,3.4+B,.6,1.4,dk(skin,.9));R(2.1,3.4+B,.6,1.4,dk(skin,.85));
    R(-1.5,3.2+B,.9,.9,'#1a1a1a');R(.6,3.2+B,.9,.9,'#1a1a1a');R(-1.6,2.5+B,1.2,.35,dk(hair,.8));R(.5,2.5+B,1.2,.35,dk(hair,.8));R(-.3,4+B,.7,1,dk(skin,.78));
    R(-.9,5.4+B,1.8,.5,fem?'#b8404a':(fr&&ge!=='look'?'#7a2a1a':dk(skin,.65)));
    if(fem)R(-1.7,3+B,.5,.4,'#1a1a1a');
    // cabelo
    if(t==='elder'&&k%2){R(-2.5,.4+B,5,1.4,hair);R(-2.7,1.4+B,.8,2.4,hair);R(1.9,1.4+B,.8,2.4,hair);R(-2,3+B,4,.35,'#555')}
    else if(t==='elder'){R(-3.2,-.2+B,6.4,1.6,'#6a5a3a');R(-2.4,-1+B,4.8,1,'#7a6a48')}// chapéu
    else if(t==='blonde'){R(-2.8,0+B,5.6,2,hair);R(-3,1+B,1.2,9,hair);R(1.8,1+B,1.2,9,dk(hair,.85));R(-1.4,.4+B,2,.6,'#fff2b8');if(bi%3!==1){R(-2.9,.9+B,5.8,.75,'#ff5fa2');R(-2.9,.9+B,5.8,.25,'#ffa8cf')}}// faixa rosa
    else if(fem&&k%2){R(-2.6,0+B,5.2,1.8,hair);R(-2.8,1+B,.9,3,hair);R(2,1+B,.9,3,hair);R(2.4,1.6+B,1.6,3.4,hair)}// rabo de cavalo
    else if(fem){R(-2.8,0+B,5.6,2,hair);R(-3,1+B,1.2,6.4,hair);R(1.8,1+B,1.2,6.4,dk(hair,.85))}
    else{R(-2.5,.2+B,5,1.6,hair);R(-2.6,1+B,.6,1.6,hair);R(2,1+B,.6,1.6,hair)}
    if(t==='man'&&k%4===0){const cp=['#d42a2a','#1f4fa8','#2a8a3a'][k%3];R(-2.8,-.3+B,5.6,1.7,cp);R(-2.8,1+B,7,.7,dk(cp,.75))}// boné
    // braços: manga da roupa e mão
    const slv=t==='suit'?'#22262e':t==='blonde'?skin:dress?skin:body,A=(x,y,w,h)=>{if(h>=0){R(x,y+B,w,h,slv);R(x+w*.55,y+B,w*.45,h,dk(slv,.85));R(x,y+B+h-1.3,w,1.3,skin)}};
    if(ge==='both'){if(fr){A(-5.8,-1.6,1.7,10);A(4.1,-1.6,1.7,10);R(-5.9,-2.6+B,1.9,1.4,skin);R(4,-2.6+B,1.9,1.4,skin)}else{A(-6.2,1,1.7,8.5);A(4.5,1,1.7,8.5)}}
    else if(ge==='wave'){A(-5.4,8.8,1.7,8.6);const x=fr?5.2:3.9;A(x,-1.4,1.7,10);R(x-.3,-3+B,2.3,2,skin)}
    else if(ge==='clap'){A(-5.4,8.8,1.6,5);A(3.8,8.8,1.6,5);R(fr?-1.3:-2.1,12.6+B,fr?2.6:4.2,2,skin)}
    else if(ge==='flag'){A(-5.4,8.8,1.7,8.6);A(4,fr?0:2,1.7,9);const fx=5,fy=(fr?-7:-5)+B;R(fx,fy,.5,12,'#666');R(fx+.5,fy,6,1.4,'#1a8a3a');R(fx+.5,fy+1.4,6,1.4,'#d8241c');R(fx+.5,fy+2.8,6,1.4,'#f5d01c')}
    else if(ge==='phone'){A(-5.4,8.8,1.7,8.6);A(3.5,3,1.7,6.4);R(2.6,1.2+B,2.8,4.4,'#111');R(2.9,1.6+B,2.2,3.4,fr?'#9cd0ff':'#5a9ad8')}
    else if(ge==='cheer'){A(-5.4,8.8,1.7,8.6);A(4.2,fr?-3.6:0,1.9,fr?11:8.6);R(3.9,(fr?-5:-1)+B,2.5,2.2,skin)}
    else if(ge==='look'){A(-3.9,8.8,1.6,5.2);A(2.3,8.8,1.6,5.2);R(-1.4,12.4+B,2.8,3.4,'#111');R(-1,12.8+B,2,2.4,fr?'#9cd0ff':'#7ab8e8')}
    else if(ge==='cane'){A(-5.4,8.8,1.7,8.6);A(3.9,8.8,1.7,7.4);R(5.4,15+B,.7,13,'#5a3a1a');R(4.3,15+B,1.9,.7,'#5a3a1a')}
    if(ge==='look')R(-2.3,1.2+B,4.6,.9,hair);// cabeça baixa
    if(t==='blonde')R(-6.4,13.4,2.6,3.2,['#c9853a','#111','#8a1a2a','#e8e2d4'][k%4]),R(-5.5,12,.5,1.6,'#555');// bolsa
    if(t==='suit'&&ge!=='wave'&&k%2===0)R(-7.4,16,3,4,'#3a2a1a');// pasta
    S['fan'+k+fr]=thresh(toSpr(c))}}
  for(let st=0;st<5;st++){const [c,g]=c2(22,10);g.fillStyle='#111';g.fillRect(0,0,22,10);
    for(let k=0;k<4;k++){const on=st===4?k===3:k<st;g.fillStyle=k===3?(on?'#3f3':'#131'):(on?'#f33':'#311');g.beginPath();g.arc(3+k*5.3,5,2.2,0,7);g.fill()}S['light'+st]=thresh(toSpr(c))}
  for(let f=0;f<8;f++){const [c,g]=c2(16,16);const w=Math.max(10,Math.abs(Math.cos(f/8*Math.PI))*14);const x=8-w/2;const hue=(f*45)%360;
    g.fillStyle='#111';g.fillRect(x-.5,.5,w+1,15);g.fillStyle=`hsl(${hue},85%,60%)`;g.fillRect(x,1,w,14);g.fillStyle=`hsl(${hue},90%,78%)`;g.fillRect(x,1,w,3);g.fillStyle=`hsl(${hue},70%,40%)`;g.fillRect(x,12,w,3);
    if(w>8){g.font='9px '+FONT;g.fillStyle='#000';g.fillText('?',4.5,12.5);g.fillStyle='#fff';g.fillText('?',4,12)}S['box'+f]=thresh(toSpr(c))}
  {const [c,g]=c2(12,8);g.fillStyle='#f08a12';g.beginPath();g.ellipse(6,5,5.5,3,0,0,7);g.fill();g.fillStyle='#ffb63d';g.fillRect(3,3,4,1);g.fillStyle='#3a8a2a';g.fillRect(5,1,3,2);S.peel=thresh(toSpr(c))}
  {const [c,g]=c2(10,10);g.fillStyle='#7a3e14';g.beginPath();g.ellipse(5,5,3.5,4.5,0,0,7);g.fill();g.fillStyle='#b8692b';g.fillRect(3,3,2,3);S.pinhao=thresh(toSpr(c))}
  // Estátua da Liberdade da Havan (réplica), pedestal incluído
  {const [c,g]=c2(24,80);g.fillStyle='#8a8478';g.fillRect(3,50,18,30);g.fillStyle='#a39d90';g.fillRect(3,50,9,30);g.fillStyle='#7a7468';g.fillRect(1,48,22,3);g.fillRect(1,77,22,3);
    for(let y=54;y<76;y+=5){g.fillStyle='#6f695e';g.fillRect(4,y,16,.6)}
    g.fillStyle='#5f9a86';g.beginPath();g.moveTo(6,48);g.lineTo(9,22);g.lineTo(15,22);g.lineTo(18,48);g.closePath();g.fill();
    g.fillStyle='#4c8572';g.beginPath();g.moveTo(12,24);g.lineTo(15,22);g.lineTo(18,48);g.lineTo(12,48);g.closePath();g.fill();
    g.fillStyle='#6aa891';g.fillRect(10,16,4.5,7);g.fillRect(15,6,2.4,14);g.fillStyle='#5f9a86';g.fillRect(14.5,3,3.4,4);
    g.fillStyle='#ffb63d';g.fillRect(15.3,0,2,3.2);g.fillStyle='#fff3a0';g.fillRect(15.8,.5,1,1.5);
    g.fillStyle='#6aa891';for(let k=0;k<5;k++)g.fillRect(9+k*1.4,13.5-(k===2?1.5:0),.8,3);g.fillStyle='#4c8572';g.fillRect(7.5,26,3.5,6);S.statue=thresh(toSpr(c))}
  // sinaleira da Júlio (0 vermelho, 1 amarelo, 2 verde)
  for(let st=0;st<3;st++){const [c,g]=c2(9,44);g.fillStyle='#5a5f63';g.fillRect(3.6,10,1.8,34);g.fillStyle='#1c1c1c';g.fillRect(1,0,7,15);g.fillStyle='#e8c21a';g.fillRect(1,0,7,.8);
    const cols=[['#ff3a2a','#3a1210'],['#ffc21a','#3a2a08'],['#3aff6a','#0f2a14']];for(let k=0;k<3;k++){g.fillStyle=cols[k][st===k?0:1];g.beginPath();g.arc(4.5,2.6+k*4.6,1.7,0,7);g.fill()}S['tl'+st]=thresh(toSpr(c))}
  // carros parados na Júlio, de lado
  for(let n=0;n<3;n++){const [c,g]=c2(42,15);const bc=['#c8ccd0','#b8261f','#2a2e36'][n];g.fillStyle=bc;g.fillRect(2,6,38,6);g.beginPath();g.moveTo(10,6.2);g.lineTo(14,1);g.lineTo(29,1);g.lineTo(34,6.2);g.fill();
    g.fillStyle='#9cc4dc';g.fillRect(14.5,2,6.5,4);g.fillRect(22,2,6.5,4);g.fillStyle='#ffe9a0';g.fillRect(38.5,7,1.5,1.6);g.fillStyle='#d42a2a';g.fillRect(2,7,1.2,1.6);
    g.fillStyle='#151515';for(const x of [10,32]){g.beginPath();g.arc(x,12,2.8,0,7);g.fill()}g.fillStyle='#9a9a9a';for(const x of [10,32]){g.beginPath();g.arc(x,12,1.2,0,7);g.fill()}S['jcar'+n]=thresh(toSpr(c))}
  // igreja da esquina da Júlio: torre branca com coruchéu vermelho, nave com porta em arco
  {const [c,g]=c2(40,96);g.fillStyle='#f2f0ea';g.fillRect(16,26,10,70);g.fillStyle='#dcd9d0';g.fillRect(16,26,2.5,70);
    g.fillStyle='#b8261f';g.beginPath();g.moveTo(14.5,27);g.lineTo(21,2);g.lineTo(27.5,27);g.closePath();g.fill();g.fillStyle='#8e1c16';g.beginPath();g.moveTo(14.5,27);g.lineTo(21,2);g.lineTo(19,27);g.closePath();g.fill();
    g.fillStyle='#d8c36a';g.fillRect(20.5,0,1,4);g.fillRect(19.3,1,3.4,1);g.fillStyle='#f8f6f0';g.fillRect(15,26,12,2);g.fillRect(15,44,12,1.5);
    g.fillStyle='#3a3530';g.fillRect(18.5,30,5,9);g.beginPath();g.arc(21,30,2.5,Math.PI,0);g.fill();g.fillStyle='#f2f0ea';g.fillRect(20.6,30,.8,9);
    g.fillStyle='#2a2a2a';g.beginPath();g.arc(21,49,2.2,0,7);g.fill();g.fillStyle='#f8f6f0';g.beginPath();g.arc(21,49,1.6,0,7);g.fill();
    g.fillStyle='#ece9e0';g.beginPath();g.moveTo(0,64);g.lineTo(8,56);g.lineTo(16,64);g.lineTo(16,96);g.lineTo(0,96);g.closePath();g.fill();g.fillRect(26,64,14,32);g.beginPath();g.moveTo(26,64);g.lineTo(33,57);g.lineTo(40,64);g.fill();
    g.fillStyle='#b8261f';g.fillRect(0,63,16,1.4);g.fillRect(26,63,14,1.4);g.fillStyle='#8a5a32';g.fillRect(18.2,80,5.6,16);g.beginPath();g.arc(21,80,2.8,Math.PI,0);g.fill();
    g.fillStyle='#6a7f92';for(const x of [4,9,30,35]){g.fillRect(x,72,2.6,8);g.beginPath();g.arc(x+1.3,72,1.3,Math.PI,0);g.fill()}S.church2=thresh(toSpr(c))}
  // letreiro CEAT no alto do prédio (painel cinza, letras brancas e risco laranja)
  {const [c,g]=c2(60,20);g.fillStyle='#8f949a';g.fillRect(0,0,60,20);g.fillStyle='#a3a8ae';g.fillRect(0,0,60,2);g.fillStyle='#ffffff';g.font='bold 15px sans-serif';g.textAlign='center';g.fillText('CEAT',30,16);
    g.strokeStyle='#f08a12';g.lineWidth=1.6;g.beginPath();g.moveTo(9,18.5);g.quadraticCurveTo(30,13,52,4);g.stroke();S.ceatsign=thresh(toSpr(c))}
  // faixa azul vertical "130" do CEAT
  {const [c,g]=c2(10,52);g.fillStyle='#2a55b8';g.fillRect(0,0,10,52);g.fillStyle='#ffffff';g.font='bold 8px sans-serif';g.textAlign='center';for(const [k,ch] of ['1','3','0'].entries())g.fillText(ch,5,12+k*9);
    g.font='bold 3px sans-serif';g.fillText('ANOS',5,40);g.fillRect(2,44,6,.6);S.b130=thresh(toSpr(c))}
  {const [c,g]=c2(8,40);g.fillStyle='#2f9a4a';g.fillRect(1,0,6,40);g.fillStyle='#ffffff';g.save();g.translate(5.6,37);g.rotate(-Math.PI/2);g.font='bold 4.4px sans-serif';g.fillText('Univida',0,0);g.restore();g.fillRect(2.6,2,2.8,2.8);g.fillStyle='#2f9a4a';g.fillRect(3.4,2.8,1.2,1.2);S.umtotem=thresh(toSpr(c))}
  // circuito 4: ponte vermelha da praça na Piraí, Univates (totem, painel, Centro Cultural, prédios), Sicredi da Talini
  {const [c,g]=c2(80,26);g.fillStyle='#8a8f96';g.fillRect(4,18,6,8);g.fillRect(70,18,6,8);g.fillStyle='#b8b2a6';g.fillRect(0,22,80,4);
    g.strokeStyle='#b8321f';g.lineWidth=1.6;g.beginPath();g.moveTo(2,18);g.lineTo(78,18);g.moveTo(10,6);g.lineTo(70,6);g.moveTo(2,18);g.lineTo(10,6);g.moveTo(78,18);g.lineTo(70,6);
    for(let x=10;x<70;x+=10){g.moveTo(x,6);g.lineTo(x,18);g.moveTo(x,6);g.lineTo(x+10,18);g.moveTo(x+10,6);g.lineTo(x,18)}g.stroke();
    g.strokeStyle='#8a2414';g.lineWidth=.8;g.beginPath();g.moveTo(2,17);g.lineTo(78,17);g.stroke();S.truss=thresh(toSpr(c))}
  {const [c,g]=c2(12,40);g.fillStyle='#1f4fa8';g.fillRect(2,0,8,38);g.fillStyle='#e8762a';g.fillRect(2,30,8,8);g.fillStyle='#fff';g.font='bold 3.2px sans-serif';
    'UNIVALES'.split('').forEach((ch,k)=>g.fillText(ch,4.6,4+k*3.3));g.fillStyle='#5a5f66';g.fillRect(1,38,10,2);S.utotem=thresh(toSpr(c))}
  {const [c,g]=c2(48,30);g.fillStyle='#4a4f55';g.fillRect(8,14,2,16);g.fillRect(38,14,2,16);g.fillStyle='#1f4fa8';g.fillRect(0,0,48,16);g.fillStyle='#fff';g.font='bold 7px sans-serif';g.fillText('UNIVALES',4,8.5);
    g.font='3.2px sans-serif';g.fillText('ESCOLHER A EDUCAÇÃO TRANSFORMA',3,13.5);g.fillStyle='#e8762a';g.fillRect(0,15,48,1.2);S.uboard=thresh(toSpr(c))}
  {const [c,g]=c2(90,40);g.fillStyle='#a9d0e8';g.fillRect(58,2,22,36);g.fillStyle='#6f8fa8';for(let y=4;y<38;y+=3)g.fillRect(58,y,22,.6);for(let x=58;x<80;x+=4)g.fillRect(x,2,.6,36);
    g.fillStyle='#f2f3f4';g.beginPath();g.moveTo(0,38);g.lineTo(8,16);g.lineTo(30,8);g.lineTo(50,18);g.lineTo(62,12);g.lineTo(62,38);g.closePath();g.fill();
    g.fillStyle='#d6d9dd';g.beginPath();g.moveTo(8,16);g.lineTo(30,8);g.lineTo(26,38);g.lineTo(10,38);g.closePath();g.fill();g.fillStyle='#e4e6e8';g.beginPath();g.moveTo(50,18);g.lineTo(62,12);g.lineTo(62,38);g.lineTo(48,38);g.closePath();g.fill();
    g.fillStyle='#c46a4a';g.fillRect(0,35,90,3);g.fillStyle='#2b3a48';g.fillRect(30,30,16,5);g.fillStyle='#1f4fa8';g.fillRect(80,30,10,8);g.fillStyle='#fff';g.font='bold 2.6px sans-serif';g.fillText('CENTRO',81,33);g.fillText('CULTURAL',80.4,36);S.ccult=thresh(toSpr(c))}
  {const [c,g]=c2(40,18);g.fillStyle='#eef0f0';g.fillRect(2,8,36,10);g.fillStyle='#9fc8c0';g.fillRect(12,9,14,8);g.fillStyle='#5f8a84';for(let x=12;x<26;x+=3.5)g.fillRect(x,9,.6,8);
    g.fillStyle='#dfe2e4';g.beginPath();g.moveTo(0,7);g.quadraticCurveTo(20,0,40,5);g.lineTo(40,7);g.quadraticCurveTo(20,2.5,0,9);g.closePath();g.fill();g.fillStyle='#8a9096';g.fillRect(0,8.6,40,.6);
    g.fillStyle='#d7dccf';g.fillRect(27,9,11,8);g.fillStyle='#3a8a2a';g.font='bold 2.4px sans-serif';g.fillText('cooperativo',27.5,14);g.fillStyle='#3a8a2a';g.fillRect(2,12,8,3);g.fillStyle='#fff';g.font='bold 2.2px sans-serif';g.fillText('SeuCredito',2.6,14.4);S.sicr=thresh(toSpr(c))}
  {const [c,g]=c2(40,34);g.fillStyle='#f4f4f2';g.fillRect(0,2,40,32);g.fillStyle='#2f3a46';for(let y=5;y<30;y+=5)g.fillRect(2,y,36,2.2);g.fillStyle='#d9dcdf';g.fillRect(0,0,40,2.5);g.fillStyle='#c46a3a';g.fillRect(28,2,12,32);
    g.fillStyle='#8a4528';for(let y=5;y<30;y+=5)for(let x=29;x<39;x+=3)g.fillRect(x,y,1.8,2.2);g.fillStyle='#1f4fa8';g.fillRect(3,30,10,3);g.fillStyle='#fff';g.font='bold 2.2px sans-serif';g.fillText('UNIVALES',3.4,32.4);S.ubld=thresh(toSpr(c))}
  // caixa d'água da Desco e chaminé de tijolo
  {const [c,g]=c2(20,64);g.strokeStyle='#9aa0a6';g.lineWidth=1.2;for(const x of[3,17]){g.beginPath();g.moveTo(x,64);g.lineTo(x<10?7:13,20);g.stroke()}for(let y=26;y<64;y+=9){g.beginPath();g.moveTo(4,y+8);g.lineTo(16,y);g.moveTo(16,y+8);g.lineTo(4,y);g.stroke()}
    g.fillStyle='#e8eaec';g.fillRect(2,4,16,16);g.fillStyle='#c9ccd0';g.fillRect(12,4,6,16);g.fillStyle='#d42a2a';g.fillRect(2,9,16,6);g.fillStyle='#fff';g.font='5px sans-serif';g.fillText('Desconto',3,14);g.fillStyle='#9aa0a6';g.fillRect(1,2,18,2);S.wtower=thresh(toSpr(c))}
  {const [c,g]=c2(8,70);g.fillStyle='#9c4a32';g.fillRect(1,0,6,70);g.fillStyle='#7a3826';g.fillRect(5,0,2,70);for(let y=3;y<70;y+=3){g.fillStyle='rgba(0,0,0,.15)';g.fillRect(1,y,6,.5)}g.fillStyle='#5a2a1a';g.fillRect(0,0,8,3);S.chimney=thresh(toSpr(c))}
  art5(S);art6(S);art7(S);
  // silo de inox da Fruki
  {const [c,g]=c2(14,48);for(let x=0;x<14;x++){const t=Math.cos((x/13-.35)*Math.PI*.9);const v=150+90*Math.max(0,t)|0;g.fillStyle=`rgb(${v},${v+4},${v+10})`;g.fillRect(x,6,1,40)}
    g.fillStyle='#b9bfc6';g.beginPath();g.moveTo(0,6);g.lineTo(7,0);g.lineTo(14,6);g.closePath();g.fill();for(let y=12;y<46;y+=7){g.fillStyle='rgba(60,70,80,.35)';g.fillRect(0,y,14,.6)}
    g.fillStyle='#555';g.fillRect(1,46,12,2);S.silo=thresh(toSpr(c))}
  // totem do McDonald's
  {const [c,g]=c2(16,60);g.fillStyle='#d8d8d8';g.fillRect(6.5,14,3,46);g.fillStyle='#d42a2a';g.fillRect(0,0,16,14);g.fillStyle='#ffc72c';g.beginPath();g.ellipse(8,6.6,6,4.6,0,Math.PI,0);g.fill();g.fillRect(2,9,12,3);S.mcm=thresh(toSpr(c))}
  // frentistas do posto abanando a flanela
  for(let fr=0;fr<2;fr++){const [c,g]=c2(12,20);const up=fr===1,skin=['#e8b48a','#c68a5a'][fr];
    g.fillStyle='#d42a2a';g.fillRect(3.5,0,5,1.6);g.fillRect(3,1,6.5,.7);g.fillStyle=skin;g.fillRect(4,1.6,4,3.4);g.fillStyle='#222';g.fillRect(4.6,2.8,.9,.8);g.fillRect(6.5,2.8,.9,.8);
    g.fillStyle='#d42a2a';g.fillRect(3,5,6,7);g.fillStyle='#ffd23f';g.fillRect(3,9.6,6,.9);g.fillStyle='#f4f4f4';g.fillRect(5.4,5,1.2,4);
    g.fillStyle=skin;if(up){g.fillRect(1.4,0,1.6,6);g.fillRect(9,4,1.6,5)}else{g.fillRect(.6,3,1.6,4);g.fillRect(9,4,1.6,5)}
    g.fillStyle='#f4f4f4';if(up){g.fillRect(-1,-1,4,3)}else{g.fillRect(-1.5,1.5,3,4)}
    g.fillStyle='#2f3640';g.fillRect(3,12,2.6,8);g.fillRect(6.4,12,2.6,8);S['fren'+fr]=thresh(toSpr(c))}
  ledArt(S);
  return S}
// painel de LED do Posto Faleiro (esquina da Pasqualini com a Júlio): comerciais inventados, 2 quadros cada
const LEDP=[-271,-228],LEDN=5;
function ledArt(S){const AD=[
   [g=>{g.fillStyle='#c22e25';g.fillRect(0,0,60,32);g.fillStyle='#ffd23f';g.font='bold 10px sans-serif';g.textAlign='center';g.fillText('CUCA',30,13);g.fillText('DA VÓ',30,26)},
    g=>{g.fillStyle='#c22e25';g.fillRect(0,0,60,32);g.fillStyle='#e8a23a';g.fillRect(12,14,36,12);g.fillStyle='#fff3c0';g.fillRect(12,12,36,4);g.fillStyle='#ffffff';g.font='bold 7px sans-serif';g.textAlign='center';g.fillText('QUENTINHA!',30,9)}],
   [g=>{g.fillStyle='#1f6a2e';g.fillRect(0,0,60,32);g.fillStyle='#8a5a32';g.beginPath();g.arc(16,18,8,0,Math.PI);g.lineTo(8,14);g.lineTo(24,14);g.fill();g.fillStyle='#7ed957';g.fillRect(9,13,14,3);g.fillStyle='#c0c0c0';g.fillRect(19,4,2,11);g.fillStyle='#ffffff';g.font='bold 7px sans-serif';g.textAlign='left';g.fillText('CHIMA',28,15);g.fillText('RRÃO',28,25)},
    g=>{g.fillStyle='#1f6a2e';g.fillRect(0,0,60,32);g.fillStyle='#ffd23f';g.font='bold 7px sans-serif';g.textAlign='center';g.fillText('BOM DIA,',30,14);g.fillText('LAJEADO!',30,25)}],
   [g=>{g.fillStyle='#1a1a5a';g.fillRect(0,0,60,32);g.fillStyle='#ffd23f';g.font='bold 8px sans-serif';g.textAlign='center';g.fillText('LAJEADO',30,12);g.fillStyle='#5fd2ff';g.fillText('BIT KART',30,24)},
    g=>{g.fillStyle='#1a1a5a';g.fillRect(0,0,60,32);for(let i=0;i<6;i++){g.fillStyle=i%2?'#ffffff':'#111111';g.fillRect(i*10,0,10,4);g.fillStyle=i%2?'#111111':'#ffffff';g.fillRect(i*10,28,10,4)}g.fillStyle='#ffffff';g.font='bold 7px sans-serif';g.textAlign='center';g.fillText('CAMPEONATO',30,15);g.fillStyle='#ffd23f';g.fillText('2027',30,25)}],
   [g=>{g.fillStyle='#ff7ad9';g.fillRect(0,0,60,32);g.fillStyle='#e8c070';g.beginPath();g.moveTo(10,14);g.lineTo(20,14);g.lineTo(15,29);g.fill();g.fillStyle='#ffffff';g.beginPath();g.arc(15,11,5,0,7);g.fill();g.fillStyle='#5a2a6a';g.font='bold 7px sans-serif';g.textAlign='left';g.fillText('SORVE',25,15);g.fillText('TERIA',25,25)},
    g=>{g.fillStyle='#ff7ad9';g.fillRect(0,0,60,32);g.fillStyle='#5a2a6a';g.font='bold 8px sans-serif';g.textAlign='center';g.fillText('2 BOLAS',30,14);g.fillStyle='#ffffff';g.fillStyle='#5a2a6a';g.fillText('R$ 9,90',30,26)}],
   [g=>{g.fillStyle='#0d2a4a';g.fillRect(0,0,60,32);g.fillStyle='#5fd2ff';g.font='bold 7px sans-serif';g.textAlign='center';g.fillText('DIRIJA COM',30,14);g.fillText('CUIDADO',30,25)},
    g=>{g.fillStyle='#0d2a4a';g.fillRect(0,0,60,32);g.fillStyle='#ffd23f';g.font='bold 8px sans-serif';g.textAlign='center';g.fillText('BOA',30,13);g.fillText('CORRIDA!',30,25)}]];
  const lo=cnv(60,32),lg=lo.getContext('2d');S.ledC=[];
  AD.forEach((fr,a)=>fr.forEach((draw,f)=>{lg.clearRect(0,0,60,32);lg.textBaseline='alphabetic';draw(lg);const d=lg.getImageData(0,0,60,32).data;
    const c=cnv(128,192),g=c.getContext('2d');
    // poste e moldura
    g.fillStyle='#3a3f46';g.fillRect(58,70,12,122);g.fillStyle='#565c64';g.fillRect(58,70,3,122);g.fillStyle='#2a2e33';g.fillRect(50,186,28,6);
    g.fillStyle='#16181c';g.fillRect(0,0,128,72);g.fillStyle='#2c3036';g.fillRect(0,0,128,2);
    const s=toSpr(c);let R=0,G=0,B=0;
    // LEDs: cada ponto 2x2 com uma linha mais escura (cara de painel)
    for(let y=0;y<32;y++)for(let x=0;x<60;x++){const k=(y*60+x)*4;let r=d[k],gg=d[k+1],b=d[k+2];R+=r;G+=gg;B+=b;
      for(let yy=0;yy<2;yy++)for(let xx=0;xx<2;xx++){const m=(yy&&xx)?.55:(yy||xx)?.8:1;s.px[(4+y*2+yy)*128+4+x*2+xx]=(0xfe<<24|((b*m)|0)<<16|((gg*m)|0)<<8|((r*m)|0))>>>0}}
    for(let i=0;i<s.px.length;i++){const a=s.px[i]>>>24;if(a===0xfe)continue;s.px[i]=a<128?0:(s.px[i]|0xff000000)>>>0}
    s.avg=[R/1920,G/1920,B/1920];S['led'+(a*2+f)]=s}));
  S.ledN=AD.length}

// ícones do HUD (canvas normais)
function icon(kind){const c=cnv(16,16),g=c.getContext('2d');
  if(kind===1){g.fillStyle='#3b2416';g.fillRect(4,5,8,10);g.fillStyle='#6b4528';g.fillRect(5,6,6,8);g.fillStyle='#4c9a2a';g.fillRect(5,5,6,3);g.fillStyle='#c0c0c0';g.fillRect(9,0,2,7);g.fillRect(9,0,4,1)}
  if(kind===2){g.fillStyle='#f08a12';g.beginPath();g.ellipse(8,9,7,4.5,0,0,7);g.fill();g.fillStyle='#ffb63d';g.fillRect(3,7,6,2);g.fillStyle='#3a8a2a';g.fillRect(7,3,4,3)}
  if(kind===3){g.fillStyle='#7a3e14';g.beginPath();g.ellipse(8,8,4.5,6,0,0,7);g.fill();g.fillStyle='#b8692b';g.fillRect(6,5,2,4)}
  return c}
const ITEMN=['','CHIMARRÃO','BERGAMOTA','PINHÃO'];

// ---------------------------------------------------------------- karts em voxel (16 ângulos)
const CHARS=[{"n":"DOM CAPIVARA","d":"Dono de meia beira do rio","kart":"#2a8a55","shirt":"#23252d","head":"capi"},
 {"n":"ASTOR COSTELÃO","d":"Doze horas de fogo de chão","kart":"#d8302a","shirt":"#efe9dc","head":"astor"},
 {"n":"DONA CUCA","d":"Nunca chega de mãos vazias","kart":"#f0c419","shirt":"#c2453a","head":"cuca"},
 {"n":"NINA NEBLINA","d":"Surge quando a cerração abre","kart":"#2c78d8","shirt":"#7a4a2a","head":"nina"},
 {"n":"LADY GARÇA","d":"Elegante até na curva fechada","kart":"#17b3ab","shirt":"#e86f86","head":"garca"},
 {"n":"TITO CHIMARRÃO","d":"Só larga depois do último mate","kart":"#e6eaea","shirt":"#2f6b3a","head":"tito"},
 {"n":"MAX VINIL","d":"Corre no ritmo dos anos 70","kart":"#9450d8","shirt":"#f08a1e","head":"vinil"},
 {"n":"WILSON WI-FI","d":"Cai sempre na curva","kart":"#8a93a3","shirt":"#2f6fd0","head":"wilson"}];
const KCOR=['VERDE','VERMELHO','AMARELO','AZUL','TURQUESA','BRANCO','ROXO','GRAFITE'],AVS={};
const pf=()=>window.LBKP?LBKP.atual():null;
function nomeDe(ci){return AVS[ci]?AVS[ci].u:CHARS[ci].n}
function avSet(m){for(let i=0;i<8;i++){const a=m&&m[i];if(a)AVS[i]=a;else delete AVS[i];if(window.R3D&&R3D.on)R3D.avatar(i,a?a.av:null,a?a.u:'')}}
function avMeu(){const p=pf();return p?{u:p.u.toUpperCase(),av:p.av}:null}
function avNet(P){const m={};for(const p of P)if(p.av)m[p.ci]={u:p.name,av:p.av};avSet(m)}
// abre a tela do perfil; vai(p) quando confirma, sai() quando desiste
function pfAbre(o,vai,sai){const de=state;state='perfil';LBKP.abre(Object.assign({cores:CHARS.map(c=>c.kart),nomes:KCOR},o),p=>{state=de;for(const k in pressed)pressed[k]=0;cv.focus();if(p){sfx('item');netName=p.u.toUpperCase();sel=o.fixo!=null?o.fixo:p.kart;vai(p)}else if(sai)sai()})}
function perfilStep(){chBg();for(const k of['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter','Escape'])if(hit(k))LBKP.nav(k)}
const campKey=()=>{const p=pf();return p?'lbk3-camp-'+p.u:'lbk3-camp'};
function kartModel(ch){const B=[],box=(x0,x1,y0,y1,z0,z1,col)=>B.push({t:0,x0,x1,y0,y1,z0,z1,c:hex(col)}),sph=(x,y,z,r,col,sx=1,sy=1,sz=1)=>B.push({t:1,x,y,z,r,c:hex(col),sx,sy,sz});
  const kc=ch.kart,dk=x=>'#'+[1,3,5].map(i=>Math.floor(parseInt(x.slice(i,i+2),16)*.6).toString(16).padStart(2,'0')).join('');
  box(-.8,.75,-.48,.48,.12,.32,kc);box(.5,1,-.36,.36,.1,.28,dk(kc));box(-.45,.35,-.66,-.46,.1,.3,kc);box(-.45,.35,.46,.66,.1,.3,kc);
  box(-.98,-.72,-.34,.34,.2,.46,'#8a8a90');box(-1.02,-.94,-.22,-.12,.3,.38,'#ccc');box(-1.02,-.94,.12,.22,.3,.38,'#ccc');
  box(.62,.92,-.68,-.48,0,.3,'#1b1b1b');box(.62,.92,.48,.68,0,.3,'#1b1b1b');box(-.85,-.45,-.76,-.5,0,.38,'#1b1b1b');box(-.85,-.45,.5,.76,0,.38,'#1b1b1b');
  box(-.75,-.55,-.76,-.74,.12,.26,'#888');box(-.75,-.55,.74,.76,.12,.26,'#888');
  box(-.62,-.44,-.28,.28,.3,.72,'#2a2a2a');box(.25,.32,-.16,.16,.38,.55,'#333');
  box(-.48,-.08,-.26,.26,.32,.84,ch.shirt);box(-.2,.28,-.34,-.24,.55,.66,ch.shirt);box(-.2,.28,.24,.34,.55,.66,ch.shirt);
  const hx=-.24,hz=1.12,skin='#e9b48c';
  switch(ch.head){
   case'astor':sph(hx,0,hz,.28,skin);sph(hx,0,hz+.2,.36,'#17171a',1,1,.3);box(hx+.25,hx+.32,-.18,.18,hz-.1,hz-.04,'#5a4638');break;
   case'cuca':sph(hx,0,hz,.28,skin);sph(hx-.04,0,hz+.08,.29,'#a34a22',1,1,.85);sph(hx-.05,0,hz+.4,.13,'#a34a22');break;
   case'nina':sph(hx,0,hz,.28,'#9a6240');sph(hx-.02,0,hz+.1,.3,'#6b3f22',1,1,.8);box(hx+.2,hx+.3,-.2,.2,hz+.14,hz+.26,'#8fd6ee');box(hx-.2,hx+.2,-.24,.24,hz-.34,hz-.22,'#f2f2ee');break;
   case'garca':box(hx-.09,hx+.09,-.09,.09,hz-.3,hz+.2,'#f4f4f1');sph(hx,0,hz+.28,.17,'#f4f4f1');box(hx+.12,hx+.6,-.04,.04,hz+.22,hz+.28,'#eeb021');sph(hx,0,hz+.44,.26,'#e86f86',1,1,.3);break;
   case'tito':sph(hx,0,hz,.28,skin);sph(hx+.04,0,hz-.12,.24,'#7a5230',1,1,.7);sph(hx,0,hz+.1,.31,'#b5342c',1,1,.85);sph(hx,0,hz+.38,.08,'#f0e9da');break;
   case'vinil':sph(hx-.06,0,hz+.12,.42,'#1a100b');sph(hx+.06,0,hz,.28,'#7a4a2e');box(hx+.3,hx+.36,-.2,.2,hz,hz+.1,'#d8432b');break;
   case'wilson':sph(hx,0,hz,.28,'#6d4329');sph(hx+.04,0,hz-.12,.24,'#17100c',1,1,.7);sph(hx,0,hz+.1,.3,'#2fae5e',1,1,.8);break;
   case'capi':sph(hx,0,hz,.3,'#8a5a2b',1.15,1,1);box(hx+.2,hx+.5,-.17,.17,hz-.2,hz+.08,'#7a4d22');box(hx+.46,hx+.52,-.1,.1,hz-.12,hz,'#2a1a0e');sph(hx-.05,-.2,hz+.28,.08,'#6b4520');sph(hx-.05,.2,hz+.28,.08,'#6b4520');break;
   case'colono':sph(hx,0,hz,.28,skin);box(hx-.48,hx+.48,-.48,.48,hz+.16,hz+.21,'#e8cf72');box(hx-.22,hx+.22,-.22,.22,hz+.2,hz+.4,'#dcbf5c');box(hx-.22,hx+.22,-.23,.23,hz+.2,hz+.25,'#a8452c');break;
   case'vo':sph(hx,0,hz,.28,skin);sph(hx-.04,0,hz+.08,.29,'#c8c8cc',1,1,.8);sph(hx-.3,0,hz+.22,.13,'#c8c8cc');box(hx+.24,hx+.29,-.18,.18,hz+.02,hz+.07,'#333');break;
   case'bomb':sph(hx,0,hz,.28,skin);sph(hx,0,hz+.07,.31,'#d22a1f',1,1,.85);box(hx-.4,hx+.42,-.36,.36,hz-.02,hz+.03,'#b51f16');box(hx+.28,hx+.33,-.05,.05,hz+.12,hz+.3,'#ffd23f');break;
   case'prof':sph(hx,0,hz,.28,skin);sph(hx,0,hz+.08,.29,'#2c58b8',1,1,.75);box(hx+.15,hx+.52,-.2,.2,hz+.06,hz+.1,'#1d3f8a');sph(hx-.28,0,hz-.06,.14,'#5a3418');break;
   case'chef':sph(hx,0,hz,.28,skin);box(hx-.2,hx+.2,-.2,.2,hz+.15,hz+.6,'#fafafa');sph(hx,0,hz+.62,.24,'#fafafa',1,1,.7);box(hx+.25,hx+.3,-.14,.14,hz-.1,hz-.05,'#4a2a10');break;
   case'gaucho':sph(hx,0,hz,.28,skin);box(hx-.46,hx+.46,-.46,.46,hz+.15,hz+.2,'#1a1a1a');box(hx-.2,hx+.2,-.2,.2,hz+.18,hz+.38,'#222');box(hx-.1,hx+.25,-.28,.28,hz-.35,hz-.22,'#c8201a');box(hx+.25,hx+.3,-.14,.14,hz-.12,hz-.06,'#2a1a0e');break;
   case'robo':box(hx-.26,hx+.26,-.26,.26,hz-.24,hz+.26,'#a8b0ba');box(hx+.26,hx+.29,-.2,.2,hz-.02,hz+.1,'#3fe8ff');box(hx-.03,hx+.03,-.03,.03,hz+.26,hz+.5,'#555');sph(hx,0,hz+.52,.06,'#f33');break}
  if(ch.head!=='robo'&&ch.head!=='capi'){box(hx+.24,hx+.29,-.13,-.07,hz+.02,hz+.1,'#1a1a1a');box(hx+.24,hx+.29,.07,.13,hz+.02,hz+.1,'#1a1a1a')}
  if(ch.head==='capi'){box(hx+.22,hx+.27,-.15,-.09,hz+.04,hz+.11,'#111');box(hx+.22,hx+.27,.09,.15,hz+.04,hz+.11,'#111')}
  return B}
function renderKart(B,rel,SC,W,H,pitch){const px=new Uint32Array(W*H),zb=new Float32Array(W*H).fill(1e9);
  const cr=Math.cos(rel),sr=Math.sin(rel),cp=Math.cos(pitch),sp=Math.sin(pitch),cx=W/2,cy=H*.72;
  const Lx=-.45,Ly=.75,Lz=-.5; // luz no espaço da câmera (lado, cima, profundidade)
  const put=(x,r,z,nx,nr,nz,c)=>{const dep=x*cr-r*sr,side=x*sr+r*cr;const sx=cx+side*SC,sy=cy-z*cp*SC-dep*sp*SC;const ix=sx|0,iy=sy|0;if(ix<0||iy<0||ix>=W||iy>=H)return;
    const zz=dep*cp-z*sp;const o=iy*W+ix;if(zz>=zb[o])return;
    const ndep=nx*cr-nr*sr,nside=nx*sr+nr*cr;const l=clamp(.55+.6*(nside*Lx+nz*Ly+ndep*Lz),.35,1.25);zb[o]=zz;px[o]=shade(c,l)};
  const st=.45/SC;
  for(const b of B){if(b.t===0){
      for(let x=b.x0;x<=b.x1;x+=st)for(let r=b.y0;r<=b.y1;r+=st){put(x,r,b.z1,0,0,1,b.c);put(x,r,b.z0,0,0,-1,b.c)}
      for(let x=b.x0;x<=b.x1;x+=st)for(let z=b.z0;z<=b.z1;z+=st){put(x,b.y0,z,0,-1,0,b.c);put(x,b.y1,z,0,1,0,b.c)}
      for(let r=b.y0;r<=b.y1;r+=st)for(let z=b.z0;z<=b.z1;z+=st){put(b.x0,r,z,-1,0,0,b.c);put(b.x1,r,z,1,0,0,b.c)}}
    else{const n=Math.ceil(b.r*SC*7);for(let i=0;i<=n;i++){const th=i/n*Math.PI;for(let j=0;j<2*n;j++){const ph=j/n*Math.PI;const nx=Math.sin(th)*Math.cos(ph),nr=Math.sin(th)*Math.sin(ph),nz=Math.cos(th);
      put(b.x+nx*b.r*b.sx,b.y+nr*b.r*b.sy,b.z+nz*b.r*b.sz,nx,nr,nz,b.c)}}}}
  // contorno escuro
  const out=px.slice();for(let y=0;y<H;y++)for(let x=0;x<W;x++){const o=y*W+x;if(px[o])continue;if((x>0&&px[o-1])||(x<W-1&&px[o+1])||(y>0&&px[o-W])||(y<H-1&&px[o+W]))out[o]=0xff141414}
  return{w:W,h:H,px:out}}
const KF=16;let KSPR=[],PORT=[];
function buildKarts(){KSPR=CHARS.map(ch=>{const B=kartModel(ch);const fr=[];for(let k=0;k<KF;k++)fr.push(renderKart(B,k/KF*2*Math.PI,30,96,80,.42));return fr});
  PORT=CHARS.map(ch=>{const B=kartModel(ch);const s=renderKart(B,Math.PI*.82,30,96,80,.3);const c=cnv(96,80);const d=c.getContext('2d').createImageData(96,80);new Uint32Array(d.data.buffer).set(s.px);c.getContext('2d').putImageData(d,0,0);return c})}

// ---------------------------------------------------------------- céu e morros
let SKY,SKYW;
function buildSky(){SKYW=Math.round(VW*2*Math.PI/(2*Math.atan(VW/2/F)));const c=cnv(SKYW,H0),g=c.getContext('2d');g.setTransform(RS,0,0,RS,0,0);const SKYW1=SKYW/RS,H01=H0/RS;{const SKYW=SKYW1,H0=H01;
  const gr=g.createLinearGradient(0,0,0,H0);gr.addColorStop(0,'#2f7de0');gr.addColorStop(.7,'#8cc8f5');gr.addColorStop(1,'#cfe9f7');g.fillStyle=gr;g.fillRect(0,0,SKYW,H0);
  g.fillStyle='#fff';for(let i=0;i<16;i++){const x=rnd()*SKYW,y=12+rnd()*60,w=40+rnd()*80;for(let k=0;k<5;k++){g.fillStyle=k%2?'#fff':'#eef6fd';g.fillRect(x+k*w/6,y-(k%2?6:0),w/2,10)}g.fillStyle='#d6e6f3';g.fillRect(x+w/6,y+8,w*.8,3)}
  const ridge=(base,amp,col,fr,ph)=>{g.fillStyle=col;g.beginPath();g.moveTo(0,H0);for(let x=0;x<=SKYW;x+=2){const t=x/SKYW*2*Math.PI;g.lineTo(x,base-amp*(.5+.5*Math.sin(t*fr+ph))*(.6+.4*Math.sin(t*fr*2.3+ph*2)))}g.lineTo(SKYW,H0);g.fill()};
  ridge(H0-12,44,'#7d9bb8',3,1);ridge(H0-6,32,'#4f7f5a',5,2);ridge(H0,18,'#3c6a42',9,.5);
  // silhueta de prédios do centro ao longe
  g.fillStyle='#6f8aa3';for(let i=0;i<70;i++){const x=rnd()*SKYW,w=8+rnd()*16,h=12+rnd()*44;g.fillRect(x|0,H0-h|0,w|0,h|0)}}
  SKY=new Uint32Array(g.getImageData(0,0,SKYW,H0).data.buffer)}

// ---------------------------------------------------------------- renderização
let cam={x:0,y:0,a:0};let FOG=hex('#cfe9f7'),FGA=110,FGB=420;let RD,RW;function buildRD(){RD=new Float32Array(VH);RW=new Uint8Array(VH);for(let y=H0+1;y<VH;y++){const d=3*F/(y-H0);RD[y]=d;RW[y]=clamp((d-110)/420,0,.9)*255|0}}buildRD();
// troca a qualidade sem recarregar: refaz buffers, céu e chão com a nova escala
function setQ(q){if(window.R3D&&R3D.on){R3D.qualidade(q);CS=q===2?1.5:2;setW(WL,true);return}const rs=QRS[q]||1;if(rs===RS)return;RS=rs;CS=Math.max(1,rs);if(PERF)PERF.rs=rs;VH=448*RS;H0=156*RS;F=360*RS;rT=0;Y0=H0;buildRD();setW(WL,true);if(LOADED>=0&&D)buildTexture()}
// fim de tarde até o anoitecer (circuito 2): a hora anda com o progresso da corrida
let DUSK=-1,NW=0,SKYY=0;const LITW=(0xfe<<24|0x6ad8ff)>>>0,LITW2=(0xfe<<24|0x9ae8ff)>>>0;
const DK=[[0,1.05,.93,.80],[.45,.95,.70,.62],[.72,.58,.52,.68],[1,.34,.37,.56]];
const SKT=[[0,[58,95,168],[255,179,90]],[.45,[52,58,120],[240,120,120]],[.72,[22,26,70],[110,70,110]],[1,[6,10,30],[28,36,80]]];
function kf(T,t){for(let i=1;i<T.length;i++)if(t<=T[i][0]){const a=T[i-1],b=T[i],k=(t-a[0])/(b[0]-a[0]);return a.map((v,j)=>j===0?t:(Array.isArray(v)?v.map((x,m)=>x+(b[j][m]-x)*k):v+(b[j]-v)*k))}return T[T.length-1]}
// inverno e chuva (circuito 3)
let WALK=[];let RAIN=null,WIN=false,rainK=0,rainF=0;
let PUD=[],PUDBK=[],SPL=[];
function restorePud(){for(const [t,i,c] of PUDBK)t[i]=c;PUDBK=[];PUD=[];SPL=[]}
// poças por cilindrada (pedido de Jader): 50cc 2, 100cc 5, 150cc 8. Cada poça encosta num lado da pista e deixa pelo menos 3,2 m livres,
// fica longe das outras (150 m) e não logo depois de curva fechada (dá para ver e desviar)
const PUDN=[2,5,8];
function makePud(){const n=Math.min(CIR.pud,PUDN[cc]);for(let q=0;q<n*40&&PUD.length<n;q++){const s=(RAIN.a+80+Math.random()*(RAIN.len-160))%L,i=idxOf(s),hw=HWA[i];if(hw<3.2)continue;
    let crv=false;for(let b=0;b<70;b+=4)if(Math.abs(K[idxOf(s-b)])>1/45){crv=true;break}if(crv)continue;
    const r=1.0+Math.random()*.8,g=Math.random()<.5?-1:1,d=g*Math.max(0,hw-.3-r*.7-Math.random()*1.2);if(hw+Math.abs(d)-r<3.4)continue;
    if(repPerto(s)||PUD.some(p=>Math.abs(((p.s-s+L*1.5)%L)-L/2)<150))continue;const c=ptAt(s,d);PUD.push({s,d,r,x:c[0],y:c[1]})}
  paintPud()}
function paintPud(){
  for(const p of PUD){const R=p.r*RES,cx=(p.x-BX0)*RES,cy=(p.y-BY0)*RES;for(let yy=Math.floor(cy-R);yy<=cy+R;yy++)for(let xx=Math.floor(cx-R*1.4);xx<=cx+R*1.4;xx++){
      const u=(xx-cx)/(R*1.4),v=(yy-cy)/R,dd=u*u+v*v+.18*Math.sin(xx*.7+yy*.4);if(dd>1||xx<0||yy<0||xx>=TW||yy>=TH)continue;const t=TL[(yy>>8)*TCW+(xx>>8)];if(!t)continue;const ii=((yy&255)<<8)|(xx&255);
      PUDBK.push([t,ii,t[ii]]);const rip=((xx*3+yy*5)&15)<2;t[ii]=dd>.8?hex('#3d4148'):rip?hex('#b8cfe0'):hex(dd<.3?'#6f8fae':'#58789a')}}}
// jato d'água só perto da câmera (longe virava blocos brancos soltos na pista)
// poeira e pedrinhas do chão batido
function dust(k,sl){const cx=k.x-cam.x,cy=k.y-cam.y;if(cx*cx+cy*cy>45*45)return;const c=Math.cos(k.m),n=Math.sin(k.m),e=Math.min(1,sl*5);
  {const sd=k.ps=-(k.ps||1),o=sd*(.75+Math.random()*.3);SPL.push({du:.24+Math.random()*.2+e*.4,x:k.x-c*.5-n*o,y:k.y-n*.5+c*o,z:.05,vx:c*k.v*.72-n*sd*1.4,vy:n*k.v*.72+c*sd*1.4,vz:.9,t:.42+Math.random()*.16})}
  if(Math.random()<.35)SPL.push({pd:1,x:k.x,y:k.y,z:.1,vx:c*k.v*.8+(Math.random()-.5)*7,vy:n*k.v*.8+(Math.random()-.5)*7,vz:2.4+Math.random()*2.4,t:.8})}
function splash(k,sd,f){// f = 1 na entrada da poça; menor enquanto o kart ainda está dentro dela
  const cx=k.x-cam.x,cy=k.y-cam.y;if(k!==PL&&cx*cx+cy*cy>60*60)return;f=f||1;const c=Math.cos(k.a),n=Math.sin(k.a),vx=Math.cos(k.m)*k.v,vy=Math.sin(k.m)*k.v,q=Math.min(1.3,.45+k.v/28);
  if(f===1)for(const l of [-1,1])for(let i=0;i<4;i++){const u=.9-i*.5,z=.55+i*.09,cl=Math.cos(k.a-cam.a)<0?-l:l;SPL.push({lq:cl,w:(1.9+Math.random()*.7)*Math.min(1.15,.5+k.v/32),t:z,t0:z,x:k.x-n*l*.6+c*u,y:k.y+c*l*.6+n*u,z:9,vx:vx*.8-n*l*1.5,vy:vy*.8+c*l*1.5,vz:0})}
  for(const l of [-1,1]){const ox=-n*l,oy=c*l;for(let i=0;i<34*f;i++){const o=2+Math.random()*6.5,r=Math.random()*1.6-.6;SPL.push({ag:.07+Math.random()*.12,x:k.x+ox*.65+c*r,y:k.y+oy*.65+n*r,z:.1,vx:ox*o*q+vx*(.55+Math.random()*.4),vy:oy*o*q+vy*(.55+Math.random()*.4),vz:(1.6+Math.random()*4.6)*q,t:.75+Math.random()*.5})}
    for(let i=0;i<7*f;i++){const o=2.5+Math.random()*4;SPL.push({nv:.55+Math.random()*.6,x:k.x+ox*.8+c*(Math.random()*1.4-.6),y:k.y+oy*.8+n*(Math.random()*1.4-.6),z:.15,vx:ox*o*q+vx*.75,vy:oy*o*q+vy*.75,vz:(1.4+Math.random()*2.2)*q,t:.7+Math.random()*.35})}}}
const wetAt=s=>{if(!RAIN)return 0;if(TMPO&&CIR.temp)return TMPO.molha*(.62+.38*TMPO.chuva);const d=((s-RAIN.a)%L+L)%L;if(d>RAIN.len)return 0;return Math.min(1,d/70,(RAIN.len-d)/70)};
function winterPost(gw){const k=rainK,dm=256-(k*56|0),g8=gw*8|0;rainF++;
  for(let y=0;y<VH;y++){const o=y*VW,sky=y<SKYY;for(let x=0;x<VW;x++){const i=o+x,c=PX[i];let r=c&255,g=c>>8&255,b=c>>16&255;const lum=(r*77+g*150+b*29)>>8;
      if(sky&&ZB[i]===1e9){if(g8){const t=190+((y*40/Math.max(1,SKYY))|0)-(k*50|0);r=(r*(8-g8)+((r+t*3)>>2)*g8)>>3;g=(g*(8-g8)+((g+(t+4)*3)>>2)*g8)>>3;b=(b*(8-g8)+((b+(t+10)*3)>>2)*g8)>>3}}
      else{if(g8){r=r+(((lum-r)*3*g8)>>6);g=g+(((lum-g)*3*g8)>>6);b=b+(((lum-b)*3*g8)>>6)+(g8>>1)}
        if(k>0){r=r*dm>>8;g=g*dm>>8;b=b*(dm+10)>>8;
          if(ZB[i]===1e9&&Math.abs(r-g)<14&&Math.abs(g-b)<22&&lum<150){const h=((Math.imul(x>>1,73856093)^Math.imul(y>>1,19349663))>>>0)&31;const a=h<4?80:26;r+=(a*k*(150-r))>>8;g+=(a*k*(165-g))>>8;b+=(a*k*(185-b))>>8}}}
      PX[i]=(255<<24|(b>255?255:b)<<16|(g>255?255:g)<<8|(r>255?255:r))>>>0}}
  if(k>0){const n=170*k*Math.min(1,RS)|0;let sd=(rainF*7919)|0;const col=(255<<24|0xe6d8c8)>>>0;for(let j=0;j<n;j++){sd=(Math.imul(sd,1103515245)+12345)|0;const x0=(sd>>>8)%VW,y0=(sd>>>17)%VH,len=(7+((sd>>>4)&7))*RS|0;
      for(let t=0;t<len;t++){const x=x0-(t>>1),y=y0+t;if(x<0||y>=VH)break;const i=y*VW+x,c=PX[i];PX[i]=(255<<24|(((c>>16&255)+230)>>1)<<16|(((c>>8&255)+220)>>1)<<8|(((c&255)+205)>>1))>>>0}}}}
// sol forte (circuito 4): cores quentes, céu fundo e o brilho do sol
// tabelas de cor por canal (calculadas uma vez por quadro) em vez de contas por pixel; brilho do sol só no quadrado em volta dele
const LR=new Uint8Array(256),LG=new Uint8Array(256),LB=new Uint8Array(256),SR=new Uint8Array(256),SG=new Uint8Array(256);
function sunPost(a){const off=adiff(-.75,cam.a),sx=Math.abs(off)<1.1?CX+Math.tan(off)*F:-999,sy=Y0-120*RS,A=a*256|0,R1=16*RS,R2=120*RS;
  for(let v=0;v<256;v++){const r=v+((v*A*.16+A*10)>>8),g=v+((v*A*.08+A*5)>>8),b=v-((v*A*.06)>>8);LR[v]=r>255?255:r;LG[v]=g>255?255:g;LB[v]=b;SR[v]=v-((v*A*.25)>>8);SG[v]=v-((v*A*.12)>>8)}
  for(let y=0;y<VH;y++){const o=y*VW;
    if(y>=SKYY){for(let i=o,e=o+VW;i<e;i++){const c=PX[i];PX[i]=(255<<24|LB[c>>16&255]<<16|LG[c>>8&255]<<8|LR[c&255])>>>0}continue}
    const by=Math.abs(y-sy)<R2,xa=by?Math.max(0,Math.floor(sx-R2)):VW,xb=by?Math.min(VW,Math.ceil(sx+R2)):VW;
    for(let x=0;x<VW;x++){const i=o+x,c=PX[i];
      if(ZB[i]===1e9){let r=SR[c&255],g=SG[c>>8&255],b=c>>16&255;
        if(x>=xa&&x<xb){const dd=Math.hypot(x-sx,y-sy);if(dd<R1){r=255;g=250;b=225}else if(dd<R2){const kk=(1-dd/R2)*(1-dd/R2)*a;r+=(255-r)*kk;g+=(244-g)*kk;b+=(200-b)*kk*.6}}
        PX[i]=(255<<24|(b>255?255:b)<<16|(g>255?255:g)<<8|(r>255?255:r))>>>0}
      else PX[i]=(255<<24|LB[c>>16&255]<<16|LG[c>>8&255]<<8|LR[c&255])>>>0}}}
function duskPost(){const t=DUSK,m=kf(DK,t),mr=m[1]*256|0,mg=m[2]*256|0,mb=m[3]*256|0,sk=kf(SKT,t),top=sk[1],hor=sk[2];
  const off=Math.floor(((cam.a/(2*Math.PI))*SKYW)%SKYW+SKYW)%SKYW,sa=Math.min(.9,.5+t*.45),ia=1-sa;
  const sunA=2.705,da=adiff(sunA,cam.a),sunX=Math.abs(da)<1.2?CX+Math.tan(da)*F:-999,sunY=Y0-(1-t/.42)*70*RS,sunOn=t<.5,R1=13*RS,R2=70*RS;
  for(let v=0;v<256;v++){LR[v]=Math.min(255,v*mr>>8);LG[v]=Math.min(255,v*mg>>8);LB[v]=Math.min(255,v*mb>>8)}
  for(let y=0;y<VH;y++){const o=y*VW,sky=y<SKYY,gk=clamp(y/Math.max(1,Y0),0,1);
    if(!sky){for(let i=o,e=o+VW;i<e;i++){const c=PX[i];PX[i]=(c>>>24)===0xfe?(c|0xff000000)>>>0:(255<<24|LB[c>>16&255]<<16|LG[c>>8&255]<<8|LR[c&255])>>>0}continue}
    const by=sunOn&&Math.abs(y-sunY)<R2,xa=by?Math.max(0,Math.floor(sunX-R2)):VW,xb=by?Math.min(VW,Math.ceil(sunX+R2)):VW;const gr=top[0]+(hor[0]-top[0])*gk|0,gg=top[1]+(hor[1]-top[1])*gk|0,gb=top[2]+(hor[2]-top[2])*gk|0;
    for(let x=0;x<VW;x++){const i=o+x,c=PX[i];
      if(sky&&ZB[i]===1e9){let r=(c&255)*mr>>8,g=(c>>8&255)*mg>>8,b=(c>>16&255)*mb>>8;r=r*ia+gr*sa;g=g*ia+gg*sa;b=b*ia+gb*sa;
        if(x>=xa&&x<xb){const dd=Math.hypot(x-sunX,y-sunY);if(dd<R1){r=255;g=222;b=150}else if(dd<R2){const k=(1-dd/R2)*(1-t*1.6);r+=(255-r)*k*.7;g+=(170-g)*k*.5}}
        if(t>.6){const hx=((off+x)*73856093^y*19349663)>>>0;if(hx%997<2&&y<Y0-20*RS){const k=(t-.6)/.4;r+=(255-r)*k;g+=(255-g)*k;b+=(255-b)*k}}
        PX[i]=(255<<24|(Math.min(255,b)|0)<<16|(Math.min(255,g)|0)<<8|(Math.min(255,r)|0))>>>0;continue}
      if((c>>>24)===0xfe){PX[i]=(c|0xff000000)>>>0;continue}
      PX[i]=(255<<24|LB[c>>16&255]<<16|LG[c>>8&255]<<8|LR[c&255])>>>0}}}
// ?perf no endereço: guarda o tempo de desenho (para medir em aparelhos)
const PERF=/[?&]perf/.test(location.search)?{n:0,ms:0,auto:/perf=auto/.test(location.search)}:null;if(PERF){window.lbkPerf=PERF;window.lbkEval=c=>eval(c)}
//<N7
// ---- noite (circuito 7): lua, luzes de rua, painéis de LED, shopping por dentro
const NLT=[];let MALL=null;const MOONA=-.02;let MOON=null;
function lsp(w,h,base,lit){const a=cnv(w,h),b=cnv(w,h),g=a.getContext('2d'),l=b.getContext('2d');if(base)base(g,w,h);if(lit)lit(l,w,h);const s=toSpr(a),t=toSpr(b);
  for(let i=0;i<s.px.length;i++){const c=t.px[i];if((c>>>24)>110)s.px[i]=((c&0xffffff)|0xfe000000)>>>0;else s.px[i]=(s.px[i]>>>24)<128?0:(s.px[i]|0xff000000)>>>0}return s}
const ledTx=(draw)=>{const s=lsp(144,81,null,(g,w,h)=>{g.save();g.scale(w/144,h/81);draw(g);g.restore()});return s};
function T7(g,t,x,y,px,col,al,mw,f){g.font=(f||'bold')+' '+px+'px sans-serif';g.textAlign=al||'center';g.textBaseline='middle';g.fillStyle=col;g.fillText(t,x,y,mw)}
function fq(x1,y1,x2,y2,z0,z1,s,o){const w=Math.hypot(x2-x1,y2-y1);FAC.push({x1,y1,x2,y2,zb:z0,zt:z1,u0:0,u1:w,lit:1,col:hex('#15161c'),aw:hex('#15161c'),tr:2,sigs:[{ua:0,ub:w,z0,z1,s}],...(o||{})})}
const qF=(s,d,w,z0,z1,sp,o)=>{const a=ptAt(s,d),b=ptAt(s,d+w);fq(a[0],a[1],b[0],b[1],z0,z1,sp,o)};// de frente para quem vem
const qP=(s0,s1,d,z0,z1,sp,o)=>{const a=ptAt(d<0?s0:s1,d),b=ptAt(d<0?s1:s0,d);fq(a[0],a[1],b[0],b[1],z0,z1,sp,o)};// ao longo da rua
const LT=(s,d,z,c,R,P,k)=>{const p=ptAt(s,d);NLT.push({x:p[0],y:p[1],z,c:hex(c),R,P,k:k||1})};
// a câmera olha um pouco para cima para mostrar os telões do Triângulo e a torre da Lyall inteira
function tilt7(s){const K=D.fin-8270;const r=(a,b,c,d)=>smst(a,b,s)*(1-smst(c,d,s));return 56*r(6075+K,6150+K,6290+K,6370+K)+16*r(4400,4470,4530,4575)}
function moonSpr(){const n=128;return lsp(n,n,null,g=>{const r=g.createRadialGradient(54,50,8,64,64,62);r.addColorStop(0,'#fffef2');r.addColorStop(.6,'#f6efd0');r.addColorStop(1,'#cfc6a8');g.fillStyle=r;g.beginPath();g.arc(64,64,62,0,7);g.fill();
  g.save();g.clip();for(const [x,y,a,b,c] of [[46,40,20,15,'#d6cda9'],[72,34,13,10,'#d9d0ae'],[84,54,15,12,'#d3caa6'],[40,66,12,17,'#dcd3b2'],[66,64,9,7,'#d8cfac'],[96,76,8,6,'#cdc4a0'],[58,96,14,8,'#ddd5b6'],[30,88,6,5,'#d2c8a4'],[80,100,5,4,'#d2c8a4']]){g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,.4,0,7);g.fill()}
  g.fillStyle='#fffdf0';for(const [x,y,a] of [[70,108,3],[54,82,2.4],[92,38,2.2],[26,52,2.2]]){g.beginPath();g.arc(x,y,a,0,7);g.fill()}g.restore()})}
const NR_=new Uint32Array(256),NG_=new Uint32Array(256),NB_=new Uint32Array(256);let NTab=0;const cl8=v=>v>255?255:v;
function nightPost(ca,sa){if(!NTab){NTab=1;for(let v=0;v<256;v++){NR_[v]=Math.min(255,v*.5+3)|0;NG_[v]=(Math.min(255,v*.5+3)|0)<<8;NB_[v]=(Math.min(255,v*.74+12)|0)<<16}}
  if(!MOON)MOON=moonSpr();const da=adiff(MOONA,cam.a),mx=Math.abs(da)<1.2?CX+Math.tan(da)*F:-9999,my=Y0-118*RS,mr1=41*RS,mr2=230*RS,sh=RS>1?1:0;
  const off=Math.floor(((cam.a/(2*Math.PI))*SKYW)%SKYW+SKYW)%SKYW;const M=MALL,nm=M&&Math.hypot(cam.x-M.cx,cam.y-M.cy)<330,rio=!!CIR.rio;
  const mu=nm?(cam.x-M.x)*M.ux+(cam.y-M.y)*M.uy:0,mv=nm?-(cam.x-M.x)*M.uy+(cam.y-M.y)*M.ux:0,cu=nm?ca*M.ux+sa*M.uy:0,su=nm?-sa*M.ux+ca*M.uy:0,cv=nm?-ca*M.uy+sa*M.ux:0,sv=nm?sa*M.uy+ca*M.ux:0;
  for(let y=0;y<VH;y++){const o=y*VW,gk=clamp(y/Math.max(1,Y0),0,1),g2=gk*gk,r0=8+66*g2,g0=10+40*g2,b0=40+84*gk*.9,C0=(255<<24|(b0|0)<<16|(g0|0)<<8|(r0|0))>>>0,dy=y-my,hy=Math.imul(y>>sh,19349663),sky=y<SKYY,mh=Math.abs(dy)<mr2?Math.sqrt(mr2*mr2-dy*dy):-1,wt=rio&&y>Y0,fy=(y-Y0)/RS,ww=(26+(y-Y0)*.6)*RS,s1=wt?Math.sin(fy*1.9+time*3)*.6:0;
    for(let x=0;x<VW;x++){const i=o+x,c=PX[i];
      if(sky&&ZB[i]===1e9){const dx=x-mx,cw=(c&255)+(c>>8&255);
        if(dx>-mh&&dx<mh){const dd=Math.sqrt(dx*dx+dy*dy);if(dd<mr1){const q=MOON.px[Math.min(127,((dy/mr1+1)*64)|0)*128+Math.min(127,((dx/mr1+1)*64)|0)];if(q){PX[i]=(q|0xff000000)>>>0;continue}}
          let r=r0,g=g0,b=b0,cl=cw>300?(cw-300)/210*.2:0;const k=1-dd/mr2,k2=k*k*k*.95;r+=(222-r)*k2;g+=(220-g)*k2;b+=(235-b)*k2;cl*=1+k*2.2;
          r+=(150-r)*cl;g+=(150-g)*cl;b+=(190-b)*cl;PX[i]=(255<<24|cl8(b)<<16|cl8(g)<<8|cl8(r))>>>0;continue}
        let r=-1,g=0,b=0;const hx=(Math.imul((off+x)>>sh,73856093)^hy)>>>0;if(hx%1100<2){const tw=.6+.4*Math.sin(time*3+hx%7);r=g=230*tw+30;b=255}
        if(cw>300){if(r<0){r=r0;g=g0;b=b0}const cl=(cw-300)/210*.2;r+=(150-r)*cl;g+=(150-g)*cl;b+=(190-b)*cl}
        PX[i]=r<0?C0:(255<<24|cl8(b)<<16|cl8(g)<<8|cl8(r))>>>0;continue}
      if((c>>>24)===0xfe){PX[i]=(c|0xff000000)>>>0;continue}
      if(nm){const z=ZB[i];if(z<400){const la=(x-CX)*z/F,u=mu+cu*z+su*la;if(u>.25&&u<M.L-.25&&Math.abs(mv+cv*z+sv*la)<M.W+.6)continue}}
      // lua refletida no rio
      if(wt){const R=c&255,B=c>>16&255;if(R<150&&B>R+45&&B>(c>>8&255)+18){const dx=Math.abs(x-mx),n=s1+Math.sin(x/RS*.11+fy*.8)*.5;if(dx<ww&&n>dx/ww-.35){PX[i]=0xffc8eefa;continue}if(n>.62){PX[i]=(255<<24|cl8((NB_[B]>>16)+60)<<16|cl8((NG_[c>>8&255]>>8)+82)<<8|cl8(NR_[R]+90))>>>0;continue}}}
      PX[i]=(0xff000000|NB_[c>>16&255]|NG_[c>>8&255]|NR_[c&255])>>>0}}
  // luzes: postes, telões e o farol de cada kart por perto
  const NQ=RS>1?2:1,NS=-NQ;
  const HL=[];if(state!=='title')for(const k of KARTS){if(k.dq||Math.hypot(k.x-cam.x,k.y-cam.y)>48)continue;const c=Math.cos(k.m),q=Math.sin(k.m);HL.push({x:k.x+c*5.2,y:k.y+q*5.2,z:0,c:0xffc8e8ff,R:0,P:3.6,k:.75})}
  for(const l of HL.length?NLT.concat(HL):NLT){const dx=l.x-cam.x,dy=l.y-cam.y,z=dx*ca+dy*sa;if(z<1.2||z>150)continue;const sd=-dx*sa+dy*ca,sc=F/z,X=CX+sd*sc,far=Math.max(l.R,l.P)*sc;if(X<-far||X>VW+far)continue;if(l.e===undefined)l.e=elo(l.x,l.y);
    const R=l.c&255,G=l.c>>8&255,B=l.c>>16&255,fa=l.k*clamp(1.15-z/150,0,1),re=l.e-camE;
    // de 2 em 2 pontos na qualidade ALTA: mesma aparência com um quarto das contas
    if(l.R){const Y=Y0+(CAMH-l.z-re)*sc,rr=Math.min(110*RS,l.R*sc),r2=1/(rr*rr),zl=z-1.5,k0=.62*fa,ye=Math.min(VH,Y+rr);if(rr>1)for(let y=Math.max(0,(Y-rr)&NS);y<ye;y+=NQ){const qy=(y-Y)*(y-Y)*r2;if(qy>=1)continue;const h=rr*Math.sqrt(1-qy),o=y*VW,xe=Math.min(VW,X+h);for(let x=Math.max(0,(X-h)&NS);x<xe;x+=NQ){const q=1-qy-(x-X)*(x-X)*r2;if(q<=.06)continue;const k=q*q*k0,r=R*k,g=G*k,b=B*k;for(let j=0;j<NQ;j++){const e=o+x+j*VW;for(let i=e;i<e+NQ;i++){if(ZB[i]<zl)continue;const c=PX[i];PX[i]=(255<<24|cl8((c>>16&255)+b)<<16|cl8((c>>8&255)+g)<<8|cl8((c&255)+r))>>>0}}}}}
    if(l.P){const h0=CAMH-re,zn=Math.max(1.4,z-l.P),zf=z+l.P,ya=Y0+h0*F/zf,yb=Math.min(VH,Y0+h0*F/zn),mB=1.05*B/300,mG=1.05*G/255,mR=1.05*R/255;for(let y=Math.max(0,ya&NS);y<yb;y+=NQ){const zz=h0*F/Math.max(.5,y-Y0),dz=(zz-z)/l.P,qz=1-dz*dz;if(qz<=.03)continue;const s2=F/zz,xc=CX+sd*s2,hw=l.P*s2,h=hw*Math.sqrt(qz),i2=1/(hw*hw),zl=zz-l.P*1.2-3,o=y*VW,xe=Math.min(VW,xc+h);for(let x=Math.max(0,(xc-h)&NS);x<xe;x+=NQ){const q=qz-(x-xc)*(x-xc)*i2;if(q<=.03)continue;const k=q*fa,ar=1+k*mR,ag=1+k*mG,ab=1+k*mB,r=R*k*.07,g=G*k*.07,b=B*k*.05;for(let j=0;j<NQ;j++){const e=o+x+j*VW;for(let i=e;i<e+NQ;i++){if(ZB[i]<zl)continue;const c=PX[i];PX[i]=(255<<24|cl8((c>>16&255)*ab+b)<<16|cl8((c>>8&255)*ag+g)<<8|cl8((c&255)*ar+r))>>>0}}}}}}
}
// piso e forro do shopping
function mallPlane(ca,sa){const M=MALL;if(!M||Math.hypot(cam.x-M.cx,cam.y-M.cy)>330)return;const up=M.e+M.H-camE-CAMH,dn=camE+CAMH-M.e;const C=(r,g,b)=>rgb(r,g,b);
  for(let y=0;y<VH;y++){const top=y<Y0,h=top?up:dn;if(h<=.2)continue;const d=h*F/Math.max(.6,Math.abs(y-Y0));if(d>260)continue;const o=y*VW;
    let px=cam.x+ca*d+sa*CX*d/F-M.x,py=cam.y+sa*d-ca*CX*d/F-M.y;const ex=-sa*d/F,ey=ca*d/F;
    for(let x=0;x<VW;x++,px+=ex,py+=ey){const u=px*M.ux+py*M.uy,v=-px*M.uy+py*M.ux,av=Math.abs(v);if(u<0||u>M.L||av>M.W)continue;let c;
      if(top){if(ZB[o+x]<d)continue;const q=u%9;
        if(av<5.8){c=q<.5?C(205,196,182):av>5.2?C(255,226,140):q>3.6&&q<5.4&&av<1.6?C(255,250,226):C(246,240,226);if(av<=5.2&&q>=.5)c=shade(c,.94+.06*Math.sin(u))}
        else{c=C(232,226,214);if(q>4&&q<4.6&&av>8.6&&av<9.3)c=C(255,252,236);if(q<.12)c=C(200,194,182)}}
      else{const a=u%1.6,b=(v+40)%1.6,ch=((u/1.6|0)+((v+40)/1.6|0))&1;c=ch?C(238,231,217):C(228,219,203);if(a<.05||b<.05)c=C(196,186,170);
        const q=u%9;if(av<5.6&&av>5)c=mix(c,C(255,232,160),.45);else if(q>3.4&&q<5.6&&av<1.7)c=mix(c,C(255,255,246),.6);
        if(av>7&&av<7.5)c=(u/1.5|0)&1?C(226,50,44):C(250,250,250);
        const w=d>90?.25:0;if(w)c=mix(c,C(240,234,222),w)}
      PX[o+x]=c;ZB[o+x]=top?d:d*1.02+.8}}}
function loja7(n,fc,tc,gl,k){return lsp(176,100,null,(g,w,h)=>{g.fillStyle='#efe8da';g.fillRect(0,0,w,h);g.fillStyle=fc;g.fillRect(4,6,w-8,24);T7(g,n,w/2,18.5,n.length>11?14:17,tc,'center',w-22);
  g.fillStyle=gl;g.fillRect(6,31,w-12,h-31);const gr=g.createLinearGradient(0,31,0,h);gr.addColorStop(0,'rgba(255,240,200,.9)');gr.addColorStop(.35,'rgba(255,240,200,.15)');g.fillStyle=gr;g.fillRect(6,31,w-12,h-31);
  const pal=['#d8483a','#2f78c8','#e8b030','#3a9a5a','#8a4ab8','#e07aa0','#f4f4f4','#30343c'];
  if(k==='r'){for(let i=0;i<4;i++){g.fillStyle='#6a4428';g.fillRect(14+i*42,76,24,3);g.fillRect(25+i*42,79,3,16);g.fillStyle=pal[i];g.fillRect(10+i*42,70,5,20);g.fillRect(38+i*42,70,5,20)}for(let i=0;i<7;i++){g.fillStyle='#ffd880';g.beginPath();g.arc(20+i*23,40,3.4,0,7);g.fill()}}
  else if(k==='l'){for(let r=0;r<4;r++)for(let i=0;i<26;i++){g.fillStyle=pal[(i*5+r*3)%8];g.fillRect(12+i*6,38+r*14,4.4,10)}g.fillStyle='#7a5230';for(let r=0;r<4;r++)g.fillRect(10,48+r*14,w-20,2)}
  else if(k==='c'){g.fillStyle='#14142a';g.fillRect(12,38,w-24,34);T7(g,'EM CARTAZ',w/2,45,8,'#ffd23f');for(let i=0;i<5;i++){g.fillStyle=pal[i];g.fillRect(20+i*28,51,20,18)}}
  else{for(let i=0;i<4;i++){const x=22+i*40;if(i===2)continue;g.fillStyle='#e8c8a8';g.beginPath();g.arc(x,50,4,0,7);g.fill();g.fillStyle=pal[(i*3+n.length)%8];g.fillRect(x-7,55,14,20);g.fillStyle=pal[(i+n.length)%8];g.fillRect(x-6,75,5,19);g.fillRect(x+1,75,5,19)}g.fillStyle='#fff8e4';g.fillRect(88,36,32,64);g.fillStyle=pal[(n.length+2)%8];for(let r=0;r<4;r++)g.fillRect(92,44+r*12,24,6)}
  g.strokeStyle='#8a8478';g.lineWidth=1.6;for(const x of [6,48,90,132,w-6]){g.beginPath();g.moveTo(x,31);g.lineTo(x,h);g.stroke()}g.fillStyle='rgba(255,255,255,.22)';for(const x of [14,56,140]){g.beginPath();g.moveTo(x+14,31);g.lineTo(x+22,31);g.lineTo(x+6,h);g.lineTo(x-2,h);g.fill()}})}
function shopSpr(){const sh=['#e24a6a','#2f6cd0','#f0f0f0','#2a8a5a','#f0b030','#7a48c0','#30343e','#e88040'],sk=['#e8b48a','#c68a5a','#8a5a3a','#f0c8a0'],hr=['#2a1a10','#a8682a','#141414','#5a3018','#d0a040','#3a2a20'],bg=['#ffffff','#ffd23f','#ff6a9a','#50c8f0','#d83a2e'];
  for(let k=0;k<8;k++)for(let f=0;f<2;f++){const c=cnv(30,40),g=c.getContext('2d');const R=(q,x,y,w,h)=>{g.fillStyle=q;g.fillRect(x,y,w,h)};const W=k&1;
    R(hr[k%6],11,0,8,4);if(W){R(hr[k%6],10,1,2,11);R(hr[k%6],18,1,2,11)}R(sk[k&3],12,3,6,6);R(sh[k],10,10,10,W?13:12);R(sk[k&3],7,11,3,9);R(sk[k&3],20,11,3,9);
    if(W&&k%4===1)R(sh[(k+3)%8],9,21,12,8);const lg=['#2a3a6a','#33343a','#5a4a3a','#1d1d22'][k&3];if(f){R(lg,10,23,4,15);R(lg,16,23,4,12)}else{R(lg,10,23,4,12);R(lg,16,23,4,15)}R('#141414',10,f?37:34,5,2);R('#141414',16,f?34:37,5,2);
    const b=bg[k%5],b2=bg[(k+2)%5];R('#6a5a48',5,20,4,2);R(b,3,22,8,10);R(b2,5,25,4,3);if(k%3!==1){R('#6a5a48',21,20,4,2);R(b2,20,22,8,9);R(b,22,25,4,3)}SPRITES['shp'+k+f]=thresh(toSpr(c))}}
const inX=(s,d,img,w,z,o)=>{const p=ptAt(s,d);SPR.push({x:p[0],y:p[1],z:z||0,img,w,...(o||{})})};
// símbolo do Burger King em pixels: pão, nome e pão
function bkLogo(g,x,y,r){g.fillStyle='#ff8732';g.beginPath();g.ellipse(x,y-r*.28,r*.86,r*.68,0,Math.PI,2*Math.PI);g.fill();g.beginPath();g.ellipse(x,y+r*.42,r*.86,r*.42,0,0,Math.PI);g.fill();T7(g,'REI',x,y+r*.1,r*.6,'#d62300','center',r*1.5)}
function bk7(){return lsp(352,100,null,(g,w,h)=>{g.fillStyle='#502314';g.fillRect(0,0,w,h);g.fillStyle='#d62300';g.fillRect(4,3,w-8,28);T7(g,'REI DO BURGER',w/2+14,18,22,'#f5ebdc','center',210);g.fillStyle='#f5ebdc';g.beginPath();g.arc(56,17,13.5,0,7);g.fill();bkLogo(g,56,17,11);
  g.fillStyle='#f0d8b0';g.fillRect(6,33,w-12,h-33);g.fillStyle='#8a4a2a';for(let x=6;x<w-6;x+=16)g.fillRect(x,33,1.5,h-33);
  for(let i=0;i<5;i++){g.fillStyle='#2a1610';g.fillRect(112+i*38,36,34,19);g.fillStyle='#ff8732';g.beginPath();g.ellipse(122+i*38,44,7,4.5,0,Math.PI,2*Math.PI);g.fill();g.fillRect(115+i*38,47,14,3);g.fillStyle='#5aa040';g.fillRect(115+i*38,45,14,1.6);g.fillStyle='#fff';for(let k=0;k<3;k++)g.fillRect(132+i*38,40+k*4,11,2)}
  g.fillStyle='#d62300';g.fillRect(108,74,200,26);g.fillStyle='#ffd8a0';g.fillRect(108,72,200,3);for(let i=0;i<4;i++){const x=126+i*48;g.fillStyle='#e8b48a';g.fillRect(x,58,7,7);g.fillStyle='#502314';g.fillRect(x-1,55,9,4);g.fillStyle='#d62300';g.fillRect(x-2,65,11,8)}
  for(let i=0;i<3;i++){g.fillStyle='#502314';g.fillRect(16+i*30,78,20,3);g.fillRect(25+i*30,80,3,18);g.fillStyle=i&1?'#ff8732':'#d62300';g.fillRect(12+i*30,72,4,26)}g.fillStyle='#502314';g.fillRect(318,78,24,3);g.fillRect(329,80,3,18)})}
function pas7(){return lsp(352,100,null,(g,w,h)=>{g.fillStyle='#eef2f8';g.fillRect(0,0,w,h);g.fillStyle='#1b2f7a';g.fillRect(4,3,w-8,28);T7(g,'Viaduto',118,18,23,'#ffffff','center',150);T7(g,'SUPERMERCADO',258,18,14,'#ffd23f','center',140);g.fillStyle='#fbf8ee';g.fillRect(6,33,w-12,h-33);
  const pal=['#d8483a','#2f78c8','#e8b030','#3a9a5a','#e07a30','#8a4ab8'];for(let s=0;s<6;s++)for(let r=0;r<4;r++){for(let i=0;i<7;i++){g.fillStyle=pal[(s*3+r*2+i)%6];g.fillRect(12+s*56+i*6,38+r*11,5,8)}g.fillStyle='#8a94a4';g.fillRect(10+s*56,46+r*11,44,1.6)}
  for(let i=0;i<5;i++){const x=30+i*66;g.fillStyle='#fbf8ee';g.fillRect(x-4,70,40,30);g.fillStyle='#4a5464';g.fillRect(x,84,30,16);g.fillStyle='#1b2f7a';g.fillRect(x,82,30,3);g.fillStyle='#ffd23f';g.fillRect(x+2,72,9,6);g.fillStyle='#e8b48a';g.fillRect(x+17,69,6,6);g.fillStyle='#d8261c';g.fillRect(x+15,75,10,8)}})}
function cartSpr(){const C=[['#e24a6a','#f0c8a0','#5a3018'],['#2f6cd0','#8a5a3a','#141414'],['#f0b030','#e8b48a','#a8682a'],['#2a8a5a','#c68a5a','#2a1a10']];C.forEach((q,k)=>{for(let f=0;f<2;f++){const c=cnv(48,40),g=c.getContext('2d'),R=(z,x,y,w,h)=>{g.fillStyle=z;g.fillRect(x,y,w,h)};
  R(q[2],7,0,8,4);if(k&1)R(q[2],5,2,3,10);R(q[1],8,3,6,6);R(q[0],6,10,10,13);R(q[1],14,13,8,3);R('#2a3a6a',6,23,4,f?15:12);R('#2a3a6a',12,23,4,f?12:15);R('#141414',6,f?37:34,5,2);R('#141414',12,f?34:37,5,2);
  g.strokeStyle='#aab4c2';g.lineWidth=1.6;g.strokeRect(22,16,22,14);for(let i=1;i<5;i++){g.beginPath();g.moveTo(22+i*4.4,16);g.lineTo(22+i*4.4,30);g.stroke()}g.beginPath();g.moveTo(22,23);g.lineTo(44,23);g.moveTo(20,14);g.lineTo(24,34);g.lineTo(43,34);g.stroke();R('#22262e',23,35,4,4);R('#22262e',40,35,4,4);
  ['#d8483a','#3a9a5a','#ffd23f','#ffffff','#2f78c8'].forEach((z,i)=>R(z,23+i*4,9+(i*3+k)%5,4,8));R('#c89858',25,6,3,8);SPRITES['cart'+k+f]=thresh(toSpr(c))}})}
// anda com a gente do corredor: k 0 passeia, k 1 sai da loja, dá uma volta e entra de novo
function mallWalk(M){for(const w of M.wk){let u,v;if(w.k===0){u=((w.u+w.sp*time)%M.L+M.L)%M.L;v=w.v}else{const f=((time/w.T+w.f)%1+1)%1,o=M.W+.5;if(f<.18){u=w.u;v=o+(w.v0-o)*f/.18}else if(f<.5){u=w.u+w.l*(f-.18)/.32;v=w.v0}else if(f<.82){u=w.u+w.l*(.82-f)/.32;v=w.v0+.7}else{u=w.u;v=w.v0+.7+(o-w.v0-.7)*(f-.82)/.18}u=clamp(u,1,M.L-1);v*=w.g}
  w.q.x=M.x+M.ux*u-M.uy*v;w.q.y=M.y+M.uy*u+M.ux*v}}
function mall7(){const s0=D.mall[0]+8,s1=D.mall[1]-6,a=ptAt(s0,0),b=ptAt(s1,0),L0=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L0,uy=(b[1]-a[1])/L0;const L1=L0+4,x=a[0]-ux*2,y=a[1]-uy*2,W=13.4;
  MALL={x,y,ux,uy,L:L1,W,H:6.6,cx:(a[0]+b[0])/2,cy:(a[1]+b[1])/2,e:elv((s0+s1)/2)};const M=MALL,P=(u,v)=>[x+ux*u-uy*v,y+uy*u+ux*v];const EL={el:M.e};
  for(let n=FAC.length-1;n>=0;n--){const f=FAC[n],px=(f.x1+f.x2)/2-x,py=(f.y1+f.y2)/2-y,u=px*ux+py*uy,v=-px*uy+py*ux;if(u>-14&&u<L1+14&&Math.abs(v)<40)FAC.splice(n,1)}
  for(let n=SPR.length-1;n>=0;n--){const f=SPR[n],px=f.x-x,py=f.y-y,u=px*ux+py*uy,v=-px*uy+py*ux;if(u>-24&&u<L1+20&&Math.abs(v)<30)SPR.splice(n,1)}
  const w=(p,q,z0,z1,s,o)=>fq(p[0],p[1],q[0],q[1],z0,z1,s,{...EL,...(o||{})});
  const A7=(q)=>loja7(...q),bk=bk7(),ps=pas7();
  const ESQ=[['EMPÓRIO ESSÊNCIA','#e8e0ee','#5a2a7a','#d8d0dc','l'],['TUDO SIMPLES','#1f7a4a','#ffffff','#c8d8d0'],['MULTIJOGADOR GAMES','#16162a','#50e0ff','#2a2a48','c'],['QUISIERA CAFÉ','#3a2418','#f0d8a8','#6a4428','r'],['ESPRESSO MATE','#6a3a1c','#fff0d0','#7a5230','r'],['ROLA PRENDA','#f0a8c0','#5a1a3a','#e8d8dc'],['LOJAS PLATINA','#c8ccd2','#22262e','#d8dce2'],['REINO DAS PORÇÕES','#7a1c1c','#ffd890','#5a3420','r'],['CINEMA','#1a1a3a','#ffd23f','#242448','c'],['ALEMÃO AIPIM','#e8b020','#3a1c0c','#7a5230','r'],['BORBOLETA','#e6f0ea','#2a6a5a','#dce4e0'],['DNF ESPORTES','#1c1c1f','#ffffff','#a8b4c4'],bk,0,['GAUCHANAS','#e6001a','#ffffff','#d8dce0','l']];
  const DIR=[['VENCEDOR GAMES','#20205a','#ffd23f','#2a2a48','c'],['BENITO','#d42a2a','#ffffff','#d0d8e0'],['DOM DIVINO','#2a1a22','#f0d0a0','#e0d4d0'],['RADIOLA','#f0c020','#1c1c1c','#e0d4bc','l'],['CACAU FESTA','#4a2414','#f0d0a0','#6a4428','l'],['LOJAS CALCE','#f2c230','#1c1c1c','#d8d4c8'],ps,0,['CAMBOA SURF','#1a8aa0','#ffffff','#c0dce4'],['ESPAÇOLUX','#6a2a9a','#ffffff','#e4dcec'],['ESPIADA','#3a3d44','#ffffff','#a8b4c4'],['PLANETA MARTE','#4a3020','#f6e2b8','#5a3a24','r'],['RENNA','#d01828','#ffffff','#e8e0dc'],['O PERFUMÁRIO','#0f5a3c','#ffffff','#dce8e0','l'],['BAGAGEM','#22405a','#ffffff','#c8d0d8']];
  const n=15,sw=L1/n;for(const[g,T]of[[-1,ESQ],[1,DIR]])for(let i=0;i<n;i++){if(!T[i])continue;const dbl=T[i]===bk||T[i]===ps,p=P(i*sw,g*W),q=P((i+(dbl?2:1))*sw,g*W),sp=dbl?T[i]:A7(T[i]);g<0?w(p,q,0,5.2,sp):w(q,p,0,5.2,sp)}
  // placas penduradas, para ler o nome de longe
  {const bl=(f)=>lsp(80,80,null,f);const b1=bl(g=>{g.fillStyle='#f5ebdc';g.fillRect(0,0,80,80);bkLogo(g,40,40,30)}),b2=bl(g=>{g.fillStyle='#ffffff';g.fillRect(0,0,80,80);g.fillStyle='#1b2f7a';g.fillRect(0,0,80,8);g.fillRect(0,72,80,8);T7(g,'Viaduto',40,34,17,'#1b2f7a','center',74);T7(g,'SUPERMERCADO',40,54,10,'#d8261c','center',74)});
   for(const u of[12*sw-.5,14*sw+.2]){const p=P(u,-W),q=P(u,-W+3);w(p,q,2.7,5.7,b1)}for(const u of[6*sw-.5,8*sw+.2]){const p=P(u,W-3),q=P(u,W);w(p,q,2.7,5.7,b2)}}
  const sof=lsp(64,16,null,(g,W2,h)=>{g.fillStyle='#f4eee0';g.fillRect(0,0,W2,h);g.fillStyle='#ffdf90';g.fillRect(0,11,W2,3);g.fillStyle='#d8d0be';g.fillRect(0,0,1,h)});
  for(let i=0;i<n;i++)for(const g of[-1,1]){const p=P(i*sw,g*W),q=P((i+1)*sw,g*W);w(p,q,5.2,6.6,sof)}
  // paredes de fora do prédio (195 m de comprimento)
  {const ext=lsp(192,80,g=>{g.fillStyle='#d4d3cf';g.fillRect(0,0,192,80);g.fillStyle='#bebdb8';for(let i=0;i<192;i+=24)g.fillRect(i,0,2,66);g.fillStyle='#8a4a30';g.fillRect(0,0,192,9);g.fillStyle='#6a6c72';g.fillRect(0,66,192,14)},g=>{g.fillStyle='#ffe9b0';g.fillRect(0,10,192,2);for(let i=14;i<192;i+=48)g.fillRect(i,30,20,8)});for(let u=0;u<L1-1;u+=L1/8)for(const g of[-1,1]){const p=P(u,g*23),q=P(u+L1/8,g*23);g<0?w(q,p,0,10,ext):w(p,q,0,10,ext)}}
  // fachada para a BR: totem branco, marquise escura e a porta por onde os karts entram
  const fw=46,logo=(g,cx,cy,k,c)=>{g.strokeStyle=c;g.lineWidth=k*.1;for(let i=0;i<6;i++){const a=i*Math.PI/3;g.beginPath();g.arc(cx+Math.cos(a)*k*.45,cy+Math.sin(a)*k*.45,k*.45,0,7);g.stroke()}g.beginPath();g.arc(cx,cy,k,0,7);g.stroke()};
  const f1=lsp(736,256,g=>{g.fillStyle='#d9d8d4';g.fillRect(0,96,736,160);g.fillStyle='#c4c3bf';for(let i=0;i<736;i+=46)g.fillRect(i,96,2,50);g.fillStyle='#4a4c52';g.fillRect(0,144,736,26);g.fillStyle='#efeeea';g.fillRect(268,0,200,170);g.fillStyle='#dddcd8';g.fillRect(268,0,8,170);
     g.fillStyle='#3a3c42';g.fillRect(180,136,376,20)},g=>{g.fillStyle='#ffe9b0';g.fillRect(0,170,736,4);g.fillRect(180,156,376,4);g.fillStyle='#fff6dc';g.fillRect(262,0,5,136);g.fillRect(469,0,5,136);logo(g,368,38,24,'#ffffff');T7(g,'SHOPPING',368,84,31,'#ffffff');T7(g,'DO VALE',368,115,31,'#ffffff');
     g.fillStyle='#ff3a4a';g.fillRect(268,132,200,3);const gl=(x0,x1)=>{for(let x=x0;x<x1;x+=30){g.fillStyle='#ffe6ac';g.fillRect(x,182,27,60);g.fillStyle=['#d8483a','#2f78c8','#e8b030','#3a9a5a'][(x/30|0)&3];g.fillRect(x+7,204,12,38)}};gl(12,140);gl(596,722)});
  {const c=f1,x0=Math.round(368-W*16),x1=Math.round(368+W*16),yt=Math.round(256-6.2*16);for(let yy=yt;yy<256;yy++)for(let xx=x0;xx<x1;xx++)c.px[yy*736+xx]=0;const p=P(-.1,-23),q=P(-.1,23);w(p,q,0,16,c)}
  // o totem é escuro no logo para ler de longe
  // fachada do São Cristóvão: painéis cor de tijolo (vista por quem olha para trás/lateral)
  const f2=lsp(736,224,g=>{g.fillStyle='#9a4a2c';g.fillRect(0,0,736,224);for(let i=0;i<736;i+=23){g.fillStyle=(i/23)&1?'#a65232':'#8e4226';g.fillRect(i,0,21,140)}g.fillStyle='#e6e4de';g.fillRect(150,116,440,20)},g=>{g.fillStyle='#ffe9b0';g.fillRect(150,136,440,4);logo(g,372,62,22,'#fff');T7(g,'SHOPPING',250,64,42,'#fff');T7(g,'DO VALE',500,64,42,'#fff')});
  {const c=f2,x0=Math.round(368-W*16),yt=224-99;for(let yy=yt;yy<224;yy++)for(let xx=x0;xx<x0+2*W*16;xx++)c.px[yy*736+xx]=0;const p=P(L1+.1,23),q=P(L1+.1,-23);w(p,q,0,14,c)}
  shopSpr();cartSpr();let r=9;const rn=()=>(r=(r*16807)%2147483647)/2147483647;
  // gente parada olhando vitrine, gente andando, clientes saindo das lojas com sacolas e carrinhos saindo do Passarela
  for(let u=3;u<L1-2;u+=2.6)for(const g of[-1,1]){if(rn()<.42)continue;const p=P(u+rn(),g*(11.4+rn()*1.4));SPR.push({x:p[0],y:p[1],z:0,img:'shp'+(rn()*8|0)+'0',w:1.32})}
  M.wk=[];const WK=(o,img,wd)=>{const p=P(o.u,o.v||0),q={x:p[0],y:p[1],z:0,img,w:wd||1.32,anim:rn()*6};SPR.push(q);M.wk.push({...o,q})};
  for(let i=0;i<64;i++){const g=i&1?1:-1;WK({k:0,u:rn()*L1,v:g*(8.7+rn()*2.6),sp:(rn()<.5?-1:1)*(.9+rn()*.8)},'shp'+(rn()*8|0))}
  for(let i=0;i<n;i++)for(const g of[-1,1])for(let j=0;j<2;j++){if(g>0&&(i===6||i===7))continue;WK({k:1,u:(i+.35+.3*rn())*sw,g,T:11+rn()*8,f:rn(),l:(rn()<.5?-1:1)*(5+rn()*10),v0:9+rn()*2},'shp'+(rn()*8|0))}
  for(let i=0;i<9;i++)WK({k:1,u:(6.25+1.5*(i/9))*sw,g:1,T:20+rn()*6,f:i/9,l:(i&1?-1:1)*(16+rn()*16),v0:8.9+rn()*1.8},'cart'+(i%4),2.1);
  SPRITES.vaso7=lsp(40,64,g=>{g.fillStyle='#e8e6e0';g.fillRect(8,44,24,20);g.fillStyle='#cfccc4';g.fillRect(26,44,6,20);g.strokeStyle='#2f8a3e';g.lineWidth=4;for(const [x,y] of [[2,20],[10,6],[20,1],[30,7],[38,20]]){g.beginPath();g.moveTo(20,46);g.quadraticCurveTo(20,20,x,y);g.stroke()}});
  for(let u=12;u<L1-6;u+=24)for(const g of[-1,1]){const p=P(u,g*8.4);SPR.push({x:p[0],y:p[1],z:0,img:'vaso7',w:1.7})}
  const bn=lsp(160,40,null,g=>{g.fillStyle='#1a1a5a';g.fillRect(0,0,160,40);g.fillStyle='#ffd23f';g.fillRect(0,0,160,3);g.fillRect(0,37,160,3);T7(g,'LIQUIDA KART  ->',80,21,17,'#ffd23f','center',150)});
  for(const u of[L1*.3,L1*.58,L1*.93]){const p=P(u,-3.8),q=P(u,3.8);w(p,q,4.5,6.4,bn)}
  for(const g of[-1,1])for(const d of[17,21]){const p=P(-9,g*d);SPR.push({x:p[0],y:p[1],z:0,img:'palm7',w:6});NLT.push({x:p[0],y:p[1],z:1,c:hex('#ffd890'),R:2.4,P:6,k:.8})}
  const p=P(-6,0);NLT.push({x:p[0],y:p[1],z:4,c:hex('#ffe6b0'),R:0,P:14,k:1.1});const q=P(L1+6,0);NLT.push({x:q[0],y:q[1],z:4,c:hex('#ffe6b0'),R:0,P:14,k:1})}
const AD7={
 kart:g=>{g.fillStyle='#120a3a';g.fillRect(0,0,144,81);for(let i=0;i<18;i++){g.fillStyle=(i&1)?'#fff':'#111';g.fillRect(i*8,0,8,6);g.fillStyle=(i&1)?'#111':'#fff';g.fillRect(i*8,75,8,6)}T7(g,'LAJEADO',72,26,24,'#ffd23f');T7(g,'BIT KART',72,53,25,'#50d8ff')},
 bolsa:g=>{g.fillStyle='#02140c';g.fillRect(0,0,144,81);g.strokeStyle='#0c4a30';for(let i=0;i<6;i++){g.beginPath();g.moveTo(0,i*14+5);g.lineTo(144,i*14+5);g.stroke()}let y=58;for(let i=0;i<20;i++){const u=[1,1,0,1,1,1,0,0,1,1,0,1,1,1,1,0,1,1,1,1][i],h=5+(i*7)%9;g.fillStyle=u?'#22e07a':'#ff4a4a';const y2=y+(u?-h*.55:h*.5);g.fillRect(4+i*7,Math.min(y,y2)-1,5,Math.abs(y2-y)+3);g.fillRect(6+i*7,Math.min(y,y2)-5,1,Math.abs(y2-y)+11);y=y2}T7(g,'KART +8,2%',50,11,14,'#22e07a')},
 cuca:g=>{g.fillStyle='#d8262a';g.fillRect(0,0,144,81);g.fillStyle='#f0b050';g.fillRect(16,46,112,26);g.fillStyle='#fff2c0';g.fillRect(16,42,112,8);g.fillStyle='#c87830';for(let i=0;i<9;i++)g.fillRect(20+i*12,56+(i%3)*4,5,4);T7(g,'CUCA DA OMA',72,22,23,'#fff')},
 chima:g=>{g.fillStyle='#0c6a34';g.fillRect(0,0,144,81);g.fillStyle='#8a5028';g.beginPath();g.arc(36,44,20,0,Math.PI);g.lineTo(20,32);g.lineTo(52,32);g.fill();g.fillStyle='#8af060';g.fillRect(20,28,32,7);g.fillStyle='#e8e8f0';g.fillRect(44,8,4,26);T7(g,'BAH,',100,28,24,'#ffd23f');T7(g,'TCHÊ!',100,54,24,'#fff')},
 noite:g=>{const r=g.createLinearGradient(0,0,144,81);r.addColorStop(0,'#ff2a8a');r.addColorStop(1,'#5a2aff');g.fillStyle=r;g.fillRect(0,0,144,81);T7(g,'LAJEADO',72,28,27,'#fff');T7(g,'BY NIGHT',72,56,24,'#ffe45a')},
 lua:g=>{g.fillStyle='#04143a';g.fillRect(0,0,144,81);g.fillStyle='#fff4c8';g.beginPath();g.arc(38,40,22,0,7);g.fill();g.fillStyle='#e0d4a4';g.beginPath();g.arc(30,34,6,0,7);g.arc(46,48,5,0,7);g.fill();T7(g,'NOITE',102,30,21,'#9ae0ff');T7(g,'DE LUA',102,54,21,'#fff')},
 seta:g=>{g.fillStyle='#141414';g.fillRect(0,0,144,81);g.fillStyle='#ffd23f';for(let i=0;i<4;i++){g.beginPath();const x=8+i*34;g.moveTo(x,10);g.lineTo(x+14,10);g.lineTo(x+32,40);g.lineTo(x+14,71);g.lineTo(x,71);g.lineTo(x+18,40);g.fill()}}};
const FXH7=(s,g)=>FX7.some(q=>q.sd===g&&s>q.s0-3&&s<q.s1+3);let GAR7_=null;const GAR7=()=>GAR7_||(GAR7_=lsp(200,40,g=>{g.strokeStyle='#303440';g.lineWidth=1;g.beginPath();g.moveTo(0,2);g.quadraticCurveTo(100,44,200,2);g.stroke()},g=>{for(let i=0;i<=16;i++){const t=i/16,y=2+42*2*t*(1-t);g.fillStyle=i&1?'#ffd860':'#ffb050';g.beginPath();g.arc(t*200,y+2,3.2,0,7);g.fill()}}));
// gente andando pelas calçadas do centro à noite: 10 tipos, dois quadros de passo
let NWK=[];
function noiSpr(){const sh=['#e24a6a','#22262e','#f0f0f0','#2a7a8a','#f0b030','#7a48c0','#c83a2e','#3a6ad0','#e8d8c0','#30a060'],sk=['#e8b48a','#c68a5a','#8a5a3a','#f0c8a0'],hr=['#2a1a10','#a8682a','#141414','#5a3018','#d0a040'];
  for(let k=0;k<10;k++)for(let f=0;f<2;f++){const c=cnv(24,40),g=c.getContext('2d'),R=(q,x,y,w,h)=>{g.fillStyle=q;g.fillRect(x,y,w,h)},W=k&1,s=sk[k&3];
    R(hr[k%5],8,0,8,4);if(W){R(hr[k%5],7,1,2,11);R(hr[k%5],15,1,2,11)}R(s,9,3,6,6);R(sh[k],7,10,10,13);R(sh[k],f?4:5,11,3,7);R(sh[k],17,11,3,7);R(s,f?3:5,18,3,3);R(s,f?18:17,18,3,3);
    if(W&&k%3===0){R(sh[(k+4)%10],6,21,12,8);R(s,8,29,3,6);R(s,13,29,3,6)}else{const l=['#2a3a6a','#33343a','#5a4a3a','#1d1d22'][k&3];if(f){R(l,7,23,4,15);R(l,13,23,4,12)}else{R(l,7,23,4,12);R(l,13,23,4,15)}}
    R('#141414',7,f?37:34,5,3);R('#f4f4f4',13,f?34:37,5,3);if(k%4===2)R('#bfe8ff',18,15,3,4);if(k%4===1)R('#7a4a2c',3,20,5,6);SPRITES['noi'+k+f]=thresh(toSpr(c))}}
function walk7(){NWK=[];let r=77;const rn=()=>(r=(r*16807)%2147483647)/2147483647,Z=[[30,760,3.4],[1350,2100,8],[2480,2720,7],[3420,3780,5],[3780,4600,2.6],[4600,5380,5.5]];
  for(const[a,b,st]of Z)for(let s=a;s<b;s+=st)for(const g of[-1,1]){if(rn()<.18)continue;const i=idxOf(s),W=g>0?WRA[i]:WLA[i],lo=HWA[i]+.75,hi=W-.35;if(hi-lo<.25)continue;const sp=(rn()<.5?-1:1)*(.8+rn()*.9),t=rn(),k=rn()*10|0,ln=14+rn()*22,ph=rn()*90,n=rn()<.4?2:1;
    for(let j=0;j<n;j++){const q={x:0,y:0,z:0,img:'noi'+((k+j*3)%10),w:.98,anim:rn()*6};SPR.push(q);NWK.push({q,s:s+j*.25,g,t:clamp(t+j*.35,0,1),sp,ln,ph})}}
  stepNWK(true)}
// vai e volta num pedaço da calçada; só move quem está perto da câmera
function stepNWK(all){for(const w of NWK){const q=w.q;if(!all&&Math.abs(q.x-cam.x)+Math.abs(q.y-cam.y)>260)continue;const m=((time*Math.abs(w.sp)+w.ph)%(2*w.ln)+2*w.ln)%(2*w.ln),s=clamp(w.s+(m<w.ln?m:2*w.ln-m)-w.ln/2,2,L-4),i=idxOf(s),W=w.g>0?WRA[i]:WLA[i],lo=HWA[i]+.75,p=ptAt(s,w.g*(lo+Math.max(0,W-.35-lo)*w.t));
  if(W-.35<lo||onTrack(p[0],p[1],.4)){q.z=-60}else q.z=0;q.x=p[0];q.y=p[1];q.s=s;q.el=undefined}}
function night7(){const K7=D.fin-8270;for(const k in AD7)SPRITES['ad_'+k]=lsp(144,81,null,g=>{AD7[k](g);g.fillStyle='rgba(0,0,20,.16)';for(let y=0;y<81;y+=3)g.fillRect(0,y,144,1);for(let x=0;x<144;x+=3)g.fillRect(x,0,1,81)});const A=k=>SPRITES['ad_'+k];
  noiSpr();
  SPRITES.lamp7=lsp(24,128,g=>{g.fillStyle='#565c68';g.fillRect(11,6,3,122);g.fillRect(8,120,9,8);g.fillRect(3,6,18,3)},g=>{g.fillStyle='#fff6d8';g.fillRect(1,8,8,3);g.fillRect(15,8,8,3)});
  SPRITES.palm7=toSpr((()=>{const c=cnv(64,72),g=c.getContext('2d');g.fillStyle='#7a6248';for(let y=26;y<72;y+=3){g.fillRect(29,y,7,2)}g.strokeStyle='#3f8a44';g.lineWidth=4;for(const [x,y] of [[2,30],[6,14],[20,3],[34,1],[50,6],[61,18],[62,34],[12,40],[52,42]]){g.beginPath();g.moveTo(32,26);g.quadraticCurveTo((32+x)/2,Math.min(8,y),x,y);g.stroke()}return c})());
  SPRITES.pst7=lsp(2,8,g=>{g.fillStyle='#3a404c';g.fillRect(0,0,2,8)});
  // rua toda: postes com luz
  for(let s=10,n=0;s<L-20;s+=15,n++){const i=idxOf(s),g=n&1?1:-1,W=g>0?WRA[i]:WLA[i];if(s>D.mall[0]-10&&s<D.mall[1]+14)continue;const d=g*Math.max(HWA[i]+.9,W-.7);const p=ptAt(s,d);if(TGRID&&onTrack(p[0],p[1],.4))continue;inX(s,d,'lamp7',1.5);LT(s,d,7.6,s>800&&s<1240||s>8100+K7?'#ffc070':'#ffe2a8',1.7,9.5,.95)}
  const ks=['noite','bolsa','cuca','kart','chima','lua'];
  // painéis de LED pequenos na calçada, nos trechos entre os pontos principais
  {const tot=(k)=>{const a=SPRITES['ad_'+k];return a};const z=[[560,790,64],[1260,2260,86],[3010,3690,80],[4640,5700,78],[6090+K7,6340+K7,80],[6440+K7,8100+K7,84]];let n=0;
   for(const[a,b,st]of z)for(let s=a;s<b;s+=st,n++){const g=n&1?1:-1,i=idxOf(s),W=g>0?WRA[i]:WLA[i],d=g>0?W-.9:-W+.9-3.6,p=ptAt(s,g*(W+1)),p2=ptAt(s,g*(W-.5));if(TGRID&&(onTrack(p[0],p[1],.4)||onTrack(p2[0],p2[1],.4)))continue;const k=ks[(n*5+2)%6];
    qF(s,d,3.6,3.4,5.5,tot(k));qF(s+.05,g>0?W-.35:-W+.1,.25,0,3.4,SPRITES.pst7);LT(s-1,g*(W-.4),4.4,k==='bolsa'||k==='chima'?'#40e080':k==='cuca'?'#ff5040':k==='noite'?'#ff50c0':'#60a0ff',.6,6,.55)}}
  // mata da beira do rio e palmeiras da avenida, como nas fotos
  for(let s=2420;s<2600;s+=6){const h=(s*7|0)%9;inX(s,-13-h,'tree',4.8+h*.3)}
  for(let s=4606;s<5200;s+=19){const i=idxOf(s),d=-Math.min(WLA[i]-.3,HWA[i]+1.5),p=ptAt(s,d);if(!onTrack(p[0],p[1],.6))inX(s,d,'palm7',5)}
  // carrinhos de lanche acesos, com fila
  SPRITES.xis7=lsp(72,64,g=>{g.fillStyle='#d8261c';g.fillRect(6,30,60,24);g.fillStyle='#f4f4f4';g.fillRect(6,40,60,3);g.fillStyle='#20242c';g.beginPath();g.arc(18,57,6,0,7);g.arc(54,57,6,0,7);g.fill();g.fillStyle='#8a929e';g.fillRect(9,14,2,18);g.fillRect(61,14,2,18);for(let i=0;i<8;i++){g.fillStyle=i&1?'#ffffff':'#e8b020';g.fillRect(4+i*8,8,8,9)}g.fillStyle='#e8b48a';g.fillRect(33,20,7,7);g.fillStyle='#ffffff';g.fillRect(31,15,11,5);g.fillRect(31,27,11,4)},g=>{g.fillStyle='#ffe9a0';g.fillRect(11,17,50,3);g.fillStyle='#ffd23f';g.fillRect(10,44,52,9);T7(g,'LANCHES',36,49,9,'#5a1010','center',48)});
  for(const[s,g]of[[150,1],[330,-1],[585,1],[1010,-1],[1470,1],[2640,-1],[3676,1],[3830,-1],[3990,1],[4130,-1],[4300,1],[4470,-1],[4760,-1],[5060,-1],[6240+K7,1]]){const i=idxOf(s),W=g>0?WRA[i]:WLA[i],d=g*Math.max(HWA[i]+1.5,W-1.1),p=ptAt(s,d);if(onTrack(p[0],p[1],1))continue;inX(s,d,'xis7',3);LT(s,d,2,'#ffd890',2.6,6,.9);for(let k=1;k<5;k++)inX(s-1-k*.9,d-g*(.2+k%2*.35),'noi'+((s+k*3)%10)+'0',1)}
  walk7();
  // vila do Parque Histórico, depois da chegada
  for(let s=D.fin+22;s<L-16;s+=17){const i=idxOf(s);qF(s,-WLA[i],WLA[i]+WRA[i],4.4,6,GAR7())}
  for(let s=D.fin+18,n=0;s<L-6;s+=6,n++)for(const g of[-1,1]){const p=ptAt(s,g*(13+(n*7+(g>0?3:0))%9));if(onTrack(p[0],p[1],3.5)||FXH7(s,g))continue;SPR.push({x:p[0],y:p[1],z:0,img:'tree',w:4.4+(n*5%7)*.4})}
  // ---- Triângulo da Faleiro
  const J0=4395,dum=0;let q=0;
  for(let s=J0;s<4568;s+=17)for(const g of[-1,1]){const i=idxOf(s),W=g>0?WRA[i]:WLA[i];const k=ks[(q*5+(g>0?2:0))%6];q++;
    qP(s,s+13,g*(W-.25),5,12.3,A(k));if((q>>1)&1)qF(s+13,g>0?W-.2:-W-15.8,16,13,22,A(ks[(q*3+1)%6]));
    LT(s+6,g*(W-1),7,k==='bolsa'||k==='chima'?'#40e080':k==='cuca'?'#ff5040':k==='noite'?'#ff50c0':'#60a0ff',0,11,.5)}
  const bl=(t,c)=>lsp(24,112,null,g=>{g.fillStyle=c;g.fillRect(0,0,24,112);g.strokeStyle='#fff';g.lineWidth=2;g.strokeRect(1.5,1.5,21,109);[...t].forEach((x,i)=>T7(g,x,12,14+i*(96/t.length)+2,17,'#fff'))});
  const B1=bl('HOTEL','#d81a5a'),B2=bl('CAFÉ','#1a6ad8'),B3=bl('MODA','#8a2ad8'),B4=bl('XIS','#e06a10');
  [B1,B2,B3,B4,B1,B2,B3].forEach((b,n)=>{const s=4386+n*25,g=n&1?1:-1,i=idxOf(s),W=g>0?WRA[i]:WLA[i];qF(s,g>0?W-2.3:-W+.3,2,4.6,13.6,b)});
  const tick=lsp(420,28,null,g=>{g.fillStyle='#0a0a0c';g.fillRect(0,0,420,28);T7(g,'VALEIRO +5,1%   CUCA +2,4%   ERVA-MATE +3,3%   BIT KART +8,2%',210,15,14,'#ffb020','center',408)});
  const arc=lsp(420,48,null,g=>{g.fillStyle='#10062a';g.fillRect(0,0,420,48);g.strokeStyle='#ff3aa0';g.lineWidth=3;g.strokeRect(3,3,414,42);T7(g,'TRIÂNGULO DA VALEIRO',210,25,30,'#fff','center',396)});
  {const i=idxOf(4528),a=-WLA[i],w=WLA[i]+WRA[i];qF(4528,a,w,7.4,9.3,arc);qF(4528,a,w,6.2,7.35,tick);const pl=lsp(6,60,g=>{g.fillStyle='#30343c';g.fillRect(0,0,6,60)});qF(4528,a,.4,0,7.4,pl);qF(4528,a+w-.4,.4,0,7.4,pl)}
  // torre de telas na ponta do triângulo
  {const p=ptAt(4530,0),i=idxOf(4530),tx=TNX[i],ty=TNY[i],C=[p[0]+tx*78,p[1]+ty*78],v=(d,z0,z1,s,k)=>{const a=[C[0]-ty*d[0]+tx*(k||0),C[1]+tx*d[0]+ty*(k||0)],b=[C[0]-ty*d[1]+tx*(k||0),C[1]+tx*d[1]+ty*(k||0)];fq(a[0],a[1],b[0],b[1],z0,z1,s)};
    const fal=lsp(300,60,null,g=>{g.fillStyle='#d8121c';g.fillRect(0,0,300,60);g.fillStyle='#ffd21a';g.beginPath();g.arc(34,30,20,0,7);g.fill();g.fillStyle='#d8121c';g.beginPath();g.moveTo(24,18);g.lineTo(44,18);g.lineTo(34,42);g.fill();T7(g,'valeiro',178,28,46,'#fff')});
    const tw=lsp(200,300,g=>{g.fillStyle='#2a2e3a';g.fillRect(0,0,200,300)},g=>{for(let y=8;y<300;y+=12)for(let x=6;x<196;x+=13){const h=(x*7+y*13)%11;if(h<6){g.fillStyle=h<3?'#ffe09a':'#9ad0ff';g.fillRect(x,y,8,6)}}});
    v([-15,15],0,40,tw,1);v([-14,14],8,13.4,fal);v([-13,-.6],14.5,22.5,A('bolsa'));v([.6,13],14.5,22.5,A('noite'));v([-13,13],23.5,38,A('kart'));v([-15,15],6,7.6,tick);
    const can=lsp(300,60,g=>{g.fillStyle='#8a8e96';g.fillRect(30,18,8,42);g.fillRect(262,18,8,42)},g=>{g.fillStyle='#d8121c';g.fillRect(0,0,300,14);g.fillStyle='#fff8e0';g.fillRect(0,14,300,4)});v([-15,15],0,5.6,can,-3)}
  LT(4560,-12,6,'#ff5060',0,20,.6);LT(4545,0,6,'#ff70c0',0,14,.5);
  // cordão de luzes na Júlio
  const gar=lsp(200,40,g=>{g.strokeStyle='#303440';g.lineWidth=1;g.beginPath();g.moveTo(0,2);g.quadraticCurveTo(100,44,200,2);g.stroke()},g=>{for(let i=0;i<=16;i++){const t=i/16,y=2+42*2*t*(1-t);g.fillStyle=['#ffd860','#ff6a8a','#6ad8ff','#8af080'][i&3];g.beginPath();g.arc(t*200,y+2,3.6,0,7);g.fill()}});
  for(const r of[[3930,4380],[60,470]])for(let s=r[0];s<r[1];s+=34){const i=idxOf(s),w=WLA[i]+WRA[i];qF(s,-WLA[i],w,6.4,8.8,gar)}
  // ---- Parque dos Dick
  SPRITES.dome7=lsp(256,128,g=>{for(let i=9;i>=0;i--){const r=124*(1-i*.07);g.fillStyle=i&1?'#d8d4e8':'#f2f0fa';g.beginPath();g.ellipse(128,124,r,r*.94,0,Math.PI,0);g.fill()}g.fillStyle='#4a2a7a';g.beginPath();g.ellipse(128,124,46,42,0,Math.PI,0);g.fill();g.fillStyle='#6a6e78';g.fillRect(0,118,256,10)},
    g=>{g.lineWidth=2.4;['#ff5ab0','#ffb040','#ffe860','#5ae0a0','#50b8ff','#a070ff'].forEach((c,i)=>{const r=123*(1-i*.098);g.strokeStyle=c;g.beginPath();g.ellipse(128,124,r,r*.94,0,Math.PI,0);g.stroke()});g.fillStyle='#fff';for(let i=0;i<5;i++)g.fillRect(96+i*15,84,5,4);g.fillStyle='#ffe0a0';g.fillRect(84,114,88,4);
      for(let i=0;i<4;i++){g.fillStyle=['#ff4a5a','#ffd23f','#50e0ff','#fff'][i];g.fillRect(104+i*14,98,6,14);g.fillStyle='#f0c8a0';g.fillRect(105+i*14,93,4,5)}});
  inX(972,20,'dome7',27);LT(966,16,4,'#ff70c0',0,15,1);LT(955,14,4,'#70b0ff',0,11,.9);
  SPRITES.flood7=lsp(40,160,g=>{g.fillStyle='#4a505c';g.fillRect(18,10,4,150)},g=>{g.fillStyle='#f4fbff';for(let i=0;i<4;i++){g.fillRect(2+i*9.5,2,7.5,6);g.fillRect(2+i*9.5,10,7.5,6)}});
  for(const [s,d] of[[925,-15],[990,-18],[1015,20],[1100,-22],[1130,18],[1165,20]]){inX(s,d,'flood7',3.4);LT(s,d,13,'#e0f0ff',3.4,17,.9)}
  SPRITES.play7=lsp(120,80,g=>{g.fillStyle='#8a5a2c';for(const x of[14,44,74,104])g.fillRect(x,30,4,50);g.fillStyle='#c08040';g.fillRect(12,48,38,5);g.fillRect(72,48,38,5);g.fillRect(48,50,26,3);g.fillStyle='#2f78d8';g.beginPath();g.moveTo(108,50);g.lineTo(120,80);g.lineTo(113,80);g.lineTo(102,50);g.fill()},g=>{g.fillStyle='#ff4030';g.beginPath();g.moveTo(8,32);g.lineTo(31,4);g.lineTo(54,32);g.fill();g.fillStyle='#ffd030';g.beginPath();g.moveTo(68,32);g.lineTo(91,4);g.lineTo(114,32);g.fill()});
  inX(908,16,'play7',9);LT(906,15,4,'#ffc060',0,10,1);
  for(let s=880;s<1230;s+=7)for(const g of[-1,1]){const h=(s*13+(g>0?7:0))%17;if(h<7)inX(s,g*(12+h*2.4),'tree',5+h*.35)}
  for(let s=880;s<1200;s+=22){const i=idxOf(s),w=WLA[i]+WRA[i];qF(s,-WLA[i],w,5.6,7.6,gar)}
  for(let s=885;s<1220;s+=3.1)for(const g of[-1,1]){const h=(s*31+(g>0?11:0))%23|0;if(h<13){const d=g*(9.5+h*.8);inX(s,d,(h&1?'stu':'fan')+(h%8),.95,0,{anim:h})}}
  // ---- Parque Ney Santos Arruda
  SPRITES.wheel7=lsp(200,220,g=>{g.fillStyle='#5a6070';g.beginPath();g.moveTo(100,100);g.lineTo(58,220);g.lineTo(66,220);g.lineTo(102,112);g.lineTo(134,220);g.lineTo(142,220);g.fill()},g=>{for(const [r,c] of[[96,'#ff4ab0'],[86,'#50c8ff'],[40,'#ffe060']]){g.strokeStyle=c;g.lineWidth=3;g.beginPath();g.arc(100,100,r,0,7);g.stroke()}for(let i=0;i<12;i++){const a=i*Math.PI/6;g.strokeStyle=i&1?'#a060ff':'#ffd040';g.lineWidth=2;g.beginPath();g.moveTo(100,100);g.lineTo(100+Math.cos(a)*92,100+Math.sin(a)*92);g.stroke();g.fillStyle=['#ff5040','#ffe040','#40e080','#40a0ff'][i&3];g.fillRect(94+Math.cos(a)*92,96+Math.sin(a)*92,12,11)}});
  for(let f=0;f<2;f++)SPRITES['jet7'+f]=lsp(180,90,g=>{g.fillStyle='#c8c4d0';g.beginPath();g.ellipse(90,78,88,11,0,0,7);g.fill()},g=>{g.fillStyle='#6a4af0';g.beginPath();g.ellipse(90,76,80,8,0,0,7);g.fill();for(let i=0;i<9;i++){const x=18+i*18,h=(i===4?70:34+((i*7+f*5)%4)*7);g.strokeStyle=['#e0a0ff','#a0c0ff','#ff90e0'][i%3];g.lineWidth=i===4?6:4;g.beginPath();g.moveTo(x,76);g.lineTo(x,76-h);g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(x,76-h,3.6+f,0,7);g.fill();g.fillStyle='#d0c0ff';g.fillRect(x-6-f,76-h+8,2,8);g.fillRect(x+5+f,76-h+8,2,8)}});
  SPRITES.sail7=lsp(160,80,g=>{g.fillStyle='#6a6e78';g.fillRect(8,14,3,66);g.fillRect(78,4,3,76);g.fillRect(150,20,3,60)},g=>{g.fillStyle='#fff6e4';g.beginPath();g.moveTo(6,14);g.quadraticCurveTo(46,30,82,4);g.quadraticCurveTo(70,34,46,44);g.fill();g.fillStyle='#e8dcff';g.beginPath();g.moveTo(78,6);g.quadraticCurveTo(114,30,156,20);g.quadraticCurveTo(130,40,108,48);g.fill()});
  SPRITES.boat7=lsp(130,90,g=>{g.fillStyle='#a86a30';g.beginPath();g.moveTo(4,54);g.lineTo(126,54);g.lineTo(108,84);g.lineTo(24,84);g.fill();g.fillStyle='#3a8a7a';g.fillRect(12,64,106,6);g.fillStyle='#8a5424';g.fillRect(62,6,5,50);g.fillRect(28,38,4,18);g.fillRect(98,38,4,18);g.fillRect(28,38,74,3)},g=>{g.strokeStyle='#ffe080';g.lineWidth=2;g.setLineDash([3,4]);g.beginPath();g.moveTo(64,8);g.lineTo(8,54);g.moveTo(64,8);g.lineTo(122,54);g.stroke()});
  SPRITES.nat7=lsp(90,140,null,g=>{for(let i=0;i<7;i++){g.fillStyle=i&1?'#1aa04a':'#22c05a';g.beginPath();g.moveTo(45,12+i*14);g.lineTo(45-10-i*5.4,34+i*15);g.lineTo(45+10+i*5.4,34+i*15);g.fill()}for(let i=0;i<46;i++){const y=26+(i*37%106),w=(y-10)*.33;g.fillStyle=['#ffe060','#ff5a50','#60d0ff','#fff'][i&3];g.fillRect(45+((i*53)%100/50-1)*w,y,3.4,3.4)}g.fillStyle='#ffe860';g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i&1?5:12;g.lineTo(45+Math.cos(a)*r,12+Math.sin(a)*r)}g.fill()});
  inX(2838,-19,'jet7',15,0,{anim:0});LT(2836,-17,2,'#a060ff',0,15,1.2);LT(2836,-19,5,'#b070ff',9,0,.5);
  inX(2890,-48,'wheel7',26);inX(2862,-29,'nat7',9);inX(2806,-17,'sail7',12);inX(2786,-15,'boat7',8);LT(2790,-13,4,'#ffc870',0,10,1);LT(2806,-15,4,'#e8dcff',0,10,1);
  for(let s=2720;s<2880;s+=2.2){const h=(s*37|0)%19;inX(s,-(10+h*.75),(h&1?'stu':'fan')+(h%8),.95,0,{anim:h})}
  for(let s=2300;s<2900;s+=9){const h=(s*13|0)%11;if(h<5)inX(s,14+h,'tree',4.6+h*.3)}
  // ---- Prefeitura
  for(let s=3702;s<3752;s+=8)LT(s,-10.6,1,['#ffd890','#ffe8c0','#a0c8ff'][(s/8|0)%3],1.4,9,1.15);
  const ban=lsp(200,30,null,g=>{g.fillStyle='#103a8a';g.fillRect(0,0,200,30);T7(g,'PREFEITURA DE LAJEADO',100,16,14,'#fff','center',190)});
  // ---- torre da Lyall
  {const fl=37,tex=(side)=>lsp(176,928,g=>{for(let f=0;f<fl;f++){const y=f*25;const a=(f>>2)&1;g.fillStyle='#e8e8ea';g.fillRect(0,y,176,25);g.fillStyle='#6a6c74';g.fillRect(a?0:44,y,44,25);g.fillStyle='#34363e';g.fillRect(88,y,66,25);g.fillStyle='#8a6a4c';g.fillRect(114,y,12,25);g.fillStyle='#b8bac0';g.fillRect(86,y+21,70,4)}},
      g=>{for(let f=0;f<fl;f++){const y=f*25;for(const [x,w] of[[8,9],[26,9],[52,9],[70,9],[92,18],[130,20]]){const h=(x*31+f*17+side*7)%13;if(h<8){g.fillStyle=h<4?'#ffe0a0':h<6?'#fff4d8':'#a8d4ff';g.fillRect(x,y+6,w,11)}}if(f%4===0){g.fillStyle='#38c8ff';g.fillRect(0,y,176,2)}}
        g.fillStyle='#38d0ff';g.fillRect(0,0,4,928);g.fillRect(172,0,4,928);g.fillStyle='#ffffff';g.fillRect(84,0,3,928);g.fillStyle='#0a1a4a';g.fillRect(0,0,176,44);g.fillStyle='#38d0ff';g.fillRect(0,0,176,4);g.fillRect(0,42,176,4);T7(g,'LIAL',88,24,38,'#fff')});
    const T1=tex(0),T2=tex(1),S1=6374+K7,D0=11.5,w=21;const f0=FAC.length;qF(S1,D0,w,13,129,T1);qP(S1,S1+w,D0,13,129,T2);qF(S1+w,D0,w,13,129,T2);for(const f of FAC.splice(f0)){f.far=1;f.el=elv(S1);FARF.push(f)}
    const pod=lsp(360,140,g=>{g.fillStyle='#50525a';g.fillRect(0,0,360,140);g.fillStyle='#464850';for(let i=0;i<360;i+=40)g.fillRect(i,0,2,140)},g=>{g.fillStyle='#38d0ff';g.fillRect(0,0,360,4);g.fillStyle='#ffe2a0';for(let i=6;i<360;i+=30)g.fillRect(i,108,24,30);T7(g,'SÃO CRISTÓVÃO',180,52,30,'#fff')});
    qF(S1-4,9.6,36,0,13.4,pod);qP(S1-4,S1+34,9.6,0,13.4,pod);
    const ant=lsp(40,170,g=>{g.strokeStyle='#d8dae0';g.lineWidth=2;g.beginPath();g.moveTo(12,170);g.lineTo(19,6);g.moveTo(28,170);g.lineTo(21,6);for(let y=160;y>20;y-=14){const k=(y-6)/164*8;g.moveTo(20-k,y);g.lineTo(20+k,y-14)}g.stroke()},g=>{g.fillStyle='#ff2030';g.beginPath();g.arc(20,7,6,0,7);g.fill();g.beginPath();g.arc(20,90,4,0,7);g.fill()});
    qF(S1+4,D0+8,5,129,150,ant);LT(S1+4,D0+10.5,149,'#ff2030',7,0,1.2);
    const beam=(dir)=>lsp(160,200,null,g=>{for(let y=0;y<200;y+=2)for(let x=0;x<160;x+=2){const t=1-y/200,c=80+dir*t*62,w2=4+t*13,q=Math.abs(x-c)/w2;if(q<1&&((x>>1)+(y>>1)&1)===0&&((x*7+y*3)%16)/16<(1-q)*(1-t*.75)){g.fillStyle='#bfe8ff';g.fillRect(x,y,2,2)}}});
    qF(S1+w+2,D0-46,72,30,130,beam(-1));qF(S1+w+2,D0-5,72,30,130,beam(1));
    LT(S1-6,10,3,'#50d0ff',0,16,1.2);LT(S1+12,9,3,'#50d0ff',0,14,1);for(const z of[40,70,100])LT(S1-1,D0+10,z,'#80d8ff',26,0,.35)}
  // ---- portal do Parque Histórico
  {const G=lsp(720,320,g=>{const tile=(x0,x1,y0,y1,ax)=>{g.fillStyle='#b8552c';g.beginPath();g.moveTo(x0,y1);g.lineTo(ax,y0);g.lineTo(x1,y1);g.fill();g.fillStyle='#8e3c1e';g.beginPath();g.moveTo(ax,y0);g.lineTo(x1,y1);g.lineTo((ax+x1)/2,y1);g.fill()};
      const wall=(x,y,w,h,n,m)=>{g.fillStyle='#fbf6ea';g.fillRect(x,y,w,h);g.fillStyle='#7c1f22';for(let i=0;i<=n;i++)g.fillRect(x+i*(w-6)/n,y,6,h);for(let j=0;j<=m;j++)g.fillRect(x,y+j*(h-6)/m,w,6);g.strokeStyle='#7c1f22';g.lineWidth=5;for(let j=0;j<m;j++){const yy=y+j*(h-6)/m,hh=(h-6)/m,ww=(w-6)/n;g.beginPath();g.moveTo(x+3,yy+hh);g.lineTo(x+3+ww,yy);g.moveTo(x+w-3-ww,yy);g.lineTo(x+w-3,yy+hh);g.stroke()}};
      wall(0,214,170,106,4,2);wall(550,214,170,106,4,2);g.fillStyle='#b8552c';g.beginPath();g.moveTo(-10,216);g.lineTo(40,160);g.lineTo(170,160);g.lineTo(170,216);g.fill();g.beginPath();g.moveTo(730,216);g.lineTo(680,160);g.lineTo(550,160);g.lineTo(550,216);g.fill();
      wall(230,96,260,96,6,2);tile(214,506,8,98,360);wall(130,110,112,210,3,4);wall(478,110,112,210,3,4);tile(114,258,0,112,186);tile(462,606,0,112,534)},
     g=>{const win=(x,y)=>{g.fillStyle='#ffd880';g.fillRect(x,y,20,24);g.fillStyle='#7c1f22';g.fillRect(x+9,y,2,24);g.fillRect(x,y+11,20,2)};for(const y of[128,180,234,284])for(const x of[176,524])win(x,y);for(const x of[262,308,392,438])win(x,112);for(const x of[24,74,120,580,630,680])win(x,236);
      g.fillStyle='#2a1408';g.fillRect(242,158,236,34);T7(g,'PARQUE HISTÓRICO MUNICIPAL',360,176,17,'#ffe08a','center',226);g.fillStyle='#ffe9a0';for(let i=0;i<34;i++){g.fillRect(114+i*4.35,108,2.4,2.4);g.fillRect(462+i*4.35,108,2.4,2.4);g.fillRect(214+i*8.8,95,2.8,2.8)}});
   for(let y=194;y<320;y++)for(let x=242;x<478;x++)G.px[y*720+x]=0;
   qF(D.fin+6,-21,42,0,18.6,G);for(const d of[-17,-9,9,17])LT(D.fin+3,d,1,'#ffb860',2,11,1.3);
   const fire=(c,c2)=>lsp(140,140,null,g=>{for(let i=0;i<20;i++){const a=i*Math.PI/10;for(let r=14;r<66;r+=9){g.fillStyle=r>48?c2:c;const k=r>48?5:3;g.fillRect(70+Math.cos(a)*r,70+Math.sin(a)*r+r*r*.003,k,k)}}});
   SPRITES.fw0=fire('#ffd050','#ff5040');SPRITES.fw1=fire('#80e0ff','#ffffff');SPRITES.fw2=fire('#ff80d0','#b060ff');inX(D.fin+40,-30,'fw0',20,20);inX(D.fin+40,-3,'fw1',17,27);inX(D.fin+40,24,'fw2',21,19)}
  for(const Q of[FARF,FAC])for(const f of Q)if(f.zt===160)f.zt=62;
  mall7()}
//N7>
let LEDR=null,ledOrd=[];
function limpa(y){if(window.R3D&&R3D.on){ctx.clearRect(-OX,0,WL,448);return}ctx.imageSmoothingEnabled=false;if(y)ctx.drawImage(buf,-OX,-2+y,WL,452);else ctx.drawImage(buf,-OX,0,WL,448)}
function render(){if(window.R3D&&R3D.on){clima3D();R3D.quadro();return}render2D()}
function clima3D(){dvLiga(PL?PL.alt|0:0);try{climaC()}finally{dvLiga(0)}}
function climaC(){
  if(CIR&&CIR.luar)luarPasso();else if(CIR&&CIR.night){DUSK=1;NW=.62}else{DUSK=CIR&&CIR.dusk?((state==='race'||state==='done'||state==='result')&&PL?clamp((CIR.d0||0)+PL.prog/(LF*LAPS)*(CIR.d1||1),0,1):(state==='count'?0:.15)):-1;NW=DUSK<0?0:clamp((DUSK-.42)/.4,0,1)}
  const now=performance.now(),dt=Math.min(.1,(now-lastR)/1000||0);lastR=now;const cp=proj(cam.x,cam.y,PL&&state!=='title'?PL.idx:-1),cs=cp.s;camE=elv(cs);const tg=SLP[cp.i]*.6;camP+=(tg-camP)*Math.min(1,dt*3);const lt=HV?2.2*smst(1,7,HMP?hmp(cs):camE):0;camL+=(lt-camL)*Math.min(1,dt*2.5);CAMH=3+camL;Y0=H0+F*camP-camL*F/CAMD+(CIR.night&&state!=='title'?tilt7(cs)*RS:0);
  if(CIR.night)stepNWK();
  WIN=!!(CIR&&CIR.winter);if(WIN||(CIR&&CIR.wx)){const tk=TMPO?TMPO.chuva:PL&&state!=='title'?wetAt(PL.s):0;rainK+=(tk-rainK)*.08;if(rainK<.01)rainK=0}else rainK=0}
function render2D(){const tp=PERF?performance.now():0;LEDR=null;
  const ca=Math.cos(cam.a),sa=Math.sin(cam.a);
  if(CIR&&CIR.luar)luarPasso();else if(CIR&&CIR.night){DUSK=1;NW=.62}else{DUSK=CIR&&CIR.dusk?((state==='race'||state==='done'||state==='result')&&PL?clamp((CIR.d0||0)+PL.prog/(LF*LAPS)*(CIR.d1||1),0,1):(state==='count'?0:.15)):-1;NW=DUSK<0?0:clamp((DUSK-.42)/.4,0,1)}
  // relevo: altura da câmera e do chão à frente (lomba da Bento, descida da Benjamin)
  {const now=performance.now(),dt=Math.min(.1,(now-lastR)/1000||0);lastR=now;const cp=proj(cam.x,cam.y,PL&&state!=='title'?PL.idx:-1);
    var cs=cp.s,cp0=cp.i;camE=elv(cs);const tg=SLP[cp.i]*.6;camP+=(tg-camP)*Math.min(1,dt*3);const lt=HV?2.2*smst(1,7,HMP?hmp(cs):camE):0;camL+=(lt-camL)*Math.min(1,dt*2.5);CAMH=3+camL;Y0=H0+F*camP-camL*F/CAMD+(CIR.night&&state!=='title'?tilt7(cs)*RS:0)}
  const fr=(FOG&255),fg=(FOG>>8&255),fb=(FOG>>16&255);
  // chão (Mode 7 com relevo): anda do perto para o longe e pinta as faixas da tela que ainda faltam
  const twoP=!!(HV&&HV[cp0]);
  const gpass=mode=>{let ymin=VH;
  for(let d=1;d<720&&ymin>0;d=d*1.01+.03){const e=mode===1?belv(cs+d):elv(cs+d);const y=Y0+F*(CAMH-(e-camE))/d;if(y>=ymin)continue;const ya=Math.max(0,Math.ceil(y));
    if(mode===2&&(HMP?hmp(cs+d):e)<=.03){ymin=ya;continue}
    let xa=0,xb=VW;
    if(mode===2){let s1=cs+d,p=ptAt(s1,0);s1+=d-((p[0]-cam.x)*ca+(p[1]-cam.y)*sa);p=ptAt(s1,0);const ii=idxOf(s1),sv=-(p[0]-cam.x)*sa+(p[1]-cam.y)*ca,cr=Math.max(.3,TNX[ii]*ca+TNY[ii]*sa);
      xa=Math.max(0,Math.floor(CX+(sv-DKL[ii]/cr)*F/d));xb=Math.min(VW,Math.ceil(CX+(sv+DKR[ii]/cr)*F/d));if(xb<=xa){ymin=ya;continue}}
    const w=clamp((d-FGA)/FGB,0,.9)*255|0,iw=256-w;// o chão também tapa o que fica atrás de uma lomba (antes prédios e pessoas do outro lado do morro apareciam soltos sobre a pista); folga larga para não cortar o que está ao lado da pista
    const k=d/F*RES,zv=mode===2?d+.6:mode===1&&!HMP?1e9:d*1.2+3;
    for(let yy=ya;yy<ymin;yy++){const o=yy*VW;
    const dx=-sa*k,dy=ca*k;let wx=(cam.x+ca*d-BX0)*RES-(-sa)*k*CX+dx*xa,wy=(cam.y+sa*d-BY0)*RES-ca*k*CX+dy*xa;
      for(let x=xa;x<xb;x++){const tx=wx|0,ty=wy|0;let c=GROUND;if(tx>=0&&ty>=0&&tx<TW&&ty<TH){const tt=TL[(ty>>8)*TCW+(tx>>8)];if(tt)c=tt[((ty&255)<<8)|(tx&255)]}
        if(w){c=(255<<24|((((c>>16&255)*iw+fb*w)>>8)<<16)|((((c>>8&255)*iw+fg*w)>>8)<<8)|(((c&255)*iw+fr*w)>>8))>>>0}
        PX[o+x]=c;ZB[o+x]=zv;wx+=dx;wy+=dy}}
    ymin=ya}
  return ymin};
  let ymin=gpass(twoP?1:0);
  // céu
  const off=Math.floor(((cam.a/(2*Math.PI))*SKYW)%SKYW+SKYW)%SKYW,sh=Y0-H0;
  SKYY=ymin;for(let y=0;y<ymin;y++){const row=clamp(Math.round(y-sh),0,H0-1)*SKYW,o=y*VW;let x=0;while(x<VW){const sx=(off+x)%SKYW,n=Math.min(VW-x,SKYW-sx);PX.set(SKY.subarray(row+sx,row+sx+n),o+x);x+=n}ZB.fill(1e9,o,o+VW)}
  if(twoP)gpass(2);
  if(MALL)mallPlane(ca,sa);
  // fachadas
  // prédios altos ao longe (o Lyall / São Cristóvão no horizonte) e depois os da pista
  const far=MODE===2?230:300,FQ=CTB?[]:null;for(const [LST,fr] of [[FARF,CTB?(MODE===2?420:620):5000],[FAC,far]])for(const f of LST){
    let ax=f.x1-cam.x,ay=f.y1-cam.y,bx=f.x2-cam.x,by=f.y2-cam.y;if(f.nx!==undefined&&ax*f.nx+ay*f.ny>0)continue;
    let z1=ax*ca+ay*sa,z2=bx*ca+by*sa;if(z1<.5&&z2<.5)continue;if(z1>fr&&z2>fr)continue;
    let s1=-ax*sa+ay*ca,s2=-bx*sa+by*ca,u0=f.u0,u1=f.u1;
    if(z1<.5){const t=(.5-z1)/(z2-z1);s1+=(s2-s1)*t;u0+=(u1-u0)*t;z1=.5}else if(z2<.5){const t=(.5-z2)/(z1-z2);s2+=(s1-s2)*t;u1+=(u0-u1)*t;z2=.5}
    const X1=CX+s1*F/z1,X2=CX+s2*F/z2;if((X1<0&&X2<0)||(X1>=VW&&X2>=VW))continue;
    if(f.el===undefined){const E=f.eid!==undefined?EDG[f.eid]:null;// parede com letreiro numa lomba: pedaços na mesma altura, senão o letreiro quebra em degraus
      if(E&&E.sg.length&&E.pc.length>1){let m=1e9;for(const p of E.pc)m=Math.min(m,elo((p.x1+p.x2)/2,(p.y1+p.y2)/2));for(const p of E.pc)p.el=m}else f.el=elo((f.x1+f.x2)/2,(f.y1+f.y2)/2)}
    if(FQ)FQ.push([Math.min(z1,z2),f,X1,X2,1/z1,1/z2,u0/z1,u1/z2]);else drawQuad(f,X1,X2,1/z1,1/z2,u0/z1,u1/z2)}
  // centro: do perto para o longe, para não calcular a cor do que fica escondido
  if(FQ){FQ.sort((a,b)=>a[0]-b[0]);CTOP=new Int32Array(VW).fill(VH);CTZ=new Float32Array(VW);for(const q of FQ)drawQuad(q[1],q[2],q[3],q[4],q[5],q[6],q[7]);CTOP=null}
  // sprites
  const list=[];
  const add=(x,y,z,s,w,extra,el)=>{const dx=x-cam.x,dy=y-cam.y,zz=dx*ca+dy*sa;if(zz<.8||zz>far)return;const sd=-dx*sa+dy*ca;const X=CX+sd*F/zz;if(X<-240||X>VW+240)return;list.push({zz,X,z,s,w,e:extra,r:(el===undefined?elo(x,y):el)-camE})};
  if(MALL&&Math.hypot(cam.x-MALL.cx,cam.y-MALL.cy)<330)mallWalk(MALL);
  if(CIR.night)stepNWK();
  // à noite há muita gente: não desenha quem está atrás da câmera, longe ou fora do quadro
  const NP=!!CIR.night,TX=VW/2/F;
  for(const s of SPR){if(NP){const dx=s.x-cam.x,dy=s.y-cam.y,zz=dx*ca+dy*sa;if(zz<.8||zz>(s.w<1.5?90:far)||Math.abs(dy*ca-dx*sa)>zz*TX+s.w)continue}let key=s.img;if(WIN&&key==='tree')key='treew';if(s.led){const n=ledOrd.length||1,ad=ledOrd[Math.floor(time/4.5)%n]||0;key='led'+(ad*2+(((time*1.4)|0)&1))}else if(s.scr)key='duo'+(((time/4|0)%4)*2+((time*1.4|0)&1));else if(s.blk)key='antena'+((time*1.5|0)&1);else if(s.light)key='light'+lightState;else if(s.tl){const c=(time%14);key='tl'+(c<8?2:c<10?1:0)}else if(s.anim!==undefined)key+=((time*(state==='race'?5:2.5)+s.anim)|0)&1;if(s.el===undefined)s.el=elo(s.x,s.y);add(s.x,s.y,s.z,SPRITES[key],s.w,undefined,s.el);if(list.length&&list[list.length-1].s===SPRITES[key]){if(s.led)list[list.length-1].led=1;if(s.gl)list[list.length-1].gl=+key.slice(-1)+1}}
  for(const b of BOXES)if(b.t<=0){if(b.el===undefined)b.el=elo(b.x,b.y);add(b.x,b.y,.4+Math.sin(time*3+b.x)*.15,SPRITES['box'+((time*10|0)&7)],1.3,undefined,b.el)}
  if(CIR.party&&PL&&state!=='title'){const dS=(((P2P?D.fin:S0)-PL.s)%L+L)%L;if((PL.fin&&PL.place<=3)||(PL.lap>=LAPS&&dS<160&&PL.place<=3)){const SF=P2P?D.fin:S0,i0=idxOf(SF);for(const sd of[-1,1]){const q=ptAt(SF+1.5,sd*(HWA[i0]+.5));add(q[0],q[1],0,SPRITES['flag'+((time*7|0)&1)],2.1)}}
    if(PL.fin&&PL.place<=3){const fr2=(time*10|0)&1;for(let n=0;n<14;n++){const q=ptAt(PL.s-1.2-(n>>1)*.8-((n*7)%3)*.3,PL.d+((n&1)?1:-1)*(1.5+((n*37)%11)/5));add(q[0],q[1],Math.abs(Math.sin(time*9+n))*.22,SPRITES['fan'+(n%NF)+((fr2+n)&1)],.95)}}}
  for(const p of PEELS)add(p.x,p.y,0,SPRITES.peel,1.0);
  for(const p of SHOTS)add(p.x,p.y,.2,SPRITES.pinhao,.7);
  if(CIR.br)drawBR(add,cs,ca,sa);if(CIR.over)drawRS(add,cs,ca,sa);
  for(const q of XTRA)add(q[0],q[1],q[2],q[3],q[4]);
  for(const p of SPL){const ex=p.x-cam.x,ey=p.y-cam.y;const e2=ex*ex+ey*ey;if(e2<(p.du||p.pd?20:42)||e2>45*45)continue;p.du?add(p.x,p.y,p.z,SPRITES['po'+((p.t*6|0)&1)],p.du*(1.7-p.t*1.4)):p.pd?add(p.x,p.y,p.z,SPRITES.pedra60,.22):p.wv?add(p.x,p.y,p.z,SPRITES['wave'+((p.t*5|0)&1)],p.wv*(1.5-p.t*.5)):add(p.x,p.y,p.z,SPRITES['drop'+((p.t*7|0)&1)],.55)}
  for(const w of WALK){const i=idxOf(w.s),W=w.sd>0?WRA[i]:WLA[i];if(WOK&&!WOK[i*2+(w.sd>0?1:0)])continue;const q=ptAt(w.s,w.sd*(W-.5+w.o));add(q[0],q[1],0,SPRITES['stu'+w.k+(((time*6+w.ph)|0)&1)],.95)}
  for(const k of KARTS){if(k.dq)continue;const dx=k.x-cam.x,dy=k.y-cam.y;let rel=adiff(k.a,Math.atan2(dy,dx));if(k===PL&&k.drift)rel+=k.drift*.35;
    let fi=((Math.round(rel/(2*Math.PI)*KF)%KF)+KF)%KF;add(k.x,k.y,k.hz,KSPR[k.ci][fi],3.2,k,elv(k.s));}
  list.sort((a,b)=>b.zz-a.zz);
  for(const it of list){const sc=F/it.zz,s=it.s;if(!s)continue;const w=it.w*sc,h=w*s.h/s.w;const yb=Y0+(CAMH-it.z-it.r)*sc;
    if(it.e){drawShadow(it.X,Y0+(CAMH-it.r)*sc,w*.42,it.zz);if(it.e.drift&&it.e.dc>.9)sparks(it.X,Y0+(CAMH-it.r)*sc,w,it.e)}
    blit(s,it.X-w/2,yb-h*(s===undefined?1:(it.e?.72:1)),w,h,it.zz);if(it.led)LEDR={x0:it.X-w/2,y0:yb-h,w,h,zz:it.zz,yb,s}}
  if(CIR.night)nightPost(ca,sa);else if(DUSK>=0)duskPost();
  WIN=!!(CIR&&CIR.winter);if(WIN||(CIR&&CIR.wx)){const tk=TMPO?TMPO.chuva:PL&&state!=='title'?wetAt(PL.s):0;rainK+=(tk-rainK)*.08;if(rainK<.01)rainK=0;if(WIN)winterPost(1);else if(rainK>0)winterPost(rainK);if(!WIN&&rainK<.6)sunPost(1-rainK/.6)}
  if(LEDR)ledPost();
  for(const it of list)if(it.gl)giroPost(it);
  bctx.putImageData(IMG,0,0);if(PERF){PERF.n++;PERF.ms+=performance.now()-tp}}
// giroflex do SAMU: clarão vermelho e branco que troca de lado e uma faixa de luz no chão
function giroPost(it){const sc=F/it.zz,w=it.w*sc,h=w*it.s.h/it.s.w,yb=Y0+(CAMH-it.z-it.r)*sc,cy=yb-h*.95,cx=it.X+(it.gl===1?-1:1)*w*.09,rad=clamp(w*.62,5,95);
  for(let y=Math.max(0,cy-rad|0);y<Math.min(VH,cy+rad);y++)for(let x=Math.max(0,cx-rad*1.25|0);x<Math.min(VW,cx+rad*1.25);x++){const o=y*VW+x;if(ZB[o]<it.zz-1)continue;const dx=(x-cx)/(rad*1.25),dy=(y-cy)/rad,q=dx*dx+dy*dy;if(q>=1)continue;const k=(1-q)*(1-q),c=PX[o],n=k>.72?(k-.72)*520:0;PX[o]=(255<<24|Math.min(255,(c>>16&255)+34*k+n)<<16|Math.min(255,(c>>8&255)+38*k+n)<<8|Math.min(255,(c&255)+190*k+n))>>>0}
  const L2=w*.75;for(let y=Math.max(0,yb|0);y<Math.min(VH,yb+h*.4);y++){const t=(y-yb)/(h*.4);for(let x=Math.max(0,cx-L2|0);x<Math.min(VW,cx+L2);x++){const o=y*VW+x;if(ZB[o]<it.zz-3)continue;const u=(x-cx)/L2,k=(1-u*u)*(1-t)*.5,c=PX[o];PX[o]=(c&0xffffff00|Math.min(255,(c&255)+120*k))>>>0}}}
function ledPost(){const R=LEDR,s=R.s,zz=R.zz;const xa=Math.max(0,Math.ceil(R.x0)),xb=Math.min(VW,Math.floor(R.x0+R.w)),ya=Math.max(0,Math.ceil(R.y0)),yb=Math.min(VH,Math.floor(R.y0+R.h*72/192));
  const fx=s.w/R.w,fy=s.h/R.h;for(let y=ya;y<yb;y++){const sy=Math.min(s.h-1,((y-R.y0)*fy)|0)*s.w,o=y*VW;for(let x=xa;x<xb;x++){if(Math.abs(ZB[o+x]-zz)>.05)continue;const c=s.px[sy+Math.min(s.w-1,((x-R.x0)*fx)|0)];if((c>>>24)===0xfe)PX[o+x]=(c|0xff000000)>>>0}}
  // escuro: anoitecer, inverno cinzento ou chuva; molhado reflete mais
  const dk=Math.max(DUSK>=0?clamp((DUSK-.25)/.45,0,1):0,WIN?.55:0,rainK*.7);if(dk<.04)return;const wet=Math.max(WIN?1:0,rainK,DUSK>=0?.35:0);
  const [ar,ag,ab]=s.avg,cxm=R.x0+R.w/2,cym=R.y0+R.h*36/192,rad=R.w*.95,sh=R.h*72/192;
  const add=(o,k)=>{const c=PX[o];PX[o]=(255<<24|Math.min(255,(c>>16&255)+ab*k)<<16|Math.min(255,(c>>8&255)+ag*k)<<8|Math.min(255,(c&255)+ar*k))>>>0};
  // halo em volta da tela
  for(let y=Math.max(0,cym-rad|0);y<Math.min(VH,cym+rad);y++)for(let x=Math.max(0,cxm-rad*1.3|0);x<Math.min(VW,cxm+rad*1.3);x++){const o=y*VW+x;if(ZB[o]<zz-2)continue;const dx=(x-cxm)/(R.w*.5+rad*.6),dy=(y-cym)/(sh*.5+rad*.5),q=dx*dx+dy*dy;if(q<1)add(o,dk*.5*(1-q)*(1-q))}
  // reflexo na pista: faixa que desce da base do poste em direção à câmera, com riscos de piso molhado
  const len=Math.min(VH-R.yb,R.h*(1+wet*1.6));for(let y=Math.max(0,R.yb|0);y<Math.min(VH,R.yb+len);y++){const t=(y-R.yb)/len,cx2=cxm+(CX-cxm)*t*.45,hw=R.w*(.5+t*1.1),a=dk*(.35+wet*.5)*(1-t)*(1-t),o=y*VW;
    for(let x=Math.max(0,cx2-hw|0);x<Math.min(VW,cx2+hw);x++){if(ZB[o+x]>=zz)continue;const u=Math.abs(x-cx2)/hw,st=.6+.4*Math.sin(x*.9+y*.15+time*2);add(o+x,a*(1-u*u)*st)}}}
// CTOP: por coluna, a linha mais alta já tapada por um prédio mais perto (só no centro, que desenha do perto para o longe)
let CTOP=null,CTZ=null;
function drawQuad(f,X1,X2,i1,i2,uz1,uz2){const solid=CTOP&&!f.k&&!f.zb&&!f.tr&&f.sty!==13;
  if(X1>X2){[X1,X2]=[X2,X1];[i1,i2]=[i2,i1];[uz1,uz2]=[uz2,uz1]}
  const xa=Math.max(0,Math.ceil(X1)),xb=Math.min(VW-1,Math.floor(X2));const span=X2-X1||1;
  for(let x=xa;x<=xb;x++){const t=(x-X1)/span,iz=i1+(i2-i1)*t,z=1/iz,u=(uz1+(uz2-uz1)*t)*z;
    const rel=(f.el||0)-camE,yt=Y0+(CAMH-f.zt-rel)*F*iz,yb=Y0+(CAMH-f.zb-rel)*F*iz;const ya=Math.max(0,Math.ceil(yt));let ye=Math.min(VH-1,Math.floor(yb));if(CTOP){const ct=CTOP[x];if(z>=CTZ[x]){if(ye>=ct)ye=ct-1;if(ya>ye)continue}if(solid&&ya<ct){CTOP[x]=ya;if(z>CTZ[x])CTZ[x]=z}}
    const fog=f.far?(z>110?clamp((z-110)/2600,0,.4):0):(z>FGA?clamp((z-FGA)/FGB,0,.9):0);
    // torres modernas na qualidade ALTA: a cor é calculada linha sim, linha não (metade do custo)
    if(f.sty>=40&&RS===2&&!f.sigs){const zF=z/F,b0=CAMH-rel+Y0*zF;let o=ya*VW+x;for(let y=ya;y<=ye;y+=2,o+=2*VW){const p=ZB[o]>z,q=y<ye&&ZB[o+VW]>z;if(!p&&!q)continue;let c=facCol(f,u,b0-y*zF);if(!c)continue;if(fog)c=mix(c,FOG,fog);if(p){PX[o]=c;ZB[o]=z}if(q){PX[o+VW]=c;ZB[o+VW]=z}}continue}
    for(let y=ya;y<=ye;y++){const o=y*VW+x;if(ZB[o]<=z)continue;const hgt=CAMH-rel-(y-Y0)*z/F;let c=facCol(f,u,hgt);if(!c)continue;
      if(NW>0&&!f.far&&!f.k&&(c>>>24)!==0xfe&&f.tr!==2){const r=c&255,b=c>>16&255;if(b>r+28){const hh=(Math.imul(Math.floor(u/1.7),73856093)^Math.imul(Math.floor(hgt/2.6),19349663)^Math.imul(f.eid||7,83492791))>>>0;if((hh%1000)<NW*720){c=(hh&8)?LITW2:LITW;PX[o]=c;ZB[o]=z;continue}}}
      if(fog&&(c>>>24)!==0xfe)c=mix(c,FOG,fog);PX[o]=c;ZB[o]=z}}}
const hex2c=hex('#25272b'),UNIRED=hex('#b8303a'),UNIGL=hex('#c8d6dc'),GLASS3=hex('#2d5fa8'),GLASS4=hex('#7fb0e0'),GLASS=hex('#5d8fb8'),GLASS2=hex('#9cc9e8'),DARKG=hex('#2d3b4a'),ROOF=hex('#5a5550'),WHITE=hex('#f5f5f5'),BLACK=hex('#141414');
function facCol(f,u,h){
  if(f.k>=5)return ironCol(f,u,h);
  if(f.k===2){// faixa da largada
    const v=(f.zt-h)/(f.zt-f.zb);const uu=u;const bx=Math.floor(uu*120);if(v<.12||v>.88)return BLACK;
    const col=(Math.floor(uu*18)+Math.floor(v*3))&1;if(uu>.3&&uu<.7){const ch=(f.fin?BAN2:BAN)[Math.min(13,Math.floor((v-.12)/.76*14))*BANW+Math.floor((uu-.3)/.4*BANW)];return ch?WHITE:hex('#c8201a')}return col?WHITE:BLACK}
  if(f.sigs)for(const g of f.sigs)if(u>=g.ua&&u<=g.ub&&h>=g.z0&&h<=g.z1){let tx=(u-g.ua)/(g.ub-g.ua);if(g.flip)tx=1-tx;const gs=g.s2&&((time*2.2|0)&1)?g.s2:g.s;
    const c=gs.px[Math.min(gs.h-1,(g.z1-h)/(g.z1-g.z0)*gs.h|0)*gs.w+Math.min(gs.w-1,tx*gs.w|0)];if(c||g.s.w===150||g.s.w===30||f.tr===2)return c}
  const st=f.sty||0;if(st>=40)return modCol(f,u,h,st);
  if(f.k===3){const p=(u%2)<.14;if(!p&&h<.42)return 0;return shade(p?POST:(h>.68?WHITE:f.col),f.lit)}
  if(st===13)return shade(h>f.zt-.1?WHITE:h<f.zb+.1?YEL:f.col,f.lit);
  const top=f.zt;if(top-h<.35)return shade(f.k?f.col:(st===10?f.col:ROOF),f.lit);
  if(f.k===1){return shade(((Math.floor(u/1.2)&1)&&h<.25)?MURO2:f.col,f.lit)}
  if(st===14){// Pão Quente: vitrine, madeira e topo cinza com janelas
    if(h<3.1){if(h<.3)return shade(DARKG,f.lit);const m=u%4;if(m<.18)return shade(DARKG,f.lit);return shade(h>2.75?DARKG:(h>.6&&h<1.7&&m>.9&&m<3.2)?COFFEE:((m<1.2||h>2.2)?WARM2:WARM),f.lit)}
    if(h<6.3){const pl=Math.floor(h/.32);return shade((h%.32)<.04||((u+pl*1.1)%2.4)<.03?WOODD:(pl&1?WOODF:WOODM),f.lit)}
    const m=u%3;return shade(h>6.9&&h<8.7&&m>.5&&m<2.5?(m<.6||m>2.4?WHITE:GLASS2):f.col,f.lit)}
  if(st===17){// Saúde 60+: térreo de vidro, faixa azul e janelas em fila
    if(h<3.3){if(h<.25)return shade(DARKG,f.lit);return shade((u%4.5)<.5?f.col:(h>2.9?DARKG:GLASS),f.lit)}
    if(h<3.95)return shade(f.aw,f.lit);const fy=(h-3.95)%3,m=u%2.6;
    if(fy>.8&&fy<2.2&&m>.35&&m<2.25)return shade(m<.45||m>2.15||fy<.9?shade(f.col,.7):GLASS3,f.lit);return shade(f.col,f.lit)}
  if(st===18){// IMEC: laranja com marquise branca, brises e vidro
    if(h>top-.8)return shade(WHITE,f.lit);if(h>2.85&&h<3.3)return shade(WHITE,f.lit);if(h>=3.3&&h<3.9&&(u%.7)<.18)return shade(WHITE,f.lit);
    const m=u%5;if(h<2.85){if(h<.25)return shade(DARKG,f.lit);return shade(m>.45&&m<4.55?(h>2.5?DARKG:GLASS):f.col,f.lit)}
    if(h>4.2&&h<5.9&&m>.6&&m<4.4)return shade((m%1.3)<.06?WHITE:GLASS2,f.lit);return shade(f.col,f.lit)}
  if(st===19){// Lojas Becker: branca com faixa azul e risco amarelo
    if(h>3.0&&h<4.85)return shade(h<3.18?YEL:f.aw,f.lit);
    if(h<3.0){if(h<.25)return shade(DARKG,f.lit);const m=u%4;return shade(m>.8&&m<3.2&&h>.5&&h<2.6?((m%1.2)<.06?WHITE:GLASS):f.col,f.lit)}
    const m=u%3.4;return shade(h>5.6&&h<7.1&&m>1&&m<2.2?(m<1.1||m>2.1?BKB:GLASS2):f.col,f.lit)}
  if(st===29){// loja moderna: vitrine de vidro, painel de ACM colorido (f.aw) e andares lisos com janelas em fita
    if(h<.3)return shade(DARKG,f.lit);if(h<3.4){const m=u%2.6;if(m<.12||h>3.25)return shade(DARKG,f.lit);return shade(((u*.7+h*.5)%5)<1?GLASS2:(h<.9?shade(GLASS,.8):GLASS),f.lit)}
    if(h<5.3)return shade(h>5.15||h<3.55?shade(f.aw,.8):f.aw,f.lit);const fy=(h-5.3)%3.2;if(fy>1&&fy<2.3)return shade((u%1.5)<.08?WHITE:GLASS,f.lit*.95);return shade(f.col,f.lit)}
  if(st===30){// estacionamento em andares: lajes de concreto e vãos escuros com carros
    if(h<3)return shade(h<2.6&&(u%7)>.5?DARKG:f.col,f.lit);const fy=h%3;if(fy<.7||(u%7.5)<.45)return shade(f.col,f.lit);
    if(fy<1.5&&(u%5)<3.6){const cc=[UNIRED,WHITE,GLASS3,DARKG][((u/5|0)+(h/3|0))&3];return shade(cc,f.lit*.8)}return shade(hex2c,f.lit)}
  if(st===26){// CEAT: tijolo, janelas em fita, faixa cinza no alto
    if(h>top-3.4)return shade(h>top-.35||h<top-3.2?WHITE:f.aw,f.lit);if(h<3.4){if(h<.3)return shade(DARKG,f.lit);return shade((u%3)<.2?WHITE:GLASS3,f.lit*.85)}
    const fy=(h-3.4)%3.3,uu=u%3.4;if(fy>.9&&fy<2.5&&uu>.5&&uu<2.9)return shade(uu<.62||fy>2.4?WHITE:(fy<1.3?DARKG:GLASS2),f.lit);return shade((((h*3|0)+(u*2|0))&3)?f.col:shade(f.col,.86),f.lit)}
  if(st===27){// vidro com grade escura (Centro Clínico Alberto Sabino)
    if(h<3.8){if(h<.3)return shade(DARKG,f.lit);return shade((u%2.4)<.2||h>3.4?f.aw:GLASS,f.lit)}
    const fy=(h-3.8)%3.4,uu=u%2.4;if(fy<.32||uu<.22||(u%9.6)<.5)return shade(f.aw,f.lit);const rf=((u*.55+h*.45)%11);return shade(rf<1.4?GLASS2:(rf<2.2?GLASS4:f.col),f.lit*(.8+.35*h/top))}
  if(st===28){// grade da igreja com o gramado atrás
    if(h<.45)return shade(CREAM,f.lit);if(h>1.15||(u%.3)<.07)return shade(f.aw,f.lit);return shade((u*7|0)&1?f.col:shade(f.col,.9),f.lit)}
  if(st===23){// torre moderna de vidro com faixas horizontais (brancas ou areia = f.aw), térreo de vitrine
    if(h<3.6){if(h<.25)return shade(DARKG,f.lit);const m=u%3.2;if(m<.32||h>3.15)return shade(f.aw,f.lit);return shade(h>2.8?DARKG:((m%1.6)<.05?WHITE:GLASS2),f.lit)}
    if((u%22)<.7)return shade(f.aw,f.lit);const fy=(h-3.6)%3.4;if(fy<.78)return shade(fy<.07?shade(f.aw,.7):f.aw,f.lit);
    if((u%1.6)<.07)return shade(f.col,.55*f.lit);const rf=((u*.55+h*.45)%11);return shade(rf<1.4?GLASS2:(rf<2.2?GLASS4:f.col),f.lit*(.8+.35*h/top))}
  if(st===25){// prédio branco com grade de janelas miúdas (Unimed)
    if(h<3.2){if(h<.25)return shade(DARKG,f.lit);return shade((u%3.5)<.35?WHITE:(h>2.8?DARKG:GLASS),f.lit)}
    const gx=u%1.25,gy=(h-3.2)%1.6;if(gx<.17||gy<.22)return shade(WHITE,f.lit);const cell=((u/1.25|0)*7+((h-3.2)/1.6|0)*13)%29;
    return shade(cell===3?UNIRED:(cell%5===0?GLASS4:(gy>1.1?GLASS2:UNIGL)),f.lit)}
  if(st===22){// igreja matriz: parede creme, janelas altas em arco com vitral, base de pedra
    if(h<.5)return shade(CONC2,f.lit);if(h>top-.5)return shade(WHITE,f.lit);const m=u%4.2,cx=Math.abs(m-2.1),ht=top*.74,dy=h-(ht-.55);
    if(h>1.7&&h<ht&&cx<.6&&(dy<0||cx*cx+dy*dy<.36))return shade(cx<.05||(h%1.2)<.1?DARK2:(((h*1.7|0)+(m*4|0))%3===0?RED:GLASS),f.lit);
    if(m<.3||m>3.9)return shade(WHITE,f.lit);return shade(f.col,f.lit)}
  if(st===21){// Fruki: branca com faixa verde larga em cima e janelas em fita
    if(h>top*.62)return shade((u%.8)<.08?shade(f.aw,.8):f.aw,f.lit);if(h<.3)return shade(CONC2,f.lit);
    if(h>2.6&&h<3.6)return shade((u%6)<5.2?GLASS:f.col,f.lit);if(f.shop&&h<2.4&&(u%9)<3)return shade(GLASS,f.lit);return shade(f.col,f.lit)}
  if(st===20){// Galo Pneus: colunas vermelhas, pilares cinza e a loja cheia de pneus
    if(h<2.95){const m=u%4.6;if(m<.45)return shade(RED,f.lit);if(m<.85)return shade(CONC2,f.lit);if(h<.15)return shade(CONC2,f.lit);return shade(h>.25&&h<2.3&&((h*3.2)%1)<.55&&(m%0.5)>.08?TIRE:DARK2,f.lit)}
    if(h<5.5)return shade(DARK2,f.lit);const fy=(h-5.5)%2.8,m=u%3.2;return shade(fy>.7&&fy<2.1&&m>.5&&m<2.6?GLASS:(fy<.2?CONC2:f.col),f.lit)}
  if(st===15){const band=h>top-1.6;if(band)return shade(f.aw,f.lit);if(h<.5)return shade(DARK2,f.lit);if(f.shop&&h<2.8&&(u%7)>1.2&&(u%7)<5.8)return shade(h<.3?DARKG:GLASS,f.lit);return shade((u%1.6)<.08?shade(f.col,.8):f.col,f.lit)}
  if(st===16){const m=u%5.5;if(h>top-2.4)return shade(h>top-.6?WHITE:(h<top-2.1?WHITE:f.aw),f.lit);if(m<.9)return shade(m<.25?CONC2:WHITE,f.lit);if(h<4.6)return shade(h<.3?DARKG:GLASS3,f.lit);if(h<5)return shade(WHITE,f.lit);return shade((m>2&&m<4.4&&h>7&&h<top-3.5)?HAVB:f.col,f.lit)}
  const fl=Math.floor(h/3),fy=h-fl*3;let c=f.col;
  if(st===7&&fl===0){c=h<2.4?(h<.15||(u%2.4)<.05?BLACK:HOARD):((u%4)<.45?CONC2:DARK2);return shade(c,f.lit)}
  if(fl===0&&f.shop){const uu=u%5;if(st===11&&h>2.8)c=h<2.9?YEL:h<3.7?RED:WHITE;
    else if(fy>2.35&&fy<2.85)c=st===12?f.col:((Math.floor(u)&1)?f.aw:WHITE);
    else if(fy<2.3&&uu>.4&&uu<4.4)c=fy<.3?DARKG:(uu>2.3&&uu<2.5?DARKG:((st===12||st===14)?((uu<1||fy>1.9)?WARM2:WARM):GLASS))}
  else if(fl>0||!f.shop){
    if(st===3){c=(u%1.8<.1||fy<.1)?shade(f.col,.55):(fy>2.1?GLASS4:f.col)}
    else if(st===4){const uu=u%4.2;if(uu<1.8)c=(uu<.1||fy<.1)?DARKG:(fy>2?GLASS4:GLASS3)}
    else if(st===1){if(fy>1&&fy<2.2)c=(fy>1.9)?GLASS2:GLASS}
    else if(st===2){const uu=u%3.4;if(fy<.25)c=shade(f.col,.75);else if(fy>.8&&fy<2.4&&uu>.4&&uu<2.8)c=(fy<1.35)?shade(f.col,.6):((fy>2||uu<.7)?GLASS2:GLASS)}
    else if(st===5||st===14){const uu=u%3;if(fy>.9&&fy<2.2&&uu>.7&&uu<2.3)c=(uu<.95||uu>2.05)?(st===14?f.aw:WOOD):(fy>1.9?GLASS2:GLASS);else if(fy<.15)c=shade(f.col,.8)}
    else if(st===6){const uu=u%30;if(uu<3.2)c=fy<.2?shade(PIRR,.8):PIRR;else if(uu>17){c=((uu-17)%1.6<.08||fy<.1)?DARKG:(fy>2.2?GLASS3:PIRG)}else if(fy>1&&fy<2.25)c=fy>2?GLASS2:PIRW}
    else if(st===7){c=fy<.35?CONC:((u%4)<.45?CONC2:((u%1.1)<.07&&fy>1.6?WOODF:DARK2))}
    else if(st===8){const uu=u%3;if(fy<.3)c=CREAM;else if(fy>1&&fy<2.3&&uu>.6&&uu<2.4)c=fy>2?GLASS2:DARKG;else if((u%24)<.5)c=ORNG}
    else if(st===9)c=hbb(u,fl,fy);
    else if(st===10){const uu=u%40;if(uu>27)c=((uu-27)%1.5<.07||fy<.1)?DARKG:(fy>2.1?GLASS4:GLASS3)}
    else if(st===12){if((u%1.3)<.04||fy%.75<.04)c=shade(f.col,.75);if(fy>1&&fy<2.2&&(u%3.2)>.6&&(u%3.2)<2.6)c=WARM}
    else{const uu=u%2.6;if(fy>.9&&fy<2.3&&uu>.5&&uu<1.9)c=(fy>1.9||uu<.75)?GLASS2:GLASS}}
  return shade(c,f.lit)}
// Hospital Bruno Born: torre branca, painel de pastilha azul, vidro azul e gente feliz acenando com pano branco nas janelas
function hbb(u,fl,fy){const uu=u%16,blk=u/16|0;
  if(uu<6){return((uu*2|0)+(fy*2|0))&1?NAVY:NAVY2}
  let px,py,wi;
  if(uu>=10){const w=uu-10;wi=2+Math.floor(w/1.6);const wx=w-(wi-2)*1.6;if(wx<.08||fy<.12)return DARKG;if(fy<.35||fy>2.75)return fy>2.1?GLASS4:GLASS3;px=(wx-.08)/1.52;py=(fy-.35)/2.4}
  else{if(fy<.7||fy>2.5)return WHITE;const w=uu-6.2;wi=Math.floor(w/1.9);const wx=w-wi*1.9;if(wi<0||wi>1||wx>1.7)return WHITE;px=wx/1.7;py=(fy-.7)/1.8}
  const hs=((fl*73+wi*31+blk*17)*2654435761>>>0)%100;
  if(fl>=1&&fl<=11&&hs<38){const ph=time*7+hs;const cx=.5+.3*Math.sin(ph);
    if(Math.abs(px-cx)<.16&&Math.abs(py-.84)<.12)return WHITE;
    if(py>.4&&py<.78){const ax=.5+(cx-.5)*(py-.4)/.38;if(Math.abs(px-ax)<.06)return SKIN[hs&3]}
    const dx=px-.5,dy=py-.52;if(dx*dx+dy*dy<.016)return(dy>-.05&&dy<-.01&&Math.abs(dx)<.06)?BLACK:SKIN[hs&3];
    if(py<.42&&Math.abs(px-.5)<.2)return SHIRT[hs%5]}
  return py>.85?GLASS2:(uu>=10?GLASS3:GLASS)}
const HAVB=hex('#3a72c8'),TIRE=hex('#161618'),BKB=hex('#1f3f9a'),COFFEE=hex('#6b4a2e'),WOODD=hex('#4f3520'),WOODM=hex('#8a6440'),POST=hex('#5a5f66'),TRANSP=0,YEL=hex('#ffd23f'),RED=hex('#d42a2a'),MURO2=hex('#bdb5a0'),HOARD=hex('#2a2a2a'),CONC=hex('#d8d4cc'),CONC2=hex('#c4c0b8'),DARK2=hex('#3a3632'),WOODF=hex('#a87a4a'),
  WOOD=hex('#6a4a2a'),PIRR=hex('#c8201a'),PIRG=hex('#2a3a5a'),PIRW=hex('#4a5868'),CREAM=hex('#f0ece4'),ORNG=hex('#e89a2a'),NAVY=hex('#1f2f8a'),NAVY2=hex('#2a3fa0'),
  WARM=hex('#f2a54a'),WARM2=hex('#ffd08a'),SKIN=['#f0c8a0','#c68a5a','#8a5a3a','#e8b48a'].map(hex),SHIRT=['#e33','#3b6','#36c','#fc3','#e86'].map(hex);
const mix=(c,d,t)=>{const it=1-t;return(255<<24|(((c>>16&255)*it+(d>>16&255)*t)<<16)|(((c>>8&255)*it+(d>>8&255)*t)<<8)|((c&255)*it+(d&255)*t))>>>0};
function blit(s,x0,y0,w,h,z){if(!s)return;const xa=Math.max(0,Math.ceil(x0)),xb=Math.min(VW,Math.floor(x0+w)),ya=Math.max(0,Math.ceil(y0)),yb=Math.min(VH,Math.floor(y0+h));
  const fx=s.w/w,fy=s.h/h;const fog=z>FGA?clamp((z-FGA)/FGB,0,.9):0;
  for(let y=ya;y<yb;y++){const sy=Math.min(s.h-1,((y-y0)*fy)|0)*s.w,o=y*VW;for(let x=xa;x<xb;x++){const c=s.px[sy+Math.min(s.w-1,((x-x0)*fx)|0)];if(!(c>>>24))continue;if(ZB[o+x]<z-.3)continue;PX[o+x]=fog&&(c>>>24)!==0xfe?mix(c,FOG,fog):c;ZB[o+x]=z}}}
function drawShadow(X,Y,rx,z){const ry=Math.max(1,rx*.22);for(let y=Math.ceil(Y-ry);y<=Y+ry;y++){if(y<0||y>=VH)continue;const k=1-((y-Y)/ry)**2;if(k<0)continue;const w=rx*Math.sqrt(k);
  for(let x=Math.max(0,Math.ceil(X-w));x<=Math.min(VW-1,X+w);x++){const o=y*VW+x;if(ZB[o]<z-1)continue;const c=PX[o];PX[o]=shade(c,.55)}}}
function sparks(X,Y,w,k){const col=k.dc>2?hex('#ff9a1f'):hex('#5fd2ff');for(let i=0;i<10;i++){const x=(X+(rnd()-.5)*w*.9)|0,y=(Y-rnd()*w*.15)|0;if(x>=1&&y>=1&&x<VW-2&&y<VH-1){PX[y*VW+x]=PX[y*VW+x+1]=PX[y*VW+x-VW]=col;PX[y*VW+x+2]=WHITE}}}
let BAN,BAN2,BANW;
function buildBanner(){BAN=banTxt('LARGADA');BAN2=banTxt('CHEGADA')}
function banTxt(t){let BAN;const c=cnv(128,14),g=c.getContext('2d');g.font='14px '+FONT;g.fillStyle='#fff';g.textBaseline='top';g.fillText(t,6,0);const d=g.getImageData(0,0,128,14).data;BANW=128;BAN=new Uint8Array(128*14);for(let i=0;i<128*14;i++)BAN[i]=d[i*4+3]>110?1:0;return BAN}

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

// ---------------------------------------------------------------- temporal
let TMPO=null;
const TPF=[[0,'DIA DE SOL'],[.13,'FRIO E VENTO'],[.25,'TEMPO FECHANDO'],[.36,'TROVOADA'],[.44,'CHUVA'],[.64,'TEMPORAL']];
// lugares abertos (parque, beira do rio, contorno do Pirâmide) recebem o vento de frente; as ruas do centro são abrigadas
const TPX=[[40,140,.55],[640,1420,1],[1960,3480,1],[4560,4740,.8]];
function tpAberto(s){let o=.3;for(const [a,b,f] of TPX){const u=smst(a-60,a+20,s)*(1-smst(b-20,b+60,s));o=Math.max(o,f*u)}return o}
function tpIni(fixo){if(!CIR.temp){TMPO=null;if(window.R3D)R3D.tempo=null;return}
  TMPO={p:0,fixo:!!fixo,esc:0,chuva:0,molha:0,agua:0,vt:.5,raj:0,ang:-1.1,vx:0,vy:0,raio:null,prox:9,fase:0,temp:9,avr:0,al:[]};RAIN={a:0,len:0};restorePud();
  if(!fixo){tpPocas();tpBaixadas()}if(window.R3D)R3D.tempo=TMPO;tpPasso(0)}
// poças: sempre nos mesmos lugares, para dar para aprender a pista; encostam num lado e deixam passagem livre
function tpPocas(){let q=7919;const rn=()=>{q=(q*16807)%2147483647;return q/2147483647},n=[8,12,16][cc];
  for(let t=0;t<900&&PUD.length<n;t++){const s=rn()*L,i=idxOf(s),hw=HWA[i];if(hw<3.6||((s-S0+L)%L)<90||((S0-s+L)%L)<50)continue;
    let crv=false;for(let b=-20;b<80;b+=4)if(Math.abs(K[idxOf(s-b+L)])>1/48){crv=true;break}if(crv)continue;
    const r=1.15+rn()*.95,g=rn()<.5?-1:1,d=g*Math.max(0,hw-.3-r*.65-rn()*1.3);if(hw+Math.abs(d)-r<3.3)continue;
    if(repPerto(s)||PUD.some(p=>Math.abs(((p.s-s+L*1.5)%L)-L/2)<110))continue;const c=ptAt(s,d);PUD.push({s,d,r,R:r,k:0,ini:.04+rn()*.4,x:c[0],y:c[1]})}}
// baixadas: nos pontos mais baixos do relevo a água junta de calçada a calçada e o nível sobe com a chuva
function tpBaixadas(){const c=[];for(let i=0;i<N;i++){const s=i*DS;if(((s-S0+L)%L)<120||((S0-s+L)%L)<80)continue;const z=ELV[i];let ok=true;for(let b=-40;b<=40&&ok;b+=2)if(ELV[idxOf(s+b+L)]<z-.001)ok=false;if(!ok)continue;
    let crv=0;for(let b=-24;b<=24;b+=4)crv=Math.max(crv,Math.abs(K[idxOf(s+b+L)]));if(crv>1/40)continue;
    const alto=Math.min(...[-70,70].map(b=>ELV[idxOf(s+b+L)]-z));if(alto<.35)continue;c.push({s,z,alto})}
  c.sort((a,b)=>b.alto-a.alto);for(const o of c){if(TMPO.al.length>=4)break;if(TMPO.al.some(q=>Math.abs(((q.s-o.s+L*1.5)%L)-L/2)<260))continue;
    let a=o.s,b=o.s;while(o.s-a<32&&ELV[idxOf(a-DS+L)]<o.z+.24)a-=DS;while(b-o.s<32&&ELV[idxOf(b+DS)]<o.z+.24)b+=DS;TMPO.al.push({s:o.s,z:o.z,a,b,nv:0})}
  for(let i=PUD.length;i--;)if(TMPO.al.some(q=>Math.abs(((q.s-PUD[i].s+L*1.5)%L)-L/2)<60))PUD.splice(i,1)}
function tpFundo(s){let f=0;for(const q of TMPO.al){const d=((s-q.s+L*1.5)%L)-L/2;if(d<q.a-q.s-2||d>q.b-q.s+2||q.nv<=0)continue;f=Math.max(f,q.z+q.nv-elv(s))}return f}
function tpPasso(dt){if(!TMPO)return;const T=TMPO;
  let p=0;for(const k of KARTS)if(!k.dq&&k.prog>p)p=k.prog;p=T.fixo?.24:clamp(p/(LF*LAPS),0,1);T.p=p=Math.max(T.p,p);
  const frio=smst(.08,.23,p);T.sol=1-frio; // sol: 1 na largada, 0 quando o frio e o vento já chegaram
  T.esc=.12*smst(.1,.24,p)+.55*smst(.14,.44,p)+.33*smst(.46,.66,p)-.14*smst(.88,1,p);
  T.chuva=.14*smst(.40,.46,p)+.36*smst(.46,.56,p)+.5*smst(.60,.69,p)-.4*smst(.88,.97,p);
  T.molha=smst(.42,.52,p);T.agua=smst(.45,.80,p);T.temp=15-6*smst(.04,.24,p)-2*smst(.2,.36,p)-3*smst(.3,.5,p)-smst(.6,.75,p);
  // rajadas: soma de ondas lentas pelo relógio da corrida (igual para todos), mais fortes quando o tempo vira
  const t=raceT+(state==='count'?-count:0),g=Math.sin(t*.52)+.6*Math.sin(t*.87+1.7)+.4*Math.sin(t*1.63+.4),base=.03+.31*frio+.22*smst(.18,.40,p)+.3*smst(.6,.7,p)-.15*smst(.9,1,p);
  T.raj=clamp((g-.35)/1.25,0,1);T.vt=clamp(base*(.55+.95*T.raj)+.03+.07*frio,0,1);const an=T.ang+.35*Math.sin(t*.11);T.vx=Math.cos(an)*T.vt;T.vy=Math.sin(an)*T.vt;
  for(const q of PUD){const a=clamp((T.agua-q.ini)/.5,0,1);q.k=Math.sqrt(a);q.r=Math.max(.05,q.R*q.k)}
  for(const q of T.al)q.nv=.24*smst(.3,1,T.agua);
  // avisos de cada mudança de tempo
  let f=0;for(let i=0;i<TPF.length;i++)if(p>=TPF[i][0])f=i;if(f!==T.fase){T.fase=f;if(state==='race'&&PL&&!PL.fin){msg=['','ESFRIOU E COMEÇOU A VENTAR','O TEMPO ESTÁ FECHANDO','TROVOADA CHEGANDO!','COMEÇOU A CHOVER!','TEMPORAL! CUIDADO COM A ÁGUA'][f];msgT=2.2}}
  if(!T.fixo&&T.raj>.55&&!T.avr&&p>.16&&state==='race'&&msgT<=0){T.avr=1;msg='RAJADA DE VENTO! SEGURE O KART';msgT=2}
  // raios: distantes no começo da trovoada, perto no temporal; no mínimo 4 s entre um e outro, para não piscar demais
  if(p>.34&&state!=='title'){T.prox-=dt;if(T.prox<=0){const perto=Math.random()<.15+.6*smst(.48,.68,p),d=perto?.25+Math.random()*.6:1.4+Math.random()*2.2;T.prox=(p>.6&&p<.9?4:6)+Math.random()*(p>.6?4:6);
    T.raio={t:0,f:perto?1:.45,az:cam.a+(Math.random()-.5)*1.7,sem:Math.random()*90,perto};trovao(d*1.15,perto?1:.5)}}
  if(T.raio){T.raio.t+=dt;if(T.raio.t>1.1)T.raio=null}T.clarao=tpClarao()}
// clarão do raio: dois pulsos e some
const tpClarao=()=>{const r=TMPO&&TMPO.raio;if(!r)return 0;const t=r.t;return r.f*(t<.05?t/.05:t<.13?1-(t-.05)/.08*.7:t<.18?.3+(t-.13)/.05*.45:Math.max(0,.75*Math.exp(-(t-.18)*5)))};
// vento no kart: empurra de lado, segura de frente e ajuda pelas costas; colado atrás de outro kart ou no meio dos prédios pega menos
function tpVento(k,dt){const e=tpAberto(k.s)*(k.draft?.35:1)*(k.hz>0?1.7:1)*(Math.abs(k.v)>4?1:0);k.x+=TMPO.vx*2.2*e*dt;k.y+=TMPO.vy*2.2*e*dt}
const tpFrente=k=>1+.035*tpAberto(k.s)*(Math.cos(k.m)*TMPO.vx+Math.sin(k.m)*TMPO.vy);
// baixada alagada: a água segura o kart e, rápido demais, ele boia e não obedece ao volante; devagar passa firme
function tpAlaga(k,vm0,dt){if(k.hz>0||k.v<4)return;const f=clamp(tpFundo(k.s)/.2,0,1);if(f<.08){k.al=0;return}
  const u=k.v/vm0;k.v-=f*u*u*17*dt;if(u>.58)k.aq=Math.max(k.aq||0,.1);if(!k.al){k.al=1;k.yk=0;splash(k,1);if(k===PL){sfx('agua');msg=u>.58?'BAIXADA ALAGADA! MANTENHA RETO':'BAIXADA ALAGADA';msgT=1.6}}else if(Math.random()<dt*14)splash(k,1,.3)}
// ---- som: vento, chuva e trovão feitos na hora, com ruído filtrado
let tpS=null,TPB=null;
function tpRuido(){if(TPB)return TPB;const n=AC.sampleRate*3|0;TPB=AC.createBuffer(1,n,AC.sampleRate);const a=TPB.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;return TPB}
function trovao(at,f){if(!AC||paused)return;const t=AC.currentTime+at,dur=f>.8?4.6:6,o=AC.createBufferSource(),lp=AC.createBiquadFilter(),g=AC.createGain();o.buffer=tpRuido();o.loop=true;lp.type='lowpass';lp.frequency.setValueAtTime(f>.8?900:220,t);lp.frequency.exponentialRampToValueAtTime(70,t+dur*.7);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.95*f,t+(f>.8?.03:.5));for(let i=1;i<9;i++){const u=i/9;g.gain.linearRampToValueAtTime(Math.max(.0001,f*(1-u)*(.35+Math.random()*.6)),t+dur*u)}g.gain.linearRampToValueAtTime(.0001,t+dur);o.connect(lp);lp.connect(g);g.connect(AC.destination);o.start(t,Math.random()*2);o.stop(t+dur+.1);
  // estalo seco do raio que cai perto
  if(f>.8){const c=AC.createBufferSource(),h=AC.createBiquadFilter(),q=AC.createGain();c.buffer=tpRuido();h.type='bandpass';h.frequency.value=1700;h.Q.value=.6;q.gain.setValueAtTime(.0001,t);for(const [a,v] of [[.01,.4],[.05,.08],[.08,.3],[.14,.05],[.19,.18],[.4,.0001]])q.gain.linearRampToValueAtTime(v,t+a);c.connect(h);h.connect(q);q.connect(AC.destination);c.start(t,Math.random()*2);c.stop(t+.5)}}
function tpSom(){if(!AC)return;const on=TMPO&&!paused&&(state==='count'||state==='race'||state==='done');if(!tpS){if(!on)return;const faz=(tipo,f,q)=>{const o=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();o.buffer=tpRuido();o.loop=true;b.type=tipo;b.frequency.value=f;b.Q.value=q;g.gain.value=0;o.connect(b);b.connect(g);g.connect(AC.destination);o.start(0,Math.random()*2);return{b,g}};tpS={v:faz('bandpass',420,1.1),c:faz('highpass',1500,.3),d:faz('lowpass',480,.4)}}
  const t=AC.currentTime,e=on&&PL?.45+.55*tpAberto(PL.s):0;tpS.v.g.gain.setTargetAtTime(on?(.03+.17*TMPO.vt)*e:0,t,.25);tpS.v.b.frequency.setTargetAtTime(on?300+520*TMPO.vt:300,t,.3);tpS.c.g.gain.setTargetAtTime(on?TMPO.chuva*.05:0,t,.3);tpS.d.g.gain.setTargetAtTime(on?TMPO.chuva*TMPO.chuva*.14:0,t,.3)}
// ---- quadro do tempo no alto da tela: fase, temperatura e uma biruta com o lado e a força do vento, visto de quem dirige
function tpHud(){const n=TPF[TMPO.fase][1]+' · '+Math.round(TMPO.temp)+'°C',mo=TMPO.molha>.3;ctx.fillStyle=TMPO.fase===5?'#7a1f2e':mo?'#1f4fb8':TMPO.fase?'#5a6a78':'#a8660f';ctx.fillRect(204,33,184,13);txt(n,284,36,7,'#fff','center',false);
  const a=Math.atan2(TMPO.vy,TMPO.vx)-cam.a-Math.PI/2,l=4+8*TMPO.vt*(PL?tpAberto(PL.s):1);ctx.save();ctx.translate(376,39.5);ctx.rotate(a);ctx.strokeStyle=TMPO.raj>.5?'#ffd23f':'#fff';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(-l/2,0);ctx.lineTo(l/2,0);ctx.lineTo(l/2-3,-2.6);ctx.moveTo(l/2,0);ctx.lineTo(l/2-3,2.6);ctx.stroke();ctx.restore()}
let rocket=0,FGAP=false,SEMP=false;const TPASSO=['Space','ShiftLeft','KeyC','KeyX','KeyE','ControlLeft'];
// janela perdeu o foco (Alt+Tab): o navegador não avisa que a tecla foi solta, e o kart seguia acelerando sozinho
addEventListener('blur',()=>{for(const k in keys)keys[k]=0;gpPrev={}});
const keys={},pressed={};
function kd(c){if(!keys[c])pressed[c]=1;keys[c]=1;audioInit()}function ku(c){keys[c]=0}
addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();if((e.ctrlKey||e.metaKey||e.altKey)&&/^Key/.test(e.code))return;kd(e.code)});
addEventListener('keyup',e=>ku(e.code));
document.querySelectorAll('#pad button').forEach(b=>{const k=b.dataset.k;b.addEventListener('pointerdown',e=>{e.preventDefault();kd(k);b.setPointerCapture(e.pointerId)});b.addEventListener('pointerup',()=>ku(k));b.addEventListener('pointercancel',()=>ku(k))});
cv.addEventListener('pointerdown',e=>{audioInit();const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*WL-OX,y=(e.clientY-r.top)/r.height*448;click(x,y)});
// configuração guardada no navegador: modo de tela (0 PC, 1 TV, 2 celular) e botões do controle
const MODES=['PC','TV','CELULAR'],GACT=[['ACELERAR','acc'],['FREAR','brk'],['PULO / DERRAPAGEM','hop'],['TURBO','item'],['PAUSA','pause']],GNAME=['X','BOLINHA','QUADRADO','TRIÂNGULO','L1','R1','L2','R2','SHARE','OPTIONS','L3','R3','CIMA','BAIXO','ESQUERDA','DIREITA','PS','TOUCHPAD'];
let CFG={mode:0,q:-1,pad:{acc:0,brk:2,hop:5,item:1,pause:9}};try{const c=JSON.parse(localStorage.getItem('lbk3-cfg')||'null');if(c){CFG.mode=c.mode|0;CFG.mset=!!c.mset;if(Array.isArray(c.aq))CFG.aq=c.aq;CFG.q=c.q??-1;Object.assign(CFG.pad,c.pad||{})}}catch(e){}
// modo de tela: enquanto a pessoa não escolher com ↑ ↓, o jogo descobre sozinho (TV pelo navegador, celular pela tela de toque)
function detMode(){try{const ua=navigator.userAgent||'';if(/Android ?TV|GoogleTV|Google TV|SmartTV|SMART-TV|Smart TV|HbbTV|Tizen|Web0S|webOS|NetCast|BRAVIA|AFT[A-Z]|CrKey|AndroidTV|; ?TV[;)]/i.test(ua))return 1;
  if(matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches)return 2}catch(e){}return 0}
if(!CFG.mset)CFG.mode=detMode();
function saveCfg(){try{localStorage.setItem('lbk3-cfg',JSON.stringify(CFG))}catch(e){}document.body.dataset.mode=MODES[CFG.mode];}
let MODE=CFG.mode,LITE=false,rT=0,frameN=0,AUTOQ=CFG.aq&&CFG.aq[0]===CFG.mode?CFG.aq[1]|0:-1,slowT=0,padName='',padSel=0,padWait=false,padBack='title',gpPrev={},gpBtn=[];
// controle (PlayStation, Xbox ou genérico): lê os botões a cada quadro e traduz para as teclas do jogo
function gpPoll(){let gp=null;try{for(const g of navigator.getGamepads?navigator.getGamepads():[])if(g&&g.connected){gp=g;break}}catch(e){}
  const G={};if(gp){if(!padName){padName=gp.id.replace(/\s*\(.*$/,'').slice(0,26)||'CONTROLE';audioInit()}
    const b=i=>!!(gp.buttons[i]&&(gp.buttons[i].pressed||gp.buttons[i].value>.5)),ax=gp.axes[0]||0,ay=gp.axes[1]||0,P=CFG.pad,race=state==='race'||state==='count';
    const nb=gp.buttons.map((x,i)=>b(i));if(padWait){for(let i=0;i<nb.length;i++)if(nb[i]&&!gpBtn[i]){const ka=GACT[padSel][1];for(const q in CFG.pad)if(CFG.pad[q]===i)CFG.pad[q]=CFG.pad[ka];CFG.pad[ka]=i;padWait=false;saveCfg();sfx('item')}gpBtn=nb;return}gpBtn=nb;
    if(b(14)||ax<-.4)G.ArrowLeft=1;if(b(15)||ax>.4)G.ArrowRight=1;
    if(race){const liv=i=>b(i)&&!Object.values(P).includes(i);if(b(P.acc)||liv(7))G.ArrowUp=1;if(b(P.brk)||liv(6))G.ArrowDown=1;if(paused&&b(8))G.Escape=1;if(b(P.hop))G.Space=1;if(b(P.item))G.KeyX=1;if(b(P.pause))G.KeyP=1}
    else{if(b(12)||ay<-.5)G.ArrowUp=1;if(b(13)||ay>.5)G.ArrowDown=1;if(P.acc!==1&&b(P.acc)||b(0)||b(9))G.Enter=1;if(b(3))G.KeyC=1;if(b(1)&&(state==='perfil'||state==='pad'||state==='net'||state==='title'||state==='rank'||state==='recs'||state==='cmenu'||state==='camp'||state==='circ'||state==='ccsel'||state==='select'||state==='tt'))G.Escape=1}}
  else padName='';
  for(const k in G)if(!gpPrev[k])kd(k);for(const k in gpPrev)if(!G[k])ku(k);gpPrev=G}
function padScreen(){ctx.fillStyle='#16143a';ctx.fillRect(-OX,0,WL,448);txt('CONTROLES',256,26,22,'#ffd23f','center');
  txt(padName?'CONTROLE: '+padName.toUpperCase():'NENHUM CONTROLE: LIGUE E APERTE UM BOTÃO',256,66,7,padName?'#9fe8a8':'#ff9a8a','center');
  GACT.forEach(([lb,key],i)=>{const y=104+i*40,on=i===padSel;ctx.fillStyle=on?'rgba(255,210,63,.18)':'rgba(10,8,40,.6)';ctx.fillRect(56,y-8,400,30);if(on){ctx.strokeStyle='#ffd23f';ctx.lineWidth=2;ctx.strokeRect(56,y-8,400,30)}
    txt(lb,70,y,9,'#fff','left');const v=CFG.pad[key];txt(on&&padWait?'APERTE UM BOTÃO...':(GNAME[v]||'BOTÃO '+v),442,y,9,on&&padWait?'#ff9a8a':'#8fe0ff','right')});
  txt('DIREÇÃO: SETAS OU ANALÓGICO ESQUERDO · R2 ACELERA · L2 FREIA',256,318,6,'#cfe0ff','center');
  txt('↑ ↓ ESCOLHE · ENTER TROCA O BOTÃO · D VOLTA AO PADRÃO',256,350,7,'#fff','center');txt('ESC OU C PARA VOLTAR',256,376,8,'#ffd23f','center');
  txt('TECLADO: ↑ ACELERA · ↓ FREIA · ESPAÇO PULA · X TURBO · P PAUSA',256,410,6,'#b9b3ff','center')}
function padStep(){if(padWait){if(hit('Escape'))padWait=false;padScreen();return}
  if(hit('ArrowUp')){padSel=(padSel+GACT.length-1)%GACT.length;sfx('item')}if(hit('ArrowDown')){padSel=(padSel+1)%GACT.length;sfx('item')}
  if(hit('KeyD')){CFG.pad={acc:0,brk:2,hop:5,item:1,pause:9};saveCfg();sfx('item')}
  if(hit('Enter')||hit('NumpadEnter')){padWait=true;gpBtn=gpBtn.map(()=>true)}
  if(hit('Escape')||hit('KeyC')){state=padBack;for(const k in pressed)pressed[k]=0}padScreen()}
function openPad(){if(state==='load'||state==='loading'||state==='pad')return;if(state==='race'||state==='count'){if(NET){msg='CONTROLES: SÓ NO MENU';msgT=2;return}paused=true}padBack=state;state='pad';padWait=false}
window.lbkPad=()=>{audioInit();if(state==='pad'){state=padBack}else openPad()};
// qualidade: ALTA por padrão no PC, LEVE na TV e no celular (Q troca e fica guardado); no automático o jogo baixa sozinho se pesar
if(window.R3D)R3D.baixa=function(){if(CFG.q>=0)return false;const q=qual();if(q===2)return false;AUTOQ=q===1?0:2;CFG.aq=[MODE,AUTOQ];saveCfg();LITE=false;setQ(AUTOQ);return true};
function qual(){return CFG.q>=0?CFG.q:AUTOQ>=0?AUTOQ:(MODE===0?1:2)}
function fitW(){try{const fs=!!(document.fullscreenElement||document.webkitFullscreenElement);let w=512;
  if(fs||MODE===1||(MODE===2&&innerWidth>innerHeight)){const ar=fs?screen.width/screen.height:innerWidth/Math.max(1,innerHeight-(MODE===1?70:0));w=Math.max(512,Math.min(800,Math.round(448*ar/4)*4))}setW(w)}catch(e){}}
window.addEventListener('resize',()=>fitW());document.addEventListener('fullscreenchange',()=>setTimeout(fitW,60));document.addEventListener('webkitfullscreenchange',()=>setTimeout(fitW,60));
function fullScr(){const el=document.getElementById('stage')||cv;try{if(document.fullscreenElement||document.webkitFullscreenElement)(document.exitFullscreen||document.webkitExitFullscreen).call(document);else{(el.requestFullscreen||el.webkitRequestFullscreen).call(el);try{screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}}catch(e){}}
window.lbkFull=fullScr;
const hit=c=>{if(pressed[c]){pressed[c]=0;return true}return false};
const ok=()=>hit('Enter')||hit('Space')||hit('KeyX')||hit('NumpadEnter');

function itemRoll(k){const p=k.place;const r=rnd();if(p<=2)return r<.65?2:r<.85?3:1;if(p<=5)return r<.4?1:r<.7?3:2;return r<.6?1:r<.85?3:2}

// ---- turbo (só no Kart 3D)
const TBN=3,TBT=2.8,TBV=.24;
function turboGo(k){if(!(k.tb>0)||k.tt>0||state!=='race'||k.fin||k.dq||k.spin>0||QL)return false;k.tb--;k.tt=TBT;if(k===PL){treme1(3);e1Fez('t');sfx('boost');msg=k.tb===1?'RESTA 1 TURBO':k.tb?'':'TURBO FINAL!';msgT=1.1}return true}
function turboStep(k,dt){if(k.tt>0){k.tt=Math.max(0,k.tt-dt);const u=TBT-k.tt;k.tp=k.spin>0?0:Math.max(0,Math.min(1,u/.35,k.tt/1));if(k.tt<=0)k.tp=0}else k.tp=0}
// rival: há reta (ou curva que dá para fazer com turbo) até o fim do efeito? sobra = quanto do turbo precisa caber nela
function turboReta(k,vm,sobra){const v=Math.max(k.v,vm*.8)*(1+TBV*.8),d=v*TBT*sobra,AL=GRIP*.8*(RAIN?1-.45*wetAt(k.s):1);if(P2P&&k.s+d>L-20)return false;for(let s=0;s<d;s+=6){const i=Math.floor(((k.s+s)%L+L)%L/DS)%N;if(Math.abs(KR[i])*v*v>AL||HWA[i]<2.4)return false}return !PUD.some(p=>{const e=((p.s-k.s)%L+L)%L;return e<d&&Math.abs(p.d-k.d)<p.r+1.2})}
function turboIA(k,vm){if(!k.ai||!(k.tb>0)||k.tt>0||k.fin||state!=='race'||k.v<vm*.6||k.drift)return;const T=LF*LAPS,u=k.prog/T,q=TBN-k.tb;if(!k.tq)k.tq=[.03+rnd()*.22,.32+rnd()*.25,.62+rnd()*.24];
  k.tw=(k.tw||0)-1;if(k.tw>0)return;k.tw=6;const perto=KARTS.some(o=>o!==k&&!o.dq&&Math.abs(o.prog-k.prog)<22);if(u<Math.max(.015,k.tq[q]-(perto?.08:0)))return;const atraso=u-k.tq[q];if(turboReta(k,vm,atraso>.12||u>.86?.6:atraso>.05?.8:1))turboGo(k)}
// ---- placa da próxima curva
// curvas pela linha do centro da pista: ângulo total, sentido e o menor raio do traçado ideal (KR), que dá a velocidade segura
let CVS=null,CVK=null;
function curvas(){if(CVK===KR&&CVS)return CVS;CVK=KR;const H=new Float32Array(N),n=N,j=Math.max(2,Math.round(5/DS)),q=[];for(let i=0;i<n;i++){const a=P2P?Math.max(0,i-j):(i-j+n)%n,b=P2P?Math.min(n-1,i+j):(i+j)%n;H[i]=adiff(Math.atan2(TNY[b],TNX[b]),Math.atan2(TNY[a],TNX[a]))/(2*j*DS)}
  let i0=0;if(!P2P)for(let i=0;i<n;i++)if(Math.abs(H[i])<.002){i0=i;break}let c=null;for(let u=0;u<n;u++){const i=(i0+u)%n,s=(i0+u)*DS,h=H[i],sg=Math.abs(h)>1/140?Math.sign(h):0;if(sg){if(c&&c.g===sg&&s-c.b<14){c.b=s;c.A+=Math.abs(h)*DS}else{c={a:s,b:s,g:sg,A:Math.abs(h)*DS,k:0};q.push(c)}c.k=Math.max(c.k,Math.abs(KR[i]))}}
  const R=q.filter(e=>e.A>.24).map(e=>({a:e.a,b:e.b,g:e.g,A:e.A,v:Math.sqrt(GRIP*.85/Math.max(e.k,1e-4))})),S=[];
  for(let i=0;i<R.length;i++){const e=R[i],f=R[i+1];if(f&&f.g===-e.g&&f.a-e.b<22&&e.A<1.5&&f.A<1.5&&f.b-e.a<150){let o=f;while(R[i+2]&&R[i+2].g===-o.g&&R[i+2].a-o.b<22&&R[i+2].A<1.5&&R[i+2].b-e.a<190){o=R[i+2];i++}S.push({...e,b:o.b,v:Math.min(e.v,f.v,o.v),t:'chi'});i++}else S.push({...e,t:e.A>2.3?'ret':'c'})}
  return CVS=S.map(e=>({...e,a:P2P?e.a:e.a%L,len:e.b-e.a}))}
let CVA=0,CVL=null;
function curvaProx(){const vm=CC[cc].v*(CIR.vmul?CIR.vmul[cc]:1),v=Math.max(PL.v,8),al=Math.max(60,v*3.4);let m=null;for(const c of curvas()){let d=c.a-PL.s;if(!P2P){if(d<-L/2)d+=L;if(d>L/2)d-=L}if(d>al||d<-Math.min(12,c.len*.4))continue;if(c.t!=='ret'&&c.v>vm*1.12&&c.A<.6)continue;if(P2P&&c.a>S0+LF)continue;if(!m||d<m.d)m={c,d}}
  if(!m)return null;const p=m.c.v/vm,c=m.c;return{c,d:Math.max(0,m.d),n:c.t==='ret'||p<.5?2:p<.78?1:0}}
function curvaHud(){let m=null;if(!PL.fin&&!PL.dq&&(state==='race')&&!(PL.stopT>30)&&Math.cos(adiff(PL.m,Math.atan2(TNY[PL.idx],TNX[PL.idx])))>0)m=curvaProx();CVA+=((m?1:0)-CVA)*.2;if(m)CVL=m;if(CVA<.03||!CVL)return;const {c,d,n}=CVL,g=c.g,per=n===2;
  ctx.save();ctx.globalAlpha=CVA;const pis=per&&(time*5|0)&1;
  const lado=g>0?'À DIREITA':'À ESQUERDA',t=c.t==='chi'?'CHICANE':c.t==='ret'?'RETORNO':per?'CURVA PERIGOSA':n===1?'CURVA FECHADA':'CURVA',dd=Math.ceil(d/10)*10,s2=lado+(dd>0?'  ·  '+dd+' m':'');
  // placa à esquerda e texto à direita, logo abaixo do nome da rua
  ctx.font='800 17px '+FPOS;let w=ctx.measureText(t).width;ctx.font='700 13px '+FPOS;w=Math.max(w,ctx.measureText(s2).width);ctx.translate(256-(w+16)/2,WIN||CIR.wx&&rainK>.3?77:63);
  ctx.fillStyle=per?'rgba(150,20,14,.86)':'rgba(12,14,30,.72)';ctx.beginPath();ctx.roundRect(0,-20,w+42,40,5);ctx.fill();ctx.fillStyle='#fff';ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.font='800 17px '+FPOS;ctx.fillText(t,32,-2);ctx.font='700 13px '+FPOS;ctx.fillStyle='rgba(255,255,255,.85)';ctx.fillText(s2,32,13);ctx.scale(.88,.88);
  // placa de advertência brasileira: losango amarelo de borda preta
  ctx.save();ctx.rotate(Math.PI/4);ctx.fillStyle='#14120c';ctx.beginPath();ctx.roundRect(-23,-23,46,46,5);ctx.fill();ctx.fillStyle=pis?'#ff8a2a':'#ffc91f';ctx.beginPath();ctx.roundRect(-21,-21,42,42,4);ctx.fill();ctx.strokeStyle='#14120c';ctx.lineWidth=1.6;ctx.beginPath();ctx.roundRect(-18.5,-18.5,37,37,3);ctx.stroke();ctx.restore();
  ctx.save();ctx.scale(g,1);ctx.strokeStyle=ctx.fillStyle='#14120c';ctx.lineWidth=5;ctx.lineCap='butt';ctx.lineJoin='round';ctx.beginPath();let e;
  if(c.t==='chi'){ctx.moveTo(-6,17);ctx.lineTo(-6,9);ctx.bezierCurveTo(-6,2,7,4,7,-3);ctx.lineTo(7,-7);e=[7,-8,0]}
  else if(c.t==='ret'){ctx.moveTo(-8,15);ctx.lineTo(-8,-4);ctx.arc(0,-4,8,Math.PI,0);ctx.lineTo(8,3);e=[8,3,Math.PI]}
  else if(c.A>1.15){ctx.moveTo(-6,15);ctx.lineTo(-6,-1);ctx.quadraticCurveTo(-6,-6,-1,-6);ctx.lineTo(3,-6);e=[3,-6,Math.PI/2]}
  else{ctx.moveTo(-5,16);ctx.lineTo(-5,8);ctx.quadraticCurveTo(-5,0,3,-6);e=[4,-7,.8]}
  ctx.stroke();ctx.translate(e[0],e[1]);ctx.rotate(e[2]);ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(7,1);ctx.lineTo(-7,1);ctx.fill();ctx.restore();
  ctx.restore()}
// ---- posição do jogador, em fonte de placar de corrida
const FPOS='"Barlow Condensed","Arial Narrow",sans-serif';try{for(const f of ['italic 800 60px','700 13px'])document.fonts.load(f+' "Barlow Condensed"')}catch(e){}
function posHud(HL,p){ctx.save();ctx.textBaseline='alphabetic';ctx.textAlign='left';ctx.shadowColor='rgba(0,0,0,.75)';ctx.shadowBlur=6;ctx.shadowOffsetY=2;ctx.fillStyle=p===1?'#ffd23f':'#fff';ctx.font='italic 800 74px '+FPOS;ctx.fillText(p,HL+18,428);const w=ctx.measureText(p).width;ctx.font='italic 800 30px '+FPOS;ctx.fillText('º',HL+21+w,397);ctx.font='italic 700 22px '+FPOS;ctx.fillStyle='rgba(255,255,255,.8)';ctx.fillText('/ '+KARTS.length,HL+26+w,427);ctx.restore()}
function useItem(k){turboGo(k);return;const it=k.item;if(!it||k.roul>0)return;k.item=0;
  if(it===1){k.boost=1.6;if(k===PL)sfx('boost')}
  if(it===2){const p={id:(NET?NET.myId:0)*1e6+(++netSeq),x:k.x-Math.cos(k.a)*1.8,y:k.y-Math.sin(k.a)*1.8,o:k,t:.5};PEELS.push(p);if(NET)netEv({e:'peel',id:p.id,x:p.x,y:p.y,o:KARTS.indexOf(k)});if(k===PL)sfx('drop')}
  if(it===3){const p={id:(NET?NET.myId:0)*1e6+(++netSeq),x:k.x+Math.cos(k.a)*1.8,y:k.y+Math.sin(k.a)*1.8,a:k.a,v:Math.max(44,k.v+16),life:3.5,o:k,idx:k.idx,d:0};SHOTS.push(p);if(NET)netEv({e:'shot',id:p.id,x:p.x,y:p.y,a:p.a,v:p.v,o:KARTS.indexOf(k),idx:p.idx});if(k===PL)sfx('shoot')}}
function spinOut(k){if(k.spin>0)return;k.spin=1.1;k.drift=0;k.dc=0;k.boost=0;if(k===PL)sfx('spin')}


// ---- saúde do kart (só no Kart 3D)
function dano(k,q,f,z){// z = parte atingida: 0 frente, 1 direita, 2 traseira, 3 esquerda
 if(k.net||k.sim||k.fin||k.dq||state!=='race'||!(k.sd>0))return;let t=0;
  if(q==='muro'){if(f<2.5)return;if(time>=(k.dtM||0)){k.dtM=time+2.5;k.dtV=0}const b=Math.min(.12,.01+(f-2.5)*.0055);t=b-k.dtV;if(t<=0)return;k.dtV=b}
  else if(q==='fora'){if(time<(k.dtF||0))return;k.dtF=time+4;t=.03+Math.min(.02,Math.max(0,f-10)*.0007)}
  else if(q==='tras'){if(time<(k.dtK||0))return;k.dtK=time+1;t=Math.min(.04,.003+Math.max(0,f-1.5)*.0025)}
  else{if(time<(k.dtK||0))return;k.dtK=time+1;t=.005+Math.min(.015,Math.max(0,Math.abs(f)-3)*.002)*(f<0?.3:1)}
  if(q!=='fora'&&Math.abs(f)>4&&time>(k.pbT||0)){k.pbT=time+2;pubEv('susto',k.x,k.y,q==='muro'?38:30,1.8,.7)}t*=DCC[cc]*PESO;const a=k.sd;k.sd=Math.max(0,a-t);if(z>=0)k.pz[z]=Math.min(1,k.pz[z]+t*3.2);if(k===PL){SDZ=z??-1;SDF=1;SDQ+=a-k.sd;const av=a>0&&k.sd<=0?'TRASEIRA SOLTA!':a>=.25&&k.sd<.25?'KART MUITO AVARIADO':a>=.5&&k.sd<.5?'CONTROLE RUIM':a>=.75&&k.sd<.75?'KART AVARIADO':'';if(av){msg=av;msgT=2;sfx('beep')}}}
// batida de lado: quanto cada um foi para cima do outro (n = direção de a para b)
function danoLado(a,b,nx,ny){const va=(Math.cos(a.m)*nx+Math.sin(a.m)*ny)*a.v,vb=-(Math.cos(b.m)*nx+Math.sin(b.m)*ny)*b.v,f=Math.max(0,va+vb);const za=Math.sin(adiff(Math.atan2(ny,nx),a.a))>0?1:3,zb=Math.sin(adiff(Math.atan2(-ny,-nx),b.a))>0?1:3;dano(a,'lado',va>=vb?f:-f,za);dano(b,'lado',vb>va?f:-f,zb)}
// Erros dos rivais (pedido de Jader, 27 dez): de tempos em tempos um rival passa do ponto, abre demais e vai para a beira,
// como uma pessoa. O estrago vem da mesma física e das mesmas regras do jogador. ERI = segundos entre erros em 50, 100 e 150cc.
// Equilíbrio: erram mais com alguém colado e quando estão mais inteiros que o jogador; menos quando estão muito avariados.
const ERI=[46,54,62];
function erroIA(k,dt){if(!k.ai||k.sim||k.fin||QL||state!=='race'||raceT<8)return 0;if(k.eT>0){k.eT-=dt;return k.eL}
  if(k.eN==null)k.eN=.3+rnd()*1.4;let hs=0,hn=0,perto=0;for(const o of KARTS){if(!o.ai&&!o.dq){hs+=o.sd;hn++}if(o!==k&&!o.dq&&Math.abs(o.prog-k.prog)<9)perto=1}
  const eq=hn?clamp(1+(k.sd-hs/hn)*1.6,.6,2):1;k.eN-=dt/ERI[cc]*eq*(1+.4*perto)*(1+(.97-k.skill)*9)*(k.sd<.3?.45:1);
  if(k.eN<=0&&k.v>12){k.eN=.5+rnd();k.eT=.6+rnd()*.6;const c=KR[(k.idx+Math.round(k.v*.8/DS))%N];k.eL=Math.abs(c)>.008?-Math.sign(c):(k.d>=0?1:-1)}return k.eT>0?k.eL:0}
const DCC=[.4,.7,1],PESO=.5;let SDF=0,SDQ=0,SDZ=-1;
// batida em muro ou árvore: a parte do kart virada para o obstáculo (nx,ny)
function parte(k,nx,ny){const a=adiff(Math.atan2(ny,nx),k.a);return Math.abs(a)<.7?0:Math.abs(a)>2.4?2:a>0?1:3}
// cor da saúde (f = estrago de 0 a 1): verde em 100%, amarelo em 60%, vermelho em 20% e preto (vazio) perto de 0%
const CSD=[[0,'#35d04f'],[.4,'#ffd23f'],[.8,'#ff2e20'],[.96,'#121216'],[1,'#121216']];
function corDano(f){let i=0;while(i<3&&f>CSD[i+1][0])i++;const u=clamp((f-CSD[i][0])/(CSD[i+1][0]-CSD[i][0]),0,1),h=(x,j)=>parseInt(x.slice(j,j+2),16);return 'rgb('+[1,3,5].map(j=>Math.round(h(CSD[i][1],j)+(h(CSD[i+1][1],j)-h(CSD[i][1],j))*u)).join()+')'}
// visor em cima da posição: kart visto de cima, porcentagem e os três turbos.
// Inteiro só na largada e quando algo muda (batida ou turbo); some sozinho 4 s depois.
// Abaixo de 40% fica sempre o desenho pequeno do kart com a luz de alerta piscando; em 0% a luz não apaga mais
let VSF=0,VSA=0,VSM=0,VST=0,VSQ=1;
function visor(HL){const dt=Math.min(.1,Math.max(0,time-VST));VST=time;if(PL.dq)return;const h=PL.sd;if(SDF>0)SDF-=dt;else SDQ=0;
  if(state==='count'||state==='race'&&raceT<4||PL.tt>0||h!==VSQ)VSF=time+(state==='count'?1:4);if(VSF>time+5)VSF=0;VSQ=h;
  const quer=VSF>time&&!PL.fin?1:0;VSA+=clamp(quer-VSA,-dt*3,dt*8);const al=h<.4&&state!=='count'&&!PL.fin;VSM+=clamp((al?1:0)-VSM,-dt*3,dt*4);if(VSA<.02&&VSM<.02)return;
  const W0=QL?86:131,W=VSM>.02?37+(W0-37)*VSA:W0,H=50,ruim=h<.25,pis=(time*(ruim?3:9)|0)&1;ctx.save();ctx.globalAlpha=Math.max(VSA,VSM*.85);ctx.translate(HL+12,QL||TTM&&TTS?290:318);ctx.scale(.84,.84);
  ctx.fillStyle='rgba(8,10,40,.55)';ctx.beginPath();ctx.roundRect(0,0,W,H,6);ctx.fill();if(ruim&&pis||SDF>.7){ctx.strokeStyle='#ff4a34';ctx.lineWidth=2;ctx.stroke()}
  const R=(x,y,w,q,c,r,b)=>{ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y-1,w,q,r||2);ctx.fill();if(b){ctx.strokeStyle=h<.25?'rgba(255,255,255,.85)':'rgba(255,255,255,.3)';ctx.lineWidth=.9;ctx.stroke()}},rd=h<.05?'#4a4c58':h<.5?'#ff9a80':'#d9dde6',tr=h<.5?Math.sin(time*14)*(.5-h)*3:0,
    cz=i=>SDF>.45&&SDZ===i&&(time*12|0)&1?'#fff':corDano(Math.max(1-h,Math.min(.8,PL.pz[i])));
  // rodas (balançam quando a suspensão está ruim), eixos, laterais, corpo, frente, traseira, banco
  R(9,12,18,2,'#8a90a0');R(8,38,20,2,'#8a90a0');for(const [x,y,w,q,g] of [[5,8,5,9,1],[26,8,5,9,-1],[3,33,6,11,-1],[27,33,6,11,1]])R(x+tr*g,y,w,q,rd,1.5);
  R(6,19,5,12,cz(3),2,1);R(25,19,5,12,cz(1),2,1);R(12,8,12,34,corDano(1-h),3,1);
  // de 65% para baixo o bico e a traseira entortam, a traseira mais
  const td=clamp(1-h/.65,0,1),tor=(x,y,a,f)=>{ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.translate(-x,-y);f();ctx.restore()};tor(18,5,-td*.16,()=>R(7,3,22,5,cz(0),2.5,1));tor(18,45,td*.34,()=>{R(8,44-td*3,20-td*9,4,cz(2),2,1);if(td>.3)R(18+td*3,44-td*5,10-td*3,4,cz(2),1.5,1)});R(14,22,8,11,'rgba(8,10,30,.75)',3);
  // luz de alerta no canto do desenho
  if(VSM>.02){const lz=h<=0?.8+.2*Math.sin(time*4):(time*2.6%1)<.5?1:.12;ctx.save();ctx.globalAlpha*=VSM;const gr=ctx.createRadialGradient(32,3,1,32,3,13);gr.addColorStop(0,'rgba(255,60,40,'+.85*lz+')');gr.addColorStop(1,'rgba(255,60,40,0)');ctx.fillStyle=gr;ctx.fillRect(19,-10,26,26);ctx.beginPath();ctx.arc(32,3,4.6,0,7);ctx.fillStyle=lz>.5?'#ff3a28':'#5c1712';ctx.fill();ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=1.1;ctx.stroke();ctx.restore()}
  ctx.globalAlpha=VSA;if(VSA<.02){ctx.restore();return}
  ctx.textBaseline='alphabetic';ctx.textAlign='left';ctx.fillStyle=h>.2?corDano(1-h):'#ff5a48';ctx.font='800 22px '+FPOS;ctx.fillText(Math.ceil(h*100)+'%',37,24);if(RPF>0&&RPQ>=.005){RPF-=dt;ctx.fillStyle='#5cf09a';ctx.font='700 15px '+FPOS;ctx.fillText('+'+Math.max(1,Math.round(RPQ*100))+'%',37,40)}else if(SDF>0&&SDQ>=.005){ctx.fillStyle='#ff8a6a';ctx.font='700 15px '+FPOS;ctx.fillText('-'+Math.max(1,Math.round(SDQ*100))+'%',37,40)}else{ctx.font='700 12px '+FPOS;ctx.fillStyle='rgba(255,255,255,.75)';ctx.fillText('SAÚDE',37,39)}
  // cilindros de turbo: cheio azul, em uso laranja esvaziando, usado vazio
  if(!QL){for(let i=0;i<TBN;i++){const x=87+i*14,cheio=i<PL.tb,uso=i===PL.tb&&PL.tt>0;R(x+3,4,4,4,cheio||uso?'#dfe5f0':'#5a5f74',1);R(x,8,10,26,'rgba(255,255,255,.16)',3);const f=cheio?1:uso?PL.tt/TBT:0;if(f>.03)R(x+1,9+24*(1-f),8,24*f,uso?'#ffa02e':'#38b6ff',2.5)}
    ctx.fillStyle='rgba(255,255,255,.75)';ctx.font='700 12px '+FPOS;ctx.textAlign='center';ctx.fillText("TURBO",106,45)}
  ctx.restore()}

// ---- faixa de reparo (scripts/reparo.js)
const RPK=2400,RPL=24,RPW=1.35,RPG=.25,RPS=.62,RPT=1.2;let REP=[],RPF=0,RPQ=0;
function repEvita(){const Z=[[S0-110,S0+130]],j=(a,b)=>Z.push([a,b]);if(P2P)j(D.fin-120,D.fin+400);
  if(DV&&DV.br)for(const f of DV.f||[])j(f.i0*DS-90,f.i1*DS+60);if(CIR.obras)for(const v of CIR.obras.z)for(const z of v)j((z.a??z.s)-60,(z.b??z.s)+40);
  for(const s of CIR.salto||[])j(s-50,s+70);for(const b of CIR.bump||[])j(b[0]-40,b[1]+50);for(const h of CIR.hump||[])j(h[0]-20,h[3]+20);
  if(CIR.temp){const t=TMPO;TMPO={al:[]};const p=PUD;PUD=[];tpBaixadas();for(const q of TMPO.al)j(q.a-60,q.b+40);TMPO=t;PUD=p}return Z}
function repPronto(){REP=[];if(!RL)return;const Z=repEvita(),T=(CIR.traf||[]).map(t=>[t[0]-20,t[1]+20]),W=[...(CIR.susto||[]),...(CIR.areia||[]),...(CIR.flut||[])],n=Math.max(1,Math.round(L/RPK)),
  den=(z,s)=>z.some(([a,b])=>[s,s-L,s+L].some(q=>q+RPL>a&&q<b)),I=s=>idxOf(P2P?clamp(s,0,L-2):(s+L*2)%L);
  for(let j=0;j<n;j++){const alvo=S0+(j+.5)*L/n;let m=null;
    for(let e=-L/n*.42;e<L/n*.42;e+=4){const s=P2P?alvo+e:(alvo+e+L)%L;if(P2P&&(s<150||s>L-200)||s+RPL>L-6||den(Z,s))continue;
      let k=0,h=99,r=0,c=0,ld=0;for(let u=-36;u<=RPL+30;u+=2){const i=I(s+u);k=Math.max(k,Math.abs(K[i]));if(u>=-6&&u<=RPL+4){h=Math.min(h,HWA[i]);r+=RL[i];c++}if(u>=0&&u<=RPL)ld=Math.max(ld,Math.abs(SLP[i]))}
      if(h<3.3)continue;r/=c;const sd=r>0?-1:1,d=sd*(h-.85-RPW);if(REP.some(o=>Math.abs(((o.s-s+L*1.5)%L)-L/2)<700))continue;
      const q=k*900+Math.abs(e)/L*n*4+(Math.abs(d-r)<2.2?3:0)+(den(T,s)?8:0)+(den(W,s)?4:0)+ld*20+(onGrv(s)?4:0);if(!m||q<m.q)m={q,s,d,k}}
    if(m)REP.push({s:m.s,d:m.d,l:RPL,w:RPW,k:m.k})}
  REP.sort((a,b)=>a.s-b.s);if(window.R3D&&R3D.on&&R3D.reparo)R3D.reparo(REP)}
function repPerto(s){return REP.some(o=>Math.abs(((o.s+RPL/2-s+L*1.5)%L)-L/2)<45)}
function repDist(o,s){return((o.s-s+L*1.5)%L)-L/2}
function repPasso(k,dt){if(k.sim||k.net||QL||state!=='race'||k.fin||k.dq||!REP.length)return;
  if(k.rpG>0){const g=Math.min(k.rpG,dt*.5,1-k.sd);k.rpG=g>0?k.rpG-g:0;k.sd=Math.min(1,k.sd+g);for(let i=0;i<4;i++)k.pz[i]=Math.max(0,k.pz[i]-g*3.2);if(k===PL){RPF=1.6;RPQ+=g;SDF=0}}
  if(k.rpT>0){k.rpT-=dt;const m=CC[cc].v*(CIR.vmul?CIR.vmul[cc]:1)*RPS;if(k.v>m)k.v=Math.max(m,k.v-34*dt)}
  for(let j=0;j<REP.length;j++){const o=REP[j],e=-repDist(o,k.s);if(k.rpU===j){if(e<-3||e>o.l+25)k.rpU=-1;continue}
    if(e<0||e>o.l||Math.abs(k.d-o.d)>o.w+.35||(k.hz||0)>.05||k.alt&&k.sep)continue;const g=Math.min(RPG,1-k.sd);k.rpU=j;if(g<.01)continue;
    k.rpG=g;k.rpT=RPT*g/RPG;dust(k,.4);if(k===PL){RPQ=0;sfx('reparo');e1Fez('r')}}}
// rivais avariados vão para a faixa; quem disputa mais arrisca mais
function repD(k,ja,x){if(!REP.length||k.sim||k.fin||QL||state!=='race'||k.alt&&k.sep||k.sd>.72-.25*rvE(k).agr)return x;
  for(let j=0;j<REP.length;j++){const o=REP[j],e=repDist(o,k.s);if(k.rpU!==j&&e<62&&e>-o.l*.6)return o.d}return x}
function repMini(m){for(const o of REP){const p=ptAt(o.s+o.l/2,0),x=(p[0]-m.x0)*m.sc,y=(p[1]-m.y0)*m.sc;ctx.fillStyle='#0c3a22';ctx.fillRect(x-5,y-5,10,10);ctx.fillStyle='#3df08a';ctx.fillRect(x-4,y-1.5,8,3);ctx.fillRect(x-1.5,y-4,3,8)}}
function physics(k,inp,dt){
  repPasso(k,dt);
  turboStep(k,dt);
  const vm=CIR.vmul?CIR.vmul[cc]:1,vmax0=CC[cc].v*vm*(k.ai?k.skill*k.rub*DIF[cc].v:1);
  // pulo
  k.hv-=(k.voo?17:30)*dt;k.hz=Math.max(0,k.hz+k.hv*dt);if(k.hz===0){k.hv=0;if(k.voo)pousa(k)}
  if(CIR.salto&&k.hz===0&&k.spin<=0){const sj=k.s,sa=k.lsj;if(sa!==undefined&&k.v>13)for(const c of CIR.salto)if(sa<c&&sj>=c&&sj-sa<15)decola(k);k.lsj=sj}
  if(k.voo&&k.hz>0)inp={acc:false,brk:false,st:0,hop:false,hopP:false};
  if(k.ai&&!k.fin||k.fin&&!P2P){if(Math.abs(k.v)<2&&k.spin<=0)k.stuck=(k.stuck||0)+dt;else k.stuck=0;if(k.stuck>(rvOn(k)?5:1.5)){const p=ptAt(k.s+3,clamp(RL[k.idx]+k.lane,-3,3));k.x=p[0];k.y=p[1];k.a=k.m=Math.atan2(TNY[k.idx],TNX[k.idx]);k.v=4;k.stuck=0}}
  if(k.spin>0){k.spin-=dt;k.a+=13*dt;k.v*=Math.pow(.25,dt);moveK(k,dt);return}
  const pr=proj(k.x,k.y,k.idx);const off=Math.abs(pr.d)>HWA[pr.i]+.4&&!k.boca;
  let vmax=vmax0*(off?.55:1)+(k.boost>0?(vm>1?6:8):0);const TP=k.tp||0,DN=1-(k.sd??1),SP=Math.max(0,DN*2-1);vmax*=1-.09*DN;k.foraT=off?(k.foraT||0)+dt:0;if(!off)k.foraC=0;else if(!k.foraC&&k.foraT>=.5&&k.v>10){k.foraC=1;dano(k,'fora',k.v)}k.eraFora=off;
  // vácuo: colado atrás de outro kart, ganha um pouco de velocidade para ultrapassar
  const sl=SLP[pr.i]*(Math.cos(adiff(k.m,Math.atan2(TNY[pr.i],TNX[pr.i])))>=0?1:-1);
  // lomba: subindo o kart perde força, descendo ganha
  vmax*=clamp(1-sl*(CIR.sk||1.7),.76,CIR.dmax||1.16);
  if(CIR.hw2&&HWA[pr.i]>6.5&&!off)vmax*=1.06;if(k.sep&&CIR.dvv)vmax*=CIR.dvv[k.dvq][cc];
  if(TP)vmax+=vmax0*TBV*TP*clamp(1-sl*5,.5,1.4)*(off?.25:1);
  if(CIR.bump){if(k.hz===0&&k.ls!==undefined)for(const [a,b] of CIR.bump){const c=(a+b)/2;if(k.ls<c&&pr.s>=c&&pr.s-k.ls<15&&k.v>17){k.hv=Math.min(7,(k.v-15)*.5);k.hz=.01;if(k===PL)sfx('hop')}}k.ls=pr.s}
  if(k===PL&&k.fin&&CIR.party&&k.place<=3)vmax=Math.min(vmax,7.5);
  if(RAIN){const w0=wetAt(k.s);if(w0>0)vmax*=1-w0*(k.ai?.1:.05)} // BR-386: até 180 km/h
  if(TMPO){vmax*=tpFrente(k);tpAlaga(k,vmax0,dt)}
  if(k===PL){const z=sl>.045?1:sl<-.045?-1:0;if(z||Math.abs(sl)<.01)k.slz=z;
    if(CIR.hump){const b=(HMP||ELV)[pr.i]>2;if(b&&!k.onB){msg=CIR.humpNs?(CIR.humpNs[CIR.hump.findIndex(h=>pr.s>=h[0]-12&&pr.s<=h[3]+12)]||''):CIR.humpN?(pr.s<(CIR.hump[0][3]+CIR.hump[1][0])/2?CIR.humpN[0]:CIR.humpN[1]):'PONTE DO RIO TAQUARI';msgT=1.8}k.onB=b}}
  // fora da pista: sem empurrão da torcida; se ficar parado muito tempo, dica de ré e, depois de 6 s, volta para a pista
  if(k===PL&&!k.fin&&state==='race'){const slow=Math.abs(k.v)<1.5&&k.spin<=0;k.offT=slow&&(off||Math.abs(pr.d)>HWA[pr.i]-1)?(k.offT||0)+dt:0;
    if(k.offT>1.6&&k.offT-dt<=1.6){msg='SEGURE ↓ PARA DAR RÉ';msgT=2.5}
    if(k.offT>6){const p=ptAt(k.s+2,clamp(pr.d,-HWA[pr.i]+1.5,HWA[pr.i]-1.5));k.x=p[0];k.y=p[1];k.a=k.m=Math.atan2(TNY[pr.i],TNX[pr.i]);k.v=0;k.offT=0;msg='DE VOLTA À PISTA';msgT=1.5}}
  if(CIR.draft||CIR.vac){const vth=CC[cc].v*vm*.5;let dr=false;for(const o of KARTS){if(o===k)continue;const ds=o.prog-k.prog;if(k.v>vth&&ds>3&&ds<24&&Math.abs(o.d-k.d)<1.7&&dvJ(o,k)&&o.v>vth*.8){dr=true;break}}
    if(dr){vmax*=1.075;k.dt2=(k.dt2||0)+dt}else k.dt2=0;if(k===PL&&k.dt2>.6&&!k.drMsg){k.drMsg=1;if(!(msgT>0)){msg='VÁCUO!';msgT=.9}}if(!dr)k.drMsg=0;k.draft=dr}
  if(k.boost>0){k.boost-=dt;if(k.v<vmax)k.v=Math.min(vmax,k.v+40*dt)}
  if(k.v>0||sl<0)k.v-=sl*15*dt;
  // cilindrada maior: acelera e freia na proporção da velocidade (o 50cc fica como antes)
  const kc=Math.max(1,Math.sqrt(CC[cc].v/26.5));
  if(TP&&k.v>0&&k.v<vmax)k.v=Math.min(vmax,k.v+11*TP*kc*(off?.3:1)*dt);
  if(inp.acc){if(k.v<vmax)k.v+=((13-6*k.v/vmax)*vm*kc*(1-.25*DN)+(k.draft?2.5:0))*dt;else k.v-=12*dt}
  else if(inp.brk){k.v-=(k.v>0?26*vm*kc*(1-.35*DN)*(RAIN?1-.45*wetAt(k.s):1):8)*dt;if(k.v<-7)k.v=-7}
  else k.v-=Math.sign(k.v)*Math.min(Math.abs(k.v),5*dt);
  if(off&&k.v>vmax)k.v-=18*dt;
  k.steer+=(inp.st-k.steer)*Math.min(1,10*(1-.4*DN)*dt);
  if(inp.hopP&&k.hz===0&&k.v>3){k.hv=6;k.hz=.01;if(k===PL)sfx('hop')}
  if(inp.hop&&!k.drift&&k.hz>0&&k.hv<0&&Math.abs(inp.st)>.3&&k.v>10)k.drift=Math.sign(inp.st);
  if(k.drift&&(!inp.hop||k.v<8)){if(k.dc>1){k.boost=Math.max(k.boost,k.dc>2?1.1:.6);if(k===PL){sfx('boost');e1Fez('d')}}k.drift=0;k.dc=0}
  const av=Math.abs(k.v),sp=av<9?Math.max(av/9,Math.min(1,av/2.5)*.75):1;let turn;
  if(k.drift){turn=k.drift*(1.15+.95*(k.steer*k.drift))*sp;k.dc+=dt*(1+(k.steer*k.drift>.3?.9:0))}
  else turn=k.steer*2.15*sp*(1-.25*Math.abs(k.v)/vmax0);
  if(TP)turn*=1-.22*TP;
  if(SP>0&&av>8&&k.hz===0)turn+=SP*(k.pux*.1+Math.sin(time*5.3+k.ci)*.13+Math.sin(time*12.7+k.ci*2)*.07);
  if(k.v<0)turn=-turn;
  // aderência: força lateral (v x giro) acima do limite = o kart escorrega para fora (gira menos) e perde velocidade.
  // quem abre a curva, tangencia e freia antes passa mais rápido; derrapando dá para fechar mais, mas também arrasta
  const RT=clamp(1-(k.sd??1)/.25,0,1);if(RT>0&&av>9&&k.hz===0){k.tz=(k.tz??1)-dt;if(k.tz<=0){k.tz=2+Math.random()*2.2;k.tf=.6;k.ty=Math.abs(k.steer)>.2?Math.sign(k.steer):Math.random()<.5?-1:1;dust(k,.6)}if(k.tf>0){k.tf-=dt;k.a+=k.ty*RT*.95*Math.min(1,av/22)*Math.sin(Math.PI*clamp(k.tf/.6,0,1))*dt}k.a+=k.steer*RT*.3*dt}
  const wt=RAIN?wetAt(k.s):0,gv=k.hz===0&&onGrv(k.s);if(gv&&k.v>9){k.po=(k.po||0)-dt;if(k.po<=0){k.po=.11;dust(k,Math.abs(adiff(k.a,k.m)))}}{const G=GRIP*(1-.45*wt)*(gv?(CIR.parque?.97:.9):1)*(k.aq>0?.5:1)*(CIR.flut?(flutEm(k.s)?.93:areiaEm(k.s)?.92:1):1)*(off?.8:1)*(1-.14*TP)*(1-.28*DN),al=Math.abs(turn*k.v);k.slide=0;
    if(al>G&&k.v>6){const ex=al/G;if(!k.drift){turn*=(1+.3*(ex-1))/ex;k.v-=(al-G)*.32*dt;k.slide=ex-1}else if(ex>1.35)k.v-=(al-1.35*G)*.12*dt}}
  k.a+=turn*dt;if(CIR.flut)rioPuxa(k,dt);if(CIR.susto&&k===PL)sustoPasso(dt);if(!k.drift)k.v-=Math.abs(turn)*k.v*.05*dt;
  if(k===PL&&RAIN&&!TMPO){const z=wt>.5?1:wt<.05?0:k.wz;if(z!==k.wz&&k.wz!==undefined){msg=z?'CHUVA! PISTA MOLHADA':'PISTA SECA';msgT=1.8;if(z)sfx('item')}k.wz=z}
  if(PUD.length&&k.hz===0){let hit=null;for(const p of PUD){if(p.k<.3)continue;const ds=Math.abs(((p.s-k.s+L*1.5)%L)-L/2);if(ds<p.r*1.4+.6&&Math.abs(p.d-k.d)<p.r+.5){hit=p;break}}
    if(TMPO&&hit&&!k.inP&&k.v>6){// quanto mais rápido e mais funda a poça, mais o kart boia; abaixo de uns 45% da velocidade máxima só espirra. A roda que pega água puxa para o lado da poça
      const f=clamp((k.v/vmax0-.45)/.42,0,1)*(.5+.5*hit.k),g=Math.sign(hit.d-k.d)||1;splash(k,1,f>.2?1:.5);k.v*=1-.04-.12*f;if(f>.12){k.aq=.3+.75*f;k.yk=g*(.5+Math.random()*.9)*f*[.55,.7,.85][cc]}if(k===PL){sfx('agua');if(f>.12){msg='POÇA! AQUAPLANAGEM';msgT=1.2}}}
    else if(hit&&!k.inP&&k.v>6){k.aq=.75+Math.min(.5,k.v/60);k.yk=(Math.random()<.5?-1:1)*(.8+Math.random()*1.1)*Math.min(1,k.v/30)*[.55,.7,.85][cc];k.v*=.86;splash(k,Math.sign(k.d)||1);if(k===PL){msg='POÇA! AQUAPLANAGEM';msgT=1.2;sfx('agua')}}else if(hit&&k.v>6)splash(k,1,.12);k.inP=!!hit}
  if(k.aq>0){k.aq-=dt;k.a+=k.yk*dt;k.yk*=Math.pow(.35,dt)}
  const grip=(k.drift?3.2:12*(1-.66*RT))*(1-wt*.72)*(gv?(CIR.parque?.82:.5):1)*(k.aq>0?.12:1);k.m+=adiff(k.a,k.m)*Math.min(1,grip*dt);if(wt>0&&k.v>0)k.v-=wt*Math.abs(adiff(k.a,k.m))*k.v*.9*dt;
  if(k===PL){const vf=clamp(k.v/vmax0,0,1.2),slip=Math.abs(adiff(k.a,k.m));let q=0;if(k.v>9){q=Math.max(clamp((Math.abs(turn)*vf-1.15)/.6,0,1),k.drift?.8:0,clamp((slip-.1)/.25,0,1),clamp(k.slide*2,0,.9),inp.brk&&k.v>14?.7*vf:0)}k.sq=(k.sq||0)+(q-(k.sq||0))*Math.min(1,dt*9)}
  if(TMPO)tpVento(k,dt);
  moveK(k,dt)}
let MUS=null;
function muroSuave(){const FL=new Float32Array(N).fill(1e9),FR=new Float32Array(N).fill(1e9);
  // prédio de esquina que avança para dentro do limite: o kart para na parede, não dentro dela
  for(const w of FAC){if(w.tr||w.ln||w.zb>1||w.zt<1.2)continue;const ln=Math.hypot(w.x2-w.x1,w.y2-w.y1),m=Math.max(1,Math.ceil(ln/.7));let h=-1;
    for(let t=0;t<=m;t++){const x=w.x1+(w.x2-w.x1)*t/m,y=w.y1+(w.y2-w.y1)*t/m,p=proj(x,y,h),i=p.i,e=Math.abs(p.d);h=i;if(e<HWA[i]+.3||e>(p.d>0?WRA:WLA)[i]+.5||Math.hypot(x-TX[i],y-TY[i])>e+DS*1.5||w.el&&Math.abs(w.el-elv(p.s))>2.5)continue;const A=p.d>0?FR:FL;for(let j=i-1;j<=i+1;j++){const q=P2P?clamp(j,0,N-1):(j+N)%N;A[q]=Math.min(A[q],e)}}}
  const f=(W,F)=>{const o=new Float32Array(N);for(let i=0;i<N;i++)o[i]=Math.max(HWA[i]+.3,Math.min(W[i],F[i])-1);const g=DS*.5,q=P2P?1:2;for(let i=1;i<N*q;i++)o[i%N]=Math.max(HWA[i%N]+.3,Math.min(o[i%N],o[(i-1)%N]+g));for(let i=N*q-2;i>=0;i--)o[i%N]=Math.max(HWA[i%N]+.3,Math.min(o[i%N],o[(i+1)%N]+g));return o};MUS={t:TX,l:f(WLA,FL),r:f(WRA,FR)}}
let CPA=null;
function parados(){const c=new Map();for(const o of window.R3D&&R3D.on&&R3D.parados||[])for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const q=(Math.floor(o[0]/12)+a)+','+(Math.floor(o[1]/12)+b);let l=c.get(q);if(!l)c.set(q,l=[]);l.push(o)}CPA={t:R3D.parados,c}}
function batePara(k,dt){const l=CPA.c.get(Math.floor(k.x/12)+','+Math.floor(k.y/12));if(!l)return;
  for(const [cx,cy,an,hl,hw,e] of l){const c=Math.cos(an),s=Math.sin(an),dx=k.x-cx,dy=k.y-cy,u=dx*c+dy*s,v=dy*c-dx*s,A=hl+.75,B=hw+.75;if(Math.abs(u)>=A||Math.abs(v)>=B||Math.abs(elv(k.s)-e)>2.5)continue;
    // sai pelo lado mais perto que não caia dentro do muro
    let m=null;for(const [f,x,y] of [[A-u,c,s],[A+u,-c,-s],[B-v,-s,c],[B+v,s,-c]]){const p=proj(k.x+x*f,k.y+y*f,k.idx),W=(p.d>0?MUS.r:MUS.l)[p.i],q=f+(Math.abs(p.d)>W+.05?50:0);if(!m||q<m.q)m={q,f,x,y}}
    k.x+=m.x*m.f;k.y+=m.y*m.f;const into=-(Math.cos(k.m)*m.x+Math.sin(k.m)*m.y)*Math.sign(k.v);
    if(into>.12){dano(k,'muro',Math.abs(k.v)*into,parte(k,-m.x,-m.y));if(k.v>6&&k.bump<=0){k.bump=.3;if(k===PL){sfx('bump');treme1(Math.abs(k.v)*.2)}}k.v*=into>.6?(Math.abs(k.v)>5?.5:.85):Math.abs(k.v)>5?.85:.98;
      // raspou de lado: endireita ao longo do carro, como no muro
      if(into<=.6&&Math.abs(k.v)>1){const ta=Math.atan2(m.x,-m.y),tg=Math.cos(adiff(k.m,ta))>0?ta:ta+Math.PI;k.m+=adiff(tg,k.m)*.4;k.a+=adiff(tg,k.a)*.2}
      // escorrega para o lado da pista, para ninguém ficar preso de frente para o carro
      const p=proj(k.x,k.y,k.idx),g=-Math.sign(p.d)*3*dt;k.x+=p.nx*g;k.y+=p.ny*g}}}
// ---------------------------------------------------------------- trânsito na corrida
// tipo: [modelo, comprimento, largura, velocidade mínima e máxima (fração da velocidade do kart), peso na rodovia, peso na avenida, faixa da esquerda?]
const TFK=[['carro',4.2,1.8,.5,.62,20,34,1],['suv',4.4,1.9,.5,.6,10,16,1],['pick',5.2,2,.48,.58,8,12,1],['moto',2.1,.8,.55,.7,10,28,1],
 ['toco',9,2.5,.42,.5,12,6,0],['bau',17.6,2.6,.38,.46,12,0,0],['tanque',18,2.6,.38,.45,8,0,0],['lona',18,2.6,.38,.45,10,0,0],['onibus',13,2.6,.42,.5,10,4,0]];
const TFCOR=['#e8e6e0','#c9ccd0','#c8202a','#f08a2a','#f4f4f2','#1f5fb8','#2a2e36','#2a7a4a','#8d9196','#1f4fa8','#b8261f','#f2c230'];
const TFV=[];window.LBTRF=TFV;let TFS=1,TFC=null,TFM=0,TFH=0,TFO=0,TFN=0,TFA=-1;
const trnd=()=>(TFS=(TFS*16807)%2147483647)/2147483647;
const trVref=()=>CC[cc].v*(CIR.vmul?CIR.vmul[cc]:1);
const trLane=(v,f)=>f*HWA[idxOf(v.s)]+v.jo;
// sorteia tipo, faixa e velocidade (na largada e a cada volta ao começo do trecho)
function trNovo(v){const Z=CIR.traf[v.z],av=Z[2]===0;let tot=0;for(const t of TFK)tot+=t[av?6:5];let r=trnd()*tot,k=0;for(;k<TFK.length;k++){r-=TFK[k][av?6:5];if(r<0)break}k=Math.min(k,TFK.length-1);
  const t=TFK[k],fx=Z[3],ok=fx.map((f,i)=>i).filter(i=>t[7]||i>0||fx.length<3);v.k=k;v.g=t[0];v.len=t[1];v.wid=t[2];v.f=ok[Math.floor(trnd()*ok.length)];v.jo=k===3?(trnd()<.5?-1:1)*(.9+trnd()*.5):(trnd()-.5)*.5;
  v.q=TFM?.45:t[3]+trnd()*(t[4]-t[3]);v.cor=TFCOR[Math.floor(trnd()*TFCOR.length)];v.rc=0;v.lc=2+trnd()*4;v.slow=0;v.pas=0;return v}
function trafInit(){TFV.length=0;TFC=null;TFH=0;TFN=0;TFA=-1;if(!CIR||!CIR.traf||!(window.R3D&&R3D.on)||QL)return; // na qualificação a pista fica fechada ao trânsito: o tempo de referência dos rivais também é sem ele
  TFM=typeof NET!=='undefined'&&NET?1:0;TFS=TFM||(typeof TTM!=='undefined'&&TTM)?90210:1+Math.floor(Math.random()*2147483000);TFO=trnd()*6.28;
  CIR.traf.forEach((Z,z)=>{const av=Z[2]===0;let s=Z[0]+20+trnd()*60;while(s<Z[1]-20){const v=trNovo({z,s,d:0,v:0,off:0,al:1});v.d=v.dt=trLane(v,Z[3][v.f]);v.v=v.q*trVref();if(!(s>S0-90&&s<S0+25)&&!(Z[3].length>1&&Z[3].every((f,j)=>j===v.f||TFV.some(o=>o.z===z&&o.f===j&&Math.abs(o.s-s)<50))))TFV.push(v);
    s+=v.len+(trnd()<(av?.25:.3)?(av?90:120)+trnd()*(av?80:180):28+trnd()*(av?42:55))}})}
function trafStep(dt){if(!TFV.length||state!=='race'&&state!=='done'&&state!=='count')return;const VR=trVref(),onda=.5+.5*Math.sin(raceT/21+TFO);TFH-=dt;TFN-=dt;
  // aviso ao jogador, 200 m antes de cada trecho com trânsito
  if(PL&&state==='race'&&!PL.fin)CIR.traf.forEach((Z,z)=>{const e=((Z[0]-PL.s)%L+L)%L;if(e<200&&e>150&&TFA!==z&&PL.v>8){TFA=z;msg=Z[2]?'CAMINHÕES NA PISTA: DESVIE!':'TRÂNSITO NA AVENIDA: DESVIE!';msgT=2.2}else if(e>400&&TFA===z)TFA=-1});
  for(const v of TFV){const Z=CIR.traf[v.z],fx=Z[3];
    if(v.off>0){v.off-=dt;if(v.off<=0){if(!TFM&&KARTS.some(k=>!k.dq&&Math.abs(k.s-Z[0])<90))v.off=.5;else{trNovo(v);v.s=Z[0];v.d=v.dt=trLane(v,fx[v.f]);v.v=v.q*VR;v.off=0}}continue}
    // quem vai na frente, na mesma faixa (veículo ou kart)
    let gap=1e9,lv=0;for(const o of TFV){if(o===v||o.off>0||o.z!==v.z)continue;const e=o.s-v.s-(o.len+v.len)/2;if(e>-2&&e<gap&&Math.abs(o.d-v.d)<(o.wid+v.wid)/2+.5){gap=e;lv=o.v}}
    for(const k of KARTS){if(k.dq||k.sim)continue;const e=k.s-v.s-v.len/2-1;if(e>-1&&e<gap&&e<60&&Math.abs(k.d-v.d)<v.wid/2+1){gap=e;lv=Math.max(0,k.v)}}
    let alvo=v.q*VR*(v.slow>0?.7:1);if(v.rc){alvo=TFC&&TFC.v===v?VR*TFC.q:alvo}v.slow-=dt;
    const seg=6+v.v*(v.rc?.5:1.1);if(gap<seg)alvo=Math.min(alvo,lv-(seg-gap)*.4);
    v.v+=clamp(alvo-v.v,-(gap<seg*.5?11:6)*dt,(v.rc?9:2.5)*dt);if(v.v<0)v.v=0;
    // troca de faixa quando está preso atrás de alguém mais lento
    v.lc-=dt;if(!TFM&&v.lc<0&&gap<seg*1.3&&lv<v.q*VR-1.5&&Math.abs(v.d-v.dt)<.2){v.lc=v.rc?1.2:3+trnd()*4;const op=[v.f-1,v.f+1].filter(i=>i>=0&&i<fx.length&&(TFK[v.k][7]||i>0||fx.length<3));
      for(const i of trnd()<.5?op:op.reverse()){const d=trLane(v,fx[i]);if(TFV.some(o=>o!==v&&!(o.off>0)&&o.z===v.z&&Math.abs(o.dt-d)<(o.wid+v.wid)/2+.6&&o.s-v.s>-(22+o.v*.4)&&o.s-v.s<30+v.v*.5))continue;
        if(KARTS.some(k=>!k.dq&&Math.abs(k.d-d)<v.wid/2+2.2&&k.s-v.s>-(25+Math.max(0,k.v-v.v)*2.2)&&k.s-v.s<16))continue;
        // não fecha a pista: tem de sobrar uma faixa livre ao lado
        const oc=fx.map((f,j)=>j===i||TFV.some(o=>o!==v&&!(o.off>0)&&o.z===v.z&&o.f===j&&Math.abs(o.s-v.s)<34));if(oc.every(Boolean))continue;v.f=i;break}}
    v.dt=trLane(v,fx[v.f]);v.d+=clamp(v.dt-v.d,-(v.rc?2.6:1.7)*dt,(v.rc?2.6:1.7)*dt);
    v.s+=v.v*dt;const u=Math.min(v.s-Z[0],Z[1]-v.s);v.al=clamp(u/45,.02,1);v.al=v.al*v.al*(3-2*v.al);
    if(v.s>=Z[1]){if(TFC&&TFC.v===v)TFC=null;v.off=TFM?.01:.5+trnd()*(2+10*(1-onda));v.al=0}}
  // lado a lado fechando todas as faixas: o de trás tira o pé
  if(TFN<0){TFN=.5;for(const v of TFV){if(v.off>0||v.slow>0)continue;const fx=CIR.traf[v.z][3];let n=0;for(let j=0;j<fx.length;j++)if(j===v.f||TFV.some(o=>o!==v&&!(o.off>0)&&o.z===v.z&&o.f===j&&o.s>=v.s&&o.s-v.s<48+o.len/2))n++;if(n===fx.length)v.slow=4+trnd()*2}}
  // o carro que resolve correr junto com o jogador
  if(TFC){TFC.t-=dt;const v=TFC.v;if(TFC.t<=0||CIR.traf[v.z][1]-v.s<220){v.rc=0;TFC=null}}
  else if(!TFM&&PL&&!PL.fin&&state==='race')for(const v of TFV){if(v.off>0||v.k>3||v.pas)continue;if(PL.s>v.s+2&&PL.s<v.s+18){v.pas=1;if(trnd()<.3&&CIR.traf[v.z][1]-v.s>600&&PL.v>VR*.6){v.rc=1;TFC={v,t:8+trnd()*7,q:.86+trnd()*.1};msg=v.k===3?'UMA MOTO QUER CORRER JUNTO!':'UM CARRO QUER CORRER JUNTO!';msgT=2.2;buzina(1)}}}}
function buzina(q){if(TFH>0||!AC)return;TFH=q?1.2:2.5;const t=AC.currentTime;for(const [a,b] of q?[[0,.12],[.17,.3]]:[[0,.38]])for(const f of [415,494])tone(f,b,'square',.035,t+a)}
// kart x veículo: caixa alinhada com a pista; por trás o kart cai para a velocidade do veículo, de lado raspa
function bateTraf(k,dt){if(k.sim||k.net)return;for(const v of TFV){if(v.off>0||v.al<.6)continue;const e=k.s-v.s;if(Math.abs(e)>v.len/2+4||Math.abs(k.d-v.d)>v.wid/2+3)continue;
    const p=ptAt(v.s,v.d),i=idxOf(v.s),c=TNX[i],s=TNY[i],dx=k.x-p[0],dy=k.y-p[1],u=dx*c+dy*s,w=dy*c-dx*s,A=v.len/2+.7,B=v.wid/2+.62;if(Math.abs(u)>=A||Math.abs(w)>=B)continue;
    if(Math.abs(elv(k.s)+(k.hz||0)-elv(v.s))>2.2)continue;
    // sai pelo lado mais perto que não caia dentro do muro
    let m=null;for(const [f,x,y,l] of [[A-u,c,s,0],[A+u,-c,-s,2],[B-w,-s,c,1],[B+w,s,-c,3]]){const pp=proj(k.x+x*f,k.y+y*f,k.idx),W=(pp.d>0?MUS.r:MUS.l)[pp.i],q=f+(Math.abs(pp.d)>W+.05?50:0);if(!m||q<m.q)m={q,f,x,y,l}}
    k.x+=m.x*m.f;k.y+=m.y*m.f;const vx=Math.cos(k.m)*k.v-c*v.v,vy=Math.sin(k.m)*k.v-s*v.v,into=-(vx*m.x+vy*m.y);
    if(m.l===2){// de traseira
      if(into>1){dano(k,'muro',into*.8,parte(k,-m.x,-m.y));if(k.bump<=0){k.bump=.35;if(k===PL){sfx('bump');treme1(into*.25);buzina(0)}}k.v=Math.min(k.v,v.v*.9);v.v+=Math.min(2.5,into*.08)}}
    else if(m.l===0){if(k.v<v.v){k.v=Math.min(v.v,k.v+12*dt);v.v*=.98}}
    else if(into>.5){dano(k,'muro',into*1.6+Math.abs(k.v-v.v)*.06,parte(k,-m.x,-m.y));if(k.bump<=0){k.bump=.3;if(k===PL){sfx('bump');treme1(1+into*.3);buzina(0)}}k.v-=Math.min(Math.abs(k.v)*.12,1.2+into*.6)*Math.sign(k.v);
      // endireita ao longo do veículo
      const ta=Math.atan2(s,c),tg=Math.cos(adiff(k.m,ta))>0?ta:ta+Math.PI;k.m+=adiff(tg,k.m)*.45;k.a+=adiff(tg,k.a)*.25}}}
// rivais (e o piloto automático): para onde desviar. d0 = lateral que o kart queria; devolve {d, v} ou null
function trafDesvio(k,d0,hw){if(!TFV.length||k.sim)return null;const J=[];let alvo=null,best=1e9;
  for(const v of TFV){if(v.off>0||v.al<.3)continue;const e=v.s-k.s-v.len/2,cl=Math.max(0,k.v-v.v),al=20+cl*2.2;if(e<-v.len-1||e>al+35)continue;J.push(v);if(e>al)continue;
    const m=v.wid/2+1.35;if((Math.abs(v.d-k.d)<m||Math.abs(v.d-d0)<m||Math.abs(v.dt-d0)<m)&&e<best){best=e;alvo=v}}
  if(!alvo)return null;const v=alvo,cl=Math.max(0,k.v-v.v),livre=d=>J.every(o=>Math.abs(o.d-d)>=o.wid/2+1.15&&Math.abs(o.dt-d)>=o.wid/2+1.15);let op=null,bq=1e9;
  // vagas: dos dois lados de cada veículo à frente e a linha que o kart já queria
  for(const o of J)for(const d of [o.d-o.wid/2-1.5,o.d+o.wid/2+1.5,o.dt-o.wid/2-1.5,o.dt+o.wid/2+1.5,d0]){if(Math.abs(d)>hw+.3||!livre(d))continue;const q=Math.abs(d-k.d)+Math.abs(d-d0)*.15;if(q<bq){bq=q;op=d}}
  if(op===null)return{d:k.d,v:Math.max(4,v.v-1+Math.max(0,best)*.25)};
  // ainda atrás do veículo, sem ter saído para o lado: segura o pé
  const fora=Math.abs(k.d-v.d)>v.wid/2+1;return{d:clamp(op,-hw,hw),v:!fora&&best<6+cl*.5?v.v+2+Math.max(0,best)*1.2:99}}
function moveK(k,dt){
  k.x+=Math.cos(k.m)*k.v*dt;k.y+=Math.sin(k.m)*k.v*dt;
  if(P2P&&(k.idx<20||k.idx>N-22)){const c=k.idx<20,i=c?2:N-4,g=c?-1:1,u=((k.x-TX[i])*TNX[i]+(k.y-TY[i])*TNY[i])*g;if(u>0&&u<60){const nx=TNX[i]*g,ny=TNY[i]*g,into=(Math.cos(k.m)*nx+Math.sin(k.m)*ny)*Math.sign(k.v);k.x-=nx*u;k.y-=ny*u;if(into>.12){dano(k,'muro',Math.abs(k.v)*into,parte(k,nx,ny));if(k.v>6&&k.bump<=0){k.bump=.3;if(k===PL){sfx('bump');treme1(Math.abs(k.v)*.2)}}k.v*=Math.abs(k.v)>5?.6:.85}}}
  const p=proj(k.x,k.y,k.idx);
  if(!MUS||MUS.t!==TX)muroSuave();const WM=p.d>0?MUS.r:MUS.l,wf=clamp(p.s/DS-p.i,0,1),WALL=WM[p.i]*(1-wf)+WM[P2P?Math.min(N-1,p.i+1):(p.i+1)%N]*wf;if(Math.abs(p.d)>WALL){const e=Math.abs(p.d)-WALL,sg=Math.sign(p.d);k.x-=p.nx*sg*e;k.y-=p.ny*sg*e;
    if(k.boca&&k.v>-.5){const da=adiff(Math.atan2(TNY[p.i],TNX[p.i]),k.a);if(Math.abs(da)<2.2){const g=clamp(da,-3.2*dt,3.2*dt);k.a+=g;k.m+=g}}
    // só perde velocidade quem vai contra a parede; dando ré ou manobrando para longe dela o kart sai livre
    const into=(Math.cos(k.m)*p.nx+Math.sin(k.m)*p.ny)*sg*Math.sign(k.v);
    if(into>.12){dano(k,'muro',Math.abs(k.v)*into,parte(k,p.nx*sg,p.ny*sg));if(k.v>6&&k.bump<=0){k.bump=.3;if(k===PL){sfx('bump');treme1(Math.abs(k.v)*.2)}}k.v*=Math.abs(k.v)>5?.6:.85;
      if(Math.abs(k.v)>6){const ta=Math.atan2(TNY[p.i],TNX[p.i]);const tgt=Math.cos(adiff(k.m,ta))>0?ta:ta+Math.PI;k.m+=adiff(tgt,k.m)*.5;k.a+=adiff(tgt,k.a)*.25}}}
  if(OBV){obBate(k,p);obRampa(k)}
  for(const t of TREES){const dx=k.x-t[0],dy=k.y-t[1],d=Math.hypot(dx,dy);if(d<1.0&&d>0){k.x=t[0]+dx/d*1.0;k.y=t[1]+dy/d*1.0;if(k.v>6&&k.bump<=0){k.bump=.3;if(k===PL){sfx('bump');treme1(Math.abs(k.v)*.2)}}const into=(Math.cos(k.m)*-dx+Math.sin(k.m)*-dy)/d*Math.sign(k.v);if(into>.12){dano(k,'muro',Math.abs(k.v)*into,parte(k,-dx,-dy));k.v*=.5}}}
  if(window.R3D&&R3D.on&&R3D.parados){if(!CPA||CPA.t!==R3D.parados)parados();batePara(k,dt)}if(TFV.length)bateTraf(k,dt);
  k.bump-=dt;
  const q=proj(k.x,k.y,k.idx);let ds=q.s-k.s;if(ds<-L/2)ds+=L;if(ds>L/2)ds-=L;k.prog+=ds;k.s=q.s;k.idx=q.i;k.d=q.d}


// estilo por piloto (ordem dos pilotos do jogo). fre: 1 = freada normal, mais = freia mais tarde; agr: 0 a 1, quanto cola e disputa;
// dri: usa a derrapagem nas curvas longas; lar: quanto a linha dele varia de uma curva para outra
const RVE=[{fre:.97,agr:.4,dri:0,lar:.45},{fre:1.1,agr:.9,dri:0,lar:.7},{fre:1,agr:.5,dri:1,lar:.5},{fre:1.05,agr:.7,dri:1,lar:.9},
  {fre:.98,agr:.45,dri:0,lar:.6},{fre:1.02,agr:.6,dri:0,lar:.8},{fre:1.08,agr:.8,dri:1,lar:.6},{fre:.96,agr:.35,dri:0,lar:.4}];
const RVL=[1.7,1.5,1.25]; // metros de desvio do mais aberto, em 50, 100 e 150cc
function rvOn(k){return k.ai&&!k.sim&&!k.net&&!QL}
function rvE(k){return RVE[(k.ci||0)%RVE.length]}
function rvFaixa(k,sw){if(k.fx===undefined){const j=Math.max(0,KARTS.indexOf(k));k.fx=(((j*5+3)%8)/7)*2-1}return k.fx*RVL[cc]+(rnd()-.5)*sw*rvE(k).lar}
function rvFre(k){return rvOn(k)?rvE(k).fre:1}
function rvD(k,r,dodge,hw){if(!rvOn(k))return clamp(r+k.lane+dodge,-hw,hw);const l=k.lane,a=l>0?hw-r:hw+r,m=RVL[cc]*1.2;return clamp(r+(a<m?l*Math.max(.3,a/m):l)+dodge,-hw,hw)}
function rvCola(k){return rvOn(k)?1.16-.4*rvE(k).agr:1}
function rvSai(k,dt,o){
  if(!rvOn(k)||k.fin||k.dq||state!=='race')return o;
  // destravar: ré curta com a direção invertida
  if(k.v>8)k.reN=0;
  if(k.reT>0||k.reV>0){const p=ptAt(k.s+5,clamp(RL[k.idx],-2,2)),g=clamp(adiff(Math.atan2(p[1]-k.y,p[0]-k.x),k.a)*2.6,-1,1);k.dfT=0;
    if(k.reT>0){k.reT-=dt;if(k.reT<=0){k.reC=1.4;k.reV=1.6}return{acc:false,brk:true,st:-g,hop:false,hopP:false}}
    k.reV-=dt;if(k.reC>0)k.reC-=dt;return{acc:true,brk:false,st:g,hop:false,hopP:false}}
  if(k.reC>0)k.reC-=dt;
  if((k.stuck||0)>1.5&&!(k.reC>0)&&k.spin<=0&&raceT>3){k.reN=(k.reN||0)+1;if(k.reN>2){k.stuck=9;k.reN=0;return o}
    k.reT=.9;k.stuck=0;return{acc:false,brk:true,st:0,hop:false,hopP:false}}
  // derrapagem: pula na entrada da curva longa, segura a direção e solta na saída para ganhar o impulso
  if(rvE(k).dri){
    if(!k.dfT){const ak=Math.abs(KR[k.idx]),q=idxOf(k.s+Math.max(14,k.v*.9));
      if(k.hz===0&&!k.drift&&!(k.boost>0)&&k.v>15&&(k.sd??1)>.5&&ak>.014&&ak<.05&&Math.abs(o.st)>.5&&KR[q]*KR[k.idx]>0&&Math.abs(KR[q])>.012&&!(RAIN&&wetAt(k.s)>.2)&&!TMPO&&!o.brk&&Math.abs(k.d)<HWA[k.idx]-1.6){k.dfT=1;k.dfU=raceT;k.dfS=Math.sign(o.st);o.hopP=true;o.hop=true}}
    else{o.hop=true;if(k.hz===0&&!k.drift){k.dfT=0;o.hop=false}
      else if(k.drift&&(Math.abs(KR[idxOf(k.s+6)])<.007||Math.sign(o.st)!==k.dfS&&Math.abs(o.st)>.4||k.dc>2.3||Math.abs(k.d)>HWA[k.idx]-.9)){k.dfT=0;o.hop=false}}}
  return o}
function aiInput(k,dt){
  // segue o traçado ideal (RL) com um desvio que muda de tempos em tempos; quanto mais difícil, mais colado na linha
  const DF=DIF[cc],sw=DF.var*(1.3-(k.skill-.94)*5);k.laneT-=dt;if(k.laneT<0){k.laneT=2+rnd()*3;k.lane=rvOn(k)?rvFaixa(k,sw):(rnd()-.5)*2*sw}
  const i1=(k.idx+1)%N,spc=Math.max(1,Math.hypot(TX[i1]-TX[k.idx],TY[i1]-TY[k.idx])/DS);const la=(6+Math.max(0,k.v)*.45)/spc;const ja=idxOf(k.s+la);
  // desvia de karts e cascas à frente
  let dodge=0;for(const o of KARTS){if(o===k)continue;let ds=o.prog-k.prog;if(ds>0&&ds<12&&Math.abs(o.d-k.d)<2.2&&dvJ(o,k))dodge+=(k.d>o.d?1:-1)*1.8}
  for(const p of PUD){if(p.k<.3)continue;let ds=p.s-k.s;if(ds<0)ds+=L;if(ds<30&&Math.abs(p.d-k.d)<p.r+1.5&&k.skill>.93)dodge+=(k.d>p.d?1:-1)*3.2}
  for(const p of PEELS){const pp=proj(p.x,p.y,k.idx);let ds=pp.s-k.s;if(ds<0)ds+=L;if(ds<22&&Math.abs(pp.d-k.d)<2)dodge+=(k.d>pp.d?1:-1)*2.5}
  const hw=HWA[ja]-1.0,ER=erroIA(k,dt),TFD=trafDesvio(k,rvD(k,RL[ja],dodge,hw),hw);const t2=ptAt(k.s+(TFD?Math.min(la,9+k.v*.3):la),ER&&!TFD?ER*(hw+7):TFD?TFD.d:repD(k,ja,obD(k,ja,rvD(k,RL[ja],dodge,hw))));
  const want=Math.atan2(t2[1]-k.y,t2[0]-k.x);const st=clamp(adiff(want,k.a)*2.6,-1,1);
  // velocidade-alvo pela curvatura à frente
  let vt=99;const AL=GRIP*DF.al*(1+(k.skill-.97)*2)*(RAIN?1-.45*wetAt(k.s):1)*(1-.3*(1-(k.sd??1)));const LA=Math.max(90,k.v*k.v/24);for(let s=0;s<LA;s+=4){const i=Math.floor(((k.s+s)%L+L)%L/DS)%N;const r=1/Math.max(1e-4,Math.abs(KR[i])+Math.abs(k.lane)*.002);const vc=Math.sqrt(AL*r);vt=Math.min(vt,Math.sqrt(vc*vc+2*(14-4*(1-(k.sd??1)))*rvFre(k)*s*(k.alt?spc:1)))}
  if(ER)vt*=1.2;if(TFD&&TFD.v<vt)vt=TFD.v;const acc=k.v<vt,brk=k.v>vt+2;turboIA(k,CC[cc].v*(CIR.vmul?CIR.vmul[cc]:1)*k.skill*k.rub*DF.v);
  // itens
  k.itemT-=dt;let use=false;if(k.item&&k.roul<=0&&k.itemT<0){if(k.item===1&&vt>25)use=true;if(k.item===2&&(rnd()<.01||KARTS.some(o=>o!==k&&k.prog-o.prog>0&&k.prog-o.prog<25)))use=true;
    if(k.item===3&&KARTS.some(o=>o!==k&&o.prog-k.prog>5&&o.prog-k.prog<45&&Math.abs(o.d-k.d)<3))use=true}
  if(use){useItem(k);k.itemT=1+rnd()*3}
  let cola=false,frear=false;if(k.v>12)for(const o of KARTS){const e=o.prog-k.prog,f=k.v-o.v;if(o===k||o.dq||e<=0||f<1.5||Math.abs(o.d-k.d)>1.4)continue;if(e<(2+f*.55)*rvCola(k))cola=true;if(f>4&&e<2+f*.4)frear=true};return rvSai(k,dt,{acc:acc&&!cola,brk:brk||frear,st,hop:false,hopP:false})}


let PBs='',PBt=0,PBf=new Set();
function pubEv(tp,x,y,r,d,q){const R=window.R3D;if(R&&R.on&&R.publico)R.publico(tp,x,y,r,d,q)}
function pubAnda(){const h=n=>{n=Math.imul(n^(n>>>15),2246822519);n=Math.imul(n^(n>>>13),3266489917);return((n^(n>>>16))>>>0)/4294967296},st=CIR.stu||[],tem=s=>st.some(([a,b])=>s>a-20&&s<b+20);let n=0;
  for(const sd of[-1,1]){let a=-1;for(let i=0;i<=N&&n<84;i++){const T=sd>0?TRA[i]:TLA[i],W=sd>0?WRA[i]:WLA[i],ok=i<N&&T<3&&W-HWA[i]>=1.6&&!tem(i*DS)&&Math.abs(((i*DS-S0+L*1.5)%L)-L/2)>30;
    if(ok){if(a<0)a=i}else if(a>=0){const A=a*DS,B=(i-1)*DS;a=-1;if(B-A<40)continue;for(let s=A+12;s<B-8&&n<84;s+=38+h(n*7+1)*24,n++)WALK.push({a:A,b:B,s,sd,v:(h(n*7+2)<.5?-1:1)*(1+h(n*7+3)*.7),k:h(n*7+4)*8|0,ph:h(n*7+5)*4,o:0,out:false})}}}}
function pubPasso(){
  if(state!==PBs){if(state==='race'&&PBs==='count'&&PL)pubEv('vibra',PL.x,PL.y,140,3.4,.9);if(state!=='done')PBf=new Set();PBs=state;for(const k of KARTS)k.pbP=k.place}
  if(state!=='race'&&state!=='done'||!PL)return;
  for(const k of KARTS){if(k.sim)continue;
    if(state==='race'&&raceT>5&&k.place<k.pbP&&!k.fin&&time>PBt){PBt=time+.8;pubEv('vibra',k.x,k.y,k===PL?48:36,2.2,k===PL?.75:.45)}
    k.pbP=k.place;
    if(k.fin&&!PBf.has(k)){PBf.add(k);if(k===PL)pubEv('vibra',k.x,k.y,260,9,.95);else pubEv('vibra',k.x,k.y,60,2.4,.6)}}}
function update(dt){
  time+=dt;pubPasso();if(TMPO&&!paused&&(state==='race'||state==='done'||state==='count'))tpPasso(dt);
  for(let i=SPL.length-1;i>=0;i--){const p=SPL[i];p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vz-=(p.du?1.6:p.nv?6:14)*dt;p.vx*=Math.pow(.25,dt);p.vy*=Math.pow(.25,dt);if(p.z<0||p.t<0)SPL.splice(i,1)}
  for(const w of WALK){w.s+=w.v*dt;if(w.out){w.o+=Math.abs(w.v)*.8*dt;if(w.o>9){w.o=0;w.s=w.a+Math.random()*(w.b-w.a)}}else if(w.s<w.a||w.s>w.b){w.v=-w.v;w.s=clamp(w.s,w.a,w.b)}}
  if(state==='count'){if(paused)return;trafStep(dt);count-=dt;if(CIR.pro){if(count>4.7){msg=count>8.2?'EQUIPES NO GRID':'LIBEREM A PISTA!';msgT=.25}else if(msg==='LIBEREM A PISTA!')msg=''}const ls=count>4?0:count>3?1:count>2?2:count>1?3:4;if(ls!==lightState){lightState=ls;if(ls>0&&ls<4)sfx('beep');if(ls===4)sfx('go')}
    const ac=!!(keys.ArrowUp||keys.KeyW);if(ac&&!FGAP)rocket=count<1.5&&count>1?1:-1;else if(!ac)rocket=0;FGAP=ac;
    if(count<=1){state='race';if(rocket===1){PL.boost=1.2;if(HR)HR.go=true;msg='LARGADA FOGUETE!';msgT=1.5}msg=msg||'JÁ!';msgT=msgT||1;lightState=4}
    updCam(dt);return}
  if(state!=='race'&&state!=='done')return;
  if(paused)return;
  raceT+=dt;if(state==='done')finT+=dt;
  trafStep(dt);
  // rubber band
  for(const k of KARTS){if(!k.ai){k.rub=1;continue}const diff=PL.prog-k.prog,R=DIF[cc].rub;k.rub=QL?1:CIR.draft?1+clamp(diff/260,-R[0],R[1]):1+clamp(diff/500,-R[0]-.03,R[1]-.03);if(k.rub>1)k.rub=1+(k.rub-1)*(k.sd??1)}
  if(QL&&QL.sim&&!QL.sim.done)simRun(QL.sim,400);ttPasso();
  for(const k of KARTS){let inp;if(k.dq)continue;dvDe(k);if(k.net){netKart(k,dt);continue}
    if(k.fin){inp=aiInput(k,dt);const vf=P2P?clamp((L-60-k.place*7-k.s)*.4,0,14):14;inp.acc=k.v<vf-.3;inp.brk=k.v>vf+(P2P?.6:2);if(P2P&&vf<=0){k.v=0;continue}}
    else if(k.ai||(PERF&&PERF.auto))inp=aiInput(k,dt);
    else{inp={acc:!!keys.ArrowUp||!!keys.KeyW,brk:!!keys.ArrowDown||!!keys.KeyS,st:(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0),hop:!!(keys.Space||keys.ShiftLeft||keys.KeyC),hopP:hit('Space')||hit('ShiftLeft')||hit('KeyC')};
      if(hit('KeyX')||hit('KeyE')||hit('ControlLeft'))useItem(k)}
    physics(k,inp,dt);
    if(k.roul>0){k.roul-=dt;if(k.roul<=0&&k===PL)sfx('item')}
    // voltas
    const lapsDone=Math.floor((k.prog)/LF);
    if(lapsDone>k.lap-1+(k.lap===0?1:0)&&k.prog>0){}
    const nl=Math.floor(k.prog/LF)+1;// volta atual (1..)
    if(nl>Math.max(1,k.lap)&&k.prog>0){if(k.lap>=1){k.laps.push(raceT-k.lapStart);k.lapStart=raceT;if(k===PL){if(TTM&&TTS)ttVolta(k.laps[k.laps.length-1]);else recLap(k.laps[k.laps.length-1])}if(k===PL&&!k.fin){if(nl===LAPS){msg='VOLTA FINAL!';msgT=2;sfx('final')}}}k.lap=nl;
      if(k.lap>LAPS&&!k.fin){k.fin=raceT;k.fp=k.prog;if(k===PL){finishRace()}}}
    if(k.lap===0&&k.prog>0){k.lap=1;k.lapStart=raceT}
    // parado (sem andar 8 m para a frente) por 1min30 = desclassificado, mesmo liderando
    if(!k.ai&&!k.fin&&state==='race'){if(k.pk==null||k.prog>k.pk+8){k.pk=k.prog;k.stopT=0}else{k.stopT+=dt;if(k.stopT>=STOPMAX)dsq(k,1)}}
  }
  obLiga(obV(PL));dvLiga(0);
  // kart x kart
  for(let i=0;i<KARTS.length;i++)for(let j=i+1;j<KARTS.length;j++){const a=KARTS[i],b=KARTS[j];if(a.dq||b.dq)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
    if(d<1.6&&d>0&&(Math.abs(a.prog-b.prog)<60||Math.abs(elv(a.s)-elv(b.s))<2.5)){const e=(1.6-d)/2,nx=dx/d,ny=dy/d;a.x-=nx*e;a.y-=ny*e;b.x+=nx*e;b.y+=ny*e;const bk=a.prog<b.prog?a:b,fr=bk===a?b:a,sg=bk===a?1:-1,rear=(nx*Math.cos(fr.m)+ny*Math.sin(fr.m))*sg>.55&&bk.v>fr.v-.5;
      // batida por trás: quem bateu perde velocidade; o da frente ganha um empurrão
      if(rear){const cl=Math.max(0,bk.v-fr.v);dano(bk,'tras',cl,0);fr.v+=Math.min(3.5,1.2+cl*.45);bk.v=bk.v*.62-.8;const ex=e*2;bk.x-=nx*sg*ex*.5;bk.y-=ny*sg*ex*.5;}
      else{danoLado(a,b,nx,ny);const av=(a.v+b.v)/2,tc=a.tc||(a.tc={}),p=time-(tc[j]??-9)>.25?.4:.05;tc[j]=time;a.v=a.v*.8+av*.2-p;b.v=b.v*.8+av*.2-p}if((a===PL||b===PL)&&a.bump<=0){sfx('bump');a.bump=.4}}}
  // caixas
  for(const b of BOXES){if(b.t>0){b.t-=dt;continue}for(const k of KARTS){if(k.net||k.dq)continue;if(Math.hypot(k.x-b.x,k.y-b.y)<1.6){b.t=3;if(NET)netEv({e:'box',i:BOXES.indexOf(b)});if(!k.item){k.item=itemRoll(k);k.roul=k===PL?1.2:.5;if(k===PL)sfx('box')}break}}}
  for(let i=PEELS.length-1;i>=0;i--){const p=PEELS[i];p.t-=dt;for(const k of KARTS){if(k.net)continue;if((k!==p.o||p.t<0)&&k.hz<.3&&Math.hypot(k.x-p.x,k.y-p.y)<1.2){spinOut(k);PEELS.splice(i,1);if(NET&&p.id)netEv({e:'rm',id:p.id});break}}}
  for(let i=SHOTS.length-1;i>=0;i--){const p=SHOTS[i];p.life-=dt;const pr=proj(p.x,p.y,p.idx);p.idx=pr.i;const ta=Math.atan2(TNY[pr.i],TNX[pr.i]);p.a+=adiff(ta,p.a)*Math.min(1,4*dt);
    p.x+=Math.cos(p.a)*p.v*dt;p.y+=Math.sin(p.a)*p.v*dt;let gone=p.life<0||Math.abs(pr.d)>(pr.d>0?WRA[pr.i]:WLA[pr.i]);
    for(const k of KARTS){if(k.net)continue;if(k===p.o&&p.life>3.2)continue;if(Math.hypot(k.x-p.x,k.y-p.y)<1.4){spinOut(k);gone=true;if(p.o===PL&&k!==PL&&!PL.fin)hlEv('hit',4.5,k.ci);if(NET&&p.id)netEv({e:'rm',id:p.id});break}}if(gone)SHOTS.splice(i,1)}
  // parciais: a cada 1/4 da volta guarda a hora em que cada kart passou
  {const Q=LF/4;for(const k of KARTS){const c=Math.floor(k.prog/Q);while(k.cpN<c){k.cpN++;k.cpT[k.cpN]=raceT;if(k===PL&&k.cpN<=LAPS*4&&!QL&&!TTM){gapN=k.cpN;gapT=6}}}}
  if(gapT>0)gapT-=dt;
  // colocação
  const rk=[...KARTS].sort((a,b)=>(a.dq||b.dq)?(a.dq?1:0)-(b.dq?1:0)||b.prog-a.prog:(a.fin&&b.fin)?a.fin-b.fin||(b.fp||0)-(a.fp||0):a.fin?-1:b.fin?1:b.prog-a.prog);rk.forEach((k,i)=>k.place=i+1);
  if(CH&&!NET&&!QL&&!FF)hlTick(dt);
  dvLiga(PL.alt|0);
  // contramão
  const ta=Math.atan2(TNY[PL.idx],TNX[PL.idx]);if(Math.cos(adiff(PL.m,ta))<-.3&&PL.v>3)wrongT+=dt;else wrongT=0;
  const nm=NAME[PL.idx];if(nm!==lastName){lastName=nm;nameT=3}nameT-=dt;msgT-=dt;
  if(state==='done'&&finT>(QL?3:5)&&!FF){if(QL){if(ncOn())ncQualiFim();else qualiDone()}else{
    // campeonato: se o jogador saiu (abandono ou desclassificação), a corrida dos outros é terminada na hora para valer a ordem final
    if(CH&&PL.dq&&!NET){FF=1;let n=0;try{while(KARTS.some(k=>!k.fin&&!k.dq)&&n<60*900){update(DT);n++}}finally{FF=0}}showResults()}}
  {const on=CIR.cobble&&PL.hz===0&&state!=='title'&&CIR.cobble.some(([a,b])=>{const s0=dvS(((PL.s%L)+L)%L);return s0>=a&&s0<b})&&Math.abs(PL.d)<HWA[PL.idx]+.4,gv=!on&&PL.hz===0&&state!=='title'&&onGrv(PL.s);cobK+=((on?1:gv?.42:CIR.flut&&PL.hz===0&&state!=='title'&&flutEm(PL.s)?.22:0)-cobK)*Math.min(1,dt*6);if(!on&&!gv&&cobK<.01)cobK=0}
  dvLiga(0);updCam(dt);engine()}

// ---- etapa 1: lente, rival, jogar agora e dicas (scripts/corrida.js)
let E1={lente:1,ult:null,dica:{d:0,v:0,t:0}};try{const o=JSON.parse(localStorage.getItem('lbk3-e1')||'null');if(o&&typeof o==='object'){E1.lente=o.lente===0?0:1;if(o.ult&&o.ult.ci>=0)E1.ult={ci:o.ult.ci|0,cc:clamp(o.ult.cc|0,0,2),sel:clamp(o.ult.sel|0,0,7)};if(o.dica)for(const k of 'dvt')E1.dica[k]=o.dica[k]|0}}catch(e){}
function e1Salva(){try{localStorage.setItem('lbk3-e1',JSON.stringify(E1))}catch(e){}}
let LEN=0,TRM=0;
function lenteStep(dt){camVStep(dt);let a=0;if(E1.lente&&PL&&!PL.fin&&!PL.dq&&(state==='race'||state==='count')){const vm=CC[cc].v*(CIR.vmul?CIR.vmul[cc]:1);a=.11*clamp((PL.v/vm-.45)/.55,0,1.15)+.14*Math.max(PL.tp||0,PL.boost>0?.6:0)}
  LEN+=(a-LEN)*Math.min(1,dt*(a>LEN?4:2.2));if(LEN<.002)LEN=0;if(window.R3D)R3D.lente=LEN}
function treme1(f){if(E1.lente)TRM=Math.max(TRM,Math.min(7,f))}
function tremor(){if(!(TRM>.05)){TRM=0;return 0}const v=TRM*Math.sin(time*71)*RS;TRM*=.86;return v}
// rival: no campeonato, quem está mais perto do jogador na tabela; fora dele, o rival mais forte da corrida
let RVK=null,RV=null,E1S=null;
function rivalDe(){if(RVK===KARTS)return RV;RVK=KARTS;RV=null;const c=KARTS.filter(k=>k!==PL&&!k.dq);if(!c.length||QL)return null;
  if(NET){RV=c.find(k=>k.pid>=0)||null;if(RV)return RV}
  if(CH&&CH.pts&&CH.round>0){const me=CH.pts[PL.ci];RV=c.slice().sort((a,b)=>Math.abs(CH.pts[a.ci]-me)-Math.abs(CH.pts[b.ci]-me)||CH.pts[b.ci]-CH.pts[a.ci])[0]}
  else RV=c.slice().sort((a,b)=>b.skill-a.skill)[0];return RV}
function e1Nome(k){return(k.pname||nomeDe(k.ci)).toUpperCase()}
function e1Seg(k){const d=k.prog-PL.prog,v=Math.max(8,d>0?PL.v:k.v);return d/v}
function e1Num(t){const a=Math.abs(t);return(a>=10?Math.round(a)+'':a.toFixed(1).replace('.',','))+' s'}
function e1Txt(t,x,y,f,c,al){ctx.font=f+' '+FPOS;ctx.textAlign=al||'left';ctx.textBaseline='top';ctx.fillStyle='rgba(0,0,0,.8)';ctx.fillText(t,x+1,y+1.5);ctx.fillStyle=c;ctx.fillText(t,x,y)}
function e1Caixa(x,y,w,h,c){ctx.fillStyle='rgba(16,18,44,.82)';ctx.beginPath();ctx.roundRect(x,y,w,h,5);ctx.fill();ctx.strokeStyle=c;ctx.lineWidth=1.5;ctx.stroke()}
// dicas da primeira corrida: uma por vez; somem quando o jogador faz o que a dica ensina, ou depois de três vezes
let DCA=null,DCT=0,DCW=0;
function e1Fez(q){if(E1.dica[q]<9){E1.dica[q]=9;e1Salva()}if(DCA===q)DCT=Math.min(DCT,.4)}
function e1Dica(){const toque=MODE===2,D=E1.dica;if(DCT>0){DCT-=1/60;if(DCT<=0){DCA=null;DCW=6}return}if(DCW>0){DCW-=1/60;return}
  if(state!=='race'||QL||NET||PL.fin||PL.dq||raceT<4||PL.spin>0)return;let q=null;
  if((D.r||0)<3&&PL.sd<.8&&REP.some(o=>{const e=repDist(o,PL.s);return e>60&&e<190}))q='r';
  else if(D.v<3&&PL.draft&&PL.dt2>.3)q='v';
  else if(D.d<3&&!PL.drift&&PL.v>14){const m=curvaProx();if(m&&m.n>=1&&m.d<75&&m.d>25)q='d'}
  if(!q&&D.t<3&&PL.tb>0&&!(PL.tt>0)&&raceT>9&&PL.v>16&&turboReta(PL,CC[cc].v*(CIR.vmul?CIR.vmul[cc]:1),1))q='t';
  if(q){DCA=q;DCT=q==='d'?5:4.5;D[q]=(D[q]||0)+1;e1Salva()}}
function e1DicaHud(x,y){if(!DCA||DCT<=0)return;const toque=MODE===2,T={d:['DERRAPAGEM',toque?'Na curva, segure PULO e vire.':'Na curva, segure ESPAÇO e vire.','Solte na saída e ganhe impulso.'],v:['VÁCUO','Colado atrás de um rival','você ganha velocidade para passar.'],t:['TURBO',toque?'Reta livre: toque em TURBO.':'Reta livre: aperte X.','São 3 por corrida.'],r:['FAIXA DE REPARO','Passe por cima da faixa verde:','recupera até 25% da saúde.']}[DCA];
  ctx.save();ctx.globalAlpha=Math.min(1,DCT*3,1);e1Caixa(x-176,y,176,50,'#5fd2ff');e1Txt('DICA · '+T[0],x-168,y+5,'700 11px','#9fdcff');e1Txt(T[1],x-168,y+19,'600 12px','#fff');e1Txt(T[2],x-168,y+33,'600 12px','#fff');ctx.restore()}
function e1Hud(HL,HR){if(!PL||QL)return;
  if(E1S!==KARTS&&state==='race'){E1S=KARTS;if(!CH&&!NET&&!TTM){E1.ult={ci:CI,cc,sel};e1Salva()}}
  if(state!=='race'||PL.dq||PL.fin)return;const X=HR+504,Y=topoDir();
  const r=rivalDe();if(r&&!r.dq){const t=e1Seg(r),fr=t>0,rt=window.R3D&&R3D.on&&!r.pname&&!AVS[r.ci]?R3D.retrato(r.ci):null;
    e1Caixa(X-132,Y,132,36,'#b16cff');if(rt){ctx.save();ctx.beginPath();ctx.roundRect(X-128,Y+4,32,28,3);ctx.clip();ctx.imageSmoothingEnabled=true;ctx.drawImage(rt,rt.width*.3,rt.height*.04,rt.width*.44,rt.height*.47,X-128,Y+4,32,28);ctx.restore()}else{ctx.fillStyle=CHARS[r.ci].kart;ctx.fillRect(X-128,Y+4,32,28)}
    e1Txt('RIVAL',X-91,Y+3,'700 9px','#d3b3ff');const n=e1Nome(r);e1Txt(n.length>13?n.slice(0,12)+'.':n,X-91,Y+11,'italic 800 13px','#fff');
    e1Txt(r.fin?'JÁ CHEGOU':Math.abs(t)<.05?'LADO A LADO':e1Num(t)+(fr?' à frente':' atrás'),X-91,Y+23,'700 10px',r.fin||fr?'#ff9f9f':'#8ff0b0')}
  if(!(TTNT>0)){e1Dica();e1DicaHud(X,108)}
  // quem vem logo à frente e logo atrás
  const o=KARTS.filter(k=>!k.dq&&k!==PL);let a=null,b=null;for(const k of o){const d=k.prog-PL.prog;if(d>0&&!k.fin&&(!a||d<a.prog-PL.prog))a=k;if(d<=0&&(!b||d>b.prog-PL.prog))b=k}
  const x=HL+SOBE+104,nm=k=>{const n=e1Nome(k).split(' ');return n[n.length-1].slice(0,10)};
  if(a)e1Txt('▲ '+nm(a)+'  '+e1Num(e1Seg(a)),x,365,'700 12px','#ffb0b0');if(b)e1Txt('▼ '+nm(b)+'  '+e1Num(e1Seg(b)),x,382,'700 12px','#a5f3c0')}
// jogar agora: repete a última corrida avulsa (ou começa pelo Centro em 100cc)
function e1Ult(){const u=E1.ult||{ci:0,cc:1,sel};return{ci:u.ci<CIRCS.length?u.ci:0,cc:u.cc,sel:u.sel}}
function e1Corre(ci){CH=null;if(ci===LOADED){newRace();return}pick=ci;state='loading';ctx.fillStyle='#1d1b4a';ctx.fillRect(-OX,0,WL,448);txt('MONTANDO O CIRCUITO...',256,200,14,'#ffd23f','center');txt(CIRCS[ci].n,256,240,10,'#fff','center');
  musAntes(ci);setTimeout(async()=>{await loadCircuit(ci);CH=null;newRace();snap()},40)}
function jogarAgora(){const u=e1Ult();cc=u.cc;sel=u.sel;e1Corre(u.ci)}
function proximaPista(){e1Corre((CI+1)%CIRCS.length)}

// ---------------------------------------------------------------- etapas 2 e 3: contra o relógio, desafios, cartão e foto
const GDT=.2,SITE='https://jadermarques.github.io/lajeado-game-kart3d/',MEDF=[1.16,1.07,1],MEDN=['','BRONZE','PRATA','OURO'],MEDC=['#55527a','#d98a4a','#d5dbe2','#ffd23f'],DIAP=[0,3,1,5,2,6,4,7,8,9,10];
let TTM=null,TTD=null,GRV=null,FANT=null,TTS=null,TTI=0,TTL=null,TTN='',TTNT=0,FOTO=null,FOTOQ=0,CARD=null;
function ttLoad(){let o={};try{o=JSON.parse(localStorage.getItem('lbk3-tt'))||{}}catch(e){}const q=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};TTD={r:q(o.r),ref:q(o.ref),dia:q(o.dia)};
  for(const k in TTD.r){const r=TTD.r[k];if(!r||!(r.t>0)||!Array.isArray(r.g))delete TTD.r[k]}}
ttLoad();
function ttSalva(){try{localStorage.setItem('lbk3-tt',JSON.stringify(TTD))}catch(e){}}
const ttK=()=>CI+'-'+cc,ttPista=ci=>CIRCS[ci].n.replace(/^CIRCUITO (D[AO] )?/,'');
function ttRef(k){const r=TTD.ref[k];return r&&r.v===VERSION+'/'+V3D?r.t:0}
// medalha: 0 nenhuma, 1 bronze, 2 prata, 3 ouro (ouro = a volta do computador sozinho na pista)
// altura da linha do menu; com mais de 11 linhas (10 pistas e o desafio) a lista rola: TTV linhas na tela, a partir da TTR
const TTV=()=>Math.min(CIRCS.length+1,11),TTH=()=>Math.min(CIRCS.length>7?38:42,Math.floor(350/(TTV()+1)));let TTR=0;
function ttMed(t,ref){if(!(t>0)||!(ref>0))return 0;return t<=ref*MEDF[2]?3:t<=ref*MEDF[1]?2:t<=ref*MEDF[0]?1:0}
function medalha(x,y,r,m){ctx.fillStyle=m?'#c43c3c':'#3a3760';ctx.fillRect(x-r*.45,y-r*1.7,r*.9,r*1.1);ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=MEDC[m];ctx.fill();ctx.lineWidth=Math.max(1,r*.18);ctx.strokeStyle=m?'rgba(0,0,0,.35)':'#6a6696';ctx.stroke();
  if(m){ctx.beginPath();ctx.arc(x-r*.3,y-r*.3,r*.28,0,7);ctx.fillStyle='rgba(255,255,255,.55)';ctx.fill()}}
// desafio do dia: a mesma pista para todo mundo naquele dia, sempre em 100cc
function diaN(){const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)}
function diaDe(){return{ci:DIAP[diaN()%DIAP.length]%CIRCS.length,cc:1}}
function diaSeq(){let n=0,d=diaN();if(!TTD.dia[d])d--;while(TTD.dia[d]){n++;d--}return n}
function diaTxt(){const d=new Date();return String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')}
function ttNome(){let n='';try{n=pf()?pf().u:''}catch(e){}return(n||nomeDe(sel)).toUpperCase().replace(/[^0-9A-ZÀ-Ú ]/g,'').trim().slice(0,14)||'ALGUÉM'}
function ttNota(t){TTN=t;TTNT=4}
// começa: carrega a pista e vai para a escolha do piloto
function ttVai(tipo,ci,c,alvo){TTM={tipo,alvo:alvo||null};CH=null;cc=c;pick=ci;goPick()}
function ttAbre(){TTM=null;state='tt';TTI=0}
// largada: prepara a gravação, a volta de referência e o fantasma
function ttIni(on){FANT=null;GRV=null;TTS=null;if(!on||!TTM)return;GRV=[];const k=ttK(),r=TTD.r[k],ref=ttRef(k);let sim=null;if(!ref){sim=simStart();sim.k.tb=0}
  TTS={sim,ref,best:null,novo:0,ant:r?r.t:null,gi:0,dl:null,med0:r?ttMed(r.t,ref):0};const a=TTM.alvo;
  if(a&&a.gp&&!a.g){try{a.g=fantAbre(a.gp)}catch(e){a.g=null}}
  if(a&&a.g&&a.g.length>=4)FANT={g:a.g,dt:a.dur/Math.max(1,a.g.length/2-1),t:a.t,ci:a.sel,on:0,x:0,y:0,a:0,s:0};
  else if(!a&&r&&r.g.length>=4)FANT={g:r.g,dt:GDT,t:r.t,ci:r.sel??sel,on:0,x:0,y:0,a:0,s:0}}
function ttPasso(){if(!TTS||!PL)return;
  if(TTS.sim){if(!TTS.sim.done)simRun(TTS.sim,300);else{TTS.ref=TTS.sim.best||0;TTS.sim=null;if(TTS.ref){TTD.ref[ttK()]={v:VERSION+'/'+V3D,t:TTS.ref};ttSalva()}}}
  if(state!=='race'||PL.lap<1||PL.fin||PL.dq){if(FANT&&(PL.fin||PL.dq))FANT.on=0;return}
  const tau=raceT-PL.lapStart,pl=PL.prog-(PL.lap-1)*LF;
  if(GRV&&tau>=GRV.length/2*GDT)GRV.push(Math.round(pl*10),Math.round(PL.d*10)+(PL.alt?3000:0));
  if(FANT){const g=FANT.g,n=g.length/2,f=tau/FANT.dt,i=Math.floor(f);
    if(i>=n-1)FANT.on=0;else{const u=f-i,dp=(g[2*i+2]-g[2*i])/10,al=g[2*i+1]>1500?1:0,b0=g[2*i+1]-3000*al,b1=g[2*i+3]>1500?g[2*i+3]-3000:g[2*i+3],dd=(b1-b0)/10,p=g[2*i]/10+dp*u,d=b0/10+dd*u;FANT.alt=al;dvLiga(al);const q=ptAt(S0+p,d);dvLiga(0);
      FANT.on=1;FANT.x=q[0];FANT.y=q[1];FANT.s=((S0+p)%L+L)%L;FANT.a=q[2]+Math.atan2(dd,Math.max(.6,dp))}
    // diferença ao vivo: em que instante o fantasma passou por este ponto da volta
    let j=TTS.gi;const P=pl*10;while(j<n-2&&g[2*j+2]<=P)j++;TTS.gi=j;
    if(P>=g[2*j]&&P<=g[2*j+2]){const w=(P-g[2*j])/Math.max(1,g[2*j+2]-g[2*j]);TTS.dl=tau-(j+w)*FANT.dt}else if(j>=n-2&&tau>FANT.t)TTS.dl=tau-FANT.t}}
function ttVolta(t){const k=ttK(),r=TTD.r[k];TTS.gi=0;TTS.dl=null;TTS.ult=t;if(TTS.best==null||t<TTS.best)TTS.best=t;
  if(!r||t<r.t){TTD.r[k]={t,g:GRV,sel,n:r&&r.n||0};TTS.novo=1;sfx('item');if(!TTM.alvo)FANT={g:GRV,dt:GDT,t,ci:sel,on:0,x:0,y:0,a:0,s:0};ttSalva()}
  GRV=[]}
function ttFim(){const b=TTS.best,r=TTD.r[ttK()];if(r)r.n=(r.n||0)+1;
  if(TTM.tipo==='dia'&&b!=null){const n=diaN(),o=TTD.dia[n];if(!o||b<o.t)TTD.dia[n]={t:b};for(const q in TTD.dia)if(+q<n-40)delete TTD.dia[q]}
  ttSalva();msg='';msgT=0;musFin(!PL.dq&&b!=null)}
// placar da corrida contra o relógio
function ttLapHud(HL){const lp=PL.laps,b=lp.length?Math.min(...lp):null;txt('MELHOR VOLTA',HL+18,350,8,'#9fe8a8');txt(fmt(b),HL+18,364,14,'#fff');
  txt('ESTA VOLTA',HL+18,392,8,'#cfe0ff');txt(fmt(PL.lap>=1&&!PL.fin?raceT-PL.lapStart:null),HL+18,406,14,'#ffd23f')}
function ttHud(HL,HR){if(TTNT>0&&state!=='result'&&state!=='tt'){TTNT-=1/60;e1Txt(TTN,HR+504,108,'700 11px','#9ff0dc','right')}
  if(!TTM||!TTS||!PL||(state!=='race'&&state!=='count'))return;const X=HR+504,Y=topoDir(),a=TTM.alvo,W=150;
  e1Caixa(X-W,Y,W,50,'#5fe0c0');e1Txt(a?'DESAFIO DE '+a.n:FANT?'SEU FANTASMA':'CONTRA O RELÓGIO',X-W+7,Y+4,'700 9px','#9ff0dc');
  e1Txt(a?fmt(a.t):FANT?fmt(FANT.t):'Faça a primeira volta',X-W+7,Y+13,a||FANT?'italic 800 15px':'600 12px','#fff');
  if(TTS.dl!=null&&state==='race'){const d=TTS.dl;e1Txt((d<0?'-':'+')+Math.abs(d).toFixed(2).replace('.',',')+' s',X-7,Y+13,'italic 800 15px',d<0?'#8ff0b0':'#ff9f9f','right')}
  const ref=TTS.ref;if(ref){const m=ttMed(TTS.best,ref),p=m<3?m+1:3;e1Txt(m>=3?'OURO GARANTIDO':(p===2?'PARA A PRATA: ':'PARA O '+MEDN[p]+': ')+fmt(ref*MEDF[p-1]),X-W+7,Y+33,'700 10px',MEDC[p])}
  else e1Txt('calculando as medalhas...',X-W+7,Y+33,'600 10px','#b9b3ff')}
// tela do resultado
const TTO=['TENTAR DE NOVO','DESAFIAR UM AMIGO (COPIA O LINK)','CARTÃO DO RESULTADO','SAIR'];
function ttResult(){if(TTS&&TTS.sim){while(!TTS.sim.done)simRun(TTS.sim,4000);ttPasso()}
  ctx.fillStyle='rgba(10,8,40,.86)';ctx.fillRect(40,30,432,388);ctx.strokeStyle='#5fe0c0';ctx.lineWidth=4;ctx.strokeRect(40,30,432,388);
  const a=TTM.alvo,b=TTS?TTS.best:null,ref=TTS?TTS.ref:0,m=ttMed(b,ref),k=ttK(),r=TTD.r[k];
  txt(TTM.tipo==='dia'?'DESAFIO DO DIA · '+diaTxt():a?'DESAFIO DE '+a.n:'CONTRA O RELÓGIO',256,44,13,'#5fe0c0','center');
  txt(ttPista(CI)+' · '+CC[cc].n,256,66,8,'#cfe0ff','center');
  const lp=PL.laps;if(!lp.length)txt('NENHUMA VOLTA COMPLETA',256,128,10,'#ff9a8a','center');
  lp.forEach((t,i)=>{const x=256+(i-(lp.length-1)/2)*118;txt('VOLTA '+(i+1),x,88,7,'#8f8cc8','center');txt(fmt(t),x,100,10,t===b?'#9fe8a8':'#fff','center')});
  if(b!=null){txt('MELHOR VOLTA',256,128,8,'#cfe0ff','center');txt(fmt(b),256,142,26,'#ffd23f','center');
    medalha(104,152,17,m);txt(m?MEDN[m]:'SEM MEDALHA',104,176,7,m?MEDC[m]:'#8f8cc8','center')}
  let y=198;const L1=(t,c)=>{txt(t,256,y,8,c,'center');y+=16};
  if(b!=null&&ref)L1(m===3?'VOCÊ BATEU O TEMPO DO COMPUTADOR':(m===1?'PARA A PRATA':m===2?'PARA O OURO':'PARA O BRONZE')+' FALTAM '+(b-ref*MEDF[m]).toFixed(2).replace('.',',')+' s',MEDC[m===3?3:m+1]);
  if(a&&b!=null){const d=b-a.t;L1(Math.abs(d)<.005?'EMPATE COM '+a.n+': MESMO TEMPO':d<0?'VOCÊ VENCEU '+a.n+' POR '+(-d).toFixed(2).replace('.',',')+' s':a.n+' SEGUE NA FRENTE POR '+d.toFixed(2).replace('.',',')+' s',d<.005?'#9fe8a8':'#ff9a8a')}
  if(TTS&&TTS.novo&&b!=null)L1(TTS.ant?'NOVO RECORDE! ANTES: '+fmt(TTS.ant):a?'SEU PRIMEIRO TEMPO NESTA PISTA':'PRIMEIRO TEMPO NESTA PISTA: O FANTASMA É VOCÊ','#ffd23f');else if(r)L1('SEU RECORDE: '+fmt(r.t),'#9fe8a8');
  if(TTM.tipo==='dia'){const o=TTD.dia[diaN()],s=diaSeq();L1('HOJE: '+fmt(o?o.t:null)+(s>1?' · '+s+' DIAS SEGUIDOS':''),'#cfe0ff')}
  if(ref)L1('OURO '+fmt(ref*MEDF[2])+' · PRATA '+fmt(ref*MEDF[1])+' · BRONZE '+fmt(ref*MEDF[0]),'#8f8cc8');
  TTO.forEach((o,i)=>txt((menuI===i?'▶ ':'  ')+o,256,318+i*18,9,menuI===i?'#ffd23f':b==null&&(i===1||i===2)?'#6a6696':'#fff','center'));
  if(TTNT>0){TTNT-=1/60;txt(TTN,256,398,7,'#9ff0dc','center')}cardHud()}
function ttResultKeys(){if(CARD){if(ok()||hit('Escape'))CARD=null;return}if(hit('ArrowUp'))menuI=(menuI+3)%4;if(hit('ArrowDown'))menuI=(menuI+1)%4;if(hit('Escape')){ttAbre();return}if(ok())ttOpt(menuI)}
function ttOpt(i){const b=TTS?TTS.best:null;sfx('item');if(i===0)newRace();else if(i===1){if(b!=null)ttCopia()}else if(i===2){if(b!=null)cardFaz()}else ttAbre()}
function ttClick(x,y){if(CARD){CARD=null;return}const i=Math.floor((y-312)/18);if(i>=0&&i<4){menuI=i;ttOpt(i)}}
// ---- menu CONTRA O RELÓGIO: desafio do dia e as pistas (8 desde a 0.18.0: linhas mais juntas para caber), com as medalhas de cada cilindrada
function ttTela(){chBg();const n=CIRCS.length+1,D=diaDe();
  if(TTL){ctx.fillStyle='rgba(13,11,42,.94)';ctx.fillRect(66,120,380,200);ctx.strokeStyle='#5fe0c0';ctx.lineWidth=3;ctx.strokeRect(66,120,380,200);
    txt(TTL.n+' DESAFIOU VOCÊ',256,140,14,'#5fe0c0','center');txt(ttPista(TTL.ci)+' · '+CC[TTL.cc].n,256,172,10,'#fff','center');txt('VOLTA A BATER',256,200,8,'#cfe0ff','center');txt(fmt(TTL.t),256,214,26,'#ffd23f','center');
    txt(TTL.gp?'Você corre contra o fantasma de '+TTL.n:'Vale a sua melhor volta',256,256,7,'#cfe0ff','center');txt('ENTER ACEITA · ESC DEPOIS',256,288,8,'#fff','center');
    if(hit('Escape')){TTL=null;sfx('item')}else if(ok()){const a=TTL;TTL=null;sel=sel??0;ttVai('link',a.ci,a.cc,a)}return}
  txt('CONTRA O RELÓGIO',256,18,18,'#5fe0c0','center');txt('Sozinho na pista, contra o seu fantasma. Vale a melhor volta.',256,44,7,'#cfe0ff','center');
  if(TTI<TTR)TTR=TTI;if(TTI>=TTR+TTV())TTR=TTI-TTV()+1;if(TTR>0)txt('▲',484,68,8,'#ffd23f','center');if(TTR+TTV()<n)txt('▼',484,54+TTV()*TTH(),8,'#ffd23f','center');
  for(let i=TTR;i<TTR+TTV();i++){const y=66+(i-TTR)*TTH(),on=i===TTI,dia=i===0,ci=dia?D.ci:i-1,c=dia?D.cc:cc,k=ci+'-'+c,r=TTD.r[k];
    ctx.fillStyle=on?'#3a35a0':dia?'rgba(95,224,192,.12)':'rgba(10,8,40,.55)';ctx.fillRect(40,y-4,432,TTH()-2);if(on){ctx.strokeStyle='#ffd23f';ctx.lineWidth=2;ctx.strokeRect(40,y-4,432,TTH()-2)}
    if(dia){const o=TTD.dia[diaN()],s=diaSeq();txt((on?'▶ ':'')+'DESAFIO DO DIA · '+diaTxt(),52,y,10,on?'#ffd23f':'#5fe0c0');txt(ttPista(ci)+' · '+CC[c].n+(s>1?' · '+s+' dias seguidos':''),52,y+(TTH()<30?11:14),TTH()<30?6:7,'#cfe0ff');
      txt(o?fmt(o.t):'AINDA NÃO CORREU',460,y+6,o?11:7,o?'#fff':'#ff9a8a','right')}
    else{txt((on?'▶ ':'')+ttPista(ci),52,y+2,10,on?'#ffd23f':'#fff');txt(r?(r.n||1)+(r.n>1?' tentativas':' tentativa'):'sem tempo',52,y+15,6,'#8f8cc8');
      for(let j=0;j<3;j++){const q=TTD.r[ci+'-'+j];medalha(300+j*26,y+16,7,q?ttMed(q.t,ttRef(ci+'-'+j)):0);if(j===cc){ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.strokeRect(289+j*26,y-1,22,28)}}
      txt(r?fmt(r.t):"--'--\"--",460,y+6,11,r?'#fff':'#6a6696','right')}}
  txt('← → CILINDRADA: '+CC[cc].n+' (as três medalhas são de 50, 100 e 150cc)',256,66+TTV()*TTH(),7,'#ffd23f','center');txt('↑ ↓ ESCOLHE · ENTER CORRE · ESC VOLTA',256,82+TTV()*TTH(),7,'#cfe0ff','center');
  if(hit('ArrowUp')){TTI=(TTI+n-1)%n;sfx('item')}if(hit('ArrowDown')){TTI=(TTI+1)%n;sfx('item')}if(hit('ArrowLeft')){cc=(cc+2)%3;sfx('item')}if(hit('ArrowRight')){cc=(cc+1)%3;sfx('item')}
  if(hit('Escape')){state='title';sfx('item')}else if(ok())ttEscolhe(TTI)}
function ttEscolhe(i){if(i===0){const D=diaDe();ttVai('dia',D.ci,D.cc)}else ttVai('livre',i-1,cc)}
function ttTelaClick(x,y){if(TTL){pressed[y>270?'Enter':'Escape']=1;return}const n=CIRCS.length+1,i=Math.floor((y-62)/TTH())+TTR;if(i>=TTR&&i<TTR+TTV()){if(TTI===i||MODE===2){TTI=i;ttEscolhe(i)}else{TTI=i;sfx('item')}}else if(y>=62+TTV()*TTH()&&y<78+TTV()*TTH()){cc=(cc+1)%3;sfx('item')}else if(y>=78+TTV()*TTH())pressed.Escape=1}
// ---- desafio por link: ?d=1.pista.cc.piloto.tempo(ms).duração(ms).nome.fantasma
function b64u(u){let s='';for(const b of u)s+=String.fromCharCode(b);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function u64b(t){const s=atob(t.replace(/-/g,'+').replace(/_/g,'/'));const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
function fantFecha(g){const n0=g.length/2;if(n0<2)return'';const m=Math.min(n0,300),u=new Uint8Array(m*3);for(let j=0;j<m;j++){const f=j*(n0-1)/(m-1),i=Math.min(n0-2,Math.floor(f)),w=f-i,p=g[2*i]+(g[2*i+2]-g[2*i])*w,d=g[2*i+1]+(g[2*i+3]-g[2*i+1])*w;
    const P=clamp(Math.round(p/10/LF*65535),0,65535),D=clamp(Math.round(d/2)+128,0,255);u[3*j]=P>>8;u[3*j+1]=P&255;u[3*j+2]=D}return b64u(u)}
function fantAbre(t){const u=u64b(t),g=[];for(let j=0;j+2<u.length;j+=3)g.push(Math.round((u[j]<<8|u[j+1])/65535*LF*10),(u[j+2]-128)*2);return g}
function ttUrl(){const r=TTD.r[ttK()],t=TTS.best,meu=r&&r.t===t,base=/github\.io$|^localhost$|^127\./.test(location.hostname)?location.origin+location.pathname:SITE;
  return base+'?d='+[1,CI,cc,sel,Math.round(t*1000),meu?Math.round((r.g.length/2-1)*GDT*1000):0,encodeURIComponent(ttNome()).replace(/\./g,''),meu?fantFecha(r.g):''].join('.')}
function ttCopia(){const u=ttUrl(),t='Fiz '+fmt(TTS.best)+' em '+ttPista(CI)+' ('+CC[cc].n+') no Lajeado Bit Kart 3D. Consegue bater? '+u;
  const velho=()=>{try{const a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();const k=document.execCommand('copy');a.remove();ttNota(k?'LINK COPIADO: COLE NO WHATSAPP':'NÃO DEU PARA COPIAR NESTE NAVEGADOR')}catch(e){ttNota('NÃO DEU PARA COPIAR NESTE NAVEGADOR')}};
  window.lbkLink=u;try{if(MODE===2&&navigator.share){navigator.share({text:t}).catch(()=>{});return}navigator.clipboard.writeText(t).then(()=>ttNota('LINK COPIADO: COLE NO WHATSAPP'),velho)}catch(e){velho()}}
function ttLink(){try{const q=new URLSearchParams(location.search).get('d');if(!q)return;const p=q.split('.');if(p[0]!=='1'||p.length<7)return;const ci=+p[1],c=+p[2],s=+p[3],t=+p[4]/1000,dur=+p[5]/1000;
    if(!(ci>=0&&ci<CIRCS.length&&c>=0&&c<3&&s>=0&&s<8&&t>5&&t<3600))return;const n=decodeURIComponent(p[6]).toUpperCase().replace(/[^0-9A-ZÀ-Ú ]/g,'').trim().slice(0,14)||'ALGUÉM';
    TTL={ci:ci|0,cc:c|0,sel:s|0,t,dur,n,gp:dur>0&&p[7]&&/^[\w-]+$/.test(p[7])?p[7]:''};state='tt'}catch(e){}}
// ---- foto da corrida (tecla G) e cartão do resultado
function fotoPega(r){try{if(r&&window.R3D&&R3D.on)render();const src=window.R3D&&R3D.on?R3D.tela:buf,c=cnv(src.width,src.height);c.getContext('2d').drawImage(src,0,0);return c}catch(e){return null}}
function imgSalva(c,nome){try{c.toBlob(b=>{if(!b)return;try{const f=new File([b],nome,{type:'image/jpeg'});if(MODE===2&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f]}).catch(()=>{});return}}catch(e){}
    const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=nome;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)},'image/jpeg',.9)}catch(e){}}
function cTxt(g,t,x,y,f,c,al){g.font=f;g.textAlign=al||'left';g.textBaseline='top';g.fillStyle='rgba(0,0,0,.75)';g.fillText(t,x+3,y+3);g.fillStyle=c;g.fillText(t,x,y)}
function cFundo(g,W,H){if(FOTO){const s=Math.max(W/FOTO.width,H/FOTO.height),w=FOTO.width*s,h=FOTO.height*s;g.imageSmoothingEnabled=true;g.drawImage(FOTO,(W-w)/2,(H-h)/2,w,h)}else{g.fillStyle='#1d1b4a';g.fillRect(0,0,W,H)}}
function fotoSalva(){const f=fotoPega();if(!f)return;const W=f.width,H=f.height,c=cnv(W,H),g=c.getContext('2d'),u=H/448;g.drawImage(f,0,0);
  const gr=g.createLinearGradient(0,H-90*u,0,H);gr.addColorStop(0,'rgba(10,8,40,0)');gr.addColorStop(1,'rgba(10,8,40,.85)');g.fillStyle=gr;g.fillRect(0,H-90*u,W,90*u);
  cTxt(g,'LAJEADO BIT KART 3D',14*u,H-40*u,'italic 800 '+22*u+'px '+FPOS,'#ffd23f');cTxt(g,(lastName?lastName+' · ':'')+ttPista(CI),14*u,H-18*u,'600 '+11*u+'px '+FPOS,'#fff');
  cTxt(g,'jadermarques.github.io/lajeado-game-kart3d',W-14*u,H-18*u,'600 '+11*u+'px '+FPOS,'#cfe0ff','right');imgSalva(c,'lajeado-kart-foto.jpg');ttNota('FOTO SALVA');sfx('item')}
function cardFaz(){const W=1080,H=1080,c=cnv(W,H),g=c.getContext('2d'),F=FPOS;cFundo(g,W,H);
  let gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'rgba(10,8,40,.78)');gr.addColorStop(.22,'rgba(10,8,40,.1)');gr.addColorStop(.5,'rgba(10,8,40,.25)');gr.addColorStop(1,'rgba(10,8,40,.94)');g.fillStyle=gr;g.fillRect(0,0,W,H);
  cTxt(g,'LAJEADO BIT',60,48,'italic 800 76px '+F,'#ffd23f');cTxt(g,'KART 3D',60,122,'italic 800 104px '+F,'#ff5a4a');
  const tt=TTM&&TTS,a=tt?TTM.alvo:null,b=tt?TTS.best:null,m=tt?ttMed(b,TTS.ref):0,nome=ttNome(),pil=nomeDe(sel).toUpperCase();
  const rot=tt?(TTM.tipo==='dia'?'DESAFIO DO DIA · '+diaTxt():a?'DESAFIO DE '+a.n:'CONTRA O RELÓGIO'):(PL.dq?'CORRIDA':PL.place+'º LUGAR'),tempo=tt?fmt(b):fmt(PL.fin||null);
  cTxt(g,rot,60,620,'700 54px '+F,tt?'#5fe0c0':'#ffd23f');cTxt(g,ttPista(CI).toUpperCase()+' · '+CC[cc].n,60,686,'700 46px '+F,'#fff');
  cTxt(g,tempo,60,744,'italic 800 190px '+F,'#fff');cTxt(g,tt?'MELHOR VOLTA':'TEMPO DA CORRIDA',64,944,'700 34px '+F,'#cfe0ff');
  if(m){g.fillStyle='#c43c3c';g.fillRect(880,690,70,90);g.beginPath();g.arc(915,820,78,0,7);g.fillStyle=MEDC[m];g.fill();g.lineWidth=12;g.strokeStyle='rgba(0,0,0,.35)';g.stroke();g.beginPath();g.arc(890,795,22,0,7);g.fillStyle='rgba(255,255,255,.55)';g.fill();cTxt(g,MEDN[m],915,912,'800 40px '+F,MEDC[m],'center')}
  if(a&&b!=null&&b<a.t-.005)cTxt(g,'VENCI '+a.n+' POR '+(a.t-b).toFixed(2).replace('.',',')+' s',1020,620,'700 44px '+F,'#9fe8a8','right');
  cTxt(g,(nome!==pil?nome+' · ':'')+pil,60,994,'700 36px '+F,'#ffd23f');cTxt(g,'Consegue bater?  jadermarques.github.io/lajeado-game-kart3d',1020,1000,'600 30px '+F,'#fff','right');
  CARD={c,t:0};imgSalva(c,'lajeado-kart-resultado.jpg');sfx('item')}
function cardHud(){if(!CARD)return;ctx.fillStyle='rgba(6,5,24,.9)';ctx.fillRect(-OX,0,WL,448);ctx.imageSmoothingEnabled=true;ctx.drawImage(CARD.c,96,34,320,320);ctx.imageSmoothingEnabled=false;ctx.strokeStyle='#ffd23f';ctx.lineWidth=3;ctx.strokeRect(96,34,320,320);
  txt(MODE===2?'ESCOLHA PARA ONDE MANDAR A IMAGEM':'IMAGEM SALVA NA PASTA DE DOWNLOADS',256,372,8,'#9ff0dc','center');txt('Mande no WhatsApp ou poste junto com o link do desafio',256,390,7,'#cfe0ff','center');txt('ENTER FECHA',256,412,8,'#fff','center')}
let camD=CAMD;
function camLivre(){const M=.7,R=CAMD+M,ax=PL.x,ay=PL.y,bx=-Math.cos(cam.a)*R,by=-Math.sin(cam.a)*R;let u=1;
  for(const f of FAC){if(f.tr||f.ln||f.zb>2||f.zt<1.5)continue;const px=f.x1-ax,py=f.y1-ay;if(px*px+py*py>10000)continue;const qx=f.x2-f.x1,qy=f.y2-f.y1,D=bx*qy-by*qx;if(Math.abs(D)<1e-6)continue;
    const t=(px*qy-py*qx)/D,v=(px*by-py*bx)/D;if(t>0&&t<u&&v>=0&&v<=1)u=t}
  return u<1?Math.max(1.6,u*R-M):CAMD}
function updCam(dt){const t=PL.spin>0?PL.m:PL.a+(PL.drift?-PL.drift*.18:0);if(CIR.luar&&PL.fin&&raceT-PL.fin>1.2)cam.a+=adiff(.47,cam.a)*Math.min(1,1.1*dt);else cam.a+=adiff(t,cam.a)*Math.min(1,(PL.spin>0?3:7)*dt);const cd=camLivre();camD=cd<camD?cd:Math.min(cd,camD+3*dt);cam.x=PL.x-camD*Math.cos(cam.a);cam.y=PL.y-camD*Math.sin(cam.a);lenteStep(dt)}

// ---- saltos de ladeira e câmeras (scripts/ladeira.js)
let CAMV=0,VOOK=0;try{CAMV=clamp(+localStorage.getItem('lbk3-cam')|0,0,2)}catch(e){}
function decola(k){k.hv=Math.min(9.5,3+k.v*.15);k.hz=.01;k.voo=1;k.steer=0;k.drift=0;k.dc=0;if(k===PL)sfx('hop')}
function pousa(k){k.voo=0;const i=k.idx,e=Math.abs(adiff(k.m,Math.atan2(TNY[i],TNX[i]))),fora=Math.abs(k.d)>HWA[i]+.4;
  if(e<.1&&!fora){k.boost=Math.max(k.boost,.6);if(k===PL&&state==='race'){sfx('boost');msg='POUSO PERFEITO!';msgT=.9}}
  else if(e>.26||fora){k.v*=.84;if(typeof dano==='function')dano(k,'muro',5+e*18,0);if(k===PL&&state==='race'){sfx('bump');msg='POUSO TORTO';msgT=.9}}}
window.LBKCAM={get v(){return CAMV},muda(){CAMV=(CAMV+1)%3;try{localStorage.setItem('lbk3-cam',CAMV)}catch(e){}}};
function camVStep(dt){if(PL&&(state==='race'||state==='count')&&!paused&&hit('KeyV')){CAMV=(CAMV+1)%3;try{localStorage.setItem('lbk3-cam',CAMV)}catch(e){}sfx('item');msg=['CÂMERA NORMAL','CÂMERA BAIXA','CÂMERA DO CAPACETE'][CAMV];msgT=1.2}
  VOOK+=((PL&&PL.voo&&PL.hz>0?1:0)-VOOK)*Math.min(1,dt*5);if(window.R3D){R3D.camv=CAMV;R3D.vooK=VOOK}}

// ---- corrida nos dois caminhos (scripts/desvio.js)
const dvPega=()=>({TX,TY,TNX,TNY,K,RL,KR,HWA,WLA,WRA,TLA,TRA,ELV,SLP,NAME,MUS,CVS,CVK,PJB});
function dvPoe(o){({TX,TY,TNX,TNY,K,RL,KR,HWA,WLA,WRA,TLA,TRA,ELV,SLP,NAME,MUS,CVS,CVK,PJB}=o)}
function dvLiga(a){if(!DV||!DV.ok||DVON===a)return;const o=dvPega();if(DVON)DVA=o;else DVM=o;DVON=a;dvPoe(a?DVA:DVM)}
// roda fn com a pista inteira de amostras (gente da calçada dos atalhos, no desenho)
function dvCena(fn){if(!DV||!DV.ok)return fn();const n=N,l=L;dvLiga(0);N=DVNT;L=N*DS;DV.ok=0;try{return fn()}finally{N=n;L=l;DV.ok=1}}
// posição na cadeia do cenário: é por ela que a ficha da pista diz onde há paralelepípedo e chão batido
const dvS=s=>{if(!DVON)return s;const q=(((s%L)+L)%L)/DS,i=Math.floor(q)%N;return DV.scn[i]>=0?DV.scn[i]:s};
const dvJ=(a,b)=>!DV||(a.sep|0)===(b.sep|0);
function dvPronto(){if(!DV)return;const nm=DV.nm;N=nm;L=N*DS;LF=L;MUS=null;CVS=CVK=PJB=null;
  // boca da bifurcação: sem parede entre a avenida e o atalho
  WLA=Float32Array.from(WLA);WRA=Float32Array.from(WRA);const M=dvPega();buildLine();M.RL=RL;M.KR=KR;
  const c=a=>a.slice(0,nm),A={};for(const k of ['TX','TY','TNX','TNY','K','HWA','WLA','WRA','TLA','TRA','ELV','SLP','NAME'])A[k]=c(M[k]);
  DV.scn=new Float32Array(nm).fill(-1);DV.f=[];
  DV.br.forEach(([a,b,i0,i1],q)=>{const n=i1-i0,La=(b-a)*DS,E=40,R=20,st=new Float32Array(n);
    // passo entre amostras: 2 m perto das pontas (igual ao da avenida), menor no meio, na conta exata do comprimento do atalho
    const w=j=>{const m=Math.min(j,n-1-j);return m<E?0:Math.min(1,(m-E)/R)};let sw=0;for(let j=0;j<n;j++)sw+=w(j);const k=(n*DS-La)/sw;let u=0;const P=[0];for(let j=0;j<n;j++){st[j]=DS-k*w(j);u+=st[j];P.push(u)}
    const f={i0,i1,q,sep:new Uint8Array(n+1),La,Lm:n*DS};
    for(let j=0;j<=n;j++){const i=(i0+j)%nm,v=clamp(P[j]/DS,0,b-a-1e-4),x=a+Math.floor(v),t=v-Math.floor(v),mi=k=>M[k][x]*(1-t)+M[k][x+1]*t;
      for(const k of ['TX','TY','HWA','WLA','WRA','ELV'])A[k][i]=mi(k);const nx=mi('TNX'),ny=mi('TNY'),l=Math.hypot(nx,ny);A.TNX[i]=nx/l;A.TNY[i]=ny/l;A.K[i]=mi('K');A.SLP[i]=mi('SLP');A.TLA[i]=M.TLA[x];A.TRA[i]=M.TRA[x];A.NAME[i]=M.NAME[x];DV.scn[i]=(a+v)*DS}
    for(let j=0;j<=n;j++){const i=(i0+j)%nm,x=A.TX[i],y=A.TY[i];let m=1e9;for(let z=j-40;z<=j+40;z++){const e=(i0+z+nm)%nm;m=Math.min(m,Math.hypot(M.TX[e]-x,M.TY[e]-y)-M.HWA[e])}f.sep[j]=m>A.HWA[i]+2.5?1:0}
    f.e0=f.sep.indexOf(1);f.e1=f.sep.lastIndexOf(1);DV.f.push(f);
    // lado para onde o atalho sai: o muro da avenida e o do atalho se afastam enquanto os dois asfaltos se tocam
    for(let j=0;j<=n;j++){if(j>f.e0+5&&j<f.e1-5)continue;const i=(i0+j)%nm;for(const [de,pa] of [[M,A],[A,M]]){const g=((pa.TX[i]-de.TX[i])*-de.TNY[i]+(pa.TY[i]-de.TY[i])*de.TNX[i]);if(Math.abs(g)<.4)continue;const W=g>0?de.WRA:de.WLA;W[i]=Math.max(W[i],Math.min(Math.abs(g)+pa.HWA[i],de.HWA[i]+13))}}});
  dvPoe({...M,...A,RL:null,KR:null,MUS:null,CVS:null,CVK:null,PJB:null});buildLine();DVA=dvPega();dvPoe(M);DVM=M;DVON=0;DV.ok=1}
const dvFork=i=>{for(const f of DV.f)if(i>=f.i0&&i<=f.i1)return f;return null};
// em qual dos dois caminhos está este ponto (h = amostra por perto): o que tem o meio do asfalto mais perto, em proporção
function dvOnde(x,y,h,at){dvLiga(0);let p=proj(x,y,h);const a=Math.abs(p.d)-HWA[p.i];dvLiga(1);p=proj(x,y,h);const b=Math.abs(p.d)-HWA[p.i];return b<a-.3?1:a<b-.3?0:at|0}
// antes de mexer num kart: acerta o caminho dele e troca as listas da pista
function dvDe(k){if(!DV||!DV.ok)return;if(OBV)obLiga(obV(k));const f=dvFork(k.idx);
  if(!f){k.alt=k.sep=k.boca=0;k.dvk=-1;dvLiga(0);return}
  const j=k.idx-f.i0,livre=j<f.e0+4||j>f.e1-4,robo=k.ai||k===PL&&(k.fin||PERF&&PERF.auto);
  if(OBV)k.alt=CIR.obras.planos[OBL][f.q];
  else if(robo){const c=k.lap*4+f.q;if(k.dvk!==c){k.dvk=c;if(j<f.e0-6)k.alt=k.sim?0:rnd()<(CIR.dvp||[.4,.4])[f.q]?1:0;else if(livre)k.alt=dvOnde(k.x,k.y,k.idx,k.alt)}}
  else if(livre)k.alt=dvOnde(k.x,k.y,k.idx,k.alt);
  k.sep=k.alt&&f.sep[j]?1:0;k.boca=livre?1:0;k.dvq=f.q;dvLiga(k.alt|0)}
function elvK(k){if(!DV||!DV.ok)return elv(k.s);const d=DVON;dvLiga(k.alt|0);const e=elv(k.s);dvLiga(d);return e}
// inclinação da rua na direção em que o kart aponta
function slpK(k,i){const d=DVON;dvLiga(k.alt|0);const e=SLP[i]*Math.cos(adiff(k.a,Math.atan2(TNY[i],TNX[i])));dvLiga(d);return e}

// ---- areia da margem e pista flutuante (scripts/rio.js)
const RIOB={};let RIOI=-1,RIOT=0,RIOBUF=null;window.LBKRIO={get b(){return RIOB}};
function flutEm(s){return !!(CIR&&CIR.flut)&&CIR.flut.some(q=>s>=q[0]&&s<q[1])}
function areiaEm(s){return !!(CIR&&CIR.areia)&&CIR.areia.some(q=>s>=q[0]&&s<q[1])}
function rioPuxa(k,dt){if(!CIR.flut||k.hz>0||k.fin)return;const s=k.s,u=clamp(k.v/26,0,1);
  if(areiaEm(s)){const f=(k.rf||(k.rf=1+KARTS.indexOf(k)*1.7));k.a+=(Math.sin(s*.29+f)*.05+Math.sin(s*.83+f*2.1)*.035)*u*dt;return}
  if(!flutEm(s))return;const a=CIR.flut[0][0]+30,n=Math.floor((s-a)/CIR.emenda);
  if(k.rn!==undefined&&n>k.rn&&n>=0&&s<CIR.flut[0][1]-20){RIOB[n]=time;if(k.v>8){k.hv=Math.min(2.7,1+k.v*.038);k.hz=.01;k.a+=(((n*7+KARTS.indexOf(k)*3)%5)-2)*.011*u;if(k===PL&&state==='race')rioBate(n,1)}}
  k.rn=n}
function rioBate(i,forte){if(!AC)return;const t=AC.currentTime;if(!forte&&t<RIOT)return;RIOT=t+.04;
  if(!RIOBUF){RIOBUF=AC.createBuffer(1,AC.sampleRate*.14|0,AC.sampleRate);const d=RIOBUF.getChannelData(0);for(let j=0;j<d.length;j++)d[j]=(Math.random()*2-1)*Math.pow(1-j/d.length,4)}
  const h=(((i*2654435761)>>>0)%1000)/1000,o=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();o.buffer=RIOBUF;o.playbackRate.value=forte?.42:.62+h*.85;f.type='bandpass';f.frequency.value=forte?150:230+h*560;f.Q.value=forte?1.2:2.4;g.gain.value=forte?.5:.13+.13*h;o.connect(f);f.connect(g);g.connect(AC.destination);o.start(t)}
function rioSom(){if(!CIR||!CIR.flut||!PL||paused||(state!=='race'&&state!=='done'))return;if(PL.hz>0||!flutEm(PL.s)||Math.abs(PL.v)<1.5)return;const i=Math.floor(PL.s/1.15);if(i!==RIOI){RIOI=i;rioBate(i,0)}}

// ---- da lua ao sol (scripts/luar.js)
let LUK=0;window.LBKLUAR={get k(){return LUK}};
function luarHora(){const T=CIR.luar;if(!PL||!(state==='race'||state==='done'||state==='result'))return 0;const s=PL.fin?1e9:PL.prog<0?0:PL.s;if(s<=T[0][0])return 0;for(let i=1;i<T.length;i++)if(s<T[i][0]){const a=T[i-1],b=T[i];return a[1]+(b[1]-a[1])*(s-a[0])/(b[0]-a[0])}return 1}
function luarPasso(){const k=luarHora();LUK=state==='race'&&Math.abs(k-LUK)<.02?LUK+(k-LUK)*.08:k;DUSK=LUK<.3?1:LUK>.72?-1:1-(LUK-.3)/.42;NW=DUSK<0?0:.62*clamp((DUSK-.2)/.5,0,1)}

// ---- noite na mata: bicho que atravessa a pista (scripts/susto.js)
const SUSTO={ev:[],at:null,pl:null,pp:0,n:0,grilo:0,coruja:6,galho:11};window.LBKSUSTO=SUSTO;
const SUSTO_ESPERA=.45,SUSTO_VOO=.85; // olhos na moita, depois o pulo
function sustoEm(s){return !!(CIR&&CIR.susto)&&CIR.susto.some(q=>s>=q[0]&&s<q[1])}
function sustoSorteia(){SUSTO.ev=[];SUSTO.at=null;const T=CIR.susto,r=Math.random;let ant=-1;
  for(let l=0;l<LAPS;l++){const dois=l>0&&r()<.45,a=l===0?(r()*T.length|0):(ant+1)%T.length,q=dois?T.map((_,i)=>i):[a];ant=a;
    for(const i of q){const [x,y]=T[i];SUSTO.ev.push({p:l*LF+x+r()*(y-x),sd:r()<.5?-1:1,ok:0})}}
  SUSTO.ev.sort((a,b)=>a.p-b.p)}
function sustoPasso(dt){if(!PL||state!=='race')return;
  if(SUSTO.pl!==PL||PL.prog<SUSTO.pp-200){SUSTO.pl=PL;sustoSorteia()}SUSTO.pp=PL.prog;
  const A=SUSTO.at;if(A){A.t+=dt;if(!A.som&&A.t>=SUSTO_ESPERA){A.som=1;sustoRuge()}if(A.t>SUSTO_ESPERA+SUSTO_VOO+1.1)SUSTO.at=null}
  if(!SUSTO.at&&!PL.fin)for(const e of SUSTO.ev){if(e.ok)continue;const v=Math.max(PL.v,6),falta=v*(SUSTO_ESPERA+SUSTO_VOO*.5)+2.5;
    if(PL.prog>=e.p-falta){e.ok=1;if(PL.prog<e.p+30&&PL.v>4){SUSTO.n++;SUSTO.at={s:(PL.s+falta)%L,sd:e.sd,t:0,v:PL.v,n:SUSTO.n}}}break}
  sustoNoite(dt)}
// rugido: serra grave que sobe e desce, voz rouca (tremor de 30 Hz), dois formantes de garganta e um sopro de ar
function sustoRuge(){if(!AC)return;const t=AC.currentTime,D=1.25,o=AC.createOscillator(),o2=AC.createOscillator(),tr=AC.createOscillator(),tg=AC.createGain(),am=AC.createGain(),g=AC.createGain(),f1=AC.createBiquadFilter(),f2=AC.createBiquadFilter();
  o.type='sawtooth';o2.type='square';for(const [q,m] of [[o,1],[o2,1.5]]){q.frequency.setValueAtTime(70*m,t);q.frequency.exponentialRampToValueAtTime(168*m,t+.16);q.frequency.exponentialRampToValueAtTime(118*m,t+.55);q.frequency.exponentialRampToValueAtTime(52*m,t+D)}
  tr.frequency.setValueAtTime(34,t);tr.frequency.linearRampToValueAtTime(21,t+D);tg.gain.value=.55;am.gain.value=.6;tr.connect(tg);tg.connect(am.gain);
  f1.type='bandpass';f1.frequency.setValueAtTime(420,t);f1.frequency.linearRampToValueAtTime(760,t+.2);f1.frequency.linearRampToValueAtTime(380,t+D);f1.Q.value=2.2;
  f2.type='bandpass';f2.frequency.setValueAtTime(1150,t);f2.frequency.linearRampToValueAtTime(1700,t+.2);f2.frequency.linearRampToValueAtTime(900,t+D);f2.Q.value=3;
  g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.95,t+.07);g.gain.setValueAtTime(.95,t+.45);g.gain.exponentialRampToValueAtTime(.001,t+D);
  o.connect(am);o2.connect(am);am.connect(f1);am.connect(f2);f1.connect(g);f2.connect(g);g.connect(AC.destination);for(const q of [o,o2,tr]){q.start(t);q.stop(t+D+.05)}
  // sopro de ar do rosnado
  const b=AC.createBuffer(1,AC.sampleRate*D|0,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++){const u=i/d.length;d[i]=(Math.random()*2-1)*Math.sin(Math.PI*Math.min(1,u*1.4))*(.6+.4*Math.sin(u*D*190))}
  const n=AC.createBufferSource(),nf=AC.createBiquadFilter(),ng=AC.createGain();n.buffer=b;nf.type='bandpass';nf.frequency.value=900;nf.Q.value=.8;ng.gain.value=.3;n.connect(nf);nf.connect(ng);ng.connect(AC.destination);n.start(t);
  // acorde seco de susto (cordas agudas em semitons) e o baque grave do bicho saindo da moita
  for(const f of [1245,1319,1397,1865])tone(f,.5,'sawtooth',.05,t);tone(48,.5,'sine',.5,t)}
// sons da noite: grilos o tempo todo, coruja e galho quebrando só dentro da mata
function sustoNoite(dt){if(!AC||paused)return;const t=AC.currentTime,m=sustoEm(PL.s)||(CIR.gravel||[]).some(q=>PL.s>=q[0]&&PL.s<q[1]);
  if((SUSTO.grilo-=dt)<=0){SUSTO.grilo=.55+Math.random()*.5;const f=4100+Math.random()*500;for(let i=0;i<3;i++)tone(f,.035,'sine',m?.012:.007,t+i*.065)}
  if(m&&(SUSTO.coruja-=dt)<=0){SUSTO.coruja=9+Math.random()*9;for(const [a,d] of [[0,.22],[.34,.2],[.62,.55]])tone(352-(a>.5?22:0),d,'sine',.05,t+a)}
  if(m&&(SUSTO.galho-=dt)<=0){SUSTO.galho=7+Math.random()*10;noise(.05,.1);tone(180+Math.random()*90,.05,'triangle',.05,t+.02)}}

// ---- obras que mudam a cada volta (scripts/obras.js)
let OBV=null,OBL=0,OBS=null;const OBR=[7,9,7],OBH=.75;
const obV=k=>k?clamp((k.lap|0)-1,0,2):0;
function obLiga(v){if(!OBV||OBL===v)return;const a=DVON;dvLiga(0);OBV[OBL]=[dvPega(),DVA];OBL=v;[DVM,DVA]=OBV[v];DVON=0;dvPoe(DVM);dvLiga(a)}
// limites laterais da volta v: lo e hi (até onde o asfalto está livre) e w (meia largura da ilha), por amostra
function obLimites(v,H){const lo=new Float32Array(N).fill(-1e3),hi=new Float32Array(N).fill(1e3),w=new Float32Array(N);
  for(const o of CIR.obras.z[v]){if(o.t==='r')continue;for(let i=0;i<N;i++){const s=i*DS,f=Math.min(1,(s-o.a+24)/24,(o.b+14-s)/14);if(f<=0)continue;
    if(o.t==='i')w[i]=Math.max(w[i],o.w*f);else{const e=(H[i]+2.6)*(1-f)+.15*f;if(o.l>0)hi[i]=Math.min(hi[i],e);else lo[i]=Math.max(lo[i],-e)}}}return{lo,hi,w}}
function obPronto(){OBV=null;OBL=0;OBS=null;if(!CIR.obras||!DV)return;const t0=performance.now(),BM=DVM,BA=DVA,V=[],S=[];
  const muros=(P,O,f)=>{P.WLA=Float32Array.from(P.WLA);P.WRA=Float32Array.from(P.WRA);const n=f.i1-f.i0;P.fech=P.fech||[];
    for(let j=0;j<=n;j++){if(j>f.e0+8&&j<f.e1-8)continue;const i=(f.i0+j)%N,g=(O.TX[i]-P.TX[i])*-P.TNY[i]+(O.TY[i]-P.TY[i])*P.TNX[i];if(Math.abs(g)<.5)continue;const W=g>0?P.WRA:P.WLA,m=P.HWA[i]+1.5;W[i]=Math.min(W[i],m);P.fech.push([i,Math.sign(g)*(P.HWA[i]+1.25)])}};
  for(let v=0;v<3;v++){const M={...BM},A={...BA},pl=CIR.obras.planos[v];for(const f of DV.f)pl[f.q]?muros(A,M,f):muros(M,A,f);const B=obLimites(v,BM.HWA);S.push(B);
    for(const P of [M,A]){dvPoe({...P,RL:null,KR:null,MUS:null,CVS:null,CVK:null,PJB:null});const l=new Float32Array(N),h=new Float32Array(N);
      for(let i=0;i<N;i++){const m=Math.max(0,HWA[i]-1);l[i]=Math.max(-m,B.lo[i]>-900?Math.min(B.lo[i]+1.5,m):-m);h[i]=Math.min(m,B.hi[i]<900?Math.max(B.hi[i]-1.5,-m):m);if(B.w[i]>0){const q=Math.min(1,B.w[i]/1.4);l[i]=Math.max(l[i],-m*(1-q)+Math.min(m,B.w[i]+1.5)*q)}if(l[i]>h[i])l[i]=h[i]}
      OBG={lo:l,hi:h};try{buildLine()}finally{OBG=null}muroSuave();const o=dvPega();o.fech=P.fech||[];if(P===M)V.push([o,null]);else V[v][1]=o}}
  OBS=S;OBV=V;[DVM,DVA]=V[0];DVON=0;dvPoe(DVM);OBT=performance.now()-t0}
let OBG=null,OBT=0;
window.LBKOB={get v(){return OBV},get s(){return OBS},get l(){return OBL},get t(){return OBT}};
// barreira da obra: mesma conta do muro
function obBate(k,p){const B=OBS[OBL],f=clamp(p.s/DS-p.i,0,1),j=(p.i+1)%N,I=a=>a[p.i]*(1-f)+a[j]*f;if(k.alt&&k.sep)return;let e=0,sg=0;const hi=I(B.hi)-.75,lo=I(B.lo)+.75,w=I(B.w);
  if(p.d>hi){e=p.d-hi;sg=1}else if(p.d<lo){e=lo-p.d;sg=-1}else if(w>.05&&Math.abs(p.d)<w+.75){e=w+.75-Math.abs(p.d);sg=p.d>=0?-1:1}
  if(!sg)return;k.x-=p.nx*sg*e;k.y-=p.ny*sg*e;const into=(Math.cos(k.m)*p.nx+Math.sin(k.m)*p.ny)*sg*Math.sign(k.v);
  if(into>.1){dano(k,'muro',Math.abs(k.v)*into*.7,parte(k,p.nx*sg,p.ny*sg));if(k.v>6&&k.bump<=0){k.bump=.3;if(k===PL){sfx('bump');treme1(Math.abs(k.v)*.2)}}k.v*=Math.abs(k.v)>5?.72:.9;
    if(Math.abs(k.v)>5){const ta=Math.atan2(TNY[p.i],TNX[p.i]),tg=Math.cos(adiff(k.m,ta))>0?ta:ta+Math.PI;k.m+=adiff(tg,k.m)*.5;k.a+=adiff(tg,k.a)*.3}}}
// rampa: chapa de aço por cima da vala. Devagar o kart sobe e desce por ela; acima de 13 m/s decola na ponta da subida
function obRampa(k){for(const o of CIR.obras.z[OBL]){if(o.t!=='r')continue;const u=k.s-(o.s-OBR[0]);if(k.lob!==undefined&&k.lob<o.s&&k.s>=o.s&&k.s-k.lob<15&&k.v>13&&k.hz<1.2&&k.spin<=0){decola(k);k.hz=OBH;k.hv=Math.min(6.4,2.6+k.v*.085);if(k===PL&&state==='race')rioBate(3,1)}
    else if(!k.voo&&u>0&&u<OBR[0]+OBR[1]+OBR[2]){const h=OBH*Math.min(1,u/OBR[0],(OBR[0]+OBR[1]+OBR[2]-u)/OBR[2]);if(k.hz<h){k.hz=h;k.hv=0}}}k.lob=k.s}
// alvo do rival: fica na faixa livre desde já, sem cortar a ponta da barreira; na ilha metade vai por um lado e metade pelo outro
function obD(k,ja,x){if(!OBV||k.alt&&k.sep)return x;const B=OBS[OBL],n=((ja-k.idx)%N+N)%N;let lo=-1e3,hi=1e3,w=0;for(let j=-1;j<=n;j++){const i=(k.idx+j+N)%N;lo=Math.max(lo,B.lo[i]);hi=Math.min(hi,B.hi[i])}for(let j=0;j<=n+8;j++)w=Math.max(w,B.w[(k.idx+j)%N]);
  if(lo>-900)x=Math.max(x,lo+1.35);if(hi<900)x=Math.min(x,hi-1.35);
  if(w>.05){const g=k.sim?1:B.w[k.idx]>.3?(k.d>=0?1:-1):(KARTS.indexOf(k)&1?1:-1);x=g*clamp(x*g,w+1.35,Math.max(w+1.4,HWA[ja]-1))}return x}
// britadeira perto da obra (só o jogador ouve)
let OBN=0,OBB=null;function obSom(){if(!OBV||!AC||!PL||paused||state!=='race')return;const t=AC.currentTime;if(t<OBN)return;let m=1e9;for(const o of CIR.obras.z[OBL]){if(o.t==='r')continue;m=Math.min(m,PL.s<o.a?o.a-PL.s:PL.s>o.b?PL.s-o.b:0)}
  if(m>45||t%2.6>1.7){OBN=t+.05;return}OBN=t+.062;if(!OBB){OBB=AC.createBuffer(1,AC.sampleRate*.05|0,AC.sampleRate);const d=OBB.getChannelData(0);for(let j=0;j<d.length;j++)d[j]=(Math.random()*2-1)*Math.pow(1-j/d.length,3)}
  const o=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();o.buffer=OBB;f.type='bandpass';f.frequency.value=950;f.Q.value=1.1;g.gain.value=.085*(1-m/45);o.connect(f);f.connect(g);g.connect(AC.destination);o.start(t)}

// ---- parque do engenho (scripts/engenho.js)
const ENG={voo:0,voo0:0,ag:null,pio:1,pato:2,tora:-1};window.LBKENG=ENG;
function engAgua(){const n=AC.sampleRate*3,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);let a=0;for(let i=0;i<n;i++){a=a*.94+(Math.random()*2-1)*.06;d[i]=a*2.2}
  for(let g=0;g<90;g++){const p=Math.random()*(n-3000)|0,f=500+Math.random()*1500,v=.1+Math.random()*.2;for(let i=0;i<2600;i++)d[p+i]+=Math.sin(i/AC.sampleRate*6.283*f*(1+i/9000))*v*Math.exp(-i/500)}
  for(let i=0;i<2000;i++){const k=i/2000;d[i]=d[i]*k+d[n-2000+i]*(1-k)}
  const s=AC.createBufferSource();s.buffer=b;s.loop=true;s.loopEnd=(n-2000)/AC.sampleRate;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=3200;const g=AC.createGain();g.gain.value=0;s.connect(f);f.connect(g);g.connect(AC.destination);s.start();return g}
function engPio(){const q=Math.random(),v=.012+Math.random()*.014;
  if(q<.3){tone(2300,.13,'sine',v,0);tone(2900,.11,'sine',v*1.2,.16);tone(2450,.22,'sine',v,.29)} // bem-te-vi
  else if(q<.62){for(let i=0;i<5;i++)tone([1700,2050,1850,2250,1950][(i+(q*50|0))%5],.15,'sine',v*.9,i*.19)} // sabiá
  else if(q<.85){const f=3600+Math.random()*900;for(let i=0;i<4;i++)tone(f-i*90,.05,'sine',v*.7,i*.085)} // tico-tico
  else for(let i=0;i<3;i++)tone(620,.2,'sine',v*.9,i*.32)} // pomba do mato
function engQua(v){const n=1+(Math.random()*3|0),f=300+Math.random()*130;for(let i=0;i<n;i++){tone(f,.11,'sawtooth',v,i*.17);tone(f*2.4,.08,'square',v*.25,i*.17)}}
function engSom(){const on=!!CIR&&!!CIR.parque&&!!PL&&!paused&&(state==='race'||state==='done'||state==='count');
  if(!on){if(ENG.ag)ENG.ag.gain.setTargetAtTime(0,AC.currentTime,.1);return}
  if(!ENG.ag)ENG.ag=engAgua();const R=CIR.parque.rodaXY,dr=Math.hypot(PL.x-R[0],PL.y-R[1]);
  let da=1e9;for(const c of CIR.parque.pontes){const d=Math.abs(lapDs(c,PL.s));if(d<da)da=d}
  ENG.ag.gain.setTargetAtTime(Math.min(.5,.5*Math.pow(clamp(1-dr/75,0,1),1.6)+.13*clamp(1-da/28,0,1)+.012),AC.currentTime,.12);
  const t=AC.currentTime;if(t>ENG.pio){if(ENG.pio>1)engPio();ENG.pio=t+.7+Math.random()*2.2}
  if(t>ENG.pato){const mata=PL.s>CIR.parque.subida+20&&PL.s<CIR.parque.roda-30;if(!mata)engQua(.012+Math.random()*.01);ENG.pato=t+2.5+Math.random()*4}
  if(ENG.voo!==ENG.voo0){ENG.voo0=ENG.voo;engQua(.03);for(let i=0;i<9;i++)setTimeout(()=>noise(.05,.035),i*75)}
  if(onWood(PL.s)&&PL.hz<=0&&Math.abs(PL.v)>1.5){const i=Math.floor(PL.s/.9);if(i!==ENG.tora){ENG.tora=i;tone(95+(i*37%5)*9,.06,'triangle',.06);noise(.02,.03)}}}
const onWood=s=>!!CIR.wood&&CIR.wood.some(w=>s>=w[0]&&s<w[1]);
const lapDs=(a,b)=>{let d=(a-b)%LF;if(d>LF/2)d-=LF;if(d<-LF/2)d+=LF;return d};
// ---------------------------------------------------------------- recordes (guardados neste navegador, por circuito e cilindrada)
let REC={},recK='',recNew=0,recLapNew=0,recFlash=0;
try{REC=JSON.parse(localStorage.getItem('lbk3-rec')||localStorage.getItem('lbk-rec')||'{}')||{}}catch(e){REC={}}
// v0.20.0: 100cc e 150cc ficaram mais rápidos; os recordes antigos dessas categorias ficam guardados à parte ('-antes') e não contam mais
try{if(!localStorage.getItem('lbk-rec-v2')){for(const k of Object.keys(REC))if(/^\d+-[12]$/.test(k)){REC[k+'-antes']=REC[k];delete REC[k]}localStorage.setItem('lbk3-rec',JSON.stringify(REC));localStorage.setItem('lbk-rec-v2','1')}}catch(e){}
{const n=v=>typeof v==='number'&&v>0&&isFinite(v)?v:null,L={};if(REC&&typeof REC==='object'&&!Array.isArray(REC))for(const k in REC){const r=REC[k];if(r&&typeof r==='object')L[k]=Object.assign(r,{race:n(r.race),lap:n(r.lap),runs:Array.isArray(r.runs)?r.runs.filter(u=>u&&n(u.t)):[]})}REC=L}
function recSave(){try{localStorage.setItem('lbk3-rec',JSON.stringify(REC))}catch(e){}}
function recOf(k){return REC[k]||(REC[k]={race:null,lap:null,runs:[]})}
function recStart(){recK=CI+'-'+cc;recNew=0;recLapNew=0;recFlash=0;
  // migra a melhor volta antiga, se houver
  try{const r=recOf(recK);if(r.lap==null){const o=+localStorage.getItem((CI?'lbk.best2.':'lbk.best.')+CC[cc].n);if(o&&CI<2)r.lap=o}}catch(e){}}
function recLap(t){if(window.LBKREC)LBKREC.marca(recK,'v',t);const r=recOf(recK);if(r.lap==null||t<r.lap){const had=r.lap!=null;r.lap=t;recSave();if(had){recLapNew=1;recFlash=3.5;sfx('item')}}}
function recFinish(){const r=recOf(recK),t=PL.fin;if(!t)return;if(window.LBKREC)LBKREC.marca(recK,'c',t);const had=r.race!=null;if(r.race==null||t<r.race){r.race=t;if(had){recNew=1;recFlash=5}}
  const d=new Date();r.n=(r.n||r.runs.length)+1;r.runs.unshift({d:d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),t,lap:Math.min(...PL.laps),p:PL.place,pil:nomeDe(sel)});r.runs.length=Math.min(r.runs.length,30);recSave()}
// taça desenhada em pixels (x,y = canto sup. esq., s = escala)
function cup(x,y,s,glow){ctx.save();ctx.translate(x,y);ctx.scale(s,s);if(glow){ctx.fillStyle='rgba(255,230,120,'+(.35+.25*Math.sin(time*10)).toFixed(2)+')';ctx.beginPath();ctx.arc(6,6,9,0,7);ctx.fill()}
  ctx.fillStyle='#8a5a00';ctx.fillRect(1,0,10,1);ctx.fillRect(1,0,1,6);ctx.fillRect(10,0,1,6);ctx.fillStyle='#ffd23f';ctx.fillRect(2,0,8,6);ctx.fillRect(3,6,6,1);ctx.fillRect(5,7,2,2);ctx.fillRect(3,9,6,1);ctx.fillStyle='#b07800';ctx.fillRect(3,10,6,2);
  ctx.fillStyle='#ffd23f';ctx.fillRect(-1,1,2,1);ctx.fillRect(-1,1,1,3);ctx.fillRect(0,3,2,1);ctx.fillRect(11,1,2,1);ctx.fillRect(12,1,1,3);ctx.fillRect(10,3,2,1);ctx.fillStyle='#fff6c0';ctx.fillRect(3,1,1,3);ctx.restore()}
let RK=null,RKP=0,RKC=2;
function rankOpen(){RK=(window.LBKP?LBKP.todos():[]).map(p=>{const h=p.h.filter(r=>CIRCS[r.c]&&CC[r.cc]),b={};for(const r of h)if(r.t>0){const k=r.c+'-'+r.cc;if(!(b[k]<=r.t))b[k]=r.t}
    return{u:p.u,av:p.av,me:p.me,n:h.length,v:h.filter(r=>r.p===1).length,pd:h.filter(r=>r.p>0&&r.p<4).length,b}}).filter(p=>p.n);
  RKP=0;RKC=cc;state='rank'}
// geral: vitórias, depois pódios, depois menos corridas para chegar lá; circuito: tempo na cilindrada escolhida
function rankLista(){if(!RKP)return RK.slice().sort((a,b)=>b.v-a.v||b.pd-a.pd||a.n-b.n||(a.u<b.u?-1:1));
  const t=p=>p.b[RKP-1+'-'+RKC]||1e9,A=RK.filter(p=>CC.some((c,j)=>p.b[RKP-1+'-'+j]));return A.sort((a,b)=>t(a)-t(b)||(a.u<b.u?-1:1))}
function rankMuda(dx,dy){sfx('item');if(dx)RKP=(RKP+dx+CIRCS.length+1)%(CIRCS.length+1);if(dy&&RKP)RKC=(RKC+dy+CC.length)%CC.length}
function rankStep(){if(hit('ArrowLeft'))rankMuda(-1,0);if(hit('ArrowRight'))rankMuda(1,0);if(hit('ArrowUp'))rankMuda(0,-1);if(hit('ArrowDown'))rankMuda(0,1);if(hit('Escape')||ok()){sfx('item');state='title'}}
let RCI=0;
function recsAbre(){RCI=LOADED>=0?LOADED:pick;state='recs'}
function recsMuda(d){RCI=(RCI+d+CIRCS.length)%CIRCS.length;sfx('item')}
function recsScreen(){if(hit('ArrowUp')||hit('ArrowLeft'))recsMuda(-1);if(hit('ArrowDown')||hit('ArrowRight'))recsMuda(1)}
function finishRace(){state='done';finT=0;const lp=PL.laps;const best=Math.min(...lp);FOTO=NET?null:fotoPega(1);if(TTM&&TTS){ttFim();return}
  if(QL){msg=PL.dq?'SEM TEMPO':'QUALIFICAÇÃO ENCERRADA';msgT=3;musFin(!PL.dq);return}
  if(PL.dq){msg=PL.dq===2?'ABANDONO':'DESCLASSIFICADO';msgT=5;sfx('bump');musFin(0);return}
  msg=PL.place===1?'VITÓRIA!':PL.place+'º LUGAR';msgT=5;musFin(PL.place<=3);
  recFinish();bestLap=recOf(recK).lap??best;if(recNew){msg='NOVO RECORDE!';msgT=5}}
// desclassifica (1 = parado 1min30) ou abandona (2): sai da pista e fica com 0 ponto
const STOPMAX=90;
function dsq(k,why){if(k.dq)return;if(why===1&&QL&&k===PL&&k.laps.length){k.v=0;k.fin=raceT;finishRace();return}k.dq=why;k.v=0;if(k===PL){finishRace()}}
function netResult(){const me=new Map(results.map(r=>[r.ci,r]));results=[...KARTS].sort((a,b)=>a.place-b.place).map(k=>({...me.get(k.ci),t:k.fin||null,dq:k.dq,gap:k.fin?0:Math.max(0,PL.prog-k.prog)}))}
// amigo que ainda está correndo: a próxima corrida espera por ele (no máximo 90 s)
function netCorre(){const k=NET&&(finT<90||ncOn())&&KARTS.find(k=>k.net&&k.pid>=0&&!k.fin&&!k.dq);return k?k.pname||'O AMIGO':''}
function showResults(){state='result';menuI=0;const rk=[...KARTS].sort((a,b)=>a.place-b.place);results=rk.map(k=>({n:k.pname||nomeDe(k.ci),t:k.fin||null,me:k===PL,ci:k.ci,dq:k.dq,gap:k.fin?0:(PL.prog-k.prog)}));
  if((CH||NET)&&!QL&&window.LBKP)LBKP.historico({m:CH&&!NET?'campeonato':'online',c:CI,cc,p:PL.dq?0:results.findIndex(r=>r.me)+1,t:PL.fin||null,k:PL.ci});if(CH&&!NET)chScore()}
// ---------------------------------------------------------------- campeonato: os 4 circuitos em sequência. Qualificação só na 1ª etapa (pedido de Jader, 22 dez);
// da 2ª em diante o grid é a ordem de chegada da etapa anterior (quem abandonou ou foi desclassificado larga atrás)
// pontos: ver PTS e PFIN (peso da última etapa); abandono e desclassificação 0. Empate: mais vitórias, depois mais 2º, mais 3º, melhor média.
// fica salvo neste navegador ('lbk-camp') para continuar outro dia
const PTS=[10,7,5,3,2,1],PFIN=2;
const ptsTxt=()=>PTS.map((p,i)=>(i+1)+'º '+p).join(' · ')+(PFIN>1?' · ÚLTIMA ETAPA VALE '+(PFIN===2?'O DOBRO':'x'+PFIN):'');
function chSave(lite){if(ncOn()){ncSave();return}try{CH?localStorage.setItem(campKey(),JSON.stringify({sel:CH.sel,cc:CH.cc,round:CH.round,pts:CH.pts,pl:CH.pl,last:CH.last,q:CH.round?null:CH.q,hl:lite?[]:CH.hl,wx:CH.wx})):localStorage.setItem(campKey(),'null')}catch(e){if(!lite)chSave(1)}}
function chLoad(){try{const o=JSON.parse(localStorage.getItem(campKey())||'null');const i=(v,n)=>Number.isInteger(v)&&v>=0&&v<n,A=(a,f)=>Array.isArray(a)&&a.length===8&&a.every(f);if(o&&i(o.sel,8)&&i(o.cc,3)&&i(o.round,CIRCS.length+1)&&A(o.pts,Number.isFinite)&&A(o.pl,Array.isArray)){
    if(!(o.last&&A(o.last.r,q=>q&&i(q[0],8))))o.last=null;if(!A(o.q,q=>q&&i(q.ci,8)))o.q=null;if(!Array.isArray(o.hl))o.hl=[];return o}}catch(e){}return null}
function chNew(){avSet({[sel]:avMeu()});CH={sel,cc,round:0,pts:[0,0,0,0,0,0,0,0],pl:[[],[],[],[],[],[],[],[]],last:null,hl:[],wx:{}};HLF.clear();chSave();chGo()}
function chResume(o){if(!pf()){pfAbre({titulo:'CONTINUAR O CAMPEONATO · SEU PILOTO',botao:'CONTINUAR',fixo:o.sel},()=>chResume(o));return}avSet({[o.sel]:avMeu()});CH=Object.assign({last:null},o);HLF.clear();sel=CH.sel;cc=CH.cc;chGo()}
function chGo(){const q=CH.round?null:CH.q;CH.rain=undefined;CH.q=q||null;CH.grid=q?q.map(r=>r.ci):null;if(CH.round>=CIRCS.length){chFinale();return}
  if(CH.round>0&&CH.last)CH.grid=CH.last.r.map(q=>q[0]);
  const ci=CH.round;pick=ci;const go=()=>{state='camp';CHP=q?'qres':'intro';menuI=0};if(LOADED===ci){go();return}
  state='loading';ctx.fillStyle='#1d1b4a';ctx.fillRect(-OX,0,WL,448);txt('MONTANDO O CIRCUITO...',256,200,14,'#ffd23f','center');txt(CIRCS[ci].n,256,240,10,'#fff','center');
  musAntes(ci);setTimeout(async()=>{await loadCircuit(ci);go();snap()},40)}
// classificação: ordem dos 8 pilotos
function chTable(){return[0,1,2,3,4,5,6,7].map(ci=>{const pl=CH.pl[ci],c=p=>pl.filter(x=>x===p).length,ok=pl.filter(x=>x>0);
  return{ci,pts:CH.pts[ci],w:c(1),s2:c(2),s3:c(3),avg:ok.length?ok.reduce((a,b)=>a+b,0)/ok.length:9}}).sort((a,b)=>b.pts-a.pts||b.w-a.w||b.s2-a.s2||b.s3-a.s3||a.avg-b.avg||a.ci-b.ci)}
function chScore(){if(CH.scored===CH.round)return;CH.scored=CH.round;const last={ci:CH.round,r:[]};
  results.forEach((r,i)=>{const p=r.dq?0:(i<PTS.length?PTS[i]:0)*(CH.round===CIRCS.length-1?PFIN:1);r.pts=p;CH.pts[r.ci]+=p;CH.pl[r.ci].push(r.dq?0:i+1);last.r.push([r.ci,r.dq?0:i+1,p])});
  CH.last=last;CH.round++;chSave()}
// qualificação: o jogador corre 2 voltas sozinho; os rivais recebem o tempo da volta simulada x dificuldade x habilidade de cada um
function qualiDone(){const S=QL.sim;while(S&&!S.done)simRun(S,4000);const ref=S&&S.best?S.best:60;const me=PL.laps.length&&!PL.dq?Math.min(...PL.laps):null;
  const rows=[];for(let ci=0;ci<8;ci++){if(ci===sel){rows.push({ci,t:me,me:true});continue}const sk=.94+((ci*37)%7)/100;
    rows.push({ci,t:ref*DIF[cc].q*(1+(.97-sk)*1.1)*(1+(rnd()-.5)*.012)})}
  rows.sort((a,b)=>(a.t==null)-(b.t==null)||a.t-b.t);CH.q=rows;CH.grid=rows.map(r=>r.ci);CH.rain=RAIN;QL=null;LAPS=CIR.laps;chSave();state='camp';CHP='qres';menuI=0;sfx(rows[0].me?'win':'item')}
function chStartQuali(){NXT={q:1};newRace()}
function chStartRace(){NXT={grid:CH.grid,rain:CH.rain};newRace()}
// ao abandonar (Esc na pausa): na qualificação vale a melhor volta feita; na corrida, 0 ponto
function chAbandon(){paused=false;if(PL.fin||PL.dq)return;if(QL){if(PL.laps.length)PL.fin=raceT;else PL.dq=2;finishRace()}else dsq(PL,2)}
function chBg(){ctx.fillStyle='#16143a';ctx.fillRect(-OX,0,WL,448);for(let y=0;y<448;y+=16){ctx.fillStyle=y%32?'#18164a':'#1c1a52';ctx.fillRect(-OX,y,WL,16)}}
function campStep(){if(CH.on){ncStep();return}
  if([hit('ArrowUp'),hit('ArrowDown'),hit('ArrowLeft'),hit('ArrowRight')].includes(true)){menuI^=1;sfx('item')}
  if(hit('Escape')){state='title';return}
  if(ok()){sfx('item');if(CHP==='end'){if(menuI===1){chFinale();return}CH=null;HLF.clear();chSave();state='title';return}if(menuI===1){state='title';return}
    if(CHP==='intro'){if(CH.grid)chStartRace();else chStartQuali()}else if(CHP==='qres')chStartRace();else if(CHP==='table')chGo()}}
// ---------------------------------------------------------------- HUD e telas (desenho em 2x)
const fmt=t=>{if(t==null||!isFinite(t))return"--'--\"--";t+=1e-6;const m=Math.floor(t/60),s=Math.floor(t%60),c=Math.floor(t*100%100);return m+"'"+String(s).padStart(2,'0')+'"'+String(c).padStart(2,'0')};
function txt(t,x,y,size,col,align,sh){ctx.font=size+'px '+FONT;ctx.textAlign=align||'left';ctx.textBaseline='top';if(sh!==false){ctx.fillStyle='#000';ctx.fillText(t,x+2,y+2)}ctx.fillStyle=col||'#fff';ctx.fillText(t,x,y)}
function cabe(t,x,y,size,col,align,w){ctx.font=size+'px '+FONT;while(size>6&&ctx.measureText(t).width>w)ctx.font=--size+'px '+FONT;txt(t,x,y,size,col,align)}
let MINI;
function buildMini(){const xs=[...TX],ys=[...TY];const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);const sc=Math.min(80/(x1-x0),110/(y1-y0));
  MINI={x0,y0,sc,w:(x1-x0)*sc,h:(y1-y0)*sc}}
function drawMini(X,Y){ctx.save();ctx.translate(X,Y);ctx.lineJoin='round';const m=MINI;ctx.beginPath();for(let i=0;i<=(P2P?N-1:N);i+=3){const j=i%N;const x=(TX[j]-m.x0)*m.sc,y=(TY[j]-m.y0)*m.sc;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}if(!P2P)ctx.closePath();if(DV&&DV.ok)for(const [a,b] of DV.br)for(let i=a;i<=b;i+=3){const x=(TX[i]-m.x0)*m.sc,y=(TY[i]-m.y0)*m.sc;i>a?ctx.lineTo(x,y):ctx.moveTo(x,y)}
  ctx.strokeStyle='rgba(0,0,0,.6)';ctx.lineWidth=9;ctx.stroke();ctx.strokeStyle='#d9d4c8';ctx.lineWidth=5;ctx.stroke();if(!QL)repMini(m);
  if(P2P){const e=ptAt(D.fin,0),ex=(e[0]-m.x0)*m.sc,ey=(e[1]-m.y0)*m.sc;for(let a=0;a<4;a++)for(let b=0;b<3;b++){ctx.fillStyle=(a+b)&1?'#111':'#fff';ctx.fillRect(ex-6+a*3,ey-4+b*3,3,3)}}
  const s=ptAt(S0,0);ctx.fillStyle='#fff';ctx.fillRect((s[0]-m.x0)*m.sc-4,(s[1]-m.y0)*m.sc-1,8,3);
  for(const k of[...KARTS.filter(k=>k!==PL).reverse(),PL]){const x=(k.x-m.x0)*m.sc,y=(k.y-m.y0)*m.sc;ctx.fillStyle='#000';ctx.fillRect(x-4,y-4,8,8);ctx.fillStyle=CHARS[k.ci].kart;ctx.fillRect(x-3,y-3,6,6);if(k===PL){ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(x-5,y-5,10,10)}}
  ctx.restore()}
const ICONS=[null,icon(1),icon(2),icon(3)];
// telinha das parciais: diferença de tempo de cada kart para o jogador no último 1/4 de volta
let gapT=0,gapN=0;
// paralelepípedo (Alberto Torres): trepidação leve da imagem e ronco grave; cobK vai de 0 a 1
const onGrv=s=>{if(!CIR||!CIR.gravel)return false;s=dvS(s);return CIR.gravel.some(q=>s>=q[0]&&s<q[1])};
let cobK=0;function cobY(){if(!cobK||!PL||paused)return 0;const a=cobK*clamp(Math.abs(PL.v)/16,0,1);return a?(Math.random()-.5)*2.2*a+Math.sin(time*47)*.5*a:0}
function gapRows(){const n=gapN,Tp=PL.cpT[n],P=n*LF/4;
  return KARTS.map(k=>{let g,est=false;if(k===PL)g=0;else if(k.cpT[n]!=null)g=k.cpT[n]-Tp;else{g=(raceT-Tp)+Math.max(0,P-k.prog)/Math.max(k.v,4);est=true}
    return{k,g,est,n:(k.pname||(k===PL&&netName)||(k===PL?'VOCÊ':nomeDe(k.ci))).toUpperCase()}}).sort((a,b)=>a.g-b.g||(a.k===PL?-1:1))}
function sec(g){return Math.abs(g).toFixed(1).replace('.',',')+'s'}
// indicador de vácuo: só mostra, não mexe na física (lê as mesmas regras do vácuo em physics: 3 a 24 m atrás, até 1,7 m de lado, acima de metade da velocidade)
let vacA=0,vacL=null,vacThr=null,vacThrT=0;
function vacInfo(){if(!(CIR.draft||CIR.vac)||!PL||PL.fin||PL.spin>0||state!=='race')return null;
  const vm=CIR.vmul?CIR.vmul[cc]:1,vth=CC[cc].v*vm*.5;let best=null;
  for(const o of KARTS){if(o===PL)continue;const ds=o.prog-PL.prog,dd=o.d-PL.d;if(ds>1.5&&ds<40&&Math.abs(dd)<4.5&&(!best||ds<best.ds))best={o,ds,dd}}
  // defesa: alguém atrás pegando o seu vácuo (mesma regra, vista do outro lado); funciona igual no online
  let thr=null;for(const o of KARTS){if(o===PL)continue;const ds=PL.prog-o.prog,dd=o.d-PL.d;if(ds>3&&ds<24&&Math.abs(dd)<1.7&&o.v>vth&&PL.v>vth*.8&&(!thr||ds<thr.ds))thr={o,ds,dd:-dd}}
  const atk=best&&PL.draft;
  if(thr&&!atk){const room=[PL.d+HWA[PL.idx],HWA[PL.idx]-PL.d];thr.side=room[0]>room[1]?-1:1;thr.st=4;thr.t='VÁCUO EM VOCÊ';thr.back=1;vacThr=thr.o;vacThrT=0;return thr}
  if(vacThr&&!atk){vacThrT+=1/60;const o=vacThr,ds=PL.prog-o.prog;if(vacThrT<1.4&&ds>0&&ds<30)return{o,ds,dd:o.d-PL.d,st:5,t:'VÁCUO CORTADO',back:1};vacThr=null}
  if(!best)return null;const{o,ds,dd}=best;let st,t;
  if(PL.draft){const room=[o.d+HWA[o.idx],HWA[o.idx]-o.d];const side=room[0]>room[1]?-1:1;
    if(PL.dt2>.8&&ds<10&&PL.v>=o.v-.3){st=3;t='ULTRAPASSE'}else{st=2;t='NO VÁCUO'}best.side=side}
  else if(ds>=24){st=0;t='APROXIME'}
  else if(PL.v<=vth){st=1;t='ACELERE'}
  else if(o.v<=vth*.8){st=1;t='LENTO DEMAIS'}
  else{st=1;t=Math.abs(dd)>=1.7?'ALINHE ATRÁS':'APROXIME'}
  best.st=st;best.t=t;return best}
function drawVac(){const v=vacInfo();vacA+=((v?1:0)-vacA)*.18;if(v)vacL=v;if(vacA<.03||!vacL)return;const V=vacL;
  const C=['#9aa0b4','#ffd23f','#5fe07a','#5fe07a','#ff7a3c','#5fe07a'][V.st];const [x,y]=vacXY(),w=140,h=40;
  ctx.save();ctx.globalAlpha=vacA;ctx.fillStyle='rgba(8,10,40,.45)';ctx.fillRect(x,y,w,h);ctx.strokeStyle=C;ctx.lineWidth=2;ctx.strokeRect(x+1,y+1,w-2,h-2);
  // radar: pista vista de cima, 40 m à frente, ±4,5 m de lado; faixa do vácuo em destaque
  const rx=x+5,ry=y+4,rw=30,rh=32,mx=rw/9,my=rh/40,cx=rx+rw/2;
  ctx.fillStyle='rgba(255,255,255,.08)';ctx.fillRect(rx,ry,rw,rh);
  let oy;if(V.back){const my2=rh/30;ctx.fillStyle=V.st===4?'rgba(255,122,60,.4)':'rgba(255,255,255,.12)';ctx.fillRect(cx-1.7*mx,ry+4+3*my2,3.4*mx,21*my2);
    ctx.fillStyle='#fff';ctx.fillRect(cx-2,ry+1,4,4);ctx.fillStyle=CHARS[V.o.ci].kart;oy=ry+3+Math.min(28,V.ds)*my2;ctx.fillRect(cx+V.dd*mx-2,oy-2,4,4);
    if(V.st===4&&((time*5|0)&1)){const d=V.side;ctx.fillStyle=C;ctx.beginPath();ctx.moveTo(cx+d*12,ry+3);ctx.lineTo(cx+d*6,ry-1);ctx.lineTo(cx+d*6,ry+7);ctx.fill()}}
  else{ctx.fillStyle=V.st>=2?'rgba(95,224,122,.35)':'rgba(255,255,255,.14)';ctx.fillRect(cx-1.7*mx+V.dd*mx,ry+rh-24*my,3.4*mx,21*my);
  ctx.fillStyle='#fff';ctx.fillRect(cx-2,ry+rh-4,4,4);
  ctx.fillStyle=CHARS[V.o.ci].kart;oy=ry+rh-Math.min(40,V.ds)*my;ctx.fillRect(cx+V.dd*mx-2,oy-2,4,4)}
  txt(V.t,x+42,y+6,7,(V.st===3||V.st===4)&&((time*5|0)&1)?'#ffffff':C,'left');
  if(V.st>=4){const nm=(V.o.pname||nomeDe(V.o.ci)).toUpperCase().slice(0,9);txt(V.st===4?V.side<0?'DESVIE À ESQ.':'DESVIE À DIR.':nm+' PERDEU',x+42,y+25,6,V.st===4?'#ffd0b8':'#cfe0ff','left',false);ctx.restore();return}
  if(V.st===3){ctx.font='7px '+FONT;const tw=ctx.measureText(V.t).width,ax=x+42+tw+8,d=V.side;ctx.fillStyle=C;ctx.beginPath();ctx.moveTo(ax+d*5,y+9.5);ctx.lineTo(ax-d*2,y+5);ctx.lineTo(ax-d*2,y+14);ctx.fill();
    const bx=cx+(V.dd+d*2.2)*mx;ctx.beginPath();ctx.moveTo(bx+d*3,oy+6);ctx.lineTo(bx-d*1,oy+3);ctx.lineTo(bx-d*1,oy+9);ctx.fill()}
  if(V.st>=2){const f=Math.min(1,(PL.dt2||0)/.8);ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(x+42,y+25,w-50,8);ctx.fillStyle=f>=1?'#5fe07a':'#ffd23f';ctx.fillRect(x+43,y+26,(w-52)*f,6)}
  else txt(Math.round(V.ds)+' m'+(Math.abs(V.dd)>=1.7?' · LADO '+Math.abs(V.dd).toFixed(1).replace('.',','):''),x+42,y+25,6,'#cfe0ff','left',false);
  ctx.restore()}
function drawGaps(HL){if(!(gapT>0)||!PL||PL.cpT[gapN]==null)return;const R=gapRows(),a=Math.min(1,gapT*2,(6-gapT)*4);
  ctx.save();ctx.globalAlpha=a;const x=HL+8,y=100,w=158,rh=19,h=40+R.length*rh+14;
  ctx.fillStyle='rgba(8,10,40,.42)';ctx.fillRect(x,y,w,h);ctx.strokeStyle='rgba(255,210,63,.7)';ctx.lineWidth=2;ctx.strokeRect(x+1,y+1,w-2,h-2);
  const q=(gapN-1)%4+1,lp=Math.floor((gapN-1)/4)+1;
  txt(q===4?(P2P?'CHEGADA':'VOLTA '+lp+' COMPLETA'):'PARCIAL '+q+'/4'+(LAPS>1?' · V'+lp:''),x+w/2,y+7,7,'#ffd23f','center',false);
  const me=R.findIndex(r=>r.k===PL);let top;
  if(me===0)top=R.length>1?'LIDERA POR '+sec(R[1].g):'VOCÊ NA FRENTE';else top='1º ESTÁ '+sec(R[0].g)+' À FRENTE';
  txt(top,x+w/2,y+22,6,me===0?'#9fe8a8':'#fff','center',false);
  R.forEach((r,i)=>{const yy=y+38+i*rh,mine=r.k===PL;if(mine){ctx.fillStyle='rgba(255,210,63,.3)';ctx.fillRect(x+3,yy-5,w-6,rh)}
    ctx.fillStyle=CHARS[r.k.ci].kart;ctx.fillRect(x+27,yy+1,5,7);
    txt((i+1)+'º',x+7,yy,7,mine?'#ffd23f':'#cfe0ff','left');txt(r.n.slice(0,9),x+35,yy,7,mine?'#ffd23f':'#fff','left');
    if(!mine)txt((r.g<0?'-':'+')+sec(r.g),x+w-6,yy,7,r.g<0?'#ff9a3c':'#7ee08a','right')});
  txt('- à frente  + atrás',x+w/2,y+h-13,6,'#9a96c6','center',false);ctx.restore()}
const topoDir=()=>MODE===2?50:46;
function velX(HL){return Math.max(HL+150,HL+SOBE+(TTM&&TTS?136:112))}
// nome da rua: a letra diminui até caber entre a volta e a coluna da direita
function ruaHud(){if(!lastName)return;let fs=10;ctx.font=fs+'px '+FONT;while(ctx.measureText(lastName).width>214&&fs>5){fs--;ctx.font=fs+'px '+FONT}const w=ctx.measureText(lastName).width+16,x=296-w/2,fl=nameT>2.4&&((time*8|0)&1);ctx.fillStyle=fl?'#ffd23f':'#fff';ctx.fillRect(x-3,6,w+6,24);ctx.fillStyle='#14713a';ctx.fillRect(x,9,w,18);txt(lastName,296,18-fs/2,fs,'#fff','center',false)}
function driftHud(HL){const x=velX(HL),c=PL.dc>2?'#ff9a1f':PL.dc>1?'#5fd2ff':'#888';ctx.fillStyle='#000';ctx.fillRect(x,398,104,12);ctx.fillStyle=c;ctx.fillRect(x+2,400,Math.min(100,PL.dc/2*100),8)}
// vácuo: embaixo, à direita da velocidade; se o botão TURBO do toque chega até ali, sobe para cima dele
let BTX=1e9,BTY=1e9;
function vacXY(){const x=Math.max(262,velX(-OX)+110);return x+142>BTX&&BTY<444?[x,BTY-46]:[x,402]}
function confete(){if(CIR.party&&PL&&PL.fin&&PL.place<=3&&(state==='done'||state==='result')){const CF=['#ff3b30','#ffd23f','#34c759','#1f8fff','#ff7ad9','#ffffff','#ff9f0a'];
    for(let i=0;i<230;i++){const h1=(i*0.6180339)%1,h2=(i*0.754877)%1,sp=70+h2*90;const y=((time*sp+h1*470)%470)-12,x=((h2*WL+Math.sin(time*2.2+i)*18+(i%2?-1:1)*y*.12)%WL+WL)%WL-OX;ctx.fillStyle=CF[i%7];const w=(Math.sin(time*9+i)*.5+.5)*6+1.5;ctx.fillRect(x,y,w,4)}}}
function hud(){dvLiga(PL?PL.alt|0:0);try{hudC()}finally{dvLiga(0)}}
function hudC(){if(state==='result'){confete();return}if(SOBN--<=0){SOBN=30;sobrepoe()}pausaHud();
  const HL=-OX,HR=OX;if(P2P)cabe((QL?'QUALI · ':'')+'KM '+(clamp(PL.prog,0,LF)/1000).toFixed(1).replace('.',',')+'/'+(LF/1000).toFixed(1).replace('.',','),HL+14,14,QL?9:12,'#ffd23f','left',156);else txt((QL?'QUALI · VOLTA ':'VOLTA ')+Math.min(LAPS,Math.max(1,PL.lap))+'/'+LAPS,HL+14,QL?15:12,QL?9:16,'#ffd23f');
  txt(fmt(raceT),HL+14,36,16,'#fff');
  {const r=REC[recK];if(recNew||recLapNew)cup(HL+124,57,1.2,recFlash>0);if(r&&r.race!=null)txt('REC '+fmt(r.race),HL+16,58,8,'#ffd23f');if(recFlash>0){recFlash-=1/60;if((time*6|0)&1)txt(recNew?'NOVO RECORDE!':'RECORDE DE VOLTA!',HL+16,78,8,'#fff6c0')}}
  // item
  if(false){const ic=PL.roul>0?ICONS[1+((time*14|0)%3)]:ICONS[PL.item];ctx.imageSmoothingEnabled=false;ctx.drawImage(ic,HR+432,22,48,48)}
  // posição
  if(QL){const lp=PL.laps,b=lp.length?Math.min(...lp):null;txt('MELHOR VOLTA',HL+SOBE+18,350,8,'#9fe8a8');txt(fmt(b),HL+SOBE+18,364,14,'#fff');if(PL.lap>=1&&!PL.fin)txt('VOLTA ATUAL '+fmt(raceT-PL.lapStart),HL+SOBE+18,384,8,'#cfe0ff')}
  else if(PL.dq)txt(PL.dq===2?'ABANDONO':'DESQ.',HL+SOBE+18,380,20,'#ff7a6a');
  else if(TTM&&TTS)ttLapHud(HL+SOBE);else{const p=PL.place;posHud(HL+SOBE,p)}
  if(CH&&!NET&&!QL)txt('CAMPEONATO · ETAPA '+(CH.round+1)+'/'+CIRCS.length,HR+504,topoDir()+42,6,'#ffd23f','right');
  // parado: aviso a partir de 30 s; com 1min30 desclassifica
  if(PL.stopT>30&&!PL.fin&&!PL.dq&&state==='race'&&!paused){const r=Math.ceil(STOPMAX-PL.stopT);ctx.fillStyle='rgba(120,0,0,.78)';ctx.fillRect(96,218,320,52);
    txt('KART PARADO!',256,224,14,(time*4|0)&1?'#fff':'#ffd23f','center');txt('DESCLASSIFICAÇÃO EM '+r+' s',256,248,10,'#fff','center')}
  // velocidade
  txt(Math.max(0,Math.round(PL.v*3.6))+' km/h',velX(HL),416,12,'#fff');
  if(!paused)visor(HL+SOBE);curvaHud();e1Hud(HL,HR);ttHud(HL,HR);
  // turbo da derrapagem
  if(PL.drift)driftHud(HL);
  if(CIR.vmul&&PL.v>28||PL.tp>.05){const a=Math.max(CIR.vmul?clamp((PL.v-28)/14,0,1):0,(PL.tp||0)*.7);ctx.strokeStyle='rgba(255,255,255,'+(.18+.4*a).toFixed(2)+')';ctx.lineWidth=2;ctx.beginPath();
    for(let k=0;k<10+a*14;k++){const r=((k*97+(time*60|0)*31)%1000)/1000,an=(k*2.399+r*.3)%(2*Math.PI),cy=200,R0=170+r*60,R1=R0+30+a*70;const c=Math.cos(an),sn=Math.sin(an)*.8;if(sn<-.2)continue;
      ctx.moveTo(256+c*R0,cy+sn*R0);ctx.lineTo(256+c*R1,cy+sn*R1)}ctx.stroke()}
  if(NET)txt('ONLINE'+(NET.ping?' '+NET.ping+' ms':''),HR+504,topoDir()+42,6,'#9fe8a8','right');
  if(!(paused&&MODE===2))drawMini(HR+400,286-SOBM);
  if(!paused)drawGaps(HL);drawVac();
  // placa de rua
  confete();
  ruaHud();
  if(TMPO&&state!=='title')tpHud();else if((WIN||CIR.wx&&rainK>.3)&&state!=='title'){const rn=rainK>.3;ctx.fillStyle=rn?'#1f4fb8':'#5a6a78';ctx.fillRect(rn?218:236,33,rn?156:120,13);txt(rn?'CHUVA · PISTA MOLHADA':'INVERNO · 9°C',296,36,7,'#fff','center',false)}
  
  if(!paused&&msgT>0&&msg)aviso(msg,164,24,'#ffd23f');
  if(!paused&&wrongT>1&&Math.floor(time*3)&1)aviso('CONTRAMÃO!',192,22,'#ff4a3a');
  if(state==='count'&&lightState>=1&&lightState<=3)txt(String(4-lightState),256,194,40,'#fff','center')
  if(paused){ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(-OX,0,WL,448);txt('PAUSA',256,190,28,'#ffd23f','center');if(MODE===2)pausaToque();else{txt(CH?(QL?(PL.laps.length?'P volta · Esc encerra a qualificação':'P volta · Esc desiste (larga em último)'):'P volta · Esc abandona (0 ponto)'):'P para voltar · Esc para o menu',256,240,10,'#fff','center');txt((padName?'SHARE sai · ':'')+'R volta à tela inicial',256,264,10,'#ffd23f','center')}}
}
// versão: MAIOR.MENOR.CORREÇÃO (circuito/grande novidade . recurso novo . ajuste)
// torcida: número de tipos de pessoas
const NF=32;
const V3D='0.59.0',VERSION='0.30.0';
function campMenu(){const o=chLoad();CH=null;if(o){state='cmenu';menuI=0;return}ccNext='camp';state='ccsel'}
let CHSEL=false;
// campeonato salvo: etapa, lugar e pontos de quem estava jogando
function campSalvo(){const o=chLoad();if(!o)return null;const C0=CH;let t;try{CH=o;t=chTable()}finally{CH=C0}return{o,lugar:t.findIndex(r=>r.ci===o.sel)+1,pts:o.pts[o.sel],nome:pf()?pf().u.toUpperCase():nomeDe(o.sel)}}
function cmenuStep(){if(hit('ArrowUp')||hit('ArrowLeft')){menuI=(menuI+2)%3;sfx('item')}if(hit('ArrowDown')||hit('ArrowRight')){menuI=(menuI+1)%3;sfx('item')}if(hit('Escape')){state='title';return}
  if(ok()){sfx('item');const o=chLoad();if(menuI===0&&o)chResume(o);else if(menuI===1){ccNext='camp';state='ccsel'}else state='title'}}
// tela inicial: primeiro o jeito de jogar (CORRIDA AVULSA, CAMPEONATO, ONLINE); o circuito só é perguntado na corrida avulsa (tela 'circ')
let TMOPEN=true,tmI=0;
const CCD=['FÁCIL','MÉDIO','DIFÍCIL'];let ccNext='circ';
const TMENU=[{n:'CORRIDA AVULSA',d:'Você escolhe o circuito e corre contra o computador',go:()=>{CH=null;ccNext='circ';state='ccsel'}},{n:'CAMPEONATO',d:'Os 23 circuitos em ordem, com qualificação e pontos',go:()=>campMenu()},{n:'ONLINE',d:'Corra com um amigo pela internet',go:()=>netOpen()},{n:'RANKING',d:'Vitórias, pódios e melhores tempos de cada jogador',go:()=>rankOpen()},{n:'TELA',d:'',scr:1,go:()=>setMode(1)}];
const TMY=112;
function setMode(d){MODE=CFG.mode=(CFG.mode+d+3)%3;CFG.mset=true;AUTOQ=-1;delete CFG.aq;saveCfg();LITE=false;setQ(qual());fitW();sfx('item')}
function titleBg(){ctx.fillStyle='#1d1b4a';ctx.fillRect(-OX,0,WL,448);
  limpa(0);ctx.fillStyle='rgba(15,12,50,.45)';ctx.fillRect(-OX,0,WL,448);
  txt('LAJEADO BIT',256,40,26,'#ffd23f','center');txt('KART 3D',256,76,34,'#ff5a4a','center')}
function titleScreen(){titleBg();titleMenu();
  txt('T RECORDES · F TELA CHEIA · C CONTROLES · Q QUALIDADE '+QNAME[qual()]+(CFG.q<0?' (AUTO)':'')+(padName?' · CONTROLE LIGADO':''),256,416,6,padName?'#9fe8a8':'#b9b3ff','center');
  txt('3D '+V3D+' (regras '+VERSION+')',504+OX,434,6,'rgba(207,224,255,.55)','right',false)}
function titleMenu(){const n=TMENU.length,h=40+n*34;ctx.fillStyle='rgba(13,11,42,.92)';ctx.fillRect(86,TMY,340,h);ctx.strokeStyle='#ffd23f';ctx.lineWidth=3;ctx.strokeRect(86,TMY,340,h);
  txt('COMO VOCÊ QUER JOGAR?',256,TMY+10,10,'#ffd23f','center');
  TMENU.forEach((m,i)=>{const y=TMY+34+i*34,on=i===tmI;if(on){ctx.fillStyle='#3a35a0';ctx.fillRect(96,y-6,320,30)}
    if(m.scr){txt((on?'▶ ':'')+'TELA:',150,y+4,9,on?'#ffd23f':'#cfe0ff','center');MODES.forEach((md,j)=>txt(md,232+j*70,y+4,9,j===CFG.mode?'#ffd23f':'#7a78b8','center'));if(on)txt('← → troca',256,y+16,6,'#cfe0ff','center');return}
    txt((on?'▶ ':'')+m.n,256,y,11,on?'#ffd23f':'#fff','center');txt(m.d,256,y+14,6,on?'#cfe0ff':'#8f8cc8','center')});
  txt('↑ ↓ ESCOLHE · ENTER CONFIRMA',256,TMY+h+7,7,'#cfe0ff','center');if(window.R3D&&R3D.on)txt('L LENTE DE VELOCIDADE: '+(E1.lente?'LIGADA':'DESLIGADA')+' · G FOTO · V CÂMERA',-OX+8,436,6,'#8f8cc8')}
function tmHit(y){for(let i=0;i<TMENU.length;i++){const yy=TMY+34+i*34;if(y>yy-6&&y<yy+24)return i}return -1}
TMENU.unshift({n:'JOGAR AGORA',get d(){const u=e1Ult();return CIRCS[u.ci].n.replace(/^CIRCUITO (D[AO] )?/,'')+' · '+CC[u.cc].n+' · '+nomeDe(u.sel)+(E1.ult?' (a última corrida)':'')},go:()=>jogarAgora()});
TMENU.splice(2,0,{n:'CONTRA O RELÓGIO',get d(){const D=diaDe();return 'Fantasma, medalhas e o desafio do dia: '+ttPista(D.ci)},go:()=>ttAbre()});
function tmGo(i){TTM=null;tmI=i;if(!TMENU[i].scr)sfx('item');TMENU[i].go()}
// cilindrada: perguntada logo depois de escolher corrida avulsa ou campeonato (no online quem escolhe é o dono da sala)
function ccScreen(){titleBg();ctx.fillStyle='rgba(13,11,42,.92)';ctx.fillRect(86,150,340,170);ctx.strokeStyle='#ffd23f';ctx.lineWidth=3;ctx.strokeRect(86,150,340,170);
  txt((ccNext==='camp'?'CAMPEONATO':'CORRIDA AVULSA')+' · CILINDRADA',256,162,10,'#ffd23f','center');
  const vk=[CC[0].v,CC[1].v,CC[2].v].map(v=>Math.round(v*3.6));
  CC.forEach((c,i)=>{const y=190+i*38,on=i===cc;if(on){ctx.fillStyle='#3a35a0';ctx.fillRect(96,y-6,320,32)}txt((on?'▶ ':'')+c.n+' · '+CCD[i],256,y,12,on?'#ffd23f':'#fff','center');txt('até ~'+vk[i]+' km/h no centro, mais nas avenidas',256,y+15,6,on?'#cfe0ff':'#8f8cc8','center')});
  txt('↑ ↓ ESCOLHE · ENTER CONFIRMA · ESC VOLTA',256,334,7,'#cfe0ff','center');txt('3D '+V3D+' (regras '+VERSION+')',504+OX,434,6,'rgba(207,224,255,.55)','right',false)}
function ccGo(){sfx('item');if(ccNext==='camp'){pfAbre({titulo:'CAMPEONATO · SEU PILOTO E SEU KART',botao:'COMEÇAR O CAMPEONATO'},()=>{CHSEL=false;chNew()})}else state='circ'}
// corrida avulsa: escolha do circuito
function circScreen(){titleBg();const C=CIRCS[pick];ctx.fillStyle='rgba(10,8,40,.8)';ctx.fillRect(40,150,432,120);ctx.strokeStyle='#ffd23f';ctx.lineWidth=3;ctx.strokeRect(40,150,432,120);
  txt('CORRIDA AVULSA · ESCOLHA O CIRCUITO  '+(pick+1)+'/'+CIRCS.length,256,162,8,'#ffd23f','center');txt('◀ '+C.n+' ▶',256,186,13,'#fff','center');txt(C.sub,256,214,7,'#cfe0ff','center');txt(C.km,256,238,8,'#9fe8a8','center');
  if(Math.floor(time*2)&1)txt('ENTER PARA ESCOLHER O PILOTO',256,300,12,'#fff','center');
  txt(CC[cc].n+' · '+CCD[cc]+' · ← → troca o circuito · Esc volta',256,340,8,'#cfe0ff','center');txt('3D '+V3D+' (regras '+VERSION+')',504+OX,434,6,'rgba(207,224,255,.55)','right',false)}
function resultScreen(){if(TTM){ttResult();return}ctx.fillStyle='rgba(10,8,40,.82)';ctx.fillRect(40,30,432,388);ctx.strokeStyle='#ffd23f';ctx.lineWidth=4;ctx.strokeRect(40,30,432,388);
  txt((CH&&!NET?'ETAPA '+CH.round+' · ':'RESULTADO · ')+CC[cc].n,256,46,14,'#ffd23f','center');
  results.forEach((r,i)=>{const y=80+i*30;if(r.me){ctx.fillStyle='#3a35a0';ctx.fillRect(56,y-6,400,26)}ctx.fillStyle=CHARS[r.ci].kart;ctx.fillRect(66,y,14,14);
    txt(r.dq?'--':(i+1)+'º',92,y,12,i===0?'#ffd23f':'#fff');cabe(r.n,132,y+(r.n.length>10?1:0),12,'#fff','left',CH&&!NET?(r.dq?132:156):200);txt(r.dq?(r.dq===2?'ABANDONO':'DESCLASSIF.'):r.t?fmt(r.t):PL.dq?'NA PISTA':'+'+Math.max(1,Math.round(r.gap))+' m',CH?380:440,y,10,r.dq?'#ff7a6a':'#cfe0ff','right');if(CH&&!NET)txt(r.pts?'+'+r.pts:'0',440,y,10,r.pts?'#9fe8a8':'#6a6696','right')});
  const lp=PL.laps;if(!P2P)txt('Suas voltas: '+(lp.length?lp.map(fmt).join('  '):'nenhuma'),256,330,8,'#fff','center');{const r=REC[recK]||{};txt('Recorde: '+fmt(r.race)+(P2P?'':'  ·  volta '+fmt(r.lap)),256,348,8,recNew||recLapNew?'#ffd23f':'#9fe8a8','center');if(recNew||recLapNew){cup(64,326,2,true);cup(424,326,2,true)}}if(ncOn()&&performance.now()<NCE)txt('ESC DE NOVO SAI DO CAMPEONATO',256,404,8,'#ff9a8a','center');
  const opts=CH&&!NET||ncOn()?['VER A CLASSIFICAÇÃO']:NET?['CORRER DE NOVO','TROCAR PILOTO']:['CORRER DE NOVO','PRÓXIMA PISTA','TROCAR PILOTO'];opts.forEach((o,i)=>txt((menuI===i?'▶ ':'  ')+o,256,(opts.length>2?368+i*16:374+i*20),10,menuI===i?'#ffd23f':'#fff','center'));if(!NET&&!PL.dq)txt(MODE===2?'TOQUE AQUI: CARTÃO DO RESULTADO':'G CARTÃO DO RESULTADO PARA COMPARTILHAR',256,428,7,'#9ff0dc','center');cardHud()}
// ---- telas e toque
// no celular deitado (e em tela cheia) os botões ficam por cima do jogo: o placar desvia deles
let SOBE=0,SOBM=0,SOBN=0;
function sobrepoe(){SOBE=SOBM=0;BTX=BTY=1e9;try{const P=document.getElementById('pad');if(!P||getComputedStyle(P).position!=='absolute')return;const c=cv.getBoundingClientRect(),k=WL/c.width,q=s=>P.querySelector('[data-k='+s+']').getBoundingClientRect(),e=q('ArrowRight'),d=q('ArrowUp');if(!e.width)return;
  if(e.top<c.bottom)SOBE=clamp((e.right-c.left)*k-8,0,130);{const v=q('KeyX');if(v.width&&v.top<c.bottom){BTX=(v.left-c.left)*k-OX;BTY=(v.top-c.top)*448/c.height}}if(d.top<c.bottom)SOBM=clamp(418-(d.top-c.top)*448/c.height,0,130)}catch(e){}}
// aviso grande: diminui para caber e sai do lado do quadro das parciais
function aviso(t,y,fs,col){const e=gapT>0&&PL&&PL.cpT[gapN]!=null?-OX+172:-OX+6,d=OX+506,f=Math.min(fs,Math.floor((d-e)/t.length)),w=t.length*f;txt(t,clamp(256,e+w/2,d-w/2),y+(fs-f)/2,f,col,'center')}
const PAUB=()=>MODE===2&&!NET&&!paused&&(state==='race'||state==='count');
function pausaHud(){if(!PAUB())return;const x=OX+466;ctx.fillStyle='rgba(12,14,30,.6)';ctx.beginPath();ctx.roundRect(x,8,36,36,7);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(x+11,17,5,18);ctx.fillRect(x+20,17,5,18)}
function pausaToque(){const b=(y,t,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(106,y,300,34,7);ctx.fill();txt(t,256,y+12,10,'#fff','center')};b(232,'CONTINUAR','#2f8f4a');b(278,CH?QL?PL.laps.length?'ENCERRAR A QUALIFICAÇÃO':'DESISTIR (LARGA EM ÚLTIMO)':'ABANDONAR (0 PONTO)':'SAIR PARA O MENU','#a8352e')}
// toque ou clique nas linhas de ajuda; devolve true se já tratou
function toque(x,y){const T=k=>{pressed[k]=1;return true};
  if(state==='race'||state==='count'){if(paused){if(MODE!==2)return true;if(x>106&&x<406){if(y>226&&y<270)return T('KeyP');if(y>274&&y<316)return T('Escape')}return true}
    if(PAUB()&&x>OX+456&&y<54)return T('KeyP');return false}
  if(state==='recs')return T('Escape');
  if(state==='title'&&y>406&&y<430){const p=['T RECORDES','F TELA CHEIA','C CONTROLES','Q QUALIDADE '+QNAME[qual()]+(CFG.q<0?' (AUTO)':'')],s=p.join(' · ')+(padName?' · CONTROLE LIGADO':'');let e=256-s.length*3;for(const o of p){const w=(o.length+3)*6;if(x>e-9&&x<e+w-9)return T('Key'+o[0]);e+=w}return true}
  if(state==='ccsel'&&y>326&&y<348||state==='circ'&&y>330&&y<356)return T('Escape');
  if(state==='select'){if(NET){if(y>406)return x<256&&NET.host?T('Enter'):x>=256?T('Escape'):true;return false}if(y>352&&y<396||y>410&&x>(CHSEL?346:306))return T('Escape');return false}
  if(state==='result'&&NET){if(NET.host&&y>365){menuI=y>392?1:0;T('Enter')}return true}
  if(state==='pad'){if(y>364&&y<392)return T('Escape');if(!padWait){const i=Math.floor((y-96)/40);if(i>=0&&i<GACT.length){padSel=i;return T('Enter')}if(y>340&&y<364)return T('KeyD')}return true}
  return false}
// quem perde o foco (Alt+Tab, aviso do sistema) não recebe o "soltar" da tecla: solta tudo
function solta(){for(const k in keys)keys[k]=0}
addEventListener('blur',solta);document.addEventListener('visibilitychange',()=>{if(document.hidden)solta()});
function click(x,y){if(toque(x,y))return;if(state==='title'){const i=tmHit(y);if(i>=0){if(TMENU[i].scr){tmI=i;setMode(x<256?-1:1);return}tmGo(i)}return}
  if(state==='tt'){ttTelaClick(x,y);return}
  if(state==='ccsel'){const i=Math.floor((y-184)/38);if(i>=0&&i<3){if(cc===i)ccGo();else{cc=i;sfx('item')}}return}
  if(state==='circ'){if(y>150&&y<270){pick=(pick+(x<256?CIRCS.length-1:1))%CIRCS.length;sfx('item');return}if(y>280&&y<320)goPick();return}
  if(state==='net'){for(const h of netHits)if(y>=h[0]&&y<h[1]){h[2](x);return}return}
  if(state==='cmenu'){const i=Math.floor((y-232)/26);if(i>=0&&i<3){menuI=i;pressed.Enter=1}return}
  if(state==='select'){const X=x,Y=y;for(let i=0;i<8;i++){const cx=i%4,cy=i/4|0,bx=20+cx*120,by=50+cy*150;if(X>bx&&X<bx+112&&Y>by&&Y<by+138){if(NET){if(sel!==i){sel=i;sfx('item');const me=NET.players.find(p=>p.id===NET.myId);if(me)me.sel=sel;if(NET.host)netBroadcastPlayers();else netSendAll({t:'sel',sel})}return}if(sel===i){if(CHSEL){CHSEL=false;chNew()}else{CH=null;newRace()}return}sel=i;sfx('item');return}}
    if(Y>350&&Y<395){if(NET&&NET.host){cc=(cc+(X>256?1:2))%3;sfx('item');netSendAll({t:'cc',cc})}return}if(Y>410){if(CHSEL){CHSEL=false;chNew()}else{CH=null;newRace()}}return}
  if(state==='result'){const Y=y;if(TTM){ttClick(x,y);return}if(CARD){CARD=null;return}if(!NET&&!CH&&Y>420){cardFaz();return}if(CH&&!NET){if(Y>365){state='camp';CHP='table';menuI=0}return}if(NET){if(Y>365&&Y<392){newRace()}else if(Y>392){state='select'}return}if(Y>362&&Y<=381)newRace();else if(Y>381&&Y<=397)proximaPista();else if(Y>397)state='select';return}
  if(state==='clip'||state==='podio'){pressed.Enter=1;return}
  if(state==='camp'){if(y>366){const i=y>388?1:0;if(CHP==='end'||i===0){menuI=i;pressed.Enter=1}else{menuI=1;pressed.Enter=1}}return}}

// ---------------------------------------------------------------- som (WebAudio, chiptune original)
let sqG=null,cbG=null,sirG=null,sirO=null;let AC=null,eng=null,engG=null,music=true,mG=null;
function audioInit(){if(AC&&AC.state!=='running'&&!document.hidden)try{AC.resume()}catch(e){}if(AC||window.LBKM&&LBKM.filme)return;try{AC=new (window.AudioContext||window.webkitAudioContext)();eng=AC.createOscillator();eng.type='sawtooth';const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;engG=AC.createGain();engG.gain.value=0;eng.connect(lp);lp.connect(engG);engG.connect(AC.destination);eng.start();mG=AC.createGain();mG.gain.value=MVOL;mG.connect(AC.destination);
  {const b=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;const src=AC.createBufferSource();src.buffer=b;src.loop=true;sqG=AC.createGain();sqG.gain.value=0;
    for(const [fq,q,v] of [[560,4,.8],[880,5,.7],[1250,4,.22]]){const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=fq;bp.Q.value=q;const g=AC.createGain();g.gain.value=v;src.connect(bp);bp.connect(g);g.connect(sqG)}
    const F=(t,f,q)=>{const x=AC.createBiquadFilter();x.type=t;x.frequency.value=f;x.Q.value=q;return x},V=v=>{const x=AC.createGain();x.gain.value=v;return x},liga=(...a)=>a.reduce((p,q)=>(p.connect(q),q));
    liga(sqG,F('lowpass',1600,.5),AC.destination);
    // o canto do pneu: dois tons quase iguais, com a altura tremendo
    sqO=[1,1.27].map(m=>{const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=540*m;liga(src,F('lowpass',38,1),V(1500),o.detune);liga(o,F('bandpass',760,1.1),V(m>1?.13:.2),sqG);o.start();return o});
    // lataria solta: batidas irregulares de lata e de chapa grossa
    rtG=V(0);rtG.connect(AC.destination);const gt=V(0);gt.connect(rtG);for(const [f,q,v] of [[190,3,1.5],[430,9,1.5],[690,14,.9]])liga(src,F('bandpass',f,q),V(v),gt);
    for(const [f,v] of [[7.3,.5],[11.9,.5]]){const o=AC.createOscillator();o.type='square';o.frequency.value=f;liga(o,F('lowpass',45,.7),V(v),gt.gain);o.start()}
    {const lp2=AC.createBiquadFilter();lp2.type='lowpass';lp2.frequency.value=170;lp2.Q.value=4;const bp2=AC.createBiquadFilter();bp2.type='bandpass';bp2.frequency.value=420;bp2.Q.value=2;const g2=AC.createGain();g2.gain.value=.25;cbG=AC.createGain();cbG.gain.value=0;sirO=AC.createOscillator();sirO.type='triangle';sirO.frequency.value=700;const o2=AC.createOscillator();o2.type='sine';o2.frequency.value=.42;const og=AC.createGain();og.gain.value=330;o2.connect(og);og.connect(sirO.frequency);sirO.frequency.value=930;sirG=AC.createGain();sirG.gain.value=0;sirO.connect(sirG);sirG.connect(AC.destination);sirO.start();o2.start();src.connect(lp2);lp2.connect(cbG);src.connect(bp2);bp2.connect(g2);g2.connect(cbG);cbG.connect(AC.destination)}
    src.start()}}catch(e){AC=null}}
function tone(f,d,type,vol,t0,dest){if(!AC)return;const t=t0||AC.currentTime;const o=AC.createOscillator(),g=AC.createGain();o.type=type||'square';o.frequency.value=f;g.gain.setValueAtTime(vol||.08,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(dest||AC.destination);o.start(t);o.stop(t+d+.02)}
function noise(d,vol){if(!AC)return;const b=AC.createBuffer(1,AC.sampleRate*d,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length);const s=AC.createBufferSource(),g=AC.createGain();g.gain.value=vol;s.buffer=b;s.connect(g);g.connect(AC.destination);s.start()}
// Som dos fogos de artifício (pista Festa no Parque). Entra no jogo.js pelo circuito10.js e é chamado pelo festa.js.
// Tudo é sintetizado uma vez, no carregamento da pista: 4 estouros (baque grave e abafado, sem o estalo seco de tiro, com eco
// que volta das casas e do morro), 3 chuvas de estalinhos e 3 assobios de subida. Na hora só toca, com volume, abafamento,
// lado e atraso conforme a distância. fogoSint não usa nada do navegador: dá para renderizar fora do jogo.
const FOGO_R=32000;
function fogoSint(tipo,k){
  let s=1234+tipo*977+k*7919;const R=()=>{s=(Math.imul(s,1103515245)+12345)&0x7fffffff;return s/0x7fffffff},N=()=>R()*2-1,lp=f=>1-Math.exp(-6.2832*f/FOGO_R);
  const fim=o=>{let p=0;for(const v of o)p=Math.max(p,Math.abs(v));const n=o.length,c=FOGO_R*.08|0;for(let i=0;i<n;i++)o[i]*=(i>n-c?(n-i)/c:1)/(p||1);return o};
  if(tipo===0){// estouro
    const n=FOGO_R*3.2|0,d=new Float32Array(n),o=new Float32Array(n),g=1+(k-1.5)*.14;let a=0,b=0,c=0,e=0,h=0,r=0,fa=0,m=0;
    for(let i=0;i<n;i++){const t=i/FOGO_R,at=1-Math.exp(-t/.007);fa+=6.2832*(70+105*Math.exp(-t/.055))*g/FOGO_R;
      const w=N(),q=lp((190+950*Math.exp(-t/.09))*g);a+=(w-a)*q;b+=(a-b)*q;            // corpo: ruído que escurece depressa
      const q2=lp(230);c+=(w-c)*q2;e+=(c-e)*q2;h+=(e-h)*lp(60);                        // ronco que fica
      if(i%900===0)m=.55+R()*.9;r+=(m-r)*.0012;
      d[i]=at*(Math.sin(fa)*.75*Math.exp(-t/.19)+b*2.6*Math.exp(-t/.17)+(e-h)*2.6*r*(1-Math.exp(-t/.07))*Math.exp(-t/.62))}
    for(let i=0;i<n;i++)o[i]=d[i];
    for(let j=0;j<16;j++){const tt=.11+Math.pow(j/15,1.35)*1.5+R()*.05,x=tt*FOGO_R|0,v=.34*Math.exp(-tt*1.35)*(.6+R()*.7),q=lp(1100*Math.exp(-tt*1.1)+130);let y=0,z=0;for(let i=x;i<n;i++){y+=(d[i-x]-y)*q;z+=(y-z)*q;o[i]+=z*v}}
    return fim(o)}
  if(tipo===1){// estalinhos
    const n=FOGO_R*2.6|0,o=new Float32Array(n),P=420;
    for(let j=0;j<P;j++){const t=.08+2.2*Math.pow(R(),1.25)*(.8+R()*.2),x=t*FOGO_R|0,v=(.12+.88*Math.pow(R(),3))*Math.exp(-t*.75),f=1500+R()*3200,D=.0012+R()*.0035,L=D*6*FOGO_R|0,p0=R()*6.28;for(let i=0;i<L&&x+i<n;i++){const u=i/FOGO_R;o[x+i]+=v*Math.exp(-u/D)*(Math.sin(6.2832*f*u+p0)*.55+N()*.45)}}
    let y=0,z=0;for(let i=0;i<n;i++){const t=i/FOGO_R,w=N();y+=(w-y)*lp(5200);z+=(y-z)*lp(1800);o[i]+=(y-z)*.05*Math.min(1,t*6)*Math.exp(-t*1.5)}
    for(const [tt,v] of [[.043,.22],[.071,.16],[.127,.12]]){const x=tt*FOGO_R|0;for(let i=n-1;i>=x;i--)o[i]+=o[i-x]*v}
    return fim(o)}
  const n=FOGO_R*1.15|0,o=new Float32Array(n);let fa=R()*6,y=0,z=0;// assobio
  for(let i=0;i<n;i++){const u=i/n,t=i/FOGO_R,f=(1050+k*190)*(1+.75*Math.sin(Math.min(1,u*1.12)*1.9))*(1+.012*Math.sin(6.2832*(23+k*4)*t));fa+=6.2832*f/FOGO_R;const w=N();y+=(w-y)*lp(f*1.5);z+=(y-z)*lp(f*.7);
    o[i]=(Math.sin(fa)*.6+Math.sin(fa*2.01)*.1+(y-z)*.9)*Math.min(1,u*5)*Math.pow(1-u,.7)}
  return fim(o)}
let FOGO_A=null,FOGO_B=null,FOGO_O=null,fogoUlt=0,fogoV=0;
window.lbkFogoPrep=function(){if(FOGO_A)return;FOGO_A=[[],[],[]];const fila=[];for(let k=0;k<4;k++)fila.push([0,k]);for(let k=0;k<3;k++)fila.push([1,k],[2,k]);
  (function vai(){const q=fila.shift();if(!q)return;FOGO_A[q[0]][q[1]]=fogoSint(q[0],q[1]);setTimeout(vai,30)})()};
function fogoToca(X,out,tipo,t,vol,corte,lado,vel){const l=FOGO_A[tipo].filter(Boolean);if(!l.length)return;const k=(fogoV+=1+(Math.random()*2|0))%l.length,a=l[k];FOGO_B=FOGO_B&&FOGO_B.X===X?FOGO_B:{X,m:new Map()};
  let b=FOGO_B.m.get(a);if(!b){b=X.createBuffer(1,a.length,FOGO_R);b.getChannelData(0).set(a);FOGO_B.m.set(a,b)}
  const o=X.createBufferSource(),f=X.createBiquadFilter(),g=X.createGain();o.buffer=b;o.playbackRate.value=vel;f.type='lowpass';f.frequency.value=corte;g.gain.value=vol;o.connect(f);f.connect(g);
  if(X.createStereoPanner){const p=X.createStereoPanner();p.pan.value=Math.max(-.8,Math.min(.8,lado));g.connect(p);p.connect(out)}else g.connect(out);o.start(t)}
function fogoBus(X){if(FOGO_O&&FOGO_O.X===X)return FOGO_O.c;const c=X.createDynamicsCompressor();c.threshold.value=-16;c.ratio.value=5;c.attack.value=.004;c.release.value=.3;c.connect(X.destination);FOGO_O={X,c};return c}
// d: distância em metros; chuva: fogo que estala; lado: -1 esquerda, 1 direita; sobe: segundos até o próximo fogo (0: sem assobio)
function fogoSom(X,d,chuva,lado,sobe,agora){const out=fogoBus(X),t=agora+Math.min(1.2,d/340),k=Math.min(1,95/(d+45)),junto=t-fogoUlt<.3;
  if(!junto||Math.random()<.18){fogoUlt=t;fogoToca(X,out,0,t,.95*k*(junto?.5:.8+Math.random()*.35),Math.max(420,3000-d*5),lado,.82+Math.random()*.36)}
  if(chuva||Math.random()<.22)fogoToca(X,out,1,t+.25+Math.random()*.25,(chuva?.28:.15)*k,Math.max(2200,8000-d*9),lado,.85+Math.random()*.35);
  if(sobe>.35?Math.random()<.65:sobe>0&&Math.random()<.07)fogoToca(X,out,2,Math.max(agora,t+(sobe>.35?sobe-1:0)),.05*(.6+Math.random()*.6),3800,lado*-.6,.85+Math.random()*.35)}
window.lbkFogo=function(d,chuva,lado,sobe){if(!AC||AC.state!=='running'||!FOGO_A||typeof paused!=='undefined'&&paused)return;fogoSom(AC,d,chuva,lado||0,sobe||0,AC.currentTime)};
function sfx(k){if(!AC)return;const t=AC.currentTime;
  if(k==='agua'){const b=AC.createBuffer(1,AC.sampleRate*.9|0,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++){const u=i/a.length;a[i]=(Math.random()*2-1)*Math.min(1,u*14)*Math.pow(1-u,2.2)}const o=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();f.type='lowpass';f.frequency.setValueAtTime(2600,t);f.frequency.exponentialRampToValueAtTime(500,t+.8);g.gain.value=.3;o.buffer=b;o.connect(f);f.connect(g);g.connect(AC.destination);o.start();return}
  if(k==='reparo'){[[523,0],[659,.09],[784,.18],[1047,.27]].forEach(([f,a])=>tone(f,.16,'triangle',.11,t+a));return}
  if(k==='beep')tone(440,.25,'square',.1);if(k==='go')tone(880,.6,'square',.12);if(k==='hop')tone(300,.08,'triangle',.08);
  if(k==='boost'){noise(.5,.15);tone(220,.4,'sawtooth',.05)}if(k==='bump'){noise(.15,.25);tone(90,.15,'square',.1)}
  if(k==='box')[0,1,2,3].forEach(i=>tone(600+i*200,.06,'square',.06,t+i*.05));if(k==='item')tone(1200,.1,'square',.06);
  if(k==='spin')[0,1,2,3,4].forEach(i=>tone(700-i*100,.08,'square',.07,t+i*.07));if(k==='drop')tone(200,.1,'triangle',.1);if(k==='shoot')tone(500,.15,'sawtooth',.07);
  if(k==='final')[523,659,784,1047].forEach((f,i)=>tone(f,.15,'square',.08,t+i*.12));if(k==='win')[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,.2,'square',.08,t+i*.15))}
let mlG=null,mlA=null;
function mallSnd(on){const q=MALL&&on&&!paused&&PL&&D.mall?clamp(Math.min((PL.s-D.mall[0]+25)/25,(D.mall[1]+25-PL.s)/25),0,1):0;if(!q&&!mlG)return;
  if(!mlG||mlA!==AC){mlA=AC;const b=AC.createBuffer(1,AC.sampleRate*3,AC.sampleRate),a=b.getChannelData(0);let m=0;for(let i=0;i<a.length;i++){const e=.55+.45*Math.sin(i/AC.sampleRate*2*Math.PI*(2+Math.sin(i/AC.sampleRate*2.1)*.7));m+=(Math.random()*2-1-m)*.12;a[i]=m*e*2}const s=AC.createBufferSource(),f=AC.createBiquadFilter();s.buffer=b;s.loop=true;f.type='bandpass';f.frequency.value=620;f.Q.value=.8;mlG=AC.createGain();mlG.gain.value=0;s.connect(f);f.connect(mlG);mlG.connect(AC.destination);s.start()}
  mlG.gain.setTargetAtTime(q*.16,AC.currentTime,.12)}
let sqO=null,rtG=null;
function engine(){if(!AC||!engG)return;engSom();obSom();rioSom();mallSnd(state==='race'||state==='done'||state==='count');const on=state==='race'||state==='done'||state==='count';const cb=on&&!paused&&PL?cobK*clamp(Math.abs(PL.v)/18,0,1):0;if(cbG)cbG.gain.setTargetAtTime(cb*.32,AC.currentTime,.06);if(sirG){let sv=0;if(on&&!paused&&PL&&CIR&&CIR.siren)for(const q of CIR.siren){const d=q-PL.s,w=d>0?130:90;sv=Math.max(sv,1-Math.abs(d)/w)}sirG.gain.setTargetAtTime(sv>0?sv*sv*.085:0,AC.currentTime,.12);if(sirO)sirO.detune.setTargetAtTime(PL&&CIR&&CIR.siren&&PL.s>CIR.siren[0]?-90:0,AC.currentTime,.3)}if(sqG)sqG.gain.setTargetAtTime(on&&!paused&&state==='race'&&PL?(PL.sq||0)*.22:0,AC.currentTime,.05);if(sqO&&PL)sqO.forEach((o,i)=>o.frequency.setTargetAtTime((i?1.27:1)*(450+Math.min(200,Math.abs(PL.v)*5))*(1.06-.12*(PL.sq||0)),AC.currentTime,.08));if(rtG)rtG.gain.setTargetAtTime(on&&!paused&&state!=='count'&&PL&&!PL.dq?clamp((.4-(PL.sd??1))/.4,0,1)*(.35+.65*(PL.sq||0))*clamp(Math.abs(PL.v)/22,0,1)*.3:0,AC.currentTime,.08);engG.gain.setTargetAtTime(on&&!paused?.035:0,AC.currentTime,.05);eng.frequency.setTargetAtTime(50+Math.abs(PL?PL.v:0)*5.5+(PL&&PL.boost>0?40:0)+(cb?(Math.random()-.5)*9*cb:0),AC.currentTime,.03)}
// trilhas: uma por circuito, composições originais no espírito das corridas de 16 bits do Super Nintendo
// (baixo saltando em oitavas, melodia de pulso com vibrato e eco, pratos de virada a cada 8 compassos).
// Cada trilha: bpm; k = nota MIDI da tônica da melodia; b = tônica do baixo; p = um acorde por compasso ("deslocamento+tipo");
// L = melodia, compassos de 16 semicolcheias separados por '|': número = semitons acima de k, '.' = pausa, '-' = segura.
// B = compasso onde começa a parte B (melodia dobrada uma oitava abaixo). Pressão (última volta ou 1/4 final): +14% e meio tom acima.
const CHD={m:[0,3,7],M:[0,4,7],m7:[0,3,7,10],M7:[0,4,7,11],d7:[0,4,7,10]};
const BSP={selva:[0,null,null,0,null,null,12,null,0,null,null,7,null,12,null,null],oct:[0,null,12,null,0,null,12,null,0,null,12,null,0,12,0,12],drive:[0,null,0,null,0,null,0,12,0,null,0,null,0,null,12,null],
  slap:[0,null,12,null,null,0,12,null,0,null,null,12,10,null,7,null],walk:[0,null,null,null,7,null,null,null,12,null,null,null,7,null,null,null],
  pump:[0,null,0,null,12,null,0,null,0,null,0,null,12,null,7,null],oom:[0,null,null,null,-5,null,null,null,0,null,null,null,-5,null,null,null]};
const MTRS=[
 {n:'CENTRO',bpm:152,k:69,b:33,lw:'p25',lv:.15,bs:'oct',bw:'p50',blp:900,bv:.3,stab:'x.....x.....x...',B:8,dw:'acc',
  C:16,cw:'acc',cv:.1,cbs:'oom',cst:'..x...x...x...x.',cdk:'x...x...x...x...',cds:'................',cdh:'..x...x...x...x.',
  H:'0 - 3 - 7 - 3 - 12 - - - 7 - 3 -|2 - -2 - -5 - -2 - 2 - - - 10 - 8 -|7 - - 5 3 - 2 - -2 - 2 - 7 - 5 -|3 - - - 0 - - - 3 - 7 - 12 - - -|'+
    '12 - 10 - 8 - 7 - 3 - 7 - 12 - 7 -|8 - - - 5 - 8 - 12 - - - 8 - 5 -|7 - 10 - 14 - 10 - 7 - 5 - 2 - -2 -|-1 - - - -5 - - - -7 - -5 - -1 - -5 -',
  dk:'x.....x.x.....x.',ds:'....x.......x...',dh:'x.x.x.x.x.x.x.x.',
  p:'0m 3M 8M 10M 0m 3M 8M 7M 8M 10M 7m 0m 8M 10M 7M 7M 3M 10M 10M 3M 3M 8M 10M 7M',
  L:'0 - . 0 3 - 5 - 7 - - - 5 - 3 -|0 - - - -2 - 0 - 3 - - - . . 3 5|7 - . 7 10 - 7 - 5 - - - 3 - 5 -|7 - - - . . 5 7 10 - 12 - 10 - 7 -|'+
    '12 - . 12 10 - 7 - 5 - 7 - 10 - 7 -|3 - - - 5 - 7 - 3 - - - . . 0 2|3 - - 0 -2 - 0 - 3 - 2 - 0 - -2 -|-1 - - - - - . . -5 - -1 - 2 - 5 -|'+
    '12 - - - 10 - 12 - 15 - - - 12 - 10 -|14 - - - - - 12 - 10 - - - 7 - 10 -|7 - - - 10 - 7 - 14 - - - 12 - 10 -|12 - - - - - - - . . 7 - 10 - 12 -|'+
    '15 - - - 14 - 12 - 15 - 17 - 15 - 12 -|14 - - - 17 - - - 14 - 12 - 10 - - -|11 - - - 14 - - - 11 - 7 - 8 - 11 -|14 - - - - - - - - - - - 12 - 11 -|'+
    '3 - 7 - 10 - 7 - 15 - - - 10 - 7 -|5 - 2 - -2 - 2 - 5 - - - 14 - 12 -|10 - - 8 7 - 5 - 2 - 5 - 10 - 8 -|7 - - - 3 - - - 7 - 10 - 15 - - -|'+
    '15 - 14 - 12 - 10 - 7 - 10 - 15 - 10 -|12 - - - 8 - 12 - 15 - - - 12 - 8 -|10 - 14 - 17 - 14 - 10 - 8 - 5 - 2 -|2 - - - -1 - - - -5 - -1 - 2 - -1 -'},
 {n:'BR-386',bpm:162,k:64,b:28,lw:'saw',llp:3200,lv:.12,bs:'drive',bw:'saw',blp:700,bv:.34,pad:1,B:8,
  dk:'x...x...x...x...',ds:'....x.......x...',dh:'x.o.x.o.x.o.x.o.',
  p:'0m 8M 10M 7M 0m 8M 10M 7M 8M 10M 0m 0m 8M 10M 7M 7M',
  L:'7 - - 7 - - 5 - 7 - - 10 - - 7 -|3 - - 3 - - 2 - 3 - - 7 - - 3 -|2 - - 2 - - 0 - 2 - - 5 - - 10 -|11 - - - - - 7 - 11 - - - 14 - - -|'+
    '7 - - 7 - - 5 - 7 - - 10 - - 7 -|3 - - 3 - - 2 - 3 - - 7 - - 3 -|2 - - 2 - - 0 - 2 - - 5 - - 10 -|14 - - - 12 - 11 - 8 - - - 7 - - -|'+
    '15 - - - 14 - 12 - 15 - - - 19 - - -|17 - - - 15 - 14 - 17 - - - 22 - - -|19 - - - - - - - 15 - 17 - 19 - 22 -|24 - - - - - - - . . 22 - 19 - 17 -|'+
    '15 - 12 - 15 - 19 - 24 - - - 22 - 19 -|17 - 14 - 17 - 22 - 26 - - - 24 - 22 -|23 - - - - - 19 - 14 - - - 11 - - -|14 - - - 15 - 14 - 11 - - - 7 - 11 -'},
 {n:'TAQUARI',bpm:140,k:74,b:38,lw:'p50',llp:2200,lv:.13,bs:'slap',bw:'p25',blp:1000,bv:.3,arp:1,pad:1,B:8,
  dk:'x......x..x.....',ds:'....x.......x..x',dh:'hhhhhhhhhhhhhhhh',
  p:'0m7 8M7 10M 7d7 0m7 8M7 10M 7d7 5m7 7m7 8M7 10M 5m7 7d7 0m 0m',
  L:'0 - - - - - - - 2 - 3 - 7 - 5 -|5 - - - - - 3 - 2 - - - -2 - 0 -|2 - - - - - 0 - -2 - - - 0 - 2 -|-1 - - - - - - - -5 - - - . . . .|'+
    '0 - - - 3 - 7 - 12 - - - 10 - 9 -|7 - - - - - 5 - 3 - 2 - 0 - 2 -|7 - - - 5 - - - 2 - - - 5 - 7 -|9 - - - 7 - - - 5 - - - -1 - - -|'+
    '10 - - - 12 - 10 - 7 - - - 5 - 7 -|12 - - - 14 - 12 - 10 - - - 7 - 10 -|15 - - - - - 14 - 12 - - - 10 - 12 -|14 - - - - - - - 17 - 15 - 14 - 12 -|'+
    '10 - - - 15 - 14 - 12 - 10 - 7 - 10 -|11 - - - 14 - - - 17 - 14 - 11 - 7 -|12 - - - - - - - 10 - 9 - 7 - 5 -|3 - - - 2 - - - 0 - - - . . . .'},
 {n:'UNIVALES',bpm:168,k:67,b:31,lw:'p25',lv:.14,bs:'pump',bw:'p50',blp:950,bv:.3,arp:1,stab:'..x..x....x..x..',B:8,
  dk:'x.....x...x.....',ds:'....x.......x.x.',dh:'x.xxx.xxx.xxx.xx',
  p:'0M 7M 9m 5M 0M 7M 5M 7M 9m 5M 0M 7M 9m 5M 2m 7M',
  L:'7 - 9 - 12 - - 9 - - 7 - 4 - 7 -|14 - - 11 - - 9 - 7 - - - . . 7 9|11 - - 12 - - 14 - 16 - - - 14 - 12 -|12 - - - - - - - 11 - - - 9 - 7 -|'+
    '7 - 9 - 12 - - 9 - - 7 - 4 - 7 -|14 - - 11 - - 9 - 14 - - - 16 - 19 -|19 - - - 16 - - - 14 - 12 - 16 - - -|14 - - - - - 12 - 11 - - - 9 - 11 -|'+
    '16 - - - 14 - 16 - 19 - - - 16 - 14 -|12 - - - - - 11 - 12 - 14 - 16 - - -|19 - - - 21 - 19 - 16 - - - 14 - 12 -|14 - - - - - - - 9 - 11 - 14 - 16 -|'+
    '19 - 16 - 19 - 23 - 21 - - - 19 - 16 -|24 - - - 23 - 21 - 19 - - - 16 - 19 -|21 - - - 19 - - - 16 - - - 14 - 12 -|14 - - - - - - - 11 - 12 - 14 - 16 -'},
 // circuito 5: música própria, estrada aberta em ré maior, com cara de viagem que só vai
 {n:'PONTE DE FERRO',bpm:160,k:62,b:26,lw:'p50',lv:.14,bs:'drive',bw:'p25',blp:1000,bv:.28,arp:1,stab:'x..x..x...x..x..',B:8,
  dk:'x...x...x...x.x.',ds:'....x.......x..x',dh:'x.x.x.xxx.x.x.xx',
  p:'0M 0M 5M 7M 9m 5M 0M 7M 5M 7M 9m 2m 5M 7M 0M 7M',
  L:'12 - - 16 - - 19 - 16 - 12 - 14 - 16 -|12 - - - 7 - 9 - 12 - - - . . 12 14|17 - - 16 - - 14 - 12 - 9 - 12 - 14 -|14 - - - - - 11 - 7 - - - 9 - 11 -|'+
    '16 - - 12 - - 9 - 12 - 16 - 17 - 16 -|14 - - - 12 - 9 - 5 - - - 9 - 12 -|16 - - 14 - - 12 - 7 - 12 - 16 - 19 -|19 - - - 17 - 14 - 11 - - - . . . .|'+
    '21 - - - 17 - 21 - 24 - - - 21 - 17 -|23 - - - 19 - 14 - 19 - - - 21 - 23 -|24 - - 21 - - 16 - 21 - - - 19 - 16 -|17 - - - 14 - 17 - 21 - - - 19 - 17 -|'+
    '21 - 17 - 12 - 17 - 21 - 24 - 21 - 17 -|19 - 14 - 11 - 14 - 19 - 23 - 19 - 14 -|16 - - - 19 - 16 - 12 - - - 7 - 12 -|14 - - - 11 - 14 - 19 - - - - - . .'},
 // circuito 6: selva. Tambores em ritmo cruzado, marimba e flauta em lá menor pentatônico, com chamados de bicho; melodia própria
 {n:'JARDIM BOTÂNICO',bpm:138,g:.85,k:57,b:33,lw:'mar',lv:.25,dw:'tri',bs:'selva',bw:'tri',blp:900,bv:.42,stab:'......x.......x.',B:8,
  dk:'x.....x...x.....',ds:'................',dh:'..h...h...h...h.',
  jg:{lo:'x..x..x...x.x...x..x..x...x.x.xx',mi:'..x....x.x....x...x....x.x.x..x.',hi:'....x.x.....x..x....x.x.x...x.x.',wd:'x..x..x...x.x...',sh:'x.xxx.xxx.xxx.xx'},
  cl:[[3,8,'m'],[7,0,'a'],[11,10,'a'],[15,4,'m'],[16,8,'m'],[17,8,'a'],[19,4,'m'],[21,8,'a']],
  p:'0m 0m -2M 0m 0m 5m 7m 0m -4M -2M 0m 0m -4M -2M 5m 7d7 0m 0m 0m 0m 5m 5m 7d7 7d7',
  L:'12 . . 15 . 12 . . 10 . 12 . . . 7 .|12 . . 15 . 17 . 15 . 12 . 10 . . . .|10 . . 14 . 10 . . 17 . 14 . . . 10 .|12 . . 10 . 7 . . . . . . . . . .|'+
    '12 . . 15 . 12 . . 19 . 17 . . . 15 .|17 . . 20 . 17 . . 15 . 17 . . . 12 .|19 . . 17 . 15 . . 14 . 10 . . . 7 .|12 . 12 . . 7 . 10 12 . . . . . . .|'+
    '20 - - 19 - - 15 - 12 - - - 15 - 20 -|22 - - 19 - - 17 - 14 - - - 17 - 22 -|24 - - 22 - - 19 - 15 - - - 19 - 22 -|24 - - - - - 22 - 19 - - - . . . .|'+
    '20 - - 19 - - 15 - 12 - - - 15 - 20 -|22 - - 24 - - 22 - 17 - - - 14 - 17 -|17 - - 20 - - 24 - 20 - - - 17 - 20 -|19 - - 23 - - 19 - 17 - - - 14 - 11 -|'+
    '12 . . . . . 12 . . . . . . . . .|15 . . . . . 12 . . . . . . . . .|12 . . 15 . . 19 . . . . . . . . .|22 . . 19 . . 15 . . . . . . . . .|'+
    '17 . 20 . 24 . 20 . 17 . 20 . 24 . 20 .|17 . 20 . 24 . 27 . 24 . 20 . 17 . 15 .|14 . 17 . 19 . 23 . 19 . 17 . 14 . 11 .|14 . 17 . 19 . 23 . 26 . . . . . . .'}];
// finais: vinheta alegre (sobe e cai no acorde maior, depois volta da vitória em maior) ou lamento (lento, menor, sem bateria)
const MJ={bpm:150,lw:'p25',lv:.16,bs:'walk',bw:'p50',blp:900,bv:.3,stab:'x...x...x...x...',once:1,crash:1,
  dk:'x...x...x...x...',ds:'............xxxx',dh:'x.x.x.x.x.x.x.x.',p:'5M 7M 0M',
  L:'12 - 9 - 5 - 9 - 12 - 17 - - - 16 -|14 - 11 - 7 - 11 - 14 - 19 - - - 17 -|16 - - - - - - - - - - - - - - -'};
const MH={bpm:132,lw:'p25',lv:.12,bs:'walk',bw:'p50',blp:900,bv:.26,arp:1,
  dk:'x.......x.......',ds:'....x.......x...',dh:'x.x.x.x.x.x.x.x.',p:'0M 7M 9m 5M',
  L:'0 - 4 - 7 - 4 - 12 - - - 11 - 7 -|7 - 11 - 14 - 11 - 7 - - - 2 - 4 -|9 - 12 - 16 - 12 - 9 - - - 7 - 4 -|5 - 9 - 12 - 9 - 7 - - - . . . .'};
const MSD={bpm:84,lw:'p50',llp:1600,lv:.12,bs:'walk',bw:'tri',bv:.4,pad:1,p:'0m 5m 7M 0m',
  L:'7 - - - 8 - 7 - 5 - - - 3 - - -|5 - - - 3 - 2 - 0 - - - 2 - 3 -|2 - - - -1 - - - 2 - - - 5 - - -|0 - - - - - - - - - - - . . . .'};
function cTrk(S,k,b){const T=Object.assign({},S);T.k=k;T.b=b;T.P=S.p.split(' ').map(c=>{const m=/^(-?\d+)(.+)$/.exec(c);return[+m[1],CHD[m[2]]]});
  T.F=S.L.split('|').flatMap(bar=>{const t=bar.trim().split(/\s+/).map(x=>x==='.'||x==='-'?x:+x);if(t.length!==16)console.warn('compasso',S.n,bar);return t});
  if(S.H)T.HF=S.H.split('|').flatMap(bar=>bar.trim().split(/\s+/).map(x=>x==='.'||x==='-'?x:+x));return T}
//<M7
// ---- circuito 7: noite de cidade grande. Três propostas originais (disco com cordas, synth de avenida, funk de metais)
function mClap(t,v){for(const q of[0,.011,.023])mNoise(t+q,v*(q?.7:1),1300,q>.02?.055:.012,.4)}
const nAt=(T,j,b)=>{const n=T.F[j%T.F.length];if(typeof n!=='number')return null;const i=j&15;let h=1;while(h<(b||16)-i&&T.F[j+h]==='-')h++;return[n,h]};
const vo=(q,lo)=>{while(q<lo)q+=12;while(q>=lo+12)q-=12;return q};
function dBase(T,s){const N=T.F.length,j=s%N,bar=j>>4,i=j&15,[cr,ct]=T.P[bar%T.P.length];return{j,bar,i,cr,ct,tp:MU.tp,k:T.k+MU.tp,b:T.b+MU.tp,sec:bar>>3,last:bar%8===7,m:nAt(T,j)}}
function dDrum(T,q,t,sp,o){const{i,bar,last}=q;if(!(o.brk&&i>=8&&last)){if(i%4===0)mKick(t,.6);if(i===4||i===12)mClap(t,.2);if(i%4===2)mNoise(t,.12,7500,.05,.3);else mNoise(t,i%4===0?.03:.045,9000,.013)}
  else{if(i===8||i===10||i>=12)mSnare(t,.12+.02*i);if(i===8)mKick(t,.6)}if(i===0&&bar%8===0)mNoise(t,.16,4200,.45,2.2);if(MU.press&&i%2===1)mNoise(t,.05,9500,.012)}
// 1) disco: baixo em oitavas, cordas, guitarra de contratempo e metais
function stDisco(T,s,t,sp){const q=dBase(T,s),{i,cr,ct,k,b,sec,bar,last}=q;dDrum(T,q,t,sp,{brk:1});
  const bp=[0,null,12,0,null,0,12,null,0,null,12,0,null,ct[2],12,10][i];if(bp!==null)mNote(b+cr+(i===15&&ct.length>3?ct[3]:bp),t,sp*.9,'p50',.32,{lp:1000,sus:.6});
  if('..x..x.x..x..x.x'[i]==='x')for(const c of ct.slice(1))mNote(vo(k-12+cr+c,58),t,.05,'p12',.055,{lp:3600,sus:.3,dec:.02});
  if(i===0)for(const c of ct.slice(0,3))oNote(vo(k+cr+c,62),t,sp*15,.032,{lp:1900,at:.12,dt:9,send:1});
  if(sec!==2&&bar%2===1&&(i===10||i===13))for(const c of ct.slice(0,3))oNote(vo(k+cr+c,64),t,sp*(i===13?2:1),.06,{lp:3400,at:.012,dt:5});
  if(last&&i>=8){const r=ct[(i-8)%3]+12*((i-8)/3|0);oNote(vo(k+cr,60)+r,t,sp*.9,.05,{lp:3200,at:.01,dt:8})}
  if(q.m){const[n,h]=q.m,d=h*sp*.92;oNote(k+n,t,d,.115,{lp:sec===2?2600:3300,at:.018,dt:8,vib:1,send:1});if(sec===1)oNote(k+n+12,t,d,.055,{lp:4200,at:.03,dt:10,send:1});if(sec===2)oBell(k+n+12,t,.05)}}
// 2) avenida: arpejo de sintetizador, baixo pulsante, bateria com eco e melodia larga
function stAven(T,s,t,sp){const q=dBase(T,s),{i,cr,ct,k,b,sec,bar,last}=q;
  if(i%4===0)mKick(t,.6);if(i===4||i===12){mSnare(t,.3);mNoise(t,.13,1500,.12,.6)}mNoise(t,i%4===2?.09:.035,8200,i%4===2?.035:.012);if(last&&i>=10)mTom(t,[196,196,147,147,110,98][i-10],.34,.28);if(i===0&&bar%8===0)mNoise(t,.16,4200,.5,2.4);
  mNote(b+cr+(i%8===7?12:i%4===3?ct[2]:0),t,sp*.7,'saw',.2,{lp:i%4===0?700:1050,sus:.6});
  const ar=[0,1,2,3,2,1,2,3][i%8],oc=ct.concat(ct[0]+12);mNote(vo(k+cr,60)+oc[ar%oc.length]+(sec===1&&i>=8?12:0),t,sp*.8,'p25',.05,{lp:2600+900*Math.sin(s/22),sus:.4,dec:.05,send:1});
  if(i===0)for(const c of ct.slice(0,3))oNote(vo(k+cr+c,57),t,sp*15.4,.036,{lp:1300,at:.2,dt:11,send:1});
  if(q.m){const[n,h]=q.m,d=h*sp*.95;mNote(k+n,t,d,'acc',.15,{vib:1,send:1});if(sec===1)mNote(k+n-12,t,d,'p50',.06,{lp:2000,send:1});if(sec===2)oBell(k+n+12,t,.045)}}
// 3) funk de teatro: suingue, baixo estalado, metais em bloco, piano elétrico e sax
function stFunk(T,s,t0,sp){const q=dBase(T,s),{i,cr,ct,k,b,sec,bar,last}=q,t=t0+(i&1?sp*.24:0);
  if('x..x..x...x..x..'[i]==='x')mKick(t,i?.5:.62);if(i===4||i===12){mSnare(t,.24);mClap(t,.13)}else if(i===7||i===9||i===15)mSnare(t,.06);mNoise(t,i%4===2?.1:i&1?.035:.055,8200,i%4===2?.04:.014);if(i===0&&bar%8===0)mNoise(t,.15,4200,.45,2.2);
  const g=[0,null,null,0,null,10,12,null,null,0,null,ct[2],null,ct[2],10,11][i];if(g!==null){mNote(b+cr+g,t,sp*(g===12?.45:.85),'p50',g===12?.27:.34,{lp:g===12?2200:950,sus:.55});if(g===12)mNoise(t,.05,2500,.01)}
  if(i===2||i===5||i===10||i===13)for(const c of ct.slice(1)){const m=vo(k+cr+c,60);mNote(m,t,sp*1.3,'sine',.075,{sus:.5,send:1});mNote(m+12,t,.05,'tri',.022,{sus:.2,dec:.03})}
  if(bar%4===3&&(i===0||i===3||i===6||i===10)||sec===1&&bar%2===0&&(i===10||i===12))for(const c of ct.slice(0,3))oNote(vo(k+cr+c,65),t,sp*(i===10?2.4:.9),.075,{lp:3600,at:.01,dt:5});
  if(q.m){const[n,h]=q.m,d=h*sp*.9;if(sec===1)oNote(k+n,t,d,.12,{lp:3500,at:.014,dt:6,vib:1,send:1});else mNote(k+n,t,d,'p25',.16,{lp:2300,vib:1,send:1})}}
MTRS.push( {n:'NOITE',bpm:124,k:69,b:33,step:stDisco,p:'0m7 5d7 0m7 5d7 -4M7 -2M 3M7 7d7 5m7 -2M 3M7 -4M7 5m7 7d7 0m7 0m7 0m7 5d7 0m7 5d7 -4M7 -2M 7d7 7d7',
  L:'0 . 0 . 3 - 5 . 7 - - - . . 5 7|9 - 7 . 5 - 3 . 5 - - - . . . .|0 . 0 . 3 - 5 . 10 - - - 9 - 7 -|5 - - - - - 3 5 . 3 0 - . . . .|8 - - 7 - - 8 - 12 - - - 10 - 8 -|10 - - 9 - - 10 - 14 - - - 12 - 10 -|15 - - 14 - - 12 - 10 - 7 - 10 - 12 -|11 - - - 14 - - - 17 - - - 14 - 11 -|'+
   '17 - - - 15 - 12 - 15 - - - 12 - 8 -|14 - - - 12 - 10 - 14 - - - 17 - 14 -|15 - - - - - 14 - 12 - 10 - 7 - 10 -|12 - - - - - - - . . 8 - 10 - 12 -|17 - - 17 - - 15 - 17 - 20 - 17 - 15 -|14 - - 14 - - 11 - 14 - 17 - 20 - 19 -|19 - - - - - 15 - 12 - - - 15 - 12 -|12 - - - - - - - . . . . . . . .|'+
   '12 . 12 . 10 . 12 . . . 15 . 12 . 10 .|9 . 9 . 7 . 9 . . . 12 . 9 . 5 .|12 . 12 . 10 . 12 . . . 15 . 17 . 19 .|17 - - - 15 - 12 - 9 - - - . . . .|12 . 12 . 8 . 12 . . . 15 . 12 . 8 .|14 . 14 . 10 . 14 . . . 17 . 14 . 10 .|11 - - 14 - - 17 - 19 - - - 17 - 14 -|11 - - - - - - - . . . . . . . .'});
// Trilha do circuito 8 (GP Lajeado): pop eletrônico em dó maior, 128 bpm, composição original.
// Parte A (8 compassos): o refrão no timbre de "pluck"; parte B (8): refrão uma oitava acima com acordes cheios.
const GP8M={n:'GP LAJEADO',bpm:128,
  ch:[[48,52,55],[43,47,50],[45,48,52],[41,45,48]],bs:[36,31,33,29],
  A:[[[0,76,2],[2,76,2],[4,79,3],[7,76,3],[10,74,2],[12,72,4]],
     [[0,74,2],[2,74,2],[4,79,3],[7,74,3],[10,71,2],[12,74,4]],
     [[0,72,2],[2,72,2],[4,76,3],[7,81,3],[10,79,2],[12,76,4]],
     [[0,77,2],[2,76,2],[4,74,2],[6,72,2],[8,74,3],[12,79,4]]],
  A8:[[0,81,2],[2,79,2],[4,76,2],[6,74,2],[8,72,2],[10,74,2],[12,76,2],[14,79,2]],
  B:[[[0,79,2],[2,84,2],[4,88,3],[7,86,3],[10,84,2],[12,79,4]],
     [[0,79,2],[2,83,2],[4,86,3],[7,83,3],[10,81,2],[12,79,4]],
     [[0,81,2],[2,84,2],[4,88,3],[7,86,3],[10,84,2],[12,81,4]],
     [[0,84,2],[2,81,2],[4,77,2],[6,81,2],[8,84,4],[12,86,2],[14,88,2]]],
  B8:[[0,86,2],[2,86,2],[4,83,2],[6,86,2],[8,91,8]]};
function stGP(T,s,t,sp){const j=s%256,bar=j>>4,i=j&15,sec=bar>>3,b8=bar%8,c=b8===7?(i<8?3:1):bar%4,tp=MU.tp,ch=GP8M.ch[c],bs=GP8M.bs[c]+tp,hot=sec===1||MU.press;
  // bateria: bumbo nos quatro tempos, palma no 2 e no 4, chimbal no contratempo; rufo no fim de cada parte
  const rufo=b8===7&&(sec===0||i>=8);
  if(rufo){if(i<8?i%2===0:true)mSnare(t,.1+i*.012)}else{if(i%4===0)mKick(t,hot?.3:.24);if(i===4||i===12)mClap(t,hot?.2:.14)}
  if(i%4===2)mNoise(t,hot?.07:.05,7000,.05);else if(hot&&!rufo)mNoise(t,.025,8500,.016);
  if(b8===0&&i===0&&bar)mNoise(t,.12,3000,.5,2);
  // baixo: no contratempo na parte A, pulsando em oitavas na parte B
  if(!rufo){if(hot){if(i%4===2)mNote(bs+12,t,sp*1.6,'saw',.075,{lp:1100,sus:.6});else if(i%4===3)mNote(bs,t,sp*.9,'saw',.065,{lp:900,sus:.5})}else if(i%4===2)mNote(bs,t,sp*1.7,'saw',.07,{lp:800,sus:.6})}
  // acordes: arpejo leve na A, golpes sincopados e cheios na B
  if(hot){if([0,3,6,10,12].includes(i)&&!rufo)for(const m of ch)mNote(m+12+tp,t,sp*(i===12?3:1.6),'acc',.04,{sus:.5,dec:.07,send:1})}
  else if(i%2===0)mNote(ch[(i>>1)%3]+24+tp,t,sp*.9,'p12',.035,{sus:.2,dec:.04,send:1});
  // refrão
  const L=sec?(b8===7?GP8M.B8:GP8M.B[bar%4]):(b8===7?GP8M.A8:GP8M.A[bar%4]);
  for(const [st,m,h] of L)if(st===i){mNote(m+tp,t,sp*h*.92,sec?'p50':'p25',sec?.1:.11,{sus:.55,dec:.08,send:1,vib:1});if(sec)mNote(m-12+tp,t,sp*h*.92,'saw',.03,{lp:2400,sus:.5})}}

MTRS.push({n:'GP LAJEADO',bpm:128,k:60,b:36,step:stGP,p:'0M 7M 9m 5M',L:'4 . 4 . 7 - - 4 - - 2 . 0 - - -|2 . 2 . 7 - - 2 - - -1 . 2 - - -|0 . 0 . 4 - - 9 - - 7 . 4 - - -|5 . 4 . 2 . 0 . 2 - - . 7 - - -'});

// Trilha do circuito 9 (Hora do Rush): eletrônico em lá menor, 138 bpm, composição original. Agitada e um pouco tensa:
// baixo pulsando em semicolcheias, acorde de mi maior no fim de cada volta da harmonia e duas "buzinadas" por parte.
// Parte A (8 compassos): o tema curto e picado; parte B (8): tema cantado uma oitava acima, com o tema picado baixinho por baixo.
const RUSH9M={ch:[[45,48,52],[45,48,52],[41,45,48],[43,47,50],[45,48,52],[48,52,55],[41,45,48],[40,44,47]],bs:[33,33,29,31,33,36,29,28],
  A:[[[0,69,2],[3,72,2],[6,76,2],[8,74,2],[10,72,2],[12,71,2],[14,72,2]],
     [[0,69,2],[3,72,2],[6,76,2],[8,79,3],[11,76,2],[14,74,2]],
     [[0,77,2],[3,76,2],[6,72,2],[8,69,3],[12,72,2],[14,74,2]],
     [[0,74,2],[3,71,2],[6,74,2],[8,79,3],[12,77,2]],
     [[0,69,2],[3,72,2],[6,76,2],[8,74,2],[10,72,2],[12,71,2],[14,72,2]],
     [[0,72,2],[3,76,2],[6,79,2],[8,84,3],[11,79,2],[14,76,2]],
     [[0,81,2],[2,79,2],[4,77,2],[6,76,2],[8,77,3],[12,76,2],[14,74,2]],
     [[0,76,3],[4,80,3],[8,83,4]]],
  B:[[[0,81,6],[6,84,2],[8,83,4],[12,81,4]],
     [[0,76,6],[8,79,4],[12,81,4]],
     [[0,84,6],[6,81,2],[8,77,8]],
     [[0,83,6],[6,79,2],[8,74,4]],
     [[0,81,6],[6,84,2],[8,88,4],[12,86,4]],
     [[0,84,6],[8,88,4],[12,91,4]],
     [[0,89,4],[4,88,4],[8,86,4],[12,84,4]],
     [[0,83,8],[8,80,4]]]};
function stRush(T,s,t,sp){const j=s%256,bar=j>>4,i=j&15,sec=bar>>3,b8=bar%8,tp=MU.tp,ch=RUSH9M.ch[b8],bs=RUSH9M.bs[b8]+tp,hot=sec===1||MU.press,vira=b8===7&&i>=8;
  // bateria: bumbo nos quatro tempos, caixa no 2 e no 4, chimbal em semicolcheias com acento no contratempo; virada de tambores no fim da parte
  if(vira){mTom(t,[196,196,165,165,147,147,110,110][i-8],.16,.16);if(i>=12)mSnare(t,.08+(i-12)*.03)}
  else{if(i%4===0)mKick(t,hot?.3:.26);if(i===4||i===12)mSnare(t,hot?.17:.13)}
  mNoise(t,i%4===2?(hot?.075:.055):.022,i%4===2?7000:9000,i%4===2?.045:.014);
  if(b8===0&&i===0&&bar)mNoise(t,.11,2500,.5,2);
  // baixo: pulso contínuo, com a oitava nos contratempos; é ele que dá a pressa
  if(!vira){const o=[0,0,12,0,0,12,0,12,0,0,12,0,0,12,7,12][i];mNote(bs+o,t,sp*.85,'saw',o?.05:.07,{lp:hot?1100:800,sus:.5})}
  // acordes: golpes curtos fora do tempo; na parte B, uma cama longa por compasso
  if([3,6,11,14].includes(i)&&!vira)for(const m of ch)mNote(m+12+tp,t,sp*1.1,'acc',hot?.036:.028,{sus:.4,dec:.05,send:1});
  if(sec&&i===0)for(const m of ch)oNote(m+12+tp,t,sp*15,.028,{lp:1700,at:.15,dt:9,send:1});
  // buzinadas: duas notas juntas, curtas, no fim do quarto e do oitavo compasso
  if((b8===3||b8===7)&&(i===14||i===15)){const [a,b]=b8===3?[67,71]:[68,71];mNote(a+tp,t,sp*.8,'square',.045,{lp:2200,sus:.9});mNote(b+tp,t,sp*.8,'square',.045,{lp:2200,sus:.9})}
  // tema
  for(const [st,m,h] of RUSH9M.A[b8])if(st===i)mNote(m+tp,t,sp*h*.8,sec?'p12':'p25',sec?.04:.1,{sus:.4,dec:.06,send:1});
  if(sec)for(const [st,m,h] of RUSH9M.B[b8])if(st===i){mNote(m+tp,t,sp*h*.94,'p50',.095,{sus:.6,dec:.08,send:1,vib:1});mNote(m-12+tp,t,sp*h*.94,'saw',.028,{lp:2400,sus:.5})}}
MTRS.push({n:'HORA DO RUSH',bpm:138,k:57,b:33,step:stRush,p:'0m 0m 8M 10M',L:'12 - . 15 - . 19 - 17 - 15 - 14 - 15 -|12 - . 15 - . 19 - 22 - - 19 - . 17 -|20 - . 19 - . 15 - 12 - - . 15 - 17 -|17 - . 14 - . 17 - 22 - - . 20 - . .'});

// Trilha do circuito 11 (Minuano): milonga eletrônica em ré menor, 126 bpm, composição original. A batida 3+3+2 do violão gaúcho
// vai no baixo; a trilha engrossa com o temporal (TMPO, de tempestade.js): dedilhado no frio, bumbo e metais quando fecha o tempo.
const MINU={n:'MINUANO',bpm:126,
  ch:[[50,53,57],[46,50,53],[48,52,55],[45,49,52]],bs:[38,34,36,33],
  A:[[[0,69,3],[3,74,3],[6,77,2],[8,76,3],[11,74,1],[12,69,4]],
     [[0,70,3],[3,74,3],[6,77,2],[8,79,3],[11,77,1],[12,74,4]],
     [[0,72,3],[3,76,3],[6,79,2],[8,77,3],[11,76,1],[12,72,4]],
     [[0,73,3],[3,76,3],[6,81,2],[8,79,2],[10,77,2],[12,76,4]]],
  B:[[[0,86,4],[4,84,2],[6,81,4],[10,77,2],[12,81,4]],
     [[0,82,4],[4,81,2],[6,77,4],[10,74,2],[12,77,4]],
     [[0,79,3],[3,84,3],[6,88,4],[10,86,2],[12,84,4]],
     [[0,85,3],[3,81,3],[6,85,2],[8,88,8]]]};
function stMinu(T,s,t,sp){const j=s%256,bar=j>>4,i=j&15,sec=bar>>3,b4=bar%4,tp=MU.tp,ch=MINU.ch[b4],bs=MINU.bs[b4]+tp,W=typeof TMPO!=='undefined'&&TMPO&&CIR&&CIR.temp&&state!=='title'?TMPO.esc:.6,hot=sec===1||MU.press,forte=W>.55||MU.press;
  // dedilhado de milonga: baixo no 1, no 4 e no 7 (3+3+2), cordas no meio
  if(i===0||i===3||i===6||i===8||i===11||i===14)mNote(i===6||i===14?bs+7:bs,t,sp*(i===6||i===14?1.7:2.6),'saw',forte?.075:.06,{lp:forte?1100:750,sus:.5});
  if(i%2===0||i%8===3)mNote(ch[(i*5+bar)%3]+12+(i%4===2?12:0)+tp,t,sp*.95,'p12',.036,{sus:.18,dec:.05,send:1});
  // percussão: só um pulso no começo; com o tempo fechado, tambores graves e caixa
  if(i===0||forte&&(i===6||i===8))mKick(t,forte?.32:.2);if(W>.3&&(i===4||i===12))mClap(t,hot?.17:.12);
  if(forte&&b4===3&&i>=10)mSnare(t,.08+(i-10)*.025);if(i%4===2)mNoise(t,.045,7000,.04);else if(W>.3&&i%2===1)mNoise(t,.018,9000,.014);
  if(i===0&&bar%8===0&&bar)mNoise(t,.13,2600,.6,2);
  if(hot||forte)if(i===0||i===6||i===12&&sec)for(const m of ch)mNote(m+tp,t,sp*(i===0?5:3),'saw',.024,{lp:1500,sus:.6,send:1});
  for(const [st,m,h] of (sec?MINU.B:MINU.A)[b4])if(st===i){mNote(m+tp,t,sp*h*.93,sec?'p50':'p25',sec?.095:.1,{sus:.55,dec:.08,send:1,vib:1});if(sec&&forte)mNote(m-12+tp,t,sp*h*.93,'saw',.028,{lp:2200,sus:.5})}}
MTRS.push({n:'MINUANO',bpm:126,k:62,b:38,step:stMinu,p:'0m 8M 10M 7M',L:'7 - - 12 - - 15 - 14 - - 12 7 - - -|8 - - 12 - - 15 - 17 - - 15 12 - - -|10 - - 14 - - 17 - 15 - - 14 10 - - -|11 - - 14 - - 19 - 17 - 15 - 14 - - -'});

// Trilha do circuito 12 (Verão na Beira Rio): ska ensolarado em ré maior, 138 bpm, composição original.
// Forma de 32 compassos: A (marimba) · B (refrão) · A com a voz dobrada · B cheio. Guitarrinha sempre no contratempo.
const VE12={n:'VERÃO NA BEIRA RIO',bpm:138,
  cA:[[50,54,57],[47,50,54],[52,55,59],[49,52,57]],bA:[38,35,40,33],
  cB:[[50,55,59],[49,52,57],[49,54,57],[47,50,54],[50,55,59],[49,52,57],[50,54,57],[50,54,57]],bB:[31,33,30,35,31,33,38,38],
  A:[[[0,78,2],[3,78,1],[4,81,2],[6,78,2],[8,76,2],[10,74,4]],
     [[0,74,2],[3,74,1],[4,78,2],[6,74,2],[8,71,6]],
     [[0,76,2],[3,76,1],[4,79,2],[6,76,2],[8,74,2],[10,71,4]],
     [[0,73,2],[2,74,2],[4,76,2],[6,78,2],[8,76,6]],
     [[0,78,2],[3,78,1],[4,81,2],[6,78,2],[8,76,2],[10,74,4]],
     [[0,74,2],[3,74,1],[4,78,2],[6,74,2],[8,71,6]],
     [[0,79,2],[2,78,2],[4,76,2],[6,74,2],[8,76,2],[10,78,2],[12,79,3]],
     [[0,81,6],[8,81,2],[10,83,2],[12,85,3]]],
  B:[[[0,86,3],[3,83,3],[6,79,2],[8,83,2],[10,86,4]],
     [[0,85,3],[3,81,3],[6,76,2],[8,81,2],[10,85,4]],
     [[0,81,2],[2,85,2],[4,88,4],[8,85,2],[10,81,2],[12,78,3]],
     [[0,83,3],[3,86,3],[6,83,2],[8,81,2],[10,78,4]],
     [[0,86,3],[3,83,3],[6,79,2],[8,83,2],[10,86,4]],
     [[0,85,3],[3,88,3],[6,85,2],[8,81,2],[10,83,2],[12,85,3]],
     [[0,86,4],[4,90,2],[6,86,2],[8,81,4],[12,78,3]],
     [[0,86,2],[3,86,2],[6,86,6]]]};
function stVerao(T,s,t,sp){const j=s%512,bar=j>>4,i=j&15,sec=bar>>3,b8=bar%8,B=sec&1,hot=sec===3||MU.press,tp=MU.tp,ch=B?VE12.cB[b8]:VE12.cA[b8%4],bs=(B?VE12.bB[b8]:VE12.bA[b8%4])+12+tp,vira=b8===7&&i>=8;
  // bateria: bumbo no 1 e no 3, caixa no 2 e no 4, chimbal no contratempo, chocalho nas semicolcheias do refrão
  if(vira){mTom(t,[210,210,170,170,130,130,105,105][i-8],.2,.14);if(i%2===0)mSnare(t,.09)}
  else{if(i===0||i===8||hot&&i===14)mKick(t,hot?.3:.25);if(i===4||i===12){mSnare(t,hot?.17:.13);if(B)mClap(t,.08)}}
  if(i%4===2)mNoise(t,.06,7200,.05);else if(B)mNoise(t,i%2?.022:.03,9000,.018);
  if(b8===0&&i===0&&bar)mNoise(t,.11,3200,.55,2);
  // baixo andante em colcheias: fundamental, quinta e oitava
  if(i%2===0){const k=[0,0,7,7,12,12,7,7][i>>1];mNote(bs+(ch[2]-ch[0]===6&&k===7?6:k)-(k===12&&!hot?5:0),t,sp*1.7,'saw',.075,{lp:850,sus:.55})}
  // guitarrinha do ska no contratempo; órgão segurando o acorde no refrão
  if(i%4===2&&!vira)for(const m of ch)mNote(m+12+tp,t,sp*1.1,'p25',.04,{sus:.3,dec:.05,send:1});
  if(B&&i===0)for(const m of ch)mNote(m+tp,t,sp*15,'tri',.03,{sus:.8,dec:.2,send:1});
  // melodia: marimba na parte A, voz aberta no refrão; na volta as duas juntas
  for(const [st,m,h] of (B?VE12.B:VE12.A)[b8])if(st===i){
    if(!B||hot)mMar(m+tp,t,.2);
    if(B||sec===2)mNote(m+tp,t,sp*h*.92,B?'p50':'p25',B?.095:.075,{sus:.55,dec:.08,send:1,vib:1});
    if(hot)mNote(m-12+tp,t,sp*h*.92,'saw',.028,{lp:2400,sus:.5})}}

MTRS.push({n:'VERÃO NA BEIRA RIO',bpm:138,k:62,b:38,step:stVerao,p:'0M 9m 2m 7M',L:'4 . 4 . 7 - 4 - 2 - 0 - - - . .|0 . 0 . 4 - 0 - -3 - - - - - . .|2 . 2 . 5 - 2 - 0 - -3 - - - . .|-1 - 0 - 2 - 4 - 2 - - - - - . .'});

// Trilha do circuito 10 (Festa no Parque): festa de bandinha com batida de pista, sol maior, 132 bpm, composição original.
// Parte A (8 compassos): tema no "pluck" com baixo de bandinha (tônica e quinta) e acordeão no contratempo;
// parte B (8): tema uma oitava acima, dobrado em terças pelo acordeão, com palmas.
const FP10M={bpm:132,
  cA:[[55,59,62],[48,52,55],[50,54,57],[55,59,62]],bA:[31,36,38,31],
  cB:[[52,55,59],[48,52,55],[55,59,62],[50,54,57]],bB:[28,36,31,38],
  A:[[[0,74,2],[2,74,1],[3,79,3],[6,83,2],[8,81,2],[10,79,2],[12,83,4]],
     [[0,84,2],[2,84,1],[3,81,3],[6,79,2],[8,76,2],[10,79,2],[12,76,4]],
     [[0,74,2],[2,78,2],[4,81,2],[6,78,2],[8,81,2],[10,86,2],[12,84,2],[14,81,2]],
     [[0,83,3],[3,79,3],[6,74,2],[8,79,8]]],
  A8:[[0,74,2],[2,76,2],[4,78,2],[6,79,2],[8,81,2],[10,83,2],[12,84,2],[14,86,2]],
  B:[[[0,88,2],[2,86,2],[4,83,4],[8,79,2],[10,83,2],[12,86,4]],
     [[0,84,2],[2,88,2],[4,91,4],[8,88,2],[10,84,2],[12,88,4]],
     [[0,86,2],[2,83,2],[4,79,4],[8,83,2],[10,86,2],[12,91,4]],
     [[0,90,2],[2,86,2],[4,81,2],[6,86,2],[8,90,4],[12,93,4]]],
  B8:[[0,91,2],[2,90,2],[4,88,2],[6,86,2],[8,91,8]]};
function stFesta(T,s,t,sp){const j=s%256,bar=j>>4,i=j&15,sec=bar>>3,b8=bar%8,c=bar%4,tp=MU.tp,hot=sec===1||MU.press;
  const ch=(sec?FP10M.cB:FP10M.cA)[c],bs=(sec?FP10M.bB:FP10M.bA)[c]+tp,rufo=b8===7&&i>=8;
  // bateria: bumbo nos quatro tempos, caixa leve ou palma no 2 e no 4, chimbal correndo; rufo no fim de cada parte
  if(rufo){mSnare(t,.09+(i-8)*.016)}else{if(i%4===0)mKick(t,hot?.3:.25);if(i===4||i===12){if(hot)mClap(t,.2);else mSnare(t,.09)}}
  if(i%2===0)mNoise(t,i%4===2?.06:.03,7600,.04);else if(hot)mNoise(t,.02,9000,.014);
  if(b8===0&&i===0&&bar)mNoise(t,.12,3200,.5,2);
  // baixo de bandinha: tônica no 1 e no 3, quinta no 2 e no 4; na parte B anda em colcheias
  if(!rufo){if(i%8===0)mNote(bs+12,t,sp*1.8,'saw',.085,{lp:900,sus:.6});else if(i%8===4)mNote(bs+19,t,sp*1.8,'saw',.075,{lp:900,sus:.6});else if(hot&&i%4===2)mNote(bs+12,t,sp*.9,'saw',.05,{lp:1000,sus:.4})}
  // acordeão no contratempo (o "pá" da bandinha); golpe cheio no começo do compasso da parte B
  if(i%4===2&&!rufo)for(const m of ch)mNote(m+12+tp,t,sp*1.1,'acc',hot?.042:.034,{sus:.4,dec:.05,send:1});
  if(hot&&i===0)for(const m of ch)mNote(m+tp,t,sp*3,'acc',.03,{sus:.5,dec:.08,send:1});
  // tema; na parte B o acordeão dobra uma terça abaixo
  const L=sec?(b8===7?FP10M.B8:FP10M.B[c]):(b8===7?FP10M.A8:FP10M.A[c]);
  for(const [st,m,h] of L)if(st===i){mNote(m+tp,t,sp*h*.9,sec?'p50':'p25',sec?.095:.11,{sus:.55,dec:.08,send:1,vib:1});
    if(sec){const k=(m-55)%12,t3=[0,2,4,7,9,11].includes(k<0?k+12:k)&&![7,11,2].includes((m-55+120)%12)?4:3;mNote(m-t3+tp,t,sp*h*.9,'acc',.05,{sus:.5,dec:.07,send:1})}}}

MTRS.push({n:'FESTA NO PARQUE',bpm:132,k:67,b:31,step:stFesta,p:'0M 5M 7M 0M',L:FP10M.A.map(b=>{const o=new Array(16).fill('.');for(const [st,m,h] of b){o[st]=String(m-79);for(let q=1;q<h&&st+q<16;q++)o[st+q]='-'}return o.join(' ')}).join('|')});

// Trilha do circuito 13 (GP da BR-386): hino de dia de corrida em mi menor, 150 bpm, composição original.
// Forma de 32 compassos: A (metais sobre galope) · B (refrão aberto) · A com a voz dobrada · B cheio, com tímpanos nas viradas.
const GP13={cA:[[52,55,59],[48,52,55],[55,59,62],[50,54,57],[52,55,59],[48,52,55],[45,48,52],[47,51,54]],bA:[40,36,43,38,40,36,33,35],
  cB:[[48,52,55],[50,54,57],[52,55,59],[55,59,62],[48,52,55],[50,54,57],[47,51,54],[52,55,59]],bB:[36,38,40,43,36,38,35,40],
  A:[[[0,76,3],[3,79,1],[4,83,4],[8,81,2],[10,79,2],[12,83,4]],
     [[0,84,3],[3,83,1],[4,79,4],[8,76,2],[10,79,2],[12,84,4]],
     [[0,86,3],[3,83,1],[4,79,4],[8,83,2],[10,86,2],[12,91,4]],
     [[0,90,4],[4,86,4],[8,81,2],[10,86,2],[12,90,2],[14,88,2]],
     [[0,88,6],[6,86,2],[8,83,4],[12,79,4]],
     [[0,84,6],[6,83,2],[8,79,4],[12,76,4]],
     [[0,81,2],[2,84,2],[4,88,4],[8,86,2],[10,84,2],[12,81,4]],
     [[0,83,4],[4,87,4],[8,90,3],[11,90,1],[12,95,4]]],
  B:[[[0,91,6],[6,88,2],[8,84,4],[12,88,4]],
     [[0,90,6],[6,86,2],[8,81,4],[12,86,4]],
     [[0,88,3],[3,86,3],[6,83,2],[8,88,3],[11,86,3],[14,83,2]],
     [[0,86,8],[8,83,2],[10,86,2],[12,91,4]],
     [[0,91,6],[6,88,2],[8,84,4],[12,88,4]],
     [[0,93,6],[6,90,2],[8,86,4],[12,90,4]],
     [[0,95,4],[4,93,2],[6,90,2],[8,87,4],[12,90,4]],
     [[0,88,12]]]};
function stGP386(T,s,t,sp){const j=s%512,bar=j>>4,i=j&15,sec=bar>>3,b8=bar%8,B=sec&1,hot=sec===3||MU.press,tp=MU.tp,ch=B?GP13.cB[b8]:GP13.cA[b8],bs=(B?GP13.bB[b8]:GP13.bA[b8])+tp,vira=b8===7&&i>=8;
  // bateria: galope na parte A, bumbo reto no refrão; tímpanos e rufo na virada
  if(vira){mTom(t,[98,98,123,123,147,147,196,196][i-8],.15,.2);mSnare(t,.05+(i-8)*.012)}
  else{if(B?i%4===0:i===0||i===6||i===8||hot&&i===14)mKick(t,hot?.27:.23);if(i===4||i===12){mSnare(t,hot?.18:.14);if(B)mClap(t,.07)}}
  mNoise(t,i%4===2?.05:i%2?.016:.028,8600,i%4===2?.045:.018);
  if(b8===0&&i===0){mNoise(t,.12,3000,.6,2);mTom(t,82,.13,.4)}
  // baixo: galope (colcheia e duas semicolcheias) na A, colcheias com oitava no refrão
  if(B?i%2===0:i%4!==1)mNote(bs+(B&&i%4===2?12:0),t,sp*(B?1.6:.9),'saw',.08,{lp:780,sus:.5});
  // cordas: acorde cheio a cada compasso; no refrão sobe uma oitava
  if(i===0)for(const m of ch)mNote(m+(B?12:0)+tp,t,sp*15.5,'tri',B?.036:.028,{sus:.85,dec:.2,send:1});
  if(hot&&i%2===0&&!vira)mNote(ch[(i>>1)%3]+24+tp,t,sp*.9,'p25',.022,{sus:.3,dec:.05,send:1});
  // metais: a melodia em serra filtrada; na volta e no refrão a voz aguda dobra por cima
  for(const [st,m,h] of (B?GP13.B:GP13.A)[b8])if(st===i){
    mNote(m-12+tp,t,sp*h*.94,'saw',B?.052:.048,{lp:B?3000:2500,sus:.7,dec:.1,send:1});
    mNote(m-5-12+tp,t,sp*h*.94,'saw',.026,{lp:2000,sus:.6});
    if(B||sec===2)mNote(m-(m>86?12:0)+tp,t,sp*h*.92,'p50',hot?.045:.036,{sus:.55,dec:.08,send:1,vib:1})}}

MTRS.push({n:'GP DA BR-386',bpm:150,k:64,b:40,step:stGP386,p:'0m 8M 3M 10M',L:'0 - - 3 7 - - - 5 - 3 - 7 - - -|8 - - 7 3 - - - 0 - 3 - 8 - - -|10 - - 7 3 - - - 7 - 10 - 15 - - -|14 - - - 10 - - - 5 - 10 - 14 - 12 -'});

// Trilha do circuito 14 (Lomba do Montanha): vanera de gaita em sol maior, 146 bpm, composição original.
// Forma de 32 compassos: A (gaita sozinha) · B (refrão) · A com a oitava · B cheio. Baixo de vanera (1, "e" do 2, 3, "e" do 4)
// e acordes da gaita no contratempo.
const LM14={n:'LOMBA DO MONTANHA',bpm:146,
  cA:[[55,59,62],[52,55,59],[55,60,64],[54,57,62]],bA:[43,40,36,38],
  cB:[[55,60,64],[55,59,62],[54,57,62],[55,59,62],[55,60,64],[55,59,62],[54,57,60],[55,59,62]],bB:[36,43,38,43,36,43,38,43],
  A:[[[0,74,2],[2,79,2],[4,83,2],[6,81,2],[8,79,2],[10,74,4]],
     [[0,76,2],[2,79,2],[4,83,2],[6,81,2],[8,79,6]],
     [[0,76,2],[2,79,2],[4,84,2],[6,83,2],[8,81,2],[10,79,4]],
     [[0,81,3],[3,78,3],[6,74,2],[8,78,2],[10,81,4]],
     [[0,74,2],[2,79,2],[4,83,2],[6,81,2],[8,79,2],[10,74,4]],
     [[0,76,2],[2,79,2],[4,83,2],[6,81,2],[8,79,6]],
     [[0,84,2],[2,83,2],[4,81,2],[6,79,2],[8,76,2],[10,79,2],[12,81,3]],
     [[0,83,2],[2,81,2],[4,78,2],[6,81,2],[8,79,6]]],
  B:[[[0,88,3],[3,84,3],[6,79,2],[8,84,2],[10,88,4]],
     [[0,86,3],[3,83,3],[6,79,2],[8,83,2],[10,86,4]],
     [[0,81,2],[2,86,2],[4,90,4],[8,86,2],[10,81,2],[12,78,3]],
     [[0,83,3],[3,86,3],[6,83,2],[8,79,6]],
     [[0,88,3],[3,84,3],[6,79,2],[8,84,2],[10,88,4]],
     [[0,86,3],[3,83,3],[6,79,2],[8,83,2],[10,86,4]],
     [[0,86,2],[2,84,2],[4,86,2],[6,90,2],[8,93,4],[12,90,3]],
     [[0,91,2],[3,91,2],[6,91,6]]]};
function stLomba(T,s,t,sp){const j=s%512,bar=j>>4,i=j&15,sec=bar>>3,b8=bar%8,B=sec&1,hot=sec===3||MU.press,tp=MU.tp,ch=B?LM14.cB[b8]:LM14.cA[b8%4],bs=(B?LM14.bB[b8]:LM14.bA[b8%4])+tp,vira=b8===7&&i>=8;
  // bateria de baile: bumbo no 1 e no 3, caixa no 2 e no 4, prato nas colcheias, virada de tons no fim de cada parte
  if(vira){mTom(t,[220,220,180,180,140,140,110,110][i-8],.2,.14);if(i%2===0)mSnare(t,.09)}
  else{if(i===0||i===8||hot&&i===6)mKick(t,hot?.3:.26);if(i===4||i===12){mSnare(t,hot?.17:.13);if(B)mClap(t,.07)}}
  if(i%2===0)mNoise(t,i%4===2?.05:.028,8200,.03);else if(hot)mNoise(t,.016,9500,.015);
  if(b8===0&&i===0&&bar)mNoise(t,.1,3200,.5,2);
  // baixo de vanera: fundamental, quinta, fundamental, quinta abaixo
  if(i===0||i===6||i===8||i===14){const k=i===6?7:i===14?-5:0;mNote(bs+k,t,sp*(i===0||i===8?3.4:1.7),'saw',.085,{lp:800,sus:.6})}
  // gaita no contratempo (acorde curto) e fole aberto no refrão
  if((i===2||i===6||i===10||i===14)&&!vira)for(const m of ch)mNote(m+12+tp,t,sp*.9,'acc',.03,{sus:.3,dec:.05,send:1});
  if(B&&i===0)for(const m of ch)mNote(m+tp,t,sp*15,'tri',.028,{sus:.8,dec:.2,send:1});
  // melodia: gaita; na volta dobra a oitava, e no refrão cheio entra a voz de cima
  for(const [st,m,h] of (B?LM14.B:LM14.A)[b8])if(st===i){
    mNote(m+tp,t,sp*h*.9,'acc',B?.085:.075,{sus:.6,dec:.08,send:1,vib:1});
    if(sec>=2)mNote(m-12+tp,t,sp*h*.9,'acc',.035,{sus:.5});
    if(hot)mNote(m+tp,t,sp*h*.9,'p25',.03,{sus:.5,dec:.08,send:1})}}

MTRS.push({n:'LOMBA DO MONTANHA',bpm:146,k:67,b:43,step:stLomba,p:'0M 9m 5M 7M',L:'7 - 12 - 16 - 14 - 12 - 7 - - - . .|9 - 12 - 16 - 14 - 12 - - - - - . .|9 - 12 - 17 - 16 - 14 - 12 - - - . .|14 - - 11 - - 7 - 11 - 14 - - - . .'});

// Trilha do circuito 15 (Dois Caminhos): ska-pop em ré maior, 152 bpm, composição original.
// A ideia da pista está na música: duas vozes. No A uma pergunta (som de órgão) e a outra responde (gaita), uma em cada compasso;
// no B, o refrão, as duas andam juntas em terças, como os caminhos que se encontram. Contratempo de guitarra o tempo todo.
const DC15={
  cA:[[62,66,69],[62,66,69],[57,61,64],[57,61,64],[59,62,66],[59,62,66],[55,59,62],[57,61,64]],bA:[38,38,33,33,35,35,31,33],
  cB:[[55,59,62],[57,61,64],[62,66,69],[59,62,66],[55,59,62],[57,61,64],[62,66,69],[57,61,64]],bB:[31,33,38,35,31,33,38,33],
  A:[[[0,74,2],[2,74,1],[4,78,2],[6,81,3],[10,78,2],[12,74,3]],
     [[2,81,2],[4,83,2],[6,81,2],[8,78,3],[12,76,2],[14,78,2]],
     [[0,76,2],[2,76,1],[4,73,2],[6,76,3],[10,81,2],[12,76,3]],
     [[2,81,2],[4,79,2],[6,76,2],[8,73,3],[12,76,3]],
     [[0,74,2],[2,74,1],[4,78,2],[6,83,3],[10,78,2],[12,74,3]],
     [[2,83,2],[4,85,2],[6,86,2],[8,83,3],[12,81,2],[14,78,2]],
     [[0,79,2],[2,79,1],[4,83,2],[6,79,3],[10,74,2],[12,79,3]],
     [[0,81,2],[3,81,2],[6,81,2],[8,85,2],[10,83,2],[12,81,4]]],
  B:[[[0,83,3],[3,86,3],[6,83,2],[8,79,4],[12,81,2],[14,83,2]],
     [[0,85,3],[3,81,3],[6,76,2],[8,81,6]],
     [[0,86,3],[3,85,3],[6,81,2],[8,78,4],[12,81,2],[14,85,2]],
     [[0,86,3],[3,83,3],[6,78,2],[8,83,6]],
     [[0,83,3],[3,86,3],[6,88,2],[8,86,4],[12,83,2],[14,81,2]],
     [[0,85,3],[3,88,3],[6,85,2],[8,81,6]],
     [[0,90,3],[3,88,3],[6,86,2],[8,81,4],[12,83,2],[14,85,2]],
     [[0,85,2],[2,83,2],[4,81,2],[6,85,2],[8,88,6]]]};
// terça de baixo dentro de ré maior
const dc3=m=>{const E=[2,4,6,7,9,11,1],i=E.indexOf(m%12);return i<0?m-4:m-(((m%12)-E[(i+5)%7]+12)%12)};
function stDois(T,s,t,sp){const j=s%512,bar=j>>4,i=j&15,sec=bar>>3,b=bar%8,B=sec&1,hot=sec===3||MU.press,tp=MU.tp,ch=(B?DC15.cB:DC15.cA)[b],bs=(B?DC15.bB:DC15.bA)[b]+tp,vira=b===7&&i>=12;
  // bateria: bumbo no 1 e no 3 (reto no refrão), caixa no 2 e no 4, prato no contratempo
  if(vira){mSnare(t,.09+.025*(i-12));if(i===12)mTom(t,180,.2,.14)}
  else{if(i===0||i===8||B&&i%4===0||hot&&i===10)mKick(t,hot?.3:.26);if(i===4||i===12){mSnare(t,hot?.18:.14);if(B)mClap(t,.07)}}
  if(i%4===2)mNoise(t,.06,7800,.05);else if(i%2===0)mNoise(t,.026,9000,.025);
  if(b===0&&i===0&&bar)mNoise(t,.1,3200,.5,2);
  // baixo andante: fundamental, terça, quinta, sexta
  if(i%4===0){const k=[0,(ch[1]-ch[0]),(ch[2]-ch[0]),B?12:9][i>>2];mNote(bs+k,t,sp*3.2,'saw',.085,{lp:760,sus:.6})}
  // guitarra no contratempo
  if(i%4===2&&!vira)for(const m of ch)mNote(m+tp,t,sp*.8,'p25',.026,{sus:.2,dec:.05,send:1});
  if(B&&i===0)for(const m of ch)mNote(m+tp,t,sp*15,'tri',.026,{sus:.8,dec:.2,send:1});
  for(const [st,m,h] of (B?DC15.B:DC15.A)[b])if(st===i){
    if(B){mNote(m+tp,t,sp*h*.92,'acc',.075,{sus:.6,dec:.08,send:1,vib:1});mNote(dc3(m)+tp,t,sp*h*.92,'p25',.034,{sus:.55,dec:.08,send:1})}
    else if(b%2===0||b===7)mNote(m+tp,t,sp*h*.85,'p25',.055,{sus:.5,dec:.07,send:1});
    if(!B&&(b%2===1))mNote(m+tp,t,sp*h*.9,'acc',.075,{sus:.6,dec:.08,send:1,vib:1});
    if(hot)mNote(m-12+tp,t,sp*h*.9,'saw',.02,{lp:1800,sus:.5})}}
MTRS.push({n:'DOIS CAMINHOS',bpm:152,k:62,b:38,step:stDois,p:'0M 7M 9m 5M',L:'12 - - 16 - - 19 - 16 - - - 12 - 14 .|14 - - 11 - - 7 - 14 - - - - - . .|16 - - 12 - - 9 - 16 - - - 17 - 16 .|14 - 12 - 11 - 14 - 12 - - - - - . .'});

// Trilha do circuito 16 (Rio Taquari): reggae-pop de verão em sol maior, 134 bpm, composição original.
// O contratempo da guitarra é o balanço da pista flutuante; a melodia da parte A é de "marimba" (onda triangular curta,
// lembra madeira batendo) e a da parte B, o refrão, é da gaita, aberta, para o trecho em que se vê a cidade por cima do rio.
const RT16={
  cA:[[55,59,62],[55,59,62],[52,55,59],[52,55,59],[48,52,55],[48,52,55],[50,54,57],[50,54,57]],bA:[31,31,28,28,24,24,26,26],
  cB:[[48,52,55],[50,54,57],[55,59,62],[52,55,59],[48,52,55],[50,54,57],[55,59,62],[55,59,62]],bB:[24,26,31,28,24,26,31,31],
  A:[[[0,74,2],[2,71,2],[4,74,2],[6,79,4],[10,78,2],[12,74,4]],
     [[0,76,2],[2,74,2],[4,71,2],[6,74,6],[14,71,2]],
     [[0,71,2],[2,67,2],[4,71,2],[6,76,4],[10,74,2],[12,71,4]],
     [[0,74,2],[2,71,2],[4,67,2],[6,71,6]],
     [[0,72,2],[2,67,2],[4,72,2],[6,76,4],[10,74,2],[12,72,4]],
     [[0,79,2],[2,76,2],[4,72,2],[6,76,6],[14,74,2]],
     [[0,74,2],[2,78,2],[4,81,2],[6,78,4],[10,74,2],[12,78,4]],
     [[0,81,2],[2,78,2],[4,74,2],[6,78,2],[8,81,6]]],
  B:[[[0,79,4],[4,76,2],[6,79,4],[10,84,2],[12,83,4]],
     [[0,81,4],[4,78,2],[6,74,8]],
     [[0,83,4],[4,79,2],[6,83,4],[10,86,2],[12,83,4]],
     [[0,83,3],[3,79,3],[6,76,8]],
     [[0,84,4],[4,79,2],[6,84,4],[10,88,2],[12,86,4]],
     [[0,86,4],[4,81,2],[6,78,8]],
     [[0,86,3],[3,83,3],[6,79,2],[8,83,3],[11,86,3],[14,91,2]],
     [[0,91,2],[2,86,2],[4,83,2],[6,79,2],[8,79,6]]]};
function stRio(T,s,t,sp){const j=s%512,bar=j>>4,i=j&15,sec=bar>>3,b=bar%8,B=sec&1,hot=sec===3||MU.press,tp=MU.tp,ch=(B?RT16.cB:RT16.cA)[b],bs=(B?RT16.bB:RT16.bA)[b]+tp,vira=b===7&&i>=12;
  // bateria "one drop": bumbo e aro no 3; no refrão o bumbo vai nos quatro tempos
  if(vira){mSnare(t,.08+.025*(i-12));if(i===12)mTom(t,170,.2,.14)}
  else{if(i===8||B&&i%4===0||hot&&i===0)mKick(t,hot?.3:.26);if(i===8){mSnare(t,hot?.16:.12);if(B)mClap(t,.06)}}
  if(i%2===0)mNoise(t,i%4===2?.055:.024,8600,.03);if(i===15||i===7)mNoise(t,.03,6000,.02);
  if(b===0&&i===0&&bar)mNoise(t,.1,3200,.5,2);
  // baixo que caminha: fundamental, quinta, oitava, sexta
  if(i===0||i===6||i===8||i===14){const k=i===0?0:i===6?ch[2]-ch[0]:i===8?12:9;mNote(bs+k+12,t,sp*(i===0?5.4:2.6),'saw',.085,{lp:680,sus:.6})}
  // guitarra no contratempo
  if(i%4===2&&!vira)for(const m of ch)mNote(m+tp+12,t,sp*.75,'p25',.024,{sus:.2,dec:.05,send:1});
  if(B&&i===0)for(const m of ch)mNote(m+tp+12,t,sp*15,'tri',.022,{sus:.8,dec:.2,send:1});
  for(const [st,m,h] of (B?RT16.B:RT16.A)[b])if(st===i){
    if(B){mNote(m+tp,t,sp*h*.92,'acc',.078,{sus:.6,dec:.08,send:1,vib:1});if(hot)mNote(m-12+tp,t,sp*h*.9,'saw',.02,{lp:1800,sus:.5})}
    else{mNote(m+tp,t,sp*Math.min(h,2.2),'tri',.11,{sus:.12,dec:.12,send:1});mNote(m+12+tp,t,sp*.6,'p25',.022,{sus:.1,dec:.05});if(sec===2||hot)mNote(m+tp,t,sp*h*.9,'acc',.045,{sus:.6,dec:.08,send:1,vib:1})}}}
MTRS.push({n:'RIO TAQUARI',bpm:134,k:67,b:43,step:stRio,p:'0M 9m 5M 7M',L:'7 - 4 - 7 - 12 - - - 11 - 7 - - .|9 - 7 - 4 - 7 - - - - - . . 4 .|4 - 0 - 4 - 9 - - - 7 - 4 - - .|7 - 4 - 0 - 4 - - - - - . . . .'});

// Trilha do circuito 17 (Da Lua ao Sol): house de verão, 126 bpm, composição original. Ela amanhece junto com a corrida (LUK, scripts/luar.js):
// noite = lá menor, bumbo, baixo e um arpejo que brilha como lua na água; céu clareando = entra a melodia; sol = refrão em dó maior, tudo aberto.
const LS17={
  cN:[[57,60,64],[57,60,64],[53,57,60],[53,57,60],[50,53,57],[50,53,57],[52,56,59],[52,55,59]],bN:[33,33,29,29,26,26,28,28],
  cS:[[48,52,55],[55,59,62],[57,60,64],[53,57,60],[48,52,55],[55,59,62],[53,57,60],[55,59,62]],bS:[36,31,33,29,36,31,29,31],
  ar:[0,2,1,3,2,1,3,4,2,3,1,2,0,2,1,3],
  A:[[[0,76,6],[8,72,4],[12,74,4]],[[0,69,10]],[[0,72,6],[8,69,4],[12,71,4]],[[0,72,10]],
     [[0,74,6],[8,69,4],[12,72,4]],[[0,77,6],[8,76,4],[12,74,4]],[[0,71,6],[8,76,6]],[[0,74,4],[6,71,4],[12,67,4]]],
  B:[[[0,79,3],[3,76,3],[6,79,2],[8,84,4],[12,83,2],[14,84,2]],[[0,83,3],[3,79,3],[6,74,6]],[[0,81,3],[3,76,3],[6,81,2],[8,84,4],[12,86,4]],[[0,84,3],[3,81,3],[6,77,6]],
     [[0,79,3],[3,76,3],[6,79,2],[8,88,4],[12,86,2],[14,84,2]],[[0,86,3],[3,83,3],[6,79,6],[14,83,2]],[[0,84,4],[4,81,4],[8,84,4],[12,86,4]],[[0,86,8],[8,83,4],[12,86,4]]]};
let LS17f=0;
function stLuaSol(T,s,t,sp){const j=s%512,bar=j>>4,i=j&15,b=bar%8;if(i===0&&(b===0||b===4)){const k=typeof LUK==='undefined'?0:LUK;LS17f=k<.26?(bar<8&&k<.02?0:1):k<.6?2:3}
  const f=LS17f,D=f===3,hot=D&&(bar>>3)%2===1||MU.press,tp=MU.tp,ch=(D?LS17.cS:LS17.cN)[b],bs=(D?LS17.bS:LS17.bN)[b]+tp,vira=b===7&&i>=12;
  if(i%4===0)mKick(t,D?.32:.27);if(f>0&&i%8===4){mClap(t,D?.11:.07);if(D)mSnare(t,.08)}
  if(i%4===2)mNoise(t,D?.075:.05,8200,.045);if(f>0&&i%2===1)mNoise(t,.02,9500,.02);if(vira&&f>0)mSnare(t,.05+.03*(i-12));if(b===0&&i===0&&bar)mNoise(t,.1,3000,.6,2);
  // baixo no contratempo, com a oitava no fim do compasso
  if(i%4===2||i===15&&f>0)mNote(bs+(i===14||i===15?12:0)+12,t,sp*1.7,'saw',.1,{lp:f>1?900:560,sus:.6});
  // colchão: acorde longo, mais aberto conforme clareia
  if(i===0)for(const m of ch)mNote(m+tp,t,sp*15.5,'saw',.017+.004*f,{lp:500+f*520,sus:.9,dec:.3,send:1});
  if(D&&(i===3||i===6||i===11))for(const m of ch)mNote(m+12+tp,t,sp*1.1,'p25',.024,{sus:.3,dec:.05,send:1});
  // arpejo da lua na água
  if(f<3||hot){const n=LS17.ar[i],m=n===3?ch[0]+12:n===4?ch[1]+12:ch[n];mNote(m+12+tp,t,sp*.9,'tri',f<2?.075:.05,{sus:.15,dec:.1,send:1})}
  if(f>=2||T&&T.menu)for(const [st,m,h] of (D?LS17.B:LS17.A)[b])if(st===i){mNote(m+tp,t,sp*h*.92,'acc',D?.07:.05,{sus:.65,dec:.1,send:1,vib:1});if(hot)mNote(m-12+tp,t,sp*h*.9,'p25',.022,{sus:.5})}}
MTRS.push({n:'DA LUA AO SOL',bpm:126,k:60,b:36,step:stLuaSol,p:'0M 7M 9m 5M',L:'7 - - 4 - - 7 - 12 - - - 11 - 12 -|11 - - 7 - - 2 - - - - - - - . .|9 - - 4 - - 9 - 12 - - - 14 - - -|12 - - 9 - - 5 - - - - - - - . .'});

// Trilha do circuito 18 (Noite na Mata): suspense em ré menor, 108 bpm, composição original.
// Forma de 32 compassos: A (só o coração do bumbo, um pedal grave e notas soltas) · B (entra o ostinato de semitom) ·
// A com o sino · B cheio. Tudo gira em torno do trítono ré/lá bemol e do semitom ré/mi bemol, que não deixam o ouvido descansar.
const NM18={bA:[38,38,37,38],bB:[38,41,37,36,38,41,44,37],
  // notas soltas da parte A: [passo, nota, duração]
  A:[[[0,74,6],[10,75,4]],[[4,69,8]],[[0,74,4],[6,80,8]],[[8,73,6]],[[0,77,6],[10,75,4]],[[4,68,8]],[[0,74,4],[6,81,2],[8,80,6]],[]],
  B:[[[0,86,2],[2,87,2],[4,86,4],[12,81,3]],[[0,89,6],[8,88,6]],[[0,85,2],[2,86,2],[4,85,4],[12,80,3]],[[0,84,10]],
     [[0,86,2],[2,87,2],[4,86,4],[12,89,3]],[[0,92,6],[8,89,6]],[[0,92,2],[3,91,2],[6,89,2],[9,87,2],[12,86,3]],[[0,85,12]]]};
function stMata(T,s,t,sp){const j=s%512,bar=j>>4,i=j&15,sec=bar>>3,b8=bar%8,B=sec&1,hot=sec===3||MU.press,tp=MU.tp,bs=(B?NM18.bB[b8]:NM18.bA[b8%4])+tp;
  // coração: duas batidas juntas e silêncio; aperta quando a corrida aperta
  if(i===0||i===3||hot&&(i===8||i===11))mKick(t,i===0||i===8?.3:.2);
  if(B&&(i===4||i===12))mSnare(t,hot?.11:.07);
  if(hot&&i%2===0)mNoise(t,.02,9000,.02);
  // vento nas árvores a cada quatro compassos e um estalo seco fora de hora
  if(b8%4===0&&i===0)mNoise(t,.07,900,sp*40,2);
  if((bar*7+3)%11===0&&i===10)mTom(t,95,.3,.16);
  // pedal grave que quase não sai do lugar
  if(i===0)mNote(bs-12,t,sp*15,'saw',.075,{lp:260,sus:.9});
  if(B&&(i===0||i===6||i===8||i===14))mNote(bs,t,sp*1.6,'saw',.06,{lp:600,sus:.5});
  // ostinato de semitom (ré, mi bemol, ré, lá bemol) na parte B
  if(B&&i%2===0){const m=[62,63,62,68,62,63,62,56][i>>1];mNote(m+tp,t,sp*1.5,'tri',hot?.055:.04,{sus:.4,dec:.06,send:1})}
  // cordas paradas: trítono sustentado, com vibrato
  if(i===0&&(B||b8%2===0)){mNote(62+tp,t,sp*15,'tri',.022,{sus:.9,dec:.2,send:1,vib:1});mNote(68+tp,t,sp*15,'tri',.018,{sus:.9,dec:.2,send:1,vib:1});if(hot)mNote(75+tp,t,sp*15,'tri',.014,{sus:.9,send:1,vib:1})}
  // melodia: notas soltas; na volta um sino dobra em cima
  for(const [st,m,h] of (B?NM18.B:NM18.A)[b8])if(st===i){
    mNote(m+tp,t,sp*h,'p25',B?.05:.045,{sus:.5,dec:.12,send:1,vib:1});
    if(sec>=2)mNote(m+12+tp,t,sp*h*.6,'tri',.03,{sus:.2,dec:.3,send:1})}}

MTRS.push({n:'NOITE NA MATA',bpm:108,k:62,b:38,step:stMata,p:'0m 0m 1M 0m',L:'12 - - - - - 13 - - - - - . . . .|7 - - - - - - - . . . . . . . .|12 - - - 18 - - - - - - - . . . .|11 - - - - - - - . . . . . . . .'});

// Trilha do circuito 20 (Cidade em Obras): funk-rock em lá menor dórico, 138 bpm, composição original.
// O canteiro é a bateria: marreta no vergalhão (tinido agudo), britadeira no fim das frases e cadência de trabalho no baixo.
// O A é o serviço (riff curto e repetido, gaita respondendo); o B é a hora do almoço, aberto e em maior.
const CO20={
  cA:[[57,60,64],[57,60,64],[62,66,69],[62,66,69],[57,60,64],[57,60,64],[55,59,62],[52,56,59]],bA:[33,33,38,38,33,33,31,28],
  cB:[[60,64,67],[55,59,62],[57,60,64],[62,66,69],[60,64,67],[55,59,62],[53,57,60],[52,56,59]],bB:[36,31,33,38,36,31,29,28],
  A:[[[0,69,1],[2,69,1],[3,72,2],[6,74,1],[7,72,1],[10,69,2]],
     [[4,76,2],[6,74,2],[8,72,2],[10,74,2],[12,69,3]],
     [[0,74,1],[2,74,1],[3,78,2],[6,81,1],[7,78,1],[10,74,2]],
     [[4,81,2],[6,78,2],[8,76,2],[10,78,2],[12,74,3]],
     [[0,69,1],[2,69,1],[3,72,2],[6,74,1],[7,76,1],[10,79,2]],
     [[4,81,2],[6,79,2],[8,76,2],[10,74,2],[12,76,3]],
     [[0,74,2],[3,71,2],[6,74,2],[8,79,3],[12,78,2],[14,76,1]],
     [[0,76,2],[3,80,2],[6,83,4],[12,80,1],[13,83,1],[14,88,2]]],
  B:[[[0,79,3],[3,76,3],[6,79,2],[8,84,5],[14,83,2]],
     [[0,83,3],[3,79,3],[6,74,2],[8,79,6]],
     [[0,81,3],[3,84,3],[6,81,2],[8,76,5],[14,79,2]],
     [[0,81,3],[3,78,3],[6,74,2],[8,81,6]],
     [[0,79,3],[3,84,3],[6,88,2],[8,84,5],[14,86,2]],
     [[0,86,3],[3,83,3],[6,79,2],[8,83,6]],
     [[0,81,3],[3,84,3],[6,88,2],[8,89,4],[12,88,2],[14,84,2]],
     [[0,83,3],[3,80,3],[6,83,2],[8,88,7]]]};
function stObra(T,s,t,sp){const j=s%512,bar=j>>4,i=j&15,sec=bar>>3,b=bar%8,B=sec&1,hot=sec===3||MU.press,tp=MU.tp,ch=(B?CO20.cB:CO20.cA)[b],bs=(B?CO20.bB:CO20.bA)[b]+tp,vira=b===7&&i>=12;
  // marreta no ferro: dois tinidos desafinados e um estalo
  const ferro=(v,f)=>{mNote(f,t,.09,'p25',v,{sus:.05,dec:.07,send:1});mNote(f+6.4,t,.06,'tri',v*1.3,{sus:.05,dec:.05,send:1});mNoise(t,v*.8,5200,.025)};
  if(vira){for(const q of[0,.5])mNoise(t+sp*q,.075+.02*(i-12),1100,.03,.4);if(i===12)mTom(t,150,.2,.16)}
  else{if(i===0||i===7||i===10||B&&i===8||hot&&i===3)mKick(t,hot?.31:.27);if(i===4||i===12){mSnare(t,hot?.19:.15);if(hot||B)mClap(t,.06)}}
  if(!vira){if(i===6||i===14&&b%2===1)ferro(.034,91);if(!B&&i===2&&b%4===2)ferro(.026,86)}
  mNoise(t,i%4===2?.044:i%2?.012:.024,8600,i%4===2?.05:.018);
  if(b===0&&i===0&&bar)mNoise(t,.1,3200,.5,2);
  // baixo de cadência: nota, oitava, sétima
  {const L={0:0,3:0,6:12,7:10,10:0,12:7,14:12};if(L[i]!==undefined)mNote(bs+(B&&i===7?12:L[i]),t,sp*(i===0?2.4:1.3),'saw',.09,{lp:hot?980:780,sus:.55,dec:.07})}
  // guitarra picotada
  if([2,5,8,11,13].includes(i)&&!vira&&!B)for(const m of ch)mNote(m+tp,t,sp*.6,'p25',.024,{sus:.2,dec:.04});
  if(B&&i%4===2)for(const m of ch)mNote(m+tp,t,sp*1.1,'p25',.026,{sus:.35,dec:.06,send:1});
  if(B&&i===0)for(const m of ch)mNote(m+tp,t,sp*15,'tri',.026,{sus:.8,dec:.2,send:1});
  for(const [st,m,h] of (B?CO20.B:CO20.A)[b])if(st===i){
    if(B){mNote(m+tp,t,sp*h*.92,'acc',.076,{sus:.6,dec:.08,send:1,vib:1});if(sec===3)mNote(m-12+tp,t,sp*h*.9,'p25',.03,{sus:.5,dec:.08})}
    else if(b%2===0||b===7)mNote(m+tp,t,sp*h*.9,'saw',.05,{lp:2300,sus:.55,dec:.06,send:1});
    else mNote(m+tp,t,sp*h*.92,'acc',.074,{sus:.6,dec:.08,send:1,vib:1});
    if(hot&&!B)mNote(m+12+tp,t,sp*h*.6,'p25',.02,{sus:.3,dec:.05})}}
MTRS.push({n:'CIDADE EM OBRAS',bpm:138,k:57,b:33,step:stObra,p:'0m 5M 0m 7M',L:'12 - 12 15 - - 17 15 - - 12 - . . . .|17 - 17 21 - - 24 21 - - 17 - . . . .|12 - 12 15 - - 17 19 - - 22 - . . 19 .|14 - - 17 - - 19 - 23 - - - - - . .'});

// Trilha do circuito 19 (Primavera Florida): vaneira alegre em sol maior, 126 bpm, composição original.
// Forma de 32 compassos: A (flauta) · B (refrão com gaita) · A com a flauta dobrada · B cheio. O baixo marca o balanço 3+3+2 da vaneira.
const PV19={cA:[[55,59,62],[57,60,64],[54,57,62],[55,59,62]],bA:[31,33,38,31],
  cB:[[55,60,64],[55,59,62],[54,57,62],[55,59,64],[55,60,64],[55,59,62],[54,57,62],[55,59,62]],bB:[36,31,38,28,36,31,38,31],
  A:[[[0,79,2],[2,83,2],[4,86,3],[8,83,2],[10,86,2],[12,88,3]],
     [[0,84,3],[3,83,3],[6,81,4],[12,76,2],[14,78,2]],
     [[0,81,2],[2,78,2],[4,81,3],[8,84,2],[10,83,2],[12,81,3]],
     [[0,83,3],[3,81,3],[6,79,6]],
     [[0,79,2],[2,83,2],[4,86,3],[8,88,2],[10,86,2],[12,91,3]],
     [[0,88,3],[3,86,3],[6,84,4],[12,81,2],[14,83,2]],
     [[0,84,2],[2,81,2],[4,78,3],[8,81,2],[10,84,2],[12,86,3]],
     [[0,83,3],[3,86,3],[6,79,6]]],
  B:[[[0,88,3],[3,91,3],[6,88,4],[10,84,2],[12,88,3]],
     [[0,86,3],[3,83,3],[6,79,4],[10,83,2],[12,86,3]],
     [[0,84,3],[3,81,3],[6,78,4],[10,81,2],[12,84,3]],
     [[0,83,6],[8,79,2],[10,83,2],[12,88,3]],
     [[0,91,3],[3,88,3],[6,84,4],[10,88,2],[12,91,3]],
     [[0,90,2],[2,91,2],[4,86,4],[8,83,2],[10,86,2],[12,83,3]],
     [[0,81,2],[2,83,2],[4,84,2],[6,86,2],[8,84,2],[10,81,2],[12,78,3]],
     [[0,79,3],[3,83,3],[6,91,8]]]};
function stPrimavera(T,s,t,sp){const j=s%512,bar=j>>4,i=j&15,sec=bar>>3,b8=bar%8,B=sec&1,hot=sec===3||MU.press,tp=MU.tp,ch=B?PV19.cB[b8]:PV19.cA[b8%4],bs=(B?PV19.bB[b8]:PV19.bA[b8%4])+12+tp,vira=b8===7&&i>=10;
  // percussão leve: bumbo no 3+3+2, triângulo nas colcheias, palmas no refrão
  if(vira){mTom(t,[190,190,160,160,130,130][i-10],.18,.12)}
  else{if(i===0||i===6||i===8||hot&&i===14)mKick(t,i===0||i===8?.26:.17);if(i===4||i===12){mSnare(t,hot?.14:.09);if(B)mClap(t,.07)}}
  if(i%2===0)mNoise(t,i%4===2?.045:.022,9500,i%4===2?.07:.02);else if(hot)mNoise(t,.018,9000,.015);
  if(b8===0&&i===0&&bar)mNoise(t,.08,4200,.5,2);
  // baixo da vaneira
  if(i===0||i===8)mNote(bs,t,sp*4.6,'saw',.078,{lp:760,sus:.5});if(i===6||i===14)mNote(bs+7,t,sp*1.7,'saw',.062,{lp:760,sus:.5});
  // gaita: acordes curtos no contratempo; no refrão também o acorde aberto
  if(i===4||i===7||i===12||i===15)for(const m of ch)mNote(m+12+tp,t,sp*1.2,'p25',.028,{sus:.45,dec:.05,send:1});
  if(B&&i===0)for(const m of ch)mNote(m+tp,t,sp*15,'tri',.03,{sus:.8,dec:.2,send:1});
  // passarinhos: dois pios agudos de vez em quando na parte A
  if(!B&&b8%4===3&&(i===10||i===11||i===13))mNote(103+(i===11?2:0)+tp,t,sp*.6,'tri',.016,{sus:.2,dec:.04,send:1});
  // melodia: flauta na parte A, gaita no refrão; no fim as duas
  for(const [st,m,h] of (B?PV19.B:PV19.A)[b8])if(st===i){
    mNote(m+tp,t,sp*h*.92,B?'p25':'tri',B?.075:.115,{sus:.6,dec:.08,send:1,vib:1});
    if(sec===2)mNote(m-5+tp-((ch.map(x=>x%12)).includes((m-5)%12)?0:ch.map(x=>x%12).includes((m-4)%12)?-1:-2),t,sp*h*.8,'tri',.045,{sus:.5,send:1});
    if(hot)mMar(m+tp,t,.13)}}

MTRS.push({n:'PRIMAVERA FLORIDA',bpm:126,k:62,b:38,step:stPrimavera,p:'0M 2m 7M 0M',L:'0 - 4 - 7 - - . 4 - 7 - 9 - - .|5 - - 4 - - 2 - - - . . -3 - -1 -|2 - -1 - 2 - - . 5 - 4 - 2 - - .|4 - - 2 - - 0 - - - - - . . . .'});

// Trilha do circuito 21 (Parque do Engenho): chamamé leve em ré maior, 118 bpm, composição original.
// Forma de 32 compassos: A (flauta sobre marimba, gotas de água) · B (gaita e violão) · A dobrada · B cheio. A marimba gira sem parar, como a roda.
const PG21={cA:[[50,54,57],[47,50,54],[43,47,50],[45,49,52]],bA:[38,35,31,33],
  cB:[[43,47,50],[50,54,57],[45,49,52],[47,50,54],[43,47,50],[50,54,57],[45,49,55],[50,54,57]],bB:[31,38,33,35,31,38,33,38],
  A:[[[0,78,3],[3,81,3],[6,86,6],[12,85,2],[14,83,2]],
     [[0,81,4],[4,78,2],[6,74,6],[12,76,2],[14,78,2]],
     [[0,79,3],[3,83,3],[6,86,4],[10,83,2],[12,79,4]],
     [[0,76,3],[3,79,3],[6,81,8]],
     [[0,78,3],[3,81,3],[6,88,4],[10,86,2],[12,85,2],[14,86,2]],
     [[0,83,4],[4,81,2],[6,78,6],[12,81,2],[14,83,2]],
     [[0,86,3],[3,83,3],[6,79,4],[10,78,2],[12,76,4]],
     [[0,73,3],[3,76,3],[6,81,4],[10,79,2],[12,76,4]]],
  B:[[[0,83,4],[4,86,2],[6,91,6],[12,90,2],[14,88,2]],
     [[0,86,4],[4,81,2],[6,78,6],[12,81,4]],
     [[0,85,3],[3,88,3],[6,93,4],[10,91,2],[12,88,4]],
     [[0,90,3],[3,86,3],[6,83,8]],
     [[0,83,2],[2,86,2],[4,91,2],[6,95,4],[10,93,2],[12,91,4]],
     [[0,90,4],[4,86,2],[6,81,6],[12,78,2],[14,81,2]],
     [[0,79,3],[3,76,3],[6,85,4],[10,88,2],[12,85,4]],
     [[0,86,10]]]};
function stEngenho(T,s,t,sp){const j=s%512,bar=j>>4,i=j&15,sec=bar>>3,b8=bar%8,B=sec&1,hot=sec===3||MU.press,tp=MU.tp,ch=B?PG21.cB[b8]:PG21.cA[b8%4],bs=(B?PG21.bB[b8]:PG21.bA[b8%4])+tp,vira=b8===7&&i>=12;
  // percussão de madeira e chocalho: bumbo no 3+3+2, sem prato pesado
  if(vira)mTom(t,[200,180,160,140][i-12],.16,.1);
  else{if(i===0||i===6||i===12&&(B||hot))mKick(t,i===0?.24:.15);if(i===4||i===12)mSnare(t,hot?.11:.06);if(hot&&(i===4||i===12))mClap(t,.05)}
  mNoise(t,i%2?.014:.03,8200,i%4===2?.06:.025);if(b8===0&&i===0&&bar)mNoise(t,.06,3600,.6,2);
  // baixo 3+3+2
  if(i===0)mNote(bs+12,t,sp*5,'tri',.15,{sus:.5});if(i===6||i===10)mNote(bs+(i===6?19:12),t,sp*3,'tri',.11,{sus:.5});
  // marimba em roda: sobe e desce o acorde
  const ord=[0,1,2,3,2,1][(i+bar*16)%6],nt=ord===3?ch[0]+12:ch[ord];if(i%2===0||hot)mMar(nt+12+tp,t,B?.07:.1);
  // violão no contratempo do refrão
  if(B&&(i===3||i===8||i===11||i===14))for(const m of ch)mNote(m+12+tp,t,sp*1.4,'p25',.022,{sus:.4,dec:.06,send:1});
  // gotas do moinho na parte A
  if(!B&&b8%2===1&&(i===9||i===12||i===15))mNote(98+[0,4,-3][(i/3)%3|0]+tp,t,sp*.5,'tri',.022,{sus:.1,dec:.05,send:1});
  for(const [st,m,h] of (B?PG21.B:PG21.A)[b8])if(st===i){
    mNote(m+tp,t,sp*h*.94,B?'p25':'tri',B?.06:.12,{sus:.65,dec:.08,send:1,vib:1});
    if(sec===2||hot)mNote(m-12+tp,t,sp*h*.85,'tri',.055,{sus:.55,send:1})}}

MTRS.push({n:'PARQUE DO ENGENHO',bpm:118,k:62,b:38,step:stEngenho,p:'0M 9m 5M 7M',L:'4 - - 7 - - 12 - - - - - 11 - 9 -|7 - - - 4 - 0 - - - - - 2 - 4 -|5 - - 9 - - 12 - - - 9 - 5 - - -|2 - - 5 - - 7 - - - - - . . . .'});

// Trilha do circuito 22 (Parque dos Dick): xote de passeio em sol maior, 124 bpm, composição original.
// Forma de 32 compassos: A (assobio sobre violão, campainha de bicicleta) · B (gaita, a volta pelas ruas do centro) · A dobrada · B cheio.
const PG22={cA:[[43,47,50],[40,43,47],[48,52,55],[50,54,57]],bA:[31,28,36,38],
  cB:[[48,52,55],[43,47,50],[50,54,57],[40,43,47],[48,52,55],[43,47,50],[50,54,57],[43,47,50]],bB:[36,31,38,28,36,31,38,31],
  A:[[[0,79,2],[2,83,2],[4,86,4],[8,83,2],[10,86,2],[12,88,4]],
     [[0,86,3],[3,83,3],[6,79,6],[12,76,2],[14,79,2]],
     [[0,84,2],[2,88,2],[4,91,4],[8,88,2],[10,84,2],[12,88,4]],
     [[0,86,3],[3,81,3],[6,78,6],[12,81,2],[14,78,2]],
     [[0,79,2],[2,83,2],[4,86,4],[8,91,2],[10,90,2],[12,88,4]],
     [[0,88,3],[3,86,3],[6,83,6],[12,79,4]],
     [[0,84,3],[3,83,3],[6,81,4],[10,79,2],[12,76,4]],
     [[0,78,3],[3,81,3],[6,86,8]]],
  B:[[[0,88,4],[4,84,2],[6,79,6],[12,84,2],[14,88,2]],
     [[0,86,4],[4,83,2],[6,79,6],[12,83,4]],
     [[0,90,3],[3,86,3],[6,81,4],[10,86,2],[12,90,4]],
     [[0,91,3],[3,88,3],[6,83,8]],
     [[0,84,2],[2,88,2],[4,91,2],[6,96,4],[10,93,2],[12,91,4]],
     [[0,91,4],[4,86,2],[6,83,6],[12,79,2],[14,83,2]],
     [[0,81,3],[3,86,3],[6,90,4],[10,93,2],[12,90,4]],
     [[0,91,10]]]};
function stDick(T,s,t,sp){const j=s%512,bar=j>>4,i=j&15,sec=bar>>3,b8=bar%8,B=sec&1,hot=sec===3||MU.press,tp=MU.tp,ch=B?PG22.cB[b8]:PG22.cA[b8%4],bs=(B?PG22.bB[b8]:PG22.bA[b8%4])+tp,vira=b8===7&&i>=12;
  // zabumba e triângulo de xote: bumbo no 1 e no "e" do 2, aro no contratempo
  if(vira)mTom(t,[220,200,170,150][i-12],.15,.1);
  else{if(i===0||i===7||i===8&&hot)mKick(t,i===0?.24:.16);if(i===4||i===12)mSnare(t,hot?.1:.055);if(hot&&i===12)mClap(t,.05)}
  mNoise(t,[.03,.012,.02,.012][i%4],9500,i%4===0?.05:.02);
  // baixo saltitante: tônica, quinta, tônica, passagem
  if(i===0||i===8)mNote(bs+12,t,sp*3,'tri',.15,{sus:.5});if(i===6||i===14)mNote(bs+(i===6?19:17),t,sp*2,'tri',.1,{sus:.45});
  // violão batido no contratempo
  if(i===2||i===6||i===10||i===14||hot&&i===11)for(const m of ch)mNote(m+12+tp,t,sp*1.2,'p25',.02,{sus:.35,dec:.05,send:1});
  // marimba pontilhando o acorde na parte B
  if(B&&i%4===0)mMar(ch[(i>>2)%3]+24+tp,t,.06);
  // campainha de bicicleta: dois toques no começo de cada frase da parte A
  if(!B&&b8%4===3&&(i===12||i===14))mNote(103+tp,t,sp*.45,'tri',.02,{sus:.1,dec:.04,send:1});
  for(const [st,m,h] of (B?PG22.B:PG22.A)[b8])if(st===i){
    mNote(m+tp,t,sp*h*.92,B?'p25':'tri',B?.058:.12,{sus:.62,dec:.08,send:1,vib:1});
    if(sec===2||hot)mNote(m-12+tp,t,sp*h*.85,'tri',.05,{sus:.55,send:1})}}

MTRS.push({n:'PARQUE DOS DICK',bpm:124,k:67,b:43,step:stDick,p:'0M 9m 5M 7M',L:'0 - 4 - 7 - - - 4 - 7 - 9 - - -|7 - - 4 - - 0 - - - - - 9 - 0 -|5 - 9 - 12 - - - 9 - 5 - 9 - - -|7 - - 2 - - 11 - - - - - 2 - 11 -'});

// Trilha do circuito 23 (Lajeado do Alto): tema de voo em lá maior, 128 bpm, composição original.
// Forma de 32 compassos: A (melodia longa sobre arpejo que sobe) · B (refrão mais alto) · A dobrada · B cheio. Sopro de vento a cada 8 compassos.
const PG23={cA:[[57,61,64],[54,57,61],[50,54,57],[52,56,59]],bA:[33,30,26,28],
  cB:[[50,54,57],[52,56,59],[49,52,56],[54,57,61],[50,54,57],[52,56,59],[57,61,64],[57,61,64]],bB:[26,28,25,30,26,28,33,33],
  A:[[[0,76,2],[2,81,2],[4,85,4],[8,88,6],[14,85,2]],
     [[0,85,4],[4,81,2],[6,78,6],[12,81,2],[14,85,2]],
     [[0,86,4],[4,81,2],[6,78,4],[10,81,2],[12,86,4]],
     [[0,83,4],[4,80,4],[8,76,8]],
     [[0,76,2],[2,81,2],[4,85,4],[8,88,4],[12,90,2],[14,88,2]],
     [[0,93,6],[6,90,2],[8,88,4],[12,85,4]],
     [[0,86,3],[3,88,3],[6,90,4],[10,86,2],[12,81,4]],
     [[0,83,3],[3,85,3],[6,88,10]]],
  B:[[[0,90,4],[4,86,2],[6,81,4],[10,86,2],[12,90,4]],
     [[0,92,4],[4,88,2],[6,83,4],[10,88,2],[12,92,4]],
     [[0,88,3],[3,85,3],[6,80,4],[10,85,2],[12,88,4]],
     [[0,90,6],[6,85,2],[8,81,8]],
     [[0,86,2],[2,90,2],[4,93,4],[8,90,2],[10,86,2],[12,81,4]],
     [[0,88,2],[2,92,2],[4,95,4],[8,92,2],[10,88,2],[12,83,4]],
     [[0,93,4],[4,88,2],[6,85,4],[10,88,2],[12,93,4]],
     [[0,93,12]]]};
function stAlto(T,s,t,sp){const j=s%512,bar=j>>4,i=j&15,sec=bar>>3,b8=bar%8,B=sec&1,hot=sec===3||MU.press,tp=MU.tp,ch=B?PG23.cB[b8]:PG23.cA[b8%4],bs=(B?PG23.bB[b8]:PG23.bA[b8%4])+tp,vira=b8===7&&i>=12;
  // bateria leve: bumbo nos quatro tempos só no refrão, caixa no 2 e no 4, prato no contratempo
  if(vira)mTom(t,[150,180,215,260][i-12],.15,.1);
  else{if(i===0||i===8||(B||hot)&&(i===4||i===12)||i===10&&!B)mKick(t,i===0?.24:.16);if(i===4||i===12)mSnare(t,hot?.11:.07);if(hot&&i===12)mClap(t,.05)}
  mNoise(t,i%4===2?.034:.012,9000,i%4===2?.07:.02);
  // vento: sopro longo na virada de cada parte
  if(b8===0&&i===0)mNoise(t,.05,2400,1.1,3);if(b8===7&&i===8)mNoise(t,.03,5200,.7,2);
  // baixo: tônica e oitava, andando
  if(i===0||i===8)mNote(bs+12,t,sp*3.4,'tri',.15,{sus:.5});if(i===6||i===14)mNote(bs+24,t,sp*1.6,'tri',.09,{sus:.4});if(hot&&i===11)mNote(bs+19,t,sp*1.2,'tri',.08,{sus:.4});
  // arpejo que sobe duas oitavas, como quem ganha altura
  {const o=[0,1,2,3,4,5,4,3][(i+(bar&1)*2)%8],nt=ch[o%3]+12*(o/3|0);if(i%2===0||B||hot)mNote(nt+12+tp,t,sp*.9,'p25',B?.03:.024,{sus:.3,dec:.05,send:1})}
  // cama de acorde no começo do compasso
  if(i===0)for(const m of ch)mNote(m+tp,t,sp*15,'saw',.012,{sus:.8,dec:.3,send:1});
  // sininho no alto, de dois em dois compassos
  if(!B&&b8%2===1&&(i===6||i===9||i===12))mNote(ch[[2,1,0][(i/3|0)%3]]+36+tp,t,sp*.6,'sine',.03,{sus:.1,dec:.06,send:1});
  for(const [st,m,h] of (B?PG23.B:PG23.A)[b8])if(st===i){
    mNote(m+tp,t,sp*h*.95,B?'saw':'tri',B?.05:.12,{sus:.7,dec:.08,send:1,vib:1});
    if(sec===2||hot)mNote(m-12+tp,t,sp*h*.85,'tri',.05,{sus:.55,send:1})}}

MTRS.push({n:'LAJEADO DO ALTO',bpm:128,k:69,b:45,step:stAlto,p:'0M 9m 5M 7M',L:'-5 - 0 - 4 - - - 7 - - - - - 4 -|4 - - - 0 - -3 - - - - - 0 - 4 -|5 - - - 0 - -3 - - - 0 - 5 - - -|2 - - - -1 - - - -5 - - - - - - -'});

//M7>
const MTRK=MTRS.map(S=>cTrk(S,S.k,S.b)),MTEND={};
function endTrk(ci,h){const key=ci+(h?'h':'s');if(MTEND[key])return MTEND[key];const T=MTRK[ci]||MTRK[0],k=60+(T.k-60+12)%12,b=36+(T.b-36+12)%12;
  const r=h?cTrk(MJ,k,b):cTrk(MSD,k,b);if(h)r.next=cTrk(MH,k,b);return MTEND[key]=r}
// ---- final do campeonato: duas músicas originais em estilo de orquestra (pedido de Jader, 22 dez)
// clipe: 10 compassos a 120 bpm = 20 s; cada lance do clipe dura 2 compassos, então os cortes caem no tempo forte. Ré menor que vira ré maior na chegada.
// pódio: hino em ré maior; os 6 primeiros compassos acompanham a subida e os troféus, e o tema cheio entra na festa e fica repetindo.
const pBars=L=>L.split('|').flatMap(b=>b.trim().split(/\s+/).map(x=>x==='.'||x==='-'?x:+x)),pCh=p=>p.split(' ').map(c=>c.split('/').map(q=>{const m=/^(-?\d+)(.+)$/.exec(q);return[+m[1],CHD[m[2]]]}));
const MCLIP={bpm:120,k:62,g:3,loop:0,len:10,P:pCh('0m -4M 3M -2M 5m -4M -4M/-2M -5M 0M 5M/0M'),
  F:pBars('0 - - - 0 - 3 - 7 - - - - - 5 -|3 - - - 0 - 3 - 8 - - - 7 - 5 -|7 - - - 3 - 7 - 10 - - - - - 8 -|10 - - - 5 - 7 - 10 - - - 12 - 14 -|12 - - - 8 - 12 - 15 - - - 14 - 12 -|'+
    '15 - - - 12 - 10 - 8 - 10 - 12 - 15 -|15 - - - 12 - 15 - 17 - - - 14 - 17 -|19 - - - 14 - 11 - 14 - 16 - 17 - 19 -|24 - - - - - 19 - 16 - 19 - 24 - - -|21 - - - 17 - 21 - 24 - - - - - - -'),
  E:[.35,.4,.55,.6,.72,.78,.85,.92,1,1],drum:[0,0,1,1,2,2,2,3,2,2],choir:[0,0,0,0,1,1,1,1,1,1],maj:8,step:orqStep};
const MPOD={bpm:99,k:62,g:3.1,loop:6,len:14,P:pCh('0M 5M -3m -5M 5M -5M 0M -5M -3m 5M 0M -5M 5M/-5M 0M'),
  F:pBars('0 - - - 4 - - - 7 - - - - - 4 -|9 - - - 7 - 5 - 9 - - - - - - -|12 - - - 11 - 9 - 7 - - - 4 - - -|2 - - - 4 - 5 - 7 - - - - - - -|9 - - - 11 - 12 - 14 - - - 12 - - -|11 - - - 7 - 11 - 14 - - - 16 - 17 -|'+
    '19 - - - 16 - - - 12 - 14 - 16 - 19 -|14 - - - - - 11 - 14 - 16 - 14 - 11 -|12 - - - 16 - - - 21 - - - 19 - 16 -|17 - - - - - 16 - 17 - 19 - 21 - - -|24 - - - 19 - - - 16 - 19 - 24 - - -|23 - - - 19 - - - 14 - 19 - 23 - - -|'+
    '21 - - - 17 - 21 - 23 - - - 19 - 23 -|24 - - - - - - - 19 - 16 - 12 - - -'),
  E:[.5,.55,.6,.65,.75,.9,1,1,1,1,1,1,1,1],drum:[0,0,1,1,1,3,2,2,2,2,2,2,2,2],choir:[0,0,0,0,1,1,1,1,1,1,1,1,1,1],maj:0,step:orqStep};
// nota de orquestra: duas ondas desafinadas, filtro que abre com a força e ataque ajustável
function oNote(m,t,d,v,o){const X=MU.ac,f=440*Math.pow(2,(m-69)/12),g=X.createGain(),l=X.createBiquadFilter(),at=o.at||.03;l.type='lowpass';l.Q.value=.6;
  l.frequency.setValueAtTime(o.lp*.5,t);l.frequency.linearRampToValueAtTime(o.lp,t+at*1.6);l.frequency.linearRampToValueAtTime(o.lp*.7,t+Math.max(at*2,d));
  for(const dt of[-(o.dt||6),o.dt||6]){const a=X.createOscillator();a.type=o.w||'sawtooth';a.frequency.value=f;a.detune.value=dt;a.connect(l);a.start(t);a.stop(t+d+.35);
    if(o.vib&&d>.4){const q=X.createOscillator(),qg=X.createGain();q.frequency.value=5.2;qg.gain.setValueAtTime(0,t);qg.gain.setValueAtTime(0,t+.18);qg.gain.linearRampToValueAtTime(11,t+.5);q.connect(qg);qg.connect(a.detune);q.start(t);q.stop(t+d+.35)}}
  l.connect(g);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.setTargetAtTime(v*.75,t+at,.25);g.gain.setTargetAtTime(0,t+Math.max(at,d),.07);g.connect(MU.bus);if(o.send)g.connect(MU.send)}
function oBell(m,t,v){for(const [q,a,d] of [[1,1,.9],[2.76,.35,.5],[5.4,.15,.25]]){const X=MU.ac,o=X.createOscillator(),g=X.createGain();o.frequency.value=440*Math.pow(2,(m-69)/12)*q;g.gain.setValueAtTime(v*a,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(MU.bus);g.connect(MU.send);o.start(t);o.stop(t+d+.02)}}
function oTimp(m,t,v){const X=MU.ac,o=X.createOscillator(),g=X.createGain(),f=440*Math.pow(2,(m-69)/12);o.frequency.setValueAtTime(f*1.25,t);o.frequency.exponentialRampToValueAtTime(f,t+.06);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.7);o.connect(g);g.connect(MU.bus);o.start(t);o.stop(t+.72);mNoise(t,v*.25,300,.03)}
function oSwell(t,d,v){const X=MU.ac,s=X.createBufferSource(),f=X.createBiquadFilter(),g=X.createGain();s.buffer=MU.nz;s.loop=true;f.type='highpass';f.frequency.value=4200;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(v,t+d);g.gain.setTargetAtTime(0,t+d,.03);s.connect(f);f.connect(g);g.connect(MU.bus);s.start(t);s.stop(t+d+.3)}
function orqStep(T,s,t,sp){let bar=s>>4;const i=s&15;if(bar>=T.len){if(!T.loop)return;bar=T.loop+(bar-T.loop)%(T.len-T.loop)}
  const e=T.E[bar],dr=T.drum[bar],hs=T.P[bar],c=hs[hs.length>1&&i>=8?1:0],k=T.k,[cr,ct]=c,big=dr>=2,chg=i===0||hs.length>1&&i===8,cd=(hs.length>1?8:16)*sp;
  // melodia: trompas; quando cresce, trompetes uma oitava acima
  const j=bar*16+i,n=T.F[j];if(typeof n==='number'){let h=1;while(h<16-i&&T.F[j+h]==='-')h++;const d=h*sp*.95;oNote(k+n,t,d,.12+.10*e,{lp:900+1900*e,at:.035,vib:1,send:1});if(big)oNote(k+n+(n<13?12:-12),t,d,.075,{lp:2600,at:.03,send:1})
    if(big&&n>=12&&h>=4)oBell(k+n+12,t,.035)}
  // cordas: acorde longo e desenho rápido em colcheias/semicolcheias
  if(chg)for(const q of ct){oNote(k+cr+q-(cr+q>5?12:0),t,cd*.97,.045+.035*e,{lp:900+900*e,at:.16,dt:9})}
  if(big||i%2===0){const a=[0,ct[2],12,12+ct[1]][(big?i:i/2)%4];oNote(k-12+cr+a,t,sp*(big?.7:1.4),.05+.045*e,{lp:1500+900*e,at:.008,dt:5})}
  // baixo e tímpanos
  if(chg||(big&&(i===6||i===10||i===14)))oNote(k-24+cr,t,chg?cd*(big?.35:.9):sp*1.7,.17+.08*e,{lp:420,at:.012,dt:4});
  if(i===0||dr===1&&(i===8||i===14)||big&&(i===8||i===11||i===14))oTimp(k-24+cr+(cr>4?-12:0),t,(i===0?.5:.32)*(.6+.5*e));
  // caixa de marcha, rufo antes do ponto alto e pratos
  if(dr===1&&(i===4||i===12||i===7||i===15))mSnare(t,i%4===0?.14:.07);
  if(dr===2){if(i===4||i===12)mSnare(t,.3);else if(i===7||i===15)mSnare(t,.12);if(i%8===0||i===10)mKick(t,.5);if(i%2===0)mNoise(t,.045,7000,.02)}
  if(dr===3){for(const q of[0,.5])mSnare(t+q*sp,.05+.19*i/15);if(i%4===0)mKick(t,.35);if(i===0)oSwell(t,15.6*sp,.16)}
  if(i===0&&(bar===0&&T.loop||T.drum[bar]===2&&(bar%2===0||T.drum[bar-1]===3)))mNoise(t,.17,3800,.5,2.4);
  // coro "Ah"
  if(chg&&T.choir[bar])for(const q of ct)for(const u of big?[0,12]:[0]){const f=440*Math.pow(2,(k+cr+q-(cr+q>5?12:0)+u-69)/12);voice(MU.ac,t,cd*.99,f*(1+(Math.random()-.5)*.006),[1,1],'a','o',u?.035:.05,u?1.14:1,MU.bus)}}
// ---- motor da trilha (WebAudio); as notas são agendadas ~0,25 s à frente
let MU={key:'',T:null,s:0,t:0,rate:1,tp:0,press:false,end:null,ac:null};
const MVOL=.055;
function musSetup(X,out){if(MU.ac===X)return;MU.ac=X;MU.out=out;MU.bus=X.createGain();MU.bus.gain.value=1;MU.bus.connect(out);
  const d=X.createDelay(1),fb=X.createGain(),lp=X.createBiquadFilter();d.delayTime.value=.3;fb.gain.value=.32;lp.type='lowpass';lp.frequency.value=2600;
  MU.send=X.createGain();MU.send.gain.value=.3;MU.send.connect(d);d.connect(lp);lp.connect(fb);fb.connect(d);lp.connect(MU.bus);MU.dly=d;
  const nb=X.createBuffer(1,X.sampleRate,X.sampleRate),a=nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;MU.nz=nb;
  MU.pw={};for(const [n,du] of [['p50',.5],['p25',.25],['p12',.125]]){const re=new Float32Array(40),im=new Float32Array(40);for(let i=1;i<40;i++)re[i]=2*Math.sin(Math.PI*i*du)/(Math.PI*i);MU.pw[n]=X.createPeriodicWave(re,im)}}
function mNote(m,t,d,w,v,o){const X=MU.ac,os=X.createOscillator(),g=X.createGain();o=o||{};
  if(MU.pw[w])os.setPeriodicWave(MU.pw[w]);else if(w!=='acc')os.type=w==='tri'?'triangle':w==='saw'?'sawtooth':w;os.frequency.value=440*Math.pow(2,(m-69)/12);
  let nd=os;if(w==='acc'){os.type='sawtooth';os.detune.value=-9;const o2=X.createOscillator();o2.type='sawtooth';o2.frequency.value=os.frequency.value;o2.detune.value=9;
    const f=X.createBiquadFilter();f.type='lowpass';f.frequency.value=2300;os.connect(f);o2.connect(f);nd=f;o2.start(t);o2.stop(t+d+.2)}else if(o.lp){const f=X.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;os.connect(f);nd=f}nd.connect(g);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.setTargetAtTime(v*(o.sus??.7),t+.01,o.dec||.09);g.gain.setTargetAtTime(0,t+d,.03);
  g.connect(MU.bus);if(o.send)g.connect(MU.send);
  if(o.vib&&d>.22){const l=X.createOscillator(),lg=X.createGain();l.frequency.value=5.6;lg.gain.setValueAtTime(0,t);lg.gain.setValueAtTime(0,t+.16);lg.gain.linearRampToValueAtTime(16,t+.4);l.connect(lg);lg.connect(os.detune);l.start(t);l.stop(t+d+.2)}
  os.start(t);os.stop(t+d+.2)}
function mNoise(t,v,hp,dec,len){const X=MU.ac,s=X.createBufferSource(),f=X.createBiquadFilter(),g=X.createGain();s.buffer=MU.nz;f.type='highpass';f.frequency.value=hp;
  g.gain.setValueAtTime(v,t);g.gain.setTargetAtTime(0,t+.002,dec);s.connect(f);f.connect(g);g.connect(MU.bus);s.start(t,Math.random()*.5);s.stop(t+(len||dec*6))}
function mKick(t,v){const X=MU.ac,o=X.createOscillator(),g=X.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(42,t+.11);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.28);o.connect(g);g.connect(MU.bus);o.start(t);o.stop(t+.3)}
// tambores da selva: pele grave, média e aguda (senoide que cai), clave de madeira, marimba e chamados (macaco 'm', ave 'a')
function mTom(t,f,v,dec){const X=MU.ac,o=X.createOscillator(),g=X.createGain();o.frequency.setValueAtTime(f*1.7,t);o.frequency.exponentialRampToValueAtTime(f,t+.045);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+dec);o.connect(g);g.connect(MU.bus);g.connect(MU.send);o.start(t);o.stop(t+dec+.02)}
function mMar(m,t,v){const f=440*Math.pow(2,(m-69)/12),X=MU.ac;for(const [q,a,d] of [[1,1,.42],[3.93,.3,.09],[2,.16,.2]]){const o=X.createOscillator(),g=X.createGain();o.frequency.value=f*q;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*a,t+.004);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(MU.bus);g.connect(MU.send);o.start(t);o.stop(t+d+.02)}}
function mCall(t,k){const X=MU.ac,n=k==='m'?4:3;for(let i=0;i<n;i++){const o=X.createOscillator(),g=X.createGain(),u=t+i*(k==='m'?.13:.1),d=k==='m'?.1:.075,f=k==='m'?430+i*45:2100+(i%2)*500;
  o.type=k==='m'?'triangle':'sine';o.frequency.setValueAtTime(f,u);o.frequency.exponentialRampToValueAtTime(f*(k==='m'?1.5:1.35),u+d*.6);o.frequency.exponentialRampToValueAtTime(f*.9,u+d);
  g.gain.setValueAtTime(0,u);g.gain.linearRampToValueAtTime(k==='m'?.09:.035,u+.015);g.gain.exponentialRampToValueAtTime(.001,u+d);o.connect(g);g.connect(MU.bus);g.connect(MU.send);o.start(u);o.stop(u+d+.02)}}
function mSelva(T,bar,i,t){const G=T.jg,q=(bar&1)*16+i,on=s=>s[q%s.length]==='x',ac=i%4===0?1.15:.85;
  if(bar%8===7&&i>=8){mTom(t,[196,196,165,165,131,131,98,82][i-8],.3,.22)}
  else{if(on(G.lo))mTom(t,82,.34*ac,.34);if(on(G.mi))mTom(t,147,.25*ac,.2);if(on(G.hi))mTom(t,262,.2*ac,.12)}
  if(on(G.wd))mNote(96,t,.03,'tri',.1,{sus:.1,dec:.015});if(on(G.sh)||MU.press)mNoise(t,.04*ac,6000,.022);
  for(const c of T.cl)if(c[0]===bar&&c[1]===i)mCall(t,c[2])}
function mSnare(t,v){mNoise(t,v,900,.05);mNote(50,t,.05,'tri',v*.8,{sus:.2,dec:.03})}
// um passo (semicolcheia) da trilha T
function musStep(T,s,t,sp){if(T.step){T.step(T,s,t,sp);return}const N=T.F.length,j=s%N,bar=j>>4,i=j&15,[cr,ct]=T.P[bar%T.P.length],tp=MU.tp,fill=T.ds&&bar%8===7&&i>=12;
  const inC=T.C!=null&&bar>=T.C,lw=inC?T.cw:T.lw,lv=inC?T.cv:T.lv,bs=inC?T.cbs:T.bs,st=inC?T.cst:T.stab,dk=inC?T.cdk:T.dk,ds=inC?T.cds:T.ds,dh=inC?T.cdh:T.dh;
  const n=T.F[j];if(typeof n==='number'){let h=1;while(h<16&&T.F[(j+h)%N]==='-')h++;const m=T.k+n+tp;if(lw==='mar')mMar(m+12,t,lv);else mNote(m,t,h*sp*.94,lw,lv,{vib:!inC,send:1,lp:T.llp});
    if(T.B&&bar>=T.B&&!inC)mNote(m-12,t,h*sp*.94,T.dw||'p50',T.lv*(T.dw?.5:.42),{lp:1800})}
  if(inC&&T.HF){const k=j-T.C*16,hn=T.HF[k];if(typeof hn==='number'){let h=1;while(k+h<T.HF.length&&T.HF[k+h]==='-'&&h<16)h++;mNote(T.k+hn+tp,t,h*sp*.94,'acc',lv*.7,{send:1})}}
  const bp=BSP[bs][i];if(bp!=null){const hold=bs==='walk'?4:bs==='oom'?2:1;mNote(T.b+cr+bp+tp,t,sp*hold*.85,T.bw,T.bv*(bs==='oom'?1.15:1),{lp:T.blp,sus:.55,dec:.12})}
  if(T.arp){const c=ct,u=(i/c.length|0)%2;mNote(T.k-12+cr+c[i%c.length]+12*u+tp,t,sp*.6,'p12',.045,{sus:.3,dec:.05,send:1})}
  if(T.pad&&i===0)for(const c of ct)mNote(T.k-12+cr+c+tp,t,16*sp*.97,'saw',.035,{lp:1300,sus:.85,dec:.4});
  if(st&&st[i]==='x')for(const c of ct)mNote(T.k-12+cr+c+tp,t,sp*1.6,inC?'acc':'p25',inC?.03:.04,{sus:.35,dec:.06});
  if(T.jg)mSelva(T,bar,i,t);
  if(dk){if(dk[i]==='x'||fill&&i===12)mKick(t,.55);
    if(fill&&!T.jg)mSnare(t,.16+.05*(i-12));else if(ds[i]==='x')mSnare(t,.3);
    const hh=MU.press?(i%2?'x':dh[i]):dh[i];if(hh==='o')mNoise(t,.07,6500,.07);else if(hh!=='.')mNoise(t,hh==='h'&&i%2?.03:.055,7500,.018);
    if(i===0&&(j===0&&T.crash!==0||T.B&&bar===T.B||T.C&&bar===T.C))mNoise(t,.13,4500,.35,1.6)}}
// avança o agendador até X.currentTime+ahead; w = {key,T,press}
function musRun(X,w,ahead){if(w.key!==MU.key){musCala(X);MU.key=w.key;MU.T=w.T;MU.s=0;MU.t=X.currentTime+.06;MU.bus.gain.setTargetAtTime(w.T&&w.T.g||1,X.currentTime,.02)}
  MU.press=w.press;if(MU.t<X.currentTime)MU.t=X.currentTime+.04;
  while(MU.T&&MU.t<X.currentTime+ahead){if((MU.s&15)===0){MU.rate=MU.press?1.14:1;MU.tp=MU.press?1:0;MU.dly.delayTime.setValueAtTime(Math.min(.9,3*60/(MU.T.bpm*MU.rate)/4),MU.t)}
    const sp=60/(MU.T.bpm*MU.rate)/4;musStep(MU.T,MU.s,MU.t,sp);MU.t+=sp;MU.s++;
    if(MU.T.once&&MU.s>=MU.T.F.length){MU.T=MU.T.next;MU.s=0;if(!MU.T)break}}}
// qual trilha tocar agora
function musWant(){const RS=state==='count'||state==='race'||state==='done'||state==='result';
  if(state==='count'||state==='race'&&!(PL&&PL.fin))MU.end=null;
  if(MU.end&&(state==='done'||state==='result'||state==='camp'&&CHP==='qres'))return{key:'end'+CI+MU.end.h,T:endTrk(CI,MU.end.h),press:false};
  if(RS){const press=state==='race'&&PL&&!PL.fin&&!PL.dq&&PL.prog>=(LAPS>1?(LAPS-1)*LF:.75*LF);return{key:'t'+CI,T:MTRK[CI]||MTRK[0],press}}
  if(state==='clip')return CLP&&CLP.t>=0?{key:'clipe',T:MCLIP,press:false}:{key:'espera',T:null,press:false};
  if(state==='podio'||state==='camp'&&CHP==='end')return{key:'podio',T:MPOD,press:false};
  const ci=state==='circ'||state==='select'?pick:(state==='camp'||state==='cmenu')&&CH?CH.round%MTRK.length:0;return{key:'t'+ci,T:MTRK[ci]||MTRK[0],press:false}}
function musFin(h){MU.end={h:h?1:0}}
function musAntes(ci){if(!AC||!mG||!music)return;musSetup(AC,mG);const w={key:'t'+ci,T:MTRK[ci]||MTRK[0],press:false};let h=0;const f=()=>{if(state!=='loading'||!music){clearInterval(h);return}musRun(AC,w,10)};f();h=setInterval(f,200)}
// trilha trocada com muita coisa já escrita à frente: a antiga se cala na saída dela e a nova ganha uma saída própria
function musCala(X){if(!MU.bus||MU.out!==mG||!(MU.t-X.currentTime>.3))return;const b=MU.bus,n=MU.send;b.gain.cancelScheduledValues(X.currentTime);b.gain.setTargetAtTime(0,X.currentTime,.03);setTimeout(()=>{b.disconnect();n.disconnect()},300);MU.ac=null;musSetup(X,mG)}
function musicTick(){tpSom();engine();if(!AC||!mG||state==='load')return;musSetup(AC,mG);if(!music){MU.key='';return}musRun(AC,musWant(),state==='count'||state==='race'?.9:.25)}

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
let TFIN=null;
function finMsg(t,p){TFIN={t,p:clamp(p,0,1)};if(window.LBKT)LBKT.ve(TAPI)}
// chamado depois da última etapa: campeão vê o clipe e depois o pódio; os outros vão direto ao pódio
let CLP=null,POD=null;
async function chFinale(){const C0=CH,me=chTable()[0].ci===CH.sel;state='loading';HLJ=null;MU.end=null;const list=me?hlPick():[],nc=list.length;
  const wait=()=>new Promise(r=>setTimeout(r,0)),tot=list.length*Math.round(HLSEC/(nc||1)*hlFps())||1;
  const done=()=>list.reduce((a,h)=>{const q=HLF.get(hlId(h));return a+(q&&q.n===Math.round(HLSEC/nc*hlFps())?q.k:0)},0);
  finMsg(nc?'MONTANDO O SEU CLIPE...':'PREPARANDO O PÓDIO...',done()/tot);await wait();
  try{const rs=[...new Set(list.filter(h=>{const q=HLF.get(hlId(h));return!q||q.n!==Math.round(HLSEC/nc*hlFps())||q.k<q.n}).map(h=>h.r))].sort((a,b)=>(b===LOADED)-(a===LOADED));
    for(const r of rs){if(LOADED!==r){await loadCircuit(r);await wait()}restorePud();RAIN=null;const w=(CH.wx||{})[r];if(w){RAIN={a:w.a,len:w.len};PUD=w.pud.map(a=>({s:a[0],d:a[1],r:a[2],x:a[3],y:a[4]}));if(PUD.length)paintPud()}
      let t=performance.now();for(const h of list)if(h.r===r)while(!hlOne(h,nc))if(performance.now()-t>70){finMsg('MONTANDO O SEU CLIPE...',done()/tot);musicTick();await wait();t=performance.now()}
      restorePud();RAIN=null}
    for(let n=0;n<200&&list.some(h=>HLF.get(hlId(h)).w>0);n++)await new Promise(r=>setTimeout(r,20))}catch(e){console.error(e);list.length=0}
  if(LOADED!==0)await loadCircuit(0);pick=0;RAIN=null;KARTS=[];PL=null;podArt();
  const [a,b]=await Promise.all([list.length?crowdBuf(HLSEC,'clip',list.length):null,crowdBuf(PODT,'pod')]);
  if(CH!==C0)return;POD={crowd:b,t:0,st:0,top:chTable().slice(0,3),me,fx:[]};CLP=list.length?{list,t:-1,fr:list.flatMap(h=>HLF.get(hlId(h)).fr),bm:new Map(),crowd:a}:null;
  for(const k in pressed)pressed[k]=0;if(CLP)state='clip';else podStart()}
let CRS=null;
function crowdPlay(b,v){crowdStop();if(!AC||!b)return;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;g.gain.value=v;s.connect(g);g.connect(AC.destination);s.start();CRS={s,g}}
function crowdStop(){if(!CRS)return;const c=CRS;CRS=null;try{c.g.gain.setTargetAtTime(0,AC.currentTime,.12);c.s.stop(AC.currentTime+.6)}catch(e){}}
function clipStep(dt){const C=CLP,fps=hlFps(),nf=C.fr.length;if(C.t<0){C.w=(C.w||0)+dt;if(C.bm.get(0)&&C.bm.get(0).width||C.w>2){C.t=0;crowdPlay(C.crowd,.24)}}else C.t+=dt;
  const i=clamp(Math.floor(Math.max(0,C.t)/HLSEC*nf),0,nf-1);
  for(let j=i;j<Math.min(nf,i+8);j++)if(!C.bm.has(j)&&C.fr[j]){C.bm.set(j,1);createImageBitmap(C.fr[j]).then(b=>{if(CLP===C)C.bm.set(j,b)},()=>{})}
  for(let j=i;j>=0&&j>i-30;j--){const b=C.bm.get(j);if(b&&b.width){if(C.im&&C.im!==b)C.im.close&&C.im.close();C.im=b;for(const k of [...C.bm.keys()])if(k<j){const o=C.bm.get(k);if(o&&o.close)o.close();C.bm.delete(k)}break}}
  ctx.fillStyle='#000';ctx.fillRect(-OX,0,WL,448);if(C.im&&C.im.width){const s=Math.max(WL/C.im.width,448/C.im.height),w=C.im.width*s,h=C.im.height*s;ctx.imageSmoothingEnabled=false;ctx.drawImage(C.im,-OX+(WL-w)/2,(448-h)/2,w,h)}
  const nc=C.list.length,sg=HLSEC/nc,t=Math.max(0,C.t),n=Math.min(nc-1,Math.floor(t/sg)),h=C.list[n],u=t-n*sg;
  ctx.fillStyle='#000';ctx.fillRect(-OX,0,WL,40);ctx.fillRect(-OX,400,WL,48);
  txt('★ MELHORES MOMENTOS ★',256,8,12,'#ffd23f','center');txt(nomeDe(CH.sel)+' · CAMPEÃO '+CC[CH.cc].n,256,26,7,'#fff','center');
  const cp=hlCap(h),z=cp.length>26?9:12;txt(cp,256+Math.max(0,.25-u)*1600,408,z,'#ffd23f','center');txt('ETAPA '+(h.r+1)+' · '+CIRCS[h.r].n,256,430,7,'#cfe0ff','center');
  if(u>sg*.32&&u<sg*.72&&(u*3|0)%2===0)txt('CÂMERA LENTA',502+OX,50,7,'#fff','right');
  if(u<.18){ctx.fillStyle='rgba(255,255,255,'+(1-u/.18)+')';ctx.fillRect(-OX,40,WL,360)}
  if(t>HLSEC-.6){ctx.fillStyle='rgba(0,0,0,'+clamp((t-HLSEC+.6)/.6,0,1)+')';ctx.fillRect(-OX,0,WL,448)}
  if(C.t>=HLSEC||(C.t>.5&&(ok()||hit('Escape')))){for(const b of C.bm.values())if(b&&b.close)b.close();CLP=null;podStart()}}
// ---- pódio
const PODT=26,PODX=[0,-1.95,1.95],PODH=[1.15,.8,.5],PODC=['#ffd23f','#d5dbe2','#d98a4a'];let PODS=null;
function standModel(ch,pose){const B=[],box=(x0,x1,y0,y1,z0,z1,col)=>B.push({t:0,x0,x1,y0,y1,z0,z1,c:hex(col)});const rb=ch.head==='robo',skin=ch.head==='capi'?'#8a5a2b':rb?'#a8b0ba':'#e9b48c',pt=rb?'#6d7680':ch.head==='gaucho'?'#8a7a5a':ch.head==='vo'?'#8f5fd0':'#2b3350';
  const w=pose==='w0'?.16:pose==='w1'?-.16:0;box(-.12+w,.12+w,-.22,-.04,.08,.6,pt);box(-.12-w,.12-w,.04,.22,.08,.6,pt);box(-.12+w,.2+w,-.23,-.03,0,.1,'#1b1b1b');box(-.12-w,.2-w,.03,.23,0,.1,'#1b1b1b');
  box(-.18,.18,-.28,.28,.58,1.16,ch.shirt);box(.17,.2,-.2,.2,.62,.7,ch.kart);
  for(const s of[-1,1]){const y=(a,b)=>s<0?[-b,-a]:[a,b];if(pose==='up'||pose==='up2'){const e=pose==='up2'?.1:0;box(-.09,.09,...y(.26,.5),1.02,1.14,ch.shirt);box(-.08,.08,...y(.4,.54),1.1,1.55+e,ch.shirt);box(-.08,.08,...y(.38+e,.54+e),1.55+e,1.78+e,skin)}
    else{box(-.09+w*s,.09+w*s,...y(.28,.42),.78,1.12,ch.shirt);box(-.08+w*s,.08+w*s,...y(.29,.41),.6,.78,skin)}}
  // a cabeça é a mesma do piloto sentado no kart (peças depois do corpo), só mais alta
  for(const b of kartModel(ch).slice(KHEAD)){const c=Object.assign({},b);if(c.t){c.x+=.24;c.z+=.34}else{c.x0+=.24;c.x1+=.24;c.z0+=.34;c.z1+=.34}B.push(c)}return B}
const KHEAD=18;
function podSpr(B,rel){const SC=52,W=80,H=140,dz=(H*.28-3)/SC;for(const b of B){if(b.t)b.z-=dz;else{b.z0-=dz;b.z1-=dz}}return renderKart(B,rel,SC,W,H,.06)}
function trophy(c0,s){const [c,g]=c2(26,34);const d='#7a4a12';g.fillStyle='#2a1a0e';g.fillRect(6,28,14,6);g.fillStyle='#4a2f1a';g.fillRect(7,29,12,2);g.fillStyle=c0;g.fillRect(11,20,4,8);g.fillRect(8,26,10,2);g.beginPath();g.moveTo(5,3);g.lineTo(21,3);g.quadraticCurveTo(21,20,13,21);g.quadraticCurveTo(5,20,5,3);g.fill();
  g.strokeStyle=c0;g.lineWidth=2;g.beginPath();g.arc(5,9,4,1.2,5);g.stroke();g.beginPath();g.arc(21,9,4,-1.9,1.9);g.stroke();g.fillStyle='rgba(255,255,255,.75)';g.fillRect(8,5,2,10);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(17,5,3,9);g.fillStyle=d;g.font='7px '+FONT;g.textAlign='center';g.textBaseline='top';g.fillText(s,13.5,8);return thresh(toSpr(c))}
function podArt(){if(PODS)return;const S={};
  {const M=40,W=6.2*M,H=1.2*M,[c,g]=c2(W,H);[1,2,0].forEach(i=>{const h=PODH[i]*M,x=W/2+PODX[i]*M-.97*M,w=1.94*M,y=H-h;g.fillStyle='#f4f2ea';g.fillRect(x,y,w,h);g.fillStyle=PODC[i];g.fillRect(x,y,w,5);g.fillStyle='rgba(0,0,0,.14)';g.fillRect(x+w-4,y+5,4,h-5);g.fillRect(x,H-3,w,3);
      g.fillStyle='#1d1b4a';g.font=(i===0?24:i===1?18:12)+'px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillText(String(i+1),x+w/2+1,y+5+(h-5)/2+1)});S.pod=toSpr(c)}
  S.tr=PODC.map((c,i)=>trophy(c,String(i+1)));S.dr={};PODS=S}
function podDr(ci){return PODS.dr[ci]||(PODS.dr[ci]={dn:podSpr(standModel(CHARS[ci],'dn'),Math.PI),up:podSpr(standModel(CHARS[ci],'up'),Math.PI),up2:podSpr(standModel(CHARS[ci],'up2'),Math.PI),
  l0:podSpr(standModel(CHARS[ci],'w0'),Math.PI/2),l1:podSpr(standModel(CHARS[ci],'w1'),Math.PI/2),r0:podSpr(standModel(CHARS[ci],'w0'),-Math.PI/2),r1:podSpr(standModel(CHARS[ci],'w1'),-Math.PI/2)})}
function podStart(){if(!POD)return;POD.t=0;POD.st=0;POD.ev={};POD.fx=[];for(const r of POD.top)podDr(r.ci);MU.key='';lightState=4;state='podio';crowdPlay(POD.crowd,.24)}
// ordem: 3º, 2º e campeão sobem; depois o dirigente entrega os troféus na mesma ordem; então a festa
const PODIN=[6.2,3.6,1],PODTR=[13.4,11.7,10];let XTRA=[];
function podStep(dt){const P=POD;P.t+=dt;const t=P.t,s0=S0-5,once=(k,f)=>{if(!P.ev[k]){P.ev[k]=1;f()}};XTRA=[];
  const p0=ptAt(s0,0),th=Math.atan2(TNY[idxOf(s0)],TNX[idxOf(s0)]),fx=Math.cos(th),fy=Math.sin(th),put=(lat,fwd,z,s,w)=>XTRA.push([p0[0]-fy*lat+fx*fwd,p0[1]+fx*lat+fy*fwd,z,s,w]);
  const ds=9.4-1.5*smst(0,8,t),sw=Math.sin(t*.35)*.10;cam={x:p0[0]-ds*Math.cos(th+sw),y:p0[1]-ds*Math.sin(th+sw),a:th+sw};
  put(0,0,0,PODS.pod,6.2);
  const party=t>PODTR[0]+1.2,fr=(t*(party?9:6)|0);
  for(let n=0;n<34;n++){const sd=n&1?1:-1,row=(n>>1)%4,lat=sd*(3.75+row*.62+((n*37)%10)/40),fw=1.2-((n>>1)/4|0)*1.05-((n*13)%7)/14;put(lat,fw,Math.abs(Math.sin(t*(party?9:6)+n*1.7))*(party?.32:.14),SPRITES['fan'+(n*5%NF)+((fr+n)&1)],.95)}
  P.top.forEach((r,i)=>{const D=podDr(r.ci),t0=PODIN[i],u=t-t0;if(u<0)return;const sd=PODX[i]<0||i===0?-1:1,lat0=sd*3.4,x=PODX[i],h=PODH[i];let lat,z,s,fw=-.12;
    if(u<1.5){const k=u/1.5,e=x+sd*(i===0?0:1.2);lat=lat0+(e-lat0)*k;z=0;fw=-1.0;s=D[(sd<0?'l':'r')+((t*7|0)&1)]}
    else if(u<2.05){const k=(u-1.5)/.55,e=x+sd*(i===0?0:1.2);lat=e+(x-e)*k;z=h*k+Math.sin(Math.PI*k)*.7;fw=-1.0+.88*k;s=D.up;once('j'+i,()=>sfx('hop'))}
    else{once('c'+i,()=>{sfx('win')});const got=t>PODTR[i]+.9;lat=x;z=h+(got&&party?Math.abs(Math.sin(t*6+i*2))*.16:u<3?Math.abs(Math.sin((u-2.05)*8))*.12:0);s=got?D[((t*4+i)|0)&1?'up':'up2']:u<3.2?D.up:D.dn;
      const q=t-PODTR[i]-.4;if(q>0){const k=clamp(q/.5,0,1),tz=1.95+(r.ci===5||r.ci===1||r.ci===6?.12:0);put(lat*1,fw-.25-(1-k)*.75,(1.0+(z+tz-1.0)*k)+Math.sin(Math.PI*k)*.35,PODS.tr[i],.62);if(k>=1)once('t'+i,()=>{sfx('final');podBurst(lat,h+2.3,i)})}}
    put(lat,fw,z,s,80/52)});
  // dirigente de terno: passa na frente do pódio com o troféu na mão
  if(t>8.6&&t<15.2){const X=[[8.6,5],[10,PODX[2]],[10.6,PODX[2]],[11.7,PODX[1]],[12.3,PODX[1]],[13.4,PODX[0]],[14,PODX[0]],[15.2,-5]];let lat=5;for(let i=1;i<X.length;i++)if(t>=X[i-1][0])lat=X[i-1][1]+(X[i][1]-X[i-1][1])*clamp((t-X[i-1][0])/(X[i][0]-X[i-1][0]),0,1);
    put(lat+.55,-1.15,Math.abs(Math.sin(t*9))*.04,SPRITES['fan5'+((t*5|0)&1)],.95);const n=[2,1,0].find(i=>t<PODTR[i]+.4);if(n!==undefined)put(lat,-1.25,.85,PODS.tr[n],.62)}
  render();ctx.imageSmoothingEnabled=false;limpa(0);XTRA=[];
  // festa na tela: fogos, espumante e papel picado
  if(party){if(!P.nf||t>P.nf){P.nf=t+.55;const c=['#ff3b30','#ffd23f','#34c759','#1f8fff','#ff7ad9','#fff'][Math.random()*6|0],x=Math.random()*(WL-80)+40-OX,y=30+Math.random()*90;for(let i=0;i<34;i++){const a=i/34*6.283,v=50+Math.random()*50;P.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:45,t:1.1,c,s:3})}if(AC){noise(.35,.07);tone(120,.25,'triangle',.08)}}
    for(let i=0;i<3;i++){const q=podXY(PODX[i]+.5,-.5,PODH[i]+1.7);for(let n=0;n<2;n++)P.fx.push({x:q[0],y:q[1],vx:(i===1?70:i===2?-70:(n?60:-60))+(Math.random()-.5)*60,vy:-120-Math.random()*70,g:260,t:1,c:n?'#fff':'#fff3c4',s:3})}}
  for(let i=P.fx.length-1;i>=0;i--){const p=P.fx[i];p.t-=dt;if(p.t<0){P.fx.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;ctx.globalAlpha=Math.min(1,p.t*2);ctx.fillStyle=p.c;ctx.fillRect(p.x|0,p.y|0,p.s,p.s)}ctx.globalAlpha=1;
  if(t>8){const CF=['#ff3b30','#ffd23f','#34c759','#1f8fff','#ff7ad9'],n=party?130:40;for(let i=0;i<n;i++){const h1=(i*.618)%1,h2=(i*.7548)%1,y=((t*(60+h2*80)+h1*470)%470)-12,x=(h2*WL+Math.sin(t*2+i)*14)%WL-OX;if(!party&&t-8<y/80)continue;ctx.fillStyle=CF[i%5];ctx.fillRect(x|0,y|0,4,4)}}
  let i=-1;for(const j of[2,1,0])if(t>=PODIN[j])i=j;for(const j of[2,1,0])if(t>=PODTR[j]-.6)i=j;
  ctx.fillStyle='rgba(13,11,42,.82)';ctx.fillRect(-OX,400,WL,48);
  if(party){const w=P.top[0];txt(P.me?'VOCÊ É O CAMPEÃO!':nomeDe(w.ci)+' É CAMPEÃO!',256,408,P.me?15:13,'#ffd23f','center');txt('ENTER: classificação final',256,432,7,(t*2|0)&1?'#fff':'#b9b3ff','center')}
  else if(i>=0){const r=P.top[i];txt((i===0?'CAMPEÃO: ':(i+1)+'º LUGAR: ')+nomeDe(r.ci)+(r.ci===CH.sel?' (VOCÊ)':''),256,408,11,PODC[i],'center');txt(r.pts+' pontos',256,430,8,'#fff','center')}
  else txt('PÓDIO DO CAMPEONATO · '+CC[CH.cc].n,256,416,10,'#ffd23f','center');
  if(t>PODT-1&&!P.rp){P.rp=1;crowdPlay(P.crowd,.18)}
  if(t>1&&(ok()||hit('Escape'))){if(!party&&t<PODTR[0]-1){P.t=PODTR[0]-1;if(MU.key==='podio')MU.s=Math.max(MU.s,80);return}crowdStop();state='camp';CHP='end';menuI=0;MU.end=null}}
function podXY(lat,fw,z){const s0=S0-5,p0=ptAt(s0,0),i=idxOf(s0),th=Math.atan2(TNY[i],TNX[i]),fx=Math.cos(th),fy=Math.sin(th),x=p0[0]-fy*lat+fx*fw-cam.x,y=p0[1]+fx*lat+fy*fw-cam.y,ca=Math.cos(cam.a),sa=Math.sin(cam.a),zz=x*ca+y*sa;return[256+(-x*sa+y*ca)*360/zz,156+(3-z)*360/zz]}
function podBurst(lat,z,i){const q=podXY(lat,-.3,z);for(let n=0;n<30;n++){const a=n/30*6.283,v=40+Math.random()*60;POD.fx.push({x:q[0],y:q[1],vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,g:80,t:.9,c:PODC[i],s:3})}}
// ---- torcida: vozes sintetizadas (sem gravação): cada voz é uma onda com 3 filtros de vogal; mais o ronco da multidão, palmas e assobios
const VOW={e:[560,1850,2550],a:[780,1250,2600],m:[620,1150,2500],i:[330,2250,2950],u:[360,760,2300],o:[420,850,2500],p:[430,2050,2650]};
// as vozes são montadas uma vez em pedaços curtos (gritos, coro, palmas) e depois só repetidas na mistura: fica leve também na TV
let CRL=null;const CRSR=24000,whoV=()=>{const r=Math.random();return r<.45?[190+Math.random()*70,1.14]:r<.6?[300+Math.random()*60,1.28]:[105+Math.random()*55,1]};
const OAC=()=>window.OfflineAudioContext||window.webkitOfflineAudioContext;
function voice(X,t,d,f0,ps,v0,v1,vol,sz,out){const o=X.createOscillator(),g=X.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f0*ps[0],t);ps.forEach((m,i)=>{if(i)o.frequency.linearRampToValueAtTime(f0*m,t+d*i/(ps.length-1))});
  const vb=X.createOscillator(),vg=X.createGain();vb.frequency.value=5+Math.random()*2;vg.gain.value=f0*.018;vb.connect(vg);vg.connect(o.frequency);vb.start(t);vb.stop(t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+Math.min(.05,d*.2));g.gain.setValueAtTime(vol,t+d*.65);g.gain.linearRampToValueAtTime(0,t+d);
  [1,.6,.3].forEach((a,j)=>{const b=X.createBiquadFilter(),h=X.createGain();b.type='bandpass';b.Q.value=[7,10,11][j];b.frequency.setValueAtTime(VOW[v0][j]*sz,t);b.frequency.linearRampToValueAtTime(VOW[v1][j]*sz,t+d*.8);h.gain.value=a*2.2;o.connect(b);b.connect(h);h.connect(g)});
  g.connect(out);o.start(t);o.stop(t+d)}
function nburst(X,nb,t,f,d,vol,out){const s=X.createBufferSource(),b=X.createBiquadFilter(),g=X.createGain();s.buffer=nb;b.type='bandpass';b.frequency.value=f;b.Q.value=1.4;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b);b.connect(g);g.connect(out);s.start(t,Math.random()*2);s.stop(t+d)}
function noiseBuf(X){const nb=X.createBuffer(1,CRSR*3,CRSR),a=nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;return nb}
function crowdLib(){if(CRL)return CRL;const OA=OAC(),R=Math.random,mk=(d,f)=>{const X=new OA(1,Math.ceil(CRSR*d),CRSR);f(X,X.destination);return X.startRendering()};
  const shout=k=>mk(1.8,(X,o)=>{const [f,sz]=whoV();if(k===0)voice(X,0,.7+R()*.6,f*1.5,[1,1.35,1.2,.85],'e','e',1,sz,o);else if(k===1){voice(X,0,.22,f*1.3,[1,1.1],'i','u',1,sz,o);voice(X,.2,.8+R()*.4,f*1.6,[1,1.5,1.4,1],'u','u',1,sz,o)}
    else if(k===2)voice(X,0,.9+R()*.4,f*1.4,[.9,1.3,1.1],'a','e',1,sz,o);else if(k===3)voice(X,0,.45,f*1.6,[1,1.3,.9],'a','i',1,sz,o);else voice(X,0,1+R()*.5,f*1.5,[1,1.4,1.3,.8],'o','o',1,sz,o)});
  // coro "É CAM-PE-ÃO!": 14 vozes em 4 sílabas, com o estalo do C e do P
  const camp=()=>mk(1.75,(X,o)=>{const nb=noiseBuf(X),B=[[0,.36,'e','e',1.12,0],[.44,.2,'a','m',1,1800],[.68,.18,'p','p',1,900],[.9,.62,'a','o',1.2,0]];for(let i=0;i<14;i++){const [f,sz]=whoV(),j=R()*.05,f1=f*(sz>1.2?1:sz>1?1.15:1.35);for(const [t,d,a,b,m] of B)voice(X,t+j,d,f1*m,[.97,1.04,.94],a,b,1,sz,o)}for(const [t,,,,,c] of B)if(c)for(let i=0;i<5;i++)nburst(X,nb,t-.02+R()*.03,c,.05,2.3,o)});
  const clap=()=>mk(3,(X,o)=>{const nb=noiseBuf(X);for(let t=0;t<2.9;t+=(.4+R())/18)nburst(X,nb,t,1300+R()*900,.05,.6+R()*.4,o)});
  return CRL=Promise.all([Promise.all([0,1,2,3,4,0,1,2,3,4,0,1,2,4,0,2].map(shout)),Promise.all([camp(),camp()]),clap()])}
const CRB={};
function crowdBuf(dur,kind,nc){const key=kind+(nc||0);return CRB[key]||(CRB[key]=crowdMix(dur,kind,nc))}
async function crowdMix(dur,kind,nc){if(!OAC())return null;try{const [SH,CP,CL]=await crowdLib(),X=new (OAC())(2,Math.ceil(CRSR*dur),CRSR),R=Math.random;
  const out=X.createDynamicsCompressor();out.threshold.value=-16;out.ratio.value=5;out.connect(X.destination);
  const PN=[-.8,-.5,-.2,.1,.35,.6,.85].map(p=>{if(!X.createStereoPanner)return out;const q=X.createStereoPanner();q.pan.value=p;q.connect(out);return q}),pan=()=>PN[R()*7|0];
  const play=(b,t,vol,rate,o)=>{if(t<0||t>=dur)return;const s=X.createBufferSource(),g=X.createGain();s.buffer=b;s.playbackRate.value=rate||1;g.gain.value=vol;s.connect(g);g.connect(o||pan());s.start(t)};
  const shout=(t,vol)=>play(SH[R()*SH.length|0],t,vol*(.6+R()*.6),.88+R()*.26),cheer=(t,n,vol)=>{for(let i=0;i<n;i++)shout(t+R()*R()*1.1,vol)};
  const camp=(t,vol)=>{play(CP[0],t,vol,1,PN[1]);play(CP[1],t+.02,vol,1,PN[5])};
  const nb=noiseBuf(X),roar=pts=>{for(const [f,q,a] of [[520,.7,1],[1150,.9,.6],[2400,.8,.22]])for(const sd of[1,5]){const s=X.createBufferSource(),b=X.createBiquadFilter(),g=X.createGain();s.buffer=nb;s.loop=true;b.type='bandpass';b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(0,0);for(const [t,v] of pts)g.gain.linearRampToValueAtTime(v*a*.3,Math.max(.01,Math.min(dur,t)));s.connect(b);b.connect(g);g.connect(PN[sd]);s.start(0,R()*2)}};
  const whis=t=>{if(t+.6>dur)return;const o=X.createOscillator(),g=X.createGain(),f=1900+R()*700;o.frequency.setValueAtTime(f,t);o.frequency.linearRampToValueAtTime(f*1.45,t+.18);o.frequency.linearRampToValueAtTime(f*.95,t+.5);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035,t+.04);g.gain.linearRampToValueAtTime(0,t+.52);o.connect(g);g.connect(pan());o.start(t);o.stop(t+.55)};
  for(let t=0;t<dur;t+=2.9){play(CL,t,.09,1,PN[0]);play(CL,t+.13,.09,1.1,PN[6])}
  const pts=[[.4,.7]];
  if(kind==='clip'){const sg=dur/nc;cheer(.05,12,.10);for(let n=0;n<nc;n++){const c=(n+.55)*sg;pts.push([n*sg+.5,.55],[c-.5,.5],[c+.2,1.1],[c+1.2,.8]);cheer(c-.25,14,.11);for(let k=0;k<4;k++)shout(n*sg+R()*sg,.09);if(R()<.8)whis(c+.3+R())}camp(dur-3.9,.055);camp(dur-2.1,.06);pts.push([dur-.8,1.1],[dur,0])}
  else{cheer(.1,8,.09);for(const i of[2,1,0]){const a=PODIN[i]+2,b=PODTR[i]+.9,n=[20,11,9][i];cheer(a,n,.10);cheer(b,n+3,.11);pts.push([a-.4,.5],[a+.3,i?.9:1.15],[a+1.1,.55]);whis(a+.3)}pts.push([9.6,.5],[11,.9],[12.7,.9],[14.4,1.2]);
    pts.sort((x,y)=>x[0]-y[0]);for(let n=0;n<5;n++){camp(15.6+n*1.9,.06);cheer(15.6+n*1.9+1.4,5,.08);whis(16+n*1.9+R())}pts.push([dur-1.2,1.1],[dur,.1])}
  roar(pts);return await X.startRendering()}catch(e){console.error(e);return null}}

// ---------------------------------------------------------------- laço principal
let last=0,accT=0,demoA=0;
function frame(ts){ctx.setTransform(CS,0,0,CS,OX*CS,0);if(DEAD){sleepScreen();return}requestAnimationFrame(frame);gpPoll();const dt=Math.min(NET?.3:.1,(ts-last)/1000||0);last=ts;SEMP=false;step(dt);for(const k in pressed)if(!SEMP||!TPASSO.includes(k))pressed[k]=0}
// ---------------------------------------------------------------- corrida online (WebRTC entre os navegadores, com PeerJS só para achar a sala)
// Topologia em estrela: quem cria a sala (anfitrião) recebe o kart de cada amigo e repassa para os outros.
// O código já aceita até 8 pessoas; por enquanto a sala fica limitada a NETMAX.
const NETMAX=2;
let NET=null,NP='menu',NETIN=null,netBuf='',netMenuI=0,netNote='',netNoteT=0,netSeq=0,netLastSend=0;
let netName='',netAutoJ='';try{netName=(pf()?pf().u.toUpperCase():'')}catch(e){}
// salas abertas: códigos fixos 0001 a NETOPEN, que o jogo sonda para montar a lista (o servidor do PeerJS não lista as salas).
// Sala privada: código sorteado de 1000 a 9999, fora da lista.
const NETOPEN=8,netPH='PILOTO '+(10+Math.random()*90|0);
let netRooms=[],netProbe=null,netScanT=0,netScanEnd=0,netMoved=false,netK='new',netCr={ci:0,open:true,row:0,tipo:0,cont:false},netHits=[];
function netRoomName(code){return +code<=NETOPEN?'SALA '+(+code):'SALA '+code}
function netShort(ci){return ((CIRCS[ci]||{}).n||'?').replace(/^CIRCUITO (DO |DA )?/,'')}
addEventListener('keydown',e=>{if(state!=='net'||!NETIN)return;if(e.key==='Backspace'){netBuf=netBuf.slice(0,-1);e.preventDefault();return}
  if(e.key.length!==1)return;const max=NETIN==='code'?4:12;if(netBuf.length>=max)return;
  const c=NETIN==='code'?e.key.replace(/[^0-9]/g,''):e.key.toUpperCase().replace(/[^A-Z0-9ÁÉÍÓÚÂÊÔÃÕÇÜ ]/g,'');netBuf+=c});
function netOpts(){const q=new URLSearchParams(location.search),ps=q.get('ps');
  const o={debug:0,config:{iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'}]}};
  if(ps){const [h,p]=ps.split(':');Object.assign(o,{host:h,port:+p||9000,path:'/',secure:false})}return o}
function netNoteSet(t){netNote=t;netNoteT=4}
function netOpen(){CH=null;CHSEL=false;audioInit&&audioInit();state='net';netMenuI=0;netMoved=false;netScanT=0;NETIN=null;NP='menu';if(!pf())pfAbre({titulo:'ONLINE · SEU PILOTO E SEU KART',botao:'ENTRAR NO ONLINE'},()=>{},()=>{state='title'});else{netName=pf().u.toUpperCase();sel=pf().kart}}
function netLeave(){netScanT=0;if(!NET)return;ncLimpa();const N=NET;NET=null;try{for(const c of N.conns)c.close()}catch(e){}try{N.conn&&N.conn.close()}catch(e){}try{N.peer.destroy()}catch(e){}
  for(const k of KARTS)if(k.net){k.net=false;k.ai=true;k.rub=1}}
function netErr(t){netLeave();state='net';NP='menu';NETIN=null;netNoteSet(t)}
function netLink(){return(/^https?:$/.test(location.protocol)?location.origin+location.pathname:SITE)+'?sala='+(NET?NET.code:'')}
function netSendAll(m,except){if(!NET)return;if(NET.host){for(const c of NET.conns)if(c!==except&&c.open)try{c.send(m)}catch(e){}}else if(NET.conn&&NET.conn.open)try{NET.conn.send(m)}catch(e){}}
function netPlayers(){return NET?NET.players:[]}
function netBroadcastPlayers(){netSendAll({t:'players',p:NET.players.map(p=>({id:p.id,name:p.name,av:p.av,sel:p.sel,ld:p.ld}))})}
function netInfo(){return {t:'info',name:netName,ci:LOADED,cc,n:NET.players.length,max:NETMAX,tp:NET.camp?1:0,st:state==='net'||ncEntra()?'wait':state==='select'?'select':'race',v:VERSION}}
// ---- lista de salas abertas: um Peer só para sondar os códigos 0001..NETOPEN
function netScan(){const now=performance.now();netScanT=now+10000;netScanEnd=now+8000;if(typeof Peer==='undefined')return;
  if(!netProbe){let p;try{p=new Peer(netOpts())}catch(e){return}netProbe=p;
    p.on('open',()=>{if(netProbe===p)netProbeAll()});
    p.on('error',e=>{if(netProbe!==p)return;if(e.type==='peer-unavailable'){const m=/lbkart-(\d{4})/.exec(e.message||'');if(m)netRooms=netRooms.filter(r=>r.code!==m[1])}else netProbeStop()});
    p.on('disconnected',()=>{if(netProbe===p)try{p.reconnect()}catch(e){}});return}
  if(netProbe.open)netProbeAll()}
function netProbeAll(){const P=netProbe;for(let s=1;s<=NETOPEN;s++){const code=String(s).padStart(4,'0');let c;try{c=P.connect('lbkart-'+code,{reliable:true,serialization:'json',metadata:{probe:1}})}catch(e){continue}if(!c)continue;
  c.on('data',d=>{if(d&&d.t==='info'&&netProbe===P){const r={code,name:String(d.name||'?').slice(0,12),ci:d.ci|0,cc:d.cc|0,n:d.n|0,max:d.max|0||NETMAX,st:String(d.st||''),tipo:d.tp?1:0,t:performance.now()};
      netRooms=netRooms.filter(q=>q.code!==code);netRooms.push(r);netRooms.sort((a,b)=>a.code<b.code?-1:1)}try{c.close()}catch(e){}});
  c.on('error',()=>{});setTimeout(()=>{try{c.close()}catch(e){}},9000)}}
function netProbeStop(){if(netProbe){const p=netProbe;netProbe=null;try{p.destroy()}catch(e){}}}
function netItems(){return [...netRooms.map(r=>({k:'r'+r.code,r})),{k:'new',n:'CRIAR SALA'},{k:'code',n:'ENTRAR COM CÓDIGO'},{k:'name',n:'MEU PILOTO E KART'},{k:'back',n:'VOLTAR'}]}
function netAct(it){sfx('item');if(it.r){const r=it.r;if(r.st!=='wait'){netNoteSet(netRoomName(r.code)+' JÁ ESTÁ NA CORRIDA');return}if(r.n>=r.max){netNoteSet(netRoomName(r.code)+' ESTÁ CHEIA');return}netProbeStop();netJoin(r.code);return}
  if(it.k==='new'){netCr={ci:LOADED>=0?LOADED:pick,cc,open:true,row:0,tipo:0,cont:!!ncSalvo()};netCr.row=netLinhas().findIndex(x=>x.botao);NP='create'}else if(it.k==='code'){NP='code';NETIN='code';netBuf='';NCP=0}else if(it.k==='name'){pfAbre({titulo:'SEU PILOTO E SEU KART',botao:'SALVAR'},()=>{},()=>{if(!pf())state='title'})}else{netProbeStop();state='title'}}
function netTroca(r,d){const c=netCr,sv=c.tipo&&ncSalvo();sfx('item');if(r===0)c.tipo^=1;else if(r===1){if(!c.tipo)c.ci=(c.ci+(d<0?CIRCS.length-1:1))%CIRCS.length;else c.cont=!c.cont&&!!sv}else if(r===2){if(!(sv&&c.cont))c.cc=(c.cc+(d<0?2:1))%3}else c.open=!c.open}
function netCreate(){const sv=netCr.tipo&&netCr.cont?ncSalvo():null,ci=netCr.tipo?sv?sv.round:0:netCr.ci;pick=ci;if(sv)cc=sv.cc;else if(netCr.cc!=null)cc=netCr.cc;sfx('item');if(ci!==LOADED){NP='building';setTimeout(async()=>{await loadCircuit(ci);snap();netHost(netCr.open)},40)}else netHost(netCr.open)}
// ---- anfitrião
function netHost(open,slot,tried){if(typeof Peer==='undefined'){NP='menu';netNoteSet('SEM INTERNET PARA O MODO ONLINE');return}
  tried=tried|0;if(open&&!slot){slot=1;while(slot<NETOPEN&&netRooms.some(r=>+r.code===slot))slot++}
  const code=open?String(slot).padStart(4,'0'):String(1000+Math.random()*9000|0);let peer;try{peer=new Peer('lbkart-'+code,netOpts())}catch(e){NP='menu';netNoteSet('ERRO AO CRIAR A SALA');return}
  NET={host:true,camp:!!netCr.tipo,open:!!open,peer,conns:[],code,myId:0,players:[{id:0,name:netName,av:(avMeu()||{}).av,sel,ld:1}],ping:0};NP='opening';
  peer.on('open',()=>{if(NET&&NET.peer===peer)NP='wait'});
  peer.on('error',e=>{if(!NET||NET.peer!==peer)return;if(e.type==='unavailable-id'){try{peer.destroy()}catch(x){}NET=null;if(open&&tried+1>=NETOPEN){netErr('TODAS AS SALAS ABERTAS ESTÃO OCUPADAS');return}netHost(open,open?slot%NETOPEN+1:0,tried+1)}else if(e.type!=='peer-unavailable')netErr('ERRO DE CONEXÃO ('+e.type+')')});
  peer.on('disconnected',()=>{try{peer.reconnect()}catch(e){}});
  peer.on('connection',c=>{c.on('open',()=>{if(!NET)return;if(c.metadata&&c.metadata.probe){if(NET.open)try{c.send(netInfo())}catch(e){}setTimeout(()=>{try{c.close()}catch(e){}},1500);return}const busy=NET.conns.length>=NETMAX-1||!(state==='net'||state==='select'||ncEntra());
      if(busy){try{c.send({t:'full',max:NETMAX,run:NET.camp&&NET.conns.length<NETMAX-1?1:0})}catch(e){}setTimeout(()=>c.close(),400);return}
      let id=1;while(NET.players.some(p=>p.id===id))id++;c.pid=id;NET.conns.push(c)});
    c.on('data',d=>netData(d,c));c.on('close',()=>netLost(c));c.on('error',()=>netLost(c))})}
function netLost(c){if(!NET)return;if(NET.host){const i=NET.conns.indexOf(c);if(i<0)return;NET.conns.splice(i,1);const p=NET.players.find(p=>p.id===c.pid);
    NET.players=NET.players.filter(p=>p.id!==c.pid);for(const k of KARTS)if(k.pid===c.pid){k.net=false;k.ai=true;k.rub=1;k.pid=-1}
    netNoteSet((p?p.name:'AMIGO')+' SAIU');if(p&&(state==='race'||state==='count'||state==='done')){msg=p.name+' SAIU';msgT=3}netBroadcastPlayers();if(ncOn()){const h=CH.hum.find(h=>h.pid===c.pid);if(h)h.pid=-9-h.ci;ncQualiFecha()}}
  else{const inRace=CH&&CH.fim||!QL&&(state==='race'||state==='count'||state==='done'||state==='result');netLeave();netNoteSet('CONEXÃO COM A SALA PERDIDA');if(!inRace){state='net';NP='menu'}else{msg='CONEXÃO PERDIDA';msgT=3}}}
// ---- convidado
function netJoin(code){if(typeof Peer==='undefined'){netNoteSet('SEM INTERNET PARA O MODO ONLINE');return}
  let peer;try{peer=new Peer(netOpts())}catch(e){netNoteSet('ERRO DE CONEXÃO');return}
  NET={host:false,peer,conn:null,code,myId:-1,players:[],ping:0};NP='joining';const N=NET;
  const to=setTimeout(()=>{if(NET===N&&NP==='joining')netErr(netRoomName(code)+' NÃO ENCONTRADA')},15000);
  peer.on('open',()=>{if(NET!==N)return;const c=peer.connect('lbkart-'+code,{reliable:true,serialization:'json'});N.conn=c;
    c.on('open',()=>{clearTimeout(to);c.send({t:'hello',cp:1,name:netName,av:(avMeu()||{}).av,sel})});c.on('data',d=>netData(d,c));c.on('close',()=>netLost(c));c.on('error',()=>netLost(c))});
  peer.on('error',e=>{if(NET!==N)return;clearTimeout(to);netErr(e.type==='peer-unavailable'?netRoomName(code)+' NÃO ENCONTRADA':'ERRO DE CONEXÃO ('+e.type+')')})}
// ---- campeonato online
let NCE=0;
const ncOn=()=>!!(CH&&CH.on),ncChave=()=>'lbk3-campon'+(pf()?'-'+pf().u:'');
// salvo só no aparelho do anfitrião: dá para parar e continuar outro dia
function ncSave(){try{localStorage.setItem(ncChave(),CH.round<CIRCS.length?JSON.stringify({cc:CH.cc,round:CH.round,pts:CH.pts,pl:CH.pl,last:CH.last,q:CH.round?null:CH.q,hum:CH.hum}):'null')}catch(e){}}
// confere um campeonato que veio do aparelho ou do outro jogador; devolve null se não servir
function ncConfere(o){try{const i=(v,n)=>Number.isInteger(v)&&v>=0&&v<n,A=(a,f)=>Array.isArray(a)&&a.length===8&&a.every(f),tds=a=>new Set(a).size===8;
  if(!o||!i(o.cc,3)||!i(o.round,CIRCS.length+1)||!A(o.pts,v=>Number.isFinite(v)&&v>=0)||!A(o.pl,p=>Array.isArray(p)&&p.length<=CIRCS.length&&p.every(v=>i(v,9))))return null;
  const last=o.last&&A(o.last.r,q=>Array.isArray(q)&&i(q[0],8)&&i(q[1],9)&&Number.isFinite(q[2]))&&tds(o.last.r.map(q=>q[0]))?{ci:o.last.ci|0,r:o.last.r.map(q=>[q[0],q[1],q[2]])}:null;
  const q=A(o.q,r=>r&&i(r.ci,8)&&(r.t==null||Number.isFinite(r.t)))&&tds(o.q.map(r=>r.ci))?o.q.map(r=>({ci:r.ci,t:r.t??null})):null;
  if(o.round&&!last||!Array.isArray(o.hum)||o.hum.length<1||o.hum.length>8||!o.hum.every(h=>h&&i(h.ci,8)&&Number.isInteger(h.pid)))return null;
  return{cc:o.cc,round:o.round,pts:[...o.pts],pl:o.pl.map(p=>[...p]),last,q,hum:o.hum.map(h=>({pid:h.pid,ci:h.ci,name:String(h.name||'AMIGO').slice(0,12),av:h.av?LBKP.limpaAv(h.av):null}))}}catch(e){return null}}
function ncSalvo(){try{const o=ncConfere(JSON.parse(localStorage.getItem(ncChave())||'null'));return o&&o.round<CIRCS.length&&o.hum.length>1&&(o.round||o.q)?o:null}catch(e){return null}}
function ncAv(){avNet(CH.hum)}
function ncUsa(o,p){CH=Object.assign(ncOn()?CH:{on:1,hl:[],wx:{}},o);const eu=CH.hum.find(h=>h.pid===p);CH.sel=sel=eu.ci;cc=CH.cc;if(CH.q)CH.q=CH.q.map(r=>({ci:r.ci,t:r.t,me:r.ci===sel}));CH.grid=CH.round?CH.last.r.map(q=>q[0]):CH.q?CH.q.map(r=>r.ci):null;ncAv()}
function ncManda(p){if(NET&&NET.host)netSendAll({t:'camp',p,cc:CH.cc,round:CH.round,pts:CH.pts,pl:CH.pl,last:CH.last,q:CH.q?CH.q.map(r=>({ci:r.ci,t:r.t})):null,hum:CH.hum})}
function ncTela(p){state='camp';CHP=p;menuI=0;paused=false}
// pessoas do campeonato que não estão na sala agora
function ncFora(){return CH.hum.filter(h=>!NET||!NET.players.some(p=>p.id===h.pid))}
// ---- anfitrião
function ncComeca(){if(netFalta()||NET.players.length<2){sfx('bump');return}const used=new Set(),hum=[];
  for(const p of NET.players){let ci=p.sel&7;while(used.has(ci))ci=(ci+1)%8;used.add(ci);hum.push({pid:p.id,ci,name:p.name,av:p.av})}
  CH=null;ncUsa({cc,round:0,pts:[0,0,0,0,0,0,0,0],pl:[[],[],[],[],[],[],[],[]],last:null,q:null,hum},0);ncSave();ncVai()}
function ncContinua(){const o=ncSalvo();if(!o){netCr.cont=false;netSendAll({t:'toselect'});state='select';return}
  o.hum.forEach((h,i)=>{h.pid=i?-9-i:0});CH=null;ncUsa(o,0);ncSenta(1);ncVai()}
// quem entrou (ou voltou) ocupa o lugar vago e segue com os pontos dele
function ncSenta(quieto){let n=0;for(const p of NET.players){if(CH.hum.some(h=>h.pid===p.id))continue;const h=ncFora()[0];if(!h)break;h.pid=p.id;h.name=p.name;h.av=p.av;p.sel=h.ci;n++}
  if(n){ncAv();ncSave();if(!quieto)ncManda(CHP)}}
function ncVai(){for(const p of NET.players)if(p.id)p.ld=0;netBroadcastPlayers();CH.grid=CH.round?CH.last.r.map(q=>q[0]):CH.q?CH.q.map(r=>r.ci):null;const p=!CH.round&&CH.q?'qres':'intro';ncManda(p);
  ncPista(()=>{ncTela(p);ncSenta()})}
function ncPista(go){const ci=CH.round,N=NET;pick=ci;if(LOADED===ci){go();return}
  state='loading';ctx.fillStyle='#1d1b4a';ctx.fillRect(-OX,0,WL,448);txt('MONTANDO O CIRCUITO...',256,200,14,'#ffd23f','center');txt(CIRCS[ci].n,256,240,10,'#fff','center');
  musAntes(ci);setTimeout(async()=>{await loadCircuit(ci);if(NET===N&&ncOn())go();else if(state==='loading'){state='net';NP='menu'}},40)}
function ncQuali(){CH.qt={};ncManda('quali');NXT={q:1,rain:null};newRace()}
// fim da qualificação deste computador: cada um manda o seu melhor tempo; o anfitrião junta com os dos rivais
function ncQualiFim(){const me=PL.laps.length&&!PL.dq?Math.min(...PL.laps):null,S=QL.sim;if(NET.host){while(S&&!S.done)simRun(S,4000);CH.qref=S&&S.best?S.best:60}
  QL=null;LAPS=CIR.laps;CH.meuT=me;ncAv();ncTela('qwait');if(NET.host){CH.qt[0]=me;ncQualiFecha()}else netSendAll({t:'qt',v:me})}
function ncQualiFecha(){if(CHP!=='qwait'||!CH.qt||!(0 in CH.qt))return;if(CH.hum.some(h=>!(h.pid in CH.qt)&&NET.players.some(p=>p.id===h.pid)))return;
  const rows=[];for(let ci=0;ci<8;ci++){const h=CH.hum.find(h=>h.ci===ci);if(h&&h.pid in CH.qt){rows.push({ci,t:CH.qt[h.pid],me:h.pid===0});continue}
    const sk=.94+((ci*37)%7)/100;rows.push({ci,t:CH.qref*DIF[cc].q*(1+(.97-sk)*1.1)*(1+(rnd()-.5)*.012)})}
  rows.sort((a,b)=>(a.t==null)-(b.t==null)||a.t-b.t);CH.q=rows;CH.grid=rows.map(r=>r.ci);ncSave();ncTela('qres');ncManda('qres');sfx(rows[0].me?'win':'item')}
// grid da corrida: a ordem do campeonato, com cada pessoa no seu kart; quem saiu é levado pelo computador
function ncGrid(){return CH.grid.map(ci=>{const h=CH.hum.find(h=>h.ci===ci);return{ci,pid:h&&NET.players.some(p=>p.id===h.pid)?h.pid:-1}})}
// todos chegaram: adianta os rivais que faltam, soma os pontos e mostra a classificação nos dois computadores
function ncPontua(){state='done';FF=1;let n=0;try{while(KARTS.some(k=>!k.net&&!k.fin&&!k.dq)&&n<54000){update(DT);n++}}finally{FF=0}netResult();chScore();CH.grid=CH.last.r.map(q=>q[0]);ncAv();ncTela('table');ncManda('table')}
function ncFim(){ncManda('fim');CH.fim=1;chFinale()}
function ncTempo(c,v){if(!ncOn()||!CH.qt||c.pid in CH.qt)return;CH.qt[c.pid]=Number.isFinite(v)&&v>5?v:null;ncQualiFecha()}
// ---- convidado
function ncRecebe(d){const o=ncConfere(d);if(!o||!NET||!o.hum.some(h=>h.pid===NET.myId))return;if(d.p==='table'&&(state==='race'||state==='done')){PL.fin||PL.dq||(PL.dq=2);showResults()}
  ncUsa(o,NET.myId);if(d.p==='quali'){if(LOADED!==CH.round)return;NXT={q:1,rain:null};newRace();return}
  if(d.p==='table'){ncTela('table');sfx('item');return}if(d.p==='fim'){if(CH.round<CIRCS.length)return;CH.fim=1;chFinale();return}
  if(d.p!=='intro'&&d.p!=='qres'||CH.round>=CIRCS.length||d.p==='qres'&&!CH.q)return;ncPista(()=>{ncTela(d.p);netSendAll({t:'loaded',ci:LOADED})})}
// ---- telas: as do campeonato, com o que muda no online
function ncEntra(){return state==='camp'&&ncOn()&&!CH.fim&&(CHP==='intro'||CHP==='qres'||CHP==='table')}
function ncOpts(p){if(p==='end')return['VOLTAR AO INÍCIO','VER A FESTA DE NOVO'];const h=NET&&NET.host,fora=h?ncFora():[],s=fora.length?' SEM '+fora[0].name:'';
  return[h?p==='table'?CH.round<CIRCS.length?'PRÓXIMA ETAPA':'VER O PÓDIO':(p==='intro'&&!CH.grid?'IR PARA A QUALIFICAÇÃO':'LARGAR')+s:'ESPERANDO '+CH.hum[0].name,h&&CH.round<CIRCS.length?'SAIR DA SALA (FICA SALVO)':'SAIR DA SALA']}
function ncAviso(){if(performance.now()<NCE)return'ESC DE NOVO SAI DO CAMPEONATO';if(!NET||CHP==='end')return'';if(!NET.host)return'';if(CHP!=='table'&&netFalta())return netFalta()+' ESTÁ MONTANDO A PISTA...';const f=ncFora();return f.length&&CH.round<CIRCS.length?f[0].name+' SAIU. PODE VOLTAR PELA '+netRoomName(NET.code):''}
function ncSai(){if(!ncOn())return true;const n=performance.now();if(n<NCE){NCE=0;return true}NCE=n+3000;msg='SAIR? ESC DE NOVO';msgT=3;sfx('item');return false}
function ncDeixa(){netLeave();CH=null;state='net';NP='menu'}
// ao sair ou perder a sala: larga o campeonato (menos na festa final, que segue até o fim)
function ncLimpa(){if(!ncOn())return;if(QL){QL=null;if(CIR)LAPS=CIR.laps}if(!CH.fim)CH=null}
function ncStep(){if(CHP!=='qwait'&&[hit('ArrowUp'),hit('ArrowDown'),hit('ArrowLeft'),hit('ArrowRight')].includes(true)){menuI^=1;sfx('item')}
  if(hit('Escape')){if(CHP==='end'){netLeave();CH=null;state='title'}else if(ncSai())ncDeixa();return}
  if(!ok()||CHP==='qwait')return;if(CHP==='end'){sfx('item');if(menuI){chFinale();return}netLeave();CH=null;state='title';return}
  if(menuI){sfx('item');ncDeixa();return}if(!NET||!NET.host||CHP!=='table'&&netFalta()){sfx('bump');return}
  sfx('item');if(CHP==='table'){if(CH.round<CIRCS.length)ncVai();else ncFim()}else if(CH.grid)netStart();else ncQuali()}
// ---- mensagens
function kpack(k,g){const r=v=>Math.round(v*100)/100;return[g,r(k.x),r(k.y),r(k.a),r(k.m),r(k.v),r(k.hz),r(k.prog),k.lap,r(k.fin),r(k.spin),k.drift>0?1:k.drift<0?-1:0,r(k.boost),k.dq|0,r(k.tp||0),r(k.sd)]}
function kapply(a){const k=KARTS[a[0]];if(!k||!k.net)return;const s={x:a[1],y:a[2],a:a[3],m:a[4],v:a[5],hz:a[6],prog:a[7],lap:a[8],fin:a[9],spin:a[10],drift:a[11],boost:a[12],dq:a[13]|0,tp:a[14]||0,sd:a[15]??1,t:performance.now()};if(s.dq&&!k.dq)k.dq=s.dq;
  if(!k.sn||Math.hypot(k.x-s.x,k.y-s.y)>12){k.x=s.x;k.y=s.y;k.a=s.a;k.m=s.m}k.sn=s}
function netKart(k,dt){const s=k.sn;if(!s)return;const age=Math.min(.25,(performance.now()-s.t)/1000);
  const tx=s.x+Math.cos(s.m)*s.v*age,ty=s.y+Math.sin(s.m)*s.v*age,f=Math.min(1,dt*14);k.x+=(tx-k.x)*f;k.y+=(ty-k.y)*f;
  k.a+=adiff(s.a,k.a)*f;k.m+=adiff(s.m,k.m)*f;k.v=s.v;k.hz=s.hz;k.prog=s.prog+s.v*age;k.lap=s.lap;k.spin=s.spin;k.drift=s.drift;k.boost=s.boost;k.tp=s.tp;k.sd=s.sd;
  if(s.fin&&!k.fin)k.fin=s.fin;dvDe(k);const pr=proj(k.x,k.y,k.idx);k.idx=pr.i;k.s=pr.s;k.d=pr.d}
function netEv(m){if(!NET)return;m.t='ev';netSendAll(m)}
function netOnEv(m){return;if(m.e==='peel'){const o=KARTS[m.o];PEELS.push({id:m.id,x:m.x,y:m.y,o,t:.5})}
  else if(m.e==='shot'){const o=KARTS[m.o];SHOTS.push({id:m.id,x:m.x,y:m.y,a:m.a,v:m.v,life:3.5,o,idx:m.idx,d:0})}
  else if(m.e==='rm'){for(const L of [PEELS,SHOTS]){const i=L.findIndex(p=>p.id===m.id);if(i>=0)L.splice(i,1)}}
  else if(m.e==='box'){if(BOXES[m.i])BOXES[m.i].t=3}}
function netData(d,c){if(!NET||!d||typeof d!=='object')return;c.lastT=performance.now();
  if(NET.host){if(!NET.conns.includes(c))return;
    if(d.t==='hello'&&NET.camp&&!d.cp){try{c.send({t:'full',max:NETMAX})}catch(e){}setTimeout(()=>c.close(),400);return}if(d.t==='hello'){const p={id:c.pid,name:String(d.name||'AMIGO').slice(0,12),av:LBKP.limpaAv(d.av),sel:(d.sel|0)&7,ld:0};for(let n=2,b=p.name.slice(0,10);NET.players.some(q=>q.id!==p.id&&q.name===p.name);n++)p.name=b+' '+n;NET.players=NET.players.filter(q=>q.id!==p.id);NET.players.push(p);
      c.send({t:'welcome',camp:NET.camp?1:0,id:c.pid,ci:LOADED,cc,max:NETMAX});netBroadcastPlayers();netNoteSet(p.name+' ENTROU NA SALA');sfx('item')}
    else if(d.t==='loaded'){const p=NET.players.find(q=>q.id===c.pid);if(p)p.ld=ncOn()&&d.ci!==undefined&&d.ci!==CH.round?0:1;netBroadcastPlayers();if(state==='select')c.send({t:'toselect'});else if(ncEntra())ncSenta()}
    else if(d.t==='qt')ncTempo(c,d.v)
    else if(d.t==='sel'){const p=NET.players.find(q=>q.id===c.pid);if(p)p.sel=d.sel|0;netBroadcastPlayers()}
    else if(d.t==='st'){for(const a of d.k)kapply(a);netSendAll(d,c)}
    else if(d.t==='ev'){netOnEv(d);netSendAll(d,c)}
    else if(d.t==='ping'){c.send({t:'pong',w:d.w})}
    else if(d.t==='pong'){NET.ping=Math.round(performance.now()-d.w)}
    return}
  // convidado
  if(d.t==='full'){netErr(d.run?'ETAPA EM ANDAMENTO: TENTE DE NOVO NO FIM DELA':'SALA CHEIA (MÁXIMO '+d.max+')');return}
  if(d.t==='welcome'){NET.myId=d.id;NET.camp=!!d.camp;cc=d.cc;NP='loading';const go=()=>{NP='wait';try{NET&&NET.conn.send({t:'loaded',ci:LOADED})}catch(e){}};
    if(d.ci!==LOADED){pick=d.ci;setTimeout(async()=>{await loadCircuit(d.ci);go()},30)}else{pick=d.ci;go()}return}
  if(d.t==='players'){NET.players=d.p.map(p=>({...p,av:p.av?LBKP.limpaAv(p.av):null}));return}
  if(d.t==='cc'){cc=d.cc;return}
  if(d.t==='toselect'){state='select';results=null;return}
  if(d.t==='camp'){ncRecebe(d);return}
  if(d.t==='start'){newRace(d);return}
  if(d.t==='st'){for(const a of d.k)kapply(a);return}
  if(d.t==='ev'){netOnEv(d);return}
  if(d.t==='ping'){NET.conn.send({t:'pong',w:d.w});return}
  if(d.t==='pong'){NET.ping=Math.round(performance.now()-d.w);return}}
// envia o estado dos karts deste computador ~20 vezes por segundo
function netTick(){if(!NET)return;const now=performance.now();if(now-netLastSend<50)return;if(now-netLastSend>2000)for(const c of NET.host?NET.conns:NET.conn?[NET.conn]:[])c.lastT=now;netLastSend=now;
  if(now-(NET.pingT||0)>1000){NET.pingT=now;netSendAll({t:'ping',w:now});
    // sem notícia por 10 s = jogador saiu (fechar a aba nem sempre avisa)
    const cs=NET.host?[...NET.conns]:(NET.conn?[NET.conn]:[]);for(const c of cs){if(!c.lastT)c.lastT=now;if(now-c.lastT>(NET.host&&netFalta()||ncOn()&&!/^(count|race|done|result)$/.test(state)?60000:state==='count'||state==='race'&&raceT<8?30000:10000)){try{c.close()}catch(e){}netLost(c)}}}
  if(QL||!(state==='race'||state==='count'||state==='done'||state==='result'))return;
  const k=[];KARTS.forEach((q,g)=>{if(!q.net)k.push(kpack(q,g))});if(k.length)netSendAll({t:'st',k})}
// largada: o anfitrião monta o grid e manda para todos
function netFalta(){const p=NET&&NET.players.find(q=>!q.ld);return p?p.name:''}
function netStart(){if(netFalta()){sfx('bump');return}const P=NET.players,used=new Set(),hum=[];
  for(const p of P){let ci=p.sel|0;while(used.has(ci))ci=(ci+1)%8;used.add(ci);hum.push({ci,pid:p.id})}
  const ai=[];for(let i=0;i<8;i++)if(!used.has(i))ai.push({ci:i,pid:-1});
  const mid=Math.max(0,4-Math.floor(hum.length/2)),slots=ncOn()?ncGrid():[...ai.slice(0,mid),...hum,...ai.slice(mid)].slice(0,8);
  let rain=null;if(CIR.rain&&Math.random()<CIR.rain){const len=1700+Math.random()*1500;rain={a:(S0+500+Math.random()*(L-len-700))%L,len}}
  const m={t:'start',slots,rain,cc,ci:LOADED};newRace(m);m.pud=PUD.map(p=>[p.s,p.d,p.r,p.x,p.y]);netSendAll(m)}
function netStep(dt){time+=dt;if(!NETIN&&hit('KeyM')){music=!music;if(mG)mG.gain.value=music?MVOL:0}if(netNoteT>0)netNoteT-=dt;
  const up=hit('ArrowUp'),dn=hit('ArrowDown'),en=hit('Enter')||hit('NumpadEnter'),esc=hit('Escape');
  const lf=hit('ArrowLeft'),rt=hit('ArrowRight'),now=performance.now();
  if(NP!=='menu'&&netProbe)netProbeStop();
  if(NP==='name'){if(en){netName=(netBuf.trim()||netPH).slice(0,12);try{localStorage.setItem('lbk-nome',netName)}catch(e){}NETIN=null;NP='menu';if(netAutoJ&&!NET){const q=netAutoJ;netAutoJ='';netJoin(q)}}
    if(esc){NETIN=null;NP='menu';if(!netName){netProbeStop();state='title'}}}
  else if(NP==='menu'){netRooms=netRooms.filter(r=>now-r.t<25000);if(!NET&&now>netScanT)netScan();
    const it=netItems();if(!netMoved)netK=netRooms.length?'r'+netRooms[0].code:'new';let i=it.findIndex(x=>x.k===netK);if(i<0){i=netRooms.length;netK='new'}
    if(rt&&i<netRooms.length)netFoco('new');else if(lf&&i>=netRooms.length&&netRooms.length)netFoco('r'+netRooms[0].code);
    if(up){i=(i+it.length-1)%it.length;netK=it[i].k;netMoved=true;sfx('item')}if(dn){i=(i+1)%it.length;netK=it[i].k;netMoved=true;sfx('item')}
    if(en)netAct(it[i]);else if(esc){netProbeStop();state='title'}}
  else if(NP==='create'){const c=netCr,l=netLinhas(),n=l.length;if(!(c.row>=0&&c.row<n))c.row=l.findIndex(x=>x.botao);if(up||dn){c.row=(c.row+(up?n-1:1))%n;sfx('item')}
    if(l[c.row].muda){if(lf||rt)netLinha(c.row,lf?-1:1);else if(en){c.row++;sfx('item')}}else if(en)l[c.row].go();if(esc)NP='menu'}
  else if(NP==='code'){NCP=Math.min(NCP,netBuf.length,3);if(up)netCasa(NCP,1);if(dn)netCasa(NCP,-1);if(lf&&NCP>0){NCP--;sfx('item')}if(rt&&NCP<3&&NCP<netBuf.length){NCP++;sfx('item')}if(en&&netBuf.length===4){NETIN=null;netJoin(netBuf)}if(esc){NETIN=null;NP='menu'}}
  else if(NP==='wait'){if([hit('KeyL'),hit('KeyC')].includes(true)&&NET&&NET.host){const k=netLink();try{navigator.clipboard.writeText(k).then(()=>netNoteSet('LINK COPIADO'),()=>netNoteSet(k))}catch(e){netNoteSet(k)}}
    if(NET&&NET.host&&en&&NET.players.length>1&&NET.players.every(p=>p.ld)){if(NET.camp&&netCr.cont&&ncSalvo())ncContinua();else{netSendAll({t:'toselect'});state='select'}}
    if(esc){netLeave();NP='menu'}}
  else if(NP!=='building'&&esc){netLeave();NP='menu'}
  netTick();musicTick()}
function netLinhas(){const c=netCr,sv=c.tipo?ncSalvo():null,ct=!!(sv&&c.cont);if(c.cc==null)c.cc=cc;return[
  {rot:'TIPO',val:c.tipo?'CAMPEONATO':'CORRIDA',nota:c.tipo?'As '+CIRCS.length+' pistas em ordem, com pontos':'Uma pista só',muda:d=>netTroca(0,d)},
  c.tipo?{rot:'COMEÇO',val:'ETAPA '+(ct?sv.round+1:1),nota:ct?'Salvo com '+sv.hum[1].name+': quem entrar segue com os pontos dele':sv?'Ou continue o campeonato salvo':'Os pontos ficam salvos no seu aparelho',muda:d=>netTroca(1,d)}
    :{rot:'PISTA',val:netShort(c.ci),muda:d=>netTroca(1,d)},
  {rot:'VELOCIDADE',val:CC[ct?sv.cc:c.cc].n,nota:CCD[ct?sv.cc:c.cc]+' · vale para todos da sala',muda:d=>netTroca(2,d)},
  {rot:'SALA',val:c.open?'ABERTA':'PRIVADA',nota:c.open?'Aparece na lista para quem abrir o jogo':'Só entra quem tiver o código ou o link',muda:d=>netTroca(3,d)},
  {botao:'CRIAR SALA',go:()=>netCreate()},{botao:'VOLTAR',go:()=>{NP='menu'}}]}
function netLinha(i,d){const l=netLinhas()[i];if(!l)return;netCr.row=i;if(l.muda)l.muda(d||1);else l.go()}
function netFoco(k){netK=k;netMoved=true;sfx('item')}
// código da sala: também com o controle, ▲ ▼ troca o número e ◀ ▶ muda de casa
let NCP=0;
function netCasa(p,d){p=Math.max(0,Math.min(p,netBuf.length,3));const n=netBuf[p],v=n==null?(d>0?0:9):(+n+d+10)%10;netBuf=netBuf.slice(0,p)+v+netBuf.slice(p+1);NCP=p;sfx('item')}
function netPronta(){return !!NET&&NET.host&&NET.players.length>1&&NET.players.every(p=>p.ld)}
// escolhe o kart; na sala, avisa os outros
function selMuda(i){if(i===sel)return;sel=i;sfx('item');if(NET){const me=NET.players.find(p=>p.id===NET.myId);if(me)me.sel=sel;if(NET.host)netBroadcastPlayers();else netSendAll({t:'sel',sel})}}
function selCC(d){if(NET&&!NET.host)return;cc=(cc+d+3)%3;sfx('item');if(NET)netSendAll({t:'cc',cc})}
window.lbkNet=()=>({rooms:netRooms,netK,TMOPEN,NET:!!NET,host:NET&&NET.host,NP,code:NET&&NET.code,players:NET&&NET.players,state,ping:NET&&NET.ping});
const TAPI={get estado(){return state},get final(){return TFIN},get CIRCS(){return CIRCS},get CHARS(){return CHARS},CC,CCD,get cc(){return cc},get sel(){return sel},get pick(){return pick},get menuI(){return menuI},set menuI(v){menuI=v},
 sfx,nomeDe,netShort,netRoomName,KCOR,tecla(k){pressed[k]=1},get toque(){return MODE===2},
 cc_(i){if(cc===i)pressed.Enter=1;else{cc=i;sfx('item')}},
 get CH(){return CH},get CHP(){return CHP},chTable,campSalvo,qLaps,ptsTxt,
 get RK(){return RK},get RKP(){return RKP},set RKP(v){RKP=v},get RKC(){return RKC},set RKC(v){RKC=v},rankLista,rankMuda,
 get REC(){return REC},get RCI(){return RCI},set RCI(v){RCI=v},recsMuda,
 get NET(){return NET},get NP(){return NP},get netRooms(){return netRooms},get netK(){return netK},get netName(){return netName},get netNote(){return netNoteT>0?netNote:''},get netBuf(){return netBuf},get NCP(){return Math.min(NCP,netBuf.length,3)},
 get procura(){return performance.now()<netScanEnd},NETOPEN,NETMAX,get netCr(){return netCr},netItems,netAct,netFoco,netLinhas,netLinha,netCasa,netPronta,netFalta,
 ncOpts,ncAviso,get ncCont(){return !!(NET&&NET.camp&&netCr.cont&&ncSalvo())},get criaCi(){const sv=netCr.tipo&&netCr.cont?ncSalvo():null;return netCr.tipo?sv?sv.round:0:netCr.ci},
 selMuda,selCC,get TTM(){return TTM},get CHSEL(){return CHSEL},ttPista,get recSel(){return (REC[CI+'-'+cc]||{}).lap}};
const MAPI={get CIRCS(){return CIRCS},get CHARS(){return CHARS},CC,get cc(){return cc},set cc(v){cc=v},get sel(){return sel},set sel(v){sel=v},hit,ok,sfx,ult:e1Ult,dia:diaDe,
 rec(ci,c){const r=TTD&&TTD.r&&TTD.r[ci+'-'+c];return r&&r.t>0?r.t:0},
 corre(ci,modo){TTM=modo?{tipo:modo===2?'dia':'livre',alvo:null}:null;e1Corre(ci)},
 camp(){TTM=null;campMenu()},online(){TTM=null;netOpen()},rank(){TTM=null;rankOpen()},recs(){recsAbre()},
 perfil(){pfAbre({titulo:'MEU PERFIL',botao:'SALVAR'},()=>{})},pad(){openPad()},
 get modo(){return MODES[MODE]},tela(d){setMode(d)},cheia(){fullScr()},
 get qual(){return (CFG.q<0?'AUTOMÁTICA · ':'')+QNAME[qual()]},qualMuda(){CFG.q=CFG.q===1?-1:[1,2,0][qual()];delete CFG.aq;AUTOQ=-1;LITE=false;saveCfg();setQ(qual())},
 get som(){return !!music},somMuda(){music=!music;if(mG)mG.gain.value=music?MVOL:0},
 get lente(){return !!E1.lente},lenteMuda(){E1.lente=E1.lente?0:1;e1Salva()},
 mudo(v){if(mG)mG.gain.value=v||!music?0:MVOL},get temCamp(){return !!chLoad()},get versao(){return V3D}};
function step(dt){
  if(state!=='loading')TFIN=null;if(window.LBKM)LBKM.ve(state);if(window.LBKT)LBKT.ve(TAPI);
  if(state==='perfil'){time+=dt;perfilStep();musicTick();return}
  if(state==='net'){netStep(dt);return}
  if(netProbe)netProbeStop();
  if(NET)netTick();
  if(hit('KeyM')){music=!music;if(mG)mG.gain.value=music?MVOL:0}
  if(hit('KeyR')&&state!=='pad'){resetGame();return}
  if(hit('KeyF'))fullScr();if(state==='pad'){time+=dt;padStep();musicTick();return}if(state==='rank'){time+=dt;rankStep();musicTick();return}if(state==='recs'){time+=dt;recsScreen();if(hit('KeyT')||hit('Escape')||ok())state='title';musicTick();return}
  if(state==='title'&&window.LBKM&&LBKM.on()){time+=dt;ctx.clearRect(-OX,0,WL,448);LBKM.passo(MAPI);musicTick();return}
  if(hit('KeyL')&&state==='title'){E1.lente=E1.lente?0:1;e1Salva();sfx('item')}if(hit('KeyT')&&state==='title'){state='recs';sfx('item');return}
  if(hit('KeyQ')&&state!=='race'&&state!=='count'){CFG.q=CFG.q===1?-1:[1,2,0][qual()];delete CFG.aq;AUTOQ=-1;LITE=false;saveCfg();LITE=false;setQ(qual());sfx('item')}if(hit('KeyC')){openPad();return}
  if(state==='ccsel'){time+=dt;const g=hit('ArrowUp')||hit('ArrowLeft')?2:hit('ArrowDown')||hit('ArrowRight')?1:0;if(g){cc=(cc+g)%3;sfx('item')}if(hit('Escape')){state='title';sfx('item')}else if(ok())ccGo();musicTick();return}
  if(state==='title'||state==='circ'){time+=dt;demoA+=dt;const s=S0+demoA*14,i=Math.floor(((s%L)+L)%L/DS)%N;const p=ptAt(s,0);cam.a=Math.atan2(TNY[i],TNX[i]);cam.x=p[0];cam.y=p[1];
    KARTS=[];render();
    if(state==='circ'){circScreen();if(hit('ArrowLeft')){pick=(pick+CIRCS.length-1)%CIRCS.length;sfx('item')}if(hit('ArrowRight')||hit('ArrowUp')||hit('ArrowDown')){pick=(pick+1)%CIRCS.length;sfx('item')}if(hit('Escape')){state='ccsel';sfx('item')}else if(ok())goPick();musicTick();return}
    titleScreen();if(hit('ArrowUp')){tmI=(tmI+TMENU.length-1)%TMENU.length;sfx('item')}if(hit('ArrowDown')){tmI=(tmI+1)%TMENU.length;sfx('item')}
    if(TMENU[tmI].scr){if(hit('ArrowLeft'))setMode(-1);if(hit('ArrowRight'))setMode(1)}
    if(ok()){tmGo(tmI);musicTick();return}
    if(hit('KeyO')){netOpen();return}musicTick();return}
  if(state==='loading')return;
  if(state==='clip'){time+=dt;clipStep(dt);musicTick();return}
  if(state==='podio'){time+=dt;podStep(dt);musicTick();return}
  hlBack(dt);
  if(state==='camp'){time+=dt;campStep();musicTick();return}
  if(state==='cmenu'){time+=dt;cmenuStep();musicTick();return}
  if(state==='tt'){time+=dt;ttTela();musicTick();return}
  if(state==='select'){time+=dt;avNet(NET?[...NET.players].sort((a,b)=>(a.id===NET.myId)-(b.id===NET.myId)).map(p=>({...p,ci:p.sel})):[]);if(hit('ArrowLeft'))selMuda((sel+7)%8);if(hit('ArrowRight'))selMuda((sel+1)%8);
    {const u=hit('ArrowUp'),d=hit('ArrowDown');if(NET&&NET.host){if(u)selCC(1);if(d)selCC(-1)}else if(u||d)selMuda((sel+4)%8)}
    if(NET){if(hit('Escape')){netLeave();state='net';NP='menu'}else if(NET.host&&ok())NET.camp?ncComeca():netStart()}else if(hit('Escape')){const tt=TTM;state=tt?'tt':'title';if(!tt&&!CHSEL&&window.LBKM)LBKM.abre('prep',MAPI);CHSEL=false;sfx('item')}else if(ok()){if(CHSEL){CHSEL=false;chNew()}else{CH=null;newRace()}}musicTick();return}
  if(state==='result'&&NET&&KARTS.some(k=>!k.fin&&!k.dq)){accT+=dt;state='done';FF=1;try{while(accT>=DT){update(DT);accT-=DT}}finally{FF=0;state='result'}netResult()}
  if(state==='result'&&NET&&hit('Escape')&&ncSai()){netLeave();state='net';NP='menu';return}
  if(state==='result'){render();limpa(0);resultScreen();time+=dt;if(TTM){ttResultKeys();musicTick();return}
    if(NET&&!NET.host){ctx.fillStyle='rgba(10,8,40,.95)';ctx.fillRect(60,366,392,44);txt('ESPERANDO '+((NET.players.find(p=>p.id===0)||{}).name||'O ANFITRIÃO')+' · ESC SAI',256,380,9,'#fff','center');musicTick();return}
    if(CARD){if(ok()||hit('Escape')||hit('KeyG'))CARD=null;musicTick();return}if(!NET&&!PL.dq&&hit('KeyG')){cardFaz();musicTick();return}if(CH&&!NET){if(ok()){state='camp';CHP='table';menuI=0;sfx('item')}musicTick();return}
    if(NET){if(hit('ArrowUp')||hit('ArrowDown'))menuI^=1}else{if(hit('ArrowUp'))menuI=(menuI+2)%3;if(hit('ArrowDown'))menuI=(menuI+1)%3}if(netCorre()){ctx.fillStyle='rgba(10,8,40,.95)';ctx.fillRect(60,366,392,44);txt(netCorre()+' AINDA ESTÁ CORRENDO',256,380,9,'#fff','center');musicTick();return}if(ok()){if(NET&&ncOn())ncPontua();else if(NET){if(menuI===0)netStart();else{netSendAll({t:'toselect'});state='select'}}else if(menuI===0)newRace();else if(menuI===1)proximaPista();else state='select'}musicTick();return}
  const esc=hit('Escape'),pk=hit('KeyP');if(NET){if(esc&&ncSai()){netLeave();state='net';NP='menu';return}}else if(paused&&esc){if(CH){chAbandon();return}paused=false;state='select';return}if(!NET&&(pk||esc))paused=!paused;
  accT+=dt;SEMP=accT<DT;while(accT>=DT){update(DT);accT-=DT}
  frameN++;if((MODE||RS>1)&&LITE&&(frameN&1)){musicTick();return}
  const t0=performance.now();render();ctx.imageSmoothingEnabled=false;{const sy=cobY()+tremor();if(window.R3D)R3D.treme=sy;limpa(sy)};if(hit('KeyG')&&!NET&&(state==='race'||state==='done'))fotoSalva();hud();const t1=performance.now()-t0;rT=rT?rT*.92+t1*.08:t1;
  // pesado por mais de 1,5 s: no automático baixa um degrau (ALTA → NORMAL → LEVE); só pula quadros quando já está no mais leve ou a qualidade foi escolhida com Q
  slowT=rT>13?slowT+dt:Math.max(0,slowT-dt);
  if(window.R3D&&R3D.on)slowT=0;if(slowT>1.5&&CFG.q<0&&RS>.5){AUTOQ=RS>1?0:2;CFG.aq=[MODE,AUTOQ];saveCfg();slowT=0;LITE=false;setQ(AUTOQ)}
  else if((MODE||RS>1)&&(CFG.q>=0||RS<1)){if(!LITE&&rT>12.5)LITE=true;else if(LITE&&rT<5.5)LITE=false}musicTick()}
// botão REINICIAR: na corrida recomeça a mesma corrida; nas telas de menu volta para a abertura
function resetGame(){if(state==='load'||state==='loading')return;window.LBKP&&LBKP.fecha();paused=false;crowdStop();CLP=POD=null;TMOPEN=false;CHSEL=false;CH=null;if(QL){QL=null;if(CIR)LAPS=CIR.laps}netLeave();for(const k in keys)keys[k]=0;if(state==='load'||state==='loading')return;// volta ao começo do jogo: tela inicial com a escolha do circuito
  PEELS.length=0;SHOTS.length=0;msg='';msgT=0;raceT=0;state='title';demoA=0;menuI=0;sfx&&sfx('item')}
window.lbkReset=()=>{if(DEAD)wakeHere();else shutOthers();audioInit();resetGame()};
// um jogo só por vez: ao abrir ou reiniciar, as outras janelas/abas do Kart param (som e laço) e ficam numa tela de aviso
const LBK_ID=Math.random().toString(36).slice(2);let DEAD=false,BC=null;
try{BC=new BroadcastChannel('lajeado-bit-kart-3d');BC.onmessage=e=>{if(e.data&&e.data.t==='stop'&&e.data.id!==LBK_ID)sleepHere()}}catch(e){}
try{window.addEventListener('storage',e=>{if(e.key==='lbk3-last'&&e.newValue&&e.newValue.split(':')[0]!==LBK_ID)sleepHere()})}catch(e){}
function shutOthers(){try{BC&&BC.postMessage({t:'stop',id:LBK_ID})}catch(e){}try{localStorage.setItem('lbk3-last',LBK_ID+':'+Date.now())}catch(e){}}
function sleepHere(){if(DEAD)return;DEAD=true;for(const k in keys)keys[k]=0;try{AC&&AC.close()}catch(e){}AC=null;eng=engG=mG=sqG=cbG=sirG=sirO=null}
function sleepScreen(){ctx.fillStyle='rgba(16,14,48,.92)';ctx.fillRect(-OX,0,WL,448);txt('JOGO ENCERRADO NESTA JANELA',256,190,12,'#ffd23f','center');
  txt('O KART FOI ABERTO OU REINICIADO EM OUTRA',256,226,7,'#fff','center');txt('CLIQUE AQUI PARA JOGAR NESTA JANELA',256,262,8,'#8fe0ff','center')}
function wakeHere(){if(!DEAD)return;DEAD=false;shutOthers();state=state==='load'?'load':'title';last=0;requestAnimationFrame(frame)}
document.addEventListener('visibilitychange',()=>{if(!AC||DEAD)return;try{document.hidden?AC.suspend():AC.resume()}catch(e){}});
function snap(){window.claude?.hot?.snapshot?.(()=>({sel,cc,ci:CI}))}
// troca de circuito: carrega os dados e remonta pista, chão, prédios e placas
async function loadCircuit(ci){CI=ci;CIR=CIRCS[ci];SV=CIR.SV;SPEC=CIR.SPEC;SIGNS=CIR.SIGNS;LM2=CIR.LM2;
  if(!CIR.data){const u=(window.LBK_BASE||'')+CIR.file+(window.LBK_V?'?v='+window.LBK_V:''),P=window.LBK_PRE||{};let r;try{r=await(P[u]||fetch(u))}catch(e){r=await fetch(u)}delete P[u];CIR.data=await r.json()}D=CIR.data;
  FAC.length=0;SPR.length=0;TREES.length=0;PLACES=[];EDG=[];camP=0;seed=12345;demoA=0;
  FOG=hex(CIR.winter?'#c4ccd3':'#cfe9f7');FGA=CIR.winter?70:110;FGB=CIR.winter?330:420;RAIN=null;
  if(CIR.night){FOG=hex('#4a4680');FGA=170;FGB=600}NLT.length=0;MALL=null;NWK=[];
  buildTrack();buildTexture();seed=4242;buildScene();revisa3D();if(CIR.verao)praia12();cleanTrack();if(CIR.night)night7();else if(CIR.gp)gp8();buildMini();if(window.R3D)if(R3D.on)await R3D.monta(ci,window.KG);dvPronto();obPronto();repPronto();LOADED=ci}
// limpeza: nada de pessoas, árvores, cadeiras, pontos de ônibus ou pedaços de parede em cima do asfalto.
// Vale para qualquer trecho da pista (também quando a pista passa duas vezes pela mesma avenida, nos dois sentidos).
let TGRID=null,WOK=null;
function onTrack(x,y,m){const G=TGRID,cx=Math.floor((x-G.x0)/20),cy=Math.floor((y-G.y0)/20);
  for(let a=cx-1;a<=cx+1;a++)for(let b=cy-1;b<=cy+1;b++){const c=G.c.get(a*100003+b);if(!c)continue;for(const i of c){if(CORTE(i))continue;const j=(i+1)%N;if(dseg(x,y,TX[i],TY[i],TX[j],TY[j])<HWA[i]+m)return true}}return false}
function cleanTrack(){let x0=1e9,y0=1e9;for(let i=0;i<N;i++){x0=Math.min(x0,TX[i]);y0=Math.min(y0,TY[i])}x0-=40;y0-=40;const c=new Map();
  for(let i=0;i<N;i++){const k=Math.floor((TX[i]-x0)/20)*100003+Math.floor((TY[i]-y0)/20);if(!c.has(k))c.set(k,[]);c.get(k).push(i)}TGRID={x0,y0,c};
  const PEO=/^(fan|stu|chair|fren)/,TRE=/^(tree|stop)/;
  for(let n=SPR.length-1;n>=0;n--){const q=SPR[n],im=String(q.img);if((PEO.test(im)&&onTrack(q.x,q.y,.6))||(TRE.test(im)&&onTrack(q.x,q.y,1.2)))SPR.splice(n,1)}
  for(let n=TREES.length-1;n>=0;n--)if(onTrack(TREES[n][0],TREES[n][1],1.2))TREES.splice(n,1);
  for(let n=FAC.length-1;n>=0;n--){const f=FAC[n];if(f.el||f.zb>2)continue;const ln=Math.hypot(f.x2-f.x1,f.y2-f.y1),m=Math.max(1,Math.ceil(ln));
    for(let t=0;t<=m;t++)if(onTrack(f.x1+(f.x2-f.x1)*t/m,f.y1+(f.y2-f.y1)*t/m,-.3)){FAC.splice(n,1);break}}
  // pedestres que andam pela calçada: marca onde a calçada (e o caminho para fora) não encosta em nenhum asfalto
  WOK=new Uint8Array(N*2);for(let i=0;i<N;i++)for(let sd=0;sd<2;sd++){const W=sd?WRA[i]:WLA[i],g=sd?1:-1;let ok=W-HWA[i]>=1.1;
    if(ok)for(const o of[-.5,2,4.5,7,9.5]){const p=ptAt(i*DS,g*(W+o));if(onTrack(p[0],p[1],.6)){ok=false;break}}WOK[i*2+sd]=ok?1:0}}
function goPick(){if(pick===LOADED){state='select';sfx('item');return}state='loading';musAntes(pick);sfx('item');
  ctx.fillStyle='#1d1b4a';ctx.fillRect(-OX,0,WL,448);txt('MONTANDO O CIRCUITO...',256,200,14,'#ffd23f','center');txt(CIRCS[pick].n,256,240,10,'#fff','center');
  setTimeout(async()=>{await loadCircuit(pick);state='select';snap()},40)}

async function boot(saved){
  if(saved&&saved.sel!=null){sel=saved.sel;cc=saved.cc??1}pick=saved&&saved.ci<CIRCS.length?(saved.ci|0):0;
  const ld=document.getElementById('load');
  try{await Promise.race([document.fonts.load('8px "Press Start 2P"'),new Promise(r=>setTimeout(r,2500))])}catch(e){}
  ld.textContent='Montando as ruas e os prédios...';await new Promise(r=>setTimeout(r,20));
  document.body.dataset.mode=MODES[CFG.mode];setQ(qual());SPRITES=makeArt();centroArt(SPRITES);await loadCircuit(pick);buildSky();buildBanner();fitW();
  ld.textContent='Pintando os karts...';await new Promise(r=>setTimeout(r,20));
  buildKarts();
  ld.remove();saveCfg();state='title';ttLink();{const q=new URLSearchParams(location.search).get('sala');if(q&&/^\d{4}$/.test(q)){state='net';if(!pf())pfAbre({titulo:'ONLINE · SEU PILOTO E SEU KART',botao:'ENTRAR NA SALA'},()=>netJoin(q),()=>{state='title'});else{netName=pf().u.toUpperCase();sel=pf().kart;netJoin(q)}}}snap();cv.focus();shutOthers();cv.addEventListener('pointerdown',wakeHere);requestAnimationFrame(frame)}
window.KG={get FANT(){return typeof FANT==='undefined'?null:FANT},get K(){return K},get sel(){return sel},get PODS(){return PODS},get PODX(){return PODX},get PODH(){return PODH},get PODC(){return PODC},get cam(){return cam},get CAMH(){return CAMH},get camE(){return camE},get camP(){return camP},get camL(){return camL},get H0(){return H0},get F(){return F},get CX(){return CX},get VH(){return VH},get VW(){return VW},get WL(){return WL},get Y0(){return Y0},get CIR(){return CIR},get CI(){return CI},get D(){return D},get L(){return L},get N(){return N},get DS(){return DS},get S0(){return S0},get P2P(){return P2P},get LF(){return LF},get LAPS(){return LAPS},get TX(){return TX},get TY(){return TY},get TNX(){return TNX},get TNY(){return TNY},get HWA(){return HWA},get WLA(){return WLA},get WRA(){return WRA},get TLA(){return TLA},get TRA(){return TRA},get ELV(){return ELV},get SLP(){return SLP},get HMP(){return HMP},get HV(){return HV},get DKL(){return DKL},get DKR(){return DKR},get FAC(){return FAC},get FARF(){return FARF},get SPR(){return SPR},get TREES(){return TREES},get PLACES(){return PLACES},get LM2(){return LM2},get BOXES(){return BOXES},get PEELS(){return PEELS},get SHOTS(){return SHOTS},get SPL(){return SPL},get XTRA(){return XTRA},get WALK(){return WALK},get WOK(){return WOK},get NWK(){return NWK},get KARTS(){return KARTS},get PL(){return PL},get state(){return state},get lightState(){return lightState},get time(){return time},get raceT(){return raceT},get paused(){return paused},get count(){return count},get DUSK(){return DUSK},get NW(){return NW},get WIN(){return WIN},get rainK(){return rainK},get RAIN(){return RAIN},get PUD(){return PUD},get NLT(){return NLT},get MALL(){return MALL},get TL(){return TL},get TCW(){return TCW},get TCH(){return TCH},get RES(){return RES},get BX0(){return BX0},get BY0(){return BY0},get GROUND(){return GROUND},get ledOrd(){return ledOrd},get LEDP(){return LEDP},get SPRITES(){return SPRITES},get KSPR(){return KSPR},get KF(){return KF},get CHARS(){return CHARS},get CTB(){return CTB},get EDG(){return EDG},get MODE(){return MODE},get cobK(){return cobK},get NF(){return NF},get MOONA(){return MOONA},get BRL(){return BRL},get BRV(){return BRV},get RS6(){return RS6},get POD(){return POD},get PODS(){return PODS},get TGRID(){return TGRID},standModel,elv,belv,hmp,elo,ptAt,idxOf,proj,onTrack,wetAt,tilt7,facCol,kartModel,mallWalk,mallPlane,stepNWK,drawBR,drawRS,rsPath,moonSpr,cobY,rnd,adiff,clamp,altN,dixN,CORTE,elvK,slpK,dvCena};
const h=window.claude?.hot;if(h?.ready)h.ready(boot);else boot(h?.data??{});
}
