// Desenho da faixa de reparo: pintura verde num lado do asfalto, com setas na entrada, cruzes brancas e um poste baixo na beira da rua,
// para dar para ver de longe. O lugar e a regra estão em scripts/motor/reparo.js. Inventado para o jogo: não existe nas ruas de verdade.
import * as T from './three.module.min.js';
import { Malha, C } from './malha.js';
const VD = C('#0f9a5c'), VE = C('#0a7a48'), CL = C('#46e896'), BR = C('#f4f6f2'), CZ = C('#6b7078');
export function montaReparo(G, lista) {
  const { ptAt, elv, idxOf, HWA, WLA, WRA, TNX, TNY } = G, g = new T.Group(), m = new Malha(), p = new Malha();
  const pt = (s, d, h) => { const q = ptAt(s, d); return [q[0], elv(s) + h, q[1]]; };
  for (const o of lista) {
    const { s: a, d, l, w } = o;
    // tinta que acompanha a curva e a lombada: pedaços de até 1 m
    const tinta = (s0, s1, d0, d1, h, c) => { const n = Math.max(1, Math.ceil(s1 - s0)); for (let i = 0; i < n; i++) { const u = s0 + (s1 - s0) * i / n, v = s0 + (s1 - s0) * (i + 1) / n; m.quad(pt(a + u, d + d0, h), pt(a + u, d + d1, h), pt(a + v, d + d1, h), pt(a + v, d + d0, h), c, 0, [0, 1, 0]); } };
    for (let u = 0; u < l; u += 2) tinta(u, u + 2, -w, w, .03, (u / 2) & 1 ? VD : VE);
    for (const e of [-1, 1]) tinta(0, l, e > 0 ? w - .14 : -w, e > 0 ? w : -w + .14, .036, BR);
    tinta(0, .25, -w, w, .036, BR); tinta(l - .25, l, -w, w, .036, BR);
    // setas na entrada (apontam para a frente) e três cruzes, compridas para a frente porque se vê de raso
    for (const u of [1.1, 2.7]) for (const e of [-1, 1]) for (let k = 0; k < 4; k++) { const x0 = e * (.95 - k * .24), x1 = e * (.95 - k * .24 - .24), y = u + k * .28; m.quad(pt(a + y, d + x0, .038), pt(a + y + .28, d + x1, .038), pt(a + y + .98, d + x1, .038), pt(a + y + .7, d + x0, .038), CL, 0, [0, 1, 0]); }
    for (const u of [8.4, 14.6, 20.8]) { tinta(u - 2, u + 2, -.24, .24, .038, BR); tinta(u - .7, u + .7, -.85, .85, .04, BR); }
    // poste baixo com a cruz, fora do asfalto, só onde há folga até a parede
    const i = idxOf(a), sd = Math.sign(d) || 1; if ((sd > 0 ? WRA : WLA)[i] - HWA[i] > 1.2) {
      const q = pt(a - 1, sd * (HWA[i] + .62), 0), r = Math.atan2(TNX[i], TNY[i]), fx = -TNX[i], fz = -TNY[i];
      const y = q[1] + 2.9, cx = (f, u, v, e, c) => p.box(q[0] + fx * f, y, q[2] + fz * f, u, v, e, r, c); // placa de 1,3 m a 2,9 m do chão, virada para quem chega
      p.box(q[0], q[1] + 1.2, q[2], .06, 1.2, .06, r, CZ); cx(0, .65, .65, .05, BR); cx(.03, .58, .58, .05, VD); cx(.07, .42, .14, .04, BR); cx(.07, .14, .42, .04, BR);
    }
  }
  const M = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 }), P = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }), gs = [];
  for (const [b, mt] of [[m, M], [p, P]]) if (b.k) { const e = b.geo(); gs.push(e); g.add(new T.Mesh(e, mt)); }
  return { g, quadro() { const f = .92 - .42 * Math.min(1, (G.NW || 0) / .62); M.color.setScalar(f); P.color.setScalar(f); }, dispose() { gs.forEach(e => e.dispose()); M.dispose(); P.dispose(); } };
}
