# Circuito 22: "Parque dos Dick". Uma volta que mistura o Parque Professor Theobaldo Dick com as ruas do Centro, em Lajeado:
# Rua Santos Filho (entre o lago e o ginásio, passando na frente do letreiro de Lajeado), margem leste do lago, trilha da mata
# com a ponte do Arroio Encantado, estacionamento do parque, Rua João Abott, Rua Pinheiro Machado, Av. Benjamin Constant
# (na frente do Hospital Bruno Born, no MESMO eixo da pista 6), Santos Filho, rótula da João Abott, gramado do lado sul do parque,
# pista de corrida (reta norte, ao lado das quadras de areia e da pista de skate), concha acústica, Rua Norberto Domenico Schmatz
# e Rua Roberto Sthalschmidt (em volta do Ginásio Nelson Brancher).
# REAL (OpenStreetMap / Overture): contorno do parque, lago e ilha, arroio, ruas e o sentido delas, trilhas do lado norte,
#   estacionamento, prédios. INVENTADO: a largura da pista dentro do parque, o pedaço da margem do lago entre as duas trilhas do
#   mapa (uns 55 m), a entrada do gramado sul a partir da Santos Filho (uns 90 m) e o desenho exato da pista de corrida (medido da foto aérea).
# python3 circuitos/22-parque-dos-dick/circuito.py <pasta com os dados baixados>   ->  data22.json e circuitos/22-parque-dos-dick/circuito.json
# Dados abertos: Overture Maps / OpenStreetMap (ODbL), Copernicus DEM GLO-30, Google Open Buildings 2.5D (CC BY 4.0).
import sys, json, math, os, numpy as np
from shapely.geometry import Polygon, LineString, Point
from shapely.strtree import STRtree
from shapely.ops import unary_union
from scipy.ndimage import map_coordinates, gaussian_filter1d, minimum_filter1d, uniform_filter1d
S = sys.argv[1]; DS = 2; LON, LAT = -51.965, -29.462; MX = 111320 * math.cos(math.radians(29.462)); MY = 110540
AQUI = os.path.dirname(os.path.abspath(__file__))
R = json.load(open(f'{S}/roadsG.json')); CL = {'trunk', 'primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street'}
def passo(p, d):
    q = np.r_[p, p[:1]]; l = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; n = int(round(l[-1] / d)); s = np.arange(n) * l[-1] / n; return np.stack([np.interp(s, l, q[:, j]) for j in (0, 1)], 1), l[-1] / n
# Benjamin Constant: o eixo da pista 6, ponto a ponto, da Pinheiro Machado até a Santos Filho
T6 = np.array([t[:2] for t in json.load(open(f'{AQUI}/../../data6.json'))['tk']]); ia = int(np.hypot(T6[:400, 0] + 232, T6[:400, 1] + 20).argmin()); ib = int(np.hypot(T6[:400, 0] + 99, T6[:400, 1] - 303).argmin())
BEN = [tuple(p) for p in T6[ia:ib + 1:3]]
RC, RR = (-244, 378), 13.5   # rótula da João Abott com a Santos Filho: o kart entra pelo leste e contorna a ilha pelo lado norte, como o trânsito
rot = [(RC[0] + RR * math.cos(a), RC[1] - RR * math.sin(a)) for a in np.radians([22, 56, 90, 124, 158])]
WP = ([(-622, 458.3), (-590, 451.8), (-542, 442), (-510, 436.5),                                                    # Santos Filho, na frente do letreiro
       (-503, 420), (-509, 398), (-516, 375), (-523, 352), (-533, 333), (-541, 317),                 # margem leste do lago
       (-528, 305), (-516, 299), (-505, 294), (-481, 281), (-444, 272), (-417, 277), (-392, 294), (-371, 311),   # trilha da mata
       (-355, 310.5), (-322, 306), (-292, 301.5),                                                    # lado norte do estacionamento
       (-276, 297), (-305, 226), (-320, 192), (-351, 117), (-379, 49),                               # João Abott
       (-372, 38.5), (-300, -5), (-268, -28.5), (-252, -39.5), (-240, -42)]                                                        # Pinheiro Machado
      + BEN + [(-97, 316), (-110, 325.6), (-170, 349), (-215, 366.5)] + rot +                       # Benjamin, Santos Filho e rótula (pelo lado norte, como o trânsito)
      [(-268, 384.3), (-287, 389), (-298, 391.5),                                                    # Santos Filho
       (-309, 406), (-316, 424), (-326, 442), (-343, 456), (-365, 463), (-390, 463), (-415, 459),    # gramado do lado sul e ponte do arroio
       (-445, 458), (-480, 465), (-520, 477), (-550, 490), (-572, 505), (-588, 525), (-594, 547), (-594, 562),   # pista de corrida, reta norte
       (-606, 570.5), (-634, 565.5), (-651, 562.5), (-690, 556),                                      # Norberto Schmatz
       (-696, 545), (-689.5, 493), (-687, 474), (-676, 467), (-639, 461.8)])                          # Roberto Sthalschmidt e Santos Filho
P = np.array(WP, float); Q, _ = passo(P, 1.0)
for w in (5, 3): Q = np.stack([uniform_filter1d(Q[:, j], w, mode='wrap') for j in (0, 1)], 1)
RM = 13.0   # raio mínimo: só o pedaço apertado é alisado
for _r in range(8):
    for _ in range(3): Q, d = passo(Q, DS)
    for _ in range(600):
        t = np.roll(Q, -1, 0) - np.roll(Q, 1, 0); hh = np.unwrap(np.arctan2(t[:, 1], t[:, 0])); kk = np.abs(np.roll(hh, -1) - np.roll(hh, 1)) / 2 / DS
        kk[:3] = kk[-3:] = 0
        if kk.max() < 1 / RM: break
        m = np.clip(gaussian_filter1d((kk > 1 / (RM + 1)).astype(float), 4, mode='wrap') * 3, 0, 1)[:, None]; Q = Q * (1 - m) + np.stack([gaussian_filter1d(Q[:, j], 2.5, mode='wrap') for j in (0, 1)], 1) * m
for _ in range(4): Q, d = passo(Q, DS)
N = len(Q); T = np.roll(Q, -1, 0) - np.roll(Q, 1, 0); T /= np.linalg.norm(T, axis=1)[:, None]; NR = np.stack([-T[:, 1], T[:, 0]], 1)
s = np.arange(N) * DS; eixo = LineString(np.r_[Q, Q[:1]]); h = np.unwrap(np.arctan2(T[:, 1], T[:, 0])); K = np.abs(np.gradient(h)) / DS
print('N', N, 'volta', round(N * d), 'm; passo', round(d, 4), 'raio mínimo', round(1 / K[5:-5].max(), 1))
em = lambda x, y: int(np.hypot(Q[:, 0] - x, Q[:, 1] - y).argmin()) * DS
AN = dict(letreiro=em(-565, 447), lago=em(-506, 428), mata=em(-528, 305), estac=em(-371, 311), abott=em(-280, 296), pinheiro=em(-376, 44), benj=em(-244, -36), hosp=em(-190, 85), santos=em(-99, 318),
          rotula=em(-226, 371), sul=em(-303, 398), corrida=em(-445, 458), concha=em(-594, 556), schmatz=em(-606, 570), sthal=em(-694, 548), santos2=em(-680, 467)); print(AN)
L = N * DS; dentro = lambda a, b: (s >= a) & (s < b)
PQ = dentro(AN['lago'], AN['abott'] - 8) | dentro(AN['sul'], AN['schmatz'])     # trechos dentro do parque (sem rua)
# ---------- parque, lago, ilha e arroio ----------
pol = lambda c: Polygon([((a - LON) * MX, (LAT - b) * MY) for a, b, *_ in c])
PARQ = []; LAGO = ILHA = None
for o in json.load(open(f'{S}/land_use.json')):
    if o['class'] == 'park' and o['geometry']['type'] == 'Polygon':
        g = pol(o['geometry']['coordinates'][0]).buffer(0)
        if g.distance(Point(-480, 380)) < 260 and g.area > 3000: PARQ.append(g); print('parque', (o['names'] or {}).get('primary'), round(g.area))
ARR = []
for o in json.load(open(f'{S}/water.json')):
    ge = o['geometry']
    if ge['type'] == 'Polygon':
        g = pol(ge['coordinates'][0])
        if g.contains(Point(-560, 340)) or g.distance(Point(-560, 340)) < 30:
            LAGO = g; print('lago', round(g.area), 'anéis', len(ge['coordinates']))
            if len(ge['coordinates']) > 1: ILHA = pol(ge['coordinates'][1])
    elif ge['type'] == 'LineString':
        l = LineString([((a - LON) * MX, (LAT - b) * MY) for a, b, *_ in ge['coordinates']])
        if l.distance(Point(-480, 380)) < 330: ARR.append(l)
PARQ = unary_union(PARQ).buffer(.2)
from shapely.ops import linemerge
AR = linemerge(ARR); AR = max(getattr(AR, 'geoms', [AR]), key=lambda l: l.length).intersection(Point(-470, 400).buffer(330)); AR = max(getattr(AR, 'geoms', [AR]), key=lambda l: l.length).simplify(1.0)   # Arroio Encantado
LAGO0 = LAGO; LAGO = max(getattr(LAGO.difference(eixo.buffer(7.6)), 'geoms', [LAGO.difference(eixo.buffer(7.6))]), key=lambda g: g.area).buffer(-.8).buffer(.8).simplify(.4)
def cruza(l): g = eixo.intersection(l); return sorted(round(eixo.project(p), 1) for p in getattr(g, 'geoms', [g]) if not g.is_empty)
CA = cruza(AR); PONTES = [c for c in CA if PQ[int(c // DS) % N]]; print('arroio cruza em', CA, 'pontes de madeira', PONTES, 'lago', round(LAGO.area), 'dist', round(LAGO.distance(eixo), 1), 'ilha', ILHA and round(ILHA.area))
junto = []
for k in range(0, N, 3):
    dd = np.hypot(*(Q - Q[k]).T); di = np.abs(np.arange(N) - k); di = np.minimum(di, N - di); dd[di < 30] = 99
    if dd.min() < 17: junto.append((k * DS, int(dd.argmin()) * DS, round(dd.min(), 1)))
print('trechos a menos de 17 m', junto)
# largura: Benjamin com três faixas, Santos Filho larga, ruas de bairro e trilhas do parque
alvo = np.full(N, 5.6); alvo[dentro(AN['benj'], AN['santos'])] = 6.6; alvo[dentro(AN['santos2'], L) | dentro(0, AN['lago']) | dentro(AN['santos'], AN['sul'])] = 6.0; alvo[PQ] = 4.9; alvo[dentro(AN['corrida'], AN['concha'])] = 5.2
alvo = gaussian_filter1d(alvo, 6, mode='wrap')
faixa = unary_union([LineString(np.r_[Q, Q[:1]][i:i + 6]).buffer(alvo[i] + 2.2) for i in range(0, N, 5)])
# ---------- prédios ----------
H = np.load(f'{S}/ob/alturas.npy')
from rasterio.warp import transform as tf
def altura(p):
    c = p.representative_point(); e, nn = tf('EPSG:4326', 'EPSG:32722', [LON + c.x / MX], [LAT - c.y / MY]); i = int((6740439.38 + 8300 - nn[0]) / 4); j = int((e[0] - (406427.76 - 6300)) / 4); r = max(1, int(math.sqrt(p.area) / 9)); w = H[max(0, i - r):i + r + 1, max(0, j - r):j + r + 1]; return float(np.percentile(w, 80)) if w.size else 0
x0, x1, y0, y1 = Q[:, 0].min() - 170, Q[:, 0].max() + 170, Q[:, 1].min() - 170, Q[:, 1].max() + 170
# nomes do mapa: lugar público fica com o nome real; marca ou estabelecimento só entra depois de aprovado na tabela de nomes
PUBLICO = ('Ginásio', 'Concha', 'Hospital', 'Delegacia', 'Colégio', 'Escola', 'Prefeitura', 'Igreja'); MARCAS = set()
JA = {'Bradesco': 'Gradesco', 'Panvel': 'Panval', 'Construtora Zagonel': 'Construtora Zagonal', 'Banco do Brasil': 'Banco Brasileiro', 'Casas Bahia': 'Lojas Baía', 'Edifício CDL': 'Edifício CDV', 'ampm': 'am-pm Express'}   # nomes já aprovados, iguais aos das pistas 1, 6 e 9
JA.update({'Centro Profissional Alberto Torres': 'Centro Profissional da Torres', 'Centro de Tecnologia Avançado Bruno Born': 'Centro de Tecnologia Avançada Bruno Borne', 'Edificio Pirâmide': 'Edifício Piramidal', 'Edifício Safira': 'Edifício Zafira', 'Genes Work & Shop': 'Gens Work & Shop', 'Safe Park': 'Seif Park'})   # aprovados por Jader em 2 jan 2027 (tabela da pista 24)
MESMO = ()
def nome(n):
    if not n or n.startswith(PUBLICO) or n in MESMO: return n
    if n in JA: return JA[n]
    MARCAS.add(n); return ''
B = []; flat = []; cont = dict(mapa=0, satelite=0, padrao=0); GIN = CONCHA = None
for o in json.load(open(f'{S}/bldG.json')):
    a, b = o['p'][0]
    if not (x0 - 60 < a < x1 + 60 and y0 - 60 < b < y1 + 60): continue
    g = Polygon(o['p']).buffer(0)
    if g.is_empty or g.area < 20: continue
    if o['n'].startswith('Ginásio'): GIN = g; continue        # o ginásio e a concha acústica são desenhados por dick.js
    if o['n'].startswith('Concha'): CONCHA = g; continue
    dist = g.distance(eixo)
    if PARQ.contains(g.representative_point()) and dist < 110: continue   # quiosques e banheiros do parque: dick.js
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
        B.append((round(z, 1), '', nome(o['n']), q.simplify(.3)))
print('prédios', len(B), cont, 'altura mediana', np.median([b[0] for b in B]), 'máx', max(b[0] for b in B)); print('MARCAS fora do jogo até a aprovação:', sorted(MARCAS))
TR = STRtree([b[3] for b in B])
def raio(i, sd, mx=26):
    a = Point(Q[i]); l = LineString([Q[i], Q[i] + NR[i] * sd * mx]); m = mx
    for k in TR.query(l):
        x = B[k][3].intersection(l)
        if not x.is_empty: m = min(m, a.distance(x))
    for g in (GIN, CONCHA):                                  # o ginásio e a concha não estão na lista de prédios, mas seguram o kart
        if g is not None:
            x = g.buffer(.8).intersection(l)
            if not x.is_empty: m = min(m, a.distance(x))
    return m
raios = {sd: np.array([raio(i, sd) for i in range(N)]) for sd in (-1, 1)}
hw = np.minimum(alvo, np.clip(np.minimum(raios[-1], raios[1]) - 1.9, 4.6, 9)); hw = uniform_filter1d(minimum_filter1d(hw, 9, mode='wrap'), 15, mode='wrap')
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
dl = np.array([LAGO.distance(Point(q)) for q in Q]); lado_l = np.array([1 if (np.array(LAGO.centroid.coords[0]) - Q[i]) @ NR[i] > 0 else -1 for i in range(N)])
W = {}; TP = {}
for sd in (-1, 1):
    b = raios[sd]; w = np.empty(N); t = np.empty(N, int); viz = minimum_filter1d(b, 25, mode='wrap'); da = np.array([AR.distance(Point(q)) for q in Q + NR * sd * 8])
    for i in range(N):
        if PQ[i]:                                           # parque: sem muro; guarda-corpo só na beira do lago, do arroio e nas pontes
            w[i] = 7.0 if (dl[i] < 14 and lado_l[i] == sd) or da[i] < 5 else 8.0; t[i] = 4
            if any(abs(s[i] - c) < 9 for c in PONTES): w[i] = 5.4
            if b[i] < w[i] + .4: w[i] = max(hw[i] + 1.2, b[i] - .3)
            continue
        if boca(i, sd) and b[i] > hw[i] + 5: w[i] = hw[i] + 2.4; t[i] = 2
        elif viz[i] >= 25.9: w[i] = hw[i] + 2.8; t[i] = 4          # parque, gramado: sem muro, a vista abre
        elif b[i] < 13: w[i] = max(b[i] - .3, hw[i] + 1.3); t[i] = 0
        else: w[i] = hw[i] + 2.8; t[i] = 1
        if b[i] - .2 > hw[i] + .5: w[i] = min(w[i], b[i] - .2)
        w[i] = min(w[i], hw[i] + 6)
        if dl[i] < 16 and lado_l[i] == sd: w[i] = min(w[i], hw[i] + 2.2)
    i = 0
    while i < N:
        j = i
        while j < N and t[j] == t[i]: j += 1
        if j - i < 3 and i > 0 and t[i] != 2: t[i:j] = t[i - 1]
        i = j
    W[sd] = np.minimum(gaussian_filter1d(minimum_filter1d(w, 3, mode='wrap'), 2, mode='wrap'), w + .2); TP[sd] = t
print('laterais', {sd: np.bincount(TP[sd], minlength=5).tolist() for sd in TP}, 'largura', hw.min().round(1), hw.max().round(1))
# ---------- relevo ----------
# O satélite (30 m) mede a copa das árvores; `solo` já tira parte disso. Mistura dos dois, alisada, com a margem do lago plana.
amostra = lambda f, o: map_coordinates(np.load(f'{S}/{f}'), [(Q[:, 1] + o) / 20, (Q[:, 0] + o) / 20], order=1).astype(float)
e = amostra('solo.npy', 8300) * .6 + (amostra('dem.npy', 9000) - 45.4) * .4; e = gaussian_filter1d(e, 9, mode='wrap')
ZL = float(np.median(e[dl < 14])) - .2
m = np.clip((dl - 9) / 30, 0, 1); m = m * m * (3 - 2 * m); e = ZL * (1 - m) + np.maximum(e, ZL - 1.5) * m; e = gaussian_filter1d(e, 5, mode='wrap')
for _ in range(900):
    if np.abs(np.roll(e, -1) - e).max() / DS <= .11: break
    e = gaussian_filter1d(e, 5, mode='wrap')
g = (np.roll(e, -1) - e) / DS; print('lago na cota', round(ZL, 1), 'cota', e.min().round(1), e.max().round(1), 'rampa máx %', (np.abs(g).max() * 100).round(1), 'sobe por volta', np.clip(np.diff(e), 0, None).sum().round())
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
            if (k - a) * DS >= 40: r.append([a * DS, k * DS])
            a = None
    MATA[sd] = r; print('mata lado', sd, sum(b - a for a, b in r), 'm', r)
roads = []
for c, n, q, _ in R:
    if c in ('footway', 'path', 'steps', 'cycleway', 'track', 'service', 'pedestrian') or c is None or len(q) < 2: continue
    if LineString(q).distance(eixo) < 330: roads.append([c, n, [round(v, 1) for p in q for v in p]])
TRILHAS = [[round(v, 1) for p in q for v in p] for c, n, q, _ in R if c in ('footway', 'path', 'pedestrian') and len(q) > 1 and PARQ.buffer(15).contains(LineString(q).centroid) and LineString(q).length > 12]
agua = []; cx = Polygon([(x0 - 300, y0 - 300), (x1 + 300, y0 - 300), (x1 + 300, y1 + 300), (x0 - 300, y1 + 300)])
for o in json.load(open(f'{S}/water.json')):
    ge = o['geometry']
    if ge['type'] not in ('Polygon', 'MultiPolygon'): continue
    for pl in ([ge['coordinates']] if ge['type'] == 'Polygon' else ge['coordinates']):
        q = pol(pl[0]).buffer(0)
        if q.is_empty or q.distance(eixo) > 700: continue
        q = q.intersection(cx).simplify(1.2)
        for r in getattr(q, 'geoms', [q]):
            if r.geom_type == 'Polygon' and r.area > 60: agua.append([round(v, 1) for p in r.exterior.coords for v in p])
agua = [q for q in agua if Polygon(list(zip(q[::2], q[1::2]))).distance(Point(-560, 340)) > 5]; agua.append([round(v, 1) for p in LAGO.exterior.coords for v in p])
print('águas', len(agua), 'ruas', len(roads), 'trilhas', len(TRILHAS))
D = {'lm': [], 'box': [round(x0), round(x1), round(y0), round(y1)], 'roads': roads, 'blds': flat,
     'tk': [[round(float(Q[i, 0]), 2), round(float(Q[i, 1]), 2), round(float(hw[i]), 2), round(float(W[-1][i]), 2), round(float(W[1][i]), 2), int(TP[-1][i]), int(TP[1][i])] for i in range(N)],
     'b3': [[z, f, n, [round(v, 1) for c in list(q.exterior.coords)[:-1] for v in c]] for z, f, n, q in B], 'far': [], 's0': 0, 'water': agua, 'br': [], 'elv': [round(float(v), 2) for v in e]}
json.dump(D, open('data22.json', 'w'), separators=(',', ':'), ensure_ascii=False)
m10 = np.interp(np.arange(0, N * DS, 4), s, e); fl = lambda g: [round(v, 1) for p in g.exterior.coords for v in p]
C = dict(AN, L=L, zmin=round(float(e.min()), 1), zmax=round(float(e.max()), 1), zl=round(ZL, 2), pontes=[round(c) for c in PONTES], lago=agua[-1], ilha=fl(ILHA.simplify(.4)) if ILHA else [], arroio=[round(v, 1) for p in AR.coords for v in p],
         parque=[fl(g.simplify(.6)) for g in getattr(PARQ, 'geoms', [PARQ])], trilhas=TRILHAS, ginasio=fl(GIN.minimum_rotated_rectangle), concha=fl(CONCHA.minimum_rotated_rectangle) if CONCHA else [], rot=[RC[0], RC[1], RR],
         pq=[[int(a) * DS, int(b) * DS] for a, b in zip(np.where(np.diff(np.r_[0, PQ.astype(int)]) == 1)[0], np.where(np.diff(np.r_[PQ.astype(int), 0]) == -1)[0] + 1)], mata=[MATA[-1], MATA[1]], relevo=[round(v * 10) for v in m10.tolist()])
C['slago'] = AN['lago']; C['smata'] = AN['mata']; C['sconcha'] = AN['concha']
from shapely.ops import polylabel
_ch = polylabel(LAGO, 1.0); C['rodaXY'] = [round(_ch.x, 1), round(_ch.y, 1)]; print('chafariz', C['rodaXY'], 'a', round(LAGO.exterior.distance(_ch), 1), 'm da margem')
json.dump(C, open(f'{AQUI}/circuito.json', 'w'), separators=(',', ':')); print({k: (v if len(str(v)) < 200 else '...') for k, v in C.items() if k != 'relevo'})
for a in range(0, N * DS, 150): i = a // DS; print(a, Q[i].round().tolist(), 'z', round(e[i], 1), 'hw', hw[i].round(1), 'esq', TP[-1][i], 'dir', TP[1][i], end=' | ')
