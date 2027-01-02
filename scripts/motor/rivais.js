// Rivais com personalidade (pedido de Jader, 30 dez 2026, regras gerais de pistas):
//  - cada rival tem o seu desvio lateral, para não andarem empilhados em fila indiana;
//  - rival parado por mais de 1,5 s dá uma ré curta com a direção invertida e volta (antes era recolocado na pista);
//  - cada piloto tem um estilo: freia mais cedo ou mais tarde, cola mais ou menos no kart da frente, usa ou não a derrapagem.
// Não muda a volta simulada (k.sim): qualificação, medalhas e limites dos recordes continuam os mesmos.
//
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
function aiInput(k,dt){
  // segue o traçado ideal (RL) com um desvio que muda de tempos em tempos; quanto mais difícil, mais colado na linha
  const DF=DIF[cc],sw=DF.var*(1.3-(k.skill-.94)*5);k.laneT-=dt;if(k.laneT<0){k.laneT=2+rnd()*3;k.lane=rvOn(k)?rvFaixa(k,sw):(rnd()-.5)*2*sw}
  const i1=(k.idx+1)%N,spc=Math.max(1,Math.hypot(TX[i1]-TX[k.idx],TY[i1]-TY[k.idx])/DS);const la=(6+Math.max(0,k.v)*.45)/spc;const ja=idxOf(k.s+la);
  // desvia de karts e cascas à frente
  let dodge=0;for(const o of KARTS){if(o===k)continue;let ds=o.prog-k.prog;if(ds>0&&ds<12&&Math.abs(o.d-k.d)<2.2&&dvJ(o,k))dodge+=(k.d>o.d?1:-1)*1.8}
  for(const p of PUD){if(p.k<.3)continue;let ds=p.s-k.s;if(ds<0)ds+=L;if(CIR.pocas){if(ds<75&&(p.d-k.d)*Math.sign(p.d)<p.r+1.4)dodge-=Math.sign(p.d)*3.6}else if(ds<30&&Math.abs(p.d-k.d)<p.r+1.5&&k.skill>.93)dodge+=(k.d>p.d?1:-1)*3.2}
  for(const p of PEELS){const pp=proj(p.x,p.y,k.idx);let ds=pp.s-k.s;if(ds<0)ds+=L;if(ds<22&&Math.abs(pp.d-k.d)<2)dodge+=(k.d>pp.d?1:-1)*2.5}
  const hw=HWA[ja]-1.0,ER=erroIA(k,dt),TFD=trafDesvio(k,rvD(k,RL[ja],dodge,hw),hw);const t2=ptAt(k.s+(TFD?Math.min(la,9+k.v*.3):la),ER&&!TFD?ER*(hw+7):TFD?TFD.d:repD(k,ja,obD(k,ja,rvD(k,RL[ja],dodge,hw))));
  const want=Math.atan2(t2[1]-k.y,t2[0]-k.x);const st=clamp(adiff(want,k.a)*2.6,-1,1);
  // velocidade-alvo pela curvatura à frente
  let vt=99;const AL=GRIP*DF.al*(1+(k.skill-.97)*2)*(RAIN?1-.45*wetAt(k.s):1)*(1-.3*(1-(k.sd??1)));const LA=Math.max(90,k.v*k.v/24);for(let s=0;s<LA;s+=4){const i=Math.floor(((k.s+s)%L+L)%L/DS)%N;const r=1/Math.max(1e-4,Math.abs(KR[i])+Math.abs(k.lane)*.002);const vc=Math.sqrt(AL*r);vt=Math.min(vt,Math.sqrt(vc*vc+2*(14-4*(1-(k.sd??1)))*rvFre(k)*s*(k.alt?spc:1)))}
  if(ER)vt*=1.2;if(TFD&&TFD.v<vt)vt=TFD.v;const acc=k.v<vt,brk=k.v>vt+2;turboIA(k,CC[cc].v*(CIR.vmul?CIR.vmul[cc]:1)*k.skill*k.rub*DF.v);
  // itens
  k.itemT-=dt;let use=false;if(k.item&&k.roul<=0&&k.itemT<0){if(k.item===1&&vt>25)use=true;if(k.item===2&&(rnd()<.01||KARTS.some(o=>o!==k&&k.prog-o.prog>0&&k.prog-o.prog<25)))use=true;
    if(k.item===3&&KARTS.some(o=>o!==k&&o.prog-k.prog>5&&o.prog-k.prog<45&&Math.abs(o.d-k.d)<3))use=true}
  if(use){useItem(k);k.itemT=1+rnd()*3}
  let cola=false,frear=false;if(k.v>12)for(const o of KARTS){const e=o.prog-k.prog,f=k.v-o.v;if(o===k||o.dq||e<=0||f<1.5||Math.abs(o.d-k.d)>1.4)continue;if(e<(2+f*.55)*rvCola(k))cola=true;if(f>4&&e<2+f*.4)frear=true};return rvSai(k,dt,{acc:acc&&!cola,brk:brk||frear,st,hop:false,hopP:false})}


