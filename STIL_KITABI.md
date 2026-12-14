# Çizgi karakter stili: ölçülmüş stil kitabı

Kaynak: yuvarlak kafalı, fıçı gövdeli, çubuk bacaklı çizgi film karakterlerinin ışıklı bir 3B dünyada oynadığı bu tarzda dört Short. Videolar yalnızca stil çalışması için kullanıldı; repoda yok, raporlarda `r01` – `r04` olarak geçiyorlar. Ölçüm işlenmiş birkaç küçük kare [`referans/`](referans/) klasöründe.

| # | Süre | Konu türü | Ses |
|---|---|---|---|
| r01 | 74,0 sn | Kar fırtınasında bir çekici şoförü (gece, dış mekân) | İngilizce anlatıcı |
| r02 | 77,5 sn | Bir hapishane kaçağı (iç mekân, sıcak ışık) | Korece dublaj, İngilizce altyazı |
| r03 | 66,2 sn | Çölde bir ağaca asılan mektuplar (gündüz → gece) | İngilizce anlatıcı |
| r04 | 68,0 sn | Bir yargıç, bir zil ve mürekkep (iç mekân, kalabalık) | İngilizce anlatıcı |

Hepsi 720 × 1280, 30 fps. Konu konu ayrıntılı raporlar [`analiz/`](analiz/) klasöründe, ham sayılar [`analiz/veri/`](analiz/veri/) içinde; bu dosya onların özeti. Bütün ölçümler tek araçla yapıldı: `python tools/olc.py video.mp4 out.json`. Aynı aracı kendi taslağınızda çalıştırıp bu tablolarla karşılaştırın.

## 1. Metin (ses) kalıbı

Ayrıntı: [analiz/metin.md](analiz/metin.md).

- **Hız:** İngilizce 3,16 – 3,72 kelime/sn; Korece dublaj 2,66. Türkçe için hedef 2,5 – 2,9.
- **İlk kelime 0,0 sn'de.** En uzun boşluk 0,42 – 0,52 sn.
- **Kanca:** tek cümlelik paradoks. "To catch a thief, the judge made five men touch a bell in the dark."
- **Biri güler ya dalga geçer:** dört videonun dördünde. Alıntıyı aynı anlatıcı okur.
- **"You see," dönüşü** sürenin %69 – 77'sinde, mekanizmayı tek cümlede açar. Türkçesi **"Bakın,"** (ilk kez kurulumda da kullanılabilir).
- **Kapanış kancaya döner:** "The bell never rang. It didn't have to."

## 2. Karakter

Ayrıntı: [analiz/karakter.md](analiz/karakter.md), kolaj: [referans/karakter.jpg](referans/karakter.jpg).

| Ölçü | Referans | Motor (`toon.js`) |
|---|---|---|
| Kafa y / g | 0,89 – 0,92 | 0,92 |
| Kafa / boy | %29 – 31 | %30 |
| Boy | 3,2 – 3,4 kafa | 3,3 |
| Gövde | ≈ 1 kafa yüksek, 0,8 – 1,0 kafa geniş | 1 × 0,9 |
| Bacak / boy | %41 – 45 | %42 |
| Gözler (kafanın tepesinden) | %55 – 57 | %57 |
| Ağız | %74 – 82 | %77 |
| Gözler arası | ≈ 0,26 kafa genişliği | 0,28 |

- Yüz AŞAĞIDA, alın geniş ve boş.
- Kafa top gibi gölgeli: aydınlık taraf beyaz / krem / şeftali, karşı tarafta ortamın renginde (gece mor) bir gölge hilali, tepede ince parlak bir yay.
- Dış çizgi koyu kahve-siyah, altta yaklaşık iki kat kalın.
- Göz tipleri: nokta (sakin), kapak çizgisi + yarım disk (alaycı, yorgun), halka + nokta (şok), kapalı yay (kahkaha). Kalın kaşlar. Sakal noktası, çil, ter damlası.
- Fıçı gövde silindir gibi gölgeli, giysi üstüne boyanmış. Uzun ince çubuk bacaklar, top eller, kısa kol tüpü.

## 3. Kamera

Ayrıntı: [analiz/hareket.md](analiz/hareket.md), kolaj: [referans/kamera.jpg](referans/kamera.jpg).

- **Bu stil keser:** dakikada 5,4 – 23,8 kesme, plan ortancası 1,9 – 10 sn. Kesme bir kelimenin üstünde.
- **Planın içinde:** itme (%32 – 51 adım), çekme (%16 – 29), yana kayma (%49 – 75), durma (%17 – 47). Kilitli plan var; bütün videoyu tek hareket taşımıyor.
- **İtme yavaş** (kare başına %0,20 – 0,46), **çekme hızlı** (%0,49 – 0,74).
- **Hafif yatma:** %90 dilimi 0,14 – 0,64° / kare.

## 4. Işık ve renk

Ayrıntı: [analiz/isik.md](analiz/isik.md), [analiz/renk.md](analiz/renk.md), kolaj: [referans/renk.jpg](referans/renk.jpg).

- Her sette görünen bir sıcak ana ışık; karelerin %48 – 78'inde ışık kaynağı var.
- Kontrast 0,68 – 0,77, parlaklık ortancası 0,36 – 0,42: gece bile okunur.
- Sarı-turuncu ve mavi iki büyük aile, kırmızı üçüncü; mor-pembe ≤ %10.
- Doygunluk orta: S ortancası 0,35 – 0,53, C* 18 – 27.
- Parlak piksel %0,6 – 2,2.

## 5. Çizgi ve doku

Ayrıntı: [analiz/cizgi.md](analiz/cizgi.md), [analiz/doku.md](analiz/doku.md), [analiz/derinlik.md](analiz/derinlik.md).

- Dünyanın çizgileri ince (%63 – 81'i ≤ 4 px), karakterin dış çizgisi en kalın.
- Büyük yüzeylerin hepsinde desen; referansların dokusu ayrıntılı (kum, çimen, halı, kalabalık).
- Yakın planda arka plan yumuşak; mekanizma için kesit / röntgen planları; belgeler tam ekran.

## 6. Altyazı

Ayrıntı: [analiz/altyazi.md](analiz/altyazi.md), kolaj: [referans/altyazi.jpg](referans/altyazi.jpg).

- 1 – 3 kelime, beyaz, çok kalın yuvarlak sans, ince koyu kontur ve gölge.
- Yüksekliğin %70'inde (ortanca 0,697 – 0,702), yazı yüksekliği 38 – 68 px (1080 genişlikte).
- Belirme animasyonu yok.

## 7. Ölçüm tablosu: referanslar ve örnek video

Örnek video Tulumba (`ornek/tulumba.mp4`, 1080 × 1920) aynı araçla ölçüldü. ⚠ = referans aralığının dışında.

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
| Kontrast (parlaklığın %95 − %5 dilimi) | 0,684 | 0,700 | 0,737 | 0,768 | 0,723 |
| Parlak piksel (> 0,92) | %0,56 | %1,97 | %2,16 | %1,65 | %2,29 ⚠ |
| Işık kaynağı görünen kareler | %48,3 | %78,1 | %63,9 | %73,0 | %75,7 |
| Sıcak (doygun piksellerde) | %26,7 | %71,7 | %58,2 | %81,2 | %61,4 |
| Soğuk (doygun piksellerde) | %70,3 | %19,8 | %22,4 | %2,8 | %38,0 |
| Sıcak ve soğuk aynı karede | %61,1 | %47,1 | %41,4 | %33,6 | %35,1 |
| Hale, kaynaktan 10 px | 0,75 | 0,67 | 0,24 | 0,43 | 0,77 ⚠ |
| Hale, 20 px | 0,56 | 0,57 | 0,65 | 0,50 | 0,71 ⚠ |
| Hale, 40 px | 0,36 | 0,57 | 0,58 | 0,53 | 0,48 |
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
| Kırmızı | %16,4 | %24,1 | %6,6 | %29,7 | %22,9 |
| Sarı-turuncu | %9,6 | %41,3 | %42,8 | %43,2 | %41,0 |
| Yeşil | %0,0 | %3,0 | %2,4 | %8,7 | %1,7 |
| Camgöbeği | %0,8 | %1,9 | %8,6 | %3,8 | %0,3 ⚠ |
| Mavi | %63,0 | %26,0 | %37,1 | %8,8 | %32,9 |
| Mor-pembe | %10,1 | %3,8 | %2,4 | %5,7 | %1,2 ⚠ |
| Sıcak toplam | %26,0 | %65,4 | %49,4 | %72,9 | %63,9 |
| Soğuk toplam | %63,8 | %27,9 | %45,7 | %12,6 | %33,2 |
| Karedeki en büyük aile (ortanca) | %74,1 | %57,1 | %77,1 | %52,8 | %66,3 |
| Çizgi kalınlığı, ortanca (px) | 3,8 | 3,8 | 3,8 | 3,8 | 3,8 |
| Çizgi kalınlığı, %75 (px) | 7,6 | 3,8 | 3,8 | 7,6 | 3,8 |
| İnce (≤ 4 px) | %70,3 | %80,8 | %80,9 | %62,9 | %78,8 |
| Orta (4 – 8 px) | %19,3 | %14,1 | %12,7 | %23,7 | %11,2 ⚠ |
| Kalın (> 8 px) | %10,4 | %5,2 | %6,4 | %13,4 | %10,0 |
| Mürekkep pikselleri | %0,99 | %1,43 | %3,10 | %1,88 | %0,57 ⚠ |
| Altyazı yeri (yüksekliğin oranı) | 0,697 | 0,702 | 0,697 | 0,698 | 0,697 |
| Altyazı yüksekliği (px, 1080) | 52 | 60 | 68 | 38 | 46 |
| Altyazı genişliği | 0,336 | 0,407 | 0,383 | 0,354 | 0,343 |

**Referans aralığında:** kesme sıklığı ve plan uzunluğu, itme / çekme / durma payları, itme hızı, kontrast, ışık kaynağı görünen kareler, sıcak / soğuk dengesi, renk aileleri (sarı-turuncu %41, mavi %33, kırmızı %23), ince çizgiler, altyazının yeri ve boyu.

**Dışında kalanlar** (ayrıntı her raporun sonunda):

- Parlaklık ortancası 0,337: hikâyenin tamamı gece; referansların ikisi gündüz.
- Yana kayma 6,8 px / kare ve dönme 0,131° / kare: karakteri izleyen bir kamera hareketi yok; birkaç planda daha `roll` yeter.
- Titreme %0,25, mürekkep %0,57 ve yerel kontrast 0,011: referansların setleri çok daha ayrıntılı (kalabalık, mobilya, kum, çimen). Bir sonraki hikâyede setlere ayrıntı eklemek üçünü de yükseltir.
- Parlak piksel %2,3, yakın hale ve %95 parlaklık dilimi biraz yüksek: yakın planlarda büyük ışıklı pencereler.
- Doygunluk 0,33: `sat` 0,92 biraz düşük.
- Camgöbeği %0,3, mor-pembe %1,2 ve gölgenin a* değeri 7: küçük aileler referanstan da küçük; gölgeler mavi ama morumsu değil.

**Sürümler:** ilk taslak (parlaklık 0,17, mor %14, geri çekme %10) → ışık ve kamera düzeltmeleri (parlaklık 0,26, kırmızı %52) → sarıya kaydırılmış boyalar, sıva cepheler, `gamma` (bugünkü tablo).

## 8. Ölçümün göremedikleri (Tulumba'yı yaparken bulunanlar)

| Sorun | Sebep | Çözüm |
|---|---|---|
| Harita yakın planında kamera Snow'un kafasının içindeydi | Kart karakter tam kameranın önünde | O plan için `toon.hide()`, yalnızca `Arm3D` kalıyor |
| Bir kamera anahtarı zamanda geri gitti, plan bozuldu | `W('o')` metindeki İLK "o"yu buldu | Seyrek bir kelimeye bağla (`W('tulumbadan', 2)`); `CamPath` artık sıralamayı denetliyor |
| Kanca 20 kelime atlanmış saatlerle geldi | Whisper'a `initial_prompt` verilmişti | `initial_prompt` yok |
| "1854" yerine "1874" duyuldu, ilk kelime 0,9 sn'de | Sayı rakamla okunuyordu | TTS metninde sayı yazıyla; ilk kelime ses başlangıcına sabitleniyor |
| `bosluk_kes` hiç boşluk bulamadı | TTS boşlukları sessiz değil, nefes var | Kelime aralarında 22 dB düşen yerler de boşluk sayılıyor |
| Sahneler koyu ve mordu (parlaklık 0,17, mor %14) | Zayıf dolgu, mor zemin rengi, mor `lift`, turuncu-pembe lambalar | Dolgu 2,6 – 3,6, zemin rengi kahve, nötr `lift`, `#ffd08a` lambalar |
| Kırmızı %51 – 52 | Son geçişte sRGB dönüşümü yok: boyanan turuncu ekranda kırmızıya kayıyor; bütün cepheler tuğla | Sıcak yüzeyler 8 – 10° daha sarı, tuğla ile krem sıva dönüşümlü, `look.gamma` 1,22 |
| Parlaklık ortancası 0,26 (ışık artırıldıktan sonra da) | Orta tonlar doğrusal değerle gösterilince batıyor | `look.gamma` ile orta tonları açmak; ışığı daha da artırmak yalnızca parlakları yakıyor |
| Pencereler karenin dörtte birini yakıyordu | Pencere HDR değeri 1,45 | Pencere ≈ 1, yalnızca alev ve lamba camı 3 – 4 |
