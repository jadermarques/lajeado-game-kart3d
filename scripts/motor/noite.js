// Noite: luzes, lua, shopping e gente andando.
// ?perf no endereço: guarda o tempo de desenho (para medir em aparelhos)
const PERF=/[?&]perf/.test(location.search)?{n:0,ms:0,auto:/perf=auto/.test(location.search)}:null;if(PERF){window.lbkPerf=PERF;window.lbkEval=c=>eval(c)}
//<N7
// ---- noite (circuito 7): lua, luzes de rua, painéis de LED, shopping por dentro
const NLT=[];let MALL=null;const MOONA=-.02;let MOON=null;
function lsp(w,h,base,lit){const a=cnv(w,h),b=cnv(w,h),g=a.getContext('2d'),l=b.getContext('2d');if(base)base(g,w,h);if(lit)lit(l,w,h);const s=toSpr(a),t=toSpr(b);
  for(let i=0;i<s.px.length;i++){const c=t.px[i];if((c>>>24)>110)s.px[i]=((c&0xffffff)|0xfe000000)>>>0;else s.px[i]=(s.px[i]>>>24)<128?0:(s.px[i]|0xff000000)>>>0}return s}
const ledTx=(draw)=>{const s=lsp(144,81,null,(g,w,h)=>{g.save();g.scale(w/144,h/81);draw(g);g.restore()});return s};
function T7(g,t,x,y,px,col,al,mw,f){g.font=(f||'bold')+' '+px+'px sans-serif';g.textAlign=al||'center';g.textBaseline='middle';g.fillStyle=col;g.fillText(t,x,y,mw)}
function fq(x1,y1,x2,y2,z0,z1,s,o){const w=Math.hypot(x2-x1,y2-y1);FAC.push({x1,y1,x2,y2,zb:z0,zt:z1,u0:0,u1:w,lit:1,col:hex('#15161c'),aw:hex('#15161c'),tr:2,sigs:[{ua:0,ub:w,z0,z1,s}],...(o||{})})}
const qF=(s,d,w,z0,z1,sp,o)=>{const a=ptAt(s,d),b=ptAt(s,d+w);fq(a[0],a[1],b[0],b[1],z0,z1,sp,o)};// de frente para quem vem
const qP=(s0,s1,d,z0,z1,sp,o)=>{const a=ptAt(d<0?s0:s1,d),b=ptAt(d<0?s1:s0,d);fq(a[0],a[1],b[0],b[1],z0,z1,sp,o)};// ao longo da rua
const LT=(s,d,z,c,R,P,k)=>{const p=ptAt(s,d);NLT.push({x:p[0],y:p[1],z,c:hex(c),R,P,k:k||1})};
// a câmera olha um pouco para cima para mostrar os telões do Triângulo e a torre da Lyall inteira
function tilt7(s){const K=D.fin-8270;const r=(a,b,c,d)=>smst(a,b,s)*(1-smst(c,d,s));return 56*r(6075+K,6150+K,6290+K,6370+K)+16*r(4400,4470,4530,4575)}
function moonSpr(){const n=128;return lsp(n,n,null,g=>{const r=g.createRadialGradient(54,50,8,64,64,62);r.addColorStop(0,'#fffef2');r.addColorStop(.6,'#f6efd0');r.addColorStop(1,'#cfc6a8');g.fillStyle=r;g.beginPath();g.arc(64,64,62,0,7);g.fill();
  g.save();g.clip();for(const [x,y,a,b,c] of [[46,40,20,15,'#d6cda9'],[72,34,13,10,'#d9d0ae'],[84,54,15,12,'#d3caa6'],[40,66,12,17,'#dcd3b2'],[66,64,9,7,'#d8cfac'],[96,76,8,6,'#cdc4a0'],[58,96,14,8,'#ddd5b6'],[30,88,6,5,'#d2c8a4'],[80,100,5,4,'#d2c8a4']]){g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,.4,0,7);g.fill()}
  g.fillStyle='#fffdf0';for(const [x,y,a] of [[70,108,3],[54,82,2.4],[92,38,2.2],[26,52,2.2]]){g.beginPath();g.arc(x,y,a,0,7);g.fill()}g.restore()})}
const NR_=new Uint32Array(256),NG_=new Uint32Array(256),NB_=new Uint32Array(256);let NTab=0;const cl8=v=>v>255?255:v;
function nightPost(ca,sa){if(!NTab){NTab=1;for(let v=0;v<256;v++){NR_[v]=Math.min(255,v*.5+3)|0;NG_[v]=(Math.min(255,v*.5+3)|0)<<8;NB_[v]=(Math.min(255,v*.74+12)|0)<<16}}
  if(!MOON)MOON=moonSpr();const da=adiff(MOONA,cam.a),mx=Math.abs(da)<1.2?CX+Math.tan(da)*F:-9999,my=Y0-118*RS,mr1=41*RS,mr2=230*RS,sh=RS>1?1:0;
  const off=Math.floor(((cam.a/(2*Math.PI))*SKYW)%SKYW+SKYW)%SKYW;const M=MALL,nm=M&&Math.hypot(cam.x-M.cx,cam.y-M.cy)<330,rio=!!CIR.rio;
  const mu=nm?(cam.x-M.x)*M.ux+(cam.y-M.y)*M.uy:0,mv=nm?-(cam.x-M.x)*M.uy+(cam.y-M.y)*M.ux:0,cu=nm?ca*M.ux+sa*M.uy:0,su=nm?-sa*M.ux+ca*M.uy:0,cv=nm?-ca*M.uy+sa*M.ux:0,sv=nm?sa*M.uy+ca*M.ux:0;
  for(let y=0;y<VH;y++){const o=y*VW,gk=clamp(y/Math.max(1,Y0),0,1),g2=gk*gk,r0=8+66*g2,g0=10+40*g2,b0=40+84*gk*.9,C0=(255<<24|(b0|0)<<16|(g0|0)<<8|(r0|0))>>>0,dy=y-my,hy=Math.imul(y>>sh,19349663),sky=y<SKYY,mh=Math.abs(dy)<mr2?Math.sqrt(mr2*mr2-dy*dy):-1,wt=rio&&y>Y0,fy=(y-Y0)/RS,ww=(26+(y-Y0)*.6)*RS,s1=wt?Math.sin(fy*1.9+time*3)*.6:0;
    for(let x=0;x<VW;x++){const i=o+x,c=PX[i];
      if(sky&&ZB[i]===1e9){const dx=x-mx,cw=(c&255)+(c>>8&255);
        if(dx>-mh&&dx<mh){const dd=Math.sqrt(dx*dx+dy*dy);if(dd<mr1){const q=MOON.px[Math.min(127,((dy/mr1+1)*64)|0)*128+Math.min(127,((dx/mr1+1)*64)|0)];if(q){PX[i]=(q|0xff000000)>>>0;continue}}
          let r=r0,g=g0,b=b0,cl=cw>300?(cw-300)/210*.2:0;const k=1-dd/mr2,k2=k*k*k*.95;r+=(222-r)*k2;g+=(220-g)*k2;b+=(235-b)*k2;cl*=1+k*2.2;
          r+=(150-r)*cl;g+=(150-g)*cl;b+=(190-b)*cl;PX[i]=(255<<24|cl8(b)<<16|cl8(g)<<8|cl8(r))>>>0;continue}
        let r=-1,g=0,b=0;const hx=(Math.imul((off+x)>>sh,73856093)^hy)>>>0;if(hx%1100<2){const tw=.6+.4*Math.sin(time*3+hx%7);r=g=230*tw+30;b=255}
        if(cw>300){if(r<0){r=r0;g=g0;b=b0}const cl=(cw-300)/210*.2;r+=(150-r)*cl;g+=(150-g)*cl;b+=(190-b)*cl}
        PX[i]=r<0?C0:(255<<24|cl8(b)<<16|cl8(g)<<8|cl8(r))>>>0;continue}
      if((c>>>24)===0xfe){PX[i]=(c|0xff000000)>>>0;continue}
      if(nm){const z=ZB[i];if(z<400){const la=(x-CX)*z/F,u=mu+cu*z+su*la;if(u>.25&&u<M.L-.25&&Math.abs(mv+cv*z+sv*la)<M.W+.6)continue}}
      // lua refletida no rio
      if(wt){const R=c&255,B=c>>16&255;if(R<150&&B>R+45&&B>(c>>8&255)+18){const dx=Math.abs(x-mx),n=s1+Math.sin(x/RS*.11+fy*.8)*.5;if(dx<ww&&n>dx/ww-.35){PX[i]=0xffc8eefa;continue}if(n>.62){PX[i]=(255<<24|cl8((NB_[B]>>16)+60)<<16|cl8((NG_[c>>8&255]>>8)+82)<<8|cl8(NR_[R]+90))>>>0;continue}}}
      PX[i]=(0xff000000|NB_[c>>16&255]|NG_[c>>8&255]|NR_[c&255])>>>0}}
  // luzes: postes, telões e o farol de cada kart por perto
  const NQ=RS>1?2:1,NS=-NQ;
  const HL=[];if(state!=='title')for(const k of KARTS){if(k.dq||Math.hypot(k.x-cam.x,k.y-cam.y)>48)continue;const c=Math.cos(k.m),q=Math.sin(k.m);HL.push({x:k.x+c*5.2,y:k.y+q*5.2,z:0,c:0xffc8e8ff,R:0,P:3.6,k:.75})}
  for(const l of HL.length?NLT.concat(HL):NLT){const dx=l.x-cam.x,dy=l.y-cam.y,z=dx*ca+dy*sa;if(z<1.2||z>150)continue;const sd=-dx*sa+dy*ca,sc=F/z,X=CX+sd*sc,far=Math.max(l.R,l.P)*sc;if(X<-far||X>VW+far)continue;if(l.e===undefined)l.e=elo(l.x,l.y);
    const R=l.c&255,G=l.c>>8&255,B=l.c>>16&255,fa=l.k*clamp(1.15-z/150,0,1),re=l.e-camE;
    // de 2 em 2 pontos na qualidade ALTA: mesma aparência com um quarto das contas
    if(l.R){const Y=Y0+(CAMH-l.z-re)*sc,rr=Math.min(110*RS,l.R*sc),r2=1/(rr*rr),zl=z-1.5,k0=.62*fa,ye=Math.min(VH,Y+rr);if(rr>1)for(let y=Math.max(0,(Y-rr)&NS);y<ye;y+=NQ){const qy=(y-Y)*(y-Y)*r2;if(qy>=1)continue;const h=rr*Math.sqrt(1-qy),o=y*VW,xe=Math.min(VW,X+h);for(let x=Math.max(0,(X-h)&NS);x<xe;x+=NQ){const q=1-qy-(x-X)*(x-X)*r2;if(q<=.06)continue;const k=q*q*k0,r=R*k,g=G*k,b=B*k;for(let j=0;j<NQ;j++){const e=o+x+j*VW;for(let i=e;i<e+NQ;i++){if(ZB[i]<zl)continue;const c=PX[i];PX[i]=(255<<24|cl8((c>>16&255)+b)<<16|cl8((c>>8&255)+g)<<8|cl8((c&255)+r))>>>0}}}}}
    if(l.P){const h0=CAMH-re,zn=Math.max(1.4,z-l.P),zf=z+l.P,ya=Y0+h0*F/zf,yb=Math.min(VH,Y0+h0*F/zn),mB=1.05*B/300,mG=1.05*G/255,mR=1.05*R/255;for(let y=Math.max(0,ya&NS);y<yb;y+=NQ){const zz=h0*F/Math.max(.5,y-Y0),dz=(zz-z)/l.P,qz=1-dz*dz;if(qz<=.03)continue;const s2=F/zz,xc=CX+sd*s2,hw=l.P*s2,h=hw*Math.sqrt(qz),i2=1/(hw*hw),zl=zz-l.P*1.2-3,o=y*VW,xe=Math.min(VW,xc+h);for(let x=Math.max(0,(xc-h)&NS);x<xe;x+=NQ){const q=qz-(x-xc)*(x-xc)*i2;if(q<=.03)continue;const k=q*fa,ar=1+k*mR,ag=1+k*mG,ab=1+k*mB,r=R*k*.07,g=G*k*.07,b=B*k*.05;for(let j=0;j<NQ;j++){const e=o+x+j*VW;for(let i=e;i<e+NQ;i++){if(ZB[i]<zl)continue;const c=PX[i];PX[i]=(255<<24|cl8((c>>16&255)*ab+b)<<16|cl8((c>>8&255)*ag+g)<<8|cl8((c&255)*ar+r))>>>0}}}}}}
}
// piso e forro do shopping
function mallPlane(ca,sa){const M=MALL;if(!M||Math.hypot(cam.x-M.cx,cam.y-M.cy)>330)return;const up=M.e+M.H-camE-CAMH,dn=camE+CAMH-M.e;const C=(r,g,b)=>rgb(r,g,b);
  for(let y=0;y<VH;y++){const top=y<Y0,h=top?up:dn;if(h<=.2)continue;const d=h*F/Math.max(.6,Math.abs(y-Y0));if(d>260)continue;const o=y*VW;
    let px=cam.x+ca*d+sa*CX*d/F-M.x,py=cam.y+sa*d-ca*CX*d/F-M.y;const ex=-sa*d/F,ey=ca*d/F;
    for(let x=0;x<VW;x++,px+=ex,py+=ey){const u=px*M.ux+py*M.uy,v=-px*M.uy+py*M.ux,av=Math.abs(v);if(u<0||u>M.L||av>M.W)continue;let c;
      if(top){if(ZB[o+x]<d)continue;const q=u%9;
        if(av<5.8){c=q<.5?C(205,196,182):av>5.2?C(255,226,140):q>3.6&&q<5.4&&av<1.6?C(255,250,226):C(246,240,226);if(av<=5.2&&q>=.5)c=shade(c,.94+.06*Math.sin(u))}
        else{c=C(232,226,214);if(q>4&&q<4.6&&av>8.6&&av<9.3)c=C(255,252,236);if(q<.12)c=C(200,194,182)}}
      else{const a=u%1.6,b=(v+40)%1.6,ch=((u/1.6|0)+((v+40)/1.6|0))&1;c=ch?C(238,231,217):C(228,219,203);if(a<.05||b<.05)c=C(196,186,170);
        const q=u%9;if(av<5.6&&av>5)c=mix(c,C(255,232,160),.45);else if(q>3.4&&q<5.6&&av<1.7)c=mix(c,C(255,255,246),.6);
        if(av>7&&av<7.5)c=(u/1.5|0)&1?C(226,50,44):C(250,250,250);
        const w=d>90?.25:0;if(w)c=mix(c,C(240,234,222),w)}
      PX[o+x]=c;ZB[o+x]=top?d:d*1.02+.8}}}
function loja7(n,fc,tc,gl,k){return lsp(176,100,null,(g,w,h)=>{g.fillStyle='#efe8da';g.fillRect(0,0,w,h);g.fillStyle=fc;g.fillRect(4,6,w-8,24);T7(g,n,w/2,18.5,n.length>11?14:17,tc,'center',w-22);
  g.fillStyle=gl;g.fillRect(6,31,w-12,h-31);const gr=g.createLinearGradient(0,31,0,h);gr.addColorStop(0,'rgba(255,240,200,.9)');gr.addColorStop(.35,'rgba(255,240,200,.15)');g.fillStyle=gr;g.fillRect(6,31,w-12,h-31);
  const pal=['#d8483a','#2f78c8','#e8b030','#3a9a5a','#8a4ab8','#e07aa0','#f4f4f4','#30343c'];
  if(k==='r'){for(let i=0;i<4;i++){g.fillStyle='#6a4428';g.fillRect(14+i*42,76,24,3);g.fillRect(25+i*42,79,3,16);g.fillStyle=pal[i];g.fillRect(10+i*42,70,5,20);g.fillRect(38+i*42,70,5,20)}for(let i=0;i<7;i++){g.fillStyle='#ffd880';g.beginPath();g.arc(20+i*23,40,3.4,0,7);g.fill()}}
  else if(k==='l'){for(let r=0;r<4;r++)for(let i=0;i<26;i++){g.fillStyle=pal[(i*5+r*3)%8];g.fillRect(12+i*6,38+r*14,4.4,10)}g.fillStyle='#7a5230';for(let r=0;r<4;r++)g.fillRect(10,48+r*14,w-20,2)}
  else if(k==='c'){g.fillStyle='#14142a';g.fillRect(12,38,w-24,34);T7(g,'EM CARTAZ',w/2,45,8,'#ffd23f');for(let i=0;i<5;i++){g.fillStyle=pal[i];g.fillRect(20+i*28,51,20,18)}}
  else{for(let i=0;i<4;i++){const x=22+i*40;if(i===2)continue;g.fillStyle='#e8c8a8';g.beginPath();g.arc(x,50,4,0,7);g.fill();g.fillStyle=pal[(i*3+n.length)%8];g.fillRect(x-7,55,14,20);g.fillStyle=pal[(i+n.length)%8];g.fillRect(x-6,75,5,19);g.fillRect(x+1,75,5,19)}g.fillStyle='#fff8e4';g.fillRect(88,36,32,64);g.fillStyle=pal[(n.length+2)%8];for(let r=0;r<4;r++)g.fillRect(92,44+r*12,24,6)}
  g.strokeStyle='#8a8478';g.lineWidth=1.6;for(const x of [6,48,90,132,w-6]){g.beginPath();g.moveTo(x,31);g.lineTo(x,h);g.stroke()}g.fillStyle='rgba(255,255,255,.22)';for(const x of [14,56,140]){g.beginPath();g.moveTo(x+14,31);g.lineTo(x+22,31);g.lineTo(x+6,h);g.lineTo(x-2,h);g.fill()}})}
function shopSpr(){const sh=['#e24a6a','#2f6cd0','#f0f0f0','#2a8a5a','#f0b030','#7a48c0','#30343e','#e88040'],sk=['#e8b48a','#c68a5a','#8a5a3a','#f0c8a0'],hr=['#2a1a10','#a8682a','#141414','#5a3018','#d0a040','#3a2a20'],bg=['#ffffff','#ffd23f','#ff6a9a','#50c8f0','#d83a2e'];
  for(let k=0;k<8;k++)for(let f=0;f<2;f++){const c=cnv(30,40),g=c.getContext('2d');const R=(q,x,y,w,h)=>{g.fillStyle=q;g.fillRect(x,y,w,h)};const W=k&1;
    R(hr[k%6],11,0,8,4);if(W){R(hr[k%6],10,1,2,11);R(hr[k%6],18,1,2,11)}R(sk[k&3],12,3,6,6);R(sh[k],10,10,10,W?13:12);R(sk[k&3],7,11,3,9);R(sk[k&3],20,11,3,9);
    if(W&&k%4===1)R(sh[(k+3)%8],9,21,12,8);const lg=['#2a3a6a','#33343a','#5a4a3a','#1d1d22'][k&3];if(f){R(lg,10,23,4,15);R(lg,16,23,4,12)}else{R(lg,10,23,4,12);R(lg,16,23,4,15)}R('#141414',10,f?37:34,5,2);R('#141414',16,f?34:37,5,2);
    const b=bg[k%5],b2=bg[(k+2)%5];R('#6a5a48',5,20,4,2);R(b,3,22,8,10);R(b2,5,25,4,3);if(k%3!==1){R('#6a5a48',21,20,4,2);R(b2,20,22,8,9);R(b,22,25,4,3)}SPRITES['shp'+k+f]=thresh(toSpr(c))}}
const inX=(s,d,img,w,z,o)=>{const p=ptAt(s,d);SPR.push({x:p[0],y:p[1],z:z||0,img,w,...(o||{})})};
// símbolo do Burger King em pixels: pão, nome e pão
function bkLogo(g,x,y,r){g.fillStyle='#ff8732';g.beginPath();g.ellipse(x,y-r*.28,r*.86,r*.68,0,Math.PI,2*Math.PI);g.fill();g.beginPath();g.ellipse(x,y+r*.42,r*.86,r*.42,0,0,Math.PI);g.fill();T7(g,'REI',x,y+r*.1,r*.6,'#d62300','center',r*1.5)}
function bk7(){return lsp(352,100,null,(g,w,h)=>{g.fillStyle='#502314';g.fillRect(0,0,w,h);g.fillStyle='#d62300';g.fillRect(4,3,w-8,28);T7(g,'REI DO BURGER',w/2+14,18,22,'#f5ebdc','center',210);g.fillStyle='#f5ebdc';g.beginPath();g.arc(56,17,13.5,0,7);g.fill();bkLogo(g,56,17,11);
  g.fillStyle='#f0d8b0';g.fillRect(6,33,w-12,h-33);g.fillStyle='#8a4a2a';for(let x=6;x<w-6;x+=16)g.fillRect(x,33,1.5,h-33);
  for(let i=0;i<5;i++){g.fillStyle='#2a1610';g.fillRect(112+i*38,36,34,19);g.fillStyle='#ff8732';g.beginPath();g.ellipse(122+i*38,44,7,4.5,0,Math.PI,2*Math.PI);g.fill();g.fillRect(115+i*38,47,14,3);g.fillStyle='#5aa040';g.fillRect(115+i*38,45,14,1.6);g.fillStyle='#fff';for(let k=0;k<3;k++)g.fillRect(132+i*38,40+k*4,11,2)}
  g.fillStyle='#d62300';g.fillRect(108,74,200,26);g.fillStyle='#ffd8a0';g.fillRect(108,72,200,3);for(let i=0;i<4;i++){const x=126+i*48;g.fillStyle='#e8b48a';g.fillRect(x,58,7,7);g.fillStyle='#502314';g.fillRect(x-1,55,9,4);g.fillStyle='#d62300';g.fillRect(x-2,65,11,8)}
  for(let i=0;i<3;i++){g.fillStyle='#502314';g.fillRect(16+i*30,78,20,3);g.fillRect(25+i*30,80,3,18);g.fillStyle=i&1?'#ff8732':'#d62300';g.fillRect(12+i*30,72,4,26)}g.fillStyle='#502314';g.fillRect(318,78,24,3);g.fillRect(329,80,3,18)})}
function pas7(){return lsp(352,100,null,(g,w,h)=>{g.fillStyle='#eef2f8';g.fillRect(0,0,w,h);g.fillStyle='#1b2f7a';g.fillRect(4,3,w-8,28);T7(g,'Viaduto',118,18,23,'#ffffff','center',150);T7(g,'SUPERMERCADO',258,18,14,'#ffd23f','center',140);g.fillStyle='#fbf8ee';g.fillRect(6,33,w-12,h-33);
  const pal=['#d8483a','#2f78c8','#e8b030','#3a9a5a','#e07a30','#8a4ab8'];for(let s=0;s<6;s++)for(let r=0;r<4;r++){for(let i=0;i<7;i++){g.fillStyle=pal[(s*3+r*2+i)%6];g.fillRect(12+s*56+i*6,38+r*11,5,8)}g.fillStyle='#8a94a4';g.fillRect(10+s*56,46+r*11,44,1.6)}
  for(let i=0;i<5;i++){const x=30+i*66;g.fillStyle='#fbf8ee';g.fillRect(x-4,70,40,30);g.fillStyle='#4a5464';g.fillRect(x,84,30,16);g.fillStyle='#1b2f7a';g.fillRect(x,82,30,3);g.fillStyle='#ffd23f';g.fillRect(x+2,72,9,6);g.fillStyle='#e8b48a';g.fillRect(x+17,69,6,6);g.fillStyle='#d8261c';g.fillRect(x+15,75,10,8)}})}
function cartSpr(){const C=[['#e24a6a','#f0c8a0','#5a3018'],['#2f6cd0','#8a5a3a','#141414'],['#f0b030','#e8b48a','#a8682a'],['#2a8a5a','#c68a5a','#2a1a10']];C.forEach((q,k)=>{for(let f=0;f<2;f++){const c=cnv(48,40),g=c.getContext('2d'),R=(z,x,y,w,h)=>{g.fillStyle=z;g.fillRect(x,y,w,h)};
  R(q[2],7,0,8,4);if(k&1)R(q[2],5,2,3,10);R(q[1],8,3,6,6);R(q[0],6,10,10,13);R(q[1],14,13,8,3);R('#2a3a6a',6,23,4,f?15:12);R('#2a3a6a',12,23,4,f?12:15);R('#141414',6,f?37:34,5,2);R('#141414',12,f?34:37,5,2);
  g.strokeStyle='#aab4c2';g.lineWidth=1.6;g.strokeRect(22,16,22,14);for(let i=1;i<5;i++){g.beginPath();g.moveTo(22+i*4.4,16);g.lineTo(22+i*4.4,30);g.stroke()}g.beginPath();g.moveTo(22,23);g.lineTo(44,23);g.moveTo(20,14);g.lineTo(24,34);g.lineTo(43,34);g.stroke();R('#22262e',23,35,4,4);R('#22262e',40,35,4,4);
  ['#d8483a','#3a9a5a','#ffd23f','#ffffff','#2f78c8'].forEach((z,i)=>R(z,23+i*4,9+(i*3+k)%5,4,8));R('#c89858',25,6,3,8);SPRITES['cart'+k+f]=thresh(toSpr(c))}})}
// anda com a gente do corredor: k 0 passeia, k 1 sai da loja, dá uma volta e entra de novo
function mallWalk(M){for(const w of M.wk){let u,v;if(w.k===0){u=((w.u+w.sp*time)%M.L+M.L)%M.L;v=w.v}else{const f=((time/w.T+w.f)%1+1)%1,o=M.W+.5;if(f<.18){u=w.u;v=o+(w.v0-o)*f/.18}else if(f<.5){u=w.u+w.l*(f-.18)/.32;v=w.v0}else if(f<.82){u=w.u+w.l*(.82-f)/.32;v=w.v0+.7}else{u=w.u;v=w.v0+.7+(o-w.v0-.7)*(f-.82)/.18}u=clamp(u,1,M.L-1);v*=w.g}
  w.q.x=M.x+M.ux*u-M.uy*v;w.q.y=M.y+M.uy*u+M.ux*v}}
function mall7(){const s0=D.mall[0]+8,s1=D.mall[1]-6,a=ptAt(s0,0),b=ptAt(s1,0),L0=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L0,uy=(b[1]-a[1])/L0;const L1=L0+4,x=a[0]-ux*2,y=a[1]-uy*2,W=13.4;
  MALL={x,y,ux,uy,L:L1,W,H:6.6,cx:(a[0]+b[0])/2,cy:(a[1]+b[1])/2,e:elv((s0+s1)/2)};const M=MALL,P=(u,v)=>[x+ux*u-uy*v,y+uy*u+ux*v];const EL={el:M.e};
  for(let n=FAC.length-1;n>=0;n--){const f=FAC[n],px=(f.x1+f.x2)/2-x,py=(f.y1+f.y2)/2-y,u=px*ux+py*uy,v=-px*uy+py*ux;if(u>-14&&u<L1+14&&Math.abs(v)<40)FAC.splice(n,1)}
  for(let n=SPR.length-1;n>=0;n--){const f=SPR[n],px=f.x-x,py=f.y-y,u=px*ux+py*uy,v=-px*uy+py*ux;if(u>-24&&u<L1+20&&Math.abs(v)<30)SPR.splice(n,1)}
  const w=(p,q,z0,z1,s,o)=>fq(p[0],p[1],q[0],q[1],z0,z1,s,{...EL,...(o||{})});
  const A7=(q)=>loja7(...q),bk=bk7(),ps=pas7();
  const ESQ=[['EMPÓRIO ESSÊNCIA','#e8e0ee','#5a2a7a','#d8d0dc','l'],['TUDO SIMPLES','#1f7a4a','#ffffff','#c8d8d0'],['MULTIJOGADOR GAMES','#16162a','#50e0ff','#2a2a48','c'],['QUISIERA CAFÉ','#3a2418','#f0d8a8','#6a4428','r'],['ESPRESSO MATE','#6a3a1c','#fff0d0','#7a5230','r'],['ROLA PRENDA','#f0a8c0','#5a1a3a','#e8d8dc'],['LOJAS PLATINA','#c8ccd2','#22262e','#d8dce2'],['REINO DAS PORÇÕES','#7a1c1c','#ffd890','#5a3420','r'],['CINEMA','#1a1a3a','#ffd23f','#242448','c'],['ALEMÃO AIPIM','#e8b020','#3a1c0c','#7a5230','r'],['BORBOLETA','#e6f0ea','#2a6a5a','#dce4e0'],['DNF ESPORTES','#1c1c1f','#ffffff','#a8b4c4'],bk,0,['GAUCHANAS','#e6001a','#ffffff','#d8dce0','l']];
  const DIR=[['VENCEDOR GAMES','#20205a','#ffd23f','#2a2a48','c'],['BENITO','#d42a2a','#ffffff','#d0d8e0'],['DOM DIVINO','#2a1a22','#f0d0a0','#e0d4d0'],['RADIOLA','#f0c020','#1c1c1c','#e0d4bc','l'],['CACAU FESTA','#4a2414','#f0d0a0','#6a4428','l'],['LOJAS CALCE','#f2c230','#1c1c1c','#d8d4c8'],ps,0,['CAMBOA SURF','#1a8aa0','#ffffff','#c0dce4'],['ESPAÇOLUX','#6a2a9a','#ffffff','#e4dcec'],['ESPIADA','#3a3d44','#ffffff','#a8b4c4'],['PLANETA MARTE','#4a3020','#f6e2b8','#5a3a24','r'],['RENNA','#d01828','#ffffff','#e8e0dc'],['O PERFUMÁRIO','#0f5a3c','#ffffff','#dce8e0','l'],['BAGAGEM','#22405a','#ffffff','#c8d0d8']];
  const n=15,sw=L1/n;for(const[g,T]of[[-1,ESQ],[1,DIR]])for(let i=0;i<n;i++){if(!T[i])continue;const dbl=T[i]===bk||T[i]===ps,p=P(i*sw,g*W),q=P((i+(dbl?2:1))*sw,g*W),sp=dbl?T[i]:A7(T[i]);g<0?w(p,q,0,5.2,sp):w(q,p,0,5.2,sp)}
  // placas penduradas, para ler o nome de longe
  {const bl=(f)=>lsp(80,80,null,f);const b1=bl(g=>{g.fillStyle='#f5ebdc';g.fillRect(0,0,80,80);bkLogo(g,40,40,30)}),b2=bl(g=>{g.fillStyle='#ffffff';g.fillRect(0,0,80,80);g.fillStyle='#1b2f7a';g.fillRect(0,0,80,8);g.fillRect(0,72,80,8);T7(g,'Viaduto',40,34,17,'#1b2f7a','center',74);T7(g,'SUPERMERCADO',40,54,10,'#d8261c','center',74)});
   for(const u of[12*sw-.5,14*sw+.2]){const p=P(u,-W),q=P(u,-W+3);w(p,q,2.7,5.7,b1)}for(const u of[6*sw-.5,8*sw+.2]){const p=P(u,W-3),q=P(u,W);w(p,q,2.7,5.7,b2)}}
  const sof=lsp(64,16,null,(g,W2,h)=>{g.fillStyle='#f4eee0';g.fillRect(0,0,W2,h);g.fillStyle='#ffdf90';g.fillRect(0,11,W2,3);g.fillStyle='#d8d0be';g.fillRect(0,0,1,h)});
  for(let i=0;i<n;i++)for(const g of[-1,1]){const p=P(i*sw,g*W),q=P((i+1)*sw,g*W);w(p,q,5.2,6.6,sof)}
  // paredes de fora do prédio (195 m de comprimento)
  {const ext=lsp(192,80,g=>{g.fillStyle='#d4d3cf';g.fillRect(0,0,192,80);g.fillStyle='#bebdb8';for(let i=0;i<192;i+=24)g.fillRect(i,0,2,66);g.fillStyle='#8a4a30';g.fillRect(0,0,192,9);g.fillStyle='#6a6c72';g.fillRect(0,66,192,14)},g=>{g.fillStyle='#ffe9b0';g.fillRect(0,10,192,2);for(let i=14;i<192;i+=48)g.fillRect(i,30,20,8)});for(let u=0;u<L1-1;u+=L1/8)for(const g of[-1,1]){const p=P(u,g*23),q=P(u+L1/8,g*23);g<0?w(q,p,0,10,ext):w(p,q,0,10,ext)}}
  // fachada para a BR: totem branco, marquise escura e a porta por onde os karts entram
  const fw=46,logo=(g,cx,cy,k,c)=>{g.strokeStyle=c;g.lineWidth=k*.1;for(let i=0;i<6;i++){const a=i*Math.PI/3;g.beginPath();g.arc(cx+Math.cos(a)*k*.45,cy+Math.sin(a)*k*.45,k*.45,0,7);g.stroke()}g.beginPath();g.arc(cx,cy,k,0,7);g.stroke()};
  const f1=lsp(736,256,g=>{g.fillStyle='#d9d8d4';g.fillRect(0,96,736,160);g.fillStyle='#c4c3bf';for(let i=0;i<736;i+=46)g.fillRect(i,96,2,50);g.fillStyle='#4a4c52';g.fillRect(0,144,736,26);g.fillStyle='#efeeea';g.fillRect(268,0,200,170);g.fillStyle='#dddcd8';g.fillRect(268,0,8,170);
     g.fillStyle='#3a3c42';g.fillRect(180,136,376,20)},g=>{g.fillStyle='#ffe9b0';g.fillRect(0,170,736,4);g.fillRect(180,156,376,4);g.fillStyle='#fff6dc';g.fillRect(262,0,5,136);g.fillRect(469,0,5,136);logo(g,368,38,24,'#ffffff');T7(g,'SHOPPING',368,84,31,'#ffffff');T7(g,'DO VALE',368,115,31,'#ffffff');
     g.fillStyle='#ff3a4a';g.fillRect(268,132,200,3);const gl=(x0,x1)=>{for(let x=x0;x<x1;x+=30){g.fillStyle='#ffe6ac';g.fillRect(x,182,27,60);g.fillStyle=['#d8483a','#2f78c8','#e8b030','#3a9a5a'][(x/30|0)&3];g.fillRect(x+7,204,12,38)}};gl(12,140);gl(596,722)});
  {const c=f1,x0=Math.round(368-W*16),x1=Math.round(368+W*16),yt=Math.round(256-6.2*16);for(let yy=yt;yy<256;yy++)for(let xx=x0;xx<x1;xx++)c.px[yy*736+xx]=0;const p=P(-.1,-23),q=P(-.1,23);w(p,q,0,16,c)}
  // o totem é escuro no logo para ler de longe
  // fachada do São Cristóvão: painéis cor de tijolo (vista por quem olha para trás/lateral)
  const f2=lsp(736,224,g=>{g.fillStyle='#9a4a2c';g.fillRect(0,0,736,224);for(let i=0;i<736;i+=23){g.fillStyle=(i/23)&1?'#a65232':'#8e4226';g.fillRect(i,0,21,140)}g.fillStyle='#e6e4de';g.fillRect(150,116,440,20)},g=>{g.fillStyle='#ffe9b0';g.fillRect(150,136,440,4);logo(g,372,62,22,'#fff');T7(g,'SHOPPING',250,64,42,'#fff');T7(g,'DO VALE',500,64,42,'#fff')});
  {const c=f2,x0=Math.round(368-W*16),yt=224-99;for(let yy=yt;yy<224;yy++)for(let xx=x0;xx<x0+2*W*16;xx++)c.px[yy*736+xx]=0;const p=P(L1+.1,23),q=P(L1+.1,-23);w(p,q,0,14,c)}
  shopSpr();cartSpr();let r=9;const rn=()=>(r=(r*16807)%2147483647)/2147483647;
  // gente parada olhando vitrine, gente andando, clientes saindo das lojas com sacolas e carrinhos saindo do Passarela
  for(let u=3;u<L1-2;u+=2.6)for(const g of[-1,1]){if(rn()<.42)continue;const p=P(u+rn(),g*(11.4+rn()*1.4));SPR.push({x:p[0],y:p[1],z:0,img:'shp'+(rn()*8|0)+'0',w:1.32})}
  M.wk=[];const WK=(o,img,wd)=>{const p=P(o.u,o.v||0),q={x:p[0],y:p[1],z:0,img,w:wd||1.32,anim:rn()*6};SPR.push(q);M.wk.push({...o,q})};
  for(let i=0;i<64;i++){const g=i&1?1:-1;WK({k:0,u:rn()*L1,v:g*(8.7+rn()*2.6),sp:(rn()<.5?-1:1)*(.9+rn()*.8)},'shp'+(rn()*8|0))}
  for(let i=0;i<n;i++)for(const g of[-1,1])for(let j=0;j<2;j++){if(g>0&&(i===6||i===7))continue;WK({k:1,u:(i+.35+.3*rn())*sw,g,T:11+rn()*8,f:rn(),l:(rn()<.5?-1:1)*(5+rn()*10),v0:9+rn()*2},'shp'+(rn()*8|0))}
  for(let i=0;i<9;i++)WK({k:1,u:(6.25+1.5*(i/9))*sw,g:1,T:20+rn()*6,f:i/9,l:(i&1?-1:1)*(16+rn()*16),v0:8.9+rn()*1.8},'cart'+(i%4),2.1);
  SPRITES.vaso7=lsp(40,64,g=>{g.fillStyle='#e8e6e0';g.fillRect(8,44,24,20);g.fillStyle='#cfccc4';g.fillRect(26,44,6,20);g.strokeStyle='#2f8a3e';g.lineWidth=4;for(const [x,y] of [[2,20],[10,6],[20,1],[30,7],[38,20]]){g.beginPath();g.moveTo(20,46);g.quadraticCurveTo(20,20,x,y);g.stroke()}});
  for(let u=12;u<L1-6;u+=24)for(const g of[-1,1]){const p=P(u,g*8.4);SPR.push({x:p[0],y:p[1],z:0,img:'vaso7',w:1.7})}
  const bn=lsp(160,40,null,g=>{g.fillStyle='#1a1a5a';g.fillRect(0,0,160,40);g.fillStyle='#ffd23f';g.fillRect(0,0,160,3);g.fillRect(0,37,160,3);T7(g,'LIQUIDA KART  ->',80,21,17,'#ffd23f','center',150)});
  for(const u of[L1*.3,L1*.58,L1*.93]){const p=P(u,-3.8),q=P(u,3.8);w(p,q,4.5,6.4,bn)}
  for(const g of[-1,1])for(const d of[17,21]){const p=P(-9,g*d);SPR.push({x:p[0],y:p[1],z:0,img:'palm7',w:6});NLT.push({x:p[0],y:p[1],z:1,c:hex('#ffd890'),R:2.4,P:6,k:.8})}
  const p=P(-6,0);NLT.push({x:p[0],y:p[1],z:4,c:hex('#ffe6b0'),R:0,P:14,k:1.1});const q=P(L1+6,0);NLT.push({x:q[0],y:q[1],z:4,c:hex('#ffe6b0'),R:0,P:14,k:1})}
const AD7={
 kart:g=>{g.fillStyle='#120a3a';g.fillRect(0,0,144,81);for(let i=0;i<18;i++){g.fillStyle=(i&1)?'#fff':'#111';g.fillRect(i*8,0,8,6);g.fillStyle=(i&1)?'#111':'#fff';g.fillRect(i*8,75,8,6)}T7(g,'LAJEADO',72,26,24,'#ffd23f');T7(g,'BIT KART',72,53,25,'#50d8ff')},
 bolsa:g=>{g.fillStyle='#02140c';g.fillRect(0,0,144,81);g.strokeStyle='#0c4a30';for(let i=0;i<6;i++){g.beginPath();g.moveTo(0,i*14+5);g.lineTo(144,i*14+5);g.stroke()}let y=58;for(let i=0;i<20;i++){const u=[1,1,0,1,1,1,0,0,1,1,0,1,1,1,1,0,1,1,1,1][i],h=5+(i*7)%9;g.fillStyle=u?'#22e07a':'#ff4a4a';const y2=y+(u?-h*.55:h*.5);g.fillRect(4+i*7,Math.min(y,y2)-1,5,Math.abs(y2-y)+3);g.fillRect(6+i*7,Math.min(y,y2)-5,1,Math.abs(y2-y)+11);y=y2}T7(g,'KART +8,2%',50,11,14,'#22e07a')},
 cuca:g=>{g.fillStyle='#d8262a';g.fillRect(0,0,144,81);g.fillStyle='#f0b050';g.fillRect(16,46,112,26);g.fillStyle='#fff2c0';g.fillRect(16,42,112,8);g.fillStyle='#c87830';for(let i=0;i<9;i++)g.fillRect(20+i*12,56+(i%3)*4,5,4);T7(g,'CUCA DA OMA',72,22,23,'#fff')},
 chima:g=>{g.fillStyle='#0c6a34';g.fillRect(0,0,144,81);g.fillStyle='#8a5028';g.beginPath();g.arc(36,44,20,0,Math.PI);g.lineTo(20,32);g.lineTo(52,32);g.fill();g.fillStyle='#8af060';g.fillRect(20,28,32,7);g.fillStyle='#e8e8f0';g.fillRect(44,8,4,26);T7(g,'BAH,',100,28,24,'#ffd23f');T7(g,'TCHÊ!',100,54,24,'#fff')},
 noite:g=>{const r=g.createLinearGradient(0,0,144,81);r.addColorStop(0,'#ff2a8a');r.addColorStop(1,'#5a2aff');g.fillStyle=r;g.fillRect(0,0,144,81);T7(g,'LAJEADO',72,28,27,'#fff');T7(g,'BY NIGHT',72,56,24,'#ffe45a')},
 lua:g=>{g.fillStyle='#04143a';g.fillRect(0,0,144,81);g.fillStyle='#fff4c8';g.beginPath();g.arc(38,40,22,0,7);g.fill();g.fillStyle='#e0d4a4';g.beginPath();g.arc(30,34,6,0,7);g.arc(46,48,5,0,7);g.fill();T7(g,'NOITE',102,30,21,'#9ae0ff');T7(g,'DE LUA',102,54,21,'#fff')},
 seta:g=>{g.fillStyle='#141414';g.fillRect(0,0,144,81);g.fillStyle='#ffd23f';for(let i=0;i<4;i++){g.beginPath();const x=8+i*34;g.moveTo(x,10);g.lineTo(x+14,10);g.lineTo(x+32,40);g.lineTo(x+14,71);g.lineTo(x,71);g.lineTo(x+18,40);g.fill()}}};
const FXH7=(s,g)=>FX7.some(q=>q.sd===g&&s>q.s0-3&&s<q.s1+3);let GAR7_=null;const GAR7=()=>GAR7_||(GAR7_=lsp(200,40,g=>{g.strokeStyle='#303440';g.lineWidth=1;g.beginPath();g.moveTo(0,2);g.quadraticCurveTo(100,44,200,2);g.stroke()},g=>{for(let i=0;i<=16;i++){const t=i/16,y=2+42*2*t*(1-t);g.fillStyle=i&1?'#ffd860':'#ffb050';g.beginPath();g.arc(t*200,y+2,3.2,0,7);g.fill()}}));
// gente andando pelas calçadas do centro à noite: 10 tipos, dois quadros de passo
let NWK=[];
function noiSpr(){const sh=['#e24a6a','#22262e','#f0f0f0','#2a7a8a','#f0b030','#7a48c0','#c83a2e','#3a6ad0','#e8d8c0','#30a060'],sk=['#e8b48a','#c68a5a','#8a5a3a','#f0c8a0'],hr=['#2a1a10','#a8682a','#141414','#5a3018','#d0a040'];
  for(let k=0;k<10;k++)for(let f=0;f<2;f++){const c=cnv(24,40),g=c.getContext('2d'),R=(q,x,y,w,h)=>{g.fillStyle=q;g.fillRect(x,y,w,h)},W=k&1,s=sk[k&3];
    R(hr[k%5],8,0,8,4);if(W){R(hr[k%5],7,1,2,11);R(hr[k%5],15,1,2,11)}R(s,9,3,6,6);R(sh[k],7,10,10,13);R(sh[k],f?4:5,11,3,7);R(sh[k],17,11,3,7);R(s,f?3:5,18,3,3);R(s,f?18:17,18,3,3);
    if(W&&k%3===0){R(sh[(k+4)%10],6,21,12,8);R(s,8,29,3,6);R(s,13,29,3,6)}else{const l=['#2a3a6a','#33343a','#5a4a3a','#1d1d22'][k&3];if(f){R(l,7,23,4,15);R(l,13,23,4,12)}else{R(l,7,23,4,12);R(l,13,23,4,15)}}
    R('#141414',7,f?37:34,5,3);R('#f4f4f4',13,f?34:37,5,3);if(k%4===2)R('#bfe8ff',18,15,3,4);if(k%4===1)R('#7a4a2c',3,20,5,6);SPRITES['noi'+k+f]=thresh(toSpr(c))}}
function walk7(){NWK=[];let r=77;const rn=()=>(r=(r*16807)%2147483647)/2147483647,Z=[[30,760,3.4],[1350,2100,8],[2480,2720,7],[3420,3780,5],[3780,4600,2.6],[4600,5380,5.5]];
  for(const[a,b,st]of Z)for(let s=a;s<b;s+=st)for(const g of[-1,1]){if(rn()<.18)continue;const i=idxOf(s),W=g>0?WRA[i]:WLA[i],lo=HWA[i]+.75,hi=W-.35;if(hi-lo<.25)continue;const sp=(rn()<.5?-1:1)*(.8+rn()*.9),t=rn(),k=rn()*10|0,ln=14+rn()*22,ph=rn()*90,n=rn()<.4?2:1;
    for(let j=0;j<n;j++){const q={x:0,y:0,z:0,img:'noi'+((k+j*3)%10),w:.98,anim:rn()*6};SPR.push(q);NWK.push({q,s:s+j*.25,g,t:clamp(t+j*.35,0,1),sp,ln,ph})}}
  stepNWK(true)}
// vai e volta num pedaço da calçada; só move quem está perto da câmera
function stepNWK(all){for(const w of NWK){const q=w.q;if(!all&&Math.abs(q.x-cam.x)+Math.abs(q.y-cam.y)>260)continue;const m=((time*Math.abs(w.sp)+w.ph)%(2*w.ln)+2*w.ln)%(2*w.ln),s=clamp(w.s+(m<w.ln?m:2*w.ln-m)-w.ln/2,2,L-4),i=idxOf(s),W=w.g>0?WRA[i]:WLA[i],lo=HWA[i]+.75,p=ptAt(s,w.g*(lo+Math.max(0,W-.35-lo)*w.t));
  if(W-.35<lo||onTrack(p[0],p[1],.4)){q.z=-60}else q.z=0;q.x=p[0];q.y=p[1];q.s=s;q.el=undefined}}
function night7(){const K7=D.fin-8270;for(const k in AD7)SPRITES['ad_'+k]=lsp(144,81,null,g=>{AD7[k](g);g.fillStyle='rgba(0,0,20,.16)';for(let y=0;y<81;y+=3)g.fillRect(0,y,144,1);for(let x=0;x<144;x+=3)g.fillRect(x,0,1,81)});const A=k=>SPRITES['ad_'+k];
  noiSpr();
  SPRITES.lamp7=lsp(24,128,g=>{g.fillStyle='#565c68';g.fillRect(11,6,3,122);g.fillRect(8,120,9,8);g.fillRect(3,6,18,3)},g=>{g.fillStyle='#fff6d8';g.fillRect(1,8,8,3);g.fillRect(15,8,8,3)});
  SPRITES.palm7=toSpr((()=>{const c=cnv(64,72),g=c.getContext('2d');g.fillStyle='#7a6248';for(let y=26;y<72;y+=3){g.fillRect(29,y,7,2)}g.strokeStyle='#3f8a44';g.lineWidth=4;for(const [x,y] of [[2,30],[6,14],[20,3],[34,1],[50,6],[61,18],[62,34],[12,40],[52,42]]){g.beginPath();g.moveTo(32,26);g.quadraticCurveTo((32+x)/2,Math.min(8,y),x,y);g.stroke()}return c})());
  SPRITES.pst7=lsp(2,8,g=>{g.fillStyle='#3a404c';g.fillRect(0,0,2,8)});
  // rua toda: postes com luz
  for(let s=10,n=0;s<L-20;s+=15,n++){const i=idxOf(s),g=n&1?1:-1,W=g>0?WRA[i]:WLA[i];if(s>D.mall[0]-10&&s<D.mall[1]+14)continue;const d=g*Math.max(HWA[i]+.9,W-.7);const p=ptAt(s,d);if(TGRID&&onTrack(p[0],p[1],.4))continue;inX(s,d,'lamp7',1.5);LT(s,d,7.6,s>800&&s<1240||s>8100+K7?'#ffc070':'#ffe2a8',1.7,9.5,.95)}
  const ks=['noite','bolsa','cuca','kart','chima','lua'];
  // painéis de LED pequenos na calçada, nos trechos entre os pontos principais
  {const tot=(k)=>{const a=SPRITES['ad_'+k];return a};const z=[[560,790,64],[1260,2260,86],[3010,3690,80],[4640,5700,78],[6090+K7,6340+K7,80],[6440+K7,8100+K7,84]];let n=0;
   for(const[a,b,st]of z)for(let s=a;s<b;s+=st,n++){const g=n&1?1:-1,i=idxOf(s),W=g>0?WRA[i]:WLA[i],d=g>0?W-.9:-W+.9-3.6,p=ptAt(s,g*(W+1)),p2=ptAt(s,g*(W-.5));if(TGRID&&(onTrack(p[0],p[1],.4)||onTrack(p2[0],p2[1],.4)))continue;const k=ks[(n*5+2)%6];
    qF(s,d,3.6,3.4,5.5,tot(k));qF(s+.05,g>0?W-.35:-W+.1,.25,0,3.4,SPRITES.pst7);LT(s-1,g*(W-.4),4.4,k==='bolsa'||k==='chima'?'#40e080':k==='cuca'?'#ff5040':k==='noite'?'#ff50c0':'#60a0ff',.6,6,.55)}}
  // mata da beira do rio e palmeiras da avenida, como nas fotos
  for(let s=2420;s<2600;s+=6){const h=(s*7|0)%9;inX(s,-13-h,'tree',4.8+h*.3)}
  for(let s=4606;s<5200;s+=19){const i=idxOf(s),d=-Math.min(WLA[i]-.3,HWA[i]+1.5),p=ptAt(s,d);if(!onTrack(p[0],p[1],.6))inX(s,d,'palm7',5)}
  // carrinhos de lanche acesos, com fila
  SPRITES.xis7=lsp(72,64,g=>{g.fillStyle='#d8261c';g.fillRect(6,30,60,24);g.fillStyle='#f4f4f4';g.fillRect(6,40,60,3);g.fillStyle='#20242c';g.beginPath();g.arc(18,57,6,0,7);g.arc(54,57,6,0,7);g.fill();g.fillStyle='#8a929e';g.fillRect(9,14,2,18);g.fillRect(61,14,2,18);for(let i=0;i<8;i++){g.fillStyle=i&1?'#ffffff':'#e8b020';g.fillRect(4+i*8,8,8,9)}g.fillStyle='#e8b48a';g.fillRect(33,20,7,7);g.fillStyle='#ffffff';g.fillRect(31,15,11,5);g.fillRect(31,27,11,4)},g=>{g.fillStyle='#ffe9a0';g.fillRect(11,17,50,3);g.fillStyle='#ffd23f';g.fillRect(10,44,52,9);T7(g,'LANCHES',36,49,9,'#5a1010','center',48)});
  for(const[s,g]of[[150,1],[330,-1],[585,1],[1010,-1],[1470,1],[2640,-1],[3676,1],[3830,-1],[3990,1],[4130,-1],[4300,1],[4470,-1],[4760,-1],[5060,-1],[6240+K7,1]]){const i=idxOf(s),W=g>0?WRA[i]:WLA[i],d=g*Math.max(HWA[i]+1.5,W-1.1),p=ptAt(s,d);if(onTrack(p[0],p[1],1))continue;inX(s,d,'xis7',3);LT(s,d,2,'#ffd890',2.6,6,.9);for(let k=1;k<5;k++)inX(s-1-k*.9,d-g*(.2+k%2*.35),'noi'+((s+k*3)%10)+'0',1)}
  walk7();
  // vila do Parque Histórico, depois da chegada
  for(let s=D.fin+22;s<L-16;s+=17){const i=idxOf(s);qF(s,-WLA[i],WLA[i]+WRA[i],4.4,6,GAR7())}
  for(let s=D.fin+18,n=0;s<L-6;s+=6,n++)for(const g of[-1,1]){const p=ptAt(s,g*(13+(n*7+(g>0?3:0))%9));if(onTrack(p[0],p[1],3.5)||FXH7(s,g))continue;SPR.push({x:p[0],y:p[1],z:0,img:'tree',w:4.4+(n*5%7)*.4})}
  // ---- Triângulo da Faleiro
  const J0=4395,dum=0;let q=0;
  for(let s=J0;s<4568;s+=17)for(const g of[-1,1]){const i=idxOf(s),W=g>0?WRA[i]:WLA[i];const k=ks[(q*5+(g>0?2:0))%6];q++;
    qP(s,s+13,g*(W-.25),5,12.3,A(k));if((q>>1)&1)qF(s+13,g>0?W-.2:-W-15.8,16,13,22,A(ks[(q*3+1)%6]));
    LT(s+6,g*(W-1),7,k==='bolsa'||k==='chima'?'#40e080':k==='cuca'?'#ff5040':k==='noite'?'#ff50c0':'#60a0ff',0,11,.5)}
  const bl=(t,c)=>lsp(24,112,null,g=>{g.fillStyle=c;g.fillRect(0,0,24,112);g.strokeStyle='#fff';g.lineWidth=2;g.strokeRect(1.5,1.5,21,109);[...t].forEach((x,i)=>T7(g,x,12,14+i*(96/t.length)+2,17,'#fff'))});
  const B1=bl('HOTEL','#d81a5a'),B2=bl('CAFÉ','#1a6ad8'),B3=bl('MODA','#8a2ad8'),B4=bl('XIS','#e06a10');
  [B1,B2,B3,B4,B1,B2,B3].forEach((b,n)=>{const s=4386+n*25,g=n&1?1:-1,i=idxOf(s),W=g>0?WRA[i]:WLA[i];qF(s,g>0?W-2.3:-W+.3,2,4.6,13.6,b)});
  const tick=lsp(420,28,null,g=>{g.fillStyle='#0a0a0c';g.fillRect(0,0,420,28);T7(g,'VALEIRO +5,1%   CUCA +2,4%   ERVA-MATE +3,3%   BIT KART +8,2%',210,15,14,'#ffb020','center',408)});
  const arc=lsp(420,48,null,g=>{g.fillStyle='#10062a';g.fillRect(0,0,420,48);g.strokeStyle='#ff3aa0';g.lineWidth=3;g.strokeRect(3,3,414,42);T7(g,'TRIÂNGULO DA VALEIRO',210,25,30,'#fff','center',396)});
  {const i=idxOf(4528),a=-WLA[i],w=WLA[i]+WRA[i];qF(4528,a,w,7.4,9.3,arc);qF(4528,a,w,6.2,7.35,tick);const pl=lsp(6,60,g=>{g.fillStyle='#30343c';g.fillRect(0,0,6,60)});qF(4528,a,.4,0,7.4,pl);qF(4528,a+w-.4,.4,0,7.4,pl)}
  // torre de telas na ponta do triângulo
  {const p=ptAt(4530,0),i=idxOf(4530),tx=TNX[i],ty=TNY[i],C=[p[0]+tx*78,p[1]+ty*78],v=(d,z0,z1,s,k)=>{const a=[C[0]-ty*d[0]+tx*(k||0),C[1]+tx*d[0]+ty*(k||0)],b=[C[0]-ty*d[1]+tx*(k||0),C[1]+tx*d[1]+ty*(k||0)];fq(a[0],a[1],b[0],b[1],z0,z1,s)};
    const fal=lsp(300,60,null,g=>{g.fillStyle='#d8121c';g.fillRect(0,0,300,60);g.fillStyle='#ffd21a';g.beginPath();g.arc(34,30,20,0,7);g.fill();g.fillStyle='#d8121c';g.beginPath();g.moveTo(24,18);g.lineTo(44,18);g.lineTo(34,42);g.fill();T7(g,'valeiro',178,28,46,'#fff')});
    const tw=lsp(200,300,g=>{g.fillStyle='#2a2e3a';g.fillRect(0,0,200,300)},g=>{for(let y=8;y<300;y+=12)for(let x=6;x<196;x+=13){const h=(x*7+y*13)%11;if(h<6){g.fillStyle=h<3?'#ffe09a':'#9ad0ff';g.fillRect(x,y,8,6)}}});
    v([-15,15],0,40,tw,1);v([-14,14],8,13.4,fal);v([-13,-.6],14.5,22.5,A('bolsa'));v([.6,13],14.5,22.5,A('noite'));v([-13,13],23.5,38,A('kart'));v([-15,15],6,7.6,tick);
    const can=lsp(300,60,g=>{g.fillStyle='#8a8e96';g.fillRect(30,18,8,42);g.fillRect(262,18,8,42)},g=>{g.fillStyle='#d8121c';g.fillRect(0,0,300,14);g.fillStyle='#fff8e0';g.fillRect(0,14,300,4)});v([-15,15],0,5.6,can,-3)}
  LT(4560,-12,6,'#ff5060',0,20,.6);LT(4545,0,6,'#ff70c0',0,14,.5);
  // cordão de luzes na Júlio
  const gar=lsp(200,40,g=>{g.strokeStyle='#303440';g.lineWidth=1;g.beginPath();g.moveTo(0,2);g.quadraticCurveTo(100,44,200,2);g.stroke()},g=>{for(let i=0;i<=16;i++){const t=i/16,y=2+42*2*t*(1-t);g.fillStyle=['#ffd860','#ff6a8a','#6ad8ff','#8af080'][i&3];g.beginPath();g.arc(t*200,y+2,3.6,0,7);g.fill()}});
  for(const r of[[3930,4380],[60,470]])for(let s=r[0];s<r[1];s+=34){const i=idxOf(s),w=WLA[i]+WRA[i];qF(s,-WLA[i],w,6.4,8.8,gar)}
  // ---- Parque dos Dick
  SPRITES.dome7=lsp(256,128,g=>{for(let i=9;i>=0;i--){const r=124*(1-i*.07);g.fillStyle=i&1?'#d8d4e8':'#f2f0fa';g.beginPath();g.ellipse(128,124,r,r*.94,0,Math.PI,0);g.fill()}g.fillStyle='#4a2a7a';g.beginPath();g.ellipse(128,124,46,42,0,Math.PI,0);g.fill();g.fillStyle='#6a6e78';g.fillRect(0,118,256,10)},
    g=>{g.lineWidth=2.4;['#ff5ab0','#ffb040','#ffe860','#5ae0a0','#50b8ff','#a070ff'].forEach((c,i)=>{const r=123*(1-i*.098);g.strokeStyle=c;g.beginPath();g.ellipse(128,124,r,r*.94,0,Math.PI,0);g.stroke()});g.fillStyle='#fff';for(let i=0;i<5;i++)g.fillRect(96+i*15,84,5,4);g.fillStyle='#ffe0a0';g.fillRect(84,114,88,4);
      for(let i=0;i<4;i++){g.fillStyle=['#ff4a5a','#ffd23f','#50e0ff','#fff'][i];g.fillRect(104+i*14,98,6,14);g.fillStyle='#f0c8a0';g.fillRect(105+i*14,93,4,5)}});
  inX(972,20,'dome7',27);LT(966,16,4,'#ff70c0',0,15,1);LT(955,14,4,'#70b0ff',0,11,.9);
  SPRITES.flood7=lsp(40,160,g=>{g.fillStyle='#4a505c';g.fillRect(18,10,4,150)},g=>{g.fillStyle='#f4fbff';for(let i=0;i<4;i++){g.fillRect(2+i*9.5,2,7.5,6);g.fillRect(2+i*9.5,10,7.5,6)}});
  for(const [s,d] of[[925,-15],[990,-18],[1015,20],[1100,-22],[1130,18],[1165,20]]){inX(s,d,'flood7',3.4);LT(s,d,13,'#e0f0ff',3.4,17,.9)}
  SPRITES.play7=lsp(120,80,g=>{g.fillStyle='#8a5a2c';for(const x of[14,44,74,104])g.fillRect(x,30,4,50);g.fillStyle='#c08040';g.fillRect(12,48,38,5);g.fillRect(72,48,38,5);g.fillRect(48,50,26,3);g.fillStyle='#2f78d8';g.beginPath();g.moveTo(108,50);g.lineTo(120,80);g.lineTo(113,80);g.lineTo(102,50);g.fill()},g=>{g.fillStyle='#ff4030';g.beginPath();g.moveTo(8,32);g.lineTo(31,4);g.lineTo(54,32);g.fill();g.fillStyle='#ffd030';g.beginPath();g.moveTo(68,32);g.lineTo(91,4);g.lineTo(114,32);g.fill()});
  inX(908,16,'play7',9);LT(906,15,4,'#ffc060',0,10,1);
  for(let s=880;s<1230;s+=7)for(const g of[-1,1]){const h=(s*13+(g>0?7:0))%17;if(h<7)inX(s,g*(12+h*2.4),'tree',5+h*.35)}
  for(let s=880;s<1200;s+=22){const i=idxOf(s),w=WLA[i]+WRA[i];qF(s,-WLA[i],w,5.6,7.6,gar)}
  for(let s=885;s<1220;s+=3.1)for(const g of[-1,1]){const h=(s*31+(g>0?11:0))%23|0;if(h<13){const d=g*(9.5+h*.8);inX(s,d,(h&1?'stu':'fan')+(h%8),.95,0,{anim:h})}}
  // ---- Parque Ney Santos Arruda
  SPRITES.wheel7=lsp(200,220,g=>{g.fillStyle='#5a6070';g.beginPath();g.moveTo(100,100);g.lineTo(58,220);g.lineTo(66,220);g.lineTo(102,112);g.lineTo(134,220);g.lineTo(142,220);g.fill()},g=>{for(const [r,c] of[[96,'#ff4ab0'],[86,'#50c8ff'],[40,'#ffe060']]){g.strokeStyle=c;g.lineWidth=3;g.beginPath();g.arc(100,100,r,0,7);g.stroke()}for(let i=0;i<12;i++){const a=i*Math.PI/6;g.strokeStyle=i&1?'#a060ff':'#ffd040';g.lineWidth=2;g.beginPath();g.moveTo(100,100);g.lineTo(100+Math.cos(a)*92,100+Math.sin(a)*92);g.stroke();g.fillStyle=['#ff5040','#ffe040','#40e080','#40a0ff'][i&3];g.fillRect(94+Math.cos(a)*92,96+Math.sin(a)*92,12,11)}});
  for(let f=0;f<2;f++)SPRITES['jet7'+f]=lsp(180,90,g=>{g.fillStyle='#c8c4d0';g.beginPath();g.ellipse(90,78,88,11,0,0,7);g.fill()},g=>{g.fillStyle='#6a4af0';g.beginPath();g.ellipse(90,76,80,8,0,0,7);g.fill();for(let i=0;i<9;i++){const x=18+i*18,h=(i===4?70:34+((i*7+f*5)%4)*7);g.strokeStyle=['#e0a0ff','#a0c0ff','#ff90e0'][i%3];g.lineWidth=i===4?6:4;g.beginPath();g.moveTo(x,76);g.lineTo(x,76-h);g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(x,76-h,3.6+f,0,7);g.fill();g.fillStyle='#d0c0ff';g.fillRect(x-6-f,76-h+8,2,8);g.fillRect(x+5+f,76-h+8,2,8)}});
  SPRITES.sail7=lsp(160,80,g=>{g.fillStyle='#6a6e78';g.fillRect(8,14,3,66);g.fillRect(78,4,3,76);g.fillRect(150,20,3,60)},g=>{g.fillStyle='#fff6e4';g.beginPath();g.moveTo(6,14);g.quadraticCurveTo(46,30,82,4);g.quadraticCurveTo(70,34,46,44);g.fill();g.fillStyle='#e8dcff';g.beginPath();g.moveTo(78,6);g.quadraticCurveTo(114,30,156,20);g.quadraticCurveTo(130,40,108,48);g.fill()});
  SPRITES.boat7=lsp(130,90,g=>{g.fillStyle='#a86a30';g.beginPath();g.moveTo(4,54);g.lineTo(126,54);g.lineTo(108,84);g.lineTo(24,84);g.fill();g.fillStyle='#3a8a7a';g.fillRect(12,64,106,6);g.fillStyle='#8a5424';g.fillRect(62,6,5,50);g.fillRect(28,38,4,18);g.fillRect(98,38,4,18);g.fillRect(28,38,74,3)},g=>{g.strokeStyle='#ffe080';g.lineWidth=2;g.setLineDash([3,4]);g.beginPath();g.moveTo(64,8);g.lineTo(8,54);g.moveTo(64,8);g.lineTo(122,54);g.stroke()});
  SPRITES.nat7=lsp(90,140,null,g=>{for(let i=0;i<7;i++){g.fillStyle=i&1?'#1aa04a':'#22c05a';g.beginPath();g.moveTo(45,12+i*14);g.lineTo(45-10-i*5.4,34+i*15);g.lineTo(45+10+i*5.4,34+i*15);g.fill()}for(let i=0;i<46;i++){const y=26+(i*37%106),w=(y-10)*.33;g.fillStyle=['#ffe060','#ff5a50','#60d0ff','#fff'][i&3];g.fillRect(45+((i*53)%100/50-1)*w,y,3.4,3.4)}g.fillStyle='#ffe860';g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i&1?5:12;g.lineTo(45+Math.cos(a)*r,12+Math.sin(a)*r)}g.fill()});
  inX(2838,-19,'jet7',15,0,{anim:0});LT(2836,-17,2,'#a060ff',0,15,1.2);LT(2836,-19,5,'#b070ff',9,0,.5);
  inX(2890,-48,'wheel7',26);inX(2862,-29,'nat7',9);inX(2806,-17,'sail7',12);inX(2786,-15,'boat7',8);LT(2790,-13,4,'#ffc870',0,10,1);LT(2806,-15,4,'#e8dcff',0,10,1);
  for(let s=2720;s<2880;s+=2.2){const h=(s*37|0)%19;inX(s,-(10+h*.75),(h&1?'stu':'fan')+(h%8),.95,0,{anim:h})}
  for(let s=2300;s<2900;s+=9){const h=(s*13|0)%11;if(h<5)inX(s,14+h,'tree',4.6+h*.3)}
  // ---- Prefeitura
  for(let s=3702;s<3752;s+=8)LT(s,-10.6,1,['#ffd890','#ffe8c0','#a0c8ff'][(s/8|0)%3],1.4,9,1.15);
  const ban=lsp(200,30,null,g=>{g.fillStyle='#103a8a';g.fillRect(0,0,200,30);T7(g,'PREFEITURA DE LAJEADO',100,16,14,'#fff','center',190)});
  // ---- torre da Lyall
  {const fl=37,tex=(side)=>lsp(176,928,g=>{for(let f=0;f<fl;f++){const y=f*25;const a=(f>>2)&1;g.fillStyle='#e8e8ea';g.fillRect(0,y,176,25);g.fillStyle='#6a6c74';g.fillRect(a?0:44,y,44,25);g.fillStyle='#34363e';g.fillRect(88,y,66,25);g.fillStyle='#8a6a4c';g.fillRect(114,y,12,25);g.fillStyle='#b8bac0';g.fillRect(86,y+21,70,4)}},
      g=>{for(let f=0;f<fl;f++){const y=f*25;for(const [x,w] of[[8,9],[26,9],[52,9],[70,9],[92,18],[130,20]]){const h=(x*31+f*17+side*7)%13;if(h<8){g.fillStyle=h<4?'#ffe0a0':h<6?'#fff4d8':'#a8d4ff';g.fillRect(x,y+6,w,11)}}if(f%4===0){g.fillStyle='#38c8ff';g.fillRect(0,y,176,2)}}
        g.fillStyle='#38d0ff';g.fillRect(0,0,4,928);g.fillRect(172,0,4,928);g.fillStyle='#ffffff';g.fillRect(84,0,3,928);g.fillStyle='#0a1a4a';g.fillRect(0,0,176,44);g.fillStyle='#38d0ff';g.fillRect(0,0,176,4);g.fillRect(0,42,176,4);T7(g,'LIAL',88,24,38,'#fff')});
    const T1=tex(0),T2=tex(1),S1=6374+K7,D0=11.5,w=21;const f0=FAC.length;qF(S1,D0,w,13,129,T1);qP(S1,S1+w,D0,13,129,T2);qF(S1+w,D0,w,13,129,T2);for(const f of FAC.splice(f0)){f.far=1;f.el=elv(S1);FARF.push(f)}
    const pod=lsp(360,140,g=>{g.fillStyle='#50525a';g.fillRect(0,0,360,140);g.fillStyle='#464850';for(let i=0;i<360;i+=40)g.fillRect(i,0,2,140)},g=>{g.fillStyle='#38d0ff';g.fillRect(0,0,360,4);g.fillStyle='#ffe2a0';for(let i=6;i<360;i+=30)g.fillRect(i,108,24,30);T7(g,'SÃO CRISTÓVÃO',180,52,30,'#fff')});
    qF(S1-4,9.6,36,0,13.4,pod);qP(S1-4,S1+34,9.6,0,13.4,pod);
    const ant=lsp(40,170,g=>{g.strokeStyle='#d8dae0';g.lineWidth=2;g.beginPath();g.moveTo(12,170);g.lineTo(19,6);g.moveTo(28,170);g.lineTo(21,6);for(let y=160;y>20;y-=14){const k=(y-6)/164*8;g.moveTo(20-k,y);g.lineTo(20+k,y-14)}g.stroke()},g=>{g.fillStyle='#ff2030';g.beginPath();g.arc(20,7,6,0,7);g.fill();g.beginPath();g.arc(20,90,4,0,7);g.fill()});
    qF(S1+4,D0+8,5,129,150,ant);LT(S1+4,D0+10.5,149,'#ff2030',7,0,1.2);
    const beam=(dir)=>lsp(160,200,null,g=>{for(let y=0;y<200;y+=2)for(let x=0;x<160;x+=2){const t=1-y/200,c=80+dir*t*62,w2=4+t*13,q=Math.abs(x-c)/w2;if(q<1&&((x>>1)+(y>>1)&1)===0&&((x*7+y*3)%16)/16<(1-q)*(1-t*.75)){g.fillStyle='#bfe8ff';g.fillRect(x,y,2,2)}}});
    qF(S1+w+2,D0-46,72,30,130,beam(-1));qF(S1+w+2,D0-5,72,30,130,beam(1));
    LT(S1-6,10,3,'#50d0ff',0,16,1.2);LT(S1+12,9,3,'#50d0ff',0,14,1);for(const z of[40,70,100])LT(S1-1,D0+10,z,'#80d8ff',26,0,.35)}
  // ---- portal do Parque Histórico
  {const G=lsp(720,320,g=>{const tile=(x0,x1,y0,y1,ax)=>{g.fillStyle='#b8552c';g.beginPath();g.moveTo(x0,y1);g.lineTo(ax,y0);g.lineTo(x1,y1);g.fill();g.fillStyle='#8e3c1e';g.beginPath();g.moveTo(ax,y0);g.lineTo(x1,y1);g.lineTo((ax+x1)/2,y1);g.fill()};
      const wall=(x,y,w,h,n,m)=>{g.fillStyle='#fbf6ea';g.fillRect(x,y,w,h);g.fillStyle='#7c1f22';for(let i=0;i<=n;i++)g.fillRect(x+i*(w-6)/n,y,6,h);for(let j=0;j<=m;j++)g.fillRect(x,y+j*(h-6)/m,w,6);g.strokeStyle='#7c1f22';g.lineWidth=5;for(let j=0;j<m;j++){const yy=y+j*(h-6)/m,hh=(h-6)/m,ww=(w-6)/n;g.beginPath();g.moveTo(x+3,yy+hh);g.lineTo(x+3+ww,yy);g.moveTo(x+w-3-ww,yy);g.lineTo(x+w-3,yy+hh);g.stroke()}};
      wall(0,214,170,106,4,2);wall(550,214,170,106,4,2);g.fillStyle='#b8552c';g.beginPath();g.moveTo(-10,216);g.lineTo(40,160);g.lineTo(170,160);g.lineTo(170,216);g.fill();g.beginPath();g.moveTo(730,216);g.lineTo(680,160);g.lineTo(550,160);g.lineTo(550,216);g.fill();
      wall(230,96,260,96,6,2);tile(214,506,8,98,360);wall(130,110,112,210,3,4);wall(478,110,112,210,3,4);tile(114,258,0,112,186);tile(462,606,0,112,534)},
     g=>{const win=(x,y)=>{g.fillStyle='#ffd880';g.fillRect(x,y,20,24);g.fillStyle='#7c1f22';g.fillRect(x+9,y,2,24);g.fillRect(x,y+11,20,2)};for(const y of[128,180,234,284])for(const x of[176,524])win(x,y);for(const x of[262,308,392,438])win(x,112);for(const x of[24,74,120,580,630,680])win(x,236);
      g.fillStyle='#2a1408';g.fillRect(242,158,236,34);T7(g,'PARQUE HISTÓRICO MUNICIPAL',360,176,17,'#ffe08a','center',226);g.fillStyle='#ffe9a0';for(let i=0;i<34;i++){g.fillRect(114+i*4.35,108,2.4,2.4);g.fillRect(462+i*4.35,108,2.4,2.4);g.fillRect(214+i*8.8,95,2.8,2.8)}});
   for(let y=194;y<320;y++)for(let x=242;x<478;x++)G.px[y*720+x]=0;
   qF(D.fin+6,-21,42,0,18.6,G);for(const d of[-17,-9,9,17])LT(D.fin+3,d,1,'#ffb860',2,11,1.3);
   const fire=(c,c2)=>lsp(140,140,null,g=>{for(let i=0;i<20;i++){const a=i*Math.PI/10;for(let r=14;r<66;r+=9){g.fillStyle=r>48?c2:c;const k=r>48?5:3;g.fillRect(70+Math.cos(a)*r,70+Math.sin(a)*r+r*r*.003,k,k)}}});
   SPRITES.fw0=fire('#ffd050','#ff5040');SPRITES.fw1=fire('#80e0ff','#ffffff');SPRITES.fw2=fire('#ff80d0','#b060ff');inX(D.fin+40,-30,'fw0',20,20);inX(D.fin+40,-3,'fw1',17,27);inX(D.fin+40,24,'fw2',21,19)}
  for(const Q of[FARF,FAC])for(const f of Q)if(f.zt===160)f.zt=62;
  mall7()}
//N7>
