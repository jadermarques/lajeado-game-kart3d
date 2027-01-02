// confere as telas de campeonato, online, ranking, recordes e escolha do piloto (../telas.js) em vários tamanhos.
// Uso: node scripts/testes/testa-telas.js [pasta das imagens]   TELA=TV confere só um tamanho; CASO=sala só uma tela
// Falha se algo sai da tela, se um texto é cortado, se dois blocos se cruzam ou se uma tecla não faz o que devia.
require('../monta').escreve(); // o jogo.js não fica no repositório: é montado aqui
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const RAIZ=path.join(__dirname,'../..'),SAI=process.argv[2];if(SAI)fs.mkdirSync(SAI,{recursive:true});
const TIPO={'.html':'text/html','.js':'text/javascript','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(RAIZ,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TIPO[path.extname(f)]||'application/octet-stream'});r.end(b)})});
const TELAS=[['pc 8:7',0,1280,900,null],['TV',1,1920,1080,null],['celular deitado',2,844,390,null],['celular em pé',2,390,844,null],['tablet em pé',2,768,1024,null]];
const CAMP="TTM=null;NET=null;CH={sel:2,cc:1,round:4,pts:[31,24,29,12,18,8,6,3],pl:[[1,1,2,3],[2,3,1,4],[3,2,3,1],[4,4,5,5],[5,5,4,2],[6,6,6,6],[7,7,7,7],[8,8,8,8]],last:{ci:3,r:[[2,1,10],[4,2,7],[0,3,5],[1,4,3],[3,5,2],[5,6,1],[6,7,0],[7,8,0]]},hl:[],wx:{},grid:[2,4,0,1,3,5,6,7]};menuI=0;state='camp';";
const SALA="CH=null;TTM=null;CHSEL=false;netNoteT=0;NETIN=null;netName='MAXIMILIANO1';NET={host:true,open:true,code:'0003',conns:[],players:[{id:0,name:'MAXIMILIANO1',av:{t:2,p:1,k:0,c:0,o:0},sel:2,ld:1},{id:1,name:'<b>AMIGO</b>',av:{t:1,p:4,k:2,c:0,o:0},sel:5,ld:1}],myId:0,ping:48,peer:{destroy(){}}};state='net';NP='wait';";
const RK3="NET=null;RK=Array.from({length:11},(_,i)=>({u:'jogador_n'+i,av:{t:i%4,p:i%6,k:i%5,c:i%6,o:i%2},me:i===9,n:40-i,v:12-i,pd:20-i,b:{'0-0':201.4+i,'0-1':181.22+i,'0-2':i%3?170.1+i:0}}));RKC=1;state='rank';";
const CASOS=[
 ['campeonato salvo',"localStorage.setItem(campKey(),JSON.stringify({sel:2,cc:1,round:4,pts:[31,24,29,12,18,8,6,3],pl:[[],[],[],[],[],[],[],[]],last:null,q:null,hl:[],wx:{}}));CH=null;NET=null;state='cmenu';menuI=0"],
 ['velocidade',"ccNext='camp';state='ccsel';cc=1"],
 ['campeonato etapa',CAMP+"CHP='intro'"],
 ['campeonato primeira etapa',CAMP+"CHP='intro';CH.round=0;CH.grid=null;CH.pts=[0,0,0,0,0,0,0,0]"],
 ['campeonato grid',CAMP+"CHP='qres';CH.round=0;CH.q=[2,4,0,1,3,5,6,7].map((ci,i)=>({ci,t:i<7?63.21+i*.4:null,me:ci===2}))"],
 ['campeonato classificação',CAMP+"CHP='table'"],
 ['campeonato fim',CAMP+"CHP='end';CH.pts[2]=99"],
 ['campeonato online etapa',CAMP+"NET={host:true,camp:1,players:[{id:0,name:'MAXIMILIANO1',ld:1}],conns:[],peer:{destroy(){}},code:'0003'};CH.on=1;CH.hum=[{pid:0,ci:2,name:'MAXIMILIANO1'},{pid:-9,ci:4,name:'AMIGO_COMPRI'}];CHP='intro'"],['campeonato online sem amigo',CAMP+"NET={host:true,camp:1,players:[{id:0,name:'MAXIMILIANO1',ld:1}],conns:[],peer:{destroy(){}},code:'0003'};CH.on=1;CH.hum=[{pid:0,ci:2,name:'MAXIMILIANO1'},{pid:-9,ci:4,name:'AMIGO_COMPRI'}];CHP='intro';CH.round=0;CH.grid=null"],['campeonato online esperando',CAMP+"NET={host:true,camp:1,players:[{id:0,name:'MAXIMILIANO1',ld:1}],conns:[],peer:{destroy(){}},code:'0003'};CH.on=1;CH.hum=[{pid:0,ci:2,name:'MAXIMILIANO1'},{pid:-9,ci:4,name:'AMIGO_COMPRI'}];CHP='qwait';CH.meuT=66.2"],['campeonato online convidado',CAMP+"NET={host:true,camp:1,players:[{id:0,name:'MAXIMILIANO1',ld:1}],conns:[],peer:{destroy(){}},code:'0003'};CH.on=1;CH.hum=[{pid:0,ci:2,name:'MAXIMILIANO1'},{pid:-9,ci:4,name:'AMIGO_COMPRI'}];NET.host=false;CHP='table'"],
 ['ranking geral',RK3+'RKP=0'],['ranking pista',RK3+'RKP=1'],['ranking vazio',"RK=[];RKP=0;state='rank'"],
 ['recordes',"NET=null;for(let i=0;i<4;i++)for(let j=0;j<3;j++)REC[i+'-'+j]={race:200.4+i-j*9,lap:64.21-j*3,n:12,runs:[{d:'30/12',pil:'X',p:2,t:203.1}]};state='recs';RCI=1"],['recordes fim da lista',"state='recs';RCI=CIRCS.length-1"],
 ['recordes com a cidade',"window.LBKREC={cidade:()=>({n:'MAXIMILIANO1',t:171.3,nl:'OUTRO',l:55.1})};state='recs';RCI=1"],
 ['online vazio',"NET=null;CH=null;netName='MAXIMILIANO1';netRooms=[];netScanT=1e12;netScanEnd=0;netMoved=false;NP='menu';state='net'"],
 ['online salas',"NET=null;CH=null;netScanT=1e12;netRooms=[1,2,3,4,5,6,7,8].map(i=>({code:'000'+i,name:'<i>AMIGO'+i,ci:i,cc:1,n:i%3?1:2,max:2,tipo:i%2,st:i%4?'wait':'race',t:1e12}));netMoved=false;NP='menu';state='net'"],
 ['online aviso',"netNote='SALA 3 JÁ ESTÁ NA CORRIDA';netNoteT=1e9"],
 ['online criar',"netNoteT=0;"+"NET=null;netCr={ci:14,cc:1,open:true,row:1,tipo:0,cont:false};NP='create';state='net'"],
 ['online criar campeonato',"NET=null;localStorage.setItem(ncChave(),JSON.stringify({cc:2,round:3,pts:[9,9,9,9,9,9,9,9],pl:[[],[],[],[],[],[],[],[]],last:{ci:2,r:[0,1,2,3,4,5,6,7].map(i=>[i,i+1,0])},q:null,hum:[{pid:0,ci:2,name:'EU'},{pid:1,ci:4,name:'AMIGO_COMPRI'}]}));netCr={ci:14,cc:1,open:true,row:1,tipo:1,cont:true};NP='create';state='net'"],['sala campeonato',SALA+"NET.camp=1;netCr.cont=true"],['kart campeonato',SALA+"NET.camp=1;state='select'"],
 ['online código',"NET=null;NETIN='code';netBuf='47';NCP=2;NP='code';state='net'"],
 ['sala dono',SALA],['sala convidado',SALA+"NET.host=false;NET.myId=1;NET.code='4821'"],['sala esperando',SALA+"NET.players.length=1;netNote='LINK COPIADO';netNoteT=1e9"],
 ['entrando na sala',SALA+"NP='joining'"],
 ['kart online dono',SALA+"state='select'"],['kart online convidado',SALA+"NET.host=false;NET.myId=1;state='select'"],
 ['piloto',"NET=null;TTM=null;CHSEL=false;CH=null;state='select'"],
 ['montando a pista',"NET=null;TFIN=null;pick=6;state='loading'"],
];
// no navegador: o que saiu do lugar
const VE=()=>{const T=document.getElementById('tls'),L=[],o=T.getBoundingClientRect(),nm=e=>(e.className||e.tagName)+' "'+e.textContent.trim().slice(0,30)+'"',d=e=>e.getBoundingClientRect();if(getComputedStyle(T).display==='none')return['tela não apareceu'];if(getComputedStyle(document.getElementById('mnu')).display!=='none')return['menu por cima da tela'];
 for(const e of T.querySelectorAll('*')){if(e.closest('.conf')||e.closest('.bar'))continue;const r=d(e);if(!r.width)continue;if(r.left<o.left-1||r.right>o.right+1||r.top<o.top-1||r.bottom>o.bottom+1)L.push('sai da tela: '+nm(e));
  const cs=getComputedStyle(e);if((cs.textOverflow==='ellipsis'||e.matches('.bt,.dica,.li,.cx,.tb,.col,.ln'))&&(e.scrollWidth>e.clientWidth+2||e.scrollHeight>e.clientHeight+3))L.push('não cabe: '+nm(e)+' '+e.scrollWidth+'/'+e.clientWidth+' '+e.scrollHeight+'/'+e.clientHeight)}
 const B=[...T.querySelectorAll('h2,.volta,.meio,.aviso,.cent>*,.bts,.dica,.pil8,.cols')];for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const a=d(B[i]),b=d(B[j]);if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)L.push(nm(B[i])+' × '+nm(B[j]))}
 const I=[...T.querySelectorAll('.tb>*,.bts>*')];for(let i=1;i<I.length;i++)if(I[i].parentNode===I[i-1].parentNode){const a=d(I[i-1]),b=d(I[i]);if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&a.bottom-b.top>1&&b.bottom-a.top>1)L.push('linhas juntas: '+nm(I[i-1])+' × '+nm(I[i]))}
 return[...new Set(L)]};
// teclas de verdade, uma por vez, e o que tem de acontecer
const PASSOS=[
 ["CH=null;NET=null;state='title'",[]],
 ["localStorage.setItem(campKey(),'null');CH=null;ccNext='camp';state='ccsel';cc=1",[['ArrowRight','cc===2'],['ArrowUp','cc===1'],['Escape',"state==='title'"]]],
 [CAMP+"CHP='intro'",[['ArrowRight','menuI===1'],['ArrowUp','menuI===0'],['ArrowDown','menuI===1'],['Enter',"state==='title'"]]],
 [RK3+'RKP=0',[['ArrowRight','RKP===1'],['ArrowDown','RKC===2'],['Escape',"state==='title'"]]],
 ["CH=null;state='recs';RCI=0",[['ArrowUp','RCI===CIRCS.length-1'],['ArrowDown','RCI===0'],['Escape',"state==='title'"]]],
 ["NET=null;netScanT=1e12;netRooms=[];netMoved=false;NP='menu';state='net'",[['ArrowDown',"netK==='code'"],['Enter',"NP==='code'"],['ArrowUp',"netBuf==='0'"],['ArrowRight','NCP===1'],['ArrowDown',"netBuf==='09'"],['7',"netBuf==='097'"],['Backspace',"netBuf==='09'"],['Escape',"NP==='menu'"],['ArrowUp',"netK==='new'"],['Enter',"NP==='create'&&netCr.row===4"],['ArrowUp','netCr.row===3'],['ArrowRight','netCr.open===false'],['ArrowUp','netCr.row===2'],['ArrowLeft','netCr.cc===(cc+2)%3'],['Escape',"NP==='menu'"],['Escape',"state==='title'"]]],
 ["TTM=null;NET=null;CH=null;CHSEL=false;sel=0;state='select'",[['ArrowRight','sel===1'],['ArrowDown','sel===5'],['Escape',"state==='title'&&LBKM.pagina==='prep'"]]],
 [SALA+"cc=1;sel=2;state='select'",[['ArrowRight','sel===3&&NET.players[0].sel===3'],['ArrowUp','cc===2'],['Escape',"state==='net'&&NP==='menu'&&!NET"]]],
];
(async()=>{await new Promise(r=>srv.listen(0,r));const url='http://localhost:'+srv.address().port+'/?perf=1',b=await chromium.launch(process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY,bypass:'localhost,127.0.0.1'}}:{});let ruins=0,n=0;
 for(const [nome,modo,w,h] of TELAS){if(process.env.TELA&&!nome.includes(process.env.TELA))continue;
  const c=await b.newContext({viewport:{width:w,height:h},hasTouch:modo===2,isMobile:modo===2,ignoreHTTPSErrors:true}),p=await c.newPage();p.on('pageerror',e=>{ruins++;console.log('  erro na página:',e.message)});
  await p.goto(url);await p.waitForFunction(()=>window.lbkEval&&(()=>{try{return lbkEval("state==='title'")}catch(e){return false}})(),null,{timeout:180000});
  await p.evaluate(m=>{lbkEval(`MODE=CFG.mode=${m};document.body.dataset.mode=MODES[${m}];fitW()`);
   // sem o laço do jogo: o teste dá um passo por vez
   window.requestAnimationFrame=()=>0;lbkEval("LBKP.salva&&0");document.head.append(Object.assign(document.createElement('style'),{textContent:'*{animation-play-state:paused!important}'}))},modo);
  await p.evaluate(()=>document.fonts.ready);
  for(const [cn,ini] of CASOS){if(process.env.CASO&&!cn.includes(process.env.CASO))continue;n++;
   await p.evaluate(i=>{lbkEval(i+';0');LBKM.ve(lbkEval('state'));LBKT.ve(lbkEval('TAPI'))},ini);await p.waitForTimeout(SAI?250:60);
   const L=await p.evaluate(VE);if(L.length)ruins++;console.log((L.length?'✗ ':'✓ ')+nome+' · '+cn+L.map(t=>'\n    '+t).join(''));
   if(SAI)await p.locator('.tela').screenshot({path:path.join(SAI,(nome+' '+cn).replace(/[^\wÀ-ú]+/g,'-')+'.png')})}
  if(!process.env.CASO&&modo!==2)for(const [ini,T] of PASSOS){await p.evaluate(i=>{lbkEval('for(const k in pressed)pressed[k]=0;'+i+';0')},ini);await p.evaluate(()=>lbkEval('step(1/60);0'));
   for(const [k,q] of T){n++;await p.keyboard.press(k);const ok=await p.evaluate(q=>{lbkEval('step(1/60);0');return!!lbkEval(q)},q);if(!ok){ruins++;console.log('✗ '+nome+' · tecla '+k+' em '+ini.slice(-40)+': '+q)}}}
  await c.close()}
 await b.close();srv.close();console.log(n+' conferências, '+ruins+' com problema');process.exit(ruins?1:0)})();
