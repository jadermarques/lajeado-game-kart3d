// Só no Kart 3D (pista 14, Lomba do Montanha): saltos de ladeira e câmeras.
// SALTO: em cada lomba de CIR.salto o kart decola (quanto mais rápido, mais alto e mais longe). No ar não vira, não acelera
//   e não freia. Pousar alinhado com a rua dá um impulso curto; pousar torto ou fora do asfalto tira velocidade e saúde.
//   Vale igual para o jogador e para os rivais.
// VÃO (pista 23): em CIR.vao={a,b} a pista some entre a e b. Nos 90 m antes, a arrancada leva todo kart à velocidade mínima; na beirada
//   ele voa por um tempo calculado para cair sempre depois de b, alinhado com a pista. Ninguém fica no vão: quem cair nele é lançado de novo.
// CÂMERA: tecla V na corrida troca entre a câmera normal, a baixa (colada no kart) e a do capacete; vale em todas as pistas
//   e fica guardada no aparelho ('lbk3-cam'). No salto a câmera sobe um pouco com o kart e a lente abre (mundo.js lê R3D.camv e R3D.vooK).
// O embalo da descida não precisa de código: é o sk e o dmax da ficha da pista (circuitos/14-lomba-do-montanha/circuito.js).
const CODIGO = `
// ---- saltos de ladeira e câmeras (scripts/motor/ladeira.js)
let CAMV=0,VOOK=0;try{CAMV=clamp(+localStorage.getItem('lbk3-cam')|0,0,2)}catch(e){}
function decola(k){k.hv=Math.min(9.5,3+k.v*.15);k.hz=.01;k.voo=1;k.steer=0;k.drift=0;k.dc=0;if(k===PL)sfx('hop')}
function pousa(k){if(k.voo===2){k.voo=0;k.boost=Math.max(k.boost,.8);dust(k,.6);if(k===PL){sfx('bump');if(state==='race'){sfx('boost');msg='QUE SALTO!';msgT=1.2}treme1(7)}return}k.voo=0;const i=k.idx,e=Math.abs(adiff(k.m,Math.atan2(TNY[i],TNX[i]))),fora=Math.abs(k.d)>HWA[i]+.4;
  if(e<.1&&!fora){k.boost=Math.max(k.boost,.6);if(k===PL&&state==='race'){sfx('boost');msg='POUSO PERFEITO!';msgT=.9}}
  else if(e>.26||fora){k.v*=.84;if(typeof dano==='function')dano(k,'muro',5+e*18,0);if(k===PL&&state==='race'){sfx('bump');msg='POUSO TORTO';msgT=.9}}}
const VAOV=34,VAOG=12; // velocidade mínima do salto no vão e queda mais lenta: dá tempo de sentir o voo
function vaoStep(k,dt){const V=CIR.vao,i=k.idx,t=Math.atan2(TNY[i],TNX[i]),e=k.s-V.a,g=V.b-V.a;
  if(k.voo===2){k.v=k.vv;k.m-=adiff(k.m,t)*Math.min(1,dt*5);k.a-=adiff(k.a,t)*Math.min(1,dt*5);k.spin=0;return}
  if(e<-90||e>=g||k.hz>.3&&e<0)return;
  if(e<0){if(Math.cos(adiff(k.m,t))<.3||k.spin>0)return;if(!k.vaoA&&k===PL&&state==='race'){sfx('boost');msg='SEGURA FIRME!';msgT=1.1}k.vaoA=1;k.boost=Math.max(k.boost,.25);if(k.v<VAOV)k.v=Math.min(VAOV,k.v+30*dt);return}
  const v=Math.max(k.v,VAOV),T=clamp((g-e+13)/v,1.75,2.5);k.vv=v;k.v=v;k.m=k.m-adiff(k.m,t)*.7;k.a=k.m;k.spin=0;k.hv=VAOG*T/2;k.hz=.02;k.voo=2;k.vaoA=0;k.steer=0;k.drift=0;k.dc=0;
  if(k===PL){sfx('hop');ventoVao(T);if(state==='race'){msg='VOANDO!';msgT=1.3}}}
function ventoVao(T){if(!AC)return;try{const t=AC.currentTime,n=AC.createBuffer(1,AC.sampleRate*T|0,AC.sampleRate),d=n.getChannelData(0);let x=7;for(let i=0;i<d.length;i++){x=(x*16807)%2147483647;d[i]=x/1073741824-1}
  const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=n;f.type='bandpass';f.Q.value=.9;f.frequency.setValueAtTime(380,t);f.frequency.linearRampToValueAtTime(1500,t+T*.55);f.frequency.linearRampToValueAtTime(520,t+T);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.34,t+T*.3);g.gain.linearRampToValueAtTime(.001,t+T);s.connect(f);f.connect(g);g.connect(AC.destination);s.start(t)}catch(e){}}
window.LBKCAM={get v(){return CAMV},muda(){CAMV=(CAMV+1)%3;try{localStorage.setItem('lbk3-cam',CAMV)}catch(e){}}};
function camVStep(dt){if(PL&&(state==='race'||state==='count')&&!paused&&hit('KeyV')){CAMV=(CAMV+1)%3;try{localStorage.setItem('lbk3-cam',CAMV)}catch(e){}sfx('item');msg=['CÂMERA NORMAL','CÂMERA BAIXA','CÂMERA DO CAPACETE'][CAMV];msgT=1.2}
  VOOK+=((PL&&PL.voo&&PL.hz>0?1:0)-VOOK)*Math.min(1,dt*5);if(window.R3D){R3D.camv=CAMV;R3D.vooK=VOOK;const q=PL&&PL.voo===2&&PL.hz>0?1:0;R3D.vaoK=(R3D.vaoK||0)+(q-(R3D.vaoK||0))*Math.min(1,dt*(q?3:4))}}
`;
module.exports = (s, troca) => {
  s = troca(s, '// ---------------------------------------------------------------- recordes (guardados', CODIGO + '// ---------------------------------------------------------------- recordes (guardados');
  s = troca(s, 'k.hv-=30*dt;k.hz=Math.max(0,k.hz+k.hv*dt);if(k.hz===0)k.hv=0;',
    `if(CIR.vao)vaoStep(k,dt);k.hv-=(k.voo===2?VAOG:k.voo?17:30)*dt;k.hz=Math.max(0,k.hz+k.hv*dt);if(k.hz===0){k.hv=0;if(k.voo)pousa(k)}
  if(CIR.salto&&k.hz===0&&k.spin<=0){const sj=k.s,sa=k.lsj;if(sa!==undefined&&k.v>13)for(const c of CIR.salto)if(sa<c&&sj>=c&&sj-sa<15)decola(k);k.lsj=sj}
  if(k.voo&&k.hz>0)inp={acc:false,brk:false,st:0,hop:false,hopP:false};`);
  s = troca(s, 'function lenteStep(dt){', 'function lenteStep(dt){camVStep(dt);');
  s = troca(s, "' · G TIRA FOTO NA CORRIDA'", "' · G FOTO · V CÂMERA'");
  return s;
};
