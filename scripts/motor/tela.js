// Telas, toque e teclado do Kart 3D: chamado por monta.js depois das outras trocas.
// Pausa e saída pelo toque, botões que não cobrem o placar, tecla que não fica presa, tabela de recordes com 7 pistas.
const CODIGO = String.raw`
// ---- telas e toque
// no celular deitado (e em tela cheia) os botões ficam por cima do jogo: o placar desvia deles
let SOBE=0,SOBM=0,SOBN=0;
function sobrepoe(){SOBE=SOBM=0;try{const P=document.getElementById('pad');if(!P||getComputedStyle(P).position!=='absolute')return;const c=cv.getBoundingClientRect(),k=WL/c.width,q=s=>P.querySelector('[data-k='+s+']').getBoundingClientRect(),e=q('ArrowRight'),d=q('ArrowUp');if(!e.width)return;
  if(e.top<c.bottom)SOBE=clamp((e.right-c.left)*k-8,0,130);if(d.top<c.bottom)SOBM=clamp(418-(d.top-c.top)*448/c.height,0,130)}catch(e){}}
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
`;
module.exports = (s, troca) => {
  s = troca(s, 'function click(x,y){', CODIGO.trim() + '\nfunction click(x,y){if(toque(x,y))return;');
  // Ctrl+C, Ctrl+R, Alt+F... são do navegador, não do jogo
  s = troca(s, "'Space'].includes(e.code))e.preventDefault();kd(e.code)", "'Space'].includes(e.code))e.preventDefault();if((e.ctrlKey||e.metaKey||e.altKey)&&/^Key/.test(e.code))return;kd(e.code)");
  // pausa
  s = troca(s, "txt('PAUSA',256,190,28,'#ffd23f','center');txt(CH?", "txt('PAUSA',256,190,28,'#ffd23f','center');if(MODE===2)pausaToque();else{txt(CH?");
  s = troca(s, "txt('R volta ao início a corrida',256,264,10,'#ffd23f','center')}", "txt((padName?'SHARE sai · ':'')+'R volta à tela inicial',256,264,10,'#ffd23f','center')}}");
  // online não tem pausa: abrir os controles no meio da corrida travava o kart para sempre
  s = troca(s, "if(state==='race'||state==='count')paused=true;padBack=state", "if(state==='race'||state==='count'){if(NET){msg='CONTROLES: SÓ NO MENU';msgT=2;return}paused=true}padBack=state");
  // placar desvia dos botões de toque
  s = troca(s, 'function hud(){\n', 'function hud(){if(SOBN--<=0){SOBN=30;sobrepoe()}pausaHud();\n');
  s = troca(s, 'posHud(HL,p)}', 'posHud(HL+SOBE,p)}'); s = troca(s, 'visor(HL);curvaHud();', 'visor(HL+SOBE);curvaHud();');
  s = troca(s, 'drawMini(HR+400,300);', 'drawMini(HR+400,300-SOBM);');
  s = troca(s, "' km/h',HL+150,416,", "' km/h',Math.max(HL+150,Math.min(HL+150+SOBE,160)),416,");
  for (const [t, y] of [["'MELHOR VOLTA'", 350], ['fmt(b)', 364], ["'VOLTA ATUAL '+fmt(raceT-PL.lapStart)", 388]]) s = troca(s, `txt(${t},HL+18,${y},`, `txt(${t},HL+SOBE+18,${y},`);
  s = troca(s, "'ABANDONO':'DESQ.',HL+18,", "'ABANDONO':'DESQ.',HL+SOBE+18,");
  s = troca(s, "HL+14,12,QL?12:16,'#ffd23f'", "HL+14,QL?15:12,QL?9:16,'#ffd23f'");
  s = troca(s, "txt(msg,256,150,24,'#ffd23f','center')", "aviso(msg,150,24,'#ffd23f')"); s = troca(s, "txt('CONTRAMÃO!',256,190,22,'#ff4a3a','center')", "aviso('CONTRAMÃO!',190,22,'#ff4a3a')");
  // o quadradinho do jogador fica por cima dos rivais no minimapa (sumia no meio do pelotão)
  s = troca(s, 'for(const k of[...KARTS].reverse()){const x=(k.x-m.x0)', 'for(const k of[...KARTS.filter(k=>k!==PL).reverse(),PL]){const x=(k.x-m.x0)');
  // o aviso do vácuo não apaga um aviso mais importante que ainda está na tela (VOLTA FINAL!)
  s = troca(s, "k.dt2>.6&&!k.drMsg){k.drMsg=1;msg='VÁCUO!';msgT=.9}", "k.dt2>.6&&!k.drMsg){k.drMsg=1;if(!(msgT>0)){msg='VÁCUO!';msgT=.9}}");
  s = troca(s, 'cup(HL+176,34,1.7', 'cup(HL+150,34,1.7');
  // recordes: 7 pistas numa tela feita para menos; a última linha caía em cima das últimas corridas
  s = troca(s, 'const y=94+i*42;', 'const y=94+i*36;'); s = troca(s, 'ctx.fillRect(16,y-7,480,40);txt(C.n.replace(\'CIRCUITO \',\'\'),24,y+12,8,', "ctx.fillRect(16,y-6,480,34);txt(C.n.replace(/^CIRCUITO (D[OA] )?/,''),24,y+8,8,");
  s = troca(s, "txt('—',x,y+12,9,", "txt('—',x,y+8,9,"); s = troca(s, "txt(fmt(r.race),x,y,9,'#fff','center')", "txt(fmt(r.race),x,y-3,9,'#fff','center')"); s = troca(s, "')',x,y+14,7,'#9fe8a8','center')", "')',x,y+9,7,'#9fe8a8','center')"); s = troca(s, "' corridas'),x,y+25,6,", "' corridas'),x,y+20,6,");
  s = troca(s, ".n.replace('CIRCUITO ','')+' '+CC[cc].n,256,352", ".n.replace(/^CIRCUITO (D[OA] )?/,'')+' '+CC[cc].n,256,352");
  // controle: botão já usado troca de lugar em vez de fazer duas coisas; no menu, ACELERAR na bolinha não confirma e volta ao mesmo tempo
  s = troca(s, 'CFG.pad[GACT[padSel][1]]=i;', 'const ka=GACT[padSel][1];for(const q in CFG.pad)if(CFG.pad[q]===i)CFG.pad[q]=CFG.pad[ka];CFG.pad[ka]=i;');
  s = troca(s, 'if(b(P.acc)||b(7))G.ArrowUp=1;if(b(P.brk)||b(6))G.ArrowDown=1;', 'const liv=i=>b(i)&&!Object.values(P).includes(i);if(b(P.acc)||liv(7))G.ArrowUp=1;if(b(P.brk)||liv(6))G.ArrowDown=1;if(paused&&b(8))G.Escape=1;');
  s = troca(s, 'if(b(P.acc)||b(0)||b(9))G.Enter=1;', 'if(P.acc!==1&&b(P.acc)||b(0)||b(9))G.Enter=1;');
  // online pelo toque: escolher o kart avisa a sala, começar e sair têm onde tocar, código sem teclado
  s = troca(s, "if(sel===i){if(CHSEL)", "if(NET){if(sel!==i){sel=i;sfx('item');const me=NET.players.find(p=>p.id===NET.myId);if(me)me.sel=sel;if(NET.host)netBroadcastPlayers();else netSendAll({t:'sel',sel})}return}if(sel===i){if(CHSEL)");
  s = troca(s, "txt('ENTER ENTRA · ESC VOLTA',256,240,8,'#b9b3ff','center')}", "txt('ENTER ENTRA · ESC VOLTA',256,240,8,'#b9b3ff','center');netHits.push([230,258,x=>{pressed[x<256?'Enter':'Escape']=1}]);if(MODE===2){for(let i=0;i<11;i++){const c=i%6,l=i/6|0;ctx.fillStyle='#3a35a0';ctx.fillRect(78+c*60,278+l*46,54,40);txt(i<10?String((i+1)%10):'◀',105+c*60,291+l*46,14,'#fff','center')}for(const l of [0,1])netHits.push([278+l*46,318+l*46,x=>{const i=Math.floor((x-78)/60)+l*6;if(x<78||x>438||i>10)return;sfx('item');if(i===10)netBuf=netBuf.slice(0,-1);else if(netBuf.length<4)netBuf+=(i+1)%10}])}}");
  s = troca(s, "txt('ESC CANCELA',256,240,8,'#b9b3ff','center')}", "txt('ESC CANCELA',256,240,8,'#b9b3ff','center');netHits.push([228,260,()=>{pressed.Escape=1}])}");
  s = troca(s, "txt('ESC SAI DA SALA',256,424,7,'#b9b3ff','center')}", "txt('ESC SAI DA SALA',256,424,7,'#b9b3ff','center');netHits.push([152,176,()=>{if(NET.host)pressed.KeyL=1}],[386,412,()=>{pressed.Enter=1}],[414,440,()=>{pressed.Escape=1}])}");
  return s;
};
