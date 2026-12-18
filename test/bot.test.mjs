// Bölümü baştan sona oynayan bot: 20 farklı tohumla bitirmeli (TASARIM 11, Ö64).
import { botOynat, dogrula, BOLUM } from './ortak.mjs';

export const ad = 'Bot bölümü baştan sona oynar';

export function calistir(rapor) {
  const sureler = [];
  const kovalar = [];
  let toplamOlum = 0;
  let canli = 0;
  for (let tohum = 1; tohum <= 20; tohum++) {
    let kovalamacaBas = null;
    let kovalamacaSure = 0;
    let yakalanma = 0;
    let cevap = 0;
    const kayitlar = [];
    const odalar = new Set();
    const { d } = botOynat({
      tohum,
      her: (d) => {
        odalar.add(d.oyuncu.oda);
        for (const o of d.olaylar) {
          if (o.tur === 'kayit') kayitlar.push({ no: o.no, t: d.t });
          if (o.tur === 'kovalamaca') kovalamacaBas = d.t;
          if (o.tur === 'yakalanma') yakalanma++;
          if (o.tur === 'abla-cevap') cevap++;
        }
        if (d.bitti && kovalamacaBas !== null) kovalamacaSure = d.t - kovalamacaBas;
        return false;
      },
    });
    const p = d.oyuncu;
    dogrula(d.bitti, `tohum ${tohum}: bot bölümü bitiremedi (x=${p.x.toFixed(1)}, y=${p.y.toFixed(1)}, z=${p.z.toFixed(1)}, ${p.oda}, t=${d.t.toFixed(0)})`);
    dogrula(yakalanma === 0, `tohum ${tohum}: bot ${yakalanma} kez yakalandı`);
    dogrula(d.sayac.olum === 0, `tohum ${tohum}: bot ${d.sayac.olum} kez öldü`);
    dogrula(d.sayac.derinlikDusme === 0, `tohum ${tohum}: bot ${d.sayac.derinlikDusme} kez derinlikten düştü`);
    dogrula(['O1', 'O2', 'O3', 'O4', 'O5', 'O6'].every((o) => odalar.has(o)), `tohum ${tohum}: gezilen odalar ${[...odalar].join(',')}`);
    dogrula(kovalamacaSure >= 20 && kovalamacaSure <= 30, `tohum ${tohum}: kovalamaca ${kovalamacaSure.toFixed(1)} sn (20–30 olmalı)`);
    dogrula(kayitlar.length === BOLUM.kayitNoktalari.length - 1, `tohum ${tohum}: ${kayitlar.length} kayıt noktası geçildi`);
    // ardışık kayıtlar arası tekrar oynanan süre (Ö53): sakin ≤ 45 sn, kovalamaca içinde ≤ 20 sn
    let onceki = { no: 0, t: 0 };
    for (const k of kayitlar) {
      const kn = BOLUM.kayitNoktalari[k.no];
      const fark = k.t - onceki.t;
      const sinir = BOLUM.kayitNoktalari[onceki.no].kovalamaca ? 20 : 45;
      dogrula(fark <= sinir, `tohum ${tohum}: ${kn.ad} öncesi ${fark.toFixed(1)} sn tekrar (en çok ${sinir})`);
      onceki = k;
    }
    const sonParca = d.t - onceki.t;
    dogrula(sonParca <= 20, `tohum ${tohum}: son kayıttan bitişe ${sonParca.toFixed(1)} sn`);
    sureler.push(d.t);
    kovalar.push(kovalamacaSure);
    toplamOlum += d.sayac.olum;
    if (cevap > 0) canli++;
  }
  const ort = (l) => l.reduce((a, b) => a + b, 0) / l.length;
  rapor(`20/20 bitti; süre ${Math.min(...sureler).toFixed(1)}–${Math.max(...sureler).toFixed(1)} sn (ort. ${ort(sureler).toFixed(1)}), kovalamaca ort. ${ort(kovalar).toFixed(1)} sn, toplam ölüm ${toplamOlum}, ${canli} oyunda çan çalındı`);
}
