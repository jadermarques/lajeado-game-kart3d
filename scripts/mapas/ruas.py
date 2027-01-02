# Ruas fora do trajeto (só no Kart 3D): pistas, calçadas, faixas, terrenos, postes e árvores.
# python3 scripts/mapas/ruas.py <pasta com os dados baixados> [circuito]   ->  horizonte/ruas.json (ruasN.json nos circuitos 2 a 7)
# Dados abertos: Overture Maps / OpenStreetMap (ODbL). Posição de postes, árvores e muros é inventada; ruas e prédios são os do mapa.
import sys, json, math, zlib, base64, random, shapely
from shapely.geometry import Polygon, Point, LineString, MultiPoint
from shapely.geometry.polygon import orient
from shapely.ops import unary_union, polygonize
from shapely.strtree import STRtree
S = sys.argv[1]; CI = int(sys.argv[2]) if len(sys.argv) > 2 else 1; LON, LAT = -51.965, -29.462; MX = 111320 * math.cos(math.radians(29.462)); MY = 110540; rnd = random.Random(9)
LARG = {'motorway': 11, 'trunk': 11, 'primary': 11, 'secondary': 11, 'tertiary': 10, 'residential': 9, 'unclassified': 8, 'living_street': 7, 'service': 5}
if CI == 1: T = json.load(open(f'{S}/trk.json')); T = T['a'] if isinstance(T, dict) else T; laco = True; J = json.load(open(f'{S}/jogo_par.json'))
else: J = json.load(open(f'{S}/pista{CI}.json')); T = J['T']; laco = J['laco']; J['P'] = [p for p in J['P']]; J['B'] = []
from pedacos import linha, salta; eixo = linha(T, laco)
ponte = unary_union([Point(p[1], p[2]).buffer(p[7] + 14) for p in T[::3] if CI > 1 and p[4] > 1.5])  # embaixo de ponte e viaduto a rua passa direto
pista = unary_union([LineString([(T[i][1], T[i][2]), (T[(i + 1) % len(T)][1], T[(i + 1) % len(T)][2])]).buffer(T[i][7] + .25, cap_style=1, quad_segs=3) for i in range(len(T) - (not laco)) if not salta(T[i], T[(i + 1) % len(T)])])
calca = unary_union([Point(p[1], p[2]).buffer(max(p[8], p[9]) + .4, quad_segs=3) for p in T])  # pista com a calçada do jogo
if not ponte.is_empty: pista = pista.difference(ponte); calca = calca.difference(ponte)
# ruas do mapa até 750 m
ruas = []; LIM = 750 if CI == 1 else 620
# pista 16: a ponte da BR-386 é feita em rio.js; sem este corte a rua do mapa ficava deitada em cima da água
rio = None
if CI == 16:
    ps = [Polygon(list(zip(w[::2], w[1::2]))).buffer(0) for w in json.load(open('data16.json'))['water']]; rio = max(ps, key=lambda g: g.area)
for c, n, q, sup in json.load(open(f'{S}/roads{"" if CI == 1 else "G"}.json')):
    if c not in LARG or len(q) < 2: continue
    l = LineString(q)
    if l.length < 2 or l.distance(eixo) > LIM or c == 'service' and l.distance(eixo) > 200: continue
    if rio is not None and rio.intersects(l):
        l = l.difference(rio)
        for h in getattr(l, 'geoms', [l]):
            if h.length > 2: ruas.append((c, n, h, LARG[c], sup == 'paving_stones'))
        continue
    ruas.append((c, n, l, LARG[c], sup == 'paving_stones'))
nos = {}; shapely.prepare(eixo)
for k, (c, n, l, w, p) in enumerate(ruas):
    for q in l.coords: nos.setdefault((round(q[0]), round(q[1])), []).append(k)
# a partir da pista, segue cada transversal em linha reta: são as que aparecem na corrida
def ang(a, b): return math.atan2(b[1] - a[1], b[0] - a[0])
def dif(a, b): return abs((a - b + math.pi) % (2 * math.pi) - math.pi)
corr = []; beira = pista.buffer(8); cal06 = calca.buffer(.6); cal12 = calca.buffer(1.2); cal15 = calca.buffer(1.5)
for q in (beira, pista, calca, cal06, cal12, cal15): shapely.prepare(q)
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
if CI in (23, 26): corr = [l for c, n, l, w, p in ruas if c != 'service' and eixo.dwithin(l, 190)]  # pista aérea: de cima se vê tudo; calçada, terreno e poste em todas as ruas até 190 m
TRR = STRtree([r[2] for r in ruas])
def larg(p): return max((ruas[k][3] for k in TRR.query(p.buffer(1), 'intersects')), default=9)
if CI > 1:  # sem repetir trechos já seguidos por outra transversal
    novo = []; cob = None
    for l in sorted(corr, key=lambda q: -q.length):
        if cob is not None and l.difference(cob).length < 12: continue
        novo.append(l); cob = l.buffer(1) if cob is None else cob.union(l.buffer(1))
    corr = novo
print('ruas', len(ruas), 'transversais', len(corr))
vista = unary_union([l.buffer(9) for l in corr]); perto = vista.buffer(14)
asf = unary_union([l.buffer(w / 2, cap_style=1, quad_segs=4) for c, n, l, w, p in ruas if eixo.dwithin(l, 520)]); shapely.prepare(asf); shapely.prepare(vista)
R = []; dentro = pista.buffer(-.8); shapely.prepare(dentro)
for c, n, l, w, p in sorted(ruas, key=lambda r: r[3]):
    g = l.difference(dentro) if dentro.intersects(l) else l; fam = {'secondary': 2, 'trunk': 2, 'primary': 2, 'tertiary': 1}.get(c, 0)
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
CAL = 2.4; tudo = asf.union(calca); shapely.prepare(tudo)
# prédios do mapa e do jogo
D = json.load(open(f'data{"" if CI == 1 else CI}.json')); pol = []
def soma(q):
    p = Polygon(q)
    if not p.is_valid: p = p.buffer(0)
    if not p.is_empty: pol.append(p)
for q in D['blds']: soma(list(zip(q[1][::2], q[1][1::2])))
if CI >= 16:  # casas da Bento Rosa (bento.js)
    import bento
    for q in bento.contornos(): soma(list(q.exterior.coords)[:-1])
for q in D['b3']: soma(list(zip(q[3][::2], q[3][1::2])))
for q in J['B']: v = list(map(float, q[2].split(','))) if isinstance(q[2], str) else q[2]; soma(list(zip(v[::2], v[1::2])))
if CI == 1:
    for q in json.load(open('/mnt/project-files/lajeado-bit/quadras-src/data/overture_bld.json')):
        v = [((a - LON) * MX, (LAT - b) * MY) for a, b in q['p']]
        if abs(v[0][0]) < 900 and abs(v[0][1]) < 900: soma(v)
else:
    longe = eixo.buffer(520)
    for q in json.load(open(f'{S}/bldG.json')):
        if longe.contains(Point(q['p'][0])): soma(q['p'])
arestas = [LineString([(p[2], p[3]), (p[4], p[5])]) for p in J['P']]; pol += [q for q in polygonize(unary_union(arestas)) if q.area < 4000]; obst = pol + arestas; TR = STRtree(obst)
def urbano(p): return CI == 1 or len(TR.query(p.buffer(32), 'intersects')) > 0  # no campo não há calçada nem muro
def livre(p, m): return len(TR.query(p.buffer(m), 'intersects')) == 0
C = []
for h in linhas(tudo, calca.buffer(.2)):
    if h.length <= 7: continue
    if CI == 1: C.append([round(v, 2) for q in h.coords for v in q]); continue
    P = list(h.segmentize(12).coords); parte = []
    for i in range(len(P) - 1):
        ok = urbano(LineString(P[i:i + 2]))
        if ok: parte = parte or [P[i]]; parte.append(P[i + 1])
        if (not ok or i == len(P) - 2) and parte:
            if LineString(parte).length > 7: C.append([round(v, 1) for q in LineString(parte).simplify(.1).coords for v in q])
            parte = []
# terrenos entre a calçada e o prédio, postes, árvores e placas
L = []; A = []; PO = []; PL = []; bordo = tudo.buffer(CAL, quad_segs=4)
for h in linhas(bordo, calca.buffer(3)):
    d = 0
    while d < h.length - 3:
        w = min(rnd.uniform(9, 16), h.length - d); a = h.interpolate(d); b = h.interpolate(d + w); d += w
        if w < 3: break
        t = ang((a.x, a.y), (b.x, b.y)); nx, ny = math.sin(t), -math.cos(t)
        if math.dist((a.x, a.y), (b.x, b.y)) < w * .9: continue
        if not urbano(LineString([a, b])): continue
        prof = []
        for f in (.12, .5, .88):
            o = (a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f); raio = LineString([o, (o[0] + nx * 14, o[1] + ny * 14)]); m = 14
            for k in TR.query(raio, 'intersects'): m = min(m, Point(o).distance(obst[k].intersection(raio)))
            prof.append(m)
        p = max(prof); q = Polygon([(a.x, a.y), (b.x, b.y), (b.x + nx * p, b.y + ny * p), (a.x + nx * p, a.y + ny * p)])
        while p > 1 and (calca.intersects(q) or tudo.intersects(q.buffer(-.3))): p -= 1; q = Polygon([(a.x, a.y), (b.x, b.y), (b.x + nx * p, b.y + ny * p), (a.x + nx * p, a.y + ny * p)])
        if p < .5: continue
        jeito = 0 if min(prof) < 2.5 else rnd.choice([0, 1, 1, 2, 2, 3, 3, 4])  # 0 piso aberto, 1 mureta e jardim, 2 grade, 3 muro, 4 cerca viva
        L.append([round(v, 1) for v in (a.x, a.y, b.x, b.y, p)] + [jeito, rnd.randrange(6)])
        if jeito in (1, 2) and p > 5 and rnd.random() < .6:
            x, y = (a.x + b.x) / 2 + nx * 3, (a.y + b.y) / 2 + ny * 3
            if livre(Point(x, y), 1.6): A.append([round(x, 1), round(y, 1), rnd.choice([3, 4, 5, 6]), round(rnd.uniform(.6, .95), 2)])
feito = []
for l in corr:
    w = 0; g = l.difference(cal15); g = max(getattr(g, 'geoms', [g]), key=lambda q: q.length)
    lado = rnd.choice([-1, 1]); ant = None; d = 5
    while d < g.length - 1:  # o primeiro poste fica afastado, para não tapar a vista da rua
        p = g.interpolate(d); q = g.interpolate(min(d + .5, g.length)); a = ang((p.x, p.y), (q.x, q.y)); W = larg(p) / 2
        for sd in (-1, 1):
            u = W + .55; x, y = p.x - math.sin(a) * u * sd, p.y + math.cos(a) * u * sd; o = Point(x, y); k = round((d - 5) / 5.5)
            if asf.contains(o) or cal06.contains(o) or any((x - f[0]) ** 2 + (y - f[1]) ** 2 < 16 for f in feito[-400:]): continue
            rural = not urbano(o)
            if sd == lado and k % 6 == 3 and livre(o, .3): PO.append([round(x, 1), round(y, 1), round(a, 3), -sd, int(ant is not None and math.dist((x, y), ant) < 42)]); ant = (x, y); feito.append((x, y))
            elif k > 2 and k % 2 == (sd == lado) and rnd.random() < (.72 if sd != lado else .4) and livre(o, 1.2): A.append([round(x, 1), round(y, 1), rnd.choice([0, 0, 1, 2, 2]), round(rnd.uniform(.75, 1.25), 2)]); feito.append((x, y))
            elif not rural and rnd.random() < .16 and all(math.dist((x, y), f[:2]) > 38 for f in PL): PL.append([round(x, 1), round(y, 1), round(a, 3), sd, rnd.choice([0, 0, 1])]); feito.append((x, y))
        d += 5.5
if CI > 1:  # mata do mapa perto da pista e, onde não há prédio, uma cortina de árvores: fecha a vista do campo aberto
    import numpy as np
    agua = unary_union([Polygon(list(zip(q[::2], q[1::2]))).buffer(3) for q in D.get('water', []) if len(q) > 6]); shapely.prepare(agua); lado7 = calca.buffer(7); shapely.prepare(lado7); feitas = set(); wc = {}
    # pista 16: vista aberta do rio e da areia para os prédios da Univates (pedido de Jader); fica uma árvore em cada oito
    janela = None
    if CI == 16: janela = MultiPoint([tuple(json.load(open('data16.json'))['tk'][s // 2][:2]) for s in range(2300, 3760, 20)] + [(1990, -1500), (1990, -1150)]).convex_hull
    def planta(x, y, k, t):
        o = Point(x, y); c = (round(x / 5), round(y / 5))
        if c in feitas or lado7.contains(o) or asf.dwithin(o, 1.5) or agua.contains(o) or not livre(o, 2.2): return False
        if janela is not None and janela.contains(o) and rnd.random() > .12: return False
        feitas.add(c); A.append([round(x, 1), round(y, 1), t, round(k, 2)]); return True
    for x, y, z, c in json.load(open(f'{S}/perto{CI}.json')): planta(x + rnd.uniform(-.4, .4), y + rnd.uniform(-.4, .4), rnd.uniform(1.5, 2.3), rnd.choice([0, 1, 2, 2]))
    nm = len(A); s = 0
    while s < eixo.length:
        p = eixo.interpolate(s); q = eixo.interpolate(min(eixo.length, s + 1)); a = ang((p.x, p.y), (q.x, q.y)) if q.distance(p) > .1 else a; s += 8
        for sd in (-1, 1):
            nx, ny = -math.sin(a) * sd, math.cos(a) * sd
            if len(TR.query(LineString([(p.x + nx * 22, p.y + ny * 22), (p.x + nx * 85, p.y + ny * 85)]).buffer(5), 'intersects')): continue
            for _ in range(2): d = 24 + 80 * rnd.random() ** 1.3; planta(p.x + nx * d, p.y + ny * d, rnd.uniform(1.2, 2.1), rnd.choice([0, 1, 2, 2]))
    print('mata', nm, 'cortina', len(A) - nm)
# faixas de pedestres: na saída da pista e em cada esquina vista da corrida
Z = []
def faixa(l, d):
    if not 2 < d < l.length - 2: return
    p = l.interpolate(d); q = l.interpolate(d + .5); a = ang((p.x, p.y), (q.x, q.y)); W = larg(p)
    if cal12.contains(p) or any(math.dist((p.x, p.y), z[:2]) < 5 for z in Z): return
    for s in (-1, 1):
        if asf.contains(Point(p.x - math.sin(a) * (W / 2 + .7) * s, p.y + math.cos(a) * (W / 2 + .7) * s)): return
    Z.append([round(p.x, 1), round(p.y, 1), round(a, 3), W])
esq = [q for q, ks in nos.items() if len({k for k in ks if ruas[k][0] != 'service'}) >= 3 and not calca.contains(Point(q))]; TE = STRtree([Point(q) for q in esq])
for l in corr:
    if LineString(l.coords).length < 20: continue
    d = 0
    while d < 60 and cal12.contains(l.interpolate(d)): d += .5
    faixa(l, d + 1.8)
    for k in sorted(TE.query(l.buffer(1), 'intersects')):
        p = Point(esq[k]); e = l.project(p)
        for s in (-1, 1):
            for m in (6.5, 7.5, 8.5, 10):
                n0 = len(Z); faixa(l, e + s * m)
                if len(Z) > n0: break
N = [[q[0], q[1]] for q, ks in nos.items() if len({k for k in ks if ruas[k][0] != 'service'}) >= 3 and vista.contains(Point(q))]
if not ponte.is_empty: sob = ponte.buffer(9); A, PO, PL = ([o for o in q if not sob.contains(Point(o[0], o[1]))] for q in (A, PO, PL))  # nada atravessa o tabuleiro
if CI == 26:  # pista rente à rua (Lajeado 2075): nada de poste, placa, árvore ou semáforo onde o tabuleiro fica a menos de 4,2 m do chão
    from shapely.ops import unary_union as _uu
    _d = json.load(open('data26.json')); _rt = _uu([Point(r[0], r[1]).buffer(r[3] + 2.2, 6) for r, h in zip(_d['tk'], _d['alt']) if h < 4.2]); _n0 = len(A) + len(PO) + len(PL) + len(N)
    A, PO, PL, N = ([o for o in q if not _rt.contains(Point(o[0], o[1]))] for q in (A, PO, PL, N)); print('rente à rua: saem', _n0 - len(A) - len(PO) - len(PL) - len(N), 'postes, placas, árvores e esquinas')
J2 = {'n': N, 'r': R, 'c': C, 'l': L, 'p': PO, 'a': A, 's': PL, 'z': Z}
b = base64.b64encode(zlib.compress(json.dumps(J2, separators=(',', ':')).encode(), 9)).decode(); open(f'horizonte/ruas{"" if CI == 1 else CI}.json', 'w').write(json.dumps({'z': b}))
print({k: len(v) for k, v in J2.items()}, len(b) // 1024, 'KB')
