# Circuito 18: "Noite na Mata". Uma volta pela mata entre a Carlos Spohr Filho e o Santo Antônio, de noite:
# Carlos Spohr Filho, acesso ao lado da RS-130, Frederico Henrique Dellbrugge (mata), ruas do loteamento, Av. Henrique Stein Filho
# e Arnoldo Uhry (mata fechada). A mata vem do mapa de cobertura do solo (ESA WorldCover 2021, classe 10 = árvores).
# Nenhuma ligação inventada: todas as ruas estão no mapa.
# python3 circuitos/18-noite-na-mata/circuito.py <pasta com os dados baixados>   ->  data18.json e circuitos/18-noite-na-mata/circuito.json
# Dados abertos: Overture Maps / OpenStreetMap (ODbL), Copernicus DEM GLO-30, Google Open Buildings 2.5D (CC BY 4.0).
import sys, json, math, numpy as np
from shapely.geometry import Polygon, LineString, Point
from shapely.strtree import STRtree
from scipy.ndimage import map_coordinates, gaussian_filter1d, minimum_filter1d, uniform_filter1d
import networkx as nx
S = sys.argv[1]; DS = 2; LON, LAT = -51.965, -29.462; MX = 111320 * math.cos(math.radians(29.462)); MY = 110540
R = json.load(open(f'{S}/roadsG.json')); CL = {'trunk', 'primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street'}
G = nx.Graph()
for c, n, q, _ in R:
    if c in CL:
        for a, b in zip(q, q[1:]): G.add_edge(tuple(np.round(a, 1)), tuple(np.round(b, 1)), d=math.dist(a, b))
LIG = ((-1740.0, 300.0), (-1740.0, 300.0))  # sem ligação inventada
NO = np.array(G.nodes); perto = lambda p: tuple(NO[np.hypot(NO[:, 0] - p[0], NO[:, 1] - p[1]).argmin()])
G.add_edge(perto(LIG[0]), perto(LIG[1]), d=math.dist(*LIG)); NO = np.array(G.nodes); perto = lambda p: tuple(NO[np.hypot(NO[:, 0] - p[0], NO[:, 1] - p[1]).argmin()])
# pontos de passagem (metros do jogo); a volta começa no pé da Alcídio Bruinsma, antes da esquina da Carlos Spohr Filho
WP = [(-1900, 268), (-2250, 170), (-2560, 0), (-2850, 300), (-2530, 780), (-2180, 1300), (-1900, 1230), (-1740, 1000), (-1740, 300), (-1900, 268)]
P = []
for a, b in zip(WP, WP[1:]):
    p = nx.shortest_path(G, perto(a), perto(b), weight='d'); P += [tuple(map(float, q)) for q in p[:-1]]
# tira idas e voltas de poucos metros nos pontos de passagem
k = 0
while k < len(P):
    if P[k - 1] == P[(k + 1) % len(P)]: del P[k]; k = 0
    else: k += 1
def passo(p, d):
    q = np.r_[p, p[:1]]; l = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; n = int(round(l[-1] / d)); s = np.arange(n) * l[-1] / n; return np.stack([np.interp(s, l, q[:, j]) for j in (0, 1)], 1), l[-1] / n
P = np.array(P); Q, _ = passo(P, 1.0)
for w in (27, 21): Q = np.stack([uniform_filter1d(Q[:, j], w, mode='wrap') for j in (0, 1)], 1)
# esquinas de 90 graus viram curvas de pelo menos 15 m de raio: só o pedaço apertado é alisado
Q, d = passo(Q, DS)
for _ in range(4000):
    a = np.roll(Q, 4, 0); b = np.roll(Q, -4, 0); u, v = Q - a, b - Q; k = np.abs(np.arctan2(u[:, 0] * v[:, 1] - u[:, 1] * v[:, 0], (u * v).sum(1))) / 8
    if k.max() < 1 / 16: break
    m = np.clip(gaussian_filter1d((k > 1 / 16).astype(float), 5, mode='wrap') * 3, 0, 1)[:, None]; Q = Q * (1 - m) + np.stack([gaussian_filter1d(Q[:, j], 3, mode='wrap') for j in (0, 1)], 1) * m
# esquinas fechadas do loteamento: abre até 14 m de raio, medido ponto a ponto
# (os pontos se juntam nas esquinas, então é preciso espaçar de novo antes de medir)
for _r in range(6):
    for _ in range(3): Q, d = passo(Q, DS)
    for _ in range(600):
        t = np.roll(Q, -1, 0) - np.roll(Q, 1, 0); hh = np.unwrap(np.arctan2(t[:, 1], t[:, 0])); kk = np.abs(np.roll(hh, -1) - np.roll(hh, 1)) / 2 / DS
        kk[:3] = kk[-3:] = 0
        if kk.max() < 1 / 14: break
        m = np.clip(gaussian_filter1d((kk > 1 / 15).astype(float), 4, mode='wrap') * 3, 0, 1)[:, None]; Q = Q * (1 - m) + np.stack([gaussian_filter1d(Q[:, j], 2.5, mode='wrap') for j in (0, 1)], 1) * m
for _ in range(4): Q, d = passo(Q, DS)
N = len(Q); T = np.roll(Q, -1, 0) - np.roll(Q, 1, 0); T /= np.linalg.norm(T, axis=1)[:, None]; NR = np.stack([-T[:, 1], T[:, 0]], 1)
s = np.arange(N) * DS; eixo = LineString(np.r_[Q, Q[:1]]); h = np.unwrap(np.arctan2(T[:, 1], T[:, 0])); K = np.abs(np.gradient(h)) / DS
print('N', N, 'volta', round(N * d), 'm; passo', round(d, 4), 'raio mínimo', round(1 / K[5:-5].max(), 1))
em = lambda x, y: int(np.hypot(Q[:, 0] - x, Q[:, 1] - y).argmin()) * DS
# nome da rua por trecho
AN = {k: em(*v) for k, v in dict(acesso=(-2560, 0), lenz=(-2850, 300), dell=(-2540, 715), stein=(-2180, 1300), uhry=(-1850, 1380), mata=(-1740, 690), spohr=(-1740, 300)).items()}
print(AN)
alvo = np.where((s >= AN['dell']) & (s < AN['stein']), 5.2, np.where((s >= AN['uhry']) & (s < AN['spohr']), 5.6, 6.2))
faixa = Polygon()
from shapely.ops import unary_union
faixa = unary_union([LineString(np.r_[Q, Q[:1]][i:i + 6]).buffer(alvo[i] + 2.2) for i in range(0, N, 5)])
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
        B.append((round(z, 1), '', o['n'], q.simplify(.3)))
print('prédios', len(B), cont, 'altura mediana', np.median([b[0] for b in B]), 'máx', max(b[0] for b in B))
TR = STRtree([b[3] for b in B])
def raio(i, sd, mx=26):
    a = Point(Q[i]); l = LineString([Q[i], Q[i] + NR[i] * sd * mx]); m = mx
    for k in TR.query(l):
        x = B[k][3].intersection(l)
        if not x.is_empty: m = min(m, a.distance(x))
    return m
raios = {sd: np.array([raio(i, sd) for i in range(N)]) for sd in (-1, 1)}
hw = np.minimum(alvo, np.clip(np.minimum(raios[-1], raios[1]) - 1.9, 4.6, 9)); hw = uniform_filter1d(minimum_filter1d(hw, 9, mode='wrap'), 15, mode='wrap')
# transversais: boca de rua (tipo 2, com cavaletes)
seg = []
for c, n, q, _ in R:
    if c in CL:
        for a, b in zip(q, q[1:]):
            if math.dist(a, b) > .5: seg.append(LineString([a, b]))
TS = STRtree(seg)
def boca(i, sd):
    p = Point(Q[i] + NR[i] * sd * (hw[i] + 7))
    for k in TS.query(p.buffer(4)):
        l = seg[k]
        if l.distance(p) > 4: continue
        (ax, ay), (bx, by) = l.coords; c = abs((bx - ax) * T[i, 0] + (by - ay) * T[i, 1]) / l.length
        if c < .8: return True
    return False
W = {}; TP = {}
for sd in (-1, 1):
    b = raios[sd]; w = np.empty(N); t = np.empty(N, int); viz = minimum_filter1d(b, 25, mode='wrap')
    for i in range(N):
        if boca(i, sd) and b[i] > hw[i] + 5: w[i] = hw[i] + 2.4; t[i] = 2
        elif viz[i] >= 25.9: w[i] = hw[i] + 2.8; t[i] = 4          # campo, rio, lavoura: sem muro, a vista abre
        elif b[i] < 13: w[i] = max(b[i] - .3, hw[i] + 1.3); t[i] = 0
        else: w[i] = hw[i] + 2.8; t[i] = 1
        if b[i] - .2 > hw[i] + .5: w[i] = min(w[i], b[i] - .2)
        w[i] = min(w[i], hw[i] + 6)
    # trechos muito curtos seguem o vizinho (menos remendo na calçada)
    i = 0
    while i < N:
        j = i
        while j < N and t[j] == t[i]: j += 1
        if j - i < 3 and i > 0 and t[i] != 2: t[i:j] = t[i - 1]
        i = j
    W[sd] = minimum_filter1d(w, 3, mode='wrap'); TP[sd] = t
print('laterais', {sd: np.bincount(TP[sd], minlength=5).tolist() for sd in TP}, 'largura', hw.min().round(1), hw.max().round(1))
# ---------- relevo real ----------
zs = np.load(f'{S}/solo.npy'); e = map_coordinates(zs, [(Q[:, 1] + 8300) / 20, (Q[:, 0] + 8300) / 20], order=1).astype(float); e = gaussian_filter1d(e, 15, mode='wrap')
for _ in range(600):
    if np.abs(np.roll(e, -1) - e).max() / DS <= .125: break
    e = gaussian_filter1d(e, 6, mode='wrap')
# lombas dos saltos (INVENTADAS): depois de três cruzamentos da descida (longe da curva do topo, para dar tempo de alinhar o kart) e uma no chão batido. Rampa de 16 m que sobe 1,1 m e cai em 6 m.
SALTOS = []
def lomba(s0, h=1.1, sobe=16, cai=6):
    dd = (s - s0 + N * DS / 2) % (N * DS) - N * DS / 2; u = np.clip(1 + dd / sobe, 0, 1) * (dd <= 0) + np.clip(1 - dd / cai, 0, 1) * (dd > 0); return h * u * u * (3 - 2 * u)
for s0 in SALTOS: e = e + lomba(s0)
g = (np.roll(e, -1) - e) / DS; print('cota', e.min().round(1), e.max().round(1), 'rampa máx %', (np.abs(g).max() * 100).round(1), 'sobe por volta', np.clip(np.diff(e), 0, None).sum().round())
# MATA: para cada lado, os trechos em que o mapa de cobertura do solo (10 m) mostra árvores de 14 a 40 m do eixo
wc = np.load(f'{S}/wc.npy')
def arv(p): lon = LON + p[:, 0] / MX; lat = LAT - p[:, 1] / MY; return wc[((-29.32 - lat) / (.28 / 3360)).astype(int), ((lon + 52.13) / (.33 / 3960)).astype(int)] == 10
MATA = {}
for sd in (-1, 1):
    m = np.mean([arv(Q + NR * sd * d) for d in (14, 22, 30, 40)], 0) >= .5; m = gaussian_filter1d(m.astype(float), 12, mode='wrap') > .5; r = []; a = None
    for k in range(N + 1):
        v = k < N and m[k]
        if v and a is None: a = k
        if not v and a is not None:
            if (k - a) * DS >= 60: r.append([a * DS, k * DS])
            a = None
    MATA[sd] = r; print('mata lado', sd, sum(b - a for a, b in r), 'm', r)
MATA = [MATA[-1], MATA[1]]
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
print('águas', len(agua), 'ruas', len(roads))
D = {'lm': [], 'box': [round(x0), round(x1), round(y0), round(y1)], 'roads': roads, 'blds': flat,
     'tk': [[round(float(Q[i, 0]), 2), round(float(Q[i, 1]), 2), round(float(hw[i]), 2), round(float(W[-1][i]), 2), round(float(W[1][i]), 2), int(TP[-1][i]), int(TP[1][i])] for i in range(N)],
     'b3': [[z, f, n, [round(v, 1) for c in list(q.exterior.coords)[:-1] for v in c]] for z, f, n, q in B], 'far': [], 's0': 0, 'water': agua, 'br': [], 'elv': [round(float(v), 2) for v in e]}
json.dump(D, open('data18.json', 'w'), separators=(',', ':'), ensure_ascii=False)
def onde(x, y): i = int(np.hypot(Q[:, 0] - x, Q[:, 1] - y).argmin()); v = np.array([x, y]) - Q[i]; return [i * DS, 1 if v @ NR[i] > 0 else -1]
m10 = np.interp(np.arange(0, N * DS, 4), s, e); L = N * DS  # a cada 4 m, para as lombas dos saltos não sumirem
C = dict(AN, L=L, zmin=round(float(e.min()), 1), zmax=round(float(e.max()), 1), mata=MATA, relevo=[round(v * 10) for v in m10.tolist()])
json.dump(C, open('circuitos/18-noite-na-mata/circuito.json', 'w'), separators=(',', ':')); print({k: v for k, v in C.items() if k != 'relevo'})
for a in range(0, N * DS, 300): i = a // DS; print(a, Q[i].round().tolist(), 'z', round(e[i], 1), 'hw', hw[i].round(1), 'esq', TP[-1][i], 'dir', TP[1][i], end=' | ')
