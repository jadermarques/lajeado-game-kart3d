// Mensagens entre os aparelhos na corrida online.
// ---- mensagens
function kpack(k,g){const r=v=>Math.round(v*100)/100;return[g,r(k.x),r(k.y),r(k.a),r(k.m),r(k.v),r(k.hz),r(k.prog),k.lap,r(k.fin),r(k.spin),k.drift>0?1:k.drift<0?-1:0,r(k.boost),k.dq|0,r(k.tp||0),r(k.sd)]}
function kapply(a){const k=KARTS[a[0]];if(!k||!k.net)return;const s={x:a[1],y:a[2],a:a[3],m:a[4],v:a[5],hz:a[6],prog:a[7],lap:a[8],fin:a[9],spin:a[10],drift:a[11],boost:a[12],dq:a[13]|0,tp:a[14]||0,sd:a[15]??1,t:performance.now()};if(s.dq&&!k.dq)k.dq=s.dq;
  if(!k.sn||Math.hypot(k.x-s.x,k.y-s.y)>12){k.x=s.x;k.y=s.y;k.a=s.a;k.m=s.m}k.sn=s}
function netKart(k,dt){const s=k.sn;if(!s)return;const age=Math.min(.25,(performance.now()-s.t)/1000);
  const tx=s.x+Math.cos(s.m)*s.v*age,ty=s.y+Math.sin(s.m)*s.v*age,f=Math.min(1,dt*14);k.x+=(tx-k.x)*f;k.y+=(ty-k.y)*f;
  k.a+=adiff(s.a,k.a)*f;k.m+=adiff(s.m,k.m)*f;k.v=s.v;k.hz=s.hz;k.prog=s.prog+s.v*age;k.lap=s.lap;k.spin=s.spin;k.drift=s.drift;k.boost=s.boost;k.tp=s.tp;k.sd=s.sd;
  if(s.fin&&!k.fin)k.fin=s.fin;dvDe(k);const pr=proj(k.x,k.y,k.idx);k.idx=pr.i;k.s=pr.s;k.d=pr.d}
function netEv(m){if(!NET)return;m.t='ev';netSendAll(m)}
function netOnEv(m){return;if(m.e==='peel'){const o=KARTS[m.o];PEELS.push({id:m.id,x:m.x,y:m.y,o,t:.5})}
  else if(m.e==='shot'){const o=KARTS[m.o];SHOTS.push({id:m.id,x:m.x,y:m.y,a:m.a,v:m.v,life:3.5,o,idx:m.idx,d:0})}
  else if(m.e==='rm'){for(const L of [PEELS,SHOTS]){const i=L.findIndex(p=>p.id===m.id);if(i>=0)L.splice(i,1)}}
  else if(m.e==='box'){if(BOXES[m.i])BOXES[m.i].t=3}}
function netData(d,c){if(!NET||!d||typeof d!=='object')return;c.lastT=performance.now();
  if(NET.host){if(!NET.conns.includes(c))return;
    if(d.t==='hello'&&NET.camp&&!d.cp){try{c.send({t:'full',max:NETMAX})}catch(e){}setTimeout(()=>c.close(),400);return}if(d.t==='hello'){const p={id:c.pid,name:String(d.name||'AMIGO').slice(0,12),av:LBKP.limpaAv(d.av),sel:(d.sel|0)&7,ld:0};for(let n=2,b=p.name.slice(0,10);NET.players.some(q=>q.id!==p.id&&q.name===p.name);n++)p.name=b+' '+n;NET.players=NET.players.filter(q=>q.id!==p.id);NET.players.push(p);
      c.send({t:'welcome',camp:NET.camp?1:0,id:c.pid,ci:LOADED,cc,max:NETMAX});netBroadcastPlayers();netNoteSet(p.name+' ENTROU NA SALA');sfx('item')}
    else if(d.t==='loaded'){const p=NET.players.find(q=>q.id===c.pid);if(p)p.ld=ncOn()&&d.ci!==undefined&&d.ci!==CH.round?0:1;netBroadcastPlayers();if(state==='select')c.send({t:'toselect'});else if(ncEntra())ncSenta()}
    else if(d.t==='qt')ncTempo(c,d.v)
    else if(d.t==='sel'){const p=NET.players.find(q=>q.id===c.pid);if(p)p.sel=d.sel|0;netBroadcastPlayers()}
    else if(d.t==='st'){for(const a of d.k)kapply(a);netSendAll(d,c)}
    else if(d.t==='ev'){netOnEv(d);netSendAll(d,c)}
    else if(d.t==='ping'){c.send({t:'pong',w:d.w})}
    else if(d.t==='pong'){NET.ping=Math.round(performance.now()-d.w)}
    return}
  // convidado
  if(d.t==='full'){netErr(d.run?'ETAPA EM ANDAMENTO: TENTE DE NOVO NO FIM DELA':'SALA CHEIA (MÁXIMO '+d.max+')');return}
  if(d.t==='welcome'){NET.myId=d.id;NET.camp=!!d.camp;cc=d.cc;NP='loading';const go=()=>{NP='wait';try{NET&&NET.conn.send({t:'loaded',ci:LOADED})}catch(e){}};
    if(d.ci!==LOADED){pick=d.ci;setTimeout(async()=>{await loadCircuit(d.ci);go()},30)}else{pick=d.ci;go()}return}
  if(d.t==='players'){NET.players=d.p.map(p=>({...p,av:p.av?LBKP.limpaAv(p.av):null}));return}
  if(d.t==='cc'){cc=d.cc;return}
  if(d.t==='toselect'){state='select';results=null;return}
  if(d.t==='camp'){ncRecebe(d);return}
  if(d.t==='start'){newRace(d);return}
  if(d.t==='st'){for(const a of d.k)kapply(a);return}
  if(d.t==='ev'){netOnEv(d);return}
  if(d.t==='ping'){NET.conn.send({t:'pong',w:d.w});return}
  if(d.t==='pong'){NET.ping=Math.round(performance.now()-d.w);return}}
// envia o estado dos karts deste computador ~20 vezes por segundo
function netTick(){if(!NET)return;const now=performance.now();if(now-netLastSend<50)return;if(now-netLastSend>2000)for(const c of NET.host?NET.conns:NET.conn?[NET.conn]:[])c.lastT=now;netLastSend=now;
  if(now-(NET.pingT||0)>1000){NET.pingT=now;netSendAll({t:'ping',w:now});
    // sem notícia por 10 s = jogador saiu (fechar a aba nem sempre avisa)
    const cs=NET.host?[...NET.conns]:(NET.conn?[NET.conn]:[]);for(const c of cs){if(!c.lastT)c.lastT=now;if(now-c.lastT>(NET.host&&netFalta()||ncOn()&&!/^(count|race|done|result)$/.test(state)?60000:state==='count'||state==='race'&&raceT<8?30000:10000)){try{c.close()}catch(e){}netLost(c)}}}
  if(QL||!(state==='race'||state==='count'||state==='done'||state==='result'))return;
  const k=[];KARTS.forEach((q,g)=>{if(!q.net)k.push(kpack(q,g))});if(k.length)netSendAll({t:'st',k})}
// largada: o anfitrião monta o grid e manda para todos
function netFalta(){const p=NET&&NET.players.find(q=>!q.ld);return p?p.name:''}
function netStart(){if(netFalta()){sfx('bump');return}const P=NET.players,used=new Set(),hum=[];
  for(const p of P){let ci=p.sel|0;while(used.has(ci))ci=(ci+1)%8;used.add(ci);hum.push({ci,pid:p.id})}
  const ai=[];for(let i=0;i<8;i++)if(!used.has(i))ai.push({ci:i,pid:-1});
  const mid=Math.max(0,4-Math.floor(hum.length/2)),slots=ncOn()?ncGrid():[...ai.slice(0,mid),...hum,...ai.slice(mid)].slice(0,8);
  let rain=null;if(CIR.rain&&Math.random()<CIR.rain){const len=1700+Math.random()*1500;rain={a:(S0+500+Math.random()*(L-len-700))%L,len}}
  const m={t:'start',slots,rain,cc,ci:LOADED};newRace(m);m.pud=PUD.map(p=>[p.s,p.d,p.r,p.x,p.y]);netSendAll(m)}
function netStep(dt){time+=dt;if(!NETIN&&hit('KeyM')){music=!music;if(mG)mG.gain.value=music?MVOL:0}if(netNoteT>0)netNoteT-=dt;
  const up=hit('ArrowUp'),dn=hit('ArrowDown'),en=hit('Enter')||hit('NumpadEnter'),esc=hit('Escape');
  const lf=hit('ArrowLeft'),rt=hit('ArrowRight'),now=performance.now();
  if(NP!=='menu'&&netProbe)netProbeStop();
  if(NP==='name'){if(en){netName=(netBuf.trim()||netPH).slice(0,12);try{localStorage.setItem('lbk-nome',netName)}catch(e){}NETIN=null;NP='menu';if(netAutoJ&&!NET){const q=netAutoJ;netAutoJ='';netJoin(q)}}
    if(esc){NETIN=null;NP='menu';if(!netName){netProbeStop();state='title'}}}
  else if(NP==='menu'){netRooms=netRooms.filter(r=>now-r.t<25000);if(!NET&&now>netScanT)netScan();
    const it=netItems();if(!netMoved)netK=netRooms.length?'r'+netRooms[0].code:'new';let i=it.findIndex(x=>x.k===netK);if(i<0){i=netRooms.length;netK='new'}
    if(rt&&i<netRooms.length)netFoco('new');else if(lf&&i>=netRooms.length&&netRooms.length)netFoco('r'+netRooms[0].code);
    if(up){i=(i+it.length-1)%it.length;netK=it[i].k;netMoved=true;sfx('item')}if(dn){i=(i+1)%it.length;netK=it[i].k;netMoved=true;sfx('item')}
    if(en)netAct(it[i]);else if(esc){netProbeStop();state='title'}}
  else if(NP==='create'){const c=netCr,l=netLinhas(),n=l.length;if(!(c.row>=0&&c.row<n))c.row=l.findIndex(x=>x.botao);if(up||dn){c.row=(c.row+(up?n-1:1))%n;sfx('item')}
    if(l[c.row].muda){if(lf||rt)netLinha(c.row,lf?-1:1);else if(en){c.row++;sfx('item')}}else if(en)l[c.row].go();if(esc)NP='menu'}
  else if(NP==='code'){NCP=Math.min(NCP,netBuf.length,3);if(up)netCasa(NCP,1);if(dn)netCasa(NCP,-1);if(lf&&NCP>0){NCP--;sfx('item')}if(rt&&NCP<3&&NCP<netBuf.length){NCP++;sfx('item')}if(en&&netBuf.length===4){NETIN=null;netJoin(netBuf)}if(esc){NETIN=null;NP='menu'}}
  else if(NP==='wait'){if([hit('KeyL'),hit('KeyC')].includes(true)&&NET&&NET.host){const k=netLink();try{navigator.clipboard.writeText(k).then(()=>netNoteSet('LINK COPIADO'),()=>netNoteSet(k))}catch(e){netNoteSet(k)}}
    if(NET&&NET.host&&en&&NET.players.length>1&&NET.players.every(p=>p.ld)){if(NET.camp&&netCr.cont&&ncSalvo())ncContinua();else{netSendAll({t:'toselect'});state='select'}}
    if(esc){netLeave();NP='menu'}}
  else if(NP!=='building'&&esc){netLeave();NP='menu'}
  netTick();musicTick()}
