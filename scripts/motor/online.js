// Só no Kart 3D (revisão de 28 dez 2026): consertos da sala online.
// ---------------------------------------------------------------- corrida online (WebRTC entre os navegadores, com PeerJS só para achar a sala)
// Topologia em estrela: quem cria a sala (anfitrião) recebe o kart de cada amigo e repassa para os outros.
// O código já aceita até 8 pessoas; por enquanto a sala fica limitada a NETMAX.
const NETMAX=2;
let NET=null,NP='menu',NETIN=null,netBuf='',netMenuI=0,netNote='',netNoteT=0,netSeq=0,netLastSend=0;
let netName='',netAutoJ='';try{netName=(pf()?pf().u.toUpperCase():'')}catch(e){}
// salas abertas: códigos fixos 0001 a NETOPEN, que o jogo sonda para montar a lista (o servidor do PeerJS não lista as salas).
// Sala privada: código sorteado de 1000 a 9999, fora da lista.
const NETOPEN=8,netPH='PILOTO '+(10+Math.random()*90|0);
let netRooms=[],netProbe=null,netScanT=0,netScanEnd=0,netMoved=false,netK='new',netCr={ci:0,open:true,row:0,tipo:0,cont:false},netHits=[];
function netRoomName(code){return +code<=NETOPEN?'SALA '+(+code):'SALA '+code}
function netShort(ci){return ((CIRCS[ci]||{}).n||'?').replace(/^CIRCUITO (DO |DA )?/,'')}
addEventListener('keydown',e=>{if(state!=='net'||!NETIN)return;if(e.key==='Backspace'){netBuf=netBuf.slice(0,-1);e.preventDefault();return}
  if(e.key.length!==1)return;const max=NETIN==='code'?4:12;if(netBuf.length>=max)return;
  const c=NETIN==='code'?e.key.replace(/[^0-9]/g,''):e.key.toUpperCase().replace(/[^A-Z0-9ÁÉÍÓÚÂÊÔÃÕÇÜ ]/g,'');netBuf+=c});
function netOpts(){const q=new URLSearchParams(location.search),ps=q.get('ps');
  const o={debug:0,config:{iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'}]}};
  if(ps){const [h,p]=ps.split(':');Object.assign(o,{host:h,port:+p||9000,path:'/',secure:false})}return o}
function netNoteSet(t){netNote=t;netNoteT=4}
function netOpen(){CH=null;CHSEL=false;audioInit&&audioInit();state='net';netMenuI=0;netMoved=false;netScanT=0;NETIN=null;NP='menu';if(!pf())pfAbre({titulo:'ONLINE · SEU PILOTO E SEU KART',botao:'ENTRAR NO ONLINE'},()=>{},()=>{state='title'});else{netName=pf().u.toUpperCase();sel=pf().kart}}
function netLeave(){netScanT=0;if(!NET)return;ncLimpa();const N=NET;NET=null;try{for(const c of N.conns)c.close()}catch(e){}try{N.conn&&N.conn.close()}catch(e){}try{N.peer.destroy()}catch(e){}
  for(const k of KARTS)if(k.net){k.net=false;k.ai=true;k.rub=1}}
function netErr(t){netLeave();state='net';NP='menu';NETIN=null;netNoteSet(t)}
function netLink(){return(/^https?:$/.test(location.protocol)?location.origin+location.pathname:SITE)+'?sala='+(NET?NET.code:'')}
function netSendAll(m,except){if(!NET)return;if(NET.host){for(const c of NET.conns)if(c!==except&&c.open)try{c.send(m)}catch(e){}}else if(NET.conn&&NET.conn.open)try{NET.conn.send(m)}catch(e){}}
function netPlayers(){return NET?NET.players:[]}
function netBroadcastPlayers(){netSendAll({t:'players',p:NET.players.map(p=>({id:p.id,name:p.name,av:p.av,sel:p.sel,ld:p.ld}))})}
function netInfo(){return {t:'info',name:netName,ci:LOADED,cc,n:NET.players.length,max:NETMAX,tp:NET.camp?1:0,st:state==='net'||ncEntra()?'wait':state==='select'?'select':'race',v:VERSION}}
// ---- lista de salas abertas: um Peer só para sondar os códigos 0001..NETOPEN
function netScan(){const now=performance.now();netScanT=now+10000;netScanEnd=now+8000;if(typeof Peer==='undefined')return;
  if(!netProbe){let p;try{p=new Peer(netOpts())}catch(e){return}netProbe=p;
    p.on('open',()=>{if(netProbe===p)netProbeAll()});
    p.on('error',e=>{if(netProbe!==p)return;if(e.type==='peer-unavailable'){const m=/lbkart-(\d{4})/.exec(e.message||'');if(m)netRooms=netRooms.filter(r=>r.code!==m[1])}else netProbeStop()});
    p.on('disconnected',()=>{if(netProbe===p)try{p.reconnect()}catch(e){}});return}
  if(netProbe.open)netProbeAll()}
function netProbeAll(){const P=netProbe;for(let s=1;s<=NETOPEN;s++){const code=String(s).padStart(4,'0');let c;try{c=P.connect('lbkart-'+code,{reliable:true,serialization:'json',metadata:{probe:1}})}catch(e){continue}if(!c)continue;
  c.on('data',d=>{if(d&&d.t==='info'&&netProbe===P){const r={code,name:String(d.name||'?').slice(0,12),ci:d.ci|0,cc:d.cc|0,n:d.n|0,max:d.max|0||NETMAX,st:String(d.st||''),tipo:d.tp?1:0,t:performance.now()};
      netRooms=netRooms.filter(q=>q.code!==code);netRooms.push(r);netRooms.sort((a,b)=>a.code<b.code?-1:1)}try{c.close()}catch(e){}});
  c.on('error',()=>{});setTimeout(()=>{try{c.close()}catch(e){}},9000)}}
function netProbeStop(){if(netProbe){const p=netProbe;netProbe=null;try{p.destroy()}catch(e){}}}
function netItems(){return [...netRooms.map(r=>({k:'r'+r.code,r})),{k:'new',n:'CRIAR SALA'},{k:'code',n:'ENTRAR COM CÓDIGO'},{k:'name',n:'MEU PILOTO E KART'},{k:'back',n:'VOLTAR'}]}
function netAct(it){sfx('item');if(it.r){const r=it.r;if(r.st!=='wait'){netNoteSet(netRoomName(r.code)+' JÁ ESTÁ NA CORRIDA');return}if(r.n>=r.max){netNoteSet(netRoomName(r.code)+' ESTÁ CHEIA');return}netProbeStop();netJoin(r.code);return}
  if(it.k==='new'){netCr={ci:LOADED>=0?LOADED:pick,cc,open:true,row:0,tipo:0,cont:!!ncSalvo()};netCr.row=netLinhas().findIndex(x=>x.botao);NP='create'}else if(it.k==='code'){NP='code';NETIN='code';netBuf='';NCP=0}else if(it.k==='name'){pfAbre({titulo:'SEU PILOTO E SEU KART',botao:'SALVAR'},()=>{},()=>{if(!pf())state='title'})}else{netProbeStop();state='title'}}
function netTroca(r,d){const c=netCr,sv=c.tipo&&ncSalvo();sfx('item');if(r===0)c.tipo^=1;else if(r===1){if(!c.tipo)c.ci=(c.ci+(d<0?CIRCS.length-1:1))%CIRCS.length;else c.cont=!c.cont&&!!sv}else if(r===2){if(!(sv&&c.cont))c.cc=(c.cc+(d<0?2:1))%3}else c.open=!c.open}
function netCreate(){const sv=netCr.tipo&&netCr.cont?ncSalvo():null,ci=netCr.tipo?sv?sv.round:0:netCr.ci;pick=ci;if(sv)cc=sv.cc;else if(netCr.cc!=null)cc=netCr.cc;sfx('item');if(ci!==LOADED){NP='building';setTimeout(async()=>{await loadCircuit(ci);snap();netHost(netCr.open)},40)}else netHost(netCr.open)}
// ---- anfitrião
function netHost(open,slot,tried){if(typeof Peer==='undefined'){NP='menu';netNoteSet('SEM INTERNET PARA O MODO ONLINE');return}
  tried=tried|0;if(open&&!slot){slot=1;while(slot<NETOPEN&&netRooms.some(r=>+r.code===slot))slot++}
  const code=open?String(slot).padStart(4,'0'):String(1000+Math.random()*9000|0);let peer;try{peer=new Peer('lbkart-'+code,netOpts())}catch(e){NP='menu';netNoteSet('ERRO AO CRIAR A SALA');return}
  NET={host:true,camp:!!netCr.tipo,open:!!open,peer,conns:[],code,myId:0,players:[{id:0,name:netName,av:(avMeu()||{}).av,sel,ld:1}],ping:0};NP='opening';
  peer.on('open',()=>{if(NET&&NET.peer===peer)NP='wait'});
  peer.on('error',e=>{if(!NET||NET.peer!==peer)return;if(e.type==='unavailable-id'){try{peer.destroy()}catch(x){}NET=null;if(open&&tried+1>=NETOPEN){netErr('TODAS AS SALAS ABERTAS ESTÃO OCUPADAS');return}netHost(open,open?slot%NETOPEN+1:0,tried+1)}else if(e.type!=='peer-unavailable')netErr('ERRO DE CONEXÃO ('+e.type+')')});
  peer.on('disconnected',()=>{try{peer.reconnect()}catch(e){}});
  peer.on('connection',c=>{c.on('open',()=>{if(!NET)return;if(c.metadata&&c.metadata.probe){if(NET.open)try{c.send(netInfo())}catch(e){}setTimeout(()=>{try{c.close()}catch(e){}},1500);return}const busy=NET.conns.length>=NETMAX-1||!(state==='net'||state==='select'||ncEntra());
      if(busy){try{c.send({t:'full',max:NETMAX,run:NET.camp&&NET.conns.length<NETMAX-1?1:0})}catch(e){}setTimeout(()=>c.close(),400);return}
      let id=1;while(NET.players.some(p=>p.id===id))id++;c.pid=id;NET.conns.push(c)});
    c.on('data',d=>netData(d,c));c.on('close',()=>netLost(c));c.on('error',()=>netLost(c))})}
function netLost(c){if(!NET)return;if(NET.host){const i=NET.conns.indexOf(c);if(i<0)return;NET.conns.splice(i,1);const p=NET.players.find(p=>p.id===c.pid);
    NET.players=NET.players.filter(p=>p.id!==c.pid);for(const k of KARTS)if(k.pid===c.pid){k.net=false;k.ai=true;k.rub=1;k.pid=-1}
    netNoteSet((p?p.name:'AMIGO')+' SAIU');if(p&&(state==='race'||state==='count'||state==='done')){msg=p.name+' SAIU';msgT=3}netBroadcastPlayers();if(ncOn()){const h=CH.hum.find(h=>h.pid===c.pid);if(h)h.pid=-9-h.ci;ncQualiFecha()}}
  else{const inRace=CH&&CH.fim||!QL&&(state==='race'||state==='count'||state==='done'||state==='result');netLeave();netNoteSet('CONEXÃO COM A SALA PERDIDA');if(!inRace){state='net';NP='menu'}else{msg='CONEXÃO PERDIDA';msgT=3}}}
// ---- convidado
function netJoin(code){if(typeof Peer==='undefined'){netNoteSet('SEM INTERNET PARA O MODO ONLINE');return}
  let peer;try{peer=new Peer(netOpts())}catch(e){netNoteSet('ERRO DE CONEXÃO');return}
  NET={host:false,peer,conn:null,code,myId:-1,players:[],ping:0};NP='joining';const N=NET;
  const to=setTimeout(()=>{if(NET===N&&NP==='joining')netErr(netRoomName(code)+' NÃO ENCONTRADA')},15000);
  peer.on('open',()=>{if(NET!==N)return;const c=peer.connect('lbkart-'+code,{reliable:true,serialization:'json'});N.conn=c;
    c.on('open',()=>{clearTimeout(to);c.send({t:'hello',cp:1,name:netName,av:(avMeu()||{}).av,sel})});c.on('data',d=>netData(d,c));c.on('close',()=>netLost(c));c.on('error',()=>netLost(c))});
  peer.on('error',e=>{if(NET!==N)return;clearTimeout(to);netErr(e.type==='peer-unavailable'?netRoomName(code)+' NÃO ENCONTRADA':'ERRO DE CONEXÃO ('+e.type+')')})}
