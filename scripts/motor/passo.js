// O passo do jogo: o que acontece em cada tela a cada instante.
function step(dt){
  if(state!=='loading')TFIN=null;if(window.LBKM)LBKM.ve(state);if(window.LBKT)LBKT.ve(TAPI);
  if(state==='perfil'){time+=dt;perfilStep();musicTick();return}
  if(state==='net'){netStep(dt);return}
  if(netProbe)netProbeStop();
  if(NET)netTick();
  if(hit('KeyM')){music=!music;if(mG)mG.gain.value=music?MVOL:0}
  if(hit('KeyR')&&state!=='pad'){resetGame();return}
  if(hit('KeyF'))fullScr();if(state==='pad'){time+=dt;padStep();musicTick();return}if(state==='rank'){time+=dt;rankStep();musicTick();return}if(state==='recs'){time+=dt;recsScreen();if(hit('KeyT')||hit('Escape')||ok())state='title';musicTick();return}
  if(state==='title'&&window.LBKM&&LBKM.on()){time+=dt;ctx.clearRect(-OX,0,WL,448);LBKM.passo(MAPI);musicTick();return}
  if(hit('KeyL')&&state==='title'){E1.lente=E1.lente?0:1;e1Salva();sfx('item')}if(hit('KeyT')&&state==='title'){state='recs';sfx('item');return}
  if(hit('KeyQ')&&state!=='race'&&state!=='count'){CFG.q=CFG.q===1?-1:[1,2,0][qual()];delete CFG.aq;AUTOQ=-1;LITE=false;saveCfg();LITE=false;setQ(qual());sfx('item')}if(hit('KeyC')){openPad();return}
  if(state==='ccsel'){time+=dt;const g=hit('ArrowUp')||hit('ArrowLeft')?2:hit('ArrowDown')||hit('ArrowRight')?1:0;if(g){cc=(cc+g)%3;sfx('item')}if(hit('Escape')){state='title';sfx('item')}else if(ok())ccGo();musicTick();return}
  if(state==='title'||state==='circ'){time+=dt;demoA+=dt;const s=S0+demoA*14,i=Math.floor(((s%L)+L)%L/DS)%N;const p=ptAt(s,0);cam.a=Math.atan2(TNY[i],TNX[i]);cam.x=p[0];cam.y=p[1];
    KARTS=[];render();
    if(state==='circ'){circScreen();if(hit('ArrowLeft')){pick=(pick+CIRCS.length-1)%CIRCS.length;sfx('item')}if(hit('ArrowRight')||hit('ArrowUp')||hit('ArrowDown')){pick=(pick+1)%CIRCS.length;sfx('item')}if(hit('Escape')){state='ccsel';sfx('item')}else if(ok())goPick();musicTick();return}
    titleScreen();if(hit('ArrowUp')){tmI=(tmI+TMENU.length-1)%TMENU.length;sfx('item')}if(hit('ArrowDown')){tmI=(tmI+1)%TMENU.length;sfx('item')}
    if(TMENU[tmI].scr){if(hit('ArrowLeft'))setMode(-1);if(hit('ArrowRight'))setMode(1)}
    if(ok()){tmGo(tmI);musicTick();return}
    if(hit('KeyO')){netOpen();return}musicTick();return}
  if(state==='loading')return;
  if(state==='clip'){time+=dt;clipStep(dt);musicTick();return}
  if(state==='podio'){time+=dt;podStep(dt);musicTick();return}
  hlBack(dt);
  if(state==='camp'){time+=dt;campStep();musicTick();return}
  if(state==='cmenu'){time+=dt;cmenuStep();musicTick();return}
  if(state==='tt'){time+=dt;ttTela();musicTick();return}
  if(state==='select'){time+=dt;avNet(NET?[...NET.players].sort((a,b)=>(a.id===NET.myId)-(b.id===NET.myId)).map(p=>({...p,ci:p.sel})):[]);if(hit('ArrowLeft'))selMuda((sel+7)%8);if(hit('ArrowRight'))selMuda((sel+1)%8);
    {const u=hit('ArrowUp'),d=hit('ArrowDown');if(NET&&NET.host){if(u)selCC(1);if(d)selCC(-1)}else if(u||d)selMuda((sel+4)%8)}
    if(NET){if(hit('Escape')){netLeave();state='net';NP='menu'}else if(NET.host&&ok())NET.camp?ncComeca():netStart()}else if(hit('Escape')){const tt=TTM;state=tt?'tt':'title';if(!tt&&!CHSEL&&window.LBKM)LBKM.abre('prep',MAPI);CHSEL=false;sfx('item')}else if(ok()){if(CHSEL){CHSEL=false;chNew()}else{CH=null;newRace()}}musicTick();return}
  if(state==='result'&&NET&&KARTS.some(k=>!k.fin&&!k.dq)){accT+=dt;state='done';FF=1;try{while(accT>=DT){update(DT);accT-=DT}}finally{FF=0;state='result'}netResult()}
  if(state==='result'&&NET&&hit('Escape')&&ncSai()){netLeave();state='net';NP='menu';return}
  if(state==='result'){render();limpa(0);resultScreen();time+=dt;if(TTM){ttResultKeys();musicTick();return}
    if(NET&&!NET.host){ctx.fillStyle='rgba(10,8,40,.95)';ctx.fillRect(60,366,392,44);txt('ESPERANDO '+((NET.players.find(p=>p.id===0)||{}).name||'O ANFITRIÃO')+' · ESC SAI',256,380,9,'#fff','center');musicTick();return}
    if(CARD){if(ok()||hit('Escape')||hit('KeyG'))CARD=null;musicTick();return}if(!NET&&!PL.dq&&hit('KeyG')){cardFaz();musicTick();return}if(CH&&!NET){if(ok()){state='camp';CHP='table';menuI=0;sfx('item')}musicTick();return}
    if(NET){if(hit('ArrowUp')||hit('ArrowDown'))menuI^=1}else{if(hit('ArrowUp'))menuI=(menuI+2)%3;if(hit('ArrowDown'))menuI=(menuI+1)%3}if(netCorre()){ctx.fillStyle='rgba(10,8,40,.95)';ctx.fillRect(60,366,392,44);txt(netCorre()+' AINDA ESTÁ CORRENDO',256,380,9,'#fff','center');musicTick();return}if(ok()){if(NET&&ncOn())ncPontua();else if(NET){if(menuI===0)netStart();else{netSendAll({t:'toselect'});state='select'}}else if(menuI===0)newRace();else if(menuI===1)proximaPista();else state='select'}musicTick();return}
  const esc=hit('Escape'),pk=hit('KeyP');if(NET){if(esc&&ncSai()){netLeave();state='net';NP='menu';return}}else if(paused&&esc){if(CH){chAbandon();return}paused=false;state='select';return}if(!NET&&(pk||esc))paused=!paused;
  accT+=dt;SEMP=accT<DT;while(accT>=DT){update(DT);accT-=DT}
  frameN++;if((MODE||RS>1)&&LITE&&(frameN&1)){musicTick();return}
  const t0=performance.now();render();ctx.imageSmoothingEnabled=false;{const sy=cobY()+tremor();if(window.R3D)R3D.treme=sy;limpa(sy)};if(hit('KeyG')&&!NET&&(state==='race'||state==='done'))fotoSalva();hud();const t1=performance.now()-t0;rT=rT?rT*.92+t1*.08:t1;
  // pesado por mais de 1,5 s: no automático baixa um degrau (ALTA → NORMAL → LEVE); só pula quadros quando já está no mais leve ou a qualidade foi escolhida com Q
  slowT=rT>13?slowT+dt:Math.max(0,slowT-dt);
  if(window.R3D&&R3D.on)slowT=0;if(slowT>1.5&&CFG.q<0&&RS>.5){AUTOQ=RS>1?0:2;CFG.aq=[MODE,AUTOQ];saveCfg();slowT=0;LITE=false;setQ(AUTOQ)}
  else if((MODE||RS>1)&&(CFG.q>=0||RS<1)){if(!LITE&&rT>12.5)LITE=true;else if(LITE&&rT<5.5)LITE=false}musicTick()}
// botão REINICIAR: na corrida recomeça a mesma corrida; nas telas de menu volta para a abertura
function resetGame(){if(state==='load'||state==='loading')return;window.LBKP&&LBKP.fecha();paused=false;crowdStop();CLP=POD=null;TMOPEN=false;CHSEL=false;CH=null;if(QL){QL=null;if(CIR)LAPS=CIR.laps}netLeave();for(const k in keys)keys[k]=0;if(state==='load'||state==='loading')return;// volta ao começo do jogo: tela inicial com a escolha do circuito
  PEELS.length=0;SHOTS.length=0;msg='';msgT=0;raceT=0;state='title';demoA=0;menuI=0;sfx&&sfx('item')}
window.lbkReset=()=>{if(DEAD)wakeHere();else shutOthers();audioInit();resetGame()};
// um jogo só por vez: ao abrir ou reiniciar, as outras janelas/abas do Kart param (som e laço) e ficam numa tela de aviso
const LBK_ID=Math.random().toString(36).slice(2);let DEAD=false,BC=null;
try{BC=new BroadcastChannel('lajeado-bit-kart-3d');BC.onmessage=e=>{if(e.data&&e.data.t==='stop'&&e.data.id!==LBK_ID)sleepHere()}}catch(e){}
try{window.addEventListener('storage',e=>{if(e.key==='lbk3-last'&&e.newValue&&e.newValue.split(':')[0]!==LBK_ID)sleepHere()})}catch(e){}
function shutOthers(){try{BC&&BC.postMessage({t:'stop',id:LBK_ID})}catch(e){}try{localStorage.setItem('lbk3-last',LBK_ID+':'+Date.now())}catch(e){}}
function sleepHere(){if(DEAD)return;DEAD=true;for(const k in keys)keys[k]=0;try{AC&&AC.close()}catch(e){}AC=null;eng=engG=mG=sqG=cbG=sirG=sirO=null}
function sleepScreen(){ctx.fillStyle='rgba(16,14,48,.92)';ctx.fillRect(-OX,0,WL,448);txt('JOGO ENCERRADO NESTA JANELA',256,190,12,'#ffd23f','center');
  txt('O KART FOI ABERTO OU REINICIADO EM OUTRA',256,226,7,'#fff','center');txt('CLIQUE AQUI PARA JOGAR NESTA JANELA',256,262,8,'#8fe0ff','center')}
function wakeHere(){if(!DEAD)return;DEAD=false;shutOthers();state=state==='load'?'load':'title';last=0;requestAnimationFrame(frame)}
document.addEventListener('visibilitychange',()=>{if(!AC||DEAD)return;try{document.hidden?AC.suspend():AC.resume()}catch(e){}});
function snap(){window.claude?.hot?.snapshot?.(()=>({sel,cc,ci:CI}))}
// troca de circuito: carrega os dados e remonta pista, chão, prédios e placas
async function loadCircuit(ci){CI=ci;CIR=CIRCS[ci];SV=CIR.SV;SPEC=CIR.SPEC;SIGNS=CIR.SIGNS;LM2=CIR.LM2;
  if(!CIR.data){const u=(window.LBK_BASE||'')+CIR.file+(window.LBK_V?'?v='+window.LBK_V:''),P=window.LBK_PRE||{};let r;try{r=await(P[u]||fetch(u))}catch(e){r=await fetch(u)}delete P[u];CIR.data=await r.json()}D=CIR.data;
  FAC.length=0;SPR.length=0;TREES.length=0;PLACES=[];EDG=[];camP=0;seed=12345;demoA=0;
  FOG=hex(CIR.winter?'#c4ccd3':'#cfe9f7');FGA=CIR.winter?70:110;FGB=CIR.winter?330:420;RAIN=null;
  if(CIR.night){FOG=hex('#4a4680');FGA=170;FGB=600}NLT.length=0;MALL=null;NWK=[];
  buildTrack();buildTexture();seed=4242;buildScene();revisa3D();if(CIR.verao)praia12();cleanTrack();if(CIR.night)night7();else if(CIR.gp)gp8();buildMini();if(window.R3D)if(R3D.on)await R3D.monta(ci,window.KG);dvPronto();obPronto();repPronto();LOADED=ci}
// limpeza: nada de pessoas, árvores, cadeiras, pontos de ônibus ou pedaços de parede em cima do asfalto.
// Vale para qualquer trecho da pista (também quando a pista passa duas vezes pela mesma avenida, nos dois sentidos).
let TGRID=null,WOK=null;
function onTrack(x,y,m){const G=TGRID,cx=Math.floor((x-G.x0)/20),cy=Math.floor((y-G.y0)/20);
  for(let a=cx-1;a<=cx+1;a++)for(let b=cy-1;b<=cy+1;b++){const c=G.c.get(a*100003+b);if(!c)continue;for(const i of c){if(CORTE(i))continue;const j=(i+1)%N;if(dseg(x,y,TX[i],TY[i],TX[j],TY[j])<HWA[i]+m)return true}}return false}
function cleanTrack(){let x0=1e9,y0=1e9;for(let i=0;i<N;i++){x0=Math.min(x0,TX[i]);y0=Math.min(y0,TY[i])}x0-=40;y0-=40;const c=new Map();
  for(let i=0;i<N;i++){const k=Math.floor((TX[i]-x0)/20)*100003+Math.floor((TY[i]-y0)/20);if(!c.has(k))c.set(k,[]);c.get(k).push(i)}TGRID={x0,y0,c};
  const PEO=/^(fan|stu|chair|fren)/,TRE=/^(tree|stop)/;
  for(let n=SPR.length-1;n>=0;n--){const q=SPR[n],im=String(q.img);if((PEO.test(im)&&onTrack(q.x,q.y,.6))||(TRE.test(im)&&onTrack(q.x,q.y,1.2)))SPR.splice(n,1)}
  for(let n=TREES.length-1;n>=0;n--)if(onTrack(TREES[n][0],TREES[n][1],1.2))TREES.splice(n,1);
  for(let n=FAC.length-1;n>=0;n--){const f=FAC[n];if(f.el||f.zb>2)continue;const ln=Math.hypot(f.x2-f.x1,f.y2-f.y1),m=Math.max(1,Math.ceil(ln));
    for(let t=0;t<=m;t++)if(onTrack(f.x1+(f.x2-f.x1)*t/m,f.y1+(f.y2-f.y1)*t/m,-.3)){FAC.splice(n,1);break}}
  // pedestres que andam pela calçada: marca onde a calçada (e o caminho para fora) não encosta em nenhum asfalto
  WOK=new Uint8Array(N*2);for(let i=0;i<N;i++)for(let sd=0;sd<2;sd++){const W=sd?WRA[i]:WLA[i],g=sd?1:-1;let ok=W-HWA[i]>=1.1;
    if(ok)for(const o of[-.5,2,4.5,7,9.5]){const p=ptAt(i*DS,g*(W+o));if(onTrack(p[0],p[1],.6)){ok=false;break}}WOK[i*2+sd]=ok?1:0}}
function goPick(){if(pick===LOADED){state='select';sfx('item');return}state='loading';musAntes(pick);sfx('item');
  ctx.fillStyle='#1d1b4a';ctx.fillRect(-OX,0,WL,448);txt('MONTANDO O CIRCUITO...',256,200,14,'#ffd23f','center');txt(CIRCS[pick].n,256,240,10,'#fff','center');
  setTimeout(async()=>{await loadCircuit(pick);state='select';snap()},40)}

async function boot(saved){
  if(saved&&saved.sel!=null){sel=saved.sel;cc=saved.cc??1}pick=saved&&saved.ci<CIRCS.length?(saved.ci|0):0;
  const ld=document.getElementById('load');
  try{await Promise.race([document.fonts.load('8px "Press Start 2P"'),new Promise(r=>setTimeout(r,2500))])}catch(e){}
  ld.textContent='Montando as ruas e os prédios...';await new Promise(r=>setTimeout(r,20));
  document.body.dataset.mode=MODES[CFG.mode];setQ(qual());SPRITES=makeArt();centroArt(SPRITES);await loadCircuit(pick);buildSky();buildBanner();fitW();
  ld.textContent='Pintando os karts...';await new Promise(r=>setTimeout(r,20));
  buildKarts();
  ld.remove();saveCfg();state='title';ttLink();{const q=new URLSearchParams(location.search).get('sala');if(q&&/^\d{4}$/.test(q)){state='net';if(!pf())pfAbre({titulo:'ONLINE · SEU PILOTO E SEU KART',botao:'ENTRAR NA SALA'},()=>netJoin(q),()=>{state='title'});else{netName=pf().u.toUpperCase();sel=pf().kart;netJoin(q)}}}snap();cv.focus();shutOthers();cv.addEventListener('pointerdown',wakeHere);requestAnimationFrame(frame)}
