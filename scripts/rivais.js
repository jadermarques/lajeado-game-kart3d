// Rivais com personalidade (pedido de Jader, 30 dez 2026, regras gerais de pistas):
//  - cada rival tem o seu desvio lateral, para não andarem empilhados em fila indiana;
//  - rival parado por mais de 1,5 s dá uma ré curta com a direção invertida e volta (antes era recolocado na pista);
//  - cada piloto tem um estilo: freia mais cedo ou mais tarde, cola mais ou menos no kart da frente, usa ou não a derrapagem.
// Não muda a volta simulada (k.sim): qualificação, medalhas e limites dos recordes continuam os mesmos.
// Mudou aqui: rodar monta.js.
const CODIGO = `
// estilo por piloto (ordem dos pilotos do jogo). fre: 1 = freada normal, mais = freia mais tarde; agr: 0 a 1, quanto cola e disputa;
// dri: usa a derrapagem nas curvas longas; lar: quanto a linha dele varia de uma curva para outra
const RVE=[{fre:.97,agr:.4,dri:0,lar:.45},{fre:1.1,agr:.9,dri:0,lar:.7},{fre:1,agr:.5,dri:1,lar:.5},{fre:1.05,agr:.7,dri:1,lar:.9},
  {fre:.98,agr:.45,dri:0,lar:.6},{fre:1.02,agr:.6,dri:0,lar:.8},{fre:1.08,agr:.8,dri:1,lar:.6},{fre:.96,agr:.35,dri:0,lar:.4}];
const RVL=[1.7,1.5,1.25]; // metros de desvio do mais aberto, em 50, 100 e 150cc
function rvOn(k){return k.ai&&!k.sim&&!k.net&&!QL}
function rvE(k){return RVE[(k.ci||0)%RVE.length]}
function rvFaixa(k,sw){if(k.fx===undefined){const j=Math.max(0,KARTS.indexOf(k));k.fx=(((j*5+3)%8)/7)*2-1}return k.fx*RVL[cc]+(rnd()-.5)*sw*rvE(k).lar}
function rvFre(k){return rvOn(k)?rvE(k).fre:1}
function rvD(k,r,dodge,hw){if(!rvOn(k))return clamp(r+k.lane+dodge,-hw,hw);const l=k.lane,a=l>0?hw-r:hw+r,m=RVL[cc]*1.2;return clamp(r+(a<m?l*Math.max(.3,a/m):l)+dodge,-hw,hw)}
function rvCola(k){return rvOn(k)?1.16-.4*rvE(k).agr:1}
function rvSai(k,dt,o){
  if(!rvOn(k)||k.fin||k.dq||state!=='race')return o;
  // destravar: ré curta com a direção invertida
  if(k.v>8)k.reN=0;
  if(k.reT>0||k.reV>0){const p=ptAt(k.s+5,clamp(RL[k.idx],-2,2)),g=clamp(adiff(Math.atan2(p[1]-k.y,p[0]-k.x),k.a)*2.6,-1,1);k.dfT=0;
    if(k.reT>0){k.reT-=dt;if(k.reT<=0){k.reC=1.4;k.reV=1.6}return{acc:false,brk:true,st:-g,hop:false,hopP:false}}
    k.reV-=dt;if(k.reC>0)k.reC-=dt;return{acc:true,brk:false,st:g,hop:false,hopP:false}}
  if(k.reC>0)k.reC-=dt;
  if((k.stuck||0)>1.5&&!(k.reC>0)&&k.spin<=0&&raceT>3){k.reN=(k.reN||0)+1;if(k.reN>2){k.stuck=9;k.reN=0;return o}
    k.reT=.9;k.stuck=0;return{acc:false,brk:true,st:0,hop:false,hopP:false}}
  // derrapagem: pula na entrada da curva longa, segura a direção e solta na saída para ganhar o impulso
  if(rvE(k).dri){
    if(!k.dfT){const ak=Math.abs(KR[k.idx]),q=idxOf(k.s+Math.max(14,k.v*.9));
      if(k.hz===0&&!k.drift&&!(k.boost>0)&&k.v>15&&(k.sd??1)>.5&&ak>.014&&ak<.05&&Math.abs(o.st)>.5&&KR[q]*KR[k.idx]>0&&Math.abs(KR[q])>.012&&!(RAIN&&wetAt(k.s)>.2)&&!TMPO&&!o.brk&&Math.abs(k.d)<HWA[k.idx]-1.6){k.dfT=1;k.dfU=raceT;k.dfS=Math.sign(o.st);o.hopP=true;o.hop=true}}
    else{o.hop=true;if(k.hz===0&&!k.drift){k.dfT=0;o.hop=false}
      else if(k.drift&&(Math.abs(KR[idxOf(k.s+6)])<.007||Math.sign(o.st)!==k.dfS&&Math.abs(o.st)>.4||k.dc>2.3||Math.abs(k.d)>HWA[k.idx]-.9)){k.dfT=0;o.hop=false}}}
  return o}
`;
module.exports = (s, troca) => {
  s = troca(s, 'function aiInput(k,dt){', CODIGO + 'function aiInput(k,dt){');
  s = troca(s, 'k.lane=(rnd()-.5)*2*sw}', 'k.lane=rvOn(k)?rvFaixa(k,sw):(rnd()-.5)*2*sw}');
  s = troca(s, 'clamp(RL[ja]+k.lane+dodge,-hw,hw)', 'rvD(k,RL[ja],dodge,hw)', 2);
  s = troca(s, '2*(14-4*(1-(k.sd??1)))*s', '2*(14-4*(1-(k.sd??1)))*rvFre(k)*s');
  s = troca(s, 'if(e<2+f*.55)cola=true;', 'if(e<(2+f*.55)*rvCola(k))cola=true;');
  s = troca(s, 'return{acc:acc&&!cola,brk:brk||frear,st,hop:false,hopP:false}}', 'return rvSai(k,dt,{acc:acc&&!cola,brk:brk||frear,st,hop:false,hopP:false})}');
  // o rival travado só é recolocado na pista se a ré não resolver
  s = troca(s, 'if(k.stuck>1.5){const p=ptAt(k.s+3,', 'if(k.stuck>(rvOn(k)?5:1.5)){const p=ptAt(k.s+3,');
  return s;
};
