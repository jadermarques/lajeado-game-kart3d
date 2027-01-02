// Campeonato online de ponta a ponta com dois navegadores. Uso: node scripts/testes/testa-camponline.js [pasta das imagens]
// Precisa do servidor de salas local:  npm i peer  em alguma pasta e  PEER=/pasta/node_modules/peer
// ETAPAS=15 corre todas (padrão 3 e pula para a última). As corridas são encurtadas: o teste leva os dois karts até perto da chegada.
require('../monta').escreve(); // o jogo.js não fica no repositório: é montado aqui
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright'),{PeerServer}=require(process.env.PEER||'peer');
const RAIZ=path.join(__dirname,'../..'),SAI=process.argv[2];if(SAI)fs.mkdirSync(SAI,{recursive:true});
const TIPO={'.html':'text/html','.js':'text/javascript','.json':'application/json'},dorme=t=>new Promise(r=>setTimeout(r,t));
const PORTA=+process.env.PORTA||9000;let falhas=0;const confere=(c,t)=>{console.log((c?'ok     ':'FALHOU ')+t);if(!c)falhas++};
(async()=>{const srv=http.createServer((q,r)=>{const f=path.join(RAIZ,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TIPO[path.extname(f)]||'application/octet-stream'});r.end(b)})});
 await new Promise(r=>srv.listen(0,r));const ps=PeerServer({port:PORTA,host:'127.0.0.1',path:'/'});
 const b=await chromium.launch({args:['--disable-features=WebRtcHideLocalIpsWithMdns']}),url='http://127.0.0.1:'+srv.address().port+'/?perf=1&ps=127.0.0.1:'+PORTA;
 const abre=async(u,kart)=>{const c=await b.newContext({viewport:{width:900,height:600}});await c.addInitScript(([u,kart])=>{if(!localStorage.getItem('__t')){localStorage.setItem('__t',1);localStorage.setItem('lbk3-perfis',JSON.stringify({atual:u,lista:{[u]:{u,nome:u,kart,av:{t:1,p:1,k:1,c:1,o:0}}}}));localStorage.setItem('lbk3-camp-'+u,'"intacto"')}},[u,kart]);
   const p=await c.newPage();p.erros=[];p.on('pageerror',e=>{p.erros.push(e.message);console.log(u,'erro:',e.message)});await p.goto(url);return pronta(p)};
 const ev=(p,c)=>p.evaluate(c=>window.lbkEval(c),c);
 const ate=async(p,c,t,ms=90000)=>{const f=Date.now()+ms;for(;;){let v;try{v=await ev(p,c)}catch(e){v=e.message.slice(0,120)}if(v===true)return true;if(Date.now()>f){console.log('   parado em',await ev(p,"JSON.stringify({state,NP,CHP,netNote,note:msg,r:CH&&CH.round})"));confere(false,t);throw Error('parou: '+t)}await dorme(150)}};
 const pronta=async p=>{await p.waitForFunction(()=>window.lbkEval);await ate(p,"state==='title'",'abriu o jogo');return p};
 const tecla=(p,k)=>ev(p,"pressed."+k+"=1;0"),foto=async(p,n)=>{if(SAI){await dorme(400);await p.screenshot({path:path.join(SAI,n+'.png')})}};
 const A=await abre('jader',2),B=await abre('ana',2);let H=A,G=B;
 const cria=async(cont,priv)=>{await ev(H,"netOpen();NP==='menu'");await ev(H,"netK='new';netAct({k:'new'});netCr.tipo=1;netCr.cont="+cont+";netCr.open="+!priv);await dorme(300);await foto(H,cont?'criar-continuar':'criar');await tecla(H,'Enter');await ate(H,"NP==='wait'&&!!NET",'sala criada')};
 const entra=async p=>{await ev(p,"netOpen();0");await ate(p,"netRooms.length===1&&netRooms[0].tipo===1&&netRooms[0].st==='wait'",'sala aparece como campeonato');await foto(p,'lista');await ev(p,"netAct({r:netRooms[0]});0")};
 const duas=async(c,t,ms)=>{await ate(H,c,t+' (anfitrião)',ms);await ate(G,c,t+' (convidado)',ms);confere(true,t)};
 const quali=(p,t)=>ev(p,`PL.laps=${t==null?'[]':'['+t+']'};${t==null?'PL.dq=1':'PL.fin='+t};finishRace();0`);
 const ESTADO="JSON.stringify([CH.round,CH.pts,CH.pl,CH.last,CH.grid])",iguais=async t=>{const a=await ev(H,ESTADO),g=await ev(G,ESTADO);confere(a===g,t+': pontos e grid iguais nos dois');return JSON.parse(a)};
 // leva os karts de verdade até perto da linha e deixa o jogo terminar a corrida sozinho; o anfitrião vai com vantagem ou não
 const corre=async(vantH,dqG)=>{await duas("state==='race'",'largaram');const ks=await ev(H,"KARTS.map(k=>[k.ci,k.pid])+''"),kg=await ev(G,"KARTS.map(k=>[k.ci,k.pid])+''");confere(ks===kg,'mesmo grid na pista');
   await foto(H,'corrida');const poe=(p,m)=>ev(p,`(()=>{const f=(k,m)=>{const s=S0-m,q=ptAt(((s%L)+L)%L,0);k.x=q[0];k.y=q[1];k.idx=-1;const r=proj(k.x,k.y,-1);k.idx=r.i;k.s=r.s;k.prog=LAPS*LF-m;k.lap=LAPS;k.lapStart=0;k.v=12;k.a=k.m=Math.atan2(TNY[r.i],TNX[r.i]);k.laps=[]};f(PL,${m});if(NET.host)KARTS.filter(k=>k.ai).forEach((k,i)=>f(k,60+i*25));PERF.auto=true;return 0})()`);
   await poe(H,vantH?22:40);if(dqG)await ev(G,"dsq(PL,1);0");else await poe(G,vantH?40:22);await duas("state==='result'",'resultado',120000);await ate(H,"netCorre()===''",'todos chegaram');await foto(G,'resultado');await tecla(H,'Enter');await duas("state==='camp'&&CHP==='table'",'classificação');for(const p of[H,G])await ev(p,"PERF.auto=false;0")};
 try{
  await cria(false);await entra(G);await ate(H,"NET.players.length===2&&!netFalta()",'amigo na sala');await foto(H,'sala');await tecla(H,'Enter');await duas("state==='select'",'escolha do kart');await foto(H,'escolha');
  await tecla(H,'Enter');await duas("state==='camp'&&CHP==='intro'",'abertura da etapa 1');confere(await ev(H,'sel')!==await ev(G,'sel'),'karts diferentes mesmo escolhendo o mesmo');await foto(H,'etapa1-anfitriao');await foto(G,'etapa1-convidado');
  await tecla(G,'Enter');await dorme(300);confere(await ev(H,"state")==='camp','o convidado não larga pelo anfitrião');
  await tecla(H,'Enter');await duas("state==='race'&&!!QL",'qualificação nos dois');confere(await ev(H,'KARTS.length')===1&&await ev(G,'KARTS.length')===1,'cada um sozinho na pista');
  await quali(H,95);await ate(H,"CHP==='qwait'",'espera o amigo');await foto(H,'espera');await quali(G,40);await duas("state==='camp'&&CHP==='qres'",'grid pronto');await iguais('qualificação');confere(await ev(G,'CH.q[0].me&&CH.q[0].t===40'),'convidado na pole');await foto(G,'grid');
  await tecla(H,'Enter');await corre(true);let e=await iguais('etapa 1');const sH=await ev(H,'sel'),sG=await ev(G,'sel');confere(e[0]===1&&e[3].r.length===8,'etapa somada uma vez');console.log('   chegada',JSON.stringify(e[3].r),'anfitrião',sH,'convidado',sG);await foto(G,'tabela-convidado');await foto(H,'tabela');
  await tecla(H,'Enter');await duas("state==='camp'&&CHP==='intro'&&LOADED===1",'etapa 2 montada');await ate(H,"!netFalta()",'amigo pronto');confere(JSON.stringify((await iguais('etapa 2'))[4])===JSON.stringify(e[3].r.map(r=>r[0])),'grid = chegada anterior');
  await tecla(H,'Enter');await corre(false,true);e=await iguais('etapa 2');confere(e[1][sG]===0||e[3].r.find(r=>r[0]===sG)[2]===0,'desclassificado não pontua');
  // amigo cai entre etapas e volta pela lista
  await tecla(H,'Enter');await duas("state==='camp'&&CHP==='intro'&&LOADED===2",'etapa 3 montada');await ev(G,"ncDeixa();0");await ate(H,"ncFora().length===1",'anfitrião vê a saída');await foto(H,'saiu');confere(!await ev(G,'!!CH'),'convidado largou o campeonato');
  await entra(G);await duas("state==='camp'&&CHP==='intro'&&ncFora().length===0",'amigo voltou');confere(await ev(G,'sel')===sG,'com o mesmo kart');await iguais('volta');
  // Esc pede confirmação na corrida; anfitrião fecha tudo e continua depois
  await ate(H,"!netFalta()",'pista pronta');await tecla(H,'Enter');await duas("state==='race'",'largada 3');await tecla(G,'Escape');await dorme(400);confere(await ev(G,"state==='race'&&!!NET"),'um Esc só não sai');
  const pts=JSON.stringify(await ev(H,'CH.pts'));await H.reload();await pronta(H);await ate(G,"!NET",'convidado percebe a queda',45000);await ev(G,"resetGame();0");
  confere(await ev(H,'!!ncSalvo()&&ncSalvo().round===2'),'campeonato salvo na etapa 3');confere(JSON.stringify(await ev(H,"localStorage.getItem('lbk3-camp-jader')"))==='"\\"intacto\\""','campeonato normal intacto');
  await cria(true);await entra(G);await ate(H,"NET.players.length===2&&!netFalta()",'amigo na sala');await tecla(H,'Enter');await duas("state==='camp'&&CHP==='intro'&&LOADED===2",'continuou na etapa 3');confere(JSON.stringify(await ev(H,'CH.pts'))===pts,'com os mesmos pontos');confere(await ev(G,'sel')===sG,'amigo no kart dele');
  const N=await ev(H,'CIRCS.length'),todas=+process.env.ETAPAS>=N;if(!todas){await ev(H,"CH.round=CIRCS.length-1;while(CH.pl[0].length<CH.round)CH.pl.forEach(p=>p.push(4));ncVai();0")}
  for(let r=todas?2:N-1;r<N;r++){await duas(`state==='camp'&&CHP==='intro'&&LOADED===${r}`,'etapa '+(r+1),180000);await ate(H,"!netFalta()",'amigo pronto');await tecla(H,'Enter');await corre(r%2===0);await iguais('etapa '+(r+1));if(r<N-1)await tecla(H,'Enter')}
  const f=await iguais('final');const p1=f[3].r[0];confere(p1[2]===20,'última etapa vale o dobro');await foto(H,'tabela-final');await tecla(H,'Enter');await duas("state==='podio'",'pódio nos dois',180000);await dorme(6000);await foto(H,'podio');
  await H.evaluate(()=>0);await ev(H,"POD.t=30;0");await dorme(300);await tecla(H,'Enter');await ate(H,"state==='camp'&&CHP==='end'",'classificação final');await foto(H,'fim');await tecla(H,'Enter');await ate(H,"state==='title'&&!NET&&!CH",'anfitrião no início');
  await dorme(3000);confere(await ev(G,"state==='podio'"),'convidado continua vendo o pódio');await ev(G,"POD.t=30;0");await dorme(300);await tecla(G,'Enter');await ate(G,"state==='camp'&&CHP==='end'",'final do convidado');await tecla(G,'Enter');await ate(G,"state==='title'&&!CH",'convidado no início');confere(!await ev(H,'!!ncSalvo()'),'nada salvo depois do fim');
  confere(await ev(G,"localStorage.getItem('lbk3-camp-ana')")==='"intacto"','campeonato normal do convidado intacto');
 }catch(e){console.log(e.message);falhas++;if(SAI){await H.screenshot({path:path.join(SAI,'erro-h.png')});await G.screenshot({path:path.join(SAI,'erro-g.png')})}}
 confere(!A.erros.length&&!B.erros.length,'sem erro no console');console.log(falhas?falhas+' FALHA(S)':'TUDO CERTO');await b.close();process.exit(falhas?1:0)})();
