# Ölçüm verisi

Raporlardaki sayıların ham hâli. Her konu için iki dosya var: `*_referans.json` (dört referans Short, `r01` – `r04`) ve `*_tulumba.json` (örnek video, `ornek/tulumba.mp4`). Hepsi `tools/olc.py` çıktısından; aynı dosyayı kendi videonuz için `python tools/olc.py video.mp4 out.json` üretir.

Ortak kurallar: kareler 1080 genişliğe ölçekleniyor (720p referansların px ölçüleri × 1,5); altyazı bandı her karede bulunup ölçümden çıkarılıyor. Kamera ölçümleri 180 × 320'lik gri karelerde; ışık, renk, çizgi ve altyazı saniyede 2 karede. Parlaklık 0 – 1 (sRGB değerlerinden, Rec.709 ağırlıklarıyla), renk Lab (C* = renk yoğunluğu, a* + kırmızıya, b* + sarıya / − maviye).

| Dosya | Alanlar |
|---|---|
| `kamera_*.json` | `kesme` kesme sayısı · `kesme_sn` kesmelerin saniyeleri · `kesme_dk` dakikada kesme · `plan_sn_p10` / `p50` / `p90` plan uzunluğu · `olculen_adim` ölçülen 10 karelik adımlar · `sabit_pct` kameranın durduğu adımlar · `itme_pct` / `cekme_pct` içeri itme / geri çekme olan adımlar · `kaydirma_pct` yana kayma olan adımlar · `itme_hizi_pct_kare` / `cekme_hizi_pct_kare` ölçek değişimi (kare başına %, ortanca) · `kaydirma_p50_px` / `kaydirma_p90_px` yana kayma (px / kare) |
| `donme_*.json` | `donen_pct` görüntünün döndüğü adımlar · `aci_p90_kare` dönme hızı, %90 dilimi (° / kare) |
| `titreme_*.json` | `titrek_pct` bir önceki ve bir sonraki kareden aynı yönde en az 10 / 255 ayrılan piksellerin payı (ortanca) |
| `isik_*.json` | `kontrast` parlaklığın %95 − %5 dilimi · `parlak_pct` parlaklığı 0,92'nin üstündeki pikseller · `isikli_pct` karenin en az %0,15'ini tutan parlak bir leke (ışık kaynağı) olan kareler · `sicak_pct` / `soguk_pct` doygun piksellerde sıcak / soğuk payı · `ikili_pct` ikisinin de karenin %8'inden fazla olduğu kareler · `hale` en büyük kaynağın kenarından 4 / 10 / 20 / 40 px ötede parlaklık |
| `renk_*.json` | `y_p1` … `y_p99` parlaklık dilimleri · `murekkep_pct` ince koyu çizgi pikselleri · `zemin_p5` çizgiler sayılmadan en koyu %5 · `s_p50` doygunluk ortancası · `c_p50` / `c_p90` aydınlık yüzeylerin (en parlak %40) renk yoğunluğu · `golge_a` / `golge_b` en koyu %25'in rengi · `kose` köşe / merkez parlaklığı (vinyet) · `yerel_kontrast` ince ayrıntı |
| `ton_*.json` | altı renk ailesinin doygunlukla ağırlıklı payı (`kirmizi` < 20°, `sari-turuncu` 20 – 70°, `yesil` 70 – 160°, `camgobegi` 160 – 200°, `mavi` 200 – 265°, `mor-pembe`) · `sicak_toplam` / `soguk_toplam` · `en_buyuk_p50` karedeki en büyük ailenin payı · `aile_p50` karenin en az %10'unu tutan aile sayısı |
| `cizgi_*.json` | `p25` / `p50` / `p75` çizgi kalınlığı (px; 720p'de en küçük ölçülebilen 3,8) · `ince` (≤ 4 px) / `orta` (4 – 8 px) / `kalin` (> 8 px) çizgilerin payı |
| `altyazi_*.json` | `bulunan_pct` altyazının bulunduğu kareler · `y_p10` / `y_p50` / `y_p90` dikey yer (yüksekliğin oranı) · `yukseklik_px_1080` yazı yüksekliği · `genislik_p50` yazı genişliği (genişliğin oranı) |
| `kafa_referans.json` | elle ölçülen karakter oranları ve renkleri (bkz. `../karakter.md`) |
