// Trilha do circuito 14 (Lomba do Montanha): vanera de gaita em sol maior, 146 bpm, composição original.
// Forma de 32 compassos: A (gaita sozinha) · B (refrão) · A com a oitava · B cheio. Baixo de vanera (1, "e" do 2, 3, "e" do 4)
// e acordes da gaita no contratempo.
const LM14={n:'LOMBA DO MONTANHA',bpm:146,
  cA:[[55,59,62],[52,55,59],[55,60,64],[54,57,62]],bA:[43,40,36,38],
  cB:[[55,60,64],[55,59,62],[54,57,62],[55,59,62],[55,60,64],[55,59,62],[54,57,60],[55,59,62]],bB:[36,43,38,43,36,43,38,43],
  A:[[[0,74,2],[2,79,2],[4,83,2],[6,81,2],[8,79,2],[10,74,4]],
     [[0,76,2],[2,79,2],[4,83,2],[6,81,2],[8,79,6]],
     [[0,76,2],[2,79,2],[4,84,2],[6,83,2],[8,81,2],[10,79,4]],
     [[0,81,3],[3,78,3],[6,74,2],[8,78,2],[10,81,4]],
     [[0,74,2],[2,79,2],[4,83,2],[6,81,2],[8,79,2],[10,74,4]],
     [[0,76,2],[2,79,2],[4,83,2],[6,81,2],[8,79,6]],
     [[0,84,2],[2,83,2],[4,81,2],[6,79,2],[8,76,2],[10,79,2],[12,81,3]],
     [[0,83,2],[2,81,2],[4,78,2],[6,81,2],[8,79,6]]],
  B:[[[0,88,3],[3,84,3],[6,79,2],[8,84,2],[10,88,4]],
     [[0,86,3],[3,83,3],[6,79,2],[8,83,2],[10,86,4]],
     [[0,81,2],[2,86,2],[4,90,4],[8,86,2],[10,81,2],[12,78,3]],
     [[0,83,3],[3,86,3],[6,83,2],[8,79,6]],
     [[0,88,3],[3,84,3],[6,79,2],[8,84,2],[10,88,4]],
     [[0,86,3],[3,83,3],[6,79,2],[8,83,2],[10,86,4]],
     [[0,86,2],[2,84,2],[4,86,2],[6,90,2],[8,93,4],[12,90,3]],
     [[0,91,2],[3,91,2],[6,91,6]]]};
function stLomba(T,s,t,sp){const j=s%512,bar=j>>4,i=j&15,sec=bar>>3,b8=bar%8,B=sec&1,hot=sec===3||MU.press,tp=MU.tp,ch=B?LM14.cB[b8]:LM14.cA[b8%4],bs=(B?LM14.bB[b8]:LM14.bA[b8%4])+tp,vira=b8===7&&i>=8;
  // bateria de baile: bumbo no 1 e no 3, caixa no 2 e no 4, prato nas colcheias, virada de tons no fim de cada parte
  if(vira){mTom(t,[220,220,180,180,140,140,110,110][i-8],.2,.14);if(i%2===0)mSnare(t,.09)}
  else{if(i===0||i===8||hot&&i===6)mKick(t,hot?.3:.26);if(i===4||i===12){mSnare(t,hot?.17:.13);if(B)mClap(t,.07)}}
  if(i%2===0)mNoise(t,i%4===2?.05:.028,8200,.03);else if(hot)mNoise(t,.016,9500,.015);
  if(b8===0&&i===0&&bar)mNoise(t,.1,3200,.5,2);
  // baixo de vanera: fundamental, quinta, fundamental, quinta abaixo
  if(i===0||i===6||i===8||i===14){const k=i===6?7:i===14?-5:0;mNote(bs+k,t,sp*(i===0||i===8?3.4:1.7),'saw',.085,{lp:800,sus:.6})}
  // gaita no contratempo (acorde curto) e fole aberto no refrão
  if((i===2||i===6||i===10||i===14)&&!vira)for(const m of ch)mNote(m+12+tp,t,sp*.9,'acc',.03,{sus:.3,dec:.05,send:1});
  if(B&&i===0)for(const m of ch)mNote(m+tp,t,sp*15,'tri',.028,{sus:.8,dec:.2,send:1});
  // melodia: gaita; na volta dobra a oitava, e no refrão cheio entra a voz de cima
  for(const [st,m,h] of (B?LM14.B:LM14.A)[b8])if(st===i){
    mNote(m+tp,t,sp*h*.9,'acc',B?.085:.075,{sus:.6,dec:.08,send:1,vib:1});
    if(sec>=2)mNote(m-12+tp,t,sp*h*.9,'acc',.035,{sus:.5});
    if(hot)mNote(m+tp,t,sp*h*.9,'p25',.03,{sus:.5,dec:.08,send:1})}}

MTRS.push({n:'LOMBA DO MONTANHA',bpm:146,k:67,b:43,step:stLomba,p:'0M 9m 5M 7M',L:'7 - 12 - 16 - 14 - 12 - 7 - - - . .|9 - 12 - 16 - 14 - 12 - - - - - . .|9 - 12 - 17 - 16 - 14 - 12 - - - . .|14 - - 11 - - 7 - 11 - 14 - - - . .'});
