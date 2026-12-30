"""Turbin-jenerator: acilmis yuzeyde (aci, profil boyu) tasarlanir. Ayni parca listesi hem kabartma haritasini hem sade agi verir.
python turbin.py harita <klasor>            -> derinlik.png, renk0.png, kabartma.npy
python turbin.py model <klasor> <cikis.gltf klasoru>   (boya.png hazirken)"""
import sys, os, math, numpy as np
from scipy import ndimage as nd
from PIL import Image
B=2048; DIL=math.radians(120)
# profil: (yaricap, yukseklik); .10 beton kaidenin ustu
PR=[(1.80,.10),(1.80,.19),(1.62,.21),(1.62,1.50),(1.79,1.52),(1.79,1.63),(1.60,1.65),(1.18,1.98),(.80,2.03),(.62,2.05),(.62,2.50),(.72,2.52),(.72,2.62),(.50,2.72),(.16,2.76),(.0,2.76)]
def kur(pr,agir):
    global PR,BOY,L,TB; PR=np.array(pr,float); BOY=np.r_[0,np.cumsum(np.hypot(*np.diff(PR,axis=0).T))]; L=BOY[-1]; TB=np.r_[0,np.cumsum(np.diff(BOY)*np.array(agir))]
kur(PR,[1.6 if i==2 else .8 for i in range(len(PR)-1)])   # govdeye daha cok doku
TV=lambda s:np.interp(s,BOY,TB)/TB[-1]; TS=lambda v:np.interp(v*TB[-1],TB,BOY)
R=lambda s:np.interp(s,BOY,PR[:,0]); Y=lambda s:np.interp(s,BOY,PR[:,1]); S=lambda i:BOY[i]
def nrm(s):
    i=np.clip(np.searchsorted(BOY,s,'right')-1,0,len(PR)-2); d=PR[i+1]-PR[i]; n=np.stack([d[...,1],-d[...,0]],-1); return n/np.linalg.norm(n,axis=-1,keepdims=True)
# parca: tur, aci(derece), s, en, boy, yukseklik, pah, kimlik, ag
PA=[]
def p(tur,a,s,en,boy,h,pah=.008,k=0,ag=False,ek=0): PA.append((tur,a,s,en,boy,h,pah,k,ag,ek))
BOYA,CELIK,KARA,BAKIR,KADRAN,PIRINC,KIRMIZI=range(7)
g0,g1=S(2),S(3); gm=(g0+g1)/2
for i in range(4):                                   # dikey kaburgalar
    a=15+30*i; p('kutu',a,gm,.17,g1-g0-.02,.022,.006,BOYA,True); p('kutu',a,gm,.055,g1-g0-.03,.085,.008,BOYA,True)
    for j in range(9): [p('civata',a+q,g0+.09+j*(g1-g0-.18)/8,.026,0,.034,.004,CELIK) for q in(-2.1,2.1)]
for s,h in((g0+.05,.03),(g1-.06,.03),(gm+.02,.018)): p('serit',0,s,0,.075,h,.006,BOYA,True)
def izgara(a,s,en,boy,n):
    p('kutu',a,s,en+.09,boy+.09,.030,.006,BOYA,True); p('cukur',a,s,en,boy,-.03,.004,KARA)
    for j in range(n): p('kanat',a,s-boy/2+(j+.5)*boy/n,en-.02,boy/n*.80,.036,.004,BOYA)
    [p('civata',a+x*(en/2+.022)/1.62*57.3,s+y*(boy/2+.022),.020,0,.044,.003,CELIK) for x in(-1,1) for y in(-1,-.33,.33,1)]
izgara(0,g0+.42,.50,.46,9); izgara(0,g0+.98,.50,.40,8); izgara(60,g0+.42,.50,.46,9)
# yuvarlak bakim kapagi
p('disk',30,g0+.44,.56,0,.045,.010,BOYA,True); p('disk',30,g0+.44,.40,0,.062,.008,BOYA,True); p('disk',30,g0+.44,.11,0,.095,.006,CELIK,True)
[p('civata',30+math.cos(t)*.24/1.62*57.3,g0+.44+math.sin(t)*.24,.034,0,.074,.004,CELIK) for t in np.arange(12)*math.pi/6]
p('kutu',30,g0+1.0,.46,.30,.035,.008,BOYA,True); p('kutu',30,g0+1.0,.36,.20,.042,.004,CELIK); [p('civata',30+x*.20/1.62*57.3,g0+1.0+y*.12,.02,0,.05,.003,CELIK) for x in(-1,1) for y in(-1,1)]
# gosterge kutusu
p('kutu',60,g0+1.0,.54,.40,.095,.012,BOYA,True); [(p('disk',60+x*4.4,g0+1.07,.19,0,.118,.008,PIRINC,True),p('disk',60+x*4.4,g0+1.07,.155,0,.112,.003,KADRAN)) for x in(-1,1)]
[p('disk',60+x*2.6,g0+.875,.045,0,.118,.006,(KIRMIZI if x==0 else PIRINC),True) for x in(-2,-1,0,1,2)]; [p('civata',60+x*8.4,g0+1.0+y*.17,.022,0,.106,.003,CELIK) for x in(-1,1) for y in(-1,1)]
# kapi: kollu servis kapagi
p('kutu',90,gm,.60,1.06,.030,.010,BOYA,True); p('kutu',90,gm,.52,.98,.040,.006,BOYA); p('kutu',90,g0+.86,.34,.24,.018,.004,KARA); [p('kanat',90,g0+.78+.04*j,.32,.030,.046,.003,BOYA) for j in range(5)]
p('kutu',84.6,gm,.035,.17,.085,.010,CELIK,True); [p('kutu',98.8,gm+y,.05,.11,.062,.008,CELIK,True) for y in(-.36,0,.36)]
[p('civata',90+x*10.1,gm+y,.018,0,.046,.003,CELIK) for x in(-.96,.96) for y in(-.49,-.25,.25,.49)]
# borular ve kablo kanallari
for a,w in((30+11.4,.045),(60-11.6,.034),(60+11.6,.034),(90-11.5,.045)): p('yarim',a,gm,w,g1-g0-.05,w*.9,0,(BAKIR if w<.04 else CELIK),True); [p('kutu',a,g0+.22+j*.42,w*2.1,.035,w*.9+.012,.004,CELIK) for j in range(3)]
# flanslar
for s,n in(((S(0)+S(1))/2,16),((S(4)+S(5))/2,20)): [p('civata',(j+.5)*120/n,s,.050,0,.036,.005,CELIK,True) for j in range(n)]
s=(S(5)+S(6))/2; [p('civata',(j+.5)*120/16,s,.040,0,.030,.004,CELIK) for j in range(16)]
# ust guverte
d0,d1=S(6),S(7); dm=(d0+d1)/2
for i in range(6): p('kutu',10+20*i,dm,.05,d1-d0-.02,.055,.006,BOYA,True)
for i in range(6): p('kutu',20*i,dm-.02,.30,.30,.014,.004,BOYA); [p('civata',20*i+x*5.2,dm-.02+y*.125,.018,0,.022,.003,CELIK) for x in(-1,1) for y in(-1,1)]
s=(S(7)+S(8))/2; [p('civata',(j+.5)*10,s,.045,0,.032,.004,CELIK,True) for j in range(12)]
# uyartim basligi: sargi pencereleri
e0,e1=S(9),S(10); em=(e0+e1)/2
for i in range(4): p('cukur',15+30*i,em,.20,.28,-.05,.004,KARA); [p('yarim',15+30*i+q*4.4,em,.030,.27,-.012,0,BAKIR) for q in(-1.5,-.5,.5,1.5)]; p('kutu',30*i,em,.07,e1-e0-.03,.030,.006,BOYA,True); [p('civata',30*i,em+y,.026,0,.046,.003,CELIK) for y in(-.16,0,.16)]
s=(S(11)+S(12))/2; [p('civata',(j+.5)*10,s,.030,0,.024,.004,CELIK) for j in range(12)]
def alan():
    s=TS(1-(np.arange(B)+.5)/B); a=(np.arange(B)+.5)/B*120; r=np.maximum(R(s),.12)[:,None]; H=np.zeros((B,B),np.float32); Hi=H.copy(); K=np.zeros((B,B),np.uint8); rmp=lambda d,pah:np.clip(-d/max(pah,.0025),0,1)
    for tur,ac,sc,en,boy,h,pah,k,ag,_ in PA:
        ys=np.abs(s-sc)<max(boy,en if tur in('civata','disk') else 0)/2+.03
        if not ys.any(): continue
        da=(a-ac+60)%120-60; X=(np.radians(da)[None]*r[ys]); V=np.repeat((s[ys]-sc)[:,None],B,1)
        if tur=='serit': d=np.abs(V)-boy/2
        elif tur in('kutu','cukur','kanat','yarim'): q=np.maximum(np.abs(X)-en/2,np.abs(V)-boy/2); d=q
        elif tur=='disk': d=np.hypot(X,V)-en/2
        else: t=np.arctan2(V,X)+ac; d=np.hypot(X,V)*np.cos((t+math.pi/6)%(math.pi/3)-math.pi/6)-en/2*.9
        m=d<0; w=rmp(d,pah); alt=H[ys]; ai=Hi[ys]; kk=K[ys]
        if tur=='kanat': z=h*(.15+.85*np.clip(.5-V/boy,0,1)); yeni=np.where(m,alt*0+z*w-.03*(1-w)*0,alt); yi=yeni
        elif tur=='yarim': z=np.sqrt(np.clip(1-(X/(en/2))**2,0,1))*en*.5+(h if h<0 else h-en*.5); yeni=np.where(m,np.maximum(alt,z),alt); yi=np.where(m,ai+np.sqrt(np.clip(1-(X/(en/2))**2,0,1))*(.2*en if ag else .5*en),ai)
        elif tur=='cukur': yeni=np.where(m,h,alt); yi=yeni
        else:
            taban=alt if h>.02 or tur!='x' else alt; z=taban*(1-w)+h*w; yeni=np.where(m,np.maximum(z,taban) if k!=KARA else h*w,alt); yi=np.where(m,ai+(yeni-alt)*(.12 if ag else 1),ai)
        H[ys]=yeni; Hi[ys]=yi; kk[m]=k; K[ys]=kk
    # kaynak dikisleri ve hafif ezikler
    rg=np.random.default_rng(3); n=lambda q,sd:(lambda x:x/x.std())(nd.gaussian_filter(np.random.default_rng(sd).standard_normal((B,B)).astype(np.float32),q,mode=('nearest','wrap')))
    Hi+=.0011*n(40,1)+.00022*n(3,2)*(K==BOYA); return H,Hi,K,s,n
PALET=[[.20,.27,.20],[.36,.35,.33],[.035,.033,.03],[.50,.25,.12],[.72,.68,.56],[.52,.38,.17],[.45,.05,.03]]
def harita(D):
    H,Hi,K,s,n=alan(); np.savez_compressed(D+'/kabartma.npz',H=H,Hi=Hi,K=K)
    z=np.clip((H+.05)/.17,0,1); z=np.clip(z*.78+.12,0,1); Image.fromarray((z*255).astype(np.uint8)).convert('RGB').save(D+'/derinlik.png')
    C=np.array(PALET)[K]
    k=np.abs(nd.gaussian_filter(H,2.5,mode=('nearest','wrap'))-H); ken=np.clip(k*260-.2,0,1); lk=np.clip(n(26,5)*.5+n(7,6)*.35-.75+ken*1.1,0,1)*(K!=KADRAN); C=C*(1-lk[...,None])+np.array([.26,.12,.055])*lk[...,None]
    ak=nd.gaussian_filter1d(n(1.5,8),60,axis=0); ak=np.clip(ak/ak.std()*.5-.45,0,1)*(K!=KADRAN); C=C*(1-ak[...,None]*.55)+np.array([.12,.065,.035])*ak[...,None]*.55
    ao=np.clip(1-np.clip(nd.gaussian_filter(H,14,mode=('nearest','wrap'))-H,0,.05)*17,.25,1); gy=np.gradient(H,axis=0)/np.maximum(-np.gradient(s),1e-5)[:,None]; isik=np.clip(1+gy*.35,.6,1.45); C=np.clip(C*ao[...,None]*isik[...,None]*(1+.07*n(1.2,9))[...,None],0,1)
    Image.fromarray((np.where(C<.0031308,C*12.92,1.055*C**(1/2.4)-.055)*255).astype(np.uint8)).save(D+'/renk0.png')
def ag_kur(bm,uvl,don,vd,SEG=72,adim=.26):
    def kos(a,s_,h=0.): n=nrm(np.array(s_)); r=R(s_)+h*n[0]; t=math.radians(a); return bm.verts.new(don((r*math.cos(t),r*math.sin(t),Y(s_)+h*n[1])))
    def yuz(V,duz=False):
        f=bm.faces.new([q[0] for q in V]); f.smooth=not duz
        for l,q in zip(f.loops,V): l[uvl].uv=(q[1]/120,vd(float(TV(q[2]))))
    ss=[]
    for i in range(len(PR)-1): k=max(1,int(round((BOY[i+1]-BOY[i])/adim))); ss+=[BOY[i]+(BOY[i+1]-BOY[i])*j/k for j in range(k)]
    ss+=[L-1e-4]; hal=[]
    for i in range(len(PR)-1):   # her profil parcasi ayri: keskin kenar
        q=[x for x in ss if BOY[i]-1e-6<=x<BOY[i+1]-1e-6]+[BOY[i+1]]; e=1e-5; g=[[(kos(a*360/SEG,min(max(x,BOY[i]+e),BOY[i+1]-e)),a*360/SEG,x) for a in range(SEG+1)] for x in q]
        for A,C in zip(g,g[1:]): [yuz([A[a],A[a+1],C[a+1],C[a]]) for a in range(SEG)]
    for tur,ac,sc,en,boy,h,pah,k,ag,_ in PA:
        if not ag: continue
        for t in range(3):
            a0=ac+120*t; rr=float(R(sc)); dg=lambda x:math.degrees(x/rr); b=pah
            if tur=='serit':
                for j in range(SEG//3):
                    A,C=t*120+j*360/SEG,t*120+(j+1)*360/SEG; p_=[(sc-boy/2,0),(sc-boy/2+b,h),(sc+boy/2-b,h),(sc+boy/2,0)]
                    for u,v in zip(p_,p_[1:]): yuz([(kos(A,*u),A,u[0]),(kos(C,*u),C,u[0]),(kos(C,*v),C,v[0]),(kos(A,*v),A,v[0])],True)
            elif tur in('kutu','yarim'):
                if tur=='yarim': nx=[-1,-.7,0,.7,1]; hz=[0,.7*h,h,.7*h,0]; xs=[x*en/2 for x in nx]
                else: m=max(1,int(en/.16)); xs=[-en/2]+[-en/2+b+(en-2*b)*j/m for j in range(m+1)]+[en/2]; hz=[0]+[h]*(m+1)+[0]
                n=max(1,int(boy/.3)); vs=[-boy/2]+[-boy/2+b+(boy-2*b)*j/n for j in range(n+1)]+[boy/2]; ht=[0]+[1]*(n+1)+[0]
                g=[[(kos(a0+dg(x),sc+v,hz[i]*ht[j]),a0+dg(x),sc+v) for i,x in enumerate(xs)] for j,v in enumerate(vs)]
                for A,C in zip(g,g[1:]):
                    for i in range(len(xs)-1): yuz([A[i],A[i+1],C[i+1],C[i]],tur=='kutu')
            else:
                n=6 if tur=='civata' else 10 if en<.1 else 24; q=lambda r_,h_:[(kos(a0+dg(r_*math.cos(w)),sc+r_*math.sin(w),h_),a0+dg(r_*math.cos(w)),sc+r_*math.sin(w)) for w in np.arange(n)*2*math.pi/n]
                A,C,E=q(en/2,-.001),q(en/2,h-b),q(en/2-b,h)
                for U,V in((A,C),(C,E)): [yuz([U[i],U[(i+1)%n],V[(i+1)%n],V[i]],n<12) for i in range(n)]
                o_=(kos(a0,sc,h),a0,sc); [yuz([E[i],E[(i+1)%n],o_],True) for i in range(n)]
def model(D,OUT):
    import bpy, bmesh
    from mathutils import Vector
    z=np.load(D+'/kabartma.npz'); H,Hi,K=z['H'],z['Hi'],z['K']; os.makedirs(OUT+'/textures',exist_ok=True); s=TS(1-(np.arange(B)+.5)/B)
    c=np.array(Image.open(D+'/boya.png').convert('RGB')).astype(np.float32)/255; lum=c.mean(2); ince=lum-nd.gaussian_filter(lum,5,mode=('nearest','wrap'))
    # terk edilmislik: pas akintisi, soyulma, dipte ve kose diplerinde kir (dogrusal renkte carpilir)
    n=lambda q,sd:(lambda x:x/x.std())(nd.gaussian_filter(np.random.default_rng(sd).standard_normal((B,B)).astype(np.float32),q,mode=('nearest','wrap'))); W_=('nearest','wrap'); yk=s[:,None]
    ken=np.clip((H-nd.gaussian_filter(H,3,mode=W_))*220-.35,0,1); pas_=np.clip(n(30,21)*.55+n(8,22)*.40+n(2.5,23)*.15-.95+ken*.9+.55*np.clip(1-(yk-BOY[0])/.42,0,1),0,1)*(K!=KADRAN)*(K!=BAKIR); ust_=nd.gaussian_filter1d(np.clip(pas_-.35,0,1)*np.clip(n(3,24),0,3),4,axis=1); ak=np.zeros_like(ust_); v=np.zeros(B)
    for y in range(B): v=np.maximum(v*.988,ust_[y]); ak[y]=v
    ak=np.clip(nd.gaussian_filter1d(ak,1.2,axis=1)*1.3,0,.75)*(K!=KADRAN); isl=np.clip(nd.gaussian_filter1d(n(2,25),70,axis=0)*3.2-.35,0,1)*.5*(K!=KADRAN); dip=np.clip((nd.gaussian_filter(H,18,mode=W_)-H)*30,0,.8); dok=(.75+.25*np.clip(1+n(1.3,26)*.35,0,2))[...,None]
    c=c*(1-.62*pas_[...,None])+np.array([.36,.19,.10])*dok*.62*pas_[...,None]; c=c*(1-ak[...,None]*.7)+np.array([.30,.17,.09])*ak[...,None]*.7; c=c*(1-isl[...,None]*.45); c=c*(1-dip[...,None]*.62); c*=np.where(H<-.004,.55,1.)[...,None]*.92; c=np.clip(c,0,1); c[K==KIRMIZI]=c[K==KIRMIZI]*.4+np.array([.42,.06,.04])*.6
    # kadran cizgileri ve ibre (yazi yok)
    ang=(np.arange(B)+.5)/B*120
    for a_,sc,ib in((60-4.4,g0+1.07,-.9),(60+4.4,g0+1.07,.55)):
        X=np.radians(ang-a_)[None]*R(s)[:,None]; V=np.repeat((s-sc)[:,None],B,1); q=np.hypot(X,V); t=np.arctan2(X,V); ic=q<.0775; gr=np.array([.74,.70,.56])*(.82+.18*np.clip(1-q/.08,0,1)[...,None])*np.clip(.80+lum[...,None]*.35,.6,1.1); c=np.where(ic[...,None],gr,c)
        adim=.262; f=np.abs((t+adim/2)%adim-adim/2)*q; buyuk=np.abs((t+adim*1.5)%(adim*3)-adim*1.5)*q; w=np.clip(1-(f-.0009)/.0012,0,1)*(q>.062)*(q<.071)+np.clip(1-(buyuk-.0016)/.0012,0,1)*(q>.054)*(q<.071); w*=np.abs(t)<2.4
        dx=X*math.cos(ib)-V*math.sin(ib); dy=X*math.sin(ib)+V*math.cos(ib); w=np.maximum(np.clip(w,0,1),np.clip(1-(np.abs(dx)-.0022*(1-dy/.075))/.0012,0,1)*(dy>-.018)*(dy<.060)); w=np.maximum(w,np.clip(1-(q-.008)/.0015,0,1)); kr=(q>.064)&(q<.070)&(t>1.55)&(t<2.4); c=np.where((kr&ic)[...,None],np.array([.55,.10,.06]),c); c=c*(1-w[...,None])+np.array([.05,.045,.04])*w[...,None]
    h=Hi+ince*.0035; r=np.maximum(R(s),.25)[:,None]; gx=(np.roll(h,-1,1)-np.roll(h,1,1))/2/(DIL*r/B); gy=np.gradient(h,axis=0)/np.maximum(-np.gradient(s),1e-5)[:,None]; nn=np.stack([-gx,gy,np.ones_like(h)],2); nn/=np.linalg.norm(nn,axis=2,keepdims=True)
    ao=np.clip(1-np.clip(nd.gaussian_filter(H,12,mode=('nearest','wrap'))-H,0,.05)*16,.22,1); pas=np.clip((c[...,0]-c[...,2]-.10)*4.5,0,1)*(K!=BAKIR)*(K!=PIRINC)
    pz=np.select([K==CELIK,K==KARA,K==BAKIR,K==KADRAN,K==PIRINC],[.46,.9,.38,.16,.36],.44)+pas*.36-ince*.8; me=np.select([K==CELIK,K==BAKIR,K==PIRINC,K==KARA],[.85,.95,.9,.0],.06)*(1-pas*.85)
    for ad,a in(('diff',c),('nor_gl',nn*.5+.5),('arm',np.stack([ao,np.clip(pz,.12,1),np.clip(me,0,1)],2))): Image.fromarray((np.clip(a,0,1)*255).round().astype(np.uint8)).save(f'{OUT}/textures/turbin_{ad}.jpg',quality=95,subsampling=0)
    bpy.ops.wm.read_factory_settings(use_empty=True); bm=bmesh.new(); uvl=bm.loops.layers.uv.new('UV')
    ag_kur(bm,uvl,lambda q:q,lambda v:v)
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=5e-6); me_=bpy.data.meshes.new('turbin'); bm.to_mesh(me_); bm.free(); o=bpy.data.objects.new('turbin',me_); bpy.context.scene.collection.objects.link(o); print('TURBIN ucgen',sum(len(f.vertices)-2 for f in me_.polygons),'kose',len(me_.vertices))
    m=bpy.data.materials.new('turbin'); m.use_nodes=True; t=m.node_tree; i=t.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(f'{OUT}/textures/turbin_diff.jpg'); t.links.new(i.outputs[0],t.nodes['Principled BSDF'].inputs['Base Color']); me_.materials.append(m)
    bpy.ops.object.select_all(action='SELECT'); bpy.ops.export_scene.gltf(filepath=OUT+'/turbin.gltf',export_format='GLTF_SEPARATE',export_texture_dir='textures',export_keep_originals=False)
if __name__=='__main__': harita(sys.argv[2]) if sys.argv[1]=='harita' else model(*sys.argv[2:4])
