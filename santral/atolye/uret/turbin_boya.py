"""turbin yuzeyini boyar: tb/renk0.png + tb/derinlik.png -> tb/boya.png (yatayda dikissiz)"""
import torch,time,sys,numpy as np; from PIL import Image
from diffusers import StableDiffusionXLControlNetImg2ImgPipeline,ControlNetModel,EulerDiscreteScheduler
torch.set_num_threads(4); D=torch.bfloat16
cn=ControlNetModel.from_pretrained('m/cnd',torch_dtype=D,variant='fp16'); p=StableDiffusionXLControlNetImg2ImgPipeline.from_single_file('m/rv/RealVisXL_V5.0_Lightning_fp16.safetensors',controlnet=cn,torch_dtype=D); p.scheduler=EulerDiscreteScheduler.from_config(p.scheduler.config,timestep_spacing='trailing'); p.set_progress_bar_config(disable=True); p.vae.enable_tiling()
T='photo of the painted steel casing of an old abandoned soviet hydroelectric generator, flat front view, chipped faded dark green industrial paint, bare metal edges, rust streaks, oil stains, dirty bolts and rivets, copper windings, dust, photorealistic, highly detailed, sharp focus, even flat lighting'
N='text, letters, watermark, people, blurry, cartoon, toy, plastic, clean, shiny, perspective, sky, strong shadows'
def ciz(i,d,g,n,sd,c=.7): return p(T,image=i,control_image=d,negative_prompt=N,strength=g,num_inference_steps=n,guidance_scale=1.5,controlnet_conditioning_scale=c,generator=torch.Generator().manual_seed(sd)).images[0]
sar=lambda a,q:np.concatenate([a[:,-q:],a,a[:,:q]],1)
def coz(a,q):   # sarilmis kenarlari karistirip geri al
    w=a.shape[1]-2*q; o=a[:,q:q+w].astype(np.float32); k=np.linspace(.5,1,q)[None,:,None]; o[:,:q]=o[:,:q]*k+a[:,q+w:].astype(np.float32)*(1-k); o[:,-q:]=o[:,-q:]*k[:,::-1]+a[:,:q].astype(np.float32)*(1-k[:,::-1]); return o
t=time.time(); I=Image.open('tb/renk0.png').convert('RGB'); Z=Image.open('tb/derinlik.png').convert('RGB'); k=lambda im:Image.fromarray(sar(np.array(im.resize((1024,1024),Image.LANCZOS)),128))
a=np.array(ciz(k(I),k(Z),.55,9,int(sys.argv[1]) if len(sys.argv)>1 else 3)); a=coz(a,128); Image.fromarray(a.astype(np.uint8)).save('tb/boya1.png'); print('ilk',round(time.time()-t),flush=True)
b=np.array(Image.fromarray(a.astype(np.uint8)).resize((2048,2048),Image.LANCZOS)); z=np.array(Z); o=np.zeros((2048,2048,3),np.float32); w=np.zeros((2048,2048,1),np.float32); r=np.clip(np.minimum(np.arange(1024)+1,1024-np.arange(1024))/200,0,1); m=(r[:,None]*r[None])[...,None]
for y in(0,512,1024):
    for x in(0,683,1366):
        ix=np.arange(x,x+1024)%2048; g=np.array(ciz(Image.fromarray(b[y:y+1024][:,ix]),Image.fromarray(z[y:y+1024][:,ix]),.38,10,7)).astype(np.float32)
        mm=m.copy()
        if y==0: mm=np.maximum(mm,(np.where(np.arange(1024)<200,1,0)[:,None]*r[None])[...,None])
        if y==1024: mm=np.maximum(mm,(np.where(np.arange(1024)>823,1,0)[:,None]*r[None])[...,None])
        mm=np.maximum(mm,1e-3); o[y:y+1024,ix]+=g*mm; w[y:y+1024,ix]+=mm; print(y,x,round(time.time()-t),flush=True)
Image.fromarray(np.clip(o/w,0,255).astype(np.uint8)).save('tb/boya.png'); print('TURBIN BOYA TAMAM')
