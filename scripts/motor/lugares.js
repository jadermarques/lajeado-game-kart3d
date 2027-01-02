// lugar de cada elemento na tela de corrida, para nada ficar em cima de nada. Entra por último em monta.js.
// Conferir com: node scripts/testes/testa-tela.js
//   esquerda, de cima para baixo: volta, tempo, recorde (12 a 86) | parciais (100 a 306) | visor (318; 290 quando há tempos de volta) | posição ou tempos (350 a 428)
//   centro: rua (6), clima (33), placa da curva (43 a 105), aviso (164), CONTRAMÃO e contagem (192), KART PARADO (218)
//   direita: pausa do toque (8) | rival ou contra o relógio (46; 50 no toque) | etapa ou online | dica ou recado (108 a 158) | mapa
//   embaixo: velocidade e barra da derrapagem, depois o vácuo; os dois andam para o lado quando os botões de toque empurram a posição
module.exports=(s,troca)=>{
  s=troca(s,'function hud(){',`const topoDir=()=>MODE===2?50:46;
function velX(HL){return Math.max(HL+150,HL+SOBE+(TTM&&TTS?136:112))}
// nome da rua: a letra diminui até caber entre a volta e a coluna da direita
function ruaHud(){if(!lastName)return;let fs=10;ctx.font=fs+'px '+FONT;while(ctx.measureText(lastName).width>214&&fs>5){fs--;ctx.font=fs+'px '+FONT}const w=ctx.measureText(lastName).width+16,x=296-w/2,fl=nameT>2.4&&((time*8|0)&1);ctx.fillStyle=fl?'#ffd23f':'#fff';ctx.fillRect(x-3,6,w+6,24);ctx.fillStyle='#14713a';ctx.fillRect(x,9,w,18);txt(lastName,296,18-fs/2,fs,'#fff','center',false)}
function driftHud(HL){const x=velX(HL),c=PL.dc>2?'#ff9a1f':PL.dc>1?'#5fd2ff':'#888';ctx.fillStyle='#000';ctx.fillRect(x,398,104,12);ctx.fillStyle=c;ctx.fillRect(x+2,400,Math.min(100,PL.dc/2*100),8)}
// vácuo: embaixo, à direita da velocidade; se o botão TURBO do toque chega até ali, sobe para cima dele
let BTX=1e9,BTY=1e9;
function vacXY(){const x=Math.max(262,velX(-OX)+110);return x+142>BTX&&BTY<444?[x,BTY-46]:[x,402]}
function confete(){}
function hud(){if(state==='result'){confete();return}`);
  // no resultado só fica o confete: o placar da corrida aparecia por baixo do quadro
  const cf=s.match(/  if\(CIR\.party&&PL&&PL\.fin&&PL\.place<=3&&\(state==='done'\|\|state==='result'\)\)\{[\s\S]*?fillRect\(x,y,w,4\)\}\}/);if(!cf)throw Error('confete mudou');
  s=troca(s,cf[0],'  confete();');s=troca(s,'function confete(){}','function confete(){'+cf[0].trim()+'}');
  s=troca(s,'function sobrepoe(){SOBE=SOBM=0;','function sobrepoe(){SOBE=SOBM=0;BTX=BTY=1e9;');
  s=troca(s,"if(d.top<c.bottom)SOBM=","{const v=q('KeyX');if(v.width&&v.top<c.bottom){BTX=(v.left-c.left)*k-OX;BTY=(v.top-c.top)*448/c.height}}if(d.top<c.bottom)SOBM=");
  // esquerda
  s=troca(s,"HL+14,14,QL?9:12,'#ffd23f');else txt(","HL+14,14,QL?9:12,'#ffd23f','left',156);else txt(");
  s=troca(s,"if(P2P)txt((QL?'QUALI · ':'')+'KM '","if(P2P)cabe((QL?'QUALI · ':'')+'KM '");
  s=troca(s,'cup(HL+150,34,1.7,recFlash>0)','cup(HL+124,57,1.2,recFlash>0)');
  s=troca(s,"'RECORDE DE VOLTA!',HL+16,72,8","'RECORDE DE VOLTA!',HL+16,78,8");
  s=troca(s,'const x=HL+8,y=120,w=158','const x=HL+8,y=100,w=158');
  s=troca(s,'ctx.translate(HL+12,QL?290:327)','ctx.translate(HL+12,QL||TTM&&TTS?290:318)');
  // embaixo
  s=troca(s,'Math.max(HL+150,Math.min(HL+150+SOBE,160)),416','velX(HL),416');
  s=troca(s,/if\(PL\.drift\)\{const c=.*?100\),8\)\}/,'if(PL.drift)driftHud(HL);');
  s=troca(s,'const x=262,y=402,w=140,h=40;','const [x,y]=vacXY(),w=140,h=40;');
  // direita
  s=troca(s,"CIRCS.length,HR+492,98,6","CIRCS.length,HR+504,topoDir()+42,6");
  s=troca(s,"' ms':''),HR+492,88,6","' ms':''),HR+504,topoDir()+42,6");
  s=troca(s,'Y=MODE===2?108:46','Y=topoDir()',2);
  s=troca(s,'e1Dica();e1DicaHud(X,Y+42);','if(!(TTNT>0)){e1Dica();e1DicaHud(X,108)}');
  s=troca(s,'HR+504,MODE===2?92:30,','HR+504,108,');
  s=troca(s,"e1Num(e1Seg(a)),x,368,","e1Num(e1Seg(a)),x,365,");
  // centro
  s=troca(s,/if\(lastName\)\{let fs=10;.*?'center',false\)\}/,'ruaHud();');
  s=troca(s,"if(msgT>0&&msg)aviso(msg,150,","if(!paused&&msgT>0&&msg)aviso(msg,164,");
  s=troca(s,"if(wrongT>1&&","if(!paused&&wrongT>1&&");
  s=troca(s,"aviso('CONTRAMÃO!',190,","aviso('CONTRAMÃO!',192,");
  s=troca(s,"txt(String(4-lightState),256,170,40","txt(String(4-lightState),256,194,40");
  s=troca(s,"ctx.fillRect(96,206,320,52)","ctx.fillRect(96,218,320,52)");
  s=troca(s,"'KART PARADO!',256,212","'KART PARADO!',256,224");
  s=troca(s,"' s',256,236,10","' s',256,248,10");
  // na pausa, as parciais e o visor saem de baixo do texto
  s=troca(s,'  visor(HL+SOBE);curvaHud()','  if(!paused)visor(HL+SOBE);curvaHud()');
  s=troca(s,'  drawGaps(HL);drawVac();','  if(!paused)drawGaps(HL);drawVac();');
  s=troca(s,'drawMini(HR+400,300-SOBM);','if(!(paused&&MODE===2))drawMini(HR+400,286-SOBM);');
  s=troca(s,"HL+SOBE+18,388,8,'#cfe0ff')","HL+SOBE+18,384,8,'#cfe0ff')");
  return s};
