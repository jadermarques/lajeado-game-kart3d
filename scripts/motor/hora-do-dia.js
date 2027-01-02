// Cores de inverno, sol e fim de tarde.
function winterPost(gw){const k=rainK,dm=256-(k*56|0),g8=gw*8|0;rainF++;
  for(let y=0;y<VH;y++){const o=y*VW,sky=y<SKYY;for(let x=0;x<VW;x++){const i=o+x,c=PX[i];let r=c&255,g=c>>8&255,b=c>>16&255;const lum=(r*77+g*150+b*29)>>8;
      if(sky&&ZB[i]===1e9){if(g8){const t=190+((y*40/Math.max(1,SKYY))|0)-(k*50|0);r=(r*(8-g8)+((r+t*3)>>2)*g8)>>3;g=(g*(8-g8)+((g+(t+4)*3)>>2)*g8)>>3;b=(b*(8-g8)+((b+(t+10)*3)>>2)*g8)>>3}}
      else{if(g8){r=r+(((lum-r)*3*g8)>>6);g=g+(((lum-g)*3*g8)>>6);b=b+(((lum-b)*3*g8)>>6)+(g8>>1)}
        if(k>0){r=r*dm>>8;g=g*dm>>8;b=b*(dm+10)>>8;
          if(ZB[i]===1e9&&Math.abs(r-g)<14&&Math.abs(g-b)<22&&lum<150){const h=((Math.imul(x>>1,73856093)^Math.imul(y>>1,19349663))>>>0)&31;const a=h<4?80:26;r+=(a*k*(150-r))>>8;g+=(a*k*(165-g))>>8;b+=(a*k*(185-b))>>8}}}
      PX[i]=(255<<24|(b>255?255:b)<<16|(g>255?255:g)<<8|(r>255?255:r))>>>0}}
  if(k>0){const n=170*k*Math.min(1,RS)|0;let sd=(rainF*7919)|0;const col=(255<<24|0xe6d8c8)>>>0;for(let j=0;j<n;j++){sd=(Math.imul(sd,1103515245)+12345)|0;const x0=(sd>>>8)%VW,y0=(sd>>>17)%VH,len=(7+((sd>>>4)&7))*RS|0;
      for(let t=0;t<len;t++){const x=x0-(t>>1),y=y0+t;if(x<0||y>=VH)break;const i=y*VW+x,c=PX[i];PX[i]=(255<<24|(((c>>16&255)+230)>>1)<<16|(((c>>8&255)+220)>>1)<<8|(((c&255)+205)>>1))>>>0}}}}
// sol forte (circuito 4): cores quentes, céu fundo e o brilho do sol
// tabelas de cor por canal (calculadas uma vez por quadro) em vez de contas por pixel; brilho do sol só no quadrado em volta dele
const LR=new Uint8Array(256),LG=new Uint8Array(256),LB=new Uint8Array(256),SR=new Uint8Array(256),SG=new Uint8Array(256);
function sunPost(a){const off=adiff(-.75,cam.a),sx=Math.abs(off)<1.1?CX+Math.tan(off)*F:-999,sy=Y0-120*RS,A=a*256|0,R1=16*RS,R2=120*RS;
  for(let v=0;v<256;v++){const r=v+((v*A*.16+A*10)>>8),g=v+((v*A*.08+A*5)>>8),b=v-((v*A*.06)>>8);LR[v]=r>255?255:r;LG[v]=g>255?255:g;LB[v]=b;SR[v]=v-((v*A*.25)>>8);SG[v]=v-((v*A*.12)>>8)}
  for(let y=0;y<VH;y++){const o=y*VW;
    if(y>=SKYY){for(let i=o,e=o+VW;i<e;i++){const c=PX[i];PX[i]=(255<<24|LB[c>>16&255]<<16|LG[c>>8&255]<<8|LR[c&255])>>>0}continue}
    const by=Math.abs(y-sy)<R2,xa=by?Math.max(0,Math.floor(sx-R2)):VW,xb=by?Math.min(VW,Math.ceil(sx+R2)):VW;
    for(let x=0;x<VW;x++){const i=o+x,c=PX[i];
      if(ZB[i]===1e9){let r=SR[c&255],g=SG[c>>8&255],b=c>>16&255;
        if(x>=xa&&x<xb){const dd=Math.hypot(x-sx,y-sy);if(dd<R1){r=255;g=250;b=225}else if(dd<R2){const kk=(1-dd/R2)*(1-dd/R2)*a;r+=(255-r)*kk;g+=(244-g)*kk;b+=(200-b)*kk*.6}}
        PX[i]=(255<<24|(b>255?255:b)<<16|(g>255?255:g)<<8|(r>255?255:r))>>>0}
      else PX[i]=(255<<24|LB[c>>16&255]<<16|LG[c>>8&255]<<8|LR[c&255])>>>0}}}
function duskPost(){const t=DUSK,m=kf(DK,t),mr=m[1]*256|0,mg=m[2]*256|0,mb=m[3]*256|0,sk=kf(SKT,t),top=sk[1],hor=sk[2];
  const off=Math.floor(((cam.a/(2*Math.PI))*SKYW)%SKYW+SKYW)%SKYW,sa=Math.min(.9,.5+t*.45),ia=1-sa;
  const sunA=2.705,da=adiff(sunA,cam.a),sunX=Math.abs(da)<1.2?CX+Math.tan(da)*F:-999,sunY=Y0-(1-t/.42)*70*RS,sunOn=t<.5,R1=13*RS,R2=70*RS;
  for(let v=0;v<256;v++){LR[v]=Math.min(255,v*mr>>8);LG[v]=Math.min(255,v*mg>>8);LB[v]=Math.min(255,v*mb>>8)}
  for(let y=0;y<VH;y++){const o=y*VW,sky=y<SKYY,gk=clamp(y/Math.max(1,Y0),0,1);
    if(!sky){for(let i=o,e=o+VW;i<e;i++){const c=PX[i];PX[i]=(c>>>24)===0xfe?(c|0xff000000)>>>0:(255<<24|LB[c>>16&255]<<16|LG[c>>8&255]<<8|LR[c&255])>>>0}continue}
    const by=sunOn&&Math.abs(y-sunY)<R2,xa=by?Math.max(0,Math.floor(sunX-R2)):VW,xb=by?Math.min(VW,Math.ceil(sunX+R2)):VW;const gr=top[0]+(hor[0]-top[0])*gk|0,gg=top[1]+(hor[1]-top[1])*gk|0,gb=top[2]+(hor[2]-top[2])*gk|0;
    for(let x=0;x<VW;x++){const i=o+x,c=PX[i];
      if(sky&&ZB[i]===1e9){let r=(c&255)*mr>>8,g=(c>>8&255)*mg>>8,b=(c>>16&255)*mb>>8;r=r*ia+gr*sa;g=g*ia+gg*sa;b=b*ia+gb*sa;
        if(x>=xa&&x<xb){const dd=Math.hypot(x-sunX,y-sunY);if(dd<R1){r=255;g=222;b=150}else if(dd<R2){const k=(1-dd/R2)*(1-t*1.6);r+=(255-r)*k*.7;g+=(170-g)*k*.5}}
        if(t>.6){const hx=((off+x)*73856093^y*19349663)>>>0;if(hx%997<2&&y<Y0-20*RS){const k=(t-.6)/.4;r+=(255-r)*k;g+=(255-g)*k;b+=(255-b)*k}}
        PX[i]=(255<<24|(Math.min(255,b)|0)<<16|(Math.min(255,g)|0)<<8|(Math.min(255,r)|0))>>>0;continue}
      if((c>>>24)===0xfe){PX[i]=(c|0xff000000)>>>0;continue}
      PX[i]=(255<<24|LB[c>>16&255]<<16|LG[c>>8&255]<<8|LR[c&255])>>>0}}}
