// Horizonte real do circuito do centro: morros, mata, prédios, caixas d'água e o Edifício Lyall no lugar certo do mapa.
// Os dados vêm de horizonte/centro.json, feito por scripts/horizonte.py com dados abertos (créditos no README).
import * as T from './three.module.min.js';
import { dados, Malha, C, clamp, sorteio, tela } from './malha.js';
const LYALL = 480; // altura no jogo; o prédio de verdade tem perto de 150 m, mas nessa medida as fachadas da rua o escondem em todo o circuito
export async function carregaHorizonte(base, ci = 0) {
  const nn = ci ? ci + 1 : ''; let d; try { d = await dados(base + `horizonte/relevo${nn}.json`); } catch (e) { return null; }
  const ox = d.ox || 0, oy = d.oy || 0, pega = (z, r, p, k) => { const n = 2 * r / p + 1; return (x, y) => { const a = clamp((x - ox + r) / p, 0, n - 1.001), b = clamp((y - oy + r) / p, 0, n - 1.001), i = a | 0, j = b | 0, s = a - i, t = b - j, q = j * n + i; return ((z[q] * (1 - s) + z[q + 1] * s) * (1 - t) + (z[q + n] * (1 - s) + z[q + n + 1] * s) * t) * k; }; };
  d.lh = [0, 0, 300, 300, 0, 400, 400, 0][ci + 1]; return { d, resto: nn ? () => dados(base + `horizonte/cidade${nn}.json`).catch(() => null) : dados(base + 'horizonte/centro.json').catch(() => null), alt: pega(d.z1, d.r1, d.p1, .5), longe: pega(d.z2, d.r2, d.p2, 1) };
}
// neblina própria: some bem mais devagar que a da rua, para os morros aparecerem no fundo
const neblina = m => { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <fog_fragment>', 'float nf=1.-exp(-vFogDepth/(fogFar*4.6));gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,min(nf,.86));'); }; m.customProgramCacheKey = () => 'horizonte' + (m.map ? 1 : 0); return m; };
const imagem = async (u, solta) => { const b = await (await fetch(u)).blob(), im = await createImageBitmap(b, { colorSpaceConversion: 'none' }), t = new T.Texture(im); t.flipY = false; t.colorSpace = T.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.needsUpdate = true; solta.push({ dispose() { t.dispose(); im.close(); } }); return t; };
export async function montaHorizonte(H, amb, ret) {
  const mais = await (typeof H.resto === 'function' ? H.resto() : H.resto); if (!mais) return null; const { alt, longe } = H, d = { ...H.d, ...mais, lh: H.d.ox === undefined ? undefined : mais.lh }, g = new T.Group(), solta = [], uso = o => (solta.push(o), o), lam = o => uso(neblina(new T.MeshLambertMaterial(o))), r = sorteio(77);
  const [ax, ay, bx, by] = ret, ox = d.ox || 0, oy = d.oy || 0, AL = d.lh === undefined ? LYALL : d.lh, nn = d.ox !== undefined, dentro = (x, y, m) => x > ax + m && x < bx - m && y > ay + m && y < by - m;
  const [t1, t2] = await Promise.all([imagem(d.t1, solta), imagem(d.t2, solta)]); t1.anisotropy = amb.aniso;
  // chão: malha fina até 2,4 km e malha larga até 16 km
  const chao = (R, P, fz, fora, tex) => { const n = 2 * R / P + 1, p = [], u = [], ix = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = ox + i * P - R, y = oy + j * P - R; p.push(x, fz(x, y), y); u.push(i / (n - 1), j / (n - 1)); } for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const x = ox + i * P - R, y = oy + j * P - R; if (fora(x, y, P)) continue; const k = j * n + i; ix.push(k, k + n, k + 1, k + 1, k + n, k + n + 1); }
    const q = uso(new T.BufferGeometry()); q.setAttribute('position', new T.Float32BufferAttribute(p, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); q.setIndex(ix); q.computeVertexNormals(); const o = new T.Mesh(q, lam({ map: tex })); g.add(o); };
  chao(d.r1, d.p1, (x, y) => { // embaixo do terreno da corrida, a malha do horizonte fica sempre mais funda
    if (!dentro(x, y, -d.p1)) return alt(x, y); let m = alt(x, y); if (H.perto) for (const [a, b] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]) { const X = x + a * d.p1 * .7, Y = y + b * d.p1 * .7; if (dentro(X, Y, 0)) m = Math.min(m, H.perto(X, Y)); } return m - (dentro(x, y, 0) ? 2.5 : .3); }, (x, y, P) => dentro(x, y, nn ? 4 : 50) && dentro(x + P, y + P, nn ? 4 : 50), t1);
  const W = d.r1 - 330; chao(d.r2, d.p2, (x, y) => Math.abs(x - ox) < d.r1 && Math.abs(y - oy) < d.r1 ? alt(x, y) - 14 : longe(x, y), (x, y, P) => x > ox - W && x + P < ox + W && y > oy - W && y + P < oy + W, t2);
  // prédios: paredes com janelas e telhado, divididos em setores para desenhar só o que está na frente da câmera
  const jan = uso(new T.CanvasTexture(tela(256, 256, q => { q.fillStyle = '#fff'; q.fillRect(0, 0, 256, 256); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = i * 64, y = j * 64, v = r(); q.fillStyle = 'rgba(0,0,0,.16)'; q.fillRect(x, y + 60, 64, 4); q.fillStyle = v < .2 ? '#dfe4e2' : v < .6 ? '#5d6f7c' : '#43525e'; q.fillRect(x + 14, y + 16, 34, 30); q.fillStyle = 'rgba(255,255,255,.35)'; q.fillRect(x + 30, y + 16, 3, 30); q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(x + 14, y + 16, 34, 4); } })));
  jan.wrapS = jan.wrapT = T.RepeatWrapping; jan.colorSpace = T.SRGBColorSpace; jan.anisotropy = amb.aniso;
  const mP = lam({ map: jan, vertexColors: true }), mT = lam({ vertexColors: true, side: T.DoubleSide });
  const PAR = ['#f0ebe0', '#e6d6bb', '#d9c3a5', '#efefec', '#cfd8d4', '#e2c9b6', '#d8dadb', '#c9b8a0', '#aebcc6'].map(c => C(c)), TEL = ['#a45c40', '#b06a4c', '#8f4f38', '#a8a29a', '#9a5a42'].map(c => C(c)), LAJ = ['#a9a8a4', '#bdbab4', '#8f9294'].map(c => C(c));
  const set = new Map(), setor = (x, y) => { const k = nn ? Math.floor((x + 9e3) / 700) * 99 + Math.floor((y + 9e3) / 700) : Math.floor((Math.atan2(y, x) / Math.PI + 1) * 5.999) * 2 + (x * x + y * y > 1e6 ? 1 : 0); let s = set.get(k); if (!s) set.set(k, s = [new Malha(), new Malha()]); return s; };
  const caixa = (P, L, x, y, a, w, l, h, z, cor, ct, casa) => { const c = Math.cos(a), s = Math.sin(a), q = [[-w / 2, -l / 2], [w / 2, -l / 2], [w / 2, l / 2], [-w / 2, l / 2]].map(([u, v]) => [x + u * c - v * s, y + u * s + v * c]), b = z - 5, nv = h / 12;
    for (let i = 0; i < 4; i++) { const A = q[i], B = q[(i + 1) % 4], m = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, U = Math.max(.25, Math.round(m / 3.2) / 4); P.quad([A[0], z + h, A[1]], [B[0], z + h, B[1]], [B[0], b, B[1]], [A[0], b, A[1]], cor, [0, 0, U, 0, U, nv + 5 / 12, 0, nv + 5 / 12], [(B[1] - A[1]) / m, 0, -(B[0] - A[0]) / m]); }
    const T4 = q.map(p => [p[0], z + h, p[1]]);
    if (!casa) { L.quad(T4[0], T4[3], T4[2], T4[1], ct, 0, [0, 1, 0]); return; }
    const k = Math.min(w, l) * .24, lg = w > l, M = lg ? [[(q[0][0] + q[3][0]) / 2, (q[0][1] + q[3][1]) / 2], [(q[1][0] + q[2][0]) / 2, (q[1][1] + q[2][1]) / 2]] : [[(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2], [(q[2][0] + q[3][0]) / 2, (q[2][1] + q[3][1]) / 2]], c0 = [M[0][0], z + h + k, M[0][1]], c1 = [M[1][0], z + h + k, M[1][1]];
    const nn = (i) => { const vx = (T4[i][0] + T4[(i + 1) % 4][0]) / 2 - x, vy = (T4[i][2] + T4[(i + 1) % 4][2]) / 2 - y, m = Math.hypot(vx, vy) || 1; return [vx / m * .45, .89, vy / m * .45]; };
    if (lg) { L.quad(T4[0], T4[1], c1, c0, ct, 0, nn(0)); L.quad(T4[2], T4[3], c0, c1, ct, 0, nn(2)); } else { L.quad(T4[1], T4[2], c1, c0, ct, 0, nn(1)); L.quad(T4[3], T4[0], c0, c1, ct, 0, nn(3)); } };
  for (let i = 0; i < d.b.length; i += 8) { const [x, y, a, w, l, h, z, c] = d.b.slice(i, i + 8), [P, L] = setor(x, y), casa = h < 9; if (casa && amb.leve && i % 24) continue; const zz = dentro(x, y, 0) && H.perto ? H.perto(x, y) : z; caixa(P, L, x, y, a, w, l, h, zz, PAR[c % 9], casa ? TEL[(c + i / 8) % 5] : LAJ[c % 3], casa);
    if (h > 24) caixa(P, L, x, y, a, w * .4, l * .4, 4, zz + h, PAR[(c + 3) % 9], LAJ[0]); }
  // mata: copas baixas e leves
  const VE = ['#4e7a3a', '#5b8a42', '#446d35', '#6a9448', '#52803e', '#3f6632', '#749a4e', '#5f7f3c'].map(c => C(c));
  for (let i = 0; i < d.a.length; i += (amb.leve ? 16 : 8)) { const [x, y, z, c] = d.a.slice(i, i + 4); if (!nn && dentro(x, y, 0)) continue; const L = setor(x, y)[1], h = 7 + r() * 6, w = 4 + r() * 4, zz = dentro(x, y, 0) && H.perto ? H.perto(x, y) : z, o = r() * 6.3, cor = VE[c], p = [0, 1, 2, 3, 4].map(k => { const t = o + k * 1.2566; return [x + Math.cos(t) * w, zz + (k & 1) * 1.2 - 1, y + Math.sin(t) * w]; }), tp = [x + (r() - .5) * 2, zz + h, y + (r() - .5) * 2];
    for (let k = 0; k < 5; k++) { const A = p[k], B = p[(k + 1) % 5], nx = (A[0] + B[0]) / 2 - x, ny = (A[2] + B[2]) / 2 - y, m = Math.hypot(nx, ny) || 1; L.tri(tp, B, A, cor, 0, [nx / m * .6, .8, ny / m * .6]); } }
  for (const [P, L] of set.values()) { if (P.k) g.add(new T.Mesh(uso(P.geo()), mP)); if (L.k) g.add(new T.Mesh(uso(L.geo()), mT)); }
  // caixas d'água brancas no alto e torres de comunicação
  const O = new Malha(), tubo = (x, y, z0, z1, r0, r1, cor, n = 14) => { for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, m = (a + b) / 2; O.quad([x + Math.cos(a) * r1, z1, y + Math.sin(a) * r1], [x + Math.cos(b) * r1, z1, y + Math.sin(b) * r1], [x + Math.cos(b) * r0, z0, y + Math.sin(b) * r0], [x + Math.cos(a) * r0, z0, y + Math.sin(a) * r0], cor, 0, r0 === r1 ? [Math.cos(m), 0, Math.sin(m)] : [Math.cos(m) * .5, r0 > r1 ? .85 : -.85, Math.sin(m) * .5]); } };
  for (const [x, y, z] of d.cx) { tubo(x, y, z - 4, z + 15, 2.1, 2.1, C('#e9ebea')); tubo(x, y, z + 15, z + 18, 2.1, 5.6, C('#dfe3e3')); tubo(x, y, z + 18, z + 24, 5.6, 5.6, C('#f4f5f3')); tubo(x, y, z + 24, z + 26, 5.6, .1, C('#e6e8e6')); }
  for (const [x, y, z] of d.to) for (let k = 0; k < 9; k++) O.box(x, z + k * 6 + 3, y, .9 - k * .07, 3, .9 - k * .07, 0, C(k & 1 ? '#f2f2f0' : '#d23a2a'));
  g.add(new T.Mesh(uso(O.geo()), mT));
  if (AL) g.add(lyall(d.ly, lam, uso, amb, AL)); return { g, dispose() { for (const o of solta) o.dispose(); } };
}
// Edifício Lyall: torre clara de vidro azulado, com base, faixas verticais e coroamento recuado
function lyall([x, y, z], lam, uso, amb, H) {
  const g = new T.Group(), t = uso(new T.CanvasTexture(tela(256, 1024, q => { const d = q.createLinearGradient(0, 0, 0, 1024); d.addColorStop(0, '#a9c6dc'); d.addColorStop(1, '#6f93ad'); q.fillStyle = d; q.fillRect(0, 0, 256, 1024); for (let j = 0; j < 38; j++) { const v = j * 1024 / 38; q.fillStyle = '#eef2f4'; q.fillRect(0, v, 256, 8); q.fillStyle = 'rgba(20,40,58,.35)'; q.fillRect(0, v + 8, 256, 4); for (let i = 0; i < 8; i++) if ((i * 5 + j * 3) % 7 < 2) { q.fillStyle = 'rgba(255,255,255,.22)'; q.fillRect(i * 32 + 2, v + 10, 28, 15); } } for (let i = 0; i < 9; i++) { q.fillStyle = i % 4 ? '#c9d5dc' : '#f7f9fa'; q.fillRect(i * 32 - (i % 4 ? 2 : 9), 0, i % 4 ? 4 : 18, 1024); } }))); t.colorSpace = T.SRGBColorSpace; t.anisotropy = amb.aniso;
  const m = lam({ map: t }), c = lam({ color: '#eef1f2' }), e = lam({ color: '#c8d2d8' }), bx = (w, h, l, y0, mt, dx = 0) => { const o = new T.Mesh(uso(new T.BoxGeometry(w, h, l)), mt); o.position.set(dx, z + y0 + h / 2, 0); g.add(o); };
  g.scale.set(1.8, 1, 1.8); g.position.set(x, 0, y); bx(66, 20, 50, -6, e); bx(38, H - 22, 34, 0, m); bx(41, 3, 37, H * .33, c); bx(41, 3, 37, H * .66, c); for (const s of [-1, 1]) bx(5, H - 12, 36, 0, c, s * 19); bx(41, 3, 37, H - 22, c); bx(26, 16, 24, H - 19, m); bx(28, 2, 26, H - 3, c); bx(1.2, 26, 1.2, H - 1, e);
  return g;
}
