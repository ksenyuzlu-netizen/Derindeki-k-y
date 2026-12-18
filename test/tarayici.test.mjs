// Tarayıcı testi (Chromium): konsol denetimi, dokunmatik kontroller, kare hızı göstergesi,
// dik tutma, gerçek Web Audio ile ses olay kaydı, kayıttan devam, botla baştan sona.
// Ekran görüntüleri test/ciktilar/ içine yazılır (depoya girmez).
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sunucuAc } from './sunucu.mjs';
import { dogrula, hata } from './ortak.mjs';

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
    dogrula(kayit.some((k) => /^SES-ÇNR-0[1-5]$/.test(k.id)), 'ayak sesi kayıtta yok');
    // gerçek Web Audio'da: her ses çaldı ve zamanında sustu
    const sesSorun = await p.evaluate(() => __oyun.sesDenetle());
    dogrula(sesSorun.length === 0, `ses kaydı: ${sesSorun.join('; ')}`);
    const sesSayisi = kayit.length;

    // 7) tut tuşu ile sandık: K1'den (un ambarı) başla; sandık hemen sağda. Sağa yürü, tut + it
    const kayit2 = { surum: 2, bolum: 'deneme', kayitNo: 1, sandiklar: [{ x0: 18, y0: 0, z0: -2.95 }, { x0: 19.0, y0: 0, z0: -4.45 }], kapilar: { D2: false, SAVAK: false }, kollar: { SU: false, SAVAK: false }, tasDurdu: false, canBezli: true };
    await p.evaluate((k) => localStorage.setItem('derindeki-koy-kayit-v2', JSON.stringify(k)), kayit2);
    await p.close();
    p = await sayfaAc('');
    const p2 = await d(p);
    dogrula(p2.kayitNo === 1 && Math.abs(p2.x - 18.4) < 1e-6, `kayıttan yanlış yerde başladı: ${p2.kayitNo} x=${p2.x}`);
    dogrula(await p.evaluate(() => !document.getElementById('yeniden').hidden), 'kayıt varken "baştan" düğmesi görünmüyor');
    await p.tap('#baslangic');
    const cdp2 = await ctx.newCDPSession(p);
    const dokun2 = (tur, noktalar) => cdp2.send('Input.dispatchTouchEvent', { type: tur, touchPoints: noktalar });
    await dokun2('touchStart', [{ x: 150, y: 260, id: 1 }]);
    await dokun2('touchMove', [{ x: 175, y: 260, id: 1 }]);
    await p.waitForFunction(() => __oyun.d.oyuncu.x > 18.68, null, { timeout: 8000 });
    const tk = await p.locator('#tus-tut').boundingBox();
    await dokun2('touchStart', [{ x: 175, y: 260, id: 1 }, { x: tk.x + 32, y: tk.y + 32, id: 2 }]);
    await p.waitForTimeout(1500);
    const sandik = await p.evaluate(() => __oyun.d.sandiklar[1].x0);
    await foto(p, '05-itme');
    await dokun2('touchEnd', []);
    dogrula(sandik > 19.4, `tut tuşuyla sandık itilmedi (x0=${sandik.toFixed(2)})`);
    await p.close();

    // 8) bot baştan sona (hızlı); her odada ekran görüntüsü; bitişte son ekranı
    p = await sayfaAc('?bot=1&hiz=6&sifirla=1');
    await p.tap('#baslangic');
    // kadraj: bot oynarken Çınar ekranda, boyu yerinde, opak bir şeyin arkasında uzun süre kalmıyor
    await p.evaluate(() => {
      globalThis.__kadraj = [];
      setInterval(() => {
        const d = __oyun.d;
        if (d.olum || d.bitti || !__oyun.calisiyor) return;
        __kadraj.push({ ...__oyun.cinarDurumu(), oda: d.oyuncu.oda, t: d.t, x0: d.oyuncu.x, z0: d.oyuncu.z });
      }, 40);
    });
    const anlar = [
      ['06-camur', 'p.x >= 6'],
      ['07-set', "p.oda === 'O1' && p.y > 1.3"],
      ['08-sandik-it', 'p.itilen === 0'],
      ['09-ambar', "p.oda === 'O2' && d.sandiklar[1].x0 < 17.1"],
      ['10-asma-kat', "p.oda === 'O2' && p.y > 3.5"],
      ['11-kuyu-kiris', "p.oda === 'O4' && p.y > 3 && p.x > 10"],
      ['12-su-kolu', 'd.kollar.SU'],
      ['13-tas-odasi', "p.oda === 'O3' && p.saklaniyor"],
      ['14-cark-odasi', "p.oda === 'O5' && p.y > 1"],
      ['15-nobet', "d.kollar.SAVAK && p.oda === 'O3' && p.saklaniyor"],
      ['16-kovalamaca', 'd.kovalamaca && p.x > 45'],
      ['17-kovalamaca-donus', "d.kovalamaca && p.z > -6 && p.x < 63.5"],
      ['18-kovalamaca-son', 'p.x > 80'],
    ];
    for (const [ad, kosul] of anlar) {
      await p.waitForFunction(`(() => { const d = __oyun.d; const p = d.oyuncu; return ${kosul}; })()`, null, { timeout: 30000 })
        .catch(() => hata(`bot "${ad}" anına varmadı`));
      await foto(p, ad);
    }
    await p.waitForFunction(() => __oyun.d.bitti, null, { timeout: 30000 });
    await p.waitForFunction(() => !document.getElementById('son').hidden, null, { timeout: 5000 });
    await foto(p, '19-son');
    const sonDurum = await p.evaluate(() => ({ olum: __oyun.d.sayac.olum, t: __oyun.d.bitisT, fps: __oyun.fps.enDusuk }));
    const kadraj = await p.evaluate(() => __kadraj);
    const yer = (k) => `t${k.t.toFixed(1)} ${k.oda} (${k.x0.toFixed(1)},${k.z0.toFixed(1)})`;
    dogrula(kadraj.length > 200, `kadraj örneği az: ${kadraj.length}`);
    const disari = kadraj.filter((k) => k.x < 4 || k.x > 96 || k.ayak < 3 || k.bas > 97);
    dogrula(disari.length === 0, `Çınar kadraj dışında: ${disari.slice(0, 3).map(yer).join(', ')}`);
    const boylar = kadraj.map((k) => k.boy);
    const boyMin = Math.min(...boylar), boyMax = Math.max(...boylar);
    dogrula(boyMin > 8 && boyMax < 15, `Çınar'ın ekran boyu %${boyMin.toFixed(1)}–%${boyMax.toFixed(1)} (beklenen %8–15)`);
    let seri = 0, enSeri = 0, seriYer = '';
    for (const k of kadraj) { if (k.ortulu >= 2) { seri++; if (seri > enSeri) { enSeri = seri; seriYer = `${yer(k)} ${k.orten}`; } } else seri = 0; }
    // örnekler arası ~0,24 oyun saniyesi; 4 ardışık örnek ≈ 1 sn
    dogrula(enSeri < 4, `Çınar uzun süre örtülü kaldı (${enSeri} örnek): ${seriYer}`);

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
    rapor(`konsol hatası 0; dokunmatik çubuk, 3 tuş, üç parmak gösterge, dik tutma çalışıyor; gerçek seste ${sesSayisi} ses sorunsuz; bot ${sonDurum.t.toFixed(0)} sn'de bitirdi (${sonDurum.olum} ölüm); kadraj ${kadraj.length} örnek, boy %${boyMin.toFixed(1)}–%${boyMax.toFixed(1)}, en uzun örtülü ${enSeri} örnek; ${resimler.length} ekran görüntüsü test/ciktilar/`);
  } finally {
    await tarayici.close();
    sunucu.kapat();
  }
}
