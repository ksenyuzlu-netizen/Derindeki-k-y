"""SNT1 .bytes okuyucu (Unity koordinati)"""
import numpy as np,struct
def snt(p):
    b=open(p,'rb').read(); n,m,fl=struct.unpack_from('<iii',b,4); o=16; r=lambda t,c,k:np.frombuffer(b,t,c*k,o).reshape(c,k)
    P=r('<f4',n,3); o+=12*n; N=r('i1',n,3)/127.; o+=3*n; T=r('i1',n,4)/127.; o+=4*n; U=r('<f4',n,2); o+=8*n
    if fl&1: o+=4*n
    if fl&2: o+=8*n
    if fl&4: o+=3*n
    S=[]
    for _ in range(m): k,=struct.unpack_from('<i',b,o); o+=4; S.append(np.frombuffer(b,'<u4',k,o).reshape(-1,3)); o+=4*k
    return dict(P=P,N=N,T=T,UV=U,subs=S)
