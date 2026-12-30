using System; using System.IO; using System.Linq; using System.Text; using System.Collections.Generic; using System.Globalization; using System.Text.RegularExpressions; using UnityEngine; using Santral;
/// Bir robot oyuncu, gerçek oyun kurallarını baştan sona yalnızca oyuncunun verebildiği girdilerle oynar.
static class Bastan
{
    static int hata = 0; static void Bekle(bool k, string ad) { if (!k) hata++; Console.WriteLine((k ? "tamam " : "HATA  ") + ad); }
    static float[] Sayi(string j, string ad) { int i = j.IndexOf("\"" + ad + "\""); int s = j.IndexOf('[', i), d = 0, e = s; do { if (j[e] == '[') d++; if (j[e] == ']') d--; e++; } while (d > 0); return Regex.Matches(j.Substring(s, e - s), @"-?\d+(\.\d+)?(e-?\d+)?").Select(m => float.Parse(m.Value, CultureInfo.InvariantCulture)).ToArray(); }
    static HaritaVeri V; static Dictionary<string, Vector3> N = new Dictionary<string, Vector3>(); static Dictionary<string, float> NY = new Dictionary<string, float>(); static HashSet<string> sesler;
    static float Aci(float a) { return Mathf.Repeat(a + Mathf.PI, 2 * Mathf.PI) - Mathf.PI; }
    class Robot
    {
        public System.Random rs; public float beceri = .7f; float kac, yon2; public bool atessiz, sudaKal, oyalan; int yolT; Vector3 yolN; int KACT; public string durum = "";
        public Girdi Karar(OyunAkil o, float dt)
        {
            var g = new Girdi(); if (o.bolum == Bolum.Baslik || o.bolum == Bolum.Son) { g.dokun = true; return g; } if (o.bolum == Bolum.Olu) return g; Vector3 git = o.yer, bak = o.yer + new Vector3(Mathf.Sin(o.yon), 0, Mathf.Cos(o.yon)) * 5 + Vector3.up * 1.5f; float hiz = .7f; Esya E(string a) => o.esyalar.First(e => e.ad == a); bool isle = false; durum = "";
            if (o.bolum == Bolum.Kesif)
            {
                foreach (var a in new[] { "tabanca", "mermi1", "sigorta" }) if (!E(a).alindi) { git = E(a).yer; isle = true; durum = a; break; }
                if (durum == "") { if (o.sigortaVar) { git = E("sigorta_kutu").yer; isle = true; } else if (o.kapi > .72f) git = N["salon_girisi"] + Vector3.forward * 3; else git = new Vector3(2.5f, 0, 31.8f); }
                bak = git; if (bak.y < .3f) bak.y = 1.5f; if (o.devVar) { bak = o.devYer + Vector3.up * 1.8f; if (o.sure > 9) git = o.yer; } if (o.yer.z < 24) git = new Vector3(0, 0, 25); if (git.z > 34) { if (Mathf.Abs(o.yer.x - 2.5f) > .3f && o.yer.z < 32.6f) git = new Vector3(2.5f, 0, 32.2f); }
            }
            else if (o.bolum == Bolum.Salon || o.bolum == Bolum.Uyanis) { git = o.bolum == Bolum.Salon ? new Vector3(4f, 0, 39) : o.yer; bak = o.devVar ? o.devYer + Vector3.up * 1.7f : new Vector3(0, 1.5f, 48); }
            else if (o.bolum == Bolum.Zafer)
            {
                bool gec = o.kepenkAcik && o.yer.z > 63.5f; git = o.sure > 9 ? new Vector3(0, 0, gec ? 67.6f : 65.4f) : o.yer; bak = new Vector3(0, 1.2f, 66.4f); hiz = o.kacis >= 0 ? 1 : .7f; if (o.yer.z < 62.5f) git = o.h.SonrakiNokta(o.yer, git); if (o.EgilIste && rs.NextDouble() < dt * (2 + 4 * beceri)) g.egil = true;
                if (o.hedef != null && o.hedef.tur == Tur.Kepenk && rs.NextDouble() < dt * (3 + 3 * beceri) && !(oyalan && o.kacis < 40 && KACT++ < 900)) g.kullan = true; if (o.kepenkAcik && !o.egik && o.yer.z > 65.3f) hiz = beceri < .5f ? 1 : 0;
            }
            else if (o.bolum == Bolum.Final) { git = new Vector3(0, 0, 79); bak = git + Vector3.up * 1.5f; }
            else if (o.dev != null)
            {
                if (o.tutulma >= 0) { g.dokun = rs.NextDouble() < dt * (2.4 + 5 * beceri); g.bakX = (float)(rs.NextDouble() - .5) * 200 * dt; return g; } var d = o.dev; Vector3 uz = o.yer - d.yer; uz.y = 0; float u = uz.magnitude; kac -= dt; yon2 -= dt; bak = o.nisan == 2 || d.Suda || true ? o.devCekirdek : bak; Esya yakin = o.esyalar.Where(e => !e.alindi && e.yer.z > 34 && ((e.tur == Tur.Ilk && o.can < 65) || (e.tur == Tur.Mermi && o.yedek < 9))).OrderBy(e => (e.yer - o.yer).magnitude - (e.yer - d.yer).magnitude * .3f).FirstOrDefault(); bool uyari = (d.isi == Is.Savur && d.isSure < .95f) || (d.isi == Is.Vur && d.isSure < 1.3f) || (d.isi == Is.Kap && d.isSure < .9f); if (uyari && kac < -1.5f) kac = rs.NextDouble() < beceri ? 1.3f : -.2f;
                Vector3 hed; if (sudaKal) hed = new Vector3(4, 0, 48); else if (d.evre == Evre.Uc)
                {
                    var s = o.esyalar.Where(e => e.tur == Tur.Salter).OrderBy(e => (e.yer - o.yer).magnitude + e.bekle * 2 - .8f * (e.yer - d.yer).magnitude).First(); hed = s.yer; Vector3 y = hed - o.yer; y.y = 0; if (y.magnitude < 1.3f) { bak = s.yer; hiz = 0; if (d.Suda && s.bekle <= 0 && !o.h.Suda(o.yer) && d.isi != Is.Carpil) isle = true; } else hiz = 1;
                }
                else if (yakin != null) { hed = yakin.yer; isle = true; hiz = 1; if ((hed - o.yer).magnitude < 2) bak = hed; } else { hed = u < 5.5f ? o.yer + uz.normalized * 4 : u > 11 ? d.yer : o.yer + new Vector3(uz.z, 0, -uz.x).normalized * 2; if (!o.h.Gecilir(hed)) hed = new Vector3(0, 0, 50) + new Vector3(7.5f * Mathf.Sin(o.zaman * .25f), 0, 9 * Mathf.Cos(o.zaman * .25f)); }
                if ((kac > 0 || (u < 3.1f && !(d.isi == Is.Sersem || d.isi == Is.Carpil))) && !sudaKal) { hiz = 1; Vector3 k = o.yer + uz.normalized * 3 + new Vector3(uz.z, 0, -uz.x).normalized * 1.5f; hed = o.h.Gecilir(k) ? k : new Vector3(0, 0, 50) - (d.yer - new Vector3(0, 0, 50)); if (d.evre == Evre.Uc) isle = isle && !uyari; }
                if (--yolT <= 0) { yolT = 5; yolN = o.h.SonrakiNokta(o.yer, hed); } git = yolN; if (!atessiz && o.nisan >= 0 && d.isi != Is.Tavanda && (o.nisan == 2 || rs.NextDouble() < .02) && (d.evre != Evre.Uc || u < 5)) g.ates = true; foreach (var v in o.variller) if (!v.patladi && !atessiz && beceri > .6f && (d.yer - v.yer).magnitude < 2.6f && (o.yer - v.yer).magnitude > 4 && !d.Tavanda) { bak = v.yer + Vector3.up * .5f; if (o.nisanVaril == v) g.ates = true; } if (o.sarjor < 3 && u > 6) g.sarjor = true; if (hiz == 1 && kac > 0) bak = o.yer + (hed - o.yer).normalized * 4 + Vector3.up * 1.4f;
            }
            if (o.SuElektrikli && !o.h.Suda(o.yer) && o.h.Suda(o.yer + (git - o.yer).normalized * .7f)) hiz = 0;
            Vector3 b = bak - o.Goz; float hy = Mathf.Atan2(b.x, b.z), he = -Mathf.Atan2(b.y, new Vector2(b.x, b.z).magnitude); float enc = 260 * dt; g.bakX = Mathf.Clamp(Aci(hy - o.yon) * Mathf.Rad2Deg * .35f + (float)(rs.NextDouble() - .5) * (2.2f - 2 * beceri), -enc, enc); g.bakY = Mathf.Clamp((he - o.egim) * Mathf.Rad2Deg * .35f + (float)(rs.NextDouble() - .5) * (1.6f - 1.5f * beceri), -enc, enc);
            Vector3 y2 = git - o.yer; y2.y = 0; float dur = isle ? .75f : .25f; if (y2.magnitude > dur && hiz > 0) { y2 = y2.normalized * hiz; g.x = Vector3.Dot(y2, o.Sag); g.y = Vector3.Dot(y2, new Vector3(Mathf.Sin(o.yon), 0, Mathf.Cos(o.yon))); }
            if (isle && o.hedef != null && o.hedef.tur != Tur.Kepenk && (durum == "" || o.hedef.ad == durum || o.hedef.tur != Tur.Salter)) g.kullan = true; return g;
        }
    }
    class Sonuc { public bool bitti; public float sure; public int olum, kap, varil, kacOlum; public float kacSure, kacEnYakin = 99, disSure; public float kapSure; public Dictionary<string, float> an = new Dictionary<string, float>(); public HashSet<string> ses = new HashSet<string>(), ef = new HashSet<string>(); public bool nan; public float enUzunBekleme; public int enCokSes; public List<string> gunluk = new List<string>(), kareler = new List<string>(); }
    static string F(float a) { return a.ToString("0.####", CultureInfo.InvariantCulture); } static string F(Vector3 a) { return "[" + F(a.x) + "," + F(a.y) + "," + F(a.z) + "]"; }
    static string Kare(OyunAkil o, string ad)
    {
        var t = o.Tabanca(); var f = o.Fener(); var e = o.esyalar.Where(x => !x.alindi && x.tur != Tur.Pano && x.tur != Tur.Kepenk && x.tur != Tur.Salter && (x.yer - o.yer).magnitude < 16).Select(x => "{\"ad\":\"" + new[] { "tabanca", "mermi", "ilkyardim", "sigorta", "", "salter" }[(int)x.tur] + "\",\"yer\":" + F(x.yer) + (x.tur == Tur.Tabanca ? ",\"aci\":[0,40,90]" : x.tur == Tur.Sigorta ? ",\"aci\":[0,30,90]" : "") + "}").ToList(); foreach (var v in o.variller) if (!v.patladi) e.Add("{\"ad\":\"varil\",\"yer\":" + F(v.yer) + ",\"aci\":[0," + F(v.yon) + ",0]}"); if (o.kapi < 1) e.Add("{\"ad\":\"panjur\",\"yer\":" + F(new Vector3(2.5f, o.kapi * 2.5f, 33.35f)) + "}");
        foreach (var x in o.esyalar.Where(x => x.tur == Tur.Salter)) { e.Add("{\"ad\":\"salter\",\"yer\":" + F(x.yer) + ",\"aci\":[0," + F(x.yon) + ",0]}"); e.Add("{\"ad\":\"kol\",\"yer\":" + F(x.yer + new Vector3(x.yer.x < 0 ? .05f : -.05f, 0, 0)) + ",\"aci\":[" + F(-20 + x.kol * 150) + "," + F(x.yon) + ",0]}"); }
        return "{\"ad\":\"" + ad + "\",\"kam\":" + F(o.Goz) + ",\"yon\":" + F(o.yon) + ",\"egim\":" + F(o.egim) + ",\"guc\":[" + F(o.gucSabit * 2) + "," + F(o.AnaGuc) + "," + F(o.gucAcil * 1.8f) + "],\"fener\":" + F(52 * o.fenerGuc) + ",\"karart\":" + F(o.karart) + ",\"yara\":" + F(o.yaraIz) + ",\"carpik\":" + F(o.carpik) + ",\"t\":" + F(o.zaman) + ",\"cek\":" + F(o.cekirdekGuc) + ",\"tut\":" + F(o.tutulma) + ",\"cila3\":[" + F(o.bulanik) + "," + F(o.korku) + "," + F(o.camSu) + "," + F(o.flas) + "],\"bolum\":\"" + o.bolum + "\",\"can\":" + F(o.can) + ",\"evre\":\"" + (o.dev == null ? "-" : o.dev.evre + "/" + o.dev.isi) + "\",\"cikis\":" + F(o.cikisKapi) + ",\"disari\":" + F(o.disari) + ",\"simsek\":" + F(o.simsek) + ",\"simyon\":" + F(o.simsekYon) + ",\"kapikor\":" + F(o.kapiKor) + ",\"sont\":" + F(o.sonT) + ",\"hasar\":" + F(o.Dirildi ? 1 : 0) + ",\"nesne\":[" + string.Join(",", e) + "],\"el\":{\"tabanca\":" + (o.silahVar ? "{\"y\":" + F(t.yer) + ",\"a\":" + F(t.aci) + ",\"s\":" + F(t.surgu) + "}" : "null") + ",\"fener\":{\"y\":" + F(f.yer) + ",\"a\":" + F(f.aci) + "}}" + (o.devVar ? ",\"dev\":{\"klip\":\"" + o.devKlip + "\",\"sn\":" + F(o.devT) + ",\"yer\":" + F(o.devYer + Vector3.up * o.devYuk) + ",\"yon\":" + F(o.devYon) + ",\"ters\":" + F(o.devTers) + "}" : "") + "}";
    }
    static Sonuc Oyna(int tohum, float beceri, bool atessiz = false, bool sudaKal = false, bool oyalan = false, float enCok = 900, float kareAra = 0)
    {
        var h = new Harita(V); var o = new OyunAkil(h, N, NY, tohum); var r = new Robot { rs = new System.Random(tohum * 7), beceri = beceri, atessiz = atessiz, sudaKal = sudaKal, oyalan = oyalan }; var s = new Sonuc(); float t = 0; const float dt = 1 / 30f; int sesSay = 0; o.cal = (a, p, g) => { s.ses.Add(a); sesSay++; }; o.efekt = (a, p, n) => s.ef.Add(a); Bolum son = Bolum.Son; float kare = 0; Vector3 eski = o.yer; float durma = 0;
        while (t < enCok)
        {
            if (o.bolum != son) { string k = o.bolum.ToString(); if (!s.an.ContainsKey(k)) s.an[k] = t; if (o.bolum == Bolum.Olu) { s.olum++; if (o.kacis >= 0) s.kacOlum++; s.gunluk.Add($"{t:0}sn {o.dev?.evre}/{o.dev?.isi} dev {o.dev?.yer} can {o.dev?.can:0} oyuncu {o.yer} mermi {o.sarjor}+{o.yedek} su {o.h.Suda(o.yer)}"); } if (o.bolum == Bolum.Son && son != Bolum.Son) { s.bitti = true; break; } son = o.bolum; }
            sesSay = 0; float tu = o.tutulma; int vp = o.variller.Count(v => v.patladi); o.Guncelle(dt, r.Karar(o, dt)); t += dt; if (tu < 0 && o.tutulma >= 0) s.kap++; if (o.tutulma >= 0) s.kapSure += dt; if (o.variller.Count(v => v.patladi) > vp) s.varil++; s.enCokSes = Math.Max(s.enCokSes, sesSay); float q = o.yer.x + o.yer.y + o.yer.z + o.yon + o.egim + o.can + o.geri + o.gucAna + o.gucAcil + o.devYer.x + o.devYuk + o.devT + o.Tabanca().yer.x + o.Fener().yer.y; if (float.IsNaN(q) || float.IsInfinity(q)) { s.nan = true; break; }
            if (o.bolum == Bolum.Zafer && o.kacis >= 0) { s.kacSure += dt; if (o.Dirildi && o.kacis > OyunAkil.KOS_BAS) s.kacEnYakin = Mathf.Min(s.kacEnYakin, (o.devYer - o.yer).magnitude); } if (o.bolum == Bolum.Final) s.disSure += dt; if (o.bolum == Bolum.Kesif) { if ((o.yer - eski).magnitude < .2f) durma += dt; else { durma = 0; eski = o.yer; } s.enUzunBekleme = Mathf.Max(s.enUzunBekleme, durma); }
            if (kareAra > 0 && (kare -= dt) <= 0) { kare = kareAra; s.kareler.Add(Kare(o, "k" + s.kareler.Count.ToString("000"))); }
        }
        s.sure = t; return s;
    }
    static int Main(string[] a)
    {
        string j = File.ReadAllText(a[0]); V = new HaritaVeri { kutu = Sayi(j, "kutu"), silindir = Sayi(j, "silindir"), havuz = Sayi(j, "havuz") }; var ad = Regex.Matches(j.Substring(j.IndexOf("\"noktaAd\""), j.IndexOf(']', j.IndexOf("\"noktaAd\"")) - j.IndexOf("\"noktaAd\"")), "\"([^\"]+)\"").Select(m => m.Groups[1].Value).Where(x => x != "noktaAd").ToArray(); var ny = Sayi(j, "nokta"); for (int i = 0; i < ad.Length; i++) { N[ad[i]] = new Vector3(ny[i * 4], ny[i * 4 + 1], ny[i * 4 + 2]); NY[ad[i]] = ny[i * 4 + 3]; }
        sesler = new HashSet<string>(Directory.GetFiles(a[1], "*.ogg").Select(Path.GetFileNameWithoutExtension)); if (a.Length > 3) { var k = Oyna(int.Parse(a[3]), .9f, kareAra: a.Length > 4 ? float.Parse(a[4], CultureInfo.InvariantCulture) : 1f); File.WriteAllText(a[2], "[" + string.Join(",\n", k.kareler) + "]"); Console.WriteLine("kare " + k.kareler.Count + " sure " + k.sure + " " + string.Join(" ", k.an.Select(x => x.Key + ":" + x.Value.ToString("0")))); return 0; }
        var tum = new HashSet<string>(); var tef = new HashSet<string>(); foreach (var (b, enAz) in new[] { (.45f, .4f), (.7f, .7f), (.92f, .8f) })
        {
            var L = Enumerable.Range(1, 16).AsParallel().Select(i => Oyna(i, b)).ToList(); foreach (var x in L) { tum.UnionWith(x.ses); tef.UnionWith(x.ef); } var K = L.Where(x => x.bitti).ToList(); Console.WriteLine($"beceri {b:0.00}: sona varan {K.Count}/16  sure {(K.Count > 0 ? K.Average(x => x.sure) : 0):0} sn  olum ort. {L.Average(x => x.olum):0.0} (en cok {L.Max(x => x.olum)})  kesifte en uzun durma {L.Max(x => x.enUzunBekleme):0.0} sn  bir karede en cok ses {L.Max(x => x.enCokSes)}  kapma {L.Average(x => x.kap):0.0} (tutulma {L.Sum(x => x.kapSure) / Math.Max(1, L.Sum(x => x.kap)):0.0} sn)  varil {L.Average(x => x.varil):0.0}  ilk oyun: {string.Join(" ", L[0].an.Select(x => x.Key + ":" + x.Value.ToString("0")))}");
            Console.WriteLine($"   kacis: sure {L.Average(x => x.kacSure):0.0} sn  yakalanma ort. {L.Average(x => x.kacOlum):0.0} (en cok {L.Max(x => x.kacOlum)})  en yakin {L.Average(x => x.kacEnYakin):0.0} m  disarida {L.Average(x => x.disSure):0.0} sn");
            foreach (var x in L.Where(x => !x.bitti)) Console.WriteLine("  bitmeyen: " + string.Join(" | ", x.gunluk.Take(9)) + " son " + x.an.Keys.Last());
            Bekle(K.Count == 16, "beceri " + b + " robot oyunu basindan sonuna bitiriyor"); Bekle(b < .9f || L.Sum(x => x.kap) > 4, "beceri " + b + " kapma yasaniyor"); Bekle(L.All(x => !x.nan), "beceri " + b + " bozuk sayi yok"); Bekle(L.Average(x => x.olum) < 4, "beceri " + b + " olum sayisi makul"); Bekle(L.Max(x => x.kacOlum) <= 4 && L.All(x => x.disSure > 8), "beceri " + b + " kepengin altindan kacabiliyor");
        }
        var kil = Oyna(3, .8f, atessiz: true, enCok: 400); Console.WriteLine("hic ates etmeyen: bitti " + kil.bitti + " olum " + kil.olum); Bekle(!kil.nan, "ates etmeden de bozulmuyor"); var su = Oyna(4, .8f, sudaKal: true, enCok: 200); Bekle(su.olum > 0 && su.ses.Contains("inilti"), "suda bekleyen oyuncu olup kapidan devam ediyor (" + su.olum + " olum)");
        var oy = Oyna(5, .8f, oyalan: true, enCok: 500); Console.WriteLine($"kepenkte oyalanan: yakalanma {oy.kacOlum} bitti {oy.bitti}"); Bekle(oy.kacOlum > 0 && oy.bitti && !oy.nan, "oyalanan yakalaniyor, kacistan devam edip bitirebiliyor");
        var eksik = tum.Where(x => !sesler.Contains(x) && !sesler.Contains(x + "1")).ToList(); Bekle(eksik.Count == 0, "istenen " + tum.Count + " sesin hepsi var " + string.Join(",", eksik)); Console.WriteLine("efektler: " + string.Join(" ", tef.OrderBy(x => x))); Console.WriteLine(hata == 0 ? "BASTAN SONA TESTLER GECTI" : hata + " TEST KALDI"); return hata;
    }
}
