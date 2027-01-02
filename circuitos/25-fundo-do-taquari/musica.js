// Trilha do circuito 25 (Fundo do Taquari): tema de mergulho em ré menor, 122 bpm, composição original.
// Forma de 32 compassos: A (melodia que ondula sobre um arpejo de bolhas) · B (refrão que sobe à tona) · A dobrada · B cheio.
// Bolhas (notas curtas de seno que sobem) em todo compasso par e um sopro de água a cada 8 compassos.
const PG25={cA:[[50,53,57],[46,50,53],[53,57,60],[48,52,55]],bA:[26,22,29,24],
  cB:[[43,46,50],[50,53,57],[46,50,53],[48,52,55],[43,46,50],[45,49,52],[50,53,57],[50,53,57]],bB:[31,26,22,24,31,33,26,26],
  A:[[[0,74,3],[3,77,3],[6,81,4],[10,79,2],[12,77,4]],
     [[0,77,4],[4,74,2],[6,70,6],[12,74,2],[14,77,2]],
     [[0,81,3],[3,84,3],[6,81,4],[10,77,2],[12,76,4]],
     [[0,79,4],[4,76,4],[8,72,8]],
     [[0,74,3],[3,77,3],[6,81,4],[10,84,2],[12,86,4]],
     [[0,89,6],[6,86,2],[8,82,4],[12,81,4]],
     [[0,84,3],[3,81,3],[6,77,4],[10,81,2],[12,84,4]],
     [[0,79,3],[3,76,3],[6,79,10]]],
  B:[[[0,82,4],[4,79,2],[6,74,4],[10,79,2],[12,82,4]],
     [[0,86,4],[4,81,2],[6,77,4],[10,81,2],[12,86,4]],
     [[0,89,3],[3,86,3],[6,82,4],[10,86,2],[12,89,4]],
     [[0,88,6],[6,84,2],[8,79,8]],
     [[0,91,2],[2,86,2],[4,82,4],[8,86,2],[10,91,2],[12,94,4]],
     [[0,93,2],[2,88,2],[4,85,4],[8,88,2],[10,93,2],[12,97,4]],
     [[0,98,4],[4,93,2],[6,89,4],[10,86,2],[12,81,4]],
     [[0,86,12]]]};
function stFundo(T,s,t,sp){const j=s%512,bar=j>>4,i=j&15,sec=bar>>3,b8=bar%8,B=sec&1,hot=sec===3||MU.press,tp=MU.tp,ch=B?PG25.cB[b8]:PG25.cA[b8%4],bs=(B?PG25.bB[b8]:PG25.bA[b8%4])+tp,vira=b8===7&&i>=12;
  // bateria: bumbo macio e sincopado na parte A, quatro tempos no refrão; caixa no 2 e no 4; prato aberto só no refrão
  if(vira)mTom(t,[120,150,190,240][i-12],.15,.1);
  else{if(i===0||i===10||(B||hot)&&(i===4||i===8||i===12)||!B&&i===7)mKick(t,i===0?.24:.15);if(i===4||i===12)mSnare(t,hot?.1:.06);if(hot&&i===12)mClap(t,.045)}
  mNoise(t,i%4===2?.028:.01,B?9500:6500,i%4===2?.06:.02);
  // água: sopro grave na entrada de cada parte e chiado que sobe antes da virada
  if(b8===0&&i===0)mNoise(t,.055,900,1.3,3);if(b8===7&&i===6)mNoise(t,.03,4200,.9,2);
  // baixo redondo, que escorrega da tônica para a quinta
  if(i===0)mNote(bs+12,t,sp*5.5,'sine',.2,{sus:.7});if(i===6)mNote(bs+19,t,sp*1.8,'tri',.1,{sus:.4});if(i===10)mNote(bs+12,t,sp*3.4,'sine',.16,{sus:.6});if(hot&&i===14)mNote(bs+24,t,sp*1.2,'tri',.08,{sus:.4});
  // arpejo de bolhas: sobe e desce devagar, com eco
  {const o=[0,2,1,3,2,4,3,5][(i+(bar&1)*3)%8],nt=ch[o%3]+12*(o/3|0);if(i%2===0||hot)mNote(nt+24+tp,t,sp*.7,'sine',B?.034:.028,{sus:.2,dec:.05,send:1})}
  // bolhas soltas: três notas curtas que sobem, nos compassos pares
  if(b8%2===1&&(i===9||i===11||i===13))mNote(ch[(i-9)/2|0]+48+tp,t,sp*.35,'sine',.03,{sus:.05,dec:.04,send:1});
  // cama de acorde
  if(i===0)for(const m of ch)mNote(m+12+tp,t,sp*15,'saw',.011,{sus:.8,dec:.3,send:1});
  for(const [st,m,h] of (B?PG25.B:PG25.A)[b8])if(st===i){
    mNote(m+tp,t,sp*h*.95,B?'saw':'tri',B?.048:.12,{sus:.7,dec:.08,send:1,vib:1});
    if(sec===2||hot)mNote(m-12+tp,t,sp*h*.85,'tri',.05,{sus:.55,send:1})}}

MTRS.push({n:'FUNDO DO TAQUARI',bpm:122,k:62,b:38,step:stFundo,p:'0m 8M 3M 10M',L:'0 - - 3 - - 7 - - - 5 - 3 - - -|3 - - - 0 - -4 - - - - - 0 - 3 -|7 - - 10 - - 7 - - - 3 - 2 - - -|5 - - - 2 - - - -2 - - - - - - -'});
