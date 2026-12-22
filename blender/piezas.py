# Cartucho (consola), disquete (PC), tarjeta (portátil) y cajón del fichero → tmp/luz/piezas.glb
import os
AQUI = os.path.dirname(os.path.abspath(__file__)); src = open(os.path.join(AQUI, 'escena.py')).read().split('# ───────── Mesa y pared')[0]; exec(compile(src, os.path.join(AQUI, 'escena.py'), 'exec'))
for n, c in (('plastico', '#FFFFFF'), ('etiqueta', '#FFFFFF')): a = bpy.data.materials.new(n); a.use_nodes = True; a.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (1, 1, 1, 1) if n == 'plastico' else (.2, .4, .6, 1); M[n] = a
P = {}
def grupo(n):
    bpy.context.view_layer.update(); e = bpy.data.objects.new(n, None); COL['suelto'].objects.link(e)
    for o in list(COL['suelto'].objects):
        if o.type == 'MESH' and o.parent is None and o.name not in P: mw = o.matrix_world.copy(); o.parent = e; o.matrix_world = mw; P[o.name] = 1
def eti(n, w, h, r, z, dy=0, curva=0):
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap'); pts = redondeado(w, h, r, 8); f = bm.faces.new([bm.verts.new((x, y+dy, z)) for x, y in pts])
    for l in f.loops: l[uv].uv = (l.vert.co.x/w+.5, (l.vert.co.y-dy)/h+.5)
    return malla(n, bm, 'etiqueta', 'suelto', suave=False)
# Cartucho 1.5 × 1.8 × .3
w, h = .75, .9
pts = [(-w+.1, h), (w-.1, h), (w, h-.1), (w, -h+.34), (w-.09, -h+.26), (w-.09, -h), (-w+.09, -h), (-w+.09, -h+.26), (-w, -h+.34), (-w, h-.1)]
c = prisma('cart_cuerpo', pts, -.14, .14, 'plastico', .035, 4, 'suelto', fin=False)
rec = prisma('crec', [(x, y-.02) for x, y in redondeado(1.3, 1.2, .07, 6)], .12, .4, 'plastico', 0, col='suelto', fin=False)
rep = [caja(f'cg{i}{s}', (.34, .035, .06), (s*.48, .82-i*.075, .15), .012, 2, 'plastico', 'suelto', fin=False) for i in range(3) for s in (-1, 1)]
boca = caja('cboca', (1.1, .3, .13), (0, -.9, 0), .02, 2, 'plastico', 'suelto', fin=False)
tor = cil('ctor', .055, .1, (0, -.78, .14), 'plastico', 0, 24, 'suelto', fin=False)
restar(c, rec, boca, tor, *rep, b=.01); c.name = 'cart_cuerpo'
caja('cart_flecha', (.0001, .0001, .0001), (0, 0, 0), 0, 1, 'plastico', 'suelto', fin=False).name = 'x_'
bpy.data.objects.remove(bpy.data.objects['x_'])
caja('cart_placa', (1.0, .2, .03), (0, -.84, 0), .005, 1, 'noche', 'suelto')
for i in range(12): caja(f'cart_oro{i}', (.05, .16, .036), (-.44+i*.08, -.85, 0), .004, 1, 'laton', 'suelto', fin=False)
o = trazo('cart_logo', [[(-.17, .03), (0, -.03), (.17, .03), (.17, .06), (0, .01), (-.17, .06)]], 1, .02, 'plastico', T(0, .765, .14), 'suelto', .003)
eti('cart_etiqueta', 1.26, 1.16, .06, .126, -.02)
grupo('cartucho')
# Disquete 1.5 × 1.55 × .09
pts = [(-.75, -.775), (.75, -.775), (.75, .69), (.665, .775), (-.75, .775)]
d = prisma('dis_cuerpo', pts, -.045, .045, 'plastico', .02, 3, 'suelto', fin=False)
restar(d, caja('dre', (1.16, .92, .03), (0, -.31, .05), .01, 2, 'plastico', 'suelto', fin=False), caja('dsh', (1.02, .5, .02), (.08, .55, .05), .004, 1, 'plastico', 'suelto', fin=False), caja('dpr', (.09, .09, .4), (-.64, -.66, 0), .01, 1, 'plastico', 'suelto', fin=False), b=.006)
s = caja('dis_cierre', (.86, .5, .1), (.04, .545, 0), .012, 2, 'cromo', 'suelto', fin=False); restar(s, caja('dve', (.2, .36, .3), (.2, .53, 0), .01, 1, 'negro', 'suelto', fin=False), b=.004)
eti('dis_etiqueta', 1.12, .88, .03, .0375, -.31)
grupo('disquete')
# Tarjeta .92 × 1.2 × .14
pts = [(-.46, -.6), (.46, -.6), (.46, .46), (.34, .6), (-.46, .6)]
t = prisma('tar_cuerpo', pts, -.065, .065, 'plastico', .022, 3, 'suelto', fin=False)
restar(t, prisma('tre', [(x, y+.02) for x, y in redondeado(.8, .92, .05, 6)], .05, .3, 'plastico', 0, col='suelto', fin=False), *[caja(f'tg{i}', (.3, .02, .05), (0, .55-i*.045, .07), .006, 1, 'plastico', 'suelto', fin=False) for i in range(2)], b=.007)
for i in range(7): caja(f'tar_oro{i}', (.06, .16, .02), (-.3+i*.1, -.5, -.06), .003, 1, 'laton', 'suelto', fin=False)
eti('tar_etiqueta', .78, .9, .045, .0535, .02)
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
