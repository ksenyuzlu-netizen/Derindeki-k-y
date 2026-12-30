using UnityEngine;

namespace Santral
{
    /// <summary>Yazısız arayüz: düğmeler, mermi, nişan, ses kulağı, başlık.</summary>
    public class Arayuz
    {
        readonly Texture2D a, baslik; float canGor, gur, yedekGor; int sonYedek; float vurIz; public float baslikGor;
        public Arayuz(Dunya d) { a = d.Doku("arayuz"); a.wrapMode = TextureWrapMode.Clamp; baslik = d.Doku("baslik"); baslik.wrapMode = TextureWrapMode.Clamp; }
        // 0 halka 1 dolu 2 ateş 3 eğil 4 fener 5 el 6 şarjör 7 mermi 8 artı 9 şimşek 10 nokta 11 çizgi 12 ses 13 kulak
        void S(int n, float x, float y, float r, Color c, float en = 1) { if (c.a <= .004f) return; GUI.color = c; float u = (n % 4) * .25f, v = .75f - (n / 4) * .25f; GUI.DrawTextureWithTexCoords(new Rect(x - r * en, Screen.height - y - r, r * 2 * en, r * 2), a, new Rect(u, v, .25f, .25f), true); }
        static Color W(float a) { return new Color(.88f, .92f, .90f, a); }

        public void Ciz(OyunAkil o, Kumanda k, float dt)
        {
            float b = Kumanda.B, w = Screen.width, h = Screen.height, kar = 1 - o.karart; float hb = o.bolum == Bolum.Baslik || (o.bolum == Bolum.Son && o.sure > .8f) ? 1 : 0; baslikGor = Mathf.MoveTowards(baslikGor, hb, dt * .7f);
            if (baslikGor > 0) { float g = Mathf.Min(w * .62f, h * 1.5f); GUI.color = new Color(.80f, .77f, .70f, baslikGor * (.86f + .08f * Mathf.Sin(o.zaman * 9) * Mathf.Sin(o.zaman * 2.3f))); GUI.DrawTexture(new Rect((w - g) / 2, h * .30f - g / 8, g, g / 4), baslik); if (o.sure > 1.6f) { float n = .5f + .5f * Mathf.Sin(o.zaman * 2.6f); S(0, w / 2, h * .30f, (6 + n * 1.6f) * b, W(.55f * baslikGor * (1 - n * .5f))); S(10, w / 2, h * .30f, 7 * b, W(.6f * baslikGor)); S(12, w - 9 * b, 9 * b, 4 * b, W(.35f * baslikGor)); } }
            bool oyn = o.bolum == Bolum.Kesif || o.bolum == Bolum.Salon || o.bolum == Bolum.Uyanis || o.bolum == Bolum.Dovus || o.bolum == Bolum.Zafer || o.bolum == Bolum.Final && o.sonT < 0; if (!oyn) return;
            // pençe: iki elin sırayla vurması gerektiğini gösterir, halka kurtuldukça dolar
            if (o.tutulma >= 0) { float v = Mathf.Repeat(o.tutulma * 4.2f, 2), sx = Mathf.Sin(o.zaman * 51) * .9f * b, sy = Mathf.Sin(o.zaman * 43) * .9f * b, ky = h * .30f; for (int i = 0; i < 2; i++) { float a = (int)v == i ? 1 : .35f, x = w / 2 + (i == 0 ? -15 : 15) * b + sx; S(1, x, ky + sy, 9 * b, new Color(.02f, .02f, .02f, .35f)); S(0, x, ky + sy, (8.4f + (a > .5f ? (v % 1) * 3 : 0)) * b, new Color(1, .72f, .42f, .9f * a)); S(5, x, ky + sy - (a > .5f ? 1.2f * b * (1 - v % 1) : 0), 6.4f * b, new Color(1, .92f, .8f, a)); } float g = 26 * b; GUI.color = new Color(0, 0, 0, .45f); GUI.DrawTexture(new Rect(w / 2 - g / 2, h - ky + 12 * b, g, 1.1f * b), Texture2D.whiteTexture); GUI.color = new Color(1, .74f, .4f, .95f); GUI.DrawTexture(new Rect(w / 2 - g / 2, h - ky + 12 * b, g * Mathf.Clamp01(o.kurtul), 1.1f * b), Texture2D.whiteTexture); }
            // nişan
            if (o.tutulma >= 0) { } else if (o.silahVar && o.doldur < 0) { Color nc = o.nisan == 2 || o.nisanVaril != null ? new Color(1, .62f, .25f, .95f) : o.nisan >= 0 ? new Color(1, .9f, .75f, .8f) : W(.45f); float ac = (1.5f + o.hiz * .28f + Mathf.Abs(o.geri) * 3f) * b; S(10, w / 2, h / 2, 1.0f * b, nc * new Color(1, 1, 1, kar)); for (int i = 0; i < 4; i++) { float dx = i == 0 ? 1 : i == 1 ? -1 : 0, dy = i == 2 ? 1 : i == 3 ? -1 : 0; GUI.color = nc * new Color(1, 1, 1, .8f * kar); GUI.DrawTexture(new Rect(w / 2 + dx * ac - (dx != 0 ? .7f : .13f) * b, h / 2 + dy * ac - (dy != 0 ? .7f : .13f) * b, (dx != 0 ? 1.4f : .26f) * b, (dy != 0 ? 1.4f : .26f) * b), Texture2D.whiteTexture); } }
            else if (!o.silahVar) S(10, w / 2, h / 2, .8f * b, W(.3f * kar));
            // etkileşim: bakılan şeyin üstünde küçük halka
            if (o.hedef != null) { Vector3 s = Oyun.Ekran(o.hedef.yer); if (s.z > 0) { float n = .5f + .5f * Mathf.Sin(o.zaman * 6); S(0, s.x, s.y, (3.2f + n * .7f) * b, W(.8f * kar)); S(10, s.x, s.y, 2.4f * b, W(.9f * kar)); } }
            // düğmeler
            if (k.dokunmatik || !Input.mousePresent)
            {
                float yo = k.yuruyor ? .5f : .16f; float jx = k.yuruyor ? k.yurBas.x : Mathf.Max(24 * b, w * .13f), jy = k.yuruyor ? k.yurBas.y : 27 * b, R = Kumanda.YurR * b; S(0, jx, jy, R, W(yo * kar)); Vector2 d = k.yuruyor ? Vector2.ClampMagnitude(k.yurSimdi - k.yurBas, R) : Vector2.zero; float ogr = k.hicYurumedi > 3.5f ? Mathf.Clamp01((k.hicYurumedi - 3.5f) * .7f) : 0; if (ogr > 0) { d.y = Mathf.PingPong(o.zaman * 1.1f, 1) * R; S(0, jx, jy, R, W(.4f * ogr * kar)); } S(1, jx + d.x, jy + d.y, 5.6f * b, W((k.yuruyor ? .42f : .14f + .3f * ogr) * kar));
                if (k.hicBakmadi > 5 && k.hicYurumedi < 0) { float q = Mathf.PingPong(o.zaman * .8f, 1), og = Mathf.Clamp01(k.hicBakmadi - 5) * kar; S(1, w * (.60f + q * .16f), h * .5f, 5 * b, W(.35f * og)); S(11, w * .68f, h * .5f, 2.6f * b, W(.2f * og), 5); }
                Dug(k, Dugme.Ates, 2, kar, o.sarjor == 0 && o.yedek == 0 ? .3f : 1); Dug(k, Dugme.Sarjor, 6, kar, o.sarjor < 8 && o.yedek > 0 ? o.sarjor <= 2 ? 1.6f : 1 : .35f); Dug(k, Dugme.Egil, 3, kar, o.egik ? 1.8f : 1); if (o.EgilIste) { var y = k.dugme[(int)Dugme.Egil]; float n = .5f + .5f * Mathf.Sin(o.zaman * 9); S(1, y.o.x, y.o.y, y.r, new Color(1, .82f, .5f, (.18f + .22f * n) * kar)); S(0, y.o.x, y.o.y, y.r * (1.02f + .16f * n), new Color(1, .85f, .6f, .95f * kar)); S(3, y.o.x, y.o.y, y.r * .7f, new Color(1, .95f, .85f, kar)); } Dug(k, Dugme.Fener, 4, kar, o.fenerAcik ? 1.2f : .7f);
                if (o.hedef != null) { var y = k.dugme[1]; float n = .5f + .5f * Mathf.Sin(o.zaman * 6); S(1, y.o.x, y.o.y, y.r, new Color(1, .82f, .5f, (.16f + .12f * n + k.basik[1] * .4f) * kar)); S(0, y.o.x, y.o.y, y.r, new Color(1, .85f, .6f, .85f * kar)); S(o.hedef.tur == Tur.Salter || o.hedef.tur == Tur.Pano ? 9 : o.hedef.tur == Tur.Ilk ? 8 : 5, y.o.x, y.o.y, y.r * .68f, new Color(1, .95f, .85f, .95f * kar)); }
            }
            // mermi: şarjördekiler dolu, yedek şarjörler küçük
            if (o.silahVar)
            {
                float x = w - Mathf.Max(6 * b, w * .045f), y = h - 8 * b; for (int i = 0; i < 8; i++) S(7, x - i * 2.7f * b, y, 2.7f * b, i < o.sarjor ? (o.sarjor <= 2 ? new Color(1, .5f, .3f, .95f * kar) : W(.9f * kar)) : W(.16f * kar)); if (o.yedek != sonYedek) { yedekGor = 1; sonYedek = o.yedek; } yedekGor = Mathf.MoveTowards(yedekGor, 0, dt * .5f);
                for (int i = 0; i < Mathf.CeilToInt(o.yedek / 8f); i++) S(11, x - i * 3.6f * b, y - 5.4f * b, 1.5f * b, W(((i + 1) * 8 <= o.yedek ? .7f : .35f) * (.75f + yedekGor * .5f) * kar));
            }
            // can: yalnızca eksikken görünen ince çizgiler
            canGor = Mathf.MoveTowards(canGor, o.can < 100 ? 1 : 0, dt * 1.5f); if (canGor > 0) { float x = Mathf.Max(6 * b, w * .045f), y = h - 8 * b; S(8, x, y, 3 * b, new Color(.85f, .2f, .14f, canGor * kar * (o.can < 35 ? .6f + .4f * Mathf.Sin(o.zaman * 8) : .8f))); for (int i = 0; i < 10; i++) S(11, x + (5.5f + i * 3.1f) * b, y, 1.4f * b, i * 10 < o.can ? (o.can < 35 ? new Color(.95f, .25f, .15f, .9f * canGor * kar) : W(.8f * canGor * kar)) : W(.14f * canGor * kar)); }
            // yaratık duyar: kulak ve ses çubukları
            if (o.Dovuste && o.dev != null) { gur = Mathf.Lerp(gur, Mathf.Clamp01(o.Gurultu(o.h.Suda(o.yer)) / 22f), 1 - Mathf.Exp(-dt * 9)); float x = w / 2 - 5 * b, y = 6.5f * b; Color c = Color.Lerp(W(.5f), new Color(1, .42f, .2f, .95f), gur); c.a *= kar; S(13, x, y, 3.2f * b, c); for (int i = 0; i < 5; i++) { Color q = c; if (gur * 5 < i + .35f) q.a *= .22f; float bo = (1.1f + i * .75f) * b; GUI.color = q; GUI.DrawTexture(new Rect(x + (4.4f + i * 1.7f) * b, h - y - bo, .75f * b, bo * 2), Texture2D.whiteTexture); } }
            GUI.color = Color.white;
        }
        void Dug(Kumanda k, Dugme d, int simge, float kar, float g) { if (!k.acik[(int)d]) return; var y = k.dugme[(int)d]; float p = k.basik[(int)d]; S(1, y.o.x, y.o.y, y.r, new Color(.02f, .03f, .03f, .28f * kar)); if (p > 0) S(1, y.o.x, y.o.y, y.r, W(.35f * p * kar)); S(0, y.o.x, y.o.y, y.r, W(Mathf.Min(.9f, .42f * g) * kar)); S(simge, y.o.x, y.o.y, y.r * .66f, W(Mathf.Min(1, .62f * g) * kar)); }
    }
}
