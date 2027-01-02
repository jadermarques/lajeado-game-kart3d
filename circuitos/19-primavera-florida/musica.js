// Trilha do circuito 19 (Primavera Florida): vaneira alegre em sol maior, 126 bpm, composição original.
// Forma de 32 compassos: A (flauta) · B (refrão com gaita) · A com a flauta dobrada · B cheio. O baixo marca o balanço 3+3+2 da vaneira.
const PV19={cA:[[55,59,62],[57,60,64],[54,57,62],[55,59,62]],bA:[31,33,38,31],
  cB:[[55,60,64],[55,59,62],[54,57,62],[55,59,64],[55,60,64],[55,59,62],[54,57,62],[55,59,62]],bB:[36,31,38,28,36,31,38,31],
  A:[[[0,79,2],[2,83,2],[4,86,3],[8,83,2],[10,86,2],[12,88,3]],
     [[0,84,3],[3,83,3],[6,81,4],[12,76,2],[14,78,2]],
     [[0,81,2],[2,78,2],[4,81,3],[8,84,2],[10,83,2],[12,81,3]],
     [[0,83,3],[3,81,3],[6,79,6]],
     [[0,79,2],[2,83,2],[4,86,3],[8,88,2],[10,86,2],[12,91,3]],
     [[0,88,3],[3,86,3],[6,84,4],[12,81,2],[14,83,2]],
     [[0,84,2],[2,81,2],[4,78,3],[8,81,2],[10,84,2],[12,86,3]],
     [[0,83,3],[3,86,3],[6,79,6]]],
  B:[[[0,88,3],[3,91,3],[6,88,4],[10,84,2],[12,88,3]],
     [[0,86,3],[3,83,3],[6,79,4],[10,83,2],[12,86,3]],
     [[0,84,3],[3,81,3],[6,78,4],[10,81,2],[12,84,3]],
     [[0,83,6],[8,79,2],[10,83,2],[12,88,3]],
     [[0,91,3],[3,88,3],[6,84,4],[10,88,2],[12,91,3]],
     [[0,90,2],[2,91,2],[4,86,4],[8,83,2],[10,86,2],[12,83,3]],
     [[0,81,2],[2,83,2],[4,84,2],[6,86,2],[8,84,2],[10,81,2],[12,78,3]],
     [[0,79,3],[3,83,3],[6,91,8]]]};
function stPrimavera(T,s,t,sp){const j=s%512,bar=j>>4,i=j&15,sec=bar>>3,b8=bar%8,B=sec&1,hot=sec===3||MU.press,tp=MU.tp,ch=B?PV19.cB[b8]:PV19.cA[b8%4],bs=(B?PV19.bB[b8]:PV19.bA[b8%4])+12+tp,vira=b8===7&&i>=10;
  // percussão leve: bumbo no 3+3+2, triângulo nas colcheias, palmas no refrão
  if(vira){mTom(t,[190,190,160,160,130,130][i-10],.18,.12)}
  else{if(i===0||i===6||i===8||hot&&i===14)mKick(t,i===0||i===8?.26:.17);if(i===4||i===12){mSnare(t,hot?.14:.09);if(B)mClap(t,.07)}}
  if(i%2===0)mNoise(t,i%4===2?.045:.022,9500,i%4===2?.07:.02);else if(hot)mNoise(t,.018,9000,.015);
  if(b8===0&&i===0&&bar)mNoise(t,.08,4200,.5,2);
  // baixo da vaneira
  if(i===0||i===8)mNote(bs,t,sp*4.6,'saw',.078,{lp:760,sus:.5});if(i===6||i===14)mNote(bs+7,t,sp*1.7,'saw',.062,{lp:760,sus:.5});
  // gaita: acordes curtos no contratempo; no refrão também o acorde aberto
  if(i===4||i===7||i===12||i===15)for(const m of ch)mNote(m+12+tp,t,sp*1.2,'p25',.028,{sus:.45,dec:.05,send:1});
  if(B&&i===0)for(const m of ch)mNote(m+tp,t,sp*15,'tri',.03,{sus:.8,dec:.2,send:1});
  // passarinhos: dois pios agudos de vez em quando na parte A
  if(!B&&b8%4===3&&(i===10||i===11||i===13))mNote(103+(i===11?2:0)+tp,t,sp*.6,'tri',.016,{sus:.2,dec:.04,send:1});
  // melodia: flauta na parte A, gaita no refrão; no fim as duas
  for(const [st,m,h] of (B?PV19.B:PV19.A)[b8])if(st===i){
    mNote(m+tp,t,sp*h*.92,B?'p25':'tri',B?.075:.115,{sus:.6,dec:.08,send:1,vib:1});
    if(sec===2)mNote(m-5+tp-((ch.map(x=>x%12)).includes((m-5)%12)?0:ch.map(x=>x%12).includes((m-4)%12)?-1:-2),t,sp*h*.8,'tri',.045,{sus:.5,send:1});
    if(hot)mMar(m+tp,t,.13)}}

MTRS.push({n:'PRIMAVERA FLORIDA',bpm:126,k:62,b:38,step:stPrimavera,p:'0M 2m 7M 0M',L:'0 - 4 - 7 - - . 4 - 7 - 9 - - .|5 - - 4 - - 2 - - - . . -3 - -1 -|2 - -1 - 2 - - . 5 - 4 - 2 - - .|4 - - 2 - - 0 - - - - - . . . .'});
