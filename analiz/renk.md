# Renk

> **Nasıl okunur.** r01 – r04 dört referans Short (720 × 1280, 30 fps; 66 – 78 sn). "Tulumba" bu repodaki örnek video (`ornek/tulumba.mp4`). Hepsi aynı araçla, aynı ayarla ölçüldü: `python tools/olc.py video.mp4 out.json`. Kareler 1080 genişliğe ölçeklenir, altyazı bandı her ölçümden çıkarılır. ⚠ = referans aralığının dışında; sebebi raporun sonunda. Ham sayılar [`veri/`](veri/).

## Parlaklık ve doygunluk

| Ölçüm | r01 | r02 | r03 | r04 | Tulumba |
|---|---|---|---|---|---|
| Parlaklık %5 dilimi | 0,085 | 0,139 | 0,102 | 0,072 | 0,122 |
| Parlaklık ortancası | 0,355 | 0,420 | 0,400 | 0,360 | 0,337 ⚠ |
| Parlaklık %95 dilimi | 0,760 | 0,845 | 0,844 | 0,828 | 0,859 ⚠ |
| En koyu yüzeyler (çizgisiz %5) | 0,088 | 0,148 | 0,116 | 0,083 | 0,125 |
| Doygunluk ortancası (S) | 0,38 | 0,35 | 0,50 | 0,53 | 0,33 ⚠ |
| Renk yoğunluğu C*, ortanca | 17,8 | 24,1 | 26,5 | 24,8 | 25,3 |
| Renk yoğunluğu C*, %90 | 26,9 | 48,1 | 45,0 | 49,8 | 42,9 |
| Gölgenin rengi a* | 42 | 8 | 9 | 9 | 7 ⚠ |
| Gölgenin rengi b* | -62 | 3 | -1 | 7 | -8 |
| Köşe / merkez parlaklığı (vinyet) | 0,83 | 0,86 | 0,89 | 0,57 | 0,86 |

## Renk aileleri

Doygunlukla ağırlıklı, altı aile (`ton_*.json`). Referans kolajı: [`../referans/renk.jpg`](../referans/renk.jpg).

| Ölçüm | r01 | r02 | r03 | r04 | Tulumba |
|---|---|---|---|---|---|
| Kırmızı | %16,4 | %24,1 | %6,6 | %29,7 | %22,9 |
| Sarı-turuncu | %9,6 | %41,3 | %42,8 | %43,2 | %41,0 |
| Yeşil | %0,0 | %3,0 | %2,4 | %8,7 | %1,7 |
| Camgöbeği | %0,8 | %1,9 | %8,6 | %3,8 | %0,3 ⚠ |
| Mavi | %63,0 | %26,0 | %37,1 | %8,8 | %32,9 |
| Mor-pembe | %10,1 | %3,8 | %2,4 | %5,7 | %1,2 ⚠ |
| Sıcak toplam | %26,0 | %65,4 | %49,4 | %72,9 | %63,9 |
| Soğuk toplam | %63,8 | %27,9 | %45,7 | %12,6 | %33,2 |
| Karedeki en büyük aile (ortanca) | %74,1 | %57,1 | %77,1 | %52,8 | %66,3 |

## Ne söylüyor

- **İki büyük aile: sarı-turuncu ve mavi.** Kırmızı üçüncü (kırmızı giysiler, tuğla, fenerler). Yeşil, camgöbeği ve mor-pembe küçük kalıyor; mor en çok %10.
- **Doygunluk orta.** S ortancası 0,35 – 0,53, C* ortancası 18 – 27. Renkli ama "neon" değil; doygun renkler giysilerde ve ışıkta.
- **Parlaklık ortancası 0,36 – 0,42.** Gece sahneleri de koyu değil: zemin, duvar ve gökyüzü orta tonlarda.
- **En koyu yüzeyler saf siyah değil** (%5 dilimi 0,07 – 0,14). Gölgeler ortamın rengine kayıyor: gece mavi, iç mekânda ılık.
- **Vinyet hafif ile belirgin arası** (köşe / merkez 0,57 – 0,89).

## Kurallar

- Duvarlar ve zemin orta tonlarda: tuğla turuncu (`#c89a50`), sıva krem (`#e2d2a4`), parke taşı açık gri (`#a29c94`). Mor tuğla, lacivert parke taşı stilin dışında.
- **Turuncu kırmızıya kayar.** Motorun son geçişinde sRGB dönüşümü yok; boyanan renk doğrusal değeriyle gösteriliyor ve orta tonlar hem koyulaşıp hem kırmızıya kayıyor (`#b87a40`, 29° → ekranda ≈ 19°, "kırmızı"). Sıcak yüzeyleri istediğinizden 8 – 10° daha sarı boyayın ve `look.gamma` (1,2) ile orta tonları açın. Tulumba'nın ikinci finalinde kırmızı %52'ydi; bu düzeltmeyle aralığa girdi.
- Gökyüzü gece bile mavi (`#24347a` → `#7a86c8`), kömür karası değil.
- `look.sat` 0,9 – 1,0. Renk ışıktan ve giysiden gelsin; grade doygunluğu artırmasın (1,18'de S ortancası 0,60, C* 34 çıktı).
- `look.lift` nötre yakın (`[.085, .075, .105]`): morumsu bir taban bütün gölgeleri mora boyuyor.
- `look.vignette` 0,4 civarı (köşe / merkez ≈ 0,85).

## Tulumba nerede duruyor

Renk aileleri artık referansın kalıbında: sarı-turuncu %41, mavi %33, kırmızı %23. Dışında kalanlar:

- **Parlaklık ortancası 0,337 (referans 0,355 – 0,42) ve %95 dilimi 0,859 (≤ 0,845).** Hikâyenin tamamı gece geçiyor; referansların ikisi gündüz. Gece için 0,34 iyi bir değer.
- **Doygunluk ortancası 0,33 (referans 0,35 – 0,53).** `sat` 0,92 biraz düşük; bir sonraki hikâyede 1,0.
- **Camgöbeği %0,3, mor-pembe %1,2.** Küçük aileler beklenenden de küçük; gölge a* 7 (referans 8,5 – 42) da aynı şeyi söylüyor: gölgeler mavi ama morumsu değil.

Yolculuk: ilk taslak 0,17 parlaklık ve %14 mordu (zayıf dolgu, mor zemin ışığı, mor `lift`). Işık artırılınca parlaklık 0,26'ya çıktı ama kırmızı %52 oldu (turuncu tuğlalar sRGB dönüşümü olmadan kırmızıya kayıyor). Sarıya kaydırılmış boyalar, krem sıva cepheler ve `gamma` 1,22 ile bugünkü değerlere gelindi.
