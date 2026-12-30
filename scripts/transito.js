// Trânsito dentro da corrida (pista 9, Hora do Rush): carros, motos, caminhões e ônibus andando no mesmo sentido dos karts
// nos trechos largos (CIR.traf). O kart bate neles e perde velocidade e saúde; os rivais desviam. Regras:
//  - cada veículo tem a sua velocidade, bem abaixo da do kart, segura atrás de quem vai mais devagar e troca de faixa
//    quando dá, nunca para cima de um kart que vem perto;
//  - nunca fecham a pista inteira: se todas as faixas ficam ocupadas lado a lado, o de trás tira o pé;
//  - o movimento muda ao longo da corrida: quem sai no fim do trecho volta ao começo como outro veículo, em outra faixa,
//    e de tempos em tempos a rua enche ou esvazia;
//  - de vez em quando um carro que o jogador ultrapassa resolve correr junto por alguns segundos;
//  - no contra o relógio e no desafio o trânsito é sempre o mesmo (sorteio fixo), para os tempos valerem;
//  - no online cada faixa anda em comboio, na mesma velocidade, para todos verem os veículos no mesmo lugar;
//  - na qualificação do campeonato não há trânsito.
// O desenho fica em mundo.js (lê window.LBTRF); sem o mundo 3D não há trânsito. Mudou aqui: rodar monta.js.
module.exports = (s, troca) => {
  s = troca(s, 'function moveK(k,dt){', `// ---------------------------------------------------------------- trânsito na corrida
// tipo: [modelo, comprimento, largura, velocidade mínima e máxima (fração da velocidade do kart), peso na rodovia, peso na avenida, faixa da esquerda?]
const TFK=[['carro',4.2,1.8,.5,.62,20,34,1],['suv',4.4,1.9,.5,.6,10,16,1],['pick',5.2,2,.48,.58,8,12,1],['moto',2.1,.8,.55,.7,10,28,1],
 ['toco',9,2.5,.42,.5,12,6,0],['bau',17.6,2.6,.38,.46,12,0,0],['tanque',18,2.6,.38,.45,8,0,0],['lona',18,2.6,.38,.45,10,0,0],['onibus',13,2.6,.42,.5,10,4,0]];
const TFCOR=['#e8e6e0','#c9ccd0','#c8202a','#f08a2a','#f4f4f2','#1f5fb8','#2a2e36','#2a7a4a','#8d9196','#1f4fa8','#b8261f','#f2c230'];
const TFV=[];window.LBTRF=TFV;let TFS=1,TFC=null,TFM=0,TFH=0,TFO=0,TFN=0,TFA=-1;
const trnd=()=>(TFS=(TFS*16807)%2147483647)/2147483647;
const trVref=()=>CC[cc].v*(CIR.vmul?CIR.vmul[cc]:1);
const trLane=(v,f)=>f*HWA[idxOf(v.s)]+v.jo;
// sorteia tipo, faixa e velocidade (na largada e a cada volta ao começo do trecho)
function trNovo(v){const Z=CIR.traf[v.z],av=Z[2]===0;let tot=0;for(const t of TFK)tot+=t[av?6:5];let r=trnd()*tot,k=0;for(;k<TFK.length;k++){r-=TFK[k][av?6:5];if(r<0)break}k=Math.min(k,TFK.length-1);
  const t=TFK[k],fx=Z[3],ok=fx.map((f,i)=>i).filter(i=>t[7]||i>0||fx.length<3);v.k=k;v.g=t[0];v.len=t[1];v.wid=t[2];v.f=ok[Math.floor(trnd()*ok.length)];v.jo=k===3?(trnd()<.5?-1:1)*(.9+trnd()*.5):(trnd()-.5)*.5;
  v.q=TFM?.45:t[3]+trnd()*(t[4]-t[3]);v.cor=TFCOR[Math.floor(trnd()*TFCOR.length)];v.rc=0;v.lc=2+trnd()*4;v.slow=0;v.pas=0;return v}
function trafInit(){TFV.length=0;TFC=null;TFH=0;TFN=0;TFA=-1;if(!CIR||!CIR.traf||!(window.R3D&&R3D.on)||QL)return; // na qualificação a pista fica fechada ao trânsito: o tempo de referência dos rivais também é sem ele
  TFM=typeof NET!=='undefined'&&NET?1:0;TFS=TFM||(typeof TTM!=='undefined'&&TTM)?90210:1+Math.floor(Math.random()*2147483000);TFO=trnd()*6.28;
  CIR.traf.forEach((Z,z)=>{const av=Z[2]===0;let s=Z[0]+20+trnd()*60;while(s<Z[1]-20){const v=trNovo({z,s,d:0,v:0,off:0,al:1});v.d=v.dt=trLane(v,Z[3][v.f]);v.v=v.q*trVref();if(!(s>S0-90&&s<S0+25)&&!(Z[3].length>1&&Z[3].every((f,j)=>j===v.f||TFV.some(o=>o.z===z&&o.f===j&&Math.abs(o.s-s)<50))))TFV.push(v);
    s+=v.len+(trnd()<(av?.25:.3)?(av?90:120)+trnd()*(av?80:180):28+trnd()*(av?42:55))}})}
function trafStep(dt){if(!TFV.length||state!=='race'&&state!=='done'&&state!=='count')return;const VR=trVref(),onda=.5+.5*Math.sin(raceT/21+TFO);TFH-=dt;TFN-=dt;
  // aviso ao jogador, 200 m antes de cada trecho com trânsito
  if(PL&&state==='race'&&!PL.fin)CIR.traf.forEach((Z,z)=>{const e=((Z[0]-PL.s)%L+L)%L;if(e<200&&e>150&&TFA!==z&&PL.v>8){TFA=z;msg=Z[2]?'CAMINHÕES NA PISTA: DESVIE!':'TRÂNSITO NA AVENIDA: DESVIE!';msgT=2.2}else if(e>400&&TFA===z)TFA=-1});
  for(const v of TFV){const Z=CIR.traf[v.z],fx=Z[3];
    if(v.off>0){v.off-=dt;if(v.off<=0){if(!TFM&&KARTS.some(k=>!k.dq&&Math.abs(k.s-Z[0])<90))v.off=.5;else{trNovo(v);v.s=Z[0];v.d=v.dt=trLane(v,fx[v.f]);v.v=v.q*VR;v.off=0}}continue}
    // quem vai na frente, na mesma faixa (veículo ou kart)
    let gap=1e9,lv=0;for(const o of TFV){if(o===v||o.off>0||o.z!==v.z)continue;const e=o.s-v.s-(o.len+v.len)/2;if(e>-2&&e<gap&&Math.abs(o.d-v.d)<(o.wid+v.wid)/2+.5){gap=e;lv=o.v}}
    for(const k of KARTS){if(k.dq||k.sim)continue;const e=k.s-v.s-v.len/2-1;if(e>-1&&e<gap&&e<60&&Math.abs(k.d-v.d)<v.wid/2+1){gap=e;lv=Math.max(0,k.v)}}
    let alvo=v.q*VR*(v.slow>0?.7:1);if(v.rc){alvo=TFC&&TFC.v===v?VR*TFC.q:alvo}v.slow-=dt;
    const seg=6+v.v*(v.rc?.5:1.1);if(gap<seg)alvo=Math.min(alvo,lv-(seg-gap)*.4);
    v.v+=clamp(alvo-v.v,-(gap<seg*.5?11:6)*dt,(v.rc?9:2.5)*dt);if(v.v<0)v.v=0;
    // troca de faixa quando está preso atrás de alguém mais lento
    v.lc-=dt;if(!TFM&&v.lc<0&&gap<seg*1.3&&lv<v.q*VR-1.5&&Math.abs(v.d-v.dt)<.2){v.lc=v.rc?1.2:3+trnd()*4;const op=[v.f-1,v.f+1].filter(i=>i>=0&&i<fx.length&&(TFK[v.k][7]||i>0||fx.length<3));
      for(const i of trnd()<.5?op:op.reverse()){const d=trLane(v,fx[i]);if(TFV.some(o=>o!==v&&!(o.off>0)&&o.z===v.z&&Math.abs(o.dt-d)<(o.wid+v.wid)/2+.6&&o.s-v.s>-(22+o.v*.4)&&o.s-v.s<30+v.v*.5))continue;
        if(KARTS.some(k=>!k.dq&&Math.abs(k.d-d)<v.wid/2+2.2&&k.s-v.s>-(25+Math.max(0,k.v-v.v)*2.2)&&k.s-v.s<16))continue;
        // não fecha a pista: tem de sobrar uma faixa livre ao lado
        const oc=fx.map((f,j)=>j===i||TFV.some(o=>o!==v&&!(o.off>0)&&o.z===v.z&&o.f===j&&Math.abs(o.s-v.s)<34));if(oc.every(Boolean))continue;v.f=i;break}}
    v.dt=trLane(v,fx[v.f]);v.d+=clamp(v.dt-v.d,-(v.rc?2.6:1.7)*dt,(v.rc?2.6:1.7)*dt);
    v.s+=v.v*dt;const u=Math.min(v.s-Z[0],Z[1]-v.s);v.al=clamp(u/45,.02,1);v.al=v.al*v.al*(3-2*v.al);
    if(v.s>=Z[1]){if(TFC&&TFC.v===v)TFC=null;v.off=TFM?.01:.5+trnd()*(2+10*(1-onda));v.al=0}}
  // lado a lado fechando todas as faixas: o de trás tira o pé
  if(TFN<0){TFN=.5;for(const v of TFV){if(v.off>0||v.slow>0)continue;const fx=CIR.traf[v.z][3];let n=0;for(let j=0;j<fx.length;j++)if(j===v.f||TFV.some(o=>o!==v&&!(o.off>0)&&o.z===v.z&&o.f===j&&o.s>=v.s&&o.s-v.s<48+o.len/2))n++;if(n===fx.length)v.slow=4+trnd()*2}}
  // o carro que resolve correr junto com o jogador
  if(TFC){TFC.t-=dt;const v=TFC.v;if(TFC.t<=0||CIR.traf[v.z][1]-v.s<220){v.rc=0;TFC=null}}
  else if(!TFM&&PL&&!PL.fin&&state==='race')for(const v of TFV){if(v.off>0||v.k>3||v.pas)continue;if(PL.s>v.s+2&&PL.s<v.s+18){v.pas=1;if(trnd()<.3&&CIR.traf[v.z][1]-v.s>600&&PL.v>VR*.6){v.rc=1;TFC={v,t:8+trnd()*7,q:.86+trnd()*.1};msg=v.k===3?'UMA MOTO QUER CORRER JUNTO!':'UM CARRO QUER CORRER JUNTO!';msgT=2.2;buzina(1)}}}}
function buzina(q){if(TFH>0||!AC)return;TFH=q?1.2:2.5;const t=AC.currentTime;for(const [a,b] of q?[[0,.12],[.17,.3]]:[[0,.38]])for(const f of [415,494])tone(f,b,'square',.035,t+a)}
// kart x veículo: caixa alinhada com a pista; por trás o kart cai para a velocidade do veículo, de lado raspa
function bateTraf(k,dt){if(k.sim||k.net)return;for(const v of TFV){if(v.off>0||v.al<.6)continue;const e=k.s-v.s;if(Math.abs(e)>v.len/2+4||Math.abs(k.d-v.d)>v.wid/2+3)continue;
    const p=ptAt(v.s,v.d),i=idxOf(v.s),c=TNX[i],s=TNY[i],dx=k.x-p[0],dy=k.y-p[1],u=dx*c+dy*s,w=dy*c-dx*s,A=v.len/2+.7,B=v.wid/2+.62;if(Math.abs(u)>=A||Math.abs(w)>=B)continue;
    if(Math.abs(elv(k.s)+(k.hz||0)-elv(v.s))>2.2)continue;
    // sai pelo lado mais perto que não caia dentro do muro
    let m=null;for(const [f,x,y,l] of [[A-u,c,s,0],[A+u,-c,-s,2],[B-w,-s,c,1],[B+w,s,-c,3]]){const pp=proj(k.x+x*f,k.y+y*f,k.idx),W=(pp.d>0?MUS.r:MUS.l)[pp.i],q=f+(Math.abs(pp.d)>W+.05?50:0);if(!m||q<m.q)m={q,f,x,y,l}}
    k.x+=m.x*m.f;k.y+=m.y*m.f;const vx=Math.cos(k.m)*k.v-c*v.v,vy=Math.sin(k.m)*k.v-s*v.v,into=-(vx*m.x+vy*m.y);
    if(m.l===2){// de traseira
      if(into>1){dano(k,'muro',into*.8,parte(k,-m.x,-m.y));if(k.bump<=0){k.bump=.35;if(k===PL){sfx('bump');treme1(into*.25);buzina(0)}}k.v=Math.min(k.v,v.v*.9);v.v+=Math.min(2.5,into*.08)}}
    else if(m.l===0){if(k.v<v.v){k.v=Math.min(v.v,k.v+12*dt);v.v*=.98}}
    else if(into>.5){dano(k,'muro',into*1.6+Math.abs(k.v-v.v)*.06,parte(k,-m.x,-m.y));if(k.bump<=0){k.bump=.3;if(k===PL){sfx('bump');treme1(1+into*.3);buzina(0)}}k.v-=Math.min(Math.abs(k.v)*.12,1.2+into*.6)*Math.sign(k.v);
      // endireita ao longo do veículo
      const ta=Math.atan2(s,c),tg=Math.cos(adiff(k.m,ta))>0?ta:ta+Math.PI;k.m+=adiff(tg,k.m)*.45;k.a+=adiff(tg,k.a)*.25}}}
// rivais (e o piloto automático): para onde desviar. d0 = lateral que o kart queria; devolve {d, v} ou null
function trafDesvio(k,d0,hw){if(!TFV.length||k.sim)return null;const J=[];let alvo=null,best=1e9;
  for(const v of TFV){if(v.off>0||v.al<.3)continue;const e=v.s-k.s-v.len/2,cl=Math.max(0,k.v-v.v),al=20+cl*2.2;if(e<-v.len-1||e>al+35)continue;J.push(v);if(e>al)continue;
    const m=v.wid/2+1.35;if((Math.abs(v.d-k.d)<m||Math.abs(v.d-d0)<m||Math.abs(v.dt-d0)<m)&&e<best){best=e;alvo=v}}
  if(!alvo)return null;const v=alvo,cl=Math.max(0,k.v-v.v),livre=d=>J.every(o=>Math.abs(o.d-d)>=o.wid/2+1.15&&Math.abs(o.dt-d)>=o.wid/2+1.15);let op=null,bq=1e9;
  // vagas: dos dois lados de cada veículo à frente e a linha que o kart já queria
  for(const o of J)for(const d of [o.d-o.wid/2-1.5,o.d+o.wid/2+1.5,o.dt-o.wid/2-1.5,o.dt+o.wid/2+1.5,d0]){if(Math.abs(d)>hw+.3||!livre(d))continue;const q=Math.abs(d-k.d)+Math.abs(d-d0)*.15;if(q<bq){bq=q;op=d}}
  if(op===null)return{d:k.d,v:Math.max(4,v.v-1+Math.max(0,best)*.25)};
  // ainda atrás do veículo, sem ter saído para o lado: segura o pé
  const fora=Math.abs(k.d-v.d)>v.wid/2+1;return{d:clamp(op,-hw,hw),v:!fora&&best<6+cl*.5?v.v+2+Math.max(0,best)*1.2:99}}
function moveK(k,dt){`);
  s = troca(s, 'if(window.R3D&&R3D.on&&R3D.parados){if(!CPA||CPA.t!==R3D.parados)parados();batePara(k,dt)}', 'if(window.R3D&&R3D.on&&R3D.parados){if(!CPA||CPA.t!==R3D.parados)parados();batePara(k,dt)}if(TFV.length)bateTraf(k,dt);');
  // rivais desviam do trânsito
  s = troca(s, 'const hw=HWA[ja]-1.0,ER=erroIA(k,dt);const t2=ptAt(k.s+la,ER?ER*(hw+7):clamp(RL[ja]+k.lane+dodge,-hw,hw));', 'const hw=HWA[ja]-1.0,ER=erroIA(k,dt),TFD=trafDesvio(k,clamp(RL[ja]+k.lane+dodge,-hw,hw),hw);const t2=ptAt(k.s+(TFD?Math.min(la,9+k.v*.3):la),ER&&!TFD?ER*(hw+7):TFD?TFD.d:clamp(RL[ja]+k.lane+dodge,-hw,hw));');
  s = troca(s, 'if(ER)vt*=1.2;const acc=k.v<vt,brk=k.v>vt+2;', 'if(ER)vt*=1.2;if(TFD&&TFD.v<vt)vt=TFD.v;const acc=k.v<vt,brk=k.v>vt+2;');
  // o trânsito anda junto com a corrida
  s = troca(s, '  // rubber band\n', '  trafStep(dt);\n  // rubber band\n');
  s = troca(s, "if(state==='count'){if(paused)return;count-=dt;", "if(state==='count'){if(paused)return;trafStep(dt);count-=dt;");
  s = troca(s, 'if(!MUS||MUS.t!==TX)muroSuave();hlStart()}', 'if(!MUS||MUS.t!==TX)muroSuave();trafInit();hlStart()}');
  s = troca(s, 'DIAP=[0,3,1,5,2,6,4,7]', 'DIAP=[0,3,1,5,2,6,4,7,8,9]'); // as pistas 9 e 10 do menu entram no desafio do dia
  return s;
};
