"""eldiven.ply (TripoSG) -> eld.npz: olcekli, temiz, sade ag + UV + eklemler + agirliklar (sol el; dinlenme: parmak +z, el sirti -y, basparmak +x)"""
import numpy as np, sys, xatlas, fast_simplification as fs; from ortak import *; from scipy.spatial import cKDTree; from scipy.sparse import coo_matrix, diags; from PIL import Image
V,F=oku('eldiven.ply'); l,c=parcala(V,F); V,F=sec(V,F,(c==c.max())[l]); im=np.array(Image.open('eld_k.png').convert('RGB')).astype(int); s=im.min(2)<240; ys,xs=np.where(s); n=im.shape[0]; px=lambda x,y:np.array([x*n/700.,y*n/700.])
a0,a1=np.array([xs.min(),ys.min()],float),np.array([xs.max(),ys.max()],float); lo,hi=V.min(0),V.max(0); ol=np.array([(hi[0]-lo[0])/(a1[0]-a0[0]),(hi[2]-lo[2])/(a1[1]-a0[1])]); print('olcek x/z',ol,'kalinlik',hi[1]-lo[1]); W=lambda p:np.array([lo[0]+(px(*p)[0]-a0[0])*ol[0],hi[2]-(px(*p)[1]-a0[1])*ol[1]])
E=dict(bas=[(395,485),(437,392),(470,293),(481,216)],isaret=[(366,322),(389,222),(393,145),(397,88)],orta=[(320,315),(326,205),(329,128),(330,64)],yuzuk=[(277,328),(274,228),(269,152),(263,96)],serce=[(240,348),(228,270),(217,214),(209,166)],bilek=[(335,540),(335,600)])
OLC=.200/((W((330,62))[1]-W((330,540))[1])); T=cKDTree(V[:,[0,2]])
def der(p):   # eklem derinligi: o noktadaki on ve arka yuzun ortasi
    q=W(p); i=T.query_ball_point(q,.012); y=V[i,1]; return np.array([q[0],(np.percentile(y,3)+np.percentile(y,97))/2,q[1]]),np.ptp(y)/2
J={k:[der(p) for p in v] for k,v in E.items()}; O=np.array(J['orta'][0][0]); D=lambda q:(np.asarray(q)-O)*OLC
for k,v in J.items(): print(k,[(D(q).round(4).tolist(),round(r*OLC*1000,1)) for q,r in v])
V=D(V).astype(np.float32); kz=D(J['bilek'][1][0])[2]-.0065; k=V[:,2]>kz-.004; V2,F2=sec(V,F,k); 
def doldur(V,F,h=.0004):   # yirtiksiz govde: disaridan sel -> dolu hacim -> yeni yuzey; ayrinti asil yuzeye oturtularak korunur
    from scipy import ndimage as nd; from skimage.measure import marching_cubes as mc
    P,_,_=nokta(V,F,6000000); P=np.r_[P,V]; p=20; lo=P.min(0)-p*h; i=((P-lo)/h).astype(int); d=np.zeros(i.max(0)+p+2,bool); d[tuple(i.T)]=True
    kk=int((D(J['bilek'][0][0])[2]+.004-lo[2])/h)   # manset agzi disaridan sel almasin: bilekte ic tapa
    kk+=20; k2=np.pad(d[:,:,kk-3:kk+4].any(2),40); k2=nd.distance_transform_edt(~k2)<=26; sl=nd.binary_fill_holes(k2); sl=nd.distance_transform_edt(sl)>26; sl=sl[40:-40,40:-40]; d[:,:,kk-2:kk+3]|=sl[:,:,None]; print('tapa',int(sl.sum()))
    zk=np.arange(d.shape[2])*h+lo[2]; u0=nd.distance_transform_edt(~d).astype(np.float32)
    def kapa(r): dis=u0>r; et,_=nd.label(dis); dis=et==et[0,0,0]; return nd.distance_transform_edt(~dis).astype(np.float32)-r
    gx=np.stack(np.meshgrid(*[np.arange(n)*h+l_ for n,l_ in zip(d.shape,lo)],indexing='ij',copy=False),-1).astype(np.float32); kp=np.full(d.shape,-99.,np.float32)   # parmak kapsulleri (kemik + olculen yaricap)
    for v in [E_ for k_,E_ in J.items() if k_!='bilek']:
        for (q0,r0),(q1,r1) in zip(v[:-1],v[1:]):
            q0,q1=D(q0).astype(np.float32),D(q1).astype(np.float32); m0=np.maximum(((np.minimum(q0,q1)-.016-lo)/h).astype(int),0); m1=((np.maximum(q0,q1)+.016-lo)/h).astype(int); k_=tuple(slice(*t) for t in zip(m0,m1)); x=gx[k_]-q0; b_=q1-q0; t=np.clip(x@b_/(b_@b_),0,1); kp[k_]=np.maximum(kp[k_],(np.minimum((r0*(1-t)+r1*t)*OLC,.0112)-np.linalg.norm(x-t[...,None]*b_,axis=-1))/h)
    del gx; pk=np.minimum(kapa(10.),kp+1)
    al=nd.gaussian_filter(np.maximum(np.maximum(kapa(2.),pk),kapa(14.)-np.clip((zk+.016)/h*.6,0,99)[None,None,:].astype(np.float32)),1.3); X,G,_,_=mc(al,0.); X=X*h+lo+h*.5; G=G[:,::-1]
    if np.einsum('ij,ij->i',X[G[:,0]],np.cross(X[G[:,1]],X[G[:,2]])).sum()<0: G=G[:,::-1]
    X=X.astype(np.float32); l,c=parcala(X,G); X,G=sec(X,G,(c==c.max())[l]); N=normal(X,G); fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); P,f,_=nokta(V,F,5000000); pn=fn[f]; pn/=np.linalg.norm(pn,axis=1)[:,None]+1e-12; dd,ii=cKDTree(P).query(X,k=8,workers=4,distance_upper_bound=.0014); ok=np.isfinite(dd); ii=np.where(ok,ii,0); ok&=np.einsum('ijk,ik->ij',pn[ii],N)>.45; w=ok/(dd+2e-4); w=np.where(ok,w,0); t=w.sum(1); hd=(P[ii]*w[...,None]).sum(1)/np.maximum(t,1e-9)[:,None]; K=np.where((t>0)[:,None],hd-X,0)
    e=np.concatenate([G[:,:2],G[:,1:],G[:,::2]]); A=coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(len(X),)*2).tocsr(); A.data[:]=1; A=diags(1/np.asarray(A.sum(1)).ravel())@A; b=(t==0)
    for _ in range(60): K[b]=(A@K)[b]
    for _ in range(2): K=.5*K+.5*(A@K)
    print('dolu govde',len(X),len(G),'yamali oran',round(float(b.mean()),4)); return (X+K).astype(np.float32),G.astype(np.int64)
V2,F2=doldur(V2,F2)
hi_V,hi_F=V2,F2
v,f=fs.simplify(V2,F2.astype(np.int32),target_count=9000,agg=4); l,c=parcala(v,f); v,f=sec(np.asarray(v),np.asarray(f),(c==c.max())[l]); print('sade',len(v),len(f))
B=[('avuc',None)]; seg=[]   # kemikler: 0 avuc, 1-3 bas, 4-6 isaret, 7-9 orta, 10-12 yuzuk, 13-15 serce, 16 on kol
P=['bas','isaret','orta','yuzuk','serce']; Jn=np.array([[D(q) for q,_ in J[p]] for p in P]); bl=D(J['bilek'][0][0]); bs=D(J['bilek'][1][0])
def uz(X,a,b): d=b-a; t=np.clip((X-a)@d/(d@d),0,1); return np.linalg.norm(X-a-t[:,None]*d,axis=1),t
def agirlik(X):
    S=np.zeros((len(X),17)); dd=np.stack([np.min([uz(X,Jn[i,j],Jn[i,j+1])[0] for j in range(0 if i else 1,3)],0)/(.0125 if i else .015) for i in range(5)],1); fi=np.argmin(dd,1)
    for i in range(5):
        k=fi==i; x=X[k]; d=Jn[i]; ek=[]
        for j in range(3):   # her eklemde yumusak gecis (eklemin iki yonu boyunca)
            u=(d[j+1]-d[j]); u/=np.linalg.norm(u); o=(d[j]-(d[j-1] if j else (bl if i else bl*.6+d[0]*.4))); o/=np.linalg.norm(o); m=u+o; m/=np.linalg.norm(m); g=((x-d[j])@m)/([.012,.0075,.006][j] if i else [.016,.010,.008][j]); ek.append(np.clip(.5+.5*g,0,1)); ek[-1]=ek[-1]**2*(3-2*ek[-1])
        ek=np.array(ek); 
        if i==0: ya=np.clip(1.6-dd[k,0]*.55,0,1); ek=ek*ya
        w=np.stack([1-ek[0],ek[0]*(1-ek[1]),ek[0]*ek[1]*(1-ek[2]),ek[0]*ek[1]*ek[2]],1); S[k,0]=w[:,0]; S[np.ix_(k,range(1+3*i,4+3*i))]=w[:,1:]
    g=np.clip(.5-(X[:,2]-bl[2])/.022,0,1); g=g*g*(3-2*g); S*=1-g[:,None]; S[:,16]+=g; return S
S=agirlik(v); e=np.concatenate([f[:,:2],f[:,1:],f[:,::2]]); A=coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(len(v),)*2).tocsr(); A.data[:]=1; A=diags(1/np.asarray(A.sum(1)).ravel())@A
for _ in range(6): S=.5*S+.5*(A@S)
vs=v.copy()
for _ in range(8): vs=.5*vs+.5*(A@vs)
a=xatlas.Atlas(); a.add_mesh((vs*5).astype(np.float32),f.astype(np.uint32)); co=xatlas.ChartOptions(); co.max_iterations=4; co.normal_deviation_weight=.8; co.max_cost=9.; co.roundness_weight=.02; co.straightness_weight=3.; po=xatlas.PackOptions(); po.resolution=1024; po.padding=4; po.bilinear=True; a.generate(co,po); m,i,uv=a[0]; print('atlas',a.width,a.height,a.chart_count)
np.savez('eld.npz',V=v[m].astype(np.float32),F=i.astype(np.int32),U=uv,S=S[m],Jn=Jn,bl=bl,bs=bs,hV=hi_V,hF=hi_F,O=O,OLC=OLC,lo=lo,hi=hi,a0=a0,ol=ol,kz=kz)
