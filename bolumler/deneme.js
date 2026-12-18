// Gri kutu deneme bölümü (3. aşama). Basit kutular, yaklaşık 2 dakika.
// Eksenler: x sağa, y yukarı, z kameraya doğru. Oda derinliği z -1,5 … 1,5 (3 m).
// Sıra: başlangıç ve çamur → alçak tünel → kenara tutunma ve kiriş → sandık itme →
// çatal odası (çan) → düşman odası (saklanma, taş gürültüsü) → kovalamaca → çıkış.

const Z0 = -1.5;
const Z1 = 1.5;

function k(x0, x1, y0, y1, ek = {}) {
  return { x0, x1, y0, y1, z0: ek.z0 ?? Z0, z1: ek.z1 ?? Z1, ...ek };
}

export const DENEME = {
  ad: 'deneme',
  surum: 1,
  derinlik: [Z0, Z1],
  oldurmeY: -20,

  katilar: [
    // sınırlar (görünmez)
    k(-3, 186, -30, 12, { z0: 1.5, z1: 2.5, gorunmez: true }),
    k(-3, 186, -30, 12, { z0: -2.5, z1: -1.5, gorunmez: true }),
    k(-3, -1, -1, 8, { tur: 'duvar' }),

    // A: başlangıç zemini, çamur bunun üstünde
    k(-3, 24, -1, 0, { tur: 'zemin' }),
    // B: alçak tünel tavanı (0,85 m: eğilmeden geçilmez)
    k(14, 21, 0.85, 3.2, { tur: 'tavan' }),

    // C: tutunulan blok, çukur, kiriş, ikinci blok
    k(24, 29, -7, 1.6, { tur: 'blok', hat: 0 }),
    k(29, 35, -8, -7, { tur: 'cukur' }),
    k(31.4, 35, 1.3, 1.6, { tur: 'kiris', hat: 0, z0: -0.25, z1: 0.25 }),
    k(35, 40, -7, 1.6, { tur: 'blok', hat: 0 }),

    // D: sandık bölümü ve yüksek kenar
    k(40, 62, -1, 0, { tur: 'zemin' }),
    k(50, 56, 0, 1, { tur: 'blok' }),
    k(56, 62, 0, 1, { tur: 'blok', z0: -1.5, z1: 0 }), // önü boş: çıkmaz tünel
    k(50, 62, 1, 2.6, { tur: 'blok', hat: -0.75 }),

    // E: çatal odası
    k(62, 66, 0, 1.2, { tur: 'basamak', hat: -0.75, z0: -1.5, z1: 0 }),
    k(62, 74, -0.6, 0, { tur: 'zemin' }),
    k(76.5, 80, -0.6, 0, { tur: 'zemin' }),
    k(80, 82, -0.6, 6, { tur: 'duvar' }),

    // F: aşağı iniş ve düşman odası
    k(72, 74, -5.5, -0.6, { tur: 'duvar' }),
    k(74, 76.5, -4.5, -1.5, { tur: 'basamak' }),
    k(76.5, 78, -4.5, -3, { tur: 'basamak' }),
    k(74, 145, -5.5, -4.5, { tur: 'zemin' }),
    k(82, 186, -0.6, 1.5, { tur: 'tavan' }),
    k(89, 91, -4.5, -3.3, { tur: 'tas', z0: -1.5, z1: -0.8 }),
    k(104, 104.6, -1, -0.6, { tur: 'duvar' }),

    // G: kovalamaca yolu
    k(116, 116.8, -4.5, -3.9, { tur: 'engel' }),
    k(124, 131, -4.5, -3.4, { tur: 'blok' }), // tırmanılan set: kovalamacada zaman kaybettirir
    k(145, 146.6, -13, -12, { tur: 'cukur' }),
    k(146.6, 186, -5.5, -4.5, { tur: 'zemin' }),
    k(170, 176, -3.65, -0.6, { tur: 'tavan' }),
    k(183, 186, -5.5, 1.5, { tur: 'duvar' }),
  ],

  // İtilen eşyalar: hafif sandık (itme hızı %70).
  sandiklar: [{ x0: 45, x1: 46, y0: 0, y1: 0.8, z0: -0.45, z1: 0.45, agir: false }],

  // Kapı: kol çekilince yukarı kalkar.
  kapi: { x0: 104, x1: 104.6, y0: -4.5, y1: -1, z0: Z0, z1: Z1 },
  kol: { x: 102.6, y: -4.5, z: -0.6 },

  // Bölgeler (katı değil)
  camurlar: [{ x0: 5, x1: 9, y: 0, tur: 'diz' }],
  saklanmalar: [
    { x0: 87.4, x1: 88.6, y0: -4.5, y1: -3.5, z0: 0.3, z1: 1.5, tur: 'sert' },
    { x0: 95.4, x1: 96.6, y0: -4.5, y1: -3.5, z0: 0.3, z1: 1.5, tur: 'sert' },
  ],
  birikintiler: [
    { x: 77.5, y: 0, z: 0.8 },
    { x: 66, y: 0, z: 0.9 },
    { x: 100, y: -4.5, z: 0.9 },
  ],

  // Çanın cevabı: bir sonraki zorunlu geçidin yatay yönü.
  cevaplar: [
    { x0: 62, x1: 82, y0: -0.5, y1: 3, hedefX: 75.2 },
    { x0: 74, x1: 106, y0: -6, y1: -0.6, hedefX: 104.3 },
  ],

  tas: { x: 90, y: -4.5, z: -1.15 },

  dusman: {
    x: 93, y: -4.5, z: -0.3, yon: 1,
    devriye: [86, 100],
    bolge: { x0: 74, x1: 183, y0: -6, y1: -0.6 },
    engelX: 169.4,
  },

  // Kayıt noktaları. tetik: oyuncunun girdiği alan. dusman: o kayıtta düşmanın kurulumu.
  kayitNoktalari: [
    { ad: 'K0', dogus: { x: 1, y: 0, z: 0 } },
    { ad: 'K1', tetik: { x0: 22, x1: 24, y0: -0.2, y1: 0.5 }, dogus: { x: 22.5, y: 0, z: 0 } },
    { ad: 'K2', tetik: { x0: 41, x1: 44, y0: -0.2, y1: 0.5 }, dogus: { x: 41.5, y: 0, z: 0 } },
    { ad: 'K3', tetik: { x0: 51, x1: 62, y0: 2.5, y1: 3 }, dogus: { x: 51.5, y: 2.6, z: -0.75 } },
    { ad: 'K4', tetik: { x0: 66.5, x1: 74, y0: -0.2, y1: 0.5 }, dogus: { x: 67, y: 0, z: 0 } },
    { ad: 'K5', tetik: { x0: 79, x1: 83, y0: -4.7, y1: -4 }, dogus: { x: 79.5, y: -4.5, z: 0 } },
    { ad: 'K6', tetik: 'kol', kovalamaca: true, dogus: { x: 102.6, y: -4.5, z: 0 },
      dusman: { x: 98, durum: 'kusku-av', yon: 1 } },
    { ad: 'K7', tetik: { x0: 137, x1: 145, y0: -4.7, y1: -3 }, kovalamaca: true,
      dogus: { x: 137.5, y: -4.5, z: 0 }, dusman: { x: 129, durum: 'av', yon: 1 } },
  ],

  bitis: { x0: 179, x1: 183, y0: -5, y1: -3 },
};
