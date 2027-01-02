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
  // água dentro do tubo (trecho com `agua`): segura um pouco o kart, respinga e avisa o jogador uma vez por volta
  s = troca(s, 'const elo=(x,y)=>{', `function tuboAgua(k,vm0,dt){if(k.hz>0){return}const S=((k.s%L)+L)%L;let a=0;for(const q of CIR.tubo.tr)if(q[2].agua&&S>=q[0]+6&&S<q[1]-6)a=q[2].agua;if(!a){k.tba=0;return}
  const u=Math.abs(k.v)/vm0;k.v-=Math.sign(k.v)*Math.min(1,a/.16)*u*u*2.1*dt;if(!k.tba){k.tba=1;if(Math.abs(k.v)>5){splash(k,1);if(k===PL){sfx('agua');msg='ÁGUA NA TUBULAÇÃO';msgT=1.4}}}else if(Math.abs(k.v)>6&&Math.random()<dt*9)splash(k,1,.3)}
const elo=(x,y)=>{`);
  s = troca(s, '} // BR-386: até 180 km/h', '} // BR-386: até 180 km/h\n  if(CIR.tubo)tuboAgua(k,vmax0,dt);');
  // eco do motor dentro do tubo: uma volta de atraso que abre conforme a câmera entra (window.LBKTUBO.k)
  s = troca(s, 'engG.connect(AC.destination);', 'engG.connect(AC.destination);try{const d=AC.createDelay(.5),fb=AC.createGain(),w=AC.createGain();d.delayTime.value=.085;fb.gain.value=.4;w.gain.value=0;engG.connect(d);d.connect(fb);fb.connect(d);d.connect(w);w.connect(AC.destination);window.LBKECO=w}catch(e){}');
  s = troca(s, 'function engine(){if(!AC||!engG)return;', 'function engine(){if(!AC||!engG)return;if(window.LBKECO)LBKECO.gain.value=window.LBKTUBO&&CIR&&CIR.tubo?LBKTUBO.k*.75:0;');
  return s;
};
