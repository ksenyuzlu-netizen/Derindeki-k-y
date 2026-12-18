// Tarayıcı testi (Chromium): konsol denetimi, dokunmatik kontroller, kare hızı göstergesi,
// dik tutma, gerçek Web Audio ile ses olay kaydı, kayıttan devam, botla baştan sona.
// Ekran görüntüleri test/ciktilar/ içine yazılır (depoya girmez).
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sunucuAc } from './sunucu.mjs';
import { dogrula } from './ortak.mjs';

export const ad = 'Tarayıcı ve konsol denetimi';

const require = createRequire(import.meta.url);
const cikti = join(dirname(fileURLToPath(import.meta.url)), 'ciktilar');

// Ekran görüntüsü alırken SwiftShader'ın kendi uyarısı; oyunun kodundan gelmez.
const SURUCU_UYARISI = /GL Driver Message .*GPU stall due to ReadPixels/;

export async function calistir(rapor) {
  const { chromium } = require('playwright');
  mkdirSync(cikti, { recursive: true });
  const sunucu = await sunucuAc();
  const tarayici = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-gl=angle', '--use-angle=swiftshader'] });
  const sorunlar = [];
  const resimler = [];
  try {
    const ctx = await tarayici.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
    const sayfaAc = async (yol) => {
      const p = await ctx.newPage();
      p.on('console', (m) => {
        if ((m.type() === 'error' || m.type() === 'warning') && !SURUCU_UYARISI.test(m.text())) sorunlar.push(`${m.type()}: ${m.text()}`);
      });
      p.on('pageerror', (e) => sorunlar.push(`sayfa hatası: ${e.message}`));
      p.on('requestfailed', (r) => sorunlar.push(`yüklenemedi: ${r.url()}`));
      p.on('response', (r) => { if (r.status() >= 400) sorunlar.push(`${r.status()}: ${r.url()}`); });
      await p.goto(sunucu.adres + yol);
      await p.waitForFunction(() => globalThis.__oyun);
      return p;
    };
    const foto = async (p, ad) => { const yol = join(cikti, `${ad}.png`); await p.screenshot({ path: yol }); resimler.push(yol); };
    const d = (p) => p.evaluate(() => { const d = __oyun.d; return { t: d.t, x: d.oyuncu.x, y: d.oyuncu.y, yer: d.oyuncu.yer, bezli: d.can.bezli, kayitNo: d.kayitNo, bitti: d.bitti }; });

    // 1) açılış ekranı, dik tutma
    let p = await sayfaAc('?sifirla=1');
    await foto(p, '01-acilis');
    dogrula(!(await p.evaluate(() => __oyun.calisiyor)), 'oyun dokunmadan başladı');
    await p.setViewportSize({ width: 390, height: 844 });
    await p.waitForTimeout(200);
    dogrula(await p.evaluate(() => getComputedStyle(document.getElementById('cevir')).display !== 'none'), 'dik tutunca "yan çevir" çizimi çıkmadı');
    await foto(p, '02-dik');
    await p.evaluate(() => document.getElementById('baslangic').click()); // çizim üstte; doğrudan tetikle
    dogrula(!(await p.evaluate(() => __oyun.calisiyor)), 'dik tutarken oyun başladı');
    await p.setViewportSize({ width: 844, height: 390 });
    await p.waitForTimeout(200);

    // 2) dokunarak başla; ses açıldı mı
    await p.tap('#baslangic');
    await p.waitForTimeout(300);
    dogrula(await p.evaluate(() => __oyun.calisiyor), 'dokununca oyun başlamadı');
    const sesDurum = await p.evaluate(() => __oyun.ses && __oyun.ses.arka.ctx.state);
    dogrula(sesDurum === 'running', `ses bağlamı: ${sesDurum}`);

    // 3) kare hızı göstergesi: üç parmak sol üst
    const cdp = await ctx.newCDPSession(p);
    const dokun = (tur, noktalar) => cdp.send('Input.dispatchTouchEvent', { type: tur, touchPoints: noktalar });
    const uc = [{ x: 40, y: 40, id: 1 }, { x: 80, y: 50, id: 2 }, { x: 120, y: 60, id: 3 }];
    await dokun('touchStart', uc); await dokun('touchEnd', []);
    dogrula(await p.evaluate(() => __oyun.fpsAcik), 'üç parmak kare hızı göstergesini açmadı');
    await p.waitForTimeout(700);
    const fpsYazi = await p.evaluate(() => document.getElementById('fps').textContent);
    dogrula(/\d+ fps/.test(fpsYazi), `gösterge yazısı: ${fpsYazi}`);
    await dokun('touchStart', uc); await dokun('touchEnd', []);
    dogrula(!(await p.evaluate(() => __oyun.fpsAcik)), 'üç parmak göstergeyi kapatmadı');

    // 4) çubuk: sola dokun, sağa çek → koşar
    const once = await d(p);
    await dokun('touchStart', [{ x: 150, y: 260, id: 10 }]);
    for (let i = 1; i <= 6; i++) await dokun('touchMove', [{ x: 150 + i * 12, y: 260, id: 10 }]);
    await p.waitForTimeout(1000);
    const kos = await d(p);
    await foto(p, '03-cubuk');
    dogrula(kos.x - once.x > 2, `çubuk sağa: ${(kos.x - once.x).toFixed(2)} m gitti`);
    await dokun('touchEnd', []);
    await p.waitForTimeout(300);

    // 5) zıpla tuşu
    const zk = await p.locator('#tus-zipla').boundingBox();
    await dokun('touchStart', [{ x: zk.x + 32, y: zk.y + 32, id: 20 }]);
    await p.waitForTimeout(150);
    const havada = await d(p);
    await dokun('touchEnd', []);
    dogrula(havada.y > 0.2 && !havada.yer, `zıpla tuşu çalışmadı (y=${havada.y.toFixed(2)})`);
    await p.waitForTimeout(800);

    // 6) çan: 0,6 sn basılı → bez açılır; dokun → çalar; cevap gelir
    const ck = await p.locator('#tus-can').boundingBox();
    await dokun('touchStart', [{ x: ck.x + 32, y: ck.y + 32, id: 30 }]);
    await p.waitForTimeout(650);
    await dokun('touchEnd', []);
    dogrula(!(await d(p)).bezli, 'çan tuşu basılı tutunca bez açılmadı');
    await p.waitForTimeout(100);
    await dokun('touchStart', [{ x: ck.x + 32, y: ck.y + 32, id: 31 }]);
    await p.waitForTimeout(80);
    await dokun('touchEnd', []);
    await p.waitForTimeout(500);
    await foto(p, '04-can');
    await p.waitForTimeout(3200);
    const kayit = await p.evaluate(() => __oyun.sesKaydi());
    dogrula(kayit.some((k) => k.id === 'SES-ÇAN-03'), 'çalış sesi kayıtta yok');
    dogrula(kayit.some((k) => k.id === 'SES-ÇAN-05'), 'ablanın cevabı kayıtta yok');
    dogrula(kayit.some((k) => k.id === 'SES-ÇNR-03'), 'ayak sesi kayıtta yok');
    // gerçek Web Audio'da: her ses çaldı ve zamanında sustu
    const sesSorun = await p.evaluate(() => __oyun.sesDenetle());
    dogrula(sesSorun.length === 0, `ses kaydı: ${sesSorun.join('; ')}`);
    const sesSayisi = kayit.length;

    // 7) tut tuşu ile sandık: kayıt noktası K2'den başla, sandığa yürü, tut + it
    await p.evaluate(() => localStorage.setItem('derindeki-koy-kayit-v1', JSON.stringify({ surum: 1, bolum: 'deneme', kayitNo: 2, sandiklar: [{ x0: 45, y0: 0, z0: -0.45 }], kapiAcik: false, kolCekildi: false, tasDurdu: false, canBezli: true })));
    await p.close();
    p = await sayfaAc('');
    const p2 = await d(p);
    dogrula(p2.kayitNo === 2 && Math.abs(p2.x - 41.5) < 1e-6, `kayıttan yanlış yerde başladı: ${p2.kayitNo} x=${p2.x}`);
    dogrula(await p.evaluate(() => !document.getElementById('yeniden').hidden), 'kayıt varken "baştan" düğmesi görünmüyor');
    await p.tap('#baslangic');
    const cdp2 = await ctx.newCDPSession(p);
    const dokun2 = (tur, noktalar) => cdp2.send('Input.dispatchTouchEvent', { type: tur, touchPoints: noktalar });
    await dokun2('touchStart', [{ x: 150, y: 260, id: 1 }]);
    await dokun2('touchMove', [{ x: 190, y: 260, id: 1 }]);
    await p.waitForFunction(() => __oyun.d.oyuncu.x > 44.6, null, { timeout: 8000 });
    const tk = await p.locator('#tus-tut').boundingBox();
    await dokun2('touchStart', [{ x: 190, y: 260, id: 1 }, { x: tk.x + 32, y: tk.y + 32, id: 2 }]);
    await p.waitForTimeout(1500);
    const sandik = await p.evaluate(() => __oyun.d.sandiklar[0].x0);
    await foto(p, '05-itme');
    await dokun2('touchEnd', []);
    dogrula(sandik > 45.5, `tut tuşuyla sandık itilmedi (x0=${sandik.toFixed(2)})`);
    await p.close();

    // 8) bot baştan sona (hızlı); yolda ekran görüntüleri; bitişte son ekranı
    p = await sayfaAc('?bot=1&hiz=6&sifirla=1');
    await p.tap('#baslangic');
    const anlar = [[18, '06-tunel'], [24, '07-tutunma'], [30, '08-kiris'], [44, '09-sandik'], [64, '10-catal'], [80, '11-dusman'], [96, '12-saklanma'], [104, '13-kovalamaca'], [140, '14-kovalamaca-2']];
    for (const [x, ad] of anlar) {
      await p.waitForFunction((x) => __oyun.d.oyuncu.x >= x, x, { timeout: 30000 });
      await foto(p, ad);
    }
    await p.waitForFunction(() => __oyun.d.bitti, null, { timeout: 30000 });
    await p.waitForFunction(() => !document.getElementById('son').hidden, null, { timeout: 5000 });
    await foto(p, '15-son');
    const sonDurum = await p.evaluate(() => ({ olum: __oyun.d.sayac.olum, t: __oyun.d.bitisT, fps: __oyun.fps.enDusuk }));

    // 9) bot yarıda: kayıt sayfa yenilenince korunur
    await p.close();
    p = await sayfaAc('?bot=1&hiz=6&sifirla=1');
    await p.tap('#baslangic');
    await p.waitForFunction(() => __oyun.d.kayitNo >= 3, null, { timeout: 30000 });
    const kayitNo = await p.evaluate(() => __oyun.d.kayitNo);
    await p.goto(sunucu.adres + '?bot=1&hiz=6'); // sayfa yenilendi (sifirla olmadan)
    await p.waitForFunction(() => globalThis.__oyun);
    const yeni = await d(p);
    dogrula(yeni.kayitNo >= kayitNo, `yenileyince kayıt kayboldu (${kayitNo} → ${yeni.kayitNo})`);
    await p.close();

    dogrula(sorunlar.length === 0, `konsol/ağ: ${[...new Set(sorunlar)].slice(0, 5).join(' | ')}`);
    rapor(`konsol hatası 0; dokunmatik çubuk, 3 tuş, üç parmak gösterge, dik tutma çalışıyor; gerçek seste ${sesSayisi} ses sorunsuz; bot ${sonDurum.t.toFixed(0)} sn'de bitirdi (${sonDurum.olum} ölüm); ${resimler.length} ekran görüntüsü test/ciktilar/`);
  } finally {
    await tarayici.close();
    sunucu.kapat();
  }
}
