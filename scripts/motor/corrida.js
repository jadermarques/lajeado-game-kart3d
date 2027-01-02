// Só no Kart 3D (etapa 1 das melhorias, 28 dez 2026): corrida melhor, sem mexer na física nem nas regras.
// 1. LENTE: a câmera abre com a velocidade e mais no turbo (R3D.lente, lida em mundo.js); tremor curto na batida e no turbo.
//    Tecla L na abertura liga e desliga. 2. RIVAL: um rival por corrida (no campeonato, o mais perto na tabela), com a
//    distância em segundos, e quem vem logo à frente e logo atrás ao lado da posição. 3. JOGAR AGORA: primeira linha do
//    menu, repete a última corrida avulsa; no resultado, PRÓXIMA PISTA. 4. DICAS: derrapagem, vácuo e turbo, pequenas,
//    no canto, até o jogador fazer cada uma (ou três vezes). Tudo guardado no aparelho em 'lbk3-e1'.
function update(dt){
  time+=dt;pubPasso();if(TMPO&&!paused&&(state==='race'||state==='done'||state==='count'))tpPasso(dt);
  for(let i=SPL.length-1;i>=0;i--){const p=SPL[i];p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vz-=(p.du?1.6:p.nv?6:14)*dt;p.vx*=Math.pow(.25,dt);p.vy*=Math.pow(.25,dt);if(p.z<0||p.t<0)SPL.splice(i,1)}
  for(const w of WALK){w.s+=w.v*dt;if(w.out){w.o+=Math.abs(w.v)*.8*dt;if(w.o>9){w.o=0;w.s=w.a+Math.random()*(w.b-w.a)}}else if(w.s<w.a||w.s>w.b){w.v=-w.v;w.s=clamp(w.s,w.a,w.b)}}
  if(state==='count'){if(paused)return;trafStep(dt);count-=dt;if(CIR.pro){if(count>4.7){msg=count>8.2?'EQUIPES NO GRID':'LIBEREM A PISTA!';msgT=.25}else if(msg==='LIBEREM A PISTA!')msg=''}const ls=count>4?0:count>3?1:count>2?2:count>1?3:4;if(ls!==lightState){lightState=ls;if(ls>0&&ls<4)sfx('beep');if(ls===4)sfx('go')}
    const ac=!!(keys.ArrowUp||keys.KeyW);if(ac&&!FGAP)rocket=count<1.5&&count>1?1:-1;else if(!ac)rocket=0;FGAP=ac;
    if(count<=1){state='race';if(rocket===1){PL.boost=1.2;if(HR)HR.go=true;msg='LARGADA FOGUETE!';msgT=1.5}msg=msg||'JÁ!';msgT=msgT||1;lightState=4}
    updCam(dt);return}
  if(state!=='race'&&state!=='done')return;
  if(paused)return;
  raceT+=dt;if(state==='done')finT+=dt;
  trafStep(dt);
  // rubber band
  for(const k of KARTS){if(!k.ai){k.rub=1;continue}const diff=PL.prog-k.prog,R=DIF[cc].rub;k.rub=QL?1:CIR.draft?1+clamp(diff/260,-R[0],R[1]):1+clamp(diff/500,-R[0]-.03,R[1]-.03);if(k.rub>1)k.rub=1+(k.rub-1)*(k.sd??1)}
  if(QL&&QL.sim&&!QL.sim.done)simRun(QL.sim,400);ttPasso();
  for(const k of KARTS){let inp;if(k.dq)continue;dvDe(k);if(k.net){netKart(k,dt);continue}
    if(k.fin){inp=aiInput(k,dt);const vf=P2P?clamp((L-60-k.place*7-k.s)*.4,0,14):14;inp.acc=k.v<vf-.3;inp.brk=k.v>vf+(P2P?.6:2);if(P2P&&vf<=0){k.v=0;continue}}
    else if(k.ai||(PERF&&PERF.auto))inp=aiInput(k,dt);
    else{inp={acc:!!keys.ArrowUp||!!keys.KeyW,brk:!!keys.ArrowDown||!!keys.KeyS,st:(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0),hop:!!(keys.Space||keys.ShiftLeft||keys.KeyC),hopP:hit('Space')||hit('ShiftLeft')||hit('KeyC')};
      if(hit('KeyX')||hit('KeyE')||hit('ControlLeft'))useItem(k)}
    physics(k,inp,dt);
    if(k.roul>0){k.roul-=dt;if(k.roul<=0&&k===PL)sfx('item')}
    // voltas
    const lapsDone=Math.floor((k.prog)/LF);
    if(lapsDone>k.lap-1+(k.lap===0?1:0)&&k.prog>0){}
    const nl=Math.floor(k.prog/LF)+1;// volta atual (1..)
    if(nl>Math.max(1,k.lap)&&k.prog>0){if(k.lap>=1){k.laps.push(raceT-k.lapStart);k.lapStart=raceT;if(k===PL){if(TTM&&TTS)ttVolta(k.laps[k.laps.length-1]);else recLap(k.laps[k.laps.length-1])}if(k===PL&&!k.fin){if(nl===LAPS){msg='VOLTA FINAL!';msgT=2;sfx('final')}}}k.lap=nl;
      if(k.lap>LAPS&&!k.fin){k.fin=raceT;k.fp=k.prog;if(k===PL){finishRace()}}}
    if(k.lap===0&&k.prog>0){k.lap=1;k.lapStart=raceT}
    // parado (sem andar 8 m para a frente) por 1min30 = desclassificado, mesmo liderando
    if(!k.ai&&!k.fin&&state==='race'){if(k.pk==null||k.prog>k.pk+8){k.pk=k.prog;k.stopT=0}else{k.stopT+=dt;if(k.stopT>=STOPMAX)dsq(k,1)}}
  }
  obLiga(obV(PL));dvLiga(0);
  // kart x kart
  for(let i=0;i<KARTS.length;i++)for(let j=i+1;j<KARTS.length;j++){const a=KARTS[i],b=KARTS[j];if(a.dq||b.dq)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
    if(d<1.6&&d>0&&(Math.abs(a.prog-b.prog)<60||Math.abs(elv(a.s)-elv(b.s))<2.5)){const e=(1.6-d)/2,nx=dx/d,ny=dy/d;a.x-=nx*e;a.y-=ny*e;b.x+=nx*e;b.y+=ny*e;const bk=a.prog<b.prog?a:b,fr=bk===a?b:a,sg=bk===a?1:-1,rear=(nx*Math.cos(fr.m)+ny*Math.sin(fr.m))*sg>.55&&bk.v>fr.v-.5;
      // batida por trás: quem bateu perde velocidade; o da frente ganha um empurrão
      if(rear){const cl=Math.max(0,bk.v-fr.v);dano(bk,'tras',cl,0);fr.v+=Math.min(3.5,1.2+cl*.45);bk.v=bk.v*.62-.8;const ex=e*2;bk.x-=nx*sg*ex*.5;bk.y-=ny*sg*ex*.5;}
      else{danoLado(a,b,nx,ny);const av=(a.v+b.v)/2,tc=a.tc||(a.tc={}),p=time-(tc[j]??-9)>.25?.4:.05;tc[j]=time;a.v=a.v*.8+av*.2-p;b.v=b.v*.8+av*.2-p}if((a===PL||b===PL)&&a.bump<=0){sfx('bump');a.bump=.4}}}
  // caixas
  for(const b of BOXES){if(b.t>0){b.t-=dt;continue}for(const k of KARTS){if(k.net||k.dq)continue;if(Math.hypot(k.x-b.x,k.y-b.y)<1.6){b.t=3;if(NET)netEv({e:'box',i:BOXES.indexOf(b)});if(!k.item){k.item=itemRoll(k);k.roul=k===PL?1.2:.5;if(k===PL)sfx('box')}break}}}
  for(let i=PEELS.length-1;i>=0;i--){const p=PEELS[i];p.t-=dt;for(const k of KARTS){if(k.net)continue;if((k!==p.o||p.t<0)&&k.hz<.3&&Math.hypot(k.x-p.x,k.y-p.y)<1.2){spinOut(k);PEELS.splice(i,1);if(NET&&p.id)netEv({e:'rm',id:p.id});break}}}
  for(let i=SHOTS.length-1;i>=0;i--){const p=SHOTS[i];p.life-=dt;const pr=proj(p.x,p.y,p.idx);p.idx=pr.i;const ta=Math.atan2(TNY[pr.i],TNX[pr.i]);p.a+=adiff(ta,p.a)*Math.min(1,4*dt);
    p.x+=Math.cos(p.a)*p.v*dt;p.y+=Math.sin(p.a)*p.v*dt;let gone=p.life<0||Math.abs(pr.d)>(pr.d>0?WRA[pr.i]:WLA[pr.i]);
    for(const k of KARTS){if(k.net)continue;if(k===p.o&&p.life>3.2)continue;if(Math.hypot(k.x-p.x,k.y-p.y)<1.4){spinOut(k);gone=true;if(p.o===PL&&k!==PL&&!PL.fin)hlEv('hit',4.5,k.ci);if(NET&&p.id)netEv({e:'rm',id:p.id});break}}if(gone)SHOTS.splice(i,1)}
  // parciais: a cada 1/4 da volta guarda a hora em que cada kart passou
  {const Q=LF/4;for(const k of KARTS){const c=Math.floor(k.prog/Q);while(k.cpN<c){k.cpN++;k.cpT[k.cpN]=raceT;if(k===PL&&k.cpN<=LAPS*4&&!QL&&!TTM){gapN=k.cpN;gapT=6}}}}
  if(gapT>0)gapT-=dt;
  // colocação
  const rk=[...KARTS].sort((a,b)=>(a.dq||b.dq)?(a.dq?1:0)-(b.dq?1:0)||b.prog-a.prog:(a.fin&&b.fin)?a.fin-b.fin||(b.fp||0)-(a.fp||0):a.fin?-1:b.fin?1:b.prog-a.prog);rk.forEach((k,i)=>k.place=i+1);
  if(CH&&!NET&&!QL&&!FF)hlTick(dt);
  dvLiga(PL.alt|0);
  // contramão
  const ta=Math.atan2(TNY[PL.idx],TNX[PL.idx]);if(Math.cos(adiff(PL.m,ta))<-.3&&PL.v>3)wrongT+=dt;else wrongT=0;
  const nm=NAME[PL.idx];if(nm!==lastName){lastName=nm;nameT=3}nameT-=dt;msgT-=dt;
  if(state==='done'&&finT>(QL?3:5)&&!FF){if(QL){if(ncOn())ncQualiFim();else qualiDone()}else{
    // campeonato: se o jogador saiu (abandono ou desclassificação), a corrida dos outros é terminada na hora para valer a ordem final
    if(CH&&PL.dq&&!NET){FF=1;let n=0;try{while(KARTS.some(k=>!k.fin&&!k.dq)&&n<60*900){update(DT);n++}}finally{FF=0}}showResults()}}
  {const on=CIR.cobble&&PL.hz===0&&state!=='title'&&CIR.cobble.some(([a,b])=>{const s0=dvS(((PL.s%L)+L)%L);return s0>=a&&s0<b})&&Math.abs(PL.d)<HWA[PL.idx]+.4,gv=!on&&PL.hz===0&&state!=='title'&&onGrv(PL.s);cobK+=((on?1:gv?.42:CIR.flut&&PL.hz===0&&state!=='title'&&flutEm(PL.s)?.22:0)-cobK)*Math.min(1,dt*6);if(!on&&!gv&&cobK<.01)cobK=0}
  dvLiga(0);updCam(dt);engine()}

// ---- etapa 1: lente, rival, jogar agora e dicas (scripts/motor/corrida.js)
let E1={lente:1,ult:null,dica:{d:0,v:0,t:0}};try{const o=JSON.parse(localStorage.getItem('lbk3-e1')||'null');if(o&&typeof o==='object'){E1.lente=o.lente===0?0:1;if(o.ult&&o.ult.ci>=0)E1.ult={ci:o.ult.ci|0,cc:clamp(o.ult.cc|0,0,2),sel:clamp(o.ult.sel|0,0,7)};if(o.dica)for(const k of 'dvt')E1.dica[k]=o.dica[k]|0}}catch(e){}
function e1Salva(){try{localStorage.setItem('lbk3-e1',JSON.stringify(E1))}catch(e){}}
let LEN=0,TRM=0;
function lenteStep(dt){camVStep(dt);let a=0;if(E1.lente&&PL&&!PL.fin&&!PL.dq&&(state==='race'||state==='count')){const vm=CC[cc].v*(CIR.vmul?CIR.vmul[cc]:1);a=.11*clamp((PL.v/vm-.45)/.55,0,1.15)+.14*Math.max(PL.tp||0,PL.boost>0?.6:0)}
  LEN+=(a-LEN)*Math.min(1,dt*(a>LEN?4:2.2));if(LEN<.002)LEN=0;if(window.R3D)R3D.lente=LEN}
function treme1(f){if(E1.lente)TRM=Math.max(TRM,Math.min(7,f))}
function tremor(){if(!(TRM>.05)){TRM=0;return 0}const v=TRM*Math.sin(time*71)*RS;TRM*=.86;return v}
// rival: no campeonato, quem está mais perto do jogador na tabela; fora dele, o rival mais forte da corrida
let RVK=null,RV=null,E1S=null;
function rivalDe(){if(RVK===KARTS)return RV;RVK=KARTS;RV=null;const c=KARTS.filter(k=>k!==PL&&!k.dq);if(!c.length||QL)return null;
  if(NET){RV=c.find(k=>k.pid>=0)||null;if(RV)return RV}
  if(CH&&CH.pts&&CH.round>0){const me=CH.pts[PL.ci];RV=c.slice().sort((a,b)=>Math.abs(CH.pts[a.ci]-me)-Math.abs(CH.pts[b.ci]-me)||CH.pts[b.ci]-CH.pts[a.ci])[0]}
  else RV=c.slice().sort((a,b)=>b.skill-a.skill)[0];return RV}
function e1Nome(k){return(k.pname||nomeDe(k.ci)).toUpperCase()}
function e1Seg(k){const d=k.prog-PL.prog,v=Math.max(8,d>0?PL.v:k.v);return d/v}
function e1Num(t){const a=Math.abs(t);return(a>=10?Math.round(a)+'':a.toFixed(1).replace('.',','))+' s'}
function e1Txt(t,x,y,f,c,al){ctx.font=f+' '+FPOS;ctx.textAlign=al||'left';ctx.textBaseline='top';ctx.fillStyle='rgba(0,0,0,.8)';ctx.fillText(t,x+1,y+1.5);ctx.fillStyle=c;ctx.fillText(t,x,y)}
function e1Caixa(x,y,w,h,c){ctx.fillStyle='rgba(16,18,44,.82)';ctx.beginPath();ctx.roundRect(x,y,w,h,5);ctx.fill();ctx.strokeStyle=c;ctx.lineWidth=1.5;ctx.stroke()}
// dicas da primeira corrida: uma por vez; somem quando o jogador faz o que a dica ensina, ou depois de três vezes
let DCA=null,DCT=0,DCW=0;
function e1Fez(q){if(E1.dica[q]<9){E1.dica[q]=9;e1Salva()}if(DCA===q)DCT=Math.min(DCT,.4)}
function e1Dica(){const toque=MODE===2,D=E1.dica;if(DCT>0){DCT-=1/60;if(DCT<=0){DCA=null;DCW=6}return}if(DCW>0){DCW-=1/60;return}
  if(state!=='race'||QL||NET||PL.fin||PL.dq||raceT<4||PL.spin>0)return;let q=null;
  if((D.r||0)<3&&PL.sd<.8&&REP.some(o=>{const e=repDist(o,PL.s);return e>60&&e<190}))q='r';
  else if(D.v<3&&PL.draft&&PL.dt2>.3)q='v';
  else if(D.d<3&&!PL.drift&&PL.v>14){const m=curvaProx();if(m&&m.n>=1&&m.d<75&&m.d>25)q='d'}
  if(!q&&D.t<3&&PL.tb>0&&!(PL.tt>0)&&raceT>9&&PL.v>16&&turboReta(PL,CC[cc].v*(CIR.vmul?CIR.vmul[cc]:1),1))q='t';
  if(q){DCA=q;DCT=q==='d'?5:4.5;D[q]=(D[q]||0)+1;e1Salva()}}
function e1DicaHud(x,y){if(!DCA||DCT<=0)return;const toque=MODE===2,T={d:['DERRAPAGEM',toque?'Na curva, segure PULO e vire.':'Na curva, segure ESPAÇO e vire.','Solte na saída e ganhe impulso.'],v:['VÁCUO','Colado atrás de um rival','você ganha velocidade para passar.'],t:['TURBO',toque?'Reta livre: toque em TURBO.':'Reta livre: aperte X.','São 3 por corrida.'],r:['FAIXA DE REPARO','Passe por cima da faixa verde:','recupera até 25% da saúde.']}[DCA];
  ctx.save();ctx.globalAlpha=Math.min(1,DCT*3,1);e1Caixa(x-176,y,176,50,'#5fd2ff');e1Txt('DICA · '+T[0],x-168,y+5,'700 11px','#9fdcff');e1Txt(T[1],x-168,y+19,'600 12px','#fff');e1Txt(T[2],x-168,y+33,'600 12px','#fff');ctx.restore()}
function e1Hud(HL,HR){if(!PL||QL)return;
  if(E1S!==KARTS&&state==='race'){E1S=KARTS;if(!CH&&!NET&&!TTM){E1.ult={ci:CI,cc,sel};e1Salva()}}
  if(state!=='race'||PL.dq||PL.fin)return;const X=HR+504,Y=topoDir();
  const r=rivalDe();if(r&&!r.dq){const t=e1Seg(r),fr=t>0,rt=window.R3D&&R3D.on&&!r.pname&&!AVS[r.ci]?R3D.retrato(r.ci):null;
    e1Caixa(X-132,Y,132,36,'#b16cff');if(rt){ctx.save();ctx.beginPath();ctx.roundRect(X-128,Y+4,32,28,3);ctx.clip();ctx.imageSmoothingEnabled=true;ctx.drawImage(rt,rt.width*.3,rt.height*.04,rt.width*.44,rt.height*.47,X-128,Y+4,32,28);ctx.restore()}else{ctx.fillStyle=CHARS[r.ci].kart;ctx.fillRect(X-128,Y+4,32,28)}
    e1Txt('RIVAL',X-91,Y+3,'700 9px','#d3b3ff');const n=e1Nome(r);e1Txt(n.length>13?n.slice(0,12)+'.':n,X-91,Y+11,'italic 800 13px','#fff');
    e1Txt(r.fin?'JÁ CHEGOU':Math.abs(t)<.05?'LADO A LADO':e1Num(t)+(fr?' à frente':' atrás'),X-91,Y+23,'700 10px',r.fin||fr?'#ff9f9f':'#8ff0b0')}
  if(!(TTNT>0)){e1Dica();e1DicaHud(X,108)}
  // quem vem logo à frente e logo atrás
  const o=KARTS.filter(k=>!k.dq&&k!==PL);let a=null,b=null;for(const k of o){const d=k.prog-PL.prog;if(d>0&&!k.fin&&(!a||d<a.prog-PL.prog))a=k;if(d<=0&&(!b||d>b.prog-PL.prog))b=k}
  const x=HL+SOBE+104,nm=k=>{const n=e1Nome(k).split(' ');return n[n.length-1].slice(0,10)};
  if(a)e1Txt('▲ '+nm(a)+'  '+e1Num(e1Seg(a)),x,365,'700 12px','#ffb0b0');if(b)e1Txt('▼ '+nm(b)+'  '+e1Num(e1Seg(b)),x,382,'700 12px','#a5f3c0')}
// jogar agora: repete a última corrida avulsa (ou começa pelo Centro em 100cc)
function e1Ult(){const u=E1.ult||{ci:0,cc:1,sel};return{ci:u.ci<CIRCS.length?u.ci:0,cc:u.cc,sel:u.sel}}
function e1Corre(ci){CH=null;if(ci===LOADED){newRace();return}pick=ci;state='loading';ctx.fillStyle='#1d1b4a';ctx.fillRect(-OX,0,WL,448);txt('MONTANDO O CIRCUITO...',256,200,14,'#ffd23f','center');txt(CIRCS[ci].n,256,240,10,'#fff','center');
  musAntes(ci);setTimeout(async()=>{await loadCircuit(ci);CH=null;newRace();snap()},40)}
function jogarAgora(){const u=e1Ult();cc=u.cc;sel=u.sel;e1Corre(u.ci)}
function proximaPista(){e1Corre((CI+1)%CIRCS.length)}

