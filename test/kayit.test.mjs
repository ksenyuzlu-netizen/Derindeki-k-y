// Kayıt noktası testi: yanlış yerden ya da bozuk devam etmesin.
import { BOLUM, botOynat, dogrula } from './ortak.mjs';
import { dunyaKur, adim, oldur } from '../oyun/dunya.js';
import { kayitOku, kayitYaz, sahteDepo } from '../oyun/kayit.js';
import { KAYIT_ANAHTARI, OLUM } from '../oyun/sabitler.js';

export const ad = 'Kayıt noktası testi';

const yakin = (a, b, e = 1e-9) => Math.abs(a - b) <= e;

export function calistir(rapor) {
  const kn = BOLUM.kayitNoktalari;
  const anliklar = [];
  let denenen = 0;
  for (let i = 1; i < kn.length; i++) {
    // 1) bota oynat, kayıt noktası alınınca aynı adımda yazılmış olmalı
    const depo = sahteDepo();
    let alindi = false;
    const { d } = botOynat({
      tohum: 3,
      her: (d) => {
        if (d.kayitYaz) kayitYaz(depo, d.anlik);
        if (d.olaylar.some((o) => o.tur === 'kayit' && o.no === i)) {
          dogrula(d.kayitYaz, `${kn[i].ad}: kayıt aynı adımda yazılmadı`);
          alindi = true;
          return true;
        }
        return false;
      },
    });
    dogrula(alindi, `${kn[i].ad}: bot bu kayıt noktasına ulaşamadı`);

    // 2) sayfa yeniden yüklenmiş gibi: depodan oku, yeni dünya kur
    const okunan = kayitOku(depo, BOLUM);
    dogrula(okunan && okunan.kayitNo === i, `${kn[i].ad}: depodan okunan kayıt yanlış (${okunan && okunan.kayitNo})`);
    const y = dunyaKur(BOLUM, okunan);
    const p = y.oyuncu;
    dogrula(yakin(p.x, kn[i].dogus.x) && yakin(p.y, kn[i].dogus.y) && yakin(p.z, kn[i].dogus.z), `${kn[i].ad}: yanlış yerden başladı`);
    dogrula(y.kayitNo === i, `${kn[i].ad}: kayıt numarası ${y.kayitNo}`);
    y.sandiklar.forEach((s, j) => dogrula(yakin(s.x0, d.sandiklar[j].x0, 1e-6), `${kn[i].ad}: sandık yeri bozuk`));
    const ac = (w) => JSON.stringify([w.kapilar.map((k) => k.acik), w.kollar, w.tas.durdu]);
    dogrula(ac(y) === ac(d), `${kn[i].ad}: kapı/kol/taş bozuk ${ac(y)} ≠ ${ac(d)}`);
    dogrula(y.can.bezli === d.can.bezli, `${kn[i].ad}: çanın bezi bozuk`);
    const kur = kn[i].dusman || {};
    const beklenen = { bekle: 'bekle', nobet: 'nobet', kovalamaca: 'kusku', av: 'av' }[kur.durum] || 'devriye';
    dogrula(y.dusman.durum === beklenen, `${kn[i].ad}: düşman durumu ${y.dusman.durum} (${beklenen} olmalı)`);
    dogrula(yakin(y.dusman.x, kur.x ?? BOLUM.dusman.x, 1e-6), `${kn[i].ad}: düşman yeri yanlış (${y.dusman.x})`);
    anliklar[i] = okunan;

    // 3) buradan bot bölümü bitirebilmeli
    const son = botOynat({ d: y, tohum: 5 });
    dogrula(son.d.bitti, `${kn[i].ad}: kayıttan devam edilince bölüm bitmedi`);

    // 4) ölüm: ≤1,5 sn'de aynı kayıt noktasından, kayıttaki eşya durumuyla dönmeli
    const o = dunyaKur(BOLUM, okunan);
    for (let k = 0; k < 30; k++) adim(o, { x: 1, y: 0, zipla: false, tut: false, can: false });
    // ölmeden önce dünyayı boz: sandıklar, çan bezi, kollar, kapılar, taş, düşman
    o.sandiklar.forEach((s) => { s.x0 += 0.7; s.x1 += 0.7; });
    o.can.bezli = !o.can.bezli;
    for (const k of Object.keys(o.kollar)) o.kollar[k] = !o.kollar[k];
    o.kapilar.forEach((k) => { k.acik = !k.acik; });
    o.tas.durdu = !o.tas.durdu;
    o.dusman.x += 2; o.dusman.durum = 'arama';
    const taze = dunyaKur(BOLUM, okunan); // botun oynadığı y değil, kayıttan yeni kurulan
    const beklenenAc = ac(taze);
    oldur(o, 'test');
    let sure = 0;
    let dogusDusman = null; // düşman, yeniden kurulduğu adımda
    while (o.olum && sure < 3) {
      adim(o, null); sure += 1 / 60;
      if (o.olaylar.some((x) => x.tur === 'dogus')) dogusDusman = { durum: o.dusman.durum, x: o.dusman.x };
    }
    dogrula(sure <= OLUM.kararma + OLUM.kurulum + 1e-6, `${kn[i].ad}: ölümden dönüş ${sure.toFixed(2)} sn`);
    dogrula(yakin(o.oyuncu.x, kn[i].dogus.x) && o.kayitNo === i, `${kn[i].ad}: ölümden sonra yanlış yer`);
    o.sandiklar.forEach((s, j) => dogrula(yakin(s.x0, okunan.sandiklar[j].x0, 1e-6), `${kn[i].ad}: ölümden sonra sandık bozuk`));
    dogrula(ac(o) === beklenenAc, `${kn[i].ad}: ölümden sonra kapı/kol/taş geri gelmedi ${ac(o)} ≠ ${beklenenAc}`);
    dogrula(o.can.bezli === taze.can.bezli, `${kn[i].ad}: ölümden sonra çan bezi geri gelmedi`);
    dogrula(dogusDusman && dogusDusman.durum === taze.dusman.durum && Math.abs(dogusDusman.x - taze.dusman.x) < 0.1, `${kn[i].ad}: ölümden sonra düşman geri kurulmadı (${JSON.stringify(dogusDusman)})`);
    denenen++;
  }

  // 5) yakalanma: kovalamacanın başında durursa yakalanır; görülmeden yakalanmaya en az 1,5 sn (Ö29)
  const k7 = kn.findIndex((k) => k.kovalamaca);
  const b = dunyaKur(BOLUM, anliklar[k7]);
  let yakalanma = null;
  let donus = null;
  for (let i = 0; i < 60 * 30 && donus === null; i++) {
    adim(b, null);
    for (const o of b.olaylar) {
      if (o.tur === 'yakalanma' && yakalanma === null) yakalanma = b.t;
      if (o.tur === 'dogus') donus = b.t;
    }
  }
  dogrula(yakalanma !== null, 'kovalamacada duran Çınar yakalanmadı');
  dogrula(donus !== null && b.kayitNo === k7, 'yakalanınca kovalamaca kaydına dönmedi');
  dogrula(yakalanma >= 1.5 - 1e-6, `başlangıçtan yakalanmaya ${yakalanma.toFixed(2)} sn`);
  const a = dunyaKur(BOLUM);

  // 6) bozuk kayıtlar oyunu çökertmemeli; baştan başlamalı
  const bozuklar = ['{', 'null', '[]', '{"surum":99}', JSON.stringify({ ...a.anlik, kayitNo: 99 }),
    JSON.stringify({ ...a.anlik, sandiklar: a.anlik.sandiklar.map((s, j) => (j === 0 ? { ...s, x0: NaN } : s)) }), JSON.stringify({ ...a.anlik, bolum: 'baska' })];
  for (const ham of bozuklar) {
    const okunan = kayitOku(sahteDepo({ [KAYIT_ANAHTARI]: ham }), BOLUM);
    dogrula(okunan === null, `bozuk kayıt kabul edildi: ${ham.slice(0, 40)}`);
    const z = dunyaKur(BOLUM, okunan);
    dogrula(z.kayitNo === 0 && yakin(z.oyuncu.x, kn[0].dogus.x), 'bozuk kayıtla baştan başlamadı');
  }
  // yazılamayan depo (gizli sekme) çökertmemeli
  const kotu = { getItem() { throw new Error('yok'); }, setItem() { throw new Error('dolu'); }, removeItem() {} };
  dogrula(kayitOku(kotu, BOLUM) === null && kayitYaz(kotu, a.anlik) === false, 'yazılamayan depo hatası');

  rapor(`${denenen} kayıt noktası: doğru yerden, doğru eşya durumuyla devam; ölümden dönüş ≤${(OLUM.kararma + OLUM.kurulum).toFixed(1)} sn; ${bozuklar.length} bozuk kayıt reddedildi; duran Çınar ${yakalanma.toFixed(2)} sn sonra yakalandı`);
}
