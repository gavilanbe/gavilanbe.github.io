# blender -b escena.blend -P hornear.py -- preparar | grupo NOMBRE RES MUESTRAS | entorno dia|noche
import bpy, sys, os, math, numpy as np
from mathutils import Vector
A = sys.argv[sys.argv.index('--')+1:]; AQ = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQ); import luces
S = bpy.context.scene; T = os.path.join(AQ, '..', 'tmp', 'luz'); os.makedirs(T, exist_ok=True)
if A[0] == 'preparar':
    obs = [o for o in bpy.data.collections['estatico'].objects]
    bpy.ops.object.select_all(action='DESELECT')
    grandes = {'mesa', 'pared', 'mesa_canto', 'faldon0', 'faldon1', 'faldon2'}
    for o in obs:
        o.select_set(True)
        for u in [u for u in o.data.uv_layers if u.name != 'UVMap']: o.data.uv_layers.remove(u)
        at = o.data.attributes.new('g', 'INT', 'FACE'); v = 1 if o.name in grandes else 0; at.data.foreach_set('value', [v]*len(o.data.polygons))
    bpy.context.view_layer.objects.active = bpy.data.objects['mesa']; bpy.ops.object.join(); e = bpy.context.object; e.name = 'estatico'; e.data.name = 'estatico'
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    lm = e.data.uv_layers.new(name='lm'); e.data.uv_layers.active = lm
    for m in e.data.materials: m.node_tree.nodes.active = m.node_tree.nodes['Principled BSDF']  # sin imagen activa: Blender corrige la proporción con ella
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.0005, scale_to_bounds=False, correct_aspect=False); bpy.ops.uv.average_islands_scale()
    bpy.ops.object.mode_set(mode='OBJECT')
    np_ = len(e.data.polygons); g = np.zeros(np_, int); e.data.attributes['g'].data.foreach_get('value', g)
    uv = np.zeros(len(e.data.loops)*2, np.float32); lm = e.data.uv_layers['lm']; lm.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
    ls = np.zeros(np_, int); e.data.polygons.foreach_get('loop_start', ls); lt = np.zeros(np_, int); e.data.polygons.foreach_get('loop_total', lt)
    esc = np.ones(len(uv), np.float32); k = np.repeat(np.where(g == 1, .5, 1.0), lt); idx = np.concatenate([np.arange(a, a+b) for a, b in zip(ls, lt)]); esc[idx] = k; uv *= esc[:, None]; lm.data.foreach_set('uv', uv.ravel())
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True, margin=.0008, shape_method='CONCAVE'); bpy.ops.object.mode_set(mode='OBJECT')
    lm = e.data.uv_layers['lm']; lm.data.foreach_get('uv', (u2 := np.zeros(len(uv)*2, np.float32))); u3 = u2.reshape(-1, 2); print('UV', u3.min(0), u3.max(0))
    e.data.attributes.remove(e.data.attributes['g'])
    for n in ('t_mesa', 't_abedul', 't_contra'):
        im = bpy.data.images[n]; im.filepath_raw = os.path.join(T, n+'.png'); im.file_format = 'PNG'; im.save()
    e.data.uv_layers.active = e.data.uv_layers['UVMap']; e.data.uv_layers['UVMap'].active_render = True
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(AQ, 'horno.blend'))
    bpy.ops.export_scene.gltf(filepath=os.path.join(T, 'escena.glb'), export_format='GLB', export_image_format='NONE', export_yup=True, export_apply=False, export_normals=True, export_texcoords=True, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_extras=False, export_animations=False)
    print('LISTO', np_); sys.exit()
luces.gpu(); S.render.engine = 'CYCLES'
if A[0] == 'grupo':
    n, R, MU = A[1], int(A[2]), int(A[3]); e = bpy.data.objects['estatico']
    for o in bpy.data.collections['suelto'].objects:
        if o.type == 'MESH' and (o.name.startswith('por') or 'pantalla' in o.name or o.name == 'bombilla'): o.hide_render = True
    filt = {'DIRECT', 'INDIRECT'}
    if n not in ('cielo', 'letrero'): luces.cielo(0, (0, 0, 0))
    if n == 'sol': luces.sol(); filt = {'INDIRECT'}
    if n == 'cielo': luces.cielo(.75, (.72, .84, 1)); luces.area('relleno', (-6, -13, 9), (.35, 1, -.55), 12, 8, 900, (.86, .92, 1))
    if n == 'flexo': luces.flexo(); filt = {'INDIRECT'}
    if n == 'letrero': luces.cielo(.09, (.35, .5, 1)); luces.letrero()
    if n == 'tele': luces.pant('tv_pantalla', 1000)
    if n == 'pc': luces.pant('pc_pantalla', 700)
    if n in ('sol', 'flexo', 'cielo'): luces.cuarto()
    for m in bpy.data.materials:
        if m.node_tree and 'Principled BSDF' in m.node_tree.nodes: m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 0
    im = bpy.data.images.new('h', R, R, float_buffer=True)
    for m in e.data.materials:
        for t in [t for t in m.node_tree.nodes if t.type == 'TEX_IMAGE']:
            u = m.node_tree.nodes.new('ShaderNodeUVMap'); u.uv_map = 'UVMap'; m.node_tree.links.new(u.outputs[0], t.inputs[0])
        t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = im; m.node_tree.nodes.active = t
    e.data.uv_layers.active = e.data.uv_layers['lm']
    for o in bpy.context.selected_objects: o.select_set(False)
    e.select_set(True); bpy.context.view_layer.objects.active = e
    S.cycles.samples = MU; S.cycles.max_bounces = 6; S.cycles.diffuse_bounces = 5; S.cycles.sample_clamp_indirect = 8; b = S.render.bake; b.margin = 6; b.use_clear = True
    if n == 'ao': S.world.light_settings.distance = 2.5; bpy.ops.object.bake(type='AO')
    else: bpy.ops.object.bake(type='DIFFUSE', pass_filter=filt)
    px = np.zeros(R*R*4, np.float32); im.pixels.foreach_get(px); np.save(os.path.join(T, n+'.npy'), px.reshape(R, R, 4)[..., :3].astype(np.float16)); print('HORNEADO', n, px.max())
if A[0] == 'entorno':
    d = A[1]; luces.montar(d); luces.cuarto()
    for o in bpy.data.objects:
        if o.name in ('techo', 'suelo'): o.visible_camera = True
        if o.type == 'LIGHT' and o.data.type == 'AREA' and d == 'dia': o.visible_camera = True
        if o.name == 'bombilla' or o.name.startswith('por'): o.hide_render = True
    if d == 'dia':  # ventana luminosa que se refleja en los plásticos
        for k in (-1, 0, 1):
            for j in (-1, 1): a = luces.area(f'v{k}{j}', (-15, -6+k*2.7, 7+j*2.3), (1, .25, -.2), 2.4, 4.2, 900, (1, .95, .86)); a.visible_camera = True; a.visible_diffuse = False
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); S.collection.objects.link(o); S.camera = o; o.location = (0, -4.6, 4.2); o.rotation_euler = (math.pi/2, 0, 0); c.type = 'PANO'
    try: c.panorama_type = 'EQUIRECTANGULAR'
    except Exception: c.cycles.panorama_type = 'EQUIRECTANGULAR'
    S.render.resolution_x, S.render.resolution_y = 512, 256; S.cycles.samples = 256; S.cycles.use_denoising = True; S.render.image_settings.file_format = 'HDR'
    S.render.filepath = os.path.join(T, f'entorno-{d}.hdr'); bpy.ops.render.render(write_still=True); print('ENTORNO', d)
