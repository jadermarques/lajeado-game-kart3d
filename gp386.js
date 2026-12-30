// Evento do GP da BR-386 (pista 13): torcida nas arquibancadas, equipes no grid com guarda-sóis e a saída delas antes da largada.
// Tudo aqui é cenário de evento, inventado: não existe na rodovia.
import * as T from './three.module.min.js';
import { Malha, C } from './malha.js';
import { Gente, aparencia, POSE } from './pessoas.js';
import { ARQ } from './arquibancada.js';

const EQUIPE = [0xd8281e, 0x1f6fd8, 0x2f9a4a, 0xf2c230, 0xe87ab0, 0x7a3fb0, 0xf08a2a, 0x1f8a8a], T_SAI = 8.2, T_LIVRE = 4.7; // segundos da contagem
const H = (i, k) => { let v = Math.imul(i * 7919 + k * 104729 + 1, 2654435761) >>> 0; v ^= v >>> 15; v = Math.imul(v, 2246822519) >>> 0; v ^= v >>> 13; return (v >>> 0) / 4294967296; };

export function montaGP386(G, PLN, tempo) {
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
