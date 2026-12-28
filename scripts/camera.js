// Só no Kart 3D (revisão de 28 dez 2026): a câmera não entra mais nos prédios.
// Encostado no muro, logo depois de uma esquina, a parede ficava entre a câmera e o kart e a tela apagava.
// Se há parede no caminho, a câmera chega para a frente dela; depois volta devagar.
module.exports = (s, troca) => {
  s = troca(s, 'cam.x=PL.x-CAMD*Math.cos(cam.a);cam.y=PL.y-CAMD*Math.sin(cam.a)}', 'const cd=camLivre();camD=cd<camD?cd:Math.min(cd,camD+3*dt);cam.x=PL.x-camD*Math.cos(cam.a);cam.y=PL.y-camD*Math.sin(cam.a)}');
  // tr = painel transparente do shopping; ln = trave da Ponte de Ferro (o kart passa por baixo)
  s = troca(s, 'function updCam(dt){', `let camD=CAMD;
function camLivre(){const M=.7,R=CAMD+M,ax=PL.x,ay=PL.y,bx=-Math.cos(cam.a)*R,by=-Math.sin(cam.a)*R;let u=1;
  for(const f of FAC){if(f.tr||f.ln||f.zb>2||f.zt<1.5)continue;const px=f.x1-ax,py=f.y1-ay;if(px*px+py*py>10000)continue;const qx=f.x2-f.x1,qy=f.y2-f.y1,D=bx*qy-by*qx;if(Math.abs(D)<1e-6)continue;
    const t=(px*qy-py*qx)/D,v=(px*by-py*bx)/D;if(t>0&&t<u&&v>=0&&v<=1)u=t}
  return u<1?Math.max(1.6,u*R-M):CAMD}
function updCam(dt){`);
  return s;
};
