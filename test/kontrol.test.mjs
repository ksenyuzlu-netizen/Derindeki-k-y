// Dokunmatik kontrol testi: iPhone'da parmağın kusursuz olmadığı durumlar (hafif eğik, yarım itilmiş çubuk)
// oyuncuyu takmamalı. Her durum gerçek bir bulgudan (Aralık 2026 taraması) gelir.
import { BOLUM, botOynat, dogrula } from './ortak.mjs';
import { dunyaKur, adim } from '../oyun/dunya.js';

export const ad = 'Dokunmatik kontrol: takılma yok';

const BOS = { x: 0, y: 0, zipla: false, tut: false, can: false };
const derece = (a) => (a * Math.PI) / 180;

function anliklar() {
  const l = [null];
  botOynat({ tohum: 2, her: (d) => { if (d.olaylar.some((o) => o.tur === 'kayit')) l.push(structuredClone(d.anlik)); return false; } });
  return l;
}

const kn = (ad) => BOLUM.kayitNoktalari.findIndex((k) => k.ad === ad);

export function calistir(rapor) {
  const a = anliklar();
  const sonuc = [];

  // 1) Oyunun ilk saniyeleri: sağa hafif aşağı eğik (0,5–8°) çubukla çamurdaki taşlara takılmadan geçilir
  for (const aci of [0.5, 1, 2, 4, 8]) {
    const d = dunyaKur(BOLUM);
    const gx = Math.cos(derece(aci));
    const gy = -Math.sin(derece(aci));
    for (let k = 0; k < 60 * 10 && d.oyuncu.x < 10; k++) adim(d, { ...BOS, x: gx, y: gy });
    dogrula(d.oyuncu.x >= 10, `çamurda ${aci}° eğik çubukla x ${d.oyuncu.x.toFixed(2)}'de takıldı`);
  }
  sonuc.push('çamur taşlarında eğik çubukla takılma yok');

  // 2) Tutununca çubuk yarım (0,3) itilse de, 15° eğik olsa da tırmanır
  for (const [buy, aci] of [[0.3, 0], [0.3, 15], [0.2, 30], [0.5, 15]]) {
    const d = dunyaKur(BOLUM);
    Object.assign(d.oyuncu, { x: 10.6, y: 0, z: 0.8 });
    let tutundu = false;
    for (let k = 0; k < 60 * 6 && d.oyuncu.y < 0.5; k++) {
      const p = d.oyuncu;
      if (p.durum === 'tutunma') tutundu = true;
      const zipla = !tutundu && p.x >= 11.5 && p.yer;
      const g = tutundu ? { ...BOS, x: buy * Math.cos(derece(aci)), y: buy * Math.sin(derece(aci)) } : { ...BOS, x: 1, zipla };
      adim(d, g);
    }
    dogrula(tutundu, `set A'ya tutunulamadı (${buy}, ${aci}°)`);
    dogrula(d.oyuncu.y >= 0.5, `tutununca çubuk ${buy} (${aci}°) ile tırmanmadı, asılı kaldı`);
  }
  sonuc.push('yarım çubukla tırmanır');

  // 3) Kovalamaca başı (K7): çubuk sağa ve 10–40° aşağı tutulsa da açık savaktan taş odasına geri kayılmaz
  for (const aci of [10, 20, 30, 40]) {
    const d = dunyaKur(BOLUM, a[kn('K7')]);
    let o3 = false;
    for (let k = 0; k < 60 * 1.5; k++) {
      adim(d, { ...BOS, x: Math.cos(derece(aci)), y: -Math.sin(derece(aci)) });
      if (d.oyuncu.oda === 'O3') o3 = true;
    }
    dogrula(!o3, `K7'de ${aci}° aşağı eğik çubukla O3'e geri girildi`);
  }
  sonuc.push('kovalamacada savaktan geri dönüş yok');

  // 4) Çukur: koşarak zıplayıp havada çubuğu yürüme kademesine gevşetmek (0,55) zıplamayı kısaltmaz
  for (const buy of [0.69, 0.6, 0.55]) {
    const d = dunyaKur(BOLUM, a[kn('K7')]);
    Object.assign(d.oyuncu, { x: 47.5, y: 0, z: -12.6 });
    d.dusman.x = 30; // bu testte dev uzakta
    let zipladi = false;
    for (let k = 0; k < 60 * 3 && !d.olum && d.oyuncu.x < 54; k++) {
      const p = d.oyuncu;
      const zipla = !zipladi && p.x >= 50.6 && p.yer;
      if (zipla) zipladi = true;
      adim(d, { ...BOS, x: zipladi ? buy : 1, zipla });
    }
    dogrula(!d.olum && d.oyuncu.x >= 54, `çukurda havada çubuk ${buy}'e gevşeyince düştü (x ${d.oyuncu.x.toFixed(2)}, ölüm ${d.olum && d.olum.sebep})`);
  }
  sonuc.push('çukurda havada gevşeyen çubuk zıplamayı kısaltmaz');

  // 5) Kovalamaca köşesi K1→K2: açıklığa 0,2 m erken dönen (çubuk tam aşağı) köşeye takılmaz
  for (const donus of [60.2, 60.3, 60.45]) {
    const d = dunyaKur(BOLUM, a[kn('K7')]);
    Object.assign(d.oyuncu, { x: 57, y: 0, z: -12.6 });
    d.dusman.x = 30;
    let dondu = false;
    for (let k = 0; k < 60 * 4 && d.oyuncu.z < -6; k++) {
      if (d.oyuncu.x >= donus) dondu = true;
      adim(d, dondu ? { ...BOS, y: -1 } : { ...BOS, x: 1 });
    }
    dogrula(d.oyuncu.z >= -6, `K1→K2 köşesinde x ${donus}'de dönen takıldı (x ${d.oyuncu.x.toFixed(2)}, z ${d.oyuncu.z.toFixed(2)})`);
  }
  sonuc.push('köşede erken dönüş kayar');

  rapor(sonuc.join('; '));
}
