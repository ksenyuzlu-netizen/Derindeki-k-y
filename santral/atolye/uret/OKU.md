# Kredisiz karakter üretimi
Hepsi bu makinede çalışır, kredi harcamaz. Oyundaki yaratık bu yolla yapıldı. Sıra:
1. `resim.py` tasarım resmi, `bas_resim.py` + `el_resim.py` baş ve pençenin net yakın çekimi, `ayir.py` arka planı ayırır
2. `uc.py` 3B şekil (gövde, baş, el ayrı ayrı); `isaret.py` ölçü ızgarası, `goster.py` önizleme
3. `birlestir.py` üçünü tek yaratık yapar → `alcak.py` sadeleştirir, UV açar
4. `renk0.py` tasarımın rengini yansıtır → `boya_hazir.py` + `boya_uret.py` her yönden boyar (derinlik kontrollü) → `doku.py` 2048 dokulara pişirir
5. `../yaratik2_iskelet.py` eklemler, `../yaratik2_aktar.py` kemik ağırlığı ve oyuna yazma, `../yaratik_hareket.py` hareketler

`veri/`: ara sonuçlar (gizil şekiller, sade ağ, boyanmış görünüşler). Ağırlıklar depoda yok, `m/` altına iner (huggingface.co): RealVisXL_V5.0_Lightning (openrail++), controlnet-depth-sdxl-1.0 (openrail++), BiRefNet (MIT), TripoSG (MIT). Kod: github.com/VAST-AI-Research/TripoSG (MIT).
Bellek 15 GB: aynı anda iki büyük model çalıştırma. Eski yaratığın betikleri `../yaratik.py` ve `../yaratik_govde.py`; ikincisindeki eklem yerleri hareketler için hâlâ kullanılıyor.

## Eller
`eldiven_resim.py` açık el eldiven resmi → `ayir.py` → `uc.py` (30 adım, tohum 7) → `eldiven_kur.py` (yırtıksız gövde, sadeleştirme, UV, 17 kemik) → `eldiven_poz.py sag|sol <eşya.bytes>` (parmaklar eşyaya değecek ama içine girmeyecek biçimde açıları kendisi çözer, ayarlar `poz_ayar.json`) → `eldiven_doku.py <Resources>` (doku ve modeller; kol kumaşı kodla). Eski `../el.py` artık kullanılmıyor.

## Fener ve türbin
`../el_feneri.py` ve `../turbin.py`: şekil açılmış yüzeyde kodla tasarlanır (`harita`), istenirse `turbin_boya.py` ile boyanır (sonuç `veri/turbin_boya.jpg`), sonra `model` ile ağ + dokular yazılır. Türbin `bolum.py` içinde esya olarak yerleşir; yerleşim değişince ışık yeniden pişirilir (`../isik.py`, `../aktar.py`).
