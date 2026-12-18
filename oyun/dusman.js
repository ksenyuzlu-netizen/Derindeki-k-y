// Duyan düşman (gri kutuda Değirmenci kuralları, TASARIM 5.1 ve 5.3).
// Durumlar: devriye → kusku → yuru → arama → (devriye) ; görürse kusku → av ; av → yakaladi.
// Rastgelelik yok.

import { DUSMAN as D, ADIM } from './sabitler.js';

const AV_HAZIRLIK = 0.7; // kuşku 0,8 + 0,7 = görülen Çınar'a en az 1,5 sn kaçış (Ö29)
const DONUS_SURE = 1.0; // sese 1 sn içinde döner (Ö27)
const EKRAN_YARI = 11;

export function dusmanKur(t, kurulum) {
  const e = {
    x: t.x, y: t.y, z: t.z, yon: t.yon,
    durum: 'devriye',
    sebep: null,
    sure: 0,
    bekle: 0,
    gorSure: 0,
    hedefX: t.x,
    aramaYerleri: [],
    aramaSure: 0,
    bakma: 0,
    avSure: 0,
    kayipSure: 0,
    adimSayac: 0,
    hareket: 0,
  };
  if (kurulum) {
    e.x = kurulum.x;
    e.yon = kurulum.yon ?? e.yon;
    if (kurulum.durum === 'kusku-av') { e.durum = 'kusku'; e.sebep = 'kol'; }
    if (kurulum.durum === 'av') { e.durum = 'av'; e.avSure = 0; }
  }
  return e;
}

function olay(d, tur, e, ek) {
  d.olaylar.push({ tur, t: d.t, x: e.x, y: e.y, z: e.z, ...ek });
}

const icinde = (b, x, y) => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1;

export function gorebilir(d, e, p) {
  if (p.durum === 'olu') return false;
  if (p.saklaniyor && !p.gorulerekSaklandi) return false;
  if (Math.abs(p.y - e.y) > 2.5) return false;
  const ileri = (p.x - e.x) * e.yon;
  return ileri >= -0.3 && ileri <= D.gormeMesafe + 0.25;
}

function sinirlar(d) {
  const t = d.bolum.dusman;
  let sag = t.engelX;
  if (d.kapi.acilma < 0.9) sag = Math.min(sag, d.kapi.x0 - 0.6);
  return [t.bolge.x0 + 1, sag];
}

function yuru(d, e, hedefX, hiz) {
  const [sol, sag] = sinirlar(d);
  const hedef = Math.max(sol, Math.min(sag, hedefX));
  const fark = hedef - e.x;
  if (Math.abs(fark) < 0.02) { e.x = hedef; return true; }
  e.yon = fark > 0 ? 1 : -1;
  const m = Math.sign(fark) * Math.min(Math.abs(fark), hiz * ADIM);
  e.x += m;
  e.hareket = Math.abs(m) / ADIM;
  return Math.abs(hedef - e.x) < 0.02;
}

function kuskuyaGec(d, e, sebep, hedefX) {
  const ilk = e.durum !== 'kusku';
  e.durum = 'kusku';
  e.sebep = sebep;
  e.hedefX = hedefX;
  if (ilk) { e.sure = 0; e.gorSure = 0; olay(d, 'dusman-kusku', e, { sebep }); }
}

function avaGec(d, e) {
  e.durum = 'av';
  e.avSure = 0;
  e.kayipSure = 0;
  olay(d, 'dusman-av', e);
}

function aramayaGec(d, e, x) {
  e.durum = 'arama';
  e.hedefX = x;
  e.aramaSure = 0;
  e.bakma = 0;
  e.aramaYerleri = d.bolum.saklanmalar
    .map((s, i) => ({ i, x: (s.x0 + s.x1) / 2, uz: Math.abs((s.x0 + s.x1) / 2 - x) }))
    .filter((s) => s.uz <= 6)
    .sort((a, b) => a.uz - b.uz || a.i - b.i)
    .slice(0, D.aramaYerSayisi);
  olay(d, 'dusman-arama', e);
}

export function dusmanAdim(d, oldur) {
  const e = d.dusman;
  const p = d.oyuncu;
  const t = d.bolum.dusman;
  e.hareket = 0;
  // avda Çınar'ın derinliğine uzanır; diğer durumlarda kendi hattında yürür
  const hedefZ = e.durum === 'av' || e.durum === 'yakaladi' ? Math.max(-1.1, Math.min(1.1, p.z)) : t.z;
  e.z += Math.sign(hedefZ - e.z) * Math.min(Math.abs(hedefZ - e.z), 1.5 * ADIM);

  const oyuncuBolgede = icinde(t.bolge, p.x, p.y);
  const ekranda = Math.abs(e.x - p.x) <= EKRAN_YARI;
  const gorur = oyuncuBolgede && ekranda && gorebilir(d, e, p);

  // Duyma: taş dönerken duyma mesafeleri 0 (Ö25)
  let duyulan = null;
  if (!(d.tas.calisiyor && !d.tas.durdu) && ekranda) {
    for (const g of d.gurultuler) {
      if (!icinde(t.bolge, g.x, g.y)) continue;
      if (Math.hypot(g.x - e.x, g.y - e.y) <= g.r && (!duyulan || g.r > duyulan.r)) duyulan = g;
    }
  }

  switch (e.durum) {
    case 'devriye': {
      if (gorur) { kuskuyaGec(d, e, 'gorme', p.x); break; }
      if (duyulan) { kuskuyaGec(d, e, 'ses', duyulan.x); break; }
      const [a, b] = t.devriye;
      if (e.bekle > 0) {
        e.bekle -= ADIM;
        if (e.bekle <= 0) e.yon = -e.yon;
        break;
      }
      if (e.x < a - 0.05 || e.x > b + 0.05) { yuru(d, e, e.x < a ? a : b, D.devriyeHiz); break; }
      yuru(d, e, e.x + e.yon * 10, D.devriyeHiz);
      if (e.yon > 0 && e.x >= b) { e.x = b; e.bekle = D.donusBekleme; }
      if (e.yon < 0 && e.x <= a) { e.x = a; e.bekle = D.donusBekleme; }
      break;
    }
    case 'kusku': {
      e.sure += ADIM;
      if (duyulan && e.sebep !== 'kol') e.hedefX = duyulan.x;
      if (gorur) { e.gorSure += ADIM; e.hedefX = p.x; }
      if (e.sure >= DONUS_SURE / 2) e.yon = e.hedefX >= e.x ? 1 : -1;
      if (e.sebep === 'kol') {
        e.hedefX = p.x;
        if (e.sure >= DONUS_SURE) avaGec(d, e);
        break;
      }
      if (e.gorSure >= D.kuskuSure) { avaGec(d, e); break; }
      if (e.sure >= DONUS_SURE && !gorur) { e.durum = 'yuru'; }
      break;
    }
    case 'yuru': {
      if (gorur) { kuskuyaGec(d, e, 'gorme', p.x); e.sure = DONUS_SURE / 2; break; }
      if (duyulan) e.hedefX = duyulan.x;
      if (yuru(d, e, e.hedefX, D.aramaHiz)) aramayaGec(d, e, e.x);
      break;
    }
    case 'arama': {
      e.aramaSure += ADIM;
      if (gorur) { kuskuyaGec(d, e, 'gorme', p.x); e.sure = DONUS_SURE / 2; break; }
      if (duyulan) { e.durum = 'yuru'; e.hedefX = duyulan.x; olay(d, 'dusman-kusku', e, { sebep: 'ses' }); break; }
      if (e.aramaSure >= D.aramaSure) { e.durum = 'devriye'; e.bekle = 0; olay(d, 'dusman-sakin', e); break; }
      const yer = e.aramaYerleri[0];
      if (yer) {
        const durak = yer.x - Math.sign(yer.x - e.x || 1) * 0.6;
        if (Math.abs(e.x - durak) > 0.05) { yuru(d, e, durak, D.aramaHiz); break; }
        e.yon = yer.x >= e.x ? 1 : -1;
        e.bakma += ADIM;
        if (e.bakma >= D.bakmaSure) {
          if (p.saklaniyor && p.saklanma === yer.i && p.gorulerekSaklandi) { avaGec(d, e); break; }
          e.aramaYerleri.shift();
          e.bakma = 0;
          olay(d, 'dusman-bak', e, { yer: yer.i });
        }
      } else {
        // etrafa bakın: 1,5 sn'de bir dön
        e.bakma += ADIM;
        if (e.bakma >= 1.5) { e.bakma = 0; e.yon = -e.yon; }
      }
      break;
    }
    case 'av': {
      e.avSure += ADIM;
      const saklandi = p.saklaniyor && !p.gorulerekSaklandi;
      if (p.durum === 'olu') break;
      if (saklandi || !oyuncuBolgede || Math.abs(p.x - e.x) > 14) {
        e.durum = 'yuru';
        e.hedefX = p.x;
        olay(d, 'dusman-kayip', e);
        break;
      }
      yuru(d, e, p.x, D.avHiz);
      e.yon = p.x >= e.x ? 1 : -1;
      const yakin = Math.abs(p.x - e.x) <= D.erisim + 0.25 && Math.abs(p.z - e.z) <= D.erisimDerinlik + 0.5
        && Math.abs(p.y - e.y) < 1.6;
      if (yakin && e.avSure >= AV_HAZIRLIK) {
        e.durum = 'yakaladi';
        olay(d, 'yakalanma', e);
        oldur(d, 'yakalandi');
        break;
      }
      // engelin ötesindeki Çınar'a uzanamıyorsa 2 sn sonra vazgeç
      if (!yakin && e.hareket === 0) {
        e.kayipSure += ADIM;
        if (e.kayipSure >= 2) aramayaGec(d, e, e.x);
      } else {
        e.kayipSure = 0;
      }
      break;
    }
    default:
      break;
  }

  // ayak sesi
  if (e.hareket > 0.1) {
    e.adimSayac += ADIM;
    const ara = e.durum === 'av' ? D.adimAralik / 2 : D.adimAralik;
    if (e.adimSayac >= ara) { e.adimSayac = 0; olay(d, 'dusman-adim', e, { av: e.durum === 'av' }); }
  } else {
    e.adimSayac = Math.min(e.adimSayac, D.adimAralik * 0.8);
  }
}
