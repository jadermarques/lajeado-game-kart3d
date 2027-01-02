// Trilha do circuito 10 (Festa no Parque): festa de bandinha com batida de pista, sol maior, 132 bpm, composição original.
// Parte A (8 compassos): tema no "pluck" com baixo de bandinha (tônica e quinta) e acordeão no contratempo;
// parte B (8): tema uma oitava acima, dobrado em terças pelo acordeão, com palmas.
const FP10M={bpm:132,
  cA:[[55,59,62],[48,52,55],[50,54,57],[55,59,62]],bA:[31,36,38,31],
  cB:[[52,55,59],[48,52,55],[55,59,62],[50,54,57]],bB:[28,36,31,38],
  A:[[[0,74,2],[2,74,1],[3,79,3],[6,83,2],[8,81,2],[10,79,2],[12,83,4]],
     [[0,84,2],[2,84,1],[3,81,3],[6,79,2],[8,76,2],[10,79,2],[12,76,4]],
     [[0,74,2],[2,78,2],[4,81,2],[6,78,2],[8,81,2],[10,86,2],[12,84,2],[14,81,2]],
     [[0,83,3],[3,79,3],[6,74,2],[8,79,8]]],
  A8:[[0,74,2],[2,76,2],[4,78,2],[6,79,2],[8,81,2],[10,83,2],[12,84,2],[14,86,2]],
  B:[[[0,88,2],[2,86,2],[4,83,4],[8,79,2],[10,83,2],[12,86,4]],
     [[0,84,2],[2,88,2],[4,91,4],[8,88,2],[10,84,2],[12,88,4]],
     [[0,86,2],[2,83,2],[4,79,4],[8,83,2],[10,86,2],[12,91,4]],
     [[0,90,2],[2,86,2],[4,81,2],[6,86,2],[8,90,4],[12,93,4]]],
  B8:[[0,91,2],[2,90,2],[4,88,2],[6,86,2],[8,91,8]]};
function stFesta(T,s,t,sp){const j=s%256,bar=j>>4,i=j&15,sec=bar>>3,b8=bar%8,c=bar%4,tp=MU.tp,hot=sec===1||MU.press;
  const ch=(sec?FP10M.cB:FP10M.cA)[c],bs=(sec?FP10M.bB:FP10M.bA)[c]+tp,rufo=b8===7&&i>=8;
  // bateria: bumbo nos quatro tempos, caixa leve ou palma no 2 e no 4, chimbal correndo; rufo no fim de cada parte
  if(rufo){mSnare(t,.09+(i-8)*.016)}else{if(i%4===0)mKick(t,hot?.3:.25);if(i===4||i===12){if(hot)mClap(t,.2);else mSnare(t,.09)}}
  if(i%2===0)mNoise(t,i%4===2?.06:.03,7600,.04);else if(hot)mNoise(t,.02,9000,.014);
  if(b8===0&&i===0&&bar)mNoise(t,.12,3200,.5,2);
  // baixo de bandinha: tônica no 1 e no 3, quinta no 2 e no 4; na parte B anda em colcheias
  if(!rufo){if(i%8===0)mNote(bs+12,t,sp*1.8,'saw',.085,{lp:900,sus:.6});else if(i%8===4)mNote(bs+19,t,sp*1.8,'saw',.075,{lp:900,sus:.6});else if(hot&&i%4===2)mNote(bs+12,t,sp*.9,'saw',.05,{lp:1000,sus:.4})}
  // acordeão no contratempo (o "pá" da bandinha); golpe cheio no começo do compasso da parte B
  if(i%4===2&&!rufo)for(const m of ch)mNote(m+12+tp,t,sp*1.1,'acc',hot?.042:.034,{sus:.4,dec:.05,send:1});
  if(hot&&i===0)for(const m of ch)mNote(m+tp,t,sp*3,'acc',.03,{sus:.5,dec:.08,send:1});
  // tema; na parte B o acordeão dobra uma terça abaixo
  const L=sec?(b8===7?FP10M.B8:FP10M.B[c]):(b8===7?FP10M.A8:FP10M.A[c]);
  for(const [st,m,h] of L)if(st===i){mNote(m+tp,t,sp*h*.9,sec?'p50':'p25',sec?.095:.11,{sus:.55,dec:.08,send:1,vib:1});
    if(sec){const k=(m-55)%12,t3=[0,2,4,7,9,11].includes(k<0?k+12:k)&&![7,11,2].includes((m-55+120)%12)?4:3;mNote(m-t3+tp,t,sp*h*.9,'acc',.05,{sus:.5,dec:.07,send:1})}}}

MTRS.push({n:'FESTA NO PARQUE',bpm:132,k:67,b:31,step:stFesta,p:'0M 5M 7M 0M',L:FP10M.A.map(b=>{const o=new Array(16).fill('.');for(const [st,m,h] of b){o[st]=String(m-79);for(let q=1;q<h&&st+q<16;q++)o[st+q]='-'}return o.join(' ')}).join('|')});
