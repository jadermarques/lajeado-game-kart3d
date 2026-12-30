// Pessoas do mundo 3D: corpo inteiro com proporção de gente, rosto, cabelo e roupa, animadas na placa de vídeo.
// Uma malha só para todo mundo; cada pessoa muda cor de pele, cabelo, roupa, altura, corpo e o que está fazendo.
import * as T from './three.module.min.js';

export const POSE = { parado: 0, anda: 1, torce: 2, palma: 3, filma: 4, senta: 5, aceno: 6, corre: 7, susto: 8 };
// Clima e emoção do público (regras gerais de pistas, 30 dez 2026): valem para toda a gente do jogo, de qualquer arquivo.
// SOL: sol forte (mais bonés, chapéu de palha e sombrinha nas mulheres). CALOR: roupa curta. EV: o que acabou de acontecer na corrida.
const SOL = { value: 0 }, CALOR = { on: false }; let EV = [];
export function climaGente(calor, sol) { CALOR.on = !!calor; SOL.value = sol ? 1 : 0; }
// tipo: 'vibra' (largada, ultrapassagem, chegada) ou 'susto' (batida); x,y = lugar no chão do jogo; r = alcance em metros; dur = segundos; q = parte das pessoas que reage
export function reageGente(tipo, x, y, r, dur, q) { if (EV.length > 24) EV.shift(); EV.push({ tipo, x, z: y, r, dur, q: q === undefined ? .8 : q }); }
// osso: 0 tronco, 1/2 perna e/d, 3/4 braço e/d, 5 cabeça; parte: 0 camisa, 1 perna, 2 braço, 3 pele, 4 cabelo curto, 5 cabelo longo, 6 saia, 7 sapato, 8 cabeça, 9 pescoço
function corpo(N, det) { const n = N;
  const p = [], b = [], ix = [];
  const tubo = (an, osso, parte, dobra, f, nn) => { const n = nn || N; // anéis [y, rx, rz, x, z]
    const base = p.length / 3, m = an.length;
    an.forEach(([y, rx, rz, x = 0, z = 0]) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; let q = [x + Math.sin(a) * rx, y, z + Math.cos(a) * rz]; if (f) q = f(q, a, y); p.push(...q); b.push(osso, parte, dobra ? dobra(q[1]) : 0, y); } });
    for (let r = 0; r < m - 1; r++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, A = base + r * n + i, B = base + r * n + j, C = A + n, D = B + n; ix.push(A, B, D, A, D, C); }
  };
  const sm = (a, c, x) => { const t = Math.max(0, Math.min(1, (x - a) / (c - a))); return t * t * (3 - 2 * t); };
  const corta = L => det ? L : L.filter((_, i) => i % 2 === 0 || i === L.length - 1);
  tubo(corta([[.80, .02, .02], [.84, .13, .1], [.90, .16, .11], [.97, .16, .108, 0, .002], [1.05, .148, .098, 0, .006], [1.14, .154, .1, 0, .008], [1.25, .176, .112, 0, .01], [1.33, .188, .112, 0, .006], [1.39, .184, .1], [1.425, .168, .088, 0, -.003], [1.452, .118, .072, 0, -.005], [1.474, .068, .062, 0, -.007], [1.478, .01, .01]]), 0, 0);
  tubo([[1.43, .056, .058, 0, -.008], [1.5, .05, .055, 0, 0], [1.56, .048, .052, 0, .002]], 5, 9);
  const cab = [[1.497, .008, .01, 0, .045], [1.508, .034, .038, 0, .034], [1.53, .052, .062, 0, .018], [1.56, .063, .078, 0, .01], [1.595, .07, .088, 0, .004], [1.632, .0745, .094], [1.668, .0735, .094, 0, -.003], [1.70, .063, .083, 0, -.006], [1.723, .042, .056, 0, -.008], [1.735, .004, .004, 0, -.008]];
  tubo(det ? cab : cab.filter((_, i) => i % 2 === 0 || i === 9), 5, 8, null, det ? (q, a, y) => { const f = Math.abs(a > Math.PI ? a - 2 * Math.PI : a); if (f < .01 && y > 1.57 && y < 1.6) q[2] += .022; if (f < .01 && y > 1.62 && y < 1.64) q[2] -= .004; return q; } : null);
  if (det) for (const s of [-1, 1]) tubo([[1.575, .004, .008, s * .074, -.004], [1.595, .012, .017, s * .077, -.006], [1.622, .013, .02, s * .078, -.008], [1.64, .003, .008, s * .075, -.006]], 5, 8);
  const testa = (a, lado, alto, f0 = 1.05, f1 = 1.55) => { const f = Math.abs(a > Math.PI ? a - 2 * Math.PI : a); return (f < f0 ? alto : f < f1 ? alto + (lado - alto) * (f - f0) / (f1 - f0) : lado) - (alto > 1.68 ? .012 * Math.cos(f * 2) * (f < 1 ? 1 : 0) : 0); };
  const HC = [[1.545, .072, .086, 0, -.016], [1.58, .077, .096, 0, -.01], [1.62, .0805, .102, 0, -.005], [1.655, .0815, .103, 0, -.005], [1.69, .075, .096, 0, -.007], [1.718, .058, .076, 0, -.009], [1.74, .034, .046, 0, -.01], [1.752, .003, .003, 0, -.01]];
  tubo(det ? HC : HC.filter((_, i) => i % 2 || i === 0), 5, 4, null, (q, a, y) => { const h = testa(a, 1.60, 1.685), g = testa(a, 1.545, 1.685); q[1] = Math.max(y, g < 1.56 ? g : h); return q; });
  const HL = [[1.30, .085, .05, 0, -.075], [1.38, .1, .058, 0, -.07], [1.46, .098, .068, 0, -.045], [1.54, .09, .092, 0, -.024], [1.60, .0865, .102, 0, -.01], [1.65, .0845, .105, 0, -.006], [1.69, .078, .099, 0, -.007], [1.722, .06, .078, 0, -.009], [1.746, .034, .046, 0, -.01], [1.757, .003, .003, 0, -.01]];
  tubo(det ? HL : HL.filter((_, i) => i % 2 || i === 0), 5, 5, null, (q, a, y) => { const h = testa(a, 1.30, 1.685, 1.15, 2.0); if (y < h) { q[1] = Math.min(h, 1.70); q[0] *= .0795 / Math.max(.0795, Math.abs(.1)); } return q; });
  // boné: copa e aba (parte 10), só aparece em quem usa
  tubo([[1.672, .084, .106, 0, -.004], [1.70, .083, .104, 0, -.005], [1.735, .066, .082, 0, -.007], [1.757, .036, .046, 0, -.008], [1.764, .003, .003, 0, -.008]], 5, 10);
  tubo([[1.668, .062, .062, 0, .118], [1.676, .066, .068, 0, .118], [1.682, .06, .06, 0, .112], [1.683, .003, .003, 0, .1]], 5, 10);
  tubo([[.50, .235, .2], [.62, .215, .18], [.76, .195, .155], [.9, .172, .122], [.975, .15, .102]], 0, 6);
  for (const s of [-1, 1]) {
    const x = s * .088, o = s < 0 ? 1 : 2;
    tubo(corta([[.93, .07, .08, x], [.86, .088, .1, x], [.74, .083, .092, x], [.62, .068, .076, x], [.52, .058, .066, x, .004], [.46, .054, .062, x, .004], [.36, .055, .064, x, -.01], [.25, .044, .05, x, -.008], [.14, .036, .042, x, -.004], [.07, .036, .044, x]]), o, 1, y => sm(.54, .44, y));
    tubo([[.002, .038, .118, x, .05], [.03, .046, .13, x, .05], [.06, .043, .115, x, .04], [.095, .036, .062, x, .006], [.12, .036, .046, x, 0]], o, 7, () => 1);
    const bx = s * .2, ob = s < 0 ? 3 : 4;
    tubo(corta([[1.425, .02, .03, s * .165], [1.405, .05, .05, s * .185], [1.36, .052, .054, s * .203], [1.27, .046, .05, s * .213], [1.17, .041, .045, s * .221], [1.11, .038, .042, s * .226], [1.04, .038, .042, s * .231, .003], [.95, .032, .034, s * .236, .008], [.87, .025, .027, s * .24, .012], [.835, .024, .032, s * .241, .014], [.79, .017, .041, s * .241, .018], ...(det ? [[.757, .014, .038, s * .239, .02], [.748, .004, .02, s * .239, .02]] : [[.745, .015, .037, s * .239, .02], [.715, .011, .026, s * .237, .022], [.705, .003, .008, s * .236, .022]])]), ob, 2, y => sm(1.17, 1.07, y));
    if (det) { // dedos soltos e polegar
      [[-.009, .69], [.01, .676], [.029, .679], [.047, .697]].forEach(([z, y1]) => tubo([[.765, .009, .0095, s * .239, z], [(.765 + y1) / 2, .0085, .009, s * .235, z + .002], [y1 + .006, .007, .0075, s * .228, z + .003], [y1, .002, .002, s * .226, z + .003]], ob, 2, () => 1, null, 6));
      tubo([[.815, .009, .01, s * .232, .05], [.785, .01, .011, s * .226, .066], [.755, .0085, .009, s * .222, .074], [.747, .002, .002, s * .222, .075]], ob, 2, () => 1, null, 6);
    }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('osso', new T.Float32BufferAttribute(b, 4)); g.setIndex(ix); g.computeVertexNormals(); return g;
}

const VPARS = `
attribute vec4 osso; attribute vec4 iPos; attribute vec4 iA; attribute vec4 iC; attribute vec4 iO; uniform float uT; uniform float uSol;
// casaco (iO.w): 6 acolchoado, 7 pele comprido, 8 lã comprido, 9 pele curto; .5 a mais = touca. iA.y: fase + quanto o guarda-chuva está aberto (inteiros de 0 a 20)
varying vec3 vL; varying vec2 vPt; varying vec4 vC; varying vec4 vO; varying float vSap;
mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
void gente(inout vec3 p,inout vec3 n){
  float b=osso.x,pt=osso.y,k=osso.z,pose=iA.x,f=fract(iA.y),gc=floor(iA.y)/20.,mul=iO.z,K=iO.w>5.5?floor(iO.w):0.,gor=K>8.5?.05:K>7.5?.026:K>6.5?.052:K>5.5?.04:0.,comp=(K==7.||K==8.)&&pose!=5.?1.:0.,corr=pose==7.?1.:0.,t=uT*(pose==1.?1.:pose==7.?1.75:.9+fract(f*3.7)*.5)+f*6.283; if(corr>.5)pose=1.; vL=p; vPt=vec2(pt,osso.w); vC=iC; vO=iO; vSap=fract(f*7.31); float v1=fract(f*11.3),v2=fract(f*5.7),lado=v2<.5?1.:-1.; float bone=(K>0.?0.:1.)*step(.76-.34*uSol,fract(iC.x*.00137+iC.y*.000071)); if(pt==10.&&bone>.5&&mul>.5&&uSol>.5&&p.y<1.69&&abs(p.y-1.672)>.0015){p.xz=(p.xz-vec2(0.,.115))*3.+vec2(0.,-.004);p.y-=.006+.1*dot(p.xz,p.xz);} if(pt==10.&&bone<.5){p=vec3(0.,1.6,-.02);n=vec3(0.,1.,0.);} if(pt==4.&&bone>.5&&p.y>1.67)p.xz*=.93;
  if((pt==4.&&mul>.5)||(pt==5.&&mul<.5)||(pt==6.&&iO.y>-.5&&comp<.5)){p=vec3(0.,1.6,-.02);n=vec3(0.,1.,0.);}
  if(mul>.5){ if(b<.5&&pt<1.){float c=smoothstep(1.28,1.05,p.y)*smoothstep(.93,1.05,p.y);p.x*=1.-.13*c;p.x*=mix(1.,.92,smoothstep(1.2,1.4,p.y));p.x*=1.+.07*smoothstep(1.02,.92,p.y);p.z+=.045*smoothstep(.06,0.,abs(p.y-1.26))*step(0.,p.z);} if(b>2.5&&b<4.5){p.x*=.93;p.z*=.94;} }
  if(K>0.){ // casaco por cima do corpo, gola alta e touca
    if(pt==0.&&osso.w<1.44&&osso.w>.88||pt==2.&&osso.w>.86||pt==6.){float pelo=(K==7.||K==9.)?.55+.9*fract(sin(dot(position,vec3(91.7,53.1,37.9)))*437.5):1.;p+=normalize(vec3(n.x,n.y*.25,n.z)+1e-4)*gor*pelo*(pt==2.?.62:1.);if(pt==2.)p.x+=sign(p.x)*gor*.8;}
    if(pt==9.)p.xz*=1.+(K==8.?.75:1.15)*smoothstep(1.56,1.49,osso.w);
    if((pt==4.||pt==5.)&&fract(iO.w)>.25&&osso.w>1.63)p+=n*.013;
  }
  float esq=(b==1.||b==3.)?-1.:1.,an=t*6.2,sw=sin(an)*esq;
  if(b==1.||b==2.){
    float q=0.,j=0.; if(pose==1.){q=-sw*(.52+.34*corr);j=max(0.,cos(an)*esq)*(.95+.55*corr)+.08;} else if(pose==5.){q=-1.45;j=1.45;} else if(pose==2.){float h=max(0.,sin(t*7.))*step(.4,v1);q=-.1*h;j=.25*h;if(v1<.4&&esq==lado){q=-.16;j=.24;}}else {q=.02*esq;if(esq==lado){q=-.17;j=.26;}}
    vec3 J=vec3(0.,.49,0.);p=mix(p,rx(j)*(p-J)+J,k);n=normalize(mix(n,rx(j)*n,k)); J=vec3(0.,.9,0.);p=rx(q)*(p-J)+J;n=rx(q)*n;
    if(pose!=5.){float a=.035*esq*(1.-mul*.6);p=rz(a)*(p-J)+J;}
  }
  if(pt==6.&&pose==1.){p.z+=sin(an)*.05*(.97-p.y);p.x+=cos(an)*.03*(.97-p.y);}
  if(b==3.||b==4.){
    float q=0.,j=-.18,l=.07; if(pose==1.){q=sw*(.5+.3*corr);j=-.35-.2*max(0.,-sw)-1.1*corr;} else if(pose==2.){ if(v2<.34){q=-2.6+sin(t*6.+esq)*.2;j=-.55-.3*sin(t*6.+esq*2.);l=.3+.1*v1;} else if(v2<.72){ if(esq==lado){q=-2.45+sin(t*8.)*.3;j=-.75-.45*sin(t*8.);l=.2;} else {q=-.3;j=-1.5;l=.1;} } else {q=-1.75+sin(t*7.)*.12;j=-1.75;l=-.06;} } else if(pose==3.){q=-.75;j=-1.25;l=-.32+.2*abs(sin(t*7.));} else if(pose==4.){q=esq>0.?-1.25:-.1;j=esq>0.?-.95:-.3;l=esq>0.?-.18:.06;} else if(pose==5.){q=-.55;j=-.75;l=.02;} else if(pose==8.){q=-2.35+sin(t*5.)*.05;j=-2.05;l=-.12;} else if(pose==6.){q=esq>0.?-2.7:.05;j=esq>0.?-.3:-.2;l=esq>0.?.25+sin(t*8.)*.32:.06;} else {q=sin(t*1.3)*.04;j=-.25-.9*step(.72,fract(f*5.3));l=.07-.12*step(.72,fract(f*5.3));}
    if(gc>0.){if(esq>0.){q=mix(q,-.3+sin(t*1.1)*.03,gc);j=mix(j,-2.2,gc);l=mix(l,.02,gc);}else if(pose>1.5&&pose!=4.&&pose!=5.){q=mix(q,-2.05+sin(t*7.)*.22,gc);j=mix(j,-.35,gc);l=mix(l,.3,gc);}}
    vec3 J=vec3(esq*.225,1.12,0.);p=mix(p,rx(j)*(p-J)+J,k);n=normalize(mix(n,rx(j)*n,k)); J=vec3(esq*.19,1.395,0.);mat3 R=rz(l*esq)*rx(q);p=R*(p-J)+J;n=R*n;
  }
  if(b==5.){float a=sin(t*.9+f*9.)*.28;if(pose==1.)a*=.4;float c=cos(a),s=sin(a);mat3 R=mat3(c,0.,-s,0.,1.,0.,s,0.,c);float q=smoothstep(1.44,1.54,p.y);p=mix(p,R*p,q);n=R*n;if(iA.z<.8){vec3 J=vec3(0.,1.5,0.);p=(p-J)*1.22+J;}}
  if(pose!=1.&&pose!=5.){ float k2=max(0.,p.y-.9),bal=(v1-.5)*.12+sin(t*(1.1+v1))*.022*(pose==2.?2.2:1.); p.x+=k2*bal-smoothstep(0.,.9,p.y)*bal*.35; p.z+=k2*(.05+.1*v2)*(pose==2.||pose==3.?1.:.25); float gi=(v2-.5)*.5*smoothstep(.85,1.35,p.y),c2=cos(gi),s2=sin(gi); mat3 G2=mat3(c2,0.,-s2,0.,1.,0.,s2,0.,c2); p=G2*p; n=G2*n; }
  if(pose==8.)p.z-=max(0.,p.y-.9)*.2; if(pose==1.)p.y+=abs(cos(an))*.03-.02; if(pose==2.)p.y+=max(0.,sin(t*7.))*.11*step(.4,v1); if(pose==5.)p.y-=.44; if(pose==0.||pose==4.)p.x+=sin(t*.7)*.012*p.y;
  p.z+=.13*corr*max(0.,p.y-.9);
  p*=vec3(iA.w,1.,iA.w)*iA.z; float c=cos(iPos.w),s=sin(iPos.w);mat3 R=mat3(c,0.,-s,0.,1.,0.,s,0.,c);p=R*p+iPos.xyz;n=R*n;
}`;
const FPARS = `uniform float uSol; varying vec3 vL; varying vec2 vPt; varying vec4 vC; varying vec4 vO; varying float vSap;
vec3 cor(float f){return vec3(floor(f/65536.),floor(mod(f/256.,256.)),mod(f,256.))/255.;}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
float hg(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5);}
float rg(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hg(i),hg(i+vec3(1,0,0)),f.x),mix(hg(i+vec3(0,1,0)),hg(i+vec3(1,1,0)),f.x),f.y),mix(mix(hg(i+vec3(0,0,1)),hg(i+vec3(1,0,1)),f.x),mix(hg(i+vec3(0,1,1)),hg(i+vec3(1,1,1)),f.x),f.y),f.z);}
// relevo do pano: rugas na cintura, no cotovelo e no joelho; fios no cabelo
float relevo(){float pt=floor(vPt.x+.5),y=vL.y,s=vSap*31.;vec3 q=vec3(vL.x,y+vL.x*.5*sin(s),vL.z);
  if(pt==0.){if(y>1.46||y<.95)return 0.;return .013*rg(q*vec3(13.,20.,13.)+s)*(.45+smoothstep(1.2,.98,y)+.5*smoothstep(1.25,1.36,y))+.004*rg(q*42.+s);}
  if(pt==1.&&y>vO.y&&vO.y>-.5)return .012*rg(q*vec3(16.,24.,16.)+s)*(.3+smoothstep(.2,.0,abs(y-.5))+smoothstep(.3,.08,y))+.003*rg(q*46.);
  if(pt==2.&&y>vO.x)return .010*rg(q*vec3(20.,30.,20.)+s)*(.5+smoothstep(.13,.0,abs(y-1.13)));
  if(pt==6.)return .010*sin(atan(vL.x,vL.z)*13.+sin(y*9.)*.6);
  if(pt==4.||pt==5.)return .0035*rg(vec3(atan(vL.x,vL.z)*19.,y*7.,s));
  return 0.;}`;
const FCOR = `{ vec3 pele=cor(vC.x),cam=cor(vC.y),cal=cor(vC.z),cab=cor(vC.w),q=pele; float pt=floor(vPt.x+.5),y=vL.y,pad=vO.w,K=pad>5.5?floor(pad+.01):0.; bool touca=K>0.&&fract(pad)>.25; vec3 acess=vSap<.2?vec3(.62,.1,.12):vSap<.4?vec3(.1,.16,.34):vSap<.6?vec3(.86,.82,.74):vSap<.8?vec3(.16,.34,.24):vec3(.2,.2,.22);
  if(K>0.)pad=0.;
  if(pt==0.){ q=y<.955?cal:cam; float dob=sin(vL.x*46.+sin(y*17.)*2.2)*sin(y*23.+vL.x*9.); q*=1.+.045*dob; if(y>.955){ if(pad>.5&&pad<1.5)q=mix(q,vec3(.95),step(.5,fract(y*9.5))*.85); if(pad>1.5&&pad<2.5&&vL.z>0.&&abs(vL.x)<.055&&abs(y-1.27)<.05)q=mix(q,vec3(1.),.8); if(pad>2.5&&pad<3.5&&vL.z>0.&&abs(vL.x)<.045-.02*(1.35-y))q=vec3(.93); if(pad>3.5&&vL.z>0.&&abs(vL.x)<.007)q*=.6;
      if(pad>4.5)q=mix(q,q*.55,step(.5,fract(y*7.))*.5+step(.5,fract(vL.x*7.+.25))*.5); } if(abs(y-.955)<.014)q=cal*.45; if(y>1.458-(vL.z>0.?max(0.,.045-abs(vL.x))*(pad>2.5?1.6:.7):0.))q=pele; }
  else if(pt==1.){ q=y>vO.y?cal*(1.+.05*sin(y*31.+vL.x*40.)):pele; if(y>vO.y&&y<vO.y+.018)q=cal*.8; if(vO.y<-.5)q=pele; }
  else if(pt==2.){ q=y>vO.x?cam:pele; if(y>vO.x&&y<vO.x+.014)q=cam*.78; if(pad>.5&&pad<1.5&&y>vO.x)q=mix(q,vec3(.95),step(.5,fract(y*9.5))*.85); if(pad>4.5&&y>vO.x)q=mix(q,q*.6,step(.5,fract(y*7.))*.6); }
  else if((pt==4.||pt==5.)&&touca&&y>1.655){ q=acess*(.84+.2*step(.5,fract(atan(vL.x,vL.z)*9.)));if(y<1.675)q*=.8; }
  else if(pt==4.||pt==5.){ q=cab*(.86+.26*fract(sin(floor(atan(vL.x,vL.z)*26.))*43.7)); }
  else if(pt==6.){ q=(vO.y<-1.5?cam:cal)*(1.+.12*sin(atan(vL.x,vL.z)*13.)); }
  else if(pt==7.){ q=vSap<.35?vec3(.92):vSap<.6?vec3(.12,.12,.13):vSap<.8?vec3(.36,.22,.13):vec3(.2,.24,.34); if(y<.018)q=vec3(.8); }
  else if(pt==10.){ float k=fract(vC.z*.00019); q=k<.3?vec3(.09,.10,.13):k<.5?vec3(.9,.89,.86):k<.72?vec3(.72,.13,.11):vec3(.13,.24,.5); if(vL.z>.09||y<1.683)q*=.82; q*=1.-.18*smoothstep(.004,.0,abs(vL.x))*step(1.69,y); if(uSol>.5&&vO.z>.5){ q=vec3(.86,.74,.5)*(.9+.1*sin(atan(vL.x,vL.z)*40.)); if(y>1.684&&y<1.70)q=vSap<.5?vec3(.55,.12,.16):vec3(.15,.2,.4); } }
  else if(pt==8.){ vec2 u=vec2(abs(vL.x),y); if(vL.z>.035){ q=mix(q,q*vec3(1.05,.84,.8),smoothstep(.03,.008,length((u-vec2(.043,1.578))*vec2(1.,1.2)))*.5);
      float e=length((u-vec2(.0285,1.618))*vec2(1.,1.75)); q=mix(q,vec3(.97),smoothstep(.0145,.0118,e)); q=mix(q,vec3(.16,.09,.05),smoothstep(.0082,.0062,length((u-vec2(.0285,1.6185))*vec2(1.,1.15)))); q=mix(q,q*.35,smoothstep(.0032,.0012,abs(y-1.6265+(u.x-.0285)*(u.x-.0285)*14.))*step(abs(u.x-.0285),.0165));
      q=mix(q,cab*.8,smoothstep(.0052,.0024,abs(y-1.6425+(u.x-.03)*(u.x-.03)*9.))*step(abs(u.x-.03),.0195)); float bo=abs(y-1.547-(vL.x*vL.x)*3.2); q=mix(q,mix(vec3(.62,.27,.24),vec3(.76,.2,.23),vO.z),smoothstep(.0065,.0036,bo)*step(u.x,.0225)); q=mix(q,q*.7,smoothstep(.006,.002,abs(y-1.578))*step(abs(u.x-.009),.004)); if(fract(vC.y*.00031+vSap)<.2){ float L=length((u-vec2(.031,1.617))*vec2(1.,1.25)); q=mix(q,vec3(.035,.035,.045)+.16*smoothstep(1.60,1.635,y),smoothstep(.0245,.022,L)); q=mix(q,vec3(.05),step(abs(y-1.624),.0028)*step(u.x,.07)); } q*=1.-.2*smoothstep(1.53,1.505,y); }
    if(vO.z<.5&&vSap>.72&&y<1.585&&vL.z>-.02&&!(abs(y-1.547)<.007&&abs(vL.x)<.02))q=mix(q,cab,.55); }
  if(K>0.){ bool pelo=K==7.||K==9.; float fio=fract(sin(dot(floor(vec3(atan(vL.x,vL.z)*22.,y*38.+sin(vL.x*90.),0.)),vec3(12.9,78.2,37.7)))*4375.5);
    vec3 pano=cam; if(pelo)pano*=.84+.2*fio+.13*sin(y*34.+sin(vL.x*30.)*1.4); else if(K==6.){float g=abs(fract(y*11.)-.5)*2.;pano*=.62+.44*smoothstep(0.,.45,1.-g*g);} else pano*=.93+.12*fio;
    if(pt==0.){ q=pano; if(vL.z>0.){ if(abs(vL.x)<.006)q*=.5; if(K==8.&&abs(abs(vL.x)-.04)<.009&&abs(fract(y*8.)-.5)<.09)q=cam*.35; } if(y>1.44)q=K==8.?acess:pelo?pano*1.12:cam*.8; }
    else if(pt==2.)q=y>.87?pano:vSap>.35?acess*.6:pele;
    else if(pt==6.){ q=pano; if(vL.z>0.&&abs(vL.x)<.007)q*=.5; if(y<.52)q*=.8; }
    else if(pt==9.&&y<1.545)q=K==8.?acess*(.85+.25*step(.5,fract(y*28.+vL.x*8.))):pelo?pano*1.15:cam*.8; }
  float ao=1.; if(pt==9.||(pt==0.&&y>1.44))ao*=mix(1.,.62,smoothstep(1.47,1.53,y)); if(pt==1.||pt==0.)ao*=mix(1.,.6,smoothstep(.045,.0,abs(vL.x))*smoothstep(.95,.8,y)*smoothstep(.35,.7,y)); if(pt==1.)ao*=mix(.72,1.,smoothstep(.06,.2,y)); if(pt==2.)ao*=mix(1.,.72,smoothstep(1.3,1.38,y)*smoothstep(.2,.17,abs(vL.x))); if(pt==0.)ao*=mix(1.,.74,smoothstep(.13,.17,abs(vL.x))*smoothstep(1.4,1.3,y)*smoothstep(1.0,1.15,y)); if(pt==8.&&vL.z<.02)ao*=.92;
  float rv=relevo(); q*=.93+rv*7.*step(.0001,rv)+.07*step(rv,.0001);
  diffuseColor.rgb=lin(q)*ao; }`;

const PELE = ['#f2c9a8', '#eab98f', '#f6d4b8', '#e2ab7f', '#d99c6e', '#f0c4a0', '#c98a5c', '#a86a42', '#7d4a2c'], CABELO = ['#2a1a12', '#3b2417', '#1a1310', '#5a3a20', '#7a5230', '#b98a4a', '#d8b06a', '#8d8d8d', '#e4e2de', '#4a2a1a'];
const CAMISA = ['#e8e6e1', '#c8322b', '#2a5fa8', '#1f2a44', '#2f7d4f', '#f0b83a', '#7a8894', '#b8c9d8', '#d97b9c', '#5b3f7a', '#e07a35', '#3aa0a8', '#20242a', '#8a2433', '#c9b48a', '#4a6a3a', '#f4f4f2', '#6fa3d0'], CALCA = ['#2b3a55', '#3d4f70', '#1d2230', '#5a6478', '#26292e', '#8a7a60', '#a89878', '#4a4038', '#30343c', '#6a7c98'];
const PELO = ['#6b4a32', '#3a2a20', '#a58560', '#d9cdb8', '#1e1b1a', '#8b8782', '#7d4e30', '#efe8dc'], LA = ['#2a2d33', '#b08a5c', '#6d2430', '#5f6670', '#27395a', '#d8cdb8', '#4a5140', '#1b1c20'], ACO = ['#1f2a44', '#8f2027', '#20242a', '#2f5d4a', '#c98a2b', '#5a6470', '#274f7d', '#5b2f55'];
const num = h => parseInt(h.slice(1), 16);
const H = (i, k) => { let v = Math.imul(i * 7919 + k * 104729 + 1, 2654435761) >>> 0; v ^= v >>> 15; v = Math.imul(v, 2246822519) >>> 0; v ^= v >>> 13; return (v >>> 0) / 4294967296; };
// aparência sempre igual para a mesma pessoa; tipo: fan, stu (estudante), noi (noite), shp (compras), fren (frentista)
const CAR = new Map();
export function aparencia(id, tipo, inverno) {
  const ch = id + tipo + (inverno ? 'i' : ''); let r = CAR.get(ch); if (r) return r;
  const h = k => H(id + tipo.length * 977 + tipo.charCodeAt(0) * 31, k), pega = (L, k) => num(L[h(k) * L.length | 0]), mul = h(1) < .52 ? 1 : 0, jovem = tipo === 'stu', cri = tipo === 'fan' && h(2) < .13;
  let pele = pega(PELE, 3), cab = pega(jovem || cri || mul ? CABELO.slice(0, 7) : CABELO, 4), cam = pega(CAMISA, 5), cal = pega(CALCA, 6), manga = inverno ? .86 : h(7) < .7 ? 1.2 - h(8) * .06 : h(7) < .82 ? 1.37 : .86, perna = inverno ? .08 : h(9) < .6 ? .08 : h(9) < .85 ? .5 : .62, pad = h(10) < .5 ? 0 : 1 + (h(11) * 5 | 0);
  if (mul && !inverno && h(12) < .33) perna = h(13) < .5 ? -1 : -2;
  if (tipo === 'noi') { if (h(14) < .6) cam = [0x16181d, 0x7a1f3a, 0xc9a24a, 0xe9e9ee, 0x2a2f6a, 0x9a2ad0][h(15) * 6 | 0]; if (!mul) perna = .08; }
  if (tipo === 'fren') { cam = 0xd4252a; cal = 0x2a2f38; manga = 1.2; perna = .08; pad = 2; }
  if (inverno) { const q = h(21), K = tipo === 'fren' || cri ? 6 : jovem ? (q < .62 ? 6 : q < .8 ? 9 : 8) : q < .3 ? 7 : q < .46 ? 9 : q < .73 ? 8 : 6; if (tipo !== 'fren') cam = pega(K === 8 ? LA : K === 6 ? ACO : PELO, 22); pad = K + (h(23) < .5 ? .5 : 0); }
  let q = null; if (!inverno && tipo !== 'fren' && tipo !== 'noi') { const m2 = h(32) < .58 ? 1.2 - h(8) * .06 : h(32) < .93 ? 1.37 : manga; let p2 = h(33) < .14 ? perna : h(33) < .58 ? .5 : .62; if (mul && h(34) < .46) p2 = h(13) < .5 ? -1 : -2; q = [m2, p2, mul, pad]; } // com calor: manga curta ou regata, bermuda, short, saia
  return CAR.set(ch, r = { c: [pele, cam, cal, cab], o: [manga, perna, mul, pad], q, alt: (cri ? .66 + h(16) * .14 : (mul ? .94 : 1.02) + (h(16) - .5) * .1), larg: cri ? .95 : .93 + h(17) * h(17) * .34, fase: h(18), h }), r;
}

// guarda-chuva: oito gomos, cabo e ponta; abre e fecha na placa de vídeo (iA.x de 0 a 1) e treme com o vento
function sombrinha() {
  const p = [], q = [], ix = [], A = [[.012, 0], [.2, -.022], [.41, -.1], [.6, -.25]], n = 16;
  A.forEach(([r, y], k) => { for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, v = i & 1, R = r * (v && k ? 1 - .05 * k / 3 : 1); p.push(Math.sin(a) * R, y + (v && k === 3 ? .035 : 0), Math.cos(a) * R); q.push(0, i / 2, k / 3); } });
  for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) { const a = k * (n + 1) + i, b = a + n + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
  for (const [y0, y1, r, t] of [[-.98, .07, .009, 1], [-1.05, -.9, .019, 2]]) { const b = p.length / 3; for (const y of [y0, y1]) for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; p.push(Math.sin(a) * r, y, Math.cos(a) * r); q.push(t, 0, 0); } for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; ix.push(b + i, b + j, b + 4 + i, b + j, b + 4 + j, b + 4 + i); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('gomo', new T.Float32BufferAttribute(q, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
const VGC = `
attribute vec3 gomo; attribute vec4 iPos; attribute vec4 iA; attribute vec4 iC; uniform float uT; uniform float uVt; varying vec3 vG; varying vec4 vGc;
void guarda(inout vec3 p,inout vec3 n){ float ab=smoothstep(0.,1.,iA.x),f=iA.y; vG=gomo; vGc=iC;
  if(gomo.x<.5){ float r=length(p.xz); p.xz*=mix(.09,1.,ab); p.y=mix(-r*1.05,p.y,ab); p.y+=sin(uT*(9.+f*4.)+gomo.y*2.1)*.022*uVt*gomo.z; }
  float a=-.13+sin(uT*1.3+f*6.3)*.03+uVt*.05*sin(uT*3.1+f*9.),b=.1+(f-.5)*.16+uVt*.07*sin(uT*2.3+f*5.),c=cos(a),s=sin(a); mat3 X=mat3(1.,0.,0.,0.,c,s,0.,-s,c); c=cos(b);s=sin(b); mat3 Z=mat3(c,s,0.,-s,c,0.,0.,0.,1.);
  vec3 mao=vec3(.235,1.40,.30); p=Z*X*(p+vec3(0.,.92,0.))+mao; n=Z*X*n; if(iA.w>.5)p.y-=.44; p*=iA.z; c=cos(iPos.w);s=sin(iPos.w); mat3 R=mat3(c,0.,-s,0.,1.,0.,s,0.,c); p=R*p+iPos.xyz; n=R*n; }`;
const FGC = `{ vec3 q=cor(floor(fract(vG.y*.5)*2.)<.5?vGc.x:vGc.y); if(vG.x>1.5)q=vec3(.2,.13,.08); else if(vG.x>.5)q=vec3(.55,.56,.58); else { float g=fract(vG.y); q*=.82+.18*smoothstep(0.,.07,min(g,1.-g)); if(vG.z>.94)q*=.75; if(!gl_FrontFacing)q*=.62; } diffuseColor.rgb=lin(q); }`;
const GCOR = ['#17181c', '#b3262b', '#1f3f7a', '#e0b030', '#2f7d5a', '#7a2f6a', '#d9d5cc', '#d86a2a', '#3a93a8'].map(num);

export class Gente {
  constructor(cena, max, relogio) {
    this.max = max; this.uT = relogio; this.niveis = []; this.chuva = 0; this.vento = { value: 0 }; // chuva: 0 a 1, quantos já abriram o guarda-chuva
    { const g0 = sombrinha(), g = new T.InstancedBufferGeometry(), at = {}; g.index = g0.index; for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]);
      for (const k of ['iPos', 'iA', 'iC']) { at[k] = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4); at[k].setUsage(T.DynamicDrawUsage); g.setAttribute(k, at[k]); }
      const m = new T.MeshLambertMaterial({ side: T.DoubleSide }), dm = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide }), vt = this.vento;
      for (const [mat, cor] of [[m, 1], [dm, 0]]) mat.onBeforeCompile = s => { s.uniforms.uT = relogio; s.uniforms.uVt = vt; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VGC).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvec3 gp=position;vec3 gn=normal;guarda(gp,gn);objectNormal=gn;').replace('#include <begin_vertex>', cor ? 'vec3 transformed=gp;' : 'vec3 transformed=position;{vec3 gn=normal;guarda(transformed,gn);}'); if (cor) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vG; varying vec4 vGc; vec3 cor(float f){return vec3(floor(f/65536.),floor(mod(f/256.,256.)),mod(f,256.))/255.;} vec3 lin(vec3 c){return pow(c,vec3(2.2));}').replace('#include <color_fragment>', FGC); };
      const o = new T.Mesh(g, m); o.customDepthMaterial = dm; o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; g.instanceCount = 0; cena.add(o); this.gc = { g, at, cap: max, n: 0, o }; }
    for (const [n, det, cap] of [[12, 1, Math.min(max, 90)], [6, 0, max]]) {
      const g0 = corpo(n, det), g = new T.InstancedBufferGeometry(); g.index = g0.index; for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]);
      const at = {}; for (const k of ['iPos', 'iA', 'iC', 'iO']) { at[k] = new T.InstancedBufferAttribute(new Float32Array(cap * 4), 4); at[k].setUsage(T.DynamicDrawUsage); g.setAttribute(k, at[k]); }
      const m = new T.MeshLambertMaterial(), dm = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
      const liga = (mat, frag) => { mat.onBeforeCompile = s => { s.uniforms.uT = relogio; s.uniforms.uSol = SOL; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VPARS).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvec3 gp=position;vec3 gn=normal;gente(gp,gn);objectNormal=gn;').replace('#include <begin_vertex>', frag ? 'vec3 transformed=gp;' : 'vec3 transformed=position;{vec3 gn=normal;gente(transformed,gn);}'); if (frag) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FPARS).replace('#include <color_fragment>', FCOR).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ float h=relevo(),fd=length(fwidth(vL)); if(fd<.03){ vec3 P=-vViewPosition,sx=dFdx(P),sy=dFdy(P),r1=cross(sy,normal),r2=cross(normal,sx); float de=dot(sx,r1); vec3 gr=sign(de)*(dFdx(h)*r1+dFdy(h)*r2); normal=normalize(mix(normal,normalize(abs(de)*normal-gr*1.5),smoothstep(.03,.008,fd))); } }'); }; };
      liga(m, 1); liga(dm, 0); const o = new T.Mesh(g, m); o.customDepthMaterial = dm; o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; g.instanceCount = 0; cena.add(o); this.niveis.push({ g, at, cap, n: 0, o });
    }
  }
  inicio() { for (const v of this.niveis) v.n = 0; this.gc.n = 0; const t = this.uT.value; if (EV.length) EV = EV.filter(e => e.t0 === undefined || t >= e.t0 && t - e.t0 < e.dur + 1); }
  // x,z = chão; y = altura do chão; gira = para onde olha (0 = +Z); perto = malha com rosto
  poe(ap, x, y, z, gira, pose, perto, fase, seco) {
    let v = this.niveis[perto ? 0 : 1]; if (v.n >= v.cap) v = this.niveis[1]; if (v.n >= v.cap) return; const k = v.n++ * 4, a = v.at;
    a.iPos.array.set([x, y, z, gira], k); const f = Math.min(.999, Math.max(0, fase === undefined ? ap.fase : fase)); let ab = 0;
    if (EV.length && pose !== POSE.anda && pose !== POSE.corre && pose !== POSE.senta) { const t = this.uT.value; for (const e of EV) { if (e.t0 === undefined) e.t0 = t; const d = t - e.t0 - ap.h(40) * .5; if (d < 0 || d > e.dur * (.65 + .35 * ap.h(41))) continue; const ex = x - e.x, ez = z - e.z; if (ex * ex + ez * ez > e.r * e.r || ap.h(42) > e.q) continue; pose = e.tipo === 'susto' ? POSE.susto : ap.h(43) < .68 ? POSE.torce : POSE.palma; } } // emoção: cada um reage com um atraso seu
    if (this.chuva > 0 && !seco && ap.h(24) < .92) { ab = Math.min(1, Math.max(0, (this.chuva - ap.h(25) * .75) / .25)); const w = this.gc; if (ab > 0 && w.n < w.cap) { const j = w.n++ * 4, c = GCOR[ap.h(26) * GCOR.length | 0]; w.at.iPos.array.set([x, y, z, gira], j); w.at.iA.array.set([ab, ap.h(27), ap.alt, pose === POSE.senta ? 1 : 0], j); w.at.iC.array.set([c, ap.h(28) < .28 ? 0xe9e6df : c, 0, 0], j); } }
    else if (SOL.value > .5 && !seco && ap.o[2] > .5 && ap.alt > .9 && ap.h(31) < .12 && pose !== POSE.corre && pose !== POSE.susto) { const w = this.gc; if (w.n < w.cap) { ab = 1; const j = w.n++ * 4, c = [0xf3ead2, 0xf6c9d0, 0xcfe6f3, 0xfbe9a6, 0xffffff][ap.h(26) * 5 | 0]; w.at.iPos.array.set([x, y, z, gira], j); w.at.iA.array.set([1, ap.h(27), ap.alt, pose === POSE.senta ? 1 : 0], j); w.at.iC.array.set([c, 0xffffff, 0, 0], j); } } // sol forte: sombrinha clara // cada pessoa abre o seu num momento
    a.iA.array.set([pose, f + Math.round(Math.min(1, ab * 2.5) * 20), ap.alt, ap.larg], k); a.iC.array.set(ap.c, k); a.iO.array.set(CALOR.on && ap.q ? ap.q : ap.o, k);
  }
  fim() { for (const v of [...this.niveis, this.gc]) { v.g.instanceCount = v.n; v.o.visible = v.n > 0; for (const k in v.at) { const A = v.at[k]; A.clearUpdateRanges(); A.addUpdateRange(0, v.n * 4); A.needsUpdate = true; } } }
}
