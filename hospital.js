// Hospital Bruno Born, lado da Benjamin: gente feliz nas janelas, de roupa branca, abanando panos brancos (pedido de Jader, 18 dez).
// As janelas ficam em posição fixa na cidade; em cada pista só entra quem tem a parede do hospital por trás.
import * as T from './three.module.min.js';
import { C, sorteio } from './malha.js';
// as duas paredes da frente: ponto de início, direção ao longo da calçada, para onde olha e comprimento (metros do mundo)
const PAREDES = [
  { x: -182.351, y: 81.36, ux: .3838, uy: .9234, nx: -.9234, ny: .3838, L: 23.99 },
  { x: -173.069, y: 103.693, ux: .3879, uy: .9217, nx: -.9217, ny: .3879, L: 50.58 }];
const PELE = ['#f0c8a4', '#e3b48c', '#c98f63', '#8d5a3a', '#f4d3b5'], CAB = ['#2a1c14', '#4a2f1c', '#8a5a2c', '#c9a24a', '#8f8f92', '#1a1a1c'], ROUPA = ['#ffffff', '#f7fafc', '#eef6fb', '#fdfbf4'];
function janelas(G) {
  const l = [];
  for (const [n, p] of PAREDES.entries()) {
    const nx = p.nx, ny = p.ny, ac = [];
    for (const f of G.FAC) if (f.nx !== undefined && Math.abs(f.nx * nx + f.ny * ny) > .98) { const dx = f.x2 - f.x1, dy = f.y2 - f.y1, c = Math.hypot(dx, dy), d = (f.x1 - p.x) * nx + (f.y1 - p.y) * ny; if (Math.abs(d) < .6 && c > 1) ac.push([f, dx / c, dy / c, c, d]); }
    if (!ac.length) continue;
    for (let k = 0; k < 3; k++) for (let i = 0; i < p.L / 3.4 - .5; i++) {
      if ((i * 7 + k * 5) % 9 === 4 || (i * 5 + k * 3 + n) % 7 > 4) continue; // janela pequena, ou sem ninguém
      const a = .8 + i * 3.4 + 1.15, x = p.x + p.ux * a, y = p.y + p.uy * a, h = 4.5 + k * 3.05;
      const w = ac.find(([f, ux, uy, c]) => { const t = (x - f.x1) * ux + (y - f.y1) * uy; return t > .8 && t < c - .8 && f.zt > h + 1.4; }); if (!w) continue;
      l.push({ x: x + nx * w[4], y: y + ny * w[4], h: (w[0].el !== undefined ? w[0].el : w[0].zb) + h, p });
    }
  }
  return l;
}
export function montaHospital(G) {
  const J = janelas(G); if (!J.length) return null;
  const g = new T.Group(), solta = [], r = sorteio(1931), uso = o => (solta.push(o), o), mat = uso(new T.MeshLambertMaterial({ side: T.DoubleSide })), esc = uso(new T.MeshLambertMaterial({ color: '#2b3138' }));
  const G1 = q => uso(q), corpo = G1(new T.SphereGeometry(.5, 10, 8)), cil = G1(new T.CylinderGeometry(.5, .5, 1, 7)), cx = G1(new T.BoxGeometry(1, 1, 1)); cil.translate(0, .5, 0); const tron = G1(new T.CylinderGeometry(.5, .42, 1, 12));
  const pano = G1(new T.PlaneGeometry(1, 1, 5, 1)); pano.translate(.5, -.35, 0);
  const P = J.map((j, i) => ({ ...j, lado: i % 2 ? 1 : -1, dois: i % 5 === 2, fase: r() * 6.28, vel: 4.2 + r() * 2.2, pele: C(PELE[r() * PELE.length | 0]), cab: C(CAB[r() * CAB.length | 0]), roupa: C(ROUPA[r() * ROUPA.length | 0]), longo: r() < .45 }));
  const N = P.length, B = (q, m, k = 1) => { const o = new T.InstancedMesh(q, m, N * k); o.frustumCulled = false; o.castShadow = false; o.receiveShadow = false; g.add(o); solta.push(o); return o; };
  const vao = B(cx, esc), tr = B(tron, mat), om = B(corpo, mat), ca = B(corpo, mat), hc = B(corpo, mat, 2), br = B(cil, mat, 2), ma = B(corpo, mat, 2), pn = B(pano, mat, 2), so = B(cil, mat);
  const M = new T.Matrix4(), O = new T.Matrix4(), V = new T.Vector3(), Q = new T.Quaternion(), EX = new T.Vector3(1, 0, 0), EZ = new T.Vector3(0, 0, 1), Q2 = new T.Quaternion(), S = new T.Vector3(), X = new T.Vector3(), Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(), BR = C('#ffffff');
  // base local: a = ao longo da parede, h = altura, d = para fora
  const base = p => { X.set(p.p.ux, 0, p.p.uy); Z.set(p.p.nx, 0, p.p.ny); if (X.clone().cross(Y).dot(Z) < 0) X.negate(); O.makeBasis(X, Y, Z); O.setPosition(p.x, p.h, p.y); };
  const poe = (m, i, a, h, d, sx, sy, sz, rx = 0, ry = 0, rz = 0) => { Q.setFromAxisAngle(EX, rx); if (ry) Q.multiply(Q2.setFromAxisAngle(Y, ry)); if (rz) Q.multiply(Q2.setFromAxisAngle(EZ, rz)); M.compose(V.set(a, h, d), Q, S.set(sx, sy, sz)); M.premultiply(O); m.setMatrixAt(i, M); };
  P.forEach((p, i) => { const pl = p.pele; vao.setColorAt(i, BR); tr.setColorAt(i, p.roupa); om.setColorAt(i, p.roupa); ca.setColorAt(i, pl); so.setColorAt(i, C('#b8433a')); for (const k of [0, 1]) { hc.setColorAt(i * 2 + k, p.cab); br.setColorAt(i * 2 + k, p.roupa); ma.setColorAt(i * 2 + k, pl); pn.setColorAt(i * 2 + k, BR); } });
  const quadro = t => {
    P.forEach((p, i) => {
      base(p); const w = Math.sin(t * p.vel + p.fase), b = Math.sin(t * p.vel * .5 + p.fase) * .05, s = p.lado;
      poe(vao, i, 0, .7, .02, 1.05, 1.38, .05); // a folha aberta da janela
      poe(tr, i, b, .27, .2, .5, .7, .28, .12); poe(om, i, b, .6, .24, .54, .24, .3); poe(ca, i, b * 1.5, .95, .3, .3, .37, .31);
      poe(so, i, b * 1.5 - .05, .88, .455, .015, .1, .015, 0, 0, -Math.PI / 2); // sorriso
      poe(hc, i * 2, b * 1.5, 1.03, .265, .345, .3, .335); poe(hc, i * 2 + 1, b * 1.5, p.longo ? .84 : 1.03, .2, .3, p.longo ? .5 : .28, .2);
      for (const k of [0, 1]) { // braço que abana (os dois, em algumas pessoas) ou apoiado no peitoril
        const l = k ? -s : s, on = !k || p.dois, n = i * 2 + k;
        if (on) { const a = -l * (.55 + .5 * (k ? -w : w)), ox = b + l * .24, L = .62, hx = ox - Math.sin(a) * L, hy = .58 + Math.cos(a) * L * .96; poe(br, n, ox, .58, .26, .12, L, .12, .28, 0, a); poe(ma, n, hx, hy, .43, .13, .14, .13); const v = Math.cos(t * p.vel + p.fase) * (k ? -1 : 1); poe(pn, n, hx, hy + .04, .46, l * (.62 + .1 * Math.abs(v)), .5, 1, v * .5, v * .45, l * (.25 - v * .45)); }
        else { poe(br, n, b + l * .24, .58, .26, .12, .5, .12, 2.2, 0, 0); poe(ma, n, b + l * .24, .28, .66, .13, .1, .13); poe(pn, n, 0, 0, 0, 0, 0, 0); }
      }
    });
    for (const m of [vao, tr, om, ca, so, hc, br, ma, pn]) m.instanceMatrix.needsUpdate = true;
  };
  quadro(0); let cxm = 0, cym = 0; for (const p of P) { cxm += p.x / N; cym += p.y / N; }
  return { g, N, quadro(cam, t) { const d = Math.hypot(cam.x - cxm, cam.y - cym); g.visible = d < 330; if (d < 200) quadro(t); }, dispose() { for (const o of solta) o.dispose(); } };
}
