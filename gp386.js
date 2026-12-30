// Evento do GP da BR-386 (pista 13): torcida nas arquibancadas, equipes no grid com guarda-sóis e a saída delas antes da largada.
// Tudo aqui é cenário de evento, inventado: não existe na rodovia.
import * as T from './three.module.min.js';
import { Malha, C, tela, textura } from './malha.js';
import { Gente, aparencia, POSE } from './pessoas.js';
import { ARQ } from './arquibancada.js';

const EQUIPE = [0xd8281e, 0x1f6fd8, 0x2f9a4a, 0xf2c230, 0xe87ab0, 0x7a3fb0, 0xf08a2a, 0x1f8a8a], T_SAI = 8.2, T_LIVRE = 4.7; // segundos da contagem
const H = (i, k) => { let v = Math.imul(i * 7919 + k * 104729 + 1, 2654435761) >>> 0; v ^= v >>> 15; v = Math.imul(v, 2246822519) >>> 0; v ^= v >>> 13; return (v >>> 0) / 4294967296; };

export function montaGP386(G, PLN, tempo, P) {
  const { ptAt, elv, idxOf, WLA, WRA, HWA, TNX, TNY, S0, L } = G, g = new T.Group(), lixo = [], gente = new Gente(g, 2600, tempo);
  // ---------- lugares das arquibancadas ----------
  const { FR, NR, RD, RH, H0, PASSO } = ARQ, arqs = [];
  for (const o of PLN.obras) if (o.a && o.a.arq) {
    const A = [], n = Math.floor((o.L - .6) / PASSO), gira = Math.atan2(-o.uy, o.ux), id = o.a.n * 977;
    for (let r = 0; r < NR; r++) for (let k = 0; k < n; k++) {
      const q = id + r * 131 + k, h = H(q, 1); if (h > .9) continue; const a = .45 + k * PASSO + (H(q, 2) - .5) * .12, d = -(FR + r * RD + .5), p = H(q, 3);
      A.push([o.x + o.ux * a - o.uy * d, o.e + H0 + r * RH + RH, o.y + o.uy * a + o.ux * d, h, p < .34 ? POSE.senta : p < .6 ? POSE.torce : p < .84 ? POSE.palma : p < .94 ? POSE.aceno : POSE.filma, aparencia(q % 487, 'fan', false), H(q, 4)]);
    }
    arqs.push({ x: o.x + o.ux * o.L / 2, y: o.y + o.uy * o.L / 2, r: o.L / 2 + 10, gira, A });
  }
  // ---------- totens de beira de estrada: nomes reais (Overture Maps Places), desenho do totem inventado ----------
  { const m = new Malha(), aço = C('#5b6068'), PAL = [['#14306b', '#ffffff'], ['#ffffff', '#b3202a'], ['#1c1c1e', '#ffd23f'], ['#0f6b3c', '#ffffff'], ['#b3202a', '#ffffff'], ['#f2f2ee', '#1c2f5a']];
    // outdoors (painel grande em poste alto): os que deu para ler nas fotos de rua de 2019 e 2023
    [...(G.CIR.totens || []), ...(G.CIR.outdoors || [])].forEach(([nome, s, sd, gr], n) => {
      const i = idxOf(s), W = sd > 0 ? WRA[i] : WLA[i]; let q = null;
      for (let d = W + (gr && gr.length ? 6 : 2.6); d < W + 16 && !q; d += 1.5) { const c = ptAt(s, sd * d); if (!G.onTrack(c[0], c[1], 1.5) && !PLN.dentro(c[0], c[1], 1.2) && (!P || P.verde(c[0], c[1]))) q = c; }
      for (let d = W + 2.2; d < W + 14 && !q; d += .8) { const c = ptAt(s, sd * d); if (!G.onTrack(c[0], c[1], 1.5) && !PLN.dentro(c[0], c[1], 1.2)) q = c; }
      if (!q) return; const od = gr && gr.length ? gr : null, e = P ? P.pe(q[0], q[1]) : elv(s), lw = od ? 9 : gr ? 7.4 : 4.4, lh = od ? 3 : gr ? 2.5 : 1.35, hc = od ? 8.6 : gr ? 10.2 : 6.3, rot = Math.atan2(TNY[i], TNX[i]), [bg, fg] = od || (gr ? ['#ffffff', '#c2202c'] : PAL[n % PAL.length]);
      m.box(q[0], e + (hc - lh / 2) / 2, q[1], gr ? .28 : .16, (hc - lh / 2) / 2, gr ? .28 : .16, -rot, aço); m.box(q[0], e + hc, q[1], .09, lh / 2 + .12, lw / 2 + .12, -rot, aço);
      const linhas = nome.split('|'), tx = textura(tela(512, 160, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = fg; c.fillRect(0, h - 14, w, 14); c.textAlign = 'center'; c.textBaseline = 'middle'; let px = linhas.length > 1 ? 56 : 74; c.font = `900 ${px}px "Arial Black", Arial, sans-serif`; const lg = Math.max(...linhas.map(t => c.measureText(t).width)); if (lg > w - 36) { px *= (w - 36) / lg; c.font = `900 ${px}px "Arial Black", Arial, sans-serif`; } linhas.forEach((t, k) => c.fillText(t, w / 2, (h - 14) / 2 + (k - (linhas.length - 1) / 2) * px * 1.08 + 2)); })), mt = new T.MeshLambertMaterial({ map: tx });
      for (const k of [-1, 1]) { const o = new T.Mesh(new T.PlaneGeometry(lw, lh), mt); o.position.set(q[0] + k * .1 * TNX[i], e + hc, q[1] + k * .1 * TNY[i]); o.rotation.y = Math.atan2(k * TNX[i], k * TNY[i]); g.add(o); lixo.push(o.geometry); } lixo.push(tx, mt);
    });
    // letreiro de cobertura (shopping): letras sobre fundo claro, de frente para a rodovia
    for (const [nome, x, y, nx, ny, lw, lh, alt] of G.CIR.letreiros || []) { const e = P ? P.pe(x, y) : 0, rot = Math.atan2(ny, nx);
      const tx = textura(tela(1024, 160, (c, w, h) => { c.fillStyle = '#f7f6f2'; c.fillRect(0, 0, w, h); c.fillStyle = '#c2202c'; c.fillRect(0, h - 12, w, 12); c.fillRect(0, 0, w, 12); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 104px "Arial Black", Arial, sans-serif'; const lg = c.measureText(nome).width; if (lg > w - 40) c.font = `900 ${104 * (w - 40) / lg}px "Arial Black", Arial, sans-serif`; c.fillText(nome, w / 2, h / 2 + 4); })), mt = new T.MeshLambertMaterial({ map: tx });
      const o = new T.Mesh(new T.PlaneGeometry(lw, lh), mt); o.position.set(x + nx * .35, e + alt + lh / 2, y + ny * .35); o.rotation.y = Math.atan2(nx, ny); g.add(o); lixo.push(o.geometry, tx, mt);
      m.box(x, e + alt + lh / 2, y, .12, lh / 2 + .15, lw / 2 + .15, -rot, C('#3a3f47')); for (const k of [-.4, 0, .4]) m.box(x - ny * lw * k - nx * .4, e + alt / 2, y + nx * lw * k - ny * .4, .12, alt / 2, .12, -rot, C('#5b6068')); }
    // ---------- Lajeado Shopping visto da BR (foto de rua do Mapillary, 13 mar 2024): parede de concreto claro sem janelas, torre branca com cúpula escura ----------
    const SH = G.CIR.shop; if (SH) { const [ax, ay, bx, by, cx, cy] = SH.frente, creme = C('#d8d0bc'), claro = C('#ece7da'), sombra = C('#bfb7a3');
      const parede = (x0, y0, x1, y1, H) => { const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy * SH.lado, ny = ux * SH.lado, th = Math.atan2(uy, ux), mx = (x0 + x1) / 2 + nx * .9, my = (y0 + y1) / 2 + ny * .9, e = P.pe(mx, my);
        m.box(mx, e + H / 2, my, L / 2 + .4, H / 2, .45, -th, creme); m.box(mx + nx * .25, e + 1.7, my + ny * .25, L / 2 + .5, 1.7, .5, -th, claro); m.box(mx + nx * .1, e + H + .3, my + ny * .1, L / 2 + .5, .3, .6, -th, claro);
        for (let a = 6; a < L - 3; a += 11) m.box(x0 + ux * a + nx * 1.1, e + H / 2, y0 + uy * a + ny * 1.1, .35, H / 2, .32, -th, sombra); return [ux, uy, nx, ny, th]; };
      const [ux, uy, nx, ny, th] = parede(ax, ay, bx, by, SH.alt); parede(bx, by, cx, cy, SH.alt);
      // torre: 21 m, letreiro vertical nas faces voltadas para a rodovia (o texto da foto não dá para ler; o nome é o do shopping)
      const tx0 = bx - ux * SH.torre + nx * 7, ty0 = by - uy * SH.torre + ny * 7, et = P.pe(tx0, ty0), HT = 21; m.box(tx0, et + HT / 2, ty0, 3.6, HT / 2, 3.6, -th, C('#f1efe9')); m.box(tx0, et + HT + .9, ty0, 1.7, .9, 1.7, -th, C('#2b2e33')); m.box(tx0, et + HT + 2.2, ty0, .06, .9, .06, -th, C('#8d9396'));
      const tv = textura(tela(160, 1024, (c, w, h) => { c.fillStyle = '#f1efe9'; c.fillRect(0, 0, w, h); c.save(); c.translate(w / 2, h / 2); c.rotate(-Math.PI / 2); c.fillStyle = '#8a1c24'; c.font = '900 96px "Arial Black", Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; const t = 'LAJEADO SHOPPING', lg = c.measureText(t).width; if (lg > h - 40) c.font = `900 ${96 * (h - 40) / lg}px "Arial Black", Arial, sans-serif`; c.fillText(t, 0, 4); c.restore(); })), mv2 = new T.MeshLambertMaterial({ map: tv });
      for (const [fx, fy] of [[nx, ny], [ux, uy]]) { const o = new T.Mesh(new T.PlaneGeometry(2.4, 15), mv2); o.position.set(tx0 + fx * 3.66, et + HT - 8.6, ty0 + fy * 3.66); o.rotation.y = Math.atan2(fx, fy); g.add(o); lixo.push(o.geometry); } lixo.push(tv, mv2); }
    // ---------- passarela de pedestres sobre a BR (mesma foto): tabuleiro de concreto a 5,5 m, tela metálica, rampas do lado do shopping ----------
    for (const PS of [G.CIR.passarela, ...(G.CIR.passarelas || [])].filter(Boolean)) { const [s, d0, d1, pil] = PS, i = idxOf(s), e = elv(s), th = Math.atan2(TNY[i], TNX[i]), conc = C('#b7b2a6'), aço = C('#6f757c'), H = 5.7, at = (ds, d) => ptAt(s + ds, d);
      const c = at(0, (d0 + d1) / 2), hz = (d1 - d0) / 2; m.box(c[0], e + H + .35, c[1], 1.5, .35, hz, -th, conc); for (const k of [-1.45, 1.45]) { const q = at(k, (d0 + d1) / 2); m.box(q[0], e + H + 1.75, q[1], .04, .04, hz, -th, aço); m.box(q[0], e + H + 1.2, q[1], .02, .5, hz, -th, C('#9aa0a6')); for (let d = d0; d <= d1; d += 2.2) { const v = at(k, d); m.box(v[0], e + H + 1.2, v[1], .04, .55, .04, -th, aço); } }
      for (const d of pil) { const q = at(0, d); m.box(q[0], e + H / 2, q[1], .32, H / 2, .32, -th, conc); m.box(q[0], e + H - .25, q[1], 1.3, .25, .45, -th, conc); }
      // rampas em dois lances, paralelas à rodovia, do lado do shopping; escada do outro lado
      const lance = (da, db, d, h0, h1) => { const n = 9; for (let k = 0; k < n; k++) { const f = (k + .5) / n, q = at(da + (db - da) * f, d), h = h0 + (h1 - h0) * f; m.box(q[0], e + h, q[1], Math.abs(db - da) / n / 2 + .05, .14, 1, -th, conc); if (k % 3 === 1) m.box(q[0], e + h / 2, q[1], .16, h / 2, .16, -th, conc); m.box(q[0], e + h + .95, q[1], Math.abs(db - da) / n / 2 + .05, .03, 1, -th, aço); } };
      const sg = Math.sign(d1); lance(1.5, 34, d1 + sg * 1.1, H + .35, H * .5); lance(34, 1.5, d1 + sg * 3.4, H * .5, .2); { const q = at(35.2, d1 + sg * 2.25); m.box(q[0], e + H * .5, q[1], 1.2, .14, 2.2, -th, conc); }
      lance(-1.5, -13, d0 - sg * 1.1, H + .35, .2); }
    // ---------- três frentes que as fotos de rua mostram de perto: Kia (2019), Móveis Zagonel e galpão de teto em arco (2023) ----------
    for (const [tipo, s, H, co, d, len] of G.CIR.frentes || []) {
      let [x0, y0, x1, y1] = co || [...ptAt(s - len / 2, d).slice(0, 2), ...ptAt(s + len / 2, d).slice(0, 2)]; const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, c = ptAt(s, 0); let nx = -uy, ny = ux; if ((c[0] - (x0 + x1) / 2) * nx + (c[1] - (y0 + y1) / 2) * ny < 0) { nx = -nx; ny = -ny; }
      const th = Math.atan2(uy, ux), e = P ? P.pe((x0 + x1) / 2 + nx * 2, (y0 + y1) / 2 + ny * 2) : elv(s);
      const W = (h0, h1, dep, cor, l0 = 0, l1 = L, esp = .25) => m.box(x0 + ux * (l0 + l1) / 2 + nx * dep, e + (h0 + h1) / 2, y0 + uy * (l0 + l1) / 2 + ny * dep, (l1 - l0) / 2, (h1 - h0) / 2, esp, -th, C(cor));
      const placa = (txt, bg, fg, a, h, lw, lh, dep) => { const tx = textura(tela(1024, Math.round(1024 * lh / lw), (cv, w, hh) => { cv.fillStyle = bg; cv.fillRect(0, 0, w, hh); cv.fillStyle = fg; cv.textAlign = 'center'; cv.textBaseline = 'middle'; let px = hh * .7; cv.font = `900 ${px}px "Arial Black", Arial, sans-serif`; const lg = cv.measureText(txt).width; if (lg > w - 40) cv.font = `900 ${px * (w - 40) / lg}px "Arial Black", Arial, sans-serif`; cv.fillText(txt, w / 2, hh / 2 + 2); })), mt = new T.MeshLambertMaterial({ map: tx }), o = new T.Mesh(new T.PlaneGeometry(lw, lh), mt); o.position.set(x0 + ux * a + nx * dep, e + h, y0 + uy * a + ny * dep); o.rotation.y = Math.atan2(nx, ny); g.add(o); lixo.push(o.geometry, tx, mt); };
      if (tipo === 'kia') { W(0, H, .5, '#b3202a'); W(.3, 3.3, .8, '#1f2c38', L * .08, L * .92); W(3.3, 4.1, .95, '#f2f1ec'); placa('BRENNER KIA', '#b3202a', '#ffffff', L / 2, H - 1.5, Math.min(14, L * .6), 1.7, .8);
        const tx0 = x0 + nx * 11, ty0 = y0 + ny * 11, et = P ? P.pe(tx0, ty0) : e; m.box(tx0, et + 4.2, ty0, .9, 4.2, .28, -th, C('#f2f1ec')); m.box(tx0, et + 7.6, ty0, .92, .8, .3, -th, C('#b3202a')); }
      if (tipo === 'zag') { m.box((x0 + x1) / 2 - nx * 5, e + H / 2, (y0 + y1) / 2 - ny * 5, L / 2, H / 2, 5, -th, C('#9a9c9e')); W(H - 1.25, H + .15, .12, '#dcdcd8'); placa('MÓVEIS ZAGONEL', '#dcdcd8', '#2a2d33', L / 2, H - .55, L * .78, 1, .4);
        for (let k = 0; k < 4; k++) W(0, 2.9, .1, k === 1 ? '#2d3a46' : '#5a5e63', L * (.06 + k * .235), L * (.06 + k * .235 + .19));
        const fx = x1 + nx * 3, fy = y1 + ny * 3; m.box(fx, e + 4.5, fy, .05, 4.5, .05, -th, C('#c9ccd0')); m.box(fx + ux * .7, e + 8.4, fy + uy * .7, .7, .45, .03, -th, C('#1f9a48')); m.box(fx + ux * .7, e + 8.4, fy + uy * .7, .34, .24, .05, -th, C('#f4d21f')); }
      if (tipo === 'arco') { W(0, H, .4, '#e4dcc0'); const n = 7, R = 3.2; for (let k = 0; k < n; k++) { const hf = L / 2 * Math.sqrt(1 - Math.pow((k + .5) / n, 2)); W(H + k * R / n, H + (k + 1) * R / n, .4, '#e4dcc0', L / 2 - hf, L / 2 + hf); W(H + (k + 1) * R / n - .12, H + (k + 1) * R / n + .1, .2, '#7d8286', L / 2 - hf - .3, L / 2 + hf + .3, .6); }
        W(0, 3.7, .6, '#3a3e43', L * .08, L * .3); W(0, 3.7, .6, '#3a3e43', L * .38, L * .6); for (let k = 0; k < 5; k++) W(4.7, 5.8, .55, '#5d6a74', L * (.08 + k * .11), L * (.08 + k * .11 + .08)); W(0, 3.3, 1.6, '#c0603a', L * .68, L * .98, 1.4); W(3.3, 3.6, 1.7, '#8b8f93', L * .66, L, 1.6); }
    }
    // ---------- mureta de concreto no canteiro central (foto de 2023) ----------
    for (const [s0, s1, d] of G.CIR.mureta || []) for (let s = s0; s < s1; s += 4) { const i = idxOf(s), q = ptAt(s, d), th = Math.atan2(TNY[i], TNX[i]), e = elv(s); m.box(q[0], e + .2, q[1], 2.05, .2, .3, -th, C('#b9b5aa')); m.box(q[0], e + .6, q[1], 2.05, .22, .13, -th, C('#c6c2b8')); }
    const geo = m.geo(), mat = new T.MeshLambertMaterial({ vertexColors: true }), o = new T.Mesh(geo, mat); o.castShadow = true; g.add(o); lixo.push(geo, mat); }
  // ---------- equipes no grid ----------
  // guarda-sol: oito gomos em duas cores, cabo e ponteira
  const sol = cor => { const m = new Malha(), a = new T.Color(cor), b = C('#f6f6f2'), R = 1.12, n = 8; for (let k = 0; k < n; k++) { const u = k / n * 6.2832, v = (k + 1) / n * 6.2832, p = [Math.cos(u) * R, 2.18, Math.sin(u) * R], q = [Math.cos(v) * R, 2.18, Math.sin(v) * R]; m.tri(q, p, [0, 2.52, 0], k % 2 ? a : b, null, [Math.cos((u + v) / 2) * .3, .95, Math.sin((u + v) / 2) * .3]); m.tri(p, q, [0, 2.5, 0], k % 2 ? a : b, null, [0, -1, 0]); }
    m.box(0, 1.75, 0, .018, .78, .018, 0, C('#30343a')); m.box(0, 2.56, 0, .02, .05, .02, 0, C('#30343a')); const geo = m.geo(), mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), o = new T.Mesh(geo, mat); o.castShadow = true; o.visible = false; g.add(o); lixo.push(geo, mat); return o; };
  const sois = EQUIPE.map(c => sol(c)); let grid = null, largou = false;
  const roupa = (id, cor) => { const a = aparencia(id, 'fren', false); return { ...a, c: [a.c[0], cor, 0x23262d, a.c[3]] }; };
  const fazGrid = () => {
    grid = G.KARTS.map((k, n) => {
      const fx = Math.cos(k.a), fy = Math.sin(k.a), rx = -fy, ry = fx, i = idxOf(k.s), cor = EQUIPE[k.ci % EQUIPE.length], P = (f, l) => [k.x + fx * f + rx * l, k.y + fy * f + ry * l];
      // destino: atrás da defensa do lado de fora (direita), cada um num lugar
      const alvo = j => { const s = k.s + 1.6 - j * .95 + (n % 2) * .4, ii = idxOf(s); return ptAt(s, WRA[ii] + .75 + (j % 2) * .55); };
      const gente3 = [[P(-.15, -.98), 0, POSE.filma], [P(.95, .95), 1, POSE.parado], [P(-.85, .98), 2, POSE.parado]].map(([p, j, pose]) => ({ p, j, pose, d: alvo(j), ap: roupa(900 + k.ci * 7 + j, cor), olha: Math.atan2(k.x - p[0], k.y - p[1]) }));
      return { k, e: elv(k.s), gente3, sol: sois[n % sois.length] };
    });
  };
  return {
    g, dispose() { for (const o of lixo) o.dispose(); for (const v of gente.niveis) { v.g.dispose(); v.o.material.dispose(); if (v.o.customDepthMaterial) v.o.customDepthMaterial.dispose(); } },
    quadro(G, dt, cam, dx, dy, leve) {
      gente.inicio(); const alc = leve ? 110 : 175, p1 = leve ? 34 : 55, p2 = leve ? 70 : 100, det = leve ? 14 : 26;
      const corre = G.state === 'race' || G.state === 'done', festa = corre && G.PL && G.PL.fin;
      for (const a of arqs) {
        const ex = a.x - cam.x, ey = a.y - cam.y, dc = Math.hypot(ex, ey); if (dc > alc + a.r || ex * dx + ey * dy < -a.r - 6) continue;
        for (const [x, h, y, v, pose, ap, fase] of a.A) { const qx = x - cam.x, qy = y - cam.y, d = qx * qx + qy * qy, zz = qx * dx + qy * dy; if (d > alc * alc || zz < -1 || Math.abs(qy * dx - qx * dy) > zz * .95 + 3) continue; if (d > p1 * p1 && v > (d > p2 * p2 ? .3 : .58)) continue; gente.poe(ap, x, h, y, a.gira, festa && pose === POSE.senta ? POSE.torce : pose, d < det * det, fase); }
      }
      // equipes: no grid até T_SAI, andando para fora até T_LIVRE, depois torcendo atrás da defensa
      const cont = G.state === 'count'; if (cont && (!grid || G.count > 10.5 && largou)) { fazGrid(); largou = false; } if (corre) largou = true; if (G.state !== 'count' && !corre) grid = null;
      if (grid) { const t = cont ? G.count : 0, u = t > T_SAI ? 0 : t < T_LIVRE ? 1 : (T_SAI - t) / (T_SAI - T_LIVRE);
        for (const q of grid) { let sx = 0, sy = 0;
          for (const m of q.gente3) { const w = Math.min(1, Math.max(0, u * 1.25 - m.j * .1)), x = m.p[0] + (m.d[0] - m.p[0]) * w, y = m.p[1] + (m.d[1] - m.p[1]) * w, anda = w > 0 && w < 1; if (m.j === 0) { sx = x; sy = y; }
            if (Math.hypot(x - cam.x, y - cam.y) > 150) continue;
            gente.poe(m.ap, x, q.e, y, anda ? Math.atan2(m.d[0] - m.p[0], m.d[1] - m.p[1]) : w ? Math.atan2(q.k.x - x, q.k.y - y) : m.olha, anda ? POSE.anda : w ? POSE.torce : m.pose, true); }
          const s = q.sol, aberto = cont && u < .96; s.visible = aberto; if (aberto) { const k = q.k, m = q.gente3[0], w = Math.min(1, u * 1.25); s.position.set(sx + (k.x - m.p[0]) * .55 * (1 - w), q.e, sy + (k.y - m.p[1]) * .55 * (1 - w)); s.rotation.z = 0; }
        }
      } else for (const s of sois) s.visible = false;
      gente.fim();
    }
  };
}
