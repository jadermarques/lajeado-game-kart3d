// Só no Kart 3D (30 dez 2026): campeonato na sala online, para os mesmos dois jogadores do início ao fim.
// Quem manda é o anfitrião: ele guarda os pontos (CH), soma cada etapa e envia tudo pronto na mensagem 'camp'. O convidado só mostra.
// CH.on = 1 marca o campeonato online; CH.hum = [{pid,ci,name,av}] são as pessoas (0 = anfitrião). As regras (pontos, grid, desempate) são as do campeonato normal.
// ---- campeonato online
let NCE=0;
const ncOn=()=>!!(CH&&CH.on),ncChave=()=>'lbk3-campon'+(pf()?'-'+pf().u:'');
// salvo só no aparelho do anfitrião: dá para parar e continuar outro dia
function ncSave(){try{localStorage.setItem(ncChave(),CH.round<CIRCS.length?JSON.stringify({cc:CH.cc,round:CH.round,pts:CH.pts,pl:CH.pl,last:CH.last,q:CH.round?null:CH.q,hum:CH.hum}):'null')}catch(e){}}
// confere um campeonato que veio do aparelho ou do outro jogador; devolve null se não servir
function ncConfere(o){try{const i=(v,n)=>Number.isInteger(v)&&v>=0&&v<n,A=(a,f)=>Array.isArray(a)&&a.length===8&&a.every(f),tds=a=>new Set(a).size===8;
  if(!o||!i(o.cc,3)||!i(o.round,CIRCS.length+1)||!A(o.pts,v=>Number.isFinite(v)&&v>=0)||!A(o.pl,p=>Array.isArray(p)&&p.length<=CIRCS.length&&p.every(v=>i(v,9))))return null;
  const last=o.last&&A(o.last.r,q=>Array.isArray(q)&&i(q[0],8)&&i(q[1],9)&&Number.isFinite(q[2]))&&tds(o.last.r.map(q=>q[0]))?{ci:o.last.ci|0,r:o.last.r.map(q=>[q[0],q[1],q[2]])}:null;
  const q=A(o.q,r=>r&&i(r.ci,8)&&(r.t==null||Number.isFinite(r.t)))&&tds(o.q.map(r=>r.ci))?o.q.map(r=>({ci:r.ci,t:r.t??null})):null;
  if(o.round&&!last||!Array.isArray(o.hum)||o.hum.length<1||o.hum.length>8||!o.hum.every(h=>h&&i(h.ci,8)&&Number.isInteger(h.pid)))return null;
  return{cc:o.cc,round:o.round,pts:[...o.pts],pl:o.pl.map(p=>[...p]),last,q,hum:o.hum.map(h=>({pid:h.pid,ci:h.ci,name:String(h.name||'AMIGO').slice(0,12),av:h.av?LBKP.limpaAv(h.av):null}))}}catch(e){return null}}
function ncSalvo(){try{const o=ncConfere(JSON.parse(localStorage.getItem(ncChave())||'null'));return o&&o.round<CIRCS.length&&o.hum.length>1&&(o.round||o.q)?o:null}catch(e){return null}}
function ncAv(){avNet(CH.hum)}
function ncUsa(o,p){CH=Object.assign(ncOn()?CH:{on:1,hl:[],wx:{}},o);const eu=CH.hum.find(h=>h.pid===p);CH.sel=sel=eu.ci;cc=CH.cc;if(CH.q)CH.q=CH.q.map(r=>({ci:r.ci,t:r.t,me:r.ci===sel}));CH.grid=CH.round?CH.last.r.map(q=>q[0]):CH.q?CH.q.map(r=>r.ci):null;ncAv()}
function ncManda(p){if(NET&&NET.host)netSendAll({t:'camp',p,cc:CH.cc,round:CH.round,pts:CH.pts,pl:CH.pl,last:CH.last,q:CH.q?CH.q.map(r=>({ci:r.ci,t:r.t})):null,hum:CH.hum})}
function ncTela(p){state='camp';CHP=p;menuI=0;paused=false}
// pessoas do campeonato que não estão na sala agora
function ncFora(){return CH.hum.filter(h=>!NET||!NET.players.some(p=>p.id===h.pid))}
// ---- anfitrião
function ncComeca(){if(netFalta()||NET.players.length<2){sfx('bump');return}const used=new Set(),hum=[];
  for(const p of NET.players){let ci=p.sel&7;while(used.has(ci))ci=(ci+1)%8;used.add(ci);hum.push({pid:p.id,ci,name:p.name,av:p.av})}
  CH=null;ncUsa({cc,round:0,pts:[0,0,0,0,0,0,0,0],pl:[[],[],[],[],[],[],[],[]],last:null,q:null,hum},0);ncSave();ncVai()}
function ncContinua(){const o=ncSalvo();if(!o){netCr.cont=false;netSendAll({t:'toselect'});state='select';return}
  o.hum.forEach((h,i)=>{h.pid=i?-9-i:0});CH=null;ncUsa(o,0);ncSenta(1);ncVai()}
// quem entrou (ou voltou) ocupa o lugar vago e segue com os pontos dele
function ncSenta(quieto){let n=0;for(const p of NET.players){if(CH.hum.some(h=>h.pid===p.id))continue;const h=ncFora()[0];if(!h)break;h.pid=p.id;h.name=p.name;h.av=p.av;p.sel=h.ci;n++}
  if(n){ncAv();ncSave();if(!quieto)ncManda(CHP)}}
function ncVai(){for(const p of NET.players)if(p.id)p.ld=0;netBroadcastPlayers();CH.grid=CH.round?CH.last.r.map(q=>q[0]):CH.q?CH.q.map(r=>r.ci):null;const p=!CH.round&&CH.q?'qres':'intro';ncManda(p);
  ncPista(()=>{ncTela(p);ncSenta()})}
function ncPista(go){const ci=CH.round,N=NET;pick=ci;if(LOADED===ci){go();return}
  state='loading';ctx.fillStyle='#1d1b4a';ctx.fillRect(-OX,0,WL,448);txt('MONTANDO O CIRCUITO...',256,200,14,'#ffd23f','center');txt(CIRCS[ci].n,256,240,10,'#fff','center');
  musAntes(ci);setTimeout(async()=>{await loadCircuit(ci);if(NET===N&&ncOn())go();else if(state==='loading'){state='net';NP='menu'}},40)}
function ncQuali(){CH.qt={};ncManda('quali');NXT={q:1,rain:null};newRace()}
// fim da qualificação deste computador: cada um manda o seu melhor tempo; o anfitrião junta com os dos rivais
function ncQualiFim(){const me=PL.laps.length&&!PL.dq?Math.min(...PL.laps):null,S=QL.sim;if(NET.host){while(S&&!S.done)simRun(S,4000);CH.qref=S&&S.best?S.best:60}
  QL=null;LAPS=CIR.laps;CH.meuT=me;ncAv();ncTela('qwait');if(NET.host){CH.qt[0]=me;ncQualiFecha()}else netSendAll({t:'qt',v:me})}
function ncQualiFecha(){if(CHP!=='qwait'||!CH.qt||!(0 in CH.qt))return;if(CH.hum.some(h=>!(h.pid in CH.qt)&&NET.players.some(p=>p.id===h.pid)))return;
  const rows=[];for(let ci=0;ci<8;ci++){const h=CH.hum.find(h=>h.ci===ci);if(h&&h.pid in CH.qt){rows.push({ci,t:CH.qt[h.pid],me:h.pid===0});continue}
    const sk=.94+((ci*37)%7)/100;rows.push({ci,t:CH.qref*DIF[cc].q*(1+(.97-sk)*1.1)*(1+(rnd()-.5)*.012)})}
  rows.sort((a,b)=>(a.t==null)-(b.t==null)||a.t-b.t);CH.q=rows;CH.grid=rows.map(r=>r.ci);ncSave();ncTela('qres');ncManda('qres');sfx(rows[0].me?'win':'item')}
// grid da corrida: a ordem do campeonato, com cada pessoa no seu kart; quem saiu é levado pelo computador
function ncGrid(){return CH.grid.map(ci=>{const h=CH.hum.find(h=>h.ci===ci);return{ci,pid:h&&NET.players.some(p=>p.id===h.pid)?h.pid:-1}})}
// todos chegaram: adianta os rivais que faltam, soma os pontos e mostra a classificação nos dois computadores
function ncPontua(){state='done';FF=1;let n=0;try{while(KARTS.some(k=>!k.net&&!k.fin&&!k.dq)&&n<54000){update(DT);n++}}finally{FF=0}netResult();chScore();CH.grid=CH.last.r.map(q=>q[0]);ncAv();ncTela('table');ncManda('table')}
function ncFim(){ncManda('fim');CH.fim=1;chFinale()}
function ncTempo(c,v){if(!ncOn()||!CH.qt||c.pid in CH.qt)return;CH.qt[c.pid]=Number.isFinite(v)&&v>5?v:null;ncQualiFecha()}
// ---- convidado
function ncRecebe(d){const o=ncConfere(d);if(!o||!NET||!o.hum.some(h=>h.pid===NET.myId))return;if(d.p==='table'&&(state==='race'||state==='done')){PL.fin||PL.dq||(PL.dq=2);showResults()}
  ncUsa(o,NET.myId);if(d.p==='quali'){if(LOADED!==CH.round)return;NXT={q:1,rain:null};newRace();return}
  if(d.p==='table'){ncTela('table');sfx('item');return}if(d.p==='fim'){if(CH.round<CIRCS.length)return;CH.fim=1;chFinale();return}
  if(d.p!=='intro'&&d.p!=='qres'||CH.round>=CIRCS.length||d.p==='qres'&&!CH.q)return;ncPista(()=>{ncTela(d.p);netSendAll({t:'loaded',ci:LOADED})})}
// ---- telas: as do campeonato, com o que muda no online
function ncEntra(){return state==='camp'&&ncOn()&&!CH.fim&&(CHP==='intro'||CHP==='qres'||CHP==='table')}
function ncOpts(p){if(p==='end')return['VOLTAR AO INÍCIO','VER A FESTA DE NOVO'];const h=NET&&NET.host,fora=h?ncFora():[],s=fora.length?' SEM '+fora[0].name:'';
  return[h?p==='table'?CH.round<CIRCS.length?'PRÓXIMA ETAPA':'VER O PÓDIO':(p==='intro'&&!CH.grid?'IR PARA A QUALIFICAÇÃO':'LARGAR')+s:'ESPERANDO '+CH.hum[0].name,h&&CH.round<CIRCS.length?'SAIR DA SALA (FICA SALVO)':'SAIR DA SALA']}
function ncAviso(){if(performance.now()<NCE)return'ESC DE NOVO SAI DO CAMPEONATO';if(!NET||CHP==='end')return'';if(!NET.host)return'';if(CHP!=='table'&&netFalta())return netFalta()+' ESTÁ MONTANDO A PISTA...';const f=ncFora();return f.length&&CH.round<CIRCS.length?f[0].name+' SAIU. PODE VOLTAR PELA '+netRoomName(NET.code):''}
function ncSai(){if(!ncOn())return true;const n=performance.now();if(n<NCE){NCE=0;return true}NCE=n+3000;msg='SAIR? ESC DE NOVO';msgT=3;sfx('item');return false}
function ncDeixa(){netLeave();CH=null;state='net';NP='menu'}
// ao sair ou perder a sala: larga o campeonato (menos na festa final, que segue até o fim)
function ncLimpa(){if(!ncOn())return;if(QL){QL=null;if(CIR)LAPS=CIR.laps}if(!CH.fim)CH=null}
function ncStep(){if(CHP!=='qwait'&&[hit('ArrowUp'),hit('ArrowDown'),hit('ArrowLeft'),hit('ArrowRight')].includes(true)){menuI^=1;sfx('item')}
  if(hit('Escape')){if(CHP==='end'){netLeave();CH=null;state='title'}else if(ncSai())ncDeixa();return}
  if(!ok()||CHP==='qwait')return;if(CHP==='end'){sfx('item');if(menuI){chFinale();return}netLeave();CH=null;state='title';return}
  if(menuI){sfx('item');ncDeixa();return}if(!NET||!NET.host||CHP!=='table'&&netFalta()){sfx('bump');return}
  sfx('item');if(CHP==='table'){if(CH.round<CIRCS.length)ncVai();else ncFim()}else if(CH.grid)netStart();else ncQuali()}
