import sys,torch,numpy as np
sys.path.insert(0,'m'); 
from PIL import Image
from transformers import PreTrainedModel
if not hasattr(PreTrainedModel,'all_tied_weights_keys'): PreTrainedModel.all_tied_weights_keys={}
from bir.birefnet import BiRefNet
from bir.BiRefNet_config import BiRefNetConfig
from safetensors.torch import load_file
torch.set_num_threads(4); n=BiRefNet(bb_pretrained=False,config=BiRefNetConfig(bb_pretrained=False)) ; print(n.load_state_dict(load_file('m/bir/model.safetensors'),strict=False)); n.float().eval()
for a,b in zip(sys.argv[1::2],sys.argv[2::2]):
    im=Image.open(a).convert('RGB'); x=torch.tensor(np.array(im.resize((1024,1024),Image.BILINEAR))/255.).permute(2,0,1)[None].float(); x=(x-torch.tensor([.485,.456,.406])[None,:,None,None])/torch.tensor([.229,.224,.225])[None,:,None,None]
    with torch.no_grad(): p=n(x)[-1].sigmoid()[0,0].numpy()
    m=np.array(Image.fromarray((p*255).astype(np.uint8)).resize(im.size,Image.BILINEAR))/255.; ys,xs=np.where(m>.5); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    c=np.array(im)[y0:y1,x0:x1]*m[y0:y1,x0:x1,None]+255*(1-m[y0:y1,x0:x1,None]); s=int(max(c.shape[:2])*1.2); o=np.full((s,s,3),255.); q,r=(s-c.shape[0])//2,(s-c.shape[1])//2; o[q:q+c.shape[0],r:r+c.shape[1]]=c; Image.fromarray(o.astype(np.uint8)).save(b)
