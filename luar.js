// Pista 17, "Da Lua ao Sol": o que se vê da madrugada ao amanhecer. A hora (0 a 1) vem do jogo em window.LBKLUAR.k (circuitos/17-da-lua-ao-sol/luar.js).
// Céu com lua cheia, aurora do lado certo do horizonte (leste, por cima do rio), nuvens de algodão que pegam cor, brilho da lua e do sol na
// água, iates e lanchas navegando com luz de bordo e esteira, lâmpadas na pista flutuante, tochas na areia e o chafariz iluminado.
// REAL: os rumos do nascente e do poente da lua cheia no fim do verão em Lajeado (sol a uns 97 graus; a lua vai do nordeste ao oeste).
// INVENTADO: barcos, lâmpadas, tochas, enfeites; a lua e o sol andam mais depressa do que de verdade, para caber numa corrida.
import * as T from './three.module.min.js';
import { Malha, C, clamp, textura, tela, sorteio, suave } from './malha.js';
import { LUZ, mistura } from './ceu.js';
import { aparencia, POSE } from './pessoas.js';
import { pintaNuvem } from './verao.js';

export const kLuar = () => (window.LBKLUAR ? window.LBKLUAR.k : 0);
const rumo = (az, el) => [Math.cos(az) * Math.cos(el) * 100, Math.sin(el) * 100, Math.sin(az) * Math.cos(el) * 100], AZS = .47; // nascer do sol no fim de dezembro em Lajeado: 117 graus (leste-sudeste), quase no alinhamento da BR-386
const N0 = { ...LUZ.noite, topo: C('#0a1440'), hor: C('#33428a'), nuv: C('#4a5796'), cob: .2, morro: C('#141b40'), sol: C('#bccaff'), si: 1.15, ceu: C('#8f9fdc'), ter: C('#4a4866'), hi: 1.2, nev: C('#2a3468'), n0: 170, n1: 1700 },
  AZUL = { ...N0, topo: C('#1a2f7c'), hor: C('#6a72b4'), nuv: C('#7f7fb8'), cob: .26, morro: C('#242b55'), sol: C('#c8c4ee'), si: .5, ceu: C('#a3a8da'), ter: C('#565270'), hi: 1.35, nev: C('#5a62a0'), n0: 180, n1: 1800 },
  ROSA = { ...N0, topo: C('#36579f'), hor: C('#e59a92'), nuv: C('#f2a0a4'), cob: .3, morro: C('#4b4a70'), sol: C('#ffb596'), si: .62, ceu: C('#cdb9d2'), ter: C('#77687a'), hi: 1.35, nev: C('#c79aa6'), n0: 190, n1: 2000 },
  OURO = { ...N0, topo: C('#4b80c8'), hor: C('#ffc794'), nuv: C('#ffd2ae'), cob: .3, morro: C('#6d6f88'), sol: C('#ffb873'), si: 1.9, ceu: C('#dccfdc'), ter: C('#8d7c70'), hi: 1.2, nev: C('#ecc2a2'), n0: 210, n1: 2200 },
  SOL = { ...N0, topo: C('#3d86d8'), hor: C('#ffe0b4'), nuv: C('#fff0da'), cob: .28, morro: C('#6e8a86'), sol: C('#ffd192'), si: 2.75, ceu: C('#dbe4f4'), ter: C('#9a8b74'), hi: 1.3, nev: C('#f0d9ba'), n0: 260, n1: 2500 };
// lua: na largada está no nordeste, por cima do rio; no fim, baixa no oeste. Sol: aparece no horizonte com k perto de 0,7
export const azLua = k => -.66 - 2.0 * suave(.36, .9, k), elLua = k => .36 - .2 * suave(.4, 1, k), elSol = k => -.09 + .2 * clamp((k - .45) / .55, 0, 1) + .09 * suave(.88, 1, k); // na chegada ele já passou da passarela
export function luzLuar(k) {
  const s = (a, b) => suave(a, b, k), l = { ...(k < .44 ? mistura(N0, AZUL, s(.24, .44)) : k < .6 ? mistura(AZUL, ROSA, s(.44, .6)) : k < .78 ? mistura(ROSA, OURO, s(.6, .78)) : mistura(OURO, SOL, s(.78, 1))) };
  l.dir = k < .46 ? rumo(azLua(k), Math.max(.42, elLua(k))) : rumo(AZS, Math.max(.2, elSol(k) + .1)); // a luz troca de dono quando as duas são fracas
  return l;
}
// o que o céu precisa além da luz comum
export function ceuLuar(U, k) {
  U.uLua.value.set(...rumo(azLua(k), elLua(k))).normalize(); U.uLuaV.value = 1 - .62 * suave(.5, .95, k); U.uSol.value.set(...rumo(AZS, elSol(k))).normalize();
  const f = suave(.26, .56, k) * (1 - .55 * suave(.75, 1, k)); U.uAurora.value.set(1 * f, (.42 + .2 * suave(.6, .9, k)) * f, (.2 + .1 * suave(.7, 1, k)) * f);
}

export function montaLuar(G, P, tempo, rio, leve) {
  const { CIR, D, TNX, TNY, HWA, WLA, WRA, ptAt, elv, idxOf } = G, R = CIR.rio16, g = new T.Group(), lixo = [], uso = o => { lixo.push(o); return o; }, r = sorteio(1717);
  const FA = CIR.flut[0][0], FB = CIR.flut[0][1], ZA = rio.nivel, LR = rio.lado;
  // ---------- nuvens de algodão em volta do horizonte: pegam a cor da hora ----------
  const plano = uso(new T.PlaneGeometry(1, 1)), ceu = new T.Group(); g.add(ceu);
  const MN = [0, 1, 2, 3, 4, 5].map(n => uso(new T.MeshBasicMaterial({ map: uso(textura(pintaNuvem(n))), transparent: true, depthWrite: false, fog: false, side: T.DoubleSide })));
  for (let k = 0; k < 22; k++) { const az = k / 22 * 6.2832 + (r() - .5) * .2, el = k % 3 ? .04 + r() * .06 : .17 + r() * .16, w = k % 3 ? 1300 + r() * 1300 : 1900 + r() * 1300, m = new T.Mesh(plano, MN[k % 6]), q = 9000; m.position.set(Math.cos(az) * q * Math.cos(el), Math.sin(el) * q + w * .16, Math.sin(az) * q * Math.cos(el)); m.scale.set(k & 1 ? w : -w, w * .5, 1); m.lookAt(0, 0, 0); m.renderOrder = -4; ceu.add(m); }
  // ---------- brilho da lua e do sol na água: um véu somado por cima do rio ----------
  const UB = { uT: tempo, uL: { value: new T.Vector3(0, 1, 0) }, uCL: { value: new T.Color() }, uS: { value: new T.Vector3(0, 1, 0) }, uCS: { value: new T.Color() } };
  const mb = uso(new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: UB, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: 'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader: `varying vec3 w;uniform float uT;uniform vec3 uL,uCL,uS,uCS;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float trilha(vec3 V,vec3 L,vec3 m,float d){vec2 a=normalize(-V.xz),b=normalize(L.xz);float c=max(0.,dot(a,b)),larga=pow(c,mix(60.,240.,smoothstep(20.,400.,d)));vec3 R=reflect(-V,m);return larga*(.10+1.5*smoothstep(.93,.995,dot(R,L)))+pow(max(0.,dot(R,L)),260.)*.8;}
void main(){vec3 V=cameraPosition-w;float d=length(V);V/=d;vec2 p=w.xz;float t=uT;vec3 m=normalize(vec3((n(p*.9+t*.7)-.5)*.34+(n(p*2.7-t*1.1)-.5)*.22,1.,(n(p*.8+9.-t*.6)-.5)*.34+(n(p*2.3+t*1.3)-.5)*.22));
gl_FragColor=vec4(uCL*trilha(V,normalize(uL),m,d)+uCS*trilha(V,normalize(uS),m,d),1.);
#include <colorspace_fragment>
}` }));
  for (const q of D.water || []) { const v = []; let a0 = 1e9, a1 = -1e9; for (let i = 0; i < q.length; i += 2) { v.push(new T.Vector2(q[i], q[i + 1])); a0 = Math.min(a0, q[i]); a1 = Math.max(a1, q[i]); } if (a1 - a0 < 600) continue; if (v[0].distanceTo(v[v.length - 1]) < .1) v.pop(); let tr; try { tr = T.ShapeUtils.triangulateShape(v, []); } catch { continue; } const ge = uso(new T.BufferGeometry()); ge.setAttribute('position', new T.Float32BufferAttribute(v.flatMap(p => [p.x, ZA + .03, p.y]), 3)); ge.setIndex(tr.flat()); const o = new T.Mesh(ge, mb); o.renderOrder = 3; o.frustumCulled = false; g.add(o); }
  // ---------- barcos ----------
  const cores = uso(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })), aceso = uso(new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })), branco = C('#f7f7f3'), azul = C('#14284f'), vidro = C('#1b2632'), teca = C('#b98a55'), ouro = C('#ffd98c'), inox = C('#dfe3e6');
  // casco em seções: proa afinada e levantada, popa reta
  const casco = (m, L, B, H, cor, faixa) => { const n = 9, S = []; for (let k = 0; k <= n; k++) { const u = k / n, x = -L + 2 * L * u, f = u < .55 ? 1 : Math.sqrt(Math.max(0, 1 - Math.pow((u - .55) / .45, 2.2))); S.push([x, B * (.92 * f + .02), H * (1 + .45 * u * u), B * .62 * f]); }
    for (let k = 0; k < n; k++) { const [x, b, h, q] = S[k], [X, Bq, Hq, Q] = S[k + 1]; for (const s of [-1, 1]) { m.quad([x, -.5, s * q], [X, -.5, s * Q], [X, Hq * .72, s * Bq], [x, h * .72, s * b], cor); m.quad([x, h * .72, s * b], [X, Hq * .72, s * Bq], [X, Hq, s * Bq], [x, h, s * b], faixa); } m.quad([x, h, -b], [X, Hq, -Bq], [X, Hq, Bq], [x, h, b], teca, null, [0, 1, 0]); }
    const [x, b, h, q] = S[0]; m.quad([x, -.5, -q], [x, -.5, q], [x, h, b], [x, h, -b], cor); };
  const janela = (m, z, x0, x1, B, h0, h1, vao = 1.5) => { for (const s of [-1, 1]) for (let x = x0; x < x1 - .3; x += vao) m.box(Math.min(x + vao * .38, x1), (h0 + h1) / 2, s * (B + .015), vao * .36, (h1 - h0) / 2, .02, 0, z); };
  const faz = (tipo, n) => { // tipo 1 = iate, 0 = lancha
    const m = new Malha(), a = new Malha(), gr = new T.Group(), L = tipo ? 11 + (n % 3) * 1.6 : 4.8 + (n % 3) * .6, B = tipo ? 2.9 : 1.45, H = tipo ? 1.75 : .95, escuro = n % 4 === 2;
    casco(m, L, B, H, escuro ? azul : branco, escuro ? azul : n % 3 === 1 ? C('#8c1f2a') : branco);
    if (tipo) { m.box(-L * .08, H + 1.15, 0, L * .52, 1.1, B * .82, 0, branco); janela(a, ouro, -L * .56, L * .4, B * .82, H + .75, H + 1.75); m.box(L * .47, H + 1.35, 0, .1, .6, B * .7, 0, vidro); m.box(-L * .14, H + 2.32, 0, L * .6, .08, B * .93, 0, branco);
      m.box(-L * .04, H + 3.1, 0, L * .3, .75, B * .62, 0, branco); janela(a, ouro, -L * .3, L * .22, B * .62, H + 2.8, H + 3.5, 1.3); m.box(-L * .12, H + 3.95, 0, L * .42, .07, B * .78, 0, branco); for (const s of [-1, 1]) { m.box(-L * .4, H + 3.15, s * B * .72, .05, .8, .05, 0, inox); m.box(-L * .62, H + 2.85, s * B * .88, L * .1, .03, .03, 0, inox); }
      m.box(-L * .1, H + 4.7, 0, .12, .75, .12, 0, branco); m.box(-L * .1, H + 5.1, 0, .1, .06, 1, 0, branco); a.box(-L * .12, H + 3.84, 0, L * .4, .03, B * .8, 0, ['#ff5ac8', '#5ad0ff', '#ffb03a'].map(C)[n % 3]); a.box(-L * .3, .4, 0, L * .66, .05, B * .93, 0, C('#48b8ff')); // fita de luz e luz na linha d'água
    } else { m.box(L * .22, H + .42, 0, L * .2, .4, B * .7, 0, branco); m.quad([L * .42, H + .7, -B * .68], [L * .42, H + .7, B * .68], [L * .22, H + 1.35, B * .6], [L * .22, H + 1.35, -B * .6], vidro); m.box(-L * .78, H + .3, 0, L * .12, .32, B * .8, 0, C('#efe6d2')); m.box(-L * .1, H + 1.9, 0, L * .3, .05, B * .82, 0, escuro ? azul : C('#c23a2c')); for (const s of [-1, 1]) for (const x of [-.36, .16]) m.box(L * x, H + .95, s * B * .76, .04, .95, .04, 0, inox); a.box(-L * .1, H + 1.82, 0, L * .26, .03, .06, 0, ouro); a.box(-L * .3, .24, 0, L * .66, .04, B * .93, 0, C('#48b8ff')); }
    const o = new T.Mesh(uso(m.geo()), cores), l = new T.Mesh(uso(a.geo()), aceso); o.castShadow = false; gr.add(o, l); g.add(gr);
    const gente = []; const q = tipo ? 8 : 4; for (let k = 0; k < q; k++) { const cima = tipo && k > 4; gente.push({ dx: tipo ? cima ? -L * (.2 + .06 * (k - 4)) : -L * (.62 + .07 * k) : -L * (.05 + .16 * k), dz: (k % 2 ? 1 : -1) * B * (cima ? .45 : .5), dy: tipo ? cima ? H + 2.42 : H * 1.02 : H * 1.02, ap: aparencia(900 + n * 11 + k, 'fan', false), pose: [POSE.torce, POSE.aceno, POSE.palma, POSE.torce, POSE.filma][(k + n) % 5], fase: r() }); }
    return { gr, L, B, H, tipo, gente }; };
  // esteira: V de espuma atrás do barco
  const te = uso(textura(tela(128, 256, c => { c.clearRect(0, 0, 128, 256); const q = sorteio(5); for (let k = 0; k < 2600; k++) { const v = q(), beira = q() < .7, x = 64 + (q() < .5 ? -1 : 1) * (beira ? (10 + 46 * v) * (.86 + q() * .16) : q() * (8 + 14 * v)), a = (1 - v) * (.25 + q() * .5); c.fillStyle = `rgba(255,255,255,${a})`; c.beginPath(); c.arc(x, 4 + v * 246, .8 + q() * 2.2, 0, 7); c.fill(); } }))), mw = uso(new T.MeshBasicMaterial({ map: te, transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })), gw = uso(new T.PlaneGeometry(1, 1)); gw.rotateX(-Math.PI / 2); gw.rotateY(-Math.PI / 2); gw.translate(-.5, 0, 0);
  // largura livre do rio a partir da pista, a cada 10 m; os barcos andam em voltas fechadas, longe da ponte, da pista e das margens
  const livre = s => { let d = 14, ult = 14; for (; d < 230; d += 5) { const q = ptAt(s, LR * d); if (Math.abs(P.nivel(q[0], q[1]) - ZA) > .4) break; ult = d; } return ult; };
  const barcos = [], volta = (s0, s1, f0, f1, n, tipo) => {
    const LV = []; for (let s = s0; s <= s1 + 1; s += 10) LV.push(livre(s)); const mn = LV.map((_, k) => Math.min(...LV.slice(Math.max(0, k - 4), k + 5))), larg = s => { const u = clamp((s - s0) / 10, 0, mn.length - 1), i = Math.min(mn.length - 2, u | 0); return mn[i] + (mn[i + 1] - mn[i]) * (u - i); };
    const d = (s, f) => 24 + (Math.max(30, larg(s) - 14) - 24) * f, pts = [], m = (s0 + s1) / 2, h = (s1 - s0) / 2; if (Math.min(...mn) < 46) return;
    for (let k = 0; k < 120; k++) { const a = k / 120 * 6.2832, e = 5, c = Math.cos(a), z = Math.sin(a), s = m + h * Math.sign(c) * Math.pow(Math.abs(c), 2 / e), f = (f0 + f1) / 2 + (f1 - f0) / 2 * Math.sign(z) * Math.pow(Math.abs(z), 2 / e); pts.push(ptAt(s, LR * d(s, f))); }
    let L = 0; const ac = [0]; for (let k = 0; k < 120; k++) { const p = pts[k], q = pts[(k + 1) % 120]; L += Math.hypot(q[0] - p[0], q[1] - p[1]); ac.push(L); }
    const at = u => { u = ((u % L) + L) % L; let i = 0, j = 120; while (j - i > 1) { const q = (i + j) >> 1; if (ac[q] <= u) i = q; else j = q; } const f = (u - ac[i]) / (ac[i + 1] - ac[i] || 1), p = pts[i], q = pts[(i + 1) % 120]; return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; };
    const v = tipo ? 4.2 : 8.5; for (let k = 0; k < n; k++) { const b = faz(tipo, barcos.length), w = new T.Mesh(gw, mw); w.scale.set(b.L * (tipo ? 3.2 : 4.6), 1, b.B * (tipo ? 4.2 : 4.6)); w.renderOrder = 4; g.add(w); barcos.push({ ...b, w, at, L0: L * k / n + r() * 8, v, f: r() * 6, o: { position: b.gr.position, rotation: b.gr.rotation } }); } };
  const U0 = R.ponte + 95, U1 = FB - 40, V = (U1 - U0) / 4;
  for (let k = 0; k < 4; k++) { const a = U0 + V * k + 14, b = U0 + V * (k + 1) - 14; volta(a, b, 0, .2, k % 2 ? 3 : 5, k % 2); volta(a, b, .36, .78, k % 2 ? 4 : 3, k % 2 ? 0 : 1); }
  volta(CIR.areia[0][0] - 40, R.ponte - 80, .25, .95, 3, 1);
  for (const b of barcos) rio.lanchas.push({ o: b.o, gente: b.gente, movel: 1 });
  // ---------- lâmpadas da pista flutuante, tochas da areia, varal do parque ----------
  const pontos = [], fogos = []; { const m = new Malha(), ferro = C('#3a3f47'), mad = C('#6f4e2d'), lz = new Malha();
    for (let s = FA + 6; s < FB - 4; s += 12) for (const sd of [-1, 1]) { const i = idxOf(s), q = ptAt(s, sd * (HWA[i] + .62)), e = elv(s); m.box(q[0], e + .9, q[1], .035, .9, .035, 0, ferro); lz.box(q[0], e + 1.86, q[1], .11, .13, .11, .78, C('#ffe2a0')); pontos.push([q[0], e + 1.86, q[1], s, 0]); }
    for (const [a, b] of CIR.areia) for (let s = a + 8; s < b - 4; s += 15) for (const sd of [-1, 1]) { const i = idxOf(s), q = ptAt(s, sd * ((sd < 0 ? WLA : WRA)[i] + .5)), e = P.pe(q[0], q[1]); if (Math.abs(P.nivel(q[0], q[1]) - ZA) < .05 && e < ZA + .1) continue; m.box(q[0], e + .9, q[1], .05, .9, .05, 0, mad); m.box(q[0], e + 1.8, q[1], .1, .12, .1, 0, ferro); fogos.push([q[0], e + 2.05, q[1], r() * 9]); }
    const o = new T.Mesh(uso(m.geo()), cores), l = new T.Mesh(uso(lz.geo()), aceso); g.add(o, l); }
  // calçadão do parque: varal de lâmpadas acompanhando a Osvaldo Aranha
  { const p = []; for (let s = R.parque ? CIR.rio16.osv - 110 : 0; s < CIR.areia[0][0] - 12; s += 3) { const i = idxOf(s); for (const sd of [-1, 1]) { const q = ptAt(s, sd * ((sd < 0 ? WLA : WRA)[i] + .3)), u = (s % 18) / 18; pontos.push([q[0], elv(s) + 4.2 - 1.1 * 4 * u * (1 - u), q[1], s, 1 + (s / 3 | 0) % 4]); } } }
  // sombra e som não mudam; quadro() anima
  const CF = ['#ff4fa0', '#49c8ff', '#ffd23f', '#7dff8a'].map(C), CL = C('#ffe0a0'), PC = C('#5a4826'), LZ = [C('#ffe2a0'), ...['#ffd98c', '#ff9ac0', '#9ad8ff', '#ffe98a'].map(C)], VM = C('#ff3a30'), VD = C('#38ff7a'), BR = C('#ffffff'), AZ = C('#1c4a78'), FG = C('#ff9a3a'), FP = C('#6b3a12');
  const tmp = new T.Vector3(), chafC = rio.chafariz, limpoC = new T.Color();
  return {
    g, dispose() { for (const o of lixo) o.dispose(); }, barcos,
    quadro(G, l, cam, camY) {
      const k = kLuar(), t = G.time, noi = clamp(1 - suave(.42, .72, k), 0, 1); ceu.position.set(cam.x, camY, cam.y);
      for (const m of MN) { m.color.copy(l.nuv); m.opacity = .34 + .6 * suave(.3, .7, k); }
      aceso.color.setScalar(.28 + .72 * noi); mw.opacity = .42 + .4 * (1 - noi); mw.color.copy(limpoC.copy(l.ceu).lerp(BR, 1 - noi));
      tmp.set(...rumo(azLua(k), elLua(k))).normalize(); UB.uL.value.copy(tmp); UB.uCL.value.set('#cdd8ff').multiplyScalar(.95 * (1 - suave(.42, .75, k)));
      tmp.set(...rumo(AZS, Math.max(.03, elSol(k)))).normalize(); UB.uS.value.copy(tmp); UB.uCS.value.set('#ff9a55').lerp(limpoC.set('#ffd89a'), suave(.7, 1, k)).multiplyScalar(.9 * suave(.42, .74, k));
      for (const b of barcos) { const u = b.L0 + t * b.v, p = b.at(u), q = b.at(u + 3), a = Math.atan2(q[1] - p[1], q[0] - p[0]), y = ZA + .06 * Math.sin(t * 1.2 + b.f); b.gr.position.set(p[0], y, p[1]); b.gr.rotation.set(0, -a, 0); b.gr.rotation.z = (b.tipo ? .008 : .045) + .014 * Math.sin(t * 1.4 + b.f); b.w.position.set(p[0] - Math.cos(a) * b.L * .5, ZA + .05, p[1] - Math.sin(a) * b.L * .5); b.w.rotation.y = -a; b.a = a; }
    },
    // halos e poças de luz (usa o mesmo desenho de partículas dos postes)
    luzes(noi, t, cam, dx, dy, halo, poca) {
      const ve = (x, y, m) => { const z = (x - cam.x) * dx + (y - cam.y) * dy; return z > -8 && z < m; }; if (noi < .03) return;
      for (const [x, h, y, s, c] of pontos) if (ve(x, y, c ? 150 : 210)) { halo(x, h, y, (c ? .55 : 1.25) * noi, LZ[c]); if (!c && ve(x, y, 90)) poca(x, elv(s) + .05, y, 5.2 * noi, PC); }
      for (const [x, h, y, f] of fogos) if (ve(x, y, 210)) { const q = 1 + .22 * Math.sin(t * 11 + f) + .12 * Math.sin(t * 23 + f * 3); halo(x, h + .12, y, 1.5 * q * noi, FG); halo(x, h, y, .6 * q, CL); if (ve(x, y, 100)) poca(x, h - 1.98, y, 7.5 * q * noi, FP); }
      for (const b of barcos) { const p = b.gr.position; if (!ve(p.x, p.z, 900)) continue; const c = Math.cos(b.a), s = Math.sin(b.a), at = (u, w) => [p.x + c * u - s * w, p.z + s * u + c * w], E = b.tipo ? 1 : .55, topo = b.tipo ? b.H + 5.6 : b.H + 2.1; let q = at(-b.L * .1, 0); halo(q[0], p.y + topo, q[1], 1.6 * E * noi, BR); q = at(b.L * .8, -b.B * .6); halo(q[0], p.y + b.H + .5, q[1], 1 * E * noi, VM); q = at(b.L * .8, b.B * .6); halo(q[0], p.y + b.H + .5, q[1], 1 * E * noi, VD); poca(p.x, ZA + .07, p.z, b.L * 3.2 * noi, AZ); if (b.tipo) { q = at(-b.L * .1, 0); halo(q[0], p.y + b.H + 1.6, q[1], 13 * noi, PC); const f = CF[(t * 1.6 + b.f | 0) % 4]; q = at(-b.L * .72, 0); halo(q[0], p.y + b.H + 2, q[1], 5.5 * noi * (.7 + .3 * Math.sin(t * 8)), f); } }
      if (chafC && ve(chafC[0], chafC[2], 220)) for (let k = 0; k < 6; k++) { const a = k / 6 * 6.2832, c = CF[(k + (t * .5 | 0)) % 4]; halo(chafC[0] + Math.cos(a) * 3.4, chafC[1] + 1, chafC[2] + Math.sin(a) * 3.4, 4.2 * noi, c); poca(chafC[0] + Math.cos(a) * 4, chafC[1] + .12, chafC[2] + Math.sin(a) * 4, 7 * noi, c); }
    },
  };
}
