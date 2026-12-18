# Kararlar

Durum: taslak (18 Aralık 2026). Dayanak: `docs/arastirma/12-teknik.md`, `docs/arastirma/00-ozet.md` (Ö97–Ö106).
Her kararın yanında neden seçildiği ve neyle değiştirilebileceği yazılı.

| No | Konu | Karar | Neden | Ne zaman yeniden bakılır |
| --- | --- | --- | --- | --- |
| K1 | 3D motor | **three.js**, sürümü sabitlenmiş, depoya konmuş kopya (MIT lisansı, `docs/LISANS.md`'ye yazılacak) | iPhone Safari'de en geniş kullanım, küçük boyut, hem WebGL hem WebGPU çizicisi var (12). Babylon.js daha ağır; PlayCanvas düzenleyicisi bilgisayar istiyor. | Gri kutuda kare hızı 30'un altına inerse |
| K2 | Çizici | Başlangıçta `WebGLRenderer`. Gri kutuda aynı sahne iki çiziciyle kullanıcının iPhone'unda 60 sn ölçülür; %10'dan hızlı olan seçilir (Ö97) | WebGPU için iOS 26 gerekiyor; kullanıcının sürümü bilinmiyor. `EffectComposer` yeni çizicide çalışmıyor (12). | 3. aşama sonunda |
| K3 | Dil ve yapı | Düz JavaScript, ES modülleri, import map; **derleme adımı yok** | Kullanıcının bilgisayarı yok; dosyalar olduğu gibi yayınlanır. Hata ayıklama ve bot testi kolay. | Dosya sayısı yükleme süresini 3 sn'nin üstüne çıkarırsa tek dosyaya paketlenir |
| K4 | Fizik ve çarpışma | Kendi basit 2.5D çarpışmamız: kutular, kenarlar, derinlik hatları; sabit 60 Hz adım | Kural sayıları (Ö1–Ö12) birebir uygulanır; her denemede aynı sonuç (Ö57), bot testi için şart. Fizik motoru gereksiz boyut ve rastgelelik getirir. | — |
| K5 | Ses | Web Audio API. Sesler kodla üretilir ya da CC0 lisanslı olur (PLAN). İlk dokunuşta başlar, `navigator.audioSession.type = "playback"` (Ö102) | Sessiz düğmesinde çan duyulsun. | "playback" kullanıcının müziğini kesiyorsa 3. aşamada sorulur |
| K6 | Modeller | Meshy API → GLB. Doku KTX2, ağ meshopt sıkıştırması. Karakter ≤ 20.000 üçgen, doku ≤ 1024² (Ö100) | Bellek dolunca Safari sayfayı uyarısız kapatıyor (12). | Bütçe aşılırsa |
| K7 | Animasyon | Meshy iskeleti ve hazır hareketleri; olmayanlar (tırmanma, itme, çan çalma) kodla, kemik döndürerek | Meshy'nin hareket kütüphanesi bu hareketlerin hepsini kapsamıyor olabilir (Ö: soru 12). | 4. aşamada Çınar üretilince |
| K8 | Kayıt | `localStorage`; her kayıt noktasında 1 sn içinde yazılır (Ö101) | Basit, iPhone'da güvenilir. | — |
| K9 | Yayın | **GitHub Pages**, depo açık olduğu için ücretsiz. Bağlantı: `https://ksenyuzlu-netizen.github.io/Derindeki-k-y/` | Kullanıcı yalnız bir bağlantı açar; ek hesap yok. | Kullanıcının onayına bağlı (bkz. not) |
| K10 | Test | Playwright ile Chromium'da yatay iPhone boyutunda (844×390) açma, bot, rastgele tuş, kayıt, ses kaydı, konsol denetimi (PLAN). WebKit kurulabilirse o da. | Bu ortamda yüklü olan Chromium. Kare hızı, ısınma ve kontrol hissi yalnız gerçek iPhone'da ölçülür (CLAUDE.md). | — |
| K11 | Kare hızı göstergesi | Ekranın sol üst köşesine üç parmakla dokununca açılıp kapanır | Oyunda yazı yok; gösterge yalnız deneme için. | — |
| K12 | Birimler | 1 Ç = 1,1 m | Hareket (Ç) ve ses (m) sayıları bağlansın (Ö: soru 15). | Gri kutuda Çınar'ın ekran boyu %10–14'e oturmazsa |
| K13 | Ekran yönü | Yatay. Dik tutulunca oyun durur, yazısız "yan çevir" çizimi (Ö103) | Safari'de yön kilidi çalışmıyor (12). | — |

## Klasör yapısı (3. aşamada kurulacak)

```
index.html          Giriş: dokunma ekranı, tuval, import map
oyun/               Oyun kodu (çekirdek, kontrol, kamera, düşman, ses, kayıt)
bolumler/           Bölüm verileri (odalar, kayıt noktaları, düşman rotaları)
varliklar/          Modeller (GLB), dokular (KTX2), sesler
ucuncu/             three.js ve çözücülerin sabit kopyaları
test/               Playwright testleri
docs/               Belgeler
```

## Yayın notu

GitHub Pages'i açmak deponun ayarını değiştirir ve oyunu herkese açık bir bağlantıda yayınlar. Bu yüzden kullanıcının onayı istenir. Yayın, o oturumun geliştirme dalından yapılır; başka dala gönderme gerekirse ayrıca izin istenir.

## Özgünlük denetimi (18 Aralık 2026)

Denetçi kopya bulmadı; öğeler birleşince tanınan düşmanları andıran yerleri işaretledi. Hepsi belgelerde düzeltildi, kurallar `docs/TASARIM.md` 12. bölümde.

| No | Bulgu | Yakınlık | Sonuç |
| --- | --- | --- | --- |
| 1 | Camdaki gölge parmaklarıyla yokluyor (LN1 temizlikçi) | Yüksek | Düzeltildi: kısa sık adım, kolunda kumaş çilesi, el yordamı yok |
| 2 | SAHNELER'de Terzi'nin tuttuğu yelek kırmızı kalmış (Inside) | Yüksek | Düzeltildi: çam yeşili |
| 3 | Terzi kör + uzun parmak + dokunarak bulma (LN1 temizlikçi) | Orta | Düzeltildi: kör gibi oynanmaz; gözü işinde, Çınar'a bakmaz; titreşim kuralı aynı |
| 4 | Terzi'nin başlığı ve uzun önlüğü (LN2 uzun ince adam) | Orta | Düzeltildi: başlık yok, iğneli topuz, kısa önlük, düzensiz omuz |
| 5 | Dikişçi düşman (LN3 eki, kuklacı) | Orta | Düzeltildi: kukla, manken, makara odası yok. Kullanıcı onayıyla Terzi, Urgancı (ip büken) oldu (18 Aralık 2026) |
| 6 | Değirmenci: sarılı baş, göz yarığı, beyaz un (LN1 aşçılar, LN2 torba) | Orta | Düzeltildi: yemeni, kısık göz, ıslak gri hamur |
| 7 | Bekçi: gece, fener, kırsal (LN2 avcı) | Orta | Düzeltildi: fener sopanın ucunda asılı, doğrultulmaz; kenarsız börk, köşeli omuz |
| 8 | Konu: kardeşini arayan çocuk, ölen kendisi (Limbo) | Orta | Hikâye onaylı, değişmedi; Limbo işaretleri yasaklandı |
| 9 | Yeşil giysi (LN3 Alone) | Düşük | Düzeltildi: yeleğe koçboynuzu motif şeridi |
| 10–14 | Çanla düşman çekmek, su, uzak ışık, kıyıda biten son, meslek adlı bölümler | Düşük | 12: uzak ışık sallanan fener yapıldı; ötekiler tür ortaklığı, değişiklik yok |
| Ezgi | Re5-Re5-La4-Do5-Re5 | Düşük | Bestelenince kulakla karşılaştırılacak |

