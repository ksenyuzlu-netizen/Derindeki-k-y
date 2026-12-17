# Araştırma görevleri

Her görev için ayrı bir `arastirmaci` ajanı başlatılır. Aynı anda en fazla 4 ajan çalışır.
Ajan yalnızca kendi görevine bakar ve yalnızca kendi dosyasını yazar.

| No | Dosya (`docs/arastirma/`) | Asıl soru | Bakılacaklar | Bizim oyuna bağlantısı |
| --- | --- | --- | --- | --- |
| 1 | `01-hareket.md` | Küçük ve kırılgan ama söz dinleyen bir beden nasıl hissettirilir? | Yürüme, koşma, eğilme, zıplama, tutunma, tırmanma, itme-çekme, ağırlık hissi | Çınar'ın hareket sayıları |
| 2 | `02-kamera.md` | Oyuncu tehlikeyi sezerken atlayacağı yeri nasıl kaçırmaz? | Bebek evi kadrajı, takip, derinlik algısı, sinematik geçiş | Oda kadrajı ve sahneler |
| 3 | `03-saklanma.md` | Düşman neyi, ne kadar sürede fark eder? | Saklanma yerleri, görme ve duyma kuralları, arama, yakalanma | Titreşim, duyma ve ışıkla çalışan üç düşman |
| 4 | `04-bolum-bulmaca.md` | Gerilim hangi sırayla yükselir, nerede nefes aldırılır? | Bölüm temposu, düşmanı tanıtma, bulmaca kurma, ipucu verme | Beş bölümün planı |
| 5 | `05-hikaye.md` | Tek söz etmeden ne, nasıl anlatılır? | Mekânla anlatım, beden dili, sürpriz son | Çınar'ın sırrı ve final |
| 6 | `06-ses.md` | Hangi ses oyuncuya ne söyler? | Ortam sesi, ayak sesi, düşman sesi, kalp atışı, dinleme anı | Çan ve cevabı, değirmen taşı |
| 7 | `07-muzik.md` | Müzik ne zaman girer, ne zaman susar? | Duruma göre değişen katmanlar, ana ezgi, sessizlik | Çanın notasından çıkan ana ezgi |
| 8 | `08-isik-renk.md` | Göz doğru yere nasıl çekilir? | Işık, gölge, sis, renk, kontrast | Çamur, su, fener ışığı |
| 9 | `09-karakter-animasyon.md` | Bir düşman siluetinden nasıl tanınır? | Siluet, oran, yürüyüş, yüz, huzursuz eden ayrıntı | Terzi, Değirmenci, Bekçi |
| 10 | `10-kovalamaca-olum.md` | Ölüm ne zaman adil hissettirir? | Kovalamaca kurgusu, uyarı, kayıt noktası, zorluk | Set bölümü ve hızlı devam |
| 11 | `11-sikayetler.md` | İnsanlar oyunu en çok neden bıraktı? | Eleştiriler ve oyuncu yorumları, serinin üç oyunu | Yapılmayacaklar listesi |
| 12 | `12-teknik.md` | iPhone bunların ne kadarını kaldırır? | 3D motor karşılaştırması, bellek, kare hızı, dokunmatik kontrol, Safari ses kilidi, model üretimi, test, iPhone'da açılacak bağlantıyı yayınlama | Motor kararı ve sınırlar |

## Rapor biçimi

En fazla 2 sayfa, şu sırayla:

1. **Nasıl yapılmış:** somut sahne örnekleri
2. **Neden işe yarıyor**
3. **Nerede aksıyor**
4. **Bizim kurallarımız:** en az 5 kural, her biri sayıyla ölçülebilir
5. **Emin olunamayanlar:** bulunamayan veya kaynaklarda çelişen bilgiler
6. **Kaynaklar:** en az 6 bağlantı, mümkünse biri yapımcının kendi sözü

## Elimizdeki ilk bulgular

Bunlar başlangıç içindir; ajanlar doğrular ya da düzeltir.

- Kamera sınırlı görüş verir, oyuncu tehlikenin ne kadar yakın olduğunu bilemez ([Game Developer](https://gamedeveloper.com/design/crafting-the-bizarre-off-kilter-gameworld-of-i-little-nightmares-i-)).
- Düşman önce uzaktan gösterilir, sonra kuralı çözdürülür ([bölüm incelemesi](https://web.cs.dal.ca/~marzlin/tabea/blog/level-puzzle-design-little-nightmares/index.html)).
- Gürültü yapınca ortam sesi kısılır; kalp atışı ve düşman sesi öne çıkar ([ses tasarımcısıyla söyleşi](https://thesoundarchitect.co.uk/?p=18494)).
- Derinlik yüzünden atlayışlar kaçar, tutunmak için iki tuş basılı tutulur ([EGM](https://egmnow.com/little-nightmares-review/)).
- İkinci oyunda ölünce neredeyse anında devam edilir ([Xbox](https://news.xbox.com/en-us/2021/03/12/little-nightmares-2-interview/)).
