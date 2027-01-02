// Trilha do circuito 8 (GP Lajeado): pop eletrônico em dó maior, 128 bpm, composição original.
// Parte A (8 compassos): o refrão no timbre de "pluck"; parte B (8): refrão uma oitava acima com acordes cheios.
const GP8M={n:'GP LAJEADO',bpm:128,
  ch:[[48,52,55],[43,47,50],[45,48,52],[41,45,48]],bs:[36,31,33,29],
  A:[[[0,76,2],[2,76,2],[4,79,3],[7,76,3],[10,74,2],[12,72,4]],
     [[0,74,2],[2,74,2],[4,79,3],[7,74,3],[10,71,2],[12,74,4]],
     [[0,72,2],[2,72,2],[4,76,3],[7,81,3],[10,79,2],[12,76,4]],
     [[0,77,2],[2,76,2],[4,74,2],[6,72,2],[8,74,3],[12,79,4]]],
  A8:[[0,81,2],[2,79,2],[4,76,2],[6,74,2],[8,72,2],[10,74,2],[12,76,2],[14,79,2]],
  B:[[[0,79,2],[2,84,2],[4,88,3],[7,86,3],[10,84,2],[12,79,4]],
     [[0,79,2],[2,83,2],[4,86,3],[7,83,3],[10,81,2],[12,79,4]],
     [[0,81,2],[2,84,2],[4,88,3],[7,86,3],[10,84,2],[12,81,4]],
     [[0,84,2],[2,81,2],[4,77,2],[6,81,2],[8,84,4],[12,86,2],[14,88,2]]],
  B8:[[0,86,2],[2,86,2],[4,83,2],[6,86,2],[8,91,8]]};
function stGP(T,s,t,sp){const j=s%256,bar=j>>4,i=j&15,sec=bar>>3,b8=bar%8,c=b8===7?(i<8?3:1):bar%4,tp=MU.tp,ch=GP8M.ch[c],bs=GP8M.bs[c]+tp,hot=sec===1||MU.press;
  // bateria: bumbo nos quatro tempos, palma no 2 e no 4, chimbal no contratempo; rufo no fim de cada parte
  const rufo=b8===7&&(sec===0||i>=8);
  if(rufo){if(i<8?i%2===0:true)mSnare(t,.1+i*.012)}else{if(i%4===0)mKick(t,hot?.3:.24);if(i===4||i===12)mClap(t,hot?.2:.14)}
  if(i%4===2)mNoise(t,hot?.07:.05,7000,.05);else if(hot&&!rufo)mNoise(t,.025,8500,.016);
  if(b8===0&&i===0&&bar)mNoise(t,.12,3000,.5,2);
  // baixo: no contratempo na parte A, pulsando em oitavas na parte B
  if(!rufo){if(hot){if(i%4===2)mNote(bs+12,t,sp*1.6,'saw',.075,{lp:1100,sus:.6});else if(i%4===3)mNote(bs,t,sp*.9,'saw',.065,{lp:900,sus:.5})}else if(i%4===2)mNote(bs,t,sp*1.7,'saw',.07,{lp:800,sus:.6})}
  // acordes: arpejo leve na A, golpes sincopados e cheios na B
  if(hot){if([0,3,6,10,12].includes(i)&&!rufo)for(const m of ch)mNote(m+12+tp,t,sp*(i===12?3:1.6),'acc',.04,{sus:.5,dec:.07,send:1})}
  else if(i%2===0)mNote(ch[(i>>1)%3]+24+tp,t,sp*.9,'p12',.035,{sus:.2,dec:.04,send:1});
  // refrão
  const L=sec?(b8===7?GP8M.B8:GP8M.B[bar%4]):(b8===7?GP8M.A8:GP8M.A[bar%4]);
  for(const [st,m,h] of L)if(st===i){mNote(m+tp,t,sp*h*.92,sec?'p50':'p25',sec?.1:.11,{sus:.55,dec:.08,send:1,vib:1});if(sec)mNote(m-12+tp,t,sp*h*.92,'saw',.03,{lp:2400,sus:.5})}}

MTRS.push({n:'GP LAJEADO',bpm:128,k:60,b:36,step:stGP,p:'0M 7M 9m 5M',L:'4 . 4 . 7 - - 4 - - 2 . 0 - - -|2 . 2 . 7 - - 2 - - -1 . 2 - - -|0 . 0 . 4 - - 9 - - 7 . 4 - - -|5 . 4 . 2 . 0 . 2 - - . 7 - - -'});
