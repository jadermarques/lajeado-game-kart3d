# Pista com bifurcação (pista 15): a lista de amostras de coleta.js tem a volta e, depois, um pedaço por atalho.
# Entre o fim de um pedaço e o começo do outro não há rua. Usado por horizontes.py e ruas.py.
import math
from shapely.geometry import LineString, MultiLineString
def salta(a, b): return math.hypot(a[1] - b[1], a[2] - b[2]) > 12
def linha(T, laco=False):
    P = [[]]
    for i, p in enumerate(T):
        if i and salta(T[i - 1], p): P.append([])
        P[-1].append((p[1], p[2]))
    if len(P) == 1: return LineString(P[0] + (P[0][:1] if laco else []))
    return MultiLineString(P)
