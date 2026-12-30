Shader "Santral/Canli"
{
    Properties { _MainTex ("Renk", 2D) = "gray" {} _Nor ("Normal", 2D) = "bump" {} _Arm ("ARM", 2D) = "white" {} _Renk ("Carpan", Vector) = (1,1,1,1) _Ayar ("puruz, metal, normal, islak", Vector) = (1,0,1,0) _Isima ("isima", Vector) = (0,0,0,0) _Kivil ("elektrik", Float) = 0 _Kisma ("yuzey kisma", Float) = 1 _El ("elde", Float) = 0 _Damar ("damar isigi", Float) = 0 _Cam ("goz cami", Float) = 0 _Hasar ("yara", Float) = 0 _Vurus ("isabet", Float) = 0 }
    SubShader { Tags { "RenderType"="Opaque" "Queue"="Geometry" } Pass { Cull Back
        CGPROGRAM
        #pragma target 3.0
        #pragma vertex vert
        #pragma fragment frag
        #include "Santral.cginc"
        sampler2D _MainTex, _Nor, _Arm; float4 _Renk, _Ayar, _Isima; float4 _Ortam[6]; float _Kivil, _Kisma, _El, _Damar, _Cam, _Hasar, _Vurus;
        struct G { float4 v : POSITION; float3 n : NORMAL; float4 t : TANGENT; float2 uv : TEXCOORD0; float3 bag : TEXCOORD1; };
        struct F { float4 p : SV_POSITION; float2 uv : TEXCOORD0; float3 w : TEXCOORD1; float3 n : TEXCOORD2; float4 t : TEXCOORD3; float3 bag : TEXCOORD4; };
        F vert(G i) { F o; o.p = UnityObjectToClipPos(i.v);
            if (_El > 0.5) {   // eldeki esya: kendi gorus acisi, derinligi one sikisik (duvara girmez)
                o.p.xy *= _El;
            #if defined(UNITY_REVERSED_Z)
                o.p.z = o.p.w - (o.p.w - o.p.z) * 0.12;
            #else
                o.p.z = -o.p.w + (o.p.z + o.p.w) * 0.12;
            #endif
            }
            o.bag = i.bag; o.uv = i.uv; o.w = mul(unity_ObjectToWorld, i.v).xyz; o.n = UnityObjectToWorldNormal(i.n); o.t = float4(mul((float3x3)unity_ObjectToWorld, i.t.xyz), i.t.w); return o; }
        float3 Ortam(float3 n) { float3 k = n * n; float3 r = k.x * (n.x > 0 ? _Ortam[0].rgb : _Ortam[1].rgb); r += k.y * (n.y > 0 ? _Ortam[2].rgb : _Ortam[3].rgb); r += k.z * (n.z > 0 ? _Ortam[4].rgb : _Ortam[5].rgb); return r; }
        float4 frag(F i) : SV_Target
        {
            float3 N = normalize(i.n), T = Guvenli(i.t.xyz), B = cross(N, T) * i.t.w; float4 d = tex2D(_MainTex, i.uv), arm = tex2D(_Arm, i.uv); float3 nt = NormalAc(tex2D(_Nor, i.uv), _Ayar.z);
            Yuz s; s.oz = 1; s.renk = d.rgb * _Renk.rgb * lerp(1, 0.7, _Ayar.w); s.n = normalize(nt.x * T + nt.y * B + nt.z * N); float p = arm.g * _Ayar.x; s.puruz = lerp(p, p * 0.42 + 0.04, _Ayar.w); s.puruz = PuruzYumusat(s.puruz, s.n); s.metal = _Ayar.y; s.ao = arm.r * arm.r; s.isima = _Isima.rgb;
            s.metal = max(s.metal, arm.b * step(0.001, _Cam));   // parilti dokunun rengini tasir, ayrinti ezilmez
            float goz = step(0.90, arm.b) * step(0.001, _Cam);
            if (goz > 0.5)
            {   // goz camlari: icinde turuncu kor yanar, nefes gibi kabarir, ara ara cizirdar; egik bakista kararir
                float3 Vc = normalize(_WorldSpaceCameraPos - i.w); float yz = saturate(dot(s.n, Vc)); float cz = tex2Dlod(_SGurultu, float4(_SZaman * 0.83, 0.37, 0, 0)).r; float nabiz = (0.80 + 0.20 * sin(_SZaman * 2.1)) * lerp(1, 0.35, step(0.74, cz));
                float3 kor = d.rgb * d.rgb; s.isima += (float3(1.0, 0.29, 0.03) * (0.35 + 0.65 * yz * yz) * (0.20 + 2.4 * kor.r)) * (nabiz * _Cam * (0.25 + 0.75 * min(_SCekYer.w, 1.3))); s.renk = 0.02; s.metal = 0; s.puruz = 0.08;
            }
            if (_Damar > 0.001)
            {   // cekirdekten yayilan sicak damarlar, islak deri ve sirt kenarindaki soluk cizgi
                float u = distance(i.w, _SCekYer.xyz); float a = tex2D(_SGurultu, i.uv * 1.7).r, b = tex2D(_SGurultu, i.uv * 5.3 + 0.31).g; float dm = saturate(1 - abs(a - 0.5 + (b - 0.5) * 0.22) * 42.0); dm = dm * (0.25 + 0.75 * saturate((b - 0.35) * 3.0)); float dalga = 0.5 + 0.5 * sin(u * 8.0 - _SZaman * 5.2);
                s.isima += float3(1.0, 0.17, 0.02) * (dm * exp(-u * 4.6) * dalga * _SCekYer.w * 3.2 * _Damar); float islak = saturate((a * 0.7 + b * 0.6 - 0.56) * 3.2);
                // cilali metal degil: kir baglamis, pullanmis, yer yer islak kabuk
                float2 iu = i.uv * 13.0; float c0 = tex2D(_SGurultu, iu).b, cx = tex2D(_SGurultu, iu + float2(0.006, 0)).b, cy = tex2D(_SGurultu, iu + float2(0, 0.006)).b; float kab = (1 - goz) * saturate(2.2 - distance(i.w, _WorldSpaceCameraPos) * 0.18); s.n = normalize(s.n - (T * (cx - c0) + B * (cy - c0)) * (3.2 * kab));
                float kirli = saturate((tex2D(_SGurultu, i.uv * 2.9 + 0.57).r * 0.75 + c0 * 0.55 - 0.42) * 3.4) * (1 - goz); float3 kum = lerp(float3(0.019, 0.015, 0.012), float3(0.050, 0.019, 0.008), saturate(b * 2.4 - 0.7)) * (0.22 + 0.85 * c0); s.renk = lerp(s.renk * (0.22 + 0.40 * c0), kum + d.rgb * 0.025, kirli); s.metal *= 1 - 0.38 * kirli; s.puruz = lerp(max(s.puruz, 0.50 * (1 - goz)), 0.88, kirli);
                s.puruz = lerp(max(s.puruz, 0.38 * (1 - goz)), lerp(0.46, 0.08, goz), max(islak * 0.7, goz)); s.renk *= lerp(1, 0.6, islak);
                if (_Hasar + _Vurus > 0.01)
                {   // vuruldukca kabuk catlar: catlagin ici kor, kenari komur
                    float3 g = i.bag; float n0 = tex2Dlod(_SGurultu, float4(g.xy * 0.33 + 0.13, 0, 1)).r - tex2Dlod(_SGurultu, float4(g.zy * 0.39 + 0.57, 0, 1)).g, n1 = tex2Dlod(_SGurultu, float4(g.zy * 0.95 + 0.21, 0, 1)).r - tex2Dlod(_SGurultu, float4(g.xy * 0.88 + 0.73, 0, 1)).g, bol = tex2Dlod(_SGurultu, float4(g.xz * 0.47 + g.y * 0.31, 0, 2)).b;
                    float yay = saturate((_Hasar * 1.35 - bol + 0.05) * 3.5) * (1 - goz); float uz = distance(i.w, _WorldSpaceCameraPos), jt = (c0 - 0.5) * 0.028 * saturate(1.6 - uz * 0.3); float cz = min(abs(n0 + jt), abs(n1 + jt) * 1.5 + 0.004 + uz * 0.0022); float gen = lerp(0.009, 0.026, _Hasar) * (1 + uz * 0.05), ic = saturate(1 - cz / gen) * yay, dis = saturate(1 - cz / (gen * 3.2)) * yay;
                    s.renk *= 1 - 0.85 * dis; s.puruz = lerp(s.puruz, 0.9, dis); float at = 0.65 + 0.35 * sin(_SZaman * 3.1 + bol * 14.0); s.isima += lerp(float3(0.75, 0.07, 0.008), float3(1.0, 0.26, 0.04), ic * ic) * (ic * (0.95 + 1.6 * _Vurus) * at * min(_SCekYer.w + 0.25, 1.6)); s.isima += float3(1.0, 0.24, 0.04) * (_Vurus * exp(-u * 3.6) * 0.35 * (0.3 + c0));
                }
                float3 Vk = normalize(_WorldSpaceCameraPos - i.w); float kn = 1 - saturate(dot(s.n, Vk)); s.isima += Ortam(s.n) * (kn * kn * kn * 0.12 * arm.r);
            }
            if (_El > 0.5 && _Ayar.y < 0.5)
            {   // eldiven burnunun dibinde: deri gozenegi, asinmis yerler
                float2 eu = i.uv * 26.0; float e0 = tex2D(_SGurultu, eu).b, ex = tex2D(_SGurultu, eu + float2(0.005, 0)).b, ey = tex2D(_SGurultu, eu + float2(0, 0.005)).b, eb = tex2D(_SGurultu, i.uv * 1.9 + 0.2).r; 
                s.n = normalize(s.n - (T * (ex - e0) + B * (ey - e0)) * 1.5); float asin = saturate((eb * 0.7 + e0 * 0.6 - 0.60) * 3.0); s.renk *= lerp(0.80 + 0.4 * e0, 1.35, asin); s.puruz = saturate(s.puruz + (e0 - 0.5) * 0.24 + asin * 0.12);
            }
            if (_Kivil > 0.001) { float ad = floor(_SZaman * 24.0) * 0.37; float g = tex2Dlod(_SGurultu, float4(i.w.xy * 0.31 + ad * float2(3.1, 5.7), 0, 3.5)).r - tex2Dlod(_SGurultu, float4(i.w.zy * 0.27 - ad * float2(4.3, 2.9), 0, 3.5)).g; float h = saturate(1 - abs(g) * 16.0); s.isima += float3(0.35, 0.65, 1.0) * ((h * h * h * 7.0 + 0.03) * _Kivil); }
            return float4(Aydinlat(s, IsikAc(Ortam(s.n)), i.w) * _Kisma, 1);
        }
        ENDCG
    } }
}
