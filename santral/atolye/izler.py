"""Duvar ve yer izleri: el izleri, pence cizikleri, sayi cizgileri, komur cizimler, surunme izi, is, yag, sizinti. Hepsi burada cizilir.
python izler.py <Resources>   -> Doku/izler.png , Model/izler.bytes"""
import sys,math,numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as nd
import bicim
O=sys.argv[1]; B=2048; K=512; A=np.zeros((B,B,4),np.float32); rng=np.random.default_rng(12)
def gur(n,s): x=nd.gaussian_filter(rng.standard_normal((n,n)),s,mode='wrap'); return (x-x.mean())/x.std()
def koy(i,al,renk): y,x=(i//4)*K,(i%4)*K; e=np.ones((K,K)); q=24; r=np.minimum(np.arange(K),np.arange(K)[::-1])/q; e=np.clip(np.minimum(r[:,None],r[None]),0,1); A[y:y+K,x:x+K,3]=np.clip(al*e,0,1); A[y:y+K,x:x+K,:3]=renk
def el(kaydir=0.,uzun=1.,sag=True):
    """is ve yagla basilmis bir el; kaydir>0: asagi suruklenmis"""
    im=Image.new('L',(K,K),0); d=ImageDraw.Draw(im); c=(256,320)
    d.ellipse((186,262,322,400),fill=235); d.ellipse((205,300,262,404),fill=255)
    for a,l,w,dx in((-24,118,25,-56),(-8,150,27,-19),(7,142,26,19),(22,104,23,53)):
        x0,y0=c[0]+dx,276; l*=uzun; px,py=x0,y0
        for t0,t1 in((.06,.36),(.42,.68),(.74,1.)):   # parmak bogumlari ayri basar
            p=[(x0+math.sin(math.radians(a))*l*t,y0-math.cos(math.radians(a))*l*t) for t in(t0,t1)]; d.line(p,fill=255,width=w)
            for q in p: d.ellipse((q[0]-w/2,q[1]-w/2,q[0]+w/2,q[1]+w/2),fill=255)
        if uzun>1.2: u=(x0+math.sin(math.radians(a))*l*1.0,y0-math.cos(math.radians(a))*l); d.polygon([(u[0]-w/2,u[1]),(u[0]+w/2,u[1]),(u[0]+math.sin(math.radians(a))*46,u[1]-54)],fill=255)
    p=[(312,330),(366,286),(392,248)]; d.line(p,fill=255,width=29,joint='curve'); [d.ellipse((q[0]-14,q[1]-14,q[0]+14,q[1]+14),fill=255) for q in p]
    a=np.asarray(im.filter(ImageFilter.GaussianBlur(3)),float)/255
    if not sag: a=a[:,::-1]
    if kaydir>0:
        y=a.copy(); n=int(kaydir*K)
        for k in range(1,n,3): y=np.maximum(y,np.roll(a,k,0)*np.clip(1-k/n,0,1)**.8*.86*(np.arange(K)[:,None]>=k))
        s=np.clip(.75+.5*nd.gaussian_filter1d(rng.standard_normal(K),1.6)[None],.1,1.2); a=np.maximum(a,y*s)
    g=gur(K,2)*.22+gur(K,9)*.25; return np.clip(a*(.92+g)*1.05,0,1)
KOY=np.array([.045,.034,.026]); IS=np.array([.03,.03,.03])
koy(0,el()*.92,KOY); koy(1,el(sag=False)*.9,KOY); koy(2,el(.42)*.95,KOY); koy(3,el(.34,1.5,False)*.97,KOY)
yy,xx=np.mgrid[0:K,0:K]/K
def pence(n,egri,sap):
    a=np.zeros((K,K)); hz=np.zeros((K,K))
    for i in range(n):
        x=.24+.52*i/(n-1)+egri*(yy-.5)+.03*np.sin(yy*5+i)+rng.uniform(-.01,.01); w=.011*np.clip(np.sin(np.pi*np.clip((yy-.05-.04*rng.random())/(.82+.08*rng.random()),0,1)),0,1)**.6*(1+.4*nd.gaussian_filter1d(rng.standard_normal(K),4)[:,None])
        f=np.abs(xx-x); a=np.maximum(a,np.clip((w-f)/.004,0,1)); hz=np.maximum(hz,np.exp(-(f/.022)**2)*(w>.002)*.35)
    return np.clip(a+hz*(1+.5*gur(K,3)),0,1)
koy(4,pence(4,.16,1)*.95,IS*.6); koy(5,pence(5,-.22,1)*.95,IS*.6)
def komur(f,w=11):
    im=Image.new('L',(K*2,K*2),0); d=ImageDraw.Draw(im)
    def cz(P,k=1.):
        q=[]
        for a,b in zip(P,P[1:]): m=max(2,int(math.dist(a,b)/14)); q+=[(a[0]+(b[0]-a[0])*t/m+rng.normal(0,1.6),a[1]+(b[1]-a[1])*t/m+rng.normal(0,1.6)) for t in range(m)]
        q.append(P[-1]); d.line([(x*2,y*2) for x,y in q],fill=255,width=int(w*2*k),joint='curve')
    f(cz); a=np.asarray(im.filter(ImageFilter.GaussianBlur(2)).resize((K,K),Image.LANCZOS),float)/255; return np.clip(a*np.clip(.72+gur(K,1.2)*.34+gur(K,6)*.22,0,1)+nd.gaussian_filter(a,7)*.12,0,1)
def cizgiler(cz):   # gunleri sayan cizgiler: sonlara dogru bozulur
    for s in range(3):
        for g in range(4):
            x0,y0=50+g*112,70+s*140; n=5 if s*4+g<10 else 3 if s*4+g==10 else 0
            for i in range(min(n,4)): cz([(x0+i*18+rng.normal(0,2+s*2),y0+rng.normal(0,5)),(x0+i*18+rng.normal(0,3+s*3),y0+88+rng.normal(0,8+s*5))])
            if n==5: cz([(x0-12,y0+70),(x0+70,y0+18)])
koy(6,komur(cizgiler,7)*.9,IS)
C=lambda cx,cy,rx,ry,a0,a1,n=26:[(cx+rx*math.cos(math.radians(a0+(a1-a0)*i/n)),cy+ry*math.sin(math.radians(a0+(a1-a0)*i/n))) for i in range(n+1)]
def goz(cz):    # kor: ustu cizilmis goz; altinda dalga dalga ses
    cz(C(150,190,105,70,180,360)); cz(C(150,190,105,62,0,180)); cz(C(150,190,30,30,0,370)); cz([(52,276),(250,100)],1.5); cz([(56,104),(250,280)],1.5)
    cz(C(372,170,62,82,-170,60)); cz([(402,240),(376,268),(368,312)]); cz(C(352,300,22,24,20,190)); cz(C(376,172,30,42,-160,70)); [cz(C(300,190,r,r*1.3,130,230)) for r in(26,50)]
    [cz(C(120+i*96,430,46,26*(1+i*.35),180,360)) for i in range(4)]
koy(7,komur(goz,9)*.92,IS)
def cizim(cz):  # sudaki buyuk govde, gogsunde ates, ustune inen simsek; kenarda kolu indiren kucuk insan
    cz([(190,300),(176,190),(200,130),(250,120),(284,150),(290,220),(268,300)],1.5); cz(C(240,92,28,34,0,370),1.4); cz([(180,180),(120,250),(104,330)],1.4); cz([(286,180),(338,250),(350,330)],1.4); cz(C(236,190,17,17,0,370),1.8); [cz([(236+26*math.cos(t),190+26*math.sin(t)),(236+44*math.cos(t),190+44*math.sin(t))],.7) for t in np.arange(0,6.28,.8)]
    for k in range(3): cz([(40+i*22,356+k*34+(9 if i%2 else -9)) for i in range(17)])
    cz([(330,20),(286,150-30),(322,140),(268,300),(300,290),(250,372)],1.3); cz(C(450,250,13,14,0,370)); cz([(450,264),(450,320),(436,366)]); cz([(450,320),(466,366)]); cz([(450,282),(478,262)]); cz([(478,226),(478,290)],1.6)
koy(8,komur(cizim,8)*.92,IS)
# surunme izi (boyuna), sizinti, catlak, yag, is
n=nd.gaussian_filter1d(rng.standard_normal((K,K)),26,0); n=n/n.std(); iz=np.clip(np.exp(-((xx-.36+.03*np.sin(yy*7))/.075)**2)+np.exp(-((xx-.66+.03*np.sin(yy*6+2))/.06)**2),0,1); koy(9,np.clip(iz*(.62+.28*n+gur(K,5)*.12),0,1)*.85,np.array([.10,.075,.055]))
s=np.zeros((K,K))
for i in range(26): x=rng.uniform(.1,.9); L=rng.uniform(.3,.95); s=np.maximum(s,np.exp(-((xx-x-.006*np.sin(yy*20+i))/rng.uniform(.008,.03))**2)*np.clip((L-yy)*4,0,1)*rng.uniform(.4,1))
koy(10,np.clip(s*(1-.5*yy)+np.exp(-(yy/.1)**2)*.6,0,1)*.7,np.array([.16,.10,.055]))
im=Image.new('L',(K,K),0); d=ImageDraw.Draw(im)
def yar(px,py,an,w,m):
    for _ in range(m):
        an+=rng.normal(0,.36); q=rng.uniform(12,26); nx,ny=px+math.cos(an)*q,py+math.sin(an)*q; d.line((px,py,nx,ny),fill=255,width=max(1,int(w))); px,py=nx,ny; w*=.9
        if rng.random()<.3 and m>4: yar(px,py,an+rng.choice([-1,1])*rng.uniform(.5,1.1),w*.7,m//2)
for i in range(7): yar(256,240,i*.9+rng.uniform(-.2,.2),7,12)
koy(11,np.clip(np.asarray(im.filter(ImageFilter.GaussianBlur(1.2)),float)/255*1.2,0,1)*.95,IS*.5)
r=np.hypot(xx-.5,yy-.5)*2
for i,k in((12,.95),(13,.8)): g=gur(K,34)*.17+gur(K,11)*.05; koy(i,np.clip((.72+g-r)*9,0,1)*k,np.array([.05,.045,.04]))
g=gur(K,22)*.16; a_=np.arctan2(yy-.5,xx-.5); isin=np.clip(1+.35*np.sin(a_*11+gur(K,30)),.4,1.4); koy(14,np.clip((1-r+g)*1.3,0,1)**1.4*isin*.95,IS*.5)
koy(15,np.clip(el(.5,1.55)+el(.3,1.4,False)*.9,0,1),KOY)
im=(np.clip(A,0,1)*255).astype(np.uint8); Image.fromarray(im,'RGBA').resize((1024,1024),Image.LANCZOS).save(f'{O}/Doku/izler.png',optimize=True)
# ---- yerlesim: Unity ekseni (x sag, y yukari, z ileri)
V=[];N=[];T=[];U=[];F=[]
def q(i,c,n,yk,en,boy,don=0.,ay=False,uz=1):
    """i: hucre, c: merkez, n: yuzey yonu, yk: iz icin yukari, en/boy metre, don derece"""
    c=np.array(c,float); n=np.array(n,float); yk=np.array(yk,float); x=np.cross(yk,n); x/=np.linalg.norm(x); d_=math.radians(don); a=x*math.cos(d_)+yk*math.sin(d_); b=yk*math.cos(d_)-x*math.sin(d_); c=c+n*.006; k=len(V)
    u0,v0=(i%4)/4+.004,1-(i//4)/4-.004; e=.25-.008
    for sx,sy in((-1,-1),(-1,1),(1,1),(1,-1)): V.append(c+a*sx*en/2+b*sy*boy/2); N.append(n); T.append((*a,1)); U.append((u0+e*((1-sx)/2 if ay else (1+sx)/2),v0-e*(1-sy)/2))
    F.extend([(k,k+1,k+2),(k,k+2,k+3)])
Y=(0,1,0); R=lambda a,b:rng.uniform(a,b)
SOL=lambda i,y,z,s,d=0,b=None:q(i,(-1.70,y,z),(1,0,0),Y,s,b or s,d); SAG=lambda i,y,z,s,d=0,b=None:q(i,(1.70,y,z),(-1,0,0),Y,s,b or s,d)
kab=lambda z:not any(a-.2<z<a+.55 for a in np.arange(3,24,3.5))
# tunel: once insan eli, ilerledikce suruklenir, sonunda pence
for z,i,y,s in((4.3,1,1.32,.30),(5.1,1,1.22,.29),(5.9,2,1.12,.40),(7.6,1,1.05,.31),(8.4,2,1.0,.46),(11.4,2,.92,.52),(12.4,3,1.05,.62),(14.7,3,1.2,.74),(15.6,15,1.1,.9),(18.4,4,1.25,1.1),(19.3,5,1.35,1.2),(22.2,15,1.4,1.1)):
    if kab(z): SOL(i,y,z,s,R(-18,18))
for z,i,y,s in((7.4,0,1.3,.29),(11.7,2,1.1,.5),(15.4,3,1.15,.7),(18.9,5,1.3,1.1),(22.6,4,1.4,1.2)): SAG(i,y,z,s,R(-16,16))
for z in(4.6,11.6,15.3,18.7): SAG(10,1.35,z+.4,1.3,0,1.05)
for z in(8.2,15.0,22.3): SOL(10,1.4,z,1.2,0,1.0)
for k in range(8): q(9,(.12*math.sin(k*1.7),0,7.4+k*2.05),(0,1,0),(0,0,1),1.0,2.15,R(-4,4),k%2>0)
for x,z,s in((-.6,3.6,1.1),(.7,10.4,1.4),(-.4,17.6,1.6)): q(12 if s<1.5 else 13,(x,.0,z),(0,1,0),(0,0,1),s,s*.8,R(0,90))
for x,y,i,s in((-1.22,1.45,0,.3),(-1.28,1.1,2,.42),(1.2,1.5,1,.3),(1.26,1.2,3,.6)): q(i,(x,y,23.995),(0,0,-1),Y,s,s,R(-20,20))
# hazirlik odasi: sayilan gunler, uyari cizimleri
q(6,(4.49,1.62,30.05),(-1,0,0),Y,1.15,1.15); q(6,(4.49,1.70,30.05+1.2),(-1,0,0),Y,1.05,1.05,4,True); q(7,(.98-.0+1.55,1.72,24.31),(0,0,1),Y,1.15,1.15,-2); q(8,(-2.6,1.72,24.31),(0,0,1),Y,1.5,1.5,1)
q(4,(1.12,1.5,32.99),(0,0,-1),Y,.8,1.2,12); q(15,(4.0,1.35,32.99),(0,0,-1),Y,.75,.85,-14); q(9,(2.45,0,31.8),(0,1,0),(0,0,1),1.0,2.3); q(9,(1.6,0,29.6),(0,1,0),(.35,0,.94),1.0,2.4); q(13,(-1.2,0,29.4),(0,1,0),(0,0,1),1.9,1.5,30); q(2,(-4.49,1.2,30.6),(1,0,0),Y,.42,.42,-8); q(10,(-4.49,2.4,31.6),(1,0,0),Y,1.6,1.7); q(11,(2.6,2.5,24.31),(0,0,1),Y,1.5,1.5,20)
# salon: kapinin iki yani yirtik, havuza inen iz, kolonlarda pence, cikista son eller
for x,y,i,s,d in((1.0,1.7,4,1.5,14),(4.2,1.8,5,1.6,-10),(3.9,.9,15,1.0,20),(-5.2,1.9,5,1.7,8),(6.4,2.1,4,1.9,-16)): q(i,(x,y,33.615),(0,0,1),Y,s,s,d)
for k in range(3): q(9,(2.5+.5*k,0,34.9+k*1.75),(0,1,0),(.27,0,.96),1.25,2.0,0,k%2>0)
for s_,z in((-1,38.9),(1,44.2),(-1,49.4),(1,54.8),(-1,60.3),(1,60.6)): n=(-s_,0,0); q(4 if z<50 else 5,(s_*9.99,1.75,z),n,Y,1.9,1.9,R(-20,20)); q(10,(s_*9.99,1.9,z+2.4),n,Y,2.0,1.7)
for x,y,i,s,d in((-1.75,1.4,0,.32,-12),(-1.95,1.15,2,.45,8),(1.7,1.45,1,.32,10),(1.85,1.1,2,.45,-6),(-1.65,.95,1,.31,30),(2.15,1.6,0,.30,0),(3.2,1.7,6,1.1,0),(-3.4,1.7,5,1.7,12)): q(i,(x,y,65.59),(0,0,-1),Y,s,s,d)
for x,z,s,i in((-7.4,39.0,2.2,13),(7.1,42.2,2.4,12),(-7.8,56.2,2.6,13),(7.7,51.8,2.0,12),(0,37.6,2.6,13),(6.9,60.8,2.3,13),(3.4,62.8,2.4,11),(-3.2,36.2,2.4,11)): q(i,(x,0,z),(0,1,0),(0,0,1),s,s*.85,R(0,180))
D=dict(P=np.array(V,np.float32),N=np.array(N,np.float32),T=np.array(T,np.float32),UV=np.array(U,np.float32)); print('izler',bicim.yaz(f'{O}/Model/izler.bytes',D,[np.array(F,np.int32)]),len(F)//2,'iz')
