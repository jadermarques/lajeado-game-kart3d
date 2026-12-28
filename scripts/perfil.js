// Só no Kart 3D (pedido de Jader, 27 dez 2026): no campeonato e no online o jogador corre com o próprio perfil
// (nome de usuário, avatar e kart). A tela, os dados e a conferência do nome ficam em ../perfil.js (window.LBKP).
// O avatar assume o kart escolhido e o piloto daquele kart fica de fora. Na corrida avulsa nada muda.
const CODIGO = `const KCOR=['VERDE','VERMELHO','AMARELO','AZUL','TURQUESA','BRANCO','ROXO','GRAFITE'],AVS={};
const pf=()=>window.LBKP?LBKP.atual():null;
function nomeDe(ci){return AVS[ci]?AVS[ci].u:CHARS[ci].n}
function avSet(m){for(let i=0;i<8;i++){const a=m&&m[i];if(a)AVS[i]=a;else delete AVS[i];if(window.R3D&&R3D.on)R3D.avatar(i,a?a.av:null,a?a.u:'')}}
function avMeu(){const p=pf();return p?{u:p.u.toUpperCase(),av:p.av}:null}
function avNet(P){const m={};for(const p of P)if(p.av)m[p.ci]={u:p.name,av:p.av};avSet(m)}
// abre a tela do perfil; vai(p) quando confirma, sai() quando desiste
function pfAbre(o,vai,sai){const de=state;state='perfil';LBKP.abre(Object.assign({cores:CHARS.map(c=>c.kart),nomes:KCOR},o),p=>{state=de;for(const k in pressed)pressed[k]=0;cv.focus();if(p){sfx('item');netName=p.u.toUpperCase();sel=o.fixo!=null?o.fixo:p.kart;vai(p)}else if(sai)sai()})}
function perfilStep(){chBg();for(const k of['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter','Escape'])if(hit(k))LBKP.nav(k)}
const campKey=()=>{const p=pf();return p?'lbk3-camp-'+p.u:'lbk-camp'};
`;
module.exports = (s, troca) => {
  s = troca(s, "'Campeonato salvo: '+CHARS[o.sel].n", "'Campeonato salvo: '+(pf()?pf().u.toUpperCase():CHARS[o.sel].n)");
  // sala: nome do jogador à esquerda, cor do kart à direita
  s = troca(s, "txt(p.ld?CHARS[p.sel].n:'carregando...'", "txt(p.ld?'KART '+KCOR[p.sel]:'carregando...'");
  s = troca(s, "p.name+' ('+CHARS[p.sel].n+')'", "p.name+' (KART '+KCOR[p.sel]+')'");
  s = s.replace(/CHARS\[((?:[^\[\]]|\[[^\]]*\])+)\]\.n\b/g, 'nomeDe($1)');
  s = troca(s, 'function kartModel(ch){', CODIGO + 'function kartModel(ch){');
  // passo da tela do perfil (o controle também anda nela)
  s = troca(s, "function step(dt){\n", "function step(dt){\n  if(state==='perfil'){time+=dt;perfilStep();musicTick();return}\n");
  s = troca(s, "b(1)&&(state==='pad'||", "b(1)&&(state==='perfil'||state==='pad'||");
  s = troca(s, "function resetGame(){if(state==='load'||state==='loading')return;", "function resetGame(){if(state==='load'||state==='loading')return;window.LBKP&&LBKP.fecha();");
  // campeonato: um salvo por usuário; perfil, avatar e kart depois da cilindrada
  s = troca(s, "function chSave(lite){try{CH?localStorage.setItem('lbk-camp',", "function chSave(lite){try{CH?localStorage.setItem(campKey(),");
  s = troca(s, ":localStorage.removeItem('lbk-camp')}", ":localStorage.setItem(campKey(),'null')}");
  s = troca(s, "JSON.parse(localStorage.getItem('lbk-camp')||'null')", "JSON.parse(localStorage.getItem(campKey())||(LBKP.primeiro()&&localStorage.getItem('lbk-camp'))||'null')");
  s = troca(s, "if(ccNext==='camp'){CHSEL=true;state='select'}", "if(ccNext==='camp'){pfAbre({titulo:'CAMPEONATO · SEU PILOTO E SEU KART',botao:'COMEÇAR O CAMPEONATO'},()=>{CHSEL=false;chNew()})}");
  s = troca(s, 'function chNew(){', 'function chNew(){avSet({[sel]:avMeu()});');
  s = troca(s, 'function chResume(o){', "function chResume(o){if(!pf()){pfAbre({titulo:'CONTINUAR O CAMPEONATO · SEU PILOTO',botao:'CONTINUAR',fixo:o.sel},()=>chResume(o));return}avSet({[o.sel]:avMeu()});");
  s = troca(s, "function newRace(net){\n", "function newRace(net){\n  if(net&&net.t==='start'&&NET)avNet(net.slots.filter(q=>q.pid>=0).map(q=>({...NET.players.find(p=>p.id===q.pid),ci:q.ci})));else avSet(CH?{[CH.sel]:avMeu()}:null);\n");
  s = troca(s, 'function selectScreen(){', "function selectScreen(){avNet(NET?[...NET.players].sort((a,b)=>(a.id===NET.myId)-(b.id===NET.myId)).map(p=>({...p,ci:p.sel})):[]);");
  s = troca(s, "'CAMPEONATO · ESCOLHA O PILOTO':'ESCOLHA O PILOTO'", "'CAMPEONATO · ESCOLHA O PILOTO':NET?'ESCOLHA O KART':'ESCOLHA O PILOTO'");
  s = troca(s, "const w=CHARS[i].d.split(' ')", "const w=(AVS[i]?'Kart '+KCOR[i].toLowerCase():CHARS[i].d).split(' ')");
  // online: precisa do perfil para entrar; o avatar vai junto com o nome
  s = troca(s, "if(!netName){NP='name';NETIN='name';netBuf=''}else NP='menu'}\n", "NP='menu';if(!pf())pfAbre({titulo:'ONLINE · SEU PILOTO E SEU KART',botao:'ENTRAR NO ONLINE'},()=>{},()=>{state='title'});else{netName=pf().u.toUpperCase();sel=pf().kart}}\n");
  s = troca(s, "if(!netName){NP='name';NETIN='name';netBuf='';netAutoJ=q}else netJoin(q)", "if(!pf())pfAbre({titulo:'ONLINE · SEU PILOTO E SEU KART',botao:'ENTRAR NA SALA'},()=>netJoin(q),()=>{state='title'});else{netName=pf().u.toUpperCase();sel=pf().kart;netJoin(q)}");
  s = troca(s, "n:'TROCAR MEU NOME'", "n:'MEU PILOTO E KART'");
  s = troca(s, "else if(it.k==='name'){NP='name';NETIN='name';netBuf=netName}", "else if(it.k==='name'){pfAbre({titulo:'SEU PILOTO E SEU KART',botao:'SALVAR'},()=>{})}");
  s = troca(s, "localStorage.getItem('lbk-nome')||''", "(pf()?pf().u.toUpperCase():'')");
  s = troca(s, 'players:[{id:0,name:netName,sel,ld:1}]', 'players:[{id:0,name:netName,av:(avMeu()||{}).av,sel,ld:1}]');
  s = troca(s, 'p:NET.players.map(p=>({id:p.id,name:p.name,', 'p:NET.players.map(p=>({id:p.id,name:p.name,av:p.av,');
  s = troca(s, "c.send({t:'hello',name:netName,sel})", "c.send({t:'hello',name:netName,av:(avMeu()||{}).av,sel})");
  // nome repetido na mesma sala ganha um número; avatar que chega pela rede é conferido
  s = troca(s, "const p={id:c.pid,name:String(d.name||'AMIGO').slice(0,12),sel:d.sel|0,ld:0};", "const p={id:c.pid,name:String(d.name||'AMIGO').slice(0,12),av:LBKP.limpaAv(d.av),sel:(d.sel|0)&7,ld:0};for(let n=2,b=p.name.slice(0,10);NET.players.some(q=>q.id!==p.id&&q.name===p.name);n++)p.name=b+' '+n;");
  s = troca(s, "if(d.t==='players'){NET.players=d.p;", "if(d.t==='players'){NET.players=d.p.map(p=>({...p,av:p.av?LBKP.limpaAv(p.av):null}));");
  // histórico de cada usuário, base para o ranking
  s = troca(s, "if(CH&&!NET)chScore()}", "if((CH||NET)&&!QL&&window.LBKP)LBKP.historico({m:CH&&!NET?'campeonato':'online',c:CI,cc,p:PL.dq?0:results.findIndex(r=>r.me)+1,t:PL.fin||null,k:PL.ci});if(CH&&!NET)chScore()}");
  return s;
};
