// Trilha do circuito 15 (Dois Caminhos): ska-pop em ré maior, 152 bpm, composição original.
// A ideia da pista está na música: duas vozes. No A uma pergunta (som de órgão) e a outra responde (gaita), uma em cada compasso;
// no B, o refrão, as duas andam juntas em terças, como os caminhos que se encontram. Contratempo de guitarra o tempo todo.
const DC15={
  cA:[[62,66,69],[62,66,69],[57,61,64],[57,61,64],[59,62,66],[59,62,66],[55,59,62],[57,61,64]],bA:[38,38,33,33,35,35,31,33],
  cB:[[55,59,62],[57,61,64],[62,66,69],[59,62,66],[55,59,62],[57,61,64],[62,66,69],[57,61,64]],bB:[31,33,38,35,31,33,38,33],
  A:[[[0,74,2],[2,74,1],[4,78,2],[6,81,3],[10,78,2],[12,74,3]],
     [[2,81,2],[4,83,2],[6,81,2],[8,78,3],[12,76,2],[14,78,2]],
     [[0,76,2],[2,76,1],[4,73,2],[6,76,3],[10,81,2],[12,76,3]],
     [[2,81,2],[4,79,2],[6,76,2],[8,73,3],[12,76,3]],
     [[0,74,2],[2,74,1],[4,78,2],[6,83,3],[10,78,2],[12,74,3]],
     [[2,83,2],[4,85,2],[6,86,2],[8,83,3],[12,81,2],[14,78,2]],
     [[0,79,2],[2,79,1],[4,83,2],[6,79,3],[10,74,2],[12,79,3]],
     [[0,81,2],[3,81,2],[6,81,2],[8,85,2],[10,83,2],[12,81,4]]],
  B:[[[0,83,3],[3,86,3],[6,83,2],[8,79,4],[12,81,2],[14,83,2]],
     [[0,85,3],[3,81,3],[6,76,2],[8,81,6]],
     [[0,86,3],[3,85,3],[6,81,2],[8,78,4],[12,81,2],[14,85,2]],
     [[0,86,3],[3,83,3],[6,78,2],[8,83,6]],
     [[0,83,3],[3,86,3],[6,88,2],[8,86,4],[12,83,2],[14,81,2]],
     [[0,85,3],[3,88,3],[6,85,2],[8,81,6]],
     [[0,90,3],[3,88,3],[6,86,2],[8,81,4],[12,83,2],[14,85,2]],
     [[0,85,2],[2,83,2],[4,81,2],[6,85,2],[8,88,6]]]};
// terça de baixo dentro de ré maior
const dc3=m=>{const E=[2,4,6,7,9,11,1],i=E.indexOf(m%12);return i<0?m-4:m-(((m%12)-E[(i+5)%7]+12)%12)};
function stDois(T,s,t,sp){const j=s%512,bar=j>>4,i=j&15,sec=bar>>3,b=bar%8,B=sec&1,hot=sec===3||MU.press,tp=MU.tp,ch=(B?DC15.cB:DC15.cA)[b],bs=(B?DC15.bB:DC15.bA)[b]+tp,vira=b===7&&i>=12;
  // bateria: bumbo no 1 e no 3 (reto no refrão), caixa no 2 e no 4, prato no contratempo
  if(vira){mSnare(t,.09+.025*(i-12));if(i===12)mTom(t,180,.2,.14)}
  else{if(i===0||i===8||B&&i%4===0||hot&&i===10)mKick(t,hot?.3:.26);if(i===4||i===12){mSnare(t,hot?.18:.14);if(B)mClap(t,.07)}}
  if(i%4===2)mNoise(t,.06,7800,.05);else if(i%2===0)mNoise(t,.026,9000,.025);
  if(b===0&&i===0&&bar)mNoise(t,.1,3200,.5,2);
  // baixo andante: fundamental, terça, quinta, sexta
  if(i%4===0){const k=[0,(ch[1]-ch[0]),(ch[2]-ch[0]),B?12:9][i>>2];mNote(bs+k,t,sp*3.2,'saw',.085,{lp:760,sus:.6})}
  // guitarra no contratempo
  if(i%4===2&&!vira)for(const m of ch)mNote(m+tp,t,sp*.8,'p25',.026,{sus:.2,dec:.05,send:1});
  if(B&&i===0)for(const m of ch)mNote(m+tp,t,sp*15,'tri',.026,{sus:.8,dec:.2,send:1});
  for(const [st,m,h] of (B?DC15.B:DC15.A)[b])if(st===i){
    if(B){mNote(m+tp,t,sp*h*.92,'acc',.075,{sus:.6,dec:.08,send:1,vib:1});mNote(dc3(m)+tp,t,sp*h*.92,'p25',.034,{sus:.55,dec:.08,send:1})}
    else if(b%2===0||b===7)mNote(m+tp,t,sp*h*.85,'p25',.055,{sus:.5,dec:.07,send:1});
    if(!B&&(b%2===1))mNote(m+tp,t,sp*h*.9,'acc',.075,{sus:.6,dec:.08,send:1,vib:1});
    if(hot)mNote(m-12+tp,t,sp*h*.9,'saw',.02,{lp:1800,sus:.5})}}
MTRS.push({n:'DOIS CAMINHOS',bpm:152,k:62,b:38,step:stDois,p:'0M 7M 9m 5M',L:'12 - - 16 - - 19 - 16 - - - 12 - 14 .|14 - - 11 - - 7 - 14 - - - - - . .|16 - - 12 - - 9 - 16 - - - 17 - 16 .|14 - 12 - 11 - 14 - 12 - - - - - . .'});
