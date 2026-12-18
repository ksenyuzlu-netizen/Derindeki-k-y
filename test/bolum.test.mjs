// Bölüm verisi testi: çan her yürünür yerde bir cevap bulur; K1 çukuru sıkıştırmaz, öldürür.
import { BOLUM, dogrula } from './ortak.mjs';
import { dunyaKur, adim, odaBul, cevapHedefi } from '../oyun/dunya.js';

export const ad = 'Bölüm: çan cevabı ve çukur';

const BOS = { x: 0, y: 0, zipla: false, tut: false, can: false };

function canTaramasi() {
  const d = dunyaKur(BOLUM);
  const p = d.oyuncu;
  const durumlar = [
    { SU: false, SAVAK: false },
    { SU: true, SAVAK: false },
    { SU: true, SAVAK: true },
  ];
  let nokta = 0;
  const bos = [];
  for (let x = 0; x <= 108; x += 0.2) {
    for (let z = -18.2; z <= 4.4; z += 0.2) {
      // odada ya da bir odaya 0,3 m yakın (kapı ve duvar şeritleri)
      const yakin = [[0, 0], [0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]].some(([ox, oz]) => odaBul(BOLUM, x + ox, z + oz));
      if (!yakin) continue;
      nokta++;
      for (const k of durumlar) {
        d.kollar = { ...d.kollar, ...k };
        p.x = x; p.y = 0; p.z = z;
        const h = cevapHedefi(d);
        if (h.x === x + 10 && h.z === z) { bos.push(`(${x.toFixed(1)}; ${z.toFixed(1)})`); break; }
      }
    }
  }
  dogrula(bos.length === 0, `çan cevabı bulamayan ${bos.length} nokta, ör. ${bos.slice(0, 5).join(' ')}`);
  return nokta;
}

function k1Yonu() {
  const d = dunyaKur(BOLUM);
  d.kollar = { ...d.kollar, SU: true, SAVAK: true };
  for (const [x, z] of [[39.2, -12.6], [41.5, -11.5], [50, -12.6], [62, -6], [80, -0.8]]) {
    Object.assign(d.oyuncu, { x, y: 0, z });
    const h = cevapHedefi(d);
    dogrula(h.x > x, `K1/O6'da (${x}; ${z}) çan geriyi gösteriyor (hedef x ${h.x})`);
  }
}

// Çukura koşarak düşen Çınar karşı kenara tutunur; bırakınca düşüş ölümcül olmalı.
function cukur() {
  const d = dunyaKur(BOLUM);
  Object.assign(d.oyuncu, { x: 49.8, y: 0, z: -12.6, tepeY: 0 });
  let tutundu = false;
  for (let k = 0; k < 60 * 8 && !d.olum; k++) {
    const p = d.oyuncu;
    if (p.durum === 'tutunma') tutundu = true;
    adim(d, tutundu ? { ...BOS, y: -1 } : { ...BOS, x: 1 });
  }
  dogrula(d.olum && d.olum.sebep === 'dusme', `K1 çukurunda ölmedi (${d.olum ? d.olum.sebep : 'sağ, y ' + d.oyuncu.y.toFixed(2)})`);
  return tutundu;
}

export function calistir(rapor) {
  const n = canTaramasi();
  k1Yonu();
  const t = cukur();
  rapor(`${n} noktada çan cevabı var; K1'de ileriyi gösteriyor; çukur ölümcül${t ? ' (tutunup bırakınca da)' : ''}`);
}
