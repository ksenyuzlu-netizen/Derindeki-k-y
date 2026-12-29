using System;
using System.IO;
using System.Text;
using UnityEngine;
using UnityEngine.Rendering;

namespace Santral
{
    public class Hareket { public string ad; public int kare; public bool dongu; public float hiz; public short[] q; public float[] h; public float Sure { get { return dongu ? kare / 30f : (kare - 1) / 30f; } } }
    public class Iskelet { public string[] ad; public int[] ust; public Vector3[] yer; public System.Collections.Generic.Dictionary<string, Hareket> hareket = new System.Collections.Generic.Dictionary<string, Hareket>(); public int No(string n) { return Array.IndexOf(ad, n); } }

    /// <summary>atolye/bicim.py ile yazılan ikili dosyaları okur.</summary>
    public static class Okuyucu
    {
        public static byte[] Bayt(string yol) { var t = Resources.Load<TextAsset>(yol); if (t == null) throw new FileNotFoundException("Kaynak yok: " + yol); var b = t.bytes; Resources.UnloadAsset(t); return b; }
        static float[] F(BinaryReader r, int n) { var a = new float[n]; Buffer.BlockCopy(r.ReadBytes(n * 4), 0, a, 0, n * 4); return a; }

        public static Mesh Model(string yol, bool sabit)
        {
            using (var r = new BinaryReader(new MemoryStream(Bayt(yol))))
            {
                if (Encoding.ASCII.GetString(r.ReadBytes(4)) != "SNT1") throw new InvalidDataException(yol); int n = r.ReadInt32(), alt = r.ReadInt32(), bayrak = r.ReadInt32();
                var p = F(r, n * 3); var nb = r.ReadBytes(n * 3); var tb = r.ReadBytes(n * 4); var u = F(r, n * 2); var P = new Vector3[n]; var N = new Vector3[n]; var T = new Vector4[n]; var U = new Vector2[n]; const float k = 1f / 127f;
                for (int i = 0; i < n; i++) { P[i] = new Vector3(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); N[i] = new Vector3((sbyte)nb[i * 3] * k, (sbyte)nb[i * 3 + 1] * k, (sbyte)nb[i * 3 + 2] * k); T[i] = new Vector4((sbyte)tb[i * 4] * k, (sbyte)tb[i * 4 + 1] * k, (sbyte)tb[i * 4 + 2] * k, (sbyte)tb[i * 4 + 3] < 0 ? -1 : 1); U[i] = new Vector2(u[i * 2], u[i * 2 + 1]); }
                var m = new Mesh { name = yol, indexFormat = n > 65000 ? IndexFormat.UInt32 : IndexFormat.UInt16 }; m.vertices = P; m.normals = N; m.tangents = T; m.uv = U;
                if ((bayrak & 1) != 0) { var a = new Vector2[n]; for (int i = 0; i < n; i++) a[i] = new Vector2(r.ReadUInt16() / 65535f, r.ReadUInt16() / 65535f); m.uv2 = a; }
                if ((bayrak & 2) != 0) { var bi = r.ReadBytes(n * 4); var bw = r.ReadBytes(n * 4); var w = new BoneWeight[n]; for (int i = 0; i < n; i++) { int j = i * 4; float s = Mathf.Max(1, bw[j] + bw[j + 1] + bw[j + 2] + bw[j + 3]); w[i] = new BoneWeight { boneIndex0 = bi[j], boneIndex1 = bi[j + 1], boneIndex2 = bi[j + 2], boneIndex3 = bi[j + 3], weight0 = bw[j] / s, weight1 = bw[j + 1] / s, weight2 = bw[j + 2] / s, weight3 = bw[j + 3] / s }; } m.boneWeights = w; }
                if ((bayrak & 4) != 0) for (int g = 0; g < 3; g++) { var b = r.ReadBytes(n * 3); if (g == 0) { var c = new Color32[n]; for (int i = 0; i < n; i++) c[i] = new Color32(b[i * 3], b[i * 3 + 1], b[i * 3 + 2], 255); m.colors32 = c; } else { var c = new Vector3[n]; for (int i = 0; i < n; i++) c[i] = new Vector3(b[i * 3] / 255f, b[i * 3 + 1] / 255f, b[i * 3 + 2] / 255f); m.SetUVs(g + 1, c); } }
                m.subMeshCount = alt; for (int s = 0; s < alt; s++) { int c = r.ReadInt32(); var ix = new int[c]; Buffer.BlockCopy(r.ReadBytes(c * 4), 0, ix, 0, c * 4); m.SetTriangles(ix, s, false); }
                m.RecalculateBounds(); if (sabit) m.UploadMeshData(true); return m;
            }
        }
        static string Yazi(BinaryReader r) { int l = r.ReadByte(); return Encoding.UTF8.GetString(r.ReadBytes(l)); }
        public static Iskelet Hareketler(string yol)
        {
            using (var r = new BinaryReader(new MemoryStream(Bayt(yol))))
            {
                if (Encoding.ASCII.GetString(r.ReadBytes(4)) != "SNH1") throw new InvalidDataException(yol); int nb = r.ReadInt32(), nc = r.ReadInt32(); r.ReadInt32(); var s = new Iskelet { ad = new string[nb], ust = new int[nb], yer = new Vector3[nb] };
                for (int i = 0; i < nb; i++) { s.ad[i] = Yazi(r); s.ust[i] = r.ReadInt32(); s.yer[i] = new Vector3(r.ReadSingle(), r.ReadSingle(), r.ReadSingle()); }
                for (int i = 0; i < nc; i++) { var h = new Hareket { ad = Yazi(r), kare = r.ReadInt32(), dongu = r.ReadInt32() != 0, hiz = r.ReadSingle() }; h.q = new short[h.kare * nb * 4]; Buffer.BlockCopy(r.ReadBytes(h.q.Length * 2), 0, h.q, 0, h.q.Length * 2); h.h = F(r, h.kare * 3); s.hareket[h.ad] = h; }
                return s;
            }
        }
        public static void Ornekle(Hareket h, int nb, float t, Quaternion[] q, out Vector3 kalca)
        {
            float f = t * 30f; int a, b; if (h.dongu) { f = Mathf.Repeat(f, h.kare); a = (int)f % h.kare; b = (a + 1) % h.kare; } else { f = Mathf.Clamp(f, 0, h.kare - 1); a = (int)f; b = Mathf.Min(a + 1, h.kare - 1); } float k = f - Mathf.Floor(f);
            for (int i = 0; i < nb; i++)
            {
                int x = (a * nb + i) * 4, y = (b * nb + i) * 4; float ax = h.q[x], ay = h.q[x + 1], az = h.q[x + 2], aw = h.q[x + 3], bx = h.q[y], by = h.q[y + 1], bz = h.q[y + 2], bw = h.q[y + 3]; if (ax * bx + ay * by + az * bz + aw * bw < 0) { bx = -bx; by = -by; bz = -bz; bw = -bw; }
                ax += (bx - ax) * k; ay += (by - ay) * k; az += (bz - az) * k; aw += (bw - aw) * k; float l = 1f / Mathf.Sqrt(ax * ax + ay * ay + az * az + aw * aw); q[i] = new Quaternion(ax * l, ay * l, az * l, aw * l);
            }
            kalca = Vector3.Lerp(new Vector3(h.h[a * 3], h.h[a * 3 + 1], h.h[a * 3 + 2]), new Vector3(h.h[b * 3], h.h[b * 3 + 1], h.h[b * 3 + 2]), k);
        }
    }
}
