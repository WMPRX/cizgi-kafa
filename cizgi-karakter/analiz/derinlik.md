# Derinlik

> **Nasıl okunur.** Bu rapor referans videoların kontrol kolajlarından (her videodan 2 sn arayla kareler) gözle çıkarıldı; ölçülen tek sayı vinyet (köşe / merkez parlaklığı, `renk.md`).

## Ne görülüyor

- **Arka plan yumuşak, karakter keskin.** Yakın planlarda arkadaki kalabalık, raflar, binalar hafifçe bulanık; geniş planlarda her şey net.
- **Ön plan nesnesi.** Planların bir kısmı yakındaki bir nesnenin yanından çekiliyor: bir ağaç gövdesi, bir zilin kenarı, bir korkuluk. Ön plan nesnesi bulanık.
- **Üç katman.** Ön plan (bulanık nesne ya da zemin), orta plan (karakterler, keskin), arka plan (set, yumuşak; gece gökyüzü, uzak dağlar, kalabalık).
- **Kafaların yeri.** Karakterlerin kafaları çoğunlukla karenin %25 – 60 yüksekliğinde; altyazı %70'te, yüzün altında kalıyor.
- **Kesit ve röntgen görüntüleri.** Mekanizmayı göstermek için duvarın, toprağın ya da vücudun içini açan planlar (borular, kuyu, akciğer). Tulumba'da toprağın kesiti: kuyu, çatlak lağım çukuru, sızıntı.
- **Belgeler ve yazılar yakın planda.** Mektup, harita, saat, kara tahta: tam ekran, okunur.

## Motorda

- `look.focus / coc / range`: odak mesafesi, bulanıklık çapı (1080 genişlikte px), net alanın derinliği. Yakın planda `coc` 6 – 9, geniş planda 0 – 3.
- Bir planın odağı yalnızca o plana aittir; bir sonraki plana geçerken kapatın.
- Vinyet `look.vignette` 0,4 civarı (köşe / merkez ≈ 0,85).
