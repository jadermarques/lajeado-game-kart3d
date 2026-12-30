// Só no Kart 3D (30 dez 2026): qualidade automática de verdade no mundo 3D.
// Antes, com o 3D ligado, a medição do jogo era zerada a cada quadro (ela mede o desenho 2D, que não existe mais) e a
// qualidade "automática" nunca saía da ALTA. Agora quem mede é o mundo 3D (ajusta, em mundo.js), pelo tempo real entre
// os quadros; quando a nitidez já caiu até perto do piso e ainda pesa, ele chama R3D.baixa, que desce um degrau
// (ALTA, NORMAL, LEVE) e guarda a escolha, como o Kart 2D já fazia. Quem escolheu a qualidade na mão (Q ou Opções) não é mexido.
module.exports = (s, troca) => {
  s = troca(s, 'function qual(){', "if(window.R3D)R3D.baixa=function(){if(CFG.q>=0)return false;const q=qual();if(q===2)return false;AUTOQ=q===1?0:2;CFG.aq=[MODE,AUTOQ];saveCfg();LITE=false;setQ(AUTOQ);return true};\nfunction qual(){");
  return s;
};
