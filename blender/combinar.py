import numpy as np, os, json, sys, bpy
T = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tmp', 'luz')
L = lambda n: np.load(os.path.join(T, n+'.npy')).astype(np.float32)
def limpiar(a):  # quita puntos sueltos (luciérnagas) comparando con la mediana de los vecinos
    g = a.max(-1); v = np.stack([np.roll(g, s, x) for s in (-1, 1) for x in (0, 1)]); m = np.median(v, 0); malo = (g > m*1.8+.02) & (m > 0); r = np.stack([np.roll(a, s, x) for s in (-1, 1) for x in (0, 1)]).mean(0); a[malo] = r[malo]; return a
enc = lambda x: np.clip(x, 0, 1)**.25  # la web lo deshace con x⁴: así las sombras no se rompen
def guarda(n, a, pc=99.93):
    mx = float(np.percentile(a[a > 0], pc)) if (a > 0).any() else 1; r = np.random.default_rng(1).random(a.shape[:2])[..., None]-.5
    b = np.clip(enc(a/mx)*255+r*.9+.5, 0, 255).astype(np.uint8)[::-1]; b.tofile(os.path.join(T, n+'.rgb')); return mx
esc = {'dia': guarda('dia', limpiar(L('sol')+L('cielo'))), 'flexo': guarda('flexo', limpiar(L('flexo')), 99.0), 'letrero': guarda('letrero', limpiar(L('letrero')), 99.8)}
t, p, a = limpiar(L('tele')).mean(-1), limpiar(L('pc')).mean(-1), L('ao').mean(-1)
esc['tele'] = float(np.percentile(t[t > 0], 99.9)); esc['pc'] = float(np.percentile(p[p > 0], 99.9))
x = np.stack([t/esc['tele'], p/esc['pc'], a], -1); r = np.random.default_rng(2).random(a.shape)[..., None]-.5
np.clip(enc(x)*255+r*.9+.5, 0, 255).astype(np.uint8)[::-1].tofile(os.path.join(T, 'extra.rgb'))
S = bpy.data.scenes
json.dump({'res': a.shape[0], 'esc': esc}, open(os.path.join(T, 'luz.json'), 'w')); print('COMBINADO', esc)
