# 1. Hareket: Küçük, kırılgan ama söz dinleyen beden

Görev: Küçük ve kırılgan ama söz dinleyen bir beden nasıl hissettirilir?
Bağlantı: Çınar'ın hareket sayıları.
Tarih: 17 Aralık 2026. Açılan sayfa: 12 (9'u okundu, 3'ü açılamadı).

## 1) Nasıl yapılmış

- **Yalnızca sen basınca olur.** Tarsier ekibinin geliştirici yazısına göre ilke şu: Six bir şeye yalnızca oyuncu tutma tuşunu basılı tuttuğu sürece tutunur. Krank çarkı da yalnızca oyuncu çubuğu çevirirse döner. Ara sahne ve oyuncunun elinden kontrolü alan uzun animasyon neredeyse hiç yok. Olan birkaç tanesi seyrek olduğu için daha çok etkiliyor. (Bandai Namco, "Controls")
- **Ağırlıktan çevikliğe dönüş.** Aynı yazıya göre başta odak eşyaların büyüklüğü ve ağırlığıydı; onları taşımak yavaş ve zahmetliydi. Ekip "yavaş ve zahmetli eğlenceli değil" deyip Six'in çevikliğini ve zarafetini öne çıkardı. Büyüklük duygusunu ağırlık değil, dünyanın oranı veriyor.
- **Duruma göre değişen beden.** Six çok yüksekte veya cam kırıklarının üstünde parmak ucunda yürür. Ters kinematik (IK) ile eşyanın yüksekliğine, biçimine ve ağırlığına göre farklı tutar. (Aynı kaynak)
- **Gizli yardımcılar.** Anlatı tasarımcısı Dave Mervik'e göre 3B hareket ilk hâlinde çok daha zordu. Programcılar iki yardımcı ekledi. *Jump Alignment* zıplarken yönü hafifçe hedefe (platform, kapı kolu, lamba) çevirir. *Beam Alignment* ince kirişte oyuncu kabaca kiriş yönüne basarsa Six'i üstte tutar; çok saparsa düşer. (Game Developer)
- **Alana göre yetenek takımı.** İkinci oyunun tasarımcısı Matthew Compher göğüs boyu bataklığı örnek veriyor. Bataklık alanına girince karakterin yürüme ve bekleme animasyonu "yürüyerek suda ilerleme" ile değişiyor, zıplama kapanıyor ve hız sınırlanıyor. Aynı animasyon sonra bel boyu su ve kalın kül için de, farklı hızlarla kullanılmış. (Unreal Engine söyleşisi)
- **Tutunma için tuş basılı tutulur.** Tırmanmak ve zıplayıp kenara tutunmak için iki tuş basılı tutulur; tutulmazsa Six kenara beliyle çarpıp düşer. (EGM)

## 2) Neden işe yarıyor

- Kaynağın söylediği: Kontrol "elle tutulur" olunca oyuncu karaktere bağlı kalır. Dünya fiziksel, Six onun içinde gerçek bir çocuk gibi hissedilir. (Bandai Namco)
- Kaynağın söylediği: Celeste'nin yapımcısı Maddy Thorson, zıplamadan sonra kısa ek süre (*coyote time*), yere inmeden önce basılan zıplamayı saklama (*jump buffering*), köşeye çarpınca yana kaydırma gibi hileleri anlatıyor. Bunların hepsi süreyi ve konumu oyuncu lehine biraz genişletir; zor oyun bu sayede "başarmanı isteyen" bir oyun gibi hissedilir. (Maddy Makes Games)
- Benim yorumum: Kırılganlık hissi bedenin zayıf olmasından değil, dünyanın tehlikeli olmasından gelmeli. Beden söz dinledikçe her ölüm "dünya beni yendi" diye algılanıyor, "tuş beni yendi" diye değil.

## 3) Nerede aksıyor

- **Derinlik.** Kamera biraz sallanıyor ve tam yandan bakmıyor. Bu yüzden ince kirişte "ileri" artık tam sağ değil, Six kendi kendine kayıyor. Mesafesi yeten zıplayışlar, derinlik yüzünden başka hizada görünen platforma çarpıp düşüyor. (EGM) Game Developer yazarına göre oyuncuların sinirlendiği anların kökü 3B hareket, özellikle ince kirişler; tek düzleme kilitlemek bunu önlerdi. Mervik ise keşfe izin vermemenin "kaçırılmış fırsat" olacağını söylüyor. (Game Developer; denetimde düzeltildi: "en çok şikâyet" ve "Mervik kabul ediyor" kaynakta yok.)
- **Tutunma tutarsız.** Bazen tuşa basılsa da Six tutunmuyor, bazen yarı mesafe zıplayıp düşüyor. Yorumcu ölümlerinin bir kısmını bulmacaya değil "isabetsiz kontrole" bağlıyor. (Twinfinite) EGM yorumcusu tek başarısızlık sebebinin kontrol ve kamera olduğunu söylüyor.
- **Üç tuş birden.** Koş, zıpla ve tut ayrı tuşlarda; çoğu engelde üçüne aynı anda basmak gerekiyor. (EGM)
- **Üçüncü oyunda kural belirsiz.** Bazı kenarlar tutma tuşu istiyor, bazıları istemiyor; istemeyenler tuşa basınca reddediyor. Diz boyu bir kenara beş denemede çıkılabiliyor. Koşma açma-kapama tuşu açıldı mı belli değil; kovalamacada bu bir iki saniye kaybettiriyor. (Stevivor)
- **Dokunmatik.** Serinin telefon oyunu Very Little Nightmares'ta "dokunduğun yere yürü" kontrolü ve yol bulma hantal bulunmuş. Çok karanlık sahneler parlak ortamda oynanınca sorun çıkarıyor. (148Apps)

## 4) Bizim kurallarımız (öneri)

Aşağıdaki sayıların hepsi benim önerimdir. Kaynaklarda Tarsier'in kendi sayıları yok. Ölçü birimi "Çınar boyu" (Ç), saniye (sn) ve 60 kare/sn'de kare sayısıdır. Hepsi iPhone'da denenip ayarlanmalı.

1. **Kıvrak başlar, hızlı durur.** Yürüme 1,5 Ç/sn, koşma 3 Ç/sn, eğilerek ilerleme 0,8 Ç/sn. Durmadan tam hıza çıkma en fazla 0,15 sn; bırakınca durma en fazla 0,10 sn. Koşma ayrı tuş olmaz: sanal çubuk %70'ten fazla itilince koşar. (Tarsier'in "çeviklik" kararı ve LN3'teki görünmeyen koşma tuşu şikâyeti)
2. **Bağışlayıcı zıplama.** Kenardan çıktıktan sonra 0,10 sn (6 kare) içinde basılan zıplama geçerli. Yere inmeden önceki 0,12 sn (7 kare) içinde basılan zıplama saklanıp iniş karesinde yapılır. Dokunmatikteki gecikme yüzünden buffer coyote'dan biraz uzun tutulur. (Celeste ilkesi; sayılar önerimdir)
3. **Derinlik ölümü yok.** Düşerek ölünebilecek her kiriş, kenar ve zıplama hattında derinlik ekseni kilitli olur; oyuncunun derinlikteki sapması 0. Zıplarken hedefe olan yatay mesafe 0,3 Ç'den kısaysa yön hedefe çevrilir. Ölçüt: testte derinlik hatasından gelen düşme sayısı 0. (Jump/Beam Alignment; EGM şikâyeti)
4. **Tek ve tutarlı tutunma kuralı.** Tutunulabilir her kenar aynı çalışır: zıplama sırasında el kenara 0,25 Ç'den yakın gelirse otomatik tutunur. Tutunulabilir kenarların %100'ü aynı görsel işareti taşır (örneğin ıslak tahta kenarı). Basılı tutma yalnızca itme-çekme ve taşımada kalır; ilke "yalnızca sen tutarken tutar". (Twinfinite ve Stevivor şikâyetleri, Tarsier'in elle tutulurluk ilkesi)
5. **En fazla 2 parmak, en fazla 3 düğme.** Sol başparmak sanal çubuk; sağda en fazla 3 düğme: zıpla, tut, çan. Hiçbir hareket aynı anda 2'den fazla dokunuş istemez. Düğmeler en az 44×44 pt. "Dokunduğun yere yürü" kullanılmaz. (EGM "üç tuş", 148Apps; 44 pt Apple'ın bilinen dokunma alanı önerisi, bu araştırmada sayfasını açmadım)
6. **Ağırlık hız ile anlatılır, süre ile değil.** İtme-çekmede hafif eşya hızı %70'e, ağır eşya %40'a düşer. İtmeye başlamadan 0,3 sn'lik bir "yüklenme" duruşu olur. Hiçbir itme işi 6 sn'yi geçmez. (Tarsier: "yavaş ve zahmetli eğlenceli değil")
7. **Çamur ve su birer yetenek takımı.** Diz boyu çamurda hız %60, zıplama yüksekliği %50. Bel boyu suda ve derin çamurda zıplama kapalı, hız %40. Aynı "bata çıka yürüme" animasyonu farklı hızlarla yeniden kullanılır. (Compher'in bataklık örneği; Derindeki Köy'ün çamur ve suyuna doğrudan uyar)
8. **Bağlama göre en az 4 beden duruşu.** Çamurda bata çıka, suda yürüme, 3 Ç'den yüksek dar yerde parmak ucu, alçak tavanda eğilme. Kontrolün oyuncudan alındığı an oyun boyunca en fazla 5 kez, her biri en fazla 3 sn. (Tarsier'in bağlam animasyonları ve "seyrek ama etkili" kontrol kaybı)

## 5) Emin olunamayanlar

- Tarsier'in hız, ivme, zıplama yüksekliği, hizalama açısı gibi sayıları hiçbir kaynakta yok. Yukarıdaki bütün sayılar önerimdir.
- Celeste'nin coyote ve buffer süreleri yapımcının yazısında sayıyla verilmiyor. Arama özetlerinde 5 ve 10 kare gibi birbiriyle çelişen sayılar gördüm ama dayandığım bir sayfa yok.
- Bandai Namco'daki "Controls" yazısının yazar adı sayfada görünmüyor. Arama özeti bir isim verdi ama sayfada doğrulayamadım.
- Edge dergisinin Little Nightmares 2 ön incelemesi (pressreader) ücretli duvar yüzünden açılmadı. Arama özetine göre tırmanmayı "ağırlıklı ve momentumlu" buluyor; bunu rapora dayanak yapmadım.
- TouchArcade forumu (ilk oyunun iPhone uyarlamasının dokunmatik kontrolleri) 503 hatası verdi. Maddy Thorson'ın eski Medium yazısı 404 verdi; aynı yazıyı kendi sitesinden okudum.
- İkinci oyunda tutunmanın basılı tutmayla sürüp sürmediğini ve tuş düzeninin değişip değişmediğini açıp okuduğum bir kaynakta görmedim.
- Very Little Nightmares'ı Tarsier yapmamış olabilir (sayfa etiketinde başka stüdyo adı var). Yalnızca dokunmatik dersi için kullandım.
- 5. kuraldaki 44×44 pt düğme boyu Apple'ın bilinen önerisidir ama bu araştırmada Apple'ın sayfasını açmadım; 12. görevde doğrulanmalı.
- Açılan sayfalarda bana yönelik bir komut görmedim.

## 6) Kaynaklar

1. Tarsier ekibinin geliştirici yazısı (yapımcının kendi sözü): https://en.bandainamcoent.eu/news/controls
2. Dave Mervik söyleşisi, Jump/Beam Alignment (yapımcı sözü): https://www.gamedeveloper.com/design/crafting-the-bizarre-off-kilter-gameworld-of-i-little-nightmares-i-
3. Matthew Compher ve ekip, Unreal Engine söyleşisi (yapımcı sözü): https://www.unrealengine.com/en-US/developer-interviews/how-little-nightmares-ii-plumbs-the-depths-of-adolescent-angst
4. Maddy Thorson, "Celeste & Forgiveness" (yapımcı sözü, başka oyun): https://maddymakesgames.com/articles/celeste_and_forgiveness/
5. EGM incelemesi: https://egmnow.com/little-nightmares-review/
6. Twinfinite incelemesi: https://twinfinite.net/reviews/little-nightmares-review/
7. Stevivor, Little Nightmares 3 incelemesi: https://stevivor.com/reviews/little-nightmares-3-review-a-snoozefest/
8. 148Apps, Very Little Nightmares incelemesi: https://www.148apps.com/reviews/very-little-nightmares-review
9. Game Informer, Mervik söyleşisi (fizik ve LittleBigPlanet bağı, az kullanıldı): https://www.gameinformer.com/b/features/archive/2017/05/30/little-nightmares-afterwords.aspx
