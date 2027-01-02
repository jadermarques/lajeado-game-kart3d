# Relevo real dos circuitos 2 a 7 (só no Kart 3D). python3 scripts/mapas/relevos.py <pasta com os dados baixados>  ->  scripts/motor/relevos.js
# Copernicus DEM GLO-30 (margem de uns 2 m), sem telhados e copas; cota 0 = largada do circuito do centro.
import sys, json, math, numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter1d
S = sys.argv[1]; zs = np.load(f'{S}/solo.npy'); cru = np.load(f'{S}/cru.npy'); LIM = {2: .075, 3: .075}
PONTE = {2: [(4850, 5310), (6180, 6640)], 3: [(3392, 3852), (4720, 5180)], 5: [(7090, 7320)]}; VIAD = {5: [(1908, 2034, 7)]}
def le(q, T): return map_coordinates(q, [(T[:, 1] + 8300) / 20, (T[:, 0] + 8300) / 20], order=1)
out = {}; pon = {}
for c in range(2, 8):
    d = json.load(open(f'data{c}.json')); T = np.array([t[:2] for t in d['tk']]); N = len(T); volta = 'fin' not in d; a = le(zs, T).astype(float); r = le(cru, T); P = []
    for p, q in PONTE.get(c, []):
        i, j = p // 2, q // 2; e0 = float(np.median(a[i - 60:i - 10])); e1 = float(np.median(a[j + 10:j + 60]))
        a[i - 10:i + 1] = np.linspace(a[i - 10], e0, 11); a[j:j + 11] = np.linspace(e1, a[j + 10], 11); P.append((i, j, e0, e1))
    base = a.copy()
    for i, j, e0, e1 in P: base[i:j + 1] = np.linspace(e0, e1, j - i + 1)  # suaviza como se o vão não existisse
    base = gaussian_filter1d(base, 17, mode='wrap' if volta else 'nearest')
    for _ in range(400):  # rampa máxima de 13%, ou 7,5% onde a pista usa a BR-386
        g = np.diff(base, append=base[0] if volta else base[-1] + (base[-1] - base[-2])) / 2
        if np.abs(g).max() <= LIM.get(c, .13): break
        base = gaussian_filter1d(base, 6, mode='wrap' if volta else 'nearest')
    chao = base.copy(); tab = []
    for i, j, e0, e1 in P:
        n = j - i; u = np.linspace(0, 1, n + 1); arco = 2.2 * np.sin(np.pi * u) ** 2; tab.append([i * 2, j * 2, [round(float(v) * 10) for v in (base[i:j + 1] + arco)[::5]]])
        borda = np.clip(np.minimum(u, 1 - u) * n * 2 / 70, 0, 1); borda = borda * borda * (3 - 2 * borda); fundo = np.minimum(a[i:j + 1], base[i:j + 1]); chao[i:j + 1] = base[i:j + 1] * (1 - borda) + fundo * borda
    out[c] = [round(float(v) * 10) for v in chao[::5]]; pon[c] = tab
    g = np.abs(np.diff(base)) / 2; print(c, 'cota', round(base.min(), 1), 'a', round(base.max(), 1), 'rampa máx %.1f%%' % (g.max() * 100), 'subida total', round(float(np.clip(np.diff(base), 0, None).sum())), 'm')
js = '// ===== relevo real dos circuitos 2 a 7 (só no Kart 3D): gerado por scripts/mapas/relevos.py =====\n// cotas em decímetros a cada 10 m; PONTES3D = [início, fim, tabuleiro a cada 10 m]\n'
js += 'const RELEVOS=' + json.dumps(out, separators=(',', ':')).replace('"', '') + ',PONTES3D=' + json.dumps(pon, separators=(',', ':')).replace('"', '') + ';\n'
js += '''const curva3D=(A,q,laco)=>{const n=A.length,p=k=>laco?A[(k%n+n)%n]:A[Math.max(0,Math.min(n-1,k))],k=Math.floor(q),f=q-k,a=p(k-1),b=p(k),c=p(k+1),d=p(k+2);return(b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a))))/10};
function relevosN(N,DS){const A=RELEVOS[CI+1];if(!A)return null;const o=new Array(N);for(let i=0;i<N;i++)o[i]=curva3D(A,i*DS/(P2P?10:N*DS/A.length),!P2P);return o}
// altura do tabuleiro sobre o leito do rio; fora das pontes vale a regra do jogo
function pontes3D(N,DS){if(!HMP)return;for(const [a,b,T] of PONTES3D[CI+1]||[])for(let i=0;i<N;i++){const s=i*DS;if(s<=a||s>=b){if(s>a-200&&s<b+200)HMP[i]=0;continue}HMP[i]=Math.max(0,curva3D(T,(s-a)/10,0)-ELV[i])}}
'''
open('scripts/motor/relevos.js', 'w').write(js); print(len(js) // 1024, 'KB')
