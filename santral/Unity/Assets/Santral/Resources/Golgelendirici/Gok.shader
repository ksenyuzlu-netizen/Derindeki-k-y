Shader "Santral/Gok"
{   // bulutlu gece gogu; simsek bulutu icten aydinlatir
    Properties { _MainTex ("gok", 2D) = "black" {} }
    SubShader { Tags { "RenderType"="Background" "Queue"="Geometry+400" } Pass { ZWrite Off Cull Off
        CGPROGRAM
        #pragma target 3.0
        #pragma vertex vert
        #pragma fragment frag
        #include "Santral.cginc"
        sampler2D _MainTex; float4 _SAy, _SSimsek;
        struct G { float4 v : POSITION; };
        struct F { float4 p : SV_POSITION; float3 w : TEXCOORD0; };
        F vert(G i) { F o; o.p = UnityObjectToClipPos(i.v); o.w = mul(unity_ObjectToWorld, i.v).xyz; return o; }
        float4 frag(F i) : SV_Target
        {
            float3 r = normalize(i.w - _WorldSpaceCameraPos); float2 uv = float2(atan2(r.x, r.z) * 0.15915494 + 0.5, asin(clamp(r.y, -0.9999, 0.9999)) * 0.31830989 + 0.5); float3 c = tex2Dlod(_MainTex, float4(uv, 0, 0)).rgb; c = c * c * 0.5; float yk = saturate(dot(r, _SSimsek.xyz)); float2 bu = r.xz / (abs(r.y) + 0.35) * 0.35; float bul = tex2Dlod(_SGurultu, float4(bu, 0, 1)).r;
            float3 s = c * (_SAy.w * 1.35 + _SSimsek.w * 5.0 * (0.25 + bul)) + float3(0.55, 0.62, 0.78) * (_SSimsek.w * saturate(r.y * 5.0) * (pow(yk, 9.0) * 0.55 + pow(yk, 2.0) * 0.045) * (0.25 + 1.3 * bul * bul));
            float sis = exp(-abs(r.y) * 15.0) * 0.62; return float4(lerp(s, _SSis.rgb, sis), 1);
        }
        ENDCG
    } }
}
