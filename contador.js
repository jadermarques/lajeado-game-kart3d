// Conta as visitas ao site do jogo, por dia, num serviço externo gratuito (Abacus, abacus.jasoncameron.dev).
// Só envia "mais um": nada do jogador (nome, usuário, tempos). Só conta no site publicado, e uma falha não afeta o jogo.
// Os números aparecem em acessos.html.
(function(){
  var LBK_CONTA=window.LBK_CONTA={
    base:'https://abacus.jasoncameron.dev/',espaco:'lajeado-game-kart3d',inicio:'2026-12-30',
    // o dia vira à meia-noite de Lajeado, em qualquer aparelho
    dia:function(ms){return new Date((ms||Date.now())-3*3600e3).toISOString().slice(0,10)},
    pede:function(acao,chave){return fetch(this.base+acao+'/'+this.espaco+'/'+chave,{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',keepalive:acao==='hit'})}
  };
  if(window.LBK_SO_LE||location.hostname!=='jadermarques.github.io')return;
  function conta(){
    var d=LBK_CONTA.dia(),novo=false;
    // aparelho: uma vez por dia em cada navegador
    try{novo=localStorage.getItem('lbk3d-visita')!==d;if(novo)localStorage.setItem('lbk3d-visita',d)}catch(e){}
    ['total','visitas-'+d].concat(novo?['aparelhos-'+d]:[]).forEach(function(k){LBK_CONTA.pede('hit',k).catch(function(){})});
  }
  if(document.readyState==='complete')conta();else addEventListener('load',conta);
})();
