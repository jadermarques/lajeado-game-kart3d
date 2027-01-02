// Temporal do circuito 11 (Minuano): o que se vê do tempo virando. As regras (fase, vento, água, raios) vêm de circuitos/10-minuano/tempestade.js
// por R3D.tempo: esc = quanto o céu fechou, chuva, agua = quanto a água subiu, vx/vy = vento, raio, al = baixadas alagadas.
import * as T from './three.module.min.js';
import { LUZ, mistura } from './ceu.js';
import { sorteio, clamp } from './malha.js';
const passo = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// luz do tempo: sol na largada, frio claro, céu fechado e temporal escuro; o clarão do raio ilumina tudo por um instante
export function luzTempo(tp, pausa) {
  const l = Object.assign({}, mistura(mistura(mistura(LUZ.frio, LUZ.limpo, tp.sol), LUZ.fechado, passo(0, .62, tp.esc)), LUZ.temporal, passo(.6, 1, tp.esc))), c = pausa ? 0 : tp.clarao || 0;
  l.n0 *= 1 - .45 * tp.chuva; l.n1 *= 1 - .35 * tp.chuva;
  if (c > .01) { const b = LUZ.raio, m = mistura(l, b, c * .5); m.hi = l.hi + 2.6 * c; m.si = l.si + .8 * c; m.n0 = l.n0; m.n1 = l.n1; return m; }
  return l;
}
export function criaTemporal(tempo, amb) {
  const g = new T.Group(), V = { value: new T.Vector3() }, D = { value: new T.Vector2() }, C = { value: new T.Vector3() }, K = { value: 0 };
  // folhas e papel carregados pelo vento: uma caixa de 60 m que anda com a câmera
  { const n = 260, p = [], k = [], ix = [], cor = [], r = sorteio(77), cs = [[.52, .36, .14], [.62, .47, .2], [.36, .38, .16], [.45, .24, .12], [.8, .79, .74]];
    for (let i = 0; i < n; i++) { const x = r() * 60, y = r() * 9, z = r() * 60, c = cs[Math.min(4, r() * 4.25 | 0)], q = i * 4; for (let j = 0; j < 4; j++) { p.push(x, y, z); k.push((j & 1) * 2 - 1, (j >> 1) * 2 - 1, r.f = j ? r.f : r()); cor.push(...c); } ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
    const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(p, 3)); q.setAttribute('k', new T.Float32BufferAttribute(k, 3)); q.setAttribute('cor', new T.Float32BufferAttribute(cor, 3)); q.setIndex(ix);
    const m = new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, uniforms: { uT: tempo, uC: C, uD: D, uK: K, uL: { value: 1 } }, vertexShader: `attribute vec3 k;attribute vec3 cor;uniform float uT;uniform vec3 uC;uniform vec2 uD;varying vec3 vC;varying vec2 vK;varying float a;
void main(){vec3 p=position;float f=k.z*6.28,v=.8+.5*k.z;p.xz+=uD*v;p.y+=sin(uT*(1.1+k.z)+f)*1.1;p.x+=sin(uT*1.7+f)*.7;p=mod(p-uC+vec3(30.,1.2,30.),vec3(60.,9.,60.))-vec3(30.,1.2,30.);float d=length(p.xz);a=smoothstep(1.5,3.,d)*(1.-smoothstep(22.,30.,d));
float w=uT*(5.+4.*k.z)+f;vec3 u=vec3(cos(w),sin(w*.7)*.7,sin(w)),t=normalize(vec3(-sin(w)*.6,.8,cos(w*1.3)));float h=.045+.05*k.z;p+=uC+(u*k.x*1.5+t*k.y)*h;vC=cor;vK=k.xy;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: 'varying vec3 vC;varying vec2 vK;varying float a;uniform float uK,uL;void main(){if(abs(vK.x)+vK.y*vK.y*.8>1.)discard;gl_FragColor=vec4(vC*uL,a*uK);\n#include <colorspace_fragment>\n}' });
    const o = g.userData.folhas = new T.Mesh(q, m); o.frustumCulled = false; g.add(o); }
  let lista = null, G0 = null; const aguas = new T.Group(); g.add(aguas);
  // baixadas: uma lâmina plana; conforme o nível sobe ela cobre mais rua, porque a rua sobe para os dois lados
  const baixadas = G => { const al = G.CIR.temp && window.R3D.tempo ? window.R3D.tempo.al : null; if (al === lista && G0 === G) return; lista = al; G0 = G; for (const o of [...aguas.children]) { o.geometry.dispose(); aguas.remove(o); }
    for (const q of al || []) { const v = [], nn = [], ix = [], a = q.a - 6, n = Math.ceil((q.b - q.a + 12) / 2); for (let i = 0; i <= n; i++) { const s = ((a + i * 2) % G.L + G.L) % G.L, k = G.idxOf(s), f = Math.min(1, i / 3, (n - i) / 3); for (let j = 0; j <= 6; j++) { const d = -G.WLA[k] + (G.WLA[k] + G.WRA[k]) * j / 6, z = G.ptAt(s, d); v.push(z[0], 0, z[1]); nn.push(0, f * .8, 0); if (i < n && j < 6) { const e = i * 7 + j; ix.push(e, e + 1, e + 7, e + 1, e + 8, e + 7); } } }
      const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(v, 3)); b.setAttribute('normal', new T.Float32BufferAttribute(nn, 3)); b.setIndex(ix); const o = new T.Mesh(b, amb.matPoca); o.userData.q = q; o.frustumCulled = false; aguas.add(o); } };
  const quadro = (G, dt, camera) => { const tp = G.CIR.temp && G.state !== 'title' ? window.R3D.tempo : null; g.visible = !!tp; amb.uVento.value.set(0, 0, 0); if (!tp) return; baixadas(G); if (G.paused) dt = 0;
    V.value.set(tp.vx, tp.vy, tp.vt); amb.uVento.value.copy(V.value); D.value.x = (D.value.x + tp.vx * 13 * dt) % 6000; D.value.y = (D.value.y + tp.vy * 13 * dt) % 6000;
    const f = g.userData.folhas; C.value.copy(camera.position); K.value = clamp((tp.vt - .25) * 2.2, 0, 1) * (1 - .75 * tp.chuva); f.visible = K.value > .02; f.material.uniforms.uL.value = 1 - .55 * tp.esc;
    for (const o of aguas.children) { const q = o.userData.q; o.visible = q.nv > .015; o.position.y = q.z + q.nv; } };
  return { g, quadro };
}
