using System.Collections.Generic;
using UnityEngine;

namespace Santral
{
    /// <summary>Yönlü sesler, ortam, nefes, kalp ve dövüş aşamasına göre müzik.</summary>
    public class Sesler
    {
        readonly Dictionary<string, AudioClip[]> klip = new Dictionary<string, AudioClip[]>(); readonly List<AudioSource> havuz = new List<AudioSource>(); readonly Transform kok; readonly float[] tiz = new float[22]; float sonKat = 1; int son; readonly Dictionary<string, int> sonCesit = new Dictionary<string, int>();
        /// <summary>Kesintisiz döngü: sıkıştırılmış sesin başındaki ve sonundaki kısa boşluk duyulmasın diye iki kaynak üst üste biner.</summary>
        class Cift
        {
            public AudioSource a, b; public float v; const float BIN = .16f; bool bde;
            public void Git(float hedef, float dt, float hz)
            {
                if (a.clip == null) return; v = Mathf.MoveTowards(v, hedef, dt * hz); if (v <= .001f) { if (a.isPlaying) a.Stop(); if (b.isPlaying) b.Stop(); return; }
                var s = bde ? b : a; var o = bde ? a : b; float son = a.clip.length - .06f; if (!s.isPlaying) { s.time = 0; s.Play(); } if (s.time > son - BIN && !o.isPlaying) { o.time = .05f; o.volume = 0; o.Play(); bde = !bde; var t = s; s = o; o = t; }
                float k = o.isPlaying ? Mathf.Clamp01((s.time - .05f) / BIN) : 1; s.volume = v * Mathf.Sqrt(k); o.volume = v * Mathf.Sqrt(1 - k); if (k >= 1 && o.isPlaying) o.Stop();
            }
        }
        readonly Cift tunel, salon, ugultu, nefes, yorgun, devNefes, baslik, yagmur; readonly Cift[] muzik = new Cift[4]; float kalpBekle, yorgunluk;

        public Sesler(Transform ust)
        {
            kok = new GameObject("Sesler").transform; kok.SetParent(ust, false); foreach (var c in Resources.LoadAll<AudioClip>("Ses")) { string n = c.name; int e = n.Length; while (e > 1 && char.IsDigit(n[e - 1])) e--; string k = n.StartsWith("muzik") ? n : n.Substring(0, e); AudioClip[] v; klip.TryGetValue(k, out v); var y = new AudioClip[(v == null ? 0 : v.Length) + 1]; if (v != null) v.CopyTo(y, 0); y[y.Length - 1] = c; klip[k] = y; }
            for (int i = 0; i < 22; i++) havuz.Add(Kaynak("s" + i)); tunel = Dongu("ortam_tunel"); salon = Dongu("ortam_salon"); ugultu = Dongu("ugultu"); nefes = Dongu("nefes"); yorgun = Dongu("nefes_yorgun"); baslik = Dongu("baslik"); devNefes = Dongu("dev_nefes"); yagmur = Dongu("ortam_yagmur"); Uc(devNefes.a, 2f, 30); Uc(devNefes.b, 2f, 30); for (int i = 1; i < 4; i++) muzik[i] = Dongu("muzik" + i);
        }
        AudioSource Kaynak(string ad) { var g = new GameObject(ad); g.transform.SetParent(kok, false); var s = g.AddComponent<AudioSource>(); s.playOnAwake = false; s.dopplerLevel = 0; return s; }
        static void Uc(AudioSource s, float en, float cok) { s.spatialBlend = 1; s.rolloffMode = AudioRolloffMode.Logarithmic; s.minDistance = en; s.maxDistance = cok * 3; s.spread = 40; }
        Cift Dongu(string ad) { AudioClip[] c; var d = new Cift { a = Kaynak(ad), b = Kaynak(ad + "_2") }; if (klip.TryGetValue(ad, out c)) d.a.clip = d.b.clip = c[0]; else Debug.LogWarning("Ses yok " + ad); d.a.priority = d.b.priority = 0; d.a.volume = d.b.volume = 0; return d; }
        static float Uzaklik(string ad) { return ad == "varil" || ad == "gok" || ad == "kapi_vur" || ad == "cam_vur" || ad.StartsWith("dev_kukre") || ad == "dev_yumruk" || ad == "dev_ol" || ad == "guc_gel" || ad.StartsWith("kepenk") || ad == "korna" || ad == "elektrik" || ad == "patla" ? 9 : ad.StartsWith("dev_") || ad == "sicra_buyuk" || ad == "salter" || ad == "gicir" || ad == "buhar" || ad == "kap" ? 5 : 2.2f; }

        public void Cal(string ad, Vector3 yer, float guc)
        {
            AudioClip[] c; if (!klip.TryGetValue(ad, out c)) { Debug.LogWarning("Ses yok " + ad); return; } int n = Random.Range(0, c.Length), e; if (c.Length > 1 && sonCesit.TryGetValue(ad, out e) && e == n) n = (n + 1) % c.Length; sonCesit[ad] = n;
            AudioSource s = null; for (int i = 0; i < havuz.Count; i++) { son = (son + 1) % havuz.Count; if (!havuz[son].isPlaying) { s = havuz[son]; break; } } if (s == null) { son = (son + 1) % havuz.Count; s = havuz[son]; s.Stop(); }
            bool ic = yer.y < -500; if (ic) { s.spatialBlend = 0; s.transform.localPosition = Vector3.zero; } else { Uc(s, Uzaklik(ad), 60); s.transform.position = yer; } s.clip = c[n]; s.volume = Mathf.Clamp01(guc * Duzey(ad)); tiz[son] = Random.Range(.94f, 1.06f); s.pitch = tiz[son] * sonKat; s.priority = ic || ad.StartsWith("dev_") ? 32 : 128; s.Play();
        }
        static float Duzey(string ad) { return ad.StartsWith("adim") ? .55f : ad == "ates" ? .95f : ad == "kovan" ? .4f : ad == "fener" || ad == "al" ? .5f : ad == "dev_miril" ? .75f : ad == "buhar" ? .6f : 1; }
        static void Git(Cift s, float v, float dt, float hz = 1.2f) { s.Git(v, dt, hz); }

        public void Guncelle(OyunAkil o, float dt, bool basladi)
        {
            if (!basladi) return; bool oyn = o.bolum != Bolum.Baslik && o.bolum != Bolum.Son; float kat = Mathf.Lerp(.5f, 1, o.zamanKat); if (Mathf.Abs(kat - sonKat) > .004f) { sonKat = kat; for (int i = 0; i < havuz.Count; i++) if (havuz[i].isPlaying) havuz[i].pitch = tiz[i] * kat; foreach (var c in new[] { salon, devNefes, nefes, yorgun, muzik[1], muzik[2], muzik[3] }) c.a.pitch = c.b.pitch = .4f + .6f * kat; } float z = o.yer.z; float sal = Mathf.Clamp01((z - 30) / 6) * o.ortamKis, tun = Mathf.Clamp01((34 - z) / 6) * o.ortamKis; sal *= 1 - o.disari; Git(yagmur, oyn && o.cikisKapi > .01f ? Mathf.Lerp(Mathf.Clamp01((z - 52) / 14) * .35f, .85f, o.disari) : 0, dt, 1.6f); Git(baslik, o.bolum == Bolum.Baslik || (o.bolum == Bolum.Son && o.sure > .5f) ? .75f : 0, dt, .5f); Git(tunel, oyn ? tun * .7f : 0, dt); Git(salon, oyn ? sal * .7f : 0, dt); Git(ugultu, oyn ? (z > 24 && z < 33.5f ? .28f * o.gucSabit : sal * .22f * o.AnaGuc) : 0, dt, 3);
            yorgunluk = Mathf.MoveTowards(yorgunluk, o.kosuyor && o.hiz > 2.6f || o.can < 40 ? 1 : 0, dt * (o.kosuyor ? .28f : .16f)); float canli = o.bolum == Bolum.Olu || !oyn ? 0 : 1; Git(yorgun, canli * yorgunluk * .5f, dt); Git(nefes, canli * (1 - yorgunluk) * (o.Dovuste || o.bolum == Bolum.Final || o.Dirildi ? .5f : .28f), dt);
            bool dn = o.devVar && (o.bolum != Bolum.Zafer || o.Dirildi); if (dn) devNefes.a.transform.position = devNefes.b.transform.position = o.devBas; Git(devNefes, dn ? .85f : 0, dt, 2);
            for (int i = 1; i < 4; i++) { float v = o.Muzik == i && oyn ? i == 3 ? .62f : .55f : 0; Git(muzik[i], v, dt, v > 0 ? .8f : .45f); }
            float kr = Mathf.Max(o.can < 50 ? 1 - o.can / 50 * .7f : 0, Mathf.Clamp01((o.korku - .5f) * 2)); if (kr > .04f && canli > 0) { kalpBekle -= dt; if (kalpBekle <= 0) { kalpBekle = Mathf.Lerp(1.0f, .5f, kr); Cal("kalp", OyunAkil.Yok, Mathf.Lerp(.28f, 1f, kr)); } }
        }
    }
}
