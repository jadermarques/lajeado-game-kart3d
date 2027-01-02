# Horizonte real do circuito do centro (só no Kart 3D): relevo, mata, prédios, caixas d'água e Edifício Lyall.
# python3 scripts/mapas/horizonte.py <pasta com os dados baixados>   ->  horizonte/relevo.json e centro.json
# Dados abertos: Copernicus DEM GLO-30, ESA WorldCover 2021 (CC BY 4.0), Google Open Buildings 2.5D (CC BY 4.0),
# Overture Maps / OpenStreetMap (ODbL). Eixos do jogo: x cresce para leste, y cresce para sul, em metros.
import sys, json, math, io, base64, os
import numpy as np, rasterio, rasterio.warp as W
from rasterio.transform import Affine
from scipy.ndimage import gaussian_filter, minimum_filter, maximum_filter
from shapely.geometry import Polygon, Point, LineString
from shapely.strtree import STRtree
from PIL import Image, ImageDraw
S = sys.argv[1]; LON, LAT = -51.965, -29.462; MX = 111320 * math.cos(math.radians(29.462)); MY = 110540; Z0 = 45.4
def grade(arqs, r, passo, met):
    n = int(2 * r / passo) + 1; tr = Affine(passo / MX, 0, LON - (r + passo / 2) / MX, 0, -passo / MY, LAT + (r + passo / 2) / MY); o = np.full((n, n), np.nan, 'f4')
    for a in arqs:
        with rasterio.open(a) as d:
            q = np.full((n, n), np.nan, 'f4'); W.reproject(rasterio.band(d, 1), q, dst_transform=tr, dst_crs='EPSG:4326', dst_nodata=np.nan, resampling=met); o = np.where(np.isnan(o), q, o)
    return o
DEM = [f'{S}/dem/Copernicus_DSM_COG_10_S30_00_W052_00_DEM.tif', f'{S}/dem/W053.tif']
R1, P1, R2, P2 = 2400, 40, 16000, 320; B = W.Resampling.bilinear
wc = np.load(f'{S}/wc.npy'); wh, ww = wc.shape  # lon -52.13..-51.80, lat -29.32..-29.60
def classe(x, y): c = ((np.asarray(x) / MX + LON + 52.13) / .33 * ww).astype(int).clip(0, ww - 1); l = ((-29.32 - (LAT - np.asarray(y) / MY)) / .28 * wh).astype(int).clip(0, wh - 1); return wc[l, c]
def solo(z, r, p):  # tira telhados: nas áreas construídas fica o ponto mais baixo em volta, suavizado
    n = z.shape[0]; g = np.arange(n) * p - r; X, Y = np.meshgrid(g, g); u = classe(X, Y) == 50; k = max(3, int(round(110 / p)) | 1); b = gaussian_filter(minimum_filter(z, k), .9); m = gaussian_filter(u.astype('f4'), 1.2); return z * (1 - m) + b * m
z1 = solo(grade(DEM, R1, P1, B), R1, P1) - Z0; z2 = grade(DEM, R2, P2, W.Resampling.average) - Z0
T = json.load(open(f'{S}/trk.json')); T = T['a'] if isinstance(T, dict) else T; pista = LineString([(p[1], p[2]) for p in T])
def alt(x, y): a = (x + R1) / P1; b = (y + R1) / P1; i = int(min(max(a, 0), len(z1) - 1.01)); j = int(min(max(b, 0), len(z1) - 1.01)); s = a - i; t = b - j; return float((z1[j, i] * (1 - s) + z1[j, i + 1] * s) * (1 - t) + (z1[j + 1, i] * (1 - s) + z1[j + 1, i + 1] * s) * t)
if len(sys.argv) > 2:
    rel = json.loads(open('scripts/motor/relevo.js').read().split('RELEVO=')[1].split(']')[0] + ']'); d = [alt(p[1], p[2]) - np.interp(p[0], np.arange(len(rel)) * 10, rel) for p in T[::10]]; print('dem - rua', np.percentile(d, [5, 25, 50, 75, 95]).round(1))
# prédios
J = json.load(open(f'{S}/jogo_par.json')); par = [Point(p[0], p[1]) for p in J['P'] if not p[7]]; par += [Point(np.mean(q[1][::2]), np.mean(q[1][1::2])) for q in J['blds']] if J['blds'] and isinstance(J['blds'][0][1], list) else []
arv = STRtree(par); bl = json.load(open('/mnt/project-files/lajeado-bit/quadras-src/data/overture_bld.json')); hb = np.load(f'{S}/ob/hb.npy'); rng = np.random.default_rng(5); out = []; tel = []
def cor_i(h): return int(rng.integers(0, 6 if h < 9 else 9))
for q, h in zip(bl, hb):
    p = Polygon([((a - LON) * MX, (LAT - b) * MY) for a, b in q['p']])
    if not p.is_valid: p = p.buffer(0)
    if p.is_empty or p.area < 35: continue
    c = p.centroid; d = pista.distance(c); tel.append((p, h))
    if d < 60 or d > 3600 or len(arv.query(p.buffer(4), 'intersects')): continue
    real = q['h'] or (q['f'] or 0) * 3; H = real if real > 4 else h * .92 - .8 if h > 3 else 3.6
    nome = (q['n'] or '')
    if 'yall' in nome or math.hypot(c.x + 117, c.y + 1632) < 45: continue
    if H < 9 and (d > 1300 and rng.random() > .25 or d > 2600 or p.area < 60): continue
    r = p.minimum_rotated_rectangle; k = math.sqrt(p.area / r.area); e = list(r.exterior.coords); a, b = math.dist(e[0], e[1]), math.dist(e[1], e[2]); g = math.atan2(e[1][1] - e[0][1], e[1][0] - e[0][0])
    out.append([round(c.x, 1), round(c.y, 1), round(g, 2), round(a * k, 1), round(b * k, 1), round(H, 1), round(alt(c.x, c.y), 1), cor_i(H)])
print('prédios', len(out), 'altos', sum(o[5] >= 9 for o in out), '>30 m', sum(o[5] > 30 for o in out))
# árvores: pontos da classe mata, mais densos perto
A = []
for _ in range(60000):
    r = 130 + 2200 * rng.random() ** 1.3; t = rng.random() * 2 * math.pi; x, y = -120 + r * math.cos(t), r * math.sin(t)
    if classe(x, y) != 10 or pista.distance(Point(x, y)) < 90: continue
    A.append([round(x), round(y), round(alt(x, y)), int(rng.integers(0, 8))])
    if len(A) >= 5200: break
print('árvores', len(A))
# texturas do chão
def pinta(r, n, casas):
    g = (np.arange(n) + .5) / n * 2 * r - r; X, Y = np.meshgrid(g, g); j = 14 if casas else 0; X2 = X + rng.normal(0, j, X.shape); Y2 = Y + rng.normal(0, j, X.shape); c = classe(X2, Y2)
    P = {10: (62, 92, 48), 20: (110, 128, 72), 30: (134, 152, 84), 40: (158, 156, 96), 50: (138, 140, 118), 60: (168, 146, 112), 80: (96, 122, 138), 90: (104, 130, 88)}
    o = np.zeros((n, n, 3), 'f4')
    for k, v in P.items(): o[c == k] = v
    ru = gaussian_filter(rng.normal(0, 1, (n, n)), 1.2) * 34 + gaussian_filter(rng.normal(0, 1, (n, n)), 9) * 150; o += ru[..., None] * np.where(c == 80, .2, 1)[..., None]; o = np.stack([gaussian_filter(o[..., k], .6) for k in range(3)], -1)
    im = Image.fromarray(o.clip(0, 255).astype('u1')); d = ImageDraw.Draw(im); f = n / 2 / r; cs = [(158, 92, 66), (172, 108, 80), (178, 172, 164), (150, 148, 146), (196, 192, 186), (140, 80, 60)]
    if casas:
        for i, (p, h) in enumerate(tel):
            q = [((x + r) * f, (y + r) * f) for x, y in p.exterior.coords]; d.polygon(q, fill=cs[i % 6 if h < 9 else 2 + i % 3])
    b = io.BytesIO(); im.save(b, 'webp', quality=62); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
infra = [[756, -86], [763, -75], [-108, -771], [-512, -646]]; torres = [[-308, -1049], [28, 480], [663, -2399], [-1978, -691]]; L = [-117, -1632]
J = {'z0': Z0, 'r1': R1, 'p1': P1, 'z1': [round(float(v) * 2) for v in z1.ravel()], 'r2': R2, 'p2': P2, 'z2': [round(float(v)) for v in z2.ravel()], 'b': sum(out, []), 'a': sum(A, []),
     'cx': [[*p, round(alt(*p), 1)] for p in infra], 'to': [[*p, round(alt(*p), 1)] for p in torres], 'ly': [*L, round(alt(*L), 1)], 't1': pinta(R1, 1536, True), 't2': pinta(R2, 1024, False)}
os.makedirs('horizonte', exist_ok=True); import zlib
R = {k: J[k] for k in ('z0', 'r1', 'p1', 'z1', 'r2', 'p2', 'z2')}; Q = {k: v for k, v in J.items() if k not in R}  # o relevo vem antes; o resto carrega com o jogo aberto
for n, o in (('relevo', R), ('centro', Q)): b = base64.b64encode(zlib.compress(json.dumps(o, separators=(',', ':')).encode(), 9)).decode(); open(f'horizonte/{n}.json', 'w').write(json.dumps({'z': b})); print(n, len(b) // 1024, 'KB')
