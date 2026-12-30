// Clima do circuito 11 (pedidos de Jader, 29 dez 2026): larga com sol e 15 graus, esfria e venta, o céu fecha, trovoada, chuva e temporal, com a água subindo.
// Tudo anda com a corrida (o avanço de quem está na frente), então todos no online veem o mesmo tempo. Vale para pistas com `temp`.
// No contra o relógio e na qualificação o tempo fica parado no frio com vento, para as voltas serem comparáveis.
// O desenho (céu, raios, chuva, árvores, folhas, água) está em temporal.js; aqui ficam as regras, a física e o som.
const CODIGO = `
// ---------------------------------------------------------------- temporal
let TMPO=null;
const TPF=[[0,'DIA DE SOL'],[.13,'FRIO E VENTO'],[.25,'TEMPO FECHANDO'],[.36,'TROVOADA'],[.44,'CHUVA'],[.64,'TEMPORAL']];
// lugares abertos (parque, beira do rio, contorno do Pirâmide) recebem o vento de frente; as ruas do centro são abrigadas
const TPX=[[40,140,.55],[640,1420,1],[1960,3480,1],[4560,4740,.8]];
function tpAberto(s){let o=.3;for(const [a,b,f] of TPX){const u=smst(a-60,a+20,s)*(1-smst(b-20,b+60,s));o=Math.max(o,f*u)}return o}
function tpIni(fixo){if(!CIR.temp){TMPO=null;if(window.R3D)R3D.tempo=null;return}
  TMPO={p:0,fixo:!!fixo,esc:0,chuva:0,molha:0,agua:0,vt:.5,raj:0,ang:-1.1,vx:0,vy:0,raio:null,prox:9,fase:0,temp:9,avr:0,al:[]};RAIN={a:0,len:0};restorePud();
  if(!fixo){tpPocas();tpBaixadas()}if(window.R3D)R3D.tempo=TMPO;tpPasso(0)}
// poças: sempre nos mesmos lugares, para dar para aprender a pista; encostam num lado e deixam passagem livre
function tpPocas(){let q=7919;const rn=()=>{q=(q*16807)%2147483647;return q/2147483647},n=[8,12,16][cc];
  for(let t=0;t<900&&PUD.length<n;t++){const s=rn()*L,i=idxOf(s),hw=HWA[i];if(hw<3.6||((s-S0+L)%L)<90||((S0-s+L)%L)<50)continue;
    let crv=false;for(let b=-20;b<80;b+=4)if(Math.abs(K[idxOf(s-b+L)])>1/48){crv=true;break}if(crv)continue;
    const r=1.15+rn()*.95,g=rn()<.5?-1:1,d=g*Math.max(0,hw-.3-r*.65-rn()*1.3);if(hw+Math.abs(d)-r<3.3)continue;
    if(PUD.some(p=>Math.abs(((p.s-s+L*1.5)%L)-L/2)<110))continue;const c=ptAt(s,d);PUD.push({s,d,r,R:r,k:0,ini:.04+rn()*.4,x:c[0],y:c[1]})}}
// baixadas: nos pontos mais baixos do relevo a água junta de calçada a calçada e o nível sobe com a chuva
function tpBaixadas(){const c=[];for(let i=0;i<N;i++){const s=i*DS;if(((s-S0+L)%L)<120||((S0-s+L)%L)<80)continue;const z=ELV[i];let ok=true;for(let b=-40;b<=40&&ok;b+=2)if(ELV[idxOf(s+b+L)]<z-.001)ok=false;if(!ok)continue;
    let crv=0;for(let b=-24;b<=24;b+=4)crv=Math.max(crv,Math.abs(K[idxOf(s+b+L)]));if(crv>1/40)continue;
    const alto=Math.min(...[-70,70].map(b=>ELV[idxOf(s+b+L)]-z));if(alto<.35)continue;c.push({s,z,alto})}
  c.sort((a,b)=>b.alto-a.alto);for(const o of c){if(TMPO.al.length>=4)break;if(TMPO.al.some(q=>Math.abs(((q.s-o.s+L*1.5)%L)-L/2)<260))continue;
    let a=o.s,b=o.s;while(o.s-a<32&&ELV[idxOf(a-DS+L)]<o.z+.24)a-=DS;while(b-o.s<32&&ELV[idxOf(b+DS)]<o.z+.24)b+=DS;TMPO.al.push({s:o.s,z:o.z,a,b,nv:0})}
  for(let i=PUD.length;i--;)if(TMPO.al.some(q=>Math.abs(((q.s-PUD[i].s+L*1.5)%L)-L/2)<60))PUD.splice(i,1)}
function tpFundo(s){let f=0;for(const q of TMPO.al){const d=((s-q.s+L*1.5)%L)-L/2;if(d<q.a-q.s-2||d>q.b-q.s+2||q.nv<=0)continue;f=Math.max(f,q.z+q.nv-elv(s))}return f}
function tpPasso(dt){if(!TMPO)return;const T=TMPO;
  let p=0;for(const k of KARTS)if(!k.dq&&k.prog>p)p=k.prog;p=T.fixo?.24:clamp(p/(LF*LAPS),0,1);T.p=p=Math.max(T.p,p);
  const frio=smst(.08,.23,p);T.sol=1-frio; // sol: 1 na largada, 0 quando o frio e o vento já chegaram
  T.esc=.12*smst(.1,.24,p)+.55*smst(.14,.44,p)+.33*smst(.46,.66,p)-.14*smst(.88,1,p);
  T.chuva=.14*smst(.40,.46,p)+.36*smst(.46,.56,p)+.5*smst(.60,.69,p)-.4*smst(.88,.97,p);
  T.molha=smst(.42,.52,p);T.agua=smst(.45,.80,p);T.temp=15-6*smst(.04,.24,p)-2*smst(.2,.36,p)-3*smst(.3,.5,p)-smst(.6,.75,p);
  // rajadas: soma de ondas lentas pelo relógio da corrida (igual para todos), mais fortes quando o tempo vira
  const t=raceT+(state==='count'?-count:0),g=Math.sin(t*.52)+.6*Math.sin(t*.87+1.7)+.4*Math.sin(t*1.63+.4),base=.03+.31*frio+.22*smst(.18,.40,p)+.3*smst(.6,.7,p)-.15*smst(.9,1,p);
  T.raj=clamp((g-.35)/1.25,0,1);T.vt=clamp(base*(.55+.95*T.raj)+.03+.07*frio,0,1);const an=T.ang+.35*Math.sin(t*.11);T.vx=Math.cos(an)*T.vt;T.vy=Math.sin(an)*T.vt;
  for(const q of PUD){const a=clamp((T.agua-q.ini)/.5,0,1);q.k=Math.sqrt(a);q.r=Math.max(.05,q.R*q.k)}
  for(const q of T.al)q.nv=.24*smst(.3,1,T.agua);
  // avisos de cada mudança de tempo
  let f=0;for(let i=0;i<TPF.length;i++)if(p>=TPF[i][0])f=i;if(f!==T.fase){T.fase=f;if(state==='race'&&PL&&!PL.fin){msg=['','ESFRIOU E COMEÇOU A VENTAR','O TEMPO ESTÁ FECHANDO','TROVOADA CHEGANDO!','COMEÇOU A CHOVER!','TEMPORAL! CUIDADO COM A ÁGUA'][f];msgT=2.2}}
  if(!T.fixo&&T.raj>.55&&!T.avr&&p>.16&&state==='race'&&msgT<=0){T.avr=1;msg='RAJADA DE VENTO! SEGURE O KART';msgT=2}
  // raios: distantes no começo da trovoada, perto no temporal; no mínimo 4 s entre um e outro, para não piscar demais
  if(p>.34&&state!=='title'){T.prox-=dt;if(T.prox<=0){const perto=Math.random()<.15+.6*smst(.48,.68,p),d=perto?.25+Math.random()*.6:1.4+Math.random()*2.2;T.prox=(p>.6&&p<.9?4:6)+Math.random()*(p>.6?4:6);
    T.raio={t:0,f:perto?1:.45,az:cam.a+(Math.random()-.5)*1.7,sem:Math.random()*90,perto};trovao(d*1.15,perto?1:.5)}}
  if(T.raio){T.raio.t+=dt;if(T.raio.t>1.1)T.raio=null}T.clarao=tpClarao()}
// clarão do raio: dois pulsos e some
const tpClarao=()=>{const r=TMPO&&TMPO.raio;if(!r)return 0;const t=r.t;return r.f*(t<.05?t/.05:t<.13?1-(t-.05)/.08*.7:t<.18?.3+(t-.13)/.05*.45:Math.max(0,.75*Math.exp(-(t-.18)*5)))};
// vento no kart: empurra de lado, segura de frente e ajuda pelas costas; colado atrás de outro kart ou no meio dos prédios pega menos
function tpVento(k,dt){const e=tpAberto(k.s)*(k.draft?.35:1)*(k.hz>0?1.7:1)*(Math.abs(k.v)>4?1:0);k.x+=TMPO.vx*2.2*e*dt;k.y+=TMPO.vy*2.2*e*dt}
const tpFrente=k=>1+.035*tpAberto(k.s)*(Math.cos(k.m)*TMPO.vx+Math.sin(k.m)*TMPO.vy);
// baixada alagada: a água segura o kart e, rápido demais, ele boia e não obedece ao volante; devagar passa firme
function tpAlaga(k,vm0,dt){if(k.hz>0||k.v<4)return;const f=clamp(tpFundo(k.s)/.2,0,1);if(f<.08){k.al=0;return}
  const u=k.v/vm0;k.v-=f*u*u*17*dt;if(u>.58)k.aq=Math.max(k.aq||0,.1);if(!k.al){k.al=1;k.yk=0;splash(k,1);if(k===PL){sfx('agua');msg=u>.58?'BAIXADA ALAGADA! MANTENHA RETO':'BAIXADA ALAGADA';msgT=1.6}}else if(Math.random()<dt*14)splash(k,1,.3)}
// ---- som: vento, chuva e trovão feitos na hora, com ruído filtrado
let tpS=null,TPB=null;
function tpRuido(){if(TPB)return TPB;const n=AC.sampleRate*3|0;TPB=AC.createBuffer(1,n,AC.sampleRate);const a=TPB.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;return TPB}
function trovao(at,f){if(!AC||paused)return;const t=AC.currentTime+at,dur=f>.8?4.6:6,o=AC.createBufferSource(),lp=AC.createBiquadFilter(),g=AC.createGain();o.buffer=tpRuido();o.loop=true;lp.type='lowpass';lp.frequency.setValueAtTime(f>.8?900:220,t);lp.frequency.exponentialRampToValueAtTime(70,t+dur*.7);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.95*f,t+(f>.8?.03:.5));for(let i=1;i<9;i++){const u=i/9;g.gain.linearRampToValueAtTime(Math.max(.0001,f*(1-u)*(.35+Math.random()*.6)),t+dur*u)}g.gain.linearRampToValueAtTime(.0001,t+dur);o.connect(lp);lp.connect(g);g.connect(AC.destination);o.start(t,Math.random()*2);o.stop(t+dur+.1);
  // estalo seco do raio que cai perto
  if(f>.8){const c=AC.createBufferSource(),h=AC.createBiquadFilter(),q=AC.createGain();c.buffer=tpRuido();h.type='bandpass';h.frequency.value=1700;h.Q.value=.6;q.gain.setValueAtTime(.0001,t);for(const [a,v] of [[.01,.4],[.05,.08],[.08,.3],[.14,.05],[.19,.18],[.4,.0001]])q.gain.linearRampToValueAtTime(v,t+a);c.connect(h);h.connect(q);q.connect(AC.destination);c.start(t,Math.random()*2);c.stop(t+.5)}}
function tpSom(){if(!AC)return;const on=TMPO&&!paused&&(state==='count'||state==='race'||state==='done');if(!tpS){if(!on)return;const faz=(tipo,f,q)=>{const o=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();o.buffer=tpRuido();o.loop=true;b.type=tipo;b.frequency.value=f;b.Q.value=q;g.gain.value=0;o.connect(b);b.connect(g);g.connect(AC.destination);o.start(0,Math.random()*2);return{b,g}};tpS={v:faz('bandpass',420,1.1),c:faz('highpass',1500,.3),d:faz('lowpass',480,.4)}}
  const t=AC.currentTime,e=on&&PL?.45+.55*tpAberto(PL.s):0;tpS.v.g.gain.setTargetAtTime(on?(.03+.17*TMPO.vt)*e:0,t,.25);tpS.v.b.frequency.setTargetAtTime(on?300+520*TMPO.vt:300,t,.3);tpS.c.g.gain.setTargetAtTime(on?TMPO.chuva*.05:0,t,.3);tpS.d.g.gain.setTargetAtTime(on?TMPO.chuva*TMPO.chuva*.14:0,t,.3)}
// ---- quadro do tempo no alto da tela: fase, temperatura e uma biruta com o lado e a força do vento, visto de quem dirige
function tpHud(){const n=TPF[TMPO.fase][1]+' · '+Math.round(TMPO.temp)+'°C',mo=TMPO.molha>.3;ctx.fillStyle=TMPO.fase===5?'#7a1f2e':mo?'#1f4fb8':TMPO.fase?'#5a6a78':'#a8660f';ctx.fillRect(204,33,184,13);txt(n,284,36,7,'#fff','center',false);
  const a=Math.atan2(TMPO.vy,TMPO.vx)-cam.a-Math.PI/2,l=4+8*TMPO.vt*(PL?tpAberto(PL.s):1);ctx.save();ctx.translate(376,39.5);ctx.rotate(a);ctx.strokeStyle=TMPO.raj>.5?'#ffd23f':'#fff';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(-l/2,0);ctx.lineTo(l/2,0);ctx.lineTo(l/2-3,-2.6);ctx.moveTo(l/2,0);ctx.lineTo(l/2-3,2.6);ctx.stroke();ctx.restore()}
`;
module.exports = (s, troca) => {
  s = troca(s, 'DIAP=[0,3,1,5,2,6,4,7,8]', 'DIAP=[0,3,1,5,2,6,4,7,8,9,10]'); // as pistas 11 e 12 entram no desafio do dia (com o tempo parado no frio com vento)
  s = troca(s, 'let rocket=0,', CODIGO + 'let rocket=0,');
  s = troca(s, 'const wetAt=s=>{if(!RAIN)return 0;', 'const wetAt=s=>{if(!RAIN)return 0;if(TMPO&&CIR.temp)return TMPO.molha*(.62+.38*TMPO.chuva);');
  s = troca(s, '  if(CH)CH.rain=RAIN;', '  if(CH)CH.rain=RAIN;TMPO=null;');
  s = troca(s, 'if(QL)QL.sim=simStart();', 'tpIni(O.q||O.tt);if(QL)QL.sim=simStart();'); // depois dos karts na pista, antes da volta simulada
  s = troca(s, 'function update(dt){\n  time+=dt;', "function update(dt){\n  time+=dt;if(TMPO&&!paused&&(state==='race'||state==='done'||state==='count'))tpPasso(dt);");
  s = troca(s, 'function musicTick(){', 'function musicTick(){tpSom();');
  // física
  s = troca(s, '} // BR-386: até 180 km/h', '} // BR-386: até 180 km/h\n  if(TMPO){vmax*=tpFrente(k);tpAlaga(k,vmax0,dt)}');
  s = troca(s, 'let hit=null;for(const p of PUD){', 'let hit=null;for(const p of PUD){if(p.k<.3)continue;');
  s = troca(s, 'if(hit&&!k.inP&&k.v>6){k.aq=', `if(TMPO&&hit&&!k.inP&&k.v>6){// quanto mais rápido e mais funda a poça, mais o kart boia; abaixo de uns 45% da velocidade máxima só espirra. A roda que pega água puxa para o lado da poça
      const f=clamp((k.v/vmax0-.45)/.42,0,1)*(.5+.5*hit.k),g=Math.sign(hit.d-k.d)||1;splash(k,1,f>.2?1:.5);k.v*=1-.04-.12*f;if(f>.12){k.aq=.3+.75*f;k.yk=g*(.5+Math.random()*.9)*f*[.55,.7,.85][cc]}if(k===PL){sfx('agua');if(f>.12){msg='POÇA! AQUAPLANAGEM';msgT=1.2}}}
    else if(hit&&!k.inP&&k.v>6){k.aq=`);
  { const a = s.indexOf('function physics(k,inp,dt){'), b = s.indexOf('\n  moveK(k,dt)}', a); if (a < 0 || b < 0) throw Error('vento'); s = s.slice(0, b) + '\n  if(TMPO)tpVento(k,dt);' + s.slice(b); }
  s = troca(s, 'for(const p of PUD){let ds=p.s-k.s;', 'for(const p of PUD){if(p.k<.3)continue;let ds=p.s-k.s;');
  s = troca(s, "if(k===PL&&RAIN){const z=", "if(k===PL&&RAIN&&!TMPO){const z=");
  // cor da chuva e quadro do tempo
  s = troca(s, 'const tk=PL&&state!==\'title\'?wetAt(PL.s):0;', "const tk=TMPO?TMPO.chuva:PL&&state!=='title'?wetAt(PL.s):0;", s.split("const tk=PL&&state!=='title'?wetAt(PL.s):0;").length - 1);
  s = troca(s, "if((WIN||CIR.wx&&rainK>.3)&&state!=='title'){", "if(TMPO&&state!=='title')tpHud();else if((WIN||CIR.wx&&rainK>.3)&&state!=='title'){");
  return s;
};
