Shader "Santral/Esya"
{
    Properties { _MainTex ("Renk", 2D) = "gray" {} _Nor ("Normal", 2D) = "bump" {} _Arm ("ARM", 2D) = "white" {} _Renk ("Carpan", Vector) = (1,1,1,1) _Ayar ("puruz, metal, normal, kir", Vector) = (1,1,1,1) _Isima ("isima", Vector) = (0,0,0,0) }
    SubShader { Tags { "RenderType"="Opaque" "Queue"="Geometry" } Pass { Cull Back
        CGPROGRAM
        #pragma target 3.0
        #pragma vertex vert
        #pragma fragment frag
        #include "Santral.cginc"
        sampler2D _MainTex, _Nor, _Arm; float4 _Renk, _Ayar, _Isima;
        struct G { float4 v : POSITION; float3 n : NORMAL; float4 t : TANGENT; float2 uv : TEXCOORD0; float4 a : COLOR; float4 b : TEXCOORD2; float4 c : TEXCOORD3; };
        struct F { float4 p : SV_POSITION; float2 uv : TEXCOORD0; float3 w : TEXCOORD1; float3 n : TEXCOORD2; float4 t : TEXCOORD3; float3 e : TEXCOORD4; };
        F vert(G i) { F o; o.p = UnityObjectToClipPos(i.v); o.uv = i.uv; o.w = mul(unity_ObjectToWorld, i.v).xyz; o.n = UnityObjectToWorldNormal(i.n); o.t = float4(mul((float3x3)unity_ObjectToWorld, i.t.xyz), i.t.w); o.e = i.a.rgb * i.a.rgb * _SGuc.x + i.b.rgb * i.b.rgb * _SGuc.y + i.c.rgb * i.c.rgb * _SGuc.z; return o; }
        float4 frag(F i) : SV_Target
        {
            float3 N = normalize(i.n), T = Guvenli(i.t.xyz), B = cross(N, T) * i.t.w; float4 d = tex2D(_MainTex, i.uv), arm = tex2D(_Arm, i.uv); float3 nt = NormalAc(tex2D(_Nor, i.uv), _Ayar.z);
            float g = tex2D(_SGurultu, float2(i.w.x + i.w.z, i.w.y) * 0.23).r; float toz = saturate(N.y) * saturate(g * 1.4 - 0.35) * _Ayar.w; float3 renk = d.rgb * _Renk.rgb * lerp(1, 0.58, saturate(g * 1.7 - 0.6) * _Ayar.w); float g2 = tex2D(_SGurultu, float2(i.w.x - i.w.z, i.w.y) * 0.9 + 0.3).g; float cam = saturate((g * 0.6 + g2 * 0.55 - 0.50) * 3.0 + saturate(0.55 - i.w.y) * saturate(i.w.y + 0.2) * 1.6) * _Ayar.w; renk = lerp(renk, renk * float3(0.50, 0.42, 0.33) + float3(0.012, 0.010, 0.007), cam * 0.75);   // yaglanmis, camurlanmis yerler
            renk = lerp(renk, float3(0.17, 0.155, 0.13), toz * 0.5);
            Yuz s; s.oz = 1; s.renk = renk; s.n = normalize(nt.x * T + nt.y * B + nt.z * N); s.puruz = lerp(lerp(arm.g * _Ayar.x, 0.80, cam * 0.7), 0.85, toz * 0.6); s.puruz = PuruzYumusat(s.puruz, s.n); s.metal = arm.b * _Ayar.y * (1 - toz); s.ao = arm.r; s.isima = _Isima.rgb * (_Isima.w < 0.5 ? 0.0 : _Isima.w < 1.5 ? _SGucHam.x : _Isima.w < 2.5 ? _SGucHam.y : _SGucHam.z);
            return float4(Aydinlat(s, IsikAc(i.e), i.w), 1);
        }
        ENDCG
    } }
}
