// Fachadas desenhadas: modelos de prédio, pinturas de casa inteira e fachadas por ficha (fxPaint).
// ---------------------------------------------------------------- prédios desenhados à mão do Circuito do Centro (fotos de Jader, 22/dez/2026)
// Só cenário: nada aqui entra na pista nem na colisão. Cada caixa: {q:[4 cantos], h, col, aw, st, art, ...}; a face 0 é a da rua.
const HSH=(a,b)=>{let h=Math.imul(a|0,73856093)^Math.imul(b|0,19349663);h=Math.imul(h^(h>>>13),1274126177);return(h^(h>>>16))>>>0};
const M_DK=hex('#15191f'),M_TEAL=['#2c6070','#3a7486','#24505f','#4f8c9c','#1f4552'].map(hex),M_NIGHT=['#2b323c','#3a4048','#22272f','#5a5444','#8a7a58'].map(hex),M_PLANT=['#3f8a3a','#2f6f30','#58a04a'].map(hex),M_GREY=hex('#c3c5c6'),M_CAR=['#b8303a','#f0f0f0','#2d5fa8','#1c1c1f','#c0c4c8'].map(hex),M_SKY=hex('#bfe0f2');
function modCol(f,u,h,st){const top=f.zt,v=u-f.u0,len=f.u1-f.u0,L0=f.lit;
  if(f.sl){const cut=top-f.sl*(f.slr?1-v/len:v/len);if(h>cut)return 0;if(cut-h<1.1)return shade(M_DK,L0)}
  else if(top-h<.5)return shade(st===40||st===47?M_DK:WHITE,L0);
  if(st===44){// pilotis com carros estacionados e andares em faixas (prédio em frente ao Beef House)
    if(h<5.2){if(h>4.4)return shade(M_GREY,L0);const m=u%6;if(m<.6)return shade(M_GREY,L0*.9);if(h<.25)return shade(CONC,L0);const c=u%3;if(h<1.5&&c>.35&&c<2.7){if(h>.95&&(c<.8||c>2.3))return shade(M_DK,L0);return shade(h>1&&h<1.4?GLASS:h<.45&&((c>.6&&c<1.1)||(c>1.9&&c<2.4))?BLACK:M_CAR[HSH(u/3,3)%5],L0)}return shade(h>4?WARM2:hex2c,L0)}
    if(f.bx&&(v<1||v>len-1))return shade(f.aw,L0);const fy=(h-5.2)%3.5,fl=(h-5.2)/3.5|0;if(fy<1.45)return shade(fy<.12?CONC2:f.col,L0);if((u%1.7)<.09)return shade(M_DK,L0);
    return shade(((u*.6+h*.5)%13)<2?GLASS4:M_NIGHT[HSH(u/1.7,fl)%3],L0*1.15)}
  if(h<4.2){if(h<.3)return shade(M_DK,L0);if(h>3.5)return shade(f.aw,L0);const m=u%4.8;if(m<.28||(m>2.4&&m<2.47))return shade(M_DK,L0);const w=HSH(u/4.8,7)%3;return shade(w===0?(h>1.2&&h<2.4&&(u%.8)<.5?f.aw:WARM2):w===1?GLASS2:(((u+h)%3)<.8?WHITE:M_SKY),L0)}
  const H=h-4.2;
  if(st===40||st===47){// torre escura de vidro com moldura preta
    if(f.bx&&(v<1.1||v>len-1.1))return shade(M_DK,L0);
    if(st===40&&h<13&&f.bx){if(h>11.8||h<5||v<2.6)return shade(M_DK,L0)}
    const gx=u%1.5,gy=H%1.75;if(gx<.1||gy<.12)return shade(M_DK,L0);const P=st===40?M_TEAL:M_NIGHT,rf=(u*.5+h*.42)%17;
    return shade(rf<2.6?(st===40?GLASS2:hex2c2):rf<3.4?P[3]:P[HSH(u/1.5,H/1.75)%(st===40?5:12)|0]||P[0],L0*(.85+.3*h/top))}
  if(st===41){// torre branca com faixas de vidro azul
    if(f.bx&&v<.9)return shade(f.aw,L0);const fy=H%3.6;if(fy<.85)return shade(fy<.1?CONC2:f.aw,L0);if((u%1.6)<.09||(fy>2.2&&fy<2.28))return shade(f.col,L0*.5);const rf=(u*.5+h*.4)%12;return shade(rf<1.8?GLASS2:rf<2.5?GLASS4:f.col,L0*(.85+.35*h/top))}
  if(st===42){// residencial novo: sacadas de vidro e prumada colorida
    const fy=H%3.1,m=u%7.6,c=f.bx?v-len*.46:m-3.7;if(c>0&&c<1.7)return shade(f.aw,L0);
    if(m<3.6){if(fy<.3)return shade(WHITE,L0);if(m<.12||m>3.48)return shade(f.col,L0*.85);if(fy<1.3)return shade((m%1.15)<.05?WHITE:GLASS2,L0);return shade(HSH(u/7.6,H/3.1)%5===0?WARM2:(m%1.7)<.08?WHITE:DARKG,L0)}
    if(fy>.9&&fy<2.35&&m>4.6&&m<6.9)return shade((m>5.7&&m<5.78)?WHITE:fy>1.8?GLASS2:GLASS,L0);return shade(fy<.08?shade(f.col,.8):f.col,L0)}
  if(st===45){// aletas verticais
    if((u%1.25)<.26)return shade(f.aw,L0);const fy=H%3.5;if(fy<.22)return shade(M_DK,L0);const rf=(u*.45+h*.5)%14;return shade(rf<2?GLASS2:HSH(u/1.25,H/3.5)%9===0?GLASS4:f.col,L0*(.85+.3*h/top))}
  // 46: lajes largas, madeira e jardim nas sacadas
  const fy=H%3.4,m=u%6;if(fy<.55)return shade(f.aw,L0);if(fy<1.15&&HSH(u/1.1,H/3.4)%5<2)return shade(M_PLANT[HSH(u*2,h*3)%3],L0);if(fy<1.3)return shade((u%1.4)<.05?WHITE:GLASS2,L0);if(m<1.5)return shade((u%.4)<.06?WOODD:WOODF,L0);return shade((m%1.5)<.08?WHITE:HSH(u/6,H/3.4)%6===0?WARM2:f.col,L0)}
const hex2c2=hex('#a08c60');
// pinturas de fachada inteira: [largura px, altura px, desenho(g,w,h,quadro)]
const T_=(g,t,x,y,sz,c,al,ft)=>{g.font=(ft||'bold')+' '+sz+'px sans-serif';g.textAlign=al||'center';g.textBaseline='middle';g.fillStyle=c;g.fillText(t,x,y)};
const R_=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const pers=(g,x,y,s,skin,hair,shirt,arm)=>{R_(g,shirt,x-3*s,y,6*s,8*s);R_(g,skin,x-2*s,y-5*s,4*s,5*s);R_(g,hair,x-2.5*s,y-6*s,5*s,2.4*s);R_(g,skin,arm?x+3*s:x-4.6*s,arm?y-3*s:y+1*s,1.7*s,5*s)};
const vit=(g,x,y,w,h,c)=>{R_(g,'#1a1f26',x,y,w,h);R_(g,c||'#9cc9e8',x+2,y+2,w-4,h-4);g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.moveTo(x+w*.2,y+2);g.lineTo(x+w*.4,y+2);g.lineTo(x+w*.2,y+h-2);g.lineTo(x+2,y+h-2);g.fill()};
const PAINT={
 mega:[264,156,(g,w,h)=>{R_(g,'#24386e',0,0,w,h);R_(g,'#1a2a56',0,0,w,5);R_(g,'#2c4687',70,8,w-74,74);
   g.fillStyle='#31509a';g.beginPath();g.arc(34,34,30,Math.PI,0);g.lineTo(64,96);g.lineTo(4,96);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(34,20);g.lineTo(50,38);g.lineTo(50,84);g.lineTo(18,84);g.lineTo(18,38);g.fill();T_(g,'M',34,62,28,'#24386e');R_(g,'#24386e',32,28,4,4);
   T_(g,'MEGA',166,34,46,'#fff');T_(g,'COMPRA',166,67,30,'#8fd0ff');R_(g,'#5a3fc0',70,86,w-74,15);T_(g,'#VEMPROMEGA',168,94,12,'#fff');
   for(let i=0;i<4;i++)vit(g,8+i*64,106,56,48,i%2?'#dff0fa':'#ffe2a0');for(const x of[70,134,198]){R_(g,'#2f7de0',x-4,104,8,52);R_(g,'#fff',x-4,112,8,4);R_(g,'#fff',x-4,128,8,4)}}],
 lebes:[216,138,(g,w,h)=>{R_(g,'#9aa35c',0,0,w,h);R_(g,'#818a49',0,0,w,5);for(const x of[54,108,162])R_(g,'#848d4c',x,5,4,56);R_(g,'#12805a',0,50,w,38);R_(g,'#e8622a',0,86,w,3);T_(g,'Lebis',96,68,42,'#fff','center','italic bold');g.fillStyle='#fff';g.beginPath();g.arc(190,69,11,0,7);g.fill();g.fillStyle='#12805a';g.beginPath();g.moveTo(190,60);g.lineTo(196,72);g.lineTo(184,78);g.fill();
   for(let i=0;i<4;i++)vit(g,4+i*53,93,49,45,i===1?'#ffe9b0':'#a8dcc4');R_(g,'#5ac83a',60,96,40,9)}],
 styllo:[126,150,(g,w,h)=>{R_(g,'#e4e0d6',0,0,w,h);R_(g,'#8a7a5c',0,0,w,5);for(const x of[12,58,104]){R_(g,'#8a7a5c',x,5,3,60);R_(g,'#8a7a5c',x+6,5,3,60)}for(const x of[24,72]){vit(g,x,28,30,32);R_(g,'#f4f4f4',x+6,14,18,11);R_(g,'#9a9a9a',x+9,17,10,5)}
   R_(g,'#15130f',0,68,w,32);T_(g,'Styllo',50,81,24,'#fff');T_(g,'CASA',50,95,10,'#e8c878');T_(g,'eko7',104,83,14,'#6fd06a');vit(g,6,104,72,46,'#3a3430');R_(g,'#e8c878',16,116,22,24);R_(g,'#b85a3a',44,112,24,28);R_(g,'#7a4a30',82,100,44,50);vit(g,88,106,30,44,'#ffd9a0')}],
 ortho:[180,138,(g,w,h)=>{R_(g,'#8696ab',0,0,w,h);R_(g,'#6b7a90',0,0,w,5);for(const x of[60,120])R_(g,'#75859a',x,5,2,54);for(const x of[10,70,130])vit(g,x,20,40,32,'#dcecf6');R_(g,'#1c7ae0',0,58,w,36);R_(g,'#3f9af5',0,58,w,6);g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.arc(20,77,11,0,7);g.stroke();g.beginPath();g.arc(20,75,5,.2,2.9);g.stroke();T_(g,'OrthoDontic',106,77,23,'#fff');
   R_(g,'#f2f2ee',0,94,w,44);for(const x of[6,66,126]){R_(g,'#8a5a32',x-2,97,50,38);vit(g,x,99,46,34,'#2a86c8');pers(g,x+30,117,1.6,'#e8b48a','#4a2e1c','#fff')}}],
 out1:[260,116,(g,w,h)=>{const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'#12306e');q.addColorStop(1,'#1f6fd8');g.fillStyle=q;g.fillRect(0,0,w,h);R_(g,'#1f9a5a',0,h-20,w,20);T_(g,'BEM-VINDO A',88,24,20,'#fff');T_(g,'LAJEADO',90,55,38,'#ffd23f');T_(g,'CAPITAL DO VALE DO TAQUARI',w/2,h-10,13,'#fff');
   // capivara de capacete
   g.fillStyle='#8a5a32';g.beginPath();g.ellipse(212,66,26,22,0,0,7);g.fill();R_(g,'#8a5a32',222,62,30,20);R_(g,'#5a3820',246,64,7,7);R_(g,'#111',222,58,5,5);g.fillStyle='#e8372a';g.beginPath();g.arc(206,50,24,Math.PI,.1);g.fill();R_(g,'#fff',184,44,46,5);g.strokeStyle='#fff';g.lineWidth=3;g.strokeRect(1.5,1.5,w-3,h-3)}],
 kiosk:[140,34,(g,w,h)=>{R_(g,'#f4f4f4',0,0,w,14);R_(g,'#4a5670',0,14,w,20);for(let x=48;x<96;x+=5)R_(g,'#c8ccd4',x,8,3,24);R_(g,'#ffd23f',108,6,14,24);T_(g,'←',115,18,14,'#d42a2a')}],
 unient:[170,60,(g,w,h)=>{R_(g,'#d4d0c8',0,0,w,h);R_(g,'#a8a49a',0,0,w,9);T_(g,'UNIVIDA',62,20,17,'#12805a');vit(g,30,30,58,20,'#6f8f98');for(const x of[44,58,72])R_(g,'#e8e8e8',x,30,1.5,20);for(let i=0;i<5;i++)R_(g,i&1?'#7a4f38':'#9a6a4c',22-i*4,48+i*2.4,74+i*8,2.4);R_(g,'#fff',14,40,2,18);R_(g,'#fff',14,40,12,2);R_(g,'#fff',102,40,2,18);R_(g,'#fff',92,40,12,2);
   R_(g,'#8a867c',118,9,18,51);g.save();g.translate(127,36);g.rotate(-Math.PI/2);T_(g,'Univida',0,0,14,'#fff');g.restore();for(const x of[0,142]){R_(g,'#f0f0ec',x,50,24,10);g.fillStyle='#3f8a3a';for(let i=0;i<5;i++)g.fillRect(x+2+i*4,42+(i%2)*3,4,9)}}],
 radio:[210,156,(g,w,h,fr)=>{R_(g,'#f2f2f0',0,0,w,h);g.fillStyle='#434c55';g.fillRect(0,0,w,16);g.fillStyle='#59636d';for(let x=0;x<w;x+=6)for(let y=0;y<16;y+=5)g.fillRect(x+(y&1)*3,y,4,3);
   R_(g,'#f8f8f8',16,18,178,38);T_(g,'102.9',70,37,36,'#1f3f9a');T_(g,'RÁDIO',152,28,17,'#7a828a');T_(g,'NA HORA',152,46,18,'#1f3f9a');R_(g,'#d42a2a',16,56,178,3);
   // estúdio: gente no microfone, bancada e luz "NO AR"
   R_(g,'#1a1f26',10,62,190,42);R_(g,'#ffe2a8',12,64,186,38);for(let x=14;x<196;x+=12)R_(g,'#d9a860',x,66,8,14);R_(g,fr?'#ff3a2a':'#c01a10',88,64,34,10);T_(g,'NO AR',105,69,9,'#fff');
   const P=[['#f0c8a0','#e8c050','#ff7ab8'],['#c68a5a','#1a1a1a','#1f3f9a'],['#e8b48a','#4a2e1c','#2a8a4a'],['#8a5a3a','#111','#ffd23f']];P.forEach((p,i)=>{const x=34+i*47;pers(g,x,86+((fr+i)&1),1.7,p[0],p[1],p[2],(fr+i)&1);R_(g,'#222',x-6,78,3,8);R_(g,'#222',x+4,78,3,8);R_(g,'#3a3f46',x+12,78,3,18);R_(g,'#111',x+9,74,8,7)});R_(g,'#6a4a2a',12,95,186,7);
   g.fillStyle='#434c55';g.fillRect(0,104,w,9);T_(g,'NA HORA',62,122,18,'#1f3f9a');vit(g,8,132,56,24);vit(g,118,116,40,40);vit(g,162,116,42,40,'#ffe2a8');R_(g,'#1a1f26',72,130,38,26);R_(g,'#9cc9e8',75,133,15,23);R_(g,'#9cc9e8',92,133,15,23);pers(g,180+(fr?2:0),136,1.7,'#e8b48a','#c8a040','#d42a2a',fr)}],
 stop:[150,46,(g,w,h)=>{g.clearRect(0,0,w,h);R_(g,'#ffffff',0,0,w,11);R_(g,'#d8dce0',0,9,w,2);T_(g,'PARADA CENTRO',w/2,5.5,8,'#1f6fd8');for(let x=0;x<=w;x+=29)R_(g,'#f4f4f4',Math.min(x,w-3),11,3,35);R_(g,'#f4f4f4',0,43,w,3);R_(g,'#b0602a',16,32,54,4);R_(g,'#b0602a',84,32,54,4);R_(g,'#b0602a',16,25,54,3);R_(g,'#b0602a',84,25,54,3);for(const x of[20,64,88,132])R_(g,'#444',x,36,2,8);pers(g,42,25,1.3,'#c68a5a','#2a1a10','#d42a2a');pers(g,108,25,1.3,'#f0c8a0','#e8c050','#ff7ab8');g.fillStyle='rgba(200,232,246,.95)';for(let x=6;x<w;x+=29)for(let i=0;i<9;i++)g.fillRect(x+9-i,14+i*2,2,2)}],
 stopside:[30,46,(g,w,h)=>{g.clearRect(0,0,w,h);R_(g,'#fff',0,0,w,11);R_(g,'#f4f4f4',0,11,3,35);R_(g,'#f4f4f4',w-3,11,3,35);R_(g,'#1f6fd8',6,14,18,26);T_(g,'BUS',15,22,8,'#fff');T_(g,'GP',15,33,9,'#ffd23f')}],
 lojasE:[126,52,(g,w,h)=>{R_(g,'#1f2a4a',0,0,42,h);R_(g,'#3a7a4a',42,0,42,h);R_(g,'#141414',84,0,42,h);T_(g,'CAMISARIA',21,11,7,'#fff');T_(g,'O GRANDE PASTEL',63,11,7,'#fff');T_(g,'MARFINO',105,11,7,'#fff');for(const x of[3,45,87])vit(g,x,21,36,31,x===45?'#ffe2a8':'#9cc9e8')}],
 lojasD:[190,52,(g,w,h)=>{R_(g,'#f0f0ee',0,0,w,h);R_(g,'#e8e4dc',4,3,88,15);T_(g,'PERSONALIS',48,11,12,'#3a3a3a');R_(g,'#c8202a',98,3,88,15);T_(g,'ESTRELA MODAS',142,11,13,'#fff');for(const x of[4,51,98,145])vit(g,x,21,43,31,x===51?'#ffe2a8':'#9cc9e8')}],
 unitop:[150,42,(g,w,h)=>{R_(g,'#1f9a4a',0,0,w,h);T_(g,'UNIVIDA',w/2,h/2+2,34,'#fff')}],
 copyg:[150,26,(g,w,h)=>{R_(g,'#1f9a6a',0,0,w,h);T_(g,'COPYVERDE',w/2,h/2+1,21,'#fff')}],
 beef:[190,80,(g,w,h)=>{R_(g,'#e9b0a4',0,0,w,h);R_(g,'#b8303a',0,0,w,6);R_(g,'#8a4a40',0,72,w,8);for(const x of[8,66,130]){R_(g,'#b8303a',x-2,34,50,32);vit(g,x,36,46,28,'#5a4038')}R_(g,'#5a1f1a',30,10,130,20);T_(g,'CASA DO BIFE',95,20,18,'#f4e2c0')}],
 garcez:[200,70,(g,w,h)=>{R_(g,'#4f8f94',0,0,w,h);for(let i=0;i<5;i++)vit(g,6+i*39,6,34,24,'#2d4a5a');R_(g,'#1e2024',0,36,w,14);T_(g,'GARCÊS DE SOUSA',62,43,11,'#fff');T_(g,'ÓTICA',160,43,11,'#ffd23f');for(let i=0;i<5;i++)vit(g,4+i*40,52,34,18,i&1?'#ffe2a8':'#9cc9e8')}]};
// ---------------------------------------------------------------- fachadas reais por ficha (CIR.fx): cada prédio do Street View vira uma caixa com a frente e os lados pintados
// ficha: {s0,s1,sd,h,c,n,j,g,S,a,k,x,...} (ver scripts/circuito6/fx6.py). Tudo em metros; z sobe a partir da calçada.
function fxTxt(g,s,x0,x1,y0,y1,c,it){let z=Math.max(4,(y1-y0)*.8);const F=q=>(it?'italic bold ':'bold ')+q+'px '+(it?'serif':'sans-serif');g.font=F(z);const w=g.measureText(s).width,m=(x1-x0)*.93;if(w>m){z=Math.max(4,z*m/w);if(z<(y1-y0)*.42)z=Math.min((y1-y0)*.62,z*1.25)}
  g.font=F(z);g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(s,(x0+x1)/2,(y0+y1)/2+z*.05,m)}
const fxMix=(c,k)=>{const v=parseInt(c.slice(1),16),f=q=>Math.max(0,Math.min(255,k>0?q+(255-q)*k:q*(1+k)))|0;return'rgb('+f(v>>16)+','+f(v>>8&255)+','+f(v&255)+')'};
function fxPaint(o,L,side){const H=o.h,m=Math.min(H>18?6:H>11?8:12,340/L),W=Math.max(8,L*m|0),HH=Math.max(8,H*m|0);return[W,HH,g=>{
  const R=(c,x,z0,w,z1)=>{g.fillStyle=c;g.fillRect(x*m,(H-z1)*m,w*m,(z1-z0)*m)},T=(s,x0,x1,z0,z1,c,it)=>fxTxt(g,s,x0*m,x1*m,(H-z1)*m,(H-z0)*m,c,it);
  const P=(c,...q)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<q.length;i+=2)g[i?'lineTo':'moveTo'](q[i]*m,(H-q[i+1])*m);g.fill()},O=(c,x,z,r,r2)=>{g.fillStyle=c;g.beginPath();g.ellipse(x*m,(H-z)*m,r*m,(r2||r)*m,0,0,7);g.fill()};
  const vid=(x,z0,w,z1,c,fr)=>{R(fr||'#23272d',x,z0,w,z1);const b=.1;R(c||'#8fbedd',x+b,z0+b,w-2*b,z1-b);P('rgba(255,255,255,.38)',x+w*.15,z1-b,x+w*.45,z1-b,x+w*.25,z0+b,x+b,z0+b,x+b,z0+(z1-z0)*.4)};
  const a=o.a||fxMix(o.c,-.3),dk=fxMix(o.c,-.16),lt=fxMix(o.c,.4),k=o.k;
  // formas com recorte (o resto fica transparente)
  if(k==='p'){if(side){R(o.tc,0,H-1.3,L,H);R('#f6f6f6',0,H-.5,L,H-.3);return}const np=Math.max(2,Math.round(L/9));for(let i=0;i<np;i++){const x=1.2+i*(L-2.9)/(np-1);R('#d8dce0',x,0,.5,H-1.2);R('#9aa0a8',x+.36,0,.14,H-1.2)}
    if(o.x!=='obra'&&!/AUTOM/.test((o.S||[['']])[0][0]))for(let i=0;i<np-1;i++){const x=1.2+(i+.5)*(L-2.9)/(np-1);R('#f4f4f4',x-.7,.2,1.5,1.9);R(o.x==='charrua'?'#d0202a':o.tc,x-.7,1.5,1.5,1.9);R('#22262c',x-.4,1,.9,1.35)}
    else if(o.x!=='obra')for(let i=0;i<L/3.1-1;i++){const c=['#b8303a','#f0f0f0','#2d5fa8','#26282c','#c0c4c8'][i*3%5],x=.6+i*3.1;R(c,x,.35,2.7,.95);R(c,x+.5,.9,1.6,1.4);R('#9cc9e8',x+.65,.95,1.3,1.32);O('#141414',x+.6,.35,.32);O('#141414',x+2.1,.35,.32)}
    R(o.tc,0,H-1.4,L,H);R(o.x==='br'?'#f2c81e':o.x==='charrua'?'#d0202a':'#f4f6f6',0,H-1.4,L,H-1.15);R('rgba(255,255,255,.35)',0,H-.2,L,H)}
  else if(k==='c'||k==='t'){const ev=Math.min(H*.34,2.3),e=H-ev,rf=o.r||'#a8583e';if(side){R(o.c,0,0,L,e);R(dk,0,0,L,.4);for(let i=0;i<L/3.4-.6;i++)vid(1+i*3.4,1.1,1.3,2.4,'#7aa4bc','#f4f0e6');R(rf,0,e-.35,L,e);return}
    if(k==='c')P(rf,0,e-.2,L*.24,H,L*.76,H,L,e-.2);else P(rf,0,e-.15,.7,H,L-.7,H,L,e-.15);g.globalAlpha=.3;for(let z=e;z<H;z+=.34)R('#3a1a10',0,z,L,z+.09);g.globalAlpha=1;
    // apaga o que as telhas pintaram fora do telhado
    g.globalCompositeOperation='destination-in';if(k==='c')P('#000',0,e-.2,L*.24,H,L*.76,H,L,e-.2);else P('#000',0,e-.15,.7,H,L-.7,H,L,e-.15);g.globalCompositeOperation='source-over';
    R(o.c,.45,0,L-.9,e-.15);R(fxMix(o.c,-.3),.45,e-.45,L-.9,e-.15);R(dk,.45,0,L-.9,.35);
    if(k==='c'){const f2=e>4.4;for(let z=0;z<(f2?2:1);z++){const b=z*2.75;for(let i=0;i<Math.max(2,L/3.6|0);i++){const x=1.2+i*(L-3.9)/Math.max(1,(L/3.6|0)-1);if(!z&&i===1)R('#6a4028',x+.15,.1,1.1,2.35);else{vid(x,b+1,1.5,b+2.35,'#86b4cc','#f8f4ea');R(fxMix(rf,-.2),x-.4,b+1,.35,b+2.35);R(fxMix(rf,-.2),x+1.55,b+1,.35,b+2.35)}}if(z)R('#f4f0e8',1,b-.1,L-2,b+.12)}
      if(!f2){P(rf,L*.52,2.6,L*.6,3.5,L*.88,3.5,L*.96,2.6);R('#f0ece2',L*.56,0,.22,2.6);R('#f0ece2',L*.9,0,.22,2.6)}}}
  else if(k==='g'||k==='z'||k==='e'){const e=H*.68;if(side){R(o.c,0,0,L,e);R(dk,0,0,L,.4);for(let x=.7;x<L;x+=1.1)R(dk,x,.4,.08,e);R('#7a8088',0,e-.3,L,e);return}
    if(k==='g'){P(o.c,0,0,0,e,L/2,H,L,e,L,0);P('#6a7078',0,e,L/2,H,L,e,L,e-.35,L/2,H-.4,0,e-.35)}
    else if(k==='z'){const n=L>18?2:1;for(let i=0;i<n;i++){const x=i*L/n,w=L/n;P(o.c,x,0,x,e,x+w/2,H,x+w,e,x+w,0);P(fxMix(o.c,-.25),x,e,x+w/2,H,x+w,e,x+w,e-.3,x+w/2,H-.35,x,e-.3)}}
    else for(let i=0;i<5;i++)R(i?o.c:o.c,i*L*.07,0,L*(1-i*.14),e+i*(H-e)/4)}
  else if(k==='m'){R(o.c,0,0,L,H);R(lt,0,H-.22,L,H);if(!side&&o.x!=='pedra')for(let x=0;x<L;x+=3)R(dk,x,0,.14,H)}
  else{R(o.c,0,0,L,H);R(lt,0,H-.35,L,H);R(dk,0,H-.45,L,H-.35)}
  if(side){// lado: parede lisa com poucas janelas, na mesma altura dos andares da frente
    if(!k&&o.dep!==.6&&o.dep!==.5&&o.dep!==.4&&o.dep!==1){R(fxMix(o.c,-.1),0,0,L,H-.45);const n=o.n||0,fh=n?(H-4.3)/n:0;
      if(o.j==='v')for(let z=.6;z<H-1;z+=1.7)for(let x=.4;x<L-1.2;x+=1.9)vid(x,z,1.8,z+1.6,fxMix('#6aa0c8',((x+z)*3|0)%3*.12),'#2c3a48');
      else for(let i=0;i<n;i++)for(let x=1.4;x<L-1.4;x+=3.6)if(o.j!=='x')vid(x,4.4+i*fh,1.4,4.4+i*fh+Math.min(1.5,fh*.55),'#7aa8c4','#e8ecee');
      if(o.S&&o.S.length&&o.S[0][0]&&!n){const q=o.S[0];R(q[1],.4,q[5],L-.8,q[6]);T(q[0],.6,L-.6,q[5],q[6],q[2])}}
    if(FXX[o.x]&&FXX[o.x].length>9)FXX[o.x](R,T,P,O,L,H,vid,o,g,1);return}
  // andares de cima
  const G=o.n?3.1:0,bs=o.S&&o.S.length?Math.max(...o.S.map(q=>q[5]<4.7?q[6]:0)):0,z0=Math.max(G+.3,bs+.15),n=o.n||0,fh=n?(H-.6-z0)/n:0;
  if(k!=='p'&&k!=='m')for(let i=0;i<n;i++){const b=z0+i*fh,t=b+fh;if(i)R(dk,0,b-.06,L,b+.08);
    if(o.j==='r'){R('#20262e',.5,b+fh*.24,L-1,t-fh*.16);for(let x=.6;x<L-1.3;x+=1.5)vid(x,b+fh*.27,1.4,t-fh*.19,((x*2|0)+i)%5?'#5f8cac':'#a8d0e6','#20262e')}
    else if(o.j==='j'){const c=Math.max(1,Math.round((L-1)/3)),s=(L-.8)/c;for(let q=0;q<c;q++)vid(.4+q*s+s*.22,b+fh*.24,s*.56,t-fh*.2,(q+i*2)%4?'#7fb0cc':'#f0d898','#f6f6f2')}
    else if(o.j==='b'){const c=Math.max(1,Math.round(L/7)),s=L/c;for(let q=0;q<c;q++){const x=q*s;vid(x+s*.06,b+fh*.28,s*.2,t-fh*.2,'#8ab8d0','#f4f4f0');vid(x+s*.74,b+fh*.28,s*.2,t-fh*.2,(q+i)%3?'#8ab8d0':'#f0d898','#f4f4f0');R('#2a3038',x+s*.32,b+.1,s*.36,t-.25);vid(x+s*.36,b+.2,s*.28,t-.45,'#5f88a0','#1c2026');R(a,x+s*.29,b,s*.42,b+fh*.36);R(fxMix(a.length===7?a:'#888888',.35),x+s*.29,b+fh*.33,s*.42,b+fh*.38)}}
    else if(o.j==='v'){R('#1f3448',.25,b,L-.5,t);for(let x=.3,q=0;x<L-.9;x+=1.7,q++)for(let y=0;y<2;y++)R(['#5f9ccc','#7ab8e0','#4a84b4','#a4d4ee','#6aa8d4'][(q*2+y*3+i*4)%5],x,b+y*fh/2+.06,1.6,b+(y+1)*fh/2-.04)}}
  if(!n&&o.j==='v'&&!k)for(let x=.4,q=0;x<L-1;x+=2.1,q++)vid(x,bs?.3:.3,2,Math.min(H-.8,bs>4.7?H-2:H-.8),q%3?'#7fb0d0':'#a8d4ea','#30363e');
  if(!n&&o.j==='r'){R('#20262e',.6,H*.55,L-1.2,H*.82);for(let x=.7;x<L-1.6;x+=1.8)vid(x,H*.56,1.7,H*.81,'#6f9cb8','#e8ecee')}
  if(!n&&o.j==='j'&&!k)for(let x=1;x<L-2.4;x+=3.6)vid(x,1.2,2,2.7,'#7fb0cc','#f6f6f2');
  // térreo
  const gr=o.g||(o.S&&o.S.length?'v':'x');if(k!=='c'&&k!=='p'&&k!=='m'){const t=Math.min(3,H-.6);
    if(gr==='v'&&!(o.j==='v'&&!n)){R('#1c2026',.35,0,L-.7,t);for(let x=.5,q=0;x<L-1.6;x+=2.3,q++){const c=['#f4dca8','#cfe6f2','#ffe9bc','#b8d8ea'][(q*3+(L|0))%4];vid(x,.35,2.15,t-.1,o.gc&&q%2?o.gc:c,'#1c2026');if(q%2===0){R(['#c8584a','#4a7ab0','#e0b040','#6a8a5a'][(q+(L|0))%4],x+.4,.4,.45,1.5);R(['#3a3f46','#b0608a','#5a9a9a','#a87040'][(q*5+(L|0))%4],x+1.1,.4,.5,1.7)}}R(fxMix(o.c,-.35),0,0,L,.35);if(o.S&&o.S.length){R(fxMix(a.length===7?a:'#444444',-.1),0,t-.12,L,t+.14)}}
    else if(gr==='g'){for(let x=.6;x<L-2.6;x+=3.4){R('#8a9098',x,0,2.8,2.6);for(let z=.4;z<2.6;z+=.42)R('#6a7078',x,z,2.8,z+.08)}}
    else if(gr==='d'){for(let x=.8,q=0;x<L-2.8;x+=3.8,q++){R(o.gc||(q%2?'#3a4048':'#9aa2aa'),x,0,3,2.8);for(let z=.35;z<2.8;z+=.35)R('rgba(0,0,0,.18)',x,z,3,z+.07);R(lt,x-.1,2.8,3.2,2.95)}}
    else if(gr==='p'){R('#2a2f36',.3,0,L-.6,2.9);for(let x=.3;x<L-.4;x+=3.4)R(lt,x,0,.5,2.9);for(let x=1.2,q=0;x<L-2;x+=3.4,q++)if(q%2)vid(x,.1,2,2.6,'#ffe2a0');else{R(['#b8303a','#e8e8e8','#2d5fa8'][q%3],x-.1,.3,2.1,1);O('#101010',x+.3,.3,.28);O('#101010',x+1.6,.3,.28)}}
    else R(dk,0,0,L,.5)}
  if(FXX[o.x])FXX[o.x](R,T,P,O,L,H,vid,o,g,0);
  for(const q of o.S||[]){const x=q[3]*L,w=(q[4]-q[3])*L;R(q[1],x,q[5],w,q[6]);if(q[1]!==o.c)R(fxMix(q[1],-.3),x,q[5],w,q[5]+.1);if(q[0])T(q[0],x,x+w,q[5],q[6],q[2],o.it)}
  if(FXX[o.x+'_'])FXX[o.x+'_'](R,T,P,O,L,H,vid,o,g)}]}
// desenho próprio de cada estabelecimento (logos e detalhes); com "_" no fim, por cima dos letreiros. x em m a partir da esquerda de quem olha a fachada
const FXX={
 brincasa:(R,T,P,O,L,H,v)=>{P('#f04a9a',L*.42,5.9,L*.58,6.5,L*.74,5.9,L*.74,5.6,L*.58,6.15,L*.42,5.6);T('brinca',L*.24,L*.53,4.1,5.8,'#2a62c8');T('lar',L*.55,L*.78,4.1,5.8,'#2a62c8');P('#f04a9a',L*.42,3.95,L*.58,3.6,L*.74,3.95,L*.74,4.15,L*.58,3.85,L*.42,4.15);R('#f4b8d0',0,3.05,L,3.3);for(let i=0;i<3;i++)P('#e84a90',2+i*8,3.05,3+i*8,3.05,3.6+i*8,2.4,2.8+i*8,2.2);for(let i=0;i<4;i++){R('#2a4a9a',.8,3.7+i*.6,.4,4.1+i*.6);R('#6a7a9a',1.5,3.8+i*.6,2.6,4+i*.6)}},
 mural:(R,T,P,O,L,H,v)=>{P('#b8564a',-.1,H-.9,0,H,L,H,L,H-.9);O('#2f5fb0',3,5.6,1.7,1.1);O('#d83a4a',5.2,5.4,1.5,1);O('#f4f0ea',4.1,5.7,.8,.7);O('#1f3f7a',2.6,5.2,.7);R('#c8263a',8.5,4.6,1,6.4);v(11,4.8,2.2,6.2);v(15,4.8,2.2,6.2)},
 runmore:(R,T,P,O,L,H)=>{R('#1d2023',0,3.1,L,5.6);for(let x=0;x<L;x+=.55)R('#3c4147',x,3.1,.14,5.5);T('CORRE MAIS',1,9,3.9,5.1,'#ffffff');for(const x of[11.5,20.5]){R('#5a8a34',x,2.9,2.8,5.6);for(let i=0;i<46;i++)O(['#7fb04a','#3f6a28','#a0c868','#5f9a3a'][i%4],x+(i*7%27)/10,2.4+(i*11%31)/10,.24)}R('#4f7f30',11.8,.2,1.2,3)},
 marasca:(R)=>{R('#c89048',9.5,4.7,.5,15.3)},
 schutz:(R,T,P,O,L,H)=>{for(let i=0;i<2;i++){const x=L*(.25+i*.5);R('#5a5e66',x-1.5,5.3,3,7.7);R('#fafafa',x-1.38,5.42,2.76,7.58);T('SCHATZ',x-1.3,x+1.3,6.9,7.5,'#26282c');P('#6a6e76',x-.6,5.6,x+.6,5.6,x+.4,6.6,x-.3,6.7)}},
 pilares:(R,T,P,O,L,H)=>{for(let x=1;x<L;x+=5.4)R('#7a4a2c',x,0,.9,H)},
 hyundai:(R,T,P,O,L,H,v,o,g)=>{R('#f4f4f4',0,0,L,3.4);O('#ffffff',L/2,7.3,1.1,.62);O('#d0202a',L/2,7.3,.9,.46);T('H',L/2-.7,L/2+.7,6.9,7.7,'#fff',1)},
 imec:(R,T,P,O,L,H)=>{R('#b8502a',0,0,1.2,H);R('#b8502a',L-1.2,0,1.2,H);for(let z=.4;z<H;z+=.5)R('rgba(255,220,190,.16)',0,z,L,z+.09);O('#ffffff',L/2,6.6,4.3,1.75);O('#1f2f8a',L/2,6.6,4,1.5);T('imex',L/2-3,L/2+3,5.7,7.6,'#ffffff',1);R('#d0202a',L/2-2.2,5.45,4.4,5.7)},
 faixas:(R,T,P,O,L,H)=>{for(let i=0;i<4;i++)R('#4a5058',4+i*8,4,1.8,H-.6)},
 caixa_:(R,T,P,O,L,H)=>{R('#1f6fc0',0,4.7,L,5.7);P('rgba(255,255,255,.28)',3,H,9,H,5,6,1,6);P('rgba(255,255,255,.2)',15,H,18,H,13,6,10,6);R('#dfe4e8',0,H-.7,L,H)},
 seta_:(R,T,P,O,L,H)=>{P('#f2c81e',.4,3.75,1.2,4.45,2,3.75,1.2,3.15);P('#1c1c1c',.8,3.5,1.2,4.1,1.6,3.5)},
 ativa_:(R,T,P,O,L,H)=>{for(let x=0;x<L;x+=.5)R('rgba(120,150,140,.3)',x,3,.1,H-.4);R('#1f8a5a',1.4,3.5,L-2.6,5.4);T('REATIVA',4.2,L-1.4,3.6,5.3,'#fff');P('#a8d84a',1.8,3.9,2.8,5.1,3.8,3.9);P('#f2d23a',2.4,3.9,2.8,4.4,3.2,3.9)},
 cobogo:(R,T,P,O,L,H)=>{R('#fafafa',0,3.1,L,H);for(let z=3.4;z<H-.4;z+=.5)for(let x=.3;x<L-.3;x+=.5)R('#b8bec6',x+((z*2|0)&1)*.2,z,.22,z+.22);for(const x of[1.4,5.2])R('#4f8a3a',x,5.2,2.2,5.9)},
 antares_:(R,T,P,O,L,H)=>{P('#1f4fa8',1.1,3.4,1.9,4.6,2.7,3.4,2.2,3.4,1.9,3.9,1.6,3.4);R('#f07a2a',L*.62,5.4,4.6,7.4);T('ALUGUE',L*.63,L*.63+4.2,6.2,7.2,'#fff')},
 quero:(R,T,P,O,L,H)=>{R('#f4f4f0',1.5,5.4,L-3,H-.6);for(let i=0;i<4;i++)R('#1f9a4a',3+i*3.7,5.4,.7,H-.6);R('#1f9a4a',0,3.2,L,5.1);R('#f2d01e',0,3,L,3.25);T('BEM-TE-VI',1,L-1,3.4,5,'#fff');R('#f2d01e',0,0,1,3);R('#f2d01e',L-1,0,1,3)},
 pedra:(R,T,P,O,L,H)=>{for(let z=0,i=0;z<H;z+=.42,i++)for(let x=(i&1)*-.4;x<L;x+=.9)R(['#8a7c6e','#6a5e54','#9a8c7c','#5f5349'][(x*7+i*3|0)&3],x,z,.82,z+.35)},
 tijolo:(R,T,P,O,L,H,v,o)=>{for(let z=.5;z<H-.5;z+=.55)R('rgba(255,235,215,.13)',0,z,L,z+.08)},
 apolo:(R,T,P,O,L,H)=>{R('#1f6a3a',0,H-1.1,L,H);for(let x=0;x<L;x+=6.2)R('#1f6a3a',x,0,.55,H);R('#f8faf8',.6,3.1,L-1.2,5.7);for(let i=0;i<26;i++)O(['#8a6ac0','#3a8ac0','#5ab06a'][i%3],1+i*L/27,5.35,.24,.14);T('AUTO PEÇAS',2,L*.45,3.3,5,'#1f8a3a');T('APOLÔNIO',L*.46,L-2,3.1,5.4,'#12a03a')},
 apolo2:(R,T,P,O,L,H)=>{R('#1f6a3a',0,H-1,L,H);R('#1f6a3a',0,4.6,L,5);for(let x=0;x<L-.3;x+=6.1)R('#1f6a3a',x,0,.5,H);R('#f8faf8',L-11,3,10,4.6);T('APOLÔNIO',L-10.6,L-1.4,3,4.6,'#12a03a');for(let x=2;x<L-6;x+=6.1)R('#5f7f92',x,5.7,3.6,7.6)},
 quinta:(R,T,P,O,L,H,v)=>{R('#f08a1e',0,6.4,L,H);for(let x=1;x<L*.55;x+=3)v(x,3.4,2.8,6,'#4a7ab8','#1f3a74');R('#1f3f8a',L*.55,3.2,L*.42,5.9);O('#f4f4f4',L*.6,4.55,.9);O('#1f3f8a',L*.6,4.55,.45);T('SEXTA RODA',L*.64,L*.96,3.6,5.5,'#fff');R('#1f3a74',0,3,L,3.3)},
 resolve_:(R,T,P,O,L,H)=>{R('#f07a2a',2.2,3.5,.7,4.6);R('#2a62c8',3,3.5,.7,4.1)},
 arcos:(R,T,P,O,L,H,v)=>{},
 fbnet:(R,T,P,O,L,H)=>{R('#25282e',2,4.2,L-3,H-.6);T('BF',3,L*.42,5.6,7.4,'#4aa0e8');T('REDE',L*.42,L*.8,5.6,7.4,'#7ad84a');for(let i=0;i<3;i++)R('#4aa0e8',L*.82,5.8+i*.5,1.6-i*.3,6.05+i*.5)},
 clube:(R,T,P,O,L,H,v)=>{R('#26303a',1.4,0,L-2.8,H-2.2);for(let x=1.8;x<L-3;x+=3)v(x,.3,2.8,H-2.5,'#9cc4d8');for(let x=.2;x<L;x+=L/5-.2)R('#ffffff',x,0,.8,H-2);R('#ffffff',0,H-2.2,L,H);T('CLUBE OITO DE SETEMBRO',1.5,L-1.5,H-1.8,H-.5,'#1f4f9a')},
 chapa:(R,T,P,O,L,H)=>{for(let x=0;x<L;x+=.8)R('rgba(40,50,60,.16)',x,3,.2,H-.4)},
 charrua_:(R,T,P,O,L,H)=>{O('#ffffff',L*.32,H-.75,1.15,.62);P('#d0202a',L*.32-.8,H-1,L*.32+.9,H-.35,L*.32+.2,H-1.05,L*.32-.1,H-.75)},
 totchar:(R,T,P,O,L,H)=>{R('#d0202a',0,H-1.6,L,H);T('XARRUA',.05,L-.05,H-2.2,H-1.65,'#d0202a');P('#fff',.4,H-1.1,2,H-.4,1.3,H-1.2);for(let i=0;i<4;i++){R('#1d2230',.3,1.8+i,L-.6,2.6+i);T(['5,79','6,19','4,29','6,05'][i],.3,L-.3,1.8+i,2.6+i,'#ffe04a')}},
 portao:(R)=>{R('#a83a34',5,0,5,4);for(let z=.4;z<4;z+=.4)R('#8a2c28',5,z,5,z+.08)},
 brigada_:(R,T,P,O,L,H)=>{R('#f4f4f4',L*.42,5.6,L*.16,7.8);O('#1f7a5a',L*.5,6.7,1,1);O('#f2d23a',L*.5,6.7,.6);O('#1f4fa8',L*.5,6.7,.35);R('#f4f4f4',0,3.3,L,3.7)},
 brf:(R,T,P,O,L,H)=>{for(let x=0;x<L;x+=4.6)R('#e0702a',x,0,.45,H);for(let z=3.2;z<H;z+=3)R('#e0702a',0,z,L,z+.3);R('#f4f6f8',2.2,.2,8,3.4);R('#f4f6f8',12,.2,8,3.4);R('#2a3038',2.2,0,17.8,.4)},
 brfred:(R,T,P,O,L,H,v,o,g,sd)=>{for(let z=2;z<H-.6;z+=.42)R('rgba(130,136,144,.22)',0,z,L,z+.07);R('#a82a2a',0,0,L,1.3);R('#7a828c',0,4,L,4.4);for(let x=0;x<L;x+=6)R('#8a929c',x,1.3,.5,H-.5)},
 extintor:(R,T,P,O,L)=>{O('#fff',L/2,1.7,.55,1.1);O('#d0202a',L/2,1.6,.4,.9);T('AMBIENTAL',.05,L-.05,3.2,4,'#fff')},
 linda:(R,T,P,O,L,H,v)=>{R('#f4f4f2',0,0,L*.62,3.9);for(let x=1;x<L*.6-2;x+=4.4)v(x,.6,3,3.2,'#31404c');for(let x=L*.66;x<L-2.4;x+=3.2)v(x,4,3,7.4,'#6f9ab4');for(let i=-2;i<3;i++){O(i%2?'#f0906a':'#f8b89a',3.7+i*.75,5.7+(2-Math.abs(i))*.2,.55,1.15)}T('BONITA',L*.34,L*.6,5.6,7.2,'#ffffff');T('import',L*.42,L*.58,4.6,5.5,'#f0a088',1);for(let i=0;i<4;i++)R('#c8ccd4',6.4,5+i*.5,3.4,5.16+i*.5)},
 porta:(R,T,P,O,L,H,v)=>{R('#f4f4f4',L*.42,0,3.4,2.8);v(3,1.2,2.4,2.6);v(L-5.4,1.2,2.4,2.6)},
 // UPA 24h de Lajeado (Street View mar/2026): branca, térrea, beiral verde-claro inteiro, janelas em faixas verdes, porta de vidro recuada no alto da escada, guarda-corpo da rampa
 upa:(R,T,P,O,L,H,v)=>{const f=1.5,G='#9cc06a',G2='#86ab56',w=L/40;R('#f3f5ee',0,f,L,H);R('#dfe4d8',0,f,L,f+.35);
  for(const x of [2.2,6.6,11.4,22.6,26.4,31.2,36])if(1){R(G,x*w-.15,f,1.9*w+.3,H-1.7);R('#f8f9f6',x*w-.05,f+1.05,1.9*w+.1,f+2.75);v(x*w,f+1.1,.95*w,f+2.7,'#33434e','#f8f9f6');v((x+.95)*w,f+1.1,.95*w,f+2.7,'#3f525e','#f8f9f6')}
  // entrada recuada, porta dupla de vidro, luz acesa
  R('#c9d0c4',16*w,f,5.6*w,f+3.1);R('#2c3a42',16.4*w,f,4.8*w,f+2.9);v(16.6*w,f+.05,1.1*w,f+2.75,'#ffe9b0','#f6f8f6');v(17.8*w,f+.05,1.05*w,f+2.75,'#cfe6ee','#f6f8f6');v(18.85*w,f+.05,1.05*w,f+2.75,'#cfe6ee','#f6f8f6');v(20*w,f+.05,1.1*w,f+2.75,'#ffe9b0','#f6f8f6');R('#d0202a',18.55*w,f+1.9,.7,f+2.1);R('#d0202a',18.8*w,f+1.65,.2,f+2.35);
  R('#f6f7f3',15.6*w,f,.4,f+3.1);R('#f6f7f3',21.6*w,f,.4,f+3.1);R('#dde2e4',13.4*w,f+1.9,1.2,f+2.6);
  // beiral verde e a placa branca
  R('#6f8f48',0,H-1.85,L,H-1.65);R(G,0,H-1.65,L,H);R('#b4d284',0,H-.2,L,H);R(G2,0,H-1.65,L,H-1.5);for(let x=2;x<L;x+=3.3)R(G2,x,H-1.5,.07,H-.2);
  R('#c8ccc8',14.6*w-.1,H-2.1,8.4*w+.2,H+.0);R('#ffffff',14.6*w,H-2,8.4*w,H-.08);T('UPA',14.8*w,18.1*w,H-1.55,H-.12,'#1f8a4a');T('24h',18*w,20.4*w,H-1.55,H-.12,'#2f6ac0');P('#f7d51e',17.3*w,H-1.05,17.6*w,H-.85,17.9*w,H-1.05,17.6*w,H-1.25);T('UNIDADE DE PRONTO ATENDIMENTO',14.8*w,20.4*w,H-2,H-1.55,'#3a6a4a');R('#1f8a4a',20.9*w,H-.7,.8,H-.45);R('#2f6ac0',20.9*w,H-1.2,.8,H-.95);R('#1f4fb0',22*w,H-1.25,.2,H-.6);R('#1f4fb0',21.8*w,H-1.02,.6,H-.83);
  // rampa de grama, escada e guarda-corpo
  R('#6f9a48',0,0,L,f);R('#86b058',0,f-.3,L,f);for(let i=0;i<L*1.4;i++)R(i%2?'#5f8a3e':'#7ea650',(i*7.3)%L,(i*.37)%1.2,.4,(i*.37)%1.2+.16);for(let i=0;i<5;i++)R(i%2?'#8a5a44':'#a87058',16.6*w-.2*(4-i),i*.3,4.6*w+.4*(4-i),i*.3+.3);
  for(const [a,b] of [[0,16.2],[21.4,40]]){for(let z=f+.35;z<f+1.1;z+=.3)R('#8a9290',a*w,z,(b-a)*w,z+.08);for(let x=a;x<b;x+=2)R('#6c7472',x*w,f,.12,f+1.08)}R('#8a9290',16.2*w,0,.14,f+1);R('#8a9290',21.3*w,0,.14,f+1)},
 muroupa:(R,T,P,O,L,H,v,o,g,sd)=>{R('#f4f5f2',0,0,L,H);R('#ffffff',0,H-.18,L,H);for(let x=0;x<L;x+=.8)R('#d9dcd6',x,.1,.05,H-.2);R('#dfe2dc',0,H*.5,L,H*.5+.05)},
 placaupa:(R,T,P,O,L,H,v,o,g,sd)=>{g.clearRect(0,0,g.canvas.width,g.canvas.height);if(sd)return;R('#8a9094',.5,0,.18,H);R('#8a9094',L-.7,0,.18,H);R('#ffffff',.1,H-2,L-.2,H-.1);T('UPA',.2,L*.58,H-1.2,H-.15,'#1f8a4a');T('24h',L*.55,L-.2,H-1.2,H-.15,'#2f6ac0');R('#3f9a4a',.1,H-2,L-.2,H-1.35);T('PRONTO ATENDIMENTO',.2,L-.2,H-1.95,H-1.4,'#ffffff')},
 abrigoupa:(R,T,P,O,L,H,v,o,g,sd)=>{g.clearRect(0,0,g.canvas.width,g.canvas.height);if(sd){R('#1f3f8a',0,1.1,L,H-.35);R('#f4f5f6',0,0,L,1.1);return}R('#1f3f8a',.1,1.1,L-.2,H-.3);for(let x=.3;x<L;x+=.45)R('#16306c',x,1.1,.12,H-.3);R('#f4f5f6',.1,.12,L-.2,1.1);R('#c8ccd0',.4,.5,L-.8,.62);R('#c8a43a',L*.35,.6,.8,1);R('#ffffff',0,H-.35,L,H-.1);R('#4a4f56',0,H-.12,L,H);for(const x of [0,L-.16])R('#e8eaec',x,0,.16,H)},
 // estufas de sombrite: cobertura escura em arco sobre postes, mudas nos canteiros
 estufa:(R,T,P,O,L,H,v,o,g,sd)=>{g.clearRect(0,0,g.canvas.width,g.canvas.height);R('rgba(28,40,30,1)',0,0,L,H-1.1);for(let z=0;z<3;z++)for(let x=.3;x<L-.6;x+=1.15)O(['#3f7a34','#5a9a40','#2f6428'][(x*3+z|0)%3],x+.4,.75+z*.42,.62,.3);R('#b08a62',0,0,L,.18);for(let x=.6;x<L;x+=5.2){R('#6a5038',x,.18,3.6,.5);R('#4a5a52',x,.45,3.6,.62)}for(let x=0;x<L;x+=3.2)R('#b9b3a4',x,0,.18,H-.6);R('#2b3338',0,H-1.15,L,H-.25);P('#3a444a',0,H-.3,L*.03,H,L*.97,H,L,H-.3);for(let x=0;x<L;x+=3.2)R('#6f7a80',x,H-1.15,.12,H);R('#8a969c',0,H-1.2,L,H-1.1)},
 // sede: tijolo à vista, telhado comprido e a varanda de madeira na porta
 sede:(R,T,P,O,L,H,v,o)=>{const e=H-2.3;for(let z=.3;z<e-.4;z+=.28)R('#7c4030',.45,z,L-.9,z+.05);for(const x of [.09,.22,.68,.82]){R('#f0e6b8',x*L,1,2.7,2.7);v(x*L+.15,1.12,1.15,2.58,'#4aa0b8','#f0e6b8');v(x*L+1.4,1.12,1.15,2.58,'#5ab0c4','#f0e6b8')}
  const m=L*.48;R('#2a1c14',m-2.6,0,5.2,3);v(m-1.9,.1,1.2,2.5,'#7ac0d0','#e8dcb0');v(m-.62,.1,1.2,2.5,'#8accd8','#e8dcb0');v(m+.68,.1,1.2,2.5,'#7ac0d0','#e8dcb0');P('#3a2418',m-4,2.9,m,5.2,m+4,2.9);P('#5a3a26',m-3.2,2.95,m,4.8,m+3.2,2.95);R('#3a2418',m-2.8,0,.25,3.4);R('#3a2418',m+2.6,0,.25,3.4);P('#e0c890',m-.5,3.9,m+.5,3.9,m+.4,3.1,m,2.9,m-.4,3.1);P('#4a3222',m-8,.3,m-7.6,.3,m-3.6,3.1,m-4,3.1);P('#4a3222',m+8,.3,m+7.6,.3,m+3.6,3.1,m+4,3.1);for(let x=.6;x<L-1;x+=1.1)if(Math.abs(x-m)>3)O(x*7%2>1?'#3f7a34':'#c03a4a',x,.35,.6,.35);O('#b8623e',m-2.4,.4,.35,.4);O('#b8623e',m+2.4,.4,.35,.4);O('#2f6a30',m-2.4,1.2,.4,.7);O('#2f6a30',m+2.4,1.2,.4,.7)},
 // guarda-corpo de toras das pontezinhas
 guarda:(R,T,P,O,L,H,v,o,g)=>{g.clearRect(0,0,g.canvas.width,g.canvas.height);for(let x=0;x<=L;x+=L/5){R('#6a5a48',Math.min(x,L-.24),0,.24,H);R('#8f7e68',Math.min(x,L-.24),0,.09,H)}R('#7c6a54',0,H-.32,L,H-.1);R('#9c8a70',0,H-.16,L,H-.08);R('#6a5a48',0,H*.45,L,H*.45+.16)},
 // parede de mata fechada: copas recortadas, troncos e cipós
 mata:(R,T,P,O,L,H,v,o,g,sd)=>{g.clearRect(0,0,g.canvas.width,g.canvas.height);if(sd)return;let q=(o.s0*13|0)+7;const r=()=>(q=(q*16807)%2147483647)/2147483647;R('#1c3018',0,0,L,H*.66);for(let i=0;i<L*1.6;i++){const x=r()*L;R(['#4a3c2c','#5e4e3a','#352a20'][i%3],x,0,.12+r()*.2,H*(.4+r()*.3))}for(let i=0;i<L*3;i++)O(['#1f3a1a','#28481f','#30562a'][i%3],r()*L,H*(.42+r()*.4),.9+r()*.8,.7+r()*.5);for(let i=0;i<L*4;i++)O(['#2f5a28','#3f7032','#548640'][i%3],r()*L,H*(.55+r()*.33),.5+r()*.6,.4+r()*.4);for(let i=0;i<L*3;i++)O(['#2a5024','#4a7c38','#3a6630'][i%3],r()*L,r()*.8,.5+r()*.5,.4)},
 cresci:(R,T,P,O,L,H)=>{R('#f4f4f0',L*.36,5.3,L*.34,H);T('CRESCI',L*.37,L*.69,6.9,8.2,'#2a2a2a');T('E LARGUEI',L*.37,L*.69,5.7,6.9,'#2a2a2a');R('#d86a2a',L*.72,5.6,.5,7.8);O('#d86a2a',L*.72+.5,7.9,.6,.4);R('#6ac4ec',0,3.1,L,5.2);O('#e8f6fc',2,4.8,1.2,.4);O('#e8f6fc',11,4.7,1.2,.4);R('#d83a2a',1,3.4,5.4,4.6);T('NÃO SERVE MAIS',1.1,6.3,3.9,4.6,'#fff');T('VEM RODAR',7.2,L-.6,3.4,4.8,'#f2c81e')},
 azulgeo:(R,T,P,O,L,H)=>{P('#1f4fb8',0,3.2,L*.45,H,L*.8,H,L*.35,3.2);P('#3a8ae0',L*.35,3.2,L*.8,H,L,H,L,4.2,L*.7,3.2);R('#1f4fb8',0,3,L,3.3)},
 panvel_:(R,T,P,O,L,H)=>{R('#f07a1e',L*.42,0,2.6,3.2);R('#f07a1e',L*.8,0,1.2,3.2);R('#f4f6fa',0,3.3,L,3.6);O('#f07a1e',L*.26,4.7,.7)},
 outimec:(R,T,P,O,L,H,v,o,g,sd)=>{if(!sd)return;R('#1f2f8a',1,8.6,L-2,H-1);R('#e8622a',1,5.2,L-2,8.6);O('#f4f4f4',L/2,12.4,3,1.5);O('#1f2f8a',L/2,12.4,2.7,1.25);T('imex',2.4,L-2.4,11.3,13.4,'#fff',1);T('PERTO DE VOCÊ',1.3,L-1.3,6.2,7.8,'#fff')},
 br_:(R,T,P,O,L,H)=>{R('#f4f6f4',L*.62,H-1.2,3.2,H-.2);T('SUL',L*.62,L*.62+3.2,H-1.2,H-.2,'#1f7a3a');P('#f2c81e',L*.2,H-1.1,L*.24,H-.2,L*.3,H-.2,L*.26,H-1.1)},
 totbr:(R,T,P,O,L,H)=>{R('#f4f6f4',0,H-2,L,H);T('SUL',.1,L-.1,H-1.9,H-.1,'#1f7a3a');R('#f2c81e',0,H-2.3,L,H-2);for(let i=0;i<4;i++){R('#12301c',.2,1+i,L-.4,1.8+i);T(['5,89','6,29','4,35','6,09'][i],.2,L-.2,1+i,1.8+i,'#fff')}},
 verde:(R,T,P,O,L,H)=>{R('#4f7f30',1,3.6,4.4,7.2);for(let i=0;i<50;i++)O(['#7fb04a','#3f6a28','#5f9a3a'][i%3],1.2+(i*7%40)/10,3.8+(i*11%33)/10,.25);R('#1f3f8a',8,3.8,7,7);R('#d83a4a',8,3.8,7,4.6)},
 totsj:(R,T,P,O,L,H,v,o,g)=>{R('#f4f6fa',.15,1.4,L-.3,6.4);g.save();const m=g.canvas.height/H;g.translate(L/2*m,(H-3.9)*m);g.rotate(-Math.PI/2);T_(g,'São Pedro',0,0,1.1*m,'#1f3f9a');g.restore();O('#d0202a',L/2,7.2,.6);R('#fff',L/2-.4,7.05,.8,7.35);R('#fff',L/2-.15,6.8,.3,7.6)},
 sicredi:(R,T,P,O,L,H,v)=>{for(let x=1;x<L-2.4;x+=3.4)v(x,5.3,2.4,7.2,'#7ab0d0');R('#3aa03a',0,3.1,L,4.8);P('#ffffff',1.6,3.35,1.6,4.6,2.8,3.97);T('SeuCredito',3.2,L*.75,3.2,4.7,'#fff');R('#8ad04a',0,3,L,3.15)},
 azulmeio:(R,T,P,O,L,H)=>{R('#2f64a8',0,4.6,L,8);for(let x=0;x<L;x+=1.5)R('#1c3f74',x,4.6,.14,8);R('#4a86cc',3,5,4,7.7)},
 toldo:(R,T,P,O,L,H)=>{for(let x=0,i=0;x<L;x+=.7,i++)R(i&1?'#c8382a':'#f6f0e4',x,2.4,.7,3.3);P('#7a5a4a',0,H-1,.3,H,L-.3,H,L,H-1)},
 persiana:(R,T,P,O,L,H,v)=>{},
 venez:(R,T,P,O,L,H)=>{R('#7a4a30',13,.2,6,2.8);for(let x=13.2;x<19;x+=.5)R('#a87048',x,.3,.24,2.7);R('#2f7a4a',2,5,.8,7);R('#2f7a4a',5,5,.8,7)},
 teal:(R,T,P,O,L,H)=>{R('#3ab0c0',0,3.4,2,H);R('#e8f0f0',2,3.3,L-2,3.5);O('#d83a4a',L*.45,4.5,.45);O('#d83a4a',L*.45+.6,4.5,.45);P('#d83a4a',L*.45-.42,4.4,L*.45+1.02,4.4,L*.45+.3,3.6)},
 autec:(R,T,P,O,L,H,v)=>{R('#1f5fb0',0,0,L,1.1);R('#e8f0ec',0,4.7,L,H);for(let i=0;i<12;i++)R('#7ac0a8',1+i*2.3,5.2,1.7,6);R('#26282c',8,0,4.6,3.4);R('#26282c',15,0,4,3.4);v(1.4,.8,5,3.2);T('ALTEC',1.2,8,3.5,4.7,'#1f4fa8')},
 deck:(R,T,P,O,L,H)=>{R('#eceef0',0,6.4,L,H);for(let i=0;i<4;i++){R('#2f5a34',L-7+i*1.6,.2,1.1,6.4);O('#3f7a40',L-6.45+i*1.6,6.2,.55,1)}R('#c8702a',2,0,2.4,2.9);for(let i=0;i<60;i++)R('rgba(255,255,255,.12)',(i*13%200)/10,(i*7%30)/10,.8,(i*7%30)/10+.2)},
 bola:(R,T,P,O,L,H,v)=>{O('#f4f4f4',L/2,3.7,1.65);O('#1a1b1e',L/2,3.7,1.5);T('IGREJA',L/2-1.35,L/2+1.35,3.2,4.2,'#fff');R('#e8eaec',L/2-3,0,6,.3);v(1.6,1.2,2,2.6);v(L-3.6,1.2,2,2.6)},
 creme:(R,T,P,O,L,H)=>{R('#efe2c4',L*.3,3.2,L*.42,H-1);R('#c87c7c',L*.3,3.1,L*.42,3.4)},
 vivance:(R,T,P,O,L,H)=>{R('#c4c8cc',0,3.1,L,3.35);for(let x=0;x<L;x+=1.4)R('#2a2d32',x,H-1.4,.18,H);R('#2a2d32',0,H-1.5,L,H-1.3);R('#c8663a',L*.42,0,2.2,3)},
 borr:(R)=>{R('#c8202a',0,0,3,1.4);R('#1f4fb0',3,0,12,1.2)},
 container:(R,T,P,O,L,H)=>{for(let x=0;x<L;x+=.6)R('#8a3a28',x,.15,.22,H-.15);R('#f0d8c8',2,1.6,3,2.2)},
 brahma_:(R,T,P,O,L,H)=>{T('GRAMA',.2,L*.17,3.2,4.1,'#fff');T('GRAMA',L*.8,L-.2,3.2,4.1,'#fff');R('#d8352a',2,.3,7,2);T('PROSA',2.1,8.9,.6,1.8,'#fff');R('#e8882a',L-8,.3,6.6,2);T('LANCHES',L-7.9,L-1.6,.6,1.8,'#fff')},
 vagas:(R,T,P,O,L,H)=>{R('#8a5a34',0,0,L,1.6);T('TEMOS VAGAS',.2,L-.2,2.6,4.1,'#fff');T('BRV',2.5,L-2.5,1.7,2.6,'#ffd23f')},
 placaroxa:(R,T,P,O,L,H)=>{R('#5a5e66',0,0,L,2.4);R('#7a5ab0',0,2.6,2.4,H-.3);O('#fff',1.2,3.7,.7)},
 obra:(R,T,P,O,L,H)=>{for(let x=0;x<L;x+=1.2)R('#8a3a18',x,H-1.4,.16,H);R('#e8eaec',4,0,14,3.4);R('#2a2e34',6,.2,3,2.6);R('#2a2e34',12,.2,3,2.6);P('#a87a4a',L-9,0,L-6,2.4,L-2,0)},
 branco:(R)=>{},
 matjb:(R,T,P,O,L,H)=>{R('#2f6a34',0,3.2,L,3.45);T('JARDIM BOTÂNICO',L*.2,L*.8,5.3,7.1,'#7ae04a');T('ELÉTRICA · FERRAGENS · TINTAS · HIDRÁULICA',.6,L-.6,3.6,5,'#6ad83a');R('#f2c81e',5,.4,1,1.6);R('#c8402a',9,.4,1.4,1.3);R('#3a7ac0',22,.4,1.6,1.8)},
 tapume:(R,T,P,O,L)=>{for(let x=1;x<L-1.4;x+=1.3)R(x*3%2<1?'#c8a070':'#b88c5c',x,.2,1.2,3)},
 viasul:(R,T,P,O,L,H,v,o,g,sd)=>{R('#f4f6f4',0,.5,L,H);R('#1f6a4a',0,.6,L,1.6);R('#26303a',.3,1.7,L-.6,2.8);if(sd)return;for(let x=1.6;x<L;x+=1.7)R('#f4f6f4',x,1.7,.1,2.8);T('VIASSUL',2.4,7.4,.6,1.6,'#ffffff',1);P('#f07a1e',7.8,.6,8.6,1.6,9.4,1.6,8.6,.6);P('#f2c81e',8.8,.6,9.6,1.6,10.2,1.6,9.4,.6);R('#3a3f46',0,.3,L,.55);O('#141414',2,.45,.45);O('#141414',9,.45,.45)},
 maquina:(R,T,P,O,L,H,v,o,g,sd)=>{g.clearRect(0,0,g.canvas.width,g.canvas.height);if(sd)return;R('#26282c',.3,0,3.6,.8);R('#f2b81e',.4,.8,3.4,1.8);R('#f2b81e',1.4,1.8,1.6,3);R('#4a6a80',1.6,1.9,1.2,2.8);P('#e0a010',3,1.6,4.4,3.1,4.8,2.9,3.6,1.3);P('#e0a010',4.4,3.1,5.4,1,5,.9,4.3,2.7);P('#3a3f46',4.7,1.1,5.8,1.1,5.5,.3,4.8,.4)},
 // prefeitura (Rua Cel. Júlio May): bloco branco com o brasão, torre de aço corten com o jardim vertical, corpo de vidro
 pref1:(R,T,P,O,L,H,v,o,g,sd)=>{const B='#ffffff';R('#c4c9cc',0,0,L,1.5);R('#dfe3e5',0,1.4,L,1.55);
  if(sd){R(B,0,1.5,L,H);R('#c8652e',1,1.7,L-1,H-1.2);for(let x=1;x<L;x+=1.5)R('#a44c20',x,1.7,.1,H-1.2);for(let z=2.6;z<H-1.2;z+=1.3)R('#e08a50',1,z,L-1,z+.08);P('#3f7fb8',2,H-1.6,L,H-1.6,L,H-3.6,5,H-3.6);P('#8fd0f4',3,H-1.8,L-3,H-1.8,L-5,H-3.4,5.4,H-3.4);return}
  R(B,0,4.4,L,H);for(let x=0;x<L;x+=1.7)R('#d3d9dd',x,4.4,.08,H);for(let z=5.6;z<H;z+=1.2)R('#d3d9dd',0,z,L,z+.08);
  R('#c8652e',1.5,1.55,L-3,3.7);for(let x=1.5;x<L-1.5;x+=1.6)R('#a44c20',x,1.55,.1,3.7);R('#e89458',1.5,3.2,L-3,3.35);R('#ffe6a8',1.5,3.6,L-3,3.72);R('#262b31',0,3.75,L,4.5);R('#4a525b',0,4.38,L,4.5);
  const x=L*.36;O('#23282e',x,6.7,.95,1.05);O('#fff',x,6.75,.68,.78);O('#23282e',x,6.55,.42,.5);R('#23282e',x-.8,7.5,.35,8.1);R('#23282e',x-.18,7.5,.36,8.3);R('#23282e',x+.45,7.5,.35,8.1);R('#23282e',x-1.2,5.35,2.4,5.6);
  T('PREFEITURA DE',L*.46,L*.8,7,7.7,'#3a4148');T('LAJEADO',L*.45,L*.93,5.5,7.1,'#1c2126');for(let i=0;i<3;i++)R('#3a4046',2+i*5.5,.4,3,1.1)},
 pref2:(R,T,P,O,L,H,v)=>{R('#f4f6f7',0,0,L,H);v(.2,4.6,L-.4,H-.5,'#7cc0ea','#39434d');for(let x=1.6;x<L-.5;x+=1.6)R('#39434d',x,4.6,.12,H-.5);R('#262b31',0,3.75,L,4.5);R('#fff0c4',.2,1.5,L-.4,3.75);for(let x=.2;x<L;x+=1.5)R('#59636c',x,1.5,.12,3.75);for(let i=0;i<6;i++)R(i&1?'#d8dcde':'#c2c8cc',0,i*.25,L,(i+1)*.25);R('#8a9298',.3,.9,.1,2.3);R('#8a9298',L-.4,.9,.1,2.3)},
 pref3:(R,T,P,O,L,H,v,o,g,sd)=>{R('#bd5f2e',0,0,L,H);for(let z=0,i=0;z<H;z+=1.35,i++)for(let x=0;x<L;x+=1.5)R(['#c8642c','#d87a40','#b85824','#dc8248'][(x*2+i*3|0)&3],x+.05,z+.05,1.42,z+1.3);if(sd)return;
  R('#3f8f34',L*.36,.6,L*.3,H-.2);for(let i=0;i<150;i++)O(['#74c04c','#2f7a2c','#98dc68','#55a83c'][i%4],L*.38+(i*17%(L*2.6|0))/10,.9+(i*37%((H-1.4)*10|0))/10,.2);R('#ffe6a8',L*.34,.3,L*.34,.6)},
 enx7:(R,T,P,O,L,H,v,o,g,sd)=>{const e=Math.max(2.9,H*.56),t='#7c1f22',n=Math.max(2,Math.round(L/3));R(t,.4,0,L-.8,.4);R(t,.4,e-.3,L-.8,e);for(let i=0;i<=n;i++){const x=.45+i*(L-1.15)/n;R(t,x,0,.26,e)}const w=(L-1.15)/n;for(let i=0;i<n;i++){const x=.7+i*w;if(!sd&&i===(n>>1)){R('#5a3018',x+.2,0,w-.6,2.2)}else{R('#6aa0e8',x+w*.22,1,w*.42,2.1);R(t,x+w*.42,1,.08,2.1)}}},
 pref4:(R,T,P,O,L,H,v,o,g,sd)=>{R('#c4c9cc',0,0,L,1.6);R('#ffffff',0,1.6,L,H);for(let z=2.3,i=0;z<H-1.1;z+=1.6,i++)for(let x=.9,q=0;x<L-1.8;x+=2,q++)R(['#6fbcec','#93d4f8','#58a6dc','#b4e6fc'][(q*3+i*2)&3],x,z,1.9,Math.min(H-.8,z+1.5));P('rgba(255,255,255,.42)',L*.2,H-.8,L*.42,H-.8,L*.22,2.3,L*.02+.9,2.3);
  if(sd)return;R('#bd5f2e',L*.52,1.6,L*.48,5.4);for(let x=L*.52;x<L;x+=1.5)R('#a44c20',x,1.6,.1,5.4);for(let z=2.8;z<5.4;z+=1.3)R('#e08a50',L*.52,z,L*.48,z+.08);R('#dfe3e5',0,1.5,L,1.65);R('#ffe6a8',.6,1.7,L*.5,1.85)},
 bandeiras:(R,T,P,O,L,H,v,o,g,sd)=>{g.clearRect(0,0,g.canvas.width,g.canvas.height);if(sd)return;for(let i=0;i<3;i++){const x=.6+i*L/3.1;R('#e8ecee',x,0,.14,H);const y=H-1.9;if(i===0){R('#1f9a4a',x+.14,y,2.2,H-.2);P('#f7d51e',x+.4,H-1.05,x+1.24,H-.4,x+2.1,H-1.05,x+1.24,H-1.7);O('#1f3f9a',x+1.24,H-1.05,.36)}else if(i===1){P('#1f9a4a',x+.14,y+.6,x+.14,H-.2,x+1.7,H-.2);P('#d83a2a',x+.14,y+.6,x+1.7,H-.2,x+2.34,H-.2,x+2.34,y+1.1,x+.7,y);P('#f7d51e',x+.14,y,x+.7,y,x+2.34,y+1.1,x+2.34,y)}else{R('#ffffff',x+.14,y,2.2,H-.2);R('#1f5fc0',x+.14,y+.6,2.2,y+1.15);O('#d83a2a',x+1.24,H-1.05,.34)}}}
};
function fxBoxes(B){CIR.fx.forEach((o,i)=>{const L=o.s1-o.s0,dep=o.dep||10,tr=o.k==='p'||o.k==='c'||o.k==='t'||o.k==='g'||o.k==='z'||o.k==='e'||o.k==='q'||o.x==='bandeiras';
  PAINT['fx'+i]=fxPaint(o,L,0);PAINT['fs'+i]=fxPaint(o,dep,1);
  ruaBox(B,o.s0,o.s1,o.sd*o.d,dep,{h:o.h,col:o.c,aw:'#7a8088',st:1,art:'fx'+i,side:'fs'+i,far:o.d>31?1:0,tr:tr?1:0,ev:o.k==='p'?0:o.k==='c'||o.k==='t'?Math.min(o.h*.34,2.3):o.k==='g'||o.k==='z'||o.k==='e'?o.h*.32:0,ca:o.k==='p'?1.4:o.x==='bandeiras'||o.k==='q'?.01:0})})}
const PNTC={};function paintSpr(n,fr){const k=n+(fr|0);if(PNTC[k])return PNTC[k];const [w,h,d]=PAINT[n],c=cnv(w,h),g=c.getContext('2d');d(g,w,h,fr|0);return PNTC[k]=thresh(toSpr(c))}
// lista de caixas do centro. rua(s0,s1,d,prof): d com sinal (+ direita, - esquerda); eixo: prolonga a rua além da curva
function ruaBox(B,s0,s1,d,dep,o){const a=ptAt(s0,d),b=ptAt(s1,d),sg=Math.sign(d),c=ptAt((s0+s1)/2,d),e=ptAt((s0+s1)/2,d+sg);const nx=e[0]-c[0],ny=e[1]-c[1];B.push({q:[a[0],a[1],b[0],b[1],b[0]+nx*dep,b[1]+ny*dep,a[0]+nx*dep,a[1]+ny*dep],s0,s1,sd:sg,...o})}
