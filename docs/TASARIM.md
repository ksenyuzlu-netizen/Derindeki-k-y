# Tasarım: kurallar ve sayılar

Durum: taslak (18 Aralık 2026). Dayanak: `docs/HIKAYE.md`, `docs/arastirma/00-ozet.md`.
Parantez içindeki "Ö21" gibi işaretler `00-ozet.md` içindeki kural numarasıdır.
Bütün sayılar ilk ayardır; 3. aşamada (gri kutu) iPhone'da denenip düzeltilecek.

## 1. Temel ölçüler

| Ölçü | Değer | Not |
| --- | --- | --- |
| Çınar'ın boyu (1 Ç) | 1,1 m | Hareket birimi Ç, ses birimi m; ikisi bu satırla bağlanır. |
| Devlerin boyu | 3,4–4,2 m (3,1–3,8 Ç) | Ö18: en az 3 kat. Urgancı 4,2 m, Değirmenci 3,4 m, Bekçi 3,8 m. |
| Oynanış derinliği | Oda tabanında 6–7,8 m (oda düzeni, bkz. 13) | Kiriş, kenar, boru: derinlik kilitli (Ö4). |
| Ekran | Yatay, 16:9 ile 19.5:9 arası | Dik tutulunca oyun durur (Ö103). |
| Kare hızı | 60 fps hedef, 10 sn ortalaması < 50 ise 30 fps | Ö98. |

## 2. Kontrol

### 2.1 Dokunmatik düzen

- **Sol yarı (%40):** serbest çubuk. Parmağın değdiği yerde açılır, yarıçapı 64 pt. Kalkınca kaybolur.
- **Sağ alt:** 3 tuş, her biri 64×64 pt, aralar 24 pt (Ö104). Yay biçiminde dizili, başparmak alanında.

| Tuş | Dokun | Basılı tut |
| --- | --- | --- |
| Zıpla | Zıplar (havada tekrar basılırsa bir şey olmaz) | Zıplama yüksekliği değişmez; basılı tutmanın etkisi yok |
| Tut | Eşyayı al, kolu çek, kapıyı it, bırak | İtme-çekme ve taşıma (Ö9) |
| Çan | Bez açıksa çanı çalar | 0,5 sn: bezi açar ya da sarar |

- Hiçbir hareket aynı anda 2'den fazla dokunuş istemez (Ö8). Koşma için ayrı tuş yok.
- Ekranda yazı, ölçer, simge yok. Tuşlar yarı saydam çizgi şekillerdir: ok, el, çan.

### 2.2 Hareket sayıları

| Hareket | Sayı | Kaynak |
| --- | --- | --- |
| Sessiz yürüme | 0,8 Ç/sn; çubuk %15–40 itilince. Ses 1 m | Gri kutu değişikliği |
| Yürüme | 1,5 Ç/sn (1,65 m/sn); çubuk %40–70 itilince | Ö1 |
| Koşma | 3 Ç/sn (3,3 m/sn); çubuk %70'ten fazla itilince | Ö1 |
| Eğilerek yürüme | 0,8 Ç/sn; alçak tavanda ve saklanma yerinde kendiliğinden | Ö1, Ö11 |
| Hızlanma / durma | Tam hıza 0,15 sn, durmaya 0,10 sn | Ö2 |
| Zıplama | Yükseklik 0,9 Ç (0,99 m), uzunluk koşarken 2,25 Ç, yürürken 1,1 Ç | Ölçüldü (Aralık 2026). Yürüme zıplaması 1,4 Ç için yürüme hızı 2 m/s olmalıydı; gizlilik ayarı bozulmasın diye hız korundu, uzunluk 1,1 Ç kaldı |
| Kenar affı | Kenardan çıktıktan 0,10 sn sonra bile zıplanır | Ö3 |
| Erken basış | İnişten 0,12 sn önce basılan zıplama inişte yapılır | Ö3 |
| Otomatik tutunma | El kenara 0,25 Ç'den yakınsa tutunur | Ö7 |
| Tırmanma | Tutunulan kenara çıkış 0,6 sn; çubuk yukarı ya da zıpla | Gri kutuda ayarlanacak |
| Zıplama yönü yardımı | Hedefe yatay uzaklık 0,3 Ç'den kısaysa yön hedefe döner | Ö5 |
| İtme-çekme | Hafif eşyada hız %70, ağırda %40; tek itme en fazla 6 sn | Ö9 |
| Çamur | Diz boyu: hız %60, zıplama %50. Bel boyu: zıplama yok, hız %40 | Ö10 |
| Düşme | 2,5 Ç'den yüksekten düşüş ölüm; 1,5–2,5 Ç arası 0,4 sn sendeleme. 1,5 Ç ve üstü düşüş "düşme" sesi sayılır (Değirmenci 12 m, Bekçi 6 m'den duyar) | Gri kutuda ayarlanacak |

### 2.3 Derinlik

- Oda tabanında çubuk serbestçe x-z yönünde yürütür: çubuğun ne kadar itildiği hız kademesini (sessiz, yürüme, koşma), yönü gidiş yönünü seçer; derinlikte de aynı hızlar geçerlidir. Ölü bölge dairesel (%15): küçük çapraz itişin iki bileşeni de korunur.
- Gri kutu değişikliği (18 Aralık 2026): çubuk aşağı yalnızca derinlik demektir, eğilme değildir. Eğilme kendiliğinden olur; sessiz gitmek için çubuk az itilir.
- Kiriş, kenar, boru ve bütün zıplama hatlarında derinlik kilitlidir. Bu yerlerde derinlik hatası yüzünden düşme sayısı testte 0 (Ö4).
- Zıplayışta derinlik değişmez (Ö6 = 0): zıplarken Çınar o anki derinliğe ya da üstünde durduğu hatta kilitlenir. Kenardan yürüyerek düşerken derinlik hızı sürer.
- Atlayışta derinlik hizalama: zıplama başlarken hedef kenar aynı hatta değilse ama 0,4 m içindeyse Çınar hedefin hattına kayar.

### 2.4 Bağlam duruşları

Çamurda bata çıka yürüme, suda yürüme, dar yükseklikte parmak ucu, alçak tavanda eğilme (Ö11). Duruşlar kendiliğinden olur, tuş istemez.

### 2.5 Zamanlama

- Hassas zamanlama penceresi en az 0,4 sn; sahne başına en fazla 1 zamanlamalı eylem; dövüş yok (Ö12).
- Bölüm 1'deki ilk tehlike, oyuncu en az 3 dk oynadıktan sonra gelir (Ö13).

## 3. Çan

Çan, oyunun ana mekaniğidir. Çınar onu boynundaki iple taşır.

| Durum | Ne olur |
| --- | --- |
| Bez sarılı | Çan hiç ses çıkarmaz: koşarken, zıplarken, düşerken de (Ö80). |
| Bezi açma / sarma | Çan tuşu 0,5 sn basılı tutulur; Çınar bezi açar ya da sarar. Bu sırada yürüyebilir, koşamaz. |
| Bez açık, yürürken | Ses yok. |
| Bez açık, koşarken ya da zıplarken | Çan kendiliğinden hafifçe çınlar: ses düzeyi "koşma" sayılır (9 m). Bezi açık bırakmanın bedeli budur. |
| Çalmak | Bez açıkken Çan tuşuna dokunmak. Çalış 0,8 sn sürer; art arda çalış en az 1,5 sn arayla. |
| Ablanın cevabı | Çalıştan 1,5–3 sn sonra, boğuk bir çan sesi (Ö80). Yatayda doğru yönden gelir ama hep yukarıdan, su yüzü tarafından duyulur (ses kaynağı Çınar'ın en az 6 m üstünde). Cevap ana ezginin ilk 2 notasıdır (Ö85). |
| Düşmana etkisi | Bezsiz çalış, o odadaki düşmanı 1 sn içinde çanın çalındığı yere döndürür (Ö27). Urgancı için bkz. 5.2. |
| Müzik | Çalış anında müzik susar, cevap bitene kadar (en fazla 4 sn) dönmez (Ö85). |

- Cevabın gösterdiği yön: bir sonraki zorunlu geçidin yönü. Çatalda doğru kolu gösterir.
- Sır ipucu (S12): Bölüm 2–4'te en az 3 yerde cevap yatay yön vermez, tam tepeden gelir ve oraya çıkılamaz (`docs/BOLUMLER.md`).
- Cevabın görsel eşi: çalıştan sonra o yöndeki su birikintisinde halkalar oluşur ve yön tarafındaki bir ip, bez ya da yaprak hafifçe kıpırdar (Ö82).
- Bölüm 1'de çan yalnız yön gösterir. Tehlike çağırması Bölüm 2'de öğretilir (Ö49).
- Oyuncu finale kadar çanı en az 15 kez bezsiz çalmış olur; bölümler bunu zorunlu çalışlarla sağlar (Ö67).

## 4. Kamera

- Yandan bakan, perspektif kamera. Dikey görüş açısı 30°. Çınar ekran yüksekliğinin %10–14'ü (Ö18); bu, Çınar'ın derinliğinde yaklaşık 8–11 m'lik görüş yüksekliği demek.
- Kadraj "bebek evi" gibidir: her oda önceden yerleştirilmiş bir kamera hattına sahiptir; kamera o hat üstünde Çınar'ı izler. Kameraya yakın duvarlar kesilir (görünmez).
- Derinlikte kamera Çınar'ı yarı hızla izler: kamZ = odanın merkezi + uzaklık (çoğunda 17 m, taş odasında 16 m) + 0,5 × (Çınar'ın z'si − merkez); ölü bölge ±0,6 m.
- Kamera tam yandan değil, biraz yukarıdan bakar; her odanın kendi açısı var (Aralık 2026):

  | Görünüm | Aşağı eğim | Yana dönüş | Neden |
  |---|---|---|---|
  | O1 avlu | 14° | −4° | geniş, çamur ve set okunsun |
  | O2 ambar | 15° | +5° | asma kat ve raflar üst üste binmesin |
  | O4 kuyu | 18° | +3° | çukur ve kiriş yukarıdan okunsun |
  | O3 taş odası | 22° | 0° | saklanma yerleri ve devin yolu kuşbakışına yakın |
  | O5 çark odası | 16° | −5° | çark ve basamaklar |
  | Kovalamaca düzleri | 12° | 0° | hız ve uzaklık okunsun |
  | Kovalamaca dönüşü | 30° | 0° | derinliğe dönen yol üstten görünsün |

- Oda geçişi: yana geçişte iki oda birlikte görünür, kamera kayar. Derinliğe geçişte (öne ya da arkaya) bebek evi kesimi yeni odanın kesimine hemen atlar, açı ve konum 1,2 sn kayar; eski odanın Çınar'ın önünde kalan ara duvarı hemen gider. Böylece geçişte ekranı gri duvar kaplamaz, yeni oda arkadan "büyümez".
- Kemer altındaki Çınar'ın üstündeki kemer çizilmez (yukarıdan bakan kamera onu kapatmasın).
- Kameradan Çınar'a giden çizgiyi kesen raf, blok, basamak, kerevet, çuval, sandık, kiriş vb. 0,12 sn'de %28 saydamlığa solar; Çınar çıkınca geri gelir. Test: bot oynarken Çınar her an kadrajda, boyu ekranın %8–15'i, opak bir şeyin arkasında 1 sn'den uzun kalmaz.
- Çınar'ın gittiği yönde ekranın %20–25'i kadar önde durur (Ö15). Yatay ölü bölge ekranın %15'i (Ö16).
- Atlayış, kiriş ve tutunma alanlarında kamera yandan en fazla 5° sapar, sallanma ±1° (Ö14). Atlayışta dikey kıpırdamaz, inişten 0,3–0,5 sn sonra oturur (Ö16).
- İniş noktası ekran kenarından en az %15 içeride görünür (Ö15). İniş noktaları alt köşelerdeki başparmak alanlarına (%20) düşmez (Ö18).
- Oyuncu oynarken kesme yok; oda değişimi 0,8–1,2 sn kayışla (Ö17).
- Kontrolün alındığı an bütün oyunda en fazla 5 kez, her biri en fazla 3 sn (Ö19). Bu beş an `docs/SAHNELER.md` içinde listelenir.
- Kovalamacada kamera Çınar'ı ve kovalayanı birlikte gösterir (Ö59).
- Çınar durunca ya da saklanınca kamera izlemeyi bırakır ve sabitlenir. Zorunlu yoldaki sır ipucu karelerinde kamera en az 3 sn sabit kalır (Ö70).
- Düşman kadraja girmeden en az 2 sn önce ses, gölge ya da ışıkla haber verilir (Ö58).

## 5. Düşmanlar

### 5.1 Ortak kurallar

| Kural | Değer | Kaynak |
| --- | --- | --- |
| Durumlar | Sakin → Kuşku → Av; durum değişimi 0,2 sn içinde ses ve beden hareketiyle belli olur | Ö20 |
| Kuşkudan yakalamaya | En az 0,8 sn; bu sürede saklanan kurtulur | Ö21 |
| Yakalama mesafesi | Animasyondaki erişimi en fazla %10 aşar | Ö22 |
| Arama | Son bilinen noktada 6–10 sn; en fazla 2 saklanma yerine bakar; sonra rotasına döner | Ö28 |
| Sert örtü | Görülmeden saklanan Çınar'ı hiçbir düşman bulamaz | Ö29 |
| Kaçış payı | Görülen Çınar'a en az 1,5 sn kaçış süresi kalır | Ö29 |
| Ekran dışı | Ekranda görünmeyen düşman fark etmez | Ö31 |
| Kural sabitliği | Süre ve mesafeler oyun boyunca değişmez; istisna en fazla 1, önceden gösterilir | Ö30 |
| Hız | Devriye 1,2 m/sn; av 3,0 m/sn (Çınar koşusu 3,3 m/sn) | Gri kutuda ayarlanacak |
| Rastgelelik | Yok; her denemede aynı rota | Ö57 |
| Sahnede kalma | Bir dev tek başına en fazla 12 dk; iki dev Bölüm 5'ten önce aynı odada buluşmaz | Ö40 |

### 5.2 Urgancı (Bölüm 2): görmez, iplerin titreşimini hisseder

- Sokak eski bir urgan yoludur: boyunca bükülmekte olan uzun urganlar, evden eve geçen halatlar ve çamaşır ipleri gerilidir.
- Urgancı devriyede sokağın bir ucundan ötekine **geriye doğru yürüyerek** ip büker; gözü hep elindeki ipte, sırtı gittiği yöne dönüktür.
- Çınar'ın değdiği, üstünden geçtiği ya da tutunduğu ip titrer. **1** titreşimde Urgancı başını o yöne çevirir (Kuşku). **3 sn** içinde **2.** titreşim gelirse oraya yürür (Av) (Ö23).
- Yerdeki sesi ve ışığı umursamaz; gözü hep elindeki işte ve iplerdedir, Çınar'a bakmaz (oyunda "görmez" sayılır). İpe değmeyen Çınar'ı fark etmez. Kör gibi oynanmaz: el yordamıyla havayı ya da yeri aramaz, kollarını öne uzatmaz.
- **Çan ve Urgancı:** Urgancı çanı kulağıyla değil, iplerle duyar. Bezsiz çan gerili bir ipe 4 m'den yakın çalınırsa ip vızıldar; bu, tek başına 2 titreşim sayılır ve Urgancı oraya yürür. İpe 4 m'den uzakta çalınan çanı Urgancı hissetmez. Böylece çan, Urgancı'yı istenen yere çekmek için kullanılabilir.
- Urgancı parmak ucunu ipe bastırıp dinler; o ipe asılı küçük eşyalar sallanır (görsel uyarı).
- Yürüyüşü: kısa ve sık adımlarla süzülür (adım aralığı 0,3 sn, Ö35; devriyede adım boyu yaklaşık 0,36 m). Bu yürüyüş hazır animasyonla değil, kodla yapılır; ayak kayması olmasın.

### 5.3 Değirmenci (Bölüm 3): çok iyi duyar, taş dönerken duyamaz

| Ses | Duyma mesafesi (taş dururken) |
| --- | --- |
| Yürüme | 3 m |
| Koşma, bezi açık çanın çınlaması | 9 m |
| Düşme, eşya devirme | 12 m |
| Bezsiz çan | Bütün oda (en az 20 m) |

- Taş ya da dış su çarkı dönerken bütün duyma mesafeleri 0 m (Ö25). Taş ya da çark durmadan 1,5 sn önce yavaşlama gıcırtısı duyulur.
- Görüşü zayıftır: yalnız baktığı yönde önündeki 2,25 m'yi, yanlara 1 m genişlikte görür; katılar, sandıklar ve kapalı kapılar görüşü keser. Un tozu yüzünden gözlerini kısar (beden dili).
- Yalnız kendi odasında (taş odası; kovalamacada kaçış yolu) görür ve duyar. Dış çarkın gürültü alanında da duyamaz.
- Kuşkuda elini kulağına götürür (Ö20).

### 5.4 Bekçi (Bölüm 4): feneriyle görür, karanlıkta kördür

- Fener ışığı bir koni çizer. Koninin dışında hiç görmez (Ö26).
- Koninin merkezindeki Çınar'ı 0,8 sn, kenardakini 1,2 sn sonra yakalar (Ö26). Bu sürede koniden çıkan kurtulur.
- Koninin yumuşak kenarı en fazla %10, içi dışından en az 4 kat parlak; yarı aydınlık yok (Ö93).
- Duyması zayıftır: yalnız düşmeyi (6 m) ve bezsiz çanı (bütün meydan) duyar; duyduğu yere döner ve sopayı o yöne uzatır.
- Fener hep sopanın ucunda, başın üstünde asılıdır ve yürürken sabit ritimle sallanır; el feneri gibi doğrultulmaz (özgünlük, bkz. 12).
- Kuşkuda feneri kaldırır (Ö20).

### 5.5 Set (Bölüm 5): yükselen su ve üçü birden

- Yeni kural yok (Ö45); yalnız öğrenilmiş kurallar birleşir. Hikâyedeki "hepsi birden" son parçada olur: 1. parçada Urgancı, 2. parçada Değirmenci ile Urgancı'nın ipleri, 3. parçada üçü birden (Bekçi'nin feneri tarar, yolda ipler var, türbinin sesi Değirmenci'yi örter ya da açar). Her dev kendi duyusunu kullanır; kurallar değişmez (Ö30).
- Su, parça başına sabit hızla yükselir (her denemede aynı, Ö57). Su Çınar'ın başını 2 sn aşarsa ölüm (kararma).

## 6. Saklanma

| Saklanma yeri | Ne sağlar |
| --- | --- |
| Sert örtü (sandık, yatırılmış dolap, fıçı, kerevet altı) | Görülmeden girilirse tam güvenli (Ö29). |
| Yumuşak örtü (asılı kumaş, uzun ot, gölge) | Yalnız görmeye karşı; titreşim ve sesi kesmez. |
| Karanlık | Yalnız Bekçi'ye karşı tam güvenli. |
| Dönen taşın gürültüsü | Yalnız Değirmenci'ye karşı tam güvenli. |

- Saklanmaya girmek: eğilerek saklanma yerine yürümek. Tuş istemez.
- Saklanırken çubuk bırakılırsa Çınar nefesini tutar (yalnız ses ve beden dili; süre sınırı yok).

## 7. Ölüm ve kayıt noktası

- Yakalanınca: yakalanma sahnesi en fazla 1 sn, kararmayla biter (Ö61). Aynı yerde 2. ölümden sonra 0,5 sn.
- Kontrol en geç 1,5 sn'de geri gelir: 0,6 sn kararma + en fazla 0,9 sn kurulum; yükleme ekranı yok (Ö52).
- Tekrar oynanan kısım kovalamacada en fazla 20 sn, sakin yerde en fazla 45 sn; boş yürüme en fazla 10 sn (Ö53).
- Kovalamacanın ilk saniyesinde, 20 sn'den uzunsa ortasında da kayıt noktası var (Ö53).
- Kayıt görünmez ve otomatik. Ölünce çanın bezi, itilen eşyalar ve düşmanın yeri kayda döner; ilerleme eşyaları yeniden çıkar (Ö54).
- Her kayıtta ilerleme 1 sn içinde cihaza yazılır; sayfa kendiliğinden yeniden yüklenirse en fazla 1 kayıt noktası kaybolur (Ö101).
- Ölüm görüntüsü: kan, yara yok. Dev Çınar'ı kavrar, ekran kararır.

## 8. Kovalamaca

- 20–40 sn sürer, yaklaşık 0,5 sn'lik 1 hatayı affeder (Ö55).
- Bölüm başına en fazla 2 kovalamaca, biri sonda (Ö44).
- Kaçış yolunda takılma köşesi yok; yol derinlikte en az 2 Ç geniş (Ö59).
- Her çatalda doğru yolu 1 ışık gösterir; yanlış yol 2 sn içinde çıkmaz olduğunu belli eder; bir yönde en fazla 2 çıkmaz (Ö60).
- En az 1 kovalamaca müziksizdir (Ö88).

## 9. Sözsüz yardım

- Çözüm eşyası ilk görüldüğünde ışık, renk ya da hareketle ayrılır (Ö47).
- 60 sn ilerleme yoksa ikinci işaret (kuş havalanır, su damlar, bez kıpırdar); 120 sn'de üçüncüsü (Ö47).
- Aynı yerde 3 ölümden sonra yolda 1 ek ışık işareti belirir; düşman değişmez (Ö63).
- Çan her zaman isteğe bağlı bir ipucudur: bedeli düşmanı çağırmaktır.

## 10. Erişilebilirlik ve iPhone

- Her ses ipucunun görsel eşi var; oyun sessiz modda ve tam parlaklıkta baştan sona bitirilebilir (Ö82).
- Açılışta yazısız, çan simgeli dokunma ekranı; ses ilk dokunuşla başlar (Ö102).
- Dik tutulunca oyun durur ve yazısız "yan çevir" çizimi çıkar (Ö103).
- Telefon araması gibi kesintide oyun 0,5 sn içinde durur (Ö102).

## 11. Ölçüm ve test şartları

| Ölçüt | Hedef | Nasıl ölçülür |
| --- | --- | --- |
| Derinlikten düşme | 0 | Bot ve rastgele tuş testi |
| Bölüm bitirme | Her bölüm otomatik testte en az 20 kez baştan sona (Ö64) | Bot |
| Ölümden dönüş | ≤ 1,5 sn | Test kaydı |
| Kovalamaca başına ortalama ölüm | ≤ 3 (5 yeni oyuncu) | Kullanıcı denemesi (Ö62) |
| Kare hızı | 60 fps hedef | iPhone'da açılıp kapanan gösterge |
| Konsol hatası | 0 | Konsol denetimi |

## 12. Özgünlük sınırları

Özgünlük denetiminden (18 Aralık 2026) çıkan, bütün belgeler ve 3-4. aşamalar için bağlayıcı kurallar:

- Hiçbir dev kör gibi el yordamıyla aramaz, kollarını öne uzatıp havayı yoklamaz (LN1 temizlikçisi).
- Urgancı'da şapka, başlık, uzun palto yok; dikiş, kukla, manken, dikilmiş canlı, makara odası yok (LN2 uzun ince adam, LN3 kuklacı).
- Değirmenci'de bezle sarılı baş, göz yarığı, beyaz hamur rengi, önlük, mutfak eşyası yok (LN1 aşçılar, LN2 torba).
- Bekçi'nin feneri el feneri gibi doğrultulmaz; silah ve çuval yok (LN2 avcı).
- Limbo işaretleri yok: orman açılışı, parlayan gözlü siyah çocuk silueti, sonda iki çocuğun yüz yüze gelmesi.
- Uzak ışık küçük ve sallanan bir fenerdir; kule ya da işaret ışığı değildir (LN2 sinyal kulesi).
- Kapanıştaki yaşlı kadın hiç suya girmez ve düşman değildir.
- Ana ezgi bestelenince Little Nightmares'ın üç ana ezgisiyle kulakla karşılaştırılır (`docs/SES.md`).


## 13. Gri kutu: oda düzeni (Aralık 2026)

Düz koridor yerine altı odalı düzen onaylandı (`docs/harita/yerlesim.json`). Yukarıdaki kurallardan farklı ya da yeni olanlar:

| Konu | Kural |
| --- | --- |
| Odalar | O1 arkın kıyısı, O2 un ambarı, O4 çark kuyusu (üst kiriş, alt sahanlık), O3 taş odası, O5 çark odası, O6 kaçış yolu (üç kol). Oda derinliği 6–7,8 m. |
| Geçişler | O1 → D1 → O2 → sandık, raf, asma kat → O4 → kiriş → su kolu → D3 → O2 → ark ağzı (D2) → O3 → D5 → O5 → savak kolu → O3 → savak → O6. |
| Kollar | İki kol: su kolu (O4) ark kapağını (D2) açar; savak kolu (O5) taşı kalıcı durdurur, savak kapağını açar ve Değirmenci'yi nöbete çağırır. |
| Değirmenci | Devriye (bekleme ve bakma yönleriyle), kuşku, arama, av, nöbet. Kol çekilince 0,2 sn kuşku, 1,6 m/sn ile nöbet yerine yürür. Yakalama yatay 1,45 m içinde, yalnız Çınar bir odanın içindeyken (kapı şeridinde değil), avın 0,7. saniyesinden sonra. |
| Saklanma | Taş odasında dört yer: kemer (H0, sert), çuvallar (H1, sert), asılı bez (H2, yumuşak), sandıklar (H3, sert). |
| Çanın cevabı | Cevap bir hedef noktadan gelir: o andaki ilerlemeye göre (hangi kol çekildi) bir sonraki geçit. Ses kaynağı hedefin üstünde, Çınar'dan en az 6 m yukarıda. |
| Kovalamaca | Savak kapağından çıkınca başlar. Dev nöbet yerinden yolun başına 6 m/sn atılır (Çınar'ın kaçış payı ≈ 2 sn), sonra yolu izler; arada 8 m'den fazla açılırsa 3,6 m/sn, değilse 3,0 m/sn koşar. Yol sonunda dış çarkın gürültü alanına giren Çınar'ı kaybeder ve durur. Bot ortalaması ≈ 23,5 sn. |
| Kayıt | Kayıt anahtarı `derindeki-koy-kayit-v2`; kapılar, kollar, sandıklar, taş ve çanın bezi kaydedilir. Alçak kemerde doğan Çınar eğik doğar. |
| Tırmanma | Tırmanış, tutunurken boş olduğu denetlenen yerde biter (dar kenarlarda duvara girmez). |
| Nöbet (iPhone denemesi) | Kol çekilince dev taşın sol arkasına (32,6; −9,4) gider, kulağı taşta. Ön şerit, saklanma yerleri ve savak kapısı arasındaki bütün yollar ondan 3 m'den uzak: yürüyen duyulmaz, koşan duyulur. Savak kapısı kol çekilince gümüş-mavi yanar. (İlk hâlinde yol 2 m yandan geçiyordu ve yalnız sessiz adımla aşılıyordu; telefonda takılındı.) |
| Görülerek saklanma | Dev, görerek saklanılan ama uzanamadığı yerdeki (kemer, çuval arkası) Çınar'ın izini bir aramadan sonra kaybeder ve sakinleşir. Sonsuz bekleşme olmaz. |
| Dokunmatik yardımlar | Tutununca çubuğun hafif itilmesi (%15) tırmandırır; bırakmak için aşağı ya da geri yön baskın olmalı. Köşeye ya da alçak taşa 0,5 m'den az payla (kovalamacada 1 m) takılan Çınar boşluğa doğru kayar (zemin olmayan yere, ince duvarın arkasına kaymaz); önce çubuğun eğik olduğu yana, eğim küçükse ya da o yan kapalıysa öbür yana da bakar. Tırmanmak için ileri itiş aşağı itişten az olmamalı. Bırakılan kenar 0,4 sn içinde aynı kenara yeniden tutunulmaz. Havada kalkış hızı korunur: koşu zıplamasında çubuk gevşese de atlayış kısalmaz. Kovalamaca başlayınca savak eşiği arkadan kapanır (görünmez duvar), O3'e geri kayılmaz. |
