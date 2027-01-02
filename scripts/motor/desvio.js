// Pistas com BIFURCAÇÃO (pista 15, Dois Caminhos): a volta se divide em dois caminhos e junta de novo.
// Os dados vêm de D.dv = {nm, br:[[a,b,i0,i1]]} (circuitos/15-dois-caminhos/circuito.py). As amostras 0..nm-1 são a volta pela avenida, nm é a cópia
// da amostra 0 e depois vem um pedaço para cada atalho (amostras a..b), que sai da volta na amostra i0 e volta na i1.
// CENA (cena): na montagem do cenário a pista é a cadeia inteira de amostras, então rua, calçada, fachadas, árvores e gente
//   nascem também nos atalhos. Só não existe asfalto entre o fim de um pedaço e o começo do outro (DVC marca esses cortes).
// CORRIDA (corrida): cada kart anda ou na volta da avenida ou na volta do atalho. As duas têm o MESMO número de amostras: dentro da
//   bifurcação as do atalho ficam mais juntas, então a posição (s, prog) dos dois caminhos se compara direto, na proporção do
//   que falta para a junção. dvLiga(1) troca as listas da pista (TX, TY, HWA...) pelas do atalho e dvLiga(0) volta.
//   O jogador escolhe pelo volante, na boca da bifurcação; os rivais sorteiam a cada volta (CIR.dvp = chance do atalho).
//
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
function dvDe(k){if(!DV||!DV.ok)return;if(OBV)obLiga(obV(k));const f=dvFork(k.idx);
  if(!f){k.alt=k.sep=k.boca=0;k.dvk=-1;dvLiga(0);return}
  const j=k.idx-f.i0,livre=j<f.e0+4||j>f.e1-4,robo=k.ai||k===PL&&(k.fin||PERF&&PERF.auto);
  if(OBV)k.alt=CIR.obras.planos[OBL][f.q];
  else if(robo){const c=k.lap*4+f.q;if(k.dvk!==c){k.dvk=c;if(j<f.e0-6)k.alt=k.sim?0:rnd()<(CIR.dvp||[.4,.4])[f.q]?1:0;else if(livre)k.alt=dvOnde(k.x,k.y,k.idx,k.alt)}}
  else if(livre)k.alt=dvOnde(k.x,k.y,k.idx,k.alt);
  k.sep=k.alt&&f.sep[j]?1:0;k.boca=livre?1:0;k.dvq=f.q;dvLiga(k.alt|0)}
function elvK(k){if(!DV||!DV.ok)return elv(k.s);const d=DVON;dvLiga(k.alt|0);const e=elv(k.s);dvLiga(d);return e}
// inclinação da rua na direção em que o kart aponta
function slpK(k,i){const d=DVON;dvLiga(k.alt|0);const e=SLP[i]*Math.cos(adiff(k.a,Math.atan2(TNY[i],TNX[i])));dvLiga(d);return e}

