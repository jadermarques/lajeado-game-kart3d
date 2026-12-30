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
