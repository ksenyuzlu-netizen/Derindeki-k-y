#ifndef SANTRAL_CGINC
#define SANTRAL_CGINC
#include "UnityCG.cginc"
// Tek geciste: onceden hesaplanmis isik + golgeli el feneri + 4 hareketli nokta isik + kutu izdusumlu yansima + sis
float4 _SFener, _SFenerYon, _SFenerRenk; float4x4 _SFenerVP; sampler2D _SGolge; float4 _SGolgeAyar;
float4 _SNokta[4], _SNoktaRenk[4]; float4 _SGuc, _SGucHam; float4 _SSis; float4 _SPanoAyar, _SPanoMerkez, _SPanoKutuA, _SPanoKutuB; sampler2D _SPano; sampler2D _SGurultu; float _SZaman; float4 _SEkran, _SDevYer, _SCekYer, _SSek, _SSekRenk; float _SInce;   // ekran boyu+adim sayisi, yaratigin ayagi+golge gucu, cekirdek+damar gucu

struct Yuz { float3 renk; float3 n; float puruz; float metal; float ao; float3 isima; float oz; };

float3 PanoOku(float3 r, float mip)
{
    float2 uv = float2(atan2(r.x, r.z) * 0.15915494 + 0.5, asin(clamp(r.y, -0.9999, 0.9999)) * 0.31830989 + 0.5);
    float3 c = tex2Dlod(_SPano, float4(uv, 0, mip)).rgb; return c * c * _SPanoAyar.x;
}
float3 KutuIzdusum(float3 wp, float3 r)
{
    if (_SPanoAyar.y < 0.5) return r;
    float3 ir = 1.0 / (abs(r) + 1e-4) * (step(0.0, r) * 2.0 - 1.0); float3 a = (_SPanoKutuB.xyz - wp) * ir, b = (_SPanoKutuA.xyz - wp) * ir; float3 m = max(a, b); float t = max(min(m.x, min(m.y, m.z)), 0.0);
    return normalize(wp + r * t - _SPanoMerkez.xyz);
}
float FenerGolge(float3 wp, float nl)
{
    if (_SGolgeAyar.x < 0.5) return 1.0;
    float4 p = mul(_SFenerVP, float4(wp, 1)); if (p.w <= 0.01) return 1.0; float2 uv = p.xy / p.w * 0.5 + 0.5; float d = length(wp - _SFener.xyz) * _SGolgeAyar.y; d -= 0.0018 + 0.0020 * (1.0 - nl) + d * (0.0030 + 0.0100 * (1.0 - nl)); float t = _SGolgeAyar.z, s = 0;
    s += step(d, tex2Dlod(_SGolge, float4(uv + float2(-0.7, -0.35) * t, 0, 0)).r); s += step(d, tex2Dlod(_SGolge, float4(uv + float2(0.35, -0.7) * t, 0, 0)).r);
    s += step(d, tex2Dlod(_SGolge, float4(uv + float2(0.7, 0.35) * t, 0, 0)).r); s += step(d, tex2Dlod(_SGolge, float4(uv + float2(-0.35, 0.7) * t, 0, 0)).r);
    // mercegin kiri ve cizigi isik lekesinde gorunur
    float2 m = uv - 0.5; float kir = tex2Dlod(_SGurultu, float4(uv * 0.55, 0, 1.0)).r; float halka = 0.5 + 0.5 * sin(length(m) * 74.0); float2 tel = float2(m.x * 0.86 + m.y * 0.5, m.y * 0.86 - m.x * 0.5); float iz = exp(-tel.x * tel.x * 2600.0 - tel.y * tel.y * 260.0); return s * 0.25 * (0.52 + 0.80 * kir) * (0.84 + 0.16 * halka) * (1.0 - 0.30 * iz);
}
float FenerSekil(float c)
{   // sicak merkez, halka ve yumusak kenar
    const float d29 = 0.8746; float k = saturate((c - d29) / (_SFenerRenk.w - d29)); float kenar = k * k * (0.35 + 0.65 * k); float sacak = saturate((c - _SFenerYon.w) / 0.17); sacak = sacak * sacak * (3 - 2 * sacak) * 0.075;   // sacak: aynanin disindan tasan zayif genis isik
    return sacak + kenar * (0.34 + 0.12 * sin(k * 9.0) * (1 - k)) + 0.36 * k * exp((c - 1.0) * 46.0);
}
void Isik(float3 L, float3 V, float3 N, float3 renk, float puruz, inout float3 dif, inout float3 spc)
{
    float nl = saturate(dot(N, L)); if (nl <= 0.0) return; float3 H = normalize(L + V); float nh = saturate(dot(N, H)), lh = saturate(dot(L, H)); float a = puruz * puruz, a2 = a * a + 1e-4; float d = nh * nh * (a2 - 1.0) + 1.00001;
    dif += renk * nl; spc += renk * nl * min(a2 / (d * d * max(0.1, lh * lh) * (puruz * 4.0 + 2.0)), 60.0);
}
// uzaktaki ince kivrimli parlak yuzey piksel piksel titremesin: normal hizli degisiyorsa puruzu artir
float PuruzYumusat(float p, float3 n) { float3 x = ddx(n), y = ddy(n); float v = min(0.35, (dot(x, x) + dot(y, y)) * 0.6); return sqrt(sqrt(saturate(p * p * p * p + v))); }
float SisMiktari(float3 wp)
{
    float u = distance(wp, _WorldSpaceCameraPos); float y = saturate(1.15 - wp.y * 0.16); return 1.0 - exp(-u * _SSis.w * (0.55 + 0.9 * y));
}
// goz ile yuzey arasindaki tozlu havada fenerin biraktigi isik; golge haritasi okundugu icin yaratik huzmeyi keser
float3 Huzme(float3 wp, float3 yon, float uz)
{
    float3 t = 0; float son = min(uz, 15.0);
    if (_SFenerRenk.r > 0.5 && _SEkran.z > 0.5)
    {
        float4 q = mul(UNITY_MATRIX_VP, float4(wp, 1)); float2 px = (q.xy / q.w * 0.5 + 0.5) * _SEkran.xy; px = floor(px) + 0.5 + _SEkran.w * 5.588238; float g = frac(52.9829189 * frac(dot(px, float2(0.06711056, 0.00583715)))) * 0.36 + 0.32;   // duzenli serpme: kum gibi degil, ince sis gibi
        float3 bas = _WorldSpaceCameraPos; float4 p0 = mul(_SFenerVP, float4(bas, 1)), p1 = mul(_SFenerVP, float4(bas + yon * son, 1)); float once = 0, top = 0;
        for (int i = 0; i < 5; i++)
        {
            float k = (i + g) * 0.2; k = k * k; float gen = ((i + 1) * (i + 1) - i * i) * 0.04 * son; float3 w = bas + yon * (son * k); float3 v = w - _SFener.xyz; float d2 = dot(v, v); float c = dot(v, _SFenerYon.xyz) * rsqrt(max(d2, 1e-4)); if (c < _SFenerYon.w) continue;
            float4 p = lerp(p0, p1, k); float a = saturate((tex2Dlod(_SGolge, float4(p.xy / max(p.w, 0.01) * 0.5 + 0.5, 0, 0)).r + (1 - _SGolgeAyar.x) - sqrt(d2) * _SGolgeAyar.y) * 40.0 + 0.5); top += a * FenerSekil(c) / (d2 * 0.5 + 1.4) * gen;
        }
        float duman = 0.55 + 0.9 * tex2Dlod(_SGurultu, float4(float2(wp.x + wp.z, wp.y) * 0.07 + _SZaman * float2(0.012, -0.008), 0, 2)).g; t += _SFenerRenk.rgb * (top * 0.0013 * duman);
    }
    // hareketli isiklarin (cekirdek, namlu, elektrik) havadaki parlamasi: isin boyunca kapali cozum
    for (int m = 0; m < 4; m++) { if (_SNoktaRenk[m].r + _SNoktaRenk[m].b < 0.01) continue; float3 l = _SNokta[m].xyz - _WorldSpaceCameraPos; float b = dot(l, yon); float h = sqrt(max(dot(l, l) - b * b, 0.02)); t += _SNoktaRenk[m].rgb * ((atan((uz - b) / h) + atan(b / h)) / h * 0.0030); }
    return t;
}
float3 SisUygula(float3 c, float3 wp)
{
    float3 v = wp - _WorldSpaceCameraPos; float uz = length(v); return lerp(c, _SSis.rgb, SisMiktari(wp)) + Huzme(wp, v / max(uz, 1e-3), uz);
}
// yaratigin yere bastigi yerdeki koyuluk
float DevGolgesi(float3 wp) { float3 d = wp - _SDevYer.xyz; return 1.0 - _SDevYer.w * exp(-dot(d.xz, d.xz) * 1.1) * saturate(1.0 - abs(d.y) * 0.9); }
float3 Aydinlat(Yuz s, float3 pisik, float3 wp)
{
    float3 V = normalize(_WorldSpaceCameraPos - wp); float3 dif = 0, spc = 0; float puruz = max(s.puruz, 0.045);
    float3 l = _SFener.xyz - wp; float u2 = dot(l, l); float3 L = l * rsqrt(max(u2, 1e-4)); float c = dot(-L, _SFenerYon.xyz);
    if (c > _SFenerYon.w && _SFenerRenk.r + _SFenerRenk.g > 0.001) { float son = saturate(1.0 - u2 * u2 * _SFener.w * _SFener.w); float g = FenerGolge(wp, saturate(dot(s.n, L))); Isik(L, V, s.n, _SFenerRenk.rgb * (FenerSekil(c) * son * son / (u2 * 0.45 + 5.5 + 9.0 / (u2 + 0.8)) * g * s.oz), puruz, dif, spc); }
    for (int i = 0; i < 4; i++) { float3 q = _SNokta[i].xyz - wp; float d2 = dot(q, q); float w = saturate(1.0 - d2 * _SNokta[i].w); if (w > 0.0) Isik(q * rsqrt(max(d2, 1e-4)), V, s.n, _SNoktaRenk[i].rgb * (w * w / (d2 + 0.25)), puruz, dif, spc); }
    // fenerin aydinlattigi yuzeyden odaya geri seken isik
    { float3 q = _SSek.xyz - wp; float d2 = dot(q, q); float y = dot(s.n, q) * rsqrt(max(d2, 1e-4)); float w = saturate(1.0 - d2 * _SSek.w); dif += _SSekRenk.rgb * (saturate(y * 0.75 + 0.25) * w * w / (d2 + 0.9) + 0.012 * w) * s.ao; }
    float3 f0 = lerp(0.04, s.renk, s.metal); float nv = saturate(dot(s.n, V)); float3 dr = s.renk * (1 - s.metal);
    float fr = pow(1 - nv, 5) * (1 - puruz) * (1 - puruz) + 0.0; float3 R = reflect(-V, s.n); float olcu = dot(pisik, float3(0.33, 0.4, 0.27)); float kaba = saturate(puruz * 1.5 - 0.15);
    // puruzsuz yuzey panoyu, puruzlu metal cevresinin ortalama isigini yansitir
    float3 yans = lerp(PanoOku(KutuIzdusum(wp, R), puruz * 6.0) * saturate(olcu * 2.4 + 0.10), pisik, kaba) * (f0 + fr) * s.ao;
    float3 r = dr * (pisik * s.ao + dif) + spc * f0 * 2.4 + yans + s.isima; r = min(max(r, 0.0), 48.0); return SisUygula(r, wp);
}
// pismis isigin karanlik ucunu acar, parlak ucunu yumusatir
float3 IsikAc(float3 e) { return e * 2.6 / (1.0 + e * 1.1); }
float3 Guvenli(float3 t) { return t * rsqrt(max(dot(t, t), 1e-6)); }
float3 NormalAc(float4 t, float guc) { float3 n = t.xyz * 2 - 1; n.xy *= guc; return normalize(n); }
#endif
