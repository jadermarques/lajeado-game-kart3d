// Só no Kart 3D (30 dez 2026): campeonato na sala online, para os mesmos dois jogadores do início ao fim.
// Quem manda é o anfitrião: ele guarda os pontos (CH), soma cada etapa e envia tudo pronto na mensagem 'camp'. O convidado só mostra.
// CH.on = 1 marca o campeonato online; CH.hum = [{pid,ci,name,av}] são as pessoas (0 = anfitrião). As regras (pontos, grid, desempate) são as do campeonato normal.
const CODIGO = `// ---- campeonato online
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
  setTimeout(async()=>{await loadCircuit(ci);if(NET===N&&ncOn())go();else if(state==='loading'){state='net';NP='menu'}},40)}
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
function ncStep(){campScreen();const av=ncAviso();if(CHP==='qwait'){txt('QUALIFICAÇÃO ENCERRADA',256,130,13,'#fff','center');txt(CH.meuT?'SEU TEMPO: '+fmt(CH.meuT):'VOCÊ FICOU SEM TEMPO',256,164,11,'#ffd23f','center');txt('ESPERANDO O AMIGO TERMINAR...',256,220,9,(time*2|0)&1?'#9fe8a8':'#fff','center');txt('ESC SAI DA SALA',256,396,8,'#b9b3ff','center')}
  if(av)txt(av,256,428,7,'#ff9a8a','center');
  if(CHP!=='qwait'&&(hit('ArrowUp')||hit('ArrowDown'))){menuI^=1;sfx('item')}
  if(hit('Escape')){if(CHP==='end'){netLeave();CH=null;state='title'}else if(ncSai())ncDeixa();return}
  if(!ok()||CHP==='qwait')return;if(CHP==='end'){sfx('item');if(menuI){chFinale();return}netLeave();CH=null;state='title';return}
  if(menuI){sfx('item');ncDeixa();return}if(!NET||!NET.host||CHP!=='table'&&netFalta()){sfx('bump');return}
  sfx('item');if(CHP==='table'){if(CH.round<CIRCS.length)ncVai();else ncFim()}else if(CH.grid)netStart();else ncQuali()}
`;
module.exports = (s, troca) => {
  const t = (a, b, n) => { s = troca(s, a, b, n); };
  t('// ---- mensagens\n', CODIGO + '// ---- mensagens\n');
  // criar sala: linha TIPO; no campeonato a linha do circuito escolhe entre começar e continuar o que ficou salvo
  t("netCr={ci:0,open:true,row:0}", "netCr={ci:0,open:true,row:0,tipo:0,cont:false}");
  t("netCr={ci:LOADED>=0?LOADED:pick,cc,open:true,row:3}", "netCr={ci:LOADED>=0?LOADED:pick,cc,open:true,row:4,tipo:0,cont:!!ncSalvo()}");
  t("function netCreate(){const ci=netCr.ci;pick=ci;if(netCr.cc!=null)cc=netCr.cc;", `function netTroca(r,d){const c=netCr,sv=c.tipo&&ncSalvo();sfx('item');if(r===0)c.tipo^=1;else if(r===1){if(!c.tipo)c.ci=(c.ci+(d<0?CIRCS.length-1:1))%CIRCS.length;else c.cont=!c.cont&&!!sv}else if(r===2){if(!(sv&&c.cont))c.cc=(c.cc+(d<0?2:1))%3}else c.open=!c.open}
function netCreate(){const sv=netCr.tipo&&netCr.cont?ncSalvo():null,ci=netCr.tipo?sv?sv.round:0:netCr.ci;pick=ci;if(sv)cc=sv.cc;else if(netCr.cc!=null)cc=netCr.cc;`);
  t("if(up)c.row=(c.row+4)%5;if(dn)c.row=(c.row+1)%5;", "if(up)c.row=(c.row+5)%6;if(dn)c.row=(c.row+1)%6;");
  t("if(c.row===0&&(lf||rt)){c.ci=(c.ci+(lf?CIRCS.length-1:1))%CIRCS.length;sfx('item')}if(c.row===1&&(lf||rt)){c.cc=(c.cc+(lf?2:1))%3;sfx('item')}if(c.row===2&&(lf||rt)){c.open=!c.open;sfx('item')}", "if(c.row<4&&(lf||rt))netTroca(c.row,lf?-1:1);");
  t("if(c.row<3){c.row++;sfx('item')}else if(c.row===3)netCreate();else NP='menu'}", "if(c.row<4){c.row++;sfx('item')}else if(c.row===4)netCreate();else NP='menu'}");
  { const a = s.indexOf("    row(0,118,44);txt('CIRCUITO'"), b = s.indexOf("[312,340,()=>{NP='menu'}])}", a); if (a < 0 || b < 0) throw Error('tela criar sala'); s = s.slice(0, a) + `    const sv=c.tipo?ncSalvo():null,ct=!!(sv&&c.cont),L=(r,y,t,v)=>{row(r,y,40);txt(t,256,y,7,'#b9b3ff','center');txt('◀ '+v+' ▶',256,y+15,11,c.row===r?'#ffd23f':'#fff','center')};
    L(0,108,'TIPO',c.tipo?'CAMPEONATO':'CORRIDA');
    L(1,152,c.tipo?'ETAPAS (OS '+CIRCS.length+' CIRCUITOS EM ORDEM)':'CIRCUITO',c.tipo?ct?'CONTINUAR NA ETAPA '+(sv.round+1):'COMEÇAR DA 1ª ETAPA':CIRCS[c.ci].n);
    L(2,196,'CILINDRADA (VALE PARA TODOS DA SALA)',CC[ct?sv.cc:c.cc].n+' · '+CCD[ct?sv.cc:c.cc]);
    L(3,240,'SALA',c.open?'ABERTA':'PRIVADA');txt(c.open?'Aparece na lista para quem abrir o jogo':'Só entra quem tiver o código ou o link',256,274,6,'#9fe8a8','center');
    row(4,300,24);txt((c.row===4?'▶ ':'')+'CRIAR SALA',256,300,11,c.row===4?'#ffd23f':'#fff','center');
    row(5,328,24);txt((c.row===5?'▶ ':'')+'VOLTAR',256,328,11,c.row===5?'#ffd23f':'#fff','center');
    txt(ct?'Campeonato salvo com '+sv.hum[1].name+': quem entrar segue com os pontos dele':c.tipo?'Qualificação só na 1ª etapa; os pontos ficam salvos no seu aparelho':'Depois, na escolha dos pilotos, só você (dono da sala) pode trocar a cilindrada',256,362,6,'#b9b3ff','center');
    txt('↑ ↓ ESCOLHE · ← → TROCA · ENTER CONFIRMA · ESC VOLTA',256,410,7,'#b9b3ff','center');
    for(let r=0;r<4;r++)netHits.push([102+r*44,146+r*44,x=>{c.row=r;netTroca(r,x<256?-1:1)}]);netHits.push([294,322,()=>{c.row=4;netCreate()}],[322,350,()=>{NP='menu'}])}` + s.slice(b + "[312,340,()=>{NP='menu'}])}".length); }
  // sala: tipo na lista, na espera e nas boas-vindas; no campeonato dá para voltar entre uma etapa e outra
  t("NET={host:true,open:!!open,", "NET={host:true,camp:!!netCr.tipo,open:!!open,");
  t("max:NETMAX,st:state==='net'?'wait'", "max:NETMAX,tp:NET.camp?1:0,st:state==='net'||ncEntra()?'wait'");
  t("st:String(d.st||''),t:performance.now()}", "st:String(d.st||''),tipo:d.tp?1:0,t:performance.now()}");
  t("txt(netShort(r.ci)+' · '+r.n+'/'", "txt((r.tipo?'CAMPEONATO':netShort(r.ci))+' · '+r.n+'/'");
  t("txt('CORRIDA ONLINE',256,22,20,'#ffd23f','center');if(NET)txt(CIRCS[LOADED>=0?LOADED:pick].n+", "txt(NET&&NET.camp?'CAMPEONATO ONLINE':'CORRIDA ONLINE',256,22,20,'#ffd23f','center');if(NET)txt((NET.camp?'ETAPA '+((LOADED>=0?LOADED:pick)+1)+' DE '+CIRCS.length+' · ':'')+CIRCS[LOADED>=0?LOADED:pick].n+");
  t("||!(state==='net'||state==='select');", "||!(state==='net'||state==='select'||ncEntra());");
  t("c.send({t:'full',max:NETMAX})", "c.send({t:'full',max:NETMAX,run:NET.camp&&NET.conns.length<NETMAX-1?1:0})");
  t("if(d.t==='full'){netErr(", "if(d.t==='full'){netErr(d.run?'ETAPA EM ANDAMENTO: TENTE DE NOVO NO FIM DELA':");
  t("c.send({t:'hello',name:netName,", "c.send({t:'hello',cp:1,name:netName,");
  t("if(d.t==='hello'){", "if(d.t==='hello'&&NET.camp&&!d.cp){try{c.send({t:'full',max:NETMAX})}catch(e){}setTimeout(()=>c.close(),400);return}if(d.t==='hello'){"); // aba aberta com versão antiga do jogo
  t("c.send({t:'welcome',id:c.pid,", "c.send({t:'welcome',camp:NET.camp?1:0,id:c.pid,");
  t("if(d.t==='welcome'){NET.myId=d.id;", "if(d.t==='welcome'){NET.myId=d.id;NET.camp=!!d.camp;");
  t("if(p)p.ld=1;netBroadcastPlayers();if(state==='select')c.send({t:'toselect'})}", "if(p)p.ld=ncOn()&&d.ci!==undefined&&d.ci!==CH.round?0:1;netBroadcastPlayers();if(state==='select')c.send({t:'toselect'});else if(ncEntra())ncSenta()}\n    else if(d.t==='qt')ncTempo(c,d.v)");
  t("NET.conn.send({t:'loaded'})", "NET.conn.send({t:'loaded',ci:LOADED})");
  t("  if(d.t==='start'){newRace(d);return}", "  if(d.t==='camp'){ncRecebe(d);return}\n  if(d.t==='start'){newRace(d);return}");
  t("{netSendAll({t:'toselect'});state='select'}\n", "{if(NET.camp&&netCr.cont&&ncSalvo())ncContinua();else{netSendAll({t:'toselect'});state='select'}}\n");
  t("txt(okk?'ENTER ESCOLHE OS PILOTOS'", "txt(okk?NET.camp&&netCr.cont&&ncSalvo()?'ENTER CONTINUA O CAMPEONATO':'ENTER ESCOLHE OS PILOTOS'");
  t("else if(NET.host&&ok())netStart()}", "else if(NET.host&&ok())NET.camp?ncComeca():netStart()}");
  t("NET.host?'ENTER LARGA PARA TODOS", "NET.host?NET.camp?'ENTER COMEÇA O CAMPEONATO · ESC SAI DA SALA':'ENTER LARGA PARA TODOS");
  // sair: o Esc pede confirmação no campeonato; perder a sala na qualificação volta ao menu
  t("function netLeave(){netScanT=0;if(!NET)return;", "function netLeave(){netScanT=0;if(!NET)return;ncLimpa();");
  t("else{const inRace=state==='race'||state==='count'||state==='done'||state==='result';", "else{const inRace=CH&&CH.fim||!QL&&(state==='race'||state==='count'||state==='done'||state==='result');");
  t("msgT=3}netBroadcastPlayers()}", "msgT=3}netBroadcastPlayers();if(ncOn()){const h=CH.hum.find(h=>h.pid===c.pid);if(h)h.pid=-9-h.ci;ncQualiFecha()}}");
  t("if(NET){if(esc){netLeave();", "if(NET){if(esc&&ncSai()){netLeave();");
  t("if(state==='result'&&NET&&hit('Escape')){", "if(state==='result'&&NET&&hit('Escape')&&ncSai()){");
  t("now-c.lastT>(NET.host&&netFalta()?60000:", "now-c.lastT>(NET.host&&netFalta()||ncOn()&&!/^(count|race|done|result)$/.test(state)?60000:");
  // corrida
  t("slots=[...ai.slice(0,mid)", "slots=ncOn()?ncGrid():[...ai.slice(0,mid)");
  t("NET.players.find(p=>p.id===q.pid),ci:q.ci})));else avSet(", "NET.players.find(p=>p.id===q.pid),ci:q.ci}))),ncOn()&&ncAv();else avSet(");
  t("if(!(state==='race'||state==='count'||state==='done'||state==='result'))return;\n", "if(QL||!(state==='race'||state==='count'||state==='done'||state==='result'))return;\n");
  t("if(QL)qualiDone();", "if(QL){if(ncOn())ncQualiFim();else qualiDone()}");
  t("const k=NET&&finT<90&&", "const k=NET&&(finT<90||ncOn())&&"); // no campeonato espera o amigo até o fim (parado 1min30 já é desclassificado)
  t("if(ok()){if(NET){if(menuI===0)netStart();", "if(ok()){if(NET&&ncOn())ncPontua();else if(NET){if(menuI===0)netStart();");
  t("?['VER A CLASSIFICAÇÃO']:NET?", "||ncOn()?['VER A CLASSIFICAÇÃO']:NET?");
  t("{cup(64,326,2,true);cup(424,326,2,true)}}", "{cup(64,326,2,true);cup(424,326,2,true)}}if(ncOn()&&performance.now()<NCE)txt('ESC DE NOVO SAI DO CAMPEONATO',256,404,8,'#ff9a8a','center');");
  // telas e gravação
  t("function chSave(lite){", "function chSave(lite){if(ncOn()){ncSave();return}");
  t("function campStep(){", "function campStep(){if(CH.on){ncStep();return}");
  t("const o=[CH.grid?'LARGAR'", "const o=CH.on?ncOpts(CHP):[CH.grid?'LARGAR'");
  t("const o=['LARGAR','SAIR (FICA SALVO)']", "const o=CH.on?ncOpts(CHP):['LARGAR','SAIR (FICA SALVO)']");
  t("const o=[CH.round<CIRCS.length?'PRÓXIMA ETAPA'", "const o=CH.on?ncOpts(CHP):[CH.round<CIRCS.length?'PRÓXIMA ETAPA'");
  return s;
};
