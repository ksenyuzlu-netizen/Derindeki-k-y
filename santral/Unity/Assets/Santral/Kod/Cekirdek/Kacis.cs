using UnityEngine;

namespace Santral
{
    /// <summary>Oyunun sonu: sıkışan kepenk, dirilen yaratıktan kaçış, yağmurlu avlu ve son şimşek.</summary>
    public partial class OyunAkil
    {
        public const float SIKISIK = .2f, YETER = .41f, KALKIS = 1.7f, KOS_BAS = 2.8f, SONAN = 6.7f; const float KANAT = 3.02f;
        public float kacis = -1, sonT = -1, simsek, disari, kapiKor; public bool kepenkAcik; public Vector3 simsekYon = new Vector3(.3f, .5f, .8f); public readonly Esya kepenk = new Esya { ad = "kepenk", tur = Tur.Kepenk, yer = new Vector3(0, .7f, 65.95f) };
        int cikisNo, kacDeneme; float kacSon = -1, kacYavas, kacYol, kacHiz, itSure, simT = 9, simBek = 3, gokBek = -1, gokGuc, zorBek; Vector3 kacYer, kacHedef;
        /// <summary>Yaratık öldükten sonra kor hâlinde yeniden kalkmış.</summary>
        public bool Dirildi { get { return kacis >= KALKIS; } }
        bool KepenkBekler { get { return bolum == Bolum.Zafer && !kepenkAcik && cikisKapi >= SIKISIK - .002f && oldu.Contains("zsik"); } }
        /// <summary>Kepenk yeterince kalktı ama oyuncu ayakta: eğil düğmesi parlasın.</summary>
        public bool EgilIste { get { return bolum == Bolum.Zafer && kepenkAcik && !egik && yer.z > 63.5f; } }

        void AvluKur()
        {
            h.Kaldir(new Vector3(-1.4f, 0, 66.55f)); cikisNo = h.KutuEkle(new Vector3(-1.45f, 0, 65.86f), new Vector3(1.45f, 3.1f, 66.2f)); void K(float x0, float z0, float x1, float z1, float y) { h.KutuEkle(new Vector3(x0, -1, z0), new Vector3(x1, y, z1)); }
            K(-34, 66.1f, -1.4f, 66.8f, 12); K(1.4f, 66.1f, 34, 66.8f, 12); h.KutuEkle(new Vector3(-1.4f, 3, 65.6f), new Vector3(1.4f, 12, 66.8f)); K(-10.4f, 66.8f, -9.9f, 86.3f, 3); K(9.9f, 66.8f, 10.4f, 86.3f, 3); K(-10, 85.9f, -2.5f, 86.3f, 3); K(2.5f, 85.9f, 10, 86.3f, 3); K(-2.5f, 86.4f, 2.5f, 86.8f, 3);
            K(-8.7f, 74.9f, -5.3f, 77.5f, 2.6f); K(5.2f, 72.1f, 8.6f, 74.7f, 2.6f); K(-5.2f, 80.26f, -2, 80.94f, .95f); K(2.6f, 81.96f, 5.2f, 82.64f, .95f); K(-9.5f, 69.86f, -7.7f, 70.54f, .95f); K(8, 78.4f, 9.3f, 82.2f, .74f);
        }
        void KacisSifirla() { kacis = sonT = kacSon = -1; simsek = disari = kapiKor = 0; simT = 9; simBek = 3; gokBek = -1; kepenkAcik = false; cikisKapi = cikisHedef = 0; kacDeneme = 0; kacYavas = 0; itSure = 0; }
        void Simsek(float yakin, float az, float gecikme) { simT = 0; simBek = R(5, 10); simsekYon = new Vector3(Mathf.Sin(az), .55f, Mathf.Cos(az)).normalized; gokBek = gecikme; gokGuc = yakin; }
        void Hava(float dt)
        {
            if (bolum == Bolum.Zafer && sure > 4 && kacis < 0 && can < 75) can = Mathf.Min(75, can + dt * 9); if (bolum == Bolum.Final) can = Mathf.Min(100, can + dt * 14);   // soluklanır
            disari = Mathf.MoveTowards(disari, yer.z > 66.3f ? 1 : 0, dt * 2.5f); if (bolum != Bolum.Zafer && bolum != Bolum.Final) { simsek = 0; return; } if (cikisKapi < .05f && bolum == Bolum.Zafer) return;
            simT += dt; if (sonT < 0 && (simBek -= dt) <= 0) Simsek(R(.35f, .7f), R(-1.4f, 1.4f), R(.7f, 1.8f)); float t = simT; simsek = t < .06f ? 1 : t < .12f ? .12f : t < .20f ? .75f : t < .27f ? .18f : t < .36f ? .95f : t < .9f ? .8f * Mathf.Exp(-(t - .36f) * 8) : 0;
            if (gokBek >= 0 && (gokBek -= dt) < 0) { cal("gok", new Vector3(yer.x, 0, yer.z) + simsekYon * 14, gokGuc * (.35f + .65f * disari)); if (disari > .5f) sarsinti = Mathf.Max(sarsinti, .35f * gokGuc); }
        }

        // ================================================================ kepenk
        void KepenkZorla()
        {
            if (zorBek > 0) return; zorBek = .11f; cikisHedef = Mathf.Min(YETER + .01f, Mathf.Max(cikisHedef, cikisKapi) + .019f + Mathf.Min(4, kacDeneme) * .003f); kapiSarsHiz = R(-1.6f, 1.6f); sarsinti = Mathf.Max(sarsinti, .3f); salla = .6f; geriHiz += 2; if (rs.NextDouble() < .55) cal("gicir", kepenk.yer, .55f); cal(rs.NextDouble() < .5 ? "mermi_metal" : "adim_m", kepenk.yer, .35f); if (rs.NextDouble() < .3) efekt("kivilcim", new Vector3(rs.NextDouble() < .5 ? -1.2f : 1.2f, cikisKapi * KANAT, 65.9f), Vector3.back);
            if (rs.NextDouble() < .25) cal("inilti", Yok, .35f);
        }
        void CikisKapisi(float dt)
        {
            // eğik gelen oyuncu kepenge dayanınca köşeye kaymasın
            if ((KepenkBekler || EgilIste) && yer.z > 65.1f && Mathf.Abs(yer.x) > .55f && Mathf.Abs(yer.x) < 1.4f) yer.x = Mathf.MoveTowards(yer.x, Mathf.Sign(yer.x) * .55f, dt * 2.4f);
            zorBek -= dt; bool son = bolum == Bolum.Final || bolum == Bolum.Son; if (son) cikisHedef = .055f; else if (KepenkBekler) cikisHedef = Mathf.Max(SIKISIK, cikisHedef - dt * .010f);
            cikisKapi = Mathf.MoveTowards(cikisKapi, cikisHedef, dt * (son ? 2.2f : cikisHedef < cikisKapi ? .02f : cikisKapi < SIKISIK ? .1f : .35f)); if (!kepenkAcik && bolum == Bolum.Zafer && cikisKapi >= YETER - .001f) { kepenkAcik = true; cal("mekanizma", kepenk.yer, 1); cal("kapi_vur", kepenk.yer, .5f); sarsinti = Mathf.Max(sarsinti, .4f); }
            h.KutuYuk(cikisNo, cikisKapi * KANAT); kepenk.yer.y = Mathf.Clamp(cikisKapi * KANAT, .45f, 1.5f);
            // eğilmeyi bulamayan oyuncu kapıya dayanınca kendiliğinden eğilir; dışarıda kendiliğinden doğrulur
            itSure = EgilIste && yer.z > 65.35f && Mathf.Abs(yer.x) < 1.3f ? itSure + dt : 0; if (itSure > .7f) { egik = true; itSure = 0; } if (bolum == Bolum.Final && egik && yer.z > 66.95f && Bir("dogrul")) egik = false;
        }

        // ================================================================ kaçış
        void KacYeri()
        {   // oyuncunun arkasında, suyun içinde, ondan görünen bir yer
            float en = -99; Vector3 kp = new Vector3(0, 1.5f, 65.3f); kacYer = new Vector3(3.6f, 0, 47); for (float x = -8.4f; x <= 8.5f; x += .6f) for (float z = 41.5f; z <= 56; z += .75f) { Vector3 p = new Vector3(x, 0, z), d = p - yer; d.y = 0; float u = d.magnitude; if (u < 7f || !h.Gecilir(p) || !h.Suda(p)) continue; float s = -Mathf.Abs(z - 50) * .12f - Mathf.Abs(x) * .06f; Vector3 yn = new Vector3(.6f, 1.2f, 0); if (h.Gorur(kp, p + yn)) s += 2; if (h.Gorur(kp, p + new Vector3(-.6f, 1.2f, 0))) s += 2; if (h.Gorur(yer + Vector3.up * 1.6f, p + Vector3.up * 1.6f)) s += 2; if (h.Gorur(yer + Vector3.up * 1.6f, p + Vector3.up * .6f)) s += 1; if (s > en) { en = s; kacYer = p; } }
        }
        void Kacis(float dt)
        {
            float e = kacis; kacis += dt; float t = kacis; bool An(float a) { return e < a && t >= a; }
            if (e <= 0) { cal("sicra_buyuk", new Vector3(devYer.x, h.su, devYer.z), .55f); devVar = false; anaHedef = .34f; cal("salter", new Vector3(0, 6, 40), .8f); korkuEk = .3f; KacYeri(); }   // ceset yok; ışıklar arkadan öne söner
            if (An(.55f)) { anaHedef = .17f; cal("salter", new Vector3(0, 6, 48), 1); } if (An(1.05f)) { anaHedef = 0; gucAna = 0; cal("salter", new Vector3(0, 6, 56), 1); cal("patla", new Vector3(4.6f, 6.5f, 57), .8f); ortamKis = .25f; }
            if (An(1.25f)) efekt("kabarcik", new Vector3(kacYer.x, h.su, kacYer.z), Vector3.up);
            if (An(KALKIS)) { devVar = true; acilHedef = 1; muzikNo = 3; ortamKis = 1; efekt("sudan", new Vector3(kacYer.x, h.su, kacYer.z), Vector3.up); cal("sicra_buyuk", kacYer, 1); cal("vurgu", Yok, .9f); cal("korna", new Vector3(0, 5, 50), .7f); sarsinti = 1; korkuEk = 1; cekirdekHedef = 1.35f; cekirdekGuc = 2.6f; devYer = kacYer; devTers = 0; kacHiz = 0; yuruT = 0; }
            if (!devVar) return; Vector3 d = yer - devYer; d.y = 0; float u = d.magnitude; if (An(2.0f)) { cal("dev_kukre", kacYer + Vector3.up * 2, 1); bulanik = Mathf.Max(bulanik, .35f); }
            if (t < KOS_BAS) { float k = Mathf.Clamp01((t - KALKIS) / .8f); k = 1 - (1 - k) * (1 - k); devYer.y = h.YumusakZemin(devYer.x, devYer.z); devYuk = Mathf.Lerp(-2.6f, 0, k); devYon = Mathf.Atan2(d.x, d.z); devKlip = "kukre"; devT = Mathf.Max(0, t - 2.0f) * 1.45f; if (rs.NextDouble() < .4) efekt("damla", devYer + new Vector3(R(-.4f, .4f), devYuk + R(1, 2.4f), R(-.4f, .4f)), Vector3.zero); return; }
            // dört ayak üstünde kovalar: uzaktayken çok hızlı, yaklaşınca oyuncuya pay bırakır; her yakalanmada biraz yavaşlar
            bool alti = yer.z > 65.72f && egik; kacYavas -= dt; devYuk = 0; float v = alti ? 5 : Mathf.Lerp(1.05f, 6.2f, Mathf.Clamp01((u - 2.6f) / 8)); v *= Mathf.Pow(.84f, kacDeneme); if (kacYavas > 0) v *= .12f; kacHiz = Mathf.MoveTowards(kacHiz, v, dt * (v < kacHiz ? 16 : 9));
            if ((kacYol -= dt) <= 0) { kacYol = .15f; Vector3 h0 = yer; h0.z = Mathf.Min(h0.z, 65.1f); kacHedef = h.SonrakiNokta(devYer, h0); } Vector3 g = kacHedef - devYer; g.y = 0; if (g.magnitude > .05f) { float hy = Mathf.Atan2(g.x, g.z), f = Mathf.Repeat(hy - devYon + Mathf.PI, 2 * Mathf.PI) - Mathf.PI; devYon += Mathf.Clamp(f, -dt * 5, dt * 5); Vector3 once = devYer; if (devYer.z < 64.6f || g.z < 0) devYer += g.normalized * Mathf.Min(g.magnitude, kacHiz * dt); devYer.y = h.YumusakZemin(devYer.x, devYer.z); float git = (devYer - once).magnitude, y0 = yuruT; yuruT += git / 3.3f; if (Mathf.Floor(yuruT * 4) != Mathf.Floor(y0 * 4)) { bool su = h.Suda(devYer); cal(su ? "dev_adim_su" : "dev_adim", devYer, .9f); efekt(su ? "devsu" : "devtoz", new Vector3(devYer.x, su ? h.su : devYer.y, devYer.z), Vector3.up); sarsinti = Mathf.Max(sarsinti, .34f * Mathf.Clamp01(1.2f - u / 11)); } }
            if (kacYavas > 0) { devKlip = "sersem"; devT = .25f; } else { devKlip = "surun"; devT = yuruT; } if (kacSon < 0) { kacSon = R(1.6f, 2.8f); cal(u < 6 ? "kap" : "dev_miril", devYer + Vector3.up, 1); } else kacSon -= dt;
            if (u < 1.55f && !alti) { devKlip = "kap"; devT = .8f; devYon = Mathf.Atan2(d.x, d.z); kacDeneme++; can = 0; cal("kap", Yok, 1); cal("vurus", Yok, 1); cal("vurgu", Yok, 1); sarsinti = 1; bulanik = .8f; yaraIz = 1; muzikNo = 0; Yavas(.6f); Gec(Bolum.Olu); }
        }
        /// <summary>Düşüşün başladığı andan beri geçen süre; kaçışta yakalanınca önce yaratıkla yüz yüze kalınır.</summary>
        public float DusT { get { return kacis >= 0 ? sure - 1.05f : sure; } }
        void KacYakala(float dt)
        {   // tutar ve kendine çevirir; yüzü tam karşında kükrer, sonra yere bırakır
            Vector3 d = devYer - yer; d.y = 0; if (d.sqrMagnitude < .01f) d = Vector3.back; d.Normalize(); if (sure < 1.3f) { float hy = Mathf.Atan2(d.x, d.z), f = Mathf.Repeat(hy - yon + Mathf.PI, 2 * Mathf.PI) - Mathf.PI; yon += Mathf.Clamp(f, -dt * 13, dt * 13); egim = Mathf.MoveTowards(egim, .05f, dt * 4); } if (sure < 1.05f) goz = Mathf.MoveTowards(goz, 1.58f, dt * 4);
            float u = Mathf.Lerp(2.1f, 1.72f, Mathf.Clamp01((sure - .3f) / .7f)); devVar = true; devYer = yer + d * u; devYer.y = yer.y; devYuk = 0; devYon = Mathf.Atan2(-d.x, -d.z); devKlip = "tut"; devT = sure < .3f ? .02f : (sure - .3f) * 1.7f + .3f; cekirdekHedef = 2.4f; if (sure > .3f && Bir("yk")) { cal("korku", Yok, 1); cal("dev_kukre", devYer + Vector3.up * 1.6f, 1); sarsinti = 1; bulanik = .8f; } if (sure > .3f && sure < 1.1f) { sarsinti = Mathf.Max(sarsinti, .6f); bulanik = Mathf.Max(bulanik, .3f); } if (sure > 1.05f && Bir("yd")) { cal("vurus", Yok, 1); sarsinti = 1; }
        }
        void KacistanDevam()
        {
            int n = kacDeneme; KacisSifirla(); oldu.Remove("yk"); oldu.Remove("yd"); kacDeneme = n; Gec(Bolum.Zafer); sure = 8.6f; foreach (var a in new[] { "zisik", "zkapi", "zsik" }) oldu.Add(a); cikisKapi = cikisHedef = SIKISIK; yer = new Vector3(0, 0, 55); for (int i = 0; i < 20 && !h.Gecilir(yer); i++) yer.x = (i % 2 == 0 ? 1 : -1) * (.6f + i * .3f); yer.y = h.Zemin(yer.x, yer.z); yon = Mathf.Atan2(-yer.x, 66 - yer.z); egim = 0; can = 70; yaraIz = 0; egik = false; goz = 1.62f; hizV = itme = Vector3.zero; devVar = false; devYer = new Vector3(0, 0, 47); fenerAcik = true; muzikNo = 0; acilHedef = 0; anaHedef = .5f; cekirdekHedef = 1; doldur = -1; sarjor = 8; yedek = Mathf.Max(yedek, 8); karart = 1; ortamKis = 1; bulanik = camSu = flas = yavasSure = 0; tutulma = -1; elektrik = 0; dev.evre = Evre.Bitti;
        }

        /// <summary>Yalnız deneme için: doğrudan avludan başlar.</summary>
        void DisaridanBasla() { KacistanDevam(); kacis = 4; kepenkAcik = true; cikisKapi = YETER; yer = new Vector3(0, 0, 67.2f); yon = 0; karart = 0; Gec(Bolum.Final); sonT = -1; }

        // ================================================================ dışarısı
        void CikisVur(float g) { kapiSarsHiz = 3.6f * g; cal("kapi_vur", new Vector3(0, 1.3f, 66.1f), g); sarsinti = Mathf.Max(sarsinti, .55f * g); korkuEk = .4f * g; kapiKor = 1; efekt("kapitoz", new Vector3(0, 2.2f, 66.5f), Vector3.forward); }
        void Final(float dt)
        {
            float e = sure - dt; bool An(float a) { return e < a && sure >= a; }
            // kepenk iner; içeriden üç kez vurur, alttan kor ışığı sızar; sonra yalnız yağmur
            if (An(.25f) || e <= 0 && Bir("fkap")) { if (Bir("fk0")) { cal("kepenk_kapan", new Vector3(0, .6f, 66.1f), 1); sarsinti = Mathf.Max(sarsinti, .7f); acilHedef = 0; } } if (An(.9f)) CikisVur(1); if (An(1.55f)) { CikisVur(.85f); cal("dev_kukre", new Vector3(0, 1.4f, 65), .8f); } if (An(2.5f)) CikisVur(1); if (An(1.9f)) Simsek(.9f, .5f, .45f); kapiKor = Mathf.MoveTowards(kapiKor, 0, dt * (sure < 3.2f ? .7f : .45f)); if (An(5.2f)) cal("nefes_al", Yok, .6f);
            if (sonT < 0) { if (sure > 6.5f && yer.z > 73 || sure > 15) { sonT = 0; Simsek(.5f, .2f, .6f); } else return; }
            // fener ölür; ıslak adımlar; şimşekte ileride durur, sonrakinde tam karşında
            e = sonT; sonT += dt; float t = sonT; bool S(float a) { return e < a && t >= a; } Vector3 b = new Vector3(Mathf.Sin(yon), 0, Mathf.Cos(yon)); if (S(1.5f)) cal("fener", Yok, .8f); if (S(2.1f)) cal("adim_s", yer - b * 4, 1); if (S(2.75f)) cal("dev_adim_su", yer - b * 3.4f + Sag * 1.5f, .8f); if (S(3.4f)) cal("dev_miril", yer + Sag * 2 + Vector3.up * 1.6f, 1); if (S(.8f)) ortamKis = 0;
            if (S(4.3f)) { Vector3 n; float u = Mathf.Clamp(h.Isin(yer + Vector3.up, b, 9, out n) - .9f, 2.6f, 7.2f); devYer = yer + b * u; devYer.y = 0; devYuk = devTers = 0; devYon = yon + Mathf.PI; devKlip = "bekle"; devT = 0; devVar = true; cekirdekGuc = cekirdekHedef = .10f; Simsek(1, yon, .5f); simBek = 99; cal("belir", Yok, 1); korkuEk = .8f; sarsinti = Mathf.Max(sarsinti, .4f); } if (devVar && t > 4.95f && t < SONAN) devVar = false; if (S(5.5f)) cal("fener", Yok, .7f); if (S(6.0f)) cal("dev_adim_su", yer + b * 2.6f, 1);
            if (S(SONAN)) { devVar = true; devYer = yer + b * 2.15f; devYer.y = 0; devYon = yon + Mathf.PI; devKlip = "tut"; devT = .02f; cekirdekGuc = cekirdekHedef = .25f; Simsek(1, yon + .4f, .1f); cal("fener", Yok, .8f); egim = .05f; }
            if (t > SONAN && t < SONAN + 1.8f) { float g = t - SONAN; devT = g < .55f ? .02f : (g - .55f) * 1.7f + .3f; egim = Mathf.MoveTowards(egim, .05f, dt); if (g > .55f) { cekirdekHedef = 2.4f; devYer -= b * dt * .40f; if (Bir("fk")) { cal("korku", Yok, 1); cal("kap", Yok, 1); sarsinti = 1; bulanik = .8f; korkuEk = 1; } bulanik = Mathf.Max(bulanik, .35f); sarsinti = Mathf.Max(sarsinti, .7f); } if (g > 1.6f) { karart = 1; devVar = false; if (Bir("fv")) cal("vurus", Yok, 1); } }
            if (t > SONAN + 1.8f) devVar = false; if (t > SONAN + 2.9f && Bir("fn")) cal("dev_miril", Yok, .6f); if (t > SONAN + 4.8f) Gec(Bolum.Son);
        }
    }
}
