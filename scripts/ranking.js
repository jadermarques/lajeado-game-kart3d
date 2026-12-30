// Ranking dos jogadores deste aparelho (pedido de Jader, 28 dez 2026): lê o histórico que cada perfil guarda no campeonato e no online.
// A corrida avulsa usa os 8 pilotos do jogo, sem perfil, e por isso não conta. Página 0 = geral; páginas 1 a 7 = melhor tempo em cada circuito.
const CODIGO = `// no celular a lista é menor porque os botões de toque cobrem a parte de baixo
let RK=null,RKP=0,RKC=2;
function rankOpen(){RK=(window.LBKP?LBKP.todos():[]).map(p=>{const h=p.h.filter(r=>CIRCS[r.c]&&CC[r.cc]),b={};for(const r of h)if(r.t>0){const k=r.c+'-'+r.cc;if(!(b[k]<=r.t))b[k]=r.t}
    return{u:p.u,av:p.av,me:p.me,n:h.length,v:h.filter(r=>r.p===1).length,pd:h.filter(r=>r.p>0&&r.p<4).length,b}}).filter(p=>p.n);
  RKP=0;RKC=cc;state='rank'}
// geral: vitórias, depois pódios, depois menos corridas para chegar lá; circuito: tempo na cilindrada escolhida
function rankLista(){if(!RKP)return RK.slice().sort((a,b)=>b.v-a.v||b.pd-a.pd||a.n-b.n||(a.u<b.u?-1:1));
  const t=p=>p.b[RKP-1+'-'+RKC]||1e9,A=RK.filter(p=>CC.some((c,j)=>p.b[RKP-1+'-'+j]));return A.sort((a,b)=>t(a)-t(b)||(a.u<b.u?-1:1))}
function rankMuda(dx,dy){sfx('item');if(dx)RKP=(RKP+dx+CIRCS.length+1)%(CIRCS.length+1);if(dy&&RKP)RKC=(RKC+dy+CC.length)%CC.length}
function rankStep(){const NL=MODE===2?8:10;chBg();cup(118,16,2,true);cup(370,16,2,true);txt('RANKING',256,20,20,'#ffd23f','center');
  const L=rankLista(),X=RKP?[250,340,430]:[250,340,430],nome=RKP?CIRCS[RKP-1].n.replace(/^CIRCUITO (D[OA] )?/,''):'GERAL';
  txt('◀',60,56,14,'#fff','center');txt(nome,256,58,11,'#fff','center');txt('▶',452,56,14,'#fff','center');
  (RKP?CC.map(c=>c.n):['VITÓRIAS','PÓDIOS','CORRIDAS']).forEach((t,j)=>{if(RKP&&j===RKC){ctx.fillStyle='#3a35a0';ctx.fillRect(X[j]-40,80,80,20)}txt(t,X[j],86,8,!RKP||j===RKC?'#ffd23f':'#b9b3ff','center')});
  txt('JOGADOR',82,86,8,'#b9b3ff');
  const V=L.map((p,i)=>[p,i]).slice(0,NL),m=L.findIndex(p=>p.me);if(m>=NL)V[NL-1]=[L[m],m];
  const M=RKP?CC.map((c,j)=>Math.min(...L.map(p=>p.b[RKP-1+'-'+j]||1e9))):null;
  V.forEach(([p,i],k)=>{const y=106+k*28;ctx.fillStyle=p.me?'#3a35a0':k%2?'rgba(255,255,255,.04)':'rgba(255,255,255,.08)';ctx.fillRect(16,y,480,26);
    const sem=RKP&&!p.b[RKP-1+'-'+RKC];txt(sem?'—':(i+1)+'º',36,y+9,9,i<3&&!sem?'#ffd23f':'#cfe0ff','center');
    if(window.R3D&&R3D.on&&p.av){const o=R3D.rostoAv(p.av);ctx.drawImage(o,54,y+1,24*o.width/o.height,24)}
    txt(p.u.toUpperCase(),84,y+9,9,'#fff');
    if(!RKP)[p.v,p.pd,p.n].forEach((v,j)=>txt(''+v,X[j],y+8,10,j?'#fff':'#ffd23f','center'));
    else CC.forEach((c,j)=>{const t=p.b[RKP-1+'-'+j];txt(t?fmt(t):'—',X[j],y+9,9,!t?'#6a6696':t===M[j]?'#ffd23f':'#fff','center')})});
  if(!L.length){const s=RK.length?['Ninguém terminou uma corrida','neste circuito ainda.']:['Nenhuma corrida de jogador ainda.','Corra no CAMPEONATO ou no ONLINE','com o seu perfil para entrar aqui.'];s.forEach((t,k)=>txt(t,256,190+k*20,9,'#cfe0ff','center'))}
  txt('Valem as corridas do campeonato e do online neste aparelho',256,MODE===2?340:396,6,'#b9b3ff','center');
  txt((MODE===2?'':'← → ')+'TROCA A PÁGINA'+(RKP?' · '+(MODE===2?'TOQUE NA CILINDRADA':'↑ ↓ CILINDRADA'):'')+' · '+(MODE===2?'TOQUE AQUI PARA VOLTAR':'ESC VOLTA'),256,MODE===2?356:418,7,'#cfe0ff','center');
  if(hit('ArrowLeft'))rankMuda(-1,0);if(hit('ArrowRight'))rankMuda(1,0);if(hit('ArrowUp'))rankMuda(0,-1);if(hit('ArrowDown'))rankMuda(0,1);if(hit('Escape')||ok()){sfx('item');state='title'}}
function rankToque(x,y){if(y>334)return pressed.Escape=1,true;if(y>44&&y<78){if(x<256)rankMuda(-1,0);else rankMuda(1,0);return true}
  if(y>=78&&y<104&&RKP){const j=[250,340,430].findIndex(q=>Math.abs(x-q)<44);if(j>=0){RKC=j;sfx('item')}}return true}
`;
module.exports = (s, troca) => {
  s = troca(s, 'function recsScreen(){', CODIGO + 'function recsScreen(){');
  // recordes: linhas mais juntas e só a última corrida embaixo, para caber com qualquer número de pistas
  s = troca(s, "const y=94+i*36;ctx.fillStyle=i%2?'rgba(255,255,255,.04)'", "const hl=Math.min(36,Math.floor(312/CIRCS.length)),y=94+i*hl;ctx.fillStyle=i%2?'rgba(255,255,255,.04)'");
  s = troca(s, "txt('('+fmt(r.lap)+')',x,y+9,7,'#9fe8a8','center');txt((r.n||r.runs.length)+((r.n||r.runs.length)===1?' corrida':' corridas'),x,y+20,6,'#b9b3ff','center')", "txt('('+fmt(r.lap)+') · '+(r.n||r.runs.length),x,y+10,7,'#9fe8a8','center')");
  s = troca(s, "txt('CORRIDA (VOLTA) · NÚMERO DE CORRIDAS'", "txt('CORRIDA · (VOLTA) · QUANTAS CORRIDAS'");
  s = troca(s, "24,y+8,8,'#fff');", "24,y+8,7,'#fff');");
  s = troca(s, 'ctx.fillRect(16,y-6,480,34);', 'ctx.fillRect(16,y-6,480,hl-2);');
  s = troca(s, "txt('ÚLTIMAS CORRIDAS · '+", "const u=r.runs[0];txt('ÚLTIMA CORRIDA · '+");
  s = troca(s, "+' '+CC[cc].n,256,352,7,'#ffd23f','center');\n    r.runs.slice(0,3).forEach((u,k)=>txt(u.d+'  '+u.pil+'  '+u.p+'º  '+fmt(u.t)+(u.t===r.race?' ★':''),256,368+k*14,7,'#fff','center'))}", "+' '+CC[cc].n+': '+u.p+'º  '+fmt(u.t)+(u.t===r.race?' ★':''),256,410,7,'#ffd23f','center')}");

  s = troca(s, "go:()=>netOpen()},{n:'TELA'", "go:()=>netOpen()},{n:'RANKING',d:'Vitórias, pódios e melhores tempos de cada jogador',go:()=>rankOpen()},{n:'TELA'");
  s = troca(s, "if(state==='recs'){time+=dt;", "if(state==='rank'){time+=dt;rankStep();musicTick();return}if(state==='recs'){time+=dt;");
  s = troca(s, "state==='title'||state==='recs'||state==='cmenu'", "state==='title'||state==='rank'||state==='recs'||state==='cmenu'");
  s = troca(s, "if(state==='recs')return T('Escape');", "if(state==='rank')return rankToque(x,y);if(state==='recs')return T('Escape');");
  return s;
};
