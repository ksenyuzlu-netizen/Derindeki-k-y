"""Isigi onceden hesaplar. python isik.py hazirla <bolum.blend> <b2.blend> | pisir <b2.blend> <grup> <cikis_klasoru>"""
import bpy, sys, os, math, numpy as np
from mathutils import Vector
RANGE=8.; LM=1024
def hazirla(src,dst):
    bpy.ops.wm.open_mainfile(filepath=src); C=bpy.context.scene.collection
    for o in list(C.objects):
        if o.type=='MESH' and len(o.data.materials)==0: print('malzemesiz',o.name)
        if o.type=='MESH':
            uv=o.data.uv_layers
            while len(uv)>1: uv.remove(uv[-1])
            if len(uv): uv[0].name='UV'
            for a in list(o.data.color_attributes): o.data.color_attributes.remove(a)
    for z in('tunel','oda','salon'):
        for k,f in(('M',lambda o:o.get('mimari')==1),('E',lambda o:o.get('mimari')!=1)):
            L=[o for o in C.objects if o.type=='MESH' and o.get('bolge')==z and f(o) and not o.name.startswith('J_')]; bpy.ops.object.select_all(action='DESELECT')
            for o in L: o.select_set(True)
            bpy.context.view_layer.objects.active=L[0]; bpy.ops.object.join(); o=bpy.context.object; o.name=f'J_{z}_{k}'; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    M=[C.objects[f'J_{z}_M'] for z in('tunel','oda','salon')]; bpy.ops.object.select_all(action='DESELECT')
    for o in M: o.select_set(True); l=o.data.uv_layers.new(name='IS'); o.data.uv_layers.active=l
    bpy.context.view_layer.objects.active=M[0]; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(70),island_margin=2.2/LM,margin_method='FRACTION',area_weight=0.,correct_aspect=True,scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
    for o in M:
        a=np.empty(len(o.data.loops)*2,np.float32); o.data.uv_layers['IS'].data.foreach_get('uv',a); a=a.reshape(-1,2); print(o.name,'yuz',len(o.data.polygons),'isik UV',a.min(0),a.max(0))
    bpy.ops.wm.save_as_mainfile(filepath=dst)
def ac(g):
    for o in bpy.data.objects:
        if o.type=='LIGHT': o.hide_render=o['grup']!=g
    for m in bpy.data.materials:
        if 'emis' in m: k={'isik_ana':'ana','isik_acil':'acil','isik_sabit':'sabit'}[m.name.split('.')[0]]; m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=m['emis'][3]*.35 if k==g else 0
def pisir(src,g,out,th):
    bpy.ops.wm.open_mainfile(filepath=src); S=bpy.context.scene; C=S.collection; ac(g); S.render.engine='CYCLES'; c=S.cycles; c.samples=int(os.environ.get('ORNEK','90')); c.max_bounces=4; c.diffuse_bounces=3; c.glossy_bounces=1; c.sample_clamp_indirect=6; c.sample_clamp_direct=60; S.render.threads_mode='FIXED'; S.render.threads=th; w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(0,0,0,1)
    M=[C.objects[f'J_{z}_M'] for z in('tunel','oda','salon')]; im=bpy.data.images.new('LM',LM,LM,alpha=True,float_buffer=True); im.colorspace_settings.name='Non-Color'; im.generated_color=(0,0,0,0); b=S.render.bake; b.use_pass_direct=b.use_pass_indirect=True; b.use_pass_color=False; b.margin=0
    for m in {m for o in M for m in o.data.materials}: t=m.node_tree; n=t.nodes.new('ShaderNodeTexImage'); n.image=im; t.nodes.active=n
    bpy.ops.object.select_all(action='DESELECT')
    for i,o in enumerate(M):
        o.select_set(True); bpy.context.view_layer.objects.active=o; o.data.uv_layers['IS'].active_render=False; o.data.uv_layers.active=o.data.uv_layers['IS']; bpy.ops.object.bake(type='DIFFUSE',use_clear=False,margin=0); o.select_set(False); print('isik haritasi',g,o.name,flush=True)
    p=np.empty(LM*LM*4,np.float32); im.pixels.foreach_get(p); np.save(f'{out}/lm_{g}.npy',p.reshape(LM,LM,4))
    b.target='VERTEX_COLORS'
    for z in('tunel','oda','salon'):
        o=C.objects[f'J_{z}_E']; a=o.data.color_attributes.new('I','FLOAT_COLOR','CORNER'); o.data.color_attributes.active_color=a; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o; c.samples=int(os.environ.get('ORNEK','90'))//2; bpy.ops.object.bake(type='DIFFUSE',target='VERTEX_COLORS'); q=np.empty(len(a.data)*4,np.float32); a.data.foreach_get('color',q); np.save(f'{out}/vc_{z}_{g}.npy',q.reshape(-1,4)[:,:3]); print('kose isigi',g,z,flush=True)
    # yansima panolari
    cd=bpy.data.cameras.new('p'); cd.type='PANO'
    try: cd.panorama_type='EQUIRECTANGULAR'
    except Exception: cd.cycles.panorama_type='EQUIRECTANGULAR'
    co=bpy.data.objects.new('p',cd); C.objects.link(co); S.camera=co; S.render.resolution_x=512; S.render.resolution_y=256; c.samples=64; c.use_denoising=True; S.render.image_settings.file_format='OPEN_EXR'
    for n,(x,y,z) in (dict(salon=(3.8,1.9,47.2)) if g!='sabit' else dict(salon=(3.8,1.9,47.2),tunel=(0,1.6,12.),oda=(0,1.7,29.2))).items():
        co.location=(-x,-z,y); co.rotation_euler=(math.pi/2,0,math.pi); S.render.filepath=f'{out}/pano_{n}_{g}.exr'; bpy.ops.render.render(write_still=True); i=bpy.data.images.load(S.render.filepath); q=np.empty(512*256*4,np.float32); i.pixels.foreach_get(q); np.save(f'{out}/pano_{n}_{g}.npy',q.reshape(256,512,4)[:,:,:3]); print('pano',n,g,flush=True)
    print('TAMAM',g)
PROB=dict(tunel=((0,.7,1.),(1,1.4,2.),(1,2,12)),oda=((-3.6,.5,24.9),(1.8,1.2,1.7),(5,3,5)),salon=((-8.4,.3,34.4),(2.8,2.5,2.5),(7,5,13)))
def prob(src,out,th):
    """yaratik ve eller icin ortam isigi: kucuk kuplerin alti yuzu"""
    bpy.ops.wm.open_mainfile(filepath=src); S=bpy.context.scene; C=S.collection; S.render.engine='CYCLES'; c=S.cycles; c.samples=128; c.max_bounces=4; c.diffuse_bounces=3; c.sample_clamp_indirect=6; S.render.threads_mode='FIXED'; S.render.threads=th
    w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(0,0,0,1); V=[];F=[]; D=np.array([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],float)
    for z in('tunel','oda','salon'):
        a,d,n=PROB[z]
        for k in range(n[2]):
            for j in range(n[1]):
                for i in range(n[0]):
                    p=np.array(a)+np.array(d)*(i,j,k)
                    for e in D:
                        e=np.array([-e[0],-e[2],e[1]]); q=np.array([-p[0],-p[2],p[1]]); u=np.roll(e,1); v=np.cross(e,u); b=len(V); V+=[q+.015*(e+x*u+y*v) for x,y in((-1,-1),(1,-1),(1,1),(-1,1))]; F.append((b,b+1,b+2,b+3))
    me=bpy.data.meshes.new('prob'); me.from_pydata([tuple(v) for v in V],[],F); o=bpy.data.objects.new('prob',me); C.objects.link(o); m=bpy.data.materials.new('prob'); m.use_nodes=True; me.materials.append(m); a=me.color_attributes.new('I','FLOAT_COLOR','CORNER'); me.color_attributes.active_color=a; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
    b=S.render.bake; b.use_pass_direct=b.use_pass_indirect=True; b.use_pass_color=False; b.target='VERTEX_COLORS'
    for g in('sabit','ana','acil'): ac(g); bpy.ops.object.bake(type='DIFFUSE',target='VERTEX_COLORS'); q=np.empty(len(a.data)*4,np.float32); me.color_attributes['I'].data.foreach_get('color',q); q=q.reshape(-1,4,4)[:,:,:3].mean(1).reshape(-1,6,3); np.save(f'{out}/prob_{g}.npy',q); print('prob',g,q.shape,q.mean(),q.max(),flush=True)
if __name__=='__main__':
    if sys.argv[1]=='hazirla': hazirla(*sys.argv[2:4])
    elif sys.argv[1]=='prob': prob(sys.argv[2],sys.argv[3],int(sys.argv[4]))
    else: pisir(*sys.argv[2:5],int(sys.argv[5]))
