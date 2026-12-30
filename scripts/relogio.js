// Kart 3D, etapas 2 e 3 (29 dez 2026): CONTRA O RELÓGIO com fantasma e medalhas; desafio do dia,
// desafio por link, cartão do resultado e foto da corrida. Não muda a física nem as regras da corrida.
// Guarda em localStorage 'lbk3-tt': r (recorde e fantasma por pista e cilindrada), ref (volta de referência
// das medalhas, a volta simulada do computador) e dia (melhor volta de cada desafio do dia).
// O fantasma é a melhor volta gravada a cada 0,2 s (distância na volta e posição lateral), desenhado em mundo.js.
const CODIGO = String.raw`
// ---------------------------------------------------------------- etapas 2 e 3: contra o relógio, desafios, cartão e foto
const GDT=.2,SITE='https://jadermarques.github.io/lajeado-game-kart3d/',MEDF=[1.16,1.07,1],MEDN=['','BRONZE','PRATA','OURO'],MEDC=['#55527a','#d98a4a','#d5dbe2','#ffd23f'],DIAP=[0,3,1,5,2,6,4,7];
let TTM=null,TTD=null,GRV=null,FANT=null,TTS=null,TTI=0,TTL=null,TTN='',TTNT=0,FOTO=null,FOTOQ=0,CARD=null;
function ttLoad(){let o={};try{o=JSON.parse(localStorage.getItem('lbk3-tt'))||{}}catch(e){}const q=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};TTD={r:q(o.r),ref:q(o.ref),dia:q(o.dia)};
  for(const k in TTD.r){const r=TTD.r[k];if(!r||!(r.t>0)||!Array.isArray(r.g))delete TTD.r[k]}}
ttLoad();
function ttSalva(){try{localStorage.setItem('lbk3-tt',JSON.stringify(TTD))}catch(e){}}
const ttK=()=>CI+'-'+cc,ttPista=ci=>CIRCS[ci].n.replace(/^CIRCUITO (D[AO] )?/,'');
function ttRef(k){const r=TTD.ref[k];return r&&r.v===VERSION+'/'+V3D?r.t:0}
// medalha: 0 nenhuma, 1 bronze, 2 prata, 3 ouro (ouro = a volta do computador sozinho na pista)
// altura da linha do menu; com mais de 11 linhas (10 pistas e o desafio) a lista rola: TTV linhas na tela, a partir da TTR
const TTV=()=>Math.min(CIRCS.length+1,11),TTH=()=>Math.min(CIRCS.length>7?38:42,Math.floor(350/(TTV()+1)));let TTR=0;
function ttMed(t,ref){if(!(t>0)||!(ref>0))return 0;return t<=ref*MEDF[2]?3:t<=ref*MEDF[1]?2:t<=ref*MEDF[0]?1:0}
function medalha(x,y,r,m){ctx.fillStyle=m?'#c43c3c':'#3a3760';ctx.fillRect(x-r*.45,y-r*1.7,r*.9,r*1.1);ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=MEDC[m];ctx.fill();ctx.lineWidth=Math.max(1,r*.18);ctx.strokeStyle=m?'rgba(0,0,0,.35)':'#6a6696';ctx.stroke();
  if(m){ctx.beginPath();ctx.arc(x-r*.3,y-r*.3,r*.28,0,7);ctx.fillStyle='rgba(255,255,255,.55)';ctx.fill()}}
// desafio do dia: a mesma pista para todo mundo naquele dia, sempre em 100cc
function diaN(){const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)}
function diaDe(){return{ci:DIAP[diaN()%DIAP.length]%CIRCS.length,cc:1}}
function diaSeq(){let n=0,d=diaN();if(!TTD.dia[d])d--;while(TTD.dia[d]){n++;d--}return n}
function diaTxt(){const d=new Date();return String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')}
function ttNome(){let n='';try{n=pf()?pf().u:''}catch(e){}return(n||nomeDe(sel)).toUpperCase().replace(/[^0-9A-ZÀ-Ú ]/g,'').trim().slice(0,14)||'ALGUÉM'}
function ttNota(t){TTN=t;TTNT=4}
// começa: carrega a pista e vai para a escolha do piloto
function ttVai(tipo,ci,c,alvo){TTM={tipo,alvo:alvo||null};CH=null;cc=c;pick=ci;goPick()}
function ttAbre(){TTM=null;state='tt';TTI=0}
// largada: prepara a gravação, a volta de referência e o fantasma
function ttIni(on){FANT=null;GRV=null;TTS=null;if(!on||!TTM)return;GRV=[];const k=ttK(),r=TTD.r[k],ref=ttRef(k);let sim=null;if(!ref){sim=simStart();sim.k.tb=0}
  TTS={sim,ref,best:null,novo:0,ant:r?r.t:null,gi:0,dl:null,med0:r?ttMed(r.t,ref):0};const a=TTM.alvo;
  if(a&&a.gp&&!a.g){try{a.g=fantAbre(a.gp)}catch(e){a.g=null}}
  if(a&&a.g&&a.g.length>=4)FANT={g:a.g,dt:a.dur/Math.max(1,a.g.length/2-1),t:a.t,ci:a.sel,on:0,x:0,y:0,a:0,s:0};
  else if(!a&&r&&r.g.length>=4)FANT={g:r.g,dt:GDT,t:r.t,ci:r.sel??sel,on:0,x:0,y:0,a:0,s:0}}
function ttPasso(){if(!TTS||!PL)return;
  if(TTS.sim){if(!TTS.sim.done)simRun(TTS.sim,300);else{TTS.ref=TTS.sim.best||0;TTS.sim=null;if(TTS.ref){TTD.ref[ttK()]={v:VERSION+'/'+V3D,t:TTS.ref};ttSalva()}}}
  if(state!=='race'||PL.lap<1||PL.fin||PL.dq){if(FANT&&(PL.fin||PL.dq))FANT.on=0;return}
  const tau=raceT-PL.lapStart,pl=PL.prog-(PL.lap-1)*LF;
  if(GRV&&tau>=GRV.length/2*GDT)GRV.push(Math.round(pl*10),Math.round(PL.d*10));
  if(FANT){const g=FANT.g,n=g.length/2,f=tau/FANT.dt,i=Math.floor(f);
    if(i>=n-1)FANT.on=0;else{const u=f-i,dp=(g[2*i+2]-g[2*i])/10,dd=(g[2*i+3]-g[2*i+1])/10,p=g[2*i]/10+dp*u,d=g[2*i+1]/10+dd*u,q=ptAt(S0+p,d);
      FANT.on=1;FANT.x=q[0];FANT.y=q[1];FANT.s=((S0+p)%L+L)%L;FANT.a=q[2]+Math.atan2(dd,Math.max(.6,dp))}
    // diferença ao vivo: em que instante o fantasma passou por este ponto da volta
    let j=TTS.gi;const P=pl*10;while(j<n-2&&g[2*j+2]<=P)j++;TTS.gi=j;
    if(P>=g[2*j]&&P<=g[2*j+2]){const w=(P-g[2*j])/Math.max(1,g[2*j+2]-g[2*j]);TTS.dl=tau-(j+w)*FANT.dt}else if(j>=n-2&&tau>FANT.t)TTS.dl=tau-FANT.t}}
function ttVolta(t){const k=ttK(),r=TTD.r[k];TTS.gi=0;TTS.dl=null;TTS.ult=t;if(TTS.best==null||t<TTS.best)TTS.best=t;
  if(!r||t<r.t){TTD.r[k]={t,g:GRV,sel,n:r&&r.n||0};TTS.novo=1;sfx('item');if(!TTM.alvo)FANT={g:GRV,dt:GDT,t,ci:sel,on:0,x:0,y:0,a:0,s:0};ttSalva()}
  GRV=[]}
function ttFim(){const b=TTS.best,r=TTD.r[ttK()];if(r)r.n=(r.n||0)+1;
  if(TTM.tipo==='dia'&&b!=null){const n=diaN(),o=TTD.dia[n];if(!o||b<o.t)TTD.dia[n]={t:b};for(const q in TTD.dia)if(+q<n-40)delete TTD.dia[q]}
  ttSalva();msg='';msgT=0;musFin(!PL.dq&&b!=null)}
// placar da corrida contra o relógio
function ttLapHud(HL){const lp=PL.laps,b=lp.length?Math.min(...lp):null;txt('MELHOR VOLTA',HL+18,350,8,'#9fe8a8');txt(fmt(b),HL+18,364,14,'#fff');
  txt('ESTA VOLTA',HL+18,392,8,'#cfe0ff');txt(fmt(PL.lap>=1&&!PL.fin?raceT-PL.lapStart:null),HL+18,406,14,'#ffd23f')}
function ttHud(HL,HR){if(TTNT>0&&state!=='result'&&state!=='tt'){TTNT-=1/60;e1Txt(TTN,HR+504,MODE===2?92:30,'700 11px','#9ff0dc','right')}
  if(!TTM||!TTS||!PL||(state!=='race'&&state!=='count'))return;const X=HR+504,Y=MODE===2?108:46,a=TTM.alvo,W=150;
  e1Caixa(X-W,Y,W,50,'#5fe0c0');e1Txt(a?'DESAFIO DE '+a.n:FANT?'SEU FANTASMA':'CONTRA O RELÓGIO',X-W+7,Y+4,'700 9px','#9ff0dc');
  e1Txt(a?fmt(a.t):FANT?fmt(FANT.t):'Faça a primeira volta',X-W+7,Y+13,a||FANT?'italic 800 15px':'600 12px','#fff');
  if(TTS.dl!=null&&state==='race'){const d=TTS.dl;e1Txt((d<0?'-':'+')+Math.abs(d).toFixed(2).replace('.',',')+' s',X-7,Y+13,'italic 800 15px',d<0?'#8ff0b0':'#ff9f9f','right')}
  const ref=TTS.ref;if(ref){const m=ttMed(TTS.best,ref),p=m<3?m+1:3;e1Txt(m>=3?'OURO GARANTIDO':(p===2?'PARA A PRATA: ':'PARA O '+MEDN[p]+': ')+fmt(ref*MEDF[p-1]),X-W+7,Y+33,'700 10px',MEDC[p])}
  else e1Txt('calculando as medalhas...',X-W+7,Y+33,'600 10px','#b9b3ff')}
// tela do resultado
const TTO=['TENTAR DE NOVO','DESAFIAR UM AMIGO (COPIA O LINK)','CARTÃO DO RESULTADO','SAIR'];
function ttResult(){if(TTS&&TTS.sim){while(!TTS.sim.done)simRun(TTS.sim,4000);ttPasso()}
  ctx.fillStyle='rgba(10,8,40,.86)';ctx.fillRect(40,30,432,388);ctx.strokeStyle='#5fe0c0';ctx.lineWidth=4;ctx.strokeRect(40,30,432,388);
  const a=TTM.alvo,b=TTS?TTS.best:null,ref=TTS?TTS.ref:0,m=ttMed(b,ref),k=ttK(),r=TTD.r[k];
  txt(TTM.tipo==='dia'?'DESAFIO DO DIA · '+diaTxt():a?'DESAFIO DE '+a.n:'CONTRA O RELÓGIO',256,44,13,'#5fe0c0','center');
  txt(ttPista(CI)+' · '+CC[cc].n,256,66,8,'#cfe0ff','center');
  const lp=PL.laps;if(!lp.length)txt('NENHUMA VOLTA COMPLETA',256,128,10,'#ff9a8a','center');
  lp.forEach((t,i)=>{const x=256+(i-(lp.length-1)/2)*118;txt('VOLTA '+(i+1),x,88,7,'#8f8cc8','center');txt(fmt(t),x,100,10,t===b?'#9fe8a8':'#fff','center')});
  if(b!=null){txt('MELHOR VOLTA',256,128,8,'#cfe0ff','center');txt(fmt(b),256,142,26,'#ffd23f','center');
    medalha(104,152,17,m);txt(m?MEDN[m]:'SEM MEDALHA',104,176,7,m?MEDC[m]:'#8f8cc8','center')}
  let y=198;const L1=(t,c)=>{txt(t,256,y,8,c,'center');y+=16};
  if(b!=null&&ref)L1(m===3?'VOCÊ BATEU O TEMPO DO COMPUTADOR':(m===1?'PARA A PRATA':m===2?'PARA O OURO':'PARA O BRONZE')+' FALTAM '+(b-ref*MEDF[m]).toFixed(2).replace('.',',')+' s',MEDC[m===3?3:m+1]);
  if(a&&b!=null){const d=b-a.t;L1(Math.abs(d)<.005?'EMPATE COM '+a.n+': MESMO TEMPO':d<0?'VOCÊ VENCEU '+a.n+' POR '+(-d).toFixed(2).replace('.',',')+' s':a.n+' SEGUE NA FRENTE POR '+d.toFixed(2).replace('.',',')+' s',d<.005?'#9fe8a8':'#ff9a8a')}
  if(TTS&&TTS.novo&&b!=null)L1(TTS.ant?'NOVO RECORDE! ANTES: '+fmt(TTS.ant):a?'SEU PRIMEIRO TEMPO NESTA PISTA':'PRIMEIRO TEMPO NESTA PISTA: O FANTASMA É VOCÊ','#ffd23f');else if(r)L1('SEU RECORDE: '+fmt(r.t),'#9fe8a8');
  if(TTM.tipo==='dia'){const o=TTD.dia[diaN()],s=diaSeq();L1('HOJE: '+fmt(o?o.t:null)+(s>1?' · '+s+' DIAS SEGUIDOS':''),'#cfe0ff')}
  if(ref)L1('OURO '+fmt(ref*MEDF[2])+' · PRATA '+fmt(ref*MEDF[1])+' · BRONZE '+fmt(ref*MEDF[0]),'#8f8cc8');
  TTO.forEach((o,i)=>txt((menuI===i?'▶ ':'  ')+o,256,318+i*18,9,menuI===i?'#ffd23f':b==null&&(i===1||i===2)?'#6a6696':'#fff','center'));
  if(TTNT>0){TTNT-=1/60;txt(TTN,256,398,7,'#9ff0dc','center')}cardHud()}
function ttResultKeys(){if(CARD){if(ok()||hit('Escape'))CARD=null;return}if(hit('ArrowUp'))menuI=(menuI+3)%4;if(hit('ArrowDown'))menuI=(menuI+1)%4;if(hit('Escape')){ttAbre();return}if(ok())ttOpt(menuI)}
function ttOpt(i){const b=TTS?TTS.best:null;sfx('item');if(i===0)newRace();else if(i===1){if(b!=null)ttCopia()}else if(i===2){if(b!=null)cardFaz()}else ttAbre()}
function ttClick(x,y){if(CARD){CARD=null;return}const i=Math.floor((y-312)/18);if(i>=0&&i<4){menuI=i;ttOpt(i)}}
// ---- menu CONTRA O RELÓGIO: desafio do dia e as pistas (8 desde a 0.18.0: linhas mais juntas para caber), com as medalhas de cada cilindrada
function ttTela(){chBg();const n=CIRCS.length+1,D=diaDe();
  if(TTL){ctx.fillStyle='rgba(13,11,42,.94)';ctx.fillRect(66,120,380,200);ctx.strokeStyle='#5fe0c0';ctx.lineWidth=3;ctx.strokeRect(66,120,380,200);
    txt(TTL.n+' DESAFIOU VOCÊ',256,140,14,'#5fe0c0','center');txt(ttPista(TTL.ci)+' · '+CC[TTL.cc].n,256,172,10,'#fff','center');txt('VOLTA A BATER',256,200,8,'#cfe0ff','center');txt(fmt(TTL.t),256,214,26,'#ffd23f','center');
    txt(TTL.gp?'Você corre contra o fantasma de '+TTL.n:'Vale a sua melhor volta',256,256,7,'#cfe0ff','center');txt('ENTER ACEITA · ESC DEPOIS',256,288,8,'#fff','center');
    if(hit('Escape')){TTL=null;sfx('item')}else if(ok()){const a=TTL;TTL=null;sel=sel??0;ttVai('link',a.ci,a.cc,a)}return}
  txt('CONTRA O RELÓGIO',256,18,18,'#5fe0c0','center');txt('Sozinho na pista, contra o seu fantasma. Vale a melhor volta.',256,44,7,'#cfe0ff','center');
  if(TTI<TTR)TTR=TTI;if(TTI>=TTR+TTV())TTR=TTI-TTV()+1;if(TTR>0)txt('▲',484,68,8,'#ffd23f','center');if(TTR+TTV()<n)txt('▼',484,54+TTV()*TTH(),8,'#ffd23f','center');
  for(let i=TTR;i<TTR+TTV();i++){const y=66+(i-TTR)*TTH(),on=i===TTI,dia=i===0,ci=dia?D.ci:i-1,c=dia?D.cc:cc,k=ci+'-'+c,r=TTD.r[k];
    ctx.fillStyle=on?'#3a35a0':dia?'rgba(95,224,192,.12)':'rgba(10,8,40,.55)';ctx.fillRect(40,y-4,432,TTH()-2);if(on){ctx.strokeStyle='#ffd23f';ctx.lineWidth=2;ctx.strokeRect(40,y-4,432,TTH()-2)}
    if(dia){const o=TTD.dia[diaN()],s=diaSeq();txt((on?'▶ ':'')+'DESAFIO DO DIA · '+diaTxt(),52,y,10,on?'#ffd23f':'#5fe0c0');txt(ttPista(ci)+' · '+CC[c].n+(s>1?' · '+s+' dias seguidos':''),52,y+(TTH()<30?11:14),TTH()<30?6:7,'#cfe0ff');
      txt(o?fmt(o.t):'AINDA NÃO CORREU',460,y+6,o?11:7,o?'#fff':'#ff9a8a','right')}
    else{txt((on?'▶ ':'')+ttPista(ci),52,y+2,10,on?'#ffd23f':'#fff');txt(r?(r.n||1)+(r.n>1?' tentativas':' tentativa'):'sem tempo',52,y+15,6,'#8f8cc8');
      for(let j=0;j<3;j++){const q=TTD.r[ci+'-'+j];medalha(300+j*26,y+16,7,q?ttMed(q.t,ttRef(ci+'-'+j)):0);if(j===cc){ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.strokeRect(289+j*26,y-1,22,28)}}
      txt(r?fmt(r.t):"--'--\"--",460,y+6,11,r?'#fff':'#6a6696','right')}}
  txt('← → CILINDRADA: '+CC[cc].n+' (as três medalhas são de 50, 100 e 150cc)',256,66+TTV()*TTH(),7,'#ffd23f','center');txt('↑ ↓ ESCOLHE · ENTER CORRE · ESC VOLTA',256,82+TTV()*TTH(),7,'#cfe0ff','center');
  if(hit('ArrowUp')){TTI=(TTI+n-1)%n;sfx('item')}if(hit('ArrowDown')){TTI=(TTI+1)%n;sfx('item')}if(hit('ArrowLeft')){cc=(cc+2)%3;sfx('item')}if(hit('ArrowRight')){cc=(cc+1)%3;sfx('item')}
  if(hit('Escape')){state='title';sfx('item')}else if(ok())ttEscolhe(TTI)}
function ttEscolhe(i){if(i===0){const D=diaDe();ttVai('dia',D.ci,D.cc)}else ttVai('livre',i-1,cc)}
function ttTelaClick(x,y){if(TTL){pressed[y>270?'Enter':'Escape']=1;return}const n=CIRCS.length+1,i=Math.floor((y-62)/TTH())+TTR;if(i>=TTR&&i<TTR+TTV()){if(TTI===i||MODE===2){TTI=i;ttEscolhe(i)}else{TTI=i;sfx('item')}}else if(y>=62+TTV()*TTH()&&y<78+TTV()*TTH()){cc=(cc+1)%3;sfx('item')}else if(y>=78+TTV()*TTH())pressed.Escape=1}
// ---- desafio por link: ?d=1.pista.cc.piloto.tempo(ms).duração(ms).nome.fantasma
function b64u(u){let s='';for(const b of u)s+=String.fromCharCode(b);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function u64b(t){const s=atob(t.replace(/-/g,'+').replace(/_/g,'/'));const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
function fantFecha(g){const n0=g.length/2;if(n0<2)return'';const m=Math.min(n0,300),u=new Uint8Array(m*3);for(let j=0;j<m;j++){const f=j*(n0-1)/(m-1),i=Math.min(n0-2,Math.floor(f)),w=f-i,p=g[2*i]+(g[2*i+2]-g[2*i])*w,d=g[2*i+1]+(g[2*i+3]-g[2*i+1])*w;
    const P=clamp(Math.round(p/10/LF*65535),0,65535),D=clamp(Math.round(d/2)+128,0,255);u[3*j]=P>>8;u[3*j+1]=P&255;u[3*j+2]=D}return b64u(u)}
function fantAbre(t){const u=u64b(t),g=[];for(let j=0;j+2<u.length;j+=3)g.push(Math.round((u[j]<<8|u[j+1])/65535*LF*10),(u[j+2]-128)*2);return g}
function ttUrl(){const r=TTD.r[ttK()],t=TTS.best,meu=r&&r.t===t,base=/github\.io$|^localhost$|^127\./.test(location.hostname)?location.origin+location.pathname:SITE;
  return base+'?d='+[1,CI,cc,sel,Math.round(t*1000),meu?Math.round((r.g.length/2-1)*GDT*1000):0,encodeURIComponent(ttNome()).replace(/\./g,''),meu?fantFecha(r.g):''].join('.')}
function ttCopia(){const u=ttUrl(),t='Fiz '+fmt(TTS.best)+' em '+ttPista(CI)+' ('+CC[cc].n+') no Lajeado Bit Kart 3D. Consegue bater? '+u;
  const velho=()=>{try{const a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();const k=document.execCommand('copy');a.remove();ttNota(k?'LINK COPIADO: COLE NO WHATSAPP':'NÃO DEU PARA COPIAR NESTE NAVEGADOR')}catch(e){ttNota('NÃO DEU PARA COPIAR NESTE NAVEGADOR')}};
  window.lbkLink=u;try{if(MODE===2&&navigator.share){navigator.share({text:t}).catch(()=>{});return}navigator.clipboard.writeText(t).then(()=>ttNota('LINK COPIADO: COLE NO WHATSAPP'),velho)}catch(e){velho()}}
function ttLink(){try{const q=new URLSearchParams(location.search).get('d');if(!q)return;const p=q.split('.');if(p[0]!=='1'||p.length<7)return;const ci=+p[1],c=+p[2],s=+p[3],t=+p[4]/1000,dur=+p[5]/1000;
    if(!(ci>=0&&ci<CIRCS.length&&c>=0&&c<3&&s>=0&&s<8&&t>5&&t<3600))return;const n=decodeURIComponent(p[6]).toUpperCase().replace(/[^0-9A-ZÀ-Ú ]/g,'').trim().slice(0,14)||'ALGUÉM';
    TTL={ci:ci|0,cc:c|0,sel:s|0,t,dur,n,gp:dur>0&&p[7]&&/^[\w-]+$/.test(p[7])?p[7]:''};state='tt'}catch(e){}}
// ---- foto da corrida (tecla G) e cartão do resultado
function fotoPega(r){try{if(r&&window.R3D&&R3D.on)render();const src=window.R3D&&R3D.on?R3D.tela:buf,c=cnv(src.width,src.height);c.getContext('2d').drawImage(src,0,0);return c}catch(e){return null}}
function imgSalva(c,nome){try{c.toBlob(b=>{if(!b)return;try{const f=new File([b],nome,{type:'image/jpeg'});if(MODE===2&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f]}).catch(()=>{});return}}catch(e){}
    const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=nome;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)},'image/jpeg',.9)}catch(e){}}
function cTxt(g,t,x,y,f,c,al){g.font=f;g.textAlign=al||'left';g.textBaseline='top';g.fillStyle='rgba(0,0,0,.75)';g.fillText(t,x+3,y+3);g.fillStyle=c;g.fillText(t,x,y)}
function cFundo(g,W,H){if(FOTO){const s=Math.max(W/FOTO.width,H/FOTO.height),w=FOTO.width*s,h=FOTO.height*s;g.imageSmoothingEnabled=true;g.drawImage(FOTO,(W-w)/2,(H-h)/2,w,h)}else{g.fillStyle='#1d1b4a';g.fillRect(0,0,W,H)}}
function fotoSalva(){const f=fotoPega();if(!f)return;const W=f.width,H=f.height,c=cnv(W,H),g=c.getContext('2d'),u=H/448;g.drawImage(f,0,0);
  const gr=g.createLinearGradient(0,H-90*u,0,H);gr.addColorStop(0,'rgba(10,8,40,0)');gr.addColorStop(1,'rgba(10,8,40,.85)');g.fillStyle=gr;g.fillRect(0,H-90*u,W,90*u);
  cTxt(g,'LAJEADO BIT KART 3D',14*u,H-40*u,'italic 800 '+22*u+'px '+FPOS,'#ffd23f');cTxt(g,(lastName?lastName+' · ':'')+ttPista(CI),14*u,H-18*u,'600 '+11*u+'px '+FPOS,'#fff');
  cTxt(g,'jadermarques.github.io/lajeado-game-kart3d',W-14*u,H-18*u,'600 '+11*u+'px '+FPOS,'#cfe0ff','right');imgSalva(c,'lajeado-kart-foto.jpg');ttNota('FOTO SALVA');sfx('item')}
function cardFaz(){const W=1080,H=1080,c=cnv(W,H),g=c.getContext('2d'),F=FPOS;cFundo(g,W,H);
  let gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'rgba(10,8,40,.78)');gr.addColorStop(.22,'rgba(10,8,40,.1)');gr.addColorStop(.5,'rgba(10,8,40,.25)');gr.addColorStop(1,'rgba(10,8,40,.94)');g.fillStyle=gr;g.fillRect(0,0,W,H);
  cTxt(g,'LAJEADO BIT',60,48,'italic 800 76px '+F,'#ffd23f');cTxt(g,'KART 3D',60,122,'italic 800 104px '+F,'#ff5a4a');
  const tt=TTM&&TTS,a=tt?TTM.alvo:null,b=tt?TTS.best:null,m=tt?ttMed(b,TTS.ref):0,nome=ttNome(),pil=nomeDe(sel).toUpperCase();
  const rot=tt?(TTM.tipo==='dia'?'DESAFIO DO DIA · '+diaTxt():a?'DESAFIO DE '+a.n:'CONTRA O RELÓGIO'):(PL.dq?'CORRIDA':PL.place+'º LUGAR'),tempo=tt?fmt(b):fmt(PL.fin||null);
  cTxt(g,rot,60,620,'700 54px '+F,tt?'#5fe0c0':'#ffd23f');cTxt(g,ttPista(CI).toUpperCase()+' · '+CC[cc].n,60,686,'700 46px '+F,'#fff');
  cTxt(g,tempo,60,744,'italic 800 190px '+F,'#fff');cTxt(g,tt?'MELHOR VOLTA':'TEMPO DA CORRIDA',64,944,'700 34px '+F,'#cfe0ff');
  if(m){g.fillStyle='#c43c3c';g.fillRect(880,690,70,90);g.beginPath();g.arc(915,820,78,0,7);g.fillStyle=MEDC[m];g.fill();g.lineWidth=12;g.strokeStyle='rgba(0,0,0,.35)';g.stroke();g.beginPath();g.arc(890,795,22,0,7);g.fillStyle='rgba(255,255,255,.55)';g.fill();cTxt(g,MEDN[m],915,912,'800 40px '+F,MEDC[m],'center')}
  if(a&&b!=null&&b<a.t-.005)cTxt(g,'VENCI '+a.n+' POR '+(a.t-b).toFixed(2).replace('.',',')+' s',1020,620,'700 44px '+F,'#9fe8a8','right');
  cTxt(g,(nome!==pil?nome+' · ':'')+pil,60,994,'700 36px '+F,'#ffd23f');cTxt(g,'Consegue bater?  jadermarques.github.io/lajeado-game-kart3d',1020,1000,'600 30px '+F,'#fff','right');
  CARD={c,t:0};imgSalva(c,'lajeado-kart-resultado.jpg');sfx('item')}
function cardHud(){if(!CARD)return;ctx.fillStyle='rgba(6,5,24,.9)';ctx.fillRect(-OX,0,WL,448);ctx.imageSmoothingEnabled=true;ctx.drawImage(CARD.c,96,34,320,320);ctx.imageSmoothingEnabled=false;ctx.strokeStyle='#ffd23f';ctx.lineWidth=3;ctx.strokeRect(96,34,320,320);
  txt(MODE===2?'ESCOLHA PARA ONDE MANDAR A IMAGEM':'IMAGEM SALVA NA PASTA DE DOWNLOADS',256,372,8,'#9ff0dc','center');txt('Mande no WhatsApp ou poste junto com o link do desafio',256,390,7,'#cfe0ff','center');txt('ENTER FECHA',256,412,8,'#fff','center')}
`;
module.exports = (s, troca) => {
  s = troca(s, 'let camD=CAMD;', CODIGO + 'let camD=CAMD;');
  // largada sozinho, sem chuva, com o modo desligado em corrida online ou de campeonato
  s = troca(s, 'const O=(!net&&NXT)||{};NXT=null;', 'const O=(!net&&NXT)||{};NXT=null;if(net||CH)TTM=null;if(TTM&&!O.q){O.tt=1;O.rain=null}');
  s = troca(s, 'const slots=NS?NS.map(q=>q.ci):O.q?[sel]:', 'const slots=NS?NS.map(q=>q.ci):O.q||O.tt?[sel]:');
  s = troca(s, 'if(QL)QL.sim=simStart();', 'if(QL)QL.sim=simStart();ttIni(O.tt);');
  s = troca(s, 'if(QL&&QL.sim&&!QL.sim.done)simRun(QL.sim,400);', 'if(QL&&QL.sim&&!QL.sim.done)simRun(QL.sim,400);ttPasso();');
  // a volta vale para o recorde do contra o relógio, não para o da corrida
  s = troca(s, 'if(k===PL)recLap(k.laps[k.laps.length-1]);', 'if(k===PL){if(TTM&&TTS)ttVolta(k.laps[k.laps.length-1]);else recLap(k.laps[k.laps.length-1])}');
  s = troca(s, 'if(k===PL&&k.cpN<=LAPS*4&&!QL){gapN=k.cpN;gapT=6}', 'if(k===PL&&k.cpN<=LAPS*4&&!QL&&!TTM){gapN=k.cpN;gapT=6}');
  s = troca(s, "function finishRace(){state='done';finT=0;const lp=PL.laps;const best=Math.min(...lp);", "function finishRace(){state='done';finT=0;const lp=PL.laps;const best=Math.min(...lp);FOTO=NET?null:fotoPega(1);if(TTM&&TTS){ttFim();return}");
  s = troca(s, 'if(!CH&&!NET){E1.ult={ci:CI,cc,sel};e1Salva()}', 'if(!CH&&!NET&&!TTM){E1.ult={ci:CI,cc,sel};e1Salva()}');
  // placar
  s = troca(s, 'else{const p=PL.place;posHud(HL+SOBE,p)}', 'else if(TTM&&TTS)ttLapHud(HL+SOBE);else{const p=PL.place;posHud(HL+SOBE,p)}');
  s = troca(s, 'visor(HL+SOBE);curvaHud();e1Hud(HL,HR);', 'visor(HL+SOBE);curvaHud();e1Hud(HL,HR);ttHud(HL,HR);');
  // resultado
  s = troca(s, "function resultScreen(){", "function resultScreen(){if(TTM){ttResult();return}");
  s = troca(s, "if(state==='result'){render();limpa(0);resultScreen();time+=dt;", "if(state==='result'){render();limpa(0);resultScreen();time+=dt;if(TTM){ttResultKeys();musicTick();return}");
  s = troca(s, "if(state==='result'){const Y=y;if(CH&&!NET)", "if(state==='result'){const Y=y;if(TTM){ttClick(x,y);return}if(CARD){CARD=null;return}if(!NET&&!CH&&Y>420){cardFaz();return}if(CH&&!NET)");
  // cartão também na corrida comum: tecla G no resultado
  s = troca(s, "opts.forEach((o,i)=>txt((menuI===i?'▶ ':'  ')+o,256,(opts.length>2?368+i*16:374+i*20),10,menuI===i?'#ffd23f':'#fff','center'))}", "opts.forEach((o,i)=>txt((menuI===i?'▶ ':'  ')+o,256,(opts.length>2?368+i*16:374+i*20),10,menuI===i?'#ffd23f':'#fff','center'));if(!NET&&!PL.dq)txt(MODE===2?'TOQUE AQUI: CARTÃO DO RESULTADO':'G CARTÃO DO RESULTADO PARA COMPARTILHAR',256,428,7,'#9ff0dc','center');cardHud()}");
  s = troca(s, "if(CH&&!NET){if(ok()){state='camp';CHP='table';menuI=0;sfx('item')}musicTick();return}", "if(CARD){if(ok()||hit('Escape')||hit('KeyG'))CARD=null;musicTick();return}if(!NET&&!PL.dq&&hit('KeyG')){cardFaz();musicTick();return}if(CH&&!NET){if(ok()){state='camp';CHP='table';menuI=0;sfx('item')}musicTick();return}");
  // foto: tecla G durante a corrida, tirada logo depois do desenho do quadro
  s = troca(s, '{const sy=cobY()+tremor();if(window.R3D)R3D.treme=sy;limpa(sy)};hud();', "{const sy=cobY()+tremor();if(window.R3D)R3D.treme=sy;limpa(sy)};if(hit('KeyG')&&!NET&&(state==='race'||state==='done'))fotoSalva();hud();");
  // menu inicial, tela própria, toque, controle e link
  s = troca(s, 'function tmGo(i){', "TMENU.splice(2,0,{n:'CONTRA O RELÓGIO',get d(){const D=diaDe();return 'Fantasma, medalhas e o desafio do dia: '+ttPista(D.ci)},go:()=>ttAbre()});\nfunction tmGo(i){TTM=null;");
  s = troca(s, 'TMY=138;', 'TMY=112;');
  s = troca(s, "'L LENTE DE VELOCIDADE: '+(E1.lente?'LIGADA':'DESLIGADA')", "'L LENTE DE VELOCIDADE: '+(E1.lente?'LIGADA':'DESLIGADA')+' · G TIRA FOTO NA CORRIDA'");
  s = troca(s, "if(state==='select'){time+=dt;selectScreen();", "if(state==='tt'){time+=dt;ttTela();musicTick();return}\n  if(state==='select'){time+=dt;selectScreen();if(TTM&&!NET)txt(TTM.alvo?'DESAFIO DE '+TTM.alvo.n+': BATA '+fmt(TTM.alvo.t):TTM.tipo==='dia'?'DESAFIO DO DIA · '+ttPista(CI)+' · '+CC[cc].n:'CONTRA O RELÓGIO · '+ttPista(CI)+' · '+CC[cc].n,256,36,7,'#5fe0c0','center');");
  s = troca(s, "state=CHSEL?'title':'circ';CHSEL=false;sfx('item')}", "state=CHSEL?'title':TTM?'tt':'circ';CHSEL=false;sfx('item')}");
  s = troca(s, "if(state==='ccsel'){const i=Math.floor((y-184)/38);", "if(state==='tt'){ttTelaClick(x,y);return}\n  if(state==='ccsel'){const i=Math.floor((y-184)/38);");
  s = troca(s, "(state==='select'&&!NET)))G.Escape=1", "(state==='select'&&!NET)||state==='tt'))G.Escape=1");
  s = troca(s, "ld.remove();saveCfg();state='title';", "ld.remove();saveCfg();state='title';ttLink();");
  return s;
};
