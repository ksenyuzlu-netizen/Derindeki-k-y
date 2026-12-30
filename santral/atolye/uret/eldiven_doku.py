"""eld.npz + poz_*.npz + eld_k.png -> Resources/Model/el_{sag,sol}.bytes, Doku/el_{r,n,a}.jpg . python eldiven_doku.py <Resources>"""
import numpy as np, sys; from ortak import *; from PIL import Image; from scipy.spatial import cKDTree; from scipy.ndimage import gaussian_filter,distance_transform_edt,binary_erosion,map_coordinates; sys.path.insert(0,'/home/user/Derindeki-k-y/santral/atolye'); import bicim
OUT=sys.argv[1]; Z=2048; HZ=1536; z=np.load('eld.npz'); V,F,U0=z['V'],z['F'],z['U']; hV,hF=z['hV'],z['hF']; hN=normal(hV,hF); U=np.stack([U0[:,0]*.75,1-(1-U0[:,1])*.75],1)
def birnormal(Vv,Fc): _,i=np.unique(np.round(Vv*1e6).astype(np.int64),axis=0,return_inverse=True); i=i.reshape(-1); W=np.zeros((i.max()+1,3)); W[i]=Vv; return normal(W,i[Fc])[i]
def teget(P,Fc,U,N):
    e1,e2=P[Fc[:,1]]-P[Fc[:,0]],P[Fc[:,2]]-P[Fc[:,0]]; d1,d2=U[Fc[:,1]]-U[Fc[:,0]],U[Fc[:,2]]-U[Fc[:,0]]; D=d1[:,0]*d2[:,1]-d2[:,0]*d1[:,1]; D=np.where(abs(D)<1e-14,1e-14,D)[:,None]; T=(e1*d2[:,1:]-e2*d1[:,1:])/D; B=(e2*d1[:,:1]-e1*d2[:,:1])/D; ar=np.linalg.norm(np.cross(e1,e2),axis=1)[:,None]; T*=ar/(np.linalg.norm(T,axis=1)[:,None]+1e-12); B*=ar/(np.linalg.norm(B,axis=1)[:,None]+1e-12); t=np.zeros_like(P); b=np.zeros_like(P)
    for i in range(3): np.add.at(t,Fc[:,i],T); np.add.at(b,Fc[:,i],B)
    t-=N*(t*N).sum(1)[:,None]; t/=np.linalg.norm(t,axis=1)[:,None]+1e-12; return t,np.where((np.cross(N,t)*b).sum(1)<0,-1.,1.)
def raster(U,Fc):
    t=np.full((Z,Z),-1,np.int32); bc=np.zeros((Z,Z,2),np.float32); p=np.stack([U[:,0]*Z-.5,(1-U[:,1])*Z-.5],1)
    for i,f in enumerate(Fc):
        a,b,c=p[f]; x0,y0=np.floor(np.minimum(np.minimum(a,b),c)).astype(int); x1,y1=np.ceil(np.maximum(np.maximum(a,b),c)).astype(int); D=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(D)<1e-9: continue
        x,y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1)); u=((x-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y-a[1]))/D; v=((b[0]-a[0])*(y-a[1])-(x-a[0])*(b[1]-a[1]))/D; k=(u>=-.02)&(v>=-.02)&(u+v<=1.02)&(x>=0)&(y>=0)&(x<Z)&(y<Z); t[y[k],x[k]]=i; bc[y[k],x[k]]=np.stack([u[k],v[k]],1)
    return t,bc
g=lambda s,q,sd:(lambda x:x/x.std())(gaussian_filter(np.random.default_rng(sd).standard_normal(s).astype(np.float32),q,mode='wrap'))
def doku():
    ao=np.zeros(len(hV),np.float32); tw=ao.copy()
    for i in range(48):
        q=1-2*(i+.5)/48; r=np.sqrt(1-q*q); a=2*np.pi*i/1.618034; dn=np.array([r*np.cos(a),r*np.sin(a),q]); up=np.array([0,0,1.]) if abs(q)<.9 else np.array([1.,0,0]); s=np.cross(dn,up); s/=np.linalg.norm(s); t=np.cross(s,dn); X=((hV@s+.2)*1100).astype(int).clip(0,439); Y=((hV@t+.2)*1100).astype(int).clip(0,439); h=(hV@dn).astype(np.float32); d=np.full(440*440,-9.,np.float32); np.maximum.at(d,Y*440+X,h); w=np.clip(hN@dn,0,1); ao+=w*(h>d[Y*440+X]-.003); tw+=w
    ao/=tw+1e-6; N=birnormal(V,F); T,W=teget(V,F,U,N); t,bc=raster(U,F); m=t>=0; f=F[t[m]]; w=np.concatenate([1-bc[m].sum(1,keepdims=True),bc[m]],1); it=lambda a:np.einsum('ij,ijk->ik',w,a[f]); P,n0,t0=it(V),it(N),it(T); n0/=np.linalg.norm(n0,axis=1)[:,None]+1e-9; t0-=n0*(t0*n0).sum(1)[:,None]; t0/=np.linalg.norm(t0,axis=1)[:,None]+1e-9; b0=np.cross(n0,t0)*W[f[:,0]][:,None]
    dd,ii=cKDTree(hV).query(P,k=5,workers=3); q=((np.einsum('ijk,ik->ij',hN[ii],n0)>.1)+1e-4)/(dd+.0002); q/=q.sum(1,keepdims=True); hn=(hN[ii]*q[...,None]).sum(1); hn/=np.linalg.norm(hn,axis=1)[:,None]+1e-9; aa=(ao[ii]*q).sum(1); tn=np.stack([(hn*t0).sum(1),(hn*b0).sum(1),np.maximum((hn*n0).sum(1),.2)],1)
    im=np.array(Image.open('eld_k.png').convert('RGB')).astype(np.float32)/255; im=np.where(im<=.04045,im/12.92,((im+.055)/1.055)**2.4); L_=im.mean(2); ic=binary_erosion(L_<.45,iterations=7); ic[int(z['a0'][1]+((z['hi'][2]-z['O'][2])-z['kz']/z['OLC'])/z['ol'][1])-8:]=False; ix=distance_transform_edt(~ic,return_distances=False,return_indices=True); im=im[ix[0],ix[1]]; lum=im.mean(2); gn=gaussian_filter(lum,28); ref=np.median(lum[ic]); im=im*((ref/(gn+.004))**.75)[...,None]; lum=np.minimum(im.mean(2),ref*3.2); im=im*(lum/(im.mean(2)+1e-6))[...,None]
    qx=P/float(z['OLC'])+z['O']; X=z['a0'][0]+(qx[:,0]-z['lo'][0])/z['ol'][0]; Y=z['a0'][1]+(z['hi'][2]-qx[:,2])/z['ol'][1]; or_=lambda a:map_coordinates(a,[Y,X],order=1,mode='nearest'); c=np.stack([or_(im[...,j]) for j in range(3)],1); inc=lum-gaussian_filter(lum,1.6); hz=gaussian_filter(lum,.8); gx,gz=or_(np.gradient(hz,axis=1)),or_(-np.gradient(hz,axis=0)); yn=np.clip((np.abs(n0[:,1])-.35)*2.5,0,1); k_=.10/ref
    eg=np.stack([gx,np.zeros_like(gx),gz],1)*k_*yn[:,None]*6; tn[:,0]-=(eg*t0).sum(1); tn[:,1]-=(eg*b0).sum(1); G1,G2=g((Z,Z),1.3,3),g((Z,Z),5,4); gy,gx=np.gradient(G1*.6+G2*1.2); tn[:,0]-=gx[m]*.10; tn[:,1]+=gy[m]*.10; tn/=np.linalg.norm(tn,axis=1)[:,None]
    G3=g((Z,Z),22,5); as_=np.clip((aa-.72)*3,0,1)*np.clip(G3[m]*.4+.35,0,1); c=c/ref*np.array([.029,.0215,.0175])*(1+.10*G2[m]+.07*G1[m])[:,None]; c=c*(1-as_[:,None]*.45)+np.array([.082,.060,.044])*as_[:,None]*.45; c*=np.clip(.35+.75*aa,0,1)[:,None]; pz=np.clip(.50+.06*G2[m]-.05*G3[m]-as_*.03-or_(inc)*k_*1.5,.3,.8)
    R=np.zeros((Z,Z,3),np.float32); Nn=R.copy(); Nn[...,2]=1; A=R.copy(); R[m]=c; Nn[m]=tn; A[m]=np.stack([np.clip(aa*1.1,0,1),pz,np.zeros(len(P))],1)
    # kol kumasi: sag serit (512 x 2048); boyuna 0.36 m, cevre .30 m
    s=(2048,508); y,x=np.mgrid[0:2048,0:508]; mm=y/2048*360; cx=x/508*300; tw=np.sin((mm*.9+cx*1.8)*2*np.pi/3.0)*.5; G4,G5,G6=g(s,1.2,7),g(s,(30,9),8),g(s,(70,30),9); col=np.array([.030,.037,.043])*(1+.16*G6+.10*G5+.10*G4+.10*tw)[...,None]; kir=np.clip(G6*.6+G5*.4-.55,0,1)[...,None]; col=col*(1-kir*.6)+np.array([.030,.022,.014])*kir*.6; dk=np.abs(cx-150)
    dik=np.clip(1-np.abs(dk-4)/.7,0,1)*(np.sin(mm*2*np.pi/3.4)>-.2); col=col*(1-dik[...,None]*.7)+np.array([.13,.10,.06])*dik[...,None]*.7; hh=tw*.10+G4*.05+G5*.35-np.clip(1-dk/1.2,0,1)*.9+np.clip(1-np.abs(dk-4)/3,0,1)*.5; gy,gx=np.gradient(hh); nk=np.stack([-gx*1.2,gy*1.2,np.ones(s)],2); nk/=np.linalg.norm(nk,axis=2)[...,None]; X0=HZ+2; R[:,X0:X0+508]=col; Nn[:,X0:X0+508]=nk; A[:,X0:X0+508]=np.stack([np.ones(s),np.full(s,.88)-kir[...,0]*.2,np.zeros(s)],2)
    dol=m.copy(); dol[:,HZ:]=True; ix=distance_transform_edt(~dol,return_distances=False,return_indices=True); sr=lambda a:np.where(a<.0031308,a*12.92,1.055*np.clip(a,1e-6,1)**(1/2.4)-.055)
    for e,a in(('r',sr(np.clip(R,0,1))),('n',Nn*.5+.5),('a',A)): Image.fromarray((np.clip(a[ix[0],ix[1]],0,1)*255).round().astype(np.uint8)).save(f'{OUT}/Doku/el_{e}.jpg',quality=92,subsampling=0)
    print('doku tamam')
def kol(c,k,r0,sd):   # bol tulum kolu; mansetin icinden baslar
    n,m=44,42; k=k/np.linalg.norm(k); u=np.cross(k,[0,0,1.]); u/=np.linalg.norm(u); v=np.cross(k,u); s=np.r_[np.linspace(-.016,.10,24),np.linspace(.10,.40,m-23)[1:]]; a=np.linspace(0,2*np.pi,n+1); q=np.random.default_rng(sd); S,A=np.meshgrid(s,a,indexing='ij'); r=np.interp(S,[-.016,.004,.022,.10,.40],[r0*.86,r0*.96,r0*1.16,r0*1.34,r0*1.75]); kat=np.zeros_like(S)
    for i in range(30): s0,a0,ge,eg=q.uniform(.012,.30),q.uniform(0,6.28),q.uniform(.5,1.3),q.uniform(-.018,.018); da=(A-a0+np.pi)%(2*np.pi)-np.pi; e=S-s0-eg*da; w=.0055+.02*s0; kat+=np.exp(-(e/w)**2-(da/ge)**2)*(0.0075+.022*s0)*q.uniform(.6,1.)-.6*np.exp(-((e-1.7*w)/w)**2-(da/ge)**2)*(.0065+.020*s0)
    r=r+kat*np.clip((S-.004)/.02,0,1); P=c+S[...,None]*k+(r*np.cos(A))[...,None]*u+(r*np.sin(A))[...,None]*v; U=np.stack([.7515+A/(2*np.pi)*.247,1-(S+.016)/.416],2); i=lambda y,x:y*(n+1)+x; Fc=np.array([t for y in range(m-1) for x in range(n) for t in((i(y,x),i(y+1,x),i(y+1,x+1)),(i(y,x),i(y+1,x+1),i(y,x+1)))]); P=P.reshape(-1,3); a_=P[Fc]; d=((a_.mean(1)-c)-((a_.mean(1)-c)@k)[:,None]*k); 
    if (np.cross(a_[:,1]-a_[:,0],a_[:,2]-a_[:,0])*d).sum()<0: Fc=Fc[:,::-1]
    return P,Fc,U.reshape(-1,2)
def disari(X,p):   # esyanin icinde kalan deriyi yuzeye iter
    sd,H=p['sd'],float(p['H']); G=np.gradient(gaussian_filter(sd,1.),H); e=np.concatenate([F[:,:2],F[:,1:],F[:,::2]]); _,q=np.unique(np.round(V*1e6).astype(np.int64),axis=0,return_inverse=True); q=q.reshape(-1); say=np.bincount(q)
    for t in range(6):
        c=((X-p['sl'])/H).T; ic=((c>1).all(0)&(c<np.array(sd.shape)[:,None]-2).all(0)); s=np.where(ic,map_coordinates(sd,c,order=1,mode='nearest'),1.); g_=np.stack([map_coordinates(k,c,order=1,mode='nearest') for k in G],1); g_/=np.linalg.norm(g_,axis=1)[:,None]+1e-9; m=np.clip(.0009-s,0,.004); D=g_*m[:,None]
        if t<3:   # komsulari da biraz tasi: keskin cukur kalmasin
            K=D.copy(); n=np.ones(len(X)); [(np.add.at(K,e[:,a],D[e[:,1-a]]),np.add.at(n,e[:,a],1)) for a in(0,1)]; D=np.where((m>0)[:,None],D,K/n[:,None]*.8)
        D=np.stack([np.bincount(q,D[:,k])/say for k in range(3)],1)[q]; X=X+D
    return X
def model():
    u=lambda p:np.stack([-p[:,0],p[:,2],-p[:,1]],1)
    for ad in('sag','sol'):
        p=np.load(f'poz_{ad}.npz'); X=np.einsum('nk,nki->ni',z['S'],np.einsum('kij,nj->nki',p['R'],V*p['ay'])+p['T'][None]); X=disari(X,p); f=F if ad=='sol' else F[:,::-1]; R16,T16=p['R'][16],p['T'][16]; al=R16@(z['bs']*p['ay'])+T16; ust=R16@(z['bl']*p['ay'])+T16; k=al-ust; c=al+k/np.linalg.norm(k)*0; kP,kF,kU=kol(c,k,.0300,5 if ad=='sag' else 9)
        P=np.r_[X,kP]; Fc=np.r_[f,kF+len(X)]; Uv=np.r_[U,kU]; Q=u(P); Fu=Fc[:,::-1]; N=birnormal(Q,Fu); T,W=teget(Q,Fu,Uv,N); print(ad,bicim.yaz(f'{OUT}/Model/el_{ad}.bytes',dict(P=Q.astype(np.float32),N=N,T=np.concatenate([T,W[:,None]],1),UV=Uv,F=Fu)),Q.min(0).round(3),Q.max(0).round(3),'hacim',np.einsum('ij,ij->i',Q[Fu[:,0]],np.cross(Q[Fu[:,1]],Q[Fu[:,2]])).sum())
if __name__=='__main__': model(); 'yalnizmodel' in sys.argv or doku()
