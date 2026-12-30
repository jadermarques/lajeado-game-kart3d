// Telas no estilo do menu novo (pedido de Jader, 30 dez 2026): campeonato, online, ranking, recordes, escolha do piloto e "montando a pista".
// O desenho fica em ../telas.js (camada por cima do jogo, como ../menu.js). Aqui ficam as teclas e o que a camada pode ler e chamar (TAPI).
// Regra: a camada nunca guarda estado do jogo; lê CH, NET, netCr... a cada quadro e só mexe na página quando o texto muda.
const TECLAS = {
  // ranking: ◀ ▶ troca a página (geral e pistas), ▲ ▼ troca a velocidade
  rankStep: `function rankStep(){if(hit('ArrowLeft'))rankMuda(-1,0);if(hit('ArrowRight'))rankMuda(1,0);if(hit('ArrowUp'))rankMuda(0,-1);if(hit('ArrowDown'))rankMuda(0,1);if(hit('Escape')||ok()){sfx('item');state='title'}}`,
  // recordes: a lista das pistas anda com ▲ ▼ (◀ ▶ também)
  recsScreen: `let RCI=0;
function recsAbre(){RCI=LOADED>=0?LOADED:pick;state='recs'}
function recsMuda(d){RCI=(RCI+d+CIRCS.length)%CIRCS.length;sfx('item')}
function recsScreen(){if(hit('ArrowUp')||hit('ArrowLeft'))recsMuda(-1);if(hit('ArrowDown')||hit('ArrowRight'))recsMuda(1)}`,
  campScreen: '',
  campStep: `function campStep(){if(CH.on){ncStep();return}
  if([hit('ArrowUp'),hit('ArrowDown'),hit('ArrowLeft'),hit('ArrowRight')].includes(true)){menuI^=1;sfx('item')}
  if(hit('Escape')){state='title';return}
  if(ok()){sfx('item');if(CHP==='end'){if(menuI===1){chFinale();return}CH=null;HLF.clear();chSave();state='title';return}if(menuI===1){state='title';return}
    if(CHP==='intro'){if(CH.grid)chStartRace();else chStartQuali()}else if(CHP==='qres')chStartRace();else if(CHP==='table')chGo()}}`,
  cmenuStep: `// campeonato salvo: etapa, lugar e pontos de quem estava jogando
function campSalvo(){const o=chLoad();if(!o)return null;const C0=CH;let t;try{CH=o;t=chTable()}finally{CH=C0}return{o,lugar:t.findIndex(r=>r.ci===o.sel)+1,pts:o.pts[o.sel],nome:pf()?pf().u.toUpperCase():nomeDe(o.sel)}}
function cmenuStep(){if(hit('ArrowUp')||hit('ArrowLeft')){menuI=(menuI+2)%3;sfx('item')}if(hit('ArrowDown')||hit('ArrowRight')){menuI=(menuI+1)%3;sfx('item')}if(hit('Escape')){state='title';return}
  if(ok()){sfx('item');const o=chLoad();if(menuI===0&&o)chResume(o);else if(menuI===1){ccNext='camp';state='ccsel'}else state='title'}}`,
  // campeonato online: as regras ficam em camponline.js
  ncStep: `function ncStep(){if(CHP!=='qwait'&&[hit('ArrowUp'),hit('ArrowDown'),hit('ArrowLeft'),hit('ArrowRight')].includes(true)){menuI^=1;sfx('item')}
  if(hit('Escape')){if(CHP==='end'){netLeave();CH=null;state='title'}else if(ncSai())ncDeixa();return}
  if(!ok()||CHP==='qwait')return;if(CHP==='end'){sfx('item');if(menuI){chFinale();return}netLeave();CH=null;state='title';return}
  if(menuI){sfx('item');ncDeixa();return}if(!NET||!NET.host||CHP!=='table'&&netFalta()){sfx('bump');return}
  sfx('item');if(CHP==='table'){if(CH.round<CIRCS.length)ncVai();else ncFim()}else if(CH.grid)netStart();else ncQuali()}`,
  // online: a lista de opções de "criar sala" é uma só, para o desenho e para as teclas. Opção nova = um item a mais aqui.
  netScreen: `function netLinhas(){const c=netCr,sv=c.tipo?ncSalvo():null,ct=!!(sv&&c.cont);if(c.cc==null)c.cc=cc;return[
  {rot:'TIPO',val:c.tipo?'CAMPEONATO':'CORRIDA',nota:c.tipo?'As '+CIRCS.length+' pistas em ordem, com pontos':'Uma pista só',muda:d=>netTroca(0,d)},
  c.tipo?{rot:'ETAPAS',val:ct?'CONTINUAR NA '+(sv.round+1)+'ª':'DA 1ª ETAPA',nota:ct?'Salvo com '+sv.hum[1].name+': quem entrar segue com os pontos dele':sv?'Ou continue o campeonato salvo':'Os pontos ficam salvos no seu aparelho',muda:d=>netTroca(1,d)}
    :{rot:'PISTA',val:netShort(c.ci),muda:d=>netTroca(1,d)},
  {rot:'VELOCIDADE',val:CC[ct?sv.cc:c.cc].n,nota:CCD[ct?sv.cc:c.cc]+' · vale para todos da sala',muda:d=>netTroca(2,d)},
  {rot:'SALA',val:c.open?'ABERTA':'PRIVADA',nota:c.open?'Aparece na lista para quem abrir o jogo':'Só entra quem tiver o código ou o link',muda:d=>netTroca(3,d)},
  {botao:'CRIAR SALA',go:()=>netCreate()},{botao:'VOLTAR',go:()=>{NP='menu'}}]}
function netLinha(i,d){const l=netLinhas()[i];if(!l)return;netCr.row=i;if(l.muda)l.muda(d||1);else l.go()}
function netFoco(k){netK=k;netMoved=true;sfx('item')}
// código da sala: também com o controle, ▲ ▼ troca o número e ◀ ▶ muda de casa
let NCP=0;
function netCasa(p,d){p=Math.max(0,Math.min(p,netBuf.length,3));const n=netBuf[p],v=n==null?(d>0?0:9):(+n+d+10)%10;netBuf=netBuf.slice(0,p)+v+netBuf.slice(p+1);NCP=p;sfx('item')}
function netPronta(){return !!NET&&NET.host&&NET.players.length>1&&NET.players.every(p=>p.ld)}`,
  netSelectBar: `// escolhe o kart; na sala, avisa os outros
function selMuda(i){if(i===sel)return;sel=i;sfx('item');if(NET){const me=NET.players.find(p=>p.id===NET.myId);if(me)me.sel=sel;if(NET.host)netBroadcastPlayers();else netSendAll({t:'sel',sel})}}
function selCC(d){if(NET&&!NET.host)return;cc=(cc+d+3)%3;sfx('item');if(NET)netSendAll({t:'cc',cc})}`,
  finMsg: `let TFIN=null;
function finMsg(t,p){TFIN={t,p:clamp(p,0,1)};if(window.LBKT)LBKT.ve(TAPI)}`,
};
const API = `const TAPI={get estado(){return state},get final(){return TFIN},get CIRCS(){return CIRCS},get CHARS(){return CHARS},CC,CCD,get cc(){return cc},get sel(){return sel},get pick(){return pick},get menuI(){return menuI},set menuI(v){menuI=v},
 sfx,nomeDe,netShort,netRoomName,KCOR,tecla(k){pressed[k]=1},get toque(){return MODE===2},
 cc_(i){if(cc===i)pressed.Enter=1;else{cc=i;sfx('item')}},
 get CH(){return CH},get CHP(){return CHP},chTable,campSalvo,qLaps,ptsTxt,
 get RK(){return RK},get RKP(){return RKP},set RKP(v){RKP=v},get RKC(){return RKC},set RKC(v){RKC=v},rankLista,rankMuda,
 get REC(){return REC},get RCI(){return RCI},set RCI(v){RCI=v},recsMuda,
 get NET(){return NET},get NP(){return NP},get netRooms(){return netRooms},get netK(){return netK},get netName(){return netName},get netNote(){return netNoteT>0?netNote:''},get netBuf(){return netBuf},get NCP(){return Math.min(NCP,netBuf.length,3)},
 get procura(){return performance.now()<netScanEnd},NETOPEN,NETMAX,get netCr(){return netCr},netItems,netAct,netFoco,netLinhas,netLinha,netCasa,netPronta,netFalta,
 ncOpts,ncAviso,get ncCont(){return !!(NET&&NET.camp&&netCr.cont&&ncSalvo())},get criaCi(){const sv=netCr.tipo&&netCr.cont?ncSalvo():null;return netCr.tipo?sv?sv.round:0:netCr.ci},
 selMuda,selCC,get TTM(){return TTM},get CHSEL(){return CHSEL},ttPista,get recSel(){return (REC[CI+'-'+cc]||{}).lap}};
`;
// troca uma função inteira (da linha "function nome(" até a próxima linha que começa na margem)
function fun(s, nome, novo) {
  const a = s.indexOf('\nfunction ' + nome + '('); if (a < 0 || s.indexOf('\nfunction ' + nome + '(', a + 1) > 0) throw new Error('telas.js: função ' + nome);
  const m = /\n(?=\S)/g; m.lastIndex = a + 1; const f = m.exec(s); return s.slice(0, a + 1) + novo + s.slice(f.index + (novo ? 0 : 1));
}
const rx = (s, re, novo) => { if (!re.test(s)) throw new Error('telas.js: trecho ' + String(re).slice(0, 60)); return s.replace(re, () => novo); };
module.exports = (s, troca) => {
  for (const n in TECLAS) s = fun(s, n, TECLAS[n]);
  s = fun(s, 'chStand', ''); s = fun(s, 'rankToque', '');
  s = troca(s, 'const MAPI={', API + 'const MAPI={');
  s = troca(s, "recs(){state='recs'}", 'recs(){recsAbre()}');
  s = troca(s, 'if(window.LBKM)LBKM.ve(state);', "if(state!=='loading')TFIN=null;if(window.LBKM)LBKM.ve(state);if(window.LBKT)LBKT.ve(TAPI);");
  s = troca(s, "if(state==='rank')return rankToque(x,y);", '');
  // a velocidade do campeonato não precisa mais da pista girando atrás
  s = troca(s, "if(state==='title'||state==='circ'||state==='ccsel'){time+=dt;demoA+=dt;", "if(state==='ccsel'){time+=dt;const g=hit('ArrowUp')||hit('ArrowLeft')?2:hit('ArrowDown')||hit('ArrowRight')?1:0;if(g){cc=(cc+g)%3;sfx('item')}if(hit('Escape')){state='title';sfx('item')}else if(ok())ccGo();musicTick();return}\n  if(state==='title'||state==='circ'){time+=dt;demoA+=dt;");
  s = rx(s, /\n    if\(state==='ccsel'\)\{ccScreen\(\);[^\n]*/, '');
  // escolha do piloto: ◀ ▶ e ▲ ▼ andam nos cartões; na sala, ▲ ▼ do dono troca a velocidade
  s = rx(s, /selectScreen\(\);if\(TTM&&!NET\)txt\([^\n]*?netSelectBar\(\);const s0=sel;if\(hit\('ArrowLeft'\)\)\{sel=\(sel\+7\)%8;sfx\('item'\)\}if\(hit\('ArrowRight'\)\)\{sel=\(sel\+1\)%8;sfx\('item'\)\}\n[^\n]*\n[^\n]*\n/,
    "avNet(NET?[...NET.players].sort((a,b)=>(a.id===NET.myId)-(b.id===NET.myId)).map(p=>({...p,ci:p.sel})):[]);if(hit('ArrowLeft'))selMuda((sel+7)%8);if(hit('ArrowRight'))selMuda((sel+1)%8);\n    {const u=hit('ArrowUp'),d=hit('ArrowDown');if(NET&&NET.host){if(u)selCC(1);if(d)selCC(-1)}else if(u||d)selMuda((sel+4)%8)}\n");
  s = fun(s, 'selectScreen', '');
  s = troca(s, "state=CHSEL?'title':TTM?'tt':'circ';CHSEL=false;sfx('item')", "const tt=TTM;state=tt?'tt':'title';if(!tt&&!CHSEL&&window.LBKM)LBKM.abre('prep',MAPI);CHSEL=false;sfx('item')");
  s = troca(s, "(state==='select'&&!NET)||state==='tt'", "state==='select'||state==='tt'");
  // online
  s = troca(s, 'netTick();netScreen();musicTick()}', 'netTick();musicTick()}');
  s = troca(s, 'open:true,row:4,tipo:0,cont:!!ncSalvo()}', 'open:true,row:0,tipo:0,cont:!!ncSalvo()};netCr.row=netLinhas().findIndex(x=>x.botao)');
  s = rx(s, /  else if\(NP==='create'\)\{const c=netCr;if\(c\.cc==null\)[^\n]*\n[^\n]*\n[^\n]*\n/, `  else if(NP==='create'){const c=netCr,l=netLinhas(),n=l.length;if(!(c.row>=0&&c.row<n))c.row=l.findIndex(x=>x.botao);if(up||dn){c.row=(c.row+(up?n-1:1))%n;sfx('item')}
    if(l[c.row].muda){if(lf||rt)netLinha(c.row,lf?-1:1);else if(en){c.row++;sfx('item')}}else if(en)l[c.row].go();if(esc)NP='menu'}
`);
  s = troca(s, "else if(NP==='code'){if(en", "else if(NP==='code'){NCP=Math.min(NCP,netBuf.length,3);if(up)netCasa(NCP,1);if(dn)netCasa(NCP,-1);if(lf&&NCP>0){NCP--;sfx('item')}if(rt&&NCP<3&&NCP<netBuf.length){NCP++;sfx('item')}if(en");
  s = troca(s, "NETIN='code';netBuf=''", "NETIN='code';netBuf='';NCP=0");
  s = troca(s, "if(up){i=(i+it.length-1)%it.length;netK=it[i].k;", "if(rt&&i<netRooms.length)netFoco('new');else if(lf&&i>=netRooms.length&&netRooms.length)netFoco('r'+netRooms[0].code);\n    if(up){i=(i+it.length-1)%it.length;netK=it[i].k;");
  s = troca(s, "if(hit('KeyL')){try{navigator.clipboard.writeText(netLink());netNoteSet('LINK COPIADO')}catch(e){netNoteSet(netLink())}}", "if([hit('KeyL'),hit('KeyC')].includes(true)&&NET&&NET.host){const k=netLink();try{navigator.clipboard.writeText(k).then(()=>netNoteSet('LINK COPIADO'),()=>netNoteSet(k))}catch(e){netNoteSet(k)}}");
  return s;
};
