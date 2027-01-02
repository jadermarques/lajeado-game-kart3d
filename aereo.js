// Pista 23, "Lajeado do Alto": tudo o que é da pista aérea. A cidade embaixo vem das peças comuns (pista.js, ruas.js, horizonte.js).
// Aqui: a viga branca e os mastros que seguram a pista, o guarda-corpo e os trechos de piso de vidro, os balões, os bandos
// de pássaros, o avião com a faixa e o trânsito que anda nas ruas lá embaixo.
// Tudo é enfeite: nada fica no caminho do kart nem muda a aderência. A pista é INVENTADA; ruas e prédios são os do mapa.
import * as T from './three.module.min.js';
import { Malha, C, tela, textura, sorteio } from './malha.js';

const BALOES = [['#e63946', '#ffd23f'], ['#1d6fb8', '#f2f2f0'], ['#2a9d4a', '#ffd23f'], ['#f28c28', '#f2f2f0'], ['#7b2cbf', '#ffd23f'], ['#e63946', '#f2f2f0'], ['#00a6a6', '#ffd23f']];

export function montaAereo(G, P, relogio, leve) {
  const { L, N, DS, HWA, WLA, WRA, TNX, TNY, ptAt, elv, belv, idxOf, CIR, D } = G, A = CIR.aereo;
  const g = new T.Group(), lixo = [], uso = o => { lixo.push(o); return o; }, r = sorteio(2323);
  const tem = s => (CIR.vidro || []).some(q => s >= q[0] && s < q[1]);
  const pt = (s, d, h) => { const q = ptAt(s, d); return [q[0], elv(s) + h, q[1]]; };
  const lamb = o => uso(new T.MeshLambertMaterial(o));
  const mAco = lamb({ vertexColors: true, side: T.DoubleSide }), mVid = lamb({ color: '#bfe6f5', transparent: true, opacity: .2, side: T.DoubleSide, depthWrite: false }), mPiso = lamb({ color: '#8fd0ea', transparent: true, opacity: .36, side: T.DoubleSide, depthWrite: false });
  const BR = C('#eef1f3'), CZ = C('#c3c9ce'), ES = C('#8a9299'), AZ = C('#2f7fb5'), AM = C('#f2c21a'), VM = C('#d8322a');
  const malha = (m, mat, sombra, ordem) => { if (!m.k) return; const o = new T.Mesh(uso(m.geo()), mat); o.castShadow = !!sombra; o.receiveShadow = !!sombra; if (ordem) o.renderOrder = ordem; g.add(o); return o; };

  // ---------- viga, guarda-corpo e piso de vidro, em pedaços de 300 m (o que está fora da vista não é desenhado) ----------
  const P2 = 2, PED = 150; // passo de 4 m
  for (let c0 = 0; c0 < N; c0 += PED) {
    const aco = new Malha(), vid = new Malha(), piso = new Malha();
    for (let i = c0; i < Math.min(N, c0 + PED); i += P2) {
      if (CIR.vao && i * DS >= CIR.vao.a && i * DS < CIR.vao.b) continue; /* aqui a pista não existe */ const j = Math.min(i + P2, N) % N, s0 = i * DS, s1 = s0 + P2 * DS, gl = tem(s0 + 1);
      for (const sd of [-1, 1]) {
        const w0 = (sd > 0 ? WRA[i] : WLA[i]) + .7, w1 = (sd > 0 ? WRA[j] : WLA[j]) + .7, q = (a, b, c, d, col, m = aco) => sd > 0 ? m.quad(a, b, c, d, col) : m.quad(b, a, d, c, col);
        // aba lateral da viga e a saia branca por baixo
        q(pt(s0, sd * w0, .02), pt(s1, sd * w1, .02), pt(s1, sd * w1, -.55), pt(s0, sd * w0, -.55), BR);
        q(pt(s0, sd * w0, -.55), pt(s1, sd * w1, -.55), pt(s1, sd * (gl ? w1 - .5 : 2.2), gl ? -.55 : -1.7), pt(s0, sd * (gl ? w0 - .5 : 2.2), gl ? -.55 : -1.7), CZ);
        // guarda-corpo: vidro, corrimão e um montante a cada 4 m
        const a = w0 - .12, b = w1 - .12;
        q(pt(s0, sd * a, .04), pt(s1, sd * b, .04), pt(s1, sd * b, 1.02), pt(s0, sd * a, 1.02), BR, vid);
        q(pt(s0, sd * (a - .06), 1.06), pt(s1, sd * (b - .06), 1.06), pt(s1, sd * (b + .06), 1.06), pt(s0, sd * (a + .06), 1.06), ES);
        q(pt(s0, sd * (a + .06), 1.06), pt(s1, sd * (b + .06), 1.06), pt(s1, sd * (b + .06), .97), pt(s0, sd * (a + .06), .97), ES);
        q(pt(s0, sd * (a - .05), .02), pt(s0, sd * (a + .05), .02), pt(s0, sd * (a + .05), 1.04), pt(s0, sd * (a - .05), 1.04), ES);
        q(pt(s0, sd * a, .02), pt(s1, sd * b, .02), pt(s1, sd * b, .16), pt(s0, sd * a, .16), AZ); // rodapé azul: marca a beira de longe
      }
      for (const sd of [-1, 1]) { const a = HWA[i] - .16, b = HWA[j] - .16; aco.quad(pt(s0, sd * (a - .11), .012), pt(s0, sd * (a + .11), .012), pt(s1, sd * (b + .11), .012), pt(s1, sd * (b - .11), .012), BR, null, [0, 1, 0]); } // linha branca da beira, que o vidro deixaria apagada
      for (const sj of CIR.salto || []) if (sj - s0 >= 0 && sj - s0 < 18) { // rampa de salto: setas amarelas apontando para a frente e faixa vermelha na beirada
        const u = sj - s0, h = HWA[i] - .5; if (u < P2 * DS) aco.quad(pt(sj - .5, -h, .03), pt(sj - .5, h, .03), pt(sj, h, .03), pt(sj, -h, .03), VM, null, [0, 1, 0]);
        else for (const sd of [-1, 1]) aco.quad(pt(s0, sd * h, .03), pt(s0 + 1.1, sd * h, .03), pt(s0 + 3.1, 0, .03), pt(s0 + 2, 0, .03), AM, null, [0, 1, 0]); }
      if (gl) { // piso de vidro: chapa clara, travessa de aço a cada 4 m e três longarinas
        const w0 = WRA[i] + .2, w1 = WRA[j] + .2, v0 = WLA[i] + .2, v1 = WLA[j] + .2;
        piso.quad(pt(s0, -v0, -.03), pt(s0, w0, -.03), pt(s1, w1, -.03), pt(s1, -v1, -.03), BR, null, [0, 1, 0]);
        aco.quad(pt(s0 - .11, -v0, -.06), pt(s0 - .11, w0, -.06), pt(s0 + .11, w0, -.06), pt(s0 + .11, -v0, -.06), ES, null, [0, 1, 0]);
        for (const d of [-HWA[i] * .55, 0, HWA[i] * .55]) aco.quad(pt(s0, d - .07, -.06), pt(s0, d + .07, -.06), pt(s1, d + .07, -.06), pt(s1, d - .07, -.06), ES, null, [0, 1, 0]);
      } else aco.quad(pt(s0, -2.2, -1.7), pt(s0, 2.2, -1.7), pt(s1, 2.2, -1.7), pt(s1, -2.2, -1.7), CZ, null, [0, -1, 0]);
    }
    malha(aco, mAco, true); malha(piso, mPiso, false, 3); malha(vid, mVid, false, 4);
  }

  // ---------- salto no vão: arrancada, portal, beiradas, argolas no ar e a pista de pouso (INVENTADO) ----------
  let argolas = null, riscos = null; const VV = CIR.vao;
  if (VV) { const m = new Malha(), luz = new Malha(), CY = C('#35e0ff'), PR = C('#16181d'), lar = s => HWA[idxOf(s)] - .35, UP = [0, 1, 0];
    for (let s = VV.a - 88; s < VV.a - 8; s += 8) { const h = lar(s), k = (s - VV.a + 88) / 80; for (const sd of [-1, 1]) for (const [e, w] of [[0, 1.5], [3.1, .7]]) luz.quad(pt(s + e, sd * h, .035), pt(s + e + w, sd * h, .035), pt(s + e + w + 3.2, 0, .035), pt(s + e + 3.2, 0, .035), k > .72 ? AM : CY, null, UP); } // setas da arrancada
    for (const [s, f] of [[VV.a, -1], [VV.b, 1]]) { const h = lar(s) + .3, n = 14; for (let i = 0; i < n; i++) { const a = -h + 2 * h * i / n, b = -h + 2 * h * (i + 1) / n, c = i & 1 ? PR : AM; m.quad(pt(s + f * 1.5, a, .04), pt(s + f * 1.5, b, .04), pt(s, b, .04), pt(s, a, .04), c, null, UP); const q = [pt(s, a, .04), pt(s, b, .04), pt(s, b, -.75), pt(s, a, -.75)]; f < 0 ? m.quad(q[0], q[3], q[2], q[1], c) : m.quad(...q, c); }
      const e = WRA[idxOf(s)] + .7; m.quad(pt(s, -e, -.55), pt(s, e, -.55), pt(s - f * -1, e - .6, -1.9), pt(s - f * -1, -e + .6, -1.9), CZ); m.quad(pt(s, e, -.55), pt(s, -e, -.55), pt(s + f, -e + .6, -1.9), pt(s + f, e - .6, -1.9), CZ); }
    for (let s = VV.b + 6; s < VV.b + 64; s += 9) { const h = lar(s) * .62; for (const sd of [-1, 1]) luz.quad(pt(s, sd * h, .035), pt(s + 1, sd * h, .035), pt(s + 3.4, 0, .035), pt(s + 2.4, 0, .035), C('#3df08a'), null, UP); } // verde: onde se cai
    const px = VV.a - 92, e = lar(px) + 1.5, i = idxOf(px), rot = -Math.atan2(TNY[i], TNX[i]); for (const sd of [-1, 1]) { const q = pt(px, sd * e, 0); m.box(q[0], q[1] + 3.6, q[2], .32, 4.3, .32, rot, BR); m.box(q[0], q[1] + 8, q[2], .5, .2, .5, rot, AZ); } const c = pt(px, 0, 7.1); m.box(c[0], c[1], c[2], .25, .95, e, rot, AZ);
    const cv = tela(1024, 128, (g, w, h) => { g.fillStyle = '#12306b'; g.fillRect(0, 0, w, h); for (let k = 0; k < 5; k++) for (const x of [26 + k * 34, w - 40 - k * 34]) { g.fillStyle = k & 1 ? '#ffc933' : '#35e0ff'; g.beginPath(); g.moveTo(x, 104); g.lineTo(x + 14, 104); g.lineTo(x + 7 + 7, 64); g.lineTo(x + 7, 24); g.closePath(); g.fill(); } g.fillStyle = '#fff'; g.font = '900 86px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SALTO NO VÃO', w / 2, h / 2 + 5); }), tf = uso(textura(cv)), pl = new T.Mesh(uso(new T.PlaneGeometry(2 * e, 1.86)), uso(new T.MeshBasicMaterial({ map: tf }))); pl.position.set(c[0] - TNX[i] * .3, c[1], c[2] - TNY[i] * .3); pl.rotation.y = rot - Math.PI / 2; g.add(pl);
    malha(m, mAco, true); g.add(new T.Mesh(uso(luz.geo()), uso(new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }))));
    // três argolas no caminho do voo: largas o bastante para qualquer velocidade passar por dentro
    argolas = new T.Group(); const ga = uso(new T.TorusGeometry(7.4, .3, 8, 40)), cor = ['#ffcf3a', '#35e0ff', '#ffcf3a']; for (let k = 0; k < 3; k++) { const s = VV.a + 14 + k * 20, i = idxOf(s), q = ptAt(s, 0), o = new T.Mesh(ga, uso(new T.MeshBasicMaterial({ color: cor[k] }))); o.position.set(q[0], elv(s) + 4.6, q[1]); o.rotation.y = Math.PI / 2 - Math.atan2(TNY[i], TNX[i]); argolas.add(o); } g.add(argolas);
    // riscos de vento em volta do kart enquanto ele voa
    riscos = new T.InstancedMesh(uso(new T.BoxGeometry(1, .035, .035)), uso(new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .55, depthWrite: false })), leve ? 24 : 54); riscos.frustumCulled = false; riscos.visible = false; g.add(riscos); lixo.push(riscos);
  }

  // ---------- mastros: um a cada 60 m, fora de prédio e de rua; cabeça em V ----------
  const dentro = (q, x, y) => { let c = false; for (let i = 0, n = q.length / 2, j = n - 1; i < n; j = i++) { const a = q[2 * i + 1], b = q[2 * j + 1]; if ((a > y) !== (b > y) && x < (q[2 * j] - q[2 * i]) * (y - a) / (b - a) + q[2 * i]) c = !c; } return c; };
  const cx = new Map(), chv = (x, y) => (Math.floor(x / 60) + 500) * 4096 + Math.floor(y / 60) + 500;
  for (const b of D.b3 || []) { const q = b[3]; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < q.length; i += 2) { x0 = Math.min(x0, q[i]); x1 = Math.max(x1, q[i]); y0 = Math.min(y0, q[i + 1]); y1 = Math.max(y1, q[i + 1]); } for (let a = Math.floor(x0 / 60); a <= Math.floor(x1 / 60); a++) for (let c = Math.floor(y0 / 60); c <= Math.floor(y1 / 60); c++) { const k = (a + 500) * 4096 + c + 500; if (!cx.has(k)) cx.set(k, []); cx.get(k).push(q); } }
  const noPredio = (x, y) => (cx.get(chv(x, y)) || []).some(q => dentro(q, x, y));
  const LARG = { trunk: 12, primary: 9, secondary: 8, tertiary: 7, residential: 6, unclassified: 5, living_street: 4, service: 3 };
  const seg = []; for (const [c, , q] of D.roads || []) { const w = LARG[c]; if (!w) continue; for (let i = 0; i + 3 < q.length; i += 2) seg.push([q[i], q[i + 1], q[i + 2], q[i + 3], w]); }
  const sx = new Map(); seg.forEach(sg => { const n = Math.max(1, Math.ceil(Math.hypot(sg[2] - sg[0], sg[3] - sg[1]) / 40)); for (let i = 0; i <= n; i++) { const k = chv(sg[0] + (sg[2] - sg[0]) * i / n, sg[1] + (sg[3] - sg[1]) * i / n); if (!sx.has(k)) sx.set(k, new Set()); sx.get(k).add(sg); } });
  const naRua = (x, y) => { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const [x1, y1, x2, y2, w] of sx.get(chv(x + a * 60, y + b * 60)) || []) { const dx = x2 - x1, dy = y2 - y1, t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy || 1))); if (Math.hypot(x - x1 - dx * t, y - y1 - dy * t) < w / 2 + 1.6) return true; } return false; };
  const mastros = new Malha(); let nm = 0; const lugM = []; for (let s = 30; s < L - 20; s += 60) lugM.push(s); if (CIR.vao) lugM.push(CIR.vao.a - 50.5, CIR.vao.b + 50.5);
  for (const s of lugM) {
    if (CIR.vao && s > CIR.vao.a - 50 && s < CIR.vao.b + 50) continue; let ok = null; for (const o of [0, 8, -8, 16, -16, 24, -24]) { const q = ptAt(s + o, 0); if (!noPredio(q[0], q[1]) && !naRua(q[0], q[1])) { ok = s + o; break; } }
    if (ok === null) continue; const q = ptAt(ok, 0), e = elv(ok), ch = Math.min(P.terra(q[0], q[1]), belv(ok)) - 1.5, i = idxOf(ok), rot = -Math.atan2(TNY[i], TNX[i]), h = e - 1.7 - ch; if (h < 4) continue; nm++;
    const l = Math.min(1.5, .75 + h / 90); mastros.box(q[0], ch + (h - 3.2) / 2, q[1], l, (h - 3.2) / 2, l * .62, rot, BR);
    for (const sd of [-1, 1]) { const a = pt(ok, sd * .3, -4.9), b = pt(ok, sd * 2.2, -1.7), nx = -TNY[i] * sd * .45, ny = TNX[i] * sd * .45, tx = TNX[i] * .6, ty = TNY[i] * .6; for (const k of [-1, 1]) mastros.quad([a[0] + tx * k, a[1], a[2] + ty * k], [b[0] + tx * k, b[1], b[2] + ty * k], [b[0] + tx * k + nx, b[1], b[2] + ty * k + ny], [a[0] + tx * k + nx, a[1] - .2, a[2] + ty * k + ny], CZ);
      mastros.quad([a[0] - tx, a[1], a[2] - ty], [a[0] + tx, a[1], a[2] + ty], [b[0] + tx, b[1], b[2] + ty], [b[0] - tx, b[1], b[2] - ty], BR); }
  }
  malha(mastros, mAco, true);

  // ---------- placas de telhado: o nome da loja virado e inclinado para quem vem pela pista (placa INVENTADA; a loja e o lugar são os do mapa) ----------
  for (const [nome, l1, l2, w, h, s, fundo, c1, c2, sobe = 0] of CIR.placas || []) { const b = D.b3.find(q => q[2] === nome); if (!b) continue;
    const q = b[3], n = q.length / 2; let x = 0, y = 0, teto = -1e9; for (let k = 0; k < n; k++) { x += q[2 * k] / n; y += q[2 * k + 1] / n; teto = Math.max(teto, P.pe(q[2 * k], q[2 * k + 1]) + b[0] + sobe); }
    const v = ptAt(s, 0), a = Math.atan2(v[0] - x, v[1] - y), inc = Math.min(.75, Math.atan2(elv(s) - teto, Math.hypot(v[0] - x, v[1] - y))), o = new T.Group(); o.position.set(x, teto + .7, y); o.rotation.y = a;
    const f = tela(1024, Math.round(1024 * h / w), (c, W, H) => { c.fillStyle = fundo; c.fillRect(0, 0, W, H); c.strokeStyle = c2; c.lineWidth = H * .05; c.strokeRect(H * .05, H * .05, W - H * .1, H - H * .1); c.textAlign = 'center'; c.textBaseline = 'middle';
      const poe = (t, yy, alt, cor) => { c.fillStyle = cor; c.font = `bold ${alt}px sans-serif`; c.fillText(t, W / 2, yy, W * .88); }, [g1, g2] = l1.length > 5 ? [.46, .24] : [.24, .52]; poe(l1, H * (l1.length > 5 ? .4 : .25), H * g1, c1); poe(l2, H * (l1.length > 5 ? .76 : .63), H * g2, c2); });
    const pl = new T.Mesh(uso(new T.PlaneGeometry(w, h)), uso(new T.MeshBasicMaterial({ map: uso(textura(f)) }))), pv = new T.Group(); pl.position.set(0, h / 2, .09); pv.rotation.x = -inc; pv.add(pl);
    const cx = new Malha(), pe = new Malha(), co = h * Math.cos(inc), si = h * Math.sin(inc); cx.box(0, h / 2, 0, w / 2 + .12, h / 2 + .12, .08, 0, CZ); pv.add(new T.Mesh(uso(cx.geo()), mAco));
    for (const u of [-.42, -.14, .14, .42]) { pe.box(u * w, -.6, 0, .09, .8, .09, 0, ES); pe.box(u * w, (co - 1.4) / 2 * .9, -si * .9, .09, (co + 1.4) / 2 * .9, .09, 0, ES); } o.add(new T.Mesh(uso(pe.geo()), mAco), pv); g.add(o); }

  // ---------- balões de ar quente: parados no ar ao lado da pista, subindo e descendo devagar ----------
  const baloes = []; { const nb = CIR.futuro ? 0 : leve ? 5 : 9; // em 2075 (pista 26) o céu é dos carros voadores e dos drones (futuro.js)
    for (let k = 0; k < nb; k++) { const s = (k + .35) * L / nb, i = idxOf(s), sd = k % 2 ? 1 : -1, dl = 55 + r() * 60, x = G.TX[i] - TNY[i] * sd * dl, y = G.TY[i] + TNX[i] * sd * dl, m = new Malha(), [c1, c2] = BALOES[k % BALOES.length].map(C), R = 7.5, NG = 12, NL = 9;
      const per = t => { const a = t * Math.PI; return [Math.sin(a) * R * (t > .62 ? 1 - (t - .62) * .55 : 1), Math.cos(a) * R * 1.12]; }; // perfil: bojo em cima, afina para a boca
      for (let a = 0; a < NG; a++) for (let b = 0; b < NL; b++) { const t0 = b / NL * .86, t1 = (b + 1) / NL * .86, [r0, y0] = per(t0), [r1, y1] = per(t1), a0 = a / NG * 6.2832, a1 = (a + 1) / NG * 6.2832, col = (a + (b > 2 && b < 6 ? 1 : 0)) % 2 ? c1 : c2;
        m.quad([Math.cos(a0) * r0, y0, Math.sin(a0) * r0], [Math.cos(a1) * r0, y0, Math.sin(a1) * r0], [Math.cos(a1) * r1, y1, Math.sin(a1) * r1], [Math.cos(a0) * r1, y1, Math.sin(a0) * r1], col); }
      m.box(0, -12.2, 0, .8, .55, .8, 0, C('#8a5a2b')); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) m.box(a * 1.05, -9.8, b * 1.05, .04, 2.1, .04, 0, C('#3b3027'));
      const o = new T.Mesh(uso(m.geo()), mAco); o.position.set(x, elv(s) + 16 + r() * 22, y); o.userData = { y: o.position.y, f: r() * 6.28, v: .25 + r() * .2 }; g.add(o); baloes.push(o); } }

  // ---------- pássaros: bandos que giram perto da pista ----------
  const NBD = leve ? 5 : 10, POR = 7, gp = new T.BufferGeometry(); gp.setAttribute('position', new T.Float32BufferAttribute([0, 0, .28, .9, .22, -.12, 0, 0, -.1, 0, 0, .28, 0, 0, -.1, -.9, .22, -.12], 3)); gp.computeVertexNormals(); uso(gp);
  const passaros = new T.InstancedMesh(gp, uso(new T.MeshBasicMaterial({ color: '#2a2d33', side: T.DoubleSide })), NBD * POR); passaros.frustumCulled = false; g.add(passaros);
  const bandos = []; for (let k = 0; k < NBD; k++) { const s = (k + .7) * L / NBD, i = idxOf(s), sd = r() < .5 ? 1 : -1, dl = 20 + r() * 40; bandos.push({ x: G.TX[i] - TNY[i] * sd * dl, y: G.TY[i] + TNX[i] * sd * dl, h: elv(s) + 5 + r() * 12, R: 26 + r() * 30, w: (.22 + r() * .16) * (r() < .5 ? 1 : -1), f: r() * 6.28 }); }

  // ---------- avião pequeno com faixa, em círculo sobre o centro ----------
  const aviao = new T.Group(); { const m = new Malha(), V = C('#d8342c'), W = C('#f4f4f2');
    m.box(0, 0, 0, 3.4, .55, .55, 0, W); m.box(.4, .1, 0, .9, .12, 5.2, 0, V); m.box(-3.1, .25, 0, .45, .1, 1.7, 0, V); m.box(-3.2, .9, 0, .4, .6, .07, 0, V); m.box(3.5, 0, 0, .12, .5, .5, 0, C('#33373b')); m.box(1.1, .6, 0, .7, .3, .42, 0, C('#6fb4d8'));
    const a = new T.Mesh(uso(m.geo()), mAco); aviao.add(a);
    const cv = tela(1024, 128, (c, w, h) => { c.fillStyle = '#fffdf2'; c.fillRect(0, 0, w, h); c.fillStyle = '#c62828'; c.fillRect(0, 0, w, 10); c.fillRect(0, h - 10, w, 10); c.fillStyle = '#1b2a4a'; c.font = 'bold 84px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LAJEADO DO ALTO', w / 2, h / 2 + 4); });
    const tf = uso(textura(cv)), gf = uso(new T.PlaneGeometry(26, 3.2)), f = new T.Mesh(gf, uso(new T.MeshBasicMaterial({ map: tf, side: T.DoubleSide }))); f.position.set(-22, -.6, 0); aviao.add(f);
    const cb = new Malha(); cb.box(-6.3, -.3, 0, 2.9, .03, .03, 0, C('#33373b')); aviao.add(new T.Mesh(uso(cb.geo()), mAco)); g.add(aviao); aviao.visible = !CIR.futuro; }
  const AV = { cx: 40, cy: -250, R: 620, h: A.zmax + 38, w: .055 };


  const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V1 = new T.Vector3(), V2 = new T.Vector3(1, 1, 1);
  const info = { mastros: nm, baloes: baloes.length, bandos: NBD };
  return { g, info,
    quadro(G, dt, cam) {
      const t = relogio.value, anda = G.paused ? 0 : dt;
      if (argolas) { for (let k = 0; k < 3; k++) { const o = argolas.children[k], e = 1 + Math.sin(t * 3 - k * .9) * .025; o.scale.set(e, e, e); } const vk = window.R3D && R3D.vaoK || 0, p = G.PL; riscos.visible = vk > .05 && !!p; if (riscos.visible) { const c = Math.cos(p.a), n = Math.sin(p.a), h = elv(p.s) + (p.hz || 0), I = riscos.instanceMatrix.count; E.set(0, -p.a, 0); Q.setFromEuler(E); for (let k = 0; k < I; k++) { const u = ((k * .618 - t * (2.1 + k % 5 * .22)) % 1 + 1) % 1, f = -12 + u * 46, a = k * 2.4, R = 2.6 + (k * 7 % 11) * .55; V1.set(p.x + c * f - n * Math.cos(a) * R, h + .8 + Math.sin(a) * R * .8, p.y + n * f + c * Math.cos(a) * R); M.compose(V1, Q, V2.set(3.5 * vk, vk, vk)); riscos.setMatrixAt(k, M); } riscos.instanceMatrix.needsUpdate = true; V2.set(1, 1, 1); } }
      for (const o of baloes) { const u = o.userData; o.position.y = u.y + Math.sin(t * u.v + u.f) * 2.2; o.rotation.y = t * .05 + u.f; }
      let c = 0; for (const b of bandos) { const perto = (b.x - cam.x) ** 2 + (b.y - cam.y) ** 2 < 500 * 500; for (let k = 0; k < POR; k++) { if (!perto) { M.makeScale(0, 0, 0); passaros.setMatrixAt(c++, M); continue; } const a = t * b.w + b.f + k * .5, R = b.R + (k % 3) * 4, bt = Math.sin(t * 7 + k * 1.7 + b.f);
        V1.set(b.x + Math.cos(a) * R, b.h + Math.sin(a * 2 + k) * 1.5 + (k % 2), b.y + Math.sin(a) * R); E.set(0, -a - (b.w > 0 ? 0 : Math.PI), 0); M.compose(V1, Q.setFromEuler(E), V2.set(1.1, bt * 1.6, 1.1)); passaros.setMatrixAt(c++, M); } }
      passaros.instanceMatrix.needsUpdate = true;
      { const a = t * AV.w; aviao.position.set(AV.cx + Math.cos(a) * AV.R, AV.h + Math.sin(t * .3) * 3, AV.cy + Math.sin(a) * AV.R); aviao.rotation.set(.25, -a - Math.PI / 2, 0); }
    },
    dispose() { lixo.forEach(o => o.dispose()); passaros.dispose(); } };
}
