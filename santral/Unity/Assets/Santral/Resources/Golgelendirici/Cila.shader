Shader "Santral/Cila"
{
    Properties { _MainTex ("", 2D) = "black" {} }
    CGINCLUDE
    #include "UnityCG.cginc"
    sampler2D _MainTex, _Parlak, _SGurultu; float4 _MainTex_TexelSize, _Cila, _Cila2, _Cila3, _Ton;   // _Cila3: merkezden bulaniklik, korku, camdaki su, cig parlama
    struct F { float4 p : SV_POSITION; float2 uv : TEXCOORD0; };
    F vert(appdata_img i) { F o; o.p = UnityObjectToClipPos(i.vertex); o.uv = i.texcoord; return o; }
    float3 Kutu(float2 uv, float s) { float4 o = _MainTex_TexelSize.xyxy * float4(-s, -s, s, s); return (tex2D(_MainTex, uv + o.xy).rgb + tex2D(_MainTex, uv + o.zy).rgb + tex2D(_MainTex, uv + o.xw).rgb + tex2D(_MainTex, uv + o.zw).rgb) * 0.25; }
    ENDCG
    SubShader { Cull Off ZWrite Off ZTest Always
        Pass { CGPROGRAM   // 0: parlak bolgeleri sec
            #pragma target 3.0
            #pragma vertex vert
            #pragma fragment frag
            float4 frag(F i) : SV_Target { float3 c = min(Kutu(i.uv, 1), 40.0); float p = max(c.r, max(c.g, c.b)); return float4(c * saturate((p - 0.75) / max(p, 1e-3)) + c * 0.035, 1); }
            ENDCG }
        Pass { CGPROGRAM   // 1: kucult
            #pragma target 3.0
            #pragma vertex vert
            #pragma fragment frag
            float4 frag(F i) : SV_Target { return float4(Kutu(i.uv, 1), 1); }
            ENDCG }
        Pass { Blend One One CGPROGRAM   // 2: buyutup ekle
            #pragma target 3.0
            #pragma vertex vert
            #pragma fragment frag
            float4 frag(F i) : SV_Target { return float4(Kutu(i.uv, 0.5) * 0.85, 1); }
            ENDCG }
        Pass { CGPROGRAM   // 3: film: parlama, ton, kosegen karartma, gren, yara izi
            #pragma target 3.0
            #pragma vertex vert
            #pragma fragment frag
            float3 Aces(float3 x) { return saturate((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14)); }
            float Lm(float3 c) { float l = dot(c, float3(0.3, 0.6, 0.1)) * _Cila.y; return l / (1.0 + l); }
            float3 Kenar(float2 uv, float3 o)   // merdiven kenarlari yumusat (kose isigi farkina dik yonde iki+iki ornek)
            {
                float2 t = _MainTex_TexelSize.xy; float a = Lm(tex2D(_MainTex, uv - t * 0.5).rgb), b = Lm(tex2D(_MainTex, uv + t * float2(0.5, -0.5)).rgb), c = Lm(tex2D(_MainTex, uv + t * float2(-0.5, 0.5)).rgb), d = Lm(tex2D(_MainTex, uv + t * 0.5).rgb), e = Lm(o);
                float en = max(e, max(max(a, b), max(c, d))), az = min(e, min(min(a, b), min(c, d))); if (en - az < max(0.022, en * 0.10)) return o;
                float2 y = float2(c + d - a - b, a + c - b - d); y = clamp(y / (min(abs(y.x), abs(y.y)) + (a + b + c + d) * 0.03 + 0.004), -7.0, 7.0) * t;
                float3 r = (tex2D(_MainTex, uv - y * 0.1667).rgb + tex2D(_MainTex, uv + y * 0.1667).rgb) * 0.5, q = r * 0.5 + (tex2D(_MainTex, uv - y * 0.5).rgb + tex2D(_MainTex, uv + y * 0.5).rgb) * 0.25; float l = Lm(q); return l < az || l > en ? r : q;
            }
            float4 frag(F i) : SV_Target
            {
                float2 uv = i.uv; float2 m = uv - 0.5; float r2 = dot(m, m);
                float damla = 0; if (_Cila3.z > 0.01) { for (int q = 0; q < 2; q++) { float2 o2 = float2(17.0, 8.0) * (1.0 + q * 0.9), g = uv * o2 + float2(0, (1 - _Cila3.z) * 0.5), id = floor(g), f = g - id - 0.5; float2 hu = frac(id * float2(0.2371, 0.4193) + q * 0.37); float4 h = tex2Dlod(_SGurultu, float4(hu, 0, 0)); float r = 0.07 + 0.27 * h.z * h.z; float2 d2 = f - (h.xy - 0.5) * 0.6; d2.x += 0.10 * sin(d2.y * 9.0 + h.x * 20.0) * (0.4 + h.z); d2.y = d2.y * 0.62 - d2.x * d2.x * 0.8; float m2 = smoothstep(r, r * 0.12, length(d2)) * step(0.64, h.w) * saturate(_Cila3.z * 3 - h.z); uv -= d2 / o2 * m2 * 1.5; damla = max(damla, m2 * saturate(1 - length(d2 + float2(0.3, -0.3) * r) / r * 2.2)); } }   // mercege sicrayan su damlalari
                float sap = _Cila.z * r2 * (1 + _Cila3.y * 1.5 + _Cila3.x * 6); float3 o = tex2D(_MainTex, uv).rgb; float3 c = Kenar(uv, o); c.r = max(0, c.r + tex2D(_MainTex, uv - m * sap).r - o.r); c.b = max(0, c.b + tex2D(_MainTex, uv + m * sap).b - o.b);
                float bu = _Cila3.x * 0.10 + _Cila3.y * 0.005; if (bu > 0.003) { float3 t = 0; float g0 = tex2D(_SGurultu, i.uv * float2(7.1, 4.0) + _Cila2.zw).a; for (int k = 0; k < 5; k++) t += min(tex2D(_MainTex, uv - m * (bu * (k + g0) * saturate(r2 * 5.0))).rgb, 30.0); c = lerp(c, t * 0.2, saturate(r2 * 7.0)); }
                float leke = tex2D(_SGurultu, i.uv * float2(1.6, 0.9) + 0.21).g; c += tex2D(_Parlak, uv).rgb * (_Cila.x * (0.7 + 1.5 * saturate(leke * 2.4 - 1.1))); c *= _Cila.y; float l = dot(c, float3(0.21, 0.72, 0.07)); c = lerp(l.xxx, c, _Ton.w * (1 - _Cila3.y * 0.22)) * _Ton.rgb; c = Aces(c * 0.8);
                float y = dot(c, float3(0.21, 0.72, 0.07)); c *= lerp(float3(0.80, 1.01, 1.10), float3(1.05, 1.0, 0.93), smoothstep(0.02, 0.42, y)); c = max(0, c - 0.0025) * 1.0025; c *= 1.0 + damla * 0.7;   // golgeler soguk, isiklar sicak
                float kose = saturate(1 - r2 * _Cila.w * (1 + _Cila3.y * 0.6)); c *= kose * kose * 0.35 + kose * 0.65; float g1 = tex2D(_SGurultu, i.uv * float2(1.7, 1.0) * 1.3).r; float kenar = saturate(r2 * 3.4 - 0.55 + (g1 - 0.5) * 0.7) * _Cila2.x; c = lerp(c, float3(0.085, 0.006, 0.004) * (0.6 + g1), saturate(kenar));
                float gr = tex2D(_SGurultu, i.uv * float2(7.1, 4.0) + _Cila2.zw).a - 0.5; c += gr * _Cila2.y * (1 - y * 0.6); c = lerp(c, float3(0.93, 0.96, 1.0), saturate(_Cila3.w)); return float4(pow(saturate(c), 1.55), 1);   // ekran egrisi: golgeler derin kalsin
            }
            ENDCG }
        Pass { CGPROGRAM   // 4: yansima panosunu karistir (sabit, ana, acil)
            #pragma target 3.0
            #pragma vertex vert
            #pragma fragment frag
            sampler2D _PA, _PC; float4 _PGuc;
            float4 frag(F i) : SV_Target { float3 a = tex2D(_MainTex, i.uv).rgb, b = tex2D(_PA, i.uv).rgb, c = tex2D(_PC, i.uv).rgb; return float4(sqrt(a * a * _PGuc.x + b * b * _PGuc.y + c * c * _PGuc.z), 1); }
            ENDCG }
    }
}
