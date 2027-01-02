# Circuito 16: "Rio Taquari". Pista aberta (largada e chegada) pela beira do rio, do lado de Lajeado:
# larga na Rua Osvaldo Aranha, em frente ao Parque Ney Santos Arruda; desce para a areia da margem antes da Havan;
# entra numa pista flutuante de madeira antes da ponte da BR-386, passa por baixo dela e segue dentro do rio até a
# altura da Rua Bento Rosa, 1952; volta para a areia da margem, cruza a várzea por uma trilha de areia e termina
# no asfalto da Bento Rosa (fundos da Univates), com a chegada na Rua da Amizade, 144.
# INVENTADOS (não existem no mapa): a pista de areia da margem, a pista flutuante e a trilha da várzea.
# Reais: as ruas, o contorno do rio, os prédios e o relevo das ruas.
# python3 circuitos/16-rio-taquari/circuito.py <pasta com os dados baixados>   ->  data16.json e circuitos/16-rio-taquari/circuito.json
# Dados abertos: Overture Maps / OpenStreetMap (ODbL), Copernicus DEM GLO-30, Google Open Buildings 2.5D (CC BY 4.0).
import sys, json, math, numpy as np
from shapely.geometry import Polygon, LineString, Point
from shapely.strtree import STRtree
from shapely.ops import unary_union, substring
from scipy.ndimage import map_coordinates, gaussian_filter1d, minimum_filter1d, uniform_filter1d
import networkx as nx
S = sys.argv[1]; DS = 2; LON, LAT = -51.965, -29.462; MX = 111320 * math.cos(math.radians(29.462)); MY = 110540
R = json.load(open(f'{S}/roadsG.json')); CL = {'trunk', 'primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street'}
G = nx.Graph()
for c, n, q, _ in R:
    if c in CL:
        for a, b in zip(q, q[1:]): G.add_edge(tuple(np.round(a, 1)), tuple(np.round(b, 1)), d=math.dist(a, b))
NO = np.array(G.nodes); perto = lambda p: tuple(NO[np.hypot(NO[:, 0] - p[0], NO[:, 1] - p[1]).argmin()])
rua = lambda a, b: [tuple(map(float, p)) for p in nx.shortest_path(G, perto(a), perto(b), weight='d')]
# ---------- o rio: maior polígono de água que passa debaixo da ponte ----------
ps = []
for o in json.load(open(f'{S}/water.json')):
    g = o['geometry']
    for pl in ([g['coordinates']] if g['type'] == 'Polygon' else g['coordinates'] if g['type'] == 'MultiPolygon' else []):
        q = Polygon([((a[0] - LON) * MX, (LAT - a[1]) * MY) for a in pl[0]]).buffer(0)
        if q.area > 20000: ps.append(q)
U = unary_union(ps); RIO = [g for g in getattr(U, 'geoms', [U]) if g.distance(Point(1100, 850)) < 5][0]
def margem(off, a, b):  # linha paralela à margem: off > 0 em terra, off < 0 dentro da água
    g = RIO.buffer(off); g = max(getattr(g, 'geoms', [g]), key=lambda q: q.area).exterior; sa, sb = sorted((g.project(Point(a)), g.project(Point(b)))); t = substring(g, sa, sb)
    if t.length > g.length / 2: t = LineString(list(substring(g, sb, g.length).coords) + list(substring(g, 0, sa).coords))
    c = list(t.coords); return c[::-1] if Point(c[0]).distance(Point(a)) > Point(c[-1]).distance(Point(a)) else c
# ---------- trechos, na ordem da corrida: [piso, pontos] ----------
TR = [['asf', rua((330, 932), (735, 862))],
      ['areia', margem(9, (752, 868), (955, 790))],
      ['mad', margem(-34, (968, 800), (2262, -700))],
      ['areia', margem(9, (2240, -745), (2478, -1088))],
      ['areia', [(2440, -1150), (2360, -1210), (2290, -1255)]],
      ['asf', rua((2236, -1290), (2180, -2355)) + [(2262, -2347), (2420, -2337)]]]
def passo(p, d):
    p = np.array(p, float); l = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; n = int(round(l[-1] / d)); s = np.arange(n + 1) * l[-1] / n; return np.stack([np.interp(s, l, p[:, j]) for j in (0, 1)], 1)
P = []; PISO0 = []
for piso, p in TR:
    q = passo(p, 1.0); P += q.tolist(); PISO0 += [piso] * len(q)
P = np.array(P); Q = P.copy()
# emendas e esquinas: alisa bastante (a pista inventada não tem canto vivo), sem mexer nas pontas
def alisa(Q, w):
    A = np.stack([uniform_filter1d(Q[:, j], w, mode='nearest') for j in (0, 1)], 1); A[:3] = Q[:3]; A[-3:] = Q[-3:]; return A
for w in (41, 31, 21): Q = alisa(Q, w)
Q = passo(Q, DS)
for _ in range(4000):
    a = np.r_[Q[:4], Q[:-4]]; b = np.r_[Q[4:], Q[-4:]]; u, v = Q - a, b - Q; k = np.abs(np.arctan2(u[:, 0] * v[:, 1] - u[:, 1] * v[:, 0], (u * v).sum(1))) / 8; k[:6] = k[-6:] = 0
    if k.max() < 1 / 18: break
    m = np.clip(gaussian_filter1d((k > 1 / 18).astype(float), 5) * 3, 0, 1)[:, None]; m[:6] = m[-6:] = 0; Q = Q * (1 - m) + np.stack([gaussian_filter1d(Q[:, j], 3, mode='nearest') for j in (0, 1)], 1) * m
for _ in range(3): Q = passo(Q, DS)
N = len(Q); T = np.gradient(Q, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; NR = np.stack([-T[:, 1], T[:, 0]], 1)
s = np.arange(N) * DS; eixo = LineString(Q); h = np.unwrap(np.arctan2(T[:, 1], T[:, 0])); K = np.abs(np.gradient(h)) / DS
print('N', N, 'comprimento', N * DS, 'm; raio mínimo', round(1 / K[5:-5].max(), 1))
em = lambda x, y: int(np.hypot(Q[:, 0] - x, Q[:, 1] - y).argmin()) * DS
# piso de cada ponto: o do ponto mais próximo do traçado original
from scipy.spatial import cKDTree
PISO = np.array(PISO0)[cKDTree(P).query(Q)[1]]
def faixas(nome):
    m = PISO == nome; o = []; i = 0
    while i < N:
        if m[i]:
            j = i
            while j < N and m[j]: j += 1
            o.append([i * DS, j * DS]); i = j
        else: i += 1
    return o
AREIA, MAD = faixas('areia'), faixas('mad'); print('areia', AREIA, 'madeira', MAD)
IS, IPONTE, IFIM = em(400, 925), em(1092, 770), em(2262, -2347)
alvo = np.where(PISO == 'mad', 6.0, np.where(PISO == 'areia', 5.6, 6.2))
faixa = unary_union([LineString(Q[i:i + 6]).buffer(alvo[i] + 2.2) for i in range(0, N - 1, 5)])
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
# fora do asfalto não há prédio encostado nem boca de rua: largura fixa e lateral aberta
from bento import E as BENTO
fora = PISO != 'asf'; hw = np.where(fora, alvo, hw); hw = uniform_filter1d(hw, 9, mode='nearest')
for sd in (-1, 1):
    rural = np.array([Point(q).distance(BENTO) < 9 for q in Q]); W[sd] = np.where(rural & (TP[sd] != 2), hw + 2.8, W[sd]); TP[sd] = np.where(rural & (TP[sd] != 2), 4, TP[sd])  # Bento Rosa: beira de capim, sem calçada larga
    W[sd] = np.where(PISO == 'mad', hw + .45, np.where(PISO == 'areia', hw + 1.6, W[sd])); TP[sd] = np.where(fora, 4, TP[sd])
# ---------- relevo ----------
# asfalto: relevo real (Copernicus). Rio: nível único (ZR). Areia da margem: 1,3 m acima da água, ondulada (INVENTADO).
# Madeira: 0,9 m acima da água, com um ressalto pequeno em cada emenda dos flutuadores (INVENTADO).
zs = np.load(f'{S}/solo.npy'); real = map_coordinates(zs, [(Q[:, 1] + 8300) / 20, (Q[:, 0] + 8300) / 20], order=1).astype(float); real = gaussian_filter1d(real, 15, mode='nearest')
ZR = float(np.percentile(real[PISO == 'mad'], 20)); print('nível do rio (cota do jogo)', round(ZR, 1))
rs = np.random.RandomState(16); onda = gaussian_filter1d(rs.randn(N), 5, mode='nearest') * 1.1 + gaussian_filter1d(rs.randn(N), 14, mode='nearest') * 1.6
e = np.where(PISO == 'mad', ZR + .9, np.where(PISO == 'areia', ZR + 1.3, real))
# a trilha da várzea sobe da margem até a Bento Rosa: interpola entre a areia da margem e o asfalto
a0, a1 = AREIA[-1]; i0, i1 = em(2478, -1088) // DS, a1 // DS; e[i0:i1] = np.interp(np.arange(i0, i1), [i0, i1], [ZR + 1.3, real[min(i1 + 20, N - 1)]])
for a, b in AREIA: e[max(0, a // DS - 25):min(N, b // DS + 25)] = gaussian_filter1d(e, 12, mode='nearest')[max(0, a // DS - 25):min(N, b // DS + 25)]
for a, b in MAD: e[a // DS - 12:a // DS + 12] = np.linspace(e[a // DS - 12], ZR + .9, 24); e[b // DS - 12:b // DS + 12] = np.linspace(ZR + .9, e[b // DS + 12], 24)
for _ in range(600):
    if np.abs(np.diff(e)).max() / DS <= .11: break
    e = gaussian_filter1d(e, 6, mode='nearest')
e = e + np.where(PISO == 'areia', onda * .22, 0) * np.clip(np.minimum(np.arange(N), 1e9), 0, 1)
EMENDA = 24  # metros de cada módulo flutuante
for a, b in MAD:
    for s0 in np.arange(a + 30, b - 20, EMENDA):
        dd = s - s0; e = e + .16 * np.exp(-(dd / 1.6) ** 2)
g = np.diff(e) / DS; print('cota', e.min().round(1), e.max().round(1), 'rampa máx %', (np.abs(g).max() * 100).round(1))
x0, x1, y0, y1 = Q[:, 0].min() - 170, Q[:, 0].max() + 170, Q[:, 1].min() - 170, Q[:, 1].max() + 170
from bento import tira_casas, baixa  # as construções da Bento Rosa são de bento.js, iguais em todas as pistas
B = [(round(baixa(b[3], b[0]), 1),) + tuple(b[1:]) for b in tira_casas(B)]; flat = [f for f in flat if len(f[1]) >= 6 and tira_casas([(0, 0, 0, Polygon(list(zip(f[1][::2], f[1][1::2]))).buffer(0))])]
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
     'b3': [[z, f, n, [round(v, 1) for c in list(q.exterior.coords)[:-1] for v in c]] for z, f, n, q in B], 'far': [], 's0': IS, 'fin': IFIM, 'water': agua, 'br': [], 'elv': [round(float(v), 2) for v in e]}
json.dump(D, open('data16.json', 'w'), separators=(',', ':'), ensure_ascii=False)
C = {'L': N * DS, 'sz': IS, 'fin': IFIM, 'areia': AREIA, 'mad': MAD, 'ponte': IPONTE, 'emenda': EMENDA, 'zr': round(ZR, 2), 'havan': em(905, 800), 'pier': em(1250, 700), 'br1952': em(2250, -740), 'varzea': em(2478, -1088), 'bento': AREIA[-1][1], 'tecno': em(2185, -1430), 'amizade': em(2180, -2355), 'zmin': round(float(e.min()), 1), 'zmax': round(float(e.max()), 1)}
json.dump(C, open('circuitos/16-rio-taquari/circuito.json', 'w'), separators=(',', ':')); print(C)
for a in range(0, N * DS, 300): i = a // DS; print(a, Q[i].round().tolist(), PISO[i], 'z', round(e[i], 1), 'hw', hw[i].round(1), 'esq', TP[-1][i], 'dir', TP[1][i], end=' | ')
