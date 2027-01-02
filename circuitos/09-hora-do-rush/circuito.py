# Circuito 9, Hora do Rush (só no Kart 3D): a volta da pista 3 (Taquari) sem o quarteirão da Praça da Matriz.
# Rodar da raiz: python3 circuitos/09-hora-do-rush/circuito.py. Gera data9.json e circuitos/09-hora-do-rush/circuito.json (lido por circuitos/09-hora-do-rush/circuito.js).
# O corte é no ponto em que a pista 3 cruza a si mesma; no lugar entra uma esquina de raio RAIO.
import json, math, re, os
import numpy as np
K = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')
D3 = json.load(open(os.path.join(K, 'data3.json')))
T3 = np.array(D3['tk'], float); xy = T3[:, :2]
s3 = np.r_[0, np.cumsum(np.hypot(*np.diff(xy, axis=0).T))]; L3 = s3[-1] + math.dist(xy[-1], xy[0])
RAIO = 24
def cruza():
    for i in range(800, 1100):
        for j in range(i + 20, 1300):
            p, q, r, u = xy[i], xy[i + 1], xy[j], xy[j + 1]; d1, d2 = q - p, u - r; den = d1[0] * d2[1] - d1[1] * d2[0]
            if abs(den) < 1e-9: continue
            a = ((r - p)[0] * d2[1] - (r - p)[1] * d2[0]) / den; b = ((r - p)[0] * d1[1] - (r - p)[1] * d1[0]) / den
            if 0 <= a <= 1 and 0 <= b <= 1: return i, j, p + d1 * a
i, j, X0 = cruza(); a, b = s3[i] - RAIO, s3[j] + RAIO
ia, ib = int(np.searchsorted(s3, a)), int(np.searchsorted(s3, b))
P, Q = T3[ia], T3[ib]; ta = (xy[ia] - xy[ia - 3]); ta /= np.hypot(*ta); tb = (xy[ib + 3] - xy[ib]); tb /= np.hypot(*tb)
ch = math.dist(P[:2], Q[:2]); n = max(4, round(ch * 1.11 / 2)); E = []
for k in range(1, n):
    f = k / n; h00, h10, h01, h11 = 2*f**3 - 3*f**2 + 1, f**3 - 2*f**2 + f, -2*f**3 + 3*f**2, f**3 - f**2
    p = h00 * P[:2] + h10 * ta * ch * 1.25 + h01 * Q[:2] + h11 * tb * ch * 1.25
    r = P * (1 - f) + Q * f; r[:2] = p; r[5:] = (P if f < .5 else Q)[5:]; E.append(r)
T = np.r_[T3[:ia + 1], np.array(E), T3[ib:]]
# passo exato de 2 m na volta fechada
C = np.r_[T, T[:1]]; s = np.r_[0, np.cumsum(np.hypot(*np.diff(C[:, :2], axis=0).T))]; L = s[-1]; N = round(L / 2); u = np.arange(N) * L / N
R = np.zeros((N, 7)); 
for c in range(5): R[:, c] = np.interp(u, s, C[:, c])
idx = np.clip(np.searchsorted(s, u + 1e-6) - 1, 0, len(T) - 1); R[:, 5:] = T[idx, 5:]
sj = s[ia]; fil = s[ia + len(E) + 1] - s[ia]; corte = (b - a) - fil
print('cruzamento', X0.round(1), 'corta s3 de %.0f a %.0f; esquina de %.0f m; volta %.0f m (pista 3: %.0f); N=%d passo %.4f' % (a, b, fil, L, L3, N, L / N))
D = {k: D3[k] for k in D3 if k != 'tk'}
D['tk'] = [[round(float(v), 2) for v in r[:5]] + [int(r[5]), int(r[6])] for r in R]; D['s0'] = 0
D['lm'] = [l for l in D['lm'] if l[0] not in ('IGREJA MATRIZ',)]
json.dump(D, open(os.path.join(K, 'data9.json'), 'w'), separators=(',', ':'))
# relevo: o da pista 3, levado para a posição nova
src = open(os.path.join(K, 'scripts/motor/relevos.js')).read()
rel3 = np.array(json.loads(re.search(r'[{,]3:(\[[-\d,]+\])', src).group(1)), float)
def s9to3(v): return v if v <= a else (v + corte if v >= a + fil else None)
n9 = round(L / 10); rv = []
for k in range(n9):
    v = k * L / n9; w = s9to3(v)
    if w is None: f = (v - a) / fil; z0 = np.interp(a, np.arange(len(rel3)) * L3 / len(rel3), rel3); z1 = np.interp(b, np.arange(len(rel3)) * L3 / len(rel3), rel3); rv.append(z0 * (1 - f) + z1 * f)
    else: rv.append(np.interp(w, np.r_[np.arange(len(rel3)) * L3 / len(rel3), L3], np.r_[rel3, rel3[0]]))
M = {'a': round(a, 1), 'b': round(b, 1), 'fil': round(fil, 1), 'corte': round(corte, 1), 'L': round(L, 1), 'L3': round(L3, 1), 'relevo': [int(round(v)) for v in rv]}
json.dump(M, open(os.path.join(K, 'circuitos/09-hora-do-rush/circuito.json'), 'w'), separators=(',', ':'))
print({k: v for k, v in M.items() if k != 'relevo'}, 'relevo', len(rv), min(rv), max(rv))
