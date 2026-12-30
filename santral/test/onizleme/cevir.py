"""Unity golgelendiricilerini onizleme icin WebGL2'ye cevirir. python cevir.py <cikis.json>"""
import re,sys,os,subprocess,tempfile,glob,json
K=os.path.dirname(os.path.abspath(__file__)); D=K+'/../../Unity/Assets/Santral/Resources/Golgelendirici'; O={}
def dok(s):
    s=re.sub(r'sampler2D\s+([\w,\s]+);',lambda m:' '.join(f'Texture2D {n.strip()}; SamplerState {n.strip()}_s;' for n in m[1].split(',')),s)
    s=re.sub(r'tex2Dlod\((\w+), float4\(',r'\1.SampleLevel4(\1_s, float4(',s); s=re.sub(r'tex2D\((\w+),',r'\1.Sample(\1_s,',s)
    s=re.sub(r'tex2Dgrad\((\w+),',r'\1.SampleGrad(\1_s,',s)
    return re.sub(r'SampleLevel4\((\w+), float4\(((?:[^()]|\([^()]*\))*), 0, ([^()]*)\)\)',r'SampleLevel(\1, \2, \3)',s)
STUB='''float4x4 unity_ObjectToWorld; float4x4 unity_MatrixVP; float3 _WorldSpaceCameraPos;
#define UNITY_MATRIX_VP unity_MatrixVP
struct appdata_img { float4 vertex : POSITION; float2 texcoord : TEXCOORD0; };
float4 UnityObjectToClipPos(float4 v){ return mul(unity_MatrixVP, mul(unity_ObjectToWorld, float4(v.xyz,1))); }
float3 UnityObjectToWorldNormal(float3 n){ return normalize(mul((float3x3)unity_ObjectToWorld, n)); }
float3 UnityObjectToWorldDir(float3 n){ return normalize(mul((float3x3)unity_ObjectToWorld, n)); }
float4 ComputeScreenPos(float4 p){ return float4(p.xy*0.5+p.w*0.5, p.zw); }
'''
tmp=tempfile.mkdtemp(); open(tmp+'/Santral.cginc','w').write(dok(open(D+'/Santral.cginc').read())); open(tmp+'/UnityCG.cginc','w').write('#ifndef UCG\n#define UCG\n'+STUB+'#endif\n')
for f in sorted(glob.glob(D+'/*.shader')):
    s=open(f).read(); inc=''.join(re.findall(r'CGINCLUDE(.*?)ENDCG',s,re.S)); L=[]
    for p in re.findall(r'CGPROGRAM(.*?)ENDCG',s,re.S):
        r={}
        for st in('vert','frag'):
            h=f'{tmp}/a.hlsl'; open(h,'w').write(dok(inc+p)); a=subprocess.run(['glslangValidator','-D','-V','--auto-map-bindings','--auto-map-locations','-S',st,'-e',st,'-I'+tmp,'-o',f'{tmp}/{st}.spv',h],capture_output=True,text=True); assert a.returncode==0,(f,a.stdout)
            g=subprocess.run(['spirv-cross','--version','300','--es',f'{tmp}/{st}.spv'],capture_output=True,text=True); assert g.returncode==0,g.stderr; r[st]=g.stdout
            r[st+'_y']=json.loads(subprocess.run(['spirv-cross','--reflect','json',f'{tmp}/{st}.spv'],capture_output=True,text=True).stdout)
        L.append(r)
    O[os.path.basename(f)[:-7]]=L
json.dump(O,open(sys.argv[1],'w')); print({k:len(v) for k,v in O.items()})
