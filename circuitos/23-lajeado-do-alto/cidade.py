# A cidade viva embaixo da pista aérea (pista 23): ruas sem corte, calçadas, lotes, parques, rede do trânsito e calçadas das pessoas.
# Uso: python3 circuitos/23-lajeado-do-alto/cidade.py <pasta de dados> <pasta de rascunho> [número da pista, 23 se faltar]
#   grava <rascunho>/pinta.json (o que pinta.js desenha nas folhas do chão) e horizonte/vida23.json (trânsito, pessoas, árvores, viaduto)
# Dados: OpenStreetMap/Overture (segment, land_use, infrastructure, water), ESA WorldCover (mata) e os prédios da própria pista.
import sys, json, math, random, zlib, base64, collections, numpy as np, shapely
from shapely.geometry import Point, LineString, Polygon, MultiPolygon, box, shape
from shapely.ops import unary_union, linemerge, voronoi_diagram, substring
from shapely.strtree import STRtree
S, OUT = sys.argv[1], sys.argv[2]; NP = sys.argv[3] if len(sys.argv) > 3 else '23';  # NP: número da pista (a 26, Lajeado 2075, usa a mesma cidade com outro traçado)
MX = 111320 * math.cos(math.radians(29.462)); MY = 110540; rnd = random.Random(23)
M = lambda a, b: ((a + 51.965) * MX, -(b + 29.462) * MY)
REG = (-1536, -2560, 1280, 2048); RG = box(*REG); TS = 256  # região do chão novo; folhas de 256 m
D = json.load(open(f'data{NP}.json')); TK = [(r[0], r[1]) for r in D['tk']]; eixo = LineString(TK + TK[:1]); shapely.prepare(eixo)
pol = lambda g: [q for q in (g.geoms if hasattr(g, 'geoms') else [g]) if q.geom_type == 'Polygon' and q.area > .5]
def geo(o):
    g = o['geometry']; f = lambda c: [M(*q[:2]) for q in c]
    if g['type'] == 'Point': return Point(M(*g['coordinates'][:2]))
    if g['type'] == 'LineString': return LineString(f(g['coordinates']))
    if g['type'] == 'MultiLineString': return unary_union([LineString(f(c)) for c in g['coordinates']])
    if g['type'] == 'Polygon': return Polygon(f(g['coordinates'][0]), [f(c) for c in g['coordinates'][1:]]).buffer(0)
    if g['type'] == 'MultiPolygon': return unary_union([Polygon(f(p[0]), [f(c) for c in p[1:]]).buffer(0) for p in g['coordinates']])
    return Point(1e6, 1e6)
# ---------- ruas ----------
VIA = {'trunk', 'primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street', 'service', 'unknown'}; PE = {'footway', 'path', 'pedestrian', 'steps', 'cycleway', 'track'}
LARG = {'trunk': (10.6, 14), 'primary': (8.6, 12), 'secondary': (8.6, 12), 'tertiary': (8.2, 10.4), 'residential': (7.6, 8.4), 'unclassified': (7.4, 8.4), 'living_street': (6, 6.4), 'service': (4.4, 5.2), 'unknown': (4.4, 5.2)}
bruto = []; trilha = []; visto = set()
for s in json.load(open(f'{S}/segment.json')):
    if s['geometry']['type'] != 'LineString': continue
    g = geo(s)
    if not g.intersects(RG) or g.length < 1: continue
    k = tuple((round(x, 1), round(y, 1)) for x, y in g.coords); k = min(k, k[::-1])
    if k in visto: continue
    visto.add(k); c = s['class']
    if c in PE: trilha.append((c, g)); continue
    if c not in VIA: continue
    mao = 0
    for r in s['access_restrictions'] or []:
        w = r.get('when') or {}
        if r['access_type'] == 'denied' and w.get('heading') and not w.get('mode') and not w.get('using'): mao = 1 if w['heading'] == 'backward' else -1
    co = list(g.coords); co = co[::-1] if mao < 0 else co
    fl = [v for r in s['road_flags'] or [] if 'is_bridge' in r['values'] for v in [r['between'] or [0, 1]]]
    bruto.append([c, (s['names'] or {}).get('primary') or '', co, abs(mao), fl])
# ponta solta a menos de 9 m de outra rua: encosta nela (é o que deixava rua acabando no nada)
key = lambda p: (round(p[0], 1), round(p[1], 1)); uso = collections.Counter(key(p) for b in bruto for p in b[2]); L = [LineString(b[2]) for b in bruto]; T = STRtree(L); colou = 0
for i, b in enumerate(bruto):
    for e in (0, -1):
        p = b[2][e]
        if uso[key(p)] > 1: continue
        m = None
        for j in T.query(Point(p).buffer(9)):
            if j == i: continue
            d = L[j].distance(Point(p))
            if d < 9 and (m is None or d < m[0]): m = (d, j)
        if m and m[0] > .05:
            j = m[1]; t = L[j].project(Point(p)); q = L[j].interpolate(t); q = (q.x, q.y); near = min(bruto[j][2], key=lambda a: math.dist(a, q))
            if math.dist(near, q) < 4: q = near
            else:
                ac = 0; cj = bruto[j][2]
                for n in range(len(cj) - 1):
                    l = math.dist(cj[n], cj[n + 1])
                    if ac + l >= t: cj.insert(n + 1, q); break
                    ac += l
                L[j] = LineString(cj)
            b[2] = [q] + b[2] if e == 0 else b[2] + [q]; L[i] = LineString(b[2]); colou += 1
uso = collections.Counter(key(p) for b in bruto for p in b[2])
# corta em todos os cruzamentos: cada aresta vai de um nó a outro
ar = []
for c, n, co, mao, fl in bruto:
    l = LineString(co).length; i0 = 0; ac = [0]
    for a, b in zip(co, co[1:]): ac.append(ac[-1] + math.dist(a, b))
    for i in range(1, len(co)):
        if i == len(co) - 1 or uso[key(co[i])] > 1:
            pt = any(f[0] * l < ac[i] - 1 and f[1] * l > ac[i0] + 1 for f in fl); q = co[i0:i + 1]
            if ac[i] - ac[i0] > .5: ar.append(dict(c=c, n=n, p=q, mao=mao, fl=[(max(f[0] * l, ac[i0]) - ac[i0], min(f[1] * l, ac[i]) - ac[i0]) for f in fl] if pt else []))
            i0 = i
# nó de passagem (só duas arestas da mesma rua): junta, para a curva sair lisa
def junta():
    inc = collections.defaultdict(list)
    for a in ar:
        if a: inc[key(a['p'][0])].append((a, 0)); inc[key(a['p'][-1])].append((a, 1))
    n = 0; morto = set()
    for k, v in inc.items():
        if len(v) != 2: continue
        (a, ea), (b, eb) = v
        if a is b or id(a) in morto or id(b) in morto or a['c'] != b['c'] or a['mao'] != b['mao']: continue
        if a['mao']:
            if ea == eb: continue
            if ea == 0: a, b = b, a
            p = a['p'] + b['p'][1:]; la = LineString(a['p']).length; fl = a['fl'] + [(u + la, w + la) for u, w in b['fl']]
        else:
            pa = a['p'] if ea else a['p'][::-1]; pb = b['p'] if eb == 0 else b['p'][::-1]; p = pa + pb[1:]; la = LineString(a['p']).length; lb = LineString(b['p']).length
            fl = [(u, w) if ea else (la - w, la - u) for u, w in a['fl']] + [(u + la, w + la) if eb == 0 else (la + lb - w, la + lb - u) for u, w in b['fl']]
        a['p'] = p; a['fl'] = fl; a['n'] = a['n'] or b['n']; morto.add(id(a)); morto.add(id(b)); ar[next(i for i, q in enumerate(ar) if q is b)] = None; n += 1
    ar[:] = [a for a in ar if a]; return n
while junta(): pass
def lisa(p, k=2):  # arredonda os cantos sem mexer nas pontas (Chaikin com recuo limitado a 9 m)
    for _ in range(k):
        o = [p[0]]
        for i in range(1, len(p) - 1):
            a, b, c = p[i - 1], p[i], p[i + 1]; la, lc = math.dist(a, b), math.dist(b, c); ra, rc = min(.28, 9 / max(la, .1)), min(.28, 9 / max(lc, .1))
            o += [(b[0] + (a[0] - b[0]) * ra, b[1] + (a[1] - b[1]) * ra), (b[0] + (c[0] - b[0]) * rc, b[1] + (c[1] - b[1]) * rc)]
        p = o + [p[-1]]
    return p
for a in ar:
    a['l0'] = LineString(a['p']).length; a['p'] = lisa(a['p'], 2 if len(a['p']) < 60 else 1); a['g'] = LineString(a['p']).simplify(.08); a['p'] = list(a['g'].coords); a['w'] = LARG[a['c']][0 if a['mao'] else 1]; a['len'] = a['g'].length
no = {}; NO = []
def nid(p):
    k = key(p)
    if k not in no: no[k] = len(NO); NO.append([p[0], p[1], []])
    return no[k]
for i, a in enumerate(ar): a['a'], a['b'] = nid(a['p'][0]), nid(a['p'][-1]); NO[a['a']][2].append(i); NO[a['b']][2].append(i)
# rua estreita demais para o lugar: se o prédio desenhado entra no asfalto, a rua afina um pouco
prd = [Polygon(list(zip(v[::2], v[1::2]))).buffer(0) for v in [b[1] for b in D['blds']] + [b[3] for b in D['b3']] if len(v) >= 6]; prd = [q for q in prd if not q.is_empty and q.area > 6]
HZ = json.load(open(f'horizonte/cidade{NP}.json')); HZ = json.loads(zlib.decompress(base64.b64decode(HZ['z']))) if 'z' in HZ else HZ
TP = STRtree(prd); bb = HZ['b']
for i in range(0, len(bb), 8):
    x, y, an, w, l = bb[i:i + 5]
    if not (REG[0] < x < REG[2] and REG[1] < y < REG[3]): continue
    c, s = math.cos(an), math.sin(an); q = Polygon([(x + u * w / 2 * c - v * l / 2 * s, y + u * w / 2 * s + v * l / 2 * c) for u, v in((-1, -1), (1, -1), (1, 1), (-1, 1))])
    if not len(TP.query(Point(x, y).buffer(2), 'intersects')): prd.append(q)
TP = STRtree(prd); print('prédios', len(prd), 'arestas', len(ar), 'nós', len(NO), 'pontas coladas', colou)
URB = {'primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street'}
faixa = lambda a, e=0: a['g'].buffer(a['w'] / 2 + e, cap_style=1, join_style=1, quad_segs=6)
asf0 = unary_union([faixa(a) for a in ar]); fech = asf0.buffer(4.2, quad_segs=5).buffer(-4.2, quad_segs=5)
cant = []; canto = []
for q in pol(fech.difference(asf0)):  # sobra estreita e comprida entre duas mãos = canteiro; sobra pequena de esquina = curva do meio-fio
    (cant if q.area > 38 and 2 * q.area / q.length > .7 and q.length > 34 else canto).append(q)
asf = unary_union([asf0] + [q.buffer(.05) for q in canto]); 
# ilhas pequenas dentro do asfalto: viram canteiro
quadras = RG.difference(asf); ilhas = [q for q in pol(quadras) if q.area < 260]; cant += [q for q in ilhas if not any(q.equals(c) for c in cant)]
cant = [c for q in cant for c in pol(q.buffer(-.35).buffer(.1))]; CAN = unary_union(cant) if cant else Polygon()
urb = unary_union([faixa(a, 2.7) for a in ar if a['c'] in URB]).buffer(2.5).buffer(-2.5); beira = unary_union([faixa(a, 1.3) for a in ar if a['c'] not in URB])
cal = urb.difference(asf).difference(CAN.buffer(.3)); acost = beira.difference(asf).difference(urb).difference(CAN)
br = unary_union([faixa(a) for a in ar if a['c'] == 'trunk']); verge = br.buffer(14).difference(asf).difference(cal)
viario = unary_union([asf, cal, CAN, acost]); shapely.prepare(viario); shapely.prepare(asf)
# ---------- usos do solo ----------
F = []  # [estilo, polígono]
def poe(e, g):
    for q in pol(g): F.append((e, q))
agua = []
for o in json.load(open(f'{S}/water.json')):
    g = geo(o)
    if not g.intersects(RG): continue
    if g.geom_type in('Polygon', 'MultiPolygon'): agua.append(g.intersection(RG))
    elif o['class'] in('stream', 'ditch', 'drain', 'canal'): agua.append(g.intersection(RG).buffer(1.5))
AGUA = unary_union(agua).buffer(0); LU = []; parque = []
EST = {'pitch': 'quadra', 'track': 'saibro', 'park': 'parque', 'grass': 'grama', 'cemetery': 'cemiterio', 'farmland': 'lavoura', 'farmyard': 'terra', 'school': 'patio', 'kindergarten': 'patio', 'playground': 'areia', 'recreation_ground': 'parque', 'garden': 'parque', 'flowerbed': 'flor', 'pedestrian': 'pedra', 'industrial': 'brita', 'retail': 'patio', 'commercial': 'patio', 'stadium': 'grama', 'hospital': 'patio', 'university': 'grama', 'meadow': 'grama', 'nature_reserve': 'mata', 'village_green': 'parque', 'quarry': 'terra', 'brownfield': 'terra', 'greenfield': 'terra', 'works': 'brita'}
campos = []
for o in json.load(open(f'{S}/land_use.json')):
    g = geo(o)
    if g.geom_type not in('Polygon', 'MultiPolygon') or not g.intersects(RG): continue
    e = EST.get(o['class'])
    if not e: continue
    g = g.intersection(RG); LU.append((e, g))
    if e in('parque', 'pedra'): parque.append(g)
    if e == 'quadra':
        r = g.minimum_rotated_rectangle
        if r.geom_type == 'Polygon':
            c = list(r.exterior.coords); a, b = math.dist(c[0], c[1]), math.dist(c[1], c[2]); i = 0 if a > b else 1; campos.append([r.centroid.x, r.centroid.y, math.atan2(c[i + 1][1] - c[i][1], c[i + 1][0] - c[i][0]), max(a, b), min(a, b)])
estac = []
for o in json.load(open(f'{S}/infrastructure.json')):
    if o['class'] == 'parking':
        g = geo(o)
        if g.geom_type in('Polygon', 'MultiPolygon') and g.intersects(RG): estac.append(g)
wc = np.load(f'{S}/wc.npy'); h, w = wc.shape
def solo(x, y): a = int((x / MX - 51.965 + 52.13) / .33 * w); b = int((-29.32 - (-29.462 - y / MY)) / .28 * h); return wc[min(h - 1, max(0, b)), min(w - 1, max(0, a))]
mata = []
for x in np.arange(REG[0], REG[2], 10.):
    for y in np.arange(REG[1], REG[3], 10.):
        if solo(x + 5, y + 5) == 10: mata.append(box(x, y, x + 10, y + 10))
MATA = unary_union(mata).buffer(6).buffer(-6).buffer(-3).buffer(5) if mata else Polygon(); MATA = MATA.difference(viario.buffer(1)).difference(AGUA)
PRD = unary_union(prd); MATA = MATA.difference(PRD.buffer(3))
ordem = ['lavoura', 'brita', 'patio', 'terra', 'grama', 'cemiterio', 'mata', 'parque', 'pedra', 'saibro', 'areia', 'flor', 'quadra']; LIV = AGUA
GR = unary_union([g for e, g in LU if e in('parque', 'cemiterio', 'grama', 'lavoura', 'quadra', 'pedra', 'saibro')] or [Polygon()]).buffer(0); shapely.prepare(GR)
# ---------- lotes: cada quadra repartida pelos prédios ----------
lotes = []; arv = []; piscina = []; entrada = []; muro = []; quintal = []
TIP = ['grama'] * 30 + ['piso'] * 20 + ['lajota'] * 9 + ['terra'] * 7 + ['jardim'] * 22 + ['brita'] * 5 + ['patio'] * 7
bloco = [q for q in pol(RG.difference(viario).difference(AGUA)) if q.area > 260]
for B in bloco:
    shapely.prepare(B); dentro = [prd[i] for i in TP.query(B, 'intersects')]; dentro = [q for q in dentro if B.contains(q.representative_point()) and not GR.contains(q.representative_point())]
    if not dentro: continue
    cen = [q.representative_point() for q in dentro]
    if len(cen) > 1:
        V = list(voronoi_diagram(shapely.MultiPoint(cen), envelope=B.buffer(30)).geoms); TV = STRtree(V); cel = []
        for c in cen: k = TV.query(c, 'within'); cel.append(V[k[0]] if len(k) else c.buffer(20))
    else: cel = [B]
    for q, c in zip(dentro, cel):
        R = 11 if q.area < 260 else 17 if q.area < 900 else 24
        t = c.intersection(B).intersection(q.minimum_rotated_rectangle.buffer(R, join_style=2)).difference(GR)
        t = max(pol(t), key=lambda a: a.area, default=None)
        if t is None or t.area < 30: continue
        e = rnd.choice(TIP) if q.area < 500 else rnd.choice(['patio', 'piso', 'brita', 'patio', 'grama']); lotes.append((e, t.simplify(.3))); muro.append(t.simplify(.3))
        m = q.representative_point(); k = B.exterior.interpolate(B.exterior.project(m)); 
        if k.distance(m) < 40 and e != 'patio': entrada.append(LineString([(m.x, m.y), (k.x, k.y)]).buffer(1.5, cap_style=2).intersection(t))
        liv = t.difference(q.buffer(2.2)); n = 0
        for _ in range(7):
            if liv.is_empty or liv.area < 24 or n > 2: break
            x0, y0, x1, y1 = liv.bounds; x, y = rnd.uniform(x0, x1), rnd.uniform(y0, y1)
            if not liv.contains(Point(x, y)): continue
            if n == 0 and e in('piso', 'lajota', 'grama') and rnd.random() < .1 and liv.area > 90 and liv.contains(Point(x, y).buffer(4)): a = rnd.random() * 3.14; piscina.append([round(x, 1), round(y, 1), round(a, 2)])
            elif rnd.random() < (.62 if e in('grama', 'jardim', 'terra') else .25): quintal.append([x, y, rnd.choice([0, 0, 2, 1, 5, 6]), rnd.uniform(.5, .95)])
            n += 1
LOT = unary_union([t for _, t in lotes]); print('lotes', len(lotes), 'quadras', len(bloco), 'canteiros', len(cant))
# ---------- pintura das faixas ----------
LN = []  # [tipo, pontos]: 0 amarela cheia, 1 amarela tracejada, 2 branca tracejada, 3 branca cheia
FX = []; PARE = []  # faixa de pedestre [x,y,ang,larg]; linha de retenção
def raio(n, i):  # quanto a aresta i recua no nó n: metade da rua mais larga que cruza
    o = [ar[j]['w'] for j in NO[n][2] if j != i]
    return (max(o) / 2 + 1.5) if len(NO[n][2]) > 2 else .4 if o else .0
SIN = [geo(o) for o in json.load(open(f'{S}/infrastructure.json')) if o['class'] == 'traffic_signals']; TS_ = STRtree(SIN); CRZ = [geo(o) for o in json.load(open(f'{S}/infrastructure.json')) if o['class'] == 'crossing']; TC = STRtree(CRZ)
TAR = STRtree([a['g'] for a in ar]); GRD = {'primary', 'secondary', 'tertiary', 'trunk'}
for n in NO: n.append(1 if all(ar[i]['c'] != 'trunk' for i in n[2]) and sum(ar[i]['c'] != 'service' for i in n[2]) > 2 and len(TS_.query(Point(n[0], n[1]).buffer(16), 'intersects')) else 0)
def lado(p, t, e): q = p.interpolate(t); r = p.interpolate(min(p.length, t + .5)); s = p.interpolate(max(0, t - .5)); a = math.atan2(r.y - s.y, r.x - s.x); return q.x, q.y, a
for i, a in enumerate(ar):
    ra, rb = raio(a['a'], i), raio(a['b'], i); g = a['g']; a['ra'], a['rb'] = min(ra, a['len'] * .4), min(rb, a['len'] * .4)
    for n, r, s in((a['a'], ra, 1), (a['b'], rb, -1)):
        v = [j for j in NO[n][2] if ar[j]['c'] != 'service']
        if len(v) < 3 or a['c'] in('service', 'unknown', 'trunk') or a['len'] < r + 14: continue
        gr = any(ar[j]['c'] in GRD for j in v) or NO[n][3]; cz = len(TC.query(Point(NO[n][0], NO[n][1]).buffer(18), 'intersects'))
        tron = any(ar[j]['c'] == 'trunk' for j in v)
        if not (tron and not NO[n][3]) and (gr or cz or rnd.random() < .22) and a['len'] > r + 22:
            t = r + 2.2 if s > 0 else a['len'] - r - 2.2; x, y, an = lado(g, t, 0)
            if any(math.hypot(q[0] - x, q[1] - y) < (q[3] + a['w']) / 2 and abs(math.sin(q[2] - an)) > .35 for q in FX): continue
            FX.append([x, y, an, a['w'] - .5]); a['ra' if s > 0 else 'rb'] = min(r + 4.6, a['len'] * .45)
        chega = s < 0 or not a['mao']
        if chega and (NO[n][3] or a['c'] in('residential', 'unclassified')):
            t = (r + 5.6) if s > 0 else a['len'] - r - 5.6; x, y, an = lado(g, t, 0); d = 0 if a['mao'] else a['w'] / 4 * (-1 if s > 0 else 1); PARE.append([x - math.sin(an) * d, y + math.cos(an) * d, an, (a['w'] if a['mao'] else a['w'] / 2) - .6])
    if a['len'] < ra + rb + 16 or a['c'] in('service', 'unknown', 'living_street'): continue
    c = substring(g, a['ra'] + 3, a['len'] - a['rb'] - 3)
    if c.geom_type != 'LineString' or c.length < 8: continue
    of = lambda d: [q for q in (lambda o: o.geoms if hasattr(o, 'geoms') else [o])(c.offset_curve(d) if d else c) if q.length > 6]
    if a['c'] == 'trunk': z = [(3, a['w'] / 2 - .9), (3, -a['w'] / 2 + 2.3), (2, .7)]
    elif a['mao']: z = [(2, 0)]
    elif a['c'] in GRD: z = [(0, .14), (0, -.14)] if rnd.random() < .5 else [(1, 0)]
    else: z = [(1, 0)] if rnd.random() < .5 else []
    if a['w'] > 11 and not a['mao'] and a['c'] != 'trunk': z += [(2, 3.1), (2, -3.1)]
    fora = unary_union([ar[j]['g'].buffer(ar[j]['w'] / 2 - .5) for j in TAR.query(c.buffer(7), 'intersects') if j != i and ar[j]['c'] != 'service'] or [Polygon()])
    corta = lambda q: [k for k in (lambda o: o.geoms if hasattr(o, 'geoms') else [o])(q.difference(fora)) if k.geom_type == 'LineString' and k.length > 5]
    for t, d in z: LN += [[t, [v for p in q.coords for v in (round(p[0], 2), round(p[1], 2))]] for o in of(d) for q in corta(o)]
# ---------- árvores ----------
livre = lambda x, y, r: not len(TP.query(Point(x, y).buffer(r), 'intersects'))
for a in ar:  # calçada das ruas e canteiro
    if a['c'] not in URB: continue
    t = a['ra'] + 8; passo = 13 if a['c'] in GRD else 21
    while t < a['len'] - a['rb'] - 8:
        for sd in (1, -1):
            if rnd.random() < .6:
                x, y, an = lado(a['g'], t + rnd.uniform(-2, 2), 0); d = (a['w'] / 2 + .9) * sd; x -= math.sin(an) * d; y += math.cos(an) * d
                if not asf.contains(Point(x, y)) and livre(x, y, 1.6): arv.append([x, y, rnd.choice([0, 1, 2, 2, 6, 5]), rnd.uniform(.5, .8)])
        t += passo
for c in cant:
    r = c.minimum_rotated_rectangle; x0, y0, x1, y1 = c.bounds
    if c.area < 60: continue
    for k in range(int(c.area / 46)):
        x, y = rnd.uniform(x0, x1), rnd.uniform(y0, y1)
        if c.buffer(-.5).contains(Point(x, y)): arv.append([x, y, rnd.choice([5, 5, 3, 4, 2]), rnd.uniform(.5, .8)])
def espalha(g, dens, tipos, k0, k1, cap):
    n = 0
    for q in pol(g):
        x0, y0, x1, y1 = q.bounds; shapely.prepare(q)
        for _ in range(int((x1 - x0) * (y1 - y0) / dens)):
            x, y = rnd.uniform(x0, x1), rnd.uniform(y0, y1); 
            if q.contains(Point(x, y)) and livre(x, y, 2.5) and not any(math.hypot(x - c[0], y - c[1]) < c[3] * .62 for c in campos): arv.append([x, y, rnd.choice(tipos), rnd.uniform(k0, k1)]); n += 1
            if n > cap: return
PQ = unary_union(parque or [Polygon()]).difference(viario).difference(AGUA.buffer(2)); espalha(PQ, 210, [0, 1, 2, 2, 5, 6], .7, 1.15, 2200); MP = MATA.intersection(eixo.buffer(330)); espalha(MP, 62, [0, 0, 1, 2, 6], .8, 1.25, 5200)
# ---------- saída: desenho ----------
LUO = {e: unary_union([g for k, g in LU if k == e]).difference(viario).difference(AGUA) for e in {k for k, _ in LU}}
poe('chaco', box(*REG)); 
for e in ordem[:7]:
    if e == 'mata': poe('mata', MATA)
    elif e in LUO: poe(e, LUO[e])
for e, t in lotes: F.append((e, t))
for e in entrada: poe('entrada', e)
for e in ordem[7:]:
    if e in LUO: poe(e, LUO[e])
ES = unary_union([g for g in estac] or [Polygon()]).difference(viario.buffer(-.1)).difference(PRD); poe('estac', ES)
TR = unary_union([g.buffer(1.3 if c in('footway', 'path', 'steps', 'cycleway') else 2.4, cap_style=1) for c, g in trilha]).difference(asf); poe('trilha', TR)
poe('agua', AGUA.difference(viario)); poe('verge', verge.difference(LOT)); poe('acost', acost); poe('calcada', cal); poe('asfalto', asf); poe('canteiro', CAN); PA = unary_union([substring(a['g'], max(0, u * a['len'] / max(.1, a['l0'])), min(a['len'], v * a['len'] / max(.1, a['l0']))).buffer(a['w'] / 2 + 4, cap_style=2) for a in ar if a['g'].distance(eixo) < 600 for u, v in a['fl']] or [Polygon()]).intersection(AGUA); poe('agua', PA)
shapely.prepare(PA); LN = [l for l in LN if not LineString(list(zip(l[1][::2], l[1][1::2]))).intersects(PA)]
ped = unary_union([faixa(a) for a in ar if a['c'] in('residential', 'living_street') and (hash(a['n']) if False else zlib.crc32(a['n'].encode())) % 10 < 4 and a['n']] or [Polygon()]).difference(unary_union([faixa(a, 1) for a in ar if a['c'] in GRD])); poe('paralele', ped.intersection(asf))
r1 = lambda v: round(v, 2); an = lambda q: [[r1(v) for p in r.coords for v in p] for r in [q.exterior, *q.interiors]]
TIL = [[i, j] for i in range((REG[2] - REG[0]) // TS) for j in range((REG[3] - REG[1]) // TS) if eixo.distance(box(REG[0] + i * TS, REG[1] + j * TS, REG[0] + i * TS + TS, REG[1] + j * TS + TS)) < 235]
json.dump(dict(reg=REG, ts=TS, til=TIL, f=[[e, an(q.simplify(.05))] for e, q in F], muro=[an(q)[0] for q in muro], ln=LN, fx=[[r1(v) for v in q] for q in FX], pare=[[r1(v) for v in q] for q in PARE], prd=[an(q)[0] for q in prd], campos=[[r1(v) for v in q] for q in campos], estac=[an(q)[0] for q in pol(ES)], pisc=piscina,
    copa=[[r1(x), r1(y), t, r1(k)] for x, y, t, k in arv + quintal]), open(f'{OUT}/pinta.json', 'w'), separators=(',', ':'))
# ---------- saída: vida ----------
perto = eixo.buffer(620); VID = [i for i, a in enumerate(ar) if a['g'].intersects(perto)]; nn = {}; NS = []
def nz(k):
    if k not in nn: nn[k] = len(NS); NS.append([r1(NO[k][0]), r1(NO[k][1]), NO[k][3]])
    return nn[k]
CL = ['trunk', 'primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street', 'service', 'unknown']; AS = []
for i in VID:
    a = ar[i]; k = a['len'] / max(.1, a['l0']); AS.append([nz(a['a']), nz(a['b']), a['mao'], CL.index(a['c']), a['w'], r1(a['ra']), r1(a['rb']), [r1(v) for p in a['p'] for v in p], [[r1(u * k), r1(v * k), 1 if substring(a['g'], u * k, v * k).intersects(AGUA) else 0] for u, v in a['fl'] if CL.index(a['c']) < 6]])
# calçada das pessoas: um anel em volta de cada quadra; nos parques, as trilhas
anel = []; CALC = urb.buffer(-.4); shapely.prepare(CALC)
for q in pol(RG.difference(asf.buffer(1.35, quad_segs=3))):
    if q.area < 900 or not q.intersects(eixo.buffer(300)): continue
    l = LineString(q.exterior.coords)
    k = l.intersection(CALC); k = linemerge(k) if k.geom_type == 'MultiLineString' else k
    for c in (k.geoms if hasattr(k, 'geoms') else [k]):
        if c.geom_type == 'LineString' and c.length > 45: anel.append([1 if c.is_ring else 0, [r1(v) for p in c.simplify(.2).coords for v in p]])
TRI = [[0, [r1(v) for p in g.simplify(.3).coords for v in p]] for c, g in trilha if g.length > 30 and g.distance(eixo) < 300 and c != 'steps']
tre = [q for q in arv + quintal if eixo.distance(Point(q[0], q[1])) < 300]; rnd.shuffle(tre); tre = sorted(tre[:9000], key=lambda q: q[0])
# carros parados: nos estacionamentos (fora das vagas vazias) e no meio-fio das ruas residenciais
par = []
for q in pol(ES):
    if q.area < 120 or q.distance(eixo) > 320: continue
    r = q.minimum_rotated_rectangle; c = list(r.exterior.coords); i = 0 if math.dist(c[0], c[1]) > math.dist(c[1], c[2]) else 1; A = math.atan2(c[i + 1][1] - c[i][1], c[i + 1][0] - c[i][0]); cx, cy = r.centroid.x, r.centroid.y; u, v = math.cos(A), math.sin(A); q2 = q.buffer(-1.6); H = 40
    for m in range(-H, H):
        for n in range(-H, H):
            x, y = cx + m * 2.6 * u - n * 8.4 * v, cy + m * 2.6 * v + n * 8.4 * u
            if rnd.random() < .55 and q2.contains(Point(x, y)) and q2.contains(Point(x - v * 2, y + u * 2)) and q2.contains(Point(x + v * 2, y - u * 2)): par.append([r1(x), r1(y), r1(A + math.pi / 2 + (math.pi if rnd.random() < .5 else 0))])
for a in ar:
    if a['c'] not in('residential', 'tertiary') or a['g'].distance(eixo) > 280: continue
    t = a['ra'] + 9
    while t < a['len'] - a['rb'] - 9:
        if rnd.random() < .26: x, y, A = lado(a['g'], t, 0); d = a['w'] / 2 - 1.05; par.append([r1(x - math.sin(A) * d), r1(y + math.cos(A) * d), r1(A)])
        t += 6.4
rnd.shuffle(par); par = par[:1500]
# pista rente à rua (só a 26): onde o tabuleiro fica a menos de 4,2 m do chão a rua virou calçadão. Ali não passa carro, não há carro parado nem árvore, e a calçada das pessoas para na beira da pista
if 'alt' in D and min(D['alt']) < 4.2:
    RENTE = unary_union([Point(r[0], r[1]).buffer(r[3] + 1.7, 6) for r, h in zip(D['tk'], D['alt']) if h < 4.2]); shapely.prepare(RENTE); fora = lambda x, y: not RENTE.contains(Point(x, y)); n0 = (len(AS), len(par), len(tre))
    ars = [ar[i] for i in VID]; AS = [q for q, a in zip(AS, ars) if not a['g'].intersects(RENTE)]; par = [q for q in par if fora(q[0], q[1])]; tre = [q for q in tre if fora(q[0], q[1])]; FX = [q for q in FX if fora(q[0], q[1])]
    def corta(L):
        o = []
        for an, p in L:
            g = LineString(list(zip(p[::2], p[1::2])))
            if not g.intersects(RENTE): o.append([an, p]); continue
            k = g.difference(RENTE)
            for c in (k.geoms if hasattr(k, 'geoms') else [k]):
                if c.geom_type == 'LineString' and c.length > 25: o.append([0, [r1(v) for q in c.coords for v in q]])
        return o
    anel = corta(anel); TRI = corta(TRI); print('rente à rua: saem', n0[0] - len(AS), 'trechos de rua do trânsito,', n0[1] - len(par), 'carros parados,', n0[2] - len(tre), 'árvores')
V = dict(**({'rente': [[round(r[0], 1), round(r[1], 1), round(r[3] + 1.2, 1)] for r, h in zip(D['tk'], D['alt']) if h < 4.2]} if NP == '26' else {}), reg=REG, ts=TS, til=TIL, no=NS, ar=AS, anel=anel, tri=TRI, campos=[[r1(v) for v in c] for c in campos if eixo.distance(Point(c[0], c[1])) < 300 and c[3] > 30], a=[[round(x, 1), round(y, 1), t, r1(k)] for x, y, t, k in tre], par=par, fx=[[r1(v) for v in q] for q in FX if eixo.distance(Point(q[0], q[1])) < 300])
z = base64.b64encode(zlib.compress(json.dumps(V, separators=(',', ':')).encode(), 9)).decode(); json.dump({'z': z}, open(f'horizonte/vida{NP}.json', 'w'))
print('folhas', len(TIL), 'nós', len(NS), 'arestas', len(AS), 'anéis', len(anel), 'trilhas', len(TRI), 'campos', len(V['campos']), 'árvores', len(tre), 'parados', len(par), 'faixas', len(FX), 'semáforos', sum(n[2] for n in NS), 'vida', len(z) // 1024, 'KB')
