// Trilha do circuito 13 (GP da BR-386): hino de dia de corrida em mi menor, 150 bpm, composição original.
// Forma de 32 compassos: A (metais sobre galope) · B (refrão aberto) · A com a voz dobrada · B cheio, com tímpanos nas viradas.
const GP13={cA:[[52,55,59],[48,52,55],[55,59,62],[50,54,57],[52,55,59],[48,52,55],[45,48,52],[47,51,54]],bA:[40,36,43,38,40,36,33,35],
  cB:[[48,52,55],[50,54,57],[52,55,59],[55,59,62],[48,52,55],[50,54,57],[47,51,54],[52,55,59]],bB:[36,38,40,43,36,38,35,40],
  A:[[[0,76,3],[3,79,1],[4,83,4],[8,81,2],[10,79,2],[12,83,4]],
     [[0,84,3],[3,83,1],[4,79,4],[8,76,2],[10,79,2],[12,84,4]],
     [[0,86,3],[3,83,1],[4,79,4],[8,83,2],[10,86,2],[12,91,4]],
     [[0,90,4],[4,86,4],[8,81,2],[10,86,2],[12,90,2],[14,88,2]],
     [[0,88,6],[6,86,2],[8,83,4],[12,79,4]],
     [[0,84,6],[6,83,2],[8,79,4],[12,76,4]],
     [[0,81,2],[2,84,2],[4,88,4],[8,86,2],[10,84,2],[12,81,4]],
     [[0,83,4],[4,87,4],[8,90,3],[11,90,1],[12,95,4]]],
  B:[[[0,91,6],[6,88,2],[8,84,4],[12,88,4]],
     [[0,90,6],[6,86,2],[8,81,4],[12,86,4]],
     [[0,88,3],[3,86,3],[6,83,2],[8,88,3],[11,86,3],[14,83,2]],
     [[0,86,8],[8,83,2],[10,86,2],[12,91,4]],
     [[0,91,6],[6,88,2],[8,84,4],[12,88,4]],
     [[0,93,6],[6,90,2],[8,86,4],[12,90,4]],
     [[0,95,4],[4,93,2],[6,90,2],[8,87,4],[12,90,4]],
     [[0,88,12]]]};
function stGP386(T,s,t,sp){const j=s%512,bar=j>>4,i=j&15,sec=bar>>3,b8=bar%8,B=sec&1,hot=sec===3||MU.press,tp=MU.tp,ch=B?GP13.cB[b8]:GP13.cA[b8],bs=(B?GP13.bB[b8]:GP13.bA[b8])+tp,vira=b8===7&&i>=8;
  // bateria: galope na parte A, bumbo reto no refrão; tímpanos e rufo na virada
  if(vira){mTom(t,[98,98,123,123,147,147,196,196][i-8],.15,.2);mSnare(t,.05+(i-8)*.012)}
  else{if(B?i%4===0:i===0||i===6||i===8||hot&&i===14)mKick(t,hot?.27:.23);if(i===4||i===12){mSnare(t,hot?.18:.14);if(B)mClap(t,.07)}}
  mNoise(t,i%4===2?.05:i%2?.016:.028,8600,i%4===2?.045:.018);
  if(b8===0&&i===0){mNoise(t,.12,3000,.6,2);mTom(t,82,.13,.4)}
  // baixo: galope (colcheia e duas semicolcheias) na A, colcheias com oitava no refrão
  if(B?i%2===0:i%4!==1)mNote(bs+(B&&i%4===2?12:0),t,sp*(B?1.6:.9),'saw',.08,{lp:780,sus:.5});
  // cordas: acorde cheio a cada compasso; no refrão sobe uma oitava
  if(i===0)for(const m of ch)mNote(m+(B?12:0)+tp,t,sp*15.5,'tri',B?.036:.028,{sus:.85,dec:.2,send:1});
  if(hot&&i%2===0&&!vira)mNote(ch[(i>>1)%3]+24+tp,t,sp*.9,'p25',.022,{sus:.3,dec:.05,send:1});
  // metais: a melodia em serra filtrada; na volta e no refrão a voz aguda dobra por cima
  for(const [st,m,h] of (B?GP13.B:GP13.A)[b8])if(st===i){
    mNote(m-12+tp,t,sp*h*.94,'saw',B?.052:.048,{lp:B?3000:2500,sus:.7,dec:.1,send:1});
    mNote(m-5-12+tp,t,sp*h*.94,'saw',.026,{lp:2000,sus:.6});
    if(B||sec===2)mNote(m-(m>86?12:0)+tp,t,sp*h*.92,'p50',hot?.045:.036,{sus:.55,dec:.08,send:1,vib:1})}}

MTRS.push({n:'GP DA BR-386',bpm:150,k:64,b:40,step:stGP386,p:'0m 8M 3M 10M',L:'0 - - 3 7 - - - 5 - 3 - 7 - - -|8 - - 7 3 - - - 0 - 3 - 8 - - -|10 - - 7 3 - - - 7 - 10 - 15 - - -|14 - - - 10 - - - 5 - 10 - 14 - 12 -'});
