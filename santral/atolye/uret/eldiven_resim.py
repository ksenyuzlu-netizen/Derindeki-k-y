# Oyuncunun eldiveni: acik el, ustten
import torch,sys
from diffusers import StableDiffusionXLPipeline, EulerDiscreteScheduler
torch.set_num_threads(4)
p=StableDiffusionXLPipeline.from_single_file('m/rv/RealVisXL_V5.0_Lightning_fp16.safetensors',torch_dtype=torch.bfloat16); p.scheduler=EulerDiscreteScheduler.from_config(p.scheduler.config,timestep_spacing='trailing')
P0='photo of the back of one human hand wearing a tight fitting old dark brown leather glove, all five fingers straight and spread wide apart like a star, seen from directly above, forearm in a dark navy canvas work jacket sleeve, stitched seams, creased worn leather, vertical, centered, isolated on plain light grey background, soft even studio light, photorealistic, sharp details'
for s in map(int,sys.argv[1:]): p(P0,negative_prompt='two hands, pair, two tone, blue leather, palm side, watch, extra fingers, six fingers, missing finger, text, logo, cartoon, blurry, crossed fingers, shadow',width=1024,height=1024,num_inference_steps=6,guidance_scale=1.5,generator=torch.Generator().manual_seed(s)).images[0].save(f'eld_{s}.png'); print(s,flush=True)
