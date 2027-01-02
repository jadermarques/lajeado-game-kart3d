// Pista 18, "Noite na Mata": noite escura com lua grande, cerração, farol do kart, olhos na mata e o bicho que pula na pista.
// A luz muda com o lugar: nas ruas a lua ilumina e se enxerga mais longe; dentro da mata fechada (CIR.mata3) escurece e a
// cerração fecha. A câmera baixa e aperta um pouco na mata (suspense) e treme quando o bicho pula.
// O bicho é uma onça-parda (leão-baio, que existe nas matas do Vale do Taquari) maior do que o natural. Quando e onde ele
// sai é decidido em circuitos/18-noite-na-mata/susto.js (LBKSUSTO.at); aqui só se desenha. Ele não bate no kart: é só o susto.
import * as T from './three.module.min.js';
import { C, clamp, tela, textura, sorteio, suave } from './malha.js';
import { mistura } from './ceu.js';

const LUA = [-.36, .27, -.89]; // de onde vem o luar: lua baixa a noroeste, de frente para quem sobe a Arnoldo Uhry
const ABERTO = { topo: C('#040816'), hor: C('#17233c'), nuv: C('#1b2640'), cob: .42, morro: C('#060a14'), sol: C('#a9bcf0'), si: 1.05, ceu: C('#52689e'), ter: C('#0c0f18'), hi: .62, nev: C('#17233c'), n0: 10, n1: 230, dir: LUA.map(v => v * 100) },
  FECHADO = { topo: C('#02040c'), hor: C('#0d1524'), nuv: C('#101828'), cob: .42, morro: C('#04060c'), sol: C('#8ea4dc'), si: .56, ceu: C('#3d4f80'), ter: C('#090c14'), hi: .48, nev: C('#0e1626'), n0: 4, n1: 118, dir: LUA.map(v => v * 100) };
const ESPERA = .45, VOO = .85; // os mesmos tempos de circuitos/18-noite-na-mata/susto.js
export function luzBreu(G, ev) { const k = ev ? ev.k : 0; return k <= .001 ? ABERTO : k >= .999 ? FECHADO : mistura(ABERTO, FECHADO, k); }

const bola = (m, sx, sy, sz, x, y, z) => { const o = new T.Mesh(BOLA, m); o.scale.set(sx, sy, sz); o.position.set(x, y, z); return o; };
let BOLA = null;
// onça-parda: o focinho aponta para +x; medidas em metros, depois aumentadas em `g.scale`
function fazBicho(lixo) {
  BOLA = BOLA || new T.SphereGeometry(1, 12, 9); const pelo = new T.MeshLambertMaterial({ color: '#a07a50', emissive: '#1c140d' }), escuro = new T.MeshLambertMaterial({ color: '#3a2a1c' }), claro = new T.MeshLambertMaterial({ color: '#d9c7a4' }), boca = new T.MeshBasicMaterial({ color: '#7a0f14' }), dente = new T.MeshBasicMaterial({ color: '#f4f0e0' }), olho = new T.MeshBasicMaterial({ color: '#f1ff86', fog: false });
  lixo.push(pelo, escuro, claro, boca, dente, olho);
  const g = new T.Group(), corpo = new T.Group(); g.add(corpo);
  corpo.add(bola(pelo, .78, .3, .25, 0, 0, 0), bola(pelo, .4, .36, .29, .52, .03, 0), bola(pelo, .42, .35, .3, -.5, .02, 0), bola(claro, .5, .16, .18, .1, -.17, 0));
  // pescoço e cabeça
  const cab = new T.Group(); cab.position.set(.86, .2, 0); corpo.add(cab); corpo.add(bola(pelo, .3, .24, .22, .74, .12, 0));
  cab.add(bola(pelo, .25, .22, .22, .12, .06, 0), bola(pelo, .17, .12, .15, .33, .02, 0), bola(escuro, .05, .04, .07, .49, .05, 0));
  const queixo = new T.Group(); queixo.position.set(.2, -.06, 0); cab.add(queixo); queixo.add(bola(claro, .16, .05, .12, .12, -.02, 0), bola(boca, .13, .03, .09, .12, .02, 0));
  cab.add(bola(boca, .12, .03, .1, .32, -.07, 0));
  const cone = new T.ConeGeometry(.025, .1, 5); lixo.push(cone);
  for (const z of [-.08, .08]) { const a = new T.Mesh(cone, dente); a.position.set(.43, -.11, z); a.rotation.z = Math.PI; cab.add(a); const b = new T.Mesh(cone, dente); b.position.set(.29, .06, z * .9); b.scale.set(.8, .8, .8); queixo.add(b); }
  for (const z of [-.15, .15]) { const o = new T.Mesh(new T.ConeGeometry(.07, .15, 5), pelo); lixo.push(o.geometry); o.position.set(.02, .29, z); o.rotation.x = z > 0 ? .25 : -.25; cab.add(o); }
  const olhos = [-.1, .1].map(z => { const o = bola(olho, .045, .04, .04, .31, .13, z); cab.add(o); return o; });
  // pernas: coxa e canela, cada uma girando na sua junta
  const cil = new T.CylinderGeometry(.085, .06, .5, 7); cil.translate(0, -.25, 0); const cil2 = new T.CylinderGeometry(.055, .045, .46, 6); cil2.translate(0, -.23, 0); lixo.push(cil, cil2);
  const perna = (x, z) => { const a = new T.Group(); a.position.set(x, -.08, z); const c = new T.Mesh(cil, pelo), b = new T.Group(); b.position.set(0, -.48, 0); const d = new T.Mesh(cil2, pelo), pata = bola(pelo, .1, .05, .07, .05, -.47, 0); b.add(d, pata); a.add(c, b); corpo.add(a); return [a, b]; };
  const pernas = [perna(.52, .17), perna(.52, -.17), perna(-.52, .18), perna(-.52, -.18)];
  // rabo comprido em três pedaços
  const rabo = []; let pai = corpo, px = -.86; for (let i = 0; i < 3; i++) { const j = new T.Group(); j.position.set(px, i ? 0 : .08, 0); const c = new T.Mesh(new T.CylinderGeometry(.045, .04, .36, 6), i === 2 ? escuro : pelo); lixo.push(c.geometry); c.rotation.z = Math.PI / 2; c.position.x = -.18; j.add(c); pai.add(j); pai = j; px = -.36; rabo.push(j); }
  // brilho dos olhos: fica mais forte quanto mais perto
  const tb = textura(tela(64, 64, c => { const q = c.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(250,255,190,1)'); q.addColorStop(.25, 'rgba(210,255,90,.7)'); q.addColorStop(1, 'rgba(120,255,40,0)'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); })), mb = new T.SpriteMaterial({ map: tb, blending: T.AdditiveBlending, depthWrite: false, fog: false, transparent: true }); lixo.push(tb, mb);
  const brilho = olhos.map(o => { const s = new T.Sprite(mb); s.scale.set(.42, .42, 1); o.add(s); s.scale.set(.42 / .045, .42 / .04, 1); return s; });
  g.scale.setScalar(1.9); g.visible = false;
  return { g, corpo, cab, queixo, pernas, rabo, brilho, tb, mb };
}

export function montaMata(G, PLN) {
  const { L, HWA, ptAt, elo, idxOf, CIR } = G, g = new T.Group(), lixo = [], r = sorteio(1818), S = window.LBKSUSTO, ev0 = {};
  const naMata = s => (CIR.mata3 || []).some(q => Math.abs(((s - q[0] + L * 1.5) % L) - L / 2) < 100);
  // ---------- mata fechada: paredão de árvores altas coladas na pista, com a copa por cima do caminho ----------
  { const TXs = G.TX, TYs = G.TY, N = G.N, longe = (x, y, m) => { for (let i = 0; i < N; i += 3) { const a = TXs[i] - x; if (a > m || a < -m) continue; if (Math.hypot(a, TYs[i] - y) < m) return false; } return true; }, A = [];
    for (const [s0, sd] of CIR.mata3 || []) for (let s = s0 - 95; s < s0 + 95; s += 4.2) { const ss = (s + L) % L, i = idxOf(ss); if ((sd < 0 ? G.TLA[i] : G.TRA[i]) === 2 || Math.abs(ss - G.S0) < 30) continue;
      for (const [d0, d1, h0, h1] of [[2.6, 4.2, 9, 13], [7.5, 11, 11, 16], [14, 20, 12, 18], [24, 32, 13, 19]]) { if (d0 > 20 && r() < .35) continue; const q = ptAt(ss + r() * 3.5, sd * ((sd < 0 ? G.WLA[i] : G.WRA[i]) + d0 + r() * (d1 - d0))); if (!longe(q[0], q[1], HWA[i] + 1.9) || PLN && PLN.corpo && PLN.corpo(q[0], q[1], 1.5)) continue; A.push([q[0], elo(q[0], q[1]), q[1], h0 + r() * (h1 - h0), r(), r()]); } }
    const gt = new T.CylinderGeometry(.16, .3, 1, 6); gt.translate(0, .5, 0); const gc = new T.IcosahedronGeometry(1, 1), mt = new T.MeshLambertMaterial({ color: '#3b2c20' }), mc = new T.MeshLambertMaterial({ color: '#ffffff', flatShading: true }); lixo.push(gt, gc, mt, mc);
    // em blocos de 60 m: a placa só recebe as árvores que estão na frente da câmera
    const blocos = new Map(); for (const a of A) { const k = Math.floor(a[0] / 60) * 4096 + Math.floor(a[2] / 60); let b = blocos.get(k); if (!b) blocos.set(k, b = []); b.push(a); }
    const M = new T.Matrix4(), Q = new T.Quaternion(), P3 = new T.Vector3(), S3 = new T.Vector3(), cor = new T.Color();
    for (const A of blocos.values()) { const tr = new T.InstancedMesh(gt, mt, A.length), cp = new T.InstancedMesh(gc, mc, A.length * 2);
    A.forEach(([x, e, z, h, a, b], n) => { Q.setFromEuler(new T.Euler((a - .5) * .12, a * 6.28, (b - .5) * .12)); M.compose(P3.set(x, e - .3, z), Q, S3.set(.8 + b * .9, h * .72, .8 + b * .9)); tr.setMatrixAt(n, M);
      const R = 2.6 + a * 2.2; Q.setFromEuler(new T.Euler(0, b * 6.28, 0)); M.compose(P3.set(x, e + h * .74, z), Q, S3.set(R, R * .62, R)); cp.setMatrixAt(2 * n, M); cp.setColorAt(2 * n, cor.setHSL(.3 + a * .07, .42, .07 + b * .06));
      M.compose(P3.set(x + (a - .5) * 3.4, e + h * .55 + b, z + (b - .5) * 3.4), Q, S3.set(R * .72, R * .5, R * .72)); cp.setMatrixAt(2 * n + 1, M); cp.setColorAt(2 * n + 1, cor.setHSL(.28 + b * .08, .4, .06 + a * .05)); });
    tr.instanceMatrix.needsUpdate = cp.instanceMatrix.needsUpdate = true; if (cp.instanceColor) cp.instanceColor.needsUpdate = true; tr.userData.bloco = cp.userData.bloco = true; tr.castShadow = false; lixo.push(tr, cp); g.add(tr, cp); }
    ev0.arvores = A.length; }
  // ---------- lua grande ----------
  const tl = textura(tela(256, 256, c => { const q = c.createRadialGradient(118, 112, 10, 128, 128, 126); q.addColorStop(0, '#fffbe6'); q.addColorStop(.75, '#f1ead0'); q.addColorStop(.97, '#d9d2b4'); q.addColorStop(1, 'rgba(217,210,180,0)'); c.fillStyle = q; c.beginPath(); c.arc(128, 128, 127, 0, 7); c.fill(); c.save(); c.beginPath(); c.arc(128, 128, 124, 0, 7); c.clip();
    for (const [x, y, R, a] of [[92, 84, 34, .2], [150, 70, 22, .16], [168, 128, 30, .18], [110, 150, 26, .15], [70, 132, 16, .14], [140, 186, 22, .13], [196, 96, 12, .12]]) { const m = c.createRadialGradient(x, y, 0, x, y, R); m.addColorStop(0, `rgba(96,100,112,${a * 1.6})`); m.addColorStop(1, 'rgba(96,100,112,0)'); c.fillStyle = m; c.fillRect(x - R, y - R, 2 * R, 2 * R); }
    for (let i = 0; i < 26; i++) { const x = 30 + r() * 196, y = 30 + r() * 196, R = 2 + r() * 5; c.fillStyle = 'rgba(90,94,104,.16)'; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,240,.25)'; c.beginPath(); c.arc(x, y, R, 3.5, 5.6); c.stroke(); } c.restore(); }));
  const th = textura(tela(128, 128, c => { const q = c.createRadialGradient(64, 64, 6, 64, 64, 64); q.addColorStop(0, 'rgba(190,205,255,.55)'); q.addColorStop(.3, 'rgba(120,145,220,.2)'); q.addColorStop(1, 'rgba(70,90,170,0)'); c.fillStyle = q; c.fillRect(0, 0, 128, 128); }));
  const DL = 2600, RL = DL * Math.tan(.085), pl = new T.PlaneGeometry(1, 1); lixo.push(tl, th, pl);
  const mLua = new T.MeshBasicMaterial({ map: tl, transparent: true, depthWrite: false, fog: false }), mHalo = new T.MeshBasicMaterial({ map: th, transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending }); lixo.push(mLua, mHalo);
  const lua = new T.Mesh(pl, mLua), halo = new T.Mesh(pl, mHalo), nl = new T.Vector3(...LUA).normalize(); lua.scale.set(2 * RL, 2 * RL, 1); halo.scale.set(11 * RL, 11 * RL, 1); lua.renderOrder = -5; halo.renderOrder = -6; lua.frustumCulled = halo.frustumCulled = false; g.add(halo, lua);
  // ---------- farol do kart do jogador ----------
  const farol = new T.SpotLight('#fff1cf', 0, 120, .56, .75, 1.05), alvo = new T.Object3D(); farol.target = alvo; g.add(farol, alvo);
  // ---------- cerração: lençóis de névoa baixa, mais densos nas baixadas e na mata ----------
  const tn = textura(tela(256, 128, c => { for (let i = 0; i < 26; i++) { const x = 30 + r() * 196, y = 40 + r() * 50, R = 26 + r() * 34, q = c.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, 'rgba(255,255,255,.2)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(x - R, y - R, 2 * R, 2 * R); } })); lixo.push(tn);
  const NV = [], zmin = Math.min(...G.ELV), zmax = Math.max(...G.ELV); for (let s = 6; s < L; s += 17) { const i = idxOf(s), d = (r() - .5) * 2 * (HWA[i] + 9), q = ptAt(s, d), e = elo(q[0], q[1]), baixo = 1 - (G.ELV[i] - zmin) / Math.max(1, zmax - zmin); NV.push({ x: q[0], y: q[1], h: e + .7 + r() * 1.1, w: 16 + r() * 16, f: (.35 + .65 * baixo) * (naMata(s) ? 1.25 : .8), a: r() * 6.28 }); }
  const nev = Array.from({ length: 30 }, () => { const m = new T.MeshBasicMaterial({ map: tn, color: '#8da2cf', transparent: true, opacity: 0, depthWrite: false, fog: false }), o = new T.Mesh(pl, m); o.visible = false; o.renderOrder = 7; lixo.push(m); g.add(o); return o; });
  // ---------- olhos na mata: pares de pontos acesos que piscam e somem quando o kart chega perto ----------
  const OL = []; for (const [s0, sd] of CIR.mata3 || []) for (let k = 0; k < 4; k++) { const s = (s0 - 85 + r() * 180 + L) % L, i = idxOf(s), q = ptAt(s, sd * (HWA[i] + 5.5 + r() * 9)); OL.push({ x: q[0], y: q[1], h: elo(q[0], q[1]) + .35 + r() * .9, f: r() * 30, c: r() < .25 ? '#ff7a30' : r() < .5 ? '#fff6a0' : '#c8ff70', ux: -(ptAt(s + 1, 0)[1] - ptAt(s, 0)[1]) * .16, uy: (ptAt(s + 1, 0)[0] - ptAt(s, 0)[0]) * .16 }); }
  const to = textura(tela(32, 32, c => { const q = c.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.3, 'rgba(255,255,255,.55)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 32, 32); })); lixo.push(to);
  const olhos = Array.from({ length: 20 }, () => { const m = new T.SpriteMaterial({ map: to, blending: T.AdditiveBlending, depthWrite: false, fog: false, transparent: true }), o = new T.Sprite(m); o.visible = false; lixo.push(m); g.add(o); return o; });
  // ---------- o bicho ----------
  const B = fazBicho(lixo); g.add(B.g); let visto = 0; const pA = [0, 0], pB = [0, 0];
  const ev = { g, k: 0, sub: 0, arvores: ev0.arvores,
    ceu(U) { U.uLua.value.set(0, -1, 0); }, // a lua do céu comum sai; a desta pista é maior e fica mais baixa
    // câmera de suspense: quanto mais dentro da mata, mais baixa e mais fechada; treme no pulo do bicho
    camera() { return -.6 * ev.k; },
    quadro(G, dt, cam, dx, dy, leve) {
      const t = G.time, p = G.PL, corrida = G.state === 'race' || G.state === 'count' || G.state === 'done';
      ev.k += ((p && naMata(p.s) ? 1 : 0) - ev.k) * Math.min(1, dt * .9);
      const cx = cam.x, cz = cam.y, cy = G.camE + G.CAMH;
      lua.position.set(cx + nl.x * DL, cy + nl.y * DL, cz + nl.z * DL); lua.lookAt(cx, cy, cz); halo.position.copy(lua.position).addScaledVector(nl, 30); halo.lookAt(cx, cy, cz);
      // farol: um cone de luz na frente do kart
      if (p && corrida) { const c = Math.cos(p.a), n = Math.sin(p.a), e = G.elvK ? G.elvK(p) : elo(p.x, p.y); farol.position.set(p.x + c * .6, e + 3.1 + (p.hz || 0), p.y + n * .6); /* mais alto que o farol de verdade: rente ao chão a luz quase não clareia a pista */ alvo.position.set(p.x + c * 32, Math.min(e + 3, Math.max(e - 4, elo(p.x + c * 32, p.y + n * 32))) - .4, p.y + n * 32); farol.intensity = leve ? 210 : 260; } else farol.intensity = 0;
      // névoa
      let n = 0; for (const q of NV) { if (n >= nev.length) break; const ex = q.x - cx, ez = q.y - cz, z = ex * dx + ez * dy; if (z < 7 || z > 150) continue; const o = nev[n++]; o.visible = true; o.position.set(q.x + Math.sin(t * .11 + q.a) * 2.5, q.h, q.y + Math.cos(t * .09 + q.a) * 2.5); o.rotation.set(0, -cam.a - Math.PI / 2, 0); o.scale.set(q.w, q.w * .34, 1); o.material.opacity = .34 * q.f * suave(7, 26, z) * (1 - suave(95, 150, z)); }
      for (; n < nev.length; n++) nev[n].visible = false;
      // olhos
      n = 0; for (const q of OL) { if (n >= olhos.length - 1) break; const d = Math.hypot(q.x - cx, q.y - cz), z = (q.x - cx) * dx + (q.y - cz) * dy; if (z < 4 || d > 75 || d < 15) continue; const f = (t * .35 + q.f) % 7, pisca = f > 6.82 ? 0 : 1, vis = suave(15, 22, d) * (1 - suave(55, 75, d)) * pisca * (f < 3.4 ? 1 : .0); if (vis < .02) continue; for (const sn of [-1, 1]) { const o = olhos[n++]; o.visible = true; o.position.set(q.x + q.ux * sn, q.h, q.y + q.uy * sn); const sz = .16 + d * .0045; o.scale.set(sz, sz, 1); o.material.color.set(q.c); o.material.opacity = vis; } }
      for (; n < olhos.length; n++) olhos[n].visible = false;
      // bicho
      const A = S && S.at; let trem = Math.sin(t * 1.05) * 1.6 * ev.k, lente = -.05 * ev.k;
      if (A && A.n !== visto && A.t < .2) { visto = A.n; const i = idxOf(A.s), W = HWA[i] + 2.2, a = ptAt(A.s + 7, A.sd * W), b = ptAt((A.s - 6 + L) % L, -A.sd * W); pA[0] = a[0]; pA[1] = a[1]; pB[0] = b[0]; pB[1] = b[1]; }
      if (A && A.n === visto) { const u = (A.t - ESPERA) / VOO, vx = pB[0] - pA[0], vz = pB[1] - pA[1], comp = Math.hypot(vx, vz), ang = Math.atan2(vz, vx); B.g.visible = true; B.g.rotation.set(0, -ang, 0);
        let x, z, y, inc = 0, fr = 0, tr = 0, bo = .2;
        if (u < 0) { x = pA[0]; z = pA[1]; y = elo(x, z) + .62; inc = .1; fr = .9; tr = -1.0; bo = .1 + .5 * clamp(1 + u * 2.2, 0, 1); } // agachado na moita, só os olhos
        else if (u <= 1) { x = pA[0] + vx * u; z = pA[1] + vz * u; const ea = elo(pA[0], pA[1]), eb = elo(pB[0], pB[1]); y = ea + (eb - ea) * u + .95 + 4 * 1.05 * u * (1 - u); inc = Math.atan2(4 * 1.05 * (1 - 2 * u), comp) * .9; fr = -1.25 + 1.9 * suave(.55, 1, u); tr = 1.3 - 1.5 * suave(.6, 1, u); bo = .75; }
        else { const w = u - 1, k = 1 + w * .95; x = pA[0] + vx * k; z = pA[1] + vz * k; y = elo(x, z) + .95 + Math.abs(Math.sin(w * 9)) * .35; inc = Math.sin(w * 18) * .12; fr = Math.sin(w * 18) * .9; tr = -Math.sin(w * 18) * .9; bo = .25; }
        B.g.position.set(x, y + .55, z); B.corpo.rotation.z = inc; B.cab.rotation.z = -inc * .55 + (u >= 0 && u <= 1 ? .12 : 0); B.queixo.rotation.z = -bo;
        B.pernas[0][0].rotation.z = fr; B.pernas[1][0].rotation.z = fr * .92 + .08; B.pernas[0][1].rotation.z = B.pernas[1][1].rotation.z = fr < 0 ? -.25 : -.9 * fr;
        B.pernas[2][0].rotation.z = tr; B.pernas[3][0].rotation.z = tr * .92 - .08; B.pernas[2][1].rotation.z = B.pernas[3][1].rotation.z = tr > 0 ? .35 : .9;
        B.rabo.forEach((j, i) => { j.rotation.z = (u >= 0 && u <= 1 ? .28 : -.2) + Math.sin(t * 9 + i) * .12; });
        const dc = Math.hypot(x - cx, z - cz), bs = clamp(.5 + 9 / Math.max(3, dc), .5, 2.4) * (u < 0 ? .75 + .5 * Math.sin(t * 40) * .1 : 1); for (const s of B.brilho) s.scale.set(bs * .42 / .045, bs * .42 / .04, 1);
        if (u > -.1 && u < 1.25) { const env = suave(-.1, .15, u) * (1 - suave(.7, 1.25, u)); trem += Math.sin(t * 61) * 7 * env; lente -= .09 * env; }
      } else B.g.visible = false;
      ev.sub = 0; if (window.R3D) { R3D.treme = corrida ? trem : 0; R3D.lenteM = corrida ? lente : 0; }
    },
    dispose() { lixo.forEach(o => o.dispose()); if (window.R3D) R3D.lenteM = 0; } };
  return ev;
}
