// Evento do GP Lajeado (pista 8): pórtico enxaimel na largada, painéis com cartões-postais (fotos tiradas do próprio jogo),
// fita de luz no canteiro quando anoitece e fogos sobre a torre da Lyall. Tudo aqui é cenário de evento, inventado: não existe na rua.
import * as T from './three.module.min.js';
import { Malha, C, clamp, tela, textura } from './malha.js';
import { montaGalo } from './galo.js';

const CARTOES = ['IGREJA MATRIZ', 'JARDIM BOTÂNICO', 'PONTE DE FERRO', 'PARQUE HISTÓRICO'], LX = -210, LY = -1700, NF = 18, NP = 90;

export function montaEvento(G, base) {
  const { S0, L, HWA, WLA, ptAt, elv, idxOf, TNX, TNY, CIR } = G, g = new T.Group(), lixo = [], m = new Malha();
  const creme = C('#f1e9d6'), mad = C('#4a2f1c'), telha = C('#8a3324'), ferro = C('#2a2d33');
  // ---------- pórtico enxaimel, só na pista de quem larga ----------
  {
    const s = S0 + 34, i = idxOf(s), e = elv(s), rot = -Math.atan2(TNY[i], TNX[i]), lado = HWA[i] + 1.7; /* os pilares ficam fora do limite onde o kart anda */
    for (const d of [-lado, lado]) {
      const q = ptAt(s, d); m.box(q[0], e + 3.2, q[1], .8, 3.2, .8, rot, creme);
      for (const h of [.12, 2.2, 4.3, 6.32]) m.box(q[0], e + h, q[1], .86, .1, .86, rot, mad);
      for (const a of [-.8, 0, .8]) for (const b of [-.8, .8]) { const c = ptAt(s + a, d + b); m.box(c[0], e + 3.2, c[1], .09, 3.2, .09, rot, mad); const c2 = ptAt(s + b, d + a); m.box(c2[0], e + 3.2, c2[1], .09, 3.2, .09, rot, mad); }
      [[1.2, .16, 6.56], [.9, .22, 6.94], [.58, .22, 7.38], [.26, .24, 7.84]].forEach(([w, h, y]) => m.box(q[0], e + y, q[1], w, h, w, rot, telha));
    }
    const f = ptAt(s, 0), l = lado - .8; m.box(f[0], e + 5.75, f[1], .34, .62, l, rot, creme); for (const h of [5.1, 6.4]) m.box(f[0], e + h, f[1], .38, .08, l, rot, mad);
    [[.78, .1, 6.55], [.52, .18, 6.83], [.26, .18, 7.19]].forEach(([w, h, y]) => m.box(f[0], e + y, f[1], w, h, l + .3, rot, telha));
    const tx = textura(tela(1024, 128, (c, w, h) => { c.fillStyle = '#f1e9d6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#4a2f1c'; c.lineWidth = 7; for (const x of [0, w - 150]) { c.strokeRect(x + 6, 6, 138, h - 12); c.beginPath(); c.moveTo(x + 6, 6); c.lineTo(x + 144, h - 6); c.moveTo(x + 144, 6); c.lineTo(x + 6, h - 6); c.stroke(); } c.fillStyle = '#8a1f1f'; c.font = '900 92px "Arial Black", Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GP LAJEADO', w / 2, h / 2 + 4); })), mt = new T.MeshLambertMaterial({ map: tx });
    for (const k of [-1, 1]) { const o = new T.Mesh(new T.PlaneGeometry(2 * l - .2, 1.1), mt), q = ptAt(s + k * .36, 0); o.position.set(q[0], e + 5.75, q[1]); o.rotation.y = Math.atan2(k * TNX[i], k * TNY[i]); g.add(o); lixo.push(o.geometry); } lixo.push(tx, mt);
  }
  // ---------- painéis no canteiro: um cartão-postal para cada sentido ----------
  const paineis = [];
  (CIR.paineis || []).forEach((s0, n) => {
    let s = s0; busca: for (let d = 0; d < 80; d += 4) for (const t of [s0 + d, s0 - d]) { const j = idxOf(t); if (G.TLA[j] === 4 && WLA[j] - HWA[j] >= 1.5) { s = t; break busca; } } // o poste fica onde o canteiro tem largura
    const i = idxOf(s), e = elv(s), rot = -Math.atan2(TNY[i], TNX[i]), q = ptAt(s, -WLA[i]); m.box(q[0], e + 2.2, q[1], .14, 2.2, .14, rot, ferro); m.box(q[0], e + 5.7, q[1], .12, 1.42, 2.62, rot, ferro);
    for (const k of [-1, 1]) {
      const qual = (n * 2 + (k > 0)) % CARTOES.length, cv = tela(512, 256, (c, w, h) => { c.fillStyle = '#10131a'; c.fillRect(0, 0, w, h); }), tx = textura(cv), mt = new T.MeshBasicMaterial({ map: tx }), o = new T.Mesh(new T.PlaneGeometry(5, 2.6), mt), p = ptAt(s + k * .135, -WLA[i]);
      o.position.set(p[0], e + 5.7, p[1]); o.rotation.y = Math.atan2(k * TNX[i], k * TNY[i]); g.add(o); lixo.push(o.geometry, tx, mt); paineis.push(mt);
      const im = new Image(); im.onload = () => { const c = cv.getContext('2d'); c.drawImage(im, 0, 0, 512, 256); c.fillStyle = 'rgba(8,10,16,.72)'; c.fillRect(0, 204, 512, 52); c.fillStyle = '#ffd84a'; c.font = '900 30px "Arial Black", Arial, sans-serif'; c.textBaseline = 'middle'; c.fillText(CARTOES[qual], 16, 231); c.fillStyle = '#fff'; c.font = '700 17px Arial, sans-serif'; c.textAlign = 'right'; c.fillText('LAJEADO · RS', 498, 232); tx.needsUpdate = true; }; im.src = base + 'pistas/cartoes/cartao' + qual + '.webp';
    }
  });
  const mv = new T.MeshLambertMaterial({ vertexColors: true }), geo = m.geo(), corpo = new T.Mesh(geo, mv); corpo.castShadow = true; g.add(corpo); lixo.push(mv, geo);
  // ---------- fita de luz na beira do canteiro: acende com a noite ----------
  const fita = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }); lixo.push(fita);
  {
    const p = [], c = [], cores = ['#ff3fb4', '#35d6ff', '#ffd84a'].map(h => new T.Color(h));
    for (const [a, b] of CIR.dupla || []) for (let s = a; s < b - 2; s += 2) { const i = idxOf(s), j = idxOf(s + 2), q = ptAt(s, -(HWA[i] + .32)), r = ptAt(s + 2, -(HWA[j] + .32)), e0 = elv(s), e1 = elv(s + 2), k = cores[Math.floor(s / 8) % 3]; p.push(q[0], e0 + .07, q[1], r[0], e1 + .07, r[1], r[0], e1 + .3, r[1], q[0], e0 + .07, q[1], r[0], e1 + .3, r[1], q[0], e0 + .3, q[1]); for (let n = 0; n < 6; n++) c.push(k.r, k.g, k.b); }
    const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(p, 3)); q.setAttribute('color', new T.Float32BufferAttribute(c, 3)); const o = new T.Mesh(q, fita); o.renderOrder = 2; g.add(o); lixo.push(q);
  }
  // ---------- fogos sobre a torre da Lyall ----------
  // (riscos de luz: cada fagulha é um traço curto)
  const pos = new Float32Array(NF * NP * 3), lin = new Float32Array(NF * NP * 6), cor = new Float32Array(NF * NP * 6), vel = new Float32Array(NF * NP * 3), fg = new T.BufferGeometry(); fg.setAttribute('position', new T.BufferAttribute(lin, 3)); fg.setAttribute('color', new T.BufferAttribute(cor, 3));
  const fm = new T.LineBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false }), fogos = new T.LineSegments(fg, fm); fogos.frustumCulled = false; fogos.visible = false; g.add(fogos); lixo.push(fg, fm);
  const vida = new Float32Array(NF), tom = [], PAL = ['#ffd84a', '#ff5a5a', '#5ad0ff', '#ff7ae0', '#8aff7a', '#ffffff', '#ffa040']; let prox = 0, ate = -1, feito = false, sem = 7;
  const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647, chao = elv(S0);
  const estoura = n => { const x = LX + (rnd() - .5) * 260, y = chao + 170 + rnd() * 190, z = LY + (rnd() - .5) * 260, v = 52 + rnd() * 30; tom[n] = new T.Color(PAL[Math.floor(rnd() * PAL.length)]); vida[n] = 1; for (let k = 0; k < NP; k++) { const o = (n * NP + k) * 3, a = rnd() * 6.2832, u = rnd() * 2 - 1, r = Math.sqrt(1 - u * u), w = v * (.75 + rnd() * .3); pos[o] = x; pos[o + 1] = y; pos[o + 2] = z; vel[o] = Math.cos(a) * r * w; vel[o + 1] = u * w; vel[o + 2] = Math.sin(a) * r * w; } };
  const galo = CIR.galo !== undefined ? montaGalo(G) : null; if (galo) g.add(galo.g);
  return {
    g, dispose() { for (const o of lixo) o.dispose(); if (galo) galo.dispose(); },
    quadro(G, dt, noi) {
      if (galo) galo.quadro(noi); fita.opacity = noi * (.82 + .18 * Math.sin(G.time * 5)); fita.visible = noi > .02;
      // fogos: quando o líder abre a última volta e na chegada do jogador
      const corre = G.state === 'race' || G.state === 'done', lider = corre ? Math.max(...G.KARTS.map(k => k.prog || 0)) : 0, ult = (G.LAPS - 1) * G.LF;
      if (!corre || lider < ult - 50) { feito = false; if (!corre) ate = -1; } else if (!feito && lider >= ult) { feito = true; ate = G.time + 16; }
      if (corre && G.PL && G.PL.fin && ate < G.time + 1) ate = G.time + 3;
      const ativo = G.time < ate; if (ativo && (prox -= dt) <= 0) { prox = .16 + rnd() * .22; let n = 0; for (let k = 1; k < NF; k++) if (vida[k] < vida[n]) n = k; estoura(n); }
      let algum = false; for (let n = 0; n < NF; n++) { if (vida[n] <= 0) continue; vida[n] -= dt / 2.4; const f = Math.max(0, vida[n]), b = Math.min(1, f * 2.2) * 1.5, t = tom[n]; algum = algum || f > 0; for (let k = 0; k < NP; k++) { const o = (n * NP + k) * 3; pos[o] += vel[o] * dt; pos[o + 1] += vel[o + 1] * dt; pos[o + 2] += vel[o + 2] * dt; vel[o] *= 1 - dt * .9; vel[o + 2] *= 1 - dt * .9; vel[o + 1] = vel[o + 1] * (1 - dt * .9) - 7 * dt; const p = o * 2; lin[p] = pos[o]; lin[p + 1] = pos[o + 1]; lin[p + 2] = pos[o + 2]; lin[p + 3] = pos[o] - vel[o] * .3; lin[p + 4] = pos[o + 1] - vel[o + 1] * .3; lin[p + 5] = pos[o + 2] - vel[o + 2] * .3; cor[p] = t.r * b; cor[p + 1] = t.g * b; cor[p + 2] = t.b * b; cor[p + 3] = t.r * b * .15; cor[p + 4] = t.g * b * .15; cor[p + 5] = t.b * b * .15; } }
      fogos.visible = algum; if (algum) { fg.attributes.position.needsUpdate = true; fg.attributes.color.needsUpdate = true; }
    }
  };
}

// GP Lajeado: construção pequena do mapa que ficou colada no asfalto (em cima do asfalto ou a menos de 35 cm dele) sai de cena inteiro
export function limpaBeira(G, sai) {
  const { TX, TY, TNX, TNY, HWA, FAC } = G, n = TX.length, cel = 10, H = new Map(), pr = new Set();
  for (let i = 0; i < n; i++) { const k = Math.floor(TX[i] / cel) + ',' + Math.floor(TY[i] / cel); (H.get(k) || H.set(k, []).get(k)).push(i); }
  const perto = (x, y) => { const cx = Math.floor(x / cel), cy = Math.floor(y / cel); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const L = H.get((cx + a) + ',' + (cy + b)); if (L) for (const i of L) { const dx = x - TX[i], dy = y - TY[i]; if (Math.abs(dx * TNX[i] + dy * TNY[i]) <= 1.2 && Math.abs(-dx * TNY[i] + dy * TNX[i]) < HWA[i] + .35) return true; } } return false; };
  for (const f of FAC) if (f.bi !== undefined && !f.tr && !f.ln && f.zt > 2 && !(f.zb > 1) && !pr.has(f.bi)) for (const t of [0, .25, .5, .75, 1]) if (perto(f.x1 + (f.x2 - f.x1) * t, f.y1 + (f.y2 - f.y1) * t)) { pr.add(f.bi); break; }
  const nb = new Map(); for (const f of FAC) if (pr.has(f.bi)) nb.set(f.bi, (nb.get(f.bi) || 0) + 1); for (const [b, k] of nb) if (k > 6) pr.delete(b); // só construção pequena (quiosque, guarita): prédio grande já é tratado pelo plano de fachadas
  for (const f of FAC) if (pr.has(f.bi)) sai.add(f); return pr;
}
