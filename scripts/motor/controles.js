// Teclado, controle, toque, modo de tela e ajustes salvos.
let rocket=0,FGAP=false,SEMP=false;const TPASSO=['Space','ShiftLeft','KeyC','KeyX','KeyE','ControlLeft'];
// janela perdeu o foco (Alt+Tab): o navegador não avisa que a tecla foi solta, e o kart seguia acelerando sozinho
addEventListener('blur',()=>{for(const k in keys)keys[k]=0;gpPrev={}});
const keys={},pressed={};
function kd(c){if(!keys[c])pressed[c]=1;keys[c]=1;audioInit()}function ku(c){keys[c]=0}
addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();if((e.ctrlKey||e.metaKey||e.altKey)&&/^Key/.test(e.code))return;kd(e.code)});
addEventListener('keyup',e=>ku(e.code));
document.querySelectorAll('#pad button').forEach(b=>{const k=b.dataset.k;b.addEventListener('pointerdown',e=>{e.preventDefault();kd(k);b.setPointerCapture(e.pointerId)});b.addEventListener('pointerup',()=>ku(k));b.addEventListener('pointercancel',()=>ku(k))});
cv.addEventListener('pointerdown',e=>{audioInit();const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*WL-OX,y=(e.clientY-r.top)/r.height*448;click(x,y)});
// configuração guardada no navegador: modo de tela (0 PC, 1 TV, 2 celular) e botões do controle
const MODES=['PC','TV','CELULAR'],GACT=[['ACELERAR','acc'],['FREAR','brk'],['PULO / DERRAPAGEM','hop'],['TURBO','item'],['PAUSA','pause']],GNAME=['X','BOLINHA','QUADRADO','TRIÂNGULO','L1','R1','L2','R2','SHARE','OPTIONS','L3','R3','CIMA','BAIXO','ESQUERDA','DIREITA','PS','TOUCHPAD'];
let CFG={mode:0,q:-1,pad:{acc:0,brk:2,hop:5,item:1,pause:9}};try{const c=JSON.parse(localStorage.getItem('lbk3-cfg')||'null');if(c){CFG.mode=c.mode|0;CFG.mset=!!c.mset;if(Array.isArray(c.aq))CFG.aq=c.aq;CFG.q=c.q??-1;Object.assign(CFG.pad,c.pad||{})}}catch(e){}
// modo de tela: enquanto a pessoa não escolher com ↑ ↓, o jogo descobre sozinho (TV pelo navegador, celular pela tela de toque)
function detMode(){try{const ua=navigator.userAgent||'';if(/Android ?TV|GoogleTV|Google TV|SmartTV|SMART-TV|Smart TV|HbbTV|Tizen|Web0S|webOS|NetCast|BRAVIA|AFT[A-Z]|CrKey|AndroidTV|; ?TV[;)]/i.test(ua))return 1;
  if(matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches)return 2}catch(e){}return 0}
if(!CFG.mset)CFG.mode=detMode();
function saveCfg(){try{localStorage.setItem('lbk3-cfg',JSON.stringify(CFG))}catch(e){}document.body.dataset.mode=MODES[CFG.mode];}
let MODE=CFG.mode,LITE=false,rT=0,frameN=0,AUTOQ=CFG.aq&&CFG.aq[0]===CFG.mode?CFG.aq[1]|0:-1,slowT=0,padName='',padSel=0,padWait=false,padBack='title',gpPrev={},gpBtn=[];
// controle (PlayStation, Xbox ou genérico): lê os botões a cada quadro e traduz para as teclas do jogo
function gpPoll(){let gp=null;try{for(const g of navigator.getGamepads?navigator.getGamepads():[])if(g&&g.connected){gp=g;break}}catch(e){}
  const G={};if(gp){if(!padName){padName=gp.id.replace(/\s*\(.*$/,'').slice(0,26)||'CONTROLE';audioInit()}
    const b=i=>!!(gp.buttons[i]&&(gp.buttons[i].pressed||gp.buttons[i].value>.5)),ax=gp.axes[0]||0,ay=gp.axes[1]||0,P=CFG.pad,race=state==='race'||state==='count';
    const nb=gp.buttons.map((x,i)=>b(i));if(padWait){for(let i=0;i<nb.length;i++)if(nb[i]&&!gpBtn[i]){const ka=GACT[padSel][1];for(const q in CFG.pad)if(CFG.pad[q]===i)CFG.pad[q]=CFG.pad[ka];CFG.pad[ka]=i;padWait=false;saveCfg();sfx('item')}gpBtn=nb;return}gpBtn=nb;
    if(b(14)||ax<-.4)G.ArrowLeft=1;if(b(15)||ax>.4)G.ArrowRight=1;
    if(race){const liv=i=>b(i)&&!Object.values(P).includes(i);if(b(P.acc)||liv(7))G.ArrowUp=1;if(b(P.brk)||liv(6))G.ArrowDown=1;if(paused&&b(8))G.Escape=1;if(b(P.hop))G.Space=1;if(b(P.item))G.KeyX=1;if(b(P.pause))G.KeyP=1}
    else{if(b(12)||ay<-.5)G.ArrowUp=1;if(b(13)||ay>.5)G.ArrowDown=1;if(P.acc!==1&&b(P.acc)||b(0)||b(9))G.Enter=1;if(b(3))G.KeyC=1;if(b(1)&&(state==='perfil'||state==='pad'||state==='net'||state==='title'||state==='rank'||state==='recs'||state==='cmenu'||state==='camp'||state==='circ'||state==='ccsel'||state==='select'||state==='tt'))G.Escape=1}}
  else padName='';
  for(const k in G)if(!gpPrev[k])kd(k);for(const k in gpPrev)if(!G[k])ku(k);gpPrev=G}
function padScreen(){ctx.fillStyle='#16143a';ctx.fillRect(-OX,0,WL,448);txt('CONTROLES',256,26,22,'#ffd23f','center');
  txt(padName?'CONTROLE: '+padName.toUpperCase():'NENHUM CONTROLE: LIGUE E APERTE UM BOTÃO',256,66,7,padName?'#9fe8a8':'#ff9a8a','center');
  GACT.forEach(([lb,key],i)=>{const y=104+i*40,on=i===padSel;ctx.fillStyle=on?'rgba(255,210,63,.18)':'rgba(10,8,40,.6)';ctx.fillRect(56,y-8,400,30);if(on){ctx.strokeStyle='#ffd23f';ctx.lineWidth=2;ctx.strokeRect(56,y-8,400,30)}
    txt(lb,70,y,9,'#fff','left');const v=CFG.pad[key];txt(on&&padWait?'APERTE UM BOTÃO...':(GNAME[v]||'BOTÃO '+v),442,y,9,on&&padWait?'#ff9a8a':'#8fe0ff','right')});
  txt('DIREÇÃO: SETAS OU ANALÓGICO ESQUERDO · R2 ACELERA · L2 FREIA',256,318,6,'#cfe0ff','center');
  txt('↑ ↓ ESCOLHE · ENTER TROCA O BOTÃO · D VOLTA AO PADRÃO',256,350,7,'#fff','center');txt('ESC OU C PARA VOLTAR',256,376,8,'#ffd23f','center');
  txt('TECLADO: ↑ ACELERA · ↓ FREIA · ESPAÇO PULA · X TURBO · P PAUSA',256,410,6,'#b9b3ff','center')}
function padStep(){if(padWait){if(hit('Escape'))padWait=false;padScreen();return}
  if(hit('ArrowUp')){padSel=(padSel+GACT.length-1)%GACT.length;sfx('item')}if(hit('ArrowDown')){padSel=(padSel+1)%GACT.length;sfx('item')}
  if(hit('KeyD')){CFG.pad={acc:0,brk:2,hop:5,item:1,pause:9};saveCfg();sfx('item')}
  if(hit('Enter')||hit('NumpadEnter')){padWait=true;gpBtn=gpBtn.map(()=>true)}
  if(hit('Escape')||hit('KeyC')){state=padBack;for(const k in pressed)pressed[k]=0}padScreen()}
function openPad(){if(state==='load'||state==='loading'||state==='pad')return;if(state==='race'||state==='count'){if(NET){msg='CONTROLES: SÓ NO MENU';msgT=2;return}paused=true}padBack=state;state='pad';padWait=false}
window.lbkPad=()=>{audioInit();if(state==='pad'){state=padBack}else openPad()};
// qualidade: ALTA por padrão no PC, LEVE na TV e no celular (Q troca e fica guardado); no automático o jogo baixa sozinho se pesar
if(window.R3D)R3D.baixa=function(){if(CFG.q>=0)return false;const q=qual();if(q===2)return false;AUTOQ=q===1?0:2;CFG.aq=[MODE,AUTOQ];saveCfg();LITE=false;setQ(AUTOQ);return true};
function qual(){return CFG.q>=0?CFG.q:AUTOQ>=0?AUTOQ:(MODE===0?1:2)}
function fitW(){try{const fs=!!(document.fullscreenElement||document.webkitFullscreenElement);let w=512;
  if(fs||MODE===1||(MODE===2&&innerWidth>innerHeight)){const ar=fs?screen.width/screen.height:innerWidth/Math.max(1,innerHeight-(MODE===1?70:0));w=Math.max(512,Math.min(800,Math.round(448*ar/4)*4))}setW(w)}catch(e){}}
window.addEventListener('resize',()=>fitW());document.addEventListener('fullscreenchange',()=>setTimeout(fitW,60));document.addEventListener('webkitfullscreenchange',()=>setTimeout(fitW,60));
function fullScr(){const el=document.getElementById('stage')||cv;try{if(document.fullscreenElement||document.webkitFullscreenElement)(document.exitFullscreen||document.webkitExitFullscreen).call(document);else{(el.requestFullscreen||el.webkitRequestFullscreen).call(el);try{screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}}catch(e){}}
window.lbkFull=fullScr;
const hit=c=>{if(pressed[c]){pressed[c]=0;return true}return false};
const ok=()=>hit('Enter')||hit('Space')||hit('KeyX')||hit('NumpadEnter');

function itemRoll(k){const p=k.place;const r=rnd();if(p<=2)return r<.65?2:r<.85?3:1;if(p<=5)return r<.4?1:r<.7?3:2;return r<.6?1:r<.85?3:2}

