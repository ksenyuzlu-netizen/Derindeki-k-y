"""Gurultu, parcacik atlasi ve yaratik dokularinin kopyasi. python doku_uret.py <yaratik klasoru> <maske klasoru> <Resources/Doku>"""
import sys,numpy as np
from PIL import Image, ImageDraw, ImageFilter
Y,M,O=sys.argv[1:4]; rng=np.random.default_rng(3); B=512
f=np.hypot(np.fft.fftfreq(B)[:,None],np.fft.fftfreq(B)[None])*B; f[0,0]=1
def gur(us,alt=1.):
    x=np.fft.ifft2(np.fft.fft2(rng.standard_normal((B,B)))*np.where(f<alt,0,f**-us)).real; r=x.ravel().argsort().argsort().reshape(B,B)/(B*B-1); x=(x-x.mean())/x.std(); return np.clip(.5+.19*x,0,1)*.8+r*.2
Image.fromarray((np.stack([gur(1.35,2),gur(1.35,2),gur(1.35,2),rng.random((B,B))],2)*255).astype(np.uint8),'RGBA').save(f'{O}/gurultu.png')
K=128; A=np.zeros((512,512,4),np.float32); A[:,:,:3]=1; yy,xx=np.mgrid[0:K,0:K]; x=(xx+.5)/K*2-1; y=(yy+.5)/K*2-1; r=np.hypot(x,y); a=np.arctan2(y,x)
def koy(i,al,renk=1.): A[(i//4)*K:(i//4+1)*K,(i%4)*K:(i%4+1)*K,3]=np.clip(al,0,1); A[(i//4)*K:(i//4+1)*K,(i%4)*K:(i%4+1)*K,:3]=np.clip(renk,0,1)[...,None] if np.ndim(renk) else renk
for i in range(4):
    g=gur(1.7,2)[::2,::2][:K,:K]; g2=gur(1.2,4)[:K,:K]; k=np.clip(1.05-r-(g-.5)*.9,0,1); koy(i,np.clip(k*1.6,0,1)**1.5*np.clip(.35+g2*.9,0,1)*np.clip((1-r)*4,0,1),np.clip(.62+(g2-.5)*.9-y*.22,0,1))
koy(4,np.exp(-r*r*7)*np.clip((1-r)*6,0,1)); koy(5,np.exp(-(x/.28)**2)*np.clip(1-np.abs(y),0,1)**.6); koy(6,np.clip((.8-np.hypot(x*1.5,y))*7,0,1)); koy(7,np.exp(-((r-.7)/.08)**2))
for i,s in((8,5),(9,7)):
    ph=rng.uniform(0,6); l=.42+.30*np.abs(np.cos(a*s/2+ph))**3+.10*np.cos(a*3+ph*2); koy(i,np.clip((l-r)/l*1.7,0,1)**1.3+np.exp(-r*r*22))
n=gur(1.1,4)[:K,:K]; koy(10,np.clip((.42+(n-.5)*.5-r)*9,0,1)+np.clip((.85+(n-.5)*1.2-r)*1.6,0,1)*.45,np.clip((r-.18)*2.2,.1,1)); koy(11,np.exp(-r*r*9)*np.clip((1-r)*5,0,1))
im=Image.new('L',(K*4,K*4),0); d=ImageDraw.Draw(im)
def yar(px,py,an,w,n):
    for _ in range(n):
        an+=rng.normal(0,.33); q=rng.uniform(14,30); nx,ny=px+np.cos(an)*q,py+np.sin(an)*q; d.line((px,py,nx,ny),fill=255,width=max(1,int(w))); px,py=nx,ny; w*=.86
        if rng.random()<.35 and n>3: yar(px,py,an+rng.choice([-1,1])*rng.uniform(.5,1),w*.7,n//2)
for i in range(11): yar(K*2,K*2,i*2*np.pi/11+rng.normal(0,.15),8,9)
c=np.asarray(im.filter(ImageFilter.GaussianBlur(1.6)).resize((K,K),Image.LANCZOS))/255.; koy(12,np.clip(c*1.25+np.exp(-r*r*16)*.7,0,1)*np.clip((1-r)*5,0,1))
Image.fromarray((A*255).astype(np.uint8),'RGBA').save(f'{O}/parcacik.png')
for a_,b in(('yaratik_renk','yaratik_r'),('yaratik_normal','yaratik_n'),('yaratik_arm','yaratik_a'),('parca_renk','parca_r'),('parca_normal','parca_n'),('parca_arm','parca_a'),('maske_renk','maske_r')): Image.open(f'{Y}/{a_}.png').convert('RGB').save(f'{O}/{b}.jpg',quality=94,subsampling=0)
for a_,b in(('nor_gl','maske_n'),('arm','maske_a')): Image.open(f'{M}/old_gas_mask_{a_}_1k.jpg').convert('RGB').save(f'{O}/{b}.jpg',quality=94,subsampling=0)
