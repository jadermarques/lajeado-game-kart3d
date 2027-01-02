// Só no Kart 3D (pista 18, Noite na Mata): o bicho que atravessa a pista, o rugido e os sons da noite.
// CIR.susto = [[de, até]]: trechos de mata fechada onde o bicho pode sair. A cada volta são sorteados os lugares (um ou dois
//   por volta, nunca o mesmo ponto), para o jogador não decorar. Nada é escrito na tela: a surpresa é o susto.
// O bicho é só susto: não bate no kart nem muda a física, e os rivais não reagem a ele. Ele sai da mata quando o kart do
//   jogador está chegando, de modo que o pulo passa bem na frente da câmera. SUSTO.at guarda o pulo em andamento
//   ({s, sd, t, v}) e mata.js (raiz) desenha o animal, os olhos e o tranco da câmera a partir dele.
// SOM: rugido rouco no pulo, um acorde seco de susto, e ao longo da pista grilos, coruja e galho quebrando (só na mata).
const CODIGO = `
// ---- noite na mata: bicho que atravessa a pista (circuitos/18-noite-na-mata/susto.js)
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
`;
module.exports = (s, troca) => {
  s = troca(s, '// ---------------------------------------------------------------- recordes (guardados', CODIGO + '// ---------------------------------------------------------------- recordes (guardados');
  s = troca(s, 'if(CIR.flut)rioPuxa(k,dt);', 'if(CIR.flut)rioPuxa(k,dt);if(CIR.susto&&k===PL)sustoPasso(dt);');
  return s;
};
