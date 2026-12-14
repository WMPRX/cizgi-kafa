# Altyazı

> **Nasıl okunur.** `tools/olc.py` altyazıyı her karede beyaz yazı + koyu kontur olarak buluyor; yer ve boyut 1080 genişliğe göre. "Tulumba" bu repodaki örnek video. Ölçüm işlenmiş kareler: [`../referans/altyazi.jpg`](../referans/altyazi.jpg).

| Ölçüm | r01 | r02 | r03 | r04 | Tulumba |
|---|---|---|---|---|---|
| Altyazı bulunan kareler | %86 | %84 | %63 | %69 | %97 |
| Dikey yer (ortanca, yüksekliğin oranı) | 0,697 | 0,702 | 0,697 | 0,698 | 0,697 |
| Yazı yüksekliği (px, 1080 genişlikte) | 52 | 60 | 68 | 38 | 46 |
| Genişlik (ortanca, genişliğin oranı) | 0,34 | 0,41 | 0,38 | 0,35 | 0,34 |

## Görünüş

- 1 – 3 kelime birden; noktalama işaretinde bölünüyor. Bir satır, ortada.
- Beyaz, çok kalın, yuvarlak hatlı sans (motor Montserrat 800 kullanıyor, `engine/fonts/`, OFL).
- İnce koyu kontur (`#120e12`, yazı boyunun ~%13'ü) ve yumuşak bir gölge.
- Belirme animasyonu yok: kelime grubu sesle birlikte gelip gidiyor.
- Yüksekliğin %70'inde. Bir yüz oraya düşerse plan için biraz aşağı alınır (`look.capY`, Tulumba'da haritanın yakın planında 0,72).

## Neden Tulumba'da %97

Referanslarda altyazı bulunmayan kareler, yazının parlak bir zeminin (kar, ışıklı pencere, kâğıt) üstüne düştüğü kareler; ölçüm aracı orada beyaz yazıyı ayıramıyor. Altyazı her zaman ekranda. Tulumba'nın zemini o bantta hep koyu kaldığı için yazı neredeyse her karede bulunuyor. Fark ölçümden, stilden değil.
