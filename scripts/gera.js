// Pinta as fachadas do Kart (facCol do game.js) em folhas de textura para o mundo 3D.
// node scripts/gera.js 1 2 3 ...   (circuitos 1 a 7; sem número faz todos)
// Sai em pistas/cN/: folhaK.webp e fachadas.json ({h: conferência, f: [folha,x,y,larg,alt] por parede, c: cor média})
const fs = require('fs'), path = require('path'), sharp = require('sharp'), OUT = path.join(__dirname, '../pistas');
const NOPAR = `(()=>{
const LS=[FAC,FARF],P=[];for(let i=0;i<N;i+=2)P.push(TX[i],TY[i]);
const el=f=>{if(f.el===undefined){const E=f.eid!==undefined?EDG[f.eid]:null;if(E&&E.sg.length&&E.pc.length>1){let m=1e9;for(const p of E.pc)m=Math.min(m,elo((p.x1+p.x2)/2,(p.y1+p.y2)/2));for(const p of E.pc)p.el=m}else f.el=elo((f.x1+f.x2)/2,(f.y1+f.y2)/2)}};
let hs=0;const rects=[],F=[],SG=[];
LS.forEach((A,far)=>A.forEach((f,i)=>{hs=(Math.imul(hs,31)+Math.round((f.x1+f.y2*3+f.zt*7)*10))|0;
  const mx=(f.x1+f.x2)/2,my=(f.y1+f.y2)/2,w=Math.hypot(f.x2-f.x1,f.y2-f.y1),h=f.zt-f.zb,R=far?(CTB?620:2500):300;let d=1e9;
  for(let k=0;k<P.length;k+=2){const dx=P[k]-mx,dy=P[k+1]-my;if(f.nx!==undefined&&dx*f.nx+dy*f.ny<-1)continue;const q=dx*dx+dy*dy;if(q<d)d=q}d=Math.sqrt(d);d=Math.max(1,d-w/2);
  const q={f,w,h,dd:d};F.push(q);if(d>R||w<.01||h<=0)return;
  let den=f.k===2?26:f.sigs&&d<60?(f.q3?(h>20?13:h>12?17:21):16):d<22?(h>24?8:12):d<50?(h>24?6:8):d<110?4.5:2.2;den*=__DEN;
  den=Math.min(den,1400/Math.max(w,h));q.pw=Math.max(2,Math.round(w*den));q.ph=Math.max(3,Math.round(h*den));rects.push(q);
  if(f.sigs&&!f.k&&f.nx!==undefined&&d<90)f.sigs.forEach(g=>{const a=Math.max(g.ua,f.u0),b=Math.min(g.ub,f.u1),z0=Math.max(g.z0,f.zb),z1=Math.min(g.z1,f.zt),A=b-a,B=z1-z0;if(A<.3||B<.2||A*B>w*h*.55||B>4)return;const e=Math.min(d<35?44:24,1000/A,220/B),t={f,w:A,h:B,g,ua:a,ub:b,z0,z1,i:F.length-1,pw:Math.max(4,Math.round(A*e)),ph:Math.max(4,Math.round(B*e))};rects.push(t);SG.push(t)})}));
// ----- volume das fachadas do circuito do centro -----
const VOL=!!CIR.centro,CM=v=>Math.round(v*100);
// junta os recuos e saliências da parede e devolve os pedaços: f = frentes [u0,u1,z0,z1,prof], v = laterais [u,z0,z1,d0,d1], h = topos [z,u0,u1,d0,d1] (cm)
function volume(q,px,furo){const f=q.f;if(f.k||f.tr||f.far||furo||f.nx===undefined||q.dd>75||q.w<1.2||q.h<1.6)return null;const U0=f.u0,U1=f.u1,Z0=f.zb,Z1=f.zt,R=[];let arte=false;
  if(f.sigs)for(const g of f.sigs){const d=typeof Q3D!=='undefined'&&Q3D[g.n];if(!d||g.ub-g.ua<(U1-U0)*.6)continue;arte=true;const e=(g.ub-g.ua)/d.W,k=(g.z1-g.z0)/d.H;for(const[x,z,a,b,p]of d.r){const u=g.flip?g.ub-(x+a)*e:g.ua+x*e;R.push([u,g.z0+z*k,u+a*e,g.z0+(z+b)*k,p])}}
  if(!arte&&q.dd>38)return null;if(!arte){// parede sem pintura própria: acha as janelas pelo vidro marcado na textura
    const W=q.pw,H=q.ph,V=new Uint8Array(W*H),m=(i,j)=>{const a=px[(j*W+i)*4+3];return a===144||a===208};R.push([U0,Z1-.22,U1,Z1,.15]);
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){if(V[j*W+i]||!m(i,j))continue;const p=[[i,j]];V[j*W+i]=1;let a=i,b=i,c=j,d=j,n=0;while(p.length){const[x,y]=p.pop();n++;if(x<a)a=x;if(x>b)b=x;if(y<c)c=y;if(y>d)d=y;for(const[X,Y]of[[x+1,y],[x-1,y],[x,y+1],[x,y-1],[x+2,y],[x,y+2]])if(X>=0&&Y>=0&&X<W&&Y<H&&!V[Y*W+X]&&m(X,Y)){V[Y*W+X]=1;p.push([X,Y])}}
      const A=(b-a+1)/W*q.w,B=(d-c+1)/H*q.h;if(A<.35||B<.35||n<(b-a+1)*(d-c+1)*.6)continue;const u=U0+a/W*(U1-U0),z=Z1-(d+1)/H*(Z1-Z0);R.push([u,z,u+A*(U1-U0)/q.w,z+B,B>1.9&&z-Z0<1?-.3:-.18]);if(q.dd<22&&z-Z0>.8&&A<4)R.push([u-.08,z-.13,u+A+.08,z-.01,.12])}}
  if(!R.length)return null;const lim=(v,a,b)=>Math.max(a,Math.min(b,v)),X=[U0,U1],Z=[Z0,Z1],Q=[];for(const r of R){const s=[lim(r[0],U0,U1),lim(r[1],Z0,Z1),lim(r[2],U0,U1),lim(r[3],Z0,Z1),r[4]];if(s[2]-s[0]<.05||s[3]-s[1]<.05)continue;Q.push(s);X.push(s[0],s[2]);Z.push(s[1],s[3])}
  const un=A=>{A.sort((a,b)=>a-b);const o=[A[0]];for(const v of A)if(v-o[o.length-1]>.035)o.push(v);o[o.length-1]=A[A.length-1];return o},xs=un(X),zs=un(Z),nx=xs.length-1,nz=zs.length-1;if(nx<1||nz<1||nx*nz>60000)return null;const G=new Float32Array(nx*nz);
  for(let j=0;j<nz;j++){const z=(zs[j]+zs[j+1])/2;for(let i=0;i<nx;i++){const u=(xs[i]+xs[i+1])/2;let d=0;for(const r of Q)if(u>r[0]&&u<r[2]&&z>r[1]&&z<r[3])d=r[4];G[j*nx+i]=d}}
  const at=(i,j)=>i<0||j<0||i>=nx||j>=nz?0:G[j*nx+i],fr=[],ve=[],ho=[],us=new Uint8Array(nx*nz);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){if(us[j*nx+i])continue;const d=G[j*nx+i];let b=i;while(b+1<nx&&!us[j*nx+b+1]&&G[j*nx+b+1]===d)b++;let c=j;L:while(c+1<nz){for(let k=i;k<=b;k++)if(us[(c+1)*nx+k]||G[(c+1)*nx+k]!==d)break L;c++}for(let y=j;y<=c;y++)for(let k=i;k<=b;k++)us[y*nx+k]=1;fr.push(CM(xs[i]),CM(xs[b+1]),CM(zs[j]),CM(zs[c+1]),CM(d))}
  for(let i=0;i<=nx;i++)for(let j=0;j<nz;j++){const a=at(i-1,j),b=at(i,j);if(Math.abs(a-b)<.05)continue;let c=j;while(c+1<nz&&at(i-1,c+1)===a&&at(i,c+1)===b)c++;ve.push(CM(xs[i]),CM(zs[j]),CM(zs[c+1]),CM(a),CM(b));j=c}
  for(let j=1;j<=nz;j++)for(let i=0;i<nx;i++){const a=at(i,j-1),b=at(i,j);if(Math.abs(a-b)<.05)continue;let c=i;while(c+1<nx&&at(c+1,j-1)===a&&at(c+1,j)===b)c++;ho.push(CM(zs[j]),CM(xs[i]),CM(xs[c+1]),CM(a),CM(b));i=c}
  q.gd={xs,zs,nx,nz,G};nqd+=(fr.length+ve.length+ho.length)/5;return[fr,ve,ho]}
let nqd=0;
// escurece a tinta embaixo do que é saliente e nas bordas do que é fundo, como a sombra do sol alto
function sombra(q,px){const{xs,zs,nx,nz,G}=q.gd,W=q.pw,H=q.ph,f=q.f,D=new Float32Array(W*H),cx=new Int32Array(W),cz=new Int32Array(H);let k=0;for(let i=0;i<W;i++){const u=f.u0+(i+.5)/W*(f.u1-f.u0);while(k<nx-1&&u>xs[k+1])k++;cx[i]=k}k=0;for(let j=H-1;j>=0;j--){const z=f.zt-(j+.5)/H*(f.zt-f.zb);while(k<nz-1&&z>zs[k+1])k++;cz[j]=k}
  for(let j=0;j<H;j++)for(let i=0;i<W;i++)D[j*W+i]=G[cz[j]*nx+cx[i]];const mz=q.h/H,mx=q.w/W,nj=Math.ceil(.62/mz),ni=Math.ceil(.34/mx),sj=Math.max(1,nj/14|0),si=Math.max(1,ni/8|0);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const d=D[j*W+i];let s=0;for(let t=1;t<=nj&&j-t>=0;t+=sj){const h=D[(j-t)*W+i]-d;if(h>.04){const v=h*1.9-t*mz;if(v>-.06)s=Math.max(s,Math.min(1,(v+.06)/.12));}}let e=0;for(let t=1;t<=ni;t+=si){const a=i-t>=0?D[j*W+i-t]-d:0,b=i+t<W?D[j*W+i+t]-d:0;if(a>.04)e=Math.max(e,Math.min(1,(a*1.1-t*mx+.05)/.12));if(b>.04)e=Math.max(e,.55*Math.min(1,(b*.7-t*mx+.05)/.12))}
    let m=(1-.46*s)*(1-.24*e);if(d>.04&&j>0&&D[(j-1)*W+i]<d-.04)m*=1.14;if(d>.04&&j<H-1&&D[(j+1)*W+i]<d-.04)m*=.84;if(m===1)continue;const o=(j*W+i)*4;px[o]*=m;px[o+1]*=m;px[o+2]*=m}}
const PG=2048,GT=2,CEL=400,cel=new Map(),pages=[];// folhas por região da cidade: o jogo só carrega as que estão perto da câmera
for(const q of rects){const f=q.f,k=Math.floor((f.x1+f.x2)/2/CEL)*1000+Math.floor((f.y1+f.y2)/2/CEL);if(!cel.has(k))cel.set(k,[]);cel.get(k).push(q)}
for(const R of cel.values()){R.sort((a,b)=>b.ph-a.ph);const pp=[],shelves=[];
for(const q of R){const W=q.pw+2*GT,H=q.ph+2*GT;let s=null;for(const t of shelves)if(t.x+W<=PG&&t.h>=H&&(t.h<=H*1.2+6||R.length<200)){s=t;break}if(!s){let p=pp.find(p=>p.y+H<=PG);if(!p){p={y:0,i:pages.length};pages.push(p);pp.push(p)}s={x:0,y:p.y,h:H,p:p.i};p.y+=H;shelves.push(s)}q.p=s.p;q.x=s.x+GT;q.y=s.y+GT;s.x+=W}}
const buf=pages.map(p=>new Uint8ClampedArray(PG*(p.y=Math.min(PG,Math.ceil(p.y/32)*32))*4));const SS=[[.25,.25],[.75,.75],[.75,.25],[.25,.75]];
for(const q of rects){const f=q.f,o=buf[q.p],lit=f.lit;f.lit=1;const uA=q.g?q.ua:f.k===2?0:f.u0,uB=q.g?q.ub:f.k===2?1:f.u1,zt=q.g?q.z1:f.zt,zb=q.g?q.z0:f.zb;let S=[0,0,0,0];
  const px=new Uint8ClampedArray(q.pw*q.ph*4);
  for(let j=0;j<q.ph;j++)for(let i=0;i<q.pw;i++){let r=0,g=0,b=0,n=0,l=0,v=0;const m=q.pw*q.ph>400000?1:q.pw*q.ph>60000?2:4;for(let t=0;t<m;t++){const c=facCol(f,uA+(i+(m>1?SS[t][0]:.5))/q.pw*(uB-uA),zt-(j+(m>1?SS[t][1]:.5))/q.ph*(zt-zb));if(!c)continue;r+=c&255;g+=c>>8&255;b+=c>>16&255;n++;if((c>>>24)===0xfe)l++;else if((c>>>24)===0xfd)v++}
    const k=(j*q.pw+i)*4;if(n*2>=m&&n){px[k]=r/n;px[k+1]=g/n;px[k+2]=b/n;px[k+3]=l*2>m?144:v*2>m?208:255;S[0]+=r/n;S[1]+=g/n;S[2]+=b/n;S[3]++}}
  if(!q.g&&VOL&&!q.furo0){const rel=volume(q,px,S[3]<q.pw*q.ph);if(rel){q.rv=rel;sombra(q,px)}}
  q.c=S[3]?(Math.round(S[0]/S[3])<<16|Math.round(S[1]/S[3])<<8|Math.round(S[2]/S[3])):0;q.furo=S[3]<q.pw*q.ph;
  for(let j=-GT;j<q.ph+GT;j++){const jj=Math.max(0,Math.min(q.ph-1,j));for(let i=-GT;i<q.pw+GT;i++){const k=(jj*q.pw+Math.max(0,Math.min(q.pw-1,i)))*4,z=((q.y+j)*PG+q.x+i)*4;o[z]=px[k];o[z+1]=px[k+1];o[z+2]=px[k+2];o[z+3]=px[k+3]}}f.lit=lit}
const RV=F.map(q=>q.rv||0);const img=buf.map((o,i)=>{const c=document.createElement('canvas');c.width=PG;c.height=pages[i].y;c.getContext('2d').putImageData(new ImageData(o,PG,pages[i].y),0,0);return c.toDataURL()});
return {h:hs,n:FAC.length,img,alt:pages.map(p=>p.y),f:F.flatMap(q=>q.p===undefined?[-1]:[q.p+(q.furo?1000:0),q.x,q.y,q.pw,q.ph]),r:RV.some(v=>v)?RV:undefined,s:SG.map(q=>[q.i,q.p,q.x,q.y,q.pw,q.ph,...[q.ua,q.ub,q.z0,q.z1].map(v=>Math.round(v*100)/100)]),stat:{quads:nqd,sig:SG.length,rects:rects.length,pg:pages.length,mb:pages.reduce((a,p)=>a+p.y*PG*4/1e6,0)}}})()`;
(async () => {
  const quais = process.argv.slice(2).map(Number).filter(Boolean), { b, p } = await require('./abre')(+(process.env.PT || 8123));
  for (const n of quais.length ? quais : [1, 2, 3, 4, 5, 6, 7]) {
    const t0 = Date.now(), r = await p.evaluate(async ([n, s]) => { window.__ci = n - 1; await __ev('loadCircuit(__ci)'); return __ev(s); }, [n, NOPAR.replace('__DEN', process.env.DEN || '1')]);
    const d = path.join(OUT, 'c' + n); fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true }); let kb = 0;
    for (let i = 0; i < r.img.length; i++) { const f = path.join(d, `folha${i}.webp`); await sharp(Buffer.from(r.img[i].split(',')[1], 'base64')).webp({ quality: 80, alphaQuality: 100, effort: 5 }).toFile(f); kb += fs.statSync(f).size / 1024; }
    fs.writeFileSync(path.join(d, 'fachadas.json'), JSON.stringify({ z: require('zlib').deflateSync(JSON.stringify({ h: r.h, n: r.n, alt: r.alt, f: r.f, s: r.s, r: r.r }), { level: 9 }).toString('base64') }));
    console.log('circuito', n, r.stat, r.h, Math.round(kb) + ' KB', (Date.now() - t0) / 1000 + ' s');
  }
  await b.close(); process.exit();
})();
