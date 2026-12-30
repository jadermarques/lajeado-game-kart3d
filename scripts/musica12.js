// Trilha do circuito 12 (Verão na Beira Rio): ska ensolarado em ré maior, 138 bpm, composição original.
// Forma de 32 compassos: A (marimba) · B (refrão) · A com a voz dobrada · B cheio. Guitarrinha sempre no contratempo.
const VE12={n:'VERÃO NA BEIRA RIO',bpm:138,
  cA:[[50,54,57],[47,50,54],[52,55,59],[49,52,57]],bA:[38,35,40,33],
  cB:[[50,55,59],[49,52,57],[49,54,57],[47,50,54],[50,55,59],[49,52,57],[50,54,57],[50,54,57]],bB:[31,33,30,35,31,33,38,38],
  A:[[[0,78,2],[3,78,1],[4,81,2],[6,78,2],[8,76,2],[10,74,4]],
     [[0,74,2],[3,74,1],[4,78,2],[6,74,2],[8,71,6]],
     [[0,76,2],[3,76,1],[4,79,2],[6,76,2],[8,74,2],[10,71,4]],
     [[0,73,2],[2,74,2],[4,76,2],[6,78,2],[8,76,6]],
     [[0,78,2],[3,78,1],[4,81,2],[6,78,2],[8,76,2],[10,74,4]],
     [[0,74,2],[3,74,1],[4,78,2],[6,74,2],[8,71,6]],
     [[0,79,2],[2,78,2],[4,76,2],[6,74,2],[8,76,2],[10,78,2],[12,79,3]],
     [[0,81,6],[8,81,2],[10,83,2],[12,85,3]]],
  B:[[[0,86,3],[3,83,3],[6,79,2],[8,83,2],[10,86,4]],
     [[0,85,3],[3,81,3],[6,76,2],[8,81,2],[10,85,4]],
     [[0,81,2],[2,85,2],[4,88,4],[8,85,2],[10,81,2],[12,78,3]],
     [[0,83,3],[3,86,3],[6,83,2],[8,81,2],[10,78,4]],
     [[0,86,3],[3,83,3],[6,79,2],[8,83,2],[10,86,4]],
     [[0,85,3],[3,88,3],[6,85,2],[8,81,2],[10,83,2],[12,85,3]],
     [[0,86,4],[4,90,2],[6,86,2],[8,81,4],[12,78,3]],
     [[0,86,2],[3,86,2],[6,86,6]]]};
function stVerao(T,s,t,sp){const j=s%512,bar=j>>4,i=j&15,sec=bar>>3,b8=bar%8,B=sec&1,hot=sec===3||MU.press,tp=MU.tp,ch=B?VE12.cB[b8]:VE12.cA[b8%4],bs=(B?VE12.bB[b8]:VE12.bA[b8%4])+12+tp,vira=b8===7&&i>=8;
  // bateria: bumbo no 1 e no 3, caixa no 2 e no 4, chimbal no contratempo, chocalho nas semicolcheias do refrão
  if(vira){mTom(t,[210,210,170,170,130,130,105,105][i-8],.2,.14);if(i%2===0)mSnare(t,.09)}
  else{if(i===0||i===8||hot&&i===14)mKick(t,hot?.3:.25);if(i===4||i===12){mSnare(t,hot?.17:.13);if(B)mClap(t,.08)}}
  if(i%4===2)mNoise(t,.06,7200,.05);else if(B)mNoise(t,i%2?.022:.03,9000,.018);
  if(b8===0&&i===0&&bar)mNoise(t,.11,3200,.55,2);
  // baixo andante em colcheias: fundamental, quinta e oitava
  if(i%2===0){const k=[0,0,7,7,12,12,7,7][i>>1];mNote(bs+(ch[2]-ch[0]===6&&k===7?6:k)-(k===12&&!hot?5:0),t,sp*1.7,'saw',.075,{lp:850,sus:.55})}
  // guitarrinha do ska no contratempo; órgão segurando o acorde no refrão
  if(i%4===2&&!vira)for(const m of ch)mNote(m+12+tp,t,sp*1.1,'p25',.04,{sus:.3,dec:.05,send:1});
  if(B&&i===0)for(const m of ch)mNote(m+tp,t,sp*15,'tri',.03,{sus:.8,dec:.2,send:1});
  // melodia: marimba na parte A, voz aberta no refrão; na volta as duas juntas
  for(const [st,m,h] of (B?VE12.B:VE12.A)[b8])if(st===i){
    if(!B||hot)mMar(m+tp,t,.2);
    if(B||sec===2)mNote(m+tp,t,sp*h*.92,B?'p50':'p25',B?.095:.075,{sus:.55,dec:.08,send:1,vib:1});
    if(hot)mNote(m-12+tp,t,sp*h*.92,'saw',.028,{lp:2400,sus:.5})}}

MTRS.push({n:'VERÃO NA BEIRA RIO',bpm:138,k:62,b:38,step:stVerao,p:'0M 9m 2m 7M',L:'4 . 4 . 7 - 4 - 2 - 0 - - - . .|0 . 0 . 4 - 0 - -3 - - - - - . .|2 . 2 . 5 - 2 - 0 - -3 - - - . .|-1 - 0 - 2 - 4 - 2 - - - - - . .'});
