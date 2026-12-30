Shader "Santral/Mimari"
{
    Properties { _MainTex ("Renk", 2D) = "gray" {} _Nor ("Normal", 2D) = "bump" {} _Arm ("ARM", 2D) = "white" {} _Renk ("Carpan", Vector) = (1,1,1,1) _Ayar ("puruz, metal, normal, kir", Vector) = (1,0,1,1) _Alt ("alttaki katman", 2D) = "gray" {} _Soy ("soyulma, alt olcek, derinlik", Vector) = (0,1,1,0) _IsikS ("sabit", 2D) = "black" {} _IsikA ("ana", 2D) = "black" {} _IsikC ("acil", 2D) = "black" {} }
    SubShader { Tags { "RenderType"="Opaque" "Queue"="Geometry" } Pass { Cull Back
        CGPROGRAM
        #pragma target 3.0
        #pragma vertex vert
        #pragma fragment frag
        #include "Santral.cginc"
        sampler2D _MainTex, _Nor, _Arm, _IsikS, _IsikA, _IsikC, _Alt; float4 _Renk, _Ayar, _Soy;
        struct G { float4 v : POSITION; float3 n : NORMAL; float4 t : TANGENT; float2 uv : TEXCOORD0; float2 u2 : TEXCOORD1; };
        struct F { float4 p : SV_POSITION; float4 uv : TEXCOORD0; float3 w : TEXCOORD1; float3 n : TEXCOORD2; float4 t : TEXCOORD3; };
        F vert(G i) { F o; o.p = UnityObjectToClipPos(i.v); o.uv = float4(i.uv, i.u2); o.w = mul(unity_ObjectToWorld, i.v).xyz; o.n = UnityObjectToWorldNormal(i.n); o.t = float4(mul((float3x3)unity_ObjectToWorld, i.t.xyz), i.t.w); return o; }
        float4 frag(F i) : SV_Target
        {
            float3 N = normalize(i.n), T = Guvenli(i.t.xyz), B = cross(N, T) * i.t.w; float2 u = i.uv.xy; float2 dx = ddx(u), dy = ddy(u); float3 bak = _WorldSpaceCameraPos - i.w; float uzak = length(bak); bak /= uzak; float der = max(-_Ayar.y, 0.0) * saturate(1.6 - uzak * 0.14) * _SInce, oz = 1.0;
            if (der > 0.001)
            {   // yuzeyin gercek cukuru: bakisi yukseklik haritasinda yurut, sonra fenere dogru bakip cukurun golgesini bul
                float3 vt = float3(dot(bak, T), dot(bak, B), max(dot(bak, N), 0.22)); float2 ad = -vt.xy / vt.z * der * 0.1667; float h = 1.0, y = 1.0, eh = 1.0; float2 e = u;
                for (int k = 0; k < 6; k++) { eh = y - h; h -= 0.1667; e += ad; y = tex2Dgrad(_Arm, e, dx, dy).b; if (y >= h) break; }
                float f = saturate((y - h) / max(y - h - eh, 1e-3)); u = e - ad * f; h += 0.1667 * f;
                float3 fl = normalize(_SFener.xyz - i.w); if (dot(-fl, _SFenerYon.xyz) > _SFenerYon.w && _SFenerRenk.r > 0.5) { float2 fa = float2(dot(fl, T), dot(fl, B)) / max(dot(fl, N), 0.25) * der; float g = 0; for (int j = 1; j < 4; j++) { float a = j * 0.22; g = max(g, (tex2Dgrad(_Arm, u + fa * a, dx, dy).b - h - a) * (1.25 - a)); } oz = 1.0 - saturate(g * 3.2) * 0.85 * saturate(der * 60.0); }
            }
            float4 d = tex2Dgrad(_MainTex, u, dx, dy), arm = tex2Dgrad(_Arm, u, dx, dy); float3 nt = NormalAc(tex2Dgrad(_Nor, u, dx, dy), abs(_Ayar.z)); float yuk = _Ayar.y < 0 ? arm.b : 0.5;
            float yakin = saturate(1.5 - uzak * 0.42); if (yakin > 0.01) { float2 ku = u.yx * 6.3 + 0.17; float3 kn = tex2D(_Nor, ku).xyz * 2 - 1; nt = normalize(float3(nt.xy + kn.yx * (0.55 * yakin), nt.z)); float ky = tex2D(_Arm, ku).r; d.rgb *= lerp(1.0, 0.62 + 0.45 * ky, yakin); }   // burnunun dibinde ince beton tanesi
            float yer = saturate(N.y * 4 - 3); float yatay = step(0.7, abs(N.y)); float2 q = yatay > 0.5 ? i.w.xz : float2(i.w.x + i.w.z, i.w.y); float g1 = tex2D(_SGurultu, q * 0.071).r, g2 = tex2D(_SGurultu, q * 0.31 + 0.37).g;
            float kir = saturate((g1 * 0.7 + g2 * 0.45 - 0.42) * 2.2); float akinti = (1 - yatay) * saturate((tex2D(_SGurultu, float2(q.x * 0.83 + (g2 - 0.5) * 0.05, q.y * 0.045)).b - 0.60) * 5.0) * saturate((tex2D(_SGurultu, q * float2(0.043, 0.09) + 0.6).b - 0.50) * 4.5); float dip = (1 - yer) * saturate(1.0 - i.w.y * 0.75 + (g2 - 0.5));
            float3 renk = d.rgb * _Renk.rgb; renk *= lerp(1, 0.55, kir * 0.7 * _Ayar.w); renk *= lerp(float3(1,1,1), float3(0.46, 0.40, 0.34), akinti * 0.42 * _Ayar.w); renk *= lerp(float3(1,1,1), float3(0.40, 0.43, 0.38), dip * _Ayar.w);
            float2 soyN = 0; float soy = 0, soyG = 1;
            if (_Soy.x > 0.001)
            {   // dokulen siva/boya: altindaki kaba katman, keskin kirik kenar, kenarin altinda golge
                float f = g1 * 0.50 + g2 * 0.24 + tex2D(_SGurultu, q * 1.37 + 0.71).b * 0.16 + tex2D(_SGurultu, q * 5.1).r * 0.10 + saturate(0.55 - i.w.y) * 0.16 * (1 - yer); float es = 1.0 - _Soy.x; float2 qx = ddx(q), qy = ddy(q); float dt = qx.x * qy.y - qx.y * qy.x; dt = abs(dt) < 1e-9 ? 1e-9 : dt; float2 fg = float2(ddx(f), ddy(f)); float2 gr = float2(fg.x * qy.y - fg.y * qx.y, fg.y * qx.x - fg.x * qy.x) / dt; float en = max(fwidth(f), 0.004);
                soy = (1 - yer) * smoothstep(es - en * 0.5, es + en, f); float ken = (1 - yer) * saturate(1 - abs(f - es) / (0.010 + en * 1.5)); float ic = (1 - yer) * step(es, f) * saturate(1 - (f - es) * 22.0); soyN = -gr / max(length(gr), 0.15) * ken * 1.1 * _Soy.z; soyG = 1 - 0.50 * ic * saturate(0.4 + gr.y * 3.0) * _Soy.z;
                float3 alt = tex2D(_Alt, q * _Soy.y).rgb; alt *= lerp(0.72, 1.05, g2) * _Soy.w; renk = lerp(renk, alt, soy); renk = lerp(renk, float3(0.42, 0.40, 0.36), ken * (1 - soy) * 0.40);
            }
            float puruz = lerp(arm.g * _Ayar.x, 0.92, soy); float islak = yer * saturate((g1 * 0.8 + g2 * 0.35 + (0.35 - arm.r * 0.12) - 0.78 + saturate(-i.w.y * 1.4)) * 2.6) * step(i.w.y, 0.05); islak = max(islak, max(akinti * 0.45, dip * 0.45) * _Ayar.w);
            float gol = yer * saturate(islak * 1.9 - 0.9); renk *= lerp(1, 0.60, islak); puruz = lerp(puruz, 0.32, islak); puruz = lerp(puruz, 0.055, gol);
            float2 dal = (tex2D(_SGurultu, i.w.xz * 0.9 + _SZaman * float2(0.011, 0.017)).rg - 0.5) * 0.02; nt = normalize(lerp(nt, float3(dal, 1), gol)); 
            Yuz s; s.renk = renk; s.n = normalize(nt.x * T + nt.y * B + nt.z * N + (yatay > 0.5 ? float3(soyN.x, 0, soyN.y) : float3(soyN.x, 0, soyN.x) * (1 - abs(N)) + float3(0, soyN.y, 0))); s.puruz = puruz; s.metal = max(_Ayar.y, 0) * arm.b; s.ao = lerp(1, arm.r, 0.8) * lerp(1, 0.55 + 0.6 * yuk, _Ayar.y < 0 ? 1 : 0); s.oz = oz * soyG; s.ao *= soyG; s.isima = 0;
            float3 a = tex2D(_IsikS, i.uv.zw).rgb, b = tex2D(_IsikA, i.uv.zw).rgb, c = tex2D(_IsikC, i.uv.zw).rgb; float3 pis = IsikAc(a * a * _SGuc.x + b * b * _SGuc.y + c * c * _SGuc.z); float3 yk = normalize(N + float3(0, 0.95, 0) + float3(0.35, 0, 0.25) * yer); pis *= clamp(dot(s.n, yk) / max(dot(N, yk), 0.2), 0.15, 1.7) * DevGolgesi(i.w);   // tavandan gelen isik yuzeyin kabartisini gosterir
            return float4(Aydinlat(s, pis, i.w), 1);
        }
        ENDCG
    } }
}
