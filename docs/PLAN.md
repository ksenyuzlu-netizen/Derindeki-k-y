# Yapım planı

| Aşama | Çıktı | Kullanıcının onayı | Durum |
| --- | --- | --- | --- |
| 1. Araştırma | 12 rapor ve tek kural listesi | Özeti okur | Bitti, onaylandı (18 Aralık 2026) |
| 2. Tasarım belgesi | Hikâye, bölümler, sahneler, ses, modeller | Planı onaylar | Bitti, onaylandı (18 Aralık 2026) |
| 3. Gri kutu | Süssüz 2 dakikalık deneme bölümü (6 odalı düzen) | Oynar: kontrol elinde iyi mi? | 6 odalı gri kutu yapıldı, testler geçiyor; iPhone onayı bekleniyor |
| 4. Değirmen | 5 dakikalık, her şeyi bitmiş bölüm | Oynar: bütün oyun bu kalitede olsun mu? | Başlamadı |
| 5. Kalan dört bölüm | Her biri ayrı oturumda, tek tek | Her bölümü bir kez oynar | Başlamadı |
| 6. Cila ve yayın | Hız, denge, kayıt, son testler | Baştan sona oynar | Başlamadı |

Her aşama yeni bir oturumda yapılır. Onay gelmeden sonraki aşama başlamaz.

## 1. Araştırma

Oyun kodu yazma.

1. `docs/ARASTIRMA-GOREVLERI.md` içindeki 12 görevin her biri için ayrı bir `arastirmaci` ajanı başlat. Aynı anda en fazla 4 ajan çalışsın.
2. Her rapor bittiğinde kaydet ve depoya gönder. Oturum yarıda kalırsa yalnızca eksik raporlardan devam et.
3. 12 rapor bitince `denetci` ajanını, o bitince `derleyici` ajanını çalıştır.
4. Kullanıcıya 10 maddelik özet ver ve dur.

**Bitiş şartı:** 12 rapor ve `docs/arastirma/00-ozet.md` depoda; denetçinin işaretlediği desteksiz iddialar düzeltilmiş veya çıkarılmış.

## 2. Tasarım belgesi

Oyun kodu yazma. `docs/HIKAYE.md` ve `docs/arastirma/00-ozet.md` dosyalarına dayan. Şunları yaz:

- `docs/TASARIM.md`: kontrol, kamera, düşman kuralları, ölüm ve kayıt noktası; hepsi sayılarla
- `docs/BOLUMLER.md`: her bölüm dakika dakika; gerilim, bulmaca, saklanma, kovalamaca, nefes anı
- `docs/SAHNELER.md`: her sinematik sahne için kamera, ışık, ses, süre
- `docs/SES.md`: her ses olayı, ne zaman çalar, oyuncuya ne söyler, hangi sesi kısar
- `docs/MODELLER.md`: gereken modeller, animasyonlar, kredi tahmini
- `docs/KARARLAR.md`: seçilen motor, yayın yöntemi ve gerekçeleri

Sonra `ozgunluk-denetcisi` ajanını çalıştır ve bulduklarını değiştir. Kullanıcıya kısa özet ve en fazla 4 soru getir.

**Bitiş şartı:** altı belge depoda, özgünlük denetiminde açık madde yok.

## 3. Gri kutu

Basit şekillerle 2 dakikalık deneme bölümü.

- Hareket: yürüme, koşma, eğilme, zıplama, kenara otomatik tutunma, tırmanma, itme-çekme
- Çan: sarma ve çalma
- Düşman: duyan tek düşman; saklanma, arama, kovalamaca
- Ölüm ve hızlı devam
- Kontrol: solda serbest çubuk, sağda en fazla 3 tuş, atlayışta derinlik hizalama

Önce testleri kur:

| Test | Neyi yakalar |
| --- | --- |
| Bölümü baştan sona oynayan bot | Bitirilemeyen bölüm |
| Rastgele tuş testi | Çökme, sıkışma, haritadan düşme |
| Bölüm verisi testi | Çan cevabı olmayan yer, sıkıştıran çukur |
| Dokunmatik kontrol testi | Eğik ya da yarım itilmiş çubukla takılma (köşe, tırmanma, çukur, savak) |
| Kayıt noktası testi | Yanlış yerden veya bozuk devam |
| Ses olay kaydı | Çalmayan, üst üste binen, geç susan ses |
| Konsol denetimi | Gizli hatalar |
| Kadraj denetimi (tarayıcıda) | Ekrandan çıkan, çok küçülen ya da bir şeyin arkasında kaybolan Çınar |

Oyuna açılıp kapanan bir kare hızı göstergesi koy.

**Bitiş şartı:** testler geçiyor, kullanıcı iPhone'da bağlantıyı açıp oynayabiliyor.

## 4. Değirmen

5 dakika, yayınlanacak kalitede. Sırayla:

1. Bölümün kaba hâli
2. Modeller ve animasyon
3. Işık, sis, gölge
4. Ses ve duruma göre müzik
5. Açılış ve kapanış sinematiği
6. Cila

Modeller Meshy API ile üretilir. Önce kredi hesabını göster ve onay al. Önce yalnızca Çınar'ı üret, oyundaki ekran görüntüsünü göster; beğenilirse diğerlerine geç. Basit şekillerden yapılmış karakter koyma.

Sesler kodla üretilir veya CC0 lisanslı olur.

Sonunda `elestirmen` ajanı ekran görüntülerini `docs/SAHNELER.md` ile karşılaştırır; en zayıf 5 nokta düzeltilir.

**Gereken hazırlık:** ortam ayarlarındaki "Network secrets" bölümünde `api.meshy.ai` için anahtar, izinli adreslerde `assets.meshy.ai`.

**Bitiş şartı:** testler geçiyor, eleştirmenin 5 maddesi kapanmış, kullanıcı "bütün oyun bu kalitede olsun" demiş.

## 5. Kalan dört bölüm

Sıra: Çekilen Su, Urgancının Sokağı, Bekçinin Gecesi, Set. Her oturumda yalnızca bir bölüm. Değirmen'in adımları ve kalitesi örnek alınır.

**Bitiş şartı (her bölüm):** yeni ve eski bütün testler geçiyor, kullanıcı bölümü oynayıp onaylamış.

## 6. Cila ve yayın

Yeni özellik ekleme. Beş bölümü arka arkaya dene: geçişler, kayıt, kare hızı, bellek, ses dengesi, zorluk. Bulduklarını önem sırasıyla listele. Her hata için önce onu yakalayan testi yaz, sonra düzelt.

**Bitiş şartı:** son bağlantı verilmiş, bilinen eksikler açıkça yazılmış.
