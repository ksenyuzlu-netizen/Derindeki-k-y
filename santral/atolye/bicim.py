"""Oyunun ikili model bicimi (.bytes). Koordinat: Unity (sol elli, Y yukari, +Z on). Blender (x,y,z) -> (-x, z, -y)."""
import struct, numpy as np
M=np.array([[-1,0,0],[0,0,1],[0,-1,0]],float)
def u(v): return np.asarray(v)@M.T
def ayikla(o,mw=None,uv2=None,groups=None):
    """Blender nesnesi -> tekil koseler; malzeme basina ucgenler"""
    import bpy
    m=o.data; m.calc_loop_triangles()
    if m.uv_layers and not any(len(p.vertices)>4 for p in m.polygons): m.calc_tangents(uvmap=m.uv_layers[0].name)
    n=len(m.loops); g=lambda at,k,src=m.loops:(lambda a:(src.foreach_get(at,a),a)[1])(np.empty(len(src)*k,np.float32)).reshape(-1,k)
    vi=np.empty(n,int); m.loops.foreach_get('vertex_index',vi); P=g('co',3,m.vertices)[vi]; N=np.array([tuple(c.vector) for c in m.corner_normals],np.float32).reshape(-1,3)
    T=g('tangent',3); W=g('bitangent_sign',1); UV=g('uv',2,m.uv_layers[0].data) if m.uv_layers else np.zeros((n,2),np.float32); U2=g('uv',2,m.uv_layers[uv2].data) if uv2 else np.zeros((n,2),np.float32)
    if mw is not None:
        A=np.array(mw)[:3,:3]; P=P@A.T+np.array(mw)[:3,3]; N=N@np.linalg.inv(A); N/=np.linalg.norm(N,axis=1)[:,None]+1e-9; T=T@A.T; T/=np.linalg.norm(T,axis=1)[:,None]+1e-9
        if np.linalg.det(A)<0: W=-W
    tri=np.empty(len(m.loop_triangles)*3,int); m.loop_triangles.foreach_get('loops',tri); mat=np.empty(len(m.loop_triangles),int); m.loop_triangles.foreach_get('material_index',mat)
    tri=tri.reshape(-1,3)
    if mw is not None and np.linalg.det(np.array(mw)[:3,:3])<0: tri=tri[:,::-1]
    key=np.concatenate([np.round(P*1e4),np.round(N*60),np.round(UV*8192),np.round(U2*16384),W],1).astype(np.int64); _,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.reshape(-1)
    d=dict(P=u(P[first]).astype(np.float32),N=u(N[first]),T=np.concatenate([u(T[first]),-W[first]],1),UV=UV[first],U2=U2[first],F=inv[tri][:,::-1],mat=mat,vi=vi[first],inv=inv)
    if groups is not None:
        w=np.zeros((len(m.vertices),len(groups)),np.float32); nm=[groups.index(x.name) for x in o.vertex_groups]
        for v in m.vertices:
            for e in v.groups: w[v.index,nm[e.group]]=e.weight
        ix=np.argsort(-w,1)[:,:4]; ww=np.take_along_axis(w,ix,1); ww/=ww.sum(1,keepdims=True); d['BI']=ix[d['vi']]; d['BW']=ww[d['vi']]
    return d
def yaz(path,d,subs=None):
    """SNT1 | koseler, dizinler, alt parcalar, bayrak(1=uv2, 2=kemik, 4=uc isik grubu kose rengi)"""
    n=len(d['P']); subs=subs or [d['F']]; fl=(1 if 'U2' in d and np.any(d['U2']) else 0)|(2 if 'BI' in d else 0)|(4 if 'RENK' in d else 0); s8=lambda a:np.clip(np.round(np.asarray(a)*127),-127,127).astype(np.int8).tobytes()
    with open(path,'wb') as f:
        f.write(b'SNT1'+struct.pack('<iii',n,len(subs),fl)); f.write(np.asarray(d['P'],'<f4').tobytes()); f.write(s8(d['N'])); f.write(s8(d['T'])); f.write(np.asarray(d['UV'],'<f4').tobytes())
        if fl&1: f.write(np.clip(np.round(d['U2']*65535),0,65535).astype('<u2').tobytes())
        if fl&2: f.write(d['BI'].astype(np.uint8).tobytes()); f.write(np.clip(np.round(d['BW']*255),0,255).astype(np.uint8).tobytes())
        if fl&4:
            for g in range(3): f.write(d['RENK'][:,g].astype(np.uint8).tobytes())
        for s in subs: f.write(struct.pack('<i',s.size)); f.write(s.astype('<u4').tobytes())
    return n,sum(len(s) for s in subs)
