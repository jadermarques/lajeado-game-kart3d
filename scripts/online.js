// Só no Kart 3D (revisão de 28 dez 2026): consertos da sala online.
module.exports = (s, troca) => {
  // quem foi recusado (sala cheia) ainda mandava "olá" e virava um jogador fantasma que nunca carregava: o anfitrião não largava mais
  s = troca(s, "c.lastT=performance.now();\n  if(NET.host){\n", "c.lastT=performance.now();\n  if(NET.host){if(!NET.conns.includes(c))return;\n");
  // só larga quando todos montaram a pista; quem entra com o anfitrião já na escolha do kart também vai para a escolha
  s = troca(s, "function netStart(){const P=NET.players,", "function netFalta(){const p=NET&&NET.players.find(q=>!q.ld);return p?p.name:''}\nfunction netStart(){if(netFalta()){sfx('bump');return}const P=NET.players,");
  s = troca(s, "if(p)p.ld=1;netBroadcastPlayers()}", "if(p)p.ld=1;netBroadcastPlayers();if(state==='select')c.send({t:'toselect'})}");
  s = troca(s, "NET.host?'ENTER LARGA PARA TODOS", "NET.host&&netFalta()?netFalta()+' ESTÁ MONTANDO A PISTA...':NET.host?'ENTER LARGA PARA TODOS");
  // se este computador travou (montando a pista, aba parada), o silêncio foi dele: recomeça a contar os 10 s
  s = troca(s, "if(now-netLastSend<50)return;netLastSend=now;", "if(now-netLastSend<50)return;if(now-netLastSend>2000)for(const c of NET.host?NET.conns:NET.conn?[NET.conn]:[])c.lastT=now;netLastSend=now;");
  // montar a pista e o primeiro quadro da corrida podem travar um computador lento por mais de 10 s: espera mais nessas horas
  s = troca(s, 'if(now-c.lastT>10000)', "if(now-c.lastT>(NET.host&&netFalta()?60000:state==='count'||state==='race'&&raceT<8?30000:10000))");
  // o anfitrião também vê, na corrida, que o amigo saiu
  s = troca(s, "netNoteSet((p?p.name:'AMIGO')+' SAIU');", "netNoteSet((p?p.name:'AMIGO')+' SAIU');if(p&&(state==='race'||state==='count'||state==='done')){msg=p.name+' SAIU';msgT=3}");
  // quem termina primeiro vai para o resultado, mas a corrida continua para os outros: antes o kart dele e os rivais do anfitrião
  // paravam na pista, e a tabela ficava com quem ainda não tinha chegado sem tempo para sempre
  s = troca(s, "  if(state==='result'){render();", `  if(state==='result'&&NET&&KARTS.some(k=>!k.fin&&!k.dq)){accT+=dt;state='done';FF=1;try{while(accT>=DT){update(DT);accT-=DT}}finally{FF=0;state='result'}netResult()}
  if(state==='result'&&NET&&hit('Escape')){netLeave();state='net';NP='menu';return}
  if(state==='result'){render();`);
  s = troca(s, 'function showResults(){', `function netResult(){const me=new Map(results.map(r=>[r.ci,r]));results=[...KARTS].sort((a,b)=>a.place-b.place).map(k=>({...me.get(k.ci),t:k.fin||null,dq:k.dq,gap:k.fin?0:Math.max(0,PL.prog-k.prog)}))}
// amigo que ainda está correndo: a próxima corrida espera por ele (no máximo 90 s)
function netCorre(){const k=NET&&finT<90&&KARTS.find(k=>k.net&&k.pid>=0&&!k.fin&&!k.dq);return k?k.pname||'O AMIGO':''}
function showResults(){`);
  s = troca(s, "if(hit('ArrowUp')||hit('ArrowDown'))menuI^=1;if(ok()){if(NET){", "if(hit('ArrowUp')||hit('ArrowDown'))menuI^=1;if(netCorre()){ctx.fillStyle='rgba(10,8,40,.95)';ctx.fillRect(60,366,392,44);txt(netCorre()+' AINDA ESTÁ CORRENDO',256,380,9,'#fff','center');musicTick();return}if(ok()){if(NET){");
  s = troca(s, "ctx.fillRect(60,366,392,44);txt('ESPERANDO '+((NET.players.find(p=>p.id===0)||{}).name||'O ANFITRIÃO'),256,380,9,'#fff','center')", "ctx.fillRect(60,366,392,44);txt('ESPERANDO '+((NET.players.find(p=>p.id===0)||{}).name||'O ANFITRIÃO')+' · ESC SAI',256,380,9,'#fff','center')");
  // computador lento (menos de 10 quadros por segundo): no online o relógio não pode atrasar em relação ao do amigo
  s = troca(s, "const dt=Math.min(.1,(ts-last)/1000||0);last=ts;", "const dt=Math.min(NET?.3:.1,(ts-last)/1000||0);last=ts;");
  return s;
};
