// Só no Kart 3D (pista 16, Rio Taquari): física e som da areia da margem e da pista flutuante de madeira.
// AREIA (CIR.gravel com tipo 2): além do que o jogo já faz no saibro (menos aderência, poeira, trepidação), o kart "puxa"
//   de leve para os lados, como em sulco de areia: até uns 5 graus por segundo, pede correção pequena no volante.
// PISTA FLUTUANTE (CIR.flut = [[de, até]], módulos de CIR.emenda metros): um pouco menos de aderência (tábua solta), e em cada
//   emenda dos flutuadores o kart dá um pulinho e sai alguns graus do rumo. Vale igual para o jogador e para os rivais.
//   RIOB[n] guarda quando cada módulo foi pisado pela última vez: rio.js (raiz) usa isso para balançar o módulo e fazer onda.
// SOM: cada tábua que o kart do jogador pisa dá uma batida seca de madeira solta, com tom sorteado por tábua.
const CODIGO = `
// ---- areia da margem e pista flutuante (circuitos/16-rio-taquari/rio.js)
const RIOB={};let RIOI=-1,RIOT=0,RIOBUF=null;window.LBKRIO={get b(){return RIOB}};
function flutEm(s){return !!(CIR&&CIR.flut)&&CIR.flut.some(q=>s>=q[0]&&s<q[1])}
function areiaEm(s){return !!(CIR&&CIR.areia)&&CIR.areia.some(q=>s>=q[0]&&s<q[1])}
function rioPuxa(k,dt){if(!CIR.flut||k.hz>0||k.fin)return;const s=k.s,u=clamp(k.v/26,0,1);
  if(areiaEm(s)){const f=(k.rf||(k.rf=1+KARTS.indexOf(k)*1.7));k.a+=(Math.sin(s*.29+f)*.05+Math.sin(s*.83+f*2.1)*.035)*u*dt;return}
  if(!flutEm(s))return;const a=CIR.flut[0][0]+30,n=Math.floor((s-a)/CIR.emenda);
  if(k.rn!==undefined&&n>k.rn&&n>=0&&s<CIR.flut[0][1]-20){RIOB[n]=time;if(k.v>8){k.hv=Math.min(2.7,1+k.v*.038);k.hz=.01;k.a+=(((n*7+KARTS.indexOf(k)*3)%5)-2)*.011*u;if(k===PL&&state==='race')rioBate(n,1)}}
  k.rn=n}
function rioBate(i,forte){if(!AC)return;const t=AC.currentTime;if(!forte&&t<RIOT)return;RIOT=t+.04;
  if(!RIOBUF){RIOBUF=AC.createBuffer(1,AC.sampleRate*.14|0,AC.sampleRate);const d=RIOBUF.getChannelData(0);for(let j=0;j<d.length;j++)d[j]=(Math.random()*2-1)*Math.pow(1-j/d.length,4)}
  const h=(((i*2654435761)>>>0)%1000)/1000,o=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();o.buffer=RIOBUF;o.playbackRate.value=forte?.42:.62+h*.85;f.type='bandpass';f.frequency.value=forte?150:230+h*560;f.Q.value=forte?1.2:2.4;g.gain.value=forte?.5:.13+.13*h;o.connect(f);f.connect(g);g.connect(AC.destination);o.start(t)}
function rioSom(){if(!CIR||!CIR.flut||!PL||paused||(state!=='race'&&state!=='done'))return;if(PL.hz>0||!flutEm(PL.s)||Math.abs(PL.v)<1.5)return;const i=Math.floor(PL.s/1.15);if(i!==RIOI){RIOI=i;rioBate(i,0)}}
`;
module.exports = (s, troca) => {
  s = troca(s, '// ---------------------------------------------------------------- recordes (guardados', CODIGO + '// ---------------------------------------------------------------- recordes (guardados');
  s = troca(s, '*(k.aq>0?.5:1)*(off?.8:1)', '*(k.aq>0?.5:1)*(CIR.flut?(flutEm(k.s)?.93:areiaEm(k.s)?.92:1):1)*(off?.8:1)');
  s = troca(s, 'k.a+=turn*dt;if(!k.drift)k.v-=', 'k.a+=turn*dt;if(CIR.flut)rioPuxa(k,dt);if(!k.drift)k.v-=');
  s = troca(s, 'cobK+=((on?1:gv?.42:0)-cobK)', "cobK+=((on?1:gv?.42:CIR.flut&&PL.hz===0&&state!=='title'&&flutEm(PL.s)?.22:0)-cobK)");
  s = troca(s, 'function engine(){if(!AC||!engG)return;', 'function engine(){if(!AC||!engG)return;rioSom();');
  return s;
};
