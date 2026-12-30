// Menus com muitas pistas: as listas de Recordes e do Contra o Relógio encolhem a linha conforme o número de pistas,
// para caber na tela de 448 de altura. Entra por último no monta.js.
module.exports = (s, troca) => {
  const tudo = (a, b) => { if (!s.includes(a)) throw new Error('muitas.js: não achei ' + a); s = s.split(a).join(b); };
  s = troca(s, 'function recsScreen(){', 'function RCP(){return Math.min(36,Math.floor(300/CIRCS.length))}\nfunction TTP(){return Math.min(42,Math.floor(352/(CIRCS.length+1)))}\nfunction recsScreen(){');
  s = troca(s, 'const y=94+i*36;', 'const RS=RCP(),y=94+i*RS;'); s = troca(s, 'ctx.fillRect(16,y-6,480,34);', 'ctx.fillRect(16,y-6,480,RS-2);');
  s = troca(s, ",256,352,7,'#ffd23f','center');", ",256,RCP()<36?98+CIRCS.length*RCP():352,7,'#ffd23f','center');");
  s = troca(s, 'r.runs.slice(0,3).forEach((u,k)=>txt(', 'r.runs.slice(0,RCP()<36?1:3).forEach((u,k)=>txt(');
  s = troca(s, "256,368+k*14,7,'#fff','center'))}", "256,(RCP()<36?111+CIRCS.length*RCP():368)+k*14,7,'#fff','center'))}");
  s = troca(s, "txt('ESC OU T VOLTA',256,424,7,", "txt('ESC OU T VOLTA',256,RCP()<36?436:424,7,");
  tudo('(CIRCS.length>7?38:42)', 'TTP()');
  tudo('ctx.fillRect(40,y-4,432,36);if(on){ctx.strokeStyle=\'#ffd23f\';ctx.lineWidth=2;ctx.strokeRect(40,y-4,432,36)}', 'ctx.fillRect(40,y-4,432,TTP()-2);if(on){ctx.strokeStyle=\'#ffd23f\';ctx.lineWidth=2;ctx.strokeRect(40,y-4,432,TTP()-2)}');
  tudo('ctx.strokeRect(289+j*26,y-1,22,28)', 'ctx.strokeRect(289+j*26,y-1,22,Math.min(28,TTP()-7))');
  return s;
};
