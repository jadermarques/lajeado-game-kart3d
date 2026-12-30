// Trilha do circuito 9 (Hora do Rush): eletrônico em lá menor, 138 bpm, composição original. Agitada e um pouco tensa:
// baixo pulsando em semicolcheias, acorde de mi maior no fim de cada volta da harmonia e duas "buzinadas" por parte.
// Parte A (8 compassos): o tema curto e picado; parte B (8): tema cantado uma oitava acima, com o tema picado baixinho por baixo.
const RUSH9M={ch:[[45,48,52],[45,48,52],[41,45,48],[43,47,50],[45,48,52],[48,52,55],[41,45,48],[40,44,47]],bs:[33,33,29,31,33,36,29,28],
  A:[[[0,69,2],[3,72,2],[6,76,2],[8,74,2],[10,72,2],[12,71,2],[14,72,2]],
     [[0,69,2],[3,72,2],[6,76,2],[8,79,3],[11,76,2],[14,74,2]],
     [[0,77,2],[3,76,2],[6,72,2],[8,69,3],[12,72,2],[14,74,2]],
     [[0,74,2],[3,71,2],[6,74,2],[8,79,3],[12,77,2]],
     [[0,69,2],[3,72,2],[6,76,2],[8,74,2],[10,72,2],[12,71,2],[14,72,2]],
     [[0,72,2],[3,76,2],[6,79,2],[8,84,3],[11,79,2],[14,76,2]],
     [[0,81,2],[2,79,2],[4,77,2],[6,76,2],[8,77,3],[12,76,2],[14,74,2]],
     [[0,76,3],[4,80,3],[8,83,4]]],
  B:[[[0,81,6],[6,84,2],[8,83,4],[12,81,4]],
     [[0,76,6],[8,79,4],[12,81,4]],
     [[0,84,6],[6,81,2],[8,77,8]],
     [[0,83,6],[6,79,2],[8,74,4]],
     [[0,81,6],[6,84,2],[8,88,4],[12,86,4]],
     [[0,84,6],[8,88,4],[12,91,4]],
     [[0,89,4],[4,88,4],[8,86,4],[12,84,4]],
     [[0,83,8],[8,80,4]]]};
function stRush(T,s,t,sp){const j=s%256,bar=j>>4,i=j&15,sec=bar>>3,b8=bar%8,tp=MU.tp,ch=RUSH9M.ch[b8],bs=RUSH9M.bs[b8]+tp,hot=sec===1||MU.press,vira=b8===7&&i>=8;
  // bateria: bumbo nos quatro tempos, caixa no 2 e no 4, chimbal em semicolcheias com acento no contratempo; virada de tambores no fim da parte
  if(vira){mTom(t,[196,196,165,165,147,147,110,110][i-8],.16,.16);if(i>=12)mSnare(t,.08+(i-12)*.03)}
  else{if(i%4===0)mKick(t,hot?.3:.26);if(i===4||i===12)mSnare(t,hot?.17:.13)}
  mNoise(t,i%4===2?(hot?.075:.055):.022,i%4===2?7000:9000,i%4===2?.045:.014);
  if(b8===0&&i===0&&bar)mNoise(t,.11,2500,.5,2);
  // baixo: pulso contínuo, com a oitava nos contratempos; é ele que dá a pressa
  if(!vira){const o=[0,0,12,0,0,12,0,12,0,0,12,0,0,12,7,12][i];mNote(bs+o,t,sp*.85,'saw',o?.05:.07,{lp:hot?1100:800,sus:.5})}
  // acordes: golpes curtos fora do tempo; na parte B, uma cama longa por compasso
  if([3,6,11,14].includes(i)&&!vira)for(const m of ch)mNote(m+12+tp,t,sp*1.1,'acc',hot?.036:.028,{sus:.4,dec:.05,send:1});
  if(sec&&i===0)for(const m of ch)oNote(m+12+tp,t,sp*15,.028,{lp:1700,at:.15,dt:9,send:1});
  // buzinadas: duas notas juntas, curtas, no fim do quarto e do oitavo compasso
  if((b8===3||b8===7)&&(i===14||i===15)){const [a,b]=b8===3?[67,71]:[68,71];mNote(a+tp,t,sp*.8,'square',.045,{lp:2200,sus:.9});mNote(b+tp,t,sp*.8,'square',.045,{lp:2200,sus:.9})}
  // tema
  for(const [st,m,h] of RUSH9M.A[b8])if(st===i)mNote(m+tp,t,sp*h*.8,sec?'p12':'p25',sec?.04:.1,{sus:.4,dec:.06,send:1});
  if(sec)for(const [st,m,h] of RUSH9M.B[b8])if(st===i){mNote(m+tp,t,sp*h*.94,'p50',.095,{sus:.6,dec:.08,send:1,vib:1});mNote(m-12+tp,t,sp*h*.94,'saw',.028,{lp:2400,sus:.5})}}
MTRS.push({n:'HORA DO RUSH',bpm:138,k:57,b:33,step:stRush,p:'0m 0m 8M 10M',L:'12 - . 15 - . 19 - 17 - 15 - 14 - 15 -|12 - . 15 - . 19 - 22 - - 19 - . 17 -|20 - . 19 - . 15 - 12 - - . 15 - 17 -|17 - . 14 - . 17 - 22 - - . 20 - . .'});
