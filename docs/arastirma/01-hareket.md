# 1. Hareket: küçük, kırılgan ama söz dinleyen beden

**Kısa cevap:** Küçüklük ve ağırlık çevreden ve animasyondan okunur; kumandaya gecikme olarak eklenmez. Oyun, oyuncunun niyetini gizlice düzeltir.

Köşeli parantezdeki sayılar Kaynaklar bölümünü gösterir. "Yorum" yazan yerler benimdir.

## Nasıl yapılmış

- **Ağırlıktan çevikliğe dönüş (Little Nightmares).** Ekip önce nesnelerin büyüklüğüne ve onları taşımanın yavaşlığına odaklanmış, bunun eğlenceli olmadığını görünce karakterin çevikliğini öne çıkarmış. [1]
- **Basılı tuttukça tutunma.** Karakter yalnızca tutma tuşu basılıyken tutunur; kol, oyuncu çubuğu çevirdikçe döner. İlke: tuşa basmadan bir şey olmaz, uzun animasyon kontrolü elden almaz. Yazı, bunun birkaç bilinçli istisnası olduğunu da söyler. [1]
- **Duruma göre beden.** Çok yüksekte ve kırık parçaların üzerinde parmak ucunda yürür. Nesneyle teması, nesnenin yüksekliğine, biçimine ve ağırlığına göre değişir (ters kinematik). [1]
- **Gizli yardım.** "Jump Alignment" zıplarken yönü hafifçe hedefe çevirir (platform, kapı kolu, sallanan lamba). "Beam Alignment" yaklaşık doğru yöne basan oyuncuyu kirişin üstünde tutar; fazla sapan yine düşer. [2]
- **İtme ve tırmanma tek zincir.** Sandalyeyi kapıya itip kola uzanmak gibi. Envanter fikri, dokunma hissini bozacağı için bırakılmış. [2]
- **Eğilme ve kayma aynı tuşta.** Yürürken basınca emekler, koşarken basınca kayar. [5]
- **Kesintisiz geçiş (INSIDE).** Baş animatör, oyuncunun yönettiği koşu ile hazır animasyon (uçuruma tutunup çıkma) arasındaki geçişi kendi programlayıp ayarladığını anlatır. Şalter indirmenin, çocuğun uzaklığına ve açısına göre birkaç türü vardır. Tek kusursuz animasyon yerine on iyi animasyon yapmayı yeğler. [3]
- **Affedici pencereler (Celeste).** Kenardan çıktıktan kısa süre sonra hâlâ zıplanır; yere değmeden az önce basılıp basılı tutulan tuş hatırlanır; tuş basılıysa zıplamanın tepesinde yerçekimi yarıya iner. [4]

## Neden işe yarıyor

- Tarsier'e göre yavaş ve zahmetli hareket, oyuncunun karakterle bağını tehlikeye atabilir. [1]
- Celeste'in yapımcısı, zor oyunun nazik hissettirmesini zaman ve konum pencerelerinin oyuncu lehine genişletilmesine bağlar. [4]
- Bir geliştirici rehberine göre oyuncular doğru anı doğal olarak 0,05-0,1 sn kaçırır; örneği 0,12 sn'lik pencere kullanır. [6]
- Mobil sürümü inceleyen yazar, karakterin avuç içinde daha da savunmasız göründüğünü söyler. [7]
- **Yorum:** Kırılganlık "geç tepki" değil, "büyük dünya ve küçük adım" demektir. Oyuncu ölünce düşmanı veya kendini suçlamalı, tuşu değil.

## Nerede aksıyor

- **Derinlik.** Uzaklığı yeten atlayış, platform başka hizada göründüğü için kaçar. Kamera açısı kayınca "ileri" tam sağ veya sol olmaktan çıkar, ince kirişte yoldan sapılır. [8]
- **Yardım yetmemiş.** İki hizalama sistemine rağmen oyuncular kirişlerde zorlanmış. Ekip, kamera hissi uğruna kalan sorunu göze almış. [2]
- **Parmak yükü.** EGM, koşma ve tutmanın ayrı tuşlarda olmasını eleştirir; zıplamayla birlikte üç tuş gerekir. [8] Bir rehber yazarı da koşarken kaymayı ve tutmayı elverişsiz bulur. [5]
- **Üçüncü oyun.** Yazar derinliği defalarca yanlış okumuş; hedefe kilitlenme olmadığı için nişan şansa kalmış. [9]
- **Dokunmatik.** Mobilde ekran tuşları ve kaydırmalı düzen var. İncelemeci kaydırmayı beklediğinden iyi bulmuş ama birçok kez düşmüş. [7]
- **Tekrar.** Baştaki kutu itme bulmacaları oyunun süresine göre fazla yineleniyor. [7]

## Bizim kurallarımız

**Bütün sayılar benim önerimdir, kaynaklardan alınmamıştır.** Tek istisna 4. kuraldaki 0,12 sn'dir; o da [6]'daki örnekle aynıdır. Hepsi gerçek iPhone'da denenip ayarlanmalı. **B = Çınar'ın boyu.**

| Hareket | Başlangıç değeri |
| --- | --- |
| Eğilerek yürüme | 0,8 B/sn |
| Yürüme | 1,4 B/sn |
| Koşma | 3,5 B/sn |
| Zıplama | 1,0 B yükseklik, 0,6 sn havada kalma |
| Koşarak atlama | yaklaşık 2,1 B (3,5 x 0,6) |
| Hafif / ağır eşya itme | 0,85 / 0,6 B/sn |

1. **Önce tepki, sonra ağırlık.** Dokunuştan sonra beden en geç 0,1 sn içinde kıpırdar. Tam hıza 0,15 sn'de çıkar, 0,12 sn'de durur.
2. **Ağırlık yalnızca görüntüde.** Dedenin bol yeleği bedeni 0,1-0,2 sn geriden izler; yere inince dizler 0,15 sn bükülür. İkisi de girdiyi 0 sn kilitler.
3. **En fazla iki parmak.** Hiçbir hareket aynı anda ikiden fazla parmak istemez. Koşma tuşu yok: çubuk %60'a kadar yürütür, ötesi koşturur.
4. **Affeden zıplama.** Kenardan çıktıktan sonra 0,12 sn daha zıplanır; yere inmeden en çok 0,15 sn önceki dokunuş hatırlanır.
5. **Zorunlu boşluk en fazla 1,6 B.** Bu, koşarak atlamanın yaklaşık %75'idir. İniş yeri derinlikte en az 1 B geniştir.
6. **Gizli hizalama.** Zıplama yönü hedefe en çok 15 derece çevrilir. Kirişte 35 dereceye kadar sapma düzeltilir; ancak 0,3 sn'den uzun süren daha büyük sapma düşürür.
7. **Kenar kendiliğinden, eşya basılı tutarak.** Eller kenara 0,35 B'den yakınsa Çınar tutunur, yukarı itince 0,6 sn'de çıkar. Eşya ve ip yalnızca tuş basılıyken tutulur, bırakınca 0,1 sn içinde bırakılır.
8. **İtme kısa sürer.** Bir eşya en fazla 6 sn itilir (ağır eşyada 3,6 B). Aynı itme bulmacası bölüm başına en fazla 2 kez kullanılır.
9. **Etkileşimde sıçrama yok.** İp, kapı kolu ve çan için en az 3 uzanma animasyonu (yakın, uzak, çapraz) yapılır; bedenin yerini düzeltmesi 0,2 sn'yi geçmez.

**Hikâyeye bağlantı (yorum):** Üç yürüyüş biçimi göz ve kulakla ayırt edilmeli. Terzi titreşimi, Değirmenci sesi izlediği için oyuncu ne kadar iz bıraktığını Çınar'ın bedeninden okumalı. Ses ve algı sayıları 3. ve 6. raporun işidir.

**Bilinçli fark:** 7. kuraldaki kendiliğinden tutunma, Tarsier'in "tuşa basmadan bir şey olmaz" ilkesinden ayrılır. Gerekçe: dokunmatik ekranda parmak yükü.

## Emin olunamayanlar

- Little Nightmares'ın gerçek hız, ivme ve zıplama değerlerini veren bir kaynak bulamadım.
- EGM, kenara tutunmak için koşma ve tutma tuşlarının ikisinin de gerektiğini yazar [8]; yapımcı yalnızca tutma tuşunu anar [1]. Koşmanın mesafe için mi, tutunma için mi gerektiği belirsiz.
- Celeste yapımcısı kenar ve erken basma pencerelerinin süresini vermiyor. İkincil yazılarda geçen "5 kare" bilgisini doğrulayamadım.
- Mobil sürümde koşmanın otomatik olduğu, bir oyuncu yorumunun arama özetinde geçiyor; sayfayı açmadım.
- İkinci oyunun hareket yakınmalarını yalnızca arama özetlerinde gördüm, rapora almadım.
- [6] büyük bir stüdyonun değil, bir geliştirici blogunun rehberidir. [3] Japoncadır, çeviri bana aittir.

## Kaynaklar

**Açıp okuduklarım**

1. [Bandai Namco, "Controls" geliştirici yazısı](https://en.bandainamcoent.eu/news/controls) (yapımcı sözü)
2. [Game Developer, Dave Mervik söyleşisi](https://www.gamedeveloper.com/design/crafting-the-bizarre-off-kilter-gameworld-of-i-little-nightmares-i-) (yapımcı sözü)
3. [Famitsu, Playdead baş animatörü söyleşisi](https://www.famitsu.com/news/201901/06170188.html) (yapımcı sözü)
4. [Maddy Thorson, "Celeste & Forgiveness"](https://maddymakesgames.com/articles/celeste_and_forgiveness/index.html) (yapımcı sözü)
5. [TrueAchievements, Little Nightmares rehberi](https://www.trueachievements.com/game/Little-Nightmares/walkthrough/2)
6. [Uhiyama Lab, zıplama hissi rehberi](https://uhiyama-lab.com/en/notes/unity/unity-jump-feel-coyote-time-buffer/)
7. [Pocket Gamer, mobil sürüm incelemesi](https://www.pocketgamer.com/little-nightmares/review/)
8. [EGM, Little Nightmares incelemesi](https://egmnow.com/little-nightmares-review/)
9. [PC Gamer, Little Nightmares 3 yazısı](https://www.pcgamer.com/games/horror/i-wouldnt-say-little-nightmares-3-is-a-bad-game-but-it-certainly-doesnt-feel-like-a-finished-one/)

**Açamadığım**

- [KidsCanCode, coyote time tarifi](https://kidscancode.org/godot_recipes/4.x/2d/coyote_time/index.html): WebFetch ağ izni yüzünden açmadı. Firecrawl ile denemedim. Rapordaki hiçbir bilgi buna dayanmıyor.
