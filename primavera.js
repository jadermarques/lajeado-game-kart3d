// Pista 19, "Primavera Florida": árvores floridas nas calçadas, tapete de pétalas, pétalas caindo e levantadas pelos karts,
// canteiros, borboletas e nuvens. Tudo é enfeite: nada disso fica no caminho do kart nem muda a aderência.
// As ruas são reais; a árvore de cada ponto é INVENTADA, escolhida pelo nome da rua (CIR.flora, em circuitos/19-primavera-florida/circuito.js).
import * as T from './three.module.min.js';
import { C, tela, textura, sorteio } from './malha.js';
import { arvore, moita, matPlanta } from './natureza.js';
import { pintaNuvem } from './verao.js';

// espécie: [desenho da copa, cores da copa, cores das pétalas no chão e no ar]
const ESP = {
  ipe: ['flor', ['#ffc810', '#ffd733', '#fbb800'], ['#ffd21c', '#f6b400']],
  rosa: ['flor', ['#ee6fae', '#f58cc0', '#e2589c'], ['#f58cc0', '#e066a4']],
  jaca: ['flor', ['#8d7be6', '#9f8df0', '#7a68d8'], ['#a293f2', '#7f6ddb']],
  cereja: ['flor', ['#ffd0e0', '#ffe2ec', '#fbbdd3'], ['#ffdce8', '#f8bcd2']],
  branca: ['laranja', ['#ffffff', '#f2f7e4', '#fffbe8'], ['#ffffff', '#f3efdc']],
  lilas: ['cinamomo', ['#ffffff', '#f3ecff', '#e9f3e0'], ['#cdb6f2', '#b79be6']],
};
const CANTEIRO = ['#ff5d8f', '#ffd23a', '#ffffff', '#ff7a3c', '#c77bff', '#f0364f'];

// folha de recortes com o mesmo mapa de natureza.js (copa em 0..384, casca em 390..512), trocando folha por flor
function pintaCopa(tipo) {
  const r = sorteio(tipo.length * 77), c = tela(1024, 512, g => {
    const flor = (x, y, R, tons, miolo) => { const a0 = r() * 6.28; for (let k = 0; k < 5; k++) { const a = a0 + k * 1.2566; g.fillStyle = tons[(r() * tons.length) | 0]; g.beginPath(); g.ellipse(x + Math.cos(a) * R * .55, y + Math.sin(a) * R * .55, R * .56, R * .4, a, 0, 6.29); g.fill(); } g.fillStyle = miolo; g.beginPath(); g.arc(x, y, R * .2, 0, 6.29); g.fill(); };
    const folha = (x, y, a, l, w, cor) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = cor; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .5, -w, l, 0); g.quadraticCurveTo(l * .5, w, 0, 0); g.fill(); g.restore(); };
    const ponto = () => { const a = r() * 6.28, d = Math.sqrt(r()) * 166 * (.8 + .2 * Math.sin(a * 5 + 1)); return [192 + Math.cos(a) * d, 192 + Math.sin(a) * d]; };
    g.save(); g.beginPath(); g.rect(0, 0, 384, 384); g.clip(); g.strokeStyle = '#6a5a48'; g.lineWidth = 3;
    for (let i = 0; i < 12; i++) { const a = r() * 6.28; g.beginPath(); g.moveTo(192, 192); g.quadraticCurveTo(192 + Math.cos(a) * 70, 192 + Math.sin(a) * 90, 192 + Math.cos(a + .3) * 150, 192 + Math.sin(a + .3) * 150); g.stroke(); }
    if (tipo === 'flor') for (let i = 0; i < 330; i++) { const k = i / 330, v = 176 + k * 79 | 0, t = [`rgb(${v},${v},${v})`, `rgb(${v - 14},${v - 14},${v - 14})`, `rgb(${Math.min(255, v + 10)},${Math.min(255, v + 10)},${Math.min(255, v + 10)})`]; flor(...ponto(), 13 + r() * 7, t, `rgb(${v - 30},${v - 34},${v - 38})`); } // cinza claro: quem dá a cor é cada árvore
    else { const V = ['#3f6b2a', '#4c7d32', '#5c8f3b', '#6da046', '#7fb052']; for (let i = 0; i < 520; i++) folha(...ponto(), r() * 6.28, 22 + r() * 16, 6 + r() * 4, V[Math.min(4, i / 520 * 5 | 0)]);
      for (let i = 0; i < (tipo === 'laranja' ? 95 : 190); i++) tipo === 'laranja' ? flor(...ponto(), 10 + r() * 5, ['#ffffff', '#fbf7ea', '#f1ecd8'], '#f2c230') : flor(...ponto(), 8 + r() * 5, ['#c9adf0', '#b795e6', '#dccaf8'], '#5b3a94'); }
    g.restore();
    g.fillStyle = '#6f6152'; g.fillRect(390, 0, 122, 384); for (let i = 0; i < 700; i++) { g.fillStyle = ['#57493b', '#85745f', '#64563f', '#918069'][i & 3]; g.fillRect(390 + r() * 118, r() * 384, 2 + r() * 3, 8 + r() * 26); }
  });
  const g = c.getContext('2d'), d = g.getImageData(0, 0, 1024, 512), a = d.data, f = tipo === 'flor' ? [205, 205, 205] : [92, 130, 66]; // cor no transparente, para a borda não escurecer
  for (let k = 0; k < a.length; k += 4) if (a[k + 3] < 20) { a[k] = f[0]; a[k + 1] = f[1]; a[k + 2] = f[2]; a[k + 3] = 1; }
  return textura(tela(1024, 512, q => q.putImageData(d, 0, 0)));
}
// pétalas espalhadas no chão, em ladrilho que se repete. Vermelho = brilho da pétala; azul = ordem em que ela aparece (o trecho
// com pouca flor mostra poucas pétalas inteiras, em vez de muitas pétalas apagadas)
function pintaChao() {
  const r = sorteio(1919), c = tela(512, 512, g => { g.fillStyle = 'rgba(225,0,255,.004)'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 950; i++) { const x = r() * 512, y = r() * 512, l = 6 + r() * 6, a = r() * 6.28; g.fillStyle = `rgb(${195 + r() * 60 | 0},0,${255 - i / 950 * 255 | 0})`; for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) { if (x + ox < -20 || x + ox > 532 || y + oy < -20 || y + oy > 532) continue; g.beginPath(); g.ellipse(x + ox, y + oy, l, l * .58, a, 0, 6.29); g.fill(); } } });
  const t = textura(c, true); t.colorSpace = ''; return t;
}
// a cor de cada árvore vale só para a copa (a casca fica marrom) e a pétala deixa passar um pouco de luz: o lado da sombra não apaga
const florida = m => { const a = m.onBeforeCompile; m.onBeforeCompile = s => { a(s); s.vertexShader = s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\nif(uv.x>.38)vColor.rgb=color.rgb;'); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'if(vMapUv.x<.38)outgoingLight+=diffuseColor.rgb*.2;\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'florida'; return m; };
const PET = `vec3 gira(vec3 v,float a,float b){float c=cos(a),s=sin(a);v.xy=mat2(c,s,-s,c)*v.xy;c=cos(b);s=sin(b);v.yz=mat2(c,s,-s,c)*v.yz;return v;}`;

export function montaPrimavera(G, P, PLN, banco, relogio, leve) {
  const { L, N, DS, TX, TY, TNX, TNY, HWA, S0, ptAt, elv, idxOf, onTrack, CIR } = G, g = new T.Group(), lixo = [], uso = o => { lixo.push(o); return o; }, r = sorteio(1919), M = new T.Matrix4(), Q = new T.Quaternion(), V1 = new T.Vector3(), V2 = new T.Vector3();
  const FL = CIR.flora, trecho = s => FL.find(f => s >= f[0] && s < f[1]) || FL[0], pet = {}; for (const k in ESP) pet[k] = ESP[k][2].map(C);
  // ---------- árvores: tronco na calçada, copa começando a mais de 3,5 m, por cima da pista ----------
  const bolas = [[0, 3.3, 0, 1.15, .8, 44], [1.1, 2.8, .35, .9, .58, 28], [-1, 2.95, -.4, .9, .6, 28], [-.15, 2.75, 1.1, .85, .55, 26], [.2, 2.85, -1.1, .85, .55, 26]], bolasB = [[0, 3.65, 0, .95, .9, 42], [.85, 3, .55, .85, .6, 28], [-.85, 3.15, -.5, .85, .62, 28], [.3, 2.8, -.9, .75, .5, 22]];
  const GA = uso(arvore(191, 1.95, .12, bolas, .4)), GB = uso(arvore(197, 2.05, .11, bolasB, .39)), BK = {};
  for (const t of ['flor', 'laranja', 'cinamomo']) { const m = uso(florida(matPlanta(relogio, true, uso(pintaCopa(t))))); BK[t] = [banco('pv_' + t + 'A', GA, m, leve ? 110 : 200, leve ? 220 : 380), banco('pv_' + t + 'B', GB, m, leve ? 110 : 200, leve ? 220 : 380)]; }
  const pes = []; let n = 0;
  const longeDe = (s, a, m) => Math.abs((s - a + L * 1.5) % L - L / 2) > m, placa = s => CIR.LM2.some(q => !longeDe(s, q[1], 5));
  for (const sd of [-1, 1]) for (const [a, b, e, ps] of FL) for (let s = a + (sd > 0 ? ps * .5 : 3); s < b; s += ps * (.88 + r() * .24)) {
    const i = idxOf(s), W = P.W(i, sd), t = P.TP(i, sd); if (t === 2 || [-4, 4].some(k => P.TP(idxOf((s + k + L) % L), sd) === 2) || W - HWA[i] < 1.5 || !longeDe(s, S0, 15) || placa(s)) continue;
    if (sd > 0 && s > 10) { const f = (s - 10) % 33; if (f < 3 || f > 30) continue; } // poste de luz
    const d = sd * (HWA[i] + Math.min(1.5, (W - HWA[i]) * .55)), q = ptAt(s, d); if (onTrack(q[0], q[1], .6) || PLN.corpo(q[0], q[1], .8)) continue;
    const E = ESP[e], k = 1.55 + r() * .45, c = E[1][(r() * E[1].length) | 0]; BK[E[0]][r() < .6 ? 0 : 1].soma(q[0], P.pe(q[0], q[1]) - .05, q[1], r() * 6.28, k, C(c)); pes.push([s, sd, e]); n++; }
  // segunda fila, dentro dos terrenos abertos e das praças, para a cor aparecer também no fundo
  for (let s = 6; s < L - 6; s += 9) for (const sd of [-1, 1]) { const i = idxOf(s), t = P.TP(i, sd); if (r() < (t === 4 ? .25 : .62)) continue; const d = sd * (P.W(i, sd) + 4 + r() * 24), q = ptAt(s, d); if (onTrack(q[0], q[1], 4) || PLN.corpo(q[0], q[1], 2.2) || PLN.dentro(q[0], q[1], 2) || !P.verde(q[0], q[1])) continue; const E = ESP[r() < .6 ? trecho(s)[2] : ['ipe', 'rosa', 'jaca', 'cereja'][(r() * 4) | 0]]; BK[E[0]][r() < .5 ? 0 : 1].soma(q[0], P.pe(q[0], q[1]) - .1, q[1], r() * 6.28, 1.5 + r() * .8, C(E[1][(r() * 3) | 0])); n++; }
  // ---------- canteiros junto ao muro ----------
  const mv = uso(matPlanta(relogio)), mf = uso(matPlanta(relogio, true, BK.flor[0].o.material.map)), cv = banco('pv_canteiro', uso(moita(77, 9, .3, undefined, .32)), mv, leve ? 160 : 420, leve ? 60 : 110, false), cf = banco('pv_flores', uso(moita(78, 12, .12, undefined, .52)), mf, leve ? 160 : 420, leve ? 60 : 110, false), jardins = [];
  for (let s = 4; s < L - 4; s += 3.1) for (const sd of [-1, 1]) { const i = idxOf(s), W = P.W(i, sd); if (P.TP(i, sd) === 2 || W - HWA[i] < 2.3 || Math.sin(s * .045 + sd * 2) + Math.sin(s * .017) < .1) continue; const q = ptAt(s, sd * (W - .55)); if (onTrack(q[0], q[1], 1.1) || PLN.corpo(q[0], q[1], .1)) continue; const e = P.pe(q[0], q[1]) - .03, a = r() * 6.28, k = .85 + r() * .4; cv.soma(q[0], e, q[1], a, k, C('#ffffff')); cf.soma(q[0], e + .1, q[1], a + 1, k, C(CANTEIRO[(Math.floor(s / 22) + (sd > 0 ? 3 : 0) + (r() < .2 ? 1 : 0)) % 6])); jardins.push([q[0], e, q[1]]); }
  // ---------- tapete de pétalas no asfalto (mais denso nas beiras) e na calçada ----------
  { const p = [], c = [], u = [], nr = [], ix = [], sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
    const junto = new Float32Array(N); for (const [s] of pes) for (let k = -5; k <= 5; k++) { const i = (idxOf(s) + k + N) % N; junto[i] = Math.min(1.3, junto[i] + .5 * (1 - Math.abs(k) / 6)); }
    const F = [-1, -.8, -.5, 0, .5, .8, 1], cor = new T.Color(); for (let i = 0; i <= N; i++) { const j = i % N, s = j * DS, [c1, c2] = pet[trecho(s)[2]], tufo = sm(.55, 1.25, Math.sin(s * .031) + Math.sin(s * .0123 + 2) * .7) * .5, larg = HWA[j] - .12; F.forEach((f, k) => { const b = Math.abs(f), v = Math.min(.95, junto[j] * (b > .9 ? .8 : b > .7 ? .5 : b > .4 ? .14 : .05) + tufo * (b > .4 ? .7 : .4)), x = f * larg; p.push(TX[j] - TNY[j] * x, elv(s) + .025, TY[j] + TNX[j] * x); nr.push(0, 1, 0); cor.copy(c1).lerp(c2, .5 + .5 * Math.sin(s * .2 + k)); c.push(cor.r, cor.g, cor.b, v); u.push(x / 2.7, i * DS / 2.7); if (i < N && k) { const o = i * 7 + k; ix.push(o - 1, o + 7, o, o - 1, o + 6, o + 7); } }); }
    for (const sd of [-1, 1]) for (let i = 0; i < N; i++) { const j = (i + 1) % N; if (P.TP(i, sd) >= 2 || P.TP(j, sd) >= 2 || Math.min(P.W(i, sd) - HWA[i], P.W(j, sd) - HWA[j]) < 1.2) continue; const o = p.length / 3; for (const k of [i, j]) { const s = k * DS, [c1] = pet[trecho(s)[2]]; for (const d of [HWA[k] + .32, P.W(k, sd) - .15]) { const x = TX[k] - TNY[k] * d * sd, y = TY[k] + TNX[k] * d * sd; p.push(x, P.pe(x, y) + .03, y); nr.push(0, 1, 0); c.push(c1.r, c1.g, c1.b, Math.min(.9, junto[k] * .85)); u.push(d / 2.6, (k < i ? N : k) * DS / 2.6); } } ix.push(o, o + 1, o + 3, o, o + 3, o + 2); }
    const q = uso(new T.BufferGeometry()); q.setAttribute('position', new T.Float32BufferAttribute(p, 3)); q.setAttribute('normal', new T.Float32BufferAttribute(nr, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); q.setAttribute('color', new T.Float32BufferAttribute(c, 4)); q.setIndex(ix);
    const mt = uso(new T.MeshLambertMaterial({ map: uso(pintaChao()), vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })), m = new T.Mesh(q, mt); mt.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <map_fragment>', '').replace('#include <color_fragment>', 'vec4 pt=texture2D(map,vMapUv);diffuseColor=vec4(vColor.rgb*pt.r,smoothstep(.25,.6,pt.a)*smoothstep(pt.b-.06,pt.b+.02,vColor.a)*.95);').replace('#include <opaque_fragment>', 'outgoingLight+=diffuseColor.rgb*.5;\n#include <opaque_fragment>'); }; m.frustumCulled = false; m.receiveShadow = true; m.renderOrder = 1; g.add(m); }
  // ---------- pétalas caindo em volta da câmera ----------
  const c1 = { value: new T.Color() }, c2 = { value: new T.Color() }, uL = { value: 1 }, plano = uso(new T.PlaneGeometry(1, .6)), fx = `uniform float uL;varying vec3 vC;varying vec2 vU;void main(){vec2 q=(vU-.5)*2.;if(dot(q,q)>1.)discard;gl_FragColor=vec4(vC*uL,1.);
#include <colorspace_fragment>
}`;
  const NP = leve ? 260 : 700, gp = uso(new T.InstancedBufferGeometry()); gp.index = plano.index; gp.setAttribute('position', plano.attributes.position); gp.setAttribute('uv', plano.attributes.uv); gp.instanceCount = NP; { const a = new Float32Array(NP * 4); for (let i = 0; i < a.length; i++) a[i] = r(); gp.setAttribute('sem', new T.InstancedBufferAttribute(a, 4)); }
  const cai = new T.Mesh(gp, uso(new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { uT: relogio, uA: c1, uB: c2, uL }, vertexShader: `attribute vec4 sem;uniform float uT;uniform vec3 uA,uB;varying vec3 vC;varying vec2 vU;${PET}
void main(){vU=uv;vec3 B=vec3(46.,11.,46.),v=vec3(.9+sem.w*.6,-(.7+sem.x*.6),.35),p=sem.xyz*B*7.+v*uT;p.x+=sin(uT*1.4+sem.w*40.)*.5;p.z+=cos(uT*1.1+sem.y*40.)*.5;vec3 o=cameraPosition+vec3(0.,3.,0.);p=mod(p-o,B)-.5*B+o;vC=mix(uA,uB,step(.55,sem.w))*(.88+.24*sem.y);
bool some=length(p-cameraPosition)<1.8;p+=gira(position*(.085+.05*sem.z),uT*(1.5+sem.x*2.)+sem.y*6.,uT*(1.1+sem.w*2.)+sem.z*6.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);if(some)gl_Position=vec4(2.,2.,2.,1.);}`, fragmentShader: fx }))); cai.frustumCulled = false; g.add(cai);
  // ---------- pétalas que os karts levantam ----------
  const NR = leve ? 90 : 260, rod = []; for (let i = 0; i < NR; i++) rod.push({ v: 0 }); let prox = 0;
  const gr = plano.clone(); uso(gr); const mr = uso(new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { uL }, vertexShader: 'varying vec3 vC;varying vec2 vU;void main(){vU=uv;vC=instanceColor;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: fx })), lev = new T.InstancedMesh(gr, mr, NR); lev.setColorAt(0, C('#ffffff')); lev.frustumCulled = false; lev.count = 0; g.add(lev); const E3 = new T.Euler();
  // ---------- borboletas nos canteiros ----------
  const asa = uso(new T.BufferGeometry()); asa.setAttribute('position', new T.Float32BufferAttribute([0, 0, -.09, .2, 0, -.15, .17, 0, .13, 0, 0, .09, 0, 0, -.09, -.2, 0, -.15, -.17, 0, .13, 0, 0, .09], 3)); asa.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
  const NB = Math.min(leve ? 20 : 60, jardins.length), bor = new T.InstancedMesh(asa, uso(new T.MeshBasicMaterial({ side: T.DoubleSide })), NB); const mb = bor.material; mb.onBeforeCompile = s => { s.uniforms.uT = relogio; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat ff=instanceMatrix[3][0];float ab=sin(uT*15.+ff*3.)*1.1;transformed.y+=abs(position.x)*sin(ab)*1.1;transformed.x*=cos(ab);transformed+=vec3(sin(uT*.9+ff)*1.1+sin(uT*2.3+ff*2.)*.3,.5+.3*sin(uT*1.7+ff),cos(uT*.8+ff*1.3)*1.);'); };
  for (let i = 0; i < NB; i++) { const j = jardins[Math.floor((i + r() * .8) * jardins.length / NB)] || jardins[0]; M.compose(V1.set(j[0], j[1] + .5, j[2]), Q.setFromAxisAngle(V2.set(0, 1, 0), r() * 6.28), V2.set(1, 1, 1)); bor.setMatrixAt(i, M); bor.setColorAt(i, C(['#ff9a1f', '#ffffff', '#ffe34a', '#6db7ff'][i & 3])); } bor.frustumCulled = false; g.add(bor);
  // ---------- nuvens de algodão em volta do horizonte ----------
  const ceu = new T.Group(), TN = [0, 1, 2, 3, 4, 5].map(k => uso(new T.MeshBasicMaterial({ map: uso(textura(pintaNuvem(k))), transparent: true, depthWrite: false, fog: false, side: T.DoubleSide }))), quadrado = uso(new T.PlaneGeometry(1, 1)); g.add(ceu);
  for (let k = 0; k < 26; k++) { const baixa = k < 17, az = (baixa ? k / 17 : (k - 17) / 9) * 6.2832 + (r() - .5) * .25, el = baixa ? .04 + r() * .07 : .22 + r() * .28, w = baixa ? 1500 + r() * 1300 : 2100 + r() * 1500, m = new T.Mesh(quadrado, TN[k % 6]), R = 9000; m.position.set(Math.cos(az) * R * Math.cos(el), Math.sin(el) * R + w * .2, Math.sin(az) * R * Math.cos(el)); m.scale.set(k & 1 ? w : -w, w * .547, 1); m.lookAt(0, 0, 0); m.renderOrder = -4; ceu.add(m); }
  const alvo = [new T.Color(), new T.Color()]; let ini = true, ut = 0;
  return { g, arvores: n, canteiros: jardins.length,
    quadro(G, dt) {
      const t = G.time, cam = G.cam; ceu.position.set(cam.x, G.camE + G.CAMH, cam.y); ceu.rotation.y = (t % 3600) * .0005;
      const s = ((G.proj(cam.x, cam.y, -1).s % L) + L) % L, e = pet[trecho(s)[2]]; alvo[0].copy(e[0]); alvo[1].copy(e[1]); const k = ini ? 1 : Math.min(1, dt * 1.2); ini = false; c1.value.lerp(alvo[0], k); c2.value.lerp(alvo[1], k);
      if (G.paused) return;
      // os karts perto da câmera levantam pétalas do chão, mais quanto mais rápido e mais perto da beira
      ut -= dt; if (ut <= 0) { ut = .035; for (const q of G.KARTS) { if (q.dq || !(Math.abs(q.v) > 9) || Math.hypot(q.x - cam.x, q.y - cam.y) > 55) continue; const a = q.h ?? q.a ?? 0; for (let j = 0; j < 3; j++) { const o = rod[prox++ % NR], l = (r() - .5) * 1.7; o.v = 1; o.x = q.x - Math.cos(a) * 1 - Math.sin(a) * l; o.z = q.y - Math.sin(a) * 1 + Math.cos(a) * l; o.y = elv(((q.s % L) + L) % L) + .1; o.vx = Math.cos(a) * q.v * .22 - Math.sin(a) * l * 1.6 + (r() - .5); o.vz = Math.sin(a) * q.v * .22 + Math.cos(a) * l * 1.6 + (r() - .5); o.vy = 1.6 + r() * 2.2; o.r = r() * 6; o.w = 4 + r() * 8; o.t = .1 + r() * .07; o.c = r() < .5 ? 0 : 1; } } }
      let c = 0; for (const o of rod) { if (o.v <= 0) continue; o.v -= dt * .75; o.vy -= dt * 3.6; o.vx *= 1 - dt * 1.3; o.vz *= 1 - dt * 1.3; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; o.r += o.w * dt; const z = o.t * Math.min(1, o.v * 4); if (z <= 0) continue; M.compose(V1.set(o.x, o.y, o.z), Q.setFromEuler(E3.set(o.r, o.r * .7, o.r * 1.3)), V2.set(z, z, z)); lev.setMatrixAt(c, M); lev.setColorAt(c, o.c ? c2.value : c1.value); c++; }
      lev.count = c; lev.instanceMatrix.needsUpdate = true; if (lev.instanceColor) lev.instanceColor.needsUpdate = true;
    },
    dispose() { lixo.forEach(o => o.dispose()); lev.dispose(); bor.dispose(); } };
}
