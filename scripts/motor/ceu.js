// Céu, neblina e qualidade do desenho.
// ---------------------------------------------------------------- céu e morros
let SKY,SKYW;
function buildSky(){SKYW=Math.round(VW*2*Math.PI/(2*Math.atan(VW/2/F)));const c=cnv(SKYW,H0),g=c.getContext('2d');g.setTransform(RS,0,0,RS,0,0);const SKYW1=SKYW/RS,H01=H0/RS;{const SKYW=SKYW1,H0=H01;
  const gr=g.createLinearGradient(0,0,0,H0);gr.addColorStop(0,'#2f7de0');gr.addColorStop(.7,'#8cc8f5');gr.addColorStop(1,'#cfe9f7');g.fillStyle=gr;g.fillRect(0,0,SKYW,H0);
  g.fillStyle='#fff';for(let i=0;i<16;i++){const x=rnd()*SKYW,y=12+rnd()*60,w=40+rnd()*80;for(let k=0;k<5;k++){g.fillStyle=k%2?'#fff':'#eef6fd';g.fillRect(x+k*w/6,y-(k%2?6:0),w/2,10)}g.fillStyle='#d6e6f3';g.fillRect(x+w/6,y+8,w*.8,3)}
  const ridge=(base,amp,col,fr,ph)=>{g.fillStyle=col;g.beginPath();g.moveTo(0,H0);for(let x=0;x<=SKYW;x+=2){const t=x/SKYW*2*Math.PI;g.lineTo(x,base-amp*(.5+.5*Math.sin(t*fr+ph))*(.6+.4*Math.sin(t*fr*2.3+ph*2)))}g.lineTo(SKYW,H0);g.fill()};
  ridge(H0-12,44,'#7d9bb8',3,1);ridge(H0-6,32,'#4f7f5a',5,2);ridge(H0,18,'#3c6a42',9,.5);
  // silhueta de prédios do centro ao longe
  g.fillStyle='#6f8aa3';for(let i=0;i<70;i++){const x=rnd()*SKYW,w=8+rnd()*16,h=12+rnd()*44;g.fillRect(x|0,H0-h|0,w|0,h|0)}}
  SKY=new Uint32Array(g.getImageData(0,0,SKYW,H0).data.buffer)}

// ---------------------------------------------------------------- renderização
let cam={x:0,y:0,a:0};let FOG=hex('#cfe9f7'),FGA=110,FGB=420;let RD,RW;function buildRD(){RD=new Float32Array(VH);RW=new Uint8Array(VH);for(let y=H0+1;y<VH;y++){const d=3*F/(y-H0);RD[y]=d;RW[y]=clamp((d-110)/420,0,.9)*255|0}}buildRD();
// troca a qualidade sem recarregar: refaz buffers, céu e chão com a nova escala
function setQ(q){if(window.R3D&&R3D.on){R3D.qualidade(q);CS=q===2?1.5:2;setW(WL,true);return}const rs=QRS[q]||1;if(rs===RS)return;RS=rs;CS=Math.max(1,rs);if(PERF)PERF.rs=rs;VH=448*RS;H0=156*RS;F=360*RS;rT=0;Y0=H0;buildRD();setW(WL,true);if(LOADED>=0&&D)buildTexture()}
// fim de tarde até o anoitecer (circuito 2): a hora anda com o progresso da corrida
let DUSK=-1,NW=0,SKYY=0;const LITW=(0xfe<<24|0x6ad8ff)>>>0,LITW2=(0xfe<<24|0x9ae8ff)>>>0;
const DK=[[0,1.05,.93,.80],[.45,.95,.70,.62],[.72,.58,.52,.68],[1,.34,.37,.56]];
const SKT=[[0,[58,95,168],[255,179,90]],[.45,[52,58,120],[240,120,120]],[.72,[22,26,70],[110,70,110]],[1,[6,10,30],[28,36,80]]];
function kf(T,t){for(let i=1;i<T.length;i++)if(t<=T[i][0]){const a=T[i-1],b=T[i],k=(t-a[0])/(b[0]-a[0]);return a.map((v,j)=>j===0?t:(Array.isArray(v)?v.map((x,m)=>x+(b[j][m]-x)*k):v+(b[j]-v)*k))}return T[T.length-1]}
// inverno e chuva (circuito 3)
let WALK=[];let RAIN=null,WIN=false,rainK=0,rainF=0;
