"""Golgelendiricileri Unity'nin kendi baslik dosyalariyla derler. python golgelendirici.py <Unity CGIncludes>"""
import re,sys,os,subprocess,tempfile,glob
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../Unity/Assets/Santral/Resources/Golgelendirici'); bad=0
for f in sorted(glob.glob(D+'/*.shader')):
    s=open(f).read(); inc=''.join(re.findall(r'CGINCLUDE(.*?)ENDCG',s,re.S)); assert s.count('{')==s.count('}'),f
    for n,p in enumerate(re.findall(r'CGPROGRAM(.*?)ENDCG',s,re.S)):
        for st,e in(('vert','vert'),('frag','frag')):
            src='#define SHADER_API_D3D11 1\n#define SHADER_TARGET 30\n#define UNITY_VERSION 60003\n#define SHADER_STAGE_%s 1\n#include "HLSLSupport.cginc"\n#include "UnityShaderVariables.cginc"\n// glslang tex2Dlod bilmez; yalnizca denetimde esdegeri\nfloat4 D_T2L(sampler2D s,float4 u){return tex2D(s,u.xy);}\n#undef tex2Dlod\n#define tex2Dlod D_T2L\nfloat4 D_T2G(sampler2D s,float2 u,float2 x,float2 y){return tex2D(s,u);}\n#undef tex2Dgrad\n#define tex2Dgrad D_T2G\n'%({'vert':'VERTEX','frag':'FRAGMENT'}[st])+inc+p
            t=tempfile.NamedTemporaryFile('w',suffix='.hlsl',delete=False); t.write(src); t.close(); r=subprocess.run(['glslangValidator','-D','-V','--auto-map-bindings','--auto-map-locations','-S',st,'-e',e,'-I'+sys.argv[1],'-I'+D,'-o','/dev/null',t.name],capture_output=True,text=True); os.unlink(t.name)
            if r.returncode: bad+=1; print('HATA',os.path.basename(f),n,st,'\n'.join([x for x in r.stdout.splitlines() if 'ERROR' in x][:4]))
    print('bakildi',os.path.basename(f))
print('GOLGELENDIRICILER TAMAM' if not bad else f'{bad} hata'); sys.exit(bad>0)
