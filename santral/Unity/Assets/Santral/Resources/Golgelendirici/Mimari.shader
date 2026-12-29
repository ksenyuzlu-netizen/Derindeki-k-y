Shader "Santral/Mimari"
{
    Properties { _MainTex ("Renk", 2D) = "gray" {} _Nor ("Normal", 2D) = "bump" {} _Arm ("ARM", 2D) = "white" {} _Renk ("Carpan", Vector) = (1,1,1,1) _Ayar ("puruz, metal, normal, kir", Vector) = (1,0,1,1) _IsikS ("sabit", 2D) = "black" {} _IsikA ("ana", 2D) = "black" {} _IsikC ("acil", 2D) = "black" {} }
    SubShader { Tags { "RenderType"="Opaque" "Queue"="Geometry" } Pass { Cull Back
        CGPROGRAM
        #pragma target 3.0
        #pragma vertex vert
        #pragma fragment frag
        #include "Santral.cginc"
        sampler2D _MainTex, _Nor, _Arm, _IsikS, _IsikA, _IsikC; float4 _Renk, _Ayar;
        struct G { float4 v : POSITION; float3 n : NORMAL; float4 t : TANGENT; float2 uv : TEXCOORD0; float2 u2 : TEXCOORD1; };
        struct F { float4 p : SV_POSITION; float4 uv : TEXCOORD0; float3 w : TEXCOORD1; float3 n : TEXCOORD2; float4 t : TEXCOORD3; };
        F vert(G i) { F o; o.p = UnityObjectToClipPos(i.v); o.uv = float4(i.uv, i.u2); o.w = mul(unity_ObjectToWorld, i.v).xyz; o.n = UnityObjectToWorldNormal(i.n); o.t = float4(mul((float3x3)unity_ObjectToWorld, i.t.xyz), i.t.w); return o; }
        float4 frag(F i) : SV_Target
        {
            float3 N = normalize(i.n), T = Guvenli(i.t.xyz), B = cross(N, T) * i.t.w; float4 d = tex2D(_MainTex, i.uv.xy), arm = tex2D(_Arm, i.uv.xy); float3 nt = NormalAc(tex2D(_Nor, i.uv.xy), _Ayar.z);
            float yer = saturate(N.y * 4 - 3); float2 q = yer > 0.5 ? i.w.xz : float2(i.w.x + i.w.z, i.w.y); float g1 = tex2D(_SGurultu, q * 0.071).r, g2 = tex2D(_SGurultu, q * 0.31 + 0.37).g;
            float kir = saturate((g1 * 0.7 + g2 * 0.45 - 0.42) * 2.2); float akinti = (1 - yer) * saturate((tex2D(_SGurultu, float2(q.x * 0.55, q.y * 0.035)).b - 0.47) * 4.0); float dip = (1 - yer) * saturate(1.0 - i.w.y * 0.75 + (g2 - 0.5));
            float3 renk = d.rgb * _Renk.rgb; renk *= lerp(1, 0.55, kir * 0.7 * _Ayar.w); renk *= lerp(float3(1,1,1), float3(0.46, 0.40, 0.34), akinti * 0.42 * _Ayar.w); renk *= lerp(float3(1,1,1), float3(0.40, 0.43, 0.38), dip * _Ayar.w);
            float puruz = arm.g * _Ayar.x; float islak = yer * saturate((g1 * 0.8 + g2 * 0.35 + (0.35 - arm.r * 0.12) - 0.78 + saturate(-i.w.y * 1.4)) * 2.6) * step(i.w.y, 0.05); islak = max(islak, max(akinti * 0.45, dip * 0.45) * _Ayar.w);
            float gol = yer * saturate(islak * 1.9 - 0.9); renk *= lerp(1, 0.60, islak); puruz = lerp(puruz, 0.32, islak); puruz = lerp(puruz, 0.055, gol);
            float2 dal = (tex2D(_SGurultu, i.w.xz * 0.9 + _SZaman * float2(0.011, 0.017)).rg - 0.5) * 0.02; nt = normalize(lerp(nt, float3(dal, 1), gol)); 
            Yuz s; s.renk = renk; s.n = normalize(nt.x * T + nt.y * B + nt.z * N); s.puruz = puruz; s.metal = _Ayar.y * arm.b; s.ao = lerp(1, arm.r, 0.8); s.isima = 0;
            float3 a = tex2D(_IsikS, i.uv.zw).rgb, b = tex2D(_IsikA, i.uv.zw).rgb, c = tex2D(_IsikC, i.uv.zw).rgb; float3 pis = IsikAc(a * a * _SGuc.x + b * b * _SGuc.y + c * c * _SGuc.z); pis *= (0.72 + 0.28 * saturate(dot(s.n, N) * 1.6 - 0.6)) * DevGolgesi(i.w);
            return float4(Aydinlat(s, pis, i.w), 1);
        }
        ENDCG
    } }
}
