// Monta os prédios e o cenário da pista (buildScene).
function centroBoxes(){const B=[];
  const rua=(s0,s1,d,dep,o)=>ruaBox(B,s0,s1,d,dep,o);
  const eixo=(s,sp)=>{const a=ptAt(sp,0),b=ptAt(s,0),l=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/l,dy=(b[1]-a[1])/l,P=(t,d)=>[b[0]+dx*t-dy*d,b[1]+dy*t+dx*d];
    return{P,box:(t0,t1,d,dep,o)=>{const sg=Math.sign(d)||1;B.push({q:[...P(t0,d),...P(t1,d),...P(t1,d+sg*dep),...P(t0,d+sg*dep)],...o})}}};
  const W='#f4f6f8';
  // 1) fim da Júlio: Mega Compra, Lebes, Styllo Casa e OrthoDontic de frente para quem chega na curva
  const X=-357.5,loja=(y0,y1,h,art,col)=>B.push({q:[X,y0,X,y1,X-14,y1,X-14,y0],h,col,aw:col,st:0,art,wall:1});
  loja(-272,-250,13,'mega','#24386e');loja(-250,-232,11.5,'lebes','#9aa35c');loja(-232,-221.5,12.5,'styllo','#e4e0d6');loja(-221.5,-206.5,11.5,'ortho','#8696ab');
  const quad=(x,y,w,d,h,o)=>B.push({q:[x,y,x,y+w,x-d,y+w,x-d,y],h,...o});
  quad(-392,-262,20,16,31,{col:'#b0604a',aw:'#2a2a2a',st:7,far:1});quad(-398,-236,18,18,52,{col:'#2d6fa8',aw:W,st:41,far:1});quad(-388,-214,14,16,40,{col:'#efe6da',aw:'#4f8f94',st:42,far:1});quad(-430,-290,22,20,58,{col:'#3f7f8f',aw:'#d9c9a8',st:45,far:1});quad(-425,-200,20,20,64,{col:'#2b323c',aw:W,st:40,far:1});quad(-470,-250,24,22,74,{col:'#4a5a68',aw:'#eceae4',st:46,far:1});
  // 2) largada: outdoor grande sobre o quiosque
  {const a=ptAt(180,-12.2),b=ptAt(175,-27);const nx=ptAt(186,0)[0]-ptAt(180,0)[0],ny=ptAt(186,0)[1]-ptAt(180,0)[1];const q=[a[0],a[1],b[0],b[1],b[0]+nx*.12,b[1]+ny*.12,a[0]+nx*.12,a[1]+ny*.12];B.push({q,h:11.2,zb:4.2,col:'#3a3f46',aw:W,st:0,art:'out1',wall:1});
   const k=[a[0],a[1],b[0],b[1],b[0]+nx,b[1]+ny,a[0]+nx,a[1]+ny];B.push({q:k,h:3.6,col:'#4a5670',aw:W,st:0,art:'kiosk',wall:1,s0:176,s1:186,sd:-1})}
  // 3) e 7) direita da largada: escritório claro e as duas torres modernas
  rua(112,142,12.4,18,{h:17,col:'#5d8fb8',aw:'#e8622a',st:41});
  rua(163,181,16.5,20,{h:62,col:'#2c6070',aw:'#15191f',st:40,sl:14});
  rua(182,192.5,11.4,16,{h:46,col:'#2d6fb8',aw:W,st:41});
  // 4) torre residencial alta atrás da Sorvebom e a Unimed
  rua(223,240,13.6,18,{h:66,col:'#f2f2f0',aw:'#6f7f74',st:42});
  rua(242.5,258,10.6,20,{h:27,col:W,aw:'#3aa04a',st:25,over:['unient',0,15.5,0,5.5],top:['unitop',5,22.6,25.4]});
  // 5) parada de ônibus moderna em frente à Unimed
  rua(259.5,270.5,5.95,2.2,{h:3.4,col:W,aw:W,st:0,art:'stop',side:'stopside',wall:1});
  // 6) estúdios da Rádio A Hora
  rua(271.5,285.5,11.7,16,{h:10.6,col:'#f2f2f0',aw:'#434c55',st:0,art:'radio',anim:1,rep:1,wall:1});
  // esquerda: residencial bege com térreo verde-água
  rua(268,290,-10.2,16,{h:38,col:'#e2d6c6',aw:'#4f8f94',st:42,over:['garcez',0,22,0,7.6]});
  // lojas que já existiam: Camisaria, O Pastelão e Marffino à esquerda; Personallis e Star Modas à direita (foto 6: prédio branco em faixas)
  rua(291.5,303,-11,14,{h:11,col:'#e9e1cf',aw:'#1f2a4a',st:42,over:['lojasE',0,11.5,0,4.8]});
  rua(287.5,305,11.6,14,{h:25,col:'#e4e4e0',aw:'#f4f4f2',st:44,over:['lojasD',0,17.5,0,5.2]});
  // segunda fila à direita: a cidade atrás da avenida
  [[120,20,50,41,'#2d5fa8',W],[215,18,56,45,'#3f7f8f',W],[262,20,60,46,'#3a4a58','#eceae4'],[312,22,64,41,'#3f7f9f','#d9c9a8'],[352,18,58,42,'#efe9dc','#2d5fa8'],[396,20,66,45,'#2d5fa8','#d8dce0'],[436,20,60,40,'#2c6070',W],[476,20,70,46,'#4a5a68',W]].forEach(([s,w,h,st,col,aw],i)=>rua(s,s+w,46+(i%3)*9,20,{h,st,col,aw,far:1}));
  // 8) fim da Benjamin: torre de vidro na esquina da direita e a avenida continua entre prédios modernos
  const A=eixo(490,440);const L1=[[41,'#2f66b0',W],[45,'#3f7f8f','#d9c9a8'],[42,'#f2f2f0','#b5452c'],[46,'#3a4a58','#eceae4'],[40,'#2c6070',W],[42,'#e6dccb','#2d5fa8'],[45,'#2d5fa8','#e8eaec'],[41,'#3f8f9f','#e8dcc0']];
  const fila=(E,sd,t0,t1,d,k,hh)=>{let t=t0,i=k;while(t<t1){const w=16+(i*7)%9,o=L1[i%8];E.box(t,t+w,sd*d,20,{h:hh[i%hh.length],st:o[0],col:o[1],aw:o[2],far:t>t0+60?1:0});t+=w+3;i++}};
  A.box(66,90,10.5,22,{h:54,col:'#3a78b8',aw:W,st:41});fila(A,1,94,330,10.5,1,[42,60,36,52,66]);fila(A,-1,96,330,11,4,[48,38,62,44,56]);
  for(let i=0;i<9;i++)A.box(350+(i%3)*34,372+(i%3)*34,-78+i*18,16,{h:[62,88,54,96,74,104,66,84,58][i],st:L1[(i*3)%8][0],col:L1[(i*3)%8][1],aw:L1[(i*3)%8][2],far:1});
  // 9) Bento: prédio em frente ao Beef House e o próprio Beef House
  rua(950,981,-10.2,22,{h:36,col:'#a9adb1',aw:'#e8eaec',st:44,over:['copyg',9,22,32.2,34.6],over2:1});
  rua(961,976,9.2,14,{h:6.4,col:'#e9b0a4',aw:'#b8303a',st:0,art:'beef',rep:1,wall:1});
  // 10) depois da Pão Quente a Bento segue até um horizonte cheio de prédios
  const C=eixo(1000,960);fila(C,1,44,300,10,2,[34,52,44,64,40]);fila(C,-1,52,300,10,6,[40,58,36,48,62]);
  for(let i=0;i<9;i++)C.box(318+(i%3)*30,338+(i%3)*30,-80+i*18,16,{h:[70,56,92,64,106,78,60,98,68][i],st:L1[(i*5+1)%8][0],col:L1[(i*5+1)%8][1],aw:L1[(i*5+1)%8][2],far:1});
  for(const i of[0,2,4,6,7])/* 1, 3 e 5 cairiam em cima do Imec, da Becker e de outra loja da Júlio */C.box(70+i*30,88+i*30,(i&1?-1:1)*(44+(i%3)*10),18,{h:58+(i*17)%36,st:L1[(i*3+2)%8][0],col:L1[(i*3+2)%8][1],aw:L1[(i*3+2)%8][2],far:1});
  q3Predios(B);benjaCaixas(B);return{B,A,C}}
let CTB=null;
const inPoly=(x,y,q)=>{let c=false;for(let i=0,n=q.length/2,j=n-1;i<n;j=i++){const yi=q[2*i+1],yj=q[2*j+1];if((yi>y)!==(yj>y)&&x<(q[2*j]-q[2*i])*(y-yi)/(yj-yi)+q[2*i])c=!c}return c};
// contorno real que fica embaixo de um prédio desenhado à mão sai (menos os que têm nome próprio no jogo)
function underBox(q,nm){if(!CTB||SPEC[nm]&&!(Q3.on()&&/^(CEAT|Colégio Evangélico|Lojas Benito filial Lajeado III)/.test(nm)))return false;let cx=0,cy=0;const n=q.length/2;for(let i=0;i<n;i++){cx+=q[2*i]/n;cy+=q[2*i+1]/n}
  for(const b of CTB.B){if(b.q.length<8)continue;if(inPoly(cx,cy,b.q))return true;for(let i=0;i<n;i++)if(inPoly(q[2*i],q[2*i+1],b.q))return true;for(let i=0;i<4;i++)if(inPoly(b.q[2*i],b.q[2*i+1],q))return true}return false}
const noMuro=(sd,s)=>!!CTB&&CTB.B.some(b=>b.sd===sd&&!b.far&&s>=b.s0-1&&s<=b.s1);
function addBoxes(){const sun=[-.6,-.8];for(const b of CTB.B){const q=b.q;let A=0;for(let i=0;i<4;i++){const j=(i+1)%4;A+=q[2*i]*q[2*j+1]-q[2*j]*q[2*i+1]}
    const cx=(q[0]+q[2]+q[4]+q[6])/4,cy=(q[1]+q[3]+q[5]+q[7])/4,el=elo((q[0]+q[2])/2,(q[1]+q[3])/2);
    for(let i=0;i<4;i++){const j=(i+1)%4,x1=q[2*i],y1=q[2*i+1],x2=q[2*j],y2=q[2*j+1],dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy);let nx=dy/l,ny=-dx/l;if(A<0){nx=-nx;ny=-ny}
      const f={x1,y1,x2,y2,zb:b.zb||0,zt:b.h,col:hex(b.col),aw:hex(b.aw),u0:0,u1:l,k:0,lit:.8+.2*Math.max(0,nx*sun[0]+ny*sun[1]),nx,ny,shop:false,sty:b.st,el,bx:1,far:b.far,tr:b.sl||b.art==='stop'?1:0};
      const flip=(dx*ny-dy*nx)<0,sig=(n,ua,ub,z0,z1)=>{(f.sigs||(f.sigs=[])).push({n,s:paintSpr(n,0),s2:b.anim?paintSpr(n,1):null,ua,ub,z0,z1,flip})};
      if(b.tr){if(i===2)continue;if(i===0)f.tr=2;else{if(b.ca)f.zb=b.h-b.ca;if(b.ev)f.zt=b.h-b.ev}}
      if(b.sl){if(i===0||i===2){f.sl=b.sl;f.slr=i===2}else if(i===1)f.zt=b.h-b.sl}
      if(b.q3)f.q3=1;if(b.laje)f.shop=true;if(b.telha!=null)f.telha=b.telha;if(b.pl&&i===0)for(const o of b.pl)sig(...o);if(b.tras&&i===2)sig(b.tras,0,l,f.zb,f.zt);if(b.art&&i===0)sig(b.art,0,l,f.zb,f.zt);else if(b.side&&(i===1||i===3))sig(b.side,0,l,f.zb,f.zt);else if(b.art==='stop'&&i===2)sig('stop',0,l,f.zb,f.zt);
      if(b.over&&i===0){const o=b.over;sig(o[0],o[1],Math.min(l,o[2]),o[3],o[4])}if(b.over2&&i===3)sig(b.over[0],2,15,b.over[3],b.over[4]);if(b.over&&i===3&&b.over[0]==='garcez')sig('garcez',0,l,0,7.6);if(b.rep&&i===3)sig(b.art,0,l,f.zb,f.zt);if(b.top&&(i===0||i===3)){const m=l/2;sig(b.top[0],m-b.top[1],m+b.top[1],b.top[2],b.top[3])}
      f.cb=CTB.B.indexOf(b);(b.far?FARF:FAC).push(f)}}
  const put=(p,img,w,z,o)=>SPR.push({x:p[0],y:p[1],z:z||0,img,w,...o});
  put(ptAt(199,-14.2),'duo0',7.6,0,{scr:1});put(ptAt(279,16),'antena',7,10.4,{blk:1});put([-104,256],'piram',17,34);if(CTB.A)put([-381,-268],'antena',8,0,{blk:1});
  // árvores altas do lado esquerdo (foto 4) e nas calçadas dos trechos fechados
  for(const [s,d,w] of [[204,-17,10],[212,-20,12],[221,-17,10],[229,-19,11],[208,-15.5,9],[216,-15.5,10],[236,-16,9]])put(ptAt(s,d),'tree',w);
  for(const E of CTB.A?[CTB.A,CTB.C]:[])for(let t=E===CTB.A?66:46;t<190;t+=17)for(const d of[-7.4,7.4])put(E.P(t,d),'tree',5)}
// outdoor fixo com painel de LED embaixo, antena da rádio e pirâmide de vidro
function centroArt(S){const AD=[[['BEM-VINDO','A LAJEADO'],'#0d2a6a','#ffffff','#ffd23f'],[['GP DE','LAJEADO'],'#7a1410','#ffd23f','#ffffff'],[['VALE DO','TAQUARI'],'#0f5a34','#ffffff','#9ae86a'],[['BOA SORTE,','PILOTOS!'],'#3a1a6a','#5fd2ff','#ffffff']];
  const lo=cnv(60,32),lg=lo.getContext('2d');AD.forEach((a,n)=>{for(let f=0;f<2;f++){lg.fillStyle=a[1];lg.fillRect(0,0,60,32);lg.textBaseline='alphabetic';lg.textAlign='center';lg.font='bold 10px sans-serif';lg.fillStyle=f?a[3]:a[2];lg.fillText(a[0][0],30,14,57);lg.fillStyle=f?a[2]:a[3];lg.fillText(a[0][1],30,26,57);for(let x=0;x<60;x+=4){lg.fillStyle=((x>>2)+f)&1?'#fff':a[1];lg.fillRect(x,30,4,2);lg.fillRect(x,0,4,2)}
    const d=lg.getImageData(0,0,60,32).data,c=cnv(128,236),g=c.getContext('2d');R_(g,'#3a3f46',57,146,14,90);R_(g,'#5a616a',57,146,4,90);R_(g,'#2a2e33',48,229,32,7);R_(g,'#16181c',0,0,128,146);
    R_(g,'#1f4fb8',3,3,122,62);R_(g,'#12306e',3,46,122,19);T_(g,'GP DE',64,15,16,'#fff');T_(g,'LAJEADO',64,33,23,'#ffd23f');T_(g,'EU AMO MINHA CIDADE',64,56,10,'#fff');
    const s=toSpr(c);for(let y=0;y<32;y++)for(let x=0;x<60;x++){const k=(y*60+x)*4;for(let yy=0;yy<2;yy++)for(let xx=0;xx<2;xx++){const m=yy&&xx?.6:yy||xx?.85:1;s.px[(76+y*2+yy)*128+4+x*2+xx]=(255<<24|((d[k+2]*m)|0)<<16|((d[k+1]*m)|0)<<8|((d[k]*m)|0))>>>0}}
    S['duo'+(n*2+f)]=thresh(s)}});
  for(let f=0;f<2;f++){const c=cnv(72,280),g=c.getContext('2d');g.lineWidth=2.5;for(let i=0;i<14;i++){const y0=276-i*18,y1=y0-18,a=26*(1-i/15),b=26*(1-(i+1)/15);g.strokeStyle=i&1?'#f4f4f4':'#d8281e';g.beginPath();g.moveTo(36-a,y0);g.lineTo(36-b,y1);g.lineTo(36+a,y0);g.lineTo(36+b,y1);g.moveTo(36+b,y1);g.lineTo(36-b,y1);g.lineTo(36+a,y0);g.stroke()}R_(g,'#d8281e',34.5,6,3,20);for(const y of[70,104])for(const x of[-1,1]){R_(g,'#f4f4f4',36+x*14-3,y,6,18)}g.fillStyle='#e8ecef';g.beginPath();g.arc(22,140,9,0,7);g.arc(50,164,8,0,7);g.fill();g.fillStyle=f?'#ff2a1a':'#701008';g.beginPath();g.arc(36,6,f?6:4,0,7);g.fill();S['antena'+f]=thresh(toSpr(c))}
  {const c=cnv(160,112),g=c.getContext('2d');g.fillStyle='#2f7fa8';g.beginPath();g.moveTo(80,4);g.lineTo(2,110);g.lineTo(98,110);g.fill();g.fillStyle='#8fd8f2';g.beginPath();g.moveTo(80,4);g.lineTo(98,110);g.lineTo(158,110);g.fill();g.strokeStyle='#f4fbff';g.lineWidth=2;for(let i=1;i<6;i++){const y=4+i*18,k=i*18/106;g.beginPath();g.moveTo(80-78*k,y);g.lineTo(80+18*k,y);g.lineTo(80+78*k,y);g.stroke()}for(const x of[2,34,66,98,118,138,158]){g.beginPath();g.moveTo(80,4);g.lineTo(x,110);g.stroke()}g.fillStyle='#ffd23f';g.beginPath();g.arc(80,6,5,0,7);g.fill();S.piram=thresh(toSpr(c))}}
function buildScene(){q3Zonas();CTB=CIR.centro?centroBoxes():null;if(D.bx){CTB={B:D.bx.slice()};for(const b of CIR.xb||[])ruaBox(CTB.B,...b);if(CIR.fx){for(const k in PNTC)if(/^f[xs]\d/.test(k))delete PNTC[k];fxBoxes(CTB.B)}}
  const sun=[-.6,-.8];
  D.b3.forEach((b,bi)=>{if(CIR.drop&&CIR.drop.includes(bi))return;if(underBox(b[3],b[2]))return;const hs=altN(0,bi),h=hs||b[0],q=b[3],n=q.length/2;let A=0;for(let i=0;i<n;i++){const j=(i+1)%n;A+=q[2*i]*q[2*j+1]-q[2*j]*q[2*i+1]}
    const col=WALLC[(bi*7+3)%WALLC.length],aw=AWN[bi%AWN.length],sty=h>20?2-(bi%2):bi%5===0?1:0;let u=bi*3.7;const sp=SPEC[b[2]];const BP=[];
    let vb=null;if(CIR.vary&&!sp&&!(CIR.night&&h>=20)){let cx=0,cy=0;for(let i=0;i<n;i++){cx+=q[2*i];cy+=q[2*i+1]}const pc=proj(cx/n,cy/n,-1),hh=Math.imul(bi+17,2654435761)>>>0;
      for(const v of CIR.vary)if(pc.s>=v[0]&&pc.s<v[1]){const tw=Math.abs(A)/2>230&&((hh>>>8)%1000)<v[4]*1000;const P=tw?v[3]:v[2];vb=P[(hh>>>18)%P.length];break}}
    for(let i=0;i<n;i++){const j=(i+1)%n,X1=q[2*i],Y1=q[2*i+1],X2=q[2*j],Y2=q[2*j+1],dx=X2-X1,dy=Y2-Y1,l=Math.hypot(dx,dy);if(l<.4)continue;
      let nx=dy/l,ny=-dx/l;if(A<0){nx=-nx;ny=-ny}
      const lit=.8+.2*Math.max(0,nx*sun[0]+ny*sun[1]);const np=sp?1:Math.max(1,Math.ceil(l/5));
      const E={u0:u,u1:u+l,h:0,flip:(dx*ny-dy*nx)<0,sg:[],pc:[]};const eid=EDG.length;EDG.push(E);
      for(let k=0;k<np;k++){const x1=X1+dx*k/np,y1=Y1+dy*k/np,x2=X1+dx*(k+1)/np,y2=Y1+dy*(k+1)/np,pl=l/np;
        let H=h,C=col,AW=aw,ST=sty,NS=0,ZM=0;
        if(sp){H=sp[0];C=hex(sp[1]);ST=sp[2];AW=hex(sp[3])}
        let PD=1e9;if(!sp){const pp=proj((x1+x2)/2,(y1+y2)/2,-1),sd=pp.d>0?1:-1,W=sd>0?WRA[pp.i]:WLA[pp.i];PD=Math.abs(pp.d);
          if(Math.abs(pp.d)<W+(CIR.svd||14))for(const z of SV)if(z[2]===sd&&pp.s>=z[0]&&pp.s<=z[1]){H=z[3];C=hex(z[4]);ST=z[5];AW=hex(z[6]);NS=z[7]||0;ZM=1;break}
          if(vb&&!ZM){H=CIR.casas?h:hs||vb[0];C=hex(vb[1]);ST=vb[2];AW=hex(vb[3])}}
        const f={x1,y1,x2,y2,zb:ST===13?4.5:0,zt:H,col:C,aw:AW,u0:u,u1:u+pl,k:0,lit,nx,ny,shop:H>3.5&&!NS&&ST!==13&&ST!==7&&!(CIR.casas&&bi%4),sty:ST,eid};
        E.h=E.h?Math.min(E.h,H):H;f.bi=bi;E.pc.push(f);FAC.push(f);BP.push([f,ZM,PD,E]);u+=pl}}
    // o prédio inteiro segue a fachada da rua: laterais e fundos com a mesma altura e cor (senão sobra só a parede da frente)
    {let best=null;for(const r of BP)if(r[1]&&(!best||r[2]<best[2]))best=r;
     if(best){const F0=best[0];for(const [f,zm,,E] of BP){f.zt=F0.zt;if(!zm){f.col=F0.col;f.aw=F0.aw;f.sty=[13,7,28].includes(F0.sty)?0:F0.sty;f.shop=false}}
       for(const r of BP)r[3].h=0;for(const [f,,,E] of BP)E.h=E.h?Math.min(E.h,f.zt):f.zt}}
    if(sp&&sp[2]===13){// cobertura do posto: pilares e bombas
      let cx=0,cy=0;for(let i=0;i<n;i++){cx+=q[2*i];cy+=q[2*i+1]}cx/=n;cy/=n;
      for(let i=0;i<n;i++){const x=q[2*i]+(cx-q[2*i])*.18,y=q[2*i+1]+(cy-q[2*i+1])*.18;SPR.push({x,y,z:0,img:'pillar',w:.5})}
      for(const t of[-.28,.28]){const x=cx+(q[0]-cx)*t,y=cy+(q[1]-cy)*t;SPR.push({x,y,z:0,img:'pump',w:1.0});SPR.push({x:x+(q[4]-cx)*.25,y:y+(q[5]-cy)*.25,z:0,img:'pump',w:1.0});
        for(const o of[.12,.4])SPR.push({x:x+(q[4]-cx)*o+(q[2]-cx)*.1,y:y+(q[5]-cy)*o+(q[3]-cy)*.1,z:0,img:'fren',w:.95,anim:rnd()*6})}}});
  // cruzamentos da própria pista (o retorno da ponte passa por baixo da BR): sem mureta ali e com viaduto por cima
  const XM=new Uint8Array(N),cell=new Map(),ck=(x,y)=>(Math.floor(x/12)+500)*4000+Math.floor(y/12)+2000;
  for(let i=0;i<N;i++){const k=ck(TX[i],TY[i]);if(!cell.has(k))cell.set(k,[]);cell.get(k).push(i)}
  const XP=[];for(let i=0;i<N;i++){const cx=Math.floor(TX[i]/12),cy=Math.floor(TY[i]/12);
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L2=cell.get((cx+a+500)*4000+cy+b+2000);if(!L2)continue;for(const j of L2){const di=dixN(i,j);if(di<40)continue;const dd=Math.hypot(TX[i]-TX[j],TY[i]-TY[j]);if(dd<HWA[j]+WLA[i]+6){XM[i]=1;if(dd<2)XP.push([i,j])}}}}
  for(const [i,j] of XP){if(HWA[i]<HWA[j]||(HWA[i]===HWA[j]&&i>j))continue;// o trecho mais largo (a BR) passa por cima
    if(DV)continue;if(XP.some(([a,b])=>a!==i&&Math.abs(a-i)<6&&HWA[a]>=HWA[b]&&a<i))continue;
    if(CIR.flatX&&CIR.flatX.some(([a,b])=>i*DS>=a&&i*DS<=b))continue;
    // vigas do viaduto: só aparecem para quem passa por baixo (no retorno), não para quem está em cima na BR
    const sp=HWA[j]+2.5;for(const sd of[-1,1]){const W=sd>0?WRA:WLA,o=sd*(W[i]+1.2);const a=ptAt(i*DS-sp,o),b=ptAt(i*DS+sp,o),c0=ptAt(i*DS,0),c1=ptAt(i*DS,sd*10);
      const nl=Math.hypot(c1[0]-c0[0],c1[1]-c0[1]);FAC.push({x1:a[0],y1:a[1],x2:b[0],y2:b[1],zb:4.6,zt:6.6,el:0,col:hex('#b4b1a8'),aw:0,u0:0,u1:2*sp,k:1,lit:.8,nx:(c1[0]-c0[0])/nl,ny:(c1[1]-c0[1])/nl})}
  }
  if(CIR.patio){const [a,b]=CIR.patio;for(let i=Math.floor(a/DS);i<=b/DS;i++){TRA[i]=1;if(i%5===0)for(const dd of[5,11]){const q=ptAt(i*DS+dd,WRA[i]+dd*.9);SPR.push({x:q[0],y:q[1],z:0,img:'tree',w:3.8})}}}
  for(const sd of[-1,1]){const W=sd>0?WRA:WLA,T=sd>0?TRA:TLA;
    for(let i=0;i<(P2P?N-1:N);i++){if(CORTE(i))continue;const j=(i+1)%N;
      if(XM[i]||XM[j])continue;
      if(T[i]===3&&T[j]===3){const a=ptAt(i*DS,sd*W[i]),b=ptAt(i*DS+DS,sd*W[j]);FAC.push({x1:a[0],y1:a[1],x2:b[0],y2:b[1],zb:0,zt:.85,col:RAILC,aw:0,u0:i*DS,u1:i*DS+DS,k:3,lit:sd>0?.85:1})}
      if(T[i]>=3&&i%7===0&&rnd()<.35&&!(CIR.draft&&(sd<0||T[i]===4))&&humpAt(i*DS)<.4){const q=ptAt(i*DS,sd*(W[i]+(T[i]===4?.8:3+rnd()*9)));SPR.push({x:q[0],y:q[1],z:0,img:'tree',w:3.4+rnd()*1.6})}
      if(T[i]===1&&T[j]===1&&!noMuro(sd,i*DS)){const a=ptAt(i*DS,sd*W[i]),b=ptAt(i*DS+DS,sd*W[j]);FAC.push({x1:a[0],y1:a[1],x2:b[0],y2:b[1],zb:0,zt:1.4,col:MUROC,aw:0,u0:i*DS,u1:i*DS+DS,k:1,lit:sd>0?.85:1})}
      if(T[i]===2&&i%2===0&&!(CIR.openX&&CIR.openX.some(([a,b])=>i*DS>=a&&i*DS<=b))){const q=ptAt(i*DS,sd*(W[i]-.3));SPR.push({x:q[0],y:q[1],z:0,img:'cav',w:2.6})}
      if(T[i]<2&&W[i]-HWA[i]>2.6&&rnd()<.07&&Math.abs(K[i])<1/40){const q=ptAt(i*DS,sd*(HWA[i]+1.1));TREES.push(q);SPR.push({x:q[0],y:q[1],z:0,img:'tree',w:3.6})}}}
  if(CIR.tl)for(const [ts,td] of CIR.tl){const q=ptAt(ts,td);SPR.push({x:q[0],y:q[1],z:0,img:'tl',tl:1,w:.85})}
  if(CIR.xcars)for(const [cs,cd,cn] of CIR.xcars){const q=ptAt(cs,cd);SPR.push({x:q[0],y:q[1],z:0,img:'jcar'+cn,w:4.2})}
  if(CIR.church2){const q=ptAt(CIR.church2[0],CIR.church2[1]);SPR.push({x:q[0],y:q[1],z:0,img:'church2',w:9})}
  SPR.push({x:LEDP[0],y:LEDP[1],z:0,img:'led0',w:8.6,led:1});ledOrd=[...Array(SPRITES.ledN||LEDN).keys()].sort(()=>Math.random()-.5);
  if(CIR.ceatsign)SPR.push({x:CIR.ceatsign[0],y:CIR.ceatsign[1],z:CIR.ceatsign[2],img:'ceatsign',w:CIR.ceatsign[3]});
  if(CIR.banner)SPR.push({x:CIR.banner[0],y:CIR.banner[1],z:5.2,img:'b130',w:1.7});
  for(const p of CIR.PROPS){const q=p[4]==='xy'?[p[1],p[2]]:ptAt(p[1],p[2]);SPR.push({x:q[0],y:q[1],z:0,img:p[0],w:p[3],...(p[5]?{anim:p[5]===2?(p[1]*7%10)/10:rnd()*2,gl:p[5]===2?1:0}:{})})}
  // letreiros das lojas pintados nas fachadas
  const done=new Set();for(const [t,s,sd,bg,fg,z0,hg,rc] of SIGNS)if(putSign(t,s,sd,bg,fg,z0,hg,false,rc))done.add(t);
  if(CIR.xsigns)for(const [t,x,y,bg,fg,z0,hg,rc] of CIR.xsigns)putSign(t,0,1,bg,fg,z0,hg,false,rc,[x,y]);
  // cobertura do posto: nome nas quatro faixas
  for(const f of FAC)if(f.sty===13){const E=EDG[f.eid];const len=E.u1-E.u0;if(len<5)continue;const sp=wallSign('VALEIRO','#d42a2a','#ffffff',false);const H=.62,w=Math.min(len-.6,H*sp.w/sp.h);
    const g={s:sp,ua:E.u0+(len-w)/2,ub:E.u0+(len+w)/2,z0:4.62,z1:4.62+H,flip:E.flip};f.sigs=[g]}
  const cut=CIR.cut||[],logo=CIR.logo||{};
  const lms=D.lm.filter(l=>!cut.includes(l[0])).map(([nm,x,y])=>{const p=proj(x,y,-1);return[nm==='CTA BRUNO BEM'?'HOSPITAL BRUNO BEM':nm,p.s,p.d>0?1:-1,1]}).concat(LM2.map(l=>[l[0],l[1],l[2],0]));
  for(const [nm,ps,sd,big] of lms){if(logo[nm]){if(!done.has(nm)&&putSign(nm,ps,sd,logo[nm][0],logo[nm][1],3.0,1.1,false,20))done.add(nm);continue}
    if(PLACES.some(p=>p.n===nm))continue;PLACES.push({n:nm,s:ps,sd});if(done.has(nm)||!big)continue;
    if(putSign(nm,ps,sd,['#1f5fb8','#b8261f','#1f7a3a','#5a2a8a'][nm.length%4],'#ffffff',3.0,1.25,false)){done.add(nm);continue}
    /* sem placa flutuante: atrapalhava a visão (fica só o aviso amarelo no alto) */}
  PLACES.sort((a,b)=>a.s-b.s);
  // prédios bem altos fora da pista, vistos ao longe
  FARF.length=0;for(const [h,nm,q,fc,fzb,fpl] of (D.far||[])){if(h<45&&!fc)continue;const n=q.length/2;let A=0;for(let i=0;i<n;i++){const j=(i+1)%n;A+=q[2*i]*q[2*j+1]-q[2*j]*q[2*i+1]}let u=0;
    for(let i=0;i<n;i++){const j=(i+1)%n,x1=q[2*i],y1=q[2*i+1],x2=q[2*j],y2=q[2*j+1],l=Math.hypot(x2-x1,y2-y1);if(l<.4)continue;let nx=(y2-y1)/l,ny=-(x2-x1)/l;if(A<0){nx=-nx;ny=-ny}
      FARF.push({x1,y1,x2,y2,zb:fzb||0,zt:h,col:hex(fc||(/Lyall/.test(nm)?'#cfdbe4':'#eef0f2')),aw:AWN[0],u0:u,u1:u+l,k:fpl?1:0,lit:.75+.25*Math.max(0,-.6*nx-.8*ny),nx,ny,shop:false,sty:2,el:0,far:1});u+=l}}
  // lomba da Bento Gonçalves (sobe depois do CEAT) e descida suave da Benjamin
  const sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
  SLP=new Float32Array(N);if(CIR.hill)for(let i=0;i<N;i++){const s=i*DS;SLP[i]=.125*sm(836,860,s)*(1-sm(922,946,s))-.03*sm(70,110,s)*(1-sm(470,510,s))}
  ELV=new Float32Array(N);let e=0;for(let i=0;i<N;i++){ELV[i]=e;e+=SLP[i]*DS}for(let i=0;i<N;i++)ELV[i]-=e*i/N;
  if(CIR.bump){for(const [a,b,hh] of CIR.bump)for(let i=0;i<N;i++){const s0=i*DS;if(s0>a&&s0<b)ELV[i]+=hh*Math.pow(Math.sin(Math.PI*(s0-a)/(b-a)),2)}for(let i=0;i<N;i++)SLP[i]=(ELV[(i+1)%N]-ELV[i])/DS}
  DKL=DKR=HV=null;
  if(Q3.on())D.elv=relevo3D(N,DS);else if(!DV)D.elv=pisoPlano(relevosN(N,DS),N,DS)||D.elv;if(D.elv&&D.elv.length===N){for(let i=0;i<N;i++)ELV[i]=D.elv[i];for(let i=0;i<N;i++)SLP[i]=(ELV[(i+1)%N]-ELV[i])/DS}
  HMP=null;if(CIR.hump&&D.elv){HMP=new Float32Array(N);for(let i=0;i<N;i++)HMP[i]=humpAt(i*DS);pontes3D(N,DS);rampaBR(N,DS)}if(D.elv&&!DV)nivela3D(N,DS);dvRampa();
  if(CIR.hump){for(let i=0;i<N;i++)ELV[i]+=HMP?HMP[i]:humpAt(i*DS);for(let i=0;i<N;i++)SLP[i]=(ELV[(i+1)%N]-ELV[i])/DS;if(P2P)SLP[N-1]=SLP[N-2];const HE=HMP||ELV;
    DKL=new Float32Array(N);DKR=new Float32Array(N);HV=new Uint8Array(N);
    for(let i=0;i<N;i++){DKR[i]=WRA[i]+.7;DKL[i]=P2P||CIR.parque||CIR.aereo?WLA[i]+.7:WLA[i]+HWA[i]+2.3}
    let c=0;for(let i=2*N-1;i>=0;i--){if(HE[i%N]>.03)c=P2P?170:380;else c--;if(c>0)HV[i%N]=1}
    // tabuleiro e pilares da ponte
    const CC2=hex('#a9a69d'),CP=hex('#8f8c84');
    for(let i=0;i<N;i++){const j=(i+1)%N,e=(ELV[i]+ELV[j])/2,eh=(HE[i]+HE[j])/2;if(eh<.4||CIR.parque||CIR.aereo)continue;const IR=CIR.iron&&i*DS>=CIR.iron[0]-2&&i*DS<=CIR.iron[1];
      const a=ptAt(i*DS,DKR[i]),b=ptAt(i*DS+DS,DKR[j]);if(P2P&&!IR){const a2=ptAt(i*DS,-DKL[i]),b2=ptAt(i*DS+DS,-DKL[j]);FAC.push({x1:a2[0],y1:a2[1],x2:b2[0],y2:b2[1],zb:-1.2,zt:1.6,el:e,col:CC2,aw:0,u0:i*DS,u1:i*DS+DS,k:8,lit:.95})}
      if(P2P&&!IR)FAC.push({x1:a[0],y1:a[1],x2:b[0],y2:b[1],zb:-1.2,zt:1.6,el:e,col:CC2,aw:0,u0:i*DS,u1:i*DS+DS,k:8,lit:.8});else if(!IR)FAC.push({x1:a[0],y1:a[1],x2:b[0],y2:b[1],zb:-1.6,zt:1.05,el:e,col:CC2,aw:0,u0:i*DS,u1:i*DS+DS,k:1,lit:.8});
      if(i%18===0&&eh>2.2)for(const o of[DKR[i]-1.2,-DKL[i]/2+1]){const q=ptAt(i*DS-1.3,o),r=ptAt(i*DS+1.3,o),q2=ptAt(i*DS,o-1.6),r2=ptAt(i*DS,o+1.6);
        FAC.push({x1:q[0],y1:q[1],x2:r[0],y2:r[1],zb:-eh,zt:-1.6,el:e,col:CP,aw:0,u0:0,u1:2.6,k:1,lit:.7});FAC.push({x1:q2[0],y1:q2[1],x2:r2[0],y2:r2[1],zb:-eh,zt:-1.6,el:e,col:CP,aw:0,u0:0,u1:3.2,k:1,lit:.9})}}}
  if(CTB)addBoxes();q3Verde();
  if(CIR.iron)ironBridge();if(CIR.over)rsBridge();if(CIR.bank)bankWalls();if(CIR.veg)plantVeg();if(P2P)finishGate();
  const i0=idxOf(S0),pl=ptAt(S0+.5,-WLA[i0]+.3),pr=ptAt(S0+.5,WRA[i0]-.3);FAC.push({x1:pl[0],y1:pl[1],x2:pr[0],y2:pr[1],zb:5.2,zt:6.8,k:2,u0:0,u1:1,lit:1});
  for(const p of[pl,pr])SPR.push({x:p[0],y:p[1],z:0,img:'pole',w:.4});
  const c=ptAt(S0+.5,0);SPR.push({x:c[0],y:c[1],z:4.0,img:'light',w:2.2,light:1});
  for(let s=0;s<L;s+=1.6)for(const sd of[-1,1]){const i=idxOf(s),T=sd>0?TRA[i]:TLA[i],W=sd>0?WRA[i]:WLA[i],sp=W-HWA[i];if(sp<1.1)continue;
    const near=Math.abs(((s-S0+L*1.5)%L)-L/2)<(CIR.parque?CIR.dick?24:17:40);if(!near&&(T>=2||rnd()>CIR.fans))continue;const q=ptAt(s+rnd(),sd*(W-.35-rnd()*.3));SPR.push({x:q[0],y:q[1],z:0,img:'fan'+(rnd()*NF|0),w:.95,anim:rnd()*6})}
  WALK=[];pubAnda();
  if(CIR.stu)for(const [a,b] of CIR.stu){for(let s=a;s<b;s+=1.3)for(const sd of[-1,1]){const i=idxOf(s),T=sd>0?TRA[i]:TLA[i],W=sd>0?WRA[i]:WLA[i];if(T===4||W-HWA[i]<1.1||rnd()<.55)continue;const q=ptAt(s+rnd(),sd*(W-.3-rnd()*.8));SPR.push({x:q[0],y:q[1],z:0,img:rnd()<.6?'stu'+(rnd()*8|0):'fan'+(rnd()*NF|0),w:.95,anim:rnd()*6})}
    for(let s=a+40;s<b;s+=120)for(const sd of[-1,1]){const i=idxOf(s),T=sd>0?TRA[i]:TLA[i],W=sd>0?WRA[i]:WLA[i];if(T===4||W-HWA[i]<1.1)continue;const q=ptAt(s,sd*(W+.3));SPR.push({x:q[0],y:q[1],z:0,img:'stop',w:4.2});for(let n=0;n<4;n++){const q2=ptAt(s-1.6+n*1.1,sd*(W-.1));SPR.push({x:q2[0],y:q2[1],z:0,img:'stu'+(rnd()*8|0),w:.95,anim:rnd()*6})}}
    for(let n=0;n<Math.round((b-a)/14);n++){const sd=rnd()<.5?-1:1,out=rnd()<.35;WALK.push({a,b,s:a+rnd()*(b-a),sd,v:(rnd()<.5?-1:1)*(1+rnd()*.8),k:rnd()*8|0,ph:rnd()*4,o:0,out})}}
  if(CIR.chairs)for(const [a,b] of CIR.chairs)for(let s=a;s<b;s+=5)for(const sd of[-1,1]){const i=idxOf(s),T=sd>0?TRA[i]:TLA[i],W=sd>0?WRA[i]:WLA[i];if(T===4||W-HWA[i]<1.3||rnd()<.4)continue;const q=ptAt(s+rnd()*2,sd*Math.min(W-.55,HWA[i]+1.3+rnd()*.5));SPR.push({x:q[0],y:q[1],z:0,img:'chair'+(rnd()*6|0),w:1.35,anim:rnd()*6})}
  if(CIR.crowd)for(const [a,b] of CIR.crowd)for(let s=a;s<b;s+=1.15)for(const sd of[-1,1]){const i=idxOf(s),T=sd>0?TRA[i]:TLA[i],W=sd>0?WRA[i]:WLA[i];if((T>=2&&!(CIR.over&&T===4))||W-HWA[i]<1.1||rnd()<.45)continue;const q=ptAt(s+rnd(),sd*(W-.25-rnd()*.75));SPR.push({x:q[0],y:q[1],z:0,img:'fan'+(rnd()*NF|0),w:.95,anim:rnd()*6})}
}

