// toon.js — "çizgi karakter": round-headed, stick-legged cartoon characters drawn in Canvas 2D and shown as
// camera-facing cards in the 3D world. Measured on the four reference Shorts (analiz/karakter.md):
//   head    a near circle, a little wider than tall (h / w ≈ 0.91-0.93), about 30 % of the figure's height (3.2-3.4 heads tall)
//           shaded like a ball: lit side white / cream (or peach under a warm key), a soft core shadow on the far side and
//           underneath (×0.85 by day, down to ×0.5 at night, taking the ambient's hue), and a thin bright rim arc on the lit top
//   line    near-black brown #1f1719, ≈ 2.4 % of the head's width on top, about twice that underneath and away from the light
//   face    sits LOW: eyes at 52-60 % of the head's height from the top, mouth at 72-80 %; a big bare forehead
//           eyes 0.26-0.30 head widths apart; dot eyes, lid + half-disc eyes, or (shock) two white rings with dots
//           thick tapered brows; extras: stubble dots, freckles, sweat drops, blush
//   body    a short barrel (a can with rounded corners), 0.8-1.0 head widths wide and about one head tall, shaded as a
//           cylinder (bright stripe toward the light, dark far edge), clothes painted on (belt, buttons, straps, patterns)
//   limbs   thin dark sticks (≈ 0.06 head widths), legs long: 1.3-1.45 head heights (about 42 % of the figure),
//           tiny feet; arms hang to the hip, ball hands (dark or white gloves); sleeves = a short tube of the cloth colour
// Design space: x from the centre line, y from 0 (top of the head) to 1000 (the soles). The canvas has room above for hats.
import * as THREE from 'three';

export const INK = '#1f1719';
export const PLUM = INK;                                   // the name the original kit used
const CW = 768, CH = 1184, TOP = 170, SOLE = 1000;         // TOP = head-room above design y = 0
const RES = 1.5;                                           // canvas pixels per design unit
const D2R = Math.PI / 180;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
// proportions (design units; the head is 300 tall)
const HW = 326, HH = 300, HCY = 150;                       // head width, height, centre y
const BODY_T = 286, BODY_B = 582;                          // body top / bottom (≈ one head tall; the head overlaps its top)
const LIMB = 19;                                           // stick limbs ≈ 0.06 head widths
const THIN = 7.5, HEAVY = 8;                               // outline: THIN all round, up to THIN + HEAVY on the heavy side

export const LOOKS = {};

function mix(a, b, k) { const A = new THREE.Color(a), B = new THREE.Color(b); return '#' + A.lerp(B, k).getHexString(); }
function shade(hex, k) { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); }

// The thick-and-thin outline: a dark copy of the shape pushed down and away from the light, BEHIND the fill.
function under(g, path, lit, k = 1) {
  g.save(); g.translate(-lit * HEAVY * .5 * k, HEAVY * .75 * k);
  g.fillStyle = INK; g.strokeStyle = INK; g.lineWidth = THIN; g.lineJoin = 'round'; path(); g.fill(); g.stroke(); g.restore();
}
function ink(g, path, w = THIN) { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = 'round'; path(); g.stroke(); }

// ---------- head ----------
function headPath(g, w, h, look = 0) {
  // a circle squashed a touch (h/w 0.92) whose cheek on the side it faces swells a little (a 3/4 turn)
  const a = w / 2, b = h / 2, N = 64;
  g.beginPath();
  for (let i = 0; i <= N; i++) {
    const t = i / N * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
    const bulge = 1 + look * .035 * c * Math.max(0, s + .2);
    const x = a * c * bulge, y = b * s * (s > 0 ? 1.015 : 1);
    i ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.closePath();
}
// Ball shading inside the current path: base fill, a core shadow crescent on the far side and underneath,
// then a warm or cool wash from the key light, a bounce from below, and the bright rim arc on the lit top.
function ball(g, path, w, h, { base = '#ffffff', shadeCol = '#d9d3ea', lit = -1, core = .5, key = null, keyA = 0, bounce = null } = {}) {
  path(); g.save(); g.clip();
  g.fillStyle = base; g.fillRect(-w, -h, w * 2, h * 2);
  // core shadow: a large blurred disc of the shade colour, offset away from the light
  g.filter = `blur(${w * .09 * RES}px)`;
  g.globalAlpha = core; g.fillStyle = shadeCol;
  g.beginPath(); g.arc(0, 0, w * .62, 0, 6.29); g.arc(lit * w * .2, -h * .2, w * .5, 0, 6.29, true); g.fill('evenodd');
  g.globalAlpha = 1; g.filter = 'none';
  if (key && keyA) {                                    // the key light's colour on the lit side (peach under a lamp)
    const gr = g.createRadialGradient(lit * w * .28, -h * .28, 0, lit * w * .2, -h * .2, w * .62);
    gr.addColorStop(0, key); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalAlpha = keyA; g.globalCompositeOperation = 'multiply'; g.fillStyle = gr; g.fillRect(-w, -h, w * 2, h * 2);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }
  if (bounce) {                                         // light bounced from the floor / a lamp below: a thin lighter band at the chin
    g.filter = `blur(${w * .04 * RES}px)`; g.globalAlpha = .35; g.strokeStyle = bounce; g.lineWidth = w * .05;
    g.beginPath(); g.arc(0, 0, w * .47, .25 * Math.PI, .75 * Math.PI); g.stroke(); g.filter = 'none'; g.globalAlpha = 1;
  }
  g.restore();
  // rim highlight: a thin white arc just inside the outline on the lit top
  g.save(); path(); g.clip();
  g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = w * .022; g.lineCap = 'round';
  const a0 = lit < 0 ? 1.08 * Math.PI : 1.52 * Math.PI, a1 = lit < 0 ? 1.48 * Math.PI : 1.92 * Math.PI;
  g.beginPath(); g.ellipse(0, 0, w / 2 - w * .03, h / 2 - w * .03, 0, a0, a1); g.stroke();
  g.restore();
}

// ---------- face ----------
//   eye kinds: dot (small dark ovals), lid (a lid bar with the lower half of a disc under it), ring (shock: white rings + dots),
//   arc (laughing ∩), squint (> <), shut
const EXPR = {
  neutral:   { eye: 'dot',   by: -.13, bt: 0,    bc: .4,  mouth: 'flat' },
  deadpan:   { eye: 'lid',   lid: .45, lt: 0,   by: -.12, bt: -.02, bc: .3, mouth: 'flat' },
  smile:     { eye: 'dot',   by: -.15, bt: -.06, bc: .8,  mouth: 'smile' },
  smug:      { eye: 'lid',   lid: .55, lt: -.04, by: -.12, bt: -.05, bc: .5, mouth: 'smirk', browUp: 1 },
  focused:   { eye: 'lid',   lid: .4,  lt: .1,  by: -.09, bt: .2,  bc: .3,  mouth: 'flat' },
  angry:     { eye: 'lid',   lid: .35, lt: .26, by: -.07, bt: .42, bc: .2,  mouth: 'frown' },
  proud:     { eye: 'lid',   lid: .5,  lt: -.06, by: -.15, bt: -.1, bc: .9,  mouth: 'smile' },
  surprised: { eye: 'ring',  by: -.22, bt: -.08, bc: 1.2, mouth: 'o' },
  worried:   { eye: 'dot',   big: 1.25, by: -.17, bt: -.36, bc: .4, mouth: 'wavy' },
  laugh:     { eye: 'arc',   by: -.17, bt: -.12, bc: 1.0, mouth: 'grin' },
  grin:      { eye: 'dot',   by: -.15, bt: -.08, bc: 1.0, mouth: 'grin' },
  squint:    { eye: 'squint', by: -.15, bt: .1,  bc: .5,  mouth: 'grin' },
  sad:       { eye: 'dot',   by: -.15, bt: -.3, bc: .3,  mouth: 'frown' },
};
function face(g, w, h, f, L) {
  const E = EXPR[f.expr] || EXPR.neutral;
  const turn = clamp(f.look || 0, -1, 1), tv = clamp(f.lookY || 0, -1, 1);
  const fx = turn * w * .13, fy = tv * h * .05;                       // the whole face slides toward where it looks
  const gx = (f.gazeX ?? turn) * w * .012, gy = (f.gazeY ?? tv) * w * .012;
  const lw = w * .03, ey = fy + h * .07;                               // eyes at ≈ 57 % of the head's height
  const bk = f.blink || 0, shut = bk > .75, half = bk > .25 && !shut;
  g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = INK; g.fillStyle = INK;
  for (const s of [-1, 1]) {
    const far = Math.max(0, s * turn), q = 1 - .22 * far;
    const x = fx + s * w * (.14 - .025 * far);                         // 0.28 head widths apart
    // brow: a thick, tapered stroke well above the eye
    const up = E.browUp && s === (turn < 0 ? -1 : 1) ? 1 : 0;
    const by = ey + h * (E.by - .05 * up) + (f.brow || 0) * h * -.045, bl = w * .085 * q, bt = E.bt * (up ? -.5 : 1);
    const xi = x - s * bl, xo = x + s * bl, yi = by + bt * bl * 1.1, yo = by - bt * bl * .5;
    const cxm = (xi + xo) / 2, cym = (yi + yo) / 2 - w * .028 * (E.bc + up * .8);
    g.lineWidth = lw * 1.45; g.beginPath(); g.moveTo(xi, yi); g.quadraticCurveTo(cxm, cym, xo, yo); g.stroke();
    // eye
    const kind = shut ? 'shut' : E.eye;
    if (kind === 'shut') {
      g.lineWidth = lw; g.beginPath(); g.moveTo(x - w * .05 * q, ey); g.quadraticCurveTo(x, ey + w * .022, x + w * .05 * q, ey); g.stroke();
    } else if (kind === 'dot') {
      const k = (E.big || 1) * (half ? .45 : 1);
      g.beginPath(); g.ellipse(x + gx, ey + gy + (half ? w * .012 : 0), w * .036 * q * (E.big || 1), w * .05 * k, 0, 0, 6.29); g.fill();
      if (half) { g.lineWidth = lw * .9; g.beginPath(); g.moveTo(x - w * .05 * q, ey - w * .01); g.lineTo(x + w * .05 * q, ey - w * .01); g.stroke(); }
    } else if (kind === 'lid') {
      const lid = clamp((E.lid ?? .4) + (f.lid || 0) + (half ? .3 : 0), 0, .95);
      const rx = w * .055 * q, ry = w * (.1 - .075 * lid), hl = w * .075 * q;
      g.save(); g.translate(x, ey - w * .02); g.rotate(-s * (E.lt || 0));
      g.save(); g.beginPath(); g.rect(-rx * 3, 0, rx * 6, ry * 3); g.clip();
      g.beginPath(); g.ellipse(gx * 1.4, gy * .5, rx, ry, 0, 0, 6.29); g.fill(); g.restore();
      g.lineWidth = lw * 1.1; g.beginPath(); g.moveTo(-hl, 0); g.lineTo(hl, 0); g.stroke();
      g.restore();
    } else if (kind === 'ring') {                                       // shock: two white rings with a small pupil
      const r = w * .1 * (1 - .12 * far), xr = fx + s * w * .125;
      g.fillStyle = '#ffffff'; g.lineWidth = lw * .85; g.beginPath(); g.arc(xr, ey, r, 0, 6.29); g.fill(); g.stroke();
      g.fillStyle = INK; g.beginPath(); g.arc(xr + gx * 2, ey + gy * 2, w * .022, 0, 6.29); g.fill();
    } else if (kind === 'arc') {
      g.lineWidth = lw; g.beginPath(); g.moveTo(x - w * .05 * q, ey + w * .012); g.quadraticCurveTo(x, ey - w * .05, x + w * .05 * q, ey + w * .012); g.stroke();
    } else if (kind === 'squint') {
      g.lineWidth = lw; g.beginPath(); g.moveTo(x + s * w * .045, ey - w * .035); g.lineTo(x - s * w * .03, ey); g.lineTo(x + s * w * .045, ey + w * .035); g.stroke();
    }
  }
  // mouth (≈ 77 % of the head's height)
  const mx = fx + turn * w * .03, my = fy + h * .27, m = clamp(f.mouth || 0, 0, 1), sg = turn < 0 ? -1 : 1;
  g.strokeStyle = INK; g.lineWidth = lw * .95; g.fillStyle = '#4a1822';
  if (L.mustache) {                                                     // drawn BEFORE an open mouth so the lip shows over it
    const col = L.mustache === true ? (L.hair || '#2b1d1a') : L.mustache, y = my - h * .065;
    g.fillStyle = col; g.lineWidth = lw * .45;
    for (const s of [-1, 1]) {
      g.beginPath(); g.moveTo(mx, y - w * .01);
      g.bezierCurveTo(mx + s * w * .05, y - w * .045, mx + s * w * .12, y - w * .01, mx + s * w * .14, y + w * .035);
      g.bezierCurveTo(mx + s * w * .1, y + w * .03, mx + s * w * .05, y + w * .03, mx, y + w * .018);
      g.closePath(); g.fill(); g.stroke();
    }
    g.fillStyle = '#4a1822'; g.lineWidth = lw * .95;
  }
  const kind = E.mouth;
  if (kind === 'grin' || (f.expr === 'laugh')) {                       // wide open, a white row of teeth on top
    const k = .6 + .4 * Math.max(m, .4), mw = w * .15, mh = w * .13 * k;
    const shp = () => { g.beginPath(); g.moveTo(mx - mw, my - w * .02); g.quadraticCurveTo(mx, my - w * .045, mx + mw, my - w * .02); g.quadraticCurveTo(mx + mw * .9, my + mh, mx, my + mh); g.quadraticCurveTo(mx - mw * .9, my + mh, mx - mw, my - w * .02); g.closePath(); };
    shp(); g.fill();
    g.save(); shp(); g.clip();
    g.fillStyle = '#e4677a'; g.beginPath(); g.ellipse(mx, my + mh * 1.05, mw * .55, mh * .5, 0, 0, 6.29); g.fill();
    g.fillStyle = '#ffffff'; g.fillRect(mx - mw, my - w * .06, mw * 2, w * .07);
    g.restore(); g.lineWidth = lw * .9; shp(); g.stroke();
  } else if (m > .08 || kind === 'o') {
    const k = kind === 'o' ? Math.max(.7, m) : m;
    g.beginPath(); g.ellipse(mx, my + w * .01, w * (.032 + k * .02), w * (.014 + k * .045), 0, 0, 6.29); g.fill(); g.stroke();
  } else {
    g.beginPath();
    if (kind === 'smile') { g.moveTo(mx - w * .065, my - w * .01); g.quadraticCurveTo(mx, my + w * .05, mx + w * .065, my - w * .01); }
    else if (kind === 'smirk') { g.moveTo(mx - sg * w * .04, my + w * .012); g.quadraticCurveTo(mx + sg * w * .03, my + w * .03, mx + sg * w * .07, my - w * .02); }
    else if (kind === 'frown') { g.moveTo(mx - w * .055, my + w * .025); g.quadraticCurveTo(mx, my - w * .03, mx + w * .055, my + w * .025); }
    else if (kind === 'wavy') { g.moveTo(mx - w * .055, my); g.quadraticCurveTo(mx - w * .028, my - w * .03, mx, my); g.quadraticCurveTo(mx + w * .028, my + w * .03, mx + w * .055, my); }
    else { g.moveTo(mx - w * .04, my + w * .006); g.quadraticCurveTo(mx, my - w * .006, mx + w * .04, my + w * .002); }    // a short flat dash
    g.stroke();
  }
  // stubble / freckles: dots on the lower half
  if (L.stubble || L.freckles) {
    g.fillStyle = L.freckles ? '#c98a6a' : 'rgba(40,28,30,.55)';
    const n = L.freckles ? 7 : 16;
    for (let k = 0; k < n; k++) {
      const a = (k / (n - 1)) * Math.PI * .8 + Math.PI * .1, rr = L.freckles ? w * .22 : w * (.3 + (k % 3) * .04);
      const x = mx + Math.cos(a) * rr * (L.freckles ? 1.2 : 1), y = L.freckles ? ey + w * .06 + Math.sin(a * 3) * w * .02 : my + Math.sin(a) * rr * .45 - w * .03;
      if (L.freckles && Math.abs(x - mx) < w * .1) continue;
      g.beginPath(); g.arc(x, y, w * (L.freckles ? .011 : .009), 0, 6.29); g.fill();
    }
  }
  if (f.blush) { g.fillStyle = 'rgba(240,110,120,.45)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(fx + s * w * .25, ey + w * .1, w * .06, w * .03, 0, 0, 6.29); g.fill(); } }
}

// ---------- hats and hair ----------
function hat(g, kind, w, h, L, lit) {
  const col = L.hatColor || '#2a2430';
  g.strokeStyle = INK; g.lineWidth = THIN + 1; g.lineJoin = 'round'; g.lineCap = 'round';
  const fillShaded = (path, base, cx, cy, ww, hh) => {
    path(); g.save(); g.clip(); g.fillStyle = shade(base, .72); g.fillRect(cx - ww, cy - hh, ww * 2, hh * 2);
    g.filter = `blur(${ww * .1 * RES}px)`; g.fillStyle = base; g.beginPath(); g.ellipse(cx + lit * ww * .15, cy - hh * .1, ww * .42, hh * .5, 0, 0, 6.29); g.fill(); g.filter = 'none'; g.restore();
    path(); g.stroke();
  };
  if (kind === 'top') {                       // a tall top hat
    const y0 = -h * .3, bw = w * .62, th = h * .62;
    const crown = () => { g.beginPath(); g.moveTo(-bw * .5, y0); g.lineTo(-bw * .46, y0 - th); g.quadraticCurveTo(0, y0 - th - h * .04, bw * .46, y0 - th); g.lineTo(bw * .5, y0); g.closePath(); };
    fillShaded(crown, col, 0, y0 - th / 2, bw * .5, th / 2);
    g.fillStyle = L.band || '#5a2630'; g.beginPath(); g.rect(-bw * .5, y0 - h * .1, bw, h * .085); g.fill(); g.stroke();
    const brim = () => { g.beginPath(); g.ellipse(0, y0, w * .48, h * .065, 0, 0, 6.29); };
    fillShaded(brim, shade(col, 1.15), 0, y0, w * .48, h * .065);
  } else if (kind === 'cap') {                // a flat cap with a short peak
    const y0 = -h * .2;
    const crown = () => { g.beginPath(); g.moveTo(-w * .5, y0 + h * .02); g.quadraticCurveTo(-w * .48, -h * .55, 0, -h * .56); g.quadraticCurveTo(w * .5, -h * .55, w * .5, y0 + h * .02); g.quadraticCurveTo(0, y0 - h * .05, -w * .5, y0 + h * .02); g.closePath(); };
    fillShaded(crown, col, 0, -h * .38, w * .5, h * .2);
    const peak = () => { g.beginPath(); g.moveTo(-w * .34, y0); g.quadraticCurveTo(0, y0 + h * .11, w * .34, y0); g.quadraticCurveTo(0, y0 + h * .03, -w * .34, y0); g.closePath(); };
    fillShaded(peak, shade(col, .8), 0, y0 + h * .04, w * .34, h * .06);
    g.fillStyle = shade(col, 1.2); g.beginPath(); g.arc(0, -h * .55, w * .03, 0, 6.29); g.fill(); g.stroke();
  } else if (kind === 'bowler') {             // a round bowler
    const y0 = -h * .3;
    const dome = () => { g.beginPath(); g.moveTo(-w * .38, y0); g.bezierCurveTo(-w * .4, -h * .82, w * .4, -h * .82, w * .38, y0); g.closePath(); };
    fillShaded(dome, col, 0, -h * .5, w * .38, h * .25);
    g.fillStyle = L.band || shade(col, .6); g.beginPath(); g.rect(-w * .38, y0 - h * .07, w * .76, h * .06); g.fill(); g.stroke();
    const brim = () => { g.beginPath(); g.ellipse(0, y0, w * .5, h * .06, 0, 0, 6.29); };
    fillShaded(brim, shade(col, 1.1), 0, y0, w * .5, h * .06);
  } else if (kind === 'helmet') {             // a round helmet with a lip
    const y0 = -h * .12;
    const dome = () => { g.beginPath(); g.moveTo(-w * .54, y0); g.bezierCurveTo(-w * .54, -h * .72, w * .54, -h * .72, w * .54, y0); g.closePath(); };
    fillShaded(dome, col, 0, -h * .35, w * .54, h * .3);
  } else if (kind === 'bun') {                // hair in a bun (no hat)
    g.fillStyle = L.hair || '#2b1d1a'; g.beginPath(); g.arc(0, -h * .56, w * .11, 0, 6.29); g.fill(); g.stroke();
  }
}
// Hair is part of the head: a cap of colour on the crown, clipped to the head, drawn before the outline.
function hair(g, w, h, L, turn) {
  if (!L.hair || L.bald) return;
  g.fillStyle = L.hair;
  const k = L.hairLen ?? .34;                // how far down the forehead it comes (× h from the top)
  g.beginPath(); g.moveTo(-w * .6, -h * .6);
  g.lineTo(w * .6, -h * .6); g.lineTo(w * .6, -h * .5 + h * k * .7);
  g.quadraticCurveTo(w * .2 + turn * w * .1, -h * .5 + h * k * 1.05, -w * .05 + turn * w * .15, -h * .5 + h * k * .78);
  g.quadraticCurveTo(-w * .35, -h * .5 + h * k * 1.08, -w * .6, -h * .5 + h * k * .8); g.closePath(); g.fill();
  if (L.sideburns) for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * w * .47, -h * .02, w * .04, h * .13, s * .1, 0, 6.29); g.fill(); }
}

// ---------- limbs ----------
function limb(g, x0, y0, a1, a2, l1, l2, w, side, sleeve) {
  const s = side;
  const x1 = x0 + Math.sin(a1 * D2R) * l1 * s, y1 = y0 + Math.cos(a1 * D2R) * l1;
  const a = a1 + a2, x2 = x1 + Math.sin(a * D2R) * l2 * s, y2 = y1 + Math.cos(a * D2R) * l2;
  g.strokeStyle = INK; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x1, y1, x2, y2); g.stroke();
  if (sleeve) {                               // a short tube of the coat's colour over the upper arm, outlined
    const sx = x0 + (x1 - x0) * .78, sy = y0 + (y1 - y0) * .78;
    g.lineWidth = w * 1.75 + THIN * 1.2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(sx, sy); g.stroke();
    g.strokeStyle = sleeve; g.lineWidth = w * 1.75; g.beginPath(); g.moveTo(x0, y0); g.lineTo(sx, sy); g.stroke();
  }
  return [x2, y2, a * s];
}
function handBall(g, x, y, glove) {
  g.fillStyle = glove || INK; g.strokeStyle = INK; g.lineWidth = 5;
  g.beginPath(); g.arc(x, y, 17, 0, 6.29); g.fill(); if (glove) g.stroke();
}

// ---------- props held in a hand ----------
const PROPS = {
  pen(g, x, y, s) { g.save(); g.translate(x, y); g.rotate(-.6 * s); g.strokeStyle = INK; g.lineWidth = 5; g.fillStyle = '#d8d2c0';
    g.beginPath(); g.moveTo(-5, -70); g.lineTo(5, -70); g.lineTo(3, 24); g.lineTo(0, 34); g.lineTo(-3, 24); g.closePath(); g.fill(); g.stroke(); g.restore(); },
  paper(g, x, y, s) { g.save(); g.translate(x, y); g.rotate(-.12 * s); g.fillStyle = '#f4ecd6'; g.strokeStyle = INK; g.lineWidth = 5;
    g.beginPath(); g.rect(-50, -96, 100, 128); g.fill(); g.stroke(); g.strokeStyle = '#8a8070'; g.lineWidth = 3; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(-36, -76 + k * 20); g.lineTo(36 - (k % 2) * 18, -76 + k * 20); g.stroke(); } g.restore(); },
  mug(g, x, y, s) { g.save(); g.translate(x, y); g.strokeStyle = INK; g.lineWidth = 6; g.fillStyle = '#d8a34a';
    g.beginPath(); g.roundRect(-26, -64, 52, 72, 8); g.fill(); g.stroke(); g.fillStyle = '#fff6e6'; g.beginPath(); g.ellipse(0, -64, 28, 10, 0, 0, 6.29); g.fill(); g.stroke();
    g.beginPath(); g.arc(s * 30, -30, 15, -1.3, 1.3); g.stroke(); g.restore(); },
  bucket(g, x, y) { g.save(); g.translate(x, y); g.strokeStyle = INK; g.lineWidth = 6; g.fillStyle = '#7f8a96';
    g.beginPath(); g.arc(0, 10, 40, Math.PI, 0); g.stroke(); g.beginPath(); g.moveTo(-40, 10); g.lineTo(-32, 96); g.lineTo(32, 96); g.lineTo(40, 10); g.closePath(); g.fill(); g.stroke(); g.restore(); },
};

// ---------- one character card ----------
export class Toon {
  // look: { height, headW, cloth, clothDark, glove, sleeve(bool), belt, buttons, straps, vest, apron, collar, tie, pattern,
  //         hat, hatColor, band, hair, hairLen, sideburns, bald, mustache, stubble, freckles, skin, body:'coat'|'robe'|'dress' }
  constructor(look, scene) {
    this.look = look;
    this.c = document.createElement('canvas'); this.c.width = CW * RES; this.c.height = CH * RES; this.g = this.c.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.c); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    const H = look.height || 1.6, px = H / SOLE;
    this.px = px;
    const geo = new THREE.PlaneGeometry(CW * px, CH * px); geo.translate(0, (CH / 2 - (CH - SOLE - TOP)) * px, 0);
    this.mat = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, depthWrite: true, alphaTest: .02, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat); this.mesh.layers.set(1);
    const sc = document.createElement('canvas'); sc.width = sc.height = 128; const sx = sc.getContext('2d');
    const gr = sx.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(30,20,40,1)'); gr.addColorStop(.6, 'rgba(30,20,40,1)'); gr.addColorStop(1, 'rgba(30,20,40,0)');
    sx.fillStyle = gr; sx.fillRect(0, 0, 128, 128);
    const sg = new THREE.PlaneGeometry(.5, .5); sg.rotateX(-Math.PI / 2);
    this.shadow = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, opacity: .38, depthWrite: false }));
    this.shadow.layers.set(1); this.shadow.renderOrder = -1;
    // the caster: the same drawing on an invisible card in the world layer, seen only by the shadow pass
    this.caster = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: this.tex, alphaTest: .5, colorWrite: false, depthWrite: false, side: THREE.DoubleSide }));
    this.caster.castShadow = true; this.caster.userData.shadowOnly = true;
    (scene.userData.shadowOnly ||= []).push(this.caster);
    scene.add(this.mesh); scene.add(this.shadow); scene.add(this.caster);
    this.key = '';
  }
  place(x, y, z, cam, tint = [1, 1, 1], scale = 1, pitch = 0) {
    this.mesh.position.set(x, y, z); this.mesh.scale.setScalar(scale);
    this.mesh.rotation.order = 'YXZ'; this.mesh.rotation.x = pitch;
    this.mesh.rotation.y = Math.atan2(cam.position.x - x, cam.position.z - z);
    this.shadow.position.set(x, y + .012, z); this.shadow.scale.set(scale, 1, scale * .5); this.shadow.rotation.y = this.mesh.rotation.y;
    this.mat.color.setRGB(...tint);
    this.caster.position.copy(this.mesh.position); this.caster.scale.copy(this.mesh.scale); this.caster.rotation.copy(this.mesh.rotation);
  }
  castFrom(light, isDir = false) {
    const m = this.mesh.position, dx = isDir ? -light.x : light.x - m.x, dz = isDir ? -light.z : light.z - m.z;
    this.caster.rotation.set(0, Math.atan2(dx, dz), 0);
    const n = Math.hypot(dx, dz) || 1, sc = this.mesh.scale.x;
    this.shadow.position.set(m.x - dx / n * .1 * sc, m.y + .012, m.z - dz / n * .1 * sc);
    this.shadow.rotation.y = Math.atan2(dx, dz); this.shadow.scale.set(sc * .8, 1, sc * 1.1);
  }
  hide() { this.mesh.visible = this.shadow.visible = this.caster.visible = false; }
  show() { this.mesh.visible = this.shadow.visible = this.caster.visible = true; }
  get visible() { return this.mesh.visible; }
  toWorld(dx, y, lift = .004) {
    const s = this.px * this.mesh.scale.x, ry = this.mesh.rotation.y, pt = this.mesh.rotation.x, m = this.mesh.position;
    const lx = dx * s, ly = (SOLE - y) * s, fwd = ly * Math.sin(pt) + lift;
    return new THREE.Vector3(m.x + Math.cos(ry) * lx + Math.sin(ry) * fwd, m.y + ly * Math.cos(pt), m.z - Math.sin(ry) * lx + Math.cos(ry) * fwd);
  }
  shoulder(side) { return this.toWorld(side * this.bw * .4, this.shY ?? BODY_T + 40); }
  hand(side, dx = 0, dy = 0) { const h = this.hands && this.hands[side < 0 ? 'L' : 'R']; return h ? this.toWorld(h[0] - CW / 2 + dx, h[1] + dy) : null; }
  get bw() { return (this.look.bodyW || .88) * (this.look.headW || HW); }
  // p: { mouth, blink, expr, look, lookY, gazeX, gazeY, lid, brow, lean, bob, tilt, armL:[a,b], armR:[a,b], propL, propR, flip,
  //      legs:[aL,aR] (deg, + = forward-out; walking), sweat, blush,
  //      lit (-1 / 1: the side the key light is on), key (hex: the key light's colour on the lit side), keyA (0..1),
  //      shade (hex: the ambient colour of the shadow side), core (0..1: how deep the core shadow is; .25 day, .6 night),
  //      noArmL, noArmR (leave that arm out: an Arm3D draws it so the hand can touch a 3D thing) }
  draw(p = {}) {
    const key = JSON.stringify(p, (k, v) => typeof v === 'number' ? Math.round(v * 40) / 40 : v);
    if (key === this.key) return; this.key = key;
    const g = this.g, L = this.look;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW * RES, CH * RES); g.setTransform(RES, 0, 0, RES, 0, TOP * RES);
    const cx = CW / 2, lit = p.lit ?? -1, bob = p.bob || 0;
    g.translate(cx, SOLE); if (p.flip) g.scale(-1, 1); g.rotate((p.lean || 0) * D2R); g.translate(-cx, -SOLE);
    const hw = L.headW || HW, hh = hw * (HH / HW), bw = this.bw;
    const robe = L.body === 'robe' || L.body === 'dress';
    const bTop = BODY_T + bob, bBot = (robe ? 900 : BODY_B) + bob * .5;
    const coreK = p.core ?? .32, shadeCol = p.shade || L.shade || '#cfc9e4';
    const cloth = L.cloth || '#3f6f8f';
    // legs: long thin sticks with tiny feet
    const legs = p.legs || [0, 0];
    for (const s of [-1, 1]) {
      const a = (s < 0 ? legs[0] : legs[1]) * D2R, x0 = cx + s * bw * .2, y0 = bBot - 24;
      const len = SOLE - 12 - y0, fx = x0 + Math.sin(a) * len * .5 * s + s * 4, fy = y0 + Math.cos(a) * len;
      g.strokeStyle = INK; g.lineWidth = LIMB; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + s * 2, (y0 + fy) / 2, fx, fy); g.stroke();
      g.fillStyle = INK; g.beginPath(); g.ellipse(fx + s * 12, fy + 2, 24, 11, 0, 0, 6.29); g.fill();
    }
    // body: a barrel with rounded corners, shaded as a cylinder
    const r = robe ? 40 : 46, flare = robe ? bw * .14 : 0;
    const bodyPath = () => { g.beginPath(); g.moveTo(cx - bw / 2 + r, bTop); g.lineTo(cx + bw / 2 - r, bTop); g.quadraticCurveTo(cx + bw / 2, bTop, cx + bw / 2 + 2, bTop + r);
      g.lineTo(cx + bw / 2 + flare, bBot - r); g.quadraticCurveTo(cx + bw / 2 + flare, bBot, cx + bw / 2 + flare - r, bBot);
      g.lineTo(cx - bw / 2 - flare + r, bBot); g.quadraticCurveTo(cx - bw / 2 - flare, bBot, cx - bw / 2 - flare, bBot - r);
      g.lineTo(cx - bw / 2 - 2, bTop + r); g.quadraticCurveTo(cx - bw / 2, bTop, cx - bw / 2 + r, bTop); g.closePath(); };
    under(g, bodyPath, lit, .8);
    bodyPath(); g.save(); g.clip();
    const dk = L.clothDark || shade(cloth, .55), lt = mix(cloth, '#ffffff', .14);
    const cyl = g.createLinearGradient(cx - lit * (bw / 2 + flare), 0, cx + lit * (bw / 2 + flare), 0);   // from the lit edge to the far edge
    cyl.addColorStop(0, mix(lt, cloth, .45)); cyl.addColorStop(.28, lt); cyl.addColorStop(.62, cloth); cyl.addColorStop(1, dk);
    g.fillStyle = cyl; g.fillRect(cx - bw, bTop - 10, bw * 2, bBot - bTop + 20);
    const top = g.createLinearGradient(0, bTop, 0, bTop + 60); top.addColorStop(0, 'rgba(20,14,24,.28)'); top.addColorStop(1, 'rgba(20,14,24,0)');
    g.fillStyle = top; g.fillRect(cx - bw, bTop, bw * 2, 60);                 // the head's shadow on the chest
    const hy = robe ? bTop + 150 : bBot;
    if (L.pattern === 'stripes') { g.strokeStyle = shade(cloth, .72); g.lineWidth = 7; for (let x = cx - bw; x < cx + bw; x += 30) { g.beginPath(); g.moveTo(x, bTop); g.lineTo(x, bBot); g.stroke(); } }
    if (L.pattern === 'dots') { g.fillStyle = L.patternColor || shade(cloth, 1.5); for (let y = bTop + 20; y < bBot; y += 32) for (let x = cx - bw / 2 + ((y / 32) % 2) * 16; x < cx + bw / 2; x += 32) { g.beginPath(); g.arc(x, y, 5, 0, 6.29); g.fill(); } }
    if (L.pattern === 'check') { g.strokeStyle = shade(cloth, .7); g.lineWidth = 4; for (let x = cx - bw; x < cx + bw; x += 34) { g.beginPath(); g.moveTo(x, bTop); g.lineTo(x, bBot); g.stroke(); } for (let y = bTop; y < bBot; y += 34) { g.beginPath(); g.moveTo(cx - bw, y); g.lineTo(cx + bw, y); g.stroke(); } }
    if (L.vest) { g.fillStyle = L.vest; g.beginPath(); g.moveTo(cx - bw * .5, bTop); g.lineTo(cx - bw * .12, bTop); g.lineTo(cx, bTop + 90); g.lineTo(cx + bw * .12, bTop); g.lineTo(cx + bw * .5, bTop); g.lineTo(cx + bw * .5, bBot); g.lineTo(cx - bw * .5, bBot); g.closePath(); g.globalAlpha = .9; g.fill(); g.globalAlpha = 1;
      g.strokeStyle = shade(L.vest, .55); g.lineWidth = 4; g.stroke(); }
    if (L.collar !== false) { g.fillStyle = L.shirt || '#f2efe8'; g.strokeStyle = INK; g.lineWidth = 4;
      g.beginPath(); g.moveTo(cx - bw * .2, bTop); g.lineTo(cx, bTop + 62); g.lineTo(cx + bw * .2, bTop); g.closePath(); g.fill(); g.stroke(); }
    if (L.tie) { g.fillStyle = L.tie; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - 12, bTop + 8); g.lineTo(cx + 12, bTop + 8); g.lineTo(cx + 16, bTop + 96); g.lineTo(cx, bTop + 116); g.lineTo(cx - 16, bTop + 96); g.closePath(); g.fill(); g.stroke(); }
    if (L.buttons) { g.fillStyle = L.buttons; g.strokeStyle = INK; g.lineWidth = 3; for (let y = bTop + 90; y < hy - 30; y += 44) { g.beginPath(); g.arc(cx + 2, y, 8, 0, 6.29); g.fill(); g.stroke(); } }
    if (L.apron) { g.fillStyle = L.apron === true ? '#ece6d6' : L.apron; g.strokeStyle = shade(L.apron === true ? '#ece6d6' : L.apron, .6); g.lineWidth = 4;
      g.beginPath(); g.roundRect(cx - bw * .34, bTop + 70, bw * .68, bBot - bTop - 60, 14); g.fill(); g.stroke(); }
    if (L.straps) { g.strokeStyle = L.straps; g.lineWidth = 16; g.beginPath(); g.moveTo(cx - bw * .45, bTop + 10); g.lineTo(cx + bw * .45, bBot - 40); g.stroke(); }
    if (L.belt) { const y = robe ? bTop + 150 : bBot - 62; g.fillStyle = L.belt; g.fillRect(cx - bw, y, bw * 2, 26); g.strokeStyle = INK; g.lineWidth = 4;
      g.beginPath(); g.moveTo(cx - bw, y); g.lineTo(cx + bw, y); g.moveTo(cx - bw, y + 26); g.lineTo(cx + bw, y + 26); g.stroke();
      g.fillStyle = L.buckle || '#e0b850'; g.beginPath(); g.rect(cx - 15, y + 1, 30, 24); g.fill(); g.stroke(); }
    g.restore();
    ink(g, bodyPath);
    // arms
    const sh = bTop + 44, sleeve = L.sleeve ? (L.sleeveColor || cloth) : null;
    const aL = p.armL || [10, 6], aR = p.armR || [10, 6];
    const hL = p.noArmL ? null : limb(g, cx - bw * .4, sh, aL[0], aL[1], 112, 104, LIMB, -1, sleeve);
    const hR = p.noArmR ? null : limb(g, cx + bw * .4, sh, aR[0], aR[1], 112, 104, LIMB, 1, sleeve);
    for (const [h, prop, s] of [[hL, p.propL, -1], [hR, p.propR, 1]]) {
      if (!h) continue;
      if (prop && PROPS[prop]) PROPS[prop](g, h[0], h[1], s, p);
      handBall(g, h[0], h[1], L.glove);
    }
    this.hands = { L: hL, R: hR }; this.shY = sh;
    // head
    g.save(); g.translate(cx, HCY + bob); g.rotate((p.tilt || 0) * D2R);
    const turn = clamp(p.look || 0, -1, 1), hp = () => headPath(g, hw, hh, turn);
    if (L.hat && L.hatBack) hat(g, L.hat, hw, hh, L, lit);
    under(g, hp, lit);
    ball(g, hp, hw, hh, { base: L.skin || '#ffffff', shadeCol, lit, core: coreK, key: p.key, keyA: p.keyA ?? 0, bounce: p.bounce });
    g.save(); hp(); g.clip(); hair(g, hw, hh, L, turn); g.restore();
    ink(g, hp);
    if (L.hat && !L.hatBack) hat(g, L.hat, hw, hh, L, lit);
    face(g, hw, hh, p, L);
    if (p.sweat) { g.globalAlpha = Math.min(1, p.sweat); g.fillStyle = '#9fd4ff'; g.strokeStyle = INK; g.lineWidth = 5;
      for (const [x, y, k] of [[.36, -.18, 1], [-.38, -.08, .7]]) { g.save(); g.translate(hw * x, hh * y); g.scale(k, k); g.beginPath(); g.moveTo(0, -26); g.quadraticCurveTo(16, 4, 0, 12); g.quadraticCurveTo(-16, 4, 0, -26); g.fill(); g.stroke(); g.restore(); }
      g.globalAlpha = 1; }
    g.restore();
    this.tex.needsUpdate = true;
  }
}

// A stick arm in 3D for a hand that must touch a 3D thing (a pump handle, a pen on a map, a lamp).
export class Arm3D {
  constructor(scene, toon) {
    this.toon = toon; const px = toon.px;
    this.mat = new THREE.MeshBasicMaterial({ color: INK });
    this.tube = new THREE.Mesh(new THREE.BufferGeometry(), this.mat); this.tube.layers.set(1); this.tube.frustumCulled = false;
    this.dot = new THREE.Mesh(new THREE.SphereGeometry(17 * px, 20, 14), new THREE.MeshBasicMaterial({ color: toon.look.glove || INK })); this.dot.layers.set(1);
    this.r = LIMB / 2 * px; scene.add(this.tube); scene.add(this.dot); this.hide();
  }
  set(side, hand, { sag = .05, tint = [1, 1, 1] } = {}) {
    const a = this.toon.shoulder(side), mid = a.clone().lerp(hand, .5);
    mid.y -= sag; mid.x += side * sag * .8 * Math.cos(this.toon.mesh.rotation.y);
    this.tube.geometry.dispose();
    this.tube.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, hand), 14, this.r, 6, false);
    this.dot.position.copy(hand); this.mat.color.set(INK).multiply(new THREE.Color().setRGB(...tint));
    this.tube.visible = this.dot.visible = true;
  }
  hide() { this.tube.visible = this.dot.visible = false; }
}

// a talking-mouth value from the loudness envelope, with the 2-3 frame flap of the style
export function flap(env, t, fps = 30) {
  const i = Math.floor(t * fps), a = env[i] || 0;
  if (a < .08) return 0;
  return Math.min(1, a * 1.25) * ((i % 3) / 2 < .9 ? 1 : .25);
}
// Blinks: one every 0.9-2.4 s, four frames (half, shut, shut, half), and one across every change of expression.
export function blinkAt(t, seed = 1, swaps = [], fps = 30) {
  const shapeF = f => f < 0 || f > 3 ? 0 : (f === 0 || f === 3 ? .5 : 1);
  let v = 0;
  for (const ts of swaps) v = Math.max(v, shapeF(Math.round((t - ts) * fps) + 2));
  let s = seed * 7.31, start = .5 + (seed % 3) * .35;
  while (start < t + .2) { v = Math.max(v, shapeF(Math.floor((t - start) * fps + 1e-6))); s = (s * 9301 + 49297) % 233280; start += .9 + (s / 233280) * 1.5; }
  return v;
}
