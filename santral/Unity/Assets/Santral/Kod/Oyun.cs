using System;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

namespace Santral
{
    /// <summary>Boş sahnede kendini kurar ve kuralları (OyunAkil) görüntü, ses ve dokunuşa bağlar.</summary>
    public class Oyun : MonoBehaviour
    {
        class EsyaG { public Esya e; public Transform t, kol; public Material[] m; public int no; }
        public OyunAkil o; Dunya d; Parcaciklar p; Goruntu g; DevGorunum dv; Sesler ses; Disari ds; Kumanda k; Arayuz ar; Transform elSag, elSol, surgu, panjur, salKam; readonly List<EsyaG> esya = new List<EsyaG>(); Material[] elMal; Material fenerCam; readonly Vector4[] ortam = new Vector4[6], elOrtam = new Vector4[6]; bool basladi, hazir; float namluIsik, kivIsik, tozBek, sicraIsik; Vector3 kivYer; string hata, ariza; float kivBek; Vector3 sars; int kareNo; static Oyun ben; const float EL = 1.1887f; Vector3 fYer, fYon; float sekUz = 4, alisma = 1; Vector3 fSal = Vector3.forward, fHiz; float patIsik, atesSure, alevBek; Vector3 patYer; readonly List<Transform> varil = new List<Transform>(); readonly List<GameObject> varilIz = new List<GameObject>(); Material varilMal;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Basla() { if (ben != null) return; var g = new GameObject("Oyun"); DontDestroyOnLoad(g); ben = g.AddComponent<Oyun>(); }

        IEnumerator Start()
        {
            useGUILayout = false; Application.logMessageReceived += (m, iz, tur) => { if (tur == LogType.Exception && ariza == null) ariza = m; }; Application.targetFrameRate = -1; QualitySettings.vSyncCount = 1; Input.multiTouchEnabled = true; Input.simulateMouseWithTouches = false; Screen.sleepTimeout = SleepTimeout.NeverSleep; QualitySettings.shadows = ShadowQuality.Disable; QualitySettings.pixelLightCount = 0; QualitySettings.skinWeights = SkinWeights.FourBones; RenderSettings.fog = false; RenderSettings.ambientLight = Color.black; Shader.globalMaximumLOD = 600;
            foreach (var c in FindObjectsByType<Camera>(FindObjectsSortMode.None)) Destroy(c.gameObject); yield return null; bool guclu = SystemInfo.graphicsMemorySize == 0 || SystemInfo.graphicsMemorySize > 700; var adim = new Action[] { () => d = new Dunya(guclu), () => p = new Parcaciklar(d), () => { dv = new DevGorunum(d); dv.Hazirla(); }, () => ds = new Disari(d), Kur, () => { g = Goruntu.Kur(transform, 1); gameObject.AddComponent<AudioListener>(); ses = new Sesler(transform); k = new Kumanda(); ar = new Arayuz(d); hazir = true; } };
            foreach (var a in adim) { try { a(); } catch (Exception e) { hata = e.ToString(); Debug.LogException(e); yield break; } yield return null; }
            Resources.UnloadUnusedAssets(); GC.Collect();
        }

        void Kur()
        {
            o = new OyunAkil(d.harita, d.nokta, d.noktaYon, Environment.TickCount & 0xffff); { string ad = Application.absoluteURL ?? ""; o.dene = ad.EndsWith("#oda") ? "oda" : ad.EndsWith("#salon") ? "salon" : ad.EndsWith("#yara") ? "yara" : ad.EndsWith("#final") ? "final" : ad.EndsWith("#disari") ? "disari" : null; } o.cal = (a, q, s) => { if (ses != null) ses.Cal(a, q, s); }; o.efekt = Efekt; p.damla = q => { if (UnityEngine.Random.value < .3f) d.Halka(q, .25f); };
            Material E(string dk, Vector4 r, Vector4 a) => d.Mal("Canli", dk, r, a); var bir = Vector4.one; var doku = new Vector4(1, 1, 1, 0);
            var me = E("el", bir, new Vector4(1, 0, 1, 0)); var mt = E("tabanca", bir, doku); var mf = E("fener", bir, doku); fenerCam = E("", new Vector4(.1f, .1f, .1f, 1), new Vector4(.2f, 0, 0, 0)); elMal = new[] { me, mt, mf, fenerCam }; foreach (var m in elMal) m.SetFloat("_El", EL);
            salKam = new GameObject("Eller").transform; salKam.SetParent(d.kok, false); elSag = El("el_sag", new[] { me }, salKam); El("tabanca", new[] { mt }, elSag); surgu = El("surgu", new[] { mt }, elSag); elSol = El("el_sol", new[] { me }, salKam); El("fener", new[] { mf, fenerCam }, elSol);
            var agT = Okuyucu.Model("Model/tabanca", true); var agM = Okuyucu.Model("Model/mermi", true); var agI = Okuyucu.Model("Model/ilkyardim", true); var agS = Okuyucu.Model("Model/sigorta", true); var agL = Okuyucu.Model("Model/salter", true); var agK = Okuyucu.Model("Model/kol", true);
            EsyaKur(agT, agM, agI, agS, agL, agK); var pm = new[] { E("rollershutter_door", new Vector4(.38f, .36f, .33f, 1), doku) }; panjur = d.Nesne("OdaKapi", Okuyucu.Model("Model/panjur", true), pm, d.kok).transform; d.Ortam(new Vector3(2.5f, 1.3f, 32.8f), ortam); pm[0].SetVectorArray("_Ortam", ortam); panjurMal = pm[0]; var vm = Okuyucu.Model("Model/varil", true); varilMal = E("barrel_01_explosive", new Vector4(.56f, .50f, .48f, 1), new Vector4(1.25f, .55f, 1, 0)); foreach (var v in o.variller) { var t = d.Nesne("Varil", vm, new[] { varilMal }, d.kok).transform; t.position = v.yer; t.rotation = Quaternion.Euler(0, v.yon, 0); varil.Add(t); var iz = d.YerIzi(v.yer, 3.4f, 14, v.yon); iz.SetActive(false); varilIz.Add(iz); } d.Ortam(new Vector3(6.4f, .6f, 49), ortam); varilMal.SetVectorArray("_Ortam", ortam);
        }
        Material panjurMal; Action yenile;
        void EsyaKur(Mesh agT, Mesh agM, Mesh agI, Mesh agS, Mesh agL, Mesh agK)
        {
            yenile = () =>
            {
                foreach (var x in esya) if (x.t != null) { Destroy(x.t.gameObject); foreach (var m in x.m) Destroy(m); } esya.Clear(); var doku = new Vector4(1, 1, 1, 0); foreach (var e in o.esyalar)
                {
                    if (e.tur == Tur.Pano) continue; Mesh a; Material[] m; Quaternion q = Quaternion.Euler(0, e.yon, 0); switch (e.tur) { case Tur.Tabanca: a = agT; m = new[] { d.Mal("Canli", "tabanca", Vector4.one, doku) }; q = Quaternion.Euler(0, 40, 90); break; case Tur.Mermi: a = agM; m = new[] { d.Mal("Canli", "mermi", Vector4.one, doku) }; q = Quaternion.Euler(0, (e.yer.x * 73) % 90, 0); break; case Tur.Ilk: a = agI; m = new[] { d.Mal("Canli", "ilkyardim", Vector4.one, doku) }; q = Quaternion.Euler(0, (e.yer.z * 41) % 60, 0); break; case Tur.Sigorta: a = agS; m = new[] { d.Mal("Canli", "", new Vector4(.55f, .52f, .45f, 1), new Vector4(.35f, 0, 0, 0)), d.Mal("Canli", "", new Vector4(.6f, .3f, .13f, 1), new Vector4(.35f, 1, 0, 0)) }; q = Quaternion.Euler(0, 30, 90); break; default: a = agL; m = new[] { d.Mal("Canli", "metal_plate_02", new Vector4(.9f, .9f, .85f, 1), doku) }; break; }
                    var n = d.Nesne(e.ad, a, m, d.kok).transform; n.position = e.yer; n.rotation = q; var y = new EsyaG { e = e, t = n, m = m }; if (e.tur == Tur.Salter) { var km = new[] { d.Mal("Canli", "metal_plate_02", Vector4.one, doku), d.Mal("Canli", "", new Vector4(.42f, .02f, .012f, 1), new Vector4(.45f, 0, 0, 0)) }; y.kol = d.Nesne("kol", agK, km, n).transform; y.kol.localPosition = new Vector3(0, 0, .05f); y.m = new[] { m[0], km[0], km[1] }; }
                    esya.Add(y); EsyaIsik(y);
                }
            }; yenile();
        }
        Vector3 FenerYonu(Transform kam, float dt)
        {   // fener elde durur: başı biraz geriden izler, el titrer; korkunca titreme artar
            Vector3 he = (kam.forward + kam.right * .018f + kam.up * .012f).normalized; float s = Mathf.Min(dt, .033f); fHiz += ((he - fSal) * 210 - fHiz * 21) * s; fSal += fHiz * s; if ((fSal - he).sqrMagnitude > .09f || !(fSal.sqrMagnitude > .1f)) { fSal = he + Vector3.ClampMagnitude(fSal - he, .3f); if (!(fSal.sqrMagnitude > .1f)) { fSal = he; fHiz = Vector3.zero; } }
            float z = o.zaman, k = .0035f + .011f * o.korku; return (fSal + kam.right * ((Mathf.Sin(z * 1.7f) + .5f * Mathf.Sin(z * 9.1f)) * k) + kam.up * ((Mathf.Sin(z * 2.3f + 1) + .5f * Mathf.Sin(z * 11.7f)) * k)).normalized;
        }
        void EsyaIsik(EsyaG x) { d.Ortam(x.t.position + Vector3.up * .15f, ortam); foreach (var m in x.m) m.SetVectorArray("_Ortam", ortam); }
        Transform El(string ad, Material[] m, Transform ust) { return d.Nesne(ad, Okuyucu.Model("Model/" + ad, true), m, ust, Dunya.KatEl).transform; }
        Bolum onceki = Bolum.Son;

        void Update()
        {
            if (!hazir) return; float ms = Time.unscaledDeltaTime * 1000, dt = Mathf.Min(Time.unscaledDeltaTime, .1f); g.Olc(ms); bool oyn = o.bolum != Bolum.Baslik && o.bolum != Bolum.Son && o.bolum != Bolum.Olu; k.acik[0] = k.acik[2] = o.silahVar && oyn; k.acik[1] = o.hedef != null && oyn; k.acik[3] = k.acik[4] = oyn; var gi = k.Oku(dt, oyn); if (gi.dokun) basladi = true;
            int n = Mathf.Max(1, Mathf.CeilToInt(dt / .034f)); for (int i = 0; i < n; i++) { o.Guncelle(dt / n, gi); gi.bakX = gi.bakY = 0; gi.kullan = gi.sarjor = gi.egil = gi.fener = gi.dokun = false; if (o.bolum != onceki) { if (o.bolum == Bolum.Kesif) yenile(); onceki = o.bolum; } }
            Kare(dt);
        }

        void Kare(float dt)
        {
            kareNo++; var kam = g.dunyaKam.transform; float s = o.sarsinti; s = s * s * 2.6f + s * .35f; float z = o.zaman; sars = new Vector3(Mathf.PerlinNoise(z * 17, 1) - .5f, Mathf.PerlinNoise(2, z * 19) - .5f, Mathf.PerlinNoise(z * 15, 7) - .5f) * s * 2; float adc = Mathf.Abs(Mathf.Cos(o.adimFaz * Mathf.PI)), ads = Mathf.Sin(o.adimFaz * Mathf.PI); float ol = o.bolum == Bolum.Olu ? Mathf.Clamp01(o.DusT * .8f) : 0;
            kam.position = o.Goz + Vector3.up * (-.032f * adc * o.salla + Mathf.Sin(z * 1.4f) * .004f) + o.Sag * (ads * .014f * o.salla); kam.rotation = Quaternion.Euler(o.egim * Mathf.Rad2Deg + sars.x - o.geri * .9f, o.yon * Mathf.Rad2Deg + sars.y, sars.z * 1.3f - ads * .35f * o.salla - o.yatik * 1.3f - o.savX * .8f + (o.tutulma >= 0 ? Mathf.Sin(z * 6.5f) * 3.2f + o.kapDarbe * 2.5f : 0) + ol * ol * 58 + Mathf.Clamp(o.dokunulmaz - .9f, 0, .5f) * 9 * (o.yaraYon > 0 ? -1 : 1));
            float fv = 58 + (o.kosuyor ? 3 * o.salla : 0) - (o.tutulma >= 0 ? 4 : 0) + o.bulanik * 7 - o.korku * 1.5f; g.dunyaKam.fieldOfView = Mathf.Lerp(g.dunyaKam.fieldOfView, fv, 1 - Mathf.Exp(-dt * 9));
            // dünya ışıkları
            d.gucSabit = o.gucSabit * 2; d.gucAna = o.AnaGuc; d.gucAcil = o.gucAcil * 1.8f; d.carpik = o.carpik; dv.Guncelle(o, d, dt); panjur.localPosition = new Vector3(2.5f + o.kapiSars * .15f, o.kapi * 2.5f, 33.35f + o.kapiSars); panjur.localRotation = Quaternion.Euler(o.kapiSars * 40, 0, o.kapiSars * 6); for (int i = 0; i < varil.Count; i++) { bool pt = o.variller[i].patladi; if (varil[i].gameObject.activeSelf == pt) varil[i].gameObject.SetActive(!pt); if (varilIz[i].activeSelf != pt) varilIz[i].SetActive(pt); } ds.Guncelle(o, kam); if (kareNo % 20 == 0) { d.Ortam(new Vector3(2.5f, 1.3f, 32.8f), ortam); panjurMal.SetVectorArray("_Ortam", ortam); d.Ortam(new Vector3(6.4f, .6f, 49), ortam); varilMal.SetVectorArray("_Ortam", ortam); }
            bool tun = o.yer.z < 33.5f && o.kapi < .02f && o.bolum != Bolum.Baslik || o.yer.z < 40; foreach (var t in d.tunel) if (t.activeSelf != tun) t.SetActive(tun);
            for (int i = 0; i < esya.Count; i++) { var e = esya[i]; bool gr = !e.e.alindi; if (e.t.gameObject.activeSelf != gr) e.t.gameObject.SetActive(gr); if (e.kol != null) e.kol.localRotation = Quaternion.Euler(-20 + e.e.kol * 150, 0, 0); if (gr && i == kareNo % Mathf.Max(1, esya.Count)) EsyaIsik(e); }
            // eller
            bool elGor = o.bolum != Bolum.Baslik && o.bolum != Bolum.Son; if (salKam.gameObject.activeSelf != elGor) salKam.gameObject.SetActive(elGor); salKam.position = kam.position; salKam.rotation = kam.rotation; var ta = o.Tabanca(); var fe = o.Fener(); if (elSag.gameObject.activeSelf != o.silahVar) elSag.gameObject.SetActive(o.silahVar); elSag.localPosition = ta.yer; elSag.localRotation = Quaternion.Euler(ta.aci); surgu.localPosition = new Vector3(0, 0, -.026f * ta.surgu); elSol.localPosition = fe.yer; elSol.localRotation = Quaternion.Euler(fe.aci);
            float fg = o.bolum == Bolum.Baslik ? 0 : 52 * o.fenerGuc; d.Ortam(kam.position, elOrtam); float ek = .12f + .88f * fg / 52, nam = namluIsik > 0 ? 3.5f : 0; float[] kt = { 1, .7f, 1.3f, .35f, 1.1f, .6f }; for (int i = 0; i < 6; i++) elOrtam[i] = elOrtam[i] * .8f + new Vector4(.045f, .042f, .037f, 0) * (kt[i] * ek) + new Vector4(.5f, .28f, .1f, 0) * (nam * kt[i] * .35f); foreach (var m in elMal) m.SetVectorArray("_Ortam", elOrtam); fenerCam.SetVector("_Isima", new Vector4(5, 4.6f, 3.9f, 0) * o.fenerGuc);
            Shader.SetGlobalFloat("_SParcaIsik", Mathf.Clamp01(.85f * o.fenerGuc + .3f * o.gucSabit * (1 - o.disari) + (kam.position.z > 33 ? (1 - o.disari) * (.7f * o.AnaGuc + .6f * o.gucAcil) + o.disari * (.22f + o.simsek) : 0) + (namluIsik > 0 ? 1 : 0) + (patIsik > 0 ? .5f * patIsik : 0)));   // toz ve buhar karanlikta kendi kendine parlamasin
            fYer = kam.position - kam.right * .26f - kam.up * .20f + kam.forward * .46f; fYon = FenerYonu(kam, dt); if (h_(kam.position, fYer)) fYer = kam.position + kam.forward * .12f;
            // fenerin çarptığı yüzeyden odaya geri seken ışık
            { Vector3 sn, sy = kam.position, tv = kam.forward; float su = Mathf.Min(14, d.harita.Isin(sy, tv, 14, out sn)); if (tv.y > .01f && o.disari < .5f) su = Mathf.Min(su, ((kam.position.z < 24 ? 3.1f : kam.position.z < 33.3f ? 3.5f : 11) - sy.y) / tv.y); sekUz = Mathf.Lerp(sekUz, su, 1 - Mathf.Exp(-dt * 11)); float sk = fg * .0246f * (sekUz * sekUz + .8f) / (.45f * sekUz * sekUz + 5.5f); 
              { float u2 = sekUz * sekUz, ay = .10f + .62f * (fg / 52) * 10 / (.45f * u2 + 5.5f + 9 / (u2 + .8f)) + (o.disari > .5f ? .055f + .5f * o.simsek : kam.position.z > 33.3f ? .15f * o.AnaGuc : .04f * o.gucSabit), he = .61f * Mathf.Pow(ay, -.4f); alisma = Mathf.Lerp(alisma, he, 1 - Mathf.Exp(-dt * (he < alisma ? 3.4f : .75f))); g.poz = 4.8f * alisma; }   // göz ışığa çabuk, karanlığa yavaş alışır
              d.sekYer = sy + tv * Mathf.Max(.2f, sekUz - .45f); d.sekRenk = new Vector3(1, .9f, .74f) * sk; }
            // hareketli ışıklar: çekirdek, namlu, kıvılcım, elektrikli su
            NoktaIsik(0, o.devVar ? o.devCekirdek + new Vector3(Mathf.Sin(o.devYon), 0, Mathf.Cos(o.devYon)) * .28f : Vector3.zero, 6.5f, o.devVar ? new Vector3(.75f, .24f, .045f) * dv.Cg : Vector3.zero); namluIsik -= dt; bool yuz = o.tutulma >= 0 || o.bolum == Bolum.Final && o.devVar && o.sonT > OyunAkil.SONAN || o.bolum == Bolum.Olu && o.kacis >= 0; if (namluIsik > 0 || !yuz) NoktaIsik(1, NamluYer(), 13, namluIsik > 0 ? new Vector3(17, 9.5f, 4.2f) : Vector3.zero); else NoktaIsik(1, kam.position + kam.right * .42f - kam.up * .22f + kam.forward * .1f, 5, new Vector3(1.5f, 1.35f, 1.1f) * (.25f + .75f * o.fenerGuc)); kivIsik = Mathf.Max(0, kivIsik - dt * 4); patIsik = Mathf.Max(0, patIsik - dt * 1.9f); atesSure -= dt; bool alev = patIsik > 0 || atesSure > 0; if (alev && !(kivIsik > .2f && patIsik < .2f)) { float tt = .72f + .5f * (Mathf.PerlinNoise(z * 9, 4) - .3f); NoktaIsik(2, patYer + Vector3.up * (.7f + .2f * tt), 15, new Vector3(30, 14, 4.5f) * (patIsik * patIsik * 1.6f + .055f * Mathf.Clamp01(atesSure * .35f) * tt)); } else if (ds.lambaIsik.x > 0 && kivIsik < .2f && kam.position.z > 60) NoktaIsik(2, ds.Lamba, 13, ds.lambaIsik); else NoktaIsik(2, kivYer, 7, new Vector3(4, 6, 10) * (kivIsik * (Mathf.Sin(z * 90) > 0 ? 1 : .4f)));
            if (atesSure > 0 && (alevBek -= dt) <= 0) { alevBek = .07f; p.Alev(patYer + new Vector3(UnityEngine.Random.Range(-.4f, .4f), -.35f, UnityEngine.Random.Range(-.4f, .4f)), .34f * Mathf.Clamp01(atesSure * .4f + .2f), 1); if (UnityEngine.Random.value < .3f) p.Duman(patYer + Vector3.up * .5f, Vector3.up * .9f, 1, .6f, 2.6f, new Color(.018f, .015f, .013f, .22f)); } if (o.kapiKor > 0) NoktaIsik(3, new Vector3(Mathf.Sin(z * 5) * .5f, .12f, 66.45f), 5, new Vector3(5, 1.35f, .2f) * (o.kapiKor * (.7f + .3f * Mathf.Sin(z * 31)))); else NoktaIsik(3, new Vector3(Mathf.Sin(z * 13) * 4, .5f, Mathf.Clamp(o.yer.z + Mathf.Sin(z * 7) * 6, 41, 59)), 16, new Vector3(3, 7, 14) * (o.carpik * (Mathf.PerlinNoise(z * 23, 3) > .4f ? 1.5f : .3f)));
            // son aşamada hazır şalterler kendini kıvılcımla belli eder
            kivBek -= dt; if (o.dev != null && o.dev.evre == Evre.Uc && kivBek <= 0) { kivBek = UnityEngine.Random.Range(.35f, .9f); var l = o.esyalar.FindAll(e => e.tur == Tur.Salter && e.bekle <= 0); if (l.Count > 0) { var e = l[UnityEngine.Random.Range(0, l.Count)]; Efekt("kivilcim", e.yer, new Vector3(e.yer.x < 0 ? 1 : -1, .3f, 0)); if (UnityEngine.Random.value < .4f) ses.Cal("kivil", e.yer, .7f); } }
            tozBek -= dt; if (tozBek <= 0 && fg > 1) { tozBek = .05f; p.Toz(kam.position, kam.forward); } p.fYer = fYer; p.fYon = fYon; p.fGuc = fg; if (o.carpik > .5f && o.devVar && o.dev != null && o.dev.isi == Is.Carpil && UnityEngine.Random.value < dt * 30) p.Kivilcim(o.devYer + Vector3.up * UnityEngine.Random.Range(.4f, 2.4f), Vector3.up, 5, 4, true); p.Guncelle(dt, kam);
            d.huzmeli = g.Huzmeli; d.ince = g.Ince; d.devAyak = new Vector4(o.devYer.x, o.devYer.y, o.devYer.z, o.devVar ? .72f * Mathf.Clamp01(1 - Mathf.Abs(o.devYuk) / 2) : 0); d.cekirdekYer = new Vector4(o.devCekirdek.x, o.devCekirdek.y, o.devCekirdek.z, o.devVar ? dv.Cg : 0); g.bulanik = o.bulanik; g.korku = o.korku; g.camSu = o.camSu; g.flas = o.flas;
            d.Ciz(g.dunyaKam, dt, fYer, fYon, kam.up, fg, new Bounds(o.devYer, Vector3.one * 4), o.devVar); g.dunyaKam.backgroundColor = Color.black; g.karart = o.karart; g.yara = o.yaraIz; g.zaman = z; float ac = Mathf.Clamp01(o.gucAcil); g.ton = Vector4.Lerp(new Vector4(1.02f, 1, .97f, .88f), new Vector4(1.05f, .97f, .94f, .94f), ac); g.ton = Vector4.Lerp(g.ton, new Vector4(.95f, 1, 1.06f, .90f), o.disari); if (o.can < 30 && o.bolum != Bolum.Zafer) g.ton.w *= .7f; ses.Guncelle(o, dt, basladi); AudioListener.volume = basladi ? 1 : 0; transform.position = kam.position; transform.rotation = kam.rotation;
        }
        bool h_(Vector3 a, Vector3 b) { return !d.harita.Gorur(a, b); }
        /// <summary>Namlunun ekranda göründüğü yer (el ayrı görüş açısıyla çizildiği için düzeltilir).</summary>
        Vector3 NamluYer() { Vector3 q = salKam.InverseTransformPoint(elSag.TransformPoint(new Vector3(0, .062f, .19f))); return salKam.TransformPoint(new Vector3(q.x * EL, q.y * EL, q.z)); }
        void NoktaIsik(int i, Vector3 y, float menzil, Vector3 r) { d.isikYer[i] = new Vector4(y.x, y.y, y.z, 1f / (menzil * menzil)); d.isikRenk[i] = new Vector4(r.x, r.y, r.z, 0); }
        public static Vector3 Ekran(Vector3 w) { var c = ben.g.dunyaKam; Vector3 v = c.WorldToViewportPoint(w); return new Vector3(v.x * Screen.width, v.y * Screen.height, v.z); }

        void Efekt(string ad, Vector3 y, Vector3 n)
        {
            if (p == null) return; switch (ad)
            {
                case "ates": namluIsik = .055f; p.Namlu(NamluYer(), g.dunyaKam.transform.forward); break;
                case "iz": if (d.harita.Suda(y) && y.y < -.05f) { p.Sicra(y, .7f, 14); d.Halka(y, .8f); } else p.Iz(y, n); break;
                case "etvur": p.Sivi(y, n, 9); p.Kivilcim(y, n, 5, 3); break;
                case "cekirdek": p.Kivilcim(y, n, 26, 6); p.Sivi(y, n, 6); kivYer = y; break;
                case "kivilcim": p.Kivilcim(y, n, 18, 3.6f); kivYer = y + n * .3f; kivIsik = 1; break;
                case "adimsu": d.Halka(y, n.y); p.Sicra(y, .35f * n.y + .15f, 5); break;
                case "devsu": d.Halka(y, 1.6f); p.Sicra(y, 1f, 16); break;
                case "devtoz": p.Duman(y + Vector3.up * .06f, Vector3.up * .25f, 4, .4f, 1.3f, new Color(.03f, .028f, .025f, .13f)); break;
                case "tozdok": p.Yagmur(y, .45f, 14); p.Duman(y, Vector3.down * .5f, 3, .5f, 2.2f, new Color(.016f, .015f, .013f, .10f)); break;
                case "buharaz": p.Duman(y, n * 1.6f, 3, .42f, 1.3f, new Color(.022f, .023f, .025f, .06f)); break;
                case "tavantoz": p.Yagmur(new Vector3(y.x, 10.4f, y.z), .6f, 10); break;
                case "yagmur": p.Yagmur(new Vector3(y.x, 10.4f, y.z), 1.1f, 46); p.Kivilcim(new Vector3(y.x, 10.2f, y.z), Vector3.down, 14, 2); break;
                case "yumruk": p.Catlak(y, 1.1f); p.Duman(y + Vector3.up * .1f, Vector3.up * .7f, 12, .7f, 1.9f, new Color(.05f, .046f, .04f, .22f)); p.Yagmur(new Vector3(y.x, .9f, y.z), .9f, 16); break;
                case "sudan": p.Buhar(y + Vector3.up * .1f, Vector3.up * .55f); d.Halka(y, 2.6f); d.Halka(y + Vector3.right * .5f, 1.8f); p.Sicra(y, 1.9f, 60); break;
                case "kabarcik": d.Halka(y, 1.4f); p.Sicra(y, .5f, 14); break;
                case "damla": p.Sicra(new Vector3(y.x, 0, y.z), .3f, 2); break;
                case "nefes": p.Nefes(y, n, 1); break;
                case "varil": p.Patlama(y); patYer = y; patIsik = 1; atesSure = 9; for (int i = 0; i < 5; i++) d.Halka(y + new Vector3(UnityEngine.Random.Range(-2.5f, 2.5f), 0, UnityEngine.Random.Range(-2.5f, 2.5f)), 1.6f); break;
                case "buhar": p.Buhar(y, n); break;
                case "kapitoz": p.Duman(y, n * .5f + Vector3.down * .4f, 7, .5f, 1.8f, new Color(.05f, .046f, .04f, .2f)); p.Yagmur(y, .8f, 14); break;
                case "camvur": p.Kivilcim(y, n, 34, 5); p.Duman(y, n * 1.2f, 9, .5f, 1.6f, new Color(.05f, .046f, .04f, .24f)); p.Yagmur(new Vector3(y.x, 3.0f, y.z), 1.5f, 24); break;
                case "savur": p.Duman(y, n * 1.5f, 2, .5f, .5f, new Color(.02f, .02f, .02f, .05f)); break;
                case "elektrik": kivYer = y + Vector3.up * .4f; kivIsik = 1; for (int i = 0; i < 9; i++) p.Kivilcim(new Vector3(UnityEngine.Random.Range(-5f, 5f), d.harita.su + .03f, UnityEngine.Random.Range(41f, 59f)), Vector3.up, 6, 3, true); break;
                case "carpildi": p.Kivilcim(y + Vector3.up * 1.4f, Vector3.up, 40, 6, true); break;
                case "isikpatla": for (int i = 0; i < 8; i++) { var q = new Vector3(i % 2 == 0 ? -4.6f : 4.6f, 6.3f, 39.2f + (i / 2) * 8.1f); p.Kivilcim(q, Vector3.down, 16, 3.5f); } break;
            }
        }

        void OnGUI()
        {
            if (Event.current.type != EventType.Repaint) return; if (hata != null) { GUI.Label(new Rect(20, 20, Screen.width - 40, Screen.height - 40), hata); return; }
            if (hazir) ar.Ciz(o, k, Time.unscaledDeltaTime); if (ariza != null) GUI.Label(new Rect(20, 4, Screen.width - 40, 60), ariza); // yalnızca arıza olursa: ekran görüntüsünden bulunabilsin
        }
    }
}
