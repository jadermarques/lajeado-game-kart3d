// Só no Kart 3D (pedido de Jader, 27 dez 2026): o som da derrapagem era chiado fino (1,7 a 3,1 kHz).
// Agora é pneu cantando: um tom rouco de 450 a 650 Hz que treme, com borracha raspando em volta, tudo abaixo de ~1,6 kHz.
// E, com menos de 40% de saúde, a lataria solta bate e raspa conforme a velocidade.
module.exports = (s, troca) => {
  s = troca(s, "[[1750,9,1],[2350,12,.8],[3100,10,.45]]", "[[560,4,.8],[880,5,.7],[1250,4,.22]]");
  s = troca(s, 'bp.connect(g);g.connect(sqG)}sqG.connect(AC.destination);', `bp.connect(g);g.connect(sqG)}
    const F=(t,f,q)=>{const x=AC.createBiquadFilter();x.type=t;x.frequency.value=f;x.Q.value=q;return x},V=v=>{const x=AC.createGain();x.gain.value=v;return x},liga=(...a)=>a.reduce((p,q)=>(p.connect(q),q));
    liga(sqG,F('lowpass',1600,.5),AC.destination);
    // o canto do pneu: dois tons quase iguais, com a altura tremendo
    sqO=[1,1.27].map(m=>{const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=540*m;liga(src,F('lowpass',38,1),V(1500),o.detune);liga(o,F('bandpass',760,1.1),V(m>1?.13:.2),sqG);o.start();return o});
    // lataria solta: batidas irregulares de lata e de chapa grossa
    rtG=V(0);rtG.connect(AC.destination);const gt=V(0);gt.connect(rtG);for(const [f,q,v] of [[190,3,1.5],[430,9,1.5],[690,14,.9]])liga(src,F('bandpass',f,q),V(v),gt);
    for(const [f,v] of [[7.3,.5],[11.9,.5]]){const o=AC.createOscillator();o.type='square';o.frequency.value=f;liga(o,F('lowpass',45,.7),V(v),gt.gain);o.start()}`);
  s = troca(s, 'function engine(){', 'let sqO=null,rtG=null;\nfunction engine(){');
  s = troca(s, "(PL.sq||0)*.11:0,AC.currentTime,.04);", "(PL.sq||0)*.22:0,AC.currentTime,.05);if(sqO&&PL)sqO.forEach((o,i)=>o.frequency.setTargetAtTime((i?1.27:1)*(450+Math.min(200,Math.abs(PL.v)*5))*(1.06-.12*(PL.sq||0)),AC.currentTime,.08));if(rtG)rtG.gain.setTargetAtTime(on&&!paused&&state!=='count'&&PL&&!PL.dq?clamp((.4-(PL.sd??1))/.4,0,1)*(.35+.65*(PL.sq||0))*clamp(Math.abs(PL.v)/22,0,1)*.3:0,AC.currentTime,.08);");
  // o motor (e o pneu cantando) só era atualizado com a corrida andando: ficava preso na pausa e nos menus
  s = troca(s, "function musicTick(){if(!AC", "function musicTick(){engine();if(!AC");
  // tecla M também nas telas do online (menos quando se está digitando o código)
  s = troca(s, "function netStep(dt){time+=dt;", "function netStep(dt){time+=dt;if(!NETIN&&hit('KeyM')){music=!music;if(mG)mG.gain.value=music?MVOL:0}");
  return s;
};
