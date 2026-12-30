using UnityEngine;

namespace Santral
{
    /// <summary>Son sahnenin dışarısı: avlu, gök, yağmur, sıkışan çıkış kepengi. Yalnız gerekince çizilir.</summary>
    public class Disari
    {
        readonly Dunya d; readonly GameObject avlu, gok, yagmur; readonly Transform kanat; readonly Material kanatMal, camMal, yagMal; readonly Vector4[] ortam = new Vector4[6]; Vector3 lamba = new Vector3(0, 3.30f, 67.15f); public Vector4 lambaIsik;
        static readonly Vector3 AY = new Vector3(.42f, .40f, .82f);
        public Vector3 Lamba { get { return lamba; } }

        public Disari(Dunya d)
        {
            this.d = d; var ze = d.Mal("Avlu", "concrete_floor_damaged_01", new Vector4(.62f, .62f, .62f, 1), new Vector4(1, 0, 1.3f, 1)); var du = d.Mal("Avlu", "concrete_wall_007", new Vector4(.80f, .80f, .78f, 1), new Vector4(1, 0, 1.5f, 0)); var me = d.Mal("Avlu", "rusty_painted_metal", new Vector4(.60f, .58f, .55f, 1), new Vector4(1, .7f, 1.1f, 0)); camMal = d.Mal("Avlu", "", new Vector4(.1f, .1f, .1f, 1), new Vector4(.3f, 0, 0, 0));
            avlu = d.Nesne("Avlu", Okuyucu.Model("Model/disari", true), new[] { ze, du, me, camMal }, d.kok); var gm = new Material(Dunya.Sh("Gok")); var gt = d.Doku("pano_gok"); gt.wrapModeV = TextureWrapMode.Clamp; gm.SetTexture("_MainTex", gt); gok = d.Nesne("Gok", Okuyucu.Model("Model/gok", true), new[] { gm }, d.kok, Dunya.KatEfekt); yagMal = new Material(Dunya.Sh("Yagmur")); yagmur = d.Nesne("Yagmur", Okuyucu.Model("Model/yagmur", true), new[] { yagMal }, d.kok, Dunya.KatEfekt);
            kanatMal = d.Mal("Canli", "rollershutter_door", new Vector4(.17f, .16f, .145f, 1), new Vector4(1.15f, 1, 1, 0)); kanat = d.Nesne("CikisKanat", Okuyucu.Model("Model/panjur", true), new[] { kanatMal }, d.kok, Dunya.KatAyna).transform; kanat.localScale = new Vector3(1.392f, 1.138f, 1); if (d.cikisPanjur != null) d.cikisPanjur.gameObject.SetActive(false); avlu.SetActive(false); gok.SetActive(false); yagmur.SetActive(false);
        }
        static void Ac(GameObject g, bool a) { if (g.activeSelf != a) g.SetActive(a); }
        public void Guncelle(OyunAkil o, Transform kam)
        {
            bool ac = o.cikisKapi > .004f && kam.position.z > 34; Ac(avlu, ac); Ac(gok, ac); Ac(yagmur, ac && kam.position.z > 60); d.SalonAc(!(o.disari > .99f && o.cikisKapi < .08f)); d.disari = o.disari; d.simsek = o.simsek; if (o.simsek > 0) d.simsekYon = o.simsekYon;
            Shader.SetGlobalVector("_SAy", new Vector4(AY.x, AY.y, AY.z, 1)); Shader.SetGlobalVector("_SSimsek", new Vector4(d.simsekYon.x, d.simsekYon.y, d.simsekYon.z, o.simsek)); gok.transform.position = kam.position; yagmur.transform.position = kam.position;
            kanat.localPosition = new Vector3(o.kapiSars * .2f, o.cikisKapi * 3.02f, 66.02f + (o.bolum == Bolum.Final ? o.kapiSars : -o.kapiSars)); kanat.localRotation = Quaternion.Euler(o.kapiSars * 26, 0, o.kapiSars * 9 + Mathf.Clamp01((o.cikisKapi - .1f) * 9) * 1.1f); d.Ortam(new Vector3(0, 1.2f, o.disari > .5f ? 67.5f : 65), ortam); kanatMal.SetVectorArray("_Ortam", ortam);
            // kapının üstündeki lamba: yağmurda cızırdar, sonda söner
            float z = o.zaman, l = Mathf.PerlinNoise(z * 7, 3) > .27f ? .85f + .15f * Mathf.Sin(z * 43) : .2f; if (o.bolum == Bolum.Final && o.sure > .9f && o.sure < 2.9f) l *= Mathf.Sin(z * 57) > -.1f ? 1 : .15f; if (o.sonT >= .9f) l = 0; if (!ac) l = 0; camMal.SetVector("_Isima", new Vector4(9, 4.6f, 1.5f, 0) * l); lambaIsik = new Vector4(3.4f, 1.72f, .62f, 0) * l;
        }
    }
}
