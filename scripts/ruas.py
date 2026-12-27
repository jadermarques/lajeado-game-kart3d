# Ruas fora do trajeto no circuito do centro (só no Kart 3D): pistas, calçadas, faixas, terrenos, postes e árvores.
# python3 scripts/ruas.py <pasta com os dados baixados>   ->  horizonte/ruas.json
# Dados abertos: Overture Maps / OpenStreetMap (ODbL). Posição de postes, árvores e muros é inventada; ruas e prédios são os do mapa.
import sys, json, math, zlib, base64, random
from shapely.geometry import Polygon, Point, LineString
from shapely.geometry.polygon import orient
from shapely.ops import unary_union, polygonize
from shapely.strtree import STRtree
S = sys.argv[1]; LON, LAT = -51.965, -29.462; MX = 111320 * math.cos(math.radians(29.462)); MY = 110540; rnd = random.Random(9)
LARG = {'trunk': 11, 'primary': 11, 'secondary': 11, 'tertiary': 10, 'residential': 9, 'unclassified': 8, 'living_street': 7, 'service': 5}
T = json.load(open(f'{S}/trk.json')); T = T['a'] if isinstance(T, dict) else T; eixo = LineString([(p[1], p[2]) for p in T] + [(T[0][1], T[0][2])])
pista = unary_union([LineString([(T[i][1], T[i][2]), (T[(i + 1) % len(T)][1], T[(i + 1) % len(T)][2])]).buffer(T[i][7] + .25, cap_style=1, quad_segs=3) for i in range(len(T))])
calca = unary_union([Point(p[1], p[2]).buffer(max(p[8], p[9]) + .4, quad_segs=3) for p in T])  # pista com a calçada do jogo
# ruas do mapa até 750 m
ruas = []
for c, n, q, sup in json.load(open(f'{S}/roads.json')):
    if c not in LARG or len(q) < 2: continue
    l = LineString(q)
    if l.length < 2 or l.distance(eixo) > 750 or c == 'service' and l.distance(eixo) > 200: continue
    ruas.append((c, n, l, LARG[c], sup == 'paving_stones'))
nos = {}
for k, (c, n, l, w, p) in enumerate(ruas):
    for q in l.coords: nos.setdefault((round(q[0]), round(q[1])), []).append(k)
# a partir da pista, segue cada transversal em linha reta: são as que aparecem na corrida
def ang(a, b): return math.atan2(b[1] - a[1], b[0] - a[0])
def dif(a, b): return abs((a - b + math.pi) % (2 * math.pi) - math.pi)
corr = []; beira = pista.buffer(8); cal06 = calca.buffer(.6); cal12 = calca.buffer(1.2); cal15 = calca.buffer(1.5)
for k, (c, n, l, w, p) in enumerate(ruas):
    if c == 'service': continue
    P = list(l.coords)
    for Q in (P, P[::-1]):
        for i in range(len(Q) - 1):
            if not beira.contains(Point(Q[i])): continue
            a = ang(Q[i], Q[i + 1]); m = Point(Q[i][0] + math.cos(a) * 24, Q[i][1] + math.sin(a) * 24)
            if LineString([(m.x, m.y), Q[i]]).intersection(pista).length > 14 or pista.contains(m): continue
            cam = [Q[i], *Q[i + 1:]]; kk = k; d = LineString(cam).length
            while d < 430:
                f = cam[-1]; a = ang(cam[-2], f); best = None
                for h in nos.get((round(f[0]), round(f[1])), []):
                    if h == kk or ruas[h][0] == 'service': continue
                    H = list(ruas[h][2].coords)
                    for R in (H, H[::-1]):
                        for j in range(len(R) - 1):
                            if math.dist(R[j], f) < 2:
                                e = dif(ang(R[j], R[j + 1]), a)
                                if e < .6 and (best is None or e < best[0]): best = (e, h, R[j + 1:])
                if not best or pista.contains(Point(best[2][0])) and len(best[2]) < 2: break
                cam += best[2]; kk = best[1]; d = LineString(cam).length
            corr.append(LineString(cam)); break
print('ruas', len(ruas), 'transversais', len(corr))
vista = unary_union([l.buffer(9) for l in corr]); perto = vista.buffer(14)
asf = unary_union([l.buffer(w / 2, cap_style=1, quad_segs=4) for c, n, l, w, p in ruas if l.distance(eixo) < 520]); fora = asf.difference(pista)
R = []
for c, n, l, w, p in sorted(ruas, key=lambda r: r[3]):
    g = l.difference(pista.buffer(-.8)); fam = {'secondary': 2, 'trunk': 2, 'primary': 2, 'tertiary': 1}.get(c, 0)
    for h in getattr(g, 'geoms', [g]):
        if h.length > 1: R.append([w, int(p), fam, int(h.intersection(vista).length > h.length * .5), [round(v, 1) for q in h.segmentize(400).coords for v in q]])
# contorno das ruas = meio-fio; quem anda pelo contorno tem a rua à esquerda e a calçada à direita
def linhas(area, corte):
    out = []
    for g in getattr(area, 'geoms', [area]):
        g = orient(g)
        for r in [g.exterior, *g.interiors]:
            q = LineString(r.coords).simplify(.12).intersection(perto).difference(corte)
            partes = [h for h in getattr(q, 'geoms', [q]) if h.geom_type == 'LineString' and h.length > .3]
            from shapely.ops import linemerge
            m = linemerge(partes) if len(partes) > 1 else (partes[0] if partes else None)
            if m is None: continue
            for h in getattr(m, 'geoms', [m]):
                x = h.interpolate(min(1, h.length / 2)); y = h.interpolate(min(1, h.length / 2) + .2); a = ang((x.x, x.y), (y.x, y.y))
                if area.contains(Point(x.x + math.sin(a) * .3, x.y - math.cos(a) * .3)): h = LineString(list(h.coords)[::-1])
                if h.length > 2: out.append(h)
    return out
CAL = 2.4; tudo = asf.union(calca)
C = [[round(v, 2) for q in h.coords for v in q] for h in linhas(tudo, calca.buffer(.2)) if h.length > 7]
# prédios do mapa e do jogo
D = json.load(open('data.json')); J = json.load(open(f'{S}/jogo_par.json')); pol = []
def soma(q):
    p = Polygon(q)
    if not p.is_valid: p = p.buffer(0)
    if not p.is_empty: pol.append(p)
for q in D['blds']: soma(list(zip(q[1][::2], q[1][1::2])))
for q in D['b3']: soma(list(zip(q[3][::2], q[3][1::2])))
for q in J['B']: v = list(map(float, q[2].split(','))) if isinstance(q[2], str) else q[2]; soma(list(zip(v[::2], v[1::2])))
for q in json.load(open('/mnt/project-files/lajeado-bit/quadras-src/data/overture_bld.json')):
    v = [((a - LON) * MX, (LAT - b) * MY) for a, b in q['p']]
    if abs(v[0][0]) < 900 and abs(v[0][1]) < 900: soma(v)
arestas = [LineString([(p[2], p[3]), (p[4], p[5])]) for p in J['P']]; pol += [q for q in polygonize(unary_union(arestas)) if q.area < 4000]; obst = pol + arestas; TR = STRtree(obst)
def livre(p, m): return len(TR.query(p.buffer(m), 'intersects')) == 0
# terrenos entre a calçada e o prédio, postes, árvores e placas
L = []; A = []; PO = []; PL = []; bordo = tudo.buffer(CAL, quad_segs=4)
for h in linhas(bordo, calca.buffer(3)):
    d = 0
    while d < h.length - 3:
        w = min(rnd.uniform(9, 16), h.length - d); a = h.interpolate(d); b = h.interpolate(d + w); d += w
        if w < 3: break
        t = ang((a.x, a.y), (b.x, b.y)); nx, ny = math.sin(t), -math.cos(t)
        if math.dist((a.x, a.y), (b.x, b.y)) < w * .9: continue
        prof = []
        for f in (.12, .5, .88):
            o = (a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f); raio = LineString([o, (o[0] + nx * 14, o[1] + ny * 14)]); m = 14
            for k in TR.query(raio, 'intersects'): m = min(m, Point(o).distance(obst[k].intersection(raio)))
            prof.append(m)
        p = max(prof); q = Polygon([(a.x, a.y), (b.x, b.y), (b.x + nx * p, b.y + ny * p), (a.x + nx * p, a.y + ny * p)])
        while p > 1 and (q.intersects(calca) or q.buffer(-.3).intersects(tudo)): p -= 1; q = Polygon([(a.x, a.y), (b.x, b.y), (b.x + nx * p, b.y + ny * p), (a.x + nx * p, a.y + ny * p)])
        if p < .5: continue
        jeito = 0 if min(prof) < 2.5 else rnd.choice([0, 1, 1, 2, 2, 3, 3, 4])  # 0 piso aberto, 1 mureta e jardim, 2 grade, 3 muro, 4 cerca viva
        L.append([round(v, 1) for v in (a.x, a.y, b.x, b.y, p)] + [jeito, rnd.randrange(6)])
        if jeito in (1, 2) and p > 5 and rnd.random() < .6:
            x, y = (a.x + b.x) / 2 + nx * 3, (a.y + b.y) / 2 + ny * 3
            if livre(Point(x, y), 1.6): A.append([round(x, 1), round(y, 1), rnd.choice([3, 4, 5, 6]), round(rnd.uniform(.6, .95), 2)])
feito = []
for l in corr:
    w = 0; g = l.difference(cal15); g = max(getattr(g, 'geoms', [g]), key=lambda q: q.length)
    larg = lambda p: max((r[3] for r in ruas if r[2].distance(p) < 1), default=9)
    lado = rnd.choice([-1, 1]); ant = None; d = 5
    while d < g.length - 1:  # o primeiro poste fica afastado, para não tapar a vista da rua
        p = g.interpolate(d); q = g.interpolate(min(d + .5, g.length)); a = ang((p.x, p.y), (q.x, q.y)); W = larg(p) / 2
        for sd in (-1, 1):
            u = W + .55; x, y = p.x - math.sin(a) * u * sd, p.y + math.cos(a) * u * sd; o = Point(x, y); k = round((d - 5) / 5.5)
            if asf.contains(o) or cal06.contains(o) or any(math.dist((x, y), f) < 4 for f in feito): continue
            if sd == lado and k % 6 == 3 and livre(o, .3): PO.append([round(x, 1), round(y, 1), round(a, 3), -sd, int(ant is not None and math.dist((x, y), ant) < 42)]); ant = (x, y); feito.append((x, y))
            elif k > 2 and k % 2 == (sd == lado) and rnd.random() < (.72 if sd != lado else .4) and livre(o, 1.2): A.append([round(x, 1), round(y, 1), rnd.choice([0, 0, 1, 2, 2]), round(rnd.uniform(.75, 1.25), 2)]); feito.append((x, y))
            elif rnd.random() < .16 and all(math.dist((x, y), f[:2]) > 38 for f in PL): PL.append([round(x, 1), round(y, 1), round(a, 3), sd, rnd.choice([0, 0, 1])]); feito.append((x, y))
        d += 5.5
# faixas de pedestres: na saída da pista e em cada esquina vista da corrida
Z = []
def faixa(l, d):
    if not 2 < d < l.length - 2: return
    p = l.interpolate(d); q = l.interpolate(d + .5); a = ang((p.x, p.y), (q.x, q.y)); W = max((r[3] for r in ruas if r[2].distance(p) < 1), default=9)
    if cal12.contains(p) or any(math.dist((p.x, p.y), z[:2]) < 5 for z in Z): return
    for s in (-1, 1):
        if asf.contains(Point(p.x - math.sin(a) * (W / 2 + .7) * s, p.y + math.cos(a) * (W / 2 + .7) * s)): return
    Z.append([round(p.x, 1), round(p.y, 1), round(a, 3), W])
for l in corr:
    if LineString(l.coords).length < 20: continue
    d = 0
    while d < 60 and cal12.contains(l.interpolate(d)): d += .5
    faixa(l, d + 1.8)
    for q, ks in nos.items():
        if len({k for k in ks if ruas[k][0] != 'service'}) < 3: continue
        p = Point(q); e = l.project(p)
        if l.distance(p) > 1 or p.within(calca): continue
        for s in (-1, 1):
            for m in (6.5, 7.5, 8.5, 10):
                n0 = len(Z); faixa(l, e + s * m)
                if len(Z) > n0: break
N = [[q[0], q[1]] for q, ks in nos.items() if len({k for k in ks if ruas[k][0] != 'service'}) >= 3 and vista.contains(Point(q))]
J2 = {'n': N, 'r': R, 'c': C, 'l': L, 'p': PO, 'a': A, 's': PL, 'z': Z}
b = base64.b64encode(zlib.compress(json.dumps(J2, separators=(',', ':')).encode(), 9)).decode(); open('horizonte/ruas.json', 'w').write(json.dumps({'z': b}))
print({k: len(v) for k, v in J2.items()}, len(b) // 1024, 'KB')
