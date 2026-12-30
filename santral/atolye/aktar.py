"""Bolumu, isigi ve dokulari Unity'nin okuyacagi dosyalara cevirir.
python aktar.py <b2.blend> <bolum.json> <isik klasoru> <kaynaklar> <Unity/Assets/Santral/Resources> [hepsi|model|doku]"""
import bpy, sys, os, json, re, numpy as np
from PIL import Image
from scipy import ndimage as nd
from isik import PROB
import bicim
SRC,CJ,IS,DL,OUT=sys.argv[1:6]; NE=sys.argv[6] if len(sys.argv)>6 else 'hepsi'; RANGE=4.; G=('sabit','ana','acil')
for k in('Model','Doku'): os.makedirs(f'{OUT}/{k}',exist_ok=True)
kod=lambda a:np.clip(np.round(np.sqrt(np.clip(a,0,RANGE)/RANGE)*255),0,255).astype(np.uint8)
def temizle(im):
    """isik haritasi: ayni parca icinde kenar koruyan yumusatma, sonra disa tasirma"""
    a=im[:,:,:3].copy(); m=im[:,:,3]>.5; et,_=nd.label(m)
    for _ in range(3):   # parlak benekleri at: komsu ortancasinin cok ustundeki noktalar
        l=np.where(m,a.max(2),np.nan); K=[np.where(np.roll(et,(dy,dx),(0,1))==et,np.roll(l,(dy,dx),(0,1)),np.nan) for dy in range(-2,3) for dx in range(-2,3)]
        with np.errstate(all='ignore'): import warnings; warnings.simplefilter('ignore'); o=np.nan_to_num(np.nanmedian(np.stack(K),0))
        k=np.minimum(1,(o*1.18+.0003)/np.maximum(a.max(2),1e-6)); a*=k[:,:,None]
    for tur in range(2):
        t=np.zeros_like(a); w=np.zeros(m.shape,np.float32); l=a.mean(2); y=nd.uniform_filter(l,3)*.45+.004
        for dy in range(-2,3):
            for dx in range(-2,3):
                b=np.roll(a,(dy,dx),(0,1)); q=np.roll(l,(dy,dx),(0,1)); k=np.exp(-(dx*dx+dy*dy)/3.)*np.exp(-((q-l)/y)**2*.5)*(np.roll(et,(dy,dx),(0,1))==et)*m; t+=b*k[:,:,None]; w+=k
        a=np.where(m[:,:,None],t/np.maximum(w,1e-6)[:,:,None],0)
    ix=nd.distance_transform_edt(~m,return_distances=False,return_indices=True); return a[ix[0],ix[1]]
def isikyaz():
    for g in G: Image.fromarray(kod(temizle(np.load(f'{IS}/lm_{g}.npy')))[::-1]).save(f'{OUT}/Doku/isik_{g}.png')
    for z,g in(('salon','sabit'),('salon','ana'),('salon','acil'),('tunel','sabit'),('oda','sabit')):
        a=np.load(f'{IS}/pano_{z}_{g}.npy'); Image.fromarray(np.clip(np.sqrt(np.clip(a,0,PANO)/PANO)*255,0,255).astype(np.uint8)[::-1]).save(f'{OUT}/Doku/pano_{z}_{g}.png')
PANO=8.
def kisalt(n): return re.sub(r'[^a-z0-9]+','_',n.lower()).strip('_')
DOKU={}
doku_ad=lambda yol: kisalt(re.sub(r'_diff(_\dk)?\.(jpg|png)$','',os.path.basename(yol)))
def doku(yol,boy):
    """yol: ..._diff[_1k].jpg -> uc dosya"""
    if yol in DOKU: return DOKU[yol][0]
    ad=kisalt(re.sub(r'_diff(_\dk)?\.(jpg|png)$','',os.path.basename(yol))); DOKU[yol]=(ad,boy); return ad
YUK=dict(concrete_wall_007=.030,concrete_layers_02=.035,concrete_floor_damaged_01=.030,cracked_concrete_wall=.030,blue_plaster_weathered=.020)   # beton: ARM'nin mavi kanali yukseklik, metal yerine eksi derinlik
def dokuyaz():
    for yol,(ad,boy) in DOKU.items():
        for k,e in(('diff','r'),('nor','n'),('arm','a')):
            d=os.path.dirname(yol); f=os.path.basename(yol); c=[f.replace('_diff',s) for s in({'diff':['_diff'],'nor':['_nor_gl','_nor'],'arm':['_arm']}[k])]; c=[q for q in c if os.path.exists(f'{d}/{q}')]
            if not c: print('EKSIK DOKU',yol,k); continue
            im=Image.open(f'{d}/{c[0]}').convert('RGB'); im=im.resize((boy,boy),Image.LANCZOS) if im.size!=(boy,boy) else im; im
            if k=='arm' and ad in YUK: h=np.array(Image.open(f'{d}/{ad}_disp.jpg').convert('L').resize((boy,boy),Image.LANCZOS),float); lo,hi=np.percentile(h,[1,99]); im=np.array(im); im[:,:,2]=np.clip((h-lo)/(hi-lo)*255,0,255); im=Image.fromarray(im)
            im.save(f'{OUT}/Doku/{ad}_{e}.jpg',quality=93,subsampling=0)
MAL=[];MNO={}
def malzeme(m,tur,ortY):
    n=m.name; t=m.node_tree; renk=[1.,1.,1.]; yol=''; ayar=[1.,1.,1.,1.]; isima=[0.,0.,0.,0.]
    for x in t.nodes:
        if x.type=='TEX_IMAGE' and x.image and '_diff' in x.image.name+x.image.filepath and '_diff' in os.path.basename(x.image.filepath): yol=bpy.path.abspath(x.image.filepath)
        if x.type=='MIX' and 'prop' not in m: renk=[float(v) for v in x.inputs[7].default_value[:3]]
    if 'prop' in m and yol: yol=f"{DL}/models/{m['prop']}/textures/{os.path.basename(yol)}"
    if not yol: p=t.nodes['Principled BSDF']; renk=[float(v) for v in p.inputs['Base Color'].default_value[:3]]; ayar=[float(p.inputs['Roughness'].default_value),0.,0.,1.]
    if 'emis' in m: e=m['emis']; k=(.15 if 'ana' in n else .30)*float(e[3]); isima=[float(e[0])*k,float(e[1])*k,float(e[2])*k,{'isik_sabit':1.,'isik_ana':2.,'isik_acil':3.}[n.split('.')[0]]]; renk=[.05]*3
    if n.startswith('hanging_industrial_lamp_glass'): renk=[.35,.33,.3]; ayar=[.25,0,0,1.]; isima=[5.1,4.1,2.65,2.] if ortY>3 else isima
    if n.startswith('mounted_fluorescent_lights_glass'): isima=[2.0,2.4,2.6,1.]
    if n.startswith('security_light_glass') or n.startswith('security_light_bulb'): isima=[1.8,.09,.03,3.]
    if tur=='Mimari' and yol and doku_ad(yol) in YUK: ayar[1]=-YUK[doku_ad(yol)]; ayar[2]=1.5
    if n.startswith('yesil'): ayar[1]=.30
    if n.startswith('moloz'): renk=[.50,.46,.39]
    for on,c in dict(barrel_03=(.58,.62,.62),Barrel_01=(.80,.70,.66),portable_generator=(.62,.58,.52),cardboard=(.66,.60,.52),painted_wooden_chair=(.62,.62,.60),sledgehammer=(.6,.55,.5),utility_box_02=(.72,.70,.64),ladder=(.6,.58,.54),metal_office=(.75,.74,.70),wooden_crate=(.42,.47,.48)).items():   # yeni gibi duran esyayi soldur
        if n.startswith(on): renk=list(c)
    boy=2048 if n.startswith('turbin') else 1024 if tur=='Mimari' or n in('sac','yesil','pas','baklava') or 'portable_gen' in n or 'utility_box_02' in n else 512
    if n.startswith('rollershutter'): renk=[renk[0]*.38,renk[1]*.36,renk[2]*.33]   # kirli, boyasi solmus kepenk
    MAL.append(dict(ad=n,tur=tur,doku=doku(yol,boy) if yol else '',renk=renk,ayar=ayar,isima=isima)); return len(MAL)-1
def modeller():
    bpy.ops.wm.open_mainfile(filepath=SRC); C=bpy.context.scene.collection; L=[]; top=0
    for z in('tunel','oda','salon'):
        for tip,tur in(('M','Mimari'),('E','Esya')):
            o=C.objects[f'J_{z}_{tip}']; d=bicim.ayikla(o,uv2='IS' if tip=='M' else None); n=len(d['P']); ms=[m for m in o.data.materials]
            if tip=='E':
                R=np.zeros((n,3,3),np.uint8); say=np.bincount(d['inv'],minlength=n)
                for gi,g in enumerate(G):
                    v=np.load(f'{IS}/vc_{z}_{g}.npy'); v=np.minimum(v,RANGE); R[:,gi]=kod(np.stack([np.bincount(d['inv'],v[:,c],minlength=n)/say for c in range(3)],1))
                d['RENK']=R
            my=[d['P'][d['F'][d['mat']==i].ravel()][:,1].mean() if np.any(d['mat']==i) else 0 for i in range(len(ms))]; mi=[]
            for i,m in enumerate(ms):
                k=(m.name,tur)
                if k not in MNO: MNO[k]=malzeme(m,tur,my[i])
                mi.append(MNO[k])
            mi=np.array(mi); fm=mi[d['mat']]; o_z=d['P'][d['F']][:,:,2].mean(1); parca=np.zeros(len(fm),int)
            if z=='salon' and tip=='E': parca=np.clip(((o_z-33.6)/8).astype(int),0,3); rs=[i for i,v in enumerate(MAL) if v['ad'].startswith('rollershutter')]; parca[np.isin(fm,rs)&(o_z>65.8)]=9
            for p in np.unique(parca):
                f=d['F'][parca==p]; mm=fm[parca==p]; us,iv=np.unique(f,return_inverse=True); e={k:v[us] for k,v in d.items() if k in('P','N','T','UV','U2','RENK')}; yf=iv.reshape(-1,3); ad=f'{z}_{tip.lower()}'+('_cikis' if p==9 else f'{p}' if z=='salon' and tip=='E' else ''); mk=[int(q) for q in np.unique(mm)]
                nn,nt=bicim.yaz(f'{OUT}/Model/{ad}.bytes',e,[yf[mm==q] for q in mk]); top+=nt; L.append(dict(dosya=ad,malzeme=mk)); print(ad,'kose',nn,'ucgen',nt,'malzeme',len(mk))
    # ortam isigi izgarasi; duvar icinde kalan (karanlik) noktalar komsudan doldurulur
    PR=[];B=[];ilk=0
    A=np.stack([np.load(f'{IS}/prob_{g}.npy') for g in G],1); 
    for z in('tunel','oda','salon'):
        a,s,n=PROB[z]; k=n[0]*n[1]*n[2]; q=A[ilk:ilk+k].reshape(n[2],n[1],n[0],3,6,3).copy(); kor=q.sum((3,4,5))<1e-3
        for _ in range(3):
            for i in np.argwhere(kor):
                kk=[tuple(i+np.array(e)) for e in((1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1))]; kk=[e for e in kk if all(0<=e[j]<kor.shape[j] for j in range(3)) and not kor[e]]
                if kk: q[tuple(i)]=np.mean([q[e] for e in kk],0); kor[tuple(i)]=False
        PR.append(dict(bas=[float(v) for v in a],adim=[float(v) for v in s],adet=list(n),ilk=ilk)); ilk+=k; B.append(kod(q.reshape(k,3,6,3)))
    open(f'{OUT}/Model/prob.bytes','wb').write(np.concatenate(B).tobytes())
    J=json.load(open(CJ)); duz=lambda a:[v for k in a for v in k]
    json.dump(dict(harita=dict(kutu=duz(J['kutu']),silindir=duz(J['silindir']),havuz=J['havuz']),noktaAd=list(J['nokta']),nokta=duz(J['nokta'].values()),lamba=duz([[float(G.index(i[0])),*i[1:],0.] for i in J['isik']]),malzeme=MAL,model=L,prob=PR,isikOlcek=RANGE,panoOlcek=PANO,probOlcek=RANGE),open(f'{OUT}/bolum.json','w')); print('TOPLAM ucgen',top,'malzeme',len(MAL),'doku',len(DOKU))
modeller()
if NE!='model': isikyaz(); dokuyaz()
print('AKTARIM TAMAM')
