# Horizonte real dos circuitos 2 a 7 (só no Kart 3D): relevo, mata, prédios, caixas d'água, torres e Edifício Lyall.
# python3 scripts/mapas/horizontes.py <pasta> <circuito>   ->  horizonte/relevoN.json e horizonte/cidadeN.json
# Mesmas fontes de scripts/mapas/horizonte.py (créditos no README); a pasta precisa de solo.npy, bldG.json, ob/alturas.npy, infraG.json e pistaN.json.
import sys, json, math, io, base64, os, zlib
import numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter
from shapely.geometry import Polygon, Point, LineString
from shapely.strtree import STRtree
from PIL import Image, ImageDraw
S = sys.argv[1]; CI = int(sys.argv[2]); zs = np.load(f'{S}/solo.npy'); wc = np.load(f'{S}/wc.npy'); wh, ww = wc.shape; LON, LAT = -51.965, -29.462; MX = 111320 * math.cos(math.radians(29.462)); MY = 110540
import rasterio, rasterio.warp as W
from rasterio.transform import Affine
def classe(x, y): c = ((np.asarray(x) / MX + LON + 52.13) / .33 * ww).astype(int).clip(0, ww - 1); l = ((-29.32 - (LAT - np.asarray(y) / MY)) / .28 * wh).astype(int).clip(0, wh - 1); return wc[l, c]
J = json.load(open(f'{S}/pista{CI}.json')); T = J['T']; from pedacos import linha; pista = linha(T); bx0, bx1, by0, by1 = J['box']
OX, OY = round((bx0 + bx1) / 2), round((by0 + by1) / 2); P1 = 40; R1 = math.ceil((max(bx1 - bx0, by1 - by0) / 2 + 700) / P1) * P1; P2 = 320; R2 = 14720
g = np.arange(2 * R1 // P1 + 1) * P1 - R1; X, Y = np.meshgrid(g + OX, g + OY); z1 = map_coordinates(zs, [(Y + 8300) / 20, (X + 8300) / 20], order=1, mode='nearest')
n = 2 * R2 // P2 + 1; tr = Affine(P2 / MX, 0, LON + (OX - R2 - P2 / 2) / MX, 0, -P2 / MY, LAT - (OY - R2 - P2 / 2) / MY); z2 = np.full((n, n), np.nan, 'f4')
for a in (f'{S}/dem/Copernicus_DSM_COG_10_S30_00_W052_00_DEM.tif', f'{S}/dem/W053.tif'):
    with rasterio.open(a) as d: q = np.full((n, n), np.nan, 'f4'); W.reproject(rasterio.band(d, 1), q, dst_transform=tr, dst_crs='EPSG:4326', dst_nodata=np.nan, resampling=W.Resampling.average); z2 = np.where(np.isnan(z2), q, z2)
z2 = np.nan_to_num(z2 - 45.4, nan=float(np.nanmin(z2)) - 45.4)
def alt(x, y): return float(map_coordinates(z1, [[(y - OY + R1) / P1], [(x - OX + R1) / P1]], order=1, mode='nearest')[0])
# prédios que o jogo ainda não tem
par = [LineString([(p[2], p[3]), (p[4], p[5])]) for p in J['P']]
D = json.load(open(f'data{CI}.json')); par += [q for q in (Polygon(list(zip(v[::2], v[1::2]))).buffer(0) for v in [b[1] for b in D['blds']] + [b[3] for b in D['b3']] if len(v) >= 6) if not q.is_empty]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import bento; par += bento.contornos() if CI >= 16 else []
arv = STRtree(par); rng = np.random.default_rng(5); H = np.load(f'{S}/ob/alturas.npy')
from rasterio.warp import transform as tf
def altura(p):
    c = p.representative_point(); e, nn = tf('EPSG:4326', 'EPSG:32722', [LON + c.x / MX], [LAT - c.y / MY]); i = int((6740439.38 + 8300 - nn[0]) / 4); j = int((e[0] - (406427.76 - 6300)) / 4)
    w = H[max(0, i - 1):i + 2, max(0, j - 1):j + 2]; return float(w.max()) if w.size else 0
out = []; tel = []; ly = pista.distance(Point(-117, -1632))
for q in json.load(open(f'{S}/bldG.json')):
    x, y = q['p'][0]
    if abs(x - OX) > R1 + 300 or abs(y - OY) > R1 + 300: continue
    p = Polygon(q['p'])
    if not p.is_valid: p = p.buffer(0)
    if p.is_empty or p.area < 35: continue
    c = p.centroid; d = pista.distance(c); tel.append(p)
    if d < 30 or d > 2600 or len(arv.query(p.buffer(3), 'intersects')): continue
    if 'yall' in (q['n'] or '') or math.hypot(c.x + 210, c.y + 1700) < 45: continue
    if d > 900 and p.area < 160 and rng.random() > .3 or d > 1500 and p.area < 260: continue
    real = q['h'] or (q['f'] or 0) * 3; h = 0 if real > 4 else altura(p); a = real if real > 4 else h * .92 - .8 if h > 3.6 else 3.4; a = bento.baixa(p, a) if CI >= 16 else a
    if a < 9 and d > 1500: continue
    r = p.minimum_rotated_rectangle; k = math.sqrt(p.area / r.area); e = list(r.exterior.coords); u, v = math.dist(e[0], e[1]), math.dist(e[1], e[2]); t = math.atan2(e[1][1] - e[0][1], e[1][0] - e[0][0])
    out.append([round(c.x), round(c.y), round(t, 2), round(u * k, 1), round(v * k, 1), round(a, 1), round(alt(c.x, c.y), 1), int(rng.integers(0, 6 if a < 9 else 9))])
print(CI, 'prédios', len(out), 'altos', sum(o[5] >= 9 for o in out), '>30 m', sum(o[5] > 30 for o in out), 'R1', R1, 'Lyall a', round(ly))
# mata: mais densa perto da pista, para fechar a vista onde o mapa tem árvores
A = []; L = pista.length; paredes = STRtree([p for p in tel]) if tel else None
for k in range(90000):
    o = pista.interpolate(rng.random() * L); r = 55 + 1500 * rng.random() ** 1.9; t = rng.random() * 2 * math.pi; x, y = o.x + r * math.cos(t), o.y + r * math.sin(t); K = int(classe(x, y))
    if K != 10 and not (K in (20, 30, 40) and rng.random() < .05): continue
    if pista.distance(Point(x, y)) < 45 or len(paredes.query(Point(x, y).buffer(4), 'intersects')): continue
    A.append([round(x), round(y), round(alt(x, y), 1), int(rng.integers(0, 8))])
    if len(A) >= 8500: break
if CI >= 16: A = [a for a in A if min(bento.E.distance(Point(a[0], a[1])), bento.A.distance(Point(a[0], a[1]))) > 60]  # na Bento Rosa a mata é de bento.js
perto = [a for a in A if pista.distance(Point(a[0], a[1])) < 170]; A = [a for a in A if a not in perto]; json.dump(perto, open(f'{S}/perto{CI}.json', 'w'))  # as de perto viram árvores de verdade em ruas.py
print('árvores', len(A), 'perto', len(perto))
def pinta(r, n, casas):
    g = (np.arange(n) + .5) / n * 2 * r - r; X, Y = np.meshgrid(g + OX, g + OY); j = 14 if casas else 0; c = classe(X + rng.normal(0, j, X.shape), Y + rng.normal(0, j, X.shape))
    P = {10: (62, 92, 48), 20: (110, 128, 72), 30: (134, 152, 84), 40: (158, 156, 96), 50: (138, 140, 118), 60: (168, 146, 112), 80: (96, 122, 138), 90: (104, 130, 88)}; o = np.zeros((n, n, 3), 'f4')
    for k, v in P.items(): o[c == k] = v
    ru = gaussian_filter(rng.normal(0, 1, (n, n)), 1.2) * 34 + gaussian_filter(rng.normal(0, 1, (n, n)), 9) * 150; o += ru[..., None] * np.where(c == 80, .2, 1)[..., None]; o = np.stack([gaussian_filter(o[..., k], .6) for k in range(3)], -1)
    im = Image.fromarray(o.clip(0, 255).astype('u1')); d = ImageDraw.Draw(im); f = n / 2 / r; cs = [(158, 92, 66), (172, 108, 80), (178, 172, 164), (150, 148, 146), (196, 192, 186), (140, 80, 60)]
    if casas:
        for i, p in enumerate(tel): d.polygon([((x - OX + r) * f, (y - OY + r) * f) for x, y in p.exterior.coords], fill=cs[i % 6])
    b = io.BytesIO(); im.save(b, 'webp', quality=50); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
inf = [o for o in json.load(open(f'{S}/infraG.json')) if abs(o['x'] - OX) < R1 and abs(o['y'] - OY) < R1 and pista.distance(Point(o['x'], o['y'])) > 25]
cx = [[o['x'], o['y'], round(alt(o['x'], o['y']), 1)] for o in inf if o['c'] == 'water_tower']; to = [[o['x'], o['y'], round(alt(o['x'], o['y']), 1)] for o in inf if o['c'] in ('communication_tower', 'mast')]
R = {'ox': OX, 'oy': OY, 'r1': R1, 'p1': P1, 'z1': [round(float(v) * 2) for v in z1.ravel()], 'r2': R2, 'p2': P2, 'z2': [round(float(v)) for v in z2.ravel()]}
Q = {'b': sum(out, []), 'a': sum(A, []), 'cx': cx, 'to': to, 'ly': [-210, -1700, round(alt(-210, -1700), 1)], 'lh': {2: 300, 3: 300, 5: 400, 6: 400}.get(CI, 0),  # nas pistas 4 e 7 a torre já está no jogo
      't1': pinta(R1, 1536, True), 't2': pinta(R2, 768, False)}
for k, o in ((f'relevo{CI}', R), (f'cidade{CI}', Q)): b = base64.b64encode(zlib.compress(json.dumps(o, separators=(',', ':')).encode(), 9)).decode(); open(f'horizonte/{k}.json', 'w').write(json.dumps({'z': b})); print(k, len(b) // 1024, 'KB')
