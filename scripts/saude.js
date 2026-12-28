// Só no Kart 3D (pedido de Jader, 27 dez 2026): saúde do kart, de 100% a 0%, igual para jogador e rivais.
// Quem perde: muro, árvore ou saída de pista (o que mais tira, pela velocidade contra o obstáculo); quem bate atrás de outro
// (o da frente não perde nada); de lado tira pouco, e quem jogou o kart para cima do outro perde mais.
// Valores escolhidos por Jader (27 dez): muro 1 a 12% (repetir soma 20% por vez), fora 3% ou mais, trás até 4%, lado 1 a 4%.
// O que muda: pouco na velocidade final e mais em arrancada, freio e aderência; abaixo de 50% a suspensão puxa e balança.
const CODIGO = `
// ---- saúde do kart (só no Kart 3D)
function dano(k,q,f,z){// z = parte atingida: 0 frente, 1 direita, 2 traseira, 3 esquerda
 if(k.net||k.sim||k.fin||k.dq||state!=='race'||!(k.sd>0))return;let t=0;
  if(q==='muro'){if(f<2.5||time<(k.dtM||0))return;k.dtM=time+.7;k.rep=time<(k.dtR||0)?Math.min(3,(k.rep||0)+1):0;k.dtR=time+8;t=Math.min(.12,.01+(f-2.5)*.0055)*(1+.2*k.rep)}
  else if(q==='fora'){if(time<(k.dtF||0))return;k.dtF=time+1.5;t=.03+Math.min(.02,Math.max(0,f-10)*.0007)}
  else if(q==='tras'){if(time<(k.dtK||0))return;k.dtK=time+1;t=Math.min(.04,.003+Math.max(0,f-1.5)*.0025)}
  else{if(time<(k.dtK||0))return;k.dtK=time+1;t=.01+Math.min(.03,Math.max(0,Math.abs(f)-3)*.004)*(f<0?.3:1)}
  const a=k.sd;k.sd=Math.max(0,a-t);if(z>=0)k.pz[z]=Math.min(1,k.pz[z]+t*3.2);if(k===PL){SDZ=z??-1;SDF=1;SDQ+=t;const av=a>0&&k.sd<=0?'KART NO LIMITE!':a>=.25&&k.sd<.25?'KART MUITO AVARIADO':a>=.5&&k.sd<.5?'CONTROLE RUIM':a>=.75&&k.sd<.75?'KART AVARIADO':'';if(av){msg=av;msgT=2;sfx('beep')}}}
// batida de lado: quanto cada um foi para cima do outro (n = direção de a para b)
function danoLado(a,b,nx,ny){const va=(Math.cos(a.m)*nx+Math.sin(a.m)*ny)*a.v,vb=-(Math.cos(b.m)*nx+Math.sin(b.m)*ny)*b.v,f=Math.max(0,va+vb);const za=Math.sin(adiff(Math.atan2(ny,nx),a.a))>0?1:3,zb=Math.sin(adiff(Math.atan2(-ny,-nx),b.a))>0?1:3;dano(a,'lado',va>=vb?f:-f,za);dano(b,'lado',vb>va?f:-f,zb)}
let SDF=0,SDQ=0,SDZ=-1;
// batida em muro ou árvore: a parte do kart virada para o obstáculo (nx,ny)
function parte(k,nx,ny){const a=adiff(Math.atan2(ny,nx),k.a);return Math.abs(a)<.7?0:Math.abs(a)>2.4?2:a>0?1:3}
// cor conforme o estrago: cor do piloto, amarelo, laranja, vermelho e, no limite, cinza
function corDano(f,c){const E=[[0,c],[.3,'#ffd23f'],[.6,'#ff8a2a'],[.9,'#ff3324'],[1,'#ff3324']];let i=0;while(i<3&&f>E[i+1][0])i++;const u=clamp((f-E[i][0])/(E[i+1][0]-E[i][0]),0,1),h=(x,j)=>parseInt(x.slice(j,j+2),16);return 'rgb('+[1,3,5].map(j=>Math.round(h(E[i][1],j)+(h(E[i+1][1],j)-h(E[i][1],j))*u)).join()+')'}
// visor: kart visto de cima (cada parte com a cor do seu estrago), porcentagem e os três turbos
let TBG=0;
function visor(HL){if(PL.dq)return;const h=PL.sd,X=HL+(QL?194:150),Y=344,W=QL?84:126,H=52,ruim=h<.25,pis=(time*(ruim?3:9)|0)&1;if(SDF>0)SDF-=1/60;else SDQ=0;ctx.save();
  ctx.fillStyle='rgba(8,10,40,.5)';ctx.beginPath();ctx.roundRect(X,Y,W,H,6);ctx.fill();if(ruim&&pis||SDF>.7){ctx.strokeStyle='#ff4a34';ctx.lineWidth=2;ctx.stroke()}
  const cb=CHARS[PL.ci].kart,cz=i=>SDF>.45&&SDZ===i&&(time*12|0)&1?'#fff':corDano(h<=0?1:Math.max(PL.pz[i],(1-h)*.9),cb),R=(x,y,w,q,c,r)=>{ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(X+x,Y+y,w,q,r||2);ctx.fill()},rd=h<.5?'#ff8a6a':'#d9dde6',tr=h<.5?Math.sin(time*14)*(.5-h)*3:0;
  // rodas (balançam quando a suspensão está ruim), eixos, frente, laterais, traseira, banco
  R(9,12,18,2,'#8a90a0');R(8,38,20,2,'#8a90a0');for(const [x,y,w,q,g] of [[5,8,5,9,1],[26,8,5,9,-1],[3,33,6,11,-1],[27,33,6,11,1]])R(x+tr*g,y,w,q,rd,1.5);
  R(7,3,22,5,cz(0),2.5);R(12,8,12,34,corDano(1-h,cb),3);R(6,19,5,12,cz(3));R(25,19,5,12,cz(1));R(8,44,20,4,cz(2));R(14,22,8,11,'rgba(8,10,30,.75)',3);
  ctx.textBaseline='alphabetic';ctx.textAlign='left';ctx.fillStyle=h>.6?'#fff':h>.3?'#ffd23f':'#ff7a5c';ctx.font='800 21px '+FPOS;ctx.fillText(Math.ceil(h*100)+'%',X+38,Y+25);ctx.font='700 10px '+FPOS;if(SDF>0&&SDQ>=.005){ctx.fillStyle='#ff8a6a';ctx.font='700 13px '+FPOS;ctx.fillText('-'+Math.max(1,Math.round(SDQ*100))+'%',X+38,Y+40)}else{ctx.fillStyle='rgba(255,255,255,.7)';ctx.fillText('SAÚDE',X+38,Y+40)}
  // cilindros de turbo: cheio azul, em uso laranja esvaziando, usado vazio; brilham quando há reta para aproveitar
  if(!QL){if((time*4|0)!==TBG){TBG=time*4|0;PL.boa=PL.tb>0&&!(PL.tt>0)&&state==='race'&&PL.v>10&&turboReta(PL,CC[cc].v*(CIR.vmul?CIR.vmul[cc]:1),.85)}
    for(let i=0;i<TBN;i++){const x=80+i*14,cheio=i<PL.tb,uso=i===PL.tb&&PL.tt>0;R(x+3,4,4,4,cheio||uso?'#dfe5f0':'#5a5f74',1);R(x,8,10,28,'rgba(255,255,255,.16)',3);const f=cheio?1:uso?PL.tt/TBT:0;if(f>.03)R(x+1,9+26*(1-f),8,26*f,uso?'#ffa02e':PL.boa&&i===PL.tb-1&&(time*3|0)&1?'#b8ecff':'#38b6ff',2.5)}
    ctx.fillStyle=PL.boa?'#b8ecff':'rgba(255,255,255,.7)';ctx.font='700 10px '+FPOS;ctx.textAlign='center';ctx.fillText('TURBO',X+99,Y+47)}
  ctx.restore()}
`;
module.exports = (s, troca) => {
  s = troca(s, 'function physics(k,inp,dt){\n', CODIGO + 'function physics(k,inp,dt){\n');
  s = troca(s, 'tb:QL?0:TBN,', 'sd:1,pz:[0,0,0,0],pux:rnd()<.5?-1:1,tb:QL?0:TBN,');
  // o que piora: DN = quanto já perdeu (0 a 1); SP = suspensão ruim, de 50% para baixo (0 a 1)
  s = troca(s, 'const TP=k.tp||0;', "const TP=k.tp||0,DN=1-(k.sd??1),SP=Math.max(0,DN*2-1);vmax*=1-.09*DN;if(off&&!k.eraFora&&k.v>10)dano(k,'fora',k.v);k.eraFora=off;");
  s = troca(s, '(13-6*k.v/vmax)*vm*kc+', '(13-6*k.v/vmax)*vm*kc*(1-.25*DN)+');
  s = troca(s, '(k.v>0?26*vm*kc*', '(k.v>0?26*vm*kc*(1-.35*DN)*');
  s = troca(s, 'k.steer+=(inp.st-k.steer)*Math.min(1,10*dt);', 'k.steer+=(inp.st-k.steer)*Math.min(1,10*(1-.4*DN)*dt);');
  s = troca(s, '  if(TP)turn*=1-.22*TP;\n', '  if(TP)turn*=1-.22*TP;\n  if(SP>0&&av>8&&k.hz===0)turn+=SP*(k.pux*.1+Math.sin(time*5.3+k.ci)*.13+Math.sin(time*12.7+k.ci*2)*.07);\n');
  s = troca(s, '(1-.14*TP),al=', '(1-.14*TP)*(1-.28*DN),al=');
  s = troca(s, 'if(into>.12){if(k.v>6', "if(into>.12){dano(k,'muro',Math.abs(k.v)*into,parte(k,p.nx*sg,p.ny*sg));if(k.v>6");
  s = troca(s, 'if(into>.12)k.v*=.5}}', "if(into>.12){dano(k,'muro',Math.abs(k.v)*into,parte(k,-dx,-dy));k.v*=.5}}}");
  s = troca(s, 'if(rear){const cl=Math.max(0,bk.v-fr.v);', "if(rear){const cl=Math.max(0,bk.v-fr.v);dano(bk,'tras',cl,0);");
  s = troca(s, 'else{const av=(a.v+b.v)/2;', 'else{danoLado(a,b,nx,ny);const av=(a.v+b.v)/2;');
  // rivais tiram o pé quando vão bater atrás de alguém
  s = troca(s, 'return{acc,brk,st,hop:false,hopP:false}}', 'let cola=false,frear=false;if(k.v>12)for(const o of KARTS){const e=o.prog-k.prog,f=k.v-o.v;if(o===k||o.dq||e<=0||f<1.5||Math.abs(o.d-k.d)>1.4)continue;if(e<2+f*.55)cola=true;if(f>4&&e<2+f*.4)frear=true};return{acc:acc&&!cola,brk:brk||frear,st,hop:false,hopP:false}}');
  // rivais sabem que o kart está pior: entram mais devagar e freiam antes
  s = troca(s, '*(RAIN?1-.45*wetAt(k.s):1);const LA=', '*(RAIN?1-.45*wetAt(k.s):1)*(1-.3*(1-(k.sd??1)));const LA='); s = troca(s, 'vc*vc+2*14*s', 'vc*vc+2*(14-4*(1-(k.sd??1)))*s');
  s = troca(s, 'k.dq|0,r(k.tp||0)]', 'k.dq|0,r(k.tp||0),r(k.sd)]'); s = troca(s, 'tp:a[14]||0,', 'tp:a[14]||0,sd:a[15]??1,'); s = troca(s, 'k.tp=s.tp;\n', 'k.tp=s.tp;k.sd=s.sd;\n');
  s = troca(s, '  turboHud(HL);curvaHud();\n', '  visor(HL);curvaHud();\n');
  return s;
};
