// Pista 20 (Cidade em Obras): o desenho dos canteiros. Barreiras plásticas, cones, placas, painel de seta, vala com tubos, chapa de aço,
// escavadeira, rolo, caminhão caçamba, operários e gruas. A regra de qual obra vale em cada volta está em circuitos/20-cidade-em-obras/obras.js
// (window.LBKOB): as barreiras são desenhadas em cima do MESMO limite em que o kart bate.
// Cada canteiro tem um desenho por volta; troca para o da volta seguinte 100 m depois que o jogador passa dele, fora da vista.
// Tudo aqui é inventado para o jogo: não há registro dessas obras.
import * as T from './three.module.min.js';
import { Malha, C, tela, textura } from './malha.js';
import { Gente, aparencia, POSE } from './pessoas.js';

const LETRA = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif';
const AM = C('#f0ab12'), AM2 = C('#d6920c'), PR = C('#1d1f23'), CZ = C('#4a4e55'), LJ = C('#ee5a14'), BR = C('#eceae4'), VI = C('#27394a'), TE = C('#80502f'), TE2 = C('#9a6540'), TE3 = C('#6b4026'), CO = C('#a8a59d'), CO2 = C('#8b8880'), ACO = C('#7d838a'), ACO2 = C('#646a71'), LT = C('#ffb52e'), VM = C('#c8281e'), AZ = C('#2b5f9e'), VAL = C('#2f1d12');

// malha com peças prontas; `em` põe a origem num lugar do mundo (x, altura, z) com giro em Y; +x da peça = sentido da pista
class Peca extends Malha {
  constructor() { super(); this.em(0, 0, 0, 0); }
  em(x, y, z, r) { this.o = [x, y, z, Math.cos(r), Math.sin(r), r]; return this; }
  w(x, y, z) { const o = this.o; return [o[0] + x * o[3] + z * o[4], o[1] + y, o[2] - x * o[4] + z * o[3]]; }
  cx(x, y, z, hx, hy, hz, cor) { const p = this.w(x, y, z); this.box(p[0], p[1], p[2], hx, hy, hz, this.o[5], cor); }
  // perfil fechado (x, y em sentido anti-horário) esticado de z0 a z1
  pr(P, z0, z1, cor, f) { const w = f || ((x, y, z) => this.w(x, y, z)), n = P.length; for (let k = 0; k < n; k++) { const a = P[k], b = P[(k + 1) % n]; this.quad(w(a[0], a[1], z1), w(a[0], a[1], z0), w(b[0], b[1], z0), w(b[0], b[1], z1), cor); }
    for (const z of [z1, z0]) { const A = w(P[0][0], P[0][1], z), v = w(0, 0, 1), u = w(0, 0, 0), s = z === z1 ? 1 : -1, nn = [(v[0] - u[0]) * s, (v[1] - u[1]) * s, (v[2] - u[2]) * s]; for (let k = 1; k < n - 1; k++) { const b = w(P[k][0], P[k][1], z), c = w(P[k + 1][0], P[k + 1][1], z); s > 0 ? this.tri(A, b, c, cor, null, nn) : this.tri(A, c, b, cor, null, nn); } } }
  roda(x, y, r, z0, z1, cor, n = 14) { this.pr(Array.from({ length: n }, (_, k) => [x + Math.cos(k / n * 6.2832) * r, y + Math.sin(k / n * 6.2832) * r]), z0, z1, cor); }
  tubo(x0, x1, y, z, r, cor, n = 12) { this.pr(Array.from({ length: n }, (_, k) => [Math.cos(k / n * 6.2832) * r, Math.sin(k / n * 6.2832) * r]), x0, x1, cor, (a, b, c) => this.w(c, y + b, z - a)); }
  // monte de terra ou brita
  monte(x, z, rx, rz, h, cor, cor2) { const n = 14, R = [[1, 0], [.78, .3], [.45, .74], [.14, .98]], q = (k, j) => { const a = k / n * 6.2832, e = 1 + .13 * Math.sin(k * 2.7 + x) + .08 * Math.sin(k * 5.1 + z * 3); return this.w(x + Math.cos(a) * rx * R[j][0] * e, h * R[j][1] * (j ? e : 1), z + Math.sin(a) * rz * R[j][0] * e); }; for (let j = 0; j < 3; j++) for (let k = 0; k < n; k++) this.quad(q(k + 1, j), q(k, j), q(k, j + 1), q(k + 1, j + 1), (k + j) % 3 ? cor : cor2); for (let k = 0; k < n; k++) this.quad(q(k + 1, 3), q(k, 3), this.w(x, h * 1.02, z), this.w(x, h * 1.02, z), cor); }
  cone(x, z) { this.cx(x, .03, z, .2, .03, .2, PR); const f = (r0, r1, y0, y1, c) => { for (let k = 0; k < 8; k++) { const a = k / 8 * 6.2832, b = (k + 1) / 8 * 6.2832; this.quad(this.w(x + Math.cos(b) * r0, y0, z + Math.sin(b) * r0), this.w(x + Math.cos(a) * r0, y0, z + Math.sin(a) * r0), this.w(x + Math.cos(a) * r1, y1, z + Math.sin(a) * r1), this.w(x + Math.cos(b) * r1, y1, z + Math.sin(b) * r1), c); } }; f(.16, .115, .06, .3, LJ); f(.115, .085, .3, .46, BR); f(.085, .035, .46, .74, LJ); }
  // barreira plástica de 2 m, com pé largo e encaixe; luz amarela em cima de vez em quando
  barr(cor, luz) { const L = .98, p = [[.3, 0], [.3, .16], [.13, .42], [.11, .92], [-.11, .92], [-.13, .42], [-.3, .16], [-.3, 0]]; this.pr(p, -L, L, cor, (a, b, c) => this.w(c, b, -a)); this.cx(0, .06, 0, L * .7, .065, .31, cor === BR ? CO : AM2); if (luz) { this.cx(0, .99, 0, .05, .07, .05, PR); this.roda(0, 1.14, .1, -.05, .05, LT, 8); } }
}

const SETA = (c, x, y, h, cor, dir) => { c.save(); c.translate(x, y); c.scale(dir, 1); c.fillStyle = cor; c.beginPath(); for (const [a, b] of [[-.62, -.15], [.1, -.15], [.1, -.42], [.62, 0], [.1, .42], [.1, .15], [-.62, .15]]) c.lineTo(a * h, b * h); c.fill(); c.restore(); };
// cartaz laranja de obra: linhas de texto e, se pedida, a seta para o lado do desvio
const cartaz = (l1, l2, dir) => tela(512, 256, (c, w, h) => { c.fillStyle = '#f07a12'; c.fillRect(0, 0, w, h); c.strokeStyle = '#17181b'; c.lineWidth = 9; c.strokeRect(12, 12, w - 24, h - 24); c.fillStyle = '#17181b'; c.textAlign = 'center'; c.textBaseline = 'middle'; const y = dir ? 74 : l2 ? 92 : 128; c.font = `800 ${dir ? 92 : 100}px ${LETRA}`; c.fillText(l1, w / 2, y, w - 60); if (l2) { c.font = `700 62px ${LETRA}`; c.fillText(l2, w / 2, 178, w - 60); } if (dir) SETA(c, w / 2, 178, 230 * .5, '#17181b', dir); });
const losango = tela(256, 256, (c, w) => { c.clearRect(0, 0, w, w); c.translate(128, 128); c.rotate(Math.PI / 4); c.fillStyle = '#f07a12'; c.fillRect(-86, -86, 172, 172); c.strokeStyle = '#17181b'; c.lineWidth = 7; c.strokeRect(-76, -76, 152, 152); c.rotate(-Math.PI / 4); c.fillStyle = c.strokeStyle = '#17181b'; c.lineCap = 'round'; c.beginPath(); c.arc(-6, -58, 13, 0, 7); c.fill(); c.lineWidth = 15; c.beginPath(); c.moveTo(-10, -38); c.lineTo(-22, 6); c.lineTo(-40, 48); c.moveTo(-22, 6); c.lineTo(2, 22); c.lineTo(0, 50); c.stroke(); c.lineWidth = 9; c.beginPath(); c.moveTo(-10, -30); c.lineTo(20, -8); c.moveTo(-4, -14); c.lineTo(48, 34); c.stroke(); c.beginPath(); c.moveTo(28, 50); c.quadraticCurveTo(52, 14, 74, 50); c.fill(); });

function escavadeira(mat) {
  const g = new T.Group(), a = new Peca(), esteira = z => { const P = []; for (let k = 0; k <= 7; k++) P.push([1.35 + Math.sin(k / 7 * Math.PI) * .42, .42 - Math.cos(k / 7 * Math.PI) * .42]); for (let k = 0; k <= 7; k++) P.push([-1.35 - Math.sin(k / 7 * Math.PI) * .42, .42 + Math.cos(k / 7 * Math.PI) * .42]); a.pr(P, z - .28, z + .28, PR); for (const x of [-1.35, -.7, 0, .7, 1.35]) a.roda(x, .36, .24, z - .3, z + .3, CZ, 10); };
  esteira(-1.02); esteira(1.02); a.cx(0, .62, 0, .95, .16, .8, CZ); a.roda(0, 0, .01, -.01, .01, CZ, 3);
  const t = new Peca(); t.pr([[-1.9, .1], [-.2, .1], [-.2, 1.25], [-1.45, 1.25], [-1.95, .85]], -1.18, 1.18, AM); t.cx(-.0, .12, 0, 1.2, .1, 1.15, CZ); t.pr([[-2.15, .12], [-1.88, .12], [-1.88, .95], [-2.02, .95], [-2.15, .7]], -1.12, 1.12, PR); t.cx(-1.1, 1.29, .5, .4, .05, .4, CZ); t.tubo(-1.5, -1.42, 1.5, .7, .06, PR); t.cx(-1.46, 1.5, -.7, .06, .28, .06, PR);
  t.pr([[-.15, .2], [1.05, .2], [1.12, .95], [.78, 1.95], [-.15, 1.95]], -1.16, -.28, VI); t.pr([[-.2, 1.95], [.84, 1.95], [.78, 2.04], [-.2, 2.04]], -1.2, -.24, AM); for (const [x, h] of [[-.16, 1.05], [.38, 1.05]]) for (const z of [-1.17, -.27]) t.cx(x, h, z, .045, .9, .03, AM); t.cx(.5, .32, -1.17, .62, .15, .03, AM);
  const b = new Peca(); b.pr([[-.18, -.16], [.2, -.26], [2.0, 1.15], [3.35, 1.02], [3.42, 1.26], [1.85, 1.58], [-.12, .22]], -.17, .17, AM); b.tubo(.3, 1.9, .25, .3, .001, ACO, 3);
  const c = new Peca(); c.pr([[-.42, .1], [-.3, -.02], [.12, -.16], [2.0, -.1], [2.0, .1], [.1, .26]], -.14, .14, AM2); c.cx(.55, .34, 0, .62, .055, .07, ACO);
  const d = new Peca(); d.pr([[-.12, .16], [-.1, -.34], [.22, -.78], [.72, -.74], [.62, -.6], [.3, -.52], [.16, .14]], -.42, .42, CZ); for (const z of [-.34, -.11, .11, .34]) d.cx(.78, -.71, z, .12, .035, .05, ACO); d.monte(.36, 0, .28, .36, .22, TE, TE2);
  const M = q => { const o = new T.Mesh(q.geo(), mat); o.castShadow = true; return o; }, torre = M(t), lan = M(b), bra = M(c), cac = M(d); torre.position.y = .78; lan.position.set(.72, .55, .28); bra.position.set(3.36, 1.14, 0); cac.position.set(2, 0, 0); g.add(M(a), torre); torre.add(lan); lan.add(bra); bra.add(cac);
  return { g, passo(t) { const u = t * .55 % 1, s = q => q * q * (3 - 2 * q), f = (a, b) => s(Math.min(1, Math.max(0, (u - a) / (b - a)))), cava = f(.02, .22) - f(.86, 1), gira = f(.34, .5) - f(.7, .86), abre = f(.52, .6) - f(.9, 1), fecha = f(.1, .32); torre.rotation.y = -1.25 * gira; lan.rotation.z = -.12 - .42 * cava + .5 * f(.24, .4) - .5 * f(.86, 1); bra.rotation.z = -1.05 - .75 * fecha + .75 * f(.86, 1) + .35 * abre; cac.rotation.z = -.5 * fecha + .5 * f(.86, 1) + 1.0 * abre; } };
}
function rolo(mat) {
  const g = new T.Group(), a = new Peca(), r1 = new Peca(), M = q => { const o = new T.Mesh(q.geo(), mat); o.castShadow = true; return o; };
  a.pr([[-1.7, .62], [.35, .62], [.35, 1.12], [-.5, 1.22], [-1.75, 1.12]], -.72, .72, AM); a.cx(1.2, .98, 0, .95, .1, .98, AM); for (const z of [-.98, .98]) { a.cx(1.35, .74, z, .5, .13, .05, AM2); } a.cx(-.05, 1.35, 0, .34, .07, .3, PR); a.cx(-.36, 1.62, 0, .07, .26, .3, PR); a.cx(.42, 1.5, 0, .05, .3, .05, PR);
  for (const x of [-.7, .5]) for (const z of [-.66, .66]) a.cx(x, 1.95, z, .035, .75, .035, PR); a.cx(-.1, 2.72, 0, .85, .05, .82, AM); for (const z of [-.72, .72]) { a.roda(-1.05, .58, .58, z - .2, z + .2, PR, 16); a.roda(-1.05, .58, .26, z - .22, z + .22, AM2, 10); }
  r1.roda(0, 0, .68, -.92, .92, ACO, 22); for (let k = 0; k < 6; k++) { const q = k / 6 * 6.28; r1.cx(Math.cos(q) * .4, Math.sin(q) * .4, 0, .07, .07, .94, CZ); }
  const c = M(a), t = M(r1); t.position.set(1.35, .68, 0); g.add(c, t); const x0 = { x: 0 };
  return { g, anda: 1, passo(q) { const x = Math.sin(q * .22) * 9; t.rotation.z = -x / .68; x0.x = x; return x; } };
}
function cacamba(mat) {
  const g = new T.Group(), a = new Peca(), b = new Peca(), M = q => { const o = new T.Mesh(q.geo(), mat); o.castShadow = true; return o; };
  a.cx(-.4, .86, 0, 3.5, .13, .45, PR); a.pr([[1.75, .62], [3.45, .62], [3.5, 1.5], [3.3, 2.72], [1.75, 2.78]], -1.18, 1.18, AZ); a.pr([[3.42, 1.62], [3.52, 1.62], [3.35, 2.55], [3.25, 2.55]], -1.05, 1.05, VI); for (const z of [-1.19, 1.19]) a.pr([[2.25, 1.6], [3.2, 1.6], [3.08, 2.48], [2.25, 2.48]], z - .01, z + .01, VI); a.cx(3.5, .75, 0, .1, .22, 1.2, CZ); for (const z of [-.9, .9]) a.cx(3.6, .98, z, .03, .1, .17, BR); a.cx(3.53, 1.25, 0, .03, .17, .6, PR);
  for (const x of [2.65, -1.35, -2.65]) for (const z of [-1, 1]) { a.roda(x, .52, .52, z - .2, z + .2, PR, 16); a.roda(x, .52, .25, z - .215, z + .215, CO, 10); }
  b.pr([[0, 0], [4.9, 0], [4.9, 1.45], [5.5, 1.62], [5.5, 1.72], [4.75, 1.72], [4.75, 1.4], [0, 1.4]], -1.2, 1.2, LJ); for (let x = .5; x < 4.8; x += .85) for (const z of [-1.24, 1.24]) b.cx(x, .72, z, .06, .7, .05, AM2); b.monte(2.4, 0, 2.2, 1.05, .1, TE, TE2); { const o = b.o; b.em(0, 1.32, 0, 0); b.monte(2.4, 0, 2.3, 1.12, .62, TE, TE2); b.o = o; }
  const c = M(a), k = M(b); k.position.set(-3.55, 1.05, 0); g.add(c, k); return { g, passo(q) { const u = (Math.sin(q * .3) + 1) / 2, e = Math.max(0, u - .45) / .55; k.rotation.z = .72 * e * e * (3 - 2 * e); } };
}
function grua(mat, alt) {
  const g = new T.Group(), a = new Peca(), b = new Peca(), M = q => { const o = new T.Mesh(q.geo(), mat); o.castShadow = true; return o; }, tre = (m, f, n, p, w, cor) => { for (let k = 0; k < n; k++) for (const [u, v] of [[-w, -w], [w, -w], [w, w], [-w, w]]) m.cx(...f(k * p + p / 2, u, v), ...f(p / 2, .07, .07).map(Math.abs), cor); for (let k = 0; k <= n; k++) for (const s of [-1, 1]) { m.cx(...f(k * p, s * w, 0), ...f(.05, .05, w).map(Math.abs), cor); m.cx(...f(k * p, 0, s * w), ...f(.05, w, .05).map(Math.abs), cor); } };
  a.cx(0, .4, 0, 2.2, .4, 2.2, CO); tre(a, (t, u, v) => [u, t, v], Math.round(alt / 2), 2, .75, AM); tre(b, (t, u, v) => [t, .9 + u, v], 17, 2, .5, AM); b.cx(-6, .6, 0, 6, .12, .5, AM); b.cx(-10, -.2, 0, 1.5, 1.1, .9, CO); b.cx(1.4, -.6, 1.25, .8, .95, .6, VI); b.pr([[-.5, 1.2], [.5, 1.2], [.12, 6], [-.12, 6]], -.12, .12, AM); for (const [x, L] of [[20, 1], [-9.5, 1]]) { const n = 16; for (let k = 0; k < n; k++) b.cx(x * (k + .5) / n, 6 - 4.8 * (k + .5) / n, 0, Math.abs(x) / n / 2, .18, .03, PR); } b.cx(23, -6, 0, .03, 7, .03, PR); b.cx(23, -13.4, 0, .9, .35, .9, CO2);
  const c = M(a), t = M(b); t.position.y = alt; g.add(c, t); return { g, passo(q) { t.rotation.y = q * .05 + alt; } };
}

export { Peca, escavadeira, rolo, cacamba, grua, cartaz, losango };
export function montaCanteiro(G, tempo, leve) {
  const g = new T.Group(), lixo = [], { CIR, DS } = G, OB = CIR.obras, mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: .12 }), gente = new Gente(g, 220, tempo), matF = new T.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); lixo.push(mat, matF);
  const mapa = new Map(), placaMat = (ch, cv, tr) => { let m = mapa.get(ch); if (!m) { const tx = textura(cv()); m = new T.MeshLambertMaterial({ map: tx, transparent: !!tr, alphaTest: tr ? .5 : 0 }); mapa.set(ch, m); lixo.push(tx, m); } return m; };
  // painel de seta: as lâmpadas acendem em sequência
  const setaTx = [1, -1].map(dir => [0, 1, 2, 3].map(q => { const tx = textura(tela(256, 128, (c, w, h) => { c.fillStyle = '#121316'; c.fillRect(0, 0, w, h); for (let k = 0; k < 3; k++) for (let y = -3; y <= 3; y++) { const x = 58 + k * 62 + (3 - Math.abs(y)) * 13; c.beginPath(); c.arc(dir > 0 ? x : w - x, 64 + y * 15, 8.2, 0, 7); c.fillStyle = k < q ? '#ffd34a' : '#4a3f1c'; c.fill(); } })); lixo.push(tx); return tx; }));
  const setaMat = [0, 1].map(i => { const m = new T.MeshBasicMaterial({ map: setaTx[i][0] }); lixo.push(m); return m; });
  // capacetes e bandeirinhas
  const CAPN = 90, capG = new T.SphereGeometry(.128, 12, 6, 0, 6.2832, 0, 1.75), aba = new T.CylinderGeometry(.165, .165, .018, 14), cap = [capG, aba].map(o => { const i = new T.InstancedMesh(o, new T.MeshStandardMaterial({ roughness: .35 }), CAPN); i.castShadow = false; i.frustumCulled = false; i.count = 0; g.add(i); lixo.push(o, i.material, i); return i; }), CORC = [new T.Color('#ffd21e'), new T.Color('#f4f4f0'), new T.Color('#2a6fd0')], MX = new T.Matrix4();
  const banG = new T.PlaneGeometry(.55, .42, 6, 1), banM = new T.MeshLambertMaterial({ color: 0xff4d10, side: T.DoubleSide }); banG.translate(.275, 0, 0); lixo.push(banG, banM);
  let zonas = null, extra = [];
  const roupa = (id, k) => { const a = aparencia(id, 'fren', false); return { ...a, c: [a.c[0], [0xff6a12, 0xc7e61a, 0xff6a12, 0x2f5f9a][k % 4], 0x2c3550, a.c[3]], o: [.86, .08, 0, 2] }; };

  function constroi() {
    const V = window.LBKOB.v, S = window.LBKOB.s, N = G.N, L = G.L, dv = G.D.dv.br; zonas = [];
    const pt = (P, s, d) => { const q = ((s % L) + L) % L / DS, i = Math.floor(q) % N, j = (i + 1) % N, f = q - Math.floor(q), nx = P.TNX[i], ny = P.TNY[i]; return { x: P.TX[i] * (1 - f) + P.TX[j] * f - ny * d, z: P.TY[i] * (1 - f) + P.TY[j] * f + nx * d, y: P.ELV[i] * (1 - f) + P.ELV[j] * f, r: -Math.atan2(ny, nx), nx, ny, i }; };
    const MAIN = V[0][0], HW = MAIN.HWA;
    const zona = (v, a, b) => { const o = { v, a, b, g: new T.Group(), m: new Peca(), f: new Malha(), maq: [], op: [], ban: [] }; g.add(o.g); zonas.push(o); return o; };
    const poe = (Z, P, s, d) => { const p = pt(P, s, d); Z.m.em(p.x, p.y, p.z, p.r); return p; };
    const placa = (Z, p, w, h, y, m) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), m); lixo.push(o.geometry); o.position.set(p.x - p.nx * .1, p.y + y, p.z - p.ny * .1); o.rotation.y = Math.atan2(-p.nx, -p.ny); Z.g.add(o); };
    const cartao = (Z, P, s, d, l1, l2, dir, w = 2.4) => { const p = poe(Z, P, s, d), h = w / 2; for (const z of [-w * .36, w * .36]) Z.m.cx(0, (1 + h) / 2, z, .035, (1 + h) / 2, .035, CZ); Z.m.cx(0, 1 + h / 2, 0, .02, h / 2 + .03, w / 2 + .03, CZ); placa(Z, p, w, h, 1 + h / 2, placaMat(l1 + l2 + dir, () => cartaz(l1, l2, dir))); };
    const diamante = (Z, P, s, d) => { const p = poe(Z, P, s, d); Z.m.cx(0, 1.1, 0, .035, 1.1, .035, CZ); placa(Z, p, 1.5, 1.5, 2.25, placaMat('los', () => losango, 1)); };
    const painel = (Z, P, s, d, dir) => { const p = poe(Z, P, s, d); Z.m.cx(0, .55, 0, .9, .08, .5, AM); for (const z of [-.6, .6]) Z.m.roda(.1, .32, .32, z - .09, z + .09, PR, 12); Z.m.cx(.3, .82, .25, .35, .22, .22, CZ); for (const z of [-.7, .7]) Z.m.cx(-.1, 1.3, z, .05, .75, .05, CZ); Z.m.cx(0, 2.4, 0, .07, .66, 1.26, PR); placa(Z, p, 2.4, 1.2, 2.4, setaMat[dir > 0 ? 0 : 1]); };
    // fila de barreiras por uma lista de pontos {x,y,z}
    const fila = (Z, L) => { let n = 0, sobra = 0; for (let k = 0; k + 1 < L.length; k++) { const a = L[k], b = L[k + 1], l = Math.hypot(b.x - a.x, b.z - a.z); if (l > 5) { sobra = 0; continue; } while (sobra < l) { const f = sobra / l; Z.m.em(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f, a.z + (b.z - a.z) * f, -Math.atan2(b.z - a.z, b.x - a.x)); Z.m.barr(n & 1 ? BR : LJ, n % 4 === 0); n++; sobra += 2.06; } sobra -= l; } };
    // piso solto: quadradinhos de tons diferentes, com a beira irregular
    const chao = (Z, P, s0, s1, d0, d1, cor, y = .05) => { const n = Math.max(1, Math.ceil((s1 - s0) / 1.6)), c = Math.max(1, Math.ceil(Math.abs(d1 - d0) / 1.1)), H = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233 + s0) * 43758.5453; return v - Math.floor(v); }; const q = (k, e) => { const b = e === 0 || e === c || k === 0 || k === n ? 1 : .5, p = pt(P, s0 + (s1 - s0) * k / n + (H(k, e) - .5) * b, 0), d = d0 + (d1 - d0) * e / c + (H(e, k + 9) - .5) * .45 * b; return [p.x - p.ny * d, p.y + y, p.z + p.nx * d]; };
      for (let k = 0; k < n; k++) for (let e = 0; e < c; e++) { const f = .8 + H(k + 3, e + 5) * .38, R = [q(k, e), q(k, e + 1), q(k + 1, e + 1), q(k + 1, e)]; if (d1 < d0) R.reverse(); Z.f.quad(...R, { r: cor.r * f, g: cor.g * f, b: cor.b * f }, null, [0, 1, 0]); } };
    const maquina = (Z, P, s, d, tipo, gira = 0, fase = 0) => { const p = pt(P, s, d), o = tipo(mat); o.g.position.set(p.x, p.y, p.z); o.g.rotation.y = p.r + gira; Z.g.add(o.g); Z.maq.push({ o, p, gira, fase, x: p.x, z: p.z }); };
    const oper = (Z, P, s, d, pose, olha, k) => { const p = pt(P, s, d), id = 700 + zonas.length * 31 + Z.op.length * 7; Z.op.push({ x: p.x, y: p.y, z: p.z, g: Math.atan2(p.nx, p.ny) + olha, pose, ap: roupa(id, k ?? Z.op.length), c: Z.op.length % 3 }); };
    const bandeira = (Z, P, s, d) => { oper(Z, P, s, d, POSE.aceno, Math.PI, 0); const q = Z.op[Z.op.length - 1], m = new T.Mesh(banG, banM); m.position.set(q.x - Math.cos(q.g) * -.42, q.y + 2.0, q.z); const st = pt(P, s, d); m.position.set(st.x, st.y + 2.05, st.z); Z.g.add(m); Z.m.em(st.x, st.y, st.z, st.r); Z.m.cx(0, 1.75, 0, .018, .55, .018, BR); Z.ban.push(m); };
    // vala com tubos ao lado e o monte de terra que saiu dela; d0 a d1 = faixa ocupada
    const vala = (Z, P, s0, s1, d) => { chao(Z, P, s0, s1, d - .75, d + .75, VAL, .07); for (const e of [-1, 1]) for (let s = s0; s < s1; s += 3.1) { poe(Z, P, s, d + e * 1.05); Z.m.monte(0, 0, 1.9, .42, .3 + (s * 7 % 3) * .06, TE, TE3); } for (let s = s0 + 3; s < s1 - 4; s += 6.2) { poe(Z, P, s, d); Z.m.tubo(-2.7, 2.7, .1, 0, .42, CO); } };
    const tubos = (Z, P, s, d) => { poe(Z, P, s, d); for (const [z, y] of [[-.95, .42], [0, .42], [.95, .42], [-.47, 1.2], [.47, 1.2]]) { Z.m.tubo(-1.6, 1.6, y, z, .42, CO); Z.m.tubo(-1.605, 1.605, y, z, .32, PR); } };
    const monte = (Z, P, s, d, r, cor, cor2) => { poe(Z, P, s, d); Z.m.monte(0, 0, r * 1.25, r, r * .72, cor, cor2); };

    // ---------- obras no meio da rua ----------
    let nq = 0;
    for (let v = 0; v < 3; v++) for (const o of OB.z[v]) {
      const P = V[v][0], B = S[v], hw = HW[Math.floor((o.a || o.s) / DS)];
      if (o.t === 'r') { // chapa de aço por cima da vala
        const Z = zona(v, o.s - 60, o.s + 30), n = 12, s0 = o.s - 7, s1 = o.s + 16, hd = [0, .75, .75, 0], ss = [s0, o.s, o.s + 9, s1]; void n; void s1;
        for (let k = 0; k < 3; k++) { const a = pt(P, ss[k], 0), b = pt(P, ss[k + 1], 0), W = hw - .1, q = (p, d, h) => [p.x - p.ny * d, p.y + .05 + h, p.z + p.nx * d];
          for (let e = 0; e < 6; e++) { const d0 = -W + e * W / 3, d1 = d0 + W / 3 - .05; Z.m.quad(q(a, d0, hd[k]), q(a, d1, hd[k]), q(b, d1, hd[k + 1]), q(b, d0, hd[k + 1]), (e + k) & 1 ? ACO : ACO2, null, [0, 1, 0]); }
          for (const e of [-1, 1]) { Z.m.quad(q(a, e * W, hd[k]), q(a, e * W, -.05), q(b, e * W, -.05), q(b, e * W, hd[k + 1]), PR); Z.m.quad(q(b, e * W, hd[k + 1]), q(b, e * W, -.05), q(a, e * W, -.05), q(a, e * W, hd[k]), PR); } }
        { const W = hw - .1, F = 7, q = (u, d) => { const p = pt(P, o.s - 7 + 7 * u, 0); return [p.x - p.ny * d, p.y + .075 + .75 * u, p.z + p.nx * d]; }; for (let k = 0; k < F; k++) for (const e of [-1, 1]) for (let c = 0; c < 3; c++) { const u0 = (k - 1.6) / F, l = .56 / F, d0 = e * W * c / 3, d1 = e * W * (c + 1) / 3, h = c => u0 + (1 - c / 3) * 1.6 / F, z = v => Math.min(1, Math.max(0, v)), A = [z(h(c)), d0], B = [z(h(c + 1)), d1], C1 = [z(h(c + 1) + l), d1], D1 = [z(h(c) + l), d0]; if (C1[0] - B[0] + D1[0] - A[0] < .01) continue; const R = [A, B, C1, D1].map(v => q(...v)); if (e < 0) R.reverse(); Z.m.quad(...R, LT, null, [0, 1, 0]); }
          for (const e of [-1, 1]) for (let k = 0; k < 4; k++) { poe(Z, P, o.s - 7 + k * 2.3, e * (hw + .1)); Z.m.roda(0, 0, .01, 0, .01, PR, 3); Z.m.cx(0, .5, 0, .26, .5, .26, LJ); for (const y of [.35, .75]) Z.m.cx(0, y, 0, .27, .1, .27, BR); } }
        for (const e of [-1, 1]) { const d = e * (hw + 1.6); vala(Z, P, o.s + 1, o.s + 8, d); cartao(Z, P, o.s - 48, e * (hw + 1.9), 'VALA ABERTA', 'RAMPA À FRENTE', 0); for (let k = 0; k < 5; k++) { poe(Z, P, o.s - 26 + k * 5, e * (hw + .5)); Z.m.cone(0, 0); } oper(Z, P, o.s - 12, e * (hw + 2.2), e > 0 ? POSE.torce : POSE.parado, e > 0 ? -1.6 : 1.6); }
        continue; }
      const Z = zona(v, o.a - 80, o.b + 14), F = [[], []];
      for (let s = o.a - 24; s <= o.b + 14; s += DS) { const i = Math.round(s / DS); if (o.t === 'i') { if (B.w[i] > .38) { F[0].push(pt(P, s, B.w[i])); F[1].push(pt(P, s, -B.w[i])); } } else { const e = o.l > 0 ? B.hi[i] : B.lo[i]; if (Math.abs(e) < hw + .4) F[0].push(pt(P, s, e + o.l * .1)); } }
      fila(Z, F[0]); if (F[1].length) fila(Z, F[1]); for (const e of [-1, 1]) diamante(Z, P, o.a - 74, e * (hw + 1.5));
      if (o.t === 'i') { cartao(Z, P, o.a - 13, 0, 'PASSE PELOS', 'DOIS LADOS', 0, 2); painel(Z, P, o.a - 4, 0, 1); chao(Z, P, o.a, o.b, -1.2, 1.2, TE); for (let s = o.a + 8; s < o.b - 14; s += 13) { nq % 2 ? monte(Z, P, s, 0, .95, TE, TE2) : (poe(Z, P, s, 0), Z.m.tubo(-2.5, 2.5, .42, 0, .42, CO)); nq++; } oper(Z, P, o.a + 3, .2, POSE.parado, 2.8); oper(Z, P, o.b - 6, -.3, POSE.parado, .4); continue; }
      const l = o.l, m = l * hw * .55; cartao(Z, P, o.a - 52, l * (hw + 1.7), 'PISTA', 'ESTREITA', 0, 2.2); painel(Z, P, o.a - 3, l * hw * .62, -l); bandeira(Z, P, o.a - 30, l * (hw + 1.1));
      const tipo = nq++ % 3; chao(Z, P, o.a - 4, o.b + 2, l * .6, l * (hw - .1), tipo === 1 ? C('#2a2b2e') : TE);
      if (tipo === 0) { vala(Z, P, o.a + 20, o.b - 18, l * hw * .72); maquina(Z, P, o.a + 12, m, escavadeira, 0, 0); tubos(Z, P, o.b - 8, m); oper(Z, P, o.a + 24, l * 1.5, POSE.parado, .4); oper(Z, P, o.a + 38, l * 1.6, POSE.filma, 2.4); }
      else if (tipo === 1) { maquina(Z, P, (o.a + o.b) / 2, m, rolo, 0, 2); monte(Z, P, o.a + 8, m, 1.5, CO2, CZ); monte(Z, P, o.b - 5, m, 1.3, CO2, CZ); for (const [q, h] of [[18, 0], [30, 1], [52, 2]]) oper(Z, P, o.a + q, l * (hw + .9), h ? POSE.parado : POSE.palma, l > 0 ? -1.5 : 1.5, h); }
      else { maquina(Z, P, o.a + 16, m, cacamba, 0, 1); monte(Z, P, o.a + 8.5, m, 1.7, TE, TE2); maquina(Z, P, o.b - 22, m, escavadeira, .5, .9); tubos(Z, P, o.b - 6, m); oper(Z, P, o.a + 26, l * 1.5, POSE.parado, 1.2); oper(Z, P, o.a + 32, l * 1.7, POSE.parado, -1.6); }
    }
    // ---------- desvios: o caminho fechado e o aberto ----------
    dv.forEach(([a, b, i0, i1], q) => { void a; void b; for (let v = 0; v < 3; v++) {
      const vai = OB.planos[v][q], P = V[v][vai], F = V[v][1 - vai], Z = zona(v, i0 * DS - 60, i1 * DS), H = P.fech, n = i1 - i0; if (!H.length) continue;
      const dentro = H.map(([i, d]) => { const x = P.TX[i] - P.TNY[i] * d, y = P.TY[i] + P.TNX[i] * d; let m = 1e9; for (let z = -26; z <= 26; z++) { const e = Math.min(i1, Math.max(i0, i + z)); m = Math.min(m, Math.hypot(F.TX[e] - x, F.TY[e] - y) - F.HWA[e]); } return m < 1 ? { x, z: y, y: P.ELV[i], i } : null; });
      let R = [], ult = -9; for (const k of dentro) { if (!k) continue; if (k.i - ult > 2 && R.length) { fila(Z, R); R = []; } R.push(k); ult = k.i; } fila(Z, R);
      // onde o caminho fechado se separa: cartaz de frente para quem chega
      const lado = H[0][1] > 0 ? -1 : 1; let j = 0; for (; j < n; j++) { const i = i0 + j; if (Math.hypot(P.TX[i] - F.TX[i], P.TY[i] - F.TY[i]) > P.HWA[i] + 4.2) break; } let j2 = n; for (; j2 > 0; j2--) { const i = i0 + j2; if (Math.hypot(P.TX[i] - F.TX[i], P.TY[i] - F.TY[i]) > P.HWA[i] + 4.2) break; }
      const s0 = (i0 + j) * DS, s1 = (i0 + j2) * DS;
      cartao(Z, F, s0 + 1.5, 0, vai ? 'DESVIO' : 'DESVIO FECHADO', vai ? '' : 'SIGA EM FRENTE', vai ? lado : 0, 3.4); painel(Z, F, s0 + 1, lado * -2.6, lado); if (vai) bandeira(Z, P, i0 * DS + 4, -lado * (P.HWA[i0 + 2] + 1));
      for (const e of [-1, 1]) diamante(Z, P, i0 * DS - 40, e * (HW[(i0 - 20 + N) % N] + 1.5));
      const hf = F.HWA[Math.floor((s0 + 20) / DS)];
      if (vai) { // a rua principal está em obra de verdade: terra, vala, máquinas e gente até o outro lado
        chao(Z, F, s0 + 5, s1 - 5, -hf + .2, hf - .2, TE); let k = 0;
        for (let s = s0 + 16; s < s1 - 14; s += 31, k++) { const e = k & 1 ? 1 : -1; maquina(Z, F, s, e * 2.1, [escavadeira, cacamba, rolo][k % 3], k % 3 === 1 ? 0 : (k * .7) % 1, k * 1.3); vala(Z, F, s - 6, s + 12, -e * 2.6); if (s + 22 < s1 - 8) { monte(Z, F, s + 15, e * 2.3, 1.5, TE, TE2); if (k % 2) tubos(Z, F, s + 21, e * 1.9); } oper(Z, F, s + 6, e * .6, POSE.parado, e); oper(Z, F, s - 3, -e * .5, POSE.parado, 2.5 * e); if (k > 6) break; } }
      else { monte(Z, F, s0 + 10, 1.4, 1.5, TE, TE2); tubos(Z, F, s0 + 12, -1.6); oper(Z, F, s0 + 5, 1.2, POSE.parado, Math.PI); oper(Z, F, s0 + 6, .2, POSE.parado, 2.6); }
      // placas de DESVIO pelo caminho aberto do bairro
      if (vai) for (let s = s0 + 60; s < s1 - 50; s += 80) cartao(Z, P, s, P.HWA[Math.floor(s / DS)] + 1.25, 'DESVIO', '', 1, 1.5);
    } });
    for (const Z of zonas) { const geo = Z.m.geo(), o = new T.Mesh(geo, mat); o.castShadow = o.receiveShadow = true; Z.g.add(o); Z.m = null; lixo.push(geo); { const gf = Z.f.geo(), of = new T.Mesh(gf, matF); of.receiveShadow = true; Z.g.add(of); Z.f = null; } geo.computeBoundingSphere(); Z.c = geo.boundingSphere; Z.g.traverse(q => { if (q.isMesh && q !== o) lixo.push(q.geometry); }); Z.g.visible = false; }
    for (const [x, z, y, h] of CIR.gruas || []) { const o = grua(mat, h); o.g.position.set(x, y, z); o.g.traverse(q => { if (q.isMesh) lixo.push(q.geometry); }); g.add(o.g); extra.push(o); }
  }
  return {
    g, dispose() { for (const o of lixo) o.dispose(); for (const v of gente.niveis) { v.g.dispose(); v.o.material.dispose(); if (v.o.customDepthMaterial) v.o.customDepthMaterial.dispose(); } },
    get zonas() { return zonas; },
    quadro(G, dt, cam, dx, dy, leve) {
      if (!window.LBKOB || !window.LBKOB.v) return; if (!zonas) constroi();
      const t = tempo.value, L = G.L, pr = G.PL && G.state !== 'title' ? G.PL.prog : 0, alc = leve ? 260 : 420, q = 1 + Math.floor(t * 2.6) % 3; for (const i of [0, 1]) setaMat[i].map = setaTx[i][q];
      gente.inicio(); let nc = 0;
      for (const Z of zonas) { const volta = Math.min(2, Math.max(0, Math.floor((pr - (Z.b - G.S0) - 100) / L) + 1)), ex = Z.c.center.x - cam.x, ey = Z.c.center.z - cam.y, on = volta === Z.v && Math.hypot(ex, ey) < alc + Z.c.radius; Z.g.visible = on; if (!on) continue;
        for (const m of Z.maq) { const d = Math.hypot(m.x - cam.x, m.z - cam.y); if (d > (leve ? 130 : 260) && m.feito) continue; m.feito = 1; const x = m.o.passo(t + m.fase * 2.1); if (m.o.anda) m.o.g.position.set(m.x + m.p.nx * x, m.p.y, m.z + m.p.ny * x); }
        for (const m of Z.ban) { m.rotation.y = Math.sin(t * 5.2) * 1.1; m.rotation.z = Math.sin(t * 5.2 + .8) * .35; }
        for (const o of Z.op) { const ax = o.x - cam.x, ay = o.z - cam.y, d = Math.hypot(ax, ay); if (d > (leve ? 70 : 130) || ax * dx + ay * dy < -2) continue; gente.poe(o.ap, o.x, o.y, o.z, o.g, o.pose, d < 34, undefined, true);
          if (nc < CAPN) { MX.makeTranslation(o.x, o.y + 1.665 * o.ap.alt, o.z); cap[0].setMatrixAt(nc, MX); cap[0].setColorAt(nc, CORC[o.c]); MX.makeTranslation(o.x + Math.sin(o.g) * .03, o.y + 1.672 * o.ap.alt, o.z + Math.cos(o.g) * .03); cap[1].setMatrixAt(nc, MX); cap[1].setColorAt(nc, CORC[o.c]); nc++; } } }
      for (const c of cap) { c.count = nc; c.instanceMatrix.needsUpdate = true; if (c.instanceColor) c.instanceColor.needsUpdate = true; }
      for (const o of extra) o.passo(t); gente.fim(); }
  };
}
