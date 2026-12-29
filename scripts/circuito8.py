# Circuito 8, GP Lajeado (só no Kart 3D): anel de 3 voltas feito com trechos das pistas 4 e 7.
#   python3 scripts/circuito8.py   ->  data8.json e scripts/circuito8.json (medidas que scripts/circuito8.js usa)
# Trecho A = pista 4 (Av. Piraí, curva do Sicredi, Alberto Pasqualini para o sul e retorno do Faleiro);
# trecho B = pista 7 (Alberto Pasqualini para o norte, viaduto, shopping, Lyall, Visconde de Tamandaré, Av. Piraí).
# As duas emendas são curvas de Hermite (tangentes iguais às dos trechos). O s = 0 fica na Av. Piraí; a largada é CIR.sz.
import json, math, re, os
import numpy as np
K = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
A4, B4, A7, B7 = 1936, 3950, 4950, 6736          # s de cada pista onde o trecho começa e termina
def le(i):
    D = json.load(open(f'{K}/data{i}.json')); t = np.array(D['tk'], float); return D, t
D4, t4 = le(4); D7, t7 = le(7); DS = 2
R = open(f'{K}/scripts/relevos.js', encoding='utf8').read()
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
# Mão dupla na Alberto Pasqualini: as pistas 4 e 7 passam quase pelo mesmo eixo em alguns pontos (embaixo do viaduto, 3 m).
# Aqui cada sentido é afastado para a sua direita até sobrar SEP entre os eixos, com o canteiro (grama) no meio.
SEP = 17.0; n = len(P)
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
for it in range(40):
    t = tang(XY); r = np.c_[-t[:, 1], t[:, 0]]; pr = pares(XY); m = np.zeros(n)
    for i, (j, d) in pr.items():
        if d < SEP: m[i] = (SEP - d) / 2 + .05
    if m.max() < .06: break
    k = np.ones(41) / 41; m = np.maximum(m, np.convolve(np.r_[m[-20:], m, m[:20]], k, 'valid')); m = np.convolve(np.r_[m[-20:], m, m[:20]], k, 'valid')
    XY += r * m[:, None] * .6
# Viaduto da BR-386: o vão é enviesado e deixa perto de 23 m livres. Ali os dois sentidos se centram no eixo da pista 7
# (que já passa no meio do vão) e o canteiro estreita.
TABV = [np.array([[-112, -1134], [-77, -1116], [-35, -1094], [5, -1074]]), np.array([[-118, -1150], [-66, -1127], [-28, -1106], [24, -1077]])]
i0 = len(A) + len(E1); B0 = P[i0:i0 + len(B), :2].copy(); tB = np.gradient(B0, axis=0); tB /= np.hypot(tB[:, 0], tB[:, 1])[:, None]; rB = np.c_[-tB[:, 1], tB[:, 0]]
def dseg(p, a, b): u = b - a; k = np.clip(((p - a) @ u) / (u @ u), 0, 1); return np.hypot(*(p - a - k[:, None] * u).T)
dv = sum(np.min([dseg(B0, T[k], T[k + 1]) for k in range(len(T) - 1)], 0) for T in TABV); cv = int(dv.argmin()); CV = B0[cv]; print('viaduto no eixo da pista 7:', CV.round(1))
SV_ = 10.6
for i in range(n):
    dc = np.hypot(*(XY[i] - CV)); w = float(np.clip((125 - dc) / 60, 0, 1)); w = w * w * (3 - 2 * w)
    if w <= 0: continue
    j = int(np.hypot(*(B0 - XY[i]).T).argmin()); sep = SEP + (SV_ - SEP) * w
    lado = 1 if i0 <= i < i0 + len(B) else -1
    alvo = B0[j] + rB[j] * lado * sep / 2 if lado > 0 else B0[j] + ((XY[i] - B0[j]) @ tB[j]) * tB[j] - rB[j] * sep / 2
    XY[i] = XY[i] * (1 - w) + alvo * w
    if w > .5: P[i, 4] = min(P[i, 4], 6.2); P[i, 3] = min(P[i, 3], 6.2)
P[:, :2] = XY; pr = pares(XY); t = tang(XY); r = np.c_[-t[:, 1], t[:, 0]]
for i, (j, d) in pr.items():
    if d > 30: continue
    assert (XY[j] - XY[i]) @ r[i] < 0, 'o outro sentido tem de ficar à esquerda'
    P[i, 3] = d / 2 - .15; P[i, 5] = 4; P[i, 2] = min(max(P[i, 2], 5.0), P[i, 3] - 1.3); P[i, 4] = max(P[i, 4], P[i, 2] + 1.4)
    if np.hypot(*(XY[i] - CV)) < 80: P[i, 4] = min(P[i, 4], 6.2)
ii = sorted(i for i, (j, d) in pr.items() if d <= 30); fx = [[ii[0], ii[0]]]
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
# relevo em decímetros a cada 10 m, como em scripts/relevos.js
z = T[:, 7]; n10 = N * DS // 10; rv = [int(round(v * 10)) for v in np.interp(np.arange(n10) * (N * DS / n10), np.arange(N + 1) * DS, np.r_[z, z[0]])]
kk = N * DS / L0; dupla = [[int(a * DS * kk) + 8, int(b * DS * kk) - 8] for a, b in fx]
M = dict(dupla=dupla, A4=A4, B4=B4, A7=A7, B7=B7, oB=round(float(oB), 1), k=round(float(DS / ds), 5), L=N * DS, relevo=rv)
json.dump(M, open(f'{K}/scripts/circuito8.json', 'w'), separators=(',', ':')); print({k: v for k, v in M.items() if k != 'relevo'}, 'mall', D['mall'], 'cota', z.min().round(1), z.max().round(1))
