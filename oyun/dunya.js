// Deterministik simülasyon. DOM kullanmaz; tarayıcıda ve Node testlerinde aynı çalışır.
// Bir adım = 1/60 sn. Girdi: { x, y, zipla, tut, can }  (x: -1 sol … 1 sağ, y: 1 çubuk yukarı = derine)

import { OYUNCU as O, ADIM, SES_YARICAP, ADIM_ARALIK, CAN, OLUM, TAS } from './sabitler.js';
import { dusmanKur, dusmanAdim } from './dusman.js';

const EPS = 1e-6;
const ZIP_HIZ = Math.sqrt(2 * O.yercekimi * O.zipYukseklik);
const EN_HIZLI_DUSUS = 15;

export const BOS_GIRDI = Object.freeze({ x: 0, y: 0, zipla: false, tut: false, can: false });

// ---------------------------------------------------------------- kurulum

export function dunyaKur(bolum, anlik = null) {
  const d = {
    bolum,
    t: 0,
    adimNo: 0,
    sandiklar: bolum.sandiklar.map((s) => ({ ...s, vy: 0 })),
    kapi: { ...bolum.kapi, acik: false, acilma: 0 },
    kol: { cekildi: false },
    tas: { adim: 0, calisiyor: true, durdu: false, gicirdi: false },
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
    donguler: { tas: false, itme: false },
    onceki: { zipla: false, tut: false, can: false },
    sayac: { olum: 0, derinlikDusme: 0, calis: 0, kayit: 0 },
  };
  d.anlik = anlikAl(d, 0);
  if (anlik && anlikGecerli(bolum, anlik)) d.anlik = anlik;
  geriYukle(d);
  return d;
}

function yeniOyuncu(dogus) {
  return {
    x: dogus.x, y: dogus.y, z: dogus.z,
    vx: 0, vy: 0, vz: 0,
    yon: 1,
    yer: true,
    zemin: null,
    egik: false,
    durum: 'serbest', // serbest | tutunma | tirmanma | sendeleme | olu
    durumSure: 0,
    kenarAffi: 0,
    erkenBasis: 0,
    tepeY: dogus.y,
    hedefZ: null,
    tutunma: null,
    tirmanma: null,
    itilen: -1,
    itmeSure: 0,
    kademe: 'dur',
    adimSayac: 0,
    camur: null,
    saklanma: -1,
    saklaniyor: false,
    gorulerekSaklandi: false,
  };
}

// ---------------------------------------------------------------- kayıt noktası

export function anlikAl(d, kayitNo) {
  return {
    surum: d.bolum.surum,
    bolum: d.bolum.ad,
    kayitNo,
    sandiklar: d.sandiklar.map((s) => ({ x0: s.x0, y0: s.y0, z0: s.z0 })),
    kapiAcik: d.kapi.acik,
    kolCekildi: d.kol.cekildi,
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
  return typeof a.kapiAcik === 'boolean' && typeof a.kolCekildi === 'boolean'
    && typeof a.tasDurdu === 'boolean' && typeof a.canBezli === 'boolean';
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
  d.kapi.acik = a.kapiAcik;
  d.kapi.acilma = a.kapiAcik ? 1 : 0;
  d.kol.cekildi = a.kolCekildi;
  d.tas.durdu = a.tasDurdu;
  d.tas.calisiyor = !a.tasDurdu;
  d.tas.adim = 0;
  d.tas.gicirdi = false;
  d.can.bezli = a.canBezli;
  d.can.basili = 0;
  d.can.degisti = false;
  d.can.cevap = null;
  d.can.sonCinlama = -99;
  d.can.sonCalis = -99;
  d.oyuncu = yeniOyuncu(kn.dogus);
  d.dusman = dusmanKur(b.dusman, kn.dusman);
  d.kovalamaca = !!kn.kovalamaca;
  d.olum = null;
}

function kayitAl(d, no) {
  d.kayitNo = no;
  d.anlik = anlikAl(d, no);
  d.kayitYaz = true;
  d.sayac.kayit++;
  const kn = d.bolum.kayitNoktalari[no];
  if (kn.kovalamaca) d.kovalamaca = true;
  olay(d, 'kayit', d.oyuncu, { no });
}

// ---------------------------------------------------------------- yardımcılar

function olay(d, tur, yer, ek) {
  d.olaylar.push({ tur, t: d.t, x: yer.x, y: yer.y, z: yer.z ?? 0, ...ek });
}

function gurultu(d, yer, r, tur) {
  d.gurultuler.push({ x: yer.x, y: yer.y, z: yer.z ?? 0, r, tur });
}

const yaklas = (v, hedef, adim) => (v < hedef ? Math.min(v + adim, hedef) : Math.max(v - adim, hedef));
const isaret = (v) => (v > 0 ? 1 : v < 0 ? -1 : 0);
const icinde = (b, x, y) => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1;

export function oyuncuKutusu(p, boy = p.egik ? O.egikBoy : O.boy) {
  return { x0: p.x - O.yariEn, x1: p.x + O.yariEn, y0: p.y, y1: p.y + boy, z0: p.z - O.yariDerinlik, z1: p.z + O.yariDerinlik };
}

function ortusur(a, b) {
  return a.x1 > b.x0 + EPS && a.x0 < b.x1 - EPS && a.y1 > b.y0 + EPS && a.y0 < b.y1 - EPS
    && a.z1 > b.z0 + EPS && a.z0 < b.z1 - EPS;
}

function kapiKutusu(d) {
  const k = d.kapi;
  const kalk = (k.y1 - k.y0) * k.acilma;
  return { x0: k.x0, x1: k.x1, y0: k.y0 + kalk, y1: k.y1 + kalk, z0: k.z0, z1: k.z1, kapi: true };
}

// Bütün katılar: duvarlar, sandıklar, kapı. haric: hesaba katılmayacak olan.
export function katilariGez(d, haric, f) {
  for (const s of d.bolum.katilar) f(s);
  for (const s of d.sandiklar) if (s !== haric) f(s);
  if (d.kapi.acilma < 1) f(kapiKutusu(d));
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
  if (t.durdu) { t.calisiyor = false; return; }
  t.adim++;
  const acik = Math.round(TAS.acik / ADIM);
  const dongu = acik + Math.round(TAS.kapali / ADIM);
  const f = t.adim % dongu;
  const calis = f < acik;
  const yer = d.bolum.tas;
  if (calis && !t.calisiyor) olay(d, 'tas-basla', yer);
  if (!calis && t.calisiyor) { olay(d, 'tas-dur', yer); t.gicirdi = false; }
  if (calis && !t.gicirdi && f >= acik - Math.round(TAS.gicirti / ADIM)) { olay(d, 'tas-gicirti', yer); t.gicirdi = true; }
  t.calisiyor = calis;
}

function kapiAdim(d) {
  const k = d.kapi;
  if (k.acik && k.acilma < 1) k.acilma = Math.min(1, k.acilma + ADIM / 0.6);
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
    if (t && t !== 'kol' && icinde(t, p.x, p.y)) { kayitAl(d, i); break; }
  }
  if (icinde(b.bitis, p.x, p.y) && !d.bitti) {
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
  for (const c of d.bolum.camurlar) {
    if (p.yer && p.x >= c.x0 && p.x <= c.x1 && Math.abs(p.y - c.y) < 0.05) p.camur = c.tur;
  }
  p.saklanma = -1;
  d.bolum.saklanmalar.forEach((s, i) => {
    if (p.x >= s.x0 + 0.1 && p.x <= s.x1 - 0.1 && p.z >= s.z0 && p.z <= s.z1 && p.y >= s.y0 - 0.05 && p.y < s.y0 + 0.3) p.saklanma = i;
  });

  // tut: kol ve itme
  if (tutBas && p.yer) kolDene(d);
  itmeKontrol(d, g);

  // hedef hız
  const ax = Math.abs(g.x);
  let hiz = 0;
  if (ax >= O.esikKosma) hiz = O.kosma;
  else if (ax >= O.esikYurume) hiz = O.yurume;
  else if (ax >= O.esikSessiz) hiz = O.sessiz;
  if (d.can.basili > 0 && !d.can.degisti) hiz = Math.min(hiz, O.yurume);
  if (p.itilen >= 0) hiz = Math.min(hiz, O.yurume) * (d.sandiklar[p.itilen].agir ? O.itmeAgir : O.itmeHafif);
  if (p.egik) hiz = Math.min(hiz, O.egik);
  if (p.camur === 'diz') hiz *= O.camurHiz;
  if (sendeliyor) hiz = 0;
  const yon = ax >= O.esikSessiz ? isaret(g.x) : 0;
  const hedefVx = yon * hiz;

  const hizlan = O.kosma / O.hizlanmaSure * ADIM;
  const dur = O.kosma / O.durmaSure * ADIM;
  const artiyor = Math.abs(hedefVx) > Math.abs(p.vx) && isaret(hedefVx) !== -isaret(p.vx);
  p.vx = yaklas(p.vx, hedefVx, artiyor ? hizlan : dur);
  if (yon !== 0 && p.itilen < 0 && !sendeliyor) p.yon = yon;

  // derinlik (z de çarpışmalı ilerler)
  const hat = p.yer && p.zemin && p.zemin.hat !== undefined ? p.zemin.hat : null;
  let zHedef = null;
  let zHiz = 0;
  if (p.itilen >= 0) { const s = d.sandiklar[p.itilen]; zHedef = (s.z0 + s.z1) / 2; zHiz = 3; }
  else if (hat !== null) { zHedef = hat; zHiz = 6; }
  else if (!p.yer && p.hedefZ !== null) { zHedef = p.hedefZ; zHiz = 2.5; }
  if (zHedef !== null) {
    p.vz = Math.max(-zHiz, Math.min(zHiz, (zHedef - p.z) / ADIM));
  } else if (p.yer && !sendeliyor) {
    const ay = Math.abs(g.y) >= O.esikSessiz ? -g.y : 0;
    p.vz = yaklas(p.vz, ay * O.derinlikHizi, O.derinlikHizi / O.hizlanmaSure * ADIM);
  } else {
    p.vz = 0;
  }

  // zıplama
  p.kenarAffi = p.yer ? O.kenarAffi : p.kenarAffi - ADIM;
  p.erkenBasis = ziplaBas ? O.erkenBasis : p.erkenBasis - ADIM;
  if (p.erkenBasis > 0 && p.kenarAffi > 0 && !p.egik && !sendeliyor && p.itilen < 0) {
    const carpan = p.camur === 'diz' ? Math.sqrt(O.camurZip) : 1;
    p.vy = ZIP_HIZ * carpan;
    p.yer = false;
    p.zemin = null;
    p.kenarAffi = 0;
    p.erkenBasis = 0;
    p.tepeY = p.y;
    p.hedefZ = derinlikHizalama(d);
    olay(d, 'zipla', p);
    cinla(d);
  }

  // eğilme: alçak tavanda ve saklanma yerinde kendiliğinden
  egilmeKarar(d, hedefVx);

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
    if (p.yer && basamakDene(d, rx.carpan)) return;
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
  if (rz.carpan) p.vz = 0;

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
    if (p.yer) { p.tepeY = p.y; p.hedefZ = null; }
    p.yer = false;
    p.zemin = null;
    p.tepeY = Math.max(p.tepeY, p.y);
  }
  if (!p.yer) yonYardimi(d);

  saklanmaGuncelle(d);
  adimSesi(d);
}

function gurultuAralikli(d, yer, tur) {
  const p = d.oyuncu;
  p.itmeSure += ADIM;
  if (p.itmeSure >= 0.5 || p.itmeSure === ADIM) {
    if (p.itmeSure >= 0.5) p.itmeSure = 0;
    gurultu(d, { x: (yer.x0 + yer.x1) / 2, y: yer.y0, z: (yer.z0 + yer.z1) / 2 }, SES_YARICAP.itme, tur);
  }
}

function egilmeKarar(d, hedefVx) {
  const p = d.oyuncu;
  const ayakta = bosMu(d, oyuncuKutusu(p, O.boy));
  let egik = !ayakta;
  if (ayakta && p.yer && Math.abs(hedefVx) > 0.01) {
    const on = { ...p, x: p.x + isaret(hedefVx) * 0.3 };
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
    p.gorulerekSaklandi = e.durum === 'av' && Math.abs(e.x - p.x) <= 8;
    olay(d, 'saklan', p);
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
    olay(d, 'adim', p, { kademe, camur: p.camur });
    gurultu(d, p, SES_YARICAP[kademe], 'adim');
  }
}

function inis(d) {
  const p = d.oyuncu;
  const dusus = p.tepeY - p.y;
  p.hedefZ = null;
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
  } else {
    olay(d, 'inis', p, { yukseklik: dusus });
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
      if ((yon > 0 && ayak < s.x0) || (yon < 0 && ayak > s.x1)) p.x += yon * Math.min(fark, 1.2 * ADIM);
    }
  }
}

function basamakDene(d, s) {
  const p = d.oyuncu;
  const fark = s.y1 - p.y;
  if (fark <= 0 || fark > 0.25 || s.gorunmez) return false;
  const yeni = { ...p, x: p.x + isaret(p.vx) * 0.05, y: s.y1 + EPS };
  if (!bosMu(d, oyuncuKutusu(yeni))) return false;
  p.y = s.y1;
  p.x = yeni.x;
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
  p.durum = 'tutunma';
  p.durumSure = 0;
  p.vx = p.vy = p.vz = 0;
  p.yon = yon;
  p.y = ust - O.boy;
  if (s.hat !== undefined) p.z = s.hat;
  p.tutunma = { kenarX, ust, z: ustteYer.z };
  p.hedefZ = null;
  olay(d, 'tutun', p);
  return true;
}

function tutunmaAdim(d, g, ziplaBas) {
  const p = d.oyuncu;
  const t = p.tutunma;
  const yukari = g.y >= 0.5 || ziplaBas || (isaret(g.x) === p.yon && Math.abs(g.x) >= 0.5 && p.durumSure > 0.25);
  const birak = g.y <= -0.5 || (isaret(g.x) === -p.yon && Math.abs(g.x) >= 0.5);
  if (yukari) {
    p.durum = 'tirmanma';
    p.durumSure = 0;
    p.tirmanma = { x0: p.x, y0: p.y, x1: t.kenarX + p.yon * (O.yariEn + 0.12), y1: t.ust, z: t.z };
    olay(d, 'tirman', p);
  } else if (birak) {
    p.durum = 'serbest';
    p.durumSure = 0;
    p.x -= p.yon * 0.05;
    p.yer = false;
    p.tepeY = p.y;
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
    p.egik = !bosMu(d, oyuncuKutusu(p, O.boy));
    // üstteki zemini bul
    const alt = { ...oyuncuKutusu(p), y0: p.y - 0.05, y1: p.y + 0.01 };
    katilariGez(d, null, (s) => { if (ortusur(alt, s)) p.zemin = s; });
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
    if (kutu.z1 < s.z0 - 0.05 || kutu.z0 > s.z1 + 0.05) return;
    const sag = s.x0 - kutu.x1;
    const sol = kutu.x0 - s.x1;
    if (sag >= -EPS && sag < 0.1) { p.itilen = i; p.itmeYon = 1; }
    else if (sol >= -EPS && sol < 0.1) { p.itilen = i; p.itmeYon = -1; }
    if (p.itilen >= 0) { p.yon = p.itmeYon; p.itmeSure = 0; olay(d, 'tut', p); }
  });
}

function kolDene(d) {
  const p = d.oyuncu;
  const k = d.bolum.kol;
  if (d.kol.cekildi) return;
  if (Math.abs(p.x - k.x) > 0.8 || Math.abs(p.y - k.y) > 0.3) return;
  d.kol.cekildi = true;
  d.kapi.acik = true;
  d.tas.durdu = true;
  olay(d, 'kol', k);
  olay(d, 'kapi', { x: d.kapi.x0, y: d.kapi.y0, z: 0 });
  if (d.tas.calisiyor) olay(d, 'tas-dur', d.bolum.tas);
  d.tas.calisiyor = false;
  const no = d.bolum.kayitNoktalari.findIndex((k2) => k2.tetik === 'kol');
  if (no > d.kayitNo) kayitAl(d, no);
  const e = d.dusman;
  if (e.durum !== 'av') { e.durum = 'kusku'; e.sebep = 'kol'; e.sure = 0; e.gorSure = 0; e.hedefX = p.x; olay(d, 'dusman-kusku', e); }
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
    const hx = c.cevap.hedefX;
    const yon = isaret(hx - p.x);
    const cev = { x: p.x + yon * Math.min(8, Math.abs(hx - p.x)), y: p.y + CAN.cevapYukseklik + 2, z: -1, yon, hedefX: hx };
    c.sonCevap = { ...cev, t: d.t };
    olay(d, 'abla-cevap', cev, { yon, hedefX: hx });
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
  c.cevap = { zaman: d.t + CAN.cevapGecikme, hedefX: cevapHedefi(d) };
}

export function cevapHedefi(d) {
  const p = d.oyuncu;
  for (const c of d.bolum.cevaplar) if (icinde(c, p.x, p.y)) return c.hedefX;
  return p.x + 10;
}

// ---------------------------------------------------------------- test yardımcıları

// Bot ileriye bakarken dünyayı kopyalar. Bölüm verisi paylaşılır.
export function dunyaKopyala(d) {
  const { bolum, ...geri } = d;
  const k = structuredClone(geri);
  k.bolum = bolum;
  // zemin referansı statik katıya işaret ediyorsa aynı nesneyi kullan
  if (d.oyuncu.zemin && bolum.katilar.includes(d.oyuncu.zemin)) k.oyuncu.zemin = d.oyuncu.zemin;
  return k;
}

export function oyuncuSikisti(d) {
  const p = d.oyuncu;
  if (p.durum === 'olu' || p.durum === 'tirmanma') return false;
  const kutu = oyuncuKutusu(p);
  kutu.x0 += 0.02; kutu.x1 -= 0.02; kutu.y0 += 0.02; kutu.y1 -= 0.02; kutu.z0 += 0.02; kutu.z1 -= 0.02;
  return !bosMu(d, kutu);
}
