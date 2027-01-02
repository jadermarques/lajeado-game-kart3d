// Pontos de encaixe de um circuito no jogo. O circuito.js de cada pista chama estas funções em vez de procurar trechos do
// jogo: se as peças de scripts/motor mudarem por dentro, só este arquivo precisa acompanhar. Cada função recebe o texto do jogo e devolve
// o texto com a pista encaixada; se o ponto sumiu, para com erro em vez de montar um jogo pela metade.
const poe = (s, marca, antes, nome) => { const p = s.split(marca); if (p.length !== 2) throw Error(`encaixe "${nome}" não achado no jogo (${p.length - 1}x)`); return p[0] + antes + marca + p[1]; };
module.exports = {
  // código da pista: as medidas (const C23={...}) e a ficha (const CIRC23={n:'NOME',file:'data23.json',id:23,...};)
  codigo: (s, texto) => poe(s, 'const CIRCS=[', texto, 'codigo'),
  // entra no fim do menu. A posição vale recorde e link de desafio: pista nova nunca entra no meio (circuitos/ordem.json)
  lista(s, ficha) { const r = s.replace(/(CIRC5,CIRC6,CIRC7(?:,CIRC\d+)*)\];/, (m, l) => `${l},${ficha}];`); if (r === s) throw Error('encaixe "lista" não achado no jogo'); return r.replace(/Os (\d+) circuitos em ordem/, (m, n) => `Os ${+n + 1} circuitos em ordem`); },
  // alturas da rua em decímetros, uma a cada 20 m; chave = 'V' + id da pista
  relevo(s, chave, alturas) { const m = 'const RELEVOS={', p = s.split(m); if (p.length !== 2) throw Error('encaixe "relevo" não achado no jogo'); return p[0] + `${m}${chave}:${JSON.stringify(alturas)},` + p[1]; },
  // código que roda depois que as listas CIRCS, RELEVOS e PONTES3D existem (pontes da pista, por exemplo)
  tabelas: (s, texto) => poe(s, 'const curva3D=', texto + '\n', 'tabelas'),
  // trilha da pista (musica.js)
  musica: (s, texto) => poe(s, '//M7>', texto + '\n', 'musica')
};
