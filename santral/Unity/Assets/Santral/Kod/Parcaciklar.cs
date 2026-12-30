using UnityEngine;
using UnityEngine.Rendering;

namespace Santral
{
    /// <summary>Tek ağda çizilen basit parçacıklar: kıvılcım, duman, sıçrama, toz, namlu alevi, mermi izi.</summary>
    public class Parcaciklar
    {
        struct P { public Vector3 y, v, n; public float omur, yas, boy0, boy1, don, donH, cek, surt; public Color c0, c1; public int kare; public byte tur; public bool sek; } // tur: 0 kameraya dönük, 1 hız çizgisi, 2 yüzeye yapışık
        const int N = 900; readonly P[] p = new P[N]; int son; readonly Vector3[] v = new Vector3[N * 4]; readonly Vector4[] c = new Vector4[N * 4]; readonly Vector2[] u = new Vector2[N * 4]; readonly Mesh m; readonly Harita h; static System.Random r = new System.Random(5);
        public System.Action<Vector3> damla = q => { };
        public static float R(float a, float b) { return a + (float)r.NextDouble() * (b - a); }
        public static Vector3 K() { return new Vector3(R(-1, 1), R(-1, 1), R(-1, 1)); }

        public Parcaciklar(Dunya d)
        {
            h = d.harita; m = new Mesh { name = "parcacik", indexFormat = IndexFormat.UInt16 }; m.MarkDynamic(); var t = new int[N * 6]; for (int i = 0; i < N; i++) { int a = i * 4, b = i * 6; t[b] = a; t[b + 1] = a + 1; t[b + 2] = a + 2; t[b + 3] = a; t[b + 4] = a + 2; t[b + 5] = a + 3; }
            m.vertices = v; m.uv = u; m.SetUVs(1, c); m.triangles = t; m.bounds = new Bounds(new Vector3(0, 5, 33), Vector3.one * 200); var mt = new Material(Dunya.Sh("Parcacik")); mt.SetTexture("_MainTex", d.Doku("parcacik")); d.Nesne("Parcaciklar", m, new[] { mt }, d.kok, Dunya.KatEfekt);
        }
        // doku 4x4: 0-3 duman, 4 nokta, 5 kıvılcım, 6 damla, 7 halka, 8-9 namlu alevi, 10 mermi deliği, 11 toz, 12 çatlak
        void Ekle(P q) { p[son] = q; p[son].yas = 1e-4f; son = (son + 1) % N; }
        public void Kivilcim(Vector3 y, Vector3 yon, int n, float hiz = 4.5f, bool mavi = false) { for (int i = 0; i < n; i++) { float a = R(.5f, 1.6f); Color c0 = mavi ? new Color(2.2f, 4.2f, 7.5f, 0) : new Color(9, 4.2f, 1.3f, 0); Ekle(new P { y = y, v = (yon + K() * .75f).normalized * hiz * R(.3f, 1.2f), omur = a * .8f, boy0 = R(.008f, .018f), boy1 = .003f, cek = 9.8f, surt = .6f, c0 = c0 * R(.5f, 1.3f), c1 = new Color(1.2f, .15f, 0, 0), kare = 5, tur = 1, sek = true }); } }
        public void Duman(Vector3 y, Vector3 v0, int n, float boy, float omur, Color c) { for (int i = 0; i < n; i++) { Color a = c; Ekle(new P { y = y + K() * boy * .25f, v = v0 + K() * .25f, omur = omur * R(.7f, 1.3f), boy0 = boy * R(.4f, .7f), boy1 = boy * R(1.3f, 2f), don = R(0, 6), donH = R(-.5f, .5f), cek = -.12f, surt = 1.4f, c0 = a, c1 = new Color(0, 0, 0, 0), kare = r.Next(4) }); } }
        public void Sicra(Vector3 y, float guc, int n) { y.y = h.su + .02f; for (int i = 0; i < n; i++) { float a = R(0, 6.283f), s = R(.4f, 1.6f) * guc; Ekle(new P { y = y + new Vector3(Mathf.Sin(a), 0, Mathf.Cos(a)) * .15f, v = new Vector3(Mathf.Sin(a) * s, R(1.2f, 3.2f) * guc, Mathf.Cos(a) * s), omur = R(.4f, .9f), boy0 = R(.015f, .05f), boy1 = .01f, cek = 9.8f, surt = .3f, c0 = new Color(.10f, .12f, .12f, .25f), c1 = new Color(.02f, .03f, .03f, 0), kare = 6, tur = 1 }); } Duman(y, Vector3.up * .5f, Mathf.Max(1, n / 8), .35f * guc, .7f, new Color(.05f, .06f, .06f, .10f)); }
        public void Sivi(Vector3 y, Vector3 yon, int n) { for (int i = 0; i < n; i++) Ekle(new P { y = y, v = (yon + K() * .6f) * R(1f, 3.2f), omur = R(.5f, 1.1f), boy0 = R(.012f, .035f), boy1 = .01f, cek = 9.8f, surt = .3f, c0 = new Color(.010f, .006f, .004f, .95f), c1 = new Color(.008f, .004f, .003f, .8f), kare = 6, tur = 1 }); }
        public void Namlu(Vector3 y, Vector3 yon) { for (int i = 0; i < 2; i++) Ekle(new P { y = y + yon * (.05f + i * .06f), v = yon * .6f, omur = .055f, boy0 = R(.13f, .19f), boy1 = .22f, don = R(0, 6), c0 = new Color(12, 6.5f, 2.4f, 0), c1 = new Color(3, .8f, .1f, 0), kare = 8 + i }); Duman(y + yon * .1f, yon * .8f + Vector3.up * .15f, 3, .12f, .9f, new Color(.03f, .03f, .03f, .12f)); Kivilcim(y, yon, 4, 6); }
        public void Iz(Vector3 y, Vector3 n) { Ekle(new P { y = y + n * .006f, n = n, omur = 45, boy0 = R(.045f, .06f), boy1 = .055f, don = R(0, 6), c0 = new Color(.02f, .02f, .02f, 1), c1 = new Color(.02f, .02f, .02f, .0f), kare = 10, tur = 2 }); Duman(y + n * .05f, n * .8f, 4, .16f, 1.1f, new Color(.07f, .066f, .06f, .3f)); Kivilcim(y, n, 6, 3); }
        public void Catlak(Vector3 y, float boy) { Ekle(new P { y = y + Vector3.up * .012f, n = Vector3.up, omur = 40, boy0 = boy, boy1 = boy, don = R(0, 6), c0 = new Color(.012f, .012f, .012f, .9f), c1 = new Color(0, 0, 0, 0), kare = 12, tur = 2 }); }
        public void Yagmur(Vector3 y, float yari, int n) { for (int i = 0; i < n; i++) { Vector3 q = y + new Vector3(R(-yari, yari), R(-.3f, 0), R(-yari, yari)); Ekle(new P { y = q, v = Vector3.down * R(.2f, 1.2f), omur = R(1f, 1.7f), boy0 = R(.01f, .03f), boy1 = .02f, cek = 9.8f, surt = .1f, c0 = new Color(.05f, .045f, .04f, .9f), c1 = new Color(.05f, .045f, .04f, .5f), kare = 6, sek = true }); } Duman(y, Vector3.down * .8f, n / 3, .7f, 2.2f, new Color(.028f, .026f, .023f, .16f)); }
        public void Nefes(Vector3 y, Vector3 yon, float isik) { if (isik < .03f) return; for (int i = 0; i < 2; i++) Ekle(new P { y = y + K() * .012f, v = yon * R(.28f, .42f) + Vector3.up * .04f, omur = R(.9f, 1.3f), boy0 = .035f, boy1 = R(.13f, .19f), don = R(0, 6), donH = R(-.4f, .4f), cek = -.05f, surt = 1.7f, c0 = new Color(.030f, .031f, .033f, .035f) * isik, c1 = new Color(0, 0, 0, 0) * isik, kare = r.Next(4) }); }
        public void Alev(Vector3 y, float boy, int n) { for (int i = 0; i < n; i++) Ekle(new P { y = y + K() * boy * .35f, v = K() * boy * .9f + Vector3.up * R(.6f, 2.0f), omur = R(.28f, .62f), boy0 = boy * R(.5f, .9f), boy1 = boy * R(.15f, .4f), don = R(0, 6), donH = R(-2, 2), cek = -1.2f, surt = 1.6f, c0 = new Color(7, 2.7f, .55f, 0) * R(.4f, 1f), c1 = new Color(.9f, .10f, .01f, 0), kare = 8 + r.Next(2) }); }
        public void Patlama(Vector3 y)
        {
            Ekle(new P { y = y, omur = .10f, boy0 = 1.3f, boy1 = 2.4f, don = R(0, 6), c0 = new Color(34, 20, 9, 0), c1 = new Color(8, 2, .3f, 0), kare = 8 }); Alev(y, 1.15f, 20); Alev(y + Vector3.up * .8f, .9f, 12); Kivilcim(y, Vector3.up, 70, 10); Kivilcim(y, Vector3.up, 30, 5);
            for (int i = 0; i < 26; i++) Ekle(new P { y = y, v = (K() + Vector3.up * .8f).normalized * R(3, 11), omur = R(1.2f, 2.6f), boy0 = R(.015f, .06f), boy1 = .02f, cek = 9.8f, surt = .25f, don = R(0, 6), donH = R(-14, 14), c0 = new Color(.03f, .012f, .008f, 1), c1 = new Color(.02f, .01f, .01f, .8f), kare = 6, sek = true });
            Duman(y + Vector3.up * .5f, Vector3.up * 1.5f, 16, 1.5f, 3.6f, new Color(.030f, .024f, .019f, .42f)); Duman(y, Vector3.up * .3f, 8, 1.1f, 1.6f, new Color(.09f, .045f, .02f, .3f));
        }
        public void Buhar(Vector3 y, Vector3 yon) { for (int i = 0; i < 26; i++) Ekle(new P { y = y + yon * R(0, .2f), v = yon * R(1.5f, 7.5f) + K() * .45f, omur = R(.6f, 1.9f), boy0 = R(.05f, .12f), boy1 = R(.6f, 1.2f), don = R(0, 6), donH = R(-1, 1), cek = -.5f, surt = 2.2f, c0 = new Color(.055f, .050f, .046f, .16f), c1 = new Color(0, 0, 0, 0), kare = r.Next(4) }); }
        public void Toz(Vector3 kam, Vector3 on) { Vector3 q = kam + on * R(.7f, 4f) + K() * 1.1f; Ekle(new P { y = q, v = K() * .045f, omur = R(2.5f, 5f), boy0 = R(.003f, .008f), boy1 = .004f, cek = .01f, c0 = new Color(0, 0, 0, 0), c1 = new Color(0, 0, 0, 0), kare = 11, tur = 0, donH = 77 }); }
        /// <summary>Tozlar yalnızca fener ışığında görünür.</summary>
        public Vector3 fYer, fYon; public float fGuc;

        public void Guncelle(float dt, Transform kam)
        {
            Vector3 sag = kam.right, ust = kam.up, on = kam.forward, ky = kam.position; for (int i = 0; i < N; i++)
            {
                int a = i * 4; if (p[i].yas <= 0) { v[a] = v[a + 1] = v[a + 2] = v[a + 3] = Vector3.zero; continue; } P q = p[i]; q.yas += dt; float k = q.yas / q.omur; if (k >= 1) { p[i].yas = 0; v[a] = v[a + 1] = v[a + 2] = v[a + 3] = Vector3.zero; continue; }
                if (q.tur != 2) { q.v.y -= q.cek * dt; q.v *= Mathf.Max(0, 1 - q.surt * dt); q.y += q.v * dt; if (q.cek > 1) { float z = h.Zemin(q.y.x, q.y.z); if (z < 0) z = h.su; if (q.y.y < z && q.v.y < 0) { if (z < 0 || !q.sek) { if (z < 0 && R(0, 1) < .12f) damla(q.y); q.yas = q.omur; } else { q.y.y = z; q.v = new Vector3(q.v.x * .5f, -q.v.y * .35f, q.v.z * .5f); } } } }
                bool toz = q.donH == 77; if (!toz) q.don += q.donH * dt; p[i] = q; float b = Mathf.Lerp(q.boy0, q.boy1, q.kare < 4 ? Mathf.Sqrt(k) : k); Vector3 x, y; Color c0 = Color.Lerp(q.c0, q.c1, q.tur == 2 ? Mathf.Clamp01(k * 8 - 7) : q.kare < 4 ? k : k * k); if (q.kare < 4) c0 *= Mathf.Clamp01(k * 10);
                if (toz) { Vector3 d = q.y - fYer; float l = d.magnitude; float s = Mathf.Clamp01((Vector3.Dot(d / Mathf.Max(l, .01f), fYon) - .9f) * 12) / (1 + l * l * .35f) * fGuc * .035f * Mathf.Clamp01(k * 5) * Mathf.Clamp01((1 - k) * 5); c0 = new Color(s, s * .92f, s * .8f, 0); }
                if (q.tur == 1) { Vector3 vv = q.v; float hz = vv.magnitude; y = hz > .01f ? vv / hz : ust; x = Vector3.Cross(y, on).normalized * b; y *= b + Mathf.Min(hz * .018f, .22f); }
                else { if (q.tur == 2) { x = Vector3.Cross(q.n, Mathf.Abs(q.n.y) > .9f ? Vector3.right : Vector3.up).normalized; y = Vector3.Cross(q.n, x); } else { x = sag; y = ust; } float cs = Mathf.Cos(q.don), sn = Mathf.Sin(q.don); Vector3 x2 = (x * cs + y * sn) * b; y = (y * cs - x * sn) * b; x = x2; }
                v[a] = q.y - x - y; v[a + 1] = q.y - x + y; v[a + 2] = q.y + x + y; v[a + 3] = q.y + x - y; Vector4 cc = new Vector4(c0.r, c0.g, c0.b, c0.a); c[a] = c[a + 1] = c[a + 2] = c[a + 3] = cc; float ux = (q.kare % 4) * .25f, uy = .75f - (q.kare / 4) * .25f; u[a] = new Vector2(ux, uy); u[a + 1] = new Vector2(ux, uy + .25f); u[a + 2] = new Vector2(ux + .25f, uy + .25f); u[a + 3] = new Vector2(ux + .25f, uy);
            }
            m.vertices = v; m.uv = u; m.SetUVs(1, c);
        }
    }
}
