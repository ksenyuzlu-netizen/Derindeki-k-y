using System; using System.IO; using System.Linq; using System.Collections.Generic; using System.Text.RegularExpressions; using UnityEngine; using Santral;
static class Dovus
{
    static int hata = 0; static void Bekle(bool k, string ad) { if (!k) { hata++; Console.WriteLine("HATA  " + ad); } else Console.WriteLine("tamam " + ad); }
    static float[] Sayi(string j, string ad) { int i = j.IndexOf("\"" + ad + "\""); int s = j.IndexOf('[', i), d = 0, e = s; do { if (j[e] == '[') d++; if (j[e] == ']') d--; e++; } while (d > 0); return Regex.Matches(j.Substring(s, e - s), @"-?\d+(\.\d+)?(e-?\d+)?").Select(m => float.Parse(m.Value, System.Globalization.CultureInfo.InvariantCulture)).ToArray(); }
    static HaritaVeri V; static Harita Yeni() { var h = new Harita(V); h.KutuEkle(new Vector3(1.5f, 0, 33f), new Vector3(3.5f, 2.6f, 33.6f)); h.IzgaraKur(DevAkil.Yaricap, 2.4f); return h; }
    static Vector3 V3(float x, float y, float z) { return new Vector3(x, y, z); }
    class Sonuc { public bool oldurdu; public float sure; public int mermi, darbe, zap; public string sira = ""; public float takilma, ic; public int savur, vur, kap; public int[] ev = new int[10]; }
    static Sonuc Oyna(int tohum, float isabet, float kacis)
    {
        var h = Yeni(); var d = new DevAkil(h, tohum); var rs = new System.Random(tohum); var s = new Sonuc(); float can = 100; Vector3 o = V3(2.5f, 0, 36); int ilk = 3; float yaraBekle = 0, ates = 0, t = 0; int sarjor = 8; float doldur = 0; Vector3 son = Vector3.zero; float takili = 0; float kacZaman = 0, kurtul = -1;
        var salter = new[] { V3(-8.6f, 0, 42), V3(8.6f, 0, 50), V3(-8.6f, 0, 58) }; var kul = new float[3];
        d.oyuncuyaVur = (x, p) => { if (yaraBekle > 0) return; can -= x; s.darbe++; s.ev[(int)d.evre]++; yaraBekle = 1.4f; if (can <= 45 && ilk > 0) { ilk--; can += 40; } }; d.olay = (e, p) => { if (e == Olay.EvreIki) s.sira += "2"; if (e == Olay.EvreUc) s.sira += "3"; if (e == Olay.Oldu) s.sira += "O"; if (e == Olay.SavurUyari) s.savur++; if (e == Olay.VurUyari) s.vur++; if (e == Olay.Yakaladi) { s.kap++; kurtul = rs.NextDouble() < .35 + kacis * .6 ? 1.4f + (1 - kacis) * 1.6f : 99; } if (e == Olay.SavurUyari || e == Olay.VurUyari || e == Olay.TavanUyari || e == Olay.KapUyari) kacZaman = rs.NextDouble() < kacis ? (e == Olay.VurUyari ? 1.5f : 1.2f) : 0; };
        d.Uyandir(V3(0, 0, 59), Mathf.PI); const float dt = 1 / 30f; Vector3 yon = V3(1, 0, 0); float yonS = 0;
        while (t < 600 && can > 0 && d.evre != Evre.Bitti)
        {
            t += dt; yaraBekle -= dt; ates -= dt; kacZaman -= dt; yonS -= dt; for (int i = 0; i < 3; i++) kul[i] -= dt; if (doldur > 0) { doldur -= dt; if (doldur <= 0) sarjor = 8; }
            if (d.isi == Is.Tut) { kurtul -= dt; if (kurtul <= 0) { d.Kurtul(); yaraBekle = 1.2f; } d.Guncelle(dt, o); continue; }
            Vector3 uz = o - d.yer; uz.y = 0; float u = uz.magnitude; float v = 2f; Vector3 git;
            if (d.evre == Evre.Uc && d.Uyanik)
            {
                bool guvenli = d.isi == Is.Carpil || d.isi == Is.Sersem; int k = Enumerable.Range(0, 3).OrderBy(i => (salter[i] - o).magnitude + kul[i] * 2 - .8f * (salter[i] - d.yer).magnitude).First(); Vector3 hed = salter[k]; git = h.SonrakiNokta(o, hed) - o; v = 3.4f;
                if (!guvenli && u < 3.6f && rs.NextDouble() < kacis + .25) { git = uz.normalized + (h.SonrakiNokta(o, hed) - o).normalized * .8f; }
                else if ((hed - o).magnitude < .9f) { v = 0; if (d.Suda && kul[k] <= 0 && !guvenli) { if (h.Suda(o)) can -= 35; kul[k] = 12; if (d.Elektrik()) s.zap++; } else if (u > 4.5f && yonS <= 0) { yonS = 1.2f; d.Ses(o, 30); } }
            }
            else if (kacZaman > 0 || u < 3.2f) { git = uz + V3(uz.z, 0, -uz.x) * .4f; v = 3.4f; }
            else { if (yonS <= 0) { yonS = 2; yon = V3((float)rs.NextDouble() * 2 - 1, 0, (float)rs.NextDouble() * 2 - 1); } git = yon + (V3(0, 0, 50) - o) * .06f; v = u > 11 ? 2.4f : 2f; }
            git.y = 0; if (git.magnitude > .01f && v > 0) { Vector3 once = o; o = h.Ilerle(o, git.normalized * v * dt, .3f, 1.7f); if ((o - once).magnitude < v * dt * .3f) yonS = 0; }
            bool su = h.Suda(o); d.Ses(o, v > 2.6f ? (su ? 26 : 14) : v > .1f ? (su ? 11 : 6) : 1.5f);
            if (ates <= 0 && doldur <= 0 && !d.Tavanda && u < 14 && d.Uyanik && d.evre != Evre.Giris && kacZaman <= 0 && s.mermi < 64 && (d.evre != Evre.Uc || u < 6) && h.Gorur(o + V3(0, 1.6f, 0), d.yer + V3(0, 1.8f, 0))) { ates = .55f; s.mermi++; sarjor--; if (sarjor == 0) doldur = 1.6f; d.Ses(o, 40); bool on = Vector3.Dot(d.On, uz / Mathf.Max(u, .01f)) > .35f; double z = rs.NextDouble(); if (z < isabet) d.Vuruldu(on && z < isabet * .55 ? 2 : on && z < isabet * .7 ? 1 : 0); }
            d.Guncelle(dt, o);
            if (d.yukseklik < .1f && d.isi != Is.Tavanda) { Vector3 q = h.Coz(d.yer, DevAkil.Yaricap - .05f, 2.4f); s.ic = Mathf.Max(s.ic, (q - d.yer).magnitude); }
            if (d.isi == Is.Yuru || d.isi == Is.Kos) { if ((d.yer - son).magnitude < .15f) takili += dt; else { takili = 0; son = d.yer; } s.takilma = Mathf.Max(s.takilma, takili); } else { takili = 0; son = d.yer; }
        }
        s.oldurdu = d.evre == Evre.Bitti; s.sure = t; return s;
    }
    static int Main(string[] a)
    {
        string j = File.ReadAllText(a[0]); V = new HaritaVeri { kutu = Sayi(j, "kutu"), silindir = Sayi(j, "silindir"), havuz = Sayi(j, "havuz") }; var h = Yeni();
        Bekle(h.Zemin(0, 48) == -.45f && h.Zemin(8, 48) == 0 && h.Suda(V3(4, 0, 47)) && !h.Suda(V3(7, 0, 47)), "havuz derinligi ve su");
        Vector3 n; Bekle(Mathf.Abs(h.Isin(V3(0, 1.6f, 36), V3(0, 0, 1), 60, out n) - (44.5f - 1.74f - 36)) < .05f, "isin turbine carpiyor"); Bekle(Mathf.Abs(h.Isin(V3(8, 1.6f, 45), V3(1, 0, 0), 60, out n) - 2f) < .4f && n.x < 0, "isin duvara carpiyor");
        var rs = new System.Random(1); int disari = 0; Vector3 p = V3(0, 0, 2); for (int i = 0; i < 200000; i++) { p = h.Ilerle(p, V3((float)rs.NextDouble() - .5f, 0, (float)rs.NextDouble() - .48f) * .6f, .3f, 1.7f); if (p.x < -9.75f || p.x > 9.75f || p.z < 0 || p.z > 66.7f || (p.z < 23.9f && Mathf.Abs(p.x) > 1.45f)) disari++; } Bekle(disari == 0, "oyuncu duvardan gecemiyor (200000 rastgele adim), son yer " + p);
        var g = new Harita(V); p = V3(0, 0, 1.4f); foreach (var hd in new[] { V3(0, 0, 25), V3(2.3f, 0, 26), V3(-1.7f, 0, 31.2f), V3(3.7f, 0, 27.9f), V3(2.5f, 0, 32), V3(2.5f, 0, 36) }) { int k = 0; for (; k < 3000 && (V3(hd.x - p.x, 0, hd.z - p.z)).magnitude > .5f; k++) { Vector3 y = hd - p; y.y = 0; Vector3 e = p; p = g.Ilerle(p, y.normalized * .06f, .3f, 1.7f); if ((p - e).magnitude < .01f) p = g.Ilerle(p, V3(y.z, 0, -y.x).normalized * .3f, .3f, 1.7f); } Bekle(k < 3000, "bolum basindan sona yurunuyor: " + hd); }
        int yok = 0; for (int i = 0; i < 400; i++) { Vector3 x = V3((float)rs.NextDouble() * 18 - 9, 0, 35 + (float)rs.NextDouble() * 29), y = V3((float)rs.NextDouble() * 18 - 9, 0, 35 + (float)rs.NextDouble() * 29); if (!h.Gecilir(x) || !h.Gecilir(y)) continue; int k = 0; for (; k < 1500 && (x - y).magnitude > .7f; k++) { Vector3 z = h.SonrakiNokta(x, y) - x; z.y = 0; x += Vector3.ClampMagnitude(z, .1f); x = h.Coz(x, .78f, 2.4f); x.y = 0; } if (k >= 1500) { yok++; Console.WriteLine("  takildi " + x + " -> " + y); } } Bekle(yok == 0, "yaratik her noktaya yol buluyor");
        { var d = new DevAkil(h, 3); d.Uyandir(V3(0, 0, 59), Mathf.PI); for (int i = 0; i < 120; i++) d.Guncelle(1 / 30f, V3(8, 0, 36)); d.kesinlik = 0; d.duyulan = d.yer; d.Ses(V3(8, 0, 36), 6); Bekle(d.kesinlik == 0, "uzaktaki sessiz adimi duymuyor"); d.Ses(V3(4, 0, 45), 26); Bekle(d.kesinlik > .3f, "suda kosani duyuyor"); }
        foreach (var (ad, isabet, kac, enAz, enCok) in new[] { ("acemi", .45f, .35f, .25f, .9f), ("orta", .65f, .7f, .5f, 1f), ("iyi", .85f, .93f, .75f, 1f) })
        {
            var L = Enumerable.Range(1, 60).Select(i => Oyna(i, isabet, kac)).ToList(); var K = L.Where(x => x.oldurdu).ToList(); float or_ = K.Count / 60f; Console.WriteLine($"{ad,-6} kazanma %{or_ * 100:0}  sure {(K.Count > 0 ? K.Average(x => x.sure) : 0):0} sn  mermi {L.Average(x => x.mermi):0}  yenen darbe {L.Average(x => x.darbe):0.0}  savurma/vurma {L.Average(x => x.savur):0}/{L.Average(x => x.vur):0}  kapma {L.Average(x => x.kap):0.0}  en uzun takilma {L.Max(x => x.takilma):0.0} sn  ic ice {L.Max(x => x.ic):0.00} m  sonsuz {L.Count(x => x.sure >= 600)}  darbe evre1/2/3 {L.Average(x => x.ev[2]):0.0}/{L.Average(x => x.ev[4]):0.0}/{L.Average(x => x.ev[6]):0.0}  asamaya varan 2:{L.Count(x => x.sira.Contains("2"))} 3:{L.Count(x => x.sira.Contains("3"))}  zap {L.Average(x => x.zap):0.0}");
            Bekle(or_ >= enAz && or_ <= enCok, ad + " oyuncu dengesi"); Bekle(K.All(x => x.sira == "23O"), ad + " asama sirasi 1-2-3-olum"); Bekle(L.Max(x => x.takilma) < 2.5f, ad + " yaratik takilmiyor"); Bekle(L.All(x => x.sure < 600), ad + " dovus kilitlenmiyor");
        }
        Console.WriteLine(hata == 0 ? "BUTUN TESTLER GECTI" : hata + " TEST KALDI"); return hata;
    }
}
