# Circuito 25: "Fundo do Taquari". Um tubo de vidro pelo leito do Rio Taquari, do nordeste da cidade até depois do centro.
# O tubo serpenteia dentro do rio e muda de fundura o tempo todo: F = no fundo, S = logo abaixo da superfície,
# M = meio fora da água (linha d'água na altura do kart), A = trecho ao ar livre, por cima da água.
# Real: o curso do rio (linha e polígono "Rio Taquari" do mapa) e a ponte da BR-386. INVENTADOS: o tubo e a fundura do rio
# (não há medição pública do leito). O "chão" desta pista é o nível da água; a pista fica em chão + alt (base scripts/tubo.js).
# python3 circuitos/25-fundo-do-taquari/circuito.py <pasta com os dados baixados>   ->  data25.json (raiz) e circuitos/25-fundo-do-taquari/circuito.json
# Dados abertos: Overture Maps / OpenStreetMap (ODbL), Copernicus DEM GLO-30.
import sys, json, math, numpy as np
from shapely.geometry import shape, Polygon, LineString, Point, box
from shapely.ops import linemerge
from shapely import transform
from scipy.ndimage import map_coordinates, gaussian_filter1d
S = sys.argv[1]; DS = 2; LON, LAT = -51.965, -29.462; MX = 111320 * math.cos(math.radians(29.462)); MY = 110540
M_ = lambda a: np.c_[(a[:, 0] - LON) * MX, (LAT - a[:, 1]) * MY]
AG = json.load(open(f'{S}/water.json')); LN = []; POL = None
for o in AG:
    if (o.get('names') or {}).get('primary') != 'Rio Taquari': continue
    g = shape(o['geometry'])
    if g.geom_type == 'LineString': LN.append(transform(g, M_))
    elif g.geom_type == 'MultiPolygon': POL = transform(g, M_).intersection(box(-4000, -6500, 6000, 7500))
rio = linemerge(LN); assert rio.geom_type == 'LineString'; BORDA = POL.boundary
# ---------- eixo: do metro D0 ao D1 do rio (contado de montante), serpenteando sem chegar a 28 m da margem ----------
D0, D1 = 7300, 15700
d = np.arange(D0, D1, 4); Cn = np.array([rio.interpolate(v).coords[0] for v in d]); Cn = np.c_[gaussian_filter1d(Cn[:, 0], 40), gaussian_filter1d(Cn[:, 1], 40)]
Tn = np.gradient(Cn, axis=0); Tn /= np.hypot(*Tn.T)[:, None]; Nn = np.c_[-Tn[:, 1], Tn[:, 0]]
mw = gaussian_filter1d(np.array([BORDA.distance(Point(p)) for p in Cn]), 25); u = d - D0
of = np.clip(mw - 28, 0, 46) * np.sin(u / 820 * 2 * math.pi + .6) * (.55 + .45 * np.sin(u / 1900 * 2 * math.pi))
Q = Cn + Nn * of[:, None]; Q = np.c_[gaussian_filter1d(Q[:, 0], 12), gaussian_filter1d(Q[:, 1], 12)]
l = np.r_[0, np.cumsum(np.hypot(*np.diff(Q, axis=0).T))]; N = int(l[-1] // DS); s = np.arange(N) * DS; Q = np.c_[np.interp(s, l, Q[:, 0]), np.interp(s, l, Q[:, 1])]; L = N * DS
T = np.gradient(Q, axis=0); T /= np.hypot(*T.T)[:, None]; K = np.gradient(np.unwrap(np.arctan2(T[:, 1], T[:, 0]))) / DS; eixo = LineString(Q)
print('N', N, 'comprimento', L, 'raio mínimo', round(1 / np.abs(K).max()), 'margem mínima', round(min(BORDA.distance(Point(Q[i])) for i in range(0, N, 10))))
em = lambda x, y: int(np.hypot(Q[:, 0] - x, Q[:, 1] - y).argmin()) * DS
IS = 120; IFIM = L - 120; PONTE = em(1092, 770)   # a fila da largada ocupa uns 50 m atrás da linha: com menos de 100 m ela dava a volta e caía no fim da pista
# ---------- fundura: [começa em, modo]; alturas em relação à água ----------
ZM = {'F': -11, 'S': -6.5, 'M': -1.3, 'A': 2.6}
# o trecho ao ar livre fica sempre entre dois trechos meio fora da água: são só 3,9 m de subida, sem rampa forte
PL = [(0, 'M'), (260, 'S'), (620, 'F'), (1350, 'S'), (1750, 'M'), (2180, 'A'), (2400, 'M'), (2520, 'F'), (2950, 'S'), (3250, 'M'), (3750, 'F'), (4800, 'S'), (5050, 'M'), (5260, 'A'), (5480, 'M'), (5900, 'F'), (6700, 'S'), (7000, 'M'), (7330, 'A'), (7550, 'M')]
modo = np.empty(N, 'U1'); alt = np.zeros(N)
for i, (a, m) in enumerate(PL):
    b = PL[i + 1][0] if i + 1 < len(PL) else 1e9; q = (s >= a) & (s < b); modo[q] = m; alt[q] = ZM[m]
alt = gaussian_filter1d(alt, 38, mode='nearest')
# saltos (INVENTADOS): uma lomba 35 m depois de cada saída para o ar livre; rampa de 16 m que sobe 1,1 m e cai em 6 m (como na pista 23)
SALTOS = [a + 70 for a, m in PL if m == 'A']
for s0 in SALTOS: dd = s - s0; u = np.clip(1 + dd / 16, 0, 1) * (dd <= 0) + np.clip(1 - dd / 6, 0, 1) * (dd > 0); alt = alt + 1.1 * u * u * (3 - 2 * u)
def trechos(m):
    r = []; a = None
    for k in range(N + 1):
        v = k < N and m[k]
        if v and a is None: a = k
        if not v and a is not None: r.append([a * DS, k * DS]); a = None
    return r
print('ponte', PONTE, modo[PONTE // DS], 'rampa máx %', round(float(np.abs(np.gradient(alt) / DS).max() * 100), 1))
# pela altura de verdade (depois das rampas): fechado = o teto do tubo (TETO m acima do piso) fica debaixo d'água;
# meio = piso abaixo ou rente à água, com o vidro aparecendo por cima dela; ar = piso acima da água, sem tubo
TETO = 5.4; FECH = alt + TETO < -.3; AR = alt > .35; MEIO = ~FECH & ~AR
print('fechado', trechos(FECH), 'meio', trechos(MEIO), 'ar', trechos(AR), 'saltos', SALTOS)
# ---------- chão = nível da água (o DEM mede a superfície do rio); um valor só, para a água ficar plana ----------
zs = np.load(f'{S}/solo.npy'); ZR = float(np.median(map_coordinates(zs, [(Q[:, 1] + 8300) / 20, (Q[:, 0] + 8300) / 20], order=1))); e = np.full(N, ZR)
HW = 5.6; hw = np.full(N, HW); W = hw + .45   # 11,2 m de asfalto: com 8,8 m os oito karts se batiam o tempo todo
x0, x1, y0, y1 = Q[:, 0].min() - 170, Q[:, 0].max() + 170, Q[:, 1].min() - 170, Q[:, 1].max() + 170
R = json.load(open(f'{S}/roadsG.json')); roads = []
for c, n, q, _ in R:
    if c in ('footway', 'path', 'steps', 'cycleway', 'track', 'service', 'pedestrian') or c is None or len(q) < 2: continue
    if LineString(q).distance(eixo) < 330: roads.append([c, n, [round(v, 1) for p in q for v in p]])
agua = []; cx = Polygon([(x0 - 300, y0 - 300), (x1 + 300, y0 - 300), (x1 + 300, y1 + 300), (x0 - 300, y1 + 300)])
for o in AG:
    ge = o['geometry']
    if ge['type'] not in ('Polygon', 'MultiPolygon'): continue
    for pl in ([ge['coordinates']] if ge['type'] == 'Polygon' else ge['coordinates']):
        q = Polygon([((a - LON) * MX, (LAT - b) * MY) for a, b, *_ in pl[0]]).buffer(0)
        if q.is_empty or q.distance(eixo) > 700: continue
        q = q.intersection(cx).simplify(1.2)
        for r in getattr(q, 'geoms', [q]):
            if r.geom_type == 'Polygon' and r.area > 60: agua.append([round(v, 1) for p in r.exterior.coords for v in p])
print('águas', len(agua), 'ruas', len(roads), 'nível da água', round(ZR, 2))
D = {'lm': [], 'box': [round(x0), round(x1), round(y0), round(y1)], 'roads': roads, 'blds': [],
     'tk': [[round(float(Q[i, 0]), 2), round(float(Q[i, 1]), 2), round(float(hw[i]), 2), round(float(W[i]), 2), round(float(W[i]), 2), 4, 4] for i in range(N)],
     'b3': [], 'far': [], 's0': IS, 'fin': IFIM, 'water': [], 'br': [], 'elv': [round(float(v), 2) for v in e]}
json.dump(D, open('data25.json', 'w'), separators=(',', ':'), ensure_ascii=False)
q4 = np.arange(0, L, 4)
# margens: a cada 8 m, a distância do eixo até a margem de cada lado (lado negativo e positivo da normal), para leito.js
# desenhar a água e o fundo só até a beira. A água do rio é toda de leito.js: o mapa da pista vai sem 'water', senão a água
# do motor cobriria os trechos em que o tubo fica abaixo da linha d'água.
NR = np.c_[-T[:, 1], T[:, 0]]
def beira(i, sd):
    r = LineString([Q[i], Q[i] + NR[i] * sd * 420]).intersection(BORDA)
    return 420 if r.is_empty else min(420, round(Point(Q[i]).distance(r)))
MG = [[beira(i, -1), beira(i, 1)] for i in range(0, N, 4)]
print('margem: mais perto', min(min(m) for m in MG), 'mais longe', max(max(m) for m in MG))
# clareiras: círculos que cobrem o rio de margem a margem (um a cada 40 m), para o motor não plantar árvore nem capim na água
LIMPA = []
for k in range(0, len(MG), 5):
    i = k * 4; e_, d_ = MG[k]; c = Q[i] + NR[i] * (d_ - e_) / 2; LIMPA.append([round(float(c[0])), round(float(c[1])), round((e_ + d_) / 2 + 8)])
C = dict(L=L, sz=IS, fin=IFIM, mg=MG, limpa=LIMPA, saltos=SALTOS, teto=TETO, raio=HW + .45, fech=trechos(FECH), meio=trechos(MEIO), ar=trechos(AR), ponte=PONTE, za=round(ZR, 2), fundo=13, passo=DS, modo=''.join(modo), zm=ZM,
         F=trechos(modo == 'F'), S=trechos(modo == 'S'), M=trechos(modo == 'M'), A=trechos(modo == 'A'),
         alt=[round(v * 10) for v in np.interp(q4, s, alt).tolist()], relevo=[round(v * 10) for v in np.interp(q4, s, e).tolist()])
json.dump(C, open(__file__.replace('.py', '.json'), 'w'), separators=(',', ':')); print({k: v for k, v in C.items() if k not in ('relevo', 'alt', 'modo', 'mg', 'limpa')})
