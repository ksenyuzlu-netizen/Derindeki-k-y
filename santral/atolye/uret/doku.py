"""Asama C: gorunusleri atlasa pisir. cikti: yaratik_{r,n,a}.png (govde) maske_{r,n,a}.png (bas+el); arm: r=kapanma g=puruz b=metal, b>.95 = goz cami"""
import numpy as np,json,sys; from ortak import *; from PIL import Image; from scipy.spatial import cKDTree; from scipy.ndimage import gaussian_filter,distance_transform_edt,binary_erosion,map_coordinates
Z=int(sys.argv[1]) if len(sys.argv)>1 else 2048
z=np.load('hi.npz'); V,F,L=z['V'],z['F'],z['L']; N=normal(V,F); lo=np.load('lo.npz'); C=np.load('renk1.npy'); G=json.load(open('gorler.json'))
# kapanma (AO): 60 yonden derinlik
ao=np.zeros(len(V),np.float32); tw=np.zeros(len(V),np.float32); g=(1+5**.5)/2
for i in range(60):
    q=1-2*(i+.5)/60; r=np.sqrt(1-q*q); a=2*np.pi*i/g; dn=np.array([r*np.cos(a),r*np.sin(a),q]); up=np.array([0,0,1.]) if abs(q)<.9 else np.array([1.,0,0]); s=np.cross(dn,up); s/=np.linalg.norm(s); t=np.cross(s,dn); c=max(.0,1)
    X=((V@s+1.7)*150).astype(int); Y=((V@t+3.0)*150).astype(int); X=X.clip(0,519); Y=Y.clip(0,899); h=V@dn; d=np.full(520*900,-9.,np.float32); np.maximum.at(d,Y*520+X,h.astype(np.float32)); w=np.clip(N@dn,0,1); ao+=w*(h>d[Y*520+X]-.022); tw+=w
ao=ao/(tw+1e-6); print('ao',ao.mean())
def raster(U,Fc,W_):
    t=np.full((Z,Z),-1,np.int32); bc=np.zeros((Z,Z,2),np.float32); p=np.stack([U[:,0]*Z-.5,(1-U[:,1])*Z-.5],1)
    for i,f in enumerate(Fc):
        a,b,c=p[f]; x0,y0=np.floor(np.minimum(np.minimum(a,b),c)).astype(int); x1,y1=np.ceil(np.maximum(np.maximum(a,b),c)).astype(int); D=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(D)<1e-9: continue
        x,y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1)); u=((x-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y-a[1]))/D; v=((b[0]-a[0])*(y-a[1])-(x-a[0])*(b[1]-a[1]))/D; k=(u>=-.01)&(v>=-.01)&(u+v<=1.01)&(x>=0)&(y>=0)&(x<Z)&(y<Z); t[y[k],x[k]]=i; bc[y[k],x[k]]=np.stack([u[k],v[k]],1)
    return t,bc
def teget(Vv,Fc,U,Nn):
    e1,e2=Vv[Fc[:,1]]-Vv[Fc[:,0]],Vv[Fc[:,2]]-Vv[Fc[:,0]]; d1,d2=U[Fc[:,1]]-U[Fc[:,0]],U[Fc[:,2]]-U[Fc[:,0]]; D=d1[:,0]*d2[:,1]-d2[:,0]*d1[:,1]; D=np.where(abs(D)<1e-12,1e-12,D)[:,None]; T=(e1*d2[:,1:]-e2*d1[:,1:])/D; B=(e2*d1[:,:1]-e1*d2[:,:1])/D; ar=np.linalg.norm(np.cross(e1,e2),axis=1)[:,None]; T=T/(np.linalg.norm(T,axis=1)[:,None]+1e-9)*ar; B=B/(np.linalg.norm(B,axis=1)[:,None]+1e-9)*ar; Tv=np.zeros_like(Vv); Bv=np.zeros_like(Vv)
    for i in range(3): np.add.at(Tv,Fc[:,i],T); np.add.at(Bv,Fc[:,i],B)
    Tv-=Nn*(Tv*Nn).sum(1)[:,None]; Tv/=np.linalg.norm(Tv,axis=1)[:,None]+1e-9; return Tv,np.where((np.cross(Nn,Tv)*Bv).sum(1)<0,-1.,1.)
def kosenormal(Vv,Fc):   # UV'de ayrilan koseler ortak normal
    _,i=np.unique(np.round(Vv*1e5).astype(np.int64),axis=0,return_inverse=True); i=i.reshape(-1); f=i[Fc]; U=np.zeros((i.max()+1,3)); U[i]=Vv; return normal(U,f)[i]
SON={}
def pisir(adlar,parca,bakislar,cikti):
    A={k:np.zeros((Z,Z,n),np.float32) for k,n in(('c',3),('n',3),('a',1))}; top=np.zeros((Z,Z),bool)
    for ad,k in adlar:
        Vv,Fc,U=lo[ad+'V'],lo[ad+'F'],lo[ad+'U']; Nn=kosenormal(Vv,Fc); T,W=teget(Vv,Fc,U,Nn); SON[ad+'N'],SON[ad+'T'],SON[ad+'W']=Nn,T,W
        t,bc=raster(U,Fc,Z); m=t>=0; f=Fc[t[m]]; w=np.concatenate([1-bc[m].sum(1,keepdims=True),bc[m]],1).astype(np.float32); it=lambda a:np.einsum('ij,ijk->ik',w,a[f]); P,n0,t0=it(Vv),it(Nn),it(T); n0=n0/(np.linalg.norm(n0,axis=1)[:,None]+1e-9); w0=W[f[:,0]]
        ids=np.nonzero(L==k)[0]; dd,ii=cKDTree(V[ids]).query(P,k=4,workers=4); uy=np.einsum('ijk,ik->ij',N[ids][ii],n0)>.1; q=(uy+1e-4)/(dd+.0006); q/=q.sum(1,keepdims=True); hn=(N[ids][ii]*q[...,None]).sum(1); hn/=np.linalg.norm(hn,axis=1)[:,None]+1e-9; hp=(V[ids][ii]*q[...,None]).sum(1); aa=(ao[ids][ii]*q).sum(1); cc=(C[ids][ii]*q[...,None]).sum(1)
        kopma=dd[:,0]>.02; hn[kopma]=n0[kopma]; hp[kopma]=P[kopma]
        t0-=n0*(t0*n0).sum(1)[:,None]; t0/=np.linalg.norm(t0,axis=1)[:,None]+1e-9; b0=np.cross(n0,t0)*w0[:,None]; tn=np.stack([(hn*t0).sum(1),(hn*b0).sum(1),np.maximum((hn*n0).sum(1),.12)],1); tn/=np.linalg.norm(tn,axis=1)[:,None]+1e-9
        R_=np.zeros((len(P),3)); Wt=np.full(len(P),2e-4); R_+=cc*2e-4; yn=(hn*.5+n0*.5); yn/=np.linalg.norm(yn,axis=1)[:,None]
        for g_ in G:
            gad,yaw,mm,gen,eg,par,guc=g_
            if par!=('b','h','e')[k]: continue
            b=Bakis(yaw,mm,gen,1024,1024,eg); im=np.asarray(Image.open(f'g_{gad}.png' if __import__('os').path.exists(f'g_{gad}.png') else f'i_{gad}.png').convert('RGB')).astype(np.float32)/255; b2=Bakis(yaw,mm,gen,420,420,eg); ok=np.ones(len(V),bool) if par=='b' else L==k; vv=V[ok]; x,y,_=b2.iz(vv); s=(x>0)&(y>0)&(x<420)&(y<420); dp,no=b2.derin(vv[s]); sil=no>=0; from scipy.ndimage import binary_closing; sil=binary_closing(sil,iterations=2); from scipy.ndimage import minimum_filter; dp=minimum_filter(dp,3); ke=distance_transform_edt(sil)*(1024/420); ms=np.asarray(Image.fromarray(sil).resize((1024,1024)),bool); tur=(im.max(2)-im.min(2))>.35; gr=im.mean(2,keepdims=True); im=np.where(tur[...,None],im,gr+(im-gr)*.75); kz=.20/np.median(im.mean(2)[ms&~tur]); im=np.where(tur[...,None],im,im**(1.0)*kz); print(gad,'kazanc',round(kz,2))
            x,y,h=b2.iz(hp); ic=(x>1)&(y>1)&(x<418)&(y<418); X,Y=x.astype(int).clip(0,419),y.astype(int).clip(0,419); vis=ic&(h<dp[Y,X]+.016+.02*(1-np.clip(-(yn@b.ileri),0,1))); fc=np.clip(-(yn@b.ileri)-.12,0,1)**3.2; kn=np.clip((ke[Y,X]-3)/9,0,1)*np.clip(np.minimum(np.minimum(x,419-x),np.minimum(y,419-y))/14,0,1); ww=vis*fc*kn*({0:2.6}.get(yaw,1))
            x,y,_=b.iz(hp); s=ww>1e-5; c=np.stack([map_coordinates(im[...,j],[y[s]-.5,x[s]-.5],order=1,mode='nearest') for j in range(3)],1); R_[s]+=c*ww[s,None]; Wt[s]+=ww[s]
        print(ad,'kaplama',(Wt>.003).mean().round(3)); R_/=Wt[:,None]; A['c'][m]=R_; A['n'][m]=tn; A['a'][m]=aa[:,None]; top|=m
        if k==1:   # goz camlari: turuncu + ondeki iki daire
            goz=np.zeros((Z,Z),bool); r,g3,b3=R_.T; Q=(P/float(z['OL'])-[0,0,.9535]-z['T1'])@np.linalg.inv(z['A1']).T; e=np.minimum(np.hypot(Q[:,0]+.183,Q[:,2]-.115),np.hypot(Q[:,0]-.235,Q[:,2]-.115)); goz[m]=(e<.128)&(Q[:,1]<-.50)&(hn[:,1]<-.2); print('goz pikseli',goz.sum())
    _,(iy,ix)=distance_transform_edt(~top,return_indices=True); A={k:v[iy,ix] for k,v in A.items()}; c=A['c']; lum=c.mean(2); gen=gaussian_filter(lum,Z/40); inc=lum-gaussian_filter(lum,Z/500)
    # isigi duzle: genis parlaklik farkini yari yariya al
    ref=np.median(lum[top]); duz=c*((ref/(gen+.03))**.6)[...,None]*(.24/ref); metal=np.clip((lum-.34)*2.5,0,1)*np.clip(1-(c.max(2)-c.min(2))*7,0,1)
    h_=gaussian_filter(lum,Z/2048*.8); gx=np.gradient(h_,axis=1); gy=-np.gradient(h_,axis=0); n=A['n'].copy(); n[...,0]-=gx*3.2*Z/2048; n[...,1]-=gy*3.2*Z/2048; n/=np.linalg.norm(n,axis=2)[...,None]
    pur=np.clip(.72-.40*np.clip(lum-.18,0,.6)-1.3*np.clip(inc,-.1,.14),.34,.95); a=np.stack([np.clip(A['a'][...,0]*1.15,0,1),pur,metal*.55],2)
    if cikti=='maske': gg=gaussian_filter(goz.astype(np.float32),.6)>.5; a[gg]=[1,.1,1]; n[gg]=n[gg]*[.35,.35,1]; n/=np.linalg.norm(n,axis=2)[...,None]; duz[gg]=np.clip(c[gg]*1.25,0,1); np.save('goz.npy',gg)
    s=lambda x,e:Image.fromarray((np.clip(x,0,1)*255+.5).astype(np.uint8)).save(f'{cikti}_{e}.png'); s(duz,'r'); s(n*.5+.5,'n'); s(a,'a')
pisir([('govde',0)],'b',None,'yaratik'); pisir([('bas',1),('el',2)],'he',None,'maske'); np.savez('lo2.npz',**{k:lo[k] for k in lo.files},**SON)
