# 12 – Teknik: iPhone bunların ne kadarını kaldırır?

Kaynaklar: Firecrawl ile 14 sayfa açıldı, 13'ü okundu. Apple'ın "design tips" sayfası başka bir sayfaya yönlendi, 44 pt bilgisi orada yoktu; bu bilgi HIG Erişilebilirlik sayfasından okundu. Arama özetinden gelen ama açılmayan bilgiler "Emin olunamayanlar" bölümünde. "Kaynağın söylediği" ile "yorum" ayrı yazıldı.

## 1) Nasıl yapılmış

- **Safari'de grafik:** WebKit ekibine göre Safari 26 ile WebGPU macOS, iOS, iPadOS ve visionOS'a geldi. Ekip WebGPU'nun bu sistemlerde WebGL'in yerini aldığını ve yeni siteler için önerildiğini söylüyor; çünkü Apple'ın Metal'ine daha iyi oturuyor. Three.js, Babylon.js ve PlayCanvas'ın Safari 26'da "iyi çalıştığını" yazıyorlar (WebKit, yapımcının kendi sözü).
- **Three.js:** Kılavuza göre yeni `WebGPURenderer` önce WebGPU'yu dener, olmazsa kendiliğinden WebGL 2'ye geçer. Ama bu çizici "hâlâ deneysel". Ekip, düz WebGL 2 uygulamaları için eski `WebGLRenderer`'ı önermeye devam ediyor. Eski özel gölgelendiriciler (`ShaderMaterial`) ve `EffectComposer` yeni çizicide çalışmıyor.
- **Babylon.js:** Forumda bir kullanıcı yeni iOS cihazlarda WebGPU başarımının "oldukça iyi" olduğunu, Android'de ise cihazdan cihaza çok değiştiğini yazıyor. Babylon'un kurucusu Deltakosh kısaca "iOS'ta iyi çalışıyor" diyor. Başka bir kullanıcı WebGL 2'yi yedek tutmayı öneriyor. Bir oyun geliştiricisi oyununun pili hızlı bitirdiğini söylüyor.
- **PlayCanvas:** Resmî rehber düşük güçlü telefonlar için kare başına **100-200 çizim çağrısı** hedefliyor. Cihazın tam piksel oranını kullanmanın kare hızını ciddi düşürebileceğini söylüyor. Her yönlü (omni) ışığın gölgesinin sahneyi 6 kez çizdirdiğini, saydam nesnelerin pikselleri üst üste boyattığını da belirtiyor.
- **Bellek çöküşü:** WebKit hata kaydı 300782'ye göre çok dokulu WebGL sayfaları iOS'ta bellek baskısıyla kapatılıyor. Safari sayfayı hemen yeniden açıyor, sayfa yine aynı belleği istiyor ve sonunda "A problem repeatedly occurred" yazısı çıkıyor. Kapatılmadan önce JavaScript'e hiçbir uyarı gelmiyor, `webglcontextlost` olayı da gelmiyor. Bir geliştirici sınırın fiziksel bellek değil Safari'nin koyduğu bir sınır olduğunu, çözümün dokuları küçültmek ya da azaltmak olduğunu yazıyor. Aynı geliştiriciye göre henüz toplanmamış çöp bellek (garbage) de bu sınıra sayılıyor. WebKit mühendisi Kimmo Kinnunen, Safari'nin Android'e göre "4-16 kat daha az bellekle" çöktüğü bir örnek varsa eklenmesini ya da yeni hata kaydı açılmasını istiyor; bunun bir hata gibi durduğunu söylüyor. Kayıt hâlâ açık (NEW), çözüm yok.
- **Ses:** WebKit hata kaydı 237322'ye göre iPhone sessize alınınca `<audio>` çalıyor ama Web Audio susuyor. Wikipedia bunu döngüde sessiz bir ses dosyası çalarak aşmış. WebKit mühendisi Jean-Yves Avenard, iOS 17'den beri `navigator.audioSession.type = "playback"` yazılırsa sesin susmadığını, varsayılan türün "ambient" olduğunu söylüyor. MDN de `AudioContext`'in varsayılan türünü "ambient" olarak veriyor. Telefon araması gibi kesintiler `statechange` olayıyla yakalanabiliyor.
- **Yatay kilit:** WebKit hata kaydı 257695'te (2023) yön kilidinin (`screen.orientation.lock`) tam ekran ister, iPhone'da HTML tam ekran olmadığı için çalışmaz denmiş. WebKit ekibinden Marcos Caceres bunu doğruluyor.
- **Ana Ekran:** iOS 26'da Ana Ekran'a eklenen her site varsayılan olarak web uygulaması gibi açılıyor (WebKit).
- **Model üretimi (Meshy):** API Pro ya da üstü plan istiyor ve kredilerle ödeniyor. Fiyatlar (istek başına kredi): Görselden ya da yazıdan 3B, `meshy-7.5`, yalnız ağ **20**, 2K dokulu **30**; düşük poligonlu sürüm **+10**; eski `meshy-6-lite` 2K dokulu **15**. İskelet **5** (yürüme ve koşma animasyonu dahil), iskelet uygunluk denetimi **1**, animasyon **eylem başına 3** (bir istekte en fazla 10), yeniden dokulama **10**, yeniden ağ örme (remesh) **5**. İskelet yalnızca insan biçimli (iki ayaklı) ya da dört ayaklı modellere takılabiliyor. Model +Z yönüne bakmalı, en fazla 380.000 üçgen olmalı.
- **Yayın:** GitHub Pages'te yayınlanan site en fazla **1 GB**. Aylık bant genişliği için **100 GB** esnek sınır var. Yükleme 10 dakikayı geçerse zaman aşımına düşüyor. Ücretsiz planda yalnızca açık (public) depolarda çalışıyor.
- **Test:** Playwright'ın hazır cihaz listesi var (ör. `devices['iPhone 13']`). Tarayıcı kimliği, ekran boyutu ve dokunma bu listeden alınıyor. `isMobile` ve `viewport` ayarları cihaz tanımından **sonra** yazılmalı.

## 2) Neden işe yarıyor

- WebGPU Metal'e daha az çeviriyle ulaşıyor (WebKit). Three.js'in yeni çizicisi WebGPU'yu kullanırken WebGL 2'yi yedek tutuyor. Böylece eski iOS sürümleri de dışarıda kalmıyor.
- Az çizim çağrısı ana işlemciyi, düşük piksel oranı ve az gölge ekran kartını rahatlatıyor (PlayCanvas). Telefonun ısınması ve pilin bitmesi de bunlara bağlı.
- `audioSession` ses türünü belirttiği için sessiz düğmesi Web Audio'yu kapatmıyor. Sessiz ses dosyası hilesine ve onun kilit ekranında çıkan medya denetimlerine gerek kalmıyor (WebKit 237322).
- Yorum: Meshy'nin hepsi bir arada akışı (model → düşük poligon → iskelet → hazır animasyon) kullanıcının bilgisayarı olmadığı için uygun. Blender gibi bir araca gerek kalmıyor.
- Yorum: GitHub Pages, depo zaten GitHub'da olduğu için tek bağlantı verir. Kullanıcı bunu iPhone'da açar, başka bir şey kurmaz.

## 3) Nerede aksıyor

- **Bellek sınırı yazılı değil:** Apple hiçbir sayı vermiyor. Çöküş öncesi uyarı da yok. Sayfa sessizce yeniden yükleniyor ve kayıt yoksa oyuncu ilerlemesini kaybediyor (WebKit 300782).
- **Yatay kilit yok:** iPhone Safari'de ekran yan çevrilmeye zorlanamıyor (WebKit 257695). Oyuncu telefonu dik tutarsa oyun bozuk görünür.
- **WebGPU olgunluğu:** Three.js yeni çizicisine "deneysel" diyor. Bazı sahnelerde eski çizicinin daha hızlı olabileceğini kendisi yazıyor. Android'deki başarım farkları forumda dile getiriliyor; iPhone için bağımsız ölçüm bulunamadı.
- **Emülasyon gerçek iPhone değil:** Playwright bilgisayarda çalışır ve telefonun özelliklerini taklit eder. Isınma, bellek kapatması, sessiz düğmesi ve ekran kartı farkı bu testte görünmez.
- **Meshy sınırı:** Terzi gibi insan biçimine uymayan bir düşmana iskelet takılamayabilir. Sistem yalnız iki ayaklı ve dört ayaklıyı tanıyor.

## 4) Bizim kurallarımız (öneri; sayılar bu raporun önerisidir, kullanıcının iPhone'unda denenip ayarlanmalı)

1. **Motor:** three.js. Gri kutuda aynı sahne hem `WebGLRenderer` hem `WebGPURenderer` ile kurulur ve kullanıcının iPhone'unda 60 saniye ölçülür. Ortalama kare hızı en az %10 yüksek olan seçilir; fark %10'dan azsa `WebGLRenderer` seçilir (daha olgun). Özel gölgelendirici gerekirse TSL ile yazılır, böylece iki çizicide de çalışır. **Karar 2. aşamada `docs/KARARLAR.md` içinde verilir.**
   - Gerekçe (yorum): Kod tamamen yazıyla yazılacak, düzenleyici (editör) gerekmiyor. Three.js en hafif ve en çok örneği olan seçenek. Babylon.js daha kapsamlı ama daha ağır. PlayCanvas'ın gücü web düzenleyicisinde ve o düzenleyiciyi iPhone'dan kullanmak zor.
2. **Kare hızı ve çözünürlük:** Hedef 60 fps. Ölçümde 10 saniyelik ortalama 50'nin altına düşerse oyun 30 fps'ye sabitlenir. Çizim çözünürlüğü en fazla `devicePixelRatio = 2` olur (iPhone 3 verir). Kare başına en fazla **150 çizim çağrısı**, gölge atan en fazla **1 ışık** (her yönlü ışık gölgesi yasak), saydam nesne kadrajda en fazla **10** tane olur.
3. **Bellek bütçesi:** Bir bölümde yüklü dokuların toplamı en fazla **128 MB** olur (mipmap'li sıkıştırılmamış 1024×1024 doku yaklaşık 5,6 MB tutar). Karakter dokusu en fazla 1024×1024 olur; 2048 yalnızca tek bir büyük arka plan için kullanılır. Bölüm geçişinde önceki bölümün bütün doku ve modelleri bellekten silinir. Bir bölümün indirme boyutu en fazla **25 MB** olur.
4. **Kayıt, çöküşe karşı:** Her kayıt noktasında ilerleme 1 saniye içinde `localStorage`'a yazılır. Sayfa kendiliğinden yeniden yüklenirse oyuncu en fazla **1 kayıt noktası** geri gider.
5. **Ses kilidi:** Oyun açılışta sessiz bir "dokun" ekranıyla başlar. Bu ekranda yazı yerine çan simgesi olur. İlk dokunuşta `AudioContext` başlatılır ve `navigator.audioSession.type = "playback"` atanır. `statechange` ile kesinti gelirse oyun 0,5 saniye içinde duraklar. Test: sessiz düğmesi açıkken çan sesi duyulmalı.
6. **Yatay ekran:** Kilit olmadığı için ekran dik tutulunca oyun duraklar ve yazısız bir "telefonu yan çevir" çizimi gösterilir. Yan çevrilince 1 saniye içinde kaldığı yerden devam eder.
7. **Dokunma hedefleri:** Apple'ın iOS önerisi 44×44 pt, en küçük sınır 28×28 pt. Oyunda sağdaki en fazla 3 tuşun her biri en az **64×64 pt** olur (oyun sırasında ekrana bakılmadan basılır). Tuşlar arasında en az **24 pt** boşluk bırakılır (Apple çerçevesiz öğeler için yaklaşık 24 pt boşluk öneriyor). Sol çubuk ekranın sol **%40**'ında nereye dokunulursa orada açılır.
8. **Model bütçesi ve kredi:** Karakter en fazla **20.000 üçgen**, eşya en fazla **3.000 üçgen** olur; kadrajda toplam en fazla **300.000 üçgen**. Önerilen akış: önce iskelet uygunluk denetimi (1), sonra görselden 3B + 2K doku + düşük poligon (40), iskelet (5), animasyon (6 eylem × 3 = 18). Bir karakter tek denemede yaklaşık **64 kredi** tutar; 3 deneme payıyla yaklaşık **150 kredi** (yalnızca model üretimi 3 kez tekrarlanırsa: 1 + 3×40 + 5 + 18 = 144; bütün akış 3 kez tekrarlanırsa 192 kredi olur). Meshy iskelet takamazsa (`model_not_riggable`) o işin kredisini geri veriyor. Dört karakter (Çınar, Terzi, Değirmenci, Bekçi) yaklaşık **600 kredi**, 30 eşya (2K dokulu, 30 kredi, 1,5 deneme) yaklaşık **1.350 kredi**. Toplam tahmin yaklaşık **2.000 kredi**. Her üretimden önce bu hesap kullanıcıya gösterilir.
9. **Yayın:** GitHub Pages ve GitHub Actions ile yayınlanır. Bütün oyun en fazla **200 MB** olur (1 GB sınırının beşte biri). 100 GB'lık aylık sınır, 50 MB'lık tam bir indirmeyle yaklaşık 2.000 oynanış eder.
10. **Test:** Her değişiklikte Playwright, WebKit ile ve iPhone yatay ekranında oyunu açar. Konsolda 1 hata bile varsa test başarısız sayılır. Ekran görüntüsü alınır. Kare hızı, ısınma ve ses için her aşama sonunda kullanıcıdan en fazla **3 maddelik** iPhone denemesi istenir.

## 5) Emin olunamayanlar

- iOS Safari'nin bellek sınırı için resmî bir sayı bulunamadı. 128 MB ve 25 MB tamamen öneridir.
- Yatay kilit kaynağı 2023 tarihli. iOS 26'da iPhone'a HTML tam ekran gelip gelmediği doğrulanmadı. Ana Ekran'dan açılan web uygulamasında yön kilidinin (manifest `orientation`) çalışıp çalışmadığı okunmadı.
- Kullanıcının iPhone modeli ve iOS sürümü bilinmiyor. WebGPU için iOS 26 gerekiyor (denetimde WebKit'in Safari 26.0 yazısından doğrulandı: WebGPU "Safari 26.0 for iOS" ile geldi; Safari 26.0 iOS 26 ile geliyor). Kullanıcıya sorulmalı.
- Arama özetine göre iOS 26.0.1'de WebGPU'da bir titreme hatası bildirilmiş; sayfa açılmadı.
- Dokunmayı başlatan olayın `touchend` mi `touchstart` mı olduğu ve uygulamadan çıkıp dönünce `AudioContext`'in sessiz kalabildiği yalnızca arama özetlerinde geçti, okunmadı.
- Safari'de 1 CSS pikselinin 1 pt'ye denk geldiği varsayıldı, kaynakla doğrulanmadı.
- Meshy'nin plan ücretleri (dolar) ve aylık kredi miktarı okunmadı; yalnızca kredi fiyatları okundu. Meshy animasyon kitaplığında hangi eylemlerin olduğu (eğilme, tırmanma, itme) okunmadı. Gri kutuda gereken hareketlerin hepsi hazır olmayabilir.
- Babylon.js ve PlayCanvas'ın resmî WebGPU durum sayfaları açılmadı. Babylon için yalnızca forum, PlayCanvas için yalnızca başarım rehberi okundu. PlayCanvas motorunun MIT lisanslı olduğu ve WebGL'e kendiliğinden geçtiği arama özetinden geliyor.
- Deponun açık mı gizli mi olduğu bilinmiyor; GitHub Pages ücretsiz planda yalnızca açık depoda çalışıyor.
- GPU sıkıştırmalı doku (KTX2) ve sıkıştırılmış model (Draco/meshopt) desteği araştırılmadı. Bellek bütçesini büyük ölçüde değiştirebilir.
- Açılan sayfalarda araştırmacıya yönelik bir komut görülmedi. Firecrawl yanıtlarına eklenen "başka araç kullan" önerileri uygulanmadı.

## 6) Kaynaklar

- WebKit, "WebKit Features in Safari 26.0" (yapımcının kendi sözü): https://webkit.org/blog/17333/webkit-features-in-safari-26-0/
- three.js kılavuzu, WebGPURenderer: https://threejs.org/manual/en/webgpurenderer.html
- PlayCanvas, Genel başarım rehberi: https://developer.playcanvas.com/user-manual/optimization/guidelines/
- Babylon.js forumu, "WebGPU on mobile: is it ready?": https://forum.babylonjs.com/t/webgpu-on-mobile-is-it-ready/63694
- WebKit hata kaydı 300782, bellek baskısında yeniden yükleme döngüsü: https://bugs.webkit.org/show_bug.cgi?id=300782
- WebKit hata kaydı 237322, sessiz düğmesi ve Web Audio: https://bugs.webkit.org/show_bug.cgi?id=237322
- WebKit hata kaydı 257695, yön kilidi: https://bugs.webkit.org/show_bug.cgi?id=257695
- MDN, Audio Session API: https://developer.mozilla.org/en-US/docs/Web/API/Audio_Session_API
- Apple HIG, Erişilebilirlik (44×44 pt): https://developer.apple.com/design/human-interface-guidelines/accessibility
- Meshy API fiyatları: https://docs.meshy.ai/en/api/pricing
- Meshy Rigging API: https://docs.meshy.ai/en/api/v2/rigging
- GitHub Pages sınırları: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
- Playwright, Emulation: https://playwright.dev/docs/emulation
