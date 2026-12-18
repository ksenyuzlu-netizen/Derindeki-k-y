// Oyunun bütün sayıları. Kaynak: docs/TASARIM.md (Ö = docs/arastirma/00-ozet.md kural no).
// Birimler: metre, saniye. 1 Ç (Çınar'ın boyu) = 1,1 m (KARARLAR K12).

export const C = 1.1;
export const ADIM = 1 / 60; // sabit simülasyon adımı (K4)

export const OYUNCU = {
  boy: 1.1,
  egikBoy: 0.7,
  yariEn: 0.25,
  yariDerinlik: 0.2,

  // Hızlar (m/sn). Ö1. Gri kutu değişikliği: çubuk %15–40 = sessiz yürüme.
  sessiz: 0.9,
  yurume: 1.65,
  kosma: 3.3,
  egik: 0.88,
  // Derinlikte de aynı kademeler (oda düzeni, C7): çubuğun büyüklüğü kademeyi, yönü x-z yönünü seçer.
  esikSessiz: 0.15,
  esikYurume: 0.4,
  esikKosma: 0.7,

  hizlanmaSure: 0.15, // Ö2
  durmaSure: 0.1,

  yercekimi: 14.7, // koşu zıplaması 2,2 Ç olsun diye
  zipYukseklik: 0.99, // 0,9 Ç
  kenarAffi: 0.1, // Ö3
  erkenBasis: 0.12, // Ö3

  tutunmaMesafe: 0.275, // 0,25 Ç, Ö7
  tirmanmaSure: 0.6,

  dusmeOlum: 2.75, // 2,5 Ç
  dusmeSendeleme: 1.65, // 1,5 Ç
  sendelemeSure: 0.4,

  itmeHafif: 0.7, // Ö9
  itmeAgir: 0.4,
  itmeEnUzun: 6,

  camurHiz: 0.6, // Ö10
  camurZip: 0.5,

  derinlikHizalama: 0.4,
};

// Ses yarıçapları (m). TASARIM 5.3 (Değirmenci kuralı; gri kutudaki "duyan düşman").
export const SES_YARICAP = {
  sessiz: 1,
  egik: 1,
  yurume: 3,
  kosma: 9,
  canCinlama: 9,
  dusme: 12,
  itme: 6,
  can: 40, // bütün oda
};

export const ADIM_ARALIK = { sessiz: 0.55, egik: 0.5, yurume: 0.4, kosma: 0.28 };

export const CAN = {
  bezSure: 0.5,
  calisSure: 0.8,
  calisAra: 1.5,
  cevapGecikme: 2.0, // 1,5–3 sn aralığında (Ö80)
  cevapYukseklik: 6, // cevap Çınar'ın en az 6 m üstünden (HIKAYE değişikliği)
};

export const DUSMAN = {
  boy: 3.4,
  devriyeHiz: 1.2,
  aramaHiz: 1.6,
  avHiz: 3.0,
  donusBekleme: 1.0,
  kuskuSure: 0.8, // Ö21
  aramaSure: 8, // 6–10 sn, Ö28
  aramaYerSayisi: 2,
  bakmaSure: 1.0,
  gormeMesafe: 2.25, // baktığı yönde (oda düzeni: başı hep taşa eğik)
  gormeYan: 1.0, // yana ±1 m
  gormeGoz: 0.45, // görüş çizgisi Çınar'ın bu yüksekliğinden geçer: çuval ve duvar keser
  erisim: 1.45, // merkezden yatay (gövde yarıçapı 1,15 + kısa kol)
  yaricap: 1.15,
  nobetHiz: 1.6,
  kovalaHiz: 3.0,
  atilmaHiz: 6, // kovalamaca başı: nöbetten yolun başına (eski nöbet yerindeki kadar erken yola çıksın)
  lastikHiz: 3.6, // yol arası 8 m'den büyükse (sürekli lastik bant)
  lastikAra: 8,
  kovalaKusku: 0.5, // savak gıcırdayınca 0,5 sn kuşku, sonra av
  kolKusku: 0.2, // taş durunca elini kulağına götürür
  adimAralik: 0.9, // Ö35
};

export const OLUM = {
  kararma: 0.6, // Ö52
  kurulum: 0.9,
};

export const TAS = { acik: 12, kapali: 8, gicirti: 1.5, kalkis: 0.6, sonme: 1.5 }; // TASARIM 5.3; kalkış ve sönme yalnız görüntü

export const KAYIT_ANAHTARI = 'derindeki-koy-kayit-v2';
