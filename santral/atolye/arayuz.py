"""Yazisiz arayuz simgeleri ve elle cizilmis baslik. python arayuz.py <Resources/Doku>"""
import sys,numpy as np
from PIL import Image,ImageDraw,ImageFilter
O=sys.argv[1]; K=4; B=128*K
def bos(): return Image.new('L',(B,B),0)
def C(f):
    i=bos(); d=ImageDraw.Draw(i); f(d,lambda *a:[v*K for v in a]); return i.resize((128,128),Image.LANCZOS)
def halka(d,s): d.ellipse(s(4,4,124,124),outline=255,width=3*K)
def dolu(d,s): d.ellipse(s(6,6,122,122),fill=255)
def ates(d,s): d.ellipse(s(34,34,94,94),outline=255,width=5*K); [d.line(s(*l),fill=255,width=6*K) for l in((64,18,64,46),(64,82,64,110),(18,64,46,64),(82,64,110,64))]; d.ellipse(s(59,59,69,69),fill=255)
def egil(d,s): d.ellipse(s(66,24,88,46),fill=255); d.line(s(70,50,48,66,52,86),fill=255,width=13*K,joint='curve'); d.line(s(52,86,78,82,74,106),fill=255,width=10*K,joint='curve'); d.line(s(50,88,38,104),fill=255,width=10*K); d.line(s(68,56,84,70),fill=255,width=7*K); d.line(s(34,109,94,109),fill=255,width=4*K)
def fener(d,s): d.polygon(s(20,54,62,54,72,42,82,42,82,86,72,86,62,74,20,74),fill=255); [d.line(s(*l),fill=255,width=6*K) for l in((92,64,114,64),(90,46,108,36),(90,82,108,92))]
def el(d,s): [d.rounded_rectangle(s(x,y,x+11,78),radius=5*K,fill=255) for x,y in((40,38),(53,28),(66,30),(79,40))]; d.rounded_rectangle(s(40,60,90,102),radius=16*K,fill=255); d.line(s(30,62,46,84),fill=255,width=11*K)
def sarjor(d,s): d.arc(s(22,22,106,106),-60,210,fill=255,width=8*K); d.polygon(s(98,14,110,44,80,40),fill=255); d.rounded_rectangle(s(54,40,74,88),radius=9*K,fill=255); d.rectangle(s(54,66,74,88),fill=255); d.rectangle(s(51,82,77,88),fill=255)
def mermi(d,s): d.pieslice(s(46,14,82,78),180,360,fill=255); d.rectangle(s(46,45,82,102),fill=255); d.rectangle(s(42,106,86,116),fill=255)
def arti(d,s): d.rectangle(s(52,24,76,104),fill=255); d.rectangle(s(24,52,104,76),fill=255)
def simsek(d,s): d.polygon(s(74,12,34,70,60,70,50,116,96,52,68,52),fill=255)
def nokta(d,s): d.ellipse(s(44,44,84,84),fill=255)
def cizgi(d,s): d.rounded_rectangle(s(8,52,120,76),radius=10*K,fill=255)
def ses(d,s): d.polygon(s(20,50,42,50,66,28,66,100,42,78,20,78),fill=255); d.arc(s(52,40,92,88),-50,50,fill=255,width=7*K); d.arc(s(46,22,116,106),-50,50,fill=255,width=7*K)
def kulak(d,s): d.arc(s(34,20,94,84),150,400,fill=255,width=9*K); d.line(s(92,62,74,82,68,104),fill=255,width=9*K,joint='curve'); d.arc(s(38,84,72,116),0,150,fill=255,width=9*K); d.arc(s(50,38,78,68),170,400,fill=255,width=7*K)
A=np.zeros((512,512),np.uint8)
for n,f in enumerate((halka,dolu,ates,egil,fener,el,sarjor,mermi,arti,simsek,nokta,cizgi,ses,kulak)): A[n//4*128:n//4*128+128,n%4*128:n%4*128+128]=np.array(C(f))
def kaydet(a,ad): r=np.full(a.shape+(4,),255,np.uint8); r[...,3]=a; Image.fromarray(r).save(f'{O}/{ad}.png',optimize=True)
kaydet(A,'arayuz')
# baslik: SANTRAL, kendi cizdigim kesik harfler; levha uzerine sablonla atilmis, asinmis boya gibi
W,H=1024,256; k=3; i=Image.new('L',(W*k,H*k),0); d=ImageDraw.Draw(i); t=15*k; h=104*k; y=76*k; g=70*k; ar=52*k
HR=dict(S=[[(1,0),(0,0),(0,.5),(1,.5),(1,1),(0,1)]],A=[[(0,1),(.5,0),(1,1)],[(.24,.66),(.76,.66)]],N=[[(0,1),(0,0),(1,1),(1,0)]],T=[[(0,0),(1,0)],[(.5,0),(.5,1)]],R=[[(0,1),(0,0),(1,0),(1,.5),(0,.5)],[(.45,.5),(1,1)]],L=[[(0,0),(0,1),(1,1)]])
x=(W*k-7*g-6*ar)/2
for c in 'SANTRAL':
    for P in HR[c]: q=[(x+a*g,y+b*h) for a,b in P]; d.line(q,fill=255,width=t); [d.rectangle((u-t/2,v-t/2,u+t/2,v+t/2),fill=255) for u,v in q if c not in 'AN']
    d.rectangle((x-t,y+h*.30,x+g+t,y+h*.30+3.2*k),fill=0); x+=g+ar
a=np.array(i.resize((W,H),Image.LANCZOS)).astype(float)/255; r=np.random.default_rng(4); n=sum(np.array(Image.fromarray(r.random((H//s+2,W//s+2)).astype('f4')).resize((W,H),Image.BICUBIC))*w for s,w in((40,.4),(12,.3),(4,.2),(1,.1))); m=np.clip((n-.40)*9,0,1); ak=np.array(Image.fromarray((r.random((1,W))**9).astype('f4')).resize((W,H)))
kaydet((np.clip(a*(.25+.75*m)*(1-.35*ak),0,1)*255).astype(np.uint8),'baslik')
