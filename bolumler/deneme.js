// Gri kutu deneme bölümü (3. aşama), oda düzeni. Kaynak: docs/harita/yerlesim.json (onaylı).
// Eksenler: x sağa, y yukarı, z kameraya doğru (artı = önde). Birim metre.
// Değirmen üç derinlik bandına yayılır: önde O1 (Arkın kıyısı) ve O5 (Çark odası), ortada O2 (Un ambarı)
// ve O3 (Taş odası), en arkada O4 (Çark kuyusu) ve O6'nın ilk kolu (su kanalları).
// Yol: O1 → D1 → O2 → sandık-raf-asma kat → DA → O4 → kiriş → su kolu → D3 → O2 → ark ağzı → O3 →
// D5 → O5 → savak kolu → O3 → savak kapağı → O6 kovalamaca → alçak çıkış.

export const DENEME = {
  ad: 'deneme',
  surum: 2,
  oldurmeY: -12,

  // Odalar. alanlar: oyuncunun hangi odada olduğunu bulmak için (duvar şeritleri hiçbir alana girmez;
  // oradayken önceki oda sürer). kamera: çizim için (kamZ = zMerkez + uzak (17) + 0,5·(p.z − zMerkez), ölü bölge ±0,6;
  // egim: aşağı bakış derecesi, sapma: yana dönüş derecesi).
  // kes: bebek evi kesimi; bu z'nin önündeki her şey çizilmez.
  odalar: [
    { id: 'O1', ad: 'Arkın kıyısı', alanlar: [{ x0: 0.2, x1: 29.8, z0: -3, z1: 4.2 }],
      kamera: { zMerkez: 0.5, xMin: 7.4, xMax: 22.6, y: 1.0, egim: 14, sapma: -4 }, kes: 4.3 },
    { id: 'O2', ad: 'Un ambarı', alanlar: [{ x0: 4.2, x1: 21.8, z0: -11, z1: -3.2 }],
      kamera: { zMerkez: -7.1, xMin: 11.6, xMax: 18.0, y: 2.2, egim: 15, sapma: 5 }, kes: -3.19 },
    { id: 'O4', ad: 'Çark kuyusu', alanlar: [{ x0: 4.2, x1: 21.8, z0: -18, z1: -11.2 }],
      kamera: { zMerkez: -14.6, xMin: 9.5, xMax: 16.5, y: 2.4, egim: 18, sapma: 3 }, kes: -11.19 },
    { id: 'O3', ad: 'Taş odası', alanlar: [{ x0: 22, x1: 41.8, z0: -11, z1: -3.2 }, { x0: 24.8, x1: 26.4, z0: -12.6, z1: -11 }],
      kamera: { zMerkez: -7.1, xMin: 28, xMax: 36, y: 1.2, egim: 22, uzak: 16 }, kes: -3.19 },
    { id: 'O5', ad: 'Çark odası', alanlar: [{ x0: 30, x1: 41.8, z0: -3, z1: 3 }],
      kamera: { zMerkez: 0, xMin: 35.9, xMax: 35.9, y: 1.4, egim: 16, sapma: -5 }, kes: 3.01 },
    { id: 'O6', ad: 'Su kanalları', alanlar: [
      { x0: 38.6, x1: 60.6, z0: -14, z1: -11.2, kamera: { sabitZ: 3.9, y: 1.2, egim: 12, kovalamaca: true }, kes: -11.19 },
      { x0: 60.6, x1: 63.4, z0: -14, z1: 0.6, kamera: { xMin: 62, xMax: 62, zTakip: 15, y: 1.2, egim: 30, kovalamaca: true }, kesTakip: 2.5 },
      { x0: 63.4, x1: 108, z0: -2.2, z1: 0.6, kamera: { sabitZ: 15.7, y: 1.2, egim: 12, kovalamaca: true }, kes: 0.61 },
    ] },
  ],

  // Katılar (çarpışan kutular). tur çizim rengini, hat derinlik kilidini (Ö4), yuzey ayak sesini seçer.
  katilar: [
    { id: 'O1-zemin', tur: 'zemin', x0: 0, x1: 30, y0: -1, y1: 0, z0: -3.2, z1: 4.2, yuzey: 'tas' },
    { id: 'O1-sol-duvar', tur: 'duvar', x0: 0, x1: 0.2, y0: 0, y1: 6, z0: -3, z1: 4 },
    { id: 'O1-sag-duvar', tur: 'duvar', x0: 29.8, x1: 30, y0: 0, y1: 6, z0: -3, z1: 4 },
    { id: 'O1-on-sinir', tur: 'duvar', x0: 0, x1: 30, y0: 0, y1: 6, z0: 4, z1: 4.2, gorunmez: true },
    { id: 'O1-tas-1', tur: 'basamak', x0: 5.2, x1: 6.2, y0: 0, y1: 0.4, z0: 1.05, z1: 1.35, hat: 1.2 },
    { id: 'O1-tas-2', tur: 'basamak', x0: 8, x1: 9, y0: 0, y1: 0.4, z0: 1.05, z1: 1.35, hat: 1.2 },
    { id: 'O1-set-A', tur: 'blok', x0: 12, x1: 13, y0: 0, y1: 1.4, z0: -3, z1: 4 },
    { id: 'O1-set-B', tur: 'basamak', x0: 13, x1: 16, y0: 0, y1: 0.7, z0: -3, z1: 4 },
    { id: 'AD-1', tur: 'duvar', x0: 0, x1: 17.6, y0: 0, y1: 5.6, z0: -3.2, z1: -3 },
    { id: 'AD-2', tur: 'duvar', x0: 17.6, x1: 19.2, y0: 1.45, y1: 5.6, z0: -3.2, z1: -3 },
    { id: 'AD-3', tur: 'duvar', x0: 19.2, x1: 22, y0: 0, y1: 5.6, z0: -3.2, z1: -3 },
    { id: 'O3-on-1', tur: 'duvar', x0: 22, x1: 23, y0: 0, y1: 4.6, z0: -3.2, z1: -3 },
    { id: 'O3-on-2', tur: 'duvar', x0: 23, x1: 27, y0: 0, y1: 2.6, z0: -3.2, z1: -3 },
    { id: 'O3-on-3', tur: 'duvar', x0: 23, x1: 27, y0: 3.6, y1: 4.6, z0: -3.2, z1: -3 },
    { id: 'O3-on-4', tur: 'duvar', x0: 27, x1: 30.9, y0: 0, y1: 4.6, z0: -3.2, z1: -3 },
    { id: 'O3-on-5', tur: 'duvar', x0: 30.9, x1: 32.3, y0: 1.6, y1: 4.6, z0: -3.2, z1: -3 },
    { id: 'O3-on-6', tur: 'duvar', x0: 32.3, x1: 35, y0: 0, y1: 4.6, z0: -3.2, z1: -3 },
    { id: 'O3-on-7', tur: 'duvar', x0: 35, x1: 41, y0: 0, y1: 2.2, z0: -3.2, z1: -3 },
    { id: 'O3-on-8', tur: 'duvar', x0: 35, x1: 41, y0: 3.6, y1: 4.6, z0: -3.2, z1: -3 },
    { id: 'O3-on-9', tur: 'duvar', x0: 41, x1: 42, y0: 0, y1: 4.6, z0: -3.2, z1: -3 },
    { id: 'O2-zemin', tur: 'zemin', x0: 4, x1: 22, y0: -1, y1: 0, z0: -11, z1: -3.2, yuzey: 'un' },
    { id: 'O2-sol-duvar', tur: 'duvar', x0: 4, x1: 4.2, y0: 0, y1: 5.6, z0: -11, z1: -3.2 },
    { id: 'ORT-1', tur: 'duvar', x0: 21.8, x1: 22, y0: 0, y1: 5.6, z0: -11, z1: -6.2 },
    { id: 'ORT-2', tur: 'duvar', x0: 21.8, x1: 22, y0: 0.85, y1: 5.6, z0: -6.2, z1: -4.6 },
    { id: 'ORT-3', tur: 'duvar', x0: 21.8, x1: 22, y0: 0, y1: 5.6, z0: -4.6, z1: -3.2 },
    { id: 'KN-arka-O2', tur: 'duvar', x0: 21.2, x1: 21.8, y0: 0, y1: 0.85, z0: -6.4, z1: -6.2 },
    { id: 'KN-on-O2', tur: 'duvar', x0: 21.2, x1: 21.8, y0: 0, y1: 0.85, z0: -4.6, z1: -4.4 },
    { id: 'KN-tavan-O2', tur: 'kemer', x0: 21.2, x1: 21.8, y0: 0.85, y1: 1.15, z0: -6.4, z1: -4.4 },
    { id: 'KN-arka-O3', tur: 'duvar', x0: 22, x1: 24.4, y0: 0, y1: 0.85, z0: -6.4, z1: -6.2 },
    { id: 'KN-on-O3', tur: 'duvar', x0: 22, x1: 24.4, y0: 0, y1: 0.85, z0: -4.6, z1: -4.4 },
    { id: 'KN-tavan-O3', tur: 'kemer', x0: 22, x1: 24.4, y0: 0.85, y1: 1.15, z0: -6.4, z1: -4.4 },
    { id: 'AR-1', tur: 'duvar', x0: 4, x1: 5, y0: 0, y1: 6.6, z0: -11.2, z1: -11 },
    { id: 'AR-2', tur: 'duvar', x0: 5, x1: 6.4, y0: 0, y1: 4, z0: -11.2, z1: -11 },
    { id: 'AR-3', tur: 'duvar', x0: 5, x1: 6.4, y0: 5.4, y1: 6.6, z0: -11.2, z1: -11 },
    { id: 'AR-4', tur: 'duvar', x0: 6.4, x1: 19.4, y0: 0, y1: 6.6, z0: -11.2, z1: -11 },
    { id: 'AR-5', tur: 'duvar', x0: 19.4, x1: 21, y0: 0, y1: 1.4, z0: -11.2, z1: -11 },
    { id: 'AR-6', tur: 'duvar', x0: 19.4, x1: 21, y0: 2.8, y1: 6.6, z0: -11.2, z1: -11 },
    { id: 'AR-7', tur: 'duvar', x0: 21, x1: 22, y0: 0, y1: 6.6, z0: -11.2, z1: -11 },
    { id: 'O2-tavan', tur: 'tavan', x0: 4.2, x1: 21.8, y0: 5.4, y1: 5.6, z0: -11, z1: -3.2 },
    { id: 'AK-blok', tur: 'blok', x0: 4.2, x1: 13, y0: 0, y1: 4, z0: -11, z1: -7 },
    { id: 'AK-korkuluk', tur: 'korkuluk', x0: 4.2, x1: 13, y0: 4, y1: 5, z0: -7.2, z1: -7 },
    { id: 'AK-bolme-1', tur: 'duvar', x0: 12.8, x1: 13, y0: 4, y1: 5.4, z0: -11, z1: -9.5 },
    { id: 'AK-bolme-2', tur: 'duvar', x0: 12.8, x1: 13, y0: 4, y1: 5.4, z0: -8.5, z1: -7.2 },
    { id: 'RAF-A', tur: 'raf', x0: 13, x1: 16.5, y0: 0, y1: 2.6, z0: -9.4, z1: -8.6, hat: -9 },
    { id: 'RAF-SAPKA', tur: 'blok', x0: 15.9, x1: 16.9, y0: 3.35, y1: 5.4, z0: -9.4, z1: -8.6 },
    { id: 'RAF-B', tur: 'raf', x0: 4.2, x1: 5, y0: 0, y1: 2.8, z0: -6.8, z1: -3.4 },
    { id: 'O4-sol-duvar', tur: 'duvar', x0: 4, x1: 4.2, y0: 0, y1: 6.6, z0: -18, z1: -11.2 },
    { id: 'O4-sag-duvar', tur: 'duvar', x0: 21.8, x1: 22, y0: 0, y1: 6.6, z0: -18, z1: -11.2 },
    { id: 'O4-arka-duvar', tur: 'duvar', x0: 4, x1: 22, y0: 0, y1: 6.6, z0: -18.2, z1: -18 },
    { id: 'O4-tavan', tur: 'tavan', x0: 4.2, x1: 21.8, y0: 6.4, y1: 6.6, z0: -18, z1: -11.2 },
    { id: 'O4-kuyu-tabani', tur: 'cukur', x0: 4.2, x1: 14.8, y0: -0.2, y1: 0, z0: -18, z1: -11.2, yuzey: 'tas' },
    { id: 'O4-sahanlik', tur: 'blok', x0: 4.2, x1: 6.6, y0: 0, y1: 4, z0: -12.8, z1: -11.2 },
    { id: 'O4-oluk-tabani', tur: 'blok', x0: 6.6, x1: 10.6, y0: 0, y1: 4, z0: -12.8, z1: -11.2, hat: -11.9 },
    { id: 'O4-oluk-arka', tur: 'korkuluk', x0: 4.2, x1: 10.6, y0: 4, y1: 4.85, z0: -12.8, z1: -12.6 },
    { id: 'UN-TEKNESI', tur: 'blok', x0: 7.6, x1: 9.6, y0: 4.85, y1: 6.4, z0: -12.8, z1: -11.2 },
    { id: 'O4-kiris', tur: 'kiris', x0: 10.6, x1: 14.4, y0: 3.8, y1: 4, z0: -12.1, z1: -11.7, hat: -11.9 },
    { id: 'O4-kiris-ayagi', tur: 'blok', x0: 14.4, x1: 14.8, y0: 0, y1: 4, z0: -12.6, z1: -11.2, hat: -11.9 },
    { id: 'O4-alt-taban', tur: 'zemin', x0: 14.8, x1: 21.8, y0: -0.2, y1: 1.4, z0: -18, z1: -11.2, yuzey: 'tahta' },
    { id: 'O4-kuyu-korkulugu', tur: 'duvar', x0: 14.8, x1: 15, y0: 1.4, y1: 4, z0: -18, z1: -12.6 },
    { id: 'O4-basamak', tur: 'basamak', x0: 14.8, x1: 18.4, y0: 1.4, y1: 2.7, z0: -12.6, z1: -11.2, hat: -11.9 },
    { id: 'O3-zemin', tur: 'zemin', x0: 22, x1: 42, y0: -1, y1: 0, z0: -11, z1: -3.2, yuzey: 'un' },
    { id: 'O3-tavan', tur: 'tavan', x0: 22, x1: 41.8, y0: 4.4, y1: 4.6, z0: -11, z1: -3.2 },
    { id: 'O3-ar-1', tur: 'duvar', x0: 22, x1: 24.8, y0: 0, y1: 4.6, z0: -11.2, z1: -11 },
    { id: 'O3-ar-2', tur: 'duvar', x0: 24.8, x1: 26.4, y0: 2.2, y1: 4.6, z0: -11.2, z1: -11 },
    { id: 'O3-ar-3', tur: 'duvar', x0: 26.4, x1: 38.6, y0: 0, y1: 4.6, z0: -11.2, z1: -11 },
    { id: 'O3-ar-4', tur: 'duvar', x0: 38.6, x1: 41.4, y0: 3.6, y1: 4.6, z0: -11.2, z1: -11 },
    { id: 'O3-ar-5', tur: 'duvar', x0: 41.4, x1: 42, y0: 0, y1: 4.6, z0: -11.2, z1: -11 },
    { id: 'SAVAK-esik', tur: 'zemin', x0: 38.6, x1: 41.4, y0: -1, y1: 0, z0: -11.2, z1: -11, yuzey: 'su' },
    { id: 'O3-sag-duvar', tur: 'duvar', x0: 41.8, x1: 42, y0: 0, y1: 4.6, z0: -11, z1: -3.2 },
    { id: 'DL-zemin', tur: 'zemin', x0: 24.6, x1: 26.6, y0: -1, y1: 0, z0: -12.8, z1: -11, yuzey: 'un' },
    { id: 'DL-sol', tur: 'duvar', x0: 24.6, x1: 24.8, y0: 0, y1: 2.4, z0: -12.8, z1: -11.2 },
    { id: 'DL-sag', tur: 'duvar', x0: 26.4, x1: 26.6, y0: 0, y1: 2.4, z0: -12.8, z1: -11.2 },
    { id: 'DL-arka', tur: 'duvar', x0: 24.8, x1: 26.4, y0: 0, y1: 2.4, z0: -12.8, z1: -12.6 },
    { id: 'DL-tavan', tur: 'tavan', x0: 24.8, x1: 26.4, y0: 2.2, y1: 2.4, z0: -12.6, z1: -11.2 },
    { id: 'TAS-KASNAGI', tur: 'tas', x0: 34.6, x1: 38, y0: 0, y1: 2.5, z0: -11, z1: -8.4 },
    { id: 'KEREVET', tur: 'kerevet', x0: 28.4, x1: 30.4, y0: 0.8, y1: 1, z0: -4.4, z1: -3.2 },
    { id: 'CUVAL-H2', tur: 'cuval', x0: 32.4, x1: 34, y0: 0, y1: 1.2, z0: -4.75, z1: -4.15 },
    { id: 'O5-zemin', tur: 'zemin', x0: 30, x1: 42, y0: -1, y1: 0, z0: -3.2, z1: 3.2, yuzey: 'tas' },
    { id: 'O5-sag-duvar', tur: 'duvar', x0: 41.8, x1: 42, y0: 0, y1: 4.2, z0: -3, z1: 3 },
    { id: 'O5-on-sinir', tur: 'duvar', x0: 30, x1: 42, y0: 0, y1: 4.2, z0: 3, z1: 3.2, gorunmez: true },
    { id: 'O5-tavan', tur: 'tavan', x0: 30, x1: 41.8, y0: 4, y1: 4.2, z0: -3, z1: 3 },
    { id: 'O5-seki', tur: 'blok', x0: 38.2, x1: 41.8, y0: 0, y1: 1.6, z0: -3, z1: 3 },
    { id: 'O5-cark', tur: 'cark', x0: 33.2, x1: 36.2, y0: 0, y1: 3.6, z0: 0.6, z1: 1.6 },
    { id: 'K1-zemin-a', tur: 'zemin', x0: 38.6, x1: 51, y0: -4.8, y1: 0, z0: -14, z1: -11.2, yuzey: 'su' },
    // Çukur ölümcül: tutunup bıraksa bile düşüş 2,75 m'yi aşar (sıkışma olmasın).
    { id: 'K1-cukur', tur: 'cukur', x0: 51, x1: 52.6, y0: -4.8, y1: -4.6, z0: -14, z1: -11.2 },
    { id: 'K1-zemin-b', tur: 'zemin', x0: 52.6, x1: 63.4, y0: -4.8, y1: 0, z0: -14, z1: -11.2, yuzey: 'su' },
    { id: 'K1-sol-duvar', tur: 'duvar', x0: 38.4, x1: 38.6, y0: -3.4, y1: 4.2, z0: -14, z1: -11.2 },
    { id: 'K1-arka-duvar', tur: 'duvar', x0: 38.4, x1: 63.6, y0: -3.4, y1: 4.2, z0: -14.2, z1: -14 },
    { id: 'K1-on-duvar', tur: 'duvar', x0: 42, x1: 60.4, y0: -3.4, y1: 4.2, z0: -11.2, z1: -11 },
    { id: 'K1-tavan', tur: 'tavan', x0: 38.6, x1: 63.4, y0: 4, y1: 4.2, z0: -14, z1: -11.2 },
    { id: 'E1-kutuk', tur: 'engel', x0: 46.4, x1: 47, y0: 0, y1: 0.6, z0: -14, z1: -11.2 },
    { id: 'K2-zemin', tur: 'zemin', x0: 60.6, x1: 63.4, y0: -1, y1: 0, z0: -11.2, z1: 0.6, yuzey: 'su' },
    { id: 'K2-sol-duvar', tur: 'duvar', x0: 60.4, x1: 60.6, y0: -1, y1: 4.2, z0: -11.2, z1: 0.6 },
    { id: 'K2-sag-duvar', tur: 'duvar', x0: 63.4, x1: 63.6, y0: -3.4, y1: 4.2, z0: -14, z1: -2.4 },
    { id: 'K2-tavan', tur: 'tavan', x0: 60.6, x1: 63.4, y0: 4, y1: 4.2, z0: -11.2, z1: 0.6 },
    { id: 'K3-zemin', tur: 'zemin', x0: 63.4, x1: 108, y0: -1, y1: 0, z0: -2.2, z1: 0.6, yuzey: 'su' },
    { id: 'K3-arka-1', tur: 'duvar', x0: 63.4, x1: 90.5, y0: 0, y1: 4.2, z0: -2.4, z1: -2.2 },
    { id: 'DIS-CARK', tur: 'cark', x0: 90.5, x1: 95.5, y0: 0, y1: 4.2, z0: -3.6, z1: -2.2 },
    { id: 'K3-arka-2', tur: 'duvar', x0: 95.5, x1: 108.2, y0: 0, y1: 4.2, z0: -2.4, z1: -2.2 },
    { id: 'K3-on-duvar', tur: 'duvar', x0: 60.4, x1: 108.2, y0: 0, y1: 4.2, z0: 0.6, z1: 0.8 },
    { id: 'K3-son-duvar', tur: 'duvar', x0: 108, x1: 108.2, y0: 0, y1: 4.2, z0: -2.2, z1: 0.6 },
    { id: 'K3-tavan', tur: 'tavan', x0: 63.4, x1: 108, y0: 4, y1: 4.2, z0: -2.2, z1: 0.6 },
    { id: 'K3-set', tur: 'blok', x0: 68, x1: 69.6, y0: 0, y1: 1.3, z0: -2.2, z1: 0.6 },
    { id: 'K3-set-basamak', tur: 'basamak', x0: 69.6, x1: 73.4, y0: 0, y1: 0.65, z0: -2.2, z1: 0.6 },
    { id: 'E2-kalas', tur: 'engel', x0: 80, x1: 80.5, y0: 0, y1: 0.5, z0: -2.2, z1: 0.6 },
    { id: 'CIKIS-LENTO', tur: 'duvar', x0: 102, x1: 102.4, y0: 1.6, y1: 4, z0: -2.2, z1: 0.6 },
  ],

  // İtilen ve çekilen eşyalar (yalnız x ekseninde kayar).
  sandiklar: [
    { id: 'SANDIK-1', x0: 18, x1: 19, y0: 0, y1: 0.8, z0: -2.95, z1: -2.05, agir: false },
    { id: 'SANDIK-2', x0: 20.8, x1: 21.8, y0: 0, y1: 0.8, z0: -9.45, z1: -8.55, agir: false },
  ],

  // Kapaklar: kapalıyken katı; kolu çekilince 0,6 sn'de yukarı kalkar.
  kapilar: [
    { id: 'D2', x0: 21.8, x1: 22, y0: 0, y1: 0.85, z0: -6.2, z1: -4.6 },
    { id: 'SAVAK', x0: 38.6, x1: 41.4, y0: 0, y1: 3.6, z0: -11.2, z1: -11 },
  ],

  // Kollar. Erişim |dx| ≤ 0,8, |dy| ≤ 0,3, |dz| ≤ 0,6.
  kollar: [
    { id: 'SU', x: 20.8, y: 1.4, z: -16.6, acar: 'D2' },
    { id: 'SAVAK', x: 40.6, y: 1.6, z: 0, acar: 'SAVAK', tasDurdurur: true, nobet: true },
  ],

  // Bölgeler (katı değil)
  camurlar: [{ x0: 4, x1: 10, z0: -3, z1: 4, y: 0, tur: 'diz' }],
  saklanmalar: [
    { id: 'H0', x0: 22.2, x1: 24.2, y0: 0, y1: 0.85, z0: -6.2, z1: -4.6, tur: 'sert' },
    { id: 'H1', x0: 28.2, x1: 30.6, y0: 0, y1: 0.8, z0: -4.8, z1: -3.2, tur: 'sert' },
    { id: 'H2', x0: 32.4, x1: 34.0, y0: 0, y1: 1.0, z0: -4.15, z1: -3.2, tur: 'yumusak' },
    { id: 'H3', x0: 36.6, x1: 38.2, y0: 0, y1: 1.0, z0: -4.6, z1: -3.2, tur: 'sert' },
  ],
  // Dış çarkın gürültüsü: içindeki hiçbir ses Değirmenci'ye ulaşmaz.
  gurultuAlanlari: [{ x0: 90, x1: 108, y0: -0.5, y1: 4, z0: -2.2, z1: 0.6 }],
  birikintiler: [
    { x: 20.4, y: 0, z: -2 }, { x: 8.4, y: 0, z: -6.4 }, { x: 20.4, y: 0, z: -6.6 }, { x: 19.8, y: 1.4, z: -15.8 },
    { x: 19.6, y: 1.4, z: -12 }, { x: 31.6, y: 0, z: -4 }, { x: 39.6, y: 1.6, z: 1.4 }, { x: 31.6, y: 0, z: -2.2 },
    { x: 40.6, y: 0, z: -9.8 }, { x: 99.5, y: 0, z: -0.8 },
  ],
  // Cevapta sallanan bez ve ipler (Ö82)
  bezler: [
    { x: 18.4, y: 1.35, z: -3.1 }, { x: 5.7, y: 5.2, z: -11.1 }, { x: 31.6, y: 1.5, z: -3.1 }, { x: 40, y: 3.4, z: -11.1 },
  ],
  // Odak ışıkları (yalnız çizim): her odada doğru yolun en parlak yeri
  isiklar: [
    { x: 21.3, y: 2, z: -9 }, { x: 31.6, y: 2, z: -3.4 }, { x: 40.6, y: 2.6, z: 0 }, { x: 106, y: 1, z: -0.8 },
    // savak kapısı: kol çekilince gümüş-mavi yanar (güvenli yol rengi, Ö91), çıkışı gösterir
    { x: 40, y: 1.6, z: -10.5, renk: 'ay', kol: 'SAVAK' },
  ],

  // Çanın cevabı: bulunduğun odanın bir sonraki zorunlu geçidi. Sıra önemli: ilk uyan bölge.
  // kosul: { kol, cekildi } — o kolun durumuna göre hedef değişir.
  cevaplar: [
    { x0: 0, x1: 30, y0: -0.5, y1: 3, z0: -3, z1: 4.2, hedef: { x: 18.4, y: 0.7, z: -3.1 } },
    { x0: 4.2, x1: 21.8, y0: -0.5, y1: 5.4, z0: -11, z1: -3.2, kosul: { kol: 'SU', cekildi: false }, hedef: { x: 5.7, y: 4.7, z: -11.1 } },
    { x0: 4.2, x1: 21.8, y0: -0.5, y1: 5.4, z0: -11, z1: -3.2, hedef: { x: 21.9, y: 0.4, z: -5.4 } },
    { x0: 4.2, x1: 21.8, y0: -0.5, y1: 6.4, z0: -18, z1: -11.2, kosul: { kol: 'SU', cekildi: false }, hedef: { x: 20.8, y: 1.4, z: -16.6 } },
    { x0: 4.2, x1: 21.8, y0: -0.5, y1: 6.4, z0: -18, z1: -11.2, hedef: { x: 20.2, y: 2, z: -11.1 } },
    // K1 kolu, O3 bölgesinin (z −12,8'e kadar) önünde: savaktan geçen Çınar'a ileriyi gösterir.
    { x0: 38.6, x1: 63.4, y0: -4.8, y1: 4, z0: -14, z1: -11.2, hedef: { x: 102.2, y: 0.8, z: -0.8 } },
    { x0: 22, x1: 41.8, y0: -0.5, y1: 4.4, z0: -12.8, z1: -3.2, kosul: { kol: 'SAVAK', cekildi: false }, hedef: { x: 31.6, y: 0.8, z: -3.1 } },
    { x0: 22, x1: 41.8, y0: -0.5, y1: 4.4, z0: -12.8, z1: -3.2, hedef: { x: 40, y: 1, z: -11.1 } },
    { x0: 30, x1: 41.8, y0: -0.5, y1: 4, z0: -3, z1: 3.2, kosul: { kol: 'SAVAK', cekildi: false }, hedef: { x: 40.6, y: 1.6, z: 0 } },
    { x0: 30, x1: 41.8, y0: -0.5, y1: 4, z0: -3, z1: 3.2, hedef: { x: 31.6, y: 0.8, z: -3.1 } },
    { x0: 38.6, x1: 108, y0: -4.8, y1: 4, z0: -14, z1: 0.6, hedef: { x: 102.2, y: 0.8, z: -0.8 } },
  ],

  // Değirmen taşı (O3) ve çarklar. İç çark taşla döner, savak kolu ikisini de kalıcı durdurur.
  tas: { x: 36.3, y: 2.5, z: -9.7, oda: 'O3' },
  icCark: { x: 34.7, y: 1.8, z: 1.1 },
  disCark: { x: 93, y: 2.1, z: -2.9 },

  // Değirmenci. bolge: kovalamaca dışında merkezinin kalacağı yer (gövde odadan taşmaz; H0, DL, D5 erişim dışı).
  // kasnak: taşın kasnağı, gövde yarıçapıyla büyütülmüş; merkez buraya girmez.
  dusman: {
    x: 26, y: 0, z: -7.2,
    bolge: { x0: 26, x1: 40.65, z0: -9.85, z1: -4.35 },
    kasnak: { x0: 33.45, x1: 39.15, z0: -12, z1: -7.25 },
    devriye: [
      { x: 36.5, z: -7.2, bekle: 3, bak: { x: 0, z: -1 } }, // taşa un serper
      { x: 27, z: -7.2, bekle: 1.5 },
      { x: 27, z: -6 },
      { x: 33.5, z: -6, bekle: 1, bak: { x: 0, z: 1 } }, // ön şeride bakar (H2 sınavı)
    ],
    // Nöbet taşın sol arkasında, kulağı taşta (+x). Ön şerit, H3 ve kapıya çapraz yollar 3 m'den uzakta:
    // yürüyen duyulmaz, koşan duyulur (iPhone denemesi: dokunmatikte sessiz adım şeridi takıldı).
    nobet: { x: 32.6, z: -9.4, bak: { x: 0.997, z: -0.081 } },
    // Kovalamaca yolu (köşe kesmez). Son nokta durma çizgisi: erişimi (1,45) gürültü alanına (x 90) varmaz.
    yol: [{ x: 40, z: -7.2 }, { x: 40, z: -12.6 }, { x: 62, z: -12.6 }, { x: 62, z: -0.8 }, { x: 88.2, z: -0.8 }],
    // Çuvalın (CUVAL-H2) çevresi: merkez girmez (içinde durup kör kalmasın).
    engeller: [{ x0: 31.9, x1: 34.5, z0: -5.25, z1: -3 }],
  },

  // Kovalamaca başlayınca savak eşiğinin O3 tarafı kapanır (görünmez): K1'den O3'e geri kayılmaz.
  kovalamacaDuvari: { id: 'SAVAK-GERI', tur: 'duvar', gorunmez: true, x0: 38.6, x1: 41.4, y0: -1, y1: 3.6, z0: -11, z1: -10.8 },

  // Kayıt noktaları. dogus.aci: doğunca baktığı yön (0 = +x, π/2 = kameraya doğru), bir sonraki yolu gösterir.
  // tetik: oyuncunun girdiği alan ya da 'kol:<id>'. dusman: o kayıttaki kurulum.
  // tasAdim: taş döngüsünün başladığı yer (K4: taş dönmeye yeni başlıyor).
  kayitNoktalari: [
    { ad: 'K0', dogus: { x: 1.5, y: 0, z: 0.84 }, dusman: { durum: 'bekle', x: 26, z: -7.2, bak: { x: 0, z: 1 } } },
    { ad: 'K1', tetik: { x0: 17.6, x1: 19.2, y0: -0.2, y1: 0.5, z0: -4.8, z1: -3.2 }, dogus: { x: 18.4, y: 0, z: -4, aci: -Math.PI / 2 },
      dusman: { durum: 'bekle', x: 36.5, z: -7.2, bak: { x: 0, z: -1 } } },
    { ad: 'K2', tetik: { x0: 4.2, x1: 6.6, y0: 3.8, y1: 4.6, z0: -12.6, z1: -11.2 }, dogus: { x: 5.7, y: 4, z: -11.9 },
      dusman: { durum: 'bekle', x: 36.5, z: -7.2, bak: { x: 0, z: -1 } } },
    { ad: 'K3', tetik: 'kol:SU', dogus: { x: 20.8, y: 1.4, z: -16, aci: Math.PI / 2 },
      dusman: { durum: 'bekle', x: 36.5, z: -7.2, bak: { x: 0, z: -1 } } },
    { ad: 'K4', tetik: { x0: 22.0, x1: 24.4, y0: -0.2, y1: 0.5, z0: -6.2, z1: -4.6 }, dogus: { x: 23, y: 0, z: -5.4 }, tasAdim: 0,
      dusman: { durum: 'devriye', x: 36.5, z: -7.2, sira: 1 } },
    { ad: 'K5', tetik: { x0: 30.9, x1: 32.3, y0: -0.2, y1: 0.5, z0: -3.0, z1: -1.6 }, dogus: { x: 31.6, y: 0, z: -1.6, aci: Math.PI / 2 },
      dusman: { durum: 'devriye', x: 36.5, z: -7.2, sira: 1 } },
    { ad: 'K6', tetik: 'kol:SAVAK', dogus: { x: 40.2, y: 1.6, z: 0, aci: Math.PI },
      dusman: { durum: 'nobet', x: 32.6, z: -9.4 } },
    { ad: 'K7', tetik: { x0: 38.6, x1: 41.4, y0: -0.2, y1: 1.0, z0: -12.2, z1: -11.2 }, kovalamaca: true, dogus: { x: 40, y: 0, z: -11.8, aci: -Math.PI / 2 },
      dusman: { durum: 'kovalamaca', x: 32.6, z: -9.4 } },
    { ad: 'K8', tetik: { x0: 60.6, x1: 63.4, y0: -0.2, y1: 0.5, z0: -5.0, z1: -3.0 }, kovalamaca: true, dogus: { x: 62, y: 0, z: -4, aci: Math.PI / 2 },
      dusman: { durum: 'av', x: 62, z: -11.6 } },
  ],

  bitis: { x0: 104.4, x1: 107.8, y0: -0.2, y1: 1.5, z0: -2.2, z1: 0.6 },
};
