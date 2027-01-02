// Correções de física e de teclas achadas jogando (teste geral, 28 dez 2026).
function physics(k,inp,dt){
  repPasso(k,dt);
  turboStep(k,dt);
  const vm=CIR.vmul?CIR.vmul[cc]:1,vmax0=CC[cc].v*vm*(k.ai?k.skill*k.rub*DIF[cc].v:1);
  // pulo
  if(CIR.vao)vaoStep(k,dt);k.hv-=(k.voo===2?VAOG:k.voo?17:30)*dt;k.hz=Math.max(0,k.hz+k.hv*dt);if(k.hz===0){k.hv=0;if(k.voo)pousa(k)}
  if(CIR.salto&&k.hz===0&&k.spin<=0){const sj=k.s,sa=k.lsj;if(sa!==undefined&&k.v>13)for(const c of CIR.salto)if(sa<c&&sj>=c&&sj-sa<15)decola(k);k.lsj=sj}
  if(k.voo&&k.hz>0)inp={acc:false,brk:false,st:0,hop:false,hopP:false};
  if(k.ai&&!k.fin||k.fin&&!P2P){if(Math.abs(k.v)<2&&k.spin<=0)k.stuck=(k.stuck||0)+dt;else k.stuck=0;if(k.stuck>(rvOn(k)?5:1.5)){const p=ptAt(k.s+3,clamp(RL[k.idx]+k.lane,-3,3));k.x=p[0];k.y=p[1];k.a=k.m=Math.atan2(TNY[k.idx],TNX[k.idx]);k.v=4;k.stuck=0}}
  if(k.spin>0){k.spin-=dt;k.a+=13*dt;k.v*=Math.pow(.25,dt);moveK(k,dt);return}
  const pr=proj(k.x,k.y,k.idx);const off=Math.abs(pr.d)>HWA[pr.i]+.4&&!k.boca;
  let vmax=vmax0*(off?.55:1)+(k.boost>0?(vm>1?6:8):0);const TP=k.tp||0,DN=1-(k.sd??1),SP=Math.max(0,DN*2-1);vmax*=1-.09*DN;k.foraT=off?(k.foraT||0)+dt:0;if(!off)k.foraC=0;else if(!k.foraC&&k.foraT>=.5&&k.v>10){k.foraC=1;dano(k,'fora',k.v)}k.eraFora=off;
  // vácuo: colado atrás de outro kart, ganha um pouco de velocidade para ultrapassar
  const sl=SLP[pr.i]*(Math.cos(adiff(k.m,Math.atan2(TNY[pr.i],TNX[pr.i])))>=0?1:-1);
  // lomba: subindo o kart perde força, descendo ganha
  vmax*=clamp(1-sl*(CIR.sk||1.7),.76,CIR.dmax||1.16);
  if(CIR.hw2&&HWA[pr.i]>6.5&&!off)vmax*=1.06;if(k.sep&&CIR.dvv)vmax*=CIR.dvv[k.dvq][cc];
  if(TP)vmax+=vmax0*TBV*TP*clamp(1-sl*5,.5,1.4)*(off?.25:1);
  if(CIR.bump){if(k.hz===0&&k.ls!==undefined)for(const [a,b] of CIR.bump){const c=(a+b)/2;if(k.ls<c&&pr.s>=c&&pr.s-k.ls<15&&k.v>17){k.hv=Math.min(7,(k.v-15)*.5);k.hz=.01;if(k===PL)sfx('hop')}}k.ls=pr.s}
  if(k===PL&&k.fin&&CIR.party&&k.place<=3)vmax=Math.min(vmax,7.5);
  if(RAIN){const w0=wetAt(k.s);if(w0>0)vmax*=1-w0*(k.ai?.1:.05)} // BR-386: até 180 km/h
  if(CIR.tubo)tuboAgua(k,vmax0,dt);
  if(TMPO){vmax*=tpFrente(k);tpAlaga(k,vmax0,dt)}
  if(k===PL){const z=sl>.045?1:sl<-.045?-1:0;if(z||Math.abs(sl)<.01)k.slz=z;
    if(CIR.hump){const b=(HMP||ELV)[pr.i]>2;if(b&&!k.onB){msg=CIR.humpNs?(CIR.humpNs[CIR.hump.findIndex(h=>pr.s>=h[0]-12&&pr.s<=h[3]+12)]||''):CIR.humpN?(pr.s<(CIR.hump[0][3]+CIR.hump[1][0])/2?CIR.humpN[0]:CIR.humpN[1]):'PONTE DO RIO TAQUARI';msgT=1.8}k.onB=b}}
  // fora da pista: sem empurrão da torcida; se ficar parado muito tempo, dica de ré e, depois de 6 s, volta para a pista
  if(k===PL&&!k.fin&&state==='race'){const slow=Math.abs(k.v)<1.5&&k.spin<=0;k.offT=slow&&(off||Math.abs(pr.d)>HWA[pr.i]-1)?(k.offT||0)+dt:0;
    if(k.offT>1.6&&k.offT-dt<=1.6){msg='SEGURE ↓ PARA DAR RÉ';msgT=2.5}
    if(k.offT>6){const p=ptAt(k.s+2,clamp(pr.d,-HWA[pr.i]+1.5,HWA[pr.i]-1.5));k.x=p[0];k.y=p[1];k.a=k.m=Math.atan2(TNY[pr.i],TNX[pr.i]);k.v=0;k.offT=0;msg='DE VOLTA À PISTA';msgT=1.5}}
  if(CIR.draft||CIR.vac){const vth=CC[cc].v*vm*.5;let dr=false;for(const o of KARTS){if(o===k)continue;const ds=o.prog-k.prog;if(k.v>vth&&ds>3&&ds<24&&Math.abs(o.d-k.d)<1.7&&dvJ(o,k)&&o.v>vth*.8){dr=true;break}}
    if(dr){vmax*=1.075;k.dt2=(k.dt2||0)+dt}else k.dt2=0;if(k===PL&&k.dt2>.6&&!k.drMsg){k.drMsg=1;if(!(msgT>0)){msg='VÁCUO!';msgT=.9}}if(!dr)k.drMsg=0;k.draft=dr}
  if(k.boost>0){k.boost-=dt;if(k.v<vmax)k.v=Math.min(vmax,k.v+40*dt)}
  if(k.v>0||sl<0)k.v-=sl*15*dt;
  // cilindrada maior: acelera e freia na proporção da velocidade (o 50cc fica como antes)
  const kc=Math.max(1,Math.sqrt(CC[cc].v/26.5));
  if(TP&&k.v>0&&k.v<vmax)k.v=Math.min(vmax,k.v+11*TP*kc*(off?.3:1)*dt);
  if(inp.acc){if(k.v<vmax)k.v+=((13-6*k.v/vmax)*vm*kc*(1-.25*DN)+(k.draft?2.5:0))*dt;else k.v-=12*dt}
  else if(inp.brk){k.v-=(k.v>0?26*vm*kc*(1-.35*DN)*(RAIN?1-.45*wetAt(k.s):1):8)*dt;if(k.v<-7)k.v=-7}
  else k.v-=Math.sign(k.v)*Math.min(Math.abs(k.v),5*dt);
  if(off&&k.v>vmax)k.v-=18*dt;
  k.steer+=(inp.st-k.steer)*Math.min(1,10*(1-.4*DN)*dt);
  if(inp.hopP&&k.hz===0&&k.v>3){k.hv=6;k.hz=.01;if(k===PL)sfx('hop')}
  if(inp.hop&&!k.drift&&k.hz>0&&k.hv<0&&Math.abs(inp.st)>.3&&k.v>10)k.drift=Math.sign(inp.st);
  if(k.drift&&(!inp.hop||k.v<8)){if(k.dc>1){k.boost=Math.max(k.boost,k.dc>2?1.1:.6);if(k===PL){sfx('boost');e1Fez('d')}}k.drift=0;k.dc=0}
  const av=Math.abs(k.v),sp=av<9?Math.max(av/9,Math.min(1,av/2.5)*.75):1;let turn;
  if(k.drift){turn=k.drift*(1.15+.95*(k.steer*k.drift))*sp;k.dc+=dt*(1+(k.steer*k.drift>.3?.9:0))}
  else turn=k.steer*2.15*sp*(1-.25*Math.abs(k.v)/vmax0);
  if(TP)turn*=1-.22*TP;
  if(SP>0&&av>8&&k.hz===0)turn+=SP*(k.pux*.1+Math.sin(time*5.3+k.ci)*.13+Math.sin(time*12.7+k.ci*2)*.07);
  if(k.v<0)turn=-turn;
  // aderência: força lateral (v x giro) acima do limite = o kart escorrega para fora (gira menos) e perde velocidade.
  // quem abre a curva, tangencia e freia antes passa mais rápido; derrapando dá para fechar mais, mas também arrasta
  const RT=clamp(1-(k.sd??1)/.25,0,1);if(RT>0&&av>9&&k.hz===0){k.tz=(k.tz??1)-dt;if(k.tz<=0){k.tz=2+Math.random()*2.2;k.tf=.6;k.ty=Math.abs(k.steer)>.2?Math.sign(k.steer):Math.random()<.5?-1:1;dust(k,.6)}if(k.tf>0){k.tf-=dt;k.a+=k.ty*RT*.95*Math.min(1,av/22)*Math.sin(Math.PI*clamp(k.tf/.6,0,1))*dt}k.a+=k.steer*RT*.3*dt}
  const wt=RAIN?wetAt(k.s):0,gv=k.hz===0&&onGrv(k.s);if(gv&&k.v>9){k.po=(k.po||0)-dt;if(k.po<=0){k.po=.11;dust(k,Math.abs(adiff(k.a,k.m)))}}{const G=GRIP*(1-.45*wt)*(gv?(CIR.parque?.97:.9):1)*(k.aq>0?.5:1)*(CIR.flut?(flutEm(k.s)?.93:areiaEm(k.s)?.92:1):1)*(off?.8:1)*(1-.14*TP)*(1-.28*DN),al=Math.abs(turn*k.v);k.slide=0;
    if(al>G&&k.v>6){const ex=al/G;if(!k.drift){turn*=(1+.3*(ex-1))/ex;k.v-=(al-G)*.32*dt;k.slide=ex-1}else if(ex>1.35)k.v-=(al-1.35*G)*.12*dt}}
  k.a+=turn*dt;if(CIR.flut)rioPuxa(k,dt);if(CIR.susto&&k===PL)sustoPasso(dt);if(!k.drift)k.v-=Math.abs(turn)*k.v*.05*dt;
  if(k===PL&&RAIN&&!TMPO){const z=wt>.5?1:wt<.05?0:k.wz;if(z!==k.wz&&k.wz!==undefined){msg=z?'CHUVA! PISTA MOLHADA':'PISTA SECA';msgT=1.8;if(z)sfx('item')}k.wz=z}
  if(PUD.length&&k.hz===0){let hit=null;for(const p of PUD){if(p.k<.3)continue;const ds=Math.abs(((p.s-k.s+L*1.5)%L)-L/2);if(ds<p.r*1.4+.6&&Math.abs(p.d-k.d)<p.r+.5){hit=p;break}}
    if((TMPO||CIR.pocas)&&hit&&!k.inP&&k.v>6){// quanto mais rápido e mais funda a poça, mais o kart boia; abaixo de uns 45% da velocidade máxima só espirra. A roda que pega água puxa para o lado da poça
      const f=clamp((k.v/vmax0-.45)/.42,0,1)*(.5+.5*hit.k),g=Math.sign(hit.d-k.d)||1;splash(k,1,f>.2?1:.5);k.v*=1-.04-.12*f;if(f>.12){k.aq=.3+.75*f;k.yk=g*(.5+Math.random()*.9)*f*[.55,.7,.85][cc]}if(k===PL){sfx('agua');if(f>.12){msg='POÇA! AQUAPLANAGEM';msgT=1.2}}}
    else if(hit&&!k.inP&&k.v>6){k.aq=.75+Math.min(.5,k.v/60);k.yk=(Math.random()<.5?-1:1)*(.8+Math.random()*1.1)*Math.min(1,k.v/30)*[.55,.7,.85][cc];k.v*=.86;splash(k,Math.sign(k.d)||1);if(k===PL){msg='POÇA! AQUAPLANAGEM';msgT=1.2;sfx('agua')}}else if(hit&&k.v>6)splash(k,1,.12);k.inP=!!hit}
  if(k.aq>0){k.aq-=dt;k.a+=k.yk*dt;k.yk*=Math.pow(.35,dt)}
  const grip=(k.drift?3.2:12*(1-.66*RT))*(1-wt*.72)*(gv?(CIR.parque?.82:.5):1)*(k.aq>0?.12:1);k.m+=adiff(k.a,k.m)*Math.min(1,grip*dt);if(wt>0&&k.v>0)k.v-=wt*Math.abs(adiff(k.a,k.m))*k.v*.9*dt;
  if(k===PL){const vf=clamp(k.v/vmax0,0,1.2),slip=Math.abs(adiff(k.a,k.m));let q=0;if(k.v>9){q=Math.max(clamp((Math.abs(turn)*vf-1.15)/.6,0,1),k.drift?.8:0,clamp((slip-.1)/.25,0,1),clamp(k.slide*2,0,.9),inp.brk&&k.v>14?.7*vf:0)}k.sq=(k.sq||0)+(q-(k.sq||0))*Math.min(1,dt*9)}
  if(TMPO)tpVento(k,dt);
  moveK(k,dt)}
let MUS=null;
function muroSuave(){const FL=new Float32Array(N).fill(1e9),FR=new Float32Array(N).fill(1e9);
  // prédio de esquina que avança para dentro do limite: o kart para na parede, não dentro dela
  for(const w of FAC){if(w.tr||w.ln||w.zb>1||w.zt<1.2)continue;const ln=Math.hypot(w.x2-w.x1,w.y2-w.y1),m=Math.max(1,Math.ceil(ln/.7));let h=-1;
    for(let t=0;t<=m;t++){const x=w.x1+(w.x2-w.x1)*t/m,y=w.y1+(w.y2-w.y1)*t/m,p=proj(x,y,h),i=p.i,e=Math.abs(p.d);h=i;if(e<HWA[i]+.3||e>(p.d>0?WRA:WLA)[i]+.5||Math.hypot(x-TX[i],y-TY[i])>e+DS*1.5||w.el&&Math.abs(w.el-elv(p.s))>2.5)continue;const A=p.d>0?FR:FL;for(let j=i-1;j<=i+1;j++){const q=P2P?clamp(j,0,N-1):(j+N)%N;A[q]=Math.min(A[q],e)}}}
  const f=(W,F)=>{const o=new Float32Array(N);for(let i=0;i<N;i++)o[i]=Math.max(HWA[i]+.3,Math.min(W[i],F[i])-1);const g=DS*.5,q=P2P?1:2;for(let i=1;i<N*q;i++)o[i%N]=Math.max(HWA[i%N]+.3,Math.min(o[i%N],o[(i-1)%N]+g));for(let i=N*q-2;i>=0;i--)o[i%N]=Math.max(HWA[i%N]+.3,Math.min(o[i%N],o[(i+1)%N]+g));return o};MUS={t:TX,l:f(WLA,FL),r:f(WRA,FR)}}
let CPA=null;
function parados(){const c=new Map();for(const o of window.R3D&&R3D.on&&R3D.parados||[])for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const q=(Math.floor(o[0]/12)+a)+','+(Math.floor(o[1]/12)+b);let l=c.get(q);if(!l)c.set(q,l=[]);l.push(o)}CPA={t:R3D.parados,c}}
function batePara(k,dt){const l=CPA.c.get(Math.floor(k.x/12)+','+Math.floor(k.y/12));if(!l)return;
  for(const [cx,cy,an,hl,hw,e] of l){const c=Math.cos(an),s=Math.sin(an),dx=k.x-cx,dy=k.y-cy,u=dx*c+dy*s,v=dy*c-dx*s,A=hl+.75,B=hw+.75;if(Math.abs(u)>=A||Math.abs(v)>=B||Math.abs(elv(k.s)-e)>2.5)continue;
    // sai pelo lado mais perto que não caia dentro do muro
    let m=null;for(const [f,x,y] of [[A-u,c,s],[A+u,-c,-s],[B-v,-s,c],[B+v,s,-c]]){const p=proj(k.x+x*f,k.y+y*f,k.idx),W=(p.d>0?MUS.r:MUS.l)[p.i],q=f+(Math.abs(p.d)>W+.05?50:0);if(!m||q<m.q)m={q,f,x,y}}
    k.x+=m.x*m.f;k.y+=m.y*m.f;const into=-(Math.cos(k.m)*m.x+Math.sin(k.m)*m.y)*Math.sign(k.v);
    if(into>.12){dano(k,'muro',Math.abs(k.v)*into,parte(k,-m.x,-m.y));if(k.v>6&&k.bump<=0){k.bump=.3;if(k===PL){sfx('bump');treme1(Math.abs(k.v)*.2)}}k.v*=into>.6?(Math.abs(k.v)>5?.5:.85):Math.abs(k.v)>5?.85:.98;
      // raspou de lado: endireita ao longo do carro, como no muro
      if(into<=.6&&Math.abs(k.v)>1){const ta=Math.atan2(m.x,-m.y),tg=Math.cos(adiff(k.m,ta))>0?ta:ta+Math.PI;k.m+=adiff(tg,k.m)*.4;k.a+=adiff(tg,k.a)*.2}
      // escorrega para o lado da pista, para ninguém ficar preso de frente para o carro
      const p=proj(k.x,k.y,k.idx),g=-Math.sign(p.d)*3*dt;k.x+=p.nx*g;k.y+=p.ny*g}}}
