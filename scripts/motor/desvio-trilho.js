// Pista com dois caminhos: onde fica cada trilho. O resto está em desvio.js.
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
