// Pista 24, "Lajeado Subterrâneo": a obra. A rua foi aberta para trocar a tubulação, e a corrida desce por esse buraco.
// Antes de cada descida, avisos e homens com bandeira; depois a vala de terra escorada com pranchas e perfis de aço, coberta mais à frente
// com chapas de aço para o trânsito de cima; no fundo, a tubulação em reforma, com operários, refletores, goteiras e poças.
// Entre um tubo e outro a rua está aberta (a "janela"): entra a luz do dia e dá para ver a cidade lá em cima.
// Trechos e poças: circuitos/24-lajeado-subterraneo/circuito.js. Muros lisos e testas de concreto da base (tubo.js) ficam desligados aqui.
// Tudo isto é INVENTADO para o jogo: não existe essa obra em Lajeado.

import * as T from './three.module.min.js';
import { Malha, C, tela, textura, sorteio } from './malha.js';
import { Gente, aparencia, POSE } from './pessoas.js';
import { Peca, escavadeira, cacamba, grua, cartaz, losango } from './canteiro.js';

const LETRA = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif';

export function montaGaleria(G, tempo) {
  const { L, N, DS, HWA, WLA, WRA, ptAt, elv, hmp, CIR } = G, GA = CIR.galeria, TR = CIR.tubo.tr, g = new T.Group(), lixo = [], uso = o => { lixo.push(o); return o; }, rnd = sorteio(2407);
  const chao = s => elv(s) - hmp(s), prof = s => -hmp(s), pt = (s, d, h) => { const q = ptAt(s, d); return [q[0], elv(s) + h, q[1]]; };
  const larg = (o, i) => (o.r || Math.max(WLA[i], WRA[i])) + (o.folga || 0), idx = s => ((Math.floor(s / DS) % N) + N) % N;
  const ref = (s, d) => { const a = ptAt(s - .5, d), b = ptAt(s + .5, d), p = ptAt(s, d), tx = b[0] - a[0], tz = b[1] - a[1], l = Math.hypot(tx, tz) || 1; return { x: p[0], z: p[1], tx: tx / l, tz: tz / l, r: Math.atan2(-tz, tx) }; };
  const valas = TR.filter(q => q[2].aberto), caixas = TR.filter(q => q[2].caixa), tubos = TR.filter(q => !q[2].aberto && !q[2].caixa), janelas = TR.filter(q => q[2].janela), OBRA = GA.cob;
  const AM = C('#f0ab12'), PR = C('#1d1f23'), CZ = C('#4a4e55'), LJ = C('#ee5a14'), BR = C('#eceae4'), CO = C('#a8a59d'), CO2 = C('#8b8880'), TE = C('#80502f'), TE2 = C('#9a6540'), AZ = C('#2b5f9e'), BC = C('#ffffff');
  const malha = (m, mat, sombra) => { if (!m.k) return null; const o = new T.Mesh(uso(m.geo()), mat); if (sombra) o.castShadow = true; o.receiveShadow = !!sombra; g.add(o); return o; };
  const ruido = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };

  // ---------- cercas: tela laranja de obra ----------
  const tTela = uso(textura(tela(128, 64, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#f26a12'; c.lineWidth = 2.4; for (let k = -h; k < w + h; k += 9) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k + h, h); c.stroke(); c.beginPath(); c.moveTo(k + h, 0); c.lineTo(k, h); c.stroke(); } c.fillStyle = '#f26a12'; c.fillRect(0, 0, w, 5); c.fillRect(0, h - 5, w, 5); c.fillStyle = '#5a3a1c'; c.fillRect(0, 0, 6, h); }), 1));
  const mTela = uso(new T.MeshLambertMaterial({ map: tTela, alphaTest: .4, side: T.DoubleSide }));

  // ---------- paredes da vala: terra crua em cima, pranchas de madeira entre perfis de aço embaixo ----------
  const tTerra = uso(textura(tela(256, 256, (c, w, h) => { c.fillStyle = '#8a5836'; c.fillRect(0, 0, w, h); const r = sorteio(31);
    for (let y = 0; y < h; y += 26) { c.fillStyle = `rgba(${r() < .5 ? '60,34,18' : '176,120,78'},${.10 + r() * .16})`; c.fillRect(0, y + r() * 8, w, 10 + r() * 16); }
    for (let k = 0; k < 2400; k++) { const v = r(); c.fillStyle = v < .5 ? 'rgba(58,32,16,.28)' : 'rgba(198,146,102,.24)'; c.fillRect(r() * w, r() * h, 1 + r() * 4, 1 + r() * 3); }
    for (let k = 0; k < 46; k++) { const x = r() * w, y = r() * h, q = 2 + r() * 6, v = 120 + r() * 60 | 0; c.fillStyle = `rgb(${v},${v - 8},${v - 20})`; c.beginPath(); c.ellipse(x, y, q, q * .7, r() * 3, 0, 7); c.fill(); c.fillStyle = 'rgba(30,16,8,.4)'; c.fillRect(x - q * .7, y + q * .6, q * 1.4, 1.5); }
    c.strokeStyle = 'rgba(48,26,12,.5)'; for (let k = 0; k < 24; k++) { c.lineWidth = 1 + r() * 2; c.beginPath(); let x = r() * w, y = r() * h; c.moveTo(x, y); for (let j = 0; j < 4; j++) c.lineTo(x += (r() - .5) * 16, y += 6 + r() * 12); c.stroke(); } }), 1));
  const tPrancha = uso(textura(tela(256, 256, (c, w, h) => { const r = sorteio(17), n = 9, a = h / n;
    for (let j = 0; j < n; j++) { const v = .8 + r() * .35; c.fillStyle = `rgb(${150 * v | 0},${108 * v | 0},${66 * v | 0})`; c.fillRect(0, j * a, w, a); for (let k = 0; k < 26; k++) { c.fillStyle = `rgba(60,36,16,${.08 + r() * .2})`; c.fillRect(r() * w, j * a + r() * a, 20 + r() * 90, 1 + r() * 1.5); } c.fillStyle = 'rgba(26,14,6,.85)'; c.fillRect(0, j * a, w, 2.5); if (r() < .6) { c.fillStyle = 'rgba(122,74,42,.75)'; c.fillRect(r() * w, j * a, 20 + r() * 40, 5); } }
    for (const x of [0, w / 2]) { c.fillStyle = '#4d3a30'; c.fillRect(x, 0, 24, h); c.fillStyle = '#7a5844'; c.fillRect(x + 3, 0, 5, h); c.fillStyle = '#2a211c'; c.fillRect(x + 20, 0, 5, h); } }), 1));
  const lam = map => uso(new T.MeshLambertMaterial({ map, vertexColors: true, side: T.DoubleSide })), bas = map => uso(new T.MeshBasicMaterial({ map, vertexColors: true, side: T.DoubleSide }));
  const terra = new Malha(), pran = new Malha(), terraD = new Malha(), pranD = new Malha(), cerca = new Malha(), fx = new Malha(), luzes = new Malha(), lama = new Malha();
  const cinza = k => ({ r: k, g: k, b: k });
  const ob = new Peca();
  for (const q of valas) for (let s0 = q[0]; s0 < q[1]; s0 += DS) {
    const s1 = Math.min(q[1], s0 + DS), d0 = prof(s0), d1 = prof(s1); if (d0 < .04 && d1 < .04) continue;
    const a0 = larg(q[2], idx(s0)), a1 = larg(q[2], idx(s1 + .01));
    for (const sd of [-1, 1]) {
      const u0 = s0 / 5, u1 = s1 / 5, n = (s, k) => ruido(Math.round(s) * .37 + sd, k), pr = Math.max(d0, d1) > .96, t0 = pr ? Math.max(0, d0 * .74 - .5) : 0, t1 = pr ? Math.max(0, d1 * .74 - .5) : 0, esc = d => 1 - .5 * Math.min(1, d / 7);
      if (pr) pran.quad(pt(s0, sd * a0, 0), pt(s1, sd * a1, 0), pt(s1, sd * a1, t1), pt(s0, sd * a0, t0), cinza(esc(d0) * 1.05), [u0, 0, u1, 0, u1, t1 / 3.4, u0, t0 / 3.4]);
      // terra acima das pranchas, torta, e o monte que ficou na beira do corte (é ele que esconde a borda do asfalto cortado)
      const e0 = a0 + .12 + n(s0, 1) * .2, e1 = a1 + .12 + n(s1, 1) * .2, b0 = Math.min(1, d0) * (.22 + n(s0, 2) * .42), b1 = Math.min(1, d1) * (.22 + n(s1, 2) * .42);
      terra.quad(pt(s0, sd * (a0 + .02), t0 - .02), pt(s1, sd * (a1 + .02), t1 - .02), pt(s1, sd * e1, d1), pt(s0, sd * e0, d0), cinza((esc(d0) + 1) / 2), [u0, t0 / 4, u1, t1 / 4, u1, d1 / 4, u0, d0 / 4]);
      terra.quad(pt(s0, sd * e0, d0), pt(s1, sd * e1, d1), pt(s1, sd * (a1 + .55), d1 + b1), pt(s0, sd * (a0 + .55), d0 + b0), cinza(1.05), [u0, .1, u1, .1, u1, .3, u0, .3]);
      terra.quad(pt(s0, sd * (a0 + .55), d0 + b0), pt(s1, sd * (a1 + .55), d1 + b1), pt(s1, sd * (a1 + 1.05 + n(s1, 3) * .2), d1 - .03), pt(s0, sd * (a0 + 1.05 + n(s0, 3) * .2), d0 - .03), cinza(.95), [u0, .3, u1, .3, u1, .55, u0, .55]);
      if (d0 > .55 && d1 > .55) { const k0 = a0 + .6, k1 = a1 + .6; cerca.quad(pt(s0, sd * k0, d0 + .1), pt(s1, sd * k1, d1 + .1), pt(s1, sd * k1, d1 + 1.15), pt(s0, sd * k0, d0 + 1.15), BC, [s0 / 2, 0, s1 / 2, 0, s1 / 2, 1, s0 / 2, 1]); }
    }
  }
  // lama arrastada pelas máquinas: do pé da parede até a beira do asfalto, sumindo para dentro da pista
  for (const q of TR) for (let s0 = q[0]; s0 < q[1]; s0 += DS) { const s1 = Math.min(q[1], s0 + DS); if (prof(s0) < .05 && prof(s1) < .05) continue; const i = idx(s0), a = larg(q[2], i); for (const sd of [-1, 1]) { const h0 = HWA[i], h1 = HWA[idx(s1 + .01)], F = (x0, x1, v0, v1, y) => lama.quad(pt(s0, sd * (h0 + x0), y), pt(s1, sd * (h1 + x0), y), pt(s1, sd * (h1 + x1), .04), pt(s0, sd * (h0 + x1), .04), BC, [s0 / 7, v0, s1 / 7, v0, s1 / 7, v1, s0 / 7, v1]); F(-1.3, .4, 0, .48, .025); F(.4, a - h0, .48, 1, .04); } }
  const tLama = uso(textura(tela(256, 128, (c, w, h) => { c.clearRect(0, 0, w, h); const r = sorteio(12), gr = c.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, 'rgba(104,68,42,0)'); gr.addColorStop(.3, 'rgba(104,68,42,.35)'); gr.addColorStop(.48, 'rgba(104,68,42,.95)'); gr.addColorStop(1, 'rgba(92,58,34,1)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); for (let k = 0; k < 700; k++) { const y = Math.pow(r(), .7) * h; c.fillStyle = r() < .5 ? 'rgba(66,40,22,.35)' : 'rgba(150,106,70,.3)'; c.fillRect(r() * w, h - y, 2 + r() * 9, 1 + r() * 3); } }), 1));

  // ---------- peças soltas: barra entre dois pontos, com a cor já iluminada ----------
  const LAMP = 14, lum = s => { const f = ((s % LAMP) + LAMP) % LAMP, dl = Math.min(f, LAMP - f); return .5 + .42 * Math.exp(-dl * dl / 16); }, tin = (c, k) => ({ r: c.r * k, g: c.g * k, b: c.b * k });
  const jor = new Malha(), esp = new Malha();
  const parede = (q, y) => (q[2].r || 5.6) * Math.sqrt(Math.max(0, 1 - (y / (q[2].h || 5)) ** 2));
  // ponto de uma peça presa à parede: u ao longo da pista, v para cima, w para dentro do túnel
  const peca = (q, s, sd, yc) => { const x0 = parede(q, yc); return (u, v, w) => pt(s + u, sd * (x0 - w), yc + v); };
  const NL = 14, circ = (r, k) => [Math.cos(k / NL * 6.2832) * r, Math.sin(k / NL * 6.2832) * r];
  const cano = (W, r, w0, w1, cor, k) => { const c1 = tin(cor, k), c2 = tin(cor, k * .72); for (let j = 0; j < NL; j++) { const [a, b] = circ(r, j), [c, d] = circ(r, j + 1), [a2, b2] = circ(r * 1.2, j), [c3, d3] = circ(r * 1.2, j + 1); fx.quad(W(a, b, w0), W(c, d, w0), W(c, d, w1), W(a, b, w1), c2); fx.quad(W(a, b, w1), W(c, d, w1), W(c3, d3, w1), W(a2, b2, w1), c1); fx.quad(W(a2, b2, w1), W(c3, d3, w1), W(c3, d3, w1 - .14), W(a2, b2, w1 - .14), c2); } };
  const disco = (W, r, w, cor, k) => { const c = tin(cor, k); for (let j = 0; j < NL; j += 2) { const [a, b] = circ(r, j), [c1, d1] = circ(r, j + 1), [e, f] = circ(r, j + 2); fx.quad(W(0, 0, w), W(a, b, w), W(c1, d1, w), W(e, f, w), c); } };
  const barra = (W, u0, v0, u1, v1, e, w, cor, k) => { const l = Math.hypot(u1 - u0, v1 - v0) || 1, nx = -(v1 - v0) / l * e, ny = (u1 - u0) / l * e; fx.quad(W(u0 - nx, v0 - ny, w), W(u1 - nx, v1 - ny, w), W(u1 + nx, v1 + ny, w), W(u0 + nx, v0 + ny, w), tin(cor, k)); };
  const anel = (W, r0, r1, w, cor, k) => { const c = tin(cor, k); for (let j = 0; j < NL; j++) { const [a, b] = circ(r0, j), [c1, d1] = circ(r0, j + 1), [e, f] = circ(r1, j + 1), [p, q2] = circ(r1, j); fx.quad(W(a, b, w), W(c1, d1, w), W(e, f, w), W(p, q2, w), c); } };
  const ACO = C('#8f969d'), FER = C('#8a4a2a'), VD = C('#2f6b4f'), ESC = C('#0a0b0d'), MAD = C('#a07a4a'), VM = C('#c8281e');
  const ramal = (q, s, sd, tipo) => {
    const k = lum(s) * 1.15, r = 1.4, W = peca(q, s, sd, 2.55);
    cano(W, r, -.7, .45, C('#d8d4c8'), k); anel(W, r * 1.2, r * 1.32, .46, tipo === 2 ? AM : C('#5d6066'), k);
    if (tipo === 0) { disco(W, r, .1, ESC, 1); for (let x = -r + .21; x < r; x += .3) { const y = Math.sqrt(r * r - x * x); barra(W, x, -y, x, y, .05, .36, ACO, k); } barra(W, -r, 0, r, 0, .07, .38, ACO, k); }                                       // grade
    else if (tipo === 1) { disco(W, r, .34, sd > 0 ? FER : VD, k); barra(W, -r * .95, 0, r * .95, 0, .09, .37, ACO, k * .8); barra(W, 0, -r * .95, 0, r * .95, .09, .37, ACO, k * .8); anel(W, .36, .5, .56, VM, k); barra(W, -.42, 0, .42, 0, .05, .56, VM, k); barra(W, 0, -.42, 0, .42, .05, .56, VM, k); for (let j = 0; j < NL; j += 2) { const [a, b] = circ(r * .88, j); disco((u, v, w) => W(u * .09 + a, v * .09 + b, w), 1, .365, ACO, k * .7); } } // tampa com volante
    else { disco(W, r, .1, ESC, 1); barra(W, -r * 1.05, -.62, r * 1.05, -.3, .2, .47, MAD, k); barra(W, -r * 1.05, .5, r * 1.05, .28, .2, .48, MAD, k * .9); barra(W, -r * .8, -r * .8, r * .8, r * .8, .16, .5, MAD, k * .8); barra(W, -r * .8, r * .8, r * .8, -r * .8, .16, .52, MAD, k * .85);
      for (let j = 0; j < 8; j++) barra(W, -1.2 + j * .3, -r - .45, -.9 + j * .3, -r - .45, .16, .3, j % 2 ? PR : AM, k); }                                                                                       // tábuas e faixa zebrada
  };
  const despejo = (q, s, sd) => {
    const k = lum(s), yc = 1.5, r = .42, W = peca(q, s, sd, yc), piso = (q[2].agua || 0) + .05; cano(W, r, -.4, .3, sd > 0 ? FER : CO2, k); disco(W, r, .05, ESC, 1);
    const n = 6, B = C('#ffffff'); for (let j = 0; j < n; j++) { const t0 = j / n, t1 = (j + 1) / n, P = (t, u) => W(u, (-r + .06) * (1 - t * t) + (piso - yc) * t * t, .28 + .5 * t); jor.quad(P(t0, -.27), P(t0, .27), P(t1, .3), P(t1, -.3), B, [0, t0 * 1.6, 1, t0 * 1.6, 1, t1 * 1.6, 0, t1 * 1.6]); }
    esp.quad(W(-.8, piso - yc, .1), W(.8, piso - yc, .1), W(.8, piso - yc, 1.6), W(-.8, piso - yc, 1.6), B, [0, 0, 1, 0, 1, 1, 0, 1]);
  };
  // tubulação que corre pela parede: gomos de 6 lados, com flange de tanto em tanto
  const corre = (q, sd, y, r, cor, de, ate) => { const x0 = parede(q, y) - r - .1, n = 6; for (let i = idx(de); i * DS < ate; i++) { const s0 = i * DS, s1 = s0 + DS, k0 = lum(s0), fl = i % 4 === 0;
    for (let j = 0; j < n; j++) { const a = j / n * 6.2832, b = (j + 1) / n * 6.2832, P = (s, t, e) => pt(s, sd * (x0 + Math.cos(t) * r * e), y + Math.sin(t) * r * e), c = tin(cor, k0 * (.38 + .62 * (.5 + .5 * Math.sin((a + b) / 2))) * (j % 2 ? 1 : .93)); fx.quad(P(s0, a, 1), P(s1, a, 1), P(s1, b, 1), P(s0, b, 1), c); if (fl) fx.quad(P(s0, a, 1.45), P(s0 + .16, a, 1.45), P(s0 + .16, b, 1.45), P(s0, b, 1.45), tin(cor, k0 * .55)); }
    if (i % 4 === 2) { const P = (u, v, w) => pt(s0 + u, sd * (x0 + r + .1 - w), y + v); fx.quad(P(-.06, -r - .05, 0), P(.06, -r - .05, 0), P(.06, -r - .05, r * 2 + .2), P(-.06, -r - .05, r * 2 + .2), tin(CZ, k0)); } } };
  const arco = (q, s) => { const a = (q[2].r || 5.6) * .975, h = (q[2].h || 5) * .975, NS = 12, k = lum(s), c1 = tin(AM, k), c2 = tin(AM, k * .7); for (let j = 0; j < NS; j++) { const t0 = Math.PI * j / NS, t1 = Math.PI * (j + 1) / NS, P = (u, t, e) => pt(s + u, a * e * Math.cos(t), h * e * Math.sin(t)); fx.quad(P(-.16, t0, 1), P(.16, t0, 1), P(.16, t1, 1), P(-.16, t1, 1), c1); for (const u of [-.16, .16]) fx.quad(P(u, t0, 1), P(u, t1, 1), P(u, t1, 1.03), P(u, t0, 1.03), c2); } };

  // ---------- trecho coberto com chapas: paredes escoradas e, em cima, chapas de aço sobre vigas, com frestas de luz ----------
  const daBoca = s => { let m = 1e9; for (const [a, b] of OBRA) for (const e of [a, b, ...janelas.flatMap(j => [j[0], j[1]])]) m = Math.min(m, Math.abs(s - e)); return m; }, luzE = s => Math.min(1, .34 + .2 * (lum(s) - .5) + .75 * Math.exp(-daBoca(s) / 10));
  for (const q of caixas) {
    const a = q[2].r, h = q[2].h;
    for (let s0 = q[0]; s0 < q[1]; s0 += DS) { const s1 = Math.min(q[1], s0 + DS), k = luzE(s0), u0 = s0 / 5, u1 = s1 / 5;
      for (const sd of [-1, 1]) { pranD.quad(pt(s0, sd * a, 0), pt(s1, sd * a, 0), pt(s1, sd * a, 3.9), pt(s0, sd * a, 3.9), cinza(k), [u0, 0, u1, 0, u1, 1.15, u0, 1.15]); terraD.quad(pt(s0, sd * a, 3.9), pt(s1, sd * a, 3.9), pt(s1, sd * (a + .2), h), pt(s0, sd * (a + .2), h), cinza(k * .9), [u0, 0, u1, 0, u1, .4, u0, .4]); }
      for (let d = -a; d < a - .1; d += a / 2) fx.quad(pt(s0, d + .03, h), pt(s1, d + .03, h), pt(s1, d + a / 2 - .03, h), pt(s0, d + a / 2 - .03, h), tin(C('#6b6258'), k * (.8 + ruido(Math.floor(s0 / 4), d) * .5)));
    }
    for (let s = q[0] + 1.2; s < q[1]; s += 3.4) { const k = luzE(s), c = tin(C('#7c4a30'), k), c2 = tin(C('#7c4a30'), k * .6); fx.quad(pt(s - .16, -a, h - .42), pt(s + .16, -a, h - .42), pt(s + .16, a, h - .42), pt(s - .16, a, h - .42), c2); for (const e of [-.16, .16]) fx.quad(pt(s + e, -a, h - .42), pt(s + e, a, h - .42), pt(s + e, a, h), pt(s + e, -a, h), c); }
    for (let s = q[0] + 4.5; s < q[1]; s += 6.8) luzes.quad(pt(s, -a, h - .01), pt(s + .14, -a, h - .01), pt(s + .14, a * .8, h - .01), pt(s, a * .8, h - .01), { r: 1, g: .97, b: .88 });
  }

  // ---------- testas: o corte de terra em volta de cada boca, e a ponta do tubo saindo da terra ----------
  const testa = (s, dir, q, claro) => { // dir = para que lado da pista a testa olha
    const X = Math.max(8.1, q[2].r + .5), H = prof(s), h = q[2].h, a = q[2].r, P = (x, y) => pt(s, x, y), m = terra, cor = cinza(claro), poe4 = (x0, y0, x1, y1) => m.quad(P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1), cor, [x0 / 4, y0 / 4, x1 / 4, y0 / 4, x1 / 4, y1 / 4, x0 / 4, y1 / 4]);
    if (q[2].caixa) { poe4(-X, h, X, H); for (const sd of [-1, 1]) poe4(sd * a, 0, sd * X, h); return; }
    const n = 12; for (let k = 0; k < n; k++) { const t0 = Math.PI * k / n, t1 = Math.PI * (k + 1) / n, x0 = a * Math.cos(t0), x1 = a * Math.cos(t1), y0 = h * Math.sin(t0), y1 = h * Math.sin(t1); m.quad(P(x0, y0), P(x1, y1), P(x1, H), P(x0, H), cor, [x0 / 4, y0 / 4, x1 / 4, y1 / 4, x1 / 4, H / 4, x0 / 4, H / 4]);
      // ponta do tubo: anel grosso, um palmo para fora da terra
      const e = 1.055, B = (x, y, u, f) => pt(s + dir * u, x * f, y * f), c = tin(q[2].mat === 'aco' ? C('#8d979e') : C('#c9c5ba'), claro), c2 = tin(c, .7); fx.quad(B(x0, y0, .7, 1), B(x1, y1, .7, 1), B(x1, y1, .7, e), B(x0, y0, .7, e), c); fx.quad(B(x0, y0, 0, e), B(x1, y1, 0, e), B(x1, y1, .7, e), B(x0, y0, .7, e), c2); fx.quad(B(x0, y0, 0, 1), B(x1, y1, 0, 1), B(x1, y1, .7, 1), B(x0, y0, .7, 1), c2); }
    for (const sd of [-1, 1]) poe4(sd * a, 0, sd * X, H);
  };
  for (const q of [...caixas, ...tubos]) { const em = s => TR.find(v => s >= v[0] && s < v[1]); for (const [s, dir] of [[q[0], -1], [q[1], 1]]) { const v = em(s + dir * .5); if (!v) continue; if (v[2].aberto) { testa(s, dir, q, v[2].janela ? .8 : .72); const e = s + dir * .06, a = larg(v[2], idx(e)), H = prof(s); if (a < q[2].r) for (const sd of [-1, 1]) terra.quad(pt(e, sd * a, 0), pt(e, sd * 8, 0), pt(e, sd * 8, H), pt(e, sd * a, H), cinza(.6), [0, 0, .5, 0, .5, 1.5, 0, 1.5]); } else if (v[2].caixa) testa(s, dir, q, luzE(s)); } }
  // beirada das chapas na boca: viga de aço com faixa zebrada, apoiada em dois perfis; escoras de um lado ao outro da vala
  for (const [s0, s1] of OBRA) for (const [s, dir] of [[s0, -1], [s1, 1]]) {
    const q = TR.find(v => v[0] === s && !v[2].aberto || v[1] === s && !v[2].aberto), h = q[2].h, a = larg(valas[0][2], idx(s)) + .1, u = s + dir * .55, p = ref(u, 0), y = elv(u);
    if (q[2].caixa) { ob.em(p.x, y, p.z, p.r); ob.cx(0, h + .28, 0, .2, .3, a + .2, C('#7c4a30')); for (let k = -7; k < 7; k++) { const x0 = k * a / 7, W = (x, v) => pt(u - .22, x, h + v); fx.quad(W(x0, .02), W(x0 + a / 14, .02), W(x0 + a / 14 + .25, .54), W(x0 + .25, .54), AM); fx.quad(W(x0 + a / 14, .02), W(x0 + a / 7, .02), W(x0 + a / 7 + .25, .54), W(x0 + a / 14 + .25, .54), PR); }
      for (const sd of [-1, 1]) { const r = ref(u, sd * (a - .12)); ob.em(r.x, y, r.z, r.r); ob.cx(0, h / 2, 0, .14, h / 2, .12, C('#7c4a30')); } }
  }
  const escora = (s, a) => { const d = prof(s), p = ref(s, 0); if (d < 5.1) return; ob.em(p.x, elv(s) + d - .75, p.z, p.r + Math.PI / 2); ob.tubo(-a, a, 0, 0, .13, AM, 8); for (const e of [-1, 1]) ob.cx(e * (a - .1), 0, 0, .08, .32, .32, CZ); };
  for (const q of valas) for (let s = q[0] + 3; s < q[1] - 1; s += q[2].janela ? 3 : 5) escora(s, larg(q[2], idx(s)));
  // a rua de cima não pode cair no buraco: tela de um lado ao outro em cada ponta
  for (const q of [...valas]) for (const s of [q[0], q[1]]) { const d = prof(s); if (d < 2) continue; const a = larg(q[2], idx(s)) + .6, e = s === q[0] ? -.6 : .6; cerca.quad(pt(s + e, -a, d + .05), pt(s + e, a, d + .05), pt(s + e, a, d + 1.1), pt(s + e, -a, d + 1.1), BC, [0, 0, a, 0, a, 1, 0, 1]); }

  // ---------- dentro dos tubos: arcos de escoramento, poucas saídas de água e fio de lâmpadas provisórias ----------
  const [C1, C2] = OBRA, t1 = tubos.filter(q => q[0] < C1[1]), t2 = tubos.filter(q => q[0] > C1[1]), noTubo = (l, s) => l.find(q => s >= q[0] && s < q[1]);
  for (const q of tubos) for (let s = q[0] + 6; s < q[1] - 4; s += 14) arco(q, s);
  for (const [l, s, sd, tipo] of [[t1, 250, 1, 2], [t1, 292, -1, 2], [t2, 708, 1, 0], [t2, 800, 1, 2]]) { const q = noTubo(l, s); if (q) ramal(q, s, sd, tipo); }
  for (const [l, s, sd] of [[t1, 236, -1], [t2, 723, -1], [t2, 783, 1]]) { const q = noTubo(l, s); if (q) despejo(q, s, sd); }
  for (const q of t2) corre(q, -1, 3.9, .18, C('#2b6fb8'), q[0] + 1, q[1] - 1);
  for (const q of [...tubos, ...caixas]) { const sd = 1, y0 = q[2].caixa ? 4.5 : 4.3, x = s => sd * ((q[2].caixa ? q[2].r : parede(q, y0)) - .25), passo = 3.5; for (let s = q[0] + .2; s + passo < q[1]; s += passo) { const k = luzE(s); let a = [s, 0]; for (let j = 1; j <= 4; j++) { const f = j / 4, b = [s + passo * f, -.4 * 4 * f * (1 - f)]; fx.quad(pt(a[0], x(s), y0 + a[1]), pt(b[0], x(s), y0 + b[1]), pt(b[0], x(s), y0 + b[1] + .05), pt(a[0], x(s), y0 + a[1] + .05), PR); a = b; }
    const c = { r: 1, g: .9, b: .62 }; for (const r of [0, Math.PI / 2]) { const e = .1, u = Math.cos(r) * e, w = Math.sin(r) * e; luzes.quad(pt(s - u, x(s) - w, y0 - .26), pt(s + u, x(s) + w, y0 - .26), pt(s + u, x(s) + w, y0 - .02), pt(s - u, x(s) - w, y0 - .02), c); } } }

  // ---------- operários, barreiras, refletores e material ----------
  const mat = uso(new T.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: .12 })), maq = [], op = [], band = [], c0 = C1[0], HB = [-1, 1];
  const poe = (s, d, rot, fundo) => { const p = ref(s, d); ob.em(p.x, fundo ? elv(s) + .03 : chao(s), p.z, p.r + (rot || 0)); return p; };
  const maquina = (o, s, d, rot, fase) => { const p = ref(s, d); o.g.position.set(p.x, chao(s), p.z); o.g.rotation.y = p.r + rot; g.add(o.g); maq.push({ o, fase, x: p.x, z: p.z }); o.passo(fase); };
  const roupa = (id, k) => { const a = aparencia(id, 'fren', false); return { ...a, c: [a.c[0], [0xff6a12, 0xc7e61a, 0xff6a12, 0x2f5f9a][k % 4], 0x2c3550, a.c[3]], o: [.86, .08, 0, 2] }; };
  // fx2, fz2 = para onde olha (ao longo da pista, para o lado); fundo = dentro do buraco
  const oper = (s, d, fx2, fz2, pose, fundo, sobe = 0) => { const p = ref(s, d), ux = p.tx * fx2 - p.tz * fz2, uz = p.tz * fx2 + p.tx * fz2, n = op.length, ap = roupa(2400 + n * 13, n), y = (fundo ? elv(s) + .03 : chao(s)) + sobe, gi = Math.atan2(ux, uz), cor = n % 3 ? AM : BR; op.push({ s, x: p.x, y, z: p.z, g: gi, pose, ap });
    ob.em(p.x, y, p.z, 0); ob.cx(0, 1.7 * ap.alt, 0, .115, .04, .115, cor); ob.cx(Math.sin(gi) * .08, 1.672 * ap.alt, Math.cos(gi) * .08, .1, .012, .1, cor); return op[n]; };
  // homem da bandeira: acena para quem vem
  const bG = uso(new T.PlaneGeometry(.62, .46)), bM = uso(new T.MeshLambertMaterial({ color: '#ff5a12', side: T.DoubleSide })); bG.translate(.31, 0, 0);
  const bandeira = (s, d) => { const o = oper(s, d, -1, d > 0 ? -.35 : .35, POSE.aceno), sd = d > 0 ? -1 : 1, p = ref(s, d + sd * .42); ob.em(p.x, o.y, p.z, p.r); ob.cx(0, 1.72, 0, .016, .62, .016, BR); const m = new T.Mesh(bG, bM); m.position.set(p.x, o.y + 2.1, p.z); m.userData.r = p.r + Math.PI / 2; g.add(m); band.push(m); };
  const placas = new Map(), cartao = (s, d, tx, alto = .62, w = 1.24) => { const y = chao(s), p = poe(s, d); ob.cx(0, .75, -w * .36, .035, .75, .035, CZ); ob.cx(0, .75, w * .36, .035, .75, .035, CZ); if (!placas.has(tx)) placas.set(tx, new Malha()); const P = (u, v) => { const q = ptAt(s - .07, d + u); return [q[0], y + v, q[1]]; }; placas.get(tx).quad(P(-w / 2, 1.42), P(w / 2, 1.42), P(w / 2, 1.42 + alto * 2), P(-w / 2, 1.42 + alto * 2), BC, [0, 0, 1, 0, 1, 1, 0, 1]); return p; };
  const beira = (s, sd, mais = .55) => { const i = idx(s); return sd * ((sd < 0 ? WLA[i] : WRA[i]) + mais); };
  const txt = (a, b, d) => uso(textura(cartaz(a, b, d))), tObra = txt('OBRAS', 'A 60 METROS'), tRed = txt('DEVAGAR', 'RUA ABERTA'), tPoca = txt('POÇAS', 'DESVIE'), tLos = uso(textura(losango));
  // antes de cada descida, na calçada dos dois lados: cartazes, cones e os homens sinalizando
  for (const ini of [GA.mer[0][0], GA.mer[1][0]]) {
    for (const sd of HB) { cartao(ini - 60, beira(ini - 60, sd, .9), tObra, .5, 2); cartao(ini - 38, beira(ini - 38, sd, .7), tLos, .62); cartao(ini - 21, beira(ini - 21, sd, .9), tRed, .5, 2); cartao(ini - 4, beira(ini - 4, sd, .9), tPoca, .5, 2); for (let k = 0; k < 7; k++) { poe(ini - 30 + k * 5, beira(ini - 30 + k * 5, sd, .25)); ob.cone(0, 0); } }
    bandeira(ini - 29, beira(ini - 29, -1, .3)); bandeira(ini - 13, beira(ini - 13, 1, .3)); oper(ini - 11.5, beira(ini - 11.5, 1, 1.2), -1, -.2, POSE.parado); for (const sd of HB) bandeira(ini + 2, beira(ini + 2, sd, .3)); oper(ini + 4, beira(ini + 4, 1, 1), -1, 0, POSE.filma);
  }
  // refletor de tripé e claridade em volta
  const refletor = (s, d, para) => { const p = ref(s, d), y = elv(s) + .03; ob.em(p.x, y, p.z, p.r); for (const [x, z] of [[-.3, 0], [.15, .26], [.15, -.26]]) ob.cx(x * .6, .5, z * .6, .02, .5, .02, CZ); ob.cx(0, 1.25, 0, .025, .55, .025, CZ); ob.cx(0, 1.85, 0, .12, .16, .3, AM); const W = (u, v) => pt(s + para * .14, d + u, 1.88 + v); luzes.quad(W(-.26, -.13), W(.26, -.13), W(.26, .13), W(-.26, .13), { r: 1, g: .96, b: .8 }); };
  // frente de trabalho: barreiras rente à parede e a turma atrás delas, sempre fora da pista
  const frente = (s, sd, gente, extra) => { const n = Math.ceil(gente / 1.4); for (let k = -1; k <= n; k++) { poe(s - 2.2 + k * 2.08, sd * 5.78, 0, 1); ob.barr(k & 1 ? BR : LJ, k === -1 || k === n); }
    const P = [[POSE.torce, 0, 1], [POSE.parado, .7, .7], [POSE.palma, -.3, 1], [POSE.filma, -1, -.2]]; for (let k = 0; k < gente; k++) { const [po, u, w] = P[(k + extra) % 4]; oper(s - 1.4 + k * 1.55, sd * (6.42 - (k % 2) * .08), u, w * (extra & 1 ? 1 : -1) * sd, po, 1); }
    refletor(s + gente * 1.55 + .4, sd * 6.45, -1);
    poe(s - 3.4, sd * 6.4, 0, 1); if (extra % 3 === 0) { ob.cx(0, .22, 0, .4, .2, .24, VM); ob.cx(0, .46, 0, .2, .04, .03, PR); } else if (extra % 3 === 1) ob.monte(0, 0, .75, .5, .55, TE, TE2); else for (const [z, y] of [[-.2, .13], [.12, .13], [-.04, .36]]) ob.tubo(-.9, .9, y, z, .12, AZ, 8);
    poe(s + .2, sd * 6.55, 0, 1); ob.cx(0, .6, 0, .03, .62, .03, MAD); ob.cx(0, .16, 0, .13, .16, .02, ACO); };
  for (const [s, sd, n] of [[156, 1, 2], [172, -1, 3], [209, 1, 2], [229, 1, 3], [262, -1, 2], [306, 1, 3], [660, -1, 2], [684, -1, 3], [719, 1, 3], [732, -1, 2], [746, 1, 2], [779, -1, 3], [812, 1, 3], [834, -1, 2]]) frente(s, sd, n, op.length);
  // remendos: placas de concreto retiradas da parede, com a terra e a ferragem à mostra
  const remendo = (s, sd, y, lg, al) => { const q = noTubo(tubos, s); if (!q || q[2].mat === 'aco') return; const X = v => sd * (parede(q, v) - .05), n = 4, P = (k, v) => { const e = k === 0 || k === n ? (ruido(s + k, v * 9) - .5) * .5 : 0; return pt(s + (k / n - .5) * lg + e, X(v), v); }, k = luzE(s);
    for (let j = 0; j < 4; j++) for (let i = 0; i < n; i++) { const v0 = y + al * j / 4, v1 = y + al * (j + 1) / 4, T0 = (i, v) => { const e = (j === 0 && v === v0) || (j === 3 && v === v1) ? (ruido(i * 3 + s, v) - .5) * .4 : 0; return P(i, v + e); }; terraD.quad(T0(i, v0), T0(i + 1, v0), T0(i + 1, v1), T0(i, v1), cinza(k), [i / 4, j / 4, (i + 1) / 4, j / 4, (i + 1) / 4, (j + 1) / 4, i / 4, (j + 1) / 4]); }
    const W = (u, v) => pt(s + u, sd * (parede(q, v) - .1), v), fe = tin(FER, k); for (let u = -lg / 2 + .1; u < lg / 2; u += .34) for (let j = 0; j < 4; j++) fx.quad(W(u, y + al * j / 4), W(u + .045, y + al * j / 4), W(u + .045, y + al * (j + 1) / 4), W(u, y + al * (j + 1) / 4), fe); for (let v = y + .15; v < y + al; v += .36) fx.quad(W(-lg / 2, v), W(lg / 2, v), W(lg / 2, v + .045), W(-lg / 2, v + .045), fe); };
  for (const [s, sd, y, lg, al] of [[183, 1, .6, 3.4, 2.2], [197, -1, 1.6, 2.6, 2], [223, -1, .5, 3, 2.4], [243, 1, 1.9, 2.4, 1.8], [272, 1, .6, 3.6, 2.4], [283, -1, 1.4, 3, 2], [314, 1, 1.5, 2.6, 2], [320, -1, .5, 3.2, 2.3]]) remendo(s, sd, y, lg, al);
  // andaime com gente em cima, só onde a vala coberta tem altura
  for (const [s, sd] of [[163, 1], [667, -1]]) { const d = sd * 6.65; for (const u of [-1.5, 1.5]) for (const e of [-.55, .55]) { poe(s + u, d + e, 0, 1); ob.cx(0, 1.5, 0, .03, 1.5, .03, AZ); } for (const u of [-1.5, 1.5]) for (const y of [.5, 1.9, 2.9]) { poe(s + u, d, 0, 1); ob.cx(0, y, 0, .022, .022, .55, AZ); } for (const e of [-.55, .55]) for (const y of [1.2, 2.9]) { poe(s, d + e, 0, 1); ob.cx(0, y, 0, 1.5, .022, .022, AZ); } poe(s, d, 0, 1); ob.cx(0, 1.96, 0, 1.55, .04, .5, MAD); oper(s + .3, d + sd * .1, .2, sd, POSE.palma, 1, 2); }
  // escada de mão em cada janela, da tubulação até a rua
  for (const q of janelas) { const s = q[0] + 2.6, d = -(q[2].r - .3), H = prof(s) + .9; for (const e of [-.24, .24]) { poe(s + e, d, 0, 1); ob.cx(0, H / 2, 0, .035, H / 2, .035, AM); } for (let y = .35; y < H; y += .36) { poe(s, d, 0, 1); ob.cx(0, y, 0, .24, .022, .022, AM); } oper(s + 1.5, d + .35, 1, .5, POSE.parado, 1); }

  // ---------- a obra na rua de cima (fechada para o trânsito) ----------
  maquina(escavadeira(mat), c0 + 7.5, 1.6, Math.PI, 0);                       // de frente para a vala, cavando em cima da boca
  maquina(cacamba(mat), c0 + 21, 3.1, 0, 1.3);
  maquina(grua(mat, 16), c0 + 27, -3.2, 0, 2.1);
  maquina(escavadeira(mat), C2[0] + 8, -1.2, Math.PI, .7);
  const pilha = (s, d) => { poe(s, d); for (const [z, y] of [[-.95, .42], [0, .42], [.95, .42], [-.47, 1.2], [.47, 1.2]]) { ob.tubo(-1.6, 1.6, y, z, .42, CO); ob.tubo(-1.605, 1.605, y, z, .32, PR); } };
  pilha(c0 + 11, -3.4); pilha(c0 + 16.5, -3.6); pilha(C2[0] + 17, 2.4);
  poe(c0 + 14, 2.2); ob.monte(0, 0, 2.3, 1.7, 1.25, TE, TE2); poe(c0 + 4.5, -2.6); ob.monte(0, 0, 1.5, 1.2, .8, TE, TE2); poe(C2[0] + 4, 2.9); ob.monte(0, 0, 1.7, 1.3, 1, TE, TE2);
  poe(c0 + 33, 3.4); ob.cx(0, 1.3, 0, 3, 1.3, 1.2, BR); ob.cx(0, 2.0, 0, 3.02, .18, 1.22, AZ); ob.cx(-1.6, 1.05, 1.21, .45, 1.0, .02, AZ); ob.cx(.9, 1.6, 1.21, .6, .4, .02, C('#27394a'));   // contêiner do escritório
  for (const s of [c0 + 40, C2[0] + 25]) for (let d = -5.4; d <= 5.5; d += 2.12) { poe(s, d, Math.PI / 2); ob.barr(Math.round(d / 2.12) % 2 ? BR : LJ, Math.round(d / 2.12) % 2 === 0); }
  for (const [s, d] of [[c0 + 3, -4.6], [c0 + 3, 4.6], [c0 + 9, 4.9], [c0 + 18, -1.2], [c0 + 24, .4], [c0 + 30, 1.2], [C2[0] + 2.5, -4.6], [C2[0] + 2.5, 4.6]]) { poe(s, d); ob.cone(0, 0); }
  oper(c0 + 1.6, -2.4, -1, 0, POSE.aceno); oper(c0 + 1.6, 3.8, -1, 0, POSE.filma); oper(c0 + 5, 4.4, -1, -.4, POSE.parado); oper(c0 + 12.5, -1.4, 0, -1, POSE.parado); oper(c0 + 17, .6, 1, .3, POSE.parado); oper(c0 + 24, -.9, -1, .2, POSE.torce); oper(c0 + 31, 1.4, -1, 0, POSE.parado);
  oper(C2[0] + 1.6, 2.2, -1, 0, POSE.aceno); oper(C2[0] + 1.8, -3.6, -1, .2, POSE.parado);
  for (const q of janelas) { oper(q[0] - 1.3, 2.1, 1, 0, POSE.filma); oper(q[1] + 1.3, -1.6, -1, 0, POSE.parado); }

  // ---------- goteiras: pingos do teto e das escoras, com o anel onde batem; em cima de cada poça, um fio contínuo ----------
  const tJorro = uso(textura(tela(64, 128, (c, w, h) => { c.clearRect(0, 0, w, h); const r = sorteio(8); const gx = c.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, 'rgba(190,225,240,0)'); gx.addColorStop(.25, 'rgba(190,225,240,.75)'); gx.addColorStop(.75, 'rgba(190,225,240,.75)'); gx.addColorStop(1, 'rgba(190,225,240,0)'); c.fillStyle = gx; c.fillRect(0, 0, w, h); for (let k = 0; k < 70; k++) { c.fillStyle = `rgba(255,255,255,${.25 + r() * .5})`; c.fillRect(8 + r() * (w - 16), r() * h, 1.5 + r() * 2.5, 8 + r() * 26); } }), 1));
  const tEsp = uso(textura(tela(64, 64, (c, w) => { c.clearRect(0, 0, w, w); const r = sorteio(4), gr = c.createRadialGradient(w / 2, w * .3, 1, w / 2, w * .3, w * .48); gr.addColorStop(0, 'rgba(255,255,255,.85)'); gr.addColorStop(.5, 'rgba(225,240,248,.4)'); gr.addColorStop(1, 'rgba(225,240,248,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, w); for (let k = 0; k < 40; k++) { c.fillStyle = `rgba(255,255,255,${.3 + r() * .5})`; c.beginPath(); c.arc(w * .2 + r() * w * .6, r() * w * .6, 1 + r() * 2, 0, 7); c.fill(); } })));
  const POCAS = CIR.pocas || [], gota = [], teto = (q, d) => q[2].h * (q[2].caixa ? 1 : Math.sqrt(Math.max(0, 1 - (d / q[2].r) ** 2)));
  const pinga = (s, d) => { const q = TR.find(v => !v[2].aberto && s >= v[0] && s < v[1]); if (q) { const p = ptAt(s, d), y = elv(s); gota.push({ x: p[0], z: p[1], y: y + .05, h: teto(q, d) - .1, T: 1.1 + rnd() * 1.5, f: rnd() * 9 }); } };
  for (const [s, d, r] of POCAS) { for (let k = 0; k < 9; k++) pinga(s + (rnd() - .5) * r * 2.4, d + (rnd() - .5) * r * 1.6);
    const q = TR.find(v => !v[2].aberto && s >= v[0] && s < v[1]); if (q) { const h = teto(q, d) - .05; for (const [u, w] of [[.045, 0], [0, .045]]) jor.quad(pt(s + u, d + w, h), pt(s - u, d - w, h), pt(s - u * .7, d - w * .7, .05), pt(s + u * .7, d + w * .7, .05), BC, [0, 0, 1, 0, 1, 3, 0, 3]); esp.quad(pt(s - .7, d - .7, .07), pt(s + .7, d - .7, .07), pt(s + .7, d + .7, .07), pt(s - .7, d + .7, .07), BC, [0, .2, 1, .2, 1, 1, 0, 1]);
      // aviso rente à parede, do lado da poça, uns 16 m antes
      const sa = s - 16, da = Math.sign(d) * 6.5, tx = tPoca; poe(sa, da, 0, 1); ob.cx(0, .5, 0, .03, .5, .03, CZ); const P = (u, v) => pt(sa - .05, da + u, v); if (!placas.has(tx)) placas.set(tx, new Malha()); placas.get(tx).quad(P(-.62, 1), P(.62, 1), P(.62, 1.62), P(-.62, 1.62), BC, [0, 0, 1, 0, 1, 1, 0, 1]); } }
  for (const q of [...tubos, ...caixas]) for (let s = q[0] + 2; s < q[1] - 1; s += 2.6) pinga(s + rnd() * 2, (rnd() - .5) * 9.4);
  const NG = gota.length, gP = new Float32Array(NG * 6), gG = uso(new T.BufferGeometry()), gA = new T.BufferAttribute(gP, 3); gA.setUsage(T.DynamicDrawUsage); gG.setAttribute('position', gA);
  const gotas = new T.LineSegments(gG, uso(new T.LineBasicMaterial({ color: '#d8f0fb', transparent: true, opacity: .85 }))); gotas.frustumCulled = false; gotas.renderOrder = 5; g.add(gotas);
  const aP = new Float32Array(NG * 12), aU = new Float32Array(NG * 8), aI = []; for (let k = 0; k < NG; k++) { aU.set([0, 0, 1, 0, 1, 1, 0, 1], k * 8); const b = k * 4; aI.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  const aG = uso(new T.BufferGeometry()), aA = new T.BufferAttribute(aP, 3); aA.setUsage(T.DynamicDrawUsage); aG.setAttribute('position', aA); aG.setAttribute('uv', new T.BufferAttribute(aU, 2)); aG.setIndex(aI);
  const tAnel = uso(textura(tela(64, 64, (c, w) => { c.clearRect(0, 0, w, w); c.strokeStyle = 'rgba(220,240,250,.95)'; c.lineWidth = 4; c.beginPath(); c.arc(32, 32, 27, 0, 7); c.stroke(); c.lineWidth = 2; c.beginPath(); c.arc(32, 32, 15, 0, 7); c.stroke(); })));
  const aneis = new T.Mesh(aG, uso(new T.MeshBasicMaterial({ map: tAnel, transparent: true, opacity: .8, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 }))); aneis.frustumCulled = false; aneis.renderOrder = 5; g.add(aneis);
  const pingos = t => { for (let k = 0; k < NG; k++) { const o = gota[k], u = (t + o.f) % o.T, tq = Math.sqrt(o.h / 4.9), a = k * 6, b = k * 12; let y = o.h - 4.9 * u * u, c = 0, r = 0; if (u < tq) c = Math.min(o.h - y, .1 + u * .3); else { y = -9; const e = (u - tq) / .4; if (e < 1) r = .08 + .3 * e; }
    gP[a] = gP[a + 3] = o.x; gP[a + 2] = gP[a + 5] = o.z; gP[a + 1] = o.y + y; gP[a + 4] = o.y + y + c; for (let j = 0; j < 4; j++) { aP[b + j * 3] = o.x + (j === 1 || j === 2 ? r : -r); aP[b + j * 3 + 1] = o.y; aP[b + j * 3 + 2] = o.z + (j > 1 ? r : -r); } } gA.needsUpdate = aA.needsUpdate = true; };

  // ---------- malhas ----------
  for (const [m, t] of [[terra, tTerra], [pran, tPrancha]]) { const o = malha(m, lam(t)); if (o) o.receiveShadow = true; }
  malha(terraD, bas(tTerra)); malha(pranD, bas(tPrancha)); malha(cerca, mTela); malha(luzes, uso(new T.MeshBasicMaterial({ vertexColors: true, fog: false, side: T.DoubleSide })));
  { const o = malha(lama, uso(new T.MeshLambertMaterial({ map: tLama, transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }))); if (o) { o.receiveShadow = true; o.renderOrder = 1; } }
  malha(fx, uso(new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })));
  { const a = malha(jor, uso(new T.MeshBasicMaterial({ map: tJorro, transparent: true, depthWrite: false, side: T.DoubleSide }))); if (a) a.renderOrder = 4; const b = malha(esp, uso(new T.MeshBasicMaterial({ map: tEsp, transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }))); if (b) b.renderOrder = 5; }
  for (const [tx, m] of placas) malha(m, uso(new T.MeshLambertMaterial({ map: tx, alphaTest: .5, side: T.DoubleSide })));
  malha(ob, mat, 1);
  const gente = new Gente(g, 90, tempo);

  return {
    g,
    quadro(G, dt, cam, dx, dy, leve) {
      const t = tempo.value, kt = window.LBKTUBO ? window.LBKTUBO.k : 0; tJorro.offset.y = (t * 1.7) % 1;
      const perto = kt > .01 || janelas.some(q => { const p = ref(q[0], 0); return Math.hypot(p.x - cam.x, p.z - cam.y) < 110; }); gotas.visible = aneis.visible = perto; if (perto) pingos(t);
      for (const m of maq) if (kt < .5 && Math.hypot(m.x - cam.x, m.z - cam.y) < (leve ? 150 : 260)) m.o.passo(t + m.fase * 2.1);
      band.forEach((m, k) => { const a = Math.sin(t * 4.2 + k * 1.7); m.rotation.y = m.userData.r + a * .9; m.rotation.z = Math.cos(t * 4.2 + k) * .16; });
      gente.inicio(); for (const o of op) { const ax = o.x - cam.x, ay = o.z - cam.y, d = Math.hypot(ax, ay); if (d > (leve ? 80 : 140) || ax * dx + ay * dy < -2) continue; gente.poe(o.ap, o.x, o.y, o.z, o.g, o.pose, d < 34, undefined, true); } gente.fim();
    },
    dispose() { lixo.forEach(o => o.dispose()); for (const m of maq) m.o.g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
  };
}
