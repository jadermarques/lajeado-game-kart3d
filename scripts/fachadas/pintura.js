// Pintura das fachadas (gera.js): o jogo montado recebe aqui os detalhes que só entram nas folhas de textura.
// detalhe.js: letreiros, vitrines, portas, caixilhos e marcas do tempo. moderno.js: vidro, porcelanato, brise e madeira.
// É o único lugar que ainda procura trechos no texto do jogo; se um deles mudar, a pintura para com erro.
const fs = require('fs'), path = require('path'), le = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
module.exports = s => {
  const l = s.split('\n'), at = re => { const i = l.findIndex(x => re.test(x)); if (i < 0) throw Error('pintura: não achei ' + re); return i; };
  const poe = (i, a, b) => { if (l[i].split(a).length !== 2) throw Error('pintura: trecho mudou: ' + a); l[i] = l[i].replace(a, () => b); };
  // ficha de cada fachada
  let i = at(/^function fxPaint\(/); poe(i, 'Math.min(H>18?6:H>11?8:12,340/L)', 'Math.min(H>18?12:H>11?16:22,900/L)'); poe(i, '{const H=o.h', '{o=mdFicha(o);const H=o.h');
  i = at(/^    if\(!k&&o\.dep!==\.6/); poe(i, 'R(fxMix(o.c,-.1),0,0,L,H-.45);', 'R(fxMix(o.c,.06),0,0,L,H-.45);');
  if (!/for\(let i=0;i<n;i\+\+\)for\(let x=1\.4;/.test(l[i + 2])) throw Error('pintura: lado da ficha'); l[i + 2] = '      else mdLado(o,L,H,n,fh,R,vid);';
  // janelas com caixilho e reflexo
  l[at(/^  const vid=\(x,z0,w,z1,c,fr\)=>/)] = "  const vid=(x,z0,w,z1,c,fr)=>{R(fr&&fxEsc(fr)?fr:'#2b2f34',x,z0,w,z1);const b=.07,d=g.createLinearGradient(0,(H-z1)*m,0,(H-z0)*m),k=z0>3.2&&w<3.2&&c&&fxQue(c)?'#8db6d0':c||'#7fb0d2',q=fxVid(k);if(q){d.addColorStop(0,fxMix(k,.22));d.addColorStop(.45,fxMix(k,-.04));d.addColorStop(1,fxMix(k,-.24));R(d,x+b,z0+b,w-2*b,z1-b)}else R(k,x+b,z0+b,w-2*b,z1-b);P('rgba(255,255,255,.17)',x+w*.18,z1-b,x+w*.42,z1-b,x+w*.22,z0+b,x+b,z0+b,x+b,z0+(z1-z0)*.4)};";
  // paredes comuns
  i = at(/const fl=Math\.floor\(h\/3\),fy=h-fl\*3;let c=f\.col;/); l[i] = '  {const q=facHD(f,u,h);if(q)return q}\n' + l[i];
  i = at(/^\s*const top=f\.zt;if\(top-h<\.35\)return shade\(/); l[i] = '  {const q=facMod(f,u,h);if(q)return q}\n' + l[i];
  i = at(/^function toSpr\(c\)\{/); l[i] = le('detalhe.js') + le('moderno.js') + l[i];
  // quadra da Benjamin com mais pontos por metro
  poe(at(/^const Q3=\{on:/), ',px:9,', ',px:44,');
  // pista com dois caminhos: sem o preparo da corrida, para pintar também as paredes dos atalhos
  const d = l.join('\n').split('dvPronto();obPronto();repPronto();LOADED=ci}'); if (d.length !== 2) throw Error('pintura: carga da pista mudou');
  return d.join('LOADED=ci}');
};
