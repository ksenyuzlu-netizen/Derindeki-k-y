"""Yaratigin hareketleri. Tum kemiklerin dinlenme donusu birimdir; acilar derece (x=one egilme, y=saga donme, z=yana yatma).
Ayaklar iki kemikli ters kinematikle yere basar. python yaratik_hareket.py <cikis.bytes>"""
import sys, struct, numpy as np
from scipy.interpolate import PchipInterpolator
from scipy.spatial.transform import Rotation as R
from bicim import u
from yaratik_govde import J
P=lambda p:u(np.array(J[p] if isinstance(p,str) else p,float))
B=[('Kok',(0,.05,0),None),('Kalca','hips','Kok'),('Bel','spine','Kalca'),('Gogus','chest','Bel'),('Boyun',(0,-.02,2.30),'Gogus'),('Bas','neck','Boyun')]
for s in'LR': B+=[('Omuz'+s,'clav'+s,'Gogus'),('Kol'+s,'arm'+s,'Omuz'+s),('Onkol'+s,'fore'+s,'Kol'+s),('El'+s,'hand'+s,'Onkol'+s),('Uyluk'+s,'thigh'+s,'Kalca'),('Baldir'+s,'shin'+s,'Uyluk'+s),('Ayak'+s,'foot'+s,'Baldir'+s)]
NAMES=[b[0] for b in B]; IX={n:i for i,n in enumerate(NAMES)}; POS=np.array([P(b[1]) for b in B]); PAR=[IX[b[2]] if b[2] else -1 for b in B]
REST={s:POS[IX['Ayak'+s]] for s in'LR'}; FPS=30
LAG=dict(Bel=.02,Gogus=.05,Boyun=.09,Bas=.12,OmuzL=.05,OmuzR=.05,KolL=.07,KolR=.07,OnkolL=.12,OnkolR=.12,ElL=.17,ElR=.17)
# temel durus: one bukuk, sag kol agirliktan sarkik
BASE=dict(Kalca=(12,0,0),Bel=(14,0,3),Gogus=(16,0,3),Boyun=(-14,0,0),Bas=(-20,0,0),OmuzL=(4,0,0),OmuzR=(6,0,6),KolL=(-26,0,18),KolR=(-22,0,-20),OnkolL=(-34,0,4),OnkolR=(-20,0,-4),ElL=(-14,0,0),ElR=(-10,0,0))
def q(a): return R.from_euler('YXZ',[a[1],a[0],a[2]],degrees=True)
def solve(pose,hip,feet):
    """pose: kemik->aci; hip: kalca kaymasi; feet: L/R -> (dx,dy,dz,egim). Donus: yerel donusler"""
    L=[R.identity()]*len(B); G=[None]*len(B); W=np.zeros((len(B),3))
    for i,n in enumerate(NAMES):
        if n[:-1] in('Uyluk','Baldir','Ayak'): continue
        a_=pose.get(n,(0,0,0)); p=PAR[i]
        if n[:-1]=='Kol': a_=(a_[0]-sum(pose[k][0]-BASE[k][0] for k in('Kalca','Bel','Gogus','Omuz'+n[-1])),a_[1],a_[2])   # govde egilse de kol yercekimine gore kalir
        L[i]=q(a_)
        G[i]=L[i] if p<0 else G[p]*L[i]; W[i]=POS[i] if p<0 else W[p]+G[p].apply(POS[i]-POS[p])
        if n=='Kalca': W[i]=W[i]+hip
    k=IX['Kalca']
    for s in'LR':
        a,b,c=IX['Uyluk'+s],IX['Baldir'+s],IX['Ayak'+s]; f=feet[s]; h=W[k]+G[k].apply(POS[a]-POS[k]); t=REST[s]+np.array(f[:3])
        l1=np.linalg.norm(POS[b]-POS[a]); l2=np.linalg.norm(POS[c]-POS[b]); d=t-h; D=np.clip(np.linalg.norm(d),.25,(l1+l2)*.997); d=d/np.linalg.norm(d); t=h+d*D
        fw=np.array([(-.14 if s=='L' else .14),0,1.]); x=(l1*l1-l2*l2+D*D)/(2*D); y=np.sqrt(max(l1*l1-x*x,0)); pole=fw-d*(fw@d); pole/=np.linalg.norm(pole); kn=h+d*x+pole*y
        def frame(v,h_): z=v/np.linalg.norm(v); x_=np.cross(h_,z); x_/=np.linalg.norm(x_); return np.stack([x_,np.cross(z,x_),z],1)
        rp=np.array([0,0,1.]); g1=R.from_matrix(frame(kn-h,pole)@frame(POS[b]-POS[a],rp).T); g2=R.from_matrix(frame(t-kn,pole)@frame(POS[c]-POS[b],rp).T); g3=q((f[3],0,0))
        L[a]=G[k].inv()*g1; L[b]=g1.inv()*g2; L[c]=g2.inv()*g3; G[a],G[b],G[c]=g1,g2,g3; W[a],W[b],W[c]=h,kn,t
    return np.array([r.as_quat() for r in L]),G,W
def add(a,b): return {k:tuple(np.add(a.get(k,(0,0,0)),b.get(k,(0,0,0)))) for k in set(a)|set(b)}
def keyed(dur,keys):
    """keys: [(t, poz farki, kalca, ayaklar)] -> her kare"""
    T=[k[0] for k in keys]; ch={n:PchipInterpolator(T,[add(BASE,k[1]).get(n,(0,0,0)) for k in keys]) for n in NAMES}; H=PchipInterpolator(T,[k[2] for k in keys]); F={s:PchipInterpolator(T,[(k[3] if len(k)>3 else {}).get(s,(0,0,0,0)) for k in keys]) for s in'LR'}
    out=[]
    for i in range(int(round(dur*FPS))+1):
        t=i/FPS; c=lambda x:min(max(x,T[0]),T[-1]); out.append(({n:tuple(ch[n](c(t-LAG.get(n,0)))) for n in NAMES},H(c(t)),{s:tuple(F[s](c(t))) for s in'LR'}))
    return out
sn=lambda x:np.sin(2*np.pi*x)
def bekle():
    o=[]
    for i in range(120):
        p=i/120; tw=np.exp(-((p-.62)/.018)**2)-.6*np.exp(-((p-.67)/.02)**2)
        o.append((add(BASE,dict(Bel=(2*sn(p*2),0,1.5*sn(p)),Gogus=(3.2*sn(p*2-.06),2*sn(p),0),Boyun=(-2*sn(p*2-.1),0,3*sn(p+.2)),Bas=(2*sn(p*2)+6*tw,8*sn(p+.1)+16*tw,5*sn(p)+18*tw),OmuzL=(0,0,3*sn(p*2-.1)),OmuzR=(0,0,-3*sn(p*2-.1)),KolL=(3*sn(p-.1),0,2*sn(p*2)),KolR=(2*sn(p-.2),0,-2*sn(p*2)),OnkolL=(4*sn(p-.2),0,0),OnkolR=(3*sn(p-.25),0,0),ElL=(12*sn(p*2+.3),0,0))),np.array([.035*sn(p),-.10+.012*sn(p*2),0]),dict(L=(-.05,0,.10,0),R=(.06,0,-.10,0))))
    return o
def gait(dur,stride,duty,lift,hipy,bob,extra,sway,lean):
    o=[]; n=int(round(dur*FPS))
    for i in range(n):
        p=i/n; ft={}
        for s,off in(('L',0.),('R',.5)):
            a=(p+off)%1
            if a<duty: z=stride*(.5-a/duty); y=0; r=0 if a<duty*.72 else 26*((a/duty-.72)/.28)
            else:
                b=(a-duty)/(1-duty); e=b*b*(3-2*b); z=stride*(-.5+e); y=lift*np.sin(np.pi*b)**.9*(1.12 if s=='L' else .72); r=26*(1-b)**2-16*np.sin(np.pi*b)*b
            ft[s]=(-.04 if s=='L' else .05,y,z,r)
        c=sn(p); ps=dict(Kalca=(lean*.4,-7*sn(p+.25),-3.5*c),Bel=(lean*.3,5*sn(p+.2),3*c),Gogus=(lean*.3+2.5*sn(2*p),10*sn(p+.2),3*c),Boyun=(-lean*.4,-4*sn(p+.2),0),Bas=(-lean*.4-2*sn(2*p),-5*sn(p+.15),-4*c),KolL=(extra*sn(p+.22),0,2),KolR=(-extra*.75*sn(p+.18),0,-3),OnkolL=(-6+extra*.4*sn(p+.10),0,0),OnkolR=(-4-extra*.3*sn(p+.05),0,0),ElL=(9*sn(p),0,0),ElR=(-9*sn(p-.05),0,0))
        o.append((add(BASE,ps),np.array([sway*c,hipy+bob*np.cos(4*np.pi*p+.5),0]),ft))
    return o
HIT=dict(L=(-.10,0,.30,0),R=(.12,0,-.28,8))
W_SAVUR=dict(Kalca=(-4,26,0),Bel=(-6,18,-6),Gogus=(-10,30,-8),Boyun=(4,-24,0),Bas=(4,-30,0),OmuzR=(0,18,-16),KolR=(20,60,-62),OnkolR=(-62,20,0),ElR=(-20,0,0),KolL=(-20,-10,16),OnkolL=(-20,0,0))
H_SAVUR=dict(Kalca=(10,-24,0),Bel=(10,-20,4),Gogus=(14,-36,6),Boyun=(-6,28,0),Bas=(-6,30,0),OmuzR=(-6,-22,-4),KolR=(-62,-50,-30),OnkolR=(12,-10,0),ElR=(18,0,0),KolL=(30,20,20),OnkolL=(-14,0,0))
E_SAVUR=dict(Kalca=(12,-32,0),Bel=(12,-24,4),Gogus=(16,-44,8),Boyun=(-6,30,0),Bas=(-4,34,0),KolR=(-52,-84,4),OnkolR=(-26,-20,0),ElR=(20,0,0),KolL=(36,18,18))
def savur(): return keyed(1.9,[(0,{},(0,-.1,0)),(.55,W_SAVUR,(.10,-.16,-.14),dict(L=(-.05,0,.12,0),R=(.12,0,-.30,0))),(.80,add(W_SAVUR,dict(Gogus=(-2,5,0),KolR=(4,6,-4))),(.11,-.17,-.16),dict(L=(-.05,.10,.18,-8),R=(.12,0,-.30,0))),(.97,H_SAVUR,(-.06,-.24,.22),HIT),(1.15,E_SAVUR,(-.10,-.24,.24),HIT),(1.45,E_SAVUR,(-.08,-.20,.18),HIT),(1.9,{},(0,-.1,0))])
W_VUR=dict(Kalca=(-16,0,0),Bel=(-20,0,0),Gogus=(-26,0,0),Boyun=(16,0,0),Bas=(14,0,0),OmuzL=(-8,0,26),OmuzR=(-8,0,-26),KolL=(-158,0,-10),KolR=(-160,0,12),OnkolL=(-34,0,0),OnkolR=(-32,0,0),ElL=(-30,0,0),ElR=(-24,0,0))
H_VUR=dict(Kalca=(30,0,0),Bel=(24,0,0),Gogus=(22,0,0),Boyun=(-26,0,0),Bas=(-28,0,0),OmuzL=(0,0,-8),OmuzR=(0,0,8),KolL=(-66,0,-20),KolR=(-64,0,18),OnkolL=(22,0,0),OnkolR=(14,0,0),ElL=(-10,0,0),ElR=(-10,0,0))
WD=dict(L=(-.12,0,.16,0),R=(.14,0,-.10,0))
def vur(): return keyed(2.6,[(0,{},(0,-.1,0)),(.75,W_VUR,(0,.0,-.12),WD),(1.12,add(W_VUR,dict(Gogus=(-5,0,0),KolL=(-8,0,0),KolR=(-8,0,0))),(0,.02,-.15),WD),(1.30,H_VUR,(0,-.46,.12),WD),(1.42,add(H_VUR,dict(Gogus=(6,0,0))),(0,-.52,.12),WD),(1.95,H_VUR,(0,-.46,.10),WD),(2.6,{},(0,-.1,0))])
def kukre():
    A=dict(Kalca=(-10,0,0),Bel=(-18,0,0),Gogus=(-30,0,0),Boyun=(10,0,0),Bas=(-26,0,0),OmuzL=(0,0,14),OmuzR=(0,0,-14),KolL=(34,0,34),KolR=(34,0,-34),OnkolL=(-30,0,0),OnkolR=(-30,0,0),ElL=(-30,0,0),ElR=(-26,0,0)); C=dict(Bel=(16,0,0),Gogus=(20,0,0),Boyun=(10,0,0),Bas=(24,0,0),KolL=(-20,0,-10),KolR=(-20,0,10),OnkolL=(-40,0,0),OnkolR=(-34,0,0))
    f=keyed(2.8,[(0,{},(0,-.1,0)),(.55,C,(0,-.26,0),WD),(.95,A,(0,.0,.04),WD),(2.0,add(A,dict(Gogus=(-4,0,0),Bas=(-4,0,0))),(0,-.01,.04),WD),(2.8,{},(0,-.1,0))])
    for i,(p,h,_) in enumerate(f):
        t=i/FPS; e=np.clip((t-.85)*6,0,1)*np.clip((2.15-t)*5,0,1); p['Bas']=tuple(np.add(p['Bas'],e*np.array([3*np.sin(t*67),5*np.sin(t*51),6*np.sin(t*59)]))); p['Gogus']=tuple(np.add(p['Gogus'],e*np.array([1.5*np.sin(t*71),0,1.2*np.sin(t*63)])))
    return f
def sersem(): return keyed(1.5,[(0,{},(0,-.1,0)),(.14,dict(Kalca=(-12,-10,0),Bel=(-20,-12,4),Gogus=(-28,-16,8),Boyun=(20,0,0),Bas=(34,20,14),KolL=(-46,0,40),KolR=(-30,0,-40),OnkolL=(-30,0,0),OnkolR=(-24,0,0)),(.05,-.10,-.24),dict(L=(-.05,.0,.1,0),R=(.1,.08,-.35,10))),(.45,dict(Bel=(18,8,-4),Gogus=(22,10,-6),Bas=(20,-12,-10),KolL=(-30,0,-16),KolR=(-34,0,24),OnkolL=(-60,0,0),OnkolR=(-54,0,0)),(-.05,-.32,-.30),dict(L=(-.05,0,-.05,0),R=(.12,0,-.55,0))),(.95,dict(Bel=(12,0,0),Gogus=(12,0,0),Bas=(10,0,-8),OnkolL=(-20,0,0)),(0,-.22,-.14),dict(L=(-.05,0,.0,0),R=(.1,0,-.3,0))),(1.5,{},(0,-.1,0))])
CR=dict(Kalca=(34,0,0),Bel=(24,0,0),Gogus=(18,0,0),Boyun=(-34,0,0),Bas=(-34,0,0),KolL=(-26,0,6),KolR=(-24,0,-6),OnkolL=(-10,0,0),OnkolR=(-8,0,0))
UP=dict(Kalca=(-14,0,0),Bel=(-18,0,0),Gogus=(-20,0,0),Boyun=(-4,0,0),Bas=(-14,0,0),OmuzL=(0,0,20),OmuzR=(0,0,-20),KolL=(-168,0,0),KolR=(-170,0,0),OnkolL=(14,0,0),OnkolR=(8,0,0))
def zipla(): return keyed(1.2,[(0,{},(0,-.1,0)),(.55,CR,(0,-.55,0),WD),(.72,CR,(0,-.58,0),WD),(.88,UP,(0,.08,0),dict(L=(0,-.04,-.05,40),R=(0,-.04,-.05,40))),(1.2,UP,(0,.05,0),dict(L=(0,.10,-.30,50),R=(0,.02,-.12,50)))])
def dus(): return keyed(1.6,[(0,UP,(0,.02,0),dict(L=(0,.1,.1,20),R=(0,.1,.0,20))),(.10,add(CR,dict(Kalca=(10,0,0))),(0,-.66,.05),WD),(.25,add(CR,dict(Kalca=(14,0,0),Bas=(-8,0,0))),(0,-.72,.05),WD),(.75,CR,(0,-.56,.03),WD),(1.6,{},(0,-.1,0))])
def tavan():
    o=[]
    for i in range(36):
        p=i/36; c=sn(p); o.append((add(BASE,dict(Kalca=(50,-8*c,0),Bel=(4,6*c,0),Gogus=(-6,9*c,0),Boyun=(-40,0,0),Bas=(-46,14*sn(p+.2),10*c),KolL=(-82+30*c,0,28),KolR=(-86-28*c,0,-28),OnkolL=(-18-18*c,0,0),OnkolR=(-16+16*c,0,0),ElL=(30,0,0),ElR=(30,0,0))),np.array([.05*c,-.52,0]),dict(L=(-.30,max(0,.16*np.cos(2*np.pi*p)),-.30-.26*c,20),R=(.30,max(0,-.16*np.cos(2*np.pi*p)),-.30+.26*c,20))))
    return o
def carpil():
    o=[]; g=np.random.default_rng(3)
    for i in range(24):
        j=lambda a:tuple(g.uniform(-a,a,3)); o.append((add(BASE,dict(Kalca=j(3),Bel=(-16+g.uniform(-4,4),*j(4)[:2]),Gogus=(-26+g.uniform(-5,5),*j(5)[:2]),Bas=(-10+g.uniform(-9,9),*j(12)[:2]),KolL=(-20+g.uniform(-9,9),0,40+g.uniform(-6,6)),KolR=(-16+g.uniform(-9,9),0,-44+g.uniform(-6,6)),OnkolL=(-44+g.uniform(-9,9),0,0),OnkolR=(-40+g.uniform(-9,9),0,0),ElL=(-34,*j(14)[:2]),ElR=(-34,*j(10)[:2]))),np.array([g.uniform(-.015,.015),-.06+g.uniform(-.015,.015),0]),dict(L=(-.08,0,.1,0),R=(.08,0,-.1,0))))
    return o
def ol():
    k1=dict(Bel=(10,0,8),Gogus=(18,0,10),Bas=(26,10,14),KolL=(20,0,-6),KolR=(18,0,10),OnkolL=(10,0,0)); K=dict(L=(-.10,.02,-.42,62),R=(.12,.02,-.52,62)); D_=dict(Kalca=(70,0,4),Bel=(12,6,8),Gogus=(2,8,10),Boyun=(6,10,0),Bas=(24,34,10),KolL=(-96,0,34),KolR=(-74,0,-30),OnkolL=(-10,0,0),OnkolR=(-24,0,0),ElL=(40,0,0))
    return keyed(4.2,[(0,{},(0,-.1,0)),(.5,k1,(.04,-.30,-.08),dict(L=(-.05,0,.05,0),R=(.1,0,-.35,12))),(.95,add(k1,dict(Bel=(8,0,0))),(.02,-.74,-.10),K),(1.9,add(k1,dict(Gogus=(-14,0,0),Bas=(-34,0,0))),(.0,-.72,-.12),K),(2.6,add(k1,dict(Kalca=(26,0,0))),(0,-.80,.02),K),(3.05,D_,(0,-1.06,.20),dict(L=(-.12,.02,-.60,74),R=(.16,.02,-.64,74))),(4.2,D_,(0,-1.08,.20),dict(L=(-.12,.02,-.60,74),R=(.16,.02,-.64,74)))])
# ---- kapma: kollar iki yana acilip birden kapanir; tutma: yuz yuze, titreyen kavrama; surunme: dort ayak uzerinde kosu
W_KAP=dict(Kalca=(-8,0,0),Bel=(-10,0,4),Gogus=(-20,0,-4),Boyun=(6,0,0),Bas=(2,0,22),OmuzL=(0,0,18),OmuzR=(0,0,-18),KolL=(-34,0,66),KolR=(-36,0,-68),OnkolL=(8,0,24),OnkolR=(6,0,-24),ElL=(-30,0,0),ElR=(-26,0,0))
H_KAP=dict(Kalca=(16,0,0),Bel=(14,0,0),Gogus=(10,0,0),Boyun=(-14,0,0),Bas=(-6,0,-10),OmuzL=(0,0,-10),OmuzR=(0,0,10),KolL=(-78,0,-26),KolR=(-80,0,24),OnkolL=(4,0,-10),OnkolR=(6,0,10),ElL=(26,0,0),ElR=(26,0,0))
def kap(): return keyed(1.9,[(0,{},(0,-.1,0)),(.50,W_KAP,(0,-.22,-.16),WD),(.74,add(W_KAP,dict(Gogus=(-5,0,0),Bas=(0,0,6))),(0,-.26,-.20),WD),(.90,H_KAP,(0,-.26,.30),dict(L=(-.10,0,.42,0),R=(.12,0,-.40,14))),(1.15,add(H_KAP,dict(KolL=(6,0,-14),KolR=(6,0,14))),(0,-.30,.30),dict(L=(-.10,0,.42,0),R=(.12,0,-.40,14))),(1.9,{},(0,-.1,0))])
T_TUT=dict(Kalca=(12,0,0),Bel=(12,0,0),Gogus=(14,0,0),Boyun=(-26,0,0),Bas=(-28,0,0),OmuzL=(0,0,-6),OmuzR=(0,0,6),KolL=(-52,0,-10),KolR=(-54,0,10),OnkolL=(-40,0,-22),OnkolR=(-40,0,22),ElL=(20,0,-14),ElR=(20,0,14))
def tut():
    o=[]
    for i in range(48):
        p=i/48; t=2*np.pi*p; tw=np.exp(-((p-.30)/.02)**2)-.8*np.exp(-((p-.36)/.02)**2)+.9*np.exp(-((p-.78)/.018)**2)
        o.append((add(add(BASE,T_TUT),dict(Kalca=(1.5*np.sin(t*3),2*np.sin(t),0),Gogus=(3*np.sin(t*2),3*np.sin(t+.6),2*np.sin(t*3)),Boyun=(4*np.sin(t*2+.4),0,0),Bas=(5*np.sin(t*2+1)+9*tw,8*np.sin(t)+10*tw,14*np.sin(t+.5)+22*tw),KolL=(4*np.sin(t*4),0,3*np.sin(t*3)),KolR=(4*np.sin(t*4+1),0,-3*np.sin(t*3)),ElL=(8*np.sin(t*5),0,0),ElR=(8*np.sin(t*5+2),0,0))),np.array([.02*np.sin(t),-.22+.02*np.sin(t*2),.12]),dict(L=(-.12,0,.26,0),R=(.14,0,-.30,8))))
    return o
def surun():
    o=[]; n=18
    for i in range(n):
        p=i/n; c=sn(p); d=sn(p+.25); z=.55
        o.append((add(BASE,dict(Kalca=(52+7*sn(p*2),-9*c,4*c),Bel=(6+6*sn(p*2+.1),7*c,0),Gogus=(-4-6*sn(p*2+.2),10*c,-5*c),Boyun=(-34,0,0),Bas=(-40+5*sn(p*2),12*d,16*c),OmuzL=(0,0,8),OmuzR=(0,0,-8),KolL=(-34+40*c,0,16),KolR=(-38-40*c,0,-16),OnkolL=(-14-26*max(0,d),0,0),OnkolR=(-12-26*max(0,-d),0,0),ElL=(34-20*c,0,0),ElR=(34+20*c,0,0))),np.array([.05*c,-.60+.07*abs(d),0]),dict(L=(-.26,max(0,.26*sn(p-.25)),z*sn(p+.5)*.9-.05,20+18*c),R=(.26,max(0,-.26*sn(p-.25)),z*c*.9-.05,20-18*c))))
    return o
WALK=(1.5,1.22,.62); RUN=(.72,1.75,.40)
CLIPS=dict(bekle=(bekle,1,0),yuru=(lambda:gait(*WALK,.20,-.13,.030,15,.055,6),1,WALK[1]/WALK[2]/WALK[0]),kos=(lambda:gait(*RUN,.34,-.24,.055,40,.030,26),1,RUN[1]/RUN[2]/RUN[0]),savur=(savur,0,0),vur=(vur,0,0),kukre=(kukre,0,0),sersem=(sersem,0,0),zipla=(zipla,0,0),tavan=(tavan,1,0),dus=(dus,0,0),carpil=(carpil,1,0),ol=(ol,0,0),kap=(kap,0,0),tut=(tut,1,0),surun=(surun,1,3.6))
def bake():
    out={}
    for n,(f,loop,spd) in CLIPS.items():
        fr=f(); Q=[];H=[]
        for p,h,ft in fr: a,_,_=solve(p,np.asarray(h,float),ft); Q.append(a); H.append(h)
        Q=np.array(Q)
        for i in range(1,len(Q)): Q[i]*=np.where((Q[i]*Q[i-1]).sum(1)<0,-1,1)[:,None]
        out[n]=(Q,np.array(H),loop,spd)
    return out
if __name__=='__main__':
    st=lambda s:struct.pack('<B',len(s))+s.encode(); C=bake()
    with open(sys.argv[1],'wb') as f:
        f.write(b'SNH1'+struct.pack('<iii',len(B),len(C),FPS))
        for i,n in enumerate(NAMES): f.write(st(n)+struct.pack('<i3f',PAR[i],*POS[i]))
        for n,(Q,H,l,s) in C.items(): f.write(st(n)+struct.pack('<iif',len(Q),l,s)); f.write(np.round(Q*32767).astype('<i2').tobytes()); f.write(H.astype('<f4').tobytes()); print(f'{n:8} {len(Q)/FPS:.2f} sn hiz {s:.2f} m/sn')
