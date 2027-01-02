// Benjamin Constant entre a rua do hospital e a Alberto Torres, só no 3D (circuito 1): cada fachada segue a foto de rua.
// Referência visual: imagens 360 do Mapillary, autor santamariense, 21/02/2024, CC BY-SA 4.0. As fotos não entram no jogo: tudo aqui é desenho.
// Medidas em metros. Nas pinturas, x cresce para a direita de quem olha o prédio da rua e z sobe a partir da calçada.
const Q3={on:()=>!!(CIR&&CIR.centro),px:__Q3PX,s0:430,s1:530,fora:['CENTRO OFFICE','HFARMÁCIA','MULTICRED','TUDO EM SEMENTES','DALCÉLIS','TECA ART']};
function q3Zonas(){if(!Q3.on())return;SV=SV.filter(z=>!(z[0]>=Q3.s0&&z[1]<=Q3.s1));SIGNS=SIGNS.filter(t=>FICAM3.includes(t[0]))}
// relevo das fachadas: cada pintura anota o que é fundo (vidro, porta) e o que é saliente (faixa, pilar, peitoril, ar-condicionado)
let Q3R=null;const Q3D={},q3F=(x,z,a,b,d)=>{if(Q3R)Q3R.r.push([x,z,a,b,d])};
function q3Pinta(n,W,H,fn,furo,fina){const p=Math.min(Q3.px,1500/Math.max(W,H));PAINT[n]=[Math.max(4,Math.round(W*p)),Math.max(4,Math.round(H*p)),(g,w,h)=>{
  // placa sem fundo próprio: pinta antes o pedaço da parede que fica atrás dela
  if(!furo&&!fina)Q3D[n]={W,H,r:[]};Q3R=null;
  if(fn.par){const{x,z,W:fW,H:fH,fn:pf}=fn.par,kx=w/W,ky=h/H;g.save();g.translate(-x*kx,z*ky);pf(q3Ctx(g,h,kx,ky,fW,fH));g.restore();g.nu3=1}
  if(!furo&&!fina){Q3R=Q3D[n];if(H>2.2&&W>2)q3F(0,H-.26,W,.26,.24)}
  fn(q3Ctx(g,h,w/W,h/H,W,H));Q3R=null;
  if(!furo){g.globalCompositeOperation='screen';g.fillStyle='#202020';g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over'}}]}
function q3Ctx(g,h,kx,ky,W,H){
  const faixa=(c,x,z,a,b)=>{if(!Q3R||typeof c!=='string'||c[0]!=='#')return;(Q3R.u||(Q3R.u=[])).push([x,z,a,b]);if(a>W*.55&&b>=.14&&b<=1.35&&z>.3)q3F(x,z,a,b,z>2.3&&z<4.7&&b<1.1&&z+b<H-.8?.42:b<.32?.17:.13);else if(b>H*.6&&b<H*.995&&a>=.26&&a<=1.3)q3F(x,z,a,b,.18)};
  const R=(c,x,z,a,b)=>{faixa(c,x,z,a,b);g.fillStyle=c;g.fillRect(x*kx,h-(z+b)*ky,a*kx,b*ky)};
  const T=(t,x,z,sz,c,al,ft)=>{g.font=(ft||'bold')+' '+sz*ky+'px sans-serif';g.textAlign=al||'center';g.textBaseline='middle';g.fillStyle=c;g.fillText(t,x*kx,h-z*ky)};
  const P=(c,...q)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<q.length;i+=2)g.lineTo(q[i]*kx,h-q[i+1]*ky);g.fill()};
  const O=(c,x,z,a,b)=>{g.fillStyle=c;g.beginPath();g.ellipse(x*kx,h-z*ky,a*kx,(b||a)*ky,0,0,7);g.fill()};
  const D=(ca,cb,x,z,a,b)=>{faixa(ca,x,z,a,b);const q=g.createLinearGradient(0,h-(z+b)*ky,0,h-z*ky);q.addColorStop(0,ca);q.addColorStop(1,cb);g.fillStyle=q;g.fillRect(x*kx,h-(z+b)*ky,a*kx,b*ky)};
  // vidro com reflexo do céu e caixilho
  const V=(x,z,a,b,o={})=>{if(a*b>.3){q3F(x,z,a,b,z<.9&&b>1.8?-.4:-.28);if(z>.9&&a<4)q3F(x-.09,z-.13,a+.18,.12,.16)}R(o.m||'#e6e8e8',x-.06,z-.06,a+.12,b+.12);D(o.a||'#7fa6c4',o.b||'#26384a',x,z,a,b);P('rgba(255,255,255,.22)',x+a*.1,z+b,x+a*.38,z+b,x+a*.12,z,x,z,x,z+b*.7);const n=o.n||2;for(let i=1;i<n;i++)R(o.m||'#e6e8e8',x+a*i/n-.035,z,.07,b);R('rgba(0,0,0,.28)',x,z+b-.1,a,.1)};
  // persiana de enrolar branca, meio aberta
  const J=(x,z,a,b,ab)=>{V(x,z,a,b,{n:2});const c=b*(1-ab);R('#eceae4',x,z+b-c,a,c);for(let q=z+b-c+.12;q<z+b;q+=.14)R('rgba(60,60,60,.2)',x,q,a,.035)};
  // manchas de chuva e sujeira do reboco
  const S=(x,z,a,b,q)=>{for(let i=0;i<q;i++){const u=(i*37%101)/101,v=(i*53%89)/89,l=.5+v*b*.35;D('rgba(40,42,44,.17)','rgba(40,42,44,0)',x+u*a,z+b-l,.05+v*.16,l)}};
  return{g,R,T,P,O,D,V,J,S,W,H,h,kx,ky}}
// caixa com frente em d0 (começo) e d1 (fim); d positivo é a direita
function q3Caixa(B,s0,s1,d0,d1,dep,o){const sg=Math.sign(d0),a=ptAt(s0,d0),b=ptAt(s1,d1),c=ptAt((s0+s1)/2,0),L=Math.hypot(b[0]-a[0],b[1]-a[1]);let nx=(b[1]-a[1])/L,ny=-(b[0]-a[0])/L;if((a[0]+nx-c[0])**2+(a[1]+ny-c[1])**2<(a[0]-nx-c[0])**2+(a[1]-ny-c[1])**2){nx=-nx;ny=-ny}
  B.push({q:[a[0],a[1],b[0],b[1],b[0]+nx*dep,b[1]+ny*dep,a[0]+nx*dep,a[1]+ny*dep],s0,s1,sd:sg,aw:'#7a8088',st:0,wall:1,q3:1,L,dep,...o});return L}
function q3Predios(B){if(!Q3.on())return;centroTira(B);
  const C=(nome,s0,s1,d0,d1,dep,o,frente,lado,placas)=>{const L=q3Caixa(B,s0,s1,d0,d1,dep,o),b=B[B.length-1],h=o.h-(o.zb||0);
    if(frente){q3Pinta('q3'+nome,L,h,frente,o.tr||o.vaz,dep<1);b.art='q3'+nome}if(lado){q3Pinta('q3'+nome+'L',dep,h,lado,o.vaz,L<1.2);b.side='q3'+nome+'L'}if(o.tras){q3Pinta('q3'+nome+'T',L,h,o.tras);b.tras='q3'+nome+'T'}
    b.pl=(placas||[]).map(([x,z,a,c,fn],i)=>{const k='q3'+nome+'p'+i;if(frente&&(fn.nu||/Z3\.limpa/.test(fn+'')))fn.par={x,z:z-(o.zb||0),W:L,H:h,fn:frente};q3Pinta(k,a,c,fn);return[k,d0>0?L-x-a:x,d0>0?L-x:x+a,z,z+c]})};
  // ===== lado direito (oeste), do hospital para a Alberto Torres =====
  // 1) esquina: prédio claro de quatro andares, sacadas de vidro verde e painéis metálicos
  const chapa=(R,x,z,a,b)=>{R('#c3c6ca',x,z,a,b);for(let i=0;i<a;i+=.22){R('#e2e4e7',x+i,z,.1,b);R('#8f949a',x+i+.16,z,.04,b)}};
  C('sac',428.3,440.4,5.95,5.95,20,{h:13.2,col:'#d3d3d2'},({R,D,V,S,P,W,H})=>{R('#d3d3d2',0,0,W,H);D('#6a6f74','#565b60',0,0,W,3.7);for(let x=.5;x<W-1.6;x+=2.35){R('#3a3f44',x,.1,2.15,3.1);D('#7d8a92','#3f484e',x+.08,.15,2,2.9)}R('#6d7276',0,3.35,W,.5);R('#e0e0de',0,3.85,W,.3);
    for(const z of[4.15,7.15,10.05]){const topo=z>10;R('#7d7f80',0,z,W,topo?2.1:2.75);const t=W/2;for(let i=0;i<2;i++){const x=i*t;D('#8e9091','#b9bab9',x+1.9,z,t-2.2,topo?2.1:2.7);for(const u of[x+2.4,x+4]){R('#f1efe6',u,z,1.05,2.05);for(let q=z+.1;q<z+2;q+=.13)R('#c9c4b2',u+.06,q,.93,.04);R('#8a8574',u+.5,z,.05,2.05)}
        D('rgba(150,222,208,.92)','rgba(58,138,128,.95)',x+1.75,z-.05,t-1.95,1.05);R('#eef2f2',x+1.75,z+1,t-1.95,.06);P('rgba(255,255,255,.3)',x+2.2,z+1,x+3,z+1,x+2.5,z,x+1.9,z);chapa(R,x+.05,z-.1,1.7,topo?2.2:2.95);q3F(x+1.9,z+1.06,t-2.2,topo?1:1.6,-.55);q3F(x+1.75,z-.05,t-1.95,1.11,.6)}R('#e6e6e4',0,z-.3,W,.3);R('#9b9d9e',0,z-.33,W,.05)}
    R('#e6e6e4',0,12.1,W,.35);D('rgba(160,232,224,.95)','rgba(80,170,164,.95)',0,12.42,W,.78);for(let x=0;x<W;x+=1.5)R('#dff2f0',x,12.42,.05,.78);S(0,4,W,8,14)},
   ({R,S,T,O,D,W,H})=>{R('#d8d8d6',0,0,W,12.45);R('#4a4e52',0,0,W,.5);D('rgba(160,232,224,.95)','rgba(80,170,164,.95)',0,12.42,W,.78);S(0,0,W,12.4,26);for(const z of[6,9])for(const x of[9.5,14.5]){R('#f2f2f0',x-.08,z-.08,1.36,1.16);D('#6f8494','#2c3a46',x,z,1.2,1)}},
   []);
  // 2) Agafarma: prédio antigo com nervuras verticais e persianas brancas
  const nerv=({R,D,J,S,W,H},z0)=>{D('#a9acb0','#97999d',0,z0,W,H-z0);for(let z=z0+.35;z<H-1.6;z+=2.75){R('rgba(50,52,56,.35)',0,z+2.42,W,.08);for(const x of[1.0,4.6]){J(x+.1,z+.75,1.9,1.45,(Math.round(z*7+x*3)%5)/6);R('#7e8186',x-.05,z,2.2,.66);R('#c4c6c9',x-.1,z+.66,2.3,.09)}
      R('#2c3036',3.42,z+1.2,.62,.8);for(let q=0;q<4;q++)R('#6a6f75',3.42,z+1.28+q*.18,.62,.05);R('#1e2124',W-2.9,z-.25,2.6,2.6);D('#3a3e42','#5a5e62',W-2.8,z-.2,2.4,2.4);R('#d8d4c8',W-2.35,z-.2,.95,2);R('#1c1f22',W-2.9,z+.72,2.6,.07);for(let q=W-2.85;q<W-.35;q+=.17)R('#23262a',q,z-.2,.04,.92)}
      for(const x of[.35,3.15,4.22,6.9,W-3.25,W-.32]){R('#c9cbce',x,z0,.24,H-z0);R('#75787d',x+.24,z0,.07,H-z0)}R('#bfc1c4',0,H-.5,W,.5);S(0,z0,W,H-z0,24)};
  C('aga',440.5,452.4,6,6,23,{h:17.4,col:'#a4a7ab'},c=>{const{R,D,V,W}=c;nerv(c,4.9);R('#3b3f43',0,0,W,4.9);D('#15181a','#2c3033',W-3,0,2.7,3.6);R('#b8babc',.0,0,.3,4.9);R('#f1efe8',.3,0,W-3.4,3.2);V(.5,.35,3.6,2.6,{m:'#f4f4f2',n:3,a:'#9fc0cc',b:'#3a4c50'});for(let i=0;i<7;i++)R(['#35a0a8','#4fb39a','#e8e4d8'][i%3],.7+i*.47,.45,.38,.75+(i%3)*.2);R('#ffcf1f',4.25,0,.7,3.2);R('#ffcf1f',8.0,0,.45,3.2);V(5.05,.12,2.9,2.8,{m:'#22282c',n:4,a:'#7e969c',b:'#26302f'});R('#ffcf1f',5.05,1.25,2.9,.12)},
   ({R,S,D,W,H})=>{D('#a6a9ad','#8f9296',0,0,W,H);S(0,0,W,H,34);for(let z=4.6;z<H-2;z+=2.75)for(const x of[5,10.5,16,20]){R('#d9d9d6',x-.07,z-.07,1.24,1.14);D('#5e7280','#27323b',x,z,1.1,1)}R('#8a8d91',0,H-.45,W,.45)});
  C('agam',443.4,452.5,5.05,5.05,1,{h:4.95,zb:3.15,col:'#ffcf1f'},({R,W,H})=>{R('#ffcf1f',0,0,W,H);R('#e0ae0a',0,0,W,.08)},({R,W,H})=>R('#ffcf1f',0,0,W,H),
   [[1.9,.0+3.55,4.5,1.05,({R,T,O,W})=>{R('#ffcf1f',0,0,W,2);T('HFarmácia',1.92,.5,.8,'#1c2f9c');O('#1c2f9c',4.1,.5,.31);O('#ffcf1f',4.1,.5,.24);O('#1c2f9c',4.03,.55,.11);O('#1c2f9c',4.18,.55,.11);}],[7.1,3.5,1.55,.85,({R,T,W})=>{R('#ffcf1f',0,0,W,2);T('Espaço',.72,.6,.32,'#2a4a8a');T('Clínico',.72,.25,.32,'#2a4a8a')}]]);
  // 3) Central Office: torre de vidro azul em moldura verde-água, recuada, com rampa e totem do estacionamento
  const verde='#a9cdc8';
  C('cof',454.6,475.6,17.1,17.1,20,{h:30.5,col:'#a9cdc8',s0:453,s1:478},({g,R,D,P,S,V,W,H})=>{D('#b4d6d1','#8fb8b3',0,0,W,H);const x0=5,x1=W-4.6,a=x1-x0;D('#8fc0ea','#1f3e63',x0,4.6,a,H-6.4);P('rgba(255,255,255,.5)',x0+a*.05,26,x0+a*.45,28,x0+a*.7,25.5,x0+a*.5,22.5,x0+a*.15,23);P('rgba(255,255,255,.35)',x0+a*.5,17,x0+a*.95,19,x0+a*.9,14,x0+a*.6,13.5);P('rgba(12,22,36,.45)',x0,4.6,x1,4.6,x1,9,x0+a*.7,11.5,x0+a*.45,9.5,x0+a*.2,12,x0,10);
     for(let x=x0;x<=x1+.01;x+=a/8)R('rgba(18,34,52,.75)',x-.03,4.6,.06,H-6.4);for(let z=4.6;z<H-1.8;z+=1.25)R('rgba(18,34,52,.7)',x0,z,a,.055);for(const [u,z]of[[2,12],[5,15.8],[3,20.8],[6,24.6]])R('#16222e',x0+a*u/8,z,a/8,1.2);
     for(let z=6.2;z<H-3;z+=2.85)for(const x of[.9,2.8,W-3.7,W-1.8]){R('#dfeeec',x-.06,z-.06,1.12,1.32);D('#5f8fc0','#23405f',x,z,1,1.2)}S(0,4,W,H-5,14);R('#1b2529',x0-3,0,a+6,4.4);D('#2c3a40','#4d5c60',x0-2.8,.1,a+5.6,4);for(const x of[x0-1,x0+a*.35,x0+a*.7,x1+1])R(verde,x,0,.55,4.6)},
   ({R,D,S,W,H})=>{D('#b4d6d1','#96beb9',0,0,W,H);for(let z=5;z<H-2.2;z+=2.85)for(const x of[1.6,5.8,10,14.2]){R('#dcebe9',x-.07,z-.07,3.14,1.24);D('#6f9cc8','#26425f',x,z,3,1.1);R('#dcebe9',x+1.46,z,.08,1.1)}S(0,0,W,H,20)});
  C('cofm',455.5,475.4,14.2,14.2,3,{h:5.2,zb:3.7,col:verde},({R,W,H})=>{R(verde,0,0,W,H);R('#86b0ab',0,0,W,.1);R('#d2e6e3',0,H-.1,W,.1)},({R,W,H})=>R('#9cc4bf',0,0,W,H),[[5.2,4.05,9.4,.95,({R,T,W})=>{R(verde,0,0,W,2);T('CENTRO OFFICE',4.7,.48,.92,'#5d7f7e');T('CENTRO OFFICE',4.66,.52,.92,'#f4faf9')}]]);
  C('cofw',453,454.4,8.2,8.2,16,{h:10.5,col:'#8db5af'},({R,D,W,H})=>D('#9cc4bf','#7fa7a2',0,0,W,H),({R,D,S,W,H})=>{D('#9cc4bf','#86aea9',0,0,W,H);S(0,0,W,H,18)});
  const piso=({R,W,H})=>{R('#b5b1a7',0,0,W,H);R('#cbc7bd',0,H-.1,W,.1)};C('cofp',454.5,477.4,8.1,8.1,9.1,{h:.62,col:'#a8a49a',laje:1},piso,piso);// piso do recuo
  C('cofr',459,473,9.3,9.3,.35,{h:1.25,col:'#b9b6ae',tr:1,ca:.01},({g,R,W,H})=>{g.clearRect(0,0,g.canvas.width,g.canvas.height);R('#b9b6ae',0,0,W,.35);for(const z of[.55,.85,1.14])R('#f2f4f4',0,z,W,.075);for(let x=0;x<W;x+=1.7)R('#f2f4f4',x,0,.08,1.2)});
  C('coft',474.2,475.1,8.6,8.6,.35,{h:4.7,col:'#2c5a55'},({g,R,T,O,W,H})=>{R('#eef2f1',0,0,W,H);R('#2c5a55',0,0,W,.35);O('#2c5a55',W/2,H-.5,.34);T('E',W/2,H-.52,.5,'#fff');[...'ESTACIONA'].forEach((c,i)=>T(c,W/2,H-1.18-i*.36,.36,'#2c5a55'))},({R,W,H})=>R('#e2e8e6',0,0,W,H));
  // 4) Vida Doce: pilastras brancas, painéis de pedra e sacadas do lado do hospital
  C('vid',477.6,489,7.15,7.15,18,{h:16.2,col:'#dcdcd8'},({R,D,J,S,O,V,T,W,H})=>{R('#e4e4e0',0,0,W,H);for(let z=4.1;z<H-1.4;z+=2.8){for(const x of[.5,3.75]){R('#77746f',x,z-.1,2.5,1.05);for(let i=0;i<60;i++)O(['#5f5c58','#8d8a84','#a19d96'][i%3],x+.08+(i*41%59)/59*2.34,z-.05+(i*29%47)/47*.93,.075,.05);J(x+.05,z+1.0,2.4,1.45,(Math.round(z*5+x*7)%6)/7);R('#d0d0cc',x,z+2.5,2.5,.12)}
     const x=W-4.1;R('#5d6062',x,z-.25,3.6,2.65);D('#77797a','#94969a',x+.1,z-.2,3.4,2.5);R('#6b5a48',x+.5,z-.2,1.1,2.1);V(x+1.95,z+.6,1.2,1.3,{n:2});D('rgba(196,216,214,.92)','rgba(120,140,140,.95)',x,z-.25,3.6,1);R('#e8eaea',x,z+.74,3.6,.06);R('#e6e6e2',x-.1,z-.42,3.8,.2);q3F(x+.1,z+.8,3.4,1.5,-.55);q3F(x-.1,z-.42,3.8,1.22,.7)}
     for(const x of[0,3.05,6.35,W-.45]){R('#f2f2ef',x,3.7,.65,H-3.7);R('#b3b3ae',x+.65,3.7,.07,H-3.7)}R('#f4f4f0',0,H-.55,W,.55);S(0,3.8,W,H-4,18);
     R('#3a3734',0,0,W,3.7);R('#f28c1c',0,0,.35,3.4);V(.5,.5,3.3,2.5,{m:'#e8e4da',n:3,a:'#a6b6b8',b:'#4a5654'});for(let i=0;i<9;i++)O(['#e84a8a','#f2c21c','#3aa0d8','#8a4ab8'][i%4],.8+i*.34,.75+(i%3)*.24,.13);R('#f2a51c',3.95,0,.75,3.3);R('#d8661c',4.05,1.1,.55,.45);R('#d8661c',4.05,1.8,.55,.45);V(4.8,.1,2.6,2.6,{m:'#5a5650',n:4});R('#f2a51c',7.5,0,.55,3.3);R('#cfcfca',W-3.1,0,3.1,3.7);R('#4a4c4e',W-2.8,.05,2.5,2.9);for(let x=W-2.75;x<W-.35;x+=.16)R('#d8dad8',x,.05,.06,2.9);R('#d8dad8',W-2.8,1.5,2.5,.08)},
   ({R,D,S,W,H})=>{D('#e0e0dc','#d0d0cc',0,0,W,H);D('#a9cdc8','#93bab5',4,0,W-4,9.6);S(0,0,W,H,26);for(let z=10.2;z<H-1.6;z+=2.8)for(const x of[5.5,9.5,13.5]){R('#f4f4f2',x-.07,z-.07,1.34,1.14);D('#6f8494','#2c3a46',x,z,1.2,1)}for(let z=4.1;z<H-1.4;z+=2.8){R('#5d6062',.4,z-.25,2.4,2.65);D('rgba(196,216,214,.92)','rgba(120,140,140,.95)',.4,z-.25,2.4,1);R('#e6e6e2',.3,z-.42,2.6,.2)}},
   [[.35,2.95,3.6,.95,({R,T,W})=>{R('#7a3a86',0,0,W,2);R('#c86aa8',0,0,W,.12);T('Vida Mel',W/2,.52,.6,'#ffe14a','center','italic bold')}]]);
  C('vidt',480.9,484.9,6.55,6.55,.62,{h:4.35,zb:2.75,col:'#f28c1c'},({R,D,T,W,H})=>{D('#ff9a2c','#ee7f14',0,0,W,H);T('Vida Mel',W/2,1.16,.52,'#8a2a72','center','italic bold');T('(51) 3748.4308',W/2,.66,.42,'#fff');T('FB.COM/VIDADOCEFESTA',W/2,.25,.24,'#fff');for(let x=0;x<W;x+=.3)R('#fff2e0',x,0,.15,.07)},({R,W,H})=>R('#d8720f',0,0,W,H));
  // 5) Tere Art: dois andares, beiral e moldura verde-escuros
  C('ter',489.2,499.3,7.6,9.85,14,{h:7.9,col:'#e6e6e0'},({R,D,V,S,W,H})=>{R('#e8e7e1',0,0,W,H);R('#1d4a33',0,7.1,W,.8);R('#2a6245',0,7.1,W,.12);for(const x of[0,W*.66,W-.45])R('#1d4a33',x,0,.45,H);const p=(x,a)=>{R('#f2f1ec',x-.1,4.55,a+.2,2.1);D('#5d6f78','#22292e',x,4.65,a,1.9);for(let i=0;i<4;i++){R('#3a2f28',x+i*a/4+.03,4.65,a/4-.06,1.9);for(let q=4.75;q<6.5;q+=.13)R('#5c4c40',x+i*a/4+.08,q,a/4-.16,.05)}};p(1.1,2.4);p(4.1,1.9);p(W*.66+.95,1.9);
     R('#dcdbd4',0,3.95,W,.35);for(let x=.5;x<W-.4;x+=.2)R('#2b3330',x,4.3,.05,.95);R('#2b3330',.45,5.22,W-.9,.08);for(let i=0;i<16;i++)R(['#3f7a34','#5a9a44','#2f5f2a'][i%3],3+i*.13,5.25+(i%4)*.07,.2,.22);
     R('#101214',0,0,W,3.95);D('#26282b','#07080a',.5,0,3.1,3);R('#1d4a33',0,0,.45,3.95);V(4.1,.35,2.5,2.45,{m:'#1c1e20',n:2,a:'#6f7f86',b:'#1c2224'});R('#efe6d6',4.4,.4,.7,1.9);R('#b89a78',5.2,.4,.5,1.7);R('#7a8a5a',5.9,.4,.45,2);V(7.1,.1,1.5,2.7,{m:'#1c1e20',n:2,a:'#6f7f86',b:'#1c2224'});V(W-1.5,.35,1.05,2.4,{m:'#1c1e20',n:1,a:'#6f7f86',b:'#1c2224'});S(.4,4,W-.8,3,8)},
   ({R,D,S,W,H})=>{D('#dcdbd5','#c8c7c0',0,0,W,H);R('#1d4a33',0,7.1,W,.8);R('#1d4a33',0,0,.4,H);S(0,0,W,7,18)},
   [[3.75,3.0,6.2,.85,({R,T,W})=>{R('#0c0d0f',0,0,W,2);T('Teca Art',3.05,.45,.62,'#fff','center','italic bold');T('CORTINAS E',.72,.56,.2,'#e8e8e8');T('PERSIANAS',.72,.3,.2,'#e8e8e8');T('PAPEL DE',5.45,.56,.2,'#e8e8e8');T('PAREDE',5.45,.3,.2,'#e8e8e8')}],[.5,3.05,3.1,.75,({R,T,O,W})=>{R('#c9d4d2',0,0,W,2);O('#1f7a72',.36,.38,.24);T('GREGÓRIO & FONTANA',1.82,.48,.25,'#24423f');T('CORRETORA',1.82,.2,.17,'#24423f')}]]);
  // 6) Munay: dois andares, pilares e janelas em faixa
  C('mun',499.4,507.6,10.05,10.25,13,{h:7.5,col:'#c9cac8'},({R,D,V,S,O,W,H})=>{R('#cfd0ce',0,0,W,H);R('#e6e6e3',0,6.7,W,.8);R('#9a9c9b',0,6.62,W,.08);for(let i=0;i<3;i++){const x=.35+i*(W-.3)/3;V(x,4.5,(W-.3)/3-.42,1.7,{m:'#e2e4e2',n:4,a:'#5c6b74',b:'#23292d'})}for(let i=0;i<4;i++){R('#e9e9e6',i*(W-.3)/3,3.4,.3,H-3.4);R('#8f918f',i*(W-.3)/3+.3,3.4,.06,H-3.4)}R('#d9dad8',0,3.3,W,.9);
     R('#b9bab8',0,0,W,3.3);V(.3,.3,2.9,2.4,{m:'#d8dad8',n:3,a:'#a8bcc0',b:'#4a585c'});for(let i=0;i<5;i++)O(['#d84a4a','#3a8ad8','#e8b83a'][i%3],.7+i*.5,.9+(i%2)*.4,.2);R('#f0f0ee',3.45,0,1.15,2.6);R('#a8b2b4',3.6,.2,.85,2.2);R('#e4e5e3',4.8,0,W-5,3);for(let z=.15;z<2.9;z+=.62)R('#9aa3a4',5,z,W-5.4,.5);S(0,3.4,W,4,16)},
   ({R,D,S,W,H})=>{D('#c6c7c5','#b2b3b1',0,0,W,H);S(0,0,W,H,16)});
  C('munt',503.4,507.5,9.3,9.4,.8,{h:3.45,zb:2.8,col:'#4fb8b4'},({R,W,H})=>{for(let x=0;x<W;x+=.5)R(x%1<.5?'#4fb8b4':'#7fd4cf',x,0,.5,H);R('#eafaf8',0,0,W,.07)},({R,W,H})=>R('#3f9a96',0,0,W,H));
  C('munp',502.9,505.3,9.2,9.25,.15,{h:4.75,zb:3.45,col:'#e6efe8',tr:1,ca:.01},({g,R,T,O,W,H})=>{g.clearRect(0,0,g.canvas.width,g.canvas.height);O('#8aa89c',W/2,H/2,W/2,H/2);O('#eef4ee',W/2,H/2,W/2-.07,H/2-.07);T('Munai',W/2,H/2-.12,.55,'#c8385a','center','italic bold');O('#e8b83a',W/2-.3,H/2+.35,.1,.16);O('#4a9ad8',W/2,H/2+.4,.1,.16);O('#d84a4a',W/2+.3,H/2+.35,.1,.16)});
  // 7) Odonto Center e Dalcelis: lojas baixas no pé da torre
  C('odo',507.7,514.2,10.3,10.75,8,{h:5.4,laje:1,col:'#8b9094'},({R,D,V,W,H})=>{D('#a4a9ad','#8b9094',0,0,W,H);R('#6d7276',0,5.1,W,.3);R('#17191c',0,0,W,3);V(.3,.15,3.2,2.6,{m:'#25282b',n:3,a:'#5f7078',b:'#161b1e'});R('#16296e',3.75,.1,1.5,2.7);for(let i=0;i<6;i++)R('#9ab4e8',3.95,.5+i*.36,1.1,.09);V(5.45,.1,W-5.7,2.6,{m:'#25282b',n:1,a:'#5f7078',b:'#161b1e'})},
   ({R,D,W,H})=>D('#b0b3b5','#9a9d9f',0,0,W,H),[[1.75,3.05,4.7,1.3,({R,T,O,P,W})=>{R('#14246e',0,0,W,2);R('#2a48b0',0,0,W,.08);O('#fff',.62,.82,.36,.3);P('#fff',.28,.8,.96,.8,.86,.25,.74,.22,.64,.55,.56,.55,.48,.22,.36,.25);O('#14246e',.62,.9,.2,.16);T('DENTE CENTER',2.85,.78,.44,'#fff');T('CLÍNICA ODONTOLÓGICA',2.85,.36,.22,'#b8c8f0')}],[.1,3.05,1.6,1.3,({R,P,W})=>{R('#c9ced2',0,0,W,2);for(let i=0;i<8;i++){const a=i*Math.PI/4,b=a+.39;P(i&1?'#eef1f3':'#a2a8ad',.8,.65,.8+Math.cos(a)*.75,.65+Math.sin(a)*.6,.8+Math.cos(b)*.75,.65+Math.sin(b)*.6)}}]]);
  C('dal',514.3,517.9,10.8,11.1,8,{h:5.4,laje:1,col:'#dcdcda'},({R,D,V,W,H})=>{R('#dcdcda',0,0,W,H);R('#b9b9b6',0,5.1,W,.3);R('#1b1d20',0,0,W,3);V(.2,.15,W-.4,2.65,{m:'#e6e6e4',n:3,a:'#8fa2aa',b:'#2e383c'})},null,[[.1,3.05,3.6,1.25,({R,T,W})=>{R('#fbfbfa',0,0,W,2);T('DALCÉLIS',1.8,.74,.56,'#141414');T('MULTIMARCAS',1.8,.28,.26,'#444')}]]);
  // torre branca e de vidro azul atrás das lojas
  C('tor',506.5,517.6,19.2,19.2,20,{h:29.4,col:'#eceeee'},({R,D,P,W,H})=>{R('#eef0f0',0,0,W,H);const f=(x,a)=>{D('#9cc8ee','#3a6a98',x,0,a,H-.8);P('rgba(255,255,255,.4)',x,22,x+a,25,x+a,20,x,17);P('rgba(255,255,255,.28)',x,12,x+a,14,x+a,11,x,9);for(let z=0;z<H-1;z+=1.4)R('rgba(30,60,90,.55)',x,z,a,.05);for(let q=x;q<x+a;q+=.95)R('rgba(30,60,90,.5)',q,0,.05,H-.8)};R('#6e1f22',0,0,2.6,14);f(0,2.4);R('#6e1f22',0,0,2.5,14.5);f(3.6,3.4);R('#17191c',8.4,0,.55,H-1.6);for(let z=3;z<H-3;z+=2.9){R('#7fa8c8',7.45,z,.6,.8);R('#5d7f9a',7.45,z,.6,.25)}R('#d5d8d8',7.1,0,.12,H)},
   ({R,D,S,W,H})=>{D('#f0f2f2','#d9dcdc',0,0,W,H);D('#202428','#0e1012',3.2,12,7.2,H-14);for(let z=12;z<H-2;z+=2.8)R('#3a4046',3.2,z,7.2,.08);S(0,0,W,H,16)});
  // ===== lado esquerdo (leste) =====
  // 8) casa antiga com jardim, muro escuro e telhado de telha
  C('cas',457.2,469.4,-13.4,-13.4,11.6,{h:4.7,col:'#b9b2a4'},({R,D,V,S,W,H})=>{D('#c4bdae','#aaa294',0,0,W,H);R('#6d665c',0,0,W,.7);for(const x of[1.1,4.4,9.2]){V(x,1.5,1.5,1.7,{m:'#efece4',n:2});R('#5a4632',x-.55,1.5,.45,1.7);R('#5a4632',x+1.6,1.5,.45,1.7)}R('#4a3626',7.2,.7,1.15,2.4);R('#efece4',0,H-.25,W,.25);S(0,0,W,H,14)},({R,D,V,W,H})=>{D('#c4bdae','#aaa294',0,0,W,H);R('#6d665c',0,0,W,.7);for(const x of[2,7])V(x,1.5,1.5,1.7,{m:'#efece4',n:2})});
  C('casp',455.8,470.7,-9.5,-8.9,17,{h:.62,col:'#a8a49a',laje:1},piso,piso);
  C('casm',455.6,470.8,-9.3,-8.6,.3,{h:2.3,col:'#34322f'},({R,D,S,W,H})=>{D('#454340','#2a2826',0,0,W,H);for(let x=0;x<W;x+=2.4)R('#55524d',x,0,.3,H);R('#1b1a19',4.9,0,2.9,2.15);for(let x=5;x<7.7;x+=.22)R('#3c3b3a',x,.05,.08,2.05);R('#5f5c57',0,H-.12,W,.12);S(0,0,W,H,16)},({R,W,H})=>R('#34322f',0,0,W,H));
  // 9) prédio baixo de dois andares: Ferreira's Barber Shop e lanchonete
  C('fer',471,478.1,-8.45,-8.2,10,{h:7.3,col:'#c4c6c8'},({R,D,V,S,T,W,H})=>{D('#ced0d2','#b9bbbd',0,0,W,H);R('#a6a8aa',0,6.35,W,.55);T('TRILHER',W/2,6.62,.42,'#8b8e91');R('#8f9294',0,H-.12,W,.12);V(.45,4.3,W-.9,1.55,{m:'#eceeee',n:8,a:'#7f93a0',b:'#28323a'});R('#e0e2e2',.45,4.3,2.4,1.55);for(let x=.45;x<2.8;x+=.8)R('#a9acae',x,4.3,.05,1.55);R('#d6d8d9',0,4.02,W,.2);R('#26282a',0,0,W,3);V(.35,.1,2.6,2.6,{m:'#1a1c1e',n:3,a:'#5a6870',b:'#15191c'});R('#c4c6c8',3.3,0,.4,3);V(3.95,.1,2.8,2.6,{m:'#3a2a20',n:2,a:'#a88a5a',b:'#3a2a1c'});S(0,3.2,W,4,16)},
   ({R,D,S,W,H})=>{D('#c2c4c6','#adafb1',0,0,W,H);S(0,0,W,H,16)},[[.1,3.0,3.55,1.15,({R,T,O,W})=>{R('#17211d',0,0,W,2);T("FERREIRA'S",1.35,.72,.42,'#f0ead8');T('BARBER SHOP',1.35,.34,.27,'#f0ead8');O('#e2c2a2',3.0,.68,.24,.28);R('#2a1c14',2.76,.76,.48,.24);O('#2a1c14',3.0,.5,.2,.18);R('#f2f2f0',2.65,0,.72,.3)}],[3.7,3.0,3.3,1.15,({R,T,O,D,W})=>{D('#ff9a2a','#e8640f',0,0,W,1.15);R('#ffd23f',.3,.2,.3,.7);R('#e8a21c',.75,.2,.3,.6);R('#c83a2a',1.2,.2,.28,.65);O('#fff',2.45,.4,.55,.24);O('#6a3a1c',2.45,.46,.42,.14)}]]);
  // 10) prédio de tijolo à vista: IdealCred
  C('idc',478.3,488.6,-8.15,-7.75,12,{h:11,col:'#8a4a30'},({g,R,D,V,S,W,H})=>{D('#a2583a','#8a4527',0,0,W,H);for(let z=3.9,i=0;z<10.1;z+=.16,i++){R('rgba(60,24,12,.22)',0,z,W,.03);for(let x=(i&1)*.2;x<W;x+=.4)R('rgba(60,24,12,.16)',x,z,.03,.16)}R('#6b5a4c',0,10.1,W,.9);R('#7d6a5a',0,10.1,W,.1);R('#8d7a6c',0,6.95,W,.3);
     for(const z of[4.35,7.65]){for(const x of[.55,W-3.1]){R('#2a1a14',x-.12,z-.12,2.5,1.75);R('#eef0ee',x,z,2.26,1.5);for(let q=z+.1;q<z+1.45;q+=.12)R('#cfd3d2',x+.05,q,2.16,.04);R('#7d8486',x+1.1,z,.06,1.5);R('#8f9698',x,z+.72,2.26,.04)}for(const x of[3.9,5.5]){R('#1a1210',x,z-.15,.5,1.9);R('#4a2a1c',x+.42,z-.15,.08,1.9)}}
     R('#e9e8e4',0,0,W,3.9);R('#1b1f24',.4,.1,2.5,2.65);R('#1b1f24',3.3,.1,2.6,2.65);D('#3f5a4a','#1d2a24',3.45,.2,2.3,2.4);for(let i=0;i<7;i++)R('#cfe0c8',3.65,.5+i*.28,1.9,.1);R('#9da1a2',6.3,.1,1.4,2.65);for(let z=.2;z<2.7;z+=.16)R('#7e8284',6.3,z,1.4,.04);R('#d2d1cc',8.2,0,W-8.2,3.9);S(0,3.9,W,6.5,14)},
   ({R,D,S,W,H})=>{D('#8a5038','#74412c',0,0,W,H);R('#6b5a4c',0,10.1,W,.9);S(0,0,W,H,24)},[[.6,2.85,8.6,.95,({R,T,O,W})=>{R('#14265e',0,0,W,2);R('#e8ecf4',0,0,W,.05);T('EMPRÉSTIMOS',4.3,.47,.52,'#fff');for(const x of[.95,7.65]){T('IdealCred',x,.32,.34,'#fff');for(let i=0;i<4;i++)O(['#f2c21c','#3aa0e8','#3ab86a','#e84a3a'][i],x-.4+i*.26,.7,.09)}}]]);
  // 11) terreno arborizado até a esquina: muro de pedra com grade branca (circuitos/01-centro/centro.js)
  centro3D(B,C)}
function q3Verde(){if(!Q3.on())return;
  // sai o verde sorteado que cairia na frente das fachadas; entram só as plantas das fotos
  const longe=(x,y)=>{const p=proj(x,y,-1),l=p.d<0;return Math.abs(p.d)>20||l&&(p.s>1364&&p.s<1404||p.s>45&&p.s<80)};
  for(let i=SPR.length-1;i>=0;i--)if(/^(tree|palm|jeriva|moita|bush|arbust|vaso|canteiro|agap|iris)/.test(SPR[i].img)&&!longe(SPR[i].x,SPR[i].y))SPR.splice(i,1);
  for(let i=TREES.length-1;i>=0;i--)if(!longe(TREES[i][0],TREES[i][1]))TREES.splice(i,1);
  const a=(img,s,d,w)=>{const q=ptAt(s,d);SPR.push({x:q[0],y:q[1],z:0,img,w});const i=idxOf(s);if(Math.abs(d)<(d<0?WLA:WRA)[i])TREES.push(q)};
  const e3=typeof R3D!=='undefined',rosa=e3?'treerosa':'tree';a(rosa,459.5,-11,3.4);a(rosa,463.8,-10.9,2.9);a('tree',469.2,-11.2,2.6);
  for(const [s,d,w]of[[491,-13,3.6],[494.5,-19,4.8],[497,-11.4,4],[500.5,-15.5,5.2],[503,-23,4.6],[505.5,-11.6,4.4],[508.5,-17.5,5.2],[511.5,-12.4,4.2],[514,-20,4.6],[491.5,-24.5,4.4],[498.6,-27.5,4.4]])a('tree',s,d,w);
  if(e3)for(const s of[455.4,456.7,458,473.2])a('treecip',s,12.4+((s*10|0)%3)*.15,1.1);
  // gente esperando o ônibus nas paradas do lado direito
  for(const p of BENJA.paradas)for(let n=0;n<4;n++){const q=ptAt(p-2+n*1.15,WRA[idxOf(p)]+1.1+(n&1)*.35);SPR.push({x:q[0],y:q[1],z:.16,img:'stu'+(p+n*3)%8,w:.95,anim:n*1.3})}
  centroVerde((im,s,d,w)=>a(im==='treerosa'?rosa:im,s,d,w));
  for(const f of FAC)if(f.bi===96){f.col=hex('#7a2622');f.aw=hex('#d42a2a')}}
