// Pista 14, "Lomba do Montanha": amanhecer com neblina no vale e sol no alto do morro.
// A neblina é uma camada: fechada abaixo de CIR.nebl[0] (cota em metros), nada acima de CIR.nebl[1]. Quem sobe sai dela e vê
// o "mar de neblina" cobrindo a cidade, com os morros e os prédios altos de fora. Ao longo da corrida o sol sobe e ela afina.
// Só muda o que se enxerga: a física e os rivais não mudam.
import * as T from './three.module.min.js';
import { C, clamp, tela, textura, sorteio } from './malha.js';
import { mistura } from './ceu.js';

const DIR = [96, 20, -34]; // sol baixo, a leste
// alto do morro, céu limpo de manhã cedo
const ALVA = { topo: C('#4f86d6'), hor: C('#ffd3a4'), nuv: C('#ffe6cc'), cob: .3, morro: C('#7d8aa6'), sol: C('#ffd596'), si: 2.45, ceu: C('#e9def0'), ter: C('#93846f'), hi: 1.3, nev: C('#f6e1cc'), n0: 300, n1: 3200, dir: DIR },
  // dentro da neblina
  DENTRO = { topo: C('#d3d6d8'), hor: C('#dedbd6'), nuv: C('#dcdcdc'), cob: .3, morro: C('#d0d2d3'), sol: C('#efe6da'), si: .8, ceu: C('#e6e8ea'), ter: C('#9c9a92'), hi: 2, nev: C('#d9d8d4'), n0: 3, n1: 68, dir: DIR };

// faixa da neblina neste momento da corrida: o topo desce 9 m da largada à chegada
export function faixaNebl(G) { const [a, b] = G.CIR.nebl, tot = G.L * (G.LAPS || 1), p = G.PL && G.state !== 'title' ? clamp((G.PL.prog || 0) / tot, 0, 1) : 0; return [a - 5 * p, b - 9 * p, p]; }
// luz e neblina para a altura h da câmera
export function luzNebl(G, h) {
  const [a, b, p] = faixaNebl(G), k = clamp((b - h) / (b - a), 0, 1), l = { ...mistura(ALVA, DENTRO, k * k * (3 - 2 * k)) };
  // a distância que se enxerga cai depressa ao entrar na camada (mistura na escala logarítmica)
  const longe = DENTRO.n1 * (1 + .9 * p); l.n1 = Math.exp(Math.log(ALVA.n1) + (Math.log(longe) - Math.log(ALVA.n1)) * Math.pow(k, .55)); l.n0 = ALVA.n0 * Math.pow(1 - k, 3) + DENTRO.n0; return l;
}
// mar de neblina visto de cima: um disco grande na altura do topo da camada, que some quando a câmera entra nela
export function montaNeblina(G) {
  const g = new T.Group(), r = sorteio(77), lixo = [];
  const tx = textura(tela(256, 256, c => { c.fillStyle = '#f7ede2'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 90; i++) { const x = r() * 256, y = r() * 256, R = 18 + r() * 46, q = c.createRadialGradient(x, y, 0, x, y, R), e = r() < .5 ? '255,255,255' : '226,214,206'; q.addColorStop(0, `rgba(${e},.5)`); q.addColorStop(1, `rgba(${e},0)`); c.fillStyle = q; for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) c.fillRect(x + ox - R, y + oy - R, 2 * R, 2 * R); } }), 1);
  tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(22, 22); lixo.push(tx);
  const camadas = [0, -1.6, -3.4].map((dy, i) => { const m = new T.MeshBasicMaterial({ map: tx, transparent: true, opacity: 0, depthWrite: false, fog: false, side: T.DoubleSide }), o = new T.Mesh(new T.CircleGeometry(9000, 40), m); o.rotation.x = -Math.PI / 2; o.renderOrder = 6 + i; o.userData.dy = dy; g.add(o); lixo.push(m, o.geometry); return o; });
  return { g, quadro(G, dt, noi, h) { const [, b] = faixaNebl(G), t = G.time;
      camadas.forEach((o, i) => { const y = b - 2 + o.userData.dy; o.position.set(G.cam.x + Math.sin(t * .02 + i) * 40, y, G.cam.y + t * (1.5 + i)); o.material.opacity = [.62, .7, .8][i] * clamp((h - y - 2.5) / 7, 0, 1); o.visible = o.material.opacity > .01; }); },
    dispose() { lixo.forEach(o => o.dispose()); } };
}
