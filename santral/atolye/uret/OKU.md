# Kredisiz karakter üretimi (deneme)
Hepsi bu makinede çalışır, kredi harcamaz. Sıra: `resim.py` (tasarım resmi) → `ayir.py` (arka planı ayır) → `uc.py` (3B şekil) → `goster.py` (önizleme).
Ağırlıklar depoda yok, `m/` altına iner (huggingface.co): RealVisXL_V5.0_Lightning (openrail++), BiRefNet (MIT), TripoSG (MIT). TripoSG kodu: github.com/VAST-AI-Research/TripoSG (MIT).
Durum: şekil çıkıyor. Boya, sadeleştirme, kemik bağlama ve oyuna ekleme yapılmadı.
