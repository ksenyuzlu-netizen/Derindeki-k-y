"""Son sahne: santralin arka avlusu, gece gogu, yagmur halkasi ve sesleri. Hepsi kodla uretilir.
python disari.py <Resources klasoru> [model|gok|ses]"""
import sys,os,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from bicim import yaz
R=sys.argv[1]; NE=sys.argv[2] if len(sys.argv)>2 else ''; rng=np.random.default_rng(4)
L={k:[] for k in('zemin','duvar','metal','cam')}
def yuz(m,p,a,b,na=1,nb=1,ol=2.,n=None,kay=(0,0)):
    """p kosesinden a ve b kenarlariyla dikdortgen; ol: bir doku karesi kac metre"""
    p,a,b=[np.asarray(v,float) for v in(p,a,b)]; la,lb=np.linalg.norm(a),np.linalg.norm(b); N=np.cross(a,b); N/=np.linalg.norm(N)
    ters=n is not None and N@np.asarray(n,float)<0
    if ters: N=-N
    T=a/la; w=np.sign(np.cross(N,T)@b) or 1; i,j=np.meshgrid(np.arange(na+1)/na,np.arange(nb+1)/nb,indexing='ij'); P=p+i[...,None]*a+j[...,None]*b; UV=np.stack([i*la/ol+kay[0],j*lb/ol+kay[1]],-1); k=(na+1)*(nb+1); ix=np.arange(k).reshape(na+1,nb+1); q,r,s,t=ix[:-1,:-1],ix[1:,:-1],ix[1:,1:],ix[:-1,1:]
    F=np.concatenate([np.stack([q,r,s],-1).reshape(-1,3),np.stack([q,s,t],-1).reshape(-1,3)]); F=F[:,::-1] if ters else F
    L[m].append((P.reshape(-1,3),np.tile(N,(k,1)),np.tile([*T,w],(k,1)),UV.reshape(-1,2),F))
def kutu(m,x0,x1,y0,y1,z0,z1,ol=1.6,yok=''):
    k=tuple(rng.random(2)); X,Y,Z=(x1-x0,0,0),(0,y1-y0,0),(0,0,z1-z0)
    for ad,p,a,b,n in(('b',(x0,y0,z0),X,Y,(0,0,-1)),('f',(x0,y0,z1),X,Y,(0,0,1)),('l',(x0,y0,z0),Z,Y,(-1,0,0)),('r',(x1,y0,z0),Z,Y,(1,0,0)),('t',(x0,y1,z0),X,Z,(0,1,0)),('d',(x0,y0,z0),X,Z,(0,-1,0))):
        if ad not in yok: yuz(m,p,a,b,1,1,ol,n,k)
def boru(m,a,b,r,n=10,ol=1.,r2=None,kapak=False):
    a,b=np.asarray(a,float),np.asarray(b,float); d=b-a; u=np.linalg.norm(d); d/=u; x=np.cross(d,(0,1,0) if abs(d[1])<.9 else(1,0,0)); x/=np.linalg.norm(x); y=np.cross(d,x); t=np.arange(n+1)/n*2*np.pi; N=np.cos(t)[:,None]*x+np.sin(t)[:,None]*y; r2=r if r2 is None else r2
    P=np.concatenate([a+N*r,b+N*r2]); T=-np.sin(t)[:,None]*x+np.cos(t)[:,None]*y; w=np.sign(np.cross(N[0],T[0])@d); UV=np.concatenate([np.stack([t*r/ol,np.zeros(n+1)],1),np.stack([t*r/ol,np.full(n+1,u/ol)],1)]); i=np.arange(n); F=np.concatenate([np.stack([i,i+1,i+n+2],1),np.stack([i,i+n+2,i+n+1],1)])
    c=np.cross(P[F[0,1]]-P[F[0,0]],P[F[0,2]]-P[F[0,0]]); F=F if c@N[0]>0 else F[:,::-1]; L[m].append((P,np.tile(N,(2,1)),np.tile(np.c_[T,np.full(n+1,w)],(2,1)),UV,F))
    if kapak:
        for c0,rr,nn in((a,r,-d),(b,r2,d)):
            P=np.concatenate([[c0],c0+N[:-1]*rr]); F=np.stack([np.zeros(n,int),1+i,1+(i+1)%n],1); c=np.cross(P[F[0,1]]-P[0],P[F[0,2]]-P[0]); F=F if c@nn>0 else F[:,::-1]; L[m].append((P,np.tile(nn,(n+1,1)),np.tile([*x,1],(n+1,1)),np.stack([(P-c0)@x,(P-c0)@y],1)/ol,F))
CZ=66.8   # dis cephe
def model():
    yuz('zemin',(-34,0,66.0),(68,0,0),(0,0,44),34,22,2.6,(0,1,0))
    # cephe: kapi boslugu, cikma kolonlar, silme, saçak
    for x0,x1,y0,y1 in((-34,-1.4,0,12),(1.4,34,0,12),(-1.4,1.4,3.0,12)): yuz('duvar',(x0,y0,CZ),(x1-x0,0,0),(0,y1-y0,0),max(1,int((x1-x0)/3)),max(1,int((y1-y0)/3)),3.0,(0,0,1),(x0/3%1,y0/3))
    for x in(-1.392,1.392): yuz('duvar',(x,0,65.62),(0,0,CZ-65.62),(0,3,0),1,1,3.,(-np.sign(x),0,0))
    yuz('duvar',(-1.4,2.995,65.62),(2.8,0,0),(0,0,CZ-65.62),1,1,3.,(0,-1,0))
    for x in np.arange(-30.6,31,4.4):
        if abs(x)>1.8: kutu('duvar',x-.35,x+.35,0,11.2,CZ,CZ+.32,3.)
    kutu('duvar',-34,34,10.9,11.35,CZ,CZ+.55,3.); kutu('duvar',-34,34,0,.45,CZ,CZ+.12,3.) if 0 else [kutu('duvar',a,b,0,.42,CZ,CZ+.12,3.) for a,b in((-34,-1.75),(1.75,34))]
    kutu('metal',-1.75,-1.4,0,3.2,CZ,CZ+.10,1.2); kutu('metal',1.4,1.75,0,3.2,CZ,CZ+.10,1.2); kutu('metal',-1.75,1.75,3.0,3.45,CZ,CZ+.28,1.2)
    kutu('metal',-2.1,2.1,3.95,4.02,CZ,CZ+1.5,1.2)   # kapi ustu sac sacak
    for x in(-1.9,1.9): boru('metal',(x,3.95,CZ+1.4),(x,5.0,CZ),.03,6)
    boru('metal',(0,3.62,CZ),(0,3.62,CZ+.34),.035,8); boru('metal',(0,3.70,CZ+.34),(0,3.52,CZ+.36),.07,12,r2=.19); boru('cam',(0,3.56,CZ+.35),(0,3.43,CZ+.35),.07,10,r2=.055,kapak=True)
    for x in(-5.9,7.3): boru('metal',(x,0,CZ+.18),(x,11,CZ+.18),.09,10); [kutu('metal',x-.14,x+.14,y,y+.07,CZ,CZ+.3) for y in(1.4,4.8,8.2)]
    for x in(-9.0,-13.4,4.6,9.0,13.4):   # yuksek, demirli pencereler
        kutu('metal',x-1.1,x+1.1,6.4,6.5,CZ,CZ+.14); kutu('metal',x-1.1,x+1.1,8.7,8.8,CZ,CZ+.14); [boru('metal',(x+k,6.4,CZ+.09),(x+k,8.8,CZ+.09),.022,6) for k in np.linspace(-1,1,8)]
    # cevre duvari, ustte egik demirler ve teller
    for s in(-1,1):
        for z in np.arange(CZ+.3,85.6,2.4): x=s*10.; kutu('duvar',min(x,x+s*.18),max(x,x+s*.18),0,2.5+rng.uniform(-.03,.03),z,z+2.34,3.); kutu('duvar',min(x-s*.08,x+s*.26),max(x-s*.08,x+s*.26),0,2.7,z-.13,z+.09,3.); boru('metal',(x+s*.09,2.6,z),(x-s*.32,3.25,z),.028,6)
        for k in range(3): boru('metal',(s*(10.0-.02-.12*k),2.78+.2*k,CZ+.3),(s*(10.0-.02-.12*k),2.78+.2*k,86),.008,4)
        for a in np.arange(3.0,10.2,2.4): x0,x1=sorted((s*a,s*(a+2.34))); kutu('duvar',x0,x1,0,2.5+rng.uniform(-.03,.03),86,86.18,3.); kutu('duvar',s*a-.11,s*a+.11,0,2.7,85.92,86.26,3.); boru('metal',(s*a,2.6,86.09),(s*a,3.25,85.7),.028,6)
        for k in range(3): boru('metal',(s*3.,2.78+.2*k,85.98-.12*k),(s*10.2,2.78+.2*k,85.98-.12*k),.008,4)
        # acik kalmis demir kapi kanadi
        kutu('duvar',s*2.75-.24,s*2.75+.24,0,3.3,85.8,86.3,3.); a=np.array([s*2.5,0,86.05]); d=np.array([-s*.42,0,.907]) if s<0 else np.array([-s*.80,0,-.60]); U=np.array([0,1,0])
        for y in(.18,1.35,2.6): boru('metal',a+U*y,a+d*2.3+U*y,.032,6)
        for t in np.linspace(0,2.3,12): boru('metal',a+d*t+U*.18,a+d*t+U*(2.6+.12*(t>.01)),.02 if 0<t<2.3 else .035,6)
    # eski trafolar
    for cx,cz in((-7.0,76.2),(6.9,73.4)):
        kutu('duvar',cx-1.7,cx+1.7,0,.3,cz-1.3,cz+1.3,2.); kutu('metal',cx-1.15,cx+1.15,.3,2.25,cz-.75,cz+.75,1.4); kutu('metal',cx-1.25,cx+1.25,2.2,2.32,cz-.85,cz+.85,1.4)
        for s in(-1,1):
            for k in np.linspace(-.95,.95,12): kutu('metal',cx+k-.02,cx+k+.02,.55,2.0,cz+s*.75-(.34 if s<0 else 0),cz+s*.75+(.34 if s>0 else 0),1.,)
        for k in(-.7,0,.7):
            boru('metal',(cx+k,2.32,cz),(cx+k,3.25,cz),.055,8); [boru('duvar',(cx+k,2.42+j*.13,cz),(cx+k,2.50+j*.13,cz),.15,12,1.,.07,True) for j in range(6)]; boru('metal',(cx+k,3.25,cz),(cx+k+.4*np.sign(cx),6.2,CZ+.2),.012,4)
        boru('metal',(cx-1.0,2.62,cz-.55),(cx+1.0,2.62,cz-.55),.2,14,kapak=True)
    # yikik beton engeller, boru yigini
    for x,z,g in((-3.6,80.6,1.6),(3.9,82.3,1.3),(-8.6,70.2,.9)): kutu('duvar',x-g,x+g,0,.35,z-.34,z+.34,2.); kutu('duvar',x-g,x+g,.35,.95,z-.16,z+.16,2.)
    for k,(x,y) in enumerate(((8.2,.19),(8.62,.19),(9.04,.19),(8.41,.55),(8.83,.55))): boru('metal',(x,y,78.4+.1*k),(x+.03*k,y,82.2-.13*k),.19,14,kapak=True)
    P=[];n0=0; V={k:[] for k in('P','N','T','UV')}; subs=[]
    for m in('zemin','duvar','metal','cam'):
        f=[]
        for p,n,t,u,F in L[m]: V['P'].append(p); V['N'].append(n); V['T'].append(t); V['UV'].append(u); f.append(F+n0); n0+=len(p)
        subs.append(np.concatenate(f))
    d={k:np.concatenate(v) for k,v in V.items()}; print('disari',yaz(f'{R}/Model/disari.bytes',d,subs))
    # gok kubbesi: icten gorunen kure
    a,b=np.meshgrid(np.linspace(0,2*np.pi,25),np.linspace(-.35,np.pi/2,11),indexing='ij'); p=np.stack([np.sin(a)*np.cos(b),np.sin(b),np.cos(a)*np.cos(b)],-1); ix=np.arange(25*11).reshape(25,11); q,r,s,t=ix[:-1,:-1],ix[1:,:-1],ix[1:,1:],ix[:-1,1:]; F=np.concatenate([np.stack([q,r,s],-1).reshape(-1,3),np.stack([q,s,t],-1).reshape(-1,3)]); p=p.reshape(-1,3); c=np.einsum('ij,ij->i',np.cross(p[F[:,1]]-p[F[:,0]],p[F[:,2]]-p[F[:,0]]),p[F].mean(1)); F[c>0]=F[c>0][:,::-1]
    print('gok',yaz(f'{R}/Model/gok.bytes',dict(P=p*60,N=-p,T=np.tile([1,0,0,1],(len(p),1)),UV=np.zeros((len(p),2)),F=F)))
    # yagmur: oyuncunun cevresinde ic ice uc silindir
    P=[];U=[];F=[];o=0
    for k,rr in enumerate((1.4,3.2,6.5)):
        n=30; t=np.arange(n+1)/n*2*np.pi; h=rr*1.1+1.4
        P+=[np.c_[np.sin(t)*rr,np.full(n+1,-h),np.cos(t)*rr],np.c_[np.sin(t)*rr,np.full(n+1,h),np.cos(t)*rr]]; U+=[np.c_[np.arange(n+1)/n+k,np.zeros(n+1)],np.c_[np.arange(n+1)/n+k,np.ones(n+1)]]; i=np.arange(n)+o; F+=[np.stack([i,i+1,i+n+2],1),np.stack([i,i+n+2,i+n+1],1)]; o+=2*(n+1)
    P=np.concatenate(P); print('yagmur',yaz(f'{R}/Model/yagmur.bytes',dict(P=P,N=np.tile([0,1,0],(len(P),1)),T=np.tile([1,0,0,1],(len(P),1)),UV=np.concatenate(U),F=np.concatenate(F))))
def gok():
    from PIL import Image,ImageDraw,ImageFilter
    W,H=2048,1024; rg=np.random.default_rng(11); y,x=np.mgrid[0:H,0:W]; el=(.5-(y+.5)/H)*np.pi; az=((x+.5)/W-.5)*2*np.pi; D=np.stack([np.sin(az)*np.cos(el),np.sin(el),np.cos(az)*np.cos(el)],-1)
    def fbm(P,f,okt=6,to=0):
        r=np.zeros(P.shape[:2]); a=1.; tp=0
        for o in range(okt):
            q=P*f+37.7*o+to; i=np.floor(q).astype(int); t=q-i; t=t*t*(3-2*t); g=rg.random((64,64,64)) if 0 else HS[o]; v=0
            for c in range(8): e=[(c>>k)&1 for k in range(3)]; v=v+g[(i[...,0]+e[0])%32,(i[...,1]+e[1])%32,(i[...,2]+e[2])%32]*np.prod([t[...,k] if e[k] else 1-t[...,k] for k in range(3)],0)
            r+=v*a; tp+=a; a*=.52; f*=2.03
        return r/tp
    HS=[rg.random((32,32,32)) for _ in range(8)]
    yk=np.clip(D[...,1],.03,1); Q=np.stack([D[...,0]/(yk+.22),np.zeros_like(yk),D[...,2]/(yk+.22)],-1); wr=fbm(Q,.9,4,5)[...,None]*1.6; b=fbm(Q+wr,1.5,7); b2=fbm(Q+wr*1.4+3,3.4,6); bul=np.clip((b*.72+b2*.38-.40)*3.0,0,1)
    m=np.array([.42,.40,.82]); m/=np.linalg.norm(m); c=np.clip(D@m,0,1); ay=np.exp((c-1)*260)*1.0+np.exp((c-1)*26)*.32+np.exp((c-1)*5)*.10
    ren=np.array([.018,.026,.038])*(.45+.9*bul[...,None])*(1.15-.55*np.clip(D[...,1:2],0,1)); ren=ren+np.array([.62,.70,.78])*(ay*(.10+.62*(1-bul)**1.6+.30*bul*(1-bul)))[...,None]*.50
    uf=np.exp(-np.clip(D[...,1],0,1)*9)[...,None]; ren=ren*(1-.55*uf)+np.array([.030,.040,.050])*.62*uf*(1+1.8*np.exp((c-1)*2.2))[...,None]
    ren=np.where(D[...,1:2]<0,np.array([.017,.022,.027])*(1+.9*np.exp((c-1)*2.2))[...,None],ren)
    # ufuk: olu agaclar, orman cizgisi ve direkler (siyah, sisin icinden)
    def maske(ciz,bl):
        g=Image.new('L',(W*2,H*2),0); ciz(ImageDraw.Draw(g)); return np.asarray(g.resize((W,H),Image.LANCZOS).filter(ImageFilter.GaussianBlur(bl)),float)/255
    ex=lambda a:(a/(2*np.pi)+.5)*W*2; ey=lambda e:(.5-e/np.pi)*H*2
    def orman(taban,yk_,n,ince):
        def f(d):
            for _ in range(n):
                a=rg.uniform(-np.pi,np.pi); h=yk_*rg.uniform(.45,1)*(1+.35*np.sin(a*3+1)); X=ex(a); 
                if ince: 
                    def dal(px,py,ac,u,w,k):
                        qx,qy=px+np.sin(ac)*u,py-np.cos(ac)*u; d.line((px,py,qx,qy),255,max(1,int(w)))
                        if k>0:
                            for _ in range(rg.integers(2,4)): t=rg.uniform(.35,1); dal(px+(qx-px)*t,py+(qy-py)*t,ac+rg.uniform(-.95,.95),u*rg.uniform(.42,.68),w*.6,k-1)
                    dal(X,ey(-.02),rg.uniform(-.08,.08),h/np.pi*H*2*.55,6,5)
                else:
                    g=h*.23/np.pi*H*2
                    for s in range(9): t=s/9; yy=ey(h*(1-t)); d.polygon([(X,ey(h*(1-t)+h*.10)),(X-g*(t+.12)*rg.uniform(.8,1.2),yy+g*.5),(X+g*(t+.12)*rg.uniform(.8,1.2),yy+g*.5)],fill=255)
            d.rectangle((0,ey(taban),W*2,ey(-.05)),fill=255)
        return f
    def direk(L_):
        def f(d):
            uc=[]
            for a,h in L_:
                X=ex(a); g=h*.17/np.pi*H*2; T=ey(h); B=ey(-.02); n=9; yy=np.linspace(B,T,n+1); gg=g*(1-np.linspace(0,1,n+1))**1.35+g*.10
                for i in range(n): d.line((X-gg[i],yy[i],X-gg[i+1],yy[i+1]),255,3); d.line((X+gg[i],yy[i],X+gg[i+1],yy[i+1]),255,3); d.line((X-gg[i],yy[i],X+gg[i+1],yy[i+1]),255,2); d.line((X+gg[i],yy[i],X-gg[i+1],yy[i+1]),255,2)
                k=[]
                for t,ge in((.97,.9),(.84,1.35),(.71,1.0)): Y=B+(T-B)*t; d.polygon([(X-g*ge,Y),(X,Y-g*.22),(X+g*ge,Y)],outline=255); d.line((X-g*ge,Y,X+g*ge,Y),255,3); k+=[(X-g*ge,Y+g*.22),(X+g*ge,Y+g*.22)]; [d.line((X+s*g*ge,Y,X+s*g*ge,Y+g*.22),255,3) for s in(-1,1)]
                uc.append(k)
            for p,q in zip(uc,uc[1:]):
                for (x0,y0),(x1,y1) in zip(p,q): t=np.linspace(0,1,40); xs=x0+(x1-x0)*t; ys=y0+(y1-y0)*t+4*t*(1-t)*abs(x1-x0)*.10; d.line(list(zip(xs,ys)),255,1)
        return f
    for ms,siy,k in((maske(orman(.045,.10,520,False),1.2),.72,0),(maske(direk([(-1.35,.13),(-.62,.20),(.16,.33),(1.45,.52)]),.6),.82,1),(maske(orman(.018,.12,190,False),.8),.88,0),(maske(orman(-.01,.30,26,True),.5),.94,1)): ren=ren*(1-ms[...,None]*siy)
    sis_=np.exp(-np.abs(D[...,1])*22)[...,None]*np.clip(fbm(D,5,5)*2.2-.6,0,1)[...,None]; ren=ren+np.array([.020,.026,.032])*sis_*.65
    e=np.sqrt(np.clip(ren/.5,0,1))*255+rg.uniform(-.5,.5,ren.shape); g=Image.fromarray(np.clip(np.round(e),0,255).astype(np.uint8)); g.save(f'{R}/Doku/pano_gok.png',optimize=True); print('pano_gok',g.size,ren.mean((0,1)))
def ses():
    import soundfile as sf; from scipy.signal import butter,sosfilt,fftconvolve; SR=44100; rg=np.random.default_rng(3); fl=lambda x,t,f,n=2:sosfilt(butter(n,np.array(f)/(SR/2),t,output='sos'),x); T=lambda s:np.arange(int(s*SR))/SR
    def yz(ad,x,k):
        x=x/np.abs(x).max()*k; assert np.isfinite(x).all()
        with sf.SoundFile(f'{R}/Ses/{ad}.ogg','w',SR,1,format='OGG',subtype='VORBIS') as d:
            for i in range(0,len(x),16384): d.write(x[i:i+16384])
        print(ad,round(len(x)/SR,1))
    # yagmur: ince ortu + sacaga ve su birikintisine dusen tek tek damlalar
    n=int(13.5*SR); w=rg.standard_normal(n); y=fl(w,'band',(900,7500))*.40+fl(rg.standard_normal(n),'band',(250,1100))*.30; y*=1+.22*np.interp(np.arange(n),np.linspace(0,n,28),rg.uniform(-1,1,28))
    for _ in range(2600):
        f=rg.uniform(900,4200); u=int(rg.uniform(.006,.02)*SR); i=rg.integers(0,n-u); t=np.arange(u)/SR; y[i:i+u]+=np.sin(2*np.pi*f*t*(1+2.5*t))*np.exp(-t*rg.uniform(250,600))*rg.uniform(.1,1)**3*2.6
    for _ in range(150):   # sac sacak
        u=int(.09*SR); i=rg.integers(0,n-u); t=np.arange(u)/SR; y[i:i+u]+=(np.sin(2*np.pi*rg.uniform(480,760)*t)+.6*np.sin(2*np.pi*rg.uniform(1300,1900)*t))*np.exp(-t*70)*rg.uniform(.2,1)*.7
    y=np.tanh(y*.8); g=int(1.5*SR); z=y[:-g].copy(); k=np.linspace(0,1,g); z[:g]=y[:g]*np.sqrt(k)+y[-g:]*np.sqrt(1-k); yz('ortam_yagmur',z,.62)
    # gok gurultusu: yirtilma, sonra uzun yuvarlanma
    for i,(yak,s) in enumerate(((1.,5.6),(.55,6.4),(.3,6.8))):
        n=int(s*SR); t=np.arange(n)/SR; e=np.zeros(n)
        for q,a in [(.0,1.)]+[(rg.uniform(.15,s*.55),rg.uniform(.25,.8)) for _ in range(9)]: m=t>q; e[m]+=a*np.exp(-(t[m]-q)*rg.uniform(1.3,3.2))*(1-np.exp(-(t[m]-q)*30))
        gu=fl(rg.standard_normal(n),'low',150,3)*5+fl(rg.standard_normal(n),'band',(55,420))*1.6; x=gu*e; c=int(.5*SR); tc=np.arange(c)/SR
        k=rg.standard_normal(c)*np.exp(-tc*9)*(rg.random(c)<np.interp(tc,(0,.5),(.35,.02))); x[:c]+=fl(k,'band',(300,5200))*3.4*yak; h=rg.standard_normal(int(2*SR))*np.exp(-np.arange(int(2*SR))/SR*3); h=fl(h,'low',900); h/=np.sqrt((h**2).sum()); x=x+fftconvolve(x,h)[:n]*.8; x*=np.clip((s-t)/1.2,0,1); yz(f'gok{i+1}',np.tanh(x/np.abs(x).max()*2.2),.95)
for a,f in(('model',model),('gok',gok),('ses',ses)):
    if NE in('',a): f()
