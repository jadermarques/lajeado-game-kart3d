// Público na chuva: cada pessoa ganha um lugar de abrigo, junto da parede mais próxima, e as que
// estão perto umas das outras ficam no mesmo grupo. Sem prédio por perto (parque, beira do rio), elas se juntam em rodinhas.
// Em cima de cada grupo na parede abre um toldo (os prédios do jogo têm a marquise só pintada); no tempo seco ele fica recolhido e não aparece.
// Quem anima é passoAbrigo, chamado por mundo.js a cada quadro; a força da chuva (0 a 1) vem de gente.chuva.
import * as T from './three.module.min.js';
import { clamp } from './malha.js';
const PERTO = 13, CABEM = 8, VAO = .66, LARGO = 4.9;
export function achaAbrigos(G, P, PLN, pessoas) {
  const { FAC, HWA, proj, ptAt } = G, C = 16, grade = new Map(), ch = (x, y) => Math.floor(x / C) + '_' + Math.floor(y / C);
  for (const f of [...FAC, ...(PLN.faces || [])]) { if (PLN.sai.has(f) || f.zb > 2.6 || f.zt - f.zb < 2.6 || f.tr === 2) continue; const l = Math.hypot(f.x2 - f.x1, f.y2 - f.y1); if (l < 2) continue; const o = { x: f.x1, y: f.y1, ux: (f.x2 - f.x1) / l, uy: (f.y2 - f.y1) / l, l };
    const ks = new Set(); for (let u = 0; u <= l + 4; u += 4) ks.add(ch(o.x + o.ux * Math.min(u, l), o.y + o.uy * Math.min(u, l))); for (const k of ks) { if (!grade.has(k)) grade.set(k, []); grade.get(k).push(o); } }
  // lugar livre: fora de prédio, longe do asfalto e do mesmo lado da rua
  const livre = (x, y, lado) => { if (PLN.corpo(x, y, .12)) return false; const p = proj(x, y, -1); return p.d * lado > HWA[p.i] + .9; };
  const chao = (x, y) => { const p = proj(x, y, -1); return P.pe(x, y) + (Math.abs(p.d) < P.W(p.i, p.d) + .4 && P.TP(p.i, p.d) < 2 ? .14 : 0); };
  const grupos = [], q = []; for (const p of pessoas) { if (p.mov || p.sg) continue; const c = proj(p.x, p.y, -1); q.push({ p, s: c.s, lado: Math.sign(c.d) || 1 }); } q.sort((a, b) => a.s - b.s);
  for (const e of q) { const { p, lado } = e; let m = null, md = PERTO;
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const o of grade.get(ch(p.x + a * C, p.y + b * C)) || []) { const u = clamp((p.x - o.x) * o.ux + (p.y - o.y) * o.uy, .5, o.l - .5), wx = o.x + o.ux * u, wy = o.y + o.uy * u, dx = p.x - wx, dy = p.y - wy, d = Math.hypot(dx, dy); if (d >= md) continue; let nx = -o.uy, ny = o.ux; if (nx * dx + ny * dy < 0) { nx = -nx; ny = -ny; } if (!livre(wx + nx * .6, wy + ny * .6, lado)) continue; md = d; m = { o, u, nx, ny }; }
    let g = null; if (m) { for (const h of grupos) if (h.o && h.n < CABEM && h.lado === lado && h.nx * m.nx + h.ny * m.ny > .97 && Math.hypot(h.cx - m.o.x - m.o.ux * m.u, h.cy - m.o.y - m.o.uy * m.u) < 9) { g = h; break; }
      if (!g) { let u = -1, junto = null, jd = 1e9; for (const v of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6]) { const w = m.u + v; if (w < .5 || w > m.o.l - .5) continue; let ok = true; for (const h of grupos) if (h.o) { const d = Math.hypot(h.cx - m.o.x - m.o.ux * w, h.cy - m.o.y - m.o.uy * w); if (d < LARGO) ok = false; if (d < jd && h.lado === lado) { jd = d; junto = h; } } if (ok) { u = w; break; } }
        if (u >= 0) grupos.push(g = { o: m.o, cx: m.o.x + m.o.ux * u, cy: m.o.y + m.o.uy * u, tx: m.o.ux, ty: m.o.uy, nx: m.nx, ny: m.ny, u, lado, n: 0, k: 0, a: 0, b: 0 }); else g = junto; } }
    else { for (const h of grupos) if (!h.o && h.lado === lado && (d => d < 2.8 && h.n < 12 || d < 12 && h.n < 6)(Math.hypot(h.cx - p.x, h.cy - p.y))) { g = h; break; } if (!g) grupos.push(g = { cx: p.x, cy: p.y, lado, n: 0, k: 0, a: 0, b: 0 }); }
    // vagas do grupo: duas fileiras encostadas na parede, ou uma rodinha
    for (; g.k < 26 && !p.ab; g.k++) { let x, y, v = 0; const k = g.k; if (g.o) { const i = k >> 1; v = ((i & 1 ? 1 : -1) * ((i + 1) >> 1) + (k & 1) * .5) * VAO; const f = .5 + (k & 1) * .62; if (g.u + v < .3 || g.u + v > g.o.l - .3) continue; x = g.cx + g.tx * v + g.nx * f; y = g.cy + g.ty * v + g.ny * f; } else { const a = k * 2.4, r = k ? .62 + (k > 5 ? .6 : 0) : 0; x = g.cx + Math.cos(a) * r; y = g.cy + Math.sin(a) * r; }
      if (!livre(x, y, lado)) continue; const c = proj(x, y, -1), r = ptAt(c.s, 0), d = Math.hypot(x - p.x, y - p.y); if (d > PERTO + 7) continue; p.ab = { x, y, h: chao(x, y), g: Math.atan2(r[0] - x, r[1] - y) + (p.f - .5) * .5, d: Math.max(.3, d), v: 2.7 + p.f * 1.1, q: .02 + p.a.h(25) * .75, u: 0 }; g.n++; g.a = Math.min(g.a, v); g.b = Math.max(g.b, v); } }
  return grupos;
}
// toldos dos grupos: uma malha só; abre (0 a 1) na placa de vídeo
export function criaToldos(grupos, P) {
  const L = grupos.filter(g => g.o && g.n > 1); if (!L.length) return null; const ab = { value: 0 }, geo = new T.BufferGeometry(), p = [], c = [], ix = [], n = 8;
  for (let i = 0; i < n; i++) { const a = i / n - .5, b = (i + 1) / n - .5, k = p.length / 3, s = i & 1 ? 1 : .0; for (const [y, z] of [[0, 0], [-.42, 1], [-.64, 1.02]]) { p.push(a, y, z, b, y, z); c.push(s, s, s, s, s, s); } ix.push(k, k + 2, k + 1, k + 1, k + 2, k + 3, k + 2, k + 4, k + 3, k + 3, k + 4, k + 5); }
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3)); geo.setAttribute('lis', new T.Float32BufferAttribute(c, 3)); geo.setIndex(ix); geo.computeVertexNormals();
  const m = new T.MeshLambertMaterial({ side: T.DoubleSide }); m.onBeforeCompile = s => { s.uniforms.uAb = ab; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 lis;varying float vLis;uniform float uAb;').replace('#include <begin_vertex>', 'vec3 transformed=position;vLis=lis.x;transformed.z*=uAb;transformed.y*=mix(.25,1.,uAb);'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLis;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82,.8,.75),step(.5,vLis));'); };
  const o = new T.InstancedMesh(geo, m, L.length), M = new T.Matrix4(), cor = new T.Color(), CS = ['#8f2027', '#1f4a7a', '#2f5d43', '#a8601c', '#3a3d44', '#6a2f52'];
  L.forEach((g, i) => { const w = Math.min(g.b - g.a + 1.1, 4.8), v = (g.a + g.b) / 2, x = g.cx + g.tx * v + g.nx * .06, z = g.cy + g.ty * v + g.ny * .06, y = P.pe(x + g.nx * .7, z + g.ny * .7) + 3.12; // eixo X = up × normal
    M.set(g.ny * w, 0, g.nx * 1.75, x, 0, 1, 0, y, -g.nx * w, 0, g.ny * 1.75, z, 0, 0, 0, 1); o.setMatrixAt(i, M); o.setColorAt(i, cor.set(CS[Math.abs(Math.round(g.cx * 3 + g.cy * 7)) % CS.length])); });
  o.frustumCulled = false; o.castShadow = true; o.visible = false; return { o, abre(v) { ab.value = v * v * (3 - 2 * v); o.visible = v > .01; }, solta() { geo.dispose(); m.dispose(); o.dispose(); } };
}
// devolve 2 enquanto a pessoa corre para o abrigo, 1 enquanto volta andando depois da chuva e 0 parada; escreve em SAI onde ela está
export const SAI = { x: 0, y: 0, h: 0, g: 0 };
export function passoAbrigo(p, chuva, dt) { const a = p.ab, vai = chuva > a.q; if (vai ? a.u < 1 : a.u > 0) a.u = clamp(a.u + (vai ? a.v : -1.3) * dt / a.d, 0, 1); const u = a.u; SAI.x = p.x + (a.x - p.x) * u; SAI.y = p.y + (a.y - p.y) * u; SAI.h = p.h + (a.h - p.h) * u;
  const meio = u > 0 && u < 1; SAI.g = u <= 0 ? p.g : u >= 1 ? a.g : Math.atan2((a.x - p.x) * (vai ? 1 : -1), (a.y - p.y) * (vai ? 1 : -1)); return meio ? vai ? 2 : 1 : 0; }
