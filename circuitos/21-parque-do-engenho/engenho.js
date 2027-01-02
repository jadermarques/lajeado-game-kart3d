// Só no Kart 3D (pista 21, Parque do Engenho): piso de trilha e os sons do parque.
// PISO: a brita e o chão batido do parque são compactados: seguram mais que o saibro das outras pistas (o resto é igual).
// SOM: a água que ainda cai no velho engenho (mais alta quanto mais perto da roda), passarinhos da mata, patos no lago e o bater de
//   asas quando o bando levanta voo na frente do kart. engenho.js (raiz) avisa o que acontece na cena por window.LBKENG.
//   Nada aqui mexe na corrida: os patos saem sempre antes e nunca ficam no caminho.
const CODIGO = `
// ---- parque do engenho (circuitos/21-parque-do-engenho/engenho.js)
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
`;
module.exports = (s, troca) => {
  s = troca(s, '// ---------------------------------------------------------------- recordes (guardados', CODIGO + '// ---------------------------------------------------------------- recordes (guardados');
  s = troca(s, 'function engine(){if(!AC||!engG)return;', 'function engine(){if(!AC||!engG)return;engSom();');
  s = troca(s, '(gv?.9:1)*(k.aq>0?.5:1)', '(gv?(CIR.parque?.97:.9):1)*(k.aq>0?.5:1)');
  s = troca(s, '(gv?.5:1)*(k.aq>0?.12:1)', '(gv?(CIR.parque?.82:.5):1)*(k.aq>0?.12:1)');
  return s;
};
