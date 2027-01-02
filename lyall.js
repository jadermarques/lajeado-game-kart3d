// Edifício Lyall sempre no fundo (pedido de Jader): em cada ponto da pista, o tamanho que ele precisa ter e o pequeno desvio de
// direção (no máximo 18 graus, e mudando devagar) que o faz aparecer no vão entre os prédios, em vez de sumir atrás deles.
const LX = -210, LY = -1700, NB = 18, W = 2 * NB + 1, G1 = Math.PI / 180, TOPO = .433, VISTA = 36;
const TG = Array.from({ length: W }, (_, k) => Math.tan((k - NB) * G1)), HP = TG.map(c => Math.hypot(1, c));
const volta = a => Math.atan2(Math.sin(a), Math.cos(a));
// paredes de tudo o que é alto e pode ficar na frente: [x1, y1, x2, y2, altura do topo]
function paredes(G, PLN) {
  const S = []; for (const f of [...G.FAC, ...PLN.faces]) if (!PLN.sai.has(f) && f.zt > 3.4 && f.nx !== undefined) S.push([f.x1, f.y1, f.x2, f.y2, (f.el || 0) + f.zt]);
  for (const o of PLN.obras) { const h = (o.e || 0) + (o.o && o.o.h || (o.nome === 'Igreja Matriz' ? 15 : o.nome === 'hbb' ? 55 : o.nome === 'Benito' ? 18 : 12)), v = [[0, 0], [o.L, 0], [o.L, -o.dep], [0, -o.dep]].map(([p, q]) => [o.x + o.ux * p - o.uy * q, o.y + o.uy * p + o.ux * q]); for (let i = 0; i < 4; i++) S.push([...v[i], ...v[(i + 1) % 4], h]); }
  return S;
}
export function tabelaLyall(G, PLN) {
  const S = paredes(G, PLN), T0 = [];
  for (let i = 0; i < G.N; i += 5) {
    const x = G.TX[i], y = G.TY[i], D = Math.hypot(LX - x, LY - y), az = Math.atan2(LY - y, LX - x), dx = Math.cos(az), dy = Math.sin(az), e = G.elv(i * G.DS) + 2.4, m = new Float32Array(W), lim = Math.tan((NB + 1) * G1);
    for (const s of S) {
      const h = s[4] - e; if (h < 2) continue; let a = (s[0] - x) * dx + (s[1] - y) * dy, p = -(s[0] - x) * dy + (s[1] - y) * dx, b = (s[2] - x) * dx + (s[3] - y) * dy, q = -(s[2] - x) * dy + (s[3] - y) * dx;
      if ((a < 5 && b < 5) || (a > D - 40 && b > D - 40)) continue; if ((p > a * lim && q > b * lim && a > 0 && b > 0) || (p < -a * lim && q < -b * lim && a > 0 && b > 0)) continue;
      let k0 = 0, k1 = W; if (a > 0 && b > 0) { const r = p / a, t = q / b; k0 = Math.max(0, Math.floor(Math.atan(r < t ? r : t) / G1) + NB - 1); k1 = Math.min(W, Math.ceil(Math.atan(r < t ? t : r) / G1) + NB + 2); } // só as direções que a parede ocupa
      for (let k = k0; k < k1; k++) { const c = TG[k], u = p - c * a, v = q - c * b; if (u * v > 0) continue; const r = u / (u - v || 1), t = a + (b - a) * r; if (t > 5 && t < D - 40) { const l = h / (t * HP[k]); if (l > m[k]) m[k] = l; } }
    }
    const f = Array.from(m, (v, k) => Math.max(v, m[Math.max(0, k - 1)], m[Math.min(W - 1, k + 1)], .9 * m[Math.max(0, k - 2)], .9 * m[Math.min(W - 1, k + 2)])), vira = Math.abs(volta(az - Math.atan2(G.TNY[i], G.TNX[i]))) / G1;
    T0.push({ x, y, D, f, vira });
  }
  // caminho suave de desvios que mostra o prédio no maior número de pontos (programação dinâmica)
  const n = T0.length, custo = T0.map(t => { const w = t.vira < VISTA + 8 ? 1 : .08; return Float32Array.from(t.f, (v, k) => w * (v > TOPO - .07 ? 6 + Math.min(4, v) : v * 1.5) + Math.abs(k - NB) * .03); });
  let c = Float32Array.from(custo[0]); const de = [];
  for (let i = 1; i < n; i++) { const c2 = new Float32Array(W), d = new Int8Array(W); for (let k = 0; k < W; k++) { let mc = 1e9, j = k; for (let q = Math.max(0, k - 3); q <= Math.min(W - 1, k + 3); q++) { const v = c[q] + .05 * (q - k) ** 2; if (v < mc) { mc = v; j = q; } } c2[k] = mc + custo[i][k]; d[k] = j; } de.push(d); c = c2; }
  let k = 0; for (let j = 1; j < W; j++) if (c[j] < c[k]) k = j; const cam = new Array(n); for (let i = n - 1; i >= 0; i--) { cam[i] = k; if (i) k = de[i - 1][k]; }
  const lim = (v, a, b) => v < a ? a : v > b ? b : v, a = T0.map((t, i) => { let m = 0; for (let j = -4; j <= 4; j++) { const o = lim(i + j, 0, n - 1), v = T0[o].f[cam[o]]; if (v < TOPO - .05) m = Math.max(m, v); } return lim(m + .08, .31, .41); });
  return T0.map((t, i) => { let s = 0, d = 0; for (let j = -5; j <= 5; j++) { const o = lim(i + j, 0, n - 1); s += a[o]; } for (let j = -1; j <= 1; j++) d += cam[lim(i + j, 0, n - 1)] - NB; return [t.x, t.y, s / 11, d / 3 * G1, t.f[cam[i]], t.vira, t.f[NB]]; });
}
export function tamanhoLyall(tab, ly, x, y, e, doAlto) { // doAlto: pista aérea, nada fica na frente dele; sem desvio e no máximo 230 m
  let m = 1e9, k = .36, d = 0; for (const t of tab) { const r = (t[0] - x) ** 2 + (t[1] - y) ** 2; if (r < m) { m = r; k = t[2]; d = t[3]; } }
  const D = Math.hypot(LX - x, LY - y), H = doAlto ? Math.min(230, Math.max(150, .2 * D)) : Math.max(150, k * D + (e - ly.position.y)), s = H / 480; if (m > 1600 || doAlto) d = 0; const ag = performance.now(), q = 1 - Math.exp(-Math.min(400, ag - (ly.qd || 0)) / 260); ly.qd = ag; const salto = !ly.k || Math.abs(s - ly.k) > .5;
  ly.k = salto ? s : ly.k + (s - ly.k) * q; ly.dv = salto ? d : ly.dv + (d - ly.dv) * q; ly.scale.setScalar(ly.k);
  const c = Math.cos(ly.dv), n = Math.sin(ly.dv); ly.position.x = x + (LX - x) * c - (LY - y) * n; ly.position.z = y + (LX - x) * n + (LY - y) * c;
}
