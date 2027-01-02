// O traçado da pista: amostras, larguras, linha ideal dos rivais e onde um ponto cai na pista.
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

