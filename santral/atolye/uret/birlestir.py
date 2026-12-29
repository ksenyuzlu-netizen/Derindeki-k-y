"""Govde + yakindan uretilmis bas + iki pence -> tek yuksek ayrintili ag (metre). cikti: hi.npz (V,F,L: 0 govde 1 bas 2 sag el 3 sol el)"""
import numpy as np, fast_simplification as fs
from ortak import *
OL=1.40
def temiz(V,F,en):
    l,c=parcala(V,F); return sec(V,F,(c>=en)[l])
def sade(V,F,n): V,F=fs.simplify(V.astype(np.float32),F.astype(np.int32),target_count=n) if len(F)>n else (V,F); return np.asarray(V,np.float32),np.asarray(F)
def doldur(V,F,en=6):
    # acik kenar halkalarini merkeze dogru kademeli kapatir
    e=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); k=e[:,0].astype(np.int64)*len(V)+e[:,1]; t=e[:,1].astype(np.int64)*len(V)+e[:,0]; b=e[~np.isin(k,t)]; nx=dict((int(q),int(p)) for p,q in b); VV=[V];FF=[F];n=len(V)
    while nx:
        a=next(iter(nx)); h=[a]; c=nx.pop(a)
        while c!=a and c in nx: h.append(c); c=nx.pop(c)
        if c!=a or len(h)<en: continue
        L=V[h]; m=L.mean(0); on=h
        for t_ in(.66,.33): q=m+(L-m)*t_; q=(q+np.roll(q,1,0)+np.roll(q,-1,0))/3; yn=list(range(n,n+len(h))); VV.append(q.astype(np.float32)); n+=len(h); r=np.roll(on,-1); s=np.roll(yn,-1); FF+=[np.stack([on,r,s],1),np.stack([on,s,yn],1)]; on=yn
        VV.append(m[None].astype(np.float32)); FF.append(np.stack([on,np.roll(on,-1),np.full(len(h),n)],1)); n+=1; print('delik kapandi',len(h),np.round(m,2))
    return np.concatenate(VV),np.concatenate(FF)
def rx(a): a=np.radians(a); c,s=np.cos(a),np.sin(a); return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def rz(a): a=np.radians(a); c,s=np.cos(a),np.sin(a); return np.array([[c,-s,0],[s,c,0],[0,0,1]])
# ---- govde: eski bas, eller ve kuyruk cikar
V,F=temiz(*oku('govde1.ply'),20000); x,y,z=V.T
bas=((x/.135)**2+((y+.36)/.235)**2+((z-.77)/.20)**2<1)|((abs(x)<.155)&(y<-.40)&(z>.60)&(z<.80))|((abs(x)<.15)&(y<-.458)&(z>.49)&(z<.8))|((abs(x)<.05)&(z>.88))
kuy=(abs(x)<.09)&(y>.055)&(z<.36)&(z>-.2)
kes=(abs(x)>.40)&(abs(z+.213)<.005)
V,F=sec(V,F,~(bas|kuy|kes)); l,c=parcala(V,F); at=np.zeros(len(c),bool)
for i in np.nonzero(c>800)[0]:
    m=V[l==i].mean(0); print('govde parcasi',c[i],np.round(m,2)); at[i]=not(abs(m[0])>.36 and m[2]<-.2)
V,F=sec(V,F,at[l])
V,F=doldur(V,F)
P=[(V,F,0)]
# ---- bas
V,F=temiz(*oku('kafa.ply'),1000); xx=V[:,0]-.027; y,z=V[:,1],V[:,2]
kulak=(abs(xx)<.70)&(abs(z-.08)<.17)&(y>-.38)&(y<-.05); ic=(abs(xx)<.50)&(z>-.25)&(y<.50); alt=(z<=-.25)&((xx/.60)**2+((z+.2)/.56)**2+(np.maximum(y-.1,0)/.42)**2<1); boynuz=(z>.70)&(abs(xx)<.2)&(y>-.32)&(y<.05)&(z>.745)
V,F=sec(V,F,(kulak|ic|alt)&~boynuz); V,F=temiz(V,F,5000); V,F=sade(V,F,700000)
A1=.292*rx(-7); T1=np.array([0,-.515,.752])-A1@[.027,-.78,.11]; P.append(((V@A1.T+T1).astype(np.float32),F,1))
# ---- eller
V,F=temiz(*oku('el.ply'),1300); V,F=sec(V,F,V[:,2]<.90); V,F=temiz(V,F,1300); V,F=sade(V,F,420000)
A2=.250*rz(-8)@rx(-14); T2=np.array([-.488,-.205,-.195])-A2@[-.17,.12,.78]; W=V@A2.T+T2; P.append((W.astype(np.float32),F,2)); P.append(((W*[-1,1,1]).astype(np.float32),F[:,::-1],3))
n=0; VV=[];FF=[];LL=[]
for v,f,k in P: VV.append(v); FF.append(f+n); LL.append(np.full(len(v),k,np.int8)); n+=len(v)
V=np.concatenate(VV); F=np.concatenate(FF); L=np.concatenate(LL); V[:,2]+=.9535; V*=OL; print('toplam',len(V),len(F),V.min(0),V.max(0)); np.savez('hi.npz',V=V,F=F,L=L,A1=A1,T1=T1,A2=A2,T2=T2,OL=OL)
