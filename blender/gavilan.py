# El gavilán del logo, de juguete de madera pintada. Mira a -y. Nodos sueltos para animarlo en la web → tmp/luz/gavilan.glb
import os
AQUI = os.path.dirname(os.path.abspath(__file__)); src = open(os.path.join(AQUI, 'escena.py')).read().split('# ───────── Mesa, friso y pared')[0]; exec(compile(src, os.path.join(AQUI, 'escena.py'), 'exec'))
S_ = 'suelto'
def nodo(n, p=(0, 0, 0), pa=None, r=(0, 0, 0)):
    e = bpy.data.objects.new(n, None); COL[S_].objects.link(e); e.parent = pa; e.location = p; e.rotation_euler = r; return e
def cuelga(o, e): o.parent = e; return o
def densa(q, n=4):
    q = [tuple(x)+(0,)*(4-len(x)) for x in q]; Q = [q[0]]+q+[q[-1]]; r = []
    for i in range(1, len(Q)-2):
        a, b, c, d = (np.array(x) for x in Q[i-1:i+3])
        for k in range(n): t = k/n; r.append(tuple(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)))
    return r+[q[-1]]
raiz = nodo('gavilan'); cuerpo = nodo('g_cuerpo', (0, 0, .34), raiz)
# cuerpo: huevo con pecho claro de franjas; el dibujo va por columnas y filas de la malla
NA, NF = 64, 40; bm = bmesh.new(); V = []
for j in range(NF+1):
    t = j/NF; z = 1.0*t; w = .44*(math.sin(math.pi*min(1, .055+t*.9))**.62)*(1-.16*t); inc = -.10*math.sin(t*2.2)+.13*(1-t)**2; f = []
    for i in range(NA): a = 2*math.pi*i/NA; f.append(bm.verts.new((w*math.sin(a), -w*.96*math.cos(a)+inc, z)))
    V.append(f)
for j in range(NF):
    for i in range(NA):
        k = (i+1) % NA; f = bm.faces.new([V[j][i], V[j][k], V[j+1][k], V[j+1][i]]); d = min(i, NA-1-i); ancho = 12; pecho = d < ancho and 2 < j < 35
        f.material_index = 0 if not pecho else (2 if (j//4) % 2 == 0 and d >= (4 if j > 14 else 0) and j < 30 else 1)
bm.faces.new(V[0][::-1]); bm.faces.new(V[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
o = malla('gm_cuerpo', bm, 'noche', S_); o.data.materials.append(M['papel']); o.data.materials.append(M['brasa']); cuelga(o, cuerpo)
def pluma(n, L, A, g=.05, punta='brasa', mat='noche'):
    """Pluma plana con la punta pintada; nace en el origen y cuelga hacia -z."""
    pts = []
    for i in range(25): t = i/24; pts.append((A*(math.sin(math.pi*min(1, .12+t*.88))**.6)*(1 if t < .98 else .2), -L*t))
    cont = [(x, y) for x, y in pts]+[(-x*.82, y) for x, y in pts[::-1]]; cont = cont[::-1]
    bm = bmesh.new(); a = [bm.verts.new((x, -g/2, y)) for x, y in cont]; o = cojin(n, cont, [(.02, 0), (.004, .008), (0, .02), (0, g-.02), (.004, g-.008), (.02, g)], mat, S_, fin=False); bm.free()
    for v in o.data.vertices: v.co = Vector((v.co.x, v.co.z-g/2, v.co.y))
    o.data.flip_normals() if False else None; o.data.materials.append(M[punta]); o.data.materials.append(M['papel'])
    return o
for s, l in ((-1, 'D'), (1, 'I')):
    h = nodo('g_ala'+l, (s*.40, .02, .74), cuerpo, (0, 0, 0))
    for i in range(5):
        L = (.66, .78, .86, .84, .74)[i]; q = nodo(f'g_pluma{l}{i}', (-s*.022*i, .03+i*.012, 0), h); o = pluma(f'gm_pl{l}{i}', L, .15, .024, 'brasa', ('pizarra', 'noche', 'noche', 'noche', 'noche')[i]); cuelga(o, q)
        bm = bmesh.new(); bm.from_mesh(o.data)
        for z, m in ((-L*.80, 1), (-L*.88, 2)): bmesh.ops.bisect_plane(bm, geom=bm.verts[:]+bm.edges[:]+bm.faces[:], plane_co=(0, 0, z), plane_no=(0, 0, 1))
        for f in bm.faces: z = f.calc_center_median().z; f.material_index = 1 if z < -L*.88 else 2 if z < -L*.80 else 0
        bm.to_mesh(o.data); bm.free(); o.rotation_euler = (0, 0, math.pi/2)
    o = loft('gm_hombro'+l, [[Vector((s*x, y, z)) for y, z in anillo(a, b, 2.2, 40)] for x, a, b in ((-.06, .30, .34), (.0, .36, .42), (.05, .34, .40), (.075, .26, .32), (.082, .12, .16))], 'pizarra', S_, fin=False); o.location = (0, .05, -.03); cuelga(o, h)
cola = nodo('g_cola', (0, .22, .12), cuerpo, (0, 0, 0))
for i, a in enumerate((-.34, 0, .34)):
    q = nodo(f'g_cola{i}', (0, .015*abs(i-1), 0), cola); o = pluma(f'gm_cola{i}', .62, .13, .045, 'brasa'); cuelga(o, q); bm = bmesh.new(); bm.from_mesh(o.data)
    for z in (-.44, -.50, -.56): bmesh.ops.bisect_plane(bm, geom=bm.verts[:]+bm.edges[:]+bm.faces[:], plane_co=(0, 0, z), plane_no=(0, 0, 1))
    for f in bm.faces: z = f.calc_center_median().z; f.material_index = 2 if -.50 < z < -.44 or z < -.56 else 0
    bm.to_mesh(o.data); bm.free()
# cabeza: grande, achatada, con ceño
cab = nodo('g_cabeza', (0, -.06, .92), cuerpo)
o = torre('gm_cabeza', densa([(-.10, .34, .32, .02), (-.06, .56, .52, .01), (.0, .74, .66), (.10, .88, .78), (.24, .94, .84), (.38, .92, .82, .01), (.50, .80, .72, .02), (.58, .60, .56, .03), (.63, .36, .34, .04), (.645, .12, .12, .045)]), 'noche', 2.5, S_, 96, fin=False); cuelga(o, cab)
for s in (-1, 1):  # mejillas claras: el dibujo del logo
    o = cojin(f'gm_mej{s}', [(s*x, y) for x, y in ((.10, -.03), (.30, -.05), (.41, .05), (.44, .20), (.36, .12), (.22, .07))][::s], [(.02, 0), (0, .02), (0, .05), (.012, .062)], 'papel', S_, fin=False)
    for v in o.data.vertices: x, y, z = v.co; v.co = Vector((x, -.40+.62*abs(x)**2.4-z+.03, y+.02))
    if s > 0: pass
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); cuelga(o, cab)
for s, l in ((-1, 'D'), (1, 'I')):
    oj = nodo('g_ojo'+l, (s*.225, -.385, .27), cab, (.02, 0, s*.38))
    o = loft('gm_ojo'+l, [[Vector((k*math.cos(t), -y, k*math.sin(t))) for t in np.linspace(0, 2*math.pi, 48, endpoint=False)] for k, y in ((.185, -.04), (.185, .02), (.175, .036), (.14, .052), (.08, .062), (.01, .065))], 'ambar', S_, fin=False); cuelga(o, oj)
    pu = nodo('g_pup'+l, (-s*.03, -.06, -.02), oj); o = loft('gm_pup'+l, [[Vector((k*math.cos(t), -y, k*math.sin(t))) for t in np.linspace(0, 2*math.pi, 40, endpoint=False)] for k, y in ((.088, -.03), (.088, .006), (.076, .016), (.01, .022))], 'negro', S_, fin=False); cuelga(o, pu)
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=.026); g = malla('gm_bri'+l, bm, 'papel', S_); g.location = (.034, -.026, .036); g.scale = (1, .4, 1); cuelga(g, pu)
    ce = nodo('g_ceja'+l, (s*.225, -.425, .405), cab, (0, -s*.36, s*.34)); o = cojin('gm_ceja'+l, redondeado(.46, .17, .07, 8), panza(-.06, .07, .05, 4), 'noche', S_, fin=False)
    for v in o.data.vertices: x, y, z = v.co; v.co = Vector((x, -z+.10*x*x, y))
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); cuelga(o, ce)
# rombo de la frente
o = cojin('gm_frente', [(-.17, 0), (0, -.24), (.17, 0), (.10, .10), (-.10, .10)], [(.02, -.03), (0, .0), (0, .015), (.014, .026)], 'pizarra', S_, fin=False)
for v in o.data.vertices: x, y, z = v.co; t = y; v.co = Vector((x, -.40+.12*max(0, t+.05)*6*max(0, t+.05)*3-z*.9+.0+.35*x*x, .47+t*.9))
bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); cuelga(o, cab)
# pico ganchudo
pk = nodo('g_pico', (0, -.36, .15), cab); an = []
for i in range(11):
    t = i/10; an.append([Vector((a, -.30*math.sin(t*1.75)+(b*math.sin(t*1.5)), .06-.02*t-.30*t**2.3+b*math.cos(t*1.5))) for a, b in anillo(.33*(1-t)**.62+.012, .27*(1-t)**.72+.012, 2.3, 32)])
cuelga(loft('gm_pico', an, 'ambar', S_, fin=False), pk)
ma = nodo('g_mandi', (0, -.34, .09), cab); cuelga(fondo('gm_mandi', [(.05, .2, .1, 0), (-.05, .19, .09, 0), (-.13, .13, .07, .0), (-.18, .05, .035, .012)], 'ambar2', 2.4, S_, 28, fin=False), ma)
for s in (-1, 1): c_ = cil(f'gm_nar{s}', .018, .03, (s*.075, -.17, .125), 'negro', 0, 12, S_, rot=(.9, 0, s*.5), fin=False); c_.location = (s*.07, -.13, .10); cuelga(c_, pk)
# patas
for s, l in ((-1, 'D'), (1, 'I')):
    p_ = nodo('g_pata'+l, (s*.17, -.02, .40), raiz); cuelga(torre('gm_muslo'+l, [(-.16, .12, .12), (-.12, .17, .17), (0, .24, .24), (.1, .2, .2)], 'noche', 2, S_, 24, fin=False), p_)
    cuelga(poli('gm_cana'+l, [(0, 0, -.12), (0, .015, -.34)], .036, 'ambar', S_, 3), p_)
    for a in (-.5, 0, .5, math.pi):
        L = .17 if a != math.pi else .11; d = Vector((math.sin(a), -math.cos(a), 0)); cuelga(poli(f'gm_dedo{l}{a:.1f}', suaviza([Vector((0, .015, -.33)), Vector((0, .01, -.355))+d*L*.5, Vector((0, .01, -.372))+d*L], 5), .03, 'ambar', S_, 3), p_)
        cuelga(poli(f'gm_una{l}{a:.1f}', suaviza([Vector((0, .01, -.36))+d*L, Vector((0, .01, -.362))+d*(L+.04), Vector((0, .01, -.39))+d*(L+.055)], 4), .014, 'negro', S_, 2), p_)
bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
for o in list(COL[S_].objects):
    if o.type in ('MESH', 'CURVE'):
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg); n, pa, mb = o.name, o.parent, o.matrix_local.copy()
        if o.type == 'CURVE': bpy.data.objects.remove(o); o = bpy.data.objects.new(n, me); COL[S_].objects.link(o); o.parent = pa; o.matrix_local = mb; [setattr(p, 'use_smooth', True) for p in me.polygons]
        else: o.modifiers.clear(); o.data = me
print('GAVILAN', sum(len(p.vertices)-2 for o in COL[S_].objects if o.type == 'MESH' for p in o.data.polygons))
bpy.ops.export_scene.gltf(filepath=os.path.join(TL, 'gavilan.glb'), export_format='GLB', export_image_format='NONE', export_yup=True, export_apply=False)
if '--ver' in sys.argv:
    sys.path.insert(0, AQUI); import luces; S['lamp'] = [0, 0, 0]; S['ldir'] = [0, 0, -1]; w = float(sys.argv[-1]); luces.cielo(.9, (.8, .88, 1)); luces.area('k', (-3, -4, 4), (.6, .8, -.6), 2.5, 2.5, 260, (1, .93, .82)); luces.area('r', (3, 2, 3), (-.6, -.5, -.5), 1.5, 1.5, 120, (.8, .9, 1)); bpy.ops.mesh.primitive_plane_add(size=20); bpy.context.object.data.materials.append(M['friso'])
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); S.collection.objects.link(o); S.camera = o; p = Vector((math.sin(w)*6, -math.cos(w)*6, 2.2)); o.location = p; o.rotation_euler = (Vector((0, 0, .95))-p).to_track_quat('-Z', 'Y').to_euler(); c.lens = 90
    S.render.engine = 'CYCLES'; luces.gpu(); S.cycles.samples = 48; S.cycles.use_denoising = True; S.render.resolution_x = S.render.resolution_y = 700; S.render.filepath = os.path.join(AQUI, '..', 'tmp', f'gav{sys.argv[-1]}.png'); bpy.ops.render.render(write_still=True)
