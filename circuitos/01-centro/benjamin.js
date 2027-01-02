// ===== Benjamin Constant com três pistas em toda a extensão (só no Kart 3D) =====
// Onde a rua do Kart era mais estreita, o asfalto alarga e a calçada, as paredes e os prédios recuam juntos.
const BENJA={ini:0,fim:534,pista:6.05,calc:2.15,recuo:[[1,424.5,456,3.2],[1,456,477.8,.3],[1,477.8,499,1.8],[-1,353,431,.7],[-1,474,493,.7]],paradas:[58,264,406]};
function benjaRecuo(s,sd){for(const r of BENJA.recuo)if(r[0]===sd&&s>=r[1]&&s<r[2])return r[3];return 0}
function benjaLarga(){if(!Q3.on())return;
  // sem mureta na frente da Benoit e da Essência
  for(const [a,b]of[[386,399],[1395,1405]])for(let i=a/DS|0;i*DS<=b;i++)if(TRA[i]===1)TRA[i]=0;
  for(let i=0;i<N;i++){const s=i*DS;if(s>BENJA.fim)break;
  const k=Math.min(1,s/12,(BENJA.fim-s)/10),h=Math.max(HWA[i],HWA[i]+(BENJA.pista-HWA[i])*k);HWA[i]=h;
  WLA[i]=Math.max(WLA[i]+benjaRecuo(s,-1),h+BENJA.calc*Math.max(.8,k));WRA[i]=Math.max(WRA[i]+benjaRecuo(s,1),h+BENJA.calc*Math.max(.8,k));
  for(const p of BENJA.paradas)if(Math.abs(s-p)<5){WRA[i]=Math.min(WRA[i],h+BENJA.calc+.1);TRA[i]=0}}}
// prédio inteiro recua junto, sem entortar
function benjaCaixas(B){if(!Q3.on())return;for(let i=B.length-1;i>=0;i--){const b=B[i];
    // sai a parada pintada (agora é um abrigo em 3D) e as torres inventadas no fim das ruas (agora o horizonte é o do mapa)
    if(b.art==='stop'||b.far||b.s0===undefined&&b.h>=30){B.splice(i,1);continue}
    if(b.s0===undefined||b.s0>BENJA.fim)continue;const m=(b.s0+b.s1)/2,sd=b.sd||1,r=benjaRecuo(m,sd);if(!r)continue;const j=idxOf(m),nx=-TNY[j]*sd*r,ny=TNX[j]*sd*r;for(let k=0;k<8;k+=2){b.q[k]+=nx;b.q[k+1]+=ny}}}
