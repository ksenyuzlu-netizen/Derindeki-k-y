import bpy,sys,math,mathutils
a=sys.argv[1:]; bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.wm.ply_import(filepath=a[0]); o=bpy.context.object; C=bpy.context
me=o.data; bb=[o.matrix_world@mathutils.Vector(c) for c in o.bound_box]; print('BB',[tuple(round(min(v[i] for v in bb),2) for i in range(3)),tuple(round(max(v[i] for v in bb),2) for i in range(3))],len(me.vertices))
for p in me.polygons: p.use_smooth=True
m=bpy.data.materials.new('m'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(.16,.16,.17,1); b.inputs['Roughness'].default_value=.42; me.materials.clear(); me.materials.append(m)
o.rotation_mode='XYZ'; piv=bpy.data.objects.new('p',None); C.collection.objects.link(piv); o.parent=piv; o.rotation_euler=(math.radians(float(a[2])),0,0)
w=bpy.data.worlds.new('w'); C.scene.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.05,.06,.08,1)
for l,e,s in (((-3,-3,3),260,1.5),((3,-1,1.5),90,2),((1,3,3),260,1)):
    d=bpy.data.lights.new('l','AREA'); d.energy=e; d.size=s; q=bpy.data.objects.new('l',d); q.location=l; q.rotation_euler=(-mathutils.Vector(l)).to_track_quat('-Z','Y').to_euler(); C.collection.objects.link(q)
c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=2.05; k=bpy.data.objects.new('c',c); k.location=(0,-6,0); k.rotation_euler=(math.pi/2,0,0); C.collection.objects.link(k); C.scene.camera=k
s=C.scene; s.render.engine='CYCLES'; s.cycles.samples=24; s.cycles.use_denoising=True; s.render.resolution_x=640; s.render.resolution_y=900
for i,(y,z,h) in enumerate(((0,2.05,0),(40,2.05,0),(180,2.05,0),(15,.75,.62))):
    piv.rotation_euler=(0,0,math.radians(y)); c.ortho_scale=z; k.location.z=h; s.render.filepath=f'{a[1]}_{i}.png'; bpy.ops.render.render(write_still=True)
