// poças de lugar fixo (CIR.pocas = [[s, d, raio, menor cilindrada em que aparece], ...]), sem depender de chuva: dá para ver, frear e desviar.
// Devagar só espirra; rápido, o kart boia (mesma regra das poças do temporal)
// Roda depois da chuva e da tempestade, que criam as poças sorteadas.
module.exports = (s, troca) => {
  s = troca(s, 'if(CIR.pud)makePud()}', 'if(CIR.pud)makePud()}\n  if(CIR.pocas)PUD=CIR.pocas.filter(p=>cc>=(p[3]||0)).map(p=>{const q=ptAt(p[0],p[1]);return{s:p[0],d:p[1],r:p[2],k:1,x:q[0],y:q[1]}});');
  s = troca(s, 'if(TMPO&&hit&&!k.inP&&k.v>6)', 'if((TMPO||CIR.pocas)&&hit&&!k.inP&&k.v>6)');
  // os rivais leem a poça de longe e desviam para o lado livre (o do meio da pista), não para o muro
  s = troca(s, 'if(ds<30&&Math.abs(p.d-k.d)<p.r+1.5&&k.skill>.93)dodge+=(k.d>p.d?1:-1)*3.2', 'if(CIR.pocas){if(ds<75&&(p.d-k.d)*Math.sign(p.d)<p.r+1.4)dodge-=Math.sign(p.d)*3.6}else if(ds<30&&Math.abs(p.d-k.d)<p.r+1.5&&k.skill>.93)dodge+=(k.d>p.d?1:-1)*3.2');
  return s;
};
