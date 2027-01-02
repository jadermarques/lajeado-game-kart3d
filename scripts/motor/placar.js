// Só no Kart 3D (testes de 28 dez 2026): acertos de placar, recordes e campeonato.
// ---------------------------------------------------------------- HUD e telas (desenho em 2x)
const fmt=t=>{if(t==null||!isFinite(t))return"--'--\"--";t+=1e-6;const m=Math.floor(t/60),s=Math.floor(t%60),c=Math.floor(t*100%100);return m+"'"+String(s).padStart(2,'0')+'"'+String(c).padStart(2,'0')};
function txt(t,x,y,size,col,align,sh){ctx.font=size+'px '+FONT;ctx.textAlign=align||'left';ctx.textBaseline='top';if(sh!==false){ctx.fillStyle='#000';ctx.fillText(t,x+2,y+2)}ctx.fillStyle=col||'#fff';ctx.fillText(t,x,y)}
function cabe(t,x,y,size,col,align,w){ctx.font=size+'px '+FONT;while(size>6&&ctx.measureText(t).width>w)ctx.font=--size+'px '+FONT;txt(t,x,y,size,col,align)}
let MINI;
function buildMini(){const xs=[...TX],ys=[...TY];const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);const sc=Math.min(80/(x1-x0),110/(y1-y0));
  MINI={x0,y0,sc,w:(x1-x0)*sc,h:(y1-y0)*sc}}
function drawMini(X,Y){ctx.save();ctx.translate(X,Y);ctx.lineJoin='round';const m=MINI;ctx.beginPath();for(let i=0;i<=(P2P?N-1:N);i+=3){const j=i%N;const x=(TX[j]-m.x0)*m.sc,y=(TY[j]-m.y0)*m.sc;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}if(!P2P)ctx.closePath();if(DV&&DV.ok)for(const [a,b] of DV.br)for(let i=a;i<=b;i+=3){const x=(TX[i]-m.x0)*m.sc,y=(TY[i]-m.y0)*m.sc;i>a?ctx.lineTo(x,y):ctx.moveTo(x,y)}
  ctx.strokeStyle='rgba(0,0,0,.6)';ctx.lineWidth=9;ctx.stroke();ctx.strokeStyle='#d9d4c8';ctx.lineWidth=5;ctx.stroke();if(!QL)repMini(m);
  if(P2P){const e=ptAt(D.fin,0),ex=(e[0]-m.x0)*m.sc,ey=(e[1]-m.y0)*m.sc;for(let a=0;a<4;a++)for(let b=0;b<3;b++){ctx.fillStyle=(a+b)&1?'#111':'#fff';ctx.fillRect(ex-6+a*3,ey-4+b*3,3,3)}}
  const s=ptAt(S0,0);ctx.fillStyle='#fff';ctx.fillRect((s[0]-m.x0)*m.sc-4,(s[1]-m.y0)*m.sc-1,8,3);
  for(const k of[...KARTS.filter(k=>k!==PL).reverse(),PL]){const x=(k.x-m.x0)*m.sc,y=(k.y-m.y0)*m.sc;ctx.fillStyle='#000';ctx.fillRect(x-4,y-4,8,8);ctx.fillStyle=CHARS[k.ci].kart;ctx.fillRect(x-3,y-3,6,6);if(k===PL){ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(x-5,y-5,10,10)}}
  ctx.restore()}
const ICONS=[null,icon(1),icon(2),icon(3)];
// telinha das parciais: diferença de tempo de cada kart para o jogador no último 1/4 de volta
let gapT=0,gapN=0;
// paralelepípedo (Alberto Torres): trepidação leve da imagem e ronco grave; cobK vai de 0 a 1
const onGrv=s=>{if(!CIR||!CIR.gravel)return false;s=dvS(s);return CIR.gravel.some(q=>s>=q[0]&&s<q[1])};
let cobK=0;function cobY(){if(!cobK||!PL||paused)return 0;const a=cobK*clamp(Math.abs(PL.v)/16,0,1);return a?(Math.random()-.5)*2.2*a+Math.sin(time*47)*.5*a:0}
function gapRows(){const n=gapN,Tp=PL.cpT[n],P=n*LF/4;
  return KARTS.map(k=>{let g,est=false;if(k===PL)g=0;else if(k.cpT[n]!=null)g=k.cpT[n]-Tp;else{g=(raceT-Tp)+Math.max(0,P-k.prog)/Math.max(k.v,4);est=true}
    return{k,g,est,n:(k.pname||(k===PL&&netName)||(k===PL?'VOCÊ':nomeDe(k.ci))).toUpperCase()}}).sort((a,b)=>a.g-b.g||(a.k===PL?-1:1))}
function sec(g){return Math.abs(g).toFixed(1).replace('.',',')+'s'}
// indicador de vácuo: só mostra, não mexe na física (lê as mesmas regras do vácuo em physics: 3 a 24 m atrás, até 1,7 m de lado, acima de metade da velocidade)
let vacA=0,vacL=null,vacThr=null,vacThrT=0;
function vacInfo(){if(!(CIR.draft||CIR.vac)||!PL||PL.fin||PL.spin>0||state!=='race')return null;
  const vm=CIR.vmul?CIR.vmul[cc]:1,vth=CC[cc].v*vm*.5;let best=null;
  for(const o of KARTS){if(o===PL)continue;const ds=o.prog-PL.prog,dd=o.d-PL.d;if(ds>1.5&&ds<40&&Math.abs(dd)<4.5&&(!best||ds<best.ds))best={o,ds,dd}}
  // defesa: alguém atrás pegando o seu vácuo (mesma regra, vista do outro lado); funciona igual no online
  let thr=null;for(const o of KARTS){if(o===PL)continue;const ds=PL.prog-o.prog,dd=o.d-PL.d;if(ds>3&&ds<24&&Math.abs(dd)<1.7&&o.v>vth&&PL.v>vth*.8&&(!thr||ds<thr.ds))thr={o,ds,dd:-dd}}
  const atk=best&&PL.draft;
  if(thr&&!atk){const room=[PL.d+HWA[PL.idx],HWA[PL.idx]-PL.d];thr.side=room[0]>room[1]?-1:1;thr.st=4;thr.t='VÁCUO EM VOCÊ';thr.back=1;vacThr=thr.o;vacThrT=0;return thr}
  if(vacThr&&!atk){vacThrT+=1/60;const o=vacThr,ds=PL.prog-o.prog;if(vacThrT<1.4&&ds>0&&ds<30)return{o,ds,dd:o.d-PL.d,st:5,t:'VÁCUO CORTADO',back:1};vacThr=null}
  if(!best)return null;const{o,ds,dd}=best;let st,t;
  if(PL.draft){const room=[o.d+HWA[o.idx],HWA[o.idx]-o.d];const side=room[0]>room[1]?-1:1;
    if(PL.dt2>.8&&ds<10&&PL.v>=o.v-.3){st=3;t='ULTRAPASSE'}else{st=2;t='NO VÁCUO'}best.side=side}
  else if(ds>=24){st=0;t='APROXIME'}
  else if(PL.v<=vth){st=1;t='ACELERE'}
  else if(o.v<=vth*.8){st=1;t='LENTO DEMAIS'}
  else{st=1;t=Math.abs(dd)>=1.7?'ALINHE ATRÁS':'APROXIME'}
  best.st=st;best.t=t;return best}
function drawVac(){const v=vacInfo();vacA+=((v?1:0)-vacA)*.18;if(v)vacL=v;if(vacA<.03||!vacL)return;const V=vacL;
  const C=['#9aa0b4','#ffd23f','#5fe07a','#5fe07a','#ff7a3c','#5fe07a'][V.st];const [x,y]=vacXY(),w=140,h=40;
  ctx.save();ctx.globalAlpha=vacA;ctx.fillStyle='rgba(8,10,40,.45)';ctx.fillRect(x,y,w,h);ctx.strokeStyle=C;ctx.lineWidth=2;ctx.strokeRect(x+1,y+1,w-2,h-2);
  // radar: pista vista de cima, 40 m à frente, ±4,5 m de lado; faixa do vácuo em destaque
  const rx=x+5,ry=y+4,rw=30,rh=32,mx=rw/9,my=rh/40,cx=rx+rw/2;
  ctx.fillStyle='rgba(255,255,255,.08)';ctx.fillRect(rx,ry,rw,rh);
  let oy;if(V.back){const my2=rh/30;ctx.fillStyle=V.st===4?'rgba(255,122,60,.4)':'rgba(255,255,255,.12)';ctx.fillRect(cx-1.7*mx,ry+4+3*my2,3.4*mx,21*my2);
    ctx.fillStyle='#fff';ctx.fillRect(cx-2,ry+1,4,4);ctx.fillStyle=CHARS[V.o.ci].kart;oy=ry+3+Math.min(28,V.ds)*my2;ctx.fillRect(cx+V.dd*mx-2,oy-2,4,4);
    if(V.st===4&&((time*5|0)&1)){const d=V.side;ctx.fillStyle=C;ctx.beginPath();ctx.moveTo(cx+d*12,ry+3);ctx.lineTo(cx+d*6,ry-1);ctx.lineTo(cx+d*6,ry+7);ctx.fill()}}
  else{ctx.fillStyle=V.st>=2?'rgba(95,224,122,.35)':'rgba(255,255,255,.14)';ctx.fillRect(cx-1.7*mx+V.dd*mx,ry+rh-24*my,3.4*mx,21*my);
  ctx.fillStyle='#fff';ctx.fillRect(cx-2,ry+rh-4,4,4);
  ctx.fillStyle=CHARS[V.o.ci].kart;oy=ry+rh-Math.min(40,V.ds)*my;ctx.fillRect(cx+V.dd*mx-2,oy-2,4,4)}
  txt(V.t,x+42,y+6,7,(V.st===3||V.st===4)&&((time*5|0)&1)?'#ffffff':C,'left');
  if(V.st>=4){const nm=(V.o.pname||nomeDe(V.o.ci)).toUpperCase().slice(0,9);txt(V.st===4?V.side<0?'DESVIE À ESQ.':'DESVIE À DIR.':nm+' PERDEU',x+42,y+25,6,V.st===4?'#ffd0b8':'#cfe0ff','left',false);ctx.restore();return}
  if(V.st===3){ctx.font='7px '+FONT;const tw=ctx.measureText(V.t).width,ax=x+42+tw+8,d=V.side;ctx.fillStyle=C;ctx.beginPath();ctx.moveTo(ax+d*5,y+9.5);ctx.lineTo(ax-d*2,y+5);ctx.lineTo(ax-d*2,y+14);ctx.fill();
    const bx=cx+(V.dd+d*2.2)*mx;ctx.beginPath();ctx.moveTo(bx+d*3,oy+6);ctx.lineTo(bx-d*1,oy+3);ctx.lineTo(bx-d*1,oy+9);ctx.fill()}
  if(V.st>=2){const f=Math.min(1,(PL.dt2||0)/.8);ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(x+42,y+25,w-50,8);ctx.fillStyle=f>=1?'#5fe07a':'#ffd23f';ctx.fillRect(x+43,y+26,(w-52)*f,6)}
  else txt(Math.round(V.ds)+' m'+(Math.abs(V.dd)>=1.7?' · LADO '+Math.abs(V.dd).toFixed(1).replace('.',','):''),x+42,y+25,6,'#cfe0ff','left',false);
  ctx.restore()}
function drawGaps(HL){if(!(gapT>0)||!PL||PL.cpT[gapN]==null)return;const R=gapRows(),a=Math.min(1,gapT*2,(6-gapT)*4);
  ctx.save();ctx.globalAlpha=a;const x=HL+8,y=100,w=158,rh=19,h=40+R.length*rh+14;
  ctx.fillStyle='rgba(8,10,40,.42)';ctx.fillRect(x,y,w,h);ctx.strokeStyle='rgba(255,210,63,.7)';ctx.lineWidth=2;ctx.strokeRect(x+1,y+1,w-2,h-2);
  const q=(gapN-1)%4+1,lp=Math.floor((gapN-1)/4)+1;
  txt(q===4?(P2P?'CHEGADA':'VOLTA '+lp+' COMPLETA'):'PARCIAL '+q+'/4'+(LAPS>1?' · V'+lp:''),x+w/2,y+7,7,'#ffd23f','center',false);
  const me=R.findIndex(r=>r.k===PL);let top;
  if(me===0)top=R.length>1?'LIDERA POR '+sec(R[1].g):'VOCÊ NA FRENTE';else top='1º ESTÁ '+sec(R[0].g)+' À FRENTE';
  txt(top,x+w/2,y+22,6,me===0?'#9fe8a8':'#fff','center',false);
  R.forEach((r,i)=>{const yy=y+38+i*rh,mine=r.k===PL;if(mine){ctx.fillStyle='rgba(255,210,63,.3)';ctx.fillRect(x+3,yy-5,w-6,rh)}
    ctx.fillStyle=CHARS[r.k.ci].kart;ctx.fillRect(x+27,yy+1,5,7);
    txt((i+1)+'º',x+7,yy,7,mine?'#ffd23f':'#cfe0ff','left');txt(r.n.slice(0,9),x+35,yy,7,mine?'#ffd23f':'#fff','left');
    if(!mine)txt((r.g<0?'-':'+')+sec(r.g),x+w-6,yy,7,r.g<0?'#ff9a3c':'#7ee08a','right')});
  txt('- à frente  + atrás',x+w/2,y+h-13,6,'#9a96c6','center',false);ctx.restore()}
const topoDir=()=>MODE===2?50:46;
function velX(HL){return Math.max(HL+150,HL+SOBE+(TTM&&TTS?136:112))}
// nome da rua: a letra diminui até caber entre a volta e a coluna da direita
function ruaHud(){if(!lastName)return;let fs=10;ctx.font=fs+'px '+FONT;while(ctx.measureText(lastName).width>214&&fs>5){fs--;ctx.font=fs+'px '+FONT}const w=ctx.measureText(lastName).width+16,x=296-w/2,fl=nameT>2.4&&((time*8|0)&1);ctx.fillStyle=fl?'#ffd23f':'#fff';ctx.fillRect(x-3,6,w+6,24);ctx.fillStyle='#14713a';ctx.fillRect(x,9,w,18);txt(lastName,296,18-fs/2,fs,'#fff','center',false)}
function driftHud(HL){const x=velX(HL),c=PL.dc>2?'#ff9a1f':PL.dc>1?'#5fd2ff':'#888';ctx.fillStyle='#000';ctx.fillRect(x,398,104,12);ctx.fillStyle=c;ctx.fillRect(x+2,400,Math.min(100,PL.dc/2*100),8)}
// vácuo: embaixo, à direita da velocidade; se o botão TURBO do toque chega até ali, sobe para cima dele
let BTX=1e9,BTY=1e9;
function vacXY(){const x=Math.max(262,velX(-OX)+110);return x+142>BTX&&BTY<444?[x,BTY-46]:[x,402]}
function confete(){if(CIR.party&&PL&&PL.fin&&PL.place<=3&&(state==='done'||state==='result')){const CF=['#ff3b30','#ffd23f','#34c759','#1f8fff','#ff7ad9','#ffffff','#ff9f0a'];
    for(let i=0;i<230;i++){const h1=(i*0.6180339)%1,h2=(i*0.754877)%1,sp=70+h2*90;const y=((time*sp+h1*470)%470)-12,x=((h2*WL+Math.sin(time*2.2+i)*18+(i%2?-1:1)*y*.12)%WL+WL)%WL-OX;ctx.fillStyle=CF[i%7];const w=(Math.sin(time*9+i)*.5+.5)*6+1.5;ctx.fillRect(x,y,w,4)}}}
function hud(){dvLiga(PL?PL.alt|0:0);try{hudC()}finally{dvLiga(0)}}
function hudC(){if(state==='result'){confete();return}if(SOBN--<=0){SOBN=30;sobrepoe()}pausaHud();
  const HL=-OX,HR=OX;if(P2P)cabe((QL?'QUALI · ':'')+'KM '+(clamp(PL.prog,0,LF)/1000).toFixed(1).replace('.',',')+'/'+(LF/1000).toFixed(1).replace('.',','),HL+14,14,QL?9:12,'#ffd23f','left',156);else txt((QL?'QUALI · VOLTA ':'VOLTA ')+Math.min(LAPS,Math.max(1,PL.lap))+'/'+LAPS,HL+14,QL?15:12,QL?9:16,'#ffd23f');
  txt(fmt(raceT),HL+14,36,16,'#fff');
  {const r=REC[recK];if(recNew||recLapNew)cup(HL+124,57,1.2,recFlash>0);if(r&&r.race!=null)txt('REC '+fmt(r.race),HL+16,58,8,'#ffd23f');if(recFlash>0){recFlash-=1/60;if((time*6|0)&1)txt(recNew?'NOVO RECORDE!':'RECORDE DE VOLTA!',HL+16,78,8,'#fff6c0')}}
  // item
  if(false){const ic=PL.roul>0?ICONS[1+((time*14|0)%3)]:ICONS[PL.item];ctx.imageSmoothingEnabled=false;ctx.drawImage(ic,HR+432,22,48,48)}
  // posição
  if(QL){const lp=PL.laps,b=lp.length?Math.min(...lp):null;txt('MELHOR VOLTA',HL+SOBE+18,350,8,'#9fe8a8');txt(fmt(b),HL+SOBE+18,364,14,'#fff');if(PL.lap>=1&&!PL.fin)txt('VOLTA ATUAL '+fmt(raceT-PL.lapStart),HL+SOBE+18,384,8,'#cfe0ff')}
  else if(PL.dq)txt(PL.dq===2?'ABANDONO':'DESQ.',HL+SOBE+18,380,20,'#ff7a6a');
  else if(TTM&&TTS)ttLapHud(HL+SOBE);else{const p=PL.place;posHud(HL+SOBE,p)}
  if(CH&&!NET&&!QL)txt('CAMPEONATO · ETAPA '+(CH.round+1)+'/'+CIRCS.length,HR+504,topoDir()+42,6,'#ffd23f','right');
  // parado: aviso a partir de 30 s; com 1min30 desclassifica
  if(PL.stopT>30&&!PL.fin&&!PL.dq&&state==='race'&&!paused){const r=Math.ceil(STOPMAX-PL.stopT);ctx.fillStyle='rgba(120,0,0,.78)';ctx.fillRect(96,218,320,52);
    txt('KART PARADO!',256,224,14,(time*4|0)&1?'#fff':'#ffd23f','center');txt('DESCLASSIFICAÇÃO EM '+r+' s',256,248,10,'#fff','center')}
  // velocidade
  txt(Math.max(0,Math.round(PL.v*3.6))+' km/h',velX(HL),416,12,'#fff');
  if(!paused)visor(HL+SOBE);curvaHud();e1Hud(HL,HR);ttHud(HL,HR);
  // turbo da derrapagem
  if(PL.drift)driftHud(HL);
  if(CIR.vmul&&PL.v>28||PL.tp>.05){const a=Math.max(CIR.vmul?clamp((PL.v-28)/14,0,1):0,(PL.tp||0)*.7);ctx.strokeStyle='rgba(255,255,255,'+(.18+.4*a).toFixed(2)+')';ctx.lineWidth=2;ctx.beginPath();
    for(let k=0;k<10+a*14;k++){const r=((k*97+(time*60|0)*31)%1000)/1000,an=(k*2.399+r*.3)%(2*Math.PI),cy=200,R0=170+r*60,R1=R0+30+a*70;const c=Math.cos(an),sn=Math.sin(an)*.8;if(sn<-.2)continue;
      ctx.moveTo(256+c*R0,cy+sn*R0);ctx.lineTo(256+c*R1,cy+sn*R1)}ctx.stroke()}
  if(NET)txt('ONLINE'+(NET.ping?' '+NET.ping+' ms':''),HR+504,topoDir()+42,6,'#9fe8a8','right');
  if(!(paused&&MODE===2))drawMini(HR+400,286-SOBM);
  if(!paused)drawGaps(HL);drawVac();
  // placa de rua
  confete();
  ruaHud();
  if(TMPO&&state!=='title')tpHud();else if((WIN||CIR.wx&&rainK>.3)&&state!=='title'){const rn=rainK>.3;ctx.fillStyle=rn?'#1f4fb8':'#5a6a78';ctx.fillRect(rn?218:236,33,rn?156:120,13);txt(rn?'CHUVA · PISTA MOLHADA':'INVERNO · 9°C',296,36,7,'#fff','center',false)}
  
  if(!paused&&msgT>0&&msg)aviso(msg,164,24,'#ffd23f');
  if(!paused&&wrongT>1&&Math.floor(time*3)&1)aviso('CONTRAMÃO!',192,22,'#ff4a3a');
  if(state==='count'&&lightState>=1&&lightState<=3)txt(String(4-lightState),256,194,40,'#fff','center')
  if(paused){ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(-OX,0,WL,448);txt('PAUSA',256,190,28,'#ffd23f','center');if(MODE===2)pausaToque();else{txt(CH?(QL?(PL.laps.length?'P volta · Esc encerra a qualificação':'P volta · Esc desiste (larga em último)'):'P volta · Esc abandona (0 ponto)'):'P para voltar · Esc para o menu',256,240,10,'#fff','center');txt((padName?'SHARE sai · ':'')+'R volta à tela inicial',256,264,10,'#ffd23f','center')}}
}
