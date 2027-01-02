// Trilha do circuito 17 (Da Lua ao Sol): house de verão, 126 bpm, composição original. Ela amanhece junto com a corrida (LUK, circuitos/17-da-lua-ao-sol/luar.js):
// noite = lá menor, bumbo, baixo e um arpejo que brilha como lua na água; céu clareando = entra a melodia; sol = refrão em dó maior, tudo aberto.
const LS17={
  cN:[[57,60,64],[57,60,64],[53,57,60],[53,57,60],[50,53,57],[50,53,57],[52,56,59],[52,55,59]],bN:[33,33,29,29,26,26,28,28],
  cS:[[48,52,55],[55,59,62],[57,60,64],[53,57,60],[48,52,55],[55,59,62],[53,57,60],[55,59,62]],bS:[36,31,33,29,36,31,29,31],
  ar:[0,2,1,3,2,1,3,4,2,3,1,2,0,2,1,3],
  A:[[[0,76,6],[8,72,4],[12,74,4]],[[0,69,10]],[[0,72,6],[8,69,4],[12,71,4]],[[0,72,10]],
     [[0,74,6],[8,69,4],[12,72,4]],[[0,77,6],[8,76,4],[12,74,4]],[[0,71,6],[8,76,6]],[[0,74,4],[6,71,4],[12,67,4]]],
  B:[[[0,79,3],[3,76,3],[6,79,2],[8,84,4],[12,83,2],[14,84,2]],[[0,83,3],[3,79,3],[6,74,6]],[[0,81,3],[3,76,3],[6,81,2],[8,84,4],[12,86,4]],[[0,84,3],[3,81,3],[6,77,6]],
     [[0,79,3],[3,76,3],[6,79,2],[8,88,4],[12,86,2],[14,84,2]],[[0,86,3],[3,83,3],[6,79,6],[14,83,2]],[[0,84,4],[4,81,4],[8,84,4],[12,86,4]],[[0,86,8],[8,83,4],[12,86,4]]]};
let LS17f=0;
function stLuaSol(T,s,t,sp){const j=s%512,bar=j>>4,i=j&15,b=bar%8;if(i===0&&(b===0||b===4)){const k=typeof LUK==='undefined'?0:LUK;LS17f=k<.26?(bar<8&&k<.02?0:1):k<.6?2:3}
  const f=LS17f,D=f===3,hot=D&&(bar>>3)%2===1||MU.press,tp=MU.tp,ch=(D?LS17.cS:LS17.cN)[b],bs=(D?LS17.bS:LS17.bN)[b]+tp,vira=b===7&&i>=12;
  if(i%4===0)mKick(t,D?.32:.27);if(f>0&&i%8===4){mClap(t,D?.11:.07);if(D)mSnare(t,.08)}
  if(i%4===2)mNoise(t,D?.075:.05,8200,.045);if(f>0&&i%2===1)mNoise(t,.02,9500,.02);if(vira&&f>0)mSnare(t,.05+.03*(i-12));if(b===0&&i===0&&bar)mNoise(t,.1,3000,.6,2);
  // baixo no contratempo, com a oitava no fim do compasso
  if(i%4===2||i===15&&f>0)mNote(bs+(i===14||i===15?12:0)+12,t,sp*1.7,'saw',.1,{lp:f>1?900:560,sus:.6});
  // colchão: acorde longo, mais aberto conforme clareia
  if(i===0)for(const m of ch)mNote(m+tp,t,sp*15.5,'saw',.017+.004*f,{lp:500+f*520,sus:.9,dec:.3,send:1});
  if(D&&(i===3||i===6||i===11))for(const m of ch)mNote(m+12+tp,t,sp*1.1,'p25',.024,{sus:.3,dec:.05,send:1});
  // arpejo da lua na água
  if(f<3||hot){const n=LS17.ar[i],m=n===3?ch[0]+12:n===4?ch[1]+12:ch[n];mNote(m+12+tp,t,sp*.9,'tri',f<2?.075:.05,{sus:.15,dec:.1,send:1})}
  if(f>=2||T&&T.menu)for(const [st,m,h] of (D?LS17.B:LS17.A)[b])if(st===i){mNote(m+tp,t,sp*h*.92,'acc',D?.07:.05,{sus:.65,dec:.1,send:1,vib:1});if(hot)mNote(m-12+tp,t,sp*h*.9,'p25',.022,{sus:.5})}}
MTRS.push({n:'DA LUA AO SOL',bpm:126,k:60,b:36,step:stLuaSol,p:'0M 7M 9m 5M',L:'7 - - 4 - - 7 - 12 - - - 11 - 12 -|11 - - 7 - - 2 - - - - - - - . .|9 - - 4 - - 9 - 12 - - - 14 - - -|12 - - 9 - - 5 - - - - - - - . .'});
