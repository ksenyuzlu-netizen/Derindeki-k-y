import sys,numpy as np; from ortak import *; from PIL import Image,ImageDraw
V,F=oku(sys.argv[1]); l,c=parcala(V,F); print('parca',len(c),np.sort(c)[::-1][:12]); V,F=sec(V,F,(c>float(sys.argv[3]))[l]); print(V.min(0),V.max(0)); P,f,w=nokta(V,F,5000000); N=normal(V,F)[F[f][:,0]]
I=[]
for y in(0,90,180):
    b=Bakis(y,(0,0,0),float(sys.argv[4]) if len(sys.argv)>4 else 1.4,980,1400); im,d=golge(b,P,N); im=Image.fromarray(im).convert('RGB'); D=ImageDraw.Draw(im)
    for i in range(-10,11):
        q=490+i*70*1.4/(float(sys.argv[4]) if len(sys.argv)>4 else 1.4); D.line((q,0,q,1400),fill=(90,40,40)); D.text((q+2,2),f'{i/10*(1 if y<180 else -1):.1f}',fill=(255,200,0)); q=700-i*70*1.4/(float(sys.argv[4]) if len(sys.argv)>4 else 1.4); D.line((0,q,980,q),fill=(40,40,90)); D.text((2,q+1),f'{i/10:.1f}',fill=(0,255,255))
    I.append(im)
c=Image.new('RGB',(2940,1400)); [c.paste(i,(k*980,0)) for k,i in enumerate(I)]; c.save(sys.argv[2],quality=88)
