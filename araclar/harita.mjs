// Bölüm haritası çizici: yerleşim JSON'undan yukarıdan (x-z) ve yandan (x-y) görünüm çizer.
// Kullanım: node araclar/harita.mjs <yerlesim.json> <çıktı klasörü>
// Her oda için bir PNG (üstte yukarıdan, altta yandan), bir de bütün bölümün genel PNG'si.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const [, , girdi, cikti] = process.argv;
if (!girdi || !cikti) { console.error('kullanım: node araclar/harita.mjs <yerlesim.json> <klasör>'); process.exit(1); }
mkdirSync(cikti, { recursive: true });
const Y = JSON.parse(readFileSync(girdi, 'utf8'));

// ---- renkler: tür adına göre ----
const TURLER = [
  [/zemin|taban|kat|döşeme|doseme|platform/i, '#8f8a80', 'zemin'],
  [/duvar/i, '#4b4f58', 'duvar'],
  [/tavan/i, '#6b6475', 'tavan'],
  [/kiri[sş]|kalas|boru/i, '#c9882b', 'kiriş (derinlik kilitli)'],
  [/sand[iı]k/i, '#b5652b', 'sandık'],
  [/raf/i, '#7d9a5a', 'raf'],
  [/masa|tezgah|tezgâh/i, '#8a6a4a', 'masa'],
  [/çuval|cuval/i, '#a89a6a', 'çuval'],
  [/kanal|baca|delik/i, '#5f7f99', 'kanal'],
  [/basamak|merdiven|ad[iı]m/i, '#9a8f7a', 'basamak'],
  [/çamur|camur/i, '#5a4630', 'çamur'],
  [/engel/i, '#a0604a', 'engel'],
  [/kap[iı]/i, '#3c8f6a', 'kapı'],
  [/blok|kutu|dolap/i, '#79808c', 'blok'],
];
function tur(t) { for (const [re, renk, ad] of TURLER) if (re.test(t || '')) return { renk, ad }; return { renk: '#888', ad: t || '?' }; }
const NESNE = [
  [/ba[sş]lang/i, '#2f80ed', 'B'], [/kontrol|K\d/i, '#2f80ed', 'K'], [/kol|şalter|salter/i, '#e2b100', 'Kol'],
  [/çan|can_|cevap/i, '#d4a017', 'Çan'], [/sakl/i, '#27ae60', 'S'], [/ta[sş]/i, '#7f8c8d', 'Taş'],
  [/d[uü][sş]man/i, '#c0392b', 'D'], [/biti[sş]/i, '#8e44ad', 'Son'],
];
function nesneStil(n) { const s = `${n.tur} ${n.id}`; for (const [re, renk, k] of NESNE) if (re.test(s)) return { renk, k }; return { renk: '#555', k: '•' }; }
const kac = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// ---- sınırlar ----
function sinir(kutular, odalar) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const b of [...kutular, ...odalar.map((o) => ({ x0: o.x0, x1: o.x1, z0: o.z0, z1: o.z1, y0: o.zemin, y1: o.tavan }))]) {
    x0 = Math.min(x0, b.x0); x1 = Math.max(x1, b.x1); y0 = Math.min(y0, b.y0); y1 = Math.max(y1, b.y1); z0 = Math.min(z0, b.z0); z1 = Math.max(z1, b.z1);
  }
  return { x0, x1, y0, y1, z0, z1 };
}
const kesisir = (b, s) => b.x1 > s.x0 && b.x0 < s.x1;

// ---- bir panel: yukarıdan + yandan ----
function panel({ baslik, alt, s, olcek, kutular, kapilar, nesneler, rota, odalar, dusman, genel }) {
  const PAD = 56, ARA = 70, BAS = 64;
  const W = Math.round((s.x1 - s.x0) * olcek) + PAD * 2;
  const hUst = Math.round((s.z1 - s.z0) * olcek);
  const hYan = Math.round((s.y1 - s.y0) * olcek);
  const H = BAS + hUst + ARA + hYan + PAD + 120;
  const ustY = BAS + 20, yanY = ustY + hUst + ARA;
  // yukarıdan: x sağa, z aşağı doğru artar (alt kenar = kameraya yakın)
  const UX = (x) => PAD + (x - s.x0) * olcek;
  const UZ = (z) => ustY + (z - s.z0) * olcek;
  // yandan: y yukarı
  const YY = (y) => yanY + (s.y1 - y) * olcek;
  const p = [];
  p.push(`<rect width="${W}" height="${H}" fill="#f4f1ea"/>`);
  p.push(`<text x="${PAD}" y="30" font-size="22" font-weight="700" fill="#222">${kac(baslik)}</text>`);
  if (alt) p.push(`<text x="${PAD}" y="52" font-size="13" fill="#555">${kac(alt)}</text>`);
  p.push(`<text x="${W - PAD}" y="${ustY - 6}" font-size="13" text-anchor="end" fill="#444">YUKARIDAN (alt kenar kameraya yakın)</text>`);
  p.push(`<text x="${W - PAD}" y="${yanY - 6}" font-size="13" text-anchor="end" fill="#444">YANDAN (kameradan bakış)</text>`);
  // ızgara: 1 m ince, 5 m kalın
  const izgara = (y0, h, yuk) => {
    for (let x = Math.ceil(s.x0); x <= s.x1; x++) {
      const k = x % 5 === 0;
      p.push(`<line x1="${UX(x)}" y1="${y0}" x2="${UX(x)}" y2="${y0 + h}" stroke="${k ? '#cfc8b8' : '#e6e1d6'}" stroke-width="${k ? 1 : 0.5}"/>`);
      if (k) p.push(`<text x="${UX(x)}" y="${y0 + h + 14}" font-size="10" text-anchor="middle" fill="#888">${x}</text>`);
    }
    if (yuk === 'z') for (let z = Math.ceil(s.z0); z <= s.z1; z++) {
      p.push(`<line x1="${PAD}" y1="${UZ(z)}" x2="${W - PAD}" y2="${UZ(z)}" stroke="${z % 5 === 0 ? '#cfc8b8' : '#e6e1d6'}" stroke-width="0.5"/>`);
      p.push(`<text x="${PAD - 6}" y="${UZ(z) + 3}" font-size="9" text-anchor="end" fill="#999">z${z}</text>`);
    } else for (let y = Math.ceil(s.y0); y <= s.y1; y++) {
      p.push(`<line x1="${PAD}" y1="${YY(y)}" x2="${W - PAD}" y2="${YY(y)}" stroke="${y === 0 ? '#b8ae9a' : '#e6e1d6'}" stroke-width="${y === 0 ? 1 : 0.5}"/>`);
      p.push(`<text x="${PAD - 6}" y="${YY(y) + 3}" font-size="9" text-anchor="end" fill="#999">${y}m</text>`);
    }
  };
  izgara(ustY, hUst, 'z');
  izgara(yanY, hYan, 'y');

  // odalar (yukarıdan çerçeve, yandan zemin-tavan çerçevesi)
  for (const o of odalar) {
    p.push(`<rect x="${UX(o.x0)}" y="${UZ(o.z0)}" width="${(o.x1 - o.x0) * olcek}" height="${(o.z1 - o.z0) * olcek}" fill="#ffffff" fill-opacity="0.55" stroke="#9b927f" stroke-dasharray="6 4"/>`);
    p.push(`<rect x="${UX(o.x0)}" y="${YY(o.tavan)}" width="${(o.x1 - o.x0) * olcek}" height="${(o.tavan - o.zemin) * olcek}" fill="none" stroke="#b5ab96" stroke-dasharray="6 4"/>`);
    if (!genel) p.push(`<text x="${UX(o.x0) + 6}" y="${YY(o.tavan) + 14}" font-size="12" fill="#7a705e">${kac(o.ad)} · zemin ${o.zemin} m · tavan ${o.tavan} m · derinlik ${(o.z1 - o.z0).toFixed(1)} m</text>`);
  }

  // kutular yukarıdan: alçaktan yükseğe sırala (üstteki görünür)
  const ust = [...kutular].sort((a, b) => a.y1 - b.y1);
  for (const b of ust) {
    const t = tur(b.tur);
    const tavanMi = /tavan/i.test(b.tur);
    const zeminMi = /zemin|taban|döşeme|doseme/i.test(b.tur);
    p.push(`<rect x="${UX(b.x0)}" y="${UZ(b.z0)}" width="${Math.max(1, (b.x1 - b.x0) * olcek)}" height="${Math.max(1, (b.z1 - b.z0) * olcek)}" fill="${t.renk}" fill-opacity="${tavanMi ? 0.15 : zeminMi ? 0.22 + Math.min(0.5, Math.max(0, b.y1) * 0.12) : 0.85}" stroke="#222" stroke-opacity="0.35" stroke-width="0.7" ${tavanMi ? 'stroke-dasharray="3 3"' : ''}/>`);
    if (b.hat !== null && b.hat !== undefined) p.push(`<line x1="${UX(b.x0)}" y1="${UZ(b.hat)}" x2="${UX(b.x1)}" y2="${UZ(b.hat)}" stroke="#e67e22" stroke-width="2" stroke-dasharray="5 3"/>`);
    const w = (b.x1 - b.x0) * olcek, h = (b.z1 - b.z0) * olcek;
    if (!genel && w > 26 && h > 12 && !/zemin|duvar|tavan/i.test(b.tur)) p.push(`<text x="${UX((b.x0 + b.x1) / 2)}" y="${UZ((b.z0 + b.z1) / 2) + 4}" font-size="10" text-anchor="middle" fill="#fff">${kac(b.id)} ↑${+b.y1.toFixed(2)}</text>`);
  }
  // kutular yandan: arkadan öne (arka soluk)
  const yan = [...kutular].sort((a, b) => a.z1 - b.z1);
  for (const b of yan) {
    const t = tur(b.tur);
    const arka = (s.z1 - (b.z0 + b.z1) / 2) / Math.max(1, s.z1 - s.z0); // 0 ön, 1 arka
    const duvar = /duvar/i.test(b.tur);
    const yanDuvar = duvar && b.x1 - b.x0 < 0.6;
    const op = duvar && !yanDuvar ? 0.1 : 0.85 - arka * 0.45;
    p.push(`<rect x="${UX(b.x0)}" y="${YY(b.y1)}" width="${Math.max(1, (b.x1 - b.x0) * olcek)}" height="${Math.max(1, (b.y1 - b.y0) * olcek)}" fill="${t.renk}" fill-opacity="${op.toFixed(2)}" stroke="#222" stroke-opacity="0.3" stroke-width="0.6"/>`);
    const w = (b.x1 - b.x0) * olcek, h = (b.y1 - b.y0) * olcek;
    if (!genel && w > 26 && h > 12 && !/zemin|duvar|tavan/i.test(b.tur)) p.push(`<text x="${UX((b.x0 + b.x1) / 2)}" y="${YY((b.y0 + b.y1) / 2) + 4}" font-size="10" text-anchor="middle" fill="#fff">${kac(b.id)}</text>`);
  }
  for (const o of odalar) p.push(`<text x="${UX(o.x0) + 6}" y="${UZ(o.z0) + 16}" font-size="${genel ? 13 : 15}" font-weight="700" fill="#3d372e" stroke="#f4f1ea" stroke-width="3" paint-order="stroke">${kac(o.ad)}</text>`);
  // kapılar
  for (const d of kapilar) {
    const kilitli = d.kilit && !/^a[cç][iı]k$/i.test(d.kilit);
    const renk = kilitli ? '#c0392b' : '#27ae60';
    p.push(`<rect x="${UX(d.x0)}" y="${UZ(d.z0)}" width="${Math.max(3, (d.x1 - d.x0) * olcek)}" height="${Math.max(3, (d.z1 - d.z0) * olcek)}" fill="${renk}" fill-opacity="0.75" stroke="${renk}" stroke-width="2"/>`);
    p.push(`<rect x="${UX(d.x0)}" y="${YY(d.y1)}" width="${Math.max(3, (d.x1 - d.x0) * olcek)}" height="${Math.max(3, (d.y1 - d.y0) * olcek)}" fill="none" stroke="${renk}" stroke-width="2.5"/>`);
    if (!genel) {
      p.push(`<text x="${UX((d.x0 + d.x1) / 2)}" y="${UZ(d.z0) - 4}" font-size="11" text-anchor="middle" font-weight="700" fill="${renk}">${kac(d.id)}${kilitli ? ' 🔒' : ''}</text>`);
      p.push(`<text x="${UX((d.x0 + d.x1) / 2)}" y="${YY(d.y1) - 4}" font-size="11" text-anchor="middle" font-weight="700" fill="${renk}">${kac(d.id)}</text>`);
    }
  }
  // düşman devriyesi (yukarıdan)
  if (dusman?.devriye?.length) {
    const pts = dusman.devriye.map((n) => `${UX(n.x)},${UZ(n.z)}`).join(' ');
    p.push(`<polyline points="${pts}" fill="none" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="8 5" opacity="0.8"/>`);
    for (const n of dusman.devriye) p.push(`<circle cx="${UX(n.x)}" cy="${UZ(n.z)}" r="3.5" fill="#c0392b"/>`);
  }
  // rota
  if (rota.length) {
    const ptsU = rota.map((r) => `${UX(r.x)},${UZ(r.z)}`).join(' ');
    const ptsY = rota.map((r) => `${UX(r.x)},${YY(r.y + 0.55)}`).join(' ');
    p.push(`<polyline points="${ptsU}" fill="none" stroke="#2f80ed" stroke-width="2.5" opacity="0.85" marker-mid="url(#ok)" marker-end="url(#ok)"/>`);
    p.push(`<polyline points="${ptsY}" fill="none" stroke="#2f80ed" stroke-width="2.5" opacity="0.85" marker-mid="url(#ok)" marker-end="url(#ok)"/>`);
    for (const r of rota) {
      p.push(`<circle cx="${UX(r.x)}" cy="${UZ(r.z)}" r="${genel ? 6 : 9}" fill="#2f80ed"/><text x="${UX(r.x)}" y="${UZ(r.z) + 3.5}" font-size="${genel ? 8 : 10}" text-anchor="middle" fill="#fff" font-weight="700">${r.adim}</text>`);
      p.push(`<circle cx="${UX(r.x)}" cy="${YY(r.y + 0.55)}" r="${genel ? 6 : 9}" fill="#2f80ed"/><text x="${UX(r.x)}" y="${YY(r.y + 0.55) + 3.5}" font-size="${genel ? 8 : 10}" text-anchor="middle" fill="#fff" font-weight="700">${r.adim}</text>`);
    }
  }
  // nesneler
  for (const n of nesneler) {
    const st = nesneStil(n);
    const et = /^K\d/.test(n.id) ? n.id : st.k;
    for (const [cx, cy] of [[UX(n.x), UZ(n.z)], [UX(n.x), YY(n.y + 0.3)]]) {
      p.push(`<rect x="${cx - 13}" y="${cy - 9}" width="26" height="18" rx="5" fill="${st.renk}" stroke="#fff" stroke-width="1.5"/><text x="${cx}" y="${cy + 4}" font-size="10" text-anchor="middle" fill="#fff" font-weight="700">${kac(et)}</text>`);
    }
  }
  // Çınar boyu ölçeği
  p.push(`<g transform="translate(${W - PAD - 0.5 * olcek - 4},${YY(odalar.length === 1 ? odalar[0].zemin : 0) - 1.1 * olcek})"><rect width="${0.5 * olcek}" height="${1.1 * olcek}" fill="#2f80ed" opacity="0.7"/><text x="-4" y="${1.1 * olcek / 2}" font-size="10" text-anchor="end" fill="#2f80ed">Çınar 1,1 m</text></g>`);
  // açıklama
  const ay = yanY + hYan + 40;
  const lejant = [['#2f80ed', 'rota (numaralı adımlar)'], ['#c0392b', 'düşman devriyesi / kilitli kapı'], ['#27ae60', 'açık kapı / saklanma'], ['#e67e22', 'derinlik kilidi hattı'], ['#e2b100', 'kol'], ['#d4a017', 'çan cevabı']];
  lejant.forEach(([r, t], i) => { const x = PAD + (i % 3) * 300, y = ay + Math.floor(i / 3) * 20; p.push(`<rect x="${x}" y="${y - 10}" width="14" height="12" fill="${r}"/><text x="${x + 20}" y="${y}" font-size="12" fill="#333">${t}</text>`); });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Helvetica, Arial, sans-serif">
<defs><marker id="ok" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#2f80ed"/></marker></defs>
${p.join('\n')}
</svg>`;
  return { svg, W, H };
}

// ---- çiz ----
const odalar = Y.odalar || [], kutular = Y.kutular || [], kapilar = Y.kapilar || [], nesneler = Y.nesneler || [], rota = Y.rota || [];
const hepsi = sinir(kutular, odalar);
const ciktilar = [];
const genelOlcek = Math.min(14, 2400 / (hepsi.x1 - hepsi.x0));
ciktilar.push({ ad: '00-genel', ...panel({ baslik: 'Bütün bölüm', alt: Y.ozet?.slice(0, 160), s: hepsi, olcek: genelOlcek, kutular, kapilar, nesneler, rota, odalar, dusman: Y.dusman, genel: true }) });
odalar.forEach((o, i) => {
  const s0 = { x0: o.x0 - 2, x1: o.x1 + 2 };
  const ilgili = kutular.filter((b) => kesisir(b, s0));
  const s = sinir(ilgili, [o]);
  s.x0 = s0.x0; s.x1 = s0.x1; s.z0 = Math.min(s.z0, o.z0) - 0.5; s.z1 = Math.max(s.z1, o.z1) + 0.5; s.y0 = Math.min(s.y0, o.zemin) - 0.5; s.y1 = Math.max(s.y1, o.tavan) + 0.5;
  const olcek = Math.min(70, 1600 / (s.x1 - s.x0));
  const ic = (n) => n.x >= s.x0 && n.x <= s.x1;
  const r = rota.filter((r) => ic(r));
  const altMetin = `${o.amac} · Kamera: ${o.kamera}`;
  ciktilar.push({ ad: `${String(i + 1).padStart(2, '0')}-${o.id}`, ...panel({ baslik: `${i + 1}. ${o.ad}`, alt: altMetin.length > 200 ? altMetin.slice(0, 197) + '…' : altMetin, s, olcek, kutular: ilgili, kapilar: kapilar.filter((d) => kesisir(d, s)), nesneler: nesneler.filter(ic), rota: r, odalar: [o], dusman: Y.dusman }) });
});

const { chromium } = require('playwright');
const tarayici = await chromium.launch();
const sayfa = await tarayici.newPage({ deviceScaleFactor: 2 });
for (const c of ciktilar) {
  writeFileSync(join(cikti, `${c.ad}.svg`), c.svg);
  await sayfa.setViewportSize({ width: c.W, height: c.H });
  await sayfa.setContent(`<html><body style="margin:0">${c.svg}</body></html>`);
  await sayfa.screenshot({ path: join(cikti, `${c.ad}.png`) });
  console.log('yazıldı', c.ad, c.W, 'x', c.H);
}
await tarayici.close();
