// Pista 26, "Lajeado 2075": tudo o que é do futuro e fica em volta da pista de vidro. Nada aqui mexe na corrida.
// Torres novas (lugar e altura em circuitos/26-lajeado-2075/futuro.py), carros voadores em corredores de ar, drones de entrega,
// drones de câmera que acompanham o jogador, show de drones, trem magnético sobre a BR-386, a fábrica da Fruti de 2075,
// hologramas e os trilhos de luz da pista. TUDO INVENTADO; o que é real (ruas, igreja, Lyall, Galo Pneus) vem das peças comuns.
import * as T from './three.module.min.js';
import { Malha, C, tela, textura, sorteio, clamp } from './malha.js';

const NEON = ['#49e9ff', '#ff4fd8', '#ffc247', '#eaffff', '#6dff9c', '#7a8cff'];
// vidro das torres: [base, topo] (o topo puxa para a cor do céu, como reflexo)
const VIDRO = [['#2f6f9e', '#8fd0ee'], ['#27507f', '#7fb4e6'], ['#5f8794', '#c3e2ea'], ['#8a6a3a', '#e6c98a'], ['#2f7f74', '#9fe0d0'], ['#7d8a96', '#e3edf2'], ['#3a4a7a', '#a9b8ee'], ['#2a6a86', '#a5e6f2']];
const hyp = Math.hypot;

export function montaFuturo(G, P, relogio, leve, chao) {
  const { L, ptAt, elv, idxOf, CIR } = G, F = CIR.futuro, A = CIR.aereo, g = new T.Group(), lixo = [], uso = o => { lixo.push(o); return o; }, r = sorteio(2075);
  const alt = (x, y) => { let h = chao ? chao(x, y) : P.terra(x, y); return h === h ? h : 0; };
  const soma = (o, ordem) => { if (ordem) o.renderOrder = ordem; g.add(o); return o; };

  // ---------- textura das janelas: andares e montantes, multiplica a cor do vidro ----------
  const tJan = uso(textura(tela(256, 256, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); const q = sorteio(7);
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const v = 205 + q() * 50 | 0; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(i * 32, j * 32, 32, 32); if (q() < .12) { c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(i * 32 + 3, j * 32 + 6, 26, 22); } }
    c.fillStyle = 'rgba(20,30,44,.5)'; for (let j = 0; j < 8; j++) c.fillRect(0, j * 32, w, 5); c.fillStyle = 'rgba(20,30,44,.28)'; for (let i = 0; i < 8; i++) c.fillRect(i * 32, 0, 2, h); }), true));
  const mTorre = uso(new T.MeshLambertMaterial({ vertexColors: true, map: tJan })), mLiso = uso(new T.MeshLambertMaterial({ vertexColors: true })), mLuz = uso(new T.MeshBasicMaterial({ vertexColors: true }));

  // ---------- torres ----------
  // prisma entre dois contornos (lista de [x, z] já no lugar): paredes com a cor de baixo e a de cima, tampa em cima
  const prisma = (m, p0, y0, p1, y1, c0, c1, tampa) => { const n = p0.length; let cx = 0, cz = 0; for (const q of p0) { cx += q[0] / n; cz += q[1] / n; } let u = 0;
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = p0[i], b = p0[j], d = p1[i], e = p1[j], w = hyp(b[0] - a[0], b[1] - a[1]), fora = ((a[0] + b[0]) / 2 - cx) * (b[1] - a[1]) - ((a[1] + b[1]) / 2 - cz) * (b[0] - a[0]) < 0;
      const uv = [u / 28, y0 / 30, (u + w) / 28, y0 / 30, (u + w) / 28, y1 / 30, u / 28, y1 / 30]; u += w;
      if (fora) m.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [e[0], y1, e[1]], [d[0], y1, d[1]], c0, uv); else m.quad([b[0], y0, b[1]], [a[0], y0, a[1]], [d[0], y1, d[1]], [e[0], y1, e[1]], c0, [uv[2], uv[3], uv[0], uv[1], uv[6], uv[7], uv[4], uv[5]]);
      const k = m.c.length - 6; for (let v = 0; v < 2; v++) { m.c[k + v * 3] = c1.r; m.c[k + v * 3 + 1] = c1.g; m.c[k + v * 3 + 2] = c1.b; } }
    if (tampa) { const t = tampa === 1 ? c1 : tampa; for (let i = 1; i + 1 < n; i++) m.tri([p1[0][0], y1, p1[0][1]], [p1[i + 1][0], y1, p1[i + 1][1]], [p1[i][0], y1, p1[i][1]], t, null, [0, 1, 0]); } };
  const ret = (x, z, w, l, a, e = 1, ex = e) => { const c = Math.cos(a), s = Math.sin(a); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + (i * w * ex * c - j * l * e * s) / 2, z + (i * w * ex * s + j * l * e * c) / 2]); };
  const roda = (x, z, R, n, a = 0, e = 1) => Array.from({ length: n }, (_, k) => [x + Math.cos(a + k / n * 6.2832) * R * e, z + Math.sin(a + k / n * 6.2832) * R]);
  const mist = (a, b, t) => new T.Color(a.r + (b.r - a.r) * t, a.g + (b.g - a.g) * t, a.b + (b.b - a.b) * t);
  const BR = C('#eef2f4'), VD = C('#4f9a52'), CZ = C('#aab4bb'), ES = C('#4a545e'), OURO = C('#d9b25a');
  // as torres vão em quadras de 700 m (a placa descarta as que estão fora da vista) e não passam pelo reparte() de alivio.js:
  // torre alta cortada em pedaços de 180 m custava 245 chamadas de desenho
  const topos = []; // [x, y do mapa, altura do topo] para faróis, drones e hologramas
  const setores = new Map(), setor = (x, y) => { const k = Math.floor(x / 700) * 64 + Math.floor(y / 700); if (!setores.has(k)) setores.set(k, [new Malha(), new Malha(), new Malha()]); return setores.get(k); };
  for (const [x, y, w, l, h, a, tipo, nome] of F.torres) { const [m, ml, mz] = setor(x, y), e = alt(x, y) - 1, cor = VIDRO[(r() * VIDRO.length) | 0], c0 = C(cor[0]), c1 = C(cor[1]), ne = C(NEON[(r() * NEON.length) | 0]), H = e + h, em = t => mist(c0, c1, t);
    topos.push([x, y, H, w, nome]);
    if (tipo === 0) { // agulha em degraus, que afina e termina em antena
      const fr = [0, .36, .58, .75, .88, 1], es = [1, .82, .64, .47, .31]; for (let k = 0; k < 5; k++) { const p = ret(x, y, w, l, a + k * .2, es[k]); prisma(m, p, e + h * fr[k] * .9, p, e + h * fr[k + 1] * .9, em(fr[k]), em(fr[k + 1]), BR); }
      mz.box(x, e + h * .95, y, .9, h * .05, .9, a, CZ); ml.box(x, H + .8, y, 1.4, .8, 1.4, 0, C('#ff4238')); for (let k = 1; k < 5; k++) { const p = ret(x, y, w + .6, l + .6, a + k * .2, es[k - 1]); for (let i = 0; i < 4; i++) { const q = p[i], s = p[(i + 1) % 4]; ml.box((q[0] + s[0]) / 2, e + h * fr[k] * .9, (q[1] + s[1]) / 2, hyp(s[0] - q[0], s[1] - q[1]) / 2, .35, .25, -Math.atan2(s[1] - q[1], s[0] - q[0]), ne); } }
    } else if (tipo === 1) { // torcida
      const n = 14; for (let k = 0; k < n; k++) prisma(m, ret(x, y, w, l, a + k * .085, 1 - k * .02), e + h * k / n, ret(x, y, w, l, a + (k + 1) * .085, 1 - (k + 1) * .02), e + h * (k + 1) / n, em(k / n), em((k + 1) / n), k === n - 1 ? VD : 0);
      ml.box(x, H + 1.2, y, .5, 1.2, .5, 0, ne);
    } else if (tipo === 2) { // irmã do Lyall: fuste azul esguio, frisos brancos de cima a baixo e a antena de três cores
      const p = ret(x, y, w * .8, l * .8, a), q = ret(x, y, w * .8, l * .8, a, .62); prisma(m, p, e, p, e + h * .88, em(0), em(.9), BR); prisma(m, q, e + h * .88, q, e + h * .95, em(.8), em(1), BR);
      const ca = Math.cos(a), sa = Math.sin(a); for (const s of [-1, 1]) mz.box(x + s * ca * w * .41, e + h * .44, y + s * sa * w * .41, .8, h * .44, l * .43, -a, BR);
      let yy = e + h * .95; for (const [cc, hh, ww] of [['#12a84a', h * .022, 1.5], ['#e01b24', h * .018, 1.1], ['#ffd400', h * .014, .7]]) { ml.box(x, yy + hh, y, ww, hh, ww, a, C(cc)); yy += hh * 2; }
    } else if (tipo === 3) { // redonda, com anéis de jardim
      const R = Math.min(w, l) * .5, n = 14; for (let k = 0; k < 5; k++) { const y0 = e + h * k / 5 * .93, y1 = e + h * (k + 1) / 5 * .93; prisma(m, roda(x, y, R, n, a), y0, roda(x, y, R, n, a), y1, em(k / 5), em((k + 1) / 5), 0); prisma(mz, roda(x, y, R * 1.16, n, a), y1 - 1.1, roda(x, y, R * 1.16, n, a), y1, BR, BR, VD); }
      prisma(m, roda(x, y, R, n, a), e + h * .93, roda(x, y, R, n, a, .35), H, em(.95), em(1), BR); for (let k = 0; k < 6; k++) { const b = a + k * 1.047; mz.box(x + Math.cos(b) * R * 1.02, e + h * .93 - 2.6, y + Math.sin(b) * R * 1.02, .9, 1.5, .9, 0, VD); }
    } else if (tipo === 4) { // duas lâminas ligadas por passarelas
      const ca = Math.cos(a), sa = Math.sin(a); for (const s of [-1, 1]) { const p = ret(x + s * ca * w * .3, y + s * sa * w * .3, w * .34, l, a); prisma(m, p, e, p, e + h * (s > 0 ? 1 : .86), em(0), em(1), VD); }
      for (const f of [.42, .74]) mz.box(x, e + h * f, y, w * .2, 2.2, l * .22, -a, BR); ml.box(x, e + h * .74 + 2.6, y, w * .2, .2, l * .22, -a, ne);
    } else if (tipo === 5) { // o portal: duas pernas e a viga no alto, moldura dourada (lembra os pórticos das cidades do Golfo)
      const ca = Math.cos(a), sa = Math.sin(a); for (const s of [-1, 1]) { const p = ret(x + s * ca * w * .4, y + s * sa * w * .4, w * .2, l, a); prisma(m, p, e, p, e + h * .86, mist(OURO, c0, .25), OURO, 0); }
      const p = ret(x, y, w, l, a); prisma(m, p, e + h * .86, p, H, OURO, mist(OURO, BR, .4), BR); for (const s of [-1, 1]) ml.box(x + s * ca * w * .29, e + h * .43, y + s * sa * w * .29, .3, h * .43, .3, -a, C('#ffd98a'));
    } else { // lâmina com o topo em bisel
      const p = ret(x, y, w, l * .7, a); prisma(m, p, e, p, e + h * .78, em(0), em(.8), 0); prisma(m, p, e + h * .78, ret(x + Math.cos(a) * w * .3, y + Math.sin(a) * w * .3, w, l * .7, a, 1, .32), H, em(.8), em(1), BR);
      const ca = Math.cos(a), sa = Math.sin(a); ml.box(x - ca * w * .5 + sa * l * .36, e + h * .39, y - sa * w * .5 - ca * l * .36, .3, h * .39, .3, 0, ne);
    }
    // base: térreo recuado com marquise e jardim na calçada (a torre não sai direto do chão)
    const bp = ret(x, y, w * 1.25, l * 1.25, a); prisma(mz, bp, e - 2, bp, e + 6.5, ES, CZ, VD); }
  for (const [m, ml, mz] of setores.values()) for (const [q, mt] of [[m, mTorre], [mz, mLiso], [ml, mLuz]]) if (q.k) { const o = soma(new T.Mesh(uso(q.geo()), mt)); o.userData.partes = true; }

  // ---------- hologramas: placas de luz que flutuam ----------
  const holos = [], holo = (txt, x, y, h, larg, alto, rumo, cor = '#49e9ff', sub = '') => { const cv = tela(1024, Math.round(1024 * alto / larg), (c, w, hh) => { c.clearRect(0, 0, w, hh); const gr = c.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, cor + '55'); gr.addColorStop(.5, cor + '22'); gr.addColorStop(1, cor + '55'); c.fillStyle = gr; c.fillRect(0, 0, w, hh);
      c.strokeStyle = cor; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, hh - 12); c.fillStyle = 'rgba(255,255,255,.08)'; for (let j = 0; j < hh; j += 6) c.fillRect(0, j, w, 2); c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = cor; c.shadowBlur = 26; c.fillStyle = '#ffffff';
      let px = hh * (sub ? .5 : .62); c.font = `800 ${px}px "Russo One",sans-serif`; while (c.measureText(txt).width > w * .9) { px *= .94; c.font = `800 ${px}px "Russo One",sans-serif`; } c.fillText(txt, w / 2, hh * (sub ? .4 : .52)); c.fillText(txt, w / 2, hh * (sub ? .4 : .52));
      if (sub) { c.font = `700 ${hh * .2}px sans-serif`; c.fillStyle = cor; c.fillText(sub, w / 2, hh * .78); } }), t = uso(textura(cv)), mt = uso(new T.MeshBasicMaterial({ map: t, transparent: true, opacity: .9, side: T.DoubleSide, depthWrite: false, fog: false })), o = new T.Mesh(uso(new T.PlaneGeometry(larg, alto)), mt);
    o.position.set(x, h, y); o.rotation.y = -rumo - Math.PI / 2; soma(o, 6); holos.push({ o, mt, f: r() * 6 }); return o; };
  const rumoEm = s => { const a = ptAt(s - 6, 0), b = ptAt(s + 6, 0); return Math.atan2(b[1] - a[1], b[0] - a[0]); }, pista = (s, d = 0) => { const q = ptAt(s, d); return [q[0], q[1], elv(s)]; };
  { const q = pista(70); holo('GP LAJEADO 2075', q[0], q[1], q[2] + 11.5, 24, 3.4, rumoEm(70), '#49e9ff'); }
  { const t = topos[0]; holo('LAJEADO', t[0], t[1] + 40, t[2] * .62, 150, 26, 1.2, '#ffc247', 'V A L E   D O   T A Q U A R I   ·   2 0 7 5'); }
  { const q = pista(A.pasq - 40); holo('AV. ALBERTO PASQUALINI', q[0], q[1], q[2] + 10, 30, 3.2, rumoEm(A.pasq - 40), '#6dff9c', 'CALÇADÃO · CORREDOR DE AR 12 M'); }
  { const q = pista(A.dick + 140); holo('PARQUE DOS DICK', q[0], q[1], q[2] + 10, 22, 3, rumoEm(A.dick + 140), '#6dff9c'); }
  { const q = pista(A.vao[0] - 150); holo('SALTO SOBRE A BR-386', q[0], q[1], q[2] + 10, 26, 3, rumoEm(A.vao[0] - 150), '#ff4fd8', 'TREM MAGNÉTICO EMBAIXO'); }
  { const q = pista(A.torres + 60); holo('DISTRITO DAS TORRES', q[0], q[1], q[2] + 10, 26, 3, rumoEm(A.torres + 60), '#7a8cff'); }
  // Galo Pneus (patrocinador, nome real): holograma sobre a loja, que continua no mesmo endereço
  holo('GALO PNEUS', -203, -952, alt(-203, -952) + 21, 30, 6.5, rumoEm(A.pasq - 60), '#ff3b30', 'DESDE O SÉCULO XX NA PASQUALINI');

  // ---------- fábrica da Fruti em 2075: os mesmos galpões, brancos com a faixa verde, telhado solar, silos e doca de drones ----------
  let fabC = null; if (F.fab && F.fab.length) { const m = new Malha(), mz = new Malha(), VF = C('#1f8a3c'), SOL = C('#1d3157'), SOL2 = C('#2a4678'), BF = C('#f3f5f4'), IN = C('#cfd6da'); let sx = 0, sy = 0, n = 0;
    for (const pl of F.fab) { const p = []; for (let i = 0; i < pl.length; i += 2) { p.push([pl[i], pl[i + 1]]); sx += pl[i]; sy += pl[i + 1]; n++; } const e = Math.min(...p.map(q => alt(q[0], q[1]))) - .5, h = 17;
      prisma(mz, p, e, p, e + h - 3.2, BF, BF, 0); prisma(mz, p, e + h - 3.2, p, e + h, VF, VF, SOL);
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
      const den = (x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
      for (let x = x0 + 6; x < x1 - 5; x += 11) for (let y = y0 + 5; y < y1 - 4; y += 8) if (den(x - 4.5, y - 3) && den(x + 4.5, y + 3) && den(x - 4.5, y + 3) && den(x + 4.5, y - 3)) mz.box(x, e + h + .35, y, 4.6, .12, 3.1, 0, ((x + y) | 0) % 3 ? SOL2 : SOL); }
    sx /= n; sy /= n; fabC = [sx, sy, alt(sx, sy)]; const e = fabC[2];
    for (let k = 0; k < 6; k++) { const x = sx + 96 - (k % 3) * 12, y = sy + 52 + (k / 3 | 0) * 12, R = 4.6, hS = 24 + (k % 2) * 3, eb = alt(x, y); prisma(mz, roda(x, y, R, 12), eb, roda(x, y, R, 12), eb + hS, IN, BF, 0); prisma(mz, roda(x, y, R, 12), eb + hS, roda(x, y, R * .2, 12), eb + hS + 3, IN, BF, IN); mz.box(x, eb + hS * .6, y, R + .15, 1.1, R + .15, 0, VF); }
    soma(new T.Mesh(uso(mz.geo()), mLiso));
    holo('FRUTI', sx + 10, sy + 6, e + 46, 96, 26, rumoEm(A.fab + 300) + .5, '#6dff9c', 'F Á B R I C A   D E   L A J E A D O   ·   D E S D E   1 9 2 4'); }

  // ---------- corredores de ar: por onde voam os carros ----------
  const cam_ = []; // corredores: { p: [x, h, y]..., S: comprimento acumulado, L }
  const corredor = pts => { if (pts.length < 2) return; const S = [0]; for (let i = 1; i < pts.length; i++) S.push(S[i - 1] + hyp(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2])); cam_.push({ p: pts, S, L: S[S.length - 1] }); };
  const daPista = (s0, s1, d, dh, passo = 14, rel = 1) => { const p = []; for (let s = s0; s <= s1; s += passo) { const q = ptAt(s, d); p.push([q[0], rel ? Math.max(elv(s) + dh, alt(q[0], q[1]) + 9) : alt(q[0], q[1]) + dh, q[1]]); } return p; };
  // 1) sobre o calçadão da Pasqualini e a Bento Gonçalves: duas mãos, dois níveis, bem em cima de quem corre rente à rua
  for (const [d, h] of [[-9, 13], [9, 13], [-15, 21], [15, 21]]) { corredor(daPista(A.pasq - 170, A.pasqF + 150, d, h, 14, 0)); corredor(daPista(L - 330, L - 2, d * .9, h + 2, 14, 0)); corredor(daPista(2, A.matriz + 260, d * .9, h + 2, 14, 0)); }
  // 2) embaixo e ao lado da pista alta: dá para ver pelo chão de vidro
  for (const [a, b] of [[A.matriz + 330, A.vao[0] - 80], [A.vao[1] + 120, A.pasq - 260], [A.pasqF + 260, A.dick + 120], [A.dickF + 40, A.rioF]]) for (const [d, h] of [[-7, -9], [7, -13], [-26, -5], [26, -17], [44, 3], [-44, -2]]) corredor(daPista(a, b, d, h));
  // 3) sobre a BR-386
  if (F.trem && F.trem.length > 3) for (const [d, h] of [[-16, 26], [16, 26], [-24, 38], [24, 38]]) corredor(F.trem.map((q, i) => { const a = F.trem[Math.max(0, i - 1)], b = F.trem[Math.min(F.trem.length - 1, i + 1)], n = hyp(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] - (b[1] - a[1]) / n * d, alt(q[0], q[1]) + h, q[1] + (b[0] - a[0]) / n * d]; }));
  // 4) linhas altas entre os grupos de torres, como ruas no ar
  { const nos = [[150, 250], [-150, -1660], [-215, -620], [560, -1000], [-420, 700], [700, -250], [-650, -300], [900, 600], [-900, -1500]]; for (let i = 0; i < nos.length; i++) for (let j = i + 1; j < nos.length; j++) { if ((i * 7 + j * 3) % 3) continue; const a = nos[i], b = nos[j], h = 130 + ((i * 5 + j * 11) % 7) * 22, n = Math.ceil(hyp(b[0] - a[0], b[1] - a[1]) / 60), p = []; for (let k = 0; k <= n; k++) p.push([a[0] + (b[0] - a[0]) * k / n, h + Math.sin(k / n * Math.PI) * 14, a[1] + (b[1] - a[1]) * k / n]); corredor(p); corredor(p.map(q => [q[0] + 14, q[1] + 9, q[2] + 9]).reverse()); } }
  // 5) espiral em volta da torre mais alta
  { const t = topos[0], p = []; for (let k = 0; k <= 90; k++) { const a = k * .21; p.push([t[0] + Math.cos(a) * (70 + k * .5), alt(t[0], t[1]) + 60 + k * 4.6, t[1] + Math.sin(a) * (70 + k * .5)]); } corredor(p); corredor(p.map(q => [q[0], q[1] + 12, q[2]]).reverse()); }
  const NC = leve ? 110 : 300, carros = []; { const tot = cam_.reduce((s, c) => s + c.L, 0); for (let k = 0; k < NC; k++) { let u = r() * tot, c = cam_[0]; for (const q of cam_) { if (u < q.L) { c = q; break; } u -= q.L; } carros.push({ c, u, v: 22 + r() * 20, i: 0, f: r() * 6.28, k: .85 + r() * .5 }); } }
  // modelo: casco baixo, cabine de vidro, quatro turbinas com aro de luz (uns 4,6 m)
  const gCarro = (() => { const m = new Malha(), W = C('#ffffff'), V = C('#1c2b3a'), K = C('#30363c'); m.box(0, 0, 0, 2.2, .36, .92, 0, W); m.box(1.5, -.06, 0, .8, .26, .7, 0, W); m.box(-.2, .56, 0, 1.15, .3, .72, 0, V); m.box(-2.1, .5, 0, .35, .42, .06, 0, W); m.box(-2.0, .2, 0, .3, .06, 1.25, 0, W);
    for (const [a, b] of [[1.45, 1.22], [1.45, -1.22], [-1.45, 1.22], [-1.45, -1.22]]) { m.box(a, .02, b, .6, .13, .42, 0, K); m.box(a * .8, .02, b * .75, .3, .07, .16, 0, K); } return uso(m.geo()); })();
  const gLuzC = (() => { const m = new Malha(), Fr = C('#f4fbff'), Tr = C('#ff2a2a'), Az = C('#49e9ff'); m.box(2.32, .02, .55, .05, .08, .22, 0, Fr); m.box(2.32, .02, -.55, .05, .08, .22, 0, Fr); m.box(-2.22, .1, 0, .04, .07, .8, 0, Tr); for (const [a, b] of [[1.45, 1.22], [1.45, -1.22], [-1.45, 1.22], [-1.45, -1.22]]) m.box(a, -.14, b, .5, .03, .34, 0, Az); return uso(m.geo()); })();
  const mCarro = uso(new T.MeshLambertMaterial({ vertexColors: true })), iCarro = new T.InstancedMesh(gCarro, mCarro, NC), iLuzC = new T.InstancedMesh(gLuzC, mLuz, NC); iCarro.frustumCulled = iLuzC.frustumCulled = false; soma(iCarro); soma(iLuzC);
  { const COR = ['#f2f4f6', '#f2f4f6', '#d6dade', '#20262e', '#ffcf3f', '#e23b3b', '#2f7fe0', '#19b6a6', '#ff8a2b', '#8f6be8'], c = new T.Color(); for (let k = 0; k < NC; k++) iCarro.setColorAt(k, c.set(COR[(r() * COR.length) | 0])); iCarro.instanceColor.needsUpdate = true; }
  // sombra no chão de quem voa baixo (sem ela o carro parece colado na imagem)
  const gSom = uso(new T.CircleGeometry(1, 10)); gSom.rotateX(-Math.PI / 2); const iSom = new T.InstancedMesh(gSom, uso(new T.MeshBasicMaterial({ color: '#0a0e14', transparent: true, opacity: .26, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })), NC); iSom.frustumCulled = false; soma(iSom, 2);

  // ---------- drones de entrega: linhas retas entre os topos e as praças ----------
  const ND = leve ? 60 : 170, drones = []; for (let k = 0; k < ND; k++) { const a = topos[(r() * topos.length) | 0], b = topos[(r() * topos.length) | 0], s = r() * L, q = ptAt(s, (r() - .5) * 240), perto = k % 3 === 0;
    const o = perto ? [q[0], elv(s) + (r() - .5) * 30 + 6, q[1]] : [a[0], a[2] * (.3 + r() * .5), a[1]], d = perto ? [q[0] + (r() - .5) * 320, alt(q[0], q[1]) + 18 + r() * 50, q[1] + (r() - .5) * 320] : [b[0], b[2] * (.2 + r() * .5), b[1]];
    drones.push({ o, d, l: hyp(d[0] - o[0], d[1] - o[1], d[2] - o[2]) || 1, u: r(), v: 9 + r() * 8, f: r() * 6.28, carga: r() < .6 }); }
  const gDrone = (() => { const m = new Malha(), K = C('#2b3036'), W = C('#eef1f3'), O = C('#ff9a2b'); m.box(0, 0, 0, .28, .09, .28, 0, W); m.box(0, 0, 0, .75, .03, .05, .785, K); m.box(0, 0, 0, .75, .03, .05, -.785, K); for (const [a, b] of [[.53, .53], [.53, -.53], [-.53, .53], [-.53, -.53]]) m.box(a, .06, b, .3, .012, .3, 0, C('#8f979e')); m.box(0, -.28, 0, .24, .17, .24, 0, O); return uso(m.geo()); })();
  const iDrone = new T.InstancedMesh(gDrone, mCarro, ND + 4); iDrone.frustumCulled = false; soma(iDrone);
  const gPisca = uso(new T.BoxGeometry(.16, .16, .16)), iPisca = new T.InstancedMesh(gPisca, uso(new T.MeshBasicMaterial({ color: '#ffffff' })), ND + 4); iPisca.frustumCulled = false; soma(iPisca);
  { const c = new T.Color(); for (let k = 0; k < ND + 4; k++) iPisca.setColorAt(k, c.set(k >= ND ? '#ff2a2a' : k % 2 ? '#6dff9c' : '#ff4fd8')); iPisca.instanceColor.needsUpdate = true; }
  const camD = [0, 1, 2, 3].map(k => ({ x: 0, y: 0, h: 0, ok: 0, dl: [7.5, -7.5, 5, -5][k], df: [9, 14, -7, 22][k], dh: [3.2, 4.4, 5.2, 6.5][k] })); // drones de câmera: acompanham o jogador

  // ---------- show de drones: pontos de luz que desenham palavras no céu ----------
  const NS = leve ? 150 : 320, formas = ['2075', 'LAJEADO', 'GP'].map(t => { const cv = tela(240, 64, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 56px sans-serif'; let px = 56; while (c.measureText(t).width > w * .94) { px -= 2; c.font = `800 ${px}px sans-serif`; } c.fillText(t, w / 2, h / 2 + 2); }), d = cv.getContext('2d').getImageData(0, 0, 240, 64).data, p = [];
    for (let y = 0; y < 64; y += 2) for (let x = 0; x < 240; x += 2) if (d[(y * 240 + x) * 4] > 120) p.push([x - 120, 32 - y]); const o = []; for (let k = 0; k < NS; k++) o.push(p[Math.floor((k + .5) / NS * p.length)] || [0, 0]); return o; });
  const iShow = new T.InstancedMesh(uso(new T.BoxGeometry(1.3, 1.3, 1.3)), uso(new T.MeshBasicMaterial({ color: '#ffffff', fog: false })), NS); iShow.frustumCulled = false; soma(iShow);
  { const c = new T.Color(); for (let k = 0; k < NS; k++) iShow.setColorAt(k, c.set(['#eaffff', '#49e9ff', '#ffc247', '#ff4fd8'][k % 4])); iShow.instanceColor.needsUpdate = true; }
  const SH = (() => { const s = A.dick + 430, q = ptAt(s, 0), a = rumoEm(s); return { x: q[0], y: q[1], h: elv(s) + 58, cx: -Math.sin(a), cy: Math.cos(a), e: 1.15 }; })();

  // ---------- trem magnético: viga sobre o canteiro da BR-386 e a composição que passa embaixo do salto ----------
  let trem = null; if (F.trem && F.trem.length > 3) { const P0 = F.trem, pts = []; for (let i = 0; i + 1 < P0.length; i++) { const a = P0[Math.max(0, i - 1)], b = P0[i], c = P0[i + 1], d = P0[Math.min(P0.length - 1, i + 2)], n = Math.max(1, Math.round(hyp(c[0] - b[0], c[1] - b[1]) / 12)); for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; pts.push([.5 * (2 * b[0] + (c[0] - a[0]) * t + (2 * a[0] - 5 * b[0] + 4 * c[0] - d[0]) * t2 + (3 * b[0] - a[0] - 3 * c[0] + d[0]) * t3), .5 * (2 * b[1] + (c[1] - a[1]) * t + (2 * a[1] - 5 * b[1] + 4 * c[1] - d[1]) * t2 + (3 * b[1] - a[1] - 3 * c[1] + d[1]) * t3)]); } }
    const HV = 13.5, hs = pts.map(q => alt(q[0], q[1]) + HV); for (let k = 0; k < 6; k++) for (let i = 1; i + 1 < hs.length; i++) hs[i] = (hs[i - 1] + hs[i] * 2 + hs[i + 1]) / 4; const S = [0]; for (let i = 1; i < pts.length; i++) S.push(S[i - 1] + hyp(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const m = new Malha(), ml = new Malha(), CO = C('#dfe4e7'), PI = C('#b9c0c5'); for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1], l = hyp(b[0] - a[0], b[1] - a[1]), ru = Math.atan2(b[1] - a[1], b[0] - a[0]), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, h = (hs[i] + hs[i + 1]) / 2; m.box(x, h - .9, y, l / 2 + .3, .7, 1.5, -ru, CO); ml.box(x, h - .15, y, l / 2 + .3, .06, .12, -ru, C('#49e9ff')); if (i % 4 === 0) { const e = alt(a[0], a[1]); m.box(a[0], (e + hs[i] - 1.6) / 2, a[1], .9, (hs[i] - 1.6 - e) / 2, .9, -ru, PI); } }
    soma(new T.Mesh(uso(m.geo()), mLiso)); soma(new T.Mesh(uso(ml.geo()), mLuz));
    const gv = (() => { const v = new Malha(), W = C('#f6f8f9'), V = C('#18222e'), Z = C('#19b6a6'); v.box(0, 1.5, 0, 6.9, 1.35, 1.45, 0, W); v.box(0, 1.9, 0, 6.5, .42, 1.48, 0, V); v.box(0, .55, 0, 6.9, .16, 1.5, 0, Z); return uso(v.geo()); })(), NV = 7, iT = new T.InstancedMesh(gv, mCarro, NV * 2); iT.frustumCulled = false; soma(iT); trem = { pts, hs, S, L: S[S.length - 1], iT, NV, u: [0, S[S.length - 1] * .5], i: [0, 0] }; }

  // ---------- trilhos de luz da pista: um fio de cada lado, com pulsos que correm ----------
  const tTri = uso(textura(tela(128, 4, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#0d6f86'); gr.addColorStop(.72, '#1aa6c4'); gr.addColorStop(.9, '#d8fbff'); gr.addColorStop(1, '#0d6f86'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }), true)), mTri = uso(new T.MeshBasicMaterial({ map: tTri, side: T.DoubleSide }));
  { const PED = 300; for (let s0 = 0; s0 < L; s0 += PED) { const m = new Malha(), W = C('#ffffff'); for (let s = s0; s < Math.min(L, s0 + PED); s += 4) { if (CIR.vao && s + 4 > CIR.vao.a && s < CIR.vao.b) continue; const i = idxOf(s), j = idxOf(Math.min(L - .01, s + 4)); for (const sd of [-1, 1]) { const d0 = sd * (G.HWA[i] + .22), d1 = sd * (G.HWA[j] + .22), a = ptAt(s, d0), b = ptAt(Math.min(L - .01, s + 4), d1), ea = elv(s), eb = elv(Math.min(L - .01, s + 4));
        m.quad([a[0], ea + .06, a[1]], [b[0], eb + .06, b[1]], [b[0], eb + .24, b[1]], [a[0], ea + .24, a[1]], W, [s / 48 * sd, 0, (s + 4) / 48 * sd, 0, (s + 4) / 48 * sd, 1, s / 48 * sd, 1]); } } if (m.k) soma(new T.Mesh(uso(m.geo()), mTri)); } }

  const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(0, 0, 0, 'YXZ'), V1 = new T.Vector3(), V2 = new T.Vector3(1, 1, 1), Z0 = new T.Matrix4().makeScale(0, 0, 0);
  const em = (c, o) => { const S = c.S, p = c.p; let i = Math.min(o.i, S.length - 2); while (i > 0 && S[i] > o.u) i--; while (i < S.length - 2 && S[i + 1] < o.u) i++; o.i = i; const f = (o.u - S[i]) / (S[i + 1] - S[i] || 1), a = p[i], b = p[i + 1]; o.x = a[0] + (b[0] - a[0]) * f; o.h = a[1] + (b[1] - a[1]) * f; o.y = a[2] + (b[2] - a[2]) * f; o.ru = Math.atan2(b[2] - a[2], b[0] - a[0]); o.in = Math.atan2(b[1] - a[1], hyp(b[0] - a[0], b[2] - a[2])); };
  const info = { torres: F.torres.length, carros: NC, drones: ND, show: NS, corredores: cam_.length, trem: trem ? 1 : 0 };
  return { g, info, topos,
    quadro(G, dt, cam) {
      const t = relogio.value, anda = G.paused ? 0 : Math.min(dt, .1);
      // carros voadores
      for (let k = 0; k < NC; k++) { const o = carros[k], c = o.c; o.u += o.v * anda; if (o.u >= c.L) { o.u -= c.L; o.i = 0; } em(c, o); const dx = o.x - cam.x, dy = o.y - cam.y, d2 = dx * dx + dy * dy;
        if (d2 > 1500 * 1500) { iCarro.setMatrixAt(k, Z0); iLuzC.setMatrixAt(k, Z0); iSom.setMatrixAt(k, Z0); continue; }
        const e = d2 > 500 * 500 ? 1.7 : 1, bo = Math.sin(t * 1.3 + o.f) * .25; E.set(0, -o.ru, o.in + Math.sin(t * .9 + o.f) * .03); V1.set(o.x, o.h + bo, o.y); M.compose(V1, Q.setFromEuler(E), V2.set(o.k * e, o.k * e, o.k * e)); iCarro.setMatrixAt(k, M); iLuzC.setMatrixAt(k, M);
        const ch = alt(o.x, o.y), al = o.h - ch; if (al < 48 && d2 < 420 * 420) { const q = 2.4 + al * .03; M.makeScale(q, 1, q * .6); M.setPosition(o.x, ch + .18, o.y); iSom.setMatrixAt(k, M); } else iSom.setMatrixAt(k, Z0); }
      iCarro.instanceMatrix.needsUpdate = iLuzC.instanceMatrix.needsUpdate = iSom.instanceMatrix.needsUpdate = true;
      // drones de entrega
      for (let k = 0; k < ND; k++) { const o = drones[k]; o.u += o.v * anda / o.l; if (o.u > 1) { o.u = 0; const z = o.o; o.o = o.d; o.d = z; } const f = o.u, x = o.o[0] + (o.d[0] - o.o[0]) * f, h = o.o[1] + (o.d[1] - o.o[1]) * f + Math.sin(t * 2 + o.f) * .4, y = o.o[2] + (o.d[2] - o.o[2]) * f, dx = x - cam.x, dy = y - cam.y;
        if (dx * dx + dy * dy > 700 * 700) { iDrone.setMatrixAt(k, Z0); iPisca.setMatrixAt(k, Z0); continue; } const e = dx * dx + dy * dy > 200 * 200 ? 2.6 : 1.5; E.set(0, t * .4 + o.f, 0); V1.set(x, h, y); M.compose(V1, Q.setFromEuler(E), V2.set(e, e, e)); iDrone.setMatrixAt(k, M);
        if (Math.sin(t * 6 + o.f) > .2) { M.makeScale(e, e, e); M.setPosition(x, h + .22 * e, y); iPisca.setMatrixAt(k, M); } else iPisca.setMatrixAt(k, Z0); }
      // drones de câmera ao lado do jogador
      { const p = G.PL; for (let k = 0; k < 4; k++) { const o = camD[k], n = ND + k; if (!p) { iDrone.setMatrixAt(n, Z0); iPisca.setMatrixAt(n, Z0); continue; } const c = Math.cos(p.a), s = Math.sin(p.a), tx = p.x + c * o.df - s * o.dl, ty = p.y + s * o.df + c * o.dl, th = elv(p.s) + (p.hz || 0) + o.dh + Math.sin(t * 1.7 + k) * .3, q = o.ok ? 1 - Math.exp(-anda * 3.2) : 1; o.x += (tx - o.x) * q; o.y += (ty - o.y) * q; o.h += (th - o.h) * q; o.ok = 1;
          E.set(0, -Math.atan2(p.y - o.y, p.x - o.x), 0); V1.set(o.x, o.h, o.y); M.compose(V1, Q.setFromEuler(E), V2.set(1.25, 1.25, 1.25)); iDrone.setMatrixAt(n, M); if (Math.sin(t * 5 + k) > 0) { M.makeScale(1.3, 1.3, 1.3); M.setPosition(o.x, o.h + .3, o.y); iPisca.setMatrixAt(n, M); } else iPisca.setMatrixAt(n, Z0); } }
      iDrone.instanceMatrix.needsUpdate = iPisca.instanceMatrix.needsUpdate = true;
      // show de drones: troca de palavra a cada 9 s, com 2 s de viagem
      { const per = 9, k0 = Math.floor(t / per) % formas.length, k1 = (k0 + 1) % formas.length, f = clamp((t % per - 7) / 2, 0, 1), mf = f * f * (3 - 2 * f), a = formas[k0], b = formas[k1]; for (let k = 0; k < NS; k++) { const u = a[k][0] + (b[k][0] - a[k][0]) * mf, v = a[k][1] + (b[k][1] - a[k][1]) * mf, w = Math.sin(mf * Math.PI) * Math.sin(k * 12.9898) * 14; M.makeScale(1, 1, 1); M.setPosition(SH.x + SH.cx * u * SH.e + SH.cy * w, SH.h + v * SH.e + Math.sin(t * 1.1 + k) * .25, SH.y + SH.cy * u * SH.e - SH.cx * w); iShow.setMatrixAt(k, M); } iShow.instanceMatrix.needsUpdate = true; }
      // trem magnético: duas composições, uma em cada sentido da viga
      if (trem) { const { pts, hs, S, L: LT, iT, NV } = trem; for (let c = 0; c < 2; c++) { trem.u[c] = (trem.u[c] + 62 * anda) % LT; for (let k = 0; k < NV; k++) { let u = trem.u[c] - k * 14.2; if (u < 0) u += LT; if (c) u = LT - u; let i = Math.min(trem.i[c], S.length - 2); while (i > 0 && S[i] > u) i--; while (i < S.length - 2 && S[i + 1] < u) i++; if (!k) trem.i[c] = i; const f = (u - S[i]) / (S[i + 1] - S[i] || 1), a = pts[i], b = pts[i + 1]; E.set(0, -Math.atan2(b[1] - a[1], b[0] - a[0]), 0); V1.set(a[0] + (b[0] - a[0]) * f, hs[i] + (hs[i + 1] - hs[i]) * f - .2 + (c ? 0 : 0), a[1] + (b[1] - a[1]) * f); M.compose(V1, Q.setFromEuler(E), V2.set(1, 1, 1)); iT.setMatrixAt(c * NV + k, M); } } iT.instanceMatrix.needsUpdate = true; }
      // hologramas tremulam; os trilhos de luz correm
      for (const h of holos) h.mt.opacity = .8 + Math.sin(t * 3.1 + h.f) * .07 + (Math.sin(t * 23 + h.f * 7) > .96 ? -.25 : 0);
      tTri.offset.x = -t * .9;
    },
    dispose() { lixo.forEach(o => o.dispose()); for (const o of [iCarro, iLuzC, iSom, iDrone, iPisca, iShow, trem && trem.iT]) o && o.dispose(); } };
}

// ---------- kart elétrico que flutua: as rodas deitam e viram turbinas, com um disco de luz embaixo; o kart sobe um palmo e balança ----------
// o: kart 3D de karts.js ({ g, corpo, rodas, fogo }); k: o kart do jogo; liga: a pista atual é de flutuar
const gDisco = new T.CircleGeometry(1, 14).rotateX(-Math.PI / 2), mDisco = new T.MeshBasicMaterial({ color: '#58e6ff', transparent: true, opacity: .55, depthWrite: false }), mNucleo = new T.MeshBasicMaterial({ color: '#eaffff', transparent: true, opacity: .8, depthWrite: false });
export function flutuaKart(o, k, t, liga) {
  if (!liga) { if (o.flu) { for (const q of o.flu.luz) q.visible = false; for (const w of o.rodas) w.pivo.rotation.x = 0; o.fogo.material.color.set('#ff9a1f'); o.flu.on = false; } return; }
  if (!o.flu) { const luz = []; for (const w of o.rodas) { const d = new T.Mesh(gDisco, mDisco), n = new T.Mesh(gDisco, mNucleo); d.scale.setScalar(w.r * 1.55); n.scale.setScalar(w.r * .7); d.position.set(w.pivo.position.x, -.05, w.pivo.position.z * 1.12); n.position.copy(d.position); n.position.y = -.04; d.renderOrder = n.renderOrder = 3; o.g.add(d, n); luz.push(d, n); }
    const b = new T.Mesh(gDisco, mDisco); b.scale.set(.8, 1, .34); b.position.set(0, -.02, 0); b.renderOrder = 3; o.g.add(b); luz.push(b); o.flu = { luz, on: false }; }
  if (!o.flu.on) { for (const q of o.flu.luz) q.visible = true; o.fogo.material.color.set('#6fe9ff'); o.flu.on = true; }
  const v = Math.abs(k.v || 0), no = k.air || k.hz > .05 ? 0 : 1, sobe = .3 + Math.sin(t * 2.6 + (k.ci || 0) * 1.7) * .035 + Math.min(.08, v * .0012);
  o.g.position.y += sobe; for (const w of o.rodas) { const s = Math.sign(w.pivo.position.z) || 1; w.pivo.rotation.order = 'YXZ'; w.pivo.rotation.x = s * 1.5; }
  const p = .82 + Math.sin(t * 17 + (k.ci || 0)) * .1 + Math.min(.25, v * .004); for (let i = 0; i < o.flu.luz.length; i++) { const q = o.flu.luz[i]; q.position.y = -sobe + .045 + (i % 2) * .01; q.castShadow = false; } mDisco.opacity = .42 * p; void no;
}
