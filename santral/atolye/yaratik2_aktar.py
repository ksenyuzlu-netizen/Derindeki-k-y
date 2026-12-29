"""lo2.npz (uretilen sade ag, UV, normal) -> yaratik.bytes. alt parcalar: 0 govde, 1 bas+eller, 2 bakir sargi, 3 cekirdek
python yaratik2_aktar.py <lo2.npz> <yaratik.bytes>"""
import sys, numpy as np
from bicim import u, yaz
from yaratik2_iskelet import *
z=np.load(sys.argv[1]); X=[]; EK=len(NAMES)
def yum(t): t=np.clip(t,0,1); return t*t*(3-2*t)
def agir_govde(v):
    r=dict(Kalca=1.15,Bel=1.2,Gogus=1.75,Boyun=.8,OmuzL=1.05,OmuzR=1.05,KolL=1.15,KolR=1.15); W=np.zeros((len(v),EK)); q=(v-KAY)/OL-[0,0,.9535]; ax=abs(q[:,0])
    for i,n in enumerate(NAMES):
        if n in('Kok','Bas') or n[:-1] in('El','Parmak'): continue
        a,b=BAS[i],UC[i]; d=b-a; t=np.clip(((v-a)@d)/(d@d),0,1); W[:,i]=1/(np.linalg.norm(v-a-t[:,None]*d,axis=1)/r.get(n,1.)+.012)**6
    esik=np.where(q[:,2]>.30,.248,np.where(q[:,2]>.10,.285,.30)); kol=yum((ax-esik)/.03+.5); bacak=yum((.02-q[:,2])/.10)
    for s,k in(('L',1),('R',-1)):
        yan=yum(q[:,0]*k/.05+.5)
        for n in('Kol','Onkol'): W[:,IX[n+s]]*=kol*(q[:,0]*k>0)
        W[:,IX['Omuz'+s]]*=.25+.75*kol
        for n in('Uyluk','Baldir','Ayak'): W[:,IX[n+s]]*=yan*bacak*(1-kol)
    for n in('Kalca','Bel','Gogus','Boyun'): W[:,IX[n]]*=np.where(ax>.33,1-kol,1)
    return W
def agir_bas(v):
    q=(v-KAY)/OL-[0,0,.9535]; W=np.zeros((len(v),EK)); ax=abs(q[:,0]); hort=yum((ax-.155)/.03)*yum((.80-q[:,2])/.16); sal=yum((.60-q[:,2])/.09)*yum((q[:,1]+.50)/.10+.2); arka=yum((q[:,1]+.27)/.10)*yum((.72-q[:,2])/.10); g=np.maximum(np.maximum(hort,sal),arka); W[:,IX['Bas']]=1-g; W[:,IX['Gogus']]=g*g; W[:,IX['Boyun']]=g-g*g; return W
def agir_el(v,s):
    q=(v-KAY)/OL-[0,0,.9535]; W=np.zeros((len(v),EK)); k=1 if s=='L' else -1; a=BAS[IX['Parmak'+s]]; bas_p=(q[:,0]*k<.445)&(q[:,2]>-.385)       # basparmak ayri durur
    p=yum((-.355-q[:,2])/.07)*np.where(q[:,0]*k<.43,yum((-.40-q[:,2])/.05),1); p[bas_p]=0; o=yum((q[:,2]+.215)/.05); W[:,IX['Parmak'+s]]=p; W[:,IX['El'+s]]=(1-p)*(1-o); W[:,IX['Onkol'+s]]=o; return W
def yumusat(W,v,F,n):
    _,i=np.unique(np.round(v*1e5).astype(np.int64),axis=0,return_inverse=True); i=i.reshape(-1); m=i.max()+1; G=np.zeros((m,EK)); G[i]=W; e=i[np.concatenate([F[:,:2],F[:,1:],F[:,[2,0]]])]
    for _ in range(n):
        A_=G.copy(); c=np.ones(m); np.add.at(A_,e[:,0],G[e[:,1]]); np.add.at(A_,e[:,1],G[e[:,0]]); np.add.at(c,e[:,0],1); np.add.at(c,e[:,1],1); G=A_/c[:,None]
    return G[i]
def ekle(v,n,t,w,uv,F,W,sub):
    W=W/W.sum(1,keepdims=True); ix=np.argsort(-W,1)[:,:4]; ww=np.take_along_axis(W,ix,1); ww/=ww.sum(1,keepdims=True); X.append(dict(P=u(v),N=u(n),T=np.concatenate([u(t),-w[:,None]],1),UV=uv,BI=ix,BW=ww,F=F[:,::-1],sub=sub))
g=lambda a:[z[a+k].astype(float) if k!='F' else z[a+k] for k in'VNTWUF']
v,n,t,w,uv,F=g('govde'); v=v+KAY; ekle(v,n,t,w,uv,F,yumusat(agir_govde(v),v,F,5),0); gv=v
v,n,t,w,uv,F=g('bas'); v=v+KAY; ekle(v,n,t,w,uv,F,yumusat(agir_bas(v),v,F,2),1)
v,n,t,w,uv,F=g('el'); v=v+KAY; ekle(v,n,t,w,uv,F,yumusat(agir_el(v,'R'),v,F,1),1); m=np.array([-1,1,1.]); ekle(v*m,n*m,t*m,-w,uv,F[:,::-1],yumusat(agir_el(v*m,'L'),v*m,F,1),1)
# cekirdek: gogus levhasina gomulu kor ve bakir sargi
cz=1.885; f_=z['govdeF']; r_=np.random.default_rng(1).dirichlet((1,1,1),12); q_=np.einsum('kj,ijl->ikl',r_,gv[f_]).reshape(-1,3); k=(abs(q_[:,0])<.05)&(abs(q_[:,2]-cz)<.05); cy=np.percentile(q_[k,1],8); c=np.array([0,cy+.012,cz]); print('cekirdek',np.round(c,3)); gog=np.eye(EK)[IX['Gogus']]
def tor(c,R1,r,a=30,b=8):
    A_,B_=np.meshgrid(np.arange(a+1)/a*2*np.pi,np.arange(b+1)/b*2*np.pi,indexing='ij'); A_,B_=A_.ravel(),B_.ravel(); d=np.stack([np.cos(A_),0*A_,np.sin(A_)],1); n=d*np.cos(B_)[:,None]+np.array([0,1.,0])*np.sin(B_)[:,None]; v=c+d*R1+n*r; i=np.arange(a)[:,None]*(b+1)+np.arange(b)[None]; i=i.ravel(); F=np.concatenate([np.stack([i,i+1,i+b+2],1),np.stack([i,i+b+2,i+b+1],1)]); return v,n,F,np.stack([A_,B_],1)
def yon(v,n,F): f=np.cross(v[F[:,1]]-v[F[:,0]],v[F[:,2]]-v[F[:,0]]); return F[:,::-1] if (f*n[F[:,0]]).sum()<0 else F
for i in range(4):
    v,n,F,uv=tor(c+[0,-.012-.011*i,0],.092-.008*i,.0085); F=yon(v,n,F); t=np.cross(n,[0,1.,0])+1e-6; ekle(v,n,t,np.ones(len(v)),uv,F,np.tile(gog,(len(v),1)),2)
a,b=20,12; A_,B_=np.meshgrid(np.arange(a+1)/a*2*np.pi,np.arange(b+1)/b*np.pi,indexing='ij'); A_,B_=A_.ravel(),B_.ravel(); n=np.stack([np.cos(A_)*np.sin(B_),np.cos(B_),np.sin(A_)*np.sin(B_)],1); v=c+n*[.070,.045,.070]; i=(np.arange(a)[:,None]*(b+1)+np.arange(b)[None]).ravel(); F=yon(v,n,np.concatenate([np.stack([i,i+1,i+b+2],1),np.stack([i,i+b+2,i+b+1],1)])); ekle(v,n,np.tile([1.,0,0],(len(v),1)),np.ones(len(v)),np.zeros((len(v),2)),F,np.tile(gog,(len(v),1)),3)
subs=[[],[],[],[]]; o=0
for d in X: subs[d['sub']].append(d['F']+o); o+=len(d['P'])
D={k:np.concatenate([d[k] for d in X]) for k in('P','N','T','UV','BI','BW')}; print('yaratik kose/ucgen',yaz(sys.argv[2],D,[np.concatenate(s) for s in subs]),'boy',D['P'].min(0).round(2),D['P'].max(0).round(2))
