---
name: cizgi-karakter
description: Make a 30-75 s vertical story Short in the "çizgi karakter" style (round ball-shaded heads with a low face, barrel bodies and long stick legs, drawn as Canvas 2D cards in a lit 3D three.js world with thin ink lines, warm visible light sources against a cool night, a camera that pushes, pulls, holds and cuts on words, 1-3 word captions at 70 % height, single-narrator voice with the "Bakın," pivot) using three.js + Canvas 2D + puppeteer frame capture. No Remotion, no Blender. Use when the user asks for a short "çizgi karakter stiliyle", "in the round-head stick-leg cartoon style" or "like the Tulumba short".
---

# Çizgi karakter story Short (three.js + Canvas 2D, frame capture)

Sample: `stories/tulumba/` (37 s, Turkish: in 1854 the brewery workers on Broad Street did not catch cholera, because they never drank from the pump). The finished video is `ornek/tulumba.mp4`.

Measured style targets: `STIL_KITABI.md` (summary) and `analiz/` (nine reports, raw numbers in `analiz/veri/`). Measurement sheets drawn on reference frames: `referans/`. Read the style book before writing anything. `python tools/olc.py video.mp4 out.json` measures any video the same way, yours included.

## Rules

- Story, characters and voice are always our own. Reference videos are study material only: never upload or ship them, never say the reference channel's name in a voice-over, a description or a file, and never copy a reference story, character or frame. Only the numbers are taken.
- Every fact in the script is checked first. When sources disagree on a number, don't state the number ("yüzlerce", not "616"). Facts and sources go at the top of `stories/<name>/SCRIPT.md`.
- Every visual event is pinned to a word: in `story.js` use `W('word', n)`, never hand-typed seconds. If the voice changes, re-run `kelime_saat.py` and everything re-aligns.
- The character is the style (`analiz/karakter.md`):
  - a near-circle head a little wider than tall (h/w ≈ 0.91), about 30 % of the figure, 3.2–3.4 heads tall;
  - the face sits LOW: eyes at 55–57 % of the head's height, mouth at 74–82 %, a big bare forehead, eyes 0.26 head widths apart;
  - the head is shaded like a BALL, not flat: white or cream on the lit side (peach under a strong warm key), a soft core-shadow crescent on the far side that takes the ambient's hue (violet at night), and a thin bright rim arc on the lit top;
  - outline near-black brown `#1f1719`, about twice as heavy underneath and away from the light;
  - a barrel body about one head tall shaded like a cylinder, clothes painted on it; long thin stick legs (≈ 42 % of the height) with tiny feet; stick arms with ball hands and a short sleeve tube in the cloth colour.
- Expressions change with the beat: dot eyes for calm, a lid bar over a half disc for smug or tired, two white rings with dots for shock, thick tapered brows always. Stubble, freckles, sweat drops and blush are the extras. A character that is not acting stands still and blinks (`blinkAt`); acting lands two frames BEFORE its word.
- A hand that touches something must really touch it. If the thing is a 3D object (a pump handle, a pen on a map), that arm is an `Arm3D`, not a drawn arm.
- Camera (`analiz/hareket.md`): this style CUTS. 5–24 cuts per minute (median shot 1.9–10 s), and between the cuts the camera pushes in (32–51 % of the steps), pulls out (16–29 %), trucks sideways, rolls a little, and sometimes stops (17–47 % of the steps are still). A locked-off hold is allowed; a whole Short of creeping-in is not. Every cut lands on a word.
- Light (`analiz/isik.md`): every set has ONE visible warm key (a gas lamp, a candle, a fire, a window) against a cool blue night or a cool fill, casting real shadows. Contrast 0.68–0.77. The median frame brightness is 0.36–0.42: night here is READABLE, not murky. A light source is in 48–78 % of the frames.
- Colour (`analiz/renk.md`): yellow-orange and blue are the two big families; red is third (≤ 30 %); green, cyan and violet stay small (violet ≤ 10 %). Moderate saturation (s_p50 0.35–0.53, C50 18–27); the grade never pushes saturation above 1.0. Bricks are orange, not red or purple; paint them yellower than they should look (Gotchas: "Orange turns red").
- Lines (`analiz/cizgi.md`): the world's ink is thin (63–81 % of the lines ≤ 4 px at 1080 wide); the characters' outline is the heaviest line in the frame.
- Captions (`analiz/altyazi.md`): 1–3 words, white extra-bold rounded sans (Montserrat 800, `engine/fonts/`), thin dark stroke and a soft shadow, centred at 70 % of the height, about 46–68 px tall at 1080 wide. No pop animation.
- Film grain is on (`look.grain`, default .035) for a little frame-to-frame life. It does not move the `titreme` number (that is measured at 180 × 320, where grain averages out); the references get theirs from fine texture and compression (`analiz/doku.md`).

## Pipeline

1. **Targets.** Read `STIL_KITABI.md`, then the report for whatever you are about to build (`analiz/isik.md` before lighting a set, `analiz/karakter.md` before a new character).
2. **Topic and facts.** One surprising true story with a physical or social mechanism the narrator can reveal in one sentence. Check every fact; write them with sources at the top of `SCRIPT.md`.
3. **Script.** 30–75 s. Measured pace is 3.2–3.7 words/s in English; 2.5–2.9 words/s in Turkish reads the same. Beats (`analiz/metin.md`):
   1. Paradox hook at 0.0 s, one sentence ("…kırılırken, … tek bir işçi bile hastalanmadı.").
   2. "Bakın," + setup.
   3. Someone laughs or objects: a quoted line, read by the same narrator.
   4. Escalation in 2–3 short steps.
   5. The pivot to the mechanism at 70–77 % of the length: a second "Bakın,".
   6. A callback or twist line that closes the hook.
4. **Voice.** `voice/voice.wav`. With a TTS take:
   - write the take's text to `voice/tts.txt` with numbers spelled out ("Bin sekiz yüz elli dörtte"), keep the display spelling in `voice/script.txt`;
   - `python tools/kelime_saat.py raw.wav voice/script.txt raw_words.json` (faster-whisper; falls back to transformers);
   - `python tools/bosluk_kes.py raw.wav raw_words.json voice/voice.wav <tempo>`: it finds pauses both by silence and in the word gaps (TTS pauses breathe and are never silent), caps them at sentence end .22 s, comma .14 s, inside a phrase .09 s, then applies `atempo`. Pick the tempo that lands at 2.5–2.9 words/s (Tulumba: 48.8 s → 45.7 s → ×1.25 = 36.5 s);
   - then on the final file: `python tools/kelime_saat.py voice/voice.wav voice/script.txt voice/words.json` and `python tools/zarf.py voice/voice.wav voice/env.json`.
   The first word starts at once (≤ 0.1 s); no pause longer than 0.5 s.
5. **Story file** (`stories/<name>/story.js`, copy the sample). It exports `NAME`, `FPS`, `DUR`, `CUES`, `LOOK`, `setup(ctx)`, `frame(t, ctx)`.
   - **Sets:** far apart in x (0, 100, 200, 300 …). `frame()` shows only the set the camera is in.
   - **Cast** (`engine/src/toon.js`): `new Toon(look, scene)`; the cast's looks live in `look.js`.
     - `look`: `height`, `headW`, `bodyW`, `body:'coat'|'robe'|'dress'`, `cloth`, `clothDark`, `pattern:'stripes'|'dots'|'check'`, `vest`, `apron`, `collar`, `tie`, `buttons`, `straps`, `belt`, `sleeve`, `sleeveColor`, `glove`, `hat:'top'|'cap'|'bowler'|'helmet'|'bun'`, `hatColor`, `band`, `hair`, `hairLen`, `sideburns`, `bald`, `mustache`, `stubble`, `freckles`, `skin`.
     - Each frame: `place(x, y, z, cam, tint, scale, pitch)` then `draw({ expr, mouth: flap(env, t), blink: blinkAt(t, seed, swaps), look, lookY, gazeX, gazeY, brow, lid, blush, sweat, armL, armR, propL, propR, legs, lean, tilt, flip, bob, lit, key, keyA, shade, core, bounce, noArmL, noArmR })`.
     - `expr`: `neutral`, `deadpan`, `smile`, `smug`, `focused`, `angry`, `proud`, `surprised` (rings), `worried`, `laugh`, `grin`, `squint`, `sad`.
     - Ball shading per set: `lit` (-1 / 1) is the side the key is on; `key` is the key's colour and `keyA` how much of it washes the lit side; `shade` is the core-shadow hue (the ambient's colour, violet at night); `core` its strength (.3 by day, .5–.6 at night); `bounce` a warm or cool lift from below.
     - Props: `propL` / `propR` = `pen`, `paper`, `mug`, `bucket`.
     - `toon.castFrom(lightPos)` turns the invisible shadow card toward the key, so the whole silhouette falls on floor and wall. Call it after `place()`.
     - Check every character and expression on one page before rendering: `node faces.mjs <story> [--zoom]`.
     - **Hands on 3D things:** `draw({ noArmR: true })`, then `new Arm3D(scene, toon)` and each frame `arm.set(side, worldPoint, { tint })`.
   - **Light** (comment at the top of the sample's `story.js`): the frame is shown without an sRGB encode, so a lit surface needs a radiance of about 0.6–0.9. The sample's night street: `HemisphereLight('#a8b0e8', '#7a6450', 3.6)`, a gas lamp `PointLight('#ffdc9a', 9)` with `decay 1, distance 0` and shadows, a moon `SpotLight` of 1.1, small warm pools at the lit windows. Anything that emits light gets a colour above 1 (`HDR(r, g, b)`) and blooms; heads never do.
   - **Camera:** `new CamPath(keys)`; a key is `{ t, pos, look, fov, move:'glide'|'whip'|'cut', dur, creep, drift, roll }`. `creep` is %/frame on the lens: positive pushes in, NEGATIVE PULLS OUT. `drift` trucks sideways, `roll` is in degrees (2–3° on a tense beat, interpolated by glides and whips). Keys must be in ascending time (the constructor throws). `cp.kick(t)` gives impact shakes.
   - **Look per beat:** `{ focus, coc, range, sat, lift, tint, gamma, flash, blur, bloom, bloomAt, vignette, contrast, ink, grain, capY }`. The sample uses `gamma: 1.22` (a mid-tone lift), `sat: .92`, `vignette: .4`, `contrast: 1.0`. `blur: 16` on whip frames. `capY` moves the caption off a face.
   - **FX:** `Smoke` wisps (`path(u, t, i)`): smells and miasma, seepage, germs, a water stream. All on layer 1, so the world ink skips them.
   - **CUES:** `{ t, type, dur }` for `audio/mix.py`. Types: whoosh, rise, cut, pump, cheer, laugh, clink, clank, seep, pen, shimmer, boom, wind, simmer, scrape, stir, lock, shutters, lamps. `mix.py` changes the score's section at the first three `whoosh` cues.
6. **Stills before video.**
   ```bash
   node render.mjs <story> --stills=0.5,2,4,7,10 --scale=0.5
   ```
   Check every beat for: captions over faces (faces at 30–60 % height, captions at 70 %); characters cut by the frame edge; a head cut at the top in a close-up; a lamp or a window right at the lens burning out half the frame; a hand away from the thing it uses; a camera inside a head or a wall; a set with no visible light source; dark scenes (the style's night is readable); purple bricks. Look at the LAST second of every hold as well as the first.
7. **Draft and measure.**
   ```bash
   node render.mjs <story> --scale=0.5
   python tools/olc.py stories/<story>/out/<story>_x0.5.mp4 out.json --ad <story>
   ```
   Compare `out.json` with the reference table in `STIL_KITABI.md` → "Ölçüm tablosu". Fix what falls outside the reference range, then WATCH the draft from start to finish: a held object that jumps, a frame that flickers, a character who pops in late. Numbers cannot see those.
8. **Sound.**
   ```bash
   node render.mjs <story> --cues
   python audio/mix.py stories/<story>
   ```
   The score is a minor-key pizzicato bed (104 bpm) that thickens at each `whoosh`; music sits about 17 dB under the voice and ducks another 45 % under it, effects about 11 dB under. Loudnorm to -14 LUFS, TP -2.3.
9. **Final.** `node render.mjs <story>` writes `out/<name>.mp4` (1080×1920, crf 16, AAC 256k). Measure it once more with `olc.py`.

## Gotchas (all hit while making Tulumba)

- **Dark and purple.** The first draft measured a median brightness of 0.17 (the references: 0.36–0.42) and 14 % violet. Night in this style is a mid-blue you can read, lit by warm pools. Raise the hemisphere fill (2–3.6, sky `#a8b0e8`, ground a warm brown, never violet), keep the grade's `lift` near neutral (`[.085, .075, .105]`), give warm lights a yellow (`#ffdc9a`), not an orange-pink, and lift the mid-tones with `look.gamma` (1.2).
- **Orange turns red.** The final pass has no sRGB encode, so a painted orange is shown as its linear value: `#b87a40` (29°) came out at about 19°, which is "red". With orange bricks the second final measured 52 % red (references ≤ 30 %). Paint warm surfaces 8–10° yellower than you want them (`#c89a50` brick, `#e2d2a4` stucco, `#c0a070` interior brick), alternate brick with stucco fronts, keep flames yellow (`HDR(4, 3.2, 1.5)`), and let `gamma` lift the mid-tones, which also pulls hue back toward orange.
- **Saturation stacks.** Painted colours, coloured lights and `sat` multiply. `sat` 1.18 gave s_p50 0.60 and C50 34, above every reference. Keep `sat` at 0.9–1.0 and let the lamps make the colour.
- **Burnt windows.** HDR windows that fill a quarter of a close-up push "parlak piksel" to 3.5 % (references ≤ 2.2 %). Keep window HDR near 1 (`HDR(.92, .68, .36)`), save values of 3–4 for small flames and lamp glass.
- **Only push-ins.** With creep everywhere the draft had 10 % pull-outs and too many still steps. Give 3–4 holds a negative `creep` (a pull-out reveal), a `drift` of .1–.16 and a small `roll` on a tense beat.
- **Turkish word lookups.** `toLocaleLowerCase('tr-TR')` matches the FIRST occurrence: `W('o')` found the "o" in an early sentence and broke key order. Pin to a rare word with its index (`W('tulumbadan', 2)`). The camera now throws when keys go back in time.
- **Camera inside a head.** A top-down shot of a map put the lens inside the standing character's card. Hide the card (`toon.hide()`) for that shot and keep only his `Arm3D`.
- **Whisper and numbers.** Whisper heard "1854" as "1874" and timed spoken numbers late. Spell numbers out in the TTS text; `kelime_saat.py` clamps the first word to the audio onset. Don't pass an `initial_prompt` (it skipped the first 20 words).
- **TTS pauses are never silent.** A silence detector at -40 dB found nothing to cut. `bosluk_kes.py` also cuts the word gaps that are 22 dB under speech.
- **Chrome as root.** In a container Chrome needs `--no-sandbox` (`render.mjs` adds it when running as root). `chrome.mjs` also finds Playwright's Chromium (`PLAYWRIGHT_BROWSERS_PATH`, `/opt/pw-browsers`, `~/.cache/ms-playwright`); otherwise set `CHROME_PATH`.
- **Software GL is slow.** Without a GPU a 0.5-scale draft of 1,100 frames takes about 12 minutes, the full size about 40 minutes. Run the final in the background and work on the docs meanwhile.
- **Caption font.** Montserrat 800 ships in `engine/fonts/` (OFL) and is loaded before the first frame (`document.fonts.load`), or the first captions render in a fallback font. It has ğ, ş, İ.
- **Colours come out darker than painted.** The final pass has no sRGB encode. Use `D()` in canvas paintings and an unlit `MeshBasicMaterial` for paper that must stay pale.
- **Clipped hats and props.** A card is a 768 × 1184 canvas; a taller hat or a longer prop gets cut in a straight line. Check a still.
