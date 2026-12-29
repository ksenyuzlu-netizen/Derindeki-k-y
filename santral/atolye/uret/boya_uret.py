"""Asama B2: hazir i_*.png + d_*.png -> g_*.png"""
import json,sys,time,os,torch; from PIL import Image
G=json.load(open('gorler.json'))
T='photorealistic horror creature, worn blackened steel armor plates, wet dark grey leathery skin with muscle fibres, thick black rubber hoses and cables, scratches, grime, subtle rust, highly detailed, sharp focus, soft even studio lighting, plain grey background'
S={'b0':'front view of a biomechanical monster, '+T,'b180':'back view of a biomechanical monster, armored spine with vertebrae, cables along the back, '+T,'b90':'side view of a biomechanical monster, '+T,'b270':'side view of a biomechanical monster, '+T,'h':'%s of a monster head, black leather hood fused with an old rubber gas mask, seams, metal fittings, '+T,'e':'monstrous clawed hand in worn black leather, long black claws, creases, metal rings, macro photo, '+T}
YON={0:'front view',90:'side view',180:'back view',270:'side view'}
from diffusers import StableDiffusionXLControlNetImg2ImgPipeline,ControlNetModel,EulerDiscreteScheduler
torch.set_num_threads(4); D=torch.bfloat16
cn=ControlNetModel.from_pretrained('m/cnd',torch_dtype=D,variant='fp16'); p=StableDiffusionXLControlNetImg2ImgPipeline.from_single_file('m/rv/RealVisXL_V5.0_Lightning_fp16.safetensors',controlnet=cn,torch_dtype=D); p.scheduler=EulerDiscreteScheduler.from_config(p.scheduler.config,timestep_spacing='trailing'); p.set_progress_bar_config(disable=True)
p.vae.enable_tiling()
for ad,yaw,m,g,eg,par,guc in G:
    if len(sys.argv)>1 and ad not in sys.argv[1:]: continue
    t0=time.time(); init=Image.open(f'i_{ad}.png').convert('RGB'); con=Image.open(f'd_{ad}.png').convert('RGB')
    if guc:
        s=S[par+str(yaw)] if par=='b' else (S[par]%YON[yaw] if par=='h' else S[par])
        init=p(s,image=init,control_image=con,negative_prompt='text, watermark, blood, blurry, cartoon, toy, plastic, white, bright, frame, extra limbs',strength=guc,num_inference_steps=max(8,round(5/guc)),guidance_scale=1.5,controlnet_conditioning_scale=.75,generator=torch.Generator().manual_seed(3)).images[0]
    init.save(f'g_{ad}.png'); print(ad,round(time.time()-t0),'sn',flush=True)
