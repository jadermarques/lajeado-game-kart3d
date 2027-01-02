# Circuito 15: "Dois Caminhos". Volta pelas avenidas Presidente Castelo Branco, Benjamin Constant e 7 de Setembro e pela rua
# Carlos Spohr Filho, com DUAS bifurcações: em cada uma a corrida escolhe entre seguir pela avenida (mais longa, larga e rápida) ou
# cortar pelas ruas do bairro (mais curtas, estreitas e com esquinas).
#   atalho norte: Germano Noll, Waldemar Ely, Coronel Pontes Filho
#   atalho sul:   Maria Tereza Mallmann, Riachuelo, Allan Kardec
# Da 7 de Setembro até a Castelo Branco o eixo é o MESMO da pista 6, para as fachadas caírem no mesmo lugar.
# python3 circuitos/15-dois-caminhos/circuito.py <pasta com os dados baixados>   ->  data15.json e circuitos/15-dois-caminhos/circuito.json
# data15.json/tk: amostras 0..nm-1 = volta pela avenida (fechada); nm = cópia da amostra 0; depois, um pedaço por atalho.
# data15.json/dv: {nm, br:[[primeira amostra, última, índice da volta em que sai, índice em que volta]]} (lido por scripts/motor/desvio.js)
# Dados abertos: Overture Maps / OpenStreetMap (ODbL), Copernicus DEM GLO-30, Google Open Buildings 2.5D (CC BY 4.0).
import sys, json, math, numpy as np
from shapely.geometry import Polygon, LineString, Point
from shapely.strtree import STRtree
from scipy.ndimage import map_coordinates, gaussian_filter1d, minimum_filter1d, uniform_filter1d
S = sys.argv[1]; DS = 2; LON, LAT = -51.965, -29.462; MX = 111320 * math.cos(math.radians(29.462)); MY = 110540
R = json.load(open(f'{S}/roadsG.json')); CL = {'trunk', 'primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street'}
def passo(p, d, fecha=True):
    q = np.r_[p, p[:1]] if fecha else p; l = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; n = int(round(l[-1] / d)); s = np.arange(n if fecha else n + 1) * l[-1] / n; return np.stack([np.interp(s, l, q[:, j]) for j in (0, 1)], 1), l[-1] / n
def curva(Q):
    t = np.roll(Q, -1, 0) - np.roll(Q, 1, 0); h = np.unwrap(np.arctan2(t[:, 1], t[:, 0])); k = np.abs(np.roll(h, -1) - np.roll(h, 1)) / 2 / DS; k[:3] = k[-3:] = 0; return k
def abre(Q, raio, fecha=True):
    """alisa só as esquinas com raio menor que o pedido; as pontas de um pedaço aberto ficam presas"""
    md = 'wrap' if fecha else 'nearest'
    for _r in range(8):
        for _ in range(3): Q, d = passo(Q, DS, fecha)
        for _ in range(900):
            kk = curva(Q)
            if kk.max() < 1 / raio: break
            m = np.clip(gaussian_filter1d((kk > 1 / (raio + 1)).astype(float), 4, mode=md) * 3, 0, 1)[:, None]
            if not fecha: m[:4] = m[-4:] = 0
            Q = Q * (1 - m) + np.stack([gaussian_filter1d(Q[:, j], 2.5, mode=md) for j in (0, 1)], 1) * m
    for _ in range(4): Q, d = passo(Q, DS, fecha)
    return Q
# ---------- volta pela avenida ----------
CB = [(-1509, 412), (-1492.5, 337.5), (-1479.5, 272.5), (-1478, 259), (-1474, 221), (-1471.5, 186), (-1464, 92), (-1457, -11), (-1454, -38.5), (-1450, -79.5), (-1413, -444.5), (-1391.5, -664.5), (-1387.5, -706.5), (-1380, -791.5), (-1370.5, -889.5), (-1362.5, -967), (-1358, -1015), (-1354, -1059.5), (-1349, -1104)]  # meio das duas mãos da Castelo Branco
BE = [(-1336, -1109), (-1268, -1092), (-1256, -1083), (-1240, -1076), (-1213, -1074), (-1180, -1060), (-1102, -1023), (-1073, -1009)]  # Benjamin, com a rotatória pelo lado de baixo
t6 = np.array(json.load(open('data6.json'))['tk'])[:, :2]
i6 = [int(np.hypot(t6[:, 0] - x, t6[:, 1] - y).argmin()) for x, y in ((-1043, -935), (-1470, 392))]; print('pista 6, amostras', i6, t6[i6].tolist())
P = np.array(CB + BE + [(-1041, -995)] + [tuple(q) for q in t6[i6[0]:i6[1]]]); Q, _ = passo(P, 1.0)
Q = np.stack([uniform_filter1d(Q[:, j], 15, mode='wrap') for j in (0, 1)], 1)
Q = abre(Q, 15); k = int(np.hypot(Q[:, 0] + 1457, Q[:, 1] + 11).argmin()); Q = np.roll(Q, -k, 0)   # a volta é contada a partir da Castelo Branco com a Dominicus Mallmann
Q, d = passo(Q, DS); NM = len(Q)
# ---------- atalhos ----------
AT = [dict(n='norte', ruas=[(-1359, -967), (-1275, -960), (-1294, -780), (-1220, -765), (-1157, -752), (-1056, -738)], r=11),
      dict(n='sul', ruas=[(-1171, 351), (-1314, 339), (-1317, 285), (-1367, 280), (-1478, 273)], r=11)]
def perto(x, y): return int(np.hypot(Q[:, 0] - x, Q[:, 1] - y).argmin())
BR = []; MIO = []
for a in AT:
    r = np.array(a['ruas'], float); i0, i1 = perto(*r[0]), perto(*r[-1]); a0, a1 = i0 - 17, (i1 + 17)   # larga a avenida 34 m antes da esquina e volta 34 m depois
    ida = [Q[j % NM] for j in range(a0 - 14, i0 - 4)]; volta = [Q[j % NM] for j in range(i1 + 4, a1 + 15)]
    p = np.array(ida + [tuple(Q[i0])] + [tuple(v) for v in r[1:-1]] + [tuple(Q[i1 % NM])] + volta); p, _ = passo(p, 1.0, False)
    e0, e1 = p[:12].copy(), p[-12:].copy(); p = np.stack([uniform_filter1d(p[:, j], 13, mode='nearest') for j in (0, 1)], 1); p[:12] = e0; p[-12:] = e1
    p = abre(p, a['r'], False); BR.append(p); MIO.append((a0 - 14, a1 + 14)); la = len(p) * DS - DS; lm = (a1 - a0 + 28) * DS
    print('atalho', a['n'], 'avenida', lm, 'm; atalho', la, 'm; razão', round(la / lm, 2), 'raio mínimo', round(1 / curva(p).max(), 1), 'sai em', (a0 - 14) * DS, 'volta em', (a1 + 14) * DS)
# ---------- cadeia de amostras: volta, cópia do começo, atalhos ----------
PED = [dict(q=Q, fecha=True, alvo=np.full(NM, 5.6))] + [dict(q=b, fecha=False, alvo=np.full(len(b), 3.7)) for b in BR]
def normais(q, fecha):
    t = (np.roll(q, -1, 0) - np.roll(q, 1, 0)) if fecha else np.gradient(q, axis=0); t = t / np.linalg.norm(t, axis=1)[:, None]; return t, np.stack([-t[:, 1], t[:, 0]], 1)
for o in PED: o['T'], o['NR'] = normais(o['q'], o['fecha']); o['lin'] = LineString(np.r_[o['q'], o['q'][:1]] if o['fecha'] else o['q'])
s = np.arange(NM) * DS; em = lambda x, y: perto(x, y) * DS
sCB, sBE, s7, sSP, sC2 = em(-1484, 300), em(-1349, -1104), em(-1041, -990), em(-1193, 575), em(-1509, 408)
print('Castelo Branco até', sBE, 'Benjamin', s7, '7 de Setembro', sSP, 'Carlos Spohr', sC2, 'volta', NM * DS)
PED[0]['alvo'] = np.where((s < sBE) | (s >= sC2), 7.0, np.where(s < s7, 6.4, 5.8)).astype(float)
from shapely.ops import unary_union
eixo = unary_union([o['lin'] for o in PED])
def fita(o, folga):
    q = np.r_[o['q'], o['q'][:1]] if o['fecha'] else o['q']; return unary_union([LineString(q[i:i + 6]).buffer(o['alvo'][i] + folga) for i in range(0, len(q) - 1, 5) if len(q[i:i + 6]) > 1])
faixa = unary_union([fita(o, 2.2 if o['fecha'] else 1.7) for o in PED])
X_ = np.vstack([o['q'] for o in PED])
# ---------- prédios ----------
H = np.load(f'{S}/ob/alturas.npy')
from rasterio.warp import transform as tf
def altura(p):
    c = p.representative_point(); e, nn = tf('EPSG:4326', 'EPSG:32722', [LON + c.x / MX], [LAT - c.y / MY]); i = int((6740439.38 + 8300 - nn[0]) / 4); j = int((e[0] - (406427.76 - 6300)) / 4); r = max(1, int(math.sqrt(p.area) / 9)); w = H[max(0, i - r):i + r + 1, max(0, j - r):j + r + 1]; return float(np.percentile(w, 80)) if w.size else 0
x0, x1, y0, y1 = X_[:, 0].min() - 170, X_[:, 0].max() + 170, X_[:, 1].min() - 170, X_[:, 1].max() + 170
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
seg = []
for c, n, q, _ in R:
    if c in CL:
        for a, b in zip(q, q[1:]):
            if math.dist(a, b) > .5: seg.append(LineString([a, b]))
TS = STRtree(seg)
def laterais(o, outras):
    """largura, paredes e tipo de cada lado, como nas outras pistas; `outras` = asfalto dos outros pedaços (ali o lado fica aberto)"""
    q, T, NR, n = o['q'], o['T'], o['NR'], len(o['q']); md = 'wrap' if o['fecha'] else 'nearest'
    def raio(i, sd, mx=26):
        a = Point(q[i]); l = LineString([q[i], q[i] + NR[i] * sd * mx]); m = mx
        for k in TR.query(l):
            x = B[k][3].intersection(l)
            if not x.is_empty: m = min(m, a.distance(x))
        return m
    raios = {sd: np.array([raio(i, sd) for i in range(n)]) for sd in (-1, 1)}
    hw = np.minimum(o['alvo'], np.clip(np.minimum(raios[-1], raios[1]) - (1.9 if o['fecha'] else 1.4), 4.6 if o['fecha'] else 3.2, 9)); hw = uniform_filter1d(minimum_filter1d(hw, 9, mode=md), 15, mode=md)
    def boca(i, sd):
        p = Point(q[i] + NR[i] * sd * (hw[i] + 7))
        for k in TS.query(p.buffer(4)):
            l = seg[k]
            if l.distance(p) > 4: continue
            (ax, ay), (bx, by) = l.coords; c = abs((bx - ax) * T[i, 0] + (by - ay) * T[i, 1]) / l.length
            if c < .8: return True
        return False
    W = {}; TP = {}; ab = np.zeros(n, bool)
    for sd in (-1, 1):
        b = raios[sd]; w = np.empty(n); t = np.empty(n, int); viz = minimum_filter1d(b, 25, mode=md); fo = np.zeros(n, bool)
        for i in range(n):
            fo[i] = outras.contains(Point(q[i] + NR[i] * sd * (hw[i] + 1.5)))
            if fo[i]: w[i] = hw[i] + 2.4; t[i] = 2
            elif boca(i, sd) and b[i] > hw[i] + 5: w[i] = hw[i] + 2.4; t[i] = 2
            elif viz[i] >= 25.9: w[i] = hw[i] + 2.8; t[i] = 4
            elif b[i] < 13: w[i] = max(b[i] - .3, hw[i] + 1.3); t[i] = 0
            else: w[i] = hw[i] + 2.8; t[i] = 1
            if b[i] - .2 > hw[i] + .5: w[i] = min(w[i], b[i] - .2)
            w[i] = min(w[i], hw[i] + (6 if o['fecha'] else 3))
        i = 0
        while i < n:
            j = i
            while j < n and t[j] == t[i]: j += 1
            if j - i < 3 and i > 0 and t[i] != 2: t[i:j] = t[i - 1]
            i = j
        W[sd] = minimum_filter1d(w, 3, mode=md); TP[sd] = t; ab |= fo
    o.update(hw=hw, W=W, TP=TP, ab=ab); print('laterais', {sd: np.bincount(TP[sd], minlength=5).tolist() for sd in TP}, 'largura', hw.min().round(1), hw.max().round(1), 'aberto', int(ab.sum()))
ASF = [fita(o, 0) for o in PED]
for k, o in enumerate(PED): laterais(o, unary_union([a for j, a in enumerate(ASF) if j != k]))
# ---------- relevo real ----------
zs = np.load(f'{S}/solo.npy'); cota = lambda q: map_coordinates(zs, [(q[:, 1] + 8300) / 20, (q[:, 0] + 8300) / 20], order=1).astype(float)
def suave(e, md, w):
    e = gaussian_filter1d(e, w, mode=md)
    for _ in range(600):
        if np.abs(np.diff(e)).max() / DS <= .125: break
        e = gaussian_filter1d(e, 6, mode=md)
    return e
PED[0]['e'] = suave(cota(Q), 'wrap', 15)
for o in PED[1:]:
    e = suave(cota(o['q']), 'nearest', 8); n = len(e); d0 = np.hypot(o['q'][:, None, 0] - Q[None, :, 0], o['q'][:, None, 1] - Q[None, :, 1]); viz = d0.argmin(1); dist = d0.min(1)
    # encontro com a avenida: a cota é a dela até o kart sair do asfalto dela; dali em diante a diferença some em 60 m
    k0 = int(np.argmax(dist > PED[0]['hw'][viz] + 6)); k1 = n - 1 - int(np.argmax((dist > PED[0]['hw'][viz] + 6)[::-1])); f0, f1 = PED[0]['e'][viz[k0]] - e[k0], PED[0]['e'][viz[k1]] - e[k1]
    x = np.arange(n); u0 = np.clip((x - k0) / 30, 0, 1); u1 = np.clip((k1 - x) / 30, 0, 1); sm = lambda u: 1 - u * u * (3 - 2 * u); e = e + f0 * sm(u0) + f1 * sm(u1); e[:k0 + 1] = PED[0]['e'][viz[:k0 + 1]]; e[k1:] = PED[0]['e'][viz[k1:]]
    m = gaussian_filter1d(e, 3, mode='nearest'); e[2:-2] = m[2:-2]; o['e'] = e; print('atalho: rampa máx %', (np.abs(np.diff(e)).max() / DS * 100).round(1), 'cota', e.min().round(1), e.max().round(1))
e = PED[0]['e']; print('cota', e.min().round(1), e.max().round(1), 'rampa máx %', (np.abs(np.diff(e)).max() / DS * 100).round(1), 'sobe por volta', np.clip(np.diff(e), 0, None).sum().round())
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
def linhas(o, idx): return [[round(float(o['q'][i, 0]), 2), round(float(o['q'][i, 1]), 2), round(float(o['hw'][i]), 2), round(float(o['W'][-1][i]), 2), round(float(o['W'][1][i]), 2), int(o['TP'][-1][i]), int(o['TP'][1][i])] for i in idx]
tk = linhas(PED[0], list(range(NM)) + [0]); elv = [float(v) for v in PED[0]['e']] + [float(PED[0]['e'][0])]; ab = PED[0]['ab'].tolist() + [False]; dv = {'nm': NM, 'br': []}
for o, (i0, i1) in zip(PED[1:], MIO): a = len(tk); tk += linhas(o, range(len(o['q']))); elv += o['e'].tolist(); ab += o['ab'].tolist(); dv['br'].append([a, len(tk) - 1, i0, i1])
openx = []; i = 0
while i < len(ab):
    j = i
    while j < len(ab) and ab[j]: j += 1
    if j > i: openx.append([max(0, i - 2) * DS, (j + 1) * DS])
    i = max(j, i + 1)
D = {'lm': [], 'box': [round(x0), round(x1), round(y0), round(y1)], 'roads': roads, 'blds': flat, 'tk': tk, 'dv': dv,
     'b3': [[z, f, n, [round(v, 1) for c in list(q.exterior.coords)[:-1] for v in c]] for z, f, n, q in B], 'far': [], 's0': 0, 'water': agua, 'br': [], 'elv': [round(v, 2) for v in elv]}
json.dump(D, open('data15.json', 'w'), separators=(',', ':'), ensure_ascii=False)
C = {'L': NM * DS, 'benj': [sBE, s7], 'sete': [s7, sSP], 'spohr': [sSP, sC2], 'br': [[a * DS, b * DS, i0 * DS, i1 * DS] for a, b, i0, i1 in dv['br']], 'openX': openx}
json.dump(C, open('circuitos/15-dois-caminhos/circuito.json', 'w'), separators=(',', ':')); print(C)
