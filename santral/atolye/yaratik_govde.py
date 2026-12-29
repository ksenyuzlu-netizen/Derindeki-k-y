"""Yaratigin yuksek ayrintili govdesi: buklumlu kablolardan orulmus kaslar (isaretli uzaklik alani -> yuzey).
Kullanim: python yaratik_govde.py <cikis.npz>   (Z yukari, yuzu -Y)"""
import sys, numpy as np
from skimage.measure import marching_cubes
H=0.011
LO=np.array([-1.55,-0.95,-0.06]); HI=np.array([1.55,0.75,3.05])
N=np.ceil((HI-LO)/H).astype(int)
ax=[(LO[i]+np.arange(N[i])*H).astype(np.float32) for i in range(3)]
D=np.full(N,9.,np.float32)
rng=np.random.default_rng(9)

def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)

def box(lo,hi):
    i0=np.clip(((lo-LO)/H).astype(int),0,N-1); i1=np.clip(((hi-LO)/H).astype(int)+2,1,N)
    s=tuple(slice(a,b) for a,b in zip(i0,i1))
    return s,np.meshgrid(ax[0][s[0]],ax[1][s[1]],ax[2][s[2]],indexing='ij',sparse=True)

def limb(a,b,ra,rb,strands=11,twist=1.2,amp=.013,k=.05,bulge=0.,flat=(1,1),cut=False):
    """a-b arasi, uclari farkli kalinlikta, etrafi buklum buklum kablo olan uzuv"""
    global D
    a=np.array(a,float); b=np.array(b,float); R=max(ra,rb)*(1+bulge)+amp+.16
    s,(X,Y,Z)=box(np.minimum(a,b)-R,np.maximum(a,b)+R)
    d=b-a; L=np.linalg.norm(d); d/=L
    u=np.cross(d,[0,1,0] if abs(d[1])<.8 else [1,0,0]); u/=np.linalg.norm(u); v=np.cross(d,u)
    px,py,pz=X-a[0],Y-a[1],Z-a[2]
    t=px*d[0]+py*d[1]+pz*d[2]; tc=np.clip(t/L,0,1)
    pu=(px*u[0]+py*u[1]+pz*u[2])/flat[0]; pv=(px*v[0]+py*v[1]+pz*v[2])/flat[1]
    q=np.sqrt(pu*pu+pv*pv); over=t-tc*L
    r=ra+(rb-ra)*tc+bulge*max(ra,rb)*np.sin(np.pi*tc)**1.5
    th=np.arctan2(pv,pu)
    ph=strands*th+twist*2*np.pi*tc+.7*np.sin(5*tc+a[0]*9)
    strand=np.abs(np.cos(ph*.5))
    second=np.abs(np.cos((strands*.62)*th-twist*4.1*tc+1.3))
    dd=np.sqrt(q*q+over*over)-r-amp*strand-amp*.55*second**3
    if cut: D[s]=np.maximum(D[s],-dd)
    else: D[s]=smin(D[s],dd.astype(np.float32),k)

def ball(c,r,sq=(1,1,1),k=.06,cut=False):
    global D
    c=np.array(c,float); R=np.array(sq)*r+.15; s,(X,Y,Z)=box(c-R,c+R)
    q=np.sqrt(((X-c[0])/sq[0])**2+((Y-c[1])/sq[1])**2+((Z-c[2])/sq[2])**2)-r
    q=q*min(sq)
    if cut:
        h=np.clip(.5-.5*(D[s]+q)/k,0,1); D[s]=(D[s]*(1-h)-q*h+k*h*(1-h)).astype(np.float32)
    else: D[s]=smin(D[s],q.astype(np.float32),k)

J=dict(hips=(0,.05,1.32),spine=(0,.10,1.62),chest=(0,.06,2.02),neck=(0,-.10,2.40),head=(0,-.36,2.50),headT=(0,-.52,2.60),
 clavL=(.10,.02,2.30),armL=(.40,.04,2.27),foreL=(.78,.06,1.72),handL=(1.04,-.12,1.16),tipL=(1.13,-.24,.84),
 clavR=(-.10,.02,2.30),armR=(-.46,.04,2.30),foreR=(-.90,.08,1.74),handR=(-1.14,-.12,1.12),tipR=(-1.22,-.24,.72),
 thighL=(.17,.03,1.28),shinL=(.27,-.10,.74),footL=(.29,.10,.13),toeL=(.31,-.18,.05),
 thighR=(-.18,.03,1.28),shinR=(-.29,-.12,.73),footR=(-.31,.09,.13),toeR=(-.34,-.20,.05))

if __name__=='__main__':
    j={k:np.array(v,float) for k,v in J.items()}
    # govde: kalca, bel, kaburga
    limb(j['hips'],j['spine'],.19,.135,15,.6,.016,.07,flat=(1.15,.85))
    limb(j['spine'],j['chest'],.14,.25,17,.5,.016,.08,flat=(1.22,.86))
    limb((-.30,.09,2.24),(.28,.09,2.22),.19,.17,15,.4,.016,.10)
    ball((0,.20,2.18),.25,(1.25,.75,.85)); ball((-.14,.24,2.30),.17)
    for sx in(1,-1):
        limb((sx*.05,-.10,2.24),(sx*.33,-.05,2.12),.10,.09,8,.5,.012,.05)         # gogus kasi
        limb((sx*.09,.02,1.36),(sx*.11,-.06,1.86),.05,.045,5,1.0,.010,.03)         # karin kablolari
        limb((sx*.30,.20,2.08),(sx*.10,.17,1.50),.10,.05,8,.8,.012,.05)            # sirt
    # kaburgalar: altlari oyuk
    for i in range(6):
        z=2.02-i*.075; w=.245-.012*i
        for sx in(1,-1):
            pts=[(sx*w*np.sin(t)*1.12,.07-.235*np.cos(t),z-.05*np.cos(t)) for t in np.linspace(.32,1.9,6)]
            for p,q in zip(pts,pts[1:]): limb(p,q,.022,.022,3,.5,.004,.012)
    ball((0,-.17,1.70),.13,(1.1,.8,1.0),.05,cut=True)
    ball((0,-.24,2.07),.125,(1,.9,1.1),.035,cut=True)                              # cekirdek yuvasi
    # boyun, bas arkasi
    limb((0,.05,2.28),j['neck'],.15,.105,12,1.0,.016,.07); limb(j['neck'],(0,-.30,2.52),.10,.085,10,1.0,.014,.05)
    ball((0,-.36,2.56),.115,(.95,1.1,1.05),.05)
    # sol kol: uzun ve ince; sag kol: sismis, agir
    limb(j['armL'],j['foreL'],.105,.075,10,1.1,.014,.05,.18); limb(j['foreL'],j['handL'],.082,.050,9,1.5,.012,.04,.22)
    ball(j['armL'],.135); ball(j['foreL'],.075)
    limb(j['armR'],j['foreR'],.165,.125,14,1.0,.018,.06,.20); limb(j['foreR'],j['handR'],.150,.125,14,1.4,.018,.05,.24)
    ball(j['armR'],.215,(1,1,1.05)); ball(j['foreR'],.125); ball((-.55,.12,2.44),.13)
    ball(j['handL'],.062,(1.0,.8,1.2)); ball(j['handR'],.150,(1.0,.9,1.2))
    for side,n,r,ln,sp in(('L',4,.021,.44,.034),('R',3,.050,.40,.078)):
        h=j['hand'+side]; d=j['tip'+side]-h; d/=np.linalg.norm(d); sx=1 if side=='L' else -1
        for i in range(n):
            o=np.array([sx*.01,(i-(n-1)/2)*sp*1.25,0]); a=h+d*.04+o
            m=a+d*ln*.45+np.array([sx*.035,0,0])+o*.35; e=m+d*ln*.55+np.array([-sx*.05,-.02,0])
            limb(a,m,r*1.15,r,4,.8,.006,.018); limb(m,e,r*1.02,r*.42,4,.8,.005,.012); ball(m,r*1.15,k=.012)
        t0=h+np.array([-sx*.02,-.05,0]); t1=t0+np.array([-sx*.05,-.10,-.12]); limb(t0,t1,r*1.2,r,4,.6,.005,.02); limb(t1,t1+np.array([.01,-.02,-.12]),r,r*.45,4,.6,.004,.012)
    # bacaklar
    for S,m in(('L',1.0),('R',1.12)):
        limb(j['thigh'+S],j['shin'+S],.150*m,.088*m,12,.9,.016,.06,.10); limb(j['shin'+S],j['foot'+S],.092*m,.058*m,10,1.1,.013,.05,.28)
        ball(j['shin'+S]+np.array([0,-.03,0]),.085*m); limb(j['foot'+S]+np.array([0,.05,-.05]),j['toe'+S],.068,.050,6,.4,.010,.04,flat=(1.3,.9))
        sx=np.sign(j['toe'+S][0])
        for i in(-1,0,1): limb(j['toe'+S]+np.array([i*.045,.03,0]),j['toe'+S]+np.array([i*.065,-.12,-.02]),.030,.016,4,.4,.005,.02)
    # sirttan cikan kopuk kablolar
    for i in range(16):
        p=np.array([rng.uniform(-.34,.28),.27,rng.uniform(1.75,2.42)]); v=np.array([p[0]*.6,.55,rng.uniform(-.1,.55)]); r=rng.uniform(.012,.024)
        for s in range(5):
            q=p+v*.075; limb(p,q,r,r*.9,3,.7,.003,.010 if s else .03); p=q; v=v+np.array([rng.uniform(-.25,.25),-.05,-.24]); r*=.88
    D[D>1]=1
    V,F,_,_=marching_cubes(D,0.0,spacing=(H,H,H)); V=(V+LO).astype(np.float32)
    np.savez_compressed(sys.argv[1],V=V,F=F.astype(np.int32)); print('yuksek model',len(V),'nokta',len(F),'ucgen',V.min(0),V.max(0))
