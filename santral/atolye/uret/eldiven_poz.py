"""eld.npz -> tutus: eklem acilari, esyanin yuzeyine deger ama icine girmez. python eldiven_poz.py sag|sol <esya.bytes ...> -> poz_<ad>.npz"""
import numpy as np, torch, sys, json; from scipy import ndimage as nd; from agoku import snt
torch.set_num_threads(3); ad=sys.argv[1]; z=np.load('eld.npz'); ay=np.array([-1.,1,1]) if ad=='sag' else np.ones(3); Jn=z['Jn']*ay; bl=z['bl']*ay; bs=z['bs']*ay; V=z['V']*ay; S=z['S']; t=lambda a:torch.tensor(np.asarray(a),dtype=torch.float32); b=lambda p:np.stack([-np.asarray(p)[...,0],-np.asarray(p)[...,2],np.asarray(p)[...,1]],-1)
# esyanin uzaklik alani (1.2 mm)
Q=[]; rg=np.random.default_rng(0)
for y in sys.argv[2:]:
    d=snt(y); A=b(d['P'])[np.concatenate(d['subs'])]; ar=np.linalg.norm(np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0]),axis=1); n=500000; i=rg.choice(len(A),n,p=ar/ar.sum()); u=rg.random((n,2)); u=np.where(u.sum(1,keepdims=True)>1,1-u,u); Q.append(A[i,0]+(A[i,1]-A[i,0])*u[:,:1]+(A[i,2]-A[i,0])*u[:,1:])
if ad=='sag': Q+=[Q[-1]+b((0,0,-k)) for k in(.010,.020,.030)]+[Q[-1]+b((0,.001,0))]   # surgu geri giderken de bos kalsin
Q=np.concatenate(Q); H=.0012; lo=Q.min(0)-.05; n=np.ceil((Q.max(0)+.05-lo)/H).astype(int); G=np.zeros(n,bool); G[tuple(((Q-lo)/H).astype(int).T)]=True; G=nd.binary_fill_holes(nd.binary_closing(G,iterations=2)); sd=(nd.distance_transform_edt(~G)-nd.distance_transform_edt(G))*H; SD=t(sd)[None,None]; print('esya ici',G.mean())
def sdf(p): q=(p-t(lo))/(t(n-1.)*H)*2-1; o=torch.nn.functional.grid_sample(SD,q.flip(-1)[None,None,None],align_corners=True,padding_mode='border')[0,0,0,0]; return o
def don(v):   # eksen-aci -> matris
    a=torch.sqrt((v*v).sum(-1)+1e-12); k=v/a[...,None]; K=torch.zeros(v.shape[:-1]+(3,3)); K[...,0,1]=-k[...,2]; K[...,0,2]=k[...,1]; K[...,1,0]=k[...,2]; K[...,1,2]=-k[...,0]; K[...,2,0]=-k[...,1]; K[...,2,1]=k[...,0]; return torch.eye(3)+torch.sin(a)[...,None,None]*K+(1-torch.cos(a))[...,None,None]*(K@K)
avuc=np.array([0,1.,0]); sirt=-avuc; EK=np.zeros((5,3,3,3))
for i in range(5):
    for j in range(3):
        d=Jn[i,j+1]-Jn[i,j]; d/=np.linalg.norm(d); pn=avuc if i else np.array([-.75*ay[0],.62,-.1]); ax=np.cross(d,pn); ax/=np.linalg.norm(ax); EK[i,j]=np.stack([ax,np.cross(ax,d),d])   # bukme, yana acma, burulma
EK=t(EK); JT=t(Jn); BL=t(bl)
def ileri(P,aci,on):
    """aci: 5x3x3 (bukme,yan,burulma); on: 3 on kol donusu; P: kok 6"""
    R0=don(P[:3])@R00; T0=P[3:]; Rk=[R0]; Tk=[T0]; L=don((aci[...,None]*EK).sum(2))
    for i in range(5):
        R,T=R0,T0
        for j in range(3): T=T+R@(JT[i,j]-L[i,j]@JT[i,j]); R=R@L[i,j]; Rk.append(R); Tk.append(T)
    W=don(on); Tk.append(T0+R0@(BL-W@BL)); Rk.append(R0@W); return torch.stack(Rk),torch.stack(Tk)
def deri(X,S_,Rk,Tk): return torch.einsum('nk,nki->ni',S_,torch.einsum('kij,nj->nki',Rk,X)+Tk[None])
# baslangic: parmaklar ileri, sirt disa, basparmak yukari
yn=1. if ad=='sag' else -1.; hed=np.stack([b((-.25*yn,1,.0)),b((-.22*yn,.05,1.)),b((1.*yn,.18,.12))],1); din=np.stack([np.array([ay[0],0,0]),[0,0,1.],[0,-1.,0]],1); U_,_,Vt=np.linalg.svd(hed@din.T); R00=t(U_@np.diag([1,1,np.linalg.det(U_@Vt)])@Vt)
AYAR=json.load(open('poz_ayar.json'))[ad]; P0=t(np.r_[AYAR['kok_aci'],b(AYAR['kok'])]); D2=np.pi/180; A0=np.zeros((5,3,3)); 
for i,a in enumerate(AYAR['parmak']): A0[i,:,0]=np.array(a[:3])*D2; A0[i,0,1]=a[3]*D2; A0[i,0,2]=(a[4] if len(a)>4 else 0)*D2
A0=t(A0); P=P0.clone().requires_grad_(); A=A0.clone().requires_grad_(); on=torch.zeros(3,requires_grad=True)
r=np.random.default_rng(1).choice(len(V),3500,replace=False); Xv,Sv=t(V[r]),t(S[r]); bk=S.argmax(1)
# temas noktalari: parmak ici (avuc tarafi) kose kumeleri
N=np.zeros_like(V); F=z['F']; q=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])*(ay[0]); [np.add.at(N,F[:,i],q) for i in range(3)]; N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
TM=[(np.nonzero((bk==k)&(N@(avuc if k>3 else np.array([-.75*ay[0],.62,-.1]))>.80))[0],w) for k,w in AYAR['temas'].items() for k in[int(k)]]; pal=np.nonzero((bk==0)&(N[:,1]>.8)&(np.abs(V[:,2]+.02)<.035))[0]; print('temas',[len(i) for i,_ in TM],len(pal))
alt=t([[-5,-12,-8],[0,-3,-2],[0,-2,-2]])*D2; ust=t([[88,12,8],[108,3,2],[75,2,2]])*D2; hy=t(b(AYAR['onkol'])); hy=hy/hy.norm(); kol=t(bs-bl); kol=kol/kol.norm()
opt=torch.optim.Adam([dict(params=[P],lr=.0012),dict(params=[A],lr=.012),dict(params=[on],lr=.01)]); uc={int(k):t(b(v)) for k,v in AYAR['uc'].items()}
for it in range(700):
    Rk,Tk=ileri(P,A,on); X=deri(Xv,Sv,Rk,Tk); s=sdf(X); ice=torch.relu(-s-.0008); kat_=1+it/90; L=kat_*(27e4*(ice**2).mean()+3e2*ice.mean())
    for ix,w in TM: x=deri(t(V[ix]),t(S[ix]),Rk,Tk); s=torch.sort(sdf(x))[0][:max(3,len(ix)//3)]; L=L+w*4e3*(torch.relu(s-.0004)**2).mean()+w*2*torch.relu(s-.0004).mean()
    x=deri(t(V[pal]),t(S[pal]),Rk,Tk); s=torch.sort(sdf(x))[0][:len(pal)//3]; L=L+AYAR['avuc']*3e3*(torch.relu(s-.001)**2).mean()
    for k,h in uc.items(): e=torch.einsum('ij,j->i',Rk[3*k+3],JT[k,3])+Tk[3*k+3]; L=L+400*((e-h)**2).sum()
    a_=A[1:]; L=L+.10*(torch.relu(alt-a_)**2+torch.relu(a_-ust)**2).sum()*60+.02*((A-A0)**2).sum()+.25*((P[:3]-P0[:3])**2).sum()+60*((P[3:]-P0[3:])**2).sum()
    # parmaklar birbirine girmesin; ic icelik: komsu kemik orta noktalari
    m=[]
    for i in range(5): m.append(torch.stack([Rk[1+3*i+j]@(JT[i,j]*(1-u)+JT[i,j+1]*u)+Tk[1+3*i+j] for j in range(3) for u in(.2,.6,.95)]))
    for i in range(5):
        for j in range(i+1,5): dd=torch.cdist(m[i],m[j]); L=L+2.5e3*(torch.relu((.0178 if i else .0190)-dd)**2).sum()
    yk=Rk[16]@kol; L=L+1.2*(1-yk@hy)+.05*(on**2).sum(); opt.zero_grad(); L.backward(); opt.step()
    if it%100==0 or it==699: print(it,round(float(L.detach()),4),'ice mm',round(float(ice.detach().max())*1000,2),flush=True)
Rk,Tk=[q.detach().numpy() for q in ileri(P,A,on)]; print('kok',P.detach().numpy().round(3)); print('aci',(A.detach()[...,0]/D2).numpy().round(0).tolist()); np.savez(f'poz_{ad}.npz',R=Rk,T=Tk,ay=ay,sd=sd.astype(np.float32),sl=lo,H=H)
