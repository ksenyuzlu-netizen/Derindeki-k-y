Shader "Santral/Canli"
{
    Properties { _MainTex ("Renk", 2D) = "gray" {} _Nor ("Normal", 2D) = "bump" {} _Arm ("ARM", 2D) = "white" {} _Renk ("Carpan", Vector) = (1,1,1,1) _Ayar ("puruz, metal, normal, islak", Vector) = (1,0,1,0) _Isima ("isima", Vector) = (0,0,0,0) _Kivil ("elektrik", Float) = 0 _Kisma ("yuzey kisma", Float) = 1 _El ("elde", Float) = 0 }
    SubShader { Tags { "RenderType"="Opaque" "Queue"="Geometry" } Pass { Cull Back
        CGPROGRAM
        #pragma target 3.0
        #pragma vertex vert
        #pragma fragment frag
        #include "Santral.cginc"
        sampler2D _MainTex, _Nor, _Arm; float4 _Renk, _Ayar, _Isima; float4 _Ortam[6]; float _Kivil, _Kisma, _El;
        struct G { float4 v : POSITION; float3 n : NORMAL; float4 t : TANGENT; float2 uv : TEXCOORD0; };
        struct F { float4 p : SV_POSITION; float2 uv : TEXCOORD0; float3 w : TEXCOORD1; float3 n : TEXCOORD2; float4 t : TEXCOORD3; };
        F vert(G i) { F o; o.p = UnityObjectToClipPos(i.v);
            if (_El > 0.5) {   // eldeki esya: kendi gorus acisi, derinligi one sikisik (duvara girmez)
                o.p.xy *= _El;
            #if defined(UNITY_REVERSED_Z)
                o.p.z = o.p.w - (o.p.w - o.p.z) * 0.12;
            #else
                o.p.z = -o.p.w + (o.p.z + o.p.w) * 0.12;
            #endif
            }
            o.uv = i.uv; o.w = mul(unity_ObjectToWorld, i.v).xyz; o.n = UnityObjectToWorldNormal(i.n); o.t = float4(mul((float3x3)unity_ObjectToWorld, i.t.xyz), i.t.w); return o; }
        float3 Ortam(float3 n) { float3 k = n * n; float3 r = k.x * (n.x > 0 ? _Ortam[0].rgb : _Ortam[1].rgb); r += k.y * (n.y > 0 ? _Ortam[2].rgb : _Ortam[3].rgb); r += k.z * (n.z > 0 ? _Ortam[4].rgb : _Ortam[5].rgb); return r; }
        float4 frag(F i) : SV_Target
        {
            float3 N = normalize(i.n), T = Guvenli(i.t.xyz), B = cross(N, T) * i.t.w; float4 d = tex2D(_MainTex, i.uv), arm = tex2D(_Arm, i.uv); float3 nt = NormalAc(tex2D(_Nor, i.uv), _Ayar.z);
            Yuz s; s.renk = d.rgb * _Renk.rgb * lerp(1, 0.7, _Ayar.w); s.n = normalize(nt.x * T + nt.y * B + nt.z * N); float p = arm.g * _Ayar.x; s.puruz = lerp(p, p * 0.42 + 0.04, _Ayar.w); s.puruz = PuruzYumusat(s.puruz, s.n); s.metal = _Ayar.y; s.ao = arm.r * arm.r; s.isima = _Isima.rgb;
            if (_Kivil > 0.001) { float ad = floor(_SZaman * 24.0) * 0.37; float g = tex2Dlod(_SGurultu, float4(i.w.xy * 0.31 + ad * float2(3.1, 5.7), 0, 3.5)).r - tex2Dlod(_SGurultu, float4(i.w.zy * 0.27 - ad * float2(4.3, 2.9), 0, 3.5)).g; float h = saturate(1 - abs(g) * 16.0); s.isima += float3(0.35, 0.65, 1.0) * ((h * h * h * 7.0 + 0.03) * _Kivil); }
            return float4(Aydinlat(s, IsikAc(Ortam(s.n)), i.w) * _Kisma, 1);
        }
        ENDCG
    } }
}
