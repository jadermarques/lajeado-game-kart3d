// Só no Kart 3D (testes de 28 dez 2026): acertos de placar, recordes e campeonato.
module.exports = (s, troca) => {
  // tempo: a soma de quadros de 1/60 dá 44,1999999; sem a folga o centésimo saía um a menos
  s = troca(s, `return"--'--\\"--";const m=`, `return"--'--\\"--";t+=1e-6;const m=`);
  // texto que não cabe na largura diminui a letra até caber
  s = troca(s, 'let MINI;\n', `function cabe(t,x,y,size,col,align,w){ctx.font=size+'px '+FONT;while(size>6&&ctx.measureText(t).width>w)ctx.font=--size+'px '+FONT;txt(t,x,y,size,col,align)}\nlet MINI;\n`);
  // clipe final: o aviso ficava no meio da tela, não no canto direito
  s = troca(s, "txt('CÂMERA LENTA',256+OX-10,", "txt('CÂMERA LENTA',502+OX,");
  // resultado: nome comprido encostava ou passava por cima do tempo
  s = troca(s, "txt(r.n,140,y,12,'#fff');", "cabe(r.n,132,y+(r.n.length>10?1:0),12,'#fff','left',CH&&!NET?(r.dq?132:156):200);");
  s = troca(s, "'Suas voltas: '+lp.map(fmt).join('  ')", "'Suas voltas: '+(lp.length?lp.map(fmt).join('  '):'nenhuma')");
  s = troca(s, "txt('+'+lr[2],360,y,8,", "txt('+'+lr[2],350,y,8,");
  // chegada no mesmo quadro: fica na frente quem passou mais da linha (antes valia a ordem do grid)
  s = troca(s, 'k.fin=raceT;if(k===PL){finishRace()}', 'k.fin=raceT;k.fp=k.prog;if(k===PL){finishRace()}');
  s = troca(s, '(a.fin&&b.fin)?a.fin-b.fin:', '(a.fin&&b.fin)?a.fin-b.fin||(b.fp||0)-(a.fp||0):');
  // recordes: total de corridas não para em 30; dado estragado não derruba a corrida
  s = troca(s, "txt(r.runs.length+(r.runs.length===1?' corrida':' corridas'),x,y+25,", "txt((r.n||r.runs.length)+((r.n||r.runs.length)===1?' corrida':' corridas'),x,y+25,");
  s = troca(s, 'const d=new Date();r.runs.unshift(', 'const d=new Date();r.n=(r.n||r.runs.length)+1;r.runs.unshift(');
  s = troca(s, 'function recSave(){', `{const n=v=>typeof v==='number'&&v>0&&isFinite(v)?v:null,L={};if(REC&&typeof REC==='object'&&!Array.isArray(REC))for(const k in REC){const r=REC[k];if(r&&typeof r==='object')L[k]=Object.assign(r,{race:n(r.race),lap:n(r.lap),runs:Array.isArray(r.runs)?r.runs.filter(u=>u&&n(u.t)):[]})}REC=L}\nfunction recSave(){`);
  // campeonato salvo: só aceita o que dá para continuar; o grid da qualificação também fica salvo (a tela diz "fica salvo")
  s = troca(s, 'if(o&&o.pts&&o.round<=CIRCS.length)return o}', `const i=(v,n)=>Number.isInteger(v)&&v>=0&&v<n,A=(a,f)=>Array.isArray(a)&&a.length===8&&a.every(f);if(o&&i(o.sel,8)&&i(o.cc,3)&&i(o.round,CIRCS.length+1)&&A(o.pts,Number.isFinite)&&A(o.pl,Array.isArray)){
    if(!(o.last&&A(o.last.r,q=>q&&i(q[0],8))))o.last=null;if(!A(o.q,q=>q&&i(q.ci,8)))o.q=null;if(!Array.isArray(o.hl))o.hl=[];return o}}`);
  s = troca(s, 'last:CH.last,hl:lite', 'last:CH.last,q:CH.round?null:CH.q,hl:lite');
  s = troca(s, 'function chGo(){CH.rain=undefined;CH.grid=null;CH.q=null;', 'function chGo(){const q=CH.round?null:CH.q;CH.rain=undefined;CH.q=q||null;CH.grid=q?q.map(r=>r.ci):null;');
  s = troca(s, "const go=()=>{state='camp';CHP='intro';", "const go=()=>{state='camp';CHP=q?'qres':'intro';");
  s = troca(s, "LAPS=CIR.laps;state='camp';CHP='qres';", "LAPS=CIR.laps;chSave();state='camp';CHP='qres';");
  // "você está em Nº": mesma ordem de desempate da tabela, e nada antes da 1ª etapa
  s = troca(s, 'const t=[0,1,2,3,4,5,6,7].map(ci=>({ci,p:o.pts[ci]})).sort((a,b)=>b.p-a.p),me=', 'const C0=CH;CH=o;const t=chTable();CH=C0;const me=');
  s = troca(s, "txt('Você está em '+me+'º com '+o.pts[o.sel]+' pts',", "txt(o.round?'Você está em '+me+'º com '+o.pts[o.sel]+' pts':o.q?'Qualificação feita: você larga em '+(o.q.findIndex(r=>r.ci===o.sel)+1)+'º':'Nenhuma etapa corrida ainda',");
  // recordes próprios do Kart 3D: antes dividia a chave 'lbk-rec' com o Kart 2D (mesmo site, regras diferentes); na primeira abertura copia os que já existem
  s = troca(s, "try{REC=JSON.parse(localStorage.getItem('lbk-rec')||'{}')||{}}catch(e){REC={}}", "try{REC=JSON.parse(localStorage.getItem('lbk3-rec')||localStorage.getItem('lbk-rec')||'{}')||{}}catch(e){REC={}}");
  s = troca(s, "localStorage.setItem('lbk-rec',JSON.stringify(REC))", "localStorage.setItem('lbk3-rec',JSON.stringify(REC))", 2);
  // qualificação: parado 1min30 encerra a sessão, mas a volta já completada vale (como ao sair pela pausa)
  s = troca(s, 'function dsq(k,why){if(k.dq)return;', 'function dsq(k,why){if(k.dq)return;if(why===1&&QL&&k===PL&&k.laps.length){k.v=0;k.fin=raceT;finishRace();return}');
  // velocidade do menu: a maior medida em corrida, sem turbo, nas três cilindradas
  s = troca(s, '8,2 km · volta única · até 180 km/h na BR', '8,2 km · volta única · até 300 km/h na BR');
  s = troca(s, '7,2 km · volta única · sobe e desce, até 200 km/h', '7,2 km · volta única · sobe e desce, até 280 km/h');
  return s;
};
