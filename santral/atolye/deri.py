"""Eldivenleri koyu yipranmis deriye, fener kapagini soyulmus boyaya cevirir. el.py ve doku_uret.py ciktisi uzerinde bir kez calisir.
python deri.py <ham Doku klasoru> <Resources>"""
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
G,O=sys.argv[1],sys.argv[2]+'/Doku'; ac=lambda n:np.asarray(Image.open(f'{G}/{n}').convert('RGB'),float)/255; rng=np.random.default_rng(5)
def gur(n,s,ax=None): x=nd.gaussian_filter(rng.standard_normal((n,n)),s,mode='wrap'); return (x-x.mean())/x.std()
kay=lambda a,n,q=94:Image.fromarray((np.clip(a,0,1)*255).round().astype(np.uint8)).save(f'{O}/{n}',quality=q,subsampling=0)
r,n,a=ac('el_r.jpg'),ac('el_n.jpg'),ac('el_a.jpg'); B=len(r); a=np.asarray(Image.fromarray((a*255).astype(np.uint8)).resize((B,B),Image.LANCZOS),float)/255
sicak=np.clip((r[:,:,0]-r[:,:,2])*9,0,1); sicak=nd.gaussian_filter(sicak,2); oy=a[:,:,0]; ort=nd.gaussian_filter(oy,14); cikinti=np.clip((oy-ort)*5+.15,0,1); oyuk=np.clip((ort-oy)*6,0,1)
# deri kirisikligi: Worley benzeri hucreler + uzun kivrimlar
def hucre(m):
    p=rng.random((m,2))*B; q=np.concatenate([p+np.array([i,j])*B for i in(-1,0,1) for j in(-1,0,1)]); from scipy.spatial import cKDTree
    y,x=np.mgrid[0:B,0:B]; d=cKDTree(q).query(np.stack([y.ravel(),x.ravel()],1),k=2,workers=4)[0]; return (d[:,1]-d[:,0]).reshape(B,B)
h1,h2=hucre(16000),hucre(2600); kir=np.clip(1-h1/2.4,0,1)*.55+np.clip(1-h2/3.2,0,1)*.9; kiv=np.clip(1-np.abs(gur(B,5)+.35*gur(B,2))*5.5,0,1)*np.clip(gur(B,24)+.4,0,1)
yuk=-(kir*.55+kiv*1.5+oyuk*1.0)*sicak; gy,gx=np.gradient(nd.gaussian_filter(yuk,.7)); N=n*2-1; N[:,:,0]-=gx*1.5; N[:,:,1]+=gy*1.5; N/=np.linalg.norm(N,axis=2)[:,:,None]+1e-6; kay(N*.5+.5,'el_n.jpg',95)
asin=np.clip(cikinti*1.2+.35*gur(B,3)+.3*gur(B,12)-.45,0,1); deri=np.array([.052,.038,.029])[None,None]*(1+.16*gur(B,18)[:,:,None])*(1-.45*kir-.4*kiv-.5*oyuk)[:,:,None]; deri=deri*(1-asin[:,:,None])+np.array([.20,.15,.105])*asin[:,:,None]*.75
yag=np.clip(gur(B,30)-.5,0,1)[:,:,None]; deri*=1-.45*yag; kumas=r*.62*(1-.4*yag); kay(deri*sicak[:,:,None]+kumas*(1-sicak[:,:,None]),'el_r.jpg')
P=a.copy(); P[:,:,1]=np.clip((.56+.10*gur(B,7)+.22*asin+.2*kiv-.16*yag[:,:,0])*sicak+(1-sicak)*.9,0.3,1); P[:,:,2]=0; kay(P,'el_a.jpg',92)
# fener: kirmizi kapak -> koyu, kosesi soyulmus metal
r,a=ac('fener_r.jpg'),ac('fener_a.jpg'); H,W=r.shape[:2]; a=np.asarray(Image.fromarray((a*255).astype(np.uint8)).resize((W,H),Image.LANCZOS),float)/255; k=np.clip((r[:,:,0]-np.maximum(r[:,:,1],r[:,:,2])-.10)*7,0,1); k=nd.gaussian_filter(k,1); g=np.asarray(gur(max(H,W),4)[:H,:W]+.6*gur(max(H,W),16)[:H,:W])
sy=np.clip((g-.75)*3,0,1)*k; l=r.mean(2); y=np.stack([l*.30+.02,l*.31+.024,l*.27+.02],2); y=y*(1-sy[:,:,None])+np.array([.34,.30,.26])*sy[:,:,None]; r=r*(1-k[:,:,None])*.62+y*k[:,:,None]+r*0; r*=(1-.35*np.clip(g*-.6,0,1))[:,:,None]; kay(r,'fener_r.jpg'); a[:,:,1]=np.clip(a[:,:,1]+.22*k*(1-sy)+.08,0,1); a[:,:,2]=a[:,:,2]*(1-k)+sy*.9; kay(a,'fener_a.jpg',92); print('DERI TAMAM')
