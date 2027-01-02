// Trilhas das pistas, instrumentos e quem decide qual toca.
// trilhas: uma por circuito, composições originais no espírito das corridas de 16 bits do Super Nintendo
// (baixo saltando em oitavas, melodia de pulso com vibrato e eco, pratos de virada a cada 8 compassos).
// Cada trilha: bpm; k = nota MIDI da tônica da melodia; b = tônica do baixo; p = um acorde por compasso ("deslocamento+tipo");
// L = melodia, compassos de 16 semicolcheias separados por '|': número = semitons acima de k, '.' = pausa, '-' = segura.
// B = compasso onde começa a parte B (melodia dobrada uma oitava abaixo). Pressão (última volta ou 1/4 final): +14% e meio tom acima.
const CHD={m:[0,3,7],M:[0,4,7],m7:[0,3,7,10],M7:[0,4,7,11],d7:[0,4,7,10]};
const BSP={selva:[0,null,null,0,null,null,12,null,0,null,null,7,null,12,null,null],oct:[0,null,12,null,0,null,12,null,0,null,12,null,0,12,0,12],drive:[0,null,0,null,0,null,0,12,0,null,0,null,0,null,12,null],
  slap:[0,null,12,null,null,0,12,null,0,null,null,12,10,null,7,null],walk:[0,null,null,null,7,null,null,null,12,null,null,null,7,null,null,null],
  pump:[0,null,0,null,12,null,0,null,0,null,0,null,12,null,7,null],oom:[0,null,null,null,-5,null,null,null,0,null,null,null,-5,null,null,null]};
const MTRS=[
 {n:'CENTRO',bpm:152,k:69,b:33,lw:'p25',lv:.15,bs:'oct',bw:'p50',blp:900,bv:.3,stab:'x.....x.....x...',B:8,dw:'acc',
  C:16,cw:'acc',cv:.1,cbs:'oom',cst:'..x...x...x...x.',cdk:'x...x...x...x...',cds:'................',cdh:'..x...x...x...x.',
  H:'0 - 3 - 7 - 3 - 12 - - - 7 - 3 -|2 - -2 - -5 - -2 - 2 - - - 10 - 8 -|7 - - 5 3 - 2 - -2 - 2 - 7 - 5 -|3 - - - 0 - - - 3 - 7 - 12 - - -|'+
    '12 - 10 - 8 - 7 - 3 - 7 - 12 - 7 -|8 - - - 5 - 8 - 12 - - - 8 - 5 -|7 - 10 - 14 - 10 - 7 - 5 - 2 - -2 -|-1 - - - -5 - - - -7 - -5 - -1 - -5 -',
  dk:'x.....x.x.....x.',ds:'....x.......x...',dh:'x.x.x.x.x.x.x.x.',
  p:'0m 3M 8M 10M 0m 3M 8M 7M 8M 10M 7m 0m 8M 10M 7M 7M 3M 10M 10M 3M 3M 8M 10M 7M',
  L:'0 - . 0 3 - 5 - 7 - - - 5 - 3 -|0 - - - -2 - 0 - 3 - - - . . 3 5|7 - . 7 10 - 7 - 5 - - - 3 - 5 -|7 - - - . . 5 7 10 - 12 - 10 - 7 -|'+
    '12 - . 12 10 - 7 - 5 - 7 - 10 - 7 -|3 - - - 5 - 7 - 3 - - - . . 0 2|3 - - 0 -2 - 0 - 3 - 2 - 0 - -2 -|-1 - - - - - . . -5 - -1 - 2 - 5 -|'+
    '12 - - - 10 - 12 - 15 - - - 12 - 10 -|14 - - - - - 12 - 10 - - - 7 - 10 -|7 - - - 10 - 7 - 14 - - - 12 - 10 -|12 - - - - - - - . . 7 - 10 - 12 -|'+
    '15 - - - 14 - 12 - 15 - 17 - 15 - 12 -|14 - - - 17 - - - 14 - 12 - 10 - - -|11 - - - 14 - - - 11 - 7 - 8 - 11 -|14 - - - - - - - - - - - 12 - 11 -|'+
    '3 - 7 - 10 - 7 - 15 - - - 10 - 7 -|5 - 2 - -2 - 2 - 5 - - - 14 - 12 -|10 - - 8 7 - 5 - 2 - 5 - 10 - 8 -|7 - - - 3 - - - 7 - 10 - 15 - - -|'+
    '15 - 14 - 12 - 10 - 7 - 10 - 15 - 10 -|12 - - - 8 - 12 - 15 - - - 12 - 8 -|10 - 14 - 17 - 14 - 10 - 8 - 5 - 2 -|2 - - - -1 - - - -5 - -1 - 2 - -1 -'},
 {n:'BR-386',bpm:162,k:64,b:28,lw:'saw',llp:3200,lv:.12,bs:'drive',bw:'saw',blp:700,bv:.34,pad:1,B:8,
  dk:'x...x...x...x...',ds:'....x.......x...',dh:'x.o.x.o.x.o.x.o.',
  p:'0m 8M 10M 7M 0m 8M 10M 7M 8M 10M 0m 0m 8M 10M 7M 7M',
  L:'7 - - 7 - - 5 - 7 - - 10 - - 7 -|3 - - 3 - - 2 - 3 - - 7 - - 3 -|2 - - 2 - - 0 - 2 - - 5 - - 10 -|11 - - - - - 7 - 11 - - - 14 - - -|'+
    '7 - - 7 - - 5 - 7 - - 10 - - 7 -|3 - - 3 - - 2 - 3 - - 7 - - 3 -|2 - - 2 - - 0 - 2 - - 5 - - 10 -|14 - - - 12 - 11 - 8 - - - 7 - - -|'+
    '15 - - - 14 - 12 - 15 - - - 19 - - -|17 - - - 15 - 14 - 17 - - - 22 - - -|19 - - - - - - - 15 - 17 - 19 - 22 -|24 - - - - - - - . . 22 - 19 - 17 -|'+
    '15 - 12 - 15 - 19 - 24 - - - 22 - 19 -|17 - 14 - 17 - 22 - 26 - - - 24 - 22 -|23 - - - - - 19 - 14 - - - 11 - - -|14 - - - 15 - 14 - 11 - - - 7 - 11 -'},
 {n:'TAQUARI',bpm:140,k:74,b:38,lw:'p50',llp:2200,lv:.13,bs:'slap',bw:'p25',blp:1000,bv:.3,arp:1,pad:1,B:8,
  dk:'x......x..x.....',ds:'....x.......x..x',dh:'hhhhhhhhhhhhhhhh',
  p:'0m7 8M7 10M 7d7 0m7 8M7 10M 7d7 5m7 7m7 8M7 10M 5m7 7d7 0m 0m',
  L:'0 - - - - - - - 2 - 3 - 7 - 5 -|5 - - - - - 3 - 2 - - - -2 - 0 -|2 - - - - - 0 - -2 - - - 0 - 2 -|-1 - - - - - - - -5 - - - . . . .|'+
    '0 - - - 3 - 7 - 12 - - - 10 - 9 -|7 - - - - - 5 - 3 - 2 - 0 - 2 -|7 - - - 5 - - - 2 - - - 5 - 7 -|9 - - - 7 - - - 5 - - - -1 - - -|'+
    '10 - - - 12 - 10 - 7 - - - 5 - 7 -|12 - - - 14 - 12 - 10 - - - 7 - 10 -|15 - - - - - 14 - 12 - - - 10 - 12 -|14 - - - - - - - 17 - 15 - 14 - 12 -|'+
    '10 - - - 15 - 14 - 12 - 10 - 7 - 10 -|11 - - - 14 - - - 17 - 14 - 11 - 7 -|12 - - - - - - - 10 - 9 - 7 - 5 -|3 - - - 2 - - - 0 - - - . . . .'},
 {n:'UNIVALES',bpm:168,k:67,b:31,lw:'p25',lv:.14,bs:'pump',bw:'p50',blp:950,bv:.3,arp:1,stab:'..x..x....x..x..',B:8,
  dk:'x.....x...x.....',ds:'....x.......x.x.',dh:'x.xxx.xxx.xxx.xx',
  p:'0M 7M 9m 5M 0M 7M 5M 7M 9m 5M 0M 7M 9m 5M 2m 7M',
  L:'7 - 9 - 12 - - 9 - - 7 - 4 - 7 -|14 - - 11 - - 9 - 7 - - - . . 7 9|11 - - 12 - - 14 - 16 - - - 14 - 12 -|12 - - - - - - - 11 - - - 9 - 7 -|'+
    '7 - 9 - 12 - - 9 - - 7 - 4 - 7 -|14 - - 11 - - 9 - 14 - - - 16 - 19 -|19 - - - 16 - - - 14 - 12 - 16 - - -|14 - - - - - 12 - 11 - - - 9 - 11 -|'+
    '16 - - - 14 - 16 - 19 - - - 16 - 14 -|12 - - - - - 11 - 12 - 14 - 16 - - -|19 - - - 21 - 19 - 16 - - - 14 - 12 -|14 - - - - - - - 9 - 11 - 14 - 16 -|'+
    '19 - 16 - 19 - 23 - 21 - - - 19 - 16 -|24 - - - 23 - 21 - 19 - - - 16 - 19 -|21 - - - 19 - - - 16 - - - 14 - 12 -|14 - - - - - - - 11 - 12 - 14 - 16 -'},
 // circuito 5: música própria, estrada aberta em ré maior, com cara de viagem que só vai
 {n:'PONTE DE FERRO',bpm:160,k:62,b:26,lw:'p50',lv:.14,bs:'drive',bw:'p25',blp:1000,bv:.28,arp:1,stab:'x..x..x...x..x..',B:8,
  dk:'x...x...x...x.x.',ds:'....x.......x..x',dh:'x.x.x.xxx.x.x.xx',
  p:'0M 0M 5M 7M 9m 5M 0M 7M 5M 7M 9m 2m 5M 7M 0M 7M',
  L:'12 - - 16 - - 19 - 16 - 12 - 14 - 16 -|12 - - - 7 - 9 - 12 - - - . . 12 14|17 - - 16 - - 14 - 12 - 9 - 12 - 14 -|14 - - - - - 11 - 7 - - - 9 - 11 -|'+
    '16 - - 12 - - 9 - 12 - 16 - 17 - 16 -|14 - - - 12 - 9 - 5 - - - 9 - 12 -|16 - - 14 - - 12 - 7 - 12 - 16 - 19 -|19 - - - 17 - 14 - 11 - - - . . . .|'+
    '21 - - - 17 - 21 - 24 - - - 21 - 17 -|23 - - - 19 - 14 - 19 - - - 21 - 23 -|24 - - 21 - - 16 - 21 - - - 19 - 16 -|17 - - - 14 - 17 - 21 - - - 19 - 17 -|'+
    '21 - 17 - 12 - 17 - 21 - 24 - 21 - 17 -|19 - 14 - 11 - 14 - 19 - 23 - 19 - 14 -|16 - - - 19 - 16 - 12 - - - 7 - 12 -|14 - - - 11 - 14 - 19 - - - - - . .'},
 // circuito 6: selva. Tambores em ritmo cruzado, marimba e flauta em lá menor pentatônico, com chamados de bicho; melodia própria
 {n:'JARDIM BOTÂNICO',bpm:138,g:.85,k:57,b:33,lw:'mar',lv:.25,dw:'tri',bs:'selva',bw:'tri',blp:900,bv:.42,stab:'......x.......x.',B:8,
  dk:'x.....x...x.....',ds:'................',dh:'..h...h...h...h.',
  jg:{lo:'x..x..x...x.x...x..x..x...x.x.xx',mi:'..x....x.x....x...x....x.x.x..x.',hi:'....x.x.....x..x....x.x.x...x.x.',wd:'x..x..x...x.x...',sh:'x.xxx.xxx.xxx.xx'},
  cl:[[3,8,'m'],[7,0,'a'],[11,10,'a'],[15,4,'m'],[16,8,'m'],[17,8,'a'],[19,4,'m'],[21,8,'a']],
  p:'0m 0m -2M 0m 0m 5m 7m 0m -4M -2M 0m 0m -4M -2M 5m 7d7 0m 0m 0m 0m 5m 5m 7d7 7d7',
  L:'12 . . 15 . 12 . . 10 . 12 . . . 7 .|12 . . 15 . 17 . 15 . 12 . 10 . . . .|10 . . 14 . 10 . . 17 . 14 . . . 10 .|12 . . 10 . 7 . . . . . . . . . .|'+
    '12 . . 15 . 12 . . 19 . 17 . . . 15 .|17 . . 20 . 17 . . 15 . 17 . . . 12 .|19 . . 17 . 15 . . 14 . 10 . . . 7 .|12 . 12 . . 7 . 10 12 . . . . . . .|'+
    '20 - - 19 - - 15 - 12 - - - 15 - 20 -|22 - - 19 - - 17 - 14 - - - 17 - 22 -|24 - - 22 - - 19 - 15 - - - 19 - 22 -|24 - - - - - 22 - 19 - - - . . . .|'+
    '20 - - 19 - - 15 - 12 - - - 15 - 20 -|22 - - 24 - - 22 - 17 - - - 14 - 17 -|17 - - 20 - - 24 - 20 - - - 17 - 20 -|19 - - 23 - - 19 - 17 - - - 14 - 11 -|'+
    '12 . . . . . 12 . . . . . . . . .|15 . . . . . 12 . . . . . . . . .|12 . . 15 . . 19 . . . . . . . . .|22 . . 19 . . 15 . . . . . . . . .|'+
    '17 . 20 . 24 . 20 . 17 . 20 . 24 . 20 .|17 . 20 . 24 . 27 . 24 . 20 . 17 . 15 .|14 . 17 . 19 . 23 . 19 . 17 . 14 . 11 .|14 . 17 . 19 . 23 . 26 . . . . . . .'}];
// finais: vinheta alegre (sobe e cai no acorde maior, depois volta da vitória em maior) ou lamento (lento, menor, sem bateria)
const MJ={bpm:150,lw:'p25',lv:.16,bs:'walk',bw:'p50',blp:900,bv:.3,stab:'x...x...x...x...',once:1,crash:1,
  dk:'x...x...x...x...',ds:'............xxxx',dh:'x.x.x.x.x.x.x.x.',p:'5M 7M 0M',
  L:'12 - 9 - 5 - 9 - 12 - 17 - - - 16 -|14 - 11 - 7 - 11 - 14 - 19 - - - 17 -|16 - - - - - - - - - - - - - - -'};
const MH={bpm:132,lw:'p25',lv:.12,bs:'walk',bw:'p50',blp:900,bv:.26,arp:1,
  dk:'x.......x.......',ds:'....x.......x...',dh:'x.x.x.x.x.x.x.x.',p:'0M 7M 9m 5M',
  L:'0 - 4 - 7 - 4 - 12 - - - 11 - 7 -|7 - 11 - 14 - 11 - 7 - - - 2 - 4 -|9 - 12 - 16 - 12 - 9 - - - 7 - 4 -|5 - 9 - 12 - 9 - 7 - - - . . . .'};
const MSD={bpm:84,lw:'p50',llp:1600,lv:.12,bs:'walk',bw:'tri',bv:.4,pad:1,p:'0m 5m 7M 0m',
  L:'7 - - - 8 - 7 - 5 - - - 3 - - -|5 - - - 3 - 2 - 0 - - - 2 - 3 -|2 - - - -1 - - - 2 - - - 5 - - -|0 - - - - - - - - - - - . . . .'};
function cTrk(S,k,b){const T=Object.assign({},S);T.k=k;T.b=b;T.P=S.p.split(' ').map(c=>{const m=/^(-?\d+)(.+)$/.exec(c);return[+m[1],CHD[m[2]]]});
  T.F=S.L.split('|').flatMap(bar=>{const t=bar.trim().split(/\s+/).map(x=>x==='.'||x==='-'?x:+x);if(t.length!==16)console.warn('compasso',S.n,bar);return t});
  if(S.H)T.HF=S.H.split('|').flatMap(bar=>bar.trim().split(/\s+/).map(x=>x==='.'||x==='-'?x:+x));return T}
//<M7
// ---- circuito 7: noite de cidade grande. Três propostas originais (disco com cordas, synth de avenida, funk de metais)
function mClap(t,v){for(const q of[0,.011,.023])mNoise(t+q,v*(q?.7:1),1300,q>.02?.055:.012,.4)}
const nAt=(T,j,b)=>{const n=T.F[j%T.F.length];if(typeof n!=='number')return null;const i=j&15;let h=1;while(h<(b||16)-i&&T.F[j+h]==='-')h++;return[n,h]};
const vo=(q,lo)=>{while(q<lo)q+=12;while(q>=lo+12)q-=12;return q};
function dBase(T,s){const N=T.F.length,j=s%N,bar=j>>4,i=j&15,[cr,ct]=T.P[bar%T.P.length];return{j,bar,i,cr,ct,tp:MU.tp,k:T.k+MU.tp,b:T.b+MU.tp,sec:bar>>3,last:bar%8===7,m:nAt(T,j)}}
function dDrum(T,q,t,sp,o){const{i,bar,last}=q;if(!(o.brk&&i>=8&&last)){if(i%4===0)mKick(t,.6);if(i===4||i===12)mClap(t,.2);if(i%4===2)mNoise(t,.12,7500,.05,.3);else mNoise(t,i%4===0?.03:.045,9000,.013)}
  else{if(i===8||i===10||i>=12)mSnare(t,.12+.02*i);if(i===8)mKick(t,.6)}if(i===0&&bar%8===0)mNoise(t,.16,4200,.45,2.2);if(MU.press&&i%2===1)mNoise(t,.05,9500,.012)}
// 1) disco: baixo em oitavas, cordas, guitarra de contratempo e metais
function stDisco(T,s,t,sp){const q=dBase(T,s),{i,cr,ct,k,b,sec,bar,last}=q;dDrum(T,q,t,sp,{brk:1});
  const bp=[0,null,12,0,null,0,12,null,0,null,12,0,null,ct[2],12,10][i];if(bp!==null)mNote(b+cr+(i===15&&ct.length>3?ct[3]:bp),t,sp*.9,'p50',.32,{lp:1000,sus:.6});
  if('..x..x.x..x..x.x'[i]==='x')for(const c of ct.slice(1))mNote(vo(k-12+cr+c,58),t,.05,'p12',.055,{lp:3600,sus:.3,dec:.02});
  if(i===0)for(const c of ct.slice(0,3))oNote(vo(k+cr+c,62),t,sp*15,.032,{lp:1900,at:.12,dt:9,send:1});
  if(sec!==2&&bar%2===1&&(i===10||i===13))for(const c of ct.slice(0,3))oNote(vo(k+cr+c,64),t,sp*(i===13?2:1),.06,{lp:3400,at:.012,dt:5});
  if(last&&i>=8){const r=ct[(i-8)%3]+12*((i-8)/3|0);oNote(vo(k+cr,60)+r,t,sp*.9,.05,{lp:3200,at:.01,dt:8})}
  if(q.m){const[n,h]=q.m,d=h*sp*.92;oNote(k+n,t,d,.115,{lp:sec===2?2600:3300,at:.018,dt:8,vib:1,send:1});if(sec===1)oNote(k+n+12,t,d,.055,{lp:4200,at:.03,dt:10,send:1});if(sec===2)oBell(k+n+12,t,.05)}}
// 2) avenida: arpejo de sintetizador, baixo pulsante, bateria com eco e melodia larga
function stAven(T,s,t,sp){const q=dBase(T,s),{i,cr,ct,k,b,sec,bar,last}=q;
  if(i%4===0)mKick(t,.6);if(i===4||i===12){mSnare(t,.3);mNoise(t,.13,1500,.12,.6)}mNoise(t,i%4===2?.09:.035,8200,i%4===2?.035:.012);if(last&&i>=10)mTom(t,[196,196,147,147,110,98][i-10],.34,.28);if(i===0&&bar%8===0)mNoise(t,.16,4200,.5,2.4);
  mNote(b+cr+(i%8===7?12:i%4===3?ct[2]:0),t,sp*.7,'saw',.2,{lp:i%4===0?700:1050,sus:.6});
  const ar=[0,1,2,3,2,1,2,3][i%8],oc=ct.concat(ct[0]+12);mNote(vo(k+cr,60)+oc[ar%oc.length]+(sec===1&&i>=8?12:0),t,sp*.8,'p25',.05,{lp:2600+900*Math.sin(s/22),sus:.4,dec:.05,send:1});
  if(i===0)for(const c of ct.slice(0,3))oNote(vo(k+cr+c,57),t,sp*15.4,.036,{lp:1300,at:.2,dt:11,send:1});
  if(q.m){const[n,h]=q.m,d=h*sp*.95;mNote(k+n,t,d,'acc',.15,{vib:1,send:1});if(sec===1)mNote(k+n-12,t,d,'p50',.06,{lp:2000,send:1});if(sec===2)oBell(k+n+12,t,.045)}}
// 3) funk de teatro: suingue, baixo estalado, metais em bloco, piano elétrico e sax
function stFunk(T,s,t0,sp){const q=dBase(T,s),{i,cr,ct,k,b,sec,bar,last}=q,t=t0+(i&1?sp*.24:0);
  if('x..x..x...x..x..'[i]==='x')mKick(t,i?.5:.62);if(i===4||i===12){mSnare(t,.24);mClap(t,.13)}else if(i===7||i===9||i===15)mSnare(t,.06);mNoise(t,i%4===2?.1:i&1?.035:.055,8200,i%4===2?.04:.014);if(i===0&&bar%8===0)mNoise(t,.15,4200,.45,2.2);
  const g=[0,null,null,0,null,10,12,null,null,0,null,ct[2],null,ct[2],10,11][i];if(g!==null){mNote(b+cr+g,t,sp*(g===12?.45:.85),'p50',g===12?.27:.34,{lp:g===12?2200:950,sus:.55});if(g===12)mNoise(t,.05,2500,.01)}
  if(i===2||i===5||i===10||i===13)for(const c of ct.slice(1)){const m=vo(k+cr+c,60);mNote(m,t,sp*1.3,'sine',.075,{sus:.5,send:1});mNote(m+12,t,.05,'tri',.022,{sus:.2,dec:.03})}
  if(bar%4===3&&(i===0||i===3||i===6||i===10)||sec===1&&bar%2===0&&(i===10||i===12))for(const c of ct.slice(0,3))oNote(vo(k+cr+c,65),t,sp*(i===10?2.4:.9),.075,{lp:3600,at:.01,dt:5});
  if(q.m){const[n,h]=q.m,d=h*sp*.9;if(sec===1)oNote(k+n,t,d,.12,{lp:3500,at:.014,dt:6,vib:1,send:1});else mNote(k+n,t,d,'p25',.16,{lp:2300,vib:1,send:1})}}
MTRS.push( {n:'NOITE',bpm:124,k:69,b:33,step:stDisco,p:'0m7 5d7 0m7 5d7 -4M7 -2M 3M7 7d7 5m7 -2M 3M7 -4M7 5m7 7d7 0m7 0m7 0m7 5d7 0m7 5d7 -4M7 -2M 7d7 7d7',
  L:'0 . 0 . 3 - 5 . 7 - - - . . 5 7|9 - 7 . 5 - 3 . 5 - - - . . . .|0 . 0 . 3 - 5 . 10 - - - 9 - 7 -|5 - - - - - 3 5 . 3 0 - . . . .|8 - - 7 - - 8 - 12 - - - 10 - 8 -|10 - - 9 - - 10 - 14 - - - 12 - 10 -|15 - - 14 - - 12 - 10 - 7 - 10 - 12 -|11 - - - 14 - - - 17 - - - 14 - 11 -|'+
   '17 - - - 15 - 12 - 15 - - - 12 - 8 -|14 - - - 12 - 10 - 14 - - - 17 - 14 -|15 - - - - - 14 - 12 - 10 - 7 - 10 -|12 - - - - - - - . . 8 - 10 - 12 -|17 - - 17 - - 15 - 17 - 20 - 17 - 15 -|14 - - 14 - - 11 - 14 - 17 - 20 - 19 -|19 - - - - - 15 - 12 - - - 15 - 12 -|12 - - - - - - - . . . . . . . .|'+
   '12 . 12 . 10 . 12 . . . 15 . 12 . 10 .|9 . 9 . 7 . 9 . . . 12 . 9 . 5 .|12 . 12 . 10 . 12 . . . 15 . 17 . 19 .|17 - - - 15 - 12 - 9 - - - . . . .|12 . 12 . 8 . 12 . . . 15 . 12 . 8 .|14 . 14 . 10 . 14 . . . 17 . 14 . 10 .|11 - - 14 - - 17 - 19 - - - 17 - 14 -|11 - - - - - - - . . . . . . . .'});
//M7>
const MTRK=MTRS.map(S=>cTrk(S,S.k,S.b)),MTEND={};
function endTrk(ci,h){const key=ci+(h?'h':'s');if(MTEND[key])return MTEND[key];const T=MTRK[ci]||MTRK[0],k=60+(T.k-60+12)%12,b=36+(T.b-36+12)%12;
  const r=h?cTrk(MJ,k,b):cTrk(MSD,k,b);if(h)r.next=cTrk(MH,k,b);return MTEND[key]=r}
// ---- final do campeonato: duas músicas originais em estilo de orquestra (pedido de Jader, 22 dez)
// clipe: 10 compassos a 120 bpm = 20 s; cada lance do clipe dura 2 compassos, então os cortes caem no tempo forte. Ré menor que vira ré maior na chegada.
// pódio: hino em ré maior; os 6 primeiros compassos acompanham a subida e os troféus, e o tema cheio entra na festa e fica repetindo.
const pBars=L=>L.split('|').flatMap(b=>b.trim().split(/\s+/).map(x=>x==='.'||x==='-'?x:+x)),pCh=p=>p.split(' ').map(c=>c.split('/').map(q=>{const m=/^(-?\d+)(.+)$/.exec(q);return[+m[1],CHD[m[2]]]}));
const MCLIP={bpm:120,k:62,g:3,loop:0,len:10,P:pCh('0m -4M 3M -2M 5m -4M -4M/-2M -5M 0M 5M/0M'),
  F:pBars('0 - - - 0 - 3 - 7 - - - - - 5 -|3 - - - 0 - 3 - 8 - - - 7 - 5 -|7 - - - 3 - 7 - 10 - - - - - 8 -|10 - - - 5 - 7 - 10 - - - 12 - 14 -|12 - - - 8 - 12 - 15 - - - 14 - 12 -|'+
    '15 - - - 12 - 10 - 8 - 10 - 12 - 15 -|15 - - - 12 - 15 - 17 - - - 14 - 17 -|19 - - - 14 - 11 - 14 - 16 - 17 - 19 -|24 - - - - - 19 - 16 - 19 - 24 - - -|21 - - - 17 - 21 - 24 - - - - - - -'),
  E:[.35,.4,.55,.6,.72,.78,.85,.92,1,1],drum:[0,0,1,1,2,2,2,3,2,2],choir:[0,0,0,0,1,1,1,1,1,1],maj:8,step:orqStep};
const MPOD={bpm:99,k:62,g:3.1,loop:6,len:14,P:pCh('0M 5M -3m -5M 5M -5M 0M -5M -3m 5M 0M -5M 5M/-5M 0M'),
  F:pBars('0 - - - 4 - - - 7 - - - - - 4 -|9 - - - 7 - 5 - 9 - - - - - - -|12 - - - 11 - 9 - 7 - - - 4 - - -|2 - - - 4 - 5 - 7 - - - - - - -|9 - - - 11 - 12 - 14 - - - 12 - - -|11 - - - 7 - 11 - 14 - - - 16 - 17 -|'+
    '19 - - - 16 - - - 12 - 14 - 16 - 19 -|14 - - - - - 11 - 14 - 16 - 14 - 11 -|12 - - - 16 - - - 21 - - - 19 - 16 -|17 - - - - - 16 - 17 - 19 - 21 - - -|24 - - - 19 - - - 16 - 19 - 24 - - -|23 - - - 19 - - - 14 - 19 - 23 - - -|'+
    '21 - - - 17 - 21 - 23 - - - 19 - 23 -|24 - - - - - - - 19 - 16 - 12 - - -'),
  E:[.5,.55,.6,.65,.75,.9,1,1,1,1,1,1,1,1],drum:[0,0,1,1,1,3,2,2,2,2,2,2,2,2],choir:[0,0,0,0,1,1,1,1,1,1,1,1,1,1],maj:0,step:orqStep};
// nota de orquestra: duas ondas desafinadas, filtro que abre com a força e ataque ajustável
function oNote(m,t,d,v,o){const X=MU.ac,f=440*Math.pow(2,(m-69)/12),g=X.createGain(),l=X.createBiquadFilter(),at=o.at||.03;l.type='lowpass';l.Q.value=.6;
  l.frequency.setValueAtTime(o.lp*.5,t);l.frequency.linearRampToValueAtTime(o.lp,t+at*1.6);l.frequency.linearRampToValueAtTime(o.lp*.7,t+Math.max(at*2,d));
  for(const dt of[-(o.dt||6),o.dt||6]){const a=X.createOscillator();a.type=o.w||'sawtooth';a.frequency.value=f;a.detune.value=dt;a.connect(l);a.start(t);a.stop(t+d+.35);
    if(o.vib&&d>.4){const q=X.createOscillator(),qg=X.createGain();q.frequency.value=5.2;qg.gain.setValueAtTime(0,t);qg.gain.setValueAtTime(0,t+.18);qg.gain.linearRampToValueAtTime(11,t+.5);q.connect(qg);qg.connect(a.detune);q.start(t);q.stop(t+d+.35)}}
  l.connect(g);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.setTargetAtTime(v*.75,t+at,.25);g.gain.setTargetAtTime(0,t+Math.max(at,d),.07);g.connect(MU.bus);if(o.send)g.connect(MU.send)}
function oBell(m,t,v){for(const [q,a,d] of [[1,1,.9],[2.76,.35,.5],[5.4,.15,.25]]){const X=MU.ac,o=X.createOscillator(),g=X.createGain();o.frequency.value=440*Math.pow(2,(m-69)/12)*q;g.gain.setValueAtTime(v*a,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(MU.bus);g.connect(MU.send);o.start(t);o.stop(t+d+.02)}}
function oTimp(m,t,v){const X=MU.ac,o=X.createOscillator(),g=X.createGain(),f=440*Math.pow(2,(m-69)/12);o.frequency.setValueAtTime(f*1.25,t);o.frequency.exponentialRampToValueAtTime(f,t+.06);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.7);o.connect(g);g.connect(MU.bus);o.start(t);o.stop(t+.72);mNoise(t,v*.25,300,.03)}
function oSwell(t,d,v){const X=MU.ac,s=X.createBufferSource(),f=X.createBiquadFilter(),g=X.createGain();s.buffer=MU.nz;s.loop=true;f.type='highpass';f.frequency.value=4200;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(v,t+d);g.gain.setTargetAtTime(0,t+d,.03);s.connect(f);f.connect(g);g.connect(MU.bus);s.start(t);s.stop(t+d+.3)}
function orqStep(T,s,t,sp){let bar=s>>4;const i=s&15;if(bar>=T.len){if(!T.loop)return;bar=T.loop+(bar-T.loop)%(T.len-T.loop)}
  const e=T.E[bar],dr=T.drum[bar],hs=T.P[bar],c=hs[hs.length>1&&i>=8?1:0],k=T.k,[cr,ct]=c,big=dr>=2,chg=i===0||hs.length>1&&i===8,cd=(hs.length>1?8:16)*sp;
  // melodia: trompas; quando cresce, trompetes uma oitava acima
  const j=bar*16+i,n=T.F[j];if(typeof n==='number'){let h=1;while(h<16-i&&T.F[j+h]==='-')h++;const d=h*sp*.95;oNote(k+n,t,d,.12+.10*e,{lp:900+1900*e,at:.035,vib:1,send:1});if(big)oNote(k+n+(n<13?12:-12),t,d,.075,{lp:2600,at:.03,send:1})
    if(big&&n>=12&&h>=4)oBell(k+n+12,t,.035)}
  // cordas: acorde longo e desenho rápido em colcheias/semicolcheias
  if(chg)for(const q of ct){oNote(k+cr+q-(cr+q>5?12:0),t,cd*.97,.045+.035*e,{lp:900+900*e,at:.16,dt:9})}
  if(big||i%2===0){const a=[0,ct[2],12,12+ct[1]][(big?i:i/2)%4];oNote(k-12+cr+a,t,sp*(big?.7:1.4),.05+.045*e,{lp:1500+900*e,at:.008,dt:5})}
  // baixo e tímpanos
  if(chg||(big&&(i===6||i===10||i===14)))oNote(k-24+cr,t,chg?cd*(big?.35:.9):sp*1.7,.17+.08*e,{lp:420,at:.012,dt:4});
  if(i===0||dr===1&&(i===8||i===14)||big&&(i===8||i===11||i===14))oTimp(k-24+cr+(cr>4?-12:0),t,(i===0?.5:.32)*(.6+.5*e));
  // caixa de marcha, rufo antes do ponto alto e pratos
  if(dr===1&&(i===4||i===12||i===7||i===15))mSnare(t,i%4===0?.14:.07);
  if(dr===2){if(i===4||i===12)mSnare(t,.3);else if(i===7||i===15)mSnare(t,.12);if(i%8===0||i===10)mKick(t,.5);if(i%2===0)mNoise(t,.045,7000,.02)}
  if(dr===3){for(const q of[0,.5])mSnare(t+q*sp,.05+.19*i/15);if(i%4===0)mKick(t,.35);if(i===0)oSwell(t,15.6*sp,.16)}
  if(i===0&&(bar===0&&T.loop||T.drum[bar]===2&&(bar%2===0||T.drum[bar-1]===3)))mNoise(t,.17,3800,.5,2.4);
  // coro "Ah"
  if(chg&&T.choir[bar])for(const q of ct)for(const u of big?[0,12]:[0]){const f=440*Math.pow(2,(k+cr+q-(cr+q>5?12:0)+u-69)/12);voice(MU.ac,t,cd*.99,f*(1+(Math.random()-.5)*.006),[1,1],'a','o',u?.035:.05,u?1.14:1,MU.bus)}}
// ---- motor da trilha (WebAudio); as notas são agendadas ~0,25 s à frente
let MU={key:'',T:null,s:0,t:0,rate:1,tp:0,press:false,end:null,ac:null};
const MVOL=.055;
function musSetup(X,out){if(MU.ac===X)return;MU.ac=X;MU.out=out;MU.bus=X.createGain();MU.bus.gain.value=1;MU.bus.connect(out);
  const d=X.createDelay(1),fb=X.createGain(),lp=X.createBiquadFilter();d.delayTime.value=.3;fb.gain.value=.32;lp.type='lowpass';lp.frequency.value=2600;
  MU.send=X.createGain();MU.send.gain.value=.3;MU.send.connect(d);d.connect(lp);lp.connect(fb);fb.connect(d);lp.connect(MU.bus);MU.dly=d;
  const nb=X.createBuffer(1,X.sampleRate,X.sampleRate),a=nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;MU.nz=nb;
  MU.pw={};for(const [n,du] of [['p50',.5],['p25',.25],['p12',.125]]){const re=new Float32Array(40),im=new Float32Array(40);for(let i=1;i<40;i++)re[i]=2*Math.sin(Math.PI*i*du)/(Math.PI*i);MU.pw[n]=X.createPeriodicWave(re,im)}}
function mNote(m,t,d,w,v,o){const X=MU.ac,os=X.createOscillator(),g=X.createGain();o=o||{};
  if(MU.pw[w])os.setPeriodicWave(MU.pw[w]);else if(w!=='acc')os.type=w==='tri'?'triangle':w==='saw'?'sawtooth':w;os.frequency.value=440*Math.pow(2,(m-69)/12);
  let nd=os;if(w==='acc'){os.type='sawtooth';os.detune.value=-9;const o2=X.createOscillator();o2.type='sawtooth';o2.frequency.value=os.frequency.value;o2.detune.value=9;
    const f=X.createBiquadFilter();f.type='lowpass';f.frequency.value=2300;os.connect(f);o2.connect(f);nd=f;o2.start(t);o2.stop(t+d+.2)}else if(o.lp){const f=X.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;os.connect(f);nd=f}nd.connect(g);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.setTargetAtTime(v*(o.sus??.7),t+.01,o.dec||.09);g.gain.setTargetAtTime(0,t+d,.03);
  g.connect(MU.bus);if(o.send)g.connect(MU.send);
  if(o.vib&&d>.22){const l=X.createOscillator(),lg=X.createGain();l.frequency.value=5.6;lg.gain.setValueAtTime(0,t);lg.gain.setValueAtTime(0,t+.16);lg.gain.linearRampToValueAtTime(16,t+.4);l.connect(lg);lg.connect(os.detune);l.start(t);l.stop(t+d+.2)}
  os.start(t);os.stop(t+d+.2)}
function mNoise(t,v,hp,dec,len){const X=MU.ac,s=X.createBufferSource(),f=X.createBiquadFilter(),g=X.createGain();s.buffer=MU.nz;f.type='highpass';f.frequency.value=hp;
  g.gain.setValueAtTime(v,t);g.gain.setTargetAtTime(0,t+.002,dec);s.connect(f);f.connect(g);g.connect(MU.bus);s.start(t,Math.random()*.5);s.stop(t+(len||dec*6))}
function mKick(t,v){const X=MU.ac,o=X.createOscillator(),g=X.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(42,t+.11);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.28);o.connect(g);g.connect(MU.bus);o.start(t);o.stop(t+.3)}
// tambores da selva: pele grave, média e aguda (senoide que cai), clave de madeira, marimba e chamados (macaco 'm', ave 'a')
function mTom(t,f,v,dec){const X=MU.ac,o=X.createOscillator(),g=X.createGain();o.frequency.setValueAtTime(f*1.7,t);o.frequency.exponentialRampToValueAtTime(f,t+.045);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+dec);o.connect(g);g.connect(MU.bus);g.connect(MU.send);o.start(t);o.stop(t+dec+.02)}
function mMar(m,t,v){const f=440*Math.pow(2,(m-69)/12),X=MU.ac;for(const [q,a,d] of [[1,1,.42],[3.93,.3,.09],[2,.16,.2]]){const o=X.createOscillator(),g=X.createGain();o.frequency.value=f*q;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*a,t+.004);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(MU.bus);g.connect(MU.send);o.start(t);o.stop(t+d+.02)}}
function mCall(t,k){const X=MU.ac,n=k==='m'?4:3;for(let i=0;i<n;i++){const o=X.createOscillator(),g=X.createGain(),u=t+i*(k==='m'?.13:.1),d=k==='m'?.1:.075,f=k==='m'?430+i*45:2100+(i%2)*500;
  o.type=k==='m'?'triangle':'sine';o.frequency.setValueAtTime(f,u);o.frequency.exponentialRampToValueAtTime(f*(k==='m'?1.5:1.35),u+d*.6);o.frequency.exponentialRampToValueAtTime(f*.9,u+d);
  g.gain.setValueAtTime(0,u);g.gain.linearRampToValueAtTime(k==='m'?.09:.035,u+.015);g.gain.exponentialRampToValueAtTime(.001,u+d);o.connect(g);g.connect(MU.bus);g.connect(MU.send);o.start(u);o.stop(u+d+.02)}}
function mSelva(T,bar,i,t){const G=T.jg,q=(bar&1)*16+i,on=s=>s[q%s.length]==='x',ac=i%4===0?1.15:.85;
  if(bar%8===7&&i>=8){mTom(t,[196,196,165,165,131,131,98,82][i-8],.3,.22)}
  else{if(on(G.lo))mTom(t,82,.34*ac,.34);if(on(G.mi))mTom(t,147,.25*ac,.2);if(on(G.hi))mTom(t,262,.2*ac,.12)}
  if(on(G.wd))mNote(96,t,.03,'tri',.1,{sus:.1,dec:.015});if(on(G.sh)||MU.press)mNoise(t,.04*ac,6000,.022);
  for(const c of T.cl)if(c[0]===bar&&c[1]===i)mCall(t,c[2])}
function mSnare(t,v){mNoise(t,v,900,.05);mNote(50,t,.05,'tri',v*.8,{sus:.2,dec:.03})}
// um passo (semicolcheia) da trilha T
function musStep(T,s,t,sp){if(T.step){T.step(T,s,t,sp);return}const N=T.F.length,j=s%N,bar=j>>4,i=j&15,[cr,ct]=T.P[bar%T.P.length],tp=MU.tp,fill=T.ds&&bar%8===7&&i>=12;
  const inC=T.C!=null&&bar>=T.C,lw=inC?T.cw:T.lw,lv=inC?T.cv:T.lv,bs=inC?T.cbs:T.bs,st=inC?T.cst:T.stab,dk=inC?T.cdk:T.dk,ds=inC?T.cds:T.ds,dh=inC?T.cdh:T.dh;
  const n=T.F[j];if(typeof n==='number'){let h=1;while(h<16&&T.F[(j+h)%N]==='-')h++;const m=T.k+n+tp;if(lw==='mar')mMar(m+12,t,lv);else mNote(m,t,h*sp*.94,lw,lv,{vib:!inC,send:1,lp:T.llp});
    if(T.B&&bar>=T.B&&!inC)mNote(m-12,t,h*sp*.94,T.dw||'p50',T.lv*(T.dw?.5:.42),{lp:1800})}
  if(inC&&T.HF){const k=j-T.C*16,hn=T.HF[k];if(typeof hn==='number'){let h=1;while(k+h<T.HF.length&&T.HF[k+h]==='-'&&h<16)h++;mNote(T.k+hn+tp,t,h*sp*.94,'acc',lv*.7,{send:1})}}
  const bp=BSP[bs][i];if(bp!=null){const hold=bs==='walk'?4:bs==='oom'?2:1;mNote(T.b+cr+bp+tp,t,sp*hold*.85,T.bw,T.bv*(bs==='oom'?1.15:1),{lp:T.blp,sus:.55,dec:.12})}
  if(T.arp){const c=ct,u=(i/c.length|0)%2;mNote(T.k-12+cr+c[i%c.length]+12*u+tp,t,sp*.6,'p12',.045,{sus:.3,dec:.05,send:1})}
  if(T.pad&&i===0)for(const c of ct)mNote(T.k-12+cr+c+tp,t,16*sp*.97,'saw',.035,{lp:1300,sus:.85,dec:.4});
  if(st&&st[i]==='x')for(const c of ct)mNote(T.k-12+cr+c+tp,t,sp*1.6,inC?'acc':'p25',inC?.03:.04,{sus:.35,dec:.06});
  if(T.jg)mSelva(T,bar,i,t);
  if(dk){if(dk[i]==='x'||fill&&i===12)mKick(t,.55);
    if(fill&&!T.jg)mSnare(t,.16+.05*(i-12));else if(ds[i]==='x')mSnare(t,.3);
    const hh=MU.press?(i%2?'x':dh[i]):dh[i];if(hh==='o')mNoise(t,.07,6500,.07);else if(hh!=='.')mNoise(t,hh==='h'&&i%2?.03:.055,7500,.018);
    if(i===0&&(j===0&&T.crash!==0||T.B&&bar===T.B||T.C&&bar===T.C))mNoise(t,.13,4500,.35,1.6)}}
// avança o agendador até X.currentTime+ahead; w = {key,T,press}
function musRun(X,w,ahead){if(w.key!==MU.key){musCala(X);MU.key=w.key;MU.T=w.T;MU.s=0;MU.t=X.currentTime+.06;MU.bus.gain.setTargetAtTime(w.T&&w.T.g||1,X.currentTime,.02)}
  MU.press=w.press;if(MU.t<X.currentTime)MU.t=X.currentTime+.04;
  while(MU.T&&MU.t<X.currentTime+ahead){if((MU.s&15)===0){MU.rate=MU.press?1.14:1;MU.tp=MU.press?1:0;MU.dly.delayTime.setValueAtTime(Math.min(.9,3*60/(MU.T.bpm*MU.rate)/4),MU.t)}
    const sp=60/(MU.T.bpm*MU.rate)/4;musStep(MU.T,MU.s,MU.t,sp);MU.t+=sp;MU.s++;
    if(MU.T.once&&MU.s>=MU.T.F.length){MU.T=MU.T.next;MU.s=0;if(!MU.T)break}}}
// qual trilha tocar agora
function musWant(){const RS=state==='count'||state==='race'||state==='done'||state==='result';
  if(state==='count'||state==='race'&&!(PL&&PL.fin))MU.end=null;
  if(MU.end&&(state==='done'||state==='result'||state==='camp'&&CHP==='qres'))return{key:'end'+CI+MU.end.h,T:endTrk(CI,MU.end.h),press:false};
  if(RS){const press=state==='race'&&PL&&!PL.fin&&!PL.dq&&PL.prog>=(LAPS>1?(LAPS-1)*LF:.75*LF);return{key:'t'+CI,T:MTRK[CI]||MTRK[0],press}}
  if(state==='clip')return CLP&&CLP.t>=0?{key:'clipe',T:MCLIP,press:false}:{key:'espera',T:null,press:false};
  if(state==='podio'||state==='camp'&&CHP==='end')return{key:'podio',T:MPOD,press:false};
  const ci=state==='circ'||state==='select'?pick:(state==='camp'||state==='cmenu')&&CH?CH.round%MTRK.length:0;return{key:'t'+ci,T:MTRK[ci]||MTRK[0],press:false}}
function musFin(h){MU.end={h:h?1:0}}
function musAntes(ci){if(!AC||!mG||!music)return;musSetup(AC,mG);const w={key:'t'+ci,T:MTRK[ci]||MTRK[0],press:false};let h=0;const f=()=>{if(state!=='loading'||!music){clearInterval(h);return}musRun(AC,w,10)};f();h=setInterval(f,200)}
