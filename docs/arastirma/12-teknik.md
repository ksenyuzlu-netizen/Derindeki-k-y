# 12. Teknik: iPhone bunların ne kadarını kaldırır?

Bilgi tarihi: 25 Aralık 2026. **[K]** kaynağın söylediği, **[Y]** bizim yorumumuz veya hesabımız.

**Karar önerisi [Y]:** three.js 0.188.0, `WebGLRenderer` (WebGL 2) ile. Yedek motor PlayCanvas. Yayın GitHub Pages. Hiçbir hız veya bellek sayısı iPhone'da ölçülmedi.

## 1. Nasıl yapılmış

| Motor (son sürüm) | Kaynakta yazan [K] | Bize uygunluğu [Y] |
| --- | --- | --- |
| **three.js 0.188.0** (21 Aralık) | `WebGLRenderer` saf WebGL 2 işleri için önerilir, bakımı sürer, büyük yenilik gelmez. `WebGPURenderer` hâlâ "deneysel" [1][2] | **Birinci.** Tamamı kod, GLB ve sıkıştırılmış doku okur. Çarpışma, ses ve oyun döngüsünü biz yazarız |
| **PlayCanvas 2.25.0** (17 Aralık) | WebGPU ve WebGL 2; animasyon, ses, fizik içinde; editörsüz kurulabilir. Son sürüm iOS Safari'de dokununca ses başlatmayı düzeltti [3][4] | **Yedek.** Daha hazır; üç boyutlu fizik motoru bize gerekmiyor |
| **Babylon.js 9.40.0** (14 Aralık) | Parça parça alınabilen npm paketleri [5] | Olur, ama bu iki seçeneğe üstünlüğünü gösteren kanıt bulmadık |
| **Godot 4.8** (10 Aralık) | Web'de yalnızca WebGL 2 ve en sade çizici, WebGPU yok. Hacimsel sis yok, ama derinlik ve yükseklik sisi var. Varsayılan ses kipinde efekt ve yankı yok; öbür ses kipinde var, gecikmesi yüksek. Safari'de bilinen WebGL 2 sorunları var; tek iş parçacıklı çıktı iOS'ta iyi çalışır [6][7] | **Elenir.** Ses bizim için asıl iş: ya efekt ya düşük gecikme seçilir. Safari sorunları da risk. Wasm dosyasının büyük olduğu **[desteksiz]**, kaynak boy vermiyor |

**Safari:** Güncel sürüm 27.3 (14 Aralık 2026); 27.4 beta aşamasında [8]. WebGPU, iOS 26 ile geldi [9]. 27.3, doku yüklemede bir WebGL gerilemesini düzeltti [10].

**Gerçek vakalar [K]:**
- iOS 27.0'lı iPhone 15 Plus'ta `WebGPURenderer`, gölge dokusuyla ilgili bir hatayı açılışların yaklaşık yarısında verdi (4 açılışın 2'si, tek kişinin cihazı). Nedeni kesinleşmedi; kayıt "tarayıcı sorunu" etiketiyle, düzeltme planlanmadan kapatıldı [11].
- iOS 26'da ağır bir three.js uygulaması büyük modeller arasında geçerken çöktü. Günlükte 2048 MB sınır ve çökmeden önce yaklaşık 1,48 GB kullanım görünüyor [12]. Bu tek kişinin tek cihazıdır, genel sınır değildir.
- Ağır dokulu sayfalar bellek baskısında uyarısız kapanıp yeniden yükleniyor; bazen sonsuz döngüye giriyor [13].

## 2. Neden işe yarıyor

- **Sıkıştırılmış doku (KTX2):** Khronos örneğinde bir modelin ekran belleği 96 MB'tan 21 MB'a indi [14]. three.js bu biçimi iki çizicide de okur [15]. Hesabımız [Y]: 2048×2048 doku açık hâlde yaklaşık 22 MB, ASTC ile yaklaşık 5,6 MB tutar.
- **Üç müzik katmanı:** Bellekteki ses, zamanlaması hassas işler içindir ve ileri bir ana kurulabilir [16]. Üç katman aynı ana kurulup sürekli çalar, yalnızca sesleri açılıp kısılır [Y]. Ses belleğe açılmış 32 bit olarak girer; 45 saniyeden kısa parçalar önerilir [17]. Hesap [Y]: 40 sn stereo 48 kHz yaklaşık 15 MB, üç katman 46 MB.
- **24 ses:** Ses düğümleri ucuzdur ve belgede üst sınır yazmaz [16]. Bu, iPhone'da 24 sesin takılmayacağını kanıtlamaz.
- **Ses kilidi:** Ses, dokunma anında oluşturulmalı veya `resume()` ile açılmalıdır [18].
- **Sessiz anahtar:** WebKit mühendisine göre web sesi varsayılan olarak "ambient" sayılır ve sessizde susar; iOS 17'den beri `navigator.audioSession.type = "playback"` bunu önler [19]. Bu tür, başka uygulamanın müziğini durdurabilir [20].
- **1,5 saniyede devam [Y]:** Sayfa ve modeller yeniden yüklenmez; yalnızca konumlar ve durumlar bellekteki kayıt noktasına döner.
- **Yayın:** GitHub Pages siteyi `ad.github.io/depo` adresinde açar. Site sınırı 1 GB, aylık trafik esnek 100 GB [21][22]. 80 MB'lık oyun (5. kuralın üst sınırı) ayda yaklaşık 1.250 tam indirme demektir [Y].

## 3. Nerede aksıyor

- **Kayıt silinmesi:** Safari, siteyle 7 gün etkileşim olmazsa localStorage ve IndexedDB'yi siler. Ana ekrana eklenen web uygulaması bundan muaftır, ama verisi Safari'den ayrıdır [23]. Yani Safari'deki kayıt ana ekran sürümüne geçmez [Y]. `storage.persist()` isteğini Safari sormadan kabul veya reddeder [24].
- **Kare hızı:** Düşük Güç Modu web sayfasını 30 kareye indirir; bu bilinçli bir karardır. Isınma da hızı düşürür [25].
- **Yatay kilit yok:** Safari ekran yönü kilidini desteklemez [26].
- **Test boşluğu:** Playwright'ın WebKit'i gerçek Safari değildir [27]. Bellek, ısınma, ses kilidi ve dokunma hissi bulutta doğrulanamaz.
- **Açık depo:** Ücretsiz GitHub hesabında Pages yalnızca herkese açık depoda çalışır [28]. Depomuz 25 Aralık 2026'da zaten herkese açık ve Pages açık; kod ve hikâyenin sonu herkese görünür. Kullanıcıya hatırlatılmalı.

### Meshy [K]

- API için **en az Pro** gerekir: aylık 20 $, 1.000 kredi. Aylık kredi devretmez. Şu an yıllık ödemede ilk yıl %40 indirim var. Ücretli paketlerde ticari kullanım serbest [29][30][31].
- GLB verir. İskelet yalnızca iki ayaklı insansı veya dört ayaklı içindir; T veya A duruşu ister. Yürüme ve koşma iskeletle birlikte gelir. İskelet kurulamazsa kredi iade edilir [32].
- Pro'da dosyalar 3 gün sonra silinir [30].

| API işi [29] | Kredi |
| --- | --- |
| Dokulu model, 2K-4K doku (Meshy 7.5 / t3-preview / ucuz modeller) | 30 / 20 / 15 |
| İskelet / ön denetim | 5 / 1 |
| Hazır animasyon, tanesi | 3 |
| Yazıdan hareket (hızlı / iyi) | 3 / 10 |

**Kaba tahmin [Y]:** Çınar 10 animasyonla 65; üç dev altışar animasyonla 159; dördünün birer yeniden denemesi 120; 30 eşya 450; dört iskelet denetimi 4. **Toplam yaklaşık 798 kredi**, yani bir aylık Pro. Yeniden denemede iskelet ve animasyon, eşyada yeniden deneme ve üçgen azaltma (işlem başına 5 kredi [29]) bu hesapta yok. Üretimden önce kesin hesap ve onay gerekir.

## 4. Bizim kurallarımız

Bütün sayılar **bizim önerimizdir**; gri kutuda iPhone'da ölçülüp düzeltilir.

1. **Sürüm sabit:** three.js 0.188.0, WebGL 2. Aşama ortasında motor sürümü değişmez. Gri kutu ayarları kısıldıktan sonra da 30 karenin altındaysa motor kararı yeniden açılır.
2. **Kare hızı:** Hedef 60, taban 30. Oyun hesabı ekrandan bağımsız, saniyede 60 sabit adım. Çözünürlük çarpanı 1,5 ile başlar, en fazla 2; 3 saniye boyunca 50 karenin altı görülürse bir kademe düşer.
3. **Sahne bütçesi:** Ekranda en fazla 150.000 üçgen, 100 çizim çağrısı, 1 gölgeli ışık. Çınar 15.000, dev 20.000 üçgen.
4. **Bellek:** Sıkıştırılmış dokular bölüm başına en fazla 150 MB, açılmış sesler 80 MB. Dokular KTX2; eşyada en fazla 1024, karakterde 2048 piksel. Aynı anda tek bölüm bellekte.
5. **İndirme:** İlk bölüm en fazla 15 MB, bütün oyun 80 MB.
6. **Müzik:** 3 katman, eşit uzunlukta, en fazla 40 saniyelik döngü. Hepsi aynı `start(şimdi + 0,1 sn)` ile başlar; geçiş yalnızca ses düzeyiyle yapılır, süreleri 7. rapordadır (kural 2, 3 ve 8).
7. **Ses:** İlk dokunuşta ses açılır ve tür "playback" yapılır. Aynı anda en fazla 24 ses; sınırda en düşük öncelikli susar. Çan, düşman, Çınar ve 3 müzik katmanı bu sınır yüzünden kesilmez (müziğin bilerek susması 7. rapordadır). Telefon araması veya kilitten dönünce ilk dokunuşta ses yeniden açılır.
8. **Ses kapalıyken de oynanır:** Çanın yönü ve düşmanın uyarısı her zaman bir de görsel işaret taşır.
9. **Ölüm:** Kontrol en geç 1,5 saniyede geri gelir: 0,5 kararma, 0,1 sıfırlama, 0,5 açılma, 0,4 pay. Bu sırada 0 dosya indirilir.
10. **Kayıt:** Her kayıt noktasında 2 KB'tan küçük kayıt, 2 kopya hâlinde localStorage'a yazılır ve `persist()` istenir. Yedek olarak 5 bölümün her biri ayrı bağlantıyla açılabilir.
11. **Ekran:** Telefon dik tutulursa oyun durur ve yazısız "çevir" işareti çıkar. Tuşlar en az 56 nokta, kenardan en az 24 nokta içeride.
12. **Meshy:** Önce yalnızca Çınar (en fazla 66 kredi, denetim dahil). Her karaktere iskelet kurmadan önce 1 kredilik iskelet denetimi; eşyaya gerekmez. GLB aynı gün depoya iner; anahtar oyuna ve depoya girmez.

**Yayın yolu [Y]:** Depo, GitHub Actions ile derlenip Pages'e gönderilir. Bağlantı aynı kalır, ekranın köşesinde sürüm numarası görünür. Depo gizli kalacaksa ücretli GitHub veya başka bir barındırma seçilir.

## 5. Emin olunamayanlar

**Yalnızca kullanıcının iPhone'unda ölçülür:** gerçek kare hızı; 15 dakikada ısınma; sekmenin kapandığı bellek; 3 katman ve 24 sesin takılması; sessiz anahtarda ses; ses gecikmesi; dokunma hissi; Safari'nin kenar kaydırmasının tuşlarla çakışması; 1,5 saniyelik dönüş. iPhone modeli ve iOS sürümü de bilinmiyor.

**Kaynakta belirsiz veya çelişen:**
- Apple'ın sekme başına resmî bellek sınırını bulamadık. "Android 4-16 kat fazlasını kaldırır" sözü bir geliştiricinindir; WebKit mühendisi örnek istemiş, doğrulamamıştır [13].
- `audioSession` uyumluluk verisinde Safari 16.4, mühendis yorumunda iOS 17 yazıyor [19][33].
- Düşük Güç Modu açıklaması 2020 tarihli; iOS 27 için ayrıca doğrulanmadı.
- WebKit'in 7 gün sayfası en son 2023'te güncellenmiş görünüyor. MDN bunu "Safari kullanılan 7 gün" diye anlatıyor [24].
- Meshy kitaplığında kenara tutunma, itme veya çan çalma hareketinin olup olmadığına bakılmadı. Devlerin alışılmadık oranlarında iskeletin tutacağı da belirsiz.
- iPhone Safari'de tam ekran desteği doğrulanmadı.

**Araştırmanın eksikleri:** Dokunmatik kontrol için kaynak okunmadı, 11. kural tamamen öneridir. Unity karşılaştırılmadı. Yapımcı söyleşisi yerine motor ve tarayıcı geliştiricilerinin kendi sözleri kullanıldı. Uzun sayfaların bir kısmı araç özetiyle okundu; üç Safari sürüm notu ve sürüm listeleri satır satır taranmadı.

## 6. Kaynaklar

**Açılıp okunanlar**

1. [three.js sürümleri](https://github.com/mrdoob/three.js/releases), [npm kaydı](https://registry.npmjs.org/three/latest)
2. [three.js WebGPURenderer kılavuzu](https://raw.githubusercontent.com/mrdoob/three.js/dev/manual/pages/webgpurenderer.html)
3. [PlayCanvas sürümleri](https://github.com/playcanvas/engine/releases)
4. [PlayCanvas tanıtımı](https://raw.githubusercontent.com/playcanvas/engine/main/README.md)
5. [Babylon.js sürümleri](https://github.com/BabylonJS/Babylon.js/releases), [tanıtımı](https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/readme.md)
6. [Godot web çıktısı](https://raw.githubusercontent.com/godotengine/godot-docs/master/tutorials/export/exporting_for_web.rst), [sürümleri](https://github.com/godotengine/godot/releases)
7. [Godot çizicileri](https://raw.githubusercontent.com/godotengine/godot-docs/master/tutorials/rendering/renderers.rst)
8. [Apple: Safari sürüm listesi](https://developer.apple.com/tutorials/data/documentation/safari-release-notes.json)
9. [Apple: Safari 26 notları](https://developer.apple.com/tutorials/data/documentation/safari-release-notes/safari-26-release-notes.json), [WebGPU uyumluluk verisi](https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/GPU.json)
10. [Apple: Safari 27.3 notları](https://developer.apple.com/tutorials/data/documentation/safari-release-notes/safari-27_3-release-notes.json)
11. [three.js kaydı 35069](https://github.com/mrdoob/three.js/issues/35069)
12. [three.js forumu: iOS 26 bellek çökmesi](https://discourse.threejs.org/t/memory-limit-crash-on-ios-26/86978)
13. [WebKit 300782: bellek ve yeniden yükleme](https://bugs.webkit.org/show_bug.cgi?id=300782)
14. [Khronos KTX rehberi](https://raw.githubusercontent.com/KhronosGroup/3D-Formats-Guidelines/main/KTXArtistGuide.md)
15. [three.js KTX2Loader](https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/jsm/loaders/KTX2Loader.js)
16. [MDN AudioBufferSourceNode](https://raw.githubusercontent.com/mdn/content/main/files/en-us/web/api/audiobuffersourcenode/index.md)
17. [MDN AudioBuffer](https://raw.githubusercontent.com/mdn/content/main/files/en-us/web/api/audiobuffer/index.md)
18. [MDN Web Audio önerileri](https://raw.githubusercontent.com/mdn/content/main/files/en-us/web/api/web_audio_api/best_practices/index.md)
19. [WebKit 237322: sessiz anahtar, mühendis yanıtı](https://bugs.webkit.org/show_bug.cgi?id=237322)
20. [W3C Audio Session açıklaması](https://raw.githubusercontent.com/w3c/audio-session/main/explainer.md)
21. [GitHub Pages sınırları](https://raw.githubusercontent.com/github/docs/main/content/pages/getting-started-with-github-pages/github-pages-limits.md)
22. [GitHub Pages nedir](https://raw.githubusercontent.com/github/docs/main/content/pages/getting-started-with-github-pages/what-is-github-pages.md)
23. [WebKit: izleme önleme ve 7 gün kuralı](https://webkit.org/tracking-prevention/)
24. [MDN: depolama ve silme](https://raw.githubusercontent.com/mdn/content/main/files/en-us/web/api/storage_api/storage_quotas_and_eviction_criteria/index.md)
25. [WebKit 215745: Düşük Güç Modu, mühendis yanıtı](https://bugs.webkit.org/show_bug.cgi?id=215745)
26. [Uyumluluk verisi: ScreenOrientation](https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/ScreenOrientation.json)
27. [Playwright tarayıcıları](https://raw.githubusercontent.com/microsoft/playwright/main/docs/src/browsers.md)
28. [GitHub Pages paket koşulu](https://raw.githubusercontent.com/github/docs/main/data/reusables/gated-features/pages.md)
29. [Meshy API kredileri](https://docs.meshy.ai/en/api/pricing)
30. [Meshy paketleri](https://www.meshy.ai/pricing)
31. [Meshy lisans ve krediler](https://docs.meshy.ai/en/webapp/pricing)
32. [Meshy iskelet API'si](https://docs.meshy.ai/en/api/v2/rigging)
33. [Uyumluluk verisi: AudioSession](https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/AudioSession.json)

**Açılamayan veya açılmayanlar (bilgi alınmadı)**

- [WebKit WWDC25 yazısı](https://webkit.org/blog/16993/news-from-wwdc25-web-technology-coming-this-fall-in-safari-26-beta/): `WebFetch` ağ izni vermedi; 9 sayfalık Firecrawl sınırı yüzünden ikinci yol denenmedi.
- [three.js forumu: R184 ve iPhone](https://discourse.threejs.org/t/r184-and-i-phone/91051) ve [Unity web belleği](https://docs.unity3d.com/Manual/webgl-memory.html): yalnızca arama sonucunda görüldü, açılmadı.
