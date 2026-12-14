# Referans kolajları

Ölçümlerin referans videoların karelerine işlenmiş hâli. Kareler küçültüldü ve yalnızca ölçüyü göstermek için var; videoların kendisi bu repoda yok ve paylaşılmaz. Kanal adı ve filigranlar karelerde görünmüyor (gerekirse örtüldü).

| Dosya | Ne gösteriyor | Rapor |
|---|---|---|
| `karakter.jpg` | Üç referans karakterin üstünde oran çubukları: kafa / gövde / bacak payı, gözlerin ve ağzın kafadaki yeri | [../analiz/karakter.md](../analiz/karakter.md) |
| `kamera.jpg` | Her referans videonun plan uzunlukları (kesmeden kesmeye çubuklar) ve kesme sayısı | [../analiz/hareket.md](../analiz/hareket.md) |
| `renk.jpg` | Her videodan küçük kareler ve altı renk ailesinin payı (sarı-turuncu, mavi, kırmızı …) | [../analiz/renk.md](../analiz/renk.md) |
| `altyazi.jpg` | Altyazının dikey yeri: %70 çizgisi, 1 – 3 kelime, beyaz kalın yazı ve ince koyu kontur | [../analiz/altyazi.md](../analiz/altyazi.md) |

Aynı ölçüleri kendi videonuzda almak için: `python tools/olc.py video.mp4 out.json`.
