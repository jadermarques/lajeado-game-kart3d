# Circuito 11, Minuano (só no Kart 3D): anel de 2 voltas com a primeira metade da pista 7 (Benjamin, Parque dos Dick, beira do
# Taquari, Matriz, Júlio) fechado pelo contorno do Pirâmide, da pista 6 (mesmo asfalto da pista 1).
#   python3 circuitos/10-minuano/circuito.py   ->  data11.json e circuitos/10-minuano/circuito.json (medidas que circuitos/10-minuano/circuito.js usa)
# A distância s da pista 7 é mantida de 0 a A7: as tabelas de cenário da 7 servem sem conta nenhuma.
import json, math, re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'); DS = 2.0
le = lambda i: json.load(open(f'{R}/data{i}.json')); D7, D6 = le(7), le(6)
txt = open(f'{R}/scripts/motor/relevos.js').read()
def rel(n): return [int(v) / 10 for v in re.search(r'[{,]' + str(n) + r':\[(-?\d[^\]]*)\]', txt).group(1).split(',')]
R7, R6 = rel(7), rel(6)
def cota(t, s): i = s / 10; a = int(i); f = i - a; return t[a % len(t)] * (1 - f) + t[(a + 1) % len(t)] * f
def acum(T):
    S = [0]
    for p, q in zip(T, T[1:]): S.append(S[-1] + math.dist(p[:2], q[:2]))
    return S
T7, T6 = D7['tk'], D6['tk']; S7, S6 = acum(T7), acum(T6)
perto = lambda T, x, y, a, b: min(range(a, b), key=lambda i: math.hypot(T[i][0] - x, T[i][1] - y))
i7 = min(range(len(S7)), key=lambda i: abs(S7[i] - 4540))
j0 = perto(T6, *T7[i7][:2], 1100, 1300)                 # onde a pista 6 passa no mesmo ponto da Júlio
k0 = perto(T6, *T7[0][:2], 0, 80)                       # e onde ela passa no começo da pista 7
z0 = cota(R7, S7[i7]) - cota(R6, S6[j0]); z1 = cota(R7, 0) - cota(R6, S6[k0])
print('emenda', S7[i7], S6[j0], math.dist(T7[i7][:2], T6[j0][:2]), '|', S6[k0], math.dist(T7[0][:2], T6[k0][:2]), 'cotas', z0, z1)
# na pista 6 a Júlio segue para oeste em s ~2480; o contorno do Pirâmide é o da pista 1, que volta para a Benjamin
T1 = json.load(open(f'{R}/data.json'))['tk']; S1 = acum(T1)
a1 = perto(T1, *T7[i7][:2], 600, len(T1)); b1 = perto(T1, *T7[0][:2], 0, 80)
print('pista 1', S1[a1], S1[b1], math.dist(T1[a1][:2], T7[i7][:2]), math.dist(T1[b1][:2], T7[0][:2]))
liga = [list(p) for p in T1[a1 + 1:]] + [list(p) for p in T1[:b1]]
P = [list(p) for p in T7[:i7 + 1]] + liga
# as emendas ficam sem degrau: posição e larguras passam aos poucos de uma pista para a outra em 24 m
def alisa(P, c, n=12):
    N = len(P); Q = [p[:] for p in P]
    for _ in range(12):
        A = [p[:] for p in Q]
        for d in range(-n, n + 1):
            i = (c + d) % N; w = .5 * (1 - abs(d) / (n + 1))
            for k in range(5): Q[i][k] = A[i][k] * (1 - w) + (A[i - 1][k] + A[(i + 1) % N][k]) / 2 * w
    return Q
P = alisa(alisa(P, i7), 0, 6)
S = acum(P + [P[0]]); L = S[-1]; N = round(L / DS)
def em(s):
    s %= L; lo, hi = 0, len(P)
    while hi - lo > 1:
        m = (lo + hi) // 2
        if S[m] <= s: lo = m
        else: hi = m
    f = (s - S[lo]) / max(1e-9, S[lo + 1] - S[lo]); a, b = P[lo], P[(lo + 1) % len(P)]
    return [round(a[k] + (b[k] - a[k]) * f, 2) for k in range(5)] + (a if f < .5 else b)[5:7]
tk = [em(i * L / N) for i in range(N)]
# relevo: o da pista 7 até a emenda; no contorno, reta suave até a cota da largada da 7 (o Copernicus dá 48 m dos dois lados)
A7 = S7[i7]; rl = []; ZA, ZB = cota(R7, A7), cota(R7, 0)
for i in range(round(L / 10)):
    s = i * L / round(L / 10)
    if s <= A7: z = cota(R7, s)
    else: u = (s - A7) / (L - A7); z = ZA + (ZB - ZA) * u * u * (3 - 2 * u)
    rl.append(round(z * 10))
passo = [math.dist(tk[i][:2], tk[(i + 1) % N][:2]) for i in range(N)]
def curva(i): a, b, c = tk[i - 3], tk[i], tk[(i + 3) % N]; v = math.atan2(c[1] - b[1], c[0] - b[0]) - math.atan2(b[1] - a[1], b[0] - a[0]); return abs(math.atan2(math.sin(v), math.cos(v))) / 6
print('N', N, 'L', N * DS, 'passo', min(passo), max(passo), 'raio mínimo', 1 / max(curva(i) for i in range(N)), 'cotas', min(rl) / 10, max(rl) / 10)
D = {k: D7[k] for k in ('lm', 'box', 'roads', 'blds', 'b3', 'far', 'water', 'br', 'bx')}
D.update(tk=tk, s0=0); 
if 'elv' in D7: D['elv'] = [round(cota([r / 10 for r in rl], i * DS), 2) for i in range(N)]
json.dump(D, open(f'{R}/data11.json', 'w'), separators=(',', ':'), ensure_ascii=False)
json.dump({'A7': A7, 'L': N * DS, 'o6': round(A7 - S6[j0], 1), 's6': round(S6[j0], 1), 'relevo': rl}, open(f'{R}/circuitos/10-minuano/circuito.json', 'w'), separators=(',', ':'))
