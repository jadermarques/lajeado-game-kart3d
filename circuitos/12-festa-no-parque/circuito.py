# Circuito 10, Festa no Parque (só no Kart 3D): anel de 3 voltas com chegada dentro do Parque do Imigrante.
#   python3 circuitos/12-festa-no-parque/circuito.py   ->  data10.json e circuitos/12-festa-no-parque/circuito.json (medidas que circuitos/12-festa-no-parque/circuito.js usa)
# Ruas e prédios: Overture Maps / OpenStreetMap (ODbL), recorte em circuitos/12-festa-no-parque/dados/. Relevo: o mesmo do horizonte da pista 7
# (Copernicus DEM GLO-30). Dentro do parque, o lado oeste e a reta de chegada seguem os caminhos do mapa; a volta pelo
# campo (lado leste) e o portão para a Av. Parque do Imigrante são inventados.
import json, math, os, zlib, base64, hashlib
import numpy as np
from shapely.geometry import Polygon, LineString, Point
from shapely.strtree import STRtree
from scipy.ndimage import map_coordinates, gaussian_filter1d
K = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'); DS = 2
R = json.load(open(f'{K}/circuitos/12-festa-no-parque/dados/ruas.json')); B = json.load(open(f'{K}/circuitos/12-festa-no-parque/dados/predios.json'))
# eixo, no sentido da corrida; cada trecho: (nome, meia largura, piso, pontos). piso: 0 asfalto, 1 paralelepípedo
T = [
 ('chegada', 6.0, 0, [(967, -681), (1003, -748), (1045, -824)]),                                   # caminho central do parque (mapa)
 ('campo', 5.0, 0, [(1057, -828), (1071, -830), (1083, -828), (1093, -819), (1097, -803), (1098, -785), (1104, -760), (1113, -735),
                    (1116, -710), (1111, -685), (1101, -660), (1089, -637), (1078, -620), (1068, -609)]),   # volta do campo (inventada)
 ('avparque', 5.6, 0, [(1050, -613), (1018, -629), (975, -650), (959, -658), (902, -688), (858, -712)]),    # Av. Parque do Imigrante, pista norte
 ('muller', 5.6, 0, [(843, -716), (835, -702), (784, -608), (776, -590)]),                                   # Av. Alberto Müller
 ('br386', 7.4, 0, [(762, -576), (744, -589), (724, -621), (703, -650), (679, -679), (662, -698), (644, -716), (621, -744), (574, -779),
                    (532, -810), (493, -831), (468, -848)]),                                                 # BR-386, pista de quem vai para o norte
 ('adao', 4.6, 1, [(452, -866), (437, -885), (430, -896), (423, -906), (409, -915), (404, -926), (398, -950), (402, -962), (454, -1043)]),  # Rua Adão Ely Sobrinho
 ('spohr', 4.6, 1, [(518, -1005), (622, -944), (632, -943), (638, -947), (652, -972), (658, -977)]),         # Rua José Alfredo Spohr e João Wilibaldo Ely
 ('veit', 4.8, 1, [(895, -843)]),                                                                             # Rua Emílio Alfredo Veit
 ('muller2', 5.6, 0, [(947, -935), (960, -948), (972, -955)]),                                               # Av. Alberto Müller
 ('azaleias', 4.8, 0, [(1076, -899)]),                                                                        # Av. das Azaleias
 ('portal', 5.0, 1, [(1084, -890), (1078, -880), (1068, -881), (1026, -906), (1012, -913), (1001, -917), (992, -913), (980, -893)]),  # entrada e alto do parque (mapa)
 ('pavilhoes', 5.0, 1, [(953, -844), (926, -798), (901, -755), (890, -736), (887, -723), (890, -713), (905, -704), (928, -696), (948, -691), (957, -687)]),  # atrás dos pavilhões (mapa)
]
C = [p for t in T for p in t[3]]
def res(p, ds, fecha=False):
    l = LineString(list(p) + ([p[0]] if fecha else [])); n = int(l.length / ds); return np.array([l.interpolate(i * ds).coords[0] for i in range(n + (0 if fecha else 1))])
def smo(a, w): k = np.ones(2 * w + 1) / (2 * w + 1); return np.stack([np.convolve(np.r_[a[-w:, j], a[:, j], a[:w, j]], k, 'valid') for j in (0, 1)], 1)
P = res(C, 1, True); P = smo(smo(P, 9), 7); P = res(P, DS, True)
for it in range(80):                                      # passos de exatamente 2 m no anel fechado
    d = np.roll(P, -1, 0) - P; l = np.hypot(d[:, 0], d[:, 1]); P = P + (d * ((l - DS) / l)[:, None] - np.roll(d * ((l - DS) / l)[:, None], 1, 0)) * .25
N = len(P); L = N * DS; tg = np.roll(P, -1, 0) - np.roll(P, 1, 0); tg /= np.hypot(tg[:, 0], tg[:, 1])[:, None]; nr = np.c_[-tg[:, 1], tg[:, 0]]
line = LineString(np.r_[P, P[:1]]); pas = np.hypot(*(np.roll(P, -1, 0) - P).T); print('N', N, 'L', L, 'passo', pas.min().round(3), pas.max().round(3))
# trecho de cada amostra: o do ponto do eixo mais próximo
fim = [t[3][-1] for t in T]; lim = []; j0 = 0
for k in range(len(T)):                                    # o trecho k começa no último ponto do trecho anterior
    q = fim[k - 1]; dd = np.hypot(P[:, 0] - q[0], P[:, 1] - q[1]); lim.append(0 if k == 0 else int(dd.argmin()))
tr = np.array([max(k for k, a in enumerate(lim) if a <= i) for i in range(N)])
S = {t[0]: [lim[k] * DS, (lim[k + 1] if k + 1 < len(T) else N) * DS] for k, t in enumerate(T)}; print(S)
# prédios
hsh = lambda s: int(hashlib.md5(s.encode()).hexdigest()[:8], 16) / 2 ** 32
NOME = {'Pavilhão 1': 8.6, 'Pavilhão 2': 8.6, 'Pavilhão 3': 9.2, 'Panorâmico': 6.5}
blds = []; flat = []
for b in B:
    try: G = Polygon(b['p']).buffer(0)
    except Exception: continue
    if G.area < 20 or G.geom_type != 'Polygon': continue
    dist = G.distance(line)
    if dist > 120:
        if G.area > 30 and dist < 190: flat.append([0, [v for c in b['p'] for v in c]])
        continue
    r = hsh(str(b['p'][0])); A = G.area; c = G.centroid; parque = 880 < c.x < 1215 and -925 < c.y < -640 and c.y < -640 - (c.x - 960) * -.5
    if b['n'] in NOME: h = NOME[b['n']]
    elif b['h']: h = b['h']
    elif b['f']: h = b['f'] * 3.1 + 1
    elif A < 60: h = 3.2 + r * 1.2
    elif A > 1200: h = [8, 9.5, 11, 7.5][int(r * 4)]
    elif A < 320: h = [3.9, 4.2, 4.6, 6.8, 7.2][int(r * 5)]
    else: h = [5, 6.5, 7, 8][int(r * 4)]
    if parque: h = min(h, 8.6 if A > 400 else 4.4)          # dentro do parque: pavilhões baixos e compridos, quiosques
    G = G.difference(line.buffer(7.4))
    for g in (G.geoms if hasattr(G, 'geoms') else [G]):
        if g.geom_type == 'Polygon' and g.area > 12: blds.append((round(h, 1), '', b['n'], g.simplify(.4)))
print('b3', len(blds), 'chão', len(flat))
tree = STRtree([b[3] for b in blds])
def ray(i, sd, maxd=24):
    o = P[i]; seg = LineString([tuple(o), tuple(o + nr[i] * sd * maxd)]); best = maxd
    for k in tree.query(seg):
        x = blds[k][3].intersection(seg)
        if not x.is_empty: best = min(best, Point(o).distance(x))
    return best
bl = np.array([ray(i, -1) for i in range(N)]); br = np.array([ray(i, 1) for i in range(N)])
# outro ramo da própria pista ao lado (avenida e parque): cada lado só vai até o meio do caminho
def outro(i, sd):
    q = P[i] + nr[i] * sd * np.arange(4, 40, 1.)[:, None]; best = 99
    for k, p in enumerate(q):
        d = np.hypot(P[:, 0] - p[0], P[:, 1] - p[1]); j = int(d.argmin())
        if d[j] < 1.2 and min(abs(j - i), N - abs(j - i)) > 40: best = 4 + k; break
    return best
ol = np.array([outro(i, -1) for i in range(N)]); orr = np.array([outro(i, 1) for i in range(N)])
hw = np.array([T[k][1] for k in tr], float)
def pad1(a, w, f): q = np.r_[a[-w:], a, a[:w]]; return np.array([f(q[i:i + 2 * w + 1]) for i in range(len(a))])
hw = np.minimum(hw, np.clip(np.minimum(bl, br) - 2.2, 3.6, 8)); hw = np.minimum(hw, np.clip(np.minimum(ol, orr) / 2 - 1.2, 3.6, 8)); hw = pad1(pad1(hw, 4, np.min), 6, np.mean)
# laterais: 0 parede junto, 1 calçada, 4 aberto (gramado do parque, canteiro, beira da rodovia)
ABERTO = {'chegada', 'campo', 'portal', 'pavilhoes', 'br386'}
wl = np.empty(N); wr = np.empty(N); tl = np.zeros(N, int); trr = np.zeros(N, int)
for i in range(N):
    nome = T[tr[i]][0]
    for sd, b, o in ((-1, bl[i], ol[i]), (1, br[i], orr[i])):
        if o < 30: w = max(hw[i] + .6, o / 2 - .15); t = 4                    # canteiro entre os dois sentidos
        elif nome in ABERTO and b >= 14: w = hw[i] + 3.2; t = 4
        elif b < 14: w = max(b - .35, hw[i] + 1.2); t = 0
        else: w = hw[i] + 2.9; t = 1
        w = min(w, b - .2) if b - .2 > hw[i] + .5 else w
        if sd < 0: wl[i] = w; tl[i] = t
        else: wr[i] = w; trr[i] = t
wl = pad1(wl, 1, np.min); wr = pad1(wr, 1, np.min)
print('hw', hw.min().round(1), hw.max().round(1), 'lados', np.bincount(tl), np.bincount(trr))
# relevo: grade do horizonte da pista 7 (meio metro por unidade, 40 m de malha), alisado; rampa de no máximo 9%
d = json.loads(zlib.decompress(base64.b64decode(json.load(open(f'{K}/horizonte/relevo7.json'))['z'])))
n = int(len(d['z1']) ** .5); Z = np.array(d['z1'], float).reshape(n, n) / 2
e = map_coordinates(Z, [(P[:, 1] - d['oy'] + d['r1']) / d['p1'], (P[:, 0] - d['ox'] + d['r1']) / d['p1']], order=3, mode='nearest')
es = gaussian_filter1d(e, 14, mode='wrap')
for it in range(400):
    if np.abs(np.gradient(es)).max() / DS <= .09: break
    es = gaussian_filter1d(es, 5, mode='wrap')
g = np.gradient(es) / DS
print('relevo: de', es.min().round(1), 'a', es.max().round(1), 'm; rampa máx', (np.abs(g).max() * 100).round(1), '%; subida por volta', np.clip(np.diff(np.r_[es, es[0]]), 0, None).sum().round(1), 'm; cota do zero', e[0].round(1))
print('cota por trecho', {k: (round(float(es[a // DS]), 1), round(float(es[(b // DS) % N]), 1)) for k, (a, b) in S.items()})
roads = [[c, n_, [v for q in p for v in q]] for c, n_, p, s in R if c not in ('footway', 'path', 'steps', 'cycleway', 'track', 'pedestrian') and len(p) > 1 and LineString(p).distance(line) < 330]
x0 = P[:, 0].min() - 170; x1 = P[:, 0].max() + 170; y0 = P[:, 1].min() - 170; y1 = P[:, 1].max() + 170
D = {'lm': [], 'box': [round(x0), round(x1), round(y0), round(y1)], 'roads': roads, 'blds': flat,
     'tk': [[round(float(P[i, 0]), 2), round(float(P[i, 1]), 2), round(float(hw[i]), 2), round(float(wl[i]), 2), round(float(wr[i]), 2), int(tl[i]), int(trr[i])] for i in range(N)],
     'b3': [[h, f, n_, [round(v, 1) for c in list(g.exterior.coords)[:-1] for v in c]] for h, f, n_, g in blds],
     'far': [], 's0': 0, 'water': [], 'br': [], 'bx': [], 'elv': [round(float(v), 2) for v in es]}
# REGRA (Jader, 30 dez 2026): o mesmo endereço tem a mesma fachada em todas as pistas, com as pistas 1 a 4 de referência.
# Prédio que já existe em outra pista (centro a menos de 6 m) herda dela altura, estilo e nome; a BR-386 vem das pistas 2 e 3, o parque da 5 e da 7.
from scipy.spatial import cKDTree as _KD
_ig = 0; _feito = set()
for _n in ('2', '3', '4', '5', '7'):
    _B = json.load(open(f'{K}/data{_n}.json'))['b3']; _T = _KD([np.array(b[3]).reshape(-1, 2).mean(0) for b in _B])
    for _k, b in enumerate(D['b3']):
        if _k in _feito: continue
        d_, j_ = _T.query(np.array(b[3]).reshape(-1, 2).mean(0))
        if d_ < 6: b[0], b[1], b[2] = _B[j_][0], _B[j_][1], _B[j_][2]; _feito.add(_k); _ig += 1
print('prédios iguais aos de outras pistas:', _ig, 'de', len(D['b3']))
json.dump(D, open(f'{K}/data10.json', 'w'), separators=(',', ':'), ensure_ascii=False)
Kc = np.abs(np.gradient(np.unwrap(np.arctan2(tg[:, 1], tg[:, 0])))) / DS
print('curvas (s, raio):', [(int(i * 2), round(1 / Kc[i])) for i in range(N) if Kc[i] > 1 / 30 and Kc[i] == Kc[np.arange(i - 6, i + 7) % N].max()])
ang = np.unwrap(np.arctan2(tg[:, 1], tg[:, 0])); reto = np.abs(np.gradient(ang)) / DS < 1 / 150; best = 0; run = 0
for v in np.r_[reto, reto]: run = run + 1 if v else 0; best = max(best, run)
print('em reta', round(reto.mean() * 100), '%; maior reta', best * DS, 'm; caixa', D['box'], os.path.getsize(f'{K}/data10.json') >> 10, 'KB')
M = {'L': L, 'S': S, 'relevo': [int(round(v * 10)) for v in np.interp(np.arange(0, L, 10), np.arange(N + 1) * DS, np.r_[es, es[0]])],
     'piso': [[a, b] for k, (a, b) in S.items() if T[[t[0] for t in T].index(k)][2]]}
json.dump(M, open(f'{K}/circuitos/12-festa-no-parque/circuito.json', 'w'), separators=(',', ':'))
np.save('/tmp/P10.npy', P)
