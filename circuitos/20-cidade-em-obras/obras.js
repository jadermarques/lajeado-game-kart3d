// Pista 20, Cidade em Obras: a obra muda de lugar a cada volta (CIR.obras, feito em circuitos/20-cidade-em-obras/circuito.js).
//   planos[volta][desvio] = 0 segue pela rua principal (desvio fechado), 1 a rua principal está fechada e a corrida vai pelo desvio.
//   z[volta] = lista de obras no meio da rua:
//     {t:'f',a,b,l}  meia pista fechada de a até b metros; l = lado fechado (-1 esquerda, 1 direita)
//     {t:'i',a,b,w}  ilha no meio da rua, com w metros para cada lado do eixo: dá para passar pelos dois lados
//     {t:'r',s}      chapa de aço sobre a vala, com rampa: quem vem rápido salta
// Cada kart usa a obra da volta em que ELE está, então não há troca no meio da corrida nem diferença entre os aparelhos na sala online.
// OBV[volta] = [listas da rua principal, listas do desvio] (as mesmas de scripts/motor/desvio.js, com muro e traçado ideal próprios).
// O desenho (barreiras, máquinas, operários) é canteiro.js, que lê window.LBKOB. Mudou aqui: rodar monta.js.
const CODIGO = `
// ---- obras que mudam a cada volta (circuitos/20-cidade-em-obras/obras.js)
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
`;
module.exports = (s, troca) => {
  s = troca(s, '// ---------------------------------------------------------------- recordes (guardados', CODIGO + '// ---------------------------------------------------------------- recordes (guardados');
  s = troca(s, 'dvPronto();LOADED=ci}', 'dvPronto();obPronto();LOADED=ci}');
  // traçado ideal com limites próprios (nas outras pistas OBG é nulo e a conta é a de sempre)
  s = troca(s, 'const lim=new Float32Array(n);', 'const lim=new Float32Array(n),oL=i=>OBG?OBG.lo[i]:-lim[i],oH=i=>OBG?OBG.hi[i]:lim[i];');
  s = troca(s, 'v<-lim[i]?-lim[i]:v>lim[i]?lim[i]:v', 'v<oL(i)?oL(i):v>oH(i)?oH(i):v', 2);
  s = troca(s, 'if(d<-lim[i]||d>lim[i])continue;', 'if(d<oL(i)||d>oH(i))continue;');
  // cada kart na obra da sua volta
  s = troca(s, 'function dvDe(k){if(!DV||!DV.ok)return;', 'function dvDe(k){if(!DV||!DV.ok)return;if(OBV)obLiga(obV(k));');
  s = troca(s, '  if(robo){const c=k.lap*4+f.q;', '  if(OBV)k.alt=CIR.obras.planos[OBL][f.q];\n  else if(robo){const c=k.lap*4+f.q;');
  s = troca(s, '  dvLiga(0);\n  // kart x kart\n', '  obLiga(obV(PL));dvLiga(0);\n  // kart x kart\n');
  s = troca(s, '}}finally{KARTS=sv;dvLiga(0)}', '}}finally{KARTS=sv;obLiga(obV(PL));dvLiga(0)}');
  s = troca(s, '  for(const t of TREES){const dx=k.x-t[0],', '  if(OBV){obBate(k,p);obRampa(k)}\n  for(const t of TREES){const dx=k.x-t[0],');
  s = troca(s, 'const t2=ptAt(k.s+(TFD?Math.min(la,9+k.v*.3):la),ER&&!TFD?ER*(hw+7):TFD?TFD.d:rvD(k,RL[ja],dodge,hw));', 'const t2=ptAt(k.s+(TFD?Math.min(la,9+k.v*.3):la),ER&&!TFD?ER*(hw+7):TFD?TFD.d:obD(k,ja,rvD(k,RL[ja],dodge,hw)));');
  s = troca(s, 'function engine(){if(!AC||!engG)return;', 'function engine(){if(!AC||!engG)return;obSom();');
  return s;
};
