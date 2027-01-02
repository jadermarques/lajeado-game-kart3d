// Só no Kart 3D (pedido de Jader, 27 dez 2026): água que sai das poças. O desenho da pista molhada está em agua.js.
// Poças também no circuito 3 (antes só o 4 tinha). A aquaplanagem (regras do Kart) não muda.
let PUD=[],PUDBK=[],SPL=[];
function restorePud(){for(const [t,i,c] of PUDBK)t[i]=c;PUDBK=[];PUD=[];SPL=[]}
// poças por cilindrada (pedido de Jader): 50cc 2, 100cc 5, 150cc 8. Cada poça encosta num lado da pista e deixa pelo menos 3,2 m livres,
// fica longe das outras (150 m) e não logo depois de curva fechada (dá para ver e desviar)
const PUDN=[2,5,8];
function makePud(){const n=Math.min(CIR.pud,PUDN[cc]);for(let q=0;q<n*40&&PUD.length<n;q++){const s=(RAIN.a+80+Math.random()*(RAIN.len-160))%L,i=idxOf(s),hw=HWA[i];if(hw<3.2)continue;
    let crv=false;for(let b=0;b<70;b+=4)if(Math.abs(K[idxOf(s-b)])>1/45){crv=true;break}if(crv)continue;
    const r=1.0+Math.random()*.8,g=Math.random()<.5?-1:1,d=g*Math.max(0,hw-.3-r*.7-Math.random()*1.2);if(hw+Math.abs(d)-r<3.4)continue;
    if(repPerto(s)||PUD.some(p=>Math.abs(((p.s-s+L*1.5)%L)-L/2)<150))continue;const c=ptAt(s,d);PUD.push({s,d,r,x:c[0],y:c[1]})}
  paintPud()}
function paintPud(){
  for(const p of PUD){const R=p.r*RES,cx=(p.x-BX0)*RES,cy=(p.y-BY0)*RES;for(let yy=Math.floor(cy-R);yy<=cy+R;yy++)for(let xx=Math.floor(cx-R*1.4);xx<=cx+R*1.4;xx++){
      const u=(xx-cx)/(R*1.4),v=(yy-cy)/R,dd=u*u+v*v+.18*Math.sin(xx*.7+yy*.4);if(dd>1||xx<0||yy<0||xx>=TW||yy>=TH)continue;const t=TL[(yy>>8)*TCW+(xx>>8)];if(!t)continue;const ii=((yy&255)<<8)|(xx&255);
      PUDBK.push([t,ii,t[ii]]);const rip=((xx*3+yy*5)&15)<2;t[ii]=dd>.8?hex('#3d4148'):rip?hex('#b8cfe0'):hex(dd<.3?'#6f8fae':'#58789a')}}}
// jato d'água só perto da câmera (longe virava blocos brancos soltos na pista)
// poeira e pedrinhas do chão batido
function dust(k,sl){const cx=k.x-cam.x,cy=k.y-cam.y;if(cx*cx+cy*cy>45*45)return;const c=Math.cos(k.m),n=Math.sin(k.m),e=Math.min(1,sl*5);
  {const sd=k.ps=-(k.ps||1),o=sd*(.75+Math.random()*.3);SPL.push({du:.24+Math.random()*.2+e*.4,x:k.x-c*.5-n*o,y:k.y-n*.5+c*o,z:.05,vx:c*k.v*.72-n*sd*1.4,vy:n*k.v*.72+c*sd*1.4,vz:.9,t:.42+Math.random()*.16})}
  if(Math.random()<.35)SPL.push({pd:1,x:k.x,y:k.y,z:.1,vx:c*k.v*.8+(Math.random()-.5)*7,vy:n*k.v*.8+(Math.random()-.5)*7,vz:2.4+Math.random()*2.4,t:.8})}
function splash(k,sd,f){// f = 1 na entrada da poça; menor enquanto o kart ainda está dentro dela
  const cx=k.x-cam.x,cy=k.y-cam.y;if(k!==PL&&cx*cx+cy*cy>60*60)return;f=f||1;const c=Math.cos(k.a),n=Math.sin(k.a),vx=Math.cos(k.m)*k.v,vy=Math.sin(k.m)*k.v,q=Math.min(1.3,.45+k.v/28);
  if(f===1)for(const l of [-1,1])for(let i=0;i<4;i++){const u=.9-i*.5,z=.55+i*.09,cl=Math.cos(k.a-cam.a)<0?-l:l;SPL.push({lq:cl,w:(1.9+Math.random()*.7)*Math.min(1.15,.5+k.v/32),t:z,t0:z,x:k.x-n*l*.6+c*u,y:k.y+c*l*.6+n*u,z:9,vx:vx*.8-n*l*1.5,vy:vy*.8+c*l*1.5,vz:0})}
  for(const l of [-1,1]){const ox=-n*l,oy=c*l;for(let i=0;i<34*f;i++){const o=2+Math.random()*6.5,r=Math.random()*1.6-.6;SPL.push({ag:.07+Math.random()*.12,x:k.x+ox*.65+c*r,y:k.y+oy*.65+n*r,z:.1,vx:ox*o*q+vx*(.55+Math.random()*.4),vy:oy*o*q+vy*(.55+Math.random()*.4),vz:(1.6+Math.random()*4.6)*q,t:.75+Math.random()*.5})}
    for(let i=0;i<7*f;i++){const o=2.5+Math.random()*4;SPL.push({nv:.55+Math.random()*.6,x:k.x+ox*.8+c*(Math.random()*1.4-.6),y:k.y+oy*.8+n*(Math.random()*1.4-.6),z:.15,vx:ox*o*q+vx*.75,vy:oy*o*q+vy*.75,vz:(1.4+Math.random()*2.2)*q,t:.7+Math.random()*.35})}}}
const wetAt=s=>{if(!RAIN)return 0;if(TMPO&&CIR.temp)return TMPO.molha*(.62+.38*TMPO.chuva);const d=((s-RAIN.a)%L+L)%L;if(d>RAIN.len)return 0;return Math.min(1,d/70,(RAIN.len-d)/70)};
