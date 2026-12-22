import bpy
from mathutils import Vector
for o in list(bpy.data.collections['estatico'].objects)+[x for x in bpy.data.collections['suelto'].objects if x.type=='MESH']:
    b=[o.matrix_world@Vector(c) for c in o.bound_box]; c=sum(b,Vector())/8
    if -1.5<c.x<.6 and c.z<.6 : print('Q',o.name,tuple(round(v,2) for v in c),tuple(round(v,2) for v in o.dimensions))
