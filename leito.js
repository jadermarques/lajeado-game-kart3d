// Pista 25, tubo de vidro pelo leito do Rio Taquari: tudo o que se vê POR FORA do vidro.
// Fundo do rio (areia, pedras, troncos, plantas, um barco afundado), a superfície vista por baixo e por cima, raios de sol,
// cardumes (dourado, pintado, jundiá, cascudo, lambari), bolhas, iates ancorados com gente, barcos de pesca e jet skis que
// correm ao lado do kart. Tudo é enfeite: nada entra no tubo nem muda a aderência.
// INVENTADO: a fundura do rio (não há medição pública do leito), o tubo, os barcos e onde eles ficam. O curso do rio é o do mapa.
import * as T from './three.module.min.js';
import { Malha, C, tela, textura, sorteio, clamp } from './malha.js';

const ESPECIES = [ // nome, comprimento (m), cor do lombo, cor da barriga, altura sobre o fundo (0 = fundo, 1 = superfície), peixes por cardume
  ['dourado', .85, '#d9a521', '#f4dc7a', .55, 16], ['pintado', 1.25, '#6f7a78', '#d8d6c4', .18, 7], ['jundia', .55, '#7b6a4c', '#cdbf9a', .3, 14],
  ['cascudo', .4, '#3b3a33', '#6a6552', .04, 9], ['lambari', .16, '#c9d3d6', '#f2f5f5', .8, 40], ['piava', .38, '#9fa58c', '#e4e3cf', .62, 22]];
const CASCOS = ['#f4f5f3', '#f4f5f3', '#e9ecee', '#1d2f4a', '#f4f5f3'], ROUPAS = ['#e63946', '#1d6fb8', '#ffd23f', '#f2f2f0', '#2a9d4a', '#f28c28', '#00a6a6', '#d94f8a'], PELES = ['#f1c9a5', '#d9a77c', '#a8714a', '#7a4f33'];

export function montaLeito(G, P, relogio, leve) {
  const { L, N, DS, ptAt, elv, CIR } = G, R = CIR.leito, ZA = R.za, FUNDO = R.fundo || 13, r = sorteio(2525);
  const g = new T.Group(); g.name = 'leito'; const lixo = [], uso = o => { lixo.push(o); return o; }, lamb = o => uso(new T.MeshLambertMaterial(o)), basico = o => uso(new T.MeshBasicMaterial(o));
  const modo = s => R.modo[clamp(Math.round(s / (R.passo || 2)), 0, R.modo.length - 1)];
  const eixo = s => { const a = ptAt(s, 0), b = ptAt(Math.min(s + 2, L - .1), 0), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [a[0], a[1], dx / l, dy / l]; };
  const fora = (s, d) => { const e = eixo(s); return [e[0] - e[3] * d, e[1] + e[2] * d, Math.atan2(e[3], e[2])]; };
  // fundo ondulado: mais raso perto das margens
  // distância do eixo até a margem, de cada lado (medida a cada 8 m em circuito.py)
  const beira = (s, sd) => { const q = R.mg[clamp(Math.round(s / 8), 0, R.mg.length - 1)]; return sd < 0 ? q[0] : q[1]; };
  // fundo ondulado, que sobe até a linha d'água nos últimos 30 m antes da margem
  const zf = (x, y, d, s) => { const f = s === undefined ? 1 : clamp((beira(s, d) - Math.abs(d)) / 30, -.04, 1), k = f * f * (3 - 2 * f); return ZA - FUNDO * k + (Math.sin(x * .031) * .9 + Math.sin(y * .043 + 1.3) * .8 + Math.sin((x + y) * .11) * .25) * k; };
  const malha = (m, mat, ordem) => { if (!m.k) return; const o = new T.Mesh(uso(m.geo()), mat); if (ordem) o.renderOrder = ordem; g.add(o); return o; };

  const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V1 = new T.Vector3(), V2 = new T.Vector3(), COR = new T.Color();
  // ---------- fundo do rio e superfície, em pedaços de 240 m ----------
  const tAreia = uso(textura(tela(256, 256, (c, w) => { c.fillStyle = '#8a7a58'; c.fillRect(0, 0, w, w); for (let i = 0; i < 2600; i++) { c.fillStyle = ['#7a6b4c', '#9a8a66', '#6c6046', '#a39572', '#5f5a44'][i % 5]; c.fillRect(r() * w, r() * w, 1 + r() * 3, 1 + r() * 2); }
    c.strokeStyle = 'rgba(60,52,36,.35)'; c.lineWidth = 2; for (let y = 6; y < w; y += 16) { c.beginPath(); for (let x = 0; x <= w; x += 8) c.lineTo(x, y + Math.sin(x * .098 + y) * 3); c.stroke(); } }), true));
  const mFundo = lamb({ map: tAreia, vertexColors: true });
  const tAgua = uso(textura(tela(256, 256, (c, w) => { c.fillStyle = '#5fae9a'; c.fillRect(0, 0, w, w); for (let i = 0; i < 90; i++) { const x = r() * w, y = r() * w, a = 14 + r() * 30; for (const [ox, oy] of [[0, 0], [w, 0], [-w, 0], [0, w], [0, -w]]) { const q = c.createRadialGradient(x + ox, y + oy, 1, x + ox, y + oy, a); q.addColorStop(0, 'rgba(235,255,240,.55)'); q.addColorStop(.5, 'rgba(150,220,200,.18)'); q.addColorStop(1, 'rgba(90,170,150,0)'); c.fillStyle = q; c.fillRect(x + ox - a, y + oy - a, a * 2, a * 2); } } }), true));
  const mAgua = basico({ map: tAgua, transparent: true, opacity: .8, side: T.DoubleSide, color: '#cfeee2' });
  const mSaia = basico({ color: '#3f9482', transparent: true, opacity: .8, side: T.DoubleSide, depthWrite: false }), saias = [];
  const LARG = 60, PASSO = 8, PED = 720, VAO = (R.raio || 6.05) + .1, HT0 = R.teto || 5.4, SUP = ZA + .12; // a água fica 12 cm acima do chão do motor, que ali é a própria cota do rio
  for (let s0 = 0; s0 < L; s0 += PED) {
    const f = new Malha(), a = new Malha(), sa = new Malha();
    for (let s = s0; s < Math.min(L - PASSO, s0 + PED); s += PASSO) {
      const fx = u => { const e = beira(u, -1), d = beira(u, 1); return [-e - 2, -e * .72, -e * .45, -20, -7, 7, 20, d * .45, d * .72, d + 2]; }, A = fx(s), B = fx(s + PASSO);
      for (let k = 0; k < A.length - 1; k++) { const q = [[s, A[k]], [s + PASSO, B[k]], [s + PASSO, B[k + 1]], [s, A[k + 1]]].map(([u, d]) => { const p = fora(u, d); return [p[0], zf(p[0], p[1], d, u), p[1]]; });
        const esc = .62 + .3 * Math.sin(q[0][0] * .07) * Math.sin(q[0][2] * .05), col = new T.Color(esc, esc * 1.02, esc * .95); f.quad(q[3], q[2], q[1], q[0], col, q.flatMap(p => [p[0] / 9, p[2] / 9]), [0, 1, 0]); }
      const ag = u => { const e = beira(u, -1), d = beira(u, 1); return [-e - 8, -e * .5, -VAO, VAO, d * .5, d + 8]; }, WA = ag(s), WB = ag(s + PASSO);
      const vao = elv(s) + HT0 + .4 > ZA || elv(s + PASSO) + HT0 + .4 > ZA; // o vão só existe onde o teto do tubo passa da linha d'água
      for (const k of vao ? [0, 1, 3, 4] : [0, 1, 2, 3, 4]) { const w = [[s, WA[k]], [s + PASSO, WB[k]], [s + PASSO, WB[k + 1]], [s, WA[k + 1]]].map(([u, d]) => { const p = fora(u, d); return [p[0], SUP, p[1]]; }); a.quad(w[3], w[2], w[1], w[0], C('#ffffff'), w.flatMap(p => [p[0] / 26, p[2] / 26]), [0, 1, 0]); } // a água não entra no tubo: fica um vão de VAO metros de cada lado do eixo
      if (vao) for (const d of [-VAO - .05, VAO + .05]) { const p = fora(s, d), q = fora(s + PASSO, d); sa.quad([p[0], SUP - 7, p[1]], [q[0], SUP - 7, q[1]], [q[0], SUP, q[1]], [p[0], SUP, p[1]], C('#ffffff'), [0, 0, 1, 0, 1, 1, 0, 1]); }
    }
    malha(f, mFundo); malha(a, mAgua, 6); { const o = malha(sa, mSaia, 5); if (o) saias.push(o); }
  }

  // ---------- arcos de aço do tubo (a cada 12 m, na pista toda menos ao ar livre) e o vidro dos trechos meio fora da água ----------
  const RT = R.raio || 6.05, HT = R.teto || 5.4;
  { const na = [], ACO = lamb({ color: '#e4e9ec' }); for (let s = 6; s < L - 2; s += 12) if (elv(s) < ZA + .35) na.push(s); // no trecho ao ar livre não há tubo
    const arcos = new T.InstancedMesh(uso(new T.BoxGeometry(1, 1, 1)), ACO, na.length * 3); arcos.frustumCulled = false; g.add(arcos); let c = 0;
    for (const s of na) { const e = eixo(s), y = elv(s), rot = -Math.atan2(e[3], e[2]); E.set(0, rot, 0); Q.setFromEuler(E);
      for (const d of [-RT, RT]) { const p = fora(s, d); V1.set(p[0], y + HT / 2, p[1]); M.compose(V1, Q, V2.set(.22, HT, .22)); arcos.setMatrixAt(c++, M); }
      V1.set(e[0], y + HT, e[1]); M.compose(V1, Q, V2.set(.22, .22, RT * 2 + .22)); arcos.setMatrixAt(c++, M); }
    const mVid = lamb({ color: '#bfe6f5', transparent: true, opacity: .17, side: T.DoubleSide, depthWrite: false });
    for (const [a, b] of R.meio || []) for (let c0 = a; c0 < b; c0 += 240) { const v = new Malha(), BR = C('#ffffff');
      for (let s = c0; s < Math.min(b, c0 + 240); s += 4) { const y0 = elv(s), y1 = elv(s + 4); for (const d of [-RT, RT]) { const p = fora(s, d), q = fora(s + 4, d); v.quad([p[0], y0, p[1]], [q[0], y1, q[1]], [q[0], y1 + HT, q[1]], [p[0], y0 + HT, p[1]], BR); }
        const p = fora(s, -RT), q = fora(s + 4, -RT), p2 = fora(s, RT), q2 = fora(s + 4, RT); v.quad([p[0], y0 + HT, p[1]], [q[0], y1 + HT, q[1]], [q2[0], y1 + HT, q2[1]], [p2[0], y0 + HT, p2[1]], BR, null, [0, 1, 0]); }
      malha(v, mVid, 9); } }

  // ---------- pedras, troncos e plantas do fundo ----------
  const inst = (geo, mat, n) => { const o = new T.InstancedMesh(uso(geo), mat, n); o.frustumCulled = false; g.add(o); return o; };
  const livre = d => Math.abs(d) > 7.5; // nada a menos de 7,5 m do eixo: ali passa o tubo
  { const NP = leve ? 500 : 1500, ped = inst(new T.IcosahedronGeometry(1, 0), lamb({ color: '#ffffff' }), NP);
    for (let i = 0; i < NP; i++) { const s = r() * (L - 10), d = (8 + r() * r() * (LARG - 12)) * (r() < .5 ? -1 : 1), p = fora(s, d), t = .3 + r() * r() * 2.4; V1.set(p[0], zf(p[0], p[1], d, s) + t * .25, p[1]); E.set(r() * 3, r() * 6, r() * 3); M.compose(V1, Q.setFromEuler(E), V2.set(t * (1 + r()), t * .7, t * (1 + r() * .6))); ped.setMatrixAt(i, M); const c = .28 + r() * .22; ped.setColorAt(i, COR.setRGB(c, c * 1.03, c * .92)); }
    const NT = leve ? 30 : 70, tro = inst(new T.CylinderGeometry(.32, .45, 1, 7), lamb({ color: '#4a3b28' }), NT);
    for (let i = 0; i < NT; i++) { const s = r() * (L - 10), d = (9 + r() * (LARG - 16)) * (r() < .5 ? -1 : 1), p = fora(s, d), c = 5 + r() * 9; V1.set(p[0], zf(p[0], p[1], d, s) + .3 + r() * .8, p[1]); E.set(1.57 + (r() - .5) * .5, r() * 6, (r() - .5) * .4); M.compose(V1, Q.setFromEuler(E), V2.set(1 + r(), c, 1 + r())); tro.setMatrixAt(i, M); } }
  // plantas: folhas em cruz que balançam com a correnteza (o balanço é feito no vértice)
  const uT = { value: 0 };
  { const NA = leve ? 1200 : 3600, f = new Malha(), V = C('#3f8a4a');
    for (const a of [0, 1.05, 2.1]) { const c = Math.cos(a) * .5, s = Math.sin(a) * .5; f.quad([-c, 0, -s], [c, 0, s], [c * .3, 1, s * .3], [-c * .3, 1, -s * .3], V, [0, 0, 1, 0, 1, 1, 0, 1], [0, 1, 0]); }
    const mat = lamb({ color: '#ffffff', side: T.DoubleSide, vertexColors: true }); mat.onBeforeCompile = sh => { sh.uniforms.uT = uT; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat fz=instanceMatrix[3][0]*.3+instanceMatrix[3][2]*.2;transformed.x+=sin(uT*1.3+fz)*.28*position.y*position.y;transformed.z+=cos(uT*.9+fz)*.16*position.y*position.y;\n#endif'); };
    const alg = inst(f.geo(), mat, NA);
    for (let i = 0; i < NA; i++) { const s = r() * (L - 10), d = (7.5 + r() * r() * (LARG - 14)) * (r() < .5 ? -1 : 1), p = fora(s + (r() - .5) * 6, d + (r() - .5) * 6), h = .8 + r() * 2.6; V1.set(p[0], zf(p[0], p[1], d, s) - .05, p[1]); E.set(0, r() * 6, 0); M.compose(V1, Q.setFromEuler(E), V2.set(.5 + r() * .7, h, .5 + r() * .7)); alg.setMatrixAt(i, M); const c = .5 + r() * .5; alg.setColorAt(i, COR.setRGB(c * .7, c, c * .55)); } }

  // ---------- barco afundado (num trecho de fundo) ----------
  const naufragios = [];
  { const trechos = []; let a = -1; for (let s = 0; s < L; s += 10) { const m = modo(s) === 'F'; if (m && a < 0) a = s; if (!m && a >= 0) { trechos.push([a, s]); a = -1; } }
    const m = new Malha(), MAD = C('#5a4a34'), MAD2 = C('#43382a'), FER = C('#6b4630');
    trechos.filter(t => t[1] - t[0] > 300).slice(0, leve ? 1 : 3).forEach((t, k) => { const s = (t[0] + t[1]) / 2 + (k % 2 ? 60 : -40), d = k % 2 ? -17 : 15, p = fora(s, d), y = zf(p[0], p[1], d, s), rot = -p[2] + .5 + k, cs = Math.cos(rot), sn = Math.sin(rot), em = (u, v, w) => [p[0] + u * cs + w * sn, y + v, p[1] - u * sn + w * cs];
      naufragios.push([p[0], y, p[1], s]);
      for (let i = -5; i < 5; i++) { const w0 = 2.2 * (1 - (i / 6.2) ** 2), w1 = 2.2 * (1 - ((i + 1) / 6.2) ** 2), x0 = i * 1.6, x1 = x0 + 1.6; // casco tombado, costado de tábuas
        m.quad(em(x0, .2, -w0), em(x1, .2, -w1), em(x1, 2.3, -w1 - .5), em(x0, 2.3, -w0 - .5), i % 2 ? MAD : MAD2); m.quad(em(x0, .2, w0), em(x0, 1.1, w0 + .4), em(x1, 1.1, w1 + .4), em(x1, .2, w1), i % 2 ? MAD2 : MAD); m.quad(em(x0, .2, -w0), em(x0, .2, w0), em(x1, .2, w1), em(x1, .2, -w1), MAD2); }
      m.box(...em(-1, 2.6, 0), .12, 2.6, .12, rot, MAD2); m.box(...em(2.2, 1.3, .3), 1.1, .9, 1, rot, FER); });
    malha(m, lamb({ vertexColors: true, side: T.DoubleSide })); }

  // ---------- cardumes ----------
  const peixe = new Malha(); { const B = C('#ffffff'), n = [0, 0, 1];
    const a = [.5, 0, 0], b = [-.28, 0, 0], c = [.08, .17, 0], d = [.08, -.15, 0], e = [.1, 0, .075], f = [.1, 0, -.075];
    for (const [p, q, s] of [[a, c, e], [c, b, e], [b, d, e], [d, a, e], [c, a, f], [b, c, f], [d, b, f], [a, d, f]]) peixe.tri(p, q, s, B, null, n);
    peixe.tri([-.26, 0, 0], [-.5, .17, 0], [-.5, -.17, 0], B, null, n); peixe.tri([-.26, 0, 0], [-.5, -.17, 0], [-.5, .17, 0], B, null, n); peixe.tri([.12, .16, 0], [-.1, .27, 0], [-.12, .12, 0], B, null, n); }
  const gPeixe = peixe.geo(); gPeixe.computeVertexNormals();
  const cardumes = [], NCARD = leve ? 28 : 52, JAN = 208; // os cardumes ficam numa janela de 208 m em volta do kart: a água turva não deixa ver mais longe que isso
  for (let k = 0; k < NCARD; k++) { const e = ESPECIES[k % ESPECIES.length], s = 80 + (k + r() * .8) * (L - 200) / NCARD, md = modo(s), prof = ZA - (md === 'F' ? FUNDO : Math.min(FUNDO, 7));
    cardumes.push({ e, s, k, cima: k % 4 === 3, d: k % 4 === 3 ? (r() - .5) * 7 : (RT + .8 + r() * r() * 7) * (r() < .5 ? -1 : 1), y: prof + .6 + e[4] * (ZA - 1.2 - prof - .6), n: Math.min(44, Math.round(e[5] * (.9 + r() * .7))), f: r() * 9, v: (.6 + r() * 1.2) * (r() < .5 ? -1 : 1), c1: new T.Color(e[2]), c2: new T.Color(e[3]) }); }
  const POR = 44, peixes = inst(gPeixe, lamb({ color: '#ffffff', side: T.DoubleSide }), cardumes.length * POR);
  { let c = 0; for (const b of cardumes) for (let k = 0; k < POR; k++) peixes.setColorAt(c++, COR.copy(b.c1).lerp(b.c2, (k * .37) % 1 * .6)); M.makeScale(0, 0, 0); for (let i = 0; i < cardumes.length * POR; i++) peixes.setMatrixAt(i, M); }

  // ---------- bolhas ----------
  const NB = leve ? 60 : 160, bolhas = inst(new T.SphereGeometry(.06, 6, 4), basico({ color: '#dff6f0', transparent: true, opacity: .6 }), NB), bol = [];
  for (let i = 0; i < NB; i++) bol.push({ s: r() * (L - 20), d: (4.6 + r() * 5) * (r() < .5 ? -1 : 1), f: r() * 40, v: .7 + r() * 1.1, t: .6 + r() * 2.2 });

  // ---------- raios de sol: lâminas claras que descem da superfície, perto da câmera ----------
  const NR = leve ? 10 : 22, tRaio = uso(textura(tela(32, 128, (c, w, h) => { const q = c.createLinearGradient(0, 0, w, 0); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.5, 'rgba(255,255,255,1)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-in'; const v = c.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = v; c.fillRect(0, 0, w, h); }))), raios = inst(new T.PlaneGeometry(1, 1), basico({ map: tRaio, color: '#d8ffe9', transparent: true, opacity: .16, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending, fog: false }), NR); raios.renderOrder = 7;
  const rai = []; for (let i = 0; i < NR; i++) rai.push({ a: r() * 6.28, R: 13 + r() * 36, w: 1 + r() * 2.2, f: r() * 9, i: .45 + r() * .3 });

  // ---------- barcos: iates ancorados, barcos de pesca e jet skis ----------
  const pessoa = (m, x, y, z, k, senta) => { const rp = C(ROUPAS[k % ROUPAS.length]), pl = C(PELES[k % PELES.length]), h = senta ? .55 : 1; m.box(x, y + h * .45, z, .17, h * .45, .12, k, C('#2b3a55')); m.box(x, y + h * .9 + .28, z, .2, .3, .13, k, rp); m.box(x, y + h * .9 + .7, z, .1, .11, .1, k, pl); if (k % 3 === 0) m.box(x, y + h * .9 + .83, z, .14, .03, .14, k, C('#f2f2f0')); };
  function iate(comp, conv, k) { // casco com proa afilada, obra viva vermelha (o que se vê por baixo), conveses brancos, vidro escuro, gente
    const m = new Malha(), BR = C(CASCOS[k % CASCOS.length]), VM = C('#8f2a22'), VD = C('#16202b'), DK = C('#b98a55'), CR = C('#e9ecee'), bw = comp * .115, NS = 12, per = [];
    for (let i = 0; i <= NS; i++) { const u = i / NS, x = (u - .5) * comp, w = bw * (u < .62 ? 1 - .12 * (1 - u / .62) ** 2 : Math.cos((u - .62) / .38 * 1.45)), q = u > .9 ? (u - .9) * 6 : 0; per.push([x, Math.max(.06, w), q]); }
    for (let i = 0; i < NS; i++) { const a = per[i], b = per[i + 1]; for (const sd of [-1, 1]) { const A = [a[0], -1.15 + a[2], 0], B = [b[0], -1.15 + b[2], 0], A1 = [a[0], 0, a[1] * sd * .82], B1 = [b[0], 0, b[1] * sd * .82], A2 = [a[0], 1.5, a[1] * sd], B2 = [b[0], 1.5, b[1] * sd];
        if (sd > 0) { m.quad(A, B, B1, A1, VM); m.quad(A1, B1, B2, A2, BR); } else { m.quad(B, A, A1, B1, VM); m.quad(B1, A1, A2, B2, BR); } }
      m.quad([a[0], 1.5, -a[1]], [a[0], 1.5, a[1]], [b[0], 1.5, b[1]], [b[0], 1.5, -b[1]], DK, null, [0, 1, 0]); }
    m.quad([per[0][0], -1.15, 0], [per[0][0], 1.5, -per[0][1]], [per[0][0], 1.5, per[0][1]], [per[0][0], 0, per[0][1] * .82], BR);
    let y = 1.5, c0 = -comp * .3, c1 = comp * .2, w = bw * .78; for (let n = 0; n < conv; n++) { const cx = (c0 + c1) / 2, hx = (c1 - c0) / 2; m.box(cx, y + 1.05, 0, hx, 1.05, w, 0, CR); m.box(cx, y + 1.15, 0, hx + .02, .42, w + .02, 0, VD); m.box(cx - .4, y + 2.16, 0, hx + .9, .07, w + .35, 0, BR); y += 2.2; c0 += comp * .05; c1 -= comp * .1; w *= .86; }
    m.box((c0 + c1) / 2 - 1, y + 1.2, 0, .08, 1.2, .08, 0, CR); m.box((c0 + c1) / 2 - 1, y + 2.1, 0, .1, .1, .9, 0, CR); m.box(comp * .34, 1.95, 0, .05, .45, bw * .5, 0, CR);
    const np = 4 + (k * 3) % 6; for (let i = 0; i < np; i++) { const pr = i % 3 === 0; pessoa(m, pr ? comp * (.26 + .05 * i / np) : -comp * (.36 + .08 * (i / np)), 1.5, (((i * 7 + k) % 5) / 4 - .5) * bw * 1.2, i + k * 5, i % 4 === 1); }
    return m; }
  function pesca(k) { const m = new Malha(), c = C(['#2f6f9f', '#3c8a5a', '#b5532a', '#d6c26a'][k % 4]), F = C('#5b4a36'), comp = 6.5, bw = .95;
    for (let i = 0; i < 6; i++) { const u0 = i / 6, u1 = (i + 1) / 6, w = u => bw * (u < .6 ? 1 : Math.cos((u - .6) / .4 * 1.4)), x0 = (u0 - .5) * comp, x1 = (u1 - .5) * comp; for (const sd of [-1, 1]) { const A = [x0, -.4, 0], B = [x1, -.4, 0], A2 = [x0, .5, w(u0) * sd], B2 = [x1, .5, w(u1) * sd]; sd > 0 ? m.quad(A, B, B2, A2, c) : m.quad(B, A, A2, B2, c); } m.quad([x0, .1, -w(u0) * .8], [x0, .1, w(u0) * .8], [x1, .1, w(u1) * .8], [x1, .1, -w(u1) * .8], F, null, [0, 1, 0]); }
    m.box(-comp * .46, .3, 0, .16, .4, .2, 0, C('#2b2d31')); pessoa(m, -1.6, .1, 0, k, true); if (k % 2) pessoa(m, .9, .1, .1, k + 3, true); m.box(.9, 1.7, .9, .02, .02, 1.5, .4, C('#c8c2b0')); return m; }
  function jet(k) { const m = new Malha(), c = C(['#e63946', '#ffd23f', '#1d6fb8', '#f2f2f0', '#2a9d4a', '#f28c28'][k % 6]), PR = C('#1c1e22');
    m.box(0, .18, 0, 1.45, .3, .52, 0, c); m.box(1.25, .34, 0, .45, .2, .34, 0, c); m.box(.1, .55, 0, .75, .16, .3, 0, PR); m.box(.75, .78, 0, .1, .22, .36, 0, PR); m.box(0, -.12, 0, 1.3, .12, .36, 0, PR);
    const rp = C(ROUPAS[(k * 3 + 1) % ROUPAS.length]); m.box(.05, .95, 0, .2, .3, .22, 0, C('#f28c28')); m.box(.2, 1.38, 0, .12, .13, .12, 0, C(PELES[k % 4])); m.box(.45, 1.02, .24, .32, .06, .06, 0, rp); m.box(.45, 1.02, -.24, .32, .06, .06, 0, rp); m.box(-.1, .62, .3, .3, .1, .1, 0, C('#2b3a55')); m.box(-.1, .62, -.3, .3, .1, .1, 0, C('#2b3a55')); return m; }
  const mBarco = lamb({ vertexColors: true, side: T.DoubleSide }), barcos = [], jets = [];
  const trechoM = []; { let a = -1; for (let s = 0; s < L; s += 10) { const m = modo(s) === 'M' || modo(s) === 'A'; if (m && a < 0) a = s; if ((!m || s + 10 >= L) && a >= 0) { trechoM.push([a, s]); a = -1; } } }
  let nb = 0; const barco = (m, s, d, giro, bal) => { const o = new T.Mesh(uso(m.geo()), mBarco), p = fora(s, d); o.position.set(p[0], SUP, p[1]); o.rotation.y = -p[2] + giro; o.userData = { f: r() * 9, bal, s }; g.add(o); barcos.push(o); return o; };
  for (const [a, b] of trechoM) { // nos trechos em que o tubo sai da água: iates dos dois lados, bem à vista
    for (let s = a + 30; s < b + 120; s += 95 + r() * 60) { const lado = nb % 2 ? 1 : -1, gr = nb % 4 === 1; barco(iate(gr ? 24 + r() * 8 : 13 + r() * 6, gr ? 3 : 2, nb), s, lado * (gr ? 30 + r() * 16 : 17 + r() * 12), (r() - .5) * .7 + (nb % 3 ? 0 : Math.PI), .018); nb++; }
    const nj = leve ? 2 : 4; for (let k = 0; k < nj; k++) { const o = new T.Mesh(uso(jet(jets.length).geo()), mBarco); g.add(o); jets.push({ o, a: Math.max(20, a - 260), b: Math.min(L - 20, b + 260), s: a + r() * (b - a), v: (24 + r() * 14) * (k % 3 === 2 ? -1 : 1), d: (8.5 + k * 2.4 + r() * 2) * (k % 2 ? 1 : -1), f: r() * 9 }); } }
  for (let s = 260, k = 0; s < L - 100; s += 330 + r() * 260, k++) { const md = modo(s); if (md === 'M' || md === 'A') continue; barco(k % 4 === 3 ? iate(15 + r() * 5, 2, 40 + k) : pesca(k), s, (12 + r() * 40) * (k % 2 ? 1 : -1), r() * 6.28, .05); }
  // esteira branca atrás de cada jet ski
  const tEst = uso(textura(tela(64, 256, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.beginPath(); c.moveTo(w * .42, 0); c.lineTo(w * .58, 0); c.lineTo(w, h); c.lineTo(0, h); c.fill(); })));
  const mEst = basico({ map: tEst, transparent: true, depthWrite: false, side: T.DoubleSide }); for (const j of jets) { const e = new T.Mesh(uso(new T.PlaneGeometry(4.2, 17)), mEst); e.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); e.position.set(-9.6, .06, 0); e.renderOrder = 8; j.o.add(e); }

  // ---------- ponte da BR-386 (real; o eixo é o da pista 16): tabuleiro, guarda-corpo, pilares que descem até o fundo e trânsito ----------
  const PONTE = [[978, 478], [998, 530], [1058, 692], [1083, 763], [1101, 825], [1120, 912], [1136, 1000], [1148, 1110], [1160, 1230]], HP = ZA + 10, LG = 11.5, pl = []; { let a = 0; for (let i = 0; i < PONTE.length; i++) { if (i) a += Math.hypot(PONTE[i][0] - PONTE[i - 1][0], PONTE[i][1] - PONTE[i - 1][1]); pl.push(a); } }
  const LPN = pl[pl.length - 1], naPonte = (w, o) => { w = clamp(w, 0, LPN - .01); let i = 1; while (pl[i] < w) i++; const f = (w - pl[i - 1]) / (pl[i] - pl[i - 1]), a = PONTE[i - 1], b = PONTE[i], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty); return [a[0] + tx * f - ty / l * o, a[1] + ty * f + tx / l * o, Math.atan2(ty, tx)]; };
  const veic = [];
  { const m = new Malha(), conc = C('#b9b6ad'), esc = C('#8f8c84'), asf = C('#4d4f54'), gr = C('#d8d5cc'), eixoP = []; for (let s = R.ponte - 80; s <= R.ponte + 80; s += 4) eixoP.push(ptAt(s, 0));
    for (let w = 0; w < LPN - 5; w += 10) { const q = naPonte(w + 5, 0), rot = -q[2]; m.box(q[0], HP - .5, q[1], 5.05, .5, LG, rot, conc); m.box(q[0], HP + .02, q[1], 5.05, .03, LG - .9, rot, asf); m.box(q[0], HP + .05, q[1], 5.05, .01, .1, rot, C('#e9c23a'));
      for (const sd of [-1, 1]) { const e = naPonte(w + 5, sd * (LG - .12)); m.box(e[0], HP + .14, e[1], 5.05, .14, .12, rot, gr); m.box(e[0], HP + 1, e[1], 5.05, .04, .05, rot, gr); m.box(e[0], HP + .6, e[1], .05, .42, .05, rot, gr); const v = naPonte(w + 5, sd * 4.6); m.box(v[0], HP - 1.6, v[1], 5.05, .7, .45, rot, esc); } }
    for (let w = 24; w < LPN - 10; w += 42) { const q = naPonte(w, 0), chao = ZA - FUNDO - 1; if (eixoP.some(t => Math.hypot(t[0] - q[0], t[1] - q[1]) < 14)) continue; // nenhum pilar no caminho do tubo
      for (const sd of [-1, 1]) { const e = naPonte(w, sd * 5.2); m.box(e[0], (HP - 2.3 + chao) / 2, e[1], .9, (HP - 2.3 - chao) / 2, .9, -q[2], conc); m.box(e[0], ZA - FUNDO + .4, e[1], 1.6, .9, 1.6, -q[2], esc); } m.box(q[0], HP - 2.6, q[1], 1, .5, 7.4, -q[2], esc); }
    const CORES = ['#e8e8e6', '#c9ccd0', '#2b2d31', '#b3261e', '#1f4f8f', '#8d9399', '#d9d4c7', '#27513a'];
    for (let k = 0; k < (leve ? 8 : 16); k++) { const cam = k % 4 === 3, comp = cam ? 12 + r() * 5 : 4.2, o = new T.Group(), v = new Malha(), c = C(CORES[k % CORES.length]), PR = C('#1c1e22');
      if (cam) { v.box(0, 1.9, 0, comp / 2 - 1.2, 1.4, 1.25, 0, C('#eef0ee')); v.box(comp / 2 - .4, 1.5, 0, 1, 1.1, 1.2, 0, c); v.box(0, .55, 0, comp / 2, .2, 1.1, 0, PR); } else { v.box(0, .62, 0, 2.1, .36, .88, 0, c); v.box(-.15, 1.15, 0, 1.1, .28, .8, 0, C('#1b2430')); v.box(0, .3, 0, 1.9, .2, .9, 0, PR); }
      o.add(new T.Mesh(uso(v.geo()), mBarco)); g.add(o); veic.push({ o, w: r() * LPN, v: (cam ? 17 : 22 + r() * 6) * (k % 2 ? 1 : -1), lado: k % 2 ? 2.9 : -2.9 }); }
    malha(m, lamb({ vertexColors: true })); }

  const FUN = new T.Color('#134a44');
  const info = { cardumes: cardumes.length, iates: barcos.length, jets: jets.length, naufragios: naufragios.length, nivel: ZA };
  return { g, info, nivel: ZA, naufragios, cardumes, peixes,
    // quanto a câmera está dentro d'água (0 = fora, 1 = no fundo): quem monta o mundo usa para a cor e a neblina da água
    fundura(cy) { return clamp((ZA - cy) / FUNDO, 0, 1); },
    luz(h, sol, hemi, fog, l) { const f = clamp((ZA - h) / FUNDO, 0, 1); sol.intensity = l.si; hemi.intensity = l.hi; if (h > ZA - .2) return; COR.set('#3b8f7c').lerp(FUN, f); fog.color.copy(COR); fog.near = 3; fog.far = 95 - 45 * f; sol.intensity = l.si * (.75 - .45 * f); hemi.intensity = l.hi * (.95 - .35 * f); hemi.color.lerp(COR, .6); },
    quadro(G, dt, cam) { // cam: x, y (mapa) e h (altura)
      const t = relogio.value, cx = cam.x, cy = cam.y, ch = cam.h === undefined ? ZA - 5 : cam.h; uT.value = t; tAgua.offset.set(t * .012, t * .02);
      let c = 0; const sc = G.PL && G.PL.prog >= 0 ? G.PL.prog : 0; for (const b of cardumes) { const sr = b.k * JAN / NCARD + b.f + t * b.v - sc + 48, s = clamp(sc - 48 + ((sr % JAN) + JAN) % JAN, 20, L - 20), rm = b.cima ? 0 : (Math.sqrt(b.n) + 1) * .6 * b.e[1] * 1.7 + 1.6, p = fora(s, b.d + Math.sign(b.d) * rm + Math.sin(t * .13 + b.f) * 1.4), zp = elv(s), yc = b.cima ? Math.min(ZA - 1, zp + HT + .9 + .85 * b.e[1] * 1.7) : zp + 2 < ZA - 1 ? Math.min(ZA - 1, zp + .7 + b.e[4] * 4.8) : b.y, perto = (p[0] - cx) ** 2 + (p[1] - cy) ** 2 < 150 * 150 && (!b.cima || elv(s) + HT + 1 < ZA - 1), sd = b.v > 0 ? 0 : Math.PI, tam = b.e[1] * 1.7; // 1,7 vez o tamanho real: atrás do vidro e na água turva o peixe do tamanho certo some
        for (let k = 0; k < POR; k++) { if (!perto || k >= b.n) { M.makeScale(0, 0, 0); peixes.setMatrixAt(c++, M); continue; } const a = k * 2.4 + b.f, R = Math.sqrt(k + .5) * tam * .6, wz = Math.sin(t * 6.5 + k * 1.3) * .22;
          V1.set(p[0] + Math.cos(a) * R + Math.sin(t * .7 + k) * tam * .6, yc + (Math.sin(a * 1.7 + t * .4) * tam * 1.3 + Math.sin(k * 5.1) * tam) * (b.cima ? .35 : 1), p[1] + Math.sin(a) * R + Math.cos(t * .6 + k * 2) * tam * .6); E.set(0, -p[2] + sd + wz, 0); const e = tam * (.8 + (k % 5) * .09); M.compose(V1, Q.setFromEuler(E), V2.set(e, e, e)); peixes.setMatrixAt(c++, M); } }
      peixes.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < NB; i++) { const b = bol[i], p = fora(b.s, b.d), u = ((t * b.v + b.f) % 14) / 14, y0 = zf(p[0], p[1], b.d, b.s); if ((p[0] - cx) ** 2 + (p[1] - cy) ** 2 > 90 * 90) { M.makeScale(0, 0, 0); bolhas.setMatrixAt(i, M); continue; } V1.set(p[0] + Math.sin(t * 2 + b.f) * .3, y0 + u * (ZA - y0), p[1] + Math.cos(t * 1.7 + b.f) * .3); const e = b.t * (.6 + u); M.compose(V1, Q.identity(), V2.set(e, e, e)); bolhas.setMatrixAt(i, M); }
      bolhas.instanceMatrix.needsUpdate = true;
      const sub = ch < ZA - .2; for (const o of saias) o.visible = !sub; mAgua.opacity = sub ? .95 : .8; for (let i = 0; i < NR; i++) { const q = rai[i]; if (!sub) { M.makeScale(0, 0, 0); raios.setMatrixAt(i, M); continue; } const a = q.a + t * .02, x = cx + Math.cos(a) * q.R, z = cy + Math.sin(a) * q.R, h = FUNDO * (.75 + .25 * Math.sin(t * q.i + q.f));
        V1.set(x + .18 * h, ZA - h / 2, z); E.set(0, q.f + t * .05, .36); M.compose(V1, Q.setFromEuler(E), V2.set(q.w * (.7 + .3 * Math.sin(t * q.i * 1.7 + q.f)), h, 1)); raios.setMatrixAt(i, M); }
      raios.instanceMatrix.needsUpdate = true;
      for (const o of barcos) { const u = o.userData; if (!(o.visible = (o.position.x - cx) ** 2 + (o.position.z - cy) ** 2 < 650 * 650)) continue; o.position.y = SUP + Math.sin(t * .9 + u.f) * .07; o.rotation.z = Math.sin(t * .7 + u.f) * u.bal; o.rotation.x = Math.sin(t * .55 + u.f * 2) * u.bal * .6; }
      const anda = G.paused ? 0 : dt; const vp = (PONTE[4][0] - cx) ** 2 + (PONTE[4][1] - cy) ** 2 < 800 * 800; for (const c of veic) { c.w = ((c.w + c.v * anda) % LPN + LPN) % LPN; if (!(c.o.visible = vp)) continue; const q = naPonte(c.w, c.lado); c.o.position.set(q[0], HP + .05, q[1]); c.o.rotation.y = -q[2] + (c.v < 0 ? Math.PI : 0); }
      for (const j of jets) { j.s += j.v * anda; if (j.s > j.b) { j.s = j.b; j.v = -Math.abs(j.v); } if (j.s < j.a) { j.s = j.a; j.v = Math.abs(j.v); } const d = j.d + Math.sin(t * .5 + j.f) * 1.6, p = fora(j.s, d); if (!(j.o.visible = (p[0] - cx) ** 2 + (p[1] - cy) ** 2 < 500 * 500)) continue;
        j.o.position.set(p[0], SUP + .12 + Math.abs(Math.sin(t * 5 + j.f)) * .16, p[1]); j.o.rotation.set(Math.sin(t * 2.3 + j.f) * .12, -p[2] + (j.v < 0 ? Math.PI : 0), Math.sin(t * 5 + j.f) * .07); }
    },
    dispose() { lixo.forEach(o => o.dispose()); for (const o of [peixes, bolhas, raios]) o.dispose(); } };
}
