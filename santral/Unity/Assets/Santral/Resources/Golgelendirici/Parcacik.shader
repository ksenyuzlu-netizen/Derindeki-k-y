Shader "Santral/Parcacik"
{   // onceden carpilmis renk: alfa 0 = isik gibi eklenir, alfa 1 = ortur
    Properties { _MainTex ("doku", 2D) = "white" {} }
    SubShader { Tags { "RenderType"="Transparent" "Queue"="Transparent" } Pass { ZWrite Off Cull Off Blend One OneMinusSrcAlpha
        CGPROGRAM
        #pragma target 3.0
        #pragma vertex vert
        #pragma fragment frag
        #include "Santral.cginc"
        sampler2D _MainTex; float _SParcaIsik;
        struct G { float4 v : POSITION; float4 c : TEXCOORD1; float2 uv : TEXCOORD0; };
        struct F { float4 p : SV_POSITION; float4 c : TEXCOORD0; float2 uv : TEXCOORD1; float3 w : TEXCOORD2; };
        F vert(G i) { F o; o.p = UnityObjectToClipPos(i.v); o.c = i.c; o.uv = i.uv; o.w = mul(unity_ObjectToWorld, i.v).xyz; return o; }
        float4 frag(F i) : SV_Target { float4 t = tex2D(_MainTex, i.uv); float s = 1 - SisMiktari(i.w) * 0.8; s *= lerp(1, _SParcaIsik, step(0.0005, i.c.a)); float yakin = saturate((distance(i.w, _WorldSpaceCameraPos) - 0.12) * 4.0); return float4(i.c.rgb * t.rgb * t.a, i.c.a * t.a) * (s * yakin); }
        ENDCG
    } }
}
