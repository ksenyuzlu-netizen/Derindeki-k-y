"""Asama B: her yonden derinlik kontrollu boyama. cikti: g_<ad>.png (1024) + gorler.json"""
import numpy as np,json,sys,time; from ortak import *; from PIL import Image; from scipy.ndimage import median_filter,gaussian_filter,distance_transform_edt; from scipy.spatial import cKDTree
R=1024; z=np.load('hi.npz'); V,F,L=z['V'],z['F'],z['L']; N=normal(V,F); C=np.load('renk0.npy').copy(); bil=np.where(L==1,-N[:,1]>.6,-N[:,1]>.35)
# bilinmeyen yer: yumusak, isiksiz taban rengi
for k in range(3):
    q=np.nonzero(L==k)[0]; o=q[bil[q]]; o=o[np.random.default_rng(0).permutation(len(o))[:9000]]; c=C[o]; lum=c.mean(1); ok=(lum>.05)&(lum<.42)&((c.max(1)-c.min(1))<.09); u=q[~bil[q]]; _,ii=cKDTree(V[o[ok]]).query(V[u],k=60,workers=4); C[u]=np.median(c[ok][ii],1)
C[L==3]=C[L==2]; np.save('renk1.npy',C)
G=[('b0u',0,(0,0,1.92),1.45,0,'b',.38),('b0l',0,(0,0,.66),1.45,0,'b',.42),('b180u',180,(0,0,1.92),1.45,0,'b',.72),('b180l',180,(0,0,.66),1.45,0,'b',.72),('b90u',90,(0,-.25,1.92),1.45,0,'b',.68),('b90l',90,(0,-.25,.66),1.45,0,'b',.68),('b270u',270,(0,-.25,1.92),1.45,0,'b',.68),('b270l',270,(0,-.25,.66),1.45,0,'b',.68)]
hc=V[L==1]; hm=tuple((hc.min(0)+hc.max(0))/2); ec=V[L==2]; em=tuple((ec.min(0)+ec.max(0))/2)
G+=[('h0',0,hm,.86,0,'h',0),('h180',180,hm,.86,22,'h',.70),('h90',90,hm,.86,0,'h',.62),('h270',270,hm,.86,0,'h',.62)]
G+=[('e0',0,em,.62,0,'e',0),('e180',180,em,.62,0,'e',.68),('e90',90,em,.62,0,'e',.66),('e270',270,em,.62,0,'e',.66)]
ISTEM={}
json.dump(G,open("gorler.json","w"),default=float)
T='photorealistic horror creature, worn blackened steel armor plates, wet dark grey leathery skin with muscle fibres, thick black rubber hoses and cables, scratches, grime, subtle rust, highly detailed, sharp focus, soft even studio lighting, plain grey background'
S={'b0':'front view of a biomechanical monster, '+T,'b180':'back view of a biomechanical monster, armored spine with vertebrae, cables along the back, '+T,'b90':'side view of a biomechanical monster, '+T,'b270':'side view of a biomechanical monster, '+T,'h':'%s of a monster head, black leather hood fused with an old rubber gas mask, seams, metal fittings, '+T,'e':'monstrous clawed hand in worn black leather, long black claws, creases, metal rings, macro photo, '+T}
YON={0:'front view',90:'side view',180:'back view',270:'side view'}
sec_=sys.argv[1:]
for ad,yaw,m,g,eg,par,guc in G:
    if sec_ and ad not in sec_: continue
    t0=time.time(); b=Bakis(yaw,m,g,R,R,eg); f=F if par=='b' else F[(L==(1 if par=='h' else 2))[F[:,0]]]; X,Y,_=b.iz(V); ic=(X>-9)&(X<R+9)&(Y>-9)&(Y<R+9); f=f[ic[f].all(1)]; P,fi,w=nokta(V,f,11000000); d,no=b.derin(P); k=no>=0
    c=np.einsum('ij,ijk->ik',w[no[k]],C[f[fi[no[k]]]]); n=np.einsum('ij,ijk->ik',w[no[k]],N[f[fi[no[k]]]]); bl=(w[no[k]]*bil[f[fi[no[k]]]]).sum(1)
    im=np.zeros((R,R,3),np.float32); nn=np.zeros((R,R,3),np.float32); bb=np.zeros((R,R),np.float32); im[k]=c; nn[k]=n; bb[k]=bl; dd=np.where(k,d,1e3)
    from scipy.ndimage import binary_closing; kk=binary_closing(k,iterations=2); _,(iy,ix)=distance_transform_edt(~k,return_indices=True); im,nn,bb,dd=im[iy,ix],nn[iy,ix],bb[iy,ix],dd[iy,ix]
    isik=-.55*b.ileri+.55*np.array([0,0,1])-.35*b.sag; isik/=np.linalg.norm(isik); sh=np.clip(nn@isik,0,1); cav=np.clip((gaussian_filter(np.where(kk,dd,dd[kk].mean()),9)-dd)/.012,-1,1); ton=(.45+.95*sh+.22*cav)[...,None]
    bb=gaussian_filter(bb,6)[...,None]; im=im*(bb+(1-bb)*ton); im[~kk]=.45; init=Image.fromarray((im.clip(0,1)*255).astype(np.uint8))
    dn,dx=np.percentile(dd[kk],1),np.percentile(dd[kk],99); con=np.where(kk,.25+.75*(1-((dd-dn)/(dx-dn)).clip(0,1)),0); con=Image.fromarray((con*255).astype(np.uint8)).convert('RGB'); init.save(f'i_{ad}.png'); con.save(f'd_{ad}.png')
    print(ad,round(time.time()-t0),flush=True)
