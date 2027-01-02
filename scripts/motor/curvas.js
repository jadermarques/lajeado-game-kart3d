// Número de voltas, passo do tempo, carga das imagens e curvas suaves do traçado.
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

