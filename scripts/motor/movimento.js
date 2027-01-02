// Trânsito e pedestres do cenário: espaço entre veículos, rampa da RS-130 e altura de quem anda na calçada
function moveK(k,dt){
  k.x+=Math.cos(k.m)*k.v*dt;k.y+=Math.sin(k.m)*k.v*dt;
  if(P2P&&(k.idx<20||k.idx>N-22)){const c=k.idx<20,i=c?2:N-4,g=c?-1:1,u=((k.x-TX[i])*TNX[i]+(k.y-TY[i])*TNY[i])*g;if(u>0&&u<60){const nx=TNX[i]*g,ny=TNY[i]*g,into=(Math.cos(k.m)*nx+Math.sin(k.m)*ny)*Math.sign(k.v);k.x-=nx*u;k.y-=ny*u;if(into>.12){dano(k,'muro',Math.abs(k.v)*into,parte(k,nx,ny));if(k.v>6&&k.bump<=0){k.bump=.3;if(k===PL){sfx('bump');treme1(Math.abs(k.v)*.2)}}k.v*=Math.abs(k.v)>5?.6:.85}}}
  const p=proj(k.x,k.y,k.idx);
  if(!MUS||MUS.t!==TX)muroSuave();const WM=p.d>0?MUS.r:MUS.l,wf=clamp(p.s/DS-p.i,0,1),WALL=WM[p.i]*(1-wf)+WM[P2P?Math.min(N-1,p.i+1):(p.i+1)%N]*wf;if(Math.abs(p.d)>WALL){const e=Math.abs(p.d)-WALL,sg=Math.sign(p.d);k.x-=p.nx*sg*e;k.y-=p.ny*sg*e;
    if(k.boca&&k.v>-.5){const da=adiff(Math.atan2(TNY[p.i],TNX[p.i]),k.a);if(Math.abs(da)<2.2){const g=clamp(da,-3.2*dt,3.2*dt);k.a+=g;k.m+=g}}
    // só perde velocidade quem vai contra a parede; dando ré ou manobrando para longe dela o kart sai livre
    const into=(Math.cos(k.m)*p.nx+Math.sin(k.m)*p.ny)*sg*Math.sign(k.v);
    if(into>.12){dano(k,'muro',Math.abs(k.v)*into,parte(k,p.nx*sg,p.ny*sg));if(k.v>6&&k.bump<=0){k.bump=.3;if(k===PL){sfx('bump');treme1(Math.abs(k.v)*.2)}}k.v*=Math.abs(k.v)>5?.6:.85;
      if(Math.abs(k.v)>6){const ta=Math.atan2(TNY[p.i],TNX[p.i]);const tgt=Math.cos(adiff(k.m,ta))>0?ta:ta+Math.PI;k.m+=adiff(tgt,k.m)*.5;k.a+=adiff(tgt,k.a)*.25}}}
  if(OBV){obBate(k,p);obRampa(k)}
  for(const t of TREES){const dx=k.x-t[0],dy=k.y-t[1],d=Math.hypot(dx,dy);if(d<1.0&&d>0){k.x=t[0]+dx/d*1.0;k.y=t[1]+dy/d*1.0;if(k.v>6&&k.bump<=0){k.bump=.3;if(k===PL){sfx('bump');treme1(Math.abs(k.v)*.2)}}const into=(Math.cos(k.m)*-dx+Math.sin(k.m)*-dy)/d*Math.sign(k.v);if(into>.12){dano(k,'muro',Math.abs(k.v)*into,parte(k,-dx,-dy));k.v*=.5}}}
  if(window.R3D&&R3D.on&&R3D.parados){if(!CPA||CPA.t!==R3D.parados)parados();batePara(k,dt)}if(TFV.length)bateTraf(k,dt);
  k.bump-=dt;
  const q=proj(k.x,k.y,k.idx);let ds=q.s-k.s;if(ds<-L/2)ds+=L;if(ds>L/2)ds-=L;k.prog+=ds;k.s=q.s;k.idx=q.i;k.d=q.d}


