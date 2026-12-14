# Çizgi

> **Nasıl okunur.** r01 – r04 dört referans Short (720 × 1280, 30 fps; 66 – 78 sn). "Tulumba" bu repodaki örnek video (`ornek/tulumba.mp4`). Hepsi aynı araçla, aynı ayarla ölçüldü: `python tools/olc.py video.mp4 out.json`. Kareler 1080 genişliğe ölçeklenir, altyazı bandı her ölçümden çıkarılır. ⚠ = referans aralığının dışında; sebebi raporun sonunda. Ham sayılar [`veri/`](veri/).

## Özet

| Ölçüm | r01 | r02 | r03 | r04 | Tulumba |
|---|---|---|---|---|---|
| Çizgi kalınlığı, ortanca (px) | 3,8 | 3,8 | 3,8 | 3,8 | 3,8 |
| Çizgi kalınlığı, %75 (px) | 7,6 | 3,8 | 3,8 | 7,6 | 3,8 |
| İnce (≤ 4 px) | %70,3 | %80,8 | %80,9 | %62,9 | %78,8 |
| Orta (4 – 8 px) | %19,3 | %14,1 | %12,7 | %23,7 | %11,2 ⚠ |
| Kalın (> 8 px) | %10,4 | %5,2 | %6,4 | %13,4 | %10,0 |
| Mürekkep pikselleri | %0,99 | %1,43 | %3,10 | %1,88 | %0,57 ⚠ |

Çizgi: çevresinden en az 40 / 255 koyu (9 px'lik black-hat) ve parlaklığı 0,25'in altındaki pikseller; kalınlık mesafe dönüşümüyle (1080 genişlikte px). 720p referanslarda en küçük ölçülebilen kalınlık 3,8 px'tir, bu yüzden ortanca hep 3,8 çıkıyor; fark dağılımın kuyruğunda.

## Ne söylüyor

- **Dünyanın çizgisi ince.** Çizgilerin %63 – 81'i 4 px'ten ince. Nesnelerin dış hatları ve büyük kırımlar çiziliyor; doku çizgileri (tuğla derzi, tahta arası) daha açık ve ince.
- **Karakterin dış çizgisi en kalın çizgi.** Kafanın altında ve ışığın uzağında 8 – 12 px; "kalın" çizgilerin (%5 – 13) çoğu karakterlerden geliyor.
- **Mürekkep payı %1 – 3.** Ayrıntılı setlerde (r03'ün çölü ve okul sınıfı) en çok.

## Motorda

- Dünyanın çizgisi `post.js` mürekkep geçişinden: derinlik sıçramaları ve normal kırımları, yakında 4,2 px, uzakta 2,6 px (1080 genişlikte). Lens bulanıklığından önce çiziliyor.
- Karakterin dış çizgisi `toon.js`: üstte `THIN` (7,5 birim ≈ kafa genişliğinin %2,3'ü), altta ve ışığın uzağında `THIN + HEAVY`.
- Boyalı dokulardaki çizgiler yüzeyin koyu bir tonu, asla siyah değil.

## Tulumba nerede duruyor

İnce çizgilerin payı (%79) referans aralığında. Dışında kalanlar:

- **Mürekkep pikselleri %0,57 (referans %1 – 3,1) ve orta çizgiler %11,2 (≥ %12,7).** Referansların setleri daha kalabalık: kalabalık sahneler, raflar, mobilya, desenli zeminler; her nesne kendi dış çizgisini getiriyor. Tulumba'nın sokakları sade. Bir sonraki hikâyede setlere daha çok küçük nesne (tabela, fıçı, kasa, korkuluk, kalabalık) koymak bu sayıyı yükseltir. Mürekkep kalınlığı 3,4 / 2,2 px'ten 4,2 / 2,6 px'e çıkarıldı.
