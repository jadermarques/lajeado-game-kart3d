// Só no Kart 3D (pista 17, Da Lua ao Sol): a hora da corrida. LUK vai de 0 (madrugada, na largada) a 1 (primeiros raios de sol, na chegada)
// conforme o metro em que o kart do jogador está (tabela CIR.luar), então o amanhecer aparece no mesmo lugar para todo mundo.
// O escuro usa o que o jogo já tem para o entardecer (DUSK e NW), de trás para a frente: faróis, janelas acesas e postes.
// Depois da chegada a câmera se vira devagar para o nascente, porque na BR o sol fica às costas de quem pilota.
// O que se vê (céu, lua, sol, barcos, luzes) está em luar.js, na raiz, que lê window.LBKLUAR.k.
const CODIGO = `
// ---- da lua ao sol (circuitos/17-da-lua-ao-sol/luar.js)
let LUK=0;window.LBKLUAR={get k(){return LUK}};
function luarHora(){const T=CIR.luar;if(!PL||!(state==='race'||state==='done'||state==='result'))return 0;const s=PL.fin?1e9:PL.prog<0?0:PL.s;if(s<=T[0][0])return 0;for(let i=1;i<T.length;i++)if(s<T[i][0]){const a=T[i-1],b=T[i];return a[1]+(b[1]-a[1])*(s-a[0])/(b[0]-a[0])}return 1}
function luarPasso(){const k=luarHora();LUK=state==='race'&&Math.abs(k-LUK)<.02?LUK+(k-LUK)*.08:k;DUSK=LUK<.3?1:LUK>.72?-1:1-(LUK-.3)/.42;NW=DUSK<0?0:.62*clamp((DUSK-.2)/.5,0,1)}
`;
module.exports = (s, troca) => {
  s = troca(s, '// ---------------------------------------------------------------- recordes (guardados', CODIGO + '// ---------------------------------------------------------------- recordes (guardados');
  s = troca(s, 'if(CIR&&CIR.night){DUSK=1;NW=.62}else{', 'if(CIR&&CIR.luar)luarPasso();else if(CIR&&CIR.night){DUSK=1;NW=.62}else{', 2);
  s = troca(s, 'cam.a+=adiff(t,cam.a)*Math.min(1,(PL.spin>0?3:7)*dt);', 'if(CIR.luar&&PL.fin&&raceT-PL.fin>1.2)cam.a+=adiff(.47,cam.a)*Math.min(1,1.1*dt);else cam.a+=adiff(t,cam.a)*Math.min(1,(PL.spin>0?3:7)*dt);');
  return s;
};
