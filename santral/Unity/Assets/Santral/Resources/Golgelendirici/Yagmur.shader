Shader "Santral/Yagmur"
{   // kameranin cevresinde ic ice uc silindir; damla cizgileri fener, ay ve simsekte parlar
    Properties { _Guc ("guc", Float) = 1 }
    SubShader { Tags { "RenderType"="Transparent" "Queue"="Transparent+20" } Pass { ZWrite Off Cull Off Blend One One
        CGPROGRAM
        #pragma target 3.0
        #pragma vertex vert
        #pragma fragment frag
        #include "Santral.cginc"
        float _Guc; float4 _SAy, _SSimsek;
        struct G { float4 v : POSITION; float2 uv : TEXCOORD0; };
        struct F { float4 p : SV_POSITION; float2 uv : TEXCOORD0; float3 w : TEXCOORD1; };
        F vert(G i) { F o; o.p = UnityObjectToClipPos(i.v); o.uv = i.uv; o.w = mul(unity_ObjectToWorld, i.v).xyz; return o; }
        float Rast(float q) { float a = frac(q * 0.1031); a *= a + 33.33; a *= a + a; return frac(a); }
        float4 frag(F i) : SV_Target
        {
            float kat = floor(i.uv.x + 0.0001); float n = 130.0 + kat * 95.0; float x = frac(i.uv.x) * n + i.w.y * (0.10 + 0.05 * kat); float s = floor(x); float r = Rast(s + kat * 311.0), r2 = Rast(s * 1.7 + 41.0 + kat * 97.0); float boy = 1.6 + kat * 1.5; float y = i.w.y / boy + _SZaman * (6.5 + 2.0 * r) / boy + r * 17.0; float k = frac(y), no = floor(y); float var = step(0.30, Rast(no * 3.1 + s + r2 * 50.0));
            float en = abs(frac(x) - 0.5 + (r2 - 0.5) * 0.6); float gen = 0.055 + 0.030 * kat; float iz = saturate(1 - en / gen) * smoothstep(0.0, 0.02, k) * saturate(1 - k / (0.16 + 0.10 * r)) * var;
            float3 v = i.w - _SFener.xyz; float d2 = dot(v, v); float c = dot(v, _SFenerYon.xyz) * rsqrt(max(d2, 1e-4)); float f = c > _SFenerYon.w ? FenerSekil(c) / (d2 * 0.55 + 2.2) : 0; float3 isik = _SFenerRenk.rgb * (f * 0.030) + float3(0.010, 0.013, 0.017) * _SAy.w + float3(0.20, 0.24, 0.30) * _SSimsek.w;
            for (int m = 0; m < 4; m++) { float3 q = _SNokta[m].xyz - i.w; isik += _SNoktaRenk[m].rgb * (0.045 / (dot(q, q) + 0.5)); }
            float ort = saturate((i.w.z - 67.9) * 4.0 + saturate((abs(i.w.x) - 2.0) * 4.0)) * step(66.9, i.w.z) * step(0.0, i.w.y); return float4(isik * (iz * _Guc * ort), 0);
        }
        ENDCG
    } }
}
