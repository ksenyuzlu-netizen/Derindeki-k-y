"""Uretilen seslerin denetimi: bozuk deger, sessizlik, kirpilma, dongu dikisi."""
import sys,glob,os,numpy as np,soundfile as sf
K=0; L={}
for f in sorted(glob.glob(sys.argv[1]+'/*.ogg')):
    x,s=sf.read(f); m=x if x.ndim==1 else x.mean(1); a=os.path.basename(f)[:-4]; r=np.sqrt((m**2).mean()); kr=(np.abs(x)>.999).mean(); L[a]=len(m)/s
    h=[]
    if not np.isfinite(x).all(): h.append('bozuk')
    if r<.004: h.append('sessiz')
    if kr>.002: h.append(f'kirpik {kr:.4f}')
    if a.startswith(('muzik','ortam','nefes','ugultu','dev_nefes','baslik')):
        d=abs(m[0]-m[-1]); t=np.percentile(np.abs(np.diff(m)),99.9)
        if d>max(4*t,.06): h.append(f'dikis {d:.3f}/{t:.3f}')
    if h: K+=1; print(a,h)
print(len(L),'ses',round(sum(L.values())),'sn; hatali',K); print(' '.join(f'{k}:{v:.1f}' for k,v in L.items()))
sys.exit(K>0)
