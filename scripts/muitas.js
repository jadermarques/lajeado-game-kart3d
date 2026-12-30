// Menus com muitas pistas: a lista de Recordes encolhe a linha conforme o número de pistas,
// para caber na tela de 448 de altura. Entra por último no monta.js.
module.exports = (s, troca) => {
  s = troca(s, 'function recsScreen(){', 'function RCP(){return Math.min(36,Math.floor(300/CIRCS.length))}\nfunction recsScreen(){');
  s = troca(s, 'const y=94+i*36;', 'const RS=RCP(),y=94+i*RS;'); s = troca(s, 'ctx.fillRect(16,y-6,480,34);', 'ctx.fillRect(16,y-6,480,RS-2);');
  s = troca(s, ",256,352,7,'#ffd23f','center');", ",256,RCP()<36?98+CIRCS.length*RCP():352,7,'#ffd23f','center');");
  s = troca(s, 'r.runs.slice(0,3).forEach((u,k)=>txt(', 'r.runs.slice(0,RCP()<36?1:3).forEach((u,k)=>txt(');
  s = troca(s, "256,368+k*14,7,'#fff','center'))}", "256,(RCP()<36?111+CIRCS.length*RCP():368)+k*14,7,'#fff','center'))}");
  s = troca(s, "txt('ESC OU T VOLTA',256,424,7,", "txt('ESC OU T VOLTA',256,RCP()<36?436:424,7,");
  s = troca(s, "txt((r.n||r.runs.length)+((r.n||r.runs.length)===1?' corrida':' corridas'),x,y+20,6,", "RS>=30&&txt((r.n||r.runs.length)+((r.n||r.runs.length)===1?' corrida':' corridas'),x,y+20,6,");
  return s;
};
