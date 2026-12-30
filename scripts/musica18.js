// Trilha do circuito 18 (Noite na Mata): suspense em ré menor, 108 bpm, composição original.
// Forma de 32 compassos: A (só o coração do bumbo, um pedal grave e notas soltas) · B (entra o ostinato de semitom) ·
// A com o sino · B cheio. Tudo gira em torno do trítono ré/lá bemol e do semitom ré/mi bemol, que não deixam o ouvido descansar.
const NM18={bA:[38,38,37,38],bB:[38,41,37,36,38,41,44,37],
  // notas soltas da parte A: [passo, nota, duração]
  A:[[[0,74,6],[10,75,4]],[[4,69,8]],[[0,74,4],[6,80,8]],[[8,73,6]],[[0,77,6],[10,75,4]],[[4,68,8]],[[0,74,4],[6,81,2],[8,80,6]],[]],
  B:[[[0,86,2],[2,87,2],[4,86,4],[12,81,3]],[[0,89,6],[8,88,6]],[[0,85,2],[2,86,2],[4,85,4],[12,80,3]],[[0,84,10]],
     [[0,86,2],[2,87,2],[4,86,4],[12,89,3]],[[0,92,6],[8,89,6]],[[0,92,2],[3,91,2],[6,89,2],[9,87,2],[12,86,3]],[[0,85,12]]]};
function stMata(T,s,t,sp){const j=s%512,bar=j>>4,i=j&15,sec=bar>>3,b8=bar%8,B=sec&1,hot=sec===3||MU.press,tp=MU.tp,bs=(B?NM18.bB[b8]:NM18.bA[b8%4])+tp;
  // coração: duas batidas juntas e silêncio; aperta quando a corrida aperta
  if(i===0||i===3||hot&&(i===8||i===11))mKick(t,i===0||i===8?.3:.2);
  if(B&&(i===4||i===12))mSnare(t,hot?.11:.07);
  if(hot&&i%2===0)mNoise(t,.02,9000,.02);
  // vento nas árvores a cada quatro compassos e um estalo seco fora de hora
  if(b8%4===0&&i===0)mNoise(t,.07,900,sp*40,2);
  if((bar*7+3)%11===0&&i===10)mTom(t,95,.3,.16);
  // pedal grave que quase não sai do lugar
  if(i===0)mNote(bs-12,t,sp*15,'saw',.075,{lp:260,sus:.9});
  if(B&&(i===0||i===6||i===8||i===14))mNote(bs,t,sp*1.6,'saw',.06,{lp:600,sus:.5});
  // ostinato de semitom (ré, mi bemol, ré, lá bemol) na parte B
  if(B&&i%2===0){const m=[62,63,62,68,62,63,62,56][i>>1];mNote(m+tp,t,sp*1.5,'tri',hot?.055:.04,{sus:.4,dec:.06,send:1})}
  // cordas paradas: trítono sustentado, com vibrato
  if(i===0&&(B||b8%2===0)){mNote(62+tp,t,sp*15,'tri',.022,{sus:.9,dec:.2,send:1,vib:1});mNote(68+tp,t,sp*15,'tri',.018,{sus:.9,dec:.2,send:1,vib:1});if(hot)mNote(75+tp,t,sp*15,'tri',.014,{sus:.9,send:1,vib:1})}
  // melodia: notas soltas; na volta um sino dobra em cima
  for(const [st,m,h] of (B?NM18.B:NM18.A)[b8])if(st===i){
    mNote(m+tp,t,sp*h,'p25',B?.05:.045,{sus:.5,dec:.12,send:1,vib:1});
    if(sec>=2)mNote(m+12+tp,t,sp*h*.6,'tri',.03,{sus:.2,dec:.3,send:1})}}

MTRS.push({n:'NOITE NA MATA',bpm:108,k:62,b:38,step:stMata,p:'0m 0m 1M 0m',L:'12 - - - - - 13 - - - - - . . . .|7 - - - - - - - . . . . . . . .|12 - - - 18 - - - - - - - . . . .|11 - - - - - - - . . . . . . . .'});
