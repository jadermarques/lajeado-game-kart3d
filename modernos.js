// Frota moderna de todas as pistas, andando e estacionada: carros elétricos, importados, esportivos e de corrida, SUVs, picapes,
// caminhões e ônibus atuais. São desenhos próprios, inspirados nos estilos de hoje, sem marca nem logotipo.
// Cada carro sai de uma "casca": fatias ao longo do comprimento, com a linha do teto (T), a linha da cintura (S) e a largura (W).
// Só a pintura recebe a cor do veículo (atributo pin); vidro, pneu, roda e farol têm material próprio (mal = metal, aspereza, luz).
import * as T from './three.module.min.js';
import { C } from './malha.js';

const PINT = ['#ffffff', .3, .3, 0, 1], PRETO = ['#0d0e10', .2, .35, 0, 0], PLAST = ['#1b1d20', 0, .75, 0, 0], VID = ['#1b232c', .85, .08, 0, 0], PNEU = ['#121214', 0, .9, 0, 0],
  LIGA = ['#b9bec6', .9, .28, 0, 0], GRAF = ['#4a4e55', .85, .35, 0, 0], CROMO = ['#e6e9ee', 1, .12, 0, 0], FAR = ['#f4f8ff', 0, .3, 1.1, 0], LAN = ['#e0101c', 0, .35, .9, 0], AMB = ['#ff9a1a', 0, .4, .8, 0],
  BCO = ['#f3f4f5', .1, .45, 0, 0], ACO = ['#c3c7cc', .95, .3, 0, 0], VERM = ['#c4141c', .1, .5, 0, 0], PLACA = ['#e9ebee', 0, .6, 0, 0], CINZA = ['#7b8087', .4, .5, 0, 0], CHASSI = ['#24272b', .2, .7, 0, 0];

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], uni = a => { const l = Math.hypot(...a); return l > 1e-9 ? a.map(v => v / l) : null; }, mix = (a, b, t) => a + (b - a) * t, mp = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

class Pele {
  constructor() { this.p = []; this.n = []; this.c = []; this.m = []; this.t = []; this.r = []; this.i = []; this.k = 0; this.roda = [0, 0, 0]; }
  // N = normais dos cantos (ou uma só); a ordem dos cantos se ajusta sozinha para o lado de fora
  quad(P, N, mat) {
    const g = cruz(sub(P[2], P[0]), sub(P[3], P[1])); if (Math.hypot(...g) < 1e-7) return; if (!N) N = uni(g); if (typeof N[0] === 'number') N = [N, N, N, N];
    const s = N.reduce((a, n) => a + n[0] * g[0] + n[1] * g[1] + n[2] * g[2], 0), k = this.k, c = C(mat[0]);
    for (let j = 0; j < 4; j++) { this.p.push(...P[j]); this.n.push(...N[j]); this.c.push(c.r, c.g, c.b); this.m.push(mat[1], mat[2], mat[3]); this.t.push(mat[4]); this.r.push(...this.roda); }
    this.i.push(...(s >= 0 ? [k, k + 1, k + 2, k, k + 2, k + 3] : [k, k + 2, k + 1, k, k + 3, k + 2])); this.k += 4;
  }
  box(x, y, z, a, b, c, mat, fr = 0) { // fr inclina a face de cima para trás
    const P = (i, j, k) => [x + i * a - (j > 0 ? fr : 0), y + j * b, z + k * c], F = [[[1, 0, 0], [1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]], [[-1, 0, 0], [-1, -1, -1], [-1, 1, -1], [-1, 1, 1], [-1, -1, 1]], [[0, 1, 0], [-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]], [[0, -1, 0], [-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]], [[0, 0, 1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], [[0, 0, -1], [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1]]];
    for (const [n, ...q] of F) this.quad(q.map(v => P(...v)), n, mat);
  }
  par(x, y, z, a, b, c, mat, fr) { this.box(x, y, z, a, b, c, mat, fr); this.box(x, y, -z, a, b, c, mat, fr); }
  geo(meta) {
    const g = new T.BufferGeometry(), A = (n, a, k) => g.setAttribute(n, new T.Float32BufferAttribute(a, k)); A('position', this.p, 3); A('normal', this.n, 3); A('color', this.c, 3); A('mal', this.m, 3); A('pin', this.t, 1); A('rod', this.r, 3);
    g.setIndex(this.i); g.computeBoundingBox(); g.userData = meta; return g;
  }
}
// curva suave que passa pelos pontos [x, valor] sem passar do ponto (x em qualquer ordem)
function curva(pts, reta) {
  const p = pts.slice().sort((a, b) => a[0] - b[0]), n = p.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
  return x => { if (x <= p[0][0]) return p[0][1]; if (x >= p[n - 1][0]) return p[n - 1][1]; let i = 0; while (x > p[i + 1][0]) i++; const h = p[i + 1][0] - p[i][0], t = (x - p[i][0]) / h; if (reta) return mix(p[i][1], p[i + 1][1], t);
    const a = t * t, b = a * t; return (2 * b - 3 * a + 1) * p[i][1] + (b - 2 * a + t) * h * m[i] + (3 * a - 2 * b) * p[i + 1][1] + (b - a) * h * m[i + 1]; };
}

// roda: pneu, aro e raios. tipo 'raio' (n raios), 'aero' (tampa lisa dos elétricos) ou 'aco' (caminhão)
function roda(m, x, z, r, w, tipo, n, q, mat = LIGA) {
  const s = Math.sign(z), S = q ? 24 : 10, e = z + s * w / 2, A = (a, k, zz) => [x + Math.cos(a) * r * k, r + Math.sin(a) * r * k, zz]; m.roda = [x, r, 1];
  const anel = (k0, z0, k1, z1, mat, N) => { for (let i = 0; i < S; i++) { const a = i / S * 6.28319, b = (i + 1) / S * 6.28319, nn = t => N === 'r' ? [Math.cos(t), Math.sin(t), 0] : [Math.cos(t) * N, Math.sin(t) * N, s * Math.sqrt(1 - N * N)]; m.quad([A(a, k0, z0), A(b, k0, z0), A(b, k1, z1), A(a, k1, z1)], [nn(a), nn(b), nn(b), nn(a)], mat); } };
  const k = tipo === 'aco' ? .62 : .74; anel(1, z - s * w / 2, 1, e - s * .02, PNEU, 'r'); anel(1, e - s * .02, .95, e, PNEU, .6); anel(.95, e, k, e - s * .005, PNEU, 0);
  if (!q) { anel(k, e - s * .01, 0, e - s * .01, tipo === 'aero' ? GRAF : mat, 0); m.roda = [0, 0, 0]; return; }
  anel(k, e - s * .004, k - .05, e - s * .012, mat, 0); const F = e - s * (tipo === 'aco' ? .1 : .055); anel(k - .05, e - s * .012, k - .07, F, GRAF, -.7);
  if (tipo === 'aco') { anel(k - .07, F, .3, F, mat, 0); anel(.3, F, .24, e - s * .01, mat, .8); anel(.24, e - s * .01, 0, e - s * .01, mat, 0); for (let i = 0; i < 8; i++) { const a = i * .7854; m.box(x + Math.cos(a) * r * .42, r + Math.sin(a) * r * .42, F + s * .004, .03, .03, .004, PLAST); } }
  else {
    anel(k - .07, F, 0, F, ['#17181b', .5, .5, 0, 0], 0); if (tipo !== 'aero') anel(.52, F + s * .006, .2, F + s * .006, CINZA, 0);
    for (let i = 0; i < n; i++) { const a = i / n * 6.28319, l = tipo === 'aero' ? 2.2 / n : .17, l1 = tipo === 'aero' ? 2.7 / n : .075, d = tipo === 'aero' ? .12 : 0, z1 = e - s * .02; m.quad([A(a - l * 1.6, .16, z1), A(a + l * 1.6, .16, z1), A(a + l1 + d, k - .04, e - s * .01), A(a - l1 + d, k - .04, e - s * .01)], [0, 0, s], tipo === 'aero' ? GRAF : mat); }
    anel(.17, e - s * .014, 0, e - s * .012, tipo === 'aero' ? GRAF : mat, 0);
  }
  m.roda = [0, 0, 0];
}

// ---------- carros ----------
const DUROS = new Set([4, 5]);
function carro(o, q) {
  const m = new Pele(), h = o.L / 2, Tt = curva(o.T, o.reta), Ss = curva(o.S, o.reta), W0 = o.w, r = o.r, Ra = r * 1.14, nz = o.nariz || .5, rb = o.rabo || .3, qf = o.qf || .74, qt = o.qt || .84, sai = o.saia || .2;
  const arre = u => 1 - Math.sqrt(Math.max(0, 1 - u * u)), larg = x => { let k = 1; if (x > h - nz) k -= (1 - qf) * arre((x - h + nz) / nz); if (x < -h + rb) k -= (1 - qt) * arre((-h + rb - x) / rb); for (const c of [o.xf, o.xt]) { const d = Math.abs(x - c) / .62; if (d < 1) k += (o.alarg || .02) * (1 - d * d) ** 2; } return W0 * k; };
  const arco = x => { for (const c of [o.xf, o.xt]) { const d = Math.abs(x - c); if (d < Ra) return r + Math.sqrt(Ra * Ra - d * d); } return 0; };
  const fundo = x => sai + (x > h - .5 ? (x - h + .5) ** 2 * .25 : 0) + (x < -h + .6 ? (-h + .6 - x) * .28 : 0);
  // seção em x: pontos [y, z] do chão até o meio do teto
  const cs = o.incl || .42, sec = x => { const w = larg(x), S = Ss(x), t = Math.max(Tt(x), S + .012), H = t - S, f = fundo(x), gw = w * .915, rw = gw - Math.min(.3, H * cs) - .02, vy = f + (S - f) * .52, cv = o.vinco || .012;
    return [[f, w * .955], [f + (S - f) * .22, w * .99], [vy, w - cv * .2], [f + (S - f) * .8, w - cv], [S, w * .95], [S + .008, gw], [S + H * .86, rw + .03], [S + H * .955, rw - .03], [t - H * .008 - .002, rw * .62], [t, 0]]; };
  const X = new Set(), poe = x => X.add(+x.toFixed(4)), nb = q ? 26 : 9; for (let i = 0; i <= nb; i++) poe(-h + o.L * i / nb); for (const x of q ? [.015, .04, .08, .14, .24, .36] : [.05, .2]) { poe(h - x); poe(-h + x * .7); }
  for (const x of [o.xA, o.xB, o.xC, o.xD, ...o.gx, ...(o.cacamba || [])]) poe(x); for (const c of [o.xf, o.xt]) { for (let i = 0, n = q ? 10 : 4; i <= n; i++) poe(c + Ra * Math.cos(i / n * Math.PI)); poe(c + Ra + .004); poe(c - Ra - .004); }
  const E = [...X].sort((a, b) => b - a), G0 = E.map(x => sec(x).map(([y, z]) => [x, y, z])), G1 = G0.map((s, i) => { const a = arco(E[i]); return s.map((p, k) => k < 4 ? [p[0], Math.max(p[1], a + k * .003), p[2]] : p); }), K = G0[0].length;
  const tx = (i, k) => { const a = Math.max(0, i - 1), b = Math.min(E.length - 1, i + 1); return sub(G0[a][k], G0[b][k]); }, nor = (i, k, f) => { let v; if (o.reta || DUROS.has(k)) v = sub(G0[i][f + 1], G0[i][f]); else v = sub(G0[i][Math.min(K - 1, k + 1)], G0[i][Math.max(0, k - 1)]); if (k === K - 1) return uni([-(tx(i, k)[1]), tx(i, k)[0], 0]) || [0, 1, 0]; const n = uni(cruz(v, tx(i, k))) || [0, 0, 1]; return n[2] < -1e-3 || (Math.abs(n[2]) < 1e-3 && n[1] < 0) ? n.map(a => -a) : n; };
  const teto = o.teto || PINT, bagre = o.saiaCor || PINT, trilho = o.trilho || PINT;
  for (let i = 0; i < E.length - 1; i++) { const x = (E[i] + E[i + 1]) / 2, vf = x < o.xA && x > o.xB, vt = x < o.xC && x > o.xD, cab = x < o.xB && x > o.xC, gl = x < o.gx[0] && x > o.gx[1], cac = o.cacamba && x < o.cacamba[0] && x > o.cacamba[1];
    for (let k = 0; k < K - 1; k++) { const mat = k === 0 ? bagre : k < 4 ? (o.lado && o.lado(x, k)) || PINT : k === 4 ? (gl && o.friso) || PINT : k === 5 ? (gl ? VID : (vt || cab) && o.colC ? o.colC : PINT) : cac ? PLAST : k === 6 ? (vf || cab || vt ? trilho : PINT) : vf || vt && !o.tampa ? VID : cab ? teto : (o.capo && x > o.xA && o.capo(x, k)) || (o.tampa && vt ? o.tampa : PINT);
      const P = [G1[i][k], G1[i + 1][k], G1[i + 1][k + 1], G1[i][k + 1]], N = o.reta ? null : [nor(i, k, k), nor(i + 1, k, k), nor(i + 1, k + 1, k), nor(i, k + 1, k)]; let Nq = N; if (!N) { Nq = uni(cruz(sub(P[2], P[0]), sub(P[3], P[1]))); if (!Nq) continue; if (Nq[2] < 0 || Math.abs(Nq[2]) < 1e-3 && Nq[1] < 0) Nq = Nq.map(v => -v); }
      m.quad(P, Nq, mat); const e = p => [p[0], p[1], -p[2]], f = n => [n[0], n[1], -n[2]]; m.quad(P.map(e), typeof Nq[0] === 'number' ? f(Nq) : Nq.map(f), mat); } }
  // frente e traseira fechadas
  for (const [i, s] of [[0, 1], [E.length - 1, -1]]) for (let k = 0; k < K - 1; k++) { const a = G1[i][k], b = G1[i][k + 1]; m.quad([a, b, [b[0], b[1], -b[2]], [a[0], a[1], -a[2]]], [s, 0, 0], k === 0 ? PLAST : PINT); }
  // assoalho escuro e forro das caixas de roda
  m.box(0, sai + .16, 0, h - .12, .15, W0 - .3, CHASSI); for (const c of [o.xf, o.xt]) for (let i = 0, n = q ? 10 : 4; i < n; i++) { const a = i / n * Math.PI, b = (i + 1) / n * Math.PI, w = larg(c) - .012, P = (t, z) => [c + Math.cos(t) * Ra, r + Math.sin(t) * Ra, z]; for (const s of [1, -1]) m.quad([P(a, w * s), P(b, w * s), P(b, (w - .32) * s), P(a, (w - .32) * s)], [-Math.cos((a + b) / 2), -Math.sin((a + b) / 2), 0], CHASSI); }
  for (const c of [o.xf, o.xt]) for (const s of [1, -1]) roda(m, c, s * (larg(c) - .125), r, .23, o.roda[0], o.roda[1], q, o.roda[2]);
  // adesivo que acompanha a lataria: x0..x1 e altura em pontos da seção (v)
  const pt = (x, v) => { const s = sec(x), k = Math.min(K - 2, v | 0), t = v - k, a = arco(x), y0 = Math.max(s[k][0], k < 4 ? a : 0), y1 = Math.max(s[k + 1][0], k < 3 ? a : 0); return [x, mix(y0, y1, t), mix(s[k][1], s[k + 1][1], t)]; };
  const cola = (x0, x1, v0, v1, mat, dx = 0, off = .007) => { const n = q ? Math.max(1, Math.ceil(Math.abs(x1 - x0) / .09)) : 1, vs = [v0]; for (let v = Math.floor(v0) + 1; v < v1; v++) vs.push(v); vs.push(v1); for (let i = 0; i < n; i++) for (let j = 0; j < vs.length - 1; j++) { const X = (t, v) => pt(mix(x0, x1, t) + dx * (v - v0) / (v1 - v0), v), P = [X(i / n, vs[j]), X((i + 1) / n, vs[j]), X((i + 1) / n, vs[j + 1]), X(i / n, vs[j + 1])]; let N = uni(cruz(sub(P[2], P[0]), sub(P[3], P[1]))); if (!N) continue; if (N[2] < 0 || Math.abs(N[2]) < .02 && N[1] < 0) N = N.map(v => -v); const Q = P.map(p => p.map((c, k) => c + N[k] * off)); m.quad(Q, N, mat); m.quad(Q.map(p => [p[0], p[1], -p[2]]), [N[0], N[1], -N[2]], mat); } };
  if (q) { for (const x of o.portas) cola(x + .006, x - .006, 1, 5, ['#08090a', 0, .9, 0, 0], o.portaDx || 0, .004); for (const x of o.colB || []) cola(x + .035, x - .035, 5, 6, PRETO, 0, .005); for (const x of o.macas || []) cola(x + .09, x - .09, 3.35, 3.5, o.macaCor || PINT, 0, .014); m.box(-h - .012, o.yPlaca || .52, 0, .008, .065, .2, PLACA); }
  const mx = o.gx[0] - .12, my = Ss(mx) + .1; m.par(mx, my, larg(mx) + .07, .06, .055, .085, o.retro || PINT, .03); m.par(mx - .062, my, larg(mx) + .07, .002, .04, .07, VID);
  const cola0 = cola, colaF = (x0, x1, v0, v1, mat, dx, off) => { if (q && mat[3] > 1) cola0(x0 + .01, x1 - .07, Math.max(0, v0 - .16), Math.min(4, v1 + .06), PRETO, dx, .004); cola0(x0, x1, v0, v1, mat, dx, off); }, cx = { h, cola: colaF, larg, Ss, Tt, q, f: z => h + .006 }; o.extra(m, cx);
  return m.geo({ leve: 1, nome: o.nome, cores: o.cores, yf: Ss(h) - .02, yt: Ss(-h) - .06, zl: larg(h) * .8 });
}
// peças comuns
const faixaFrente = (m, c, y, e, z, mat = FAR) => m.box(c.h, y, 0, .012, e, z, mat), faixaTras = (m, c, y, e, z, mat = LAN) => m.box(-c.h, y, 0, .014, e, z, mat);
function asa(m, x, y, w, c, mat, pe, alt) { m.box(x, y, 0, c, .014, w, mat); m.par(x, y - .02, w, c * 1.25, .085, .01, mat); m.par(x + .02, y - alt / 2, pe, .035, alt / 2, .012, PRETO, .03); }
// número de corrida em sete segmentos, na porta
function numero(m, x, y, z, a, d) { const S = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' }; for (const s of [1, -1]) String(d).split('').forEach((n, i, L) => { const u = x + (i - (L.length - 1) / 2) * a * 1.5 * s, H = a, w = a * .5, e = a * .13, B = { a: [0, H, w, e], g: [0, 0, w, e], d: [0, -H, w, e], f: [-w, H / 2, e, H / 2], b: [w, H / 2, e, H / 2], e: [-w, -H / 2, e, H / 2], c: [w, -H / 2, e, H / 2] }; for (const k of S[n]) { const [dx, dy, hx, hy] = B[k]; m.box(u + dx * s, y + dy, s * z, hx, hy, .004, PRETO); } }); }

const CARROS = {
  // sedã elétrico: frente lisa sem grade, teto de vidro, barra de luz atrás
  eletrico: { nome: 'sedã elétrico', L: 4.5, w: .93, r: .345, xf: 1.42, xt: -1.4, T: [[2.25, .6], [2.05, .74], [1.6, .87], [1.08, .97], [.15, 1.385], [-.35, 1.43], [-.95, 1.35], [-1.75, 1.06], [-2.12, 1.0], [-2.25, .93]], S: [[2.25, .55], [2.0, .68], [1.4, .8], [.3, .87], [-1.3, .94], [-2.25, .89]],
    xA: 1.08, xB: .12, xC: -.75, xD: -1.78, gx: [.78, -1.5], teto: VID, trilho: PRETO, friso: PRETO, portas: [.72, -.28, -1.08], colB: [-.27], macas: [-.1, -.98], macaCor: PRETO, roda: ['aero', 5], cores: ['#eef0f2', '#b01822', '#1d3f8f', '#2b2e33', '#8f959c'],
    extra(m, c) { c.cola(2.22, 1.72, 3.55, 4, FAR, -.05); faixaFrente(m, c, .57, .012, .5); m.box(c.h - .01, .3, 0, .02, .05, .52, PLAST); faixaTras(m, c, .82, .022, .74); c.cola(-2.24, -1.95, 3.45, 3.8, LAN); m.box(-c.h + .02, .36, 0, .03, .08, .6, PLAST); m.box(-c.h + .1, .985, 0, .07, .012, .66, PRETO, .02); } },
  // hatch elétrico urbano: alto, curto, teto de outra cor
  hatch: { nome: 'hatch elétrico', L: 4.2, w: .9, r: .335, xf: 1.36, xt: -1.36, nariz: .42, qf: .8, T: [[2.1, .72], [1.95, .86], [1.6, .96], [1.22, 1.04], [.35, 1.5], [-.3, 1.56], [-1.35, 1.5], [-1.88, 1.12], [-2.1, 1.0]], S: [[2.1, .66], [1.9, .78], [1.3, .88], [0, .94], [-1.4, 1.02], [-2.1, .96]],
    xA: 1.22, xB: .32, xC: -1.42, xD: -1.9, gx: [.92, -1.42], teto: PRETO, trilho: PRETO, friso: PRETO, colC: PRETO, saiaCor: PLAST, portas: [.86, -.18, -.98], colB: [-.17], macas: [0, -.86], roda: ['aero', 6], cores: ['#7fd1c8', '#f2f2ee', '#f0b8c4', '#3f7fd0', '#d8e04a'],
    extra(m, c) { c.cola(2.06, 1.68, 3.3, 3.95, FAR, -.04); faixaFrente(m, c, .7, .014, .56); m.box(c.h, .38, 0, .014, .07, .45, PLAST); faixaTras(m, c, .92, .03, .72); c.cola(-2.09, -1.82, 3.3, 3.85, LAN); m.box(-c.h - .005, .4, 0, .02, .1, .62, PLAST); m.box(-1.47, 1.465, 0, .16, .014, .5, PRETO, .02); } },
  // sedã importado: capô longo, grade cromada dupla, friso cromado nos vidros
  importado: { nome: 'sedã importado', L: 4.6, w: .94, r: .35, xf: 1.5, xt: -1.36, qf: .82, nariz: .4, T: [[2.3, .72], [2.18, .82], [1.7, .93], [.85, 1.02], [0, 1.4], [-.45, 1.45], [-1.0, 1.38], [-1.62, 1.09], [-2.15, 1.05], [-2.3, .98]], S: [[2.3, .66], [2.1, .76], [1.4, .86], [.2, .9], [-1.3, .96], [-2.3, .93]],
    xA: .85, xB: -.04, xC: -1.0, xD: -1.64, gx: [.56, -1.42], friso: CROMO, portas: [.5, -.42, -1.16], colB: [-.41], macas: [-.26, -1.1], macaCor: CROMO, roda: ['raio', 10], cores: ['#15171b', '#5a626c', '#e9eaec', '#12315f', '#4a1620'],
    extra(m, c) { m.par(c.h, .58, .17, .016, .15, .145, CROMO); m.par(c.h + .004, .58, .17, .016, .125, .12, PRETO); for (const k of [-.07, 0, .07]) m.par(c.h + .012, .58, .17 + k, .012, .12, .006, CROMO); m.par(c.h, .68, .56, .014, .045, .17, FAR); c.cola(2.28, 1.9, 3.1, 3.8, FAR, -.06); m.par(c.h, .34, .5, .014, .06, .18, PRETO); m.par(-c.h, .84, .58, .014, .05, .2, LAN); c.cola(-2.29, -1.95, 3.2, 3.75, LAN); m.box(-c.h, .32, 0, .016, .08, .7, PRETO); m.par(-c.h - .01, .3, .52, .02, .035, .1, CROMO); } },
  // esportivo de motor traseiro: para-lamas altos, faróis redondos, traseira caída
  esportivo: { nome: 'esportivo de motor traseiro', L: 4.45, w: .94, r: .35, xf: 1.38, xt: -1.24, alarg: .05, nariz: .62, qf: .7, rabo: .6, qt: .72, T: [[2.22, .56], [2.05, .68], [1.6, .79], [.95, .9], [.1, 1.25], [-.3, 1.3], [-.8, 1.23], [-1.5, 1.0], [-2.0, .83], [-2.22, .72]], S: [[2.22, .52], [2.0, .65], [1.4, .79], [.5, .8], [-.5, .84], [-1.25, .89], [-2.0, .78], [-2.22, .66]],
    xA: .95, xB: .08, xC: -.62, xD: -1.48, gx: [.68, -1.12], incl: .5, friso: PRETO, portas: [.62, -.5], macas: [-.34], roda: ['raio', 5, GRAF], cores: ['#f2c21a', '#d9dde0', '#c4141c', '#2f8f5b', '#e86a17'],
    extra(m, c) { for (const s of [1, -1]) disco(m, 2.03, .69, s * .62, .115, FAR, [.82, .5, s * .28]); m.box(c.h - .005, .32, 0, .02, .05, .4, PRETO); m.par(c.h - .1, .36, .56, .06, .06, .12, PRETO); faixaTras(m, c, .68, .02, .62); c.cola(-2.2, -1.86, 3.5, 3.85, LAN); m.box(-1.95, .885, 0, .17, .012, .62, PRETO, .02); m.par(-1.95, .85, .5, .1, .04, .01, PRETO); m.par(-c.h - .02, .36, .22, .04, .045, .06, CROMO); m.box(-c.h, .36, 0, .012, .08, .6, PLAST); for (let i = 0; i < 5; i++) m.box(-1.56 - i * .06, .985 - i * .027, 0, .012, .012, .3, PRETO); } },
  // supercarro em cunha: baixíssimo, tomadas de ar atrás das portas
  super: { nome: 'supercarro', L: 4.5, w: .99, r: .355, xf: 1.4, xt: -1.32, reta: 1, saia: .13, nariz: .7, qf: .72, qt: .9, incl: .62, T: [[2.25, .42], [1.95, .56], [1.2, .78], [.2, 1.1], [-.25, 1.14], [-.7, 1.1], [-1.7, .92], [-2.25, .86]], S: [[2.25, .38], [1.9, .52], [1.4, .76], [.3, .72], [-.7, .8], [-1.3, .86], [-2.25, .8]],
    xA: 1.16, xB: .18, xC: -.62, xD: -1.62, gx: [.72, -.62], tampa: PRETO, teto: PINT, trilho: PRETO, portas: [.62, -.42], saiaCor: PRETO, lado: (x, k) => x < -.5 && x > -.86 && k > 1 ? PRETO : null, roda: ['raio', 5, PRETO], cores: ['#8ed11f', '#f28a12', '#f5d400', '#d81f2a', '#6a2fb5', '#eceff1'],
    extra(m, c) { c.cola(2.1, 1.62, 3.5, 4.0, FAR, -.12); m.par(c.h, .3, .46, .02, .07, .2, PRETO); m.box(c.h - .1, .14, 0, .13, .012, .72, PRETO); m.par(-c.h, .72, .58, .016, .018, .24, LAN); for (const k of [-.05, .05]) m.par(-c.h, .72 + k, .72, .016, .01, .1, LAN); m.box(-c.h, .5, 0, .012, .14, .74, PRETO); m.box(-c.h - .015, .44, 0, .03, .05, .16, CROMO); for (const z of [-.5, -.25, 0, .25, .5]) m.box(-c.h - .02, .24, z, .08, .08, .008, PRETO); asa(m, -2.06, 1.08, .86, .13, PRETO, .5, .22); for (let i = 0; i < 4; i++) m.box(-.95 - i * .2, 1.075 - i * .036, 0, .06, .014, .36, PINT, .02); } },
  // carro de corrida GT: pintura de competição, número, asa enorme
  corrida: { nome: 'carro de corrida GT', L: 4.5, w: .99, r: .35, xf: 1.42, xt: -1.32, alarg: .06, saia: .11, nariz: .55, qf: .8, qt: .9, T: [[2.25, .52], [2.05, .66], [1.6, .8], [.9, .91], [.05, 1.21], [-.35, 1.25], [-.9, 1.17], [-1.7, .97], [-2.25, .88]], S: [[2.25, .48], [2.0, .62], [1.4, .8], [.4, .8], [-.6, .84], [-1.3, .9], [-2.25, .82]],
    xA: .9, xB: .02, xC: -.7, xD: -1.6, gx: [.62, -1.12], incl: .5, friso: PRETO, saiaCor: PRETO, portas: [.56, -.52], teto: BCO, capo: (x, k) => k >= 8 ? BCO : null, lado: (x, k) => k === 1 && x < .9 ? VERM : null, roda: ['raio', 6, ['#d8a93a', .9, .3, 0, 0]], cores: ['#1f5fd0', '#e0242c', '#17a05a', '#f26a1b', '#23262c'],
    extra(m, c) { c.cola(2.12, 1.76, 3.2, 3.95, ['#ffe66a', 0, .3, 1, 0], -.05); m.box(c.h - .005, .36, 0, .02, .1, .5, PRETO); m.box(c.h - .08, .125, 0, .16, .012, .82, PRETO); m.par(2.02, .44, .86, .09, .008, .07, PRETO); m.par(-c.h, .74, .6, .014, .035, .18, LAN); m.box(-c.h, .4, 0, .014, .16, .76, PRETO); for (const z of [-.6, -.36, -.12, .12, .36, .6]) m.box(-c.h - .05, .22, z, .12, .1, .008, PRETO); asa(m, -2.12, 1.34, .93, .17, PRETO, .42, .44); m.par(0, .13, .97, .8, .012, .05, PRETO); if (c.q) { m.par(-.02, .59, .982, .27, .2, .012, BCO); numero(m, -.02, .59, .996, .1, 27); } m.box(-.3, 1.27, 0, .12, .03, .1, PRETO, .05); m.box(1.25, .885, 0, .16, .012, .26, PRETO, .02); } },
  // cupê americano: capô comprido, duas listras
  muscle: { nome: 'cupê esportivo', L: 4.6, w: .96, r: .36, xf: 1.48, xt: -1.34, alarg: .035, nariz: .35, qf: .86, qt: .9, T: [[2.3, .74], [2.18, .86], [1.7, .95], [.65, 1.03], [-.2, 1.34], [-.6, 1.37], [-1.05, 1.29], [-1.75, 1.05], [-2.15, 1.03], [-2.3, .97]], S: [[2.3, .7], [2.1, .8], [1.4, .9], [.2, .88], [-1.25, .97], [-2.3, .92]],
    xA: .65, xB: -.22, xC: -.95, xD: -1.76, gx: [.36, -1.2], friso: PRETO, portas: [.3, -.82], macas: [-.66], teto: PINT, roda: ['raio', 5, GRAF], cores: ['#c8202a', '#f0b414', '#2458b8', '#3b4046', '#e8e8e6'],
    extra(m, c) { m.box(c.h, .62, 0, .014, .095, .62, PRETO); m.par(c.h + .006, .66, .66, .014, .022, .13, FAR); c.cola(2.28, 2.0, 3.3, 3.75, FAR, -.03); m.box(c.h, .36, 0, .016, .06, .7, PRETO); for (const k of [.36, .5, .64]) m.par(-c.h, .82, k, .014, .075, .045, LAN); m.box(-c.h + .004, .82, 0, .014, .1, .74, PRETO); m.box(-c.h, .34, 0, .016, .09, .74, PRETO); m.par(-c.h - .02, .3, .5, .04, .045, .07, CROMO); m.box(-2.18, 1.07, 0, .1, .014, .8, PRETO, .03); faixas(m, c, .17, .085, PRETO, [[2.24, .68], [-.24, -.94], [-1.78, -2.24]]); } },
  // SUV elétrico
  suve: { nome: 'SUV elétrico', L: 4.6, w: .96, r: .38, xf: 1.46, xt: -1.42, nariz: .45, qf: .82, saia: .24, T: [[2.3, .78], [2.15, .92], [1.7, 1.02], [1.2, 1.1], [.3, 1.58], [-.3, 1.65], [-1.35, 1.58], [-2.05, 1.22], [-2.3, 1.08]], S: [[2.3, .72], [2.1, .84], [1.4, .95], [.2, 1.0], [-1.4, 1.08], [-2.3, 1.02]],
    xA: 1.2, xB: .28, xC: -1.4, xD: -2.06, gx: [.9, -1.62], teto: VID, trilho: PRETO, friso: PRETO, saiaCor: PLAST, portas: [.84, -.24, -1.1], colB: [-.23], macas: [-.06, -1.02], macaCor: PRETO, roda: ['aero', 5], cores: ['#f0f1f2', '#3b5a78', '#23262b', '#a9231f', '#5f7f6a'],
    extra(m, c) { faixaFrente(m, c, .74, .014, .74); c.cola(2.29, 1.86, 3.45, 3.75, FAR, -.03); m.box(c.h, .47, 0, .014, .1, .7, PRETO); m.par(c.h + .006, .6, .66, .014, .02, .1, FAR); faixaTras(m, c, .96, .028, .82); c.cola(-2.29, -1.98, 3.45, 3.85, LAN); m.box(-c.h, .42, 0, .018, .12, .74, PLAST); m.box(-1.5, 1.545, 0, .17, .014, .54, PRETO, .02); } },
  // SUV cupê importado
  suvc: { nome: 'SUV cupê importado', L: 4.65, w: .98, r: .4, xf: 1.48, xt: -1.42, alarg: .035, nariz: .38, qf: .86, saia: .24, T: [[2.32, .9], [2.2, 1.0], [1.7, 1.08], [1.02, 1.15], [.12, 1.56], [-.35, 1.61], [-1.0, 1.52], [-1.95, 1.18], [-2.32, 1.08]], S: [[2.32, .82], [2.1, .93], [1.4, 1.0], [.2, 1.02], [-1.4, 1.1], [-2.32, 1.03]],
    xA: 1.02, xB: .1, xC: -.95, xD: -1.96, gx: [.72, -1.55], friso: CROMO, saiaCor: PLAST, trilho: PRETO, portas: [.66, -.36, -1.16], colB: [-.35], macas: [-.2, -1.1], roda: ['raio', 10, GRAF], cores: ['#17191d', '#e8e9ea', '#6f1a22', '#59636d', '#2a4a86'],
    extra(m, c) { m.box(c.h, .66, 0, .016, .19, .34, CROMO); m.box(c.h + .005, .66, 0, .016, .165, .315, PRETO); for (let k = -4; k < 5; k++) m.box(c.h + .014, .66, k * .068, .012, .16, .007, CROMO); m.par(c.h, .8, .62, .014, .035, .17, FAR); c.cola(2.31, 1.96, 3.35, 3.7, FAR, -.04); m.par(c.h, .44, .62, .014, .08, .14, PRETO); faixaTras(m, c, .98, .03, .84); c.cola(-2.31, -1.96, 3.4, 3.85, LAN); m.box(-c.h, .42, 0, .018, .12, .78, PLAST); m.par(-c.h - .015, .38, .56, .03, .04, .12, CROMO); m.box(-2.22, 1.13, 0, .1, .012, .74, PRETO, .05); } },
  // jipe de luxo quadrado
  jipe: { nome: 'jipe de luxo', L: 4.45, w: .97, r: .42, xf: 1.42, xt: -1.36, nariz: .16, rabo: .12, qf: .93, qt: .95, saia: .3, incl: .16, T: [[2.22, 1.08], [2.1, 1.17], [1.1, 1.22], [.62, 1.78], [.2, 1.86], [-1.9, 1.86], [-2.16, 1.8], [-2.22, 1.25]], S: [[2.22, 1.02], [2.05, 1.1], [1, 1.13], [-2.22, 1.15]],
    xA: 1.08, xB: .6, xC: -2.0, xD: -2.21, gx: [.86, -2.0], teto: BCO, trilho: BCO, friso: PRETO, saiaCor: PLAST, portas: [.8, -.22, -1.06], colB: [-.21, -1.1], macas: [-.06, -.94], macaCor: PRETO, roda: ['raio', 6, GRAF], cores: ['#5b6b4d', '#c9b68f', '#2a2d31', '#8aa0ae', '#7c2a22'],
    extra(m, c) { m.box(c.h, .84, 0, .02, .16, .86, PRETO); for (const s of [1, -1]) disco(m, c.h + .024, .86, s * .64, .125, FAR, [1, 0, 0]); m.box(c.h + .06, .5, 0, .09, .11, .92, PLAST); for (let k = -4; k < 5; k++) m.box(c.h + .024, .86, k * .1, .008, .11, .022, CINZA); m.par(-c.h, .98, .8, .016, .13, .055, LAN); m.box(-c.h - .05, .5, 0, .07, .11, .92, PLAST); estepe(m, -c.h - .13, 1.06, .38); m.par(-.65, 1.9, .66, 1.1, .015, .02, PRETO); m.box(.3, 1.9, 0, .03, .03, .42, FAR); m.par(0, .36, .95, .7, .025, .07, PLAST); } },
  // picape média atual
  picape: { nome: 'picape', L: 5.2, w: .98, r: .41, xf: 1.68, xt: -1.6, nariz: .26, rabo: .1, qf: .9, qt: .95, saia: .34, incl: .3, T: [[2.6, 1.02], [2.45, 1.13], [1.9, 1.2], [1.35, 1.24], [.62, 1.76], [.2, 1.83], [-.62, 1.8], [-.88, 1.7], [-.98, 1.2], [-2.6, 1.2]], S: [[2.6, .95], [2.4, 1.05], [1.5, 1.13], [-.9, 1.16], [-2.6, 1.18]],
    xA: 1.35, xB: .6, xC: -.8, xD: -.97, gx: [1.08, -.76], cacamba: [-1.02, -2.52], friso: PRETO, saiaCor: PLAST, portas: [1.02, .14, -.72, -1.0], colB: [.15], macas: [.3, -.56], roda: ['raio', 6, GRAF], yPlaca: .56, cores: ['#e9eaec', '#8b1d1f', '#2d3136', '#c56a1e', '#3c5f86'],
    extra(m, c) { m.box(c.h, .82, 0, .02, .17, .62, PRETO); m.box(c.h + .012, .84, 0, .016, .03, .62, CROMO); m.par(c.h, .9, .74, .02, .075, .12, FAR); c.cola(2.59, 2.3, 3.3, 3.8, FAR); m.par(c.h + .006, .8, .7, .016, .13, .014, FAR); m.box(c.h + .04, .48, 0, .07, .1, .88, PLAST); m.par(-c.h, .98, .84, .016, .17, .075, LAN); m.box(-c.h - .05, .52, 0, .07, .07, .9, CROMO); m.par(-1.16, 1.4, .8, .035, .22, .03, PRETO, -.12); m.box(-1.06, 1.62, 0, .035, .03, .83, PRETO); m.par(.05, .4, .97, .8, .025, .07, PLAST); } },
  // picape elétrica angular, em aço
  picapee: { nome: 'picape elétrica angular', L: 5.2, w: 1.0, r: .42, xf: 1.66, xt: -1.62, reta: 1, nariz: .12, rabo: .08, qf: .95, qt: .96, saia: .34, incl: .42, vinco: .03, T: [[2.6, .96], [2.5, 1.0], [.2, 1.82], [-2.6, 1.24]], S: [[2.6, .9], [2.5, .95], [-2.6, 1.17]],
    xA: 1.9, xB: .22, xC: -.95, xD: -.96, gx: [1.35, -.98], teto: VID, trilho: PINT, cacamba: [-1.0, -2.54], friso: PRETO, saiaCor: PLAST, portas: [1.0, .02, -.98], colB: [.03], roda: ['aero', 7], retro: PRETO, lado: (x, k) => k === 1 && (Math.abs(x - 1.66) < .56 || Math.abs(x + 1.62) < .56) ? PLAST : null, cores: ['#c9cdd2', '#b9bec4', '#d6d9dc', '#3a3d42'],
    extra(m, c) { faixaFrente(m, c, .92, .016, .93); m.box(c.h - .004, .68, 0, .014, .1, .9, PRETO); m.box(c.h + .02, .46, 0, .05, .1, .92, PLAST); faixaTras(m, c, 1.12, .016, .93); m.box(-c.h - .02, .5, 0, .05, .1, .92, PLAST); } },
};
function disco(m, x, y, z, r, mat, n) { const N = uni(n), u = uni(cruz([0, 1, 0], N)), v = cruz(N, u), P = (a, k) => [0, 1, 2].map(i => [x, y, z][i] + (u[i] * Math.cos(a) + v[i] * Math.sin(a)) * r * k + N[i] * .01); for (let i = 0; i < 12; i++) { const a = i * .5236, b = a + .5236; m.quad([P(a, 0), P(a, .78), P(b, .78), P(b, 0)], N, mat); m.quad([P(a, .78), P(a, 1.08), P(b, 1.08), P(b, .78)], N, PRETO); } }
function estepe(m, x, y, r) { for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832, b = (i + 1) / 16 * 6.2832, P = (t, k, dx) => [x + dx, y + Math.sin(t) * r * k, Math.cos(t) * r * k]; m.quad([P(a, 1, .1), P(b, 1, .1), P(b, 1, -.08), P(a, 1, -.08)], [0, Math.sin(a), Math.cos(a)], PNEU); m.quad([P(a, 1, -.08), P(b, 1, -.08), P(b, 0, -.1), P(a, 0, -.1)], [-1, 0, 0], PINT); } }
function faixas(m, c, z, l, mat, T) { for (const [a, b] of T) { const n = c.q ? 12 : 3; for (let i = 0; i < n; i++) { const x0 = mix(a, b, i / n), x1 = mix(a, b, (i + 1) / n), y0 = c.Tt(x0) + .01, y1 = c.Tt(x1) + .01, N = uni([y1 - y0, x0 - x1, 0]); for (const s of [1, -1]) m.quad([[x0, y0, s * (z - l)], [x1, y1, s * (z - l)], [x1, y1, s * (z + l)], [x0, y0, s * (z + l)]], N, mat); } } }

// ---------- caminhões e ônibus ----------
// torre: fatias de baixo para cima [y, frente, meia largura, raio do canto, abaulado]; cor(fatia, trecho, x) escolhe o material
function torre(m, F, xb, cortes, cor, q) {
  const nc = q ? 5 : 2, L = F.map(([y, xf, w, r, ab]) => { const P = [[xf, y, 0], [xf - ab * .35, y, (w - r) * .6], [xf - ab, y, w - r]]; for (let i = 1; i <= nc; i++) { const a = i / nc * Math.PI / 2; P.push([xf - ab - r + Math.cos(a) * r, y, w - r + Math.sin(a) * r]); } for (const x of cortes) P.push([Math.min(x, xf - ab - r - .005), y, w]); P.push([xb, y, w]); return P; }), M = L[0].length;
  const nor = (j, i) => { const u = sub(L[j][Math.min(M - 1, i + 1)], L[j][Math.max(0, i - 1)]), v = sub(L[Math.min(L.length - 1, j + 1)][i], L[Math.max(0, j - 1)][i]); if (i > nc + 2) return [0, 0, 1]; let n = uni(cruz(v, u)) || [1, 0, 0]; if (n[0] * 1 + n[2] < 0) n = n.map(a => -a); return i === 0 ? uni([n[0], n[1], 0]) : n; };
  for (let j = 0; j < F.length - 1; j++) for (let i = 0; i < M - 1; i++) { const P = [L[j][i], L[j][i + 1], L[j + 1][i + 1], L[j + 1][i]], N = [nor(j, i), nor(j, i + 1), nor(j + 1, i + 1), nor(j + 1, i)], c = cor(j, i < 2 ? 'frente' : i < 2 + nc ? 'canto' : 'lado', i - 2 - nc); m.quad(P, N, c); m.quad(P.map(p => [p[0], p[1], -p[2]]), N.map(n => [n[0], n[1], -n[2]]), c); }
  for (const [j, s] of [[0, -1], [F.length - 1, 1]]) for (let i = 0; i < M - 1; i++) m.quad([L[j][i], L[j][i + 1], [L[j][i + 1][0], L[j][i + 1][1], -L[j][i + 1][2]], [L[j][i][0], L[j][i][1], -L[j][i][2]]], [0, s, 0], s > 0 ? PINT : CHASSI);
  for (let j = 0; j < F.length - 1; j++) { const a = L[j][M - 1], b = L[j + 1][M - 1]; m.quad([a, b, [b[0], b[1], -b[2]], [a[0], a[1], -a[2]]], [-1, 0, 0], PINT); }
}
// cabine alta de cavalo mecânico atual: para-brisa grande e inclinado, defletor no teto, faróis de LED, câmeras no lugar dos espelhos
function cabine(m, h, q, est) {
  const el = est === 'eletrico', W = 1.25, xb = h - 2.3;
  if (el) { torre(m, [[.38, h - .1, 1.12, .5, .12], [.62, h, 1.2, .55, .16], [1.15, h - .04, 1.24, .6, .2], [1.62, h - .22, 1.24, .62, .22], [2.72, h - 1.0, 1.16, .6, .2], [3.3, h - 1.55, 1.08, .55, .16], [3.72, h - 2.0, .98, .25, .06]], xb, [h - 1.35], (j, t, i) => j === 0 ? PLAST : j === 3 ? (t !== 'lado' || i === 0 ? VID : PINT) : j === 1 && t === 'frente' ? PRETO : PINT, q); m.box(h - .165, 1.13, 0, .03, .022, .62, FAR); m.par(h - .5, 1.12, 1.13, .16, .03, .045, FAR); }
  else {
    const g = est === 'grade2'; torre(m, [[.34, h - .06, 1.16, .22, .05], [.62, h, 1.22, .26, .08], [1.5, h - .01, W, .28, .1], [1.62, h - .03, W, .28, .1], [2.62, h - .3, W, .28, .1], [2.78, h - .34, W, .28, .1], [3.3, h - .72, 1.2, .3, .08], [3.78, h - 1.5, 1.12, .25, .04]], xb, [h - .62, h - 1.5], (j, t, i) => j === 0 ? PLAST : j === 3 ? (t !== 'lado' || i === 0 || i === 1 ? VID : PINT) : j === 4 && t !== 'lado' ? PRETO : PINT, q);
    m.box(h - .02, 1.02, 0, .035, .36, g ? .86 : .66, PRETO); for (const y of g ? [.8, .94, 1.08, 1.22] : [.78, .98, 1.18]) m.box(h + .012, y, 0, .02, g ? .014 : .03, g ? .84 : .6, g ? CROMO : GRAF); m.par(h - .1, .72, .86, .07, .085, .13, FAR); m.par(h - .085, .86, .84, .06, .016, .18, FAR); m.par(h - .1, .5, .8, .06, .045, .12, FAR);
    m.box(h - .24, 2.72, 0, .1, .025, 1.08, PRETO, .02); if (q) { for (const z of [-.8, -.4, 0, .4, .8]) m.box(h - .56, 3.1, z, .03, .025, .07, FAR); m.par(h - .62, 1.1, W + .004, .006, .55, .006, PRETO); m.par(h - 1.5, 1.5, W + .004, .006, 1.0, .006, PRETO); m.par(h - 1.36, 1.38, W + .012, .1, .02, .012, PRETO); for (const y of [.5, .74]) m.par(h - 1.0, y, W, .28, .03, .02, PLAST); }
  }
  if (el) m.par(h - 1.15, 2.3, W + .06, .14, .05, .13, PRETO); else m.par(h - .5, 2.5, W + .1, .14, .05, .13, PRETO); m.par(xb - .28, 2.1, W - .03, .32, 1.35, .025, PINT); // abas laterais que fecham o vão até a carreta
}
function pesado(tipo, L, H, est, meta, q) {
  const m = new Pele(), h = L / 2, W = 1.28, toco = tipo === 'toco', aro = est === 'eletrico' ? ['aco', 0, GRAF] : ['aco', 0, LIGA], rod = (x, z = 1.1) => { for (const s of [1, -1]) roda(m, x, s * z, .5, .34, aro[0], 0, q, aro[2]); };
  if (tipo === 'onibus') {
    const v = [h - .5]; for (let i = 1; i < 6; i++) v.push(h - .5 - i * 1.85); torre(m, [[.34, h - .1, 1.2, .3, .08], [.6, h - .02, 1.26, .32, .12], [1.32, h, W, .34, .14], [1.42, h - .01, W, .34, .14], [2.9, h - .34, W, .34, .14], [3.2, h - .5, 1.26, .34, .12], [3.62, h - .85, 1.16, .3, .06]], -h + .02, v, (j, t) => j === 0 ? PLAST : j === 3 ? VID : j === 4 && t !== 'lado' ? PRETO : j === 1 && t === 'lado' ? GRAF : PINT, q);
    m.par(h - .2, .86, .88, .08, .05, .17, FAR); m.par(h - .18, .98, .88, .08, .014, .2, FAR); m.par(h - .42, 2.0, 1.32, .05, .26, .07, PRETO); m.box(h - .27, 2.98, 0, .04, .1, .6, ['#ffb020', 0, .4, 1, 0]); m.box(-1.2, 3.68, 0, 1.7, .13, .9, BCO, .1); for (let i = 0; i < 6; i++) m.par(h - 1.4 - i * 1.85, 2.17, W + .004, .025, .74, .005, PRETO); m.par(0, 1.18, W + .004, h - 1.2, .05, .005, CROMO);
    m.par(-h, 1.5, 1.08, .03, .42, .07, LAN); m.box(-h, 2.3, 0, .02, .5, .95, VID); m.box(-h, .95, 0, .02, .22, .8, PLAST); m.box(-h - .02, .5, 0, .05, .1, 1.2, PRETO); m.box(-h, 3.2, 0, .02, .03, .4, LAN); if (q) for (const x of [-1, -3]) m.par(x, .75, W + .003, .9, .2, .004, CINZA);
    for (const x of [h - 2.5, -h + 3.3]) { m.par(x, .62, W - .02, .62, .52, .035, CHASSI); } rod(h - 2.5, 1.16); rod(-h + 3.3, 1.16); return m.geo(meta);
  }
  if (toco) { // caminhão leve de entrega
    torre(m, [[.34, h - .06, 1.0, .2, .05], [.6, h, 1.06, .24, .08], [1.28, h - .03, 1.1, .26, .1], [1.38, h - .06, 1.1, .26, .1], [2.2, h - .42, 1.06, .26, .1], [2.42, h - .62, .98, .22, .06]], h - 1.95, [h - .55, h - 1.45], (j, t, i) => j === 0 ? PLAST : j === 3 ? (t !== 'lado' || i < 2 ? VID : PINT) : PINT, q); m.box(h - .02, .9, 0, .03, .15, .62, PRETO); m.par(h - .1, .92, .76, .07, .06, .13, FAR); if (est === 'eletrico') m.box(h + .01, 1.06, 0, .02, .014, .7, ['#58f0c0', 0, .4, 1, 0]); else m.box(h + .01, .9, 0, .02, .02, .58, CROMO); m.par(h - .5, 1.75, 1.15, .05, .2, .07, PRETO);
    m.box(h - 1.2, 2.72, 0, .6, .28, .95, PINT, .45);
  } else cabine(m, h, q, est);
  const xc = toco ? h - 2.15 : h - 2.85, x0 = -h, mx = (xc + x0) / 2, hx = (xc - x0) / 2, y0 = toco ? .95 : 1.12; m.box(-.05, .82, 0, h - .5, .13, .48, CHASSI);
  if (tipo === 'tanque') { // tanque de inox polido
    const n = q ? 28 : 12, ry = 1.02, rz = 1.2, cy = 2.2, P = (x, a, k = 1) => [x, cy + Math.sin(a) * ry * k, Math.cos(a) * rz * k], N = a => uni([0, Math.sin(a) / ry, Math.cos(a) / rz]), S = [[xc, .55], [xc - .1, .85], [xc - .3, 1], [x0 + .3, 1], [x0 + .1, .85], [x0, .55]];
    for (let i = 0; i < n; i++) { const a = i / n * 6.28319, b = (i + 1) / n * 6.28319; S.slice(0, -1).forEach(([x, k], j) => { const [u, l] = S[j + 1], g = (l - k) * 1.2, f = t => uni([k < l ? .8 : k > l ? -.8 : 0, ...N(t).slice(1)]); m.quad([P(x, a, k), P(x, b, k), P(u, b, l), P(u, a, l)], [f(a), f(b), f(b), f(a)], ACO); }); for (const [x, s] of [[xc, 1], [x0, -1]]) m.quad([[x, cy, 0], P(x, a, .55), P(x, b, .55), [x, cy, 0]], [s, 0, 0], ACO); if (q) for (let k = 1; k < 6; k++) { const x = mix(x0, xc, k / 6); m.quad([P(x + .04, a, 1.012), P(x + .04, b, 1.012), P(x - .04, b, 1.012), P(x - .04, a, 1.012)], [N(a), N(b), N(b), N(a)], CINZA); } }
    m.box(mx, 3.27, 0, hx * .8, .025, .3, CINZA); for (const k of [-.55, 0, .55]) m.box(mx + hx * k, 3.32, 0, .24, .08, .24, GRAF); m.par(mx, cy, rz + .012, hx * .82, .1, .008, PINT); m.par(x0 + .25, 2.2, .3, .02, 1.0, .02, CINZA); if (q) for (let k = 0; k < 6; k++) m.box(x0 + .2, 1.35 + k * .32, 0, .02, .015, .3, CINZA); m.box(mx, 1.12, 0, hx * .9, .1, .5, CHASSI);
  } else {
    const lona = tipo === 'lona', cx = lona ? ['#ffffff', 0, .7, 0, 1] : BCO; m.box(mx, (H + y0) / 2, 0, hx, (H - y0) / 2, W, cx); m.par(mx, y0 + .02, W, hx, .06, .012, CINZA); m.par(mx, H - .03, W, hx, .05, .012, CINZA); for (const x of [x0, xc]) m.par(x + (x === x0 ? .05 : -.05), (H + y0) / 2, W, .05, (H - y0) / 2, .012, CINZA);
    if (lona) { const n = q ? 20 : 6; for (let i = 1; i < n; i++) { const x = mix(x0, xc, i / n); m.par(x, (H + y0) / 2, W + .008, .012, (H - y0) / 2 - .1, .008, PRETO); if (q) m.par(x, y0 + .12, W + .018, .03, .07, .01, CROMO); } m.par(mx, H * .62, W + .006, hx * .42, .34, .006, BCO); m.par(mx, H * .62, W + .012, hx * .38, .09, .006, PRETO); }
    else { if (q && !toco) for (let i = 1; i < 14; i++) m.par(mix(x0, xc, i / 14), (H + y0) / 2, W + .003, .008, (H - y0) / 2 - .1, .003, ['#c9ccd0', .1, .6, 0, 0]);
      // faixa diagonal na cor da cabine
      const d = hx * .2; for (const s of [1, -1]) for (const [k, l] of [[.55, .3], [.1, .1]]) { const a = mx + hx * k, z = s * (W + .008), b = y0 + .1, t = H - .12; m.quad([[a, b, z], [a - hx * l, b, z], [a - hx * l - d, t, z], [a - d, t, z]], [0, 0, s], PINT); }
      if (!toco) { m.box(xc + .22, H - .75, 0, .2, .52, .8, BCO); m.box(xc + .425, H - .75, 0, .01, .36, .62, PRETO); } }
    m.box(x0 - .008, H - .42, 0, .008, .2, W - .1, lona ? PRETO : PINT); m.box(x0 - .008, y0 + .3, 0, .008, .1, W - .1, lona ? PRETO : PINT); // faixas da empresa nas portas de trás
    if (q) { m.box(x0 - .012, (H + y0) / 2, 0, .008, (H - y0) / 2 - .06, .012, PRETO); for (const z of [.28, .85]) m.par(x0 - .02, (H + y0) / 2, z, .012, (H - y0) / 2 - .06, .014, CROMO); }
  }
  // saia aerodinâmica, faixas refletivas, lanternas de LED e para-choque
  const ta = toco ? -h + 2.5 : -h + 4.75, tb = toco ? h - 2.0 : h - 5.6; m.par((ta + tb) / 2, .74, W - .03, (tb - ta) / 2, .36, .025, est === 'eletrico' ? PRETO : BCO); if (q) { for (let x = ta + .3; x < tb; x += .9) m.par(x, .46, W, .22, .03, .006, VERM); for (let x = x0 + .4; x < xc; x += 1.8) m.par(x, y0 - .06, W + .006, .05, .025, .02, AMB); }
  m.box(x0 + .05, .56, 0, .05, .08, W * .95, PRETO); m.par(x0 - .01, .86, .98, .035, .07, .24, LAN); m.box(x0 - .012, .56, 0, .012, .04, 1.1, VERM); m.par(x0 - .02, .56, .4, .012, .04, .16, BCO); if (tipo !== 'tanque') m.par(x0 - .012, H - .06, .9, .02, .025, .12, LAN); m.par(x0 + .3, .5, 1.05, .015, .32, .22, PLAST);
  if (toco) { rod(h - 1.05, .98); rod(-h + 1.75); m.par(-h + 1.75, 1.0, 1.1, .6, .03, .2, PLAST); }
  else { for (const x of [h - 1.4, h - 4.55, -h + 1.25, -h + 2.55, -h + 3.85]) { rod(x); if (x < h - 2) m.par(x, 1.04, 1.1, .56, .02, .2, PLAST); } m.par(h - 1.4, 1.03, 1.12, .6, .03, .16, PLAST); m.par(h - 2.95, .74, 1.12, .55, .27, .14, GRAF); if (tipo !== 'tanque') m.par(h - 6.6, .6, .7, .05, .5, .05, CHASSI); }
  return m.geo(meta);
}
const FROTA = ['#e4e6e8', '#b81c24', '#1c4f9c', '#f0a018', '#22262c', '#1f7a4c', '#d9dcdf'];
const PESADOS = {
  bauv: ['bau', 17.6, 4.05, 'normal', 'caminhão com baú aerodinâmico'], baue: ['bau', 17.6, 4.05, 'eletrico', 'caminhão elétrico'], tanquev: ['tanque', 18, 3.4, 'grade2', 'caminhão-tanque de inox'],
  lonav: ['lona', 18, 4.05, 'grade2', 'carreta sider'], tocov: ['toco', 9, 3.35, 'normal', 'caminhão de entrega'], tocoe: ['toco', 9, 3.35, 'eletrico', 'caminhão de entrega elétrico'], onibusv: ['onibus', 13, 3.8, 'normal', 'ônibus rodoviário'] };

// tipo do trânsito (transito.js e marcos.js) -> modelos possíveis
export const TROCA = { carro: ['eletrico', 'super', 'importado', 'corrida', 'hatch', 'esportivo', 'muscle'], suv: ['suve', 'suvc', 'jipe'], pick: ['picape', 'picapee'], bau: ['bauv', 'baue'], tanque: ['tanquev'], lona: ['lonav'], toco: ['tocov', 'tocoe'], onibus: ['onibusv'] };
export const MODELOS = [...Object.keys(CARROS), ...Object.keys(PESADOS)];
const feitos = {};
export const modelo = (k, q = 1) => feitos[k + q] = feitos[k + q] || (CARROS[k] ? carro(CARROS[k], q) : pesado(...PESADOS[k].slice(0, 4), { leve: 0, nome: PESADOS[k][4], cores: FROTA, yf: .8, yt: .86, zl: .97 }, q));

// perto mostra o modelo completo; de longe, o simples. Mesma interface do Banco de mundo.js
// a conta fica na classe: um desvio criado em cada objeto prendia a pista antiga na memória
class Par extends T.Group { get count() { return this.children[0].count + this.children[1].count; } }
export class BancoDuplo {
  constructor(Banco, k, mat, cap, alc, lim = 60) { this.geo = modelo(k, 1); this.p = new Banco(this.geo, mat, cap, alc); this.l = new Banco(modelo(k, 0), mat, cap, alc); this.it = []; this.lim = lim; const o = this.o = new Par(); o.add(this.p.o, this.l.o); o.dispose = () => { for (const b of [this.p, this.l]) { b.o.geometry.dispose(); b.o.dispose(); } }; }
  soma(x, h, y, g, s, cor, sy, incl) { this.it.push([x, h, y, g, s, cor, sy || s, incl || 0]); }
  atualiza(cx, cy, dx, dy, k) { const a = this.p.it = [], b = this.l.it = [], q = this.lim ** 2; for (const i of this.it) ((i[0] - cx) ** 2 + (i[2] - cy) ** 2 < q ? a : b).push(i); this.p.atualiza(cx, cy, dx, dy, k); this.l.atualiza(cx, cy, dx, dy, k); }
}

// material único da frota. giro = ângulo das rodas; amb = reflexo (o mesmo dos karts)
export function matModerno(amb) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, envMap: amb || null }), giro = { value: 0 }; m.giro = giro;
  m.onBeforeCompile = s => { s.uniforms.giro = giro;
    s.vertexShader = 'attribute vec3 mal;attribute float pin;attribute vec3 rod;uniform float giro;varying vec3 vMal;\n' + s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\nvColor.rgb=color.rgb*mix(vec3(1.),instanceColor.rgb,pin);\n#endif')
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nfloat gc=cos(giro/max(rod.y,.1)),gs=-sin(giro/max(rod.y,.1));if(rod.z>.5)objectNormal.xy=vec2(gc*objectNormal.x-gs*objectNormal.y,gs*objectNormal.x+gc*objectNormal.y);')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMal=mal;if(rod.z>.5){vec2 q=transformed.xy-rod.xy;transformed.xy=rod.xy+vec2(gc*q.x-gs*q.y,gs*q.x+gc*q.y);}');
    s.fragmentShader = 'varying vec3 vMal;\n' + s.fragmentShader.replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vMal.y;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vMal.x;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*vMal.z;'); };
  return m;
}
