// Telas, toque e teclado do Kart 3D.
// Pausa e saída pelo toque, botões que não cobrem o placar, tecla que não fica presa, tabela de recordes com 7 pistas.
// ---- telas e toque
// no celular deitado (e em tela cheia) os botões ficam por cima do jogo: o placar desvia deles
let SOBE=0,SOBM=0,SOBN=0;
function sobrepoe(){SOBE=SOBM=0;BTX=BTY=1e9;try{const P=document.getElementById('pad');if(!P||getComputedStyle(P).position!=='absolute')return;const c=cv.getBoundingClientRect(),k=WL/c.width,q=s=>P.querySelector('[data-k='+s+']').getBoundingClientRect(),e=q('ArrowRight'),d=q('ArrowUp');if(!e.width)return;
  if(e.top<c.bottom)SOBE=clamp((e.right-c.left)*k-8,0,130);{const v=q('KeyX');if(v.width&&v.top<c.bottom){BTX=(v.left-c.left)*k-OX;BTY=(v.top-c.top)*448/c.height}}if(d.top<c.bottom)SOBM=clamp(418-(d.top-c.top)*448/c.height,0,130)}catch(e){}}
// aviso grande: diminui para caber e sai do lado do quadro das parciais
function aviso(t,y,fs,col){const e=gapT>0&&PL&&PL.cpT[gapN]!=null?-OX+172:-OX+6,d=OX+506,f=Math.min(fs,Math.floor((d-e)/t.length)),w=t.length*f;txt(t,clamp(256,e+w/2,d-w/2),y+(fs-f)/2,f,col,'center')}
const PAUB=()=>MODE===2&&!NET&&!paused&&(state==='race'||state==='count');
function pausaHud(){if(!PAUB())return;const x=OX+466;ctx.fillStyle='rgba(12,14,30,.6)';ctx.beginPath();ctx.roundRect(x,8,36,36,7);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(x+11,17,5,18);ctx.fillRect(x+20,17,5,18)}
function pausaToque(){const b=(y,t,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(106,y,300,34,7);ctx.fill();txt(t,256,y+12,10,'#fff','center')};b(232,'CONTINUAR','#2f8f4a');b(278,CH?QL?PL.laps.length?'ENCERRAR A QUALIFICAÇÃO':'DESISTIR (LARGA EM ÚLTIMO)':'ABANDONAR (0 PONTO)':'SAIR PARA O MENU','#a8352e')}
// toque ou clique nas linhas de ajuda; devolve true se já tratou
function toque(x,y){const T=k=>{pressed[k]=1;return true};
  if(state==='race'||state==='count'){if(paused){if(MODE!==2)return true;if(x>106&&x<406){if(y>226&&y<270)return T('KeyP');if(y>274&&y<316)return T('Escape')}return true}
    if(PAUB()&&x>OX+456&&y<54)return T('KeyP');return false}
  if(state==='recs')return T('Escape');
  if(state==='title'&&y>406&&y<430){const p=['T RECORDES','F TELA CHEIA','C CONTROLES','Q QUALIDADE '+QNAME[qual()]+(CFG.q<0?' (AUTO)':'')],s=p.join(' · ')+(padName?' · CONTROLE LIGADO':'');let e=256-s.length*3;for(const o of p){const w=(o.length+3)*6;if(x>e-9&&x<e+w-9)return T('Key'+o[0]);e+=w}return true}
  if(state==='ccsel'&&y>326&&y<348||state==='circ'&&y>330&&y<356)return T('Escape');
  if(state==='select'){if(NET){if(y>406)return x<256&&NET.host?T('Enter'):x>=256?T('Escape'):true;return false}if(y>352&&y<396||y>410&&x>(CHSEL?346:306))return T('Escape');return false}
  if(state==='result'&&NET){if(NET.host&&y>365){menuI=y>392?1:0;T('Enter')}return true}
  if(state==='pad'){if(y>364&&y<392)return T('Escape');if(!padWait){const i=Math.floor((y-96)/40);if(i>=0&&i<GACT.length){padSel=i;return T('Enter')}if(y>340&&y<364)return T('KeyD')}return true}
  return false}
// quem perde o foco (Alt+Tab, aviso do sistema) não recebe o "soltar" da tecla: solta tudo
function solta(){for(const k in keys)keys[k]=0}
addEventListener('blur',solta);document.addEventListener('visibilitychange',()=>{if(document.hidden)solta()});
function click(x,y){if(toque(x,y))return;if(state==='title'){const i=tmHit(y);if(i>=0){if(TMENU[i].scr){tmI=i;setMode(x<256?-1:1);return}tmGo(i)}return}
  if(state==='tt'){ttTelaClick(x,y);return}
  if(state==='ccsel'){const i=Math.floor((y-184)/38);if(i>=0&&i<3){if(cc===i)ccGo();else{cc=i;sfx('item')}}return}
  if(state==='circ'){if(y>150&&y<270){pick=(pick+(x<256?CIRCS.length-1:1))%CIRCS.length;sfx('item');return}if(y>280&&y<320)goPick();return}
  if(state==='net'){for(const h of netHits)if(y>=h[0]&&y<h[1]){h[2](x);return}return}
  if(state==='cmenu'){const i=Math.floor((y-232)/26);if(i>=0&&i<3){menuI=i;pressed.Enter=1}return}
  if(state==='select'){const X=x,Y=y;for(let i=0;i<8;i++){const cx=i%4,cy=i/4|0,bx=20+cx*120,by=50+cy*150;if(X>bx&&X<bx+112&&Y>by&&Y<by+138){if(NET){if(sel!==i){sel=i;sfx('item');const me=NET.players.find(p=>p.id===NET.myId);if(me)me.sel=sel;if(NET.host)netBroadcastPlayers();else netSendAll({t:'sel',sel})}return}if(sel===i){if(CHSEL){CHSEL=false;chNew()}else{CH=null;newRace()}return}sel=i;sfx('item');return}}
    if(Y>350&&Y<395){if(NET&&NET.host){cc=(cc+(X>256?1:2))%3;sfx('item');netSendAll({t:'cc',cc})}return}if(Y>410){if(CHSEL){CHSEL=false;chNew()}else{CH=null;newRace()}}return}
  if(state==='result'){const Y=y;if(TTM){ttClick(x,y);return}if(CARD){CARD=null;return}if(!NET&&!CH&&Y>420){cardFaz();return}if(CH&&!NET){if(Y>365){state='camp';CHP='table';menuI=0}return}if(NET){if(Y>365&&Y<392){newRace()}else if(Y>392){state='select'}return}if(Y>362&&Y<=381)newRace();else if(Y>381&&Y<=397)proximaPista();else if(Y>397)state='select';return}
  if(state==='clip'||state==='podio'){pressed.Enter=1;return}
  if(state==='camp'){if(y>366){const i=y>388?1:0;if(CHP==='end'||i===0){menuI=i;pressed.Enter=1}else{menuI=1;pressed.Enter=1}}return}}

