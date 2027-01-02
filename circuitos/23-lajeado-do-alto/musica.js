// Trilha do circuito 23 (Lajeado do Alto): tema de voo em lá maior, 128 bpm, composição original.
// Forma de 32 compassos: A (melodia longa sobre arpejo que sobe) · B (refrão mais alto) · A dobrada · B cheio. Sopro de vento a cada 8 compassos.
const PG23={cA:[[57,61,64],[54,57,61],[50,54,57],[52,56,59]],bA:[33,30,26,28],
  cB:[[50,54,57],[52,56,59],[49,52,56],[54,57,61],[50,54,57],[52,56,59],[57,61,64],[57,61,64]],bB:[26,28,25,30,26,28,33,33],
  A:[[[0,76,2],[2,81,2],[4,85,4],[8,88,6],[14,85,2]],
     [[0,85,4],[4,81,2],[6,78,6],[12,81,2],[14,85,2]],
     [[0,86,4],[4,81,2],[6,78,4],[10,81,2],[12,86,4]],
     [[0,83,4],[4,80,4],[8,76,8]],
     [[0,76,2],[2,81,2],[4,85,4],[8,88,4],[12,90,2],[14,88,2]],
     [[0,93,6],[6,90,2],[8,88,4],[12,85,4]],
     [[0,86,3],[3,88,3],[6,90,4],[10,86,2],[12,81,4]],
     [[0,83,3],[3,85,3],[6,88,10]]],
  B:[[[0,90,4],[4,86,2],[6,81,4],[10,86,2],[12,90,4]],
     [[0,92,4],[4,88,2],[6,83,4],[10,88,2],[12,92,4]],
     [[0,88,3],[3,85,3],[6,80,4],[10,85,2],[12,88,4]],
     [[0,90,6],[6,85,2],[8,81,8]],
     [[0,86,2],[2,90,2],[4,93,4],[8,90,2],[10,86,2],[12,81,4]],
     [[0,88,2],[2,92,2],[4,95,4],[8,92,2],[10,88,2],[12,83,4]],
     [[0,93,4],[4,88,2],[6,85,4],[10,88,2],[12,93,4]],
     [[0,93,12]]]};
function stAlto(T,s,t,sp){const j=s%512,bar=j>>4,i=j&15,sec=bar>>3,b8=bar%8,B=sec&1,hot=sec===3||MU.press,tp=MU.tp,ch=B?PG23.cB[b8]:PG23.cA[b8%4],bs=(B?PG23.bB[b8]:PG23.bA[b8%4])+tp,vira=b8===7&&i>=12;
  // bateria leve: bumbo nos quatro tempos só no refrão, caixa no 2 e no 4, prato no contratempo
  if(vira)mTom(t,[150,180,215,260][i-12],.15,.1);
  else{if(i===0||i===8||(B||hot)&&(i===4||i===12)||i===10&&!B)mKick(t,i===0?.24:.16);if(i===4||i===12)mSnare(t,hot?.11:.07);if(hot&&i===12)mClap(t,.05)}
  mNoise(t,i%4===2?.034:.012,9000,i%4===2?.07:.02);
  // vento: sopro longo na virada de cada parte
  if(b8===0&&i===0)mNoise(t,.05,2400,1.1,3);if(b8===7&&i===8)mNoise(t,.03,5200,.7,2);
  // baixo: tônica e oitava, andando
  if(i===0||i===8)mNote(bs+12,t,sp*3.4,'tri',.15,{sus:.5});if(i===6||i===14)mNote(bs+24,t,sp*1.6,'tri',.09,{sus:.4});if(hot&&i===11)mNote(bs+19,t,sp*1.2,'tri',.08,{sus:.4});
  // arpejo que sobe duas oitavas, como quem ganha altura
  {const o=[0,1,2,3,4,5,4,3][(i+(bar&1)*2)%8],nt=ch[o%3]+12*(o/3|0);if(i%2===0||B||hot)mNote(nt+12+tp,t,sp*.9,'p25',B?.03:.024,{sus:.3,dec:.05,send:1})}
  // cama de acorde no começo do compasso
  if(i===0)for(const m of ch)mNote(m+tp,t,sp*15,'saw',.012,{sus:.8,dec:.3,send:1});
  // sininho no alto, de dois em dois compassos
  if(!B&&b8%2===1&&(i===6||i===9||i===12))mNote(ch[[2,1,0][(i/3|0)%3]]+36+tp,t,sp*.6,'sine',.03,{sus:.1,dec:.06,send:1});
  for(const [st,m,h] of (B?PG23.B:PG23.A)[b8])if(st===i){
    mNote(m+tp,t,sp*h*.95,B?'saw':'tri',B?.05:.12,{sus:.7,dec:.08,send:1,vib:1});
    if(sec===2||hot)mNote(m-12+tp,t,sp*h*.85,'tri',.05,{sus:.55,send:1})}}

MTRS.push({n:'LAJEADO DO ALTO',bpm:128,k:69,b:45,step:stAlto,p:'0M 9m 5M 7M',L:'-5 - 0 - 4 - - - 7 - - - - - 4 -|4 - - - 0 - -3 - - - - - 0 - 4 -|5 - - - 0 - -3 - - - 0 - 5 - - -|2 - - - -1 - - - -5 - - - - - - -'});
