// Menu novo (pedido de Jader, 29 dez 2026): tela inicial com quatro cartazes e tela única "Preparar corrida",
// tudo no controle, sem mouse. O desenho e a navegação ficam em ../menu.js (camada por cima do jogo);
// aqui só se liga o jogo a ela: o que ela pode ler e chamar (MAPI) e quando ela aparece.
module.exports = (s, troca) => {
  // a camada aparece só na tela de início; o jogo avisa em que tela está a cada quadro
  s = troca(s, "function step(dt){\n  if(state==='perfil'){", `const MAPI={get CIRCS(){return CIRCS},get CHARS(){return CHARS},CC,get cc(){return cc},set cc(v){cc=v},get sel(){return sel},set sel(v){sel=v},hit,ok,sfx,ult:e1Ult,dia:diaDe,
 rec(ci,c){const r=TTD&&TTD.r&&TTD.r[ci+'-'+c];return r&&r.t>0?r.t:0},
 corre(ci,modo){TTM=modo?{tipo:modo===2?'dia':'livre',alvo:null}:null;e1Corre(ci)},
 camp(){TTM=null;campMenu()},online(){TTM=null;netOpen()},rank(){TTM=null;rankOpen()},recs(){state='recs'},
 perfil(){pfAbre({titulo:'MEU PERFIL',botao:'SALVAR'},()=>{})},pad(){openPad()},
 get modo(){return MODES[MODE]},tela(d){setMode(d)},cheia(){fullScr()},
 get qual(){return (CFG.q<0?'AUTOMÁTICA · ':'')+QNAME[qual()]},qualMuda(){CFG.q=CFG.q===1?-1:[1,2,0][qual()];delete CFG.aq;AUTOQ=-1;LITE=false;saveCfg();setQ(qual())},
 get som(){return !!music},somMuda(){music=!music;if(mG)mG.gain.value=music?MVOL:0},
 get lente(){return !!E1.lente},lenteMuda(){E1.lente=E1.lente?0:1;e1Salva()},
 mudo(v){if(mG)mG.gain.value=v||!music?0:MVOL},get temCamp(){return !!chLoad()},get versao(){return V3D}};
function step(dt){
  if(window.LBKM)LBKM.ve(state);
  if(state==='perfil'){`);
  s = troca(s, "if(hit('KeyL')&&state==='title'){E1.lente=", "if(state==='title'&&window.LBKM&&LBKM.on()){time+=dt;ctx.clearRect(-OX,0,WL,448);LBKM.passo(MAPI);musicTick();return}\n  if(hit('KeyL')&&state==='title'){E1.lente=");
  // enquanto passa o vídeo de abertura a música do jogo não começa
  s = troca(s, 'function audioInit(){if(AC)return;', 'function audioInit(){if(AC||window.LBKM&&LBKM.filme)return;');
  return s;
};
