// Bölümü baştan sona oynayan bot: 20 farklı tohumla bitirmeli (TASARIM 11, Ö64).
import { botOynat, dogrula, BOLUM } from './ortak.mjs';

export const ad = 'Bot bölümü baştan sona oynar';

export function calistir(rapor) {
  const sureler = [];
  let toplamOlum = 0;
  for (let tohum = 1; tohum <= 20; tohum++) {
    let derinlikDusme = 0;
    let kovalamacaBas = null;
    let kovalamacaSure = 0;
    const kayitlar = [];
    const { d } = botOynat({
      tohum,
      her: (d) => {
        for (const o of d.olaylar) {
          if (o.tur === 'kayit') kayitlar.push({ no: o.no, t: d.t });
          if (o.tur === 'kol') kovalamacaBas = d.t;
          if (o.tur === 'olum' && o.sebep === 'dusme') {
            const p = d.oyuncu;
            // derinlikten düşme: kiriş hattının altında ölmek
            if (p.x > 31.4 && p.x < 35) derinlikDusme++;
          }
        }
        if (d.bitti && kovalamacaBas !== null) kovalamacaSure = d.t - kovalamacaBas;
        return false;
      },
    });
    dogrula(d.bitti, `tohum ${tohum}: bot bölümü bitiremedi (x=${d.oyuncu.x.toFixed(1)}, y=${d.oyuncu.y.toFixed(1)}, t=${d.t.toFixed(0)})`);
    dogrula(derinlikDusme === 0, `tohum ${tohum}: derinlikten düşme ${derinlikDusme}`);
    dogrula(kovalamacaSure >= 20 && kovalamacaSure <= 40, `tohum ${tohum}: kovalamaca ${kovalamacaSure.toFixed(1)} sn (20–40 olmalı)`);
    dogrula(kayitlar.length === BOLUM.kayitNoktalari.length - 1, `tohum ${tohum}: ${kayitlar.length} kayıt noktası geçildi`);
    // ardışık kayıtlar arası tekrar oynanan süre (Ö53): sakin ≤ 45 sn, kovalamaca ≤ 20 sn
    let onceki = 0;
    for (const k of kayitlar) {
      const kn = BOLUM.kayitNoktalari[k.no];
      const fark = k.t - onceki;
      const sinir = kn.kovalamaca && k.no > 6 ? 20 : 45;
      dogrula(fark <= sinir, `tohum ${tohum}: ${kn.ad} öncesi ${fark.toFixed(1)} sn tekrar (en çok ${sinir})`);
      onceki = k.t;
    }
    const sonParca = d.t - onceki;
    dogrula(sonParca <= 20, `tohum ${tohum}: son kayıttan bitişe ${sonParca.toFixed(1)} sn`);
    sureler.push(d.t);
    toplamOlum += d.sayac.olum;
  }
  const ort = sureler.reduce((a, b) => a + b, 0) / sureler.length;
  rapor(`20/20 bitti; süre ${Math.min(...sureler).toFixed(1)}–${Math.max(...sureler).toFixed(1)} sn (ort. ${ort.toFixed(1)}), toplam ölüm ${toplamOlum}`);
}
