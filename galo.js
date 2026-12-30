// Galo Pneus (Av. Sen. Alberto Pasqualini, 830), no GP Lajeado: loja modelada, com o letreiro igual ao da foto de Jader
// (painel preto, faixa vermelha inclinada, GALO PNEUS, Yokohama e Prinx, linha de serviços e telefones).
// O volume do prédio (largura, número de boxes, recuo, totem) NÃO foi conferido por foto: é uma loja de pneus típica.
import * as T from './three.module.min.js';
import { Malha, C, tela, textura } from './malha.js';

// lugar e frente tirados da planta do prédio no mapa (OSM): 16 a 17 m de frente, 14 m adiante do ponto CIR.galo
const LARG = 17, FUNDO = 14, ALT = 7, RECUO = 3.2, FAIXA = 2.6, DU = 14, NV = 4; // metros; NV = vãos entre colunas

// paredes pintadas do jogo que ficam no lugar da loja nova saem de cena
export function escondeGalo(G, sai) {
  if (G.CIR.galo === undefined) return; const sG = G.CIR.galo + DU, o = G.ptAt(sG, 0), i = G.idxOf(sG), tx = G.TNX[i], ty = G.TNY[i], w = G.WRA[i], uv = f => { const x = (f.x1 + f.x2) / 2 - o[0], y = (f.y1 + f.y2) / 2 - o[1]; return [x * tx + y * ty, -x * ty + y * tx]; }, pr = new Set();
  for (const f of G.FAC) { const [u, v] = uv(f); if (Math.abs(u) < LARG / 2 + 1 && v > 0 && v < w + RECUO + FUNDO + 1) { sai.add(f); if (f.sty === 20 && f.bi !== undefined) pr.add(f.bi); } }
  for (const f of G.FAC) if (pr.has(f.bi)) sai.add(f); // o prédio inteiro da loja no mapa
}

function letreiro(g, w, h) {
  g.fillStyle = '#161616'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#e8372a'; g.beginPath(); g.moveTo(w * .30, 0); g.lineTo(w * .75, 0); g.lineTo(w * .64, h * .8); g.lineTo(w * .19, h * .8); g.closePath(); g.fill();
  for (const o of [.245, .275]) { g.beginPath(); g.moveTo(w * (o + .03), 0); g.lineTo(w * (o + .045), 0); g.lineTo(w * (o - .08), h * .8); g.lineTo(w * (o - .095), h * .8); g.closePath(); g.fill(); }
  g.fillStyle = '#0d0d0d'; g.fillRect(0, h * .8, w, h * .2); g.fillStyle = '#d9d9d9'; g.fillRect(0, h * .8, w, 3);
  g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = `900 ${h * .36}px "Arial Black", Arial, sans-serif`; g.fillText('GALO', w * .5, h * .23);
  g.fillStyle = '#161616'; g.fillRect(w * .385, h * .43, w * .23, h * .3); g.fillStyle = '#fff'; g.font = `900 ${h * .25}px "Arial Black", Arial, sans-serif`; g.fillText('PNEUS', w * .5, h * .59);
  // o galo: disco branco com a crista vermelha
  g.fillStyle = '#f4f4f4'; g.beginPath(); g.arc(w * .338, h * .36, h * .2, 0, 7); g.fill(); g.fillStyle = '#e8372a'; g.beginPath(); g.arc(w * .342, h * .34, h * .12, 0, 7); g.fill(); g.fillStyle = '#f4f4f4'; g.beginPath(); g.moveTo(w * .336, h * .12); g.lineTo(w * .342, h * .2); g.lineTo(w * .33, h * .2); g.fill(); g.fillStyle = '#ffb21a'; g.beginPath(); g.moveTo(w * .352, h * .36); g.lineTo(w * .362, h * .39); g.lineTo(w * .352, h * .42); g.fill();
  g.textAlign = 'left'; g.font = `900 ${h * .2}px Arial, sans-serif`; g.fillStyle = '#e8372a'; g.fillText('Y', w * .025, h * .4); g.fillStyle = '#fff'; g.fillText('YOKOHAMA', w * .045, h * .4);
  g.fillStyle = '#4cc23a'; g.font = `900 italic ${h * .24}px Arial, sans-serif`; g.fillText('PRINX', w * .8, h * .33); g.font = `700 ${h * .075}px Arial, sans-serif`; g.fillStyle = '#9a9a9a'; g.fillText('PNEUS DE ALTA PERFORMANCE', w * .8, h * .54);
  g.fillStyle = '#e8e8e8'; g.font = `700 ${h * .09}px Arial, sans-serif`; g.fillText('PNEUS · FREIOS · SUSPENSÃO · TROCA DE ÓLEO · GEOMETRIA · BALANCEAMENTO', w * .012, h * .905); g.textAlign = 'right'; g.fillText('3714-3070  ·  99869-6518', w * .988, h * .905);
}
// vitrine: parede clara, prateleiras de pneus e rodas
function vitrine(g, w, h) {
  const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#fff6dc'); d.addColorStop(1, '#e9dcc0'); g.fillStyle = d; g.fillRect(0, 0, w, h); g.fillStyle = '#c9c2b2'; g.fillRect(0, h * .9, w, h * .1);
  for (let r = 0; r < 3; r++) { const y = h * (.2 + r * .26); g.fillStyle = '#8a8478'; g.fillRect(w * .03, y + h * .115, w * .94, h * .018); for (let k = 0; k < 9; k++) { const x = w * (.08 + k * .105), R = h * .105; g.fillStyle = '#17181a'; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.fillStyle = (k + r) % 3 ? '#c8ccd2' : '#f1e9d6'; g.beginPath(); g.arc(x, y, R * .56, 0, 7); g.fill(); g.strokeStyle = '#6b7078'; g.lineWidth = R * .08; for (let a = 0; a < 5; a++) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a * 1.2566 + k) * R * .54, y + Math.sin(a * 1.2566 + k) * R * .54); g.stroke(); } g.fillStyle = '#2a2c30'; g.beginPath(); g.arc(x, y, R * .12, 0, 7); g.fill(); } }
  g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.moveTo(w * .1, 0); g.lineTo(w * .3, 0); g.lineTo(w * .12, h); g.lineTo(0, h); g.lineTo(0, h * .5); g.fill(); g.strokeStyle = '#2b2f34'; g.lineWidth = w * .012; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
}
// box de serviço: fundo de oficina iluminado, elevador com carro e pilha de pneus
function box(g, w, h, n) {
  const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#dfe6ee'); d.addColorStop(.75, '#aab3bd'); d.addColorStop(1, '#6f767e'); g.fillStyle = d; g.fillRect(0, 0, w, h); g.fillStyle = '#f7fbff'; g.fillRect(w * .15, h * .05, w * .7, h * .035);
  g.fillStyle = '#e8372a'; g.fillRect(0, h * .3, w, h * .03); g.fillStyle = '#3b4047'; for (const x of [.2, .8]) g.fillRect(w * x - w * .02, h * .25, w * .04, h * .7);
  const cor = ['#c0392b', '#2c5fa8', '#e8e8e6'][n % 3], y = h * (n % 2 ? .52 : .66); g.fillStyle = cor; g.fillRect(w * .24, y, w * .52, h * .13); g.fillRect(w * .32, y - h * .09, w * .36, h * .1); g.fillStyle = '#9fc0cc'; g.fillRect(w * .34, y - h * .075, w * .32, h * .07); g.fillStyle = '#17181a'; for (const x of [.33, .67]) { g.beginPath(); g.arc(w * x, y + h * .13, h * .055, 0, 7); g.fill(); }
  g.fillStyle = '#17181a'; for (let k = 0; k < 4; k++) g.fillRect(w * .05, h * (.9 - k * .06), w * .1, h * .05); g.fillStyle = '#5a6068'; g.fillRect(0, h * .95, w, h * .05);
}

export function montaGalo(G) {
  const sG = G.CIR.galo + DU, i = G.idxOf(sG), o = G.ptAt(sG, 0), tx = G.TNX[i], ty = G.TNY[i], e = G.elv(sG), rot = -Math.atan2(ty, tx), v0 = G.WRA[i] + RECUO, g = new T.Group(), lixo = [], m = new Malha();
  const W = (u, v) => [o[0] + tx * u - ty * v, o[1] + ty * u + tx * v], B = (u, y, v, hu, hy, hv, c) => { const p = W(u, v); m.box(p[0], e + y, p[1], hu, hy, hv, rot, C(c)); };
  const chapa = (u, y, v, w, h, tx_, mat, frente = 1) => { const q = new T.Mesh(new T.PlaneGeometry(w, h), mat), p = W(u, v); q.position.set(p[0], e + y, p[1]); q.rotation.y = Math.atan2(frente * ty, -frente * tx); g.add(q); lixo.push(q.geometry); return q; };
  const luz = c => { const t = textura(c), mt = new T.MeshBasicMaterial({ map: t }); lixo.push(t, mt); return mt; };
  // pátio, corpo, marquise
  B(0, .03, v0 - RECUO / 2 - .4, LARG / 2 + 1.5, .04, RECUO / 2 + .4, '#8d8c88'); for (let k = -1; k <= 1; k++) B(k * 4.6, .075, v0 - RECUO / 2, .06, .005, RECUO / 2 - .8, '#f2f2ee');
  B(0, ALT / 2, v0 + FUNDO / 2 + .35, LARG / 2, ALT / 2, FUNDO / 2 - .35, '#2a2c30'); B(0, ALT + .12, v0 + FUNDO / 2, LARG / 2 + .15, .12, FUNDO / 2 + .15, '#1b1c1f');
  B(0, ALT - FAIXA - .12, v0 - .8, LARG / 2 + .1, .12, .95, '#e8372a'); B(0, ALT - FAIXA / 2, v0 + .2, LARG / 2, FAIXA / 2, .2, '#161616');
  // colunas vermelhas com pilar cinza ao lado, como na loja
  const vao = LARG / NV; for (let k = 0; k <= NV; k++) { const u = -LARG / 2 + k * vao; B(u, (ALT - FAIXA) / 2, v0 + .1, .26, (ALT - FAIXA) / 2, .3, '#e8372a'); if (k < NV) B(u + .5, (ALT - FAIXA) / 2, v0 + .2, .2, (ALT - FAIXA) / 2, .22, '#9a9a96'); }
  const hT = ALT - FAIXA - .24;
  g.add(new T.Mesh(m.geo(), (() => { const mt = new T.MeshLambertMaterial({ vertexColors: true }); lixo.push(mt); return mt; })())); lixo.push(g.children[0].geometry); g.children[0].castShadow = true;
  // letreiro, vitrine (dois vãos) e três boxes
  chapa(0, ALT - FAIXA / 2, v0 - .01, LARG, FAIXA, 0, luz(tela(2048, 313, letreiro)));
  const mv = luz(tela(768, 384, vitrine)); for (const k of [0, 1]) chapa(-LARG / 2 + (k + .5) * vao + .25, hT / 2 + .05, v0 + .12, vao - .95, hT, 0, mv);
  for (let k = 2; k < NV; k++) chapa(-LARG / 2 + (k + .5) * vao + .25, hT / 2 + .05, v0 + .32, vao - .95, hT, 0, luz(tela(384, 320, (c, w, h) => box(c, w, h, k))));
  // pilhas de pneus na frente
  { const geo = new T.CylinderGeometry(.34, .34, .22, 14), mt = new T.MeshLambertMaterial({ color: '#141516' }), aro = new T.MeshLambertMaterial({ color: '#c8ccd2' }), ga = new T.CylinderGeometry(.19, .19, .225, 10); lixo.push(geo, mt, aro, ga); for (const [u, n] of [[-LARG / 2 + .9, 5], [-LARG / 2 + 1.7, 3], [-.45, 4], [.4, 6], [LARG / 2 - .7, 4]]) for (let k = 0; k < n; k++) { const p = W(u, v0 - .75), a = new T.Mesh(geo, mt); a.position.set(p[0], e + .19 + k * .225, p[1]); g.add(a); if (k === n - 1) { const b = new T.Mesh(ga, aro); b.position.copy(a.position); g.add(b); } } }
  // totem na beira da calçada (inventado), com os dois lados acesos
  { const u = LARG / 2 - 1, v = G.WRA[i] + 1.1, p = W(u, v), mt = luz(tela(256, 384, (c, w, h) => { c.fillStyle = '#161616'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8372a'; c.fillRect(0, h * .62, w, h * .38); c.fillStyle = '#f4f4f4'; c.beginPath(); c.arc(w / 2, h * .25, w * .26, 0, 7); c.fill(); c.fillStyle = '#e8372a'; c.beginPath(); c.arc(w * .52, h * .23, w * .16, 0, 7); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 62px "Arial Black", Arial'; c.fillText('GALO', w / 2, h * .52); c.font = '900 50px "Arial Black", Arial'; c.fillText('PNEUS', w / 2, h * .8); }));
    const poste = new T.Mesh(new T.BoxGeometry(.3, 5.2, .3), new T.MeshLambertMaterial({ color: '#2a2c30' })); poste.position.set(p[0], e + 2.6, p[1]); g.add(poste); lixo.push(poste.geometry, poste.material);
    for (const f of [1, -1]) { const q = new T.Mesh(new T.PlaneGeometry(1.9, 2.85), mt), z = W(u + f * .16, v); q.position.set(z[0], e + 6.2, z[1]); q.rotation.y = Math.atan2(f * tx, f * ty); g.add(q); lixo.push(q.geometry); }
    const cx = new T.Mesh(new T.BoxGeometry(.3, 2.95, 2), new T.MeshLambertMaterial({ color: '#0d0d0d' })); cx.position.set(p[0], e + 6.2, p[1]); cx.rotation.y = rot; g.add(cx); lixo.push(cx.geometry, cx.material); }
  // luz da noite: clarão no pátio e na marquise
  const halo = textura(tela(64, 64, c => { const d = c.createRadialGradient(32, 32, 2, 32, 32, 32); d.addColorStop(0, 'rgba(255,244,214,1)'); d.addColorStop(.5, 'rgba(255,236,190,.45)'); d.addColorStop(1, 'rgba(255,236,190,0)'); c.fillStyle = d; c.fillRect(0, 0, 64, 64); })), mh = new T.MeshBasicMaterial({ map: halo, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }); lixo.push(halo, mh);
  for (let k = 0; k < NV; k++) { const q = new T.Mesh(new T.PlaneGeometry(vao * 1.5, RECUO * 2.6), mh), p = W(-LARG / 2 + (k + .5) * vao, v0 - RECUO / 2 + .4); q.rotation.x = -Math.PI / 2; q.position.set(p[0], e + .1, p[1]); q.renderOrder = 3; g.add(q); lixo.push(q.geometry); }
  const led = new T.MeshBasicMaterial({ color: '#fff6e0' }); lixo.push(led); { const q = new T.Mesh(new T.BoxGeometry(LARG - .6, .05, .12), led), p = W(0, v0 - 1.2); q.position.set(p[0], e + ALT - FAIXA - .26, p[1]); q.rotation.y = rot; g.add(q); lixo.push(q.geometry); }
  return { g, dispose() { for (const x of lixo) x.dispose(); }, quadro(noi) { mh.opacity = .12 + noi * .75; } };
}
