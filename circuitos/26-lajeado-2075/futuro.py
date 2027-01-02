# Lajeado 2075 (pista 26): o que muda na cidade em relação ao mapa de hoje. TUDO AQUI É INVENTADO; o mapa das ruas, a igreja, o Lyall e o lugar da fábrica são os reais.
# Uso:  python3 circuitos/26-lajeado-2075/futuro.py <pasta dos dados> torres      (depois de circuito.py: escolhe o lugar das torres novas, tira de data26.json o prédio que fica embaixo delas e grava `fut` em circuito.json)
#       python3 circuitos/26-lajeado-2075/futuro.py <pasta dos dados> horizonte   (depois de scripts/mapas/horizontes.py: na cidade do fundo, tira o que ficou embaixo das torres e faz os prédios crescerem)
# As torres nascem em lotes que hoje já têm prédio grande (a cidade cresce para cima no mesmo lugar), mais densas no centro, na Av. Alberto Pasqualini,
# na BR-386 e em volta do Edifício Lyall ("distrito das torres"). Ficam de fora: a Igreja Matriz e a praça, a fábrica da Fruti, o Lyall, os parques e a beira da pista.
import sys, json, math, random, zlib, base64
import numpy as np
from shapely.geometry import Polygon, Point, LineString, box
from shapely.strtree import STRtree
S, MODO = sys.argv[1], sys.argv[2]; PASTA = 'circuitos/26-lajeado-2075'; rnd = random.Random(2075)
D = json.load(open('data26.json')); C = json.load(open(f'{PASTA}/circuito.json')); TK = [(r[0], r[1]) for r in D['tk']]; eixo = LineString(TK + TK[:1])
ALT = np.array(C['alt']) / 10; altEm = lambda p: float(ALT[min(len(ALT) - 1, int(eixo.project(p) / 4))])   # altura da pista sobre o chão no ponto mais perto
IGREJA = Point(300, 585); LYALL = Point(-210, -1700); FAB = box(420, -760, 700, -590); GALO = Point(-196, -952); PRACA = box(170, 530, 320, 680)
ZONAS = [  # (centro x, y, raio, chance, altura mínima, altura máxima, nome)
    (-150, -1660, 430, .95, 170, 520, 'torres'), (150, 250, 520, .5, 90, 330, 'centro'), (-215, -620, 330, .7, 110, 300, 'pasqualini'),
    (560, -1000, 380, .45, 90, 260, 'br'), (-420, 700, 380, .35, 70, 200, 'rio'), (700, -250, 330, .3, 70, 190, 'leste'), (-650, -300, 420, .22, 60, 170, 'oeste')]
def zona(p):
    m = None
    for z in ZONAS:
        d = p.distance(Point(z[0], z[1])) / z[2]
        if d < 1 and (m is None or z[3] * (1 - d * .5) > m[0]): m = (z[3] * (1 - d * .5), z, d)
    return m
if MODO == 'torres':
    B = [o for o in json.load(open(f'{S}/bldG.json')) if -1500 < o['p'][0][0] < 1250 and -2500 < o['p'][0][1] < 1500]
    verde = [Polygon(list(zip(v[1][::2], v[1][1::2]))).buffer(0) for v in D['verde']]; tv = STRtree(verde) if verde else None
    T = []; ocup = []
    def cabe(g, folga):
        for o in ocup:
            if o.distance(g) < folga: return False
        return True
    # a torre-símbolo, a mais alta, ao lado do Lyall e das duas torres de hoje (INVENTADA)
    fixas = [(-40, -1585, 58, 58, 640, .35, 0, 'TORRE LAJEADO'), (-285, -1560, 40, 40, 430, .2, 2, ''), (-110, -1905, 38, 38, 390, -.3, 2, ''), (-410, -1790, 44, 44, 470, .1, 1, ''), (120, -1760, 46, 40, 350, .5, 3, ''),
             (60, 330, 44, 44, 360, -.39, 0, ''), (-120, 180, 40, 40, 300, -.39, 1, ''), (330, 120, 42, 42, 280, -.39, 3, ''), (-300, -700, 40, 40, 310, .1, 2, ''), (-120, -560, 40, 36, 270, .1, 4, ''), (-330, -470, 38, 38, 250, .1, 1, ''),
             (840, -820, 60, 34, 210, .55, 5, ''), (-640, 250, 40, 40, 230, 0, 3, '')]
    for x, y, w, l, h, a, t, n in fixas:
        g = Point(x, y).buffer(max(w, l) * .6)
        if g.distance(eixo) < 24: print('AVISO: torre fixa perto demais da pista', x, y, round(g.distance(eixo))); continue
        T.append([x, y, w, l, h, round(a, 2), t, n]); ocup.append(g)
    cand = []
    for o in B:
        g = Polygon(o['p']).buffer(0)
        if g.is_empty or g.area < 140: continue
        c = g.centroid; z = zona(c)
        if not z or c.distance(IGREJA) < 95 or PRACA.intersects(g) or FAB.intersects(g) or c.distance(LYALL) < 75 or c.distance(GALO) < 55: continue
        cand.append((g, c, z))
    rnd.shuffle(cand)
    for g, c, (pz, z, dz) in cand:
        if rnd.random() > pz * 1.25: continue
        r = g.minimum_rotated_rectangle; q = list(r.exterior.coords); a = math.atan2(q[1][1] - q[0][1], q[1][0] - q[0][0]); w = math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]); l = math.hypot(q[2][0] - q[1][0], q[2][1] - q[1][1])
        w, l = max(20, min(w * .8, 46)), max(20, min(l * .8, 46))
        fp = Point(c.x, c.y).buffer(max(w, l) * .62); de = fp.distance(eixo); ap = altEm(c)
        if de < (13 if ap < 6 else 26) or not cabe(fp, 22): continue     # rente à rua a torre pode ficar na calçada; no alto, a 26 m da pista
        if tv is not None and any(verde[i].intersects(fp) for i in tv.query(fp)): continue
        h = z[4] + (z[5] - z[4]) * (rnd.random() ** 1.25) * (1 - dz * .4)
        if w * l < 500: h *= .85
        T.append([round(c.x, 1), round(c.y, 1), round(w, 1), round(l, 1), round(h), round(a, 2), rnd.choice([0, 0, 1, 2, 2, 3, 3, 4, 6, 6]), '']); ocup.append(fp)
    print('torres', len(T), 'mais alta', max(t[4] for t in T), 'a menos de 60 m da pista', sum(1 for t in T if Point(t[0], t[1]).distance(eixo) < 60))
    # o prédio de hoje que fica embaixo de uma torre sai do 3D da pista
    tt = STRtree(ocup); n0 = len(D['b3']); D['b3'] = [b for b in D['b3'] if not any(ocup[i].intersects(Polygon(list(zip(b[3][::2], b[3][1::2]))).buffer(0)) for i in tt.query(Polygon(list(zip(b[3][::2], b[3][1::2])))))]
    # 2075: os prédios da beira da pista também cresceram. Só cresce o que fica a mais de 16 m do eixo (a pista não passa por cima) e fora da praça, da igreja e da fábrica
    cres = 0
    for b in D['b3']:
        g = Polygon(list(zip(b[3][::2], b[3][1::2]))).buffer(0); c = g.centroid
        if g.distance(eixo) < 16 or c.distance(IGREJA) < 95 or FAB.intersects(g) or 'Igreja' in b[2] or g.area < 90: continue
        z = zona(c)
        if z and rnd.random() < z[0] * .8: b[0] = round(min(max(b[0] * rnd.uniform(1.6, 3.4), 14 + rnd.random() * 30), 95), 1); cres += 1
    print('prédios da pista:', n0, '->', len(D['b3']), 'cresceram', cres)
    # fábrica da Fruti: o contorno dos galpões de hoje (o prédio de 2075 é montado em futuro.js no mesmo lugar)
    fab = [[round(v, 1) for p in Polygon(o['p']).buffer(0).simplify(1.5).exterior.coords[:-1] for v in p] for o in B if o['n'] == 'Fruki' or (FAB.contains(Polygon(o['p']).buffer(0).centroid) and Polygon(o['p']).area > 400)]
    D['b3'] = [b for b in D['b3'] if not (b[2] == 'Fruti' or FAB.contains(Polygon(list(zip(b[3][::2], b[3][1::2]))).centroid))]
    # eixo da BR-386 (média das pistas da rodovia ao longo de uma guia), para o trem magnético
    guia = LineString([(-1300, -1900), (-900, -1600), (-430, -1330), (-60, -1090), (500, -810), (700, -700), (850, -560), (900, -300), (905, 200), (960, 700), (1010, 1250)]); tr_ = [Point(p) for c, n, q in D['roads'] if c == 'trunk' for p in zip(q[::2], q[1::2])]
    import collections
    R_ = json.load(open(f'{S}/roadsG.json')); tr_ = [Point(p) for c, n, q, _ in R_ if c == 'trunk' for p in q if -1500 < p[0] < 1250 and -2500 < p[1] < 1500]; trem = []
    for u in range(0, int(guia.length), 50):
        g0 = guia.interpolate(u); pr = [p for p in tr_ if p.distance(g0) < 60 and abs(guia.project(p) - u) < 45]
        if len(pr) > 1: trem.append([round(sum(p.x for p in pr) / len(pr), 1), round(sum(p.y for p in pr) / len(pr), 1)])
    print('fábrica: galpões', len(fab), 'trem: pontos', len(trem))
    json.dump(D, open('data26.json', 'w'), separators=(',', ':'), ensure_ascii=False)
    C['fut'] = {'torres': T, 'fab': fab, 'trem': trem}; json.dump(C, open(f'{PASTA}/circuito.json', 'w'), separators=(',', ':'), ensure_ascii=False)
else:
    H = json.load(open('horizonte/cidade26.json')); H = json.loads(zlib.decompress(base64.b64decode(H['z']))) if 'z' in H else H
    T = C['fut']['torres']; pes = [Point(t[0], t[1]).buffer(max(t[2], t[3]) * .62 + 4) for t in T]; tt = STRtree(pes); b = H['b']; out = []; fora = cres = 0
    for i in range(0, len(b), 8):
        x, y, a, w, l, h, z, c = b[i:i + 8]; p = Point(x, y)
        if any(pes[j].distance(p) < max(w, l) * .5 for j in tt.query(p.buffer(max(w, l) * .5 + 1))): fora += 1; continue
        if FAB.buffer(25).contains(p): fora += 1; continue     # a fábrica da Fruti é montada em futuro.js
        zo = zona(p)
        if p.distance(IGREJA) > 110 and not FAB.contains(p):
            if zo and h >= 9 and rnd.random() < .75: h = round(min(h * rnd.uniform(1.4, 2.8), 120), 1); cres += 1
            elif zo and h < 9 and min(w, l) > 9 and rnd.random() < zo[0] * .55: h = round(rnd.uniform(16, 48), 1); cres += 1     # casa que virou prédio
            elif h >= 12 and rnd.random() < .5: h = round(h * rnd.uniform(1.2, 1.9), 1); cres += 1
        out += [x, y, a, w, l, h, z, c]
    H['b'] = out; print('cidade do fundo:', len(b) // 8, '->', len(out) // 8, 'embaixo de torre', fora, 'cresceram', cres)
    z = base64.b64encode(zlib.compress(json.dumps(H, separators=(',', ':')).encode(), 9)).decode(); open('horizonte/cidade26.json', 'w').write(json.dumps({'z': z}))
