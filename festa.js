// Festa no Parque (pista 10): chegada dentro do Parque do Imigrante com roda gigante, palco, barracas, cordões de lâmpadas,
// portal de entrada, postes do parque e fogos que clareiam a cidade. O parque, os pavilhões e os caminhos são os do mapa;
// a festa (roda gigante, palco, barracas, portal e arco de chegada) é cenário inventado para o jogo.
import * as T from './three.module.min.js';
import { Malha, C, clamp, tela, textura } from './malha.js';

const NF = 40, NP = 80, PAL = ['#ffd84a', '#ff5a5a', '#5ad0ff', '#ff7ae0', '#8aff7a', '#ffffff', '#ffa040', '#b48aff'];
const LAMP = ['#ffd27a', '#ff6a5a', '#6ad0ff', '#8aff8a', '#ff8ae0', '#ffe9a0'];

export function montaFesta(G) {
  const { S0, L, HWA, WLA, WRA, ptAt, elv, idxOf, TNX, TNY, CIR } = G, g = new T.Group(), lixo = [], m = new Malha(), luz = new Malha(), F = CIR.festa;
  const chao = (x, y) => G.elo(x, y), rotS = s => { const i = idxOf(s); return -Math.atan2(TNY[i], TNX[i]); };
  const creme = C('#f1e9d6'), mad = C('#4a2f1c'), telha = C('#8a3324'), ferro = C('#30343b'), aco = C('#c9ccd2'), branco = C('#f4f4f0');
  const halos = [], pocas = [];                                  // [x, altura, y, tamanho, cor, pisca]
  let sem = 11; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
  const texto = (w, h, f) => { const tx = textura(tela(w, h, f)); lixo.push(tx); return tx; };
  const placa = (tx, larg, alt, x, h, y, ry, luzPropria) => { const mt = luzPropria ? new T.MeshBasicMaterial({ map: tx, side: T.DoubleSide }) : new T.MeshLambertMaterial({ map: tx, side: T.DoubleSide }), o = new T.Mesh(new T.PlaneGeometry(larg, alt), mt); o.position.set(x, h, y); o.rotation.y = ry; g.add(o); lixo.push(o.geometry, mt); return o; };

  // ---------- arco de chegada: duas torres de treliça e um letreiro aceso ----------
  {
    const s = S0 + 42, i = idxOf(s), e = elv(s), rot = rotS(s), lado = HWA[i] + 1.4;
    for (const d of [-lado, lado]) { const q = ptAt(s, d); for (const [a, b] of [[-.45, -.45], [.45, -.45], [-.45, .45], [.45, .45]]) { const c = ptAt(s + a, d + b); m.box(c[0], e + 3.9, c[1], .07, 3.9, .07, rot, aco); } for (let h = .5; h < 7.8; h += .9) m.box(q[0], e + h, q[1], .5, .04, .5, rot, aco); m.box(q[0], e + .12, q[1], .7, .12, .7, rot, ferro); halos.push([q[0], e + 8.1, q[1], 1.6, C('#ffe9a0'), 0]); }
    const f = ptAt(s, 0); m.box(f[0], e + 7.2, f[1], .3, .75, lado, rot, ferro);
    const tx = texto(1024, 128, (c, w, h) => { c.fillStyle = '#12141c'; c.fillRect(0, 0, w, h); for (let k = 0; k < 9; k++) for (const x of [k * 16, w - 16 - k * 16]) { c.fillStyle = (k + (x > w / 2 ? 1 : 0)) & 1 ? '#f4f4f0' : '#12141c'; for (let j = 0; j < 8; j++) if ((j + k) & 1) c.fillRect(x, j * 16, 16, 16); } c.fillStyle = '#ffd84a'; c.font = '900 76px "Arial Black", Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FESTA NO PARQUE', w / 2, h / 2 + 4); });
    for (const k of [-1, 1]) { const q = ptAt(s + k * .33, 0); placa(tx, 2 * lado - .4, 1.36, q[0], e + 7.2, q[1], Math.atan2(k * TNX[i], k * TNY[i]), true); }
  }
  // ---------- portal enxaimel na entrada do parque ----------
  {
    const s = F.portal, i = idxOf(s), e = elv(s), rot = rotS(s), lado = HWA[i] + 1.1;
    for (const d of [-lado, lado]) {
      const q = ptAt(s, d); m.box(q[0], e + 3.2, q[1], .8, 3.2, .8, rot, creme);
      for (const h of [.12, 2.2, 4.3, 6.32]) m.box(q[0], e + h, q[1], .86, .1, .86, rot, mad);
      for (const a of [-.8, 0, .8]) for (const b of [-.8, .8]) { const c = ptAt(s + a, d + b); m.box(c[0], e + 3.2, c[1], .09, 3.2, .09, rot, mad); const c2 = ptAt(s + b, d + a); m.box(c2[0], e + 3.2, c2[1], .09, 3.2, .09, rot, mad); }
      [[1.2, .16, 6.56], [.9, .22, 6.94], [.58, .22, 7.38], [.26, .24, 7.84]].forEach(([w, h, y]) => m.box(q[0], e + y, q[1], w, h, w, rot, telha));
      halos.push([q[0], e + 5.2, q[1], 2.2, C('#ffd27a'), 0]); pocas.push([q[0], e, q[1], 9, C('#6a5430')]);
    }
    const f = ptAt(s, 0), l = lado - .8; m.box(f[0], e + 5.75, f[1], .34, .62, l, rot, creme); for (const h of [5.1, 6.4]) m.box(f[0], e + h, f[1], .38, .08, l, rot, mad);
    [[.78, .1, 6.55], [.52, .18, 6.83], [.26, .18, 7.19]].forEach(([w, h, y]) => m.box(f[0], e + y, f[1], w, h, l + .3, rot, telha));
    const tx = texto(1024, 128, (c, w, h) => { c.fillStyle = '#f1e9d6'; c.fillRect(0, 0, w, h); c.fillStyle = '#8a1f1f'; c.font = '900 70px "Arial Black", Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PARQUE DO IMIGRANTE', w / 2, h / 2 + 4); });
    for (const k of [-1, 1]) { const q = ptAt(s + k * .36, 0); placa(tx, 2 * l - .2, 1.1, q[0], e + 5.75, q[1], Math.atan2(k * TNX[i], k * TNY[i])); }
  }
  // ---------- postes do parque (globo de luz) e cordões de lâmpadas atravessando a pista ----------
  const cordao = (a, b, n, queda) => { let u = a; for (let k = 1; k <= n; k++) { const f = k / n, v = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f - queda * 4 * f * (1 - f), a[2] + (b[2] - a[2]) * f]; fios.push(...u, ...v); if (k < n) { const cor = C(LAMP[(k + (a[0] | 0)) % LAMP.length]); luz.box(v[0], v[1] - .12, v[2], .11, .11, .11, 0, cor); if (k % 3 === 1) halos.push([v[0], v[1] - .12, v[2], .9, cor, 1 + (k % 5)]); } u = v; } };
  const fios = [];
  for (const [a, b] of F.parque) for (let s = a + 6, n = 0; s < b - 4; s += 13, n++) {
    const i = idxOf(s), e = elv(s), rot = rotS(s), P = [-1, 1].map(sd => { const w = (sd > 0 ? WRA[i] : WLA[i]) + .55, q = ptAt(s, sd * w); return [q[0], e, q[1]]; });
    if (Math.abs(s - S0 - 42) < 7 || Math.abs(s - S0) < 8 || Math.abs(s - F.portal) < 7) continue;
    for (const q of P) { m.box(q[0], e + 3.3, q[1], .07, 3.3, .07, rot, ferro); luz.box(q[0], e + 6.75, q[1], .2, .2, .2, rot, C('#fff1c4')); if (n % 2 === 0) { halos.push([q[0], e + 6.75, q[1], 2.1, C('#ffe2a0'), 0]); pocas.push([q[0], e, q[1], 10, C('#5a4a2c')]); } }
    cordao([P[0][0], e + 6.5, P[0][2]], [P[1][0], e + 6.5, P[1][2]], 14, .5);
  }
  // ---------- roda gigante (gira devagar; as cabines ficam de pé) ----------
  const roda = new T.Group(), RR = 22, NC = 18, [rx, ry] = F.roda, re = chao(rx, ry), rrot = F.rodaRot, cab = [];
  {
    const cs = Math.cos(rrot), sn = Math.sin(rrot), ao = (u, h, w) => [rx + u * cs + w * sn, re + h, ry - u * sn + w * cs];        // u ao longo da roda, w na direção do eixo
    for (const w of [-2.1, 2.1]) for (const u of [-9.5, 9.5]) { const a = ao(u, 0, w * 1.5), b = ao(0, RR + 3.2, w), n = 10; for (let k = 0; k < n; k++) { const f = (k + .5) / n; m.box(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, .16, (RR + 3.4) / n / 2 + .05, .16, rrot, branco); } }
    const c0 = ao(0, RR + 3.2, 0); m.box(c0[0], c0[1], c0[2], .5, .5, 2.5, rrot, C('#d42a2a'));
    const b0 = ao(0, .5, 0); m.box(b0[0], b0[1], b0[2], 11.5, .5, 3.4, rrot, C('#3a3f4a')); m.box(b0[0], b0[1] + .75, b0[2], 5, .25, 2.6, rrot, C('#c9302c'));
    const r = new Malha(), rl = new Malha(), N = 48;
    for (const w of [-1.25, 1.25]) for (let k = 0; k < N; k++) { const a = k / N * 6.2832, a2 = (k + .5) / N * 6.2832; r.box(Math.cos(a2) * RR, Math.sin(a2) * RR, w, .09, RR * 3.1416 / N + .04, .09, 0, branco); const i = r.k - 24; for (let j = i; j < r.k; j++) { const x = r.p[j * 3] - Math.cos(a2) * RR, y = r.p[j * 3 + 1] - Math.sin(a2) * RR, s = Math.sin(a2); r.p[j * 3] = Math.cos(a2) * RR + x * Math.cos(a2) - y * s; r.p[j * 3 + 1] = Math.sin(a2) * RR + x * s + y * Math.cos(a2); }
      rl.box(Math.cos(a) * RR, Math.sin(a) * RR, w * 1.08, .13, .13, .06, 0, C(LAMP[k % LAMP.length])); }
    for (let k = 0; k < NC; k++) { const b = k / NC * 6.2832; for (const w of [-1.25, 1.25]) for (let q = 0; q < 14; q++) { const f = (q + .5) / 14; rl.box(Math.cos(b) * RR * f, Math.sin(b) * RR * f, w, .07, .07, .05, 0, C(LAMP[(q + k) % LAMP.length])); r.box(Math.cos(b) * RR * f, Math.sin(b) * RR * f, w, RR / 28, .035, .035, 0, branco); const j0 = r.k - 24; for (let j = j0; j < r.k; j++) { const x = r.p[j * 3] - Math.cos(b) * RR * f, y = r.p[j * 3 + 1] - Math.sin(b) * RR * f; r.p[j * 3] = Math.cos(b) * RR * f + x * Math.cos(b) - y * Math.sin(b); r.p[j * 3 + 1] = Math.sin(b) * RR * f + x * Math.sin(b) + y * Math.cos(b); } } r.box(Math.cos(b) * RR, Math.sin(b) * RR, 0, .05, .05, 1.25, 0, aco); }
    const mr = new T.MeshLambertMaterial({ vertexColors: true }), ml = new T.MeshBasicMaterial({ vertexColors: true }), gr = r.geo(), gl = rl.geo(); roda.add(new T.Mesh(gr, mr), new T.Mesh(gl, ml)); lixo.push(mr, ml, gr, gl);
    roda.position.set(rx, re + RR + 3.2, ry); roda.rotation.y = rrot; g.add(roda);
    const cg = new Malha(); cg.box(0, -1.1, 0, .85, .55, .7, 0, branco); cg.box(0, -.25, 0, .95, .07, .8, 0, C('#888c94')); for (const u of [-.8, .8]) cg.box(u, -.65, 0, .04, .45, .04, 0, aco); const gc = cg.geo(); lixo.push(gc);
    for (let k = 0; k < NC; k++) { const mt = new T.MeshLambertMaterial({ color: new T.Color(['#e23b3b', '#f2c230', '#2f7fd8', '#3bb56a', '#e86ab8', '#f08a2a'][k % 6]) }), o = new T.Mesh(gc, mt); o.rotation.y = rrot; g.add(o); cab.push(o); lixo.push(mt); }
    pocas.push([rx, re, ry, 34, C('#4a3a5a')]);
  }
  // ---------- palco com telão e holofotes ----------
  const feixes = [];
  {
    const [px, py] = F.palco, pe = chao(px, py), rot = F.palcoRot, cs = Math.cos(rot), sn = Math.sin(rot), ao = (u, h, w) => [px + u * cs + w * sn, pe + h, py - u * sn + w * cs];
    const b = ao(0, .7, 0); m.box(b[0], b[1], b[2], 7, .7, 4, rot, C('#2a2d33'));
    for (const u of [-6.6, 6.6]) for (const w of [-3.6, 3.6]) { const q = ao(u, 4.6, w); m.box(q[0], q[1], q[2], .18, 3.3, .18, rot, aco); }
    const t = ao(0, 8.1, 0); m.box(t[0], t[1], t[2], 7.2, .22, 4.2, rot, ferro);
    const tx = texto(512, 256, (c, w, h) => { const gd = c.createLinearGradient(0, 0, w, h); gd.addColorStop(0, '#ff3fb4'); gd.addColorStop(.5, '#ffb03a'); gd.addColorStop(1, '#35d6ff'); c.fillStyle = gd; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(10,10,24,.55)'; c.fillRect(0, 150, w, 106); c.fillStyle = '#fff'; c.font = '900 64px "Arial Black", Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LAJEADO', w / 2, 86); c.font = '900 40px "Arial Black", Arial, sans-serif'; c.fillStyle = '#ffd84a'; c.fillText('FESTA NO PARQUE', w / 2, 204); });
    const q = ao(0, 4.7, -3.3); placa(tx, 11, 5.4, q[0], q[1], q[2], rot, true);
    for (const u of [-5.5, -1.9, 1.9, 5.5]) { const o = ao(u, 7.8, 3.6); halos.push([o[0], o[1], o[2], 1.8, C(LAMP[(u + 9 | 0) % LAMP.length]), 0]); feixes.push({ o, f: rnd() * 6.28, v: .5 + rnd() * .5, cor: new T.Color(['#ff5ad0', '#5ad0ff', '#ffe27a', '#8aff8a'][feixes.length % 4]) }); }
    pocas.push([px + sn * 9, pe, py + cs * 9, 26, C('#5a2a5a')]);
  }
  // ---------- barracas da festa: lona listrada e lâmpadas no beiral ----------
  F.barracas.forEach(([s, sd], k) => {
    const i = idxOf(s), q0 = ptAt(s, sd * ((sd > 0 ? WRA[i] : WLA[i]) + 6.5)), bx = q0[0], by = q0[1], br = rotS(s) + (sd > 0 ? Math.PI : 0); if (G.onTrack(bx, by, 4)) return;
    const e = chao(bx, by), c1 = C(['#d43a3a', '#2f7fd8', '#e8a020', '#2fa060'][k % 4]), cs = Math.cos(br), sn = Math.sin(br), ao = (u, h, w) => [bx + u * cs + w * sn, e + h, by - u * sn + w * cs];
    for (const u of [-2.3, 2.3]) for (const w of [-1.6, 1.6]) { const q = ao(u, 1.35, w); m.box(q[0], q[1], q[2], .05, 1.35, .05, br, aco); }
    const b = ao(0, .5, -.9); m.box(b[0], b[1], b[2], 2.3, .5, .5, br, branco);
    for (let j = 0; j < 6; j++) { const q = ao(-2.1 + j * .84, 2.95, 0); m.box(q[0], q[1], q[2], .42, .1, 1.9, br, j & 1 ? branco : c1); const r2 = ao(-2.1 + j * .84, 3.3, 0); m.box(r2[0], r2[1], r2[2], .42, .28, 1.1, br, j & 1 ? branco : c1); }
    for (let j = 0; j < 7; j++) { const q = ao(-2.4 + j * .8, 2.7, 1.95); luz.box(q[0], q[1], q[2], .08, .08, .08, br, C(LAMP[j % LAMP.length])); }
    const h = ao(0, 2.7, 1.95); halos.push([h[0], h[1], h[2], 2.4, C('#ffd27a'), 0]); pocas.push([h[0], e, h[2], 8, C('#5a4a2c')]);
  });
  const mv = new T.MeshLambertMaterial({ vertexColors: true }), geo = m.geo(), corpo = new T.Mesh(geo, mv); corpo.castShadow = true; g.add(corpo); lixo.push(mv, geo);
  const ml = new T.MeshBasicMaterial({ vertexColors: true }), gl = luz.geo(); g.add(new T.Mesh(gl, ml)); lixo.push(ml, gl);
  { const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(fios, 3)); const mt = new T.LineBasicMaterial({ color: 0x23252b }); g.add(new T.LineSegments(q, mt)); lixo.push(q, mt); }
  // holofotes: dois planos cruzados por feixe, só de noite
  const fxP = new Float32Array(feixes.length * 36), fxC = new Float32Array(feixes.length * 36), fxG = new T.BufferGeometry(); fxG.setAttribute('position', new T.BufferAttribute(fxP, 3)); fxG.setAttribute('color', new T.BufferAttribute(fxC, 3));
  const fxM = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }), fx = new T.Mesh(fxG, fxM); fx.frustumCulled = false; fx.visible = false; g.add(fx); lixo.push(fxG, fxM);
  // ---------- fogos ----------
  const pos = new Float32Array(NF * NP * 3), lin = new Float32Array(NF * NP * 6), cor = new Float32Array(NF * NP * 6), vel = new Float32Array(NF * NP * 3), fg = new T.BufferGeometry(); fg.setAttribute('position', new T.BufferAttribute(lin, 3)); fg.setAttribute('color', new T.BufferAttribute(cor, 3));
  const fm = new T.LineBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false }), fogos = new T.LineSegments(fg, fm); fogos.frustumCulled = false; fogos.visible = false; g.add(fogos); lixo.push(fg, fm);
  const vida = new Float32Array(NF), dura = new Float32Array(NF), peso = new Float32Array(NF), tom = [], centro = []; let prox = 0, ate = -1, forte = -1, voltaV = 1, chegou = false;
  if (window.lbkFogoPrep) window.lbkFogoPrep(); // sintetiza os sons dos fogos aos poucos, enquanto a pista carrega
  const clarao = { v: 0, c: new T.Color('#ffffff') }, e0 = elv(S0);
  const estoura = (n, cam, dx, dy) => {
    let x, y, z; const tipo = rnd();
    if (rnd() < .45) { const a = rnd() * 6.2832, r = 30 + rnd() * 120; x = F.roda[0] + Math.cos(a) * r; z = F.roda[1] + Math.sin(a) * r; y = e0 + 70 + rnd() * 95; }                         // sobre o parque
    else { const d = 170 + rnd() * 330, l = (rnd() - .5) * (160 + d * .9); x = cam.x + dx * d - dy * l; z = cam.y + dy * d + dx * l; y = e0 + 60 + rnd() * 150 + d * .12; }               // à frente de quem corre, sobre a cidade
    const v = tipo < .2 ? 30 + rnd() * 14 : 44 + rnd() * 30; tom[n] = new T.Color(PAL[Math.floor(rnd() * PAL.length)]); if (tipo < .2) tom[n].set('#ffd98a'); vida[n] = 1; dura[n] = tipo < .2 ? 3.6 : 2.2 + rnd() * .8; peso[n] = tipo < .2 ? 13 : 7; centro[n] = [x, y, z];
    const anel = tipo > .82, ax = rnd() * 6.2832, in2 = rnd() * 1.2 - .6;
    for (let k = 0; k < NP; k++) { const o = (n * NP + k) * 3; let a = rnd() * 6.2832, u = rnd() * 2 - 1, r = Math.sqrt(1 - u * u), w = v * (.72 + rnd() * .32); if (anel) { a = k / NP * 6.2832; u = Math.sin(a) * in2; r = 1; w = v; } const vx = Math.cos(a + ax) * r * w, vz = Math.sin(a + ax) * r * w; pos[o] = x; pos[o + 1] = y; pos[o + 2] = z; vel[o] = vx; vel[o + 1] = u * w + (anel ? 4 : 0); vel[o + 2] = vz; }
    clarao.v = Math.min(1, clarao.v + .55); clarao.c.lerp(tom[n], .6);
    if (window.lbkFogo) { const D = Math.hypot(x - cam.x, z - cam.y); window.lbkFogo(D, tipo < .2, ((z - cam.y) * dx - (x - cam.x) * dy) / (D + 40), prox); } // o som muda com a distância e o lado; prox dá o tempo do assobio do próximo
  };
  return {
    g, clarao, dispose() { for (const o of lixo) o.dispose(); },
    quadro(G, dt, noi, cam, dx, dy) {
      const t = G.time;
      // roda gigante
      roda.rotation.z = t * .11; const cs = Math.cos(rrot), sn = Math.sin(rrot);
      for (let k = 0; k < NC; k++) { const a = t * .11 + k / NC * 6.2832, u = Math.cos(a) * RR, h = Math.sin(a) * RR; cab[k].position.set(rx + u * cs, re + RR + 3.2 + h, ry - u * sn); }
      // holofotes do palco
      const fa = clamp((noi - .25) * 2, 0, 1); fx.visible = fa > .01;
      if (fx.visible) feixes.forEach((f, n) => { const a = Math.sin(t * f.v + f.f) * .9, b = .55 + .35 * Math.sin(t * f.v * .7 + f.f * 2), Lf = 90, d = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)], o = f.o, p = [o[0] + d[0] * Lf, o[1] + d[1] * Lf, o[2] + d[2] * Lf], w = 7; let i = n * 36;
        for (const [ux, uy, uz] of [[1, 0, 0], [0, 0, 1]]) { const A = [o[0] - ux * .3, o[1], o[2] - uz * .3], B = [o[0] + ux * .3, o[1], o[2] + uz * .3], Cc = [p[0] + ux * w, p[1] + uy, p[2] + uz * w], D = [p[0] - ux * w, p[1], p[2] - uz * w]; for (const [q, k] of [[A, .5], [B, .5], [Cc, 0], [A, .5], [Cc, 0], [D, 0]]) { fxP[i] = q[0]; fxP[i + 1] = q[1]; fxP[i + 2] = q[2]; fxC[i] = f.cor.r * k * fa; fxC[i + 1] = f.cor.g * k * fa; fxC[i + 2] = f.cor.b * k * fa; i += 3; } } });
      if (fx.visible) { fxG.attributes.position.needsUpdate = true; fxG.attributes.color.needsUpdate = true; }
      // fogos: salva a cada volta aberta pelo líder, festa na última volta e foguetório na chegada
      const corre = G.state === 'race' || G.state === 'done' || G.state === 'result', PL = G.PL, lider = corre ? Math.max(...G.KARTS.map(k => k.prog || 0)) : 0, fim = G.LAPS * G.LF, volta = 1 + Math.floor(lider / G.LF);
      if (!corre) { ate = forte = -1; voltaV = 1; chegou = false; }
      else {
        if (volta > voltaV && volta <= G.LAPS) { voltaV = volta; ate = Math.max(ate, t + (volta === G.LAPS ? 9 : 6)); }
        if (lider < G.LF * .5) voltaV = 1;
        if (lider > fim - 260 && noi > .3) ate = Math.max(ate, t + 2);
        if (PL && PL.fin && !chegou) { chegou = true; forte = t + 30; }
        if (PL && !PL.fin) chegou = false;
      }
      const ultima = corre && volta >= G.LAPS && noi > .5, grande = t < forte, ativo = t < ate || grande || ultima;
      if (ativo && (prox -= dt) <= 0) { prox = grande ? .07 + rnd() * .13 : t < ate ? .16 + rnd() * .25 : .7 + rnd() * .9; let n = 0; for (let k = 1; k < NF; k++) if (vida[k] < vida[n]) n = k; estoura(n, cam, dx, dy); if (grande && rnd() < .5) { let q = 0; for (let k = 1; k < NF; k++) if (vida[k] < vida[q]) q = k; estoura(q, cam, dx, dy); } }
      let algum = false; for (let n = 0; n < NF; n++) { if (vida[n] <= 0) continue; vida[n] -= dt / dura[n]; const f = Math.max(0, vida[n]), b = Math.min(1, f * 2.2) * 1.05 * (f < .35 && ((t * 30 + n) | 0) % 2 ? .45 : 1), c = tom[n], gq = peso[n]; algum = algum || f > 0; for (let k = 0; k < NP; k++) { const o = (n * NP + k) * 3; pos[o] += vel[o] * dt; pos[o + 1] += vel[o + 1] * dt; pos[o + 2] += vel[o + 2] * dt; vel[o] *= 1 - dt * .9; vel[o + 2] *= 1 - dt * .9; vel[o + 1] = vel[o + 1] * (1 - dt * .9) - gq * dt; const p = o * 2, tr = gq > 10 ? .55 : .3; lin[p] = pos[o]; lin[p + 1] = pos[o + 1]; lin[p + 2] = pos[o + 2]; lin[p + 3] = pos[o] - vel[o] * tr; lin[p + 4] = pos[o + 1] - vel[o + 1] * tr; lin[p + 5] = pos[o + 2] - vel[o + 2] * tr; cor[p] = c.r * b; cor[p + 1] = c.g * b; cor[p + 2] = c.b * b; cor[p + 3] = c.r * b * .15; cor[p + 4] = c.g * b * .15; cor[p + 5] = c.b * b * .15; } }
      fogos.visible = algum; if (algum) { fg.attributes.position.needsUpdate = true; fg.attributes.color.needsUpdate = true; }
      clarao.v = Math.max(0, clarao.v - dt * 1.5);
    },
    // brilhos da festa: halo em cada lâmpada e clarão no chão, do jeito dos postes da noite
    luzes(noi, t, cam, dx, dy, halo, poca) {
      if (noi < .04) return;
      for (const [x, h, y, s, c, p] of halos) { const ex = x - cam.x, ey = y - cam.y, z = ex * dx + ey * dy; if (z < -4 || z > 230 || ex * ex + ey * ey > 230 * 230) continue; halo(x, h, y, s * noi * (p ? .75 + .25 * Math.sin(t * 3 + p * 1.7) : 1), c); }
      for (const [x, h, y, s, c] of pocas) { const ex = x - cam.x, ey = y - cam.y, z = ex * dx + ey * dy; if (z < -s || z > 170) continue; poca(x, h + .07, y, s * noi, c); }
      // roda gigante: uma luz em cada cabine e no eixo
      for (let k = 0; k < NC; k++) { const o = cab[k].position; halo(o.x, o.y - .6, o.z, 2.2 * noi, C(LAMP[k % LAMP.length])); } halo(rx, re + RR + 3.2, ry, 5 * noi, C('#ffe9a0'));
    }
  };
}
