// Kayıt: kayıt noktası anlık görüntüsünü cihaza yazar ve okur.
// depo: localStorage benzeri ({ getItem, setItem, removeItem }); Node testinde sahte depo verilir.

import { KAYIT_ANAHTARI } from './sabitler.js';
import { anlikGecerli } from './dunya.js';

export function kayitOku(depo, bolum) {
  try {
    const ham = depo.getItem(KAYIT_ANAHTARI);
    if (!ham) return null;
    const a = JSON.parse(ham);
    return anlikGecerli(bolum, a) ? a : null;
  } catch {
    return null;
  }
}

export function kayitYaz(depo, anlik) {
  try {
    depo.setItem(KAYIT_ANAHTARI, JSON.stringify(anlik));
    return true;
  } catch {
    return false; // gizli sekme ya da dolu depo: oyun sürer, yalnız kayıt tutulmaz
  }
}

export function kayitSil(depo) {
  try { depo.removeItem(KAYIT_ANAHTARI); } catch { /* yok say */ }
}

export function sahteDepo(ilk = {}) {
  const m = new Map(Object.entries(ilk));
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
    _m: m,
  };
}
