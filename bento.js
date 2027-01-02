// Rua Bento Rosa depois da BR-386: rua de mata nativa, com poucas construções (pedido de Jader, 30 dez 2026).
// Vale para qualquer pista que passe por ali, nos dois sentidos: tudo vem de horizonte/bento.json (scripts/mapas/bento.py), em coordenada da cidade.
// Lugar e contorno das casas são do mapa; o jeito de cada trecho foi visto por Jader na rua. São inventados: cor e janelas da maioria das casas e cada árvore.
import * as T from './three.module.min.js';
import { Malha, C, cinza, dados } from './malha.js';

const ESP = ['larga', 'redonda', 'alta', 'jeriva', 'moita', 'capim', 'flor'];
export const carregaBento = async base => { try { return await dados(base + 'horizonte/bento.json'); } catch (e) { return null; } };
export function pertoDaBento(d, G, r = 260) { const { TX, TY, N } = G; for (let i = 0; i < N; i += 12) for (const [x, y] of d.eixo) if (Math.abs(TX[i] - x) < r && Math.abs(TY[i] - y) < r) return true; return false; }

export function montaBento(d, G, P) {
  const { TX, TY, N, onTrack } = G, g = new T.Group(), lixo = [], uso = o => { lixo.push(o); return o; }, cel = new Map();
  // só o que fica a menos de 330 m da pista
  const marca = new Set(); for (let i = 0; i < N; i += 6) for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) marca.add((Math.round(TX[i] / 80) + a) + ',' + (Math.round(TY[i] / 80) + b));
  const perto = (x, y) => marca.has(Math.round(x / 80) + ',' + Math.round(y / 80));
  const cela = (x, y) => { const k = Math.round(x / 260) + ',' + Math.round(y / 260); let c = cel.get(k); if (!c) cel.set(k, c = { m: new Malha(), t: new Malha() }); return c; };
  const TELHA = ['#ffffff', '#e8d6c8', '#f6e2cf', '#d2bfb2'].map(c => C(c)), ZINCO = ['#a9adac', '#b9bbb6', '#8d9390'].map(c => C(c)), VID = C('#2c3a44'), BR = C('#efece4'), MADE = C('#7a4e30'), CONC = C('#a9a498'), FERRO = C('#33373b');

  function casa([x, y, a, b, r, h, tipo, cor]) {
    if (!perto(x, y) || onTrack(x, y, Math.min(a, b) + 1.2)) return;
    const n = Math.abs(Math.round(x * 3 + y * 5)), { m, t } = cela(x, y), c = Math.cos(r), s = Math.sin(r), W = (u, v) => [x + c * u - s * v, y + s * u + c * v];
    let e = 1e9, topo = -1e9; for (const [u, v] of [[a, b], [-a, b], [-a, -b], [a, -b], [0, 0]]) { const q = P.pe(...W(u, v)); e = Math.min(e, q); topo = Math.max(topo, q); } const z0 = Math.min(topo, e + 1.6) + .12; // piso no ponto alto do terreno, com alicerce até o baixo
    const cx = (u, v, z, hu, hv, hz, k) => { const q = W(u, v); m.box(q[0], z0 + z, q[1], hu, hz, hv, -r, k); }, pared = C(cor), esc = cinza(pared, .82);
    cx(0, 0, (e - 1 - z0) / 2, a + .06, b + .06, (z0 - e + 1) / 2, CONC);
    const vao = (u, v, lado, larg, z, alt, k) => { // janela ou porta com moldura saliente, vidro no fundo e peitoril
      const eu = lado === 'u', hu = eu ? .05 : larg, hv = eu ? larg : .05, du = eu ? Math.sign(u) : 0, dv = eu ? 0 : Math.sign(v); cx(u + du * .03, v + dv * .03, z, hu, hv, alt, k);
      for (const q of [-1, 1]) cx(u + du * .1 + (eu ? 0 : q * (larg + .05)), v + dv * .1 + (eu ? q * (larg + .05) : 0), z, eu ? .1 : .05, eu ? .05 : .1, alt + .08, BR); cx(u + du * .1, v + dv * .1, z + alt + .04, eu ? .1 : larg + .08, eu ? larg + .08 : .1, .05, BR); if (alt < .9) cx(u + du * .14, v + dv * .14, z - alt - .04, eu ? .15 : larg + .12, eu ? larg + .12 : .15, .04, BR); };
    if (tipo === 'container') { cx(0, 0, h / 2, a, b, h / 2, pared); for (const u of [-a, a]) for (const v of [-b, b]) cx(u, v, h / 2, .1, .1, h / 2 + .06, FERRO); for (const v of [-b, b]) { cx(0, v, h, a, .1, .09, FERRO); cx(0, v, .08, a, .1, .09, FERRO); vao(-a * .4, v, 'v', .6, 1.5, .5, VID); vao(a * .4, v, 'v', .45, 1.05, 1, cinza(FERRO, 1.4)); } return; }
    if (tipo === 'rancho') { for (const u of [-a, a]) for (const v of [-b, b]) cx(u, v, h / 2, .09, .09, h / 2, MADE); if (n % 2) { cx(0, -b, h / 2 - .1, a, .05, h / 2 - .1, pared); cx(-a, 0, h / 2 - .1, .05, b, h / 2 - .1, pared); } }
    else { cx(0, 0, h / 2, a, b, h / 2, pared); cx(0, 0, .22, a + .05, b + .05, .22, esc); }
    // telhado de duas águas ao comprido, com beiral; galpão tem telha de zinco e inclinação menor
    const gal = tipo === 'galpao', sobra = tipo === 'rancho' ? .3 : gal ? .35 : .7, sub = b * (gal ? .26 : tipo === 'rancho' ? .3 : .46), ct = gal || tipo === 'rancho' ? ZINCO[n % 3] : TELHA[n % 4], A = a + sobra, Bq = b + sobra, hb = z0 + h - sub * sobra / b, hc = z0 + h + sub, V = (u, v, z) => { const q = W(u, v); return [q[0], z, q[1]]; };
    for (const sd of [-1, 1]) { const nn = [-s * sd * sub, b, c * sd * sub], l = Math.hypot(...nn), k = nn.map(q => q / l), t2 = gal || tipo === 'rancho' ? m : t; t2.quad(V(-A, sd * Bq, hb), V(A, sd * Bq, hb), V(A, 0, hc), V(-A, 0, hc), ct, [0, 0, A / 1.6, 0, A / 1.6, Bq / 1.6, 0, Bq / 1.6], k); m.quad(V(-A, sd * Bq, hb - .14), V(A, sd * Bq, hb - .14), V(A, 0, hc - .14), V(-A, 0, hc - .14), C('#6b5a4c'), 0, k.map(q => -q)); cx(0, sd * Bq, hb - z0 - .07, A, .04, .09, gal ? cinza(ct, .8) : BR); if (tipo !== 'rancho') { const f = [c * sd, 0, s * sd]; m.tri(V(sd * a, -b, z0 + h), V(sd * a, b, z0 + h), V(sd * a, 0, hc - .1), pared, null, f); } }
    cx(0, 0, hc - z0 + .02, A, .13, .07, gal || tipo === 'rancho' ? cinza(ct, .85) : C('#9a5238'));
    if (tipo === 'rancho') return;
    if (gal) { const k = Math.max(1, Math.round(a / 3.4)); for (const sd of [-1, 1]) for (let i = 0; i < k; i++) { const u = -a + (i + .5) * 2 * a / k; vao(u, sd * b, 'v', 1.1, h - 1.1, .34, VID); cx(u - a / k, sd * (b + .06), h / 2, .14, .09, h / 2, esc); } for (const sd of [-1, 1]) vao(sd * a, 0, 'u', Math.min(1.9, b * .5), 1.75, 1.75, C('#5a6268')); return; }
    const jan = tipo === 'madeira' ? C('#8c3f2a') : VID, and = h > 4.5 ? 2 : 1, k = Math.max(2, Math.round(a / 1.7)); // madeira: veneziana fechada
    for (let z = 0; z < and; z++) for (const sd of [-1, 1]) { for (let i = 0; i < k; i++) { const u = -a + (i + .5) * 2 * a / k; if (z === 0 && i === (n % k) && sd === (n & 1 ? 1 : -1)) vao(u, sd * b, 'v', .45, 1.05, 1.02, MADE); else vao(u, sd * b, 'v', .55, 1.55 + z * 2.6, .52, jan); } if (b > 2.2) vao(sd * a, b * .35, 'u', .5, 1.55 + z * 2.6, .52, jan); }
    if (tipo === 'madeira') for (const sd of [-1, 1]) for (let u = -a + .3; u < a; u += .6) cx(u, sd * (b + .02), h / 2, .025, .02, h / 2, esc); // mata-juntas
    if (tipo === 'varanda' || n % 3 === 0) { const sd = n & 1 ? 1 : -1, p = 2.2, q = a * .62; if (!onTrack(...W(0, sd * (b + p)), 1)) { cx(0, sd * (b + p / 2), .05, q, p / 2, .07, CONC); for (const u of [-q + .1, -q / 3, q / 3, q - .1]) cx(u, sd * (b + p - .12), h * .43, .08, .08, h * .43, tipo === 'varanda' ? MADE : BR); const nn = [-s * sd * .22, 1, c * sd * .22]; t.quad(V(-q - .2, sd * (b + p + .2), z0 + h * .84), V(q + .2, sd * (b + p + .2), z0 + h * .84), V(q + .2, sd * b, z0 + h * .98), V(-q - .2, sd * b, z0 + h * .98), ct, [0, 0, q / 1.6, 0, q / 1.6, .8, 0, .8], nn); } }
  }
  d.casas.forEach(casa);

  const peca = ([tipo, x, y, r, p1, p2]) => {
    if (!perto(x, y) || onTrack(x, y, tipo === 'tenda' ? 9 : tipo === 'areia' ? 5 : 1)) return; const { m, t } = cela(x, y), e = P.pe(x, y), c = Math.cos(r), s = Math.sin(r), W = (u, v) => [x + c * u - s * v, y + s * u + c * v], cx = (u, v, z, hu, hv, hz, k) => { const q = W(u, v); m.box(q[0], e + z, q[1], hu, hz, hv, -r, k); };
    if (tipo === 'areia') { const R = p1 * 1.7, n = 11, cs = ['#c79a63', '#b98a55', '#d1a872']; for (let i = 0; i < n; i++) { const a = i / n * 6.283, b = (i + 1) / n * 6.283, k = R * (1 + .12 * Math.sin(i * 2.7)), k2 = R * (1 + .12 * Math.sin(((i + 1) % n) * 2.7)), nn = [Math.cos(a + .28) * .5, .86, Math.sin(a + .28) * .5]; m.tri([x + Math.cos(b) * k2, e - .3, y + Math.sin(b) * k2], [x + Math.cos(a) * k, e - .3, y + Math.sin(a) * k], [x, e + p1, y], C(cs[i % 3]), null, nn); } }
    if (tipo === 'muro') { cx(0, 0, p2 / 2 - .3, 3.05, .12, p2 / 2 + .3, C(p1)); cx(0, 0, p2 + .04, 3.05, .17, .05, cinza(C(p1), .75)); if (p2 > 1.4) for (const [u, z] of [[-1.9, .35], [-.7, .22], [1.2, .5], [2.3, .25]]) cx(u + Math.sin(x) * .5, 0, z, .42 + .2 * Math.sin(y), .13, .16, C('#a8826c')); } // reboco gasto, com tijolo à mostra
    if (tipo === 'barranco') { const q = [W(-2.6, 0), W(2.6, 0), W(2.6, 3), W(-2.6, 3)], nn = [s * .75, .66, -c * .75]; m.quad([q[0][0], e - .3, q[0][1]], [q[1][0], e - .3, q[1][1]], [q[2][0], e + 1.7, q[2][1]], [q[3][0], e + 1.6, q[3][1]], C('#cf7648'), 0, nn); m.quad([q[3][0], e + 1.6, q[3][1]], [q[2][0], e + 1.7, q[2][1]], [W(2.6, 9)[0], e + .2, W(2.6, 9)[1]], [W(-2.6, 9)[0], e + .2, W(-2.6, 9)[1]], C('#6f8f3e'), 0, [0, 1, 0]); }
    if (tipo === 'pilares') for (const u of [-2, 2]) { cx(u, 0, 1.2, .24, .24, 1.35, C('#9a4a30')); cx(u, 0, 2.6, .3, .3, .06, CONC); }
    if (tipo === 'grade') { cx(0, 0, .15, 2.5, .1, .3, CONC); cx(0, 0, 1.55, 2.5, .03, .03, FERRO); for (let u = -2.4; u <= 2.4; u += .4) cx(u, 0, 1, .02, .02, .6, FERRO); }
    if (tipo === 'cerca') { cx(-2.4, 0, .6, .06, .06, .75, C('#8b7a62')); for (const z of [.45, .8, 1.1]) cx(0, 0, z, 2.5, .012, .012, C('#6a6a66')); }
    if (tipo === 'container') { cx(0, 0, 1.35, 3, 1.2, 1.3, C('#e6e8e8')); for (const u of [-3, 3]) for (const v of [-1.2, 1.2]) cx(u, v, 1.35, .09, .09, 1.36, FERRO); for (const v of [-1.2, 1.2]) { cx(0, v, 2.68, 3, .09, .08, FERRO); cx(-1.4, v, 1.6, .55, .05, .45, VID); cx(1.3, v, 1.1, .42, .05, 1, C('#4b5258')); } }
    if (tipo === 'tenda') { const L = 9, B = 6.5, lona = C('#a2906f'); for (const u of [-L, 0, L]) for (const v of [-B, B]) cx(u, v, 1.6, .1, .1, 1.6, FERRO); for (const sd of [-1, 1]) { const q = [W(-L, sd * B), W(L, sd * B), W(L * .7, 0), W(-L * .7, 0)]; m.quad([q[0][0], e + 3.1, q[0][1]], [q[1][0], e + 3.1, q[1][1]], [q[2][0], e + 5.4, q[2][1]], [q[3][0], e + 5.4, q[3][1]], lona, 0, [-s * sd * .33, .94, c * sd * .33]); } for (const sd of [-1, 1]) { const q = [W(sd * L, -B), W(sd * L, B), W(sd * L * .7, 0)]; m.tri([q[0][0], e + 3.1, q[0][1]], [q[1][0], e + 3.1, q[1][1]], [q[2][0], e + 5.4, q[2][1]], cinza(lona, .9), null, [c * sd * .5, .86, s * sd * .5]); } }
    const roda = (u, v, R) => { for (let k = 0; k < 4; k++) { const q = W(u, v), a = k * .785, o = R * .92; void a; void o; void q; } cx(u, v, R, R, .24, R * .42, FERRO); cx(u, v, R, R * .42, .24, R, FERRO); cx(u, v, R, R * .74, .24, R * .74, FERRO); cx(u, v, R, R * .35, .26, R * .35, C('#d8a11e')); };
    if (tipo === 'carregadeira') { const am = C('#e0a51c'); for (const u of [-1.6, 1.6]) for (const v of [-1.1, 1.1]) roda(u, v, .8); cx(-1.3, 0, 1.55, 1.3, .85, .5, am); cx(.4, 0, 2.3, .75, .75, .85, VID); cx(.4, 0, 3.2, .85, .85, .07, am); cx(1.9, 0, 1.2, .8, .5, .35, am); cx(3.1, 0, .9, .9, .12, .12, FERRO); cx(3.9, 0, .65, .5, 1.35, .5, cinza(am, .8)); }
    if (tipo === 'cacamba') { const cab = C('#e9ebea'); for (const u of [-2.4, -1.2, 2.2]) for (const v of [-1, 1]) roda(u, v, .5); cx(0, 0, .85, 3.4, .45, .14, FERRO); cx(2.6, 0, 1.75, .85, 1.1, .85, cab); cx(3.3, 0, 2.05, .18, .98, .38, VID); cx(-.9, 0, 1.65, 2.3, 1.15, .62, C('#4b5054')); for (let u = -3; u < 1.4; u += .7) cx(u, 0, 1.65, .05, 1.2, .62, C('#3a3e42')); }
    if (tipo === 'torre') { const al = C('#c8ccd0'); for (let k = 0; k < 11; k++) { const z = k * 3.2, l = 1.5 - k * .1; for (const u of [-l, l]) for (const v of [-l, l]) cx(u, v, z + 1.6, .07, .07, 1.62, al); for (const v of [-l, l]) { cx(0, v, z, l, .04, .04, al); cx(v, 0, z, .04, l, .04, al); cx(0, v, z + 1.6, l, .03, .03, al); cx(v, 0, z + 1.6, .03, l, .03, al); } } for (const [u, v] of [[.7, 0], [-.7, 0], [0, .7], [0, -.7]]) cx(u, v, 33, .13, .13, 1, BR); }
    if (tipo === 'lixeira') { const l = C('#d9722c'); for (const u of [-.9, .9]) for (const v of [-.35, .35]) cx(u, v, .55, .04, .04, .55, l); for (const v of [-.35, .35]) for (const z of [.5, .75, 1.05]) cx(0, v, z, .92, .025, .03, l); cx(0, 0, .48, .9, .35, .02, l); for (const u of [-.42, .42]) cx(u, -.38, .82, .28, .02, .2, BR); }
  };
  d.pecas.forEach(peca);

  const mat = uso(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })), mt = uso(new T.MeshLambertMaterial({ map: P.tx && P.tx.tlh || null, vertexColors: true, side: T.DoubleSide })); if (!mt.map) mt.color.set('#ffffff');
  for (const c of cel.values()) for (const [k, q] of [[c.m, mat], [c.t, mt]]) if (k.k) { const o = new T.Mesh(uso(k.geo()), q); o.castShadow = o.receiveShadow = true; g.add(o); }
  // plantas: [espécie, x, y, tamanho]; a copa pode passar por cima do acostamento, o tronco não entra na pista
  const plantas = []; for (const [x, y, t, k] of d.arvores) if (perto(x, y) && !onTrack(x, y, 2.6)) plantas.push([ESP[t], x, y, k]); for (const [x, y, t, k] of d.chao) if (perto(x, y) && !onTrack(x, y, t === 4 ? k * .75 : .5)) plantas.push([ESP[t], x, y, k]);
  return { g, plantas, dispose() { for (const o of lixo) o.dispose(); } };
}
