# Modeller, animasyonlar, kredi

Durum: taslak (18 Aralık 2026). Dayanak: `docs/HIKAYE.md`, `docs/TASARIM.md`, `docs/BOLUMLER.md`, `docs/KARARLAR.md` (K6, K7), `docs/arastirma/00-ozet.md`, raporlar 09 ve 12, `docs/arastirma/denetim.md`.
Hiçbir şey üretilmedi. Üretim 4. aşamada, kredi hesabı gösterilip onay alındıktan sonra yapılır; önce yalnız Çınar (PLAN).

## 1. Genel kurallar

- **Akış (12-8):** iskelet uygunluk denetimi (1 kredi) → yazıdan 3B, `meshy-7.5`, 2K doku + düşük poligon (40) → iskelet (5; yürüme ve koşma dahil) → hazır hareketler (eylem başına 3). Görsel yok; yazıdan 3B aynı fiyat.
- **Bütçe (Ö100, K6):** karakter ≤20.000 üçgen, doku ≤1024² (Meshy'nin 2K dokusu kodla 1024'e küçültülür); eşya ≤3.000 üçgen, uzaktaki eşyada hedef ≤1.500 ve doku 512²; kadrajda ≤300.000 üçgen; bölüm dokusu ≤128 MB; bölüm indirmesi ≤25 MB; oyun ≤200 MB. Biçim GLB, doku KTX2, ağ meshopt.
- Model +Z'ye bakar, A duruşunda üretilir (12). Yüz animasyonu yok.
- **Ayrı parçalar:** Çınar'ın çanı, çanın bezi ve Bekçi'nin sopa-feneri karaktere gömülmez; ayrı model olarak el ya da göğüs kemiğine bağlanır. Böylece kodla oynatılır ve çan iki karakterde (Çınar, abla) aynı model olur (S11).
- **İstemlerde olumsuz ifade yok:** Meshy'nin "şu olmasın" cümlesini anlayıp anlamadığı bilinmiyor. Yasak öğeler isteme hiç yazılmaz; çıktı gözle denetlenir.

## 2. Karakterler

| | Çınar | Urgancı | Değirmenci | Bekçi | Abla (yaşlı kadın) |
| --- | --- | --- | --- | --- | --- |
| Boy | 1,1 m (1 Ç) | 4,2 m (3,8 Ç) | 3,4 m (3,1 Ç) | 3,8 m (3,5 Ç); fener başın ~0,8 m üstünde | ~1,6 m (normal yetişkin) |
| Siluet biçimi | Küçük çan: bol yelek aşağı doğru genişler | Gergin ip: ince, dikey; başlık yok, saç tepede bağlı topuz; omuzlar ip kangallarıyla düzensiz genişler | Değirmen taşı: yuvarlak, geniş | Geniş tabanlı üçgen kepenek, tepede parlak fener | Hafif kambur, şallı, elinde çan |
| En/boy (Ö33) | ~1:2,2 (öneri) | ~1:4 (en ~1,05 m) | ~1:1,5 (en ~2,3 m) | ~1:2,5 (taban ~1,5 m) | ~1:3 (öneri) |
| Tek abartı (Ö34, ≥2 kat) | Yok; yelek bol | Parmaklar (kol normal boy) | Eller | Sopanın ucundaki fener | Yok |
| Giysi, malzeme | Dizine inen el örgüsü yün yelek, keten gömlek, paçası kıvrık yün pantolon, yün çorap, deri çarık | Dar tunik, dizin üstünde biten kısa deri önlük (ince bacaklar görünür), omuzlarında kenevir ip kangalları, belinde tahta bükme kancası, parmak uçları deriyle sarılı | Kat kat ham kenevir bezi, ip kuşak; un beyaz değil, yıllarca suda kalmış gibi ıslak, gri bir hamur kabuğu | Sert, geniş keçe kepenek, köşeli omuz uçları belirgin (dizde biter, bacaklar görünür), alçak ve yuvarlak keçe börk (kenarsız), dolama tozluk | Koyu yün hırka, uzun etek, örgü şal, başörtüsü |
| Renk | Yelek **çam yeşili**, doygunluk ~%55 (Ö91: ≥%50, sarı değil), göğsünde el örgüsü koçboynuzu motif şeridi; geri kalanı soluk. Çanın ipi kırmızı | Kül mavisi, kirli beyaz; doygunluk ≤%25 | Islak gri, kül, bej | Koyu kahve keçe; fener **turuncu** (oyundaki tek turuncu ışık) | Soluk gri-mavi, toprak; çan ipi solmuş kırmızı |
| Yüz (Ö37) | Sade, küçük hatlı; ifade yok | Topuzdan sarkan kenevir lifi perdesiyle örtülü; gözü hep elindeki işte, Çınar'a bakmaz | Başı açık, saçı yalnız bir yemeniyle örtülü; yüz gri hamur kabuğu altında, gözler kendiliğinden kısık (göz yarığı, bez sargı yok) | Börk ve yüksek yaka gölgesinde | Kapanışta ay ışığında kısmen görünür (Ö70: karenin en parlak noktası) |
| Üçgen / doku | ≤15.000 hedef / 1024² | ≤20.000 / 1024² | ≤20.000 / 1024² | ≤18.000 / 1024² (fener ayrı) | ≤12.000 / 1024² (yalnız sinematik) |

**Yelek neden yeşil:** sarı yasak; kırmızı *Inside*'ın kahramanını andırır ve çanın ipine ayrılırsa S4, S5, S11 öne çıkar. Yeşil üstünde kırmızı ip tam zıt renktir. Kullanıcı isterse değişir.

**Özgünlük notları:**
- Çınar: başlık, şapka, palto, yağmurluk yok; çıplak ayak yok (çarık).
- Urgancı: LN2'deki uzun ince adama benzememesi için şapka, başlık ve palto yok; önlük kısa, bacaklar görünür, omuz çizgisi düzensiz; baş hep dik. LN3'ün dikişçi düşmanına benzememesi için meslek dikiş değil ip bükme; iğne, yüksük, kumaş, kukla, manken, dikilmiş canlı, makara odası yok. Geriye doğru yürüyerek ip büker. LN1'deki kör temizlikçiye benzememesi için kollar normal boy, havayı ya da yeri el yordamıyla aramaz; yalnız iplere dokunur, adımı hızlı ve hafiftir.
- Değirmenci: iri gövde LN1 aşçılarını andırmasın diye önlük, mutfak eşyası, bıçak yok; beyaz un ve hamur rengi yok (ıslak gri); başı bezle sarılı değil, göz yarığı yok (LN2 torbası); yüzüne dokunmaz, kaşımaz.
- Bekçi: başında çuval ya da torba yok, silah yok. LN2'nin fenerli avcısına benzememesi için fener hep sopanın ucunda, başın üstünde asılı ve sabit ritimle sallanır; elde tutulup el feneri gibi doğrultulmaz. Börk kenarsız ve alçak.
- Abla: maske yok.

### Meshy istem taslakları

Çınar:
```
Stylized hand-crafted 3D game character, a 7-year-old village child, small and sturdy. An oversized knee-length hand-knitted wool vest that belonged to the child's grandfather, deep pine green with a hand-knitted ram's-horn motif band across the chest, baggy and worn, over a plain off-white linen shirt with rolled sleeves. Dark wool trousers rolled at the ankle, thick wool socks, simple leather peasant shoes. Short messy dark hair, simple soft face with small features, calm. Matte materials, slightly muddy hems. Full body, A-pose, facing forward, hands empty.
```
Urgancı:
```
Stylized 3D game character, an extremely tall and very slender village rope-maker, body as straight and thin as a taut rope, height about four times the width. No hat or cap: hair tied into a high knot; a curtain of loose hemp fibres falls from the knot and covers the face. Narrow tunic and a short leather apron ending above the knee, thin legs visible, in ash blue and dirty white. Coils of hemp rope piled unevenly on both shoulders, a wooden twisting hook at the belt. Arms of normal length, fingers twice normal length and thin, fingertips wrapped in leather. Upright posture, head level. Full body, A-pose, facing forward.
```
Değirmenci:
```
Stylized 3D game character, a huge broad village miller with a round body shaped like a millstone, height about one and a half times the width, short thick legs. Enormous hands, about twice normal size, palms white with flour. Layered heavy undyed hemp-cloth clothes tied with rope belts, everything caked with wet grey dough-like flour as if it had been under water for years. Bare head, hair covered only by a simple kerchief; heavy-lidded naturally squinting eyes, face crusted with grey flour paste. No apron. Muted wet grey and beige. Full body, A-pose, facing forward, hands empty.
```
Bekçi:
```
Stylized 3D game character, a tall village night watchman in a stiff wide shepherd's felt cloak with pronounced squared shoulder points, flaring into a broad triangle ending at the knees, height about two and a half times the base width. Dark brown matte felt. Low round brimless felt cap and a high collar, face in shadow. Holds a long wooden pole with a lantern hanging from its top, above the head. Legs in wrapped felt leggings visible below the cloak. Full body, A-pose, facing forward, hands empty.
```
Abla:
```
Stylized 3D game character, an elderly village woman, slightly stooped, normal adult height. Long dark wool cardigan, faded long skirt, thick knitted shawl over the shoulders, plain headscarf tied under the chin. Weathered gentle face with deep wrinkles. Muted grey-blue and earth tones. Full body, A-pose, facing forward, hands empty.
```

### Siluet testi (Ö32)

1. **Üretimden önce:** üç devin oranları düz siyah çizim olarak kodla bir sayfaya konur, her biri ekran yüksekliğinin %25'i. Kullanıcı 5 kişiye gösterir; ≥4'ü 2 sn'de üçünü ayırmazsa tasarım Meshy'ye gitmez.
2. **Üretimden sonra:** model oyunda düz siyah çizilir; en/boy tablodakinden ≤%10 sapar, devler arası fark ≥%30 kalır.
3. **Çınar:** en karanlık sahnede arka plana ≥3:1 kontrast (Ö92), yelek doygunluğu ≥%50 ölçülür; abla, kapanışta karenin en parlak noktası (Ö70).

## 3. Animasyonlar

Kaynak: **MD** = Meshy iskeletine dahil (ek kredi yok), **M** = Meshy hazır eylemi (3 kredi; kitaplıkta yoksa kodla), **K** = kodla, kemik döndürerek (K7). "Katman" = Meshy yürüyüşünün üstüne kodla eklenen değişiklik. Süreler ilk ayardır.

### Çınar (25)

| Hareket | Kaynak | Süre | Döngü |
| --- | --- | --- | --- |
| Boşta | M | 3 sn | Evet |
| Yürüme | MD | ~0,7 sn | Evet |
| Koşma | MD | ~0,55 sn | Evet |
| Eğilerek yürüme | M | ~0,8 sn | Evet |
| Zıplama (kalkış, havada, iniş) | M | 0,1 + ~0,9 + 0,15 sn | Hayır |
| Tutunma (asılı) | M | 2 sn | Evet |
| Tırmanma (kenara çıkış) | M, yoksa K | 0,6 sn (TASARIM 2.2) | Hayır |
| İtme | M | ~1 sn | Evet |
| Çekme | K | ~1 sn | Evet |
| Taşıma | K (yürüme + kollar önde) | yürümeyle | Evet |
| Çamurda yürüme (diz / bel boyu) | K katman | yürümeyle | Evet |
| Suda yürüme | K katman (kollar yukarıda) | yürümeyle | Evet |
| Parmak ucu | K katman | yürümeyle | Evet |
| Bez açma / sarma | K | 0,5 sn | Hayır |
| Çan çalma | K | 0,8 sn | Hayır |
| Nefes tutma (saklanırken) | K | 2 sn | Evet |
| Yakalanma | K | ≤1 sn (Ö61) | Hayır |
| Sendeleme | K | 0,4 sn | Hayır |
| Düşüş (ölüm öncesi) | K | havada kaldıkça | Evet |
| Donma (B1 gölge) | K | 2 sn | Hayır |
| Çanı kulağına götürme (B1) | K | 1,5 sn | Hayır |
| Çizmelerin yanına çömelme (B3) | K | 2 sn | Hayır |
| Çanı göğse bastırma (açılış) | K | 2 sn | Hayır |
| Boy çentiği anı | K | 3 sn | Hayır |
| Final: koşmayı bırakma, uzun çalış | K | 3 sn | Hayır |

Saç ve yeleğin su altındaymış gibi dalgalanması (S9 ve final) iskeletle değil, gölgelendiricide kodla yapılır.

### Devler

| Hareket | Urgancı | Değirmenci | Bekçi | Süre | Döngü |
| --- | --- | --- | --- | --- | --- |
| Devriye | K: geriye yürüyerek ip büker; adım 0,3 sn (Ö35) | MD; adım 0,9 sn | MD; adım 0,6 sn | adıma göre | Evet |
| Av koşusu | MD | MD | MD + K katman (fener yüksekte) | adıma göre | Evet |
| Boşta | M | M (gözler kısık) | M + K (sopayı evden eve uzatır, fener sallanır) | 3–4 sn | Evet |
| Kuşku (Ö20) | K: parmaklar ipte donar, baş titreşime döner (yalnız yatay dönüş, eğik değil) | K: elini kulağına götürür | K: feneri kaldırır | 0,2 sn'de başlar, 0,8 sn | Hayır |
| Arama | M (yoksa K) | M (yoksa K) | M + K (feneri çevirir) | 6–10 sn (Ö28) | Hayır |
| Yakalama | M (yoksa K) | K: avuçla örter | M (yoksa K) | ≤1 sn; erişim yakalama mesafesine uyar (Ö22) | Hayır |
| Huzursuz boşta (Ö37) | K: düğümleri tek tek sayar | K: unu kulağına tutup dinler | K: sopayı indirip fenerin camını eliyle siler (yüz gölgede; fener doğrultulmaz) | 1–2 sn, 8–15 sn'de bir | Hayır |
| İnsan anı (Ö38) | K: yeni kırmızı çan ipini olmayan bir çocuğun boynuna asar gibi tutar (S3) | K: unu suya serper (S6) | M (oturma) + K: feneri ipe bağlayıp kuyuya sarkıtır (S8) | 5–10 sn | Hayır |
| Tanıtım | K: kediyi ipten alıp bırakır | Yakalama klibi (sıçan) | Boşta klibi | 3 sn | Hayır |
| Doruk | K: iplerin hepsini çeker | K: elleriyle çarkı durdurmaya çalışır | Av koşusu | 2 sn / döngü | — |
| Urgancı: ip yoklama | K | — | — | 1,5 sn | Evet |
| Final: suda durup bakar | K | K | K | döngü | Evet |

Sayı: Urgancı 12, Değirmenci 10 (tanıtım ayrı klip değil), Bekçi 9 (tanıtım ve doruk ayrı klip değil). Ücretli Meshy eylemi: Urgancı 3, Değirmenci 2 (boşta, arama), Bekçi 4 (boşta, arama, yakalama, oturma).

**Parmak riski:** Meshy iskeletinde parmak kemiği olup olmadığı bilinmiyor. Yoksa Urgancı'nın parmakları ayrı model olarak el kemiğine bağlanır (olası ek: 40 kredi).

### Abla (4) ve hayvanlar (7)

| Kim | Hareket | Kaynak | Süre | Döngü |
| --- | --- | --- | --- | --- |
| Abla | Boşta (ayakta) | M | 4 sn | Evet |
| Abla | Çan çalma | K | 1,2 sn | Evet |
| Abla | Başını kaldırma | K | 2 sn | Hayır |
| Abla | Çanı indirip beklemeyi bırakma | K | 2 sn | Hayır |
| Kedi | Yürüme | MD (dört ayaklı iskelet) | ~0,6 sn | Evet |
| Kedi | İpe atlama / Urgancı'nın elinde | K | 0,5 sn / poz | Hayır |
| Sıçan | Koşma | K (iskeletsiz, gövde sallanır) | — | Evet |
| Baykuş | Konmuş boşta / havalanma | K | 2 sn / 1 sn | Evet / Hayır |
| Kuş (yardım işareti) | Havalanma | K | 1 sn | Hayır |

**Toplam animasyon: 67.** Meshy'den 25 (9 iskelete dahil, 16 ücretli eylem), kodla 42.

## 4. Eşya ve mekân

**A** = Meshy, `meshy-7.5`, 2K doku + düşük poligon (40 kredi), yakın planda, ≤3.000 üçgen, doku 1024². **B** = Meshy, `meshy-6-lite` 2K dokulu (15) + yeniden ağ örme (5) = 20 kredi, uzakta ya da küçük, ≤1.500 üçgen, doku 512². B'nin kalitesi Çınar'dan sonra bir örnekle denenir; yetmezse A'ya geçer. **K** = kodla basit geometri, kodla üretilmiş (prosedürel) doku, kredi yok.

| Bölüm | A (Meshy) | B (Meshy) | K (kod) |
| --- | --- | --- | --- |
| Ortak | Keçi çanı (Çınar ve abla), sandık, fıçı, yatırılmış dolap, kerevet, kapı (B1'de devrilmiş hâli de) | Yarı gömülü ev ×2 çeşit | Duvar, zemin, çatı kenarı, çamur, su yüzü ve halkalar, gerili ipler ve titreşimi, çanın bezi, asılı kumaş, uzun ot, gölge lekeleri, uzak fener ışığı (S2), un ve toz parçacıkları |
| 1. Çekilen Su | Çizme (iki boy, aynı model ölçekli) | Devrilmiş baca, batık çit | Ayak ve kuş izleri (S1), tebeşir çizimi (B4), pencere ve camdaki dev gölgesi (bir devin modeli kullanılır) |
| 2. Urgancının Sokağı | Çan ipi duvarı (S3: çivili tahta ve çocuk boyunda çan ipleri) | Urgan kangalı ×3 çeşit, urgancı tezgâhı, tahta bükme kancası, kenevir lif yığını | Çamaşır ipleri, urganlar, halat köprü, iplerle örülü kemer, kopuk ipler ve kırmızı ip (S4) |
| 3. Değirmen | Değirmen taşı, su çarkı, su kapağı kolu | Değirmen dış cephesi, un çuvalı, sıçan | Kirişler, merdiven, ark ve kanallar, çivi sırası (çanlar ortak çan modeli, S5) |
| 4. Bekçinin Gecesi | Kuyu, Bekçi'nin sopa-feneri, beşik | Çan kulesi, ahır kapağı, tencere, baykuş | Kapı pervazı ve boy çentikleri (S7), kuyu dibindeki gökyüzü (S8), kule tarama ışığı, ay ışığı |
| 5. Set | Türbin, kıyıdaki aşınmış taş | — | Set duvarı ve su çizgileri (S10), ipli iskele, demir basamaklar, kanallar, yükselen su |
| Canlılar | Kedi (+ dört ayaklı iskelet) | Kuş | — |

Sayı: A 17, B 18 → **35 Meshy eşyası/canlısı.** Karakterlerle birlikte **40 Meshy modeli.**
Not: mankenler, kumaş topları ve dikiş eşyası (LN örnekleri) Urgancı'nın atölyesine konmaz.

**Bütçe kontrolü (tahmin, ölçülecek):**
- En kalabalık kadraj, Bölüm 5 final: 3 dev (~58.000) + Çınar (15.000) + set ve eşya (~40.000) ≈ 115.000 üçgen ≤ 300.000.
- Bölüm 2 asılı urgan kangalları: 30 örnek × 1.500 = 45.000 (aynı model çoğaltılır).
- Bölüm 3 dokusu, sıkıştırmasız (1024² ≈ 5,6 MB): 2 karakter 11,2 + 6 A eşya 33,6 + 3 B eşya 4,2 + 8 mekân dokusu 44,8 ≈ 94 MB ≤ 128 MB. KTX2 ile daha az.
- İndirme: karakter başına GLB + KTX2 tahmini 1–3 MB; bölüm 10–15 MB ≤ 25 MB. Ölçülmedi.

## 5. Kredi tahmini

Birim fiyatlar 12 raporundan, denetimde doğrulandı: denetim 1, model + 2K doku 30, düşük poligon +10, `meshy-6-lite` 2K 15, iskelet 5, eylem 3, yeniden ağ örme 5. "3 deneme": alt sınır yalnız model 3 kez üretilirse, üst sınır bütün akış 3 kez tekrarlanırsa (denetim).

| Kalem | Hesap | Tek deneme | 3 deneme payıyla |
| --- | --- | --- | --- |
| **Çınar** | 1 + 40 + 5 + 6×3 | **64** | **144–192** |
| Urgancı | 1 + 40 + 5 + 3×3 | 55 | 135–165 |
| Değirmenci | 1 + 40 + 5 + 2×3 | 52 | 132–156 |
| Bekçi | 1 + 40 + 5 + 4×3 | 58 | 138–174 |
| Abla | 1 + 40 + 5 + 1×3 | 49 | 129–147 |
| Karakterler toplamı | | 278 | 678–834 |
| A eşya | 17 × 40 | 680 | 2.040 |
| B eşya | 18 × 20 | 360 | 1.080 |
| Kedi iskeleti | 1 + 5 | 6 | 6–18 |
| Eşya toplamı | | 1.046 | 3.126–3.138 |
| **Genel toplam** | | **1.324** | **3.804–3.972** |

- **Önerilen pay** (12'deki gibi: karakterde 3, eşyada 1,5 deneme): karakter 678–834 + eşya 1.566 = **≈ 2.240–2.400 kredi.** 12'deki ~2.000'den fazla; çünkü 30 yerine 35 eşya var, A eşyalara düşük poligon eklendi (≤3.000 üçgen için gerekli) ve abla eklendi.
- **Önce yalnız Çınar: 64 kredi, 3 denemeyle 144–192.** Çan da aynı adımda istenirse +40 (3 denemeyle 120).
- **4. aşamanın tamamı** (Çınar, Değirmenci, Bölüm 3'ün 6 A + 3 B eşyası): tek deneme 416; karakterde 3, eşyada 1,5 denemeyle 726–798.
- Olası ekler: Urgancı parmakları +40; çıktı üçgen sınırını aşarsa model başına yeniden ağ örme +5; iskelet takılamazsa (`model_not_riggable`) iskelet kredisi geri verilir (12).
- **Bilinmeyenler:** Meshy API Pro planının dolar ücreti ve aylık kaç kredi verdiği **bilinmiyor** (12'de okunmadı). Hazır hareket kitaplığında eğilme, tırmanma, itme, arama, oturma olup olmadığı **bilinmiyor**; yoksa o eylem kodla yapılır, kredisi düşer.

## 6. Lisans

- Dışarıdan alınan her model, doku, ses ve kod `docs/LISANS.md`'ye yazılır (dosya henüz yok). Satır: varlık, kaynak, tarih, Meshy görev kimliği, istem, kullanım koşulu.
- **Meshy çıktısının kullanım koşulu 12 raporunda geçmiyor: kontrol edilecek** (çıktının sahipliği; GLB dosyalarının açık depoda herkese açık durması). İlk üretimden önce.
- Doku ve ağ çözücülerin (KTX2, meshopt) lisansı kullanılmadan önce kontrol edilip yazılır.
- Meshy API anahtarı yalnız ortam ayarındaki "Network secrets" bölümünde durur; depoya, koda, sohbete yazılmaz.

## Tutarsızlıklar

1. **Set'te devler birlikte mi?** HİKAYE "hepsi birden", TASARIM 5.5 "hep ayrı odalarda ve sırayla" diyor; BOLUMLER finalinde üç dev aynı kadrajda. Bütçe ikisine de yetiyor; kural tekleşmeli.
2. **Urgancı'nın adımı:** TASARIM 5.1'de bütün devlerin devriye hızı 1,2 m/sn; Ö35'te Urgancı'nın adımı 0,3 sn. Bu, 4,2 m boyunda bir dev için 0,36 m'lik çok kısa adım demek. Meshy yürüyüşü böyle adıma uymaz, ayak kayar. Ya Urgancı'ya kodla "kısa ve hızlı adım" yürüyüşü yazılır ya da hızı ya da adım süresi değiştirilir.
3. **Eşya kredisi:** 12-8 (ve Ö105) eşyayı 30 krediyle hesaplıyor, ama aynı rapor eşyaya ≤3.000 üçgen sınırı koyuyor. `meshy-7.5`'in düz çıktısı bu sınırı tutmayabilir; bu belge düşük poligon ya da yeniden ağ örme payını ekledi, toplam bu yüzden ~2.000 değil ~2.240–2.400.
4. **Bölüm 1'deki dev gölgesi:** BOLUMLER hangi devin gölgesi olduğunu söylemiyor. Gölge mevcut bir dev modelinden çizilecek; seçim `docs/SAHNELER.md`'de yapılmalı.
5. **Bekçi'nin feneri** sopanın ucunda, ama S8'de ipe bağlanıp kuyuya sarkıtılıyor. Fener sopadan ayrılabilir parça olarak planlandı.
6. **Bekçi'nin huzursuz hareketi (09-7: feneri yüzüne tutar)** ile Ö37 (yüz örtülü) çatışabilir. Bu belgede yüz, börk ve yaka gölgesinde kalacak biçimde çözüldü.
7. **Hayvanlar:** BOLUMLER'de kedi, sıçan, baykuş ve kuş var; HİKAYE ve TASARIM'da yok. PLAN "basit şekillerden karakter koyma" dediği için modelleri buraya eklendi (4 model, 106 kredi tek deneme).

**Çözüm (18 Aralık 2026, ana oturum):** 1: Set'te devler parça parça çoğalır, son parçada üçü birden (TASARIM 5.5, BOLUMLER). 2: Urgancı'nın kısa, sık adımlı yürüyüşü kodla yapılır (TASARIM 5.2). 4: gölge Urgancı'nın. 3, 5, 6, 7 bu belgedeki gibi kalır.
