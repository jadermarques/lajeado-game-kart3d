// Faixa de reparo (escolha de Jader, 30 dez 2026): trecho pintado de verde num lado do asfalto. Quem passa por cima recupera 25% da saúde
// e perde cerca de 1 segundo de ritmo; quem está inteiro não ganha nem perde nada. Vale para o jogador e para os rivais.
// Não é caixinha nem objeto: não some, não se pega e não fica no caminho de quem segue a linha ideal.
// repPronto acha o lugar sozinho, uma a cada 2,4 km mais ou menos: reta, longe da largada, de obra, de salto, de bifurcação e de baixada que alaga,
// do lado oposto ao da linha ideal. É sempre igual na mesma pista, então o online não precisa combinar nada. O desenho está em reparo.js, na raiz.
const CODIGO = `
// ---- faixa de reparo (scripts/motor/reparo.js)
const RPK=2400,RPL=24,RPW=1.35,RPG=.25,RPS=.62,RPT=1.2;let REP=[],RPF=0,RPQ=0;
function repEvita(){const Z=[[S0-110,S0+130]],j=(a,b)=>Z.push([a,b]);if(P2P)j(D.fin-120,D.fin+400);
  if(DV&&DV.br)for(const f of DV.f||[])j(f.i0*DS-90,f.i1*DS+60);if(CIR.obras)for(const v of CIR.obras.z)for(const z of v)j((z.a??z.s)-60,(z.b??z.s)+40);
  for(const s of CIR.salto||[])j(s-50,s+70);if(CIR.vao)j(CIR.vao.a-130,CIR.vao.b+150);for(const b of CIR.bump||[])j(b[0]-40,b[1]+50);for(const h of CIR.hump||[])j(h[0]-20,h[3]+20);
  if(CIR.temp){const t=TMPO;TMPO={al:[]};const p=PUD;PUD=[];tpBaixadas();for(const q of TMPO.al)j(q.a-60,q.b+40);TMPO=t;PUD=p}return Z}
function repPronto(){REP=[];if(!RL)return;const Z=repEvita(),T=(CIR.traf||[]).map(t=>[t[0]-20,t[1]+20]),W=[...(CIR.susto||[]),...(CIR.areia||[]),...(CIR.flut||[])],n=Math.max(1,Math.round(L/RPK)),
  den=(z,s)=>z.some(([a,b])=>[s,s-L,s+L].some(q=>q+RPL>a&&q<b)),I=s=>idxOf(P2P?clamp(s,0,L-2):(s+L*2)%L);
  for(let j=0;j<n;j++){const alvo=S0+(j+.5)*L/n;let m=null;
    for(let e=-L/n*.42;e<L/n*.42;e+=4){const s=P2P?alvo+e:(alvo+e+L)%L;if(P2P&&(s<150||s>L-200)||s+RPL>L-6||den(Z,s))continue;
      let k=0,h=99,r=0,c=0,ld=0;for(let u=-36;u<=RPL+30;u+=2){const i=I(s+u);k=Math.max(k,Math.abs(K[i]));if(u>=-6&&u<=RPL+4){h=Math.min(h,HWA[i]);r+=RL[i];c++}if(u>=0&&u<=RPL)ld=Math.max(ld,Math.abs(SLP[i]))}
      if(h<3.3)continue;r/=c;const sd=r>0?-1:1,d=sd*(h-.85-RPW);if(REP.some(o=>Math.abs(((o.s-s+L*1.5)%L)-L/2)<700))continue;
      const q=k*900+Math.abs(e)/L*n*4+(Math.abs(d-r)<2.2?3:0)+(den(T,s)?8:0)+(den(W,s)?4:0)+ld*20+(onGrv(s)?4:0);if(!m||q<m.q)m={q,s,d,k}}
    if(m)REP.push({s:m.s,d:m.d,l:RPL,w:RPW,k:m.k})}
  REP.sort((a,b)=>a.s-b.s);if(window.R3D&&R3D.on&&R3D.reparo)R3D.reparo(REP)}
function repPerto(s){return REP.some(o=>Math.abs(((o.s+RPL/2-s+L*1.5)%L)-L/2)<45)}
function repDist(o,s){return((o.s-s+L*1.5)%L)-L/2}
function repPasso(k,dt){if(k.sim||k.net||QL||state!=='race'||k.fin||k.dq||!REP.length)return;
  if(k.rpG>0){const g=Math.min(k.rpG,dt*.5,1-k.sd);k.rpG=g>0?k.rpG-g:0;k.sd=Math.min(1,k.sd+g);for(let i=0;i<4;i++)k.pz[i]=Math.max(0,k.pz[i]-g*3.2);if(k===PL){RPF=1.6;RPQ+=g;SDF=0}}
  if(k.rpT>0){k.rpT-=dt;const m=CC[cc].v*(CIR.vmul?CIR.vmul[cc]:1)*RPS;if(k.v>m)k.v=Math.max(m,k.v-34*dt)}
  for(let j=0;j<REP.length;j++){const o=REP[j],e=-repDist(o,k.s);if(k.rpU===j){if(e<-3||e>o.l+25)k.rpU=-1;continue}
    if(e<0||e>o.l||Math.abs(k.d-o.d)>o.w+.35||(k.hz||0)>.05||k.alt&&k.sep)continue;const g=Math.min(RPG,1-k.sd);k.rpU=j;if(g<.01)continue;
    k.rpG=g;k.rpT=RPT*g/RPG;dust(k,.4);if(k===PL){RPQ=0;sfx('reparo');e1Fez('r')}}}
// rivais avariados vão para a faixa; quem disputa mais arrisca mais
function repD(k,ja,x){if(!REP.length||k.sim||k.fin||QL||state!=='race'||k.alt&&k.sep||k.sd>.72-.25*rvE(k).agr)return x;
  for(let j=0;j<REP.length;j++){const o=REP[j],e=repDist(o,k.s);if(k.rpU!==j&&e<62&&e>-o.l*.6)return o.d}return x}
function repMini(m){for(const o of REP){const p=ptAt(o.s+o.l/2,0),x=(p[0]-m.x0)*m.sc,y=(p[1]-m.y0)*m.sc;ctx.fillStyle='#0c3a22';ctx.fillRect(x-5,y-5,10,10);ctx.fillStyle='#3df08a';ctx.fillRect(x-4,y-1.5,8,3);ctx.fillRect(x-1.5,y-4,3,8)}}
`;
module.exports = (s, troca) => {
  s = troca(s, 'function physics(k,inp,dt){\n', CODIGO + 'function physics(k,inp,dt){\n  repPasso(k,dt);\n');
  s = troca(s, 'dvPronto();obPronto();LOADED=ci}', 'dvPronto();obPronto();repPronto();LOADED=ci}');
  // poça não nasce em cima da faixa
  s = troca(s, 'if(PUD.some(p=>Math.abs(((p.s-s+L*1.5)%L)-L/2)<150))continue;', 'if(repPerto(s)||PUD.some(p=>Math.abs(((p.s-s+L*1.5)%L)-L/2)<150))continue;');
  s = troca(s, 'if(PUD.some(p=>Math.abs(((p.s-s+L*1.5)%L)-L/2)<110))continue;', 'if(repPerto(s)||PUD.some(p=>Math.abs(((p.s-s+L*1.5)%L)-L/2)<110))continue;');
  s = troca(s, 'obD(k,ja,rvD(k,RL[ja],dodge,hw))', 'repD(k,ja,obD(k,ja,rvD(k,RL[ja],dodge,hw)))');
  // visor: saúde voltando em verde
  s = troca(s, "if(SDF>0&&SDQ>=.005){", "if(RPF>0&&RPQ>=.005){RPF-=dt;ctx.fillStyle='#5cf09a';ctx.font='700 15px '+FPOS;ctx.fillText('+'+Math.max(1,Math.round(RPQ*100))+'%',37,40)}else if(SDF>0&&SDQ>=.005){");
  s = troca(s, "  ctx.strokeStyle='rgba(0,0,0,.6)';ctx.lineWidth=9;ctx.stroke();ctx.strokeStyle='#d9d4c8';ctx.lineWidth=5;ctx.stroke();\n", "  ctx.strokeStyle='rgba(0,0,0,.6)';ctx.lineWidth=9;ctx.stroke();ctx.strokeStyle='#d9d4c8';ctx.lineWidth=5;ctx.stroke();if(!QL)repMini(m);\n");
  s = troca(s, "  if(k==='beep')tone(440,.25,'square',.1);", "  if(k==='reparo'){[[523,0],[659,.09],[784,.18],[1047,.27]].forEach(([f,a])=>tone(f,.16,'triangle',.11,t+a));return}\n  if(k==='beep')tone(440,.25,'square',.1);");
  // dica das primeiras corridas: aparece quando o kart avariado chega perto da faixa
  s = troca(s, "  if(D.v<3&&PL.draft&&PL.dt2>.3)q='v';", "  if((D.r||0)<3&&PL.sd<.8&&REP.some(o=>{const e=repDist(o,PL.s);return e>60&&e<190}))q='r';\n  else if(D.v<3&&PL.draft&&PL.dt2>.3)q='v';");
  s = troca(s, 'DCT=q===\'d\'?5:4.5;D[q]++;', "DCT=q==='d'?5:4.5;D[q]=(D[q]||0)+1;");
  s = troca(s, "'São 3 por corrida.']}[DCA];", "'São 3 por corrida.'],r:['FAIXA DE REPARO','Passe por cima da faixa verde:','recupera até 25% da saúde.']}[DCA];");
  return s;
};
