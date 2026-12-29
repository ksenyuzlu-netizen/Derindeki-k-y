"""yaratik.blend -> yaratik.bytes (tek kemikli model; alt parcalar: govde, parca, maske, sargi, cekirdek)"""
import bpy, sys, numpy as np
from bicim import ayikla, yaz
from yaratik_hareket import NAMES
bpy.ops.wm.open_mainfile(filepath=sys.argv[1]); A=[]; subs=[]; base=0
for n in('Govde','Parcalar','Maske','Sargi','Cekirdek'):
    o=bpy.data.objects[n]
    if n=='Maske':      # maske + hortum: gorunus bozulmadan sadelesir
        bpy.context.view_layer.objects.active=o; m=o.modifiers.new('d','DECIMATE'); m.ratio=.5; bpy.ops.object.modifier_move_to_index(modifier='d',index=0); bpy.ops.object.modifier_apply(modifier='d')
    d=ayikla(o,groups=NAMES); subs.append(d['F']+base); base+=len(d['P']); A.append(d)
D={k:np.concatenate([a[k] for a in A]) for k in('P','N','T','UV','BI','BW')}; print('yaratik kose/ucgen',yaz(sys.argv[2],D,subs),'boy',D['P'].min(0),D['P'].max(0))
