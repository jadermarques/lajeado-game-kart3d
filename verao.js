// Pista 12, "Verão na Beira Rio": nuvens cúmulos, sol com raios, miragem no asfalto quente, pandorgas no alto da Arnoldo Uhry,
// barcos no Taquari, garças e guarda-sóis. Só enfeite de verão, inventado: nada disso muda a corrida nem fica sobre a pista.
import * as T from './three.module.min.js';
import { Malha, C, clamp, tela, textura, sorteio } from './malha.js';

const SOMA = 2; // mistura aditiva
// uma nuvem de verão: base reta e sombreada, topo em bolas iluminadas pelo lado do sol (esquerda da figura)
export function pintaNuvem(n) {
  const W = 768, H = 420, r = sorteio(400 + n * 37), larg = .3 + .1 * (n % 3), torres = 2 + n % 3;
  return tela(W, H, g => {
    const P = []; for (let t = 0; t < torres; t++) { const cx = W * (.5 + (t - (torres - 1) / 2) * larg * .72 + (r() - .5) * .06), alt = H * (.42 + r() * .3) * (t === (n % torres) ? 1.05 : .72), lg = W * larg * .55;
      for (let k = 0; k < 46; k++) { const u = r() * 2 - 1, v = Math.pow(r(), .8), y = v * alt * Math.sqrt(1 - u * u * .92), R = (26 + r() * 34) * (1.1 - v * .35); P.push([cx + u * lg * (1 - v * .45), H * .8 - y, R]); } }
    for (let k = 0; k < 40; k++) P.push([W * (.5 + (r() - .5) * larg * torres * .8), H * .79 - r() * 22, 20 + r() * 22]);
    P.sort((a, b) => a[1] - b[1]);
    const bola = (x, y, R, c, a) => { const q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(.55, `rgba(${c},${a * .8})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - R, y - R, 2 * R, 2 * R); };
    for (const [x, y, R] of P) { const h = clamp((H * .8 - y) / (H * .55), 0, 1), s = [Math.round(168 + 52 * h), Math.round(186 + 44 * h), Math.round(212 + 30 * h)]; bola(x + R * .16, y + R * .2, R * 1.12, s, .82); bola(x - R * .2, y - R * .22, R * .9, h > .25 ? '255,255,252' : '244,247,252', .5 + .45 * h); }
    g.globalCompositeOperation = 'destination-out'; const q = g.createLinearGradient(0, H * .77, 0, H * .87); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = q; g.fillRect(0, H * .77, W, H);
    for (const [x0, x1] of [[0, 60], [W, W - 60]]) { const e = g.createLinearGradient(x0, 0, x1, 0); e.addColorStop(0, 'rgba(0,0,0,1)'); e.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = e; g.fillRect(Math.min(x0, x1), 0, 60, H); }
  });
}
function pintaSol() {
  return tela(512, 512, g => { g.translate(256, 256); const q = g.createRadialGradient(0, 0, 0, 0, 0, 256); q.addColorStop(0, 'rgba(255,252,236,1)'); q.addColorStop(.085, 'rgba(255,250,226,1)'); q.addColorStop(.12, 'rgba(255,238,178,.62)'); q.addColorStop(.32, 'rgba(255,224,150,.2)'); q.addColorStop(1, 'rgba(255,214,130,0)'); g.fillStyle = q; g.fillRect(-256, -256, 512, 512);
    for (let k = 0; k < 14; k++) { const a = k / 14 * 6.2832 + .13, l = k & 1 ? 170 : 245, w = k & 1 ? .035 : .055, e = g.createRadialGradient(0, 0, 20, 0, 0, l); e.addColorStop(0, 'rgba(255,244,206,.34)'); e.addColorStop(1, 'rgba(255,236,180,0)'); g.fillStyle = e; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - w) * l, Math.sin(a - w) * l); g.lineTo(Math.cos(a + w) * l, Math.sin(a + w) * l); g.fill(); } });
}

export function montaVerao(G, P, dirSol, relogio, corCeu, leve) {
  const { L, N, DS, TX, TY, TNX, TNY, HWA, ptAt, elv, idxOf, CIR } = G, g = new T.Group(), lixo = [], uso = o => { lixo.push(o); return o; }, r = sorteio(612), anda = [];
  const plano = uso(new T.PlaneGeometry(1, 1)), as = Math.atan2(dirSol[2], dirSol[0]), ceu = new T.Group(), nuv = new T.Group(); g.add(ceu); ceu.add(nuv);
  // ---------- nuvens em volta de todo o horizonte, maiores no alto ----------
  const TN = [0, 1, 2, 3, 4, 5].map(n => { const t = uso(textura(pintaNuvem(n))); return uso(new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false, side: T.DoubleSide })); });
  const NU = []; for (let k = 0; k < 34; k++) { const baixa = k < 20, az = (baixa ? k / 20 : (k - 20) / 14) * 6.2832 + (r() - .5) * .22, el = baixa ? .035 + r() * .06 : .2 + r() * .3, w = baixa ? 1500 + r() * 1500 : 2300 + r() * 1700; NU.push([az, el, w, k]); }
  for (const [az, el, w, k] of NU) { // o disco do sol fica livre
    let d = (az - as + 9.4248) % 6.2832 - 3.1416; if (Math.abs(d) < .3 && el > .15) continue;
    const m = new T.Mesh(plano, TN[k % 6]), R = 9000; m.position.set(Math.cos(az) * R * Math.cos(el), Math.sin(el) * R + w * .2, Math.sin(az) * R * Math.cos(el)); m.scale.set(d > 0 ? w : -w, w * .547, 1); m.lookAt(0, 0, 0); m.renderOrder = -4; nuv.add(m); }
  // ---------- sol ----------
  const u = new T.Vector3(...dirSol).normalize(), sol = new T.Mesh(plano, uso(new T.MeshBasicMaterial({ map: uso(textura(pintaSol())), transparent: true, depthWrite: false, fog: false, blending: SOMA }))); sol.position.copy(u).multiplyScalar(9400); sol.scale.set(5200, 5200, 1); sol.lookAt(0, 0, 0); sol.renderOrder = -3; ceu.add(sol);
  // ---------- miragem: longe, o asfalto quente espelha o céu e treme ----------
  if (!leve) {
    const p = [], n = [], ix = []; for (let i = 0; i < N; i++) { const h = HWA[i] - .5, e = elv(i * DS) + .04, gr = (elv((i + 1) % N * DS) - elv((i + N - 1) % N * DS)) / (2 * DS), m = Math.hypot(1, gr); for (const s of [-1, 1]) { p.push(TX[i] - TNY[i] * h * s, e, TY[i] + TNX[i] * h * s); n.push(-gr * TNX[i] / m, 1 / m, -gr * TNY[i] / m); } const a = i * 2, b = (i + 1) % N * 2; ix.push(a, a + 1, b + 1, a, b + 1, b); }
    const q = uso(new T.BufferGeometry()); q.setAttribute('position', new T.Float32BufferAttribute(p, 3)); q.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); q.setIndex(ix);
    const mi = uso(new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uT: relogio, uC: corCeu }, vertexShader: 'varying vec3 w,n;void main(){n=normal;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
      fragmentShader: `varying vec3 w,n;uniform float uT;uniform vec3 uC;void main(){vec3 v=cameraPosition-w;float d=length(v),g=dot(v/d,normalize(n));float o=sin(d*.42+uT*2.3+sin(w.x*.7+uT*3.)*1.2)*.5+.5,p=sin(w.x*1.7+w.z*1.3+uT*4.1)*.5+.5;float a=smoothstep(.05,.017,g+(o-.5)*.012)*smoothstep(55.,105.,d)*smoothstep(520.,320.,d)*(.5+.32*o+.12*p);gl_FragColor=vec4(uC*1.04,clamp(a,0.,.78)*.8);
#include <colorspace_fragment>
}` })), o = new T.Mesh(q, mi); o.frustumCulled = false; o.renderOrder = 1; g.add(o);
  }
  // ---------- pandorgas sobre os campos do alto e da beira do rio ----------
  const cor2 = uso(new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })), PC = [['#e8262a', '#ffd21f'], ['#1f7ae0', '#ffffff'], ['#18a558', '#ffe14a'], ['#ff7a1a', '#7a2bd0'], ['#e83a9a', '#3ad0e8'], ['#12a84a', '#e01b24']], fio = [];
  const pipas = []; const solta = (s, d, h) => { const q = ptAt(s, d), y = P.terra(q[0], q[1]); pipas.push([q[0], Math.max(y, elv(s)) + h, q[1], y]); };
  for (let s = CIR.alto[0] - 160, k = 0; s < CIR.alto[1] - 250; s += 88, k++) solta(s, (k & 1 ? 1 : -1) * (34 + r() * 60), 24 + r() * 26);
  for (let s = CIR.beira[0] + 420, k = 0; s < CIR.beira[1]; s += 210, k++) solta(s, -(40 + r() * 50), 24 + r() * 22);
  pipas.forEach(([x, y, z, y0], k) => { const [a, b] = PC[k % 6].map(C), m = new Malha(), w = 1.7, H = 2.3, n = [0, 0, 1], t = [[0, H, 0], [w, H * .3, 0], [0, -H, 0], [-w, H * .3, 0], [0, H * .3, .25]]; [[0, 1, a], [1, 2, b], [2, 3, a], [3, 0, b]].forEach(([i, j, c]) => m.tri(t[i], t[j], t[4], c, 0, n));
    for (let i = 0; i < 7; i++) { const yy = -H - .7 - i * .75, xx = Math.sin(i * .9) * .35; m.tri([xx, yy, 0], [xx + .42, yy + .26, 0], [xx + .42, yy - .26, 0], i & 1 ? a : b, 0, n); m.tri([xx, yy, 0], [xx - .42, yy + .26, 0], [xx - .42, yy - .26, 0], i & 1 ? a : b, 0, n); }
    const o = new T.Mesh(uso(m.geo()), cor2); o.position.set(x, y, z); g.add(o); fio.push(x, y, z, x + 16, y0, z + 12); const f = r() * 6; anda.push((t, cx, cz) => { o.position.set(x + Math.sin(t * .5 + f) * 3, y + Math.sin(t * .8 + f * 2) * 1.6, z + Math.cos(t * .43 + f) * 2.4); o.rotation.set(-.25, Math.atan2(cx - x, cz - z), Math.sin(t * 1.1 + f) * .28); }); });
  { const q = uso(new T.BufferGeometry()); q.setAttribute('position', new T.Float32BufferAttribute(fio, 3)); g.add(new T.LineSegments(q, uso(new T.LineBasicMaterial({ color: '#f4f4f0', transparent: true, opacity: .35 })))); }
  // ---------- rio: barcos descendo e subindo o Taquari ----------
  const RIO = [[-598, 1500], [-779, 1650], [-878, 1800], [-971, 1950], [-1030, 2100], [-1076, 2250], [-1134, 2400], [-1201, 2550], [-1259, 2700], [-1284, 2850], [-1266, 3000]], rio = new T.CatmullRomCurve3(RIO.map(([x, y]) => new T.Vector3(x, 0, y))), agua = P.nivel ? P.nivel(-971, 1950) : P.terra(-971, 1950) + 1.2, lam = uso(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
  const barco = (a, b, toldo) => { const m = new Malha(), A = C(a), B = C(b), br = C('#f6f6f2'), L2 = 4.6, w = 1.35; for (const s of [-1, 1]) { m.quad([-L2, 0, s * w * .8], [L2 * .45, 0, s * w * .8], [L2 * .5, 1.1, s * w], [-L2, 1, s * w], A); m.quad([L2 * .45, 0, s * w * .8], [L2 * .95, .1, 0], [L2 * 1.1, 1.35, 0], [L2 * .5, 1.1, s * w], A); m.quad([-L2, .8, s * w * 1.01], [L2 * .5, .9, s * w * 1.01], [L2 * .5, 1.1, s * w * 1.02], [-L2, 1, s * w * 1.02], B); }
    m.quad([-L2, 0, -w * .8], [-L2, 0, w * .8], [-L2, 1, w], [-L2, 1, -w], A); m.quad([-L2, .7, -w], [L2 * .5, .8, -w], [L2 * .5, .8, w], [-L2, .7, w], C('#d8cdb4')); m.tri([L2 * .5, 1.05, -w], [L2 * 1.1, 1.3, 0], [L2 * .5, 1.05, w], br, 0, [0, 1, 0]);
    if (toldo) { m.box(-1, 2.9, 0, 2.6, .08, 1.35, 0, B); for (const x of [-3.4, 1.4]) for (const z of [-1.15, 1.15]) m.box(x, 1.8, z, .05, 1.1, .05, 0, br); } else m.box(.8, 1.4, 0, .1, .45, 1, 0, C('#8fc4dc'));
    for (const s of [-1, 1]) m.quad([-L2, .06, s * .5], [-L2 - 13, .05, s * 4.2], [-L2 - 13, .05, s * 2.6], [-L2, .06, s * .2], C('#eaf4f8')); return new T.Mesh(uso(m.geo()), lam); };
  [['#f4f4f0', '#d8262a', 1, .02, .011], ['#1f5fb8', '#ffffff', 0, .3, -.018], ['#ffffff', '#ffb21a', 1, .55, .009], ['#12804a', '#f4f4f0', 0, .8, .014]].forEach(([a, b, t, u0, v], k) => { const o = barco(a, b, t), p = new T.Vector3(), q = new T.Vector3(); g.add(o); anda.push(tm => { let f = (u0 + v * tm * .55) % 2; if (f < 0) f += 2; const volta = f > 1, e = volta ? 2 - f : f, d = (v > 0) !== volta ? .004 : -.004; rio.getPoint(clamp(e, .005, .995), p); rio.getPoint(clamp(e + d, 0, 1), q); const dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz) || 1, des = (k - 1.5) * 17; o.position.set(p.x - dz / l * des, agua + .02 + Math.sin(tm * 1.4 + k) * .05, p.z + dx / l * des); o.rotation.y = -Math.atan2(dz, dx); }); });
  // ---------- garças em bando ----------
  { const m = new Malha(), b = C('#ffffff'), c = C('#d8dde2'); m.tri([0, 0, .3], [0, 0, -.35], [1.5, .5, -.25], b, 0, [0, 1, 0]); m.tri([0, 0, -.35], [0, 0, .3], [-1.5, .5, -.25], c, 0, [0, 1, 0]); m.tri([-.1, 0, 0], [.1, 0, 0], [0, 0, 1], b, 0, [0, 1, 0]); const q = uso(m.geo());
    for (let b0 = 0; b0 < 3; b0++) { const B = new T.Group(), av = []; for (let k = 0; k < 7; k++) { const o = new T.Mesh(q, cor2), l = Math.ceil(k / 2); o.position.set((k & 1 ? 1 : -1) * l * 2.6, 0, -l * 2.4); B.add(o); av.push(o); } g.add(B); const c0 = [[-1000, 1700, 260], [-1500, 2450, 300], [-2150, 2250, 330]][b0]; anda.push(t => { const a = t * .045 * (b0 & 1 ? -1 : 1) + b0 * 2; B.position.set(c0[0] + Math.cos(a) * c0[2], agua + 62 + b0 * 26, c0[1] + Math.sin(a) * c0[2]); B.rotation.y = -a + (b0 & 1 ? Math.PI : 0); av.forEach((o, k) => { o.scale.y = Math.sin(t * 7 + k * .8) * 1.5; }); }); } }
  // ---------- guarda-sóis e caixas de isopor onde há gente tomando mate na beira da rua ----------
  { const m = new Malha(), CO = [['#e8262a', '#ffffff'], ['#1f7ae0', '#ffffff'], ['#ffc21a', '#ffffff'], ['#18a558', '#ffe98a'], ['#ff7a1a', '#ffffff']].map(q => q.map(C)), fe = C('#e8e8e4');
    (CIR.praia || []).forEach(([x, z], k) => { const y = P.pe(x, z) - .05, [a, b] = CO[k % 5], t = r() * 6; m.box(x, y + 1.15, z, .035, 1.15, .035, 0, fe); for (let i = 0; i < 10; i++) { const p = t + i * .62832, q = p + .62832, R = 1.45, A = [x + Math.cos(p) * R, y + 1.95, z + Math.sin(p) * R], B = [x + Math.cos(q) * R, y + 1.95, z + Math.sin(q) * R], M = p + .314; m.tri([x, y + 2.5, z], B, A, i & 1 ? a : b, 0, [Math.cos(M) * .4, .9, Math.sin(M) * .4]); }
      m.box(x + Math.cos(t) * .8, y + .2, z + Math.sin(t) * .8, .3, .2, .2, t, C('#f4f6f8')); m.box(x + Math.cos(t) * .8, y + .43, z + Math.sin(t) * .8, .32, .04, .22, t, a); });
    if (m.k) { const o = new T.Mesh(uso(m.geo()), lam); o.castShadow = o.receiveShadow = true; g.add(o); } }
  return { g, quadro(G) { const t = G.time; ceu.position.set(G.cam.x, G.camE + G.CAMH, G.cam.y); nuv.rotation.y = (t % 3600) * .0006; for (const f of anda) f(t, G.cam.x, G.cam.y); }, dispose() { lixo.forEach(o => o.dispose()); } };
}
