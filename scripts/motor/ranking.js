// Ranking dos jogadores deste aparelho (pedido de Jader, 28 dez 2026): lê o histórico que cada perfil guarda no campeonato e no online.
// A corrida avulsa usa os 8 pilotos do jogo, sem perfil, e por isso não conta. Página 0 = geral; páginas 1 a 7 = melhor tempo em cada circuito.
let RK=null,RKP=0,RKC=2;
function rankOpen(){RK=(window.LBKP?LBKP.todos():[]).map(p=>{const h=p.h.filter(r=>CIRCS[r.c]&&CC[r.cc]),b={};for(const r of h)if(r.t>0){const k=r.c+'-'+r.cc;if(!(b[k]<=r.t))b[k]=r.t}
    return{u:p.u,av:p.av,me:p.me,n:h.length,v:h.filter(r=>r.p===1).length,pd:h.filter(r=>r.p>0&&r.p<4).length,b}}).filter(p=>p.n);
  RKP=0;RKC=cc;state='rank'}
// geral: vitórias, depois pódios, depois menos corridas para chegar lá; circuito: tempo na cilindrada escolhida
function rankLista(){if(!RKP)return RK.slice().sort((a,b)=>b.v-a.v||b.pd-a.pd||a.n-b.n||(a.u<b.u?-1:1));
  const t=p=>p.b[RKP-1+'-'+RKC]||1e9,A=RK.filter(p=>CC.some((c,j)=>p.b[RKP-1+'-'+j]));return A.sort((a,b)=>t(a)-t(b)||(a.u<b.u?-1:1))}
function rankMuda(dx,dy){sfx('item');if(dx)RKP=(RKP+dx+CIRCS.length+1)%(CIRCS.length+1);if(dy&&RKP)RKC=(RKC+dy+CC.length)%CC.length}
function rankStep(){if(hit('ArrowLeft'))rankMuda(-1,0);if(hit('ArrowRight'))rankMuda(1,0);if(hit('ArrowUp'))rankMuda(0,-1);if(hit('ArrowDown'))rankMuda(0,1);if(hit('Escape')||ok()){sfx('item');state='title'}}
let RCI=0;
function recsAbre(){RCI=LOADED>=0?LOADED:pick;state='recs'}
function recsMuda(d){RCI=(RCI+d+CIRCS.length)%CIRCS.length;sfx('item')}
function recsScreen(){if(hit('ArrowUp')||hit('ArrowLeft'))recsMuda(-1);if(hit('ArrowDown')||hit('ArrowRight'))recsMuda(1)}
