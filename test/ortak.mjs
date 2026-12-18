// Testlerin ortak yardımcıları.
import { DENEME } from '../bolumler/deneme.js';
import { dunyaKur, adim } from '../oyun/dunya.js';
import { botKur } from '../oyun/bot.js';

export const BOLUM = DENEME;

export function hata(mesaj) {
  const e = new Error(mesaj);
  e.testHatasi = true;
  throw e;
}

export function dogrula(kosul, mesaj) {
  if (!kosul) hata(mesaj);
}

// Botu çalıştırır. her(d) her adımdan sonra çağrılır; true dönerse durur.
export function botOynat({ tohum = 1, anlik = null, sinirSn = 400, her = null, d = null } = {}) {
  const dunya = d || dunyaKur(BOLUM, anlik);
  const bot = botKur(tohum);
  const sinir = Math.round(sinirSn * 60);
  for (let i = 0; i < sinir && !dunya.bitti; i++) {
    adim(dunya, bot.girdi(dunya));
    if (her && her(dunya)) break;
  }
  return { d: dunya, bot };
}
