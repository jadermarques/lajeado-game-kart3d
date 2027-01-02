// Trilha do circuito 26 (Lajeado 2075): eletrônica de hoje (house melódico / future bass) em si menor, 126 bpm, composição original.
// Não usa os timbres de videogame das outras trilhas: tem vozes próprias, feitas aqui, com filtro que abre e fecha, acordes de serra
// empilhada (supersaw) que "respiram" com o bumbo (sidechain), subgrave, sala com reverberação e uma voz sintética que desliza de nota em nota.
// Forma de 32 compassos: A (clima, arpejo filtrado) · subida (caixa que acelera e chiado que sobe) · queda (acordes cheios e voz) · queda 2 (com oitava e arpejo aberto).
const PG26={c:[[59,62,66,69],[55,59,62,66],[57,62,66,69],[57,61,64,69]],b:[35,31,38,33],
  A:[[[0,78,6],[6,76,2],[8,74,8]],[[0,74,4],[4,71,4],[8,74,6],[14,76,2]],[[0,78,6],[6,81,2],[8,78,8]],[[0,76,6],[6,73,4],[10,76,6]],
     [[0,78,6],[6,76,2],[8,74,8]],[[0,74,4],[4,79,4],[8,78,6],[14,76,2]],[[0,74,8],[8,78,4],[12,81,4]],[[0,81,10],[12,83,4]]],
  B:[[[0,83,3],[3,81,3],[6,78,4],[10,81,2],[12,83,4]],[[0,86,3],[3,83,3],[6,79,6],[12,83,4]],[[0,85,3],[3,81,3],[6,78,4],[10,81,2],[12,86,4]],[[0,88,6],[6,85,4],[10,81,6]],
     [[0,83,3],[3,81,3],[6,78,4],[10,81,2],[12,83,4]],[[0,86,3],[3,83,3],[6,91,6],[12,90,4]],[[0,90,3],[3,86,3],[6,85,4],[10,81,2],[12,86,4]],[[0,85,8],[8,83,8]]]};
function f26Sala(){const X=MU.ac;if(MU.s26&&MU.s26.ac===X)return MU.s26;const n=X.sampleRate*2.4|0,b=X.createBuffer(2,n,X.sampleRate);
  for(let c=0;c<2;c++){const a=b.getChannelData(c);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.6)*(i<400?i/400:1)}
  const cv=X.createConvolver(),e=X.createGain(),h=X.createBiquadFilter();cv.buffer=b;e.gain.value=1;h.type='highpass';h.frequency.value=260;e.connect(h);h.connect(cv);const s=X.createGain();s.gain.value=.55;cv.connect(s);s.connect(MU.bus);
  return MU.s26={ac:X,e,ult:0}}
// ganho que afunda em cada tempo (o bumbo "empurra" o resto) entre t e t+d
function f26Bomba(g,v,t,d,bt,fundo){g.gain.setValueAtTime(v*fundo,t);for(let u=t;u<t+d-.01;u+=bt){g.gain.setValueAtTime(v*fundo,u);g.gain.linearRampToValueAtTime(v,u+bt*.55)}g.gain.setTargetAtTime(0,t+d,.05)}
function f26Serra(ns,t,d,v,c0,c1,bt,fundo,sala){const X=MU.ac,f=X.createBiquadFilter(),g=X.createGain();f.type='lowpass';f.Q.value=1.2;f.frequency.setValueAtTime(c0,t);f.frequency.exponentialRampToValueAtTime(c1,t+d);
  for(const m of ns)for(const dt of[-13,0,12]){const o=X.createOscillator();o.type='sawtooth';o.frequency.value=440*Math.pow(2,(m-69)/12);o.detune.value=dt+(Math.random()*4-2);o.connect(f);o.start(t);o.stop(t+d+.3)}
  f.connect(g);if(bt)f26Bomba(g,v,t,d,bt,fundo);else{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.5,d*.3));g.gain.setTargetAtTime(0,t+d,.12)}g.connect(MU.bus);if(sala)g.connect(f26Sala().e)}
function f26Sub(m,t,d,v,bt){const X=MU.ac,o=X.createOscillator(),o2=X.createOscillator(),f=X.createBiquadFilter(),g=X.createGain(),fq=440*Math.pow(2,(m-69)/12);o.type='sine';o.frequency.value=fq;o2.type='sawtooth';o2.frequency.value=fq*2;
  const g2=X.createGain();g2.gain.value=.22;f.type='lowpass';f.frequency.value=420;o2.connect(g2);g2.connect(f);o.connect(f);f.connect(g);if(bt)f26Bomba(g,v,t,d,bt,.12);else{g.gain.setValueAtTime(v,t);g.gain.setTargetAtTime(0,t+d,.04)}g.connect(MU.bus);o.start(t);o2.start(t);o.stop(t+d+.2);o2.stop(t+d+.2)}
function f26Pluck(m,t,v,c,sala){const X=MU.ac,o=X.createOscillator(),f=X.createBiquadFilter(),g=X.createGain();o.type='sawtooth';o.frequency.value=440*Math.pow(2,(m-69)/12);f.type='lowpass';f.Q.value=5;f.frequency.setValueAtTime(c,t);f.frequency.exponentialRampToValueAtTime(260,t+.22);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0008,t+.32);o.connect(f);f.connect(g);g.connect(MU.bus);g.connect(MU.send);if(sala)g.connect(f26Sala().e);o.start(t);o.stop(t+.36)}
// voz sintética: serra por dois formantes de vogal, deslizando da nota anterior
function f26Voz(m,t,d,v){const X=MU.ac,S=f26Sala(),o=X.createOscillator(),o2=X.createOscillator(),g=X.createGain(),fq=440*Math.pow(2,(m-69)/12),de=S.ult&&Math.abs(S.ult-m)<13?440*Math.pow(2,(S.ult-69)/12):fq;S.ult=m;
  o.type='sawtooth';o2.type='square';for(const q of[o,o2]){q.frequency.setValueAtTime(de,t);q.frequency.exponentialRampToValueAtTime(fq,t+.07)}o2.detune.value=7;
  const l=X.createOscillator(),lg=X.createGain();l.frequency.value=5.4;lg.gain.setValueAtTime(0,t+.18);lg.gain.linearRampToValueAtTime(14,t+.45);l.connect(lg);lg.connect(o.detune);lg.connect(o2.detune);l.start(t);l.stop(t+d+.2);
  for(const [fc,q,a] of [[760,5,1],[1250,7,.7],[2700,6,.35]]){const f=X.createBiquadFilter(),a2=X.createGain();f.type='bandpass';f.frequency.setValueAtTime(fc*.8,t);f.frequency.linearRampToValueAtTime(fc*1.12,t+Math.min(d,.5));f.Q.value=q;a2.gain.value=a;o.connect(f);o2.connect(f);f.connect(a2);a2.connect(g)}
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.03);g.gain.setTargetAtTime(v*.75,t+.05,.2);g.gain.setTargetAtTime(0,t+d,.05);g.connect(MU.bus);g.connect(MU.send);g.connect(S.e);o.start(t);o2.start(t);o.stop(t+d+.25);o2.stop(t+d+.25)}
function f26Bumbo(t,v){const X=MU.ac,o=X.createOscillator(),g=X.createGain();o.frequency.setValueAtTime(170,t);o.frequency.exponentialRampToValueAtTime(46,t+.09);o.frequency.exponentialRampToValueAtTime(38,t+.3);
  g.gain.setValueAtTime(v,t);g.gain.setTargetAtTime(v*.8,t+.01,.05);g.gain.exponentialRampToValueAtTime(.001,t+.36);o.connect(g);g.connect(MU.bus);o.start(t);o.stop(t+.4);mNoise(t,v*.25,3000,.006)}
function f26Sobe(t,d,v){const X=MU.ac,s=X.createBufferSource(),f=X.createBiquadFilter(),g=X.createGain();s.buffer=MU.nz;s.loop=true;f.type='bandpass';f.Q.value=1.4;f.frequency.setValueAtTime(400,t);f.frequency.exponentialRampToValueAtTime(9000,t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d);g.gain.setTargetAtTime(0,t+d,.02);s.connect(f);f.connect(g);g.connect(MU.bus);g.connect(f26Sala().e);s.start(t);s.stop(t+d+.2)}
function stFuturo(T,s,t,sp){const j=s%512,bar=j>>4,i=j&15,sec=bar>>3,b8=bar%8,hot=MU.press,tp=MU.tp,k=b8%4,ch=PG26.c[k],bs=PG26.b[k]+tp,bt=sp*4,queda=sec>=2,sobe=sec===1,fim=sobe&&b8>=6;
  // bateria: bumbo nos quatro tempos (some no fim da subida), palma no 2 e no 4, chimbal no contratempo, caixa que acelera antes da queda
  if(!fim&&i%4===0&&(queda||sobe||hot||i%8===0))f26Bumbo(t,queda?.3:.22);
  if(!fim&&(i===4||i===12)&&(queda||sobe||b8>=4))mClap(t,queda?.075:.05);
  if(i%4===2)mNoise(t,queda?.04:.026,8500,.045);if(queda&&i%2===1)mNoise(t,.012,10500,.018);if((queda||hot)&&i===15)mNoise(t,.03,7000,.11);
  if(sobe&&b8>=4){const passo=b8<6?4:b8<7?2:1;if(i%passo===0)mSnare(t,.035+(b8-4)*.018+(i/16)*.02)}
  if(sobe&&b8===6&&i===0)f26Sobe(t,sp*32,.07);if((sec===0||sec===2)&&b8===0&&i===0)mNoise(t,.06,3000,1.3,3.5);
  // subgrave: nota longa que respira com o bumbo; na queda, um empurrão de oitava no fim do compasso
  if(i===0&&!fim)f26Sub(bs+(bs<33?12:0),t,sp*(queda?13.5:15.5),queda?.26:sobe?.2:.13,queda||sobe?bt:0);
  if(queda&&i===14)f26Sub(bs+12,t,sp*1.8,.2,0);
  // acordes: serra empilhada com filtro; fechado e parado no começo, abrindo na subida, cheio e pulsando na queda
  if(i===0){const c=ch.map(m=>m+tp);
    if(sec===0)f26Serra(c,t,sp*16,.014,500,b8>=4?1500:900,0,0,1);
    else if(sobe)f26Serra(c,t,sp*16,.016,700+b8*330,1100+b8*520,bt,.45,1);
    else f26Serra(sec===3?c.concat(c[0]+12):c,t,sp*15.6,.02,4200,2600,bt,.16,1)}
  // arpejo de notas curtas com eco: grave e abafado no começo, brilhante na queda
  {const o=[0,2,1,3,2,1,3,2][i%8],m=ch[o]+tp+(i>=8?12:0),c=sec===0?900+b8*160:sobe?1500+b8*420:sec===3?5200:3600;
    if(sec===0?(i%2===0||b8>=4):sobe?true:(sec===3||i%4!==0))f26Pluck(m+12,t,queda?.034:.04,c,sec!==2)}
  // voz: tema calmo em A e na subida, refrão mais alto na queda (dobrado uma oitava abaixo na segunda)
  if(!fim)for(const [st,m,h] of (queda?PG26.B:PG26.A)[b8])if(st===i&&(sec!==0||b8>=4||h>=6)){
    f26Voz(m+tp,t,sp*h*.93,queda?.05:.038);if(sec===3||hot&&queda)mNote(m-12+tp,t,sp*h*.85,'tri',.04,{sus:.6,send:1})}}

MTRS.push({n:'LAJEADO 2075',bpm:126,k:71,b:47,step:stFuturo,p:'0m 8M 3M 10M',L:'7 - - - - - 5 - 3 - - - - - - -|3 - - - 0 - - - 3 - - - - - 5 -|7 - - - - - 10 - 7 - - - - - - -|5 - - - - - 2 - - - 5 - - - - -'});
