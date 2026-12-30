// Galo Pneus (Av. Sen. Alberto Pasqualini, 830), igual em todas as pistas que passam na frente: loja modelada, com o letreiro igual ao da foto de Jader
// (painel preto, faixa vermelha inclinada, GALO PNEUS, Yokohama e Prinx, linha de serviços e telefones).
// A frente segue a foto da fachada publicada no site da loja; a largura (17 m) vem da planta do prédio no mapa e a altura do prédio (10 m) da base do jogo.
import * as T from './three.module.min.js';
import { Malha, C, tela, textura } from './malha.js';

// lugar e frente tirados da planta do prédio no mapa (OSM): 16 a 17 m de frente
const LARG = 17, FUNDO = 14, ALT = 10, RECUO = 3.2, FAIXA = 2.6, NV = 4, LUGAR = [-189.5205, -948.3074, -.50232, .86468], V0 = 11.82; // LUGAR = meio da frente (coordenadas da cidade) e direção da avenida; V0 = distância do eixo da pista; metros; NV = clarões de luz no pátio

// paredes pintadas do jogo que ficam no lugar da loja nova saem de cena
export const temGalo = G => { let m = 1e9, k = -1; for (let i = 0; i < G.N; i++) { const d = Math.hypot(G.TX[i] - LUGAR[0], G.TY[i] - LUGAR[1]); if (d < m) { m = d; k = i; } } return m < 60 ? k : -1; };
export function escondeGalo(G, sai) {
  if (temGalo(G) < 0) return; const [x0, y0, tx, ty] = LUGAR, o = [x0 + ty * V0, y0 - tx * V0], w = V0 - RECUO, uv = f => { const x = (f.x1 + f.x2) / 2 - o[0], y = (f.y1 + f.y2) / 2 - o[1]; return [x * tx + y * ty, -x * ty + y * tx]; }, pr = new Set();
  for (const f of G.FAC) { const [u, v] = uv(f); if (Math.abs(u) < LARG / 2 + 1 && v > 0 && v < w + RECUO + FUNDO + 1) { sai.add(f); if (f.sty === 20 && f.bi !== undefined) pr.add(f.bi); } }
  for (const f of G.FAC) if (pr.has(f.bi)) sai.add(f); // o prédio inteiro da loja no mapa
}

function letreiro(g, w, h) {
  g.fillStyle = '#161616'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#d2203a'; g.beginPath(); g.moveTo(w * .30, 0); g.lineTo(w * .75, 0); g.lineTo(w * .64, h * .8); g.lineTo(w * .19, h * .8); g.closePath(); g.fill();
  for (const o of [.245, .275]) { g.beginPath(); g.moveTo(w * (o + .03), 0); g.lineTo(w * (o + .045), 0); g.lineTo(w * (o - .08), h * .8); g.lineTo(w * (o - .095), h * .8); g.closePath(); g.fill(); }
  g.fillStyle = '#0d0d0d'; g.fillRect(0, h * .8, w, h * .2); g.fillStyle = '#d9d9d9'; g.fillRect(0, h * .8, w, 3);
  g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = `900 ${h * .36}px "Arial Black", Arial, sans-serif`; g.fillText('GALO', w * .5, h * .23);
  g.fillStyle = '#161616'; g.fillRect(w * .385, h * .43, w * .23, h * .3); g.fillStyle = '#fff'; g.font = `900 ${h * .25}px "Arial Black", Arial, sans-serif`; g.fillText('PNEUS', w * .5, h * .59);
  // o galo: disco branco com a crista vermelha
  g.fillStyle = '#f4f4f4'; g.beginPath(); g.arc(w * .338, h * .36, h * .2, 0, 7); g.fill(); g.fillStyle = '#d2203a'; g.beginPath(); g.arc(w * .342, h * .34, h * .12, 0, 7); g.fill(); g.fillStyle = '#f4f4f4'; g.beginPath(); g.moveTo(w * .336, h * .12); g.lineTo(w * .342, h * .2); g.lineTo(w * .33, h * .2); g.fill(); g.fillStyle = '#ffb21a'; g.beginPath(); g.moveTo(w * .352, h * .36); g.lineTo(w * .362, h * .39); g.lineTo(w * .352, h * .42); g.fill();
  g.textAlign = 'left'; g.font = `900 ${h * .2}px Arial, sans-serif`; g.fillStyle = '#d2203a'; g.fillText('Y', w * .025, h * .4); g.fillStyle = '#fff'; g.fillText('YOKOHAMA', w * .045, h * .4);
  g.fillStyle = '#8fd9b5'; g.font = `900 italic ${h * .24}px Arial, sans-serif`; g.fillText('PRINX', w * .8, h * .33); g.font = `700 ${h * .075}px Arial, sans-serif`; g.fillStyle = '#9a9a9a'; g.fillText('PNEUS DE ALTA PERFORMANCE', w * .8, h * .54);
  g.fillStyle = '#e8e8e8'; g.font = `700 ${h * .09}px Arial, sans-serif`; g.fillText('PNEUS · FREIOS · SUSPENSÃO · TROCA DE ÓLEO · GEOMETRIA · BALANCEAMENTO', w * .012, h * .905); g.textAlign = 'right'; g.fillText('3714-3070  ·  99869-6518', w * .988, h * .905);
}
// vitrine: parede clara, prateleiras de pneus e rodas
function vitrine(g, w, h) {
  const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#fff6dc'); d.addColorStop(1, '#e9dcc0'); g.fillStyle = d; g.fillRect(0, 0, w, h); g.fillStyle = '#c9c2b2'; g.fillRect(0, h * .9, w, h * .1);
  for (let r = 0; r < 3; r++) { const y = h * (.2 + r * .26); g.fillStyle = '#8a8478'; g.fillRect(w * .03, y + h * .115, w * .94, h * .018); for (let k = 0; k < 9; k++) { const x = w * (.08 + k * .105), R = h * .105; g.fillStyle = '#17181a'; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.fillStyle = (k + r) % 3 ? '#c8ccd2' : '#f1e9d6'; g.beginPath(); g.arc(x, y, R * .56, 0, 7); g.fill(); g.strokeStyle = '#6b7078'; g.lineWidth = R * .08; for (let a = 0; a < 5; a++) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a * 1.2566 + k) * R * .54, y + Math.sin(a * 1.2566 + k) * R * .54); g.stroke(); } g.fillStyle = '#2a2c30'; g.beginPath(); g.arc(x, y, R * .12, 0, 7); g.fill(); } }
  g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.moveTo(w * .1, 0); g.lineTo(w * .3, 0); g.lineTo(w * .12, h); g.lineTo(0, h); g.lineTo(0, h * .5); g.fill(); g.strokeStyle = '#2b2f34'; g.lineWidth = w * .012; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
}
// depósito do pórtico vermelho: prateleiras de pneus deitados com etiqueta branca, fundo escuro
function pneus(g, w, h) {
  g.fillStyle = '#16171a'; g.fillRect(0, 0, w, h); g.fillStyle = '#2b2d31'; g.fillRect(0, 0, w, h * .1);
  for (let r = 0; r < 4; r++) { const y = h * (.16 + r * .2); g.fillStyle = '#3a3c40'; g.fillRect(0, y + h * .15, w, h * .02); for (let k = 0; k < 12; k++) { const x = w * (.02 + k * .082); g.fillStyle = k % 2 ? '#0c0c0d' : '#19191b'; g.fillRect(x, y, w * .07, h * .15); g.fillStyle = '#e9e9e4'; g.fillRect(x + w * .02, y + h * .05, w * .03, h * .05); } }
  g.fillStyle = '#4a4c50'; g.fillRect(0, h * .94, w, h * .06);
}
// box de serviço: fundo de oficina iluminado, elevador com carro e pilha de pneus
function box(g, w, h, n) {
  const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#dfe6ee'); d.addColorStop(.75, '#aab3bd'); d.addColorStop(1, '#6f767e'); g.fillStyle = d; g.fillRect(0, 0, w, h); g.fillStyle = '#f7fbff'; g.fillRect(w * .15, h * .05, w * .7, h * .035);
  g.fillStyle = '#d2203a'; g.fillRect(0, h * .3, w, h * .03); g.fillStyle = '#3b4047'; for (const x of [.2, .8]) g.fillRect(w * x - w * .02, h * .25, w * .04, h * .7);
  const cor = ['#c0392b', '#2c5fa8', '#e8e8e6'][n % 3], y = h * (n % 2 ? .52 : .66); g.fillStyle = cor; g.fillRect(w * .24, y, w * .52, h * .13); g.fillRect(w * .32, y - h * .09, w * .36, h * .1); g.fillStyle = '#9fc0cc'; g.fillRect(w * .34, y - h * .075, w * .32, h * .07); g.fillStyle = '#17181a'; for (const x of [.33, .67]) { g.beginPath(); g.arc(w * x, y + h * .13, h * .055, 0, 7); g.fill(); }
  g.fillStyle = '#17181a'; for (let k = 0; k < 4; k++) g.fillRect(w * .05, h * (.9 - k * .06), w * .1, h * .05); g.fillStyle = '#5a6068'; g.fillRect(0, h * .95, w, h * .05);
}

export function montaGalo(G) {
  const [x0, y0, tx, ty] = LUGAR, v0 = V0, o = [x0 + ty * v0, y0 - tx * v0], e = G.elv(temGalo(G) * G.DS), rot = -Math.atan2(ty, tx), g = new T.Group(), lixo = [], m = new Malha();
  const W = (u, v) => [o[0] + tx * u - ty * v, o[1] + ty * u + tx * v], B = (u, y, v, hu, hy, hv, c) => { const p = W(u, v); m.box(p[0], e + y, p[1], hu, hy, hv, rot, C(c)); };
  const chapa = (u, y, v, w, h, tx_, mat, frente = 1) => { const q = new T.Mesh(new T.PlaneGeometry(w, h), mat), p = W(u, v); q.position.set(p[0], e + y, p[1]); q.rotation.y = Math.atan2(frente * ty, -frente * tx); g.add(q); lixo.push(q.geometry); return q; };
  const luz = c => { const t = textura(c), mt = new T.MeshBasicMaterial({ map: t }); lixo.push(t, mt); return mt; };
  // conforme a foto da fachada no site da loja (galopneus.com.br): térreo de um prédio com sacada em cima; da esquerda para a direita de quem olha da rua,
  // porta escura, pórtico vermelho com as prateleiras de pneus, pilar branco com o número 830, oficina aberta com pilares cinza e pilar branco
  const U = f => (.5 - f) * LARG, TER = 3.1, yS = TER + FAIXA, faixa = (f0, f1, y0, y1, v, c, esp = .2) => B(U((f0 + f1) / 2), (y0 + y1) / 2, v + esp, (f1 - f0) * LARG / 2, (y1 - y0) / 2, esp, c);
  B(0, .03, v0 - RECUO / 2 - .4, LARG / 2 + 1, .04, RECUO / 2 + .4, '#55565a'); for (const f of [.1, .3, .55, .78, .97]) B(U(f), .075, v0 - RECUO / 2, .05, .005, RECUO / 2 - .5, '#e2b21c'); B(0, .075, v0 - RECUO + .5, LARG / 2 - .6, .005, .05, '#e2b21c');
  B(0, ALT / 2, v0 + FUNDO / 2 + .5, LARG / 2, ALT / 2, FUNDO / 2 - .5, '#e9e4d8'); B(0, ALT + .1, v0 + FUNDO / 2 + .5, LARG / 2 + .12, .1, FUNDO / 2 - .38, '#b9b3a6');
  faixa(0, 1, TER, yS, v0 - .25, '#161616', .35); faixa(0, .17, 0, TER, v0 + .2, '#1c1d20'); faixa(.52, .6, 0, TER, v0 - .05, '#f1f1ee', .3); faixa(.95, 1, 0, TER, v0 - .05, '#f1f1ee', .3);
  for (const f of [.205, .505]) faixa(f - .022, f + .022, 0, TER, v0 - .15, '#d2203a', .35); faixa(.183, .527, TER - .32, TER, v0 - .15, '#d2203a', .35); for (const f of [.72, .81]) faixa(f - .012, f + .012, 0, TER, v0 + .6, '#9a9a96', .18);
  // sacada do andar de cima: laje, grade e vasos
  faixa(0, 1, yS, yS + .12, v0 - .1, '#cfc9bc', .5); for (let k = 0; k <= 34; k++) B(U(k / 34), yS + .65, v0 - .52, .02, .55, .02, '#8f949a'); B(0, yS + 1.2, v0 - .52, LARG / 2, .03, .03, '#8f949a'); for (const f of [.15, .4, .68, .88]) { B(U(f), yS + .4, v0 + .1, .22, .28, .22, '#f4f4f0'); B(U(f), yS + 1.05, v0 + .1, .5, .4, .5, '#3f7a3a'); }
  g.add(new T.Mesh(m.geo(), (() => { const mt = new T.MeshLambertMaterial({ vertexColors: true }); lixo.push(mt); return mt; })())); lixo.push(g.children[0].geometry); g.children[0].castShadow = true;
  chapa(0, TER + FAIXA / 2, v0 - .26, LARG, FAIXA, 0, luz(tela(2048, 313, letreiro)));
  chapa(U(.355), TER / 2 - .1, v0 + .45, .3 * LARG - .3, TER - .3, 0, luz(tela(512, 320, pneus)));
  chapa(U(.775), TER / 2, v0 + 1.1, .35 * LARG, TER, 0, luz(tela(640, 320, (c, w, h) => box(c, w, h, 1))));
  chapa(U(.56), TER * .68, v0 - .06, .9, .36, 0, luz(tela(128, 52, (c, w, h) => { c.fillStyle = '#f1f1ee'; c.fillRect(0, 0, w, h); c.fillStyle = '#1a1a1a'; c.font = '900 44px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('830', w / 2, h / 2 + 2); })));
  // janelas do andar de cima
  { const mj = luz(tela(128, 160, (c, w, h) => { c.fillStyle = '#e9e4d8'; c.fillRect(0, 0, w, h); c.fillStyle = '#f6f3ec'; c.fillRect(8, 8, w - 16, h - 16); c.fillStyle = '#7fa3b8'; c.fillRect(16, 16, w - 32, h - 32); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(16, 16, (w - 32) / 2, h - 32); c.fillStyle = '#f6f3ec'; c.fillRect(w / 2 - 2, 16, 4, h - 32); })); for (const f of [.13, .38, .63, .88]) chapa(U(f), yS + 1.75, v0 + .49, 1.7, 2.1, 0, mj); }
  // bandeiras de calçada da loja
  { const mb = luz(tela(96, 384, (c, w, h) => { c.fillStyle = '#2a2b30'; c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * .12); c.quadraticCurveTo(w * .1, 0, w, h * .06); c.lineTo(w, h); c.fill(); c.fillStyle = '#d2203a'; c.fillRect(w * .28, h * .12, w * .44, h * .42); c.save(); c.translate(w / 2, h * .5); c.rotate(-Math.PI / 2); c.fillStyle = '#fff'; c.font = '900 40px "Arial Black", Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GALO PNEUS', 0, 2); c.restore(); })); mb.transparent = true; mb.alphaTest = .5; mb.side = T.DoubleSide; for (const f of [.12, .985]) chapa(U(f), 1.45, v0 - .9, .75, 2.6, 0, mb); }
  // luz da noite: clarão no pátio e na marquise
  const halo = textura(tela(64, 64, c => { const d = c.createRadialGradient(32, 32, 2, 32, 32, 32); d.addColorStop(0, 'rgba(255,244,214,1)'); d.addColorStop(.5, 'rgba(255,236,190,.45)'); d.addColorStop(1, 'rgba(255,236,190,0)'); c.fillStyle = d; c.fillRect(0, 0, 64, 64); })), mh = new T.MeshBasicMaterial({ map: halo, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }); lixo.push(halo, mh);
  const vao = LARG / NV; for (let k = 0; k < NV; k++) { const q = new T.Mesh(new T.PlaneGeometry(vao * 1.5, RECUO * 2.6), mh), p = W(-LARG / 2 + (k + .5) * vao, v0 - RECUO / 2 + .4); q.rotation.x = -Math.PI / 2; q.position.set(p[0], e + .1, p[1]); q.renderOrder = 3; g.add(q); lixo.push(q.geometry); }
  const led = new T.MeshBasicMaterial({ color: '#fff6e0' }); lixo.push(led); { const q = new T.Mesh(new T.BoxGeometry(LARG - .6, .05, .12), led), p = W(0, v0 - .75); q.position.set(p[0], e + 3.1 + FAIXA + .02, p[1]); q.rotation.y = rot; g.add(q); lixo.push(q.geometry); }
  return { g, dispose() { for (const x of lixo) x.dispose(); }, quadro(noi) { mh.opacity = .12 + noi * .75; } };
}
