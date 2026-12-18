// Ses: simülasyon olaylarını seslere çevirir ve her sesi kaydeder (ses olay kaydı testi).
// Sesler kodla üretilir (Web Audio, dışarıdan ses dosyası yok). Kimlikler docs/SES.md'dekilerdir; SES-GRİ-* yalnız gri kutuda.
// Arka uç ikidir: WebSesArka (tarayıcı) ve SahteArka (Node testi, sanal saat).
// Oda düzeni (SES.md 7): mesafe 3B, sağ-sol x farkından; derindeki kaynak hafif boğuk; başka odadaki kaynak
// duvar arkasından gelir (alçak geçiren, kısık); kapı ya da pencere açıklığı olan komşu oda biraz daha açık.

import { odaBul } from './dunya.js';

const CAN_HZ = 587.33; // Re5
const TIZ_TAM = 18000; // süzgeç açıkken kesim frekansı (Hz)
const KONUM_ARA = 0.1; // sürekli seslerin konumu en sık bu aralıkla güncellenir (sn)

// yol: SES.md 1.1; sure: tek seferlik sesin süresi (sn); dongu: sürekli ses; en: aynı anda en çok
// ref, us: uzaklık kuralı (ref m'de tam düzey, sonra (ref/uzaklık)^us); menzil: sürekli ses bu uzaklığın dışında kapanır
// sonme: sürekli sesin kapanırken sönme süresi (ortam geçişi); odasiz: oda boğukluğu uygulanmaz
// kat: içerik düzeltmesi (OfflineAudioContext ölçümüyle: koşu adımı tepe ≈ −9 dBFS, taş −14, ortam −30 dB ortalama)
export const SESLER = {
  'SES-ÇNR-01': { ad: 'ayak çamur', yol: 'cinar', sure: 0.25, kat: 4.3, en: 3 },
  'SES-ÇNR-02': { ad: 'ayak tahta', yol: 'cinar', sure: 0.2, kat: 4.2, en: 3 },
  'SES-ÇNR-03': { ad: 'ayak taş', yol: 'cinar', sure: 0.18, kat: 3.3, en: 3 },
  'SES-ÇNR-04': { ad: 'ayak sığ su', yol: 'cinar', sure: 0.3, kat: 2.5, en: 3 },
  'SES-ÇNR-05': { ad: 'ayak un', yol: 'cinar', sure: 0.22, kat: 4.6, en: 3 },
  'SES-ÇNR-10': { ad: 'zıplama, iniş', yol: 'cinar', sure: 0.3, kat: 3.5, en: 2 },
  'SES-ÇNR-11': { ad: 'tutunma, tırmanma', yol: 'cinar', sure: 0.25, kat: 3, en: 2 },
  'SES-ÇNR-12': { ad: 'sendeleme', yol: 'cinar', sure: 0.4, kat: 3.3, en: 1 },
  'SES-ÇNR-13': { ad: 'ölümcül düşme', yol: 'cinar', sure: 0.3, kat: 2.8, en: 1 },
  'SES-ÇNR-14': { ad: 'itme-çekme', yol: 'cinar', dongu: true, kat: 1.9, en: 1 },
  'SES-ÇNR-16': { ad: 'saklanmaya girme', yol: 'cinar', sure: 0.3, kat: 1.55, en: 1 },
  'SES-ÇAN-01': { ad: 'bez açma', yol: 'can', sure: 0.4, kat: 1.8, en: 1 },
  'SES-ÇAN-02': { ad: 'bez sarma', yol: 'can', sure: 0.4, kat: 2.1, en: 1 },
  'SES-ÇAN-03': { ad: 'çalış', yol: 'can', sure: 2.8, en: 2 },
  'SES-ÇAN-04': { ad: 'çınlama', yol: 'can', sure: 0.3, kat: 4.4, en: 1 },
  'SES-ÇAN-05': { ad: 'ablanın cevabı', yol: 'isaret', sure: 1.8, en: 1, odasiz: true },
  'SES-TAŞ-01': { ad: 'taş dönüşü', yol: 'isaret', dongu: true, kat: 3.7, en: 1, menzil: 45 },
  'SES-TAŞ-02': { ad: 'gıcırtı', yol: 'isaret', sure: 1.5, kat: 3, en: 1 },
  'SES-TAŞ-03': { ad: 'taş durma', yol: 'isaret', sure: 0.6, kat: 3.5, en: 1 },
  'SES-TAŞ-04': { ad: 'taş kalkış', yol: 'isaret', sure: 0.6, kat: 4.3, en: 1 },
  'SES-ÇRK-01': { ad: 'dış su çarkı', yol: 'isaret', dongu: true, kat: 3, en: 1, ref: 6, us: 1.5, menzil: 28 },
  'SES-DEĞ-01': { ad: 'düşman adımı', yol: 'dusman', sure: 0.4, kat: 2, en: 2 },
  'SES-DEĞ-02': { ad: 'düşman sakin', yol: 'dusman', sure: 0.8, kat: 4.1, en: 1 },
  'SES-DEĞ-03': { ad: 'düşman kuşku', yol: 'dusman', sure: 1.0, kat: 2.75, en: 1 },
  'SES-DEĞ-04': { ad: 'düşman av', yol: 'dusman', sure: 1.0, en: 1 },
  'SES-DEV-01': { ad: 'yakalama', yol: 'dusman', sure: 0.6, kat: 2.8, en: 1 },
  'SES-ORT-01': { ad: 'ortam kıyı', yol: 'ortam', dongu: true, kat: 2, en: 2, sonme: 1.0 },
  'SES-ORT-03': { ad: 'ortam değirmen', yol: 'ortam', dongu: true, kat: 3.3, en: 2, sonme: 1.0 },
  'SES-ÖLM-01': { ad: 'kararma', yol: 'arayuz', sure: 0.6, kat: 1.3, en: 1 },
  'SES-ARY-01': { ad: 'açılış dokunuşu', yol: 'arayuz', sure: 1.5, en: 1 },
  'SES-GRİ-01': { ad: 'kol', yol: 'isaret', sure: 0.4, kat: 1.6, en: 1 },
  'SES-GRİ-02': { ad: 'kapak kalkışı', yol: 'isaret', sure: 1.0, kat: 1.5, en: 2 },
  'SES-GRİ-03': { ad: 'savak kapağı gıcırtısı', yol: 'isaret', sure: 1.6, kat: 2.6, en: 1 },
  'SES-GRİ-04': { ad: 'iç çark', yol: 'isaret', dongu: true, kat: 3.3, en: 1, menzil: 30 },
  'SES-GRİ-05': { ad: 'iç çark durma', yol: 'isaret', sure: 1.8, kat: 3.4, en: 1 },
  'SES-GRİ-06': { ad: 'su akışı', yol: 'isaret', dongu: true, kat: 2.3, en: 1, menzil: 30 },
  'SES-GRİ-07': { ad: 'taşın kalıcı durması', yol: 'isaret', sure: 2.0, kat: 1.75, en: 1 },
  'SES-GRİ-08': { ad: 'dev kulak verdi', yol: 'dusman', sure: 0.8, kat: 3.1, en: 1 },
  'SES-GRİ-09': { ad: 'dev koklama', yol: 'dusman', sure: 0.7, kat: 2.3, en: 1 },
  'SES-GRİ-10': { ad: 'ortam su kanalları', yol: 'ortam', dongu: true, kat: 2.4, en: 2, sonme: 1.0 },
};

export const EN_COK_SES = 24; // SES.md 1.3

// Yol düzeyleri (doğrusal). Çıkışta sınırlayıcı var; sayılar tepe ölçümüyle ayarlandı.
const YOL_DUZEY = { cinar: 0.5, can: 0.5, isaret: 0.5, dusman: 0.6, ortam: 0.09, arayuz: 0.4 };
const UZAMSIZ = new Set(['cinar', 'can', 'arayuz', 'ortam']); // Çınar'ın kendi sesleri ve ortam ortadan gelir

const AYAK = { camur: 'SES-ÇNR-01', tahta: 'SES-ÇNR-02', tas: 'SES-ÇNR-03', su: 'SES-ÇNR-04', un: 'SES-ÇNR-05' };
const AYAK_GUC = { sessiz: 0.22, egik: 0.3, yurume: 0.6, kosma: 1 };

// Ortam odaya göre: O1 açık kıyı, kapalı odalar değirmen, O6 su kanalları
const ORTAM_ODA = { O1: 'SES-ORT-01', O2: 'SES-ORT-03', O3: 'SES-ORT-03', O4: 'SES-ORT-03', O5: 'SES-ORT-03', O6: 'SES-GRİ-10' };
const ORTAMLAR = ['SES-ORT-01', 'SES-ORT-03', 'SES-GRİ-10'];

// Odalar arası açıklıklar (docs/harita/yerlesim.json). kapi: açıklık o kapağın kalkışıyla açılır.
const ACIKLIKLAR = [
  { a: 'O1', b: 'O2' }, // D1
  { a: 'O2', b: 'O4' }, // DA ve D3
  { a: 'O1', b: 'O3' }, // O3 ön duvarındaki pencere (x 23–27)
  { a: 'O3', b: 'O5' }, // D5 ve pencere
  { a: 'O2', b: 'O3', kapi: 'D2' }, // ark ağzı kapağı
  { a: 'O3', b: 'O6', kapi: 'SAVAK' },
];

// Su kolu çekilince akan suyun izi: koldan D3'e, D3'ten O2 zeminine dökülür, D2'ye akar (yerlesim.json SU-IZI-*)
const SU_IZI = [
  { x: 20.8, y: 1.4, z: -16.6 }, { x: 20.5, y: 1.4, z: -13.9 }, { x: 20.2, y: 1.4, z: -11.2 },
  { x: 20.2, y: 0.2, z: -10.9 }, { x: 20.5, y: 0, z: -8.2 }, { x: 20.5, y: 0, z: -5.6 },
];
const SU_DOKULME = { x: 20.2, y: 0.7, z: -11.05 };

const sinirla = (v, a, b) => Math.max(a, Math.min(b, v));

function olaySesi(o) {
  switch (o.tur) {
    case 'adim': return AYAK[o.yuzey] || (o.camur ? 'SES-ÇNR-01' : 'SES-ÇNR-03');
    case 'zipla': return 'SES-ÇNR-10';
    case 'inis': return o.yukseklik >= 0.12 ? 'SES-ÇNR-10' : null; // basamaktan inmek sessiz
    case 'tutun': case 'tirman': case 'tut': return 'SES-ÇNR-11';
    case 'dusme': return o.yukseklik >= 2.75 ? 'SES-ÇNR-13' : 'SES-ÇNR-12';
    case 'saklan': return 'SES-ÇNR-16';
    case 'can-bez-ac': return 'SES-ÇAN-01';
    case 'can-bez-sar': return 'SES-ÇAN-02';
    case 'can-cal': return 'SES-ÇAN-03';
    case 'can-cinlama': return 'SES-ÇAN-04';
    case 'abla-cevap': return 'SES-ÇAN-05';
    case 'tas-gicirti': return 'SES-TAŞ-02';
    case 'tas-dur': return o.kalici ? 'SES-GRİ-07' : 'SES-TAŞ-03';
    case 'tas-basla': return 'SES-TAŞ-04';
    case 'cark-dur': return 'SES-GRİ-05';
    case 'kovalamaca': return 'SES-GRİ-03';
    case 'dusman-adim': return 'SES-DEĞ-01';
    case 'dusman-sakin': return 'SES-DEĞ-02';
    case 'dusman-kusku': return 'SES-DEĞ-03';
    case 'dusman-av': return 'SES-DEĞ-04';
    case 'dusman-kulak': return 'SES-GRİ-08';
    case 'dusman-arama': case 'dusman-bak': return 'SES-GRİ-09';
    case 'yakalanma': return 'SES-DEV-01';
    case 'olum': return 'SES-ÖLM-01';
    case 'kol': return 'SES-GRİ-01';
    case 'kapi': return 'SES-GRİ-02';
    // bilerek sessiz: eğilme, bırakma, kayıt (SES-KYT-01), oda (ortam geçişi döngüde), doğuş, bitiş, devin izi kaybetmesi
    default: return null;
  }
}

// İki oda arasındaki açıklık: 0 duvar, 1 açık geçit (kapak kalktıkça açılır)
function aciklik(d, a, b) {
  for (const k of ACIKLIKLAR) {
    if (!((k.a === a && k.b === b) || (k.a === b && k.b === a))) continue;
    if (!k.kapi) return 1;
    const kapi = d.kapilar && d.kapilar.find((x) => x.id === k.kapi);
    return kapi ? kapi.acilma : 0;
  }
  return 0;
}

// 12 m'den sonra tiz kısılır; 15 m ve ötesinde 1,5 kHz (Ö79)
function uzakTiz(uz) {
  return 1500 * (TIZ_TAM / 1500) ** sinirla((15 - uz) / 3, 0, 1);
}

// Konum ayarı: kazanç (0..1), sağ-sol (−0,8..0,8), alçak geçiren kesimi (Hz). Saf işlev; Node'da da sınanır.
export function konumAyari(tanim, yer, dinleyici, d = null) {
  if (tanim.yol === 'ortam') return { kazanc: yer && yer.duzey !== undefined ? yer.duzey : 1, pan: 0, tiz: TIZ_TAM };
  const a = { kazanc: 1, pan: 0, tiz: TIZ_TAM };
  if (!yer || !dinleyici || UZAMSIZ.has(tanim.yol)) return a;
  const dx = yer.x - dinleyici.x;
  const dy = (yer.y ?? 0) - (dinleyici.y ?? 0);
  const dz = (yer.z ?? 0) - (dinleyici.z ?? 0);
  const uz = Math.hypot(dx, dy, dz);
  a.kazanc = Math.min(1, ((tanim.ref ?? 4) / Math.max(uz, 0.5)) ** (tanim.us ?? 1));
  a.pan = sinirla(dx / 10, -0.8, 0.8);
  // derindeki (daha eksi z) kaynak hafif boğuk: 2,5 m'de 9 kHz, 10 m'de 3,6 kHz
  a.tiz = TIZ_TAM / (1 + Math.max(0, -dz) / 2.5);
  if (uz > 12) a.tiz = Math.min(a.tiz, uzakTiz(uz));
  if (d && d.bolum && !tanim.odasiz && dinleyici.oda) {
    const b = odaBul(d.bolum, yer.x, yer.z ?? 0);
    const oda = b ? b.oda : dinleyici.oda;
    if (oda !== dinleyici.oda) {
      // duvar arkası: 700 Hz, −6 dB; açık geçit: 1,8 kHz, −3 dB
      const ac = aciklik(d, oda, dinleyici.oda);
      a.tiz = Math.min(a.tiz, 700 * (1800 / 700) ** ac);
      a.kazanc *= 0.5 + 0.21 * ac;
    }
  }
  return a;
}

// Çizgi üstünde dinleyiciye en yakın nokta (su izi)
export function enYakinNokta(yol, p) {
  let en = null;
  let enUz = Infinity;
  for (let i = 0; i < yol.length - 1; i++) {
    const a = yol[i];
    const b = yol[i + 1];
    const vx = b.x - a.x; const vy = b.y - a.y; const vz = b.z - a.z;
    const l2 = vx * vx + vy * vy + vz * vz;
    const s = l2 > 0 ? sinirla(((p.x - a.x) * vx + (p.y - a.y) * vy + (p.z - a.z) * vz) / l2, 0, 1) : 0;
    const q = { x: a.x + vx * s, y: a.y + vy * s, z: a.z + vz * s };
    const u = Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z);
    if (u < enUz) { enUz = u; en = q; }
  }
  return en;
}

const uzaklik = (a, b) => Math.hypot(a.x - b.x, (a.y ?? 0) - (b.y ?? 0), (a.z ?? 0) - (b.z ?? 0));

export class SesYoneticisi {
  constructor(arka) {
    this.arka = arka;
    this.kayit = [];
    this.donguler = {};
    this.olaySayisi = 0;
    this.atilan = [];
    this.enCokAyni = 0;
    this.d = null;
  }

  saat() { return this.arka.saat(); }

  etkin() {
    const t = this.saat();
    return this.kayit.filter((k) => k.bitti === null && (k.planBit === null || k.planBit > t - 0.05));
  }

  cal(id, o, dinleyici) {
    const tanim = SESLER[id];
    const t = this.saat();
    const etkin = this.etkin();
    const ayni = etkin.filter((k) => k.id === id);
    if (ayni.length >= tanim.en) {
      // en eskisini kes; bu üst üste binme sayılmaz, kayda "kesildi" yazılır
      const eski = ayni[0];
      eski.kesildi = t;
      eski.tutamak.dur(true);
    }
    if (etkin.length >= EN_COK_SES) {
      this.atilan.push({ id, t });
      return null;
    }
    const ayar = konumAyari(tanim, tanim.yol === 'arayuz' ? null : o, dinleyici, this.d);
    const k = {
      id, olay: o ? o.tur || null : null, yol: tanim.yol,
      bas: t, planBit: tanim.dongu ? null : t + tanim.sure,
      istekDur: null, bitti: null, kesildi: null, tutamak: null, sonme: 0,
      kazanc: +ayar.kazanc.toFixed(3), sonKonum: t,
    };
    k.tutamak = this.arka.cal(id, o, dinleyici, () => { k.bitti = this.saat(); }, ayar);
    this.kayit.push(k);
    this.enCokAyni = Math.max(this.enCokAyni, this.etkin().length);
    return k;
  }

  dongu(id, acik, yer, dinleyici) {
    const k = this.donguler[id];
    if (acik && !k) this.donguler[id] = this.cal(id, yer, dinleyici);
    if (!acik && k) this.durdur(id, false);
    if (acik && k && this.saat() - k.sonKonum >= KONUM_ARA) {
      k.sonKonum = this.saat();
      this.arka.konum?.(k.tutamak, yer, dinleyici, konumAyari(SESLER[id], yer, dinleyici, this.d));
    }
  }

  // hizli: ortam bile sönmeden kesilir (duraklama, hepsini susturma)
  durdur(id, hizli) {
    const k = this.donguler[id];
    if (!k) return;
    k.istekDur = this.saat();
    k.sonme = hizli ? 0 : (SESLER[id].sonme || 0);
    k.tutamak.dur(hizli);
    delete this.donguler[id];
  }

  // Menzili olan sürekli ses: menzile girince açılır, 3 m fazlasında kapanır (kıpırdanırken aç-kapa olmasın)
  menzilde(id, yer, dinleyici) {
    const m = SESLER[id].menzil;
    if (!m || !yer || !dinleyici) return true;
    return uzaklik(yer, dinleyici) <= m + (this.donguler[id] ? 3 : 0);
  }

  // Olayın sesinin geldiği yer ve sese gereken ek bilgi
  sesYeri(id, o, d) {
    const b = d.bolum;
    if (o.tur === 'kovalamaca') {
      const k = b.kapilar.find((x) => x.id === 'SAVAK');
      if (k) return { ...o, x: (k.x0 + k.x1) / 2, y: k.y0 + (k.y1 - k.y0) * 0.8, z: (k.z0 + k.z1) / 2 };
    }
    if (o.tur === 'dusman-adim') {
      const oda = odaBul(b, o.x, o.z);
      return { ...o, yuzey: oda && oda.oda === 'O6' ? 'su' : 'tahta' };
    }
    if (o.tur === 'saklan') {
      const s = b.saklanmalar.find((x) => x.id === o.yer);
      return { ...o, yumusak: !!s && s.tur === 'yumusak' };
    }
    return o;
  }

  // Her simülasyon adımından sonra çağrılır.
  isle(d) {
    this.d = d;
    const p = d.oyuncu;
    for (const o of d.olaylar) {
      if (o.tur === 'olum' || o.tur === 'dogus') this.arka.genel?.(o.tur);
      const id = olaySesi(o);
      if (!id) continue;
      this.olaySayisi++;
      this.cal(id, this.sesYeri(id, o, d), p);
    }
    this.donguleriIsle(d, p);
  }

  donguleriIsle(d, p) {
    const b = d.bolum;
    // taş ve iç çark: aynı hız (d.tas.hiz); kalıcı duruşun sesi GRİ-07 ve GRİ-05'te
    if (b.tas) {
      const yer = { x: b.tas.x, y: b.tas.y, z: b.tas.z, hiz: d.tas.hiz };
      this.dongu('SES-TAŞ-01', d.donguler.tas && this.menzilde('SES-TAŞ-01', yer, p), yer, p);
    }
    if (b.icCark) {
      const yer = { x: b.icCark.x, y: b.icCark.y, z: b.icCark.z, hiz: d.tas.hiz };
      this.dongu('SES-GRİ-04', d.donguler.icCark && this.menzilde('SES-GRİ-04', yer, p), yer, p);
    }
    // su: dinleyiciye en yakın su noktasından; D3'teki dökülme daha gür
    if (d.donguler.su) {
      const q = enYakinNokta(SU_IZI, p);
      const yer = { ...q, ek: 1 + 0.5 * Math.max(0, 1 - uzaklik(q, SU_DOKULME) / 2) };
      this.dongu('SES-GRİ-06', this.menzilde('SES-GRİ-06', yer, p), yer, p);
    } else this.dongu('SES-GRİ-06', false);
    if (b.disCark) this.dongu('SES-ÇRK-01', this.menzilde('SES-ÇRK-01', b.disCark, p), b.disCark, p);
    // itme: itilen sandığın yerinden
    const s = p.itilen >= 0 ? d.sandiklar[p.itilen] : null;
    const sy = s ? { x: (s.x0 + s.x1) / 2, y: s.y0, z: (s.z0 + s.z1) / 2, hiz: Math.abs(p.vx), agir: !!s.agir } : null;
    this.dongu('SES-ÇNR-14', !!(d.donguler.itme && s), sy, p);
    // ortam: oda değişince 1 sn'de çapraz geçiş; dev 10 m'den yakınken −9 dB (K-1), çalıştan sonra 4 sn −6 dB (K-4)
    const hedef = ORTAM_ODA[p.oda] || 'SES-ORT-03';
    const e = d.dusman;
    const calis = d.t - d.can.sonCalis < 4;
    let duzey = 1;
    if (e && Math.hypot(e.x - p.x, e.z - p.z) < 10) duzey = 0.35;
    if (calis) duzey = Math.min(duzey, 0.5);
    const oy = { duzey, hizli: calis };
    for (const id of ORTAMLAR) this.dongu(id, id === hedef, oy, p);
  }

  hepsiniSustur() {
    for (const id of Object.keys(this.donguler)) this.durdur(id, true);
    // sönmekte olan ortam da hemen kesilir
    for (const k of this.etkin()) if (k.planBit === null && k.istekDur !== null) k.tutamak.dur(true);
  }

  // Ses olay kaydı denetimi: çalmayan, üst üste binen, geç susan ses.
  denetle({ bitisPayi = 0.15, simdi = this.saat() } = {}) {
    const sorun = [];
    if (this.kayit.length < this.olaySayisi - this.atilan.length) sorun.push(`çalmayan: ${this.olaySayisi} olay, ${this.kayit.length} ses`);
    for (const a of this.atilan) if (SESLER[a.id].yol !== 'ortam') sorun.push(`atılan ses: ${a.id} @${a.t.toFixed(2)}`);
    // aynı anda en çok
    const olaylar = [];
    for (const k of this.kayit) {
      const son = k.kesildi ?? k.bitti ?? k.planBit ?? simdi; // kesilen ses kesildiği anda bitmiş sayılır
      olaylar.push([k.bas, 1, k], [son, -1, k]);
    }
    olaylar.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const sayac = {};
    let toplam = 0;
    for (const [t, f, k] of olaylar) {
      toplam += f;
      sayac[k.id] = (sayac[k.id] || 0) + f;
      if (f > 0 && sayac[k.id] > SESLER[k.id].en) sorun.push(`üst üste: ${k.id} ${sayac[k.id]} kez @${t.toFixed(2)}`);
      if (toplam > EN_COK_SES) sorun.push(`aynı anda ${toplam} ses @${t.toFixed(2)}`);
    }
    for (const k of this.kayit) {
      if (k.kesildi !== null) continue;
      if (k.planBit !== null) {
        if (k.bitti === null && simdi > k.planBit + bitisPayi + 0.5) sorun.push(`bitmeyen: ${k.id} @${k.bas.toFixed(2)}`);
        if (k.bitti !== null && k.bitti > k.planBit + bitisPayi) sorun.push(`geç susan: ${k.id} ${(k.bitti - k.planBit).toFixed(2)} sn geç`);
      } else if (k.istekDur !== null) {
        // ortam döngüsü yazılı sönme süresi kadar geç susabilir (oda geçişi)
        const pay = bitisPayi + (k.sonme || 0);
        if (k.bitti === null && simdi > k.istekDur + pay + 0.5) sorun.push(`susmayan döngü: ${k.id}`);
        if (k.bitti !== null && k.bitti > k.istekDur + pay) sorun.push(`geç susan döngü: ${k.id} ${(k.bitti - k.istekDur).toFixed(2)} sn`);
      }
    }
    return [...new Set(sorun)];
  }

  ozet() {
    return this.kayit.map((k) => ({ id: k.id, olay: k.olay, bas: +k.bas.toFixed(3), planBit: k.planBit && +k.planBit.toFixed(3), istekDur: k.istekDur && +k.istekDur.toFixed(3), bitti: k.bitti && +k.bitti.toFixed(3), kesildi: k.kesildi && +k.kesildi.toFixed(3), kazanc: k.kazanc }));
  }
}

// ---------------------------------------------------------------- Node testi için

export class SahteArka {
  constructor(saat) { this.saat = saat; this.bekleyen = []; }
  cal(id, o, dinleyici, bitince) {
    const tanim = SESLER[id];
    const h = { bitis: tanim.dongu ? Infinity : this.saat() + tanim.sure, bitince, bitti: false };
    h.dur = () => { if (!h.bitti) { h.bitti = true; bitince(); } };
    this.bekleyen.push(h);
    return h;
  }
  ilerle() {
    const t = this.saat();
    for (const h of this.bekleyen) if (!h.bitti && h.bitis <= t) { h.bitti = true; h.bitince(); }
    this.bekleyen = this.bekleyen.filter((h) => !h.bitti);
  }
}

// ---------------------------------------------------------------- tarayıcı

// AudioParam'ı şimdiki değerinde dondurur (sıçramasız kesme ve sönme için)
function dondur(param, s) {
  if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(s);
  else { const v = param.value; param.cancelScheduledValues(s); param.setValueAtTime(v, s); }
}

// Bir sesin düğümleri. Zamanlar sesin başına göre (sn). Her kaynak kendi sonunda durur;
// zarflar sıfırdan başlar ve sıfırda biter (tıkırtı yok).
class Kurulum {
  constructor(arka, t) { this.arka = arka; this.c = arka.ctx; this.t = t; this.dugum = []; this.kaynak = []; }

  ekle(n) { this.dugum.push(n); return n; }
  kazanc(v = 1) { const g = this.ekle(this.c.createGain()); g.gain.value = v; return g; }
  filtre(tur, frek, q = 0.7) {
    const f = this.ekle(this.c.createBiquadFilter());
    f.type = tur; f.frequency.value = frek; f.Q.value = q;
    return f;
  }
  osc(tur, frek, bas = 0, bit) {
    const o = this.ekle(this.c.createOscillator());
    o.type = tur;
    o.frequency.setValueAtTime(frek, this.t + bas);
    o.start(this.t + bas);
    if (bit !== undefined) o.stop(this.t + bit);
    this.kaynak.push(o);
    return o;
  }
  gurultu(bas = 0, bit, oran = 1) {
    const s = this.ekle(this.c.createBufferSource());
    s.buffer = this.arka.gurultuTampon;
    s.loop = true;
    s.playbackRate.value = oran;
    s.start(this.t + bas, this.arka.rastgele() * 3.5); // her kaynak tamponun başka yerinden: aynı gürültü üst üste binmez
    if (bit !== undefined) s.stop(this.t + bit);
    this.kaynak.push(s);
    return s;
  }

  // vurmalı zarf: ac sn'de tepeye çıkar, uzun sonunda −60 dB'e üstel iner, sonra doğrusal sıfır
  zarf(param, bas, ac, tepe, uzun) {
    const t0 = this.t + bas;
    const a = Math.min(ac, uzun * 0.5);
    const tp = Math.max(tepe, 1e-4);
    param.setValueAtTime(0, t0);
    param.linearRampToValueAtTime(tp, t0 + a);
    param.exponentialRampToValueAtTime(tp * 1e-3, t0 + uzun - 0.004);
    param.linearRampToValueAtTime(0, t0 + uzun);
  }
  // doğrusal eğri: [[zaman, değer], ...]
  egri(param, noktalar) {
    param.setValueAtTime(noktalar[0][1], this.t + noktalar[0][0]);
    for (let i = 1; i < noktalar.length; i++) param.linearRampToValueAtTime(noktalar[i][1], this.t + noktalar[i][0]);
  }

  // ---- çalgılar (hedef: bağlanacak düğüm)

  vurus(hedef, { bas = 0, frek, son = frek * 0.5, uzun, tepe, tur = 'sine', ac = 0.004 }) {
    const o = this.osc(tur, frek, bas, bas + uzun);
    o.frequency.exponentialRampToValueAtTime(son, this.t + bas + uzun);
    const g = this.kazanc(0);
    this.zarf(g.gain, bas, ac, tepe, uzun);
    o.connect(g).connect(hedef);
  }

  hisirti(hedef, { bas = 0, uzun, tepe, frek, son = null, q = 1, tur = 'bandpass', ac = 0.005, oran = 1 }) {
    const n = this.gurultu(bas, bas + uzun, oran);
    const f = this.filtre(tur, frek, q);
    if (son) { f.frequency.setValueAtTime(frek, this.t + bas); f.frequency.exponentialRampToValueAtTime(son, this.t + bas + uzun); }
    const g = this.kazanc(0);
    this.zarf(g.gain, bas, ac, tepe, uzun);
    n.connect(f).connect(g).connect(hedef);
  }

  // tek gürültü kaynağıyla art arda vuruşlar (az düğüm). zamanlar artan, aralar ≥ uzun olmalı.
  vuruslar(hedef, { zamanlar, tepeler, uzun, ac = 0.004, frek, q = 1, tur = 'bandpass' }) {
    const son = zamanlar[zamanlar.length - 1] + uzun;
    const n = this.gurultu(zamanlar[0], son);
    const f = this.filtre(tur, frek, q);
    const g = this.kazanc(0);
    zamanlar.forEach((z, i) => this.zarf(g.gain, z, ac, tepeler[i], uzun));
    n.connect(f).connect(g).connect(hedef);
  }

  // gıcırtı: testere dişi nabızlar dar süzgeçlerde çınlar (tahta ve demir sürtünmesi); hafif titrer
  gicirti(hedef, { bas = 0, uzun, tepe, nabiz, nabizSon = nabiz, rez = [[1100, 8, 1]], titre = 5.3 }) {
    const o = this.osc('sawtooth', nabiz, bas, bas + uzun);
    o.frequency.exponentialRampToValueAtTime(nabizSon, this.t + bas + uzun);
    const g = this.kazanc(0);
    this.egri(g.gain, [[bas, 0], [bas + Math.min(0.08, uzun * 0.2), tepe], [bas + uzun * 0.7, tepe * 0.75], [bas + uzun, 0]]);
    const tr = this.kazanc(0.75);
    const lfo = this.osc('sine', titre, bas, bas + uzun);
    const lg = this.kazanc(0.25);
    lfo.connect(lg).connect(tr.gain);
    o.connect(g).connect(tr);
    for (const [f, q, k] of rez) tr.connect(this.filtre('bandpass', f, q)).connect(this.kazanc(k)).connect(hedef);
  }

  // nefes: süzülmüş gürültü (ses teli yok); kes: sonunda birden kesilir
  nefes(hedef, { bas = 0, uzun, tepe, frek, son = frek, q = 1.2, ac = 0.1, kes = false }) {
    const n = this.gurultu(bas, bas + uzun);
    const f = this.filtre('bandpass', frek, q);
    f.frequency.setValueAtTime(frek, this.t + bas);
    f.frequency.exponentialRampToValueAtTime(son, this.t + bas + uzun);
    const g = this.kazanc(0);
    const a = Math.min(ac, uzun * 0.8);
    if (kes) this.egri(g.gain, [[bas, 0], [bas + a, tepe], [bas + uzun - 0.03, tepe * 0.9], [bas + uzun, 0]]);
    else this.egri(g.gain, [[bas, 0], [bas + a, tepe], [bas + uzun, 0]]);
    n.connect(f).connect(g).connect(hedef);
  }

  // keçi çanı: baskın temel + inharmonik kısmi sesler
  can(hedef, bas, uzun, tepe, frek = CAN_HZ) {
    for (const [oran, kat, sonum] of [[1, 1, 1], [2.0, 0.35, 0.6], [2.76, 0.25, 0.45], [5.4, 0.12, 0.25]]) {
      const o = this.osc('sine', frek * oran, bas, bas + uzun * sonum);
      const g = this.kazanc(0);
      this.zarf(g.gain, bas, 0.003, tepe * kat, uzun * sonum);
      o.connect(g).connect(hedef);
    }
  }

  // ayak: zemin cinsine göre topuk + parmak; guc 0..1; cesit 0..3 (art arda aynısı çalmaz)
  ayak(hedef, yuzey, guc, cesit, bas = 0) {
    const v = [0.92, 1, 1.07, 0.96][cesit];
    const parmak = bas + [0.055, 0.065, 0.05, 0.07][cesit];
    const parlak = 0.7 + 0.3 * guc;
    switch (yuzey) {
      case 'camur':
        this.hisirti(hedef, { bas, uzun: 0.22, tepe: 0.9 * guc, frek: 700 * v, son: 240, tur: 'lowpass', q: 2, ac: 0.015 });
        this.vurus(hedef, { bas, frek: 95 * v, uzun: 0.1, tepe: 0.35 * guc });
        this.vurus(hedef, { bas: bas + 0.13, frek: 260 * v, son: 170, uzun: 0.08, tepe: 0.12 * guc, ac: 0.01 });
        break;
      case 'tahta':
        this.hisirti(hedef, { bas, uzun: 0.13, tepe: 1.6 * guc, frek: 280 * v, q: 3, ac: 0.002 });
        this.hisirti(hedef, { bas: parmak, uzun: 0.09, tepe: 0.9 * guc, frek: 720 * v, q: 3, ac: 0.002 });
        this.hisirti(hedef, { bas, uzun: 0.025, tepe: 0.12 * guc * parlak, frek: 2000, tur: 'highpass', ac: 0.002 });
        break;
      case 'su':
        this.hisirti(hedef, { bas, uzun: 0.24, tepe: 0.8 * guc, frek: 1300 * v, son: 2600 * v, q: 0.8, ac: 0.008 });
        this.hisirti(hedef, { bas: bas + 0.02, uzun: 0.14, tepe: 0.25 * guc * parlak, frek: 4200, tur: 'highpass', ac: 0.01 });
        this.vurus(hedef, { bas: bas + 0.04, frek: 420 * v, son: 720 * v, uzun: 0.07, tepe: 0.12 * guc, ac: 0.008 });
        break;
      case 'un':
        this.hisirti(hedef, { bas, uzun: 0.15, tepe: 0.8 * guc, frek: 850 * v, tur: 'lowpass', q: 0.8, ac: 0.012 });
        this.hisirti(hedef, { bas: parmak, uzun: 0.12, tepe: 0.14 * guc * parlak, frek: 2400 * v, q: 0.8, ac: 0.02 });
        break;
      default: // taş
        this.hisirti(hedef, { bas, uzun: 0.06, tepe: 0.8 * guc, frek: 2200 * v * parlak, q: 1.2, ac: 0.003 });
        this.hisirti(hedef, { bas: parmak, uzun: 0.05, tepe: 0.45 * guc, frek: 3000 * v * parlak, q: 1.5, ac: 0.003 });
        this.vurus(hedef, { bas, frek: 140 * v, son: 80, uzun: 0.08, tepe: 0.45 * guc });
    }
  }
}

export class WebSesArka {
  // ctx verilirse onu kullanır (ölçüm için OfflineAudioContext)
  constructor(ctx = null) {
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    this.ctx = ctx || new AC({ latencyHint: 'interactive' });
    const c = this.ctx;
    // çıkış: ana kazanç → ölüm süzgeci → sınırlayıcı (tepe −1 dBFS'i aşmasın)
    this.cikis = c.createDynamicsCompressor();
    this.cikis.threshold.value = -10;
    this.cikis.knee.value = 6;
    this.cikis.ratio.value = 12;
    this.cikis.attack.value = 0.003;
    this.cikis.release.value = 0.2;
    this.anaFiltre = c.createBiquadFilter();
    this.anaFiltre.type = 'lowpass';
    this.anaFiltre.frequency.value = TIZ_TAM;
    this.anaFiltre.Q.value = 0.5;
    this.anaDuzey = 0.8;
    this.ana = c.createGain();
    this.ana.gain.value = this.anaDuzey;
    this.ana.connect(this.anaFiltre).connect(this.cikis).connect(c.destination);
    // paylaşılan gürültü tamponu (4 sn): her ses başka yerinden okur
    const n = c.sampleRate;
    this.gurultuTampon = c.createBuffer(1, n * 4, n);
    const v = this.gurultuTampon.getChannelData(0);
    let s = 1;
    for (let i = 0; i < v.length; i++) { s = (s * 16807) % 2147483647; v[i] = (s / 2147483647) * 2 - 1; }
    this.tohum = 12345;
    this.sonCesit = {};
  }

  saat() { return this.ctx.currentTime; }

  rastgele() { this.tohum = (this.tohum * 16807) % 2147483647; return this.tohum / 2147483647; }

  cesit(ad) {
    let i = Math.floor(this.rastgele() * 4) % 4;
    if (i === this.sonCesit[ad]) i = (i + 1) % 4;
    this.sonCesit[ad] = i;
    return i;
  }

  // Bütün sese dokunan anlar: ölümde her şey alçak geçirenle söner (SES-ÖLM-01), doğuşta açılır
  genel(tur) {
    const s = this.ctx.currentTime;
    const f = this.anaFiltre.frequency;
    const g = this.ana.gain;
    dondur(f, s); dondur(g, s);
    if (tur === 'olum') {
      f.exponentialRampToValueAtTime(350, s + 0.6);
      g.linearRampToValueAtTime(this.anaDuzey * 0.5, s + 0.6);
    } else {
      f.exponentialRampToValueAtTime(TIZ_TAM, s + 0.3);
      g.linearRampToValueAtTime(this.anaDuzey, s + 0.3);
    }
  }

  // Sürekli sesin konumu ve kendi ayarı. Değer belirgin değişmediyse dokunulmaz (Safari'de olay birikmesin).
  konum(h, yer, dinleyici, ayar) {
    if (!h || !h.z || h.bitti || h.durdu) return;
    const s = this.ctx.currentTime;
    const kaz = h.duzey * ayar.kazanc * h.ek(yer || {});
    const o = h.son;
    // çalışta ortam 0,1 sn'de kısılır (K-4); geri gelişi ve öteki değişimler yumuşak
    const tau = yer && yer.hizli && kaz < o.kazanc ? 0.04 : h.tau;
    if (Math.abs(kaz - o.kazanc) > 0.02 * Math.max(o.kazanc, 0.05)) { h.z.giris.gain.setTargetAtTime(kaz, s, tau); o.kazanc = kaz; }
    if (h.z.filtre && Math.abs(Math.log(ayar.tiz / o.tiz)) > 0.05) { h.z.filtre.frequency.setTargetAtTime(ayar.tiz, s, tau); o.tiz = ayar.tiz; }
    if (h.z.pan && Math.abs(ayar.pan - o.pan) > 0.02) { h.z.pan.pan.setTargetAtTime(ayar.pan, s, tau); o.pan = ayar.pan; }
    if (h.ozel) h.ozel(yer || {}, s);
  }

  cal(id, o, dinleyici, bitince, ayar = { kazanc: 1, pan: 0, tiz: TIZ_TAM }) {
    const c = this.ctx;
    const tanim = SESLER[id];
    const t = c.currentTime + 0.005;
    const sure = tanim.sure ?? 0;
    const duzey = YOL_DUZEY[tanim.yol] * (tanim.kat ?? 1);
    const uzamsal = !UZAMSIZ.has(tanim.yol);
    const k = new Kurulum(this, t);
    const h = { duzey, bitti: false, durdu: false, ek: () => 1, ozel: null, tau: tanim.yol === 'ortam' ? 0.5 : 0.12, parcalar: new Set() };

    // zincir: [kapı (döngü sönmesi)] → giriş (düzey × uzaklık) → [alçak geçiren → sağ-sol] → ana
    const z = { giris: c.createGain() };
    const zd = [z.giris];
    if (uzamsal) {
      z.filtre = c.createBiquadFilter();
      z.filtre.type = 'lowpass';
      z.filtre.Q.value = 0.5;
      z.filtre.frequency.value = ayar.tiz;
      z.pan = c.createStereoPanner ? c.createStereoPanner() : null;
      zd.push(z.filtre);
      if (z.pan) { z.pan.pan.value = ayar.pan; zd.push(z.pan); z.giris.connect(z.filtre).connect(z.pan).connect(this.ana); } else z.giris.connect(z.filtre).connect(this.ana);
    } else z.giris.connect(this.ana);
    if (tanim.dongu) {
      z.kapi = c.createGain();
      zd.push(z.kapi);
      const acilis = tanim.yol === 'ortam' ? 1.0 : 0.15;
      z.kapi.gain.setValueAtTime(0, t);
      z.kapi.gain.linearRampToValueAtTime(1, t + acilis);
      z.kapi.connect(z.giris);
    }
    h.z = z;
    const hd = z.kapi || z.giris; // sesin içeriği buraya bağlanır

    this.icerik(id, o || {}, k, hd, h, sure);

    const ilkEk = h.ek(o || {});
    z.giris.gain.value = duzey * ayar.kazanc * ilkEk;
    h.son = { kazanc: duzey * ayar.kazanc * ilkEk, tiz: ayar.tiz, pan: ayar.pan };

    // bitiş: bütün kaynaklar durunca bağlantılar kopar ve düğümler bırakılır (kayıtta yalnız küçük nesne kalır)
    const bitir = () => {
      if (h.bitti) return;
      h.bitti = true;
      for (const n of k.dugum) { try { n.disconnect(); } catch { /* zaten kopuk */ } }
      for (const n of zd) { try { n.disconnect(); } catch { /* */ } }
      for (const kn of k.kaynak) kn.onended = null;
      k.dugum.length = 0;
      k.kaynak.length = 0;
      zd.length = 0;
      z.giris = z.filtre = z.pan = z.kapi = null;
      h.z = null;
      h.ozel = null;
      bitince();
    };
    let kalan = k.kaynak.length;
    for (const kn of k.kaynak) kn.onended = () => { if (--kalan === 0) bitir(); };

    // hizli: sönmekte olan döngü de hemen kesilir (ortam geçişi sırasında kesme ya da duraklama)
    h.dur = (hizli = false) => {
      if (h.bitti || (h.durdu && !(hizli && !h.hizli))) return;
      h.durdu = true;
      if (hizli) h.hizli = true;
      const s = c.currentTime;
      const sonme = tanim.dongu ? (hizli ? 0.05 : (tanim.sonme ?? 0.08)) : 0.03;
      const p = (z.kapi || z.giris).gain;
      dondur(p, s);
      p.linearRampToValueAtTime(0, s + sonme);
      for (const kn of k.kaynak) { try { kn.stop(s + sonme + 0.02); } catch { /* */ } }
      for (const pk of h.parcalar) for (const kn of pk.kaynak) { try { kn.stop(s + sonme + 0.02); } catch { /* */ } }
    };
    return h;
  }

  // Sürekli sese ara sıra eklenen kısa parça (ortamda tahta gıcırtısı, damla). Kendi bitince kopar.
  parca(h, kur) {
    if (h.durdu || h.bitti || h.parcalar.size >= 3) return;
    const pk = new Kurulum(this, this.ctx.currentTime + 0.02);
    kur(pk, h.z.kapi);
    h.parcalar.add(pk);
    let kalan = pk.kaynak.length;
    for (const kn of pk.kaynak) {
      kn.onended = () => {
        if (--kalan > 0) return;
        for (const n of pk.dugum) { try { n.disconnect(); } catch { /* */ } }
        h.parcalar.delete(pk);
      };
    }
  }

  // Seslerin içeriği. Tek seferlik seslerin her kaynağı sure içinde biter.
  icerik(id, o, k, hd, h, sure) {
    switch (id) {
      // ---- Çınar
      case 'SES-ÇNR-01': case 'SES-ÇNR-02': case 'SES-ÇNR-03': case 'SES-ÇNR-04': case 'SES-ÇNR-05': {
        const yuzey = { 'SES-ÇNR-01': 'camur', 'SES-ÇNR-02': 'tahta', 'SES-ÇNR-03': 'tas', 'SES-ÇNR-04': 'su', 'SES-ÇNR-05': 'un' }[id];
        k.ayak(hd, yuzey, AYAK_GUC[o.kademe] ?? 0.6, this.cesit(id));
        break;
      }
      case 'SES-ÇNR-10':
        if (o.tur === 'inis') {
          const guc = sinirla(0.35 + (o.yukseklik || 0) * 0.5, 0.35, 1);
          k.ayak(hd, o.yuzey || 'tas', guc, this.cesit(id));
          k.vurus(hd, { frek: 120, son: 60, uzun: 0.16, tepe: 0.6 * guc });
          k.hisirti(hd, { uzun: 0.12, tepe: 0.4 * guc, frek: 420, tur: 'lowpass', ac: 0.004 });
        } else {
          k.hisirti(hd, { uzun: 0.08, tepe: 0.35, frek: 1500, q: 1, ac: 0.004 });
          k.hisirti(hd, { bas: 0.02, uzun: 0.1, tepe: 0.12, frek: 3500, q: 0.7, ac: 0.02 });
        }
        break;
      case 'SES-ÇNR-11':
        if (o.tur === 'tirman') {
          k.hisirti(hd, { uzun: 0.22, tepe: 0.35, frek: 2000, q: 0.8, ac: 0.04 });
          k.hisirti(hd, { bas: 0.02, uzun: 0.2, tepe: 0.1, frek: 4200, q: 0.7, ac: 0.05 });
        } else {
          k.hisirti(hd, { uzun: 0.07, tepe: 0.6, frek: 1600, q: 1.2, ac: 0.003 });
          k.vurus(hd, { frek: 230, son: 150, uzun: 0.06, tepe: 0.25 });
        }
        break;
      case 'SES-ÇNR-12':
        k.vurus(hd, { frek: 130, son: 60, uzun: 0.22, tepe: 0.8 });
        k.hisirti(hd, { uzun: 0.25, tepe: 0.6, frek: 600, tur: 'lowpass', ac: 0.005 });
        k.hisirti(hd, { bas: 0.17, uzun: 0.2, tepe: 0.3, frek: 1300, q: 1, ac: 0.02 });
        break;
      case 'SES-ÇNR-13': // tok çarpma; kemik ve çığlık yok
        k.vurus(hd, { frek: 95, son: 40, uzun: 0.28, tepe: 1 });
        k.hisirti(hd, { uzun: 0.26, tepe: 0.8, frek: 500, tur: 'lowpass', ac: 0.004 });
        k.hisirti(hd, { uzun: 0.12, tepe: 0.5, frek: 380, q: 2, ac: 0.003 });
        break;
      case 'SES-ÇNR-14': { // sürekli: sandık döşemede sürtünür
        const n = k.gurultu(0);
        const bp = k.filtre('bandpass', o.agir ? 380 : 650, 1.3);
        const tr = k.kazanc(0.7);
        const lfo = k.osc('sine', 8.5, 0);
        const lg = k.kazanc(0.3);
        lfo.connect(lg).connect(tr.gain);
        n.connect(bp).connect(tr).connect(hd);
        n.connect(k.filtre('lowpass', 170)).connect(k.kazanc(0.6)).connect(hd);
        h.ek = (y) => sinirla((y.hiz ?? 0.6) / 0.6, 0.3, 1);
        break;
      }
      case 'SES-ÇNR-16':
        if (o.yumusak) { // çuval arkası: boğuk hışırtı
          k.hisirti(hd, { uzun: 0.16, tepe: 0.4, frek: 1300, q: 0.8, ac: 0.03 });
          k.hisirti(hd, { bas: 0.12, uzun: 0.17, tepe: 0.3, frek: 1000, q: 0.8, ac: 0.03 });
        } else {
          k.hisirti(hd, { uzun: 0.14, tepe: 0.35, frek: 2600, q: 0.8, ac: 0.02 });
          k.hisirti(hd, { bas: 0.1, uzun: 0.18, tepe: 0.3, frek: 2000, q: 0.8, ac: 0.03 });
        }
        break;

      // ---- Çan
      case 'SES-ÇAN-01':
        k.hisirti(hd, { uzun: 0.35, tepe: 0.35, frek: 3000, q: 0.8, ac: 0.05 });
        k.can(hd, 0.08, 0.3, 0.06);
        break;
      case 'SES-ÇAN-02':
        k.hisirti(hd, { uzun: 0.38, tepe: 0.35, frek: 2200, q: 0.8, ac: 0.05 });
        break;
      case 'SES-ÇAN-03':
        k.can(hd, 0, 1.0, 0.7);
        k.can(hd, 0.32, 2.45, 1);
        break;
      case 'SES-ÇAN-04': // çınlama: aynı perde, iki hafif çarpma
        k.can(hd, 0, 0.18, 0.12);
        k.can(hd, 0.07, 0.22, 0.08);
        break;
      case 'SES-ÇAN-05': { // ablanın cevabı: yukarıdan, boğuk, yankılı; süre sonunda yankı da biter
        const f = k.filtre('lowpass', 1100, 0.5);
        const sus = k.kazanc(1);
        const kuru = k.kazanc(0.75);
        const gec1 = k.ekle(this.ctx.createDelay(1)); gec1.delayTime.value = 0.17;
        const gec2 = k.ekle(this.ctx.createDelay(1)); gec2.delayTime.value = 0.29;
        const yl = k.filtre('lowpass', 1400, 0.5);
        const geri = k.kazanc(0.4);
        const islak = k.kazanc(0.5);
        f.connect(kuru).connect(sus);
        f.connect(gec1); f.connect(gec2);
        gec1.connect(yl); gec2.connect(yl);
        yl.connect(geri); geri.connect(gec1); geri.connect(gec2);
        yl.connect(islak).connect(sus);
        sus.connect(hd);
        k.egri(sus.gain, [[0, 1], [sure - 0.45, 1], [sure - 0.01, 0]]);
        k.can(f, 0, 0.5, 0.6);
        k.can(f, 0.32, sure - 0.32, 0.8); // en uzun kısmi ses tam sürede durur
        break;
      }

      // ---- taş, çark, su, kapaklar
      case 'SES-TAŞ-01': { // sürekli öğütme: hız düşünce kısılır, perdesi ve dönüş nabzı iner
        const n = k.gurultu(0);
        const hz = o.hiz ?? 1;
        const bp = k.filtre('bandpass', 110 + 130 * hz, 0.9);
        const orta = k.filtre('bandpass', 380 + 260 * hz, 1.2); // telefon hoparlöründe duyulan bant
        const tr = k.kazanc(0.7);
        const lfo = k.osc('sine', 0.12 + 0.68 * hz, 0);
        const lg = k.kazanc(0.3);
        lfo.connect(lg).connect(tr.gain);
        n.connect(bp).connect(tr).connect(hd);
        n.connect(orta).connect(k.kazanc(0.45)).connect(tr);
        n.connect(k.filtre('lowpass', 110)).connect(k.kazanc(0.7)).connect(hd);
        n.connect(k.filtre('highpass', 1800)).connect(k.kazanc(0.04)).connect(tr);
        let sonHiz = hz;
        h.ek = (y) => 0.2 + 0.8 * (y.hiz ?? 1);
        h.ozel = (y, s) => {
          const v = y.hiz ?? 1;
          if (Math.abs(v - sonHiz) < 0.02) return;
          sonHiz = v;
          bp.frequency.setTargetAtTime(110 + 130 * v, s, 0.1);
          orta.frequency.setTargetAtTime(380 + 260 * v, s, 0.1);
          lfo.frequency.setTargetAtTime(0.12 + 0.68 * v, s, 0.1);
        };
        break;
      }
      case 'SES-TAŞ-02': // durmadan 1,5 sn önce: yavaşlayan gıcırtı
        k.gicirti(hd, { uzun: sure, tepe: 1.6, nabiz: 34, nabizSon: 13, rez: [[1150, 9, 1], [2300, 6, 0.4]] });
        k.hisirti(hd, { uzun: sure, tepe: 0.25, frek: 200, q: 1, ac: 0.2 });
        break;
      case 'SES-TAŞ-03':
        k.vurus(hd, { frek: 75, son: 45, uzun: 0.4, tepe: 0.6 });
        k.hisirti(hd, { uzun: 0.55, tepe: 0.5, frek: 180, q: 1, ac: 0.01 });
        k.hisirti(hd, { bas: 0.02, uzun: 0.2, tepe: 0.35, frek: 900, q: 4, ac: 0.003 });
        break;
      case 'SES-TAŞ-04':
        k.hisirti(hd, { uzun: sure, tepe: 0.6, frek: 160, son: 260, q: 1, ac: 0.25 });
        k.vurus(hd, { frek: 70, son: 50, uzun: 0.3, tepe: 0.4 });
        k.gicirti(hd, { bas: 0.05, uzun: 0.5, tepe: 0.8, nabiz: 12, nabizSon: 30, rez: [[950, 8, 1]] });
        break;
      case 'SES-GRİ-07': { // taşın kalıcı durması: öğütme yavaşlayarak söner, taş oturur
        const n = k.gurultu(0, 1.75);
        const bp = k.filtre('bandpass', 240, 0.9);
        bp.frequency.setValueAtTime(240, k.t);
        bp.frequency.exponentialRampToValueAtTime(80, k.t + 1.7);
        const g = k.kazanc(0);
        k.egri(g.gain, [[0, 0], [0.03, 0.85], [1.0, 0.5], [1.74, 0]]);
        const tr = k.kazanc(0.75);
        const lfo = k.osc('sine', 0.8, 0, 1.75);
        lfo.frequency.exponentialRampToValueAtTime(0.1, k.t + 1.75);
        lfo.connect(k.kazanc(0.25)).connect(tr.gain);
        n.connect(bp).connect(g).connect(tr).connect(hd);
        k.gicirti(hd, { bas: 0.1, uzun: 1.5, tepe: 1.1, nabiz: 22, nabizSon: 6, rez: [[900, 8, 1]] });
        k.vurus(hd, { bas: 1.55, frek: 70, son: 40, uzun: 0.4, tepe: 0.7 });
        k.hisirti(hd, { bas: 1.55, uzun: 0.4, tepe: 0.45, frek: 300, tur: 'lowpass', ac: 0.006 });
        break;
      }
      case 'SES-GRİ-04': { // iç çark: kanat vuruşu, çalkantı, damla; hız taşla aynı
        const n = k.gurultu(0);
        const hz = o.hiz ?? 1;
        const lfo = k.osc('sine', 0.05 + 1.45 * hz, 0);
        const gT = k.kazanc(0.5);
        const gS = k.kazanc(0.3);
        lfo.connect(k.kazanc(0.45)).connect(gT.gain);
        lfo.connect(k.kazanc(-0.2)).connect(gS.gain);
        n.connect(k.filtre('lowpass', 230, 1.2)).connect(gT).connect(hd);
        n.connect(k.filtre('bandpass', 420, 2)).connect(k.kazanc(0.5)).connect(gT);
        n.connect(k.filtre('bandpass', 900, 1)).connect(gS).connect(hd);
        n.connect(k.filtre('highpass', 3500)).connect(k.kazanc(0.05)).connect(hd);
        let sonHiz = hz;
        h.ek = (y) => 0.3 + 0.7 * (y.hiz ?? 1);
        h.ozel = (y, s) => {
          const v = y.hiz ?? 1;
          if (Math.abs(v - sonHiz) < 0.02) return;
          sonHiz = v;
          lfo.frequency.setTargetAtTime(0.05 + 1.45 * v, s, 0.15);
        };
        break;
      }
      case 'SES-GRİ-05': // iç çark durma: seyrekleşen kanat vuruşları, çalkantı söner
        k.vuruslar(hd, { zamanlar: [0, 0.28, 0.6, 0.98, 1.42], tepeler: [1.2, 1.0, 0.8, 0.55, 0.35], uzun: 0.25, ac: 0.03, frek: 240, tur: 'lowpass', q: 1.2 });
        k.hisirti(hd, { uzun: 1.7, tepe: 0.3, frek: 900, q: 1, ac: 0.05 });
        k.gicirti(hd, { bas: 1.2, uzun: 0.5, tepe: 0.5, nabiz: 10, nabizSon: 4, rez: [[800, 8, 1]] });
        break;
      case 'SES-GRİ-06': { // su akışı: dökülme ve şırıltı
        const n = k.gurultu(0);
        const g1 = k.kazanc(0.55);
        const lfo = k.osc('sine', 0.27, 0);
        lfo.connect(k.kazanc(0.15)).connect(g1.gain);
        n.connect(k.filtre('bandpass', 1200, 0.6)).connect(g1).connect(hd);
        n.connect(k.filtre('highpass', 3800)).connect(k.kazanc(0.15)).connect(hd);
        n.connect(k.filtre('lowpass', 350)).connect(k.kazanc(0.35)).connect(hd);
        h.ek = (y) => y.ek ?? 1;
        break;
      }
      case 'SES-ÇRK-01': { // dış çark: gürleyen su, kepçe şaplaması, serpinti
        const n = k.gurultu(0);
        n.connect(k.filtre('lowpass', 380)).connect(k.kazanc(0.7)).connect(hd);
        n.connect(k.filtre('bandpass', 600, 0.8)).connect(k.kazanc(0.35)).connect(hd);
        const gP = k.kazanc(0.35);
        const lfo = k.osc('sine', 1.1, 0);
        lfo.connect(k.kazanc(0.32)).connect(gP.gain);
        n.connect(k.filtre('bandpass', 950, 1.4)).connect(gP).connect(hd);
        n.connect(k.filtre('highpass', 3000)).connect(k.kazanc(0.1)).connect(hd);
        break;
      }
      case 'SES-GRİ-01': { // kol: cırcır, sonra tok oturma; savak kolu daha ağır
        const agir = o.id === 'SAVAK';
        k.vuruslar(hd, { zamanlar: [0, 0.05, 0.1], tepeler: [0.5, 0.45, 0.4], uzun: 0.035, ac: 0.002, frek: agir ? 1900 : 2600, q: 2.5 });
        k.vurus(hd, { bas: 0.14, frek: agir ? 125 : 170, son: agir ? 65 : 90, uzun: 0.2, tepe: 0.6 });
        k.hisirti(hd, { bas: 0.14, uzun: 0.22, tepe: 0.5, frek: agir ? 320 : 420, q: 1.5, ac: 0.003 });
        break;
      }
      case 'SES-GRİ-02': // kapak kalkışı (0,6 sn): D2 ahşap ve hafif; SAVAK ağır, zincirli, su boşalır
        if (o.id === 'SAVAK') {
          k.gicirti(hd, { uzun: 0.65, tepe: 1.4, nabiz: 22, nabizSon: 30, rez: [[700, 8, 1], [1500, 6, 0.5]] });
          k.vuruslar(hd, { zamanlar: [0.02, 0.12, 0.2, 0.31, 0.4, 0.5], tepeler: [0.25, 0.2, 0.25, 0.2, 0.22, 0.18], uzun: 0.06, ac: 0.002, frek: 3200, q: 3 });
          k.hisirti(hd, { bas: 0.3, uzun: 0.65, tepe: 0.4, frek: 700, son: 400, q: 0.7, ac: 0.1 });
          k.vurus(hd, { bas: 0.6, frek: 85, son: 50, uzun: 0.35, tepe: 0.6 });
        } else {
          k.gicirti(hd, { uzun: 0.6, tepe: 1.0, nabiz: 40, nabizSon: 60, rez: [[1300, 8, 1]] });
          k.hisirti(hd, { uzun: 0.6, tepe: 0.25, frek: 900, q: 1, ac: 0.1 });
          k.hisirti(hd, { bas: 0.6, uzun: 0.15, tepe: 0.9, frek: 260, q: 5, ac: 0.002 });
        }
        break;
      case 'SES-GRİ-03': // savak kapağı gıcırtısı: kovalamaca başlar
        k.hisirti(hd, { uzun: 0.25, tepe: 0.6, frek: 300, q: 3, ac: 0.004 });
        k.gicirti(hd, { bas: 0.05, uzun: 1.5, tepe: 2.0, nabiz: 16, nabizSon: 30, rez: [[620, 9, 1], [1450, 7, 0.6]], titre: 3.7 });
        break;

      // ---- Değirmenci (adım, nefes; ses teli, çığlık yok)
      case 'SES-DEĞ-01': {
        const av = !!o.av;
        const v = [0.94, 1, 1.06, 0.98][this.cesit(id)];
        k.vurus(hd, { frek: 70 * v, son: 45, uzun: 0.3, tepe: av ? 1 : 0.85 });
        k.hisirti(hd, { uzun: 0.3, tepe: av ? 2.0 : 1.6, frek: 165 * v, q: 5, ac: 0.004 });
        k.hisirti(hd, { uzun: 0.18, tepe: 0.9, frek: 420 * v, q: 3, ac: 0.004 });
        k.hisirti(hd, { bas: 0.03, uzun: 0.12, tepe: 0.3, frek: 900 * v, q: 3, ac: 0.004 });
        if (o.yuzey === 'su') k.hisirti(hd, { bas: 0.01, uzun: 0.35, tepe: 0.8, frek: 1200, son: 2400, q: 0.8, ac: 0.01 });
        break;
      }
      case 'SES-DEĞ-02': // ağır, yavaş soluk verme
        k.nefes(hd, { uzun: 0.75, tepe: 0.5, frek: 480, son: 340, ac: 0.25 });
        break;
      case 'SES-DEĞ-03': // nefes kesilir, sessizlik, tek derin içe çekiş
        k.nefes(hd, { uzun: 0.15, tepe: 0.5, frek: 600, ac: 0.02, kes: true });
        k.nefes(hd, { bas: 0.55, uzun: 0.42, tepe: 0.65, frek: 400, son: 900, q: 1.3, ac: 0.35, kes: true });
        break;
      case 'SES-DEĞ-04': // ağır koşu, gürleyen tahta, kesik nefes
        for (const b of [0, 0.45]) {
          k.vurus(hd, { bas: b, frek: 65, son: 42, uzun: 0.3, tepe: 1 });
          k.hisirti(hd, { bas: b, uzun: 0.3, tepe: 1.8, frek: 160, q: 5, ac: 0.004 });
          k.hisirti(hd, { bas: b, uzun: 0.18, tepe: 0.9, frek: 430, q: 3, ac: 0.004 });
          k.nefes(hd, { bas: b + 0.1, uzun: 0.18, tepe: 0.6, frek: 700, ac: 0.02, kes: true });
        }
        k.hisirti(hd, { uzun: 0.95, tepe: 0.25, frek: 250, q: 2, ac: 0.05 });
        break;
      case 'SES-DEV-01': // kumaş kavranır, kesik nefes, tok
        k.hisirti(hd, { uzun: 0.2, tepe: 0.8, frek: 1800, q: 0.8, ac: 0.005 });
        k.nefes(hd, { bas: 0.05, uzun: 0.25, tepe: 0.6, frek: 700, ac: 0.02, kes: true });
        k.vurus(hd, { frek: 65, son: 40, uzun: 0.45, tepe: 0.6 });
        break;
      case 'SES-GRİ-08': // gürültüde kaybetti: kısa içe çekiş kesilir, sonra hafif soluk
        k.nefes(hd, { uzun: 0.22, tepe: 0.55, frek: 500, son: 800, ac: 0.18, kes: true });
        k.nefes(hd, { bas: 0.45, uzun: 0.32, tepe: 0.22, frek: 420, ac: 0.08 });
        break;
      case 'SES-GRİ-09': // koklama: üç kısa çekiş, bir soluk
        k.vuruslar(hd, { zamanlar: [0, 0.16, 0.32], tepeler: [0.4, 0.35, 0.45], uzun: 0.11, ac: 0.04, frek: 1600, q: 1.2 });
        k.nefes(hd, { bas: 0.45, uzun: 0.22, tepe: 0.25, frek: 500, ac: 0.05 });
        break;

      // ---- ortam (sürekli, düşük düzey)
      case 'SES-ORT-01': { // kıyı: rüzgâr, su şapırtısı, ara sıra çamur kabarcığı
        const n = k.gurultu(0, undefined, 0.9);
        const lp = k.filtre('lowpass', 450, 0.9);
        const lfoF = k.osc('sine', 0.06, 0);
        lfoF.connect(k.kazanc(200)).connect(lp.frequency);
        const gW = k.kazanc(0.6);
        k.osc('sine', 0.11, 0).connect(k.kazanc(0.25)).connect(gW.gain);
        n.connect(lp).connect(gW).connect(hd);
        const gL = k.kazanc(0.35);
        k.osc('sine', 0.37, 0).connect(k.kazanc(0.25)).connect(gL.gain);
        n.connect(k.filtre('bandpass', 500, 1.6)).connect(gL).connect(hd);
        this.parcaKur(h, 4, (pk, hedef) => pk.vurus(hedef, { frek: 280 + this.rastgele() * 120, son: 600, uzun: 0.07, tepe: 0.3, ac: 0.008 }));
        break;
      }
      case 'SES-ORT-03': { // değirmen: ark suyu, ara sıra tahta gıcırtısı
        const n = k.gurultu(0, undefined, 1.1);
        const gA = k.kazanc(0.7);
        k.osc('sine', 0.09, 0).connect(k.kazanc(0.12)).connect(gA.gain);
        n.connect(k.filtre('bandpass', 330, 0.9)).connect(gA).connect(hd);
        n.connect(k.filtre('highpass', 2500)).connect(k.kazanc(0.04)).connect(hd);
        this.parcaKur(h, 7, (pk, hedef) => {
          const nb = 12 + this.rastgele() * 14;
          pk.gicirti(hedef, { uzun: 0.5 + this.rastgele() * 0.6, tepe: 0.7, nabiz: nb, nabizSon: nb * (0.7 + this.rastgele() * 0.6), rez: [[500 + this.rastgele() * 600, 8, 1]] });
        });
        break;
      }
      case 'SES-GRİ-10': { // su kanalları: akan su, çiseleme, damla
        const n = k.gurultu(0, undefined, 0.95);
        const gA = k.kazanc(0.6);
        k.osc('sine', 0.13, 0).connect(k.kazanc(0.15)).connect(gA.gain);
        n.connect(k.filtre('bandpass', 650, 0.7)).connect(gA).connect(hd);
        n.connect(k.filtre('highpass', 2600)).connect(k.kazanc(0.1)).connect(hd);
        this.parcaKur(h, 2.5, (pk, hedef) => {
          const f = 800 + this.rastgele() * 700;
          pk.vurus(hedef, { frek: f, son: f * 1.8, uzun: 0.06, tepe: 0.35, ac: 0.003 });
        });
        break;
      }

      // ---- arayüz
      case 'SES-ÖLM-01':
        k.vurus(hd, { frek: 55, son: 30, uzun: 0.55, tepe: 0.7 });
        k.hisirti(hd, { uzun: 0.5, tepe: 0.4, frek: 300, tur: 'lowpass', ac: 0.02 });
        break;
      case 'SES-ARY-01': { // tek boğuk çan vuruşu
        const f = k.filtre('lowpass', 1500, 0.5);
        f.connect(hd);
        k.can(f, 0, sure - 0.02, 0.6);
        break;
      }
      default:
        k.vurus(hd, { frek: 200, uzun: 0.1, tepe: 0.2 });
    }
  }

  // Ortama ortalama ara sn'de bir rastgele parça ekler (konum güncellemesinde denenir)
  parcaKur(h, ara, kur) {
    let son = this.ctx.currentTime;
    h.ozel = (y, s) => {
      const dt = s - son;
      son = s;
      if (dt > 0 && this.rastgele() < dt / ara) this.parca(h, kur);
    };
  }
}
