using System.Collections.Generic;
using UnityEngine;

namespace Santral
{
    /// <summary>Yaratığın iskeleti: klip okuma, yumuşak geçiş, seğirme, çekirdeğin ve başın gerçek yeri.</summary>
    public class DevGorunum
    {
        readonly Iskelet s; readonly Transform kok; readonly Transform[] kemik; public readonly Material[] mal; readonly SkinnedMeshRenderer r; readonly Quaternion[] q, once, son; Vector3 kOnce, kSon; float hasar; string klip = ""; float gecis = 1, gecSure = .2f, t; readonly int kalca, bas, boyun, gogus; readonly Vector4[] ortam = new Vector4[6]; bool ilk = true; float seg, segT; Quaternion segQ = Quaternion.identity, segH = Quaternion.identity;
        public GameObject Nesne { get { return kok.gameObject; } }

        public DevGorunum(Dunya d)
        {
            s = Okuyucu.Hareketler("Model/hareket"); int n = s.ad.Length; kok = new GameObject("Yaratik").transform; kok.SetParent(d.kok, false); kemik = new Transform[n]; q = new Quaternion[n]; once = new Quaternion[n]; son = new Quaternion[n]; var bp = new Matrix4x4[n];
            for (int i = 0; i < n; i++) { var k = new GameObject(s.ad[i]).transform; k.SetParent(s.ust[i] < 0 ? kok : kemik[s.ust[i]], false); k.localPosition = s.ust[i] < 0 ? s.yer[i] : s.yer[i] - s.yer[s.ust[i]]; kemik[i] = k; bp[i] = Matrix4x4.Translate(-s.yer[i]); q[i] = once[i] = son[i] = Quaternion.identity; }
            kalca = s.No("Kalca"); bas = s.No("Bas"); boyun = s.No("Boyun"); gogus = s.No("Gogus"); var m = Okuyucu.Model("Model/yaratik", false); m.bindposes = bp; m.SetUVs(1, new List<Vector3>(m.vertices));   // catlaklar govdeye bagli kalsin diye durus yeri
             var g = new GameObject("Ag"); g.layer = Dunya.KatDev; g.transform.SetParent(kok, false); r = g.AddComponent<SkinnedMeshRenderer>(); r.sharedMesh = m; r.bones = kemik; r.rootBone = kemik[0]; r.quality = SkinQuality.Bone4; r.updateWhenOffscreen = true; Dunya.Ayikla(r);
            mal = new[] { d.Mal("Canli", "yaratik", new Vector4(.28f, .268f, .25f, 1), new Vector4(1.3f, .86f, 1.1f, 0)), d.Mal("Canli", "maske", new Vector4(.32f, .308f, .285f, 1), new Vector4(1.3f, .86f, 1.1f, 0)), d.Mal("Canli", "", new Vector4(.55f, .24f, .10f, 1), new Vector4(.38f, 1, 0, 0)), d.Mal("Canli", "", new Vector4(.05f, .02f, .01f, 1), new Vector4(.5f, 0, 0, 0)) }; mal[0].SetFloat("_Damar", .55f); mal[1].SetFloat("_Damar", .30f); mal[0].SetFloat("_Cam", 1); mal[1].SetFloat("_Cam", 1); r.sharedMaterials = mal; kok.gameObject.SetActive(false);
        }
        public void Guncelle(OyunAkil o, Dunya d, float dt)
        {
            if (kok.gameObject.activeSelf != o.devVar) { kok.gameObject.SetActive(o.devVar); ilk = true; } o.devKemikli = o.devVar; if (!o.devVar) return;
            if (klip != o.devKlip) { klip = o.devKlip; System.Array.Copy(son, once, son.Length); kOnce = kSon; gecis = ilk ? 1 : 0; gecSure = klip == "carpil" || klip == "sersem" ? .09f : klip == "tut" ? .13f : klip == "kap" ? .16f : klip == "dus" || klip == "zipla" ? .14f : .26f; } ilk = false; Hareket h; if (!s.hareket.TryGetValue(klip, out h)) h = s.hareket["bekle"]; Vector3 kv; Okuyucu.Ornekle(h, s.ad.Length, o.devT, q, out kv); gecis = Mathf.Min(1, gecis + dt / gecSure); float g = Mathf.SmoothStep(0, 1, gecis);
            for (int i = 0; i < q.Length; i++) { son[i] = gecis >= 1 ? q[i] : Quaternion.Slerp(once[i], q[i], g); kemik[i].localRotation = son[i]; } kSon = Vector3.Lerp(kOnce, kv, g); if (gecis >= 1) kSon = kv; int u = s.ust[kalca]; kemik[kalca].localPosition = s.yer[kalca] - (u < 0 ? Vector3.zero : s.yer[u]) + (u < 0 ? kSon : Quaternion.Inverse(kemik[u].localRotation) * kSon);
            // baş ara ara kesik kesik seğirir; ölünce durur
            bool olu = o.dev != null && (o.dev.evre == Evre.Oluyor || o.dev.evre == Evre.Bitti) && o.bolum == Bolum.Zafer && !o.Dirildi; segT -= dt; if (segT <= 0) { segT = Random.value < .35f ? Random.Range(.04f, .09f) : Random.Range(.5f, 2.6f); segH = olu ? Quaternion.identity : Quaternion.Euler(Random.Range(-9f, 9f), Random.Range(-15f, 15f), Random.Range(-13f, 13f)); } segQ = Quaternion.Slerp(segQ, segH, 1 - Mathf.Exp(-dt * 30)); kemik[bas].localRotation = kemik[bas].localRotation * segQ; float so = Mathf.Sin(o.zaman * 2.1f) * 1.4f; if (!olu) kemik[gogus].localRotation *= Quaternion.Euler(so, 0, 0);
            kok.position = o.devYer + Vector3.up * (o.devYuk + o.devTers * .75f); kok.rotation = Quaternion.Euler(0, o.devYon * Mathf.Rad2Deg, 0) * Quaternion.Euler(0, 0, o.devTers * 180);
            float nb = o.dev != null && (o.dev.evre == Evre.Uc || o.Dirildi) ? 2.9f : 1.35f; float vur = Mathf.Pow(Mathf.Max(0, Mathf.Sin(o.zaman * nb * Mathf.PI)), 6); float cg = olu ? Mathf.Max(0, .9f - o.sure * .16f) : (.75f + .55f * vur) * o.cekirdekGuc; mal[3].SetVector("_Isima", new Vector4(14, 4.2f, .7f, 0) * cg); Cg = cg; float el = o.dev != null && o.dev.isi == Is.Carpil ? .75f + .25f * Mathf.Sin(o.zaman * 61) : 0; for (int i = 0; i < 3; i++) mal[i].SetFloat("_Kivil", el); float hs = o.dev == null ? 0 : olu ? 1 - Mathf.Clamp01(o.sure * .14f) : Mathf.Clamp01(1 - o.dev.can / DevAkil.CanTam); if (o.dene == "yara") hs = .7f; if (o.Dirildi) hs = 1; hasar = Mathf.MoveTowards(hasar, hs, dt * (o.Dirildi ? 4 : .5f)); for (int i = 0; i < 2; i++) { mal[i].SetFloat("_Hasar", hasar); mal[i].SetFloat("_Vurus", o.vurIsik); }
            d.Ortam(o.devYer + Vector3.up * (o.devYuk + 1.4f), ortam); foreach (var m in mal) m.SetVectorArray("_Ortam", ortam);
            o.devBas = kemik[bas].position + kemik[bas].up * .10f + kemik[bas].forward * .14f; o.devCekirdek = CekirdekYer();
        }
        public float Cg; public Vector3 cekirdekBind = new Vector3(0, 1.885f, .29f);
        Vector3 CekirdekYer() { return kemik[gogus].TransformPoint(cekirdekBind - s.yer[gogus]); }
        public void CekirdekBul(Mesh m) { var ix = m.GetIndices(3); var v = m.vertices; Vector3 t = Vector3.zero; foreach (int i in ix) t += v[i]; if (ix.Length > 0) cekirdekBind = t / ix.Length; }
        public void Hazirla() { CekirdekBul(r.sharedMesh); }
    }
}
