// Só no Kart 3D (pedido de Jader, 27 dez 2026): saúde do kart, de 100% a 0%, igual para jogador e rivais.
// Quem perde: muro, árvore ou saída de pista (o que mais tira, pela velocidade contra o obstáculo); quem bate atrás de outro
// (o da frente não perde nada); de lado tira pouco, e quem jogou o kart para cima do outro perde mais.
// Valores escolhidos por Jader (27 dez): muro 1 a 12% (repetir soma 20% por vez), fora 3% ou mais, trás até 4%, lado 0,5 a 2% (era 1 a 4%; metade a pedido dele em 27 dez, 22h04).
// Desde a 0.16.1 todo estrago vale METADE desses números (PESO=.5, pedido de Jader em 29 dez: a jogabilidade estava prejudicada); vale também para os rivais.
// Em 150cc vale o PESO inteiro; em 100cc o estrago é 70% disso e em 50cc, 40% (pedido de Jader, 27 dez). De 25% para baixo a traseira escapa, cada vez mais.
// O que muda: pouco na velocidade final e mais em arrancada, freio e aderência; abaixo de 50% a suspensão puxa e balança.
// 0.50.0 (Jader, 30 dez, cobrança justa): cada erro conta uma vez só. Fora do asfalto só cobra depois de 0,5 s e uma vez a cada 4 s;
// batida no muro conta uma vez a cada 2,5 s, pela pancada mais forte, sem multa por repetição. A recarga está em reparo.js.
const CODIGO = `
// ---- saúde do kart (só no Kart 3D)
function dano(k,q,f,z){// z = parte atingida: 0 frente, 1 direita, 2 traseira, 3 esquerda
 if(k.net||k.sim||k.fin||k.dq||state!=='race'||!(k.sd>0))return;let t=0;
  if(q==='muro'){if(f<2.5)return;if(time>=(k.dtM||0)){k.dtM=time+2.5;k.dtV=0}const b=Math.min(.12,.01+(f-2.5)*.0055);t=b-k.dtV;if(t<=0)return;k.dtV=b}
  else if(q==='fora'){if(time<(k.dtF||0))return;k.dtF=time+4;t=.03+Math.min(.02,Math.max(0,f-10)*.0007)}
  else if(q==='tras'){if(time<(k.dtK||0))return;k.dtK=time+1;t=Math.min(.04,.003+Math.max(0,f-1.5)*.0025)}
  else{if(time<(k.dtK||0))return;k.dtK=time+1;t=.005+Math.min(.015,Math.max(0,Math.abs(f)-3)*.002)*(f<0?.3:1)}
  t*=DCC[cc]*PESO;const a=k.sd;k.sd=Math.max(0,a-t);if(z>=0)k.pz[z]=Math.min(1,k.pz[z]+t*3.2);if(k===PL){SDZ=z??-1;SDF=1;SDQ+=a-k.sd;const av=a>0&&k.sd<=0?'TRASEIRA SOLTA!':a>=.25&&k.sd<.25?'KART MUITO AVARIADO':a>=.5&&k.sd<.5?'CONTROLE RUIM':a>=.75&&k.sd<.75?'KART AVARIADO':'';if(av){msg=av;msgT=2;sfx('beep')}}}
// batida de lado: quanto cada um foi para cima do outro (n = direção de a para b)
function danoLado(a,b,nx,ny){const va=(Math.cos(a.m)*nx+Math.sin(a.m)*ny)*a.v,vb=-(Math.cos(b.m)*nx+Math.sin(b.m)*ny)*b.v,f=Math.max(0,va+vb);const za=Math.sin(adiff(Math.atan2(ny,nx),a.a))>0?1:3,zb=Math.sin(adiff(Math.atan2(-ny,-nx),b.a))>0?1:3;dano(a,'lado',va>=vb?f:-f,za);dano(b,'lado',vb>va?f:-f,zb)}
// Erros dos rivais (pedido de Jader, 27 dez): de tempos em tempos um rival passa do ponto, abre demais e vai para a beira,
// como uma pessoa. O estrago vem da mesma física e das mesmas regras do jogador. ERI = segundos entre erros em 50, 100 e 150cc.
// Equilíbrio: erram mais com alguém colado e quando estão mais inteiros que o jogador; menos quando estão muito avariados.
const ERI=[46,54,62];
function erroIA(k,dt){if(!k.ai||k.sim||k.fin||QL||state!=='race'||raceT<8)return 0;if(k.eT>0){k.eT-=dt;return k.eL}
  if(k.eN==null)k.eN=.3+rnd()*1.4;let hs=0,hn=0,perto=0;for(const o of KARTS){if(!o.ai&&!o.dq){hs+=o.sd;hn++}if(o!==k&&!o.dq&&Math.abs(o.prog-k.prog)<9)perto=1}
  const eq=hn?clamp(1+(k.sd-hs/hn)*1.6,.6,2):1;k.eN-=dt/ERI[cc]*eq*(1+.4*perto)*(1+(.97-k.skill)*9)*(k.sd<.3?.45:1);
  if(k.eN<=0&&k.v>12){k.eN=.5+rnd();k.eT=.6+rnd()*.6;const c=KR[(k.idx+Math.round(k.v*.8/DS))%N];k.eL=Math.abs(c)>.008?-Math.sign(c):(k.d>=0?1:-1)}return k.eT>0?k.eL:0}
const DCC=[.4,.7,1],PESO=.5;let SDF=0,SDQ=0,SDZ=-1;
// batida em muro ou árvore: a parte do kart virada para o obstáculo (nx,ny)
function parte(k,nx,ny){const a=adiff(Math.atan2(ny,nx),k.a);return Math.abs(a)<.7?0:Math.abs(a)>2.4?2:a>0?1:3}
// cor da saúde (f = estrago de 0 a 1): verde em 100%, amarelo em 60%, vermelho em 20% e preto (vazio) perto de 0%
const CSD=[[0,'#35d04f'],[.4,'#ffd23f'],[.8,'#ff2e20'],[.96,'#121216'],[1,'#121216']];
function corDano(f){let i=0;while(i<3&&f>CSD[i+1][0])i++;const u=clamp((f-CSD[i][0])/(CSD[i+1][0]-CSD[i][0]),0,1),h=(x,j)=>parseInt(x.slice(j,j+2),16);return 'rgb('+[1,3,5].map(j=>Math.round(h(CSD[i][1],j)+(h(CSD[i+1][1],j)-h(CSD[i][1],j))*u)).join()+')'}
// visor em cima da posição: kart visto de cima, porcentagem e os três turbos.
// Inteiro só na largada e quando algo muda (batida ou turbo); some sozinho 4 s depois.
// Abaixo de 40% fica sempre o desenho pequeno do kart com a luz de alerta piscando; em 0% a luz não apaga mais
let VSF=0,VSA=0,VSM=0,VST=0,VSQ=1;
function visor(HL){const dt=Math.min(.1,Math.max(0,time-VST));VST=time;if(PL.dq)return;const h=PL.sd;if(SDF>0)SDF-=dt;else SDQ=0;
  if(state==='count'||state==='race'&&raceT<4||PL.tt>0||h!==VSQ)VSF=time+(state==='count'?1:4);if(VSF>time+5)VSF=0;VSQ=h;
  const quer=VSF>time&&!PL.fin?1:0;VSA+=clamp(quer-VSA,-dt*3,dt*8);const al=h<.4&&state!=='count'&&!PL.fin;VSM+=clamp((al?1:0)-VSM,-dt*3,dt*4);if(VSA<.02&&VSM<.02)return;
  const W0=QL?86:131,W=VSM>.02?37+(W0-37)*VSA:W0,H=50,ruim=h<.25,pis=(time*(ruim?3:9)|0)&1;ctx.save();ctx.globalAlpha=Math.max(VSA,VSM*.85);ctx.translate(HL+12,QL?290:327);ctx.scale(.84,.84);
  ctx.fillStyle='rgba(8,10,40,.55)';ctx.beginPath();ctx.roundRect(0,0,W,H,6);ctx.fill();if(ruim&&pis||SDF>.7){ctx.strokeStyle='#ff4a34';ctx.lineWidth=2;ctx.stroke()}
  const R=(x,y,w,q,c,r,b)=>{ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y-1,w,q,r||2);ctx.fill();if(b){ctx.strokeStyle=h<.25?'rgba(255,255,255,.85)':'rgba(255,255,255,.3)';ctx.lineWidth=.9;ctx.stroke()}},rd=h<.05?'#4a4c58':h<.5?'#ff9a80':'#d9dde6',tr=h<.5?Math.sin(time*14)*(.5-h)*3:0,
    cz=i=>SDF>.45&&SDZ===i&&(time*12|0)&1?'#fff':corDano(Math.max(1-h,Math.min(.8,PL.pz[i])));
  // rodas (balançam quando a suspensão está ruim), eixos, laterais, corpo, frente, traseira, banco
  R(9,12,18,2,'#8a90a0');R(8,38,20,2,'#8a90a0');for(const [x,y,w,q,g] of [[5,8,5,9,1],[26,8,5,9,-1],[3,33,6,11,-1],[27,33,6,11,1]])R(x+tr*g,y,w,q,rd,1.5);
  R(6,19,5,12,cz(3),2,1);R(25,19,5,12,cz(1),2,1);R(12,8,12,34,corDano(1-h),3,1);
  // de 65% para baixo o bico e a traseira entortam, a traseira mais
  const td=clamp(1-h/.65,0,1),tor=(x,y,a,f)=>{ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.translate(-x,-y);f();ctx.restore()};tor(18,5,-td*.16,()=>R(7,3,22,5,cz(0),2.5,1));tor(18,45,td*.34,()=>{R(8,44-td*3,20-td*9,4,cz(2),2,1);if(td>.3)R(18+td*3,44-td*5,10-td*3,4,cz(2),1.5,1)});R(14,22,8,11,'rgba(8,10,30,.75)',3);
  // luz de alerta no canto do desenho
  if(VSM>.02){const lz=h<=0?.8+.2*Math.sin(time*4):(time*2.6%1)<.5?1:.12;ctx.save();ctx.globalAlpha*=VSM;const gr=ctx.createRadialGradient(32,3,1,32,3,13);gr.addColorStop(0,'rgba(255,60,40,'+.85*lz+')');gr.addColorStop(1,'rgba(255,60,40,0)');ctx.fillStyle=gr;ctx.fillRect(19,-10,26,26);ctx.beginPath();ctx.arc(32,3,4.6,0,7);ctx.fillStyle=lz>.5?'#ff3a28':'#5c1712';ctx.fill();ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=1.1;ctx.stroke();ctx.restore()}
  ctx.globalAlpha=VSA;if(VSA<.02){ctx.restore();return}
  ctx.textBaseline='alphabetic';ctx.textAlign='left';ctx.fillStyle=h>.2?corDano(1-h):'#ff5a48';ctx.font='800 22px '+FPOS;ctx.fillText(Math.ceil(h*100)+'%',37,24);if(SDF>0&&SDQ>=.005){ctx.fillStyle='#ff8a6a';ctx.font='700 15px '+FPOS;ctx.fillText('-'+Math.max(1,Math.round(SDQ*100))+'%',37,40)}else{ctx.font='700 12px '+FPOS;ctx.fillStyle='rgba(255,255,255,.75)';ctx.fillText('SAÚDE',37,39)}
  // cilindros de turbo: cheio azul, em uso laranja esvaziando, usado vazio
  if(!QL){for(let i=0;i<TBN;i++){const x=87+i*14,cheio=i<PL.tb,uso=i===PL.tb&&PL.tt>0;R(x+3,4,4,4,cheio||uso?'#dfe5f0':'#5a5f74',1);R(x,8,10,26,'rgba(255,255,255,.16)',3);const f=cheio?1:uso?PL.tt/TBT:0;if(f>.03)R(x+1,9+24*(1-f),8,24*f,uso?'#ffa02e':'#38b6ff',2.5)}
    ctx.fillStyle='rgba(255,255,255,.75)';ctx.font='700 12px '+FPOS;ctx.textAlign='center';ctx.fillText("TURBO",106,45)}
  ctx.restore()}
`;
module.exports = (s, troca) => {
  s = troca(s, 'function physics(k,inp,dt){\n', CODIGO + 'function physics(k,inp,dt){\n');
  s = troca(s, 'tb:QL?0:TBN,', 'sd:1,pz:[0,0,0,0],pux:rnd()<.5?-1:1,tb:QL?0:TBN,');
  // o que piora: DN = quanto já perdeu (0 a 1); SP = suspensão ruim, de 50% para baixo (0 a 1)
  s = troca(s, 'const TP=k.tp||0;', "const TP=k.tp||0,DN=1-(k.sd??1),SP=Math.max(0,DN*2-1);vmax*=1-.09*DN;k.foraT=off?(k.foraT||0)+dt:0;if(!off)k.foraC=0;else if(!k.foraC&&k.foraT>=.5&&k.v>10){k.foraC=1;dano(k,'fora',k.v)}k.eraFora=off;");
  s = troca(s, '(13-6*k.v/vmax)*vm*kc+', '(13-6*k.v/vmax)*vm*kc*(1-.25*DN)+');
  s = troca(s, '(k.v>0?26*vm*kc*', '(k.v>0?26*vm*kc*(1-.35*DN)*');
  s = troca(s, 'k.steer+=(inp.st-k.steer)*Math.min(1,10*dt);', 'k.steer+=(inp.st-k.steer)*Math.min(1,10*(1-.4*DN)*dt);');
  s = troca(s, '  if(TP)turn*=1-.22*TP;\n', '  if(TP)turn*=1-.22*TP;\n  if(SP>0&&av>8&&k.hz===0)turn+=SP*(k.pux*.1+Math.sin(time*5.3+k.ci)*.13+Math.sin(time*12.7+k.ci*2)*.07);\n');
  // de 25% até 0% a traseira solta cada vez mais: escorrega mais e, a cada 2 a 4 s, escapa para um lado (igual para todos)
  s = troca(s, '  const wt=RAIN?wetAt(k.s):0,gv=', "  const RT=clamp(1-(k.sd??1)/.25,0,1);if(RT>0&&av>9&&k.hz===0){k.tz=(k.tz??1)-dt;if(k.tz<=0){k.tz=2+Math.random()*2.2;k.tf=.6;k.ty=Math.abs(k.steer)>.2?Math.sign(k.steer):Math.random()<.5?-1:1;dust(k,.6)}if(k.tf>0){k.tf-=dt;k.a+=k.ty*RT*.95*Math.min(1,av/22)*Math.sin(Math.PI*clamp(k.tf/.6,0,1))*dt}k.a+=k.steer*RT*.3*dt}\n  const wt=RAIN?wetAt(k.s):0,gv=");
  s = troca(s, 'const grip=(k.drift?3.2:12)*', 'const grip=(k.drift?3.2:12*(1-.66*RT))*');
  s = troca(s, '(1-.14*TP),al=', '(1-.14*TP)*(1-.28*DN),al=');
  s = troca(s, 'if(into>.12){if(k.v>6', "if(into>.12){dano(k,'muro',Math.abs(k.v)*into,parte(k,p.nx*sg,p.ny*sg));if(k.v>6");
  s = troca(s, 'if(into>.12)k.v*=.5}}', "if(into>.12){dano(k,'muro',Math.abs(k.v)*into,parte(k,-dx,-dy));k.v*=.5}}}");
  s = troca(s, 'if(rear){const cl=Math.max(0,bk.v-fr.v);', "if(rear){const cl=Math.max(0,bk.v-fr.v);dano(bk,'tras',cl,0);");
  s = troca(s, 'else{const av=(a.v+b.v)/2;', 'else{danoLado(a,b,nx,ny);const av=(a.v+b.v)/2;');
  // rivais tiram o pé quando vão bater atrás de alguém
  s = troca(s, 'return{acc,brk,st,hop:false,hopP:false}}', 'let cola=false,frear=false;if(k.v>12)for(const o of KARTS){const e=o.prog-k.prog,f=k.v-o.v;if(o===k||o.dq||e<=0||f<1.5||Math.abs(o.d-k.d)>1.4)continue;if(e<2+f*.55)cola=true;if(f>4&&e<2+f*.4)frear=true};return{acc:acc&&!cola,brk:brk||frear,st,hop:false,hopP:false}}');
  s = troca(s, 'const hw=HWA[ja]-1.0;const t2=ptAt(k.s+la,clamp(RL[ja]+k.lane+dodge,-hw,hw));', 'const hw=HWA[ja]-1.0,ER=erroIA(k,dt);const t2=ptAt(k.s+la,ER?ER*(hw+7):clamp(RL[ja]+k.lane+dodge,-hw,hw));');
  s = troca(s, 'const acc=k.v<vt,brk=k.v>vt+2;', 'if(ER)vt*=1.2;const acc=k.v<vt,brk=k.v>vt+2;');
  // a ajuda para quem ficou para trás (elástico) cai junto com a saúde: senão ela esconderia a avaria
  s = troca(s, '1+clamp(diff/500,-R[0]-.03,R[1]-.03)}', '1+clamp(diff/500,-R[0]-.03,R[1]-.03);if(k.rub>1)k.rub=1+(k.rub-1)*(k.sd??1)}');
  // rivais sabem que o kart está pior: entram mais devagar e freiam antes
  s = troca(s, '*(RAIN?1-.45*wetAt(k.s):1);const LA=', '*(RAIN?1-.45*wetAt(k.s):1)*(1-.3*(1-(k.sd??1)));const LA='); s = troca(s, 'vc*vc+2*14*s', 'vc*vc+2*(14-4*(1-(k.sd??1)))*s');
  s = troca(s, 'k.dq|0,r(k.tp||0)]', 'k.dq|0,r(k.tp||0),r(k.sd)]'); s = troca(s, 'tp:a[14]||0,', 'tp:a[14]||0,sd:a[15]??1,'); s = troca(s, 'k.tp=s.tp;\n', 'k.tp=s.tp;k.sd=s.sd;\n');
  s = troca(s, '  turboHud(HL);curvaHud();\n', '  visor(HL);curvaHud();\n');
  return s;
};
