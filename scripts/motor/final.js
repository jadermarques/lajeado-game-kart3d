// Final do campeonato: pódio, troféu e festa.
let TFIN=null;
function finMsg(t,p){TFIN={t,p:clamp(p,0,1)};if(window.LBKT)LBKT.ve(TAPI)}
// chamado depois da última etapa: campeão vê o clipe e depois o pódio; os outros vão direto ao pódio
let CLP=null,POD=null;
async function chFinale(){const C0=CH,me=chTable()[0].ci===CH.sel;state='loading';HLJ=null;MU.end=null;const list=me?hlPick():[],nc=list.length;
  const wait=()=>new Promise(r=>setTimeout(r,0)),tot=list.length*Math.round(HLSEC/(nc||1)*hlFps())||1;
  const done=()=>list.reduce((a,h)=>{const q=HLF.get(hlId(h));return a+(q&&q.n===Math.round(HLSEC/nc*hlFps())?q.k:0)},0);
  finMsg(nc?'MONTANDO O SEU CLIPE...':'PREPARANDO O PÓDIO...',done()/tot);await wait();
  try{const rs=[...new Set(list.filter(h=>{const q=HLF.get(hlId(h));return!q||q.n!==Math.round(HLSEC/nc*hlFps())||q.k<q.n}).map(h=>h.r))].sort((a,b)=>(b===LOADED)-(a===LOADED));
    for(const r of rs){if(LOADED!==r){await loadCircuit(r);await wait()}restorePud();RAIN=null;const w=(CH.wx||{})[r];if(w){RAIN={a:w.a,len:w.len};PUD=w.pud.map(a=>({s:a[0],d:a[1],r:a[2],x:a[3],y:a[4]}));if(PUD.length)paintPud()}
      let t=performance.now();for(const h of list)if(h.r===r)while(!hlOne(h,nc))if(performance.now()-t>70){finMsg('MONTANDO O SEU CLIPE...',done()/tot);musicTick();await wait();t=performance.now()}
      restorePud();RAIN=null}
    for(let n=0;n<200&&list.some(h=>HLF.get(hlId(h)).w>0);n++)await new Promise(r=>setTimeout(r,20))}catch(e){console.error(e);list.length=0}
  if(LOADED!==0)await loadCircuit(0);pick=0;RAIN=null;KARTS=[];PL=null;podArt();
  const [a,b]=await Promise.all([list.length?crowdBuf(HLSEC,'clip',list.length):null,crowdBuf(PODT,'pod')]);
  if(CH!==C0)return;POD={crowd:b,t:0,st:0,top:chTable().slice(0,3),me,fx:[]};CLP=list.length?{list,t:-1,fr:list.flatMap(h=>HLF.get(hlId(h)).fr),bm:new Map(),crowd:a}:null;
  for(const k in pressed)pressed[k]=0;if(CLP)state='clip';else podStart()}
let CRS=null;
function crowdPlay(b,v){crowdStop();if(!AC||!b)return;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;g.gain.value=v;s.connect(g);g.connect(AC.destination);s.start();CRS={s,g}}
function crowdStop(){if(!CRS)return;const c=CRS;CRS=null;try{c.g.gain.setTargetAtTime(0,AC.currentTime,.12);c.s.stop(AC.currentTime+.6)}catch(e){}}
function clipStep(dt){const C=CLP,fps=hlFps(),nf=C.fr.length;if(C.t<0){C.w=(C.w||0)+dt;if(C.bm.get(0)&&C.bm.get(0).width||C.w>2){C.t=0;crowdPlay(C.crowd,.24)}}else C.t+=dt;
  const i=clamp(Math.floor(Math.max(0,C.t)/HLSEC*nf),0,nf-1);
  for(let j=i;j<Math.min(nf,i+8);j++)if(!C.bm.has(j)&&C.fr[j]){C.bm.set(j,1);createImageBitmap(C.fr[j]).then(b=>{if(CLP===C)C.bm.set(j,b)},()=>{})}
  for(let j=i;j>=0&&j>i-30;j--){const b=C.bm.get(j);if(b&&b.width){if(C.im&&C.im!==b)C.im.close&&C.im.close();C.im=b;for(const k of [...C.bm.keys()])if(k<j){const o=C.bm.get(k);if(o&&o.close)o.close();C.bm.delete(k)}break}}
  ctx.fillStyle='#000';ctx.fillRect(-OX,0,WL,448);if(C.im&&C.im.width){const s=Math.max(WL/C.im.width,448/C.im.height),w=C.im.width*s,h=C.im.height*s;ctx.imageSmoothingEnabled=false;ctx.drawImage(C.im,-OX+(WL-w)/2,(448-h)/2,w,h)}
  const nc=C.list.length,sg=HLSEC/nc,t=Math.max(0,C.t),n=Math.min(nc-1,Math.floor(t/sg)),h=C.list[n],u=t-n*sg;
  ctx.fillStyle='#000';ctx.fillRect(-OX,0,WL,40);ctx.fillRect(-OX,400,WL,48);
  txt('★ MELHORES MOMENTOS ★',256,8,12,'#ffd23f','center');txt(nomeDe(CH.sel)+' · CAMPEÃO '+CC[CH.cc].n,256,26,7,'#fff','center');
  const cp=hlCap(h),z=cp.length>26?9:12;txt(cp,256+Math.max(0,.25-u)*1600,408,z,'#ffd23f','center');txt('ETAPA '+(h.r+1)+' · '+CIRCS[h.r].n,256,430,7,'#cfe0ff','center');
  if(u>sg*.32&&u<sg*.72&&(u*3|0)%2===0)txt('CÂMERA LENTA',502+OX,50,7,'#fff','right');
  if(u<.18){ctx.fillStyle='rgba(255,255,255,'+(1-u/.18)+')';ctx.fillRect(-OX,40,WL,360)}
  if(t>HLSEC-.6){ctx.fillStyle='rgba(0,0,0,'+clamp((t-HLSEC+.6)/.6,0,1)+')';ctx.fillRect(-OX,0,WL,448)}
  if(C.t>=HLSEC||(C.t>.5&&(ok()||hit('Escape')))){for(const b of C.bm.values())if(b&&b.close)b.close();CLP=null;podStart()}}
// ---- pódio
const PODT=26,PODX=[0,-1.95,1.95],PODH=[1.15,.8,.5],PODC=['#ffd23f','#d5dbe2','#d98a4a'];let PODS=null;
function standModel(ch,pose){const B=[],box=(x0,x1,y0,y1,z0,z1,col)=>B.push({t:0,x0,x1,y0,y1,z0,z1,c:hex(col)});const rb=ch.head==='robo',skin=ch.head==='capi'?'#8a5a2b':rb?'#a8b0ba':'#e9b48c',pt=rb?'#6d7680':ch.head==='gaucho'?'#8a7a5a':ch.head==='vo'?'#8f5fd0':'#2b3350';
  const w=pose==='w0'?.16:pose==='w1'?-.16:0;box(-.12+w,.12+w,-.22,-.04,.08,.6,pt);box(-.12-w,.12-w,.04,.22,.08,.6,pt);box(-.12+w,.2+w,-.23,-.03,0,.1,'#1b1b1b');box(-.12-w,.2-w,.03,.23,0,.1,'#1b1b1b');
  box(-.18,.18,-.28,.28,.58,1.16,ch.shirt);box(.17,.2,-.2,.2,.62,.7,ch.kart);
  for(const s of[-1,1]){const y=(a,b)=>s<0?[-b,-a]:[a,b];if(pose==='up'||pose==='up2'){const e=pose==='up2'?.1:0;box(-.09,.09,...y(.26,.5),1.02,1.14,ch.shirt);box(-.08,.08,...y(.4,.54),1.1,1.55+e,ch.shirt);box(-.08,.08,...y(.38+e,.54+e),1.55+e,1.78+e,skin)}
    else{box(-.09+w*s,.09+w*s,...y(.28,.42),.78,1.12,ch.shirt);box(-.08+w*s,.08+w*s,...y(.29,.41),.6,.78,skin)}}
  // a cabeça é a mesma do piloto sentado no kart (peças depois do corpo), só mais alta
  for(const b of kartModel(ch).slice(KHEAD)){const c=Object.assign({},b);if(c.t){c.x+=.24;c.z+=.34}else{c.x0+=.24;c.x1+=.24;c.z0+=.34;c.z1+=.34}B.push(c)}return B}
const KHEAD=18;
function podSpr(B,rel){const SC=52,W=80,H=140,dz=(H*.28-3)/SC;for(const b of B){if(b.t)b.z-=dz;else{b.z0-=dz;b.z1-=dz}}return renderKart(B,rel,SC,W,H,.06)}
function trophy(c0,s){const [c,g]=c2(26,34);const d='#7a4a12';g.fillStyle='#2a1a0e';g.fillRect(6,28,14,6);g.fillStyle='#4a2f1a';g.fillRect(7,29,12,2);g.fillStyle=c0;g.fillRect(11,20,4,8);g.fillRect(8,26,10,2);g.beginPath();g.moveTo(5,3);g.lineTo(21,3);g.quadraticCurveTo(21,20,13,21);g.quadraticCurveTo(5,20,5,3);g.fill();
  g.strokeStyle=c0;g.lineWidth=2;g.beginPath();g.arc(5,9,4,1.2,5);g.stroke();g.beginPath();g.arc(21,9,4,-1.9,1.9);g.stroke();g.fillStyle='rgba(255,255,255,.75)';g.fillRect(8,5,2,10);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(17,5,3,9);g.fillStyle=d;g.font='7px '+FONT;g.textAlign='center';g.textBaseline='top';g.fillText(s,13.5,8);return thresh(toSpr(c))}
function podArt(){if(PODS)return;const S={};
  {const M=40,W=6.2*M,H=1.2*M,[c,g]=c2(W,H);[1,2,0].forEach(i=>{const h=PODH[i]*M,x=W/2+PODX[i]*M-.97*M,w=1.94*M,y=H-h;g.fillStyle='#f4f2ea';g.fillRect(x,y,w,h);g.fillStyle=PODC[i];g.fillRect(x,y,w,5);g.fillStyle='rgba(0,0,0,.14)';g.fillRect(x+w-4,y+5,4,h-5);g.fillRect(x,H-3,w,3);
      g.fillStyle='#1d1b4a';g.font=(i===0?24:i===1?18:12)+'px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillText(String(i+1),x+w/2+1,y+5+(h-5)/2+1)});S.pod=toSpr(c)}
  S.tr=PODC.map((c,i)=>trophy(c,String(i+1)));S.dr={};PODS=S}
function podDr(ci){return PODS.dr[ci]||(PODS.dr[ci]={dn:podSpr(standModel(CHARS[ci],'dn'),Math.PI),up:podSpr(standModel(CHARS[ci],'up'),Math.PI),up2:podSpr(standModel(CHARS[ci],'up2'),Math.PI),
  l0:podSpr(standModel(CHARS[ci],'w0'),Math.PI/2),l1:podSpr(standModel(CHARS[ci],'w1'),Math.PI/2),r0:podSpr(standModel(CHARS[ci],'w0'),-Math.PI/2),r1:podSpr(standModel(CHARS[ci],'w1'),-Math.PI/2)})}
function podStart(){if(!POD)return;POD.t=0;POD.st=0;POD.ev={};POD.fx=[];for(const r of POD.top)podDr(r.ci);MU.key='';lightState=4;state='podio';crowdPlay(POD.crowd,.24)}
// ordem: 3º, 2º e campeão sobem; depois o dirigente entrega os troféus na mesma ordem; então a festa
const PODIN=[6.2,3.6,1],PODTR=[13.4,11.7,10];let XTRA=[];
function podStep(dt){const P=POD;P.t+=dt;const t=P.t,s0=S0-5,once=(k,f)=>{if(!P.ev[k]){P.ev[k]=1;f()}};XTRA=[];
  const p0=ptAt(s0,0),th=Math.atan2(TNY[idxOf(s0)],TNX[idxOf(s0)]),fx=Math.cos(th),fy=Math.sin(th),put=(lat,fwd,z,s,w)=>XTRA.push([p0[0]-fy*lat+fx*fwd,p0[1]+fx*lat+fy*fwd,z,s,w]);
  const ds=9.4-1.5*smst(0,8,t),sw=Math.sin(t*.35)*.10;cam={x:p0[0]-ds*Math.cos(th+sw),y:p0[1]-ds*Math.sin(th+sw),a:th+sw};
  put(0,0,0,PODS.pod,6.2);
  const party=t>PODTR[0]+1.2,fr=(t*(party?9:6)|0);
  for(let n=0;n<34;n++){const sd=n&1?1:-1,row=(n>>1)%4,lat=sd*(3.75+row*.62+((n*37)%10)/40),fw=1.2-((n>>1)/4|0)*1.05-((n*13)%7)/14;put(lat,fw,Math.abs(Math.sin(t*(party?9:6)+n*1.7))*(party?.32:.14),SPRITES['fan'+(n*5%NF)+((fr+n)&1)],.95)}
  P.top.forEach((r,i)=>{const D=podDr(r.ci),t0=PODIN[i],u=t-t0;if(u<0)return;const sd=PODX[i]<0||i===0?-1:1,lat0=sd*3.4,x=PODX[i],h=PODH[i];let lat,z,s,fw=-.12;
    if(u<1.5){const k=u/1.5,e=x+sd*(i===0?0:1.2);lat=lat0+(e-lat0)*k;z=0;fw=-1.0;s=D[(sd<0?'l':'r')+((t*7|0)&1)]}
    else if(u<2.05){const k=(u-1.5)/.55,e=x+sd*(i===0?0:1.2);lat=e+(x-e)*k;z=h*k+Math.sin(Math.PI*k)*.7;fw=-1.0+.88*k;s=D.up;once('j'+i,()=>sfx('hop'))}
    else{once('c'+i,()=>{sfx('win')});const got=t>PODTR[i]+.9;lat=x;z=h+(got&&party?Math.abs(Math.sin(t*6+i*2))*.16:u<3?Math.abs(Math.sin((u-2.05)*8))*.12:0);s=got?D[((t*4+i)|0)&1?'up':'up2']:u<3.2?D.up:D.dn;
      const q=t-PODTR[i]-.4;if(q>0){const k=clamp(q/.5,0,1),tz=1.95+(r.ci===5||r.ci===1||r.ci===6?.12:0);put(lat*1,fw-.25-(1-k)*.75,(1.0+(z+tz-1.0)*k)+Math.sin(Math.PI*k)*.35,PODS.tr[i],.62);if(k>=1)once('t'+i,()=>{sfx('final');podBurst(lat,h+2.3,i)})}}
    put(lat,fw,z,s,80/52)});
  // dirigente de terno: passa na frente do pódio com o troféu na mão
  if(t>8.6&&t<15.2){const X=[[8.6,5],[10,PODX[2]],[10.6,PODX[2]],[11.7,PODX[1]],[12.3,PODX[1]],[13.4,PODX[0]],[14,PODX[0]],[15.2,-5]];let lat=5;for(let i=1;i<X.length;i++)if(t>=X[i-1][0])lat=X[i-1][1]+(X[i][1]-X[i-1][1])*clamp((t-X[i-1][0])/(X[i][0]-X[i-1][0]),0,1);
    put(lat+.55,-1.15,Math.abs(Math.sin(t*9))*.04,SPRITES['fan5'+((t*5|0)&1)],.95);const n=[2,1,0].find(i=>t<PODTR[i]+.4);if(n!==undefined)put(lat,-1.25,.85,PODS.tr[n],.62)}
  render();ctx.imageSmoothingEnabled=false;limpa(0);XTRA=[];
  // festa na tela: fogos, espumante e papel picado
  if(party){if(!P.nf||t>P.nf){P.nf=t+.55;const c=['#ff3b30','#ffd23f','#34c759','#1f8fff','#ff7ad9','#fff'][Math.random()*6|0],x=Math.random()*(WL-80)+40-OX,y=30+Math.random()*90;for(let i=0;i<34;i++){const a=i/34*6.283,v=50+Math.random()*50;P.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:45,t:1.1,c,s:3})}if(AC){noise(.35,.07);tone(120,.25,'triangle',.08)}}
    for(let i=0;i<3;i++){const q=podXY(PODX[i]+.5,-.5,PODH[i]+1.7);for(let n=0;n<2;n++)P.fx.push({x:q[0],y:q[1],vx:(i===1?70:i===2?-70:(n?60:-60))+(Math.random()-.5)*60,vy:-120-Math.random()*70,g:260,t:1,c:n?'#fff':'#fff3c4',s:3})}}
  for(let i=P.fx.length-1;i>=0;i--){const p=P.fx[i];p.t-=dt;if(p.t<0){P.fx.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;ctx.globalAlpha=Math.min(1,p.t*2);ctx.fillStyle=p.c;ctx.fillRect(p.x|0,p.y|0,p.s,p.s)}ctx.globalAlpha=1;
  if(t>8){const CF=['#ff3b30','#ffd23f','#34c759','#1f8fff','#ff7ad9'],n=party?130:40;for(let i=0;i<n;i++){const h1=(i*.618)%1,h2=(i*.7548)%1,y=((t*(60+h2*80)+h1*470)%470)-12,x=(h2*WL+Math.sin(t*2+i)*14)%WL-OX;if(!party&&t-8<y/80)continue;ctx.fillStyle=CF[i%5];ctx.fillRect(x|0,y|0,4,4)}}
  let i=-1;for(const j of[2,1,0])if(t>=PODIN[j])i=j;for(const j of[2,1,0])if(t>=PODTR[j]-.6)i=j;
  ctx.fillStyle='rgba(13,11,42,.82)';ctx.fillRect(-OX,400,WL,48);
  if(party){const w=P.top[0];txt(P.me?'VOCÊ É O CAMPEÃO!':nomeDe(w.ci)+' É CAMPEÃO!',256,408,P.me?15:13,'#ffd23f','center');txt('ENTER: classificação final',256,432,7,(t*2|0)&1?'#fff':'#b9b3ff','center')}
  else if(i>=0){const r=P.top[i];txt((i===0?'CAMPEÃO: ':(i+1)+'º LUGAR: ')+nomeDe(r.ci)+(r.ci===CH.sel?' (VOCÊ)':''),256,408,11,PODC[i],'center');txt(r.pts+' pontos',256,430,8,'#fff','center')}
  else txt('PÓDIO DO CAMPEONATO · '+CC[CH.cc].n,256,416,10,'#ffd23f','center');
  if(t>PODT-1&&!P.rp){P.rp=1;crowdPlay(P.crowd,.18)}
  if(t>1&&(ok()||hit('Escape'))){if(!party&&t<PODTR[0]-1){P.t=PODTR[0]-1;if(MU.key==='podio')MU.s=Math.max(MU.s,80);return}crowdStop();state='camp';CHP='end';menuI=0;MU.end=null}}
function podXY(lat,fw,z){const s0=S0-5,p0=ptAt(s0,0),i=idxOf(s0),th=Math.atan2(TNY[i],TNX[i]),fx=Math.cos(th),fy=Math.sin(th),x=p0[0]-fy*lat+fx*fw-cam.x,y=p0[1]+fx*lat+fy*fw-cam.y,ca=Math.cos(cam.a),sa=Math.sin(cam.a),zz=x*ca+y*sa;return[256+(-x*sa+y*ca)*360/zz,156+(3-z)*360/zz]}
function podBurst(lat,z,i){const q=podXY(lat,-.3,z);for(let n=0;n<30;n++){const a=n/30*6.283,v=40+Math.random()*60;POD.fx.push({x:q[0],y:q[1],vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,g:80,t:.9,c:PODC[i],s:3})}}
