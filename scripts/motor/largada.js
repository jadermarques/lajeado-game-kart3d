// Só no Kart 3D (pedido de Jader, 30 dez 2026): a música demorava a aparecer quando a corrida começava.
// Ela era escrita só 0,25 s à frente e parava durante a montagem da pista, que ocupa o computador inteiro.
// Agora a trilha da pista escolhida começa junto com a tela de montagem, escrita 10 s à frente, e segue sem recomeçar na contagem.
// trilha trocada com muita coisa já escrita à frente: a antiga se cala na saída dela e a nova ganha uma saída própria
function musCala(X){if(!MU.bus||MU.out!==mG||!(MU.t-X.currentTime>.3))return;const b=MU.bus,n=MU.send;b.gain.cancelScheduledValues(X.currentTime);b.gain.setTargetAtTime(0,X.currentTime,.03);setTimeout(()=>{b.disconnect();n.disconnect()},300);MU.ac=null;musSetup(X,mG)}
function musicTick(){tpSom();engine();if(!AC||!mG||state==='load')return;musSetup(AC,mG);if(!music){MU.key='';return}musRun(AC,musWant(),state==='count'||state==='race'?.9:.25)}

