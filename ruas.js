// Ruas fora do trajeto asfalto, calçadas, faixas, terrenos com muros e jardins, postes, fios e placas.
// Os dados vêm de horizonte/ruas.json, feito por scripts/ruas.py com o mapa aberto (créditos no README).
import * as T from './three.module.min.js';
import { dados, Malha, C, suave, sorteio } from './malha.js';
export const carregaRuas = (base, ci) => dados(base + `horizonte/ruas${ci ? ci + 1 : ''}.json`).catch(() => null);

export async function montaRuas(d, G, P, amb, vale) {
  // trabalha em fatias de poucos milissegundos, para o menu e a corrida não travarem
  let t0 = performance.now(), fatia = 9; const pausa = async () => { const a = performance.now(); if (a - t0 < fatia || window.LBK_JA) return true; await new Promise(q => setTimeout(q, 4)); t0 = performance.now(); fatia = Math.min(120, Math.max(9, (t0 - a) * .4)); amb.fat = (amb.fat || 0) + 1; return vale(); };

  const g = new T.Group(), solta = [], uso = o => (solta.push(o), o), r = sorteio(12), tx = P.tx, [ax, ay, bx, by] = P.ret, BR = C('#ffffff');
  // altura: junto da pista acompanha a rua do jogo; adiante, o relevo do mapa
  const alt = (x, y) => { const h = P.terra(x, y) + (x < ax || y < ay || x > bx || y > by ? .3 : .07), q = G.proj(x, y, -1), W = P.W(q.i, q.d), f = P.alto(q.s) > .4 ? 0 : 1 - suave(1, 20, Math.abs(q.d) - W); return Math.abs(q.d) - W > 20 ? h : h + (G.elo(x, y) - .02 - h) * f; };
  const setores = new Map(), setor = (x, y) => { const k = Math.floor((x + 2080) / 260) * 99 + Math.floor((y + 2080) / 260); let s = setores.get(k); if (!s) { setores.set(k, s = { x: (Math.floor((x + 2080) / 260) + .5) * 260 - 2080, y: (Math.floor((y + 2080) / 260) + .5) * 260 - 2080 }); for (const n of ['asf', 'par', 'cal', 'cor', 'pin', 'gra']) s[n] = new Malha(); s.f = []; } return s; };
  const passos = (q, m) => { const o = []; for (let i = 0; i + 3 < q.length; i += 2) { const a = q[i], b = q[i + 1], c = q[i + 2], e = q[i + 3], l = Math.hypot(c - a, e - b), n = Math.max(1, Math.ceil(l / m)); for (let k = 0; k < n; k++) o.push([a + (c - a) * k / n, b + (e - b) * k / n]); if (i + 5 > q.length) o.push([c, e]); } return o; };
  const lados = p => p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  const chapa = (m, a, b, c, e, h, cor, esc) => { const V = q => [q[0], alt(q[0], q[1]) + h, q[1]]; if ((b[0] - a[0]) * (e[1] - a[1]) - (b[1] - a[1]) * (e[0] - a[0]) > 0) [b, e] = [e, b]; m.quad(V(a), V(b), V(c), V(e), cor, esc && [a, b, c, e].flatMap(q => [q[0] / esc, q[1] / esc]), [0, 1, 0]); };
  const AS = ['#f2f0ec', '#ffffff', '#e8e6e2', '#f6f2ea'].map(c => C(c)), FA = C('#d9d6cb'), AM = C('#d9a92c'), MF = C('#b9b5aa');
  // asfalto e pintura
  for (let k = 0; k < d.r.length; k++) { const [w, pedra, fam, vista, q] = d.r[k]; if (!await pausa()) return null;
    const p = passos(q, vista ? 5 : 14), n = lados(p), nf = vista ? Math.ceil(w / 3) : 2, D = (i, u) => [p[i][0] + n[i][0] * u, p[i][1] + n[i][1] * u];
    for (let i = 0; i + 1 < p.length; i++) { const S = setor(...p[i]);
      for (let f = 0; f < nf; f++) { const u = -w / 2 + w * f / nf, v = u + w / nf; chapa(S[pedra ? 'par' : 'asf'], D(i, u), D(i, v), D(i + 1, v), D(i + 1, u), 0, pedra ? BR : AS[k % 4], pedra ? 5 : 8); }
      if (!vista || pedra || w < 8) continue; const T2 = (u, cor, e = .07) => chapa(S.pin, D(i, u - e), D(i, u + e), D(i + 1, u + e), D(i + 1, u - e), .03, cor); if (d.n.some(z => Math.hypot(z[0] - p[i][0], z[1] - p[i][1]) < 9.5) || d.z.some(z => Math.hypot(z[0] - p[i][0], z[1] - p[i][1]) < 5 || Math.hypot(z[0] - p[i + 1][0], z[1] - p[i + 1][1]) < 2.6)) continue;
      if (fam === 2) { if (i & 1) T2(0, FA); } else if (fam === 1) { T2(-.12, AM); if (i & 1) T2(.12, AM); } else if (i % 3) T2(0, AM); if (fam) for (const s of [-1, 1]) T2(s * (w / 2 - 2.3), FA, .05); }
  }
  for (const [x, y, a, w] of d.z) { const S = setor(x, y), c = Math.cos(a), s = Math.sin(a), O = (u, v) => [x + c * u - s * v, y + s * u + c * v]; for (let v = -w / 2 + .5; v < w / 2 - .5; v += 1) chapa(S.pin, O(-1.5, v), O(-1.5, v + .5), O(1.5, v + .5), O(1.5, v), .035, FA); }
  // meio-fio e calçada: o contorno tem a rua à esquerda
  for (const q of d.c) { if (!await pausa()) return null; const p = passos(q, 5), n = lados(p), D = (i, u) => [p[i][0] + n[i][0] * u, p[i][1] + n[i][1] * u]; const sinal = -1;
    for (let i = 0; i + 1 < p.length; i++) { const S = setor(...p[i]), a = D(i, 0), b = D(i + 1, 0), F = (u, v, m, cor, esc) => chapa(m, D(i, u * sinal), D(i, v * sinal), D(i + 1, v * sinal), D(i + 1, u * sinal), .14, cor, esc), za = alt(...a), zb = alt(...b);
      S.cor.quad([a[0], za + .14, a[1]], [b[0], zb + .14, b[1]], [b[0], zb - .9, b[1]], [a[0], za - .9, a[1]], MF, 0, [n[i][0], 0, n[i][1]]); { const e = D(i, -2.4), f = D(i + 1, -2.4), ze = alt(...e) + .14, zf = alt(...f) + .14; S.cor.quad([e[0], ze, e[1]], [f[0], zf, f[1]], [f[0], zf - .9, f[1]], [e[0], ze - .9, e[1]], MF, 0, [-n[i][0], 0, -n[i][1]]); } F(0, .16, S.cor, MF); F(.16, 2.4, S.cal, BR, 5); } }
  // terrenos: piso, mureta com jardim, grade, muro ou cerca viva até a frente do prédio
  const PISO = ['#b7b1a4', '#a9a59c', '#b58a6e', '#c0b8a6', '#9f9c96', '#b09a84'].map(c => C(c)), MURO = ['#e4dcc9', '#cdbda3', '#d9d5cc', '#c98f6b', '#b9c2c0', '#efe9dc'].map(c => C(c)), TOPO = C('#a8a297'), FER = ['#2f3338', '#4b5157', '#e6e6e2'].map(c => C(c)), VIVA = ['#4b7434', '#587f3a', '#416a30'].map(c => C(c));
  for (const [x0, y0, x1, y1, p, jeito, cor] of d.l) { if (!await pausa()) return null; const S = setor(x0, y0), l = Math.hypot(x1 - x0, y1 - y0), tx1 = (x1 - x0) / l, ty1 = (y1 - y0) / l, nx = ty1, ny = -tx1, O = (u, v) => [x0 + tx1 * u + nx * v, y0 + ty1 * u + ny * v], rot = -Math.atan2(ty1, tx1);
    const verde = jeito === 1 || jeito === 4, np = Math.max(1, Math.ceil(p / 5)); for (let a = 0; a < 3; a++) for (let b = 0; b < np; b++) { const q = [O(l * a / 3, p * b / np), O(l * (a + 1) / 3, p * b / np), O(l * (a + 1) / 3, p * (b + 1) / np), O(l * a / 3, p * (b + 1) / np)], ent = a === cor % 3; chapa(verde && !ent ? S.gra : S.cal, ...q, .11, verde && !ent ? BR : PISO[cor], 5); }
    if (!jeito) continue; const por = cor % 3; // o terço do portão fica aberto ou com portão de ferro
    for (let a = 0; a < 3; a++) { const u0 = l * a / 3, u1 = l * (a + 1) / 3, m = O((u0 + u1) / 2, .12), h = alt(...m), lg = (u1 - u0) / 2, caixa = (z0, z1, e, c, mm = S.cor) => mm.box(m[0], h + (z0 + z1) / 2, m[1], lg, (z1 - z0) / 2, e, rot, c);
      const grade = (z0, z1, c) => { for (let u = u0 + .15; u < u1; u += .42) { const a = O(u - .022, .12), b = O(u + .022, .12); S.cor.quad([a[0], h + z1, a[1]], [b[0], h + z1, b[1]], [b[0], h + z0, b[1]], [a[0], h + z0, a[1]], c, 0, [-nx, 0, -ny]); } caixa(z1 - .08, z1 - .03, .025, c); caixa(z0 + .08, z0 + .13, .025, c); };
      if (a === por) { if (jeito > 1 && jeito < 4) grade(.1, 1.75, FER[cor % 3]); for (const u of [u0, u1]) { const o = O(u, .12); S.cor.box(o[0], h + .95, o[1], .16, 1, .16, rot, MURO[cor]); } continue; }
      if (jeito === 1) { caixa(-.3, .6, .1, MURO[cor]); caixa(.6, .66, .14, TOPO); } else if (jeito === 2) { caixa(-.3, .5, .1, MURO[cor]); grade(.5, 1.75, FER[cor % 3]); } else if (jeito === 3) { caixa(-.3, 1.9, .1, MURO[cor]); caixa(1.9, 1.97, .15, TOPO); } else caixa(-.2, 1.25 + (cor & 1) * .3, .38, VIVA[cor % 3]); } }
  // postes de concreto, luminária, transformador e fios
  let ant = null, np = 0; for (const [x, y, a, sd, liga] of d.p) { const S = setor(x, y), o = S.cor, e = alt(x, y), nx = -Math.sin(a) * sd, ny = Math.cos(a) * sd, cz = C(np % 3 ? '#9d9a92' : '#8b867c');
    o.box(x, e + 4.5, y, .13, 4.8, .13, -a, cz); o.box(x, e + 8.7, y, .06, .06, 1.05, -a, C('#7a756c')); o.box(x, e + 8.1, y, .05, .05, .7, -a, C('#7a756c')); if (np % 5 === 1) o.box(x - nx * .42, e + 7.1, y - ny * .42, .28, .45, .28, -a, C('#a8aaa6'));
    for (let k = 0; k < 3; k++) o.box(x + nx * (.4 + k * .55), e + 6.5 + k * .1, y + ny * (.4 + k * .55), .04, .04, .3, -a, C('#8d9196')); o.box(x + nx * 1.95, e + 6.72, y + ny * 1.95, .14, .06, .32, -a, C('#e8e4cc')); np++;
    const ux = -Math.sin(a), uy = Math.cos(a), pts = [-.95, -.35, .35, .95].map(v => [x + ux * v, e + 8.85, y + uy * v]).concat([[x, e + 7.3, y], [x, e + 6.6, y], [x, e + 6.2, y]]);
    if (ant && liga) pts.forEach((b, k) => { const c = ant[k]; let u = c; for (let m = 1; m <= 6; m++) { const f = m / 6, v = [c[0] + (b[0] - c[0]) * f, c[1] + (b[1] - c[1]) * f - (k > 3 ? 2.2 : 1.5) * f * (1 - f), c[2] + (b[2] - c[2]) * f]; S.f.push(...u, ...v); u = v; } }); ant = pts; }
  // placas de trânsito viradas para quem vem da pista
  const disco = (m, c, R, a, cor, dz) => { const ux = -Math.sin(a), uy = Math.cos(a), fx = -Math.cos(a), fy = -Math.sin(a), V = t => [c[0] + ux * Math.cos(t) * R + fx * dz, c[1] + Math.sin(t) * R, c[2] + uy * Math.cos(t) * R + fy * dz]; for (let k = 0; k < 10; k++) m.tri([c[0] + fx * dz, c[1], c[2] + fy * dz], V(k * .6283), V((k + 1) * .6283), cor, 0, [fx, 0, fy]); };
  for (const [x, y, a, sd, t] of d.s) { const S = setor(x, y), e = alt(x, y), c = [x, e + 2.35, y]; S.cor.box(x, e + 1.3, y, .035, 1.35, .035, 0, C('#9aa0a3')); if (t) { S.cor.box(x, e + 2.4, y, .02, .3, .3, -a, C('#f0b41e')); S.cor.box(x, e + 2.4, y, .03, .16, .1, -a, C('#1d1d1d')); } else { disco(S.cor, c, .3, a, C('#c8231c'), .05); disco(S.cor, c, .22, a, C('#f4f4f1'), .07); S.cor.box(x - Math.cos(a) * .08, e + 2.35, y - Math.sin(a) * .08, .01, .13, .06, -a, C('#1d1d1d')); } }
  // malhas por setor, para desenhar só o que está na frente da câmera
  const lam = o => uso(new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true, ...o })), pol = (f) => ({ polygonOffset: true, polygonOffsetFactor: f, polygonOffsetUnits: f }), M = { asf: lam({ map: tx.asf, ...pol(-1) }), par: lam({ map: tx.par, ...pol(-1) }), cal: lam({ map: tx.cal }), gra: lam({ map: tx.gra }), cor: lam({}), pin: lam(pol(-3)) }, fio = uso(new T.LineBasicMaterial({ color: '#17181b' }));
  const detalhe = []; for (const s of setores.values()) { if (!await pausa()) return null; for (const k in M) if (s[k].k) { const o = new T.Mesh(uso(s[k].geo()), M[k]); o.receiveShadow = true; o.castShadow = k === 'cor'; if (k !== 'asf' && k !== 'par') detalhe.push([o, s]); g.add(o); } if (s.f.length) { const q = uso(new T.BufferGeometry()); q.setAttribute('position', new T.Float32BufferAttribute(s.f, 3)); const o = new T.LineSegments(q, fio); detalhe.push([o, s]); g.add(o); } }
  return { g, alt, arvores: d.a, perto(x, y, k = 1) { for (const [o, s] of detalhe) o.visible = Math.max(Math.abs(s.x - x), Math.abs(s.y - y)) < 130 + 330 * k; }, dispose() { for (const o of solta) o.dispose(); } };
}
