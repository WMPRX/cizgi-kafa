# cizgi-karakter

**Işıklı bir 3B dünyada yuvarlak kafalı, çubuk bacaklı çizgi karakterler. Claude ile, koddan, kare kare.**

Bu skill, "çizgi karakter" tarzındaki animasyonlu hikâye Shorts'larının stilini **ölçerek** yeniden üretir:

- Dünya three.js ile tarayıcıda çiziliyor.
- Karakterler Canvas 2D kartları olarak çiziliyor: top gibi gölgeli kafa, aşağıda duran yüz, fıçı gövde, uzun çubuk bacaklar.
- Kareler Puppeteer ile tek tek yakalanıyor ve ffmpeg ile birleştiriliyor.

Remotion, React, Blender ya da yapay zekâ video üreticisi yok. Sadece Claude (isterseniz Codex ya da başka bir kod ajanı) ve iki npm paketi.

Örnek: **Tulumba** (`stories/tulumba/`). 1854'te Londra'da bir sokak koleradan kırılırken köşedeki bira fabrikasının işçileri neden hastalanmadı? 37,0 sn, 1080×1920, 30 fps, Türkçe anlatım.

▶ **Bitmiş video:** [`ornek/tulumba.mp4`](ornek/tulumba.mp4)

## İçindekiler

| Yol | Ne |
|---|---|
| `SKILL.md` | Claude için skill: baştan sona iş akışı, kurallar, tuzaklar |
| `STIL_KITABI.md` | 4 referans Short'tan ölçülen sayılar: metin, karakter, kamera, ışık, renk, çizgi, altyazı; örnek videonun aynı ölçülerle karşılaştırması |
| `analiz/` | Dokuz rapor (metin, karakter, hareket, ışık, renk, çizgi, derinlik, doku, altyazı); `analiz/veri/` ham ölçüm sonuçları (JSON) |
| `referans/` | Ölçüm işlenmiş referans kolajları: karakter oranları, plan uzunlukları, renk aileleri, altyazı yeri |
| `engine/` | Motor: `render.mjs` (kare yakalama), `faces.mjs` (karakter sayfası), `src/toon.js` (karakterler, 13 ifade, top gölgesi, gölge kartı, 3B kol), `src/post.js` (mürekkep, lens bulanıklığı, hale, renk, gren), `src/camera.js`, `src/captions.js` (Montserrat 800 altyazı), `src/fx.js`, `src/paint.js`, `src/props.js`, `src/vista.js`, `audio/mix.py` (sentez müzik + efekt + miks), `fonts/` |
| `tools/` | `olc.py` (bir videoyu stil ölçülerine göre ölçer), `kelime_saat.py` (ses → kelime saatleri, faster-whisper), `bosluk_kes.py` (TTS boşluklarını kısaltır, hızlandırır), `zarf.py` (dudak senkronu zarfı) |
| `stories/tulumba/` | Örnek hikâye: `story.js` (4 set, 7 karakter, kamera; her şey kelimelere bağlı), `look.js` (karakterlerin görünüşü), `voice/`, `SCRIPT.md` (bilgiler ve kaynaklar) |
| `ornek/tulumba.mp4` | Örnek hikâyenin bitmiş hâli |
| `ornek/karakterler.jpg` | Örneğin yedi karakteri × bütün ifadeler (`node faces.mjs tulumba`) |
| `AGENTS.md` | Codex ve benzeri ajanlar için kısa giriş |
| `requirements.txt` | Python paketleri |

## Kurulum

1. Gerekenler: Node 18+, Python 3.10+, ffmpeg, Google Chrome ya da Chromium. Chrome bulunamazsa yolunu `CHROME_PATH` ile verin (Playwright'ın Chromium'u kendiliğinden bulunur).
2. Paketleri kurun:
   ```bash
   cd engine && npm install
   pip install -r requirements.txt
   ```
3. **Claude Code:** klasörü `~/.claude/skills/cizgi-karakter/` altına kopyalayın. Sonra şunu söyleyin: *"çizgi karakter stiliyle … hakkında bir Shorts yap"*.
4. **Codex ya da başka bir kod ajanı:** klasörü açın ve *"SKILL.md'yi oku, çizgi karakter stiliyle … hakkında bir Shorts yap"* deyin. `AGENTS.md` ajanı `SKILL.md`'ye yönlendirir.

## Hızlı kullanım

1. Ses. Örneğin sesi, kelime saatleri ve dudak zarfı hazır. Kendi hikâyenizde (`stories/<ad>/`):
   ```bash
   python tools/kelime_saat.py ham.wav stories/<ad>/voice/script.txt ham_kelimeler.json
   python tools/bosluk_kes.py ham.wav ham_kelimeler.json stories/<ad>/voice/voice.wav 1.25
   python tools/kelime_saat.py stories/<ad>/voice/voice.wav stories/<ad>/voice/script.txt stories/<ad>/voice/words.json
   python tools/zarf.py stories/<ad>/voice/voice.wav stories/<ad>/voice/env.json
   ```
   Türkçe için hedef saniyede 2,5 – 2,9 kelime.
2. Karakterlere tek sayfada bakın, sonra seçilen saniyelerden bir kontrol kolajı alın:
   ```bash
   cd engine && node faces.mjs tulumba --zoom
   node render.mjs tulumba --stills=0.5,4,10,16,23.5,29.5 --scale=0.5
   ```
3. Taslak, ölçüm, ses ve son video:
   ```bash
   node render.mjs tulumba --scale=0.5
   python ../tools/olc.py ../stories/tulumba/out/tulumba_x0.5.mp4 olcum.json --ad tulumba
   node render.mjs tulumba --cues
   python audio/mix.py ../stories/tulumba
   node render.mjs tulumba
   ```

GPU'lu bir makinede taslak birkaç dakikada çıkar; GPU'suz bir sunucuda (yazılım GL) yarım çözünürlükte 1.100 kare yaklaşık 12 dakika, tam çözünürlük yaklaşık 4 katı sürer.

## Ölçülmüş stil

Bu tarzdaki dört Short kare kare ölçüldü: kesmeler, kameranın itme / çekme / kayma / durma payı ve hızı, dönme, titreme, kontrast, ışık kaynakları, hale, renk aileleri, doygunluk, çizgi kalınlığı, altyazının yeri; karakterlerin oranları ve metin kalıbı elle. Sonuçlar `STIL_KITABI.md` ve `analiz/` içinde, ham sayılar `analiz/veri/` içinde.

Örnek video aynı araçla ölçüldü:

| Ölçüm | r01 | r02 | r03 | r04 | Tulumba |
|---|---|---|---|---|---|
| Dakikada kesme | 9,7 | 8,5 | 5,4 | 23,8 | 19,5 |
| Geri çekme olan adımlar | %29,1 | %15,6 | %26,9 | %25,7 | %17,8 |
| Kontrast | 0,684 | 0,700 | 0,737 | 0,768 | 0,723 |
| Işık kaynağı görünen kareler | %48,3 | %78,1 | %63,9 | %73,0 | %75,7 |
| Parlaklık ortancası | 0,355 | 0,420 | 0,400 | 0,360 | 0,337 ⚠ |
| Sarı-turuncu | %9,6 | %41,3 | %42,8 | %43,2 | %41,0 |
| Mavi | %63,0 | %26,0 | %37,1 | %8,8 | %32,9 |
| İnce çizgilerin payı | %70,3 | %80,8 | %80,9 | %62,9 | %78,8 |
| Altyazı yeri | 0,697 | 0,702 | 0,697 | 0,698 | 0,697 |

Tam tablo ve sapmaların sebepleri: [`STIL_KITABI.md`](STIL_KITABI.md) → "Ölçüm tablosu".

Repoda başkasına ait video yok. `referans/` klasöründe yalnızca, üstüne ölçüm işlenmiş, küçük boyutlu birkaç inceleme karesi var.

## Önce ölçün, sonra izleyin

Ölçüm sizi doğru aralığa getirir ama her şeyi görmez. Tulumba'da ölçülerek bulunanlar: sahneler çok koyu ve mordu, kırmızı fazlaydı, pencereler yanıyordu, kamera hiç geri çekilmiyordu. İzleyerek bulunanlar: kamera bir yakın planda karakterin kafasının içindeydi, bir kamera anahtarı yanlış kelimeye bağlanıp zamanda geri gidiyordu, kafalar kadrajın tepesinde kesiliyordu. Hepsinin sebebi ve çözümü `STIL_KITABI.md` sonundaki tabloda ve `SKILL.md` → Gotchas'ta.

## Lisans

Kod ve dokümanlar MIT lisanslı. Montserrat yazı tipi SIL Open Font License ile (`engine/fonts/OFL.txt`). Hikâyeleriniz, karakterleriniz ve sesiniz size aittir.

`referans/` klasöründeki kolajlarda yer alan referans kareleri, sahiplerinin eseridir ve MIT lisansının kapsamında değildir. Yalnızca inceleme ve karşılaştırma amacıyla, küçük boyutta ve üzerine ölçüm işlenerek konmuştur. Referans videolarını yalnızca çalışma için kullanın; yeniden yayınlamayın.

---

### English (short)

Round-headed, stick-legged 2D cartoon characters in a lit 3D world, made from code with Claude: a three.js world, Canvas 2D character cards (ball-shaded heads with a low face, barrel bodies, thirteen expressions), an ink / lens-blur / bloom / grade pass, frame-exact capture with puppeteer and ffmpeg. No Remotion, no Blender. The style is measured on four reference Shorts with `tools/olc.py` (cuts, push / pull / truck / hold, roll, contrast, light sources, colour families, line widths, captions); targets in `STIL_KITABI.md` and `analiz/`. Sample story: `stories/tulumba` (finished video `ornek/tulumba.mp4`). Start with `SKILL.md`; other agents get there through `AGENTS.md`.
