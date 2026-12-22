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
    'pared': ('#5E7BB0', .95, 0, 0), 'mesa': ('#C08A52', .45, 0, .2), 'canto': ('#E9DCC2', .5, 0, .2),
    'hueso': ('#EFE4D0', .42, 0, .15), 'hueso2': ('#D9CBB2', .5, 0, .1), 'noche': ('#1C2340', .38, 0, .25), 'negro': ('#11131C', .5, 0, 0),
    'bisel': ('#1A1C27', .28, 0, .5), 'brasa': ('#EE4527', .34, 0, .45), 'brasa2': ('#C93318', .45, 0, .2), 'ambar': ('#FFAA10', .34, 0, .4), 'pizarra': ('#4A5F8F', .4, 0, .2),
    'abedul': ('#E2BE8C', .55, 0, .15), 'contrachapado': ('#B98A55', .7, 0, 0), 'cromo': ('#D8DADF', .22, 1, 0), 'laton': ('#D9A648', .28, 1, 0), 'acero': ('#8C919D', .38, 1, 0),
    'goma': ('#23252E', .8, 0, 0), 'hoja': ('#3F7D50', .5, 0, .2), 'hoja2': ('#8DB05A', .5, 0, .2), 'tierra': ('#3A2A20', 1, 0, 0), 'papel': ('#F6F0E2', .9, 0, 0),
    'tecla': ('#F2E9D8', .5, 0, .1), 'tecla2': ('#4A5F8F', .5, 0, .1), 'tecla3': ('#F2482B', .5, 0, .1), 'letrero': ('#F6EDDC', .5, 0, .2), 'tapete': ('#26305A', .95, 0, 0), 'lapiz': ('#FFAE12', .5, 0, .2),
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
for n, im in (('mesa', madera('t_mesa', 2048, 1024, '#D29A5C', '#93592B', 7, 3)), ('abedul', madera('t_abedul', 1024, 1024, '#EACB9C', '#CFA069', 1, 11, 34)), ('contrachapado', madera('t_contra', 512, 512, '#D9AE78', '#8B5D32', 9, 5, 4))):
    nt = M[n].node_tree; t = nt.nodes.new('ShaderNodeTexImage'); t.image = im; nt.links.new(t.outputs[0], nt.nodes['Principled BSDF'].inputs['Base Color'])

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
FR = (math.pi/2, 0, 0)  # plano XY → mirando a cámara (-y)

# ───────── Mesa y pared
caja('mesa', (27, 9.6, .5), (0, .2, -.25), .1, 4, 'mesa'); caja('mesa_canto', (27.02, 9.62, .16), (0, .2, -.36), .03, 2, 'canto')
for i, (x, w) in enumerate(((-8.9, 8.6), (0, 8.6), (8.9, 8.6))):
    caja(f'faldon{i}', (w, .3, 3.2), (x, -4.2, -2.2), .05, 3, 'hueso'); caja(f'tirador{i}', (1.5, .16, .16), (x, -4.42, -1.2), .06, 4, 'laton')
bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=1); o = malla('pared', bm, 'pared'); o.scale = (22, 9, 1); o.rotation_euler = FR; o.location = (0, 5.02, 6)
bpy.context.view_layer.update()
rotulo('muro', 1.7, 'letrero', T(-.6, 4.62, 7.05, math.pi/2), .3, .025)
for i, L in enumerate(MARCA['letras']):  # separadores que despegan las letras de la pared
    x = -.6+(L['x']+L['w']/2-MARCA['ancho']/2)*.017
    for z in (6.55, 7.6): cil(f'sep{i}{z}', .035, .3, (x-.02 if L['w'] < 40 else x-(.3 if z < 7 else .0), 4.88, z), 'acero', 0, 10, rot=FR, fin=False)

# ───────── Fichero 3×3 (los frentes los pone la web)
FX, FY, FZ, P = -.75, .55, .3, 1.27
W = P*3+.3
A = set(COL['estatico'].objects)
f = caja('fichero', (W, 3.7, W), (0, 0, W/2), .1, 4, 'abedul')
hs = [caja(f'h{c}{r}', (1.19, 3.6, 1.19), ((c-1)*P, -.35, .15+P/2+r*P), .05, 3, 'negro', fin=False) for c in range(3) for r in range(3)]
restar(f, *hs, b=.016)
for c in range(3):
    for r in range(3): caja(f'fondo{c}{r}', (1.2, .04, 1.2), ((c-1)*P, 1.42, .15+P/2+r*P), 0, 1, 'contrachapado', fin=False)
for x in (-1, 1):
    for y in (-1, 1): cil(f'pata{x}{y}', .17, .3, (x*(W/2-.35), y*1.4, -.15), 'laton', .03, 28)
hijo(nuevos(A), T(FX, FY, FZ))

# ───────── Tele
A = set(COL['estatico'].objects); As = set(COL['suelto'].objects)
tv = caja('tv', (5.7, 1.7, 4.5), (0, -1.0, 2.25), .42, 8, 'brasa', fin=False)
bpy.context.view_layer.update()
hueco = prisma('tvh', redondeado(4.86, 3.12, .34, 10), -2, 2, 'negro', 0, fin=False); hueco.matrix_world = T(0, -2.5+.62, 2.72, *FR) @ Matrix.Translation((0, 0, 1))
hueco2 = caja('tvp', (4.86, .3, .74), (0, -1.86, .66), .09, 4, 'negro', fin=False)
restar(tv, hueco, hueco2, b=.03, seg=3)
caja('tvculo', (5.0, 2.6, 3.9), (0, .95, 2.2), .5, 6, 'brasa2', conico=(.7, .7, -.04))
for i in range(9): caja(f'tvr{i}', (3.2, .05, .05), (0, .4+i*.17, 4.13-i*.045), .01, 1, 'negro', fin=False)
bpy.context.view_layer.update()
# marco interior inclinado
bm = bmesh.new(); a = redondeado(4.84, 3.10, .33, 10); b_ = redondeado(4.44, 2.78, .26, 10); va = [bm.verts.new((x, y, .0)) for x, y in a]; vb = [bm.verts.new((x, y, -.26)) for x, y in b_]; vc = [bm.verts.new((x*.98, y*.98, -.34)) for x, y in b_]
n = len(a)
for i in range(n):
    j = (i+1) % n; bm.faces.new([va[i], va[j], vb[j], vb[i]]); bm.faces.new([vb[i], vb[j], vc[j], vc[i]])
bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.reverse_faces(bm, faces=bm.faces) if bm.faces[0].normal.z < 0 else None
o = malla('tvmarco', bm, 'bisel'); o.matrix_world = T(0, -1.82, 2.72, *FR)
pantalla('tv_pantalla', 4.42, 2.76, .26, .16, T(0, -1.56, 2.72, *FR))
caja('tvpanel', (4.8, .1, .68), (0, -1.76, .66), .06, 3, 'noche')
for i in range(31): caja(f'tvalt{i}', (.045, .06, .42), (-2.1+i*.1, -1.8, .66), .018, 2, 'negro', fin=False)
for i, x in enumerate((1.62, 2.1)):
    k = cil(f'tv_mando{i}', .185, .2, (x, -1.9, .66), 'cromo', .025, 40, 'suelto', FR); caja(f'tvmk{i}', (.03, .02, .14), (x, -2.005, .72), .005, 1, 'brasa', 'suelto', fin=False)
    cil(f'tvma{i}', .23, .05, (x, -1.82, .66), 'negro', .01, 40, rot=FR)
for x in (-1, 1): caja(f'tvpie{x}', (.9, 2.2, .16), (x*1.9, -.3, -.0), .06, 3, 'goma')
cil('antb', .36, .22, (.3, .4, 4.45), 'negro', .08, 40, r2=.28)
for s, l in ((-1, 3.1), (1, 2.7)):
    a = s*.55; d = Vector((math.sin(a), .12, math.cos(a))).normalized(); p0 = Vector((.3+s*.1, .4, 4.52)); q = d.to_track_quat('Z', 'Y').to_euler()
    cil(f'ant{s}', .032, l*.55, p0+d*l*.275, 'cromo', 0, 14, rot=q, fin=False); cil(f'antc{s}', .02, l*.5, p0+d*l*.75, 'cromo', 0, 12, rot=q, fin=False)
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=12, radius=.06); o = malla(f'antp{s}', bm, 'cromo'); o.location = p0+d*l
TVX = T(4.75, 1.75, .08, 0, 0, -.07)
hijo(nuevos(A), TVX); hijo(nuevos(As, 'suelto'), TVX)

# ───────── Consola
A = set(COL['estatico'].objects); As = set(COL['suelto'].objects)
caja('con_base', (3.7, 2.5, .34), (0, 0, .25), .1, 5, 'hueso')
cu = caja('con_cuerpo', (3.7, 2.5, .52), (0, 0, .66), .16, 7, 'noche', fin=False)
ran = caja('con_ran', (1.74, .44, 1.2), (0, .25, 1.0), .06, 3, 'negro', fin=False)
hun = caja('con_hun', (2.1, .82, .12), (0, .25, .95), .055, 3, 'negro', fin=False)
puer = [prisma(f'cp{x}', redondeado(.52, .26, .1, 6), -1, .3, 'negro', 0, fin=False) for x in (-1, 1)]
bpy.context.view_layer.update()
for p, x in zip(puer, (-1.05, -.35)): p.matrix_world = T(x, -1.4, .62, *FR)
ven = [caja(f'cv{i}', (.055, .85, .2), (-1.62+i*.13, .35, .95), .02, 2, 'negro', fin=False) for i in range(4)]+[caja(f'cw{i}', (.055, .85, .2), (1.62-i*.13, .35, .95), .02, 2, 'negro', fin=False) for i in range(4)]
restar(cu, ran, hun, *puer, *ven, b=.014)
caja('con_forro', (2.02, .76, .02), (0, .25, .875), .0, 1, 'bisel', fin=False)
caja('con_fr', (2.02, .04, .03), (0, .015, .9), .01, 2, 'ambar'); caja('con_fr2', (2.02, .04, .03), (0, .485, .9), .01, 2, 'ambar')
for x in (-1.05, -.35):
    caja(f'cpt{x}', (.4, .1, .07), (x, -1.13, .60), .01, 1, 'bisel', fin=False)
    for k in range(5): cil(f'cpp{x}{k}', .012, .1, (x-.12+k*.06, -1.15, .665), 'laton', 0, 8, rot=FR, fin=False)
caja('con_boton', (.52, .2, .12), (1.12, -.78, .95), .05, 4, 'ambar', 'suelto'); caja('con_bh', (.62, .3, .04), (1.12, -.78, .915), .018, 2, 'bisel')
caja('con_eject', (.52, .2, .12), (.42, -.78, .95), .05, 4, 'brasa', 'suelto'); caja('con_eh', (.62, .3, .04), (.42, -.78, .915), .018, 2, 'bisel')
caja('con_led', (.3, .05, .05), (1.12, -1.245, .66), .02, 3, 'negro', 'suelto')
rotulo('conr', .17, 'hueso', T(-.98, -.78, .925), .02, .002)
for x in (-1, 1):
    for y in (-1, 1): cil(f'cpa{x}{y}', .16, .1, (x*1.5, y*.95, .05), 'goma', .02, 24)
e = bpy.data.objects.new('ranura', None); COL['suelto'].objects.link(e); e.location = (0, .25, .92)
CX = T(4.45, -2.0, 0, 0, 0, .06)
hijo(nuevos(A), CX); hijo(nuevos(As, 'suelto'), CX)

# ───────── Mando
A = set(COL['estatico'].objects)
pts = []
for i in range(96):  # silueta de hueso: dos lóbulos y cintura
    a = i/96*2*math.pi; c, s = math.cos(a), math.sin(a); x = 1.2*math.copysign(abs(c)**.72, c); y = .55*math.copysign(abs(s)**.8, s); y *= .8+.36*min(1, abs(x)/.95)**2; y -= .2*min(1, abs(x)/1.1)**2.2*(1 if y < 0 else .55); pts.append((x, y))
prisma('mando', pts, .02, .36, 'hueso', .13, 6); prisma('mandoj', [(x*1.004, y*1.004) for x, y in pts], .17, .195, 'noche', 0, fin=False)
cil('mdh', .32, .05, (-.72, -.06, .36), 'hueso2', .015, 40)
prisma('mdc', [(-.085, -.25), (.085, -.25), (.085, -.085), (.25, -.085), (.25, .085), (.085, .085), (.085, .25), (-.085, .25), (-.085, .085), (-.25, .085), (-.25, -.085), (-.085, -.085)], .36, .47, 'noche', .022, 3).location = (-.72, -.06, 0)
for k, (x, y, m) in enumerate(((.72, .13, 'ambar'), (.72, -.25, 'brasa'), (.53, -.06, 'pizarra'), (.91, -.06, 'noche'))): cil(f'mb{k}', .095, .13, (x, y, .4), m, .03, 32, bs=4)
for x in (-.13, .13): caja(f'ms{x}', (.17, .07, .06), (x, -.1, .375), .028, 3, 'noche', r=(0, 0, .5))
for x in (-.72, .72): caja(f'mg{x}', (.6, .16, .16), (x, .47, .22), .05, 4, 'noche')
hijo(nuevos(A), T(7.35, -2.75, 0, 0, 0, -.32))
cable('mcable', [(7.18, -2.25, .2), (7.05, -1.7, .08), (6.75, -2.6, .055), (6.45, -3.75, .055), (5.2, -4.05, .055), (3.75, -3.95, .055), (3.42, -3.6, .3), (3.46, -3.2, .6)], .045)
caja('mclav', (.36, .34, .17), (3.46, -3.28, .61), .05, 3, 'goma', r=(0, 0, .06))

# ───────── PC
A = set(COL['estatico'].objects); As = set(COL['suelto'].objects)
pc = caja('pc', (5.0, 4.2, 1.15), (0, 0, .67), .12, 5, 'hueso', fin=False)
d1 = [caja('pcd', (1.72, .5, .5), (1.32, -2.1, .74), .04, 3, 'negro', fin=False), caja('pcd2', (1.72, .5, .5), (-.55, -2.1, .74), .04, 3, 'negro', fin=False)]
vv = [caja(f'pcv{i}', (.05, .3, .62), (-2.2+i*.12, -2.1, .68), .02, 2, 'negro', fin=False) for i in range(6)]
restar(pc, *d1, *vv)
for k, x in enumerate((1.32, -.55)):
    dd = caja(f'pcf{k}', (1.68, .2, .46), (x, -1.97, .74), .03, 3, 'hueso2', fin=False); restar(dd, caja(f'pcr{k}', (1.4, .6, .075), (x, -2.1, .79), .01, 1, 'negro', fin=False), caja(f'pcu{k}', (.34, .3, .2), (x, -2.1, .79), .06, 3, 'negro', fin=False), b=.01)
    caja(f'pce{k}', (.2, .06, .09), (x+.6, -2.09, .62), .02, 2, 'hueso')
caja('pc_led', (.12, .04, .05), (.8, -2.09, .62), .012, 2, 'negro', 'suelto'); cil('pcpow', .13, .08, (2.29, -2.1, .95), 'brasa', .025, 32, rot=FR)
rotulo('pcr_', .13, 'noche', T(-1.95+.3, -2.108, 1.12, *FR), .015, .0015)
for x in (-1, 1):
    for y in (-1, 1): cil(f'pcp{x}{y}', .2, .12, (x*2.1, y*1.7, .05), 'goma', .02, 24)
cil('mpie', 1.15, .16, (0, .1, 1.32), 'hueso2', .05, 56); cil('mcuello', .75, .26, (0, .1, 1.48), 'hueso', .06, 48, r2=.95)
mo = caja('mon', (4.5, 1.5, 3.75), (0, -.75, 3.42), .3, 7, 'hueso', fin=False)
bpy.context.view_layer.update()
hu = prisma('monh', redondeado(3.86, 2.62, .26, 10), -2, 2, 'negro', 0, fin=False); hu.matrix_world = T(0, -1.55+.5, 3.62, *FR) @ Matrix.Translation((0, 0, 1))
restar(mo, hu, caja('monl', (4.0, .1, .035), (0, -1.5, 2.12), 0, 1, 'negro', fin=False), b=.03, seg=3)
caja('monculo', (4.0, 2.3, 3.3), (0, 1.0, 3.35), .4, 6, 'hueso2', conico=(.68, .7, -.05))
bm = bmesh.new(); a = redondeado(3.84, 2.6, .25, 10); b_ = redondeado(3.46, 2.28, .2, 10); va = [bm.verts.new((x, y, 0)) for x, y in a]; vb = [bm.verts.new((x, y, -.24)) for x, y in b_]; vc = [bm.verts.new((x*.98, y*.98, -.3)) for x, y in b_]
n = len(a)
for i in range(n):
    j = (i+1) % n; bm.faces.new([va[i], va[j], vb[j], vb[i]]); bm.faces.new([vb[i], vb[j], vc[j], vc[i]])
bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.reverse_faces(bm, faces=bm.faces) if bm.faces[0].normal.z < 0 else None
o = malla('monmarco', bm, 'bisel'); o.matrix_world = T(0, -1.47, 3.62, *FR)
pantalla('pc_pantalla', 3.44, 2.26, .2, .13, T(0, -1.23, 3.62, *FR))
for i, x in enumerate((1.3, 1.52, 1.74)): cil(f'monb{i}', .06, .08, (x, -1.52, 1.86), 'hueso2', .015, 24, rot=FR)
caja('pcled2', (.16, .04, .05), (-1.85, -1.51, 1.86), .012, 2, 'ambar')
PX = T(-6.5, 1.55, 0, 0, 0, .1)
hijo(nuevos(A), PX); hijo(nuevos(As, 'suelto'), PX)
# teclado
A = set(COL['estatico'].objects); As = set(COL['suelto'].objects)
caja('tec', (4.7, 1.85, .22), (0, 0, .2), .08, 4, 'hueso2', r=(.07, 0, 0)); caja('tecf', (4.42, 1.5, .06), (0, 0, .3), .02, 2, 'noche', r=(.07, 0, 0))
filas = [[1]*13+[2], [1.5]+[1]*12+[1.5], [1.8]+[1]*11+[2.2], [2.3]+[1]*10+[2.7], [1.3, 1.3, 1.3, 6.5, 1.3, 1.3, 2]]
u = 4.34/15; k = 0
for r, fila in enumerate(filas):
    x = -4.34/2
    for w in fila:
        ww = w*u; m = 'tecla'
        if w > 1.2 and w < 6: m = 'tecla2'
        if r == 0 and x < -2.1: m = 'tecla3'
        if r == 2 and w == 2.2: m = 'ambar'
        y = .58-r*.29; bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
        for v in bm.verts:
            up = v.co.z > 0; v.co = Vector((v.co.x*(ww-.035-(.075 if up else 0)), v.co.y*(.262-(.075 if up else 0))+(.012 if up else 0), v.co.z*.17))
        o = malla(f'tk{k:02d}', bm, m); bisel(o, .022, 2); pulir(o); o.location = (x+ww/2, y, .40+y*.07); o.rotation_euler = (.07+(r-2)*-.05, 0, 0); o['tecla'] = k+1; k += 1; x += ww
hijo(nuevos(A), T(-6.55, -2.35, 0, 0, 0, .1))
cable('tcable', [(-6.35, -1.4, .2), (-6.0, -1.05, .07), (-4.5, -1.0, .055), (-3.4, -.3, .055), (-3.3, 2.0, .055), (-3.6, 4.2, .055)], .045)
# alfombrilla y ratón
A = set(COL['estatico'].objects)
prisma('alf', redondeado(1.9, 2.1, .2), .0, .035, 'tapete', .012, 2)
bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=24, radius=1)
for v in bm.verts: v.co = Vector((math.copysign(abs(v.co.x)**.85, v.co.x)*.33, math.copysign(abs(v.co.y)**.85, v.co.y)*.55, max(0, v.co.z)**.8*.36))
o = malla('raton', bm, 'hueso'); o.location = (0, 0, .045); cil('ratr', .06, .06, (0, .28, .33), 'brasa', .015, 24, rot=(0, math.pi/2, 0))
hijo(nuevos(A), T(-3.35, -2.6, 0, 0, 0, -.12))
cable('rcable', [(-3.28, -2.05, .16), (-3.2, -1.6, .06), (-2.95, -.9, .05), (-3.2, .5, .05), (-3.35, 4.3, .05)], .03)

# ───────── Portátil (suelta) y su base
A = set(COL['estatico'].objects)
bs = caja('base', (1.95, 1.5, .5), (0, 0, .25), .14, 6, 'hueso', fin=False)
restar(bs, caja('bash', (1.62, .52, 1), (0, -.08, .68), .08, 4, 'negro', r=(-.26, 0, 0), fin=False)); caja('basef', (1.5, .4, .04), (0, -.05, .2), .0, 1, 'bisel', r=(-.26, 0, 0), fin=False)
rotulo('basr', .12, 'noche', T(0, -.755, .24, *FR), .015, .0015)
HX = T(9.35, -1.2, 0, 0, 0, -.3)
hijo(nuevos(A), HX)
As = set(COL['suelto'].objects)
hb = prisma('por', redondeado(1.56, 3.3, .24, 12), -.2, .2, 'ambar', .1, 6, 'suelto', fin=False)
restar(hb, prisma('porh', [(x, y+.42) for x, y in redondeado(1.34, 2.18, .12, 8)], .13, 1, 'negro', 0, col='suelto', fin=False), caja('porr', (1.0, .6, .13), (0, 1.6, -.02), .02, 2, 'negro', 'suelto', fin=False),
       *[caja(f'pora{i}', (.05, .26, .2), (.36+i*.1, -1.45, .24), .02, 2, 'negro', 'suelto', r=(0, 0, -.4), fin=False) for i in range(4)], b=.016)
prisma('por_marco', redondeado(1.32, 2.16, .11, 8), .12, .15, 'bisel', .008, 2, 'suelto').location = (0, .42, 0)
pantalla('por_pantalla', 1.2, 2.04, .06, .0, T(0, .42, .156), nx=16, ny=24)
prisma('por_dpad', [(-.085, -.25), (.085, -.25), (.085, -.085), (.25, -.085), (.25, .085), (.085, .085), (.085, .25), (-.085, .25), (-.085, .085), (-.25, .085), (-.25, -.085), (-.085, -.085)], .17, .285, 'noche', .025, 4, 'suelto').location = (-.38, -1.0, 0)
cil('por_a', .125, .14, (.54, -.9, .23), 'brasa', .035, 40, 'suelto', bs=4); cil('por_b', .125, .14, (.24, -1.08, .23), 'noche', .035, 40, 'suelto', bs=4)
for i, x in enumerate((-.17, .07)): caja(f'por_s{i}', (.18, .07, .06), (x, -1.42, .21), .028, 3, 'noche', 'suelto', r=(0, 0, .35))
caja('por_junta', (1.575, 3.315, .018), (0, 0, 0), .0, 1, 'noche', 'suelto', fin=False).hide_render = True
bpy.data.objects.remove(bpy.data.objects['por_junta'])
for x in (-.5, .5): caja(f'por_g{x}', (.42, .1, .2), (x, 1.62, -.02), .04, 3, 'brasa', 'suelto')
prisma('por_led', redondeado(.09, .035, .015, 4), .19, .21, 'negro', 0, 2, 'suelto').location = (.6, 1.57, 0)
rotulo('porrot', .085, 'noche', T(0, 1.575, .2), .012, .001, 'suelto')
e = bpy.data.objects.new('portatil', None); COL['suelto'].objects.link(e)
bpy.context.view_layer.update()
for o in nuevos(As, 'suelto'):
    if o is not e and o.name.startswith('por'): mw = o.matrix_world.copy(); o.parent = e; o.matrix_world = mw
e.matrix_world = HX @ T(0, -.02, 1.98, math.pi/2-.26, 0, 0)

# ───────── Flexo
A = set(COL['estatico'].objects)
def tubo(n, a, b, r, mat): a, b = Vector(a), Vector(b); d = b-a; return cil(n, r, d.length, (a+b)/2, mat, 0, 20, rot=d.to_track_quat('Z', 'Y').to_euler(), fin=False)
cil('fb', .95, .2, (0, 0, .1), 'ambar', .07, 64); cil('fb2', .16, .35, (0, 0, .35), 'laton', .04, 28)
j0, j1, j2 = Vector((0, 0, .5)), Vector((.75, .5, 4.3)), Vector((-1.95, -2.9, 7.25))
for s in (-.09, .09): tubo(f'fa{s}', j0+Vector((s, 0, 0)), j1+Vector((s, 0, 0)), .045, 'ambar'); tubo(f'fc{s}', j1+Vector((0, s, 0)), j2+Vector((0, s, 0)), .045, 'ambar')
for i, j in enumerate((j0, j1, j2)): cil(f'fj{i}', .15, .36, j, 'laton', .03, 28, rot=(0, math.pi/2, 0))
eje = Vector((-.62, -.16, -.77)).normalized(); q = eje.to_track_quat('-Z', 'Y').to_euler(); c = j2+eje*.55
bm = bmesh.new(); perf = [(.16, .5), (.3, .48), (.36, .3), (.42, .22), (.8, -.32), (.98, -.62), (1.0, -.66), (.97, -.64), (.78, -.32), (.4, .18), (.05, .3)]; ns = 64
an = [[bm.verts.new((r*math.cos(2*math.pi*i/ns), r*math.sin(2*math.pi*i/ns), z)) for i in range(ns)] for r, z in perf]
for a, b in zip(an, an[1:]):
    for i in range(ns): k = (i+1) % ns; bm.faces.new([a[i], b[i], b[k], a[k]])
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
o = malla('pantallaflexo', bm, 'ambar'); o.data.materials.append(M['hueso']); [setattr(p, 'material_index', 1) for p in o.data.polygons if p.index >= 6*ns]; o.location = c; o.rotation_euler = q
cil('ftapa', .2, .16, c+eje*-.5, 'laton', .04, 32, rot=q)
bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=28, v_segments=18, radius=.33); o = malla('bombilla', bm, 'papel', 'suelto'); o.location = c+eje*.28
FL = T(10.6, 1.9, 0)
hijo(nuevos(A), FL); hijo([o], FL)
bpy.context.view_layer.update(); LAMP = FL @ (c+eje*.3); LDIR = eje
cable('fcable', [(10.7, 2.8, .1), (10.9, 4.0, .06), (11.8, 4.6, .05), (13.6, 4.8, .05)], .035, 'brasa')

# ───────── Reloj de pared (agujas vivas en la web)
RX = (-9.9, 4.9, 7.3)
cil('reloj', 1.15, .3, RX, 'noche', .08, 72, rot=FR, bs=5); cil('relojc', 1.0, .05, (RX[0], RX[1]-.15, RX[2]), 'letrero', .01, 72, rot=FR)
for i in range(12):
    a = i*math.pi/6; l = .2 if i % 3 == 0 else .11; caja(f'rj{i}', (.05 if i % 3 == 0 else .03, .02, l), (RX[0]+math.sin(a)*(.92-l/2), RX[1]-.185, RX[2]+math.cos(a)*(.92-l/2)), 0, 1, 'noche', r=(0, a, 0), fin=False)
e = bpy.data.objects.new('reloj_eje', None); COL['suelto'].objects.link(e); e.location = (RX[0], RX[1]-.2, RX[2])

# ───────── Planta: sansevieria en maceta
A = set(COL['estatico'].objects)
cil('mac', .78, 1.35, (0, 0, .68), 'hueso', .07, 64, r2=.95, bs=4); cil('macb', .97, .22, (0, 0, 1.28), 'brasa', .05, 64); cil('mact', .84, .05, (0, 0, 1.4), 'tierra', 0, 40, fin=False)
for k in range(13):
    a = k*2.399; R = .1+.045*k; h = 3.6-.13*k+random.uniform(-.3, .3); an_ = .26+.02*(k % 3); lean = .05+.02*k; tw = random.uniform(-.9, .9)
    for mat, wf, off in (('hoja2', 1, 0), ('hoja', .7, .012)):
        bm = bmesh.new(); prev = None
        for i in range(15):
            t = i/14; w = an_*wf*(math.sin(math.pi*min(1, .22+t*.78))**.7)*(1 if t < .97 else .3); ph = a+tw*t; c0 = Vector((math.cos(a)*(R+lean*h*t*t), math.sin(a)*(R+lean*h*t*t), 1.35+h*t)); sd = Vector((-math.sin(ph), math.cos(ph), 0)); nm = Vector((math.cos(ph), math.sin(ph), 0))
            fil = [bm.verts.new(c0+sd*w*s+nm*(abs(s)*.09+(.02+off)*(1-abs(s))*z)) for s, z in ((-1, 0), (-.5, 1), (0, 1.2), (.5, 1), (1, 0), (.5, -1), (0, -1.2), (-.5, -1))]
            if prev:
                for q_ in range(8): r_ = (q_+1) % 8; bm.faces.new([prev[q_], prev[r_], fil[r_], fil[q_]])
            prev = fil
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); malla(f'hj{k}{mat}', bm, mat)
hijo(nuevos(A), T(-10.75, 2.6, 0))

# ───────── Lapicero, libretas, disquetera
A = set(COL['estatico'].objects)
cl = cil('lap', .42, 1.05, (0, 0, .53), 'pizarra', .04, 48, fin=False); restar(cl, cil('lapx', .36, 1.2, (0, 0, .72), 'negro', 0, 48, fin=False))
for i, (m, a, l) in enumerate((('lapiz', .2, 1.9), ('brasa', -.23, 1.75), ('noche', .1, 2.05), ('hueso', -.08, 1.8))):
    d = Vector((math.sin(a), math.cos(i*2)*.16, 1)).normalized(); q = d.to_track_quat('Z', 'Y').to_euler(); p0 = Vector((-math.sin(a)*.6, 0, .1)); cil(f'lz{i}', .052, l, p0+d*l/2, m, .008, 6, rot=q, fin=False); cil(f'lzp{i}', .052, .18, p0+d*(l+.09), 'abedul', 0, 12, rot=q, r2=.012, fin=False)
hijo(nuevos(A), T(1.95, 2.9, 0))
A = set(COL['estatico'].objects)
for i, (m, w, d, h, r) in enumerate((('noche', 2.0, 1.5, .26, .05), ('brasa', 1.85, 1.4, .2, -.1), ('ambar', 1.6, 1.25, .16, .12))):
    z = sum((.26, .2, .16)[:i])
    caja(f'li{i}', (w, d, h), (0, 0, z+h/2), .03, 3, m, r=(0, 0, r)); caja(f'lip{i}', (w-.06, d+.012, h-.07), (.04, 0, z+h/2), 0, 1, 'papel', r=(0, 0, r), fin=False)
hijo(nuevos(A), T(-10.7, -1.6, 0, 0, 0, .25))
# taza
A = set(COL['estatico'].objects)
tz = cil('taza', .43, .92, (0, 0, .47), 'brasa', .05, 56, fin=False); restar(tz, cil('tazx', .37, 1.0, (0, 0, .62), 'negro', .04, 48, fin=False)); cil('cafe', .37, .02, (0, 0, .76), 'tierra', 0, 40, fin=False)
cable('asa', [(.4, 0, .72), (.72, 0, .7), (.76, 0, .4), (.4, 0, .24)], .065, 'brasa')
hijo(nuevos(A), T(1.75, -2.1, 0, 0, 0, -.6))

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
        for d in at.data: d.color = (k/255, 0, 0, 1)
for o in list(COL['aux'].objects): bpy.data.objects.remove(o)
# cables suaves
for o in COL['estatico'].objects:
    if 'cable' in o.name or o.name == 'asa':
        for p in o.data.polygons: p.use_smooth = True
def uvcaja(o, e=.25):
    me = o.data; uv = me.uv_layers.get('UVMap') or me.uv_layers.new(name='UVMap'); mw = o.matrix_world; r = mw.to_3x3()
    for p in me.polygons:
        n = r @ p.normal; a = max(range(3), key=lambda i: abs(n[i]))
        for li in p.loop_indices:
            c = mw @ me.vertices[me.loops[li].vertex_index].co; uv.data[li].uv = ((c.y, c.z), (c.x, c.z), (c.x, c.y))[a]; uv.data[li].uv = (uv.data[li].uv[0]*e, uv.data[li].uv[1]*e)
for cn in ('estatico', 'suelto'):
    for o in COL[cn].objects:
        if o.type == 'MESH' and 'pantalla' not in o.name[2:]: uvcaja(o, {'mesa': 1/13.5, 'fichero': .26}.get(o.name, .25))
me = bpy.data.objects['mesa'].data
for l in me.uv_layers['UVMap'].data: l.uv = (l.uv[0], l.uv[1]*1.35+.5)
print('TRIS estatico', sum(len(p.vertices)-2 for o in COL['estatico'].objects for p in o.data.polygons), 'suelto', sum(len(p.vertices)-2 for o in COL['suelto'].objects if o.type == 'MESH' for p in o.data.polygons))
S['lamp'] = list(LAMP); S['ldir'] = list(LDIR)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(AQUI, 'escena.blend'))
