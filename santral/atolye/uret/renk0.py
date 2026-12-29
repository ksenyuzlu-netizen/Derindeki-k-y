"""Asama A: tasarim resimlerinin rengini yuksek aga yansit (gorunmeyen yer: 3B en yakin renk). cikti: renk0.npy (kose basina sRGB)"""
import numpy as np; from ortak import *; from PIL import Image; from scipy.spatial import cKDTree
z=np.load('hi.npz'); V,L=z['V'],z['L']; OL=float(z['OL']); C=np.zeros((len(V),3),np.float32)
def yansit(resim,ham,Q,en):
    im=np.asarray(Image.open(resim).convert('RGB')).astype(np.float32)/255; H,W=im.shape[:2]; m=(im.min(2)<.965); 
    from scipy.ndimage import binary_opening,binary_erosion; m=binary_opening(m,iterations=2); y,x=np.nonzero(m); x0,x1,y0,y1=x.min(),x.max(),y.min(),y.max()
    V0,F0=temizle(*oku(ham),en); a,b=V0.min(0),V0.max(0); sx=(x1-x0)/(b[0]-a[0]); sz=(y1-y0)/(b[2]-a[2]); print(resim,'olcek',round(sx,1),round(sz,1))
    P,_,_=nokta(V0,F0,3000000); R=500; g=lambda p:(((p[:,0]-a[0])*R/2).astype(int).clip(0,R*2),((b[2]-p[:,2])*R/2).astype(int).clip(0,R*2)); d=np.full((R*2+1,R*2+1),9.); X,Y=g(P); np.minimum.at(d,(Y,X),P[:,1])
    X,Y=g(Q); gor=Q[:,1]<d[Y,X]+.018; px=(Q[:,0]-a[0])*sx+x0; py=(b[2]-Q[:,2])*sz+y0; xi,yi=px.round().astype(int).clip(0,W-1),py.round().astype(int).clip(0,H-1); gor&=binary_erosion(m,iterations=4)[yi,xi]; c=im[yi,xi]; return gor,c
def temizle(V,F,en): l,c=parcala(V,F); return sec(V,F,(c>=en)[l])
def doldur(Q,N,gor,c):
    ok=gor&(N[:,1]<-.25); t=cKDTree(np.c_[Q[ok]]); u=~ok; q=Q[u]; dd,ii=t.query(q,k=12,workers=4); w=1/(dd+.01)**2; c=c.copy(); c[u]=(c[ok][ii]*w[...,None]).sum(1)/w.sum(1)[:,None]; print('gorunen',ok.mean()); return c
N=normal(V,z['F']); raw=V/OL-[0,0,.9535]
k=L==0; g,c=yansit('g1t.png','govde1.ply',raw[k],5000); C[k]=doldur(raw[k],N[k],g,c)
k=L==1; Q=(raw[k]-z['T1'])@np.linalg.inv(z['A1']).T; g,c=yansit('h1.png','kafa.ply',Q,5000); C[k]=doldur(Q,N[k],g,c)
k=L==2; Q=(raw[k]-z['T2'])@np.linalg.inv(z['A2']).T; g,c=yansit('k1.png','el.ply',Q,1300); C[k]=doldur(Q,N[k],g,c); C[L==3]=C[k]
np.save('renk0.npy',C)
