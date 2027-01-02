// Desenho do kart e dos pilotos no painel.
function kartModel(ch){const B=[],box=(x0,x1,y0,y1,z0,z1,col)=>B.push({t:0,x0,x1,y0,y1,z0,z1,c:hex(col)}),sph=(x,y,z,r,col,sx=1,sy=1,sz=1)=>B.push({t:1,x,y,z,r,c:hex(col),sx,sy,sz});
  const kc=ch.kart,dk=x=>'#'+[1,3,5].map(i=>Math.floor(parseInt(x.slice(i,i+2),16)*.6).toString(16).padStart(2,'0')).join('');
  box(-.8,.75,-.48,.48,.12,.32,kc);box(.5,1,-.36,.36,.1,.28,dk(kc));box(-.45,.35,-.66,-.46,.1,.3,kc);box(-.45,.35,.46,.66,.1,.3,kc);
  box(-.98,-.72,-.34,.34,.2,.46,'#8a8a90');box(-1.02,-.94,-.22,-.12,.3,.38,'#ccc');box(-1.02,-.94,.12,.22,.3,.38,'#ccc');
  box(.62,.92,-.68,-.48,0,.3,'#1b1b1b');box(.62,.92,.48,.68,0,.3,'#1b1b1b');box(-.85,-.45,-.76,-.5,0,.38,'#1b1b1b');box(-.85,-.45,.5,.76,0,.38,'#1b1b1b');
  box(-.75,-.55,-.76,-.74,.12,.26,'#888');box(-.75,-.55,.74,.76,.12,.26,'#888');
  box(-.62,-.44,-.28,.28,.3,.72,'#2a2a2a');box(.25,.32,-.16,.16,.38,.55,'#333');
  box(-.48,-.08,-.26,.26,.32,.84,ch.shirt);box(-.2,.28,-.34,-.24,.55,.66,ch.shirt);box(-.2,.28,.24,.34,.55,.66,ch.shirt);
  const hx=-.24,hz=1.12,skin='#e9b48c';
  switch(ch.head){
   case'astor':sph(hx,0,hz,.28,skin);sph(hx,0,hz+.2,.36,'#17171a',1,1,.3);box(hx+.25,hx+.32,-.18,.18,hz-.1,hz-.04,'#5a4638');break;
   case'cuca':sph(hx,0,hz,.28,skin);sph(hx-.04,0,hz+.08,.29,'#a34a22',1,1,.85);sph(hx-.05,0,hz+.4,.13,'#a34a22');break;
   case'nina':sph(hx,0,hz,.28,'#9a6240');sph(hx-.02,0,hz+.1,.3,'#6b3f22',1,1,.8);box(hx+.2,hx+.3,-.2,.2,hz+.14,hz+.26,'#8fd6ee');box(hx-.2,hx+.2,-.24,.24,hz-.34,hz-.22,'#f2f2ee');break;
   case'garca':box(hx-.09,hx+.09,-.09,.09,hz-.3,hz+.2,'#f4f4f1');sph(hx,0,hz+.28,.17,'#f4f4f1');box(hx+.12,hx+.6,-.04,.04,hz+.22,hz+.28,'#eeb021');sph(hx,0,hz+.44,.26,'#e86f86',1,1,.3);break;
   case'tito':sph(hx,0,hz,.28,skin);sph(hx+.04,0,hz-.12,.24,'#7a5230',1,1,.7);sph(hx,0,hz+.1,.31,'#b5342c',1,1,.85);sph(hx,0,hz+.38,.08,'#f0e9da');break;
   case'vinil':sph(hx-.06,0,hz+.12,.42,'#1a100b');sph(hx+.06,0,hz,.28,'#7a4a2e');box(hx+.3,hx+.36,-.2,.2,hz,hz+.1,'#d8432b');break;
   case'wilson':sph(hx,0,hz,.28,'#6d4329');sph(hx+.04,0,hz-.12,.24,'#17100c',1,1,.7);sph(hx,0,hz+.1,.3,'#2fae5e',1,1,.8);break;
   case'capi':sph(hx,0,hz,.3,'#8a5a2b',1.15,1,1);box(hx+.2,hx+.5,-.17,.17,hz-.2,hz+.08,'#7a4d22');box(hx+.46,hx+.52,-.1,.1,hz-.12,hz,'#2a1a0e');sph(hx-.05,-.2,hz+.28,.08,'#6b4520');sph(hx-.05,.2,hz+.28,.08,'#6b4520');break;
   case'colono':sph(hx,0,hz,.28,skin);box(hx-.48,hx+.48,-.48,.48,hz+.16,hz+.21,'#e8cf72');box(hx-.22,hx+.22,-.22,.22,hz+.2,hz+.4,'#dcbf5c');box(hx-.22,hx+.22,-.23,.23,hz+.2,hz+.25,'#a8452c');break;
   case'vo':sph(hx,0,hz,.28,skin);sph(hx-.04,0,hz+.08,.29,'#c8c8cc',1,1,.8);sph(hx-.3,0,hz+.22,.13,'#c8c8cc');box(hx+.24,hx+.29,-.18,.18,hz+.02,hz+.07,'#333');break;
   case'bomb':sph(hx,0,hz,.28,skin);sph(hx,0,hz+.07,.31,'#d22a1f',1,1,.85);box(hx-.4,hx+.42,-.36,.36,hz-.02,hz+.03,'#b51f16');box(hx+.28,hx+.33,-.05,.05,hz+.12,hz+.3,'#ffd23f');break;
   case'prof':sph(hx,0,hz,.28,skin);sph(hx,0,hz+.08,.29,'#2c58b8',1,1,.75);box(hx+.15,hx+.52,-.2,.2,hz+.06,hz+.1,'#1d3f8a');sph(hx-.28,0,hz-.06,.14,'#5a3418');break;
   case'chef':sph(hx,0,hz,.28,skin);box(hx-.2,hx+.2,-.2,.2,hz+.15,hz+.6,'#fafafa');sph(hx,0,hz+.62,.24,'#fafafa',1,1,.7);box(hx+.25,hx+.3,-.14,.14,hz-.1,hz-.05,'#4a2a10');break;
   case'gaucho':sph(hx,0,hz,.28,skin);box(hx-.46,hx+.46,-.46,.46,hz+.15,hz+.2,'#1a1a1a');box(hx-.2,hx+.2,-.2,.2,hz+.18,hz+.38,'#222');box(hx-.1,hx+.25,-.28,.28,hz-.35,hz-.22,'#c8201a');box(hx+.25,hx+.3,-.14,.14,hz-.12,hz-.06,'#2a1a0e');break;
   case'robo':box(hx-.26,hx+.26,-.26,.26,hz-.24,hz+.26,'#a8b0ba');box(hx+.26,hx+.29,-.2,.2,hz-.02,hz+.1,'#3fe8ff');box(hx-.03,hx+.03,-.03,.03,hz+.26,hz+.5,'#555');sph(hx,0,hz+.52,.06,'#f33');break}
  if(ch.head!=='robo'&&ch.head!=='capi'){box(hx+.24,hx+.29,-.13,-.07,hz+.02,hz+.1,'#1a1a1a');box(hx+.24,hx+.29,.07,.13,hz+.02,hz+.1,'#1a1a1a')}
  if(ch.head==='capi'){box(hx+.22,hx+.27,-.15,-.09,hz+.04,hz+.11,'#111');box(hx+.22,hx+.27,.09,.15,hz+.04,hz+.11,'#111')}
  return B}
function renderKart(B,rel,SC,W,H,pitch){const px=new Uint32Array(W*H),zb=new Float32Array(W*H).fill(1e9);
  const cr=Math.cos(rel),sr=Math.sin(rel),cp=Math.cos(pitch),sp=Math.sin(pitch),cx=W/2,cy=H*.72;
  const Lx=-.45,Ly=.75,Lz=-.5; // luz no espaço da câmera (lado, cima, profundidade)
  const put=(x,r,z,nx,nr,nz,c)=>{const dep=x*cr-r*sr,side=x*sr+r*cr;const sx=cx+side*SC,sy=cy-z*cp*SC-dep*sp*SC;const ix=sx|0,iy=sy|0;if(ix<0||iy<0||ix>=W||iy>=H)return;
    const zz=dep*cp-z*sp;const o=iy*W+ix;if(zz>=zb[o])return;
    const ndep=nx*cr-nr*sr,nside=nx*sr+nr*cr;const l=clamp(.55+.6*(nside*Lx+nz*Ly+ndep*Lz),.35,1.25);zb[o]=zz;px[o]=shade(c,l)};
  const st=.45/SC;
  for(const b of B){if(b.t===0){
      for(let x=b.x0;x<=b.x1;x+=st)for(let r=b.y0;r<=b.y1;r+=st){put(x,r,b.z1,0,0,1,b.c);put(x,r,b.z0,0,0,-1,b.c)}
      for(let x=b.x0;x<=b.x1;x+=st)for(let z=b.z0;z<=b.z1;z+=st){put(x,b.y0,z,0,-1,0,b.c);put(x,b.y1,z,0,1,0,b.c)}
      for(let r=b.y0;r<=b.y1;r+=st)for(let z=b.z0;z<=b.z1;z+=st){put(b.x0,r,z,-1,0,0,b.c);put(b.x1,r,z,1,0,0,b.c)}}
    else{const n=Math.ceil(b.r*SC*7);for(let i=0;i<=n;i++){const th=i/n*Math.PI;for(let j=0;j<2*n;j++){const ph=j/n*Math.PI;const nx=Math.sin(th)*Math.cos(ph),nr=Math.sin(th)*Math.sin(ph),nz=Math.cos(th);
      put(b.x+nx*b.r*b.sx,b.y+nr*b.r*b.sy,b.z+nz*b.r*b.sz,nx,nr,nz,b.c)}}}}
  // contorno escuro
  const out=px.slice();for(let y=0;y<H;y++)for(let x=0;x<W;x++){const o=y*W+x;if(px[o])continue;if((x>0&&px[o-1])||(x<W-1&&px[o+1])||(y>0&&px[o-W])||(y<H-1&&px[o+W]))out[o]=0xff141414}
  return{w:W,h:H,px:out}}
const KF=16;let KSPR=[],PORT=[];
function buildKarts(){KSPR=CHARS.map(ch=>{const B=kartModel(ch);const fr=[];for(let k=0;k<KF;k++)fr.push(renderKart(B,k/KF*2*Math.PI,30,96,80,.42));return fr});
  PORT=CHARS.map(ch=>{const B=kartModel(ch);const s=renderKart(B,Math.PI*.82,30,96,80,.3);const c=cnv(96,80);const d=c.getContext('2d').createImageData(96,80);new Uint32Array(d.data.buffer).set(s.px);c.getContext('2d').putImageData(d,0,0);return c})}

