// Trilha do circuito 11 (Minuano): milonga eletrônica em ré menor, 126 bpm, composição original. A batida 3+3+2 do violão gaúcho
// vai no baixo; a trilha engrossa com o temporal (TMPO, de tempestade.js): dedilhado no frio, bumbo e metais quando fecha o tempo.
const MINU={n:'MINUANO',bpm:126,
  ch:[[50,53,57],[46,50,53],[48,52,55],[45,49,52]],bs:[38,34,36,33],
  A:[[[0,69,3],[3,74,3],[6,77,2],[8,76,3],[11,74,1],[12,69,4]],
     [[0,70,3],[3,74,3],[6,77,2],[8,79,3],[11,77,1],[12,74,4]],
     [[0,72,3],[3,76,3],[6,79,2],[8,77,3],[11,76,1],[12,72,4]],
     [[0,73,3],[3,76,3],[6,81,2],[8,79,2],[10,77,2],[12,76,4]]],
  B:[[[0,86,4],[4,84,2],[6,81,4],[10,77,2],[12,81,4]],
     [[0,82,4],[4,81,2],[6,77,4],[10,74,2],[12,77,4]],
     [[0,79,3],[3,84,3],[6,88,4],[10,86,2],[12,84,4]],
     [[0,85,3],[3,81,3],[6,85,2],[8,88,8]]]};
function stMinu(T,s,t,sp){const j=s%256,bar=j>>4,i=j&15,sec=bar>>3,b4=bar%4,tp=MU.tp,ch=MINU.ch[b4],bs=MINU.bs[b4]+tp,W=typeof TMPO!=='undefined'&&TMPO&&CIR&&CIR.temp&&state!=='title'?TMPO.esc:.6,hot=sec===1||MU.press,forte=W>.55||MU.press;
  // dedilhado de milonga: baixo no 1, no 4 e no 7 (3+3+2), cordas no meio
  if(i===0||i===3||i===6||i===8||i===11||i===14)mNote(i===6||i===14?bs+7:bs,t,sp*(i===6||i===14?1.7:2.6),'saw',forte?.075:.06,{lp:forte?1100:750,sus:.5});
  if(i%2===0||i%8===3)mNote(ch[(i*5+bar)%3]+12+(i%4===2?12:0)+tp,t,sp*.95,'p12',.036,{sus:.18,dec:.05,send:1});
  // percussão: só um pulso no começo; com o tempo fechado, tambores graves e caixa
  if(i===0||forte&&(i===6||i===8))mKick(t,forte?.32:.2);if(W>.3&&(i===4||i===12))mClap(t,hot?.17:.12);
  if(forte&&b4===3&&i>=10)mSnare(t,.08+(i-10)*.025);if(i%4===2)mNoise(t,.045,7000,.04);else if(W>.3&&i%2===1)mNoise(t,.018,9000,.014);
  if(i===0&&bar%8===0&&bar)mNoise(t,.13,2600,.6,2);
  if(hot||forte)if(i===0||i===6||i===12&&sec)for(const m of ch)mNote(m+tp,t,sp*(i===0?5:3),'saw',.024,{lp:1500,sus:.6,send:1});
  for(const [st,m,h] of (sec?MINU.B:MINU.A)[b4])if(st===i){mNote(m+tp,t,sp*h*.93,sec?'p50':'p25',sec?.095:.1,{sus:.55,dec:.08,send:1,vib:1});if(sec&&forte)mNote(m-12+tp,t,sp*h*.93,'saw',.028,{lp:2200,sus:.5})}}
MTRS.push({n:'MINUANO',bpm:126,k:62,b:38,step:stMinu,p:'0m 8M 10M 7M',L:'7 - - 12 - - 15 - 14 - - 12 7 - - -|8 - - 12 - - 15 - 17 - - 15 12 - - -|10 - - 14 - - 17 - 15 - - 14 10 - - -|11 - - 14 - - 19 - 17 - 15 - 14 - - -'});
