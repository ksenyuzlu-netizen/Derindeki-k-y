import torch,time,numpy as np
from PIL import Image
from diffusers import StableDiffusionXLImg2ImgPipeline, EulerDiscreteScheduler
torch.set_num_threads(4)
p=StableDiffusionXLImg2ImgPipeline.from_single_file('m/rv/RealVisXL_V5.0_Lightning_fp16.safetensors',torch_dtype=torch.bfloat16); p.scheduler=EulerDiscreteScheduler.from_config(p.scheduler.config,timestep_spacing='trailing')
a=np.array(Image.open('y1_1.png').convert('RGB').crop((40,700,300,960))); a[:,205:]=a[:,:3].mean((0,1)); a[215:,150:]=a[:,:3].mean((0,1))
im=Image.fromarray(a).resize((1024,1024),Image.LANCZOS); im.save('el_ham.png')
P0='single monstrous right hand and forearm, five long fingers ending in sharp black claws, worn dark leather glove fused with skin, metal rings on the knuckles, thin cables wrapped around the wrist, photorealistic, sharp details, studio light, plain grey background'
for s,g in((1,.5),(2,.62)): p(P0,image=im,negative_prompt='text, blood, blurry, cartoon, two hands, extra fingers',strength=g,num_inference_steps=10,guidance_scale=1.5,generator=torch.Generator().manual_seed(s)).images[0].save(f'e_{s}.png')
