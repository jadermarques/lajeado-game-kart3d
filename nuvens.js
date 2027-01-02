// Nuvens com volume da pista aérea (pista 23): tufos que acompanham a pista, véus finos que o kart atravessa,
// cúmulos sobre a cidade e um cinturão de nuvens grandes no horizonte. Tudo numa malha só. INVENTADO: o céu não copia nenhuma foto.
import * as T from './three.module.min.js';
import { sorteio, tela } from './malha.js';

// quatro tufos de algodão num desenho só: disco macio comido por ruído
function tufos() {
  const S = 128, r = sorteio(77), G = 33, gr = new Float32Array(G * G).map(() => r()), n = (x, y) => { x = (x % 32 + 32) % 32; y = (y % 32 + 32) % 32; const i = x | 0, j = y | 0, a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), g = (i, j) => gr[(j & 31) * G + (i & 31)]; return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v; };
  return tela(S * 2, S * 2, q => { const d = q.createImageData(S * 2, S * 2); for (let y = 0; y < S * 2; y++) for (let x = 0; x < S * 2; x++) { const k = (x / S | 0) + 2 * (y / S | 0), u = (x % S + .5) / S * 2 - 1, v = (y % S + .5) / S * 2 - 1, R = Math.hypot(u, v), ox = k * 7.3, f = n(u * 2.2 + ox, v * 2.2 + ox) * .5 + n(u * 5 + ox, v * 5) * .28 + n(u * 11, v * 11 + ox) * .15 + n(u * 23, v * 23 + ox) * .07, b = Math.max(0, 1 - R * (1.1 + (.5 - f) * 2.1)), a = Math.min(1, Math.max(0, b * 3.1 - .1)) * Math.min(1, (1 - R) * 7), e = (y * S * 2 + x) * 4; d.data[e] = 255 * f; d.data[e + 1] = d.data[e + 2] = 0; d.data[e + 3] = 255 * (R > .99 ? 0 : a * a * (3 - 2 * a)); } q.putImageData(d, 0, 0); });
}

export function montaNuvens(G, P, U, relogio, leve) {
  const r = sorteio(1923), { ptAt, elv, L } = G, g = new T.Group(), A = [], nuv = []; // A: tufos [x, y, z, raio, altura na nuvem, desenho, opacidade]
  const nuvem = (x, h, y, raio, n, op, baixa, tipo) => { const q = { x, h, y, tipo, i: A.length, f: r() * 6.3, n: 0 }, an = r() * 3.14, c = Math.cos(an), s = Math.sin(an); // base achatada e topo em couve-flor
    for (let k = 0; k < n; k++) { const u = (r() + r() - 1) * raio, v = (r() + r() - 1) * raio * .5, beira = 1 - Math.hypot(u / raio, v / raio / .5) * .62, t = r() * beira, R = raio * (.19 + .25 * r()) * (.5 + .7 * beira); A.push([u * c - v * s, t * raio * baixa + R * .12, u * s + v * c, R, Math.min(1, t * 1.25 + .1 * r()), k & 3, op * (.75 + .25 * r())]); q.n++; } nuv.push(q); };
  // véus: nuvem rala que o kart atravessa, só em reta alta e longe dos saltos
  const alto = s => elv(s) - P.terra(...ptAt(s, 0)), cand = []; for (let s = 120; s < L - 150; s += 30) if (alto(s) > 30 && !(G.CIR.salto || []).some(q => s > q - 150 && s < q + 200) && !(G.CIR.vao && s > G.CIR.vao.a - 260 && s < G.CIR.vao.b + 160)) cand.push([s, alto(s) + r() * 14]);
  cand.sort((a, b) => b[1] - a[1]); const veus = []; for (const [s] of cand) if (veus.length < 6 && veus.every(q => Math.abs(q - s) > 420)) veus.push(s);
  for (const s of veus) { for (const d of [-26, 3, 30]) { const q = ptAt(s + d * .6, d); nuvem(q[0], elv(s) + (d === 3 ? 1.5 : -4), q[1], d === 3 ? 17 : 21, leve ? 5 : 9, d === 3 ? .3 : .62, .5, 0); } }
  // tufos ao lado e logo abaixo da pista: é o que dá a altura
  for (let s = 60, k = 0; s < L; s += leve ? 190 : 115, k++) { if (G.CIR.vao && s > G.CIR.vao.a - 170 && s < G.CIR.vao.b + 120) continue; const a = alto(s), sd = k % 2 ? 1 : -1, d = sd * (44 + r() * 110), q = ptAt(s + r() * 40, d), b = k % 3 === 0 && a > 34; nuvem(q[0], elv(s) + (b ? -14 - r() * 6 : 4 + r() * 30), q[1], b ? 15 + r() * 7 : 17 + r() * 17, leve ? 6 : 11, .8, .55, 1); }
  // cúmulos sobre a cidade
  for (let k = 0, n = leve ? 10 : 22; k < n; k++) { const s = L * (k + r() * .6) / n, d = (k % 2 ? 1 : -1) * (230 + r() * 560), q = ptAt(s, d); nuvem(q[0], 150 + r() * 110, q[1], 70 + r() * 75, leve ? 12 : 32, .95, .6, 2); }
  // cinturão no horizonte
  for (let k = 0, n = leve ? 14 : 26; k < n; k++) { const a = (k + r() * .5) / n * Math.PI * 2, R = 2300 + r() * 1100; nuvem(-60 + Math.cos(a) * R, 250 + r() * 240, -300 + Math.sin(a) * R, 260 + r() * 220, leve ? 11 : 26, .95, .62, 3); }
  const N = A.length, ge = new T.InstancedBufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); ge.setIndex([0, 1, 2, 0, 2, 3]);
  const at = k => { const a = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4); a.setUsage(T.DynamicDrawUsage); ge.setAttribute(k, a); return a; }, aL = at('lug'), aJ = at('jeito'); ge.instanceCount = N;
  const tx = new T.CanvasTexture(tufos()); tx.colorSpace = ''; tx.generateMipmaps = true; tx.minFilter = T.LinearMipmapLinearFilter;
  const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { uTx: { value: tx }, uSol: U.uSol, uHor: U.uHor, uTn: relogio }, vertexShader: `attribute vec4 lug,jeito;varying vec2 vU,vQ;varying vec4 vJ;varying vec3 vW;varying float vD;
void main(){float a=jeito.y*1.9+jeito.w,c=cos(a),s=sin(a);vQ=position.xy;vU=(mat2(c,s,-s,c)*position.xy)*.5+.5;vU=clamp(vU,.0,1.)*.5+vec2(mod(jeito.y,2.),floor(jeito.y*.5+.01))*.5;vJ=jeito;vec4 m=viewMatrix*vec4(lug.xyz,1.);vD=length(m.xyz);m.xy+=position.xy*lug.w;m.z+=lug.w*.35;vW=(inverse(viewMatrix)*m).xyz;gl_Position=projectionMatrix*m;}`,
    fragmentShader: `uniform sampler2D uTx;uniform vec3 uSol,uHor;varying vec2 vU,vQ;varying vec4 vJ;varying vec3 vW;varying float vD;
void main(){vec2 q=vU;vec4 t=texture2D(uTx,q);float R=dot(vQ,vQ);if(R>.99||t.a<.01)discard;vec3 sl=normalize(uSol),V=normalize(vW-cameraPosition);vec3 dx=normalize(cross(V,vec3(0.,1.,0.))),up=cross(dx,V);float z=sqrt(max(0.,1.-R));vec3 n=normalize(dx*vQ.x+up*vQ.y-V*z+(t.r-.5)*1.7*up+(t.r-.5)*.8*dx);
float l=clamp(dot(n,sl)*.5+.5,0.,1.),h=clamp(vJ.x*.75+vQ.y*.28+.12,0.,1.);vec3 som=vec3(.5,.57,.69),mei=vec3(.83,.88,.95),luz=vec3(1.,.985,.95);vec3 c=mix(som,mei,smoothstep(0.,.55,h));c=mix(c,luz,smoothstep(.35,.95,l*.62+h*.48));c*=.88+.2*t.r;
float cs=max(0.,dot(V,sl));c+=vec3(1.,.93,.78)*pow(cs,7.)*(1.-t.a*.75)*.5;float d=length(vW-cameraPosition);c=mix(c,uHor,smoothstep(700.,4200.,d)*.5);
float a=t.a*vJ.z*smoothstep(2.,16.,d);gl_FragColor=vec4(min(c,vec3(1.)),a);
#include <colorspace_fragment>
}` });
  const o = new T.Mesh(ge, mat); o.frustumCulled = false; o.renderOrder = 5; g.add(o); const ord = nuv.map((_, i) => i), dist = new Float32Array(nuv.length), idx = new Uint16Array(64), tam = new Float32Array(N); let ult = -1;
  return { g, info: { tufos: N, nuvens: nuv.length, veus }, quadro(cam, h) { const t = relogio.value; if (Math.abs(t - ult) < .05) return; ult = t; // ordena de longe para perto: primeiro as nuvens, depois os tufos de cada uma
      for (let i = 0; i < nuv.length; i++) { const q = nuv[i]; q.px = q.x + (q.tipo === 2 ? Math.sin(t * .006 + q.f) * 90 : q.tipo === 1 ? Math.sin(t * .03 + q.f) * 9 : q.tipo ? 0 : Math.sin(t * .05 + q.f) * 3); q.py = q.y + (q.tipo === 2 ? Math.cos(t * .005 + q.f) * 60 : 0); dist[i] = (q.px - cam.x) ** 2 + (q.py - cam.y) ** 2 + (q.h - h) ** 2; }
      ord.sort((a, b) => dist[b] - dist[a]); let n = 0; const l = aL.array, j = aJ.array; for (const k of ord) { const q = nuv[k]; for (let i = 0; i < q.n; i++) { idx[i] = q.i + i; const a = A[q.i + i]; tam[q.i + i] = (q.px + a[0] - cam.x) ** 2 + (q.py + a[2] - cam.y) ** 2 + (q.h + a[1] - h) ** 2; } const S = idx.subarray(0, q.n).sort((a, b) => tam[b] - tam[a]); for (const i of S) { const a = A[i], e = n * 4; l[e] = q.px + a[0]; l[e + 1] = q.h + a[1]; l[e + 2] = q.py + a[2]; l[e + 3] = a[3]; j[e] = a[4]; j[e + 1] = a[5]; j[e + 2] = a[6]; j[e + 3] = i * 1.7; n++; } } aL.needsUpdate = aJ.needsUpdate = true; },
    dispose() { ge.dispose(); mat.dispose(); tx.dispose(); } };
}
