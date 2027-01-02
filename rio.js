// Pista 16, "Rio Taquari": o que se vê além da pista.
//  - pista flutuante: cada módulo (CIR.emenda metros) é uma peça solta, com tábuas e frestas de verdade (dá para ver a água),
//    vigas, tambores que boiam e cavaletes baixos nas beiras. Os módulos balançam o tempo todo e afundam um pouco quando um
//    kart entra neles (window.LBKRIO.b, preenchido por circuitos/16-rio-taquari/rio.js).
//  - ponte da BR-386 por cima da pista, com trânsito e gente olhando a corrida.
//  - Parque Ney Santos Arruda enfeitado, com o chafariz no centro e crianças brincando.
//  - lanchas ancoradas com gente tomando sol, gente caminhando e correndo nas ruas.
// REAL: o lugar do parque, da ponte e das ruas. INVENTADO: o desenho do chafariz e dos enfeites, a pista flutuante, as lanchas
// e a quantidade de gente. A física (aderência, pulinhos, som das tábuas) está em circuitos/16-rio-taquari/rio.js.
import * as T from './three.module.min.js';
import { Malha, C, clamp, tela, textura, sorteio } from './malha.js';
import { Gente, aparencia, POSE } from './pessoas.js';
import { chassi } from './marcos.js';

const PONTE = [[978, 478], [998, 530], [1058, 692], [1083, 763], [1101, 825], [1120, 912], [1136, 1000], [1148, 1110], [1160, 1230]]; // eixo da BR-386 sobre o rio (mapa)
const SEQ = ['carro', 'bau', 'suv', 'carro', 'onibus', 'pick', 'carro', 'tanque', 'suv', 'lona', 'carro', 'toco'], COMP = { carro: 4.2, suv: 4.4, pick: 5.2, bau: 17.6, tanque: 18, lona: 18, onibus: 13, toco: 9 };

export function montaRio(G, P, tempo) {
  const { CIR, DS, N, TX, TY, TNX, TNY, HWA, WLA, WRA, ptAt, elv, idxOf } = G, R = CIR.rio16, g = new T.Group(), lixo = [], uso = o => { lixo.push(o); return o; }, r = sorteio(1616);
  const lam = o => uso(new T.MeshLambertMaterial(o)), cores = lam({ vertexColors: true }), rotDe = i => -Math.atan2(TNY[i], TNX[i]);
  const [FA, FB] = CIR.flut[0], EM = CIR.emenda, J0 = FA + 30;
  // de que lado fica o rio e de que lado fica o parque (o sinal de d em ptAt)
  const ladoDe = (s, alvo) => { const a = ptAt(s, 30), b = ptAt(s, -30); return Math.hypot(a[0] - alvo[0], a[1] - alvo[1]) < Math.hypot(b[0] - alvo[0], b[1] - alvo[1]) ? 1 : -1; };
  const SM = (FA + FB) / 2, LR = (() => { let a = -1e9, b = -1e9; for (let d = 50; d <= 260; d += 15) { const p = ptAt(SM, d), q = ptAt(SM, -d); a = Math.max(a, P.terra(p[0], p[1])); b = Math.max(b, P.terra(q[0], q[1])); } return a > b ? -1 : 1; })(), LP = ladoDe(R.sz + 40, R.parque); // a margem é o lado em que o chão sobe
  const ZA = (() => { const p = ptAt(SM, LR * 40); return P.nivel(p[0], p[1]); })(); // nível da água que a pista desenhou
  const malhaDe = m => { const o = new T.Mesh(uso(m.geo()), cores); g.add(o); return o; };

  // ======================================================== pista flutuante
  const tabuas = uso(textura(tela(256, 256, c => { c.clearRect(0, 0, 256, 256); const cs = ['#b08a58', '#a57f4e', '#ba9463', '#9c7646', '#c19b6a', '#a8834f', '#b38d5c', '#96703f'];
    for (let k = 0; k < 8; k++) { const y = k * 32, f = k % 4 === 0 ? 5 : 3; c.fillStyle = cs[k]; c.fillRect(0, y + f, 256, 32 - f); for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(${r() < .5 ? '70,46,22' : '225,196,150'},${.05 + r() * .1})`; c.fillRect(r() * 256, y + f + r() * (30 - f), 20 + r() * 90, 1 + r() * 2); } c.fillStyle = 'rgba(40,24,10,.5)'; c.fillRect(0, y + f, 256, 2); for (const x of [14, 128, 242]) { c.fillStyle = '#3a3a3c'; c.fillRect(x + (k % 2) * 3, y + 15, 3, 3); } } }), 1));
  const matDeck = lam({ map: tabuas, alphaTest: .5, side: T.DoubleSide });
  const modulos = [];
  const modulo = (a, b, n) => { // um módulo entre os metros a e b da pista
    const sm = (a + b) / 2, im = idxOf(sm), c = ptAt(sm, 0), ce = elv(sm), p = [], u = [], ix = [], m = new Malha(), passos = Math.max(1, Math.round((b - a) / 2));
    for (let k = 0; k <= passos; k++) { const s = a + (b - a) * k / passos + (k === 0 ? .06 : k === passos ? -.06 : 0), i = idxOf(s), h = HWA[i], e = elv(s) - ce; for (const d of [-h, h]) { const q = ptAt(s, d); p.push(q[0] - c[0], e, q[1] - c[1]); u.push(d / 3, s / 3); } if (k < passos) { const o = k * 2; ix.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); } }
    const ge = uso(new T.BufferGeometry()); ge.setAttribute('position', new T.Float32BufferAttribute(p, 3)); ge.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); ge.setIndex(ix); ge.computeVertexNormals();
    const viga = C('#5b4226'), azul = C('#2f6fd0'), lar = C('#e58a1f'), mad = C('#a47c4c'), br = C('#f2f0ea'), vm = C('#d2362a');
    for (let s = a + 1; s < b; s += 2) { const i = idxOf(s), h = HWA[i], rot = rotDe(i), e = elv(s) - ce, n2 = Math.round(s / 2);
      for (const d of [-h + .5, 0, h - .5]) { const q = ptAt(s, d); m.box(q[0] - c[0], e - .16, q[1] - c[1], 1, .1, .09, rot, viga); } // vigas ao comprido
      for (const sd of [-1, 1]) { const q = ptAt(s, sd * (h + .04)); m.box(q[0] - c[0], e - .13, q[1] - c[1], 1, .15, .05, rot, mad); // tábua da beira
        if (n2 % 2 === 0) { const f = ptAt(s, sd * (h - .55)); m.box(f[0] - c[0], e - .52, f[1] - c[1], .62, .3, .34, rot, (n2 + (sd > 0)) % 6 === 0 ? lar : azul); } // tambor que boia
        const k = ptAt(s, sd * (h + .24)); for (const o of [-.5, .5]) { const w = ptAt(s + o, sd * (h + .24)); m.box(w[0] - c[0], e + .44, w[1] - c[1], .5, .07, .04, rot, (n2 + (o > 0)) % 2 ? br : vm); } // travessa do cavalete, listrada
        for (const o of [-.8, .8]) { const w = ptAt(s + o, sd * (h + .24)); m.box(w[0] - c[0], e + .2, w[1] - c[1], .04, .26, .12, rot, mad); } } }
    const gr = new T.Group(), top = new T.Mesh(ge, matDeck), est = new T.Mesh(uso(m.geo()), cores); gr.add(top, est); gr.position.set(c[0], ce, c[1]); g.add(gr);
    modulos.push({ gr, n, y: ce, eixo: new T.Vector3(TNX[im], 0, TNY[im]).normalize(), fixo: n < 0 });
  };
  modulo(FA, J0, -1); { let n = 0, s = J0; for (; s + EM < FB - 20; s += EM, n++) modulo(s, s + EM, n); modulo(s, FB, -1); }
  // espuma nas beiras, na altura da água
  { const tx = uso(textura(tela(128, 128, c => { c.clearRect(0, 0, 128, 128); for (let i = 0; i < 420; i++) { const x = r() * 128, y = r() * 128, R2 = 1 + r() * 5; c.fillStyle = `rgba(255,255,255,${.15 + r() * .5})`; for (const oy of [-128, 0, 128]) { c.beginPath(); c.arc(x, y + oy, R2, 0, 7); c.fill(); } } }), 1)), mt = uso(new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, opacity: .6 })), p = [], u = [], ix = []; let k = 0;
    for (const sd of [-1, 1]) for (let s = FA + 4; s < FB - 4; s += 4) { const i = idxOf(s), j = idxOf(s + 4), a = ptAt(s, sd * (HWA[i] - .2)), b = ptAt(s, sd * (HWA[i] + 1.7)), c = ptAt(s + 4, sd * (HWA[j] + 1.7)), d = ptAt(s + 4, sd * (HWA[j] - .2)); p.push(a[0], ZA + .04, a[1], b[0], ZA + .04, b[1], c[0], ZA + .04, c[1], d[0], ZA + .04, d[1]); u.push(0, s / 5, 1, s / 5, 1, (s + 4) / 5, 0, (s + 4) / 5); ix.push(k, k + 1, k + 2, k, k + 2, k + 3); k += 4; }
    const ge = uso(new T.BufferGeometry()); ge.setAttribute('position', new T.Float32BufferAttribute(p, 3)); ge.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); ge.setIndex(ix); const o = new T.Mesh(ge, mt); mt.side = T.DoubleSide; o.renderOrder = 4; g.add(o); modulos.espuma = tx; }

  // ======================================================== ponte da BR-386
  const HP = ZA + 10, LARG = 11.5, pl = []; { let L = 0; for (let i = 0; i < PONTE.length; i++) { if (i) L += Math.hypot(PONTE[i][0] - PONTE[i - 1][0], PONTE[i][1] - PONTE[i - 1][1]); pl.push(L); } }
  const LPN = pl[pl.length - 1], naPonte = (w, o) => { w = clamp(w, 0, LPN - .01); let i = 1; while (pl[i] < w) i++; const f = (w - pl[i - 1]) / (pl[i] - pl[i - 1]), a = PONTE[i - 1], b = PONTE[i], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty); return [a[0] + tx * f - ty / l * o, a[1] + ty * f + tx / l * o, Math.atan2(ty, tx)]; };
  const altP = w => HP - 7.5 * (clamp((170 - w) / 170, 0, 1) ** 2) - 2 * (clamp((w - (LPN - 160)) / 160, 0, 1) ** 2); // desce para a margem de Lajeado
  { const m = new Malha(), conc = C('#b9b6ad'), esc = C('#8f8c84'), asf = C('#4d4f54'), gr = C('#d8d5cc');
    for (let w = 0; w < LPN - 5; w += 10) { const q = naPonte(w + 5, 0), rot = -q[2], h = (altP(w) + altP(w + 10)) / 2; m.box(q[0], h - .5, q[1], 5.05, .5, LARG, rot, conc); m.box(q[0], h + .02, q[1], 5.05, .03, LARG - .9, rot, asf);
      for (const sd of [-1, 1]) { const e = naPonte(w + 5, sd * (LARG - .12)); m.box(e[0], h + .14, e[1], 5.05, .14, .12, rot, gr); m.box(e[0], h + 1, e[1], 5.05, .04, .05, rot, gr); m.box(e[0], h + .62, e[1], 5.05, .03, .04, rot, gr); m.box(e[0], h + .6, e[1], .05, .42, .05, rot, gr); const v = naPonte(w + 5, sd * 4.6); m.box(v[0], h - 1.6, v[1], 5.05, .7, .45, rot, esc); }
      m.box(q[0], h + .05, q[1], 5.05, .01, .1, rot, C('#e9c23a')); }
    for (let w = 30; w < LPN - 10; w += 42) { const q = naPonte(w, 0), h = altP(w), chao = Math.min(P.terra(q[0], q[1]), ZA) - 2; let perto = 1e9; for (let s = R.ponte - 60; s <= R.ponte + 60; s += 4) { const t = ptAt(s, 0); perto = Math.min(perto, Math.hypot(t[0] - q[0], t[1] - q[1])); } if (perto < 13 || h - chao < 3) continue;
      for (const sd of [-1, 1]) { const e = naPonte(w, sd * 5.2); m.box(e[0], (h - 2.3 + chao) / 2, e[1], .8, (h - 2.3 - chao) / 2, .8, -q[2], conc); } m.box(q[0], h - 2.6, q[1], 1, .5, 7.4, -q[2], esc); }
    malhaDe(m); }
  // gente na ponte: perto de onde a pista passa por baixo, dos dois lados
  const cruza = (() => { const t = ptAt(R.ponte, 0); let b = 0, d = 1e9; for (let w = 0; w < LPN; w += 3) { const q = naPonte(w, 0), e = Math.hypot(q[0] - t[0], q[1] - t[1]); if (e < d) { d = e; b = w; } } return b; })();
  const povo = []; for (let k = 0; k < 110; k++) { const sd = k % 2 ? 1 : -1, w = cruza - 66 + (k >> 1) * 2.4 + r() * 1.4, q = naPonte(w, sd * (LARG - .42)); povo.push({ x: q[0], y: q[1], h: altP(w) + .06, gira: Math.atan2(-Math.sin(q[2]) * sd, Math.cos(q[2]) * sd), ap: aparencia(300 + k, 'fan', false), pose: [POSE.torce, POSE.aceno, POSE.filma, POSE.palma, POSE.parado][k % 5], fase: r() }); }

  // ======================================================== Parque Ney Santos Arruda
  const SP = R.sz + 95, ip = idxOf(SP), wp = (LP > 0 ? WRA : WLA)[ip], fc = ptAt(SP, LP * (HWA[ip] + 16)), fe = elv(SP) + .04, FX = fc[0], FY = fc[1], rotP = rotDe(ip);
  const jatos = [], criancas = [], passeio = [];
  { const m = new Malha(), pedra = C('#d9d2c2'), pedra2 = C('#c3baa6'), agua = C('#58b6e6'), banco = C('#8a5a2c'), ferro = C('#3f444c');
    const disco = (R0, y, cor, n = 28) => { for (let k = 0; k < n; k++) { const a = k / n * 6.2832, b = (k + 1) / n * 6.2832; m.tri([FX, y, FY], [FX + Math.cos(b) * R0, y, FY + Math.sin(b) * R0], [FX + Math.cos(a) * R0, y, FY + Math.sin(a) * R0], cor, null, [0, 1, 0]); } };
    disco(12.5, fe, pedra); disco(8.2, fe + .02, pedra2); disco(6.2, fe + .05, agua); // praça redonda, anel de pedra e o espelho d'água raso onde as crianças brincam
    for (let k = 0; k < 28; k++) { const a = (k + .5) / 28 * 6.2832; m.box(FX + Math.cos(a) * 6.3, fe + .12, FY + Math.sin(a) * 6.3, .12, .12, .72, a, pedra); }
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.2832 + .39, x = FX + Math.cos(a) * 10.6, y = FY + Math.sin(a) * 10.6; if (k % 2) { m.box(x, fe + .42, y, .22, .05, .9, a, banco); m.box(x + Math.cos(a) * .22, fe + .72, y + Math.sin(a) * .22, .04, .26, .9, a, banco); for (const o of [-.7, .7]) m.box(x - Math.sin(a) * o, fe + .2, y + Math.cos(a) * o, .2, .2, .05, a, ferro); } // bancos
      else { m.box(x, fe + .22, y, .8, .22, .8, a, C('#b9b2a2')); for (let f = 0; f < 9; f++) m.box(x + (r() - .5) * 1.2, fe + .52, y + (r() - .5) * 1.2, .16, .12, .16, r() * 3, C(['#e8334a', '#ffd23f', '#ff7ab0', '#ffffff', '#f08a24'][f % 5])); } } // floreiras
    // postes com cordões de bandeirinhas em volta da praça e um arco de balões na entrada
    const CB = ['#e8334a', '#ffd23f', '#2f9e44', '#2f6fd0', '#ff7ab0', '#f08a24'], postes = []; for (let k = 0; k < 8; k++) { const a = k / 8 * 6.2832, x = FX + Math.cos(a) * 12.2, y = FY + Math.sin(a) * 12.2; postes.push([x, y]); m.box(x, fe + 2.6, y, .06, 2.6, .06, 0, C('#eeeeee')); m.box(x, fe + 5.3, y, .16, .16, .16, 0, C('#fff4c2')); }
    postes.forEach((a, k) => { for (const b of [postes[(k + 1) % 8], [FX, FY]]) for (let f = 1; f < 12; f++) { const u = f / 12, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, top = b[0] === FX ? 6.2 : 5.1, h = fe + 5.1 + (top - 5.1) * u - Math.sin(u * Math.PI) * .55; m.box(x, h - .14, y, .11, .14, .012, Math.atan2(b[0] - a[0], b[1] - a[1]) + 1.5708, C(CB[(f + k) % 6])); } });
    m.box(FX, fe + 3.1, FY, .07, 3.1, .07, 0, C('#dddddd'));
    { const ex = ptAt(SP, LP * (HWA[ip] + 2.6)), n = 18; for (let k = 0; k <= n; k++) { const a = k / n * Math.PI, o = Math.cos(a) * 3.4, h = Math.sin(a) * 3.3, q = ptAt(SP + o, LP * (HWA[ip] + 2.6)); m.box(q[0], fe + .3 + h, q[1], .34, .34, .34, k, C(CB[k % 6])); } }
    // brinquedos: escorregador e balanço, no fundo da praça
    { const q = ptAt(SP + 19, LP * (HWA[ip] + 24)); m.box(q[0], fe + 1, q[1], .7, 1, .7, rotP, C('#2f6fd0')); m.box(q[0] + 1.6 * TNX[ip], fe + .6, q[1] + 1.6 * TNY[ip], 1.3, .06, .4, rotP, C('#ffd23f')); const b = ptAt(SP - 19, LP * (HWA[ip] + 24)); for (const o of [-1.4, 1.4]) m.box(b[0] + o * TNX[ip], fe + 1.2, b[1] + o * TNY[ip], .06, 1.2, .06, rotP, C('#e8334a')); m.box(b[0], fe + 2.4, b[1], 1.5, .06, .06, rotP, C('#e8334a')); for (const o of [-.6, .6]) m.box(b[0] + o * TNX[ip], fe + .5, b[1] + o * TNY[ip], .25, .03, .12, rotP, C('#3f444c')); }
    malhaDe(m);
    // jatos: um alto no meio e dois anéis; cada um sobe e desce no seu tempo
    const tj = uso(textura(tela(32, 128, c => { const q = c.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.12, 'rgba(255,255,255,.95)'); q.addColorStop(1, 'rgba(170,225,255,.75)'); c.fillStyle = q; c.beginPath(); c.moveTo(11, 128); c.quadraticCurveTo(16, -30, 21, 128); c.fill(); c.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 30; i++) c.fillRect(8 + r() * 16, r() * 110, 2, 3); }))), mj = uso(new T.MeshBasicMaterial({ map: tj, transparent: true, depthWrite: false, side: T.DoubleSide })), gj = uso(new T.PlaneGeometry(1, 1)); gj.translate(0, .5, 0);
    const jato = (x, y, alt, fase, vel) => { const o = new T.Group(); for (const a of [0, 1.5708]) { const q = new T.Mesh(gj, mj); q.rotation.y = a; o.add(q); } o.position.set(x, fe + .06, y); o.renderOrder = 5; g.add(o); jatos.push({ o, alt, fase, vel }); };
    jato(FX, FY, 7.5, 0, 1.1); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.2832; jato(FX + Math.cos(a) * 2.3, FY + Math.sin(a) * 2.3, 2.6, k * .5, 1.9); } for (let k = 0; k < 10; k++) { const a = k / 10 * 6.2832 + .3; jato(FX + Math.cos(a) * 4.6, FY + Math.sin(a) * 4.6, 1.5, k * .37, 2.6); }
    // crianças correndo em roda dentro do chafariz, outras pulando nos jatos; pais nos bancos; gente passeando na praça
    for (let k = 0; k < 14; k++) { const a = aparencia(40 + k, 'fan', false); criancas.push({ ap: { ...a, alt: .58 + r() * .16, larg: .95 }, raio: 1.3 + r() * 4.2, vel: (.5 + r() * .7) * (k % 2 ? 1 : -1), fase: r() * 6.28, pula: k % 4 === 3 }); }
    for (let k = 1; k < 8; k += 2) { const a = k / 8 * 6.2832 + .39; passeio.push({ fixo: [FX + Math.cos(a) * 10.5, FY + Math.sin(a) * 10.5, Math.atan2(-Math.cos(a), -Math.sin(a))], ap: aparencia(90 + k, 'fan', false), pose: POSE.senta }); }
    for (let k = 0; k < 16; k++) passeio.push({ raio: 9.2 + (k % 3) * 1.1, vel: (.11 + r() * .05) * (k % 2 ? 1 : -1) * (k % 5 === 0 ? 2.6 : 1), fase: k / 16 * 6.28 + r() * .3, corre: k % 5 === 0, ap: aparencia(120 + k, k % 3 ? 'fan' : 'stu', false) });
  }

  // ======================================================== lanchas ancoradas
  const lanchas = [];
  { const casco = C('#f6f6f2'), faixa = C('#1d3f77'), vidro = C('#1c2733'), deck = C('#c79a63'), cr = C('#dfe3e6');
    for (let k = 0, s = FA + 190; s < FB - 120; s += 215 + r() * 80, k++) { const i = idxOf(s), d = CIR.luar ? -LR * (HWA[i] + 11 + r() * 5) : LR * (HWA[i] + 13 + r() * 20), q = ptAt(s, d), m = new Malha(), C2 = k % 3 === 1 ? C('#12284d') : casco, L2 = 5.4 + (k % 3) * 1.2;
      m.box(0, .55, 0, L2, .55, 1.75, 0, C2); m.box(L2 + .7, .62, 0, .7, .48, 1.2, 0, C2); m.box(L2 + 1.7, .7, 0, .45, .38, .6, 0, C2); m.box(0, 1.02, 0, L2 + .1, .09, 1.8, 0, faixa); // casco com proa afinada
      m.box(-L2 * .45, 1.13, 0, L2 * .5, .03, 1.6, 0, deck); m.box(L2 * .35, 1.75, 0, L2 * .42, .62, 1.45, 0, casco); m.box(L2 * .35, 1.86, 0, L2 * .43, .3, 1.47, 0, vidro); m.box(L2 * .2, 2.5, 0, L2 * .34, .07, 1.5, 0, casco); m.box(L2 * .2, 3.05, 0, .05, .5, 1.2, 0, cr); m.box(L2 * .2, 3.56, 0, L2 * .3, .04, 1.3, 0, casco); m.box(-L2 * .9, 1.4, 0, .05, .28, 1.6, 0, cr);
      const o = new T.Mesh(uso(m.geo()), cores); o.position.set(q[0], ZA - .25, q[1]); o.rotation.y = r() * 6.28; g.add(o); const gente2 = []; for (let n = 0; n < 4 + (k % 3); n++) gente2.push({ dx: -L2 * (.15 + .2 * n) + (n > 3 ? L2 * .7 : 0), dz: (n % 2 ? .8 : -.8), dy: n > 3 ? 2.57 : 1.16, ap: aparencia(500 + k * 7 + n, 'fan', false), pose: [POSE.senta, POSE.aceno, POSE.senta, POSE.torce, POSE.filma, POSE.palma][n % 6], fase: r() }); lanchas.push({ o, y: ZA - .25, f: r() * 6.28, gente: gente2 }); } }

  // ======================================================== gente caminhando e correndo nas ruas (calçadas do asfalto)
  const rua = []; for (const [a, b] of R.passeios || [[R.bento + 60, R.fin - 30], [8, CIR.areia[0][0] - 60]]) for (let s = a, k = 0; s < b; s += 26 + r() * 22, k++) rua.push({ a, b, s, sd: k % 2 ? 1 : -1, vel: (k % 3 === 0 ? 3.1 : 1.25) * (k % 4 < 2 ? 1 : -1), corre: k % 3 === 0, ap: aparencia(700 + rua.length, k % 4 === 1 ? 'stu' : 'fan', false), fase: r() });

  const gente = new Gente(g, 520, tempo), eixoZ = new T.Vector3(), mapaB = () => (window.LBKRIO ? window.LBKRIO.b : {});
  return {
    lanchas, nivel: ZA, lado: LR, chafariz: [FX, fe, FY], // a pista 17 (luar.js) põe os barcos dela na mesma lista
    g, dispose() { for (const o of lixo) o.dispose(); for (const v of gente.niveis) { v.g.dispose(); v.o.material.dispose(); if (v.o.customDepthMaterial) v.o.customDepthMaterial.dispose(); } },
    // carros, ônibus e caminhões em cima da ponte, nos dois sentidos
    transito(t, cam, poe) { if (Math.hypot(cam.x - 1090, cam.y - 800) > 950) return; for (const dir of [1, -1]) { let s = dir > 0 ? 0 : 14, n = dir > 0 ? 0 : 5; while (s < LPN) { const k = SEQ[n % SEQ.length], len = COMP[k], u = (s + t * 19) % LPN; s += len + 16 + ((n * 37) % 23); n++; if (u < len || u > LPN - len) continue; const c = chassi(v => { const w = dir > 0 ? v : LPN - v, q = naPonte(w, 3.1); return [q[0], q[1], altP(w) + .06]; }, u, len); poe(k, c[0], c[1], c[2], c[3], n, c[4], u, LPN); } } },
    quadro(G, dt, cam, dx, dy, leve) {
      const t = G.time, B = mapaB();
      for (const m of modulos) { if (m.fixo) continue; let y = .035 * Math.sin(t * 1.7 + m.n * 1.9), rol = .006 * Math.sin(t * 1.3 + m.n * 2.3); const tb = B[m.n]; if (tb !== undefined) { const d = t - tb; if (d >= 0 && d < 3) { const e = Math.exp(-d * 2.4); y -= .085 * e * Math.cos(d * 8.5); rol += .013 * e * Math.sin(d * 7 + m.n); } } m.gr.position.y = m.y + y; m.gr.quaternion.setFromAxisAngle(m.eixo, rol); }
      if (modulos.espuma) modulos.espuma.offset.y = (t * .12) % 1;
      for (const j of jatos) { const k = .55 + .45 * Math.sin(t * j.vel + j.fase), h = j.alt * (.25 + .75 * k * k); j.o.scale.set(.5 + j.alt * .13, h, .5 + j.alt * .13); }
      for (const l of lanchas) { if (l.movel) continue; l.o.position.y = l.y + .07 * Math.sin(t * 1.1 + l.f); l.o.rotation.z = .025 * Math.sin(t * .9 + l.f); }
      gente.inicio(); const alc = leve ? 100 : 165, det = leve ? 14 : 28;
      const poe = (ap, x, h, y, gira, pose, fase) => { const ex = x - cam.x, ey = y - cam.y, d = ex * ex + ey * ey, zz = ex * dx + ey * dy; if (d > alc * alc || zz < -2 || Math.abs(ey * dx - ex * dy) > zz * .95 + 4) return; gente.poe(ap, x, h, y, gira, pose, d < det * det, fase); };
      for (const p of povo) poe(p.ap, p.x, p.h, p.y, p.gira, p.pose, p.fase);
      for (const c of criancas) { if (c.pula) { const a = c.fase, x = FX + Math.cos(a) * c.raio * .55, y = FY + Math.sin(a) * c.raio * .55; poe(c.ap, x, fe + .06 + Math.abs(Math.sin(t * 5 + c.fase)) * .22, y, t * 1.5 + c.fase, POSE.torce, c.fase); } else { const a = c.fase + t * c.vel, x = FX + Math.cos(a) * c.raio, y = FY + Math.sin(a) * c.raio, v = Math.sign(c.vel); poe(c.ap, x, fe + .06, y, Math.atan2(-Math.sin(a) * v, Math.cos(a) * v), POSE.corre, c.fase); } }
      for (const p of passeio) { if (p.fixo) poe(p.ap, p.fixo[0], fe + .47, p.fixo[1], p.fixo[2], p.pose, 0); else { const a = p.fase + t * p.vel, x = FX + Math.cos(a) * p.raio, y = FY + Math.sin(a) * p.raio, v = Math.sign(p.vel); poe(p.ap, x, fe + .03, y, Math.atan2(-Math.sin(a) * v, Math.cos(a) * v), p.corre ? POSE.corre : POSE.anda, p.fase); } }
      for (const l of lanchas) { const c = Math.cos(l.o.rotation.y), s = Math.sin(l.o.rotation.y); for (const p of l.gente) poe(p.ap, l.o.position.x + p.dx * c + p.dz * s, l.o.position.y + p.dy, l.o.position.z - p.dx * s + p.dz * c, l.o.rotation.y + 1.57, p.pose, p.fase); }
      for (const p of rua) { const vao = p.b - p.a, s = p.a + ((((p.s - p.a + t * p.vel) % vao) + vao) % vao), i = idxOf(s), W = p.sd > 0 ? WRA[i] : WLA[i]; if (W - HWA[i] < 1.2) continue; const q = ptAt(s, p.sd * (HWA[i] + Math.min(W - HWA[i] - .35, 1.6))), v = Math.sign(p.vel); poe(p.ap, q[0], elv(s) + .16, q[1], Math.atan2(TNX[i] * v, TNY[i] * v), p.corre ? POSE.corre : POSE.anda, p.fase); }
      gente.fim();
    },
  };
}
