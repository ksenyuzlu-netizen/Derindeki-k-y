Shader "Santral/Avlu"
{   // disarisi: ay ve simsek yonlu isigi, islak yuzey, su birikintisi ve damla halkalari
    Properties { _MainTex ("Renk", 2D) = "gray" {} _Nor ("Normal", 2D) = "bump" {} _Arm ("ARM", 2D) = "white" {} _Renk ("Carpan", Vector) = (1,1,1,1) _Ayar ("puruz, metal, normal, zemin", Vector) = (1,0,1,0) _Isima ("isima", Vector) = (0,0,0,0) }
    SubShader { Tags { "RenderType"="Opaque" "Queue"="Geometry" } Pass { Cull Back
        CGPROGRAM
        #pragma target 3.0
        #pragma vertex vert
        #pragma fragment frag
        #include "Santral.cginc"
        sampler2D _MainTex, _Nor, _Arm; float4 _Renk, _Ayar, _Isima, _SAy, _SSimsek;
        struct G { float4 v : POSITION; float3 n : NORMAL; float4 t : TANGENT; float2 uv : TEXCOORD0; };
        struct F { float4 p : SV_POSITION; float2 uv : TEXCOORD0; float3 w : TEXCOORD1; float3 n : TEXCOORD2; float4 t : TEXCOORD3; };
        F vert(G i) { F o; o.p = UnityObjectToClipPos(i.v); o.uv = i.uv; o.w = mul(unity_ObjectToWorld, i.v).xyz; o.n = UnityObjectToWorldNormal(i.n); o.t = float4(mul((float3x3)unity_ObjectToWorld, i.t.xyz), i.t.w); return o; }
        float Rast(float2 p) { float3 q = frac(float3(p.x, p.y, p.x) * 0.1031); q += dot(q, q.yzx + 33.33); return frac((q.x + q.y) * q.z); }
        float2 Damla(float2 p, float kay)
        {   // su birikintisine dusen damlalarin halkalari
            float2 c = floor(p); float2 f = frac(p) - 0.5; float r = Rast(c + kay); float z = _SZaman * 1.25 + r; float k = floor(z); float t = z - k; f += (float2(Rast(c + k * 1.7 + kay), Rast(c - k * 2.3 + kay)) - 0.5) * 0.55; float u = length(f) + 1e-4; float h = sin((u - t * 0.42) * 62.0) * exp(-abs(u - t * 0.42) * 26.0) * (1 - t) * step(u, 0.46); return f / u * h;
        }
        float4 frag(F i) : SV_Target
        {
            float3 N = normalize(i.n), T = Guvenli(i.t.xyz), B = cross(N, T) * i.t.w; float4 d = tex2D(_MainTex, i.uv), arm = tex2D(_Arm, i.uv); float3 nt = NormalAc(tex2D(_Nor, i.uv), _Ayar.z); float3 V = normalize(_WorldSpaceCameraPos - i.w); float uz = distance(i.w, _WorldSpaceCameraPos);
            Yuz s; s.oz = 1; s.isima = _Isima.rgb; s.metal = arm.b * _Ayar.y; s.ao = arm.r; float3 n = normalize(nt.x * T + nt.y * B + nt.z * N); float3 renk = d.rgb * _Renk.rgb; float p = arm.g * _Ayar.x;
            if (_Ayar.w > 0.5)
            {
                float g = tex2D(_SGurultu, i.w.xz * 0.083 + 0.17).r * 0.68 + tex2D(_SGurultu, i.w.xz * 0.31).g * 0.36; float gol = smoothstep(0.475, 0.60, g); float2 h = (Damla(i.w.xz * 2.6, 3.1) + Damla(i.w.xz * 4.1 + 7.7, 11.3)) * saturate(1.5 - uz * 0.085);
                renk *= lerp(0.50, 0.20, gol); p = lerp(p * 0.52 + 0.06, 0.035, gol); n = normalize(lerp(n, float3(0, 1, 0), gol) + float3(h.x, 0, h.y) * (0.05 + 0.30 * gol));
            }
            else
            {   // yagmurun duvardan akittigi koyu izler, dipte sicrayan camur
                float a = tex2D(_SGurultu, float2((i.w.x + i.w.z) * 0.63, i.w.y * 0.035)).r, b = tex2D(_SGurultu, float2(i.w.x + i.w.z, i.w.y) * 0.19 + 0.4).g; float ak = saturate((a * 0.8 + b * 0.5 - 0.52) * 3.2); float dip = saturate(1 - i.w.y * 1.6) * (0.5 + b); renk *= lerp(0.72, 0.36, ak) * (1 - 0.55 * saturate(dip)); p = lerp(p * 0.8, p * 0.42 + 0.05, max(ak, saturate(N.y)));
            }
            s.renk = renk; s.n = n; s.puruz = PuruzYumusat(p, n); float gok = n.y * 0.5 + 0.5; float3 ortam = lerp(float3(0.0045, 0.0052, 0.0060), float3(0.0150, 0.0205, 0.0270), gok) * _SAy.w + float3(0.34, 0.40, 0.50) * (_SSimsek.w * (0.05 + 0.13 * gok));
            float3 dif = 0, spc = 0; float pz = max(s.puruz, 0.045); float acik = saturate((i.w.z - 66.75) * 3.0); Isik(_SAy.xyz, V, n, float3(0.050, 0.064, 0.082) * (_SAy.w * acik), pz, dif, spc); Isik(_SSimsek.xyz, V, n, float3(0.95, 1.08, 1.30) * (_SSimsek.w * acik), pz, dif, spc);
            s.isima += renk * (1 - s.metal) * dif + min(spc, 6.0) * lerp(0.04, renk, s.metal) * 2.4; float3 R = reflect(-V, n); s.ao *= lerp(0.22, 1.0, saturate(R.y * 1.7 + R.z * 1.5 + saturate((i.w.z - 72.0) * 0.06)));   // binaya dogru yansiyan gokyuzu degil karanlik cephe
            return float4(Aydinlat(s, ortam, i.w), 1);
        }
        ENDCG
    } }
}
