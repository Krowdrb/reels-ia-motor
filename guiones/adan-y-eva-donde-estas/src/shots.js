// The twelve shots of «¿Dónde estás?» (Génesis 3:8–24). Each: { S, update(t), post(), grade() }; t in film seconds.
// One garden at dusk in paper layers (violet → indigo → near black → gold) and the open plain to the east. God is never a figure: only a
// light-breeze that walks through the leaves from right to left, the light that comes back from behind and clothes them, the light of the
// gate. Adán y Eva are serene silhouettes with no face, always together and at the same scale; until P8 only seen from the shoulders up behind
// leaves (or from behind with the brush above the waist). The fruit is a gap, not an apple. The cherubim are columns of light with no face and
// no wings; the sword is a turning flame. Clawd is the only clay-coloured thing, a witness who never touches anything.
import * as THREE from 'three';
import { skyPanel, text, burst } from './paper.js';
import { stage, aim } from './stage.js';
import { mulberry, seg, ss, eio, eo, ei, lerp, clamp, TAU } from './lib.js';
import { mk, cut, tint, clawd, person, leaf } from './actors.js';

const blo = (s = .34, th = 1.1) => ({ strength: s, radius: .6, threshold: th });
const lay = (S, o) => S.add(mk(S.U, o));
const col3 = c => new THREE.Color(c);
export const mixc = (a, b, p) => '#' + col3(a).lerp(col3(b), clamp(p)).getHexString();
const setL = (S, x, y, r, lit, c) => { S.U.uLight.value.x = x; S.U.uLight.value.y = y; S.U.uLightR.value = r; S.U.uLit.value = lit; if (c) S.U.uLightCol.value.set(c); };
const fsOf = (S, z) => S.cam.position.z - z;
const bob = (t, f, a, p = 0) => Math.sin(t * f + p) * a;
const blinkAt = (t, per = 3.6, ph = 0) => 1 - .9 * Math.max(0, 1 - Math.abs(((t + ph) % per) - .1) / .1);
// level camera: the height that puts world height gy at fraction f of the frame from the top, at distance d
const camY = (gy, f, d) => gy - (.5 - f) * .4617 * d;
// the world point at frame fractions (fx from the left, fy from the top) at depth z, for the current (level) camera
const fr = (S, z, fx, fy) => { const d = S.cam.position.z - z; return [S.cam.position.x + (fx - .5) * .26 * d, S.cam.position.y + (.5 - fy) * .4617 * d]; };
// Clawd placed by frame fractions (feet at fy), always whole in frame and above the subtitle band; a tuft of leaves hides his feet
export function witness(S, { u = .0022, z, glow = .5, col = '#14162a', tuft = true } = {}) {
  const C = clawd(S.U, { u, z, glow }); S.scene.add(C.g);
  const T = tuft ? [0, 1, 2, 3].map(i => { const m = leaf(S.U, { kind: i % 2 ? 'palm' : 'broad', L: u * (3.2 + i * .5), col, trans: .05, z: z + .002 + i * .0003, seed: 300 + i, shadow: false }); S.add(m); return m; }) : [];
  return { C, place(fx, fy, o = {}) {
    const [x, y] = fr(S, z, fx, fy); C.set({ ...o, x, y });
    T.forEach((m, i) => { m.position.x = x + (i - 1.5) * u * 4.5; m.position.y = y - u * 2.2; m.rotation.z = (i - 1.5) * .35 + Math.sin(i * 7) * .1; });
    return [x, y];
  }, at(x, y, o = {}) { C.set({ ...o, x, y }); T.forEach((m, i) => { m.position.x = x + (i - 1.5) * u * 4.5; m.position.y = y - u * 2.2; m.rotation.z = (i - 1.5) * .35 + Math.sin(i * 7) * .1; }); }, paint(c) { for (const m of T) tint(m, c); } };
}

// —— the world ——
export const Z = { sky: -.9, far: -.62, back: -.42, mid: -.18, near: -.11, front: -.05 };
export const G = -.04;     // the ground where Adán y Eva are
export const FH = .085;    // their standing height (always the same for both)
// palettes back to front: far grove, back grove, middle ground, near leaves, front leaves
export const PAL = {
  eve: ['#6a7298', '#3a4262', '#20243a', '#14162a', '#0c0e1a'],
  mem: ['#5c6276', '#3a4054', '#23273a', '#15172a', '#0b0d18'],
  cold: ['#2b2a3a', '#222030', '#16151f', '#0f0e17', '#08080d'],
  dark: ['#0e0e16', '#0b0b12', '#09090e', '#08080c', '#060609'],
  gold: ['#f1dca6', '#d8bd8a', '#a88e66', '#3e3428', '#14121f'],
};
const SKY = {
  eve: [[0, '#2a2846'], [.3, '#4e4a78'], [.55, '#9088b4'], [.72, '#c2b9d6'], [1, '#8e88ae']],
  gold: [[0, '#4a4038'], [.3, '#9a8462'], [.55, '#e2c890'], [.72, '#f6e4b4'], [1, '#c6ad80']],
  plain: [[0, '#12122a'], [.35, '#262648'], [.6, '#4c4470'], [.7, '#8a7a92'], [.76, '#f3d79a'], [1, '#2c2746']],
  plainGold: [[0, '#3a3248'], [.35, '#7a6a7a'], [.6, '#d2b88a'], [.7, '#f3d79a'], [.76, '#fff0c8'], [1, '#b8a070']],
};
export const SIL = { eve: '#0a0b16', gold: '#16110c' };

// soft radial glow (light outside the paper)
export function glow(w, h, col = '#ffd79a', pw = 2) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({
    uniforms: { col: { value: new THREE.Color(col) }, k: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vUv; uniform vec3 col; uniform float k; void main(){ float a = pow(max(0., 1. - length((vUv - .5) * 2.)), ${pw.toFixed(1)}); gl_FragColor = vec4(col * a * k, 1.); }`,
  }));
  m.renderOrder = 10; m.userData.set = (k, c) => { m.material.uniforms.k.value = k; if (c) m.material.uniforms.col.value.set(c); m.visible = k > .002; }; return m;
}
// a darker band at the bottom of the frame, held in front of the camera, so the subtitles read on the golden pictures
export function band(S) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    uniforms: { k: { value: 0 }, col: { value: new THREE.Color('#0c0a10') } }, transparent: true, depthWrite: false, depthTest: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 vUv; uniform float k; uniform vec3 col; void main(){ float a = k * (1. - smoothstep(.16, .36, vUv.y)); gl_FragColor = vec4(col, a); }',
  }));
  m.renderOrder = 40; S.scene.add(m);
  const dd = .02, fw = new THREE.Vector3();
  return (k, c) => {
    m.visible = k > .002; m.material.uniforms.k.value = k; if (c) m.material.uniforms.col.value.set(c);
    S.cam.updateMatrixWorld(); S.cam.getWorldDirection(fw);
    m.position.copy(S.cam.position).addScaledVector(fw, dd); m.quaternion.copy(S.cam.quaternion);
    m.scale.set(.26 * dd * 1.1, .4617 * dd * 1.05, 1);
  };
}
// the paper title (only at the start): a strip of warm paper lit from behind, deckled edges, hanging from two threads over the dark canopy.
// Letters cut through the paper. Held in front of the camera, so the push-in never cuts it.
function titleStrip(S, T) {
  const W = .17, Hh = .056, R0 = mulberry(77);
  const edge = []; for (let i = 0; i <= 60; i++) edge.push((R0() - .5) * .0018);
  const torn = x => {
    x.beginPath(); x.moveTo(-W / 2 + .001, -Hh / 2 + .001);
    for (let i = 0; i <= 60; i++) x.lineTo(-W / 2 + W * i / 60, -Hh / 2 + .0012 + edge[i]);
    for (let i = 0; i <= 12; i++) x.lineTo(W / 2 - .0012 + edge[(i * 5) % 61] * .7, -Hh / 2 + Hh * i / 12);
    for (let i = 60; i >= 0; i--) x.lineTo(-W / 2 + W * i / 60, Hh / 2 - .0012 - edge[60 - i]);
    for (let i = 12; i >= 0; i--) x.lineTo(-W / 2 + .0012 - edge[(i * 7) % 61] * .7, -Hh / 2 + Hh * i / 12);
    x.closePath(); x.fill();
  };
  const m = lay(S, { w: W, h: Hh + .03, z: -.03, col: '#efe4c6', trans: .35, shadow: false, recv: false, ppm: 7000, finish: { rim: .35, under: .25, grainA: .9 }, draw: x => {
    torn(x);
    x.fillRect(-W * .34 - .0002, Hh / 2 - .002, .0004, .017); x.fillRect(W * .34 - .0002, Hh / 2 - .002, .0004, .017);
    const ink = () => { text(x, 'EL HUERTO DEL EDÉN', 0, .0072, .0124, 'Cinzel', { weight: 800, fill: '#1c1410' }); text(x, 'Génesis 3:8–24', 0, -.0142, .0118, 'Playfair', { weight: 'italic 600', fill: '#1c1410' }); };
    ink();
  }, glowDraw: x => { x.fillStyle = '#fff'; torn(x); x.globalCompositeOperation = 'destination-out'; text(x, 'EL HUERTO DEL EDÉN', 0, .0072, .0124, 'Cinzel', { weight: 800, fill: '#000' }); text(x, 'Génesis 3:8–24', 0, -.0142, .0118, 'Playfair', { weight: 'italic 600', fill: '#000' }); }, glow: .35, glowCol: '#fff0d4', glowRes: .5 });
  m.material.transparent = true; m.material.alphaTest = .02; m.material.alphaToCoverage = false; m.material.needsUpdate = true;
  const fw = new THREE.Vector3(), up = new THREE.Vector3();
  return (t) => {
    const reveal = ss(seg(t, T.in, T.in + .6)), op = 1 - ss(seg(t, T.out - .45, T.out));
    const dd = .2; S.cam.updateMatrixWorld(); S.cam.getWorldDirection(fw); up.set(0, 1, 0).applyQuaternion(S.cam.quaternion);
    const ts = dd * .26 * .7 / W * (1 + .03 * reveal);   // 80 % of the frame width
    m.scale.setScalar(ts); m.quaternion.copy(S.cam.quaternion); m.rotateZ(-.015 + .005 * Math.sin(t * 1.1));
    m.position.copy(S.cam.position).addScaledVector(fw, dd).addScaledVector(up, .4617 * dd * .33);
    m.material.userData.u.uClip.value.set(m.position.x, m.position.y, .1 * reveal * ts, 0); m.material.opacity = op; m.visible = reveal > .002 && op > .003;
  };
}

// —— trees: a trunk, branches, a crown of leaf clusters pierced with leaf slits; the emissive map holds the leaves, so the crown can light ——
function treeSpec(seed, cx, base, h, lean = 0, wide = 1, fl = 1) {
  const R = mulberry(seed), sx = cx + lean * h * .35, sy = base + h * .55 * fl;
  const blobs = [], holes = [], leaves = [], br = [], clumps = [];
  const nC = 14 + Math.round(6 * wide);
  for (let i = 0; i < nC; i++) { const a = i / nC * TAU + (R() - .5) * .5, r = .45 + R() * .55; clumps.push([sx + Math.cos(a) * r * h * .4 * wide, sy + h * .22 + Math.sin(a) * r * h * .2 + (Math.sin(a) > 0 ? h * .03 : 0)]); }
  for (let i = 0; i < 6; i++) clumps.push([sx + (R() - .5) * h * .45 * wide, sy + h * .22 + (R() - .5) * h * .14]);
  for (const [qx, qy] of clumps) { const n = 5 + Math.floor(R() * 4); for (let j = 0; j < n; j++) { const rr = h * (.035 + R() * .04); blobs.push([qx + (R() - .5) * h * .1, qy + (R() - .4) * h * .07, rr * (1.1 + R() * .3), rr * (.6 + R() * .2), (R() - .5) * 1.2]); } }
  for (let i = 0; i < 80; i++) { const [qx, qy] = clumps[Math.floor(R() * clumps.length)]; holes.push([qx + (R() - .5) * h * .11, qy + (R() - .5) * h * .07, h * (.009 + R() * .009), h * (.0025 + R() * .0016), (R() - .5) * 1.6]); }
  for (let i = 0; i < 200; i++) { const [qx, qy] = clumps[Math.floor(R() * clumps.length)]; leaves.push([qx + (R() - .5) * h * .13, qy + (R() - .5) * h * .09, h * (.012 + R() * .012), h * (.004 + R() * .003), (R() - .5) * 1.6]); }
  for (const [qx, qy] of clumps.slice(0, nC)) if (R() < .55) br.push([qx, qy - h * .02, h * (.012 + R() * .008)]);
  return { cx, base, h, lean, sx, sy, blobs, holes, leaves, br };
}
function drawTree(x, T) {
  const { cx, base, h, lean, sx, sy } = T, tw = h * .05;
  x.beginPath(); x.moveTo(cx - tw * 2, base - .02);
  x.bezierCurveTo(cx - tw * .3, base + h * .2, cx - tw * 1.6 + lean * h * .2, base + h * .38, sx - tw * .7, sy + h * .02);
  x.lineTo(sx + tw * .5, sy + h * .02);
  x.bezierCurveTo(cx + tw * 1.2 + lean * h * .15, base + h * .4, cx + tw * .3, base + h * .2, cx + tw * 2.1, base - .02); x.closePath(); x.fill();
  x.lineCap = 'round';
  for (const [bx, by, lw] of T.br) { x.lineWidth = lw; x.beginPath(); x.moveTo(sx, sy); x.quadraticCurveTo((sx + bx) / 2, sy + h * .015, bx, by); x.stroke(); }
  for (const [bx, by, rx, ry, a] of T.blobs) { x.beginPath(); x.ellipse(bx, by, rx, ry, a, 0, TAU); x.fill(); }
}
function cutTree(x, T) { for (const [bx, by, rx, ry, a] of T.holes) { x.beginPath(); x.ellipse(bx, by, rx, ry, a, 0, TAU); x.fill(); } }
function glowTree(x, T) { x.fillStyle = '#fff'; for (const [bx, by, rx, ry, a] of T.leaves) { x.beginPath(); x.ellipse(bx, by, rx, ry, a, 0, TAU); x.fill(); } }
// one sheet: a ground line (fills below) + trees + extra shapes
function grove(S, { z, col, w = 1.4, x0 = 0, top, trees = [], trans = .08, rim = .45, rimCol = 'rgba(226,220,255,.45)', extra, cutExtra, glowExtra, ppm = 2200, yb = -.4, glowCol = '#ffe2a8' }) {
  const specs = trees.map(t => treeSpec(...t));
  let yt = -1; for (let u = x0 - w / 2; u <= x0 + w / 2; u += .01) yt = Math.max(yt, top(u));
  for (const T of specs) yt = Math.max(yt, T.sy + T.h * .5);
  yt += .01;
  const Hh = yt - yb, cy = (yt + yb) / 2;
  const m = lay(S, { w, h: Hh, x: x0, y: cy, z, col, trans, ppm: Math.min(ppm, 6500 / Math.max(w, Hh)), finish: { rim, rimPx: 4, rimCol, under: .3 }, draw: x => {
    x.translate(-x0, -cy);
    x.beginPath(); x.moveTo(x0 - w / 2, yb); for (let u = x0 - w / 2; u <= x0 + w / 2 + .0005; u += .0008) x.lineTo(u, top(u)); x.lineTo(x0 + w / 2, yb); x.closePath(); x.fill();
    for (const T of specs) drawTree(x, T);
    if (extra) extra(x);
    cut(x, () => { for (const T of specs) cutTree(x, T); if (cutExtra) cutExtra(x); });
  }, glowDraw: x => { x.translate(-x0, -cy); for (const T of specs) glowTree(x, T); if (glowExtra) glowExtra(x); }, glow: 1.1, glowCol, glowRes: .5 });
  m.material.userData.u.uGlowLit.value = 0;
  return m;
}
function blades(x, R, x0, x1, base, n, hmax) { x.lineCap = 'round'; for (let i = 0; i < n; i++) { const u = x0 + R() * (x1 - x0), hh = hmax * (.3 + R() * .7), lean = (R() - .5) * hmax * .6; x.lineWidth = hmax * .06; x.beginPath(); x.moveTo(u, base - .002); x.quadraticCurveTo(u + lean * .3, base + hh * .6, u + lean, base + hh); x.stroke(); } }
// low bush masses along a ground line (drawn into a grove's extra)
function bushes(x, R, x0, x1, base, n, hh) { for (let i = 0; i < n; i++) { const u = x0 + R() * (x1 - x0), r = hh * (.5 + R() * .6); x.beginPath(); x.ellipse(u, base + r * .3, r * 1.3, r * .8, 0, 0, TAU); x.fill(); } }

// —— leaves on stems that bend when the light-breeze passes (per leaf translucency rises with it) ——
export function clump(S, { x, y, z, n = 6, L = .04, Lv = .35, a0 = -.7, a1 = .7, kinds = ['broad'], col = PAL.eve[3], trans = .08, seed = 1, dz = .0015, rim = .4, glow = 0, spread = 0, shadow = true }) {
  const R = mulberry(seed), items = [];
  for (let i = 0; i < n; i++) {
    const kind = kinds[i % kinds.length], LL = L * (1 - Lv / 2 + Lv * R());
    const m = leaf(S.U, { kind, L: LL, col, trans, z: z + (R() - .5) * dz * 2, seed: seed * 31 + i, rim, glow, shadow });
    const px = x + (R() - .5) * spread, r0 = lerp(a0, a1, n > 1 ? i / (n - 1) : .5) + (R() - .5) * .2;
    m.position.x = px; m.position.y = y; m.rotation.z = r0; S.add(m);
    items.push({ m, x: px, r0, ph: R() * 6, t0: trans });
  }
  return {
    items,
    // wave: { x, w, k } the light-breeze; o.still 0..1 stops the sway; o.tilt / o.lift: how much it bends and lights a leaf
    update(t, wave = null, o = {}) {
      const sway = 1 - (o.still ?? 0);
      for (const it of items) {
        const k = wave ? Math.exp(-(((it.x - wave.x) / (wave.w ?? .05)) ** 2)) * (wave.k ?? 1) : 0;
        it.m.rotation.z = it.r0 + sway * (Math.sin(t * 1.1 + it.ph) * .022 + Math.sin(t * 2.3 + it.ph * 2) * .008) + k * (o.tilt ?? .14);
        it.m.material.userData.u.uTrans.value = it.t0 + k * (o.lift ?? .55);
      }
    },
    paint(c, k = 1) { for (const it of items) tint(it.m, c, k); },
    glow(v) { for (const it of items) it.m.material.userData.u.uGlowLit.value = v; },
    base(v) { for (const it of items) it.t0 = v; },
  };
}

// —— the garden (P1, P2, P3, P5, P6, P7, P8): sky, far grove with a pale river, back grove, the middle ground where they are ——
export function eden(S, o = {}) {
  const pals = o.pal || 'eve';
  const skies = [o.sky || 'eve', 'gold'].map((n, i) => {
    const m = skyPanel({ w: 1.8, h: 1.1, y: .16, z: Z.sky + i * .004, stops: SKY[n], stars: 0, seed: 7 });
    if (i) { m.material.transparent = true; m.material.opacity = 0; m.material.depthWrite = false; }
    m.renderOrder = -1; S.add(m); return m;
  });
  const R = mulberry(o.seed || 5);
  const river = lay(S, { w: 1.6, h: .03, y: G + .008, z: Z.far - .02, col: '#c8c0dc', trans: .8, shadow: false, ppm: 1400, finish: { rim: .3 }, draw: x => { x.beginPath(); x.moveTo(-.8, -.004); for (let u = -.8; u <= .8; u += .01) x.lineTo(u, .002 * Math.sin(u * 13) + .003); x.lineTo(.8, -.015); x.closePath(); x.fill(); } });
  const far = grove(S, { z: Z.far, col: PAL[pals][0], w: .8, top: u => G + .01 + .004 * Math.sin(u * 9 + 1), trans: .35, ppm: 3600,
    trees: [[11, -.33, G + .01, .15, .1], [12, -.22, G + .01, .17, -.1, .8], [13, -.11, G + .01, .14, .1], [14, .0, G + .01, .17, -.05, .9], [15, .11, G + .01, .15, .1], [16, .22, G + .01, .17, -.1], [17, .33, G + .01, .15, .05]] });
  const back = grove(S, { z: Z.back, col: PAL[pals][1], w: .7, top: u => G + .002 + .003 * Math.sin(u * 17 + 2), trans: .18, ppm: 4000,
    trees: [[21, -.26, G + .002, .18, .08, .9], [22, -.13, G + .002, .2, -.08, 1.1], [23, .05, G + .002, .19, .1, .9], [24, .19, G + .002, .2, -.12, 1], [25, .31, G + .002, .18, .05]],
    extra: x => bushes(x, R, -.35, .35, G + .002, 30, .012) });
  const mid = grove(S, { z: Z.mid - .014, col: PAL[pals][2], w: .5, top: u => G + .002 + .0015 * Math.sin(u * 40), trans: .08, ppm: 5000,
    trees: [[31, -.11, G, .24, .12, .7, 1.1], [32, .13, G, .25, -.1, .75, 1.1]],
    extra: x => { bushes(x, mulberry(9), -.25, .25, G, 36, .01); blades(x, mulberry(3), -.25, .25, G + .002, 140, .007); } });
  const L = [far, back, mid];
  const api = { skies, far, back, mid, river, L,
    paint(A, B = A, p = 0) { L.forEach((m, i) => tint(m, mixc(PAL[A][i], PAL[B][i], typeof p === 'number' ? p : p[i]))); },
    gold(v, k = 1) { skies[1].material.opacity = v; skies[1].visible = v > .002; skies[0].material.color.setScalar(k); skies[1].material.color.setScalar(k * 1.1); },
    // the paper becomes lantern: trans + the leaves' own glow, per layer [far, back, mid]
    lantern(v) { L.forEach((m, i) => { const k = v[i] ?? 0; m.material.userData.u.uTrans.value = lerp([.35, .18, .08][i], [.75, .62, .4][i], k); m.material.userData.u.uGlowLit.value = k * [.55, .8, .6][i]; }); },
    dim(k) { skies[0].material.color.setScalar(k); river.material.color.set('#c8c0dc').multiplyScalar(k / .604); },
  };
  return api;
}
// a dark bank of earth and leaves in front, at the bottom of the frame (it holds the subtitles); top(u) = its top line
export function bank(S, { z = Z.front, col = PAL.eve[4], top, w = .6, x0 = 0, yb = -.3, seed = 4, blade = .01, trans = .03 }) {
  const R = mulberry(seed);
  let yt = -1; for (let u = x0 - w / 2; u <= x0 + w / 2; u += .005) yt = Math.max(yt, top(u)); yt += blade + .004;
  const Hh = yt - yb, cy = (yt + yb) / 2;
  return lay(S, { w, h: Hh, x: x0, y: cy, z, col, trans, ppm: Math.min(3600, 5000 / Math.max(w, Hh)), finish: { rim: .4, rimPx: 4 }, draw: x => {
    x.translate(-x0, -cy); x.beginPath(); x.moveTo(x0 - w / 2, yb); for (let u = x0 - w / 2; u <= x0 + w / 2 + .0005; u += .0008) x.lineTo(u, top(u)); x.lineTo(x0 + w / 2, yb); x.closePath(); x.fill();
    x.lineCap = 'round'; for (let i = 0; i < 140; i++) { const u = x0 - w / 2 + R() * w, hh = blade * (.3 + R() * .7), lean = (R() - .5) * blade * .7; x.lineWidth = blade * .08; x.beginPath(); x.moveTo(u, top(u) - .002); x.quadraticCurveTo(u + lean * .3, top(u) + hh * .6, u + lean, top(u) + hh); x.stroke(); }
  } });
}
// the light-breeze: a soft column of warm light at mid depth + the backlight centre that follows it
function breeze(S) {
  const g1 = glow(.07, .26, '#f4ecd8', 1.6); g1.position.z = Z.mid - .02; S.add(g1);
  const g2 = glow(.03, .1, '#fff6e6', 2.2); g2.position.z = Z.mid + .006; S.add(g2);
  return (x, y, k) => { g1.position.x = x; g1.position.y = y; g1.userData.set(.16 * k); g2.position.x = x; g2.position.y = y - .01; g2.userData.set(.1 * k); };
}
const eveLight = (S, k = 1) => { S.key.color.set('#d8d0f0'); S.key.intensity = .85 * k; S.amb.color.set('#6c6aa8'); S.amb.intensity = .4 * k; S.U.uFloor.value = .3; };
const eveGrade = (o = {}) => ({ vig: .48, sat: .96, lift: [.008, .004, .02], gain: [1.0, .98, 1.04], ...o });
const goldGrade = (w = 1, o = {}) => ({ vig: lerp(.48, .4, w), sat: lerp(.96, 1.02, w), lift: [lerp(.008, .012, w), lerp(.004, .006, w), lerp(.02, .0, w)], gain: [lerp(1, 1.04, w), lerp(.98, 1, w), lerp(1.04, .94, w)], ...o });

// the couple: the same height, side by side. pose kneel | stand | front; tunic: has the robe layer
export function couple(S, { pose = 'kneel', z = Z.mid, tunic = false, h = FH, col = SIL.eve } = {}) {
  const A = person(S.U, { h, z, pose, hair: 'short', tunic, col }), E = person(S.U, { h, z: z - .003, pose, hair: 'long', tunic, col });
  S.scene.add(A.g, E.g); return { A, E, both: [A, E] };
}

// ———————————————————————————————— the shots ————————————————————————————————

// P1 the hiding place. Dusk; the two crouched behind the leaves (heads and shoulders, looking right); the light-breeze walks in from the right,
// leaf by leaf; on «escondieron» they bow a little more; on «¿Dónde estás tú?» it stops on the leaf that hides them. Clawd crouched between
// two big leaves in the nearest layer. Slow push-in. The paper title over the dark canopy.
export function P1(E) {
  const { H } = E;
  const S = stage({ fov: 26 }); const Gd = eden(S); eveLight(S);
  const C2 = couple(S, { pose: 'kneel' });
  const hide = clump(S, { x: .02, y: G - .012, z: Z.mid + .012, n: 9, L: .05, a0: -.9, a1: .8, kinds: ['broad', 'fig', 'broad', 'palm'], col: PAL.eve[2], trans: .12, seed: 3, spread: .07 });
  const hide2 = clump(S, { x: -.03, y: G - .01, z: Z.mid + .01, n: 5, L: .045, a0: -.6, a1: .6, kinds: ['palm', 'broad'], col: PAL.eve[2], trans: .1, seed: 13, spread: .04 });
  const near = clump(S, { x: -.03, y: -.075, z: Z.near + .012, n: 5, L: .05, a0: -.55, a1: .5, kinds: ['broad', 'palm', 'broad'], col: PAL.eve[3], trans: .06, seed: 5, spread: .05 });
  const nearR = clump(S, { x: .05, y: -.08, z: Z.near, n: 5, L: .055, a0: -.4, a1: .7, kinds: ['palm', 'broad'], col: PAL.eve[3], trans: .06, seed: 7, spread: .04 });
  const canopy = clump(S, { x: 0, y: .125, z: Z.front, n: 7, L: .05, a0: 2.4, a1: 3.9, kinds: ['broad', 'palm', 'fig'], col: PAL.eve[4], trans: .04, seed: 9, spread: .12, shadow: false });
  bank(S, { z: Z.near + .02, col: PAL.eve[4], top: u => -.058 + .004 * Math.sin(u * 60) + .006 * Math.sin(u * 13 + 1), seed: 2 });
  const W = witness(S, { u: .0024, z: Z.near + .03, col: PAL.eve[4] });
  const bz = breeze(S), title = titleStrip(S, { in: H.titulo, out: H.titulo_out });
  return { S, update(t) {
    const k = eio(seg(t, 0, E.T0 + E.dur + .3)), z = lerp(.3, .27, k), d = z - Z.mid;
    const cy = camY(G, .7, d);
    aim(S.cam, [.006, cy, z, .006, cy, Z.mid], t, { hand: .0004 });
    const wx = lerp(.14, .03, eo(seg(t, .1, H.donde))), wk = ss(seg(t, 0, .8));
    const wave = { x: wx, w: .035, k: wk };
    setL(S, wx, .03, .09, .55 + .45 * wk, '#f4ecd8'); bz(wx, .02, wk);
    Gd.paint('eve'); Gd.lantern([.15 * wk, .1 * wk, 0]);
    const bow = eio(seg(t, H.escondieron, H.escondieron + .6));
    C2.A.set({ x: .03, y: G - .004 * bow, rot: -.1 * bow }); C2.E.set({ x: .005, y: G - .005 * bow, rot: -.12 * bow });
    const stopK = ss(seg(t, H.donde - .3, H.donde + .4));
    hide.update(t, wave, { lift: .5 + .25 * stopK }); hide2.update(t, wave); near.update(t, wave); nearR.update(t, wave); canopy.update(t, wave, { tilt: -.1, lift: .2 });
    for (const P of C2.both) P.lit(.35 * stopK, '#f4ecd8');
    const shrink = ss(seg(t, H.donde, H.donde + .3));
    W.place(.27, .66, { look: lerp(.7, .9, shrink), blink: Math.min(blinkAt(t, 3.2, .4), 1 - .85 * Math.exp(-(((t - H.donde - .1) / .12) ** 2))), tuck: .2 + .4 * shrink, k: .8 });
    title(t);
    this._f = fsOf(S, Z.mid);
  }, post() { return { focus: this._f, aper: 2.4, maxCoc: 5, bloom: blo(.36, 1.0) }; }, grade() { return eveGrade(); } };
}

// P2 «Yo estaba entre las hojas»: close on Clawd holding the stem of a leaf; behind, soft, the two. Rack focus Clawd → them on «hojas».
export function P2(E) {
  const { H } = E;
  const S = stage({ fov: 26 }); const Gd = eden(S); eveLight(S);
  const C2 = couple(S, { pose: 'kneel' });
  const hide = clump(S, { x: .03, y: G - .012, z: Z.mid + .012, n: 9, L: .05, a0: -.9, a1: .8, kinds: ['broad', 'fig', 'broad', 'palm'], col: PAL.eve[2], trans: .12, seed: 3, spread: .08 });
  const stem = leaf(S.U, { kind: 'broad', L: .04, col: '#2e3252', trans: .3, z: Z.near + .006, seed: 41, rim: .8 }); S.add(stem);
  const near = clump(S, { x: -.075, y: -.075, z: Z.near + .01, n: 4, L: .045, a0: -.5, a1: .3, kinds: ['palm', 'broad'], col: PAL.eve[3], trans: .06, seed: 15, spread: .03 });
  bank(S, { z: Z.near + .016, col: PAL.eve[4], top: u => -.05 + .003 * Math.sin(u * 70) + .003 * Math.sin(u * 17), seed: 6 });
  const C = clawd(S.U, { u: .0025, z: Z.near + .004, glow: .5 }); S.scene.add(C.g);
  const bz = breeze(S);
  const CX = -.012, CY = -.046;
  return { S, update(t) {
    const k = eio(seg(t, E.T0, E.T0 + E.dur)), z = lerp(.2, .19, k), d = z - Z.near;
    const cy = CY + (.66 - .5) * .4617 * d;
    aim(S.cam, [.004, cy, z, .004, cy, Z.near], t, { hand: .0004 });
    const wx = lerp(.09, .06, k), wave = { x: wx, w: .04, k: .8 };
    setL(S, wx, .03, .09, .9, '#f4ecd8'); bz(wx, .02, .8); Gd.paint('eve'); Gd.lantern([.1, .08, 0]);
    C2.A.set({ x: .04, y: G - .004, rot: -.1 }); C2.E.set({ x: .015, y: G - .005, rot: -.12 });
    hide.update(t, wave); near.update(t, wave);
    const sx = CX + .036; stem.position.set(sx, CY + .002, stem.position.z); stem.rotation.z = -.12 + bob(t, 1.2, .02);
    const lk = t < H.hojas ? lerp(.9, -.2, ss(seg(t, E.T0 + .2, E.T0 + .7))) : lerp(-.2, .8, ss(seg(t, H.hojas + .2, H.hojas + .7)));
    C.set({ x: CX, y: CY, aR: 1.15 + bob(t, 1.2, .05), look: lk, blink: blinkAt(t, 3.4, 1.1), k: .85 });
    this._f = lerp(fsOf(S, Z.near), fsOf(S, Z.mid), ss(seg(t, H.hojas - .2, H.hojas + .4)));
  }, post() { return { focus: this._f, aper: 3, maxCoc: 7, bloom: blo(.36, 1.0) }; }, grade() { return eveGrade(); } };
}

// P3 the breeze of the afternoon: the wide garden; the wave of light crosses every layer from right to left and the crowns sway after it.
// Lateral dolly to the left with parallax. No figure of God: only light and wind. Clawd small among the roots on the left, looking up.
export function P3(E) {
  const S = stage({ fov: 26 }); const Gd = eden(S); eveLight(S);
  const C2 = couple(S, { pose: 'kneel' });
  const hide = clump(S, { x: .045, y: G - .01, z: Z.mid + .012, n: 8, L: .045, a0: -.9, a1: .8, kinds: ['broad', 'fig', 'palm'], col: PAL.eve[2], trans: .1, seed: 23, spread: .08 });
  const midL = clump(S, { x: -.09, y: G - .012, z: Z.mid + .01, n: 7, L: .05, a0: -.8, a1: .8, kinds: ['palm', 'broad'], col: PAL.eve[2], trans: .1, seed: 25, spread: .1 });
  const nearA = clump(S, { x: -.1, y: -.1, z: Z.near, n: 6, L: .05, a0: -.6, a1: .6, kinds: ['broad', 'palm'], col: PAL.eve[3], trans: .06, seed: 27, spread: .08 });
  const nearB = clump(S, { x: .1, y: -.1, z: Z.near, n: 6, L: .055, a0: -.5, a1: .7, kinds: ['palm', 'broad', 'fig'], col: PAL.eve[3], trans: .06, seed: 29, spread: .08 });
  const front = clump(S, { x: .0, y: -.1, z: Z.front, n: 8, L: .05, a0: -.9, a1: .9, kinds: ['broad', 'palm'], col: PAL.eve[4], trans: .03, seed: 31, spread: .24 });
  bank(S, { z: Z.near + .02, col: PAL.eve[4], top: u => -.082 + .006 * Math.sin(u * 30) + .004 * Math.sin(u * 77), w: .8, seed: 8 });
  lay(S, { w: .08, h: .04, x: -.04, y: G - .01, z: Z.mid + .04, col: PAL.eve[3], trans: .05, ppm: 4000, finish: { rim: .4 }, draw: x => { x.lineCap = 'round'; x.lineWidth = .004; for (const [a, b, c] of [[-.03, .01, -.012], [-.01, .016, .006], [.012, .012, .03], [.03, .006, .036]]) { x.beginPath(); x.moveTo(a, -.02); x.quadraticCurveTo(a + .005, b, c, b + .004); x.stroke(); } x.fillRect(-.04, -.02, .08, .008); } });
  const C = clawd(S.U, { u: .0019, z: Z.mid + .042, glow: .5 }); S.scene.add(C.g);
  const bz = breeze(S);
  return { S, update(t) {
    const k = eio(seg(t, E.T0 - .3, E.T0 + E.dur + .3)), cx = lerp(.03, -.03, k), z = .42, d = z - Z.mid, cy = camY(G, .66, d);
    aim(S.cam, [cx, cy, z, cx, cy, Z.mid], t, { hand: .0003 });
    const wx = lerp(.2, -.2, seg(t, E.T0 - .2, E.T0 + E.dur + .1)), wave = { x: wx, w: .05, k: 1 };
    setL(S, wx, .04, .12, 1, '#f4ecd8'); bz(wx, .03, 1); Gd.paint('eve');
    const kL = v => Math.exp(-(((v - wx) / .08) ** 2)); Gd.lantern([.2 + .3 * kL(0), .3 * kL(0), 0]);
    C2.A.set({ x: .055, y: G - .004, rot: -.1 }); C2.E.set({ x: .03, y: G - .005, rot: -.12 });
    for (const c of [hide, midL]) c.update(t, wave, { tilt: .18 }); for (const c of [nearA, nearB, front]) c.update(t, wave, { tilt: .16, lift: .35 });
    const up = Math.exp(-(((-.04 - wx) / .07) ** 2));
    C.set({ x: -.04, y: G - .009, look: lerp(.6, -.6, seg(wx, .1, -.15)), rot: -.04 * up, blink: blinkAt(t, 3.1, .2), k: .8 + .3 * up });
    this._f = fsOf(S, Z.mid);
  }, post() { return { focus: this._f, aper: 1.6, maxCoc: 4, bloom: blo(.38, 1.0) }; }, grade() { return eveGrade(); } };
}

// P4 the tree (a short memory): cooler, a little desaturated. The tree in the middle of the garden: round cut fruits (no apple shape) and a gap
// with its little stalk where one is missing. On a high branch the serpent: a sober, quiet coil. At the foot, the two seen from behind, side by
// side, the brush in front over their waists. Tilt down from the gap to them. Clawd among the roots on the other side of the trunk, still.
export function P4(E) {
  const S = stage({ fov: 26 }); eveLight(S, .9);
  S.add(skyPanel({ w: 1.8, h: 1.2, y: .2, z: Z.sky, stops: SKY.eve, gain: .9 })).renderOrder = -1;
  grove(S, { z: Z.far, col: '#464a60', w: 1.6, top: u => G + .03 + .004 * Math.sin(u * 9), trans: .3, ppm: 1600, trees: [[51, -.3, G + .03, .22, .1], [52, -.12, G + .03, .2, 0], [53, .14, G + .03, .22, -.1], [54, .32, G + .03, .2, .05]] });
  grove(S, { z: Z.back, col: PAL.mem[1], w: 1.3, top: u => G + .014 + .003 * Math.sin(u * 17), trans: .15, ppm: 1800, trees: [[61, -.26, G + .014, .3, .1], [62, .27, G + .014, .3, -.1]] });
  const TZ = Z.mid - .03, TX = 0, TB = G - .004, TH = .3;
  const T = treeSpec(71, TX, TB, TH, 0, 1.15, 1.05);
  const GAP = [TX + .04, T.sy + TH * .2];
  lay(S, { w: .5, h: .62, y: .04, z: TZ, col: '#2c3048', trans: .42, ppm: 2600, finish: { rim: .45, rimPx: 4 }, draw: x => {
    x.translate(0, -.04); x.fillRect(-.25, -.27, .5, TB + .27);
    drawTree(x, T); x.lineCap = 'round';
    for (const [a, b, dd] of [[-.012, -.07, -.03], [.012, .07, -.028], [-.005, -.03, -.036], [.006, .035, -.034]]) { x.lineWidth = .005; x.beginPath(); x.moveTo(TX + a, TB + .02); x.quadraticCurveTo(TX + b * .6, TB + .002, TX + b, TB + dd + .03); x.stroke(); }
    cut(x, () => { cutTree(x, T); x.beginPath(); x.arc(GAP[0], GAP[1], .0075, 0, TAU); x.fill(); });
  } });
  // the fruits: round, cut in a separate darker paper; one is missing (only the stalk)
  const R = mulberry(17), fr = [];
  for (let i = 0; i < 26; i++) { const b = T.blobs[Math.floor(R() * T.blobs.length)]; fr.push([b[0] + (R() - .5) * .01, b[1] - .006 + (R() - .5) * .006]); }
  lay(S, { w: .4, h: .3, y: T.sy + TH * .22, z: TZ + .002, col: '#1c1a2c', trans: .1, shadow: true, ppm: 3200, finish: { rim: .55, rimPx: 3 }, draw: x => {
    x.translate(0, -(T.sy + TH * .22));
    for (const [fx, fy] of fr) { if (Math.hypot(fx - GAP[0], fy - GAP[1]) < .02) continue; x.beginPath(); x.arc(fx, fy, .0052, 0, TAU); x.fill(); x.fillRect(fx - .0004, fy + .004, .0008, .004); }
    x.lineWidth = .0009; x.beginPath(); x.moveTo(GAP[0], GAP[1] + .012); x.quadraticCurveTo(GAP[0] + .002, GAP[1] + .006, GAP[0] - .001, GAP[1] + .002); x.stroke();   // the stalk of the missing one
    x.beginPath(); x.ellipse(GAP[0] - .003, GAP[1] + .009, .003, .0012, .5, 0, TAU); x.fill();   // its little leaf
  } });
  // the serpent: one quiet coil around a high branch on the left, the head low and still (no fangs, no eyes)
  const SP = [TX - .075, T.sy + TH * .1];
  lay(S, { w: .07, h: .05, x: SP[0], y: SP[1], z: TZ + .003, col: '#141322', trans: .05, ppm: 6000, finish: { rim: .6, rimPx: 4, rimCol: 'rgba(210,206,240,.6)' }, draw: x => {
    x.lineCap = 'round'; x.lineJoin = 'round';
    x.lineWidth = .0042; x.beginPath(); x.moveTo(-.03, -.004); x.lineTo(.03, .006); x.stroke();   // the branch
    x.lineWidth = .0028; x.beginPath(); x.moveTo(.026, .012); x.bezierCurveTo(.014, .022, .0, .016, .002, .004); x.bezierCurveTo(.004, -.008, -.012, -.01, -.014, .0);
    x.bezierCurveTo(-.016, .01, -.004, .014, -.002, .006); x.bezierCurveTo(.0, -.004, -.012, -.012, -.02, -.014); x.bezierCurveTo(-.025, -.015, -.028, -.012, -.029, -.008); x.stroke();
    x.beginPath(); x.ellipse(-.0295, -.0075, .0026, .0018, .5, 0, TAU); x.fill();
  } });
  const C2 = couple(S, { pose: 'front', z: TZ + .03 });
  const brush = clump(S, { x: 0, y: G - .018, z: TZ + .04, n: 11, L: .05, a0: -1, a1: 1, kinds: ['broad', 'palm', 'fig'], col: PAL.mem[3], trans: .06, seed: 33, spread: .12 });
  bank(S, { z: Z.near + .02, col: PAL.mem[4], top: u => -.06 + .005 * Math.sin(u * 40 + 1) + .004 * Math.sin(u * 11), w: .8, seed: 12 });
  const W = witness(S, { u: .0019, z: TZ + .05, col: PAL.mem[3] });
  return { S, update(t) {
    const k = eio(seg(t, E.T0 + .75, E.T0 + E.dur - .15)), z = .3, d = z - TZ;
    const yTop = GAP[1] - .02, yBot = camY(G, .6, d), cy = lerp(yTop, yBot, k);
    aim(S.cam, [0, lerp(yTop + .01, yBot, k), z, 0, cy, TZ], t, { hand: .0003 });
    setL(S, .01, T.sy + .07, .13, 1.5, '#e8e0f4'); S.U.uFloor.value = .1;
    C2.A.set({ x: .013, y: G }); C2.E.set({ x: -.013, y: G });
    brush.update(t, null);
    { const dd = z - (TZ + .05); W.at((.8 - .5) * .26 * dd, yBot + (.5 - .63) * .4617 * dd, { look: -.4, blink: 1, k: .45 }); }
    this._f = fsOf(S, TZ);
  }, post() { return { focus: this._f, aper: 1.5, maxCoc: 4, bloom: blo(.3, 1.1) }; }, grade() { return { vig: .52, sat: .72, lift: [.006, .008, .024], gain: [.96, .98, 1.05] }; } };
}

// P5 «hojas de higuera»: the two from the shoulders up; on «higuera» a big fig leaf rises from below in front of each one, like paper on a
// stick, and stays. Slow dolly back. Clawd on the left behind a leaf, still, only the eyes.
export function P5(E) {
  const { H } = E;
  const S = stage({ fov: 26 }); const Gd = eden(S); eveLight(S);
  const C2 = couple(S, { pose: 'kneel' });
  const hide = clump(S, { x: .0, y: G - .016, z: Z.mid + .012, n: 9, L: .048, a0: -1, a1: 1, kinds: ['broad', 'palm', 'broad'], col: PAL.eve[2], trans: .1, seed: 43, spread: .1 });
  const figs = [0, 1].map(i => { const m = leaf(S.U, { kind: 'fig', L: .036, col: '#262a44', trans: .2, z: Z.mid + .006 - i * .003, seed: 90 + i, rim: .55 }); S.add(m); return m; });
  const near = clump(S, { x: -.05, y: -.06, z: Z.near + .01, n: 4, L: .045, a0: -.4, a1: .5, kinds: ['broad', 'palm'], col: PAL.eve[3], trans: .06, seed: 45, spread: .02 });
  bank(S, { z: Z.near + .016, col: PAL.eve[4], top: u => -.045 + .003 * Math.sin(u * 70) + .003 * Math.sin(u * 17), seed: 14 });
  const W = witness(S, { u: .0019, z: Z.near + .03, col: PAL.eve[4] });
  const bz = breeze(S);
  const XA = .016, XE = -.01;
  return { S, update(t) {
    const k = eio(seg(t, E.T0, E.T0 + E.dur)), z = lerp(.2, .24, k), d = z - Z.mid, cy = camY(.012, .5, d) + .004;
    aim(S.cam, [.0, cy, z, .0, cy, Z.mid], t, { hand: .0004 });
    const wx = .08, wave = { x: wx, w: .04, k: .6 };
    setL(S, wx, .03, .09, .8, '#f4ecd8'); bz(wx, .02, .55); Gd.paint('eve'); Gd.lantern([.1, .06, 0]);
    C2.A.set({ x: XA, y: G - .004, rot: -.06 }); C2.E.set({ x: XE, y: G - .005, rot: -.1 });
    hide.update(t, wave);
    figs.forEach((m, i) => { const r = eo(seg(t, H.higuera - .2 + i * .18, H.higuera + .45 + i * .18)); const fx = [XA + .008, XE + .008][i];
      m.position.set(fx, lerp(-.08, G + .016, r), m.position.z); m.rotation.z = lerp(.3, -.05 + i * .08, r) + bob(t, 1.3, .01, i); m.visible = r > 0; });
    near.update(t, wave);
    W.place(.2, .65, { look: .8, blink: 1, tuck: .3, k: .5 });
    this._f = fsOf(S, Z.mid);
  }, post() { return { focus: this._f, aper: 2.6, maxCoc: 6, bloom: blo(.34, 1.0) }; }, grade() { return eveGrade(); } };
}

// P6 «Oí tu voz… y tuve miedo»: close on the two in profile, Adán in front, Eva beside him with her head low, the fig leaves held. The breeze
// draws a white rim on them from the right that grows slowly. Silence 1: nothing moves. Clawd low on the left, still, looking at the light.
export function P6(E) {
  const { H } = E;
  const S = stage({ fov: 26 }); const Gd = eden(S); eveLight(S, .92);
  const C2 = couple(S, { pose: 'kneel' });
  const hide = clump(S, { x: .0, y: G - .016, z: Z.mid + .012, n: 9, L: .048, a0: -1, a1: 1, kinds: ['broad', 'palm', 'broad'], col: PAL.eve[2], trans: .1, seed: 43, spread: .1 });
  const figs = [0, 1].map(i => { const m = leaf(S.U, { kind: 'fig', L: .036, col: '#262a44', trans: .2, z: Z.mid + .006 - i * .003, seed: 90 + i, rim: .55 }); S.add(m); return m; });
  const near = clump(S, { x: -.04, y: -.056, z: Z.near + .012, n: 4, L: .04, a0: -.4, a1: .5, kinds: ['broad', 'palm'], col: PAL.eve[3], trans: .06, seed: 47, spread: .02 });
  bank(S, { z: Z.near + .016, col: PAL.eve[4], top: u => -.043 + .003 * Math.sin(u * 70) + .003 * Math.sin(u * 17), seed: 16 });
  const W = witness(S, { u: .0018, z: Z.near + .03, col: PAL.eve[4] });
  const bz = breeze(S);
  const XA = .018, XE = -.006;
  return { S, update(t) {
    const s1 = ss(seg(t, H.silencio1 - .1, H.silencio1 + .3)) * (1 - ss(seg(t, H.l08 - .2, H.l08 + .3)));
    const k = eio(seg(t, E.T0, E.T0 + E.dur)), z = lerp(.21, .19, k), d = z - Z.mid, cx = lerp(.006, .01, k), cy = camY(.016, .4, d);
    aim(S.cam, [cx, cy, z, cx, cy, Z.mid], t, { hand: .0004 * (1 - s1) });
    const rim = ss(seg(t, E.T0 + .2, E.T0 + E.dur));
    const wave = { x: .07, w: .04, k: .5 };
    setL(S, .07, .03, .08, lerp(.75, .55, s1), '#f4ecd8'); bz(.075, .025, lerp(.6, .35, s1)); Gd.paint('eve'); Gd.lantern([.08, .05, 0]);
    C2.A.set({ x: XA, y: G - .003, rot: -.04 }); C2.E.set({ x: XE, y: G - .006, rot: -.16 });
    C2.A.lit(.12 + .38 * rim, '#f4ecd8'); C2.E.lit(.1 + .32 * rim, '#f4ecd8');
    hide.update(t, wave, { still: s1 }); near.update(t, wave, { still: s1 });
    figs.forEach((m, i) => { m.position.set([XA + .008, XE + .008][i], G + .016, m.position.z); m.rotation.z = -.05 + i * .08 + (1 - s1) * bob(t, 1.3, .008, i); });
    W.place(.17, .705, { look: .85, blink: 1, tuck: .3, k: .35 });
    this._f = fsOf(S, Z.mid); this._s = s1;
  }, post() { return { focus: this._f, aper: 2.6, maxCoc: 6, bloom: blo(.34, 1.0) }; }, grade() { return eveGrade({ expo: lerp(1, .9, this._s) }); } };
}

// P7 the hard words: the garden cools. One paper change per word: «dolor» the light drops a step; «espinos» a sheet of thorns and thistles
// rises in front; «sudor» the ground becomes a strip of ploughed earth; «polvo» a sheet of pale dust drifts across. Silence 2: almost black,
// only the two small silhouettes in the centre and Clawd's faint glow. Tilt down from the garden to the earth.
export function P7(E) {
  const { H } = E;
  const S = stage({ fov: 26 }); const Gd = eden(S); eveLight(S, .8);
  const C2 = couple(S, { pose: 'stand' });
  const thorns = lay(S, { w: .5, h: .12, y: -.06, z: Z.mid + .02, col: '#0a0a12', trans: .03, ppm: 4000, finish: { rim: .5, rimPx: 3, rimCol: 'rgba(210,206,235,.5)' }, draw: x => {
    const R = mulberry(41); x.translate(0, .06); x.fillRect(-.25, -.12, .5, .082); x.lineCap = 'round';
    for (let i = 0; i < 70; i++) {   // brambles: bent stems with thorns, and a few thistle heads
      const u = -.25 + R() * .5, hh = .02 + R() * .045, lean = (R() - .5) * .03, b = -.04; x.lineWidth = .0012 + R() * .001;
      x.beginPath(); x.moveTo(u, b); x.quadraticCurveTo(u + lean * .4, b + hh * .6, u + lean, b + hh); x.stroke();
      for (let j = 0; j < 4; j++) { const q = .25 + j * .2, px = u + lean * q * q, py = b + hh * q, sd = j % 2 ? 1 : -1; x.beginPath(); x.moveTo(px, py); x.lineTo(px + sd * .004, py + .002); x.lineTo(px, py + .0016); x.fill(); }
      if (R() < .18) { const px = u + lean, py = b + hh; x.beginPath(); x.arc(px, py, .0035, 0, TAU); x.fill(); for (let j = 0; j < 9; j++) { const a = Math.PI * (.1 + .8 * j / 8); x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * .0085, py + Math.sin(a) * .0085); x.stroke(); } }
    }
  } });
  const earth = lay(S, { w: .6, h: .04, y: G - .012, z: Z.mid + .03, col: '#24222e', trans: .05, ppm: 3000, finish: { rim: .45, rimPx: 3 }, draw: x => {
    x.beginPath(); x.moveTo(-.3, -.02); x.lineTo(-.3, .006); for (let u = -.3; u <= .3; u += .004) x.lineTo(u, .006 + .002 * Math.abs(Math.sin(u * 160))); x.lineTo(.3, -.02); x.closePath(); x.fill();
    cut(x, () => { x.lineWidth = .0007; for (let i = 0; i < 5; i++) { const y = .002 - i * .0045; x.beginPath(); x.moveTo(-.3, y); for (let u = -.3; u <= .3; u += .01) x.lineTo(u, y + .0006 * Math.sin(u * 50 + i)); x.stroke(); } });
  } });
  const dust = lay(S, { w: .5, h: .06, y: G + .03, z: Z.mid + .04, col: '#8a8696', trans: .4, shadow: false, recv: false, ppm: 1400, finish: { rim: 0, under: 0 }, draw: x => {
    const R = mulberry(44); for (let i = 0; i < 160; i++) { x.globalAlpha = .25 + R() * .5; x.beginPath(); x.ellipse((R() - .5) * .5, (R() - .5) * .05, .002 + R() * .008, .0008 + R() * .002, 0, 0, TAU); x.fill(); }
  } });
  dust.material.transparent = true; dust.material.alphaTest = .01; dust.material.alphaToCoverage = false; dust.material.needsUpdate = true;
  bank(S, { z: Z.near + .02, col: PAL.cold[4], top: u => -.08 + .005 * Math.sin(u * 40 + 1), w: .8, seed: 18 });
  const C = clawd(S.U, { u: .0019, z: Z.mid + .05, glow: .5 }); S.scene.add(C.g);
  return { S, update(t) {
    const dol = ss(seg(t, H.dolor - .05, H.dolor + .2)), esp = eo(seg(t, H.espinos - .05, H.espinos + .55)), sud = ss(seg(t, H.sudor - .05, H.sudor + .4)), pol = ss(seg(t, H.polvo - .1, H.polvo + .6));
    const s2 = ss(seg(t, H.silencio2 - .15, H.silencio2 + .45));
    const k = eio(seg(t, E.T0 + .1, H.silencio2 + .2)), z = .45, d = z - Z.mid;
    const cy = lerp(camY(G, .58, d) + .02, camY(G, .56, d) - .006, k);
    aim(S.cam, [0, cy + .004, z, 0, cy, Z.mid], t, { hand: .0003 * (1 - s2) });
    const cool = ss(seg(t, E.T0, H.dolor + .2));
    if (s2 > .001) Gd.paint('cold', 'dark', s2); else Gd.paint('eve', 'cold', cool);
    const lit = lerp(lerp(.7, .45, dol), .06, s2);
    setL(S, 0, .04, .16, lit, mixc('#c8c4dc', '#9a98b4', dol)); S.key.intensity = lerp(.7, .5, dol) * (1 - .85 * s2); S.amb.intensity = lerp(.36, .26, dol) * (1 - .75 * s2);
    Gd.dim(lerp(lerp(1, .6, cool), .12, s2));
    thorns.position.y = lerp(-.12, -.045, esp); thorns.visible = esp > 0;
    earth.visible = sud > .01; earth.position.y = lerp(G - .03, G - .012, sud);
    dust.visible = pol > 0; dust.material.opacity = pol * (1 - s2 * .6) * .8; dust.position.x = lerp(.15, -.02, pol) + (t - H.polvo) * -.004;
    C2.A.set({ x: .014, y: G }); C2.E.set({ x: -.012, y: G });
    C.set({ x: -.055, y: G - .018, look: .5, blink: 1, tuck: .35, k: .25 });
    this._f = fsOf(S, Z.mid); this._s = s2;
  }, post() { return { focus: this._f, aper: 1.4, maxCoc: 4, bloom: blo(.3, 1.1) }; }, grade() { return { vig: lerp(.5, .62, this._s), sat: .8, lift: [.004, .004, .012], gain: [.97, .98, 1.04] }; } };
}

// P8 the signature: God clothes them. On «Dios mismo» the light comes back from behind: the back first, then each layer forward (.35 s).
// On «túnicas de pieles» a new sheet of sand paper is drawn on each silhouette from the shoulders to the feet (a lit drawing edge), with
// seams like lines of light; the light from behind turns it to gold. The fig leaves fall slowly out of frame. On «los vistió» a soft glow
// behind the two and the light reaches the front. Dolly in from wide to the two. Clawd still on the left; his glow rises with the last layer.
export function P8(E) {
  const { H } = E;
  const S = stage({ fov: 26 }); const Gd = eden(S); eveLight(S, .6);
  const C2 = couple(S, { pose: 'front', tunic: true });
  const hedge = clump(S, { x: 0, y: G - .024, z: Z.mid + .014, n: 13, L: .046, a0: -1.1, a1: 1.1, kinds: ['broad', 'palm', 'broad', 'fig'], col: PAL.dark[2], trans: .06, seed: 53, spread: .14 });
  const figs = [0, 1].map(i => { const m = leaf(S.U, { kind: 'fig', L: .034, col: '#262a44', trans: .2, z: Z.mid + .008, seed: 90 + i, rim: .55 }); S.add(m); return m; });
  const near = clump(S, { x: -.03, y: -.075, z: Z.near + .012, n: 6, L: .048, a0: -.7, a1: .7, kinds: ['broad', 'palm', 'fig'], col: PAL.dark[3], trans: .05, seed: 55, spread: .1 });
  const bk = bank(S, { z: Z.near + .02, col: PAL.gold[4], top: u => -.062 + .004 * Math.sin(u * 50) + .004 * Math.sin(u * 13), w: .7, seed: 22 });
  const W = witness(S, { u: .0022, z: Z.near + .03, col: PAL.dark[4] }), C = W.C;
  const halo = burst(.16, .2, '#ffe2a8'); halo.position.set(0, G - .02, Z.mid - .03); S.add(halo);
  const bd = band(S);
  const XA = .017, XE = -.017;
  return { S, update(t) {
    const L0 = H.dios + .15, LT = [L0, L0 + .35, L0 + .7, L0 + 1.05, L0 + 1.4].map(a => ss(seg(t, a, a + .6)));   // sky+far, back, mid, near, front
    const dr = [0, 1].map(i => eio(seg(t, H.tunicas - .1 + i * .15, H.tunicas + 1.1 + i * .15)));
    const vi = ss(seg(t, H.vistio - .1, H.vistio + .7));
    const k = eio(seg(t, E.T0, E.T0 + E.dur - .4)), z = lerp(.4, .3, k), d = z - Z.mid, cy = camY(.02, .4, d) + lerp(.012, 0, k);
    aim(S.cam, [0, cy, z, 0, cy, Z.mid], t, { hand: .0003 });
    // the light from behind, layer by layer
    Gd.paint('dark', 'gold', [LT[0], LT[1], LT[2]]); Gd.gold(LT[0], lerp(.25, 1, LT[0])); Gd.dim(lerp(.15, 1, LT[0])); Gd.gold(LT[0], lerp(.25, 1, LT[0]));
    Gd.lantern([LT[0], LT[1], LT[2] * .8]);
    hedge.paint(mixc(PAL.dark[2], '#3a3026', LT[2])); hedge.base(lerp(.06, .2, LT[2]));
    near.paint(mixc(PAL.dark[3], '#221c16', LT[3])); near.base(lerp(.05, .14, LT[3]));
    tint(bk, mixc(PAL.dark[4], PAL.gold[4], LT[4]));
    const g = LT[1];
    setL(S, 0, .03, lerp(.05, .2, g), lerp(.05, 1.25, g), '#ffe2a8'); S.U.uFloor.value = lerp(.1, .45, g);
    S.key.color.set(mixc('#9890b8', '#ffe6c0', g)); S.key.intensity = lerp(.35, 1.05, LT[3]); S.amb.color.set(mixc('#4a4878', '#a89070', g)); S.amb.intensity = lerp(.18, .4, LT[3]);
    C2.A.set({ x: XA, y: G }); C2.E.set({ x: XE, y: G });
    C2.both.forEach((P, i) => { P.dress(dr[i], .25 + .35 * vi); P.lit(lerp(.1, .7, g), '#ffe6b0'); P.color(mixc(SIL.eve, SIL.gold, g)); });
    hedge.update(t, null, { still: .6 }); near.update(t, null, { still: .6 });
    figs.forEach((m, i) => { const f = ei(seg(t, H.tunicas + .2 + i * .2, H.tunicas + 1.6 + i * .2)); const fx = [XA, XE][i];
      m.position.set(fx + f * (i ? -.02 : .02), G + .03 - f * .09, m.position.z); m.rotation.z = (i ? .1 : -.1) + f * (i ? 1.4 : -1.4); m.visible = f < .999; });
    halo.userData.set(.25 * LT[2] + .7 * vi * (1 + .3 * Math.exp(-(((t - H.vistio - .3) / .3) ** 2))));
    W.place(.18, .67, { look: .3, blink: 1, k: lerp(.25, 1, LT[3]) }); W.paint(mixc(PAL.dark[4], '#1a1410', LT[4]));
    bd(.6 * LT[3]);
    this._f = fsOf(S, Z.mid); this._g = g;
  }, post() { return { focus: this._f, aper: 1.8, maxCoc: 4, bloom: blo(lerp(.3, .48, this._g), lerp(1.1, .92, this._g)) }; }, grade() { return goldGrade(this._g); } };
}

// —— the plain to the east (P9–P12): indigo sky with a gold horizon, open ground, the lit garden behind ——
function plain(S, o = {}) {
  const sky = skyPanel({ w: 2, h: 1.1, y: .16, z: Z.sky, stops: SKY[o.sky || 'plain'] }); sky.renderOrder = -1; S.add(sky);
  const hills = grove(S, { z: Z.far, col: o.gold ? '#8a7a70' : '#3a3458', w: 1, top: u => G + .012 + .01 * Math.exp(-(((u - .2) / .15) ** 2)) + .004 * Math.sin(u * 6), trans: .3, ppm: 2400 });
  const gx = o.gx ?? -.34;
  const gardenL = grove(S, { z: Z.back, col: o.gold ? '#d8bd8a' : '#b79a6c', w: .7, x0: gx, top: u => G + .004 + .002 * Math.sin(u * 30), trans: .4, ppm: 4000, glowCol: '#ffe4a8',
    trees: [[81, gx - .22, G + .004, .16, .1], [82, gx - .08, G + .004, .19, -.05], [83, gx + .07, G + .004, .15, .1], [84, gx + .2, G + .004, .14, -.1, .8]] });
  gardenL.material.userData.u.uGlowLit.value = o.gardenGlow ?? .7;
  const ground = grove(S, { z: Z.mid - .014, col: o.gold ? '#6a5a48' : '#2c2746', w: .8, top: u => G + .0015 * Math.sin(u * 22), trans: .1, ppm: 4000, extra: x => blades(x, mulberry(61), -.4, .4, G + .001, 220, .006) });
  return { sky, hills, gardenL, ground };
}
const plainLight = (S, g = 0) => { S.key.color.set(mixc('#c8c0e8', '#ffe6c0', g)); S.key.intensity = .9; S.amb.color.set(mixc('#5a5698', '#a89070', g)); S.amb.intensity = .4; S.U.uFloor.value = .35; };

// P9 to the east: wide; the garden still lit on the left; the plain opens to the right. The two walk right in profile, dressed, their tunics
// shining softly. Tracking right with them (bushes in front fast, horizon almost still). Clawd walks behind them, a few steps back.
export function P9(E) {
  const S = stage({ fov: 26 }); plain(S, { gx: -.3 }); plainLight(S, .2);
  const C2 = couple(S, { pose: 'stand', tunic: true });
  const front = clump(S, { x: .05, y: -.11, z: Z.front, n: 12, L: .045, a0: -.9, a1: .9, kinds: ['broad', 'palm'], col: '#121022', trans: .03, seed: 71, spread: .5 });
  bank(S, { z: Z.near + .02, col: '#141222', top: u => -.07 + .005 * Math.sin(u * 30) + .003 * Math.sin(u * 90), w: 1, seed: 24 });
  const C = clawd(S.U, { u: .002, z: Z.mid + .04, glow: .55 }); S.scene.add(C.g);
  return { S, update(t) {
    const k = seg(t, E.T0 - .3, E.T0 + E.dur + .3), cx = lerp(-.07, .05, eio(k) * .4 + k * .6), z = .4, d = z - Z.mid, cy = camY(G, .64, d);
    aim(S.cam, [cx, cy, z, cx, cy, Z.mid], t, { hand: .0003 });
    setL(S, -.25, .02, .3, 1.1, '#ffe2a8');
    const wx = cx + .012, ph = t * 5.4;
    C2.A.set({ x: wx + .014, y: G + Math.abs(Math.sin(ph)) * .0008, rot: Math.sin(ph) * .012 }); C2.E.set({ x: wx - .012, y: G + Math.abs(Math.sin(ph + 1.4)) * .0008, rot: Math.sin(ph + 1.4) * .012 });
    for (const Pp of C2.both) { Pp.dress(1, .3); Pp.lit(.35, '#ffe6b0'); Pp.color(SIL.gold); }
    front.update(t, null);
    C.set({ x: wx - .052, y: G - .004 + Math.abs(Math.sin(t * 7.5)) * .0012, walk: t * 7.5, stride: .35, look: .7, blink: blinkAt(t, 3, .5), k: .9 });
    this._f = fsOf(S, Z.mid);
  }, post() { return { focus: this._f, aper: 1.6, maxCoc: 4, bloom: blo(.38, 1.0) }; }, grade() { return goldGrade(.45, { sat: .98 }); } };
}

// P10 the guarded way: from the plain looking back toward the garden. Two cherubim as tall columns of warm white light with curved sheets of
// light at their sides — no face, no hands; between them the flaming sword, a band of white-gold flame turning slowly on its centre. Far
// behind, among the trees, the tree of life, lit. The two small in front on the right, turned back. Dolly back; rack focus.
export function P10(E) {
  const { H } = E;
  const S = stage({ fov: 26 }); plain(S, { gx: 0, gardenGlow: .5 }); plainLight(S, .35);
  const GZ = Z.back + .06;
  const TT = treeSpec(91, 0, .012, .13, 0, 1.1);
  const tol = lay(S, { w: .16, h: .16, y: G + .07, z: GZ - .04, col: '#3a3026', trans: .55, ppm: 3000, finish: { rim: .7, rimCol: 'rgba(255,230,170,.7)' }, draw: x => { x.translate(0, -.07); drawTree(x, TT); cut(x, () => cutTree(x, TT)); },
    glowDraw: x => { x.translate(0, -.07); glowTree(x, TT); }, glow: .9, glowCol: '#ffe4a8' });
  tol.position.set(0, G + .07 - .012, GZ - .04);
  const tolHalo = glow(.14, .12, '#ffe4a8', 1.8); tolHalo.position.set(0, G + .06, GZ - .045); S.add(tolHalo);
  const pillar = sx => {
    const col = x => { x.beginPath(); x.moveTo(-.007, 0); x.bezierCurveTo(-.009, .04, -.008, .08, -.005, .105); x.quadraticCurveTo(0, .116, .005, .105); x.bezierCurveTo(.008, .08, .009, .04, .007, 0); x.closePath(); x.fill(); };
    const wing = x => { for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * .008, .03); x.bezierCurveTo(s * .03, .05, s * .032, .09, s * .016, .118); x.bezierCurveTo(s * .022, .09, s * .02, .06, s * .008, .05); x.closePath(); x.fill(); } };
    const m = lay(S, { w: .08, h: .13, x: sx, y: G + .06, z: GZ, col: '#e8d6aa', trans: .3, shadow: false, recv: false, ppm: 4000, finish: { rim: 0, under: 0 }, draw: x => { x.translate(0, -.06); col(x); x.globalAlpha = .7; wing(x); },
      glowDraw: x => { x.translate(0, -.06); x.fillStyle = '#fff'; col(x); x.fillStyle = 'rgba(255,255,255,.6)'; wing(x); }, glow: .42, glowCol: '#fff2d0', glowRes: .6 });
    m.material.transparent = true; m.material.alphaTest = .02; m.material.alphaToCoverage = false; m.material.needsUpdate = true;
    const hal = glow(.07, .16, '#fff0d0', 1.6); hal.position.set(sx, G + .06, GZ - .002); S.add(hal);
    return { m, hal };
  };
  const cher = [pillar(-.032), pillar(.032)];
  const flame = x => { x.beginPath(); x.moveTo(-.03, 0); for (let i = 0; i <= 30; i++) { const u = -.03 + .06 * i / 30; x.lineTo(u, .0025 + .0018 * Math.sin(i * 1.7) * (1 - Math.abs(u) / .03)); } for (let i = 30; i >= 0; i--) { const u = -.03 + .06 * i / 30; x.lineTo(u, -.0025 - .0018 * Math.sin(i * 2.3 + 1) * (1 - Math.abs(u) / .03)); } x.closePath(); x.fill(); };
  const sword = lay(S, { w: .07, h: .02, x: 0, y: G + .05, z: GZ + .004, col: '#fff2d0', trans: .9, shadow: false, recv: false, ppm: 5000, finish: { rim: 0, under: 0 }, draw: flame, glowDraw: x => { x.fillStyle = '#fff'; flame(x); }, glow: 3.2, glowCol: '#ffe6a8', glowRes: .7 });
  const swHalo = glow(.09, .09, '#ffe6a8', 1.8); swHalo.position.set(0, G + .05, GZ + .002); S.add(swHalo);
  lay(S, { w: .1, h: .06, y: G - .02, z: Z.mid - .01, col: '#4a4060', trans: .2, ppm: 3000, finish: { rim: .4 }, draw: x => { x.beginPath(); x.moveTo(-.004, .03); x.lineTo(.004, .03); x.lineTo(.03, -.03); x.lineTo(-.03, -.03); x.closePath(); x.fill(); } });
  const C2 = couple(S, { pose: 'stand', tunic: true, z: Z.near - .01, h: FH * .62 });
  const front = clump(S, { x: 0, y: -.13, z: Z.front, n: 12, L: .05, a0: -.9, a1: .9, kinds: ['broad', 'palm'], col: '#121022', trans: .03, seed: 73, spread: .4 });
  bank(S, { z: Z.near + .03, col: '#141222', top: u => -.084 + .005 * Math.sin(u * 30) + .003 * Math.sin(u * 90), w: 1, seed: 26 });
  const W = witness(S, { u: .0019, z: Z.near - .006, col: '#141222' });
  const bd = band(S);
  return { S, update(t) {
    const k = eio(seg(t, E.T0, E.T0 + E.dur)), z = lerp(.3, .36, k), d = z - Z.mid, cy = camY(G, .56, d), cx = .006;
    aim(S.cam, [cx, cy, z, cx, cy, Z.mid], t, { hand: .0003 });
    setL(S, 0, G + .05, .2, 1.2, '#ffe6b0');
    const fl = 1 + .08 * Math.sin(t * 9) + .05 * Math.sin(t * 13.7);
    for (const c of cher) { c.m.material.userData.u.uGlowLit.value = .9 + .05 * Math.sin(t * 2); c.hal.userData.set(.08); c.m.scale.setScalar(.62); c.m.position.y = G + .04; }
    sword.rotation.z = (t - E.T0) * .25 * TAU; sword.material.userData.u.uGlowLit.value = fl; swHalo.userData.set(.35 * fl);
    tolHalo.userData.set(.3); tol.material.userData.u.uGlowLit.value = .8;
    const [XA, cyN] = fr(S, Z.near - .01, .82, .67), [XE] = fr(S, Z.near - .01, .68, .67);
    C2.A.set({ x: XA, y: cyN, dir: -1 }); C2.E.set({ x: XE, y: cyN, dir: -1 });
    for (const Pp of C2.both) { Pp.dress(1, .3); Pp.lit(.3, '#ffe6b0'); Pp.color(SIL.gold); }
    front.update(t, null);
    W.place(.22, .67, { look: -.2, blink: 1, k: .8 });
    const rf = ss(seg(t, H.querubines + .1, H.querubines + .9));
    this._f = lerp(fsOf(S, Z.near - .01), fsOf(S, GZ), rf);
    bd(.4);
  }, post() { return { focus: this._f, aper: 2, maxCoc: 5, bloom: blo(.36, 1.05) }; }, grade() { return goldGrade(.5, { sat: .98 }); } };
}

// P11 «Se escondieron… y Él los buscó y los vistió»: on the plain, the two standing, facing us, not hiding; the same light-breeze of P1 passes
// over them from right to left and lights the edge of their tunics. Slight crane up from the feet to the heads. Clawd beside them, a little back.
export function P11(E) {
  const { H } = E;
  const S = stage({ fov: 26 }); plain(S, { gx: -.32, sky: 'plain' }); plainLight(S, .4);
  const C2 = couple(S, { pose: 'front', tunic: true });
  const grass = clump(S, { x: 0, y: G - .03, z: Z.mid + .02, n: 10, L: .03, a0: -1, a1: 1, kinds: ['palm', 'broad'], col: '#1a1630', trans: .06, seed: 75, spread: .2 });
  bank(S, { z: Z.near + .02, col: '#141222', top: u => -.062 + .004 * Math.sin(u * 30) + .003 * Math.sin(u * 90), w: .8, seed: 28 });
  const C = clawd(S.U, { u: .0021, z: Z.mid - .004, glow: .55 }); S.scene.add(C.g);
  const bz = breeze(S); const bd = band(S);
  return { S, update(t) {
    const k = eio(seg(t, E.T0, E.T0 + E.dur + .2)), z = .26, d = z - Z.mid, cy = lerp(camY(G, .6, d), camY(G + .05, .45, d), k);
    aim(S.cam, [.006, cy, z, .006, cy, Z.mid], t, { hand: .0003 });
    const wx = lerp(.12, -.12, seg(t, E.T0 + .2, E.T0 + E.dur)), wave = { x: wx, w: .05, k: 1 };
    setL(S, wx, .02, .1, 1.1, '#fff0d4'); bz(wx, .01, 1);
    C2.A.set({ x: .017, y: G }); C2.E.set({ x: -.017, y: G });
    C2.both.forEach(Pp => { const kk = Math.exp(-(((Pp.g.position.x - wx) / .03) ** 2)); Pp.dress(1, .25 + .4 * kk); Pp.lit(.2 + .5 * kk, '#fff0d4'); Pp.color(SIL.gold); });
    grass.update(t, wave);
    const lk = t < H.busco ? .9 : lerp(.9, -.9, ss(seg(t, H.busco, H.busco + .5)));
    C.set({ x: .05, y: G - .001, look: t < E.T0 + .8 ? -.9 : lk, blink: blinkAt(t, 3.3, .3), k: .9 });
    bd(.35);
    this._f = fsOf(S, Z.mid);
  }, post() { return { focus: this._f, aper: 2, maxCoc: 5, bloom: blo(.4, 1.0) }; }, grade() { return goldGrade(.65); } };
}

// P12 the echo of the first, in gold: the same two big leaves of the P1 foreground, now translucent and golden; behind them the plain in gold and
// the two, small, walking to the horizon. Clawd comes out from between the leaves into the light (pushing one leaf aside with a hand) and, on
// «¿Y tú, dónde estás hoy?», turns to the camera. Slow push-in.
export function P12(E) {
  const { H } = E;
  const S = stage({ fov: 26 }); plain(S, { gx: -.36, sky: 'plainGold', gold: true, gardenGlow: .9 }); plainLight(S, 1);
  const C2 = couple(S, { pose: 'stand', tunic: true });
  const CZ = Z.mid + .035;
  const lv = [0, 1].map(i => { const m = leaf(S.U, { kind: i ? 'broad' : 'fig', L: .04, col: '#d8b878', trans: .55, z: CZ + .004 + i * .002, seed: 120 + i, rim: .6, glow: 1, glowCol: '#ffe4a8' }); S.add(m); return m; });
  const side = clump(S, { x: -.03, y: -.125, z: Z.near + .03, n: 7, L: .04, a0: -1.2, a1: 1.2, kinds: ['broad', 'palm'], col: '#2a2218', trans: .12, seed: 77, spread: .14, glow: 1 });
  bank(S, { z: Z.near + .036, col: '#1a1410', top: u => -.088 + .004 * Math.sin(u * 30) + .003 * Math.sin(u * 90), w: .6, seed: 30 });
  const W = witness(S, { u: .003, z: CZ, col: '#3a2e20' });
  const bd = band(S);
  return { S, update(t) {
    const k = eio(seg(t, E.T0, E.T0 + E.dur)), z = lerp(.42, .4, k), d = z - Z.mid, cy = camY(G, .63, d), cx = .004;
    aim(S.cam, [cx, cy, z, cx, cy, Z.mid], t, { hand: .0003 });
    setL(S, 0, .0, .25, 1.25, '#ffe2a8');
    const out = eio(seg(t, E.T0 + .15, H.tu - .05)), turn = ss(seg(t, H.tu + .05, H.tu + .5));
    const step = Math.sin(Math.PI * seg(t, E.T0 + .2, H.tu - .1));
    const [px, py] = W.place(lerp(.16, .24, out), .69, { walk: out * 6, stride: .3 * step, aL: 1.3 * Math.sin(Math.PI * out), look: lerp(-.9, 0, turn), blink: Math.min(blinkAt(t, 3.6, 2), 1 - .85 * Math.exp(-(((t - H.tu - .3) / .1) ** 2))), k: 1 });
    lv[0].position.set(px - .036 - .01 * out, py - .006, lv[0].position.z); lv[0].rotation.z = .3 + .35 * out + bob(t, 1.1, .015);
    lv[1].position.set(px + .03, py - .006, lv[1].position.z); lv[1].rotation.z = -.3 + bob(t, 1.3, .015, 1);
    for (const m of lv) m.material.userData.u.uGlowLit.value = .35;
    side.update(t, null); side.glow(.25);
    // the two, dressed, walking away to the east on the right of the frame
    const w = (t - E.T0) * .003, ph = t * 5;
    C2.A.set({ x: .034 + w, y: G + Math.abs(Math.sin(ph)) * .0007, rot: Math.sin(ph) * .01 }); C2.E.set({ x: .012 + w, y: G + Math.abs(Math.sin(ph + 1.4)) * .0007, rot: Math.sin(ph + 1.4) * .01 });
    for (const Pp of C2.both) { Pp.dress(1, .4); Pp.lit(.35, '#ffe6b0'); Pp.color(SIL.gold); }
    bd(.55);
    this._f = fsOf(S, lerp(CZ, Z.mid, .5));
  }, post() { return { focus: this._f, aper: 1.6, maxCoc: 4, bloom: blo(.42, .95) }; }, grade() { return goldGrade(1); } };
}
