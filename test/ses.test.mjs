// Ses olay kaydı: çalmayan, üst üste binen, geç susan ses (Node, sanal saat).
// Gerçek Web Audio ile aynı denetim tarayıcı testinde de yapılır.
import { botOynat, dogrula } from './ortak.mjs';
import { adim } from '../oyun/dunya.js';
import { SesYoneticisi, SahteArka, SESLER } from '../oyun/ses.js';

export const ad = 'Ses olay kaydı';

export function calistir(rapor) {
  let toplam = 0;
  for (const tohum of [1, 2, 3]) {
    let ses = null;
    let kolT = null;
    let kolDonuyor = false;
    let oncekiDonuyor = false;
    const { d } = botOynat({
      tohum,
      her: (d) => {
        if (!ses) ses = new SesYoneticisi(new SahteArka(() => d.t));
        ses.isle(d);
        ses.arka.ilerle();
        if (d.olaylar.some((o) => o.tur === 'kol')) { kolT = d.t; kolDonuyor = oncekiDonuyor; }
        oncekiDonuyor = d.tas.calisiyor;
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
    // kol çekilince taş sesi hemen susmalı (taş o an dönüyorsa; durmuşsa ses zaten susmuştur)
    const tas = ses.kayit.filter((k) => k.id === 'SES-TAŞ-01');
    const son = tas[tas.length - 1];
    dogrula(son && son.istekDur !== null && son.istekDur - kolT <= 0.1, `tohum ${tohum}: taş sesi kol çekilince susmadı`);
    if (kolDonuyor) dogrula(son.istekDur - kolT >= -1e-9, `tohum ${tohum}: taş sesi koldan önce sustu`);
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
  const fark = tasDonerkenKol();
  rapor(`3 tam oyun, ${toplam} ses: çalmayan, üst üste binen, geç susan yok; taş dönerken çekilen kolda taş sesi ${(fark * 1000).toFixed(0)} ms'de sustu`);
}

// Taş dönerken savak kolu çekilirse taş sesi 0,1 sn içinde susmalı (bot rastgele taşın durduğu ana denk gelebilir).
function tasDonerkenKol() {
  let ses = null;
  const isle = (d) => { if (!ses) ses = new SesYoneticisi(new SahteArka(() => d.t)); ses.isle(d); ses.arka.ilerle(); };
  // bot kolun önüne gelene kadar
  const { d } = botOynat({ tohum: 4, her: (d) => { isle(d); const p = d.oyuncu; return p.oda === 'O5' && p.y > 1.3 && Math.hypot(p.x - 40.6, p.z) < 0.1; } });
  dogrula(!d.kollar.SAVAK, 'bot kolun önünde durmadan kolu çekti');
  const BOS = { x: 0, y: 0, zipla: false, tut: false, can: false };
  // taş dönmeye başlasın ve 1 sn dönsün
  let k = 0;
  while (!d.tas.calisiyor && k++ < 60 * 30) { adim(d, BOS); isle(d); }
  for (let i = 0; i < 60; i++) { adim(d, BOS); isle(d); }
  dogrula(d.tas.calisiyor, 'taş dönmüyor');
  dogrula(ses.kayit.some((x) => x.id === 'SES-TAŞ-01' && x.istekDur === null), 'taş dönerken taş sesi çalmıyor');
  adim(d, { ...BOS, tut: true }); isle(d);
  dogrula(d.kollar.SAVAK, 'savak kolu çekilemedi');
  const kolT = d.t;
  for (let i = 0; i < 30; i++) { adim(d, BOS); isle(d); }
  const son = ses.kayit.filter((x) => x.id === 'SES-TAŞ-01').pop();
  dogrula(son.istekDur !== null && son.istekDur >= kolT - 1 / 60 - 1e-9 && son.istekDur - kolT <= 0.1, `taş sesi kol çekilince susmadı (${son.istekDur} / ${kolT})`);
  return son.istekDur - kolT;
}
