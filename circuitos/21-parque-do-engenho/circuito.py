# Circuito 21: "Parque do Engenho". Uma volta só por dentro do Parque Municipal Schlabitz (Parque do Engenho), no Centro de Lajeado:
# margem leste do lago, mata do norte (duas pontes sobre o Arroio do Engenho), margem oeste do lago, subida da mata para o lado da
# Liberato Salzano Vieira da Cunha, descida pelo acesso calçado, ponte da roda d'água e de volta ao lago.
# REAL (OpenStreetMap): contorno do parque, lago, arroio, trilha em volta do lago, acesso da Sema, ruas e prédios vizinhos.
# INVENTADO: a largura da pista, o anel da mata do norte e a subida do oeste (lá há trilhas que o mapa não traz), as pontes; o
# arroio foi afastado uns 9 m para o leste ao lado do lago, para a pista caber na margem.
# python3 circuitos/21-parque-do-engenho/circuito.py <pasta com os dados baixados>   ->  data21.json e circuitos/21-parque-do-engenho/circuito.json
# Dados abertos: Overture Maps / OpenStreetMap (ODbL), Copernicus DEM GLO-30, Google Open Buildings 2.5D (CC BY 4.0).
import sys, json, math, numpy as np
from shapely.geometry import Polygon, LineString, Point
from shapely.strtree import STRtree
from shapely.ops import unary_union
from scipy.ndimage import map_coordinates, gaussian_filter1d, minimum_filter1d, uniform_filter1d
from scipy.interpolate import splprep, splev
S = sys.argv[1]; DS = 2; LON, LAT = -51.965, -29.462; MX = 111320 * math.cos(math.radians(29.462)); MY = 110540
R = json.load(open(f'{S}/roadsG.json')); CL = {'trunk', 'primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street'}
def passo(p, d):
    q = np.r_[p, p[:1]]; l = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; n = int(round(l[-1] / d)); s = np.arange(n) * l[-1] / n; return np.stack([np.interp(s, l, q[:, j]) for j in (0, 1)], 1), l[-1] / n
WP = [(317,-395),(317.5,-425),(316.5,-455),(319,-480),(331,-499),(352,-512),(378,-522),(402,-540),(419,-562),(421,-585),(405,-598),(385,-592),(368,-577),(350,-574),(336,-582),(321,-577),(316,-558),(324,-538),(320,-518),(301,-504),(278,-492),(260,-480),(252,-461),(251,-438),(254,-418),(256,-398),(249,-379),(232,-369),(212,-371),(193,-376),(177,-368),(167,-350),(152,-333),(134,-320),(125,-305),(134,-292),(155,-294),(183,-307),(210,-320),(236,-331),(262,-340),(286,-344),(306,-361),(315,-378)]
tck, _ = splprep(np.array(WP + WP[:1], float).T, s=25, per=1); Q, d = passo(np.array(splev(np.linspace(0, 1, 6000, endpoint=False), tck)).T, DS)
RM = 13.5  # raio mínimo das curvas
for _r in range(8):
    for _ in range(3): Q, d = passo(Q, DS)
    for _ in range(400):
        t = np.roll(Q, -1, 0) - np.roll(Q, 1, 0); hh = np.unwrap(np.arctan2(t[:, 1], t[:, 0])); kk = np.abs(np.roll(hh, -1) - np.roll(hh, 1)) / 2 / DS
        kk[:3] = kk[-3:] = 0
        if kk.max() < 1 / RM: break
        m = np.clip(gaussian_filter1d((kk > 1 / (RM + 1)).astype(float), 4, mode='wrap') * 3, 0, 1)[:, None]; Q = Q * (1 - m) + np.stack([gaussian_filter1d(Q[:, j], 2.5, mode='wrap') for j in (0, 1)], 1) * m
for _ in range(4): Q, d = passo(Q, DS)
N = len(Q); T = np.roll(Q, -1, 0) - np.roll(Q, 1, 0); T /= np.linalg.norm(T, axis=1)[:, None]; NR = np.stack([-T[:, 1], T[:, 0]], 1)
s = np.arange(N) * DS; eixo = LineString(np.r_[Q, Q[:1]]); h = np.unwrap(np.arctan2(T[:, 1], T[:, 0])); K = np.abs(np.gradient(h)) / DS
print('N', N, 'volta', round(N * d), 'm; passo', round(d, 4), 'raio mínimo', round(1 / K[5:-5].max(), 1))
em = lambda x, y: int(np.hypot(Q[:, 0] - x, Q[:, 1] - y).argmin()) * DS
# ---------- parque, lago e arroio ----------
ARR = [(420, -700), (424, -683), (418, -658), (400, -611), (385, -574), (366, -535), (351, -513), (340, -492), (334, -470), (332, -452), (331, -425), (331.5, -398), (328, -374), (319.5, -351), (303, -335), (286, -325), (258, -317), (229, -307), (219, -302), (204, -291), (185, -270), (185, -258), (193, -238)]
PARQ = []; LAGO = None; pol = lambda g: Polygon([((a - LON) * MX, (LAT - b) * MY) for a, b, *_ in g['coordinates'][0]])
for o in json.load(open(f'{S}/land_use.json')):
    if o['class'] == 'park' and o['geometry']['type'] == 'Polygon':
        g = pol(o['geometry'])
        if g.distance(Point(150, -300)) < 20 and g.area < 60000: PARQ.append(g)
for o in json.load(open(f'{S}/water.json')):
    if o['geometry']['type'] == 'Polygon':
        g = pol(o['geometry'])
        if g.contains(Point(287, -420)): LAGO = g
PARQ = unary_union(PARQ).buffer(.2); alvo = np.full(N, 4.8)
faixa = eixo.buffer(7.2); LAGO = max(getattr(LAGO.difference(eixo.buffer(7.6)), 'geoms', [LAGO.difference(eixo.buffer(7.6))]), key=lambda g: g.area).buffer(-.8).buffer(.8).simplify(.4)
VERT = LineString([(246, -350), (250, -338), (254, -326), (258, -317)]); AR = LineString(ARR)
def cruza(l): g = eixo.intersection(l); return sorted(round(eixo.project(p), 1) for p in getattr(g, 'geoms', [g]) if not g.is_empty)
CA, CV = cruza(AR), cruza(VERT); print('pontes do arroio', CA, 'vertedouro', CV, 'lago', round(LAGO.area), 'dist', round(LAGO.distance(eixo), 1))
fora = [(k * DS, round(PARQ.exterior.distance(Point(Q[k])), 1)) for k in range(0, N, 3) if not PARQ.contains(Point(Q[k]))]; print('eixo fora do parque', fora)
junto = []
for k in range(0, N, 3):
    dd = np.hypot(*(Q - Q[k]).T); di = np.abs(np.arange(N) - k); di = np.minimum(di, N - di); dd[di < 20] = 99
    if dd.min() < 17: junto.append((k * DS, int(dd.argmin()) * DS, round(dd.min(), 1)))
print('trechos a menos de 17 m', junto)
# ---------- prédios ----------
H = np.load(f'{S}/ob/alturas.npy')
from rasterio.warp import transform as tf
def altura(p):
    c = p.representative_point(); e, nn = tf('EPSG:4326', 'EPSG:32722', [LON + c.x / MX], [LAT - c.y / MY]); i = int((6740439.38 + 8300 - nn[0]) / 4); j = int((e[0] - (406427.76 - 6300)) / 4); r = max(1, int(math.sqrt(p.area) / 9)); w = H[max(0, i - r):i + r + 1, max(0, j - r):j + r + 1]; return float(np.percentile(w, 80)) if w.size else 0
x0, x1, y0, y1 = Q[:, 0].min() - 170, Q[:, 0].max() + 170, Q[:, 1].min() - 170, Q[:, 1].max() + 170
B = []; flat = []; cont = dict(mapa=0, satelite=0, padrao=0)
for o in json.load(open(f'{S}/bldG.json')):
    a, b = o['p'][0]
    if not (x0 - 60 < a < x1 + 60 and y0 - 60 < b < y1 + 60): continue
    g = Polygon(o['p']).buffer(0)
    if g.is_empty or g.area < 20: continue
    dist = g.distance(eixo)
    if dist > 110:
        if g.area > 30 and dist < 175: flat.append([0, [round(v, 1) for q in o['p'] for v in q]])
        continue
    real = o['h'] or o['f'] * 3; m = altura(g)
    if real > 4: z = real; cont['mapa'] += 1
    elif m > 3: z = min(24, max(3.4, m * .92 - .3)); cont['satelite'] += 1
    else: z = 3.5 + (int(abs(a * 7 + b * 13)) % 10) * .09; cont['padrao'] += 1
    if g.area < 60: z = min(z, 4)
    g = g.difference(faixa)
    for q in getattr(g, 'geoms', [g]):
        if q.geom_type != 'Polygon' or q.area < 16: continue
        r = q.minimum_rotated_rectangle.exterior.coords; lado = min(math.dist(r[0], r[1]), math.dist(r[1], r[2]))
        if lado < 2.6: continue   # lasca que sobrou do recorte da rua
        B.append((round(z, 1), '', o['n'].replace('Fruki', 'Fruti'), q.simplify(.3)))   # nome fictício da tabela de marcas
print('prédios', len(B), cont, 'altura mediana', np.median([b[0] for b in B]), 'máx', max(b[0] for b in B))
hw = np.full(N, 4.8); dl = np.array([LAGO.distance(Point(q)) for q in Q])
# beira: guarda-corpo perto do asfalto na margem do lago e nas pontes; no resto, acostamento de terra
W = {}; TP = {}
lado_l = np.array([1 if (np.array(LAGO.centroid.coords[0]) - Q[i]) @ NR[i] > 0 else -1 for i in range(N)])
for sd in (-1, 1):
    w = np.full(N, 8.0); w[(dl < 14) & (lado_l == sd)] = 7.0; da = np.array([AR.distance(Point(q)) for q in Q + NR * sd * 8]); w[da < 5] = 7.0
    for c in CA + CV: w[np.abs(s - c) < 9] = 5.3   # ponte: o guarda-corpo fica na beira das tábuas
    W[sd] = np.minimum(gaussian_filter1d(w, 2, mode='wrap'), w + .2); TP[sd] = np.full(N, 4)
# ---------- relevo ----------
# O satélite (30 m) mede a copa das árvores; `solo` já tira parte disso. Mistura dos dois, alisada, com a margem do lago plana.
amostra = lambda f, o: map_coordinates(np.load(f'{S}/{f}'), [(Q[:, 1] + o) / 20, (Q[:, 0] + o) / 20], order=1).astype(float)
e = amostra('solo.npy', 8300) * .6 + (amostra('dem.npy', 9000) - 45.4) * .4; e = gaussian_filter1d(e, 9, mode='wrap'); ZL = -8.6
m = np.clip((dl - 9) / 30, 0, 1); m = m * m * (3 - 2 * m); e = ZL * (1 - m) + np.maximum(e, ZL - 1.5) * m; e = gaussian_filter1d(e, 5, mode='wrap')
for _ in range(900):
    if np.abs(np.roll(e, -1) - e).max() / DS <= .12: break
    e = gaussian_filter1d(e, 5, mode='wrap')
g = (np.roll(e, -1) - e) / DS; print('cota', e.min().round(1), e.max().round(1), 'rampa máx %', (np.abs(g).max() * 100).round(1), 'sobe por volta', np.clip(np.diff(e), 0, None).sum().round())
em = lambda x, y: int(np.hypot(Q[:, 0] - x, Q[:, 1] - y).argmin()) * DS
AN = dict(mata=em(331, -499), lagoO=em(262, -482), subida=em(232, -369), acesso=em(134, -292), roda=em(236, -331), lagoL=em(300, -355)); print(AN)
roads = []; inb = lambda q: x0 <= q[0] <= x1 and y0 <= q[1] <= y1
for c, n, q, _ in R:
    if c in ('footway', 'path', 'steps', 'cycleway', 'track', 'service', 'pedestrian') or c is None or len(q) < 2: continue
    if LineString(q).distance(eixo) < 330: roads.append([c, n, [round(v, 1) for p in q for v in p]])
agua = []; cx = Polygon([(x0 - 300, y0 - 300), (x1 + 300, y0 - 300), (x1 + 300, y1 + 300), (x0 - 300, y1 + 300)])
for o in json.load(open(f'{S}/water.json')):
    ge = o['geometry']
    if ge['type'] not in ('Polygon', 'MultiPolygon'): continue
    for pl in ([ge['coordinates']] if ge['type'] == 'Polygon' else ge['coordinates']):
        q = Polygon([((a - LON) * MX, (LAT - b) * MY) for a, b, *_ in pl[0]]).buffer(0)
        if q.is_empty or q.distance(eixo) > 700: continue
        q = q.intersection(cx).simplify(1.2)
        for r in getattr(q, 'geoms', [q]):
            if r.geom_type == 'Polygon' and r.area > 60: agua.append([round(v, 1) for p in r.exterior.coords for v in p])
agua = [q for q in agua if Polygon(list(zip(q[::2], q[1::2]))).distance(Point(287, -420)) > 5]; agua.append([round(v, 1) for p in LAGO.exterior.coords for v in p])
print('águas', len(agua), 'ruas', len(roads))
D = {'lm': [], 'box': [round(x0), round(x1), round(y0), round(y1)], 'roads': roads, 'blds': flat,
     'tk': [[round(float(Q[i, 0]), 2), round(float(Q[i, 1]), 2), round(float(hw[i]), 2), round(float(W[-1][i]), 2), round(float(W[1][i]), 2), int(TP[-1][i]), int(TP[1][i])] for i in range(N)],
     'b3': [[z, f, n, [round(v, 1) for c in list(q.exterior.coords)[:-1] for v in c]] for z, f, n, q in B], 'far': [], 's0': 0, 'water': agua, 'br': [], 'elv': [round(float(v), 2) for v in e]}
json.dump(D, open('data21.json', 'w'), separators=(',', ':'), ensure_ascii=False)
def onde(x, y): i = int(np.hypot(Q[:, 0] - x, Q[:, 1] - y).argmin()); v = np.array([x, y]) - Q[i]; return [i * DS, 1 if v @ NR[i] > 0 else -1]
m10 = np.interp(np.arange(0, N * DS, 4), s, e); L = N * DS  # a cada 4 m, para as lombas dos saltos não sumirem
C = dict(AN, L=L, zmin=round(float(e.min()), 1), zmax=round(float(e.max()), 1), pontes=[round(c) for c in CA + CV], vert=[round(c) for c in CV], lago=agua[-1], arroio=[v for p in ARR for v in p], vertedouro=[round(v, 1) for p in VERT.coords for v in p], parque=[[round(v, 1) for p in g.exterior.coords for v in p] for g in [getattr(PARQ, 'geoms', [PARQ])[0].simplify(.5)]], relevo=[round(v * 10) for v in m10.tolist()])
json.dump(C, open('circuitos/21-parque-do-engenho/circuito.json', 'w'), separators=(',', ':')); print({k: v for k, v in C.items() if k != 'relevo'})
for a in range(0, N * DS, 300): i = a // DS; print(a, Q[i].round().tolist(), 'z', round(e[i], 1), 'hw', hw[i].round(1), 'esq', TP[-1][i], 'dir', TP[1][i], end=' | ')
