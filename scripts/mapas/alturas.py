# Altura dos prédios dos circuitos 2 a 7 medida por satélite (Google Open Buildings 2.5D Temporal, CC BY 4.0).
# python3 scripts/mapas/alturas.py <pasta com os dados baixados>   ->  scripts/motor/alturas.js (um caractere por prédio, em metros; 0 = sem medida)
import sys, json, numpy as np
from shapely.geometry import Polygon
from shapely import contains_xy
from rasterio.warp import transform as tf
S = sys.argv[1]; LON, LAT, MX, MY = -51.965, -29.462, 111320 * np.cos(np.radians(29.462)), 110540
H = np.load(f'{S}/ob/alturas.npy'); A = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
def mede(v):
    if len(v) < 6: return 0
    p = Polygon(list(zip(v[::2], v[1::2]))).buffer(0)
    if p.is_empty: return 0
    x0, y0, x1, y1 = p.bounds; X, Y = np.meshgrid(np.arange(x0 + .5, x1, 2.), np.arange(y0 + .5, y1, 2.)); m = contains_xy(p, X, Y); X, Y = X[m], Y[m]
    if not len(X): return 0
    e, n = tf('EPSG:4326', 'EPSG:32722', list(LON + X / MX), list(LAT - Y / MY)); i = ((6740439.38 + 8300 - np.array(n)) / 4).astype(int); j = ((np.array(e) - (406427.76 - 6300)) / 4).astype(int); k = (i >= 0) & (j >= 0) & (i < H.shape[0]) & (j < H.shape[1])
    if not k.any(): return 0
    return float(np.percentile(H[i[k], j[k]], 80))
out = {}
for c in range(2, 8):
    D = json.load(open(f'data{c}.json')); a = [mede(b[3]) for b in D['b3']]; b = [mede(q[1]) for q in D['blds']]; h = np.array([q[0] for q in D['b3']]); a_ = np.array(a)
    print(c, 'medidos', (a_ > 2.2).mean().round(2), 'mapa', np.percentile(h, [10, 50, 90, 99]), 'satélite', np.percentile(a_[a_ > 2.2], [10, 50, 90, 99]).round(1), 'casas', np.percentile([v for v in b if v > 2.2] or [0], [10, 50, 90]).round(1))
    f = lambda q: ''.join(A[min(61, round(v))] if v > 2.2 else '0' for v in q); out[c - 1] = [f(a), f(b)]
open('scripts/motor/alturas.js', 'w').write('// Gerado por scripts/mapas/alturas.py. Não editar aqui.\nconst ALTURAS=' + json.dumps(out, separators=(',', ':')) + ';\n' + "function altN(q,i){const a=ALTURAS[CI];return a&&a[q][i]?'0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'.indexOf(a[q][i]):0};\n")
