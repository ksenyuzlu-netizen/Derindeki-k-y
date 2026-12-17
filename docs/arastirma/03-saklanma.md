# 3. Saklanma: düşman neyi, ne kadar sürede fark eder?

Durum: araştırma raporu (17 Aralık 2026). Bağlantımız: Terzi (titreşim), Değirmenci (duyma), Bekçi (fener ışığı).

## 1. Nasıl yapılmış

**Little Nightmares (LN):**
- Masa ve eşya altına çömelip saklanılır; koşarak gelince altına kayılır. Saklanma kalıcı güvenlik vermez: Chef masaların altına bakar, eşyaları tarar, hareketsiz duran oyuncuya hızla yönelir. Mutfakta çok sayıda saklanma yeri ve masa altı rotası vardır, odanın sonunda ise hiç örtü olmayan kısa bir koşu alanı. Kapı kilitlenince Chef kapıya vurur, kapı esner; ardından yeni bulmaca gelir. (Siliconera, 2017 demosu)
- Janitor kördür; uzun kollarıyla oyuncunun yerini bulur (GamesRadar, Mervik). Karanlıkta kolları birden çıkıp el yordamıyla arar (Wccftech). Gıcırdayan döşeme tahtaları ve son anda havalandırmaya kaçış sahnesi en akılda kalanlardandır (PC Gamer).
- Yapımcının sözü: Tarsier, oyunu bilinçli olarak gizlenme, bulmaca-platform ve kovalamaca karışımı yaptı; amaç oyuncunun tek bir modda uzun süre rahatlamamasıydı. Kamera da oyuncu tehlikeye ne kadar yakın olduğunu tam bilmesin diye sınırlı tutuldu. (Mervik, Game Developer)
- LN2: bir bölüm boyunca tek güvenli yer yatakların altıdır. Piyano çalan birinin yanından geçerken müzik durunca donmak gerekir. Işıkta hareket edemeyen mankenler fenerle durdurulur. (GamesRadar LN2 incelemesi)

**Karşılaştırma için iki yapımcı kaynağı:**
- *Mark of the Ninja* (2D yan görünüş, bize en yakın): ışık ve karanlık ikilidir, görünürlük ölçeri yoktur. Karakter gölgedeyse siyah, ışıktaysa renklidir. Sesin ulaşacağı mesafe ekranda yayılan bir halkayla gösterilir. Görüş alanının en ucunda görülen oyuncuya muhafız hızlıca yürür ama tam alarma geçmez. Üç açık farkındalık seviyesi vardır: muhafız ya son görülen yere koşar ya da sesin geldiği yere gidip bakar. Her anlamlı karşılaşmadan önce kayıt noktası vardır. Tasarımcı Anderson'a göre 2D karşılaşma alanının en iyi boyu bir ekran artı her yöne 0,5-0,75 ekrandır. (Nels Anderson, Game Developer)
- *Shadow Tactics*: görüş konisinde koyu bölgede çömelen görünmez, açık bölge yasak alandır. Çalı "sert örtü" sayılır: düşman ancak içine girerse bulur, girmeden önce de sesle haber verir. Fark etme anında dört şey olur: özel ses, koninin oyuncuya kilitlenmesi, yavaş çekim ve gözden oyuncuya doğru ilerleyen sarı dolum. Sarı oyuncuya değince yakalanma gerçekleşir. Bütün muhafızların koni boyu, dönüş açısı ve hızı aynıdır, zorluk seviyesi de bunları değiştirmez; yalnızca gece bölümlerinde koniler farklı ayarlıdır (daha küçük, ışık her zaman açık alan yaratır). (Moritz Wagner, Game Developer)
- Genel model (Khatib): Her sesin kendi menzili vardır; düşmanın duyma alanıyla kesişen ses duyulur. Görmede koni ve engel kontrolü kullanılır. İz soğuyunca düşman ilgisini kaybeder ve eski işine döner. Temel durumlar devriye, merak ve alarmdır; sistemi fazla karmaşıklaştırmak oyuna zarar verir.

## 2. Neden işe yarıyor

- Kurallar tutarlı olunca oyuncu düşmanı "okuyup" plan kurar. Shadow Tactics bütün muhafızlara aynı koniyi bu yüzden verdi. Mark of the Ninja'da amaç, düşman davranışı değiştiğinde oyuncunun sebebini hemen anlamasıydı. (Kaynakların sözü)
- Fark etme bir anda değil kısa bir süreçte olunca oyuncuya tepki süresi kalır. Wagner bu süreyi uzatmanın oyuncuya felaketi önleme imkânı vereceğini söylüyor.
- Kör düşmanda oyuncu kendi çıkardığı sese odaklanır; bu da gerilimi oyuncunun kendi eline verir. (Benim yorumum, Janitor örneğinden)
- Saklanma yerinin kalıcı güvenlik vermemesi oyuncuyu hareket etmeye zorlar (Siliconera).
- GameSpot'a göre saklanma ve kaçış anları oyunun en gergin yerleri. Deneme-yanılma ağır cezalandırmıyor, zor bölümler genelde birkaç denemede geçiliyor.

## 3. Nerede aksıyor

- LN'de her canavarın görme menzili ancak deneme-yanılmayla ya da şansla anlaşılıyor; oyuncu gerçekten saklanıp saklanmadığını bilemiyor. (Wccftech)
- Xbox One'da her ölümden sonra 60 saniye yükleme gerilimi öldürüyor. (Wccftech)
- LN2 "ölerek öğren" yapıyor. Beş dakika boyunca "yatak güvenlidir" diye öğretiyor, sonra düşmanın kaldırabildiği tek yatakla oyuncuyu öldürüyor. Tek vuruşta ölünen yerler de var. (GamesRadar)
- Shadow Tactics'te fark etme anında oyunu dondurmak akışı bozdu. Yavaş çekim de bazı oyunculara ceza gibi geldi. (Wagner)

## 4. Bizim kurallarımız (öneri, sayılar benim önerimdir; iPhone'da denenip ayarlanmalı)

1. **Üç durum, gecikmeli fark etme.** Düşmanın üç durumu olsun: sakin, kuşku ve av. Kuşkudan ava geçiş en az 0,8 sn sürsün; bu süre içinde saklanan oyuncu kurtulsun. Her durum değişimi 0,2 sn içinde hem bir sesle hem bir beden hareketiyle (baş çevirme, duraklama) belli olsun.
2. **Az sayıda, sabit ses mesafesi.** Yalnızca 4 ses kademesi olsun: yürüme 0 m, koşma 3 m, devrilen eşya 6 m. Çan ise ekrandaki bütün düşmanları 1 sn içinde sesin geldiği yere yöneltsin. Değirmen taşı dönerken Değirmenci'nin duyma mesafesi 0 m olsun. Taş durmadan 1 sn önce duyulur bir uyarı gelsin.
3. **Terzi yalnızca ipten hisseder.** İpe dokunmayan Çınar'ı Terzi hiç hissetmesin. 1 titreşimde Terzi başını çevirsin (kuşku). 3 sn içinde 2. titreşim gelirse ipin titreyen noktasına yürüsün (av).
4. **Bekçinin ışığı ikili olsun.** Fener konisinin dışında görüş 0 olsun. Koninin merkezindeki Çınar 0,5 sn, kenarındaki 1,2 sn sonra yakalansın. Koninin sınırı ekranda keskin çizgiyle görünsün.
5. **Arama süresi sınırlı olsun.** Düşman son bilinen noktaya gitsin, 6-10 sn arasın ve en fazla 2 saklanma yerine baksın, sonra eski rotasına dönsün.
6. **Sert örtü %100 güvenli olsun.** Saklanırken görülmeyen Çınar'ı orada hiçbir düşman bulamasın. Görülürse düşman oraya baksın ve Çınar'a en az 1,5 sn kaçış süresi kalsın.
7. **Kural bozulmaz, ölüm cezalandırmaz.** Bir düşman türünün süreleri ve mesafeleri oyun boyunca değişmesin. İstisna bütün oyunda en fazla 1 kez olsun ve en az 1 sahne önce gösterilsin. Ölümden sonra oyun 2 sn içinde, en fazla 60 sn geriden devam etsin. Her karşılaşma alanı 1-1,5 ekran genişliğinde olsun. Ekranda görünmeyen düşman fark etmesin.

## 5. Emin olunamayanlar

- LN düşmanlarının gerçek fark etme ve arama süreleri hiçbir kaynakta sayıyla yok. Yukarıdaki sayıların hepsi önerimdir.
- İki sayfa açılamadı (403): Dalhousie bölüm incelemesi (`web.cs.dal.ca/.../level-puzzle-design-little-nightmares/`) ve Game Maker's Toolkit "School of Stealth" altyazı metni (amara.org). Denetimde Dalhousie yazısının Aralık 2024 arşiv kopyası okundu.
- Arşiv kopyası şunu doğruluyor: Janitor kördür, gıcırdayan döşeme onu ele verir, kumaş üstünde yürümek gerekir; Chef çoğu sesi duymaz, eşya altında saklanmak gerekir. "LN'de masalar diğer eşyalardan daha az korur" bilgisi hâlâ doğrulanamadı.
- Mervik'in oyuna "stealth" denmesini istemediği bilgisi (Escapist) yalnızca arama özetinde geçiyor; sayfayı açmadım.
- Siliconera yazısı 2017 demosuna dayanıyor; son sürüm farklı olabilir. 60 sn yükleme yalnızca Xbox One için söylenmiş.
- Açtığım sayfalarda bana yönelik bir komut görmedim.

## 6. Kaynaklar

1. Yapımcı sözü (Mervik): https://www.gamedeveloper.com/design/crafting-the-bizarre-off-kilter-gameworld-of-i-little-nightmares-i-
2. Yapımcı sözü (Mervik, Roussel): https://www.gamesradar.com/ahead-of-little-nightmares-2-tarsier-studios-reveals-the-stories-and-secrets-behind-its-most-monstrous-creations/
3. Yapımcı sözü (Anderson): https://www.gamedeveloper.com/design/-i-mark-of-the-ninja-i-s-five-stealth-design-rules
4. Yapımcı sözü (Wagner): https://www.gamedeveloper.com/design/game-design-deep-dive-dynamic-detection-in-i-shadow-tactics-i-
5. Tasarım yazısı (Khatib): https://www.gamedeveloper.com/design/examining-the-essential-building-blocks-of-stealth-play
6. Deneme izlenimi: https://www.siliconera.com/little-nightmares-hands-unsafe-hiding-places/
7. İnceleme: https://wccftech.com/review/little-nightmares-ship-of-horrors/
8. İnceleme: https://www.gamespot.com/reviews/little-nightmares-review/1900-6416672/
9. İnceleme (LN2): https://www.gamesradar.com/little-nightmares-2-review/
10. Yazı: https://www.pcgamer.com/why-i-love-little-nightmares-horrifying-monsters/
