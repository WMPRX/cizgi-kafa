# kelime_saat.py — word timings for a voice file, aligned back onto the exact script words.
#   python kelime_saat.py <voice.wav> <script.txt> <out.json> [language=tr] [model]
# Whisper hears the words (and may misspell them); we keep the SCRIPT's spelling and take only the times.
# Backend: faster-whisper if installed (light, CPU-friendly; default model "medium"), else transformers
# (openai/whisper-large-v3-turbo, as in the original kit).
import sys, json, re, difflib, subprocess
import numpy as np

wav, script, out = sys.argv[1], sys.argv[2], sys.argv[3]
lang = sys.argv[4] if len(sys.argv) > 4 else 'tr'
lang = {'turkish': 'tr', 'english': 'en'}.get(lang, lang)
y = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', wav, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'],
                                 capture_output=True, check=True).stdout, np.float32).copy()
try:
    from faster_whisper import WhisperModel
    m = WhisperModel(sys.argv[5] if len(sys.argv) > 5 else 'medium', device='auto', compute_type='int8')
    segs, _ = m.transcribe(y, language=lang, word_timestamps=True, condition_on_previous_text=False)
    heard = [{'w': w.word.strip(), 's': w.start, 'e': w.end} for s in segs for w in s.words if w.word.strip()]
except ImportError:
    import torch
    from transformers import pipeline
    dev = 'cuda' if torch.cuda.is_available() else 'cpu'
    p = pipeline('automatic-speech-recognition', model='openai/whisper-large-v3-turbo', device=dev,
                 torch_dtype=torch.float16 if dev == 'cuda' else torch.float32)
    r = p({'raw': y, 'sampling_rate': 16000}, return_timestamps='word', chunk_length_s=30, generate_kwargs={'language': lang})
    heard = [{'w': c['text'].strip(), 's': c['timestamp'][0], 'e': c['timestamp'][1]} for c in r['chunks'] if c['text'].strip()]

def norm(w): return re.sub(r"[^\wçğıöşüâîû]", '', w.replace('İ', 'i').replace('I', 'ı').lower())
words = open(script, encoding='utf-8').read().split()
A, B = [norm(w) for w in words], [norm(h['w']) for h in heard]
sm = difflib.SequenceMatcher(a=A, b=B, autojunk=False)
times = [None] * len(words)
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag == 'equal':
        for k in range(i2 - i1): times[i1 + k] = (heard[j1 + k]['s'], heard[j1 + k]['e'])
    elif j2 > j1 and i2 > i1:   # replaced span: spread the heard span over the script words
        s, e = heard[j1]['s'], heard[j2 - 1]['e'] or heard[j2 - 1]['s']
        n = i2 - i1
        for k in range(n): times[i1 + k] = (s + (e - s) * k / n, s + (e - s) * (k + 1) / n)
for i, t in enumerate(times):   # words whisper skipped: interpolate
    if t is None:
        prev = next((times[j][1] for j in range(i - 1, -1, -1) if times[j]), 0.0)
        nxt = next((times[j][0] for j in range(i + 1, len(times)) if times[j]), prev + .3)
        times[i] = (prev, nxt)
# Whisper often times a spoken-out number late (1854 = "bin sekiz yüz elli dört"): the first word starts at the real onset.
fr = np.sqrt(np.mean(y[:len(y) // 160 * 160].reshape(-1, 160) ** 2, 1) + 1e-12); dbs = 20 * np.log10(fr)
onset = float(np.argmax(dbs > np.percentile(dbs, 95) - 30)) / 100
if times[0][0] > onset + .15: times[0] = (onset, times[0][1])
res = [{'word': w, 'start': round(float(s), 3), 'end': round(float(e if e is not None else s + .25), 3)}
       for w, (s, e) in zip(words, times)]
json.dump({'words': res, 'duration': round(len(y) / 16000, 3)}, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
gaps = [(res[i]['word'], round(res[i + 1]['start'] - res[i]['end'], 2)) for i in range(len(res) - 1) if res[i + 1]['start'] - res[i]['end'] > .35]
same = sum(i2 - i1 for tag, i1, i2, j1, j2 in sm.get_opcodes() if tag == 'equal')
print('heard exactly:', same, '/', len(words), [(' '.join(A[i1:i2]), ' '.join(B[j1:j2])) for tag, i1, i2, j1, j2 in sm.get_opcodes() if tag != 'equal'])
print('OK', len(res), 'words', res[-1]['end'], 's | gaps>0.35:', gaps)
