"""olc.py — bir videonun stil ölçüleri (referans ve kendi videonuz AYNI yöntemle ölçülür).

  python tools/olc.py video.mp4 cikti.json [--ad r01] [--bas 0] [--son 999]

Ölçüler (analiz/veri/README.md alanlarıyla aynı):
  kamera   kesmeler, sabit / itme / çekme / kaydırma olan adımlar, itme hızı (kare başına %), kaydırma p90 (px, 1080 genişlikte)
  isik     kontrast (Y p95 - p5), parlak piksel, ışık kaynağı görünen kareler, sıcak / soğuk payı, hale profili
  renk     parlaklık dilimleri, mürekkep payı, en koyu yüzeyler, doygunluk, gölge rengi (a*, b*), vinyet, ince ayrıntı
  ton      altı renk ailesinin payı
  cizgi    koyu çizgilerin kalınlığı (px, 1080 genişlikte)
  donme    görüntünün dönmesi
  titreme  kareden kareye titreyen pikseller
  altyazi  altyazının dikey yeri ve yüksekliği, ekrandaki kelime sayısı
Altyazı her karede bulunur ve o bant ölçümden çıkarılır (yoksa beyaz yazı "ışık", konturu "çizgi" sayılır).
Kareler 1080 genişliğe göre ölçeklenir; 720p bir videonun px ölçüleri 1,5 ile çarpılarak verilir.
"""
import sys, json, argparse, math
import numpy as np, cv2

ap = argparse.ArgumentParser()
ap.add_argument('video'); ap.add_argument('out'); ap.add_argument('--ad', default='')
ap.add_argument('--bas', type=float, default=0); ap.add_argument('--son', type=float, default=1e9)
A = ap.parse_args()

cap = cv2.VideoCapture(A.video)
FPS = cap.get(cv2.CAP_PROP_FPS) or 30
W0 = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)); H0 = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
K = 1080 / W0                                    # px -> 1080 genişlik
frames_small, frames_mid, times = [], [], []
i = 0
while True:
    ok, fr = cap.read()
    if not ok: break
    t = i / FPS; i += 1
    if t < A.bas: continue
    if t > A.son: break
    frames_small.append(cv2.cvtColor(cv2.resize(fr, (180, 320), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY))
    times.append(t)
    if (i - 1) % int(round(FPS / 2)) == 0: frames_mid.append((t, fr))   # 2 kare / sn, tam çözünürlük
N = len(frames_small)
S = np.stack(frames_small).astype(np.float32)

# ---------- altyazı: beyaz, kalın, koyu konturlu yazı ----------
def caption_box(fr):
    hsv = cv2.cvtColor(fr, cv2.COLOR_BGR2HSV)
    white = ((hsv[..., 2] > 235) & (hsv[..., 1] < 30)).astype(np.uint8)
    dark = (hsv[..., 2] < 60).astype(np.uint8)
    near_dark = cv2.dilate(dark, np.ones((5, 5), np.uint8))
    edge_white = white & near_dark                     # beyaz pikselin hemen yanında koyu kontur
    rows = edge_white.sum(1).astype(float)
    cols_ok = edge_white.sum(0)
    h = fr.shape[0]
    # yazı: kısa bir yatay bant içinde çok sayıda beyaz/koyu geçiş
    trans = np.abs(np.diff(white.astype(np.int8), axis=1)).sum(1)
    score = cv2.blur((trans * (rows > 3)).reshape(-1, 1).astype(np.float32), (1, int(h * .03))).ravel()
    y = int(np.argmax(score))
    if score[y] < 6: return None
    band = (trans > 4) & (np.abs(np.arange(h) - y) < h * .06)
    ys = np.where(band)[0]
    if len(ys) < 4: return None
    y0, y1 = ys.min(), ys.max()
    seg = edge_white[y0:y1 + 1].sum(0); xs = np.where(seg > 0)[0]
    if len(xs) < 4: return None
    x0, x1 = xs.min(), xs.max()
    hh = y1 - y0
    if hh < h * .012 or hh > h * .09 or (x1 - x0) < hh * 1.2: return None
    return [int(x0), int(y0), int(x1), int(y1)]

# ---------- kesmeler ----------
d = np.abs(np.diff(S, axis=0)).mean((1, 2))
med = np.array([np.median(d[max(0, k - 7):k + 8]) for k in range(len(d))])
cuts = [k + 1 for k in range(len(d)) if d[k] > max(18, 4.5 * med[k])]
# birbirine 3 kareden yakın kesmeleri birleştir (hızlı zoom'un ortası)
merged = []
for c in cuts:
    if merged and c - merged[-1] < 4: continue
    merged.append(c)
cuts = merged
shots = np.diff([0] + cuts + [N]) / FPS

# ---------- kamera: ORB + RANSAC benzerlik dönüşümü, 10 kare ara ----------
orb = cv2.ORB_create(400, fastThreshold=10)
bf = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True)
STEP = 10
cam = []
cutset = set(cuts)
for k in range(0, N - STEP, 3):
    if any(c in cutset for c in range(k + 1, k + STEP + 1)): continue
    a = frames_small[k]; b = frames_small[k + STEP]
    ka, da = orb.detectAndCompute(cv2.resize(a, (360, 640)), None); kb, db = orb.detectAndCompute(cv2.resize(b, (360, 640)), None)
    if da is None or db is None or len(ka) < 12 or len(kb) < 12: cam.append(None); continue
    m = bf.match(da, db)
    if len(m) < 12: cam.append(None); continue
    pa = np.float32([ka[x.queryIdx].pt for x in m]); pb = np.float32([kb[x.trainIdx].pt for x in m])
    M, inl = cv2.estimateAffinePartial2D(pa, pb, method=cv2.RANSAC, ransacReprojThreshold=2.0)
    if M is None or inl.sum() < 10: cam.append(None); continue
    s = math.hypot(M[0, 0], M[1, 0]); rot = math.degrees(math.atan2(M[1, 0], M[0, 0]))
    # öteleme, merkez etrafında ölçeklemeden arındırılmış (px, 360 genişlikte -> 1080)
    cxy = np.array([180, 320]); tr = M[:, :2] @ cxy + M[:, 2] - cxy
    cam.append((s, rot, float(tr[0]) * 3 / STEP, float(tr[1]) * 3 / STEP))
ok = [c for c in cam if c]
sc = np.array([c[0] for c in ok]); per = (sc ** (1 / STEP) - 1) * 100     # % / kare
pan = np.array([math.hypot(c[2], c[3]) for c in ok])                      # px / kare (1080)
rot = np.array([c[1] for c in ok]) / STEP                                 # derece / kare
static = (np.abs(per) < .04) & (pan < .35)
kamera = dict(
    olculen_adim=len(ok), kesme=len(cuts), kesme_sn=[round(c / FPS, 2) for c in cuts],
    plan_sn_p50=round(float(np.median(shots)), 2), plan_sn_p10=round(float(np.percentile(shots, 10)), 2), plan_sn_p90=round(float(np.percentile(shots, 90)), 2),
    kesme_dk=round(len(cuts) / (N / FPS) * 60, 1),
    sabit_pct=round(100 * static.mean(), 1), itme_pct=round(100 * (per > .04).mean(), 1), cekme_pct=round(100 * (per < -.04).mean(), 1),
    kaydirma_pct=round(100 * (pan > .35).mean(), 1),
    itme_hizi_pct_kare=round(float(np.median(per[per > .04])), 3) if (per > .04).any() else 0,
    cekme_hizi_pct_kare=round(float(np.median(-per[per < -.04])), 3) if (per < -.04).any() else 0,
    kaydirma_p50_px=round(float(np.median(pan)), 2), kaydirma_p90_px=round(float(np.percentile(pan, 90)), 2),
)
donme = dict(donen_pct=round(100 * (np.abs(rot) > .02).mean(), 1), aci_p90_kare=round(float(np.percentile(np.abs(rot), 90)), 3))

# ---------- titreme ----------
fl = []
for k in range(1, N - 1, 2):
    if any(c in cutset for c in (k, k + 1)): continue
    p, c, n = S[k - 1], S[k], S[k + 1]
    a1 = c - p; a2 = c - n
    fl.append(float(((a1 > 10) & (a2 > 10) | (a1 < -10) & (a2 < -10)).mean()))
titreme = dict(titrek_pct=round(100 * float(np.median(fl)), 2) if fl else None)

# ---------- kare başına ışık / renk / ton / çizgi ----------
def lin(x): return np.where(x <= .04045, x / 12.92, ((x + .055) / 1.055) ** 2.4)
FAM = ['kirmizi', 'sari-turuncu', 'yesil', 'camgobegi', 'mavi', 'mor-pembe']
def family(h):          # OpenCV hue 0..180
    deg = h * 2.0
    return np.select([(deg < 20) | (deg >= 340), deg < 70, deg < 160, deg < 200, deg < 265], [0, 1, 2, 3, 4], 5)

rec = dict(Y=[], bright=[], src=[], warm=[], cool=[], both=[], fam=[], ink=[], floor=[], C50=[], C90=[], S50=[], shA=[], shB=[], corner=[], lc=[], thick=[], halo=[], capy=[], caph=[], capw=[], ycut=[])
for t, fr in frames_mid:
    fr = cv2.resize(fr, (540, 960), interpolation=cv2.INTER_AREA)
    box = caption_box(fr)
    mask = np.ones(fr.shape[:2], bool)
    if box:
        x0, y0, x1, y1 = box; pad = 10
        mask[max(0, y0 - pad):y1 + pad, :] = False
        rec['capy'].append((y0 + y1) / 2 / 960); rec['caph'].append((y1 - y0) * 2); rec['capw'].append((x1 - x0) / 540)
    rgb = fr[..., ::-1].astype(np.float32) / 255
    Y = .2126 * rgb[..., 0] + .7152 * rgb[..., 1] + .0722 * rgb[..., 2]
    lab = cv2.cvtColor(fr, cv2.COLOR_BGR2LAB).astype(np.float32); L = lab[..., 0] * 100 / 255; a = lab[..., 1] - 128; b = lab[..., 2] - 128
    C = np.hypot(a, b)
    hsv = cv2.cvtColor(fr, cv2.COLOR_BGR2HSV); Hh = hsv[..., 0]; Ss = hsv[..., 1] / 255; Vv = hsv[..., 2] / 255
    Ym = Y[mask]
    rec['Y'].append(np.percentile(Ym, [1, 5, 25, 50, 75, 95, 99]))
    br = (Y > .92) & mask
    rec['bright'].append(br.mean())
    # ışık kaynağı: en az %0,15'lik bağlı parlak leke
    n, lab_, st, cen = cv2.connectedComponentsWithStats(br.astype(np.uint8))
    big = [j for j in range(1, n) if st[j, 4] > .0015 * br.size]
    rec['src'].append(1 if big else 0)
    # hale: en büyük kaynağın kenarından 4/10/20/40 px (1080 ölçeğinde) ötede parlaklık / kaynak parlaklığı
    if big:
        j = max(big, key=lambda j: st[j, 4]); blob = (lab_ == j).astype(np.uint8)
        dist = cv2.distanceTransform(1 - blob, cv2.DIST_L2, 3) * 2     # 1080 ölçeği
        prof = []
        for r in (4, 10, 20, 40):
            ring = (dist > r - 2) & (dist <= r + 2) & mask
            prof.append(float(np.median(Y[ring])) if ring.sum() > 20 else np.nan)
        rec['halo'].append(prof)
    sat = (Ss > .25) & (Vv > .15) & mask
    fam = family(Hh[sat]); wgt = Ss[sat]
    share = np.array([wgt[fam == f].sum() for f in range(6)]); share = share / max(share.sum(), 1e-6)
    rec['fam'].append(share)
    warm = ((Hh < 35) | (Hh >= 170)) & sat; cool = (Hh >= 95) & (Hh < 160) & sat
    wp, cp = warm.sum() / max(sat.sum(), 1), cool.sum() / max(sat.sum(), 1)
    rec['warm'].append(wp); rec['cool'].append(cp)
    rec['both'].append(1 if (warm.mean() > .08 and cool.mean() > .08) else 0)
    # mürekkep: çevresinden belirgin koyu ince çizgi (black-hat)
    g8 = (Y * 255).astype(np.uint8)
    bh = cv2.morphologyEx(g8, cv2.MORPH_BLACKHAT, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    ink = (bh > 40) & (Y < .25) & mask
    rec['ink'].append(ink.mean())
    floor = Y[mask & ~cv2.dilate(ink.astype(np.uint8), np.ones((3, 3))).astype(bool)]
    rec['floor'].append(np.percentile(floor, 5))
    lit = (Y > np.percentile(Ym, 60)) & mask
    rec['C50'].append(np.percentile(C[lit], 50)); rec['C90'].append(np.percentile(C[lit], 90)); rec['S50'].append(np.median(Ss[mask]))
    sh = (Y < np.percentile(Ym, 25)) & (Y > .03) & mask & ~ink
    rec['shA'].append(float(np.median(a[sh]))); rec['shB'].append(float(np.median(b[sh])))
    hgt, wid = Y.shape; cs = int(wid * .15)
    corner = np.mean([Y[:cs, :cs].mean(), Y[:cs, -cs:].mean(), Y[-cs:, :cs].mean(), Y[-cs:, -cs:].mean()])
    rec['corner'].append(corner / max(Y[hgt // 3:2 * hgt // 3, wid // 3:2 * wid // 3].mean(), 1e-3))
    rec['lc'].append(float(np.abs(Y - cv2.GaussianBlur(Y, (0, 0), 2))[mask].mean()))
    if ink.sum() > 50:
        sk = cv2.ximgproc.thinning(ink.astype(np.uint8) * 255) if hasattr(cv2, 'ximgproc') else None
        dt = cv2.distanceTransform(ink.astype(np.uint8), cv2.DIST_L2, 3)
        # yerel en büyük değerler ≈ çizginin yarı kalınlığı
        loc = (dt == cv2.dilate(dt, np.ones((3, 3)))) & (dt > 0)
        rec['thick'].extend(list((dt[loc] * 2 * 2).ravel()))      # çap, 1080 ölçeği
def P(x, q): return round(float(np.nanpercentile(np.array(x, float), q)), 3)
Yarr = np.array(rec['Y']); fam = np.array(rec['fam'])
halo = np.array(rec['halo']) if rec['halo'] else np.zeros((0, 4))
th = np.array(rec['thick'])
isik = dict(kontrast=round(float(np.median(Yarr[:, 5] - Yarr[:, 1])), 3), parlak_pct=round(100 * float(np.median(rec['bright'])), 2),
            isikli_pct=round(100 * float(np.mean(rec['src'])), 1), sicak_pct=round(100 * float(np.median(rec['warm'])), 1),
            soguk_pct=round(100 * float(np.median(rec['cool'])), 1), ikili_pct=round(100 * float(np.mean(rec['both'])), 1),
            hale={k: round(float(np.nanmedian(halo[:, j])), 3) if len(halo) else None for j, k in enumerate(['4px', '10px', '20px', '40px'])})
renk = dict(y_p1=P(Yarr[:, 0], 50), y_p5=P(Yarr[:, 1], 50), y_p50=P(Yarr[:, 3], 50), y_p95=P(Yarr[:, 5], 50), y_p99=P(Yarr[:, 6], 50),
            murekkep_pct=round(100 * float(np.median(rec['ink'])), 2), zemin_p5=P(rec['floor'], 50), s_p50=P(rec['S50'], 50),
            c_p50=P(rec['C50'], 50), c_p90=P(rec['C90'], 50), golge_a=P(rec['shA'], 50), golge_b=P(rec['shB'], 50),
            kose=P(rec['corner'], 50), yerel_kontrast=P(rec['lc'], 50))
ton = {FAM[j]: round(100 * float(fam[:, j].mean()), 1) for j in range(6)}
ton['en_buyuk_p50'] = round(100 * float(np.median(fam.max(1))), 1); ton['aile_p50'] = float(np.median((fam > .1).sum(1)))
ton['sicak_toplam'] = round(ton['kirmizi'] + ton['sari-turuncu'], 1); ton['soguk_toplam'] = round(ton['camgobegi'] + ton['mavi'], 1)
cizgi = dict(p25=round(float(np.percentile(th, 25)), 1), p50=round(float(np.percentile(th, 50)), 1), p75=round(float(np.percentile(th, 75)), 1),
             ince=round(100 * float((th <= 4).mean()), 1), orta=round(100 * float(((th > 4) & (th <= 8)).mean()), 1), kalin=round(100 * float((th > 8).mean()), 1)) if len(th) else {}
altyazi = dict(bulunan_pct=round(100 * len(rec['capy']) / len(frames_mid), 1),
               y_p10=P(rec['capy'], 10), y_p50=P(rec['capy'], 50), y_p90=P(rec['capy'], 90),
               yukseklik_px_1080=round(float(np.median(rec['caph'])) * 1080 / 1080, 1) if rec['caph'] else None,
               genislik_p50=P(rec['capw'], 50)) if rec['capy'] else {}
res = dict(ad=A.ad, video=A.video.split('/')[-1], sure_sn=round(N / FPS, 2), kare=N, fps=FPS, boyut=[W0, H0],
           kamera=kamera, donme=donme, titreme=titreme, isik=isik, renk=renk, ton=ton, cizgi=cizgi, altyazi=altyazi)
json.dump(res, open(A.out, 'w'), ensure_ascii=False, indent=1)
print(json.dumps(res, ensure_ascii=False, indent=1))
