// Trânsito e pedestres do cenário: espaço entre veículos, rampa da RS-130 e altura de quem anda na calçada
module.exports = (s, troca) => {
  // BR-386: a distância conta a metade de cada veículo (antes um caminhão nascia por cima do carro da frente) e a faixa rápida é a da esquerda
  s = troca(s, 's+=BRV[n%BRV.length][0]+5+((n*37)%15);n++', 's+=(BRV[n%BRV.length][0]+BRV[(n+1)%BRV.length][0])/2+7+((n*37)%15);n++');
  s = troca(s, 'while(s<P.len-16)', 'while(s<P.len-22)');
  s = troca(s, '[[1.8,24],[-1.8,19]]', '[[1.8,19],[-1.8,24]]');
  // viaduto da RS-130: as rampas terminam na altura do chão de cada lado (antes a do oeste acabava 3,6 m no ar)
  s = troca(s, 'const H=t=>5.9*(1-smst(45,170,Math.abs(t-m)));', 'const H=t=>{const e=t<m?-3.2:2.4;return e+(5.9-e)*(1-smst(45,170,Math.abs(t-m)))};');
  s = troca(s, 'if(h<.3)continue;F(R.at', 'const z=R.at((t+A)/2,sd*(W+.2));if(R.E+h-elo(z[0],z[1])<.3)continue;F(R.at');
  // pedestres da noite: guarda a distância na pista, de onde sai a altura do chão
  s = troca(s, 'q.x=p[0];q.y=p[1];q.el=undefined', 'q.x=p[0];q.y=p[1];q.s=s;q.el=undefined');
  return s;
};
