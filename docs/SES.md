# Ses ve müzik

Durum: taslak (18 Aralık 2026). Dayanak: HIKAYE, TASARIM, BOLUMLER, SAHNELER, KARARLAR (K5), 00-ozet (Ö75–Ö88), raporlar 06–07.
Bütün sayılar ilk ayardır; gri kutuda iPhone hoparlöründe ve kulaklıkta denenecek. Konuşma, mırıltı, kan ve vahşet sesi yok.

## 1. Katmanlar ve öncelik

### 1.1 Ses yolları

Düzey: kısa süreli ortalama, 0 dBFS'e göre. Çıkışta sınırlayıcı, tepe −1 dBFS.

| Yol | İçinde | Düzey | Kısılır mı |
| --- | --- | --- | --- |
| ÇAN | Çınar'ın çanı | −6 dB | Hiç |
| ÇINAR | Ayak, nefes, kalp, tutunma, düşme, itme | Yürüme −14, koşu −10, düşme −8, nefes −20, kalp −18 | Hiç |
| DÜŞMAN | Adım, durum sesleri | 4 m'de −10; uzaklık iki katına çıktıkça −6; 15 m'den uzakta 1,5 kHz üstü kısık (Ö79) | Hiç (istisna: final) |
| İŞARET | Taş, çark, ip, fener, su, ablanın cevabı | Taş −12, ip −16, su −14, cevap −16 | Hiç (öneri, Tutarsızlık 1) |
| ORTAM | Bölüm ortamı | −26 | Evet |
| MÜZİK | Dev katmanları, ana ezgi | Sakin −26, şüphe −22, kovalama −18, ezgi −20 | Evet |
| ARAYÜZ | Açılış dokunuşu | −18 | — |

Müzik her an Çınar'ın yürüme sesinin en az 3 dB altında (Ö77). Düşman ve cevap gerçek konumundan gelir; yön asla yalnız sağ-sol kanala dayanmaz (Ö82).

### 1.2 Kısma kuralları (Ö76, Ö77, Ö85)

| No | Ne zaman | Ne kısılır | Ne kadar, ne hızla |
| --- | --- | --- | --- |
| K-1 | Bir dev 10 m'den yakın | ORTAM | −9 dB, 2 sn'de |
| K-2 | **Dinleme anı:** Çınar son 3 sn'de ≥9 m duyulan ses çıkardı (koşu, çınlama, düşme, devirme, bezsiz çan) ya da ipi titretti; şimdi saklı ve bir dev kuşkuda ya da avda | ORTAM ve MÜZİK | ≥ −18 dB, 0,3 sn'de; kalp atışı başlar |
| K-3 | Bir dev 4 m'den yakın | MÜZİK | Ek −6 dB, 0,5 sn'de |
| K-4 | Çan çalışı | MÜZİK susar; ORTAM −6 dB (öneri) | 0,1 sn'de; cevap bitene kadar, ≤4 sn |
| K-5 | Tehlike geçti: bütün devler sakin ve 10 m dışında | ORTAM geri gelir | 4 sn'de |
| K-6 | Yalnız Çınar anı (Ö81, bölüm başına 1) | ORTAM ve MÜZİK tamamen | 1 sn'de; 10–20 sn |

Kısmalar toplanmaz; en büyüğü uygulanır. Düşman sesi, Çınar'ın sesleri (çan dahil), nefes ve kalp hiç kısılmaz (Ö76).

### 1.3 Aynı anda kaç ses

**Öneri, ölçülmedi:** en fazla **24** ses (ÇINAR 4, ÇAN 2, DÜŞMAN 5, İŞARET 4, ORTAM 6, MÜZİK 3). Safari için yazılı sınır yok (Ö soru 11); gri kutuda ölçülecek. Sınır dolunca en sessiz ORTAM parçası söner; ÇINAR, ÇAN, DÜŞMAN sesi atılmaz.

## 2. Ses olayları

Üretim (K5): **S** = kodla sentez, **C** = CC0 kayıt (`docs/LISANS.md`'ye yazılır).

### 2.1 Çınar

Çınar'ın sesleri başka sesi kısmaz. Ayak sesi (Ö75): zemin başına ≥4 topuk + ≥4 parmak parçası, rastgele birleşir, aynı adım art arda çalmaz. Yüksekliği duyulma mesafesini anlatır: yürüme 3 m, koşu 9 m (Ö24).

| Kimlik ve ad | Ne zaman | Oyuncuya ne söyler | Süre | Görsel eş | Üretim |
| --- | --- | --- | --- | --- | --- |
| SES-ÇNR-01…05 Ayak: çamur, tahta, taş, sığ su, un | Her adım | Zemin ve hız | 0,15–0,3 sn | Çamur sıçraması, toz, su halkası, un bulutu | C |
| SES-ÇNR-06 Nefes | Koşu 4 sn'yi geçince hızlanır, durunca 3 sn'de yatışır | Ne kadar koştuğu | Sürekli | Göğüs inip kalkar | C (perdesi yükseltilmiş) |
| SES-ÇNR-07 Nefes tutma | Saklıyken çubuk bırakılınca | Sessizsin | 0,3 sn | Omuzlar donar | C |
| SES-ÇNR-08 Kalp atışı | K-2; 100/dk, dev 4 m içinde 130/dk | Tehlike yakın, kımıldama | Dinleme bitince 2 sn'de söner | Omuzlar titrer, örtü kıpırdar | S |
| SES-ÇNR-09 Irkilme | Bekçi'nin ışığı Çınar'a değince | Görüldün, 0,8 sn'de çık | 0,3 sn | Kolunu gözüne kaldırır | C |
| SES-ÇNR-10 Zıplama, iniş | Kalkış ve iniş | İniş zemini | 0,2 sn | Toz | C |
| SES-ÇNR-11 Tutunma, tırmanma | El kenara değince; çıkış boyunca | Tutundun | 0,2 / 0,6 sn | El kapanır | C |
| SES-ÇNR-12 Sendeleme | 1,5–2,5 Ç düşüş | Ses yaptın (düşme, 12 m) | 0,4 sn | Sendeler | C |
| SES-ÇNR-13 Ölümcül düşme | 2,5 Ç'den yüksek | Tok çarpma; kemik, çığlık yok | 0,3 sn | Kararma | C |
| SES-ÇNR-14 İtme-çekme | Eşya kımıldadıkça | Ağır ya da hafif | Durunca 0,1 sn'de keser | Eşya, toz | C |
| SES-ÇNR-15 Devirme | Eşya düşünce | Ses yaptın (12 m) | ≤1 sn | Eşya düşer | C |
| SES-ÇNR-16 Saklanmaya girme | Örtüye girince | Saklandın | 0,3 sn | Örtü kıpırdar | C |

### 2.2 Çan

Çan perdesi **Re5 (587 Hz)**; keçi çanı tınısı sentezlenir: baskın temel + inharmonik kısmi sesler.

| Kimlik ve ad | Ne zaman | Oyuncuya ne söyler | Kısar / çakışma | Süre | Görsel eş | Üretim |
| --- | --- | --- | --- | --- | --- | --- |
| SES-ÇAN-01 Bez açma | Çan tuşu 0,5 sn, bez sarılıyken | Çan açık | Yalnız kumaş; çan sessiz | 0,5 sn | Bez çözülür | C |
| SES-ÇAN-02 Bez sarma | Çan tuşu 0,5 sn, bez açıkken | Çan sustu | Çanın kalan titreşimini keser | 0,5 sn | Bez sarılır | C |
| SES-ÇAN-03 Çalış | Bez açıkken Çan tuşu | Yardım istedin, düşman da duydu | K-4; art arda ≥1,5 sn | 2 vuruş (kısa–uzun) 0,8 sn + 2 sn sönüm | Çan sallanır, yakındaki su ve toz titrer | S |
| SES-ÇAN-04 Çınlama | Bez açık, koşu ya da zıplama; ≤1 kez/0,6 sn | Bezi açık bıraktın (9 m) | — | 0,3 sn | Çan sallanır | S |
| SES-ÇAN-05 Ablanın cevabı | Son çalıştan 1,5–3 sn sonra, doğru yönden; yeni çalış bekleyeni iptal eder | Yön; "biri var" | Müzik kapalı | 0,8 + 1 sn; çalıştan ≤4 sn'de biter | O yönde suda halkalar, ip ya da yaprak kıpırdar | S (ÇAN-03, boğuk, yankılı) |
| SES-ÇAN-06 Açılış | SH-1.1: 8. sn aşağıdan 2 nota; 18. sn Çınar aynısını çalar | Aşağıda tanıdık biri | Müzik yok | 2 × 0,8 sn | Çan göğse bastırılır | S |
| SES-ÇAN-07 Final çalışı | B5 finalde | Son kez, saklamadan | Ortam ve dev sesleri 0,3 sn'de iner (Tutarsızlık 6) | EZG-TAM ile ~45 sn | Çan en parlak, suda halkalar | S |
| SES-ÇAN-08 Çan taşa değer | Kapanış, kadın çanı taşa bırakınca | Bekleyiş bitti | Tek ses | 0,5 sn | Çan taşta | C |

### 2.3 Devler

Her devin 3 durum sesi (Ö78) durum değişiminden ≤0,2 sn sonra başlar (Ö20); 3 kişilik testte Bölüm 2 bitmeden ayırt edilmeli. Adımlar dev kadraja girmeden ≥2 sn önce duyulur (Ö58). Adım aralığı Urgancı 0,3, Değirmenci 0,9, Bekçi 0,6 sn (Ö35). Dev sesi başka sesi kısmaz; yaklaşması K-1 ve K-3'ü tetikler. Hepsi C (+S).

| Kimlik ve ad | Ne zaman | Ne duyulur, ne söyler | Süre | Görsel eş |
| --- | --- | --- | --- | --- |
| SES-URG-01 Urgancı adımı | Her 0,3 sn | Hızlı, hafif çift tık | 0,1 sn | Uzun gölge |
| SES-URG-02 Urgancı sakin | 3–5 sn'de bir | Parmak uçları ipte kayar, asılı eşya şıkırdar | 1 sn | Eşyalar sallanır |
| SES-URG-03 Urgancı kuşku | 1. titreşim | Tek ip "tıng", burundan kesik nefes: 3 sn kıpırdama | 0,6 sn | Başını çevirir |
| SES-URG-04 Urgancı av | 2. titreşim | Bütün ipler vızıldar: geliyor | Av boyunca | İplerin hepsi sallanır |
| SES-DEĞ-01 Değirmenci adımı | Her 0,9 sn | Ağır; tahtalar iner | 0,4 sn | Tahta esner |
| SES-DEĞ-02 Değirmenci sakin | Sürekli | Düzenli ağır nefes, elek şıkırtısı | Döngü | Un savrulur |
| SES-DEĞ-03 Değirmenci kuşku | Ses duyunca | Nefes kesilir, 0,5 sn sessizlik, tek derin içe çekiş: dinliyor | 1 sn | Elini kulağına götürür |
| SES-DEĞ-04 Değirmenci av | Sese yürürken | Ağır koşu, gürleyen tahta, kesik nefes | Av boyunca | Raflar sarsılır |
| SES-BKÇ-01 Bekçi adımı | Her 0,6 sn; 2 adımda bir sopa taşa vurur | Bekçi yakında | 0,2 sn | Fener sallanır |
| SES-BKÇ-02 Bekçi sakin | Sürekli | Fener halkası yavaş gıcırdar, alev çıtırdar | Döngü | Koni yavaş kayar |
| SES-BKÇ-03 Bekçi kuşku | Düşme ya da çan duyunca | Halka sıkışır, kısa metal gıcırtı: bakıyor | 0,5 sn | Feneri kaldırır |
| SES-BKÇ-04 Bekçi av | Çınar ışıkta görülünce | Halka hızla şakırdar, koşu | Av boyunca | Koni sarsılır |
| SES-DEV-01 Yakalama | Dev Çınar'ı kavrayınca | Kumaş kavranır, kesik nefes; çığlık, kemik, kan sesi yok | ≤1 sn | El kapanır, kararma |
| SES-GLG-01 Camdaki gölge (Urgancı) | B1 4:30, gölgeden 2 sn önce | İçeriden boğuk 0,3 sn'lik adım ve tahta gıcırtısı | 6 sn | Camda geçen gölge |

### 2.4 İşaret, mekanizma, sahne sesleri

Bu sesler kısılmaz (Tutarsızlık 1).

| Kimlik ve ad | Ne zaman | Oyuncuya ne söyler | Süre | Görsel eş | Üretim |
| --- | --- | --- | --- | --- | --- |
| SES-İP-01 İp titreşimi | Çınar ipe değince, geçince, tutununca | Urgancı bunu hisseder | 0,4–1 sn; perde ip uzunluğuna göre | İp ve asılı eşya sallanır | S |
| SES-İP-02 İp vızıltısı | Bezsiz çan gerili ipe 4 m'den yakın | Urgancı oraya gelecek | 1,5 sn | İp titrer, toz döker | S |
| SES-TAŞ-01 Taş dönüşü | Taş dönerken | Değirmenci duyamaz: koş, çal (oyuncu için maske değil, Tutarsızlık 2) | 12 sn döngü | Taş, un tozu | C+S |
| SES-TAŞ-02 Gıcırtı | Taş ya da çark durmadan 1,5 sn önce | Sığınağa git | 1,5 sn, görüntüyle aynı kare | Taş yavaşlar | C |
| SES-TAŞ-03 Durma / -04 Kalkış | Taş durunca / dönünce | Her ses duyulur / gürültü başladı | 0,5 / 1 sn | Taş durur / döner | C |
| SES-TAŞ-05 Su kapağı | B3 3:00 | Senin kurduğun 15 sn'lik pencere | 15 sn | Kapaktan su akar | C |
| SES-TAŞ-06 Milin kırılması | B3 8:40 | Maske bitti; müzik ve ortam 1 sn'de susar, 2 sn tam sessizlik | 1,5 sn | Mil kırılır, taş durur | C |
| SES-ÇRK-01 Dış su çarkı | B3 9:20–11:00 | Taşla aynı kural: dönerken Değirmenci duyamaz | Döngü | Çark, kepçeler | C+S |
| SES-TÜR-01 Türbin | B5 parça 2 ve 3 | Taşla aynı kural | Döngü | Türbin döner | C+S |
| SES-FNR-01 Fener yakını | Bekçi 10 m içinde | Işık yakın | Döngü | Koni | S |
| SES-FNR-02 Kule ışığı | B4 9:00; ışık her pencereden geçerken tık | Karanlık an 1 sn sonra | Döngü | Işık pencerede | S |
| SES-SU-01 Uzak gürleme | B5 1:00 | Su geri geliyor | 4 sn | Uzakta köpük | C |
| SES-SU-02 Su yükselmesi | B5 parçaları ve final | Su yaklaştıkça yüksek ve tiz | Sürekli | Su çizgisi | C+S |
| SES-SU-03 Su altı | Su başı aşınca | 2 sn'de başını çıkar; bütün sesler 400 Hz alçak geçirenden | ≤2 sn | Kabarcık | S |
| SES-YRD-01 Yardım işareti | 60 ve 120 sn ilerleme yoksa | Buraya bak | 1 sn | Kuş havalanır, su damlar, bez kıpırdar | C |
| SES-SAH-01 Sahne sesleri | SAHNELER'deki tek seferlikler: kedi, sıçan, baykuş, ip bükme, un, makara, kepçe | Devin duyusu, insan anı | 1–10 sn | Sahnenin kendisi | C |

### 2.5 Ortam, ölüm, kayıt, arayüz

Ortamlar (C) döngü değil, parçalardan her seferinde farklı kurulur: SES-ORT-01 Kıyı (çamur kabarcığı, damla, rüzgâr), -02 Sokak (iplerde rüzgâr, bez), -03 Değirmen (ark suyu, tahta), -04 Meydan (en seyrek: kuyu yankısı, kepenk), -05 Set (taş yankısı, su uğultusu), -06 Kapalı iç (boğuk oda, damla), -07 Yukarı kıyı (rüzgâr, sazlık).

Aşağıdaki ortamlar hafif boğuk (6 kHz üstü kısık), ORT-07 açık: ikinci oynayışta sırrı sezdiren ipucu (öneri). Ortama düşman sesi karıştırma (Ö79): B3'te 1 (kayan çuval, Değirmenci adımı gibi), B4'te 1 (kepenk, fener halkası gibi); kaynakları görünür.

| Kimlik ve ad | Ne zaman | Ne olur | Süre | Görsel eş | Üretim |
| --- | --- | --- | --- | --- | --- |
| SES-ÖLM-01 Kararma | Yakalanma ya da ölümcül düşüş | Bütün sesler alçak geçirenle söner | 0,6 sn | Ekran kararır | S |
| SES-ÖLM-02 Dönüş | Kayıttan devam | 1 sn yalnız ortam; müzik yalnız dev yeniden fark edince (Ö88) | 1 sn | Görüntü açılır | — |
| SES-KYT-01 Kayıt | Kayıt noktası | **Ses yok** | — | Yok (kayıt görünmez) | — |
| SES-ARY-01 Açılış dokunuşu | Çan simgesine ilk dokunuş; ses burada açılır | Tek boğuk çan vuruşu: ses çalışıyor | 1,5 sn | Simge sallanır | S |
| SES-ARY-02 Duraklama | Dik tutma ya da kesinti | Sesler 0,3 sn'de (kesintide ≤0,5 sn) söner, dönüşte 0,5 sn'de gelir | — | "Yan çevir" çizimi | — |

## 3. Müzik

### 3.1 Ne zaman çalar (Ö83)

Müzik yalnız bir dev 20 m içinde ya da ekrandayken ve ezginin yazılı anlarında çalar; insan anlarında, K-6'da ve SAHNELER'de "müzik yok" yazan yerlerde çalmaz. Üst sınır: B1 12 sn (gölge vuruşu 4 + Urgancı sakin katmanı 8), B2 3,5 dk, B3 3 dk, B4 2,5 dk, B5 2,5 dk. Toplam ~11,7 dk: 42 dk'lık oynayışın %28'i.

### 3.2 Dev katmanları (Ö84, Ö87)

3 katman aynı uzunlukta, aynı anda başlar; yalnız düzeyleri değişir. Sakin: S; kuşku: S+Ş; av: S+Ş+K. Kovalamaya 0,5 sn'de, sakine 5 sn'de geçer. Birden çok devde yalnız en tehlikelininki (av > kuşku > sakin; eşitse en yakın) çalar.

| Dev | Ritim | Sakin (S) | Şüphe (Ş) | Kovalama (K) |
| --- | --- | --- | --- | --- |
| Urgancı | Adım, 0,3 sn | Tek ipin yavaş çekilişi | İki ip arasında sürtülen yakın aralık | Çok ip, hızlı sürtme, kumaş vuruşu |
| Değirmenci | Taşın ya da çarkın dönüşü; K'de adım, 0,9 sn | Ark suyu, taşın alçak uğultusu | Tahta vuruşu, nefes ritmi | Ağır tahta ve çuval vuruşu |
| Bekçi | Adım, 0,6 sn | Fener halkasının perdeli uzun gıcırtısı | Zincir şıkırtısı, kuyu yankısı | Sopa vuruşu, zincir, hızlı halka |

Kovalama bitince ≤3 sn'lik rahatlama vuruşu (MZK-VUR-02). Aynı korkutucu vuruş bölümde ≤3 kez (Ö81).

### 3.3 Ana ezgi (Ö85, Ö86)

Özgünlük denetimi (18 Aralık 2026): bilinen bir esere benzetilemedi, yakınlık düşük; kalıp halk müziğinde yaygın. Bestelenince Little Nightmares'ın üç ana ezgisiyle (Six's Theme, Six's Music Box, LN2 Main Theme) kulakla karşılaştırılacak.

**Öneri:** 5 nota, Re minör çevresinde, yavaş:

| Nota | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- |
| Perde | Re5 (çan) | Re5 (çan) | La4 | Do5 | Re5 (çan) |
| Uzunluk | Kısa | Uzun | Orta | Orta | Uzun, sönerek |

- İlk 2 nota çanın iki vuruşu: Çınar'ın çalışı da ablanın cevabı da budur; tek perdeli çan böylece çalabilir.
- Aralıklar: aynı perde, aşağı dörtlü, yukarı küçük üçlü, yukarı büyük ikili. Son nota **finale kadar çalmaz**; ezgi hep yarım kalır.
- Bilinen bir eserden, Little Nightmares, Inside ya da Limbo'dan alınmadı; özgünlük denetçisi bakacak.

| Kimlik | Yer | Nasıl | Süre |
| --- | --- | --- | --- |
| MZK-EZG-1 | Her çalış ve cevap | İlk 2 nota, çan | 0,8 sn |
| MZK-EZG-2 | B2 5:30 çatı arası | İlk 3 nota, tek ip çekilerek | 6 sn |
| MZK-EZG-3 | B3 6:00 duvar dibi (çivi sırası) | İlk 4 nota, bir oktav aşağıda, taşın ritminde tahta vuruşuyla, perde aşağı bükük | 10 sn |
| MZK-EZG-4 | B4 8:00 su birikintileri (S9) | İlk 4 nota, aralarında 2–3 sn boşluk, su damlası tınısı, kuyu yankısı | 14 sn |
| MZK-EZG-5 | B5 3:30 bakım boşluğu | İlk 4 nota, su altından boğuk, çan tınısı | 6 sn |
| MZK-EZG-TAM | B5 final → kapanış | Çınar'ın iki vuruşu, sonra çan tınısıyla eşliksiz ve seyrek: La4 su Çınar'ı örterken, Do5 kamera yüzeyi geçerken, Re5 yukarıda gölün ortasından. Ardından 3 sn tam sessizlik (kadın başını kaldırır) | ~45 + 3 sn |

### 3.4 Müziksiz kovalamaca (Ö88)

B3 8:40–9:20: müzik ve ortam susar. Yalnız Çınar'ın ayak ve nefesi, Değirmenci'nin adımı, nefesi, av sesi. Rahatlama vuruşu yok.

### 3.5 Tını kuralları

Müzik seslerinin en az yarısı köyden: çan, ip, taş, tahta, su, fener halkası, zincir (Ö87). Yok: selesta, ninni, müzik kutusu; insan sesi; sis düdüğü, gemi metali; uzun elektronik uğultu. Katmanlar ritmik, elle çalınmış gibi.

## 4. Bölüm bölüm ses haritası

Kısmalar (1.2) kendiliğinden uygulanır. "Duruma göre": devin S/Ş/K katmanları.

| Bölüm | Dakika | Ortam | Müzik |
| --- | --- | --- | --- |
| 1 | 0:00–0:40 | ORT-01 | Yok; ÇAN-06 |
| 1 | 0:40–4:30 | ORT-01 | Yok; ilk çalış ve cevap 1:30–2:40 |
| 1 | 4:30–5:30 | ORT-01; gölgede 0,3 sn'de −18 dB, 4 sn'de döner (SH-1.4); sonra K-6: 15 sn | MZK-VUR-01 (4 sn) |
| 1 | 5:30–6:30 | ORT-01 | Yok; çalış 2 |
| 1 | 6:30–7:30 | ORT-01 → ORT-02 | URG-S uzaktan 8 sn; çalış 3 |
| 2 | 0:00–2:30 | ORT-02 | URG duruma göre (kedide Ş) |
| 2 | 2:30–3:00 | ORT-06 kiler, K-6: 15 sn | Yok |
| 2 | 3:00–4:30 | ORT-02 | URG duruma göre |
| 2 | 4:30–5:30 | ORT-06 atölye | URG duruma göre; insan anında yok |
| 2 | 5:30–6:00 | ORT-06 çatı arası | MZK-EZG-2 |
| 2 | 6:00–7:00 | ORT-02 | URG-K (kovalamaca 1), sonunda VUR-02 |
| 2 | 7:00–9:00 | ORT-02, su kenarı | URG duruma göre; 8:30'dan sonra yok |
| 2 | 9:00–10:00 | ORT-02 → ark suyu | URG-K; kaymada kesilir, ark suyu kalır |
| 3 | 0:00–2:30 | ORT-03 + TAŞ | DEĞ duruma göre (sıçanda Ş) |
| 3 | 2:30–3:00 | ORT-06 merdiven altı, K-6: 12 sn | Yok |
| 3 | 3:00–6:00 | ORT-03 + TAŞ, TAŞ-05 | DEĞ duruma göre |
| 3 | 6:00–6:30 | ORT-03 | MZK-EZG-3 |
| 3 | 6:30–8:00 | ORT-03 + TAŞ | DEĞ duruma göre |
| 3 | 8:00–8:40 | ORT-03 | Yok (insan anı) |
| 3 | 8:40–9:20 | Yok (TAŞ-06) | **Yok** (müziksiz kovalamaca) |
| 3 | 9:20–11:00 | ORT-03 su kanalları + ÇRK-01 | DEĞ-K; çarkın tepesindeki 3 sn'de susar, yalnız çark ve damla; sonunda VUR-02 |
| 4 | 0:00–2:30 | ORT-04 | BKÇ duruma göre (baykuşta Ş) |
| 4 | 2:30–4:00 | ORT-06 aile evi, K-6: 20 sn | Yok |
| 4 | 4:00–8:00 | ORT-04 | BKÇ duruma göre; kuyu insan anında yok |
| 4 | 8:00–9:00 | ORT-04 su birikintileri | MZK-EZG-4 |
| 4 | 9:00–10:30 | ORT-04 + FNR-02 | BKÇ duruma göre |
| 4 | 10:30–11:30 | ORT-04 | BKÇ-K, sonunda VUR-02 |
| 5 | 0:00–1:40 | ORT-05; 1:00'da SU-01 | Yok |
| 5 | 1:40–2:20 | ORT-05 + SU-02 | URG-Ş, avda K |
| 5 | 2:20–2:50 | ORT-05 | Yok |
| 5 | 2:50–3:30 | ORT-05 + SU-02 + TÜR-01 | En tehlikelinin Ş'si (Değirmenci ya da Urgancı), avda K |
| 5 | 3:30–4:00 | ORT-06 bakım boşluğu, K-6: 12 sn | MZK-EZG-5 (K-6'dan sonra) |
| 5 | 4:00–4:40 | ORT-05 + SU-02 + TÜR-01 | Üçü birden: en tehlikelinin Ş'si, avda K |
| 5 | 4:40–6:00 | SU-02, devlerin yavaş nefesi | Kovalama müziği 4–6 sn'de söner; ÇAN-07 + MZK-EZG-TAM |
| 5 | 6:00–7:30 | Ezgi bitene kadar yok; 3 sn sessizlikten sonra ORT-07 | EZG-TAM'ın sonu; ÇAN-08 |

## 5. Ses olay kaydı testi (3. aşama)

Oyun her olayı kaydeder: zaman, kimlik, başladı/bitti, konum, yol, kazanç. Bot ve rastgele tuş testleri şunları hata sayar:

| Ölçüt | Hata sayılan |
| --- | --- |
| **Çalmayan** | Tetikleyiciden 50 ms (ortamda 250 ms) sonra olay yok; durum sesi 0,2 sn sonra yok; dev kadraja girdi, adımı ≥2 sn önce başlamamış |
| Cevap | Çalıştan <1,5 ya da >3,05 sn sonra başladı; yanlış yönden |
| Taş, çark, türbin | Gıcırtı durmadan 1,5 ±0,05 sn önce yok; ses ve görüntü 1 kareden fazla kaymış |
| **Üst üste binen** | Aynı ayak parçası art arda; çalış 1,5 sn'den sık; aynı kimlik aynı kaynaktan iki kez birden; 24'ten fazla ses ya da ÇINAR/ÇAN/DÜŞMAN sesi atıldı |
| Yasak ses | Bez sarılıyken ÇAN-03/04; kayıt anında ses; B3 8:40–9:20'de ya da "müzik yok" anında müzik; ölümden dönüşün ilk 1 sn'sinde müzik; EZG-TAM'dan sonraki 3 sn'de herhangi bir ses |
| **Geç susan** | Yazılı süre %20'den (en az 0,2 sn) fazla aşıldı; itme bitince 0,1 sn'de, duraklamada 0,3 sn'de (kesintide 0,5) susmadı; çalıştan 0,1 sn sonra müzik −60 dB üstünde |
| Kısma | K-1 2,0 ±0,2 sn; K-2 0,3 ±0,05 sn ve ≤ −18 dB; K-5 4,0 ±0,3 sn; kovalamaya 0,5 ±0,1 sn; sakine 4–6 sn; müzik cevap bitmeden döndü ya da çalıştan 4 sn sonra hâlâ susuyor; finalden önce düşman, Çınar, nefes, kalp ya da çanda kazanç düşüşü |
| Müzik payı | Oynayışın %30'u ya da B1'de 30 sn aşıldı |

## 6. Tutarsızlıklar

1. **Ö76'ya ek (onay gerekir):** Ö76 yalnız düşman, Çınar, nefes ve kalbi kısılmaz sayıyor. Taş, çark, ip, su ve cevap oyunun kuralını taşıdığı için burada da kısılmıyor.
2. **Taş maskesi:** 06 raporu "taş bütün sesleri bastırsın" diyor; BOLUMLER B3 4:30 taş dönerken cevabın duyulmasını istiyor. Seçim: taş yalnız Değirmenci için maske; alçak perdede, cevap üstünde duyulur.
3. **Bölüm 2'de çınlamanın bedeli yok:** BOLUMLER B2 7:00–8:30 "bezi açık koşan çanı çınlatır (bedel öğrenilir)" diyor; TASARIM 5.2'ye göre Urgancı çınlamayı hissetmez. Bedel ilk kez Bölüm 3'te (9 m) gerçek. Urgancı ipe yakın çınlamayı hissetmeli ya da not Bölüm 3'e taşınmalı.
4. **Müziksiz kovalamaca:** BOLUMLER B3 "yalnız ayak ve nefes sesiyle" diyor; Ö76–Ö78 ve SH-3.3'e göre Değirmenci'nin adımı da duyulur. Öyle okundu.
5. **"Düşme" sınırı yok:** TASARIM 5.3–5.4 düşmenin kaç Ç'den sayıldığını söylemiyor. Burada 1,5 Ç ve üstü.
6. **Final ve Ö76:** SH-5.6 finalde dev seslerini indiriyor; Ö76 düşman sesini hiç kısmıyor. Tehlike olmadığı için tek istisna sayıldı.
7. **Camdaki gölge:** SAHNELER çözüm notu "adım yerine tahta gıcırtısı", SH-1.4 ise ikisini birden yazıyor; burada ikisi birden. SH-1.4 müzik anmıyor; bu belge 07 raporundaki 4 sn'lik vuruşu koydu.

**Çözüm (18 Aralık 2026, ana oturum):** 1 ve 2 bu belgedeki gibi kabul edildi (kural sesleri kısılmaz; taş yalnız Değirmenci için maske). 3: çınlamanın bedeli Bölüm 3'ün kural odasına taşındı (BOLUMLER). 4: müziksiz kovalamacada Değirmenci'nin adımları da duyulur (BOLUMLER). 5: TASARIM 2.2'ye eklendi (1,5 Ç ve üstü). 6: finalde tehlike olmadığı için tek istisna kabul edildi. 7: bu belgedeki gibi kalır.

## 7. Gri kutu sesleri (oda düzeni)

Durum: gri kutu (18 Aralık 2026). Kaynak: `oyun/ses.js`. Hepsi kodla sentez (S); dışarıdan ses dosyası yok. Sayılar ilk ayardır; iPhone hoparlöründe ve kulaklıkta denenecek. SES-GRİ-* kimlikleri yalnız gri kutuda kullanılır; asıl seslerle değişecek.

### 7.1 Konum ve oda kuralları

- **Mesafe 3B** (x, y, z). Dinleyici Çınar'dır. 4 m'de yol düzeyi; uzaklık iki katına çıktıkça −6 dB. Dış çark: 6 m'de tam, daha dik düşer ((6/r)^1,5), 28 m dışında kapanır.
- **Sağ-sol** yalnız x farkından: dx/10, en çok ±0,8.
- **Derinlik:** kaynak dinleyiciden derindeyse (daha eksi z) hafif boğuk: 2,5 m derinde 9 kHz, 10 m'de 3,6 kHz üstü kısık.
- **Uzaklık:** 12 m'den sonra tiz kısılır, 15 m ve ötesinde 1,5 kHz (Ö79).
- **Başka oda:** kaynağın odası `odaBul(bolum, x, z)` ile bulunur (duvar ve kapı şeridinde dinleyicinin odası sayılır). Başka odadaki ses duvar arkasından gelir: 700 Hz alçak geçiren, −6 dB. Açıklığı olan komşu oda biraz daha açık: 1,8 kHz, −3 dB. Açıklıklar: O1–O2 (D1), O2–O4 (DA, D3), O1–O3 (pencere), O3–O5 (D5, pencere); O2–O3 (D2) ve O3–O6 (savak) kapak kalktıkça açılır.
- **Ortadan gelenler:** Çınar'ın kendi sesleri, çan ve ortam konumsuzdur. Ablanın cevabı oda boğukluğu almaz (yukarıdan gelir), kendi süzgeci ve yankısı vardır.
- **Sürekli sesler** (taş, çarklar, su, itme): konum, boğukluk ve hız en sık 0,1 sn'de bir, yumuşak (0,12 sn) güncellenir; değer belirgin değişmediyse dokunulmaz.

### 7.2 Ortam

| Oda | Ortam |
| --- | --- |
| O1 Arkın kıyısı | SES-ORT-01 (rüzgâr, su şapırtısı, ara sıra çamur kabarcığı) |
| O2, O3, O4, O5 | SES-ORT-03 (ark suyu, ara sıra tahta gıcırtısı) |
| O6 Su kanalları | SES-GRİ-10 |

Oda değişince eski ortam 1 sn'de söner, yenisi 1 sn'de gelir. Düzey düşük (50 ms ortalaması ≈ −30 dB); dev seslerini maskelemez. Dev 10 m'den yakınken −9 dB (K-1, yumuşak); çalıştan sonra 4 sn −6 dB, 0,1 sn'de (K-4).

### 7.3 Gri kutu kimlikleri

| Kimlik ve ad | Olay | Ne duyulur | Süre |
| --- | --- | --- | --- |
| SES-GRİ-01 Kol | `kol` | Cırcır, tok oturma; savak kolu daha pes | 0,4 sn |
| SES-GRİ-02 Kapak kalkışı | `kapi` | D2: hafif ahşap gıcırtı, üstte tık (0,75 sn). SAVAK: ağır, pes gıcırtı, zincir, boşalan su, tok oturma | ≤1 sn |
| SES-GRİ-03 Savak kapağı gıcırtısı | `kovalamaca` (savak eşiği geçildi) | Uzun, yüksek gıcırtı: dev duydu, kovalamaca başladı. Kapaktan gelir | 1,6 sn |
| SES-GRİ-04 İç çark | döngü `icCark` | Kanat vuruşu, çalkantı, damla; hız taşla aynı (taş durunca yalnız damla) | Sürekli |
| SES-GRİ-05 İç çark durma | `cark-dur` | Seyrekleşen kanat vuruşları, söner | 1,8 sn |
| SES-GRİ-06 Su akışı | döngü `su` (su kolu çekildi) | Akan su; dinleyiciye en yakın su noktasından (koldan D3'e, D3'ten dökülüp D2'ye); D3'teki dökülme daha gür | Sürekli |
| SES-GRİ-07 Taşın kalıcı durması | `tas-dur` (kalici) | Öğütme yavaşlayarak söner, taş oturur | 2 sn |
| SES-GRİ-08 Dev kulak verdi | `dusman-kulak` (gürültüde kaybetti) | Kısa içe çekiş kesilir, hafif soluk | 0,8 sn |
| SES-GRİ-09 Dev koklama | `dusman-arama`, `dusman-bak` | Üç kısa çekiş, bir soluk | 0,7 sn |
| SES-GRİ-10 Su kanalları ortamı | O6 ortamı | Akan su, çiseleme, ara sıra damla | Sürekli |

### 7.4 Olay → ses (gri kutu)

- `adim`: yüzeye göre çamur ÇNR-01, tahta ÇNR-02, taş ÇNR-03, su ÇNR-04, un ÇNR-05. Kademe gücü: sessiz 0,22, eğik 0,3, yürüme 0,6, koşu 1 (koşu adımının tepesi ≈ −9 dBFS). Aynı yüzeyde 4 çeşit; art arda aynısı çalmaz.
- `zipla` ve `inis` (≥0,12 m): ÇNR-10 (0,3 sn). İniş yüzeyin adımı + tok vuruş; güç yükseklikle artar (0,35 + yükseklik × 0,5, en çok 1).
- `tutun`, `tirman`, `tut` (sandık): ÇNR-11. `dusme`: ÇNR-12 / ÇNR-13 (kemik, çığlık yok).
- `tas-dur`: kalıcıysa GRİ-07, değilse TAŞ-03. `tas-gicirti` TAŞ-02, `tas-basla` TAŞ-04.
- `dusman-adim`: DEĞ-01 (avda daha gür; O6'da su sıçraması eklenir).
- `abla-cevap`: ÇAN-05, olayın x, y, z'sinden (hedefin üstü); süre 1,8 sn, yankı da sürede biter (çalıştan ≈3,8 sn sonra).
- `olum`: ÖLM-01 ve bütün ses 0,6 sn'de 350 Hz alçak geçirene iner; `dogus`ta 0,3 sn'de açılır.
- Bilerek sessiz: `egil`, `kalk`, `birak`, `kayit` (SES-KYT-01), `oda` (ortam döngüde), `dogus`, `bitis`, `dusman-kayip`.

### 7.5 Döngüler

| Kimlik | Açık | Yer | Menzil |
| --- | --- | --- | --- |
| SES-TAŞ-01 | `donguler.tas` | Taş; düzey, perde ve dönüş nabzı `tas.hiz` ile (gıcırtıda yavaşlar) | 45 m |
| SES-GRİ-04 | `donguler.icCark` | İç çark (O5); `tas.hiz` | 30 m |
| SES-GRİ-06 | `donguler.su` | Su izinin en yakın noktası | 30 m |
| SES-ÇRK-01 | Hep | Dış çark | 28 m |
| SES-ÇNR-14 | `donguler.itme` | İtilen sandık; düzey hızla | — |
| SES-ORT-01/-03, GRİ-10 | Odaya göre | Konumsuz | — |

Menzile girince açılır, 3 m dışına çıkınca kapanır. Döngü kapanınca 0,08 sn'de susar (ortam 1 sn'de söner). Kalıcı duruşta döngü hemen susar, sönüşü GRİ-07 ve GRİ-05 taşır.

### 7.6 Denetim ve ölçüm

- Ses olay kaydı (bölüm 5) aynen: her olay bir ses ya da bilerek sessiz; aynı kimlik en çok `en` kadar; toplam ≤24; tek seferlik ses süresinde biter (≤0,15 sn geç); döngü istekten ≤0,15 sn'de susar. Ek: ortam döngüsü yazılı sönme süresi (1 sn) kadar geç susabilir; sınır yüzünden kesilen ses kesildiği anda bitmiş sayılır.
- Zarflar sıfırdan başlar ve sıfırda biter; kaynaklar zarf bitince durur, bitince bütün bağlantılar kopar. Gürültü tamponu (4 sn) paylaşılır.
- Ölçüm (Chromium, OfflineAudioContext): her sesin başı ve sonu sessiz, süre sonrasında kalıntı yok; en gür tek ses ÇAN-03 (tepe −2,4 dBFS); 12 ses aynı anda ve yakında: tepe −1,6 dBFS. Çıkışta sınırlayıcı var.
