// Recordes de volta e de corrida guardados no aparelho.
const onWood=s=>!!CIR.wood&&CIR.wood.some(w=>s>=w[0]&&s<w[1]);
const lapDs=(a,b)=>{let d=(a-b)%LF;if(d>LF/2)d-=LF;if(d<-LF/2)d+=LF;return d};
// ---------------------------------------------------------------- recordes (guardados neste navegador, por circuito e cilindrada)
let REC={},recK='',recNew=0,recLapNew=0,recFlash=0;
try{REC=JSON.parse(localStorage.getItem('lbk3-rec')||localStorage.getItem('lbk-rec')||'{}')||{}}catch(e){REC={}}
// v0.20.0: 100cc e 150cc ficaram mais rápidos; os recordes antigos dessas categorias ficam guardados à parte ('-antes') e não contam mais
try{if(!localStorage.getItem('lbk-rec-v2')){for(const k of Object.keys(REC))if(/^\d+-[12]$/.test(k)){REC[k+'-antes']=REC[k];delete REC[k]}localStorage.setItem('lbk3-rec',JSON.stringify(REC));localStorage.setItem('lbk-rec-v2','1')}}catch(e){}
{const n=v=>typeof v==='number'&&v>0&&isFinite(v)?v:null,L={};if(REC&&typeof REC==='object'&&!Array.isArray(REC))for(const k in REC){const r=REC[k];if(r&&typeof r==='object')L[k]=Object.assign(r,{race:n(r.race),lap:n(r.lap),runs:Array.isArray(r.runs)?r.runs.filter(u=>u&&n(u.t)):[]})}REC=L}
function recSave(){try{localStorage.setItem('lbk3-rec',JSON.stringify(REC))}catch(e){}}
function recOf(k){return REC[k]||(REC[k]={race:null,lap:null,runs:[]})}
function recStart(){recK=CI+'-'+cc;recNew=0;recLapNew=0;recFlash=0;
  // migra a melhor volta antiga, se houver
  try{const r=recOf(recK);if(r.lap==null){const o=+localStorage.getItem((CI?'lbk.best2.':'lbk.best.')+CC[cc].n);if(o&&CI<2)r.lap=o}}catch(e){}}
function recLap(t){if(window.LBKREC)LBKREC.marca(recK,'v',t);const r=recOf(recK);if(r.lap==null||t<r.lap){const had=r.lap!=null;r.lap=t;recSave();if(had){recLapNew=1;recFlash=3.5;sfx('item')}}}
function recFinish(){const r=recOf(recK),t=PL.fin;if(!t)return;if(window.LBKREC)LBKREC.marca(recK,'c',t);const had=r.race!=null;if(r.race==null||t<r.race){r.race=t;if(had){recNew=1;recFlash=5}}
  const d=new Date();r.n=(r.n||r.runs.length)+1;r.runs.unshift({d:d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),t,lap:Math.min(...PL.laps),p:PL.place,pil:nomeDe(sel)});r.runs.length=Math.min(r.runs.length,30);recSave()}
// taça desenhada em pixels (x,y = canto sup. esq., s = escala)
function cup(x,y,s,glow){ctx.save();ctx.translate(x,y);ctx.scale(s,s);if(glow){ctx.fillStyle='rgba(255,230,120,'+(.35+.25*Math.sin(time*10)).toFixed(2)+')';ctx.beginPath();ctx.arc(6,6,9,0,7);ctx.fill()}
  ctx.fillStyle='#8a5a00';ctx.fillRect(1,0,10,1);ctx.fillRect(1,0,1,6);ctx.fillRect(10,0,1,6);ctx.fillStyle='#ffd23f';ctx.fillRect(2,0,8,6);ctx.fillRect(3,6,6,1);ctx.fillRect(5,7,2,2);ctx.fillRect(3,9,6,1);ctx.fillStyle='#b07800';ctx.fillRect(3,10,6,2);
  ctx.fillStyle='#ffd23f';ctx.fillRect(-1,1,2,1);ctx.fillRect(-1,1,1,3);ctx.fillRect(0,3,2,1);ctx.fillRect(11,1,2,1);ctx.fillRect(12,1,1,3);ctx.fillRect(10,3,2,1);ctx.fillStyle='#fff6c0';ctx.fillRect(3,1,1,3);ctx.restore()}
