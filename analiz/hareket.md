# Hareket: kamera, kesme, dönme, titreme

> **Nasıl okunur.** r01 – r04 dört referans Short (720 × 1280, 30 fps; 66 – 78 sn). "Tulumba" bu repodaki örnek video (`ornek/tulumba.mp4`). Hepsi aynı araçla, aynı ayarla ölçüldü: `python tools/olc.py video.mp4 out.json`. Kareler 1080 genişliğe ölçeklenir, altyazı bandı her ölçümden çıkarılır. ⚠ = referans aralığının dışında; sebebi raporun sonunda. Ham sayılar [`veri/`](veri/).

Kesmeler kare farkının yerel medyana göre sıçradığı yerlerde bulunuyor (her biri gözle doğrulandı). Kamera hareketi 10 kare arayla, ORB noktaları ve `estimateAffinePartial2D` ile ölçülüyor: ölçek değişimi itme / çekme, kayma yana kaydırma, açı dönme. Ölçek ve kayma eşiğin altındaysa adım "duran" sayılıyor.

## Özet

| Ölçüm | r01 | r02 | r03 | r04 | Tulumba |
|---|---|---|---|---|---|
| Kesme sayısı | 12 | 11 | 6 | 27 | 12 |
| Dakikada kesme | 9,7 | 8,5 | 5,4 | 23,8 | 19,5 |
| Plan uzunluğu, ortanca (sn) | 4,77 | 5,52 | 10,00 | 1,87 | 2,33 |
| Plan uzunluğu, %10 dilimi (sn) | 3,20 | 0,80 | 2,25 | 0,53 | 1,07 |
| Plan uzunluğu, %90 dilimi (sn) | 9,93 | 12,84 | 16,12 | 4,48 | 4,92 |
| Kameranın durduğu adımlar | %16,9 | %47,2 | %17,7 | %33,3 | %34,7 |
| İçeri itme olan adımlar | %49,9 | %31,6 | %51,1 | %36,2 | %40,3 |
| Geri çekme olan adımlar | %29,1 | %15,6 | %26,9 | %25,7 | %17,8 |
| Yana kayma olan adımlar | %74,7 | %48,7 | %73,5 | %54,9 | %64,0 |
| İtme hızı (kare başına %) | 0,464 | 0,362 | 0,304 | 0,202 | 0,257 |
| Çekme hızı (kare başına %) | 0,615 | 0,492 | 0,736 | 0,555 | 0,610 |
| Yana kayma, %90 dilim (px / kare) | 8,5 | 13,9 | 24,9 | 10,9 | 6,8 ⚠ |
| Dönen adımlar | %61,7 | %37,5 | %64,7 | %47,7 | %42,6 |
| Dönme, %90 dilim (° / kare) | 0,264 | 0,149 | 0,638 | 0,144 | 0,131 ⚠ |
| Titreyen pikseller | %2,56 | %5,57 | %7,32 | %1,77 | %0,25 ⚠ |

Referans kolajı (plan uzunlukları): [`../referans/kamera.jpg`](../referans/kamera.jpg).

## Ne söylüyor

- **Bu stil keser.** Dakikada 5 – 24 kesme. r03 uzun, akan planlarla anlatıyor (ortanca 10 sn), r04 hızlı bir kurgu (ortanca 1,9 sn). Kesme her zaman bir kelimenin üstüne düşüyor; çoğu bir cümlenin başında.
- **Kamera her planda başka şey yapıyor.** Adımların %32 – 51'inde içeri itiyor, %16 – 29'unda geri çekiyor, %49 – 75'inde yana kayıyor ve %17 – 47'sinde duruyor. Yani sabit bir plan da stilde var (r02'nin park sahnesi baştan sona kilitli), ama bütün video hiçbir zaman tek bir hareketle akmıyor.
- **Geri çekme hızlı, itme yavaş.** Çekme kare başına %0,49 – 0,74 (bir "açılış"), itme %0,20 – 0,46 (bir "yaklaşma").
- **Hafif yatma.** Adımların %38 – 65'inde görüntü biraz dönüyor (%90 dilimi 0,14 – 0,64° / kare): gerilimli bir anda kamera 2 – 4° yatıyor.
- **Titreme.** Kareden kareye titreyen piksellerin payı %1,8 – 7,3. Bunun kaynağı ince dokular (kum, çimen, kar, kalabalık) ve sıkıştırma; kamera hareket ettikçe ince ayrıntı "kaynıyor".

## Kurallar

- Plan uzunluğunu metin belirler: her cümle (bazen cümlenin yarısı) bir plan. 35 – 75 sn'lik bir Short'ta 6 – 27 kesme.
- Her planın bir hareketi var: `creep` pozitif (itme, %0,2 – 0,45 / kare), negatif (çekme, %0,5 – 0,7 / kare) ya da sıfır (kilitli plan). Çekmeyi bir "açılış" anında kullanın: geniş sokağın görünmesi, mekanizmanın ortaya çıkması.
- `drift` .1 – .26 ile yana kayma; gerilimli vuruşta `roll` 2 – 4°.
- Bir set değişimi `whip` (hareket bulanıklığıyla), set içinde plan değişimi `cut` ya da `glide`.

## Tulumba nerede duruyor

Kesme sıklığı, plan uzunluğu, itme / çekme / durma payları ve itme hızı referans aralığında. Dışında kalanlar:

- **Yana kayma (%90 dilimi 6,8 px / kare; referans 8,5 – 25).** Referanslardaki hızlı kaymalar çoğunlukla bir karakteri izleyen ya da bir sahneyi tarayan kamera hareketleri; Tulumba'da kamera yürüyen bir karakteri izlemiyor. Bir sonraki hikâyede en az bir "izleyen" plan (karakterle birlikte yürüyen kamera) bu sayıyı getirir.
- **Dönme (%90 dilimi 0,131° / kare; referans 0,144 – 0,64).** Sınırın hemen altında; birkaç planda daha 3 – 4° `roll` yeter.
- **Titreme (%0,25; referans %1,8 – 7,3).** Bkz. [doku.md](doku.md): referansların titremesi ince dokudan ve sıkıştırmadan geliyor, kamera hareketinden değil.

İlk taslakta kamera neredeyse yalnızca içeri itiyordu (geri çekme %10, duran adım %48). Dört planda negatif `creep` (-0,5) ve daha geniş `drift` ile çekme %18'e, duran adım %35'e geldi.
