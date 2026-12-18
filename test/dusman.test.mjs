// Değirmenci testi: görür, duyar, sağır bölgelerde duymaz, sert saklanmada bulamaz, kovalamacada durur.
import { BOLUM, botOynat, dogrula } from './ortak.mjs';
import { dunyaKur, adim } from '../oyun/dunya.js';

export const ad = 'Değirmenci: görme, duyma, saklanma';

const BOS = { x: 0, y: 0, zipla: false, tut: false, can: false };

// Noktaları sırayla izle (çubuk: y yukarı = −z), sonra sn saniye dur. Olayları topla.
function yuru(d, noktalar, hiz, durSn = 0) {
  const olaylar = [];
  let i = 0;
  const topla = () => {
    for (const o of d.olaylar) olaylar.push({ ...o, oda: d.oyuncu.oda, tasDonuyor: d.tas.calisiyor });
    olaylar.push({ tur: '-', oda: d.oyuncu.oda, dusmanDurum: d.dusman.durum });
  };
  for (let k = 0; k < 60 * 60 && i < noktalar.length && !d.olum; k++) {
    const p = d.oyuncu;
    const n = noktalar[i];
    const dx = n.x - p.x;
    const dz = n.z - p.z;
    const l = Math.hypot(dx, dz);
    if (l < 0.08) { i++; continue; }
    const h = l < 0.4 ? Math.min(hiz, 0.3) : hiz;
    adim(d, { ...BOS, x: (dx / l) * h, y: (-dz / l) * h });
    topla();
  }
  for (let k = 0; k < durSn * 60 && !d.olum; k++) { adim(d, BOS); topla(); }
  return olaylar;
}

function anliklar() {
  const l = [null];
  botOynat({ tohum: 2, her: (d) => { if (d.olaylar.some((o) => o.tur === 'kayit')) l.push(structuredClone(d.anlik)); return false; } });
  return l;
}

// Değirmenci arama durumuna geçti mi (olay yoksa durum geçmişinden)
const aramaVar = (d, o) => o.some((x) => x.dusmanDurum === 'arama');

const kn = (ad) => BOLUM.kayitNoktalari.findIndex((k) => k.ad === ad);

export function calistir(rapor) {
  const a = anliklar();
  const sonuc = [];

  // 1) Taş odasının ortasında açıkta duran Çınar görülür ve yakalanır
  {
    const d = dunyaKur(BOLUM, a[kn('K4')]);
    const o = yuru(d, [{ x: 25, z: -5.4 }, { x: 30, z: -6.6 }], 0.3, 40);
    const gor = o.find((x) => x.tur === 'dusman-kusku' && x.sebep === 'gorme');
    const yak = o.find((x) => x.tur === 'yakalanma');
    dogrula(gor, 'açıkta duran Çınar görülmedi');
    dogrula(yak, 'açıkta duran Çınar yakalanmadı');
    dogrula(yak.t - gor.t >= 1.5 - 1e-6, `görülmeden yakalanmaya ${(yak.t - gor.t).toFixed(2)} sn (Ö29: ≥1,5)`);
    sonuc.push(`açıkta ${(yak.t - gor.t).toFixed(1)} sn'de yakalandı`);
  }

  // 2) Uyarılmış Değirmenci: taş durmuşken ön şeritte koşan Çınar duyulur. Sert saklanma yerine (H1)
  //    giren 60 sn bulunmaz; aynı koşuyu yapıp açıkta kalan (karşılaştırma) yakalanır.
  const uyarip = (saklan) => {
    const d = dunyaKur(BOLUM, { ...a[kn('K5')], tasDurdu: true });
    // karşılaştırma: ses kaynağının yanında, H1'in 0,4 m dışında açıkta durur
    const yol = saklan ? [{ x: 31.6, z: -3.7 }, { x: 29.4, z: -3.7 }] : [{ x: 31.6, z: -3.7 }, { x: 31, z: -3.7 }];
    return { d, o: yuru(d, yol, 1, 60) };
  };
  {
    const { d, o } = uyarip(true);
    const h = d.oyuncu.saklaniyor ? BOLUM.saklanmalar[d.oyuncu.saklanma].id : null;
    dogrula(o.some((x) => x.tur === 'dusman-kusku' && x.sebep === 'ses'), 'koşu duyulmadı: Değirmenci uyarılmadı');
    dogrula(h === 'H1', `Çınar H1'e saklanamadı (${h})`);
    dogrula(aramaVar(d, o), 'Değirmenci H1 çevresini aramadı (test zayıf)');
    dogrula(!o.some((x) => x.tur === 'yakalanma') && !d.olum, 'uyarılmışken H1\'de saklanan Çınar yakalandı');
    const k = uyarip(false);
    dogrula(k.o.some((x) => x.tur === 'yakalanma'), 'karşılaştırma: aynı yerde açıkta kalan Çınar yakalanmadı (test zayıf)');
    sonuc.push('uyarılmışken H1\'de 60 sn bulunmadı, açıkta kalan yakalandı');
  }

  // 3) Taş dönerken O3'te koşan Çınar duyulmaz; taş durunca (döngünün sessiz 8 sn'si ya da kalıcı) duyulur
  const kos = (tasDurdu) => {
    const d = dunyaKur(BOLUM, { ...a[kn('K5')], tasDurdu });
    return yuru(d, [{ x: 31.6, z: -3.6 }, { x: 25.5, z: -3.6 }, { x: 31.6, z: -3.6 }, { x: 25.5, z: -3.6 }], 1, 0);
  };
  {
    const donerken = kos(false).filter((x) => x.tur === 'dusman-kusku' && x.sebep === 'ses' && x.tasDonuyor);
    const durunca = kos(true).filter((x) => x.tur === 'dusman-kusku' && x.sebep === 'ses');
    dogrula(donerken.length === 0, `taş dönerken koşu ${donerken.length} kez duyuldu`);
    dogrula(durunca.length >= 1, 'taş durunca koşu duyulmadı');
    sonuc.push('taş dönerken sağır, durunca duyar');
  }

  // 4) Değirmenci kendi odası dışındaki sesi duymaz: O5'te koşmak kuşku doğurmaz
  {
    const d = dunyaKur(BOLUM, { ...a[kn('K5')], tasDurdu: true });
    const o = yuru(d, [{ x: 31.6, z: -1 }, { x: 37, z: -1 }, { x: 31.6, z: -1 }, { x: 37, z: -1 }], 1, 0);
    dogrula(o.every((x) => x.oda === 'O5'), 'O5 koşusu oda dışına taştı');
    dogrula(!o.some((x) => x.tur === 'dusman-kusku'), 'O5\'teki koşu O3\'ten duyuldu');
  }

  // 4b) Kol çekildikten sonra nöbetteki devin yanından savak kapısına YÜRÜYEREK geçilir (dokunmatikte
  //     sessiz adım zor; iPhone denemesinde burada takıldı). Yalnız ön şerit ve x 40 yolu.
  {
    const d = dunyaKur(BOLUM, a[kn('K6')]);
    const o = yuru(d, [{ x: 37.6, z: 0 }, { x: 31.6, z: -1.8 }, { x: 31.6, z: -3.8 }, { x: 37.4, z: -3.9 }, { x: 39.9, z: -3.9 }, { x: 40, z: -12 }], 0.55, 0);
    dogrula(!o.some((x) => x.tur === 'dusman-kusku' && x.sebep === 'ses'), 'savak yolunda yürüyen Çınar duyuldu');
    dogrula(!d.olum && d.kayitNo === kn('K7'), `savak yolunda yürüyen Çınar K7'ye varamadı (kayıt ${d.kayitNo}, ölüm ${!!d.olum})`);
    sonuc.push('kol sonrası savağa yürüyerek geçildi');
  }

  // 5) Kovalamacanın sonunda gürültü alanına giren Çınar'ı bırakır (dur), yakalamaz
  {
    let dur = false;
    let yak = 0;
    const { d } = botOynat({ anlik: a[kn('K8')], tohum: 4, her: (d) => {
      if (d.dusman.durum === 'dur') dur = true;
      if (d.olaylar.some((o) => o.tur === 'yakalanma')) yak++;
      return false;
    } });
    dogrula(d.bitti && dur && yak === 0, `gürültü alanı: bitti=${d.bitti} dur=${dur} yakalanma=${yak}`);
    sonuc.push('gürültü alanında durdu');
  }

  rapor(sonuc.join('; '));
}
