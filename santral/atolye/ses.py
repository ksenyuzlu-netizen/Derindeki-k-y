"""Butun sesler: CC0 kayitlar (bigsoundbank.com) + burada uretilen katmanlar. python ses.py <indirilen klasor> <Resources/Ses> [ad oneki]"""
import sys,os,glob,numpy as np,soundfile as sf
from scipy.signal import fftconvolve,butter,sosfilt,resample_poly,resample
D,O=sys.argv[1:3]; SEC=sys.argv[3] if len(sys.argv)>3 else ''; SR=44100; os.makedirs(O,exist_ok=True); rng=np.random.default_rng(8); _c={}
def al(i,a=0,b=None):
    if i not in _c:
        x,s=sf.read(f'{D}/{i}.ogg',dtype='float64'); x=x.mean(1) if x.ndim>1 else x; _c[i]=x if s==SR else resample_poly(x,147,160)
    x=_c[i]; return x[int(a*SR):None if b is None else int(b*SR)].copy()
def hiz(x,k): return resample(x,max(8,int(len(x)/k)))      # k<1: yavas ve kalin
def flt(x,t,f,n=2): return sosfilt(butter(n,np.array(f)/(SR/2),t,output='sos'),x)
alt=lambda x,f,n=2:flt(x,'low',f,n); ust=lambda x,f,n=2:flt(x,'high',f,n); bant=lambda x,a,b,n=2:flt(x,'band',(a,b),n)
def nrm(x,k=.9): return x/(np.abs(x).max()+1e-9)*k
def zarf(x,g=.004,c=.05): n=len(x); a=min(int(g*SR),n//2); b=min(int(c*SR),n//2); y=x.copy(); y[:a]*=np.linspace(0,1,a); y[n-b:]*=np.linspace(1,0,b)**1.5; return y
def kat(*L):
    n=max(int(t*SR)+len(x) for x,t,_ in L); y=np.zeros(n)
    for x,t,k in L: i=int(t*SR); y[i:i+len(x)]+=x*k
    return y
T=lambda s:np.arange(int(s*SR))/SR; gur=lambda s:rng.standard_normal(int(s*SR))
def yanki(x,s=2.2,k=.25,koyu=3200,on=.018):
    n=int(s*SR); h=rng.standard_normal(n)*np.exp(-np.arange(n)/SR*6.9/s); h=alt(h,koyu); h=ust(h,120)
    for d in(.011,.023,.037,.052,.071): h[int(d*SR)]+=rng.choice([-1,1])*12*np.exp(-d*14)
    h/=np.sqrt((h**2).sum()); w=fftconvolve(x,h); y=np.zeros(len(w)+int(on*SR)); y[:len(x)]+=x; y[int(on*SR):int(on*SR)+len(w)]+=w*k; return y
def gum(f0=75,f1=34,s=.7,d=6.): t=T(s); f=f1+(f0-f1)*np.exp(-t*18); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*d)
def maske(x):   # lastik hortum ve maske bosluğu
    y=bant(x,110,2600)
    for d,k in((.0046,.55),(.0071,.45),(.0113,.35)): n=int(d*SR); z=y.copy(); z[n:]+=k*y[:-n]; y=z
    return np.tanh(y/(np.abs(y).max()+1e-9)*2.2)
def kirp(x,esik=.02): m=np.abs(x)>esik*np.abs(x).max(); i=np.flatnonzero(m); return x[max(0,i[0]-200):i[-1]+1]
def vuruslar(x,n,uz=.38,ara=.28,on=.012):
    e=np.convolve(np.abs(ust(x,90)),np.ones(441)/441,'same'); P=[]; q=e.copy()
    while len(P)<n and q.max()>0: i=int(q.argmax()); P.append(i); q[max(0,i-int(ara*SR)):i+int(ara*SR)]=0
    return [zarf(x[max(0,i-int((on+.03)*SR)):i+int(uz*SR)],.004,.12) for i in P]
def dongu(x,g=1.5): n=int(g*SR); y=x[:-n].copy(); k=np.linspace(0,1,n); y[:n]=x[:n]*np.sqrt(k)+x[-n:]*np.sqrt(1-k); return y
YAZ=0
def yaz(ad,x,k=.9,dog=False):
    global YAZ
    if SEC and not ad.startswith(SEC): return
    x=np.asarray(x); x=nrm(x,k) if not dog else x
    if x.ndim==1 and not ad.startswith(('muzik','ortam','nefes','ugultu','dev_nefes','baslik')):   # duyulmayan kuyrugu at
        i=np.flatnonzero(np.abs(x)>.0022*np.abs(x).max()); x=zarf(x[:min(len(x),i[-1]+2000)],.0005,.12)
    x=x.T if x.ndim==2 and x.shape[0]==2 else x; assert np.isfinite(x).all(),ad; 
    with sf.SoundFile(f'{O}/{ad}.ogg','w',SR,1 if x.ndim==1 else 2,format='OGG',subtype='VORBIS') as d:   # uzun dosya tek seferde yazilinca kutuphane cokuyor
        for i in range(0,len(x),16384): d.write(x[i:i+16384])
    YAZ+=1
ist=lambda *a:not SEC or any(k.startswith(SEC) or SEC.startswith(k) for k in a)
if ist('ates','bos','sarjor','mekanizma','kovan'):
    s=vuruslar(al('0437'),1,.9)[0]; s2=vuruslar(al('0438'),1,.9)[0]
    for i,(a,b,p) in enumerate(((s,s2,1.),(s2,s,.96),(s,s2,.93))): yaz(f'ates{i+1}',np.tanh(yanki(kat((nrm(hiz(a,p)),0,1),(nrm(hiz(b,.8)),0,.6),(gum(130,45,.35,11),.002,.9),(ust(gur(.03),1500)*np.exp(-T(.03)*200)*.35,.0,1)),2.6,.55)*1.3))
    yaz('bos',al('1985'),.6); yaz('sarjor_cik',al('1988'),.7); yaz('sarjor_tak',kat((al('1989'),0,1),(gum(160,90,.08,30),.12,.15)),.8); yaz('mekanizma',al('1984',0,1.1),.8)
    for i,k in enumerate(('1355','1356','1357')): yaz(f'kovan{i+1}',yanki(al(k),.9,.25),.5)
if ist('adim'):
    for i,x in enumerate(vuruslar(al('1318',2,50),6,.30,.25)): yaz(f'adim_b{i+1}',yanki(kat((hiz(nrm(x),.86),0,1),(gum(90,55,.12,30),.03,.25)),.8,.16),.7)
    for i,x in enumerate(vuruslar(al('0690',1,51),6,.62,.5)): yaz(f'adim_s{i+1}',yanki(nrm(hiz(x,.9)),1.3,.2),.8)
    m=vuruslar(al('1092'),4,.5,.6)
    for i in range(3): yaz(f'adim_m{i+1}',yanki(kat((hiz(m[i%len(m)],.6),0,.5),(vuruslar(al('1318',2,50),6,.3,.25)[i],0,.8)),1.2,.3),.6)
if ist('sicra'):
    for i,k in enumerate(('1529','1530','1531')): yaz(f'sicra{i+1}',yanki(kirp(al(k)),1.5,.2),.7)
    for i,k in enumerate(('1519','1521')): yaz(f'sicra_buyuk{i+1}',yanki(kat((nrm(hiz(kirp(al(k)),.62)),0,1),(gum(60,30,.6,6),.05,.5)),2.4,.3))
if ist('dev'):
    zo=[kirp(al(k)) for k in('2106','2107','2108','2110','2112')]; dz=[kirp(al(k)) for k in('1658','1659')]; ge=[kirp(al(k)) for k in('0303','0304','0322')]; gic=al('0616'); hor=al('0170')
    gp=vuruslar(gic,6,1.2,1.5); ku=vuruslar(al('0359'),4,.5,.4)
    for i in range(4): yaz(f'dev_adim{i+1}',np.tanh(1.5*yanki(kat((gum(82-6*i,31,.8,7),0,1),(nrm(alt(hiz(al('2452' if i%2 else '2453'),.55),900)),0,.7),(nrm(hiz(ku[i],.7)),.03,.22),(nrm(alt(hiz(gp[i],.8),2500)),.05,.12)),2.2,.35)))
    for i in range(3): yaz(f'dev_adim_su{i+1}',np.tanh(1.4*yanki(kat((gum(70,30,.7,7),0,.9),(nrm(hiz(kirp(al(('1519','1521','1529')[i]))[:SR],.58)),.02,.9),(nrm(hiz(ku[i],.7)),.05,.15)),2.2,.3)))
    for i in range(3): yaz(f'dev_tavan{i+1}',yanki(kat((nrm(hiz(ku[i],.55)),0,.8),(nrm(hiz(ge[i%3],.6)),.05,.4),(gum(110,60,.25,14),0,.6)),2.8,.7,2600),.8)
    def bog(x,p,sub=.35): y=hiz(x,p); t=np.arange(len(y))/SR; tr=1+.45*np.sin(2*np.pi*27*t+2*np.sin(2*np.pi*3.1*t)); e=np.convolve(np.abs(y),np.ones(2200)/2200,'same'); y=nrm(y)*tr; e/=e.max()+1e-9; return nrm(y)+sub*np.sin(2*np.pi*np.cumsum(41+9*np.sin(2*np.pi*1.7*t))/SR)*e
    def kukre(a,b,g,p,s): n=int(s*SR); f=lambda x:zarf(np.pad(x,(0,max(0,n-len(x))))[:n],.03,.5); return np.tanh(2.1*(f(bog(a,p))*.9+f(bog(b,p*.8))*.55+f(nrm(alt(hiz(g,.34),3000)))*.35+f(nrm(bant(gur(s),250,1900))*np.sin(np.pi*np.minimum(1,T(s)/s*1.1))**.5)*.12))
    yaz('dev_kukre1',yanki(kukre(zo[0][:3*SR],dz[0],ge[0],.50,3.4),3.2,.6)); yaz('dev_kukre2',yanki(kukre(zo[1][:3*SR],dz[1],ge[1],.44,3.6),3.2,.6)); yaz('dev_kukre3',yanki(kukre(zo[2][:3*SR],dz[0],ge[2],.58,3.0),3.2,.6))
    for i,(z,a) in enumerate(((0,4),(1,3),(2,4),(3,0))): x=zo[z][int(min(a,max(0,len(zo[z])/SR-1.6))*SR):][:int(1.5*SR)]; yaz(f'dev_miril{i+1}',yanki(zarf(maske(bog(x,.52,.2)),.05,.4),2.2,.35),.75)
    for i,z in enumerate((4,3,2)): yaz(f'dev_aci{i+1}',yanki(zarf(np.tanh(2*bog(zo[z][:int(.9*SR)],.72)),.005,.3),2.4,.45))
    yaz('dev_nefes',dongu(maske(hiz(hor[int(4*SR):int(16*SR)],.72))*.8+alt(gur(12/.72),500)[:int(12/.72*SR)][:len(hiz(hor[int(4*SR):int(16*SR)],.72))]*.0),.7)
    sv=lambda s,a,b:nrm(sum(bant(gur(s),f*.7,f*1.4)*np.exp(-((T(s)-c)/.07)**2) for f,c in zip(np.linspace(a,b,7),np.linspace(.08,s-.12,7))))
    yaz('dev_savur',kat((sv(.55,260,900),0,1),(nrm(hiz(ku[1],.8)),.08,.25)),.85); yaz('dev_uyari',yanki(kat((nrm(alt(hiz(gp[2],.62),2600)),0,.8),(zarf(maske(bog(dz[0][:SR],.6)),.02,.3),0,.7)),2.,.4),.85)
    yaz('dev_yumruk',np.tanh(1.8*yanki(kat((gum(120,28,1.3,4),0,1.2),(nrm(alt(hiz(al('2453'),.5),1500)),0,.8),(nrm(hiz(kirp(al('1022',0,6))[:int(2.2*SR)],.8)),.06,.35),(nrm(hiz(ku[2],.5)),0,.4)),3.,.5)))
    yaz('dev_ol',yanki(kat((kukre(zo[0],dz[1],ge[0],.36,4.6),0,1),(gum(90,26,1.5,3),4.1,1.2),(nrm(hiz(kirp(al('1521')),.5)),4.1,.8)),3.5,.6))
if ist('vurus','mermi','inilti'):
    yaz('vurus',np.tanh(2*kat((nrm(al('2452')),0,1),(gum(140,45,.5,8),0,1),(ust(gur(.05),900)*np.exp(-T(.05)*90),0,.1))))
    for i,(a,b) in enumerate(((.0,1.6),(3.,4.4),(6.,7.4))): x=al('0486'); v=vuruslar(x,3,.55,1.2); yaz(f'inilti{i+1}',zarf(v[i],.01,.2),.75)
    yaz('mermi_et',kat((nrm(hiz(al('2453'),1.7))[:int(.35*SR)],0,1),(bant(gur(.12),500,2600)*np.exp(-T(.12)*40)*.5,0,1)),.8)
    for i,k in enumerate(('0303','0359')): yaz(f'mermi_metal{i+1}',yanki(kat((nrm(vuruslar(ust(al(k),500),1,.3)[0]),0,.6),(sum(np.sin(2*np.pi*f*T(.7))*np.exp(-T(.7)*q) for f,q in((1830+i*260,9),(3120+i*180,14),(4710,22)))*.2,0,1)),1.6,.4),.7)
    yaz('mermi_beton',yanki(kat((nrm(vuruslar(al('1022'),1,.5)[0]),0,1),(ust(gur(.04),1200)*np.exp(-T(.04)*120)*.4,0,1)),1.2,.3),.75)
if ist('patla','elektrik','kivil','salter','guc','sigorta','al','kepenk','fener','gicir','tas'):
    for i,k in enumerate(('2039','2041','2043')): yaz(f'patla{i+1}',yanki(kat((nrm(al(k)),0,1),(nrm(al('0148'))[:int(1.2*SR)],.03,.45),(gum(150,60,.2,16),0,.6)),2.4,.4))
    t=T(4.6); uz=nrm(np.tanh(3*(np.sign(np.sin(2*np.pi*50*t))*.4+np.sin(2*np.pi*100*t+1.5*np.sin(2*np.pi*50*t)))*(1+.7*alt(gur(4.6),14)/.02*.02)))
    w=nrm(al('0952',0,4.6)); es=nrm(al('0134',2,6.6)); f=lambda x:np.pad(x,(0,max(0,len(t)-len(x))))[:len(t)]
    yaz('elektrik',yanki(zarf(np.tanh(1.6*(f(w)*1.0+f(es)*.8+ust(uz,90)*.35)),.004,1.),2.4,.35))
    for i,x in enumerate(vuruslar(al('0952'),3,.45,.8)): yaz(f'kivil{i+1}',yanki(x,1.4,.25),.7)
    yaz('salter',np.tanh(1.5*yanki(kat((nrm(al('3061')),0,1),(nrm(hiz(al('3062'),.6)),.02,.8),(gum(100,40,.6,7),.05,.9)),2.8,.5)))
    t=T(5.); hum=sum(np.sin(2*np.pi*50*k*t+k)*a for k,a in((1,1),(2,.7),(3,.3),(4,.25),(6,.12)))*np.minimum(1,t/2.2)*np.minimum(1,(5-t)/1.6); yaz('guc_gel',yanki(kat((nrm(hiz(al('3063'),.5)),0,1),(nrm(hiz(al('3062'),.42)),.55,.9),(hum*.22,.5,1),(gum(80,30,1.,4),.0,.9),(gum(80,30,1.,4),.55,.9)),3.,.45))
    yaz('sigorta_tak',yanki(kat((nrm(al('1989')),0,.7),(nrm(al('3062',0,1.2)),.18,1)),1.2,.25),.85); yaz('al',kat((nrm(al('1988'))[:int(.45*SR)],0,.8),(nrm(vuruslar(al('0359'),1,.2)[0]),.03,.12)),.6); yaz('fener',al('3063',0,.6) if False else kirp(al('1985')),.45)
    a=kirp(al('2469')); yaz('kepenk_ac',yanki(kat((nrm(hiz(a,1.6))[:int(6.5*SR)],0,1),(alt(gur(6),140)*.8*np.minimum(1,T(6)*2),0,.6)),2.,.35)); b=kirp(al('2472')); b=hiz(b,1.9)[-int(3.*SR):]; yaz('kepenk_kapan',np.tanh(1.5*yanki(kat((zarf(nrm(b),.05,.1),0,1),(gum(95,30,1.2,4),2.55,1.3),(nrm(hiz(al('3062'),.5)),2.55,.9)),3.,.5)))
    cz=vuruslar(al('0616'),5,3.,3.); [yaz(f'gicir{i+1}',yanki(zarf(alt(hiz(cz[i],.6),2200),.2,.8),3.5,.9,2000),.6) for i in range(3)]
    tas=nrm(kirp(al('1022',0,8))[:int(3*SR)]); yaz('tas',yanki(tas,2.,.3),.7)
if ist('nefes','kalp','ortam','ugultu'):
    yaz('nefes',dongu(zarf(al('2195',4,28),.01,.01),1.),.5); yaz('nefes_yorgun',dongu(al('1103',1,22.5),1.),.7); yaz('kalp',np.tanh(1.6*kat((nrm(alt(al('0243'),220)),0,1),(gum(62,42,.18,18),.02,.5),(gum(58,40,.16,20),.30,.35))))
    mag=al('2135',3,63); dr=al('3546'); dr=np.tile(dr,3)[:len(mag)]; yaz('ortam_tunel',dongu(nrm(mag)*.9+nrm(alt(dr,400))*.30+alt(gur(60),90)[:len(mag)]*1.6,3.),.6)
    nz=np.tile(dongu(al('2118'),.8),8); n=int(48*SR); d8=np.tile(dongu(al('3552'),3),2)[:n]; dm=np.tile(dongu(al('1384'),1.),4)[:n]; yaz('ortam_salon',dongu(nrm(d8)*.55+nrm(alt(nz[:n],700))*.10+yanki(nrm(dm),3.,.8)[:n]*.16+alt(gur(48),70)[:n]*1.4,3.),.6)
    yaz('ugultu',dongu(nrm(alt(np.tile(dongu(al('2118'),.8),2),1400)),.6),.4)
if ist('muzik','vurgu','korku','baslik'):
    ku=vuruslar(al('0359'),4,.5,.4); gic=al('0616'); gp=vuruslar(gic,5,2.4,2.5); me=[nrm(hiz(al(k),p)) for k,p in(('3061',.5),('3062',.4),('3063',.7),('1092',.45))]
    def tel(f,s,kesim=900,az=.012): t=T(s); y=sum(((t*f*(1+az*d)+p)%1-.5) for d,p in zip((-1,-.45,0,.5,1),rng.random(5))); return alt(y,kesim,3)/2.5
    def davul(k=1.): return np.tanh(2*kat((gum(105*k,40*k,.9,5.5),0,1),(alt(gur(.12),1600)*np.exp(-T(.12)*45),0,.35)))
    def trem(x,h,d=.8): return x*(1-d+d*(.5+.5*np.sign(np.sin(2*np.pi*h*np.arange(len(x))/SR)))) 
    def parca(bpm,olcu,kur):
        b=60/bpm; n=int(olcu*4*b*SR); y=np.zeros((2,n+int(6*SR)))
        def koy(x,vurus,k=1.,p=0.): i=int(vurus*b*SR); m=min(len(x),y.shape[1]-i); y[0,i:i+m]+=x[:m]*k*np.sqrt(.5-.5*p); y[1,i:i+m]+=x[:m]*k*np.sqrt(.5+.5*p)
        kur(koy,b); y=np.stack([yanki(y[c],2.6,.32,3800,.02+.004*c)[:y.shape[1]] for c in(0,1)]); z=y[:,:n].copy(); z[:,:y.shape[1]-n]+=y[:,n:]; return np.tanh(z/np.abs(z).max()*1.5)   # kuyruk basa sarilir: tam dongu
    N=lambda k:27.5*2**(k/12)
    def m1(koy,b):   # 84: agir, bekleyen
        for o in range(8):
            for v,k,p in((0,1,0),(1.5,.55,.2),(3,.7,-.2)): koy(davul(),o*4+v,k,p)
            if o%2: koy(davul(1.4),o*4+3.5,.45,.4)
            koy(me[o%4][:int(1.4*SR)],o*4+2,.22,(-1)**o*.6); r=(0,0,1,0,3,3,1,0)[o]; koy(zarf(tel(N(r),4.4*b,260),.4,.6),o*4,.85); koy(zarf(tel(N(r+12)*2,4.2*b,700),1.2,.9),o*4,.18,.5); koy(zarf(tel(N(r+13)*2,4.2*b,600),1.6,.9),o*4,.12*(o%4==3)+.03,-.5)
            koy(alt(hiz(gp[o%5],.45),1500),o*4+1,.10,(-1)**o*.8)
    def m2(koy,b):   # 96: karanlik, bosluklu, kalp gibi
        for o in range(8):
            koy(davul(.8),o*4,.9); koy(davul(.8),o*4+.5,.55); koy(davul(.8),o*4+2.5,.35*(o%2),.3); r=(0,0,-1,-1,1,1,0,6)[o]; koy(zarf(tel(N(r),4.5*b,180),.6,.8),o*4,.8)
            for j,q in enumerate((24,25,30)): koy(zarf(tel(N(r+q)*2,4.6*b,1300,.02),1.8,1.4),o*4,.05+.03*(o>3),(-.7,0,.7)[j])
            for q in range(16): koy(ust(gur(.03),5000)*np.exp(-T(.03)*150),o*4+q*.25,(.05 if q%4 else .10)*(o>1),rng.uniform(-.8,.8))
            if o%4==1: koy(alt(hiz(gp[o%5],.35),1800),o*4,.28,.6)
            if o%4==3: koy(nrm(hiz(ku[2],.35)),o*4+3,.25,-.6)
    def m3(koy,b):   # 138: kovalama
        for o in range(12):
            r=(0,0,0,0,1,1,3,3,0,0,6,5)[o]
            for v,k in((0,1),(.75,.6),(1.5,.8),(2.5,.7),(3,.9),(3.5,.5)): koy(davul(1.15),o*4+v,k,.1*(-1)**int(v*4))
            for q in range(16): koy(zarf(tel(N(r+12+(1 if q in(6,14) else 0)),b*.24,900 if q%4 else 1600),.003,.03),o*4+q*.25,.55 if q%4 else .8,(-1)**q*.25)
            for v in(1,3): koy(me[(o+v)%4][:int(.7*SR)],o*4+v,.45,(-1)**o*.4)
            koy(zarf(tel(N(r),4.1*b,300),.02,.3),o*4,.8)
            if o%4==0: koy(np.tanh(3*zarf(tel(N(r+12),6*b,1500,.03),.01,2.)),o*4,.45)
            if o>=8: koy(zarf(trem(tel(N(r+36)*(1+.0),4*b,3200,.025),1/b*4),.3,.2),o*4,.13+.03*(o-8),.5)
    yaz('muzik1',parca(84,8,m1),.8); yaz('muzik2',parca(96,8,m2),.8); yaz('muzik3',parca(138,12,m3),.85)
    t=T(5); yaz('vurgu',np.tanh(1.8*yanki(kat((np.tanh(3*zarf(tel(N(0),3.2,900,.03),.004,2.4)),0,1),(davul(.8),0,1.2),(nrm(hiz(gp[1],.5)),.02,.4)),3.5,.6)))
    s=2.6; t=T(s); cig=sum(np.sin(2*np.pi*np.cumsum(f*(1+.02*np.sin(2*np.pi*7*t+f)))/SR) for f in(740,784,831,1110,1175,1480,2093)); yaz('korku',np.tanh(2.4*yanki(kat((nrm(cig)*np.exp(-t*1.1),0,.8),(nrm(bant(gur(s),900,5000))*np.exp(-t*3),0,.35),(davul(.7),0,1.4),(np.tanh(3*zarf(tel(N(1),2.4,1400,.04),.002,1.5)),0,.8)),3.,.5)))
    x=np.tile(dongu(al('3545'),2),3)[:int(30*SR)]; yaz('baslik',dongu(nrm(alt(x,900))*.8+zarf(tel(N(0),30,160),2,2)[:len(x)]*.5+nrm(alt(hiz(gic,.4)[:len(x)],900))*.12,3.),.7)
if ist('korna','nefes_al'):
    t=T(7.5); g=np.zeros(len(t))
    for k in range(3): m=(t>=k*2.4)&(t<k*2.4+1.5); u=t[m]-k*2.4; g[m]=np.minimum(1,u*9)*np.minimum(1,(1.5-u)*7)
    f=233*(1-.03*np.exp(-t*2)); p=2*np.pi*np.cumsum(f)/SR; x=np.tanh(4*(np.sin(p)+.6*np.sin(1.189*p)+.3*np.sin(2.01*p)))*g; yaz('korna',yanki(bant(x,180,1500),4.5,1.1,1600),.5)
    n=al('1103',2,4.2); yaz('nefes_al',zarf(n,.1,.5),.6)
print('SES',YAZ,'dosya')
if ist('kapi_vur','cam_vur','kap','cirpin','buhar','varil','belir','yuksel','cinla'):
    ku=vuruslar(al('0359'),4,.6,.4); ge=[kirp(al(k)) for k in('0303','0304','0322')]; zo=[kirp(al(k)) for k in('2106','2107','2108','2110','2112')]; gp=vuruslar(al('0616'),6,1.2,1.5); gc=kirp(al('2472')); mod=lambda L,s,k:sum(np.sin(2*np.pi*f*T(s)+i)*np.exp(-T(s)*q)*a for i,(f,q,a) in enumerate(L))*k
    # kepenge disaridan inen omuz: tok govde + butun sac levhanin titremesi
    for i in range(3):
        sr=zarf(nrm(ust(hiz(gc,1.5+.2*i),250))[int((.6+.5*i)*SR):][:int(1.1*SR)],.002,.7)*np.exp(-T(1.1)*3.2); yaz(f'kapi_vur{i+1}',np.tanh(1.9*yanki(kat((gum(125-8*i,30,1.,5),0,1.2),(nrm(alt(hiz(al('2453' if i else '2452'),.5),1300)),0,.8),(sr,.015,.75),(nrm(hiz(ku[i],.5)),.0,.5),(mod(((93,4,1),(147,5,.7),(231,7,.5),(388,10,.3)),1.,.3),0,1)),2.8,.55)))
    # pencere parmakligina inen pence: demir cinlamasi + govde
    yaz('cam_vur',np.tanh(1.9*yanki(kat((gum(140,34,.9,6),0,1.1),(nrm(hiz(ku[1],.62)),0,.9),(nrm(hiz(ge[0],.8)),.03,.7),(mod(((212,3,1),(341,3.6,.8),(587,5,.6),(913,7,.4),(1490,10,.25)),1.8,.3),0,1),(nrm(hiz(kirp(al('1022',0,6))[:int(1.8*SR)],.9)),.08,.25),(zarf(np.tanh(2*maske(hiz(zo[4][:SR],.55))),.01,.4),.05,.55)),3.,.5)))
    # atilma: hizla yaklasan nefesli hirilti
    for i,z in enumerate((3,1)):
        x=zarf(np.tanh(2.4*maske(hiz(zo[z][:int(.75*SR)],.60))),.02,.25); r=np.linspace(.15,1,len(x))**1.6; yaz(f'kap{i+1}',yanki(kat((x*r,0,1),(nrm(bant(gur(1.),300,2400))*np.linspace(0,1,SR)**2.5,.05,.35),(gum(90,38,.6,6),.88,.9),(nrm(hiz(ku[2],.6)),.88,.4)),1.8,.35))
    # cirpinma: kumas, deri, nefes
    v=vuruslar(al('2453'),1,.4)[0]
    for i in range(3): yaz(f'cirpin{i+1}',kat((nrm(bant(gur(.22),700,4200))*np.exp(-((T(.22)-.07-.02*i)/.045)**2),0,.6),(nrm(hiz(v,1.2+.15*i)),.02,.8),(nrm(hiz(ku[i],1.1)),.05,.18)),.7)
    n=T(2.6); y=ust(gur(2.6),900)*.6+bant(gur(2.6),2600,7000)*.8; yaz('buhar',yanki(kat((y*np.minimum(1,n/.03)*np.exp(-n*1.1)*(1+.25*np.sin(2*np.pi*11*n)),0,1),(nrm(hiz(ge[1],1.3))[:SR//2],0,.35),(gum(110,60,.2,16),0,.5)),2.2,.35),.75)
    # varil: ilk catlama, alev govdesi, parca yagmuru
    for i in range(2):
        a=nrm(vuruslar(al('0437' if i else '0438'),1,.9)[0]); g=alt(gur(2.4),700-90*i,3); g=g/np.abs(g).max()*np.exp(-T(2.4)*2.4)*np.minimum(1,T(2.4)/.012); yaz(f'varil{i+1}',np.tanh(2.6*yanki(kat((nrm(hiz(a,.42)),0,1),(g,.0,1.3),(gum(98,22,1.9,2.6),0,1.5),(nrm(kirp(al('1022',0,8))[:int(2.6*SR)]),.35,.28),(nrm(hiz(ge[2],.7)),.5,.25),(nrm(al(('2039','2041')[i])),.02,.4)),3.4,.5)))
    # belirme: ters yutulan nefes + alt titresim + ince tel
    b=yanki(nrm(maske(hiz(zo[2][:SR],.5))),2.4,1.2)[::-1][-int(1.1*SR):]; t=T(3.2); tz=sum(np.sin(2*np.pi*f*t*(1+.0015*np.sin(2*np.pi*5.3*t+f)))*a for f,a in((622,1),(659,.9),(698.5,.7),(1318,.35)))*np.exp(-t*1.15)*np.minimum(1,t/.006); yaz('belir',np.tanh(1.7*yanki(kat((zarf(b,.3,.01),0,.35),(gum(74,27,2.4,1.7),1.0,1.3),(tz*.22,1.0,1),(nrm(hiz(gp[1],.5)),1.0,.35)),3.4,.6))[int(1.0*SR)-int(.25*SR):])
    # gerilim yukselisi: teller ve gurultu daralarak tirmanir, birden kesilir
    t=T(3.1); u=t/3.1; f=np.cumsum(110*2**(u*1.6))/SR; te=sum(((f*k+p)%1-.5) for k,p in((1,.1),(1.06,.4),(1.5,.7),(2.01,.2))); y=ust(alt(te,1500),120)*.5+nrm(bant(gur(3.1),400,3500))*.35*u; yaz('yuksel',yanki(zarf(y*u**2.4,.02,.02),1.4,.3),.8)
    t=T(3.6); yaz('cinla',(np.sin(2*np.pi*5230*t)+.5*np.sin(2*np.pi*7410*t))*np.exp(-t*1.25)*np.minimum(1,t/.05),.28)
