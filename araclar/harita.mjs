// Bölüm haritası çizici: yerleşim JSON'undan okunur PNG haritalar çizer.
// Kullanım: node araclar/harita.mjs <yerlesim.json> <çıktı klasörü>
//  00-genel.png  : bütün bölüm yukarıdan + iki derinlik kesiti
//  NN-<oda>.png  : her oda için yukarıdan, yandan ve adım listesi
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const [, , girdi, cikti] = process.argv;
if (!girdi || !cikti) { console.error('kullanım: node araclar/harita.mjs <yerlesim.json> <klasör>'); process.exit(1); }
mkdirSync(cikti, { recursive: true });
const Y = JSON.parse(readFileSync(girdi, 'utf8'));
const odalar = Y.odalar || [], kutular = Y.kutular || [], kapilar = Y.kapilar || [], nesneler = Y.nesneler || [], rota = Y.rota || [];

// ---------- yardımcılar ----------
const kac = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const sayi = (v) => String(+(+v).toFixed(2)).replace('.', ',');
const ODA_RENK = ['#e9dcc0', '#d5e2cf', '#d9d3e6', '#cfdde6', '#ead1cc', '#e3e0c8', '#d6e4e0'];
const odaRenk = (id) => ODA_RENK[Math.max(0, odalar.findIndex((o) => o.id === id)) % ODA_RENK.length];
const TURLER = [
  [/^zemin|taban|cukur|çukur/i, '#a39d90', 'zemin'],
  [/onDuvar/i, '#4b4f58', 'ön duvar'],
  [/duvar|gorunmez|görünmez/i, '#4b4f58', 'duvar'],
  [/tavan/i, '#6b6475', 'tavan'],
  [/kiri[sş]/i, '#e08a1e', 'kiriş'],
  [/sand[iı]k/i, '#b5652b', 'sandık'],
  [/raf/i, '#6f9450', 'raf'],
  [/kerevet|masa/i, '#8a6a4a', 'kerevet'],
  [/çuval|cuval/i, '#b0a070', 'çuval'],
  [/basamak/i, '#9a8f7a', 'basamak'],
  [/korkuluk/i, '#5d6b7a', 'korkuluk'],
  [/kemer/i, '#7a6f62', 'kemer'],
  [/ta[sş]$/i, '#8d9499', 'taş'],
  [/[çc]ark/i, '#6e7f8c', 'çark'],
  [/engel/i, '#a0604a', 'engel'],
  [/kap[iı]/i, '#3c8f6a', 'kapı'],
  [/blok/i, '#7d8593', 'blok'],
];
const tur = (t) => { for (const [re, renk, ad] of TURLER) if (re.test(t || '')) return { renk, ad }; return { renk: '#888', ad: t || '?' }; };
const duvarMi = (b) => /duvar|gorunmez/i.test(b.tur);
const zeminMi = (b) => /^zemin|cukur/i.test(b.tur);
const tavanMi = (b) => /tavan/i.test(b.tur);
const etiket = (b) => b.id.replace(/^O\d+-/, '').replace(/^AK-/, '');

// önemli nesneler ve görünüşleri
function nesneStil(n) {
  const t = n.tur;
  if (t === 'baslangic') return null; // K0 ile aynı yerde
  if (t === 'kayit') return { renk: '#2f80ed', yazi: n.id === 'K0' ? 'Başla (K0)' : n.id, sekil: 'kutu' };
  if (t === 'kol') return { renk: '#e2a400', yazi: n.id === 'KOL-SU' ? 'Su kolu' : n.id === 'KOL-SAVAK' ? 'Savak kolu' : 'Kol', sekil: 'kutu' };
  if (t.startsWith('saklanma')) return { renk: t.endsWith('yumusak') ? '#58b37a' : '#1e8f4e', yazi: n.id, sekil: 'kutu' };
  if (t === 'tas') return { renk: '#6d7478', yazi: 'Taş', sekil: 'kutu' };
  if (t === 'dusman-baslangic') return { renk: '#c0392b', yazi: 'Dev', sekil: 'kutu' };
  if (t === 'dusman-nobet') return { renk: '#c0392b', yazi: 'Nöbet', sekil: 'kutu' };
  if (t === 'dusman-durma') return { renk: '#c0392b', yazi: 'Dev durur', sekil: 'kutu' };
  if (t === 'dusman-bakis') return { renk: '#c0392b', yazi: 'Bakış', sekil: 'kutu' };
  if (t === 'bitis') return { renk: '#8e44ad', yazi: 'Çıkış', sekil: 'kutu' };
  if (t === 'can-cevap') return { renk: '#d4a017', yazi: '', sekil: 'can' };
  return null; // birikinti, bez, ışık, iz: çizilmez
}
// saklanma alanlarını notlardan oku: "x a–b, y c–d, z e..f"
function alanOku(not) {
  const m = /x ([−\-\d,]+)–([−\-\d,]+).*?z ([−\-\d,]+)\.\.([−\-\d,]+)/.exec(not || '');
  if (!m) return null;
  const s = (v) => parseFloat(v.replace('−', '-').replace(',', '.'));
  return { x0: s(m[1]), x1: s(m[2]), z0: s(m[3]), z1: s(m[4]) };
}
function sar(metin, en) {
  const kel = String(metin).split(/\s+/); const sat = []; let s = '';
  for (const k of kel) { if ((s + ' ' + k).trim().length > en) { sat.push(s.trim()); s = k; } else s += ' ' + k; }
  if (s.trim()) sat.push(s.trim());
  return sat;
}

// ---------- çizim katmanı ----------
function svgBelge(W, H, govde) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Helvetica, Arial, sans-serif">
<defs><marker id="ok" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#1f6fd6"/></marker>
<pattern id="tarama" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#2c7a4b" stroke-width="2"/></pattern>
<pattern id="camur" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.4" fill="#6b5233"/><circle cx="6" cy="6" r="1.1" fill="#6b5233"/></pattern></defs>
<rect width="${W}" height="${H}" fill="#f6f3ec"/>
${govde}
</svg>`;
}
function rozet(x, y, yazi, renk, boy = 12) {
  const w = Math.max(22, yazi.length * boy * 0.62 + 12);
  return `<g><rect x="${x - w / 2}" y="${y - boy * 0.85}" width="${w}" height="${boy * 1.7}" rx="${boy * 0.5}" fill="${renk}" stroke="#fff" stroke-width="1.5"/><text x="${x}" y="${y + boy * 0.38}" font-size="${boy}" font-weight="700" text-anchor="middle" fill="#fff">${kac(yazi)}</text></g>`;
}
function adimNoktasi(x, y, n, r = 10) {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="#1f6fd6" stroke="#fff" stroke-width="1.5"/><text x="${x}" y="${y + r * 0.38}" font-size="${r * 1.05}" font-weight="700" text-anchor="middle" fill="#fff">${n}</text>`;
}
function izgara(p, X, V, a, b, c, d, eksenAdi) {
  // a..b yatay (m), c..d dikey (m); X(m)->px, V(m)->px
  for (let x = Math.ceil(a); x <= b; x++) {
    const k = x % 5 === 0;
    p.push(`<line x1="${X(x)}" y1="${V(c)}" x2="${X(x)}" y2="${V(d)}" stroke="${k ? '#d8d0bf' : '#ebe6db'}" stroke-width="${k ? 1 : 0.5}"/>`);
    if (k) p.push(`<text x="${X(x)}" y="${Math.max(V(c), V(d)) + 15}" font-size="11" text-anchor="middle" fill="#8a8272">x ${x}</text>`);
  }
  for (let v = Math.ceil(Math.min(c, d)); v <= Math.max(c, d); v++) {
    const k = v % 5 === 0 || v === 0;
    p.push(`<line x1="${X(a)}" y1="${V(v)}" x2="${X(b)}" y2="${V(v)}" stroke="${k ? '#d8d0bf' : '#ebe6db'}" stroke-width="${k ? 1 : 0.5}"/>`);
    p.push(`<text x="${X(a) - 5}" y="${V(v) + 4}" font-size="10" text-anchor="end" fill="#9a927f">${eksenAdi}${v}</text>`);
  }
}

// ---------- yukarıdan görünüm ----------
let kirpNo = 0;
function kirpAc(p, y0, y1) { const id = `kirp${kirpNo++}`; p.push(`<clipPath id="${id}"><rect x="0" y="${y0}" width="100000" height="${y1 - y0}"/></clipPath><g clip-path="url(#${id})">`); }
function ustGorunum(p, o) {
  const { X, Z, a, b, c, d, odaId, genel, olcek } = o;
  kirpAc(p, Z(c) - 4, Z(d) + 22);
  izgara(p, X, Z, a, b, c, d, 'z');
  const icinde = (k) => k.x1 > a && k.x0 < b && k.z1 > c && k.z0 < d;
  // oda tabanları
  for (const k of kutular.filter((k) => zeminMi(k) && icinde(k) && !/cukur/i.test(k.tur) && k.y1 > -0.5)) {
    const bu = genel || k.oda === odaId;
    p.push(`<rect x="${X(k.x0)}" y="${Z(k.z0)}" width="${(k.x1 - k.x0) * olcek}" height="${(k.z1 - k.z0) * olcek}" fill="${odaRenk(k.oda)}" fill-opacity="${bu ? 0.95 : 0.4}"/>`);
  }
  // kutular: alçaktan yükseğe
  const liste = kutular.filter(icinde).sort((m, n) => m.y1 - n.y1);
  for (const k of liste) {
    const bu = genel || k.oda === odaId;
    const t = tur(k.tur);
    if (zeminMi(k)) {
      const cukur = /cukur/i.test(k.tur) || k.y1 < -0.5;
      p.push(`<rect x="${X(k.x0)}" y="${Z(k.z0)}" width="${(k.x1 - k.x0) * olcek}" height="${(k.z1 - k.z0) * olcek}" fill="${cukur ? '#3a3a40' : 'none'}" fill-opacity="${cukur ? 0.55 : 0}" stroke="#8d8576" stroke-width="0.6" stroke-opacity="${bu ? 0.6 : 0.25}"/>`);
      if (cukur && bu && !genel) p.push(`<text x="${X((k.x0 + k.x1) / 2)}" y="${Z((k.z0 + k.z1) / 2) + 4}" font-size="11" text-anchor="middle" fill="#fff" font-weight="700">çukur ${sayi(k.y1)} m</text>`);
      continue;
    }
    if (tavanMi(k)) {
      if (!bu) continue;
      p.push(`<rect x="${X(k.x0)}" y="${Z(k.z0)}" width="${(k.x1 - k.x0) * olcek}" height="${(k.z1 - k.z0) * olcek}" fill="none" stroke="#6b6475" stroke-width="1.2" stroke-dasharray="4 3" opacity="0.7"/>`);
      continue;
    }
    const op = bu ? (duvarMi(k) ? 0.95 : 0.9) : 0.3;
    p.push(`<rect x="${X(k.x0)}" y="${Z(k.z0)}" width="${Math.max(1.5, (k.x1 - k.x0) * olcek)}" height="${Math.max(1.5, (k.z1 - k.z0) * olcek)}" fill="${t.renk}" fill-opacity="${op}" stroke="#1d1d1d" stroke-opacity="${bu ? 0.45 : 0.15}" stroke-width="0.7"/>`);
    if (k.hat !== null && k.hat !== undefined && bu) p.push(`<line x1="${X(k.x0)}" y1="${Z(k.hat)}" x2="${X(k.x1)}" y2="${Z(k.hat)}" stroke="#ff7a00" stroke-width="2.5" stroke-dasharray="7 4"/>`);
    const w = (k.x1 - k.x0) * olcek, h = (k.z1 - k.z0) * olcek;
    if (bu && !genel && !duvarMi(k) && w > 40 && h > 14) p.push(`<text x="${X((k.x0 + k.x1) / 2)}" y="${Z((k.z0 + k.z1) / 2) + 4}" font-size="11" text-anchor="middle" fill="#fff" font-weight="700" stroke="#0006" stroke-width="2.5" paint-order="stroke">${kac(etiket(k))} ${sayi(k.y1)} m</text>`);
  }
  // çamur
  for (const n of nesneler.filter((n) => n.tur === 'camur-diz')) {
    const m = /x ([\d,]+)–([\d,]+), z ([−\-\d,]+)\.\.([−\-\d,]+)/.exec(n.not); if (!m) continue;
    const s = (v) => parseFloat(v.replace('−', '-').replace(',', '.'));
    const r = { x0: s(m[1]), x1: s(m[2]), z0: s(m[3]), z1: s(m[4]) };
    p.push(`<rect x="${X(r.x0)}" y="${Z(r.z0)}" width="${(r.x1 - r.x0) * olcek}" height="${(r.z1 - r.z0) * olcek}" fill="url(#camur)" stroke="#6b5233" stroke-dasharray="3 3"/>`);
    if (!genel) p.push(`<text x="${X(r.x0) + 4}" y="${Z(r.z1) - 6}" font-size="12" fill="#5a4228" font-weight="700">çamur</text>`);
  }
  // saklanma alanları
  for (const n of nesneler.filter((n) => n.tur.startsWith('saklanma'))) {
    const r = alanOku(n.not); if (!r || r.x1 < a || r.x0 > b) continue;
    p.push(`<rect x="${X(r.x0)}" y="${Z(r.z0)}" width="${(r.x1 - r.x0) * olcek}" height="${(r.z1 - r.z0) * olcek}" fill="url(#tarama)" fill-opacity="0.55" stroke="#1e8f4e" stroke-width="2"/>`);
  }
  // gürültü alanı
  for (const n of nesneler.filter((n) => n.tur === 'gurultu-alani')) {
    const m = /x ([\d,]+)–([\d,]+)/.exec(n.not); if (!m) continue;
    const x0 = +m[1].replace(',', '.'), x1 = +m[2].replace(',', '.');
    p.push(`<rect x="${X(x0)}" y="${Z(-2.2)}" width="${(x1 - x0) * olcek}" height="${2.8 * olcek}" fill="#5aa0d8" fill-opacity="0.22" stroke="#3b82c4" stroke-dasharray="5 4"/>`);
    p.push(`<text x="${X((x0 + x1) / 2)}" y="${Z(0.6) + 16}" font-size="12" text-anchor="middle" fill="#2a6aa3" font-weight="700">çark gürültüsü: dev duymaz</text>`);
  }
  // kapılar
  for (const k of kapilar) {
    if (!(k.x1 > a && k.x0 < b && k.z1 > c && k.z0 < d)) continue;
    const pencere = /pencere/i.test(k.id);
    const kilitli = !/^a[cç][iı]k|^gecilmez/i.test(k.kilit);
    const renk = pencere ? '#4aa3df' : kilitli ? '#c0392b' : '#1e9e5a';
    p.push(`<rect x="${X(k.x0)}" y="${Z(k.z0)}" width="${Math.max(4, (k.x1 - k.x0) * olcek)}" height="${Math.max(4, (k.z1 - k.z0) * olcek)}" fill="${renk}" stroke="${renk}" stroke-width="2"/>`);
    const ad = pencere ? 'pencere' : k.id + (kilitli ? ' (kilitli)' : '');
    const yatay = k.x1 - k.x0 >= k.z1 - k.z0;
    p.push(`<text x="${X((k.x0 + k.x1) / 2) + (yatay ? 0 : 10)}" y="${yatay ? Z(k.z0) - 5 : Z((k.z0 + k.z1) / 2) + 4}" font-size="${genel ? 11 : 12}" text-anchor="${yatay ? 'middle' : 'start'}" font-weight="700" fill="${renk}" stroke="#f6f3ec" stroke-width="3" paint-order="stroke">${kac(ad)}</text>`);
  }
  // düşman yolları
  const D = Y.dusman || {};
  if (D.devriye?.length) {
    p.push(`<polyline points="${D.devriye.map((n) => `${X(n.x)},${Z(n.z)}`).join(' ')}" fill="none" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="8 5"/>`);
  }
  const kov = /Yol noktaları[^:]*: ([^.]*?\)) ?, orada/.exec(D.kovalamaca || '');
  if (kov) {
    const pts = [...kov[1].matchAll(/\(([\d,]+); ([−\-\d,]+)\)/g)].map((m) => [+m[1].replace(',', '.'), +m[2].replace('−', '-').replace(',', '.')]);
    if (pts.length) p.push(`<polyline points="${pts.map(([x, z]) => `${X(x)},${Z(z)}`).join(' ')}" fill="none" stroke="#c0392b" stroke-width="2" stroke-opacity="0.55" stroke-dasharray="2 5"/>`);
  }
  // rota
  const r = rota.filter((s) => genel || s.oda.split('→').includes(odaId));
  if (r.length) {
    p.push(`<polyline points="${r.map((s) => `${X(s.x)},${Z(s.z)}`).join(' ')}" fill="none" stroke="#1f6fd6" stroke-width="${genel ? 2.5 : 3}" stroke-opacity="0.9" stroke-linejoin="round" marker-mid="url(#ok)"/>`);
  }
  // nesneler
  for (const n of nesneler) {
    const st = nesneStil(n); if (!st || n.x < a || n.x > b || n.z < c || n.z > d) continue;
    if (st.sekil === 'can') { if (!genel) p.push(`<circle cx="${X(n.x)}" cy="${Z(n.z)}" r="7" fill="none" stroke="#d4a017" stroke-width="2.5"/><circle cx="${X(n.x)}" cy="${Z(n.z)}" r="2.5" fill="#d4a017"/>`); continue; }
    if (genel && /bakis|^K[1-8]$/.test(n.tur + n.id) && n.tur !== 'kayit') continue;
    p.push(rozet(X(n.x), Z(n.z) - (genel ? 0 : 16), st.yazi, st.renk, genel ? 10 : 12));
  }
  // adım numaraları (aynı yerdekileri birleştir)
  const yer = new Map();
  for (const s of r) { const k = `${Math.round(X(s.x) / 14)}:${Math.round(Z(s.z) / 14)}`; if (!yer.has(k)) yer.set(k, { s, n: [] }); yer.get(k).n.push(s.adim); }
  for (const { s, n } of yer.values()) {
    const yazi = n.length > 2 ? `${n[0]}–${n.at(-1)}` : n.join(',');
    if (n.length === 1) p.push(adimNoktasi(X(s.x), Z(s.z), yazi, genel ? 8 : 10));
    else p.push(rozet(X(s.x), Z(s.z), yazi, '#1f6fd6', genel ? 9 : 11));
  }
  // oda adları
  for (const oda of odalar) {
    if (!icinde(oda)) continue;
    if (!genel && oda.id !== odaId) { p.push(`<text x="${X(Math.max(a, oda.x0)) + 6}" y="${Z(Math.max(c, oda.z0)) + 16}" font-size="12" fill="#8a8272" font-style="italic">${kac(oda.ad.replace(/ \(.*/, ''))}</text>`); continue; }
    p.push(`<text x="${X(oda.x0) + 8}" y="${Z(oda.z0) + 20}" font-size="${genel ? 14 : 16}" font-weight="700" fill="#2e2a24" stroke="#f6f3ec" stroke-width="3.5" paint-order="stroke">${kac(genel ? oda.id + ' ' + oda.ad.replace(/ \(.*/, '') : oda.ad)}</text>`);
  }
  p.push('</g>');
  // kamera işareti
  p.push(`<text x="${X((a + b) / 2)}" y="${Z(d) + 32}" font-size="13" text-anchor="middle" fill="#6a6252">▲ kamera bu taraftan bakar ▲</text>`);
}

// ---------- yandan görünüm (x-y) ----------
function yanGorunum(p, o) {
  const { X, V, a, b, c, d, odaId, olcek } = o;
  kirpAc(p, V(d) - 26, V(c) + 22);
  izgara(p, X, V, a, b, c, d, '');
  const oda = odalar.find((q) => q.id === odaId);
  // kesit: bu odanın kutuları; uzun ön/arka duvarlar ve tavan çizgi olarak
  const liste = kutular.filter((k) => k.oda === odaId && k.x1 > a && k.x0 < b).sort((m, n) => m.z0 - n.z0);
  for (const k of liste) {
    const t = tur(k.tur);
    const enine = duvarMi(k) && (k.x1 - k.x0) > (k.z1 - k.z0) * 2; // ön/arka duvar
    if (enine) {
      p.push(`<rect x="${X(k.x0)}" y="${V(k.y1)}" width="${(k.x1 - k.x0) * olcek}" height="${(k.y1 - k.y0) * olcek}" fill="#4b4f58" fill-opacity="0.06" stroke="#4b4f58" stroke-opacity="0.35" stroke-width="0.8"/>`);
      continue;
    }
    if (tavanMi(k)) { p.push(`<rect x="${X(k.x0)}" y="${V(k.y1)}" width="${(k.x1 - k.x0) * olcek}" height="${Math.max(2, (k.y1 - k.y0) * olcek)}" fill="#6b6475" fill-opacity="0.45"/>`); continue; }
    const derin = oda ? (oda.z1 - (k.z0 + k.z1) / 2) / Math.max(1, oda.z1 - oda.z0) : 0.5;
    const op = zeminMi(k) ? 0.55 : 0.95 - derin * 0.45;
    p.push(`<rect x="${X(k.x0)}" y="${V(k.y1)}" width="${Math.max(1.5, (k.x1 - k.x0) * olcek)}" height="${Math.max(1.5, (k.y1 - k.y0) * olcek)}" fill="${t.renk}" fill-opacity="${op.toFixed(2)}" stroke="#1d1d1d" stroke-opacity="0.4" stroke-width="0.7"/>`);
    const w = (k.x1 - k.x0) * olcek, h = (k.y1 - k.y0) * olcek;
    if (!duvarMi(k) && !zeminMi(k) && w > 40 && h > 14) p.push(`<text x="${X((k.x0 + k.x1) / 2)}" y="${V((k.y0 + k.y1) / 2) + 4}" font-size="11" text-anchor="middle" fill="#fff" font-weight="700" stroke="#0006" stroke-width="2.5" paint-order="stroke">${kac(etiket(k))}</text>`);
  }
  // kapılar
  const kullanilan = [];
  for (const k of kapilar) {
    if (!(k.x1 > a && k.x0 < b) || !(k.nereden === odaId || k.nereye === odaId || (k.nereden || '').includes(odaId))) continue;
    const pencere = /pencere/i.test(k.id);
    const kilitli = !/^a[cç][iı]k|^gecilmez/i.test(k.kilit);
    const renk = pencere ? '#4aa3df' : kilitli ? '#c0392b' : '#1e9e5a';
    p.push(`<rect x="${X(k.x0)}" y="${V(k.y1)}" width="${Math.max(4, (k.x1 - k.x0) * olcek)}" height="${(k.y1 - k.y0) * olcek}" fill="${renk}" fill-opacity="0.12" stroke="${renk}" stroke-width="2.5"/>`);
    let ey = V(k.y1) - 5; const ex = X((k.x0 + k.x1) / 2);
    while (kullanilan.some(([ux, uy]) => Math.abs(ux - ex) < 90 && Math.abs(uy - ey) < 14)) ey -= 16;
    kullanilan.push([ex, ey]);
    const yon = { arka: 'arka duvarda', on: 'ön duvarda', sag: 'sağ duvarda', sol: 'sol duvarda' }[k.duvar] || k.duvar;
    p.push(`<text x="${ex}" y="${ey}" font-size="12" text-anchor="middle" font-weight="700" fill="${renk}" stroke="#f6f3ec" stroke-width="3" paint-order="stroke">${kac(pencere ? 'pencere' : k.id)} (${yon})</text>`);
  }
  // rota
  const r = rota.filter((s) => s.oda.split('→').includes(odaId));
  if (r.length) p.push(`<polyline points="${r.map((s) => `${X(s.x)},${V(s.y + 0.55)}`).join(' ')}" fill="none" stroke="#1f6fd6" stroke-width="3" stroke-opacity="0.9" stroke-linejoin="round" marker-mid="url(#ok)"/>`);
  for (const n of nesneler) {
    const st = nesneStil(n); if (!st || st.sekil === 'can' || n.x < a || n.x > b) continue;
    if (!(n.x >= oda.x0 - 0.5 && n.x <= oda.x1 + 0.5 && n.z >= oda.z0 - 1 && n.z <= oda.z1 + 1)) continue;
    p.push(rozet(X(n.x), V(n.y + 1.45), st.yazi, st.renk, 11));
  }
  const yer = new Map();
  for (const s of r) { const k = `${Math.round(X(s.x) / 14)}:${Math.round(V(s.y) / 14)}`; if (!yer.has(k)) yer.set(k, { s, n: [] }); yer.get(k).n.push(s.adim); }
  for (const { s, n } of yer.values()) {
    const yazi = n.length > 2 ? `${n[0]}–${n.at(-1)}` : n.join(',');
    if (n.length === 1) p.push(adimNoktasi(X(s.x), V(s.y + 0.55), yazi, 10)); else p.push(rozet(X(s.x), V(s.y + 0.55), yazi, '#1f6fd6', 11));
  }
  p.push('</g>');
  // Çınar boy ölçeği
  const zy = oda ? oda.zemin : 0;
  p.push(`<g><rect x="${X(b) - 0.45 * olcek - 6}" y="${V(zy + 1.1)}" width="${0.45 * olcek}" height="${1.1 * olcek}" rx="3" fill="#1f6fd6" opacity="0.75"/><text x="${X(b) - 0.45 * olcek - 10}" y="${V(zy + 0.55)}" font-size="11" text-anchor="end" fill="#1f6fd6" font-weight="700">Çınar 1,1 m</text></g>`);
  if (oda) p.push(`<text x="${X(a)}" y="${V(d) - 8}" font-size="12" fill="#6a6252">Zemin ${sayi(oda.zemin)} m · tavan ${sayi(oda.tavan)} m · oda derinliği ${sayi(oda.z1 - oda.z0)} m · arka ve ön duvarlar saydam çizildi</text>`);
}

// ---------- derinlik kesiti (z-y), x sabit ----------
function kesit(p, o) {
  const { Zx, V, xK, c, d, y0, y1, olcek, baslik } = o;
  for (let z = Math.ceil(c); z <= d; z++) p.push(`<line x1="${Zx(z)}" y1="${V(y0)}" x2="${Zx(z)}" y2="${V(y1)}" stroke="${z % 5 === 0 ? '#d8d0bf' : '#ebe6db'}" stroke-width="0.6"/>`);
  for (let y = Math.ceil(y0); y <= y1; y++) p.push(`<line x1="${Zx(c)}" y1="${V(y)}" x2="${Zx(d)}" y2="${V(y)}" stroke="${y === 0 ? '#c9bfa9' : '#ebe6db'}" stroke-width="0.6"/><text x="${Zx(c) - 5}" y="${V(y) + 4}" font-size="10" text-anchor="end" fill="#9a927f">${y} m</text>`);
  for (let z = Math.ceil(c / 2) * 2; z <= d; z += 2) p.push(`<text x="${Zx(z)}" y="${V(y0) + 15}" font-size="10" text-anchor="middle" fill="#8a8272">z ${z}</text>`);
  for (const oda of odalar) if (oda.x0 <= xK && oda.x1 >= xK) {
    p.push(`<rect x="${Zx(oda.z0)}" y="${V(oda.tavan)}" width="${(oda.z1 - oda.z0) * olcek}" height="${(oda.tavan - oda.zemin) * olcek}" fill="${odaRenk(oda.id)}" fill-opacity="0.8"/>`);
    p.push(`<text x="${Zx((oda.z0 + oda.z1) / 2)}" y="${V(oda.tavan) + 16}" font-size="12" text-anchor="middle" font-weight="700" fill="#2e2a24">${kac(oda.id + ' ' + oda.ad.replace(/ \(.*/, ''))}</text>`);
  }
  for (const k of kutular.filter((k) => k.x0 <= xK && k.x1 >= xK).sort((m, n) => m.x0 - n.x0)) {
    const t = tur(k.tur);
    p.push(`<rect x="${Zx(k.z0)}" y="${V(k.y1)}" width="${Math.max(1.5, (k.z1 - k.z0) * olcek)}" height="${Math.max(1.5, (k.y1 - k.y0) * olcek)}" fill="${t.renk}" fill-opacity="${tavanMi(k) ? 0.5 : 0.9}" stroke="#1d1d1d" stroke-opacity="0.35" stroke-width="0.6"/>`);
  }
  for (const k of kapilar.filter((k) => k.x0 <= xK + 0.8 && k.x1 >= xK - 0.8)) {
    const renk = /pencere/i.test(k.id) ? '#4aa3df' : !/^a[cç][iı]k|^gecilmez/i.test(k.kilit) ? '#c0392b' : '#1e9e5a';
    p.push(`<rect x="${Zx(k.z0) - 2}" y="${V(k.y1)}" width="${Math.max(5, (k.z1 - k.z0) * olcek + 4)}" height="${(k.y1 - k.y0) * olcek}" fill="${renk}" fill-opacity="0.85"/><text x="${Zx((k.z0 + k.z1) / 2)}" y="${V(k.y1) - 4}" font-size="11" text-anchor="middle" font-weight="700" fill="${renk}">${kac(/pencere/i.test(k.id) ? 'pencere' : k.id)}</text>`);
  }
  p.push(`<text x="${Zx(c)}" y="${V(y1) - 10}" font-size="14" font-weight="700" fill="#2e2a24">${kac(baslik)}</text>`);
  p.push(`<text x="${Zx(d)}" y="${V(y1) - 10}" font-size="12" text-anchor="end" fill="#6a6252">◀ arka (derin) · ön (kamera) ▶</text>`);
}

// ---------- sayfalar ----------
const sayfalar = [];
const PAD = 70;

// genel
{
  const a = Math.min(...odalar.map((o) => o.x0)) - 1, b = Math.max(...odalar.map((o) => o.x1)) + 1;
  const c = Math.min(...odalar.map((o) => o.z0)) - 1, d = Math.max(...odalar.map((o) => o.z1)) + 1;
  const olcek = 2300 / (b - a);
  const W = Math.round((b - a) * olcek) + PAD * 2;
  const ustH = (d - c) * olcek;
  const kesitOlcek = 34, kY0 = -3.5, kY1 = 7;
  const kesitH = (kY1 - kY0) * kesitOlcek;
  const ustY = 110, kesitY = ustY + ustH + 110;
  const H = Math.round(kesitY + kesitH + 150);
  const p = [];
  p.push(`<text x="${PAD}" y="42" font-size="28" font-weight="700" fill="#222">Gri kutu — bütün bölüm, yukarıdan</text>`);
  p.push(`<text x="${PAD}" y="70" font-size="15" fill="#555">Mavi çizgi: oyuncunun yolu (48 adım, yaklaşık ${Math.round(rota.reduce((t, s) => t + s.sure_sn, 0) / 6) / 10} dk). Kırmızı kesik çizgi: Değirmenci'nin devriyesi; noktalı: kovalamaca yolu. Turuncu kesik çizgi: derinlik kilidi.</text>`);
  ustGorunum(p, { X: (x) => PAD + (x - a) * olcek, Z: (z) => ustY + (z - c) * olcek, a, b, c, d, genel: true, olcek });
  // iki kesit yan yana
  const k1c = -19, k1d = 5, k2c = -13, k2d = 4;
  const genis1 = (k1d - k1c) * kesitOlcek, genis2 = (k2d - k2c) * kesitOlcek;
  const sol1 = PAD + 20, sol2 = sol1 + genis1 + 140;
  const V = (y) => kesitY + (kY1 - y) * kesitOlcek;
  kesit(p, { Zx: (z) => sol1 + (z - k1c) * kesitOlcek, V, xK: 20.2, c: k1c, d: k1d, y0: kY0, y1: kY1, olcek: kesitOlcek, baslik: 'Derinlik kesiti x = 20,2 (sağdan bakış): avlu → ambar → çark kuyusu' });
  kesit(p, { Zx: (z) => sol2 + (z - k2c) * kesitOlcek, V, xK: 40.2, c: k2c, d: k2d, y0: kY0, y1: kY1, olcek: kesitOlcek, baslik: 'Derinlik kesiti x = 40,2: çark odası → taş odası → kanal' });
  // lejant
  const lj = [['#1f6fd6', 'oyuncunun yolu, numaralı adımlar'], ['#c0392b', 'düşman yolu / kilitli kapı'], ['#1e9e5a', 'açık kapı'], ['#1e8f4e', 'saklanma yeri (taralı)'], ['#ff7a00', 'derinlik kilidi (düşmek yok)'], ['#4aa3df', 'pencere (geçilmez)'], ['#e2a400', 'kol'], ['#d4a017', 'çan cevabının gösterdiği yer']];
  lj.forEach(([r, t], i) => { const x = PAD + (i % 4) * 520, y = H - 70 + Math.floor(i / 4) * 24; p.push(`<rect x="${x}" y="${y - 12}" width="16" height="14" fill="${r}"/><text x="${x + 24}" y="${y}" font-size="14" fill="#333">${t}</text>`); });
  sayfalar.push({ ad: '00-genel', W, H, svg: svgBelge(W, H, p.join('\n')) });
}

// odalar
odalar.forEach((oda, i) => {
  const a = oda.x0 - 1.5, b = oda.x1 + 1.5, c = oda.z0 - 1.2, d = oda.z1 + 1.2;
  const ilgili = kutular.filter((k) => k.oda === oda.id);
  const y0 = Math.min(oda.zemin, ...ilgili.map((k) => k.y0)) - 0.3, y1 = Math.max(oda.tavan, ...ilgili.map((k) => k.y1)) + 0.6;
  const olcek = Math.min(80, 1700 / (b - a));
  const W = Math.round((b - a) * olcek) + PAD * 2 + 20;
  const amacSat = sar(oda.amac, Math.floor((W - PAD * 2) / 8.2));
  const ustY = 120 + amacSat.length * 19, ustH = (d - c) * olcek;
  const yanY = ustY + ustH + 120, yanH = (y1 - y0) * olcek;
  const adimlar = rota.filter((s) => s.oda.split('→').includes(oda.id));
  const satirlar = adimlar.flatMap((s) => sar(`${s.adim}. ${s.eylem} (${s.sure_sn} sn)`, Math.floor((W - PAD * 2) / 8.6)).map((t, j) => ({ t, ilk: j === 0 })));
  const listeY = yanY + yanH + 80;
  const H = Math.round(listeY + satirlar.length * 22 + 70);
  const p = [];
  p.push(`<text x="${PAD}" y="44" font-size="28" font-weight="700" fill="#222">${i + 1}. ${kac(oda.ad)}</text>`);
  amacSat.forEach((t, j) => p.push(`<text x="${PAD}" y="${72 + j * 19}" font-size="14" fill="#4a453c">${kac(t)}</text>`));
  p.push(`<text x="${PAD}" y="${ustY - 14}" font-size="16" font-weight="700" fill="#333">YUKARIDAN</text>`);
  ustGorunum(p, { X: (x) => PAD + (x - a) * olcek, Z: (z) => ustY + (z - c) * olcek, a, b, c, d, odaId: oda.id, olcek });
  p.push(`<text x="${PAD}" y="${yanY - 30}" font-size="16" font-weight="700" fill="#333">YANDAN (kameranın gördüğü gibi; arkadaki eşya daha soluk)</text>`);
  yanGorunum(p, { X: (x) => PAD + (x - a) * olcek, V: (y) => yanY + (y1 - y) * olcek, a, b, c: y0, d: y1, odaId: oda.id, olcek });
  p.push(`<text x="${PAD}" y="${listeY - 14}" font-size="16" font-weight="700" fill="#333">ADIMLAR</text>`);
  satirlar.forEach((s, j) => p.push(`<text x="${PAD + (s.ilk ? 0 : 22)}" y="${listeY + 8 + j * 22}" font-size="15" fill="#2e2a24">${kac(s.t)}</text>`));
  sayfalar.push({ ad: `${String(i + 1).padStart(2, '0')}-${oda.id}`, W, H, svg: svgBelge(W, H, p.join('\n')) });
});

const { chromium } = require('playwright');
const tarayici = await chromium.launch();
const sayfa = await tarayici.newPage({ deviceScaleFactor: 2 });
for (const s of sayfalar) {
  writeFileSync(join(cikti, `${s.ad}.svg`), s.svg);
  await sayfa.setViewportSize({ width: s.W, height: s.H });
  await sayfa.setContent(`<html><body style="margin:0">${s.svg}</body></html>`);
  await sayfa.screenshot({ path: join(cikti, `${s.ad}.png`) });
  console.log('yazıldı', s.ad, s.W, 'x', s.H);
}
await tarayici.close();
