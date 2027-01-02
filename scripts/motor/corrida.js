// Só no Kart 3D (etapa 1 das melhorias, 28 dez 2026): corrida melhor, sem mexer na física nem nas regras.
// 1. LENTE: a câmera abre com a velocidade e mais no turbo (R3D.lente, lida em mundo.js); tremor curto na batida e no turbo.
//    Tecla L na abertura liga e desliga. 2. RIVAL: um rival por corrida (no campeonato, o mais perto na tabela), com a
//    distância em segundos, e quem vem logo à frente e logo atrás ao lado da posição. 3. JOGAR AGORA: primeira linha do
//    menu, repete a última corrida avulsa; no resultado, PRÓXIMA PISTA. 4. DICAS: derrapagem, vácuo e turbo, pequenas,
//    no canto, até o jogador fazer cada uma (ou três vezes). Tudo guardado no aparelho em 'lbk3-e1'.
const CODIGO = `
// ---- etapa 1: lente, rival, jogar agora e dicas (scripts/motor/corrida.js)
let E1={lente:1,ult:null,dica:{d:0,v:0,t:0}};try{const o=JSON.parse(localStorage.getItem('lbk3-e1')||'null');if(o&&typeof o==='object'){E1.lente=o.lente===0?0:1;if(o.ult&&o.ult.ci>=0)E1.ult={ci:o.ult.ci|0,cc:clamp(o.ult.cc|0,0,2),sel:clamp(o.ult.sel|0,0,7)};if(o.dica)for(const k of 'dvt')E1.dica[k]=o.dica[k]|0}}catch(e){}
function e1Salva(){try{localStorage.setItem('lbk3-e1',JSON.stringify(E1))}catch(e){}}
let LEN=0,TRM=0;
function lenteStep(dt){let a=0;if(E1.lente&&PL&&!PL.fin&&!PL.dq&&(state==='race'||state==='count')){const vm=CC[cc].v*(CIR.vmul?CIR.vmul[cc]:1);a=.11*clamp((PL.v/vm-.45)/.55,0,1.15)+.14*Math.max(PL.tp||0,PL.boost>0?.6:0)}
  LEN+=(a-LEN)*Math.min(1,dt*(a>LEN?4:2.2));if(LEN<.002)LEN=0;if(window.R3D)R3D.lente=LEN}
function treme1(f){if(E1.lente)TRM=Math.max(TRM,Math.min(7,f))}
function tremor(){if(!(TRM>.05)){TRM=0;return 0}const v=TRM*Math.sin(time*71)*RS;TRM*=.86;return v}
// rival: no campeonato, quem está mais perto do jogador na tabela; fora dele, o rival mais forte da corrida
let RVK=null,RV=null,E1S=null;
function rivalDe(){if(RVK===KARTS)return RV;RVK=KARTS;RV=null;const c=KARTS.filter(k=>k!==PL&&!k.dq);if(!c.length||QL)return null;
  if(NET){RV=c.find(k=>k.pid>=0)||null;if(RV)return RV}
  if(CH&&CH.pts&&CH.round>0){const me=CH.pts[PL.ci];RV=c.slice().sort((a,b)=>Math.abs(CH.pts[a.ci]-me)-Math.abs(CH.pts[b.ci]-me)||CH.pts[b.ci]-CH.pts[a.ci])[0]}
  else RV=c.slice().sort((a,b)=>b.skill-a.skill)[0];return RV}
function e1Nome(k){return(k.pname||nomeDe(k.ci)).toUpperCase()}
function e1Seg(k){const d=k.prog-PL.prog,v=Math.max(8,d>0?PL.v:k.v);return d/v}
function e1Num(t){const a=Math.abs(t);return(a>=10?Math.round(a)+'':a.toFixed(1).replace('.',','))+' s'}
function e1Txt(t,x,y,f,c,al){ctx.font=f+' '+FPOS;ctx.textAlign=al||'left';ctx.textBaseline='top';ctx.fillStyle='rgba(0,0,0,.8)';ctx.fillText(t,x+1,y+1.5);ctx.fillStyle=c;ctx.fillText(t,x,y)}
function e1Caixa(x,y,w,h,c){ctx.fillStyle='rgba(16,18,44,.82)';ctx.beginPath();ctx.roundRect(x,y,w,h,5);ctx.fill();ctx.strokeStyle=c;ctx.lineWidth=1.5;ctx.stroke()}
// dicas da primeira corrida: uma por vez; somem quando o jogador faz o que a dica ensina, ou depois de três vezes
let DCA=null,DCT=0,DCW=0;
function e1Fez(q){if(E1.dica[q]<9){E1.dica[q]=9;e1Salva()}if(DCA===q)DCT=Math.min(DCT,.4)}
function e1Dica(){const toque=MODE===2,D=E1.dica;if(DCT>0){DCT-=1/60;if(DCT<=0){DCA=null;DCW=6}return}if(DCW>0){DCW-=1/60;return}
  if(state!=='race'||QL||NET||PL.fin||PL.dq||raceT<4||PL.spin>0)return;let q=null;
  if(D.v<3&&PL.draft&&PL.dt2>.3)q='v';
  else if(D.d<3&&!PL.drift&&PL.v>14){const m=curvaProx();if(m&&m.n>=1&&m.d<75&&m.d>25)q='d'}
  if(!q&&D.t<3&&PL.tb>0&&!(PL.tt>0)&&raceT>9&&PL.v>16&&turboReta(PL,CC[cc].v*(CIR.vmul?CIR.vmul[cc]:1),1))q='t';
  if(q){DCA=q;DCT=q==='d'?5:4.5;D[q]++;e1Salva()}}
function e1DicaHud(x,y){if(!DCA||DCT<=0)return;const toque=MODE===2,T={d:['DERRAPAGEM',toque?'Na curva, segure PULO e vire.':'Na curva, segure ESPAÇO e vire.','Solte na saída e ganhe impulso.'],v:['VÁCUO','Colado atrás de um rival','você ganha velocidade para passar.'],t:['TURBO',toque?'Reta livre: toque em TURBO.':'Reta livre: aperte X.','São 3 por corrida.']}[DCA];
  ctx.save();ctx.globalAlpha=Math.min(1,DCT*3,1);e1Caixa(x-176,y,176,50,'#5fd2ff');e1Txt('DICA · '+T[0],x-168,y+5,'700 11px','#9fdcff');e1Txt(T[1],x-168,y+19,'600 12px','#fff');e1Txt(T[2],x-168,y+33,'600 12px','#fff');ctx.restore()}
function e1Hud(HL,HR){if(!PL||QL)return;
  if(E1S!==KARTS&&state==='race'){E1S=KARTS;if(!CH&&!NET){E1.ult={ci:CI,cc,sel};e1Salva()}}
  if(state!=='race'||PL.dq||PL.fin)return;const X=HR+504,Y=MODE===2?108:46;
  const r=rivalDe();if(r&&!r.dq){const t=e1Seg(r),fr=t>0,rt=window.R3D&&R3D.on&&!r.pname&&!AVS[r.ci]?R3D.retrato(r.ci):null;
    e1Caixa(X-132,Y,132,36,'#b16cff');if(rt){ctx.save();ctx.beginPath();ctx.roundRect(X-128,Y+4,32,28,3);ctx.clip();ctx.imageSmoothingEnabled=true;ctx.drawImage(rt,rt.width*.3,rt.height*.04,rt.width*.44,rt.height*.47,X-128,Y+4,32,28);ctx.restore()}else{ctx.fillStyle=CHARS[r.ci].kart;ctx.fillRect(X-128,Y+4,32,28)}
    e1Txt('RIVAL',X-91,Y+3,'700 9px','#d3b3ff');const n=e1Nome(r);e1Txt(n.length>13?n.slice(0,12)+'.':n,X-91,Y+11,'italic 800 13px','#fff');
    e1Txt(r.fin?'JÁ CHEGOU':Math.abs(t)<.05?'LADO A LADO':e1Num(t)+(fr?' à frente':' atrás'),X-91,Y+23,'700 10px',r.fin||fr?'#ff9f9f':'#8ff0b0')}
  e1Dica();e1DicaHud(X,Y+42);
  // quem vem logo à frente e logo atrás
  const o=KARTS.filter(k=>!k.dq&&k!==PL);let a=null,b=null;for(const k of o){const d=k.prog-PL.prog;if(d>0&&!k.fin&&(!a||d<a.prog-PL.prog))a=k;if(d<=0&&(!b||d>b.prog-PL.prog))b=k}
  const x=HL+SOBE+104,nm=k=>{const n=e1Nome(k).split(' ');return n[n.length-1].slice(0,10)};
  if(a)e1Txt('▲ '+nm(a)+'  '+e1Num(e1Seg(a)),x,368,'700 12px','#ffb0b0');if(b)e1Txt('▼ '+nm(b)+'  '+e1Num(e1Seg(b)),x,382,'700 12px','#a5f3c0')}
// jogar agora: repete a última corrida avulsa (ou começa pelo Centro em 100cc)
function e1Ult(){const u=E1.ult||{ci:0,cc:1,sel};return{ci:u.ci<CIRCS.length?u.ci:0,cc:u.cc,sel:u.sel}}
function e1Corre(ci){CH=null;if(ci===LOADED){newRace();return}pick=ci;state='loading';ctx.fillStyle='#1d1b4a';ctx.fillRect(-OX,0,WL,448);txt('MONTANDO O CIRCUITO...',256,200,14,'#ffd23f','center');txt(CIRCS[ci].n,256,240,10,'#fff','center');
  setTimeout(async()=>{await loadCircuit(ci);CH=null;newRace();snap()},40)}
function jogarAgora(){const u=e1Ult();cc=u.cc;sel=u.sel;e1Corre(u.ci)}
function proximaPista(){e1Corre((CI+1)%CIRCS.length)}
`;
module.exports = (s, troca) => {
  s = troca(s, 'let camD=CAMD;', CODIGO + 'let camD=CAMD;');
  // lente e tremor
  s = troca(s, 'cam.y=PL.y-camD*Math.sin(cam.a)}', 'cam.y=PL.y-camD*Math.sin(cam.a);lenteStep(dt)}');
  s = troca(s, '{const sy=cobY();if(window.R3D)R3D.treme=sy;limpa(sy)};', '{const sy=cobY()+tremor();if(window.R3D)R3D.treme=sy;limpa(sy)};');
  s = troca(s, "k.bump=.3;if(k===PL)sfx('bump')", "k.bump=.3;if(k===PL){sfx('bump');treme1(Math.abs(k.v)*.2)}", 4);
  s = troca(s, "if(k===PL){sfx('boost');msg=k.tb===1?'RESTA 1 TURBO'", "if(k===PL){treme1(3);e1Fez('t');sfx('boost');msg=k.tb===1?'RESTA 1 TURBO'");
  s = troca(s, "if(hit('KeyT')&&state==='title'){state='recs';sfx('item');return}", "if(hit('KeyL')&&state==='title'){E1.lente=E1.lente?0:1;e1Salva();sfx('item')}if(hit('KeyT')&&state==='title'){state='recs';sfx('item');return}");
  // rival, distâncias e dicas
  s = troca(s, 'visor(HL+SOBE);curvaHud();', 'visor(HL+SOBE);curvaHud();e1Hud(HL,HR);');
  s = troca(s, "if(k.dc>1){k.boost=Math.max(k.boost,k.dc>2?1.1:.6);if(k===PL)sfx('boost')}", "if(k.dc>1){k.boost=Math.max(k.boost,k.dc>2?1.1:.6);if(k===PL){sfx('boost');e1Fez('d')}}");
  // jogar agora no menu e próxima pista no resultado
  s = troca(s, 'function tmGo(i){', "TMENU.unshift({n:'JOGAR AGORA',get d(){const u=e1Ult();return CIRCS[u.ci].n.replace(/^CIRCUITO (D[AO] )?/,'')+' · '+CC[u.cc].n+' · '+nomeDe(u.sel)+(E1.ult?' (a última corrida)':'')},go:()=>jogarAgora()});\nfunction tmGo(i){");
  s = troca(s, 'TMY=164;', 'TMY=138;');
  s = troca(s, "txt('↑ ↓ ESCOLHE · ENTER CONFIRMA',256,TMY+h+8,7,'#cfe0ff','center')}", "txt('↑ ↓ ESCOLHE · ENTER CONFIRMA',256,TMY+h+7,7,'#cfe0ff','center');if(window.R3D&&R3D.on)txt('L LENTE DE VELOCIDADE: '+(E1.lente?'LIGADA':'DESLIGADA'),-OX+8,436,6,'#8f8cc8')}");
  s = troca(s, "['CORRER DE NOVO','TROCAR PILOTO'];opts.forEach((o,i)=>txt((menuI===i?'▶ ':'  ')+o,256,374+i*20,10", "NET?['CORRER DE NOVO','TROCAR PILOTO']:['CORRER DE NOVO','PRÓXIMA PISTA','TROCAR PILOTO'];opts.forEach((o,i)=>txt((menuI===i?'▶ ':'  ')+o,256,(opts.length>2?368+i*16:374+i*20),10");
  s = troca(s, "if(hit('ArrowUp')||hit('ArrowDown'))menuI^=1;if(netCorre())", "if(NET){if(hit('ArrowUp')||hit('ArrowDown'))menuI^=1}else{if(hit('ArrowUp'))menuI=(menuI+2)%3;if(hit('ArrowDown'))menuI=(menuI+1)%3}if(netCorre())");
  s = troca(s, "else if(menuI===0)newRace();else state='select'}musicTick();return}", "else if(menuI===0)newRace();else if(menuI===1)proximaPista();else state='select'}musicTick();return}");
  s = troca(s, "if(Y>365&&Y<392){newRace()}else if(Y>392){state='select'}return}", "if(NET){if(Y>365&&Y<392){newRace()}else if(Y>392){state='select'}return}if(Y>362&&Y<=381)newRace();else if(Y>381&&Y<=397)proximaPista();else if(Y>397)state='select';return}");
  return s;
};
