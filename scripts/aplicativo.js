// Só no Kart 3D (30 dez 2026): acertos para o jogo rodar também dentro do aplicativo de computador (pasta desktop/).
// No site nada muda. No aplicativo o endereço da página é kart://jogo/, que ninguém de fora consegue abrir:
// o link da sala online passa a apontar para o site, como o link de desafio do contra o relógio já fazia.
module.exports = (s, troca) => {
  s = troca(s, "function netLink(){return location.origin+location.pathname+'?sala='", "function netLink(){return(/^https?:$/.test(location.protocol)?location.origin+location.pathname:SITE)+'?sala='");
  return s;
};
