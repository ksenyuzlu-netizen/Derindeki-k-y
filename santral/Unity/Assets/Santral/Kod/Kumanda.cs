using UnityEngine;

namespace Santral
{
    public enum Dugme { Ates, Kullan, Sarjor, Egil, Fener }
    /// <summary>Dokunmatik (solda yürüme, sağda bakış) ve bilgisayarda deneme için klavye+fare.</summary>
    public class Kumanda
    {
        public struct Yer { public Vector2 o; public float r; }
        public readonly Yer[] dugme = new Yer[5]; public readonly bool[] acik = new bool[5]; public readonly float[] basik = new float[5];
        int yurParmak = -1, bakParmak = -1, atesParmak = -1; public Vector2 yurBas, yurSimdi; public bool yuruyor, dokunmatik; public float hicYurumedi, hicBakmadi; public const float YurR = 15; Vector2 yum; bool kilit; public bool kucukDokunus; readonly bool[] yeni = new bool[5];
        public static float B { get { return Screen.height / 100f; } }

        public void Yerlestir()
        {
            float b = B, w = Screen.width, ic = Mathf.Max(4 * b, w * .035f); // çentik payı
            Koy(Dugme.Ates, w - ic - 17 * b, 27 * b, 11.5f); Koy(Dugme.Kullan, w - ic - 45 * b, 38 * b, 9); Koy(Dugme.Sarjor, w - ic - 38 * b, 14 * b, 6.8f); Koy(Dugme.Egil, w - ic - 9 * b, 51 * b, 6.8f); Koy(Dugme.Fener, w - ic - 9 * b, 70 * b, 6.2f);
        }
        void Koy(Dugme d, float x, float y, float r) { dugme[(int)d] = new Yer { o = new Vector2(x, y), r = r * B }; }
        int Bul(Vector2 p) { int en = -1; float ed = 1.25f; for (int i = 0; i < 5; i++) { if (!acik[i]) continue; float d = (p - dugme[i].o).magnitude / dugme[i].r; if (d < ed) { ed = d; en = i; } } return en; }

        public Girdi Oku(float dt, bool oyunda)
        {
            var g = new Girdi(); Yerlestir(); float h = Screen.height; Vector2 bak = Vector2.zero; bool ates = false; for (int i = 0; i < 5; i++) { yeni[i] = false; basik[i] = Mathf.MoveTowards(basik[i], 0, dt * 5); } bool yur = false, bakv = false, atesv = false;
            for (int i = 0; i < Input.touchCount; i++)
            {
                Touch t = Input.GetTouch(i); dokunmatik = true; bool son = t.phase == TouchPhase.Ended || t.phase == TouchPhase.Canceled; if (t.phase == TouchPhase.Began)
                {
                    g.dokun = true; int d = oyunda ? Bul(t.position) : -1; if (d >= 0) { yeni[d] = true; basik[d] = 1; if (d == (int)Dugme.Ates && atesParmak < 0) atesParmak = t.fingerId; else if (bakParmak < 0) bakParmak = t.fingerId; }
                    else if (t.position.x < Screen.width * .44f && yurParmak < 0) { yurParmak = t.fingerId; yurBas = t.position; float m = YurR * B; yurBas.x = Mathf.Max(yurBas.x, m * .9f); yurBas.y = Mathf.Clamp(yurBas.y, m * .9f, h - m); } else if (bakParmak < 0) bakParmak = t.fingerId;
                }
                if (son) { if (t.fingerId == yurParmak) yurParmak = -1; if (t.fingerId == bakParmak) bakParmak = -1; if (t.fingerId == atesParmak) atesParmak = -1; continue; }
                if (t.fingerId == yurParmak) { yur = true; yurSimdi = t.position; Vector2 v = (t.position - yurBas) / (YurR * B); float m = v.magnitude; if (m > 1.35f) yurBas += v.normalized * ((m - 1.35f) * YurR * B); m = Mathf.Min(m, 1); v = m < .12f ? Vector2.zero : v.normalized * m; g.x = v.x; g.y = v.y; }
                else if (t.fingerId == atesParmak) { atesv = true; ates = true; basik[0] = 1; bak += t.deltaPosition; } else if (t.fingerId == bakParmak) { bakv = true; bak += t.deltaPosition; }
            }
            // kaybolan parmaklar (Safari bazen bitişi bildirmez)
            if (!yur) yurParmak = -1; if (!bakv) bakParmak = -1; if (!atesv) atesParmak = -1; yuruyor = yur;
            bak = bak / h; float hz = bak.magnitude / Mathf.Max(dt, .004f); float hassas = 118 * Mathf.Lerp(.8f, 1.55f, Mathf.Clamp01(hz / 2.4f)); Vector2 ist = bak * hassas; yum = Vector2.Lerp(yum, ist, bakv || atesv ? 1 - Mathf.Exp(-dt * 38) : 1); if (!bakv && !atesv) yum = Vector2.zero; g.bakX = yum.x; g.bakY = -yum.y * .78f; g.ates = ates;
            // bilgisayar
            if (!dokunmatik)
            {
                if (Input.GetMouseButtonDown(0)) { g.dokun = true; if (oyunda && !kilit) { Cursor.lockState = CursorLockMode.Locked; kilit = true; } else if (oyunda) ates = true; } if (Input.GetKeyDown(KeyCode.Escape)) kilit = false; if (Cursor.lockState != CursorLockMode.Locked) kilit = false; if (!oyunda && Input.anyKeyDown) g.dokun = true;
                if (oyunda) { float k = Input.GetKey(KeyCode.LeftShift) ? 1 : .8f; g.x = (Input.GetKey(KeyCode.D) ? k : 0) - (Input.GetKey(KeyCode.A) ? k : 0); g.y = (Input.GetKey(KeyCode.W) ? k : 0) - (Input.GetKey(KeyCode.S) ? k : 0); if (kilit) { g.bakX = Input.GetAxisRaw("Mouse X") * 1.6f; g.bakY = -Input.GetAxisRaw("Mouse Y") * 1.6f; g.ates = Input.GetMouseButton(0); } yeni[1] |= Input.GetKeyDown(KeyCode.E); yeni[2] |= Input.GetKeyDown(KeyCode.R); yeni[3] |= Input.GetKeyDown(KeyCode.C); yeni[4] |= Input.GetKeyDown(KeyCode.F); }
            }
            g.kullan = yeni[1]; g.sarjor = yeni[2]; g.egil = yeni[3]; g.fener = yeni[4]; if (oyunda) { hicYurumedi = Mathf.Abs(g.x) + Mathf.Abs(g.y) > .2f ? -99 : hicYurumedi + dt; hicBakmadi = Mathf.Abs(g.bakX) > .3f ? -99 : hicBakmadi + dt; } else { hicYurumedi = hicBakmadi = 0; }
            return g;
        }
    }
}
