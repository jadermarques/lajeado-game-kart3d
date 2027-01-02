// Trilha do circuito 24 (Lajeado Subterrâneo): tema de túnel em ré menor, 138 bpm, composição original.
// Forma de 32 compassos: A (baixo que corre e pingos com eco) · B (refrão que sobe para a rua) · A com dobra · B cheio. Batida de cano na virada.
const PG24={cA:[[50,53,57],[46,50,53],[48,52,55],[45,49,52]],bA:[26,22,24,21],
  cB:[[53,57,60],[48,52,55],[50,53,57],[46,50,53],[53,57,60],[48,52,55],[45,49,52],[45,49,52]],bB:[29,24,26,22,29,24,21,21],
  A:[[[0,74,2],[3,77,1],[4,81,4],[10,79,2],[12,77,2],[14,74,2]],
     [[0,77,3],[3,74,1],[4,70,4],[10,74,2],[12,77,4]],
     [[0,76,2],[3,79,1],[4,84,4],[10,81,2],[12,79,2],[14,76,2]],
     [[0,81,4],[4,79,2],[6,76,2],[8,73,8]],
     [[0,74,2],[3,77,1],[4,81,4],[10,84,2],[12,86,4]],
     [[0,89,3],[3,86,1],[4,82,4],[10,81,2],[12,77,4]],
     [[0,84,2],[2,81,2],[4,79,4],[8,76,2],[10,79,2],[12,84,4]],
     [[0,85,6],[6,81,2],[8,76,8]]],
  B:[[[0,81,2],[2,84,2],[4,89,6],[10,86,2],[12,84,4]],
     [[0,88,4],[4,84,2],[6,79,4],[10,84,2],[12,88,4]],
     [[0,86,2],[2,89,2],[4,93,6],[10,89,2],[12,86,4]],
     [[0,86,4],[4,82,2],[6,77,6],[12,82,4]],
     [[0,81,2],[2,84,2],[4,89,4],[8,93,4],[12,96,4]],
     [[0,91,4],[4,88,2],[6,84,4],[10,88,2],[12,91,4]],
     [[0,88,3],[3,85,3],[6,81,4],[10,85,2],[12,88,4]],
     [[0,93,12]]]};
function stSubt(T,s,t,sp){const j=s%512,bar=j>>4,i=j&15,sec=bar>>3,b8=bar%8,B=sec&1,hot=sec===3||MU.press,tp=MU.tp,ch=B?PG24.cB[b8]:PG24.cA[b8%4],bs=(B?PG24.bB[b8]:PG24.bA[b8%4])+tp,vira=b8===7&&i>=12;
  // bateria: bumbo seco nos quatro tempos, caixa no 2 e no 4; na virada, batida de cano (tom metálico descendo)
  if(vira)mTom(t,[330,270,215,170][i-12],.16,.09);
  else{if(i%4===0||hot&&i===14)mKick(t,i===0?.26:.19);if(i===4||i===12)mSnare(t,hot?.12:.08);if((B||hot)&&i===12)mClap(t,.05)}
  mNoise(t,i%2?.03:.014,7600,i%4===2?.06:.025);
  // baixo corrido em colcheias, oitava de vez em quando: o motor dentro do tubo
  if(i%2===0)mNote(bs+12+(i===6||i===14?12:0),t,sp*1.7,'saw',.07,{sus:.45,dec:.06});if(hot&&i%4===3)mNote(bs+19,t,sp*.9,'tri',.07,{sus:.3});
  // pingos: notas curtas e agudas com eco, só na parte de baixo
  if(!B&&(i===3||i===9||i===14&&b8%2))mNote(ch[[2,0,1][(i+b8)%3]]+36+tp,t,sp*.5,'sine',.06,{sus:.12,dec:.05,send:1});
  // arpejo abafado
  {const o=[0,2,1,2,0,2,1,3][(i+(bar&1)*3)%8],nt=ch[o%3]+12*(o/3|0);if(i%2===1||B||hot)mNote(nt+12+tp,t,sp*.8,'p25',B?.042:.036,{sus:.3,dec:.05,send:1})}
  // cama de acorde e o ronco grave do começo de cada parte
  if(i===0)for(const m of ch)mNote(m+12+tp,t,sp*15,'saw',.016,{sus:.8,dec:.3,send:1});
  if(b8===0&&i===0)mNoise(t,.045,900,1.3,2);
  for(const [st,m,h] of (B?PG24.B:PG24.A)[b8])if(st===i){
    mNote(m+tp,t,sp*h*.95,B?'saw':'square',B?.085:.07,{sus:.75,dec:.1,send:1,vib:1});mNote(m+tp,t,sp*h*.95,'tri',.11,{sus:.75,dec:.1});
    if(sec===2||hot)mNote(m-12+tp,t,sp*h*.85,'tri',.05,{sus:.55,send:1})}}

MTRS.push({n:'LAJEADO SUBTERRÂNEO',bpm:138,k:62,b:38,step:stSubt,p:'0m 8M 10M 7M',L:'0 - - 3 7 - - - - - 5 - 3 - 0 -|3 - - 0 -4 - - - - - 0 - 3 - - -|2 - - 5 10 - - - - - 7 - 5 - 2 -|7 - - - 5 - 2 - -1 - - - - - - -'});
