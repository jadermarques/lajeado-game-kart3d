# Circuito 23: "Lajeado do Alto". Uma volta só, toda em pista aérea, de 25 a 80 m acima da cidade.
# Sai de cima da Praça da Matriz, segue a beira do Rio Taquari, cruza o Parque dos Dick, sobe a Av. Senador Alberto Pasqualini,
# passa o trevo da BR-386, passa entre o Edifício Lyall e a torre São Cristóvão, contorna a torre e volta pelo Parque do Engenho e pelos prédios altos do centro.
# A pista é toda inventada (não existe nada assim em Lajeado); o que é real é a cidade embaixo dela:
# ruas, quadras, praças, rio e o contorno e a altura de cada prédio.
# Uso: python3 circuitos/23-lajeado-do-alto/circuito.py <pasta dos dados>   (grava data23.json e circuitos/23-lajeado-do-alto/circuito.json)
# Fontes: Overture/OpenStreetMap (ODbL), Copernicus DEM GLO-30, Google Open Buildings 2.5D (CC BY 4.0).
import json, math, sys
import numpy as np
from shapely.geometry import LineString, Point, Polygon, box
from shapely.strtree import STRtree
from scipy.ndimage import gaussian_filter1d, map_coordinates, maximum_filter1d
from scipy.interpolate import splprep, splev
from rasterio.warp import transform as tf
S = sys.argv[1]; DS = 2; LON, LAT = -51.965, -29.462; MX = 111320 * math.cos(math.radians(29.462)); MY = 110540
def passo(p, d):
    q = np.r_[p, p[:1]]; l = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; n = int(round(l[-1] / d)); s = np.arange(n) * l[-1] / n; return np.stack([np.interp(s, l, q[:, j]) for j in (0, 1)], 1), l[-1] / n
# pontos de passagem (x leste, y sul, metros), no sentido da corrida
# pontos de passagem (x leste, y sul, altura desejada sobre o chão), no sentido da corrida
WPA = [(252,455,30),(256,600,24),(285,740,26),(330,860,30),(322,990,22),(240,1066,17),(120,1060,17),(40,1100,19),(-70,1118,17),(-200,1096,20),(-300,1010,26),(-338,880,32),(-352,725,30),(-392,600,24),(-478,482,20),(-580,392,22),(-612,262,28),(-548,128,36),(-468,-10,44),
      (-412,-190,42),(-318,-352,38),(-226,-500,40),(-206,-700,44),(-196,-880,40),(-150,-1040,36),(-172,-1240,44),(-214,-1440,58),(-196,-1560,72),(-170,-1660,82),(-110,-1704,86),(-50,-1664,86),(-36,-1580,78),(40,-1480,60),
      (176,-1332,46),(326,-1152,42),(416,-950,48),(438,-752,44),(392,-584,28),(330,-432,20),(268,-300,30),(160,-215,46),(30,-160,56),(-26,-50,58),(36,52,54),(118,150,46),(196,245,38),(240,350,32)]
WP = [(a, b) for a, b, _ in WPA]
tck, _ = splprep(np.array(WP + WP[:1], float).T, s=25, per=1); Q, d = passo(np.array(splev(np.linspace(0, 1, 20000, endpoint=False), tck)).T, DS)
RM = 38  # raio mínimo das curvas: pista rápida, de curvas abertas
for _r in range(8):
    for _ in range(3): Q, d = passo(Q, DS)
    for _ in range(400):
        t = np.roll(Q, -1, 0) - np.roll(Q, 1, 0); hh = np.unwrap(np.arctan2(t[:, 1], t[:, 0])); kk = np.abs(np.roll(hh, -1) - np.roll(hh, 1)) / 2 / DS
        kk[:3] = kk[-3:] = 0
        if kk.max() < 1 / RM: break
        m = np.clip(gaussian_filter1d((kk > 1 / (RM + 1)).astype(float), 4, mode='wrap') * 3, 0, 1)[:, None]; Q = Q * (1 - m) + np.stack([gaussian_filter1d(Q[:, j], 2.5, mode='wrap') for j in (0, 1)], 1) * m
for _ in range(4): Q, d = passo(Q, DS)
N = len(Q); T = np.roll(Q, -1, 0) - np.roll(Q, 1, 0); T /= np.linalg.norm(T, axis=1)[:, None]; NR = np.stack([-T[:, 1], T[:, 0]], 1)
s = np.arange(N) * DS; L = N * DS; eixo = LineString(np.r_[Q, Q[:1]]); h = np.unwrap(np.arctan2(T[:, 1], T[:, 0])); K = np.gradient(h) / DS
print('N', N, 'volta', round(N * d), 'm; passo', round(d, 4), 'raio mínimo', round(1 / np.abs(K[5:-5]).max(), 1))
em = lambda x, y: int(np.hypot(Q[:, 0] - x, Q[:, 1] - y).argmin()) * DS
# ---------- prédios: todos os que se veem de cima, com a altura do mapa ou do satélite ----------
H = np.load(f'{S}/ob/alturas.npy')
O = [o for o in json.load(open(f'{S}/bldG.json')) if Q[:, 0].min() - 420 < o['p'][0][0] < Q[:, 0].max() + 420 and Q[:, 1].min() - 420 < o['p'][0][1] < Q[:, 1].max() + 420]
G = [Polygon(o['p']).buffer(0) for o in O]; ok = [i for i, g in enumerate(G) if not g.is_empty and g.area >= 20]
cs = [G[i].representative_point() for i in ok]; ee, nn = tf('EPSG:4326', 'EPSG:32722', [LON + c.x / MX for c in cs], [LAT - c.y / MY for c in cs])
PR = []; cont = dict(mapa=0, satelite=0, padrao=0)
for k, i in enumerate(ok):
    o = O[i]; g = G[i]; a, b = o['p'][0]; ii = int((6740439.38 + 8300 - nn[k]) / 4); jj = int((ee[k] - (406427.76 - 6300)) / 4); r = max(1, int(math.sqrt(g.area) / 9)); w = H[max(0, ii - r):ii + r + 1, max(0, jj - r):jj + r + 1]; m = float(np.percentile(w, 80)) if w.size else 0
    real = o['h'] or o['f'] * 3
    if real > 4: z = real; cont['mapa'] += 1
    elif m > 3: z = max(3.4, m * .92 - .3); cont['satelite'] += 1
    else: z = 3.5 + (int(abs(a * 7 + b * 13)) % 10) * .09; cont['padrao'] += 1
    if g.area < 60: z = min(z, 4)
    if abs(a + 109.7) < 1 and abs(b + 1639.5) < 1: z = 130   # torre São Cristóvão: 130 m e 38 andares (Skyscraper Center); o mapa diz 150
    PR.append((z, o['n'], g))
tr = STRtree([p[2] for p in PR]); print('prédios na área', len(PR), cont)
# ---------- chão: relevo do satélite, bem alisado (a pista não toca nele) ----------
amostra = lambda f, o: map_coordinates(np.load(f'{S}/{f}'), [(Q[:, 1] + o) / 20, (Q[:, 0] + o) / 20], order=1).astype(float)
e = amostra('solo.npy', 8300) * .6 + (amostra('dem.npy', 9000) - 45.4) * .4; e = gaussian_filter1d(e, 30, mode='wrap')
# ---------- altura da pista sobre o chão ----------
# prédio mais alto embaixo de cada ponto (faixa de 11 m para cada lado): a pista passa pelo menos 7 m acima dele
teto = np.zeros(N)
for i in range(N):
    c = Point(Q[i]).buffer(11.5)
    for j in tr.query(c):
        if PR[j][2].intersects(c): teto[i] = max(teto[i], PR[j][0])
ia = np.array([em(a, b) for a, b, _ in WPA], float); ia[0] = 0; assert (np.diff(ia) > 0).all(), ia
alvo = np.interp(s, np.r_[ia, L], np.r_[[c for _, _, c in WPA], WPA[0][2]]); alvo = gaussian_filter1d(alvo, 18, mode='wrap')
z0 = gaussian_filter1d(e, 55, mode='wrap') + alvo; duro = e + teto + 6.5          # daqui a pista não desce: 6,5 m acima do prédio que estiver embaixo
falta = np.clip(maximum_filter1d(duro, 7, mode='wrap') - z0, 0, None)
z = z0 + gaussian_filter1d(maximum_filter1d(falta, 45, mode='wrap'), 11, mode='wrap') * 1.06
for k in range(3000):   # alisa só onde a rampa passa de 12,5% ou a lombada é seca demais
    g = (np.roll(z, -1) - z) / DS; c = np.abs(np.roll(g, -1) - g) / DS; ruim = (np.abs(g) > .125) | (c > .005)
    if not ruim.any(): break
    m = np.clip(gaussian_filter1d(ruim.astype(float), 5, mode='wrap') * 4, 0, 1); z = z * (1 - m) + gaussian_filter1d(z, 4, mode='wrap') * m
else: print('AVISO: a rampa não fechou', np.abs(g).max(), c.max())
print('passadas', k)
# rampas dos saltos (INVENTADAS): só em reta longa, com pelo menos 120 m de reta depois, para o kart pousar alinhado. Rampa de 16 m que sobe 1,1 m e cai em 6 m.
SALTOS = [1420, 2560, 4950, 5500]
VAO = [4676, 4740]   # aqui a pista não existe: rampa que sobe 4,6 m em 56 m, 64 m de vão e a pista continua mais embaixo (INVENTADO)
def lomba(s0, h=1.1, sobe=16, cai=6):
    dd = (s - s0 + N * DS / 2) % (N * DS) - N * DS / 2; u = np.clip(1 + dd / sobe, 0, 1) * (dd <= 0) + np.clip(1 - dd / cai, 0, 1) * (dd > 0); return h * u * u * (3 - 2 * u)
for s0 in SALTOS: z = z + lomba(s0)
z = z + lomba(VAO[0], 4.6, 56, VAO[1] - VAO[0] - 8)
alt = z - e; g = (np.roll(z, -1) - z) / DS
print('altura sobre o chão', alt.min().round(1), alt.max().round(1), 'rampa máx %', (np.abs(g).max() * 100).round(1), 'sobe na volta', np.clip(np.diff(z), 0, None).sum().round(), 'folga mín. sobre prédio', (alt - teto).min().round(1))
# ---------- pista: estreita, com guarda-corpo de vidro rente ao asfalto; mais larga na largada ----------
hw = np.full(N, 5.6); ds0 = np.minimum(s, L - s); hw += 1.6 * np.clip(1 - ds0 / 90, 0, 1)
hw = gaussian_filter1d(hw, 4, mode='wrap'); W = hw + .55
# inclinação das curvas (graus, positivo = curva para a direita), só para o desenho e a câmera
bank = gaussian_filter1d(np.clip(K * 900, -13, 13), 9, mode='wrap')
# ---------- prédios em 3D (b3) e marcos ----------
# nomes: o mapa traz o nome real das lojas; no jogo vale o nome fictício da tabela de marcas (regras/REGRAS-GERAIS.md).
# A chave é o resumo (sha256) do nome real em minúsculas, para a lista não ficar escrita aqui. '' = marca nova, ainda sem nome aprovado: fica sem letreiro.
import hashlib
FIC = {"32aa8e3a2c0c8f86": "Sul Mania", "d3565d297d476f10": "Banco Brasileiro", "eb86a781b46a0978": "Banrivale", "064d1e677b995c1f": "Gradesco", "0c88a6c50bdd5aa6": "Brincalar Lajeado", "6978e85eac6544f4": "Cofre", "14aaf73d05ea98a1": "CEAT", "2468a0df2e4ffe46": "Costeira", "12af27e00f3e57b2": "Desconto", "faa05e7e1024bcd2": "Valeiro Concha Select", "6d66f1601036d5c4": "Farmácia São Pedro", "76fa18a6fc4294b4": "Fruti", "7e4028079d4639a9": "GP Pneus", "83d140d15e28e86c": "Galeria Aurora Center", "4bb9dac704c9e9f8": "Girafitas", "aa9fafc0efa2a7ae": "Hotel Mariano", "3c71da1cd8b46f7d": "Riundai Convesa", "fed46254f99f1969": "Imex", "5ffd9e2e953ad192": "M.N. SPHR", "e85dee2c8c7ac031": "Frederico", "8344b2f5ef4ad1d9": "Lojas Decker", "1a1d41c59869e787": "Lojas Benito filial Lajeado III", "01bd4ed5903d9ebd": "Lojas Colibri", "1802c3868225fc22": "Lojas GZK", "3fb9b27fde83a883": "Lebis", "fe596ce33ccc2b1c": "Lial 300", "83b76b97d4892388": "Marretão", "8128aa9710e45fcb": "MecRonalds", "2a37724f79418ba4": "Teu Escritório Gourmet", "f642265ca90b0b34": "O Perfumário", "842468f25752f0d5": "Panval", "b7f124ddfb54570c": "Posto Valeiro", "a14259045e755e0e": "Posto Fascínio", "a4e6669057ae5742": "Posto Giovanetti", "aae3592c5a6a7ce3": "Quisiera Café", "8681dc7af0ff8e9c": "Saborido Restaurante", "9be7b9e01e1d37ec": "Secobre", "91d1699885940621": "SeuCredito", "395cc657f0bcc361": "São Pedro", "e3b1b2338fbde7f4": "Tio Élio", "64e417c5ec34460e": "Tubétimo", "003939df30bb9263": "Univida", "73d9412e96d9cf5f": "Nona Faz Cuca", "a28d08420669f58d": "Juca Pneus", "a3ecbfea83baf70c": "am-pm Express", "cfce71f8f9eb53d0": "Lojas Baía", "c6def0aed5bcc41e": "Droga Praia", "e4b89f14af9aa93f": "Construtora Zagonal", "f9500f0bfcb4edfc": "Zagonal One", "85a44a37f72b62e3": "Gens Work & Shop", "828727c104471ea6": "Loja Paluno", "dfb308580c4f8fa1": "Seif Park", "975ad1e6d861f893": "Associação Rural do Vale", "03a86e79dc5914d2": "Centro de Tecnologia Avançada Bruno Borne", "7a21d9a54ca6fb7b": "Centro Profissional da Torres", "f9b39d7f1aa9f0cb": "Edifício CDV", "5a96924315990da8": "Edifício Piramidal", "bea24f70da155458": "Edifício Zafira", "3793d87bd5ca65bb": "STL Lajeado", "a66bb45e14a2d08b": "Torres da Bento"}
fic = lambda n: FIC.get(hashlib.sha256(n.lower().encode()).hexdigest()[:16], n) if n else n
B = []
for zz, n, g in PR:
    n = fic(n)
    dist = g.distance(eixo)
    if dist > 430: continue
    q = g.simplify(.5 if dist < 115 else 1.2)
    if q.geom_type != 'Polygon' or q.area < 18: continue
    B.append((round(zz, 1), n, q, dist))
print('prédios em 3D', len(B), 'a menos de 120 m', sum(1 for b in B if b[3] < 120), 'mais alto', max(b[0] for b in B))
x0, x1, y0, y1 = Q[:, 0].min() - 360, Q[:, 0].max() + 360, Q[:, 1].min() - 360, Q[:, 1].max() + 360
R = json.load(open(f'{S}/roadsG.json')); roads = []
for c, n, q, _ in R:
    if c in ('footway', 'path', 'steps', 'cycleway', 'track', 'pedestrian') or c is None or len(q) < 2: continue
    ln = LineString(q)
    if ln.distance(eixo) < (430 if c != 'service' else 200): roads.append([c, n, [round(v, 1) for p in q for v in p]])
agua = []; cx = box(x0 - 500, y0 - 300, x1 + 700, y1 + 900)
for o in json.load(open(f'{S}/water.json')):
    ge = o['geometry']
    if ge['type'] not in ('Polygon', 'MultiPolygon'): continue
    for pl in ([ge['coordinates']] if ge['type'] == 'Polygon' else ge['coordinates']):
        q = Polygon([((a - LON) * MX, (LAT - b) * MY) for a, b, *_ in pl[0]]).buffer(0)
        if q.is_empty or q.distance(eixo) > 900: continue
        q = q.intersection(cx).simplify(1.5)
        for r in getattr(q, 'geoms', [q]):
            if r.geom_type == 'Polygon' and r.area > 60: agua.append([round(v, 1) for p in r.exterior.coords for v in p])
verde = []
for o in json.load(open(f'{S}/land_use.json')):
    ge = o['geometry']
    if ge['type'] != 'Polygon' or o.get('class') not in ('park', 'grass', 'pitch', 'forest', 'wood', 'plaza', 'recreation_ground', 'cemetery', 'garden', 'playground'): continue
    q = Polygon([((a - LON) * MX, (LAT - b) * MY) for a, b, *_ in ge['coordinates'][0]]).buffer(0)
    if q.is_empty or q.distance(eixo) > 420 or q.geom_type != 'Polygon': continue
    verde.append([o.get('class'), [round(v, 1) for p in q.simplify(1).exterior.coords for v in p]])
print('águas', len(agua), 'ruas', len(roads), 'áreas verdes', len(verde))
D = {'lm': [], 'box': [round(x0), round(x1), round(y0), round(y1)], 'roads': roads, 'blds': [],
     'tk': [[round(float(Q[i, 0]), 2), round(float(Q[i, 1]), 2), round(float(hw[i]), 2), round(float(W[i]), 2), round(float(W[i]), 2), 4, 4] for i in range(N)],
     'b3': [[zz, '', n, [round(v, 1) for c in list(q.exterior.coords)[:-1] for v in c]] for zz, n, q, dd in B if dd < 115], 'far': [], 's0': 0, 'water': agua, 'br': [], 'elv': [round(float(v), 2) for v in e],
     'alt': [round(float(v), 2) for v in alt], 'verde': verde}
json.dump(D, open('data23.json', 'w'), separators=(',', ':'), ensure_ascii=False)
AN = dict(matriz=em(256, 600), rio=em(262, 948), rioF=em(-215, 968), dick=em(-392, 600), dickF=em(-548, 128), pasq=em(-226, -500), trevo=em(-150, -1040), trevoF=em(-228, -1440), lyall=em(-214, -1596), lyallF=em(48, -1482), br=em(326, -1152), eng=em(392, -584), engF=em(268, -300), centro=em(192, -172), julio=em(150, 84))
C = dict(AN, saltos=SALTOS, vao=VAO, L=L, zmin=round(float(z.min()), 1), zmax=round(float(z.max()), 1), alt=[round(v * 10) for v in np.interp(np.arange(0, L, 4), s, alt).tolist()], relevo=[round(v * 10) for v in np.interp(np.arange(0, L, 4), s, e).tolist()])
json.dump(C, open('circuitos/23-lajeado-do-alto/circuito.json', 'w'), separators=(',', ':')); print({k: v for k, v in C.items() if k not in ('relevo', 'bank', 'alt')})
json.dump(Q.round(1).tolist(), open('/tmp/q23.json', 'w')); json.dump(dict(s=s.tolist(), alt=alt.tolist(), teto=teto.tolist(), e=e.tolist()), open('/tmp/p23.json', 'w'))
