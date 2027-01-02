// Nivelamento das ruas do Kart 3D, por cima do relevo medido (relevos.js)
// o piso do shopping é plano: a pista lá dentro também (antes o asfalto furava o piso na entrada e o kart afundava 1 m na saída)
function relevosN(N,DS){const A=RELEVOS[CIR.id||CI+1];if(!A)return null;const o=new Array(N);for(let i=0;i<N;i++)o[i]=curva3D(A,i*DS/(P2P?10:N*DS/A.length),!P2P);return o}
// altura do tabuleiro sobre o leito do rio; fora das pontes vale a regra do jogo
PONTES3D[9]=PONTES3D[3].map(([a,b,T])=>[c9(a),c9(b),T]);function pontes3D(N,DS){if(!HMP)return;for(const [a,b,T] of PONTES3D[CI+1]||[])for(let i=0;i<N;i++){const s=i*DS;if(s<=a||s>=b){if(s>a-200&&s<b+200)HMP[i]=0;continue}HMP[i]=Math.max(0,curva3D(T,(s-a)/10,0)-ELV[i])}}
// Nivelamento das ruas do Kart 3D, por cima do relevo medido (relevos.js)
// o piso do shopping é plano: a pista lá dentro também (antes o asfalto furava o piso na entrada e o kart afundava 1 m na saída)
function pisoPlano(o,N,DS){if(o&&D.mall){const [a,b]=[D.mall[0]-3,D.mall[1]+3],z=o[Math.round((a+b)/2/DS)],R=60;for(let k=0;k<N;k++){const s=k*DS,x=Math.max(0,1-Math.max(0,a-s,s-b)/R);o[k]+=(z-o[k])*x*x*(3-2*x)}}
  return o}
// viaduto da BR-386 na Ponte de Ferro: subia 7 m em 24 m (43%); o aterro agora começa antes e a descida se junta ao morro do outro lado
// a altura da ponte (HMP) não muda, só o chão das cabeceiras, para não mexer nos guarda-corpos nem nas fachadas pintadas
function rampaBR(N,DS){if(!CIR.br||!HMP)return;const H=s=>{const i=Math.round(s/DS);return ELV[i]+HMP[i]};for(const [a,b] of[[1812,1936],[2004,2112]]){const A=H(a),B=H(b);for(let i=Math.ceil(a/DS);i<=b/DS;i++)ELV[i]=A+(B-A)*smst(a,b,i*DS)-HMP[i]}}
// onde a pista cruza ou encosta nela mesma no mesmo nível, os dois trechos passam na mesma altura (senão o asfalto de um cobre o kart no outro)
// a correção se dilui em 60 m; pistas lado a lado com canteiro de até 3 m contam; pontes (diferença grande) ficam como estão
function nivela3D(N,DS){const H=i=>ELV[i]+(HMP?HMP[i]:0),C=new Map(),K=(x,y)=>Math.floor(x/16)*8192+Math.floor(y/16),par=new Int32Array(N).fill(-1);
  for(let i=0;i<N;i++){const k=K(TX[i],TY[i]);if(!C.has(k))C.set(k,[]);C.get(k).push(i)}
  for(let i=0;i<N;i++){let m=1e9;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const j of C.get(K(TX[i]+a*16,TY[i]+b*16))||[]){const di=Math.abs(i-j);if((P2P?di:Math.min(di,N-di))<=40)continue;const d=Math.hypot(TX[i]-TX[j],TY[i]-TY[j]);if(d<HWA[i]+HWA[j]+3&&d<m&&Math.abs(H(i)-H(j))<1.6){m=d;par[i]=j}}}
  const e=Float64Array.from({length:N},(_,i)=>H(i));for(let n=0;n<60;n++)for(let i=0;i<N;i++){const j=par[i];if(j>=0)e[i]=e[j]=(e[i]+e[j])/2}
  for(let i=0;i<N;i++)if(par[i]>=0&&i>par[i])e[i]+=.02; // 2 cm: o asfalto da segunda passagem fica por cima, sem piscar
  const T=new Float64Array(N),W=new Float64Array(N),D0=i=>e[i]-H(i),R=Math.round(60/DS),M=P2P?N:3*N;for(const s of[1,-1]){let u=-1,q=1e9;for(let k=0;k<M;k++){const i=s>0?k%N:(M-1-k)%N;if(par[i]>=0){u=i;q=0}else q++;if(k<M-N||u<0||par[i]>=0||q>R)continue;const w=1-q/R;T[i]+=D0(u)*w;W[i]+=w}}
  for(let i=0;i<N;i++)if(par[i]>=0)T[i]=D0(i);else if(W[i]>1)T[i]/=W[i];
  const V=Math.round(10/DS);for(let n=0;n<3;n++){const A=T.slice();for(let i=0;i<N;i++){let a=0,c=0;for(let k=-V;k<=V;k++){const j=P2P?i+k:(i+k+N)%N;if(j>=0&&j<N){a+=A[j];c++}}T[i]=a/c}}
  for(let n=0;n<12;n++){for(let i=0;i<N;i++){const j=par[i];if(j<0||i<j)continue;const d=(ELV[i]+T[i]-ELV[j]-T[j]+(HMP?HMP[i]-HMP[j]:0)-.02)/2;T[i]-=d;T[j]+=d}if(n<11){const A=T.slice();for(let i=1;i<N-1;i++)T[i]=(A[i-1]+2*A[i]+A[i+1])/4}}
  for(let i=0;i<N;i++)ELV[i]+=T[i];for(let i=0;i<N;i++)SLP[i]=(ELV[(i+1)%N]-ELV[i])/DS;if(P2P)SLP[N-1]=SLP[N-2]}
