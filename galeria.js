// Pista 24, "Lajeado Subterrâneo": o cenário próprio da pista, por cima da base de pista abaixo do chão (tubo.js).
//   - a obra da galeria em cima da boca do túnel 1: escavadeira, grua, caminhão, pilha de tubos, operários, barreiras e cartazes;
//   - cerca nas beiras das valas (tela laranja na obra, gradil nas outras) e em cima de cada boca;
//   - placa com o nome de cada túnel na testa da boca de entrada;
//   - dentro dos túneis: ramais fechados (grade, tampa com volante, tábuas), canos que despejam água, tubulação e cabos
//     correndo pela parede e, no túnel em obras, os arcos de escoramento.
// Tudo aqui é INVENTADO: não existe galeria, adutora nem obra assim debaixo dessas ruas.
import * as T from './three.module.min.js';
import { Malha, C, tela, textura, sorteio } from './malha.js';
import { Gente, aparencia, POSE } from './pessoas.js';
import { Peca, escavadeira, cacamba, grua } from './canteiro.js';

const LETRA = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif';
const placa = (l1, l2, fundo, letra) => tela(512, 128, (c, w, h) => { c.fillStyle = fundo; c.fillRect(0, 0, w, h); c.strokeStyle = letra; c.lineWidth = 6; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = letra; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${l2 ? 58 : 70}px ${LETRA}`; c.fillText(l1, w / 2, l2 ? 46 : 66, w - 40); if (l2) { c.font = `600 30px ${LETRA}`; c.fillText(l2, w / 2, 96, w - 40); } });

export function montaGaleria(G, tempo) {
  const { L, N, DS, HWA, WLA, WRA, ptAt, elv, hmp, CIR } = G, GA = CIR.galeria, TR = CIR.tubo.tr, g = new T.Group(), lixo = [], uso = o => { lixo.push(o); return o; }, rnd = sorteio(2407);
  const chao = s => elv(s) - hmp(s), prof = s => -hmp(s), pt = (s, d, h) => { const q = ptAt(s, d); return [q[0], elv(s) + h, q[1]]; };
  const larg = (o, i) => (o.r || Math.max(WLA[i], WRA[i])) + (o.folga || 0), idx = s => ((Math.floor(s / DS) % N) + N) % N;
  const ref = (s, d) => { const a = ptAt(s - .5, d), b = ptAt(s + .5, d), p = ptAt(s, d), tx = b[0] - a[0], tz = b[1] - a[1], l = Math.hypot(tx, tz) || 1; return { x: p[0], z: p[1], tx: tx / l, tz: tz / l, r: Math.atan2(-tz, tx) }; };
  const valas = TR.filter(q => q[2].aberto), tuneis = TR.filter(q => !q[2].aberto), [T1, T2, T3] = tuneis;
  const AM = C('#f0ab12'), PR = C('#1d1f23'), CZ = C('#4a4e55'), LJ = C('#ee5a14'), BR = C('#eceae4'), CO = C('#a8a59d'), CO2 = C('#8b8880'), TE = C('#80502f'), TE2 = C('#9a6540'), AZ = C('#2b5f9e');
  const malha = (m, mat, sombra) => { if (!m.k) return null; const o = new T.Mesh(uso(m.geo()), mat); if (sombra) o.castShadow = true; o.receiveShadow = !!sombra; g.add(o); return o; };

  // ---------- cercas: tela laranja de obra e gradil de aço, em tira com transparência ----------
  const tTela = uso(textura(tela(128, 64, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#f26a12'; c.lineWidth = 2.4; for (let k = -h; k < w + h; k += 9) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k + h, h); c.stroke(); c.beginPath(); c.moveTo(k + h, 0); c.lineTo(k, h); c.stroke(); } c.fillStyle = '#f26a12'; c.fillRect(0, 0, w, 5); c.fillRect(0, h - 5, w, 5); c.fillStyle = '#5a3a1c'; c.fillRect(0, 0, 6, h); }), 1));
  const tGrade = uso(textura(tela(128, 64, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#9aa1a8'; c.fillRect(0, 0, w, 6); c.fillRect(0, 30, w, 4); c.fillRect(0, h - 5, w, 5); for (let x = 0; x < w; x += 16) c.fillRect(x, 0, 3, h); c.fillStyle = '#6c737a'; c.fillRect(0, 0, 7, h); }), 1));
  const mTela = uso(new T.MeshLambertMaterial({ map: tTela, alphaTest: .4, side: T.DoubleSide })), mGrade = uso(new T.MeshLambertMaterial({ map: tGrade, alphaTest: .4, side: T.DoubleSide }));
  {
    const la = new Malha(), gr = new Malha(), BC = C('#ffffff'), AC = 1.05;
    valas.forEach((q, n) => {
      const m = n < 2 ? la : gr;
      for (let i = idx(q[0]); i * DS < q[1]; i++) {
        const s0 = i * DS, s1 = s0 + DS, d0 = prof(s0), d1 = prof(s1); if (d0 < .55 || d1 < .55) continue;
        const a0 = larg(q[2], i) + .2, a1 = larg(q[2], (i + 1) % N) + .2, h0 = d0 + Math.min(1, d0 * 1.4), h1 = d1 + Math.min(1, d1 * 1.4);
        for (const sd of [-1, 1]) m.quad(pt(s0, sd * a0, h0), pt(s1, sd * a1, h1), pt(s1, sd * a1, h1 + AC), pt(s0, sd * a0, h0 + AC), BC, [s0 / 2, 0, s1 / 2, 0, s1 / 2, 1, s0 / 2, 1]);
      }
    });
    // em cima de cada boca: a rua de cima não pode cair na vala
    tuneis.forEach((q, n) => { for (const [s, dir] of [[q[0], -1], [q[1], 1]]) { const i = idx(s), a = larg(q[2], i) + .4, d = prof(s), h = d + Math.min(1, d * 1.4), m = n === 0 ? la : gr; m.quad(pt(s + dir * .15, -a, h), pt(s + dir * .15, a, h), pt(s + dir * .15, a, h + AC), pt(s + dir * .15, -a, h + AC), BC, [0, 0, a, 0, a, 1, 0, 1]); } });
    malha(la, mTela); malha(gr, mGrade);
  }

  // ---------- placa com o nome do túnel na testa de cada boca de entrada ----------
  [[T1, 'OBRA DA GALERIA', 'GALERIA DA BENJAMIN · TRECHO EM OBRAS', '#f07a12', '#17181b'], [T2, 'ADUTORA DA BENTO', 'ÁGUA NA PISTA · SIGA EM FRENTE', '#1f5f9e', '#f2f4f6'], [T3, 'TUBOS DA KARNAL', 'GALERIA DE SERVIÇO', '#1f6a45', '#f2f4f6']].forEach(([q, l1, l2, fu, le]) => {
    const s = q[0] - .08, h = (q[2].h || 5) + .28, w = 3.4, a = 1.25, m = new Malha(), tx = uso(textura(placa(l1, l2, fu, le)));
    m.quad(pt(s, -w, h), pt(s, w, h), pt(s, w, h + a), pt(s, -w, h + a), C('#ffffff'), [0, 0, 1, 0, 1, 1, 0, 1]); malha(m, uso(new T.MeshLambertMaterial({ map: tx, side: T.DoubleSide })));
  });

  // ---------- dentro dos túneis ----------
  const LAMP = 14, lum = s => { const f = ((s % LAMP) + LAMP) % LAMP, dl = Math.min(f, LAMP - f); return .5 + .42 * Math.exp(-dl * dl / 16); }, tin = (c, k) => ({ r: c.r * k, g: c.g * k, b: c.b * k });
  const fx = new Malha(), jor = new Malha(), esp = new Malha();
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
  const bandeja = (q, sd, y, de, ate) => { for (let i = idx(de); i * DS < ate; i++) { const s0 = i * DS, s1 = s0 + DS, x = parede(q, y), k = lum(s0); fx.quad(pt(s0, sd * (x - .05), y), pt(s1, sd * (x - .05), y), pt(s1, sd * (x - .5), y), pt(s0, sd * (x - .5), y), tin(CZ, k)); for (const [w, c] of [[.16, PR], [.28, C('#2c4f86')], [.4, PR]]) fx.quad(pt(s0, sd * (x - w), y + .01), pt(s1, sd * (x - w), y + .01), pt(s1, sd * (x - w - .07), y + .07), pt(s0, sd * (x - w - .07), y + .07), tin(c, k * 1.2)); } };
  const arco = (q, s) => { const a = (q[2].r || 5.6) * .975, h = (q[2].h || 5) * .975, NS = 12, k = lum(s), c1 = tin(AM, k), c2 = tin(AM, k * .7); for (let j = 0; j < NS; j++) { const t0 = Math.PI * j / NS, t1 = Math.PI * (j + 1) / NS, P = (u, t, e) => pt(s + u, a * e * Math.cos(t), h * e * Math.sin(t)); fx.quad(P(-.16, t0, 1), P(.16, t0, 1), P(.16, t1, 1), P(-.16, t1, 1), c1); for (const u of [-.16, .16]) fx.quad(P(u, t0, 1), P(u, t1, 1), P(u, t1, 1.03), P(u, t0, 1.03), c2); } };
  // túnel 1, em obras: arcos de escoramento, ramais quase todos fechados com tábuas, cabos provisórios
  for (let s = T1[0] + 9; s < T1[1] - 6; s += 14) arco(T1, s);
  for (let s = T1[0] + 16, n = 0; s < T1[1] - 12; s += 21, n++) { ramal(T1, s, n % 2 ? 1 : -1, n % 3 === 1 ? 0 : 2); if (n % 3 === 2) despejo(T1, s + 9, n % 2 ? -1 : 1); }
  bandeja(T1, -1, 3.9, T1[0] + 2, T1[1] - 2);
  // túnel 2, a adutora: canos despejando dos dois lados, grades e a tubulação azul
  for (let s = T2[0] + 12, n = 0; s < T2[1] - 8; s += 11, n++) { const sd = n % 2 ? 1 : -1; if (n % 4 === 3) ramal(T2, s, sd, rnd() < .5 ? 0 : 1); else despejo(T2, s, sd); }
  corre(T2, 1, 3.6, .2, C('#2b6fb8'), T2[0] + 2, T2[1] - 2); corre(T2, -1, 3.75, .15, C('#c9a227'), T2[0] + 2, T2[1] - 2);
  // túnel 3, a galeria de serviço: fileira de tampas com volante, tubos verdes e amarelos e as bandejas de cabos
  for (let s = T3[0] + 14, n = 0; s < T3[1] - 10; s += 18, n++) { ramal(T3, s, n % 2 ? 1 : -1, n % 4 === 2 ? 0 : 1); if (n % 4 === 1) despejo(T3, s + 8, n % 2 ? -1 : 1); }
  corre(T3, -1, 3.5, .26, C('#2f8a57'), T3[0] + 2, T3[1] - 2); corre(T3, -1, 4.05, .13, C('#d9b01e'), T3[0] + 2, T3[1] - 2); corre(T3, 1, 3.7, .18, C('#b23a2a'), T3[0] + 2, T3[1] - 2); bandeja(T3, 1, 4.25, T3[0] + 2, T3[1] - 2);
  const tJorro = uso(textura(tela(64, 128, (c, w, h) => { c.clearRect(0, 0, w, h); const r = sorteio(8); const gx = c.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, 'rgba(190,225,240,0)'); gx.addColorStop(.25, 'rgba(190,225,240,.75)'); gx.addColorStop(.75, 'rgba(190,225,240,.75)'); gx.addColorStop(1, 'rgba(190,225,240,0)'); c.fillStyle = gx; c.fillRect(0, 0, w, h); for (let k = 0; k < 70; k++) { c.fillStyle = `rgba(255,255,255,${.25 + r() * .5})`; c.fillRect(8 + r() * (w - 16), r() * h, 1.5 + r() * 2.5, 8 + r() * 26); } }), 1));
  const tEsp = uso(textura(tela(64, 64, (c, w) => { c.clearRect(0, 0, w, w); const r = sorteio(4), gr = c.createRadialGradient(w / 2, w * .3, 1, w / 2, w * .3, w * .48); gr.addColorStop(0, 'rgba(255,255,255,.85)'); gr.addColorStop(.5, 'rgba(225,240,248,.4)'); gr.addColorStop(1, 'rgba(225,240,248,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, w); for (let k = 0; k < 40; k++) { c.fillStyle = `rgba(255,255,255,${.3 + r() * .5})`; c.beginPath(); c.arc(w * .2 + r() * w * .6, r() * w * .6, 1 + r() * 2, 0, 7); c.fill(); } })));
  malha(fx, uso(new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })));
  { const a = malha(jor, uso(new T.MeshBasicMaterial({ map: tJorro, transparent: true, depthWrite: false, side: T.DoubleSide }))); if (a) a.renderOrder = 4; const b = malha(esp, uso(new T.MeshBasicMaterial({ map: tEsp, transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }))); if (b) b.renderOrder = 5; }

  // ---------- a obra, na rua de cima do túnel 1 (a rua está fechada para a obra) ----------
  const mat = uso(new T.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: .12 })), ob = new Peca(), maq = [], op = [], c0 = T1[0];
  const poe = (s, d, rot) => { const p = ref(s, d); ob.em(p.x, chao(s), p.z, p.r + (rot || 0)); return p; };
  const maquina = (o, s, d, rot, fase) => { const p = ref(s, d); o.g.position.set(p.x, chao(s), p.z); o.g.rotation.y = p.r + rot; g.add(o.g); maq.push({ o, fase }); o.passo(fase); };
  const roupa = (id, k) => { const a = aparencia(id, 'fren', false); return { ...a, c: [a.c[0], [0xff6a12, 0xc7e61a, 0xff6a12, 0x2f5f9a][k % 4], 0x2c3550, a.c[3]], o: [.86, .08, 0, 2] }; };
  const oper = (s, d, fx2, fz2, pose) => { const p = ref(s, d), ux = p.tx * fx2 - p.tz * fz2, uz = p.tz * fx2 + p.tx * fz2, ap = roupa(2400 + op.length * 13, op.length), y = chao(s); op.push({ x: p.x, y, z: p.z, g: Math.atan2(ux, uz), pose, ap });
    ob.em(p.x, y, p.z, 0); ob.cx(0, 1.7 * ap.alt, 0, .115, .04, .115, op.length % 3 ? AM : BR); ob.cx(Math.sin(Math.atan2(ux, uz)) * .08, 1.672 * ap.alt, Math.cos(Math.atan2(ux, uz)) * .08, .1, .012, .1, op.length % 3 ? AM : BR); };
  maquina(escavadeira(mat), c0 + 7.5, 1.6, Math.PI, 0);                       // de frente para a vala, cavando em cima da boca
  maquina(cacamba(mat), c0 + 21, 3.1, 0, 1.3);
  maquina(grua(mat, 16), c0 + 27, -3.2, 0, 2.1);
  poe(c0 + 11, -3.4); for (const [z, y] of [[-.95, .42], [0, .42], [.95, .42], [-.47, 1.2], [.47, 1.2]]) { ob.tubo(-1.6, 1.6, y, z, .42, CO); ob.tubo(-1.605, 1.605, y, z, .32, PR); }      // pilha de manilhas
  poe(c0 + 16.5, -3.6); for (const [z, y] of [[-.5, .42], [.5, .42]]) { ob.tubo(-1.6, 1.6, y, z, .42, CO); ob.tubo(-1.605, 1.605, y, z, .32, PR); }
  poe(c0 + 14, 2.2); ob.monte(0, 0, 2.3, 1.7, 1.25, TE, TE2); poe(c0 + 4.5, -2.6); ob.monte(0, 0, 1.5, 1.2, .8, TE, TE2);
  poe(c0 + 33, 3.4); ob.cx(0, 1.3, 0, 3, 1.3, 1.2, BR); ob.cx(0, 2.0, 0, 3.02, .18, 1.22, AZ); ob.cx(-1.6, 1.05, 1.21, .45, 1.0, .02, AZ); ob.cx(.9, 1.6, 1.21, .6, .4, .02, C('#27394a'));   // contêiner do escritório
  for (let d = -5.4; d <= 5.5; d += 2.12) { poe(c0 + 40, d, Math.PI / 2); ob.barr(Math.round(d / 2.12) % 2 ? BR : LJ, Math.round(d / 2.12) % 2 === 0); }                                   // a rua de cima, fechada
  for (const [s, d] of [[c0 + 3, -4.6], [c0 + 3, 4.6], [c0 + 9, 4.9], [c0 + 18, -1.2], [c0 + 24, .4], [c0 + 30, 1.2]]) { poe(s, d); ob.cone(0, 0); }
  // cartaz de obra na calçada antes da rampa, um de cada lado (fora do asfalto)
  { const i = idx(GA.kos - 4), tx = uso(textura(tela(256, 256, (c, w) => { c.clearRect(0, 0, w, w); c.translate(128, 128); c.rotate(Math.PI / 4); c.fillStyle = '#f07a12'; c.fillRect(-86, -86, 172, 172); c.strokeStyle = '#17181b'; c.lineWidth = 7; c.strokeRect(-76, -76, 152, 152); c.rotate(-Math.PI / 4); c.fillStyle = '#17181b'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 50px ${LETRA}`; c.fillText('OBRAS', 0, -8); c.font = `700 30px ${LETRA}`; c.fillText('A 20 m', 0, 34); }))), m = new Malha();
    for (const sd of [-1, 1]) { const d = sd * ((sd < 0 ? WLA[i] : WRA[i]) + .55), s = GA.kos - 4, y = chao(s); poe(s, d); ob.cx(0, 1.1, 0, .04, 1.1, .04, CZ); const P = (u, v) => { const q = ptAt(s - .06, d + u); return [q[0], y + v, q[1]]; }; m.quad(P(-.55, 1.5), P(.55, 1.5), P(.55, 2.6), P(-.55, 2.6), C('#ffffff'), [0, 0, 1, 0, 1, 1, 0, 1]); }
    malha(m, uso(new T.MeshLambertMaterial({ map: tx, alphaTest: .5, side: T.DoubleSide }))); }
  oper(c0 + 1.2, -2.4, -1, 0, POSE.aceno); oper(c0 + 1.2, 3.8, -1, 0, POSE.filma); oper(c0 + 5, 4.4, -1, -.4, POSE.parado); oper(c0 + 12.5, -1.4, 0, -1, POSE.parado); oper(c0 + 17, .6, 1, .3, POSE.parado); oper(c0 + 24, -.9, -1, .2, POSE.torce); oper(c0 + 31, 1.4, -1, 0, POSE.parado);
  malha(ob, mat, 1);
  const gente = new Gente(g, 40, tempo);

  return {
    g,
    quadro(G, dt, cam, dx, dy, leve) {
      const t = tempo.value; tJorro.offset.y = (t * 1.7) % 1; tEsp.rotation = 0;
      const p0 = ref(c0 + 15, 0), longe = Math.hypot(p0.x - cam.x, p0.z - cam.y);
      if (longe < (leve ? 150 : 260)) for (const m of maq) m.o.passo(t + m.fase * 2.1);
      gente.inicio(); if (longe < 170) for (const o of op) { const ax = o.x - cam.x, ay = o.z - cam.y, d = Math.hypot(ax, ay); if (d > (leve ? 80 : 140) || ax * dx + ay * dy < -2) continue; gente.poe(o.ap, o.x, o.y, o.z, o.g, o.pose, d < 34, undefined, true); } gente.fim();
    },
    dispose() { lixo.forEach(o => o.dispose()); for (const m of maq) m.o.g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
  };
}
