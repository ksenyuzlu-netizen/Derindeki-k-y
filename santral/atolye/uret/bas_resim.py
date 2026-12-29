import torch,time
from PIL import Image
from diffusers import StableDiffusionXLImg2ImgPipeline, EulerDiscreteScheduler
torch.set_num_threads(4)
p=StableDiffusionXLImg2ImgPipeline.from_single_file('m/rv/RealVisXL_V5.0_Lightning_fp16.safetensors',torch_dtype=torch.bfloat16); p.scheduler=EulerDiscreteScheduler.from_config(p.scheduler.config,timestep_spacing='trailing')
im=Image.open('y1_1.png').convert('RGB').crop((276,0,556,280)).resize((1024,1024),Image.LANCZOS)
P0='close up of monster head, old rubber gas mask fused with the head, two round glass eye lenses glowing orange, ribbed filter muzzle, side filters, two thick rubber hoses, scratched worn dark leather and metal, photorealistic, sharp details, studio light, plain grey background'
for s,g in((1,.45),(2,.55)):
    t=time.time(); p(P0,image=im,negative_prompt='text, blood, blurry, cartoon',strength=g,num_inference_steps=10,guidance_scale=1.5,generator=torch.Generator().manual_seed(s)).images[0].save(f'b_{s}.png'); print(time.time()-t,flush=True)
