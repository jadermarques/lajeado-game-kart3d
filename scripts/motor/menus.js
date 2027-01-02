// Versão das regras, menus e telas de escolha e de resultado.
// versão: MAIOR.MENOR.CORREÇÃO (circuito/grande novidade . recurso novo . ajuste)
// torcida: número de tipos de pessoas
const NF=32;
const VERSION='0.30.0';
function campMenu(){const o=chLoad();CH=null;if(o){state='cmenu';menuI=0;return}ccNext='camp';state='ccsel'}
let CHSEL=false;
// campeonato salvo: etapa, lugar e pontos de quem estava jogando
function campSalvo(){const o=chLoad();if(!o)return null;const C0=CH;let t;try{CH=o;t=chTable()}finally{CH=C0}return{o,lugar:t.findIndex(r=>r.ci===o.sel)+1,pts:o.pts[o.sel],nome:pf()?pf().u.toUpperCase():nomeDe(o.sel)}}
function cmenuStep(){if(hit('ArrowUp')||hit('ArrowLeft')){menuI=(menuI+2)%3;sfx('item')}if(hit('ArrowDown')||hit('ArrowRight')){menuI=(menuI+1)%3;sfx('item')}if(hit('Escape')){state='title';return}
  if(ok()){sfx('item');const o=chLoad();if(menuI===0&&o)chResume(o);else if(menuI===1){ccNext='camp';state='ccsel'}else state='title'}}
// tela inicial: primeiro o jeito de jogar (CORRIDA AVULSA, CAMPEONATO, ONLINE); o circuito só é perguntado na corrida avulsa (tela 'circ')
let TMOPEN=true,tmI=0;
const CCD=['FÁCIL','MÉDIO','DIFÍCIL'];let ccNext='circ';
const TMENU=[{n:'CORRIDA AVULSA',d:'Você escolhe o circuito e corre contra o computador',go:()=>{CH=null;ccNext='circ';state='ccsel'}},{n:'CAMPEONATO',d:'Os 7 circuitos em ordem, com qualificação e pontos',go:()=>campMenu()},{n:'ONLINE',d:'Corra com um amigo pela internet',go:()=>netOpen()},{n:'RANKING',d:'Vitórias, pódios e melhores tempos de cada jogador',go:()=>rankOpen()},{n:'TELA',d:'',scr:1,go:()=>setMode(1)}];
const TMY=112;
function setMode(d){MODE=CFG.mode=(CFG.mode+d+3)%3;CFG.mset=true;AUTOQ=-1;delete CFG.aq;saveCfg();LITE=false;setQ(qual());fitW();sfx('item')}
function titleBg(){ctx.fillStyle='#1d1b4a';ctx.fillRect(-OX,0,WL,448);
  limpa(0);ctx.fillStyle='rgba(15,12,50,.45)';ctx.fillRect(-OX,0,WL,448);
  txt('LAJEADO BIT',256,40,26,'#ffd23f','center');txt('KART 3D',256,76,34,'#ff5a4a','center')}
function titleScreen(){titleBg();titleMenu();
  txt('T RECORDES · F TELA CHEIA · C CONTROLES · Q QUALIDADE '+QNAME[qual()]+(CFG.q<0?' (AUTO)':'')+(padName?' · CONTROLE LIGADO':''),256,416,6,padName?'#9fe8a8':'#b9b3ff','center');
  txt('3D '+V3D+' (regras '+VERSION+')',504+OX,434,6,'rgba(207,224,255,.55)','right',false)}
function titleMenu(){const n=TMENU.length,h=40+n*34;ctx.fillStyle='rgba(13,11,42,.92)';ctx.fillRect(86,TMY,340,h);ctx.strokeStyle='#ffd23f';ctx.lineWidth=3;ctx.strokeRect(86,TMY,340,h);
  txt('COMO VOCÊ QUER JOGAR?',256,TMY+10,10,'#ffd23f','center');
  TMENU.forEach((m,i)=>{const y=TMY+34+i*34,on=i===tmI;if(on){ctx.fillStyle='#3a35a0';ctx.fillRect(96,y-6,320,30)}
    if(m.scr){txt((on?'▶ ':'')+'TELA:',150,y+4,9,on?'#ffd23f':'#cfe0ff','center');MODES.forEach((md,j)=>txt(md,232+j*70,y+4,9,j===CFG.mode?'#ffd23f':'#7a78b8','center'));if(on)txt('← → troca',256,y+16,6,'#cfe0ff','center');return}
    txt((on?'▶ ':'')+m.n,256,y,11,on?'#ffd23f':'#fff','center');txt(m.d,256,y+14,6,on?'#cfe0ff':'#8f8cc8','center')});
  txt('↑ ↓ ESCOLHE · ENTER CONFIRMA',256,TMY+h+7,7,'#cfe0ff','center');if(window.R3D&&R3D.on)txt('L LENTE DE VELOCIDADE: '+(E1.lente?'LIGADA':'DESLIGADA')+' · G FOTO · V CÂMERA',-OX+8,436,6,'#8f8cc8')}
function tmHit(y){for(let i=0;i<TMENU.length;i++){const yy=TMY+34+i*34;if(y>yy-6&&y<yy+24)return i}return -1}
TMENU.unshift({n:'JOGAR AGORA',get d(){const u=e1Ult();return CIRCS[u.ci].n.replace(/^CIRCUITO (D[AO] )?/,'')+' · '+CC[u.cc].n+' · '+nomeDe(u.sel)+(E1.ult?' (a última corrida)':'')},go:()=>jogarAgora()});
TMENU.splice(2,0,{n:'CONTRA O RELÓGIO',get d(){const D=diaDe();return 'Fantasma, medalhas e o desafio do dia: '+ttPista(D.ci)},go:()=>ttAbre()});
function tmGo(i){TTM=null;tmI=i;if(!TMENU[i].scr)sfx('item');TMENU[i].go()}
// cilindrada: perguntada logo depois de escolher corrida avulsa ou campeonato (no online quem escolhe é o dono da sala)
function ccScreen(){titleBg();ctx.fillStyle='rgba(13,11,42,.92)';ctx.fillRect(86,150,340,170);ctx.strokeStyle='#ffd23f';ctx.lineWidth=3;ctx.strokeRect(86,150,340,170);
  txt((ccNext==='camp'?'CAMPEONATO':'CORRIDA AVULSA')+' · CILINDRADA',256,162,10,'#ffd23f','center');
  const vk=[CC[0].v,CC[1].v,CC[2].v].map(v=>Math.round(v*3.6));
  CC.forEach((c,i)=>{const y=190+i*38,on=i===cc;if(on){ctx.fillStyle='#3a35a0';ctx.fillRect(96,y-6,320,32)}txt((on?'▶ ':'')+c.n+' · '+CCD[i],256,y,12,on?'#ffd23f':'#fff','center');txt('até ~'+vk[i]+' km/h no centro, mais nas avenidas',256,y+15,6,on?'#cfe0ff':'#8f8cc8','center')});
  txt('↑ ↓ ESCOLHE · ENTER CONFIRMA · ESC VOLTA',256,334,7,'#cfe0ff','center');txt('3D '+V3D+' (regras '+VERSION+')',504+OX,434,6,'rgba(207,224,255,.55)','right',false)}
function ccGo(){sfx('item');if(ccNext==='camp'){pfAbre({titulo:'CAMPEONATO · SEU PILOTO E SEU KART',botao:'COMEÇAR O CAMPEONATO'},()=>{CHSEL=false;chNew()})}else state='circ'}
// corrida avulsa: escolha do circuito
function circScreen(){titleBg();const C=CIRCS[pick];ctx.fillStyle='rgba(10,8,40,.8)';ctx.fillRect(40,150,432,120);ctx.strokeStyle='#ffd23f';ctx.lineWidth=3;ctx.strokeRect(40,150,432,120);
  txt('CORRIDA AVULSA · ESCOLHA O CIRCUITO  '+(pick+1)+'/'+CIRCS.length,256,162,8,'#ffd23f','center');txt('◀ '+C.n+' ▶',256,186,13,'#fff','center');txt(C.sub,256,214,7,'#cfe0ff','center');txt(C.km,256,238,8,'#9fe8a8','center');
  if(Math.floor(time*2)&1)txt('ENTER PARA ESCOLHER O PILOTO',256,300,12,'#fff','center');
  txt(CC[cc].n+' · '+CCD[cc]+' · ← → troca o circuito · Esc volta',256,340,8,'#cfe0ff','center');txt('3D '+V3D+' (regras '+VERSION+')',504+OX,434,6,'rgba(207,224,255,.55)','right',false)}
function resultScreen(){if(TTM){ttResult();return}ctx.fillStyle='rgba(10,8,40,.82)';ctx.fillRect(40,30,432,388);ctx.strokeStyle='#ffd23f';ctx.lineWidth=4;ctx.strokeRect(40,30,432,388);
  txt((CH&&!NET?'ETAPA '+CH.round+' · ':'RESULTADO · ')+CC[cc].n,256,46,14,'#ffd23f','center');
  results.forEach((r,i)=>{const y=80+i*30;if(r.me){ctx.fillStyle='#3a35a0';ctx.fillRect(56,y-6,400,26)}ctx.fillStyle=CHARS[r.ci].kart;ctx.fillRect(66,y,14,14);
    txt(r.dq?'--':(i+1)+'º',92,y,12,i===0?'#ffd23f':'#fff');cabe(r.n,132,y+(r.n.length>10?1:0),12,'#fff','left',CH&&!NET?(r.dq?132:156):200);txt(r.dq?(r.dq===2?'ABANDONO':'DESCLASSIF.'):r.t?fmt(r.t):PL.dq?'NA PISTA':'+'+Math.max(1,Math.round(r.gap))+' m',CH?380:440,y,10,r.dq?'#ff7a6a':'#cfe0ff','right');if(CH&&!NET)txt(r.pts?'+'+r.pts:'0',440,y,10,r.pts?'#9fe8a8':'#6a6696','right')});
  const lp=PL.laps;if(!P2P)txt('Suas voltas: '+(lp.length?lp.map(fmt).join('  '):'nenhuma'),256,330,8,'#fff','center');{const r=REC[recK]||{};txt('Recorde: '+fmt(r.race)+(P2P?'':'  ·  volta '+fmt(r.lap)),256,348,8,recNew||recLapNew?'#ffd23f':'#9fe8a8','center');if(recNew||recLapNew){cup(64,326,2,true);cup(424,326,2,true)}}if(ncOn()&&performance.now()<NCE)txt('ESC DE NOVO SAI DO CAMPEONATO',256,404,8,'#ff9a8a','center');
  const opts=CH&&!NET||ncOn()?['VER A CLASSIFICAÇÃO']:NET?['CORRER DE NOVO','TROCAR PILOTO']:['CORRER DE NOVO','PRÓXIMA PISTA','TROCAR PILOTO'];opts.forEach((o,i)=>txt((menuI===i?'▶ ':'  ')+o,256,(opts.length>2?368+i*16:374+i*20),10,menuI===i?'#ffd23f':'#fff','center'));if(!NET&&!PL.dq)txt(MODE===2?'TOQUE AQUI: CARTÃO DO RESULTADO':'G CARTÃO DO RESULTADO PARA COMPARTILHAR',256,428,7,'#9ff0dc','center');cardHud()}
