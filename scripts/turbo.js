// Só no Kart 3D (pedidos de Jader, 27 dez 2026): três turbos por piloto, placa da próxima curva e fonte nova na posição.
// Turbo: 2,8 s. A força sobe em 0,35 s, segura e cai no último 1 s; soma até 24% da velocidade máxima.
//   descida ajuda e subida atrapalha; fora da pista quase não rende; com a força toda o kart vira menos e segura menos na curva.
// Rivais usam os três: só com reta à frente para o tempo do turbo, espalhados pela corrida. Na qualificação ninguém tem.
const CODIGO = `
// ---- turbo (só no Kart 3D)
const TBN=3,TBT=2.8,TBV=.24;
function turboGo(k){if(!(k.tb>0)||k.tt>0||state!=='race'||k.fin||k.dq||k.spin>0||QL)return false;k.tb--;k.tt=TBT;if(k===PL){sfx('boost');msg=k.tb===1?'RESTA 1 TURBO':k.tb?'':'TURBO FINAL!';msgT=1.1}return true}
function turboStep(k,dt){if(k.tt>0){k.tt=Math.max(0,k.tt-dt);const u=TBT-k.tt;k.tp=k.spin>0?0:Math.max(0,Math.min(1,u/.35,k.tt/1));if(k.tt<=0)k.tp=0}else k.tp=0}
// rival: há reta (ou curva que dá para fazer com turbo) até o fim do efeito? sobra = quanto do turbo precisa caber nela
function turboReta(k,vm,sobra){const v=Math.max(k.v,vm*.8)*(1+TBV*.8),d=v*TBT*sobra,AL=GRIP*.8*(RAIN?1-.45*wetAt(k.s):1);if(P2P&&k.s+d>L-20)return false;for(let s=0;s<d;s+=6){const i=Math.floor(((k.s+s)%L+L)%L/DS)%N;if(Math.abs(KR[i])*v*v>AL||HWA[i]<2.4)return false}return !PUD.some(p=>{const e=((p.s-k.s)%L+L)%L;return e<d&&Math.abs(p.d-k.d)<p.r+1.2})}
function turboIA(k,vm){if(!k.ai||!(k.tb>0)||k.tt>0||k.fin||state!=='race'||k.v<vm*.6||k.drift)return;const T=LF*LAPS,u=k.prog/T,q=TBN-k.tb;if(!k.tq)k.tq=[.03+rnd()*.22,.32+rnd()*.25,.62+rnd()*.24];
  k.tw=(k.tw||0)-1;if(k.tw>0)return;k.tw=6;const perto=KARTS.some(o=>o!==k&&!o.dq&&Math.abs(o.prog-k.prog)<22);if(u<Math.max(.015,k.tq[q]-(perto?.08:0)))return;const atraso=u-k.tq[q];if(turboReta(k,vm,atraso>.12||u>.86?.6:atraso>.05?.8:1))turboGo(k)}
// ---- placa da próxima curva
// curvas pela linha do centro da pista: ângulo total, sentido e o menor raio do traçado ideal (KR), que dá a velocidade segura
let CVS=null,CVK=null;
function curvas(){if(CVK===KR&&CVS)return CVS;CVK=KR;const H=new Float32Array(N),n=N,j=Math.max(2,Math.round(5/DS)),q=[];for(let i=0;i<n;i++){const a=P2P?Math.max(0,i-j):(i-j+n)%n,b=P2P?Math.min(n-1,i+j):(i+j)%n;H[i]=adiff(Math.atan2(TNY[b],TNX[b]),Math.atan2(TNY[a],TNX[a]))/(2*j*DS)}
  let i0=0;if(!P2P)for(let i=0;i<n;i++)if(Math.abs(H[i])<.002){i0=i;break}let c=null;for(let u=0;u<n;u++){const i=(i0+u)%n,s=(i0+u)*DS,h=H[i],sg=Math.abs(h)>1/140?Math.sign(h):0;if(sg){if(c&&c.g===sg&&s-c.b<14){c.b=s;c.A+=Math.abs(h)*DS}else{c={a:s,b:s,g:sg,A:Math.abs(h)*DS,k:0};q.push(c)}c.k=Math.max(c.k,Math.abs(KR[i]))}}
  const R=q.filter(e=>e.A>.24).map(e=>({a:e.a,b:e.b,g:e.g,A:e.A,v:Math.sqrt(GRIP*.85/Math.max(e.k,1e-4))})),S=[];
  for(let i=0;i<R.length;i++){const e=R[i],f=R[i+1];if(f&&f.g===-e.g&&f.a-e.b<22&&e.A<1.5&&f.A<1.5&&f.b-e.a<150){let o=f;while(R[i+2]&&R[i+2].g===-o.g&&R[i+2].a-o.b<22&&R[i+2].A<1.5&&R[i+2].b-e.a<190){o=R[i+2];i++}S.push({...e,b:o.b,v:Math.min(e.v,f.v,o.v),t:'chi'});i++}else S.push({...e,t:e.A>2.3?'ret':'c'})}
  return CVS=S.map(e=>({...e,a:P2P?e.a:e.a%L,len:e.b-e.a}))}
let CVA=0,CVL=null;
function curvaProx(){const vm=CC[cc].v*(CIR.vmul?CIR.vmul[cc]:1),v=Math.max(PL.v,8),al=Math.max(60,v*3.4);let m=null;for(const c of curvas()){let d=c.a-PL.s;if(!P2P){if(d<-L/2)d+=L;if(d>L/2)d-=L}if(d>al||d<-Math.min(12,c.len*.4))continue;if(c.t!=='ret'&&c.v>vm*1.12&&c.A<.6)continue;if(P2P&&c.a>S0+LF)continue;if(!m||d<m.d)m={c,d}}
  if(!m)return null;const p=m.c.v/vm,c=m.c;return{c,d:Math.max(0,m.d),n:c.t==='ret'||p<.5?2:p<.78?1:0}}
function curvaHud(){let m=null;if(!PL.fin&&!PL.dq&&(state==='race')&&!(PL.stopT>30)&&Math.cos(adiff(PL.m,Math.atan2(TNY[PL.idx],TNX[PL.idx])))>0)m=curvaProx();CVA+=((m?1:0)-CVA)*.2;if(m)CVL=m;if(CVA<.03||!CVL)return;const {c,d,n}=CVL,g=c.g,per=n===2;
  ctx.save();ctx.globalAlpha=CVA;const pis=per&&(time*5|0)&1;
  const lado=g>0?'À DIREITA':'À ESQUERDA',t=c.t==='chi'?'CHICANE':c.t==='ret'?'RETORNO':per?'CURVA PERIGOSA':n===1?'CURVA FECHADA':'CURVA',dd=Math.ceil(d/10)*10,s2=lado+(dd>0?'  ·  '+dd+' m':'');
  // placa à esquerda e texto à direita, logo abaixo do nome da rua
  ctx.font='800 17px '+FPOS;let w=ctx.measureText(t).width;ctx.font='700 13px '+FPOS;w=Math.max(w,ctx.measureText(s2).width);ctx.translate(256-(w+16)/2,WIN||CIR.wx&&rainK>.3?77:63);
  ctx.fillStyle=per?'rgba(150,20,14,.86)':'rgba(12,14,30,.72)';ctx.beginPath();ctx.roundRect(0,-20,w+42,40,5);ctx.fill();ctx.fillStyle='#fff';ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.font='800 17px '+FPOS;ctx.fillText(t,32,-2);ctx.font='700 13px '+FPOS;ctx.fillStyle='rgba(255,255,255,.85)';ctx.fillText(s2,32,13);ctx.scale(.88,.88);
  // placa de advertência brasileira: losango amarelo de borda preta
  ctx.save();ctx.rotate(Math.PI/4);ctx.fillStyle='#14120c';ctx.beginPath();ctx.roundRect(-23,-23,46,46,5);ctx.fill();ctx.fillStyle=pis?'#ff8a2a':'#ffc91f';ctx.beginPath();ctx.roundRect(-21,-21,42,42,4);ctx.fill();ctx.strokeStyle='#14120c';ctx.lineWidth=1.6;ctx.beginPath();ctx.roundRect(-18.5,-18.5,37,37,3);ctx.stroke();ctx.restore();
  ctx.save();ctx.scale(g,1);ctx.strokeStyle=ctx.fillStyle='#14120c';ctx.lineWidth=5;ctx.lineCap='butt';ctx.lineJoin='round';ctx.beginPath();let e;
  if(c.t==='chi'){ctx.moveTo(-6,17);ctx.lineTo(-6,9);ctx.bezierCurveTo(-6,2,7,4,7,-3);ctx.lineTo(7,-7);e=[7,-8,0]}
  else if(c.t==='ret'){ctx.moveTo(-8,15);ctx.lineTo(-8,-4);ctx.arc(0,-4,8,Math.PI,0);ctx.lineTo(8,3);e=[8,3,Math.PI]}
  else if(c.A>1.15){ctx.moveTo(-6,15);ctx.lineTo(-6,-1);ctx.quadraticCurveTo(-6,-6,-1,-6);ctx.lineTo(3,-6);e=[3,-6,Math.PI/2]}
  else{ctx.moveTo(-5,16);ctx.lineTo(-5,8);ctx.quadraticCurveTo(-5,0,3,-6);e=[4,-7,.8]}
  ctx.stroke();ctx.translate(e[0],e[1]);ctx.rotate(e[2]);ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(7,1);ctx.lineTo(-7,1);ctx.fill();ctx.restore();
  ctx.restore()}
// ---- posição do jogador, em fonte de placar de corrida
const FPOS='"Barlow Condensed","Arial Narrow",sans-serif';try{for(const f of ['italic 800 60px','700 13px'])document.fonts.load(f+' "Barlow Condensed"')}catch(e){}
function posHud(HL,p){ctx.save();ctx.textBaseline='alphabetic';ctx.textAlign='left';ctx.shadowColor='rgba(0,0,0,.75)';ctx.shadowBlur=6;ctx.shadowOffsetY=2;ctx.fillStyle=p===1?'#ffd23f':'#fff';ctx.font='italic 800 74px '+FPOS;ctx.fillText(p,HL+18,428);const w=ctx.measureText(p).width;ctx.font='italic 800 30px '+FPOS;ctx.fillText('º',HL+21+w,397);ctx.font='italic 700 22px '+FPOS;ctx.fillStyle='rgba(255,255,255,.8)';ctx.fillText('/ '+KARTS.length,HL+26+w,427);ctx.restore()}
`;
module.exports = (s, troca) => {
  s = troca(s, 'function useItem(k){return;', CODIGO + 'function useItem(k){turboGo(k);return;');
  s = troca(s, 'item:0,roul:0,lap:0,', 'item:0,roul:0,tb:QL?0:TBN,tt:0,tp:0,lap:0,');
  // física
  s = troca(s, '(k.boost>0?(vm>1?6:8):0);', '(k.boost>0?(vm>1?6:8):0);const TP=k.tp||0;');
  s = troca(s, 'if(CIR.hw2&&HWA[pr.i]>6.5&&!off)vmax*=1.06;', 'if(CIR.hw2&&HWA[pr.i]>6.5&&!off)vmax*=1.06;\n  if(TP)vmax+=vmax0*TBV*TP*clamp(1-sl*5,.5,1.4)*(off?.25:1);');
  s = troca(s, "if(inp.acc){if(k.v<vmax)k.v+=((13-6*k.v/vmax)*vm*kc+(k.draft?2.5:0))*dt;", "if(TP&&k.v>0&&k.v<vmax)k.v=Math.min(vmax,k.v+11*TP*kc*(off?.3:1)*dt);\n  if(inp.acc){if(k.v<vmax)k.v+=((13-6*k.v/vmax)*vm*kc+(k.draft?2.5:0))*dt;");
  s = troca(s, '  if(k.v<0)turn=-turn;', '  if(TP)turn*=1-.22*TP;\n  if(k.v<0)turn=-turn;');
  s = troca(s, '*(k.aq>0?.5:1)*(off?.8:1),al=', '*(k.aq>0?.5:1)*(off?.8:1)*(1-.14*TP),al=');
  s = troca(s, 'function physics(k,inp,dt){\n', 'function physics(k,inp,dt){\n  turboStep(k,dt);\n');
  s = troca(s, 'const acc=k.v<vt,brk=k.v>vt+2;', 'const acc=k.v<vt,brk=k.v>vt+2;turboIA(k,CC[cc].v*(CIR.vmul?CIR.vmul[cc]:1)*k.skill*k.rub*DF.v);');
  // online: a força do turbo vai junto com a posição, para a chama aparecer na tela dos outros
  s = troca(s, 'r(k.boost),k.dq|0]', 'r(k.boost),k.dq|0,r(k.tp||0)]'); s = troca(s, 'dq:a[13]|0,t:performance.now()', 'dq:a[13]|0,tp:a[14]||0,t:performance.now()'); s = troca(s, 'k.drift=s.drift;k.boost=s.boost;\n', 'k.drift=s.drift;k.boost=s.boost;k.tp=s.tp;\n');
  // tela
  // sem os avisos amarelos com o nome dos locais (pedido de Jader, 27 dez): a placa de curva ficou no lugar
  { const i = s.indexOf('{let best=null,bd=1e9;for(const p of PLACES)'), f = "txt(t,256,108,12,'#111','center',false)}}", j = s.indexOf(f, i); if (i < 0 || j < 0) throw Error('aviso de local'); s = s.slice(0, i) + s.slice(j + f.length); }
  s = troca(s, "const col=p===1?'#ffd23f':p<=3?'#ff9a3c':'#7fd6ff';txt(p+'º',HL+18,370,52,col)", 'posHud(HL,p)');
  s = troca(s, '  // turbo da derrapagem\n', '  turboHud(HL);curvaHud();\n  // turbo da derrapagem\n');
  s = troca(s, 'if(CIR.vmul&&PL.v>28){const a=clamp((PL.v-28)/14,0,1);', 'if(CIR.vmul&&PL.v>28||PL.tp>.05){const a=Math.max(CIR.vmul?clamp((PL.v-28)/14,0,1):0,(PL.tp||0)*.7);');
  return s;
};
