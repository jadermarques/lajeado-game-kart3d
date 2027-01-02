// Correções de física e de teclas achadas jogando (teste geral, 28 dez 2026).
module.exports = (s, troca) => {
  // telas de mais de 60 Hz: há quadros sem nenhum passo de física e a tecla de pulo ou turbo apertada neles se perdia; ela agora espera o próximo passo
  s = troca(s, 'accT+=dt;while(accT>=DT){update(DT);accT-=DT}', 'accT+=dt;SEMP=accT<DT;while(accT>=DT){update(DT);accT-=DT}');
  s = troca(s, 'step(dt);for(const k in pressed)pressed[k]=0}', "SEMP=false;step(dt);for(const k in pressed)if(!SEMP||!TPASSO.includes(k))pressed[k]=0}");
  s = troca(s, 'let rocket=0;', `let rocket=0,FGAP=false,SEMP=false;const TPASSO=['Space','ShiftLeft','KeyC','KeyX','KeyE','ControlLeft'];
// janela perdeu o foco (Alt+Tab): o navegador não avisa que a tecla foi solta, e o kart seguia acelerando sozinho
addEventListener('blur',()=>{for(const k in keys)keys[k]=0;gpPrev={}});`);
  // o visor de saúde não leva para a corrida nova a perda da anterior
  s = troca(s, 'rocket=0;hlStart()}', 'rocket=0;FGAP=false;SDF=SDQ=0;if(!MUS||MUS.t!==TX)muroSuave();hlStart()}');
  // pausa também na contagem da largada
  s = troca(s, "if(state==='count'){count-=dt;", "if(state==='count'){if(paused)return;count-=dt;");
  // largada foguete também com a tecla W; vale só para quem aperta no fim da contagem, não para quem segura desde o início
  s = troca(s, 'if(keys.ArrowUp&&count<1.4&&count>1)rocket=1;else if(keys.ArrowUp&&count>=1.6)rocket=-1;', 'const ac=!!(keys.ArrowUp||keys.KeyW);if(ac&&!FGAP)rocket=count<1.5&&count>1?1:-1;else if(!ac)rocket=0;FGAP=ac;');
  // empurrão (foguete, derrapagem) não freia de uma vez quem já está acima do limite, como ao sair da pista
  s = troca(s, 'k.boost-=dt;k.v=Math.min(vmax,k.v+40*dt)}', 'k.boost-=dt;if(k.v<vmax)k.v=Math.min(vmax,k.v+40*dt)}');
  // kart x kart: quem passa no viaduto não bate em quem passa na rua de baixo; encostados de lado, a perda de .4 m/s é por
  // batida, não por quadro (eram 24 m/s por segundo: dois rivais encostados paravam no meio da pista)
  s = troca(s, 'if(d<1.6&&d>0){', 'if(d<1.6&&d>0&&(Math.abs(a.prog-b.prog)<60||Math.abs(elv(a.s)-elv(b.s))<2.5)){');
  s = troca(s, 'const av=(a.v+b.v)/2;a.v=a.v*.8+av*.2-.4;b.v=b.v*.8+av*.2-.4}', 'const av=(a.v+b.v)/2,tc=a.tc||(a.tc={}),p=time-(tc[j]??-9)>.25?.4:.05;tc[j]=time;a.v=a.v*.8+av*.2-p;b.v=b.v*.8+av*.2-p}');
  // muro que avança de repente (canto de prédio): em vez de jogar o kart vários metros para o lado num quadro só, vira um funil
  s = troca(s, 'function moveK(k,dt){', `let MUS=null;
function muroSuave(){const FL=new Float32Array(N).fill(1e9),FR=new Float32Array(N).fill(1e9);
  // prédio de esquina que avança para dentro do limite: o kart para na parede, não dentro dela
  for(const w of FAC){if(w.tr||w.ln||w.zb>1||w.zt<1.2)continue;const ln=Math.hypot(w.x2-w.x1,w.y2-w.y1),m=Math.max(1,Math.ceil(ln/.7));let h=-1;
    for(let t=0;t<=m;t++){const x=w.x1+(w.x2-w.x1)*t/m,y=w.y1+(w.y2-w.y1)*t/m,p=proj(x,y,h),i=p.i,e=Math.abs(p.d);h=i;if(e<HWA[i]+.3||e>(p.d>0?WRA:WLA)[i]+.5||Math.hypot(x-TX[i],y-TY[i])>e+DS*1.5||w.el&&Math.abs(w.el-elv(p.s))>2.5)continue;const A=p.d>0?FR:FL;for(let j=i-1;j<=i+1;j++){const q=P2P?clamp(j,0,N-1):(j+N)%N;A[q]=Math.min(A[q],e)}}}
  const f=(W,F)=>{const o=new Float32Array(N);for(let i=0;i<N;i++)o[i]=Math.max(HWA[i]+.3,Math.min(W[i],F[i])-1);const g=DS*.5,q=P2P?1:2;for(let i=1;i<N*q;i++)o[i%N]=Math.max(HWA[i%N]+.3,Math.min(o[i%N],o[(i-1)%N]+g));for(let i=N*q-2;i>=0;i--)o[i%N]=Math.max(HWA[i%N]+.3,Math.min(o[i%N],o[(i+1)%N]+g));return o};MUS={t:TX,l:f(WLA,FL),r:f(WRA,FR)}}
function moveK(k,dt){`);
  s = troca(s, 'const WALL=Math.max(HWA[p.i]+.3,(p.d>0?WRA[p.i]:WLA[p.i])-1.0);if(Math.abs(p.d)>WALL)', 'if(!MUS||MUS.t!==TX)muroSuave();const WM=p.d>0?MUS.r:MUS.l,wf=clamp(p.s/DS-p.i,0,1),WALL=WM[p.i]*(1-wf)+WM[P2P?Math.min(N-1,p.i+1):(p.i+1)%N]*wf;if(Math.abs(p.d)>WALL)');
  // carros estacionados (posições vindas do desenho em 3D, mundo.js): o kart bate neles em vez de passar por dentro
  s = troca(s, 'function moveK(k,dt){', `let CPA=null;
function parados(){const c=new Map();for(const o of window.R3D&&R3D.on&&R3D.parados||[])for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const q=(Math.floor(o[0]/12)+a)+','+(Math.floor(o[1]/12)+b);let l=c.get(q);if(!l)c.set(q,l=[]);l.push(o)}CPA={t:R3D.parados,c}}
function batePara(k,dt){const l=CPA.c.get(Math.floor(k.x/12)+','+Math.floor(k.y/12));if(!l)return;
  for(const [cx,cy,an,hl,hw,e] of l){const c=Math.cos(an),s=Math.sin(an),dx=k.x-cx,dy=k.y-cy,u=dx*c+dy*s,v=dy*c-dx*s,A=hl+.75,B=hw+.75;if(Math.abs(u)>=A||Math.abs(v)>=B||Math.abs(elv(k.s)-e)>2.5)continue;
    // sai pelo lado mais perto que não caia dentro do muro
    let m=null;for(const [f,x,y] of [[A-u,c,s],[A+u,-c,-s],[B-v,-s,c],[B+v,s,-c]]){const p=proj(k.x+x*f,k.y+y*f,k.idx),W=(p.d>0?MUS.r:MUS.l)[p.i],q=f+(Math.abs(p.d)>W+.05?50:0);if(!m||q<m.q)m={q,f,x,y}}
    k.x+=m.x*m.f;k.y+=m.y*m.f;const into=-(Math.cos(k.m)*m.x+Math.sin(k.m)*m.y)*Math.sign(k.v);
    if(into>.12){dano(k,'muro',Math.abs(k.v)*into,parte(k,-m.x,-m.y));if(k.v>6&&k.bump<=0){k.bump=.3;if(k===PL)sfx('bump')}k.v*=into>.6?(Math.abs(k.v)>5?.5:.85):Math.abs(k.v)>5?.85:.98;
      // raspou de lado: endireita ao longo do carro, como no muro
      if(into<=.6&&Math.abs(k.v)>1){const ta=Math.atan2(m.x,-m.y),tg=Math.cos(adiff(k.m,ta))>0?ta:ta+Math.PI;k.m+=adiff(tg,k.m)*.4;k.a+=adiff(tg,k.a)*.2}
      // escorrega para o lado da pista, para ninguém ficar preso de frente para o carro
      const p=proj(k.x,k.y,k.idx),g=-Math.sign(p.d)*3*dt;k.x+=p.nx*g;k.y+=p.ny*g}}}
function moveK(k,dt){`);
  s = troca(s, "k.v*=.5}}}\n  k.bump-=dt;", "k.v*=.5}}}\n  if(window.R3D&&R3D.on&&R3D.parados){if(!CPA||CPA.t!==R3D.parados)parados();batePara(k,dt)}\n  k.bump-=dt;");
  // pistas abertas (5, 6 e 7): as duas pontas da rua são fechadas; de contramão o kart saía do mapa e andava sem fim no vazio
  s = troca(s, 'k.x+=Math.cos(k.m)*k.v*dt;k.y+=Math.sin(k.m)*k.v*dt;\n', `k.x+=Math.cos(k.m)*k.v*dt;k.y+=Math.sin(k.m)*k.v*dt;
  if(P2P&&(k.idx<20||k.idx>N-22)){const c=k.idx<20,i=c?2:N-4,g=c?-1:1,u=((k.x-TX[i])*TNX[i]+(k.y-TY[i])*TNY[i])*g;if(u>0&&u<60){const nx=TNX[i]*g,ny=TNY[i]*g,into=(Math.cos(k.m)*nx+Math.sin(k.m)*ny)*Math.sign(k.v);k.x-=nx*u;k.y-=ny*u;if(into>.12){dano(k,'muro',Math.abs(k.v)*into,parte(k,nx,ny));if(k.v>6&&k.bump<=0){k.bump=.3;if(k===PL)sfx('bump')}k.v*=Math.abs(k.v)>5?.6:.85}}}
`);
  return s;
};
