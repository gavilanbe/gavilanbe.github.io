# Render de prueba: blender -b escena.blend -P mirar.py -- salida.png camX camY camZ tX tY tZ lente [dia|noche]
import bpy, sys, math
from mathutils import Vector
a = sys.argv[sys.argv.index('--')+1:]; S = bpy.context.scene
sys.path.insert(0, bpy.path.abspath('//')); import luces
modo = a[8] if len(a) > 8 else 'dia'
luces.montar(modo)
c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); S.collection.objects.link(o); S.camera = o
p, t = Vector(map(float, a[1:4])), Vector(map(float, a[4:7])); o.location = p; o.rotation_euler = (t-p).to_track_quat('-Z', 'Y').to_euler(); c.lens = float(a[7])
S.render.engine = 'CYCLES'; luces.gpu(); S.cycles.samples = 48; S.cycles.use_denoising = True
S.render.resolution_x, S.render.resolution_y = 1500, 844; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast' if 'AgX - Medium High Contrast' in [x.name for x in S.view_settings.bl_rna.properties['look'].enum_items] else 'None'
S.render.filepath = a[0]; bpy.ops.render.render(write_still=True)
