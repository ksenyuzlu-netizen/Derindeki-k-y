# 02 – Kamera: Oyuncu tehlikeyi sezerken atlayacağı yeri nasıl kaçırmaz?

Kaynaklar: 12 sayfa açılmak istendi, 11'i okundu. "Kaynağın söylediği" ile "yorum" ayrı yazıldı.

## 1) Nasıl yapılmış

- **Bebek evi kamerası:** Fikir 2012'deki "dollhouse" adlı denemeden çıkmış. Bu denemede silindir biçimli bir binanın birbirine bağlı odaları kaydırılıp döndürülerek ve yakınlaştırılarak izleniyormuş (PlayStation Blog, yapımcının yazısı).
- **Bilerek sınırlı görüş:** Ekip kamerayı, oyuncunun çevresini tam kavrayamayacağı ve tehlikeye ne kadar yakın olduğunu bilemeyeceği kadar dar bulduğu için sevmiş. Mervik bunu "odalara uzanıp dokunabilecekmişsin gibi, ama dokunmalı mı diye de düşündüren" bir his olarak anlatıyor (Game Developer).
- **Göstermeden korkutma:** Duvar arasında sürünürken içeri uzanan kollar örnek veriliyor. Kolların sahibi hiç görünmüyor ve bu sahneyi daha korkutucu yapıyor (Game Developer).
- **Düz kadraj, 3B hareket:** Kamera yandan bakıyor ama karakter derinliğe doğru da yürüyebiliyor. Ekip bunu keşif için şart saymış. Yazara göre Inside'daki gibi tek düzleme kilitlemek şikâyetleri önlerdi, ama bu Tarsier için bir seçenek değildi (Game Developer; denetimde düzeltildi).
- **Gizli yardımcılar:** Hareketi düzeltmek için iki sistem eklenmiş. "Jump Alignment" atlayış sırasında yönü hedefe hafifçe çeviriyor. "Beam Alignment" ise kirişin yönüne kabaca basıldığında karakteri kirişin üstünde tutuyor; fazla sapınca karakter düşüyor (Game Developer).
- **Işıkla kadraj:** Sanat yönetmeni, sahneleri "neyin görülmesi önemliyse ona göre" aydınlattıklarını söylüyor. Bunun için sabit ve hareketli ışık, hacimli sis ve alan derinliği (DOF) kullanmışlar (Unreal Engine söyleşisi). VR ekibi ise eski oyunlarda ışıkların kameranın arkasına ya da görüş dışına konduğunu anlatıyor (80.lv).
- **Merak eden kamera:** CEO Johnsson'a göre bu bakış açısı kapana kısılmışlık hissini ve "bir sonraki odada ne var" merakını besliyor (Unreal Engine).
- **İkinci oyun:** Yapımcı, kameranın "daha çok yukarıdan bakış ve derinliğe doğru yürüyüş" verecek biçimde yeniden yapıldığını söylüyor (Xbox Wire). Bir eleştirmen, oyuncunun kamerayı biraz kaydırıp öndeki ya da arkadaki tehlikeye bakabildiğini yazıyor (Bloody Disgusting).
- **Genel 2B kamera bilgisi (Keren, GDC 2015):** Karakter kamera penceresi içinde serbest dolaşır, kamera ancak pencerenin kenarına gelince kayar. Rayman ve Super Mario World'de kamera atlayış sırasında dikey olarak kıpırdamaz, karakter yere inince yerine oturur. Defender, kamerayı geminin yaklaşık %25 ekran genişliği önüne odaklar. Klonoa önceden çizilmiş 3B kamera yoluyla sonraki tehlikeyi gösterir. Kamera düşman gibi önemli bir noktaya "mıknatısla" çekilebilir, istenirse bir şeyi gizlemek için oradan itilebilir.

## 2) Neden işe yarıyor

- **Sınırlı görüş kaygı üretir:** Ekip, oyuncunun çevresini tam kavrayamamasını ve tehlikeye ne kadar yakın olduğunu bilememesini sevmiş (Mervik). Görülmeyeni oyuncunun hayal gücünün tamamlaması da amaçlanmış; bu kısım yazarın aktarımı, doğrudan yapımcı sözü değil (Game Developer; denetimde düzeltildi).
- **Kadraj küçüklüğü anlatır:** Alçak kamera her şeyi tepede yükselen dev yapılara çeviriyor ve çocukları "iki kat bodur" gösteriyor (VGC).
- **Sabit açı yönetmenliği geri verir:** Yandan bakan kamerada yakında ekranda görünmeyen bir düşman olamaz. Tasarımcı da her nesneyi ve ışığı en iyi açıdan görüneceğini bilerek yerleştirebilir (Giant Bomb, Inside incelemesi).
- **Kamera okunurluğu taşır:** VR ekibine göre üçüncü şahıs kamerası, bulmacada neyin önemli olduğunu oyuncuya zaten gösteriyordu. VR'da bu destek gidince yerine ışık ve "küçük set" düzeni koymak zorunda kalmışlar (80.lv).
- **Yorum:** Gerilim oyuncunun göremediği yerden gelmeli, atlayışın hedefi ise her zaman görünür olmalı. Tarsier'in yardımcı sistemleri de bu ayrımı gözetiyor.

## 3) Nerede aksıyor

- **Derinlik okunmuyor:** Bir platformun hangi atlayış hattında olduğu kestirilemiyor ve karakter kenara çarpıp düşüyor (EGM). VGC'ye göre gölgeler ve yön gösteren tahtalar olsa da platformların hizası anlaşılmıyor. Arkada sanılan bir masa ayağına takılıp ölünüyor.
- **Sallanan kamera kontrolü bozuyor:** Kamera gemiye bağlıymış gibi sürekli sallanıyor ve geriden geliyor. Karakter tam yandan görünmeyince "sağ" yönü kayıyor, ince kirişte oyuncu kendi hatası olmadan düşüyor (EGM).
- **Karanlık ve detay okunurluğu yiyor:** Gölgeler ortam kuruyor ama ne olduğu seçilmiyor. Üstelik itilebilecek bir tahta, sahne süsünden ayırt edilemiyor. Görüntü 2B gibi ama hareket 3B olduğu için derinlik zor okunuyor (Inverse).
- **Bilinçli bedel:** Yardımcı sistemlerin çözemediği kamera sorunlarını ekranın verdiği his uğruna "gerekli fedakârlık" saymışlar (Game Developer). VGC bunu kasıtlı bir gerilim aracı olarak görse de "çileden çıkarıcı" buluyor.
- **Yorum:** Şikâyetlerin neredeyse hepsi platform anlarında. Gizlenme ve atmosfer için aynı kamera övülüyor.

## 4) Bizim kurallarımız (öneri; sayılar bu raporun önerisidir, iPhone'da denenip ayarlanmalı)

1. **Atlayış derinliği:** Kovalamaca ve zamanlı atlayışlarda hedef platform Çınar'la aynı derinlik hattında olur; derinlikteki fark ≤ 0,2 m. Derinliğe doğru atlayış bölüm başına en fazla 1 olur ve yalnızca düşman yokken yapılır.
2. **Kamera açısı:** Oyuncu atlayış, kiriş ya da tutunma alanındayken kamera yandan en fazla 5° sapar ve sallanma ±1°'yi geçmez. Daha fazla sallanma yalnızca hareketsiz ya da sinematik anlarda olur.
3. **Hedef kadrajda:** Atlayışa başlarken iniş noktası ekranın kenarından en az %15 içeride görünür. Kamera, Çınar'ın gittiği yönde ekran genişliğinin %20–25'i kadar önde durur.
4. **Sakin takip:** Yatayda ölü bölge ekran genişliğinin %15'i olur. Kamera atlayışta dikey kıpırdamaz, inişten sonra 0,3–0,5 sn içinde yerine oturur. Oyuncu kontrol ederken kesme yapılmaz, oda değişimi 0,8–1,2 sn yumuşak kayışla olur.
5. **Derinlik ipucu:** Çınar ve her tutunulacak nesnenin altında her zaman koyu bir gölge lekesi bulunur. Atlanacak kenarlarla arka plan arasındaki parlaklık farkı en az %30 olur. Bunun yanında Tarsier'deki gibi gizli atlayış yardımı kullanılır: 0,3 m içindeki hedefe yön düzeltilir.
6. **Çınar'ın boyu:** Yatay iPhone'da Çınar ekran yüksekliğinin %10–14'ü kadar görünür. Düşmanlar en az 3 kat daha büyük olur. İniş noktaları başparmakların kapattığı alt köşelere düşmez (her biri yaklaşık ekranın %20'si).
7. **Tehlike sezilir ama oyuncu kör kalmaz:** Düşman kadraja girmeden en az 2 sn önce gölge, ses ya da ışıkla haber verilir. Bölüm 1'deki dev gölge bunun ilk örneğidir. Kovalamacada kamera hem Çınar'ı hem kovalayanı kadrajda tutar.
8. **Sinematik an:** Kontrolün elden alındığı kamera hareketi en fazla 3 sn sürer ve bölüm başına en fazla 2 kez olur. Bu hareketler yeni düşmanı ya da sonraki yolu göstermek için kullanılır.

## 5) Emin olunamayanlar

- Tarsier'in kamera uzaklığı, görüş açısı (FOV), ölü bölge ya da yumuşatma sayılarını açıkladığı bir kaynak bulunamadı. Yukarıdaki sayıların hepsi öneridir.
- Wireframe incelemesi açılamadı: adres başka siteye yönlendi ve 403 hatası verdi.
- Arama özetlerinde geçen bir itch.io yorumu, NME ve TechRadar incelemeleri ile Little Nightmares III eleştirileri (PC Gamer, Wccftech) açılmadı. Bu yüzden rapora katılmadı.
- Little Nightmares'ta karakterin altında ayrı bir "gölge lekesi" kullanılıp kullanılmadığı doğrulanamadı. VGC yalnızca "gölgelerden" söz ediyor.
- Reddit veya Steam'deki oyuncu yorumları açılmadı. Oyuncu bakışı eleştirmen yazılarından alındı.
- Açılan sayfalarda araştırmacıya yönelik bir komut görülmedi.

## 6) Kaynaklar

- Game Developer, Mervik söyleşisi (yapımcı sözü): https://www.gamedeveloper.com/design/crafting-the-bizarre-off-kilter-gameworld-of-i-little-nightmares-i-
- PlayStation Blog, Tarsier'in yazısı (yapımcı sözü): https://blog.eu.playstation.com/2016/11/25/the-abandoned-tech-demo-that-become-the-basis-of-upcoming-ps4-adventure-little-nightmares/
- Unreal Engine, LN2 ekibiyle söyleşi (yapımcı sözü): https://www.unrealengine.com/en-US/developer-interviews/how-little-nightmares-ii-plumbs-the-depths-of-adolescent-angst
- Xbox Wire, Lucas Roussel söyleşisi: https://news.xbox.com/en-us/2021/03/12/little-nightmares-2-interview/
- 80.lv, Little Nightmares VR ekibi (Iconik): https://80.lv/articles/how-little-nightmares-vr-is-powered-by-unity-lighting-and-spatial-design
- Itay Keren, "Scroll Back" (GDC 2015): https://www.gamedeveloper.com/design/scroll-back-the-theory-and-practice-of-cameras-in-side-scrollers
- Giant Bomb, "Detached: The Design of Inside": https://www.giantbomb.com/profile/gamer_152/blog/detached-the-design-of-inside/114715/
- EGM incelemesi: https://egmnow.com/little-nightmares-review/
- VGC, LN2 incelemesi: https://www.videogameschronicle.com/reviews/little-nightmares-2-review-a-confident-and-wonderfully-horrible-sequel/
- Inverse, LN2 incelemesi: https://www.inverse.com/gaming/little-nightmares-2-review
- Bloody Disgusting, LN2 incelemesi: https://bloody-disgusting.com/video-games/3651363/review-little-nightmares-2-disturbing-mesmerizing-dream-sequel/
