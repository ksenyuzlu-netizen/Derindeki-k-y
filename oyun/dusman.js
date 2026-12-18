// Değirmenci (gri kutuda "duyan düşman"; TASARIM 5.1, 5.3 ve oda düzeni).
// Durumlar: bekle → devriye → kusku → yuru → arama → (devriye ya da nöbet) ; görürse kusku → av ;
// av → yakaladi. Savak kolu çekilince: kusku (≤0,2 sn) → nöbete yürür → nobet.
// Kovalamaca: savak eşiği geçilince 0,5 sn kuşku → av; yol noktalarını izler (köşe kesmez),
// gürültü alanında Çınar'ı kaybedince durma çizgisinde kalır (dur).
// Algı ve yakalama yalnız Çınar onun odasındayken (kovalamaca dışında O3; kovalamacada O3 + O6).
// İşitme 3B; taş dönerken O3'te, dış çarkın gürültü alanında hiçbir sesi duymaz. Rastgelelik yok.

import { DUSMAN as D, ADIM } from './sabitler.js';

const AV_HAZIRLIK = 0.7; // kuşku 0,8 + 0,7 = görülen Çınar'a en az 1,5 sn kaçış (Ö29)
const DONUS_SURE = 1.0; // sese 1 sn içinde döner (Ö27)
const KAYIP_UZAK = 14;
const EPS = 1e-6;

export function dusmanKur(t, kurulum, d) {
  const k = kurulum || {};
  const e = {
    x: k.x ?? t.x, y: t.y, z: k.z ?? t.z,
    bx: 1, bz: 0, // baktığı yön (birim)
    yon: 1,
    durum: 'devriye',
    sebep: null,
    sure: 0,
    bekle: 0,
    gorSure: 0,
    hedef: { x: k.x ?? t.x, z: k.z ?? t.z },
    sira: k.sira ?? 0,
    aramaYerleri: [],
    aramaSure: 0,
    bakma: 0,
    avSure: 0,
    kayipSure: 0,
    adimSayac: 0,
    hareket: 0,
    yolS: 0, // kovalamaca yolunda alınan yol (m)
    yolda: false,
    nobetCagir: false,
    tasiTasindi: false,
  };
  if (k.bak) yonVer(e, k.bak.x, k.bak.z);
  const durum = k.durum || 'devriye';
  if (durum === 'bekle') { e.durum = 'bekle'; }
  else if (durum === 'nobet') { e.durum = 'nobet'; yonVer(e, t.nobet.bak.x, t.nobet.bak.z); }
  else if (durum === 'kovalamaca') { e.durum = 'kusku'; e.sebep = 'kovalamaca'; yonVer(e, t.nobet.bak.x, t.nobet.bak.z); }
  else if (durum === 'av') {
    e.durum = 'av';
    e.avSure = AV_HAZIRLIK;
    e.yolda = true;
    e.yolS = yolIzdusum(t.yol, e.x, e.z);
    const n = yolNokta(t.yol, e.yolS);
    e.x = n.x; e.z = n.z;
  } else {
    e.durum = 'devriye';
    const w = t.devriye[e.sira % t.devriye.length];
    yonVer(e, w.x - e.x, w.z - e.z);
  }
  e.yon = e.bx >= 0 ? 1 : -1;
  void d;
  return e;
}

function olay(d, tur, e, ek) {
  d.olaylar.push({ tur, t: d.t, x: e.x, y: e.y, z: e.z, ...ek });
}

function yonVer(e, x, z) {
  const l = Math.hypot(x, z);
  if (l < EPS) return;
  e.bx = x / l; e.bz = z / l;
  if (Math.abs(e.bx) > 0.2) e.yon = e.bx > 0 ? 1 : -1;
}

const icinde3 = (b, x, y, z) => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1 && z >= b.z0 && z <= b.z1;

// ---------------------------------------------------------------- kovalamaca yolu

function yolUzunluk(yol) {
  let s = 0;
  for (let i = 1; i < yol.length; i++) s += Math.hypot(yol[i].x - yol[i - 1].x, yol[i].z - yol[i - 1].z);
  return s;
}

export function yolNokta(yol, s) {
  let kalan = Math.max(0, s);
  for (let i = 1; i < yol.length; i++) {
    const a = yol[i - 1];
    const b = yol[i];
    const l = Math.hypot(b.x - a.x, b.z - a.z);
    if (kalan <= l || i === yol.length - 1) {
      const f = l > 0 ? Math.min(1, kalan / l) : 0;
      return { x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f, dx: (b.x - a.x) / (l || 1), dz: (b.z - a.z) / (l || 1) };
    }
    kalan -= l;
  }
  return { x: yol[0].x, z: yol[0].z, dx: 1, dz: 0 };
}

// Noktanın yola izdüşümü: yol boyunca alınan mesafe
export function yolIzdusum(yol, x, z) {
  let enIyi = 0;
  let enUz = Infinity;
  let bas = 0;
  for (let i = 1; i < yol.length; i++) {
    const a = yol[i - 1];
    const b = yol[i];
    const vx = b.x - a.x;
    const vz = b.z - a.z;
    const l2 = vx * vx + vz * vz;
    const l = Math.sqrt(l2);
    const f = l2 > 0 ? Math.max(0, Math.min(1, ((x - a.x) * vx + (z - a.z) * vz) / l2)) : 0;
    const uz = Math.hypot(a.x + vx * f - x, a.z + vz * f - z);
    if (uz < enUz - EPS) { enUz = uz; enIyi = bas + f * l; }
    bas += l;
  }
  return enIyi;
}

// ---------------------------------------------------------------- algı

function izinliOdalar(d) {
  return d.kovalamaca ? ['O3', 'O6'] : ['O3'];
}

function sagir(d, g) {
  if (g.oda === 'O3' && d.tas.calisiyor && !d.tas.durdu) return true;
  for (const a of d.bolum.gurultuAlanlari || []) if (icinde3(a, g.x, g.y, g.z)) return true;
  return false;
}

// Görüş çizgisi: Çınar'ın gövde yüksekliğinde yatay; duvar, çuval, kapalı kapak keser.
function gorusAcik(d, e, p) {
  const y = p.y + D.gormeGoz;
  const ax = e.x;
  const az = e.z;
  const bx = p.x;
  const bz = p.z;
  const vx = bx - ax;
  const vz = bz - az;
  const kes = (s) => {
    if (s.gorunmez) return false;
    if (y < s.y0 || y > s.y1) return false;
    // 2B ışın-kutu (x-z) kesişimi, iki uç hariç
    let t0 = 0.02;
    let t1 = 0.98;
    for (const [a, v, lo, hi] of [[ax, vx, s.x0, s.x1], [az, vz, s.z0, s.z1]]) {
      if (Math.abs(v) < EPS) { if (a < lo || a > hi) return false; continue; }
      let u0 = (lo - a) / v;
      let u1 = (hi - a) / v;
      if (u0 > u1) [u0, u1] = [u1, u0];
      t0 = Math.max(t0, u0);
      t1 = Math.min(t1, u1);
      if (t0 > t1) return false;
    }
    return true;
  };
  for (const s of d.bolum.katilar) if (s.tur !== 'zemin' && kes(s)) return false;
  for (const s of d.sandiklar) if (kes(s)) return false;
  for (const k of d.kapilar) if (k.acilma < 1 && kes(k)) return false;
  return true;
}

export function gorebilir(d, e, p) {
  if (p.durum === 'olu') return false;
  if (p.saklaniyor && !p.gorulerekSaklandi) return false;
  if (Math.abs(p.y - e.y) > 2.5) return false;
  const dx = p.x - e.x;
  const dz = p.z - e.z;
  const ileri = dx * e.bx + dz * e.bz;
  const yan = Math.abs(dx * e.bz - dz * e.bx);
  if (ileri < -0.3 || ileri > D.gormeMesafe || yan > D.gormeYan) return false;
  return gorusAcik(d, e, p);
}

// ---------------------------------------------------------------- hareket

// Kovalamaca dışında merkezin kalacağı yer: oda bölgesi; taş kasnağı ve engeller (çuval) hariç.
function engeller(t) {
  return [t.kasnak, ...(t.engeller || [])];
}

const icindeKutu = (k, x, z) => x > k.x0 && x < k.x1 && z > k.z0 && z < k.z1;

// Engelin içindeki noktayı en az batılan yüzden dışarı iter; yalnız oda bölgesinde kalan yüzler sayılır.
function disariIt(b, k, x, z) {
  const aday = [
    { x: k.x0, z, m: x - k.x0 },
    { x: k.x1, z, m: k.x1 - x },
    { x, z: k.z0, m: z - k.z0 },
    { x, z: k.z1, m: k.z1 - z },
  ].filter((a) => a.x >= b.x0 && a.x <= b.x1 && a.z >= b.z0 && a.z <= b.z1);
  aday.sort((a, c) => a.m - c.m);
  return aday[0] || { x, z: k.z1 };
}

function sinirla(t, x, z) {
  const b = t.bolge;
  let nx = Math.max(b.x0, Math.min(b.x1, x));
  let nz = Math.max(b.z0, Math.min(b.z1, z));
  for (const k of engeller(t)) {
    if (icindeKutu(k, nx, nz)) { const s = disariIt(b, k, nx, nz); nx = s.x; nz = s.z; }
  }
  return { x: nx, z: nz };
}

// Engelin odada kalan açık yüzü (z): kasnak için ön yüz, çuval için arka yüz.
function acikZ(b, k) {
  return k.z1 <= b.z1 ? k.z1 + 0.01 : k.z0 - 0.01;
}

// Düz çizgi bir engeli kesiyorsa önce açık yüzün hizasına, sonra boyunca, sonra hedefe.
function araHedef(t, ex, ez, h) {
  const uz = Math.hypot(h.x - ex, h.z - ez);
  const n = Math.ceil(uz / 0.1);
  for (const k of engeller(t)) {
    let kesti = false;
    for (let i = 1; i < n && !kesti; i++) {
      const a = i / n;
      if (icindeKutu(k, ex + (h.x - ex) * a, ez + (h.z - ez) * a)) kesti = true;
    }
    if (!kesti) continue;
    const wz = acikZ(t.bolge, k);
    if (Math.abs(ez - wz) > 0.02) return { x: ex, z: wz };
    return { x: h.x, z: wz };
  }
  return h;
}

// Düz çizgide (engel varsa dolanarak) yürür; varınca true.
function yuru(d, e, hx, hz, hiz) {
  const t = d.bolum.dusman;
  const h = e.yolda ? { x: hx, z: hz } : sinirla(t, hx, hz);
  const a = e.yolda ? h : araHedef(t, e.x, e.z, h);
  const fx = a.x - e.x;
  const fz = a.z - e.z;
  const uz = Math.hypot(fx, fz);
  if (uz < 0.02) {
    e.x = a.x; e.z = a.z;
    return Math.hypot(h.x - e.x, h.z - e.z) < 0.02;
  }
  yonVer(e, fx, fz);
  const m = Math.min(uz, hiz * ADIM);
  e.x += (fx / uz) * m;
  e.z += (fz / uz) * m;
  if (!e.yolda) { const s = sinirla(t, e.x, e.z); e.x = s.x; e.z = s.z; }
  e.hareket = m / ADIM;
  return Math.hypot(h.x - e.x, h.z - e.z) < 0.02;
}

// Yol boyunca hedef mesafeye yürür (iki yönde de).
function yoldaYuru(d, e, hedefS, hiz) {
  const yol = d.bolum.dusman.yol;
  const son = yolUzunluk(yol);
  const h = Math.max(0, Math.min(son, hedefS));
  const fark = h - e.yolS;
  const m = Math.sign(fark) * Math.min(Math.abs(fark), hiz * ADIM);
  e.yolS += m;
  const n = yolNokta(yol, e.yolS);
  e.x = n.x; e.z = n.z;
  if (Math.abs(m) > EPS) { yonVer(e, n.dx * Math.sign(m), n.dz * Math.sign(m)); e.hareket = Math.abs(m) / ADIM; }
  return Math.abs(h - e.yolS) < 0.02;
}

function kuskuyaGec(d, e, sebep, hx, hz) {
  const ilk = e.durum !== 'kusku';
  e.durum = 'kusku';
  e.sebep = sebep;
  e.hedef = { x: hx, z: hz };
  if (ilk) { e.sure = 0; e.gorSure = 0; olay(d, 'dusman-kusku', e, { sebep }); }
}

function avaGec(d, e) {
  e.durum = 'av';
  e.avSure = 0;
  e.kayipSure = 0;
  olay(d, 'dusman-av', e);
}

function aramayaGec(d, e, x, z) {
  e.durum = 'arama';
  e.hedef = { x, z };
  e.aramaSure = 0;
  e.bakma = 0;
  const t = d.bolum.dusman;
  e.aramaYerleri = d.bolum.saklanmalar
    .map((s, i) => {
      const mx = (s.x0 + s.x1) / 2;
      const mz = (s.z0 + s.z1) / 2;
      return { i, x: mx, z: mz, durak: sinirla(t, mx, mz), uz: Math.hypot(mx - x, mz - z) };
    })
    .filter((s) => s.uz <= 6)
    .sort((a, b) => a.uz - b.uz || a.i - b.i)
    .slice(0, D.aramaYerSayisi);
  olay(d, 'dusman-arama', e);
}

function sakinlesmek(d, e) {
  if (d.kollar.SAVAK) { e.durum = 'nobeteGit'; olay(d, 'dusman-sakin', e); return; }
  e.durum = 'devriye';
  e.bekle = 0;
  // en yakın devriye noktasından sür
  const dv = d.bolum.dusman.devriye;
  let en = 0;
  let enUz = Infinity;
  dv.forEach((w, i) => { const u = Math.hypot(w.x - e.x, w.z - e.z); if (u < enUz) { enUz = u; en = i; } });
  e.sira = en;
  olay(d, 'dusman-sakin', e);
}

// ---------------------------------------------------------------- adım

export function dusmanAdim(d, oldur) {
  const e = d.dusman;
  const p = d.oyuncu;
  const t = d.bolum.dusman;
  e.hareket = 0;

  // Çınar O1'den çıkınca dev görünmeden devriye noktasına alınır (O1 penceresi tanıtımı bitti)
  if (e.durum === 'bekle' && !e.tasiTasindi && p.oda !== 'O1' && Math.hypot(e.x - t.devriye[0].x, e.z - t.devriye[0].z) > 0.1) {
    e.x = t.devriye[0].x; e.z = t.devriye[0].z;
    yonVer(e, t.devriye[0].bak.x, t.devriye[0].bak.z);
    e.tasiTasindi = true;
  }

  // savak kolu: taş durdu, dev elini kulağına götürür ve nöbete yürür
  if (e.nobetCagir) {
    e.nobetCagir = false;
    if (e.durum !== 'av' && e.durum !== 'yakaladi') {
      e.durum = 'kusku';
      e.sebep = 'kol';
      e.sure = 0;
      e.gorSure = 0;
      olay(d, 'dusman-kusku', e, { sebep: 'kol' });
    }
  }

  const odalar = izinliOdalar(d);
  const odada = odalar.includes(p.oda) && p.durum !== 'olu';
  const gorur = odada && e.durum !== 'bekle' && gorebilir(d, e, p);

  // Duyma: yalnız kendi odasındaki sesler; sağır bölgeler hariç
  let duyulan = null;
  if (e.durum !== 'bekle') {
    for (const g of d.gurultuler) {
      if (!odalar.includes(g.oda) || sagir(d, g)) continue;
      if (Math.hypot(g.x - e.x, g.y - e.y, g.z - e.z) <= g.r && (!duyulan || g.r > duyulan.r)) duyulan = g;
    }
  }

  // kovalamacada O6'ya giren Çınar yeniden kovalanır
  if (d.kovalamaca && p.oda === 'O6' && odada && ['devriye', 'yuru', 'arama', 'nobet', 'nobeteGit'].includes(e.durum)) {
    kuskuyaGec(d, e, 'kovalamaca', p.x, p.z);
  }

  switch (e.durum) {
    case 'bekle': {
      if (p.oda === 'O3') {
        e.durum = 'devriye';
        e.sira = 1;
        e.bekle = 0;
      }
      break;
    }
    case 'devriye': {
      if (gorur) { kuskuyaGec(d, e, 'gorme', p.x, p.z); break; }
      if (duyulan) { kuskuyaGec(d, e, 'ses', duyulan.x, duyulan.z); break; }
      const dv = t.devriye;
      const w = dv[e.sira % dv.length];
      if (e.bekle > 0) {
        e.bekle -= ADIM;
        if (w.bak) yonVer(e, w.bak.x, w.bak.z);
        if (e.bekle <= 0) e.sira = (e.sira + 1) % dv.length;
        break;
      }
      if (yuru(d, e, w.x, w.z, D.devriyeHiz)) {
        if (w.bekle) e.bekle = w.bekle;
        else e.sira = (e.sira + 1) % dv.length;
      }
      break;
    }
    case 'nobet': {
      if (gorur) { kuskuyaGec(d, e, 'gorme', p.x, p.z); break; }
      if (duyulan) { kuskuyaGec(d, e, 'ses', duyulan.x, duyulan.z); break; }
      yonVer(e, t.nobet.bak.x, t.nobet.bak.z);
      break;
    }
    case 'nobeteGit': {
      if (gorur) { kuskuyaGec(d, e, 'gorme', p.x, p.z); break; }
      if (duyulan) { kuskuyaGec(d, e, 'ses', duyulan.x, duyulan.z); break; }
      if (yuru(d, e, t.nobet.x, t.nobet.z, D.nobetHiz)) { e.durum = 'nobet'; yonVer(e, t.nobet.bak.x, t.nobet.bak.z); }
      break;
    }
    case 'kusku': {
      e.sure += ADIM;
      if (e.sebep === 'kol') {
        if (e.sure >= D.kolKusku) { e.durum = 'nobeteGit'; }
        break;
      }
      if (e.sebep === 'kovalamaca') {
        e.hedef = { x: p.x, z: p.z };
        if (e.sure >= D.kovalaKusku) avaGec(d, e);
        break;
      }
      if (duyulan) e.hedef = { x: duyulan.x, z: duyulan.z };
      if (gorur) { e.gorSure += ADIM; e.hedef = { x: p.x, z: p.z }; }
      if (e.sure >= DONUS_SURE / 2) yonVer(e, e.hedef.x - e.x, e.hedef.z - e.z);
      if (e.gorSure >= D.kuskuSure) { avaGec(d, e); break; }
      if (e.sure >= DONUS_SURE && !gorur) e.durum = 'yuru';
      break;
    }
    case 'yuru': {
      if (gorur) { kuskuyaGec(d, e, 'gorme', p.x, p.z); e.sure = DONUS_SURE / 2; break; }
      if (duyulan) e.hedef = { x: duyulan.x, z: duyulan.z };
      if (e.yolda) {
        // yoldaysa önce O3'e geri döner
        if (yoldaYuru(d, e, 0, D.aramaHiz)) e.yolda = false;
        break;
      }
      if (yuru(d, e, e.hedef.x, e.hedef.z, D.aramaHiz)) aramayaGec(d, e, e.x, e.z);
      break;
    }
    case 'arama': {
      e.aramaSure += ADIM;
      if (gorur) { kuskuyaGec(d, e, 'gorme', p.x, p.z); e.sure = DONUS_SURE / 2; break; }
      if (duyulan) { e.durum = 'yuru'; e.hedef = { x: duyulan.x, z: duyulan.z }; olay(d, 'dusman-kusku', e, { sebep: 'ses' }); break; }
      if (e.aramaSure >= D.aramaSure) { sakinlesmek(d, e); break; }
      const yer = e.aramaYerleri[0];
      if (yer) {
        if (!yuru(d, e, yer.durak.x, yer.durak.z, D.aramaHiz)) break;
        yonVer(e, yer.x - e.x, yer.z - e.z);
        e.bakma += ADIM;
        if (e.bakma >= D.bakmaSure) {
          if (p.saklaniyor && p.saklanma === yer.i && p.gorulerekSaklandi) {
            // uzanabiliyorsa yeniden av; uzanamıyorsa (kemer, çuval arkası) izini kaybeder: sonsuz bekleşme olmasın
            if (Math.hypot(p.x - e.x, p.z - e.z) <= D.erisim + 0.3) { avaGec(d, e); break; }
            p.gorulerekSaklandi = false;
          }
          e.aramaYerleri.shift();
          e.bakma = 0;
          olay(d, 'dusman-bak', e, { yer: yer.i });
        }
      } else {
        // etrafa bakın: 1,5 sn'de bir dön
        e.bakma += ADIM;
        if (e.bakma >= 1.5) { e.bakma = 0; yonVer(e, -e.bx, -e.bz); }
      }
      break;
    }
    case 'av': {
      e.avSure += ADIM;
      if (p.durum === 'olu') break;
      avAdim(d, e, p, odada, gorur, oldur);
      break;
    }
    case 'dur': {
      // durma çizgisinde elini kulağına götürmüş bekler; Çınar görünür ya da duyulursa yeniden av
      // gürültü alanındaki Çınar'a uzanmaz: yüzünü döner, bekler
      if ((d.bolum.gurultuAlanlari || []).some((a) => icinde3(a, p.x, p.y, p.z))) {
        yonVer(e, p.x - e.x, p.z - e.z);
        break;
      }
      // alandan çıkarsa yeniden av; ama hemen yakalamaz (Ö29: en az 1,5 sn kaçış)
      if (gorur || duyulan) { avaGec(d, e); e.avSure = AV_HAZIRLIK - 1.5; break; }
      yoldaYuru(d, e, yolUzunluk(t.yol), D.aramaHiz);
      break;
    }
    default:
      break;
  }

  e.yon = e.bx >= 0 ? 1 : -1;

  // ayak sesi
  if (e.hareket > 0.1) {
    e.adimSayac += ADIM;
    const ara = e.durum === 'av' ? D.adimAralik / 2 : D.adimAralik;
    if (e.adimSayac >= ara) { e.adimSayac = 0; olay(d, 'dusman-adim', e, { av: e.durum === 'av' }); }
  } else {
    e.adimSayac = Math.min(e.adimSayac, D.adimAralik * 0.8);
  }
}

function avAdim(d, e, p, odada, gorur, oldur) {
  const t = d.bolum.dusman;
  const sertSaklandi = p.saklaniyor && !p.gorulerekSaklandi && d.bolum.saklanmalar[p.saklanma]?.tur === 'sert';
  const uz = Math.hypot(p.x - e.x, p.z - e.z);

  if (!odada || sertSaklandi || (!e.yolda && uz > KAYIP_UZAK)) {
    e.durum = 'yuru';
    e.hedef = { x: p.x, z: p.z };
    olay(d, 'dusman-kayip', e);
    return;
  }

  // gürültü alanındaki Çınar'ı göremiyorsa kaybeder: durma çizgisine gider, elini kulağına götürür
  const alanda = (d.bolum.gurultuAlanlari || []).some((a) => icinde3(a, p.x, p.y, p.z));
  if (alanda && !gorur && !(uz <= D.erisim + 0.25)) {
    e.durum = 'dur';
    olay(d, 'dusman-kulak', e);
    return;
  }

  if (p.oda === 'O6' || e.yolda) {
    const yol = t.yol;
    if (!e.yolda) {
      // önce yolun başına yürür
      // savak gıcırdayınca nöbetten yolun başına atılır (nöbet yeri yoldan uzak; kovalamaca gevşemesin)
      if (yuru(d, e, yol[0].x, yol[0].z, d.kovalamaca ? D.atilmaHiz : D.kovalaHiz)) { e.yolda = true; e.yolS = 0; }
    } else if (p.oda === 'O3') {
      // Çınar O3'e döndü: yol boyunca geri
      if (yoldaYuru(d, e, 0, D.kovalaHiz)) e.yolda = false;
    } else {
      const sp = yolIzdusum(yol, p.x, p.z);
      const ara = sp - e.yolS;
      const hiz = ara > D.lastikAra ? D.lastikHiz : D.kovalaHiz;
      yoldaYuru(d, e, sp, hiz);
    }
  } else {
    yuru(d, e, p.x, p.z, D.avHiz);
    yonVer(e, p.x - e.x, p.z - e.z);
  }

  // kovalamacada kapı şeridinde (alanda değil) de yakalar; yoksa savak eşiğinde sonsuz bekleşme olur
  const yakin = (p.alanda || d.kovalamaca) && Math.hypot(p.x - e.x, p.z - e.z) <= D.erisim && Math.abs(p.y - e.y) < 1.6;
  if (yakin && e.avSure >= AV_HAZIRLIK) {
    e.durum = 'yakaladi';
    olay(d, 'yakalanma', e);
    oldur(d, 'yakalandi');
    return;
  }
  // engelin ötesindeki Çınar'a uzanamıyorsa 2 sn sonra vazgeç
  if (!yakin && e.hareket === 0) {
    e.kayipSure += ADIM;
    if (e.kayipSure >= 2) {
      // saklanma yerinde uzanamadığı Çınar'ın izini kaybeder (aramada da bulamaz, sakinleşir)
      if (p.saklaniyor) p.gorulerekSaklandi = false;
      if (e.yolda) { e.durum = 'dur'; olay(d, 'dusman-kulak', e); }
      else aramayaGec(d, e, e.x, e.z);
    }
  } else {
    e.kayipSure = 0;
  }
}
