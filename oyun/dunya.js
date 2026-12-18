// Deterministik simülasyon. DOM kullanmaz; tarayıcıda ve Node testlerinde aynı çalışır.
// Bir adım = 1/60 sn. Girdi: { x, y, zipla, tut, can }  (x: -1 sol … 1 sağ, y: 1 çubuk yukarı = derine)
// Oda düzeni: yerde derinlik serbest; çubuğun büyüklüğü hız kademesini, yönü x-z yönünü seçer.
// Hatlı (hat) yüzeylerde derinlik kilitli (Ö4). Zıplarken derinlik değişmez (Ö6); yürüyüp düşerken sürer.

import { OYUNCU as O, ADIM, SES_YARICAP, ADIM_ARALIK, CAN, OLUM, TAS } from './sabitler.js';
import { dusmanKur, dusmanAdim } from './dusman.js';

const EPS = 1e-6;
// Adımlı tümlemede (önce hız, sonra konum) tepe √(2gh) ile g·ADIM/2 kadar alçak kalır; bu pay onu kapatır.
const ZIP_HIZ = Math.sqrt(2 * O.yercekimi * O.zipYukseklik) + O.yercekimi * ADIM / 2;
const EN_HIZLI_DUSUS = 15;

export const BOS_GIRDI = Object.freeze({ x: 0, y: 0, zipla: false, tut: false, can: false });

// ---------------------------------------------------------------- odalar

const alanda = (a, x, z) => x >= a.x0 && x <= a.x1 && z >= a.z0 && z <= a.z1;

// Noktanın odası ve alanı; duvar şeridindeyse null.
export function odaBul(bolum, x, z) {
  for (const o of bolum.odalar) {
    for (let i = 0; i < o.alanlar.length; i++) if (alanda(o.alanlar[i], x, z)) return { oda: o.id, alan: i };
  }
  return null;
}

function odaGuncelle(d) {
  const p = d.oyuncu;
  const b = odaBul(d.bolum, p.x, p.z);
  p.alanda = !!b;
  if (!b) return;
  if (b.oda !== p.oda) olay(d, 'oda', p, { onceki: p.oda, oda: b.oda });
  p.oda = b.oda;
  p.alan = b.alan;
}

// ---------------------------------------------------------------- kurulum

export function dunyaKur(bolum, anlik = null) {
  const d = {
    bolum,
    t: 0,
    adimNo: 0,
    sandiklar: bolum.sandiklar.map((s) => ({ ...s, vy: 0 })),
    kapilar: bolum.kapilar.map((k) => ({ ...k, acik: false, acilma: 0 })),
    kollar: Object.fromEntries(bolum.kollar.map((k) => [k.id, false])),
    tas: { adim: 0, calisiyor: true, durdu: false, gicirdi: false, hiz: 1 },
    can: { bezli: true, basili: 0, degisti: false, sonCalis: -99, cevap: null, sonCevap: null, sonCinlama: -99 },
    oyuncu: null,
    dusman: null,
    kayitNo: 0,
    anlik: null,
    kayitYaz: false,
    olum: null,
    bitti: false,
    kovalamaca: false,
    olaylar: [],
    gurultuler: [],
    donguler: { tas: false, itme: false, icCark: false, su: false },
    onceki: { zipla: false, tut: false, can: false },
    sayac: { olum: 0, derinlikDusme: 0, calis: 0, kayit: 0 },
  };
  d.anlik = anlikAl(d, 0);
  if (anlik && anlikGecerli(bolum, anlik)) d.anlik = anlik;
  geriYukle(d);
  return d;
}

function yeniOyuncu(d, dogus) {
  const p = {
    x: dogus.x, y: dogus.y, z: dogus.z,
    vx: 0, vy: 0, vz: 0,
    yon: Math.cos(dogus.aci ?? 0) < -0.1 ? -1 : 1, // x'te baktığı yan (tutunma, çizim)
    aci: dogus.aci ?? 0, // çizim için gidiş yönü (radyan, 0 = +x, π/2 = kameraya doğru)
    yer: true,
    zemin: null,
    egik: false,
    durum: 'serbest', // serbest | tutunma | tirmanma | sendeleme | olu
    durumSure: 0,
    kenarAffi: 0,
    erkenBasis: 0,
    tepeY: dogus.y,
    hedefZ: null,
    kilitZ: null, // havada derinlik kilidi (zıplanan hat)
    tutunma: null,
    tirmanma: null,
    itilen: -1,
    itmeSure: 0,
    kademe: 'dur',
    adimSayac: 0,
    camur: null,
    camurZip: false,
    zipHiz: 0,
    saklanma: -1,
    saklaniyor: false,
    gorulerekSaklandi: false,
    oda: null,
    alan: 0,
    alanda: true, // bir odanın içinde (duvar ya da kapı şeridinde değil)
  };
  const b = odaBul(d.bolum, p.x, p.z);
  if (b) { p.oda = b.oda; p.alan = b.alan; }
  return p;
}

// ---------------------------------------------------------------- kayıt noktası

export function anlikAl(d, kayitNo) {
  return {
    surum: d.bolum.surum,
    bolum: d.bolum.ad,
    kayitNo,
    sandiklar: d.sandiklar.map((s) => ({ x0: s.x0, y0: s.y0, z0: s.z0 })),
    kapilar: Object.fromEntries(d.kapilar.map((k) => [k.id, k.acik])),
    kollar: { ...d.kollar },
    tasDurdu: d.tas.durdu,
    canBezli: d.can.bezli,
  };
}

export function anlikGecerli(bolum, a) {
  if (!a || typeof a !== 'object') return false;
  if (a.surum !== bolum.surum || a.bolum !== bolum.ad) return false;
  if (!Number.isInteger(a.kayitNo) || a.kayitNo < 0 || a.kayitNo >= bolum.kayitNoktalari.length) return false;
  if (!Array.isArray(a.sandiklar) || a.sandiklar.length !== bolum.sandiklar.length) return false;
  for (const s of a.sandiklar) {
    if (!s || ![s.x0, s.y0, s.z0].every(Number.isFinite)) return false;
  }
  if (!a.kapilar || typeof a.kapilar !== 'object' || !a.kollar || typeof a.kollar !== 'object') return false;
  if (!bolum.kapilar.every((k) => typeof a.kapilar[k.id] === 'boolean')) return false;
  if (!bolum.kollar.every((k) => typeof a.kollar[k.id] === 'boolean')) return false;
  return typeof a.tasDurdu === 'boolean' && typeof a.canBezli === 'boolean';
}

function geriYukle(d) {
  const a = d.anlik;
  const b = d.bolum;
  const kn = b.kayitNoktalari[a.kayitNo];
  d.kayitNo = a.kayitNo;
  d.sandiklar.forEach((s, i) => {
    const t = b.sandiklar[i];
    const o = a.sandiklar[i];
    s.x0 = o.x0; s.x1 = o.x0 + (t.x1 - t.x0);
    s.y0 = o.y0; s.y1 = o.y0 + (t.y1 - t.y0);
    s.z0 = o.z0; s.z1 = o.z0 + (t.z1 - t.z0);
    s.vy = 0;
  });
  for (const k of d.kapilar) { k.acik = a.kapilar[k.id]; k.acilma = k.acik ? 1 : 0; }
  for (const k of b.kollar) d.kollar[k.id] = a.kollar[k.id];
  d.tas.durdu = a.tasDurdu;
  d.tas.calisiyor = !a.tasDurdu;
  d.tas.adim = kn.tasAdim ?? 0;
  d.tas.gicirdi = false;
  d.tas.hiz = a.tasDurdu ? 0 : 1;
  d.can.bezli = a.canBezli;
  d.can.basili = 0;
  d.can.degisti = false;
  d.can.cevap = null;
  d.can.sonCinlama = -99;
  d.can.sonCalis = -99;
  d.oyuncu = yeniOyuncu(d, kn.dogus);
  d.oyuncu.egik = !bosMu(d, oyuncuKutusu(d.oyuncu, O.boy)); // alçak kemerde doğarsa eğik doğar
  d.kovalamaca = !!kn.kovalamaca;
  d.dusman = dusmanKur(b.dusman, kn.dusman, d);
  d.olum = null;
}

function kayitAl(d, no) {
  d.kayitNo = no;
  d.anlik = anlikAl(d, no);
  d.kayitYaz = true;
  d.sayac.kayit++;
  const kn = d.bolum.kayitNoktalari[no];
  olay(d, 'kayit', d.oyuncu, { no });
  if (kn.kovalamaca && !d.kovalamaca) {
    d.kovalamaca = true;
    olay(d, 'kovalamaca', d.oyuncu);
  }
}

// ---------------------------------------------------------------- yardımcılar

function olay(d, tur, yer, ek) {
  d.olaylar.push({ tur, t: d.t, x: yer.x, y: yer.y, z: yer.z ?? 0, ...ek });
}

function gurultu(d, yer, r, tur) {
  const z = yer.z ?? 0;
  const b = odaBul(d.bolum, yer.x, z);
  d.gurultuler.push({ x: yer.x, y: yer.y, z, r, tur, oda: b ? b.oda : d.oyuncu.oda });
}

const yaklas = (v, hedef, adim) => (v < hedef ? Math.min(v + adim, hedef) : Math.max(v - adim, hedef));
const isaret = (v) => (v > 0 ? 1 : v < 0 ? -1 : 0);
export const icinde3 = (b, x, y, z) => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1 && z >= b.z0 && z <= b.z1;

export function oyuncuKutusu(p, boy = p.egik ? O.egikBoy : O.boy) {
  return { x0: p.x - O.yariEn, x1: p.x + O.yariEn, y0: p.y, y1: p.y + boy, z0: p.z - O.yariDerinlik, z1: p.z + O.yariDerinlik };
}

function ortusur(a, b) {
  return a.x1 > b.x0 + EPS && a.x0 < b.x1 - EPS && a.y1 > b.y0 + EPS && a.y0 < b.y1 - EPS
    && a.z1 > b.z0 + EPS && a.z0 < b.z1 - EPS;
}

export function kapiKutusu(k) {
  const kalk = (k.y1 - k.y0) * k.acilma;
  return { x0: k.x0, x1: k.x1, y0: k.y0 + kalk, y1: k.y1 + kalk, z0: k.z0, z1: k.z1, kapi: k.id };
}

// Bütün katılar: duvarlar, sandıklar, kapalı kapaklar. haric: hesaba katılmayacak olan.
export function katilariGez(d, haric, f) {
  for (const s of d.bolum.katilar) f(s);
  if (d.kovalamaca && d.bolum.kovalamacaDuvari) f(d.bolum.kovalamacaDuvari);
  for (const s of d.sandiklar) if (s !== haric) f(s);
  for (const k of d.kapilar) if (k.acilma < 1) f(kapiKutusu(k));
}

export function bosMu(d, kutu, haric = null) {
  let bos = true;
  katilariGez(d, haric, (s) => { if (bos && ortusur(kutu, s)) bos = false; });
  return bos;
}

// Bir kutuyu tek eksende kaydırır; çarpışmada yüzeye yaslar. { m, carpan }
function eksenKaydir(d, kutu, ek, miktar, haric) {
  if (miktar === 0) return { m: 0, carpan: null };
  const a0 = ek + '0';
  const a1 = ek + '1';
  let m = miktar;
  let carpan = null;
  katilariGez(d, haric, (s) => {
    if (ek !== 'x' && !(kutu.x1 > s.x0 + EPS && kutu.x0 < s.x1 - EPS)) return;
    if (ek !== 'y' && !(kutu.y1 > s.y0 + EPS && kutu.y0 < s.y1 - EPS)) return;
    if (ek !== 'z' && !(kutu.z1 > s.z0 + EPS && kutu.z0 < s.z1 - EPS)) return;
    if (m > 0) {
      if (kutu[a1] <= s[a0] + EPS && kutu[a1] + m > s[a0]) { m = Math.max(0, s[a0] - kutu[a1]); carpan = s; }
    } else if (kutu[a0] >= s[a1] - EPS && kutu[a0] + m < s[a1]) {
      m = Math.min(0, s[a1] - kutu[a0]); carpan = s;
    }
  });
  return { m, carpan };
}

// Çubuktan hız kademesi (m/sn)
function kademeHizi(buyukluk) {
  if (buyukluk >= O.esikKosma) return O.kosma;
  if (buyukluk >= O.esikYurume) return O.yurume;
  if (buyukluk >= O.esikSessiz) return O.sessiz;
  return 0;
}

// ---------------------------------------------------------------- ana adım

export function adim(d, girdiHam) {
  const g = girdiHam || BOS_GIRDI;
  d.olaylar.length = 0;
  d.gurultuler.length = 0;
  d.kayitYaz = false;
  d.t += ADIM;
  d.adimNo++;

  const ziplaBas = g.zipla && !d.onceki.zipla;
  const tutBas = g.tut && !d.onceki.tut;
  d.onceki.zipla = !!g.zipla;
  d.onceki.tut = !!g.tut;
  d.onceki.can = !!g.can;

  tasAdim(d);
  kapiAdim(d);
  sandikYercekimi(d);

  if (d.olum) {
    olumAdim(d);
  } else if (!d.bitti) {
    oyuncuAdim(d, g, ziplaBas, tutBas);
    canAdim(d, g);
    tetikler(d);
  }
  if (!d.olum && !d.bitti) dusmanAdim(d, oldur);
  else if (d.olum && !d.olum.kuruldu) dusmanAdim(d, oldur);

  d.donguler.tas = d.tas.calisiyor && !d.tas.durdu;
  d.donguler.icCark = !d.tas.durdu;
  d.donguler.su = !!d.kollar.SU;
  d.donguler.itme = !d.olum && d.oyuncu.itilen >= 0 && Math.abs(d.oyuncu.vx) > 0.05;
}

function olumAdim(d) {
  const o = d.olum;
  o.t += ADIM;
  if (!o.kuruldu && o.t >= OLUM.kararma) {
    geriYukle(d);
    d.olum = o;
    o.kuruldu = true;
    olay(d, 'dogus', d.oyuncu, { kayitNo: d.kayitNo });
  }
  if (o.kuruldu && o.t >= OLUM.kararma + 0.3) d.olum = null;
}

export function oldur(d, sebep) {
  if (d.olum || d.bitti) return;
  const p = d.oyuncu;
  d.olum = { t: 0, sebep, kuruldu: false };
  p.durum = 'olu';
  p.vx = p.vz = 0;
  p.itilen = -1;
  d.sayac.olum++;
  olay(d, 'olum', p, { sebep });
}

// ---------------------------------------------------------------- çevre

function tasAdim(d) {
  const t = d.tas;
  const yer = d.bolum.tas;
  if (t.durdu) {
    t.calisiyor = false;
    t.hiz = Math.max(0, t.hiz - ADIM / TAS.sonme); // kalıcı duruşta görünür biçimde yavaşlar
    return;
  }
  const acik = Math.round(TAS.acik / ADIM);
  const dongu = acik + Math.round(TAS.kapali / ADIM);
  const gic = Math.round(TAS.gicirti / ADIM);
  const f = t.adim % dongu;
  t.adim++;
  const calis = f < acik;
  if (calis && !t.calisiyor) olay(d, 'tas-basla', yer);
  if (!calis && t.calisiyor) { olay(d, 'tas-dur', yer); t.gicirdi = false; }
  if (calis && !t.gicirdi && f >= acik - gic) { olay(d, 'tas-gicirti', yer); t.gicirdi = true; }
  t.calisiyor = calis;
  // görüntü hızı: 0,6 sn'de kalkar; gıcırtıda 1'den 0,2'ye iner (Ö82: durmadan önce görünür yavaşlama)
  if (!calis) t.hiz = 0;
  else if (f >= acik - gic) t.hiz = 0.2 + 0.8 * ((acik - f) / gic);
  else t.hiz = Math.min(1, (f + 1) * ADIM / TAS.kalkis);
}

function kapiAdim(d) {
  for (const k of d.kapilar) if (k.acik && k.acilma < 1) k.acilma = Math.min(1, k.acilma + ADIM / 0.6);
}

function sandikYercekimi(d) {
  for (const s of d.sandiklar) {
    s.vy = Math.max(s.vy - O.yercekimi * ADIM, -EN_HIZLI_DUSUS);
    const { m } = eksenKaydir(d, s, 'y', s.vy * ADIM, s);
    s.y0 += m; s.y1 += m;
    if (m > s.vy * ADIM + EPS) s.vy = 0;
  }
}

function tetikler(d) {
  const p = d.oyuncu;
  const b = d.bolum;
  for (let i = d.kayitNo + 1; i < b.kayitNoktalari.length; i++) {
    const t = b.kayitNoktalari[i].tetik;
    if (t && typeof t === 'object' && icinde3(t, p.x, p.y, p.z)) { kayitAl(d, i); break; }
  }
  if (icinde3(b.bitis, p.x, p.y, p.z) && !d.bitti) {
    d.bitti = true;
    d.bitisT = d.t;
    olay(d, 'bitis', p);
  }
  if (p.y < b.oldurmeY) oldur(d, 'harita');
}

// ---------------------------------------------------------------- oyuncu

function oyuncuAdim(d, g, ziplaBas, tutBas) {
  const p = d.oyuncu;
  p.durumSure += ADIM;

  if (p.durum === 'tutunma') return tutunmaAdim(d, g, ziplaBas);
  if (p.durum === 'tirmanma') return tirmanmaAdim(d);

  const sendeliyor = p.durum === 'sendeleme';
  if (sendeliyor && p.durumSure >= O.sendelemeSure) { p.durum = 'serbest'; p.durumSure = 0; }

  // bölgeler
  p.camur = null;
  if (p.yer) { p.camurZip = false; p.zipHiz = 0; }
  for (const c of d.bolum.camurlar) {
    if (p.yer && p.x >= c.x0 && p.x <= c.x1 && p.z >= c.z0 && p.z <= c.z1 && Math.abs(p.y - c.y) < 0.05) p.camur = c.tur;
  }
  p.saklanma = -1;
  d.bolum.saklanmalar.forEach((s, i) => {
    if (p.x >= s.x0 + 0.1 && p.x <= s.x1 - 0.1 && p.z >= s.z0 && p.z <= s.z1 && p.y >= s.y0 - 0.05 && p.y < s.y0 + 0.3) p.saklanma = i;
  });

  // tut: kol ve itme
  if (tutBas && p.yer) kolDene(d);
  itmeKontrol(d, g);

  // derinlik kilidi: hatlı yüzeyde, sandık tutarken ya da hatlı bir yerden zıplamışken
  const hat = p.yer && p.zemin && p.zemin.hat !== undefined ? p.zemin.hat : null;
  const zKilitli = hat !== null || p.itilen >= 0;

  // hedef hız: çubuğun büyüklüğü kademe, yönü x-z yönü (yalnız serbest zeminde z de)
  // dairesel ölü bölge: çubuk %15'in altındaysa durur; üstündeyse yönün iki bileşeni de korunur
  const cubukAcik = Math.hypot(g.x, g.y) >= O.esikSessiz;
  const gx = cubukAcik ? g.x : 0;
  const gz = cubukAcik ? -g.y : 0;
  let hedefVx = 0;
  let hedefVz = 0;
  if (p.yer && !zKilitli) {
    const buy = Math.min(1, Math.hypot(gx, gz));
    const hiz = hizSinirla(d, p, kademeHizi(buy), sendeliyor);
    if (buy > 0) { hedefVx = hiz * gx / buy; hedefVz = hiz * gz / buy; }
  } else if (!p.yer) {
    // havada: x denetimi sürer (kademe çubuğun büyüklüğünden), derinliğe denetim yok
    const buy = Math.min(1, Math.hypot(gx, gz));
    const hiz = hizSinirla(d, p, kademeHizi(buy), sendeliyor);
    // kalkış hızı korunur: havada çubuk gevşese de (koşudan yürüme kademesine düşse de) zıplama kısalmaz
    const hizH = isaret(gx) === isaret(p.vx) ? Math.max(hiz, p.zipHiz) : hiz;
    if (buy > 0) hedefVx = hizH * gx / buy;
  } else {
    // hatlı yüzeyde ya da sandık tutarken: yalnız x, kademe x'in büyüklüğünden
    const hiz = hizSinirla(d, p, kademeHizi(Math.abs(gx)), sendeliyor);
    hedefVx = isaret(gx) * hiz;
  }

  const hizlan = O.kosma / O.hizlanmaSure * ADIM;
  const dur = O.kosma / O.durmaSure * ADIM;
  const artiyorX = Math.abs(hedefVx) > Math.abs(p.vx) && isaret(hedefVx) !== -isaret(p.vx);
  p.vx = yaklas(p.vx, hedefVx, artiyorX ? hizlan : dur);
  if (gx !== 0 && p.itilen < 0 && !sendeliyor) p.yon = isaret(gx);

  // derinlik (z de çarpışmalı ilerler)
  let zHedef = null;
  let zHiz = 0;
  if (p.itilen >= 0) { const s = d.sandiklar[p.itilen]; zHedef = (s.z0 + s.z1) / 2; zHiz = 3; }
  else if (hat !== null) { zHedef = hat; zHiz = 6; }
  else if (!p.yer && p.hedefZ !== null) { zHedef = p.hedefZ; zHiz = 2.5; }
  else if (!p.yer && p.kilitZ !== null) { zHedef = p.kilitZ; zHiz = 6; }
  if (zHedef !== null) {
    p.vz = Math.max(-zHiz, Math.min(zHiz, (zHedef - p.z) / ADIM));
  } else if (p.yer && !sendeliyor) {
    const artiyorZ = Math.abs(hedefVz) > Math.abs(p.vz) && isaret(hedefVz) !== -isaret(p.vz);
    p.vz = yaklas(p.vz, hedefVz, artiyorZ ? hizlan : dur);
  } else if (p.yer) {
    p.vz = 0;
  }
  // havada, kilitsiz: yürüyerek düşüşte derinlik hızı sürer (denetim yok)

  if (p.yer && (Math.abs(p.vx) > 0.05 || Math.abs(p.vz) > 0.05)) p.aci = Math.atan2(p.vz, p.vx);

  // zıplama
  p.kenarAffi = p.yer ? O.kenarAffi : p.kenarAffi - ADIM;
  p.erkenBasis = ziplaBas ? O.erkenBasis : p.erkenBasis - ADIM;
  if (p.erkenBasis > 0 && p.kenarAffi > 0 && !p.egik && !sendeliyor && p.itilen < 0) {
    const carpan = p.camur === 'diz' ? Math.sqrt(O.camurZip) : 1;
    p.vy = ZIP_HIZ * carpan;
    p.camurZip = p.camur === 'diz'; // çamurdan zıplayan havada da çamur hızında kalır
    p.zipHiz = Math.abs(p.vx);
    p.kilitZ = p.zemin && p.zemin.hat !== undefined ? p.zemin.hat : p.z;
    p.yer = false;
    p.zemin = null;
    p.kenarAffi = 0;
    p.erkenBasis = 0;
    p.tepeY = p.y;
    p.vz = 0; // Ö6: zıplayışta derinlik değişmez
    p.hedefZ = derinlikHizalama(d);
    olay(d, 'zipla', p);
    cinla(d);
  }

  // eğilme: alçak tavanda ve saklanma yerinde kendiliğinden
  egilmeKarar(d, hedefVx, hedefVz);

  // hareket
  const oncekiYer = p.yer;
  const kutu = oyuncuKutusu(p);
  let rx = eksenKaydir(d, kutu, 'x', p.vx * ADIM, null);
  // itilen sandığa çarpınca sandığı it
  if (p.itilen >= 0 && rx.carpan === d.sandiklar[p.itilen]) {
    const s = d.sandiklar[p.itilen];
    const sm = eksenKaydir(d, s, 'x', p.vx * ADIM - rx.m, s).m;
    s.x0 += sm; s.x1 += sm;
    if (Math.abs(sm) > EPS) gurultuAralikli(d, s, 'itme');
    rx = eksenKaydir(d, kutu, 'x', p.vx * ADIM, null);
  }
  p.x += rx.m;
  kutu.x0 += rx.m; kutu.x1 += rx.m;
  if (rx.carpan && Math.abs(rx.m) < Math.abs(p.vx * ADIM) - EPS) {
    if (!p.yer && kenarTutunmaDene(d, rx.carpan, g)) return;
    if (p.yer && basamakDene(d, rx.carpan, isaret(p.vx), 0)) return;
    if (p.yer && !zKilitli && p.itilen < 0 && Math.abs(gx) >= Math.abs(gz)) koseKaydir(d, kutu, 'x', isaret(p.vx), gz, gx);
    p.vx = 0;
  }
  // çekme: sandık oyuncuyu izler
  if (p.itilen >= 0) {
    const s = d.sandiklar[p.itilen];
    const bitisik = p.itmeYon > 0 ? s.x0 - kutu.x1 : kutu.x0 - s.x1;
    if (bitisik > EPS) {
      const sm = eksenKaydir(d, s, 'x', p.itmeYon > 0 ? -bitisik : bitisik, s).m;
      s.x0 += sm; s.x1 += sm;
      if (Math.abs(sm) > EPS) gurultuAralikli(d, s, 'itme');
    }
  }

  const rz = eksenKaydir(d, kutu, 'z', p.vz * ADIM, null);
  p.z += rz.m;
  kutu.z0 += rz.m; kutu.z1 += rz.m;
  if (rz.carpan && Math.abs(rz.m) < Math.abs(p.vz * ADIM) - EPS) {
    if (p.yer && zHedef === null && basamakDene(d, rz.carpan, 0, isaret(p.vz))) return;
    if (p.yer && zHedef === null && p.itilen < 0 && Math.abs(gz) > Math.abs(gx)) koseKaydir(d, kutu, 'z', isaret(p.vz), gx, gz);
    p.vz = 0;
  }

  p.vy = Math.max(p.vy - O.yercekimi * ADIM, -EN_HIZLI_DUSUS);
  const ry = eksenKaydir(d, kutu, 'y', p.vy * ADIM, null);
  p.y += ry.m;
  if (ry.carpan && p.vy < 0) {
    p.zemin = ry.carpan;
    p.yer = true;
    if (!oncekiYer) inis(d);
    p.vy = 0;
  } else if (ry.carpan && p.vy > 0) {
    p.vy = 0;
  } else {
    if (p.yer) {
      // yürüyerek kenardan düştü: hatlı yüzeyden düşüyorsa derinlik kilitli kalır
      const z = p.zemin;
      // duvar üstü kapı eşiğidir (D3): oradan derinliğe inmek tasarlanmış geçiştir, sayılmaz
      if (z && z.tur !== 'duvar' && kutu.x1 > z.x0 && kutu.x0 < z.x1 && (kutu.z1 <= z.z0 || kutu.z0 >= z.z1)) {
        // ön ya da arka kenardan (derinlikten) düştü: Ö4'ün önlemek istediği kaza, sayılır
        d.sayac.derinlikDusme++;
        olay(d, 'derinlik-dusme', p, { zemin: z.id });
      }
      p.tepeY = p.y;
      p.hedefZ = null;
      p.kilitZ = p.zemin && p.zemin.hat !== undefined ? p.zemin.hat : null;
    }
    p.yer = false;
    p.zemin = null;
    p.tepeY = Math.max(p.tepeY, p.y);
  }
  if (!p.yer) yonYardimi(d);

  odaGuncelle(d);
  saklanmaGuncelle(d);
  adimSesi(d);
}

function hizSinirla(d, p, hiz, sendeliyor) {
  if (d.can.basili > 0 && !d.can.degisti) hiz = Math.min(hiz, O.yurume);
  if (p.itilen >= 0) hiz = Math.min(hiz, O.yurume) * (d.sandiklar[p.itilen].agir ? O.itmeAgir : O.itmeHafif);
  if (p.egik) hiz = Math.min(hiz, O.egik);
  if (p.camur === 'diz' || (!p.yer && p.camurZip)) hiz *= O.camurHiz;
  if (sendeliyor) hiz = 0;
  return hiz;
}

function gurultuAralikli(d, yer, tur) {
  const p = d.oyuncu;
  p.itmeSure += ADIM;
  if (p.itmeSure >= 0.5 || p.itmeSure === ADIM) {
    if (p.itmeSure >= 0.5) p.itmeSure = 0;
    gurultu(d, { x: (yer.x0 + yer.x1) / 2, y: yer.y0, z: (yer.z0 + yer.z1) / 2 }, SES_YARICAP.itme, tur);
  }
}

function egilmeKarar(d, hedefVx, hedefVz) {
  const p = d.oyuncu;
  const ayakta = bosMu(d, oyuncuKutusu(p, O.boy));
  let egik = !ayakta;
  const hiz = Math.hypot(hedefVx, hedefVz);
  if (ayakta && p.yer && hiz > 0.01) {
    const on = { ...p, x: p.x + (hedefVx / hiz) * 0.3, z: p.z + (hedefVz / hiz) * 0.3 };
    if (!bosMu(d, oyuncuKutusu(on, O.boy)) && bosMu(d, oyuncuKutusu(on, O.egikBoy))) egik = true;
  }
  if (p.saklanma >= 0 && p.yer) egik = true;
  if (egik !== p.egik) olay(d, egik ? 'egil' : 'kalk', p);
  p.egik = egik;
}

function saklanmaGuncelle(d) {
  const p = d.oyuncu;
  const simdi = p.saklanma >= 0 && p.egik && p.yer;
  if (simdi && !p.saklaniyor) {
    const e = d.dusman;
    p.gorulerekSaklandi = e.durum === 'av' && Math.hypot(e.x - p.x, e.z - p.z) <= 8;
    olay(d, 'saklan', p, { yer: d.bolum.saklanmalar[p.saklanma].id });
  }
  if (!simdi) p.gorulerekSaklandi = false;
  p.saklaniyor = simdi;
}

function adimSesi(d) {
  const p = d.oyuncu;
  const hiz = Math.hypot(p.vx, p.vz);
  if (!p.yer || hiz < 0.2) { p.kademe = 'dur'; p.adimSayac = 0; return; }
  let kademe;
  if (p.egik) kademe = 'egik';
  else if (hiz <= 1.0) kademe = 'sessiz';
  else if (hiz <= 2.2) kademe = 'yurume';
  else kademe = 'kosma';
  p.kademe = kademe;
  p.adimSayac += ADIM;
  if (p.adimSayac >= ADIM_ARALIK[kademe]) {
    p.adimSayac = 0;
    olay(d, 'adim', p, { kademe, camur: p.camur, yuzey: zeminYuzeyi(p) });
    gurultu(d, p, SES_YARICAP[kademe], 'adim');
  }
}

// Ayak sesi için zemin cinsi: çamur, tahta, taş, sığ su, un
const TAHTA = new Set(['raf', 'kiris', 'korkuluk', 'kerevet', 'kemer']);
export function zeminYuzeyi(p) {
  if (p.camur) return 'camur';
  const z = p.zemin;
  if (!z) return 'tas';
  if (z.yuzey) return z.yuzey;
  if (z.agir !== undefined || TAHTA.has(z.tur)) return 'tahta';
  if (z.tur === 'blok' && p.y >= 3.9) return 'tahta'; // asma kat, sahanlık, oluk
  return 'tas';
}

function inis(d) {
  const p = d.oyuncu;
  const dusus = p.tepeY - p.y;
  p.hedefZ = null;
  p.kilitZ = null;
  if (dusus >= O.dusmeOlum) {
    olay(d, 'dusme', p, { yukseklik: dusus });
    gurultu(d, p, SES_YARICAP.dusme, 'dusme');
    oldur(d, 'dusme');
    return;
  }
  if (dusus >= O.dusmeSendeleme) {
    olay(d, 'dusme', p, { yukseklik: dusus });
    gurultu(d, p, SES_YARICAP.dusme, 'dusme');
    p.durum = 'sendeleme';
    p.durumSure = 0;
    p.vx = 0;
    p.vz = 0;
  } else {
    olay(d, 'inis', p, { yukseklik: dusus, yuzey: zeminYuzeyi(p) });
    if (dusus >= 0.4) gurultu(d, p, SES_YARICAP.yurume, 'inis');
  }
  if (dusus >= 0.4) cinla(d);
}

// Atlayışta derinlik hizalama: önündeki hatlı katı 0,4 m içindeyse onun hattına kay.
function derinlikHizalama(d) {
  const p = d.oyuncu;
  let enIyi = null;
  let enYakin = Infinity;
  for (const s of d.bolum.katilar) {
    if (s.hat === undefined) continue;
    const ileri = p.yon > 0 ? s.x0 - p.x : p.x - s.x1;
    if (ileri < -0.3 || ileri > 3) continue;
    if (s.y1 > p.y + 2.2 || s.y1 < p.y - 3) continue;
    const dz = Math.abs(s.hat - p.z);
    if (dz > O.derinlikHizalama + EPS || dz < EPS) continue;
    if (ileri < enYakin) { enYakin = ileri; enIyi = s.hat; }
  }
  return enIyi;
}

// Zıplama yönü yardımı: iniş kenarı 0,3 Ç'den yakınsa oraya çek.
function yonYardimi(d) {
  const p = d.oyuncu;
  if (p.vy > 0 || Math.abs(p.vx) < 0.5) return;
  const yon = isaret(p.vx);
  const pay = 0.3 * 1.1;
  for (const s of d.bolum.katilar) {
    if (s.gorunmez) continue;
    if (!(p.z >= s.z0 && p.z <= s.z1)) continue;
    const ust = s.y1;
    if (p.y < ust || p.y - ust > 0.4) continue;
    const kenar = yon > 0 ? s.x0 : s.x1;
    const onKenar = p.x + yon * O.yariEn;
    const fark = (kenar - onKenar) * yon;
    if (fark > 0 && fark < pay) {
      const ayak = p.x + yon * O.yariEn;
      if ((yon > 0 && ayak < s.x0) || (yon < 0 && ayak > s.x1)) {
        const yeni = { ...p, x: p.x + yon * Math.min(fark, 1.2 * ADIM) };
        if (bosMu(d, oyuncuKutusu(yeni))) p.x = yeni.x;
      }
    }
  }
}

// Alçak basamağa (≤ 0,25 m) yürüyerek çıkma; x ya da z yönünde.
// Köşe kaydırma: bir köşeye ya da alçak taşa 0,5 m'den az payla takılınca öteki eksende boşluğa doğru kayar
// (dokunmatik çubukta birkaç derecelik sapma takılmaya dönmesin). Zemin olmayan yere kaydırmaz.
const KOSE_PAY = 0.5;
const KOSE_PAY_KOVALAMACA = 1.0;
const KOSE_HIZ = 2;
function koseKaydir(d, kutu, ek, yon, oteki, ana) {
  const yan = ek === 'x' ? 'z' : 'x';
  const kay = (k, e, m) => ({ ...k, [e + '0']: k[e + '0'] + m, [e + '1']: k[e + '1'] + m });
  const zeminVar = (k) => !bosMu(d, { ...k, y0: k.y0 - 0.06, y1: k.y0 - 0.01 });
  const pay = d.kovalamaca ? KOSE_PAY_KOVALAMACA : KOSE_PAY; // kaçarken erken dönüş daha çok affedilir
  // Çubuk eğikse önce o yanın bütün payı. Öteki yan yalnız eğim küçükse (≈20°'den az: dokunmatik sapması) ya da
  // eğik yan da kapalıysa (gerçek köşe) denenir; yoksa Çınar engel boyunca eğik yana kendiliğinden kayar
  // (çuvalın önünde çapraz yürüyüş), ters kaydırma onu ileri geri titretir.
  const sira = [];
  if (Math.abs(oteki) > 0.05) {
    const sy = isaret(oteki);
    const yanKapali = !bosMu(d, kay(kutu, yan, sy * 0.02));
    const yanlar = Math.abs(oteki) < 0.36 * Math.abs(ana) || yanKapali ? [sy, -sy] : [sy];
    for (const y of yanlar) for (let off = 0.02; off <= pay + EPS; off += 0.02) sira.push([y, off]);
  } else {
    for (let off = 0.02; off <= pay + EPS; off += 0.02) sira.push([1, off], [-1, off]);
  }
  const duvarli = new Set(); // yanda katı var: o yönde daha ötesi denenmez (ince duvarın arkasına "boşluk" sanılmaz)
  for (const [sy, off] of sira) {
    if (duvarli.has(sy)) continue;
    const k = kay(kutu, yan, sy * off);
    if (!bosMu(d, k)) { duvarli.add(sy); continue; }
    if (!zeminVar(k)) continue;
    const ilerde = kay(k, ek, yon * 0.06);
    if (!bosMu(d, ilerde) || !zeminVar(ilerde)) continue;
    const m = sy * Math.min(off, KOSE_HIZ * ADIM);
    const r = eksenKaydir(d, kutu, yan, m, null);
    d.oyuncu[yan] += r.m;
    kutu[yan + '0'] += r.m; kutu[yan + '1'] += r.m;
    return true;
  }
  return false;
}

function basamakDene(d, s, yx, yz) {
  const p = d.oyuncu;
  const fark = s.y1 - p.y;
  if (fark <= 0 || fark > 0.25 || s.gorunmez) return false;
  const yeni = { ...p, x: p.x + yx * 0.05, z: p.z + yz * 0.05, y: s.y1 + EPS };
  if (!bosMu(d, oyuncuKutusu(yeni))) return false;
  p.y = s.y1;
  p.x = yeni.x;
  p.z = yeni.z;
  return true;
}

function kenarTutunmaDene(d, s, g) {
  const p = d.oyuncu;
  if (s.gorunmez || p.egik) return false;
  const yon = isaret(p.vx);
  if (yon === 0 || isaret(g.x) !== yon) return false;
  const el = p.y + O.boy;
  const ust = s.y1;
  if (ust - p.y <= 0.25) { // ayak neredeyse üstte: basamak gibi çık
    const yeni = { ...p, x: p.x + yon * 0.05, y: ust + EPS };
    if (bosMu(d, oyuncuKutusu(yeni))) { p.y = ust; p.x = yeni.x; p.vy = 0; return true; }
    return false;
  }
  if (Math.abs(el - ust) > O.tutunmaMesafe) return false;
  const kenarX = yon > 0 ? s.x0 : s.x1;
  const ustteYer = { x: kenarX + yon * (O.yariEn + 0.1), y: ust + EPS, z: s.hat ?? p.z, egik: false };
  if (!bosMu(d, oyuncuKutusu(ustteYer, O.egikBoy))) return false;
  const b = p.biraktigi;
  if (b && d.t - b.t < 0.4 && Math.abs(b.kenarX - kenarX) < 0.01 && Math.abs(b.ust - ust) < 0.01) return false;
  // asılırken gövde bir şeye girmemeli
  if (!bosMu(d, oyuncuKutusu({ x: p.x, y: ust - O.boy, z: ustteYer.z }, O.boy))) return false;
  p.durum = 'tutunma';
  p.durumSure = 0;
  p.vx = p.vy = p.vz = 0;
  p.yon = yon;
  p.y = ust - O.boy;
  p.z = ustteYer.z;
  p.tutunma = { kenarX, ust, z: ustteYer.z, ustX: ustteYer.x }; // tırmanış, denetlenen bu yerde biter
  p.erkenBasis = 0; // tutunmadan önceki zıplama basışı tırmanış sonunda zıplatmasın
  p.kenarAffi = 0;
  p.hedefZ = null;
  p.kilitZ = null;
  olay(d, 'tutun', p);
  return true;
}

function tutunmaAdim(d, g, ziplaBas) {
  const p = d.oyuncu;
  const t = p.tutunma;
  // dokunmatik: çubuğun hafif itilmesi de tırmandırır; bırakmak için aşağı ya da geri yön baskın olmalı
  const ileri = g.x * p.yon;
  const buyukluk = Math.hypot(g.x, g.y);
  const birak = (g.y <= -0.5 && -g.y > ileri) || ileri <= -0.5;
  // yukarı baskın ya da ileri baskın (aşağı baskın ama yarımdan az çubuk: asılı kalır)
  const yukari = ziplaBas || (!birak && buyukluk >= O.esikSessiz && ileri > -0.3 && (g.y >= 0.1 || (ileri > 0 && ileri >= -g.y && p.durumSure > 0.25)));
  if (yukari) {
    p.durum = 'tirmanma';
    p.durumSure = 0;
    p.tirmanma = { x0: p.x, y0: p.y, x1: t.ustX, y1: t.ust, z: t.z };
    olay(d, 'tirman', p);
  } else if (birak) {
    p.biraktigi = { kenarX: t.kenarX, ust: t.ust, t: d.t }; // aynı kenara hemen yeniden tutunmasın (bırak-tutun döngüsü)
    p.durum = 'serbest';
    p.durumSure = 0;
    p.x -= p.yon * 0.05;
    p.yer = false;
    p.tepeY = p.y;
    p.kilitZ = p.z;
    p.tutunma = null;
  }
}

function tirmanmaAdim(d) {
  const p = d.oyuncu;
  const t = p.tirmanma;
  const f = Math.min(1, p.durumSure / O.tirmanmaSure);
  const yf = Math.min(1, f / 0.6);
  const xf = Math.max(0, (f - 0.4) / 0.6);
  p.y = t.y0 + (t.y1 - t.y0) * yf;
  p.x = t.x0 + (t.x1 - t.x0) * xf;
  p.z = t.z;
  if (f >= 1) {
    p.durum = 'serbest';
    p.durumSure = 0;
    p.yer = true;
    p.vy = 0;
    p.tepeY = p.y;
    p.tutunma = p.tirmanma = null;
    p.erkenBasis = 0;
    p.kenarAffi = 0;
    p.egik = !bosMu(d, oyuncuKutusu(p, O.boy));
    // üstteki zemini bul
    const alt = { ...oyuncuKutusu(p), y0: p.y - 0.05, y1: p.y + 0.01 };
    katilariGez(d, null, (s) => { if (ortusur(alt, s)) p.zemin = s; });
    odaGuncelle(d);
  }
}

function itmeKontrol(d, g) {
  const p = d.oyuncu;
  if (p.itilen >= 0) {
    const s = d.sandiklar[p.itilen];
    const kutu = oyuncuKutusu(p);
    const bitisik = p.itmeYon > 0 ? s.x0 - kutu.x1 : kutu.x0 - s.x1;
    if (!g.tut || !p.yer || bitisik > 0.15 || Math.abs(s.y0 - p.y) > 0.1) {
      p.itilen = -1;
      olay(d, 'birak', p);
    }
    return;
  }
  if (!g.tut || !p.yer || p.egik) return;
  const kutu = oyuncuKutusu(p);
  d.sandiklar.forEach((s, i) => {
    if (p.itilen >= 0) return;
    if (Math.abs(s.y0 - p.y) > 0.1) return;
    // sandığın derinliğinde olmalı (köşesinden tutulmaz)
    if (Math.abs(p.z - (s.z0 + s.z1) / 2) > (s.z1 - s.z0) / 2) return;
    const sag = s.x0 - kutu.x1;
    const sol = kutu.x0 - s.x1;
    if (sag >= -EPS && sag < 0.1) { p.itilen = i; p.itmeYon = 1; }
    else if (sol >= -EPS && sol < 0.1) { p.itilen = i; p.itmeYon = -1; }
    if (p.itilen >= 0) { p.yon = p.itmeYon; p.itmeSure = 0; olay(d, 'tut', p, { sandik: s.id }); }
  });
}

function kolDene(d) {
  const p = d.oyuncu;
  for (const k of d.bolum.kollar) {
    if (d.kollar[k.id]) continue;
    if (Math.abs(p.x - k.x) > 0.8 || Math.abs(p.y - k.y) > 0.3 || Math.abs(p.z - k.z) > 0.6) continue;
    kolCek(d, k);
    return;
  }
}

function kolCek(d, k) {
  d.kollar[k.id] = true;
  olay(d, 'kol', k, { id: k.id });
  const kapi = d.kapilar.find((x) => x.id === k.acar);
  if (kapi && !kapi.acik) {
    kapi.acik = true;
    olay(d, 'kapi', { x: (kapi.x0 + kapi.x1) / 2, y: kapi.y0, z: (kapi.z0 + kapi.z1) / 2 }, { id: kapi.id });
  }
  if (k.tasDurdurur && !d.tas.durdu) {
    olay(d, 'tas-dur', d.bolum.tas, { kalici: true });
    d.tas.durdu = true;
    d.tas.calisiyor = false;
    if (d.bolum.icCark) olay(d, 'cark-dur', d.bolum.icCark);
  }
  if (k.nobet) d.dusman.nobetCagir = true;
  const no = d.bolum.kayitNoktalari.findIndex((kn) => kn.tetik === `kol:${k.id}`);
  if (no > d.kayitNo) kayitAl(d, no);
}

// ---------------------------------------------------------------- çan

function canAdim(d, g) {
  const c = d.can;
  const p = d.oyuncu;
  if (g.can) {
    c.basili += ADIM;
    if (!c.degisti && c.basili >= CAN.bezSure) {
      c.bezli = !c.bezli;
      c.degisti = true;
      olay(d, c.bezli ? 'can-bez-sar' : 'can-bez-ac', p);
    }
  } else {
    if (c.basili > 0 && !c.degisti && !c.bezli && d.t - c.sonCalis >= CAN.calisAra) canCal(d);
    c.basili = 0;
    c.degisti = false;
  }
  // bezi açık çan koşarken çınlar (en çok 0,6 sn'de bir)
  if (p.kademe === 'kosma') cinla(d);
  if (c.cevap && d.t >= c.cevap.zaman) {
    const h = c.cevap.hedef;
    // cevap hedefin üstünden, Çınar'ın en az 6 m yukarısından gelir
    const cev = { x: h.x, y: Math.max(h.y, p.y) + CAN.cevapYukseklik, z: h.z, yon: isaret(h.x - p.x) || 1, hedef: { ...h } };
    c.sonCevap = { ...cev, t: d.t };
    olay(d, 'abla-cevap', cev, { yon: cev.yon, hedef: cev.hedef });
    c.cevap = null;
  }
}

function cinla(d) {
  const c = d.can;
  if (c.bezli || d.t - c.sonCinlama < 0.6) return;
  c.sonCinlama = d.t;
  olay(d, 'can-cinlama', d.oyuncu);
  gurultu(d, d.oyuncu, SES_YARICAP.canCinlama, 'cinlama');
}

function canCal(d) {
  const c = d.can;
  const p = d.oyuncu;
  c.sonCalis = d.t;
  d.sayac.calis++;
  olay(d, 'can-cal', p);
  gurultu(d, p, SES_YARICAP.can, 'can');
  c.cevap = { zaman: d.t + CAN.cevapGecikme, hedef: cevapHedefi(d) };
}

export function cevapHedefi(d) {
  const p = d.oyuncu;
  // kapı şeridinde (iki bölge arasında) yakın noktaları da dener
  const kaymalar = [[0, 0], [0.25, 0], [-0.25, 0], [0, 0.25], [0, -0.25], [0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]];
  for (const [ox, oz] of kaymalar) {
    for (const c of d.bolum.cevaplar) {
      if (!icinde3(c, p.x + ox, p.y, p.z + oz)) continue;
      if (c.kosul && d.kollar[c.kosul.kol] !== c.kosul.cekildi) continue;
      return c.hedef;
    }
  }
  return { x: p.x + 10, y: p.y, z: p.z };
}

// ---------------------------------------------------------------- test yardımcıları

// Bot ileriye bakarken dünyayı kopyalar. Bölüm verisi paylaşılır.
export function dunyaKopyala(d) {
  const { bolum, ...geri } = d;
  const zemin = d.oyuncu.zemin;
  const k = structuredClone(geri);
  k.bolum = bolum;
  // zemin referansı statik katıya ya da sandığa işaret ediyorsa aynı nesneyi kullan
  if (zemin && bolum.katilar.includes(zemin)) k.oyuncu.zemin = zemin;
  else if (zemin) { const i = d.sandiklar.indexOf(zemin); if (i >= 0) k.oyuncu.zemin = k.sandiklar[i]; }
  return k;
}

export function oyuncuSikisti(d) {
  const p = d.oyuncu;
  if (p.durum === 'olu' || p.durum === 'tirmanma') return false;
  const kutu = oyuncuKutusu(p);
  kutu.x0 += 0.02; kutu.x1 -= 0.02; kutu.y0 += 0.02; kutu.y1 -= 0.02; kutu.z0 += 0.02; kutu.z1 -= 0.02;
  return !bosMu(d, kutu);
}
