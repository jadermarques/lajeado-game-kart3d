// Trilha do circuito 21 (Parque do Engenho): chamamé leve em ré maior, 118 bpm, composição original.
// Forma de 32 compassos: A (flauta sobre marimba, gotas de água) · B (gaita e violão) · A dobrada · B cheio. A marimba gira sem parar, como a roda.
const PG21={cA:[[50,54,57],[47,50,54],[43,47,50],[45,49,52]],bA:[38,35,31,33],
  cB:[[43,47,50],[50,54,57],[45,49,52],[47,50,54],[43,47,50],[50,54,57],[45,49,55],[50,54,57]],bB:[31,38,33,35,31,38,33,38],
  A:[[[0,78,3],[3,81,3],[6,86,6],[12,85,2],[14,83,2]],
     [[0,81,4],[4,78,2],[6,74,6],[12,76,2],[14,78,2]],
     [[0,79,3],[3,83,3],[6,86,4],[10,83,2],[12,79,4]],
     [[0,76,3],[3,79,3],[6,81,8]],
     [[0,78,3],[3,81,3],[6,88,4],[10,86,2],[12,85,2],[14,86,2]],
     [[0,83,4],[4,81,2],[6,78,6],[12,81,2],[14,83,2]],
     [[0,86,3],[3,83,3],[6,79,4],[10,78,2],[12,76,4]],
     [[0,73,3],[3,76,3],[6,81,4],[10,79,2],[12,76,4]]],
  B:[[[0,83,4],[4,86,2],[6,91,6],[12,90,2],[14,88,2]],
     [[0,86,4],[4,81,2],[6,78,6],[12,81,4]],
     [[0,85,3],[3,88,3],[6,93,4],[10,91,2],[12,88,4]],
     [[0,90,3],[3,86,3],[6,83,8]],
     [[0,83,2],[2,86,2],[4,91,2],[6,95,4],[10,93,2],[12,91,4]],
     [[0,90,4],[4,86,2],[6,81,6],[12,78,2],[14,81,2]],
     [[0,79,3],[3,76,3],[6,85,4],[10,88,2],[12,85,4]],
     [[0,86,10]]]};
function stEngenho(T,s,t,sp){const j=s%512,bar=j>>4,i=j&15,sec=bar>>3,b8=bar%8,B=sec&1,hot=sec===3||MU.press,tp=MU.tp,ch=B?PG21.cB[b8]:PG21.cA[b8%4],bs=(B?PG21.bB[b8]:PG21.bA[b8%4])+tp,vira=b8===7&&i>=12;
  // percussão de madeira e chocalho: bumbo no 3+3+2, sem prato pesado
  if(vira)mTom(t,[200,180,160,140][i-12],.16,.1);
  else{if(i===0||i===6||i===12&&(B||hot))mKick(t,i===0?.24:.15);if(i===4||i===12)mSnare(t,hot?.11:.06);if(hot&&(i===4||i===12))mClap(t,.05)}
  mNoise(t,i%2?.014:.03,8200,i%4===2?.06:.025);if(b8===0&&i===0&&bar)mNoise(t,.06,3600,.6,2);
  // baixo 3+3+2
  if(i===0)mNote(bs+12,t,sp*5,'tri',.15,{sus:.5});if(i===6||i===10)mNote(bs+(i===6?19:12),t,sp*3,'tri',.11,{sus:.5});
  // marimba em roda: sobe e desce o acorde
  const ord=[0,1,2,3,2,1][(i+bar*16)%6],nt=ord===3?ch[0]+12:ch[ord];if(i%2===0||hot)mMar(nt+12+tp,t,B?.07:.1);
  // violão no contratempo do refrão
  if(B&&(i===3||i===8||i===11||i===14))for(const m of ch)mNote(m+12+tp,t,sp*1.4,'p25',.022,{sus:.4,dec:.06,send:1});
  // gotas do moinho na parte A
  if(!B&&b8%2===1&&(i===9||i===12||i===15))mNote(98+[0,4,-3][(i/3)%3|0]+tp,t,sp*.5,'tri',.022,{sus:.1,dec:.05,send:1});
  for(const [st,m,h] of (B?PG21.B:PG21.A)[b8])if(st===i){
    mNote(m+tp,t,sp*h*.94,B?'p25':'tri',B?.06:.12,{sus:.65,dec:.08,send:1,vib:1});
    if(sec===2||hot)mNote(m-12+tp,t,sp*h*.85,'tri',.055,{sus:.55,send:1})}}

MTRS.push({n:'PARQUE DO ENGENHO',bpm:118,k:62,b:38,step:stEngenho,p:'0M 9m 5M 7M',L:'4 - - 7 - - 12 - - - - - 11 - 9 -|7 - - - 4 - 0 - - - - - 2 - 4 -|5 - - 9 - - 12 - - - 9 - 5 - - -|2 - - 5 - - 7 - - - - - . . . .'});
