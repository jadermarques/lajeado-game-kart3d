// Pista 22, "Parque dos Dick" (Parque Professor Theobaldo Dick, no Centro de Lajeado): o lago com a ilha e o chafariz, o letreiro
// de Lajeado com o coração, o Arroio Encantado e as pontes de madeira, a mata do lado norte, o Ginásio Nelson Brancher, a concha
// acústica, a pista de corrida, as quadras de areia, a pista de skate, o quiosque, a pracinha, a rótula da João Abott e, principalmente,
// as pessoas: gente caminhando com carrinho de bebê, com cachorro na guia, correndo, sentada nos bancos e na grama, jogando vôlei.
// REAL (mapa aberto e fotos só consultadas): lago, ilha, arroio, trilhas, lugar do letreiro, do ginásio, da concha, da pista de corrida,
//   das quadras, do skate e do quiosque. INVENTADO: o desenho de cada peça, o lugar da pracinha, cada árvore e o passeio de cada pessoa
//   e de cada bicho. Ficha: regras/circuitos/22-parque-dos-dick.md.
// Nada disso muda a corrida: ninguém anda na pista, os patos levantam voo antes de o kart chegar.
// A base (margem, água, arroio, pontes, mata, bichos, nuvens) é a mesma de engenho.js, a pista 21.
import * as T from './three.module.min.js';
import { Malha, C, tela, textura, sorteio } from './malha.js';
import { arvore, moita, matPlanta } from './natureza.js';
import { pintaNuvem } from './verao.js';
import { aparencia, POSE } from './pessoas.js';

const UP = new T.Vector3(0, 1, 0), EX = new T.Vector3(1, 0, 0), EZ = new T.Vector3(0, 0, 1);
const dentro = (p, x, y) => { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [c, e] = p[j]; if ((b > y) !== (e > y) && x < (c - a) * (y - b) / (e - b) + a) d = !d; } return d; };
const pares = q => { const r = []; for (let i = 0; i < q.length; i += 2) r.push([q[i], q[i + 1]]); return r; };
const perto = (p, x, y, fecha) => { let m = 1e9; for (let i = fecha ? 0 : 1; i < p.length; i++) { const [a, b] = p[(i || p.length) - 1], [c, d] = p[i], u = c - a, v = d - b, t = Math.max(0, Math.min(1, ((x - a) * u + (y - b) * v) / (u * u + v * v || 1))); m = Math.min(m, Math.hypot(x - a - u * t, y - b - v * t)); } return m; };
const passa = (p, passo) => { const r = []; let resto = 0; for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [c, d] = p[i], L = Math.hypot(c - a, d - b); for (let s = resto; s < L; s += passo) r.push([a + (c - a) * s / L, b + (d - b) * s / L, (c - a) / L, (d - b) / L]); resto = (resto - L) % passo; if (resto < 0) resto += passo; } return r; };

// pedra de arroio: seis lados irregulares, topo menor que a base
const rocha = (m, x, y, z, a, h, b, rot, cor) => { const P = [], n = 6; for (const [k, e] of [[1, -1], [1.02, .15], [.58, 1]]) { const v = []; for (let i = 0; i < n; i++) { const t = rot + i / n * 6.2832, f = k * (.86 + .2 * Math.sin(i * 2.7 + rot * 5)); v.push([x + Math.cos(t) * a * f, y + h * e * (e > .9 ? .85 + .15 * Math.cos(i * 1.9 + rot) : 1), z + Math.sin(t) * b * f]); } P.push(v); } for (let l = 0; l < 2; l++) for (let i = 0; i < n; i++) { const j = (i + 1) % n; m.quad(P[l][j], P[l][i], P[l + 1][i], P[l + 1][j], cor); } for (let i = 1; i < n - 1; i += 2) m.quad(P[2][0], P[2][Math.min(i + 2, n - 1)], P[2][i + 1], P[2][i], cor); };

// junta bolas e cones coloridos numa malha só: corpo dos bichos
function bicho(partes) {
  const p = [], n = [], c = [], ix = [], m = new T.Matrix4(), q = new T.Quaternion(), nm = new T.Matrix3(), v = new T.Vector3(); let k = 0;
  for (const [tipo, x, y, z, a, b, d, cor, rz = 0, ry = 0] of partes) { const ge = tipo === 'c' ? new T.ConeGeometry(1, 2, 7) : new T.SphereGeometry(1, 10, 7), P = ge.attributes.position, N = ge.attributes.normal, k0 = C(cor);
    m.compose(new T.Vector3(x, y, z), q.setFromEuler(new T.Euler(0, ry, rz)), new T.Vector3(a, b, d)); nm.getNormalMatrix(m);
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); n.push(v.x, v.y, v.z); c.push(k0.r, k0.g, k0.b); }
    for (let i = 0; i < ge.index.count; i++) ix.push(ge.index.array[i] + k); k += P.count; ge.dispose(); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(ix); return g;
}
// olha para +x; y = 0 é a linha da água
const BICHOS = {
  mato: [['e', 0, .1, 0, .34, .17, .2, '#17191c'], ['e', -.1, .16, .1, .2, .08, .08, '#e9e9e4'], ['e', -.1, .16, -.1, .2, .08, .08, '#e9e9e4'], ['c', -.4, .13, 0, .07, .13, .12, '#101214', 1.75], ['e', .27, .27, 0, .08, .17, .07, '#f0efe9', -.35], ['e', .35, .42, 0, .1, .075, .07, '#eceae2'], ['e', .39, .43, 0, .07, .05, .075, '#c4262a'], ['c', .49, .41, 0, .035, .07, .045, '#d98a74', -1.6]], // pato-do-mato, preto e branco de cara vermelha
  real: [['e', 0, .1, 0, .33, .16, .19, '#a8a59c'], ['e', .2, .12, 0, .15, .14, .16, '#6a3a26'], ['c', -.36, .13, 0, .08, .12, .12, '#1a1a1c', 1.75], ['e', .27, .27, 0, .065, .13, .06, '#1d6a43', -.3], ['e', .24, .2, 0, .075, .025, .07, '#f2f2ee', -.3], ['e', .33, .39, 0, .09, .075, .068, '#15603b'], ['c', .46, .38, 0, .035, .07, .05, '#e0b93c', -1.6]], // macho de cabeça verde
  femea: [['e', 0, .1, 0, .32, .155, .185, '#8a6a46'], ['e', -.06, .17, 0, .22, .08, .15, '#6c5034'], ['c', -.36, .13, 0, .07, .11, .11, '#7a5c3c', 1.75], ['e', .26, .26, 0, .06, .13, .058, '#94754f', -.3], ['e', .32, .37, 0, .085, .07, .064, '#87683f'], ['c', .44, .36, 0, .032, .065, .046, '#c98b3a', -1.6]],
  ganso: [['e', 0, .16, 0, .45, .24, .26, '#f4f3ee'], ['c', -.5, .22, 0, .1, .15, .16, '#f4f3ee', 1.75], ['e', .38, .45, 0, .075, .32, .07, '#f7f6f2', -.18], ['e', .47, .78, 0, .12, .085, .08, '#f7f6f2'], ['c', .63, .76, 0, .045, .09, .055, '#ee8d2b', -1.6]],
  filhote: [['e', 0, .05, 0, .13, .075, .08, '#f0cf4a'], ['e', .1, .15, 0, .055, .05, .05, '#f5d95c'], ['c', .17, .145, 0, .015, .03, .025, '#c9822e', -1.6]],
  galinha: [['e', 0, .08, 0, .22, .12, .13, '#22262b'], ['c', -.24, .14, 0, .05, .08, .06, '#e9e9e6', 1.4], ['e', .18, .2, 0, .055, .1, .05, '#1c2024', -.3], ['e', .22, .28, 0, .065, .055, .05, '#1a1d21'], ['c', .31, .28, 0, .03, .055, .035, '#d8331f', -1.6]], // galinha-d'água
  bigua: [['e', 0, .36, 0, .15, .32, .14, '#15171a', -.25], ['c', -.16, .1, 0, .09, .2, .1, '#101214', 2.9], ['e', .16, .74, 0, .045, .2, .045, '#191b1e', -.25], ['e', .24, .93, 0, .09, .05, .045, '#191b1e'], ['c', .38, .93, 0, .02, .08, .02, '#8a7a4a', -1.55]], // biguá no tronco, de asas abertas
  garca: [['e', 0, .62, 0, .34, .15, .14, '#fbfbf8', .35], ['e', .32, .98, 0, .045, .3, .045, '#fbfbf8', -.1], ['e', .4, 1.3, 0, .1, .05, .045, '#fbfbf8'], ['c', .58, 1.29, 0, .022, .12, .022, '#e6b02c', -1.57], ['e', .02, .25, .05, .016, .27, .016, '#2a2a28'], ['e', .08, .25, -.05, .016, .27, .016, '#2a2a28']],
  tartaruga: [['e', 0, .07, 0, .2, .11, .15, '#3d4426'], ['e', 0, .03, 0, .21, .04, .16, '#8b8a4c'], ['e', .24, .1, 0, .065, .045, .04, '#6c7a35']],
  voa: [['e', 0, 0, 0, .34, .1, .11, '#ffffff'], ['c', -.38, 0, 0, .07, .12, .1, '#ffffff', 1.57], ['e', .36, .03, 0, .16, .04, .04, '#ffffff', .1], ['e', .52, .05, 0, .07, .05, .05, '#ffffff'], ['c', .63, .045, 0, .022, .06, .025, '#e0a040', -1.57]], // qualquer ave em voo: a cor vem da instância
};

export function montaDick(G, P, PLN, banco, relogio, amb, esp, leve) {
  const { L, N, DS, TX, TY, TNX, TNY, HWA, S0, ptAt, elv, idxOf, onTrack, proj, CIR } = G, E = CIR.parque, g = new T.Group(), lixo = [], uso = o => { lixo.push(o); return o; }, r = sorteio(2222);
  const lago = pares(E.lago), arroio = pares(E.arroio), parque = pares(E.parque[0]), M = new T.Matrix4(), Q = new T.Quaternion(), Q2 = new T.Quaternion(), V1 = new T.Vector3(), V2 = new T.Vector3(), COR = new T.Color();
  const [CX, CY] = E.rodaXY, NA = P.nivel(CX, CY), alt = (x, y) => P.pe(x, y), naAgua = (x, y) => dentro(lago, x, y), dLago = (x, y) => perto(lago, x, y, 1), dArr = (x, y) => perto(arroio, x, y);
  const mat = uso(new T.MeshStandardMaterial({ vertexColors: true, roughness: .88, metalness: 0 })), matD = uso(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
  const poeMalha = (m, mt = mat, somb = true) => { if (!m.k) return null; const o = new T.Mesh(uso(m.geo()), mt); o.castShadow = somb; o.receiveShadow = true; g.add(o); return o; };
  // quadrilátero com a face sempre para cima (de costas ele apareceria escuro)
  const cima = (m, a, b, c, d, cor) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; if (ny < 0) m.quad(a, d, c, b, cor, 0, [-nx / l, -ny / l, -nz / l]); else m.quad(a, b, c, d, cor, 0, [nx / l, ny / l, nz / l]); };
  const naFaixa = (x, y, f) => { const p = proj(x, y, -1); return Math.abs(p.d) < (p.d > 0 ? G.WRA : G.WLA)[p.i] + f; };

  // ---------- margem do lago: barranco de capim que desce até a água ----------
  { const m = new Malha(), n = lago.length - 1, grama = ['#5f7d35', '#6d8a3c', '#587230'].map(C), lama = ['#6a5638', '#7a6442'].map(C);
    const pt = []; for (let i = 0; i < n; i++) { const [a, b] = lago[i], [c, d] = lago[(i + 1) % n], k = Math.max(1, Math.round(Math.hypot(c - a, d - b) / 2.2)); for (let j = 0; j < k; j++) pt.push([a + (c - a) * j / k, b + (d - b) * j / k]); }
    const fora = pt.map(([x, y], i) => { const a = pt[(i + pt.length - 1) % pt.length], b = pt[(i + 1) % pt.length], u = b[0] - a[0], v = b[1] - a[1], l = Math.hypot(u, v) || 1; let nx = v / l, ny = -u / l; if (naAgua(x + nx * .4, y + ny * .4)) { nx = -nx; ny = -ny; } return [x, y, nx, ny]; });
    for (let i = 0; i < fora.length; i++) { const A = fora[i], B = fora[(i + 1) % fora.length], f = (q, d, h) => { const x = q[0] + q[2] * d, y = q[1] + q[3] * d; return [x, h === null ? P.terra(x, y) + .03 : h, y]; };
      const h0 = NA + .16, gr = grama[i % 3], lm = lama[i & 1]; cima(m, f(A, 1.3, null), f(B, 1.3, null), f(B, .35, h0 + .06), f(A, .35, h0 + .06), gr); cima(m, f(A, .35, h0 + .06), f(B, .35, h0 + .06), f(B, -.5, NA - .3), f(A, -.5, NA - .3), lm);
      // pedras da beira, mais juntas no lado sul, onde a margem é calçada
      if (r() < .3) { const s = .16 + r() * .24; rocha(m, A[0] + A[2] * .15, NA + .1, A[1] + A[3] * .15, s * 1.5, s, s * 1.15, r() * 3, C(['#8b8880', '#767269', '#9b978c'][i % 3])); } }
    poeMalha(m, matD); }

  // a água do lago é verde, tomada pelo reflexo da mata
  { const m = new Malha(), corta = y => { const x = []; for (let i = 0, j = lago.length - 1; i < lago.length; j = i++) { const [a, b] = lago[i], [c, d] = lago[j]; if ((b > y) !== (d > y)) x.push((c - a) * (y - b) / (d - b) + a); } return x.sort((a, b) => a - b); }, ys = lago.map(q => q[1]), y1 = Math.max(...ys);
    for (let y = Math.min(...ys) + .02; y < y1 - .3; y += .7) { const a = corta(y), b = corta(Math.min(y1 - .02, y + .7)), c = a.length === b.length ? b : a, z = Math.min(y1 - .02, y + .7); for (let k = 0; k + 1 < a.length; k += 2) m.quad([a[k], NA + .012, y], [c[k], NA + .012, z], [c[k + 1], NA + .012, z], [a[k + 1], NA + .012, y], C('#ffffff'), 0, [0, 1, 0]); }
    const o = poeMalha(m, uso(new T.MeshLambertMaterial({ color: '#3f6a4a', transparent: true, opacity: .42, depthWrite: false, side: T.DoubleSide })), false); o.renderOrder = 1; }

  // ---------- arroio: água rasa com pedras, e o canal do vertedouro até a roda ----------
  const agua = new Malha(), pedra = new Malha(), fundo = new Malha();
  const canal = (linha, meia, pula) => { const q = passa(linha, 2.4); let ant = null; let kk = 0; for (let [x, y, u, v] of q) { const nx = -v, ny = u, larg = meia * (.78 + .3 * Math.sin(kk * .7) * Math.sin(kk * .31 + 1)), des = meia > 1.5 ? Math.sin(kk * .43) * .75 : 0; kk++; x += nx * des; y += ny * des; if (pula && pula(x, y)) { ant = null; continue; }
      const b = [-larg, -larg / 2, 0, larg / 2, larg].map(d => [x + nx * d, P.terra(x + nx * d, y + ny * d), y + ny * d]), h = Math.max(...b.map(k => k[1])) + .05, a = b.map(k => [k[0], h, k[2]]);
      if (ant) for (let i = 0; i < 4; i++) { agua.quad(ant[i], ant[i + 1], a[i + 1], a[i], C('#ffffff'), 0, [0, 1, 0]); const s = k => [k[0], k[1] + .012, k[2]]; cima(fundo, s(ant[i]), s(ant[i + 1]), s(a[i + 1]), s(a[i]), C('#5d5a38')); } ant = a;
      for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const d = sd * (larg + (r() - .35) * .55), X = x + nx * d + u * r() * 2.4, Y = y + ny * d + v * r() * 2.4, s = .14 + r() * .3; if (!naFaixa(X, Y, .3) || E.pontes.some(c => { const z = ptAt(c, 0); return Math.hypot(z[0] - X, z[1] - Y) < 7; })) rocha(pedra, X, h + s * .25, Y, s * (1.15 + r() * .6), s * .75, s * 1.15, r() * 3, C(['#77736a', '#8d887d', '#625f56', '#5f6a4c'][(r() * 4) | 0])); }
      if (r() < .5) { const d = (r() - .5) * meia * 1.5, s = .12 + r() * .22; rocha(pedra, x + nx * d, h + .04, y + ny * d, s * 1.5, s * .6, s * 1.1, r() * 3, C('#6b6a60')); } } };
  const naPonte = (x, y, c) => { const z = proj(x, y, -1); return Math.abs(z.d) < G.WLA[z.i] + .7 && Math.min(...E.pontes.map(q => Math.abs((z.s - q + L * 1.5) % L - L / 2))) > 7; };
  canal(arroio, 1.7, (x, y) => naPonte(x, y) || naAgua(x, y) || naFaixa(x, y, .4) && !E.pontes.some(c => { const z = ptAt(c, 0); return Math.hypot(z[0] - x, z[1] - y) < 9; }));   // debaixo da Santos Filho o arroio passa por um bueiro
  if (agua.k) { const o = new T.Mesh(uso(agua.geo()), amb.matAgua); o.receiveShadow = true; g.add(o); const f = poeMalha(fundo, uso(new T.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .5, depthWrite: false })), false); f.renderOrder = 1; }
  poeMalha(pedra);

  // ---------- pontes de madeira: guarda-corpo de ripas ----------
  { const m = new Malha(); for (const c of E.pontes) for (const sd of [-1, 1]) { let ant = null; for (let s = c - 9; s <= c + 9.01; s += .5) { const k = Math.round((s - c + 9) * 2), i = idxOf(s), d = sd * (G.WLA[i] + .32), q = ptAt(s, d), h = elv(s), ro = -Math.atan2(TNY[i], TNX[i]), cor = C(k % 3 ? '#6b4729' : '#5d3d23'), ar = .12 * Math.cos((s - c) / 9 * 1.57);
        if (k % 4 === 0) m.box(q[0], h + .5, q[1], .085, .68, .085, ro, C('#4f3520')); else m.box(q[0], h + .5, q[1], .028, .4, .028, ro, cor);
        if (ant) for (const y of [.98 + ar, .14]) { const a = [(ant[0] + q[0]) / 2, (ant[2] + h) / 2, (ant[1] + q[1]) / 2]; m.box(a[0], a[1] + y, a[2], Math.hypot(q[0] - ant[0], q[1] - ant[1]) / 2 + .03, .055, .075, -Math.atan2(q[1] - ant[1], q[0] - ant[0]), C('#6f4a2b')); } ant = [q[0], q[1], h]; } }
    // beira do lago: cerca baixa de toras; perto da roda, cabos de aço galvanizado como os do parque
    for (let i = 0; i < N; i += 2) { const s = i * DS, perto7 = Math.min(...E.pontes.map(c => Math.abs(s - c))) < 13; if (perto7 || s < 8 || s > L - 6) continue; for (const sd of [-1, 1]) { const W = P.W(i, sd) + .28, q = ptAt(s, sd * W), p2 = ptAt(s + 4, sd * (P.W((i + 2) % N, sd) + .28)), h = elv(s) - .05, h2 = elv(s + 4) - .05, aco = false; if (dLago(q[0], q[1]) > 8 || !P.tem(CIR.gravel, s)) continue; if (onTrack(q[0], q[1], .3)) continue;
        const mx = (q[0] + p2[0]) / 2, mz = (q[1] + p2[1]) / 2, l = Math.hypot(p2[0] - q[0], p2[1] - q[1]) / 2, ro = -Math.atan2(p2[1] - q[1], p2[0] - q[0]), perto8 = Math.min(...E.pontes.map(c => Math.abs(s + 4 - c))) < 13;
        if (aco) { m.box(q[0], h + .5, q[1], .04, .55, .04, ro, C('#b9bec0')); if (!perto8) for (const y of [.3, .58, .84, 1.03]) m.box(mx, (h + h2) / 2 + y, mz, l, y > 1 ? .035 : .012, y > 1 ? .035 : .012, ro, C('#c6cbcc')); }
        else { m.box(q[0], h + .26, q[1], .1, .36, .1, ro, C('#5a3e27')); if (!perto8) m.box(mx, (h + h2) / 2 + .48, mz, l + .05, .075, .075, ro, C(i % 4 ? '#7a5637' : '#6a492d')); } } }
    poeMalha(m); }

  // ---------- bancos na beira da pista ----------
  const obj = new Malha(), povo = [];
  const banco1 = (x, y, a, h = alt(x, y)) => { const c = Math.cos(a), s = Math.sin(a), k = C('#4b3020'), b = (u, yy, v, hu, hy, hv, cor = k) => obj.box(x + u * c - v * s, h + yy, y + u * s + v * c, hu, hy, hv, -a, cor); for (const v of [-.14, .02, .18]) b(0, .45, v, .85, .025, .07); for (const yy of [.68, .86]) b(0, yy, -.28, .85, .07, .025); for (const u of [-.68, .68]) { b(u, .22, 0, .04, .22, .2, C('#8f8c84')); b(u, .65, -.3, .035, .28, .03, C('#3a2517')); } }; // olha para +v
  const vira = (x, y, X, Y) => Math.atan2(Y - y, X - x) - Math.PI / 2; // giro para o banco olhar para (X,Y)
  const senta = (x, y, a, n) => { for (let k = 0; k < n; k++) { const u = (k - (n - 1) / 2) * .62; povo.push([aparencia(3100 + povo.length * 7, 'fan', false), x + u * Math.cos(a) - .02 * Math.sin(a), alt(x, y) + .02, y + u * Math.sin(a) + .02 * Math.cos(a), Math.atan2(-Math.sin(a), Math.cos(a)), POSE.senta]); } };
  for (const [s, n] of [[112, 2], [150, 1], [186, 2], [430, 1], [1560, 2], [1660, 1], [1700, 2], [1745, 0], [1790, 2], [1835, 1]]) { const q = ptAt(s, G.WRA[idxOf(s)] + 1.5), a = vira(q[0], q[1], ...ptAt(s, -12)); if (!onTrack(q[0], q[1], 2)) { banco1(q[0], q[1], a); senta(q[0], q[1], a, n); } }

  // =====================================================================================================================
  // O QUE É SÓ DO PARQUE DOS DICK
  // =====================================================================================================================
  const SFy = x => 468 - (x + 686) * .2036;                       // linha da Rua Santos Filho: ao norte o lago e a mata, ao sul as quadras
  const GIN = pares(E.ginasio).slice(0, 4), CON = pares(E.concha).slice(0, 4), ilha = pares(E.ilha), TRI = E.trilhas.map(pares), RC = E.rot;
  const meio = p => p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0]), IL = ilha.length ? meio(ilha) : [CX, CY], OV = [-489, 519];
  const GINX = (c => GIN.map(q => [c[0] + (q[0] - c[0]) * 1.16, c[1] + (q[1] - c[1]) * 1.2]))(meio(GIN));   // ginásio com folga: nenhuma árvore encostada no telhado
  const livre = [[RC[0], RC[1], 20], [-352, 488, 13], [-507, 487, 11], [-403, 505, 24]];   // clareiras: rótula, pracinha, quiosque, skate
  livre.push(...(E.limpa || []).slice(0, 14));
  const ESTAC = [[-358, 320], [-338, 309], [-316, 311], [-283, 388], [-330, 400], [-353, 337]];
  // densidade da mata: fechada no lado norte (menos no gramado do letreiro e no estacionamento), árvores soltas nos gramados do sul
  const naOval = (x, y, f = 1) => { const u = (x - OV[0]) / 108, v = (y - OV[1] + (x - OV[0]) * .2) / 66; return u * u + v * v < f; };
  const dens = (X, Y) => { if (dentro(GINX, X, Y)) return 0; if (Y > SFy(X) + 9) { if (naOval(X, Y, 1.08) || X < -528 && Y < 505 || X < -596 && Y < 575) return 0; return X < -600 ? .06 : .2; }
    if (Y > SFy(X) - 9) return 0; if (X < -498 && X > -645 && Y > SFy(X) - 30) return 0; if (dentro(ESTAC, X, Y)) return 0; return X > -500 && Y > SFy(X) - 36 ? .4 : 1; };
  const det = new Malha(), chao = new Malha(), T0 = (x, y, dh = .05) => [x, P.terra(x, y) + dh, y];
  // piso rente ao terreno: retângulo girado, em quadros de uns 3 m para acompanhar o chão
  const ret = (cx, cy, hx, hy, rot, cor, dh = .05, lin = null) => { const c = Math.cos(rot), s = Math.sin(rot), nx = Math.max(1, Math.round(hx / 1.5)), ny = Math.max(1, Math.round(hy / 1.5)), W = (u, v) => T0(cx + u * c - v * s, cy + u * s + v * c, dh);
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const u0 = -hx + 2 * hx * i / nx, u1 = -hx + 2 * hx * (i + 1) / nx, v0 = -hy + 2 * hy * j / ny, v1 = -hy + 2 * hy * (j + 1) / ny; cima(chao, W(u0, v0), W(u1, v0), W(u1, v1), W(u0, v1), typeof cor === 'function' ? cor(i, j) : cor); }
    if (lin) { const e = .06, W = (u, v) => T0(cx + u * c - v * s, cy + u * s + v * c, dh + .025); for (const [a, b, d, f] of [[-hx, -hy, hx, -hy], [-hx, hy, hx, hy], [-hx, -hy, -hx, hy], [hx, -hy, hx, hy], ...(lin === 2 ? [[0, -hy, 0, hy]] : [])]) { const n = Math.max(1, Math.round(Math.hypot(d - a, f - b) / 3)); for (let k = 0; k < n; k++) { const u0 = a + (d - a) * k / n, v0 = b + (f - b) * k / n, u1 = a + (d - a) * (k + 1) / n, v1 = b + (f - b) * (k + 1) / n, h = a === d; cima(chao, W(u0 - (h ? e : 0), v0 - (h ? 0 : e)), W(u1 - (h ? e : 0), v1 - (h ? 0 : e)), W(u1 + (h ? e : 0), v1 + (h ? 0 : e)), W(u0 + (h ? e : 0), v0 + (h ? 0 : e)), C('#f4f2ea')); } } }
    return W; };
  // faixa rente ao terreno ao longo de uma linha (calçada, pista de corrida)
  const faixaChao = (linha, larg, cor, dh = .05, pula = null) => { const q = passa(linha, 2); let ant = null, k = 0; for (const [x, y, u, v] of q) { const a = [T0(x - v * larg, y + u * larg, dh), T0(x + v * larg, y - u * larg, dh)]; if (pula && pula(x, y)) { ant = null; continue; } if (ant) cima(chao, ant[0], ant[1], a[1], a[0], typeof cor === 'function' ? cor(k) : cor); ant = a; k++; } };
  // sólido de base poligonal convexa, em pé num plano vertical (letras do letreiro): u ao longo do texto, v para cima, t de espessura
  const solido = (m, O, ux, uy, h0, pts, esp, cor, corL = cor) => { const nx = -uy, ny = ux, W = (u, v, t) => [O[0] + ux * u + nx * t, h0 + v, O[1] + uy * u + ny * t], n = pts.length;
    for (const t of [-esp / 2, esp / 2]) for (let i = 1; i + 1 < n; i++) m.tri(W(pts[0][0], pts[0][1], t), W(pts[i][0], pts[i][1], t), W(pts[i + 1][0], pts[i + 1][1], t), cor, 0, [nx * Math.sign(t), 0, ny * Math.sign(t)]);
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; m.quad(W(a[0], a[1], -esp / 2), W(b[0], b[1], -esp / 2), W(b[0], b[1], esp / 2), W(a[0], a[1], esp / 2), corL); } };

  // ---------- letreiro LAJEAD + coração, no gramado entre a Santos Filho e o lago, de frente para a rua ----------
  const LET = (() => { const i = idxOf(E.letreiro); let d = G.WLA[i] + 4.6, q = ptAt(E.letreiro, -d); for (let k = 0; k < 6 && (naAgua(q[0], q[1]) || dLago(q[0], q[1]) < 2.2); k++) { d -= .5; q = ptAt(E.letreiro, -d); } return { q, u: [TNX[i], TNY[i]], d }; })();
  livre.push([LET.q[0], LET.q[1], 15]);
  { const m = new Malha(), U = .45, [ux, uy] = LET.u, h0 = alt(LET.q[0], LET.q[1]) + .42, br = C('#f1f1ec'), br2 = C('#c9cac6'), vm = C('#d8202c'), vm2 = C('#a3121d');
    const F = { L: [[0, 0, 1.4, 0, 1.4, 7, 0, 7], [1.4, 0, 4.6, 0, 4.6, 1.4, 1.4, 1.4]],
      A: [[0, 0, 1.5, 0, 3.2, 7, 1.8, 7], [5, 0, 3.5, 0, 1.8, 7, 3.2, 7], [1.3, 1.9, 3.7, 1.9, 3.4, 3.2, 1.6, 3.2]],
      J: [[3.2, 1.4, 4.6, 1.4, 4.6, 7, 3.2, 7], [.3, 0, 4.6, 0, 4.6, 1.4, .3, 1.4], [.3, 1.4, 1.7, 1.4, 1.7, 2.8, .3, 2.8]],
      E: [[0, 0, 1.4, 0, 1.4, 7, 0, 7], [1.4, 0, 4.6, 0, 4.6, 1.4, 1.4, 1.4], [1.4, 2.8, 4.1, 2.8, 4.1, 4.2, 1.4, 4.2], [1.4, 5.6, 4.6, 5.6, 4.6, 7, 1.4, 7]],
      D: [[0, 0, 1.4, 0, 1.4, 7, 0, 7], [1.4, 5.6, 3.2, 5.6, 3.2, 7, 1.4, 7], [1.4, 0, 3.2, 0, 3.2, 1.4, 1.4, 1.4], [3.4, 1.6, 4.8, 1.6, 4.8, 5.4, 3.4, 5.4], [3.2, 0, 4.8, 1.6, 3.4, 1.6, 3.2, 1.4], [3.2, 7, 3.2, 5.6, 3.4, 5.4, 4.8, 5.4]] };
    const txt = 'LAJEAD', passoL = 6.1 * U, larg = txt.length * passoL + 7.4 * U; let u0 = -larg / 2;
    for (const ch of txt) { for (const q of F[ch]) solido(m, LET.q, ux, uy, h0, pares(q).map(([a, b]) => [u0 + a * U, b * U]), .55, br, br2); u0 += passoL; }
    // coração no lugar do O, um pouco maior que as letras
    { const cx = u0 + 3.6 * U, cy = 3.7 * U, e = 3.75 * U / 16, pts = []; for (let k = 0; k < 28; k++) { const t = k / 28 * 6.2832; pts.push([cx + 16 * Math.pow(Math.sin(t), 3) * e, cy + (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * e]); }
      for (let k = 0; k < 28; k++) solido(m, LET.q, ux, uy, h0, [[cx, cy - .2 * U], pts[k], pts[(k + 1) % 28]], .62, vm, vm2); }
    // base de concreto e refletores
    m.box(LET.q[0], h0 - .21, LET.q[1], larg / 2 + .5, .21, .6, -Math.atan2(uy, ux), C('#b8b6ae'));
    for (const a of [-.4, -.13, .13, .4]) { const x = LET.q[0] + ux * larg * a + uy * 2.1, y = LET.q[1] + uy * larg * a - ux * 2.1; if (!naFaixa(x, y, .2)) m.box(x, alt(x, y) + .12, y, .14, .12, .1, -Math.atan2(uy, ux), C('#2c2e31')); }
    poeMalha(m, matD); }
  // gente tirando foto na frente do letreiro (no gramado, fora da pista)
  { const [ux, uy] = LET.u, fr = LET.d - G.WLA[idxOf(E.letreiro)]; for (const [a, b, ps] of [[-3.2, .45, POSE.filma], [-1.2, .75, POSE.aceno], [-.4, .75, POSE.parado], [.5, .78, POSE.aceno], [2.6, .4, POSE.filma], [4.4, .7, POSE.torce], [5.1, .7, POSE.aceno], [-5.5, .5, POSE.parado]]) { const f = Math.max(.8, fr * b), x = LET.q[0] + ux * a + uy * f, y = LET.q[1] + uy * a - ux * f; if (naFaixa(x, y, .5)) continue; const olha = ps === POSE.filma ? [LET.q[0] + ux * a, LET.q[1] + uy * a] : [x + uy * 9, y - ux * 9]; povo.push([aparencia(4100 + povo.length * 13, 'fan', false), x, alt(x, y), y, Math.atan2(olha[0] - x, olha[1] - y), ps]); } }

  // ---------- ilha do lago: um tufo de terra com capim e árvores baixas ----------
  if (ilha.length) { const m = new Malha(), c = IL, n = ilha.length - 1; for (let i = 0; i < n; i++) { const a = ilha[i], b = ilha[(i + 1) % n], in2 = q => [c[0] + (q[0] - c[0]) * .55, NA + .75, c[1] + (q[1] - c[1]) * .55]; cima(m, [a[0], NA - .25, a[1]], [b[0], NA - .25, b[1]], in2(b), in2(a), C(i & 1 ? '#5f7d35' : '#6d8a3c')); m.tri([c[0], NA + .95, c[1]], in2(a), in2(b), C('#587230'), 0, [0, 1, 0]); } poeMalha(m, matD); }

  // ---------- chafariz no meio do lago: bocal flutuante (os jatos são desenhados a cada quadro) ----------
  det.box(CX, NA + .08, CY, .55, .1, .55, .6, C('#3a3d40'));

  // ---------- Ginásio Nelson Brancher: tijolo à vista, pilares de concreto e cobertura em arco ----------
  { const c = meio(GIN), l01 = Math.hypot(GIN[1][0] - GIN[0][0], GIN[1][1] - GIN[0][1]), l12 = Math.hypot(GIN[2][0] - GIN[1][0], GIN[2][1] - GIN[1][1]), lg = l01 > l12 ? [GIN[0], GIN[1]] : [GIN[1], GIN[2]], a = Math.atan2(lg[1][1] - lg[0][1], lg[1][0] - lg[0][0]), hx = Math.max(l01, l12) / 2, hz = Math.min(l01, l12) / 2, ca = Math.cos(a), sa = Math.sin(a), h0 = Math.min(...GIN.map(q => P.terra(q[0], q[1]))) - .3, HP = 8.6;
    const W = (u, v, y) => [c[0] + u * ca - v * sa, h0 + y, c[1] + u * sa + v * ca], tij = ['#a4553a', '#9b4e35', '#ad5c40'].map(C), con = C('#e4e2da'), m = new Malha();
    for (const sd of [-1, 1]) { // paredes longas: painéis de tijolo entre pilares, com faixa de janelas no alto
      const nv = Math.round(hx * 2 / 6.2); for (let k = 0; k < nv; k++) { const u0 = -hx + 2 * hx * k / nv, u1 = -hx + 2 * hx * (k + 1) / nv, v = sd * hz; m.quad(W(u0, v, 0), W(u1, v, 0), W(u1, v, HP - 1.9), W(u0, v, HP - 1.9), tij[k % 3]); m.quad(W(u0 + .4, v, HP - 1.9), W(u1 - .4, v, HP - 1.9), W(u1 - .4, v, HP - .6), W(u0 + .4, v, HP - .6), C('#5f7f92')); m.quad(W(u0, v, HP - .6), W(u1, v, HP - .6), W(u1, v, HP), W(u0, v, HP), con);
        const p = W(u0, v + sd * .16, HP / 2); m.box(p[0], p[1], p[2], .3, HP / 2, .3, -a, con); }
      const p = W(hx, sd * (hz + .16), HP / 2); m.box(p[0], p[1], p[2], .3, HP / 2, .3, -a, con); }
    const arco = t => HP + 3.4 * (1 - t * t);
    for (const sd of [-1, 1]) { const u = sd * hx; m.quad(W(u, -hz, 0), W(u, hz, 0), W(u, hz, HP), W(u, -hz, HP), tij[1]); for (let k = 0; k <= 6; k++) { const v = -hz + 2 * hz * k / 6, p = W(u + sd * .16, v, HP / 2); m.box(p[0], p[1], p[2], .3, HP / 2, .3, -a, con); if (k < 6) { const g0 = W(u + sd * .04, v + .5, HP - 1.9), g1 = W(u + sd * .04, v + 2 * hz / 6 - .5, HP - 1.9), g2 = W(u + sd * .04, v + 2 * hz / 6 - .5, HP - .6), g3 = W(u + sd * .04, v + .5, HP - .6); m.quad(g0, g1, g2, g3, C('#5f7f92')); m.quad(g1, g0, g3, g2, C('#5f7f92')); } } for (let k = 0; k < 10; k++) { const t0 = -1 + k / 5, t1 = -1 + (k + 1) / 5; m.quad(W(u, t0 * hz, HP), W(u, t1 * hz, HP), W(u, t1 * hz, arco(t1)), W(u, t0 * hz, arco(t0)), con); }
      // portas de vidro e marquise na frente que dá para a Santos Filho e para a esplanada
      for (const v of [-6, 0, 6]) { const p = W(u + sd * .05, v, 1.35); m.box(p[0], p[1], p[2], .06, 1.35, 1.9, -a, C('#33586b')); } const q = W(u + sd * 1.6, 0, 3.2); m.box(q[0], q[1], q[2], 1.7, .14, 10.5, -a, con); }
    for (let k = 0; k < 12; k++) { const t0 = -1.04 + k * 2.08 / 12, t1 = -1.04 + (k + 1) * 2.08 / 12; cima(m, W(-hx - .7, t0 * hz, arco(t0) + .08), W(hx + .7, t0 * hz, arco(t0) + .08), W(hx + .7, t1 * hz, arco(t1) + .08), W(-hx - .7, t1 * hz, arco(t1) + .08), C(k & 1 ? '#c9cdd1' : '#bfc4c9')); }
    poeMalha(m, matD); }

  // ---------- concha acústica: casca branca aberta para o gramado, com o palco ----------
  { const c = meio(CON), a = Math.atan2(OV[1] - c[1], OV[0] - c[0]), R = 7.2, h0 = P.terra(c[0], c[1]), m = new Malha(), pt = (az, el, rr = R) => [c[0] - Math.cos(a + az) * Math.cos(el) * rr, h0 + .9 + Math.sin(el) * rr * .92, c[1] - Math.sin(a + az) * Math.cos(el) * rr];
    for (let i = 0; i < 12; i++) for (let j = 0; j < 6; j++) { const a0 = -1.5 + i * .25, a1 = a0 + .25, e0 = j * .262, e1 = e0 + .262; m.quad(pt(a0, e0), pt(a1, e0), pt(a1, e1), pt(a0, e1), C((i + j) & 1 ? '#f0efe9' : '#e6e5de')); m.quad(pt(a1, e0, R - .12), pt(a0, e0, R - .12), pt(a0, e1, R - .12), pt(a1, e1, R - .12), C((i + j) & 1 ? '#dcd8cc' : '#d3cfc3')); }
    for (let i = 0; i < 12; i++) { const a0 = -1.5 + i * .25, a1 = a0 + .25, q0 = pt(a0, 0, R + .1), q1 = pt(a1, 0, R + .1); cima(m, [c[0], h0 + .9, c[1]], [q0[0], h0 + .9, q0[2]], [q1[0], h0 + .9, q1[2]], [c[0], h0 + .9, c[1]], C('#8f8b82')); m.quad([q0[0], h0 - .4, q0[2]], [q1[0], h0 - .4, q1[2]], [q1[0], h0 + .9, q1[2]], [q0[0], h0 + .9, q0[2]], C('#a7a399')); }
    { const f0 = pt(-1.5, 0, R + .1), f1 = pt(1.5, 0, R + .1); m.quad([f0[0], h0 - .4, f0[2]], [f1[0], h0 - .4, f1[2]], [f1[0], h0 + .9, f1[2]], [f0[0], h0 + .9, f0[2]], C('#a7a399')); }
    poeMalha(m, matD); livre.push([c[0], c[1], 12]); }

  // ---------- pista de corrida: o anel de saibro vermelho em volta do campo (a corrida usa a reta norte) ----------
  const SUL = [[-594, 562], [-586, 570], [-562, 579], [-522, 584], [-482, 581], [-442, 571], [-412, 556], [-394, 531], [-391, 506], [-398, 482], [-415, 464]];   // arco sul, só de passeio
  faixaChao(SUL, 2.4, k => C(k & 1 ? '#b4563d' : '#ad5038'), .05, (x, y) => naFaixa(x, y, -.6));
  // campo de futebol dentro do anel: grama aparada em faixas, linhas brancas e as duas goleiras
  { const rot = Math.atan2(-.2, 1), W = ret(-462, 524, 47, 27, rot, (i, j) => C(i % 4 < 2 ? '#4f8a3a' : '#5b9843'), .04, 2); for (const sd of [-1, 1]) { const u = sd * 47, h = W(u, 0)[1]; for (const v of [-3.6, 3.6]) { const q = W(u, v); det.box(q[0], h + 1.2, q[2], .07, 1.2, .07, 0, C('#f3f3f0')); } const q = W(u, 0); det.box(q[0], h + 2.4, q[2], .07, .07, 3.6, -rot, C('#f3f3f0')); } }
  // quadras de areia: duas de vôlei (rede, postes e gente jogando) e a de futebol de areia
  const areia = (i, j) => C((i + j) & 1 ? '#dcc99a' : '#d5c190');
  for (const [cx, cy, n] of [[-566, 476, 0], [-548, 470.5, 1]]) { const rot = Math.atan2(1, .2), W = ret(cx, cy, 9, 4.6, rot, areia, .05, 2), h = W(0, 0)[1]; for (const v of [-5, 5]) { const q = W(0, v); det.box(q[0], h + 1.25, q[2], .06, 1.25, .06, 0, C('#d7d9dc')); } const q = W(0, 0); det.box(q[0], h + 1.95, q[2], .02, .5, 5, -rot, C('#f6f6f2'));
    [[-5, -2, POSE.torce], [-3, 2.2, POSE.parado], [-6.5, 1, POSE.aceno], [4, -1.8, POSE.torce], [6, 1.5, POSE.parado], [3, 2.6, POSE.palma]].forEach(([u, v, ps], k) => { const p = W(u, v); povo.push([aparencia(4600 + n * 50 + k * 7, 'stu', false), p[0], alt(p[0], p[2]), p[2], Math.atan2(W(0, v)[0] - p[0], W(0, v)[2] - p[2]), ps]); }); livre.push([cx, cy, 11]); }
  { const rot = Math.atan2(-.2, 1), W = ret(-478, 486, 14, 8, rot, areia, .05, 1), h = W(0, 0)[1]; for (const sd of [-1, 1]) { const q = W(sd * 14, 0); det.box(q[0], h + 1, q[2], .06, 1, 1.5, -rot, C('#eceae4')); } [[-6, 2], [-2, -3], [3, 1], [7, -2], [0, 4]].forEach(([u, v], k) => { const p = W(u, v); povo.push([aparencia(4800 + k * 9, 'stu', false), p[0], alt(p[0], p[2]), p[2], k * 1.7, [POSE.torce, POSE.parado, POSE.aceno][k % 3]]); }); }

  // ---------- quiosque: balcão, telhado de quatro águas, mesas e gente sentada ----------
  { const [x, y] = [-507, 487], rot = Math.atan2(-.2, 1), h = P.terra(x, y), c = Math.cos(rot), s = Math.sin(rot), W = (u, v) => [x + u * c - v * s, y + u * s + v * c];
    det.box(x, h + 1.4, y, 3.2, 1.4, 2.2, -rot, C('#e9e4d6')); det.box(x, h + 1.05, y - 0, 3.3, .06, 2.3, -rot, C('#6b4a2e')); for (const [u, v] of [[-4.6, -3.4], [4.6, -3.4], [4.6, 3.4], [-4.6, 3.4]]) { const q = W(u, v); det.box(q[0], h + 1.4, q[1], .09, 1.4, .09, -rot, C('#5a3e27')); }
    { const q = [[-5.2, -4], [5.2, -4], [5.2, 4], [-5.2, 4]].map(([u, v]) => { const p = W(u, v); return [p[0], h + 2.8, p[1]]; }), t = [x, h + 4.5, y]; for (let k = 0; k < 4; k++) det.tri(q[k], q[(k + 1) % 4], t, C(k & 1 ? '#b5533c' : '#a64a35'), 0, [0, 1, 0]); }
    for (const [u, v, n] of [[-8, -1, 2], [-8.5, 3.5, 1], [8, -2, 2], [8.5, 2.5, 2], [0, 7, 1]]) { const q = W(u, v); if (naFaixa(q[0], q[1], 1.5)) continue; const hh = alt(q[0], q[1]); det.box(q[0], hh + .72, q[1], .5, .03, .5, -rot, C('#f2f0ea')); det.box(q[0], hh + .36, q[1], .05, .36, .05, -rot, C('#8f8f8a')); for (let k = 0; k < n; k++) { const a = rot + k * Math.PI, bx = q[0] + Math.cos(a) * .95, by = q[1] + Math.sin(a) * .95; banco1(bx, by, vira(bx, by, q[0], q[1])); senta(bx, by, vira(bx, by, q[0], q[1]), 1 + (k + u > 0 ? 1 : 0)); } } }

  // ---------- pista de skate: duas rampas em curva, caixote e corrimão, com a turma em volta ----------
  { const [x, y] = [-403, 505], rot = Math.atan2(1, .25), c = Math.cos(rot), s = Math.sin(rot), W0 = ret(x, y, 17, 8.5, rot, (i, j) => C((i + j) & 1 ? '#b9b9b4' : '#b1b1ac'), .05, 0), h = P.terra(x, y) + .05, W = (u, v, z) => [x + u * c - v * s, h + z, y + u * s + v * c], cz = C('#a3a39e'), cz2 = C('#8e8e89');
    for (const sd of [-1, 1]) { for (let k = 0; k < 6; k++) { const t0 = k / 6, t1 = (k + 1) / 6, f = t => 2.3 * (1 - Math.cos(t * 1.45)), u0 = sd * (17 - 4.2 * (1 - t0)), u1 = sd * (17 - 4.2 * (1 - t1)); cima(det, W(u0, -7, f(t0)), W(u0, 7, f(t0)), W(u1, 7, f(t1)), W(u1, -7, f(t1)), k & 1 ? cz : cz2); } const q = W(sd * 18, 0, 1.15); det.box(q[0], q[1], q[2], 1, 1.15, 7, -rot, cz2); }
    { const q = W(0, 2, .3); det.box(q[0], q[1], q[2], 3, .3, 1.1, -rot, cz2); const r2 = W(-4, -4, .45); det.box(r2[0], r2[1], r2[2], 2.6, .03, .03, -rot, C('#d9b13b')); for (const u of [-6.4, -1.6]) { const p = W(u, -4, .22); det.box(p[0], p[1], p[2], .03, .22, .03, -rot, C('#d9b13b')); } }
    [[-9, 0, POSE.anda], [5, -3, POSE.parado], [9, 3, POSE.torce], [-3, 5, POSE.filma], [0, 10.5, POSE.parado], [2, 10.5, POSE.aceno], [-12, 10.8, POSE.palma]].forEach(([u, v, ps], k) => { const p = W(u, v, 0); if (!naFaixa(p[0], p[2], 1)) povo.push([aparencia(4900 + k * 11, 'stu', false), p[0], alt(p[0], p[2]), p[2], k * 2.1, ps === POSE.anda ? POSE.parado : ps]); }); }

  // ---------- pracinha: balanço, escorregador, gangorra e caixa de areia, com as crianças e os pais nos bancos ----------
  { const [x, y] = [-352, 488], h = P.terra(x, y), cor = ['#d8342c', '#f2b31c', '#2f7fd0', '#3aa357'].map(C); ret(x, y, 8, 6, 0, areia, .05, 1);
    for (const u of [-5, -2]) { det.box(x + u, h + 1.2, y - 3, .07, 1.2, .07, 0, cor[0]); } det.box(x - 3.5, h + 2.4, y - 3, 1.6, .07, .07, 0, cor[0]); for (const u of [-4.2, -2.8]) { det.box(x + u, h + .5, y - 3, .22, .03, .12, 0, cor[1]); for (const e of [-.18, .18]) det.box(x + u + e, h + 1.45, y - 3, .012, .95, .012, 0, C('#8f8f8a')); }
    det.box(x + 3.4, h + .95, y - 2.5, .7, .95, .7, 0, cor[2]); cima(det, [x + 2.7, h + 1.9, y - 2], [x + 4.1, h + 1.9, y - 2], [x + 4.1, h + .15, y + 2.6], [x + 2.7, h + .15, y + 2.6], cor[1]); det.box(x + 3.4, h + 2.6, y - 2.5, .85, .06, .85, 0, cor[0]);
    det.box(x - 2, h + .35, y + 3, .08, .35, .08, 0, cor[3]); det.box(x - 2, h + .72, y + 3, 1.7, .04, .14, .2, cor[2]);
    const cri = []; for (let k = 0; cri.length < 7 && k < 400; k++) { const ap = aparencia(5000 + k, 'fan', false); if (ap.alt < .85) cri.push(ap); }
    [[-4.2, -3, 0], [-2.8, -3, 0], [3.4, 3.4, 2], [1, 1, 6], [-.5, -1, 2], [-3.4, 3, 0], [-.6, 3, 0]].forEach(([u, v, ps], k) => { if (cri[k]) povo.push([cri[k], x + u, h + (k < 2 ? .5 : 0), y + v, k * 1.3, k < 2 ? POSE.senta : ps === 6 ? POSE.aceno : ps === 2 ? POSE.torce : POSE.parado]); });
    for (const [u, v, n] of [[-6, 8.5, 2], [0, 9, 1], [6, 8.5, 2], [10.5, 0, 2]]) { const bx = x + u, by = y + v; if (naFaixa(bx, by, 1.5)) continue; const a = vira(bx, by, x, y); banco1(bx, by, a); senta(bx, by, a, n); } }

  // ---------- rótula da João Abott com a Santos Filho: ilha de meio-fio branco, grama e canteiro de flores ----------
  { const m = new Malha(), [x, y, R] = RC, ri = R - 6.6, h = P.terra(x, y), n = 22, fl = ['#e8442e', '#f6c12a', '#f2f0ea', '#d8409a'].map(C); for (let k = 0; k < n; k++) { const a0 = k / n * 6.2832, a1 = (k + 1) / n * 6.2832, p = (a, rr, z) => [x + Math.cos(a) * rr, h + z, y + Math.sin(a) * rr];
      m.quad(p(a0, ri, -.1), p(a1, ri, -.1), p(a1, ri, .24), p(a0, ri, .24), C(k & 1 ? '#f1efe8' : '#d9b13b')); cima(m, p(a0, ri, .24), p(a1, ri, .24), p(a1, ri - .4, .24), p(a0, ri - .4, .24), C('#e2e0d8')); cima(m, p(a0, ri - .4, .26), p(a1, ri - .4, .26), p(a1, 2.6, .5), p(a0, 2.6, .5), C(k & 1 ? '#5f8f3c' : '#568536')); cima(m, p(a0, 2.6, .5), p(a1, 2.6, .5), p(a1, 0, .62), p(a0, 0, .62), fl[k % 4]); }
    poeMalha(m, matD); }

  // ---------- gente sentada na grama: toalha de piquenique no gramado do lago e na sombra do lado sul ----------
  for (const [x, y, n, cor] of [[-600, 437, 3, '#d8342c'], [-536, 426, 2, '#2f7fd0'], [-620, 448, 2, '#f2b31c'], [-330, 452, 3, '#3aa357'], [-372, 446, 2, '#d8409a'], [-452, 446, 3, '#f2f0ea'], [-300, 430, 2, '#2f7fd0'], [-560, 515, 2, '#f2b31c'], [-640, 585, 2, '#d8342c']]) { if (naFaixa(x, y, 3) || naAgua(x, y) || dLago(x, y) < 1.5) continue; const a = r() * 3; ret(x, y, 1.1, .8, a, C(cor), .07, 0); for (let k = 0; k < n; k++) { const b = a + k * 2.2 + .4; povo.push([aparencia(5300 + povo.length * 17, 'fan', false), x + Math.cos(b) * .7, alt(x, y) - .4, y + Math.sin(b) * .7, Math.atan2(-Math.cos(b), -Math.sin(b)), POSE.senta]); } }
  // bancos virados para o lago, na margem que a corrida não usa (sul e oeste), com gente sentada
  for (const [x, y, n] of [[-548, 429, 2], [-582, 436, 1], [-612, 441, 2], [-634, 428, 2], [-612, 405, 1], [-606, 378, 2], [-628, 340, 1], [-655, 312, 2], [-660, 285, 2], [-640, 264, 1]]) { if (naFaixa(x, y, 2) || naAgua(x, y)) continue; const a = vira(x, y, CX, CY); banco1(x, y, a); senta(x, y, a, n); }
  { const o = poeMalha(chao, matD, false); if (o) o.renderOrder = 1; } poeMalha(det, matD);

  // quem assiste: gente em pé na beira da pista, na largada, no lago, no estacionamento e na pista de corrida
  for (const [s0, s1, sd, n] of [[4, 84, 1, 16], [L - 70, L - 6, 1, 10], [L - 60, L - 4, -1, 8], [96, 200, 1, 9], [400, 470, 1, 8], [400, 470, -1, 6], [E.sul + 20, E.sul + 110, 1, 9], [E.corrida, E.concha - 20, 1, 14], [E.corrida, E.concha - 20, -1, 14]]) for (let k = 0; k < (leve ? n >> 1 : n); k++) { const s = s0 + (s1 - s0) * (k + r() * .8) / n, i = idxOf(s), q = ptAt(s, sd * ((sd > 0 ? G.WRA : G.WLA)[i] + .9 + r() * 1.3)); if (onTrack(q[0], q[1], 1.6) || naAgua(q[0], q[1]) || dArr(q[0], q[1]) < 2.5 || Math.min(...E.pontes.map(c => Math.abs(s - c))) < 9) continue; const o = ptAt(s - 9, 0); povo.push([aparencia(3500 + povo.length * 11, r() < .25 ? 'stu' : 'fan', false), q[0], alt(q[0], q[1]), q[1], Math.atan2(o[0] - q[0], o[1] - q[1]), [POSE.parado, POSE.aceno, POSE.filma, POSE.parado, POSE.torce, POSE.palma][(r() * 6) | 0]]); }
  poeMalha(obj);

  // ---------- mata nativa ----------
  const mp = matPlanta(relogio), verdes = ['#dfe9c8', '#b9cf9a', '#a3bb86', '#cfe0b8', '#8fa876', '#c9d49a', '#aec79c'].map(C), sm = leve ? .5 : 1;
  const GA = uso(arvore(301, 7.2, .2, [[0, 10, 0, 3.3, 2.1, 84], [2.5, 8.7, .8, 2.3, 1.4, 46], [-2.3, 9, -1, 2.3, 1.4, 46], [.3, 8.4, -2.5, 2.1, 1.25, 40], [-.4, 8.5, 2.4, 2.1, 1.25, 40]], 1.0)), GB = uso(arvore(307, 9.4, .17, [[0, 12.4, 0, 2.4, 2.5, 70], [1.6, 10.6, .6, 1.8, 1.4, 38], [-1.5, 10.9, -.7, 1.8, 1.4, 38]], .95)), GC = uso(arvore(311, 2.7, .08, [[0, 4.3, 0, 1.9, 1.2, 46], [1.3, 3.6, .3, 1.3, .8, 26], [-1.1, 3.7, -.5, 1.3, .8, 26]], .72));
  const BA = banco('dk_A', GA, mp, 170 * sm, leve ? 110 : 170), BB = banco('dk_B', GB, mp, 120 * sm, leve ? 110 : 170), BC = banco('dk_C', GC, mp, 170 * sm, leve ? 60 : 100), BJ = banco('dk_J', esp.jeriva, mp, 60 * sm, leve ? 110 : 190), BM = banco('dk_M', esp.moita, mp, 260 * sm, leve ? 40 : 75, false);
  const clareira = (x, y) => livre.some(([a, b, c]) => Math.hypot(x - a, y - b) < c) || perto(GIN, x, y, 1) < 7 || dentro(GIN, x, y) || TRI.some(t => perto(t, x, y) < 2.2);
  let na = 0; const passo = 4.7, caixa = [-725, -195, 150, 645];
  for (let y = caixa[2]; y < caixa[3]; y += passo) for (let x = caixa[0]; x < caixa[1]; x += passo) { const X = x + (r() - .5) * 3.6, Y = y + (r() - .5) * 3.6, a = r(), b = r(), c = r(), dn = r(); if (dn > dens(X, Y)) continue; const p = proj(X, Y, -1), d = Math.abs(p.d), W = (p.d > 0 ? G.WRA : G.WLA)[p.i]; if (d > 52 || d < W + (Math.abs(G.K[p.i]) > 1 / 40 ? 3 : 1.5)) continue;
    const noP = dentro(parque, X, Y); if (!noP && (!P.verde(X, Y) || perto(parque, X, Y, 1) > 38)) continue; if (naAgua(X, Y) || dLago(X, Y) < 1.6 || dArr(X, Y) < 2.4 || clareira(X, Y) || PLN.corpo(X, Y, 3) || PLN.dentro(X, Y, .5)) continue;
    const acesso = false, h = P.pe(X, Y) - .15, cor = verdes[(b * 7) | 0], k = .8 + c * .45; if (acesso && d < W + 5) continue;
    if (d > 3 + W && a < .47) BA.soma(X, h, Y, b * 6.28, k, cor, k * (.9 + a * .5)); else if (d > W + 2 && a < .72) BB.soma(X, h, Y, b * 6.28, k, cor, k * (.85 + b * .35)); else if (a < .9) { if (d > W + 2.4) BC.soma(X, h, Y, b * 6.28, .85 + c * .5, cor); } else if (a < .935) BJ.soma(X, h, Y, b * 6.28, 1.25 + c * .5, C('#ffffff')); na++;
    if (d < 30 && a > .2) { const u = X + (b - .5) * 4, v = Y + (c - .5) * 4, z = proj(u, v, -1); if (Math.abs(z.d) > (z.d > 0 ? G.WRA : G.WLA)[z.i] + 1.5 && !naAgua(u, v) && dArr(u, v) > 2) BM.soma(u, P.pe(u, v) - .06, v, c * 6.28, 1 + b * 1.2, verdes[(c * 7) | 0]); } }
  // árvores avulsas: a da rótula, as da ilha, a fila da Santos Filho e os jerivás em volta do letreiro
  BA.soma(RC[0], P.terra(RC[0], RC[1]) + .4, RC[1], 1.2, .82, verdes[2], .8);
  if (ilha.length) { BC.soma(IL[0] + 2, NA + .7, IL[1] + 1, 2, 1.5, verdes[1]); BC.soma(IL[0] - 3, NA + .7, IL[1] - 2, 4, 1.25, verdes[4]); BB.soma(IL[0] - .5, NA + .8, IL[1] + .5, 1, .7, verdes[0], .7); }
  for (const [s0, s1] of [[L - 84, L - 4], [2, E.slago - 14], [E.rotula + 44, E.sul - 6]]) for (let s = s0; s < s1; s += 13) for (const sd of [-1, 1]) { const i = idxOf(s), q = ptAt(s + (sd > 0 ? 6 : 0), sd * ((sd > 0 ? G.WRA : G.WLA)[i] + 1.7)); if (onTrack(q[0], q[1], 1.6) || naAgua(q[0], q[1]) || Math.hypot(q[0] - LET.q[0], q[1] - LET.q[1]) < 21 || PLN.corpo(q[0], q[1], 2) || dentro(GINX, q[0], q[1])) continue; BB.soma(q[0], alt(q[0], q[1]) - .1, q[1], r() * 6, .62 + r() * .14, verdes[(r() * 7) | 0], .7); na++; }
  for (const a of [-13.5, 13.5]) { const x = LET.q[0] + LET.u[0] * a - LET.u[1] * 1.5, y = LET.q[1] + LET.u[1] * a + LET.u[0] * 1.5; if (!naAgua(x, y) && !naFaixa(x, y, 1)) BJ.soma(x, alt(x, y) - .1, y, r() * 6, 1.25, C('#ffffff')); }

  // folhas caídas no chão, rentes à terra (só enfeite)
  { const m = new Malha(), cs = ['#a9762f', '#8c5a2a', '#c29a3f', '#7a6a34', '#b5622c'].map(C); const nf = leve ? 1100 : 3200; for (let k = 0; k < nf; k++) { const s = E.smata + r() * (E.estac - E.smata), i = idxOf(s), lado = r() < .5 ? -1 : 1, d = lado * (r() < .3 ? HWA[i] * (.55 + r() * .4) : HWA[i] + r() * 2.1); if (Math.min(...E.pontes.map(c => Math.abs(s - c))) < 15) continue; const q = ptAt(s, d), h = elv(s) + (Math.abs(d) < HWA[i] ? .03 : .02), a = r() * 6.28, t = .05 + r() * .05, c = Math.cos(a) * t, e = Math.sin(a) * t, sl = (elv(s + 1) - elv(s)) * (TNX[i] * c + TNY[i] * e); cima(m, [q[0] - c, h - sl, q[1] - e], [q[0] + e * .5, h, q[1] - c * .5], [q[0] + c, h + sl, q[1] + e], [q[0] - e * .5, h, q[1] + c * .5], cs[k % 5]); } const o = poeMalha(m, matD, false); if (o) o.renderOrder = 1; }
  // raios de sol entre as copas
  const tR = uso(textura(tela(64, 256, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(255,244,206,0)'); q.addColorStop(.25, 'rgba(255,244,206,.55)'); q.addColorStop(1, 'rgba(255,244,206,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-in'; const e = c.createLinearGradient(0, 0, w, 0); e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(.5, 'rgba(0,0,0,1)'); e.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = e; c.fillRect(0, 0, w, h); })));
  const mR = uso(new T.MeshBasicMaterial({ map: tR, transparent: true, opacity: .2, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false })), raios = [];
  if (!leve) for (let k = 0; k < 34; k++) { const s = E.smata + 8 + (E.estac - E.smata - 16) * k / 33, d = (k & 1 ? 1 : -1) * (5.5 + r() * 6), q = ptAt(s, d), h = alt(q[0], q[1]), o = new T.Mesh(uso(new T.PlaneGeometry(1.2 + r() * 2.2, 8.5)), mR), a = Math.atan2(-44, -78); o.position.set(q[0] + Math.cos(a) * 2.6, h + 3.7, q[1] + Math.sin(a) * 2.6); o.userData = [k * 1.7]; g.add(o); raios.push(o); }

  // ---------- bichos ----------
  const geoB = {}; for (const k in BICHOS) geoB[k] = uso(bicho(BICHOS[k]));
  const inst = (ge, n, m = mat, somb = true) => { const o = new T.InstancedMesh(ge, m, n); o.instanceMatrix.setUsage(T.DynamicDrawUsage); o.setColorAt(0, COR.set('#fff')); o.frustumCulled = false; o.castShadow = somb; o.count = 0; g.add(o); return o; };
  const IB = {}; for (const [k, n] of [['mato', 20], ['real', 16], ['femea', 16], ['ganso', 8], ['filhote', 18], ['galinha', 8], ['bigua', 6], ['garca', 6], ['tartaruga', 14], ['voa', 70]]) IB[k] = inst(geoB[k], n);
  const asaG = (() => { const p = [], ix = [], n = [], f = [[0, .17, -.17], [.45, .15, -.17], [.8, .07, -.15], [1, -.04, -.11]]; for (const [z, a, b] of f) { p.push(a, 0, z, b, 0, z); n.push(0, 1, 0, 0, 1, 0); } for (let i = 0; i < 3; i++) { const o = i * 2; ix.push(o, o + 1, o + 3, o, o + 3, o + 2); } const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(p, 3)); q.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); q.setIndex(ix); return uso(q); })();
  const asas = inst(asaG, 220, uso(new T.MeshLambertMaterial({ color: '#ffffff', side: T.DoubleSide })), true);
  const tE = uso(textura(tela(128, 128, c => { c.strokeStyle = 'rgba(232,244,246,.8)'; c.lineCap = 'round'; for (let k = 0; k < 4; k++) { c.lineWidth = 3.5 - k * .6; c.globalAlpha = .75 - k * .16; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(112 - k * 17, 64); c.quadraticCurveTo(70 - k * 15, 64 + s * 16, 20 - k * 4, 64 + s * (34 + k * 5)); c.stroke(); } } })));
  const esteira = inst(uso(new T.PlaneGeometry(2.1, 1.5).rotateX(-Math.PI / 2)), 60, uso(new T.MeshBasicMaterial({ map: tE, transparent: true, opacity: .5, depthWrite: false })), false);
  const poeI = (o, x, y, z, ry, e, cor, rz = 0) => { if (o.count >= o.instanceMatrix.count) return; Q.setFromAxisAngle(UP, ry); if (rz) Q.multiply(Q2.setFromAxisAngle(EZ, rz)); M.compose(V1.set(x, y, z), Q, V2.set(e, e, e)); o.setMatrixAt(o.count, M); o.setColorAt(o.count, cor || COR.set('#ffffff')); o.count++; };
  // par de asas presas ao corpo, batendo no ângulo `b`
  const asa2 = (x, y, z, ry, rz, env, b, cor, lg = .9) => { for (const s of [1, -1]) { if (asas.count >= asas.instanceMatrix.count) return; Q.setFromAxisAngle(UP, ry); if (rz) Q.multiply(Q2.setFromAxisAngle(EZ, rz)); Q.multiply(Q2.setFromAxisAngle(EX, -b * s)); M.compose(V1.set(x, y, z), Q, V2.set(env * lg, env, env * s)); asas.setMatrixAt(asas.count, M); asas.setColorAt(asas.count, cor); asas.count++; } };
  const PR = C('#1b1d20'), BR = C('#ffffff'), MR = C('#8a6a46'), CZ = C('#b9b6ac'), corDe = { mato: PR, real: CZ, femea: MR, ganso: BR, filhote: C('#f0cf4a') };
  // patos no lago: cada um dá voltas calmas num pedaço de água que cabe no contorno
  const vaga = []; for (let t = 0; t < 900 && vaga.length < 60; t++) { const x = -665 + r() * 170, y = 255 + r() * 190; if (naAgua(x, y)) { const d = dLago(x, y); if (d > 2.6) vaga.push([x, y, Math.min(d - 1.2, 2 + r() * 9)]); } }
  const nada = []; ['mato', 'real', 'femea', 'mato', 'ganso', 'femea', 'galinha', 'real', 'mato', 'femea'].forEach((t, k) => { for (let n = 0; n < (leve ? 1 : 3); n++) { const v = vaga[(k * 3 + n * 11) % vaga.length]; nada.push({ t, x: v[0], y: v[1], R: v[2], f: r() * 6.28, v: (r() < .5 ? -1 : 1) * (.22 + r() * .22), e: 1.25 + r() * .25, nin: t === 'femea' && n < 2 ? 5 : 0 }); } });
  // bandos na margem: descansam na grama e levantam voo quando um kart chega perto
  const bandos = []; for (const [s, sd, n] of [[104, -1, 6], [128, -1, 6], [152, -1, 7], [176, -1, 6], [200, -1, 5], [56, -1, 6]]) { const q0 = ptAt(s, 0), b = { s, x: q0[0], y: q0[1], t: -1, a: [] }; for (let k = 0; k < n; k++) { const ss = s + (r() - .5) * 11, i = idxOf(ss), q = ptAt(ss, sd * (G.WLA[i] + .75 + r() * 1.6)), ag = naAgua(q[0], q[1]), d = vaga[(bandos.length * 9 + k * 5) % vaga.length]; b.a.push({ t: ['mato', 'femea', 'mato', 'real', 'ganso', 'mato', 'femea'][(k + bandos.length) % 7], x: q[0], y: q[1], h: ag ? NA : Math.max(NA, alt(q[0], q[1])) + .05, ag, ry: r() * 6.28, at: r() * .5, dx: d[0], dy: d[1], f: r() * 6.28, e: 1.3 + r() * .2, alto: 3.5 + r() * 2.5 }); } bandos.push(b); }
  // troncos no lago com tartarugas ao sol e biguás de asas abertas
  const troncos = []; { const m = new Malha(); for (const [s, d] of [[120, 12], [165, 14], [205, 13]]) { let q = ptAt(s, -d); for (let k = 0; k < 8 && !naAgua(q[0], q[1]); k++) q = ptAt(s, -d - k * 1.2); if (!naAgua(q[0], q[1])) continue; const a = r() * 3; for (let k = 0; k < 6; k++) m.box(q[0] + Math.cos(a) * (k - 2.5) * .62, NA + .05 + k * .03, q[1] + Math.sin(a) * (k - 2.5) * .62, .33, .15 - k * .008, .16 - k * .008, -a, C(k & 1 ? '#5a4531' : '#4c3a29')); troncos.push([q[0], q[1], a]); } poeMalha(m); }
  const garcas = [[IL[0] + 4, IL[1] + 2, 1], [IL[0] - 5, IL[1] - 3, 2.6], [-640, 300, -1]].map(([x, y, a]) => [x, y, a]);
  // aves em voo: garças em roda sobre o lago, biguás em V, caturritas atravessando a mata
  const roda6 = []; for (let k = 0; k < 5; k++) roda6.push({ R: 20 + k * 7, h: 15 + k * 2.6, v: (k & 1 ? -1 : 1) * (.16 + r() * .06), f: k * 1.3, x: CX + (r() - .5) * 20, y: CY + (r() - .5) * 30 });
  const borb = []; for (let k = 0; k < (leve ? 8 : 22); k++) { const s = (k / 22) * L, i = idxOf(s), sd = k & 1 ? 1 : -1, q = ptAt(s, sd * (HWA[i] + 2 + r() * 2)); borb.push([q[0], alt(q[0], q[1]) + .9, q[1], r() * 6, C(['#ff9a1f', '#ffffff', '#ffe34a', '#4aa8ff'][k & 3])]); }

  // ---------- nuvens de algodão ----------
  const ceu = new T.Group(), TN = [0, 1, 2, 3, 4, 5].map(k => uso(new T.MeshBasicMaterial({ map: uso(textura(pintaNuvem(k))), transparent: true, depthWrite: false, fog: false, side: T.DoubleSide }))), quadrado = uso(new T.PlaneGeometry(1, 1)); g.add(ceu);
  for (let k = 0; k < 24; k++) { const baixa = k < 14, az = (baixa ? k / 14 : (k - 14) / 10) * 6.2832 + (r() - .5) * .25, el = baixa ? .05 + r() * .08 : .22 + r() * .3, w = baixa ? 1500 + r() * 1300 : 2000 + r() * 1500, m = new T.Mesh(quadrado, TN[k % 6]), R = 9000; m.position.set(Math.cos(az) * R * Math.cos(el), Math.sin(el) * R + w * .2, Math.sin(az) * R * Math.cos(el)); m.scale.set(k & 1 ? w : -w, w * .547, 1); m.lookAt(0, 0, 0); m.renderOrder = -4; ceu.add(m); }

  // ---------- gente passeando: caminha sem parar pelas trilhas que a corrida NÃO usa, com carrinho de bebê, cachorro na guia ou correndo ----------
  const GEO2 = { carrinho: uso(bicho([['e', 0, .62, 0, .36, .2, .24, '#ffffff'], ['e', -.16, .86, 0, .25, .2, .25, '#d9d9d9'], ['e', .1, .5, 0, .3, .05, .2, '#3c4046'], ['e', .3, .13, .22, .13, .13, .04, '#1d1f22'], ['e', .3, .13, -.22, .13, .13, .04, '#1d1f22'], ['e', -.3, .13, .22, .13, .13, .04, '#1d1f22'], ['e', -.3, .13, -.22, .13, .13, .04, '#1d1f22'], ['e', -.5, .95, 0, .03, .03, .24, '#2a2c30'], ['e', -.38, .72, .2, .16, .02, .02, '#2a2c30', -1.1], ['e', -.38, .72, -.2, .16, .02, .02, '#2a2c30', -1.1], ['e', .05, .68, 0, .1, .09, .1, '#f0c9a8']])),
    cao: uso(bicho([['e', 0, .36, 0, .3, .13, .12, '#ffffff'], ['e', .3, .5, 0, .11, .1, .09, '#ffffff'], ['c', .44, .47, 0, .04, .07, .045, '#e9e9e9', -1.57], ['e', .3, .6, .07, .03, .06, .02, '#cfcfcf'], ['e', .3, .6, -.07, .03, .06, .02, '#cfcfcf'], ['c', -.36, .46, 0, .03, .13, .03, '#ffffff', .8], ['e', .2, .14, .08, .035, .15, .035, '#ededed'], ['e', .2, .14, -.08, .035, .15, .035, '#ededed'], ['e', -.2, .14, .08, .035, .15, .035, '#ededed'], ['e', -.2, .14, -.08, .035, .15, .035, '#ededed'], ['e', .49, .5, 0, .02, .02, .02, '#111111']])) };
  const IC = inst(GEO2.carrinho, 24), ID = inst(GEO2.cao, 40), IG = inst(uso(new T.BoxGeometry(1, 1, 1)), 40, uso(new T.MeshBasicMaterial({ color: '#30261c' })), false), IJ = inst(uso(new T.SphereGeometry(1, 6, 5)), 70, uso(new T.MeshBasicMaterial({ color: '#eef7fa', transparent: true, opacity: .75, depthWrite: false })), false), extras = [IC, ID, IG, IJ];
  const fio = (a, b) => { if (IG.count >= IG.instanceMatrix.count) return; V1.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = V1.length(); Q.setFromUnitVectors(EX, V1.normalize()); M.compose(V2.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), Q, V1.set(l, .014, .014)); IG.setMatrixAt(IG.count++, M); };
  // caminhos de passeio: cada trilha do mapa vira pedaços que ficam longe da pista, da água e dos prédios
  const ROTAS = []; { const linhas = [...TRI, SUL, ...[[[-690, 453], [-640, 446], [-600, 440]], [[-500, 448], [-440, 436], [-380, 424], [-330, 412]], [[-476, 440], [-400, 426], [-340, 412]]]];
    for (const ln of linhas) { let run = []; const fecha = () => { if (run.length > 12) { let c = 0; const q = run.map((p, i) => { if (i) c += Math.hypot(p[0] - run[i - 1][0], p[1] - run[i - 1][1]); return [p[0], p[1], c]; }); ROTAS.push({ q, L: c }); } run = []; };
      for (const [x, y] of passa(ln, 1.5)) { if (naFaixa(x, y, 2.2) || naAgua(x, y) || dLago(x, y) < .8 || dArr(x, y) < 1.6 || PLN.corpo(x, y, 1) || dentro(GIN, x, y)) fecha(); else run.push([x, y]); } fecha(); } }
  const emRota = (R, s) => { const q = R.q; let a = 0, b = q.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (q[m][2] <= s) a = m; else b = m; } const k = (s - q[a][2]) / Math.max(.01, q[b][2] - q[a][2]); return [q[a][0] + (q[b][0] - q[a][0]) * k, q[a][1] + (q[b][1] - q[a][1]) * k, q[b][0] - q[a][0], q[b][1] - q[a][1]]; };
  const CAES = ['#8a5a32', '#1c1c1e', '#f1ede4', '#c89a52', '#6a6a6a', '#b06a3a'].map(C), CARR = ['#d8342c', '#2f6fb8', '#3c4046', '#3aa357', '#d8409a', '#f2b31c'].map(C);
  const andantes = []; { const tot = ROTAS.reduce((a, R) => a + R.L, 0), n = Math.min(leve ? 26 : 64, Math.round(tot / 9)); let k = 0; const adultos = []; for (let i = 0; adultos.length < 80 && i < 900; i++) { const ap = aparencia(6000 + i, 'fan', false); if (ap.alt > .88) adultos.push(ap); } const criancas = []; for (let i = 0; criancas.length < 14 && i < 900; i++) { const ap = aparencia(7000 + i, 'fan', false); if (ap.alt < .85) criancas.push(ap); }
    for (const R of ROTAS) { const m = Math.max(R.L > 30 ? 1 : 0, Math.round(n * R.L / Math.max(1, tot))); for (let j = 0; j < m; j++) { const q = r(), tipo = q < .2 ? 'carrinho' : q < .45 ? 'cao' : q < .6 ? 'corre' : q < .72 ? 'crianca' : q < .86 ? 'par' : 'so'; andantes.push({ R, s: r() * R.L, d: r() < .5 ? 1 : -1, v: tipo === 'corre' ? 2.6 + r() * .9 : tipo === 'carrinho' ? .85 + r() * .25 : 1 + r() * .45, tipo, ap: adultos[k % adultos.length], ap2: tipo === 'crianca' ? criancas[k % Math.max(1, criancas.length)] || adultos[(k + 7) % adultos.length] : adultos[(k * 3 + 11) % adultos.length], cor: tipo === 'cao' ? CAES[k % 6] : CARR[k % 6], lado: r() < .5 ? 1 : -1, f: r() * 6.28 }); k++; } } }
  // cachorros soltos correndo em roda no gramado, com o dono olhando
  const soltos = [[-318, 436, 5.5], [-585, 432, 3.6], [-446, 442, 4.5]].filter(([x, y, R]) => !naFaixa(x, y, R + 2) && !naAgua(x, y) && dLago(x, y) > R + 1).map(([x, y, R], k) => ({ x, y, R, v: (k & 1 ? -1 : 1) * (2.4 + k * .4), f: k * 2, cor: CAES[(k * 2 + 1) % 6] }));
  soltos.forEach((d, k) => povo.push([aparencia(5800 + k * 19, 'fan', false), d.x + d.R + 1.6, alt(d.x + d.R + 1.6, d.y), d.y, -Math.PI / 2, k & 1 ? POSE.palma : POSE.aceno]));
  const jatos = [[0, 0, 6.2, 0], ...[0, 1, 2, 3, 4, 5].map(k => [Math.cos(k * 1.047), Math.sin(k * 1.047), 3.1, 2.6])];
  const passeio = (t, dt, cam, poe) => {
    for (const a of andantes) { a.s += a.d * a.v * dt; if (a.s > a.R.L - .3) { a.s = a.R.L - .3; a.d = -1; } else if (a.s < .3) { a.s = .3; a.d = 1; }
      const [x, y, dx, dy] = emRota(a.R, a.s), l = Math.hypot(dx, dy) || 1, ux = dx / l * a.d, uy = dy / l * a.d, nx = -uy * a.lado, ny = ux * a.lado, h = alt(x, y), gi = Math.atan2(ux, uy), ry = -Math.atan2(uy, ux);
      if (Math.hypot(cam.x - x, cam.y - y) > 210) continue;
      poe(a.ap, x, h, y, gi, a.tipo === 'corre' ? POSE.corre : POSE.anda, a.ap.fase);
      if (a.tipo === 'carrinho') { const X = x + ux * .78, Y = y + uy * .78; poeI(IC, X, alt(X, Y), Y, ry, 1, a.cor); }
      else if (a.tipo === 'cao') { const b = .12 * Math.sin(t * 9 + a.f), X = x + ux * (1.25 + b) + nx * .55, Y = y + uy * (1.25 + b) + ny * .55, H = alt(X, Y); poeI(ID, X, H + .025 * Math.abs(Math.sin(t * 11 + a.f)), Y, ry, .95, a.cor, .05 * Math.sin(t * 11 + a.f)); fio([x + nx * .28 + ux * .15, h + .92 * a.ap.alt, y + ny * .28 + uy * .15], [X + ux * .2, H + .5, Y + uy * .2]); }
      else if (a.tipo === 'crianca' || a.tipo === 'par') { const X = x + nx * .62 - ux * .1, Y = y + ny * .62 - uy * .1; poe(a.ap2, X, alt(X, Y), Y, gi, POSE.anda, a.ap2.fase); } }
    for (const d of soltos) { const a = d.f + t * d.v / d.R, x = d.x + Math.cos(a) * d.R, y = d.y + Math.sin(a) * d.R, s = Math.sign(d.v); poeI(ID, x, alt(x, y) + .06 * Math.abs(Math.sin(t * 14)), y, -Math.atan2(Math.cos(a) * s, -Math.sin(a) * s), 1, d.cor, .1 * Math.sin(t * 14)); }
    // chafariz: um jato alto no meio e seis em coroa
    if (Math.hypot(cam.x - CX, cam.y - CY) < 260) jatos.forEach(([ux, uy, H, al], j) => { for (let k = 0; k < 10; k++) { const u = ((t * .55 + k / 10 + j * .137) % 1), x = CX + ux * al * u, y = CY + uy * al * u, h = NA + .2 + H * 4 * u * (1 - u); poeI(IJ, x, h, y, 0, .07 + .09 * u); } });
  };

  const ENG = () => window.LBKENG, lp = (a, b, k) => a + (b - a) * k;
  const info = { arvores: na, patos: nada.length + bandos.reduce((a, b) => a + b.a.length, 0), bandos: bandos.length };
  return { g, info, bandos,
    quadro(G, dt, cam, poe) { const t = relogio.value; if (G.paused) dt = 0;
      ceu.position.set(cam.x, 0, cam.y); ceu.rotation.y = (t % 3600) * .0005;
      for (const o of raios) { o.rotation.y = Math.atan2(cam.x - o.position.x, cam.y - o.position.z); o.rotation.z = 0; } mR.opacity = .13 + .04 * Math.sin(t * .6);
      for (const k in IB) IB[k].count = 0; asas.count = esteira.count = 0; for (const o of extras) o.count = 0;
      for (const d of nada) { const a = d.f + t * d.v / Math.max(1.4, d.R) * 2, R = d.R * (.85 + .15 * Math.sin(a * 2 + d.f)), x = d.x + Math.cos(a) * R, y = d.y + Math.sin(a) * R, s = Math.sign(d.v), ry = -Math.atan2(Math.cos(a) * s, -Math.sin(a) * s), mer = d.t !== 'ganso' && (t * .11 + d.f) % 1 > .93; poeI(IB[d.t], x, NA + .015 * Math.sin(t * 2 + d.f), y, ry, d.e, 0, mer ? -.9 : 0); poeI(esteira, x - Math.cos(ry) * .75, NA + .02, y + Math.sin(ry) * .75, ry, .9 * d.e);
        for (let k = 0; k < d.nin; k++) { const b = a - s * (1 + k * .42) / Math.max(1.6, R), X = d.x + Math.cos(b) * R, Y = d.y + Math.sin(b) * R; poeI(IB.filhote, X, NA + .01, Y, -Math.atan2(Math.cos(b) * s, -Math.sin(b) * s), 1.25); } }
      const corre = G.state === 'race' || G.state === 'done';
      for (const b of bandos) { if (b.t < 0 && corre && G.KARTS.some(k => { const u = k.x - b.x, v = k.y - b.y; return u * u + v * v < 21 * 21 && Math.abs(k.v) > 2; })) { b.t = 0; const pl = G.PL; if (pl && Math.hypot(pl.x - b.x, pl.y - b.y) < 55 && ENG()) ENG().voo++; }
        if (b.t >= 0) { b.t += dt; if (b.t > 14 && !G.KARTS.some(k => Math.hypot(k.x - b.x, k.y - b.y) < 70) && Math.hypot(cam.x - b.x, cam.y - b.y) > 70) b.t = -1; } // volta para a grama quando ninguém está olhando
        for (const d of b.a) { const u = b.t < 0 ? -1 : b.t - d.at; if (u < 0) { const bica = !d.ag && (t * .17 + d.f) % 1 > .8; poeI(IB[d.t], d.x + (b.t < 0 ? 0 : 0), d.h + (d.ag ? 0 : .04), d.y, d.ry + .35 * Math.sin(t * .4 + d.f), d.e, 0, bica ? -.35 : 0); continue; }
          const T3 = 2.5, k = Math.min(1, u / T3), ry = -Math.atan2(d.dy - d.y, d.dx - d.x); if (k < 1) { const e = k * k * (1.6 - .6 * k), x = lp(d.x, d.dx, e), y = lp(d.y, d.dy, e), h = lp(d.h, NA + .1, k) + d.alto * Math.sin(Math.PI * Math.pow(k, .6)), rz = .55 * Math.cos(Math.PI * Math.pow(k, .6)); poeI(IB.voa, x, h, y, ry, d.e * 1.05, corDe[d.t], rz); asa2(x, h + .04, y, ry, rz, d.e * .85, .15 + .85 * Math.sin(t * 24 + d.f), corDe[d.t]); }
          else { const a = d.f + t * .25; poeI(IB[d.t], d.dx + Math.cos(a) * .8, NA, d.dy + Math.sin(a) * .8, -Math.atan2(Math.cos(a), -Math.sin(a)), d.e); } } }
      troncos.forEach(([x, y, a], n) => { for (let k = 0; k < 3; k++) poeI(IB.tartaruga, x + Math.cos(a) * (k - 1.6) * .7, NA + .17 + k * .03, y + Math.sin(a) * (k - 1.6) * .7, k * 2.1 + n, 1.15 + k * .12); if (n % 2 === 0) { const X = x + Math.cos(a) * 1.3, Y = y + Math.sin(a) * 1.3, ry = n * 1.9 + .2 * Math.sin(t * .3 + n); poeI(IB.bigua, X, NA + .2, Y, ry, 1.15); asa2(X, NA + .78, Y, ry, 1.1, .78, .25 + .06 * Math.sin(t * 1.3 + n), PR, 1.1); } });
      garcas.forEach(([x, y, a], n) => poeI(IB.garca, x, naAgua(x, y) ? NA - .1 : alt(x, y), y, a + .15 * Math.sin(t * .35 + n), 1.05));
      for (const d of roda6) { const a = d.f + t * d.v, s = Math.sign(d.v), x = d.x + Math.cos(a) * d.R, y = d.y + Math.sin(a) * d.R, h = NA + d.h + Math.sin(t * .4 + d.f) * 1.4, ry = -Math.atan2(Math.cos(a) * s, -Math.sin(a) * s), pl = Math.sin(t * .5 + d.f * 2) > .2; poeI(IB.voa, x, h, y, ry, 1.5, BR); asa2(x, h + .05, y, ry, 0, 1.5, pl ? .12 : .1 + .5 * Math.sin(t * 5.5 + d.f), BR, 1.5); }
      { const c = 46, u = (t % c) / c, X = lp(-720, -330, u), Y = lp(230, 540, u), ry = -Math.atan2(310, 390); for (let k = 0; k < 9; k++) { const l = (k + 1) >> 1, s = k & 1 ? 1 : -1, x = X + l * 1.5 - s * l * 1.15, y = Y - l * 1.9 - s * l * .95, h = NA + 27 + Math.sin(t + k) * .3; poeI(IB.voa, x, h, y, ry, 1.35, PR); asa2(x, h, y, ry, 0, 1.25, .1 + .6 * Math.sin(t * 9 + k), PR); } }
      { const c = 19, u = (t % c) / c, v = Math.floor(t / c) % 2, X = v ? lp(-380, -660, u) : lp(-690, -420, u), Y = v ? lp(250, 390, u) : lp(430, 290, u), ry = -Math.atan2(v ? 140 : -140, v ? -280 : 270), cr = C('#58b044'); for (let k = 0; k < 8; k++) { const x = X + Math.sin(k * 2.4) * 3.4, y = Y + Math.cos(k * 1.7) * 3.2, h = NA + 17 + Math.sin(k * 3 + t) * 1.2; poeI(IB.voa, x, h, y, ry, .62, cr); asa2(x, h, y, ry, 0, .6, .2 + .9 * Math.sin(t * 20 + k * 2), cr); } }
      for (const [x, h, y, f, c] of borb) { const X = x + Math.sin(t * .7 + f) * 1.1, Y = y + Math.cos(t * .53 + f * 2) * 1.1; asa2(X, h + .35 * Math.sin(t * 1.9 + f), Y, t * .4 + f, 0, .11, .5 + .8 * Math.sin(t * 13 + f), c, 2.2); }
      passeio(t, dt, cam, poe);
      for (const o of [...Object.values(IB), asas, esteira, ...extras]) { o.visible = o.count > 0; o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; }
      povo.forEach((p, i) => poe(p[0], p[1], p[2], p[3], p[4], p[5], (i * .37) % 1)); },
    dispose() { for (const o of lixo) o.dispose(); g.traverse(o => { if (o.isInstancedMesh) o.dispose(); }); } };
}
