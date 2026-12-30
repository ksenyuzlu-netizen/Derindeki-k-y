Shader "Santral/Su"
{
    Properties { _Ayna ("ayna", 2D) = "black" {} }
    SubShader { Tags { "RenderType"="Transparent" "Queue"="Transparent-10" } Pass { ZWrite Off Blend One OneMinusSrcAlpha Cull Back
        CGPROGRAM
        #pragma target 3.0
        #pragma vertex vert
        #pragma fragment frag
        #include "Santral.cginc"
        sampler2D _SAyna; float4 _SAynaAyar; float4 _SHalka[8]; float _SCarpik;
        struct F { float4 p : SV_POSITION; float3 w : TEXCOORD0; float4 e : TEXCOORD1; };
        F vert(float4 v : POSITION) { F o; o.p = UnityObjectToClipPos(v); o.w = mul(unity_ObjectToWorld, v).xyz; o.e = ComputeScreenPos(o.p); return o; }
        float4 frag(F i) : SV_Target
        {
            float t = _SZaman; float2 q = i.w.xz; float2 n = (tex2D(_SGurultu, q * 0.21 + float2(t * 0.013, t * 0.009)).rg - 0.5) + (tex2D(_SGurultu, q * 0.57 - float2(t * 0.021, -t * 0.015)).gb - 0.5) * 0.7; n *= 0.075;
            for (int k = 0; k < 8; k++) { float yas = t - _SHalka[k].z; if (yas < 0 || yas > 2.6) continue; float2 d = q - _SHalka[k].xy; float u = length(d) + 1e-3, c = yas * 1.55; float z = (u - c) * 9.0; float g = exp(-z * z * 0.22) * sin(z * 2.2) * (1 - yas / 2.6) * _SHalka[k].w / (1 + u * 0.7); n += d / u * g * 0.32; }
            float3 N = normalize(float3(n.x, 1, n.y)), V = normalize(_WorldSpaceCameraPos - i.w); float zar = saturate((tex2D(_SGurultu, q * 0.19 + float2(-t * 0.004, t * 0.003) + n * 0.6).b * 0.8 + tex2D(_SGurultu, q * 0.93 + n).r * 0.45 - 0.72) * 4.0);   // yuzeyde yuzen yagli kir
            float fr = (0.24 + 0.76 * pow(1 - saturate(dot(N, V)), 2.4)) * (1 - 0.70 * zar); float3 R = reflect(-V, N); R.y = abs(R.y);
            float3 y = PanoOku(KutuIzdusum(i.w, R), 0.6); float2 e = i.e.xy / i.e.w + n * float2(0.55, 1.1); float4 a = tex2D(_SAyna, e) * _SAynaAyar.x; y = y * (1 - a.a) + a.rgb;
            float3 dif = 0, spc = 0; float3 l = _SFener.xyz - i.w; float u2 = dot(l, l); float3 L = normalize(l); float cs = dot(-L, _SFenerYon.xyz); if (cs > _SFenerYon.w) { float son = saturate(1 - u2 * u2 * _SFener.w * _SFener.w); Isik(L, V, N, _SFenerRenk.rgb * (FenerSekil(cs) * son * son / (u2 * 0.45 + 3.5 + 6.0 / (u2 + 0.8))) * FenerGolge(i.w, 1), 0.10, dif, spc); }
            for (int m = 0; m < 4; m++) { float3 p = _SNokta[m].xyz - i.w; float d2 = dot(p, p), w = saturate(1 - d2 * _SNokta[m].w); if (w > 0) Isik(normalize(p), V, N, _SNoktaRenk[m].rgb * (w * w / (d2 + 0.25)), 0.09, dif, spc); }
            float3 bulanik = float3(0.012, 0.017, 0.013) * (dif * 1.4 + 0.25 * (_SGuc.y + _SGuc.z) * 0.12) * (1 + 1.6 * zar) + float3(0.020, 0.017, 0.011) * zar * dif; float ort = lerp(0.62, 0.90, zar);
            if (_SCarpik > 0.01) { float ad = floor(t * 20.0) * 0.41; float g = tex2Dlod(_SGurultu, float4(q * 0.13 + ad * float2(1.7, 2.3), 0, 3)).r - tex2Dlod(_SGurultu, float4(q * 0.17 - ad * float2(2.9, 1.3), 0, 3)).b; float h = saturate(1 - abs(g) * 13.0) * smoothstep(0.52, 0.72, tex2D(_SGurultu, q * 0.061 + t * float2(0.35, -0.6)).g + 0.12 * sin(t * 31.0)); bulanik += float3(0.30, 0.62, 1.1) * (h * h * h * 9.0 + 0.012) * _SCarpik; }
            float3 c = y * fr + spc * 0.35 * (fr + 0.04) * 3.0 + bulanik; float o = saturate(ort + fr); float sis = SisMiktari(i.w); c = lerp(c, _SSis.rgb * o, sis); float3 gv = i.w - _WorldSpaceCameraPos; float gu = length(gv); c += Huzme(i.w, gv / gu, gu) * o; return float4(c, o);
        }
        ENDCG
    } }
}
