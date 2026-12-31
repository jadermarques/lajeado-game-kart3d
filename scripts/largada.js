// Só no Kart 3D (pedido de Jader, 30 dez 2026): a música demorava a aparecer quando a corrida começava.
// Ela era escrita só 0,25 s à frente e parava durante a montagem da pista, que ocupa o computador inteiro.
// Agora a trilha da pista escolhida começa junto com a tela de montagem, escrita 10 s à frente, e segue sem recomeçar na contagem.
module.exports = (s, troca) => {
  s = troca(s, 'function musicTick(){', `function musAntes(ci){if(!AC||!mG||!music)return;musSetup(AC,mG);const w={key:'t'+ci,T:MTRK[ci]||MTRK[0],press:false};let h=0;const f=()=>{if(state!=='loading'||!music){clearInterval(h);return}musRun(AC,w,10)};f();h=setInterval(f,200)}
// trilha trocada com muita coisa já escrita à frente: a antiga se cala na saída dela e a nova ganha uma saída própria
function musCala(X){if(!MU.bus||MU.out!==mG||!(MU.t-X.currentTime>.3))return;const b=MU.bus,n=MU.send;b.gain.cancelScheduledValues(X.currentTime);b.gain.setTargetAtTime(0,X.currentTime,.03);setTimeout(()=>{b.disconnect();n.disconnect()},300);MU.ac=null;musSetup(X,mG)}
function musicTick(){`);
  s = troca(s, 'function musRun(X,w,ahead){if(w.key!==MU.key){', 'function musRun(X,w,ahead){if(w.key!==MU.key){musCala(X);');
  s = troca(s, 'if(MU.ac===X)return;MU.ac=X;MU.bus=X.createGain();', 'if(MU.ac===X)return;MU.ac=X;MU.out=out;MU.bus=X.createGain();');
  s = troca(s, 'musRun(AC,musWant(),.25)}', "musRun(AC,musWant(),state==='count'||state==='race'?.9:.25)}");
  s = troca(s, 'setTimeout(async()=>{await loadCircuit(ci);CH=null;newRace()', 'musAntes(ci);setTimeout(async()=>{await loadCircuit(ci);CH=null;newRace()');
  s = troca(s, 'setTimeout(async()=>{await loadCircuit(ci);go();', 'musAntes(ci);setTimeout(async()=>{await loadCircuit(ci);go();');
  s = troca(s, 'setTimeout(async()=>{await loadCircuit(ci);if(NET===N&&ncOn())', 'musAntes(ci);setTimeout(async()=>{await loadCircuit(ci);if(NET===N&&ncOn())');
  s = troca(s, "if(pick===LOADED){state='select';sfx('item');return}state='loading';", "if(pick===LOADED){state='select';sfx('item');return}state='loading';musAntes(pick);");
  // o navegador pode deixar o som suspenso (som ligado pelo controle, ou volta de outro programa): qualquer tecla acorda
  s = troca(s, 'function audioInit(){', "function audioInit(){if(AC&&AC.state!=='running'&&!document.hidden)try{AC.resume()}catch(e){}");
  return s;
};
