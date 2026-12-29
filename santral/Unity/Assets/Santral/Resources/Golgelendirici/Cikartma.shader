Shader "Santral/Cikartma"
{   // duvardaki ve yerdeki izler: altindaki isigi carparak koyultur, kendi isigi yoktur
    Properties { _MainTex ("iz", 2D) = "white" {} }
    SubShader { Tags { "RenderType"="Transparent" "Queue"="Geometry+20" } Pass { ZWrite Off Cull Off Offset -1, -1 Blend DstColor Zero
        CGPROGRAM
        #pragma target 3.0
        #pragma vertex vert
        #pragma fragment frag
        #include "Santral.cginc"
        sampler2D _MainTex;
        struct G { float4 v : POSITION; float2 uv : TEXCOORD0; };
        struct F { float4 p : SV_POSITION; float2 uv : TEXCOORD0; float3 w : TEXCOORD1; };
        F vert(G i) { F o; o.p = UnityObjectToClipPos(i.v); o.uv = i.uv; o.w = mul(unity_ObjectToWorld, i.v).xyz; return o; }
        float4 frag(F i) : SV_Target { float4 t = tex2D(_MainTex, i.uv); float a = t.a * (1 - SisMiktari(i.w)); return float4(lerp(float3(1, 1, 1), t.rgb, a), 1); }
        ENDCG
    } }
}
