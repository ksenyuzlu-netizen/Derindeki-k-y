using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace Santral
{
    [Serializable] public class MalzemeVeri { public string ad, tur, doku; public float[] renk, ayar, isima; }
    [Serializable] public class ModelVeri { public string dosya; public int[] malzeme; }
    [Serializable] public class ProbVeri { public float[] bas; public float[] adim; public int[] adet; public int ilk; }
    [Serializable] public class BolumVeri { public HaritaVeri harita; public string[] noktaAd; public float[] nokta; public float[] lamba; public MalzemeVeri[] malzeme; public ModelVeri[] model; public ProbVeri[] prob; public float isikOlcek, panoOlcek, probOlcek; }

    /// <summary>Bölümün görünen dünyası: modeller, pişmiş ışık grupları, fener gölgesi, su, ortam ışığı örnekleri.</summary>
    public class Dunya
    {
        public const int KatDev = 8, KatEl = 9, KatEfekt = 10, KatSu = 11, KatAyna = 12;
        public BolumVeri veri; public Harita harita; public Transform kok; public readonly Dictionary<string, Vector3> nokta = new Dictionary<string, Vector3>(); public readonly Dictionary<string, float> noktaYon = new Dictionary<string, float>();
        public float gucSabit = 1, gucAna, gucAcil; public readonly Vector4[] isikYer = new Vector4[4], isikRenk = new Vector4[4]; public Color sis = new Color(.006f, .008f, .009f); public float sisYogun = .021f; public float carpik;
        public Texture2D gurultu; Texture2D[] pano; RenderTexture panoRT, golgeRT, aynaRT; Material cila, su; Camera golgeKam, aynaKam; readonly Plane[] duzlem = new Plane[6]; Shader golgeSh; byte[] prob; Vector4[] halka = new Vector4[8]; int halkaNo; Vector4 sonPano = new Vector4(-1, 0, 0, 0); int sonBolge = -1; readonly List<Renderer> huzmeler = new List<Renderer>(); Material huzmeAna, huzmeSabit; Vector3 merkez, kA, kB;
        readonly Dictionary<string, Texture2D> dokular = new Dictionary<string, Texture2D>(); public Transform panjur, cikisPanjur;
        // dökülen boya ve sıva: altta görünen katman; (miktar, alt ölçek, kenar derinliği, alt parlaklık)
        static readonly string[] SoyAd = { "duvar", "boya", "siva", "kalip" }, SoyAlt = { "concrete_debris_r", "concrete_wall_007_r", "concrete_debris_r", "concrete_debris_r" };
        static readonly Vector4[] SoyAyar = { new Vector4(.335f, .8f, .75f, .62f), new Vector4(.43f, .42f, .7f, .8f), new Vector4(.36f, .8f, 1, .62f), new Vector4(.31f, .8f, 1, .62f) };
        static readonly int sGuc = Shader.PropertyToID("_SGuc");

        public static Shader Sh(string n) { var s = Resources.Load<Shader>("Golgelendirici/" + n); if (s == null || !s.isSupported) throw new Exception("Golgelendirici calismiyor: " + n); return s; }
        public Texture2D Doku(string n) { if (string.IsNullOrEmpty(n)) return null; Texture2D t; if (!dokular.TryGetValue(n, out t)) { t = Resources.Load<Texture2D>("Doku/" + n); if (t == null) Debug.LogWarning("Doku yok " + n); else { t.wrapMode = TextureWrapMode.Repeat; t.anisoLevel = 4; } dokular[n] = t; } return t; }
        public Material Mal(string shader, string doku, Vector4 renk, Vector4 ayar)
        {
            var m = new Material(Sh(shader)); if (!string.IsNullOrEmpty(doku)) { var a = Doku(doku + "_r"); if (a != null) m.SetTexture("_MainTex", a); a = Doku(doku + "_n"); if (a != null) m.SetTexture("_Nor", a); a = Doku(doku + "_a"); if (a != null) m.SetTexture("_Arm", a); } else { m.SetTexture("_MainTex", Texture2D.whiteTexture); m.SetTexture("_Arm", Texture2D.whiteTexture); }
            m.SetVector("_Renk", renk); m.SetVector("_Ayar", ayar); return m;
        }
        public GameObject Nesne(string ad, Mesh m, Material[] mt, Transform ust, int kat = 0) { var g = new GameObject(ad); g.layer = kat; g.transform.SetParent(ust, false); g.AddComponent<MeshFilter>().sharedMesh = m; var r = g.AddComponent<MeshRenderer>(); r.sharedMaterials = mt; Ayikla(r); return g; }
        public static void Ayikla(Renderer r) { r.shadowCastingMode = ShadowCastingMode.Off; r.receiveShadows = false; r.lightProbeUsage = LightProbeUsage.Off; r.reflectionProbeUsage = ReflectionProbeUsage.Off; r.motionVectorGenerationMode = MotionVectorGenerationMode.ForceNoMotion; }

        public Dunya(bool guclu)
        {
            kok = new GameObject("Dunya").transform; veri = JsonUtility.FromJson<BolumVeri>(Resources.Load<TextAsset>("bolum").text); harita = new Harita(veri.harita);
            for (int i = 0; i < veri.noktaAd.Length; i++) { nokta[veri.noktaAd[i]] = new Vector3(veri.nokta[i * 4], veri.nokta[i * 4 + 1], veri.nokta[i * 4 + 2]); noktaYon[veri.noktaAd[i]] = veri.nokta[i * 4 + 3]; }
            gurultu = Doku("gurultu"); Shader.SetGlobalTexture("_SGurultu", gurultu); var ls = Doku("isik_sabit"); var la = Doku("isik_ana"); var lc = Doku("isik_acil"); foreach (var t in new[] { ls, la, lc }) { t.wrapMode = TextureWrapMode.Clamp; t.anisoLevel = 1; }
            var mats = new Material[veri.malzeme.Length];
            for (int i = 0; i < mats.Length; i++)
            {
                var v = veri.malzeme[i]; var m = Mal(v.tur, v.doku, new Vector4(v.renk[0], v.renk[1], v.renk[2], 1), new Vector4(v.ayar[0], v.ayar[1], v.ayar[2], v.ayar[3])); if (v.tur == "Mimari") { m.SetTexture("_IsikS", ls); m.SetTexture("_IsikA", la); m.SetTexture("_IsikC", lc); int sy = Array.IndexOf(SoyAd, v.ad); if (sy >= 0) { m.SetTexture("_Alt", Doku(SoyAlt[sy])); m.SetVector("_Soy", SoyAyar[sy]); } }
                if (v.isima[3] > 0) m.SetVector("_Isima", new Vector4(v.isima[0], v.isima[1], v.isima[2], v.isima[3])); m.name = v.ad; mats[i] = m;
            }
            malzemeler = mats; foreach (var v in veri.model) { var mt = new Material[v.malzeme.Length]; for (int i = 0; i < mt.Length; i++) mt[i] = mats[v.malzeme[i]]; var ns = Nesne(v.dosya, Okuyucu.Model("Model/" + v.dosya, true), mt, kok, v.dosya.StartsWith("salon") ? KatAyna : 0); if (v.dosya == "salon_e_cikis") cikisPanjur = ns.transform; if (v.dosya.StartsWith("tunel")) tunel.Add(ns); else if (v.dosya.StartsWith("salon") && v.dosya != "salon_e_cikis") salonN.Add(ns); }
            prob = Okuyucu.Bayt("Model/prob"); cila = new Material(Sh("Cila")); golgeSh = Sh("Golge"); pano = new Texture2D[7]; string[] pa = { "pano_salon_sabit", "pano_salon_ana", "pano_salon_acil", "pano_tunel_sabit", "pano_oda_sabit" }; pano[5] = Doku("pano_gok"); for (int i = 0; i < 5; i++) { pano[i] = Doku(pa[i]); pano[i].wrapModeU = TextureWrapMode.Repeat; pano[i].wrapModeV = TextureWrapMode.Clamp; }
            panoRT = new RenderTexture(512, 256, 0, RenderTextureFormat.ARGB32, RenderTextureReadWrite.Linear) { useMipMap = true, autoGenerateMips = true, filterMode = FilterMode.Trilinear, wrapMode = TextureWrapMode.Repeat, name = "pano" }; panoRT.Create(); Shader.SetGlobalTexture("_SPano", panoRT);
            var iz = Doku("izler"); iz.wrapMode = TextureWrapMode.Clamp; izMal = new Material(Sh("Cikartma")); izMal.SetTexture("_MainTex", iz); Nesne("Izler", Okuyucu.Model("Model/izler", true), new[] { izMal }, kok, KatEfekt);
            GolgeKur(guclu ? 1536 : 768); SuKur(guclu); HuzmeKur();
            for (int i = 0; i < 8; i++) halka[i] = new Vector4(0, 0, -99, 0);
        }
        /// <summary>Sonradan oluşan yer izi (is, yağ). hucre: izler atlasındaki kare.</summary>
        public GameObject YerIzi(Vector3 y, float boy, int hucre, float don)
        {
            float u = (hucre % 4) * .25f + .004f, v = .75f - (hucre / 4) * .25f + .004f, e = .242f, c = Mathf.Cos(don) * boy / 2, s = Mathf.Sin(don) * boy / 2; Vector3 a = new Vector3(c, 0, s), b = new Vector3(-s, 0, c), m = y + Vector3.up * .008f; var g = new Mesh { name = "is" };
            g.vertices = new[] { m - a - b, m - a + b, m + a + b, m + a - b }; g.uv = new[] { new Vector2(u, v), new Vector2(u, v + e), new Vector2(u + e, v + e), new Vector2(u + e, v) }; g.triangles = new[] { 0, 1, 2, 0, 2, 3 }; g.RecalculateBounds(); return Nesne("Is", g, new[] { izMal }, kok, KatEfekt);
        }
        Material izMal; public bool huzmeli = true, ince = true; public Vector3 sekYer, sekRenk; public Vector4 devAyak, cekirdekYer; int kare; public Material[] malzemeler; public readonly List<GameObject> tunel = new List<GameObject>(); Material lsM, laM, lcM;

        void GolgeKur(int b)
        {
            var f = SystemInfo.SupportsRenderTextureFormat(RenderTextureFormat.RHalf) ? RenderTextureFormat.RHalf : RenderTextureFormat.ARGBHalf; golgeRT = new RenderTexture(b, b, 24, f, RenderTextureReadWrite.Linear) { filterMode = FilterMode.Point, wrapMode = TextureWrapMode.Clamp, name = "golge" };
            golgeAcik = golgeRT.Create(); var g = new GameObject("GolgeKam"); g.transform.SetParent(kok); golgeKam = g.AddComponent<Camera>(); golgeKam.enabled = false; golgeKam.targetTexture = golgeRT; golgeKam.clearFlags = CameraClearFlags.SolidColor; golgeKam.backgroundColor = Color.white; golgeKam.cullingMask = 1 | 1 << KatDev | 1 << KatAyna; golgeKam.nearClipPlane = .12f; golgeKam.farClipPlane = 26; golgeKam.allowMSAA = false; golgeKam.allowHDR = true; golgeKam.renderingPath = RenderingPath.Forward; golgeKam.useOcclusionCulling = false; Shader.SetGlobalTexture("_SGolge", golgeRT);
        }
        bool golgeAcik; Transform suT;
        void SuKur(bool guclu)
        {
            float x = harita.hx, z0 = harita.hz0, z1 = harita.hz1, y = harita.su; var m = new Mesh { name = "su" }; m.vertices = new[] { new Vector3(-x, y, z0), new Vector3(-x, y, z1), new Vector3(x, y, z1), new Vector3(x, y, z0) }; m.triangles = new[] { 0, 1, 2, 0, 2, 3 }; m.RecalculateBounds(); su = new Material(Sh("Su")); suT = Nesne("Su", m, new[] { su }, kok, KatSu).transform;
            aynaRT = new RenderTexture(guclu ? 512 : 320, guclu ? 288 : 180, 16, SystemInfo.SupportsRenderTextureFormat(RenderTextureFormat.ARGBHalf) ? RenderTextureFormat.ARGBHalf : RenderTextureFormat.ARGB32) { name = "ayna" }; aynaRT.Create(); var g = new GameObject("AynaKam"); g.transform.SetParent(kok); aynaKam = g.AddComponent<Camera>(); aynaKam.enabled = false; aynaKam.targetTexture = aynaRT; aynaKam.clearFlags = CameraClearFlags.SolidColor; aynaKam.backgroundColor = new Color(0, 0, 0, 0); aynaKam.cullingMask = 1 << KatDev | 1 << KatAyna; aynaKam.allowMSAA = false; aynaKam.useOcclusionCulling = false; Shader.SetGlobalTexture("_SAyna", aynaRT);
        }
        void HuzmeKur()
        {
            huzmeAna = new Material(Sh("Huzme")); huzmeSabit = new Material(Sh("Huzme")); for (int i = 0; i + 7 < veri.lamba.Length; i += 8)
            {
                int gr = (int)veri.lamba[i]; if (gr == 2) continue; var p = new Vector3(veri.lamba[i + 1], veri.lamba[i + 2], veri.lamba[i + 3]); bool cati = p.y > 9; float boy = cati ? 11f : p.y - .2f, r0 = cati ? .7f : p.y > 5 ? .28f : .12f, r1 = cati ? 2.6f : p.y > 5 ? 3.4f : 1.5f;
                var r = Nesne("huzme", Koni(r0, r1, boy, 28), new[] { gr == 1 ? huzmeAna : huzmeSabit }, kok, KatEfekt); r.transform.position = p; huzmeler.Add(r.GetComponent<Renderer>());
            }
        }
        static Mesh Koni(float r0, float r1, float boy, int n)
        {
            var v = new List<Vector3>(); var no = new List<Vector3>(); var u = new List<Vector2>(); var t = new List<int>(); const int K = 6; for (int j = 0; j <= K; j++) for (int i = 0; i <= n; i++) { float a = i * 2 * Mathf.PI / n, k = (float)j / K, r = Mathf.Lerp(r0, r1, k); v.Add(new Vector3(Mathf.Sin(a) * r, -boy * k, Mathf.Cos(a) * r)); no.Add(new Vector3(Mathf.Sin(a), (r1 - r0) / boy, Mathf.Cos(a)).normalized); u.Add(new Vector2((float)i / n, k)); }
            for (int j = 0; j < K; j++) for (int i = 0; i < n; i++) { int a = j * (n + 1) + i, b = a + n + 1; t.Add(a); t.Add(a + 1); t.Add(b); t.Add(b); t.Add(a + 1); t.Add(b + 1); }
            var m = new Mesh(); m.SetVertices(v); m.SetNormals(no); m.SetUVs(0, u); m.SetTriangles(t, 0); m.RecalculateBounds(); return m;
        }
        public void Halka(Vector3 p, float guc) { if (!harita.Suda(p)) return; halka[halkaNo] = new Vector4(p.x, p.z, zaman, guc); halkaNo = (halkaNo + 1) % 8; }
        public float zaman;

        // ---- dışarısı
        public float disari, simsek; public Vector3 simsekYon = new Vector3(.3f, .6f, .75f); readonly List<GameObject> salonN = new List<GameObject>(); bool salonAcik = true; static readonly float[] GOK = { .7f, .45f, 1, .22f, .95f, .35f };
        public void SalonAc(bool a) { if (a == salonAcik) return; salonAcik = a; foreach (var g in salonN) g.SetActive(a); suT.gameObject.SetActive(a); foreach (var r in huzmeler) r.gameObject.SetActive(a); }
        /// <summary>Bir noktadaki pişmiş ortam ışığı, altı yöne.</summary>
        public void Ortam(Vector3 p, Vector4[] c)
        {
            if (p.z > 66.3f) { for (int i = 0; i < 6; i++) c[i] = new Vector4(.0125f, .0165f, .0215f, 0) * GOK[i] + new Vector4(.16f, .19f, .23f, 0) * (simsek * GOK[i]); return; } for (int i = 0; i < 6; i++) c[i] = Vector4.zero; ProbVeri v = veri.prob[p.z < 24.15f ? 0 : p.z < 33.3f ? 1 : 2]; float kare = veri.probOlcek; float[] f = new float[3]; int[] a = new int[3];
            for (int i = 0; i < 3; i++) { float q = v.adet[i] < 2 ? 0 : Mathf.Clamp((p[i] - v.bas[i]) / v.adim[i], 0, v.adet[i] - 1.001f); a[i] = (int)q; f[i] = q - a[i]; }
            for (int k = 0; k < 8; k++)
            {
                float w = 1; int ix = 0; int[] e = { a[0] + (k & 1), a[1] + ((k >> 1) & 1), a[2] + ((k >> 2) & 1) }; bool gec = false; for (int i = 0; i < 3; i++) { bool ust = ((k >> i) & 1) != 0; w *= ust ? f[i] : 1 - f[i]; if (e[i] >= v.adet[i]) gec = true; } if (gec || w < 1e-4f) continue;
                ix = (v.ilk + e[0] + v.adet[0] * (e[1] + v.adet[1] * e[2])) * 54; for (int g = 0; g < 3; g++) { float s = (g == 0 ? gucSabit : g == 1 ? gucAna : gucAcil) * w * kare; if (s <= 0) continue; for (int d = 0; d < 6; d++) { int o = ix + g * 18 + d * 3; float r = prob[o] / 255f, y = prob[o + 1] / 255f, b = prob[o + 2] / 255f; c[d] += new Vector4(r * r, y * y, b * b, 0) * s; } }
            }
        }

        public void Ciz(Camera kam, float dt, Vector3 fenerYer, Vector3 fenerYon, Vector3 fenerUst, float fenerGuc, Bounds dev, bool devVar)
        {
            zaman += dt; Shader.SetGlobalFloat("_SZaman", zaman); Shader.SetGlobalVector(sGuc, new Vector4(gucSabit, gucAna, gucAcil, 0) * veri.isikOlcek); Shader.SetGlobalVector("_SGucHam", new Vector4(gucSabit, gucAna, gucAcil, 0)); Shader.SetGlobalVectorArray("_SNokta", isikYer); Shader.SetGlobalVectorArray("_SNoktaRenk", isikRenk); Shader.SetGlobalVectorArray("_SHalka", halka); Shader.SetGlobalFloat("_SCarpik", carpik);
            var ek = new Vector4(kam.pixelWidth, kam.pixelHeight, huzmeli ? 5 : 0, kare++ & 7); Shader.SetGlobalVector("_SEkran", ek); Shader.SetGlobalVector("_SDevYer", devAyak); Shader.SetGlobalVector("_SCekYer", cekirdekYer); Vector3 k = kam.transform.position; Color sc = sis * (.35f + gucAna * .9f) + new Color(.010f, .0012f, .0006f) * gucAcil; sc = Color.Lerp(sc, new Color(.0068f, .0092f, .0122f) + new Color(.050f, .058f, .072f) * simsek, disari); Shader.SetGlobalVector("_SSis", new Vector4(sc.r, sc.g, sc.b, Mathf.Lerp(sisYogun, .034f, disari))); huzmeAna.SetVector("_Renk", new Vector4(1, .74f, .44f) * (.055f * gucAna)); huzmeSabit.SetVector("_Renk", new Vector4(.6f, .8f, 1) * (.030f * gucSabit));
            // yansıma panosu: bulunduğun yere ve yanan ışıklara göre
            int bolge = k.z < 24.15f ? 0 : k.z < 33.3f ? 1 : k.z < 66.35f ? 2 : 3; var pg = new Vector4(bolge == 3 ? 1 : gucSabit, bolge == 2 ? gucAna : 0, bolge == 2 ? gucAcil : 0, 0); if (bolge != sonBolge || (pg - sonPano).sqrMagnitude > .0004f)
            {
                sonBolge = bolge; sonPano = pg; cila.SetTexture("_PA", pano[1]); cila.SetTexture("_PC", pano[2]); cila.SetVector("_PGuc", pg); Graphics.Blit(pano[bolge == 0 ? 3 : bolge == 1 ? 4 : bolge == 3 ? 5 : 0], panoRT, cila, 4);
                if (bolge == 0) { merkez = new Vector3(0, 1.6f, 12); kA = new Vector3(-1.7f, 0, 0); kB = new Vector3(1.7f, 3.1f, 24); } else if (bolge == 1) { merkez = new Vector3(0, 1.7f, 29.2f); kA = new Vector3(-4.5f, 0, 24.3f); kB = new Vector3(4.5f, 3.5f, 33); } else { merkez = new Vector3(3.8f, 1.9f, 47.2f); kA = new Vector3(-10, -.2f, 33.6f); kB = new Vector3(10, 11, 65.6f); }
                Shader.SetGlobalVector("_SPanoMerkez", merkez); Shader.SetGlobalVector("_SPanoKutuA", kA); Shader.SetGlobalVector("_SPanoKutuB", kB);
            }
            Shader.SetGlobalVector("_SPanoAyar", bolge == 3 ? new Vector4(.5f * (1.35f + 5 * simsek), 0, 0, 0) : new Vector4(veri.panoOlcek, 1, 0, 0));
            // fener
            const float menzil = 26; float ic = Mathf.Cos(9f * Mathf.Deg2Rad), dis = Mathf.Cos(40f * Mathf.Deg2Rad); Shader.SetGlobalFloat("_SInce", ince ? 1 : 0); Shader.SetGlobalVector("_SSek", new Vector4(sekYer.x, sekYer.y, sekYer.z, 1f / 196)); Shader.SetGlobalVector("_SSekRenk", new Vector4(sekRenk.x, sekRenk.y, sekRenk.z, 0)); Shader.SetGlobalVector("_SFener", new Vector4(fenerYer.x, fenerYer.y, fenerYer.z, 1f / (menzil * menzil))); Shader.SetGlobalVector("_SFenerYon", new Vector4(fenerYon.x, fenerYon.y, fenerYon.z, dis)); Shader.SetGlobalVector("_SFenerRenk", new Vector4(1f * fenerGuc, .93f * fenerGuc, .80f * fenerGuc, ic));
            bool g = golgeAcik && fenerGuc > .01f; Shader.SetGlobalVector("_SGolgeAyar", new Vector4(g ? 1 : 0, 1f / menzil, 1.6f / golgeRT.width, 0)); if (g)
            {
                golgeKam.transform.position = fenerYer; golgeKam.transform.rotation = Quaternion.LookRotation(fenerYon, fenerUst); golgeKam.fieldOfView = 82; golgeKam.aspect = 1; golgeKam.farClipPlane = menzil; Shader.SetGlobalMatrix("_SFenerVP", GL.GetGPUProjectionMatrix(golgeKam.projectionMatrix, true) * golgeKam.worldToCameraMatrix); golgeKam.RenderWithShader(golgeSh, "RenderType");
                // GetGPUProjectionMatrix doku yönünü (D3D/Metal'de ters V) kendisi hesaba katar
            }
            // suda salonun ve yaratığın gerçek yansıması; yavaş telefonda yalnız yaratık
            GeometryUtility.CalculateFrustumPlanes(kam, duzlem); bool ay = bolge == 2 && (devVar || ince) && GeometryUtility.TestPlanesAABB(duzlem, new Bounds(new Vector3(0, harita.su, (harita.hz0 + harita.hz1) / 2), new Vector3(harita.hx * 2, .1f, harita.hz1 - harita.hz0))); aynaKam.cullingMask = ince ? 1 << KatDev | 1 << KatAyna : 1 << KatDev; Shader.SetGlobalVector("_SAynaAyar", new Vector4(ay ? 1 : 0, 0, 0, 0)); if (ay)
            {
                float y = harita.su; var M = Matrix4x4.identity; M.m11 = -1; M.m13 = 2 * y; aynaKam.fieldOfView = kam.fieldOfView; aynaKam.aspect = kam.aspect; aynaKam.nearClipPlane = kam.nearClipPlane; aynaKam.farClipPlane = 45; aynaKam.transform.position = M.MultiplyPoint(k); aynaKam.worldToCameraMatrix = kam.worldToCameraMatrix * M; aynaKam.projectionMatrix = kam.projectionMatrix; { var vm = aynaKam.worldToCameraMatrix; Vector3 kn = vm.MultiplyVector(Vector3.up).normalized, kp = vm.MultiplyPoint(new Vector3(0, y - .02f, 0)); aynaKam.projectionMatrix = aynaKam.CalculateObliqueMatrix(new Vector4(kn.x, kn.y, kn.z, -Vector3.Dot(kp, kn))); } Shader.SetGlobalFloat("_SInce", 0); ek.z = 0; Shader.SetGlobalVector("_SEkran", ek); GL.invertCulling = true; aynaKam.Render(); GL.invertCulling = false; Shader.SetGlobalFloat("_SInce", ince ? 1 : 0); ek.z = huzmeli ? 5 : 0; Shader.SetGlobalVector("_SEkran", ek);
            }
        }
    }
}
