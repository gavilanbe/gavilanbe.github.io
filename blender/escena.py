# El escritorio de GAVILANBE, modelado por código. 1 unidad = 10 cm. Blender: +x derecha, +y hacia la pared, +z arriba.
import bpy, bmesh, json, math, os, sys, random
from mathutils import Vector, Matrix, Euler
AQUI = os.path.dirname(os.path.abspath(__file__))
MARCA = json.load(open(os.path.join(AQUI, 'marca.json')))
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
COL = {}
for n in ('estatico', 'suelto', 'luces', 'aux'):
    c = bpy.data.collections.new(n); S.collection.children.link(c); COL[n] = c

def lin(h):
    h = h.lstrip('#'); v = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return [x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in v]
# nombre: color, rugosidad, metal, barniz
MATS = {
    'pared': ('#DDD0B8', .95, 0, 0), 'friso': ('#21484B', .5, 0, .1), 'mesa': ('#8A5A34', .45, 0, .2), 'canto': ('#8A5A34', .5, 0, .2),
    'hueso': ('#E9DDC6', .5, 0, 0), 'hueso2': ('#CFC1A6', .55, 0, 0), 'noche': ('#1D2442', .42, 0, .1), 'negro': ('#0D0F16', .6, 0, 0),
    'bisel': ('#14161F', .3, 0, .4), 'brasa': ('#E23A20', .3, 0, .6), 'brasa2': ('#A92A17', .5, 0, 0), 'ambar': ('#F5A00F', .36, 0, .35), 'ambar2': ('#C97C08', .5, 0, 0), 'pizarra': ('#4A5F8F', .45, 0, 0),
    'abedul': ('#E2C79C', .55, 0, .1), 'contrachapado': ('#B98A55', .7, 0, 0), 'cromo': ('#D8DADF', .16, 1, 0), 'laton': ('#CF9A45', .3, 1, 0), 'acero': ('#8C919D', .38, 1, 0),
    'goma': ('#1B1D25', .85, 0, 0), 'hoja': ('#2E5E3C', .34, 0, .4), 'hoja2': ('#4F7F48', .5, 0, 0), 'tallo': ('#6B7F45', .6, 0, 0), 'tierra': ('#33241B', 1, 0, 0), 'papel': ('#F2EBDB', .95, 0, 0), 'barro': ('#B9593A', .8, 0, 0),
    'tecla': ('#EDE3CF', .55, 0, 0), 'tecla2': ('#3F5482', .55, 0, 0), 'tecla3': ('#E23A20', .5, 0, 0), 'letrero': ('#E23A20', .34, 0, .5), 'tapete': ('#1F2847', .95, 0, 0), 'lapiz': ('#F5A00F', .5, 0, 0), 'cafe': ('#2A1509', .12, 0, .6), 'calco': ('#FFFFFF', .5, 0, 0), 'vidrio': ('#0B0E1C', .06, 0, 1),
}
M = {}
for n, (c, r, m, k) in MATS.items():
    a = bpy.data.materials.new(n); a.use_nodes = True; b = a.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*lin(c), 1); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = m
    a['barniz'] = k; M[n] = a

import numpy as np
def ruido(h, w, fx, fy, sem):
    r = np.random.default_rng(sem); a = np.zeros((h, w)); amp = 1; tot = 0
    for o in range(5):
        gx, gy = max(2, int(fx*2**o)), max(2, int(fy*2**o)); g = r.random((gy+1, gx+1)); g[:, -1] = g[:, 0]
        x = np.linspace(0, gx, w, endpoint=False); y = np.linspace(0, gy, h, endpoint=False); xi, yi = x.astype(int), y.astype(int); xf, yf = x-xi, y-yi; xf = xf*xf*(3-2*xf); yf = (yf*yf*(3-2*yf))[:, None]
        a += amp*((g[yi][:, xi]*(1-xf)+g[yi][:, xi+1]*xf)*(1-yf)+(g[yi+1][:, xi]*(1-xf)+g[yi+1][:, xi+1]*xf)*yf); tot += amp; amp *= .5
    return a/tot
def madera(n, w, h, claro, oscuro, tablas, sem, vetas=26):
    ro = np.random.default_rng(sem); img = np.zeros((h, w, 3)); c, d = np.array(lin(claro)), np.array(lin(oscuro))
    for t in range(tablas):
        y0, y1 = h*t//tablas, h*(t+1)//tablas; hh = y1-y0; v = np.linspace(-1, 1, hh)[:, None]; u = np.linspace(0, 1, w)[None]
        n1 = ruido(hh, w, 3, 2, sem+t*7); n2 = ruido(hh, w, 5, max(8, hh//5), sem+t*7+1); cen = ro.uniform(-.5, .5)
        ani = np.abs(v-cen)*1.1+n1*.75+.18*np.sin(u*6.283+ro.uniform(0, 6)); an = (ani*vetas/2.2) % 1; an = np.where(an < .82, an/.82, (1-an)/.18)**2.2
        k = np.clip(.16+.42*an*(.55+.45*n1)+.42*(n2-.35), 0, 1)*ro.uniform(.75, 1.15); img[y0:y1] = c+(d-c)*k[..., None]
        if tablas > 1: img[y0:y0+2] *= .55
    img *= (1-.10*(ruido(h, w, 90, 260, sem+99) > .66))[..., None]
    im = bpy.data.images.new(n, w, h); px = np.ones((h, w, 4), np.float32); px[..., :3] = np.where(img <= .0031308, img*12.92, 1.055*np.clip(img, 0, 1)**(1/2.4)-.055); im.pixels.foreach_set(px.ravel()); im.pack(); return im
TL = os.path.join(AQUI, '..', 'tmp', 'luz')
def carga(n):
    im = bpy.data.images.load(os.path.join(TL, n+'.png')); im.name = n; im.pack(); return im
for n, im in (('mesa', carga('t_mesa')), ('canto', bpy.data.images['t_mesa']), ('abedul', carga('t_abedul')), ('contrachapado', madera('t_contra', 512, 512, '#D9AE78', '#8B5D32', 9, 5, 4))):
    nt = M[n].node_tree; t = nt.nodes.new('ShaderNodeTexImage'); t.image = im; nt.links.new(t.outputs[0], nt.nodes['Principled BSDF'].inputs['Base Color'])
nt = M['calco'].node_tree; t = nt.nodes.new('ShaderNodeTexImage'); t.image = carga('calcos'); nt.links.new(t.outputs[0], nt.nodes['Principled BSDF'].inputs['Base Color']); nt.links.new(t.outputs[1], nt.nodes['Principled BSDF'].inputs['Alpha'])
CAL = json.load(open(os.path.join(AQUI, 'calcos.json')))

def poner(o, mat, col='estatico'):
    for c in list(o.users_collection): c.objects.unlink(o)
    COL[col].objects.link(o)
    if mat: o.data.materials.clear(); o.data.materials.append(M[mat])
    return o
def malla(nombre, bm, mat, col='estatico', suave=True):
    me = bpy.data.meshes.new(nombre); bm.normal_update(); bm.to_mesh(me); bm.free()
    if suave:
        for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(nombre, me); COL[col].objects.link(o); me.materials.append(M[mat]); return o
def bisel(o, w, seg=3, ang=35):
    m = o.modifiers.new('b', 'BEVEL'); m.width = w; m.segments = seg; m.limit_method = 'ANGLE'; m.angle_limit = math.radians(ang); m.miter_outer = 'MITER_ARC'; m.use_clamp_overlap = True; return o
def pulir(o):
    m = o.modifiers.new('w', 'WEIGHTED_NORMAL'); m.keep_sharp = False; m.weight = 60; return o
def caja(n, t, p, b=.05, seg=4, mat='hueso', col='estatico', r=(0, 0, 0), fin=True, conico=None):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        if conico and v.co.y > 0: v.co.x *= conico[0]; v.co.z = v.co.z*conico[1]+conico[2]
        v.co = Vector((v.co.x*t[0], v.co.y*t[1], v.co.z*t[2]))
    o = malla(n, bm, mat, col); o.location = p; o.rotation_euler = r
    if b: bisel(o, b, seg)
    if fin: pulir(o)
    return o
def cil(n, r, h, p, mat='hueso', b=.02, seg=48, col='estatico', rot=(0, 0, 0), r2=None, fin=True, bs=3):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h)
    o = malla(n, bm, mat, col); o.location = p; o.rotation_euler = rot
    if b: bisel(o, b, bs, 50)
    if fin: pulir(o)
    return o
def redondeado(w, h, r, seg=8):
    pts = []
    for cx, cy, a0 in ((w/2-r, h/2-r, 0), (-w/2+r, h/2-r, 90), (-w/2+r, -h/2+r, 180), (w/2-r, -h/2+r, 270)):
        for i in range(seg+1):
            a = math.radians(a0+90*i/seg); pts.append((cx+r*math.cos(a), cy+r*math.sin(a)))
    return pts
def prisma(n, pts, z0, z1, mat, b=.02, seg=3, col='estatico', ang=35, fin=True):
    bm = bmesh.new(); f = bm.faces.new([bm.verts.new((x, y, z0)) for x, y in pts])
    r = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, vec=(0, 0, z1-z0), verts=[v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); o = malla(n, bm, mat, col)
    if b: bisel(o, b, seg, ang)
    if fin: pulir(o)
    return o
def restar(o, *cs, b=.014, seg=2):
    """Resta y aplica en el acto: el cuerpo queda como malla limpia y se puede mover sin arrastrar cortadores."""
    for m in [m for m in o.modifiers if m.type == 'WEIGHTED_NORMAL']: o.modifiers.remove(m)
    for c in cs:
        for q in [q for q in c.modifiers if q.type == 'WEIGHTED_NORMAL']: c.modifiers.remove(q)
        m = o.modifiers.new('x', 'BOOLEAN'); m.object = c; m.operation = 'DIFFERENCE'; m.solver = 'EXACT'; m.material_mode = 'TRANSFER'
    if b: bisel(o, b, seg, 45)
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
    o.modifiers.clear(); o.data = me
    for c in cs: bpy.data.objects.remove(c)
    return pulir(o)
def cable(n, pts, r=.05, mat='goma', col='estatico'):
    cu = bpy.data.curves.new(n, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 3; cu.resolution_u = 10; cu.use_fill_caps = True
    s = cu.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1)
    for bp, p in zip(s.bezier_points, pts): bp.co = p; bp.handle_left_type = bp.handle_right_type = 'AUTO'
    o = bpy.data.objects.new(n, cu); COL[col].objects.link(o); cu.materials.append(M[mat]); return o
def trazo(n, contornos, esc, prof, mat, m4, col='estatico', b=.0, dx=0, dy=0):
    cu = bpy.data.curves.new(n, 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = prof/2; cu.bevel_depth = b; cu.bevel_resolution = 2; cu.offset = -b
    for c in contornos:
        s = cu.splines.new('POLY'); s.points.add(len(c)-1); s.use_cyclic_u = True
        for q, (x, y) in zip(s.points, c): q.co = ((x+dx)*esc, -(y+dy)*esc, 0, 1)
    o = bpy.data.objects.new(n, cu); COL[col].objects.link(o); cu.materials.append(M[mat]); o.matrix_world = m4; return o
def rotulo(n, alto, mat, m4, prof=.03, b=.004, col='estatico'):
    e = alto/100; return [trazo(f'{n}{i}', L['p'], e, prof, mat, m4, col, b, L['x']-MARCA['ancho']/2, -50) for i, L in enumerate(MARCA['letras'])]
def T(x, y, z, rx=0, ry=0, rz=0): return Matrix.Translation((x, y, z)) @ Euler((rx, ry, rz)).to_matrix().to_4x4()
def hijo(objs, m4):  # mueve un grupo entero
    for o in objs: bpy.context.view_layer.update(); o.matrix_world = m4 @ o.matrix_world
def nuevos(antes, col='estatico'): return [o for o in COL[col].objects if o not in antes]
def pantalla(n, w, h, r, bulto, m4, col='suelto', nx=40, ny=26):
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap'); V = {}
    for j in range(ny+1):
        for i in range(nx+1):
            u, v = i/nx*2-1, j/ny*2-1; x, y = u*w/2, v*h/2  # esquinas redondeadas: aprieta hacia el arco
            ex, ey = max(0, abs(x)-(w/2-r)), max(0, abs(y)-(h/2-r)); d = math.hypot(ex, ey); m = max(ex, ey)
            if d > 0 and m > 0: k = m/d; x = math.copysign(w/2-r+ex*k if ex else abs(x), x); y = math.copysign(h/2-r+ey*k if ey else abs(y), y)
            V[i, j] = bm.verts.new((x, y, bulto*(1-u*u)*(1-v*v)**.9 if abs(v) < 1 else 0))
    for j in range(ny):
        for i in range(nx):
            f = bm.faces.new([V[i, j], V[i+1, j], V[i+1, j+1], V[i, j+1]])
            for l in f.loops: l[uv].uv = (l.vert.co.x/w+.5, l.vert.co.y/h+.5)
    o = malla(n, bm, 'negro', col); o.matrix_world = m4; return o
def anillo(w, h, n=5, N=72):
    """Superelipse repartida por longitud y curvatura: caras algo abombadas, como un molde de verdad."""
    a = np.linspace(0, 2*math.pi, 4001)[:-1]; c, s = np.cos(a), np.sin(a); x = w/2*np.sign(c)*np.abs(c)**(2/n); y = h/2*np.sign(s)*np.abs(s)**(2/n)
    dx, dy = np.diff(x, append=x[0]), np.diff(y, append=y[0]); l = np.hypot(dx, dy); t = np.unwrap(np.arctan2(dy, dx)); g = np.abs(np.diff(t, append=t[-1])); k = l/l.sum()+1.6*g/max(g.sum(), 1e-6); k = np.concatenate([[0], np.cumsum(k)]); k /= k[-1]
    i = np.interp(np.arange(N)/N, k, np.arange(4001)); q = i.astype(int) % 4000; return [(float(x[j]), float(y[j])) for j in q]
def loft(n, anillos, mat, col='estatico', ang=38, tapas=True, fin=True):
    """anillos: listas de Vector con el mismo número de puntos."""
    bm = bmesh.new(); V = [[bm.verts.new(p) for p in r] for r in anillos]; N = len(V[0])
    for a, b in zip(V, V[1:]):
        for i in range(N): j = (i+1) % N; bm.faces.new([a[i], a[j], b[j], b[i]])
    if tapas: bm.faces.new(V[0][::-1]); bm.faces.new(V[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); o = malla(n, bm, mat, col); o.data.set_sharp_from_angle(angle=math.radians(ang))
    return pulir(o) if fin else o
def fondo(n, secs, mat, ne=5, col='estatico', N=72, fin=True):
    """Carcasa a lo largo de y. secs: (y, ancho, alto, dz[, dx])"""
    return loft(n, [[Vector((x+(s[4] if len(s) > 4 else 0), s[0], z+s[3])) for x, z in anillo(s[1], s[2], ne, N)] for s in secs], mat, col, fin=fin)
def torre(n, secs, mat, ne=7, col='estatico', N=72, fin=True):
    """Carcasa a lo largo de z. secs: (z, ancho, fondo[, dy])"""
    return loft(n, [[Vector((x, y+(s[3] if len(s) > 3 else 0), s[0])) for x, y in anillo(s[1], s[2], ne, N)] for s in secs], mat, col, fin=fin)
def desfase(pts, d):
    q = len(pts); r = []
    for i in range(q):
        a, b, c = Vector(pts[i-1]), Vector(pts[i]), Vector(pts[(i+1) % q]); t = ((b-a).normalized()+(c-b).normalized()); t = t.normalized() if t.length > 1e-6 else (c-b).normalized(); k = Vector((-t.y, t.x)); r.append(tuple(b+k*d))
    return r
def cojin(n, pts, perfil, mat, col='estatico', fin=True):
    """Contorno cualquiera (antihorario) redondeado por un perfil de (encogido, z)."""
    return loft(n, [[Vector((*p, z)) for p in desfase(pts, d)] for d, z in perfil], mat, col, fin=fin)
def panza(z0, z1, r, pasos=5, junta=None):
    p = [(r*(1-math.sin(i/pasos*math.pi/2)), z0+r*(1-math.cos(i/pasos*math.pi/2))) for i in range(pasos+1)]
    if junta: p += [(0, junta-.012), (.022, junta-.008), (.022, junta+.008), (0, junta+.012)]
    return p+[(r*(1-math.cos(i/pasos*math.pi/2)), z1-r+r*math.sin(i/pasos*math.pi/2)) for i in range(pasos+1)]
def calco(n, w, m4, col='estatico', nombre=None, tecla=0):
    x, y, ww, hh, pr = CAL[n]; h = w*pr; bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap'); f = bm.faces.new([bm.verts.new(p) for p in ((-w/2, -h/2, 0), (w/2, -h/2, 0), (w/2, h/2, 0), (-w/2, h/2, 0))])
    for l, (u, v) in zip(f.loops, ((0, 1), (1, 1), (1, 0), (0, 0))): l[uv].uv = (x+u*ww, 1-(y+v*hh))
    o = malla(nombre or f'calco_{n}_{len(COL[col].objects)}', bm, 'calco', col, suave=False); o.matrix_world = m4
    if tecla: o['tecla'] = tecla
    return o
def tornillo(p, rot=(0, 0, 0), r=.055, mat='acero', col='estatico'):
    m = T(*p, *rot); k = [cil('tor', r, .02, (0, 0, .004), mat, .006, 20, col, bs=2), caja('torc', (r*1.25, r*.26, .012), (0, 0, .013), 0, 1, 'negro', col, fin=False), caja('torc', (r*.26, r*1.25, .012), (0, 0, .013), 0, 1, 'negro', col, fin=False)]
    g = random.uniform(0, 1.5)
    for o in k: o.matrix_world = m @ Matrix.Rotation(g, 4, 'Z') @ Matrix.Translation(o.location)
    return k
def ruedas(n, r, h, estrias, mat, tapa='cromo', col='suelto', raya='brasa'):
    """Mando estriado: el eje es +z."""
    N = estrias*4; f = lambda k, z: [Vector(((k-(.055*r if (i//2) % 2 else 0))*math.cos(2*math.pi*i/N), (k-(.055*r if (i//2) % 2 else 0))*math.sin(2*math.pi*i/N), z)) for i in range(N)]
    c = lambda k, z: [Vector((k*math.cos(2*math.pi*i/N), k*math.sin(2*math.pi*i/N), z)) for i in range(N)]
    a = loft(n, [c(r*1.12, 0), c(r*1.12, h*.14), c(r*1.02, h*.2), f(r, h*.24), f(r*.93, h*.9), c(r*.86, h), c(r*.78, h)], mat, col); b = cil(n+'t', r*.76, h*.1, (0, 0, h), tapa, .012, 48, col, bs=2); d = caja(n+'r', (r*.1, r*.42, .02), (0, r*.5, h*1.05+.006), .004, 1, raya, col, fin=False)
    return [a, b, d]
def suaviza(pts, n=14):
    P = [Vector(p) for p in pts]; P = [P[0]*2-P[1]]+P+[P[-1]*2-P[-2]]; r = []
    for i in range(1, len(P)-2):
        a, b, c, d = P[i-1:i+3]
        for k in range(n): t = k/n; r.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return r+[P[-2]]
def poli(n, pts, r, mat, col='estatico', res=2):
    cu = bpy.data.curves.new(n, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = res; cu.use_fill_caps = True; s = cu.splines.new('POLY'); s.points.add(len(pts)-1)
    for q, p in zip(s.points, pts): q.co = (*p, 1)
    s.use_smooth = True; o = bpy.data.objects.new(n, cu); COL[col].objects.link(o); cu.materials.append(M[mat]); return o
def rizado(n, pts, R, r, vueltas, mat, col='estatico', paso=11):
    C = suaviza(pts, 40); L = [0]
    for a, b in zip(C, C[1:]): L.append(L[-1]+(b-a).length)
    out = []; up = Vector((0, 0, 1))
    for i in range(vueltas*paso+1):
        t = i/(vueltas*paso)*L[-1]; j = min(len(C)-2, max(0, int(np.searchsorted(L, t))-1)); k = (t-L[j])/max(1e-6, L[j+1]-L[j]); p = C[j].lerp(C[j+1], k); d = (C[j+1]-C[j]).normalized(); s = d.cross(up).normalized(); u = s.cross(d); a = i/paso*2*math.pi
        out.append(p+(s*math.cos(a)+u*math.sin(a))*R)
    return poli(n, out, r, mat, col, 1)
def marco(n, a, b, prof, mat, m4, col='estatico'):
    """Embudo entre la carcasa y el cristal, con canto redondeado."""
    ra, rb = redondeado(*a, 10), redondeado(*b, 10); an = []
    for t in (0, .06, .16, .4, .7, .9, 1): k = t**.8; an.append([Vector((x0+(x1-x0)*k, y0+(y1-y0)*k, -prof*(t**1.25))) for (x0, y0), (x1, y1) in zip(ra, rb)])
    an.append([Vector((v.x*.97, v.y*.97, -prof*1.25)) for v in an[-1]])
    o = loft(n, an, mat, col, tapas=False, fin=False)
    if o.data.polygons[0].normal.z < 0: o.data.flip_normals()
    o.matrix_world = m4; return o
def unir(objs):
    bm = bmesh.new()
    for o in objs:
        me = o.data.copy(); me.transform(o.matrix_basis); bm.from_mesh(me)
    n = objs[0].name; m = objs[0].data.materials[0].name; c = objs[0].users_collection[0].name
    for o in objs: bpy.data.objects.remove(o)
    return malla(n+'_u', bm, m, c, suave=False)
GRUPOS = {}
def cierra(nombre, A, As, m4):
    """Coloca un aparato entero y lo apunta como grupo: en la web todo él puede botar."""
    G = nuevos(A)+(nuevos(As, 'suelto') if As is not None else []); hijo([o for o in G if o.parent is None], m4); GRUPOS[nombre] = {'i': len(GRUPOS)+1, 'p': list(m4.translation), 's': []}
    for o in G:
        o['grupo'] = GRUPOS[nombre]['i']
        if o in COL['suelto'].objects[:] and o.parent is None: GRUPOS[nombre]['s'].append(o.name)
abre = lambda: (set(COL['estatico'].objects), set(COL['suelto'].objects))
FR = (math.pi/2, 0, 0)  # plano XY → mirando a cámara (-y)

# ───────── Mesa, friso y pared
caja('mesa', (42, 9.6, .5), (0, .2, -.25), .14, 6, 'mesa')
FRN = [('pc', -6.9, 5.7), ('todos', -.95, 5.7), ('consola', 5.0, 5.7), ('portatil', 10.4, 4.6)]
caja('armazon', (41.4, .5, 4), (0, -3.6, -2.5), .02, 1, 'canto', fin=False)
for n, x, w in FRN:
    A, As = abre()  # el frente entero es un grupo: la web abre el cajón. El papel de la etiqueta también lo escribe ella
    caja(f'frente_{n}', (w, .3, 3.6), (0, .18, -1.44), .06, 4, 'mesa')
    caja('pe', (2.9, .05, .86), (0, 0, 0), .02, 3, 'laton', fin=False)
    restar(bpy.data.objects['pe'], caja('peh', (2.66, .2, .62), (0, 0, 0), .02, 2, 'negro', fin=False), b=.008); bpy.data.objects['pe'].name = f'pe_{n}'
    for s in (-1, 1): cil(f'pes{n}{s}', .1, .05, (s*1.52, 0, 0), 'laton', .02, 24, rot=FR); tornillo((s*1.52, -.03, 0), FR, .05, 'laton')
    bm = bmesh.new(); f = bm.faces.new([bm.verts.new(p) for p in ((-1.36, 0, -.33), (1.36, 0, -.33), (1.36, 0, .33), (-1.36, 0, .33))]); uv = bm.loops.layers.uv.new('UVMap')
    for l, u in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): l[uv].uv = u
    malla(f'placa_{n}', bm, 'papel', 'suelto', suave=False)
    # tirador de concha
    pts = [(.62*math.cos(a), .34*math.sin(a)) for a in np.linspace(math.pi, 2*math.pi, 24)]
    bm = bmesh.new(); an = []
    for k in range(9):
        t = k/8*math.pi/2; an.append([bm.verts.new((x_*math.cos(t)**.5 if k < 8 else x_*.12, -.02-.26*math.sin(t), -.62+y_*(1-.55*math.sin(t))+.12)) for x_, y_ in pts])
    for a_, b_ in zip(an, an[1:]):
        for i in range(len(pts)-1): bm.faces.new([a_[i], a_[i+1], b_[i+1], b_[i]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); o = malla(f'concha_{n}', bm, 'laton'); m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = .03
    cierra('placa_'+n, A, As, T(x, -4.18, -.98))
for i, (x, w) in enumerate(((-13.1, 6.4), (16.2, 6.6))): caja(f'frentex{i}', (w, .3, 3.6), (x, -4.0, -2.42), .06, 4, 'mesa')
bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=1); o = malla('pared', bm, 'pared'); o.scale = (22, 5, 1); o.rotation_euler = FR; o.location = (0, 5.02, 10.6)
# friso acanalado: medias cañas de verdad
bm = bmesh.new(); P_ = .46; nf = 82; perf = []
for i in range(nf):
    x0 = (i-nf/2)*P_
    for k in range(7): a = math.pi*k/7; perf.append((x0+P_*.5-math.cos(a)*P_*.46, 4.98-math.sin(a)*.17))
va = [bm.verts.new((x, y, -.4)) for x, y in perf]; vb = [bm.verts.new((x, y, 5.6)) for x, y in perf]
for i in range(len(perf)-1): bm.faces.new([va[i], va[i+1], vb[i+1], vb[i]])
bmesh.ops.recalc_face_normals(bm, faces=bm.faces); o = malla('friso', bm, 'friso')
if o.data.polygons[0].normal.y > 0: o.data.flip_normals()
o.data.set_sharp_from_angle(angle=math.radians(50))
caja('repisa', (40, .62, .13), (0, 4.72, 5.68), .04, 4, 'friso'); caja('repisa2', (40, .3, .12), (0, 4.86, 5.56), .05, 4, 'friso')
bpy.context.view_layer.update()
rotulo('muro', 1.62, 'letrero', T(-.6, 4.62, 6.6, math.pi/2), .36, .035)

# ───────── Fichero 3×3 (los frentes los pone la web)
FX, FY, FZ, P = -.75, .55, .3, 1.27
W = P*3+.3
A, As = abre()
f = caja('fichero', (W, 3.7, W), (0, 0, W/2), .12, 6, 'abedul')
hs = [caja(f'h{c}{r}', (1.19, 3.6, 1.19), ((c-1)*P, -.35, .15+P/2+r*P), .05, 3, 'negro', fin=False) for c in range(3) for r in range(3)]
restar(f, *hs, b=.016)
for k, z in enumerate((.045, .085, .125)):  # láminas del contrachapado a la vista en el canto
    for s in (0, 1): caja(f'lam{k}{s}', (W-.3, .012, .014), (0, -1.853, z if s == 0 else W-z), 0, 1, 'contrachapado', fin=False)
    for s in (-1, 1): caja(f'lav{k}{s}', (.014, .012, W-.3), (s*(W/2-z), -1.853, W/2), 0, 1, 'contrachapado', fin=False)
for c in range(3):
    for r in range(3): caja(f'fondo{c}{r}', (1.2, .04, 1.2), ((c-1)*P, 1.42, .15+P/2+r*P), 0, 1, 'contrachapado', fin=False)
for s in (-1, 1):  # colas de milano en los laterales
    for i in range(6): caja(f'cola{s}{i}', (.02, .26, .16), (s*(W/2-.004), -1.4+i*.56, W-.09), .01, 1, 'contrachapado', fin=False)
for x in (-1, 1):
    for y in (-1, 1): torre(f'pata{x}{y}', [(-.3, .2, .2), (-.28, .24, .24), (-.05, .34, .34), (0, .42, .42)], 'laton', 2, N=32); q = bpy.data.objects[f'pata{x}{y}']; q.location = (x*(W/2-.35), y*1.4, 0)
cierra('fichero', A, As, T(FX, FY, FZ))

# ───────── Tele: carcasa curva, embudo negro, columna de mandos y pie de tubo
A, As = abre(); SX = -.66
tv = fondo('tv', [(-2.0, 5.86, 3.52, 0), (-2.03, 5.98, 3.64, 0), (-2.0, 6.10, 3.76, 0), (-1.92, 6.19, 3.85, 0), (-1.75, 6.24, 3.90, 0), (-1.2, 6.27, 3.93, 0), (-1.19, 6.21, 3.87, 0), (-1.15, 6.21, 3.87, 0), (-1.14, 6.27, 3.93, 0), (-.2, 6.24, 3.9, 0), (.5, 6.05, 3.74, 0), (1.1, 5.6, 3.4, .0), (1.6, 4.9, 2.9, .02), (1.9, 4.2, 2.4, .02), (2.05, 3.5, 1.9, .02), (2.08, 3.0, 1.6, .02)], 'brasa', 6, N=88, fin=False)
hueco = prisma('tvh', redondeado(4.7, 3.06, .4, 12), -.62, 2, 'negro', 0, fin=False); hueco.matrix_world = T(SX, -2.0, .05, *FR)
pan = prisma('tvp', redondeado(1.02, 3.06, .2, 10), -.14, 2, 'negro', 0, fin=False); pan.matrix_world = T(2.34, -2.0, .05, *FR)
ven = [caja(f'tvv{i}', (2.6, .07, .5), (0, .25+i*.16, 1.95), .02, 1, 'negro', fin=False) for i in range(6)]
restar(tv, hueco, pan, *ven, b=.035, seg=3)
marco('tvmarco', (4.68, 3.04, .39), (4.38, 2.72, .24), .3, 'bisel', T(SX, -1.99, .05, *FR))
q = prisma('tvaro', redondeado(4.78, 3.14, .44, 12), -.02, .035, 'cromo', 0, fin=False); q2 = prisma('tvaroh', redondeado(4.64, 3.0, .37, 12), -1, 1, 'cromo', 0, fin=False); restar(q, q2, b=.012); q.matrix_world = T(SX, -2.005, .05, *FR)
pantalla('tv_pantalla', 4.42, 2.76, .26, .2, T(SX, -1.72, .05, *FR))
p = prisma('tvpanel', redondeado(.98, 3.02, .18, 10), 0, .1, 'noche', .015, 3, fin=False); p.matrix_world = T(2.34, -1.88, .05, *FR); bpy.context.view_layer.update()
hs = []
for i in range(7):
    for j in range(9):
        if (i-3)**2/12+(j-4)**2/19 < 1.05: c = cil('agu', .038, .3, (2.34+(i-3)*.115, -1.95, -.9+(j-4)*.092), 'negro', 0, 10, rot=FR, fin=False); hs.append(c)
bpy.context.view_layer.update(); restar(p, unir(hs), b=0)
caja('tvreja', (.9, .02, 1.0), (2.34, -1.875, -.9), 0, 1, 'goma', fin=False)
for k, (z, d) in enumerate(((1.02, 'canal'), (-.0, 'volumen'))):
    calco(d, .95, T(2.34, -1.985, z, *FR)); cil(f'tvhu{k}', .27, .03, (2.34, -1.99, z), 'negro', .008, 40, rot=FR, fin=False)
    e = bpy.data.objects.new(f'tv_mando{1-k}', None); COL['suelto'].objects.link(e); r = ruedas(f'mt{k}', .2, .2, 20, 'hueso', 'cromo')
    bpy.context.view_layer.update()
    for o in r: o.parent = e
    e.matrix_world = T(2.34, -1.99, z, *FR)
calco('tvchapa', .82, T(2.34, -1.985, -1.36+.0, *FR)); caja('tv_led', (.09, .02, .035), (2.66, -1.995, 1.45), .008, 1, 'negro', 'suelto')
for x, z in ((-2.92, 1.72), (2.92, 1.72), (-2.92, -1.66), (2.92, -1.66)): pass
# asa de cuero con remates
poli('tvasa', suaviza([(-1.5, -.45, 1.93), (-1.46, -.45, 2.16), (-1.1, -.45, 2.3), (0, -.45, 2.36), (1.1, -.45, 2.3), (1.46, -.45, 2.16), (1.5, -.45, 1.93)], 8), .085, 'goma', res=4)
for s in (-1, 1): cil(f'tvasr{s}', .15, .1, (s*1.5, -.45, 1.97), 'cromo', .03, 32)
# antenas de cuerno: tres tramos y bola
torre('antb', [(1.93, .9, .5), (1.98, .88, .48), (2.08, .6, .34), (2.12, .5, .28)], 'goma', 3, N=40); bpy.data.objects['antb'].location = (.2, .55, -.03)
for s, l, aa in ((-1, 3.0, .62), (1, 2.6, .5)):
    d = Vector((math.sin(s*aa), .1, math.cos(aa))).normalized(); p0 = Vector((.2+s*.14, .55, 2.05)); q = d.to_track_quat('Z', 'Y').to_euler(); z = 0
    for k, (r, f_) in enumerate(((.04, .4), (.03, .34), (.019, .26))): cil(f'ant{s}{k}', r, l*f_, p0+d*(z+l*f_/2), 'cromo', .006, 14, rot=q, fin=False, bs=1); z += l*f_
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=12, radius=.065); o = malla(f'antp{s}', bm, 'cromo'); o.location = p0+d*z
    cil(f'antj{s}', .075, .16, p0, 'cromo', .02, 20, rot=(FR[0], 0, 0), fin=False)
# pie de tubo cromado
for s in (-1, 1):
    poli(f'tvpie{s}', suaviza([(s*2.0, -1.3, -1.86), (s*2.12, -1.36, -2.3), (s*2.2, -1.42, -2.62), (s*2.16, -1.2, -2.7), (s*2.1, 0, -2.7), (s*2.16, 1.1, -2.7), (s*2.2, 1.3, -2.62), (s*2.12, 1.2, -2.3), (s*2.0, 1.1, -1.7)], 8), .075, 'cromo', res=4)
    for y in (-1.0, 1.0): caja(f'tvg{s}{y}', (.24, .4, .1), (s*2.12, y, -2.75), .04, 3, 'goma')
poli('tvpieb', [(-2.12, .6, -2.3), (2.12, .6, -2.3)], .06, 'cromo', res=3)
TVX = T(5.2, 1.95, 2.80, 0, 0, -.07)
cierra('tele', A, As, TVX)

# ───────── Consola: dos medias carcasas, rampa acanalada, trampilla con muelle
A, As = abre()
torre('con_base', [(.1, 3.4, 2.2), (.12, 3.6, 2.4), (.2, 3.76, 2.54), (.36, 3.8, 2.58), (.44, 3.8, 2.58), (.445, 3.7, 2.48), (.47, 3.7, 2.48)], 'hueso', 9, N=88)
cu = torre('con_cuerpo', [(.47, 3.7, 2.48), (.475, 3.8, 2.58), (.6, 3.8, 2.58), (.82, 3.72, 2.46, .03), (.92, 3.64, 2.36, .05), (.96, 3.54, 2.26, .06), (.975, 3.4, 2.12, .06)], 'noche', 9, N=88, fin=False)
ran = caja('con_ran', (1.78, .46, 1.2), (0, .28, 1.06), .05, 3, 'negro', fin=False)
hun = prisma('con_hun', redondeado(2.24, .9, .1, 6), .93, 1.3, 'negro', 0, fin=False); hun.location = (0, .28, 0)
puer = [prisma(f'cp{x}', redondeado(.56, .28, .11, 8), -1, .3, 'negro', 0, fin=False) for x in (-1, 1)]
bpy.context.view_layer.update()
for p, x in zip(puer, (-1.12, -.38)): p.matrix_world = T(x, -1.5, .66, *FR)
ven = [caja(f'cv{i}{s}', (.07, 1.5, .1), (s*(1.24+i*.115), .28, .985), .02, 2, 'negro', fin=False) for i in range(4) for s in (-1, 1)]
lomo = [caja(f'cl{i}', (4.2, .03, .03), (0, -1.27, .53+i*.0), 0, 1, 'negro', fin=False) for i in range(1)]
restar(cu, ran, hun, *puer, *ven, *lomo, b=.014)
restar(prisma('con_forro', redondeado(2.2, .86, .09, 6), .9, .937, 'bisel', 0, fin=False), caja('cfh', (1.78, .46, 1), (0, 0, .9), 0, 1, 'negro', fin=False), b=.008); bpy.data.objects['con_forro'].location = (0, .28, 0)
for y in (-.115, .115):  # trampillas: se abaten hacia dentro
    e = caja(f'con_tapa{0 if y < 0 else 1}', (1.72, .215, .03), (0, y*-.93+(-.0), 0), .01, 2, 'goma', 'suelto', fin=False); o = e
    for v in o.data.vertices: pass
    o.location = (0, .28+y, .925)
for y in (-.34, .34): caja(f'con_fr{y}', (2.1, .035, .03), (0, .28+y, .945), .01, 2, 'ambar')
for n, x in (('1', -1.12), ('2', -.38)):
    caja(f'cpt{x}', (.42, .1, .08), (x, -1.18, .645), .01, 1, 'bisel', fin=False)
    for k in range(5): cil(f'cpp{x}{k}', .013, .1, (x-.12+k*.06, -1.2, .715), 'laton', 0, 8, rot=FR, fin=False)
    calco('p'+n, .13, T(x+.36, -1.292, .66, *FR))
# mandos superiores: pulsador grande y palanca de expulsión
for n, x, m in (('con_boton', 1.05, 'ambar'), ('con_eject', .3, 'brasa')):
    cojin(n, redondeado(.56, .3, .09, 8), panza(0, .13, .05, 4), m, 'suelto').location = (x, -.62, .955); prisma(n+'h', redondeado(.68, .42, .13, 8), .955, .985, 'bisel', .01, 2).location = (x, -.62, 0)
    calco('encender' if n == 'con_boton' else 'expulsar', .46, T(x, -.94, .979))
caja('con_led', (.26, .03, .05), (1.05, -1.285, .67), .012, 2, 'negro', 'suelto'); caja('con_ledh', (.34, .02, .11), (1.05, -1.278, .67), .02, 3, 'bisel')
rotulo('conr', .19, 'hueso', T(-.95, -.66, .982), .02, .003); calco('ficha16', .86, T(-1.17, -.93, .979))
for x in (-1, 1):
    for y in (-1, 1): cil(f'cpa{x}{y}', .18, .12, (x*1.5, y*.95, .06), 'goma', .03, 24)
for s in (-1, 1): tornillo((s*1.78, -1.0, .30), (math.pi/2, 0, s*math.pi/2), .05)
e = bpy.data.objects.new('ranura', None); COL['suelto'].objects.link(e); e.location = (0, .28, .94)
CX = T(4.45, -2.05, 0, 0, 0, .06)
cierra('consola', A, As, CX)
cable('ccable', [(5.6, -.85, .5), (6.0, -.4, .2), (6.1, .4, .06), (5.9, 1.6, .055), (6.4, 4.2, .055)], .05)

# ───────── Mando
A, As = abre(); pts = []
for i in range(128):  # silueta: dos lóbulos y cintura
    a = i/128*2*math.pi; c, s = math.cos(a), math.sin(a); x = 1.24*math.copysign(abs(c)**.74, c); y = .56*math.copysign(abs(s)**.84, s); y *= .74+.42*min(1, abs(x)/.95)**2; y -= .24*min(1, abs(x)/1.1)**2.2*(1 if y < 0 else .6); pts.append((x, y))
cojin('mando', pts, panza(.02, .42, .15, 6, .2), 'hueso')
for x, r in ((-.74, .33), (.74, .36)): loft(f'mdh{x}', [[Vector((x+k*math.cos(t), -.06+k*math.sin(t), z)) for t in np.linspace(0, 2*math.pi, 48, endpoint=False)] for k, z in ((r, .425), (r*.97, .435), (r*.9, .43), (r*.82, .405), (r*.3, .395))], 'hueso2' if x < 0 else 'noche')
CR = [(-.09, -.27), (.09, -.27), (.09, -.09), (.27, -.09), (.27, .09), (.09, .09), (.09, .27), (-.09, .27), (-.09, .09), (-.27, .09), (-.27, -.09), (-.09, -.09)]
def cruceta(n, m4, col='estatico', e=1, alto=.13):
    o = prisma(n, [(x*e, y*e) for x, y in CR], 0, alto, 'noche', .026*e, 4, col, fin=False); bpy.context.view_layer.update()
    bo = [cil('crb', .07*e, .1, (0, 0, alto+.03), 'negro', 0, 24, col, fin=False)]+[prisma('crt', [(-.045*e, 0), (.045*e, 0), (0, .055*e)], alto-.012, alto+.1, 'negro', 0, 1, col, fin=False) for _ in range(4)]
    for i, b in enumerate(bo[1:]): b.matrix_world = Matrix.Rotation(i*math.pi/2, 4, 'Z') @ T(0, .165*e, 0)
    restar(o, *bo, b=.006); o.matrix_world = m4; return o
cruceta('mdc', T(-.74, -.06, .39))
def boton(n, r, x, y, z, mat, letra=None, col='estatico', h=.12):
    o = loft(n, [[Vector((k*math.cos(t), k*math.sin(t), w)) for t in np.linspace(0, 2*math.pi, 36, endpoint=False)] for k, w in ((r*1.02, 0), (r*1.02, h*.55), (r*.98, h*.8), (r*.88, h*.95), (r*.7, h), (r*.35, h*.985), (r*.05, h*.98))], mat, col); o.location = (x, y, z); g = [o]
    if letra: g.append(calco(letra, r*1.15, T(x, y, z+h+.004), col, n+'_l'))
    return g
for k, (x, y, m, l) in enumerate(((.74, .11, 'pizarra', 'mx'), (.74, -.23, 'ambar', 'mb'), (.57, -.06, 'pizarra', 'my'), (.91, -.06, 'brasa', 'ma'))): boton(f'mb{k}', .088, x, y, .39, m, l)
for x in (-.13, .13): o = cojin(f'ms{x}', redondeado(.19, .07, .034, 6), panza(.41, .455, .02, 3), 'goma'); o.rotation_euler = (0, 0, .5); o.location = (x, -.1, 0)
rotulo('manr', .075, 'noche', T(0, .16, .424), .006, .001)
for x in (-.74, .74): caja(f'mg{x}', (.62, .18, .17), (x, .47, .27), .06, 5, 'noche')
cil('mtir', .06, .22, (0, .5, .2), 'goma', .02, 16, rot=FR)
cierra('mando', A, As, T(7.5, -2.85, 0, 0, 0, -.32))
cable('mcable', [(7.32, -2.28, .2), (7.15, -1.75, .08), (6.8, -2.6, .055), (6.45, -3.72, .055), (5.2, -4.0, .055), (3.75, -3.95, .055), (3.36, -3.72, .3), (3.41, -3.45, .64)], .045)
caja('mclav', (.38, .36, .19), (3.42, -3.42, .65), .05, 4, 'goma', r=(0, 0, .06)); caja('mclav2', (.26, .14, .12), (3.405, -3.62, .65), .04, 3, 'goma', r=(0, 0, .06))

# ───────── PC: sobremesa de chapa plegada, monitor de tubo sobre peana giratoria
A, As = abre()
pc = torre('pc', [(.1, 4.94, 4.1), (.12, 5.0, 4.16), (.3, 5.04, 4.2), (.40, 5.04, 4.2), (.405, 4.96, 4.12), (.43, 4.96, 4.12), (.435, 5.04, 4.2), (1.12, 5.04, 4.2), (1.2, 5.0, 4.16), (1.24, 4.92, 4.08)], 'hueso', 14, N=88, fin=False)
d1 = [caja('pcd', (1.78, .5, .54), (1.4, -2.1, .8), .04, 3, 'negro', fin=False), caja('pcd2', (1.78, .5, .54), (-.5, -2.1, .8), .04, 3, 'negro', fin=False)]
vv = [caja(f'pcv{i}', (.045, .3, .5), (-2.24+i*.1, -2.1, .8), .015, 1, 'negro', fin=False) for i in range(7)]+[caja(f'pcvs{i}', (.4, .06, .5), (2.52, -1.2+i*.14, .8), .015, 1, 'negro', fin=False) for i in range(16)]
restar(pc, *d1, *vv)
for k, x in enumerate((1.4, -.5)):
    dd = caja(f'pcf{k}', (1.74, .2, .5), (x, -1.99, .8), .03, 3, 'hueso2', fin=False); restar(dd, caja(f'pcr{k}', (1.46, .6, .075), (x, -2.1, .87), .01, 1, 'negro', fin=False), prisma(f'pcu{k}', redondeado(.4, .26, .08, 6), -1, 1, 'negro', 0, fin=False), b=.012) if False else restar(dd, caja(f'pcr{k}', (1.46, .6, .075), (x, -2.1, .87), .01, 1, 'negro', fin=False), caja(f'pcu{k}', (.36, .3, .22), (x, -2.12, .87), .07, 4, 'negro', fin=False), b=.012)
    cojin(f'pc_expul{k}', redondeado(.24, .1, .03, 5), panza(0, .07, .025, 3), 'hueso', 'suelto').matrix_world = T(x+.62, -2.085, .665, *FR); calco('d'+'ab'[k], .16, T(x-.7, -2.094, .67, *FR))
caja('pc_led', (.12, .03, .05), (.86, -2.095, .665), .012, 2, 'negro', 'suelto'); caja('pc_led2', (.12, .03, .05), (-1.04, -2.095, .665), .012, 2, 'negro')
q = cil('pcpow', .15, .1, (1.98, -2.08, .27), 'brasa', .035, 32, rot=FR, bs=4); calco('pcchapa', .98, T(-1.72, -2.107, .235, *FR))
for x in (-1, 1):
    for y in (-1, 1): cil(f'pcp{x}{y}', .22, .14, (x*2.1, y*1.7, .06), 'goma', .03, 24)
torre('mpie', [(1.24, 2.7, 2.5), (1.28, 2.76, 2.56), (1.36, 2.7, 2.5), (1.4, 2.5, 2.3), (1.42, 1.9, 1.8), (1.6, 1.7, 1.6)], 'hueso2', 3, N=72)
mo = fondo('mon', [(-1.56, 4.24, 3.42, 0), (-1.6, 4.36, 3.54, 0), (-1.57, 4.48, 3.66, 0), (-1.48, 4.56, 3.74, 0), (-1.3, 4.6, 3.78, 0), (-.62, 4.6, 3.78, 0), (-.615, 4.5, 3.68, 0), (-.58, 4.5, 3.68, 0), (-.575, 4.54, 3.72, 0), (.1, 4.4, 3.6, 0), (.6, 4.05, 3.3, .02), (1.0, 3.6, 2.95, .04), (1.4, 3.2, 2.6, .04), (1.95, 3.0, 2.4, .04), (2.03, 2.8, 2.2, .04)], 'hueso', 8, N=88, fin=False)
hu = prisma('monh', redondeado(3.84, 2.62, .3, 10), -.55, 2, 'negro', 0, fin=False); hu.matrix_world = T(0, -1.55, .24, *FR)
vt = [caja(f'monv{i}', (2.4, .06, .6), (0, -.35+i*.13, 1.95), .015, 1, 'negro', fin=False) for i in range(9)]
restar(mo, hu, *vt, b=.035, seg=3)
marco('monmarco', (3.82, 2.6, .29), (3.44, 2.26, .19), .28, 'bisel', T(0, -1.56, .24, *FR))
pantalla('pc_pantalla', 3.46, 2.28, .2, .15, T(0, -1.31, .24, *FR))
for i, x in enumerate((1.2, 1.5, 1.8)):
    for o in ruedas(f'monb{i}', .085, .09, 12, 'hueso2', 'hueso2', 'estatico', 'noche'): o.matrix_world = T(x, -1.585, -1.53, *FR) @ o.matrix_basis
cojin('monpow', redondeado(.26, .13, .03, 5), panza(0, .06, .02, 3), 'brasa').matrix_world = T(-1.86, -1.58, -1.53, *FR); calco('pcchapa', .7, T(-.0, -1.592, -1.53, *FR))
for o in ('mon', 'monmarco', 'monpow'): pass
MON = [o for o in nuevos(A)+nuevos(As, 'suelto') if o.name.startswith(('mon', 'pc_pantalla')) or (o.name.startswith('calco_pcchapa') and o.matrix_world.translation.z < 0) or o.name.startswith('monb')]
hijo(MON, T(0, -.2, 3.5, -.05))
caja('nota', (.62, .012, .62), (1.62, -1.86, 5.18-.05), 0, 1, 'lapiz', r=(-.1, .12, 0), fin=False)
PX = T(-6.6, 1.55, 0, 0, 0, .1)
cierra('pc', A, As, PX)
# teclado: teclas esculpidas con su letra
A, As = abre()
torre('tec', [(.06, 4.7, 1.8), (.08, 4.78, 1.88), (.16, 4.84, 1.94), (.22, 4.84, 1.94), (.225, 4.76, 1.86), (.24, 4.76, 1.86), (.245, 4.82, 1.92), (.33, 4.76, 1.86), (.36, 4.66, 1.76)], 'hueso2', 12, N=80, fin=False)
restar(bpy.data.objects['tec'], caja('tech', (4.44, 1.54, .3), (0, 0, .42), .05, 3, 'negro', fin=False), b=.02); caja('tecf', (4.42, 1.52, .03), (0, 0, .285), 0, 1, 'negro', fin=False)
filas = [[1]*13+[2], [1.5]+[1]*12+[1.5], [1.8]+[1]*11+[2.2], [2.3]+[1]*10+[2.7], [1.3, 1.3, 1.3, 6.5, 1.3, 1.3, 2]]
u = 4.36/15; k = 0
for r, fila in enumerate(filas):
    x = -4.36/2
    for w in fila:
        ww = w*u; m = 'tecla'
        if w > 1.2 and w < 6: m = 'tecla2'
        if r == 0 and x < -2.1: m = 'tecla3'
        if r == 2 and w == 2.2: m = 'ambar'
        y = .58-r*.29; W0, H0 = ww-.026, .264; an = []
        for dw, z, rr in ((0, 0, .03), (.012, .05, .035), (.05, .15, .05), (.062, .172, .055), (.08, .18, .055), (.12, .174, .05), (.16, .168, .045)): an.append([Vector((a, b+z*.09, z)) for a, b in redondeado(max(.05, W0-dw), H0-dw, min(rr, (H0-dw)/2-.005), 4)])
        o = loft(f'tk{k:02d}', an, m); rx = (.10, .05, 0, -.05, -.02)[r]; o.location = (x+ww/2, y, .30+(.05, .025, .005, .01, .02)[r]); o.rotation_euler = (rx, 0, 0); o['tecla'] = k+1
        if f't{k+1}' in CAL: calco(f't{k+1}', .165, Matrix.Translation(o.location) @ Euler((rx, 0, 0)).to_matrix().to_4x4() @ T(0, .017, .1735), nombre=f'calco_tk{k}', tecla=k+1)
        k += 1; x += ww
cierra('teclado', A, As, T(-6.65, -2.35, .03, .05, 0, .1))
rizado('tcable', [(-7.9, -1.42, .25), (-8.15, -1.1, .2), (-8.6, -1.0, .13), (-9.1, -.7, .13), (-9.25, -.1, .13), (-9.1, .7, .13)], .085, .026, 44, 'hueso2')
# alfombrilla y ratón
A, As = abre()
cojin('alf', redondeado(1.95, 2.15, .22), [(0, 0), (0, .03), (.015, .042)], 'tapete'); calco('tapete', 1.75, T(0, 0, .045))
cierra('tapete', A, As, T(-3.35, -2.6, 0, 0, 0, -.12))
A, As = abre()
r = loft('raton', [[Vector((a, b, z)) for a, b in anillo(w, h, 3.2, 56)] for z, w, h in ((.02, .60, .98), (.05, .66, 1.04), (.09, .66, 1.04), (.095, .63, 1.01), (.105, .63, 1.01), (.11, .66, 1.04), (.2, .65, 1.02), (.27, .59, .95), (.32, .48, .82), (.345, .34, .64), (.352, .16, .36))], 'hueso', 'suelto', fin=False)
restar(r, caja('rr', (.012, .5, .3), (0, .33, .34), 0, 1, 'negro', 'suelto', fin=False), caja('rr2', (.8, .012, .3), (0, .1, .36), 0, 1, 'negro', 'suelto', fin=False), b=.006); r.name = 'raton'
for o in nuevos(As, 'suelto'): o['grupo'] = 0
hijo(nuevos(As, 'suelto'), T(-3.35, -2.6, .045, 0, 0, -.12))

# ───────── Portátil (suelta) y su base de carga
A, As = abre()
bs = torre('base', [(.02, 1.95, 1.5), (.05, 2.06, 1.6), (.12, 2.08, 1.62), (.125, 2.0, 1.54), (.15, 2.0, 1.54), (.155, 2.08, 1.62), (.3, 2.04, 1.56), (.42, 1.94, 1.42), (.48, 1.82, 1.28), (.5, 1.7, 1.14)], 'hueso', 5, N=72, fin=False)
restar(bs, caja('bash', (1.68, .56, 1), (0, -.08, .68), .08, 4, 'negro', r=(-.26, 0, 0), fin=False)); caja('basef', (1.5, .4, .04), (0, -.05, .2), .0, 1, 'bisel', r=(-.26, 0, 0), fin=False)
for i in range(6): caja(f'bap{i}', (.05, .05, .1), (-.25+i*.1, -.03, .24), .01, 1, 'laton', r=(-.26, 0, 0), fin=False)
rotulo('basr', .13, 'noche', T(0, -.795, .27, math.pi/2-.05), .015, .0015)
HX = T(9.55, -1.2, 0, 0, 0, -.3)
cierra('base', A, As, HX)
cable('bcable', [(9.8, -.4, .1), (10.3, .3, .055), (11.2, 1.2, .055), (12.6, 2.6, .055), (13.4, 4.6, .055)], .035)
As = set(COL['suelto'].objects); S_ = 'suelto'
cont = redondeado(1.6, 3.36, .26, 14)
hb = cojin('por', cont, panza(-.21, .2, .1, 6, -.02), 'ambar', S_, fin=False)
res = [prisma('porh', [(x, y+.42) for x, y in redondeado(1.42, 2.3, .15, 10)], .165, 1, 'negro', 0, col=S_, fin=False), prisma('pord', [(x-.38, y-1.0) for x, y in redondeado(.68, .68, .33, 12)], .17, 1, 'negro', 0, col=S_, fin=False)]
res += [caja(f'pora{i}', (.045, .3, .2), (.36+i*.085, -1.43, .28), .02, 2, 'negro', S_, r=(0, 0, -.4), fin=False) for i in range(5)]
res += [caja('porvol', (.1, .5, .12), (-.82, .6, .02), .02, 2, 'negro', S_, fin=False)]
restar(hb, *res, b=.014); hb.name = 'por'
cojin('por_lente', [(x, y+.42) for x, y in redondeado(1.4, 2.28, .14, 10)], [(0, .15), (0, .178), (.012, .186)], 'vidrio', S_); calco('lente', .62, T(0, -.655, .1885), S_, 'por_cal0')
pantalla('por_pantalla', 1.2, 2.04, .06, .0, T(0, .45, .189), nx=16, ny=24)
cruceta('por_dpad', T(-.38, -1.0, .165), S_, 1.04, .14)
for g in (boton('por_a', .135, .54, -.88, .185, 'brasa', 'ma', S_), boton('por_b', .135, .22, -1.06, .185, 'noche', 'mb', S_)): pass
bpy.data.objects['por_b_l'].data.materials[0] = M['calco']
for i, x in enumerate((-.17, .09)): o = cojin(f'por_s{i}', redondeado(.2, .075, .036, 6), panza(.185, .24, .02, 3), 'goma', S_); o.rotation_euler = (0, 0, .35); o.location = (x, -1.42, 0)
cojin('por_vol', redondeado(.14, .06, .025, 4), panza(0, .05, .015, 3), 'noche', S_).matrix_world = T(-.795, .66, .02, 0, -math.pi/2, 0) @ Matrix.Rotation(math.pi/2, 4, 'Z')
for x in (-.52, .52): caja(f'por_g{x}', (.44, .14, .2), (x, 1.63, -.02), .05, 4, 'brasa', S_)
caja('por_ran', (.9, .06, .1), (0, 1.665, -.02), .01, 1, 'negro', S_, fin=False)
prisma('por_led', redondeado(.09, .035, .015, 4), .19, .21, 'negro', 0, 2, S_).location = (.6, 1.6, 0)
rotulo('porrot', .085, 'noche', T(0, 1.62, .2), .012, .001, S_)
for x in (-.66, .66):
    for y in (-1.5, 1.5): [setattr(o, 'name', 'por_'+o.name) for o in tornillo((x, y, -.205), (math.pi, 0, 0), .05, 'acero', S_)]
calco('garantia', .5, T(0, .2, -.214, math.pi, 0, 0), S_, 'por_cal1')
e = bpy.data.objects.new('portatil', None); COL['suelto'].objects.link(e)
bpy.context.view_layer.update()
for o in nuevos(As, 'suelto'):
    if o is not e: mw = o.matrix_world.copy(); o.parent = e; o.matrix_world = mw; o.name = o.name if o.name.startswith('por') else 'por_'+o.name
e.matrix_world = HX @ T(0, -.02, 2.0, math.pi/2-.26, 0, 0)

# ───────── Flexo de muelles
A, As = abre()
def tubo(n, a, b, r, mat): a, b = Vector(a), Vector(b); d = b-a; return cil(n, r, d.length, (a+b)/2, mat, 0, 20, rot=d.to_track_quat('Z', 'Y').to_euler(), fin=False)
torre('fb', [(0, 1.8, 1.8), (.03, 1.94, 1.94), (.1, 1.96, 1.96), (.13, 1.9, 1.9), (.15, 1.7, 1.7), (.17, 1.66, 1.66), (.24, 1.6, 1.6), (.27, 1.5, 1.5), (.29, 1.2, 1.2)], 'ambar', 2, N=72); cil('fb2', .17, .4, (0, 0, .42), 'cromo', .04, 32); cil('fbi', .11, .09, (.52, -.4, .3), 'brasa', .03, 24)
j0, j1, j2 = Vector((0, 0, .62)), Vector((.75, .5, 4.3)), Vector((-1.95, -2.9, 7.25))
def resorte(n, a, b, R, r, v): return poli(n, [a.lerp(b, t)+(lambda s, w: s*math.cos(t*v*2*math.pi)*R+w*math.sin(t*v*2*math.pi)*R)((b-a).orthogonal().normalized(), (b-a).normalized().cross((b-a).orthogonal().normalized())) for t in np.linspace(0, 1, v*10+1)], r, 'cromo', res=1)
for s in (-.13, .13): tubo(f'fa{s}', j0+Vector((s, 0, 0)), j1+Vector((s, 0, 0)), .042, 'ambar'); tubo(f'fc{s}', j1+Vector((0, s, 0)), j2+Vector((0, s, 0)), .042, 'ambar')
for a, b, f0, f1 in ((j0, j1, .1, .42), (j1, j2, .06, .36)):
    for s in (-.0,): resorte(f'fr{f0}', a.lerp(b, f0), a.lerp(b, f1), .062, .015, 26); tubo(f'frv{f0}', a.lerp(b, f1), a.lerp(b, f1+.18), .012, 'cromo')
for i, j in enumerate((j0, j1, j2)):
    cil(f'fj{i}', .17, .3, j, 'cromo', .03, 32, rot=(0, math.pi/2, 0)); cil(f'fjp{i}', .13, .5, j, 'goma', .03, 24, rot=(0, math.pi/2, 0))
    for o in ruedas(f'fjr{i}', .12, .12, 10, 'goma', 'goma', 'estatico', 'goma'): o.matrix_world = T(*(j+Vector((.25, 0, 0))), 0, math.pi/2, 0) @ o.matrix_basis
eje = Vector((-.62, -.16, -.77)).normalized(); q = eje.to_track_quat('-Z', 'Y').to_euler(); c = j2+eje*.55
bm = bmesh.new(); perf = [(.12, .74), (.2, .72), (.23, .66), (.23, .5), (.3, .47), (.36, .4), (.40, .28), (.46, .14), (.62, -.08), (.82, -.32), (.98, -.52), (1.05, -.66), (1.08, -.70), (1.08, -.74), (1.05, -.745), (1.03, -.71), (.95, -.55), (.78, -.32), (.42, .14), (.05, .3)]; ns = 72
an = [[bm.verts.new((r*math.cos(2*math.pi*i/ns), r*math.sin(2*math.pi*i/ns), z)) for i in range(ns)] for r, z in perf]
for a, b in zip(an, an[1:]):
    for i in range(ns): k = (i+1) % ns; bm.faces.new([a[i], b[i], b[k], a[k]])
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
o = malla('pantallaflexo', bm, 'ambar'); o.data.materials.append(M['papel']); [setattr(p, 'material_index', 1) for p in o.data.polygons if p.index >= 14*ns]; o.data.set_sharp_from_angle(angle=math.radians(40)); o.location = c; o.rotation_euler = q
bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=28, v_segments=18, radius=.33); o = malla('bombilla', bm, 'papel', 'suelto'); o.location = c+eje*.24
FL = T(10.9, 1.9, 0)
cierra('flexo', A, As, FL)
bpy.context.view_layer.update(); LAMP = FL @ (c+eje*.3); LDIR = eje
cable('fcable', [(11.0, 2.8, .1), (11.2, 4.0, .06), (12.1, 4.6, .05), (13.9, 4.8, .05)], .035, 'brasa')

# ───────── Reloj de pared
A, As = abre(); RX = (-10.15, 4.86, 7.0)
loft('reloj', [[Vector((k*math.cos(t), y, k*math.sin(t))) for t in np.linspace(0, 2*math.pi, 96, endpoint=False)] for k, y in ((1.1, .14), (1.16, .1), (1.18, 0), (1.16, -.1), (1.1, -.16), (1.03, -.17), (1.0, -.14), (.99, -.02))], 'noche', tapas=False, fin=False)
cil('relojc', 1.0, .05, (0, -.03, 0), 'papel', 0, 72, rot=FR, fin=False); calco('reloj', 1.96, T(0, -.06, 0, *FR))
cierra('reloj', A, As, T(*RX))
e = bpy.data.objects.new('reloj_eje', None); COL['suelto'].objects.link(e); e.location = (RX[0], RX[1]-.09, RX[2])

# ───────── Ficus en tiesto de barro
A, As = abre()
torre('mac', [(.12, 1.26, 1.26), (.14, 1.34, 1.34), (.9, 1.66, 1.66), (1.14, 1.76, 1.76), (1.15, 1.92, 1.92), (1.2, 1.96, 1.96), (1.44, 2.0, 2.0), (1.48, 1.96, 1.96), (1.48, 1.78, 1.78), (1.3, 1.74, 1.74)], 'barro', 2, N=72); cil('mact', .88, .05, (0, 0, 1.34), 'tierra', 0, 40, fin=False)
torre('mapl', [(0, 1.7, 1.7), (.03, 1.86, 1.86), (.1, 1.98, 1.98), (.14, 1.98, 1.98), (.14, 1.9, 1.9), (.07, 1.76, 1.76)], 'barro', 2, N=64)
bm = bmesh.new()
for i in range(70):
    a, r = random.uniform(0, 6.28), .84*random.random()**.5; bmesh.ops.create_icosphere(bm, subdivisions=1, radius=random.uniform(.03, .07), matrix=Matrix.Translation((r*math.cos(a), r*math.sin(a), 1.37)))
malla('tierra2', bm, 'tierra')
def hoja(n, p0, dirh, elev, largo, ancho, curva, giro):
    """Hoja ovalada con nervio hundido, canto ondulado y punta; dos caras con grueso."""
    bm = bmesh.new(); NU, NV = 16, 8; d = Vector((math.cos(dirh), math.sin(dirh), 0)); s = Vector((-d.y, d.x, 0)); G = []; p = Vector(p0); e = elev; fila = []
    for i in range(NU+1):
        t = i/NU; w = ancho*(math.sin(math.pi*t**.86)**.8)*(1-.25*t) if 0 < t < 1 else .004; f = d*math.cos(e)+Vector((0, 0, 1))*math.sin(e); nn = -d*math.sin(e)+Vector((0, 0, 1))*math.cos(e); ss = s*math.cos(giro)+nn*math.sin(giro); nv = nn*math.cos(giro)-s*math.sin(giro); fila = []
        for j in range(NV+1): v = j/NV*2-1; fila.append(bm.verts.new(p+ss*w*v+nv*(abs(v)**1.3*w*.34+.018*math.sin(t*15+v*2)*abs(v)-.012*(abs(v) < .1))))
        G.append(fila); p = p+f*largo/NU; e -= curva/NU
    for a, b in zip(G, G[1:]):
        for j in range(NV): bm.faces.new([a[j], a[j+1], b[j+1], b[j]])
    o = malla(n, bm, 'hoja'); m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = .014; m.offset = 0
    poli(n+'n', [G[i][NV//2].co.copy()+Vector((0, 0, .006)) for i in range(NU)] if False else [v for v in COP(G, NV)], .011, 'hoja2', res=1)
def COP(G, NV): return NERV
_hoja = hoja
def hoja(n, *a):
    global NERV; NERV = [Vector((0, 0, -9)), Vector((0, 0, -9.01))]; _hoja(n, *a); bpy.data.objects.remove(bpy.data.objects[n+'n'])
    me = bpy.data.objects[n].data; c = [me.vertices[i*9+4].co.copy() for i in range(16)]; poli(n+'n', [v+Vector((0, 0, .008)) for v in c], .012, 'hoja2', res=1)
k = 0
for tl, (bx, by, h, inc) in enumerate(((-.1, .05, 3.5, .1), (.3, -.12, 2.7, -.22), (-.32, -.2, 2.3, .3))):
    tr = suaviza([(bx, by, 1.3), (bx+inc*.4, by, 1.3+h*.4), (bx+inc*1.3, by-.1, 1.3+h*.75), (bx+inc*1.7, by-.12, 1.3+h)], 8); poli(f'tallo{tl}', tr, .045, 'tallo', res=3); nh = 9-tl*2
    for i in range(nh):
        t = .22+.78*i/(nh-1); p = tr[min(len(tr)-1, int(t*(len(tr)-1)))]; a = i*2.399+tl*1.3; el = .15+.9*t**3; L = random.uniform(1.25, 1.55)*(1-.25*t**4); q = p+Vector((math.cos(a), math.sin(a), .55)).normalized()*.32
        poli(f'pec{k}', [p, p.lerp(q, .5)+Vector((0, 0, .03)), q], .022, 'tallo', res=1); hoja(f'hj{k}', q, a, el, L, random.uniform(.36, .44), random.uniform(.8, 1.35), random.uniform(-.35, .35)); k += 1
cierra('planta', A, As, T(-11.05, 2.7, 0))

# ───────── Lapicero, libros, taza
A, As = abre()
cl = torre('lap', [(.0, .82, .82), (.03, .88, .88), (.08, .9, .9), (1.02, .9, .9), (1.06, .87, .87)], 'pizarra', 2, N=56, fin=False); restar(cl, cil('lapx', .38, 1.2, (0, 0, .74), 'negro', 0, 48, fin=False)); torre('lapf', [(.24, .905, .905), (.25, .915, .915), (.36, .915, .915), (.37, .905, .905)], 'hueso', 2, N=56)
for i, (m, a, l) in enumerate((('lapiz', .2, 1.9), ('brasa', -.23, 1.75), ('noche', .1, 2.05), ('hueso', -.08, 1.8))):
    d = Vector((math.sin(a), math.cos(i*2)*.16, 1)).normalized(); q = d.to_track_quat('Z', 'Y').to_euler(); p0 = Vector((-math.sin(a)*.6, 0, .1)); cil(f'lz{i}', .055, l, p0+d*l/2, m, .006, 6, rot=q, fin=False); cil(f'lzp{i}', .054, .2, p0+d*(l+.1), 'abedul', 0, 18, rot=q, r2=.014, fin=False); cil(f'lzm{i}', .017, .05, p0+d*(l+.2), m, 0, 12, rot=q, r2=.003, fin=False)
cierra('lapices', A, As, T(1.62, 2.95, 0))
A, As = abre(); z = 0
for i, (m, w, d, h, r, lo) in enumerate((('noche', 2.3, 1.6, .3, .05, 'lomo1'), ('brasa', 2.05, 1.5, .25, -.1, 'lomo2'), ('ambar', 1.8, 1.35, .2, .12, 'lomo3'))):
    R_ = Matrix.Rotation(r, 4, 'Z'); g = [caja(f'li{i}a', (w, d, .03), (0, 0, z+.015), .012, 2, m), caja(f'li{i}b', (w, d, .03), (0, 0, z+h-.015), .012, 2, m), caja(f'li{i}l', (w, .035, h-.01), (0, -d/2+.012, z+h/2), .014, 2, m), caja(f'li{i}p', (w-.1, d-.08, h-.07), (0, .02, z+h/2), 0, 1, 'papel', fin=False)]
    for k in range(4): g.append(caja(f'li{i}h{k}', (w-.094, d-.074, .006), (0, .02, z+.06+k*(h-.12)/3), 0, 1, 'hueso2', fin=False))
    g.append(calco(lo, w*.62, T(-.2, -d/2-.0085, z+h/2, *FR)))
    for o in g: bpy.context.view_layer.update(); o.matrix_world = R_ @ o.matrix_world
    z += h
cierra('libros', A, As, T(-10.95, -1.7, 0, 0, 0, .25))
A, As = abre()
tz = torre('taza', [(.0, .6, .6), (.02, .7, .7), (.05, .8, .8), (.14, .9, .9), (.3, .94, .94), (.92, .94, .94), (.96, .92, .92), (.965, .88, .88)], 'hueso', 2, N=64, fin=False); restar(tz, torre('tazx', [(.1, .5, .5), (.16, .76, .76), (.3, .84, .84), (1.2, .86, .86)], 'negro', 2, N=48, fin=False), b=.012)
torre('cafe', [(.74, .8, .8), (.76, .845, .845)], 'cafe', 2, N=48); torre('tazb', [(.2, .925, .925), (.21, .95, .95), (.34, .952, .952), (.35, .942, .942)], 'brasa', 2, N=64)
poli('asa', suaviza([(.42, 0, .76), (.62, 0, .8), (.8, 0, .68), (.8, 0, .42), (.62, 0, .26), (.42, 0, .27)], 7), .062, 'hueso', res=4); calco('pega', .5, T(-.05, -.476, .56, math.pi/2-.0, 0, 0)) if False else None
cierra('taza', A, As, T(1.72, -2.1, 0, 0, 0, -.6))
torre('posa', [(0, 1.2, 1.2), (.03, 1.22, 1.22), (.04, 1.18, 1.18)], 'contrachapado', 2, N=48).location = (1.72, -2.1, 0)
# migas de vida: goma, clips y púas de lápiz
cojin('goma1', redondeado(.5, .24, .05, 4), panza(.0, .16, .04, 3), 'hueso').matrix_world = T(-9.6, -3.4, 0, 0, 0, .5); cojin('goma2', redondeado(.28, .25, .02, 3), panza(-.003, .166, .02, 2), 'pizarra').matrix_world = T(-9.67, -3.44, 0, 0, 0, .5)

bpy.context.view_layer.update()

# ───────── Aplicar modificadores y curvas
dg = bpy.context.evaluated_depsgraph_get(); hechos = []
for cn in ('estatico', 'suelto'):
    for o in list(COL[cn].objects):
        if o.type == 'EMPTY': continue
        ev = o.evaluated_get(dg); me = bpy.data.meshes.new_from_object(ev, preserve_all_data_layers=True, depsgraph=dg); hechos.append((cn, o, me, o.matrix_world.copy(), dict(o.items())))
for cn, o, me, mw, pr in hechos:
    if o.type == 'CURVE':
        n, pa = o.name, o.parent; bpy.data.objects.remove(o); q = bpy.data.objects.new(n, me); COL[cn].objects.link(q)
        for p in me.polygons: p.use_smooth = False
        if pa: q.parent = pa
        q.matrix_world = mw
    else: o.modifiers.clear(); o.data = me
    k = pr.get('tecla', 0)
    if cn == 'estatico':
        at = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
        for d in at.data: d.color = (k/255, pr.get('grupo', 0)/255, 0, 1)
for o in list(COL['aux'].objects): bpy.data.objects.remove(o)
# cables suaves
for o in COL['estatico'].objects:
    if 'cable' in o.name or (o.data.materials and len(o.data.polygons) > 60 and o.name.startswith(('asa', 'tvasa', 'tvpie', 'tallo', 'pec', 'hj', 'fr'))):
        for p in o.data.polygons: p.use_smooth = True
def uvcaja(o, e=.25):
    me = o.data; uv = me.uv_layers.get('UVMap') or me.uv_layers.new(name='UVMap'); mw = o.matrix_world; r = mw.to_3x3()
    for p in me.polygons:
        n = r @ p.normal; a = max(range(3), key=lambda i: abs(n[i]))
        for li in p.loop_indices:
            c = mw @ me.vertices[me.loops[li].vertex_index].co; uv.data[li].uv = ((c.y, c.z), (c.x, c.z), (c.x, c.y))[a]; uv.data[li].uv = (uv.data[li].uv[0]*e, uv.data[li].uv[1]*e)
for cn in ('estatico', 'suelto'):
    for o in COL[cn].objects:
        if o.type == 'MESH' and 'pantalla' not in o.name[2:] and not o.name.startswith('placa_') and o.data.materials[0].name != 'calco': uvcaja(o, {'mesa': 1/11, 'fichero': .26, 'pared': .1}.get(o.name, .25))
json.dump(GRUPOS, open(os.path.join(AQUI, '..', 'src', 'grupos.json'), 'w'))
print('TRIS estatico', sum(len(p.vertices)-2 for o in COL['estatico'].objects for p in o.data.polygons), 'suelto', sum(len(p.vertices)-2 for o in COL['suelto'].objects if o.type == 'MESH' for p in o.data.polygons))
S['lamp'] = list(LAMP); S['ldir'] = list(LDIR)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(AQUI, 'escena.blend'))
