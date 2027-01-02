// Medidas da tela, cores, sorteio e altura do chão (elevação, lomba, tubo).
const QRS=[1,2,.5],QNAME=['NORMAL','ALTA','LEVE'];// qualidade: 0 NORMAL, 1 ALTA, 2 LEVE (meia resolução)
let RS=1,CS=1,WL=512,VW=512,CX=256,OX=0;let VH=448,H0=156,F=360;const CAMD=8.0;let CAMH=3.0,camL=0;let RES=3;
let P2P=false,LF=1,HMP=null;let SLP=null,ELV=null,camE=0,Y0=H0,camP=0,lastR=0;
// altura do chão (m) num ponto s do circuito, para a lomba
let DKL=null,DKR=null,HV=null;
const smst=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const humpAt=s=>{if(CIR.tubo){const A=CIR.tubo.alt,n=A.length,q=(((s%L)+L)%L)/4,i=Math.floor(q)%n,f=q-Math.floor(q);return(A[i]*(1-f)+A[(i+1)%n]*f)/10}if(CIR.aereo){const A=CIR.aereo.alt,n=A.length,q=(((s%L)+L)%L)/4,i=Math.floor(q)%n,f=q-Math.floor(q);return(A[i]*(1-f)+A[(i+1)%n]*f)/10}let e=0;if(CIR.hump)for(const h of CIR.hump)e+=h[4]*smst(h[0],h[1],s)*(1-smst(h[2],h[3],s));return e};
const humpNear=s=>(!!CIR.hump&&CIR.hump.some(h=>s>h[0]-200&&s<h[3]+200))||(!!CIR.wide&&CIR.wide.some(h=>s>h[0]&&s<h[1]));
const tuboFech=s=>{if(!CIR.tubo)return false;s=((s%L)+L)%L;for(const q of CIR.tubo.tr)if(s>=q[0]&&s<q[1])return !q[2].aberto;return false};
function tuboAgua(k,vm0,dt){if(k.hz>0){return}const S=((k.s%L)+L)%L;let a=0;for(const q of CIR.tubo.tr)if(q[2].agua&&S>=q[0]+6&&S<q[1]-6)a=q[2].agua;if(!a){k.tba=0;return}
  const u=Math.abs(k.v)/vm0;k.v-=Math.sign(k.v)*Math.min(1,a/.16)*u*u*2.1*dt;if(!k.tba){k.tba=1;if(Math.abs(k.v)>5){splash(k,1);if(k===PL){sfx('agua');msg='ÁGUA NA TUBULAÇÃO';msgT=1.4}}}else if(Math.abs(k.v)>6&&Math.random()<dt*9)splash(k,1,.3)}
const elo=(x,y)=>{const p=proj(x,y,-1),e=elv(p.s);if(DKL){const h=HMP?hmp(p.s):e;if(h>.03&&(p.d>DKR[p.i]+.4||p.d<-DKL[p.i]-.4))return HMP?e-h:0;if(HMP&&h<-.03)return e-h}return e};
// HMP: só a altura do viaduto ou da ponte, separada do relevo (circuito com relevo e ponte juntos); belv = chão embaixo da ponte
const hmp=s=>{if(P2P)s=Math.max(0,Math.min(L-DS*1.01,s));const q=(((s%L)+L)%L)/DS,i=Math.floor(q)%N,f=q-Math.floor(q);return HMP[i]*(1-f)+HMP[(i+1)%N]*f},belv=s=>HMP?elv(s)-hmp(s):0;
const elv=s=>{if(P2P)s=Math.max(0,Math.min(L-DS*1.01,s));const q=(((s%L)+L)%L)/DS,i=Math.floor(q)%N,f=q-Math.floor(q);return ELV[i]*(1-f)+ELV[(i+1)%N]*f};
let HWA,WLA,WRA,TLA,TRA; // por amostra: meia largura do asfalto, parede real à esquerda/direita, tipo (0 prédio, 1 muro, 2 rua fechada)
