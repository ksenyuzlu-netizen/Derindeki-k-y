Shader "Santral/Golge"
{
    SubShader { Tags { "RenderType"="Opaque" } Pass { Cull Back
        CGPROGRAM
        #pragma target 3.0
        #pragma vertex vert
        #pragma fragment frag
        #include "UnityCG.cginc"
        float4 _SFener, _SGolgeAyar;
        struct F { float4 p : SV_POSITION; float3 w : TEXCOORD0; };
        F vert(float4 v : POSITION) { F o; o.p = UnityObjectToClipPos(v); o.w = mul(unity_ObjectToWorld, v).xyz; return o; }
        float4 frag(F i) : SV_Target { return float4(length(i.w - _SFener.xyz) * _SGolgeAyar.y, 0, 0, 1); }
        ENDCG
    } }
}
