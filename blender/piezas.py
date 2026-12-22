# Cartucho (consola), disquete (PC), tarjeta (portátil) y cajón del fichero → tmp/luz/piezas.glb
import os
AQUI = os.path.dirname(os.path.abspath(__file__)); src = open(os.path.join(AQUI, 'escena.py')).read().split('# ───────── Mesa, friso y pared')[0]; exec(compile(src, os.path.join(AQUI, 'escena.py'), 'exec'))
for n, c in (('plastico', '#FFFFFF'), ('plastico2', '#808080'), ('etiqueta', '#FFFFFF')): a = bpy.data.materials.new(n); a.use_nodes = True; a.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = {'plastico': (1, 1, 1, 1), 'plastico2': (.5, .5, .5, 1)}.get(n, (.2, .4, .6, 1)); M[n] = a
P = {}
def grupo(n):
    bpy.context.view_layer.update(); e = bpy.data.objects.new(n, None); COL['suelto'].objects.link(e)
    for o in list(COL['suelto'].objects):
        if o.type == 'MESH' and o.parent is None and o.name not in P: mw = o.matrix_world.copy(); o.parent = e; o.matrix_world = mw; P[o.name] = 1
def eti(n, w, h, r, z, dy=0, curva=0):
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap'); pts = redondeado(w, h, r, 8); f = bm.faces.new([bm.verts.new((x, y+dy, z)) for x, y in pts])
    for l in f.loops: l[uv].uv = (l.vert.co.x/w+.5, (l.vert.co.y-dy)/h+.5)
    return malla(n, bm, 'etiqueta', 'suelto', suave=False)
# Cartucho 1.5 × 1.8 × .34: dos carcasas con junta, agarres de costillas y collar oscuro
w, h = .75, .9
def silueta(d=0):
    p = [(-w+.13+d*.4, h-d), (w-.13-d*.4, h-d), (w-.035-d, h-.05-d*.4), (w-d, h-.15), (w-d, -h+.36), (w-.09-d, -h+.27), (w-.09-d, -h+d), (-w+.09+d, -h+d), (-w+.09+d, -h+.27), (-w+d, -h+.36), (-w+d, h-.15), (-w+.035+d, h-.05-d*.4)]
    return p
c = prisma('cart_cuerpo', silueta(), .012, .17, 'plastico', .055, 5, 'suelto', fin=False)
a = prisma('cart_atras', silueta(), -.15, -.012, 'plastico2', .045, 4, 'suelto', fin=False)
prisma('cart_junta', silueta(.022), -.02, .02, 'noche', 0, col='suelto', fin=False)
# hueco de la etiqueta con escalón, ventanas laterales de agarre y muesca del pulgar
rec = prisma('crec', [(x, y+.03) for x, y in redondeado(1.16, 1.24, .075, 8)], .135, .4, 'plastico', 0, col='suelto', fin=False)
lat = [prisma(f'clat{s}', [(x+s*.665, y+.03) for x, y in redondeado(.105, 1.05, .05, 6)], .125, .4, 'plastico', 0, col='suelto', fin=False) for s in (-1, 1)]
arr = [caja(f'carr{i}', (.62-i*.12, .026, .1), (0, .835-i*.052, .17), .012, 2, 'plastico', 'suelto', fin=False) for i in range(3)]
boca = caja('cboca', (1.14, .3, .15), (0, -.9, 0), .02, 2, 'plastico', 'suelto', fin=False)
tor = cil('ctor', .066, .1, (0, -.725, .165), 'plastico', 0, 28, 'suelto', fin=False)
restar(c, rec, boca, tor, *lat, *arr, b=.013); c.name = 'cart_cuerpo'
bo2 = caja('cboca2', (1.14, .3, .15), (0, -.9, 0), .02, 2, 'plastico', 'suelto', fin=False); restar(a, bo2, b=.01); a.name = 'cart_atras'
for s in (-1, 1):
    for i in range(12): caja(f'cart_ag{s}{i}', (.09, .046, .05), (s*.665, .03+(i-5.5)*.0835, .142), .014, 2, 'plastico2', 'suelto', fin=False)
# collar inferior con flechas de inserción en relieve
prisma('cart_collar', [(-w+.082, -h+.245), (w-.082, -h+.245), (w-.082, -h+.03), (-w+.082, -h+.03)], .08, .183, 'plastico2', .022, 3, 'suelto', fin=False)
for s in (-1, 0, 1):
    if s: trazo(f'cart_fl{s}', [[(-.05, .03), (.05, .03), (0, -.035)]], 1, .012, 'plastico', T(s*.38, -.765, .183), 'suelto', .002)
[setattr(o, 'name', 'cart_t'+o.name) for o in tornillo((0, -.765, .186), (0, 0, 0), .055, 'acero', 'suelto')]
caja('cart_placa', (1.04, .2, .035), (0, -.84, 0), .005, 1, 'noche', 'suelto')
for i in range(14): caja(f'cart_oro{i}', (.046, .16, .042), (-.455+i*.07, -.85, 0), .004, 1, 'laton', 'suelto', fin=False)
eti('cart_etiqueta', 1.115, 1.195, .06, .1385, .03)
grupo('cartucho')
# Disquete 1.5 × 1.55 × .1
pts = [(-.75, -.775), (.75, -.775), (.75, .69), (.665, .775), (-.75, .775)]
d = prisma('dis_cuerpo', pts, .004, .052, 'plastico', .022, 3, 'suelto', fin=False)
da = prisma('dis_atras', pts, -.052, -.004, 'plastico2', .02, 3, 'suelto', fin=False)
restar(d, caja('dre', (1.16, .92, .03), (0, -.31, .055), .01, 2, 'plastico', 'suelto', fin=False), caja('dsh', (1.06, .5, .02), (.06, .55, .055), .004, 1, 'plastico', 'suelto', fin=False), *[caja(f'dpr{s}', (.085, .09, .4), (s*.655, -.67, 0), .01, 1, 'plastico', 'suelto', fin=False) for s in (-1, 1)], *[caja(f'dag{s}{i}', (.055, .018, .03), (s*.655, .02+i*.045, .055), .005, 1, 'plastico', 'suelto', fin=False) for s in (-1, 1) for i in range(7)], b=.006)
s = caja('dis_cierre', (.88, .5, .114), (.04, .545, 0), .014, 3, 'cromo', 'suelto', fin=False); restar(s, caja('dve', (.2, .36, .3), (.2, .53, 0), .01, 1, 'negro', 'suelto', fin=False), *[caja(f'dcl{i}', (.012, .34, .02), (-.29+i*.045, .53, .058), .003, 1, 'negro', 'suelto', fin=False) for i in range(4)], b=.004)
trazo('dis_fl', [[(-.035, -.03), (.035, -.03), (0, .045)]], 1, .008, 'plastico2', T(-.665, .67, .052), 'suelto', .002)
eti('dis_etiqueta', 1.12, .88, .03, .0445, -.31)
grupo('disquete')
# Tarjeta .92 × 1.2 × .16
pts = [(-.46, -.6), (.46, -.6), (.46, .44), (.32, .6), (-.46, .6)]
t = prisma('tar_cuerpo', pts, .004, .08, 'plastico', .03, 4, 'suelto', fin=False)
prisma('tar_atras', pts, -.07, -.004, 'plastico2', .025, 3, 'suelto', fin=False)
restar(t, prisma('tre', [(x, y+.02) for x, y in redondeado(.8, .88, .05, 6)], .058, .3, 'plastico', 0, col='suelto', fin=False), b=.008)
for i in range(3): caja(f'tar_ag{i}', (.42-i*.03, .02, .03), (-.05, .558-i*.036, .078), .008, 2, 'plastico2', 'suelto', fin=False)
prisma('tar_collar', [(-.445, -.455), (.445, -.455), (.445, -.585), (-.445, -.585)], .05, .092, 'plastico2', .014, 2, 'suelto', fin=False)
trazo('tar_fl', [[(-.045, .028), (.045, .028), (0, -.032)]], 1, .008, 'plastico', T(0, -.52, .092), 'suelto', .002)
for i in range(7): caja(f'tar_oro{i}', (.06, .16, .02), (-.3+i*.1, -.5, -.064), .003, 1, 'laton', 'suelto', fin=False)
eti('tar_etiqueta', .78, .86, .045, .062, .02)
grupo('tarjeta')
# Cajón (el frente es el bloque del logo): z+ = hacia dentro del mueble en Blender (+y)
b = caja('cajon_cuerpo', (1.1, 2.9, .95), (0, 1.5, -.06), .025, 2, 'abedul', 'suelto', fin=False); restar(b, caja('ch', (1.0, 2.78, 1.0), (0, 1.5, .06), .02, 2, 'contrachapado', 'suelto', fin=False), b=.008)
grupo('cajon')
bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); H = []
for o in list(COL['suelto'].objects):
    if o.type in ('MESH', 'CURVE'): H.append((o, bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)))
for o, me in H:
    if o.type == 'CURVE': n, pa, mw = o.name, o.parent, o.matrix_world.copy(); bpy.data.objects.remove(o); o = bpy.data.objects.new(n, me); COL['suelto'].objects.link(o); o.parent = pa; o.matrix_world = mw
    else: o.modifiers.clear(); o.data = me
    if 'cajon' in o.name:
        uv = me.uv_layers.get('UVMap') or me.uv_layers.new(name='UVMap')
        for p in me.polygons:
            a = max(range(3), key=lambda i: abs(p.normal[i]))
            for li in p.loop_indices: c = me.vertices[me.loops[li].vertex_index].co; uv.data[li].uv = ((c.y*.3, c.z*.3), (c.x*.3, c.z*.3), (c.y*.3, c.x*.3))[a]
print('PIEZAS', [(o.name, sum(len(p.vertices)-2 for p in o.data.polygons)) for o in COL['suelto'].objects if o.type == 'MESH'])
bpy.ops.export_scene.gltf(filepath=os.path.join(AQUI, '..', 'tmp', 'luz', 'piezas.glb'), export_format='GLB', export_image_format='NONE', export_yup=True, export_apply=False)
