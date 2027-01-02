// Telas no estilo do menu novo (pedido de Jader, 30 dez 2026): campeonato, online, ranking, recordes, escolha do piloto e "montando a pista".
// O desenho fica em ../telas.js (camada por cima do jogo, como ../menu.js). Aqui ficam as teclas e o que a camada pode ler e chamar (TAPI).
// Regra: a camada nunca guarda estado do jogo; lê CH, NET, netCr... a cada quadro e só mexe na página quando o texto muda.
function netLinhas(){const c=netCr,sv=c.tipo?ncSalvo():null,ct=!!(sv&&c.cont);if(c.cc==null)c.cc=cc;return[
  {rot:'TIPO',val:c.tipo?'CAMPEONATO':'CORRIDA',nota:c.tipo?'As '+CIRCS.length+' pistas em ordem, com pontos':'Uma pista só',muda:d=>netTroca(0,d)},
  c.tipo?{rot:'COMEÇO',val:'ETAPA '+(ct?sv.round+1:1),nota:ct?'Salvo com '+sv.hum[1].name+': quem entrar segue com os pontos dele':sv?'Ou continue o campeonato salvo':'Os pontos ficam salvos no seu aparelho',muda:d=>netTroca(1,d)}
    :{rot:'PISTA',val:netShort(c.ci),muda:d=>netTroca(1,d)},
  {rot:'VELOCIDADE',val:CC[ct?sv.cc:c.cc].n,nota:CCD[ct?sv.cc:c.cc]+' · vale para todos da sala',muda:d=>netTroca(2,d)},
  {rot:'SALA',val:c.open?'ABERTA':'PRIVADA',nota:c.open?'Aparece na lista para quem abrir o jogo':'Só entra quem tiver o código ou o link',muda:d=>netTroca(3,d)},
  {botao:'CRIAR SALA',go:()=>netCreate()},{botao:'VOLTAR',go:()=>{NP='menu'}}]}
function netLinha(i,d){const l=netLinhas()[i];if(!l)return;netCr.row=i;if(l.muda)l.muda(d||1);else l.go()}
function netFoco(k){netK=k;netMoved=true;sfx('item')}
// código da sala: também com o controle, ▲ ▼ troca o número e ◀ ▶ muda de casa
let NCP=0;
function netCasa(p,d){p=Math.max(0,Math.min(p,netBuf.length,3));const n=netBuf[p],v=n==null?(d>0?0:9):(+n+d+10)%10;netBuf=netBuf.slice(0,p)+v+netBuf.slice(p+1);NCP=p;sfx('item')}
function netPronta(){return !!NET&&NET.host&&NET.players.length>1&&NET.players.every(p=>p.ld)}
// escolhe o kart; na sala, avisa os outros
function selMuda(i){if(i===sel)return;sel=i;sfx('item');if(NET){const me=NET.players.find(p=>p.id===NET.myId);if(me)me.sel=sel;if(NET.host)netBroadcastPlayers();else netSendAll({t:'sel',sel})}}
function selCC(d){if(NET&&!NET.host)return;cc=(cc+d+3)%3;sfx('item');if(NET)netSendAll({t:'cc',cc})}
window.lbkNet=()=>({rooms:netRooms,netK,TMOPEN,NET:!!NET,host:NET&&NET.host,NP,code:NET&&NET.code,players:NET&&NET.players,state,ping:NET&&NET.ping});
const TAPI={get estado(){return state},get final(){return TFIN},get CIRCS(){return CIRCS},get CHARS(){return CHARS},CC,CCD,get cc(){return cc},get sel(){return sel},get pick(){return pick},get menuI(){return menuI},set menuI(v){menuI=v},
 sfx,nomeDe,netShort,netRoomName,KCOR,tecla(k){pressed[k]=1},get toque(){return MODE===2},
 cc_(i){if(cc===i)pressed.Enter=1;else{cc=i;sfx('item')}},
 get CH(){return CH},get CHP(){return CHP},chTable,campSalvo,qLaps,ptsTxt,
 get RK(){return RK},get RKP(){return RKP},set RKP(v){RKP=v},get RKC(){return RKC},set RKC(v){RKC=v},rankLista,rankMuda,
 get REC(){return REC},get RCI(){return RCI},set RCI(v){RCI=v},recsMuda,
 get NET(){return NET},get NP(){return NP},get netRooms(){return netRooms},get netK(){return netK},get netName(){return netName},get netNote(){return netNoteT>0?netNote:''},get netBuf(){return netBuf},get NCP(){return Math.min(NCP,netBuf.length,3)},
 get procura(){return performance.now()<netScanEnd},NETOPEN,NETMAX,get netCr(){return netCr},netItems,netAct,netFoco,netLinhas,netLinha,netCasa,netPronta,netFalta,
 ncOpts,ncAviso,get ncCont(){return !!(NET&&NET.camp&&netCr.cont&&ncSalvo())},get criaCi(){const sv=netCr.tipo&&netCr.cont?ncSalvo():null;return netCr.tipo?sv?sv.round:0:netCr.ci},
 selMuda,selCC,get TTM(){return TTM},get CHSEL(){return CHSEL},ttPista,get recSel(){return (REC[CI+'-'+cc]||{}).lap}};
