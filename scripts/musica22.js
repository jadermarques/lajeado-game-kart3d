// Trilha do circuito 22 (Parque dos Dick): xote de passeio em sol maior, 124 bpm, composição original.
// Forma de 32 compassos: A (assobio sobre violão, campainha de bicicleta) · B (gaita, a volta pelas ruas do centro) · A dobrada · B cheio.
const PG22={cA:[[43,47,50],[40,43,47],[48,52,55],[50,54,57]],bA:[31,28,36,38],
  cB:[[48,52,55],[43,47,50],[50,54,57],[40,43,47],[48,52,55],[43,47,50],[50,54,57],[43,47,50]],bB:[36,31,38,28,36,31,38,31],
  A:[[[0,79,2],[2,83,2],[4,86,4],[8,83,2],[10,86,2],[12,88,4]],
     [[0,86,3],[3,83,3],[6,79,6],[12,76,2],[14,79,2]],
     [[0,84,2],[2,88,2],[4,91,4],[8,88,2],[10,84,2],[12,88,4]],
     [[0,86,3],[3,81,3],[6,78,6],[12,81,2],[14,78,2]],
     [[0,79,2],[2,83,2],[4,86,4],[8,91,2],[10,90,2],[12,88,4]],
     [[0,88,3],[3,86,3],[6,83,6],[12,79,4]],
     [[0,84,3],[3,83,3],[6,81,4],[10,79,2],[12,76,4]],
     [[0,78,3],[3,81,3],[6,86,8]]],
  B:[[[0,88,4],[4,84,2],[6,79,6],[12,84,2],[14,88,2]],
     [[0,86,4],[4,83,2],[6,79,6],[12,83,4]],
     [[0,90,3],[3,86,3],[6,81,4],[10,86,2],[12,90,4]],
     [[0,91,3],[3,88,3],[6,83,8]],
     [[0,84,2],[2,88,2],[4,91,2],[6,96,4],[10,93,2],[12,91,4]],
     [[0,91,4],[4,86,2],[6,83,6],[12,79,2],[14,83,2]],
     [[0,81,3],[3,86,3],[6,90,4],[10,93,2],[12,90,4]],
     [[0,91,10]]]};
function stDick(T,s,t,sp){const j=s%512,bar=j>>4,i=j&15,sec=bar>>3,b8=bar%8,B=sec&1,hot=sec===3||MU.press,tp=MU.tp,ch=B?PG22.cB[b8]:PG22.cA[b8%4],bs=(B?PG22.bB[b8]:PG22.bA[b8%4])+tp,vira=b8===7&&i>=12;
  // zabumba e triângulo de xote: bumbo no 1 e no "e" do 2, aro no contratempo
  if(vira)mTom(t,[220,200,170,150][i-12],.15,.1);
  else{if(i===0||i===7||i===8&&hot)mKick(t,i===0?.24:.16);if(i===4||i===12)mSnare(t,hot?.1:.055);if(hot&&i===12)mClap(t,.05)}
  mNoise(t,[.03,.012,.02,.012][i%4],9500,i%4===0?.05:.02);
  // baixo saltitante: tônica, quinta, tônica, passagem
  if(i===0||i===8)mNote(bs+12,t,sp*3,'tri',.15,{sus:.5});if(i===6||i===14)mNote(bs+(i===6?19:17),t,sp*2,'tri',.1,{sus:.45});
  // violão batido no contratempo
  if(i===2||i===6||i===10||i===14||hot&&i===11)for(const m of ch)mNote(m+12+tp,t,sp*1.2,'p25',.02,{sus:.35,dec:.05,send:1});
  // marimba pontilhando o acorde na parte B
  if(B&&i%4===0)mMar(ch[(i>>2)%3]+24+tp,t,.06);
  // campainha de bicicleta: dois toques no começo de cada frase da parte A
  if(!B&&b8%4===3&&(i===12||i===14))mNote(103+tp,t,sp*.45,'tri',.02,{sus:.1,dec:.04,send:1});
  for(const [st,m,h] of (B?PG22.B:PG22.A)[b8])if(st===i){
    mNote(m+tp,t,sp*h*.92,B?'p25':'tri',B?.058:.12,{sus:.62,dec:.08,send:1,vib:1});
    if(sec===2||hot)mNote(m-12+tp,t,sp*h*.85,'tri',.05,{sus:.55,send:1})}}

MTRS.push({n:'PARQUE DOS DICK',bpm:124,k:67,b:43,step:stDick,p:'0M 9m 5M 7M',L:'0 - 4 - 7 - - - 4 - 7 - 9 - - -|7 - - 4 - - 0 - - - - - 9 - 0 -|5 - 9 - 12 - - - 9 - 5 - 9 - - -|7 - - 2 - - 11 - - - - - 2 - 11 -'});
