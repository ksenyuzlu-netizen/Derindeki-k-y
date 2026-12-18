# Ses ve müzik

Durum: taslak (18 Aralık 2026). Dayanak: `docs/HIKAYE.md`, `docs/TASARIM.md`, `docs/BOLUMLER.md`, `docs/KARARLAR.md` (K5), `docs/arastirma/00-ozet.md` (Ö75–Ö88), raporlar 06 ve 07.
Bütün dB ve süreler ilk ayardır; gri kutuda iPhone hoparlöründe ve kulaklıkta denenecek. Konuşma, insan mırıltısı, kan ve vahşet sesi yok.

## 1. Katmanlar ve öncelik

### 1.1 Ses yolları ve düzeyler

Düzey: kısa süreli ortalama, 0 dBFS'e göre. Çıkışta sınırlayıcı, tepe −1 dBFS.

| Yol | İçinde | Düzey | Kısılır mı |
| --- | --- | --- | --- |
| ÇAN | Çınar'ın çanı | −6 dB | Hiç |
| ÇINAR | Ayak, nefes, kalp, tutunma, düşme, itme | Yürüme −14, koşu −10, düşme −8, nefes −20, kalp −18 | Hiç |
| DÜŞMAN | Adım, durum sesleri | 4 m'de −10; uzaklık iki katına çıktıkça −6; 15 m'den uzakta 1,5 kHz üstü kısık (Ö79) | Hiç |
| İŞARET | Taş, ip, fener, su, ablanın cevabı | Taş −12, ip −16, su −14, cevap −16 | Hiç (öneri, bkz. Tutarsızlıklar 1) |
| ORTAM | Bölüm ortamı | −26 | Evet |
| MÜZİK | Dev katmanları, ana ezgi | Sakin −26, şüphe −22, kovalama −18, ezgi −20 | Evet |
| ARAYÜZ | Açılış dokunuşu | −18 | — |

- Müzik her an Çınar'ın yürüme sesinin (−14) ve çanın en az 3 dB altında (Ö77).
- Düşman ve cevap gerçek konumundan gelir, sağ-sol kanala dağılır; yön asla yalnız kanala dayanmaz, her yön ipucunun görsel eşi var (Ö82).

### 1.2 Kısma kuralları (Ö76, Ö77, Ö85)

| No | Ne zaman | Ne kısılır | Ne kadar, ne hızla |
| --- | --- | --- | --- |
| K-1 | Bir dev Çınar'a 10 m'den yakın | ORTAM | −9 dB, 2 sn'de |
| K-2 | **Dinleme anı:** Çınar son 3 sn içinde 9 m ya da daha uzaktan duyulan bir ses çıkardı (koşu, çınlama, düşme, devirme, bezsiz çan) ya da ipi titretti; şimdi saklanma yerinde ve bir dev kuşkuda ya da avda | ORTAM ve MÜZİK | En az −18 dB, 0,3 sn'de; kalp atışı başlar |
| K-3 | Bir dev 4 m'den yakın | MÜZİK | Ek −6 dB, 0,5 sn'de |
| K-4 | Çan çalışı (SES-ÇAN-03) | MÜZİK susar; ORTAM −6 dB (öneri) | 0,1 sn'de; cevap bitene kadar, en fazla 4 sn |
| K-5 | Tehlike geçti: bütün devler sakin ve 10 m dışında | ORTAM geri gelir | 4 sn'de |
| K-6 | Yalnız Çınar anı (Ö81, bölüm başına 1) | ORTAM ve MÜZİK tamamen | 1 sn'de; 10–20 sn |

- Kısmalar toplanmaz; aynı anda birden çoğu geçerliyse en büyüğü uygulanır.
- Hiç kısılmayanlar: düşman sesi, Çınar'ın bütün sesleri (çan dahil), nefes, kalp atışı (Ö76).

### 1.3 Aynı anda en fazla kaç ses

**Öneri, ölçülmedi:** aynı anda en fazla **24** ses. iPhone Safari için yazılı bir sınır yok (Ö soru 11); gri kutuda ölçülecek. Paylaşım: ÇINAR 4, ÇAN 2, DÜŞMAN 5, İŞARET 4, ORTAM 6, MÜZİK 3. Sınır dolunca önce en sessiz ORTAM parçası 50 ms'de söner; ÇINAR, ÇAN ve DÜŞMAN sesleri hiç atılmaz.

## 2. Ses olayları

Üretim (K5): **S** = kodla sentez (Web Audio), **C** = CC0 kayıt, işlenmiş; her CC0 dosya `docs/LISANS.md`'ye yazılır.

### 2.1 Çınar

Ayak sesi (Ö75): zemin başına en az 4 topuk + 4 parmak parçası, rastgele birleşir, aynı adım art arda 2 kez çalmaz. Animasyonda ayağın yere değdiği karede çalar. Ses yüksekliği duyulma mesafesini anlatır: yürüme 3 m, koşu 9 m (Ö24).

| Kimlik ve ad | Ne zaman çalar | Oyuncuya ne söyler | Kısar / çakışma | Süre | Görsel eş | Üretim |
| --- | --- | --- | --- | --- | --- | --- |
| SES-ÇNR-01 Ayak: çamur | Adım | Zemin ve hız | Kısmaz | 0,2–0,3 sn | Çamur sıçrar, iz kalır | C |
| SES-ÇNR-02 Ayak: tahta | Adım | Tahta ses yapar | Kısmaz | 0,2 sn | Toz kalkar | C |
| SES-ÇNR-03 Ayak: taş | Adım | Zemin ve hız | Kısmaz | 0,15 sn | Adım animasyonu | C |
| SES-ÇNR-04 Ayak: sığ su | Adım | Zemin ve hız | Kısmaz | 0,3 sn | Su halkası | C |
| SES-ÇNR-05 Ayak: un (Bölüm 3) | Adım | Zemin ve hız | Kısmaz | 0,2 sn | Un bulutu | C |
| SES-ÇNR-06 Nefes | Koşu 4 sn'yi geçince hızlanır; durunca 3 sn'de yatışır | Ne kadar koştuğu | Kısmaz | Sürekli | Göğüs inip kalkar | C (perdesi yükseltilmiş) |
| SES-ÇNR-07 Nefes tutma | Saklanırken çubuk bırakılınca | Sessizsin | Nefesi keser | 0,3 sn giriş | Omuzlar donar | C |
| SES-ÇNR-08 Kalp atışı | Dinleme anında (K-2); 100/dk, dev 4 m içinde 130/dk | Tehlike yakın, kımıldama | Kısılmaz | Dinleme bitince 2 sn'de söner | Omuzlar titrer, örtü kıpırdar | S |
| SES-ÇNR-09 Irkilme | Bekçi'nin ışığı Çınar'a değdiği an | Görüldün, 0,8 sn'de çık | — | 0,3 sn | Kolunu gözüne kaldırır | C |
| SES-ÇNR-10 Zıplama, iniş | Kalkış ve iniş karesi | İniş zemini | — | 0,2 sn | Animasyon, toz | C |
| SES-ÇNR-11 Tutunma | El kenara değince | Tutundun | — | 0,2 sn | El kapanır, toz | C |
| SES-ÇNR-12 Tırmanma | Çıkış boyunca | Çıkıyorsun | — | 0,6 sn | Animasyon | C |
| SES-ÇNR-13 Sendeleme | 1,5–2,5 Ç düşüş | Ses yaptın (düşme, 12 m) | — | 0,4 sn | Sendeler | C |
| SES-ÇNR-14 Ölümcül düşme | 2,5 Ç'den yüksek düşüş | Tok çarpma; kemik ya da çığlık yok | Ardından ÖLM-01 | 0,3 sn | Kararma | C |
| SES-ÇNR-15 İtme-çekme | Eşya kımıldadıkça | Eşya ağır ya da hafif | Durunca 0,1 sn'de keser | Döngü | Eşya ve toz | C |
| SES-ÇNR-16 Devirme | Eşya düşünce | Ses yaptın (12 m) | — | ≤1 sn | Eşya düşer | C |
| SES-ÇNR-17 Saklanmaya girme | Örtüye girince | Saklandın | — | 0,3 sn | Örtü kıpırdar | C |

### 2.2 Çan

Çan perdesi **Re5 (587 Hz)**. Keçi çanı tınısı sentezle yapılır: baskın temel + inharmonik kısmi sesler.

| Kimlik ve ad | Ne zaman çalar | Oyuncuya ne söyler | Kısar / çakışma | Süre | Görsel eş | Üretim |
| --- | --- | --- | --- | --- | --- | --- |
| SES-ÇAN-01 Bez açma | Çan tuşu 0,5 sn basılı, bez sarılıyken | Çan açık; koşarsan çınlar | Yalnız kumaş sesi, çan sessiz | 0,5 sn | Bez çözülür, çan parlar | C |
| SES-ÇAN-02 Bez sarma | Çan tuşu 0,5 sn basılı, bez açıkken | Çan sustu | Çanın kalan titreşimini keser | 0,5 sn | Bez sarılır | C |
| SES-ÇAN-03 Çalış | Bez açıkken Çan tuşuna dokunuş | Yardım istedin, düşman da duydu | K-4; art arda en az 1,5 sn | 2 vuruş (kısa–uzun) 0,8 sn + 2 sn sönüm | Çınar çanı sallar, yakındaki su ve toz titrer | S |
| SES-ÇAN-04 Çınlama | Bez açık, koşarken ya da zıplarken; en çok 0,6 sn'de bir | Bezi açık bıraktın (9 m) | Kısmaz | 0,3 sn | Çan sallanır | S (ÇAN-03'ün −10 dB hafif hâli) |
| SES-ÇAN-05 Ablanın cevabı | Son çalıştan 1,5–3 sn sonra, doğru yönden. Yeni çalış gelirse bekleyen cevap iptal, süre baştan | Yön; "biri var" | Müzik hâlâ kapalı | 0,8 sn + 1 sn sönüm; çalıştan en geç 4 sn'de biter | O yöndeki suda halkalar; o yönde ip, bez ya da yaprak kıpırdar | S (ÇAN-03'ün aynısı, 1,8 kHz üstü kısık, yankılı) |
| SES-ÇAN-06 Açılış çanı | Bölüm 1, 0:00–0:40, aşağıdan | Aşağıda biri çalıyor | Tek ses | 0,8 sn, 2 kez | Çınar başını kaldırır | S |
| SES-ÇAN-07 Final çalışı | Bölüm 5 finalde oyuncu çalınca | Son kez, saklamadan | Bütün müzik ve düşman sesleri 1 sn'de söner; yalnız su kalır | ~10 sn (bkz. 3.3) | Çan en parlak nokta, suda geniş halkalar | S |
| SES-ÇAN-08 Kapanış cevabı | Kapanış sinematiği | Kadının çanı net; aşağıdan, gölün ortasından boğuk cevap | Tek ses | 0,8 + 0,8 sn | Kadın başını kaldırır | S |

### 2.3 Devler

Her devin 3 durum sesi (Ö78) var; durum değişiminden en geç 0,2 sn sonra başlar (Ö20). Adımlar dev kadraja girmeden en az 2 sn önce duyulur (Ö58). Adım aralığı: Terzi 0,3, Değirmenci 0,9, Bekçi 0,6 sn (Ö35). Üç kişilik testte durum sesleri Bölüm 2 bitmeden ayırt edilmeli.

| Kimlik ve ad | Ne zaman çalar | Oyuncuya ne söyler | Süre | Görsel eş | Üretim |
| --- | --- | --- | --- | --- | --- |
| SES-TRZ-01 Terzi adımı | Her 0,3 sn | Terzi yakında; hızlı, hafif çift tıklama | 0,1 sn | Uzun gölge, iplerin sallanması | C |
| SES-TRZ-02 Terzi sakin | 3–5 sn'de bir | Parmak uçları ipte kayar, asılı eşyalar şıkırdar | 1 sn | Asılı eşyalar sallanır | C+S |
| SES-TRZ-03 Terzi kuşku | 1. titreşimden sonra | Tek ip gerilip "tıng" eder, burundan kesik nefes: hissetti, 3 sn içinde ikinci titreşim olmasın | 0,6 sn | Başını çevirir | C+S |
| SES-TRZ-04 Terzi av | 2. titreşimden sonra | Bütün ipler birden vızıldar: geliyor | Av boyunca | İplerin hepsi sallanır | S |
| SES-TRZ-05 Terzi insan anı | Bölüm 2 dükkân (S3) | Kumaş silkelenir, makara döner | 5–10 sn | Yeleği havada tutar | C |
| SES-DEĞ-01 Değirmenci adımı | Her 0,9 sn | Ağır; tahtalar iner | 0,4 sn | Toz, tahta esner | C |
| SES-DEĞ-02 Değirmenci sakin | Sürekli | Ağır, düzenli nefes, elek şıkırtısı | Döngü | Un savrulur | C |
| SES-DEĞ-03 Değirmenci kuşku | Ses duyunca | Nefes kesilir; 0,5 sn sessizlik, sonra tek derin içe çekiş: dinliyor | 1 sn | Elini kulağına götürür | C |
| SES-DEĞ-04 Değirmenci av | Ses yerine yürürken | Ağır koşu, tahtalar gürler, kesik nefes | Av boyunca | Raflar sarsılır | C |
| SES-DEĞ-05 Değirmenci insan anı | Bölüm 3, 8:00 (S6) | Un suya serpilir | 5–10 sn | Un yukarı yükselir | C |
| SES-BKÇ-01 Bekçi adımı | Her 0,6 sn; her 2 adımda sopa taşa vurur | Bekçi yakında | 0,2 sn | Fener sallanır | C |
| SES-BKÇ-02 Bekçi sakin | Sürekli | Fener halkası yavaşça gıcırdar, alev çıtırdar | Döngü | Koni yavaşça kayar | C+S |
| SES-BKÇ-03 Bekçi kuşku | Düşme ya da çan duyunca | Halka sıkışır, kısa metal gıcırtı: bakıyor | 0,5 sn | Feneri kaldırır | C |
| SES-BKÇ-04 Bekçi av | Çınar ışıkta görülünce | Halka hızla şakırdar, koşu | Av boyunca | Koni sarsılır | C |
| SES-BKÇ-05 Bekçi insan anı | Bölüm 4 kuyu başı (S8) | Fener ipi kuyuya makaradan iner | 5–10 sn | Fener kuyuya sarkar | C |
| SES-DEV-01 Yakalama | Dev Çınar'ı kavrayınca | Kumaş kavranır, Çınar'ın kesik nefesi; çığlık, kemik, kan sesi yok | ≤1 sn | El kapanır, kararma | C |
| SES-GLG-01 Camdaki gölge | Bölüm 1, 4:30 | Ağır, tok, uzak adımlar (1,1 sn aralık, üç devden ayrı) | 6 sn | Camda geçen gölge | C |

### 2.4 İşaret ve mekanizma sesleri

| Kimlik ve ad | Ne zaman çalar | Oyuncuya ne söyler | Kısar / çakışma | Süre | Görsel eş | Üretim |
| --- | --- | --- | --- | --- | --- | --- |
| SES-İP-01 İp titreşimi | Çınar ipe değince, üstünden geçince, tutununca | Terzi bunu hisseder | Kısmaz | 0,4–1 sn, perde ipin uzunluğuna göre | İp sallanır, asılı eşya kıpırdar | S |
| SES-İP-02 İp vızıltısı | Bezsiz çan gerili ipe 4 m'den yakın | Terzi oraya gelecek (2 titreşim) | ÇAN-03 ile birlikte | 1,5 sn | İp titrer, toz döker | S |
| SES-TAŞ-01 Taş dönüşü | Taş dönerken (12 sn) | Değirmenci duyamaz: koş, çal | Değirmenci için maske; oyuncu için değil (Tutarsızlıklar 2) | 12 sn döngü | Taş ve çark döner, un tozu | C+S |
| SES-TAŞ-02 Yavaşlama gıcırtısı | Taş durmadan 1,5 sn önce | Sığınağa git | — | 1,5 sn, görüntüyle aynı karede | Taş yavaşlar, çark suyu azalır | C |
| SES-TAŞ-03 Durma | Taş durunca | Artık her ses duyulur | — | 0,5 sn | Taş durur | C |
| SES-TAŞ-04 Kalkış | Taş yeniden dönünce | Gürültü başladı | — | 1 sn | Çark döner | C |
| SES-TAŞ-05 Su kapağı | Bölüm 3, 3:00, kapak açılınca | Senin kurduğun 15 sn'lik pencere | — | 15 sn | Kapaktan su akar | C |
| SES-TAŞ-06 Taşın kırılması | Bölüm 3, 8:40 | Maske bitti, tam sessizlik | Ortam 1 sn'de susar | 1,5 sn | Taş yarılır | C |
| SES-TÜR-01 Türbin | Bölüm 5, parça 2 | Taşla aynı kural (dönüş, 1,5 sn önce gıcırtı, durma) | Taş gibi | Döngü | Türbin döner | C+S |
| SES-FNR-01 Fener yakını | Bekçi 10 m içinde | Işık yakın | — | Döngü | Koni | S |
| SES-FNR-02 Kule ışığı | Bölüm 4, 9:00; ışık her pencereden geçerken tık | Karanlık an 1 sn sonra | — | Döngü | Işık pencereden pencereye | S |
| SES-SU-01 Uzak gürleme | Bölüm 5, 0:00 | Su geri geliyor | — | 4 sn | Uzakta köpük | C |
| SES-SU-02 Su yükselmesi | Bölüm 5 parçaları boyunca | Su ne kadar yakın: yaklaştıkça yüksek ve tiz | — | Sürekli | Su çizgisi | C+S |
| SES-SU-03 Su altı | Su Çınar'ın başını aşınca | Başını çıkar (2 sn) | Bütün yollar 400 Hz alçak geçirenden geçer | ≤2 sn | Başı su altında, kabarcık | S |
| SES-HAY-01 Hayvanlar | Tanıtımlarda: kedi (B2), sıçan (B3), baykuş (B4) | Devin duyusunu gösterir | — | 1–2 sn | Hayvanın kendisi | C |
| SES-YRD-01 Yardım işareti | 60 ve 120 sn ilerleme yoksa (TASARIM 9) | Buraya bak | — | 1 sn | Kuş havalanır, su damlar, bez kıpırdar | C |

### 2.5 Ortam, ölüm, kayıt, arayüz

| Kimlik ve ad | Ne zaman çalar | Ne söyler / içerik | Süre | Görsel eş | Üretim |
| --- | --- | --- | --- | --- | --- |
| SES-ORT-01 Kıyı | Bölüm 1 | Çamurdan kabarcık, saçaktan damla, hafif rüzgâr | Parçalardan kurulur, döngü değil | — | C |
| SES-ORT-02 Sokak | Bölüm 2 | İplerde rüzgâr, bez hışırtısı | Aynı | — | C |
| SES-ORT-03 Değirmen | Bölüm 3 | Ark suyu, tahta inlemesi | Aynı | — | C |
| SES-ORT-04 Meydan | Bölüm 4 | En seyrek ortam: kuyudan yankı, uzak kepenk | Aynı | — | C |
| SES-ORT-05 Set | Bölüm 5 | Taş yankısı, su basıncı uğultusu | Aynı | — | C |
| SES-ORT-06 Kapalı iç | Kiler, ev, bakım boşluğu | Boğuk oda sesi, tek damla | Aynı | — | C |
| SES-ORT-07 Yukarı kıyı | Kapanış | Açık, canlı: dalga, uzak kuş | Sinematik | — | C |
| SES-ÖLM-01 Kararma | Yakalanma ya da ölümcül düşüş | Bütün sesler 0,6 sn'de söner, alçak geçiren kapanır | 0,6 sn | Ekran kararır | S |
| SES-ÖLM-02 Dönüş | Kayıttan devam | 1 sn yalnız ortam; müzik yalnız dev yeniden fark edince (Ö88) | 1 sn | Görüntü açılır | — |
| SES-KYT-01 Kayıt | Kayıt noktası | **Ses yok** (kayıt görünmez) | — | — | — |
| SES-ARY-01 Açılış dokunuşu | Çan simgesine ilk dokunuş; ses burada açılır | Tek, boğuk çan vuruşu: ses çalışıyor | 1,5 sn | Simge sallanır | S |
| SES-ARY-02 Duraklama | Dik tutma ya da kesinti | Bütün sesler 0,3 sn'de (kesintide en geç 0,5 sn) söner, dönüşte 0,5 sn'de gelir | — | "Yan çevir" çizimi | — |

Aşağıdaki bütün ortam sesleri hafifçe boğuktur (6 kHz üstü kısık), SES-ORT-07 açıktır. Yeni kural değil; sırrı ikinci oynayışta fark ettiren ses ipucu (öneri).

Ortama düşman sesi karıştırma (Ö79): Bölüm 3'te 1 kez (çuval kayar, tahta Değirmenci adımı gibi gıcırdar), Bölüm 4'te 1 kez (kepenk, fener halkası gibi gıcırdar). Kaynakları her seferinde görünür.

## 3. Müzik

### 3.1 Ne zaman çalar

Müzik yalnız bir dev 20 m içindeyken ya da ekrandayken, ayrıca ana ezginin yazılı anlarında çalar; geri kalan zaman yalnız ortam. Pay oynayışın en fazla %30'u, Bölüm 1'de en fazla 30 sn (Ö83).

| Bölüm | Müzik üst sınırı |
| --- | --- |
| 1 | 12 sn (gölge vuruşu 4 sn + sokak girişinde Terzi sakin katmanı 8 sn) |
| 2 | 3,5 dk |
| 3 | 3 dk |
| 4 | 2,5 dk |
| 5 | 2,5 dk |
| Toplam | ~11,7 dk = 42 dk'lık oynayışın %28'i |

### 3.2 Dev katmanları (Ö84)

Her devin 3 katmanı aynı uzunlukta, aynı anda başlar; durum değişince yalnız ses düzeyleri değişir. Sakin: yalnız S. Kuşku: S + Ş. Av: S + Ş + K. Kovalamaya 0,5 sn'de, sakine 5 sn'de geçer. Birden çok devde yalnız en tehlikelinin (av > kuşku > sakin; eşitse en yakın) katmanları çalar.

| Dev | Ritim | Sakin (S) | Şüphe (Ş) | Kovalama (K) |
| --- | --- | --- | --- | --- |
| Terzi | Adıma bağlı, 0,3 sn (200/dk) | Tek gerili ipin yavaş çekilişi | İki ip arasında sürtülen yakın aralık | Birden çok ip, hızlı sürtme ve kumaş vuruşu |
| Değirmenci | Taşın dönüşüne bağlı (Ö87); K adıma bağlı, 0,9 sn | Ark suyu ve taşın alçak uğultusu | Tahta vuruşları, nefes ritmi | Ağır tahta ve çuval vuruşu |
| Bekçi | Adıma bağlı, 0,6 sn (100/dk) | Fener halkasının perdeli, uzun gıcırtısı | Zincir şıkırtısı, kuyu yankısı | Sopa vuruşu, zincir, hızlı halka |

Kovalama bitince en fazla 3 sn'lik rahatlama vuruşu (MZK-VUR-02) çalar. Aynı korkutucu vuruş bölümde en fazla 3 kez (Ö81).

### 3.3 Ana ezgi (Ö85, Ö86)

**Öneri:** 5 nota, hepsi Re minör çevresinde, yavaş (~60/dk):

| Nota | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- |
| Perde | Re5 (çan) | Re5 (çan) | La4 | Do5 | Re5 (çan) |
| Uzunluk | Kısa | Uzun | Orta | Orta | Uzun, sönerek |

- İlk 2 nota, çanın iki vuruşudur (kısa–uzun). Çınar'ın çalışı da ablanın cevabı da tam bu iki vuruştur. Böylece tek perdeli bir çan, ezginin ilk 2 notasını çalabilir.
- Aralıklar: aynı perde, aşağı dörtlü, yukarı küçük üçlü, yukarı büyük ikili. Son nota çanın perdesine döner ama **finale kadar hiç çalmaz**; ezgi hep yarım kalır.
- Bilinen bir eserden ya da Little Nightmares, Inside, Limbo müziğinden alınmadı; özgünlük denetçisi ayrıca bakacak.

Değişimler (≥4):

| Kimlik | Yer | Nasıl | Süre |
| --- | --- | --- | --- |
| MZK-EZG-1 | Her çalış ve cevap | Yalnız ilk 2 nota, çan | 0,8 sn |
| MZK-EZG-2 | B2, 5:30 çatı arası | İlk 3 nota, tek ip çekilerek, çok yavaş | 6 sn |
| MZK-EZG-3 | B3, 8:00 Değirmenci'nin köşesi | İlk 4 nota, bir oktav aşağıda, taşın ritminde tahta vuruşuyla, perde aşağı bükük | 10 sn |
| MZK-EZG-4 | B4, 2:30 aile evi | İlk 4 nota, notalar arası 2–3 sn boşluk, kuyu yankısında su damlası tınısıyla | 14 sn |
| MZK-EZG-5 | B5, 2:30 bakım boşluğu | İlk 4 nota, su altından boğuk, çan tınısıyla; 4. notada kesilir | 6 sn |
| MZK-EZG-TAM | B5 final | Çınar'ın iki vuruşundan sonra kalan 3 nota çanın tınısıyla gelir; 5 nota tam ve eşliksiz, yalnız su sesi altında. Ardından 3 sn tam sessizlik | ~10 + 3 sn |

### 3.4 Müziksiz kovalamaca (Ö88)

Bölüm 3, 8:40–9:20: taş kırılır, müzik ve ortam 1 sn'de susar. Duyulan yalnız Çınar'ın ayak ve nefesi, Değirmenci'nin adımı, nefesi ve av sesi. Kovalama bitince rahatlama vuruşu da çalmaz; ilk ses ortamın dönüşüdür.

### 3.5 Tını kuralları

- Müzik seslerinin en az yarısı köyün seslerinden: çan, ip, taş, tahta, su, fener halkası, zincir (Ö87).
- Yok: selesta, ninni, müzik kutusu ve benzeri tınılar; insan sesi ve mırıltı; sis düdüğü ve gemi metali; uzun elektronik uğultu katmanı. Katmanlar ritmik ve elle çalınmış gibi akustik olur.

## 4. Bölüm bölüm ses haritası

ORTAM sütunundaki kısmalar 1.2'deki kurallarla otomatik uygulanır.

### Bölüm 1: Çekilen Su

| Dakika | Ortam | Müzik |
| --- | --- | --- |
| 0:00–0:40 | ORT-01 | Yok; ÇAN-06 aşağıdan, Çınar ÇAN-03 ile cevap verir |
| 0:40–1:30 | ORT-01 | Yok |
| 1:30–2:40 | ORT-01 (sığ su) | Yok; ilk çalış ve cevap |
| 2:40–3:30 | ORT-01 | Yok |
| 3:30–4:30 | ORT-01 | Yok |
| 4:30–5:30 | ORT-01, K-1 | MZK-VUR-01 (4 sn), ardından K-6: 15 sn yalnız Çınar |
| 5:30–6:30 | ORT-01 | Yok; çalış 2 |
| 6:30–7:30 | ORT-01 → ORT-02 | TRZ-S uzaktan 8 sn; çalış 3 |

### Bölüm 2: Terzinin Sokağı

| Dakika | Ortam | Müzik |
| --- | --- | --- |
| 0:00–0:45 | ORT-02 | TRZ-S; kedi ipe atlayınca Ş |
| 0:45–2:30 | ORT-02 | TRZ-S, duruma göre Ş/K |
| 2:30–3:00 | ORT-06 (kiler), K-6: 15 sn yalnız Çınar | Yok |
| 3:00–4:30 | ORT-02 | TRZ duruma göre |
| 4:30–5:30 | ORT-06 (dükkân) | TRZ duruma göre; çalışta susar |
| 5:30–6:00 | ORT-06 | MZK-EZG-2 |
| 6:00–7:00 | ORT-02 | TRZ-K (kovalamaca 1) |
| 7:00–8:30 | ORT-02 | TRZ duruma göre; 2 çalışta susar |
| 8:30–9:00 | ORT-02 (su kenarı) | Yok |
| 9:00–10:00 | ORT-02 | TRZ-K (doruk); çalış 7'de en fazla 4 sn susar; sonunda VUR-02 |

### Bölüm 3: Değirmen

| Dakika | Ortam | Müzik |
| --- | --- | --- |
| 0:00–0:40 | ORT-03 + TAŞ | DEĞ-S; sıçanda Ş |
| 0:40–2:30 | ORT-03 + TAŞ döngüsü | DEĞ duruma göre |
| 2:30–3:00 | ORT-06, K-6: 12 sn yalnız Çınar | Yok |
| 3:00–4:30 | ORT-03 + TAŞ-05 | DEĞ duruma göre |
| 4:30–6:00 | ORT-03 + TAŞ | DEĞ duruma göre; çalışlarda susar |
| 6:00–6:30 | ORT-03 | Yok |
| 6:30–8:00 | ORT-03 + TAŞ | DEĞ duruma göre |
| 8:00–8:40 | ORT-03 | MZK-EZG-3 |
| 8:40–9:20 | Yok (TAŞ-06 sonrası sessizlik) | **Yok** (müziksiz kovalamaca) |
| 9:20–11:00 | ORT-03 (su kanalları) + TAŞ | DEĞ-K; sonunda VUR-02 |

### Bölüm 4: Bekçinin Gecesi

| Dakika | Ortam | Müzik |
| --- | --- | --- |
| 0:00–0:45 | ORT-04 | BKÇ-S; baykuşta Ş |
| 0:45–2:30 | ORT-04 | BKÇ duruma göre |
| 2:30–4:00 | ORT-06 (aile evi), K-6: 20 sn yalnız Çınar | MZK-EZG-4 |
| 4:00–5:30 | ORT-04 | BKÇ duruma göre |
| 5:30–6:30 | ORT-04 | BKÇ-S |
| 6:30–8:00 | ORT-04 | BKÇ duruma göre; çalışlarda susar |
| 8:00–9:00 | ORT-04 (su birikintileri) | Yok |
| 9:00–10:30 | ORT-04 + FNR-02 | BKÇ duruma göre |
| 10:30–11:30 | ORT-04 | BKÇ-K; sonunda VUR-02 |

### Bölüm 5: Set

| Dakika | Ortam | Müzik |
| --- | --- | --- |
| 0:00–0:40 | ORT-05 + SU-01 | Yok |
| 0:40–1:20 | ORT-05 + SU-02 | TRZ-Ş, Terzi avda K |
| 1:20–1:50 | ORT-05 | Yok |
| 1:50–2:30 | ORT-05 + SU-02 + TÜR-01 | DEĞ-Ş, avda K |
| 2:30–3:00 | ORT-06 (bakım boşluğu), K-6: 12 sn yalnız Çınar | MZK-EZG-5 |
| 3:00–3:40 | ORT-05 + SU-02 | BKÇ-Ş, avda K |
| 3:40–5:00 | Yalnız su | Yok; ÇAN-07 + MZK-EZG-TAM, ardından 3 sn sessizlik |
| 5:00–6:30 | ORT-07 | Yok; ÇAN-08 |

## 5. Ses olay kaydı testi (3. aşama)

Oyun her ses olayını kaydeder: zaman, kimlik, başladı/bitti, kaynak konumu, yol, kazanç. Bot ve rastgele tuş testleri bu kaydı şu ölçütlerle denetler.

| Ölçüt | Hata sayılan |
| --- | --- |
| **Çalmayan** | Tetikleyici geldi, 50 ms içinde (ortam için 250 ms) olay başlamadı |
| Durum sesi | Dev durum değiştirdi, 0,2 sn içinde SES-TRZ/DEĞ/BKÇ-02–04 başlamadı |
| Düşman haberi | Dev kadraja girdi, adım sesi en az 2 sn önce başlamamış |
| Cevap | ÇAN-05, son çalıştan 1,5 sn'den önce ya da 3,05 sn'den sonra başladı; yanlış yönden geldi |
| Taş | TAŞ-02 durmadan 1,5 ±0,05 sn önce başlamadı; taş sesi ile görüntü 1 kareden fazla kaydı |
| **Üst üste binen** | Aynı ayak parçası art arda 2 kez; çalış 1,5 sn'den sık; aynı kimlik aynı kaynaktan iki kez aynı anda |
| Eşzamanlı ses | 24'ü geçti; ÇINAR, ÇAN ya da DÜŞMAN sesi atıldı |
| Bezli çan | Bez sarılıyken herhangi bir SES-ÇAN-03/04 olayı |
| Kayıt | Kayıt anında yeni ses olayı |
| **Geç susan** | Olay, yazılı süresini %20'den (en az 0,2 sn) fazla aştı; itme durunca 0,1 sn'de, duraklamada 0,3 sn'de (kesintide 0,5 sn) susmadı |
| Kısma süreleri | K-1: 2,0 ±0,2 sn; K-2: 0,3 ±0,05 sn ve en az −18 dB; K-5: 4,0 ±0,3 sn; kovalamaya geçiş 0,5 ±0,1 sn; sakine 4–6 sn |
| Kısılmaması gereken | Düşman, Çınar, nefes, kalp, çan yolunda kazanç düşüşü |
| Çan ve müzik | Çalıştan sonra 0,1 sn içinde müzik −60 dB altına inmedi ya da cevap bitmeden döndü; çalıştan 4 sn sonra hâlâ susuyor |
| Müzik payı | Oynayışta %30'u, Bölüm 1'de 30 sn'yi geçti; B3 8:40–9:20'de herhangi bir müzik olayı |
| Final | EZG-TAM'dan sonra 3 sn içinde herhangi bir ses |
| Ölümden dönüş | Dönüşün ilk 1 sn'sinde müzik olayı |

## 6. Tutarsızlıklar

1. **Kısılmayan sesler listesi eksik (Ö76'ya ek, onay gerekiyor).** Ö76 yalnız düşman sesi, Çınar'ın sesi, nefes ve kalp atışını sayıyor. Taş gıcırtısı, ip titreşimi, su ve ablanın cevabı oyunun kuralını taşıdığı için bu belgede de kısılmıyor (İŞARET yolu).
2. **Taş maskesi ve cevap.** 06 raporu "taş dönerken bütün sesleri bastırsın" diyor; BOLUMLER B3 4:30 ise taş dönerken ablanın cevabının duyulmasını istiyor. Seçim: taş yalnız Değirmenci için maske; taşın sesi alçak perdede tutulur, Çınar'ın sesleri ve cevap üstünde duyulur.
3. **Bölüm 2'de çınlamanın bedeli yok.** BOLUMLER B2 7:00–8:30 "bezi açık bırakıp koşan oyuncu çanı çınlatır (bedel öğrenilir)" diyor; ama TASARIM 5.2'ye göre Terzi yalnız ip titreşimini ve ipe 4 m'den yakın bezsiz çanı hisseder, çınlamayı hissetmez. Bedel ilk kez Bölüm 3'te Değirmenci'yle (9 m) gerçek olur. Ya Terzi çınlamayı ipe yakınsa hissetmeli ya da BOLUMLER'deki not Bölüm 3'e taşınmalı.
4. **Bölüm 3 müziksiz kovalamaca.** BOLUMLER "yalnız ayak ve nefes sesiyle" diyor. Ö76–Ö78'e göre Değirmenci'nin sesi de duyulmalı; bu belge "Çınar'ın ve Değirmenci'nin ayak, nefes ve av sesi" olarak okudu.
5. **"Düşme" sesinin sınırı yazılı değil.** TASARIM 5.3 ve 5.4 düşmeyi 12 m ve 6 m'den duyuruyor ama kaç Ç'den düşüşün "düşme" sayıldığını söylemiyor. Bu belge 1,5 Ç ve üstünü (sendeleme dahil) düşme saydı.
6. **Tek perdeli çan, iki notalı cevap.** TASARIM cevabın ezginin ilk 2 notası olmasını istiyor; çan tek perde çalar. Çözüm: ezginin ilk 2 notası aynı perde (çanın iki vuruşu). Finalde kalan 3 notayı da çanın tınısı çalar; oyundaki tek gerçek dışı ses anı budur.
7. **Camdaki gölgenin kimliği yazılı değil** (HIKAYE, BOLUMLER B1 4:30). Ses, üç devin adım aralığından ayrı (1,1 sn) ve belirsiz seçildi.
