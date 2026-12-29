"""Yaratigi birlestirir: dusuk ayrintili govde + levhalar + kablolar + maske + cekirdek, dokulari pisirir, iskelet ve agirliklari kurar.
python yaratik.py <govde.npz> <indirilen_kaynaklar> <cikis_klasoru>"""
import bpy, sys, os, math, numpy as np
from mathutils import Vector, Matrix
from scipy.spatial import cKDTree
sys.path.insert(0,os.path.dirname(__file__)); from yaratik_govde import J
SRC,DL,OUT=sys.argv[1:4]; os.makedirs(OUT,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; C=S.collection
TASLAK=bool(os.environ.get('TASLAK')); rng=np.random.default_rng(4)
def act(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
def mesh(n,V,F):
    m=bpy.data.meshes.new(n); m.from_pydata([tuple(v) for v in V],[],[tuple(f) for f in F]); m.update(); o=bpy.data.objects.new(n,m); C.objects.link(o); m.polygons.foreach_set('use_smooth',[True]*len(m.polygons)); return o
def co(o): a=np.empty(len(o.data.vertices)*3,np.float32); o.data.vertices.foreach_get('co',a); return a.reshape(-1,3)
def nor(o): a=np.empty(len(o.data.vertices)*3,np.float32); o.data.vertices.foreach_get('normal',a); return a.reshape(-1,3)

# ---------- malzemeler
def nt(name):
    m=bpy.data.materials.new(name); m.use_nodes=True; t=m.node_tree; return m,t,t.nodes['Principled BSDF']
def tex(t,file,scale,data=False):
    im=bpy.data.images.load(f'{DL}/tex/{file}.jpg',check_existing=True); im.colorspace_settings.name='Non-Color' if data else 'sRGB'
    c=t.nodes.new('ShaderNodeTexCoord'); mp=t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(scale,)*3
    n=t.nodes.new('ShaderNodeTexImage'); n.image=im; n.projection='BOX'; n.projection_blend=.3
    t.links.new(c.outputs['Object'],mp.inputs[0]); t.links.new(mp.outputs[0],n.inputs[0]); return n
def noise(t,scale,detail=8,rough=.6):
    c=t.nodes.new('ShaderNodeTexCoord'); n=t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=detail; n.inputs['Roughness'].default_value=rough
    t.links.new(c.outputs['Object'],n.inputs['Vector']); return n.outputs[0]
def ramp(t,src,stops):
    r=t.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements
    while len(e)<len(stops): e.new(.5)
    for x,(p,c) in zip(e,stops): x.position=p; x.color=(*c,1) if len(c)==3 else c
    t.links.new(src,r.inputs[0]); return r.outputs[0]
def mix(t,f,a,b,mode='MIX'):
    m=t.nodes.new('ShaderNodeMix'); m.data_type='RGBA'; m.blend_type=mode
    for s,v in((m.inputs[0],f),(m.inputs[6],a),(m.inputs[7],b)):
        if hasattr(v,'links'): t.links.new(v,s)
        else: s.default_value=v
    return m.outputs[2]
g=lambda v:(v,v,v)
def flesh():
    m,t,b=nt('et'); at=t.nodes.new('ShaderNodeAttribute'); at.attribute_name='oyuk'
    base=ramp(t,noise(t,7),[(.28,(.022,.016,.014)),(.45,(.075,.040,.030)),(.60,(.135,.085,.062)),(.78,(.20,.165,.135))])
    rust=ramp(t,noise(t,16,10,.7),[(.50,g(0)),(.62,g(1))]); base=mix(t,rust,base,(.17,.052,.014,1))
    pale=ramp(t,noise(t,3.1,4),[(.52,g(0)),(.66,g(.55))]); base=mix(t,pale,base,(.27,.23,.19,1))
    col=mix(t,1.0,base,ramp(t,at.outputs['Fac'],[(.25,(.10,.07,.06)),(.52,(.85,.85,.85)),(.8,(1.7,1.6,1.5))]),'MULTIPLY')
    t.links.new(col,b.inputs['Base Color']); t.links.new(ramp(t,noise(t,11,8),[(.35,g(.20)),(.65,g(.62))]),b.inputs['Roughness'])
    bp=t.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.55; bp.inputs['Distance'].default_value=.012
    t.links.new(noise(t,60,10,.65),bp.inputs['Height']); t.links.new(bp.outputs[0],b.inputs['Normal']); return m
def plate_mat():
    m,t,b=nt('levha'); d=tex(t,'rusty_metal_04_diff',1.3); a=tex(t,'rusty_metal_04_arm',1.3,True); n=tex(t,'rusty_metal_04_nor',1.3,True)
    t.links.new(mix(t,1.0,d.outputs[0],ramp(t,noise(t,5),[(.3,g(.25)),(.7,g(.9))]),'MULTIPLY'),b.inputs['Base Color'])
    sp=t.nodes.new('ShaderNodeSeparateColor'); t.links.new(a.outputs[0],sp.inputs[0]); t.links.new(sp.outputs[1],b.inputs['Roughness']); b.inputs['Metallic'].default_value=.0
    bp=t.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.5; bp.inputs['Distance'].default_value=.01; t.links.new(d.outputs[0],bp.inputs['Height']); t.links.new(bp.outputs[0],b.inputs['Normal']); return m
def rubber():
    m,t,b=nt('kablo'); t.links.new(ramp(t,noise(t,22),[(.4,(.008,.008,.009)),(.62,(.03,.027,.024)),(.75,(.12,.045,.018))]),b.inputs['Base Color']); b.inputs['Roughness'].default_value=.38; return m
M_FLESH,M_PLATE,M_CABLE=flesh(),plate_mat(),rubber()

# ---------- govde
z=np.load(SRC); hi=mesh('hi',z['V'],z['F']); hi.data.materials.append(M_FLESH)
hv=co(hi).copy(); hn=nor(hi).copy(); tr=cKDTree(hv)                         # oyukluk: komsularin yuzeye gore konumu
_,ix=tr.query(hv[:, :]+0,k=24,distance_upper_bound=.05); ix[ix==len(hv)]=0
cav=((hv[ix]-hv[:,None])*hn[:,None]).sum(2).mean(1); cav=np.clip(.5-cav*75,0,1)
hi.data.attributes.new('oyuk','FLOAT','POINT').data.foreach_set('value',cav.astype(np.float32))
lo=hi.copy(); lo.data=hi.data.copy(); lo.name='Govde'; C.objects.link(lo); lo.data.materials.clear()
act(lo); md=lo.modifiers.new('d','DECIMATE'); md.ratio=13000/len(lo.data.polygons); bpy.ops.object.modifier_apply(modifier='d')
lv=co(lo); ln=nor(lo); LF=np.array([p.vertices[:] for p in lo.data.polygons]); lt=cKDTree(lv)

# ---------- levhalar: govdeye civatali egri saclar
parts=[]
def plate(c,r,dirn,off=.03,sq=(1,1,1)):
    c=np.array(c,float); dirn=np.array(dirn,float); dirn/=np.linalg.norm(dirn); c=lv[lt.query(c+dirn*.22)[1]]; cen=lv[LF].mean(1); q=(cen-c)/np.array(sq); d=np.linalg.norm(q,axis=1)
    ang=np.arctan2(q[:,2],q[:,0]+q[:,1]); lim=r*(1+.16*np.sign(np.sin(ang*2.5+c[0]*7))+.10*np.sin(ang*7+c[2]*5))
    keep=(d<lim)&((ln[LF].mean(1)@dirn)>.15); f=LF[keep]
    if len(f)<6: print('levha bos',c); return
    u,inv=np.unique(f,return_inverse=True); f=inv.reshape(-1,3); v=lv[u].copy(); n=ln[u].copy()
    adj=[set() for _ in u]
    for a,b,e in f: adj[a]|={b,e}; adj[b]|={a,e}; adj[e]|={a,b}
    for _ in range(9): v=np.array([.4*v[i]+.6*v[list(s)].mean(0) for i,s in enumerate(adj)]); n=np.array([n[i]+n[list(s)].sum(0) for i,s in enumerate(adj)]); n/=np.linalg.norm(n,axis=1)[:,None]
    o=mesh('levha',v+n*off,f); o.data.materials.append(M_PLATE); act(o)
    for k,t_ in(('DECIMATE',dict(ratio=.55)),('SOLIDIFY',dict(thickness=.016,offset=1)),('BEVEL',dict(width=.004,segments=1,limit_method='ANGLE'))):
        x=o.modifiers.new('m',k); [setattr(x,a,b) for a,b in t_.items()]; bpy.ops.object.modifier_apply(modifier='m')
    parts.append(o)
plate((-.60,.02,2.40),.30,(-.5,-.3,1),.035); plate((-.78,-.08,1.98),.20,(-.6,-1,.1),.03,(1,1,1.3)); plate((-1.02,-.02,1.42),.24,(-1,-.6,0),.03,(1,1,1.5))
plate((.46,0,2.36),.17,(.6,-.2,1)); plate((.02,.30,2.05),.26,(0,1,.1),.04,(1.2,1,1.2)); plate((.30,-.14,.76),.13,(0,-1,.1)); plate((-.20,-.12,1.10),.17,(-.3,-1,0),.03,(1,1,1.3)); plate((.19,-.08,1.42),.14,(.4,-1,0))

# ---------- kablolar
def cable(pts,r,bev=3,res=5):
    cu=bpy.data.curves.new('k','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=bev-2; cu.resolution_u=res; cu.use_fill_caps=True
    sp=cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts)-1)
    for b,p in zip(sp.bezier_points,pts): b.co=p; b.handle_left_type=b.handle_right_type='AUTO'
    o=bpy.data.objects.new('kablo',cu); C.objects.link(o); act(o); bpy.ops.object.convert(target='MESH'); o=bpy.context.object; o.data.materials.clear(); o.data.materials.append(M_CABLE); o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); parts.append(o)
def hug(p,off):
    d,i=lt.query(p); return tuple(lv[i]+ln[i]*off)
def wrap(a,b,ra,rb,turns,r,n=13,ph=0.):
    a,b=np.array(a),np.array(b); d=(b-a)/np.linalg.norm(b-a); u=np.cross(d,[0,1,0]); u/=np.linalg.norm(u); v=np.cross(d,u)
    cable([hug(a+(b-a)*t+(u*math.cos(ph+t*turns*6.283)+v*math.sin(ph+t*turns*6.283))*(ra+(rb-ra)*t),r*.7) for t in np.linspace(0,1,n)],r)
wrap(J['armR'],J['handR'],.26,.18,2.3,.022); wrap(J['armR'],J['handR'],.26,.18,1.6,.015,ph=2.); wrap(J['armL'],J['handL'],.16,.08,2.0,.013)
wrap(J['spine'],J['chest'],.2,.3,.8,.020,ph=1.); wrap(J['hips'],J['chest'],.24,.3,1.1,.014,ph=4.); wrap(J['thighR'],J['footR'],.2,.1,1.4,.016); wrap(J['thighL'],J['shinL'],.2,.12,1.2,.013,ph=3.)
core=np.array([0,-.20,2.07])
for i,e in enumerate([(-.46,-.10,2.42),(.40,-.08,2.36),(-.30,-.13,1.86),(.28,-.12,1.90),(-.06,-.16,1.50),(.10,-.12,1.46)]):
    e=np.array(e); m=(core+e)/2+np.array([0,-.10,-.05*(i%2)]); d=(e-core)/np.linalg.norm(e-core); cable([core+d*.07,tuple(m),hug(e,.01),hug(e+d*.10,-.02)],.013+.005*(i%3==0))
for i in range(7):   # sirttan sarkan uzun kablolar
    x=-.34+i*.11; p=np.array(hug((x,.35,2.30-.05*(i%3)),0.)); cable([p,p+np.array([x*.25,.16,.06]),p+np.array([x*.4,.22,-.35]),p+np.array([x*.45+.03,.14,-.75-.12*(i%4)])],.012+.004*(i%2))
for i in range(5):   # sag bilekten kopuk uclar
    p=np.array(J['handR'])+np.array([.10*math.cos(i*1.25),.10*math.sin(i*1.25),.05]); cable([p,p+np.array([-.02,.05,-.16]),p+np.array([.04*math.cos(i),.06,-.34-.05*(i%3)])],.010)

# ---------- maske
bpy.ops.import_scene.gltf(filepath=f'{DL}/models/old_gas_mask/old_gas_mask.gltf'); mk=[o for o in bpy.context.selected_objects if o.type=='MESH'][0]; act(mk); mk.parent=None; bpy.ops.object.transform_apply(); mk.name='Maske'
v=co(mk); top=v[:,2].max(); head=v[v[:,2]>top-.27]; ctr=(head.min(0)+head.max(0))/2; front=v[(v[:,2]<top-.35)&(v[:,2]>top-.6)].mean(0)-ctr
print('maske on yonu',np.round(front,3),'boy',top-v[:,2].min()); yaw=math.atan2(front[1],front[0]); sc=1.42
v=(v-ctr)*sc; a=-math.pi/2-yaw; ca,sa=math.cos(a),math.sin(a); v=np.stack([v[:,0]*ca-v[:,1]*sa,v[:,0]*sa+v[:,1]*ca,v[:,2]],1)
hb=v[:,2]<-.20; t=np.clip((-.20-v[:,2])/1.15,0,1); v[:,1]+=np.where(hb,.15*np.sin(t*1.5),0); v[:,2]=np.where(hb,-.20+(v[:,2]+.20)*.80,v[:,2])
v[:,0]+=np.where(hb,.235*np.sin(np.clip(t*1.9,0,1)*math.pi/2),0); v[:,1]+=np.where(t>.55,.045,0)*np.clip((t-.55)/.2,0,1); v+=np.array([0,-.385,2.555]); mk.data.vertices.foreach_set('co',v.astype(np.float32).ravel()); mk.data.update()

# maskeyi yaslandir: dokusunu koyult, pas ve kir ekle
from PIL import Image
im=np.asarray(Image.open(f'{DL}/models/old_gas_mask/textures/old_gas_mask_diff_1k.jpg').convert('RGB')).astype(float)/255; rs=np.asarray(Image.open(f'{DL}/tex/rusty_metal_04_diff.jpg').convert('RGB').resize((1024,1024))).astype(float)/255
k=np.clip((.42-rs.mean(2))*4,0,1)[:,:,None]; im=(im*(1-.75*k)*.55+rs*k*.16); Image.fromarray((np.clip(im,0,1)*255).astype(np.uint8)).save(f'{OUT}/maske_renk.png')
for m in mk.data.materials:
    for n in m.node_tree.nodes:
        if n.type=='TEX_IMAGE' and '_diff' in n.image.name+n.image.filepath: n.image=bpy.data.images.load(f'{OUT}/maske_renk.png'); print('maske dokusu kirletildi')
# ---------- cekirdek: bakir sargi ve icindeki isik
cw=[]
m,t,b=nt('bakir'); b.inputs['Base Color'].default_value=(.42,.13,.045,1); b.inputs['Metallic'].default_value=.9; b.inputs['Roughness'].default_value=.38
for k in range(5):
    bpy.ops.mesh.primitive_torus_add(location=core+np.array([0,-.02-.018*k,0]),rotation=(math.pi/2,0,0),major_radius=.098-.007*k,minor_radius=.010,major_segments=26,minor_segments=6); o=bpy.context.object; o.data.materials.append(m); cw.append(o)
act(cw[0]); [o.select_set(True) for o in cw]; bpy.ops.object.join(); coil=bpy.context.object; coil.name='Sargi'; bpy.ops.object.shade_smooth(); bpy.ops.object.transform_apply()
m,t,b=nt('Cekirdek'); b.inputs['Emission Color'].default_value=(1,.36,.08,1); b.inputs['Emission Strength'].default_value=9
bpy.ops.mesh.primitive_uv_sphere_add(location=core,radius=.074,segments=20,ring_count=12); gl=bpy.context.object; gl.name='Cekirdek'; gl.scale=(1,.75,1); gl.data.materials.append(m); bpy.ops.object.shade_smooth(); bpy.ops.object.transform_apply()

# ---------- parcalari birlestir, UV ac
act(parts[0]); [o.select_set(True) for o in parts]; bpy.ops.object.join(); pr=bpy.context.object; pr.name='Parcalar'
for o in(lo,pr):
    act(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.003); bpy.ops.object.mode_set(mode='OBJECT')
print('ucgen: govde',len(lo.data.polygons),'parca',sum(len(p.vertices)-2 for p in pr.data.polygons),'maske',len(mk.data.polygons),'sargi',len(coil.data.polygons))

# ---------- pisirme
S.render.engine='CYCLES'; S.cycles.samples=6; S.render.bake.margin=6
def bake(o,src,size,name):
    res={}; mats=[]
    if src: m,t,_=nt('hedef'); o.data.materials.append(m); mats=[m]
    else: mats=list(o.data.materials)
    for kind,sam in(('DIFFUSE',4),('ROUGHNESS',4),('NORMAL',4),('AO',6 if TASLAK else 24)):
        im=bpy.data.images.new(name+kind,size,size,alpha=False); im.colorspace_settings.name='sRGB' if kind=='DIFFUSE' else 'Non-Color'
        for m in mats:
            t=m.node_tree; n=t.nodes.get('BK') or t.nodes.new('ShaderNodeTexImage'); n.name='BK'; n.image=im; t.nodes.active=n
        S.cycles.samples=sam; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); 
        if src: src.select_set(True)
        bpy.context.view_layer.objects.active=o
        kw=dict(type=kind,use_selected_to_active=bool(src),cage_extrusion=.035,max_ray_distance=.08)
        if kind=='DIFFUSE': kw['pass_filter']={'COLOR'}
        bpy.ops.object.bake(**kw); p=np.empty(size*size*4,np.float32); im.pixels.foreach_get(p); res[kind]=p.reshape(size,size,4)
    from PIL import Image
    sv=lambda a,n:Image.fromarray((np.clip(a[::-1],0,1)*255+.5).astype(np.uint8)).save(f'{OUT}/{name}_{n}.png')
    d=res['DIFFUSE'][:,:,:3]; sv(d,'renk')      # sRGB imajda pikseller zaten kodlanmis gelir
    sv(res['NORMAL'][:,:,:3],'normal'); sv(np.stack([res['AO'][:,:,0],res['ROUGHNESS'][:,:,0],np.zeros((size,size))],2),'arm')
hide=lambda b,*o:[setattr(x,'hide_render',b) for x in o]
hide(True,pr,mk,coil,gl); bake(lo,hi,1024 if TASLAK else 2048,'yaratik'); hide(True,hi,lo); hide(False,pr); bake(pr,None,512 if TASLAK else 1024,'parca'); hide(False,lo,mk,coil,gl)

# ---------- pisen dokularla son malzeme
def final(name,size=None):
    m,t,b=nt(name+'_son')
    def im(n,data):
        i=t.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(f'{OUT}/{name}_{n}.png'); i.image.colorspace_settings.name='Non-Color' if data else 'sRGB'; return i
    t.links.new(im('renk',0).outputs[0],b.inputs['Base Color']); s=t.nodes.new('ShaderNodeSeparateColor'); t.links.new(im('arm',1).outputs[0],s.inputs[0]); t.links.new(s.outputs[1],b.inputs['Roughness'])
    nm=t.nodes.new('ShaderNodeNormalMap'); t.links.new(im('normal',1).outputs[0],nm.inputs[1]); t.links.new(nm.outputs[0],b.inputs['Normal']); return m
for o,n in((lo,'yaratik'),(pr,'parca')): o.data.materials.clear(); o.data.materials.append(final(n))
bpy.data.objects.remove(hi)

# ---------- iskelet
arm=bpy.data.objects.new('Iskelet',bpy.data.armatures.new('Iskelet')); C.objects.link(arm); act(arm); bpy.ops.object.mode_set(mode='EDIT')
B=[('Kok',(0,.05,0),(0,.05,.3),None),('Kalca','hips','spine','Kok'),('Bel','spine','chest','Kalca'),('Gogus','chest',(0,-.02,2.30),'Bel'),('Boyun',(0,-.02,2.30),'neck','Gogus'),('Bas','neck','headT','Boyun')]
for s in'LR': B+=[('Omuz'+s,'clav'+s,'arm'+s,'Gogus'),('Kol'+s,'arm'+s,'fore'+s,'Omuz'+s),('Onkol'+s,'fore'+s,'hand'+s,'Kol'+s),('El'+s,'hand'+s,'tip'+s,'Onkol'+s),('Uyluk'+s,'thigh'+s,'shin'+s,'Kalca'),('Baldir'+s,'shin'+s,'foot'+s,'Uyluk'+s),('Ayak'+s,'foot'+s,'toe'+s,'Baldir'+s)]
P=lambda p:np.array(J[p] if isinstance(p,str) else p,float); seg={}
for n,a,b,p in B:
    e=arm.data.edit_bones.new(n); e.head=P(a); e.tail=P(b); e.roll=0
    if p: e.parent=arm.data.edit_bones[p]
    if n!='Kok': seg[n]=(P(a),P(b))
bpy.ops.object.mode_set(mode='OBJECT')
RAD=dict(Kalca=1.25,Bel=1.35,Gogus=1.6,OmuzL=.9,OmuzR=1.0,KolR=1.35,OnkolR=1.3,ElR=1.2)
def weights(o,fixed=None):
    v=co(o); names=list(seg); W=np.zeros((len(v),len(names)))
    if fixed is None:
        for i,n in enumerate(names):
            a,b=seg[n]; d=b-a; t=np.clip(((v-a)@d)/(d@d),0,1); q=np.linalg.norm(v-a-t[:,None]*d,axis=1)/RAD.get(n,1.); W[:,i]=1/(q+.012)**6
        for s,sg in(('L',1),('R',-1)):
            for n in('Kol','Onkol','El'): W[(v[:,0]*sg)<.24,names.index(n+s)]=0
            for n in('Uyluk','Baldir','Ayak'): W[(v[:,0]*sg)<-.03,names.index(n+s)]=0
    else: W=fixed(v,names)
    k=np.argsort(-W,1)[:,:4]; m=np.zeros_like(W); np.put_along_axis(m,k,np.take_along_axis(W,k,1),1); W=m/m.sum(1,keepdims=True)
    if fixed is None:                                       # komsularla yumusat
        ed=np.empty(len(o.data.edges)*2,int); o.data.edges.foreach_get('vertices',ed); ed=ed.reshape(-1,2)
        for _ in range(4):
            A=W.copy(); c=np.ones(len(v)); np.add.at(A,ed[:,0],W[ed[:,1]]); np.add.at(A,ed[:,1],W[ed[:,0]]); np.add.at(c,ed[:,0],1); np.add.at(c,ed[:,1],1); W=A/c[:,None]
    for i,n in enumerate(names):
        vg=o.vertex_groups.new(name=n)
        for q in np.nonzero(W[:,i]>.01)[0]: vg.add([int(q)],float(W[q,i]),'REPLACE')
    md=o.modifiers.new('Iskelet','ARMATURE'); md.object=arm; o.parent=arm
def maskw(v,n):
    W=np.zeros((len(v),len(n))); t=np.clip((2.32-v[:,2])/.75,0,1); W[:,n.index('Bas')]=(1-t)**1.5; W[:,n.index('Gogus')]=np.sin(t*math.pi)*.7; W[:,n.index('Bel')]=t**1.5; return W+1e-9
one=lambda b:(lambda v,n:np.eye(len(n))[[n.index(b)]*len(v)])
weights(lo); weights(pr); weights(mk,maskw); weights(coil,one('Gogus')); weights(gl,one('Gogus'))
bpy.ops.file.pack_all(); bpy.ops.wm.save_as_mainfile(filepath=f'{OUT}/yaratik.blend')
