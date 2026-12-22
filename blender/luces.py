import bpy, math, bmesh
from mathutils import Vector
SOL = Vector((.62, .62, -.5)).normalized()  # el sol entra por una ventana a la izquierda, hacia la pared
def gpu():
    S = bpy.context.scene; p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'METAL'; p.get_devices()
    for d in p.devices: d.use = d.type == 'METAL'
    S.cycles.device = 'GPU'
def link(o): bpy.context.scene.collection.objects.link(o); return o
def ventana():
    """Muro con hueco de ventana de 2×3 cristales, perpendicular al sol. Mismas cotas que src/escena.js"""
    bm = bmesh.new(); c = Vector((-2.2, 2.0, 3.6))-SOL*22; q = SOL.to_track_quat('-Z', 'Z')
    def panel(x0, x1, y0, y1): bm.faces.new([bm.verts.new(c+q @ Vector((x, y, 0))) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))])
    W, H, G = 7.4, 4.4, 60
    panel(-G, -W, -G, G); panel(W, G, -G, G); panel(-W, W, H, G); panel(-W, W, -G, -H)
    for x in (-W/3, W/3): panel(x-.22, x+.22, -H, H)
    panel(-W, W, -.18, .18)
    me = bpy.data.meshes.new('ventana'); bm.to_mesh(me); o = link(bpy.data.objects.new('ventana', me)); o.visible_camera = False; o.visible_diffuse = False; o.visible_glossy = False; return o
def area(n, loc, dir, sx, sy, e, col=(1, 1, 1)):
    l = bpy.data.lights.new(n, 'AREA'); l.shape = 'RECTANGLE'; l.size = sx; l.size_y = sy; l.energy = e; l.color = col; o = link(bpy.data.objects.new(n, l)); o.location = loc; o.rotation_euler = Vector(dir).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False; o.visible_glossy = False; return o
def sol(e=5.5):
    l = bpy.data.lights.new('sol', 'SUN'); l.energy = e; l.angle = .012; l.color = (1, .86, .68); o = link(bpy.data.objects.new('sol', l)); o.rotation_euler = SOL.to_track_quat('-Z', 'Y').to_euler(); ventana(); return o
def cielo(e, col):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = (*col, 1); b.inputs[1].default_value = e
def flexo(e=9500):
    S = bpy.context.scene; l = bpy.data.lights.new('flexo', 'SPOT'); l.energy = e; l.color = (1, .78, .52); l.spot_size = math.radians(118); l.spot_blend = .55; l.shadow_soft_size = .25; o = link(bpy.data.objects.new('flexo', l)); o.location = Vector(S['lamp'])+Vector(S['ldir'])*.45; o.rotation_euler = Vector(S['ldir']).to_track_quat('-Z', 'Y').to_euler(); return o
def letrero():  # tira de luz detrás de las letras
    o = area('letrero', (-.6, 4.66, 7.05), (0, 1, 0), 14.2, 1.1, 1100, (1, .74, .46)); area('luna', (-7, -14, 8), (.42, 1, -.4), 9, 7, 520, (.42, .56, 1)); return o
def pant(n, e):
    o = bpy.data.objects[n]; c = o.matrix_world @ Vector((0, 0, .3)); d = o.matrix_world.to_3x3() @ Vector((0, 0, 1)); s = (4.2, 2.6) if n[0] == 't' else (3.2, 2.1); a = area('l_'+n, c, d, *s, e); a.rotation_euler = o.matrix_world.to_euler(); a.rotation_euler = (o.matrix_world.to_3x3() @ __import__('mathutils').Matrix.Rotation(math.pi, 3, 'X')).to_euler(); return a
def cuarto():  # suelo, techo y paredes lejanas para que la luz rebote
    m = bpy.data.materials.new('cuarto'); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.55, .5, .45, 1)
    for n, loc, r, s in (('techo', (0, -6, 15), (math.pi, 0, 0), 24), ('suelo', (0, -6, -7.5), (0, 0, 0), 24)):
        bpy.ops.mesh.primitive_plane_add(size=2, location=loc, rotation=r); o = bpy.context.object; o.name = n; o.scale = (s, 14, 1); o.data.materials.append(m); o.visible_camera = False
def montar(modo):
    b = bpy.data.objects.get('bombilla')
    if b: b.visible_shadow = False
    if modo == 'dia': cielo(.75, (.72, .84, 1)); sol(); area('relleno', (-6, -13, 9), (.35, 1, -.55), 12, 8, 900, (.86, .92, 1))
    else: cielo(.09, (.35, .5, 1)); flexo(); letrero(); pant('tv_pantalla', 420); pant('pc_pantalla', 260)
