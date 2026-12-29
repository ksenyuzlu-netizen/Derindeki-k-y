import torch,sys,time
from diffusers import StableDiffusionXLPipeline, EulerDiscreteScheduler
torch.set_num_threads(4)
p=StableDiffusionXLPipeline.from_single_file('m/rv/RealVisXL_V5.0_Lightning_fp16.safetensors',torch_dtype=torch.bfloat16)
p.scheduler=EulerDiscreteScheduler.from_config(p.scheduler.config,timestep_spacing='trailing')
p.vae.to(torch.float32); 
print('yuklendi',flush=True)
P0=open(sys.argv[1]).read().strip(); N='text, watermark, blood, gore, wound, nude, genitals, cropped, blurry, multiple people, weapon, background objects'
W,H=int(sys.argv[3]),int(sys.argv[4])
for s in map(int,sys.argv[5:]):
    t=time.time(); l=p(P0,negative_prompt=N,num_inference_steps=6,guidance_scale=1.4,width=W,height=H,generator=torch.Generator().manual_seed(s),output_type='latent').images
    with torch.no_grad(): i=p.vae.decode(l.float()/p.vae.config.scaling_factor).sample
    p.image_processor.postprocess(i)[0].save(f'{sys.argv[2]}_{s}.png'); print(s,round(time.time()-t),'sn',flush=True)
