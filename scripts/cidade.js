// Recordes da cidade: avisa ../recordes.js a cada volta e a cada chegada que também contam para o recorde do aparelho
// (corrida, campeonato e online). O contra o relógio fica de fora, como já ficava dos recordes.
module.exports = (s, troca) => {
  s = troca(s, 'function recLap(t){', "function recLap(t){if(window.LBKREC)LBKREC.marca(recK,'v',t);");
  s = troca(s, 't=PL.fin;if(!t)return;', "t=PL.fin;if(!t)return;if(window.LBKREC)LBKREC.marca(recK,'c',t);");
  return s;
};
