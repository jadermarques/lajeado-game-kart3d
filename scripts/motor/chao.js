// Chão pintado em blocos (ruas, calçadas, faixas, gramados). O mundo 3D usa este desenho no piso.
// ---------------------------------------------------------------- textura do chão (Mode 7), em blocos de 256 px só perto da pista
let TL,TCW,TCH,TW,TH,BX0,BY0,GROUND;const TSZ=256;
const ROADW={motorway:16,trunk:14,primary:13,secondary:12,tertiary:10,residential:8,unclassified:8,living_street:7,service:5};
const bbox=q=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let i=0;i<q.length;i+=2){a=Math.min(a,q[i]);c=Math.max(c,q[i]);b=Math.min(b,q[i+1]);d=Math.max(d,q[i+1])}return[a,b,c,d]};
function buildTexture(){
  RES=CIR.res*RS;[BX0,,BY0]=D.box;const bx1=D.box[1],by1=D.box[3];TW=Math.ceil((bx1-BX0)*RES);TH=Math.ceil((by1-BY0)*RES);
  TCW=Math.ceil(TW/TSZ);TCH=Math.ceil(TH/TSZ);TL=new Array(TCW*TCH).fill(null);
  const need=new Uint8Array(TCW*TCH);
  for(let i=0;i<N;i+=2){const x=(TX[i]-BX0)*RES,y=(TY[i]-BY0)*RES,r=(humpNear(i*DS)?520:CIR.tex)*RES;
    for(let ty=Math.max(0,(y-r)/TSZ|0);ty<=Math.min(TCH-1,(y+r)/TSZ|0);ty++)for(let tx=Math.max(0,(x-r)/TSZ|0);tx<=Math.min(TCW-1,(x+r)/TSZ|0);tx++)need[ty*TCW+tx]=1}
  const rd=D.roads.filter(r=>ROADW[r[0]]).map(r=>[r,bbox(r[2])]);const wat=(D.water||[]).map(q=>[q,bbox(q)]);
  const roofs=['#b0553a','#c46a45','#8e8e8e','#a3a3a0','#d9d2c2','#9c4a32','#7d7f86','#c9b38a'];
  const polys=[...D.blds.map(b=>b[1]),...D.b3.map((b,k)=>CIR.drop&&CIR.drop.includes(k)?[-9999,-9999,-9998,-9999,-9998,-9998]:b[3])].map((q,k)=>[q,bbox(q),k]);
  const c=cnv(TSZ,TSZ),g=c.getContext('2d',{willReadFrequently:true});
  const SP=[],SL=[];for(let i=0;i<N;i++){const p=ptAt(i*DS,0);SP.push(p)}
  for(let t=0;t<TCW*TCH;t++){if(!need[t])continue;const tx=t%TCW,ty=t/TCW|0;
    const wx0=BX0+tx*TSZ/RES,wy0=BY0+ty*TSZ/RES,wx1=wx0+TSZ/RES,wy1=wy0+TSZ/RES;
    const inb=(b,m)=>b[2]>=wx0-m&&b[0]<=wx1+m&&b[3]>=wy0-m&&b[1]<=wy1+m;
    const near=(i,m)=>{const x=TX[i],y=TY[i];return x>=wx0-m&&x<=wx1+m&&y>=wy0-m&&y<=wy1+m};
    seed=1000+t*7919;
    g.setTransform(1,0,0,1,0,0);g.fillStyle='#5f8f45';g.fillRect(0,0,TSZ,TSZ);
    for(let k=0;k<800;k++){g.fillStyle=['#55833e','#6a9a4c','#4f7a39','#73a253'][k&3];g.fillRect(rnd()*TSZ|0,rnd()*TSZ|0,3+rnd()*4|0,3+rnd()*4|0)}
    g.setTransform(RES,0,0,RES,-wx0*RES,-wy0*RES);g.lineJoin='round';g.lineCap='round';
    const line=(q,w,col,dash)=>{g.beginPath();g.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)g.lineTo(q[i],q[i+1]);g.lineWidth=w;g.strokeStyle=col;g.setLineDash(dash||[]);g.stroke();g.setLineDash([])};
    for(const [q,b] of wat)if(inb(b,2)){g.beginPath();g.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)g.lineTo(q[i],q[i+1]);g.closePath();g.fillStyle=CIR.parque?'#5b5f3a':'#3f86b8';g.fill();g.save();g.clip();g.fillStyle='#9fd0ea';for(let k=0;k<260;k++)g.fillRect(wx0+rnd()*(wx1-wx0),wy0+rnd()*(wy1-wy0),2+rnd()*3,.25);g.restore()}
    for(const [r,b] of rd)if(inb(b,12))line(r[2],ROADW[r[0]]+5,'#b9b2a3');
    for(const [r,b] of rd)if(inb(b,12))line(r[2],ROADW[r[0]],'#4d4f55');
    const poly=(q,o)=>{g.beginPath();g.moveTo(q[0]+o,q[1]+o);for(let i=2;i<q.length;i+=2)g.lineTo(q[i]+o,q[i+1]+o);g.closePath()};
    for(const [q,b] of polys)if(inb(b,3)){poly(q,1.6);g.fillStyle='rgba(20,30,20,.45)';g.fill()}
    for(const [q,b,k] of polys)if(inb(b,1)){poly(q,0);const b3=D.b3[k-D.blds.length];g.fillStyle=b3&&b3[2]==='Posto Valeiro'?'#bdb9b1':roofs[(k*7)%roofs.length];g.fill();g.lineWidth=.5;g.strokeStyle='#3b3631';g.stroke()}
    // pista com a largura real de cada trecho
    const quad=(i,dl,dr,col)=>{const j=(i+1)%N,s=i*DS,a=ptAt(s,dl(i)),b=ptAt(s,dr(i)),c2=ptAt(s+DS,dr(j)),e=ptAt(s+DS,dl(j));g.fillStyle=col;g.strokeStyle=col;g.lineWidth=.12;
      g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c2[0],c2[1]);g.lineTo(e[0],e[1]);g.closePath();g.fill();g.stroke()};
    const ids=[];for(let i=0;i<(P2P?N-1:N);i++)if(near(i,40)&&!CORTE(i))ids.push(i);
    const sideCol=T=>T===4?'#6f9a52':T===3?'#8a8f86':'#cfc6b2';
    for(const i of ids){quad(i,i=>-WLA[i]-.3,()=>0,sideCol(TLA[i]));quad(i,()=>0,i=>WRA[i]+.3,sideCol(TRA[i]))}
    for(const i of ids){for(const sd of[-1,1]){if((sd>0?TRA[i]:TLA[i])>=3)continue;const w=sd>0?WRA[i]:WLA[i];for(let d=HWA[i]+.6;d<w;d+=1.2){const q=ptAt(i*DS+(d*3%2),sd*d);g.fillStyle='#c2b9a5';g.fillRect(q[0]-.05,q[1]-.05,.12,.12)}}}
    const runs=[];for(const i of ids){const r=runs[runs.length-1];if(r&&r[r.length-1]===i-1)r.push(i);else runs.push([i])}
    const strip=(r,e,col)=>{g.beginPath();for(let k=0;k<=r.length;k++){const i=k<r.length?r[k]:r[k-1]+1,j=i%N,a=ptAt(i*DS,-HWA[j]-e);k?g.lineTo(a[0],a[1]):g.moveTo(a[0],a[1])}for(let k=r.length;k>=0;k--){const i=k<r.length?r[k]:r[k-1]+1,j=i%N,a=ptAt(i*DS,HWA[j]+e);g.lineTo(a[0],a[1])}g.closePath();g.fillStyle=col;g.fill()};
    for(const r of runs)strip(r,.25,'#ece7da');for(const r of runs)strip(r,0,'#56585e');
    if(CIR.cobble)for(const i of ids){const s0=i*DS;if(!CIR.cobble.some(([a,b])=>s0>=a&&s0<b))continue;quad(i,i=>-HWA[i],i=>HWA[i],'#6e6a63');
      for(let k=0;k<26;k++){const q=ptAt(s0+rnd()*DS,(rnd()*2-1)*HWA[i]);g.fillStyle=['#5f5b55','#7d786f','#57534d','#857f75'][k&3];g.fillRect(q[0]-.2,q[1]-.2,.38,.38)}}
    if(CIR.gravel){const GR=[['#93857a','#9d8f83','#887b70','#a5988b','#7c7066'],['#a5775a','#ae7f61','#99704f','#b78a6c','#8d644a'],['#d9c391','#e3cf9f','#cdb680','#ead9ad','#c4ac76']],gk=i=>{const s0=i*DS;for(const q of CIR.gravel)if(s0>=q[0]&&s0<q[1])return q;return null};
      for(const i of ids){const q=gk(i);if(!q||!q[3])continue;quad(i,i=>-HWA[i]-q[3],i=>HWA[i]+q[3],'#4c5a2e');for(let k=0;k<44;k++){const d=HWA[i]+.2+rnd()*q[3],p=ptAt(i*DS+rnd()*DS,k&1?d:-d);g.fillStyle=['#5d5a30','#3e4d26','#6e5a38','#48622e','#7a6a40'][k%5];g.fillRect(p[0]-.3,p[1]-.2,.7,.5)}}
      for(const i of ids){const q=gk(i);if(!q)continue;const c=GR[q[2]|0]||GR[1];quad(i,i=>-HWA[i]-.3,i=>HWA[i]+.3,c[0]);for(const o of[-1.45,1.45])quad(i,()=>o-.42,()=>o+.42,c[2]);
        for(let k=0;k<30;k++){const p=ptAt(i*DS+rnd()*DS,(rnd()*2-1)*HWA[i]);g.fillStyle=c[1+(k&3)];g.fillRect(p[0]-.2,p[1]-.2,.45,.35)}
        for(let k=0;k<3;k++){const e=rnd()*2-1,p=ptAt(i*DS+rnd()*DS,Math.sign(e)*Math.pow(Math.abs(e),.55)*HWA[i]);g.fillStyle='#5c5049';g.fillRect(p[0]-.2,p[1]-.1,.6,.55);g.fillStyle=['#c2b6a8','#b4a698','#9c8f82'][(i+k)%3];g.fillRect(p[0]-.2,p[1]-.2,.5,.45)}}}
    if(CIR.zebra)for(const zs of CIR.zebra){const i=idxOf(zs);if(!near(i,12))continue;const hw=HWA[i];for(let d=-hw+.3;d<hw-.2;d+=.9){const a=ptAt(zs-1.6,d),b=ptAt(zs-1.6,d+.5),c=ptAt(zs+1.6,d+.5),e=ptAt(zs+1.6,d);g.fillStyle='#efefe8';g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c[0],c[1]);g.lineTo(e[0],e[1]);g.closePath();g.fill()}}
    for(const i of ids){if(i%4)continue;const a=ptAt(i*DS,((i*7919%1000)/1000-.5)*2*HWA[i]);g.fillStyle='#4a4c51';g.fillRect(a[0],a[1],.4,.4)}
    const inW=j=>CIR.wood&&CIR.wood.some(([a,b])=>j*DS>=a&&j*DS<=b);
    // tabuleiro de madeira da Ponte de Ferro: dormentes atravessados e as duas trilhas de tábuas compridas
    if(CIR.wood)for(const i of ids){if(!inW(i))continue;const s0=i*DS;quad(i,i=>-HWA[i]-.5,i=>HWA[i]+.5,'#3a3532');for(let k=0;k<5;k++){const a=ptAt(s0+k*.4,-HWA[i]-.4),b=ptAt(s0+k*.4,HWA[i]+.4);line([a[0],a[1],b[0],b[1]],.3,['#8a7f74','#7a7066','#94897d','#6f665d'][(i*3+k*7)&3])}
      for(const c0 of[-1.5,1.5])for(let k=-2;k<=2;k++){const d=c0+k*.38,a=ptAt(s0,d),b=ptAt(s0+DS,d);line([a[0],a[1],b[0],b[1]],.33,['#a89c8e','#9a8e81','#b3a798'][((i>>2)+k+9)%3])}}
    const offLine=(fn,cond,w,col,dash)=>{let q=[];const flush=()=>{if(q.length>3)line(q,w,col,dash);q=[]};for(let i=0;i<=(P2P?N-1:N);i++){const j=i%N;if(DVC&&i&&DVC[i-1])flush();if(!cond(j)||!near(j,30)||(CIR.wood&&inW(j))||(CIR.gravel&&CIR.gravel.some(([a,b])=>j*DS>=a&&j*DS<=b))){flush();continue}const p=ptAt(i*DS,fn(j));q.push(p[0],p[1])}flush()};
    const wide=i=>CIR.hw2?HWA[i]>6.5:HWA[i]>5.6,two=i=>CIR.hw2&&HWA[i]>4.4&&HWA[i]<=6.5;
    const LW=CIR.hw2?.36:.18,DSH=CIR.hw2?[4,8]:[3,6];offLine(i=>-HWA[i]/3,wide,LW,'#f2f2f2',DSH);offLine(i=>HWA[i]/3,wide,LW,'#f2f2f2',DSH);offLine(()=>0,two,LW,'#f2f2f2',DSH);
    offLine(()=>0,i=>!wide(i)&&!two(i)&&!CIR.hw2,.18,'#f2c230',[3,5]);
    offLine(i=>-HWA[i]+.45,()=>true,LW,CIR.hw2?'#f2c230':'#f0f0f0');offLine(i=>HWA[i]-.45,()=>true,LW,'#f0f0f0');
    if(CIR.hump)for(const r of runs){const q=r.filter(i=>{if(humpAt(i*DS)<1)return false;for(let j=0;j<N;j+=3){const di=dixN(i,j);if(di>60&&humpAt(j*DS)<1&&Math.hypot(TX[i]-TX[j],TY[i]-TY[j])<13)return true}return false});
      if(q.length>1){const rr=[];for(const i of q){const l=rr[rr.length-1];if(l&&l[l.length-1]===i-1)l.push(i);else rr.push([i])}for(const l of rr)strip(l,0,'#56585e')}}
    // zebras nas curvas
    for(const i of ids){if(Math.abs(K[i])<1/45||onGrv(i*DS))continue;const s=i*DS,h=HWA[i],h2=HWA[(i+1)%N];
      for(const sd of[-1,1]){const a=ptAt(s,sd*(h-.1)),b=ptAt(s,sd*(h+1.1)),c2=ptAt(s+DS,sd*(h2+1.1)),e=ptAt(s+DS,sd*(h2-.1));
        g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c2[0],c2[1]);g.lineTo(e[0],e[1]);g.fillStyle=(i&1)?'#e33b2e':'#f4f4f4';g.fill()}}
    if(P2P&&near(idxOf(D.fin),60)){const h=HWA[idxOf(D.fin)],n=Math.round(2*h),w=2*h/n;for(let r=0;r<4;r++)for(let k=0;k<n;k++){const d=-h+k*w,a=ptAt(D.fin+r,d),b=ptAt(D.fin+r,d+w),c2=ptAt(D.fin+r+1,d+w),e=ptAt(D.fin+r+1,d);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c2[0],c2[1]);g.lineTo(e[0],e[1]);g.fillStyle=(r+k)&1?'#111':'#fafafa';g.fill()}}
    // largada quadriculada e grid
    if(near(idxOf(S0),60)){const h=HWA[idxOf(S0)],n=Math.round(2*h),w=2*h/n;for(let r=0;r<2;r++)for(let k=0;k<n;k++){const d=-h+k*w;const a=ptAt(S0+r,d),b=ptAt(S0+r,d+w),c2=ptAt(S0+r+1,d+w),e=ptAt(S0+r+1,d);
      g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c2[0],c2[1]);g.lineTo(e[0],e[1]);g.fillStyle=(r+k)&1?'#111':'#fafafa';g.fill()}
      for(let q=0;q<8;q++){const s=S0-8-q*7,d=gridD(q);const a=ptAt(s,d-1.2),b=ptAt(s,d+1.2);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineWidth=.3;g.strokeStyle='#fff';g.stroke()}
      const p=ptAt(S0+18,0);g.save();g.translate(p[0],p[1]);g.rotate(p[2]+Math.PI/2);g.font='bold 3px sans-serif';g.textAlign='center';g.fillStyle='rgba(255,210,63,.85)';g.fillText('LAJEADO',0,0);g.restore()}
    TL[t]=new Uint32Array(g.getImageData(0,0,TSZ,TSZ).data.buffer)}
  GROUND=hex('#5f8f45')}
const gridD=q=>{const i=idxOf(S0-6-q*7);return (q&1?1:-1)*Math.min(2.6,HWA[i]-1.6)};

