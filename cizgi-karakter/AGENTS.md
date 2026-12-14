# AGENTS.md

This repository is a skill for making vertical story Shorts in the "çizgi karakter" style: round ball-shaded heads, barrel bodies and stick legs drawn as Canvas 2D cards in a lit three.js world, captured frame by frame with puppeteer.

Before doing anything, read `SKILL.md` and follow it step by step. It holds the whole workflow, the rules and the known pitfalls.
Then read `STIL_KITABI.md` and the report in `analiz/` for whatever you are about to build.

- The sample story is `stories/tulumba/` (finished video: `ornek/tulumba.mp4`). Copy it to start a new story.
- New stories go in `stories/<name>/`. The user gives the topic and, later, their recorded voice file (or a TTS take).
- Measure any draft with `python tools/olc.py <video> <out.json>` and compare it with `STIL_KITABI.md`.
- Setup: `cd engine && npm install`, `pip install -r requirements.txt`, ffmpeg and Google Chrome / Chromium (or set `CHROME_PATH`).
- Reply to the user in their language (usually Turkish).
