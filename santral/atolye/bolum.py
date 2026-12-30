"""Santral: tunel -> kontrol odasi -> turbin salonu. Olculer Unity ekseninde (X sag, Y yukari, Z ileri, metre).
python bolum.py <kaynaklar> <cikis.blend> <carpisma.json>"""
import bpy, bmesh, sys, os, math, json, numpy as np
from mathutils import Vector, Matrix
DL,OUT,CJ=sys.argv[1:4]
bpy.ops.wm.read_factory_settings(use_empty=True); C=bpy.context.scene.collection; rng=np.random.default_rng(11)
b=lambda x,y,z:(-x,-z,y)
KUTU=[];SIL=[];ISIK=[];NOKTA={}
def nokta(n,x,y,z,yaw=0): NOKTA[n]=[x,y,z,yaw]
def kutu(x0,x1,y0,y1,z0,z1): KUTU.append([min(x0,x1),min(y0,y1),min(z0,z1),max(x0,x1),max(y0,y1),max(z0,z1)])
MAT={}
def mat(n,doku=None,renk=(1,1,1),puruz=None,emis=None,olcek=2.0):
    if n in MAT: return MAT[n]
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; p=t.nodes['Principled BSDF']; m['olcek']=olcek
    if doku:
        i=t.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(doku,check_existing=True); mx=t.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; mx.inputs[7].default_value=(*renk,1); t.links.new(i.outputs[0],mx.inputs[6]); t.links.new(mx.outputs[2],p.inputs['Base Color'])
    else: p.inputs['Base Color'].default_value=(*renk,1)
    p.inputs['Roughness'].default_value=puruz or .7
    if emis: p.inputs['Emission Color'].default_value=(*emis[:3],1); p.inputs['Emission Strength'].default_value=0; m['emis']=emis
    MAT[n]=m; return m
T=lambda n:f'{DL}/tex/{n}_diff.jpg'
DUVAR=mat('duvar',T('concrete_wall_007'),olcek=2.6); KALIP=mat('kalip',T('concrete_layers_02'),(.75,.75,.72),olcek=2.4); ZEMIN=mat('zemin',T('concrete_floor_damaged_01'),(1.25,1.2,1.15),olcek=2.8); SIVA=mat('siva',T('cracked_concrete_wall'),(.62,.62,.58),olcek=2.6); BOYA=mat('boya',T('blue_plaster_weathered'),(.55,.62,.58),olcek=2.2)
SAC=mat('sac',T('metal_plate_02'),(1.1,1.05,1),olcek=1.8); PAS=mat('pas',T('rusty_metal_04'),(.8,.8,.8),olcek=1.6); BAKLAVA=mat('baklava',T('metal_plate'),(.9,.9,.85),olcek=1.1); YESIL=mat('yesil',T('green_metal_rust'),(.62,.56,.50),olcek=1.8); KAYA=mat('moloz',T('concrete_debris'),(.8,.8,.8),olcek=1.2)
SIYAH=mat('siyah',None,(.012,.012,.013),.5); SARI=mat('sari',T('rusty_painted_metal'),(1.2,.95,.25),olcek=1.5); CAM=mat('cam',None,(.02,.025,.025),.1)
LA=mat('isik_ana',None,(.8,.8,.8),.4,(1,.80,.52,34)); LK=mat('isik_acil',None,(.5,.05,.02),.4,(1,.07,.02,30)); LS=mat('isik_sabit',None,(.8,.8,.8),.4,(.80,.95,1,14))
def nes(n,bm,m,zone,duz=True):
    me=bpy.data.meshes.new(n); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(n,me); C.objects.link(o); me.materials.append(m); o['bolge']=zone; o['mimari']=1; return o
def kutuluv(o):
    me=o.data; uv=me.uv_layers.new(name='UV') if not me.uv_layers else me.uv_layers[0]; s=me.materials[0].get('olcek',2.)
    for p in me.polygons:
        n=p.normal; a=max(range(3),key=lambda i:abs(n[i]))
        for l in p.loop_indices:
            c=o.matrix_world@me.vertices[me.loops[l].vertex_index].co; uv.data[l].uv=((c.y/s,c.z/s),(c.x/s,c.z/s),(c.x/s,c.y/s))[a]
def blok(x0,x1,y0,y1,z0,z1,m,zone,pah=.012,cark=True,bol=0):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=(abs(x1-x0),abs(z1-z0),abs(y1-y0)),verts=bm.verts); bmesh.ops.translate(bm,vec=b((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),verts=bm.verts)
    if pah: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=pah,segments=1,affect='EDGES')
    o=nes('blok',bm,m,zone); kutuluv(o)
    if cark: kutu(x0,x1,y0,y1,z0,z1)
    return o
def yuzey(p,m,zone,nx=1,ny=1):
    """dort kose (Unity) -> ic yuzey; normal p0,p1,p2 sag el kurali Blender'da"""
    bm=bmesh.new(); P=[np.array(b(*q),float) for q in p]; g=[[bm.verts.new((P[0]*(1-i/nx)+P[1]*(i/nx))*(1-j/ny)+(P[3]*(1-i/nx)+P[2]*(i/nx))*(j/ny)) for i in range(nx+1)] for j in range(ny+1)]
    for j in range(ny):
        for i in range(nx): bm.faces.new((g[j][i],g[j][i+1],g[j+1][i+1],g[j+1][i]))
    o=nes('yuzey',bm,m,zone); o.data.update(); kutuluv(o); return o
def silindir(x,y0,y1,z,r0,r1,m,zone,seg=40,cark=True,duman=True):
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=r0,radius2=r1,depth=y1-y0); bmesh.ops.translate(bm,vec=b(x,(y0+y1)/2,z),verts=bm.verts); o=nes('sil',bm,m,zone); me=o.data; uv=me.uv_layers.new(name='UV'); s=m.get('olcek',2.); c=Vector(b(x,0,z))
    for p in me.polygons:
        ys=abs(p.normal.z)>.9; p.use_smooth=not ys; a0=None
        for l in p.loop_indices:
            q=me.vertices[me.loops[l].vertex_index].co; d=q-c
            if ys: uv.data[l].uv=(d.x/s,d.y/s)
            else:
                a=math.atan2(d.y,d.x); a0=a if a0 is None else a0; a=a-2*math.pi*round((a-a0)/(2*math.pi)); k=max(1,round(2*math.pi*max(r0,r1)/s)); uv.data[l].uv=(a/(2*math.pi)*k,q.z/s)
    if cark: SIL.append([x,z,max(r0,r1),y0,y1])
    return o
def boru(pts,r,m,zone,seg=10,yay=.25):
    cu=bpy.data.curves.new('b','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=max(1,seg//4-1); cu.resolution_u=4; cu.use_fill_caps=True; P=[Vector(b(*p)) for p in pts]; Q=[P[0]]
    for i in range(1,len(P)-1):
        d0=(P[i-1]-P[i]); d1=(P[i+1]-P[i]); k=min(yay,d0.length*.45,d1.length*.45); a=P[i]+d0.normalized()*k; c=P[i]+d1.normalized()*k; Q+=[a,a.lerp(c,.5).lerp(P[i],.42),c]
    Q.append(P[-1]); sp=cu.splines.new('POLY'); sp.points.add(len(Q)-1)
    for s,q in zip(sp.points,Q): s.co=(*q,1)
    o=bpy.data.objects.new('boru',cu); C.objects.link(o); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); o=bpy.data.objects.new('boru',me); C.objects.link(o); me.materials.clear(); me.materials.append(m); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); o['bolge']=zone; kutuluv(o); return o
def kablo(p,q,sark,zone,r=.018,n=9):
    p,q=np.array(p,float),np.array(q,float); return boru([tuple(p+(q-p)*t-np.array([0,sark*4*t*(1-t),0])) for t in np.linspace(0,1,n)],r,SIYAH,zone,8,.1)
PROP={}
def esya(n,x,y,z,yaw=0,s=1.,zone='salon',parca=None,ucgen=None,carp=False,pitch=0,roll=0):
    """Poly Haven modeli; taban noktasi (x,y,z)"""
    k=(n,parca,ucgen)
    if k not in PROP:
        bpy.ops.object.select_all(action='DESELECT'); bpy.ops.import_scene.gltf(filepath=f'{DL}/models/{n}/{n}.gltf'); os_=[o for o in bpy.context.selected_objects if o.type=='MESH' and (parca is None or any(o.name.split('.')[0].endswith(p) for p in parca))]; hep=list(bpy.context.selected_objects)
        bpy.ops.object.select_all(action='DESELECT')
        for o in os_: mw=o.matrix_world.copy(); o.parent=None; o.data=o.data.copy(); o.shape_key_clear() if o.data.shape_keys else None; o.data.transform(mw); o.matrix_world=Matrix(); o.select_set(True)
        bpy.context.view_layer.objects.active=os_[0]
        if len(os_)>1: bpy.ops.object.join()
        o=bpy.context.view_layer.objects.active; tr=sum(len(p.vertices)-2 for p in o.data.polygons)
        if ucgen and tr>ucgen: md=o.modifiers.new('d','DECIMATE'); md.ratio=ucgen/tr; bpy.ops.object.modifier_apply(modifier='d')
        v=np.array([w.co[:] for w in o.data.vertices]); lo,hi=v.min(0),v.max(0); o.data.transform(Matrix.Translation((-(lo[0]+hi[0])/2,-(lo[1]+hi[1])/2,-lo[2]))); PROP[k]=(o.data,hi-lo)
        for m in o.data.materials: m['prop']=n
        for h in hep:
            try: bpy.data.objects.remove(h)
            except ReferenceError: pass
    me,dim=PROP[k]; o=bpy.data.objects.new(n,me.copy()); C.objects.link(o); o['bolge']=zone; o['prop']=n
    o.matrix_world=Matrix.Translation(b(x,y,z))@Matrix.Rotation(math.radians(-yaw),4,'Z')@Matrix.Rotation(math.radians(pitch),4,'X')@Matrix.Rotation(math.radians(roll),4,'Y')@Matrix.Scale(s,4)
    if carp: w,d,h=dim*s; c,q=abs(math.cos(math.radians(yaw))),abs(math.sin(math.radians(yaw))); W,D=w*c+d*q,w*q+d*c; kutu(x-W/2,x+W/2,y,y+h,z-D/2,z+D/2)
    return o
def lamba(k,x,y,z,guc,renk,tip='SPOT',aci=140,yon=(0,-1,0),r=.12):
    l=bpy.data.lights.new('L_'+k,tip); l.energy=guc; l.color=renk; l.shadow_soft_size=r
    if tip=='SPOT': l.spot_size=math.radians(aci); l.spot_blend=.7
    o=bpy.data.objects.new('L_'+k,l); C.objects.link(o); o['grup']=k; o.location=b(x,y,z); o.rotation_euler=Vector(b(*yon)).to_track_quat('-Z','Y').to_euler(); ISIK.append([k,x,y,z,*renk]); return o
def ampul(k,x,y,z,r,m,zone,sy=1.): 
    bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=14,v_segments=8,radius=r); bmesh.ops.scale(bm,vec=(1,1,sy),verts=bm.verts); bmesh.ops.translate(bm,vec=b(x,y,z),verts=bm.verts); o=nes('ampul',bm,m,zone); o['mimari']=0; o.data.uv_layers.new(name='UV'); return o
SICAK=(1,.74,.44);SOGUK=(.78,.93,1);KIRMIZI=(1,.055,.02)
# ============ 1. TUNEL
Z='tunel'; W=1.7; N=12
yay=[(-W,0)]+[(-W,1.9)]+[(-W*math.cos(t),1.9+1.25*math.sin(t)) for t in np.linspace(0,math.pi,N)[1:-1]]+[(W,1.9)]+[(W,0)]
for (x0,y0),(x1,y1) in zip(yay,yay[1:]): yuzey([(x0,y0,0),(x0,y0,24),(x1,y1,24),(x1,y1,0)],DUVAR if max(y0,y1)<=1.9 else KALIP,Z,8,1)
yuzey([(-W,0,0),(W,0,0),(W,0,24),(-W,0,24)],ZEMIN,Z,2,14); kutu(-W-.5,-W,-1,4,-1,24.3); kutu(W,W+.5,-1,4,-1,24.3); kutu(-W,W,-1,4,-.6,.12)
yuzey([(-W,0,.02),(-W,3.2,.02),(W,3.2,.02),(W,0,.02)],SIVA,Z,2,2); esya('rollershutter_door',0,0,.17,180,1.08,Z,parca=('rollershutter_door',),ucgen=900)
for z in np.arange(3,24,3.5):   # kemer kaburgalari
    for (x0,y0),(x1,y1) in zip(yay,yay[1:]):
        k=.90; c=(0,1.4); f=lambda x,y:((x-c[0])*k+c[0],(y-c[1])*(k if y>1.4 else 1)+c[1]); a0,a1=f(x0,y0),f(x1,y1)
        yuzey([(*a0,z),(*a0,z+.35),(*a1,z+.35),(*a1,z)],KALIP,Z); yuzey([(x0,y0,z),(*a0,z),(*a1,z),(x1,y1,z)],KALIP,Z); yuzey([(x1,y1,z+.35),(*a1,z+.35),(*a0,z+.35),(x0,y0,z+.35)],KALIP,Z)
    kutu(-W,-W*.9,0,3,z,z+.35); kutu(W*.9,W,0,3,z,z+.35)
for i,(h,r) in enumerate(((2.30,.085),(2.08,.055),(1.94,.04))): boru([(-1.42+.03*i,h,.3),(-1.42+.03*i,h,11),(-1.42+.03*i,h-.02,24.2)],r,(YESIL,PAS,SAC)[i],Z,12)
boru([(1.44,.32,.3),(1.44,.32,15),(1.44,1.4,15.2),(1.44,1.4,24.2)],.10,PAS,Z,12); kutu(1.3,1.6,.2,.45,0,15)
for i in range(5): kablo((1.36-.03*i,2.45+.04*i,.4),(1.36-.03*i,2.45+.04*i,8+i),.12,Z); kablo((1.36-.03*i,2.45+.04*i,8+i),(1.3,2.5,16+i*.7),.16+.06*i,Z); kablo((1.3,2.5,16+i*.7),(1.2,2.5,24.2),.1,Z)
for j,z in enumerate((4.9,11.9,18.9)):
    esya('caged_hanging_light',0,2.42,z,90,.62,Z,ucgen=2600); yuzey([(-.05,2.415,z-.3),(-.05,2.415,z+.3),(.05,2.415,z+.3),(.05,2.415,z-.3)][::-1],LS if j!=1 else SIYAH,Z)['mimari']=0
    if j!=1: lamba('sabit',0,2.36,z,46,SOGUK,aci=160,r=.2)
esya('barrel_03',-1.22,0,8.6,30,.95,Z,carp=True); esya('Barrel_01',-1.18,0,9.35,100,.95,Z,ucgen=2000,carp=True); esya('ladder_sectioned_01',1.35,0,20.4,-90,1,Z,ucgen=3500,pitch=8)
for i in range(26): 
    x=rng.choice([-1,1])*rng.uniform(.9,1.55); s=rng.uniform(.03,.10); o=blok(x,x+s*1.5,-.01,s,(z:=rng.uniform(1,23.5)),z+s*1.2,KAYA,Z,s*.25,False); o['mimari']=0
# ============ 2. KONTROL ODASI  x -4.5..4.5  z 24.3..33  h 3.5
Z='oda'; X=4.5;H=3.5;A=24.3;B_=33.
def duvar_delikli(z,on,m,zone,x0,x1,h,delik,kal,alt=0.):
    """z duzleminde duvar; delik: [(x0,x1,y0,y1)]. on=+1 yuz +Z'ye bakar"""
    xs=sorted({x0,x1,*[v for d in delik for v in d[:2]]}); ys=sorted({alt,h,*[v for d in delik for v in d[2:]]})
    for a0,a1 in zip(xs,xs[1:]):
        for c0,c1 in zip(ys,ys[1:]):
            if any(d[0]<=a0 and a1<=d[1] and d[2]<=c0 and c1<=d[3] for d in delik): continue
            q=[(a0,c0,z),(a1,c0,z),(a1,c1,z),(a0,c1,z)]; yuzey(q if on<0 else q[::-1],m,zone,max(1,int((a1-a0)/1.5)),max(1,int((c1-c0)/1.5)))
    for d in delik:
        for q in([(d[0],d[2],z),(d[0],d[2],z+kal),(d[0],d[3],z+kal),(d[0],d[3],z)],[(d[1],d[3],z),(d[1],d[3],z+kal),(d[1],d[2],z+kal),(d[1],d[2],z)],[(d[0],d[3],z),(d[0],d[3],z+kal),(d[1],d[3],z+kal),(d[1],d[3],z)],[(d[1],d[2],z),(d[1],d[2],z+kal),(d[0],d[2],z+kal),(d[0],d[2],z)]): yuzey(q if kal>0 else q[::-1],KALIP,zone)
T_KAPI=(-.95,.95,0,2.35); S_KAPI=(1.5,3.5,0,2.6); PENCERE=(-3.7,.3,1.05,2.35)
duvar_delikli(24.,-1,DUVAR,'tunel',-W,W,3.2,[T_KAPI],.3); duvar_delikli(A,1,BOYA,Z,-X,X,H,[T_KAPI],0)
duvar_delikli(B_,-1,BOYA,Z,-X,X,H,[S_KAPI,PENCERE],.6)
yuzey([(-X,0,A),(-X,0,B_),(-X,H,B_),(-X,H,A)],BOYA,Z,5,2); yuzey([(X,0,B_),(X,0,A),(X,H,A),(X,H,B_)],BOYA,Z,5,2); yuzey([(-X,0,A),(X,0,A),(X,0,B_),(-X,0,B_)],ZEMIN,Z,5,5); yuzey([(-X,H,B_),(X,H,B_),(X,H,A),(-X,H,A)],KALIP,Z,5,5)
kutu(-X-.4,-X,-1,H,A,B_); kutu(X,X+.4,-1,H,A,B_); kutu(-X,-.95,-1,H,24,A); kutu(.95,X,-1,H,24,A); kutu(-X,1.5,-1,H,B_,33.6); kutu(3.5,X,-1,H,B_,33.6); kutu(-.95,.95,2.35,H,24,A); kutu(1.5,3.5,2.6,H,B_,33.6)
for z in(26.4,29.4,32.2): blok(-X,X,H-.28,H,z,z+.25,KALIP,Z,.02,False)
for x in np.linspace(-3.7,.3,5): blok(x-.03,x+.03,1.05,2.35,33.25,33.33,SAC,Z,.006,False)
blok(-3.7,.3,1.66,1.72,33.25,33.33,SAC,Z,.006,False)
# kumanda masasi
blok(-3.6,.2,0,.78,31.9,32.75,YESIL,Z,.02); o=blok(-3.6,.2,.78,.82,31.75,32.8,SAC,Z,.01,False)
for i in range(6): blok(-3.5+i*.62,-2.98+i*.62,.82,1.02,32.35,32.72,YESIL,Z,.02,False); [silindir(-3.4+i*.62+j*.14,1.02,1.045,32.52,.035,.03,SIYAH,Z,12,False) for j in range(3)]
esya('vintage_radio_transceiver',-.35,.82,32.2,180,.8,Z,ucgen=9000); esya('metal_tool_chest',3.95,.0,25.2,-90,1.2,Z,ucgen=5000,carp=True); esya('worn_metal_rack',-4.12,0,26.2,90,1,Z,carp=True); esya('worn_metal_rack',-4.12,0,27.3,90,1,Z,carp=True)
esya('metal_toolbox',-4.1,.72,26.3,80,.9,Z,ucgen=4000); esya('barrel_03',4.1,0,29.2,0,.95,Z,carp=True); esya('old_military_compressor',3.7,0,31.2,-160,1,Z,ucgen=14000,carp=True); esya('portable_generator',-3.9,0,29.3,70,1,Z,ucgen=8000,carp=True)
blok(1.6,3.4,.70,.76,26.6,27.5,SAC,Z,.01); [blok(x,x+.06,0,.7,z,z+.06,SAC,Z,.006,False) for x in(1.65,3.29) for z in(26.65,27.39)]; kutu(1.6,3.4,0,.76,26.6,27.5)
esya('power_box_01',4.44,1.25,27.9,-90,1.25,Z,ucgen=6000); boru([(4.42,1.88,27.9),(4.42,3.3,27.9),(4.42,3.3,32.9)],.03,SAC,Z,8); boru([(4.42,1.25,28.0),(4.42,.1,28.0),(4.42,.1,32.9)],.025,SIYAH,Z,8)
for z in(27.9,30.9): esya('mounted_fluorescent_lights',0,3.12,z,0,1.3,Z,parca=('lights_a',),ucgen=1500); yuzey([(-.62,3.115,z-.05),(-.62,3.115,z+.05),(.62,3.115,z+.05),(.62,3.115,z-.05)],LS,Z)['mimari']=0; lamba('sabit',0,3.06,z,30 if z<30 else 16,SOGUK,aci=165,r=.3)
# ============ 3. TURBIN SALONU  x -10..10  z 33.6..65.6  h 11
Z='salon'; X=10.;A=33.6;B_=65.6;H=11.; HX,H0,H1,D=5.5,40.,60.,-.45
duvar_delikli(A,1,DUVAR,Z,-X,X,H,[S_KAPI,PENCERE],0); CIKIS=(-1.4,1.4,0,3.0); duvar_delikli(B_,-1,DUVAR,Z,-X,X,H,[CIKIS],1.2)
for y0,y1,m,k in((0,2.7,BOYA,1),(2.7,H,DUVAR,3)): yuzey([(-X,y0,A),(-X,y0,B_),(-X,y1,B_),(-X,y1,A)],m,Z,12,k); yuzey([(X,y0,B_),(X,y0,A),(X,y1,A),(X,y1,B_)],m,Z,12,k)
for s_ in(-1,1): blok(s_*9.97,s_*10,2.68,2.74,A,B_,PAS,Z,.004,False)
yuzey([(-X,H,B_),(X,H,B_),(X,H,A),(-X,H,A)],KALIP,Z,8,12)
for q in((-X,X,A,H0),(-X,X,H1,B_),(-X,-HX,H0,H1),(HX,X,H0,H1)): yuzey([(q[0],0,q[2]),(q[1],0,q[2]),(q[1],0,q[3]),(q[0],0,q[3])],ZEMIN,Z,max(1,int((q[1]-q[0])/2)),max(1,int((q[3]-q[2])/2)))
for i in range(3):   # havuza inen basamaklar
    y0,y1=-.15*i,-.15*(i+1); e=.32*i; f=e+.32; xi,xo,za,zb=HX-e,HX-f,H0+e,H1-e
    yuzey([(-xi,y1,za),(-xi,y1,zb),(-xi,y0,zb),(-xi,y0,za)],KALIP,Z,8,1); yuzey([(xi,y1,zb),(xi,y1,za),(xi,y0,za),(xi,y0,zb)],KALIP,Z,8,1); yuzey([(xi,y1,za),(-xi,y1,za),(-xi,y0,za),(xi,y0,za)],KALIP,Z,4,1); yuzey([(-xi,y1,zb),(xi,y1,zb),(xi,y0,zb),(-xi,y0,zb)],KALIP,Z,4,1)
    if i<2:
        for q in((-xi,xi,za,za+.32),(-xi,xi,zb-.32,zb),(-xi,-xo,za+.32,zb-.32),(xo,xi,za+.32,zb-.32)): yuzey([(q[0],y1,q[2]),(q[1],y1,q[2]),(q[1],y1,q[3]),(q[0],y1,q[3])],ZEMIN,Z,max(1,int((q[1]-q[0])/2)),max(1,int((q[3]-q[2])/2)))
xi=HX-.64; yuzey([(-xi,D,H0+.64),(xi,D,H0+.64),(xi,D,H1-.64),(-xi,D,H1-.64)],ZEMIN,Z,6,12)
kutu(-X-.5,-X,-1,H,A,B_); kutu(X,X+.5,-1,H,A,B_); kutu(-X,1.5,-1,H,33.6,33.61); kutu(3.5,X,-1,H,33.,33.6); kutu(-X,-1.4,-1,H,B_,B_+.5); kutu(1.4,X,-1,H,B_,B_+.5)
for no,zt in enumerate((44.5,50.,55.5)):   # turbin-jenerator (atolye/turbin.py)
    silindir(0,D,.10,zt,1.95,1.95,KALIP,Z,48); SIL.extend([[0,zt,1.62,.10,1.55],[0,zt,1.79,1.52,1.63],[0,zt,1.45,1.63,2.05],[0,zt,.72,2.05,2.76]])
    esya('turbin',0,.10,zt,(25,-8,62)[no],1,Z); kutu(1.5,2.5,-.5,.95,zt-.18,zt+.18)
    boru([(1.45,.8,zt),(2.35,.8,zt),(2.35,-.5,zt)],.16,PAS,Z,16); [boru([(x,.8,zt),(x+.05,.8,zt)],.225,PAS,Z,20) for x in(1.66,1.73,1.98)]; boru([(2.35,.42,zt),(2.35,.47,zt)],.225,PAS,Z,20); boru([(2.35,.34,zt),(2.35,.39,zt)],.225,PAS,Z,20)
    # guverte korkulugu: bir yani kirik ve egik
    n=14; Q=lambda k,y,r=1.70:(r*math.cos(k*2*math.pi/n+.2),y,zt+r*math.sin(k*2*math.pi/n+.2))
    for k in range(n):
        if (k+no*5)%n in(3,4): continue
        eg=.16 if (k+no*5)%n in(2,5) else 0; boru([Q(k,1.60),Q(k,2.42-eg*.4,1.70+eg)],.017,SARI,Z,6)['mimari']=0
        if (k+no*5)%n!=2:
            e2=.16 if (k+1+no*5)%n in(2,5) else 0; [boru([Q(k,h-eg*.4,1.70+eg*w),Q(k+.5,h-(eg+e2)*.2,1.745+(eg+e2)*w/2),Q(k+1,h-e2*.4,1.70+e2*w)],.017,SARI,Z,6,.3).__setitem__('mimari',0) for h,w in((2.42,1),(2.02,.5))]
    boru([(-.3,2.7,zt),(-.3,3.4,zt),(-.3,3.4,zt+1.6),(-.3,8.2,zt+1.6)],.05,SAC,Z,8)
    [kablo((.2*k,2.7,zt+.1),(3.5*k,8.1,zt+2.0),.5,Z,.026,12) for k in(-1,1)]
for i in range(6):      # kolonlar ve vinc kirisi
    z=36.6+i*5.3
    for s in(-1,1): blok(s*9.35,s*10,0,H,z-.35,z+.35,KALIP,Z,.03); blok(s*8.85,s*9.4,7.5,8.0,z-.25,z+.25,KALIP,Z,.02,False)
    blok(-X,X,H-.7,H,z-.22,z+.22,KALIP,Z,.02,False)
for s in(-1,1):
    for y0,y1,w in((8.0,8.05,.17),(8.05,8.42,.02),(8.42,8.47,.17)): blok(s*9.1-w,s*9.1+w,y0,y1,A,B_,SAC,Z,.004,False)
    boru([(s*9.75,3.3,A),(s*9.75,3.3,B_)],.13,PAS,Z,14); boru([(s*9.78,3.75,A),(s*9.78,3.75,B_)],.07,YESIL,Z,10); boru([(s*9.75,3.3,47.5),(s*9.5,3.3,47.5),(s*9.5,-.1,47.5)],.10,PAS,Z,12)
esya('overhead_crane',0,7.2,52.6,0,1.46,Z,parca=('overhead_crane','winch'),ucgen=26000)
P=[('-',-9.25,42.0,90),('-',9.25,50.0,-90),('-',-9.25,58.0,90)]
for i,(_,x,z,yaw) in enumerate(P):
    s=1 if x<0 else -1; esya('utility_box_02',x-s*.25,0,z,yaw,1.25,Z,carp=True); nokta(f'salter{i+1}',x+s*.62,1.25,z,yaw); boru([(x-s*.3,1.4,z-.3),(x-s*.3,3.7,z-.3)],.05,SAC,Z,8); blok(x+s*.02,x+s*.9,.0,.012,z-1.0,z+1.0,BAKLAVA,Z,.004,False)
    [kablo((x+s*(.1+.1*k),.05,z+.4),(x+s*(4.6+.3*k),-.42,z+1.5-.5*k),-.02,Z,.022,7) for k in range(3)]
for q in((-7.9,36.0,20),(7.6,36.4,-30),(7.8,63.2,10),(-8.0,62.8,60)):
    esya('barrel_03' if q[0]<0 else 'Barrel_01',q[0],0,q[1],q[2],1,Z,ucgen=2000,carp=True); esya('barrel_03',q[0]+.75,0,q[1]+.25,q[2]*3,1,Z,carp=True)
esya('drill_press_01',8.7,0,38.6,-90,1.5,Z,ucgen=9000,carp=True); esya('utility_box_01',-8.9,0,49.8,90,1.2,Z,carp=True); esya('portable_generator',8.3,0,57.5,-60,1.2,Z,ucgen=8000,carp=True); esya('rusted_wheel_rim_01',6.4,0,45.2,20,1,Z,ucgen=3000); esya('metal_toolbox',-6.6,0,54.0,30,1,Z,ucgen=4000); esya('hanging_industrial_lamp',-6.8,0,46.6,40,1,Z,ucgen=3000,pitch=0)
for i in range(3): o=blok(-8.6+i*.05,-7.0,.0+i*.09,.08+i*.09,51.6+i*.2,54.8,SAC,Z,.008,i==0)
for zp in(46.8,53.4): esya('modular_industrial_pipes_01',8.9,3.9,zp,-90,1,Z,parca=('pipe01',),ucgen=1500)
for i in range(70):
    s=rng.uniform(.03,.16); x=rng.choice([-1,1])*rng.uniform(5.9,9.3); z=rng.uniform(34.5,65); o=blok(x,x+s*1.6,-.01,s*.8,z,z+s*1.3,KAYA,Z,s*.28,False); o.data.transform(Matrix.Translation(b(x,0,z))@Matrix.Rotation(rng.uniform(0,6),4,'Z')@Matrix.Translation(-Vector(b(x,0,z)))); o['mimari']=0
for x in(-4.6,4.6):
    for z in(39.2,47.3,55.4,63.0): esya('hanging_industrial_lamp',x,6.55,z,0,1.9,Z,ucgen=2600); ampul('ana',x,6.72,z,.20,LA,Z,.6); lamba('ana',x,6.5,z,900,SICAK,aci=128,r=.22)
for x,z in((-9.55,39.2),(9.55,44.6),(-9.55,55.2),(9.55,60.6),(0,65.3),(-6,33.9)):
    yn=(1,0,0) if x<-9 else (-1,0,0) if x>9 else (0,0,-1) if z>60 else (0,0,1); esya('security_light',x+yn[0]*.2,4.05,z+yn[2]*.2,{(1,0,0):90,(-1,0,0):-90,(0,0,-1):180,(0,0,1):0}[yn],1,Z,ucgen=1500); ampul('acil',x+yn[0]*.2,4.12,z+yn[2]*.2,.10,LK,Z); lamba('acil',x+yn[0]*.45,4.1,z+yn[2]*.45,105,KIRMIZI,'POINT',r=.1)
for x,z,e in((-5.5,43.,420),(4.8,53.5,520),(-2,61.5,260)):   # catidaki kirik havalandirmalardan gece isigi
    blok(x-.8,x+.8,H-.02,H+.01,z-.6,z+.6,LS,Z,0,False)['mimari']=0; lamba('sabit',x,H-.1,z,e,(.42,.62,1),aci=38,r=.5)
esya('rollershutter_door',0,0,B_+1.12,180,1.22,Z,parca=('rollershutter_door',),ucgen=900); kutu(-1.4,1.4,0,3,B_+.95,B_+1.4)
# ============ noktalar
for n,v in dict(baslangic=(0,0,1.4,0),tabanca=(2.3,.77,27.05,0),mermi1=(2.95,.77,27.1,0),mermi2=(-4.05,.98,27.3,0),sigorta=(-1.7,.83,32.05,0),ilk1=(3.0,.77,26.8,0),sigorta_kutu=(4.2,1.55,27.9,90),oda_kapi=(2.5,0,33.3,0),cikis=(0,0,65.0,0),dev_pencere0=(-8,0,37.5,90),dev_pencere1=(8,0,37.5,90),dev_giris=(0,-.45,60.5,180),mermi3=(-8.3,0,45.0,0),mermi4=(8.2,0,55.0,0),mermi5=(7.4,0,40.4,0),mermi6=(-7.6,0,61.2,0),ilk2=(8.9,0,47.0,0),ilk3=(-8.7,0,60.2,0),salon_girisi=(2.5,0,35.2,0),vinc=(0,8.6,52.6,0)).items(): nokta(n,*v)
json.dump(dict(kutu=[[round(float(v),4) for v in k] for k in KUTU],silindir=[[round(float(v),4) for v in k] for k in SIL],isik=[[i[0],*[round(float(v),4) for v in i[1:]]] for i in ISIK],nokta=NOKTA,havuz=[HX,H0,H1,D,-.18]),open(CJ,'w'))
tr={}
for o in bpy.data.objects:
    if o.type=='MESH' and o.name in C.objects: tr[o['bolge']]=tr.get(o['bolge'],0)+sum(len(p.vertices)-2 for p in o.data.polygons)
print('UCGEN',tr,'nesne',len(C.objects),'malzeme',len({m.name for o in C.objects if o.type=='MESH' for m in o.data.materials}),'carpisma',len(KUTU),len(SIL)); bpy.ops.wm.save_as_mainfile(filepath=OUT)
