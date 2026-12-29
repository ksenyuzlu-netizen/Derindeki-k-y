"""hi.npz -> lo.npz: sadelesmis ag + UV (0: govde atlasi, 1: bas+el atlasi; iki el ayni UV'yi paylasir)"""
import numpy as np, xatlas, fast_simplification as fs
from ortak import *
z=np.load('hi.npz'); V,F,L=z['V'],z['F'],z['L']; S=[]
for k,n in((0,15000),(1,9000),(2,4200)):
    v,f=sec(V,F,L==k); 
    if k==0: l,c=parcala(v,f); v,f=sec(v,f,(c>1500)[l])
    v,f=fs.simplify(v,f.astype(np.int32),target_count=n,agg=4); l,c=parcala(v,f); v,f=sec(np.asarray(v),np.asarray(f),(c>=8)[l]); S.append((v,f)); print(k,len(v),len(f))
def atlas(parcalar,boy):
    a=xatlas.Atlas()
    for (v,f),o in parcalar: a.add_mesh(v*o,f.astype(np.uint32))
    co=xatlas.ChartOptions(); co.max_iterations=3; co.normal_deviation_weight=1.6; co.max_cost=3.0; po=xatlas.PackOptions(); po.resolution=boy; po.padding=4; po.bilinear=True; a.generate(co,po); print('atlas',a.width,a.height,a.chart_count,a.atlas_count); return [a[i] for i in range(len(parcalar))]
g,=atlas([(S[0],1)],2048); b,e=atlas([(S[1],1.0),(S[2],.80)],2048)
O={}
for ad,(m,i,uv),(v,f) in(('govde',g,S[0]),('bas',b,S[1]),('el',e,S[2])): O[ad+'V']=v[m].astype(np.float32); O[ad+'F']=i.astype(np.int32); O[ad+'U']=uv; print(ad,len(m),len(i),uv.min(0),uv.max(0))
np.savez('lo.npz',**O)
