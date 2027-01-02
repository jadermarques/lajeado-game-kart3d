# Circuito 13, GP da BR-386 (só no Kart 3D): só a rodovia, da Fruki ao trevo da RS-130, ida por uma pista e volta pela outra.
# python3 circuitos/13-gp-da-br-386/circuito.py <pasta>  ->  data13.json e circuitos/13-gp-da-br-386/circuito.json
# A pasta precisa de segment.json, building.json e water.json (Overture Maps, baixados por ov.py: transportation/segment,
# buildings/building e base/water) e de solo.npy e cru.npy (Copernicus DEM GLO-30 em grade de 20 m, cota 0 = largada do centro).
# Real: eixo das duas pistas da BR-386, alças e viaduto do trevo da RS-130, prédios, relevo. Inventado: o retorno do evento
# depois da Fruki (ali o canteiro não tem abertura) e o afastamento de até 4 m das pistas onde o canteiro real é uma mureta.
import sys, json, math, hashlib, os
import numpy as np
from shapely.geometry import Polygon, LineString, Point
from shapely.strtree import STRtree
from scipy.ndimage import map_coordinates, gaussian_filter1d
S = sys.argv[1]; K = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
lat0 = -29.462; lon0 = -51.965; mx = 111320 * math.cos(math.radians(lat0)); my = 110540
M = lambda lo, la: ((lo - lon0) * mx, -(la - lat0) * my)
SEG = json.load(open(f'{S}/segment.json')); TR = {}
for r in SEG:
    if r.get('class') != 'trunk' or r['geometry']['type'] != 'LineString': continue
    p = [M(*q) for q in r['geometry']['coordinates']]; TR[(round(p[0][0]), round(p[0][1]), round(p[-1][0]), round(p[-1][1]))] = p
# pista oeste (norte), alça, viaduto da RS-130, alça, pista leste (sul)
ROTA = [(828, -348, 795, -466), (795, -466, 621, -744), (621, -744, 429, -865), (429, -865, 219, -974), (219, -974, 114, -1030), (114, -1030, 24, -1077), (24, -1077, -118, -1150), (-118, -1150, -218, -1201), (-218, -1201, -280, -1242), (-280, -1242, -329, -1274), (-329, -1274, -493, -1380), (-493, -1380, -652, -1494), (-652, -1494, -780, -1590), (-780, -1590, -904, -1660),
        (-904, -1660, -816, -1687), (-816, -1687, -909, -1570), (-909, -1570, -919, -1557), (-919, -1557, -924, -1664),
        (-924, -1664, -804, -1592), (-804, -1592, -697, -1513), (-697, -1513, -266, -1216), (-266, -1216, -112, -1134), (-112, -1134, 5, -1074), (5, -1074, 152, -993), (152, -993, 185, -976), (185, -976, 524, -791), (524, -791, 747, -543), (747, -543, 866, -115)]
C = []
for w in ROTA: C += TR[w] if not C else TR[w][1:]
def res(p, ds): l = LineString(p); n = int(l.length / ds); return np.array([l.interpolate(i * ds).coords[0] for i in range(n + 1)])
Q = res(C, 1.0)
# retorno do evento: 150 m depois do começo da cadeia, ligando a pista leste à oeste
I0 = 150; d = np.hypot(Q[:, 0] - Q[I0, 0], Q[:, 1] - Q[I0, 1]); d[:3000] = 1e9; J0 = int(np.argmin(d)); sep0 = float(d[J0])
t0 = Q[J0] - Q[J0 - 1]; t0 /= np.hypot(*t0); t3 = Q[I0 + 1] - Q[I0]; t3 /= np.hypot(*t3); k = sep0 / 2 * 4 / 3 * 1.25
bz = lambda u: ((1 - u) ** 3)[:, None] * Q[J0] + (3 * (1 - u) ** 2 * u)[:, None] * (Q[J0] + t0 * k) + (3 * (1 - u) * u * u)[:, None] * (Q[I0] - t3 * k) + (u ** 3)[:, None] * Q[I0]
H = bz(np.linspace(0, 1, 60))
Lp = np.concatenate([Q[I0:J0], H[:-1]])                       # laço fechado, s=0 na saída do retorno
def laco(P, ds):                                              # reamostra em passo exato
    l = LineString(np.concatenate([P, P[:1]])); n = int(round(l.length / ds)); return np.array([l.interpolate(i * l.length / n).coords[0] for i in range(n)])
def smo(a, w): k = np.ones(2 * w + 1) / (2 * w + 1); pa = np.concatenate([a[-w:], a, a[:w]]); return np.stack([np.convolve(pa[:, j], k, 'valid') for j in (0, 1)], 1)
P = laco(Lp, 1.0); P = smo(smo(P, 7), 5)
def arredonda(P):                                             # a saída para a alça é uma quina no mapa: arredonda até 18 m de raio
    for _ in range(60):
        tg = np.roll(P, -1, 0) - np.roll(P, 1, 0); an = np.unwrap(np.arctan2(tg[:, 1], tg[:, 0])); kc = np.abs(np.roll(an, -1) - np.roll(an, 1)) / 2; kc[:40] = 0; kc[-90:] = 0
        if kc.max() < 1 / 18: break
        m = gaussian_filter1d((kc > 1 / 18).astype(float), 14, mode='wrap'); m = (m / max(m.max(), 1e-9)).clip(0, 1)[:, None]; P = P * (1 - m) + smo(P, 12) * m
    return P
P = arredonda(P); nA = lambda x, y: int(np.argmin(np.hypot(P[:, 0] - x, P[:, 1] - y))); A1, A2 = nA(-904, -1660), nA(-924, -1664)
def geo(P): tg = np.roll(P, -1, 0) - np.roll(P, 1, 0); tg /= np.hypot(tg[:, 0], tg[:, 1])[:, None]; return tg, np.stack([-tg[:, 1], tg[:, 0]], 1)
HW = 6.0; SEP = 2 * HW + 1.6
def outro(P, tg):                                             # ponto mais perto da pista do outro sentido
    n = len(P); o = np.full(n, -1); dd = np.full(n, 99.)
    for i in range(n):
        d = np.hypot(P[:, 0] - P[i, 0], P[:, 1] - P[i, 1]); g = np.abs(np.arange(n) - i); g = np.minimum(g, n - g); d[(g < 120) | (tg @ tg[i] > -.6)] = 1e9; j = int(np.argmin(d))
        if d[j] < 40: o[i] = j; dd[i] = d[j]
    return o, dd
for it in range(30):                                          # afasta as duas pistas onde o canteiro real é estreito
    tg, nr = geo(P); o, dd = outro(P, tg); mv = np.zeros_like(P); f = np.clip((SEP - dd) / 2, 0, None) * (o >= 0); f[A1 - 15:A2 + 15] = 0
    if f.max() < .05: break
    f = gaussian_filter1d(np.maximum.reduce([np.roll(f, s) for s in range(-25, 26, 5)]), 18, mode='wrap')
    for i in np.nonzero(f > 0)[0]:
        j = o[i] if o[i] >= 0 else None
        if j is None:
            for s in range(1, 60):
                for q in (i - s, (i + s) % len(P)):
                    if o[q] >= 0: j = o[q]; break
                if j is not None: break
        if j is None: continue
        v = P[i] - P[j]; sd = np.sign(v @ nr[i]) or 1; mv[i] = nr[i] * sd * f[i] * .7
    P = P + mv
P = arredonda(P)
P = laco(P, 2.0); N = len(P); tg, nr = geo(P); o, dd = outro(P, tg); line = LineString(np.concatenate([P, P[:1]]))
print('N', N, 'volta', N * 2, 'm; retorno', round(sep0, 1), 'm entre pistas; canteiro mínimo', round(float(dd.min() - 2 * HW), 1))
ix = lambda x, y: int(np.argmin(np.hypot(P[:, 0] - x, P[:, 1] - y)))
def ixs(x, y, a, b): return a + int(np.argmin(np.hypot(P[a:b, 0] - x, P[a:b, 1] - y)))
# pontos notáveis (índices)
iA1 = ixs(-904, -1660, 0, N // 2); iV0 = ixs(-816, -1687, iA1, iA1 + 200); iV1 = ixs(-909, -1570, iV0, iV0 + 120); iA2 = ixs(-924, -1664, iV1, iV1 + 250)   # alça 1, viaduto, alça 2
iVm = ixs(-862, -1628, iV0, iV1 + 1); iU1 = ixs(P[iVm, 0], P[iVm, 1], 0, iA1); iU2 = ixs(P[iVm, 0], P[iVm, 1], iA2, N)   # passagens por baixo
iP1 = ixs(-48, -1114, 0, iA1); iP2 = ixs(-52, -1105, iA2, N)                       # viaduto sobre a Alberto Pasqualini
iH0 = N - 30; iFr = ixs(630, -735, 0, 400)                                     # retorno; frente da Fruki
print('alça1', iA1 * 2, 'viaduto', iV0 * 2, iVm * 2, iV1 * 2, 'alça2', iA2 * 2, 'por baixo', iU1 * 2, iU2 * 2, 'Pasqualini', iP1 * 2, iP2 * 2, 'Fruki', iFr * 2)
# ---------- largura e bordas
hw = np.full(N, HW); hw[iA1 + 8:iA2 - 8] = 5.0; hw = gaussian_filter1d(hw, 6, mode='wrap')
B = json.load(open(f'{S}/building.json')); hsh = lambda s: int(hashlib.md5(s.encode()).hexdigest()[:8], 16) / 2 ** 32
pista = line.buffer(HW + 1.0); blds = []; far = []; flat = []; REF = []
x0 = P[:, 0].min() - 170; x1 = P[:, 0].max() + 170; y0 = P[:, 1].min() - 170; y1 = P[:, 1].max() + 170
# regra de Jader: cada endereço tem fachada fixa. Onde as pistas 2 e 4 já têm o prédio, ele entra igual (mesmo contorno, altura e estilo)
for n in ('data2.json', 'data4.json'):
    novos = []
    for b in json.load(open(f'{K}/{n}'))['b3']:
        g = Polygon(np.array(b[3]).reshape(-1, 2)).buffer(0)
        if g.is_empty or g.distance(line) > 110 or any(g.intersects(r) for r in REF): continue
        novos.append(g)
        if g.intersects(pista):
            for g2 in (lambda G: G.geoms if hasattr(G, 'geoms') else [G])(g.difference(pista)):
                if g2.geom_type == 'Polygon' and g2.area > 12: blds.append((b[0], b[1], b[2], g2.simplify(.4), None))
        else: blds.append((b[0], b[1], b[2], g, b[3]))
    REF += novos
nref = len(blds); rtree = STRtree(REF)
for b in B:
    g = b['geometry']
    if g['type'] != 'Polygon': continue
    q = [M(*c) for c in g['coordinates'][0]]
    if not (x0 - 400 < q[0][0] < x1 + 400 and y0 - 400 < q[0][1] < y1 + 400): continue
    G = Polygon(q).buffer(0)
    if G.is_empty or G.area < 20: continue
    dist = G.distance(line); nome = (b.get('names') or {}).get('primary') or ''
    if dist > 110:
        if G.area > 30 and dist < 175: flat.append([0, [round(v, 1) for v2 in q for v in v2]])
        continue
    if any(G.intersection(REF[int(k)]).area > .2 * min(G.area, REF[int(k)].area) for k in rtree.query(G)): continue
    r = hsh(str(q[0])); A = G.area
    if b.get('height'): h = b['height']
    elif b.get('num_floors'): h = b['num_floors'] * 3.1 + 1
    elif A < 60: h = 3.2 + r * 1.2
    elif A > 2200: h = [8, 9.5, 11, 7.5][int(r * 4)]
    elif A < 320: h = [3.9, 4.2, 4.6, 6.8, 7.2][int(r * 5)]
    else: h = [5, 6.5, 7, 8][int(r * 4)]
    if G.contains(Point(-380, -1390)): h, nome = 13, 'SHOPPING LAJEADO'
    for r2 in rtree.query(G): G = G.difference(REF[int(r2)].buffer(.3))
    G = G.difference(pista)
    for g2 in (G.geoms if hasattr(G, 'geoms') else [G]):
        if g2.geom_type == 'Polygon' and g2.area > 12: blds.append((round(float(h), 1), '', nome, g2.simplify(.4), None))
print('b3', len(blds), 'iguais aos das pistas 2 e 4', nref, 'flat', len(flat))
tree = STRtree([b[3] for b in blds])
def ray(i, sd, maxd=40):
    a = P[i]; seg = LineString([tuple(a), tuple(a + nr[i] * sd * maxd)]); best = maxd
    for k in tree.query(seg):
        x = blds[k][3].intersection(seg)
        if not x.is_empty: best = min(best, Point(a).distance(x))
    return best
bl = np.array([ray(i, -1) for i in range(N)]); br = np.array([ray(i, 1) for i in range(N)])
wl = np.empty(N); wr = np.empty(N); tl = np.full(N, 3); tr = np.full(N, 3); can = np.zeros(N, int)   # can: lado do canteiro (-1 esq., 1 dir.)
for i in range(N):
    for sd, b in ((-1, bl[i]), (1, br[i])):
        w = hw[i] + 1.3
        if o[i] >= 0 and ((P[o[i]] - P[i]) @ nr[i]) * sd > 0: w = min(hw[i] + 1.1, dd[i] / 2 - .1); can[i] = sd
        w = min(w, max(b - .3, hw[i] + .35))
        if sd < 0: wl[i] = w
        else: wr[i] = w
# ---------- relevo: chão (ELV) e tabuleiros
zs = np.load(f'{S}/solo.npy'); cru = np.load(f'{S}/cru.npy'); le = lambda q, T: map_coordinates(q, [(T[:, 1] + 8300) / 20, (T[:, 0] + 8300) / 20], order=1)
a = le(zs, P).astype(float); c = le(cru, P).astype(float); z = gaussian_filter1d(.5 * a + .5 * c, 12, mode='wrap')    # a rodovia anda em aterro: entre o solo e o modelo com tudo
def prende(z, i, v, r):                                     # obriga a cota v em i, diluindo em r pontos
    k = np.arange(N); g = np.abs(k - i); g = np.minimum(g, N - g); w = np.clip(1 - g / r, 0, 1); w = w * w * (3 - 2 * w); return z * (1 - w) + v * w
CHAO_PQ = 4.2; ALT = 7.1                                    # Alberto Pasqualini sob o viaduto (cota da pista 8) e altura do viaduto
for i in (iP1, iP2): z = prende(z, i, CHAO_PQ + ALT, 90)
zU = float((z[iU1] + z[iU2]) / 2); zV = zU + 6.8            # BR por baixo e RS-130 por cima
for i in (iU1, iU2): z = prende(z, i, zU, 40)
for i in range(iV0 + 4, iV1 - 3, 6): z = prende(z, i, zV, 26)
z = gaussian_filter1d(z, 5, mode='wrap')
for _ in range(300):                                        # rampa máxima de 7,5% (10% nas alças)
    g = (np.roll(z, -1) - z) / 2; lim = np.where((np.arange(N) > iA1) & (np.arange(N) < iA2), .10, .075)
    if (np.abs(g) <= lim).all(): break
    z2 = gaussian_filter1d(z, 4, mode='wrap'); m = gaussian_filter1d((np.abs(g) > lim).astype(float), 8, mode='wrap').clip(0, 1); z = z * (1 - m) + z2 * m
g = (np.roll(z, -1) - z) / 2; print('cota', z.min().round(1), 'a', z.max().round(1), 'rampa máx %.1f%%' % (np.abs(g).max() * 100), 'subida por volta', round(float(np.clip(np.diff(z), 0, None).sum())), 'm', 'viaduto RS-130', round(float(z[iVm]), 1), 'BR embaixo', round(float(z[iU1]), 1), round(float(z[iU2]), 1), 'Pasqualini', round(float(z[iP1]), 1))
# pontes: [início, fim, chão no meio]; o chão desce em 30 m a partir das cabeceiras
PON = [(iP1 - 28, iP1 + 28, CHAO_PQ), (iV0 + 6, iV1 - 5, zU), (iP2 - 28, iP2 + 28, CHAO_PQ)]
chao = z.copy(); tab = []; hump = []
for i, j, f in PON:
    n = j - i; u = np.linspace(0, 1, n + 1); bo = np.clip(np.minimum(u, 1 - u) * n * 2 / 30, 0, 1); bo = bo * bo * (3 - 2 * bo); chao[i:j + 1] = z[i:j + 1] * (1 - bo) + np.minimum(f, z[i:j + 1]) * bo
    tab.append([i * 2, j * 2, [round(float(v) * 10) for v in z[i:j + 1][::5]]]); hump.append([i * 2, i * 2 + 30, j * 2 - 30, j * 2, round(float(z[(i + j) // 2] - f), 1)])
rel = [round(float(v) * 10) for v in chao[::5]]
# ---------- ruas, água, caixa
inb = lambda q: x0 <= q[0] <= x1 and y0 <= q[1] <= y1; roads = []
for r in SEG:
    if r['geometry']['type'] != 'LineString' or r.get('class') in (None, 'footway', 'path', 'steps', 'cycleway', 'track', 'service', 'pedestrian', 'bridleway'): continue
    q = [M(*c2) for c2 in r['geometry']['coordinates']]
    if LineString(q).distance(line) < 330: roads.append([r['class'], (r.get('names') or {}).get('primary') or '', [round(v, 1) for v2 in q for v in v2]])
wat = []; cx = Polygon([(x0 - 300, y0 - 300), (x1 + 300, y0 - 300), (x1 + 300, y1 + 300), (x0 - 300, y1 + 300)])
for w in json.load(open(f'{S}/water.json')):
    g = w['geometry']
    if g['type'] != 'Polygon' or w.get('class') == 'swimming_pool': continue
    G = Polygon([M(*c2) for c2 in g['coordinates'][0]]).buffer(0)
    if G.distance(line) < 700:
        G = G.intersection(cx).simplify(1.5)
        for q in (G.geoms if hasattr(G, 'geoms') else [G]):
            if q.geom_type == 'Polygon' and not q.is_empty: wat.append([round(v, 1) for c2 in q.exterior.coords for v in c2])
D2 = json.load(open(f'{K}/data2.json')); S0 = (iFr * 2) // 2 * 2
D = {'lm': [l for l in D2['lm'] if l[0] == 'FRUKI'], 'box': [round(x0), round(x1), round(y0), round(y1)], 'roads': roads, 'blds': flat,
     'tk': [[round(float(P[i, 0]), 2), round(float(P[i, 1]), 2), round(float(hw[i]), 2), round(float(wl[i]), 2), round(float(wr[i]), 2), int(tl[i]), int(tr[i])] for i in range(N)],
     'b3': [[h, f, n, v0 or [round(v, 1) for c2 in list(g.exterior.coords)[:-1] for v in c2]] for h, f, n, g, v0 in blds], 'far': D2['far'], 's0': S0, 'water': wat, 'br': [], 'bx': [],
     'elv': [round(float(v), 2) for v in z]}
json.dump(D, open(f'{K}/data13.json', 'w'), ensure_ascii=False, separators=(',', ':'))
# onde cabe arquibancada: lado de fora, sem prédio a menos de 34 m, fora de ponte, alça e retorno
livre = np.array([(br[i] if can[i] < 0 else bl[i] if can[i] > 0 else 0) >= 34 for i in range(N)])
rl = STRtree([LineString(np.array(r[2]).reshape(-1, 2)) for r in roads if r[0] in ('trunk', 'motorway', 'primary')])  # a arquibancada pode fechar a rua marginal, nunca uma alça ou avenida
for i in np.nonzero(livre)[0]:
    sd = -can[i]; pts = [Point(*(P[i] + nr[i] * sd * (hw[i] + d))) for d in (5, 9, 13, 16)]
    if any(len(rl.query(p.buffer(5.5), 'intersects')) for p in pts): livre[i] = False
for i, j, f in PON: livre[i - 20:j + 21] = False
livre[iA1 - 30:iA2 + 30] = False; livre[:25] = False; livre[N - 45:] = False; livre[iU1 - 25:iU1 + 25] = False
arq = []; i = 0
while i < N:
    if livre[i]:
        j = i
        while j < N and livre[j]: j += 1
        if (j - i) * 2 >= 44: arq.append([i * 2 + 6, j * 2 - 6, int(-can[i + (j - i) // 2])])
        i = j
    else: i += 1
T2 = np.array([t[:2] for t in D2['tk']]); g2 = np.roll(T2, -1, 0) - np.roll(T2, 1, 0); g2 /= np.hypot(g2[:, 0], g2[:, 1])[:, None]; m2 = []
for k in range(0, len(T2), 5):                              # a cada 10 m da pista 2: o metro desta pista no mesmo lugar e sentido (-1 = fora)
    d = np.hypot(P[:, 0] - T2[k, 0], P[:, 1] - T2[k, 1]); d[tg @ g2[k] < .8] = 1e9; i = int(np.argmin(d)); m2.append(i * 2 if d[i] < 14 else -1)
print('pista 2 em comum:', sum(v >= 0 for v in m2) * 10, 'm')
Mj = {'m2': m2, 'L': N * 2, 'sz': S0, 'hump': hump, 'pontes': tab, 'relevo': rel, 'arq': arq, 'retorno': [iH0 * 2, 30], 'alcas': [iA1 * 2, iV0 * 2, iV1 * 2, iA2 * 2], 'baixo': [iU1 * 2, iU2 * 2], 'pasq': [iP1 * 2, iP2 * 2],
      'fruki': iFr * 2, 'volta': ixs(630, -735, iA2, N) * 2}
json.dump(Mj, open(f'{K}/circuitos/13-gp-da-br-386/circuito.json', 'w'), separators=(',', ':'))
print({k: v for k, v in Mj.items() if k not in ('relevo', 'pontes', 'm2')}, os.path.getsize(f'{K}/data13.json'))
Kc = np.abs(np.gradient(np.unwrap(np.arctan2(tg[:, 1], tg[:, 0])))) / 2; print('raio mínimo', [(int(i * 2), round(1 / Kc[i])) for i in range(N) if Kc[i] > 1 / 40 and Kc[i] == Kc[max(0, i - 8):i + 9].max()])
