using System;
using System.Collections.Generic;
using UnityEngine;

namespace Santral
{
    [Serializable] public class HaritaVeri { public float[] kutu; public float[] silindir; public float[] havuz; }

    /// <summary>Çarpışma, zemin yüksekliği, ışın ve yaratık için yol bulma. Unity fizik motoruna bağlı değildir.</summary>
    public class Harita
    {
        public struct Kutu { public Vector3 a, b; public bool acik; }
        public struct Silindir { public float x, z, r, y0, y1; }
        public readonly List<Kutu> kutular = new List<Kutu>();
        public readonly List<Silindir> silindirler = new List<Silindir>();
        public float hx, hz0, hz1, dip, su;
        public const float Basamak = .32f;

        // yol ızgarası yalnızca salonu kapsar
        const float G = .4f, X0 = -10f, Z0 = 33.6f; const int NX = 50, NZ = 80;
        bool[] dolu; float[] maliyet; int[] onceki; int[] damga; int damgaNo;

        public Harita(HaritaVeri v)
        {
            for (int i = 0; i + 5 < v.kutu.Length; i += 6) kutular.Add(new Kutu { a = new Vector3(v.kutu[i], v.kutu[i + 1], v.kutu[i + 2]), b = new Vector3(v.kutu[i + 3], v.kutu[i + 4], v.kutu[i + 5]) });
            for (int i = 0; i + 4 < v.silindir.Length; i += 5) silindirler.Add(new Silindir { x = v.silindir[i], z = v.silindir[i + 1], r = v.silindir[i + 2], y0 = v.silindir[i + 3], y1 = v.silindir[i + 4] });
            hx = v.havuz[0]; hz0 = v.havuz[1]; hz1 = v.havuz[2]; dip = v.havuz[3]; su = v.havuz[4];
        }

        public int KutuEkle(Vector3 a, Vector3 b) { kutular.Add(new Kutu { a = a, b = b }); return kutular.Count - 1; }
        public void KutuAc(int i, bool acik) { var k = kutular[i]; k.acik = acik; kutular[i] = k; }

        /// <summary>Yukarı açılan kapı: kutunun altı yükselir.</summary>
        public void KutuYuk(int i, float alt) { var k = kutular[i]; k.a.y = alt; kutular[i] = k; }
        public void Kaldir(Vector3 a) { for (int i = 0; i < kutular.Count; i++) if ((kutular[i].a - a).sqrMagnitude < .01f) KutuAc(i, true); }

        float HavuzIci(float x, float z) { return Mathf.Min(hx - Mathf.Abs(x), Mathf.Min(z - hz0, hz1 - z)); }
        public float Zemin(float x, float z)
        {
            float d = HavuzIci(x, z); if (d <= 0) return 0;
            return Mathf.Max(dip, -.15f * (Mathf.Floor(d / Basamak) + 1));
        }
        /// <summary>Basamakları yumuşatılmış zemin; kamera ve yaratık gövdesi için.</summary>
        public float YumusakZemin(float x, float z) { return Mathf.Lerp(0, dip, Mathf.Clamp01((HavuzIci(x, z) + .16f) / (Basamak * 3))); }
        public bool Suda(Vector3 p) { return Zemin(p.x, p.z) < su - .02f; }

        bool Engel(float y0, float y1, float ka, float kb) { return kb > y0 + .32f && ka < y1; }

        /// <summary>Dikey kapsülü engellerin dışına iter.</summary>
        public Vector3 Coz(Vector3 p, float r, float boy)
        {
            for (int tur = 0; tur < 4; tur++)
            {
                bool degisti = false;
                foreach (var k in kutular)
                {
                    if (k.acik || !Engel(p.y, p.y + boy, k.a.y, k.b.y)) continue;
                    float cx = Mathf.Clamp(p.x, k.a.x, k.b.x), cz = Mathf.Clamp(p.z, k.a.z, k.b.z), dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
                    if (d2 >= r * r) continue;
                    degisti = true;
                    if (d2 > 1e-8f) { float d = Mathf.Sqrt(d2), it = r - d; p.x += dx / d * it; p.z += dz / d * it; }
                    else
                    {   // içeride kalmış: en kısa çıkış
                        float sol = p.x - k.a.x, sag = k.b.x - p.x, on = p.z - k.a.z, arka = k.b.z - p.z, m = Mathf.Min(Mathf.Min(sol, sag), Mathf.Min(on, arka));
                        if (m == sol) p.x = k.a.x - r; else if (m == sag) p.x = k.b.x + r; else if (m == on) p.z = k.a.z - r; else p.z = k.b.z + r;
                    }
                }
                foreach (var s in silindirler)
                {
                    if (!Engel(p.y, p.y + boy, s.y0, s.y1)) continue;
                    float dx = p.x - s.x, dz = p.z - s.z, d2 = dx * dx + dz * dz, t = s.r + r; if (d2 >= t * t) continue;
                    float d = Mathf.Sqrt(d2); if (d < 1e-4f) { p.x += t; } else { p.x = s.x + dx / d * t; p.z = s.z + dz / d * t; }
                    degisti = true;
                }
                if (!degisti) break;
            }
            return p;
        }

        /// <summary>Hızlı harekette duvardan geçmemek için adımlara bölerek ilerler.</summary>
        public Vector3 Ilerle(Vector3 p, Vector3 fark, float r, float boy)
        {
            fark.y = 0; int n = Mathf.Max(1, Mathf.CeilToInt(fark.magnitude / (r * .5f)));
            for (int i = 0; i < n; i++) { p += fark / n; p = Coz(p, r, boy); }
            p.y = Zemin(p.x, p.z); return p;
        }

        /// <summary>Işın; uzaklık ve yüzey yönü döner. Zemin ve tavan dahil.</summary>
        public float Isin(Vector3 o, Vector3 d, float enCok, out Vector3 n)
        {
            float en = enCok; n = -d;
            foreach (var k in kutular)
            {
                if (k.acik) continue; float t0 = 0, t1 = en; int ek = -1; float yon = 0; bool yok = false;
                for (int i = 0; i < 3; i++)
                {
                    if (Mathf.Abs(d[i]) < 1e-7f) { if (o[i] < k.a[i] || o[i] > k.b[i]) { yok = true; break; } continue; }
                    float a = (k.a[i] - o[i]) / d[i], b = (k.b[i] - o[i]) / d[i], s = -1; if (a > b) { float t = a; a = b; b = t; s = 1; }
                    if (a > t0) { t0 = a; ek = i; yon = s; } if (b < t1) t1 = b; if (t0 > t1) { yok = true; break; }
                }
                if (yok || ek < 0 || t0 >= en) continue; en = t0; n = Vector3.zero; n[ek] = yon;
            }
            foreach (var s in silindirler)
            {
                float ox = o.x - s.x, oz = o.z - s.z, a = d.x * d.x + d.z * d.z; if (a > 1e-9f)
                {
                    float b = ox * d.x + oz * d.z, c = ox * ox + oz * oz - s.r * s.r, q = b * b - a * c;
                    if (q > 0) { float t = (-b - Mathf.Sqrt(q)) / a, y = o.y + d.y * t; if (t > 0 && t < en && y >= s.y0 && y <= s.y1) { en = t; n = new Vector3((ox + d.x * t) / s.r, 0, (oz + d.z * t) / s.r); } }
                }
                if (d.y < -1e-6f) { float t = (s.y1 - o.y) / d.y, x = ox + d.x * t, z = oz + d.z * t; if (t > 0 && t < en && x * x + z * z < s.r * s.r) { en = t; n = Vector3.up; } }
            }
            if (d.y < -1e-6f)
            {
                float t = -o.y / d.y; Vector3 p = o + d * t; float z = Zemin(p.x, p.z); if (z < 0) { t = (dip - o.y) / d.y; }
                if (t > 0 && t < en) { en = t; n = Vector3.up; }
            }
            return en;
        }
        public bool Gorur(Vector3 a, Vector3 b) { Vector3 d = b - a, n; float u = d.magnitude; return u < .01f || Isin(a, d / u, u, out n) >= u - .01f; }

        // ---------------- yol bulma
        public void IzgaraKur(float r, float boy)
        {
            dolu = new bool[NX * NZ]; maliyet = new float[NX * NZ]; onceki = new int[NX * NZ]; damga = new int[NX * NZ];
            for (int j = 0; j < NZ; j++) for (int i = 0; i < NX; i++)
                {
                    Vector3 p = Merkez(i, j), q = Coz(p, r, boy); dolu[j * NX + i] = (q - p).sqrMagnitude > .0009f;
                }
        }
        static Vector3 Merkez(int i, int j) { return new Vector3(X0 + (i + .5f) * G, 0, Z0 + (j + .5f) * G); }
        int Hucre(Vector3 p)
        {
            int i = Mathf.Clamp((int)((p.x - X0) / G), 0, NX - 1), j = Mathf.Clamp((int)((p.z - Z0) / G), 0, NZ - 1); if (!dolu[j * NX + i]) return j * NX + i;
            int en = -1; float ed = 1e9f;
            for (int y = Mathf.Max(0, j - 7); y <= Mathf.Min(NZ - 1, j + 7); y++) for (int x = Mathf.Max(0, i - 7); x <= Mathf.Min(NX - 1, i + 7); x++)
                { if (dolu[y * NX + x]) continue; Vector3 m = Merkez(x, y) - p; m.y = 0; float d = m.sqrMagnitude; if (d < ed) { ed = d; en = y * NX + x; } }
            return en;
        }
        public bool Gecilir(Vector3 p) { int i = (int)((p.x - X0) / G), j = (int)((p.z - Z0) / G); return i >= 0 && j >= 0 && i < NX && j < NZ && !dolu[j * NX + i]; }
        bool DuzYol(Vector3 a, Vector3 b)
        {
            Vector3 d = b - a; d.y = 0; int n = Mathf.CeilToInt(d.magnitude / (G * .4f)); for (int i = 1; i <= n; i++) if (!Gecilir(a + d * ((float)i / n))) return false; return true;
        }
        readonly List<int> yigin = new List<int>(); readonly List<float> yp = new List<float>();
        void It(int h, float p) { yigin.Add(h); yp.Add(p); int i = yigin.Count - 1; while (i > 0) { int u = (i - 1) / 2; if (yp[u] <= yp[i]) break; Takas(i, u); i = u; } }
        void Takas(int i, int j) { int a = yigin[i]; yigin[i] = yigin[j]; yigin[j] = a; float b = yp[i]; yp[i] = yp[j]; yp[j] = b; }
        int Cek()
        {
            int r = yigin[0], s = yigin.Count - 1; Takas(0, s); yigin.RemoveAt(s); yp.RemoveAt(s); int i = 0;
            while (true) { int l = 2 * i + 1, m = i; if (l < s && yp[l] < yp[m]) m = l; if (l + 1 < s && yp[l + 1] < yp[m]) m = l + 1; if (m == i) break; Takas(i, m); i = m; }
            return r;
        }
        /// <summary>a'dan b'ye giderken yönelinecek ilk köşe noktası.</summary>
        public Vector3 SonrakiNokta(Vector3 a, Vector3 b)
        {
            if (Gecilir(a) && DuzYol(a, b)) return b; int s = Hucre(a), h = Hucre(b); if (s < 0 || h < 0) return b; if (s == h) return Merkez(h % NX, h / NX);
            damgaNo++; yigin.Clear(); yp.Clear(); maliyet[s] = 0; onceki[s] = -1; damga[s] = damgaNo; It(s, 0); int hx_ = h % NX, hz_ = h / NX; bool bulundu = false;
            while (yigin.Count > 0)
            {
                int c = Cek(); if (c == h) { bulundu = true; break; } int ci = c % NX, cj = c / NX;
                for (int dj = -1; dj <= 1; dj++) for (int di = -1; di <= 1; di++)
                    {
                        if (di == 0 && dj == 0) continue; int i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= NX || j >= NZ) continue; int k = j * NX + i; if (dolu[k]) continue;
                        if (di != 0 && dj != 0 && (dolu[cj * NX + i] || dolu[j * NX + ci])) continue;
                        float g = maliyet[c] + (di != 0 && dj != 0 ? 1.4142f : 1f); if (damga[k] == damgaNo && g >= maliyet[k]) continue;
                        damga[k] = damgaNo; maliyet[k] = g; onceki[k] = c; float ax = Mathf.Abs(i - hx_), az = Mathf.Abs(j - hz_); It(k, g + Mathf.Max(ax, az) + .4142f * Mathf.Min(ax, az));
                    }
            }
            if (!bulundu) return b; var yol = new List<Vector3>(); for (int k = h; k >= 0; k = onceki[k]) yol.Add(Merkez(k % NX, k / NX)); yol.Reverse();
            for (int i = yol.Count - 1; i > 1; i--) if (DuzYol(yol[0], yol[i])) return yol[i]; return yol[Mathf.Min(1, yol.Count - 1)];
        }
    }
}
