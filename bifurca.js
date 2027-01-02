// Bifurcações da pista 15 (Dois Caminhos): pórtico que avisa os dois caminhos, setas pintadas no asfalto e o canto listrado que
// separa a avenida do atalho. Tudo aqui é sinalização de corrida, inventada. As contas do caminho ficam em scripts/motor/desvio.js.
import * as T from './three.module.min.js';
import { Malha, C, tela, textura } from './malha.js';

const PISO = ['PARALELEPÍPEDO', 'CHÃO BATIDO'], LETRA = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif';

export function montaBifurca(G) {
  const { D, DS, TX, TY, TNX, TNY, HWA, WLA, WRA, ptAt, elv, idxOf } = G, g = new T.Group(), lixo = [], m = new Malha(), nm = D.dv.nm;
  const ferro = C('#3a3f47'), am = C('#f2c230'), pr = C('#17181b'), rotDe = i => -Math.atan2(TNY[i], TNX[i]);
  // seta desenhada numa tela: tipo 0 segue em frente, 1 vira para o lado do atalho
  const seta = (c, x, y, h, tipo, cor) => { c.save(); c.translate(x, y); c.strokeStyle = c.fillStyle = cor; c.lineWidth = h * .17; c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, h * .5); if (tipo) { c.lineTo(0, -h * .02); c.quadraticCurveTo(0, -h * .24, h * .2, -h * .24); c.lineTo(h * .26, -h * .24); } else c.lineTo(0, -h * .2); c.stroke(); c.beginPath(); if (tipo) { c.moveTo(h * .24, -h * .5); c.lineTo(h * .56, -h * .24); c.lineTo(h * .24, h * .02); } else { c.moveTo(-h * .28, -h * .16); c.lineTo(0, -h * .52); c.lineTo(h * .28, -h * .16); } c.fill(); c.restore(); };
  // faixa pintada no chão, acompanhando a ladeira
  const chao = (s0, s1, d0, d1, cv) => { const tx = textura(cv), mt = new T.MeshLambertMaterial({ map: tx, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), n = Math.ceil((s1 - s0) / 2), p = [], u = [], ix = []; for (let k = 0; k <= n; k++) { const s = s0 + (s1 - s0) * k / n, e = elv(s) + .03; for (const [d, v] of [[d0, 0], [d1, 1]]) { const q = ptAt(s, d); p.push(q[0], e, q[1]); u.push(v, k / n); } if (k < n) { const a = k * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(p, 3)); o.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); o.setIndex(ix); o.computeVertexNormals(); const me = new T.Mesh(o, mt); mt.side = T.DoubleSide; g.add(me); lixo.push(tx, mt, o); };
  D.dv.br.forEach(([a, b, i0, i1], q) => {
    const La = Math.round((b - a) * DS / 10) * 10, Lm = Math.round((i1 - i0) * DS / 10) * 10;
    // onde os dois asfaltos se separam: folga entre as beiras
    let j = 0, lado = 1; for (; j < 120; j++) { const x = TX[a + j] - TX[i0 + j], y = TY[a + j] - TY[i0 + j]; if (Math.hypot(x, y) > HWA[a + j] + HWA[i0 + j] + 4.6) { lado = -x * TNY[i0 + j] + y * TNX[i0 + j] > 0 ? 1 : -1; break; } }
    // ---------- pórtico sobre a avenida ----------
    const s = i0 * DS - 4, i = idxOf(s), e = elv(s), rot = rotDe(i), xe = WLA[i] + .3, xd = WRA[i] + .3;
    for (const d of [-xe, xd]) { const p = ptAt(s, d); m.box(p[0], e + 3.9, p[1], .16, 3.9, .16, rot, ferro); }
    { const p = ptAt(s, (xd - xe) / 2); for (const h of [6.1, 7.7]) m.box(p[0], e + h, p[1], .1, .1, (xd + xe) / 2, rot, ferro); }
    const cv = tela(1536, 256, (c, w, h) => {
      for (const [x, cor, n1, n2, tp] of [[0, '#0f5c3a', 'AVENIDA', `${Lm} m · larga e rápida`, 0], [w / 2, '#8a2a12', 'ATALHO', `${La} m · ${PISO[q].toLowerCase()}`, 1]]) {
        c.fillStyle = cor; c.fillRect(x + 5, 5, w / 2 - 10, h - 10); c.strokeStyle = '#fff'; c.lineWidth = 7; c.strokeRect(x + 16, 16, w / 2 - 32, h - 32); seta(c, x + 118, h / 2 + 4, 150, tp, '#fff');
        c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = `800 118px ${LETRA}`; c.fillText(n1, x + 232, 98, 490); c.font = `700 56px ${LETRA}`; c.fillText(n2, x + 232, 192, 500);
      } });
    const tx = textura(cv), mt = new T.MeshBasicMaterial({ map: tx }), W = 11.4, o = new T.Mesh(new T.PlaneGeometry(W, W / 6), mt), p = ptAt(s - .2, 0); o.position.set(p[0], e + 6.9, p[1]); o.rotation.y = Math.atan2(-TNX[i], -TNY[i]); g.add(o); lixo.push(tx, mt, o.geometry);
    { const v = ptAt(s + .05, 0); m.box(v[0], e + 6.9, v[1], .06, W / 12 + .04, W / 2 + .04, rot, ferro); }
    // ---------- setas no asfalto ----------
    const cs = tp => tela(128, 256, c => seta(c, tp ? 46 : 64, 128, 190, tp, 'rgba(255,255,255,.92)')), hw = HWA[i];
    for (const ds of [8, 30]) { chao(s + ds, s + ds + 9, -lado * hw * .52 - 1.5, -lado * hw * .52 + 1.5, cs(0)); chao(s + ds, s + ds + 9, lado * hw * .55 - 1.5, lado * hw * .55 + 1.5, cs(1)); }
    // ---------- canto listrado entre os dois caminhos ----------
    if (j < 120) { const A = a + j, M = i0 + j, vx = TX[A] - TX[M], vy = TY[A] - TY[M], l = Math.hypot(vx, vy), f = (HWA[M] + (l - HWA[A])) / 2 / l, x = TX[M] + vx * f, y = TY[M] + vy * f, z = (elv(A * DS) + elv(M * DS)) / 2, r = rotDe(M);
      for (let k = 0; k < 6; k++) m.box(x, z + .16 + k * .2, y, .3, .1, 1.05, r, k & 1 ? pr : am);
      m.box(x, z + 2.1, y, .07, .95, .07, r, ferro);
      const c2 = textura(tela(256, 256, (c, w) => { c.fillStyle = '#f2c230'; c.fillRect(0, 0, w, w); c.strokeStyle = '#17181b'; c.lineWidth = 12; c.strokeRect(12, 12, w - 24, w - 24); seta(c, 78, 132, 130, 0, '#17181b'); seta(c, 158, 132, 130, 1, '#17181b'); })), m2 = new T.MeshBasicMaterial({ map: c2 }), pl = new T.Mesh(new T.PlaneGeometry(1.9, 1.9), m2); pl.position.set(x - TNX[M] * .12, z + 2.6, y - TNY[M] * .12); pl.rotation.y = Math.atan2(-TNX[M], -TNY[M]); g.add(pl); lixo.push(c2, m2, pl.geometry); m.box(x, z + 2.6, y, .05, .97, .97, r, ferro); }
  });
  const mv = new T.MeshLambertMaterial({ vertexColors: true }), geo = m.geo(), corpo = new T.Mesh(geo, mv); corpo.castShadow = true; g.add(corpo); lixo.push(mv, geo);
  return { g, dispose() { for (const x of lixo) x.dispose(); } };
}
