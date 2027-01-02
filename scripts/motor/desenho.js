// Desenho do quadro: chama o mundo 3D e guarda o desenho 2D de apoio. Cor de cada ponto de parede (facCol).
let LEDR=null,ledOrd=[];
function limpa(y){if(window.R3D&&R3D.on){ctx.clearRect(-OX,0,WL,448);return}ctx.imageSmoothingEnabled=false;if(y)ctx.drawImage(buf,-OX,-2+y,WL,452);else ctx.drawImage(buf,-OX,0,WL,448)}
function render(){if(window.R3D&&R3D.on){clima3D();R3D.quadro();return}render2D()}
function clima3D(){dvLiga(PL?PL.alt|0:0);try{climaC()}finally{dvLiga(0)}}
function climaC(){
  if(CIR&&CIR.luar)luarPasso();else if(CIR&&CIR.night){DUSK=1;NW=.62}else{DUSK=CIR&&CIR.dusk?((state==='race'||state==='done'||state==='result')&&PL?clamp((CIR.d0||0)+PL.prog/(LF*LAPS)*(CIR.d1||1),0,1):(state==='count'?0:.15)):-1;NW=DUSK<0?0:clamp((DUSK-.42)/.4,0,1)}
  const now=performance.now(),dt=Math.min(.1,(now-lastR)/1000||0);lastR=now;const cp=proj(cam.x,cam.y,PL&&state!=='title'?PL.idx:-1),cs=cp.s;camE=elv(cs);const tg=SLP[cp.i]*.6;camP+=(tg-camP)*Math.min(1,dt*3);const lt=HV?2.2*smst(1,7,HMP?hmp(cs):camE):0;camL+=(lt-camL)*Math.min(1,dt*2.5);CAMH=3+camL;Y0=H0+F*camP-camL*F/CAMD+(CIR.night&&state!=='title'?tilt7(cs)*RS:0);
  if(CIR.night)stepNWK();
  WIN=!!(CIR&&CIR.winter);if(WIN||(CIR&&CIR.wx)){const tk=TMPO?TMPO.chuva:PL&&state!=='title'?wetAt(PL.s):0;rainK+=(tk-rainK)*.08;if(rainK<.01)rainK=0}else rainK=0}
function render2D(){const tp=PERF?performance.now():0;LEDR=null;
  const ca=Math.cos(cam.a),sa=Math.sin(cam.a);
  if(CIR&&CIR.luar)luarPasso();else if(CIR&&CIR.night){DUSK=1;NW=.62}else{DUSK=CIR&&CIR.dusk?((state==='race'||state==='done'||state==='result')&&PL?clamp((CIR.d0||0)+PL.prog/(LF*LAPS)*(CIR.d1||1),0,1):(state==='count'?0:.15)):-1;NW=DUSK<0?0:clamp((DUSK-.42)/.4,0,1)}
  // relevo: altura da câmera e do chão à frente (lomba da Bento, descida da Benjamin)
  {const now=performance.now(),dt=Math.min(.1,(now-lastR)/1000||0);lastR=now;const cp=proj(cam.x,cam.y,PL&&state!=='title'?PL.idx:-1);
    var cs=cp.s,cp0=cp.i;camE=elv(cs);const tg=SLP[cp.i]*.6;camP+=(tg-camP)*Math.min(1,dt*3);const lt=HV?2.2*smst(1,7,HMP?hmp(cs):camE):0;camL+=(lt-camL)*Math.min(1,dt*2.5);CAMH=3+camL;Y0=H0+F*camP-camL*F/CAMD+(CIR.night&&state!=='title'?tilt7(cs)*RS:0)}
  const fr=(FOG&255),fg=(FOG>>8&255),fb=(FOG>>16&255);
  // chão (Mode 7 com relevo): anda do perto para o longe e pinta as faixas da tela que ainda faltam
  const twoP=!!(HV&&HV[cp0]);
  const gpass=mode=>{let ymin=VH;
  for(let d=1;d<720&&ymin>0;d=d*1.01+.03){const e=mode===1?belv(cs+d):elv(cs+d);const y=Y0+F*(CAMH-(e-camE))/d;if(y>=ymin)continue;const ya=Math.max(0,Math.ceil(y));
    if(mode===2&&(HMP?hmp(cs+d):e)<=.03){ymin=ya;continue}
    let xa=0,xb=VW;
    if(mode===2){let s1=cs+d,p=ptAt(s1,0);s1+=d-((p[0]-cam.x)*ca+(p[1]-cam.y)*sa);p=ptAt(s1,0);const ii=idxOf(s1),sv=-(p[0]-cam.x)*sa+(p[1]-cam.y)*ca,cr=Math.max(.3,TNX[ii]*ca+TNY[ii]*sa);
      xa=Math.max(0,Math.floor(CX+(sv-DKL[ii]/cr)*F/d));xb=Math.min(VW,Math.ceil(CX+(sv+DKR[ii]/cr)*F/d));if(xb<=xa){ymin=ya;continue}}
    const w=clamp((d-FGA)/FGB,0,.9)*255|0,iw=256-w;// o chão também tapa o que fica atrás de uma lomba (antes prédios e pessoas do outro lado do morro apareciam soltos sobre a pista); folga larga para não cortar o que está ao lado da pista
    const k=d/F*RES,zv=mode===2?d+.6:mode===1&&!HMP?1e9:d*1.2+3;
    for(let yy=ya;yy<ymin;yy++){const o=yy*VW;
    const dx=-sa*k,dy=ca*k;let wx=(cam.x+ca*d-BX0)*RES-(-sa)*k*CX+dx*xa,wy=(cam.y+sa*d-BY0)*RES-ca*k*CX+dy*xa;
      for(let x=xa;x<xb;x++){const tx=wx|0,ty=wy|0;let c=GROUND;if(tx>=0&&ty>=0&&tx<TW&&ty<TH){const tt=TL[(ty>>8)*TCW+(tx>>8)];if(tt)c=tt[((ty&255)<<8)|(tx&255)]}
        if(w){c=(255<<24|((((c>>16&255)*iw+fb*w)>>8)<<16)|((((c>>8&255)*iw+fg*w)>>8)<<8)|(((c&255)*iw+fr*w)>>8))>>>0}
        PX[o+x]=c;ZB[o+x]=zv;wx+=dx;wy+=dy}}
    ymin=ya}
  return ymin};
  let ymin=gpass(twoP?1:0);
  // céu
  const off=Math.floor(((cam.a/(2*Math.PI))*SKYW)%SKYW+SKYW)%SKYW,sh=Y0-H0;
  SKYY=ymin;for(let y=0;y<ymin;y++){const row=clamp(Math.round(y-sh),0,H0-1)*SKYW,o=y*VW;let x=0;while(x<VW){const sx=(off+x)%SKYW,n=Math.min(VW-x,SKYW-sx);PX.set(SKY.subarray(row+sx,row+sx+n),o+x);x+=n}ZB.fill(1e9,o,o+VW)}
  if(twoP)gpass(2);
  if(MALL)mallPlane(ca,sa);
  // fachadas
  // prédios altos ao longe (o Lyall / São Cristóvão no horizonte) e depois os da pista
  const far=MODE===2?230:300,FQ=CTB?[]:null;for(const [LST,fr] of [[FARF,CTB?(MODE===2?420:620):5000],[FAC,far]])for(const f of LST){
    let ax=f.x1-cam.x,ay=f.y1-cam.y,bx=f.x2-cam.x,by=f.y2-cam.y;if(f.nx!==undefined&&ax*f.nx+ay*f.ny>0)continue;
    let z1=ax*ca+ay*sa,z2=bx*ca+by*sa;if(z1<.5&&z2<.5)continue;if(z1>fr&&z2>fr)continue;
    let s1=-ax*sa+ay*ca,s2=-bx*sa+by*ca,u0=f.u0,u1=f.u1;
    if(z1<.5){const t=(.5-z1)/(z2-z1);s1+=(s2-s1)*t;u0+=(u1-u0)*t;z1=.5}else if(z2<.5){const t=(.5-z2)/(z1-z2);s2+=(s1-s2)*t;u1+=(u0-u1)*t;z2=.5}
    const X1=CX+s1*F/z1,X2=CX+s2*F/z2;if((X1<0&&X2<0)||(X1>=VW&&X2>=VW))continue;
    if(f.el===undefined){const E=f.eid!==undefined?EDG[f.eid]:null;// parede com letreiro numa lomba: pedaços na mesma altura, senão o letreiro quebra em degraus
      if(E&&E.sg.length&&E.pc.length>1){let m=1e9;for(const p of E.pc)m=Math.min(m,elo((p.x1+p.x2)/2,(p.y1+p.y2)/2));for(const p of E.pc)p.el=m}else f.el=elo((f.x1+f.x2)/2,(f.y1+f.y2)/2)}
    if(FQ)FQ.push([Math.min(z1,z2),f,X1,X2,1/z1,1/z2,u0/z1,u1/z2]);else drawQuad(f,X1,X2,1/z1,1/z2,u0/z1,u1/z2)}
  // centro: do perto para o longe, para não calcular a cor do que fica escondido
  if(FQ){FQ.sort((a,b)=>a[0]-b[0]);CTOP=new Int32Array(VW).fill(VH);CTZ=new Float32Array(VW);for(const q of FQ)drawQuad(q[1],q[2],q[3],q[4],q[5],q[6],q[7]);CTOP=null}
  // sprites
  const list=[];
  const add=(x,y,z,s,w,extra,el)=>{const dx=x-cam.x,dy=y-cam.y,zz=dx*ca+dy*sa;if(zz<.8||zz>far)return;const sd=-dx*sa+dy*ca;const X=CX+sd*F/zz;if(X<-240||X>VW+240)return;list.push({zz,X,z,s,w,e:extra,r:(el===undefined?elo(x,y):el)-camE})};
  if(MALL&&Math.hypot(cam.x-MALL.cx,cam.y-MALL.cy)<330)mallWalk(MALL);
  if(CIR.night)stepNWK();
  // à noite há muita gente: não desenha quem está atrás da câmera, longe ou fora do quadro
  const NP=!!CIR.night,TX=VW/2/F;
  for(const s of SPR){if(NP){const dx=s.x-cam.x,dy=s.y-cam.y,zz=dx*ca+dy*sa;if(zz<.8||zz>(s.w<1.5?90:far)||Math.abs(dy*ca-dx*sa)>zz*TX+s.w)continue}let key=s.img;if(WIN&&key==='tree')key='treew';if(s.led){const n=ledOrd.length||1,ad=ledOrd[Math.floor(time/4.5)%n]||0;key='led'+(ad*2+(((time*1.4)|0)&1))}else if(s.scr)key='duo'+(((time/4|0)%4)*2+((time*1.4|0)&1));else if(s.blk)key='antena'+((time*1.5|0)&1);else if(s.light)key='light'+lightState;else if(s.tl){const c=(time%14);key='tl'+(c<8?2:c<10?1:0)}else if(s.anim!==undefined)key+=((time*(state==='race'?5:2.5)+s.anim)|0)&1;if(s.el===undefined)s.el=elo(s.x,s.y);add(s.x,s.y,s.z,SPRITES[key],s.w,undefined,s.el);if(list.length&&list[list.length-1].s===SPRITES[key]){if(s.led)list[list.length-1].led=1;if(s.gl)list[list.length-1].gl=+key.slice(-1)+1}}
  for(const b of BOXES)if(b.t<=0){if(b.el===undefined)b.el=elo(b.x,b.y);add(b.x,b.y,.4+Math.sin(time*3+b.x)*.15,SPRITES['box'+((time*10|0)&7)],1.3,undefined,b.el)}
  if(CIR.party&&PL&&state!=='title'){const dS=(((P2P?D.fin:S0)-PL.s)%L+L)%L;if((PL.fin&&PL.place<=3)||(PL.lap>=LAPS&&dS<160&&PL.place<=3)){const SF=P2P?D.fin:S0,i0=idxOf(SF);for(const sd of[-1,1]){const q=ptAt(SF+1.5,sd*(HWA[i0]+.5));add(q[0],q[1],0,SPRITES['flag'+((time*7|0)&1)],2.1)}}
    if(PL.fin&&PL.place<=3){const fr2=(time*10|0)&1;for(let n=0;n<14;n++){const q=ptAt(PL.s-1.2-(n>>1)*.8-((n*7)%3)*.3,PL.d+((n&1)?1:-1)*(1.5+((n*37)%11)/5));add(q[0],q[1],Math.abs(Math.sin(time*9+n))*.22,SPRITES['fan'+(n%NF)+((fr2+n)&1)],.95)}}}
  for(const p of PEELS)add(p.x,p.y,0,SPRITES.peel,1.0);
  for(const p of SHOTS)add(p.x,p.y,.2,SPRITES.pinhao,.7);
  if(CIR.br)drawBR(add,cs,ca,sa);if(CIR.over)drawRS(add,cs,ca,sa);
  for(const q of XTRA)add(q[0],q[1],q[2],q[3],q[4]);
  for(const p of SPL){const ex=p.x-cam.x,ey=p.y-cam.y;const e2=ex*ex+ey*ey;if(e2<(p.du||p.pd?20:42)||e2>45*45)continue;p.du?add(p.x,p.y,p.z,SPRITES['po'+((p.t*6|0)&1)],p.du*(1.7-p.t*1.4)):p.pd?add(p.x,p.y,p.z,SPRITES.pedra60,.22):p.wv?add(p.x,p.y,p.z,SPRITES['wave'+((p.t*5|0)&1)],p.wv*(1.5-p.t*.5)):add(p.x,p.y,p.z,SPRITES['drop'+((p.t*7|0)&1)],.55)}
  for(const w of WALK){const i=idxOf(w.s),W=w.sd>0?WRA[i]:WLA[i];if(WOK&&!WOK[i*2+(w.sd>0?1:0)])continue;const q=ptAt(w.s,w.sd*(W-.5+w.o));add(q[0],q[1],0,SPRITES['stu'+w.k+(((time*6+w.ph)|0)&1)],.95)}
  for(const k of KARTS){if(k.dq)continue;const dx=k.x-cam.x,dy=k.y-cam.y;let rel=adiff(k.a,Math.atan2(dy,dx));if(k===PL&&k.drift)rel+=k.drift*.35;
    let fi=((Math.round(rel/(2*Math.PI)*KF)%KF)+KF)%KF;add(k.x,k.y,k.hz,KSPR[k.ci][fi],3.2,k,elv(k.s));}
  list.sort((a,b)=>b.zz-a.zz);
  for(const it of list){const sc=F/it.zz,s=it.s;if(!s)continue;const w=it.w*sc,h=w*s.h/s.w;const yb=Y0+(CAMH-it.z-it.r)*sc;
    if(it.e){drawShadow(it.X,Y0+(CAMH-it.r)*sc,w*.42,it.zz);if(it.e.drift&&it.e.dc>.9)sparks(it.X,Y0+(CAMH-it.r)*sc,w,it.e)}
    blit(s,it.X-w/2,yb-h*(s===undefined?1:(it.e?.72:1)),w,h,it.zz);if(it.led)LEDR={x0:it.X-w/2,y0:yb-h,w,h,zz:it.zz,yb,s}}
  if(CIR.night)nightPost(ca,sa);else if(DUSK>=0)duskPost();
  WIN=!!(CIR&&CIR.winter);if(WIN||(CIR&&CIR.wx)){const tk=TMPO?TMPO.chuva:PL&&state!=='title'?wetAt(PL.s):0;rainK+=(tk-rainK)*.08;if(rainK<.01)rainK=0;if(WIN)winterPost(1);else if(rainK>0)winterPost(rainK);if(!WIN&&rainK<.6)sunPost(1-rainK/.6)}
  if(LEDR)ledPost();
  for(const it of list)if(it.gl)giroPost(it);
  bctx.putImageData(IMG,0,0);if(PERF){PERF.n++;PERF.ms+=performance.now()-tp}}
// giroflex do SAMU: clarão vermelho e branco que troca de lado e uma faixa de luz no chão
function giroPost(it){const sc=F/it.zz,w=it.w*sc,h=w*it.s.h/it.s.w,yb=Y0+(CAMH-it.z-it.r)*sc,cy=yb-h*.95,cx=it.X+(it.gl===1?-1:1)*w*.09,rad=clamp(w*.62,5,95);
  for(let y=Math.max(0,cy-rad|0);y<Math.min(VH,cy+rad);y++)for(let x=Math.max(0,cx-rad*1.25|0);x<Math.min(VW,cx+rad*1.25);x++){const o=y*VW+x;if(ZB[o]<it.zz-1)continue;const dx=(x-cx)/(rad*1.25),dy=(y-cy)/rad,q=dx*dx+dy*dy;if(q>=1)continue;const k=(1-q)*(1-q),c=PX[o],n=k>.72?(k-.72)*520:0;PX[o]=(255<<24|Math.min(255,(c>>16&255)+34*k+n)<<16|Math.min(255,(c>>8&255)+38*k+n)<<8|Math.min(255,(c&255)+190*k+n))>>>0}
  const L2=w*.75;for(let y=Math.max(0,yb|0);y<Math.min(VH,yb+h*.4);y++){const t=(y-yb)/(h*.4);for(let x=Math.max(0,cx-L2|0);x<Math.min(VW,cx+L2);x++){const o=y*VW+x;if(ZB[o]<it.zz-3)continue;const u=(x-cx)/L2,k=(1-u*u)*(1-t)*.5,c=PX[o];PX[o]=(c&0xffffff00|Math.min(255,(c&255)+120*k))>>>0}}}
function ledPost(){const R=LEDR,s=R.s,zz=R.zz;const xa=Math.max(0,Math.ceil(R.x0)),xb=Math.min(VW,Math.floor(R.x0+R.w)),ya=Math.max(0,Math.ceil(R.y0)),yb=Math.min(VH,Math.floor(R.y0+R.h*72/192));
  const fx=s.w/R.w,fy=s.h/R.h;for(let y=ya;y<yb;y++){const sy=Math.min(s.h-1,((y-R.y0)*fy)|0)*s.w,o=y*VW;for(let x=xa;x<xb;x++){if(Math.abs(ZB[o+x]-zz)>.05)continue;const c=s.px[sy+Math.min(s.w-1,((x-R.x0)*fx)|0)];if((c>>>24)===0xfe)PX[o+x]=(c|0xff000000)>>>0}}
  // escuro: anoitecer, inverno cinzento ou chuva; molhado reflete mais
  const dk=Math.max(DUSK>=0?clamp((DUSK-.25)/.45,0,1):0,WIN?.55:0,rainK*.7);if(dk<.04)return;const wet=Math.max(WIN?1:0,rainK,DUSK>=0?.35:0);
  const [ar,ag,ab]=s.avg,cxm=R.x0+R.w/2,cym=R.y0+R.h*36/192,rad=R.w*.95,sh=R.h*72/192;
  const add=(o,k)=>{const c=PX[o];PX[o]=(255<<24|Math.min(255,(c>>16&255)+ab*k)<<16|Math.min(255,(c>>8&255)+ag*k)<<8|Math.min(255,(c&255)+ar*k))>>>0};
  // halo em volta da tela
  for(let y=Math.max(0,cym-rad|0);y<Math.min(VH,cym+rad);y++)for(let x=Math.max(0,cxm-rad*1.3|0);x<Math.min(VW,cxm+rad*1.3);x++){const o=y*VW+x;if(ZB[o]<zz-2)continue;const dx=(x-cxm)/(R.w*.5+rad*.6),dy=(y-cym)/(sh*.5+rad*.5),q=dx*dx+dy*dy;if(q<1)add(o,dk*.5*(1-q)*(1-q))}
  // reflexo na pista: faixa que desce da base do poste em direção à câmera, com riscos de piso molhado
  const len=Math.min(VH-R.yb,R.h*(1+wet*1.6));for(let y=Math.max(0,R.yb|0);y<Math.min(VH,R.yb+len);y++){const t=(y-R.yb)/len,cx2=cxm+(CX-cxm)*t*.45,hw=R.w*(.5+t*1.1),a=dk*(.35+wet*.5)*(1-t)*(1-t),o=y*VW;
    for(let x=Math.max(0,cx2-hw|0);x<Math.min(VW,cx2+hw);x++){if(ZB[o+x]>=zz)continue;const u=Math.abs(x-cx2)/hw,st=.6+.4*Math.sin(x*.9+y*.15+time*2);add(o+x,a*(1-u*u)*st)}}}
// CTOP: por coluna, a linha mais alta já tapada por um prédio mais perto (só no centro, que desenha do perto para o longe)
let CTOP=null,CTZ=null;
function drawQuad(f,X1,X2,i1,i2,uz1,uz2){const solid=CTOP&&!f.k&&!f.zb&&!f.tr&&f.sty!==13;
  if(X1>X2){[X1,X2]=[X2,X1];[i1,i2]=[i2,i1];[uz1,uz2]=[uz2,uz1]}
  const xa=Math.max(0,Math.ceil(X1)),xb=Math.min(VW-1,Math.floor(X2));const span=X2-X1||1;
  for(let x=xa;x<=xb;x++){const t=(x-X1)/span,iz=i1+(i2-i1)*t,z=1/iz,u=(uz1+(uz2-uz1)*t)*z;
    const rel=(f.el||0)-camE,yt=Y0+(CAMH-f.zt-rel)*F*iz,yb=Y0+(CAMH-f.zb-rel)*F*iz;const ya=Math.max(0,Math.ceil(yt));let ye=Math.min(VH-1,Math.floor(yb));if(CTOP){const ct=CTOP[x];if(z>=CTZ[x]){if(ye>=ct)ye=ct-1;if(ya>ye)continue}if(solid&&ya<ct){CTOP[x]=ya;if(z>CTZ[x])CTZ[x]=z}}
    const fog=f.far?(z>110?clamp((z-110)/2600,0,.4):0):(z>FGA?clamp((z-FGA)/FGB,0,.9):0);
    // torres modernas na qualidade ALTA: a cor é calculada linha sim, linha não (metade do custo)
    if(f.sty>=40&&RS===2&&!f.sigs){const zF=z/F,b0=CAMH-rel+Y0*zF;let o=ya*VW+x;for(let y=ya;y<=ye;y+=2,o+=2*VW){const p=ZB[o]>z,q=y<ye&&ZB[o+VW]>z;if(!p&&!q)continue;let c=facCol(f,u,b0-y*zF);if(!c)continue;if(fog)c=mix(c,FOG,fog);if(p){PX[o]=c;ZB[o]=z}if(q){PX[o+VW]=c;ZB[o+VW]=z}}continue}
    for(let y=ya;y<=ye;y++){const o=y*VW+x;if(ZB[o]<=z)continue;const hgt=CAMH-rel-(y-Y0)*z/F;let c=facCol(f,u,hgt);if(!c)continue;
      if(NW>0&&!f.far&&!f.k&&(c>>>24)!==0xfe&&f.tr!==2){const r=c&255,b=c>>16&255;if(b>r+28){const hh=(Math.imul(Math.floor(u/1.7),73856093)^Math.imul(Math.floor(hgt/2.6),19349663)^Math.imul(f.eid||7,83492791))>>>0;if((hh%1000)<NW*720){c=(hh&8)?LITW2:LITW;PX[o]=c;ZB[o]=z;continue}}}
      if(fog&&(c>>>24)!==0xfe)c=mix(c,FOG,fog);PX[o]=c;ZB[o]=z}}}
const hex2c=hex('#25272b'),UNIRED=hex('#b8303a'),UNIGL=hex('#c8d6dc'),GLASS3=hex('#2d5fa8'),GLASS4=hex('#7fb0e0'),GLASS=hex('#5d8fb8'),GLASS2=hex('#9cc9e8'),DARKG=hex('#2d3b4a'),ROOF=hex('#5a5550'),WHITE=hex('#f5f5f5'),BLACK=hex('#141414');
function facCol(f,u,h){
  if(f.k>=5)return ironCol(f,u,h);
  if(f.k===2){// faixa da largada
    const v=(f.zt-h)/(f.zt-f.zb);const uu=u;const bx=Math.floor(uu*120);if(v<.12||v>.88)return BLACK;
    const col=(Math.floor(uu*18)+Math.floor(v*3))&1;if(uu>.3&&uu<.7){const ch=(f.fin?BAN2:BAN)[Math.min(13,Math.floor((v-.12)/.76*14))*BANW+Math.floor((uu-.3)/.4*BANW)];return ch?WHITE:hex('#c8201a')}return col?WHITE:BLACK}
  if(f.sigs)for(const g of f.sigs)if(u>=g.ua&&u<=g.ub&&h>=g.z0&&h<=g.z1){let tx=(u-g.ua)/(g.ub-g.ua);if(g.flip)tx=1-tx;const gs=g.s2&&((time*2.2|0)&1)?g.s2:g.s;
    const c=gs.px[Math.min(gs.h-1,(g.z1-h)/(g.z1-g.z0)*gs.h|0)*gs.w+Math.min(gs.w-1,tx*gs.w|0)];if(c||g.s.w===150||g.s.w===30||f.tr===2)return c}
  const st=f.sty||0;if(st>=40)return modCol(f,u,h,st);
  if(f.k===3){const p=(u%2)<.14;if(!p&&h<.42)return 0;return shade(p?POST:(h>.68?WHITE:f.col),f.lit)}
  if(st===13)return shade(h>f.zt-.1?WHITE:h<f.zb+.1?YEL:f.col,f.lit);
  const top=f.zt;if(top-h<.35)return shade(f.k?f.col:(st===10?f.col:ROOF),f.lit);
  if(f.k===1){return shade(((Math.floor(u/1.2)&1)&&h<.25)?MURO2:f.col,f.lit)}
  if(st===14){// Pão Quente: vitrine, madeira e topo cinza com janelas
    if(h<3.1){if(h<.3)return shade(DARKG,f.lit);const m=u%4;if(m<.18)return shade(DARKG,f.lit);return shade(h>2.75?DARKG:(h>.6&&h<1.7&&m>.9&&m<3.2)?COFFEE:((m<1.2||h>2.2)?WARM2:WARM),f.lit)}
    if(h<6.3){const pl=Math.floor(h/.32);return shade((h%.32)<.04||((u+pl*1.1)%2.4)<.03?WOODD:(pl&1?WOODF:WOODM),f.lit)}
    const m=u%3;return shade(h>6.9&&h<8.7&&m>.5&&m<2.5?(m<.6||m>2.4?WHITE:GLASS2):f.col,f.lit)}
  if(st===17){// Saúde 60+: térreo de vidro, faixa azul e janelas em fila
    if(h<3.3){if(h<.25)return shade(DARKG,f.lit);return shade((u%4.5)<.5?f.col:(h>2.9?DARKG:GLASS),f.lit)}
    if(h<3.95)return shade(f.aw,f.lit);const fy=(h-3.95)%3,m=u%2.6;
    if(fy>.8&&fy<2.2&&m>.35&&m<2.25)return shade(m<.45||m>2.15||fy<.9?shade(f.col,.7):GLASS3,f.lit);return shade(f.col,f.lit)}
  if(st===18){// IMEC: laranja com marquise branca, brises e vidro
    if(h>top-.8)return shade(WHITE,f.lit);if(h>2.85&&h<3.3)return shade(WHITE,f.lit);if(h>=3.3&&h<3.9&&(u%.7)<.18)return shade(WHITE,f.lit);
    const m=u%5;if(h<2.85){if(h<.25)return shade(DARKG,f.lit);return shade(m>.45&&m<4.55?(h>2.5?DARKG:GLASS):f.col,f.lit)}
    if(h>4.2&&h<5.9&&m>.6&&m<4.4)return shade((m%1.3)<.06?WHITE:GLASS2,f.lit);return shade(f.col,f.lit)}
  if(st===19){// Lojas Becker: branca com faixa azul e risco amarelo
    if(h>3.0&&h<4.85)return shade(h<3.18?YEL:f.aw,f.lit);
    if(h<3.0){if(h<.25)return shade(DARKG,f.lit);const m=u%4;return shade(m>.8&&m<3.2&&h>.5&&h<2.6?((m%1.2)<.06?WHITE:GLASS):f.col,f.lit)}
    const m=u%3.4;return shade(h>5.6&&h<7.1&&m>1&&m<2.2?(m<1.1||m>2.1?BKB:GLASS2):f.col,f.lit)}
  if(st===29){// loja moderna: vitrine de vidro, painel de ACM colorido (f.aw) e andares lisos com janelas em fita
    if(h<.3)return shade(DARKG,f.lit);if(h<3.4){const m=u%2.6;if(m<.12||h>3.25)return shade(DARKG,f.lit);return shade(((u*.7+h*.5)%5)<1?GLASS2:(h<.9?shade(GLASS,.8):GLASS),f.lit)}
    if(h<5.3)return shade(h>5.15||h<3.55?shade(f.aw,.8):f.aw,f.lit);const fy=(h-5.3)%3.2;if(fy>1&&fy<2.3)return shade((u%1.5)<.08?WHITE:GLASS,f.lit*.95);return shade(f.col,f.lit)}
  if(st===30){// estacionamento em andares: lajes de concreto e vãos escuros com carros
    if(h<3)return shade(h<2.6&&(u%7)>.5?DARKG:f.col,f.lit);const fy=h%3;if(fy<.7||(u%7.5)<.45)return shade(f.col,f.lit);
    if(fy<1.5&&(u%5)<3.6){const cc=[UNIRED,WHITE,GLASS3,DARKG][((u/5|0)+(h/3|0))&3];return shade(cc,f.lit*.8)}return shade(hex2c,f.lit)}
  if(st===26){// CEAT: tijolo, janelas em fita, faixa cinza no alto
    if(h>top-3.4)return shade(h>top-.35||h<top-3.2?WHITE:f.aw,f.lit);if(h<3.4){if(h<.3)return shade(DARKG,f.lit);return shade((u%3)<.2?WHITE:GLASS3,f.lit*.85)}
    const fy=(h-3.4)%3.3,uu=u%3.4;if(fy>.9&&fy<2.5&&uu>.5&&uu<2.9)return shade(uu<.62||fy>2.4?WHITE:(fy<1.3?DARKG:GLASS2),f.lit);return shade((((h*3|0)+(u*2|0))&3)?f.col:shade(f.col,.86),f.lit)}
  if(st===27){// vidro com grade escura (Centro Clínico Alberto Sabino)
    if(h<3.8){if(h<.3)return shade(DARKG,f.lit);return shade((u%2.4)<.2||h>3.4?f.aw:GLASS,f.lit)}
    const fy=(h-3.8)%3.4,uu=u%2.4;if(fy<.32||uu<.22||(u%9.6)<.5)return shade(f.aw,f.lit);const rf=((u*.55+h*.45)%11);return shade(rf<1.4?GLASS2:(rf<2.2?GLASS4:f.col),f.lit*(.8+.35*h/top))}
  if(st===28){// grade da igreja com o gramado atrás
    if(h<.45)return shade(CREAM,f.lit);if(h>1.15||(u%.3)<.07)return shade(f.aw,f.lit);return shade((u*7|0)&1?f.col:shade(f.col,.9),f.lit)}
  if(st===23){// torre moderna de vidro com faixas horizontais (brancas ou areia = f.aw), térreo de vitrine
    if(h<3.6){if(h<.25)return shade(DARKG,f.lit);const m=u%3.2;if(m<.32||h>3.15)return shade(f.aw,f.lit);return shade(h>2.8?DARKG:((m%1.6)<.05?WHITE:GLASS2),f.lit)}
    if((u%22)<.7)return shade(f.aw,f.lit);const fy=(h-3.6)%3.4;if(fy<.78)return shade(fy<.07?shade(f.aw,.7):f.aw,f.lit);
    if((u%1.6)<.07)return shade(f.col,.55*f.lit);const rf=((u*.55+h*.45)%11);return shade(rf<1.4?GLASS2:(rf<2.2?GLASS4:f.col),f.lit*(.8+.35*h/top))}
  if(st===25){// prédio branco com grade de janelas miúdas (Unimed)
    if(h<3.2){if(h<.25)return shade(DARKG,f.lit);return shade((u%3.5)<.35?WHITE:(h>2.8?DARKG:GLASS),f.lit)}
    const gx=u%1.25,gy=(h-3.2)%1.6;if(gx<.17||gy<.22)return shade(WHITE,f.lit);const cell=((u/1.25|0)*7+((h-3.2)/1.6|0)*13)%29;
    return shade(cell===3?UNIRED:(cell%5===0?GLASS4:(gy>1.1?GLASS2:UNIGL)),f.lit)}
  if(st===22){// igreja matriz: parede creme, janelas altas em arco com vitral, base de pedra
    if(h<.5)return shade(CONC2,f.lit);if(h>top-.5)return shade(WHITE,f.lit);const m=u%4.2,cx=Math.abs(m-2.1),ht=top*.74,dy=h-(ht-.55);
    if(h>1.7&&h<ht&&cx<.6&&(dy<0||cx*cx+dy*dy<.36))return shade(cx<.05||(h%1.2)<.1?DARK2:(((h*1.7|0)+(m*4|0))%3===0?RED:GLASS),f.lit);
    if(m<.3||m>3.9)return shade(WHITE,f.lit);return shade(f.col,f.lit)}
  if(st===21){// Fruki: branca com faixa verde larga em cima e janelas em fita
    if(h>top*.62)return shade((u%.8)<.08?shade(f.aw,.8):f.aw,f.lit);if(h<.3)return shade(CONC2,f.lit);
    if(h>2.6&&h<3.6)return shade((u%6)<5.2?GLASS:f.col,f.lit);if(f.shop&&h<2.4&&(u%9)<3)return shade(GLASS,f.lit);return shade(f.col,f.lit)}
  if(st===20){// Galo Pneus: colunas vermelhas, pilares cinza e a loja cheia de pneus
    if(h<2.95){const m=u%4.6;if(m<.45)return shade(RED,f.lit);if(m<.85)return shade(CONC2,f.lit);if(h<.15)return shade(CONC2,f.lit);return shade(h>.25&&h<2.3&&((h*3.2)%1)<.55&&(m%0.5)>.08?TIRE:DARK2,f.lit)}
    if(h<5.5)return shade(DARK2,f.lit);const fy=(h-5.5)%2.8,m=u%3.2;return shade(fy>.7&&fy<2.1&&m>.5&&m<2.6?GLASS:(fy<.2?CONC2:f.col),f.lit)}
  if(st===15){const band=h>top-1.6;if(band)return shade(f.aw,f.lit);if(h<.5)return shade(DARK2,f.lit);if(f.shop&&h<2.8&&(u%7)>1.2&&(u%7)<5.8)return shade(h<.3?DARKG:GLASS,f.lit);return shade((u%1.6)<.08?shade(f.col,.8):f.col,f.lit)}
  if(st===16){const m=u%5.5;if(h>top-2.4)return shade(h>top-.6?WHITE:(h<top-2.1?WHITE:f.aw),f.lit);if(m<.9)return shade(m<.25?CONC2:WHITE,f.lit);if(h<4.6)return shade(h<.3?DARKG:GLASS3,f.lit);if(h<5)return shade(WHITE,f.lit);return shade((m>2&&m<4.4&&h>7&&h<top-3.5)?HAVB:f.col,f.lit)}
  const fl=Math.floor(h/3),fy=h-fl*3;let c=f.col;
  if(st===7&&fl===0){c=h<2.4?(h<.15||(u%2.4)<.05?BLACK:HOARD):((u%4)<.45?CONC2:DARK2);return shade(c,f.lit)}
  if(fl===0&&f.shop){const uu=u%5;if(st===11&&h>2.8)c=h<2.9?YEL:h<3.7?RED:WHITE;
    else if(fy>2.35&&fy<2.85)c=st===12?f.col:((Math.floor(u)&1)?f.aw:WHITE);
    else if(fy<2.3&&uu>.4&&uu<4.4)c=fy<.3?DARKG:(uu>2.3&&uu<2.5?DARKG:((st===12||st===14)?((uu<1||fy>1.9)?WARM2:WARM):GLASS))}
  else if(fl>0||!f.shop){
    if(st===3){c=(u%1.8<.1||fy<.1)?shade(f.col,.55):(fy>2.1?GLASS4:f.col)}
    else if(st===4){const uu=u%4.2;if(uu<1.8)c=(uu<.1||fy<.1)?DARKG:(fy>2?GLASS4:GLASS3)}
    else if(st===1){if(fy>1&&fy<2.2)c=(fy>1.9)?GLASS2:GLASS}
    else if(st===2){const uu=u%3.4;if(fy<.25)c=shade(f.col,.75);else if(fy>.8&&fy<2.4&&uu>.4&&uu<2.8)c=(fy<1.35)?shade(f.col,.6):((fy>2||uu<.7)?GLASS2:GLASS)}
    else if(st===5||st===14){const uu=u%3;if(fy>.9&&fy<2.2&&uu>.7&&uu<2.3)c=(uu<.95||uu>2.05)?(st===14?f.aw:WOOD):(fy>1.9?GLASS2:GLASS);else if(fy<.15)c=shade(f.col,.8)}
    else if(st===6){const uu=u%30;if(uu<3.2)c=fy<.2?shade(PIRR,.8):PIRR;else if(uu>17){c=((uu-17)%1.6<.08||fy<.1)?DARKG:(fy>2.2?GLASS3:PIRG)}else if(fy>1&&fy<2.25)c=fy>2?GLASS2:PIRW}
    else if(st===7){c=fy<.35?CONC:((u%4)<.45?CONC2:((u%1.1)<.07&&fy>1.6?WOODF:DARK2))}
    else if(st===8){const uu=u%3;if(fy<.3)c=CREAM;else if(fy>1&&fy<2.3&&uu>.6&&uu<2.4)c=fy>2?GLASS2:DARKG;else if((u%24)<.5)c=ORNG}
    else if(st===9)c=hbb(u,fl,fy);
    else if(st===10){const uu=u%40;if(uu>27)c=((uu-27)%1.5<.07||fy<.1)?DARKG:(fy>2.1?GLASS4:GLASS3)}
    else if(st===12){if((u%1.3)<.04||fy%.75<.04)c=shade(f.col,.75);if(fy>1&&fy<2.2&&(u%3.2)>.6&&(u%3.2)<2.6)c=WARM}
    else{const uu=u%2.6;if(fy>.9&&fy<2.3&&uu>.5&&uu<1.9)c=(fy>1.9||uu<.75)?GLASS2:GLASS}}
  return shade(c,f.lit)}
// Hospital Bruno Born: torre branca, painel de pastilha azul, vidro azul e gente feliz acenando com pano branco nas janelas
function hbb(u,fl,fy){const uu=u%16,blk=u/16|0;
  if(uu<6){return((uu*2|0)+(fy*2|0))&1?NAVY:NAVY2}
  let px,py,wi;
  if(uu>=10){const w=uu-10;wi=2+Math.floor(w/1.6);const wx=w-(wi-2)*1.6;if(wx<.08||fy<.12)return DARKG;if(fy<.35||fy>2.75)return fy>2.1?GLASS4:GLASS3;px=(wx-.08)/1.52;py=(fy-.35)/2.4}
  else{if(fy<.7||fy>2.5)return WHITE;const w=uu-6.2;wi=Math.floor(w/1.9);const wx=w-wi*1.9;if(wi<0||wi>1||wx>1.7)return WHITE;px=wx/1.7;py=(fy-.7)/1.8}
  const hs=((fl*73+wi*31+blk*17)*2654435761>>>0)%100;
  if(fl>=1&&fl<=11&&hs<38){const ph=time*7+hs;const cx=.5+.3*Math.sin(ph);
    if(Math.abs(px-cx)<.16&&Math.abs(py-.84)<.12)return WHITE;
    if(py>.4&&py<.78){const ax=.5+(cx-.5)*(py-.4)/.38;if(Math.abs(px-ax)<.06)return SKIN[hs&3]}
    const dx=px-.5,dy=py-.52;if(dx*dx+dy*dy<.016)return(dy>-.05&&dy<-.01&&Math.abs(dx)<.06)?BLACK:SKIN[hs&3];
    if(py<.42&&Math.abs(px-.5)<.2)return SHIRT[hs%5]}
  return py>.85?GLASS2:(uu>=10?GLASS3:GLASS)}
const HAVB=hex('#3a72c8'),TIRE=hex('#161618'),BKB=hex('#1f3f9a'),COFFEE=hex('#6b4a2e'),WOODD=hex('#4f3520'),WOODM=hex('#8a6440'),POST=hex('#5a5f66'),TRANSP=0,YEL=hex('#ffd23f'),RED=hex('#d42a2a'),MURO2=hex('#bdb5a0'),HOARD=hex('#2a2a2a'),CONC=hex('#d8d4cc'),CONC2=hex('#c4c0b8'),DARK2=hex('#3a3632'),WOODF=hex('#a87a4a'),
  WOOD=hex('#6a4a2a'),PIRR=hex('#c8201a'),PIRG=hex('#2a3a5a'),PIRW=hex('#4a5868'),CREAM=hex('#f0ece4'),ORNG=hex('#e89a2a'),NAVY=hex('#1f2f8a'),NAVY2=hex('#2a3fa0'),
  WARM=hex('#f2a54a'),WARM2=hex('#ffd08a'),SKIN=['#f0c8a0','#c68a5a','#8a5a3a','#e8b48a'].map(hex),SHIRT=['#e33','#3b6','#36c','#fc3','#e86'].map(hex);
const mix=(c,d,t)=>{const it=1-t;return(255<<24|(((c>>16&255)*it+(d>>16&255)*t)<<16)|(((c>>8&255)*it+(d>>8&255)*t)<<8)|((c&255)*it+(d&255)*t))>>>0};
function blit(s,x0,y0,w,h,z){if(!s)return;const xa=Math.max(0,Math.ceil(x0)),xb=Math.min(VW,Math.floor(x0+w)),ya=Math.max(0,Math.ceil(y0)),yb=Math.min(VH,Math.floor(y0+h));
  const fx=s.w/w,fy=s.h/h;const fog=z>FGA?clamp((z-FGA)/FGB,0,.9):0;
  for(let y=ya;y<yb;y++){const sy=Math.min(s.h-1,((y-y0)*fy)|0)*s.w,o=y*VW;for(let x=xa;x<xb;x++){const c=s.px[sy+Math.min(s.w-1,((x-x0)*fx)|0)];if(!(c>>>24))continue;if(ZB[o+x]<z-.3)continue;PX[o+x]=fog&&(c>>>24)!==0xfe?mix(c,FOG,fog):c;ZB[o+x]=z}}}
function drawShadow(X,Y,rx,z){const ry=Math.max(1,rx*.22);for(let y=Math.ceil(Y-ry);y<=Y+ry;y++){if(y<0||y>=VH)continue;const k=1-((y-Y)/ry)**2;if(k<0)continue;const w=rx*Math.sqrt(k);
  for(let x=Math.max(0,Math.ceil(X-w));x<=Math.min(VW-1,X+w);x++){const o=y*VW+x;if(ZB[o]<z-1)continue;const c=PX[o];PX[o]=shade(c,.55)}}}
function sparks(X,Y,w,k){const col=k.dc>2?hex('#ff9a1f'):hex('#5fd2ff');for(let i=0;i<10;i++){const x=(X+(rnd()-.5)*w*.9)|0,y=(Y-rnd()*w*.15)|0;if(x>=1&&y>=1&&x<VW-2&&y<VH-1){PX[y*VW+x]=PX[y*VW+x+1]=PX[y*VW+x-VW]=col;PX[y*VW+x+2]=WHITE}}}
let BAN,BAN2,BANW;
function buildBanner(){BAN=banTxt('LARGADA');BAN2=banTxt('CHEGADA')}
function banTxt(t){let BAN;const c=cnv(128,14),g=c.getContext('2d');g.font='14px '+FONT;g.fillStyle='#fff';g.textBaseline='top';g.fillText(t,6,0);const d=g.getImageData(0,0,128,14).data;BANW=128;BAN=new Uint8Array(128*14);for(let i=0;i<128*14;i++)BAN[i]=d[i*4+3]>110?1:0;return BAN}

