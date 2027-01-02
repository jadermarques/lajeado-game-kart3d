// Emoção do público (pedido de Jader, 30 dez 2026, regras gerais de pistas): quem assiste e quem está parado na calçada
// vibra na largada, nas ultrapassagens e na chegada, e leva susto com as batidas. O jogo só avisa o que aconteceu e onde;
// quem muda a pose das pessoas é pessoas.js (reageGente), para toda a gente de todas as pistas.
// Pedestres caminhando em todas as pistas: sempre na calçada, a meio metro da parede, nunca no asfalto; onde a pista já tinha
// os seus (CIR.stu) fica como estava. O mundo 3D ainda corta cada caminhada onde há prédio no caminho (mundo.js).
// Mudou aqui: rodar monta.js.
const CODIGO = `
let PBs='',PBt=0,PBf=new Set();
function pubEv(tp,x,y,r,d,q){const R=window.R3D;if(R&&R.on&&R.publico)R.publico(tp,x,y,r,d,q)}
function pubAnda(){const h=n=>{n=Math.imul(n^(n>>>15),2246822519);n=Math.imul(n^(n>>>13),3266489917);return((n^(n>>>16))>>>0)/4294967296},st=CIR.stu||[],tem=s=>st.some(([a,b])=>s>a-20&&s<b+20);let n=0;
  for(const sd of[-1,1]){let a=-1;for(let i=0;i<=N&&n<84;i++){const T=sd>0?TRA[i]:TLA[i],W=sd>0?WRA[i]:WLA[i],ok=i<N&&T<3&&W-HWA[i]>=1.6&&!tem(i*DS)&&Math.abs(((i*DS-S0+L*1.5)%L)-L/2)>30;
    if(ok){if(a<0)a=i}else if(a>=0){const A=a*DS,B=(i-1)*DS;a=-1;if(B-A<40)continue;for(let s=A+12;s<B-8&&n<84;s+=38+h(n*7+1)*24,n++)WALK.push({a:A,b:B,s,sd,v:(h(n*7+2)<.5?-1:1)*(1+h(n*7+3)*.7),k:h(n*7+4)*8|0,ph:h(n*7+5)*4,o:0,out:false})}}}}
function pubPasso(){
  if(state!==PBs){if(state==='race'&&PBs==='count'&&PL)pubEv('vibra',PL.x,PL.y,140,3.4,.9);if(state!=='done')PBf=new Set();PBs=state;for(const k of KARTS)k.pbP=k.place}
  if(state!=='race'&&state!=='done'||!PL)return;
  for(const k of KARTS){if(k.sim)continue;
    if(state==='race'&&raceT>5&&k.place<k.pbP&&!k.fin&&time>PBt){PBt=time+.8;pubEv('vibra',k.x,k.y,k===PL?48:36,2.2,k===PL?.75:.45)}
    k.pbP=k.place;
    if(k.fin&&!PBf.has(k)){PBf.add(k);if(k===PL)pubEv('vibra',k.x,k.y,260,9,.95);else pubEv('vibra',k.x,k.y,60,2.4,.6)}}}
`;
module.exports = (s, troca) => {
  s = troca(s, 'function update(dt){\n  time+=dt;', CODIGO + 'function update(dt){\n  time+=dt;pubPasso();');
  s = troca(s, "t*=DCC[cc]*PESO;const a=k.sd;", "if(q!=='fora'&&Math.abs(f)>4&&time>(k.pbT||0)){k.pbT=time+2;pubEv('susto',k.x,k.y,q==='muro'?38:30,1.8,.7)}t*=DCC[cc]*PESO;const a=k.sd;");
  s = troca(s, '  WALK=[];\n', '  WALK=[];pubAnda();\n');
  return s;
};
