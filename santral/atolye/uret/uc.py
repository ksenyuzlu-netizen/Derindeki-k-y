# uc.py resim cikti adim tohum cozunurluk
import torch.nn as _nn, diffusers.models.normalization as _N
if not hasattr(_N,"LayerNorm"): _N.LayerNorm=_nn.LayerNorm
import sys,time,torch,numpy as np,types
sys.path.insert(0,'kod/triposg'); sys.modules.setdefault('torch_cluster',types.ModuleType('torch_cluster'))
from PIL import Image
from skimage import measure
import trimesh,torch.nn.functional as F
from transformers import Dinov2Model,BitImageProcessor
from triposg.models.transformers.triposg_transformer import TripoSGDiTModel
from triposg.models.autoencoders.autoencoder_kl_triposg import TripoSGVAEModel
from triposg.schedulers import RectifiedFlowScheduler
torch.set_num_threads(4); torch.set_grad_enabled(False); D=torch.bfloat16; M='m/tsg/'; t0=time.time(); log=lambda *a:print(round(time.time()-t0),'sn',*a,flush=True)
im,cik,N,sd,cz=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5])
import os
if not os.path.exists(cik+'.pt'):
    e=Dinov2Model.from_pretrained(M+'image_encoder_dinov2').float().eval(); fx=BitImageProcessor.from_pretrained(M+'feature_extractor_dinov2'); c=e(fx(Image.open(im).convert('RGB'),return_tensors='pt').pixel_values).last_hidden_state.to(D); del e; c=torch.cat([torch.zeros_like(c),c]); log('resim',c.shape)
    tr=TripoSGDiTModel.from_pretrained(M+'transformer',torch_dtype=D).eval(); sc=RectifiedFlowScheduler.from_pretrained(M+'scheduler'); sc.set_timesteps(N); x=torch.randn((1,2048,64),generator=torch.Generator().manual_seed(sd)); log('model')
    for i,t in enumerate(sc.timesteps):
        v=tr(torch.cat([x]*2).to(D),t.expand(2),encoder_hidden_states=c,return_dict=False)[0].float(); u,w=v.chunk(2); x=sc.step(u+7*(w-u),t,x,return_dict=False)[0]
        if i%5==0: log('adim',i+1)
    del tr; torch.save(x,cik+'.pt')
x=torch.load(cik+'.pt'); vae=TripoSGVAEModel.from_pretrained(M+'vae',torch_dtype=torch.float32).eval(); B=1.005
def q(p):
    with torch.autocast('cpu',dtype=D): return vae.decode(x.float(),sampled_points=p[None]).sample[0,:,0].float()
n=129; a=torch.linspace(-B,B,n); g=q(torch.stack(torch.meshgrid(a,a,a,indexing='ij'),-1).reshape(-1,3)).view(n,n,n); log('kaba',float(g.min()),float(g.max()))
while n<cz:
    s=g>0; k=F.max_pool3d(s[None,None].float(),3,1,1)[0,0]-(-F.max_pool3d(-s[None,None].float(),3,1,1)[0,0]); m=n*2-1; h=F.interpolate(g[None,None],size=(m,)*3,mode='trilinear',align_corners=True)[0,0]; b=F.interpolate(k[None,None],size=(m,)*3,mode='nearest')[0,0]>0
    if m>300: b&=(h.abs()<h[b].abs().quantile(.6) if b.sum()<1.6e7 else h.abs()<20)
    ix=b.nonzero(); log(m,'nokta',len(ix)); h[b]=q(ix.float()/(m-1)*2*B-B); g=h; n=m
v,f,_,_=measure.marching_cubes(g.numpy(),0); o=trimesh.Trimesh(v/(n-1)*2*B-B,f[:,::-1]); o.export(cik+'.ply'); log('bitti',len(v),len(f))
