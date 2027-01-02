// confere se algum elemento da tela de corrida fica em cima de outro. Uso: node scripts/testes/testa-tela.js [pasta das imagens]
// PISTA=5 confere em outra pista; TELA=TV confere só uma tela; VER=1 mostra as medidas de cada elemento
// Mede a caixa de tudo o que hud() desenha, em vários modos e larguras de tela, e termina com erro se duas caixas se cruzam.
require('../monta').escreve(); // o jogo.js não fica no repositório: é montado aqui
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const RAIZ=path.join(__dirname,'../..'),SAI=process.argv[2];if(SAI)fs.mkdirSync(SAI,{recursive:true});
const TIPO={'.html':'text/html','.js':'text/javascript','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(RAIZ,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TIPO[path.extname(f)]||'application/octet-stream'});r.end(b)})});
// dentro do jogo: cada função do visor é um elemento; o que hud() escreve direto é um elemento por texto ou retângulo
const MEDE=`(()=>{const G=['visor','posHud','ttLapHud','curvaHud','ttHud','drawMini','drawGaps','drawVac','cup','aviso','pausaHud','pausaToque','e1DicaHud','ruaHud','driftHud'];
let g=null,U=0,UL=null,B=[],on=false;window.__mede=()=>{B=[];window.__k0=ctx.getTransform();on=true;try{hud();if(state==='result')resultScreen()}finally{on=false}const m={};for(const b of B){const o=m[b.g]||(m[b.g]={g:b.g,x0:1e9,y0:1e9,x1:-1e9,y1:-1e9});o.x0=Math.min(o.x0,b.x0);o.y0=Math.min(o.y0,b.y0);o.x1=Math.max(o.x1,b.x1);o.y1=Math.max(o.y1,b.y1)}return Object.values(m)};
for(const n of G){let f;try{f=eval(n)}catch(e){continue}const w=function(...a){const p=g;if(!g)g=n==='cup'?'cup#'+(++U):n;try{return f.apply(this,a)}finally{g=p}};eval(n+'=w')}
const põe=(x0,y0,x1,y1,rot)=>{if(!on||ctx.globalAlpha<.05)return;const t=ctx.getTransform(),q=window.__k0,P=[[x0,y0],[x1,y0],[x0,y1],[x1,y1]].map(p=>[(t.a*p[0]+t.c*p[1]+t.e-q.e)/q.a,(t.b*p[0]+t.d*p[1]+t.f-q.f)/q.d]),X=P.map(p=>p[0]),Y=P.map(p=>p[1]);
const y9=Math.min(...Y);if(!g){if(!UL||UL.r!==rot||Math.abs(UL.y-y9)>3)UL={r:rot,k:rot+'#'+(++U)};UL.y=y9}
B.push({g:g||UL.k,x0:Math.min(...X),y0:Math.min(...Y),x1:Math.max(...X),y1:Math.max(...Y)})};
const C=ctx,ft=C.fillText,fr=C.fillRect,rr=C.roundRect,sr=C.strokeRect,mt=C.moveTo,lt=C.lineTo,ac=C.arc;C.arc=function(x,y,r,...q){if(on&&g&&g!=='curvaHud')põe(x-r,y-r,x+r,y+r,'arco');return ac.call(C,x,y,r,...q)};
C.fillText=function(t,x,y,...r){if(on&&String(t).trim()){const m=C.measureText(t);põe(x-m.actualBoundingBoxLeft,y-m.actualBoundingBoxAscent,x+m.actualBoundingBoxRight,y+m.actualBoundingBoxDescent,'"'+t+'"')}return ft.call(C,t,x,y,...r)};
C.fillRect=function(x,y,w,h){if(on&&!(w>=WL))põe(x,y,x+w,y+h,'ret '+C.fillStyle);return fr.call(C,x,y,w,h)};
C.roundRect=function(x,y,w,h,r){if(on)põe(x,y,x+w,y+h,'caixa');return rr.call(C,x,y,w,h,r)};
C.moveTo=function(x,y){if(on&&g)põe(x,y,x,y,'l');return mt.call(C,x,y)};C.lineTo=function(x,y){if(on&&g)põe(x,y,x,y,'l');return lt.call(C,x,y)}})()`;
const TELAS=[['pc 8:7',0,1280,900,null],['pc cheia 16:9',0,1920,1080,800],['TV',1,1920,1080,null],['celular deitado',2,844,390,null],['celular em pé',2,390,844,null],['tablet deitado',2,1024,768,null],['tablet em pé',2,768,1024,null]];
// cada caso liga ao mesmo tempo tudo o que pode aparecer junto na vida real
const ENCHE=`PL.lap=2;PL.prog=LF*1.3;KARTS.forEach((k,i)=>{if(k!==PL)k.prog=PL.prog+(i-3)*9});state='race';raceT=83.2;PL.place=8;PL.sd=.21;SDF=1;SDQ=.04;VSA=VSM=1;VSF=time+4;PL.tt=1;PL.tb=1;lastName='AVENIDA SENADOR ALBERTO PASQUALINI';nameT=2;msg='CHUVA! PISTA MOLHADA';msgT=1;wrongT=0;
CVA=1;curvaHud.x=1;PL.drift=1;PL.dc=1.6;PL.v=24;vacA=1;vacL={o:KARTS.find(k=>k!==PL),ds:9,dd:.4,st:3,t:'ULTRAPASSE',side:1};recK=recK||'0-1';REC[recK]={race:201.44,lap:60};recNew=1;recFlash=4;DCA='v';DCT=3;TTNT=0;`; // rua mais comprida, mensagens e números largos de propósito
const CASOS=[
 ['corrida','',"CH=null;newRace();",ENCHE+"gapT=4;gapN=1;KARTS.forEach((k,i)=>k.cpT[1]=30+i*.4);"],
 ['corrida, chuva','',"CH=null;newRace();",ENCHE+"gapT=4;gapN=1;rainK=1;CIR.wx=CIR.wx||{};KARTS.forEach((k,i)=>k.cpT[1]=30+i*.4);"],
 ['campeonato','',"cc=1;CH={cc:1,sel,round:7,pts:KARTS.map(()=>8),grid:[0,1,2,3,4,5,6,7],q:[],last:null};NXT={grid:CH.grid,rain:null};newRace();",ENCHE+"gapT=4;gapN=1;KARTS.forEach((k,i)=>k.cpT[1]=30+i*.4);"],
 ['online','',"CH=null;newRace();",ENCHE+"NET={ping:120,myId:0};KARTS[(KARTS.indexOf(PL)+1)%8].pname='Maximiliano';"],
 ['qualificação','',"CH={cc:1,sel,round:0,pts:KARTS.map(()=>0),grid:null,q:null,last:null};NXT={q:1};newRace();",ENCHE+"PL.laps=[71.2];vacA=0;"],
 ['contra o relógio','',"CH=null;TT",ENCHE+"PL.laps=[71.2];vacA=0;TTN='Você entrou no desafio de um amigo';TTNT=3;if(TTS){TTS.dl=.62;TTS.best=71}"],
 ['contramão','',"CH=null;newRace();",ENCHE+"wrongT=2;msgT=0;time=.4;"],
 ['parado','',"CH=null;newRace();",ENCHE+"PL.stopT=40;PL.v=0;wrongT=2;time=.4;msg='SEGURE ↓ PARA DAR RÉ';"],
 ['pausa','',"CH=null;newRace();",ENCHE+"paused=true;gapT=4;gapN=1;KARTS.forEach((k,i)=>k.cpT[1]=30+i*.4);"],
 ['chegada','',"CH=null;newRace();",ENCHE+"PL.fin=201.4;PL.laps=[70,66,65.4];state='done';msg='CHEGADA!';CIR.party=0;"],
 ['resultado','',"CH=null;newRace();",ENCHE+"PL.fin=201.4;PL.laps=[70,66,65.4];KARTS.forEach((k,i)=>{k.fin=200+i;k.place=i+1});showResults();CIR.party=0;"],
 ['resultado contra o relógio','',"CH=null;TT",ENCHE+"PL.laps=[70,66,65.4];PL.fin=201.4;if(TTS){TTS.best=65.4;TTS.ref=64;TTS.sim=null;TTS.novo=1}state='result';vacA=0;"],
 ['contagem','',"CH={cc:1,sel,round:0,pts:KARTS.map(()=>0),grid:null,q:null,last:null};NXT={q:1};newRace();","state='count';lightState=2;msg='QUALIFICAÇÃO';msgT=2;lastName='AVENIDA BENJAMIN CONSTANT';VSA=1;VSF=time+1"],
];
(async()=>{await new Promise(r=>srv.listen(0,r));const url='http://localhost:'+srv.address().port+'/?perf=1',b=await chromium.launch(process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY,bypass:'localhost,127.0.0.1'}}:{});let ruins=0,feitos=0;
 const fila=TELAS.filter(t=>!process.env.TELA||t[0].includes(process.env.TELA)),um=async([nome,modo,w,h,larg])=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:modo===2,isMobile:modo===2,ignoreHTTPSErrors:true}),p=await c.newPage();p.on('pageerror',e=>console.log('  erro na página:',e.message));
  await p.addInitScript(()=>{const r=window.requestAnimationFrame;window.__raf=true;window.requestAnimationFrame=f=>window.__raf?r(f):0});
  await p.goto(url);await p.waitForFunction(()=>window.lbkEval&&(()=>{try{return lbkEval("state==='title'")}catch(e){return false}})(),null,{timeout:180000});
  await p.evaluate(()=>document.fonts.ready);
  await p.evaluate(([m,l,MEDE])=>{lbkEval(`MODE=CFG.mode=${m};document.body.dataset.mode=MODES[${m}];fitW();${l?`setW(${l});`:''}`);window.__raf=false;const a=document.createElement('style');a.textContent='*{animation:none!important}';document.head.append(a);
    lbkEval(MEDE)},[modo,larg,MEDE]);
  if(process.env.PISTA)await p.evaluate(n=>lbkEval('loadCircuit('+n+')'),process.env.PISTA-1);
  for(const [cn,,ini,muda] of CASOS){
   const R=await p.evaluate(([ini,muda,foto])=>{lbkEval("NET=null;CH=null;TTM=null;TTS=null;paused=false;PL&&(PL.dq=0);");
     if(ini.endsWith('TT'))lbkEval("ttAbre?0:0;TTM={tipo:'livre',alvo:{n:'MAXIMILIANO',t:70.1}};newRace();if(!TTS)ttIni();");else lbkEval(ini);
     lbkEval('CVL=null;for(const c of curvas()){const d={c:{...c,A:2,t:"c"},d:120,n:2};CVL=d;break}');lbkEval('SOBN=0;'+muda);lbkEval('window.__cp=window.__cp||curvaProx;curvaProx=()=>CVL&&({...CVL});');
     let e=null,r=[];try{if(foto)lbkEval('render(),window.R3D&&(R3D.treme=0),limpa(0),0')}catch(x){e='render '+x.message}
     r=window.__mede();const cv=document.getElementById('scr'),k=lbkEval('WL')/cv.getBoundingClientRect().width,o=cv.getBoundingClientRect(),ox=lbkEval('OX');
     for(const t of document.querySelectorAll('#pad button')){const q=t.getBoundingClientRect();if(q.width&&q.top<o.bottom-1&&getComputedStyle(document.getElementById('pad')).position==='absolute')r.push({g:'botão '+t.textContent.trim(),x0:(q.left-o.left)*k-ox,x1:(q.right-o.left)*k-ox,y0:(q.top-o.top)*k,y1:(q.bottom-o.top)*k,bt:1})}
     return{e,r,ox,wl:lbkEval('WL')}},[ini,muda,!!SAI]);feitos++;
   const L=cruza(R.r);
   for(const a of R.r)if(!a.bt&&(a.x0<-R.ox-1||a.x1>512+R.ox+1||a.y0<-1||a.y1>449))L.push(a.g+' sai da tela');
   if(process.env.VER)console.log(nome,cn,JSON.stringify(R.r.map(o=>[o.g,o.x0|0,o.y0|0,o.x1|0,o.y1|0])));
   if(R.e)L.push(R.e);if(L.length)ruins++;console.log((L.length?'✗ ':'✓ ')+nome+' ('+R.wl+') · '+cn+(L.length?'\n    '+L.join('\n    '):''));
   if(SAI)await p.locator('.tela').screenshot({path:path.join(SAI,(nome+' '+cn).replace(/[^\wÀ-ú]+/g,'-')+'.png')});}
  // corrida de verdade, no piloto automático: mede a cada meio segundo de jogo
  if(process.env.CORRE)for(const [cn,ini] of [['avulsa','newRace()'],['qualificação','CH={cc:1,sel,round:0,pts:KARTS.map(()=>0),grid:null,q:null,last:null};NXT={q:1};newRace()'],['contra o relógio',"TTM={tipo:'livre'};newRace();if(!TTS)ttIni()"]]){
   const A=await p.evaluate(ini=>{lbkEval('NET=null;CH=null;TTM=null;TTS=null;paused=false;PL.dq=0;curvaProx=window.__cp||curvaProx;PERF.auto=true;for(const k in REC)delete REC[k];');lbkEval(ini);const o=[];for(let i=0;i<60*260;i++){lbkEval('update(1/60)');if(!lbkEval("state==='race'||state==='count'||state==='done'"))break;if(i%30===0)o.push(window.__mede())}return o},ini),V={};
   for(const r of A)for(const t of cruza(r)){const k=t.replace(/ \(.*/,'').replace(/[\d]/g,'0');V[k]=V[k]||[0,t];V[k][0]++}
   const T=Object.values(V);feitos++;if(T.length)ruins++;console.log((T.length?'✗ ':'✓ ')+nome+' · correndo '+cn+': '+A.length+' medições'+T.map(v=>'\n    '+v[0]+'x '+v[1]).join(''))}
  await c.close()};
 await Promise.all([0,1,2,3].map(async()=>{while(fila.length)await um(fila.shift())}));
 await b.close();srv.close();console.log(feitos+' telas conferidas, '+ruins+' com sobreposição');process.exit(ruins?1:0)})();
function cruza(r){const M=1,L=[];for(let i=0;i<r.length;i++)for(let j=i+1;j<r.length;j++){const a=r[i],c=r[j];if(a.bt&&c.bt||c.bt&&/^ret rgba\(10, 8, 40/.test(a.g))continue;const ix=Math.min(a.x1,c.x1)-Math.max(a.x0,c.x0),iy=Math.min(a.y1,c.y1)-Math.max(a.y0,c.y0);if(ix>M&&iy>M&&!(cont(a,c)||cont(c,a)))L.push(`${nm(a)} × ${nm(c)} (${ix.toFixed(0)}×${iy.toFixed(0)})`)}
 return L}
function nm(a){return a.g.replace(/#\d+$/,'')}
// texto dentro do próprio retângulo não é sobreposição
function cont(a,b){return /^(ret|caixa)/.test(a.g)&&/^("|ret|cup|caixa)/.test(b.g)&&b.x0>=a.x0-1&&b.x1<=a.x1+1&&b.y0>=a.y0-1&&b.y1<=a.y1+1}
