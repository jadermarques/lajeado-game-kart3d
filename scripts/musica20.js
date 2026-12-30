// Trilha do circuito 20 (Cidade em Obras): funk-rock em lá menor dórico, 138 bpm, composição original.
// O canteiro é a bateria: marreta no vergalhão (tinido agudo), britadeira no fim das frases e cadência de trabalho no baixo.
// O A é o serviço (riff curto e repetido, gaita respondendo); o B é a hora do almoço, aberto e em maior.
const CO20={
  cA:[[57,60,64],[57,60,64],[62,66,69],[62,66,69],[57,60,64],[57,60,64],[55,59,62],[52,56,59]],bA:[33,33,38,38,33,33,31,28],
  cB:[[60,64,67],[55,59,62],[57,60,64],[62,66,69],[60,64,67],[55,59,62],[53,57,60],[52,56,59]],bB:[36,31,33,38,36,31,29,28],
  A:[[[0,69,1],[2,69,1],[3,72,2],[6,74,1],[7,72,1],[10,69,2]],
     [[4,76,2],[6,74,2],[8,72,2],[10,74,2],[12,69,3]],
     [[0,74,1],[2,74,1],[3,78,2],[6,81,1],[7,78,1],[10,74,2]],
     [[4,81,2],[6,78,2],[8,76,2],[10,78,2],[12,74,3]],
     [[0,69,1],[2,69,1],[3,72,2],[6,74,1],[7,76,1],[10,79,2]],
     [[4,81,2],[6,79,2],[8,76,2],[10,74,2],[12,76,3]],
     [[0,74,2],[3,71,2],[6,74,2],[8,79,3],[12,78,2],[14,76,1]],
     [[0,76,2],[3,80,2],[6,83,4],[12,80,1],[13,83,1],[14,88,2]]],
  B:[[[0,79,3],[3,76,3],[6,79,2],[8,84,5],[14,83,2]],
     [[0,83,3],[3,79,3],[6,74,2],[8,79,6]],
     [[0,81,3],[3,84,3],[6,81,2],[8,76,5],[14,79,2]],
     [[0,81,3],[3,78,3],[6,74,2],[8,81,6]],
     [[0,79,3],[3,84,3],[6,88,2],[8,84,5],[14,86,2]],
     [[0,86,3],[3,83,3],[6,79,2],[8,83,6]],
     [[0,81,3],[3,84,3],[6,88,2],[8,89,4],[12,88,2],[14,84,2]],
     [[0,83,3],[3,80,3],[6,83,2],[8,88,7]]]};
function stObra(T,s,t,sp){const j=s%512,bar=j>>4,i=j&15,sec=bar>>3,b=bar%8,B=sec&1,hot=sec===3||MU.press,tp=MU.tp,ch=(B?CO20.cB:CO20.cA)[b],bs=(B?CO20.bB:CO20.bA)[b]+tp,vira=b===7&&i>=12;
  // marreta no ferro: dois tinidos desafinados e um estalo
  const ferro=(v,f)=>{mNote(f,t,.09,'p25',v,{sus:.05,dec:.07,send:1});mNote(f+6.4,t,.06,'tri',v*1.3,{sus:.05,dec:.05,send:1});mNoise(t,v*.8,5200,.025)};
  if(vira){for(const q of[0,.5])mNoise(t+sp*q,.075+.02*(i-12),1100,.03,.4);if(i===12)mTom(t,150,.2,.16)}
  else{if(i===0||i===7||i===10||B&&i===8||hot&&i===3)mKick(t,hot?.31:.27);if(i===4||i===12){mSnare(t,hot?.19:.15);if(hot||B)mClap(t,.06)}}
  if(!vira){if(i===6||i===14&&b%2===1)ferro(.034,91);if(!B&&i===2&&b%4===2)ferro(.026,86)}
  mNoise(t,i%4===2?.044:i%2?.012:.024,8600,i%4===2?.05:.018);
  if(b===0&&i===0&&bar)mNoise(t,.1,3200,.5,2);
  // baixo de cadência: nota, oitava, sétima
  {const L={0:0,3:0,6:12,7:10,10:0,12:7,14:12};if(L[i]!==undefined)mNote(bs+(B&&i===7?12:L[i]),t,sp*(i===0?2.4:1.3),'saw',.09,{lp:hot?980:780,sus:.55,dec:.07})}
  // guitarra picotada
  if([2,5,8,11,13].includes(i)&&!vira&&!B)for(const m of ch)mNote(m+tp,t,sp*.6,'p25',.024,{sus:.2,dec:.04});
  if(B&&i%4===2)for(const m of ch)mNote(m+tp,t,sp*1.1,'p25',.026,{sus:.35,dec:.06,send:1});
  if(B&&i===0)for(const m of ch)mNote(m+tp,t,sp*15,'tri',.026,{sus:.8,dec:.2,send:1});
  for(const [st,m,h] of (B?CO20.B:CO20.A)[b])if(st===i){
    if(B){mNote(m+tp,t,sp*h*.92,'acc',.076,{sus:.6,dec:.08,send:1,vib:1});if(sec===3)mNote(m-12+tp,t,sp*h*.9,'p25',.03,{sus:.5,dec:.08})}
    else if(b%2===0||b===7)mNote(m+tp,t,sp*h*.9,'saw',.05,{lp:2300,sus:.55,dec:.06,send:1});
    else mNote(m+tp,t,sp*h*.92,'acc',.074,{sus:.6,dec:.08,send:1,vib:1});
    if(hot&&!B)mNote(m+12+tp,t,sp*h*.6,'p25',.02,{sus:.3,dec:.05})}}
MTRS.push({n:'CIDADE EM OBRAS',bpm:138,k:57,b:33,step:stObra,p:'0m 5M 0m 7M',L:'12 - 12 15 - - 17 15 - - 12 - . . . .|17 - 17 21 - - 24 21 - - 17 - . . . .|12 - 12 15 - - 17 19 - - 22 - . . 19 .|14 - - 17 - - 19 - 23 - - - - - . .'});
