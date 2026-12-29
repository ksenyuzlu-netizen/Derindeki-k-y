using System;
using System.Collections.Generic;
using UnityEngine;

namespace Santral
{
    /// <summary>Bir karede oyuncunun istediği şeyler. bakX/bakY derece.</summary>
    public struct Girdi { public float x, y, bakX, bakY; public bool ates, egil, fener, sarjor, kullan, dokun; }
    public enum Bolum { Baslik, Kesif, Salon, Uyanis, Dovus, Zafer, Final, Son, Olu }
    public enum Tur { Tabanca, Mermi, Ilk, Sigorta, Pano, Salter }
    public class Esya { public string ad; public Tur tur; public Vector3 yer; public float yon, bekle, kol; public bool alindi; }
    public struct ElDurus { public Vector3 yer, aci; public float surgu; }

    /// <summary>Oyunun bütün kuralları: oyuncu, silah, eşyalar, akış, ışık, yaratığın görünen duruşu. Unity sahnesinden bağımsızdır, testte aynen çalışır.</summary>
    public class OyunAkil
    {
        // ---- dışarı haber
        public Action<string, Vector3, float> cal = (a, p, g) => { };          // ses: ad, yer (Yok = kafanın içi), güç
        public Action<string, Vector3, Vector3> efekt = (a, p, n) => { };      // görüntü olayı
        public static readonly Vector3 Yok = new Vector3(0, -999, 0);

        public readonly Harita h; public DevAkil dev; readonly Dictionary<string, Vector3> nokta; readonly Dictionary<string, float> noktaYon;
        public Bolum bolum = Bolum.Baslik; public float sure, zaman;            // sure: bölümün içindeki süre
        // ---- oyuncu
        public Vector3 yer; public float yon, egim, goz = 1.62f, can = 100, hiz, adimFaz, salla; public bool egik, kosuyor; Vector3 hizV, itme; public float dokunulmaz, sarsinti, yaraIz, geri, geriHiz, yaraYon;
        public bool silahVar, sigortaVar, fenerAcik = true; public int sarjor, yedek; public float atesBekle, doldur = -1; public const float DoldurSure = 1.6f, AtesAra = .55f; int dolSes; float bosBekle;
        public readonly List<Esya> esyalar = new List<Esya>(); public Esya hedef; public int nisan = -1; // nişandaki bölge
        // ---- dünya
        public float gucSabit = 1, gucAna, gucAcil, carpik, karart = 1, kapi, cikisKapi, fenerGuc = 1; public float[] titre = new float[3]; public int kapiNo; float kapiHedef, cikisHedef; float anaHedef, acilHedef, titreme, elektrik, elektrikOyuncu; int muzikNo; public int Muzik { get { return muzikNo; } } public float ortamKis = 1; public bool SuElektrikli { get { return elektrik > 0; } }
        // ---- yaratığın görünen duruşu
        public bool devVar; public Vector3 devYer; public float devYon, devYuk, devTers, devT, cekirdekGuc = 1; public string devKlip = "bekle"; public Vector3 devCekirdek, devBas; public bool devKemikli; float yuruT; readonly System.Random rs; float pencere = -1, uyanisT; Vector3 uyanisYer; bool uyandi; int final_; readonly HashSet<string> oldu = new HashSet<string>(); float tekrar;

        public OyunAkil(Harita h, Dictionary<string, Vector3> nokta, Dictionary<string, float> noktaYon, int tohum = 11)
        {
            this.h = h; this.nokta = nokta; this.noktaYon = noktaYon; rs = new System.Random(tohum); kapiNo = h.KutuEkle(new Vector3(1.5f, 0, 33f), new Vector3(3.5f, 2.6f, 33.6f)); h.IzgaraKur(DevAkil.Yaricap, 2.4f); Sifirla();
        }
        float R(float a, float b) { return a + (float)rs.NextDouble() * (b - a); }
        public Vector3 Goz { get { return new Vector3(yer.x, h.YumusakZemin(yer.x, yer.z) + goz, yer.z); } }
        public Vector3 Bak { get { return new Vector3(Mathf.Sin(yon) * Mathf.Cos(egim), -Mathf.Sin(egim), Mathf.Cos(yon) * Mathf.Cos(egim)); } }
        public Vector3 Sag { get { return new Vector3(Mathf.Cos(yon), 0, -Mathf.Sin(yon)); } }
        public Vector3 Ust { get { return Vector3.Cross(Bak, Sag); } }
        public bool Dovuste { get { return bolum == Bolum.Uyanis || bolum == Bolum.Dovus; } }

        void Sifirla()
        {
            esyalar.Clear(); foreach (var n in nokta) { Tur t; if (n.Key == "tabanca") t = Tur.Tabanca; else if (n.Key == "sigorta") t = Tur.Sigorta; else if (n.Key == "sigorta_kutu") t = Tur.Pano; else if (n.Key.StartsWith("mermi")) t = Tur.Mermi; else if (n.Key.StartsWith("ilk")) t = Tur.Ilk; else if (n.Key.StartsWith("salter")) t = Tur.Salter; else continue; esyalar.Add(new Esya { ad = n.Key, tur = t, yer = n.Value, yon = noktaYon[n.Key] }); }
            yer = nokta["baslangic"]; yon = 0; egim = 0; can = 100; silahVar = sigortaVar = egik = false; sarjor = yedek = 0; fenerAcik = true; kapi = kapiHedef = 0; cikisKapi = cikisHedef = 0; anaHedef = acilHedef = gucAna = gucAcil = 0; gucSabit = 1; devVar = false; pencere = -1; uyandi = false; final_ = 0; oldu.Clear(); h.KutuAc(kapiNo, false); dev = null; muzikNo = 0; elektrik = 0; carpik = 0; yaraIz = 0; doldur = -1; hizV = itme = Vector3.zero; ortamKis = 1; goz = 1.62f; karart = 1;
        }
        void Gec(Bolum b) { bolum = b; sure = 0; }
        bool Bir(string ad) { return oldu.Add(ad); }

        // ================================================================ ana döngü
        public void Guncelle(float dt, Girdi g)
        {
            zaman += dt; sure += dt; bool oynar = bolum != Bolum.Baslik && bolum != Bolum.Son && bolum != Bolum.Olu && !(bolum == Bolum.Final && sure > 4.5f);
            if (oynar) { Oyuncu(dt, g); Silah(dt, g); Etkilesim(g); } else hiz = 0;
            Akis(dt, g); Isiklar(dt); Kapilar(dt); if (Dovuste || bolum == Bolum.Olu || bolum == Bolum.Zafer) DovusAdim(dt); DevDurus(dt);
            sarsinti = Mathf.Max(0, sarsinti - dt * 1.6f); yaraIz = Mathf.MoveTowards(yaraIz, can >= 100 ? 0 : Mathf.Clamp01(1.05f - can / 78f), dt * .5f); dokunulmaz -= dt; geriHiz += (-geri * 190 - geriHiz * 17) * dt; geri += geriHiz * dt;
        }

        // ================================================================ oyuncu
        void Oyuncu(float dt, Girdi g)
        {
            float yavas = 1; if (devVar && dev != null && dev.Uyanik && silahVar && nisan == 2) yavas = .62f;   // çekirdeğin üstünde bakış ağırlaşır
            yon += g.bakX * yavas * Mathf.Deg2Rad; egim = Mathf.Clamp(egim + g.bakY * yavas * Mathf.Deg2Rad, -1.25f, 1.2f); yon = Mathf.Repeat(yon + Mathf.PI, 2 * Mathf.PI) - Mathf.PI;
            if (g.egil) { egik = !egik; cal("adim_b", yer, .12f); } float hg = egik ? 1.0f : 1.62f; goz = Mathf.MoveTowards(goz, hg, dt * 2.6f);
            Vector3 is_ = Sag * g.x + new Vector3(Mathf.Sin(yon), 0, Mathf.Cos(yon)) * g.y; float m = Mathf.Min(1, is_.magnitude); bool su = h.Suda(yer); kosuyor = m > .92f && g.y > .3f && !egik; if (kosuyor && g.y > .3f) { }
            float v = m < .06f ? 0 : egik ? 1.0f * m : kosuyor ? 3.5f : 2.0f * Mathf.Clamp01(m * 1.15f); if (su) v *= .88f; if (doldur >= 0) v = Mathf.Min(v, 2.3f); if (bolum == Bolum.Final) v *= .55f;
            Vector3 hd = m < .06f ? Vector3.zero : is_ / is_.magnitude * v; hizV = Vector3.MoveTowards(hizV, hd, dt * 13); itme = Vector3.MoveTowards(itme, Vector3.zero, dt * 9); Vector3 once = yer; yer = h.Ilerle(yer, (hizV + itme) * dt, .3f, egik ? 1.1f : 1.7f);
            if (dev != null && dev.Uyanik && dev.yukseklik < 1.5f) { Vector3 u = yer - dev.yer; u.y = 0; if (u.magnitude < 1.05f && u.magnitude > .01f) yer = h.Ilerle(yer, u.normalized * (1.05f - u.magnitude), .3f, 1.7f); }
            Vector3 f = yer - once; f.y = 0; hiz = f.magnitude / Mathf.Max(dt, 1e-4f); float ad = egik ? .62f : kosuyor ? 1.15f : .78f; float eski = adimFaz; adimFaz += f.magnitude / ad; salla = Mathf.MoveTowards(salla, Mathf.Clamp01(hiz / 2.2f), dt * 5);
            if (Mathf.Floor(adimFaz) != Mathf.Floor(eski)) { bool dolap = !su && Mathf.Abs(yer.x) > 7.4f && yer.z > 34 && NearSalter(); float gc = egik ? .22f : kosuyor ? .9f : .5f; cal(su ? "adim_s" : dolap ? "adim_m" : "adim_b", yer, gc); if (su) efekt("adimsu", new Vector3(yer.x, h.su, yer.z), Vector3.up * (kosuyor ? 1f : egik ? .25f : .5f)); }
            if (dev != null) dev.Ses(yer, Gurultu(su));
        }
        bool NearSalter() { foreach (var e in esyalar) if (e.tur == Tur.Salter && Mathf.Abs(e.yer.z - yer.z) < 1.1f) return true; return false; }
        /// <summary>Şu anki hareketin yaratığın duyacağı yarıçapı.</summary>
        public float Gurultu(bool su) { return hiz < .15f ? 1.5f : egik ? (su ? 4 : 2.2f) : hiz > 2.6f ? (su ? 26 : 14) : su ? 11 : 6; }

        public void Vur(float hasar, Vector3 nereden)
        {
            if (dokunulmaz > 0 || can <= 0 || hasar <= 0 || bolum != Bolum.Dovus) return; can -= hasar; dokunulmaz = 1.4f; sarsinti = 1; yaraIz = Mathf.Max(yaraIz, .55f); Vector3 d = yer - nereden; d.y = 0; itme = d.sqrMagnitude > .001f ? d.normalized * (hasar > 20 ? 5f : 3.2f) : Vector3.zero; cal("vurus", Yok, 1); cal("inilti", Yok, .8f); efekt("vuruldu", yer, d);
            Vector3 s = Sag; yaraYon = Vector3.Dot(s, d.normalized); if (can <= 0) { can = 0; Gec(Bolum.Olu); muzikNo = 0; cal("dev_kukre", dev != null ? dev.yer + Vector3.up * 2 : yer, 1); }
        }

        // ================================================================ silah
        void Silah(float dt, Girdi g)
        {
            atesBekle -= dt; bosBekle -= dt; nisan = -1; if (g.fener && bolum != Bolum.Final) { fenerAcik = !fenerAcik; cal("fener", Yok, .7f); } if (!silahVar) return;
            Vector3 vn, yz; float uz; nisan = Nisan(out vn, out yz, out uz);
            // hafif nişan yardımı: çekirdeğe yakın bakarken ateş ederse namlu biraz kayar
            if (g.ates && nisan == 2) { Vector3 d = (devCekirdek - Goz).normalized; float hy = Mathf.Atan2(d.x, d.z), he = -Mathf.Asin(Mathf.Clamp(d.y, -1, 1)); float fy = Mathf.Repeat(hy - yon + Mathf.PI, 2 * Mathf.PI) - Mathf.PI; yon += Mathf.Clamp(fy, -.35f * dt, .35f * dt); egim += Mathf.Clamp(he - egim, -.3f * dt, .3f * dt); }
            if (doldur >= 0)
            {
                doldur += dt; if (dolSes == 1 && doldur > .72f) { dolSes = 2; cal("sarjor_tak", Yok, .7f); } if (dolSes == 2 && doldur > 1.12f) { dolSes = 3; cal("mekanizma", Yok, .7f); }
                if (doldur >= DoldurSure) { int al = Mathf.Min(8 - sarjor, yedek); sarjor += al; yedek -= al; doldur = -1; } return;
            }
            if ((g.sarjor || (g.ates && sarjor == 0 && atesBekle <= 0)) && sarjor < 8 && yedek > 0) { doldur = 0; dolSes = 1; cal("sarjor_cik", Yok, .7f); if (dev != null) dev.Ses(yer, 7); return; }
            if (!g.ates || atesBekle > 0) return; if (sarjor == 0) { if (bosBekle <= 0) { cal("bos", Yok, .6f); bosBekle = .6f; } return; }
            sarjor--; atesBekle = AtesAra; geriHiz += 15; sarsinti = Mathf.Max(sarsinti, .28f); egim -= .010f; yon += R(-.004f, .004f); cal("ates", Yok, 1); cal("kovan", yer + Sag * .7f, .35f); efekt("ates", vn, yz); if (dev != null) dev.Ses(yer, 40);
            if (nisan >= 0 && dev != null)
            {
                Evre e = dev.evre; float d = dev.Vuruldu(nisan); efekt(nisan == 2 ? "cekirdek" : "etvur", vn, -Bak); cal(nisan == 0 ? "mermi_et" : nisan == 2 ? "mermi_metal" : "mermi_metal", vn, 1); if (nisan == 2 && d > 0) { cekirdekGuc = 3.2f; if (rs.NextDouble() < .55) cal("dev_aci", vn, .9f); }
            }
            else { efekt("iz", vn, yz); cal(h.Suda(vn) && vn.y < -.05f ? "sicra" : Mathf.Abs(yz.y) > .5f || rs.NextDouble() < .6 ? "mermi_beton" : "mermi_metal", vn, .8f); }
        }
        static bool Kure(Vector3 o, Vector3 d, Vector3 c, float r, out float t) { Vector3 m = c - o; t = Vector3.Dot(m, d); if (t <= 0) return false; return (m - d * t).sqrMagnitude < r * r; }
        /// <summary>Bakışın vurduğu yer. -1 duvar, 0 gövde, 1 baş, 2 çekirdek.</summary>
        public int Nisan(out Vector3 vn, out Vector3 yuzey, out float uz)
        {
            Vector3 o = Goz, d = Bak; uz = h.Isin(o, d, 60, out yuzey); vn = o + d * uz; if (!devVar || dev == null || !dev.Uyanik) return -1; float t; float u = (devYer + Vector3.up * (devYuk + 1.4f) - o).magnitude, yr = .05f + u * .022f; // ~1.3 derece yardım
            Vector3 on = new Vector3(Mathf.Sin(devYon), 0, Mathf.Cos(devYon)); Vector3 bana = yer - devYer; bana.y = 0; bool yuzu = Vector3.Dot(on, bana.normalized) > .12f || devTers > .5f;
            if (yuzu && Kure(o, d, devCekirdek, .20f + yr, out t) && t < uz + .3f) { vn = o + d * (t - .15f); uz = t; return 2; }
            if (Kure(o, d, devBas, .19f + yr * .6f, out t) && t < uz + .3f) { vn = o + d * (t - .12f); uz = t; return 1; }
            for (int i = 0; i < 6; i++) { Vector3 c = devYer + Vector3.up * (devTers > .5f ? devYuk - i * .38f : devYuk + .35f + i * .38f); if (Kure(o, d, c, .34f + yr * .5f, out t) && t < uz + .3f) { vn = o + d * (t - .25f); uz = t; return 0; } }
            return -1;
        }

        // ================================================================ etkileşim
        void Etkilesim(Girdi g)
        {
            hedef = null; float en = .55f; Vector3 bak = Bak, o = Goz; foreach (var e in esyalar)
            {
                if (e.alindi) continue; if (e.tur == Tur.Pano && !sigortaVar) continue; if (e.tur == Tur.Ilk && can >= 100) continue; if (e.tur == Tur.Salter && (!Dovuste || e.bekle > 0)) continue; Vector3 d = e.yer - o; Vector3 y = d; y.y = 0; float menzil = e.tur == Tur.Salter || e.tur == Tur.Pano ? 2.2f : 1.9f; if (y.magnitude > menzil) continue;
                float a = Vector3.Dot(d.normalized, bak); float puan = a + (1 - y.magnitude / menzil) * .25f; if (y.magnitude < .8f) puan = Mathf.Max(puan, .6f); if (puan > en) { en = puan; hedef = e; }
            }
            if (!g.kullan || hedef == null) return; var s = hedef; hedef = null; switch (s.tur)
            {
                case Tur.Tabanca: s.alindi = true; silahVar = true; sarjor = 8; yedek += 8; cal("mekanizma", Yok, .8f); atesBekle = .8f; break;
                case Tur.Mermi: s.alindi = true; yedek += 8; cal("al", Yok, .8f); break;
                case Tur.Ilk: s.alindi = true; can = Mathf.Min(100, can + 40); cal("al", Yok, .8f); cal("nefes_al", Yok, .6f); break;
                case Tur.Sigorta: s.alindi = true; sigortaVar = true; cal("al", Yok, .8f); pencere = 0; break;
                case Tur.Pano: s.alindi = true; sigortaVar = false; cal("sigorta_tak", s.yer, 1); efekt("kivilcim", s.yer, Vector3.left); tekrar = .9f; anaHedef = 1; break;
                case Tur.Salter: SalterIndir(s); break;
            }
        }
        void SalterIndir(Esya s)
        {
            s.bekle = 12; cal("salter", s.yer, 1); efekt("kivilcim", s.yer, new Vector3(s.yer.x < 0 ? 1 : -1, 0, 0)); if (dev != null) dev.Ses(yer, 20); elektrik = 4.2f; elektrikOyuncu = 0; cal("elektrik", new Vector3(0, h.su, s.yer.z), 1); efekt("elektrik", new Vector3(0, h.su, s.yer.z), Vector3.up); sarsinti = Mathf.Max(sarsinti, .5f);
            if (dev != null) dev.Elektrik();
        }

        // ================================================================ akış
        void Akis(float dt, Girdi g)
        {
            switch (bolum)
            {
                case Bolum.Baslik: karart = Mathf.MoveTowards(karart, .0f, dt * .5f); yer = nokta["baslangic"] + new Vector3(.35f, 0, 3.2f); yon = -.16f + Mathf.Sin(zaman * .21f) * .05f; egim = -.02f + Mathf.Sin(zaman * .33f) * .012f; fenerAcik = false; if (g.dokun && sure > .4f) { Sifirla(); Gec(Bolum.Kesif); cal("kepenk_kapan", yer + new Vector3(0, 1.4f, -1.6f), 1); } break;
                case Bolum.Kesif:
                    karart = Mathf.MoveTowards(karart, 0, dt * (sure < 1.2f ? 0 : .45f)); if (sure > 2.4f && Bir("carpma")) sarsinti = .8f; if (yer.z > 7 && Bir("g1")) cal("gicir", new Vector3(0, 2, 34), .8f); if (yer.z > 12.5f && Bir("t1")) { titreme = 1.4f; cal("patla", new Vector3(0, 2.3f, 18.9f), .5f); efekt("kivilcim", new Vector3(0, 2.3f, 18.9f), Vector3.down); } if (yer.z > 17 && Bir("g2")) cal("dev_miril", new Vector3(1.5f, 2, 40), .9f); if (yer.z > 25.2f && Bir("g3")) cal("dev_adim", new Vector3(4, 0, 46), .7f); if (silahVar && Bir("g4")) cal("tas", new Vector3(-6, 3, 40), .8f);
                    if (pencere >= 0) Pencere(dt); if (anaHedef > 0 && tekrar > 0 && !devVar && pencere > 2) { tekrar -= dt; if (tekrar <= 0) { cal("guc_gel", new Vector3(0, 4, 40), 1); } }
                    if (anaHedef > 0 && tekrar <= 0 && gucAna > .98f && Bir("kapiAc")) { kapiHedef = 1; cal("kepenk_ac", new Vector3(2.5f, 1.3f, 33.3f), 1); } if (yer.z > 34.2f) Gec(Bolum.Salon); break;
                case Bolum.Salon:
                    if ((yer.z > 37.6f && sure > 1.5f) || (yer.z > 35f && sure > 14)) { Gec(Bolum.Uyanis); kapiHedef = 0; cal("kepenk_kapan", new Vector3(2.5f, 1.3f, 33.6f), 1); uyandi = false; UyanisYeri(); } break;
                case Bolum.Uyanis: Uyanis(dt); break;
                case Bolum.Dovus: karart = Mathf.MoveTowards(karart, 0, dt * .8f); MermiKalmadi(dt); break;
                case Bolum.Olu:
                    goz = Mathf.MoveTowards(goz, .28f, dt * 1.5f); karart = Mathf.MoveTowards(karart, sure > 1.1f ? 1 : 0, dt * .8f); if (sure > 3.4f) KapidanDevam(); break;
                case Bolum.Zafer:
                    if (sure > 3.2f && Bir("zisik")) { acilHedef = 0; anaHedef = 1; cal("guc_gel", new Vector3(0, 5, 50), .9f); } if (sure > 6.5f && Bir("zkapi")) { cikisHedef = 1; cal("kepenk_ac", new Vector3(0, 1.4f, 65.6f), 1); } if (sure > 14 && Bir("zg")) cal("gicir", new Vector3(-7, 6, 44), .8f);
                    if (sure > 9 && yer.z > 60.5f && Mathf.Abs(yer.x) < 3.4f && Bir("zyok")) { devVar = false; cal("sicra_buyuk", new Vector3(devYer.x, h.su, devYer.z), .5f); }   // arkada sessizce suya gömülür
                    if (sure > 9 && (yer - nokta["cikis"]).magnitude < 1.9f) { Gec(Bolum.Final); final_ = 0; muzikNo = 0; devVar = false; } break;
                case Bolum.Final: Final(dt); break;
                case Bolum.Son: karart = 1; if (sure > 3 && g.dokun) { Sifirla(); Gec(Bolum.Baslik); } break;
            }
            if (Dovuste || bolum == Bolum.Zafer) foreach (var e in esyalar) if (e.tur == Tur.Salter) { if (e.bekle > 0) { e.bekle -= dt; if (e.bekle <= 0) cal("mekanizma", e.yer, .8f); } e.kol = Mathf.MoveTowards(e.kol, e.bekle > 0 ? 1 : 0, dt * (e.bekle > 0 ? 7 : 1.5f)); }
        }
        void Pencere(float dt)
        {   // sigorta alınınca camın arkasından geçer, ortada durup dinler
            float e = pencere; pencere += dt; if (e < .9f && pencere >= .9f) titreme = 1.1f; const float x0 = -8.2f, dur = -.9f, V = 1.62f; float t1 = 1.2f, t2 = t1 + (dur - x0) / V, t3 = t2 + 3.1f, t4 = t3 + (8.6f - dur) / V; Vector3 p = nokta["dev_pencere0"]; devVar = pencere > t1 && pencere < t4; if (!devVar) return;
            float x; devYuk = 0; devTers = 0; if (pencere < t2) { x = x0 + (pencere - t1) * V; devKlip = "yuru"; devYon = Mathf.PI / 2; yuruT += dt * V / 1.31f; devT = yuruT; } else if (pencere < t3) { x = dur; devKlip = "bekle"; devT = pencere - t2; devYon = Mathf.PI / 2 + Mathf.SmoothStep(0, 1, (pencere - t2) / 1.3f) * 1.45f - Mathf.SmoothStep(0, 1, (pencere - t3 + 1.1f) / 1.1f) * 1.45f; if (Bir("pm") ) cal("dev_miril", new Vector3(x, 2, p.z), 1); } else { x = dur + (pencere - t3) * V; devKlip = "yuru"; devYon = Mathf.PI / 2; yuruT += dt * V / 1.31f; devT = yuruT; }
            devYer = new Vector3(x, 0, 36.6f); float a = (devYer.x + 40) / .98f; if (devKlip == "yuru" && Mathf.Floor(a) != Mathf.Floor(a - V * dt / .98f)) { cal("dev_adim", devYer, .8f); sarsinti = Mathf.Max(sarsinti, .22f); }
        }
        void UyanisYeri()
        {   // sudan, oyuncunun gördüğü tarafta ve uzakta doğrulur
            float en = -9; Vector3 b = new Vector3(Mathf.Sin(yon), 0, Mathf.Cos(yon)); uyanisYer = new Vector3(3.6f, 0, 47); for (float x = -4.2f; x <= 4.3f; x += .7f) for (float z = 41.5f; z <= 56; z += .75f) { Vector3 p = new Vector3(x, 0, z), d = p - yer; d.y = 0; float u = d.magnitude; if (u < 7 || u > 15 || !h.Gecilir(p) || !h.Suda(p) || !h.Gorur(yer + Vector3.up * 1.6f, p + Vector3.up * 1.6f)) continue; float s = Vector3.Dot(d / u, b) - Mathf.Abs(u - 9.5f) * .05f; if (s > en) { en = s; uyanisYer = p; } }
        }
        void Uyanis(float dt)
        {
            float b = tekrarOyun ? 1.2f : 3.6f; if (sure > b - 1.4f && Bir("u1")) { titreme = 1.6f; cal("gicir", uyanisYer, .7f); } if (sure > b - .6f && Bir("u2")) efekt("kabarcik", new Vector3(uyanisYer.x, h.su, uyanisYer.z), Vector3.up);
            if (sure > b && Bir("u3")) { cal("sicra_buyuk", uyanisYer, 1); cal("vurgu", Yok, .9f); efekt("sudan", new Vector3(uyanisYer.x, h.su, uyanisYer.z), Vector3.up); sarsinti = .7f; devVar = true; }
            if (sure > b) { float k = Mathf.Clamp01((sure - b) / 1.7f); k = 1 - (1 - k) * (1 - k); devYer = new Vector3(uyanisYer.x, h.YumusakZemin(uyanisYer.x, uyanisYer.z), uyanisYer.z); devYuk = Mathf.Lerp(-2.75f, 0, k); devTers = 0; Vector3 d = yer - devYer; devYon = Mathf.Atan2(d.x, d.z) + (1 - k) * .5f; devKlip = "bekle"; devT = sure - b; if (k < .95f && rs.NextDouble() < .5) efekt("damla", devYer + new Vector3(R(-.4f, .4f), devYuk + R(1, 2.4f), R(-.4f, .4f)), Vector3.zero); }
            karart = Mathf.MoveTowards(karart, 0, dt * .8f); if (sure > b + 1.75f) { DevKur(); dev.Uyandir(devYer, devYon); Gec(Bolum.Dovus); muzikNo = 1; }
        }
        bool tekrarOyun;
        void DevKur() { dev = new DevAkil(h, rs.Next(1, 9999)); dev.olay = DevOlay; dev.oyuncuyaVur = Vur; }
        void KapidanDevam()
        {
            tekrarOyun = true; yer = nokta["salon_girisi"] + new Vector3(0, 0, .6f); yon = 0; egim = 0; can = 100; yaraIz = 0; egik = false; goz = 1.62f; dev = null; devVar = false; elektrik = 0; sarjor = 8; yedek = Mathf.Max(yedek, 24); doldur = -1; hizV = itme = Vector3.zero; fenerAcik = true; foreach (var e in esyalar) { if (e.tur == Tur.Salter) { e.bekle = 0; e.kol = 0; } if (e.yer.z > 34 && e.tur != Tur.Salter) e.alindi = false; }
            acilHedef = 0; anaHedef = 1; gucAna = 1; gucAcil = 0; kapi = kapiHedef = 0; h.KutuAc(kapiNo, false); oldu.Remove("u1"); oldu.Remove("u2"); oldu.Remove("u3"); Gec(Bolum.Uyanis); UyanisYeri(); karart = 1;
        }
        float bosSure; void MermiKalmadi(float dt)
        {   // mermi tamamen bitince uzaktaki bir kutu yeniden dolar: oyun kilitlenmesin
            if (sarjor + yedek > 0) { bosSure = 0; return; } foreach (var e in esyalar) if (e.tur == Tur.Mermi && !e.alindi && e.yer.z > 34) return; bosSure += dt; if (bosSure < 4) return; bosSure = 0; Esya s = null; float en = 0; foreach (var e in esyalar) if (e.tur == Tur.Mermi && e.yer.z > 34) { float u = (e.yer - yer).magnitude; if (u > en) { en = u; s = e; } } if (s != null) { s.alindi = false; cal("kovan", s.yer, 1); }
        }
        void Final(float dt)
        {
            // ışıklar sıra sıra söner, fener ölür, karanlıkta nefes; fener açılınca tam karşında
            if (final_ == 0 && sure > .3f) { final_ = 1; anaHedef = .55f; gucAna = .55f; cal("salter", new Vector3(0, 6, 40), .6f); cal("patla", new Vector3(-4.6f, 6.5f, 39), .6f); }
            if (final_ == 1 && sure > 1.2f) { final_ = 2; anaHedef = gucAna = .22f; cal("salter", new Vector3(0, 6, 48), .8f); } if (final_ == 2 && sure > 2.0f) { final_ = 3; anaHedef = gucAna = 0; cal("salter", new Vector3(0, 6, 56), 1); ortamKis = 0; } if (final_ == 3 && sure > 2.7f) { final_ = 4; cal("fener", Yok, .8f); gucSabit = 0; }
            if (final_ == 4 && sure > 3.6f) { final_ = 5; cal("dev_miril", Goz - Bak * 1.2f, 1); }
            if (final_ == 5 && sure > 6.3f) { final_ = 6; devVar = true; Vector3 b = new Vector3(Mathf.Sin(yon), 0, Mathf.Cos(yon)); devYer = yer + b * 1.55f; devYer.y = h.YumusakZemin(devYer.x, devYer.z); devYuk = -.35f; devTers = 0; devYon = yon + Mathf.PI; devKlip = "kukre"; cal("fener", Yok, .8f); egim = Mathf.Min(egim, -.12f); }
            if (final_ == 6) { devT = Mathf.Max(0, sure - 6.75f) * 1.9f; Vector3 b = new Vector3(Mathf.Sin(yon), 0, Mathf.Cos(yon)); if (sure > 6.75f) { devYer -= b * dt * .55f; if (Bir("fk")) { cal("korku", Yok, 1); sarsinti = 1; } sarsinti = Mathf.Max(sarsinti, .6f); } if (sure > 7.7f) { final_ = 7; karart = 1; devVar = false; } }
            if (final_ == 7 && sure > 9.6f) Gec(Bolum.Son);
        }

        // ================================================================ dövüş
        void DovusAdim(float dt)
        {
            if (dev == null) return; Evre once = dev.evre; dev.olumsuz = bolum != Bolum.Dovus; dev.Guncelle(dt, yer);
            if (elektrik > 0) { elektrik -= dt; elektrikOyuncu -= dt; if (h.Suda(yer) && elektrikOyuncu <= 0 && bolum == Bolum.Dovus) { elektrikOyuncu = 9; dokunulmaz = 0; Vur(Mathf.Min(30, can - 1), yer); efekt("elektrik", yer, Vector3.up); } }
            if (bolum == Bolum.Dovus && dev.evre == Evre.Oluyor) { muzikNo = 0; Gec(Bolum.Zafer); foreach (var k in new[] { "zisik", "zkapi", "zg", "zyok" }) oldu.Remove(k); }
        }
        void DevOlay(Olay o, Vector3 p)
        {
            switch (o)
            {
                case Olay.Adim: bool tv = p.y > 5; cal(tv ? "dev_tavan" : dev.Suda ? "dev_adim_su" : "dev_adim", p, tv ? 1 : .95f); if (!tv) { sarsinti = Mathf.Max(sarsinti, .38f * Mathf.Clamp01(1.2f - (p - yer).magnitude / 11)); efekt(dev.Suda ? "devsu" : "devtoz", new Vector3(p.x, dev.Suda ? h.su : p.y, p.z), Vector3.up); } else efekt("tavantoz", p, Vector3.down); break;
                case Olay.SavurUyari: case Olay.VurUyari: cal("dev_uyari", p + Vector3.up * 1.8f, 1); cekirdekGuc = Mathf.Max(cekirdekGuc, 1.9f); break;
                case Olay.Darbe: cal("dev_savur", p, 1); efekt("savur", p, dev.On); break;
                case Olay.YerDarbesi: cal("dev_yumruk", p, 1); efekt(h.Suda(p) ? "sudan" : "yumruk", h.Suda(p) ? new Vector3(p.x, h.su, p.z) : p, Vector3.up); sarsinti = Mathf.Max(sarsinti, Mathf.Clamp01(1.3f - (p - yer).magnitude / 9)); break;
                case Olay.Kukreme: cal("dev_kukre", p + Vector3.up * 2.2f, 1); sarsinti = Mathf.Max(sarsinti, .6f); break;
                case Olay.IsikPatla: anaHedef = 0; gucAna = 0; acilHedef = 1; for (int i = 0; i < 3; i++) cal("patla", new Vector3(i % 2 == 0 ? -4.6f : 4.6f, 6.5f, 41 + i * 8), 1); efekt("isikpatla", p, Vector3.down); cal("korna", new Vector3(0, 5, 50), .8f); break;
                case Olay.EvreIki: muzikNo = 2; break;
                case Olay.EvreUc: muzikNo = 3; cal("vurgu", Yok, 1); foreach (var e in esyalar) if (e.tur == Tur.Salter) { e.bekle = Mathf.Min(e.bekle, .5f); efekt("kivilcim", e.yer, new Vector3(e.yer.x < 0 ? 1 : -1, 0, 0)); } break;
                case Olay.TavanaVardi: cal("dev_tavan", p, 1); efekt("tavantoz", p, Vector3.down); break;
                case Olay.TavanUyari: cal("dev_uyari", p + Vector3.up * 9, 1); cal("tas", p + Vector3.up * 8, .8f); efekt("yagmur", p + Vector3.up * 9.5f, Vector3.down); break;
                case Olay.YereIndi: cal("dev_yumruk", p, 1); efekt(h.Suda(p) ? "sudan" : "yumruk", h.Suda(p) ? new Vector3(p.x, h.su, p.z) : p, Vector3.up); sarsinti = Mathf.Max(sarsinti, Mathf.Clamp01(1.4f - (p - yer).magnitude / 10)); break;
                case Olay.Sersemledi: cal("dev_aci", p + Vector3.up * 1.8f, 1); cekirdekGuc = 2.6f; break;
                case Olay.Carpildi: cal("dev_aci", p + Vector3.up * 1.8f, 1); efekt("carpildi", p, Vector3.up); break;
                case Olay.Oldu: cal("dev_ol", p + Vector3.up * 1.5f, 1); break;
                case Olay.Mirilti: cal("dev_miril", p + Vector3.up * (p.y > 5 ? -1 : 1.9f), .8f); break;
            }
        }

        // ================================================================ ışık ve kapı
        void Isiklar(float dt)
        {
            titreme = Mathf.Max(0, titreme - dt); float bozuk = titreme > 0 && Mathf.Sin(zaman * 47) + Mathf.Sin(zaman * 31.7f) > -.2f ? .12f : 1; if (final_ < 4 || bolum != Bolum.Final) gucSabit = bozuk * (.94f + .06f * Mathf.Sin(zaman * 113) * Mathf.Sin(zaman * 7.3f));
            if (anaHedef > gucAna) { if (tekrar <= 0) gucAna = Mathf.MoveTowards(gucAna, anaHedef, dt * (Mathf.Sin(zaman * 39) > .1f ? 1.1f : -.25f)); if (gucAna < 0) gucAna = 0; } else if (bolum != Bolum.Final) gucAna = Mathf.MoveTowards(gucAna, anaHedef, dt * 4); titre[1] = titreme > 0 && bolum != Bolum.Kesif ? bozuk : 1;
            float nabiz = .62f + .38f * Mathf.Sin(zaman * 3.6f); gucAcil = Mathf.MoveTowards(gucAcil, acilHedef * nabiz, dt * 2.2f); carpik = Mathf.MoveTowards(carpik, elektrik > 0 ? 1 : 0, dt * 6); cekirdekGuc = Mathf.MoveTowards(cekirdekGuc, 1, dt * 3.4f);
            float fh = fenerAcik ? 1 : 0; if (bolum == Bolum.Final && final_ >= 4 && final_ < 6) fh = 0; if (bolum == Bolum.Final && final_ < 4 && sure > 2.1f) fh = Mathf.Sin(zaman * 53) > 0 ? .9f : .1f; if (bolum == Bolum.Olu) fh *= Mathf.Sin(zaman * 41) > -.3f ? 1 : .2f; if (Dovuste && dev != null && dev.Uyanik && (dev.yer - yer).magnitude < 4.5f && Mathf.Sin(zaman * 23) * Mathf.Sin(zaman * 5.1f) > .72f) fh *= .35f; fenerGuc = fh > fenerGuc ? Mathf.MoveTowards(fenerGuc, fh, dt * 14) : Mathf.MoveTowards(fenerGuc, fh, dt * 20);
        }
        public float AnaGuc { get { return gucAna * titre[1]; } }
        void Kapilar(float dt)
        {
            kapi = Mathf.MoveTowards(kapi, kapiHedef, dt * (kapiHedef > kapi ? .2f : 1.9f)); h.KutuAc(kapiNo, kapi > .72f); if (kapiHedef < .5f && kapi < .5f && yer.z > 32.4f && yer.z < 34 && Mathf.Abs(yer.x - 2.5f) < 1.3f) yer.z = bolum == Bolum.Kesif ? 32.6f : 34.05f; cikisKapi = Mathf.MoveTowards(cikisKapi, cikisHedef, dt * .2f);
        }

        // ================================================================ yaratığın duruşu
        void DevDurus(float dt)
        {
            if (dev != null && dev.evre != Evre.Uyku && bolum != Bolum.Final && bolum != Bolum.Son && !(bolum == Bolum.Zafer && !devVar))
            {
                devVar = true; devYer = dev.yer; devYon = dev.yon; devYuk = dev.yukseklik; float kz = dev.evre == Evre.Uc ? 1.18f : 1, t = dev.isSure; devTers = Mathf.MoveTowards(devTers, dev.isi == Is.Tavanda || (dev.isi == Is.Zipla && t > 1.05f) ? 1 : 0, dt * 5.5f);
                switch (dev.isi)
                {
                    case Is.Ara: case Is.Yuru: case Is.Kos: if (dev.hiz < .12f) { devKlip = "bekle"; devT = zaman; } else { bool k = dev.isi == Is.Kos; devKlip = k ? "kos" : "yuru"; yuruT += dt * dev.hiz / (k ? 5.2f : 1.31f); devT = yuruT; } break;
                    case Is.Savur: devKlip = "savur"; devT = t * kz; break; case Is.Vur: devKlip = "vur"; devT = t * kz; break; case Is.Kukre: devKlip = "kukre"; devT = t; break; case Is.Sersem: devKlip = "sersem"; devT = t; break; case Is.Zipla: devKlip = "zipla"; devT = t; break;
                    case Is.Tavanda: devKlip = "tavan"; yuruT += dt * Mathf.Max(.35f, dev.hiz / 2.2f); devT = yuruT; break; case Is.Dusuyor: devKlip = "dus"; devT = Mathf.Max(0, t - .62f); break; case Is.Carpil: devKlip = "carpil"; devT = t; break; case Is.Ol: devKlip = "ol"; devT = t; break; default: devKlip = "bekle"; devT = zaman; break;
                }
            }
            if (!devVar || devKemikli) return; Vector3 on = new Vector3(Mathf.Sin(devYon), 0, Mathf.Cos(devYon)); float yn = devTers > .5f ? -1 : 1, tb = devTers > .5f ? devYuk + .75f : devYuk; devCekirdek = devYer + Vector3.up * (tb + yn * 1.72f) + on * .32f; devBas = devYer + Vector3.up * (tb + yn * 2.42f) + on * .42f;
        }

        // ================================================================ eldeki eşyaların duruşu (kamera uzayı)
        public ElDurus Tabanca()
        {
            float s = Mathf.Sin(adimFaz * Mathf.PI) * salla, c = Mathf.Abs(Mathf.Cos(adimFaz * Mathf.PI)) * salla, kos = kosuyor ? salla : 0; var e = new ElDurus { yer = new Vector3(.105f + s * .009f, -.125f - c * .009f + Mathf.Sin(zaman * 1.3f) * .0018f - kos * .03f, .30f), aci = new Vector3(kos * 14 + Mathf.Sin(zaman * 1.1f) * .3f, -1.5f - kos * 16 + s * .8f, s * 1.2f) };
            e.yer.z -= geri * .055f; e.yer.y += geri * .012f; e.aci.x -= geri * 9.5f; e.surgu = Mathf.Clamp01((atesBekle - (AtesAra - .09f)) * 14) + (sarjor == 0 && doldur < 0 ? .85f : 0);
            if (doldur >= 0) { float k = Mathf.SmoothStep(0, 1, doldur / .3f) * (1 - Mathf.SmoothStep(0, 1, (doldur - 1.25f) / .33f)); e.yer += new Vector3(-.015f, -.055f, -.03f) * k; e.aci += new Vector3(-22, 14, 24) * k; float v = Mathf.Max(0, 1 - Mathf.Abs(doldur - .74f) * 9); e.yer.y += v * .014f; e.surgu = doldur < 1.12f ? (sarjor == 0 ? .85f : 0) : Mathf.Clamp01((1.26f - doldur) * 8); }
            if (silahAl < 1) { e.yer.y -= (1 - silahAl) * .25f; e.aci.x += (1 - silahAl) * 40; } e.surgu = Mathf.Clamp01(e.surgu); return e;
        }
        float silahAl { get { return Mathf.Clamp01(1 - (atesBekle - .1f) / .7f + (atesBekle < .56f ? 1 : 0)); } }
        public ElDurus Fener()
        {
            float s = Mathf.Sin(adimFaz * Mathf.PI + .5f) * salla, c = Mathf.Abs(Mathf.Cos(adimFaz * Mathf.PI + .3f)) * salla; float d = doldur >= 0 ? Mathf.SmoothStep(0, 1, doldur / .3f) * (1 - Mathf.SmoothStep(0, 1, (doldur - 1.1f) / .35f)) : 0; return new ElDurus { yer = new Vector3(-.185f - s * .008f + d * .05f, -.265f - c * .010f + Mathf.Sin(zaman * 1.17f + 1) * .002f - (fenerAcik ? 0 : .10f) - d * .02f, .30f), aci = new Vector3(-2 + d * 10 + (fenerAcik ? 0 : 22), 3 + s * 1.1f + d * 16, 5) };
        }
    }
}
