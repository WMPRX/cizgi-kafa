# Karakter

> **Nasıl okunur.** Ölçüler referans videoların duraklatılmış karelerinde, kafanın ve gövdenin üstüne cetvel çizgileri konarak elle alındı (r02, r03, r04'ten 11 karakter, ön ve 3/4 görünüş). Ham sayılar [`veri/kafa_referans.json`](veri/kafa_referans.json). Ölçüm işlenmiş kareler: [`../referans/karakter.jpg`](../referans/karakter.jpg). "Tulumba" sütunu motorun (`engine/src/toon.js`) çizdiği ölçüler.

## Oranlar

| Ölçü | Referans | Tulumba (toon.js) |
|---|---|---|
| Kafa yüksekliği / genişliği | 0,89 – 0,92 | 0,92 (326 × 300) |
| Kafa yüksekliği / boy | %29 – 31 | %30 |
| Boy (kafa cinsinden) | 3,2 – 3,4 | 3,3 |
| Gövde yüksekliği | ≈ 1 kafa | 1 kafa (286 – 582) |
| Gövde genişliği | 0,8 – 1,0 kafa genişliği | 0,9 (`bodyW` ile 0,85 – 1,05) |
| Bacak uzunluğu / boy | %41 – 45 | %42 |
| Bacak / kol kalınlığı | ≈ 0,063 kafa genişliği | 0,058 (19 / 326) |
| Gözlerin yeri (kafanın tepesinden) | %55 – 57 | %57 |
| Ağzın yeri | %74 – 82 | %77 |
| Gözler arası | ≈ 0,26 kafa genişliği | 0,28 |

**En belirgin işaret: yüz aşağıda.** Gözler kafanın ortasının biraz altında, ağız alt dörtte birde; üstte geniş, boş bir alın kalıyor. Yüzü ortaya koyan her çizim bu stilden çıkıyor.

## Kafa

- Neredeyse daire, biraz basık. Baktığı yöne doğru hafifçe şişiyor (3/4 görünüş).
- **Top gibi gölgeli, düz değil:**
  - aydınlık taraf beyaz ya da krem; sıcak, güçlü bir ışığın altında şeftali (r02'de aydınlık taraf RGB 239, 201, 141);
  - uzak tarafta ve altta yumuşak bir gölge hilali; rengi ortamın rengini alıyor, gece belirgin mor (r04'te RGB 96, 71, 117);
  - aydınlık tepede ince, parlak bir kenar ışığı yayı.
- Dış çizgi koyu kahve-siyah (`#1f1719`), üstte ince (~%2,4 kafa genişliği), altta ve ışığın uzağında yaklaşık iki katı.

## Yüz

| Göz tipi | Ne zaman |
|---|---|
| Nokta göz | sakin, nötr, gülerken |
| Göz kapağı çizgisi + altında yarım disk | kendinden emin, yorgun, alaycı |
| İki beyaz halka + ortada nokta | şok, korku |
| Kapalı yay | kahkaha, mutluluk |

- Kaşlar kalın, uçları incelen; her ifadede görünüyor (şapka kaşı örtmez).
- Ağız küçük: çizgi, yay, dişli sırıtış ya da açık "o".
- Ekler: sakal noktaları, çil, terleme damlası, yanak kızarıklığı, bıyık.
- Motorun ifade listesi: `neutral`, `deadpan`, `smile`, `smug`, `focused`, `angry`, `proud`, `surprised`, `worried`, `laugh`, `grin`, `squint`, `sad`. Hepsi tek sayfada: `node engine/faces.mjs <story>`.

## Gövde ve uzuvlar

- Gövde kısa bir fıçı / teneke kutu: köşeleri yuvarlak, silindir gibi gölgelenmiş (ışığa bakan tarafta açık bir şerit, uzak kenar koyu).
- Giysi gövdenin üstüne boyanmış: kemer ve toka, düğmeler, askı, yelek, önlük, yaka, kravat; çizgili, puantiyeli, kareli kumaş.
- Bacaklar uzun, ince, koyu çubuklar; ayaklar küçücük.
- Kollar çubuk, kalçaya kadar iniyor; eller top (koyu ya da beyaz eldivenli). Kolun omuz tarafında giysi renginde kısa bir kol tüpü.
- Etek / elbise / cübbe gövdeyi aşağı uzatıyor (`body: 'dress'`).

## Hareket

- Oynamayan karakter durur; nefes ya da sallanma döngüsü yok. 0,9 – 2,4 sn'de bir göz kırpar (dört kare) ve her ifade değişiminde bir kez.
- İfade vuruşla değişir: aynı planda bile sakin → şok → sırıtış.
- Oyunculuk kelimesinden iki kare önce başlar.
- Konuşan karakterin ağzı yalnızca kendi alıntı cümlesinde oynar (`flap`).
