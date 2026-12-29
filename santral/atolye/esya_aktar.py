"""Hareketli esyalar: tabanca, fener, mermi kutusu, ilk yardim, kapi, sigorta, salter kolu. python esya_aktar.py <kaynaklar> <Resources>"""
import bpy, bmesh, sys, os, math, shutil, numpy as np
from mathutils import Matrix, Vector
from PIL import Image
import bicim
DL,OUT=sys.argv[1:3]; W=lambda n,o,subs=None:print(n,bicim.yaz(f'{OUT}/Model/{n}.bytes',o,subs))
def yukle(n):
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f'{DL}/models/{n}/{n}.gltf'); return {o.name:o for o in bpy.data.objects if o.type=='MESH'}
def birles(L,mat=Matrix(),ucgen=None):
    bpy.ops.object.select_all(action='DESELECT')
    for o in L: mw=o.matrix_world.copy(); o.parent=None; o.data=o.data.copy(); o.data.transform(mat@mw); o.matrix_world=Matrix(); o.select_set(True)
    bpy.context.view_layer.objects.active=L[0]
    if len(L)>1: bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active; t=sum(len(p.vertices)-2 for p in o.data.polygons)
    if ucgen and t>ucgen: m=o.modifiers.new('d','DECIMATE'); m.ratio=ucgen/t; bpy.ops.object.modifier_apply(modifier='d')
    return o
def dokular(n,on,ad,boy):
    d=f'{DL}/models/{n}/textures'
    for k,e in(('diff','r'),('nor_gl','n'),('arm','a')): Image.open(f'{d}/{on}_{k}_1k.jpg').convert('RGB').resize((boy,boy),Image.LANCZOS).save(f'{OUT}/Doku/{ad}_{e}.jpg',quality=94,subsampling=0)
# tabanca: namlu Unity +Z'ye baksin (Blender +X -> -Y)
R=Matrix.Rotation(-math.pi/2,4,'Z'); q=yukle('service_pistol'); g=lambda *a:[q['service_pistol_'+k] for k in a]
W('tabanca',bicim.ayikla(birles(g('pistol_a','hammer_a','trigger_a'),R,9000))); W('surgu',bicim.ayikla(birles(g('slide_a'),R)))
W('sarjor',bicim.ayikla(birles(g('magazine_loaded'),R@Matrix.Translation((.098,0,-.004)),2500))); dokular('service_pistol','service_pistol','tabanca',1024)
q=yukle('vintage_flashlight'); o=birles(list(q.values())); d=bicim.ayikla(o); W('fener',d,[d['F'][d['mat']==i] for i in range(len(o.data.materials))]); print([m.name for m in o.data.materials]); v=d['P']; s=(v[:,1]>.095)&(v[:,2]>-.10)&(v[:,2]<.05); print('sap',v[s].min(0),v[s].max(0),'mercek z',v[:,2].max()); dokular('vintage_flashlight','vintage_flashlight','fener',1024)
q=yukle('ammo_box'); W('mermi',bicim.ayikla(birles(list(q.values()),Matrix.Scale(.8,4)))); dokular('ammo_box','ammo_box','mermi',512)
q=yukle('medical_box'); W('ilkyardim',bicim.ayikla(birles(list(q.values()),Matrix.Scale(.62,4)))); dokular('medical_box','medical_box','ilkyardim',512)
q=yukle('rollershutter_door'); W('panjur',bicim.ayikla(birles([q['rollershutter_door']],Matrix.Diagonal((2.02/1.08,.5,2.66/2.4,1)))))
def sil(bm,r,z0,z1,n=20): bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r,radius2=r,depth=z1-z0,matrix=Matrix.Translation((0,0,(z0+z1)/2)))
def yap(ad,parcalar):
    """parcalar: [bmesh dolduran islev] her biri ayri alt parca"""
    A=[];subs=[];base=0
    for f in parcalar:
        bm=bmesh.new(); f(bm); me=bpy.data.meshes.new(ad); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(ad,me); bpy.context.scene.collection.objects.link(o); uv=me.uv_layers.new(name='UV')
        for p in me.polygons:
            k=max(range(3),key=lambda i:abs(p.normal[i])); p.use_smooth=len(p.vertices)==4 and abs(p.normal.z)<.5 and ad=='sigorta'
            for l in p.loop_indices: c=me.vertices[me.loops[l].vertex_index].co; uv.data[l].uv=((c.y,c.z),(c.x,c.z),(c.x,c.y))[k][0]*2.2,((c.y,c.z),(c.x,c.z),(c.x,c.y))[k][1]*2.2
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o; m=o.modifiers.new('t','TRIANGULATE'); bpy.ops.object.modifier_apply(modifier='t'); d=bicim.ayikla(o); subs.append(d['F']+base); base+=len(d['P']); A.append(d)
    W(ad,{k:np.concatenate([a[k] for a in A]) for k in('P','N','T','UV')},subs)
# sigorta: porselen govde + bakir baslar (dik durur, 16 cm)
def govde(bm): sil(bm,.026,-.052,.052,24); [sil(bm,.029,z-.004,z+.004,24) for z in(-.048,.048)]
def bas(bm):
    for s in(-1,1): sil(bm,.0225,min(s*.050,s*.070),max(s*.050,s*.070),20); bmesh.ops.create_cube(bm,size=1,matrix=Matrix.Translation((0,0,s*.080))@Matrix.Diagonal((.020,.005,.026,1)))
yap('sigorta',[govde,bas])
# salter: govde plakasi + yukari duran kol (doner; ekseni kendi sifir noktasi, kol +Y'ye uzanir)
def plaka(bm):
    M=lambda x,y,z,a,b,c:bmesh.ops.create_cube(bm,size=1,matrix=Matrix.Translation((x,y,z))@Matrix.Diagonal((a,b,c,1)))
    M(0,.05,0,.26,.05,.46); M(-.055,.0,0,.02,.09,.12); M(.055,.0,0,.02,.09,.12); M(0,.02,.17,.10,.03,.03); M(0,.02,-.17,.10,.03,.03)
def kolm(bm):
    M=lambda x,y,z,a,b,c:bmesh.ops.create_cube(bm,size=1,matrix=Matrix.Translation((x,y,z))@Matrix.Diagonal((a,b,c,1)))
    M(-.030,0,.12,.012,.026,.26); M(.030,0,.12,.012,.026,.26); bmesh.ops.create_cone(bm,cap_ends=True,segments=14,radius1=.012,radius2=.012,depth=.11,matrix=Matrix.Rotation(math.pi/2,4,'Y'))
def sap(bm): bmesh.ops.create_cone(bm,cap_ends=True,segments=18,radius1=.021,radius2=.021,depth=.15,matrix=Matrix.Translation((0,0,.26))@Matrix.Rotation(math.pi/2,4,'Y'))
yap('salter',[plaka]); yap('kol',[kolm,sap]); print('ESYA TAMAM')
# patlayan varil
q=yukle('Barrel_01'); W('varil',bicim.ayikla(birles(list(q.values()),ucgen=2000)))
