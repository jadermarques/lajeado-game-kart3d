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

