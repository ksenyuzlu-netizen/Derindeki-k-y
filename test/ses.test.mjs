// Ses olay kaydı: çalmayan, üst üste binen, geç susan ses (Node, sanal saat).
// Gerçek Web Audio ile aynı denetim tarayıcı testinde de yapılır.
import { botOynat, dogrula } from './ortak.mjs';
import { SesYoneticisi, SahteArka, SESLER } from '../oyun/ses.js';

export const ad = 'Ses olay kaydı';

export function calistir(rapor) {
  let toplam = 0;
  for (const tohum of [1, 2, 3]) {
    let ses = null;
    let kolT = null;
    const { d } = botOynat({
      tohum,
      her: (d) => {
        if (!ses) ses = new SesYoneticisi(new SahteArka(() => d.t));
        ses.isle(d);
        ses.arka.ilerle();
        if (d.olaylar.some((o) => o.tur === 'kol')) kolT = d.t;
        return false;
      },
    });
    for (let i = 0; i < 300; i++) { d.t += 1 / 60; ses.arka.ilerle(); }
    ses.hepsiniSustur();
    ses.arka.ilerle();
    const sorun = ses.denetle();
    dogrula(sorun.length === 0, `tohum ${tohum}: ${sorun.join('; ')}`);
    for (const k of ses.kayit) dogrula(SESLER[k.id], `bilinmeyen ses: ${k.id}`);

    // ablanın cevabı: çalıştan 1,5–3 sn sonra başlar, çalıştan en geç 4 sn sonra biter
    const calislar = ses.kayit.filter((k) => k.id === 'SES-ÇAN-03');
    const cevaplar = ses.kayit.filter((k) => k.id === 'SES-ÇAN-05');
    dogrula(calislar.length >= 1 && cevaplar.length === calislar.length, `tohum ${tohum}: ${calislar.length} çalış, ${cevaplar.length} cevap`);
    cevaplar.forEach((c, i) => {
      const ara = c.bas - calislar[i].bas;
      dogrula(ara >= 1.5 && ara <= 3, `cevap çalıştan ${ara.toFixed(2)} sn sonra`);
      dogrula(c.planBit - calislar[i].bas <= 4 + 1e-9, `cevap çalıştan ${(c.planBit - calislar[i].bas).toFixed(2)} sn sonra bitiyor`);
    });
    // kol çekilince taş sesi hemen susmalı
    const tas = ses.kayit.filter((k) => k.id === 'SES-TAŞ-01');
    const son = tas[tas.length - 1];
    dogrula(son && son.istekDur !== null && son.istekDur - kolT <= 0.1, `tohum ${tohum}: taş sesi kol çekilince susmadı`);
    // oda düzeninin sesleri: zemine göre ayak sesi, savak kolu, taşın kalıcı durması, savak kapağı, ortamlar
    const adimlar = new Set(ses.kayit.filter((k) => /^SES-ÇNR-0[1-5]$/.test(k.id)).map((k) => k.id));
    dogrula(adimlar.size >= 4, `tohum ${tohum}: yalnız ${[...adimlar].join(',')} ayak sesi çaldı`);
    for (const id of ['SES-GRİ-01', 'SES-GRİ-02', 'SES-GRİ-03', 'SES-GRİ-07', 'SES-GRİ-06', 'SES-ÇRK-01', 'SES-GRİ-10', 'SES-ORT-01', 'SES-ORT-03']) {
      dogrula(ses.kayit.some((k) => k.id === id), `tohum ${tohum}: ${id} hiç çalmadı`);
    }
    const itme = ses.kayit.filter((k) => k.id === 'SES-ÇNR-14');
    dogrula(itme.length >= 1, 'itme sesi hiç çalmadı');
    dogrula(ses.enCokAyni <= 24, `aynı anda ${ses.enCokAyni} ses`);
    toplam += ses.kayit.length;
  }
  rapor(`3 tam oyun, ${toplam} ses: çalmayan, üst üste binen, geç susan yok`);
}
