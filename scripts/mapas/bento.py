# Rua Bento Rosa, do fundo da Havan até a Rua da Amizade: mata nativa, poucas construções, casas simples.
# python3 scripts/mapas/bento.py <pasta dos dados>   ->  horizonte/bento.json (o mesmo para qualquer pista e nos dois sentidos: tudo em coordenada da cidade)
# Posição e contorno das casas: Overture/OSM. O que há em cada ponto (mata, capim, muro, galpão, casa de madeira) foi visto por Jader na rua
# (15 imagens, 30 dez 2026) e está nas listas LADO e CASA; nada foi copiado das imagens. Fora desses pontos a mata e as cores são inventadas.
# Quem cria pista por aqui: from bento import tira_casas, baixa   (as casas do corredor saem do dataN.json e quem as desenha é bento.js)
import sys, os, json, math, random
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import substring
from shapely.strtree import STRtree
AQUI = os.path.dirname(os.path.abspath(__file__))
# eixo da rua, da BR-386 para o norte; no fim, os primeiros metros da Rua da Amizade
EIXO = [(1250, 435), (1318, 411), (1362, 401), (1411, 385), (1438, 367), (1511, 317), (1530, 300), (1648, 165), (1689, 117), (1735, 63), (1767, 16), (1811, -63), (1868, -156), (1935, -269), (1961, -317), (1981, -367), (1988, -402), (1987, -420), (1969, -511), (1961, -535), (1941, -571), (1928, -612), (1924, -630), (1933, -656), (1957, -696), (1977, -722), (2015, -759), (2044, -785), (2083, -809), (2097, -822), (2136, -865), (2145, -876), (2190, -926), (2200, -942), (2207, -972), (2205, -1020), (2203, -1070), (2194, -1143), (2174, -1219), (2191, -1281), (2199, -1325), (2195, -1378), (2179, -1546), (2161, -1615), (2164, -1660), (2188, -1748), (2181, -1802), (2162, -1895), (2162, -1974), (2184, -2084), (2205, -2196), (2202, -2247), (2182, -2356)]
AMIZADE = [(2182, -2356), (2225, -2356), (2259, -2360), (2338, -2352), (2517, -2332)]
E = LineString(EIXO); A = LineString(AMIZADE); LARGO = 75
CAMPUS = Polygon([(1305, -1803), (2125, -1803), (2140, -1420), (2130, -1060), (1305, -1060)])  # Univates e Tecnovates ficam como estão
def no_corredor(p): return p.centroid.x > 1262 and (E.distance(p) < LARGO or A.distance(p) < LARGO) and (E.distance(p) < 45 or not CAMPUS.contains(p.centroid))
def baixa(p, z):  # atrás do corredor também não há prédio: a altura do satélite ali é copa de árvore
    c = p.centroid; return min(z, 6.4) if c.x > 1262 and min(E.distance(c), A.distance(c)) < 200 and not CAMPUS.contains(c) else z
def tira_casas(B, poli=lambda b: b[3]): return [b for b in B if not no_corredor(poli(b))]
def contornos():  # para horizontes.py e ruas.py não porem outra casa ou árvore no mesmo lugar
    f = os.path.join(AQUI, '../../horizonte/bento.json'); o = []
    if os.path.exists(f):
        for c in json.load(open(f))['casas']:
            x, y, a, b, r = c[:5]; u, v = (math.cos(r), math.sin(r)), (-math.sin(r), math.cos(r)); o.append(Polygon([(x + u[0] * a * i + v[0] * b * j, y + u[1] * a * i + v[1] * b * j) for i, j in ((1, 1), (-1, 1), (-1, -1), (1, -1))]))
    return o
# casas vistas nas imagens: (centro aproximado) -> tipo e cor da parede
CASA = {(1931, -312): ('galpao', '#e9ebe8'), (1921, -296): ('galpao', '#e9ebe8'), (2082, -773): ('galpao', '#1f4a3d'), (2111, -798): ('varanda', '#ece9df'), (2121, -814): ('varanda', '#e6e2d4'), (2052, -813): ('casa', '#ecebe4'), (2077, -856): ('sobrado', '#dfe6ea'),
        (2031, -820): ('casa', '#4f9a86'), (2184, -943): ('madeira', '#e4e8e6'), (2219, -928): ('casa', '#eceeed'), (2217, -943): ('casa', '#4f8f9e'), (1932, -696): ('casa', '#e8ddb8'), (1941, -702): ('casa', '#eae0c2'), (1914, -694): ('casa', '#ddd3b4'), (1602, 245): ('container', '#e4e6e6'), (1620, 216): ('container', '#dfe2e2'), (2151, -2414): ('casa', '#dcd0a6')}
CORES = ['#ece8dc', '#e3d8b8', '#d9c9a4', '#e9e6e0', '#cfd8d2', '#d8b89a', '#c9d3c4', '#b98f6a', '#e7dcc6']
# (m do começo, m do fim, lado interno, lado do rio): densidade da mata 0..1 e beira ('mato' capim alto, 'mata', 'gramado', 'patio')
def em(x, y): return E.project(Point(x, y))
LADO = [(0, em(1555, 270), (.45, 'mato'), (.6, 'mata')), (em(1555, 270), em(1660, 150), (.1, 'patio'), (.1, 'patio')), (em(1660, 150), em(1811, -63), (.22, 'mato'), (.12, 'mato')), (em(1811, -63), em(1950, -300), (.6, 'mata'), (1, 'mata')),
        (em(1950, -300), em(1925, -620), (1, 'mata'), (1, 'mata')), (em(1925, -620), em(1960, -700), (.35, 'gramado'), (1, 'mata')), (em(1960, -700), em(2044, -785), (.95, 'mata'), (.95, 'mata')), (em(2044, -785), em(2060, -797), (.9, 'mata'), (.2, 'gramado')),
        (em(2060, -797), em(2140, -870), (.08, 'mato'), (.25, 'gramado')), (em(2140, -870), em(2190, -926), (.45, 'gramado'), (.4, 'mato')), (em(2190, -926), em(2205, -1020), (.35, 'gramado'), (.45, 'gramado')), (em(2205, -1020), em(2174, -1219), (.7, 'mata'), (.95, 'mata')),
        (em(2174, -1219), em(2179, -1546), (.12, 'mato'), (.85, 'mata')), (em(2179, -1546), em(2184, -1790), (.4, 'gramado'), (.6, 'mata')), (em(2184, -1790), em(2162, -1929), (.8, 'gramado'), (.3, 'gramado')), (em(2162, -1929), em(2203, -2190), (.45, 'mato'), (.75, 'mata')),
        (em(2203, -2190), em(2200, -2262), (.05, 'mato'), (1, 'mata')), (em(2200, -2262), E.length, (.85, 'mata'), (1, 'mata'))]
if __name__ == '__main__':
    S = sys.argv[1]; rnd = random.Random(1195); casas = []; pol = []; ruas = []
    for c, n, q, _ in json.load(open(f'{S}/roadsG.json')):
        if c not in ('footway', 'path', 'steps', 'cycleway', 'track', None) and len(q) > 1 and LineString(q).distance(E) < 90: ruas.append(LineString(q).buffer(5.5 if c != 'service' else 3.2))
    for o in json.load(open(f'{S}/bldG.json')):
        p = Polygon(o['p']).buffer(0)
        if p.is_empty or p.area < 24 or not no_corredor(p) or min(E.distance(p), A.distance(p)) < 5.5: continue
        r = p.minimum_rotated_rectangle; e = list(r.exterior.coords); k = math.sqrt(p.area / r.area); u, v = math.dist(e[0], e[1]), math.dist(e[1], e[2]); t = math.atan2(e[1][1] - e[0][1], e[1][0] - e[0][0])
        if v > u: u, v, t = v, u, t + math.pi / 2
        c = p.centroid; m = min(CASA, key=lambda q: math.dist(q, (c.x, c.y))); area = u * v * k * k; g = random.Random(round(c.x) * 7919 + round(c.y))
        if math.dist(m, (c.x, c.y)) < 5: tp, cor = CASA[m]
        elif area >= 330: tp, cor = 'galpao', g.choice(['#d9dbd6', '#cfd3cf', '#c4c9c6', '#dcd8cc'])
        elif area < 45: tp, cor = 'rancho', g.choice(['#8a6a48', '#a08058', '#b9b2a2'])
        else: tp, cor = g.choice(['casa', 'casa', 'casa', 'varanda', 'varanda', 'madeira', 'sobrado' if area > 110 else 'casa']), g.choice(CORES)
        h = {'galpao': 4.6, 'rancho': 2.5, 'container': 2.7, 'sobrado': 5.4, 'madeira': 2.9}.get(tp, 3.0)
        casas.append([round(c.x, 1), round(c.y, 1), round(u * k / 2, 1), round(v * k / 2, 1), round(t, 3), h, tp, cor]); pol.append(p.buffer(1.5))
    TR = STRtree(pol + ruas); arv = []; ch = []
    def livre(x, y, r):
        q = Point(x, y)
        return not len(TR.query(q.buffer(r), 'intersects'))
    rio = [Polygon([((a - -51.965) * 111320 * math.cos(math.radians(29.462)), (-29.462 - b) * 110540) for a, b, *_ in pl[0]]).buffer(2) for o in json.load(open(f'{S}/water.json')) for pl in ([o['geometry']['coordinates']] if o['geometry']['type'] == 'Polygon' else o['geometry']['coordinates'] if o['geometry']['type'] == 'MultiPolygon' else [])]; RT = STRtree(rio)
    def poe(l, s, d, k, t, folga=1.2):
        s = max(.5, min(l.length - .5, s)); a, b = l.interpolate(s - .5), l.interpolate(s + .5); ux, uy = b.x - a.x, b.y - a.y; x, y = (a.x + b.x) / 2 - uy * d, (a.y + b.y) / 2 + ux * d  # d > 0: direita de quem vai para o norte, o lado do rio
        if min(E.distance(Point(x, y)), A.distance(Point(x, y))) < abs(d) - 1.5 or not livre(x, y, folga) or len(RT.query(Point(x, y), 'intersects')): return
        (arv if t < 4 else ch).append([round(x, 1), round(y, 1), t, round(k, 2)])
    # t: 0 larga, 1 redonda, 2 alta, 3 jerivá | 4 moita de beira, 5 capim alto, 6 flor
    def lado(l, s0, s1, sd, dens, beira):
        s = s0
        while s < s1:
            for f in range(5):  # cinco fileiras: a da frente mais baixa, fechando a vista por baixo da copa
                if rnd.random() < dens * (.8 if f else .62): poe(l, s + rnd.uniform(-2.6, 2.6), sd * (11.5 + f * 6.5 + rnd.uniform(-1.8, 1.8)), rnd.uniform(1.5, 2.2) + f * .12, rnd.choice([0, 0, 1, 1, 1, 2, 2]) if rnd.random() > .05 else 3, 2.4)
            s += 6.2
        s = s0; mata = beira == 'mata'
        while mata and s < s1:  # sub-bosque: fecha a vista entre os troncos
            for d in (15, 21, 28): poe(l, s + rnd.uniform(-2, 2), sd * (d + rnd.uniform(-2.5, 2.5)), rnd.uniform(1.9, 3), 4)
            s += 4.4
        s = s0
        while s < s1:
            if beira == 'patio': break
            if mata or rnd.random() < .34:
                for d in ((9.2, 11.4) if mata else (12.5,)): poe(l, s + rnd.uniform(-1, 1), sd * (d + rnd.uniform(-.7, .9)), rnd.uniform(1.5, 2.5) if mata else rnd.uniform(1, 1.7), 4)
            if beira != 'gramado':
                for d in ((8.4,) if mata else (8.6, 10.2, 12.4, 15)): poe(l, s + rnd.uniform(-1.2, 1.2), sd * (d + rnd.uniform(-.5, .6)), rnd.uniform(1, 1.6) if mata else rnd.uniform(1.4, 2.3), 5, .4)
            s += 2.7
    for s0, s1, dentro, fora in LADO: lado(E, s0, s1, -1, *dentro); lado(E, s0, s1, 1, *fora)
    lado(A, 8, 72, -1, 1, 'mata'); lado(A, 72, A.length, -1, .4, 'gramado'); lado(A, 5, A.length, 1, .5, 'mato')
    # peças soltas, vistas nas imagens: [tipo, x, y, direção do norte da rua, ...]
    def p(s, d):
        a, b = E.interpolate(s - .5), E.interpolate(s + .5); ux, uy = b.x - a.x, b.y - a.y; return [round((a.x + b.x) / 2 - uy * d, 1), round((a.y + b.y) / 2 + ux * d, 1), round(math.atan2(uy, ux), 3)]
    y0 = em(1595, 227); pecas = [['areia', *p(y0 + a, d), k] for a, d, k in ((22, -17, 3.2), (31, -19, 3.8), (39, -16, 2.6), (48, -20, 3.4), (57, -16, 2.2))] + [['carregadeira', *p(y0 + 8, -13)], ['cacamba', *p(y0 + 26, 13)], ['cacamba', *p(y0 + 6, 17)], ['container', *p(y0 + 33, 15.5)], ['container', *p(y0 + 41, 16)], ['tenda', *p(y0 + 33, 30)]]
    pecas += [['muro', *p(em(2174, -1838) + i * 6, -9.2), '#b9a08a', 1.7] for i in range(9)] + [['muro', *p(em(1946, -673) - 22 + i * 6, -9), '#b4623a', 1.0] for i in range(6)]
    pecas += [['barranco', *p(em(2150, -882) + i * 5, 10.2)] for i in range(8)] + [['torre', *p(em(2154, -885) + 42, -27)]]
    pecas += [['pilares', *p(em(2095, -821) - 14, 9.6)], ['pilares', *p(em(2075, -804) + 12, 9.6)]] + [['grade', *p(em(2044, -785) + 12 + i * 5, 9.4)] for i in range(8)] + [['grade', *p(em(2075, -804) - 8 + i * 5, -9.6)] for i in range(2)]
    pecas += [['cerca', *p(em(2085, -811) + i * 5, -9.4)] for i in range(10)] + [['lixeira', *p(em(2193, -930) + 3, 9.3)]]
    json.dump({'eixo': [[round(v, 1) for v in q] for q in EIXO + AMIZADE[1:]], 'casas': casas, 'arvores': arv, 'chao': ch, 'pecas': pecas}, open(os.path.join(AQUI, '../../horizonte/bento.json'), 'w'), separators=(',', ':'))
    print('comprimento', round(E.length), 'casas', len(casas), 'árvores', len(arv), 'moitas e capim', len(ch), 'peças', len(pecas), os.path.getsize(os.path.join(AQUI, '../../horizonte/bento.json')) // 1024, 'KB')
