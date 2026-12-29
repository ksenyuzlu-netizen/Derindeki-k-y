using System;
using UnityEngine;

namespace Santral
{
    public enum Evre { Uyku, Giris, Bir, IkiyeGecis, Iki, UceGecis, Uc, Oluyor, Bitti }
    public enum Is { Bekle, Ara, Yuru, Kos, Savur, Vur, Kukre, Sersem, Zipla, Tavanda, Dusuyor, Carpil, Ol, Kap, Tut }
    public enum Olay { Adim, SavurUyari, VurUyari, Darbe, YerDarbesi, Kukreme, IsikPatla, TavanaVardi, TavanUyari, YereIndi, Sersemledi, Carpildi, Oldu, EvreIki, EvreUc, Mirilti, KapUyari, Yakaladi, Birakti, Patladi }

    /// <summary>Yaratığın aklı. Gözü yok: yalnızca titreşimi duyar. Zaman ve oyuncu dışarıdan verilir, çizim bilmez.</summary>
    public class DevAkil
    {
        // ---- denge
        public const float CanTam = 100, CekirdekHasar = 3.9f, BasHasar = 1.4f, GovdeHasar = .6f, EvreIkiCan = 62, EvreUcCan = 30, ElektrikHasar = 15;
        public const float SavurVurus = .95f, SavurSure = 1.93f, VurVurus = 1.30f, VurSure = 2.63f, KukreSure = 2.83f, SersemSure = 1.53f, ZiplaSure = 1.23f, DususAnim = 1.63f, OlSure = 4.23f, CarpilSure = 4.2f, KapVurus = .90f, KapSure = 1.93f, TutTam = 3.4f;
        public const float SavurMenzil = 3.0f, VurMenzil = 3.7f, KapMenzil = 2.75f, TutAra = 1.95f, Yaricap = .8f, TavanY = 10.2f;
        public const float HafifDarbe = 15, AgirDarbe = 30, TutDarbe = 28, VarilHasar = 11;

        public Vector3 yer; public float yon; public float can = CanTam; public Evre evre = Evre.Uyku; public Is isi = Is.Bekle; public float isSure; public float hiz; public float yukseklik;
        public Vector3 duyulan; public float kesinlik; public bool surunur; public bool olumsuz; // olumsuz: testte ve sinematikte oyuncuya vurmaz
        public Action<Olay, Vector3> olay = (o, p) => { }; public Action<float, Vector3> oyuncuyaVur = (h, p) => { };
        readonly Harita h; readonly System.Random rs; float sonrakiSaldiri, aramaSure, yolSure, adimBirikim, mirilti, yerdeKal, sersemBekle, tavanSure, atilma, kapBekle = 6; bool vurdu, uyardi; Vector3 yolNokta, aramaNokta, dususYer; Is sonSaldiri; float birikenHasar, nefes, duran;

        public DevAkil(Harita h, int tohum = 7) { this.h = h; rs = new System.Random(tohum); }
        float R(float a, float b) { return a + (float)rs.NextDouble() * (b - a); }
        public Vector3 On { get { return new Vector3(Mathf.Sin(yon), 0, Mathf.Cos(yon)); } }
        public bool Tavanda { get { return isi == Is.Tavanda; } }
        public bool Suda { get { return yukseklik < .3f && h.Suda(yer); } }
        public bool Uyanik { get { return evre != Evre.Uyku && evre != Evre.Bitti && evre != Evre.Oluyor; } }

        void Gec(Is i) { isi = i; isSure = 0; vurdu = uyardi = false; hiz = 0; }
        public void Uyandir(Vector3 p, float y) { yer = p; yon = y; yer.y = h.YumusakZemin(p.x, p.z); evre = Evre.Giris; Gec(Is.Kukre); olay(Olay.Kukreme, yer); }

        /// <summary>Titreşim. siddet: metre olarak duyulma yarıçapı.</summary>
        public void Ses(Vector3 p, float siddet)
        {
            if (!Uyanik) return; Vector3 d = p - yer; d.y = 0; float u = d.magnitude; if (isi == Is.Tavanda) siddet *= .8f; if (u > siddet) return;
            float k = Mathf.Clamp01(1.15f - u / siddet * .6f); if (k + .05f < kesinlik * .55f) return;
            float sapma = (1 - k) * 2.2f; duyulan = p + new Vector3(R(-sapma, sapma), 0, R(-sapma, sapma)); kesinlik = Mathf.Max(kesinlik, k);
        }

        /// <summary>bolge: 0 gövde, 1 baş, 2 çekirdek. Verilen hasar döner.</summary>
        public float Vuruldu(int bolge)
        {
            if (!Uyanik || evre == Evre.Giris || evre == Evre.IkiyeGecis || evre == Evre.UceGecis) return 0;
            float d = bolge == 2 ? CekirdekHasar : bolge == 1 ? BasHasar : GovdeHasar; if (isi == Is.Sersem || isi == Is.Dusuyor) d *= 1.25f;
            if (evre == Evre.Uc) { d *= .12f; can = Mathf.Max(can - d, 1); }
            else can -= d;
            birikenHasar += bolge == 2 ? CekirdekHasar : d;
            if (evre == Evre.Bir && can <= EvreIkiCan) { can = EvreIkiCan; evre = Evre.IkiyeGecis; Gec(Is.Kukre); olay(Olay.Kukreme, yer); return d; }
            if (evre == Evre.Iki && can <= EvreUcCan && isi != Is.Tavanda && isi != Is.Zipla) { can = EvreUcCan; evre = Evre.UceGecis; Gec(Is.Kukre); olay(Olay.Kukreme, yer); return d; }
            if (birikenHasar >= 11 && sersemBekle <= 0 && isi != Is.Tavanda && isi != Is.Zipla && isi != Is.Dusuyor && isi != Is.Carpil && isi != Is.Tut) { birikenHasar = 0; sersemBekle = 6f; Gec(Is.Sersem); olay(Olay.Sersemledi, yer); }
            return d;
        }

        /// <summary>Şalter indirildi. Yaratık sudaysa çarpılır.</summary>
        public bool Elektrik()
        {
            if (!Uyanik || !Suda || evre == Evre.Giris || evre == Evre.IkiyeGecis || evre == Evre.UceGecis) return false; Gec(Is.Carpil); olay(Olay.Carpildi, yer);
            can -= ElektrikHasar; if (evre != Evre.Uc) can = Mathf.Max(can, evre == Evre.Bir ? EvreIkiCan + 1 : EvreUcCan + 1); return true;
        }

        /// <summary>Yanında varil patladı.</summary>
        public bool Patlama(float hasar)
        {
            if (!Uyanik || evre == Evre.Giris || evre == Evre.IkiyeGecis || evre == Evre.UceGecis || isi == Is.Tavanda || isi == Is.Zipla || isi == Is.Dusuyor || isi == Is.Carpil) return false;
            can = evre == Evre.Uc ? Mathf.Max(1, can - hasar * .4f) : Mathf.Max(can - hasar, evre == Evre.Bir ? EvreIkiCan + 1 : EvreUcCan + 1); birikenHasar = 0; sersemBekle = 5; Gec(Is.Sersem); olay(Olay.Patladi, yer); return true;
        }
        /// <summary>Oyuncu pençeden kurtuldu: yaratık sendeler.</summary>
        public void Kurtul() { if (isi != Is.Tut) return; birikenHasar = 0; sersemBekle = 4; kapBekle = R(15, 22); Gec(Is.Sersem); olay(Olay.Birakti, yer); }

        void Don(Vector3 hedef, float hizi, float dt)
        {
            Vector3 d = hedef - yer; if (d.x * d.x + d.z * d.z < .01f) return; float a = Mathf.Atan2(d.x, d.z), f = Mathf.Repeat(a - yon + Mathf.PI, 2 * Mathf.PI) - Mathf.PI; yon += Mathf.Clamp(f, -hizi * dt, hizi * dt);
        }
        void Yuruyus(Vector3 hedef, float v, float donus, float dt)
        {
            yolSure -= dt; if (yolSure <= 0) { yolSure = .25f; yolNokta = h.SonrakiNokta(yer, hedef); }
            Vector3 d = yolNokta - yer; d.y = 0; bool vardi = d.sqrMagnitude < .16f; Don(vardi ? hedef : yolNokta, donus, dt); float hiza = Mathf.Clamp01(Vector3.Dot(On, d.normalized) * 1.4f - .3f); hiz = Mathf.MoveTowards(hiz, vardi ? 0 : v * hiza, dt * v * 2.2f); Vector3 kay = vardi ? Vector3.ClampMagnitude(d, v * .5f * dt) : Vector3.zero;
            Vector3 once = yer; yer = h.Coz(yer + On * (hiz * dt) + kay, Yaricap, 2.4f); yer.y = h.YumusakZemin(yer.x, yer.z);
            float adim = v > 2.4f ? 1.35f : .98f; adimBirikim += (new Vector3(yer.x - once.x, 0, yer.z - once.z)).magnitude; if (adimBirikim > adim) { adimBirikim -= adim; olay(Olay.Adim, yer); }
            // ulaşamadığı yere dayanıp kalmasın: orayı dinlenmiş sayıp aramaya döner
            if (hiz < v * .25f || (yer - once).magnitude < v * dt * .2f) duran += dt; else duran = Mathf.Max(0, duran - dt * 2); if (duran > 1.1f) { duran = 0; kesinlik = 0; aramaSure = 0; }
        }
        void Darbe(Vector3 oyuncu, float menzil, float yari, float hasar)
        {
            Vector3 d = oyuncu - yer; d.y = 0; float u = d.magnitude; if (olumsuz || u > menzil) return; if (u > .9f && Vector3.Dot(On, d / u) < Mathf.Cos(yari * Mathf.Deg2Rad)) return;
            if (!h.Gorur(yer + Vector3.up * 1.4f, oyuncu + Vector3.up * 1.2f)) return; oyuncuyaVur(hasar, yer); nefes = 1.6f;
        }
        bool SaldiriSec(Vector3 oyuncu)
        {
            // duyduğu yere saldırır; oyuncu sessizce kaçtıysa boşa vurur
            Vector3 d = duyulan - yer; d.y = 0; float u = d.magnitude; if (sonrakiSaldiri > 0 || kesinlik < .12f) return false; float aci = u < .5f ? 1 : Vector3.Dot(On, d / u);
            if (kapBekle <= 0 && u < KapMenzil - .25f && aci > .8f && (evre != Evre.Bir || can < 84) && yukseklik < .1f && rs.NextDouble() < .8) { kapBekle = R(12, 18); Gec(Is.Kap); sonSaldiri = isi; olay(Olay.KapUyari, yer); return true; }
            if (u < VurMenzil - .4f && aci > .75f) { bool agir = u > 2.1f ? rs.NextDouble() < .55 : rs.NextDouble() < .25; if (agir && sonSaldiri == Is.Vur && rs.NextDouble() < .6) agir = false; if (!agir && u > SavurMenzil - .2f) agir = true; Gec(agir ? Is.Vur : Is.Savur); sonSaldiri = isi; olay(agir ? Olay.VurUyari : Olay.SavurUyari, yer); return true; }
            return false;
        }
        /// <summary>Boşa giden vuruştan sonra yaratık bir an soluklanır; oyuncunun kaçma penceresi.</summary>
        public float Soluk { get { return Mathf.Max(0, sonrakiSaldiri); } }
        void Tavana() { Gec(Is.Zipla); }

        public void Guncelle(float dt, Vector3 oyuncu)
        {
            if (evre == Evre.Uyku || evre == Evre.Bitti) return; isSure += dt; sonrakiSaldiri -= dt; if (nefes > 0) { nefes -= dt; if (sonrakiSaldiri < nefes) sonrakiSaldiri = nefes; } sersemBekle -= dt; if (isi != Is.Tut) kapBekle -= dt; kesinlik = Mathf.Max(0, kesinlik - dt * .16f); birikenHasar = Mathf.Max(0, birikenHasar - dt * 1.2f);
            mirilti -= dt; if (mirilti <= 0 && Uyanik) { mirilti = R(3.5f, 7f); olay(Olay.Mirilti, yer + Vector3.up * yukseklik); }
            float kiz = evre == Evre.Uc ? 1.18f : 1f;
            switch (isi)
            {
                case Is.Kukre:
                    if (evre != Evre.Giris) Don(oyuncu, 1.2f, dt); if (isSure < KukreSure) break;
                    if (evre == Evre.Giris) { evre = Evre.Bir; duyulan = oyuncu; kesinlik = .8f; Gec(Is.Yuru); sonrakiSaldiri = 1; }
                    else if (evre == Evre.IkiyeGecis) { evre = Evre.Iki; olay(Olay.IsikPatla, yer); olay(Olay.EvreIki, yer); Tavana(); }
                    else if (evre == Evre.UceGecis) { evre = Evre.Uc; kapBekle = 0; atilma = 7; olay(Olay.EvreUc, yer); duyulan = oyuncu; kesinlik = 1; Gec(Is.Kos); surunur = true; }
                    else Gec(Is.Yuru);
                    break;
                case Is.Bekle: case Is.Ara: case Is.Yuru: case Is.Kos:
                    if (evre == Evre.Iki) { yerdeKal -= dt; if (yerdeKal <= 0 && can > EvreUcCan) { Tavana(); break; } }
                    if (evre == Evre.Iki && can <= EvreUcCan) { can = EvreUcCan; evre = Evre.UceGecis; Gec(Is.Kukre); olay(Olay.Kukreme, yer); break; }
                    if (atilma > 0)
                    {   // son aşamanın açılışı: dört ayak üstünde doğrudan oyuncuya atılır ve yakalamaya çalışır
                        atilma -= dt; Vector3 ad = oyuncu - yer; ad.y = 0; if (ad.magnitude < KapMenzil - .1f && Vector3.Dot(On, ad.normalized) > .6f && !olumsuz) { atilma = 0; kapBekle = R(14, 20); duyulan = oyuncu; Gec(Is.Kap); isSure = .5f; sonSaldiri = isi; olay(Olay.KapUyari, yer); break; }
                        if (isi != Is.Kos) { Gec(Is.Kos); surunur = true; } Yuruyus(oyuncu, 4.3f, 4.2f, dt); break;
                    }
                    if (SaldiriSec(oyuncu)) break; Vector3 dd = duyulan - yer; dd.y = 0;
                    if (kesinlik > .05f && dd.magnitude > 1.1f)
                    {
                        bool kos = evre == Evre.Uc ? dd.magnitude > 2.6f : kesinlik > .85f && dd.magnitude > 6f && evre == Evre.Iki; if ((isi == Is.Kos) != kos || isi == Is.Bekle || isi == Is.Ara) { isi = kos ? Is.Kos : Is.Yuru; isSure = 0; surunur = kos && evre == Evre.Uc && rs.NextDouble() < .65; }
                        Yuruyus(duyulan, (evre == Evre.Uc && sonrakiSaldiri > .6f ? .45f : 1f) * (kos ? 2.9f : evre == Evre.Bir ? 1.65f : 1.85f), kos ? 2.6f : 2.0f, dt); aramaSure = R(1.2f, 2.2f);
                    }
                    else
                    {   // izi kaybetti: durup dinler, sonra çevreyi arar
                        aramaSure -= dt; if (isi != Is.Ara && isi != Is.Bekle) { isi = Is.Bekle; isSure = 0; hiz = 0; aramaSure = R(1.4f, 2.6f); }
                        if (aramaSure <= 0) { if (isi == Is.Bekle) { isi = Is.Ara; isSure = 0; aramaSure = R(4f, 6f); Vector3 m = Vector3.Lerp(duyulan, oyuncu, evre == Evre.Uc ? .8f : .45f); for (int i = 0; i < 12; i++) { aramaNokta = m + new Vector3(R(-5, 5), 0, R(-5, 5)); if (h.Gecilir(aramaNokta)) break; } yolSure = 0; } else { isi = Is.Bekle; isSure = 0; hiz = 0; aramaSure = R(.9f, 1.8f); } }
                        if (isi == Is.Ara) { Yuruyus(aramaNokta, 1.5f, 1.8f, dt); if ((new Vector3(aramaNokta.x - yer.x, 0, aramaNokta.z - yer.z)).magnitude < .8f) aramaSure = 0; }
                    }
                    break;
                case Is.Savur:
                    if (isSure * kiz < SavurVurus * .75f) Don(duyulan, 2.4f, dt); if (!vurdu && isSure * kiz >= SavurVurus) { vurdu = true; olay(Olay.Darbe, yer + On * 1.6f + Vector3.up * 1.3f); Darbe(oyuncu, SavurMenzil, 75, HafifDarbe); }
                    if (isSure * kiz >= SavurSure) { Gec(Is.Yuru); sonrakiSaldiri = evre == Evre.Uc ? 1.7f : R(1.1f, 1.9f); }
                    break;
                case Is.Vur:
                    if (isSure * kiz < VurVurus * .8f) Don(duyulan, 2f, dt); if (!vurdu && isSure * kiz >= VurVurus) { vurdu = true; olay(Olay.YerDarbesi, yer + On * 1.9f); Darbe(oyuncu, VurMenzil, 42, AgirDarbe); }
                    if (isSure * kiz >= VurSure) { Gec(Is.Yuru); sonrakiSaldiri = evre == Evre.Uc ? 1.9f : R(1.3f, 2.1f); }
                    break;
                case Is.Kap:
                    if (isSure * kiz < KapVurus * .82f) Don(duyulan, 2.6f, dt); if (isSure * kiz > .58f && isSure * kiz < KapVurus && (new Vector3(oyuncu.x - yer.x, 0, oyuncu.z - yer.z)).magnitude > 1.9f) { yer = h.Coz(yer + On * (2.4f * dt), Yaricap, 2.4f); yer.y = h.YumusakZemin(yer.x, yer.z); } if (!vurdu && isSure * kiz >= KapVurus)
                    {
                        vurdu = true; Vector3 kd = oyuncu - yer; kd.y = 0; float ku = kd.magnitude; bool tuttu = !olumsuz && ku < KapMenzil && (ku < .9f || Vector3.Dot(On, kd / ku) > .5f) && h.Gorur(yer + Vector3.up * 1.4f, oyuncu + Vector3.up * 1.2f); olay(Olay.Darbe, yer + On * 1.7f + Vector3.up * 1.3f);
                        if (tuttu) { Gec(Is.Tut); olay(Olay.Yakaladi, yer); break; }
                    }
                    if (isSure * kiz >= KapSure) { Gec(Is.Yuru); sonrakiSaldiri = R(1.8f, 2.4f); }
                    break;
                case Is.Tut:
                    Don(oyuncu, 5f, dt); { Vector3 kd = oyuncu - yer; kd.y = 0; if (kd.magnitude < TutAra - .05f) { yer = h.Coz(yer - On * (1.6f * dt), Yaricap, 2.4f); yer.y = h.YumusakZemin(yer.x, yer.z); } }
                    if (olumsuz) { Gec(Is.Yuru); sonrakiSaldiri = 2; } else if (isSure >= TutTam) { kapBekle = R(16, 24); Gec(Is.Yuru); sonrakiSaldiri = 2.2f; olay(Olay.Birakti, yer); oyuncuyaVur(TutDarbe, yer); nefes = 2.6f; }
                    break;
                case Is.Sersem: if (isSure >= SersemSure) { if (evre == Evre.Iki) yerdeKal = Mathf.Max(yerdeKal, 2.5f); Gec(Is.Yuru); sonrakiSaldiri = .6f; } break;
                case Is.Carpil:
                    if (isSure < CarpilSure) break;
                    if (evre == Evre.Uc && can <= .01f) { evre = Evre.Oluyor; Gec(Is.Ol); olay(Olay.Oldu, yer); }
                    else if (evre == Evre.Iki) { yerdeKal = 5; Gec(Is.Sersem); } else Gec(Is.Sersem);
                    break;
                case Is.Zipla:
                    float zt = Mathf.Clamp01((isSure - .82f) / (ZiplaSure - .82f)); yukseklik = TavanY * zt * zt; if (isSure >= ZiplaSure) { Gec(Is.Tavanda); yukseklik = TavanY; tavanSure = R(6f, 9f); yer.y = 0; olay(Olay.TavanaVardi, yer + Vector3.up * TavanY); }
                    break;
                case Is.Tavanda:
                    tavanSure -= dt; Vector3 hd = kesinlik > .05f ? duyulan : oyuncu + new Vector3(Mathf.Sin(isSure * .7f) * 4.5f, 0, Mathf.Cos(isSure * .9f) * 4.5f); Vector3 td = hd - yer; td.y = 0; if (!uyardi)
                    {
                        Don(hd, 3f, dt); hiz = Mathf.MoveTowards(hiz, td.magnitude > .6f ? 3.4f : 0, dt * 6); yer += td.normalized * Mathf.Min(hiz * dt, td.magnitude); yer.x = Mathf.Clamp(yer.x, -8.2f, 8.2f); yer.z = Mathf.Clamp(yer.z, 35f, 64f); adimBirikim += hiz * dt; if (adimBirikim > 1.1f) { adimBirikim = 0; olay(Olay.Adim, yer + Vector3.up * TavanY); }
                        if (tavanSure <= 0 && (td.magnitude < 1.2f || tavanSure < -5)) { uyardi = true; dususYer = InisYeri(yer); isSure = 0; olay(Olay.TavanUyari, dususYer); }
                    }
                    else { hiz = 0; yer = Vector3.MoveTowards(yer, dususYer, dt * 1.5f); if (isSure > 1.25f) { yer = dususYer; Gec(Is.Dusuyor); } }
                    break;
                case Is.Dusuyor:
                    const float DUS = .62f; if (isSure < DUS) { float t = isSure / DUS; yukseklik = TavanY * (1 - t * t); }
                    else { yukseklik = 0; yer.y = h.YumusakZemin(yer.x, yer.z); if (!vurdu) { vurdu = true; olay(Olay.YereIndi, yer); Vector3 u = oyuncu - yer; u.y = 0; if (!olumsuz && u.magnitude < 2.6f) oyuncuyaVur(u.magnitude < 1.5f ? AgirDarbe : HafifDarbe, yer); } if (isSure > DUS + DususAnim + .5f) { yerdeKal = R(8f, 11f); kapBekle = Mathf.Min(kapBekle, 1.5f); duyulan = oyuncu; kesinlik = .7f; sonrakiSaldiri = .4f; Gec(Is.Yuru); } }
                    break;
                case Is.Ol: if (isSure >= OlSure + 1.2f) evre = Evre.Bitti; break;
            }
        }
        Vector3 InisYeri(Vector3 p) { if (h.Gecilir(p)) return p; for (float r = .4f; r < 5; r += .4f) for (int i = 0; i < 16; i++) { Vector3 q = p + new Vector3(Mathf.Sin(i * .3927f) * r, 0, Mathf.Cos(i * .3927f) * r); if (h.Gecilir(q)) return q; } return p; }
    }
}
