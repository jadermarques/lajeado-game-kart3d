// Alívio da placa de vídeo: o que está longe custa menos, sem mexer no que está perto.
//  - niveis(): versões simples de uma malha, na mesma lista de pontos (só muda quais triângulos são ligados);
//  - reparte(): malha comprida vira pedaços de 180 m, para a placa descartar o que está atrás da câmera e fora da sombra;
//  - Vista: tira do desenho as peças paradas que a neblina já cobriu inteiras.
// Nada daqui mexe na corrida: batida, muro e carro parado continuam valendo mesmo sem desenho.
import * as T from './three.module.min.js';

// Junta os pontos vizinhos (mesmo cubinho, mesma cor, virados para o mesmo lado) num só e joga fora os triângulos que sumiram.
// grade = [tamanho do cubinho em metros, ...]. Devolve as faixas [começo, quantos] de cada nível; a 0 é a malha inteira.
export function niveis(g, grade) {
  const P = g.attributes.position, N = g.attributes.normal, K = g.attributes.color, I = Array.from(g.index.array), cheio = I.length, F = [[0, cheio]]; let sai = I;
  for (const c of grade) {
    const acha = new Map(), rep = new Uint32Array(P.count), q = [], oct = v => v > .5 ? 2 : v < -.5 ? 0 : 1;
    for (let i = 0; i < P.count; i++) { const k = Math.round(P.getX(i) / c) + '|' + Math.round(P.getY(i) / c) + '|' + Math.round(P.getZ(i) / c) + '|' + oct(N.getX(i)) + oct(N.getY(i)) + oct(N.getZ(i)) + (K ? '|' + (K.getX(i) * 12 | 0) + '|' + (K.getY(i) * 12 | 0) + '|' + (K.getZ(i) * 12 | 0) : ''); let r = acha.get(k); if (r === undefined) acha.set(k, r = i); rep[i] = r; }
    // o cubinho separa os lados, então o triângulo só some quando os três cantos caem no mesmo lugar
    const lugar = i => Math.round(P.getX(i) / c) * 73856093 ^ Math.round(P.getY(i) / c) * 19349663 ^ Math.round(P.getZ(i) / c) * 83492791, visto = new Set();
    for (let t = 0; t < cheio; t += 3) { const a = rep[I[t]], b = rep[I[t + 1]], d = rep[I[t + 2]], A = lugar(a), B = lugar(b), D = lugar(d); if (A === B || B === D || A === D) continue; const k = [A, B, D].sort().join(); if (visto.has(k)) continue; visto.add(k); q.push(a, b, d); }
    F.push([sai.length, q.length]); sai = sai.concat(q);
  }
  g.setIndex(sai); g.setDrawRange(0, cheio); return F;
}

// Peças paradas: layers tira do desenho e da sombra sem brigar com o .visible que cada módulo usa para si.
// Divide as malhas paradas grandes em pedaços. Os pontos são os mesmos (nada é copiado), só a lista de triângulos é dividida.
// A malha original fica no lugar, sem desenhar, e os pedaços seguem o material, a sombra e o .visible dela: quem troca
// o material depois (fachada que chega pela rede) continua mexendo só na original.
const LADO = 180;
// Os desvios ficam na classe, e não em cada malha: o navegador guarda para sempre a forma de um objeto com desvio próprio, e com
// ela a pista inteira (era o vazamento de memória a cada troca de pista).
class Parte extends T.Mesh { }
for (const k of ['material', 'castShadow', 'receiveShadow', 'customDepthMaterial']) Object.defineProperty(Parte.prototype, k, { get() { return this.mae ? this.mae[k] : undefined; }, set() { } });
export function reparte(grupos, solta) {
  const L = []; for (const g of grupos) g.traverse(o => { const q = o.geometry; if (!o.isMesh || o.isInstancedMesh || o.userData.partes || o.userData.parte || Array.isArray(o.material) || !q || !q.index || q.index.count < 12000 || q.groups.length || q.drawRange.count !== Infinity || o.material.transparent || o.frustumCulled === false || o.children.length) return; if (!q.boundingSphere) q.computeBoundingSphere(); if (q.boundingSphere.radius > LADO * .7) L.push(o); });
  for (const o of L) {
    const q = o.geometry, P = q.attributes.position, I = q.index.array, A = P.array, cel = new Map(); if (P.isInterleavedBufferAttribute) continue;
    for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, k = Math.floor((A[a] + A[b] + A[c]) / 3 / LADO) * 4096 + Math.floor((A[a + 2] + A[b + 2] + A[c + 2]) / 3 / LADO); let l = cel.get(k); if (!l) cel.set(k, l = []); l.push(I[t], I[t + 1], I[t + 2]); }
    if (cel.size < 2) continue; o.userData.partes = true; o.layers.mask = 0;
    for (const l of cel.values()) {
      const g = new q.constructor(); for (const k in q.attributes) g.setAttribute(k, q.attributes[k]); g.setIndex(P.count > 65535 ? new q.index.constructor(new Uint32Array(l), 1) : new q.index.constructor(new Uint16Array(l), 1));
      let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9; for (const i of l) { const x = A[i * 3], y = A[i * 3 + 1], z = A[i * 3 + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
      g.boundingSphere = q.boundingSphere.clone(); g.boundingSphere.center.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); g.boundingSphere.radius = Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2;
      const m = new Parte(g); m.mae = o; m.userData.parte = true; m.renderOrder = o.renderOrder; o.add(m); solta.push(g);
    }
  }
}

export class Vista {
  constructor() { this.p = []; this.x = 1e9; this.y = 0; this.far = 0; this.vez = 0; }
  // refaz a lista (pista nova ou peça que chegou depois)
  lista(grupos) { const p = this.p = []; for (const [g, hor] of grupos) if (g) { g.updateMatrixWorld(true); g.traverse(o => { const q = o.geometry; if (!o.isMesh || o.isInstancedMesh && !o.userData.bloco || !q || !q.attributes.position || o.frustumCulled === false || o.userData.partes) return; if (o.isInstancedMesh) { if (!o.boundingSphere) o.computeBoundingSphere(); } else if (!q.boundingSphere) q.computeBoundingSphere(); const e = o.isInstancedMesh ? o.boundingSphere : q.boundingSphere, c = e.center.clone().applyMatrix4(o.matrixWorld); const m = Array.isArray(o.material) ? o.material[0] : o.material; if (!m || m.fog === false) return; p.push([o, c.x, c.z, e.radius * o.matrixWorld.getMaxScaleOnAxis(), hor]); }); } this.x = 1e9; }
  // corta: daqui para lá a neblina já é total. hor: até onde vai o horizonte (0 = não corta)
  passa(x, y, corta) { if (Math.abs(x - this.x) + Math.abs(y - this.y) < 8 && Math.abs(corta - this.far) < corta * .04) return; this.x = x; this.y = y; this.far = corta; for (const [o, a, b, r, hor] of this.p) { if (hor) continue; const d = corta + r + 8, u = a - x, v = b - y; o.layers.mask = u * u + v * v > d * d ? 0 : 1; } }
}
