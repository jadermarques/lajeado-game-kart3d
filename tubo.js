// Base de pista abaixo do chão: vala aberta, boca de túnel e tubo fechado (CIR.tubo). Nasceu na pista 24 e serve a qualquer outra.
//   CIR.tubo = { alt: [altura da pista sobre o chão, em decímetros, a cada 4 m; negativo = abaixo do chão],
//                tr:  [[de, até, opções], ...] }   metros ao longo da pista; fora dos trechos a pista é a de sempre
//   opções de cada trecho:
//     aberto: 1   vala a céu aberto (muros de arrimo e mureta em cima; o chão pintado ganha um buraco)
//                 com altura positiva (pista acima do chão) o trecho aberto não desenha nada: fica por conta da pista
//     r           meia largura do tubo no piso (padrão: a largura da pista mais a sarjeta)
//     h           altura do teto sobre o piso (padrão 5 m)
//     mat         'concreto', 'aco', 'vidro' ou uma função (trecho) => material do Three.js
//     agua        lâmina de água sobre o piso, em metros (0 = seco)
//     luz         0 a 1: força das luminárias do teto (padrão 1; 0 = sem luminária)
//     folga       metros a mais de cada lado entre a beira da pista e a parede (padrão 0)
//     berco       0 a 1: canto arredondado entre o piso e a parede, só no desenho (padrão 0)
//     casca: 0    não desenha a parede (a pista desenha a sua); em trecho aberto tira muros, mureta e sarjeta e deixa só o buraco
//   CIR.tubo.cima = [[de, até], ...]  trechos fechados que passam por baixo de quadra: o chão pintado de cima perde a faixa de asfalto
// O que a base faz: muros da vala, bocas, casca do tubo, sarjeta, luminárias, água, buraco no chão de cima e a luz de dentro
// (quadro() escurece sol e céu conforme a câmera entra). O cenário de cada pista (obra, rio, peixes) fica no arquivo dela.
// window.LBKTUBO = { k: 0 a 1 (quanto a câmera está dentro de trecho fechado), tr: opções do trecho da câmera, dentro(s), prof(s) }
import * as T from './three.module.min.js';
import { Malha, C, tela, textura, sorteio, clamp, suave } from './malha.js';

export const trechoDe = (CIR, s, L) => { s = ((s % L) + L) % L; for (const q of CIR.tubo.tr) if (s >= q[0] && s < q[1]) return q; return null; };

export function montaTubo(G, amb) {
  const { L, N, DS, HWA, WLA, WRA, ptAt, elv, hmp, CIR } = G, TB = CIR.tubo, g = new T.Group(), lixo = [], uso = o => { lixo.push(o); return o; }, rnd = sorteio(2424);
  const em = s => trechoDe(CIR, s, L), prof = s => -hmp(s), fech = q => !!q && !q[2].aberto, pt = (s, d, h) => { const q = ptAt(s, d); return [q[0], elv(s) + h, q[1]]; };
  const meia = i => Math.max(WLA[i], WRA[i]), larg = (o, i) => (o.r || meia(i)) + (o.folga || 0), ALT = q => q[2].h || 5;
  // ---------- texturas: concreto em placas com junta e escorrido; aço corrugado com ferrugem ----------
  const tConc = uso(textura(tela(256, 256, (q, w, h) => {
    q.fillStyle = '#b9b6ad'; q.fillRect(0, 0, w, h); const r = sorteio(5);
    for (let k = 0; k < 2600; k++) { const v = 150 + r() * 70 | 0; q.fillStyle = `rgba(${v},${v - 3},${v - 10},.22)`; q.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3); }
    for (let k = 0; k < 26; k++) { const x = r() * w, y = r() * h * .5, l = 30 + r() * 110, g2 = q.createLinearGradient(0, y, 0, y + l); g2.addColorStop(0, 'rgba(60,58,50,.28)'); g2.addColorStop(1, 'rgba(60,58,50,0)'); q.fillStyle = g2; q.fillRect(x, y, 2 + r() * 5, l); }
    q.fillStyle = 'rgba(40,38,34,.55)'; q.fillRect(0, 0, 3, h); q.fillRect(0, 0, w, 2); q.fillRect(0, h / 2, w, 2);
    q.fillStyle = 'rgba(255,255,255,.18)'; q.fillRect(3, 0, 2, h);
    q.fillStyle = 'rgba(30,30,28,.6)'; for (const x of [40, 216]) for (const y of [34, 94, 162, 222]) { q.beginPath(); q.arc(x, y, 3.2, 0, 7); q.fill(); }
  }), 1));
  const tAco = uso(textura(tela(256, 256, (q, w, h) => {
    const r = sorteio(9);
    for (let x = 0; x < w; x++) { const o = Math.sin(x / w * Math.PI * 2 * 8), v = 128 + o * 46 | 0; q.fillStyle = `rgb(${v},${v + 6},${v + 12})`; q.fillRect(x, 0, 1, h); }
    for (let k = 0; k < 90; k++) { const x = r() * w, y = r() * h, l = 20 + r() * 90; const g2 = q.createLinearGradient(0, y, 0, y + l); g2.addColorStop(0, 'rgba(140,72,30,.42)'); g2.addColorStop(1, 'rgba(140,72,30,0)'); q.fillStyle = g2; q.fillRect(x, y, 3 + r() * 9, l); }
    q.fillStyle = 'rgba(20,24,28,.7)'; q.fillRect(0, 0, 5, h); q.fillStyle = 'rgba(230,236,240,.5)'; q.fillRect(5, 0, 3, h);
    q.fillStyle = 'rgba(25,28,32,.8)'; for (let y = 8; y < h; y += 21) { q.beginPath(); q.arc(12, y, 2.6, 0, 7); q.fill(); }
  }), 1));
  const tAgua = uso(textura(tela(128, 128, (q, w, h) => {
    q.fillStyle = '#3f6f7a'; q.fillRect(0, 0, w, h); const r = sorteio(3);
    for (let k = 0; k < 150; k++) { q.strokeStyle = `rgba(${200 + r() * 55 | 0},${225 + r() * 30 | 0},255,${.10 + r() * .25})`; q.lineWidth = 1 + r() * 1.5; q.beginPath(); const x = r() * w, y = r() * h, l = 8 + r() * 22; q.moveTo(x, y); q.quadraticCurveTo(x + l / 2, y + (r() - .5) * 6, x + l, y); q.stroke(); }
  }), 1));
  const MAT = {
    concreto: { map: tConc, cor: '#c9c6bc', rep: 6 },
    aco: { map: tAco, cor: '#b4bcc2', rep: 4 },
    vidro: { vidro: 1 } };
  const bas = new Map(), basico = (nome) => { let m = bas.get(nome); if (!m) { const d = MAT[nome] || MAT.concreto; m = d.vidro ? uso(new T.MeshBasicMaterial({ color: '#bfe6f5', transparent: true, opacity: .16, side: T.DoubleSide, depthWrite: false })) : uso(new T.MeshBasicMaterial({ map: d.map, vertexColors: true, side: T.DoubleSide })); bas.set(nome, m); } return m; };
  const mMuro = uso(new T.MeshLambertMaterial({ map: tConc, vertexColors: true, side: T.DoubleSide })), mLuz = uso(new T.MeshBasicMaterial({ vertexColors: true, fog: false })),
    mAgua = uso(new T.MeshBasicMaterial({ map: tAgua, transparent: true, opacity: .74, depthWrite: false, side: T.DoubleSide })), mEsc = uso(new T.MeshBasicMaterial({ color: '#05060a' }));
  const malha = (m, mat, ordem) => { if (!m.k) return null; const o = new T.Mesh(uso(m.geo()), mat); if (ordem) o.renderOrder = ordem; if (mat === mMuro) o.receiveShadow = true; g.add(o); return o; };
  // ---------- clarão das bocas e das luminárias, cozido na cor de cada vértice ----------
  const bocas = []; for (const q of TB.tr) if (fech(q)) bocas.push(...(TB.junta ? [[q[0], -1], [q[1], 1]].filter(([s, d]) => !fech(em(s + d * 1.2))).map(v => v[0]) : [q[0], q[1]]));
  const LAMP = 14, daBoca = s => { let m = 1e9; for (const b of bocas) { const d = Math.abs(((s - b + L * 1.5) % L) - L / 2); if (d < m) m = d; } return m; };
  const claro = (s, q, topo) => { const lz = q[2].luz === undefined ? 1 : q[2].luz, f = ((s % LAMP) + LAMP) % LAMP, dl = Math.min(f, LAMP - f), lp = Math.exp(-dl * dl / 14) * lz, bo = Math.exp(-daBoca(s) / 16); return clamp(.16 + .5 * lp * (.55 + .45 * topo) + .75 * bo, 0, 1.05); };
  const tinta = (hex, k) => { const c = C(hex); return { r: c.r * k, g: c.g * k, b: c.b * k }; };
  // ---------- casca do tubo, sarjeta, luminárias e água, em pedaços de 80 m ----------
  const NS = 12, PED = 40;
  for (let c0 = 0; c0 < N; c0 += PED) {
    const cas = new Map(), luz = new Malha(), mur = new Malha(), agua = new Malha(), esc = new Malha();
    for (let i = c0; i < Math.min(N, c0 + PED); i++) {
      const j = (i + 1) % N, s0 = i * DS, s1 = s0 + DS, q = em(s0 + .01); if (!q) continue;
      const o = q[2], a0 = larg(o, i), a1 = larg(o, j), d0 = prof(s0), d1 = prof(s1);
      if (o.aberto) {
        if ((d0 < .04 && d1 < .04) || o.casca === 0) continue;
        for (const sd of [-1, 1]) {
          const p0 = Math.min(1, d0 * 1.4), p1 = Math.min(1, d1 * 1.4), cz = tinta('#c4c1b7', 1), sb = tinta('#c4c1b7', .62), u0 = s0 / 6, u1 = s1 / 6, Q = (a, b, c, d, col, uv) => sd > 0 ? mur.quad(a, b, c, d, col, uv) : mur.quad(b, a, d, c, col, uv && [uv[2], uv[3], uv[0], uv[1], uv[6], uv[7], uv[4], uv[5]]);
          // muro de arrimo (mais escuro no pé), tampa e a face de fora da mureta
          Q(pt(s0, sd * a0, 0), pt(s1, sd * a1, 0), pt(s1, sd * a1, (d1 + p1) / 2), pt(s0, sd * a0, (d0 + p0) / 2), sb, [u0, 0, u1, 0, u1, (d1 + p1) / 8, u0, (d0 + p0) / 8]);
          Q(pt(s0, sd * a0, (d0 + p0) / 2), pt(s1, sd * a1, (d1 + p1) / 2), pt(s1, sd * a1, d1 + p1), pt(s0, sd * a0, d0 + p0), cz, [u0, (d0 + p0) / 8, u1, (d1 + p1) / 8, u1, (d1 + p1) / 4, u0, (d0 + p0) / 4]);
          Q(pt(s0, sd * a0, d0 + p0), pt(s1, sd * a1, d1 + p1), pt(s1, sd * (a1 + .4), d1 + p1), pt(s0, sd * (a0 + .4), d0 + p0), tinta('#d6d3c9', 1));
          Q(pt(s0, sd * (a0 + .4), d0 + p0), pt(s1, sd * (a1 + .4), d1 + p1), pt(s1, sd * (a1 + .4), d1 - .5), pt(s0, sd * (a0 + .4), d0 - .5), cz);
          // sarjeta entre o asfalto e o muro
          Q(pt(s0, sd * HWA[i], .01), pt(s1, sd * HWA[j], .01), pt(s1, sd * a1, .03), pt(s0, sd * a0, .03), tinta('#8b8982', 1));
        }
        continue;
      }
      // tubo fechado: meia elipse de a (no piso) por h (no teto)
      const h = ALT(q), nome = typeof o.mat === 'string' ? o.mat : 'concreto', M = MAT[nome] || MAT.concreto, rep = M.rep || 6, cor = M.cor || '#ffffff', be = o.berco || 0;
      if (o.casca !== 0) {
        const mat = typeof o.mat === 'function' ? o.mat(q) : basico(nome); if (!cas.has(mat)) cas.set(mat, new Malha()); const m = cas.get(mat);
        const P = (s, a, t) => { const c = Math.cos(t), sn = Math.sin(t), k = be ? Math.pow(Math.abs(c), 1 + be * 1.5) * Math.sign(c) : c; return pt(s, a * (be ? (1 - be * .18) * c + be * .18 * k : c), h * sn); };
        for (let k = 0; k < NS; k++) {
          const t0 = Math.PI * k / NS, t1 = Math.PI * (k + 1) / NS, b0 = Math.sin(t0), b1 = Math.sin(t1);
          const c00 = tinta(cor, claro(s0, q, b0)), c10 = tinta(cor, claro(s1, q, b0)), c11 = tinta(cor, claro(s1, q, b1)), c01 = tinta(cor, claro(s0, q, b1)), o0 = m.k;
          m.quad(P(s0, a0, t0), P(s1, a1, t0), P(s1, a1, t1), P(s0, a0, t1), c00, [s0 / rep, k / NS * 3, s1 / rep, k / NS * 3, s1 / rep, (k + 1) / NS * 3, s0 / rep, (k + 1) / NS * 3]);
          const cc = m.c, w = (n, c) => { cc[(o0 + n) * 3] = c.r; cc[(o0 + n) * 3 + 1] = c.g; cc[(o0 + n) * 3 + 2] = c.b; }; w(1, c10); w(2, c11); w(3, c01);
        }
        // sarjeta
        for (const sd of [-1, 1]) { const c = tinta('#6e6c66', claro(s0, q, 0) * .8); m.quad(pt(s0, sd * HWA[i], .015), pt(s1, sd * HWA[j], .015), pt(s1, sd * a1, .03), pt(s0, sd * a0, .03), c, [s0 / rep, 0, s1 / rep, 0, s1 / rep, .06, s0 / rep, .06]); }
      }
      // luminária no teto
      if ((o.luz === undefined || o.luz > 0) && o.lamp !== 0 && Math.floor(s0 / LAMP) !== Math.floor(s1 / LAMP)) { const sl = Math.ceil(s0 / LAMP) * LAMP; const c = { r: 1, g: .93, b: .72 }; luz.quad(pt(sl - 1.1, -.28, h - .07), pt(sl + 1.1, -.28, h - .07), pt(sl + 1.1, .28, h - .07), pt(sl - 1.1, .28, h - .07), c); for (const sd of [-1, 1]) luz.quad(pt(sl - 1.1, sd * .28, h - .07), pt(sl + 1.1, sd * .28, h - .07), pt(sl + 1.1, sd * .2, h - .32), pt(sl - 1.1, sd * .2, h - .32), { r: .75, g: .68, b: .5 }); }
      if (o.agua > 0) agua.quad(pt(s0, -a0, o.agua), pt(s1, -a1, o.agua), pt(s1, a1, o.agua), pt(s0, a0, o.agua), C('#ffffff'), [0, s0 / 7, 0, s1 / 7, a1 / 3.5, s1 / 7, a0 / 3.5, s0 / 7]);
    }
    for (const [mat, m] of cas) malha(m, mat); malha(luz, mLuz); malha(mur, mMuro); const ag = malha(agua, mAgua, 3); if (ag) ag.userData.agua = 1;
  }
  // ---------- bocas: parede de testa entre a vala e o tubo, com a mureta por cima ----------
  {
    const m = new Malha(), fundo = new Malha();
    for (const q of TB.tr) if (fech(q)) for (const [s, dir] of [[q[0], -1], [q[1], 1]]) {
      const viz = em(s + dir * 1.2); if (!viz || !viz[2].aberto || q[2].testa === 0) continue;   // a boca só existe onde o tubo dá numa vala
      const i = Math.round(s / DS) % N, a = larg(q[2], i), h = ALT(q), d = prof(s), H = d + Math.min(1, d * 1.4), cz = tinta('#cfccc2', 1), P = (x, y) => pt(s - dir * .02, x, y), ar = [];
      for (let k = 0; k <= NS; k++) { const t = Math.PI * k / NS; ar.push([a * Math.cos(t), h * Math.sin(t)]); }
      for (let k = 0; k < NS; k++) { const [x0, y0] = ar[k], [x1, y1] = ar[k + 1]; if (H > Math.min(y0, y1)) m.quad(P(x0, y0), P(x1, y1), P(x1, Math.max(H, y1)), P(x0, Math.max(H, y0)), cz, [x0 / 6, y0 / 4, x1 / 6, y1 / 4, x1 / 6, H / 4, x0 / 6, H / 4]); }
      // moldura da boca
      for (let k = 0; k < NS; k++) { const [x0, y0] = ar[k], [x1, y1] = ar[k + 1], e = 1.06, c2 = tinta('#8f8d86', 1); m.quad(pt(s - dir * .03, x0, y0), pt(s - dir * .03, x1, y1), pt(s - dir * .03, x1 * e, y1 * e + .02), pt(s - dir * .03, x0 * e, y0 * e + .02), c2); }
    }
    malha(m, mMuro); malha(fundo, mEsc);
  }
  // ---------- buraco no chão pintado, em cima das valas (o material do chão corta onde o alfa é zero) ----------
  {
    const { TL, TCW, RES, BX0, BY0 } = G;
    const fura = (x, y) => { const a = Math.floor((x - BX0) * RES), b = Math.floor((y - BY0) * RES); if (a < 0 || b < 0 || (a >> 8) >= TCW) return; const t = TL[(b >> 8) * TCW + (a >> 8)]; if (t) t[((b & 255) << 8) | (a & 255)] &= 0x00ffffff; };
    for (const q of TB.tr) if (q[2].aberto) for (let s = q[0]; s < q[1]; s += .22) { if (prof(s) < .3) continue; const i = Math.floor(s / DS) % N, a = larg(q[2], i) + .12; for (let d = -a; d <= a; d += .22) { const p = ptAt(s, d); fura(p[0], p[1]); } }
  }
  // ---------- chão de cima dos trechos que passam por baixo de quadra: some a faixa de asfalto, fica a cor do terreno ao lado ----------
  if (TB.cima) {
    const { TL, TCW, RES, BX0, BY0 } = G, px = (x, y) => { const a = Math.floor((x - BX0) * RES), b = Math.floor((y - BY0) * RES); if (a < 0 || b < 0 || (a >> 8) >= TCW) return null; const t = TL[(b >> 8) * TCW + (a >> 8)]; return t ? [t, ((b & 255) << 8) | (a & 255)] : null; };
    for (const [de, ate] of TB.cima) for (let s = de; s < ate; s += .22) { const i = Math.floor(s / DS) % N, w = meia(i) + 2.6, cor = [-1, 1].map(sd => { const p = ptAt(s, sd * (w + 2.5)), q = px(p[0], p[1]); return q ? q[0][q[1]] : 0; });
      for (let d = -w; d <= w; d += .22) { const c = cor[d < 0 ? 0 : 1] || cor[0] || cor[1]; if (!c) continue; const p = ptAt(s, d), q = px(p[0], p[1]); if (q) { const f = .92 + rnd() * .14; q[0][q[1]] = (c & 0xff000000) | (Math.min(255, (c >> 16 & 255) * f) << 16) | (Math.min(255, (c >> 8 & 255) * f) << 8) | Math.min(255, (c & 255) * f); } } }
  }
  // ---------- quadro: quanto a câmera está dentro, e a luz de fora que sobra ----------
  const dentro = s => { const q = em(s); if (!fech(q)) return 0; let a = q[0], b = q[1]; if (TB.junta) for (let v; fech(v = em(a - 1)) && v[0] < a;) a = v[0]; if (TB.junta) for (let v; fech(v = em(b + 1)) && v[1] > b;) b = v[1]; return Math.min(suave(-4, 16, s - a), suave(-4, 16, b - s)); };
  const est = { k: 0, tr: null, dentro, prof, em }, cor0 = new T.Color(), esc = new T.Color('#0b0d12'); window.LBKTUBO = est; let an = 0;
  return {
    g, est, dentro,
    // chamado todo quadro, depois de o mundo ajustar sol, céu e neblina
    quadro(G, dt, cam, sol, hemi, fog) {
      const p = G.proj(cam.x, cam.y, G.PL && G.state !== 'title' ? G.PL.idx : -1), al = dentro(p.s); est.k += (al - est.k) * Math.min(1, dt * 6); est.tr = em(p.s); const k = est.k;
      an += dt; tAgua.offset.y = -an * .35; tAgua.offset.x = Math.sin(an * .6) * .04;
      if (k < .002) return k;
      sol.intensity *= 1 - .97 * k; hemi.intensity *= 1 - .45 * k; hemi.color.lerp(cor0.set('#ffe9bd'), k * .7); hemi.groundColor.lerp(cor0.set('#5a5348'), k * .7);
      fog.color.lerp(esc, k); fog.near *= 1 - .6 * k; fog.far = fog.far * (1 - k) + 420 * k; if (k > .06) sol.castShadow = false;
      return k;
    },
    dispose() { lixo.forEach(o => o.dispose()); if (window.LBKTUBO === est) window.LBKTUBO = null; }
  };
}
