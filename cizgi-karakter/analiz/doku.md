# Doku

> **Nasıl okunur.** r01 – r04 dört referans Short (720 × 1280, 30 fps; 66 – 78 sn). "Tulumba" bu repodaki örnek video (`ornek/tulumba.mp4`). Hepsi aynı araçla, aynı ayarla ölçüldü: `python tools/olc.py video.mp4 out.json`. Kareler 1080 genişliğe ölçeklenir, altyazı bandı her ölçümden çıkarılır. ⚠ = referans aralığının dışında; sebebi raporun sonunda. Ham sayılar [`veri/`](veri/).

## Özet

| Ölçüm | r01 | r02 | r03 | r04 | Tulumba |
|---|---|---|---|---|---|
| Yerel kontrast (ince ayrıntı) | 0,013 | 0,019 | 0,031 | 0,021 | 0,011 ⚠ |
| Mürekkep pikselleri | %0,99 | %1,43 | %3,10 | %1,88 | %0,57 ⚠ |
| Titreyen pikseller | %2,56 | %5,57 | %7,32 | %1,77 | %0,25 ⚠ |

"Yerel kontrast": parlaklık ile onun hafifçe bulanıklaştırılmış kopyası (1080 genişlikte σ ≈ 4 px) arasındaki ortalama fark, ince ayrıntının ölçüsü. "Titreyen piksel": 180 × 320'ye küçültülmüş karede bir önceki ve bir sonraki kareden aynı yönde en az 10 / 255 ayrılan pikseller.

## Ne görülüyor

- **Referansların dokusu zengin.** Kum, çimen, tahta, mermer, kareli zemin, halı desenleri, kalabalık: boyanmış ama ayrıntılı, yer yer fotoğrafa yakın (r03'ün çölü). Çizgi film karakterleri bu ayrıntılı dünyada sade kalıyor.
- **Büyük yüzeylerin hepsinde desen var.** Düz renk bir duvar ya da zemin yok: tuğla, sıva blokları, parke taşı, ahşap, afişler, tabelalar.
- **Yazılar dünyanın içinde.** Tabelalar, kapı numaraları, saatler, haritalar: hikâyenin yerini ve zamanını söylüyor.

## Motorda

- `engine/src/paint.js`: `stoneTex` (tuğla, sıva bloğu, parke taşı), `woodTex` (tahta), ve sahneye özel `cvs()` tuvalleri (harita, gökyüzü). Doku çizgisi ekranda 3 – 5 px kalsın.
- Tabela: `sign(text, w, h, { bg, fg })` (örnekteki `story.js`).
- Toz, buhar, sızıntı, mikroplar: `Smoke` (`fx.js`).
- `look.grain` (varsayılan .035) çok hafif bir film greni ekler.

## Tulumba nerede duruyor

Dışında kalanlar:

- **Yerel kontrast 0,011 (referans 0,013 – 0,031).** İnce ayrıntı az: duvarlar ve zemin düz boyalı bloklar, referanslarda ise her yüzeyde ince doku ve küçük nesneler var.
- **Titreme %0,25 (referans %1,8 – 7,3).** Ölçüm 180 × 320'ye küçültülmüş karede yapılıyor; orada film greni tamamen kayboluyor. Referansların titremesi kamera hareket ederken ince dokuların (kum, çimen, kar, kalabalık) ve sıkıştırmanın kaynamasından geliyor. Tulumba'nın boyalı dokuları sade. Bunu kapatmak için dokuyu "kirletmek" yerine setlere daha çok ayrıntı (kalabalık, yaprak, kar, toz) koymak doğru yol.
- **Mürekkep pikselleri %0,57.** Bkz. [cizgi.md](cizgi.md).
