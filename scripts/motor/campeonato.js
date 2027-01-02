// Chegada, pontos, qualificação e campeonato.
function finishRace(){state='done';finT=0;const lp=PL.laps;const best=Math.min(...lp);FOTO=NET?null:fotoPega(1);if(TTM&&TTS){ttFim();return}
  if(QL){msg=PL.dq?'SEM TEMPO':'QUALIFICAÇÃO ENCERRADA';msgT=3;musFin(!PL.dq);return}
  if(PL.dq){msg=PL.dq===2?'ABANDONO':'DESCLASSIFICADO';msgT=5;sfx('bump');musFin(0);return}
  msg=PL.place===1?'VITÓRIA!':PL.place+'º LUGAR';msgT=5;musFin(PL.place<=3);
  recFinish();bestLap=recOf(recK).lap??best;if(recNew){msg='NOVO RECORDE!';msgT=5}}
// desclassifica (1 = parado 1min30) ou abandona (2): sai da pista e fica com 0 ponto
const STOPMAX=90;
function dsq(k,why){if(k.dq)return;if(why===1&&QL&&k===PL&&k.laps.length){k.v=0;k.fin=raceT;finishRace();return}k.dq=why;k.v=0;if(k===PL){finishRace()}}
function netResult(){const me=new Map(results.map(r=>[r.ci,r]));results=[...KARTS].sort((a,b)=>a.place-b.place).map(k=>({...me.get(k.ci),t:k.fin||null,dq:k.dq,gap:k.fin?0:Math.max(0,PL.prog-k.prog)}))}
// amigo que ainda está correndo: a próxima corrida espera por ele (no máximo 90 s)
function netCorre(){const k=NET&&(finT<90||ncOn())&&KARTS.find(k=>k.net&&k.pid>=0&&!k.fin&&!k.dq);return k?k.pname||'O AMIGO':''}
function showResults(){state='result';menuI=0;const rk=[...KARTS].sort((a,b)=>a.place-b.place);results=rk.map(k=>({n:k.pname||nomeDe(k.ci),t:k.fin||null,me:k===PL,ci:k.ci,dq:k.dq,gap:k.fin?0:(PL.prog-k.prog)}));
  if((CH||NET)&&!QL&&window.LBKP)LBKP.historico({m:CH&&!NET?'campeonato':'online',c:CI,cc,p:PL.dq?0:results.findIndex(r=>r.me)+1,t:PL.fin||null,k:PL.ci});if(CH&&!NET)chScore()}
// ---------------------------------------------------------------- campeonato: os 4 circuitos em sequência. Qualificação só na 1ª etapa (pedido de Jader, 22 dez);
// da 2ª em diante o grid é a ordem de chegada da etapa anterior (quem abandonou ou foi desclassificado larga atrás)
// pontos: ver PTS e PFIN (peso da última etapa); abandono e desclassificação 0. Empate: mais vitórias, depois mais 2º, mais 3º, melhor média.
// fica salvo neste navegador ('lbk-camp') para continuar outro dia
const PTS=[10,7,5,3,2,1],PFIN=2;
const ptsTxt=()=>PTS.map((p,i)=>(i+1)+'º '+p).join(' · ')+(PFIN>1?' · ÚLTIMA ETAPA VALE '+(PFIN===2?'O DOBRO':'x'+PFIN):'');
function chSave(lite){if(ncOn()){ncSave();return}try{CH?localStorage.setItem(campKey(),JSON.stringify({sel:CH.sel,cc:CH.cc,round:CH.round,pts:CH.pts,pl:CH.pl,last:CH.last,q:CH.round?null:CH.q,hl:lite?[]:CH.hl,wx:CH.wx})):localStorage.setItem(campKey(),'null')}catch(e){if(!lite)chSave(1)}}
function chLoad(){try{const o=JSON.parse(localStorage.getItem(campKey())||'null');const i=(v,n)=>Number.isInteger(v)&&v>=0&&v<n,A=(a,f)=>Array.isArray(a)&&a.length===8&&a.every(f);if(o&&i(o.sel,8)&&i(o.cc,3)&&i(o.round,CIRCS.length+1)&&A(o.pts,Number.isFinite)&&A(o.pl,Array.isArray)){
    if(!(o.last&&A(o.last.r,q=>q&&i(q[0],8))))o.last=null;if(!A(o.q,q=>q&&i(q.ci,8)))o.q=null;if(!Array.isArray(o.hl))o.hl=[];return o}}catch(e){}return null}
function chNew(){avSet({[sel]:avMeu()});CH={sel,cc,round:0,pts:[0,0,0,0,0,0,0,0],pl:[[],[],[],[],[],[],[],[]],last:null,hl:[],wx:{}};HLF.clear();chSave();chGo()}
function chResume(o){if(!pf()){pfAbre({titulo:'CONTINUAR O CAMPEONATO · SEU PILOTO',botao:'CONTINUAR',fixo:o.sel},()=>chResume(o));return}avSet({[o.sel]:avMeu()});CH=Object.assign({last:null},o);HLF.clear();sel=CH.sel;cc=CH.cc;chGo()}
function chGo(){const q=CH.round?null:CH.q;CH.rain=undefined;CH.q=q||null;CH.grid=q?q.map(r=>r.ci):null;if(CH.round>=CIRCS.length){chFinale();return}
  if(CH.round>0&&CH.last)CH.grid=CH.last.r.map(q=>q[0]);
  const ci=CH.round;pick=ci;const go=()=>{state='camp';CHP=q?'qres':'intro';menuI=0};if(LOADED===ci){go();return}
  state='loading';ctx.fillStyle='#1d1b4a';ctx.fillRect(-OX,0,WL,448);txt('MONTANDO O CIRCUITO...',256,200,14,'#ffd23f','center');txt(CIRCS[ci].n,256,240,10,'#fff','center');
  musAntes(ci);setTimeout(async()=>{await loadCircuit(ci);go();snap()},40)}
// classificação: ordem dos 8 pilotos
function chTable(){return[0,1,2,3,4,5,6,7].map(ci=>{const pl=CH.pl[ci],c=p=>pl.filter(x=>x===p).length,ok=pl.filter(x=>x>0);
  return{ci,pts:CH.pts[ci],w:c(1),s2:c(2),s3:c(3),avg:ok.length?ok.reduce((a,b)=>a+b,0)/ok.length:9}}).sort((a,b)=>b.pts-a.pts||b.w-a.w||b.s2-a.s2||b.s3-a.s3||a.avg-b.avg||a.ci-b.ci)}
function chScore(){if(CH.scored===CH.round)return;CH.scored=CH.round;const last={ci:CH.round,r:[]};
  results.forEach((r,i)=>{const p=r.dq?0:(i<PTS.length?PTS[i]:0)*(CH.round===CIRCS.length-1?PFIN:1);r.pts=p;CH.pts[r.ci]+=p;CH.pl[r.ci].push(r.dq?0:i+1);last.r.push([r.ci,r.dq?0:i+1,p])});
  CH.last=last;CH.round++;chSave()}
// qualificação: o jogador corre 2 voltas sozinho; os rivais recebem o tempo da volta simulada x dificuldade x habilidade de cada um
function qualiDone(){const S=QL.sim;while(S&&!S.done)simRun(S,4000);const ref=S&&S.best?S.best:60;const me=PL.laps.length&&!PL.dq?Math.min(...PL.laps):null;
  const rows=[];for(let ci=0;ci<8;ci++){if(ci===sel){rows.push({ci,t:me,me:true});continue}const sk=.94+((ci*37)%7)/100;
    rows.push({ci,t:ref*DIF[cc].q*(1+(.97-sk)*1.1)*(1+(rnd()-.5)*.012)})}
  rows.sort((a,b)=>(a.t==null)-(b.t==null)||a.t-b.t);CH.q=rows;CH.grid=rows.map(r=>r.ci);CH.rain=RAIN;QL=null;LAPS=CIR.laps;chSave();state='camp';CHP='qres';menuI=0;sfx(rows[0].me?'win':'item')}
function chStartQuali(){NXT={q:1};newRace()}
function chStartRace(){NXT={grid:CH.grid,rain:CH.rain};newRace()}
// ao abandonar (Esc na pausa): na qualificação vale a melhor volta feita; na corrida, 0 ponto
function chAbandon(){paused=false;if(PL.fin||PL.dq)return;if(QL){if(PL.laps.length)PL.fin=raceT;else PL.dq=2;finishRace()}else dsq(PL,2)}
function chBg(){ctx.fillStyle='#16143a';ctx.fillRect(-OX,0,WL,448);for(let y=0;y<448;y+=16){ctx.fillStyle=y%32?'#18164a':'#1c1a52';ctx.fillRect(-OX,y,WL,16)}}
function campStep(){if(CH.on){ncStep();return}
  if([hit('ArrowUp'),hit('ArrowDown'),hit('ArrowLeft'),hit('ArrowRight')].includes(true)){menuI^=1;sfx('item')}
  if(hit('Escape')){state='title';return}
  if(ok()){sfx('item');if(CHP==='end'){if(menuI===1){chFinale();return}CH=null;HLF.clear();chSave();state='title';return}if(menuI===1){state='title';return}
    if(CHP==='intro'){if(CH.grid)chStartRace();else chStartQuali()}else if(CHP==='qres')chStartRace();else if(CHP==='table')chGo()}}
