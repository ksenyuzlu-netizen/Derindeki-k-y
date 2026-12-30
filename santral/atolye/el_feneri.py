"""Oyuncunun feneri: koseli basli sanayi el feneri (govde dik, bas +Z'ye bakar). turbin.py ile ayni yontem, 20 kat buyuk tasarlanir.
python el_feneri.py harita <klasor> | model <klasor> <Resources>"""
import sys, os, math, numpy as np
from PIL import Image
from scipy import ndimage as nd
import turbin as t
B=t.B; O=20.; GOVDE=[(0,-1.62),(.36,-1.62),(.42,-1.56),(.42,-1.34),(.375,-1.32),(.355,-1.28),(.355,.72),(.41,.76),(.41,.98),(.36,1.02),(.36,1.36),(.30,1.44),(0,1.46)]
BAS=[(0,-.50),(.30,-.50),(.36,-.44),(.36,.18),(.44,.26),(.56,.46),(.62,.52),(.62,.84),(.58,.88),(.53,.88),(.51,.74)]
BASY=1.12; p=t.p; BO,CE,KA,BA,KD,PI,KI=range(7)
def sec(n):
    t.PA.clear(); t.PALET[:]=[[.085,.088,.078],[.42,.41,.39],[.012,.012,.012],[.50,.25,.12],[.72,.68,.56],[.50,.36,.16],[.42,.035,.02]]
    if n=='g':
        t.kur(GOVDE,[.5,1,1,1,1,1.3,1,1,1,1,1,.5]); S=t.S
        for i in range(13): p('serit',0,S(5)+.12+i*.135,0,.075,.018,.010,BO)       # tutma halkalari
        for i in range(8): p('kutu',7.5+15*i,(S(2)+S(3))/2,.045,.17,.018,.008,BO)      # kapak tirtigi
        p('kutu',60,S(6)-.30+.16,.20,.30,.05,.012,PI,True); p('kutu',60,S(6)-.30+.16,.13,.20,.10,.02,KI,True)
        [p('civata',20+40*i,(S(7)+S(8))/2,.07,0,.026,.006,CE,True) for i in range(3)]; p('serit',0,(S(9)+S(10))/2,0,.05,.03,.01,PI)
    else:
        t.kur(BAS,[.6,1,1,1,1,1,1,1,1,1]); S=t.S
        for i in range(4): p('serit',0,S(3)-.52+i*.13,0,.055,.055,.010,BO,True)           # sogutma kanatlari
        for i in range(6): p('kutu',10+20*i,(S(6)+S(7))/2,.10,.20,.035,.012,BO,True)
        p('serit',0,S(7)-.03,0,.05,.012,.008,CE)
        [p('civata',30+60*i,(S(4)+S(5))/2,.06,0,.03,.006,CE) for i in range(2)]
def harita(D):
    for n in 'gb': sec(n); os.makedirs(f'{D}/{n}',exist_ok=True); t.harita(f'{D}/{n}')
    for k in('derinlik','renk0'): a=[Image.open(f'{D}/{n}/{k}.png').convert('RGB').resize((1024,512),Image.LANCZOS) for n in 'bg']; c=Image.new('RGB',(1024,1024)); c.paste(a[0],(0,0)); c.paste(a[1],(0,512)); c.save(f'{D}/{k}.png')
def model(D,OUT):
    import bpy, bmesh, bicim
    c=np.array(Image.open(D+'/boya.png').convert('RGB').resize((1024,1024))).astype(np.float32)/255; Z=[]
    for i,n in enumerate('bg'):
        sec(n); z=np.load(f'{D}/{n}/kabartma.npz'); H,Hi,K=(nd.zoom(z[k].astype(np.float32),(.25,.5),order=0 if k=='K' else 1) for k in('H','Hi','K')); K=K.round().astype(int); q=c[i*512:i*512+512]; s=t.TS(1-(np.arange(512)+.5)/512); lum=q.mean(2); ince=lum-nd.gaussian_filter(lum,4,mode=('nearest','wrap')); h=Hi+ince*.012; r=np.maximum(t.R(s),.1)[:,None]
        gx=(np.roll(h,-1,1)-np.roll(h,1,1))/2/(t.DIL*r/1024); gy=np.gradient(h,axis=0)/np.maximum(-np.gradient(s),1e-5)[:,None]; N=np.stack([-gx,gy,np.ones_like(h)],2); N/=np.linalg.norm(N,axis=2,keepdims=True); ao=np.clip(1-np.clip(nd.gaussian_filter(H,5,mode=('nearest','wrap'))-H,0,.05)*18,.2,1)
        cip=np.clip((lum-.30)*5,0,1)*(K==BO); pz=np.select([K==CE,K==KA,K==PI,K==KI],[.36,.8,.34,.45],.42)-ince*.9-cip*.08; me=np.select([K==CE,K==PI],[.95,.95],.25)+cip*.6; me=np.where((K==KA)|(K==KI),0,me); Z.append((q,N*.5+.5,np.stack([ao,np.clip(pz,.14,1),np.clip(me,0,1)],2)))
    for k,e in enumerate('rna'): Image.fromarray((np.clip(np.concatenate([Z[0][k],Z[1][k]]),0,1)*255).round().astype(np.uint8)).save(f'{OUT}/Doku/fener_{e}.jpg',quality=94,subsampling=0)
    bpy.ops.wm.read_factory_settings(use_empty=True); C=bpy.context.scene.collection; bm=bmesh.new(); uvl=bm.loops.layers.uv.new('UV')
    # Blender: ileri = -y, yukari = z
    sec('g'); t.ag_kur(bm,uvl,lambda q:(q[1]/O,-q[0]/O,q[2]/O),lambda v:v*.499+.0005,48,.45)
    sec('b'); t.ag_kur(bm,uvl,lambda q:(q[0]/O,-q[2]/O,(q[1]+BASY)/O),lambda v:v*.499+.5005,48,.45)
    def bit(bm,ad):
        bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=2.5e-7); bmesh.ops.triangulate(bm,faces=bm.faces); me=bpy.data.meshes.new(ad); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(ad,me); C.objects.link(o); o.data.materials.append(bpy.data.materials.new(ad)); bpy.context.view_layer.update(); return bicim.ayikla(o)
    A=bit(bm,'f'); hac=np.einsum('ij,ij->i',A['P'][A['F'][:,0]],np.cross(A['P'][A['F'][:,1]],A['P'][A['F'][:,2]])).sum(); print('hacim isareti',hac)
    bm=bmesh.new(); uvl=bm.loops.layers.uv.new('UV'); bmesh.ops.create_circle(bm,cap_ends=True,cap_tris=True,segments=40,radius=.515/O); [setattr(v,'co',(v.co.x+0,-.75/O-0.004*(1-(v.co.x**2+v.co.y**2)/(.515/O)**2),v.co.y+BASY/O)) for v in bm.verts]; bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    if sum(f.normal.y for f in bm.faces)>0: bmesh.ops.reverse_faces(bm,faces=bm.faces)
    M=bit(bm,'cam'); n0=len(A['P']); d={k:np.concatenate([A[k],M[k]]) for k in('P','N','T','UV')}; print('FENER',bicim.yaz(f'{OUT}/Model/fener.bytes',d,[A['F'],M['F']+n0]),d['P'].min(0),d['P'].max(0))
if __name__=='__main__': harita(sys.argv[2]) if sys.argv[1]=='harita' else model(*sys.argv[2:4])
