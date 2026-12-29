"""Uretilen yaratigin eklem yerleri (metre, Blender: x sag, y arka, z yukari; yuz -y) ve eski dinlenme durusuna gore duzeltme donusleri.
Hareketler eski durusun acilariyla yazildi: cozucu JP yerlerini kullanir, disariya G*A yazilir."""
import numpy as np
from scipy.spatial.transform import Rotation as R
from yaratik_govde import J
from bicim import u
OL=1.40; KAY=np.array([0,.24,0])   # uretilen agin olcegi ve govdeyi koke ortalayan kaydirma
h=dict(hips=(0,-.15,.02),spine=(0,-.17,.17),chest=(0,-.20,.36),neck0=(0,-.235,.60),neck=(0,-.32,.69),headT=(0,-.45,.88))
for s,k in(('L',1),('R',-1)):
    h.update({'clav'+s:(k*.10,-.17,.56),'arm'+s:(k*.315,-.17,.52),'fore'+s:(k*.385,-.125,.17),'hand'+s:(k*.487,-.205,-.20),'parmak'+s:(k*.525,-.27,-.375),'tip'+s:(k*.49,-.31,-.57),'thigh'+s:(k*.165,-.17,-.03),'shin'+s:(k*.20,-.30,-.47),'foot'+s:(k*.225,-.065,-.83),'toe'+s:(k*.27,-.33,-.93)})
K={k:(np.array(v,float)+[0,0,.9535])*OL+KAY for k,v in h.items()}
B=[('Kok',(0,-.15*OL+.24,0),None,'hips'),('Kalca','hips','Kok','spine'),('Bel','spine','Kalca','chest'),('Gogus','chest','Bel','neck0'),('Boyun','neck0','Gogus','neck'),('Bas','neck','Boyun','headT')]
for s in'LR': B+=[('Omuz'+s,'clav'+s,'Gogus','arm'+s),('Kol'+s,'arm'+s,'Omuz'+s,'fore'+s),('Onkol'+s,'fore'+s,'Kol'+s,'hand'+s),('El'+s,'hand'+s,'Onkol'+s,'tip'+s),('Parmak'+s,'parmak'+s,'El'+s,'tip'+s),('Uyluk'+s,'thigh'+s,'Kalca','shin'+s),('Baldir'+s,'shin'+s,'Uyluk'+s,'foot'+s),('Ayak'+s,'foot'+s,'Baldir'+s,'toe'+s)]
NAMES=[b[0] for b in B]; IX={n:i for i,n in enumerate(NAMES)}; PAR=[IX[b[2]] if b[2] else -1 for b in B]; P=lambda p:np.array(K[p] if isinstance(p,str) else p,float); BAS=np.array([P(b[1]) for b in B]); UC=np.array([P(b[3]) for b in B]); POS=np.array([u(p) for p in BAS])
def salin(a,b):
    a=a/np.linalg.norm(a); b=b/np.linalg.norm(b); c=np.cross(a,b); s=np.linalg.norm(c); return R.identity() if s<1e-6 else R.from_rotvec(c/s*np.arctan2(s,a@b))
A=[R.identity()]*len(B); jp=lambda n:u(np.array(J[n],float))
for s in'LR':
    for n,a,b in(('Omuz','clav','arm'),('Kol','arm','fore'),('Onkol','fore','hand'),('El','hand','tip')): A[IX[n+s]]=salin(u(K[b+s])-u(K[a+s]),jp(b+s)-jp(a+s))
    A[IX['Parmak'+s]]=A[IX['El'+s]]
JP=np.zeros_like(POS)
for i in range(len(B)): JP[i]=POS[i] if PAR[i]<0 else JP[PAR[i]]+A[PAR[i]].apply(POS[i]-POS[PAR[i]])
