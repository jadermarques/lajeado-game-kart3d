// BR-386, lado direito de quem vai para o norte: passarela "Bem-vindos a Lajeado", viaduto da 17 de Dezembro, passarela da Fruki
// e os prédios até a saída 347-A. Posições do mapa (Overture/OSM); fachadas das fotos de Jader e do Mapillary (2023 e 2024).
import { Quadro, predio, escreve } from './obra.js';
import { C as COR } from './malha.js';
// nomes escritos nas fachadas, num lugar só: para trocar uma marca, mudar aqui (as letras ABC em relevo estão em letrasABC;
// os símbolos das marcas de carro estão em estrela, redondo, elipse, gravata, losango e chevron)
export const NOMES = {
  apomedil: 'Apomedil', mercedes: 'Mercedes-Benz', michelin: 'MICHELIN', bfgoodrich: 'BFGoodrich', conpasul: 'CONPASUL', vipal: 'VIPAL',
  formula: 'FÓRMULA', petrobras: 'PETROBRAS', br: 'BR', brmania: 'BR MANIA', boibrasa: 'CHURRASCARIA BOI E BRASA', cng: 'CNG',
  ducati: 'DUCATI', scapini: 'SCAPINI', scapiniT: 'SCAPINI TRANSPORTES', honda: 'HONDA', fiat: 'FIAT', jeep: 'JEEP',
  jeepP: 'Jeep', ram: 'RAM', mondial: 'Mondial', vw: 'VW', volkswagen: 'Volkswagen', vovo: 'VOVÔ GAROTO',
  imec: 'GRUPO IMEC', hyundai: 'HYUNDAI', hmb: 'HMB | CarHouse', carhouse: 'Serviço | CarHouse', spohr: 'J.A. SPOHR', chevrolet: 'CHEVROLET',
  renault: 'RENAULT', nissan: 'NISSAN', brauto: 'BR AUTOMÓVEIS', helio: 'Hélio', deere: 'JOHN DEERE'
};
const W = '#ffffff', CONC = '#aeaca4', LAJE = '#c4c2b9', ACO = '#8d949a';
const E = (g, s, x, y, w, h, cor, fn, peso) => escreve(g, s, x - w / 2, y - h / 2, w, h, cor, fn, peso); // texto pelo centro
const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const caixa = (Q, a0, a1, d0, d1, h0, h1, col, tex, laje = '#a5a49e', passo, faces = 'edt') => { Q.cx(a0, a1, h0, h1, d0, d1, col, tex, faces, passo); // a frente é a `parede`, com os vãos recuados
  Q.chao(a0, a1, d0, d1, h1, laje); };
const costas = (Q, L, dep) => { const p = Q.P(L, 0, -dep); return new Quadro(Q.at, Q.M, p[0], p[2], -Q.ux, -Q.uy, Q.e); };
const oeste = (Q, dep) => { const p = Q.P(0, 0, -dep); return new Quadro(Q.at, Q.M, p[0], p[2], -Q.uy, Q.ux, Q.e); }; // lateral esquerda
const leste = (Q, L) => Q.sub(L, 0, -90); // lateral direita
const poste = (Q, a, d, h, r = .12, col = ACO) => Q.cil(a, d, -1.5, h, r, r * .8, col, 8);
// grade de barras: longe da câmera, poucas peças
const grade = (Q, a0, a1, d, h = 1.7, col = '#2c3033', mur = .35, cmur = '#e8e6df') => {
  if (mur) Q.cx(a0, a1, -1.2, mur, d - .09, d + .09, cmur, 'reb', 'fct');
  for (const z of [mur + .12, h - .08]) Q.cx(a0, a1, z, z + .05, d - .02, d + .02, col, 'br', 'fct');
  const n = Math.round((a1 - a0) / .55); for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, g = i % 5 ? .016 : .045; Q.cx(a - g, a + g, mur, h, d - g, d + g, col, 'br', 'fedt'); }
};
// placa sobre postes, legível dos dois lados; gira para quem vem do sul
const outdoor = (Q, a, d, w, h0, h1, s, giro = 55, o = {}) => {
  const e = Q.sub(a, d, giro), z = e.sub(-w / 2, 0); for (const k of o.um ? [w / 2] : [w * .18, w * .82]) z.cil(k, -.25, -1.5, h1 - .2, .13, .1, '#7d8388', 8);
  z.placa(s, 0, w, h0, h1, 0, .2, 48); costas(z, w, .44).placa(s, 0, w, h0, h1, 0, .06, 48); z.cx(0, w, h0, h1, -.44, -.01, '#5f6468', 'br', 'edcb');
};
// torre de marca: caixa alta com faixa de cor e símbolo
const torre = (Q, a, d, w, h, col, s, o = {}) => {
  const e = Q.sub(a, d, o.giro ?? 45), z = e.sub(-w / 2, 0); z.cx(0, w, -1.5, h, -.55, 0, col, 'reb', 'fedtc'); if (o.topo) z.cx(-.05, w + .05, h - o.topo[1], h + .05, -.6, .05, o.topo[0], 'br', 'fedtc');
  for (const f of [z, costas(z, w, .55)]) f.placa(s, .12, w - .12, h - (o.alt || 2.4) - (o.cai || .25), h - (o.cai || .25), .06, .05, 60);
};
// ---------- letras em relevo: traço grosso com cantos emendados
function traco(Q, pts, w, d0, d1, col, fecha) {
  const n = pts.length, nr = (p, q) => { const x = q[0] - p[0], y = q[1] - p[1], l = Math.hypot(x, y) || 1; return [-y / l, x / l]; }, E = [], D = [];
  for (let i = 0; i < n; i++) {
    const a = i ? pts[i - 1] : fecha ? pts[n - 1] : null, b = i < n - 1 ? pts[i + 1] : fecha ? pts[0] : null, p = a && nr(a, pts[i]), q = b && nr(pts[i], b); let v = p && q ? [p[0] + q[0], p[1] + q[1]] : p || q; const l = Math.hypot(...v) || 1; v = [v[0] / l, v[1] / l]; const k = Math.min(1.7, 1 / Math.max(.3, p && q ? v[0] * p[0] + v[1] * p[1] : 1)) * w / 2;
    E.push([pts[i][0] + v[0] * k, pts[i][1] + v[1] * k]); D.push([pts[i][0] - v[0] * k, pts[i][1] - v[1] * k]);
  }
  const P = (p, d) => Q.P(p[0], p[1], d); for (let i = 0; i < (fecha ? n : n - 1); i++) { const j = (i + 1) % n; Q.q4([P(D[i], d1), P(D[j], d1), P(E[j], d1), P(E[i], d1)], col); Q.q4([P(E[i], d1), P(E[j], d1), P(E[j], d0), P(E[i], d0)], col); Q.q4([P(D[j], d1), P(D[i], d1), P(D[i], d0), P(D[j], d0)], col); }
  if (!fecha) for (const i of [0, n - 1]) Q.q4([P(E[i], d1), P(D[i], d1), P(D[i], d0), P(E[i], d0)], col);
}
const arco = (cx, cy, rx, ry, g0, g1, n = 9) => Array.from({ length: n + 1 }, (_, i) => { const t = (g0 + (g1 - g0) * i / n) * Math.PI / 180; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; });
function letrasABC(Q, a, h, t, d) {
  const inc = p => [a + (p[0] + p[1] * .26) * t, h + p[1] * t], g = .23;
  const A = [[[0, .1], [.40, .9], [.62, .9], [.72, .1]], [[.2, .32], [.68, .32]]], B = [[[1.0, .1], [1.0, .9], ...arco(1.22, .7, .24, .2, 90, -90, 7), [1.05, .5]], [[1.22, .5], ...arco(1.26, .3, .28, .2, 90, -90, 7), [1.0, .1]]], CC = [arco(2.13, .5, .37, .41, 48, 312, 14)];
  for (const [L, c] of [[A, '#5f9a35'], [B, '#c9341f'], [CC, '#a9b92c']]) for (const s of L) { const p = s.map(inc); traco(Q, p, (g + .11) * t, d, d + .22, '#efe6c8'); traco(Q, p, g * t, d + .2, d + .42, c); }
}
// ---------- ABC Lajeado: galpão aberto com testeira vermelha canelada nas duas frentes
function abc(Q, L, dep, pl) {
  const V = '#b81f1c', S = leste(Q, L), h0 = 4.7, h1 = 8.2, cols = ['#d9b23a', '#9c2a22', '#2f6b3f', '#9c2a22'];
  Q.chao(0, L, -dep, 0, .06, '#8f8d86', 'pav', 4); Q.chao(0, L, -dep, -.3, h1 - .5, '#9da1a2', 'zin', 5); Q.chao(.4, L - .4, -dep + .4, -.4, h0 + .5, '#23262a');
  for (const [f, w] of [[Q, L], [S, dep]]) {
    f.cx(0, w, h0, h1, -.35, 0, V, 'cor', 'ft', 3); f.cx(-.04, w + .04, h1, h1 + .14, -.45, .08, '#8e1512', 'br', 'fedtc'); f.cx(-.02, w + .02, h0 - .14, h0, -.4, .05, '#7c1512', 'br', 'fedtb');
    const n = Math.round(w / 7); for (let i = f === Q ? 0 : 1; i <= n; i++) { const a = Math.min(w - .5, Math.max(.05, w * i / n - .22)); f.cx(a, a + .45, -1.5, h0, -.6, -.15, f === Q && i === n ? cols[0] : cols[(i + (f === Q ? 1 : 0)) % 4], 'reb', 'fedt'); }
  }
  const N = costas(Q, L, dep), O = oeste(Q, dep); N.cx(0, L, -1.5, h1, -.2, 0, '#8a8880', 'reb', 'ft', 4); O.cx(0, dep, -1.5, h1, -.2, 0, '#8a8880', 'reb', 'ft', 4);
  // loja recuada no fundo do galpão: parede escura, vitrines e portas
  const F = Q.sub(6, -17), LF = L - 18; F.parede(0, LF, -.5, h0 + .3, 0, '#5b4a3e', 'reb', [[2, 9, .5, 3.4, .3, 'vb'], [11, 15, .06, 3.2, .4, 'por'], [17, LF - 2, .5, 3.4, .3, 'vb']]); F.placa(['MATERIAIS DE CONSTRUÇÃO', '#c8281f', '#f3e6b0', 'b'], 5, LF - 5, 3.55, 4.4, .04, .08); leste(F, LF).cx(0, 26, -.5, h0 + .3, -.2, 0, '#4a4038', 'reb', 'f', 4);
  // caixas-d'água azuis do lado sul
  for (const [a, d, r, h] of [[4.6, -3.4, 2.3, 3.1], [9.8, -3.2, 2.2, 2.9], [14.6, -3, 1.9, 2.5]]) { S.cil(a, d, .06, h, r, r * .94, '#1f5fa6', 18); S.cil(a, d, h, h + .5, r * .97, r * .35, '#2b72bd', 18); S.cil(a, d, h * .55, h * .55 + .12, r * 1.01, r * 1.01, '#184d88', 18); }
  // pilhas de tijolo e telha sob a cobertura
  for (const [a, d, c] of [[24, -4, '#a8563a'], [28, -4.4, '#a8563a'], [33, -3.6, '#b9b3a4'], [38, -4.2, '#8a5b3e'], [43, -3.8, '#b9b3a4']]) S.cx(a - 1.3, a + 1.3, .06, 1.5, d - 1, d + 1, c, 'tij', 'fedtc', 1.5);
  letrasABC(Q, L - 17.5, 5.5, 4.1, .02);
  Q.at.faz('abclaj', 300, 64, (g, w, h) => { R(g, V, 0, 0, w, h); g.font = 'italic 900 50px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; const k = Math.min(1, 276 / g.measureText('LAJEADO').width); g.translate(w / 2, h / 2 + 3); g.scale(k, 1); g.strokeStyle = '#efe6c8'; g.lineWidth = 11; g.strokeText('LAJEADO', 0, 0); g.fillStyle = '#c11f1a'; g.fillText('LAJEADO', 0, 0); }, .8);
  Q.pl(L - 11.4, L - 5.2, h0 + .02, h0 + 1.25, .5, W, 'abclaj'); Q.cx(L - 11.4, L - 5.2, h0 + .02, h0 + 1.25, 0, .48, '#8e1512', 'br', 'edcb');
  Q.placa(['ABC', '#e3bf2c', '#2f6b3f', 'b'], 1.2, 6.4, h0 + .3, h1 - .3, .04, .16);
  // muro baixo com grade preta e bandeirolas amarelas
  grade(Q, 0, L * .34, 3.3); grade(Q, L * .52, L + 2.4, 3.3); const G2 = Q.sub(L + 2.4, 3.3, -90); grade(G2, 0, dep * .7, 0); Q.chao(0, L + 2.4, .1, 3.2, .13, '#a19f98', 'pav', 4);
  for (const a of [L * .35, L * .51, L - 3]) { Q.cil(a, 3.6, -1, 4.8, .04, .03, '#d5d8da', 6); Q.sub(a, 3.6, 70).pl(.05, .85, 1.6, 4.7, 0, '#e8c52a'); Q.sub(a, 3.6, 70).pl(.05, .85, 2.3, 3.9, .02, '#d9a51c'); }
  for (const [a, s] of [[10, 3], [14.5, 8], [21, 5], [36, 2]]) pl.push(['carro', a, .7, s]);
  outdoor(Q, -11, 11, 3.4, 4, 5.8, [NOMES.vipal, '#16366f', W, 'b'], 60);
}
// ---------- concessionária: caixa de vidro com testeira, letreiros e pátio
function loja(Q, L, dep, pl, o) {
  const { h = 6.5, cor = '#e9e9e6', test = '#8f959b', ft = 1.7, S = [], por = [], vid = 'vf', pe = 4.2, avanco = .7 } = o; caixa(Q, 0, L, -dep, 0, -1.8, h, cor, 'reb', '#a7abad', 5);
  const V = [], n = Math.max(2, Math.round((L - 2) / 5.2)), w = (L - 1.6) / n; for (let i = 0; i < n; i++) V.push([.8 + i * w + .2, .8 + (i + 1) * w - .2, .25, h - ft - .35, .35, i === (o.pt ?? n >> 1) ? 'por' : vid]);
  Q.parede(0, L, -1.8, h - ft, .05, cor, 'reb', V); Q.cx(-.1, L + .1, h - ft, h + .35, 0, avanco, test, 'cor', 'fedcb', 3); if (o.fio) Q.cx(-.12, L + .12, h - ft - .02, h - ft + .16, 0, avanco + .04, o.fio, 'br', 'fedcb');
  for (const [s, a0, a1, z0, z1] of S) Q.placa(s, L * a0, L * a1, h - ft + (z0 ?? .35), h + .35 - (z1 ?? .35), avanco, .12, 50);
  for (const [a, lw, lh, c, s] of por) { const x = L * a; Q.cx(x, x + .8, -1, lh, 0, 1.5, c, 'reb', 'fedtc'); Q.cx(x + lw - .8, x + lw, -1, lh, 0, 1.5, c, 'reb', 'fedtc'); Q.cx(x, x + lw, lh - 1.5, lh + .02, 0, 1.55, c, 'reb', 'fedtcb'); Q.pl(x + .8, x + lw - .8, .1, lh - 1.5, .4, W, 'vb', [3, lh]); if (s) Q.placa(s, x + lw * .22, x + lw * .78, lh - 1.3, lh - .2, 1.56, .08, 50); }
  for (const f of [oeste(Q, dep), leste(Q, L)]) { f.cx(0, dep, h - ft, h + .35, 0, .12, test, 'cor', 'fedcb', 3); const k = Math.min(3, Math.floor(dep / 6)); for (let i = 0; i < k; i++) { const a = f.ux === Q.uy ? 1 : 1; f.cx(a + i * 5.6, a + i * 5.6 + 4.4, .5, h - ft - .5, -.02, .06, '#39434b', 'vb', 'f', [4.4, 4]); } }
  // pátio: termina antes da calçada da marginal; [no começo, no fim] da frente
  const [p0, p1] = Array.isArray(o.patio) ? o.patio : [o.patio ?? 8, o.patio ?? 8], pt = a => p0 + (p1 - p0) * a / L, n2 = Math.max(1, Math.round(L / 6)); if (p1 < .5) return;
  for (let i = 0; i < n2; i++) { const a = L * i / n2, b = L * (i + 1) / n2; Q.q4([Q.P(a, .13, pt(a)), Q.P(b, .13, pt(b)), Q.P(b, .13, .1), Q.P(a, .13, .1)], '#9b9a94', 'pav'); }
  if (o.grade !== 0) { const g = Q.sub(0, p0, Math.atan2(p1 - p0, L) * 180 / Math.PI); grade(g, 0, Math.hypot(L, p1 - p0), 0, 1.1, o.cg || '#d9dcdd', .3); }
  const c = Math.floor((L - 3) / 3.4); for (let i = 0; i < c; i++) { const a = 2.4 + i * 3.4; if (pt(a) > 5.4 && !(o.vago || []).some(v => a > v[0] && a < v[1]) && (i * 5 + (o.sem || 0)) % 7 > 1) pl.push(['carro', a, pt(a) - 2.8, i * 3 + (o.sem || 0)]); }
}
const mk = o => (Q, L, dep, pl) => { loja(Q, L, dep, pl, o); if (o.mais) o.mais(Q, L, dep, pl); };
const estrela = (g, w, h, _, R0) => { R0(g, '#15181b', 0, 0, w, h); const x = w / 2, y = h / 2, r = Math.min(w, h) * .4; g.strokeStyle = '#d5dade'; g.lineWidth = r * .1; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.fillStyle = '#d5dade'; for (let i = 0; i < 3; i++) { const t = -Math.PI / 2 + i * 2.0944; g.beginPath(); g.moveTo(x + Math.cos(t) * r, y + Math.sin(t) * r); g.lineTo(x + Math.cos(t + 1.05) * r * .16, y + Math.sin(t + 1.05) * r * .16); g.lineTo(x + Math.cos(t - 1.05) * r * .16, y + Math.sin(t - 1.05) * r * .16); g.fill(); } };
const redondo = (bg, fg, tx) => (g, w, h, _, R0) => { R0(g, bg, 0, 0, w, h); const r = Math.min(w, h) * .4; g.strokeStyle = fg; g.lineWidth = r * .14; g.beginPath(); g.arc(w / 2, h / 2, r, 0, 7); g.stroke(); E(g, tx, w / 2, h / 2, r * 1.4, r * 1.05, fg, 'b'); };
const elipse = (bg, fg) => (g, w, h, _, R0) => { R0(g, bg, 0, 0, w, h); g.strokeStyle = fg; g.lineWidth = h * .06; g.beginPath(); g.ellipse(w / 2, h / 2, w * .4, h * .3, 0, 0, 7); g.stroke(); g.lineWidth = h * .08; g.beginPath(); g.moveTo(w * .4, h * .3); g.lineTo(w * .34, h * .7); g.moveTo(w * .66, h * .3); g.lineTo(w * .6, h * .7); g.moveTo(w * .37, h * .54); g.lineTo(w * .63, h * .46); g.stroke(); };
const gravata = bg => (g, w, h, _, R0) => { R0(g, bg, 0, 0, w, h); g.fillStyle = '#d6a92a'; const x = w / 2, y = h / 2, a = w * .38, b = h * .11, c = h * .24, e = w * .13; g.beginPath(); for (const [i, j] of [[-a + b * .6, -b], [-e, -b], [-e + 3, -c], [e + 5, -c], [e, -b], [a, -b], [a - b * .6, b], [e, b], [e - 3, c], [-e - 5, c], [-e, b], [-a, b]]) g.lineTo(x + i, y + j); g.fill(); };
const losango = bg => (g, w, h, _, R0) => { R0(g, bg, 0, 0, w, h); g.strokeStyle = '#1b1d1f'; g.lineWidth = w * .09; const r = h * .36, q = w * .24; g.beginPath(); g.moveTo(w / 2, h / 2 - r); g.lineTo(w / 2 + q, h / 2); g.lineTo(w / 2, h / 2 + r); g.lineTo(w / 2 - q, h / 2); g.closePath(); g.stroke(); };
const caminhao = (Q, a, d, cab, bau = '#e6e6e2', c = 7, tx) => { // caminhão parado no pátio, de lado para a rodovia
  Q.cx(a, a + c, 1.1, 3.9, d - 1.2, d + 1.2, bau, 'cor', 'fedtc', 3); Q.cx(a + c + .15, a + c + 2.2, .6, 3.2, d - 1.15, d + 1.15, cab, 'reb', 'fedtc'); Q.cx(a + c + 1.1, a + c + 2.23, 1.9, 2.9, d - 1.17, d + 1.17, '#22282d', 'br', 'fdt'); Q.cx(a, a + c + 2, .75, 1.1, d - .5, d + .5, '#2a2c2e', 'br', 'fedt');
  for (const x of [a + 1, a + 2.2, a + c + 1.2]) for (const s of [-1, 1]) { const e = Q.sub(x, d + s * 1.16, 0); for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4, u = t + Math.PI / 4; e.t3(e.P(0, .52, .02 * s), e.P(Math.cos(t) * .5, .52 + Math.sin(t) * .5, .02 * s), e.P(Math.cos(u) * .5, .52 + Math.sin(u) * .5, .02 * s), '#17181a'); } } if (tx) Q.placa([tx, bau, '#b3201c', 'b'], a + 1, a + c - 1, 2, 3.2, d + 1.21, .03);
};
function postoBR(Q, L, dep, pl) { // cobertura Petrobras de face para a rodovia, loja no fundo
  const vd = '#00853f', am = '#f6c500', c0 = -19, c1 = -2; Q.chao(-3, L + 3, -dep, -.2, .13, '#a3a19a', 'pav', 4);
  predio(Q.sub(2, -dep + 9), L - 4, 9, { h: 4.6, cor: '#f1f1ec', base: '#e4e4de', tr: vd, S: [[NOMES.brmania, am, vd, 'b', { vt: 'prat' }], ['TROCA DE ÓLEO', '#f1f1ec', vd, 'a', {}]] });
  Q.cx(0, L, 5.2, 6.5, c0, c1, '#f4f4f0', 'reb', 'fedtcb', 5); for (const f of [Q.sub(0, c1), leste(Q.sub(0, c1), L), costas(Q.sub(0, c1), L, c1 - c0), oeste(Q.sub(0, c1), c1 - c0)]) { const w = Math.abs(f.ux * Q.ux + f.uy * Q.uy) > .5 ? L : c1 - c0; f.cx(-.05, w + .05, 5.55, 6.52, 0, .08, vd, 'br', 'fedcb'); f.cx(-.05, w + .05, 5.38, 5.55, 0, .1, am, 'br', 'fedcb'); f.placa([NOMES.petrobras, vd, W, 'b'], w * .32, w * .68, 5.65, 6.4, .1, .06); }
  for (const a of [L * .2, L * .5, L * .8]) for (const d of [-6, -15]) { Q.cx(a - .25, a + .25, -1, 5.2, d - .25, d + .25, '#f4f4f0', 'reb', 'fedt'); Q.cx(a - .6, a + .6, 0, .2, d - 2.2, d + 2.2, '#d5d5ce', 'con', 'fedtc'); for (const s of [-1.4, 1.4]) { Q.cx(a - .32, a + .32, .2, 2, d + s - .42, d + s + .42, vd, 'reb', 'fedtc'); Q.cx(a - .34, a + .34, 1.15, 1.75, d + s - .3, d + s + .3, '#20262c', 'br', 'ed'); } }
  const z = Q.sub(-26, -3, 45), painel = (g, w, h, _, R0) => { R0(g, '#8f9499', 0, 0, w, h); R0(g, '#16407c', 0, 0, w, h * .26); E(g, NOMES.formula, w / 2, h * .13, w * .88, h * .15, W, 'b'); for (const [k, t, p] of [[.42, 'DIESEL', '4,59'], [.7, 'GASOLINA', '5,29']]) { E(g, t, w / 2, h * k - 6, w * .8, h * .08, W, 'a'); R0(g, '#15181b', w * .12, h * k + 2, w * .76, h * .15); E(g, p, w / 2, h * (k + .08) + 2, w * .66, h * .13, '#ff5a2a', 'b'); } };
  for (const f of [z, costas(z, 3, .5)]) f.placa(['', '#8f9499', W, 'b', { d: painel, k: 'form' }], 0, 3, 1.2, 8, 0, .24, 70); for (const k of [.3, 2.7]) z.cil(k, -.25, -1.5, 1.3, .15, .15, '#7d8388', 8);
  outdoor(Q, L + 34, -5, 3.2, 5.2, 9.6, ['', vd, W, 'b', { k: 'totbr', d: (g, w, h, _, R0) => { R0(g, vd, 0, 0, w, h); R0(g, am, 0, h * .64, w, h * .06); E(g, NOMES.br, w / 2, h * .33, w * .8, h * .46, W, 'b'); E(g, NOMES.petrobras, w / 2, h * .84, w * .88, h * .16, W, 'b'); } }], 50);
  caminhao(Q, -14, -8, '#d8d8d4', '#dfe2e4', 8); caminhao(Q, -16, -13, '#b3271f', '#cfd3d6', 9); for (const [a, d] of [[L * .35, -6], [L * .66, -14.5]]) pl.push(['carro', a, d, 4 + a | 0]);
}
function boiBrasa(Q, L, dep, pl) { // churrascaria térrea: telha de barro, varanda escura
  const w = '#efece4'; caixa(Q, 0, L, -dep, -2.6, -1.8, 3.6, w, 'reb', '#9b5a3c', 4); Q.telhado(-.6, L + .6, -dep - .5, .9, 3.6, 3, '#b0603f', '2', .5, 'tel'); Q.parede(0, L, -1.8, 3.4, -2.55, '#3a2c24', 'mad', [[2, 7, .8, 2.7, .25, 'vb'], [9, 11.5, .05, 2.7, .3, 'por'], [14, 20, .8, 2.7, .25, 'vb'], [L - 10, L - 3, .8, 2.7, .25, 'vb']]);
  Q.chao(0, L, -2.6, .8, .1, '#a4897a', 'pav', 2); const n = 8; for (let i = 0; i <= n; i++) { const a = .3 + (L - .6) * i / n; Q.cx(a - .14, a + .14, -1.5, 3.4, .3, .58, '#5a3b28', 'mad', 'fedt'); } Q.cx(0, L, 3.1, 3.5, .28, .6, '#5a3b28', 'mad', 'fedtb');
  outdoor(Q, L * .5, 1, 11, 4.4, 6.1, [NOMES.boibrasa, '#7a1613', '#f4e3b4', 's'], 0); Q.chao(-1, L + 1, .9, 4.9, .13, '#9b9a94', 'pav', 4); for (const [a, s] of [[4, 2], [8, 7], [19, 1], [25, 5], [32, 9]]) pl.push(['carro', a, 2.9, s]); Q.cx(-9, 0, -1.8, 3.2, -dep, -dep + .3, w, 'reb', 'fct', 4);
}
function cng(Q, L, dep, pl) { // norte preto (Ducati), sul bege canelado em dois níveis
  const m = L * .42; caixa(Q, 0, m, -dep, 0, -1.8, 7.4, '#1c1e20', 'reb', '#3b3e41', 4); Q.parede(0, m, -1.8, 5.2, .05, '#1c1e20', 'reb', [[1, m * .45, .2, 4.6, .4, 'vf'], [m * .5, m * .66, .1, 3.2, .4, 'por'], [m * .7, m - .8, .2, 4.6, .4, 'vf']]); Q.cx(-.1, m + .1, 5.2, 7.6, 0, .6, '#141516', 'cor', 'fedcb', 3); Q.placa([NOMES.cng, '#141516', W, 'b'], m * .06, m * .42, 5.6, 7.2, .6, .12); Q.placa([NOMES.ducati, '#c21a1a', W, 'b'], m * .56, m * .94, 5.8, 7, .6, .12);
  const be = '#d3c6ab'; caixa(Q, m, L, -dep, 0, -1.8, 5.6, be, 'cor', '#a7a59c', 3); Q.parede(m, L, -1.8, 3.8, .04, '#cbbfa6', 'reb', [[m + 1.5, m + 7, .1, 3.3, .3, 'gar'], [m + 8.5, m + 14, .1, 3.3, .3, 'gar'], [m + 15.5, L - 1.2, .9, 3, .25, 'vc']]); Q.cx(m, L + .1, 3.8, 5.8, 0, .7, be, 'cor', 'fedcb', 2); Q.cx(m + 5, L - 4, 5.6, 7.6, -5, -.4, '#c4b698', 'cor', 'fedtc', 2);
  grade(Q, m + 7, L, 1.1, 1.8); outdoor(Q, 3, 4.6, 5.4, 5, 8, [NOMES.cng, '#111214', W, 'b'], 45); outdoor(Q, L + 1, -7, 4.6, 3.6, 6.6, ['', '#10151c', W, 'b', { luz: 1, k: 'led', d: (g, w, h, _, R0) => { const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#0d3c8a'); q.addColorStop(1, '#c23a1c'); g.fillStyle = q; g.fillRect(0, 0, w, h); E(g, 'LAJEADO', w / 2, h / 2, w * .8, h * .36, W, 'b'); } }], 45); Q.chao(-1, L * .7, .1, 4, .13, '#9b9a94', 'pav', 4); void pl;
}
function scapini(Q, L, dep) { // sede de cinco pisos com faixas de vidro azul
  const b = '#dfe6ea', H = 18; caixa(Q, 0, L, -dep, 0, -2, H, b, 'reb', '#9fa8ad', 4, 'fedt');
  for (const [f, w] of [[Q, L], [leste(Q, L), dep], [oeste(Q, dep), dep], [costas(Q, L, dep), L]]) for (let i = 0; i < 5; i++) { const z = 1 + i * 3.5; f.cx(.5, w - .5, z, z + 2, .02, .1, '#3f78a8', 'vb', 'fedcb', [3, 2]); f.cx(0, w, z + 2, z + 2.3, 0, .42, '#f3f5f6', 'reb', 'fedcb'); const n = Math.round(w / 3); for (let k = 0; k <= n; k++) { const a = .5 + (w - 1) * k / n; f.cx(a - .08, a + .08, z, z + 2, .08, .2, '#eef1f3', 'br', 'fed'); } }
  Q.cx(L * .15, L * .85, 3.2, 3.7, 0, 3.4, '#f3f5f6', 'reb', 'fedcb'); for (const a of [L * .19, L * .81]) Q.cx(a - .16, a + .16, -1.5, 3.2, 2.9, 3.2, '#c7ced2', 'reb', 'fedt'); Q.placa([NOMES.honda, '#c8171e', W, 'b'], L * .3, L * .7, 3.8, 5, 2.6, .2); Q.placa([NOMES.scapini, b, '#17407a', 'b'], L * .15, L * .85, H - 1.35, H - .15, .44, .1); leste(Q, L).placa([NOMES.scapini, b, '#17407a', 'b'], dep * .3, dep * .7, H - 1.35, H - .15, .44, .1);
}
function patioScapini(Q, L, dep, pl) { const b = '#dfe6ea'; caixa(Q, 0, L, -dep, 0, -1.8, 7.5, b, 'cor', '#a8b0b4', 3); Q.telhado(0, L, -dep, 0, 7.5, 2.2, '#b9c1c5', '2', .4, 'zin'); Q.parede(0, L, -1.8, 7.5, .05, b, 'reb', [[1.4, 6.6, .05, 5, .5, 'gar'], [8, 13, .05, 5, .5, 'gar'], [L - 6.4, L - 1.4, .05, 5, .5, 'gar']]); Q.placa([NOMES.scapiniT, '#17407a', W, 'b'], 2, L - 2, 6.1, 7.3, .1, .12); caminhao(Q, 1, 5.5, '#17407a', '#e9ecee', 10, NOMES.scapini); caminhao(Q, L + 5, 1, '#17407a', '#e9ecee', 10, NOMES.scapini); caminhao(Q, L + 5, -4, W, '#e9ecee', 10); outdoor(Q, L + 21, 7, 3.6, 5, 8.2, ['', W, W, 'b', { k: 'scho', d: (g, w, h, _, R0) => { R0(g, '#17407a', 0, 0, w, h / 2); R0(g, '#c8171e', 0, h / 2, w, h / 2); E(g, NOMES.scapini, w / 2, h * .26, w * .86, h * .3, W, 'b'); E(g, NOMES.honda, w / 2, h * .76, w * .8, h * .3, W, 'b'); } }], 45); for (const [i, c] of [[0, '#c8171e'], [1, '#f4f4f1'], [2, '#17407a']]) { const a = L + 25 + i * 1.6; Q.cil(a, 7, -1.5, 9, .06, .04, '#d5d8da', 6); Q.sub(a, 7, 40).pl(.06, 1.7, 7.7, 8.8, 0, c); } }
function vovo(Q, L, dep, pl) { // dois pisos claros sobre térreo preto, letras douradas
  predio(Q, L, dep, { h: 7.6, ht: 3.9, n: 1, cor: '#ece5d6', base: '#17181a', tr: '#17181a', S: [[NOMES.vovo, '#17181a', '#d8b45a', 's', { vt: 'mesa' }], ['CAFÉ E PADARIA', '#17181a', '#d8b45a', 's', { vt: 'prat' }], ['RESTAURANTE', '#17181a', '#d8b45a', 's', { vt: 'mesa' }]] }); Q.cx(-.2, L + .2, 7.5, 7.9, -dep, .3, '#d6ccb8', 'reb', 'fedtc'); Q.cx(0, L, 3.75, 4, 0, 1.9, '#17181a', 'br', 'fedcb'); outdoor(Q, L + 2.4, 4, 3.4, 4.4, 7, [NOMES.vovo, '#17181a', '#d8b45a', 's'], 45); Q.chao(-1, L + 2, .1, 4.6, .13, '#9b9a94', 'pav', 4); for (const a of [3, 7, 14, 21, 25]) pl.push(['carro', a, 2.6, a + 1]);
}
function galpao(Q, L, dep, o) { const { h = 6, cor, tex = 'cor', tel = '#9ba0a2', alt = 1.6, V = [[L * .2, L * .5, .05, 4, .4, 'gar'], [L * .62, L * .9, 1.2, 3.2, .25, 'vc']], s, ta = [.12, .88] } = o; caixa(Q, 0, L, -dep, 0, -1.8, h, cor, tex, '#9a9a94', 3); Q.telhado(-.3, L + .3, -dep, .4, h, alt, tel, '2', .3, 'zin'); Q.parede(0, L, -1.8, h - .9, .04, cor, 'reb', V); Q.cx(0, L, h - 1.4, h + .1, 0, .35, o.test || cor, 'cor', 'fedcb', 3); if (s) Q.placa(s, L * ta[0], L * ta[1], h - 1.25, h - .1, .36, .12); }
function conpasul(Q, L, dep, pl) { caixa(Q, 0, L, -dep, 0, -1.5, 5.2, '#a7a9a8', 'reb', '#8f8f8a', 4); Q.telhado(-.6, L + .6, -dep, .8, 5.2, 2.1, '#8c2320', '2', .5, 'tel'); Q.parede(0, L, -1.5, 5, .05, '#a7a9a8', 'reb', [[.8, 3, 1, 2.6, .25, 'vc'], [4, 6, .05, 2.6, .3, 'por'], [7, L - .8, 1, 2.6, .25, 'vc']]); Q.placa([NOMES.conpasul, '#a7a9a8', '#8c2320', 'b'], 1, L - 1, 3.4, 4.7, .06, .1); for (const [a, d, h] of [[-4, -16, 15], [-4, -22, 15], [2, -29, 17]]) { Q.cil(a, d, 3, h, 1.9, 1.9, '#c9cdce', 14); Q.cil(a, d, h, h + 1.6, 1.9, .3, '#b3b8ba', 14); Q.cil(a, d, -1.5, 3, .5, 1.9, '#b3b8ba', 14); } void pl; }
function imec(Q, L, dep) { const oc = '#c9a15a'; caixa(Q, 0, L, -dep, 0, -1.8, 5.6, oc, 'reb', '#8d9193', 4); Q.telhado(-.4, L + .4, -dep, .5, 5.6, 2, '#8d9296', '2', .4, 'zin'); Q.parede(0, L, -1.8, 5.4, .05, oc, 'reb', [[1.5, 6, 1.2, 3, .25, 'vc'], [7.5, 10, .05, 2.8, .3, 'por'], [12, 17, 1.2, 3, .25, 'vc'], [18.5, L - 1.5, .05, 4, .4, 'gar']]); Q.cx(0, L, -1.8, .6, .04, .16, '#8a6a36', 'reb', 'fed', 3); outdoor(Q, L * .55, 5, 9, 4.6, 7.8, [NOMES.imec, '#f3f1ea', '#c2201d', 'b'], 40); }
const chevron = (g, w, h, _, R0) => { R0(g, '#1a1c1e', 0, 0, w, h); g.fillStyle = '#eceeef'; g.beginPath(); g.moveTo(0, h * .5); g.lineTo(w * .5, h * .36); g.lineTo(w, h * .5); g.lineTo(w, h); g.lineTo(0, h); g.fill(); g.strokeStyle = '#eceeef'; g.lineWidth = w * .08; g.beginPath(); g.moveTo(w / 2, h * .06); g.lineTo(w * .7, h * .19); g.lineTo(w / 2, h * .32); g.lineTo(w * .3, h * .19); g.closePath(); g.stroke(); E(g, NOMES.renault, w / 2, h * .72, w * .8, h * .1, '#1a1c1e', 'b'); };
const azul = '#1c4c9c', IM = (k, d, bg = W) => ['', bg, W, 'b', { k, d }], A = { frente: 9 };
export const MARCOS386 = [
  ['Apomedil Mercedes-Benz', 967, 197, 974, 274, 33, 420, mk({ h: 7, cor: '#eeebe2', test: '#dcd7ca', ft: 2, S: [[[NOMES.apomedil, '#dcd7ca', '#1d2a44', 'a'], .3, .55], [[NOMES.mercedes, '#dcd7ca', '#1d2a44', 's'], .66, .92]], cg: W, sem: 2, patio: [8, 5.6], vago: [[3.5, 16.5], [60.8, 74.3]], mais(Q, L) { torre(Q, L * .16, 6.2, 2.4, 10.5, '#15181b', IM('mb', estrela, '#15181b')); outdoor(Q, L + 5, 2, 6, 3.4, 6.4, IM('mich', (g, w, h, _, R0) => { R0(g, '#1b3f94', 0, 0, w, h); E(g, NOMES.michelin, w / 2, h * .3, w * .84, h * .34, '#f5d21f', 'b'); E(g, NOMES.bfgoodrich, w / 2, h * .72, w * .76, h * .26, W, 'b'); }), 40); caminhao(Q, 6, 3.4, '#e9e9e6', '#d8dadb', 6); caminhao(Q, L - 14, 3.4, '#a8221d', '#d8dadb', 6); } }), A],
  ['Conpasul', 946, 161, 947, 171, 23, 420, conpasul, { frente: 5 }],
  ['ABC Lajeado', 946, -106, 923, -63, 51, 520, abc, { zona: [[-13, 63, -51.5, 10]], frente: 10 }],
  ['Posto Fórmula', 883, -288, 890, -261, 37, 420, postoBR, { zona: [[-28, 34, -37.5, 3], [2, 19, 3, 19]], frente: 19 }],
  ['Churrascaria Boi e Brasa', 855, -384, 888, -366, 20, 420, boiBrasa, { frente: 11 }],
  ['Pavilhão da 17 de Dezembro', 893, -367, 949, -337, 20, 420, (Q, L, d) => galpao(Q, L, d, { h: 7.6, cor: '#ecebe6', test: '#dcdbd5', alt: 2.2, V: [[4, 9, .05, 4.6, .5, 'gar'], [13, 18, .05, 4.6, .5, 'gar'], [23, 32, 3.6, 5, .25, 'vc'], [36, 41, .05, 4.6, .5, 'gar'], [46, 58, 3.6, 5, .25, 'vc']] }), { frente: 3 }],
  ['CNG Motors', 796, -604, 778, -571, 10, 420, cng, { frente: 6 }],
  ['Sede Scapini', 768, -654, 780, -642, 24, 420, scapini, { frente: 28, zona: [[-.4, 17.4, -24.5, 5], [-10, 8, 20, 27]] }],
  ['Pátio Scapini', 753, -715, 743, -697, 50, 420, patioScapini, { zona: [[-1, 36, -50.5, 9]] }],
  ['Fiat Jeep RAM', 693, -734, 708, -721, 50, 420, mk({ h: 7.6, cor: '#26292c', test: '#1a1c1e', ft: 2.2, S: [[['3714.0000', '#1a1c1e', W, 'a'], .12, .52, .5, .5], [[NOMES.jeep, '#1a1c1e', W, 'b'], .62, .92, .5, .5]], sem: 4, mais(Q, L) { torre(Q, L * .1, 6.8, 1.9, 8.5, '#15181b', [NOMES.fiat, '#a8182a', W, 'b'], { alt: 1.6 }); outdoor(Q, L + 1.5, 6.6, 7.2, 4.4, 7, IM('fjr', (g, w, h, _, R0) => { ['#a8182a', '#3f5a2c', '#5a1320'].forEach((c, i) => { R0(g, c, w * i / 3, 0, w / 3 + 1, h); E(g, [NOMES.fiat, NOMES.jeepP, NOMES.ram][i], w * (i + .5) / 3, h / 2, w * .27, h * .4, W, 'b'); }); }), 40); } }), A],
  ['Mondial Volkswagen', 667, -750, 692.5, -734.3, 19, 420, mk({ h: 6.8, cor: '#f1f2f2', test: '#a9b0b6', fio: '#16407c', S: [[[NOMES.mondial, '#a9b0b6', '#122c5c', 'a'], .1, .42], [[NOMES.volkswagen, '#a9b0b6', '#122c5c', 'a'], .56, .9]], sem: 1, mais(Q, L) { Q.placa(IM('vw', redondo('#f1f2f2', '#122c5c', NOMES.vw), '#f1f2f2'), L * .46, L * .46 + 2.2, 4.75, 6.95, .84, .06, 70); torre(Q, L * .92, 6.8, 2.2, 8.5, '#e9ecee', IM('vwt', redondo('#122c5c', W, NOMES.vw), '#122c5c'), { alt: 2.1 }); } }), A],
  ['Vovô Garoto', 639, -765, 663, -749, 13, 420, vovo, A],
  ['Galpão preto', 621, -782, 632, -777, 13, 420, (Q, L, d) => galpao(Q, L, d, { h: 5.6, cor: '#26282a', tel: '#4a4e51', test: '#17181a' }), { frente: 5 }],
  ['Grupo Imec', 582, -818, 605, -806, 15, 420, imec, { frente: 6 }],
  ['CarHouse Hyundai', 532, -838, 576, -817, 58, 420, mk({ h: 7.2, cor: '#f0f1f1', test: '#9aa1a7', ft: 1.9, S: [[[NOMES.hyundai, '#9aa1a7', W, 'b'], .23, .42], [[NOMES.hmb, '#9aa1a7', W, 'a'], .47, .68], [[NOMES.carhouse, '#9aa1a7', W, 'a'], .74, .97]], por: [[.02, 7.4, 8.4, azul, null]], sem: 3, patio: [2.4, 6.3], mais(Q, L) { Q.placa(IM('hy', elipse(azul, W), azul), L * .02 + 2.2, L * .02 + 5.2, 6.95, 8.35, 1.56, .08, 70); torre(Q, -2.6, 1.2, 2.4, 9.5, '#dfe3e6', IM('hyt', elipse(azul, W), azul), { alt: 1.9 }); } }), A],
  ['Chevrolet Spohr', 488, -887, 543, -860, 45, 420, mk({ h: 7.2, cor: '#d9dcde', test: '#83898f', ft: 1.9, S: [[[NOMES.spohr, '#83898f', W, 'b'], .3, .52], [[NOMES.chevrolet, '#83898f', W, 'b'], .62, .88]], por: [[.08, 9, 8.6, azul, null]], sem: 5, patio: [3.2, 5.6], mais(Q, L) { Q.placa(IM('ch', gravata(azul), azul), L * .08 + 2.6, L * .08 + 6.4, 7.2, 8.5, 1.56, .08, 70); torre(Q, L * .98, 5, 2.6, 10.5, '#c9ced2', IM('cht', gravata('#c9ced2'), '#c9ced2'), { alt: 1.6, cai: 1.5, topo: [azul, 1.2] }); } }), A],
  ['Renault e Nissan', 450, -908, 481, -891, 26, 420, mk({ h: 7, cor: '#222527', test: '#1a1c1e', ft: 2, fio: '#f2c215', S: [[[NOMES.renault, '#1a1c1e', W, 'b'], .2, .5], [[NOMES.nissan, '#1a1c1e', W, 'b'], .66, .92]], patio: 0, mais(Q, L) { Q.placa(IM('ren', losango('#f2c215'), '#f2c215'), L * .1, L * .1 + 1.8, 5.15, 7.2, .82, .06, 70); torre(Q, -2, -.6, 2, 9.5, '#1a1c1e', IM('rent', chevron, '#1a1c1e'), { alt: 8.4 }); torre(Q, L + 1.8, -1, 1.9, 8, '#b5162a', [NOMES.nissan, '#b5162a', W, 'b'], { alt: 1.4 }); } }), { frente: 23, zona: [[-.4, 35.8, -26.5, 9], [15, 46, 11, 23]] }],
  ['Loja vizinha da Renault', 419, -939, 448, -923.5, 24, 420, (Q, L, d) => galpao(Q, L, d, { h: 6.2, cor: '#b9bdbf', V: [[2, 9, .1, 4, .4, 'vb'], [11, 15, .05, 3, .4, 'por'], [17, L - 2, .1, 4, .4, 'vb']] }), { frente: 6 }],
  ['BR Automóveis', 400, -914, 418, -899, 6, 420, (Q, L, d, pl) => { galpao(Q, L, d, { h: 4, alt: .8, cor: '#3b3f42', s: [NOMES.brauto, '#3b3f42', W, 'b'], V: [[1, L * .45, .1, 2.4, .3, 'vb'], [L * .5, L * .6, .05, 2.4, .3, 'por'], [L * .65, L - 1, .1, 2.4, .3, 'vb']] }); outdoor(Q, L + 5, 3, 7, 3.6, 6.4, [NOMES.helio, '#c2201d', W, 'm'], 40); for (let i = 0; i < 6; i++) pl.push(['carro', 2 + i * 3.2, 3.6, i * 2]); }, { frente: 6 }],
  ['John Deere', 265, -984, 294, -968, 24, 420, mk({ h: 6.8, cor: '#dcdedd', test: '#2f6b32', ft: 1.6, fio: '#f2c215', S: [[[NOMES.deere, '#2f6b32', '#f2c215', 'b'], .28, .72]], sem: 2 }), A],
  ['Prédio cinza', 244, -998, 262, -987, 11, 420, (Q, L, d) => predio(Q, L, d, { h: 13, n: 3, ht: 3.6, cor: '#a9acad', base: '#8b8f91', S: [null, null] }), {}],
  ['Lojas cinza-escuras', 216, -1004, 226, -998, 22, 420, (Q, L, d) => galpao(Q, L, d, { h: 5.6, cor: '#54585b', V: [[1, L * .46, .1, 3.6, .3, 'vb'], [L * .54, L - 1, .1, 3.6, .3, 'vb']] }), { frente: 4 }],
  ['Showroom 1197', 174, -1025, 203, -1012, 16, 420, (Q, L, d, pl) => { loja(Q, L, d, pl, { h: 6.4, cor: '#b7babb', test: '#9da1a3', S: [[['1197', '#9da1a3', '#24282b', 'a'], .06, .16]], patio: [.6, 2.4], grade: 0 }); for (let i = 0; i <= 6; i++) { const a = .3 + (L - .6) * i / 6; Q.cx(a - .22, a + .22, -1.5, 6.4 - 1.7, .75, 1.2, '#cfd1d1', 'reb', 'fedt'); } Q.cx(0, L, 4.5, 4.9, .1, 1.25, '#cfd1d1', 'reb', 'fedcb'); }, A]
];
// ---------- travessias sobre a rodovia: medidas em metros absolutos (o chão vem do relevo de cada pista)
const bar = (Q, a0, h0, a1, h1, d, lado, e = 1.15) => { // guarda-corpo metálico inclinado
  const P = (a, h) => Q.P(a, h, d), L = Math.abs(a1 - a0), f = t => [a0 + (a1 - a0) * t, h0 + (h1 - h0) * t]; for (const z of [.12, e * .5, e]) { const g = z === e ? .05 : .025; Q.q4([P(a0, h0 + z - g), P(a1, h1 + z - g), P(a1, h1 + z + g), P(a0, h0 + z + g)], ACO); const S = (a, h, k) => Q.P(a, h, d + k); Q.q4([S(a0, h0 + z + g, g), S(a1, h1 + z + g, g), S(a1, h1 + z + g, -g), S(a0, h0 + z + g, -g)], ACO); }
  const n = Math.max(1, Math.round(L / .5)); for (let i = 0; i <= n; i++) { const [a, h] = f(i / n), g = i % 4 ? .018 : .045; Q.q4([P(a - g, h), P(a + g, h), P(a + g, h + e), P(a - g, h + e)], ACO); if (i % 4 === 0) { const S = k => Q.P(a, h, d + k), T2 = k => Q.P(a, h + e, d + k); Q.q4([S(-g), S(g), T2(g), T2(-g)], ACO); } }
};
const viga = (Q, a0, b0, t0, a1, b1, t1, d0, d1, col, tex = 'con', p = 4) => { // peça de fundo b e topo t, retos entre as pontas
  const n = Math.max(1, Math.round(Math.abs(a1 - a0) / p)), F = i => { const k = i / n; return [a0 + (a1 - a0) * k, b0 + (b1 - b0) * k, t0 + (t1 - t0) * k]; }; for (let i = 0; i < n; i++) { const [a, b, t] = F(i), [x, y, z] = F(i + 1); Q.q4([Q.P(a, b, d1), Q.P(x, y, d1), Q.P(x, z, d1), Q.P(a, t, d1)], col, tex); Q.q4([Q.P(x, y, d0), Q.P(a, b, d0), Q.P(a, t, d0), Q.P(x, z, d0)], col, tex); Q.q4([Q.P(a, t, d1), Q.P(x, z, d1), Q.P(x, z, d0), Q.P(a, t, d0)], col, tex); Q.q4([Q.P(a, b, d0), Q.P(x, y, d0), Q.P(x, y, d1), Q.P(a, b, d1)], col, tex); }
  for (const i of [0, n]) { const [a, b, t] = F(i); Q.q4([Q.P(a, b, d1), Q.P(a, b, d0), Q.P(a, t, d0), Q.P(a, t, d1)], col, tex); }
};
const altura = (Q, a, h, d, D = 1.9) => { Q.at.faz('alt55', 150, 150, (g, w) => { const c = w / 2; R(g, '#b0aea6', 0, 0, w, w); for (const [r, k] of [[73, '#f4f4f0'], [71, '#c31d1f'], [56, '#f4f4f0']]) { g.fillStyle = k; g.beginPath(); g.arc(c, c, r, 0, 7); g.fill(); } g.fillStyle = '#16181a'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(c - 15, c + s * 47); g.lineTo(c + 15, c + s * 47); g.lineTo(c, c + s * 25); g.fill(); } E(g, '5,5 m', c, c, 92, 36, '#16181a', 'a', 'bold'); }, .6);
  const r = Q.az('alt55'), n = 24, C = COR(W); Q.cx(a - D * .06, a + D * .06, h - D * .2, h + D * .2, 0, d, '#7d8388', 'br', 'edcb'); const um = (r[0] + r[2]) / 2, vm = (r[1] + r[3]) / 2, ru = (r[2] - r[0]) * .487, rv = (r[3] - r[1]) * .487, p = t => Q.P(a + Math.cos(t) * D / 2, h + Math.sin(t) * D / 2, d); for (let i = 0; i < n; i += 2) { const t = i / n * 2 * Math.PI, k = Math.PI * 2 / n, uv = q => [um + Math.cos(q) * ru, vm + Math.sin(q) * rv]; Q.M.quad(Q.P(a, h, d), p(t), p(t + k), p(t + 2 * k), C, [um, vm, ...uv(t), ...uv(t + k), ...uv(t + 2 * k)]); } };
const quadro = (at, cel, p, q) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]); return [new Quadro(at, cel((p[0] + q[0]) / 2, (p[1] + q[1]) / 2), p[0], p[1], (q[0] - p[0]) / L, (q[1] - p[1]) / L, 0), L]; };
// aterro gramado: crista de (a0,h0) a (a1,h1), meia largura m, talude até o chão
function aterro(Q, z, a0, h0, a1, h1, m, col = W, tex = 'gra', sai = .9, folga) {
  const n = Math.max(1, Math.round(Math.abs(a1 - a0) / 3)), F = i => { const k = i / n, a = a0 + (a1 - a0) * k, h = h0 + (h1 - h0) * k, pe = s => { let w = m + Math.max(.4, (h - z(a, s * m)) * sai); if (folga) while (w > m + .3 && folga(a, s * w) < .8) w -= .4; return [s * w, z(a, s * w) - .25]; }; return [a, h, pe(-1), pe(1)]; };
  for (let i = 0; i < n; i++) { const A0 = F(i), B0 = F(i + 1); for (const s of [2, 3]) { const g = s === 2 ? -1 : 1; Q.q4([Q.P(A0[0], A0[s][1], A0[s][0]), Q.P(B0[0], B0[s][1], B0[s][0]), Q.P(B0[0], B0[1], g * m), Q.P(A0[0], A0[1], g * m)], col, tex); } Q.q4([Q.P(A0[0], A0[1], m), Q.P(B0[0], B0[1], m), Q.P(B0[0], B0[1], -m), Q.P(A0[0], A0[1], -m)], col, tex); }
  for (const i of [0, n]) { const [a, h, e, d] = F(i); Q.q4([Q.P(a, e[1], e[0]), Q.P(a, d[1], d[0]), Q.P(a, h, m), Q.P(a, h, -m)], col, tex); }
}
export function montaTravessias(at, cel, P, PLN, dist) {
  const perto = (x, y) => dist(x, y) < 420, chao = Q => (a, d) => { const p = Q.P(a, 0, d); return P.terra(p[0], p[2]); }, livre = Q => (a, d) => { const p = Q.P(a, 0, d); return PLN.folga(p[0], p[2]); }, maxi = (z, a, r) => { let m = -1e9; for (let k = -r; k <= r; k += 1.5) for (const d of [-2, 0, 2]) m = Math.max(m, z(a + k, d)); return m; };
  if (perto(886, -34)) { // ---------- passarela "Bem-vindos a Lajeado" (a = metros de oeste para leste, frente = face sul)
    const [Q, L] = quadro(at, cel, [851, -52], [916, -19]), z = chao(Q), A0 = 15.5, PC = 40.5, A1 = 63.1;
    const hs = maxi(z, 28, 7) + 5.75; let hn = Math.max(maxi(z, 52, 7) + 5.8, hs - (52 - 28) * .055); const inc = (hn - hs) / 24, b = a => hs + (a - 28) * inc, al = 1.55, t = a => b(a) + al;
    viga(Q, A0, b(A0), t(A0), A1 + 1.4, b(A1 + 1.4), t(A1 + 1.4), -.85, .85, CONC); viga(Q, A0 - 1, t(A0 - 1), t(A0 - 1) + .26, A1 + 2.4, t(A1 + 2.4), t(A1 + 2.4) + .26, -1.45, 1.45, LAJE); for (const d of [-1.38, 1.38]) bar(Q, A0 - 1, t(A0 - 1) + .26, A1 + 2.4, t(A1 + 2.4) + .26, d);
    const zc = z(PC, 0); Q.cx(PC - .36, PC + .36, zc - 2, b(PC) - .7, -.68, .68, CONC, 'con', 'fedt', 3); Q.cx(PC - .6, PC + .6, b(PC) - .7, b(PC) + .05, -1.15, 1.15, LAJE, 'con', 'fedtb', 3);
    for (const a of [A0, A1]) Q.cx(a - .1, a + 1.4, z(a, 0) - 2, b(a) + .05, -1.9, 1.9, CONC, 'con', 'fedtc', 3);
    // letreiros: o da foto (face sul, sobre quem entra na cidade) e o mesmo na outra face
    const V = costas(Q, L, 0); at.faz('bemvindos', 840, 118, (g, w, h) => { R(g, '#c9c8c0', 0, 0, w, h); R(g, '#e6e5dd', 4, 4, w - 8, h - 8); E(g, 'BEM-VINDOS A LAJEADO', w / 2, h / 2 + 2, w * .95, h * .66, '#1c2f86', 'a', 'bold'); }, .9);
    const letreiro = (F, c, hb) => { const a0 = c - 7.4, a1 = c + 7.4, H = 2.1, d0 = 1.46, d1 = 1.62, K = (a, h, d) => F.P(a, hb(a) + h, d); F.q4([K(a0, 0, d1), K(a1, 0, d1), K(a1, H, d1), K(a0, H, d1)], W, 'bemvindos'); for (const h of [0, H]) F.q4([K(a0, h, d1), K(a1, h, d1), K(a1, h, d0), K(a0, h, d0)], '#b9b8b0'); for (const a of [a0, a1]) F.q4([K(a, 0, d1), K(a, 0, d0), K(a, H, d0), K(a, H, d1)], '#b9b8b0'); F.q4([K(a1, 0, d0), K(a0, 0, d0), K(a0, H, d0), K(a1, H, d0)], '#9a9992'); for (const k of [-6, -2, 2, 6]) { const h = hb(c + k); F.cx(c + k - .05, c + k + .05, h + .2, h + 1.3, .84, d0, '#7d8388', 'br', 'edcb'); } };
    letreiro(Q, 52.4, a => b(a) + .02); letreiro(V, L - 27.6, a => b(L - a) + .02);
    altura(Q, 43.4, b(43.4) + .75, 1.62); altura(V, L - 36.8, b(36.8) + .75, 1.62);
    // lado leste: talude gramado com a rampa e o gradil; lado oeste: barranco de pedra e capim
    const cam = (a, sn, c, tx) => { const q0 = Q.P(a, 0, 0), q1 = [q0[0] + sn * .132, 0, q0[2] + sn * .991], [E] = quadro(at, cel, [q0[0], q0[2]], [q1[0], q1[2]]), ze = chao(E), h0 = t(a) + .24, h1 = ze(30, 0) + .12; aterro(E, ze, -1.6, h0, 30, h1, 1.55, c, tx, .5, livre(E)); viga(E, -1.4, h0, h0 + .1, 30, h1, h1 + .1, -1, 1, LAJE); for (const d of [-.95, .95]) bar(E, 1.6, h0 + (h1 - h0) * 3.2 / 31.6 + .1, 30, h1 + .1, d); };
    cam(A1 + 3.8, 1, W, 'gra'); cam(A1 + 3.8, -1, W, 'gra'); cam(A0 - 2.4, 1, '#c9b8a2', 'ped'); cam(A0 - 2.4, -1, W, 'gra');
  }
  if (perto(821, -380)) { // ---------- viaduto da Rua 17 de Dezembro
    const [Q, L] = quadro(at, cel, [796, -326], [837, -404]), z = chao(Q); let m = -1e9; for (let a = 8; a < L - 8; a += 3) for (const d of [-5, 0, 5]) if (livre(Q)(a, d) < 1) m = Math.max(m, z(a, d)); if (m < -1e8) m = maxi(z, L / 2, 14); const b = m + 5.8, t = b + 1.5, G = 5.2;
    for (const d of [-3.9, -1.3, 1.3, 3.9]) viga(Q, 0, b, t, L, b, t, d - .35, d + .35, CONC, 'con', 6); viga(Q, -.5, t, t + .35, L + .5, t, t + .35, -G, G, LAJE, 'con', 5); Q.chao(-.5, L + .5, -G + .8, G - .8, t + .37, W, 'asf', 5); for (let a = 1; a < L; a += 6) Q.chao(a, a + 3, -.07, .07, t + .39, '#e8c040');
    for (const s of [-1, 1]) { Q.cx(-.5, L + .5, t + .35, t + .7, s * (G - .15) - .15, s * (G - .15) + .15, LAJE, 'con', 'fedtc', 5); bar(Q, -.5, t + .7, L + .5, t + .7, s * (G - .15), s, .75); }
    for (let a = 0; a <= L; a += L / 5) { let ok = 1; for (const d of [-3.4, 0, 3.4]) if (livre(Q)(a, d) < 1) ok = 0; if (a > .1 && a < L - .1 && ok) for (const d of [-3.2, 3.2]) { Q.cx(a - .4, a + .4, z(a, d) - 2, b - .7, d - .4, d + .4, CONC, 'con', 'fedt', 3); } if (a > .1 && a < L - .1 && ok) Q.cx(a - .55, a + .55, b - .7, b, -4.6, 4.6, CONC, 'con', 'fedtb', 4); }
    for (const a of [L * .12, L * .5, L * .88]) for (const s of [-1, 1]) { const d = s * (G - .1); Q.cil(a, d, t + .7, t + 7, .09, .06, ACO, 8); Q.cx(a - .05, a + .05, t + 6.9, t + 7.05, Math.min(d, d - s * 2), Math.max(d, d - s * 2), ACO, 'br', 'fedtcb'); Q.cx(a - .16, a + .16, t + 6.8, t + 6.95, Math.min(d - s * 1.4, d - s * 2.2), Math.max(d - s * 1.4, d - s * 2.2), '#e9edf0', 'br', 'fedtcb'); }
    altura(Q, L * .42, b + .75, G + .06, 1.7); altura(costas(Q, L, 0), L * .58, b + .75, G + .06, 1.7);
    for (const [p, q] of [[[796, -326], [778, -289]], [[837, -404], [852, -433]]]) { const [E, l] = quadro(at, cel, p, q), ze = chao(E), h = t + .3, h1 = ze(l, 0) + .1; E.cx(0, .5, ze(0, 0) - 2, t, -G, G, CONC, 'con', 'fedtc', 4); aterro(E, ze, .3, h, l, h1, G - .3, W, 'gra', .7, livre(E)); const n = Math.round(l / 4); for (let i = 0; i < n; i++) { const F = k => [l * k / n, h + (h1 - h) * k / n + .07], [a, u] = F(i), [c, v] = F(i + 1); E.q4([E.P(a, u, 4), E.P(c, v, 4), E.P(c, v, -4), E.P(a, u, -4)], W, 'asf'); } for (const s of [-1, 1]) bar(E, 0, h, l * .6, h + (h1 - h) * .6, s * (G - .4), s, .8); }
  }
  if (perto(714, -618)) { // ---------- passarela da Fruki: concreto, gradil e rampas em dois lances de cada lado
    const [Q, L] = quadro(at, cel, [698, -609], [730, -628]), z = chao(Q); let m = -1e9; for (let a = 0; a <= L; a += 1.5) if (livre(Q)(a, 0) < 1) m = Math.max(m, z(a, 0)); if (m < -1e8) m = maxi(z, L / 2, 12); const b = m + 5.8, t = b + .9;
    viga(Q, -1, b, t, 40, b, t, -1.15, 1.15, CONC); viga(Q, -1.1, t, t + .16, 40.1, t, t + .16, -1.4, 1.4, LAJE); for (const d of [-1.3, 1.3]) bar(Q, d > 0 ? -1 : .6, t + .16, d > 0 ? 40 : 38.3, t + .16, d, 1, 1.4);
    for (const a of [-.3, 39.2]) if (livre(Q)(a, 0) > .5) Q.cx(a - .3, a + .3, z(a, 0) - 2, b, -.7, .7, CONC, 'con', 'fedt', 3);
    // rampas dentro da faixa entre a rodovia e a marginal (no lugar real há dois lances; aqui cabe um)
    for (const a of [-.3, 39.2]) { const c = Q.P(a, 0, 0), [E, l] = quadro(at, cel, [c[0], c[2]], [c[0] - .553 * 31, c[2] - .833 * 31]), ze = chao(E), h0 = t + .16, h1 = ze(l, 0) + .15; viga(E, -.9, h0 - .3, h0, l, h1 - .3, h1, -.75, .75, LAJE); for (const d of [-.7, .7]) bar(E, 1.6, h0 + (h1 - h0) * 2.5 / 31.9, l, h1, d, 1, 1.1); for (let k = 5; k < l - 4; k += 6) { const h = h0 + (h1 - h0) * (k + .9) / 31.9 - .3; if (livre(E)(k, 0) > .6) E.cx(k - .2, k + .2, ze(k, 0) - 1, h, -.3, .3, CONC, 'con', 'fedt', 3); } }
  }
}
