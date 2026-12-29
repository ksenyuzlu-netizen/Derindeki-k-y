"""Birinci sahis elleri: eldiven + tulum kolu. Sag el tabancayi, sol el fener sapini kavrar.
python el.py <calisma klasoru> <Resources>   -> Model/el_sag, el_sol ; Doku/el_{r,n,a}"""
import bpy, sys, os, math, numpy as np
from scipy import ndimage as nd
from skimage.measure import marching_cubes
from PIL import Image
import bicim
W,OUT=sys.argv[1:3]; H=.00135; os.makedirs(W,exist_ok=True); rng=np.random.default_rng(4)
ZH=.1020   # fener sapinin yuksekligi
EL=dict(
 sag=dict(lo=(-.40,-.13,-.20),hi=(.09,.07,.09),
  par=[([(-.010,-.040,.020),(.032,-.031,.024),(.052,-.014,.0245),(.055,.004,.0245)],(.0112,.0105,.0098,.0090)),
       ([(-.012,-.042,-.003),(.029,-.035,-.007),(.037,.003,-.0085),(.014,.0285,-.009)],(.0120,.0114,.0108,.0098)),
       ([(-.016,-.041,-.024),(.024,-.034,-.0285),(.032,.003,-.0295),(.010,.0280,-.030)],(.0116,.0110,.0104,.0095)),
       ([(-.021,-.038,-.043),(.014,-.032,-.0490),(.022,.001,-.0500),(.004,.0245,-.050)],(.0106,.0100,.0094,.0087)),
       ([(-.052,-.012,.000),(-.044,.018,.027),(-.012,.0305,.037),(.024,.0300,.0405)],(.0165,.0135,.0118,.0100))],
  bilek=(-.092,-.020,-.034),r=.0265,avuc=[((-.050,-.020,-.014),.021),((-.045,.002,-.012),.0175),((-.040,-.030,-.030),.017)],kol=[(-.165,-.030,-.062),(-.39,-.055,-.150)]),
 sol=dict(lo=(-.05,-.09,-.10),hi=(.25,.42,.18),
  par=[([(.031,-.034,ZH+.010),(.010,-.037,ZH+.0300),(-.0215,-.036,ZH+.0190),(-.0200,-.034,ZH-.012)],(.0112,.0106,.0099,.0090)),
       ([(.033,-.010,ZH+.012),(.011,-.012,ZH+.0320),(-.0230,-.012,ZH+.0200),(-.0205,-.011,ZH-.013)],(.0120,.0113,.0106,.0096)),
       ([(.034,.013,ZH+.009),(.011,.011,ZH+.0300),(-.0220,.011,ZH+.0185),(-.0195,.011,ZH-.012)],(.0116,.0109,.0102,.0093)),
       ([(.035,.034,ZH+.004),(.013,.033,ZH+.0265),(-.0195,.032,ZH+.0160),(-.0170,.031,ZH-.010)],(.0106,.0099,.0092,.0085)),
       ([(.058,.030,ZH-.020),(.040,-.012,ZH-.021),(.020,-.044,ZH-.018),(-.002,-.056,ZH-.0145)],(.0165,.0135,.0116,.0098))],
  bilek=(.078,.078,ZH-.036),r=.0265,avuc=[((.052,.030,ZH-.008),.021),((.046,.005,ZH-.012),.0165),((.048,.040,ZH+.000),.0165)],kol=[(.105,.155,ZH-.072),(.185,.385,ZH-.165)]))
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def gurultu(s,sig,t=1): 
    n=nd.gaussian_filter(np.random.default_rng(t).standard_normal(s).astype(np.float32),sig); return n/n.std()
def yont(e):
    lo=np.array(e['lo']);n=np.ceil((np.array(e['hi'])-lo)/H).astype(int); X,Y,Z=[a.astype(np.float32) for a in np.meshgrid(*[lo[i]+np.arange(n[i])*H for i in range(3)],indexing='ij',sparse=True)]
    def kap(a,b,ra,rb):
        a,b=np.array(a),np.array(b); d=b-a; L2=d@d; t=np.clip(((X-a[0])*d[0]+(Y-a[1])*d[1]+(Z-a[2])*d[2])/L2,0,1); return np.sqrt((X-a[0]-d[0]*t)**2+(Y-a[1]-d[1]*t)**2+(Z-a[2]-d[2]*t)**2)-(ra+(rb-ra)*t),t
    D=np.full(tuple(n),9.,np.float32); bil=np.array(e['bilek'])
    for i,(p,r) in enumerate(e['par']):
        f=np.full(tuple(n),9.,np.float32)
        for a,b,ra,rb in zip(p,p[1:],r,r[1:]): q,t=kap(a,b,ra,rb); f=smin(f,q,.004)
        for a,ra in zip(p[1:3],r[1:3]):   # bogum kabartisi ve kirisiklari
            u=np.sqrt((X-a[0])**2+(Y-a[1])**2+(Z-a[2])**2); f=smin(f,u-ra*1.05,.005); f+=.00055*np.cos(u*1500)*np.exp(-(u/.012)**2)
        if i<4: D=smin(D,f,.0035)        # parmaklar birbirinden ayri kalsin
        else: D=smin(D,f,.007)
        m,_=kap(bil,p[0],e['r']*.62,r[0]*1.18); D=smin(D,m,.010)
    for c,r in e['avuc']: D=smin(D,np.sqrt((X-c[0])**2+(Y-c[1])**2+(Z-c[2])**2)-r,.014)
    k0,k1=[np.array(k) for k in e['kol']]; q,t=kap(bil,k0,e['r'],e['r']*1.16); q+=.0011*np.cos(t*34)*(t>.15)*(t<.95); D=smin(D,q,.012)
    s=D.shape; D+=.00055*gurultu(s,(5,5,5),1)+.00022*gurultu(s,(1.6,1.6,1.6),2)
    # manset seridi
    dv=(k0-bil)/np.linalg.norm(k0-bil); al=(X-k0[0])*dv[0]+(Y-k0[1])*dv[1]+(Z-k0[2])*dv[2]; q,_=kap(k0-dv*.012,k0+dv*.004,e['r']*1.24,e['r']*1.30); D=smin(D,q,.003)
    # tulum kolu: bol kumas, enine katlar
    q,t=kap(k0-dv*.004,k1,.041,.060); kv=(k1-k0)/np.linalg.norm(k1-k0); u=(X-k0[0])*kv[0]+(Y-k0[1])*kv[1]+(Z-k0[2])*kv[2]; g=gurultu(s,(9,9,9),3); g2=gurultu(s,(16,16,16),5); q+=.0030*np.sin(u*150+g*1.6+g2*2.)*np.exp(-u*3.2)+.0022*g2+.0005*g; ag=np.maximum(q,-(u+.002)); ag=np.maximum(ag,u-(np.linalg.norm(k1-k0)-.01)); KD=ag
    return np.minimum(D,KD),KD-D,lo
def agla(ad,e):
    F,kol,lo=yont(e); F=np.pad(F,1,constant_values=.05); kol=np.pad(kol,1,mode='edge'); v,f,_,_=marching_cubes(F,0.); lab=None
    kl=nd.map_coordinates(kol,v.T,order=1)<0; b=nd.gaussian_filter(F,3.5); cav=nd.map_coordinates(b,v.T,order=1); cav2=nd.map_coordinates(nd.gaussian_filter(F,8),v.T,order=1)   # +: cikinti, -: girinti
    P=v*H+lo-H; g=np.array(np.gradient(F)); N=np.stack([nd.map_coordinates(g[i],v.T,order=1) for i in range(3)],1); hac=np.einsum('ij,ij->i',P[f[:,0]],np.cross(P[f[:,1]],P[f[:,2]])).sum(); f=f if hac>0 else f[:,::-1]
    n1=lambda s,t:nd.map_coordinates(gurultu(F.shape,(s,s,s),t),v.T,order=1)
    a,c=n1(3,11),n1(9,12); t=n1(1.1,13); asin=np.clip(cav*900-.25+a*.25,0,1); der=np.clip(-cav*1100+.1,0,1)
    R=np.zeros((len(P),3)); 
    R[:]=np.array([.060,.041,.028])*(1+.22*c+.12*t)[:,None]; R=R*(1-asin[:,None]*.75)+np.array([.150,.112,.080])*asin[:,None]*.75; R*=(1-.72*der)[:,None]   # deri eldiven
    K=np.array([.040,.050,.060])*(1+.18*c+.16*t)[:,None]; K*=(1-.55*np.clip(-cav2*300,0,1))[:,None]; ky=np.clip(c-.9,0,1)[:,None]; K=K*(1-ky*.7)+np.array([.018,.015,.012])*ky*.7
    R=np.where(kl[:,None],K,R); R=np.clip(R,0,1); pz=np.where(kl,.90,.58-.16*asin+.10*a); ao=np.clip(1-1.25*np.clip(-cav2*260,0,.75),.2,1); print(ad,'kose',len(P),'ucgen',len(f),'kol payi',kl.mean().round(2)); return P,f,R,np.stack([ao,np.clip(pz,.2,1),np.zeros(len(P))],1)
def ana():
    bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; C=S.collection; YU=[];AL=[]
    for ad in('sag','sol'):
        P,f,R,A=agla(ad,EL[ad]); me=bpy.data.meshes.new(ad+'_y'); me.from_pydata(P.tolist(),[],f.tolist()); o=bpy.data.objects.new(ad+'_y',me); C.objects.link(o); me.polygons.foreach_set('use_smooth',[True]*len(f))
        for n,V in(('R',R),('A',A)): at=me.color_attributes.new(n,'FLOAT_COLOR','POINT'); at.data.foreach_set('color',np.concatenate([V,np.ones((len(V),1))],1).astype(np.float32).ravel())
        lo=o.copy(); lo.data=me.copy(); lo.name=ad; C.objects.link(lo); [lo.data.color_attributes.remove(q) for q in list(lo.data.color_attributes)]; bpy.ops.object.select_all(action='DESELECT'); lo.select_set(True); bpy.context.view_layer.objects.active=lo; m=lo.modifiers.new('d','DECIMATE'); m.ratio=8500/len(f); bpy.ops.object.modifier_apply(modifier='d'); YU.append(o); AL.append(lo)
        if ad=='sol': o.location.z+=2; lo.location.z+=2; bpy.context.view_layer.update()
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in AL]; bpy.context.view_layer.objects.active=AL[0]; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(62),island_margin=.004); bpy.ops.object.mode_set(mode='OBJECT')
    m=bpy.data.materials.new('y'); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); at=t.nodes.new('ShaderNodeAttribute'); em=t.nodes.new('ShaderNodeEmission'); mo=t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(at.outputs[0],em.inputs[0]); t.links.new(em.outputs[0],mo.inputs[0]); [o.data.materials.append(m) for o in YU]
    mb=bpy.data.materials.new('a'); mb.use_nodes=True; ti=mb.node_tree.nodes.new('ShaderNodeTexImage'); mb.node_tree.nodes.active=ti; [o.data.materials.append(mb) for o in AL]
    S.render.engine='CYCLES'; S.cycles.samples=4; b=S.render.bake; b.use_selected_to_active=True; b.cage_extrusion=.004; b.max_ray_distance=.010; b.margin=8; B=1024; res={}
    for ad,tip,at_ in(('r','EMIT','R'),('a','EMIT','A'),('n','NORMAL',None)):
        im=bpy.data.images.new(ad,B,B,float_buffer=True); im.colorspace_settings.name='Non-Color'; ti.image=im
        if at_: at.attribute_name=at_
        for i,(y,l) in enumerate(zip(YU,AL)): bpy.ops.object.select_all(action='DESELECT'); y.select_set(True); l.select_set(True); bpy.context.view_layer.objects.active=l; b.use_clear=i==0; bpy.ops.object.bake(type=tip,use_clear=i==0)
        p=np.empty(B*B*4,np.float32); im.pixels.foreach_get(p); res[ad]=p.reshape(B,B,4)[::-1,:,:3]
    # ince deri/kumas dokusu normale eklenir
    g=nd.gaussian_filter(rng.standard_normal((B,B)),1.1,mode='wrap'); g=g/g.std(); gy,gx=np.gradient(g); n=res['n']*2-1; n[:,:,0]-=gx*.10; n[:,:,1]+=gy*.10; n/=np.linalg.norm(n,axis=2)[:,:,None]+1e-6
    sr=np.clip(res['r'],0,1)*(1+.10*g[:,:,None]); sr=np.clip(sr,0,1); sr=np.where(sr<.0031308,sr*12.92,1.055*sr**(1/2.4)-.055)
    for k,a in(('r',sr),('n',n*.5+.5),('a',res['a'])): Image.fromarray((np.clip(a,0,1)*255).round().astype(np.uint8)).save(f'{OUT}/Doku/el_{k}.jpg',quality=94,subsampling=0)
    for l,ad in zip(AL,('sag','sol')): l.location.z=0; l.data.polygons.foreach_set('use_smooth',[True]*len(l.data.polygons)); d=bicim.ayikla(l); print(ad,bicim.yaz(f'{OUT}/Model/el_{ad}.bytes',d))
    [bpy.data.objects.remove(o) for o in YU]; bpy.ops.wm.save_as_mainfile(filepath=f'{W}/el.blend'); print('EL TAMAM')
ana()
