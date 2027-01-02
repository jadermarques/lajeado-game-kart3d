// Pistas com BIFURCAÇÃO (pista 15, Dois Caminhos): a volta se divide em dois caminhos e junta de novo.
// Os dados vêm de D.dv = {nm, br:[[a,b,i0,i1]]} (circuitos/15-dois-caminhos/circuito.py). As amostras 0..nm-1 são a volta pela avenida, nm é a cópia
// da amostra 0 e depois vem um pedaço para cada atalho (amostras a..b), que sai da volta na amostra i0 e volta na i1.
// CENA (cena): na montagem do cenário a pista é a cadeia inteira de amostras, então rua, calçada, fachadas, árvores e gente
//   nascem também nos atalhos. Só não existe asfalto entre o fim de um pedaço e o começo do outro (DVC marca esses cortes).
// CORRIDA (corrida): cada kart anda ou na volta da avenida ou na volta do atalho. As duas têm o MESMO número de amostras: dentro da
//   bifurcação as do atalho ficam mais juntas, então a posição (s, prog) dos dois caminhos se compara direto, na proporção do
//   que falta para a junção. dvLiga(1) troca as listas da pista (TX, TY, HWA...) pelas do atalho e dvLiga(0) volta.
//   O jogador escolhe pelo volante, na boca da bifurcação; os rivais sorteiam a cada volta (CIR.dvp = chance do atalho).
// Mudou aqui: rodar monta.js.
const CENA = `
// ---- pista com bifurcação (scripts/motor/desvio.js)
let DV=null,DVC=null,DVON=0,DVM=null,DVA=null,DVNT=0;
const CORTE=i=>P2P&&i===N-1||DVC!==null&&DVC[i]===1;
const dvPed=i=>{if(i<=DV.nm)return -1;for(let q=0;q<DV.br.length;q++)if(i<=DV.br[q][1])return q;return -1};
const dixN=(i,j)=>{const d=Math.abs(i-j);if(!DV||DV.ok)return P2P?d:Math.min(d,N-d);const a=dvPed(i);return a!==dvPed(j)?1e6:a<0?Math.min(d,DV.nm-d):d};
function dvTrilho(){DV=DVC=DVM=DVA=null;DVON=0;if(!D.dv)return;DV={nm:D.dv.nm,br:D.dv.br,ok:0};DVNT=N;DVC=new Uint8Array(N);DVC[DV.nm]=1;for(const b of DV.br)DVC[b[1]]=1;
  const viz=(i,o)=>{const p=dvPed(i);if(p<0)return((i+o)%DV.nm+DV.nm)%DV.nm;return clamp(i+o,DV.br[p][0],DV.br[p][1])};
  for(let i=0;i<N;i++){const a=viz(i,-1),b=viz(i,1),x=TX[b]-TX[a],y=TY[b]-TY[a],l=Math.hypot(x,y)||1;TNX[i]=x/l;TNY[i]=y/l}
  for(let i=0;i<N;i++){const a=viz(i,-4),b=viz(i,4);K[i]=adiff(Math.atan2(TNY[b],TNX[b]),Math.atan2(TNY[a],TNX[a]))/(8*DS)}}
function dvRampa(){if(DV)for(let i=0;i<N;i++)if(DVC[i])SLP[i]=i?SLP[i-1]:0}
`;
const CORRIDA = `
// ---- corrida nos dois caminhos (scripts/motor/desvio.js)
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
function dvDe(k){if(!DV||!DV.ok)return;const f=dvFork(k.idx);
  if(!f){k.alt=k.sep=k.boca=0;k.dvk=-1;dvLiga(0);return}
  const j=k.idx-f.i0,livre=j<f.e0+4||j>f.e1-4,robo=k.ai||k===PL&&(k.fin||PERF&&PERF.auto);
  if(robo){const c=k.lap*4+f.q;if(k.dvk!==c){k.dvk=c;if(j<f.e0-6)k.alt=k.sim?0:rnd()<(CIR.dvp||[.4,.4])[f.q]?1:0;else if(livre)k.alt=dvOnde(k.x,k.y,k.idx,k.alt)}}
  else if(livre)k.alt=dvOnde(k.x,k.y,k.idx,k.alt);
  k.sep=k.alt&&f.sep[j]?1:0;k.boca=livre?1:0;k.dvq=f.q;dvLiga(k.alt|0)}
function elvK(k){if(!DV||!DV.ok)return elv(k.s);const d=DVON;dvLiga(k.alt|0);const e=elv(k.s);dvLiga(d);return e}
// inclinação da rua na direção em que o kart aponta
function slpK(k,i){const d=DVON;dvLiga(k.alt|0);const e=SLP[i]*Math.cos(adiff(k.a,Math.atan2(TNY[i],TNX[i])));dvLiga(d);return e}
`;
const cena = (s, troca) => {
  s = troca(s, 'function buildTrack(){', CENA + 'function buildTrack(){DV=DVC=null;DVON=0;');
  s = troca(s, '  L=N*DS;LF=P2P?D.fin-D.s0:L;', '  dvTrilho();L=N*DS;LF=P2P?D.fin-D.s0:L;');
  s = troca(s, 'if(P2P&&i===N-1)continue;', 'if(CORTE(i))continue;', 2);
  s = troca(s, 'j=P2P&&i===N-1?i:(i+1)%N,f=s/DS', 'j=CORTE(i)?i:(i+1)%N,f=s/DS');
  s = troca(s, 'for(let i=0;i<(P2P?N-1:N);i++)if(near(i,40))ids.push(i);', 'for(let i=0;i<(P2P?N-1:N);i++)if(near(i,40)&&!CORTE(i))ids.push(i);');
  s = troca(s, 'const j=i%N;if(!cond(j)||!near(j,30)', 'const j=i%N;if(DVC&&i&&DVC[i-1])flush();if(!cond(j)||!near(j,30)');
  s = troca(s, 'for(let i=0;i<(P2P?N-1:N);i++){const j=(i+1)%N;\n', 'for(let i=0;i<(P2P?N-1:N);i++){if(CORTE(i))continue;const j=(i+1)%N;\n');
  s = troca(s, 'const di=Math.min(Math.abs(i-j),N-Math.abs(i-j));', 'const di=dixN(i,j);', 2);
  s = troca(s, 'if(XP.some(([a,b])=>a!==i&&Math.abs(a-i)<6', 'if(DV)continue;if(XP.some(([a,b])=>a!==i&&Math.abs(a-i)<6');
  // relevo já vem pronto dos dados, com a mesma cota nas junções
  s = troca(s, 'else D.elv=pisoPlano(relevosN(N,DS),N,DS)||D.elv;', 'else if(!DV)D.elv=pisoPlano(relevosN(N,DS),N,DS)||D.elv;');
  s = troca(s, 'if(D.elv)nivela3D(N,DS);', 'if(D.elv&&!DV)nivela3D(N,DS);dvRampa();');
  return s;
};
const corrida = (s, troca) => {
  s = troca(s, '// ---------------------------------------------------------------- recordes (guardados', CORRIDA + '// ---------------------------------------------------------------- recordes (guardados');
  s = troca(s, 'LOADED=ci}', 'dvPronto();LOADED=ci}');
  s = troca(s, 'for(const k of KARTS){let inp;if(k.dq)continue;', 'for(const k of KARTS){let inp;if(k.dq)continue;dvDe(k);');
  s = troca(s, '  // kart x kart\n', '  dvLiga(0);\n  // kart x kart\n');
  s = troca(s, '  // contramão\n', '  dvLiga(PL.alt|0);\n  // contramão\n');
  s = troca(s, 'updCam(dt);engine()}', 'dvLiga(0);updCam(dt);engine()}');
  s = troca(s, '{k.rub=1;const inp=aiInput(k,DT);physics(k,inp,DT);S.t+=DT;', '{k.rub=1;dvDe(k);const inp=aiInput(k,DT);physics(k,inp,DT);S.t+=DT;');
  s = troca(s, '}}finally{KARTS=sv}', '}}finally{KARTS=sv;dvLiga(0)}');
  s = troca(s, 'if(ds>0&&ds<12&&Math.abs(o.d-k.d)<2.2)', 'if(ds>0&&ds<12&&Math.abs(o.d-k.d)<2.2&&dvJ(o,k))');
  s = troca(s, 'Math.abs(o.d-k.d)<1.7&&o.v>vth*.8', 'Math.abs(o.d-k.d)<1.7&&dvJ(o,k)&&o.v>vth*.8');
  s = troca(s, 'const pr=proj(k.x,k.y,k.idx);const off=Math.abs(pr.d)>HWA[pr.i]+.4;', 'const pr=proj(k.x,k.y,k.idx);const off=Math.abs(pr.d)>HWA[pr.i]+.4&&!k.boca;');
  s = troca(s, 'if(CIR.hw2&&HWA[pr.i]>6.5&&!off)vmax*=1.06;', 'if(CIR.hw2&&HWA[pr.i]>6.5&&!off)vmax*=1.06;if(k.sep&&CIR.dvv)vmax*=CIR.dvv[k.dvq][cc];');
  // as amostras do atalho ficam mais juntas: a distância de freada é a de verdade
  s = troca(s, '*(1-(k.sd??1)))*s))}', '*(1-(k.sd??1)))*s*(k.alt?spc:1)))}');
  s = troca(s, 'const onGrv=s=>!!(CIR&&CIR.gravel)&&CIR.gravel.some(q=>s>=q[0]&&s<q[1]);', 'const onGrv=s=>{if(!CIR||!CIR.gravel)return false;s=dvS(s);return CIR.gravel.some(q=>s>=q[0]&&s<q[1])};');
  s = troca(s, 'const s0=((PL.s%L)+L)%L;return s0>=a&&s0<b', 'const s0=dvS(((PL.s%L)+L)%L);return s0>=a&&s0<b');
  s = troca(s, 'function clima3D(){', 'function clima3D(){dvLiga(PL?PL.alt|0:0);try{climaC()}finally{dvLiga(0)}}\nfunction climaC(){'); // altura da câmera
  s = troca(s, 'function hud(){', 'function hud(){dvLiga(PL?PL.alt|0:0);try{hudC()}finally{dvLiga(0)}}\nfunction hudC(){');
  // mapa pequeno: os atalhos também
  s = troca(s, 'if(!P2P)ctx.closePath();', "if(!P2P)ctx.closePath();if(DV&&DV.ok)for(const [a,b] of DV.br)for(let i=a;i<=b;i+=3){const x=(TX[i]-m.x0)*m.sc,y=(TY[i]-m.y0)*m.sc;i>a?ctx.lineTo(x,y):ctx.moveTo(x,y)}");
  // fantasma: guarda por onde passou (300 m somados ao desvio lateral = estava no atalho)
  s = troca(s, 'Math.round(PL.d*10));', 'Math.round(PL.d*10)+(PL.alt?3000:0));');
  s = troca(s, 'dd=(g[2*i+3]-g[2*i+1])/10,p=g[2*i]/10+dp*u,d=g[2*i+1]/10+dd*u,q=ptAt(S0+p,d);',
    'al=g[2*i+1]>1500?1:0,b0=g[2*i+1]-3000*al,b1=g[2*i+3]>1500?g[2*i+3]-3000:g[2*i+3],dd=(b1-b0)/10,p=g[2*i]/10+dp*u,d=b0/10+dd*u;FANT.alt=al;dvLiga(al);const q=ptAt(S0+p,d);dvLiga(0);');
  s = troca(s, 'if(s.fin&&!k.fin)k.fin=s.fin;const pr=proj(k.x,k.y,k.idx);', 'if(s.fin&&!k.fin)k.fin=s.fin;dvDe(k);const pr=proj(k.x,k.y,k.idx);');
  // bateu no canto entre os dois caminhos: o kart vira aos poucos para o caminho em que está, em vez de ficar parado de frente para a parede
  s = troca(s, '    // só perde velocidade quem vai contra a parede;', "    if(k.boca&&k.v>-.5){const da=adiff(Math.atan2(TNY[p.i],TNX[p.i]),k.a);if(Math.abs(da)<2.2){const g=clamp(da,-3.2*dt,3.2*dt);k.a+=g;k.m+=g}}\n    // só perde velocidade quem vai contra a parede;");
  return s;
};
module.exports = corrida; module.exports.cena = cena;
