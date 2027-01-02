// Placas e letreiros pintados nas paredes.
// placa pintada na parede (letras do jogo, fundo da loja)
// letreiros desenhados à mão, iguais às fotos
const ART={'GALO PNEUS':(g,w,h)=>{g.fillStyle='#161616';g.fillRect(0,0,w,h);
  g.fillStyle='#e8372a';g.beginPath();g.moveTo(w*.30,0);g.lineTo(w*.75,0);g.lineTo(w*.64,h*.8);g.lineTo(w*.19,h*.8);g.closePath();g.fill();
  for(const o of[.245,.275]){g.beginPath();g.moveTo(w*(o+.03),0);g.lineTo(w*(o+.045),0);g.lineTo(w*(o-.08),h*.8);g.lineTo(w*(o-.095),h*.8);g.closePath();g.fill()}
  g.fillStyle='#0d0d0d';g.fillRect(0,h*.8,w,h*.2);g.fillStyle='#d9d9d9';g.fillRect(0,h*.8,w,1);
  g.textBaseline='middle';g.textAlign='center';g.font='bold 15px sans-serif';g.fillStyle='#fff';g.fillText('GALO',w*.5,h*.25);
  g.fillStyle='#161616';g.fillRect(w*.37,h*.43,w*.26,h*.27);g.fillStyle='#fff';g.font='bold 12px sans-serif';g.fillText('PNEUS',w*.5,h*.57);
  g.fillStyle='#f4f4f4';g.beginPath();g.arc(w*.335,h*.36,h*.2,0,7);g.fill();g.fillStyle='#e8372a';g.beginPath();g.arc(w*.345,h*.34,h*.12,0,7);g.fill();g.fillStyle='#f4f4f4';g.fillRect(w*.32,h*.18,3,4);
  g.font='bold 9px sans-serif';g.fillStyle='#e8372a';g.fillText('Y',w*.03,h*.4);g.fillStyle='#fff';g.textAlign='left';g.fillText('YOKOHAMA',w*.045,h*.4);
  g.fillStyle='#4cc23a';g.font='bold 11px sans-serif';g.fillText('PRINX',w*.8,h*.33);g.font='5px sans-serif';g.fillStyle='#9a9a9a';g.fillText('PNEUS DE ALTA PERFORMANCE',w*.78,h*.5);
  g.fillStyle='#e8e8e8';g.font='5px sans-serif';g.fillText('PNEUS · FREIOS · SUSPENSÃO · TROCA DE ÓLEO · GEOMETRIA · BALANCEAMENTO',w*.01,h*.9);g.fillText('3714-3070  99869-6518',w*.75,h*.9)}};
function wallSign(t,bg,fg,big){if(ART[t]){const w=220,h=60,c=cnvH(w,h),g=c.getContext('2d');ART[t](g,w,h);const s=toSpr(c);for(let i=0;i<s.px.length;i++)s.px[i]=(s.px[i]|0xff000000)>>>0;return s}const g0=cnvH(8,8).getContext('2d');g0.font='16px '+FONT;const tw=Math.ceil(g0.measureText(t).width);const w=tw+(big?26:16),H=big?30:24;
  const c=cnvH(w,H),g=c.getContext('2d');
  if(big){g.fillStyle='#111';g.fillRect(0,0,w,H);g.fillStyle='#ffd23f';g.fillRect(2,2,w-4,H-4);g.fillStyle=bg;g.fillRect(5,5,w-10,H-10)}
  else{g.fillStyle='#111';g.fillRect(0,0,w,H);g.fillStyle=bg;g.fillRect(1,1,w-2,H-2);g.fillStyle='rgba(255,255,255,.2)';g.fillRect(1,1,w-2,4)}
  g.font='16px '+FONT;g.textBaseline='middle';g.textAlign='center';g.fillStyle='rgba(0,0,0,.35)';g.fillText(t,w/2+1,H/2+2);g.fillStyle=fg;g.fillText(t,w/2,H/2+1);
  const s=toSpr(c);for(let i=0;i<s.px.length;i++)s.px[i]=(s.px[i]|0xff000000)>>>0;return s}
// procura a parede de frente para a rua mais perto do ponto s e cola a placa nela
function putSign(t,s,sd,bg,fg,z0,hg,big,reach,P0){const i=idxOf(s),W=sd>0?WRA[i]:WLA[i];const P=P0||ptAt(s,sd*(W-1));let best=null,bd=reach||13;
  for(const f of FAC){if(f.k!==0||f.sty===13||f.eid===undefined)continue;const dx=f.x2-f.x1,dy=f.y2-f.y1,l2=dx*dx+dy*dy;if(l2<.5)continue;
    if((P[0]-f.x1)*f.nx+(P[1]-f.y1)*f.ny<=.2)continue;const t0=clamp(((P[0]-f.x1)*dx+(P[1]-f.y1)*dy)/l2,0,1);
    const d=Math.hypot(f.x1+dx*t0-P[0],f.y1+dy*t0-P[1]);if(d<bd){bd=d;best=[f,t0]}}
  if(!best)return false;const [f,t0]=best,E=EDG[f.eid];const sp=wallSign(t,bg,fg,big),asp=sp.w/sp.h;
  let H=hg||(big?1.5:1.15),Z=z0||2.95;const top=E.h-(E.h>5?.5:.4);if(Z+H>top){H=top-Z;if(H<.7){Z=Math.max(2.4,top-.9);H=top-Z}}
  let w=H*asp;const len=E.u1-E.u0;if(w>len-.3){w=len-.3;H=w/asp}if(H<.45)return false;
  const uc=f.u0+t0*(f.u1-f.u0);let ua=clamp(uc-w/2,E.u0+.15,E.u1-.15-w);
  for(const o of E.sg)if(ua<o.ub&&ua+w>o.ua&&Z<o.z1&&Z+H>o.z0){ua=o.ub+.3;if(ua+w>E.u1-.1)return false}
  const g={t,s:sp,ua,ub:ua+w,z0:Z,z1:Z+H,flip:E.flip};E.sg.push(g);for(const p of E.pc)if(p.u1>g.ua&&p.u0<g.ub)(p.sigs||(p.sigs=[])).push(g);return true}
