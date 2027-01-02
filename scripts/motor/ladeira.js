// Só no Kart 3D (pista 14, Lomba do Montanha): saltos de ladeira e câmeras.
// SALTO: em cada lomba de CIR.salto o kart decola (quanto mais rápido, mais alto e mais longe). No ar não vira, não acelera
//   e não freia. Pousar alinhado com a rua dá um impulso curto; pousar torto ou fora do asfalto tira velocidade e saúde.
//   Vale igual para o jogador e para os rivais.
// CÂMERA: tecla V na corrida troca entre a câmera normal, a baixa (colada no kart) e a do capacete; vale em todas as pistas
//   e fica guardada no aparelho ('lbk3-cam'). No salto a câmera sobe um pouco com o kart e a lente abre (mundo.js lê R3D.camv e R3D.vooK).
// O embalo da descida não precisa de código: é o sk e o dmax da ficha da pista (circuitos/14-lomba-do-montanha/circuito.js).
const CODIGO = `
// ---- saltos de ladeira e câmeras (scripts/motor/ladeira.js)
let CAMV=0,VOOK=0;try{CAMV=clamp(+localStorage.getItem('lbk3-cam')|0,0,2)}catch(e){}
function decola(k){k.hv=Math.min(9.5,3+k.v*.15);k.hz=.01;k.voo=1;k.steer=0;k.drift=0;k.dc=0;if(k===PL)sfx('hop')}
function pousa(k){k.voo=0;const i=k.idx,e=Math.abs(adiff(k.m,Math.atan2(TNY[i],TNX[i]))),fora=Math.abs(k.d)>HWA[i]+.4;
  if(e<.1&&!fora){k.boost=Math.max(k.boost,.6);if(k===PL&&state==='race'){sfx('boost');msg='POUSO PERFEITO!';msgT=.9}}
  else if(e>.26||fora){k.v*=.84;if(typeof dano==='function')dano(k,'muro',5+e*18,0);if(k===PL&&state==='race'){sfx('bump');msg='POUSO TORTO';msgT=.9}}}
window.LBKCAM={get v(){return CAMV},muda(){CAMV=(CAMV+1)%3;try{localStorage.setItem('lbk3-cam',CAMV)}catch(e){}}};
function camVStep(dt){if(PL&&(state==='race'||state==='count')&&!paused&&hit('KeyV')){CAMV=(CAMV+1)%3;try{localStorage.setItem('lbk3-cam',CAMV)}catch(e){}sfx('item');msg=['CÂMERA NORMAL','CÂMERA BAIXA','CÂMERA DO CAPACETE'][CAMV];msgT=1.2}
  VOOK+=((PL&&PL.voo&&PL.hz>0?1:0)-VOOK)*Math.min(1,dt*5);if(window.R3D){R3D.camv=CAMV;R3D.vooK=VOOK}}
`;
module.exports = (s, troca) => {
  s = troca(s, '// ---------------------------------------------------------------- recordes (guardados', CODIGO + '// ---------------------------------------------------------------- recordes (guardados');
  s = troca(s, 'k.hv-=30*dt;k.hz=Math.max(0,k.hz+k.hv*dt);if(k.hz===0)k.hv=0;',
    `k.hv-=(k.voo?17:30)*dt;k.hz=Math.max(0,k.hz+k.hv*dt);if(k.hz===0){k.hv=0;if(k.voo)pousa(k)}
  if(CIR.salto&&k.hz===0&&k.spin<=0){const sj=k.s,sa=k.lsj;if(sa!==undefined&&k.v>13)for(const c of CIR.salto)if(sa<c&&sj>=c&&sj-sa<15)decola(k);k.lsj=sj}
  if(k.voo&&k.hz>0)inp={acc:false,brk:false,st:0,hop:false,hopP:false};`);
  s = troca(s, 'function lenteStep(dt){', 'function lenteStep(dt){camVStep(dt);');
  s = troca(s, "' · G TIRA FOTO NA CORRIDA'", "' · G FOTO · V CÂMERA'");
  return s;
};
