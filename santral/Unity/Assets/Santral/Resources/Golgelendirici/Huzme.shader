Shader "Santral/Huzme"
{   // lambalarin havadaki isik hunisi
    Properties { _Renk ("renk", Vector) = (1,1,1,1) }
    SubShader { Tags { "RenderType"="Transparent" "Queue"="Transparent+5" } Pass { ZWrite Off Cull Off Blend One One
        CGPROGRAM
        #pragma target 3.0
        #pragma vertex vert
        #pragma fragment frag
        #include "Santral.cginc"
        float4 _Renk;
        struct G { float4 v : POSITION; float3 n : NORMAL; float2 uv : TEXCOORD0; };
        struct F { float4 p : SV_POSITION; float2 uv : TEXCOORD0; float3 w : TEXCOORD1; float3 n : TEXCOORD2; };
        F vert(G i) { F o; o.p = UnityObjectToClipPos(i.v); o.uv = i.uv; o.w = mul(unity_ObjectToWorld, i.v).xyz; o.n = UnityObjectToWorldNormal(i.n); return o; }
        float4 frag(F i) : SV_Target
        {
            float3 V = normalize(_WorldSpaceCameraPos - i.w); float k = abs(dot(normalize(i.n), V)); float g = tex2D(_SGurultu, float2(i.w.x + i.w.z, i.w.y) * 0.16 + _SZaman * float2(0.008, 0.012)).r;
            float a = pow(k, 2.2) * pow(1 - i.uv.y, 1.8) * (0.45 + g) * saturate((distance(i.w, _WorldSpaceCameraPos) - 0.5) * 0.5); return float4(_Renk.rgb * a, 0);
        }
        ENDCG
    } }
}
