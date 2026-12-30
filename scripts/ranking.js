// Ranking dos jogadores deste aparelho (pedido de Jader, 28 dez 2026): lê o histórico que cada perfil guarda no campeonato e no online.
// A corrida avulsa usa os 8 pilotos do jogo, sem perfil, e por isso não conta. Página 0 = geral; páginas 1 a 7 = melhor tempo em cada circuito.
const CODIGO = `let RK=null,RKP=0,RKC=2;
function rankOpen(){RK=(window.LBKP?LBKP.todos():[]).map(p=>{const h=p.h.filter(r=>CIRCS[r.c]&&CC[r.cc]),b={};for(const r of h)if(r.t>0){const k=r.c+'-'+r.cc;if(!(b[k]<=r.t))b[k]=r.t}
    return{u:p.u,av:p.av,me:p.me,n:h.length,v:h.filter(r=>r.p===1).length,pd:h.filter(r=>r.p>0&&r.p<4).length,b}}).filter(p=>p.n);
  RKP=0;RKC=cc;state='rank'}
// geral: vitórias, depois pódios, depois menos corridas para chegar lá; circuito: tempo na cilindrada escolhida
function rankLista(){if(!RKP)return RK.slice().sort((a,b)=>b.v-a.v||b.pd-a.pd||a.n-b.n||(a.u<b.u?-1:1));
  const t=p=>p.b[RKP-1+'-'+RKC]||1e9,A=RK.filter(p=>CC.some((c,j)=>p.b[RKP-1+'-'+j]));return A.sort((a,b)=>t(a)-t(b)||(a.u<b.u?-1:1))}
function rankMuda(dx,dy){sfx('item');if(dx)RKP=(RKP+dx+CIRCS.length+1)%(CIRCS.length+1);if(dy&&RKP)RKC=(RKC+dy+CC.length)%CC.length}
function rankStep(){}
function rankToque(){}
`;
// as teclas (rankStep) ficam em telas.js e o desenho em ../telas.js
module.exports = (s, troca) => {
  s = troca(s, 'function recsScreen(){', CODIGO + 'function recsScreen(){');
  s = troca(s, "go:()=>netOpen()},{n:'TELA'", "go:()=>netOpen()},{n:'RANKING',d:'Vitórias, pódios e melhores tempos de cada jogador',go:()=>rankOpen()},{n:'TELA'");
  s = troca(s, "if(state==='recs'){time+=dt;", "if(state==='rank'){time+=dt;rankStep();musicTick();return}if(state==='recs'){time+=dt;");
  s = troca(s, "state==='title'||state==='recs'||state==='cmenu'", "state==='title'||state==='rank'||state==='recs'||state==='cmenu'");
  s = troca(s, "if(state==='recs')return T('Escape');", "if(state==='rank')return rankToque(x,y);if(state==='recs')return T('Escape');");
  return s;
};
