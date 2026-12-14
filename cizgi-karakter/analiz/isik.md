# Işık

> **Nasıl okunur.** r01 – r04 dört referans Short (720 × 1280, 30 fps; 66 – 78 sn). "Tulumba" bu repodaki örnek video (`ornek/tulumba.mp4`). Hepsi aynı araçla, aynı ayarla ölçüldü: `python tools/olc.py video.mp4 out.json`. Kareler 1080 genişliğe ölçeklenir, altyazı bandı her ölçümden çıkarılır. ⚠ = referans aralığının dışında; sebebi raporun sonunda. Ham sayılar [`veri/`](veri/).

## Özet

| Ölçüm | r01 | r02 | r03 | r04 | Tulumba |
|---|---|---|---|---|---|
| Kontrast (parlaklığın %95 − %5 dilimi) | 0,684 | 0,700 | 0,737 | 0,768 | 0,723 |
| Parlak piksel (> 0,92) | %0,56 | %1,97 | %2,16 | %1,65 | %2,29 ⚠ |
| Işık kaynağı görünen kareler | %48,3 | %78,1 | %63,9 | %73,0 | %75,7 |
| Sıcak (doygun piksellerde) | %26,7 | %71,7 | %58,2 | %81,2 | %61,4 |
| Soğuk (doygun piksellerde) | %70,3 | %19,8 | %22,4 | %2,8 | %38,0 |
| Sıcak ve soğuk aynı karede | %61,1 | %47,1 | %41,4 | %33,6 | %35,1 |
| Hale, kaynaktan 10 px | 0,75 | 0,67 | 0,24 | 0,43 | 0,77 ⚠ |
| Hale, 20 px | 0,56 | 0,57 | 0,65 | 0,50 | 0,71 ⚠ |
| Hale, 40 px | 0,36 | 0,57 | 0,58 | 0,53 | 0,48 |

"Işık kaynağı görünen kare": karede parlaklığı 0,92'nin üstünde, karenin en az %0,15'ini tutan bitişik bir leke var (lamba, pencere, ay, güneş, mum). "Sıcak / soğuk": doygun piksellerde (S > 0,25) kırmızı-turuncu-sarı ve camgöbeği-mavi payı. "Hale": en büyük kaynağın kenarından 10 / 20 / 40 px ötedeki halkada parlaklığın ortancası.

## Ne söylüyor

- **Her sette görünen bir ana ışık.** Karelerin %48 – 78'inde ışık kaynağı görünüyor: sokak lambası, mum, ocak ateşi, pencere, ay, gün batımı. Gece videolarında bile (r01 kar fırtınası) kamyon farları, kabin lambası.
- **Kontrast yüksek ama gece okunur.** Kontrast 0,68 – 0,77; parlaklık ortancası 0,36 – 0,42 (`renk.md`). Gece bir lacivert-mavi, kömür karası değil: yüzler, giysiler, duvarlar okunuyor.
- **Sıcak ve soğuk birlikte.** Ana ışık sıcak (sarı, turuncu), ortam soğuk (mavi gece, mavi gökyüzü). r04 gibi iç mekân ağırlıklı bir video %81 sıcak olabiliyor; r01 gibi kar gecesi %70 soğuk. Videonun bütününde ikisi de var.
- **Parlak piksel az.** %0,6 – 2,2: lamba camı, alev, güneş. Işıklı pencereler parlak ama yanık değil.
- **Hale geniş.** Kaynağın kenarından 40 px ötede bile parlaklık 0,36 – 0,58.
- **Kafalar top gibi ışık alıyor** (`karakter.md`): ana ışık tarafı beyaz / krem / şeftali, karşı taraf ortamın renginde bir gölge hilali, tepede ince bir kenar ışığı.

## Motorda

- Ana ışık bir `PointLight` (`decay 1, distance 0`, `castShadow`) ya da uzak kaynaklar için `SpotLight` (`decay 0`). Sıcak ışık sarıya yakın: `#ffdc9a` (mum `#ffe0a8`). Turuncu-pembe ışık mavi dolguyla karışınca duvarları mora çeviriyor.
- Dolgu bir `HemisphereLight`: gökyüzü rengi açık mavi-leylak (`#a8b0e8`), zemin rengi ılık kahve (`#7a6450`); gücü 2,6 – 3,6. Zemin rengi mor olursa bütün gölgeler mor olur.
- Işık saçan her şey 1'in üstünde renk alır (`HDR(r, g, b)`) ve yalnızca o parlar. Pencere için 1 civarı (`HDR(.92, .68, .36)`), alev ve lamba camı için 3 – 4.
- Karakterin ışığı `draw({ lit, key, keyA, shade, core, bounce })` ile sete uydurulur; `castFrom(lamba)` gölgesini ana ışığın tersine düşürür.

## Tulumba nerede duruyor

Kontrast (0,72), ışık kaynağı görünen kareler (%76) ve sıcak / soğuk dengesi referans aralığında. Dışında kalanlar:

- **Parlak piksel (%2,3; referans %0,6 – 2,2) ve yakın hale (10 / 20 px'te 0,77 / 0,71).** Sınırın hemen üstü: ışıklı pencereler ve kazan ateşinin ağzı yakın planlarda büyük. Bir sonraki hikâyede pencere HDR değeri 0,8 civarına inebilir.

Önceki sürümlerden: ilk taslakta pencereler `HDR(1,45, 1,0, 0,45)` idi ve parlak piksel %3,5 çıktı; değer 1'e yakın tutulunca aralığa yaklaştı.
