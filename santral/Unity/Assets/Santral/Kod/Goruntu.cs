using UnityEngine;
using UnityEngine.Rendering;

namespace Santral
{
    /// <summary>HDR kare, parlama, film cilası ve sıcak telefonda kendini koruyan çözünürlük.</summary>
    public class Goruntu : MonoBehaviour
    {
        public Camera dunyaKam; Material cila; RenderTexture hdr; readonly RenderTexture[] b = new RenderTexture[5]; RenderTextureFormat bicim; int kademe, sw, sh; float ort = 16, bekle = 4, iyi; static readonly float[] OLCEK = { 1f, .85f, .72f, .6f, .5f };
        public float karart, yara, zaman, bulanik, korku, camSu, flas; public bool Ince { get { return kademe < 2; } } public bool Huzmeli { get { return kademe < 3; } } public Vector4 ton = new Vector4(1.02f, 1, .97f, .88f); public float poz = 4.8f; public float Olcek { get { return OLCEK[kademe]; } }

        public static Goruntu Kur(Transform ust, int kademe)
        {
            var g = new GameObject("Ekran"); g.transform.SetParent(ust, false); g.tag = "MainCamera"; var k = g.AddComponent<Camera>(); k.cullingMask = 0; k.clearFlags = CameraClearFlags.SolidColor; k.backgroundColor = Color.black; k.depth = 10; k.allowHDR = false; k.allowMSAA = false; k.useOcclusionCulling = false; var y = g.AddComponent<Goruntu>(); y.kademe = kademe;
            var d = new GameObject("DunyaKam"); d.transform.SetParent(ust, false); var c = d.AddComponent<Camera>(); c.depth = 0; c.nearClipPlane = .03f; c.farClipPlane = 70; c.fieldOfView = 58; c.allowHDR = true; c.allowMSAA = false; c.useOcclusionCulling = false; c.renderingPath = RenderingPath.Forward; c.clearFlags = CameraClearFlags.SolidColor; c.backgroundColor = Color.black; c.depthTextureMode = DepthTextureMode.None; y.dunyaKam = c;
            y.cila = new Material(Dunya.Sh("Cila")); y.bicim = SystemInfo.SupportsRenderTextureFormat(RenderTextureFormat.ARGBHalf) ? RenderTextureFormat.ARGBHalf : RenderTextureFormat.ARGB32; y.Ayarla(); return y;
        }
        RenderTexture Yap(int w, int h, int z, string ad) { var r = new RenderTexture(Mathf.Max(4, w), Mathf.Max(4, h), z, bicim, RenderTextureReadWrite.Linear) { name = ad, filterMode = FilterMode.Bilinear, wrapMode = TextureWrapMode.Clamp, useMipMap = false }; r.Create(); return r; }
        void Birak() { dunyaKam.targetTexture = null; if (hdr != null) { hdr.Release(); Destroy(hdr); } for (int i = 0; i < 5; i++) if (b[i] != null) { b[i].Release(); Destroy(b[i]); } }
        void Ayarla()
        {
            sw = Screen.width; sh = Screen.height; Birak(); // en çok ~1500 piksel genişlik
            float o = OLCEK[kademe] * Mathf.Min(1, 1560f / Mathf.Max(1, sw)); int w = Mathf.RoundToInt(sw * o), h = Mathf.RoundToInt(sh * o); hdr = Yap(w, h, 24, "hdr"); dunyaKam.targetTexture = hdr; dunyaKam.aspect = (float)sw / Mathf.Max(1, sh); w /= 2; h /= 2; for (int i = 0; i < 5; i++) { b[i] = Yap(w, h, 0, "parlak" + i); w /= 2; h /= 2; }
        }
        /// <summary>Kare süresi uzarsa çözünürlüğü bir kademe düşürür; uzun süre rahatsa geri çıkar.</summary>
        public void Olc(float ms)
        {
            if (Screen.width != sw || Screen.height != sh) Ayarla(); if (hdr != null && !hdr.IsCreated()) hdr.Create(); if (ms > 250) return; ort = Mathf.Lerp(ort, ms, .035f); bekle -= Time.unscaledDeltaTime; if (bekle > 0) return;
            if (ort > 25.5f && kademe < OLCEK.Length - 1) { kademe++; bekle = 3; iyi = 0; ort = 18; Ayarla(); } else if (ort < 17.6f && kademe > 0) { iyi += Time.unscaledDeltaTime; if (iyi > 40) { kademe--; bekle = 8; iyi = 0; Ayarla(); } } else iyi = 0;
        }
        void OnPostRender()
        {
            if (hdr == null) return; Graphics.Blit(hdr, b[0], cila, 0); for (int i = 1; i < 5; i++) Graphics.Blit(b[i - 1], b[i], cila, 1); for (int i = 4; i > 0; i--) Graphics.Blit(b[i], b[i - 1], cila, 2);
            cila.SetTexture("_Parlak", b[0]); cila.SetVector("_Cila", new Vector4(.10f, poz * (1 - karart) * (1 - karart), .010f, 1.05f)); cila.SetVector("_Cila2", new Vector4(yara, .035f + .025f * korku, Mathf.Repeat(zaman * 7.13f, 1), Mathf.Repeat(zaman * 3.71f, 1))); cila.SetVector("_Cila3", new Vector4(bulanik, korku, camSu, flas)); cila.SetVector("_Ton", ton); GL.sRGBWrite = QualitySettings.activeColorSpace == ColorSpace.Linear; Graphics.Blit(hdr, (RenderTexture)null, cila, 3);
        }
    }
}
