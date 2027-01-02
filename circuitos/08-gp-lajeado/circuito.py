# Circuito 8, GP Lajeado (só no Kart 3D): anel de 3 voltas feito com trechos das pistas 4 e 7.
#   python3 circuitos/08-gp-lajeado/circuito.py   ->  data8.json e circuitos/08-gp-lajeado/circuito.json (medidas que circuitos/08-gp-lajeado/circuito.js usa)
# Trecho A = pista 4 (Av. Piraí, curva do Sicredi, Alberto Pasqualini para o sul e retorno do Faleiro);
# trecho B = pista 7 (Alberto Pasqualini para o norte, viaduto, shopping, Lyall, Visconde de Tamandaré, Av. Piraí).
# As duas emendas são curvas de Hermite (tangentes iguais às dos trechos). O s = 0 fica na Av. Piraí; a largada é CIR.sz.
import json, math, re, os
import numpy as np
K = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')
A4, B4, A7, B7 = 1936, 3950, 4950, 6736          # s de cada pista onde o trecho começa e termina
def le(i):
    D = json.load(open(f'{K}/data{i}.json')); t = np.array(D['tk'], float); return D, t
D4, t4 = le(4); D7, t7 = le(7); DS = 2
R = open(f'{K}/scripts/motor/relevos.js', encoding='utf8').read()
def rel(n): m = re.search(r'[{,]%d:\[([-\d,]+)\]' % n, R); return np.array(m.group(1).split(','), float) / 10
R4, R7 = rel(4), rel(7)
def cota4(s): q = s / (len(t4) * DS / len(R4)); return np.interp(q % len(R4), np.arange(len(R4) + 1), np.r_[R4, R4[0]])
def cota7(s): return np.interp(s / 10, np.arange(len(R7)), R7)
def trecho(t, a, b, cota): i = np.arange(int(round(a / DS)), int(round(b / DS)) + 1); return np.c_[t[i], cota(i * DS)]
A = trecho(t4, A4, B4, cota4); B = trecho(t7, A7, B7, cota7)
def emenda(P, Q):
    p, q = P[-1], Q[0]; d = np.hypot(*(q[:2] - p[:2])); u = P[-1, :2] - P[-4, :2]; v = Q[3, :2] - Q[0, :2]; u = u / np.hypot(*u) * d; v = v / np.hypot(*v) * d
    n = max(2, int(round(d / DS))); o = []
    for k in range(1, n):
        f = k / n; h1, h2, h3, h4 = 2*f**3 - 3*f**2 + 1, f**3 - 2*f**2 + f, -2*f**3 + 3*f**2, f**3 - f**2
        xy = h1 * p[:2] + h2 * u + h3 * q[:2] + h4 * v; r = p + (q - p) * (f * f * (3 - 2 * f)); r[:2] = xy; r[5:7] = (p if f < .5 else q)[5:7]; o.append(r)
    return np.array(o)
E1 = emenda(A, B); E2 = emenda(B, A)
P = np.r_[A, E1, B, E2]; print('emendas', len(E1) * DS, len(E2) * DS, 'm; salto de cota', round(B[0, 7] - A[-1, 7], 2), round(A[0, 7] - B[-1, 7], 2))
# o relevo das duas pistas difere um pouco nas emendas: reparte a diferença ao longo de cada emenda (já feito pela interpolação) 
# Mão dupla na Alberto Pasqualini. Em quase toda a avenida as pistas 4 e 7 já andam cada uma na sua pista (14 a 18 m entre
# os eixos): ali nada sai do lugar, para a rua continuar onde o cenário foi feito. Só onde as duas passam pelo mesmo
# asfalto (embaixo do viaduto e no cruzamento perto da Desco) cada sentido vai para a sua direita o mínimo para caberem
# duas faixas estreitas lado a lado, sem subir em calçada, muro ou jardim.
SEP = 7.4; n = len(P)
def tang(Q): d = np.roll(Q, -3, 0) - np.roll(Q, 3, 0); return d / np.hypot(d[:, 0], d[:, 1])[:, None]
def curv(Q): t = tang(Q); a = np.arctan2(t[:, 1], t[:, 0]); d = np.roll(a, -8) - np.roll(a, 8); return np.abs((d + np.pi) % (2 * np.pi) - np.pi)
ap = int(np.argmax(np.where(np.arange(n) < len(A), curv(P[:, :2]), 0)))                    # ápice do retorno do Faleiro
longe = lambda i, j: min(abs(i - j), n - abs(i - j))
def pares(Q):
    t = tang(Q); o = {}
    for i in range(n):
        if longe(i, ap) < 60: continue                                                       # as duas pernas do retorno se encontram mesmo
        d = np.hypot(Q[:, 0] - Q[i, 0], Q[:, 1] - Q[i, 1]); d[(t @ t[i]) > -.6] = 1e9
        for k in range(-100, 101): d[(i + k) % n] = 1e9
        for k in range(-60, 61): d[(ap + k) % n] = 1e9
        j = int(d.argmin())
        if d[j] < 40: o[i] = (j, d[j])
    return o
XY = P[:, :2].copy()
# Cruzamento: logo ao norte do viaduto quem sobe a avenida dobra à esquerda para o shopping e corta a pista de quem desce.
# É um cruzamento de verdade (a pista é um oito). Ali os dois ramos ficam no lugar, sem canteiro, calçada nem torcida.
i0 = len(A) + len(E1)
def cruza():
    a = XY[:len(A)]; b = XY[i0:i0 + len(B)]
    for i in range(len(a) - 1):
        for j in range(len(b) - 1):
            p, r_, q, s_ = a[i], a[i + 1] - a[i], b[j], b[j + 1] - b[j]; den = r_[0] * s_[1] - r_[1] * s_[0]
            if abs(den) < 1e-9: continue
            u = ((q - p)[0] * s_[1] - (q - p)[1] * s_[0]) / den; v = ((q - p)[0] * r_[1] - (q - p)[1] * r_[0]) / den
            if 0 <= u < 1 and 0 <= v < 1 and abs(den) / (np.hypot(*r_) * np.hypot(*s_)) > .3: return p + u * r_, i, i0 + j
X0, iXa, iXb = cruza(); print('cruzamento em', X0.round(1), 's', iXa * DS, 'e', iXb * DS)
dX = lambda i: float(np.hypot(*(XY[i] - X0)))
sua = lambda v: (lambda k: k * k * (3 - 2 * k))(min(1., max(0., v)))
for it in range(60):
    t = tang(XY); r = np.c_[-t[:, 1], t[:, 0]]; pr = pares(XY); m = np.zeros(n)
    for i, (j, d) in pr.items():
        q = float((XY[j] - XY[i]) @ r[i])                                                    # o outro sentido tem de ficar SEP à esquerda (q = -SEP)
        if d < 12 and abs(float((XY[j] - XY[i]) @ t[i])) < 3 and q > -SEP: m[i] = ((SEP + q) / 2 + .05) * sua((dX(i) - 14) / 22)
    if m.max() < .06: break
    k = np.ones(13) / 13; m = np.maximum(m, np.convolve(np.r_[m[-6:], m, m[:6]], k, 'valid')); m = np.convolve(np.r_[m[-6:], m, m[:6]], k, 'valid')
    XY += r * m[:, None] * .6
dl = np.hypot(*(XY - P[:, :2]).T); print('deslocados:', [(int(i) * 2, round(float(dl[i]), 1)) for i in range(0, n, 10) if dl[i] > .3])
print('maior deslocamento lateral', round(float(np.hypot(*(XY - P[:, :2]).T).max()), 1), 'm; pontos deslocados mais de 0,5 m:', int((np.hypot(*(XY - P[:, :2]).T) > .5).sum()) * DS, 'm')
P[:, :2] = XY; pr = pares(XY); t = tang(XY); r = np.c_[-t[:, 1], t[:, 0]]
for i, (j, d) in pr.items():
    if d > 30 or dX(i) < 45: continue
    if (XY[j] - XY[i]) @ r[i] >= 0: continue   # ao norte do cruzamento os ramos já se afastam
    mh = .4 + .9 * min(1, max(0, (d - SEP) / 5))                                             # meio canteiro: 0,4 m onde aperta, 1,3 m no resto
    P[i, 3] = d / 2 - .1; P[i, 5] = 4; P[i, 2] = min(max(P[i, 2], 5.0) if d > 11 else P[i, 2], P[i, 3] - mh); P[i, 4] = max(P[i, 4], P[i, 2] + 1.4)
zc = [i for i in range(n) if dX(i) < 45]
for i in zc:                                                                                 # boca do cruzamento: só asfalto
    w = 1 - sua((dX(i) - 30) / 15); h = min(P[i, 2], 4.6); P[i, 2] = P[i, 2] * (1 - w) + h * w
    for c, tc in ((3, 5), (4, 6)):
        P[i, c] = P[i, c] * (1 - w) + (P[i, 2] + .25) * w
        if w > .5: P[i, tc] = 2                                                              # 2 = boca de rua: asfalto corrido, sem meio-fio
zm = float(np.mean([P[iXa, 7], P[iXb, 7]]))                                                  # mesma cota nos dois ramos
for i in zc: w = 1 - sua((dX(i) - 12) / 33); P[i, 7] = P[i, 7] * (1 - w) + zm * w
print('cota do cruzamento', round(zm, 2), 'ramos', round(float(P[iXa, 7]), 2), round(float(P[iXb, 7]), 2))
ii = sorted(i for i, (j, d) in pr.items() if d <= 30 and dX(i) >= 45 and (XY[j] - XY[i]) @ r[i] < 0); fx = [[ii[0], ii[0]]]
for i in ii[1:]:
    if i - fx[-1][1] > 3: fx.append([i, i])
    else: fx[-1][1] = i
print('faixas (índice x 2 = s aproximado):', [(a * DS, b * DS) for a, b in fx])
dd = [d for i, (j, d) in pr.items()]; print('mão dupla:', len(pr) * DS, 'm de pista com o outro sentido ao lado; distância entre eixos', round(min(dd), 1), 'a', round(float(np.median(dd)), 1))
x = np.r_[P[:, 0], P[0, 0]]; y = np.r_[P[:, 1], P[0, 1]]; s = np.r_[0, np.cumsum(np.hypot(np.diff(x), np.diff(y)))]; L0 = s[-1]; N = int(round(L0 / DS)); ds = L0 / N
ss = np.arange(N) * ds; T = np.zeros((N, 8))
for c in range(8):
    col = np.r_[P[:, c], P[0, c]]
    T[:, c] = col[np.minimum(np.searchsorted(s, ss, 'right') - 1, len(P) - 1)] if c in (5, 6) else np.interp(ss, s, col)
# ajuste fino: passo exato de 2 m (o jogo usa L = N x 2)
for _ in range(60):
    d = np.roll(T[:, :2], -1, 0) - T[:, :2]; l = np.hypot(d[:, 0], d[:, 1]); e = (l - DS)[:, None] * d / l[:, None] * .25; T[:, :2] += e - np.roll(e, 1, 0)
l = np.hypot(*(np.roll(T[:, :2], -1, 0) - T[:, :2]).T); print('N', N, 'L', N * DS, 'passo', l.min().round(3), l.max().round(3), 'escala', round(ds / DS, 5))
sA = lambda s4: (s4 - A4) / ds * DS                              # s da pista 4 -> s da pista 8
oB = s[len(A) + len(E1)] / ds * DS; sB = lambda s7: oB + (s7 - A7) / ds * DS  # s da pista 7 -> s da pista 8
D = {k: D7[k] for k in ('lm', 'box', 'roads', 'blds', 'b3', 'far', 'water', 'br', 'bx')}
D['tk'] = [[round(r[0], 2), round(r[1], 2), round(r[2], 2), round(r[3], 2), round(r[4], 2), int(r[5]), int(r[6])] for r in T]
D['elv'] = [round(v, 2) for v in T[:, 7]]; D['mall'] = [round(sB(D7['mall'][0])), round(sB(D7['mall'][1]))]; D['s0'] = 0
json.dump(D, open(f'{K}/data8.json', 'w'), ensure_ascii=False, separators=(',', ':'))
# relevo em decímetros a cada 10 m, como em scripts/motor/relevos.js
z = T[:, 7]; n10 = N * DS // 10; rv = [int(round(v * 10)) for v in np.interp(np.arange(n10) * (N * DS / n10), np.arange(N + 1) * DS, np.r_[z, z[0]])]
ss0 = np.arange(N) * DS; kk = N * DS / L0; dupla = [[int(a * DS * kk) + 8, int(b * DS * kk) - 8] for a, b in fx]
GALO = np.array([-176.0, -958.0])                                                         # frente da Galo Pneus (Av. Sen. Alberto Pasqualini, 830), lado oeste
dg = np.hypot(*(T[:, :2] - GALO).T); sG = int(np.where(ss0 < 1600, dg, 1e9).argmin()) * DS; sz = int(np.where(ss0 > 1700, dg, 1e9).argmin()) * DS; print('Galo Pneus: s', sG, '(sentido sul); largada em s', sz)
M = dict(dupla=dupla, galo=sG, sz=sz, cruz=[int(iXa * DS * kk), int(iXb * DS * kk)], A4=A4, B4=B4, A7=A7, B7=B7, oB=round(float(oB), 1), k=round(float(DS / ds), 5), L=N * DS, relevo=rv)
json.dump(M, open(f'{K}/circuitos/08-gp-lajeado/circuito.json', 'w'), separators=(',', ':')); print({k: v for k, v in M.items() if k != 'relevo'}, 'mall', D['mall'], 'cota', z.min().round(1), z.max().round(1))
