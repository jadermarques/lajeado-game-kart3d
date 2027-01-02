# Circuito 24: "Lajeado Subterrâneo". Volta pelo centro que mergulha três vezes para baixo das ruas:
#   Av. Benjamin Constant (largada), obra da galeria, túnel 1 por baixo da esquina até a Rua Pinheiro Machado,
#   Rua Bento Gonçalves, túnel 2 (adutora com água) por baixo da própria Bento Gonçalves,
#   Rua Cel. Francisco Oscar Karnal, túnel 3 (tubos gêmeos) por baixo da Karnal e da esquina, de volta à Benjamin.
# Reais: as ruas, as esquinas, os prédios e o relevo. INVENTADOS: os túneis, as rampas, as valas e a obra.
# python3 circuitos/24-lajeado-subterraneo/circuito.py <pasta com os dados baixados>   ->  data24.json e circuito.json desta pasta
# Dados abertos: Overture Maps / OpenStreetMap (ODbL), Copernicus DEM GLO-30, Google Open Buildings 2.5D (CC BY 4.0).
import sys, json, math, hashlib, numpy as np
from shapely.geometry import Polygon, LineString, Point
from shapely.strtree import STRtree
from shapely.ops import unary_union
from scipy.ndimage import map_coordinates, gaussian_filter1d, minimum_filter1d, uniform_filter1d
S = sys.argv[1]; DS = 2; LON, LAT = -51.965, -29.462; MX = 111320 * math.cos(math.radians(29.462)); MY = 110540
R = json.load(open(f'{S}/roadsG.json')); CL = {'trunk', 'primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street'}
# ---------- traçado: esquinas do mapa (metros do jogo) e o raio de cada curva ----------
# [x, y, raio]; raio 0 = ponto de passagem. As duas curvas largas (45 e 40 m) ficam debaixo da terra e cortam a esquina por baixo da quadra.
PT = [(-93, 319, 0), (-124, 244, 0), (-155, 168, 0), (-179, 110, 0), (-209, 37, 0),      # Benjamin, para o norte
      (-240, -41, 40),                                                                     # esquina da Pinheiro Machado: por baixo
      (-140, -98, 0), (-50, -150, 19),                                                     # Pinheiro Machado e a esquina da Bento Gonçalves
      (-9, -79, 0), (32, -9, 0), (74, 63, 0), (81, 77, 0), (109, 152, 0), (142, 228, 0), (172, 302, 0),   # Bento, para o sul
      (202, 378, 19),                                                                      # esquina da Karnal
      (105, 416, 0), (-31, 470, 40),                                                       # Karnal e a esquina da Benjamin: por baixo
      (-62, 396, 0)]
def filete(PT):
    o = []; n = len(PT)
    for i, (x, y, r) in enumerate(PT):
        p = np.array([x, y], float)
        if not r: o.append(p); continue
        a = np.array(PT[i - 1][:2], float); b = np.array(PT[(i + 1) % n][:2], float); u = (a - p) / np.linalg.norm(a - p); v = (b - p) / np.linalg.norm(b - p)
        th = math.acos(np.clip(u @ v, -1, 1)); t = r / math.tan(th / 2); c = p + (u + v) / np.linalg.norm(u + v) * r / math.sin(th / 2)
        a0 = math.atan2(*(p + u * t - c)[::-1]); a1 = math.atan2(*(p + v * t - c)[::-1]); d = (a1 - a0 + math.pi) % (2 * math.pi) - math.pi
        for k in np.linspace(0, 1, 24): o.append(c + r * np.array([math.cos(a0 + d * k), math.sin(a0 + d * k)]))
    return np.array(o)
def passo(p, d):
    q = np.r_[p, p[:1]]; l = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; n = int(round(l[-1] / d)); s = np.arange(n) * l[-1] / n; return np.stack([np.interp(s, l, q[:, j]) for j in (0, 1)], 1), l[-1] / n
Q, _ = passo(filete(PT), 1.0)
Q = np.stack([uniform_filter1d(Q[:, j], 15, mode='wrap') for j in (0, 1)], 1)   # entrada e saída de curva sem tranco
k0 = int(np.hypot(Q[:, 0] + 129, Q[:, 1] - 232).argmin()); Q = np.roll(Q, -k0, 0)   # largada na Benjamin, logo depois da Alberto Torres
for _ in range(4): Q, d = passo(Q, DS)
N = len(Q); T = np.roll(Q, -1, 0) - np.roll(Q, 1, 0); T /= np.linalg.norm(T, axis=1)[:, None]; NR = np.stack([-T[:, 1], T[:, 0]], 1)
s = np.arange(N) * DS; L = N * DS; eixo = LineString(np.r_[Q, Q[:1]]); h = np.unwrap(np.arctan2(T[:, 1], T[:, 0])); K = np.gradient(h) / DS
print('N', N, 'volta', round(N * d), 'm; passo', round(d, 4), 'raio mínimo', round(1 / np.abs(K).max(), 1))
em = lambda x, y: int(np.hypot(Q[:, 0] - x, Q[:, 1] - y).argmin()) * DS
AN = {k: em(*v) for k, v in dict(kos=(-155, 168), kre=(-179, 110), sal=(-209, 37), pin=(-240, -41), julio=(-140, -98), bento=(-50, -150), sal2=(-9, -79), fia=(32, -9), kos2=(78, 70),
                                 at2=(109, 152), sf2=(142, 228), jbm2=(172, 302), karnal=(202, 378), julio2=(105, 416), benj=(-31, 470), jbm=(-62, 396), sf=(-93, 319), at=(-124, 244)).items()}
print(AN)
# ---------- profundidade: três mergulhos. Cada rampa cabe numa quadra, entre duas esquinas ----------
PROF = 7.0; COB = 5.85      # fundo do túnel abaixo da rua; a partir de COB a vala já está coberta (boca do túnel)
def rampa(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * t * (t * (6 * t - 15) + 10)
# [começa a descer, fundo, começa a subir, chega em cima]
MER = [(AN['kos'] + 8, AN['kos'] + 108, AN['julio'] - 100, AN['julio'] - 8),
       (AN['sal2'] + 7, AN['sal2'] + 107, AN['sf2'] - 106, AN['sf2'] - 6),
       (AN['karnal'] + 22, AN['karnal'] + 122, AN['sf'] - 106, AN['sf'] - 6)]
dep = np.zeros(N)
for a, b, c, e_ in MER: dep = np.maximum(dep, PROF * rampa(a, b, s) * (1 - rampa(c, e_, s)))
# relevo real (o chão). A pista segue o chão em cima e, embaixo, tem perfil próprio: nunca mais de 12% de rampa, mesmo onde a rua de cima é íngreme
zs = np.load(f'{S}/solo.npy'); e = map_coordinates(zs, [(Q[:, 1] + 8300) / 20, (Q[:, 0] + 8300) / 20], order=1).astype(float); e = gaussian_filter1d(e, 15, mode='wrap')
for _ in range(600):
    if np.abs(np.roll(e, -1) - e).max() / DS <= .08: break
    e = gaussian_filter1d(e, 6, mode='wrap')
z = e - dep; RMP = .13
for _ in range(400):
    z2 = np.minimum(z, np.minimum(np.roll(z, 1), np.roll(z, -1)) + RMP * DS)
    if np.abs(z2 - z).max() < 1e-4: break
    z = z2
zg = gaussian_filter1d(z, 4, mode='wrap'); m = np.clip((e - z) / .6, 0, 1); z = np.minimum(e, z * (1 - m) + zg * m); dep = e - z; dep[dep < .03] = 0
sub = dep > .05; cob = dep >= COB
def trechos(m):
    r = []; a = None
    for k in range(N + 1):
        v = k < N and m[k]
        if v and a is None: a = k
        if not v and a is not None: r.append([a * DS, k * DS]); a = None
    return r
print('mergulhos', MER, 'coberto', trechos(cob), 'rampa máx %', round(float(np.abs(np.gradient(dep) / DS).max() * 100), 1))
# ---------- largura ----------
alvo = np.where(sub, 5.0, 6.0) + 1.2 * np.clip(1 - np.minimum(s, L - s) / 70, 0, 1); alvo = gaussian_filter1d(alvo, 6, mode='wrap')
faixa = unary_union([LineString(np.r_[Q, Q[:1]][i:i + 6]).buffer(alvo[i] + 2.2) for i in range(0, N, 5) if not cob[i:i + 6].all()])
# ---------- prédios ----------
H = np.load(f'{S}/ob/alturas.npy')
from rasterio.warp import transform as tf
def altura(p):
    c = p.representative_point(); e, nn = tf('EPSG:4326', 'EPSG:32722', [LON + c.x / MX], [LAT - c.y / MY]); i = int((6740439.38 + 8300 - nn[0]) / 4); j = int((e[0] - (406427.76 - 6300)) / 4); r = max(1, int(math.sqrt(p.area) / 9)); w = H[max(0, i - r):i + r + 1, max(0, j - r):j + r + 1]; return float(np.percentile(w, 80)) if w.size else 0
# nomes: o mapa traz o nome real das lojas; no jogo vale o nome fictício da tabela de marcas (regras/REGRAS-GERAIS.md).
# A chave é o resumo (sha256) do nome real em minúsculas, para a lista não ficar escrita aqui. '' = marca ainda sem nome aprovado: fica sem letreiro.
FIC = json.load(open(__file__.replace('circuito.py', 'marcas.json')))
NOVOS = {}
def fic(n):
    if not n: return n
    k = hashlib.sha256(n.lower().encode()).hexdigest()[:16]
    if k not in FIC: NOVOS[k] = n; return ''
    return FIC[k]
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
        B.append((round(z, 1), '', fic(o['n']), q.simplify(.3)))
print('prédios', len(B), cont, 'altura mediana', np.median([b[0] for b in B]), 'máx', max(b[0] for b in B))
print('MARCAS NOVAS (sem letreiro até Jader aprovar):', len(NOVOS)); json.dump(NOVOS, open('/tmp/marcas24.json', 'w'), ensure_ascii=False, indent=1)
TR = STRtree([b[3] for b in B])
def raio(i, sd, mx=26):
    a = Point(Q[i]); l = LineString([Q[i], Q[i] + NR[i] * sd * mx]); m = mx
    for k in TR.query(l):
        x = B[k][3].intersection(l)
        if not x.is_empty: m = min(m, a.distance(x))
    return m
raios = {sd: np.array([raio(i, sd) for i in range(N)]) for sd in (-1, 1)}
hw = np.where(cob, alvo, np.minimum(alvo, np.clip(np.minimum(raios[-1], raios[1]) - 1.9, 4.6, 9))); hw = uniform_filter1d(minimum_filter1d(hw, 9, mode='wrap'), 15, mode='wrap')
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
    b = raios[sd]; w = np.empty(N); t = np.empty(N, int)
    for i in range(N):
        if sub[i]: w[i] = hw[i] + .45; t[i] = 4; continue      # vala ou túnel: a parede fica rente ao asfalto
        if boca(i, sd) and b[i] > hw[i] + 5: w[i] = hw[i] + 2.4; t[i] = 2
        elif b[i] < 13: w[i] = max(b[i] - .3, hw[i] + 1.3); t[i] = 0
        else: w[i] = hw[i] + 2.8; t[i] = 1
        if b[i] - .2 > hw[i] + .5: w[i] = min(w[i], b[i] - .2)
        w[i] = min(w[i], hw[i] + 6)
    i = 0
    while i < N:
        j = i
        while j < N and t[j] == t[i]: j += 1
        if j - i < 3 and i > 0 and t[i] not in (2, 4) and t[i - 1] != 4: t[i:j] = t[i - 1]
        i = j
    W[sd] = np.where(sub, w, minimum_filter1d(w, 3, mode='wrap')); TP[sd] = t
print('laterais', {sd: np.bincount(TP[sd], minlength=5).tolist() for sd in TP}, 'largura', hw.min().round(1), hw.max().round(1))
# ---------- a pista fica em chão + alt ----------
# saltos (INVENTADOS): uma lomba de 0,7 m no alto de cada rampa de saída, para o kart sair do chão ao voltar à rua
SALTOS = [int(m[3]) + 4 for m in MER]
def lomba(s0, h=.7, sobe=14, cai=6):
    dd = (s - s0 + L / 2) % L - L / 2; u = np.clip(1 + dd / sobe, 0, 1) * (dd <= 0) + np.clip(1 - dd / cai, 0, 1) * (dd > 0); return h * u * u * (3 - 2 * u)
for s0 in SALTOS: e = e + lomba(s0)
alt = -dep; z = e + alt; g = (np.roll(z, -1) - z) / DS
print('chão', e.min().round(1), e.max().round(1), 'pista', z.min().round(1), z.max().round(1), 'rampa máx %', (np.abs(g).max() * 100).round(1), 'sobe por volta', np.clip(np.diff(z), 0, None).sum().round())
roads = []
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
     'b3': [[z_, f, n, [round(v, 1) for c in list(q.exterior.coords)[:-1] for v in c]] for z_, f, n, q in B], 'far': [], 's0': 0, 'water': agua, 'br': [], 'elv': [round(float(v), 2) for v in e]}
json.dump(D, open('data24.json', 'w'), separators=(',', ':'), ensure_ascii=False)
q4 = np.arange(0, L, 4)
# trechos cobertos que saem de baixo da rua e passam por baixo da quadra (o arco das esquinas): o chão de cima perde a faixa de asfalto
ruas_pt = LineString([(p[0], p[1]) for p in PT] + [(PT[0][0], PT[0][1])]); fora = np.array([Point(*q).distance(ruas_pt) > 6.5 for q in Q]) & cob
C = dict(AN, L=L, saltos=SALTOS, cima=trechos(fora), zmin=round(float(z.min()), 1), zmax=round(float(z.max()), 1), prof=PROF, mer=[[int(v) for v in m] for m in MER], cob=trechos(cob), vala=trechos(sub & ~cob),
         alt=[round(v * 10) for v in np.interp(q4, s, alt).tolist()], relevo=[round(v * 10) for v in np.interp(q4, s, e).tolist()])
json.dump(C, open(__file__.replace('.py', '.json'), 'w'), separators=(',', ':')); print({k: v for k, v in C.items() if k not in ('relevo', 'alt')})
json.dump(dict(Q=Q.tolist(), dep=dep.tolist(), hw=hw.tolist()), open('/tmp/q24.json', 'w'))
