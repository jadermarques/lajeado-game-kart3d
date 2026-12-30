// Arquibancadas do GP da BR-386 (pista 13). Cenário de evento, inventado: não existem na rodovia.
// Cada módulo é um lote de marcos.js: assim árvores, postes e muros do cenário não nascem dentro dele.
export const ARQ = { FR: 1.1, NR: 8, RD: .85, RH: .42, H0: 1.55, DEP: 9.2, PASSO: .62 };
const CORES = [['#c8202a', '#f4f4f0'], ['#1f4fb8', '#f4f4f0'], ['#f2b21f', '#22252b'], ['#1f8a4a', '#f4f4f0']], FAIXAS = ['GP DA BR-386', 'LAJEADO', 'KART 3D', 'VALE DO TAQUARI'];
function fazArq(n, cob) {
  return (Q, L) => {
    const { FR, NR, RD, RH, H0 } = ARQ, fundo = -(FR + NR * RD + .45), [c1, c2] = CORES[n % CORES.length], conc = '#cfccc3', topo = H0 + NR * RH;
    Q.cx(0, L, 0, H0, fundo, -FR, conc, 'br', 'fedt');                                   // base
    for (let r = 0; r < NR; r++) { const h = H0 + r * RH, d = -(FR + r * RD); Q.cx(0, L, h, h + RH, fundo, d - RD + .02, conc, 'br', 'fedc'); Q.cx(.15, L - .15, h, h + .07, d - RD + .12, d - .28, r % 2 ? c1 : c2, 'br', 'fc'); }
    Q.cx(0, L, 0, topo + 1.15, fundo - .16, fundo, '#e9e7e0', 'br', 'fedtc');             // parede do fundo
    for (const a of [0, L - .14]) Q.cx(a, a + .14, H0, topo + 1.15, fundo, -FR - .3, '#e9e7e0', 'br', 'fedtc');   // laterais
    // faixas na frente da base e mureta do alambrado
    const np = Math.max(1, Math.round(L / 8)), lp = L / np;
    for (let k = 0; k < np; k++) { const t = (n + k) % 4, [f, c] = k % 2 ? [c2, c1] : [c1, c2]; Q.placa([FAIXAS[t], f, c, 's'], k * lp + .15, (k + 1) * lp - .15, .25, H0 - .12, -FR + .02, .05, 30); }
    Q.cx(0, L, 0, .9, -.3, -.18, '#f1f1ee', 'br', 'fedtc'); for (let a = .2; a < L; a += 3) Q.cx(a - .04, a + .04, .9, 1.9, -.27, -.21, '#8d9396', 'br', 'fedt'); Q.cx(0, L, 1.86, 1.92, -.27, -.21, '#8d9396', 'br', 'fedtc');
    if (cob) {                                                                           // cobertura
      const hr = topo + 3.1; for (let a = .5; a < L; a += Math.min(6, L - 1)) Q.cx(a - .11, a + .11, topo, hr, fundo + .05, fundo + .27, '#f4f4f0', 'br', 'fedt');
      Q.cx(-.4, L + .4, hr, hr + .16, fundo - .5, -FR - .9, '#f7f7f4', 'br', 'fedtcb'); Q.cx(-.4, L + .4, hr - .34, hr, -FR - 1.02, -FR - .9, c1, 'br', 'fedtcb');
    }
    for (const a of [.3, L / 2, L - .3]) { const h0 = cob ? topo + 3.26 : topo + 1.15, d = fundo - .08; Q.cx(a - .035, a + .035, h0, h0 + 2.6, d - .035, d + .035, '#8d9396', 'br', 'fedt'); Q.cx(a + .04, a + 1.3, h0 + 1.8, h0 + 2.55, d - .01, d + .01, a === L / 2 ? '#f2c230' : c1, 'br', 'ft'); }
  };
}
// divide cada trecho livre em módulos de até 34 m, sempre do lado de fora da rodovia
export function arqLotes(G, add) {
  const { CIR, ptAt, idxOf, elv, WLA, WRA } = G, feitos = []; let n = 0;
  for (const [s0, s1, sd] of CIR.arq || []) {
    const q = Math.max(1, Math.ceil((s1 - s0) / 34)), len = (s1 - s0) / q;
    for (let k = 0; k < q; k++, n++) {
      const sa = s0 + k * len + 1.4, sb = s0 + (k + 1) * len - 1.4; let W = 0; for (let s = sa; s <= sb; s += 2) { const i = idxOf(s); W = Math.max(W, sd > 0 ? WRA[i] : WLA[i]); }
      const A = ptAt(sa, sd * (W + 2.3)), B = ptAt(sb, sd * (W + 2.3)), [p, r] = sd > 0 ? [B, A] : [A, B], sm = (sa + sb) / 2;
      const o = add('ARQUIBANCADA', p[0], p[1], r[0], r[1], ARQ.DEP, 1e9, fazArq(n, n % 3 !== 2), { arq: 1, nivel: Math.min(elv(sa), elv(sb), elv(sm)) - .12, s: sm, sd, n });
      if (o) feitos.push(o);
    }
  }
  return feitos;
}
