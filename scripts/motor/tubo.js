// Base de pista abaixo do chão (túnel, galeria, tubo, vala), usada pela pista 24 e pronta para outras: CIR.tubo.
//   CIR.tubo = { alt: [altura da pista em relação ao chão, em decímetros, a cada 4 m; negativo = abaixo do chão],
//                tr:  [[de, até, { r, mat, agua, aberto, luz, cena, berco }], ...] }   (metros ao longo da pista)
// Aqui ficam só os remendos do jogo.js (altura, chão ao lado da vala, câmera, luz); o desenho é tubo.js, na raiz.
// A pista precisa ter `hump` (pode ser uma lombada de altura zero) para o motor separar o chão da altura da pista.
module.exports = (s, troca) => {
  // altura: vem medida a cada 4 m, como na pista aérea, e pode ser negativa
  s = troca(s, 'const humpAt=s=>{', 'const humpAt=s=>{if(CIR.tubo){const A=CIR.tubo.alt,n=A.length,q=(((s%L)+L)%L)/4,i=Math.floor(q)%n,f=q-Math.floor(q);return(A[i]*(1-f)+A[(i+1)%n]*f)/10}');
  // fora do asfalto de um trecho rebaixado, e em cima de todo trecho fechado, o chão é o de cima (calçada, prédios, postes, ruas, gente)
  s = troca(s, 'const elo=(x,y)=>{', 'const tuboFech=s=>{if(!CIR.tubo)return false;s=((s%L)+L)%L;for(const q of CIR.tubo.tr)if(s>=q[0]&&s<q[1])return !q[2].aberto;return false};\nconst elo=(x,y)=>{');
  s = troca(s, 'if(h>.03&&(p.d>DKR[p.i]+.4||p.d<-DKL[p.i]-.4))return HMP?e-h:0}', 'if(h>.03&&(p.d>DKR[p.i]+.4||p.d<-DKL[p.i]-.4))return HMP?e-h:0;if(HMP&&h<-.03&&(Math.abs(p.d)>HWA[p.i]+.5||tuboFech(p.s)))return e-h}');
  return s;
};
