"""Uretilen aglari okuma, temizleme, onden/yandan izdusum. Koordinat: Blender (x sag, y arka, z yukari; yuz -y'ye bakar)."""
import numpy as np, trimesh
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
def oku(p):
    m=trimesh.load(p,process=False); V=np.asarray(m.vertices,np.float32); return np.stack([V[:,0],-V[:,2],V[:,1]],1),np.asarray(m.faces)[:,::-1]
def parcala(V,F):
    n=len(V); e=np.concatenate([F[:,:2],F[:,1:]]); k,l=connected_components(coo_matrix((np.ones(len(e),np.int8),(e[:,0],e[:,1])),(n,n)),False); return l,np.bincount(l[F[:,0]],minlength=k)
def sec(V,F,maske):
    F=F[maske[F].all(1)]; u,i=np.unique(F,return_inverse=True); return V[u],i.reshape(-1,3)
def normal(V,F):
    a=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); N=np.zeros_like(V)
    for i in range(3):
        for k in range(3): N[:,k]+=np.bincount(F[:,i],a[:,k],len(V))
    return N/(np.linalg.norm(N,axis=1)[:,None]+1e-12)
def nokta(V,F,n,seed=0):
    r=np.random.default_rng(seed); a=np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1); f=r.choice(len(F),n,p=a/a.sum()); u,v=r.random((2,n)); q=u+v>1; u[q]=1-u[q]; v[q]=1-v[q]; w=np.stack([1-u-v,u,v],1).astype(np.float32); return np.einsum('ij,ijk->ik',w,V[F[f]]),f,w
class Bakis:
    """yaw derece (0=on, 90=yaratigin solu sagdan...), dik izdusum; mrk: bakilan nokta; gen: dunya genisligi; W,H piksel"""
    def __init__(s,yaw,mrk,gen,W,H,egim=0):
        a,b=np.radians(yaw),np.radians(egim); s.W,s.H=W,H; s.ol=W/gen; s.m=np.array(mrk,float); s.ileri=np.array([-np.sin(a)*np.cos(b),np.cos(a)*np.cos(b),-np.sin(b)]); s.sag=np.array([np.cos(a),np.sin(a),0]); s.ust=np.cross(s.sag,s.ileri)
    def iz(s,P): q=P-s.m; return q@s.sag*s.ol+s.W/2, s.H/2-q@s.ust*s.ol, q@s.ileri
    def derin(s,P,buy=1):
        x,y,z=s.iz(P); X=(x).astype(int); Y=(y).astype(int); k=(X>=0)&(Y>=0)&(X<s.W)&(Y<s.H); ix=Y[k]*s.W+X[k]; o=np.argsort(-z[k]); d=np.full(s.W*s.H,np.inf); d[ix[o]]=z[k][o]; no=np.full(s.W*s.H,-1); no[ix[o]]=np.nonzero(k)[0][o]; return d.reshape(s.H,s.W),no.reshape(s.H,s.W)
def golge(b,P,N):
    d,no=b.derin(P); im=np.full((b.H,b.W),30,np.uint8); k=no>=0; n=N[no[k]]; L=-.5*b.ileri-.4*b.sag+.6*np.array([0,0,1]); L/=np.linalg.norm(L); im[k]=np.clip(60+170*np.clip(n@L,0,1),0,255); return im,d
