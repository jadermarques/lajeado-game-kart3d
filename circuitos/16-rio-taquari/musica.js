// Trilha do circuito 16 (Rio Taquari): reggae-pop de verão em sol maior, 134 bpm, composição original.
// O contratempo da guitarra é o balanço da pista flutuante; a melodia da parte A é de "marimba" (onda triangular curta,
// lembra madeira batendo) e a da parte B, o refrão, é da gaita, aberta, para o trecho em que se vê a cidade por cima do rio.
const RT16={
  cA:[[55,59,62],[55,59,62],[52,55,59],[52,55,59],[48,52,55],[48,52,55],[50,54,57],[50,54,57]],bA:[31,31,28,28,24,24,26,26],
  cB:[[48,52,55],[50,54,57],[55,59,62],[52,55,59],[48,52,55],[50,54,57],[55,59,62],[55,59,62]],bB:[24,26,31,28,24,26,31,31],
  A:[[[0,74,2],[2,71,2],[4,74,2],[6,79,4],[10,78,2],[12,74,4]],
     [[0,76,2],[2,74,2],[4,71,2],[6,74,6],[14,71,2]],
     [[0,71,2],[2,67,2],[4,71,2],[6,76,4],[10,74,2],[12,71,4]],
     [[0,74,2],[2,71,2],[4,67,2],[6,71,6]],
     [[0,72,2],[2,67,2],[4,72,2],[6,76,4],[10,74,2],[12,72,4]],
     [[0,79,2],[2,76,2],[4,72,2],[6,76,6],[14,74,2]],
     [[0,74,2],[2,78,2],[4,81,2],[6,78,4],[10,74,2],[12,78,4]],
     [[0,81,2],[2,78,2],[4,74,2],[6,78,2],[8,81,6]]],
  B:[[[0,79,4],[4,76,2],[6,79,4],[10,84,2],[12,83,4]],
     [[0,81,4],[4,78,2],[6,74,8]],
     [[0,83,4],[4,79,2],[6,83,4],[10,86,2],[12,83,4]],
     [[0,83,3],[3,79,3],[6,76,8]],
     [[0,84,4],[4,79,2],[6,84,4],[10,88,2],[12,86,4]],
     [[0,86,4],[4,81,2],[6,78,8]],
     [[0,86,3],[3,83,3],[6,79,2],[8,83,3],[11,86,3],[14,91,2]],
     [[0,91,2],[2,86,2],[4,83,2],[6,79,2],[8,79,6]]]};
function stRio(T,s,t,sp){const j=s%512,bar=j>>4,i=j&15,sec=bar>>3,b=bar%8,B=sec&1,hot=sec===3||MU.press,tp=MU.tp,ch=(B?RT16.cB:RT16.cA)[b],bs=(B?RT16.bB:RT16.bA)[b]+tp,vira=b===7&&i>=12;
  // bateria "one drop": bumbo e aro no 3; no refrão o bumbo vai nos quatro tempos
  if(vira){mSnare(t,.08+.025*(i-12));if(i===12)mTom(t,170,.2,.14)}
  else{if(i===8||B&&i%4===0||hot&&i===0)mKick(t,hot?.3:.26);if(i===8){mSnare(t,hot?.16:.12);if(B)mClap(t,.06)}}
  if(i%2===0)mNoise(t,i%4===2?.055:.024,8600,.03);if(i===15||i===7)mNoise(t,.03,6000,.02);
  if(b===0&&i===0&&bar)mNoise(t,.1,3200,.5,2);
  // baixo que caminha: fundamental, quinta, oitava, sexta
  if(i===0||i===6||i===8||i===14){const k=i===0?0:i===6?ch[2]-ch[0]:i===8?12:9;mNote(bs+k+12,t,sp*(i===0?5.4:2.6),'saw',.085,{lp:680,sus:.6})}
  // guitarra no contratempo
  if(i%4===2&&!vira)for(const m of ch)mNote(m+tp+12,t,sp*.75,'p25',.024,{sus:.2,dec:.05,send:1});
  if(B&&i===0)for(const m of ch)mNote(m+tp+12,t,sp*15,'tri',.022,{sus:.8,dec:.2,send:1});
  for(const [st,m,h] of (B?RT16.B:RT16.A)[b])if(st===i){
    if(B){mNote(m+tp,t,sp*h*.92,'acc',.078,{sus:.6,dec:.08,send:1,vib:1});if(hot)mNote(m-12+tp,t,sp*h*.9,'saw',.02,{lp:1800,sus:.5})}
    else{mNote(m+tp,t,sp*Math.min(h,2.2),'tri',.11,{sus:.12,dec:.12,send:1});mNote(m+12+tp,t,sp*.6,'p25',.022,{sus:.1,dec:.05});if(sec===2||hot)mNote(m+tp,t,sp*h*.9,'acc',.045,{sus:.6,dec:.08,send:1,vib:1})}}}
MTRS.push({n:'RIO TAQUARI',bpm:134,k:67,b:43,step:stRio,p:'0M 9m 5M 7M',L:'7 - 4 - 7 - 12 - - - 11 - 7 - - .|9 - 7 - 4 - 7 - - - - - . . 4 .|4 - 0 - 4 - 9 - - - 7 - 4 - - .|7 - 4 - 0 - 4 - - - - - . . . .'});
