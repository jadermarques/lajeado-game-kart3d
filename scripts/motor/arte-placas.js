// Desenhos pequenos: placas de rua, objetos, painéis de LED e ícones.
function toSpr(c){const d=c.getContext('2d').getImageData(0,0,c.width,c.height);return{w:c.width,h:c.height,px:new Uint32Array(d.data.buffer)}}
function cnv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function c2(w,h){const c=cnvH(w,h,6);return[c,c.getContext("2d")]}
function makeSign(t){const g0=cnvH(8,8).getContext('2d');g0.font='16px '+FONT;const w=Math.ceil(g0.measureText(t).width)+20;const c=cnvH(w,32),g=c.getContext('2d');
  g.fillStyle='#111';g.fillRect(0,0,w,32);g.fillStyle='#ffd23f';g.fillRect(2,2,w-4,28);g.fillStyle=['#1f5fb8','#b8261f','#1f7a3a','#5a2a8a'][t.length%4];g.fillRect(5,5,w-10,22);g.fillStyle='rgba(255,255,255,.2)';g.fillRect(5,5,w-10,5);
  g.font='16px '+FONT;g.textBaseline='top';g.fillStyle='#000';g.fillText(t,11,10);g.fillStyle='#fff';g.fillText(t,10,9);return thresh(toSpr(c))}
function thresh(s){for(let i=0;i<s.px.length;i++){const a=s.px[i]>>>24;s.px[i]=a<128?0:(s.px[i]|0xff000000)>>>0}return s}
function makeArt(){
  const S={};
  {const [c,g]=c2(28,32);g.fillStyle='#5a3a1c';g.fillRect(12,18,4,14);g.fillStyle='#3f2812';g.fillRect(12,18,1.5,14);
    const blob=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
    blob(14,12,11,'#1f5e25');blob(9,14,7,'#2a7a31');blob(19,11,7,'#2a7a31');blob(13,8,6,'#3f9a40');blob(18,15,4,'#3f9a40');blob(10,7,2.5,'#5cb85a');blob(17,9,2,'#5cb85a');S.tree=thresh(toSpr(c))}
  {const [c,g]=c2(28,32);g.fillStyle='#4a3420';g.fillRect(12.5,14,3,18);g.strokeStyle='#4a3420';g.lineWidth=1.2;
    for(const [x1,y1,x2,y2] of [[14,16,6,6],[14,15,21,5],[14,19,4,13],[14,18,24,11],[14,13,14,2],[8,9,5,3],[19,8,23,3],[10,10,12,4],[17,9,17,3]]){g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()}
    g.fillStyle='#b8862e';for(const [x,y] of [[6,6],[21,5],[5,12],[23,10],[13,3],[9,8],[18,7],[16,11],[11,13]])g.fillRect(x,y,1.6,1.6);g.fillStyle='#8a5a22';for(const [x,y] of [[8,5],[19,4],[4,10],[22,12],[15,5]])g.fillRect(x,y,1.4,1.4);S.treew=thresh(toSpr(c))}
  for(let fr=0;fr<2;fr++){const [c,g]=c2(6,6);g.fillStyle=fr?'#d8ecff':'#9cc8f0';g.beginPath();g.arc(3,3,fr?2.2:2.8,0,7);g.fill();g.fillStyle='#ffffff';g.fillRect(2,1.5,1.2,1.2);S['drop'+fr]=thresh(toSpr(c))}
  for(let fr=0;fr<2;fr++){const [c,g]=c2(24,12);g.fillStyle='#e8f4ff';g.beginPath();g.moveTo(0,12);g.quadraticCurveTo(fr?8:10,fr?0:2,24,fr?3:6);g.lineTo(24,8);g.quadraticCurveTo(12,6,6,12);g.closePath();g.fill();g.fillStyle='#9cc8f0';for(let k=0;k<7;k++){g.beginPath();g.arc(3+k*3.2,8-k*.7+(k&1)*1.5,1.1,0,7);g.fill()}S['wave'+fr]=thresh(toSpr(c))}
  for(let k=0;k<8;k++)for(let fr=0;fr<2;fr++){const [c,g]=c2(12,20);const sh=['#2b6cd8','#e8e8e8','#1f8a5a','#d84a3a','#3a3a44','#f2c230','#8a4ac8','#e88aa0'][k],skin=['#e8b48a','#c68a5a','#8a5a3a','#f0c8a0'][k&3],hair=['#321','#a62','#111','#552','#c93','#222'][k%6],bp=['#141414','#c8302a','#2a4aa8','#3a6a2a'][k&3];
    g.fillStyle=bp;g.fillRect(1.6,5.4,2.6,6);g.fillStyle=skin;g.fillRect(4,1,4,4);g.fillStyle=hair;g.fillRect(4,0,4,1.6);if(k&1)g.fillRect(3.6,0,1,4);g.fillStyle=sh;g.fillRect(3.4,5,5.6,7);g.fillStyle=bp;g.fillRect(3.4,5,1,5);g.fillRect(8,5,1,5);
    g.fillStyle=skin;g.fillRect(9,6,1.4,5);if(k%3===0){g.fillStyle='#d8d0c0';g.fillRect(8.6,9,2.8,3.4)}g.fillStyle=['#2a3a6a','#333','#5a4a3a','#1d1d22'][k&3];
    if(fr){g.fillRect(3.6,12,2.4,8);g.fillRect(6.6,12,2.4,8)}else{g.fillRect(2.8,12,2.4,8);g.fillRect(7.4,12,2.4,8)}S['stu'+k+fr]=thresh(toSpr(c))}
  for(let k=0;k<6;k++)for(let fr=0;fr<2;fr++){const [c,g]=c2(16,16);const st=[['#e83a3a','#f4f4f4'],['#2b7bd8','#f2c230'],['#2f9a4a','#f4f4f4'],['#f28a1a','#2b7bd8'],['#c83a9a','#f4f4f4'],['#f2c230','#e83a3a']][k],skin=['#e8b48a','#c68a5a','#8a5a3a','#f0c8a0'][k&3];
    g.fillStyle='#8a8f96';g.fillRect(2,14,1,2);g.fillRect(13,14,1,2);g.fillRect(3,11,1,4);g.fillRect(12,11,1,4);for(let j=0;j<5;j++){g.fillStyle=st[j&1];g.fillRect(2+j*2.4,5,2.4,7)}
    g.fillStyle=['#e33','#36c','#fc3','#f6f6f6','#3b6','#93c'][k];g.fillRect(5.4,4,5.2,5.5);g.fillStyle=skin;g.fillRect(6,0,4,4);g.fillStyle='#321';g.fillRect(6,0,4,1.2);g.fillStyle=['#235','#4a3a2a','#2a4a8a'][k%3];g.fillRect(5.4,9.5,5.2,2.2);g.fillStyle=skin;g.fillRect(5.6,11.6,1.4,3.4);g.fillRect(9,11.6,1.4,3.4);
    g.fillStyle=skin;if(fr){g.fillRect(10.6,-0,1.4,5)}else{g.fillRect(10.6,4,3,1.4)}if(k%2===0){g.fillStyle='#f4e8c8';g.fillRect(3.4,6.6,2,2.6)}S['chair'+k+fr]=thresh(toSpr(c))}
  {const [c,g]=c2(40,30);g.fillStyle='#5a6068';g.fillRect(2,4,2,26);g.fillRect(36,4,2,26);g.fillStyle='#3a6ea8';g.fillRect(0,0,40,5);g.fillStyle='#f4f4f4';g.font='4px sans-serif';g.fillText('ÔNIBUS',13,4);
    g.fillStyle='rgba(170,210,235,.55)';g.fillRect(4,6,32,14);g.fillStyle='#7a5a3a';g.fillRect(6,20,28,2);g.fillStyle='#4a4f55';g.fillRect(7,22,1.5,6);g.fillRect(31,22,1.5,6);S.stop=thresh(toSpr(c))}
  {const mk=fr=>{const [c,g]=c2(20,24);g.fillStyle='#5a3a1c';g.fillRect(6,2,4,2);g.fillStyle='#f0c39a';g.fillRect(6,3.5,4,3.5);g.fillStyle='#f4f4f4';g.fillRect(5,7,6,8);g.fillStyle='#223355';g.fillRect(5,15,2.6,8);g.fillRect(8.4,15,2.6,8);
      g.fillStyle='#f0c39a';g.fillRect(10.5,6,2,2);g.fillStyle='#444';g.fillRect(11.6,0,1,9);
      for(let i=0;i<7;i++)for(let j=0;j<5;j++){g.fillStyle=(i+j)&1?'#111':'#fff';g.fillRect(12.6+i,.5+j+Math.round(Math.sin(i*.9+(fr?1.6:0))),1,1)}return thresh(toSpr(c))};S.flag0=mk(0);S.flag1=mk(1)}
  {const [c,g]=c2(20,56);g.fillStyle='#ead9bd';g.fillRect(4,18,12,38);g.fillStyle='#d6c2a2';g.fillRect(4,18,3,38);g.fillStyle='#f4e8d2';g.fillRect(3,30,14,1.5);g.fillRect(3,42,14,1.5);
    g.fillStyle='#5a4632';for(const y of [22,34,46]){g.fillRect(8,y,4,6);g.beginPath();g.arc(10,y,2,Math.PI,0);g.fill()}
    g.fillStyle='#6b7f8c';g.beginPath();g.moveTo(3,18);g.lineTo(10,3);g.lineTo(17,18);g.closePath();g.fill();g.fillStyle='#55676f';g.beginPath();g.moveTo(3,18);g.lineTo(10,3);g.lineTo(8,18);g.closePath();g.fill();
    g.fillStyle='#e8d9a0';g.fillRect(9.5,0,1,4);g.fillRect(8.3,1,3.4,1);S.church=thresh(toSpr(c))}
  {const [c,g]=c2(26,12);g.fillStyle='#222';g.fillRect(2,4,2,8);g.fillRect(22,4,2,8);for(let i=0;i<6;i++){g.fillStyle=i&1?'#f4f4f4':'#e0301f';g.fillRect(i*4+1,1,4,5)}S.cav=thresh(toSpr(c))}
  {const [c,g]=c2(4,60);g.fillStyle='#777';g.fillRect(0,0,4,60);g.fillStyle='#aaa';g.fillRect(1,0,1,60);S.pole=toSpr(c)}
  {const [c,g]=c2(5,56);g.fillStyle='#f2f2f2';g.fillRect(0,0,5,56);g.fillStyle='#cfcfcf';g.fillRect(3.5,0,1.5,56);g.fillStyle='#d42a2a';g.fillRect(0,48,5,8);S.pillar=toSpr(c)}
  {const [c,g]=c2(10,18);g.fillStyle='#555';g.fillRect(0,15,10,3);g.fillStyle='#f4f4f4';g.fillRect(1,3,8,12);g.fillStyle='#d42a2a';g.fillRect(1,0,8,4);g.fillStyle='#ffd23f';g.fillRect(1,4,8,1);g.fillStyle='#1d2b3a';g.fillRect(2.5,6,5,3);g.fillStyle='#333';g.fillRect(8,7,2,6);S.pump=thresh(toSpr(c))}
  // torcida: 24 tipos (homens, mulheres, loiras altas de salto, crianças, idosos, terno e gravata) com gestos; desenho em 16x32 com sombra e rosto
  {const SK=['#f2cfac','#e8b892','#c98f62','#93603c','#6a4128'],TOPS=['#d8312e','#2f62c4','#f0b92a','#2f9a5a','#f2f2ee','#e2774f','#8a48c0','#1a7a42','#3a7ad8','#c4463a','#e8c23a','#e68aa6'];
   const TYP=['man','woman','blonde','child','elder','suit','man','woman','blonde','child','elder','suit','man','girl','blonde','child','elder','suit','woman','man','girl','elder','suit','blonde','blonde','woman','blonde','man','blonde','child','blonde','blonde'];
   const GES=['both','wave','clap','flag','look','cheer','wave','look','clap','wave','cane','both','flag','wave','phone','both','wave','look','cheer','phone','both','clap','look','flag','wave','look','clap','both','phone','wave','cheer','look'];
   const dk=(c,f)=>{const n=parseInt(c.slice(1),16);const r=(n>>16)*f|0,g=((n>>8)&255)*f|0,b=(n&255)*f|0;return'#'+((1<<24)|(Math.min(255,r)<<16)|(Math.min(255,g)<<8)|Math.min(255,b)).toString(16).slice(1)};
   for(let k=0;k<NF;k++)for(let fr=0;fr<2;fr++){const [c,g]=c2(16,32);const t=TYP[k],ge=GES[k];
    const bi=TYP.slice(0,k).filter(x=>x==='blonde').length,skin=t==='blonde'?SK[k%2]:SK[(k*3)%5],top=t==='blonde'?['#e8609a','#f4a6c8','#121318','#d42a6a','#ff8ab8','#1f2a5a','#e8609a','#a81c28','#f4a6c8','#6a2a9a','#2a8a7a','#f4f2ee'][bi%12]:TOPS[(k*5)%12];
    const H=t==='child'?18:t==='girl'?21:t==='blonde'?32:t==='woman'?27.5:t==='elder'?26.5:29.5,y0=32-H,s=H/29.5;
    const R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(8+x*s,y0+y*s,w*s,h*s)};
    const fem=t==='woman'||t==='blonde'||t==='girl';
    const hair=t==='blonde'?'#f0d27a':t==='elder'?'#d6d6d2':fem?['#1a1008','#3a2414','#111','#5a3a1a','#2a1a10'][k%5]:['#24160c','#4a3018','#111','#6a4422','#33241a'][k%5];
    const pants=t==='suit'?'#1c1e25':['#27365e','#2e2e33','#4e4234','#1d1d22','#35557e'][k%5];
    const bob=(ge==='both'||ge==='cheer')&&fr?-.7:0,B=bob;
    // sombra no chão
    g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(8,31.4,4.5*s,.9,0,0,7);g.fill();
    // pernas
    const dress=t==='blonde'||(fem&&t!=='girl'&&k%3===0);
    if(t==='blonde'){R(-2.1,19+B,1.6,9.6,skin);R(.6,19+B,1.6,9.6,dk(skin,.9));R(-2.5,28.2,2.2,.9,'#0e0e10');R(.4,28.2,2.2,.9,'#0e0e10');R(-2.5,28.9,.6,1.6,'#0e0e10');R(2,28.9,.6,1.6,'#0e0e10')}
    else if(dress){R(-2.2,19+B,1.8,9,skin);R(.5,19+B,1.8,9,dk(skin,.9));R(-2.6,27.8,2.4,1.4,'#2a1a14');R(.3,27.8,2.4,1.4,'#2a1a14')}
    else{R(-3,18.6+B,2.8,9.6,pants);R(.2,18.6+B,2.8,9.6,dk(pants,.78));R(-.2,18.6+B,.4,7,dk(pants,.6));R(-3.4,27.6,3.4,1.6,'#18181a');R(0,27.6,3.4,1.6,'#18181a');R(-3.4,27.6,3.4,.4,'#3a3a3e')}
    // tronco: ombros largos, cintura mais fina, metade direita na sombra
    const body=t==='suit'?'#22262e':t==='elder'?(k%2?'#7a6a58':'#56687a'):top;
    if(t==='blonde'){R(-3.4,8.4+B,6.8,6,body);R(.2,8.4+B,3.2,6,dk(body,.8));R(-4,14+B,8,6.4,body);R(.4,14+B,3.6,6.4,dk(body,.8));R(-3.2,13.8+B,6.4,.8,'#c9a23a');R(-1,8.4+B,2,1.4,skin);R(-1.6,8.4+B,.4,1.6,'#f0e6c8');R(1.2,8.4+B,.4,1.6,'#f0e6c8')}
    else if(dress){R(-3.8,8.4+B,7.6,7,body);R(.4,8.4+B,3.4,7,dk(body,.8));R(-4.6,15+B,9.2,5,body);R(.6,15+B,4,5,dk(body,.78))}
    else{R(-4.2,8.4+B,8.4,10.6,body);R(.6,8.4+B,3.6,10.6,dk(body,.8));R(-4.2,17.6+B,8.4,1.2,dk(body,.65))}
    if(t==='suit'){R(-1.3,8.4+B,2.6,4.6,'#f4f4f4');R(-.5,8.8+B,1,5.4,['#b8261f','#1f4fa8','#c9a23a'][k%3]);R(-.7,8.6+B,1.4,.9,dk(['#b8261f','#1f4fa8','#c9a23a'][k%3],.7));R(-1.6,9+B,.5,5,'#3a3e48');R(1.1,9+B,.5,5,'#3a3e48')}
    else if(t==='elder')R(-4.2,8.4+B,8.4,1.4,'#e8e2d4');
    else if(t==='child'){R(-4.2,11+B,8.4,1.6,'#ffffff');R(-4.2,14+B,8.4,1.6,'#ffffff')}
    else if(!dress&&k%4===1){R(-2,11+B,4,2.6,'#ffffff');R(-1.4,11.6+B,2.8,1.4,dk(top,.6))}// estampa
    // pescoço e cabeça (cabeça menor, rosto com sombra)
    R(-.9,6.6+B,1.8,2,dk(skin,.85));R(-2.3,1.2+B,4.6,5.6,skin);R(.9,1.2+B,1.4,5.6,dk(skin,.88));R(-2.7,3.4+B,.6,1.4,dk(skin,.9));R(2.1,3.4+B,.6,1.4,dk(skin,.85));
    R(-1.5,3.2+B,.9,.9,'#1a1a1a');R(.6,3.2+B,.9,.9,'#1a1a1a');R(-1.6,2.5+B,1.2,.35,dk(hair,.8));R(.5,2.5+B,1.2,.35,dk(hair,.8));R(-.3,4+B,.7,1,dk(skin,.78));
    R(-.9,5.4+B,1.8,.5,fem?'#b8404a':(fr&&ge!=='look'?'#7a2a1a':dk(skin,.65)));
    if(fem)R(-1.7,3+B,.5,.4,'#1a1a1a');
    // cabelo
    if(t==='elder'&&k%2){R(-2.5,.4+B,5,1.4,hair);R(-2.7,1.4+B,.8,2.4,hair);R(1.9,1.4+B,.8,2.4,hair);R(-2,3+B,4,.35,'#555')}
    else if(t==='elder'){R(-3.2,-.2+B,6.4,1.6,'#6a5a3a');R(-2.4,-1+B,4.8,1,'#7a6a48')}// chapéu
    else if(t==='blonde'){R(-2.8,0+B,5.6,2,hair);R(-3,1+B,1.2,9,hair);R(1.8,1+B,1.2,9,dk(hair,.85));R(-1.4,.4+B,2,.6,'#fff2b8');if(bi%3!==1){R(-2.9,.9+B,5.8,.75,'#ff5fa2');R(-2.9,.9+B,5.8,.25,'#ffa8cf')}}// faixa rosa
    else if(fem&&k%2){R(-2.6,0+B,5.2,1.8,hair);R(-2.8,1+B,.9,3,hair);R(2,1+B,.9,3,hair);R(2.4,1.6+B,1.6,3.4,hair)}// rabo de cavalo
    else if(fem){R(-2.8,0+B,5.6,2,hair);R(-3,1+B,1.2,6.4,hair);R(1.8,1+B,1.2,6.4,dk(hair,.85))}
    else{R(-2.5,.2+B,5,1.6,hair);R(-2.6,1+B,.6,1.6,hair);R(2,1+B,.6,1.6,hair)}
    if(t==='man'&&k%4===0){const cp=['#d42a2a','#1f4fa8','#2a8a3a'][k%3];R(-2.8,-.3+B,5.6,1.7,cp);R(-2.8,1+B,7,.7,dk(cp,.75))}// boné
    // braços: manga da roupa e mão
    const slv=t==='suit'?'#22262e':t==='blonde'?skin:dress?skin:body,A=(x,y,w,h)=>{if(h>=0){R(x,y+B,w,h,slv);R(x+w*.55,y+B,w*.45,h,dk(slv,.85));R(x,y+B+h-1.3,w,1.3,skin)}};
    if(ge==='both'){if(fr){A(-5.8,-1.6,1.7,10);A(4.1,-1.6,1.7,10);R(-5.9,-2.6+B,1.9,1.4,skin);R(4,-2.6+B,1.9,1.4,skin)}else{A(-6.2,1,1.7,8.5);A(4.5,1,1.7,8.5)}}
    else if(ge==='wave'){A(-5.4,8.8,1.7,8.6);const x=fr?5.2:3.9;A(x,-1.4,1.7,10);R(x-.3,-3+B,2.3,2,skin)}
    else if(ge==='clap'){A(-5.4,8.8,1.6,5);A(3.8,8.8,1.6,5);R(fr?-1.3:-2.1,12.6+B,fr?2.6:4.2,2,skin)}
    else if(ge==='flag'){A(-5.4,8.8,1.7,8.6);A(4,fr?0:2,1.7,9);const fx=5,fy=(fr?-7:-5)+B;R(fx,fy,.5,12,'#666');R(fx+.5,fy,6,1.4,'#1a8a3a');R(fx+.5,fy+1.4,6,1.4,'#d8241c');R(fx+.5,fy+2.8,6,1.4,'#f5d01c')}
    else if(ge==='phone'){A(-5.4,8.8,1.7,8.6);A(3.5,3,1.7,6.4);R(2.6,1.2+B,2.8,4.4,'#111');R(2.9,1.6+B,2.2,3.4,fr?'#9cd0ff':'#5a9ad8')}
    else if(ge==='cheer'){A(-5.4,8.8,1.7,8.6);A(4.2,fr?-3.6:0,1.9,fr?11:8.6);R(3.9,(fr?-5:-1)+B,2.5,2.2,skin)}
    else if(ge==='look'){A(-3.9,8.8,1.6,5.2);A(2.3,8.8,1.6,5.2);R(-1.4,12.4+B,2.8,3.4,'#111');R(-1,12.8+B,2,2.4,fr?'#9cd0ff':'#7ab8e8')}
    else if(ge==='cane'){A(-5.4,8.8,1.7,8.6);A(3.9,8.8,1.7,7.4);R(5.4,15+B,.7,13,'#5a3a1a');R(4.3,15+B,1.9,.7,'#5a3a1a')}
    if(ge==='look')R(-2.3,1.2+B,4.6,.9,hair);// cabeça baixa
    if(t==='blonde')R(-6.4,13.4,2.6,3.2,['#c9853a','#111','#8a1a2a','#e8e2d4'][k%4]),R(-5.5,12,.5,1.6,'#555');// bolsa
    if(t==='suit'&&ge!=='wave'&&k%2===0)R(-7.4,16,3,4,'#3a2a1a');// pasta
    S['fan'+k+fr]=thresh(toSpr(c))}}
  for(let st=0;st<5;st++){const [c,g]=c2(22,10);g.fillStyle='#111';g.fillRect(0,0,22,10);
    for(let k=0;k<4;k++){const on=st===4?k===3:k<st;g.fillStyle=k===3?(on?'#3f3':'#131'):(on?'#f33':'#311');g.beginPath();g.arc(3+k*5.3,5,2.2,0,7);g.fill()}S['light'+st]=thresh(toSpr(c))}
  for(let f=0;f<8;f++){const [c,g]=c2(16,16);const w=Math.max(10,Math.abs(Math.cos(f/8*Math.PI))*14);const x=8-w/2;const hue=(f*45)%360;
    g.fillStyle='#111';g.fillRect(x-.5,.5,w+1,15);g.fillStyle=`hsl(${hue},85%,60%)`;g.fillRect(x,1,w,14);g.fillStyle=`hsl(${hue},90%,78%)`;g.fillRect(x,1,w,3);g.fillStyle=`hsl(${hue},70%,40%)`;g.fillRect(x,12,w,3);
    if(w>8){g.font='9px '+FONT;g.fillStyle='#000';g.fillText('?',4.5,12.5);g.fillStyle='#fff';g.fillText('?',4,12)}S['box'+f]=thresh(toSpr(c))}
  {const [c,g]=c2(12,8);g.fillStyle='#f08a12';g.beginPath();g.ellipse(6,5,5.5,3,0,0,7);g.fill();g.fillStyle='#ffb63d';g.fillRect(3,3,4,1);g.fillStyle='#3a8a2a';g.fillRect(5,1,3,2);S.peel=thresh(toSpr(c))}
  {const [c,g]=c2(10,10);g.fillStyle='#7a3e14';g.beginPath();g.ellipse(5,5,3.5,4.5,0,0,7);g.fill();g.fillStyle='#b8692b';g.fillRect(3,3,2,3);S.pinhao=thresh(toSpr(c))}
  // Estátua da Liberdade da Havan (réplica), pedestal incluído
  {const [c,g]=c2(24,80);g.fillStyle='#8a8478';g.fillRect(3,50,18,30);g.fillStyle='#a39d90';g.fillRect(3,50,9,30);g.fillStyle='#7a7468';g.fillRect(1,48,22,3);g.fillRect(1,77,22,3);
    for(let y=54;y<76;y+=5){g.fillStyle='#6f695e';g.fillRect(4,y,16,.6)}
    g.fillStyle='#5f9a86';g.beginPath();g.moveTo(6,48);g.lineTo(9,22);g.lineTo(15,22);g.lineTo(18,48);g.closePath();g.fill();
    g.fillStyle='#4c8572';g.beginPath();g.moveTo(12,24);g.lineTo(15,22);g.lineTo(18,48);g.lineTo(12,48);g.closePath();g.fill();
    g.fillStyle='#6aa891';g.fillRect(10,16,4.5,7);g.fillRect(15,6,2.4,14);g.fillStyle='#5f9a86';g.fillRect(14.5,3,3.4,4);
    g.fillStyle='#ffb63d';g.fillRect(15.3,0,2,3.2);g.fillStyle='#fff3a0';g.fillRect(15.8,.5,1,1.5);
    g.fillStyle='#6aa891';for(let k=0;k<5;k++)g.fillRect(9+k*1.4,13.5-(k===2?1.5:0),.8,3);g.fillStyle='#4c8572';g.fillRect(7.5,26,3.5,6);S.statue=thresh(toSpr(c))}
  // sinaleira da Júlio (0 vermelho, 1 amarelo, 2 verde)
  for(let st=0;st<3;st++){const [c,g]=c2(9,44);g.fillStyle='#5a5f63';g.fillRect(3.6,10,1.8,34);g.fillStyle='#1c1c1c';g.fillRect(1,0,7,15);g.fillStyle='#e8c21a';g.fillRect(1,0,7,.8);
    const cols=[['#ff3a2a','#3a1210'],['#ffc21a','#3a2a08'],['#3aff6a','#0f2a14']];for(let k=0;k<3;k++){g.fillStyle=cols[k][st===k?0:1];g.beginPath();g.arc(4.5,2.6+k*4.6,1.7,0,7);g.fill()}S['tl'+st]=thresh(toSpr(c))}
  // carros parados na Júlio, de lado
  for(let n=0;n<3;n++){const [c,g]=c2(42,15);const bc=['#c8ccd0','#b8261f','#2a2e36'][n];g.fillStyle=bc;g.fillRect(2,6,38,6);g.beginPath();g.moveTo(10,6.2);g.lineTo(14,1);g.lineTo(29,1);g.lineTo(34,6.2);g.fill();
    g.fillStyle='#9cc4dc';g.fillRect(14.5,2,6.5,4);g.fillRect(22,2,6.5,4);g.fillStyle='#ffe9a0';g.fillRect(38.5,7,1.5,1.6);g.fillStyle='#d42a2a';g.fillRect(2,7,1.2,1.6);
    g.fillStyle='#151515';for(const x of [10,32]){g.beginPath();g.arc(x,12,2.8,0,7);g.fill()}g.fillStyle='#9a9a9a';for(const x of [10,32]){g.beginPath();g.arc(x,12,1.2,0,7);g.fill()}S['jcar'+n]=thresh(toSpr(c))}
  // igreja da esquina da Júlio: torre branca com coruchéu vermelho, nave com porta em arco
  {const [c,g]=c2(40,96);g.fillStyle='#f2f0ea';g.fillRect(16,26,10,70);g.fillStyle='#dcd9d0';g.fillRect(16,26,2.5,70);
    g.fillStyle='#b8261f';g.beginPath();g.moveTo(14.5,27);g.lineTo(21,2);g.lineTo(27.5,27);g.closePath();g.fill();g.fillStyle='#8e1c16';g.beginPath();g.moveTo(14.5,27);g.lineTo(21,2);g.lineTo(19,27);g.closePath();g.fill();
    g.fillStyle='#d8c36a';g.fillRect(20.5,0,1,4);g.fillRect(19.3,1,3.4,1);g.fillStyle='#f8f6f0';g.fillRect(15,26,12,2);g.fillRect(15,44,12,1.5);
    g.fillStyle='#3a3530';g.fillRect(18.5,30,5,9);g.beginPath();g.arc(21,30,2.5,Math.PI,0);g.fill();g.fillStyle='#f2f0ea';g.fillRect(20.6,30,.8,9);
    g.fillStyle='#2a2a2a';g.beginPath();g.arc(21,49,2.2,0,7);g.fill();g.fillStyle='#f8f6f0';g.beginPath();g.arc(21,49,1.6,0,7);g.fill();
    g.fillStyle='#ece9e0';g.beginPath();g.moveTo(0,64);g.lineTo(8,56);g.lineTo(16,64);g.lineTo(16,96);g.lineTo(0,96);g.closePath();g.fill();g.fillRect(26,64,14,32);g.beginPath();g.moveTo(26,64);g.lineTo(33,57);g.lineTo(40,64);g.fill();
    g.fillStyle='#b8261f';g.fillRect(0,63,16,1.4);g.fillRect(26,63,14,1.4);g.fillStyle='#8a5a32';g.fillRect(18.2,80,5.6,16);g.beginPath();g.arc(21,80,2.8,Math.PI,0);g.fill();
    g.fillStyle='#6a7f92';for(const x of [4,9,30,35]){g.fillRect(x,72,2.6,8);g.beginPath();g.arc(x+1.3,72,1.3,Math.PI,0);g.fill()}S.church2=thresh(toSpr(c))}
  // letreiro CEAT no alto do prédio (painel cinza, letras brancas e risco laranja)
  {const [c,g]=c2(60,20);g.fillStyle='#8f949a';g.fillRect(0,0,60,20);g.fillStyle='#a3a8ae';g.fillRect(0,0,60,2);g.fillStyle='#ffffff';g.font='bold 15px sans-serif';g.textAlign='center';g.fillText('CEAT',30,16);
    g.strokeStyle='#f08a12';g.lineWidth=1.6;g.beginPath();g.moveTo(9,18.5);g.quadraticCurveTo(30,13,52,4);g.stroke();S.ceatsign=thresh(toSpr(c))}
  // faixa azul vertical "130" do CEAT
  {const [c,g]=c2(10,52);g.fillStyle='#2a55b8';g.fillRect(0,0,10,52);g.fillStyle='#ffffff';g.font='bold 8px sans-serif';g.textAlign='center';for(const [k,ch] of ['1','3','0'].entries())g.fillText(ch,5,12+k*9);
    g.font='bold 3px sans-serif';g.fillText('ANOS',5,40);g.fillRect(2,44,6,.6);S.b130=thresh(toSpr(c))}
  {const [c,g]=c2(8,40);g.fillStyle='#2f9a4a';g.fillRect(1,0,6,40);g.fillStyle='#ffffff';g.save();g.translate(5.6,37);g.rotate(-Math.PI/2);g.font='bold 4.4px sans-serif';g.fillText('Univida',0,0);g.restore();g.fillRect(2.6,2,2.8,2.8);g.fillStyle='#2f9a4a';g.fillRect(3.4,2.8,1.2,1.2);S.umtotem=thresh(toSpr(c))}
  // circuito 4: ponte vermelha da praça na Piraí, Univates (totem, painel, Centro Cultural, prédios), Sicredi da Talini
  {const [c,g]=c2(80,26);g.fillStyle='#8a8f96';g.fillRect(4,18,6,8);g.fillRect(70,18,6,8);g.fillStyle='#b8b2a6';g.fillRect(0,22,80,4);
    g.strokeStyle='#b8321f';g.lineWidth=1.6;g.beginPath();g.moveTo(2,18);g.lineTo(78,18);g.moveTo(10,6);g.lineTo(70,6);g.moveTo(2,18);g.lineTo(10,6);g.moveTo(78,18);g.lineTo(70,6);
    for(let x=10;x<70;x+=10){g.moveTo(x,6);g.lineTo(x,18);g.moveTo(x,6);g.lineTo(x+10,18);g.moveTo(x+10,6);g.lineTo(x,18)}g.stroke();
    g.strokeStyle='#8a2414';g.lineWidth=.8;g.beginPath();g.moveTo(2,17);g.lineTo(78,17);g.stroke();S.truss=thresh(toSpr(c))}
  {const [c,g]=c2(12,40);g.fillStyle='#1f4fa8';g.fillRect(2,0,8,38);g.fillStyle='#e8762a';g.fillRect(2,30,8,8);g.fillStyle='#fff';g.font='bold 3.2px sans-serif';
    'UNIVALES'.split('').forEach((ch,k)=>g.fillText(ch,4.6,4+k*3.3));g.fillStyle='#5a5f66';g.fillRect(1,38,10,2);S.utotem=thresh(toSpr(c))}
  {const [c,g]=c2(48,30);g.fillStyle='#4a4f55';g.fillRect(8,14,2,16);g.fillRect(38,14,2,16);g.fillStyle='#1f4fa8';g.fillRect(0,0,48,16);g.fillStyle='#fff';g.font='bold 7px sans-serif';g.fillText('UNIVALES',4,8.5);
    g.font='3.2px sans-serif';g.fillText('ESCOLHER A EDUCAÇÃO TRANSFORMA',3,13.5);g.fillStyle='#e8762a';g.fillRect(0,15,48,1.2);S.uboard=thresh(toSpr(c))}
  {const [c,g]=c2(90,40);g.fillStyle='#a9d0e8';g.fillRect(58,2,22,36);g.fillStyle='#6f8fa8';for(let y=4;y<38;y+=3)g.fillRect(58,y,22,.6);for(let x=58;x<80;x+=4)g.fillRect(x,2,.6,36);
    g.fillStyle='#f2f3f4';g.beginPath();g.moveTo(0,38);g.lineTo(8,16);g.lineTo(30,8);g.lineTo(50,18);g.lineTo(62,12);g.lineTo(62,38);g.closePath();g.fill();
    g.fillStyle='#d6d9dd';g.beginPath();g.moveTo(8,16);g.lineTo(30,8);g.lineTo(26,38);g.lineTo(10,38);g.closePath();g.fill();g.fillStyle='#e4e6e8';g.beginPath();g.moveTo(50,18);g.lineTo(62,12);g.lineTo(62,38);g.lineTo(48,38);g.closePath();g.fill();
    g.fillStyle='#c46a4a';g.fillRect(0,35,90,3);g.fillStyle='#2b3a48';g.fillRect(30,30,16,5);g.fillStyle='#1f4fa8';g.fillRect(80,30,10,8);g.fillStyle='#fff';g.font='bold 2.6px sans-serif';g.fillText('CENTRO',81,33);g.fillText('CULTURAL',80.4,36);S.ccult=thresh(toSpr(c))}
  {const [c,g]=c2(40,18);g.fillStyle='#eef0f0';g.fillRect(2,8,36,10);g.fillStyle='#9fc8c0';g.fillRect(12,9,14,8);g.fillStyle='#5f8a84';for(let x=12;x<26;x+=3.5)g.fillRect(x,9,.6,8);
    g.fillStyle='#dfe2e4';g.beginPath();g.moveTo(0,7);g.quadraticCurveTo(20,0,40,5);g.lineTo(40,7);g.quadraticCurveTo(20,2.5,0,9);g.closePath();g.fill();g.fillStyle='#8a9096';g.fillRect(0,8.6,40,.6);
    g.fillStyle='#d7dccf';g.fillRect(27,9,11,8);g.fillStyle='#3a8a2a';g.font='bold 2.4px sans-serif';g.fillText('cooperativo',27.5,14);g.fillStyle='#3a8a2a';g.fillRect(2,12,8,3);g.fillStyle='#fff';g.font='bold 2.2px sans-serif';g.fillText('SeuCredito',2.6,14.4);S.sicr=thresh(toSpr(c))}
  {const [c,g]=c2(40,34);g.fillStyle='#f4f4f2';g.fillRect(0,2,40,32);g.fillStyle='#2f3a46';for(let y=5;y<30;y+=5)g.fillRect(2,y,36,2.2);g.fillStyle='#d9dcdf';g.fillRect(0,0,40,2.5);g.fillStyle='#c46a3a';g.fillRect(28,2,12,32);
    g.fillStyle='#8a4528';for(let y=5;y<30;y+=5)for(let x=29;x<39;x+=3)g.fillRect(x,y,1.8,2.2);g.fillStyle='#1f4fa8';g.fillRect(3,30,10,3);g.fillStyle='#fff';g.font='bold 2.2px sans-serif';g.fillText('UNIVALES',3.4,32.4);S.ubld=thresh(toSpr(c))}
  // caixa d'água da Desco e chaminé de tijolo
  {const [c,g]=c2(20,64);g.strokeStyle='#9aa0a6';g.lineWidth=1.2;for(const x of[3,17]){g.beginPath();g.moveTo(x,64);g.lineTo(x<10?7:13,20);g.stroke()}for(let y=26;y<64;y+=9){g.beginPath();g.moveTo(4,y+8);g.lineTo(16,y);g.moveTo(16,y+8);g.lineTo(4,y);g.stroke()}
    g.fillStyle='#e8eaec';g.fillRect(2,4,16,16);g.fillStyle='#c9ccd0';g.fillRect(12,4,6,16);g.fillStyle='#d42a2a';g.fillRect(2,9,16,6);g.fillStyle='#fff';g.font='5px sans-serif';g.fillText('Desconto',3,14);g.fillStyle='#9aa0a6';g.fillRect(1,2,18,2);S.wtower=thresh(toSpr(c))}
  {const [c,g]=c2(8,70);g.fillStyle='#9c4a32';g.fillRect(1,0,6,70);g.fillStyle='#7a3826';g.fillRect(5,0,2,70);for(let y=3;y<70;y+=3){g.fillStyle='rgba(0,0,0,.15)';g.fillRect(1,y,6,.5)}g.fillStyle='#5a2a1a';g.fillRect(0,0,8,3);S.chimney=thresh(toSpr(c))}
  art5(S);art6(S);art7(S);
  // silo de inox da Fruki
  {const [c,g]=c2(14,48);for(let x=0;x<14;x++){const t=Math.cos((x/13-.35)*Math.PI*.9);const v=150+90*Math.max(0,t)|0;g.fillStyle=`rgb(${v},${v+4},${v+10})`;g.fillRect(x,6,1,40)}
    g.fillStyle='#b9bfc6';g.beginPath();g.moveTo(0,6);g.lineTo(7,0);g.lineTo(14,6);g.closePath();g.fill();for(let y=12;y<46;y+=7){g.fillStyle='rgba(60,70,80,.35)';g.fillRect(0,y,14,.6)}
    g.fillStyle='#555';g.fillRect(1,46,12,2);S.silo=thresh(toSpr(c))}
  // totem do McDonald's
  {const [c,g]=c2(16,60);g.fillStyle='#d8d8d8';g.fillRect(6.5,14,3,46);g.fillStyle='#d42a2a';g.fillRect(0,0,16,14);g.fillStyle='#ffc72c';g.beginPath();g.ellipse(8,6.6,6,4.6,0,Math.PI,0);g.fill();g.fillRect(2,9,12,3);S.mcm=thresh(toSpr(c))}
  // frentistas do posto abanando a flanela
  for(let fr=0;fr<2;fr++){const [c,g]=c2(12,20);const up=fr===1,skin=['#e8b48a','#c68a5a'][fr];
    g.fillStyle='#d42a2a';g.fillRect(3.5,0,5,1.6);g.fillRect(3,1,6.5,.7);g.fillStyle=skin;g.fillRect(4,1.6,4,3.4);g.fillStyle='#222';g.fillRect(4.6,2.8,.9,.8);g.fillRect(6.5,2.8,.9,.8);
    g.fillStyle='#d42a2a';g.fillRect(3,5,6,7);g.fillStyle='#ffd23f';g.fillRect(3,9.6,6,.9);g.fillStyle='#f4f4f4';g.fillRect(5.4,5,1.2,4);
    g.fillStyle=skin;if(up){g.fillRect(1.4,0,1.6,6);g.fillRect(9,4,1.6,5)}else{g.fillRect(.6,3,1.6,4);g.fillRect(9,4,1.6,5)}
    g.fillStyle='#f4f4f4';if(up){g.fillRect(-1,-1,4,3)}else{g.fillRect(-1.5,1.5,3,4)}
    g.fillStyle='#2f3640';g.fillRect(3,12,2.6,8);g.fillRect(6.4,12,2.6,8);S['fren'+fr]=thresh(toSpr(c))}
  ledArt(S);
  return S}
// painel de LED do Posto Faleiro (esquina da Pasqualini com a Júlio): comerciais inventados, 2 quadros cada
const LEDP=[-271,-228],LEDN=5;
function ledArt(S){const AD=[
   [g=>{g.fillStyle='#c22e25';g.fillRect(0,0,60,32);g.fillStyle='#ffd23f';g.font='bold 10px sans-serif';g.textAlign='center';g.fillText('CUCA',30,13);g.fillText('DA VÓ',30,26)},
    g=>{g.fillStyle='#c22e25';g.fillRect(0,0,60,32);g.fillStyle='#e8a23a';g.fillRect(12,14,36,12);g.fillStyle='#fff3c0';g.fillRect(12,12,36,4);g.fillStyle='#ffffff';g.font='bold 7px sans-serif';g.textAlign='center';g.fillText('QUENTINHA!',30,9)}],
   [g=>{g.fillStyle='#1f6a2e';g.fillRect(0,0,60,32);g.fillStyle='#8a5a32';g.beginPath();g.arc(16,18,8,0,Math.PI);g.lineTo(8,14);g.lineTo(24,14);g.fill();g.fillStyle='#7ed957';g.fillRect(9,13,14,3);g.fillStyle='#c0c0c0';g.fillRect(19,4,2,11);g.fillStyle='#ffffff';g.font='bold 7px sans-serif';g.textAlign='left';g.fillText('CHIMA',28,15);g.fillText('RRÃO',28,25)},
    g=>{g.fillStyle='#1f6a2e';g.fillRect(0,0,60,32);g.fillStyle='#ffd23f';g.font='bold 7px sans-serif';g.textAlign='center';g.fillText('BOM DIA,',30,14);g.fillText('LAJEADO!',30,25)}],
   [g=>{g.fillStyle='#1a1a5a';g.fillRect(0,0,60,32);g.fillStyle='#ffd23f';g.font='bold 8px sans-serif';g.textAlign='center';g.fillText('LAJEADO',30,12);g.fillStyle='#5fd2ff';g.fillText('BIT KART',30,24)},
    g=>{g.fillStyle='#1a1a5a';g.fillRect(0,0,60,32);for(let i=0;i<6;i++){g.fillStyle=i%2?'#ffffff':'#111111';g.fillRect(i*10,0,10,4);g.fillStyle=i%2?'#111111':'#ffffff';g.fillRect(i*10,28,10,4)}g.fillStyle='#ffffff';g.font='bold 7px sans-serif';g.textAlign='center';g.fillText('CAMPEONATO',30,15);g.fillStyle='#ffd23f';g.fillText('2027',30,25)}],
   [g=>{g.fillStyle='#ff7ad9';g.fillRect(0,0,60,32);g.fillStyle='#e8c070';g.beginPath();g.moveTo(10,14);g.lineTo(20,14);g.lineTo(15,29);g.fill();g.fillStyle='#ffffff';g.beginPath();g.arc(15,11,5,0,7);g.fill();g.fillStyle='#5a2a6a';g.font='bold 7px sans-serif';g.textAlign='left';g.fillText('SORVE',25,15);g.fillText('TERIA',25,25)},
    g=>{g.fillStyle='#ff7ad9';g.fillRect(0,0,60,32);g.fillStyle='#5a2a6a';g.font='bold 8px sans-serif';g.textAlign='center';g.fillText('2 BOLAS',30,14);g.fillStyle='#ffffff';g.fillStyle='#5a2a6a';g.fillText('R$ 9,90',30,26)}],
   [g=>{g.fillStyle='#0d2a4a';g.fillRect(0,0,60,32);g.fillStyle='#5fd2ff';g.font='bold 7px sans-serif';g.textAlign='center';g.fillText('DIRIJA COM',30,14);g.fillText('CUIDADO',30,25)},
    g=>{g.fillStyle='#0d2a4a';g.fillRect(0,0,60,32);g.fillStyle='#ffd23f';g.font='bold 8px sans-serif';g.textAlign='center';g.fillText('BOA',30,13);g.fillText('CORRIDA!',30,25)}]];
  const lo=cnv(60,32),lg=lo.getContext('2d');S.ledC=[];
  AD.forEach((fr,a)=>fr.forEach((draw,f)=>{lg.clearRect(0,0,60,32);lg.textBaseline='alphabetic';draw(lg);const d=lg.getImageData(0,0,60,32).data;
    const c=cnv(128,192),g=c.getContext('2d');
    // poste e moldura
    g.fillStyle='#3a3f46';g.fillRect(58,70,12,122);g.fillStyle='#565c64';g.fillRect(58,70,3,122);g.fillStyle='#2a2e33';g.fillRect(50,186,28,6);
    g.fillStyle='#16181c';g.fillRect(0,0,128,72);g.fillStyle='#2c3036';g.fillRect(0,0,128,2);
    const s=toSpr(c);let R=0,G=0,B=0;
    // LEDs: cada ponto 2x2 com uma linha mais escura (cara de painel)
    for(let y=0;y<32;y++)for(let x=0;x<60;x++){const k=(y*60+x)*4;let r=d[k],gg=d[k+1],b=d[k+2];R+=r;G+=gg;B+=b;
      for(let yy=0;yy<2;yy++)for(let xx=0;xx<2;xx++){const m=(yy&&xx)?.55:(yy||xx)?.8:1;s.px[(4+y*2+yy)*128+4+x*2+xx]=(0xfe<<24|((b*m)|0)<<16|((gg*m)|0)<<8|((r*m)|0))>>>0}}
    for(let i=0;i<s.px.length;i++){const a=s.px[i]>>>24;if(a===0xfe)continue;s.px[i]=a<128?0:(s.px[i]|0xff000000)>>>0}
    s.avg=[R/1920,G/1920,B/1920];S['led'+(a*2+f)]=s}));
  S.ledN=AD.length}

// ícones do HUD (canvas normais)
function icon(kind){const c=cnv(16,16),g=c.getContext('2d');
  if(kind===1){g.fillStyle='#3b2416';g.fillRect(4,5,8,10);g.fillStyle='#6b4528';g.fillRect(5,6,6,8);g.fillStyle='#4c9a2a';g.fillRect(5,5,6,3);g.fillStyle='#c0c0c0';g.fillRect(9,0,2,7);g.fillRect(9,0,4,1)}
  if(kind===2){g.fillStyle='#f08a12';g.beginPath();g.ellipse(8,9,7,4.5,0,0,7);g.fill();g.fillStyle='#ffb63d';g.fillRect(3,7,6,2);g.fillStyle='#3a8a2a';g.fillRect(7,3,4,3)}
  if(kind===3){g.fillStyle='#7a3e14';g.beginPath();g.ellipse(8,8,4.5,6,0,0,7);g.fill();g.fillStyle='#b8692b';g.fillRect(6,5,2,4)}
  return c}
