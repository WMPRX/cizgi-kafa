// Tulumba — sample short of the "çizgi karakter" kit (36 s, Turkish).
// Story: London 1854, the Broad Street cholera outbreak. John Snow maps the deaths around one water pump; the brewery's
// workers stay well because they never drink from it. The well was fouled by a leaking cesspit next to it.
// Sets (far apart in x): STREET (x≈0), STUDY (x≈100), BREWERY (x≈200), CUTAWAY (x≈300).
// Every visual event is pinned to a word of voice/words.json: W('word', n) = start of the n-th match.
// Light per set (one visible key, warm against cool, real cast shadows):
//   street   the gas lamp over the pump (warm, shadows) against a blue night and a cool moon; lit windows make warm pools
//   study    the candle on the desk (warm, shadows on wall and map) against a blue window
//   brewery  the fire under the copper (orange, shadows) against blue brick and blue windows
//   cutaway  cold blue underground; the gas lamp still burns on the street above; the well water glows cyan
// Cutting: the reference cuts every 2-10 s (5-24 a minute) and holds still in 17-47 % of its steps; this short cuts
// 9 times in 36 s and glides or whips in between (analiz/hareket.md).
import * as THREE from 'three';
import { stoneTex, woodTex, painted, flat, rng, D } from '/engine/src/paint.js';
import { Toon, Arm3D, INK, flap, blinkAt } from '/engine/src/toon.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { Smoke, glow } from '/engine/src/fx.js';
import { LOOK as CAST } from './look.js';

export const LOOK = CAST;
export const NAME = 'tulumba';
export const FPS = 30;
export let DUR = 36.9;
export const CUES = [];

const S = smoother;
const ramp = (t, a, b) => S((t - a) / (b - a));
const lerpN = (a, b, k) => a + (b - a) * k;
const V = (...a) => new THREE.Vector3(...a);
const HDR = (r, g, b) => new THREE.Color().setRGB(r, g, b);
let W, C;
const cast = {}, dyn = {}, sets = {};

function wordTimes(words) {
  const norm = s => s.toLocaleLowerCase('tr-TR').replace(/[^\p{L}\p{N}]/gu, '');
  return (w, n = 1) => { let k = 0; for (const x of words) if (norm(x.word) === norm(w) && ++k === n) return x.start; throw new Error('word not found: ' + w + ' #' + n); };
}
function shadows(g) {
  g.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh) return;
    if (o.material.isMeshLambertMaterial) o.receiveShadow = true;
    if (/Box|Cylinder|Extrude|Lathe|Torus|Sphere/.test(o.geometry.type) && !o.userData.noShadow) o.castShadow = true;
  });
}
function cvs(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const box = (g, w, h, d, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; };
const cyl = (g, r0, r1, h, mat, x, y, z, seg = 20) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat); m.position.set(x, y, z); g.add(m); return m; };
const brickTex = (base, rep, seed = 3) => stoneTex({ base, bw: 64, bh: 26, seed, rep });
function setLights(g, list) { const L = new THREE.Group(); list.forEach(l => L.add(l)); g.add(L); return L; }
function point(color, intensity, pos, { shadow = false, near = .1, far = 18 } = {}) {
  const l = new THREE.PointLight(color, intensity, 0, 1); l.position.set(...pos);
  if (shadow) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.camera.near = near; l.shadow.camera.far = far; l.shadow.bias = -.004; l.shadow.normalBias = .04; l.shadow.radius = 3; }
  return l;
}
function spot(color, intensity, pos, target, angle, { size = 2048, far = 60 } = {}) {
  const l = new THREE.SpotLight(color, intensity, 0, angle, .4, 0); l.position.set(...pos); l.target.position.set(...target); l.castShadow = true;
  l.shadow.mapSize.set(size, size); l.shadow.camera.near = 1; l.shadow.camera.far = far; l.shadow.bias = -.0006; l.shadow.normalBias = .03; l.shadow.radius = 3;
  return l;
}
// a painted sign (lettering with thin dark outlines), lit by the scene
function sign(text, w, h, { bg = '#2d4a3a', fg = '#f0d27a', font = 'Georgia, serif', size = .56 } = {}) {
  return painted(cvs(1024, Math.round(1024 * h / w), (g, W2, H2) => {
    g.fillStyle = bg; g.fillRect(0, 0, W2, H2); g.strokeStyle = fg; g.lineWidth = H2 * .05; g.strokeRect(H2 * .08, H2 * .08, W2 - H2 * .16, H2 * .84);
    g.font = `700 ${H2 * size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = H2 * .04; g.strokeStyle = '#1a1410'; g.strokeText(text, W2 / 2, H2 * .54); g.fillStyle = fg; g.fillText(text, W2 / 2, H2 * .54);
  }));
}

// ---------------------------------------------------------------- the pump (shared by street and cutaway)
function pump(g, x, z) {
  const iron = flat('#2e4a40'), dark = flat('#24352f'), stone = painted(stoneTex({ base: '#8f8a86', bw: 128, bh: 64, rep: [1, 1] }));
  const P = new THREE.Group(); P.position.set(x, 0, z); g.add(P);
  box(P, 1.1, .16, .8, stone, 0, .08, .05);
  cyl(P, .15, .18, 1.55, iron, 0, .92, 0, 24);                                   // the column
  for (const y of [.3, 1.45]) { const r = new THREE.Mesh(new THREE.TorusGeometry(.17, .035, 8, 24), dark); r.rotation.x = Math.PI / 2; r.position.y = y; P.add(r); }
  const cap = new THREE.Mesh(new THREE.SphereGeometry(.2, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), iron); cap.position.y = 1.7; P.add(cap);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(.06, 12, 8), dark); knob.position.y = 1.9; P.add(knob);
  const sp = cyl(P, .045, .055, .38, dark, 0, 1.0, .22); sp.rotation.x = Math.PI / 2 - .25;   // the spout
  // the handle: pivots at the top, its far end is where a hand holds it
  const pivot = new THREE.Group(); pivot.position.set(.12, 1.58, 0); P.add(pivot);
  const bar = cyl(pivot, .025, .025, .78, dark, 0, 0, 0, 10); bar.rotation.z = Math.PI / 2; bar.position.x = .39;
  const grip = new THREE.Mesh(new THREE.SphereGeometry(.045, 10, 8), dark); grip.position.x = .78; pivot.add(grip);
  P.userData = { pivot, spoutAt: () => P.localToWorld(V(0, .93, .4)), gripAt: () => grip.getWorldPosition(V()) };
  return P;
}

// ---------------------------------------------------------------- STREET
function buildStreet(scene) {
  const g = new THREE.Group(); scene.add(g);
  const cob = painted(stoneTex({ base: '#a29c94', bw: 48, bh: 40, seed: 5, rep: [18, 18] }));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), cob); ground.rotation.x = -Math.PI / 2; g.add(ground);
  const curb = painted(stoneTex({ base: '#9a9490', bw: 128, bh: 48, rep: [12, 1] }));
  box(g, 40, .18, 2.2, curb, 0, .09, -5.0);
  // row of brick houses along z = -6 (the camera mostly looks toward -z)
  const R = rng(7);
  const bricks = ['#c89a50', '#e2d2a4', '#bc8c4c', '#d4c49c'];                  // brick, stucco, brick, stucco (London terraces)
  const winLit = new THREE.MeshBasicMaterial({ color: HDR(1.05, .82, .42) }), winDark = new THREE.MeshBasicMaterial({ color: '#1c2244' });
  const frameM = flat('#e8e0cc'), doorM = painted(woodTex({ base: '#4f7f8f', rep: [1, 2], vertical: true })), crepe = flat('#1e1a26');
  dyn.windows = [];
  for (let i = -4; i <= 4; i++) {
    const x = i * 4.2, h = 8.5 + R() * 2.2;
    if (i === 2) continue;                                                       // the brewery stands here
    const fc = bricks[(i + 8) % 4], stucco = (i + 8) % 2 === 1;
    box(g, 4.18, h, 1.2, painted(stucco ? stoneTex({ base: fc, bw: 192, bh: 72, seed: i + 9, rep: [2, h / 3] }) : brickTex(fc, [3, h / 2], i + 9)), x, h / 2, -6.7);
    box(g, 4.3, .25, 1.35, frameM, x, h, -6.65);                                  // cornice
    const dead = [-2, -1, 1, 3].includes(i);                                       // houses where someone died: dark windows, crepe on the door
    for (let f = 0; f < 3; f++) for (const dx of [-1.15, 1.15]) {
      if (f === 0 && dx > 0) continue;
      const wx = x + dx, wy = 1.6 + f * 2.5, lit = !dead && R() > .3;
      box(g, .95, 1.35, .1, frameM, wx, wy, -6.08);
      const p = new THREE.Mesh(new THREE.PlaneGeometry(.78, 1.18), lit ? winLit : winDark); p.position.set(wx, wy, -6.02); g.add(p);
      box(g, .05, 1.18, .04, frameM, wx, wy, -6.0); box(g, .78, .05, .04, frameM, wx, wy, -6.0);
      if (lit && f === 0) dyn.windows.push(V(wx, wy, -5.6));
    }
    box(g, 1.05, 2.15, .12, doorM, x + 1.15, 1.08, -6.05);
    box(g, 1.25, .12, .2, frameM, x + 1.15, 2.22, -6.0);
    if (dead) {                                                                    // a black bow on the door
      const pl = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), new THREE.MeshBasicMaterial({ color: HDR(2.6, 1.8, .8) })); pl.position.set(x + 1.15, 2.55, -5.85); g.add(pl); pl.userData.noShadow = true;
      dyn.doorLamps = (dyn.doorLamps || []).concat([V(x + 1.15, 2.5, -5.6)]);
      const b = new THREE.Group(); b.position.set(x + 1.15, 1.75, -5.95); g.add(b);
      for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.SphereGeometry(.12, 10, 8), crepe); l.scale.set(1.2, .7, .4); l.position.x = s * .13; b.add(l);
        const t = box(b, .07, .5, .03, crepe, s * .06, -.28, 0); t.rotation.z = s * .2; }
    }
  }
  // the brewery on the corner: taller, its own colour, a big sign and warm windows
  const bx = 2 * 4.2;
  box(g, 4.2, 11, 1.4, painted(brickTex('#c08e58', [3, 5.5], 21)), bx, 5.5, -6.8);
  box(g, 4.0, .9, .12, sign('LION BREWERY', 4.0, .9, { bg: '#7a2a2a', fg: '#f3d27a' }), bx, 4.4, -6.02);
  for (const [dx, y] of [[-1.1, 2.0], [1.1, 2.0], [-1.1, 6.2], [1.1, 6.2], [0, 8.6]]) {
    box(g, 1.3, 1.6, .1, frameM, bx + dx, y, -6.06);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 1.42), new THREE.MeshBasicMaterial({ color: HDR(.92, .68, .36) })); p.position.set(bx + dx, y, -6.0); g.add(p);
  }
  for (const [dx, dz] of [[-1.4, -5.3], [-.7, -5.3], [-1.05, -5.3]]) {             // barrels outside
    const b = cyl(g, .32, .32, .78, painted(woodTex({ base: '#8a5a32', rep: [2, 1], vertical: true })), bx + dx, dx === -1.05 ? 1.17 : .39, dz);
    for (const y of [-.25, .25]) { const r = new THREE.Mesh(new THREE.TorusGeometry(.325, .02, 6, 24), flat('#2a2a30')); r.rotation.x = Math.PI / 2; r.position.y = y; b.add(r); }
  }
  // the pump, and the gas lamp above it (the key light of the street)
  dyn.pumpS = pump(g, 0, -2.6);
  const post = flat('#22262e');
  cyl(g, .06, .08, 3.3, post, 1.7, 1.65, -2.9);
  box(g, .34, .06, .34, post, 1.7, 3.33, -2.9);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(.2, .14, .42, 4), new THREE.MeshBasicMaterial({ color: HDR(3.4, 2.4, 1.1) })); glass.position.set(1.7, 3.58, -2.9); glass.rotation.y = Math.PI / 4; g.add(glass);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(.28, .22, 4), post); roof.position.set(1.7, 3.9, -2.9); roof.rotation.y = Math.PI / 4; g.add(roof);
  glass.userData.noShadow = true;
  dyn.lampS = V(1.7, 3.58, -2.9);
  // a bucket under the spout (the close-up of the clear water)
  const bucket = new THREE.Group(); bucket.position.set(0, .16, -2.18); g.add(bucket);
  const bm = new THREE.Mesh(new THREE.CylinderGeometry(.2, .16, .32, 24, 1, true), flat('#8a929e', { side: THREE.DoubleSide })); bm.position.y = .16; bucket.add(bm);
  const bb = new THREE.Mesh(new THREE.CircleGeometry(.16, 24), flat('#6a7280')); bb.rotation.x = -Math.PI / 2; bb.position.y = .01; bucket.add(bb);
  const water = new THREE.Mesh(new THREE.CircleGeometry(.19, 32), new THREE.MeshBasicMaterial({ color: HDR(.62, .86, .95) }));
  water.rotation.x = -Math.PI / 2; water.position.y = .25; bucket.add(water); water.userData.noShadow = true;
  for (const y of [.04, .29]) { const r = new THREE.Mesh(new THREE.TorusGeometry(.2 - (.29 - y) * .12, .012, 6, 24), flat('#4a525e')); r.rotation.x = Math.PI / 2; r.position.y = y; bucket.add(r); }
  dyn.water = water; dyn.waterAt = V(0, .41, -2.18);
  // sky: a moon over the roofs
  const moon = new THREE.Mesh(new THREE.CircleGeometry(1.4, 40), new THREE.MeshBasicMaterial({ color: HDR(1.6, 1.62, 1.75) })); moon.position.set(-9, 15, -20); g.add(moon);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), new THREE.MeshBasicMaterial({ map: cvs(64, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, D('#24347a')); gr.addColorStop(.7, D('#4a62b8')); gr.addColorStop(1, D('#7a86c8')); c.fillStyle = gr; c.fillRect(0, 0, w, h); }) }));
  back.position.set(0, 20, -24); g.add(back);
  shadows(g);
  const hemi = new THREE.HemisphereLight('#a8b0e8', '#7a6450', 3.6);
  const lamp = point('#ffdc9a', 9, dyn.lampS.toArray(), { shadow: true, far: 20 });
  const moonL = spot('#9fb0ff', 1.1, [-14, 18, 10], [0, 0, -3], .5);
  const pools = dyn.windows.slice(0, 4).map(p => point('#ffd088', 1.2, p.toArray())).concat(dyn.doorLamps.map(p => point('#ffd088', 1.1, p.toArray())));
  sets.street = { g, L: setLights(scene, [hemi, lamp, moonL, moonL.target, ...pools]) };
}

// ---------------------------------------------------------------- STUDY
function mapTex() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 768; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const R = rng(4), bars = [];
  // deaths cluster around the pump at (520, 380); a few far away
  for (let i = 0; i < 90; i++) { const a = R() * 6.28, r = Math.abs((R() + R() + R() - 1.5)) * 230 + 8; bars.push([520 + Math.cos(a) * r * 1.25, 380 + Math.sin(a) * r * .9, R()]); }
  bars.sort((a, b) => Math.hypot(a[0] - 520, a[1] - 380) - Math.hypot(b[0] - 520, b[1] - 380));
  const order = bars.map((b, i) => [b, (i * 37) % bars.length]).sort((a, b) => a[1] - b[1]).map(x => x[0]);   // marked in a scattered order
  let key = '';
  t.draw = (k, ring) => {
    const nk = Math.round(k * 90) + '|' + Math.round(ring * 40); if (nk === key) return; key = nk;
    const g = c.getContext('2d');
    g.fillStyle = D('#efe2c2'); g.fillRect(0, 0, 1024, 768);
    g.fillStyle = D('#d9c9a0'); for (let i = 0; i < 40; i++) { g.globalAlpha = .25; g.beginPath(); g.ellipse(R() * 1024, R() * 768, 60, 30, R() * 3, 0, 6.29); g.fill(); } g.globalAlpha = 1;
    // blocks between streets
    g.strokeStyle = D('#5a4630'); g.lineWidth = 3;
    const xs = [60, 230, 400, 640, 820, 980], ys = [60, 250, 330, 520, 710];
    for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < ys.length - 1; j++) { g.fillStyle = D('#e4d3ac'); g.fillRect(xs[i] + 14, ys[j] + 14, xs[i + 1] - xs[i] - 28, ys[j + 1] - ys[j] - 28); g.strokeRect(xs[i] + 14, ys[j] + 14, xs[i + 1] - xs[i] - 28, ys[j + 1] - ys[j] - 28); }
    g.font = 'italic 700 26px Georgia, serif'; g.fillStyle = D('#4a3a28'); g.textAlign = 'center';
    g.fillText('BROAD STREET', 300, 300); g.save(); g.translate(520, 140); g.rotate(-Math.PI / 2); g.fillText('CAMBRIDGE ST.', 0, 0); g.restore();
    // the pump: a small circle on Broad Street
    g.fillStyle = D('#2e4a40'); g.strokeStyle = D('#1a120c'); g.lineWidth = 4; g.beginPath(); g.arc(520, 290, 12, 0, 6.29); g.fill(); g.stroke();
    g.font = '700 20px Georgia, serif'; g.fillStyle = D('#2a2018'); g.fillText('PUMP', 520, 270);
    // the deaths: short black bars, one per death
    const n = Math.round(k * order.length);
    g.fillStyle = D('#16121a');
    for (let i = 0; i < n; i++) { const [x, y] = order[i]; g.fillRect(x - 9, y - 4 + (y > 290 ? 0 : 0), 18, 8); }
    if (ring > 0) { g.strokeStyle = D('#c8202a'); g.lineWidth = 7; g.beginPath(); g.ellipse(520, 330, 190, 150, -.1, -Math.PI / 2, -Math.PI / 2 + ring * Math.PI * 2); g.stroke(); }
    t.needsUpdate = true;
    t.lastTip = n ? order[n - 1] : [520, 380];
  };
  t.tipAt = k => order[Math.max(0, Math.round(k * order.length) - 1)] || [520, 380];
  return t;
}
function buildStudy(scene) {
  const g = new THREE.Group(); g.position.x = 100; scene.add(g);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), painted(woodTex({ base: '#8a6a48', rep: [4, 4] }))); floor.rotation.x = -Math.PI / 2; g.add(floor);
  const paper = painted(cvs(512, 512, (c, w, h) => { c.fillStyle = D('#3e5f74'); c.fillRect(0, 0, w, h); c.strokeStyle = D('#567a8e'); c.lineWidth = 10;   // striped wallpaper with small lilies
    for (let x = 0; x < w; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    c.fillStyle = D('#c9b27a'); for (let y = 32; y < h; y += 96) for (let x = 32; x < w; x += 64) { c.beginPath(); c.arc(x, y + (x / 64 % 2) * 48, 7, 0, 6.29); c.fill(); } }));
  paper.map.wrapS = paper.map.wrapT = THREE.RepeatWrapping; paper.map.repeat.set(4, 2);
  const wallB = new THREE.Mesh(new THREE.PlaneGeometry(8, 4), paper); wallB.position.set(0, 2, -1.6); g.add(wallB);
  const wallL = new THREE.Mesh(new THREE.PlaneGeometry(8, 4), paper); wallL.position.set(-2.4, 2, 0); wallL.rotation.y = Math.PI / 2; g.add(wallL);
  box(g, 8, .5, .06, flat('#5a3a2a'), 0, .25, -1.56); box(g, 8, .08, .1, flat('#c9a46a'), 0, .52, -1.55);   // skirting and rail
  // the window: night outside, roofs and a few lit windows
  const nightT = cvs(512, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, D('#1a2266')); gr.addColorStop(1, D('#4a4aa8')); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = D('#151a3a'); c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 64) c.lineTo(x, h * .62 - ((x / 64) % 3) * 30); c.lineTo(w, h); c.fill();
    c.fillStyle = D('#ffc86a'); for (const [x, y] of [[60, 380], [200, 410], [330, 360], [440, 420]]) c.fillRect(x, y, 22, 30);
    c.fillStyle = D('#e8ecff'); c.beginPath(); c.arc(390, 120, 34, 0, 6.29); c.fill(); });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.6), new THREE.MeshBasicMaterial({ map: nightT })); win.position.set(1.2, 2.0, -1.58); g.add(win);
  const fr = flat('#e6dcc6');
  box(g, 1.6, .1, .12, fr, 1.2, 2.83, -1.55); box(g, 1.6, .14, .18, fr, 1.2, 1.17, -1.53); box(g, .1, 1.7, .12, fr, .45, 2.0, -1.55); box(g, .1, 1.7, .12, fr, 1.95, 2.0, -1.55);
  box(g, .05, 1.6, .06, fr, 1.2, 2.0, -1.54); box(g, 1.4, .05, .06, fr, 1.2, 2.0, -1.54);
  // desk, map, books, candle
  const woodM = painted(woodTex({ base: '#7a4a2e', rep: [2, 1] }));
  box(g, 1.8, .06, .9, woodM, 0, .78, -.7);
  for (const [x, z] of [[-.82, -1.08], [.82, -1.08], [-.82, -.32], [.82, -.32]]) box(g, .07, .76, .07, woodM, x, .38, z);
  dyn.map = mapTex();
  const map = new THREE.Mesh(new THREE.PlaneGeometry(.96, .72), new THREE.MeshLambertMaterial({ map: dyn.map })); map.rotation.x = -Math.PI / 2; map.position.set(-.05, .815, -.62); g.add(map);
  dyn.mapAt = (u, v) => V(100 - .05 + (u / 1024 - .5) * .96, .82, -.62 + (v / 768 - .5) * .72);
  for (const [x, c, h] of [[.62, '#7a2a2a', .09], [.62, '#2a4a6a', .07], [.62, '#4a6a3a', .08]]) { const b = box(g, .32, h, .22, flat(c), x, .81 + h / 2 + (c === '#2a4a6a' ? .09 : c === '#4a6a3a' ? .16 : 0), -.95); b.rotation.y = .15; }
  cyl(g, .05, .06, .04, flat('#c9a24a'), .55, .83, -.42); cyl(g, .022, .022, .16, flat('#f2ead8'), .55, .93, -.42);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(.022, 10, 8), new THREE.MeshBasicMaterial({ color: HDR(4, 3.2, 1.5) })); flame.scale.y = 1.8; flame.position.set(.55, 1.04, -.42); g.add(flame); flame.userData.noShadow = true;
  dyn.flame = flame; dyn.candle = V(100.55, 1.06, -.42);
  // the pen Snow marks with (a 3D object: his 3D hand holds it)
  dyn.pen = new THREE.Mesh(new THREE.CylinderGeometry(.006, .002, .16, 8), flat('#1e1a20')); scene.add(dyn.pen);
  const chair = new THREE.Group(); chair.position.set(-.75, 0, .15); g.add(chair);
  box(chair, .5, .05, .5, woodM, 0, .48, 0); box(chair, .5, .6, .05, woodM, 0, .8, .23); for (const [x, z] of [[-.22, -.22], [.22, -.22], [-.22, .22], [.22, .22]]) box(chair, .04, .48, .04, woodM, x, .24, z);
  shadows(g);
  const hemi = new THREE.HemisphereLight('#a0a8e0', '#6a5444', 2.6);
  const cand = point('#ffe0a8', 4.4, dyn.candle.toArray(), { shadow: true, far: 10 });
  const winL = spot('#8fa4ff', .9, [101.5, 2.6, -3], [99.8, .8, -.4], .6, { size: 1024, far: 12 });
  sets.study = { g, L: setLights(scene, [hemi, cand, winL, winL.target]) };
}

// ---------------------------------------------------------------- BREWERY
function buildBrewery(scene) {
  const g = new THREE.Group(); g.position.x = 200; scene.add(g);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), painted(stoneTex({ base: '#8e8478', bw: 128, bh: 128, rep: [6, 4] }))); floor.rotation.x = -Math.PI / 2; g.add(floor);
  const wallM = painted(brickTex('#c0a070', [6, 3], 31));
  const wb = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), wallM); wb.position.set(0, 3, -2.6); g.add(wb);
  const wl = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), wallM); wl.position.set(-3.2, 3, 0); wl.rotation.y = Math.PI / 2; g.add(wl);
  // arched windows with the night behind
  const nightM = new THREE.MeshBasicMaterial({ color: '#2a3a9a' });
  for (const x of [-1.8, 2.6]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.6), nightM); p.position.set(x, 3.2, -2.58); g.add(p);
    box(g, 1.3, .12, .14, flat('#d8ccb0'), x, 2.35, -2.54); box(g, .06, 1.6, .08, flat('#d8ccb0'), x, 3.2, -2.55);
  }
  // barrels: a stacked wall of them on the left, a few on the floor
  const barrelM = painted(woodTex({ base: '#b88440', rep: [3, 1], vertical: true })), hoop = flat('#2c2a34');
  const barrel = (x, y, z, lying = false, s = 1) => {
    const b = new THREE.Group(); b.position.set(x, y, z); g.add(b);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(.42 * s, .42 * s, 1.0 * s, 24), barrelM); b.add(m);
    for (const yy of [-.36, -.12, .12, .36]) { const r = new THREE.Mesh(new THREE.TorusGeometry(.425 * s, .022, 6, 28), hoop); r.rotation.x = Math.PI / 2; r.position.y = yy * s; b.add(r); }
    const lid = new THREE.Mesh(new THREE.CircleGeometry(.4 * s, 24), flat('#c8964c')); lid.rotation.x = -Math.PI / 2; lid.position.y = .501 * s; b.add(lid);
    if (lying) b.rotation.z = Math.PI / 2;
    return b;
  };
  for (let i = 0; i < 4; i++) barrel(-2.5, .42, -1.9 + i * .9, true);
  for (let i = 0; i < 3; i++) barrel(-2.5, 1.25, -1.45 + i * .9, true);
  barrel(-1.2, .5, -1.9); barrel(-.35, .5, -2.0, false, .9);
  // the copper with the fire under it: the key light
  const copper = new THREE.Mesh(new THREE.SphereGeometry(.85, 28, 16, 0, Math.PI * 2, 0, Math.PI * .62), flat('#b8865a')); copper.position.set(1.4, 1.55, -1.7); copper.rotation.x = Math.PI; g.add(copper);
  box(g, 2.0, .9, 1.5, painted(brickTex('#9a6a48', [2, 1], 33)), 1.4, .45, -1.7);
  const mouth = new THREE.Mesh(new THREE.PlaneGeometry(.7, .4), new THREE.MeshBasicMaterial({ color: HDR(3.6, 1.6, .4) })); mouth.position.set(1.4, .42, -.94); g.add(mouth); mouth.userData.noShadow = true;
  cyl(g, .12, .12, 2.6, flat('#a8643a'), 1.4, 3.6, -1.7);
  dyn.fire = V(201.4, .5, -.7); dyn.fireMouth = mouth;
  // the brewery's own well: a round brick wall, a little roof, a bucket on a rope
  const well = new THREE.Group(); well.position.set(3.4, 0, -.9); g.add(well);
  const wellM = painted(brickTex('#9a8e84', [3, 1], 35));
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, .8, 28, 1, true), wellM); ring.position.y = .4; well.add(ring);
  const inner = new THREE.Mesh(new THREE.CircleGeometry(.6, 28), flat('#13203a')); inner.rotation.x = -Math.PI / 2; inner.position.y = .6; well.add(inner); inner.userData.noShadow = true;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(.62, .07, 8, 28), flat('#9a9aae')); rim.rotation.x = Math.PI / 2; rim.position.y = .8; well.add(rim);
  for (const s of [-1, 1]) box(well, .08, 1.5, .08, woodM(), s * .62, 1.5, 0);
  const rf = box(well, 1.6, .08, 1.1, flat('#6a3a2a'), 0, 2.25, 0); rf.rotation.z = 0;
  cyl(well, .06, .06, 1.3, woodM(), 0, 1.85, 0).rotation.z = Math.PI / 2;
  box(well, .015, .7, .015, flat('#c9b27a'), 0, 1.45, 0);
  cyl(well, .14, .11, .22, flat('#7a8290'), 0, 1.02, 0);
  // hanging lamp over the table, a table with mugs
  const table = box(g, 1.6, .07, .8, woodM(), .1, .82, .1);
  for (const [x, z] of [[-.6, -.2], [.8, -.2], [-.6, .4], [.8, .4]]) box(g, .07, .8, .07, woodM(), x, .4, z);
  for (const [x, z] of [[-.3, .2], [.2, .0], [.55, .3]]) { cyl(g, .07, .065, .16, flat('#d8a34a'), x, .94, z); const f = new THREE.Mesh(new THREE.CircleGeometry(.07, 16), flat('#fff4e0')); f.rotation.x = -Math.PI / 2; f.position.set(x, 1.021, z); g.add(f); }
  const lampG = new THREE.Mesh(new THREE.SphereGeometry(.1, 12, 10), new THREE.MeshBasicMaterial({ color: HDR(3, 2.2, 1.1) })); lampG.position.set(.1, 2.6, .1); g.add(lampG); lampG.userData.noShadow = true;
  box(g, .01, 1.2, .01, flat('#2a2a30'), .1, 3.25, .1);
  shadows(g);
  const hemi = new THREE.HemisphereLight('#a8acd8', '#6e5040', 3.0);
  const fire = point('#ffc878', 3.8, [201.4, 1.0, -.3], { shadow: true, far: 14 });
  const hang = point('#ffe0a0', 3.0, [200.1, 2.45, .1]);
  sets.brewery = { g, L: setLights(scene, [hemi, fire, hang]) };
  function woodM() { return painted(woodTex({ base: '#7a4e30', rep: [1, 1] })); }
}

// ---------------------------------------------------------------- CUTAWAY (the ground under the pump, cut open)
function buildCutaway(scene) {
  const g = new THREE.Group(); g.position.x = 300; scene.add(g);
  const soilT = cvs(1024, 1024, (c, w, h) => {                                   // strata of soil, stones drawn with thin dark outlines
    const bands = ['#a07a5e', '#8a6a7e', '#a8825e', '#7e6a8e', '#9a7a5a'];
    bands.forEach((b, i) => { c.fillStyle = D(b); c.fillRect(0, i * h / 5, w, h / 5 + 2); });
    const R = rng(12); for (let i = 0; i < 160; i++) { const x = R() * w, y = R() * h, r = 6 + R() * 18; c.fillStyle = D(['#8a7a86', '#7a6a5a', '#9a8a7a'][i % 3]); c.strokeStyle = D('#2a1e22'); c.lineWidth = 3; c.beginPath(); c.ellipse(x, y, r, r * .7, R() * 3, 0, 6.29); c.fill(); c.stroke(); }
  });
  soilT.wrapS = soilT.wrapT = THREE.RepeatWrapping; soilT.repeat.set(2, 1);
  const soil = painted(soilT);
  const backW = new THREE.Mesh(new THREE.PlaneGeometry(10, 7), soil); backW.position.set(0, -3.5, -1.6); g.add(backW);
  const bottom = new THREE.Mesh(new THREE.PlaneGeometry(10, 4), soil); bottom.rotation.x = -Math.PI / 2; bottom.position.set(0, -7, .4); g.add(bottom);
  // the street on top: a thick slab of cobbles cut clean at the front
  const cob = painted(stoneTex({ base: '#7a7470', bw: 48, bh: 40, seed: 5, rep: [6, 2] }));
  box(g, 10, .3, 3.6, cob, 0, -.15, .2);
  box(g, 10, 6.7, .02, soil, 0, -3.65, -1.58);
  // the well: a brick shaft cut in half so we see inside, water at the bottom
  const shaftM = painted(brickTex('#b08a7a', [4, 6], 41), { side: THREE.DoubleSide });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.75, .75, 6.2, 32, 1, true, Math.PI / 2, Math.PI), shaftM); shaft.position.set(0, -3.4, -.4); g.add(shaft);
  const waterM = new THREE.MeshBasicMaterial({ color: HDR(.35, .95, 1.25), transparent: true, opacity: .85 });
  const water = new THREE.Mesh(new THREE.CylinderGeometry(.74, .74, 1.6, 32, 1, false, Math.PI / 2, Math.PI), waterM); water.position.set(0, -5.7, -.4); g.add(water); water.userData.noShadow = true;
  cyl(g, .05, .05, 5.6, flat('#2e4a40'), 0, -2.9, -.35);                           // the pump's pipe down into the water
  dyn.pumpC = pump(g, 0, -.4);
  // the cesspit next to it: a brick box, cracked, full of dark sludge
  const pitM = painted(cvs(512, 512, (c, w, h) => { c.fillStyle = D('#7a5a4a'); c.fillRect(0, 0, w, h); c.strokeStyle = D('#3a2a26'); c.lineWidth = 4;
    for (let y = 0; y < h; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); for (let x = (y / 40 % 2) * 40; x < w; x += 80) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 40); c.stroke(); } }
    c.strokeStyle = D('#120c10'); c.lineWidth = 9; c.beginPath(); c.moveTo(20, 140); c.lineTo(90, 200); c.lineTo(60, 260); c.lineTo(130, 330); c.lineTo(100, 400); c.stroke(); }));
  box(g, 1.8, 2.0, .1, pitM, 2.35, -2.3, -.6);
  for (const x of [1.45, 3.25]) box(g, .14, 2.0, 1.4, pitM, x, -2.3, -.4);
  box(g, 1.94, .14, 1.4, pitM, 2.35, -3.3, -.4);
  const sludge = new THREE.Mesh(new THREE.BoxGeometry(1.66, 1.2, 1.2), flat('#7a9a3a')); sludge.position.set(2.35, -2.65, -.35); g.add(sludge);
  box(g, 1.94, .1, 1.5, flat('#5a4a3a'), 2.35, -1.25, -.4);
  dyn.crack = V(301.45, -2.6, -.15); dyn.wellWater = V(300.4, -5.2, -.2);
  // the gas lamp still burns on the street above
  const post = flat('#22262e'); cyl(g, .06, .08, 3.3, post, -1.6, 1.65, -.6);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(.2, .14, .42, 4), new THREE.MeshBasicMaterial({ color: HDR(3.4, 2.4, 1.1) })); glass.position.set(-1.6, 3.58, -.6); glass.rotation.y = Math.PI / 4; g.add(glass);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), new THREE.MeshBasicMaterial({ color: '#3a4a9a' })); back.position.set(0, 8, -6); g.add(back);
  shadows(g);
  const hemi = new THREE.HemisphereLight('#a8b4f0', '#6e5a50', 3.4);
  const lamp = point('#ffdc9a', 5, [298.4, 3.58, -.6], { shadow: true, far: 12 });
  const under = point('#7fd8ff', 2.4, [300.2, -4.6, 1.2]), inWell = point('#a8c8ff', 1.6, [300, -2.6, .3]);
  const front = spot('#b8c4ff', 2.2, [303, 3, 8], [300.6, -3, -.5], .5, { size: 1024, far: 30 });
  sets.cut = { g, L: setLights(scene, [hemi, lamp, under, inWell, front, front.target]) };
}

// ---------------------------------------------------------------- setup
export async function setup(ctx) {
  C = ctx; W = wordTimes(ctx.words);
  DUR = Math.ceil((ctx.words[ctx.words.length - 1].end + .6) * FPS) / FPS;
  const { scene } = ctx;
  scene.background = new THREE.Color('#1a1f4a');
  buildStreet(scene); buildStudy(scene); buildBrewery(scene); buildCutaway(scene);
  for (const [k, l] of Object.entries(LOOK)) cast[k] = new Toon(l, scene);
  dyn.armKadin = new Arm3D(scene, cast.kadin); dyn.armSnow = new Arm3D(scene, cast.snow); dyn.armY = new Arm3D(scene, cast.yetkili2);
  // smoke and specks
  dyn.fx = new Smoke(scene, { color: '#9adf8a', maxPoints: 2000, H: ctx.H });           // the "bad air" the officials believe in
  dyn.fx.wisps.push(...[0, 1, 2].map(i => ({ n: 70, size: .22, alpha: .28, speed: .12, seed: i, on: t => t >= W('Hastalık') - .2 && t < W('Ama', 1),
    path: (u, t) => [-.9 + i * .9 + Math.sin(u * 6 + t * 1.3 + i) * .35, .9 + u * 1.6, -1.6 + Math.cos(u * 5 + t + i) * .3] })));
  dyn.seep = new Smoke(scene, { color: '#c8e050', maxPoints: 1200, H: ctx.H });
  dyn.seep.wisps.push(...[0, 1, 2, 3].map(i => ({ n: 60, size: .1, alpha: .85, speed: .16, seed: i, on: t => t >= W('Pislik') - .3 && t < W('Su', 1),
    path: (u, t) => { const a = dyn.crack, b = dyn.wellWater; const m = V(lerpN(a.x, b.x, .5), lerpN(a.y, b.y, .3) - .4, -.1 + i * .05);
      const q = V().addScaledVector(a, (1 - u) ** 2).addScaledVector(m, 2 * u * (1 - u)).addScaledVector(b, u * u); q.x += Math.sin(u * 9 + t * 2 + i) * .06; q.y += (i - 1.5) * .07; return q.toArray(); } })));
  dyn.germs = new Smoke(scene, { color: '#4dff5a', maxPoints: 600, H: ctx.H, additive: true });
  const hash = (i, k) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
  dyn.germs.wisps.push({ n: 70, size: .04, alpha: 1, speed: .04, on: t => t >= W('mikrop') - .1 && t < W('İşçileri'),
    path: (u, t, i) => { const a = hash(i, 1) * 6.28, r = Math.sqrt(hash(i, 2)) * .16; return [Math.cos(a + t * .6) * r, .405 + hash(i, 3) * .005, -2.18 + Math.sin(a + t * .6) * r]; } });
  dyn.germs.wisps.push({ n: 90, size: .05, alpha: .7, speed: .03, on: t => t >= W('karışıyordu.') - .2 && t < W('Su', 1),
    path: (u, t, i) => { const a = hash(i, 4) * 3.14 + Math.PI / 2, r = Math.sqrt(hash(i, 5)) * .7; return [300 + Math.cos(a + t * .3) * r * .9, -5.9 + hash(i, 6) * 1.2, -.4 - Math.sin(a + t * .3) * r * .5 + .3]; } });
  dyn.stream = new Smoke(scene, { color: '#cfefff', maxPoints: 300, H: ctx.H, additive: true });
  dyn.stream.wisps.push({ n: 40, size: .04, alpha: .6, speed: 1.2, on: t => dyn.pumping > 0,
    path: (u) => { const s = dyn.pumpS.userData.spoutAt(); return [s.x, lerpN(s.y, .41, u), s.z + u * .02]; } });
  dyn.cam = cameraPath();
  // sound cues (mix.py)
  const cue = (t, type, extra = {}) => CUES.push({ t: +t.toFixed(3), type, ...extra });
  cue(W('Bakın', 1) - .12, 'whoosh'); cue(W('Ama', 1) - .15, 'whoosh'); cue(W('Bakın', 2) - .12, 'whoosh');
  cue(0, 'pump', { dur: W('Londra\'da') }); cue(W('Bakın', 1), 'pump', { dur: 2.4 });
  cue(W('tek', 1) - .05, 'cheer', { dur: 1.3 }); cue(W('güldü:') - .05, 'laugh', { dur: 1.2 }); cue(W('susayan') + .1, 'clink');
  cue(W('söküldü.') - .05, 'clank'); cue(W('Pislik') - .1, 'seep', { dur: 2.8 }); cue(W('mikrop') - .05, 'shimmer');
  for (const w of ['Doktor', 'Yetkililer', 'İşçiler', 'Sonunda', 'İşçileri']) cue(W(w) - .03, 'cut');
  cue(W('Doktor') + .3, 'pen', { dur: W('Noktaların') - W('Doktor') });
}

// ---------------------------------------------------------------- camera
function cameraPath() {
  const T = W;
  const k = (t, pos, look, fov, extra = {}) => ({ t, pos, look, fov, ...extra });
  return new CamPath([
    // hook: the woman at the pump in frame 0, then the street, a dead house, the brewery, the cheering workers
    k(0, [2.2, 1.35, .25], [.35, 1.0, -2.45], 44, { creep: .32, drift: .05 }),
    k(T('Londra\'da') - .05, [-4.5, 3.4, 7.5], [1.5, 3.6, -6], 46, { move: 'whip', dur: .3, creep: -.5, drift: .26 }),
    k(T('koleradan') + .1, [-3.0, 1.75, -2.6], [-3.4, 1.7, -6], 42, { move: 'glide', dur: .55, creep: .28, drift: .06 }),
    k(T('köşedeki'), [6.2, 1.6, 1.2], [8.4, 3.6, -6], 46, { move: 'cut', creep: .35, drift: .26, roll: 2 }),
    k(T('tek', 1) - .05, [200.2, 1.5, 3.4], [200.1, 1.1, -.6], 46, { move: 'cut', creep: .3, drift: .08 }),
    // "Bakın": the queue at the pump
    k(T('Bakın', 1) - .05, [-.1, 1.5, 3.6], [-.4, 1.0, -2.0], 54, { move: 'whip', dur: .32, creep: .25 }),
    // Snow at his desk, then down onto the map
    k(T('Doktor'), [101.4, 1.7, 1.7], [100.0, 1.05, -.45], 46, { move: 'cut', creep: .3 }),
    k(T('Noktaların') + .2, [99.93, 1.85, -.42], [99.95, .82, -.64], 40, { move: 'glide', dur: .75, creep: .35, drift: .02 }),
    // the officials laugh at the pump
    k(T('Yetkililer'), [-.25, 1.45, 3.0], [-.3, 1.1, -1.8], 50, { move: 'cut', creep: .22, drift: .12, roll: 2.5 }),
    // the brewery: Snow and the owner, then a worker shakes his head
    k(T('Ama', 1) - .05, [199.2, 1.5, 3.3], [199.6, 1.1, -.6], 46, { move: 'whip', dur: .32, creep: -.5, drift: .24, roll: -3 }),
    k(T('İşçiler') + .05, [200.9, 1.5, 2.0], [201.1, 1.2, -.8], 42, { move: 'cut', creep: .3 }),
    // the brewery's own well, then the workers drink
    k(T('Fabrikanın', 2) + .1, [202.3, 1.5, 1.6], [203.3, .95, -.9], 44, { move: 'glide', dur: .6, creep: -.5, drift: .24 }),
    k(T('susayan') + .05, [200.15, 1.5, 3.2], [200.1, 1.1, -.6], 46, { move: 'glide', dur: .5, creep: .3 }),
    // the handle comes off
    k(T('Sonunda'), [.0, 1.5, 3.6], [.0, 1.15, -2.2], 50, { move: 'cut', creep: .25 }),
    // "Bakın": under the street
    k(T('Bakın', 2) - .05, [300.5, 1.4, 4.2], [300.3, .7, -.6], 50, { move: 'whip', dur: .32, creep: .2 }),
    k(T('çatlak') - .1, [301.2, -2.6, 7.6], [301.2, -3.0, -.5], 55, { move: 'glide', dur: 1.0, creep: -.5, drift: .22, roll: -3.5 }),
    k(T('içme') - .1, [300.35, -4.3, 4.2], [300.1, -5.0, -.6], 50, { move: 'glide', dur: .9, creep: .3, roll: 1.5 }),
    // the bucket: clear water, then the germs
    k(T('Su', 1), [.3, 1.0, -1.35], [.02, .32, -2.2], 40, { move: 'cut', creep: .3, drift: .02 }),
    // the payoff: the worker with his mug, then the dead pump
    k(T('İşçileri'), [200.85, 1.5, 1.7], [201.05, 1.25, -.75], 38, { move: 'cut', creep: -.55, drift: .16, roll: 2 }),
    k(T('tulumbadan', 2) - .02, [1.3, 1.4, 2.6], [0, 1.25, -2.6], 44, { move: 'cut', creep: .3, drift: .05 }),
  ], { fps: FPS });
}

// ---------------------------------------------------------------- per frame
const GRADE = { street: [.98, .98, 1.04], study: [1.02, 1.0, .98], brewery: [1.03, 1.0, .97], cut: [.96, .98, 1.05] };
const FACE = { street: [.97, .97, 1.0], study: [1, .97, .92], brewery: [1, .96, .9], cut: [.95, .97, 1] };     // the colour a white head shows there
const SHADE = { street: '#5e5aa8', study: '#5a5a9a', brewery: '#6a5a9a', cut: '#5a6aaa' };                      // the head's core shadow takes the ambient's hue
const KEY = { street: '#ffd2a0', study: '#ffc890', brewery: '#ffbf88', cut: '#ffffff' };
const vis = (s, on) => { sets[s].g.visible = on; sets[s].L.visible = on; };
export function frame(t, ctx) {
  const { cam, env } = ctx, T = W;
  const cp = dyn.cam.apply(cam, t);
  const x = cam.position.x;
  const where = x < 50 ? 'street' : x < 150 ? 'study' : x < 250 ? 'brewery' : 'cut';
  for (const s of ['street', 'study', 'brewery', 'cut']) vis(s, s === where);
  for (const c of Object.values(cast)) c.hide();
  dyn.armKadin.hide(); dyn.armSnow.hide(); dyn.armY.hide(); dyn.pen.visible = false;
  const A = (w, n) => T(w, n) - 2 / FPS;                                    // acting lands two frames before its word
  const tint = FACE[where].map((v, i) => v / GRADE[where][i]);
  const bl = (seed, ...sw) => blinkAt(t, seed, sw, FPS);
  const base = { shade: SHADE[where], key: KEY[where], core: where === 'study' || where === 'brewery' ? .55 : .5 };
  // the pump handle: pumping (hook and the queue), torn off at "söküldü"
  const pumpingNow = (t < T('Londra\'da') + .1) || (t >= T('Bakın', 1) && t < T('Doktor'));
  dyn.pumping = pumpingNow ? 1 : 0;
  const ph = dyn.pumpS.userData.pivot, offT = A('söküldü.');
  ph.visible = t < T('Bakın', 2);                                           // after "söküldü" the pump has no handle
  if (t >= offT) {                                                          // the handle in the official's hand, lifted away
    const k = ramp(t, offT, offT + .35);
    ph.rotation.z = lerpN(.25, .9, k); ph.position.set(lerpN(.12, .6, k), lerpN(1.58, 1.9, k), lerpN(0, .5, k));
  } else { ph.position.set(.12, 1.58, 0); ph.rotation.z = pumpingNow ? .32 * Math.sin(t * 7.5) + .05 : .25; }
  dyn.pumpC.userData.pivot.visible = false;                                 // under the street the handle is already gone
  dyn.water.visible = true;
  if (where === 'street') {
    dyn.pumpS.updateMatrixWorld(true);
    const lit = 1;                                                           // the gas lamp is to the right of the pump
    if (t < T('Bakın', 2) && !(t >= T('Yetkililer') && t < T('Ama', 1)) && !(t >= T('Sonunda'))) {
      // the woman pumps: her right hand is ON the handle (Arm3D)
      cast.kadin.show(); cast.kadin.place(.78, 0, -2.25, cam, tint);
      const queue = t >= T('Bakın', 1);
      cast.kadin.draw({ ...base, lit: -1, expr: queue ? 'focused' : 'worried', look: -.7, lookY: .2, blink: bl(1, A('Bakın', 1)), noArmR: true, armL: [18, 20] });
      cast.kadin.castFrom(dyn.lampS);
      dyn.armKadin.set(1, dyn.pumpS.userData.gripAt(), { tint, sag: .04 });
      if (queue) {                                                          // neighbours with buckets wait their turn
        cast.isci2.show(); cast.isci2.place(-1.25, 0, -1.6, cam, tint, .97);
        cast.isci2.draw({ ...base, lit, expr: 'worried', look: .4, blink: bl(2), armR: [8, 4], propR: 'bucket', armL: [10, 6] });
        cast.isci2.castFrom(dyn.lampS);
        cast.yetkili2.show(); cast.yetkili2.place(-1.95, 0, -1.25, cam, tint, .96);
        cast.yetkili2.draw({ ...base, lit, expr: 'neutral', look: .5, blink: bl(3), armL: [8, 4], propL: 'bucket', armR: [10, 6] });
        cast.yetkili2.castFrom(dyn.lampS);
      }
    }
    if (t >= T('Yetkililer') && t < T('Ama', 1)) {                         // the officials laugh, one of them says the line
      const talk = t > A('"Hastalık') - .05 && t < T('değil!"') + .45;
      cast.yetkili.show(); cast.yetkili.place(-.72, 0, -1.35, cam, tint, 1.02);
      cast.yetkili.draw({ ...base, lit, expr: talk ? 'smug' : 'laugh', mouth: talk ? flap(env, t) : .6 + .4 * Math.abs(Math.sin(t * 13)), look: .55, brow: talk ? .7 : .2,
        blink: bl(4, A('"Hastalık')), armR: talk ? [140 + Math.sin(t * 6) * 12, -30] : [20, 60], armL: [16, 40], lean: talk ? 0 : Math.sin(t * 11) * 2.5, bob: talk ? 0 : -Math.abs(Math.sin(t * 13)) * 10 });
      cast.yetkili.castFrom(dyn.lampS);
      cast.yetkili2.show(); cast.yetkili2.place(-1.3, 0, -2.35, cam, tint, .98);
      cast.yetkili2.draw({ ...base, lit, expr: 'laugh', mouth: .5 + .5 * Math.abs(Math.sin(t * 12 + 1)), look: -.4, blink: bl(5), armL: [150, 25], armR: [18, 30], bob: -Math.abs(Math.sin(t * 12 + 1)) * 10 });
      cast.yetkili2.castFrom(dyn.lampS);
      cast.snow.show(); cast.snow.place(.72, 0, -1.25, cam, tint);
      cast.snow.draw({ ...base, lit: -1, expr: t > A('değil!"') ? 'deadpan' : 'focused', look: -.8, blink: bl(6, A('değil!"')), armL: [10, 8], armR: [10, 8] });
      cast.snow.castFrom(dyn.lampS);
    }
    if (t >= T('Sonunda') && t < T('Bakın', 2)) {                          // the handle comes off
      cast.yetkili2.show(); cast.yetkili2.place(.95, 0, -2.0, cam, tint);
      const pulled = t >= offT;
      cast.yetkili2.draw({ ...base, lit, expr: pulled ? 'proud' : 'focused', look: -.6, lookY: -.3, blink: bl(7, offT), noArmL: true, armR: [14, 10] });
      cast.yetkili2.castFrom(dyn.lampS);
      dyn.armY.set(-1, dyn.pumpS.userData.gripAt(), { tint, sag: .03 });
      cast.snow.show(); cast.snow.place(-1.0, 0, -1.6, cam, tint);
      cast.snow.draw({ ...base, lit, expr: pulled ? 'smile' : 'neutral', look: .7, blink: bl(6, offT + .1), armL: [10, 8], armR: [10, 8] });
      cast.snow.castFrom(dyn.lampS);
    }
  } else if (where === 'study') {
    const k = ramp(t, T('Doktor') + .2, T('Noktaların') + .5), ring = ramp(t, T('hepsi') - .1, T('çevresindeydi.') + .3);
    dyn.map.draw(k, ring);
    const tip = ring > 0 ? [520 + Math.cos(-Math.PI / 2 + ring * 6.28) * 190, 330 + Math.sin(-Math.PI / 2 + ring * 6.28) * 150] : dyn.map.tipAt(k);
    const P = dyn.mapAt(tip[0], tip[1]); P.y += .004 + Math.abs(Math.sin(t * 14)) * .01;
    dyn.pen.visible = true; dyn.pen.position.copy(P).add(V(.03, .07, .03)); dyn.pen.rotation.set(-.35, 0, -.35);
    cast.snow.show(); cast.snow.place(100.05, 0, -.02, cam, tint, 1, .26);
    cast.snow.draw({ ...base, lit: 1, expr: ring > .2 ? 'focused' : 'deadpan', lookY: .9, look: -.1, gazeX: (tip[0] - 512) / 400, gazeY: 1, blink: bl(8, A('hepsi')), noArmR: true, armL: [16, 30] });
    dyn.armSnow.set(1, P.clone().add(V(.02, .1, .02)), { tint, sag: .04 });
    cast.snow.castFrom(dyn.candle);
    if (t >= T('Noktaların') + .2) cast.snow.mesh.visible = false;          // top-down on the map: only his 3D arm reaches in
    dyn.flame.scale.set(1, 1.8 * (1 + .14 * Math.sin(t * 27) * Math.sin(t * 11)), 1);
  } else if (where === 'brewery') {
    const hook = t < T('Bakın', 1);
    dyn.fireMouth.material.color.setRGB(3.6 * (1 + .1 * Math.sin(t * 17)), 1.6, .4);
    const cheer = s => Math.abs(Math.sin(t * 9 + s));
    if (hook || t >= T('susayan')) {                                         // the workers raise their mugs
      const payoff = t >= T('İşçileri');
      cast.isci.show(); cast.isci.place(payoff ? 201.0 : 199.6, 0, payoff ? -.75 : -.6, cam, tint);
      cast.isci.draw({ ...base, lit: 1, expr: payoff ? (t > A('tulumbadan', 2) - .3 ? 'smug' : 'deadpan') : 'laugh', mouth: payoff ? 0 : .7, look: payoff ? -.5 : .3, blink: bl(9, A('tulumbadan', 2) - .3),
        armR: payoff ? [lerpN(20, 140, ramp(t, A('İşçileri'), A('İşçileri') + .35)), lerpN(10, 40, ramp(t, A('İşçileri'), A('İşçileri') + .35))] : [150 + cheer(0) * 15, 30], propR: 'mug', armL: [14, 20], bob: payoff ? 0 : -cheer(0) * 8 });
      cast.isci.castFrom(dyn.fire);
      if (!payoff) {
        cast.isci2.show(); cast.isci2.place(200.6, 0, -.85, cam, tint, .97);
        cast.isci2.draw({ ...base, lit: 1, expr: 'grin', look: -.3, blink: bl(10), armL: [150 + cheer(1) * 15, 30], propL: 'mug', armR: [16, 30], bob: -cheer(1.5) * 8 });
        cast.isci2.castFrom(dyn.fire);
      }
    } else if (t >= T('Ama', 1) && t < T('susayan')) {                       // Snow asks the owner; a worker shakes his head
      const ask = t < A('İşçiler');
      cast.snow.show(); cast.snow.place(199.05, 0, -.55, cam, tint);
      cast.snow.draw({ ...base, lit: 1, expr: ask ? 'focused' : 'neutral', look: .7, mouth: ask ? flap(env, t) * .5 : 0, blink: bl(11, A('İşçiler')), armR: ask ? [70, 40] : [12, 8], armL: [10, 8] });
      cast.snow.castFrom(dyn.fire);
      cast.patron.show(); cast.patron.place(200.15, 0, -.75, cam, tint);
      cast.patron.draw({ ...base, lit: 1, expr: ask ? 'neutral' : 'smile', look: -.6, blink: bl(12, A('İşçiler')), armL: ask ? [12, 8] : [120, -20], armR: [20, 50] });
      cast.patron.castFrom(dyn.fire);
      cast.isci.show(); cast.isci.place(201.15, 0, -.9, cam, tint);
      const shake = t > A('İşçiler') && t < A('Fabrikanın', 2);
      cast.isci.draw({ ...base, lit: 1, expr: shake ? 'smug' : 'neutral', look: shake ? -.35 + .45 * Math.sin(t * 13) : -.3, blink: bl(13, A('İşçiler')), armR: shake ? [100, -60 + Math.sin(t * 13) * 25] : [14, 10], armL: [14, 10] });
      cast.isci.castFrom(dyn.fire);
    }
  }
  for (const s of [dyn.fx, dyn.seep, dyn.germs, dyn.stream]) s.update(t);
  // ---- look per set / shot
  const focusOn = (p, coc, range) => ({ focus: cam.position.distanceTo(p), coc, range });
  let look;
  if (where === 'street') {
    if (t < T('Londra\'da')) look = focusOn(V(.6, 1.1, -2.3), 7, 1.6);
    else if (t < T('köşedeki')) look = { focus: 8, coc: 0, range: 10 };
    else if (t < T('tek', 1)) look = focusOn(V(8.4, 4.0, -6), 3, 6);
    else if (t >= T('Su', 1) && t < T('İşçileri')) look = focusOn(dyn.waterAt, 9, .35);
    else look = focusOn(V(0, 1.3, -1.8), 6, 2.4);
    Object.assign(look, { sat: .92, lift: [.085, .075, .105], bloom: .85, vignette: .42, contrast: 1.0 });
  } else if (where === 'study') look = { ...focusOn(t < T('Noktaların') ? V(100.05, 1.3, -.1) : V(99.95, .82, -.62), t < T('Noktaların') ? 6 : 8, t < T('Noktaların') ? 1.8 : .5), sat: .92, lift: [.085, .07, .08], bloom: .85, vignette: .42, contrast: 1.0 };
  else if (where === 'brewery') look = { ...focusOn(V(200.4, 1.3, -.7), 6, 2.2), sat: .92, lift: [.085, .07, .07], bloom: .8, vignette: .4, contrast: 1.0 };
  else look = { ...focusOn(V(300.6, -3, -.4), 2, 6), sat: .92, lift: [.07, .075, .1], bloom: .9, vignette: .4, contrast: 1.0 };
  look.tint = GRADE[where]; look.gamma = 1.22;
  look.blur = cp.moving > .15 ? 16 : 0;
  // captions sit at 70 %, except where a face would be under them
  look.capY = where === 'study' && t >= T('Noktaların') ? .72 : .70;
  return look;
}
