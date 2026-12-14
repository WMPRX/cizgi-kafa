# Analiz raporları

Bu klasör, stilin sayılara dökülmüş hâli. Her rapor bir konuyu alıyor: önce dört referans videoda ölçüyor, sonra aynı ölçümü örnek videoda (Tulumba) yapıyor, hedef aralığı ve kuralları yazıyor.

| Rapor | Konu |
|---|---|
| [metin.md](metin.md) | Anlatım hızı, kanca, "Bakın," dönüşü, kapanış |
| [karakter.md](karakter.md) | Kafa, yüzün yeri, göz tipleri, gövde, bacaklar, top gibi gölge |
| [hareket.md](hareket.md) | Kesmeler, plan uzunluğu, itme / çekme / kayma / durma, yatma, titreme |
| [isik.md](isik.md) | Ana ışık, kontrast, sıcak / soğuk, hale |
| [renk.md](renk.md) | Parlaklık, doygunluk, renk aileleri, gölgenin rengi, vinyet |
| [cizgi.md](cizgi.md) | Çizgi kalınlığı, mürekkep payı |
| [derinlik.md](derinlik.md) | Alan derinliği, ön plan, kesit planları |
| [doku.md](doku.md) | Yüzeylerin ayrıntısı, desen, yazılar |
| [altyazi.md](altyazi.md) | Altyazının yeri, boyu, görünüşü |

Kısa özet: [../STIL_KITABI.md](../STIL_KITABI.md). Ölçüm işlenmiş kareler: [../referans/](../referans/). Ham sayılar: [veri/](veri/).

## Neyi, nasıl ölçtük

- **Referans:** bu tarzda dört Short, toplam 286 sn, 8.572 kare, 720 × 1280. Videolar repoda yok; raporlarda `r01` – `r04`.
- **Örnek video:** Tulumba (37,0 sn, 1080 × 1920).
- **Araç:** `tools/olc.py`. Kesmeler kare farkından; kamera hareketi 10 kare arayla ORB + afin tahminiyle; ışık, renk, çizgi ve altyazı saniyede 2 karede. Kareler 1080 genişliğe ölçekleniyor; altyazı bandı bulunup her ölçümden çıkarılıyor (yoksa beyaz yazı "ışık", konturu "çizgi" sayılır).
- **Elle ölçülenler:** karakter oranları (cetvel çizgileri) ve metin kalıbı (Whisper kelime saatleri).

## Tulumba nerede duruyor

Bütün ölçüler [../STIL_KITABI.md](../STIL_KITABI.md) → "Ölçüm tablosu"nda. Kesme sıklığı, plan uzunluğu, itme / çekme / durma, kontrast, ışık kaynakları, renk aileleri (sarı-turuncu %41, mavi %33, kırmızı %23), ince çizgiler ve altyazı referans aralığında. Dışında kalanlar ve sebepleri:

| Ölçü | Referans | Tulumba | Sebep |
|---|---|---|---|
| Parlaklık ortancası | 0,355 – 0,42 | 0,337 | Hikâyenin tamamı gece; referansların ikisi gündüz |
| Yana kayma (%90) | 8,5 – 25 px / kare | 6,8 | Karakteri izleyen kamera hareketi yok |
| Titreme | %1,8 – 7,3 | %0,25 | Referansların ince dokusu ve sıkıştırması; boyalı dokular sade |
| Mürekkep pikselleri, yerel kontrast | %1 – 3,1; 0,013 – 0,031 | %0,57; 0,011 | Setler referanslardan sade (kalabalık, mobilya, desen az) |
| Parlak piksel | %0,6 – 2,2 | %2,3 | Yakın planlarda büyük ışıklı pencereler |
| Doygunluk (S) | 0,35 – 0,53 | 0,33 | `sat` 0,92; 1,0 yeterdi |

## Ölçümün göremediği

Ölçüm doğru aralığa getiriyor ama her şeyi görmüyor. Tulumba'da sayılar tuttuktan sonra izleyince bulunanlar: kameranın bir yakın planda karakterin kafasının içinde olması, bir kamera anahtarının yanlış kelimeye bağlanıp zamanda geri gitmesi, kafaların kadrajın tepesinde kesilmesi. Hepsinin sebebi ve çözümü [../STIL_KITABI.md](../STIL_KITABI.md) sonundaki tabloda.
