// Rastgele tuş testi: çökme, sıkışma, haritadan düşme, takılı kalan durum.
// Her kayıt noktasından tohumlu rastgele girdilerle oynar; sonra bot kalan bölümü bitirebilmeli
// (rastgele oyun bölümü bitirilemez hâle getirmemeli).
import { BOLUM, botOynat, dogrula } from './ortak.mjs';
import { dunyaKur, adim, oyuncuSikisti, odaBul } from '../oyun/dunya.js';
import { yolIzdusum, yolNokta } from '../oyun/dusman.js';
import { rastgele } from '../oyun/rastgele.js';
import { SesYoneticisi, SahteArka } from '../oyun/ses.js';

export const ad = 'Rastgele tuş testi';

function anliklar() {
  // her kayıt noktasının anlık görüntüsünü botla topla
  const l = [null];
  botOynat({ tohum: 7, her: (d) => { if (d.olaylar.some((o) => o.tur === 'kayit')) l.push(structuredClone(d.anlik)); return false; } });
  return l;
}

function rastgeleGirdi(r, g) {
  // tuşları rastgele sürelerle basılı tut
  if (r() < 0.06) { const a = r(); g.x = a < 0.2 ? 0 : a < 0.55 ? (r() * 2 - 1) : (r() < 0.5 ? -1 : 1); }
  if (r() < 0.05) g.y = r() < 0.5 ? 0 : r() * 2 - 1;
  if (r() < 0.05) g.zipla = r() < 0.4;
  if (r() < 0.04) g.tut = r() < 0.4;
  if (r() < 0.03) g.can = r() < 0.3;
  return g;
}

const SAKIN = new Set(['bekle', 'devriye', 'nobet', 'nobeteGit']);
const merkez = (s) => ({ x: (s.x0 + s.x1) / 2, z: (s.z0 + s.z1) / 2 });

// düşman ya kendi bölgesinde ya da kovalamaca yolunun üstünde olmalı
function dusmanYerinde(e) {
  const t = BOLUM.dusman;
  const b = t.bolge;
  if (e.x >= b.x0 - 0.01 && e.x <= b.x1 + 0.01 && e.z >= b.z0 - 0.01 && e.z <= b.z1 + 0.01) return true;
  const n = yolNokta(t.yol, yolIzdusum(t.yol, e.x, e.z));
  return Math.hypot(n.x - e.x, n.z - e.z) <= 0.3;
}

export function calistir(rapor) {
  const sandikOdasi = BOLUM.sandiklar.map((s) => odaBul(BOLUM, merkez(s).x, merkez(s).z).oda);
  const l = anliklar();
  dogrula(l.length === BOLUM.kayitNoktalari.length, `${l.length} anlık toplandı`);
  let adimSay = 0;
  let olum = 0;
  let toparlanan = 0;
  for (let k = 0; k < l.length; k++) {
    for (let tur = 0; tur < 10; tur++) {
      const tohum = 1000 + k * 37 + tur;
      const r = rastgele(tohum);
      const d = dunyaKur(BOLUM, l[k]);
      const ses = new SesYoneticisi(new SahteArka(() => d.t));
      const g = { x: 0, y: 0, zipla: false, tut: false, can: false };
      const sinir = 45 * 60;
      let sakinOlmayan = 0;
      for (let i = 0; i < sinir && !d.bitti; i++) {
        adim(d, rastgeleGirdi(r, g));
        ses.isle(d);
        ses.arka.ilerle();
        adimSay++;
        const p = d.oyuncu;
        const e = d.dusman;
        const yer = `K${k} tohum ${tohum} t=${d.t.toFixed(2)} x=${p.x.toFixed(2)} y=${p.y.toFixed(2)} z=${p.z.toFixed(2)}`;
        dogrula([p.x, p.y, p.z, p.vx, p.vy, p.vz, e.x, e.y, e.z].every(Number.isFinite), `sayı bozuldu: ${yer}`);
        dogrula(!oyuncuSikisti(d), `oyuncu katının içinde: ${yer} durum=${p.durum}`);
        dogrula(p.x >= -0.01 && p.x <= 108.01 && p.z >= -18.21 && p.z <= 4.41, `harita dışına çıktı: ${yer}`);
        dogrula(!(p.durum === 'tirmanma' && p.durumSure > 0.7), `tırmanmada takıldı: ${yer}`);
        dogrula(!(p.durum === 'sendeleme' && p.durumSure > 0.5), `sendelemede takıldı: ${yer}`);
        dogrula(!d.olum || d.olum.t <= 1.5, `ölümden dönmedi: ${yer}`);
        for (const o of d.olaylar) {
          if (o.tur === 'olum') { olum++; dogrula(o.sebep !== 'harita', `haritadan düştü: ${yer}`); }
        }
        d.sandiklar.forEach((s, j) => {
          const o = odaBul(BOLUM, merkez(s).x, merkez(s).z);
          dogrula(s.y0 > -1 && o && o.oda === sandikOdasi[j], `${s.id} odasından çıktı: ${yer}`);
        });
        dogrula(dusmanYerinde(e), `düşman bölgesinden çıktı (${e.x.toFixed(2)}, ${e.z.toFixed(2)} ${e.durum}): ${yer}`);
        // düşman bir durumda döngüye girip sakinleşmiyorsa yakala
        sakinOlmayan = SAKIN.has(e.durum) || d.olum || d.kovalamaca ? 0 : sakinOlmayan + 1;
        dogrula(sakinOlmayan < 40 * 60, `düşman 40 sn'dir sakinleşmedi (${e.durum}): ${yer}`);
      }
      ses.hepsiniSustur();
      ses.arka.ilerle();
      const sorun = ses.denetle();
      dogrula(sorun.length === 0, `K${k} tohum ${tohum} ses sorunu: ${sorun.slice(0, 3).join('; ')}`);
      // kalan bölüm bitirilebilir mi?
      if (!d.bitti) {
        if (d.olum) for (let i = 0; i < 120 && d.olum; i++) adim(d, null);
        const son = botOynat({ d, tohum, sinirSn: 300 });
        dogrula(son.d.bitti, `K${k} tohum ${tohum}: rastgele oyundan sonra bölüm bitirilemedi (x=${son.d.oyuncu.x.toFixed(1)} y=${son.d.oyuncu.y.toFixed(1)} görev=${son.bot.b.sonGorev})`);
        toparlanan++;
      }
    }
  }
  rapor(`${l.length} kayıt noktası × 10 deneme, ${(adimSay / 60).toFixed(0)} sn rastgele oyun, ${olum} ölüm, 0 çökme/sıkışma; ${toparlanan} denemede bot sonra bölümü bitirdi`);
}
