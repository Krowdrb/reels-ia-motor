// The twelve shots of «Zaqueo y el sicómoro» (Lucas 19:1–10). Each: { S, update(t), post(), grade() }; t in film seconds.
// A sycamore at the edge of a street of Jericó, in paper layers: the grey dusk of a crowded street → near black in the silences → gold from
// the call, and once the gold is lit it never goes out. God is never drawn. Jesús, Zaqueo and the crowd are serene silhouettes with no
// face. The signature: on the name «Zaqueo» the leaf sheets of the crown part one by one from the bottom up, along Jesús' look, and the low
// sun crosses the stack until it reaches the branch. Clawd is the only clay-coloured thing: a witness on his own branch who never helps,
// never touches, never speaks to anyone.
import * as THREE from 'three';
import { skyPanel, text } from './paper.js';
import { stage, aim } from './stage.js';
import { mulberry, seg, ss, eio, lerp, clamp, back, TAU } from './lib.js';
import { mk, cut, tint, clawd, human, waveFill, jarDraw, FIG } from './actors.js';

const blo = (s = .34, th = 1.1) => ({ strength: s, radius: .6, threshold: th });
const lay = (S, o) => S.add(mk(S.U, o));
const col3 = c => new THREE.Color(c);
export const mixc = (a, b, p) => '#' + col3(a).lerp(col3(b), clamp(p)).getHexString();
const setL = (S, x, y, r, lit, c) => { S.U.uLight.value.x = x; S.U.uLight.value.y = y; S.U.uLightR.value = r; S.U.uLit.value = lit; if (c) S.U.uLightCol.value.set(c); };
const fsOf = (S, z) => S.cam.position.z - z;
const blinkAt = (t, per = 3.6, ph = 0) => 1 - .9 * Math.max(0, 1 - Math.abs(((t + ph) % per) - .1) / .1);
const env = (t, a, b, fi = .15, fo = .2) => Math.min(ss(seg(t, a, a + fi)), 1 - ss(seg(t, b - fo, b)));
const camY = (gy, f, d) => gy - (.5 - f) * .4617 * d;   // level camera: world height gy at fraction f of the frame from the top
const glowK = (m, k) => { m.material.userData.u.uGlowLit.value = k; };
const beam = (S, x, y, k, ang = Math.PI / 2, w = .03, fall = .5) => { S.U.uBeamO.value.set(x, y, k); S.U.uBeamD.value.set(ang, w, fall); };
const ei3 = t => { t = clamp(t); return t * t * (2.2 - 1.2 * t); };

// —— the world ——
export const G = -.1, YB = .0025, TX = -.03, JX = -.002, ZX = -.008, CX0 = .028;   // street line, top of the main branch, trunk x, Jesús' stop, Zaqueo and Clawd on the branch
export const Z = { sky: -.22, city: -.17, far: -.15, leafFar: -.132, leafMid: -.122, row3: -.113, row2: -.105, row1: -.098, jesus: -.0935, tree: -.091, branch: -.0895,
  light: -.0892, zaq: -.088, wit: -.0845, band: -.079, near: -.072, front: -.058 };
export const PAL = {
  dusk: { sky: [[0, '#55565c'], [.4, '#76777d'], [.7, '#8d8f97'], [1, '#7a7b82']], city: '#5a5a62', far: '#44454c', leafFar: '#4d4c46', leafMid: '#3a3934', band: ['#2f2e2a', '#2d2c28', '#2b2a27', '#2a2926', '#292825', '#272623'],
    trunk: '#1d1c1f', rows: ['#3a3a41', '#46464d', '#53535a'], ground: '#34343a', near: '#18181c', front: '#0c0c10', sil: '#0e0e12' },
  morn: { sky: [[0, '#a9acb3'], [.45, '#c6c8cd'], [.75, '#cfd1d6'], [1, '#bfc1c7']], city: '#9ea1a8', far: '#868990', leafFar: '#7f807d', leafMid: '#6a6b69', band: ['#585956', '#555653', '#525350', '#4f504e', '#4c4d4b', '#4a4b49'],
    trunk: '#3a3a3e', rows: ['#45464c', '#55565c', '#66676d'], ground: '#5a5b61', near: '#3b3c41', front: '#1c1d21', sil: '#24252a' },
  dark: { sky: [[0, '#0e0e11'], [.5, '#1e1f24'], [.8, '#24252a'], [1, '#18191d']], city: '#1e1f24', far: '#17181c', leafFar: '#1b1b1d', leafMid: '#151517', band: ['#121317', '#111215', '#101114', '#0f1013', '#0e0f12', '#0d0e11'],
    trunk: '#0c0c0f', rows: ['#121317', '#16171b', '#1b1c20'], ground: '#121317', near: '#0b0b0e', front: '#08080b', sil: '#060608' },
  gold: { sky: [[0, '#8a7350'], [.35, '#c9ab76'], [.6, '#f1dca6'], [.8, '#fff1c4'], [1, '#e8c27a']], city: '#7c6a4e', far: '#5e4f3a', leafFar: '#e8c27a', leafMid: '#c9a46a', band: ['#f1dca6', '#e6cc95', '#dbbd86', '#cfae79', '#c3a06e', '#b79a6c'],
    trunk: '#2a2219', rows: ['#2c2318', '#3a2f20', '#4a3c29'], ground: '#3e3428', near: '#262019', front: '#141218', sil: '#1a140e' },
};
// blend two palettes (strings and the band / rows lists; the sky stops stay those of A)
const blendPal = (A, B, k) => { const o = {}; for (const key in A) o[key] = Array.isArray(A[key]) ? (typeof A[key][0] === 'string' ? A[key].map((c, i) => mixc(c, B[key][i], k)) : A[key]) : mixc(A[key], B[key], k); return o; };
const DIM = blendPal(PAL.dusk, PAL.dark, .45);   // NB the sky keeps its gain from the shot   // the end of P5 (silence 1), where P6 starts
const LIGHT = {
  dusk: { light: [0, .04, -.15], lightR: .26, lightCol: '#e8e2d6', key: 1.1, keyCol: '#ebe6de', amb: .34, ambCol: '#a09d98', floor: .45 },
  morn: { light: [.02, .08, -.15], lightR: .3, lightCol: '#f1efe8', key: 1.35, keyCol: '#f3f1ea', amb: .46, ambCol: '#b4b6bc', floor: .55 },
  dark: { light: [0, .02, -.15], lightR: .2, lightCol: '#a09c96', key: .55, keyCol: '#aaa6a0', amb: .13, ambCol: '#605e5a', floor: .2 },
  gold: { light: [0, .02, -.15], lightR: .3, lightCol: '#ffe2a8', key: 1.45, keyCol: '#ffe6bc', amb: .4, ambCol: '#c8a87c', floor: .5 },
  room: { light: [0, -.01, -.15], lightR: .16, lightCol: '#ffe0a8', key: .9, keyCol: '#ffe2b8', amb: .22, ambCol: '#8a7660', floor: .25 },
};
const greyGrade = (o = {}) => ({ vig: .45, sat: .8, contrast: .12, lift: [.006, .004, .002], gain: [1.03, 1.0, .96], ...o });
const goldGrade = (o = {}) => ({ vig: .38, sat: 1.02, contrast: .1, lift: [.01, .006, 0], gain: [1.04, 1, .93], ...o });

// a ground sheet whose top line is a gentle wave at world height `base`; fills everything below down to y = -.42
function ground(S, { z, col, base, amp = .003, len = .2, ph = 0, trans = .05, w = 1.4, x0 = 0, rim = .45, peak = 1.2 }) {
  const yt = base + amp * 2 + .01, yb = -.42, cy = (yt + yb) / 2;
  return lay(S, { w, h: yt - yb, x: x0, y: cy, z, col, trans, ppm: 1700, finish: { rim, rimPx: 3, under: .2 }, draw: x => { x.translate(0, -cy); waveFill(x, { x0: -w / 2, x1: w / 2, base, amp, len, ph, peak }); } });
}
// a tapering limb along a quadratic curve (world coordinates)
function limb(x, a, c, b, w0, w1, n = 24) {
  x.lineCap = 'round';
  const q = s => [(1 - s) ** 2 * a[0] + 2 * s * (1 - s) * c[0] + s * s * b[0], (1 - s) ** 2 * a[1] + 2 * s * (1 - s) * c[1] + s * s * b[1]];
  for (let i = 0; i < n; i++) { const p0 = q(i / n), p1 = q((i + 1) / n); x.lineWidth = lerp(w0, w1, (i + .5) / n); x.beginPath(); x.moveTo(...p0); x.lineTo(...p1); x.stroke(); }
}
// Jericó far away: flat-roofed houses with small dark windows, an optional city gate
function city(S, { z, col, base, x0 = -.4, x1 = .4, seed = 3, hmin = .012, hmax = .04, gate = null, trans = .25 }) {
  const R = mulberry(seed), boxes = []; let u = x0; while (u < x1) { const w = .018 + R() * .03; boxes.push([u, w, hmin + R() * (hmax - hmin), R(), R(), R(), R()]); u += w * (.8 + R() * .3); }
  const top = base + Math.max(hmax, gate ? gate.h : 0) + .04, cy = (top + base - .1) / 2;
  return lay(S, { w: x1 - x0 + .06, h: top - base + .1, x: (x0 + x1) / 2, y: cy, z, col, trans, ppm: 2200, finish: { rim: .4, rimPx: 3, under: .2 }, draw: x => {
    x.translate(-(x0 + x1) / 2, -cy); x.fillRect(x0 - .03, base - .1, x1 - x0 + .06, .1);
    for (const [a, w, h, r1] of boxes) { x.fillRect(a, base, w, h); if (r1 < .4) x.fillRect(a + w * .15, base + h, w * .25, .004); }
    if (gate) { x.fillRect(gate.x - .03, base, .06, gate.h); x.fillRect(gate.x - .034, base + gate.h, .014, .008); x.fillRect(gate.x + .02, base + gate.h, .014, .008); }
    cut(x, () => {
      for (const [a, w, h, , r2, r3, r4] of boxes) { if (r2 < .55) x.fillRect(a + w * .2, base + h * (.45 + r4 * .3), .0026, .0036); if (r3 < .55) x.fillRect(a + w * .65, base + h * (.45 + r4 * .3), .0026, .0036); }
      if (gate) { x.beginPath(); x.moveTo(gate.x - .011, base - .001); x.lineTo(gate.x - .011, base + gate.h * .5); x.arc(gate.x, base + gate.h * .5, .011, Math.PI, 0, true); x.lineTo(gate.x + .011, base - .001); x.closePath(); x.fill(); }
    });
  } });
}
// a leaf mass: union of round sycamore leaves around the given centres; small holes cut like lace
function leafMass(x, R, pts, rr = [.006, .011], holes = .06) {
  for (const [cx, cy, s] of pts) {
    for (let k = 0; k < 9; k++) { const a = R() * TAU, d = R() * s, r = rr[0] + R() * (rr[1] - rr[0]); x.beginPath(); x.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d * .8, r, r * .82, R() * 3, 0, TAU); x.fill(); }
  }
  cut(x, () => { for (const [cx, cy, s] of pts) if (R() < holes * 10) { x.beginPath(); x.ellipse(cx + (R() - .5) * s, cy + (R() - .5) * s, .0016, .001, R() * 3, 0, TAU); x.fill(); } });
}
// one band of the crown in two halves meeting at cx, so it can part; i = 0 is the lowest
function leafBand(S, { i, cx, yc, hh = .03, z, col, trans }) {
  const W = .3;
  const half = s => {
    const R = mulberry(71 + i * 17 + (s > 0 ? 7 : 0));
    const inner = -s * (W / 2), outer = s * (W / 2 + .02), lo = Math.min(inner, outer), hi = Math.max(inner, outer);
    return lay(S, { w: W + .06, h: hh + .03, x: cx + s * W / 2, y: yc, z: z + (s > 0 ? .0006 : 0), col, trans, ppm: 2600, shadow: false, finish: { rim: .55, rimPx: 4, under: .3 }, draw: x => {
      x.fillRect(lo + (s < 0 ? 0 : .006), -hh * .28, hi - lo - .006, hh * .56);
      const pts = []; for (let u = lo + .004; u <= hi; u += .009) pts.push([u, (R() - .5) * hh * .45, hh * .32]);
      for (let v = -hh * .35; v <= hh * .35; v += .008) pts.push([inner + s * .004, v, .006]);
      leafMass(x, R, pts, [.0055, .0095], .05);
      x.globalCompositeOperation = 'destination-out'; x.globalAlpha = .35;   // fig clusters stuck to the twigs: read as thinner paper spots
      for (let k = 0; k < 6; k++) { const u = lerp(inner + s * .02, outer - s * .04, R()), v = (R() - .5) * hh * .4; for (let j = 0; j < 4; j++) { x.beginPath(); x.arc(u + (j % 2) * .0028, v + Math.floor(j / 2) * .0026, .0012, 0, TAU); x.fill(); } }
      x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
    } });
  };
  const L = half(-1), R_ = half(1);
  const B = { L, R: R_, cx, yc, z };
  B.open = (kl, kr = kl, lift = 0, rot = 0) => { L.position.x = cx - W / 2 - kl; R_.position.x = cx + W / 2 + kr; L.position.y = R_.position.y = yc + lift; L.rotation.z = rot; R_.rotation.z = -rot; };
  B.tint = c => { tint(L, c); tint(R_, c); };
  return B;
}
// crowd rows: each row one sheet of robed figures (front view: they read as backs too); gap = [x, half-width] left empty
function crowdRow(S, { n, x0, x1, y = G, h, z, col, seed = 3, gap = null, ppm = 3400 }) {
  const R = mulberry(seed), fig = [];
  for (let i = 0; i < n; i++) { const u = x0 + (x1 - x0) * (i + .5 + (R() - .5) * .5) / n, hh = h * (.9 + R() * .18), v = R(); if (gap && Math.abs(u - gap[0]) < gap[1]) continue; fig.push([u, hh, v]); }
  const w = x1 - x0 + h, cx = (x0 + x1) / 2, hgt = h * 1.4, cy = y + hgt / 2 - h * .05;
  return lay(S, { w, h: hgt, x: cx, y: cy, z, col, trans: .18, ppm, finish: { rim: .5, rimPx: 3, under: .25 }, draw: x => { x.translate(-cx, -cy); for (const [u, hh, v] of fig) { x.save(); x.translate(u, y); x.scale(hh, hh); FIG.robe(x, v); x.restore(); } } });
}
// single robed figures (so heads can turn: the whole figure leans a little, out of step); origin at the feet
function crowdFigs(S, { n, x0, x1, y = G, h, z, col, seed = 5, skip = [] }) {
  const R = mulberry(seed), out = [];
  for (let i = 0; i < n; i++) {
    const u = x0 + (x1 - x0) * (i + .5 + (R() - .5) * .3) / n, hh = h * (.92 + R() * .14), v = R(), ph = R() * 6, dir = R() < .5 ? -1 : 1;
    if (skip.some(([a, b]) => u > a && u < b)) continue;
    const m = lay(S, { w: hh * .55, h: hh * 1.1, ay: -hh * .55, x: u, y, z: z + i * .00004, col, trans: .06, ppm: 5000, finish: { rim: .55, rimPx: 3, under: .25 }, draw: x => { x.translate(0, -hh * .55); x.scale(hh, hh); FIG.robe(x, v); } });
    m.position.set(u, y, z + i * .00004); out.push({ m, u, ph, dir });
  }
  return out;
}
// how far a crowd row (or the figure walking with it) has travelled: speed v until a, easing to a stop at b
const travel = (t, v, a, b) => { if (t < a) return v * t; if (t < b) { const u = (t - a) / (b - a); return v * (a + (b - a) * (u - u * u * u + u * u * u * u / 2)); } return v * (a + (b - a) * .5); };
const ROWV = [.02, .014, .009];
const rowOff = (H, r, t) => { const a = H.detiene - .3 + r * .15, b = H.detiene + .5 + r * .15; return travel(t, ROWV[r], a, b) - travel(1e3, ROWV[r], a, b); };

// the sycamore of Jericó and its street: sky, the city, far ground, back leaf masses, three rows of crowd, the trunk and its branches,
// the main branch, near ground, the six bands of the crown (in front of the branch), the front strip
export function treeWorld(S, P, o = {}) {
  const W = {};
  W.sky = S.add(skyPanel({ w: 1.6, h: 1.4, y: .15, z: Z.sky, stops: P.sky, ppm: 900 }));
  W.city = city(S, { z: Z.city, col: P.city, base: G + .03, seed: 5, hmax: .05 });
  W.far = ground(S, { z: Z.far, col: P.far, base: G + .03, amp: .002, len: .3, ph: .4, trans: .2 });
  const RL = mulberry(13), far = [], mid = [];
  for (let i = 0; i < 70; i++) { const u = (RL() - .5) * .5, v = RL() * .24; if (v < .035 && Math.abs(u - .01) < .07) continue; far.push([u, v, .02]); }
  for (let i = 0; i < 40; i++) { const u = (RL() - .5) * .5, v = .045 + RL() * .2; if (Math.abs(u - .01) < .05 && v < .09) continue; mid.push([u, v, .018]); }
  W.leafFar = lay(S, { w: .6, h: .34, y: .11, z: Z.leafFar, col: P.leafFar, trans: .55, ppm: 1800, shadow: false, finish: { rim: .4, rimPx: 3, under: .2 }, draw: x => { x.translate(0, -.11); leafMass(x, mulberry(3), far, [.008, .014], .08); } });
  W.leafMid = lay(S, { w: .6, h: .34, y: .13, z: Z.leafMid, col: P.leafMid, trans: .42, ppm: 1800, finish: { rim: .45, rimPx: 3, under: .25 }, draw: x => { x.translate(0, -.13); leafMass(x, mulberry(4), mid, [.007, .012], .06); } });
  W.back = ground(S, { z: Z.row3 - .006, col: P.ground, base: G + .006, amp: .0015, len: .25, ph: 1, trans: .06 });
  W.rows = [
    crowdRow(S, { n: 30, x0: -.36, x1: .3, y: G, h: .047, z: Z.row1, col: P.rows[0], seed: 11, gap: [JX, .016] }),
    crowdRow(S, { n: 34, x0: -.36, x1: .3, y: G + .004, h: .043, z: Z.row2, col: P.rows[1], seed: 12, gap: [JX, .013] }),
    crowdRow(S, { n: 40, x0: -.36, x1: .3, y: G + .008, h: .038, z: Z.row3, col: P.rows[2], seed: 13, ppm: 2800, gap: [JX, .011] }),
  ];
  // trunk (short and thick, opening early into low wide branches) + the upper branch Zaqueo holds; figs on the branches
  W.trunk = lay(S, { w: .32, h: .28, y: .02, z: Z.tree, col: P.trunk, trans: .05, ppm: 3200, finish: { rim: .55, rimPx: 4, under: .3 }, draw: x => {
    x.translate(0, -.02); x.strokeStyle = PAPERS;
    limb(x, [TX, G - .04], [TX - .006, -.04], [TX + .002, -.004], .034, .022);
    x.beginPath(); x.moveTo(TX - .03, G - .03); x.quadraticCurveTo(TX - .02, G - .004, TX - .012, G + .012); x.lineTo(TX + .012, G + .012); x.quadraticCurveTo(TX + .02, G - .004, TX + .032, G - .03); x.closePath(); x.fill();
    limb(x, [TX - .004, -.01], [-.075, .012], [-.13, .065], .015, .005);
    limb(x, [TX + .002, -.006], [TX - .008, .05], [TX + .022, .115], .015, .005);
    limb(x, [TX + .004, .03], [.0, .06], [.085, .07], .008, .003);
    limb(x, [-.07, .03], [-.08, .07], [-.06, .1], .006, .002); limb(x, [.04, .055], [.06, .08], [.05, .11], .005, .002);
    const R = mulberry(8); for (const [u, v] of [[-.09, .035], [-.05, .02], [TX - .004, .06], [.03, .053], [.06, .058], [TX + .014, .09]]) for (let j = 0; j < 4; j++) { x.beginPath(); x.arc(u + (R() - .5) * .006, v - .003 - R() * .004, .0019, 0, TAU); x.fill(); }
  } });
  W.branch = lay(S, { w: .16, h: .04, y: 0, z: Z.branch, col: P.trunk, trans: .05, ppm: 4200, finish: { rim: .65, rimPx: 4, under: .35 }, draw: x => {
    x.strokeStyle = PAPERS; limb(x, [TX + .004, -.006], [.03, .0], [.09, .0], .012, .005);
    const R = mulberry(9); for (const u of [.055, .075]) for (let j = 0; j < 3; j++) { x.beginPath(); x.arc(u + (R() - .5) * .005, -.006 - R() * .003, .0017, 0, TAU); x.fill(); }
  } });
  W.near = ground(S, { z: Z.near, col: P.near, base: G - .014, amp: .002, len: .2, ph: 3, trans: .04 });
  W.bands = []; for (let i = 0; i < 6; i++) W.bands.push(leafBand(S, { i, cx: o.cx ?? -.004, yc: -.018 + i * .0175, z: Z.band + i * .0028, col: P.band[i], trans: .5 - i * .03 }));
  W.front = ground(S, { z: Z.front, col: P.front, base: G - .036, amp: .003, len: .3, ph: .7, trans: .02 });
  W.paint = (Q, R2, k) => {
    const c = a => mixc(Q[a], R2[a], k);
    tint(W.city, c('city')); tint(W.far, c('far')); tint(W.leafFar, c('leafFar')); tint(W.leafMid, c('leafMid')); tint(W.back, c('ground')); tint(W.trunk, c('trunk')); tint(W.branch, c('trunk'));
    W.rows.forEach((m, i) => tint(m, mixc(Q.rows[i], R2.rows[i], k))); tint(W.near, c('near')); tint(W.front, c('front'));
    W.bands.forEach((b, i) => b.tint(mixc(Q.band[i], R2.band[i], k)));
  };
  W.rowsAt = (H, t) => W.rows.forEach((m, r) => { m.position.x = (m.userData.x0 ??= m.position.x) + rowOff(H, r, t); });
  return W;
}
const PAPERS = '#9a9a9a';
// the light corridor: a soft vertical shaft from the bottom up; reach 0..1 = how far up it has come
function corridor(w, h, core = '#fff8e6', edge = '#ffd98a') {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({
    uniforms: { c0: { value: col3(core) }, c1: { value: col3(edge) }, k: { value: 0 }, reach: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vUv; uniform vec3 c0, c1; uniform float k, reach;
      void main(){ float dx = (vUv.x - .5) * 2.; float core = exp(-dx*dx/.03), edge = exp(-dx*dx/.2);
        float front = smoothstep(reach + .001, reach - .08, vUv.y); float ends = smoothstep(0., .12, vUv.y) * smoothstep(1., .85, vUv.y);
        vec3 c = c1 * edge * .7 + c0 * core * 1.3; gl_FragColor = vec4(c * k * front * ends, 1.); }`,
  }));
  m.renderOrder = 9; m.userData.set = (k, reach) => { m.material.uniforms.k.value = k; m.material.uniforms.reach.value = reach; m.visible = k > .002; }; return m;
}
// soft radial glow (light outside the paper)
export function glow(w, h, col = '#ffd79a', pw = 2) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({
    uniforms: { col: { value: col3(col) }, k: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vUv; uniform vec3 col; uniform float k; void main(){ float a = pow(max(0., 1. - length((vUv - .5) * 2.)), ${pw.toFixed(1)}); gl_FragColor = vec4(col * a * k, 1.); }`,
  }));
  m.renderOrder = 10; m.userData.set = (k, c) => { m.material.uniforms.k.value = k; if (c) m.material.uniforms.col.value.set(c); m.visible = k > .002; }; return m;
}
// a darker band at the bottom of the frame, held in front of the camera, so the subtitles read on the bright pictures
export function band(S) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    uniforms: { k: { value: 0 }, col: { value: col3('#0c0a0e') } }, transparent: true, depthWrite: false, depthTest: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 vUv; uniform float k; uniform vec3 col; void main(){ float a = k * (1. - smoothstep(.17, .34, vUv.y)); gl_FragColor = vec4(col, a); }',
  }));
  m.renderOrder = 40; S.scene.add(m);
  const dd = .02, fw = new THREE.Vector3();
  return k => { m.visible = k > .002; m.material.uniforms.k.value = k; S.cam.updateMatrixWorld(); S.cam.getWorldDirection(fw); m.position.copy(S.cam.position).addScaledVector(fw, dd); m.quaternion.copy(S.cam.quaternion); m.scale.set(.26 * dd * 1.1, .4617 * dd * 1.05, 1); };
}
// the paper title (only at the start): a strip of warm paper lit from behind, deckled edges, letters cut through. Held in front of the camera.
function titleStrip(S, T) {
  const W = .15, Hh = .056, R0 = mulberry(77), edge = []; for (let i = 0; i <= 60; i++) edge.push((R0() - .5) * .0018);
  const torn = x => {
    x.beginPath(); x.moveTo(-W / 2 + .001, -Hh / 2 + .001);
    for (let i = 0; i <= 60; i++) x.lineTo(-W / 2 + W * i / 60, -Hh / 2 + .0012 + edge[i]);
    for (let i = 0; i <= 12; i++) x.lineTo(W / 2 - .0012 + edge[(i * 5) % 61] * .7, -Hh / 2 + Hh * i / 12);
    for (let i = 60; i >= 0; i--) x.lineTo(-W / 2 + W * i / 60, Hh / 2 - .0012 - edge[60 - i]);
    for (let i = 12; i >= 0; i--) x.lineTo(-W / 2 + .0012 - edge[(i * 7) % 61] * .7, -Hh / 2 + Hh * i / 12);
    x.closePath(); x.fill();
  };
  const ink = (x, f) => { text(x, 'JERICÓ', 0, .0075, .0158, 'Cinzel', { weight: 800, fill: f }); text(x, 'Lucas 19', 0, -.0145, .0124, 'Playfair', { weight: 'italic 600', fill: f }); };
  const m = lay(S, { w: W, h: Hh + .03, z: -.03, col: '#ece4d0', trans: .35, shadow: false, recv: false, ppm: 7000, finish: { rim: .35, under: .25, grainA: .9 }, draw: x => {
    torn(x); x.fillRect(-W * .34 - .0002, Hh / 2 - .002, .0004, .017); x.fillRect(W * .34 - .0002, Hh / 2 - .002, .0004, .017); ink(x, '#1a1612');
  }, glowDraw: x => { x.fillStyle = '#fff'; torn(x); x.globalCompositeOperation = 'destination-out'; ink(x, '#000'); }, glow: .35, glowCol: '#fff4dc', glowRes: .5 });
  m.material.transparent = true; m.material.alphaTest = .02; m.material.alphaToCoverage = false; m.material.needsUpdate = true;
  const fw = new THREE.Vector3(), up = new THREE.Vector3();
  return t => {
    const reveal = ss(seg(t, T.in, T.in + .6)), op = 1 - ss(seg(t, T.out - .45, T.out));
    const dd = .2; S.cam.updateMatrixWorld(); S.cam.getWorldDirection(fw); up.set(0, 1, 0).applyQuaternion(S.cam.quaternion);
    const ts = dd * .26 * .62 / W * (1 + .03 * reveal);
    m.scale.setScalar(ts); m.quaternion.copy(S.cam.quaternion); m.rotateZ(-.015 + .005 * Math.sin(t * 1.1));
    m.position.copy(S.cam.position).addScaledVector(fw, dd).addScaledVector(up, .4617 * dd * .34);
    m.material.userData.u.uClip.value.set(m.position.x, m.position.y, .1 * reveal * ts, 0); m.material.opacity = op; m.visible = reveal > .002 && op > .003;
  };
}
// Clawd standing on the ground, with a small mound of earth at his feet
function witness(S, P, { u = .0026, z = Z.wit, glow: g = .5 } = {}) {
  const C = clawd(S.U, { u, z, glow: g }); S.scene.add(C.g);
  const mound = lay(S, { w: u * 22, h: u * 4, z: z + .0015, col: P.front, trans: .03, shadow: false, ppm: 6000, finish: { rim: .35 }, draw: x => { x.beginPath(); x.moveTo(-u * 11, -u * 2); x.bezierCurveTo(-u * 7, u * .3, u * 7, u * .3, u * 11, -u * 2); x.closePath(); x.fill(); } });
  return { C, mound, set(o) { C.set(o); const s = o.s ?? 1; mound.position.set(o.x ?? 0, (o.y ?? 0) - u * .9 * s - (o.tuck ?? 0) * 2 * u * s, z + .0015); mound.scale.setScalar(s); } };
}
// Clawd sitting on a surface at height ys (legs hanging in front of it)
export const sitY = (ys, u, s = 1) => ys - 2 * u * s + u * .25;
// Jesús walking with the first row until it stops under the tree (P1–P2)
const jesusX = (H, t) => JX + rowOff(H, 0, t);
export const zaq = (S, P, o = {}) => { const F = human(S.U, { h: .04, z: Z.zaq, col: P.sil, two: true, lace: true, rim: .7, ...o }); S.scene.add(F.g); return F; };
export const jes = (S, P, o = {}) => { const F = human(S.U, { h: .05, z: Z.jesus, col: P.sil, rim: .6, ...o }); S.scene.add(F.g); return F; };
const arm2 = F => F.g.children[2];   // the second (far) arm of a two-armed silhouette

// ———————————————————————————— the shots ————————————————————————————

// P1 the branch: dusk; Clawd already sitting on the branch, legs swinging; Zaqueo climbs up the trunk into frame and stands beside him,
// a hand on the upper branch; below, a river of heads in three rows at three speeds; Jesús walks with them. Title. Slow dolly in.
export function P1(E) {
  const { H } = E, P = PAL.dusk;
  const S = stage(LIGHT.dusk); const Wd = treeWorld(S, P);
  const J = jes(S, P), Zq = zaq(S, P);
  const C = clawd(S.U, { u: .0026, z: Z.wit, glow: .5 }); S.scene.add(C.g);
  const title = titleStrip(S, { in: H.titulo, out: H.titulo_out });
  return { S, update(t) {
    const k = eio(seg(t, 0, E.T0 + E.dur + .3)), z = lerp(.5, .46, k), d = z - Z.tree, cy = camY(YB, .38, d);
    aim(S.cam, [.006, cy, z, .006, cy, Z.tree], t, { hand: .0004 });
    Wd.rowsAt(H, t); Wd.bands.forEach((b, i) => b.open(.05 + i * .004, .07 + i * .004, 0, 0));
    J.set({ x: jesusX(H, t), y: G + Math.abs(Math.sin(t * 6)) * .0008, a: .15 * Math.sin(t * 6) });
    // three pulls up the trunk, then a step onto the branch
    const pulls = [.35, H.trepa - .05, H.rama - .1], cl = pulls.reduce((a, p) => a + eio(seg(t, p, p + .38)) / 3, 0);
    const on = ss(seg(t, H.rama + .35, H.rama + .75)), sw = Math.sin(cl * TAU * 1.5);
    Zq.set({ x: lerp(TX + .019, ZX, on), y: lerp(YB - .05, YB, cl), a: lerp(2.3 + .5 * sw, 2.95, on) });
    arm2(Zq).rotation.z = lerp(2.3 - .5 * sw, 2.0, on);
    const shift = ss(seg(t, H.rama + .2, H.rama + .7));
    C.set({ x: CX0 - .006 + .006 * shift, y: sitY(YB, .0026), walk: t * 2.4, stride: .28, look: lerp(-.85, -.3, ss(seg(t, H.rama + .6, H.rama + 1.2))), blink: blinkAt(t, 3.3, .4), k: .9 });
    setL(S, .01, .05, .26, 1); title(t);
    this._f = fsOf(S, Z.zaq);
  }, post() { return { focus: this._f, aper: 2.4, maxCoc: 5, bloom: blo(.3, 1.1) }; }, grade() { return greyGrade(); } };
}

// P2 «… y Jesús se detiene justo debajo»: tilt down the trunk from the branch to the street; the river of heads slows row by row; Jesús
// stops at the foot of the tree with a little empty space round him. Up top, Zaqueo and Clawd, whose legs stop swinging.
export function P2(E) {
  const { H } = E, P = PAL.dusk;
  const S = stage(LIGHT.dusk); const Wd = treeWorld(S, P);
  const J = jes(S, P), Zq = zaq(S, P);
  const C = clawd(S.U, { u: .0026, z: Z.wit, glow: .5 }); S.scene.add(C.g);
  return { S, update(t) {
    const k = eio(seg(t, E.T0 - .1, H.detiene + .4)), z = lerp(.46, .48, k), d = z - Z.tree, cy = lerp(camY(YB, .38, .46 - Z.tree), camY(G, .71, d), k);
    aim(S.cam, [.006, cy, z, .006, cy, Z.tree], t, { hand: .0004 });
    Wd.rowsAt(H, t); Wd.bands.forEach((b, i) => b.open(.05 + i * .004, .07 + i * .004, 0, 0));
    const st = ss(seg(t, H.detiene - .3, H.detiene + .4));
    J.set({ x: jesusX(H, t), y: G + Math.abs(Math.sin(t * 6)) * .0008 * (1 - st), a: .15 * Math.sin(t * 6) * (1 - st) });
    Zq.set({ x: ZX, y: YB, a: 2.95 }); arm2(Zq).rotation.z = 2.0;
    const sw = 1 - ss(seg(t, H.detiene - .2, H.detiene + .3));
    C.set({ x: CX0, y: sitY(YB, .0026), walk: t * 2.4, stride: .28 * sw, look: -.3, blink: blinkAt(t, 3.3, .4), k: .9 });
    setL(S, .0, lerp(.05, -.03, k), .26, 1);
    this._f = fsOf(S, lerp(Z.zaq, Z.jesus, k));
  }, post() { return { focus: this._f, aper: 2.4, maxCoc: 5, bloom: blo(.3, 1.1) }; }, grade() { return greyGrade(); } };
}

// P3 memory (colder, paler): the toll table by the city gate, scales and coins, Zaqueo behind it (the cut border of his tunic); lateral
// travel to the wall of backs, taller than him; on «la multitud lo tapa» he rises on tiptoe and sees nothing. Clawd beside him, as short,
// stretches up too, then glances at the camera.
export function P3(E) {
  const { H } = E, P = PAL.morn;
  const S = stage(LIGHT.morn);
  S.add(skyPanel({ w: 1.6, h: 1.4, y: .15, z: Z.sky, stops: P.sky, ppm: 900 }));
  city(S, { z: Z.city, col: P.city, base: G + .02, seed: 9, hmax: .06, hmin: .02 });
  city(S, { z: Z.far, col: P.far, base: G + .004, seed: 4, hmax: .07, hmin: .03, x0: -.2, x1: -.08, gate: { x: -.12, h: .085 } });
  ground(S, { z: Z.far + .01, col: P.ground, base: G + .003, amp: .0015, trans: .08 });
  crowdRow(S, { n: 16, x0: .03, x1: .3, y: G + .004, h: .046, z: Z.row2, col: P.rows[1], seed: 31 });
  // the toll table: a plank on two legs, a balance, coins
  const TXb = -.052, ty = G + .02;
  lay(S, { w: .06, h: .05, x: TXb, y: G + .01, z: Z.jesus + .002, col: '#4a4b50', trans: .08, ppm: 6000, finish: { rim: .6, rimPx: 4, under: .35 }, draw: x => {
    x.translate(0, -.01); x.fillRect(-.024, .018, .048, .004); x.fillRect(-.021, -.0, .004, .019); x.fillRect(.017, -.0, .004, .019); x.fillRect(-.022, .006, .042, .002);
    x.fillRect(.006, .022, .0014, .016); x.fillRect(-.006, .037, .026, .0012);
    for (const s of [-.005, .019]) { x.beginPath(); x.moveTo(s - .005, .029); x.lineTo(s + .005, .029); x.lineTo(s, .037); x.closePath(); x.fill(); x.beginPath(); x.ellipse(s, .029, .006, .0014, 0, 0, TAU); x.fill(); }
  } });
  for (let i = 0; i < 7; i++) lay(S, { w: .006, h: .004, x: TXb - .02 + (i % 4) * .0045 + (i > 3 ? .002 : 0), y: ty + .0034 + (i > 3 ? .0016 : 0), z: Z.jesus + .0026 + i * .0001, col: '#b9bcc2', trans: .3, ppm: 9000, shadow: false, finish: { rim: .8, under: .4 }, draw: x => { x.beginPath(); x.ellipse(0, 0, .0021, .0013, 0, 0, TAU); x.fill(); } });
  const Zq = human(S.U, { h: .04, z: Z.row1 + .001, col: P.sil, two: true, lace: true, rim: .6 }); S.scene.add(Zq.g);
  crowdRow(S, { n: 9, x0: .028, x1: .16, y: G - .002, h: .058, z: Z.zaq + .0015, col: '#2c2d32', seed: 33, ppm: 4200 });   // the wall of backs, in front of him
  ground(S, { z: Z.near, col: P.near, base: G - .005, amp: .0012, trans: .05 });
  const Wt = witness(S, P, { u: .0024, z: Z.wit + .003 });
  return { S, update(t) {
    const k = eio(seg(t, E.T0, H.l04 + .3)), x = lerp(-.045, .016, k), z = .31, d = z - Z.tree, cy = camY(G, .7, d);
    aim(S.cam, [x, cy, z, x, cy, Z.tree], t, { hand: .0004 });
    const w = ss(seg(t, H.rico + .9, H.bajito + .45));
    const tp = env(t, H.tapa - .25, H.tapa + .55, .2, .25);
    const zx = lerp(TXb + .004, .02, w), walking = w > 0 && w < 1;
    Zq.set({ x: zx, y: G + (walking ? Math.abs(Math.sin(t * 9)) * .0012 : 0) + tp * .0024, a: walking ? .3 * Math.sin(t * 9) : lerp(.15, .5, tp) });
    arm2(Zq).rotation.z = walking ? -.3 * Math.sin(t * 9) : .1;
    const str = env(t, H.tapa - .1, H.tapa + .7, .2, .25), glance = env(t, H.tapa + .75, H.l05 - .1, .1, .1);
    Wt.set({ x: -.013, y: G - .002 + str * .003, aL: 1.6 * str, aR: 1.9 * str, look: glance > .5 ? 0 : lerp(.6, .9, str), blink: blinkAt(t, 3.1, .5), k: .75 });
    setL(S, x + .02, .08, .3, 1);
    this._f = fsOf(S, Z.zaq);
  }, post() { return { focus: this._f, aper: 2.2, maxCoc: 4, bloom: blo(.25, 1.15) }; }, grade() { return greyGrade({ sat: .7, lift: [.01, .012, .016], gain: [1.0, 1, 1.01] }); } };
}

// P4 «Por eso subió a este sicómoro»: Zaqueo runs ahead along the empty street to the tree and climbs its low wide trunk; the camera
// travels beside him, then cranes up. Clawd climbs the other side of the trunk, gets there a moment before and sits: as in P1.
export function P4(E) {
  const { H } = E, P = PAL.morn;
  const S = stage(LIGHT.morn); const Wd = treeWorld(S, P);
  Wd.rows.forEach((m, r) => { m.visible = r === 2; m.position.x = -.33; });
  const Zq = zaq(S, P, { col: '#24252a' });
  const C = clawd(S.U, { u: .0026, z: Z.wit, glow: .5 }); S.scene.add(C.g);
  return { S, update(t) {
    const a = E.T0, run = eio(seg(t, a, a + .95)), climb = seg(t, a + .95, a + 1.95);
    const up = eio(seg(t, a + .7, a + E.dur + .1)), z = .5, d = z - Z.tree;
    const cy = lerp(camY(G, .7, d), camY(YB, .42, d), up), cx = lerp(-.05, .008, eio(seg(t, a, a + 1.2)));
    aim(S.cam, [cx, cy, z, cx, cy, Z.tree], t, { hand: .0004 });
    Wd.bands.forEach((b, i) => b.open(.05 + i * .004, .07 + i * .004, 0, 0));
    const stp = Math.min(3, Math.floor(climb * 3)), pull = climb >= 1 ? 0 : ss(climb * 3 % 1);
    const zy = climb <= 0 ? G + Math.abs(Math.sin(t * 13)) * .002 : lerp(G, YB, Math.min(1, (stp + pull) / 3));
    const zx = climb <= 0 ? lerp(-.11, TX + .019, run) : lerp(TX + .019, ZX, ss(seg(t, a + 1.75, a + 2.1)));
    Zq.set({ x: zx, y: zy, a: climb <= 0 ? .7 * Math.sin(t * 13) : 2.3 + .5 * Math.sin(climb * TAU * 1.5) });
    arm2(Zq).rotation.z = climb <= 0 ? -.7 * Math.sin(t * 13) : 2.3 - .5 * Math.sin(climb * TAU * 1.5);
    const cc = eio(seg(t, a - .3, a + 1.3)), sit = ss(seg(t, a + 1.2, a + 1.7));
    C.set({ x: lerp(TX + .004, CX0, sit), y: lerp(G + .045, sitY(YB, .0026), cc), aL: (1 - sit) * (1.8 + .6 * Math.sin(t * 9)), aR: (1 - sit) * (1.8 - .6 * Math.sin(t * 9)), walk: t * (sit > .5 ? 2.4 : 9), stride: sit > .5 ? .28 : .5, look: -.6, blink: blinkAt(t, 3.0, .2), k: .8 });
    setL(S, cx + .02, .06, .3, 1);
    this._f = fsOf(S, Z.zaq);
  }, post() { return { focus: this._f, aper: 2.2, maxCoc: 4, bloom: blo(.25, 1.15) }; }, grade() { return greyGrade({ sat: .7, lift: [.01, .012, .016], gain: [1.0, 1, 1.01] }); } };
}

// the tree in the present after Jesús has stopped (P5–P7 and the cover): crowd still, Jesús at the foot of the trunk facing up-left
export function presentSet(S, P, H) {
  const Wd = treeWorld(S, P); Wd.rowsAt(H, 1e3);
  const J = jes(S, P), Zq = zaq(S, P);
  const C = clawd(S.U, { u: .0026, z: Z.wit, glow: .55 }); S.scene.add(C.g);
  const cor = corridor(.05, .11); cor.position.set(-.004, .013, Z.light); S.add(cor);
  const halo = glow(.05, .06, '#ffe2a8'); halo.position.set(ZX, YB + .022, Z.zaq - .0008); S.add(halo);
  return { Wd, J, Zq, C, cor, halo };
}
// P5 «Ahora Jesús levanta la mirada» and silence 1: low frame by the trunk; Jesús lifts his head (the whole silhouette leans back a few
// degrees); the crowd stands still; above, between the dark leaf bands, Zaqueo and Clawd half hidden. In the silence nothing moves.
export function P5(E) {
  const { H } = E, P = PAL.dusk;
  const S = stage(LIGHT.dusk); const T = presentSet(S, P, H);
  return { S, update(t) {
    const k = eio(seg(t, E.T0, H.silencio1)), z = lerp(.46, .42, k), d = z - Z.tree, cy = camY(G, .72, d);
    aim(S.cam, [.0, cy, z, .0, cy, Z.tree], t, { hand: t > H.silencio1 ? 0 : .0003 });
    const lk = ss(seg(t, H.levanta - .1, H.mirada + .3));
    T.J.set({ x: JX, y: G, rot: -.1 * lk, a: .05 }); T.J.g.scale.x = -1;
    T.Zq.set({ x: ZX, y: YB, a: 2.95 }); arm2(T.Zq).rotation.z = 2.0;
    T.Wd.bands.forEach((b, i) => b.open(i < 2 ? 0 : .022 + i * .002, i < 2 ? 0 : .05 + i * .002, 0, 0));
    T.C.set({ x: CX0, y: sitY(YB, .0026), look: -.4, blink: 1, k: .25 });
    const dk = ss(seg(t, H.l06 + .4, H.silencio1 + .2)); T.Wd.paint(PAL.dusk, PAL.dark, dk * .45); T.Wd.sky.material.color.setScalar(lerp(1, .7, dk));
    setL(S, JX, G + .02, .14, lerp(1.3, .8, dk)); S.key.intensity = lerp(1.1, .7, dk); S.amb.intensity = lerp(.34, .22, dk);
    this._dk = dk; this._f = fsOf(S, Z.jesus);
  }, post() { return { focus: this._f, aper: 1.8, maxCoc: 4, bloom: blo(.22, 1.2) }; }, grade() { return greyGrade({ expo: lerp(1, .85, this._dk), vig: .55 }); } };
}

// P6 signature: on «Zaqueo» the leaf bands between Jesús and the branch part one by one from the bottom up, along the line of his look;
// the low sun behind the box crosses the stack (each band lit as it moves) and the corridor of light reaches Zaqueo; Clawd, still, is
// reached a moment later and his glow comes up. On «Hoy… en tu casa» the light settles into gold. Crane up in one move.
export function P6(E) {
  const { H } = E;
  const S = stage({ ...LIGHT.dark, lightR: .16 }); const T = presentSet(S, PAL.dusk, H);
  return { S, update(t) {
    const n = H.nombre, z = .42, d = z - Z.tree;
    const k = eio(seg(t, n - .1, n + 2.4)), cy = lerp(camY(G, .72, d), camY(YB + .02, .42, d), k);
    aim(S.cam, [.0, cy, z, .0, cy + .004 * k, Z.tree], t, { hand: .0003 });
    T.J.set({ x: JX, y: G, rot: -.1, a: .05 }); T.J.g.scale.x = -1;
    T.Zq.set({ x: ZX, y: YB, a: 2.95 }); arm2(T.Zq).rotation.z = 2.0;
    const g = ss(seg(t, H.casa - .3, H.casa + .6)), base = DIM;
    let opened = 0;
    T.Wd.paint(DIM, PAL.gold, g * .55);
    T.Wd.bands.forEach((b, i) => {
      const a = n + .08 + i * .3, o = eio(seg(t, a, a + .5)), b0 = i < 2 ? [0, 0] : [.022 + i * .002, .05 + i * .002];
      b.open(lerp(b0[0], .035 + i * .004, o), lerp(b0[1], .05 + i * .004, o), o * .003, o * .06);
      const lit = ss(seg(t, a, a + .35)); b.tint(mixc(mixc(base.band[i], PAL.gold.band[i], lit * .5), PAL.gold.band[i], g)); opened += o;
    });
    const reach = clamp(opened / 6), on = ss(seg(t, n, n + .25));
    T.cor.userData.set(on * lerp(1.3, 1.6, g), reach);
    const hitZ = ss(seg(t, n + 1.6, n + 2.2)), hitC = ss(seg(t, n + 2.1, n + 2.6));
    T.halo.userData.set(hitZ * 1.1);
    beam(S, -.004, -.05, on * lerp(1.4, 2.2, g), Math.PI / 2, .03, .12 * (.2 + reach));
    T.Wd.sky.material.color.setScalar(lerp(.7, 1.9, g));
    setL(S, JX, lerp(G + .02, .03, Math.max(g, reach)), lerp(.14, .24, g), lerp(.8, 1.5, Math.max(g, .5 * reach)), mixc('#a09c96', '#ffe2a8', Math.max(g, reach * .6)));
    S.key.intensity = lerp(.55, 1.35, g); S.key.color.set(mixc('#aaa6a0', '#ffe6bc', g)); S.amb.intensity = lerp(.13, .36, g);
    T.C.set({ x: CX0, y: sitY(YB, .0026), look: -.4, blink: 1, k: lerp(.25, 1, hitC) });
    this._g = Math.max(g, reach * .5); this._f = fsOf(S, lerp(Z.jesus, Z.zaq, k));
  }, post() { return { focus: this._f, aper: 2, maxCoc: 4, bloom: blo(lerp(.22, .48, this._g), lerp(1.2, .95, this._g)) }; },
  grade() { const q = this._g; return { ...greyGrade({ vig: .5 }), sat: lerp(.8, 1, q), lift: [lerp(.006, .01, q), lerp(.004, .006, q), lerp(.002, 0, q)], gain: [1.04, 1, lerp(.96, .93, q)] }; } };
}

// P7 «Bajó deprisa y lo recibió con alegría»: in the gold, Zaqueo comes down the trunk fast (a small lift, then the drop, a rebound on
// the ground) and stands before Jesús, an arm open toward his house. Tilt down. Clawd stays on his branch, leaning forward, legs swinging.
export function P7(E) {
  const { H } = E, P = PAL.gold;
  const S = stage({ ...LIGHT.gold, light: [-.004, .0, -.15] }); const T = presentSet(S, PAL.dark, H);
  T.Wd.paint(PAL.dark, PAL.gold, .55); T.Wd.bands.forEach((b, i) => { b.open(.035 + i * .004, .05 + i * .004, .003, .06); b.tint(P.band[i]); }); T.Wd.sky.material.color.setScalar(1.8);
  const bnd = band(S);
  return { S, update(t) {
    const z = .44, d = z - Z.tree, k = eio(seg(t, E.T0, H.recibio + .2)), cy = lerp(camY(YB + .02, .42, .42 - Z.tree), camY(G, .7, d), k);
    aim(S.cam, [.0, cy, z, .0, cy, Z.tree], t, { hand: .0003 });
    const lift = env(t, H.deprisa - .15, H.deprisa + .15, .1, .12), drop = ei3(seg(t, H.deprisa + .05, H.deprisa + .6)), land = seg(t, H.deprisa + .6, H.deprisa + 1.0);
    const slideX = ss(seg(t, H.deprisa - .1, H.deprisa + .15)), walk = ss(seg(t, H.recibio - .5, H.recibio));
    const zy = lerp(YB, G, drop) + lift * .003 - (land > 0 && land < 1 ? Math.sin(land * Math.PI) * .0018 : 0);
    const zx = lerp(lerp(ZX, TX + .018, slideX), JX - .022, walk);
    const open = ss(seg(t, H.recibio - .1, H.recibio + .4));
    T.Zq.set({ x: zx, y: zy, a: drop < 1 ? 2.6 : lerp(.2, 1.35, open) });
    arm2(T.Zq).rotation.z = drop < 1 ? 2.3 : lerp(.1, .2, open);
    T.J.set({ x: JX, y: G, rot: -.1 * (1 - ss(seg(t, H.deprisa + .3, H.recibio))), a: lerp(.05, .5, open) }); T.J.g.scale.x = -1;
    T.cor.userData.set(1.3 * (1 - .7 * drop), 1);
    T.halo.position.set(zx, zy + .022, Z.zaq - .0008); T.halo.userData.set(.9);
    beam(S, -.004, -.05, 2, Math.PI / 2, .03, .2);
    const lean = ss(seg(t, H.deprisa, H.deprisa + .5));
    T.C.set({ x: CX0, y: sitY(YB, .0026), rot: .07 * lean, look: lerp(-.4, -.9, lean), walk: t * 2.8, stride: .3 * lean, blink: blinkAt(t, 2.9, .1), k: 1 });
    setL(S, -.004, lerp(.02, -.04, k), .26, 1.4); bnd(.55);
    this._f = fsOf(S, Z.zaq);
  }, post() { return { focus: this._f, aper: 2, maxCoc: 4, bloom: blo(.42, .98) }; }, grade() { return goldGrade(); } };
}

// a house of Jericó facing us: flat roof, a door and windows cut through; behind each hole a self-lit panel (lit by switching it on);
// a door leaf that can close
function house(S, { x, y = G, z, w = .07, h = .05, col, win = [[-.022, .03], [0, .033], [.022, .03]], doorX = -.008 }) {
  const fac = lay(S, { w: w + .01, h: h + .012, x, y: y + h / 2, z, col, trans: .06, ppm: 4200, finish: { rim: .6, rimPx: 4, under: .35 }, draw: x2 => {
    x2.fillRect(-w / 2, -h / 2, w, h); x2.fillRect(-w / 2 - .003, h / 2 - .002, w + .006, .004); x2.fillRect(-w / 2 + .004, h / 2, .006, .004); x2.fillRect(w / 2 - .01, h / 2, .006, .004);
    cut(x2, () => { x2.fillRect(doorX - .0065, -h / 2 - .001, .013, .024); for (const [u, v] of win) x2.fillRect(u - .0035, v - h / 2 - .004, .007, .008); });
  } });
  const panel = (px, py, pw, ph) => { const m = mk(S.U, { w: pw, h: ph, x: px, y: py, z: z - .003, col: '#3a2e22', trans: .2, shadow: false, ppm: 4000, finish: { rim: 0, under: 0 }, draw: c => c.fillRect(-pw / 2, -ph / 2, pw, ph), glowDraw: c => { c.fillStyle = '#fff'; c.fillRect(-pw / 2, -ph / 2, pw, ph); }, glow: 2.2, glowCol: '#ffcf7a', glowRes: .3 }); glowK(m, 0); S.add(m); return m; };
  const door = panel(x + doorX, y + .012, .016, .026), wins = win.map(([u, v]) => panel(x + u, y + v, .01, .011));
  const leaf = lay(S, { w: .0135, h: .0245, ax: -.00675, x: x + doorX - .00675 + .00675, y: y + .0118, z: z + .0012, col, trans: .05, ppm: 6000, finish: { rim: .5, under: .3 }, draw: c => { c.fillRect(-.00675, -.01225, .0135, .0245); } });
  return { fac, door, wins, leaf, x, doorX: x + doorX, shut(k) { leaf.scale.x = Math.max(.001, k); leaf.visible = k > .01; } };
}

// P8 «Todos murmuran» and silence 2: wide street; Jesús and Zaqueo go away along it toward a house in the background and in at its door;
// the crowd in rows turns heads toward one another, out of step; the gold dies and the scale cools; the door closes in the distance just
// before the silence. Dolly back; still in the silence. Clawd small among the crowd, between two silhouettes: looks at them, then at the house.
export function P8(E) {
  const { H } = E, P = PAL.dusk;
  const S = stage(LIGHT.dusk);
  const sky = S.add(skyPanel({ w: 1.6, h: 1.4, y: .15, z: Z.sky, stops: P.sky, ppm: 900 }));
  city(S, { z: Z.city, col: P.city, base: G + .03, seed: 6, hmax: .05 });
  ground(S, { z: Z.far, col: P.far, base: G + .028, amp: .002, trans: .2 });
  const ho = house(S, { x: .045, y: G + .012, z: -.124, w: .07, h: .05, col: '#4a4a52', doorX: -.012 });
  const J = human(S.U, { h: .04, z: -.122, col: P.sil, rim: .7 }), Zq = human(S.U, { h: .032, z: -.1215, col: P.sil, rim: .7, lace: true, two: true }); S.scene.add(J.g, Zq.g);
  ground(S, { z: -.126, col: '#45454c', base: G + .012, amp: .0012, trans: .06 });
  const back = crowdFigs(S, { n: 6, x0: -.13, x1: -.025, y: G + .006, h: .04, z: Z.row2, col: '#6c6c74', seed: 41 });
  const front = [...crowdFigs(S, { n: 5, x0: -.11, x1: -.015, y: G - .004, h: .05, z: Z.row1 + .006, col: '#55555d', seed: 42, skip: [[-.07, -.033]] }),
    ...crowdFigs(S, { n: 2, x0: .075, x1: .11, y: G - .004, h: .05, z: Z.row1 + .006, col: '#55555d', seed: 43 })];
  ground(S, { z: Z.near, col: P.near, base: G - .012, amp: .002, trans: .04 });
  const Wt = witness(S, P, { u: .002, z: Z.row1 + .009 });
  return { S, update(t) {
    const k = eio(seg(t, E.T0, H.silencio2)), z = lerp(.38, .45, k), d = z - Z.tree, cy = camY(G, .69, d);
    aim(S.cam, [-.014, cy, z, -.014, cy, Z.tree], t, { hand: t > H.silencio2 ? 0 : .0003 });
    const w = seg(t, E.T0, H.pecador + .1), wx = lerp(-.012, ho.doorX + .002, ss(w)), walking = w < 1;
    const bobv = walking ? Math.abs(Math.sin(t * 7)) * .0008 : 0;
    J.set({ x: wx + .009, y: G + .012 + bobv, a: walking ? .15 * Math.sin(t * 7) : 0 }); Zq.set({ x: wx - .004, y: G + .012 + bobv, a: walking ? .15 * Math.sin(t * 7 + 1) : 0 });
    const inn = t > H.pecador + .1; J.g.visible = Zq.g.visible = !inn;
    ho.shut(ss(seg(t, H.pecador + .2, H.silencio2 - .1)));
    glowK(ho.door, .8 * (1 - ss(seg(t, H.pecador + .3, H.silencio2 - .05))));
    const turn = ss(seg(t, H.l10 - .1, H.l10 + .5)) * (1 - ss(seg(t, H.silencio2 - .5, H.silencio2)) * .4);
    for (const r of [back, front]) for (const f of r) f.m.rotation.z = turn * .065 * f.dir * (.6 + .4 * Math.sin(Math.min(t, H.silencio2) * 2.3 + f.ph));
    const lk = ss(seg(t, H.pecador - .3, H.pecador + .3));
    Wt.set({ x: -.051, y: G - .0045, look: lk > .5 ? lerp(.3, .95, lk) : -.6 * Math.sin(t * 1.7), blink: blinkAt(t, 3.2, .4), k: .7 });
    const dk = ss(seg(t, H.l11, H.silencio2 + .2)); sky.material.color.setScalar(lerp(1.05, .55, dk));
    setL(S, .03, .0, .26, lerp(1.05, .55, dk), mixc('#efd9b0', '#a09c96', ss(seg(t, E.T0, H.l11)))); S.key.intensity = lerp(1.1, .6, dk); S.amb.intensity = lerp(.34, .2, dk);
    this._dk = dk; this._f = fsOf(S, Z.row1);
  }, post() { return { focus: this._f, aper: 1.6, maxCoc: 3, bloom: blo(.25, 1.15) }; }, grade() { return greyGrade({ expo: lerp(1.02, .82, this._dk), vig: .55 }); } };
}

// P9 the promise, inside Zaqueo's house (warm and dark, never terracotta): Zaqueo standing, in profile, facing Jesús; behind, a long shelf
// with his goods (jars, chests, rolls of cloth, bags). On «la mitad» the back of the shelf turns translucent in one half only and those goods
// light from behind in gold. On «cuatro veces» four coins slide out in a fan from behind one coin on the table, one per beat, and light.
export function P9(E) {
  const { H } = E;
  const S = stage(LIGHT.room); const ZW = -.135, ZS = -.126, ZG2 = -.121, ZP = -.104, ZT = -.096;
  S.add(skyPanel({ w: .8, h: .8, z: -.16, stops: [[0, '#0e0c0b'], [1, '#141110']], ppm: 600 }));
  lay(S, { w: .5, h: .3, y: -.02, z: ZW, col: '#5a4a3a', trans: .35, ppm: 1400, finish: { rim: 0, under: .2 }, draw: x => { x.fillRect(-.25, -.15, .5, .3); } });
  const panel = (x0, x1) => { const w = x1 - x0, m = mk(S.U, { w, h: .05, x: (x0 + x1) / 2, y: -.022, z: ZS, col: '#4a4034', trans: .15, shadow: false, ppm: 2400, finish: { rim: 0, under: 0 }, draw: c => c.fillRect(-w / 2, -.025, w, .05), glowDraw: c => { c.fillStyle = '#fff'; c.fillRect(-w / 2, -.025, w, .05); }, glow: 1.8, glowCol: '#ffe4a8', glowRes: .3 }); glowK(m, 0); S.add(m); return m; };
  const halfL = panel(-.072, -.003), halfR = panel(-.003, .066);
  // the shelf (three planks, posts) and the goods on it
  lay(S, { w: .16, h: .07, y: -.022, z: ZG2 + .0015, col: '#141110', trans: .05, ppm: 4000, finish: { rim: .55, under: .35 }, draw: x => {
    x.fillRect(-.074, -.031, .142, .004); x.fillRect(-.074, -.006, .142, .0035); x.fillRect(-.074, .02, .142, .003); x.fillRect(-.074, -.034, .004, .058); x.fillRect(.064, -.034, .004, .058); x.fillRect(-.0045, -.034, .003, .058);
  } });
  const R = mulberry(19);
  lay(S, { w: .16, h: .07, y: -.022, z: ZG2, col: '#2a241e', trans: .08, ppm: 4000, finish: { rim: .6, rimPx: 3, under: .35 }, draw: x => {
    for (const top of [-.027, -.0025]) {
      let u = -.068; while (u < .058) { const kind = Math.floor(R() * 4), s = .0095 + R() * .005;
        x.save(); x.translate(u + s * .5, top);
        if (kind === 0) jarDraw(x, s * 1.6);
        else if (kind === 1) { x.fillRect(-s * .55, 0, s * 1.1, s * .9); x.fillRect(-s * .6, s * .86, s * 1.2, s * .2); }
        else if (kind === 2) { for (let j = 0; j < 3; j++) { x.beginPath(); x.ellipse((j - 1) * s * .36, s * .22, s * .19, s * .22, 0, 0, TAU); x.fill(); } x.beginPath(); x.ellipse(-s * .18, s * .62, s * .19, s * .2, 0, 0, TAU); x.fill(); x.beginPath(); x.ellipse(s * .18, s * .62, s * .19, s * .2, 0, 0, TAU); x.fill(); }
        else { x.beginPath(); x.moveTo(-s * .45, 0); x.quadraticCurveTo(-s * .6, s * .7, -s * .12, s * .95); x.lineTo(-s * .18, s * 1.15); x.lineTo(s * .18, s * 1.15); x.lineTo(s * .12, s * .95); x.quadraticCurveTo(s * .6, s * .7, s * .45, 0); x.closePath(); x.fill(); }
        x.restore(); u += s * (1.2 + R() * .25); }
    }
  } });
  // floor, table, the people
  ground(S, { z: -.11, col: '#1d1814', base: G + .006, amp: .0008, trans: .05 });
  const Zq = human(S.U, { h: .042, z: ZP, col: '#0c0a08', rim: .85, lace: true, two: true }); S.scene.add(Zq.g);
  const J = human(S.U, { h: .05, z: ZP - .001, col: '#0c0a08', rim: .85 }); S.scene.add(J.g);
  const tableY = G + .021, TBX = .018;
  lay(S, { w: .05, h: .03, x: TBX, y: G + .01, z: ZT, col: '#16120e', trans: .06, ppm: 6000, finish: { rim: .6, rimPx: 4, under: .35 }, draw: x => { x.translate(0, -.01); x.fillRect(-.022, .0185, .044, .004); x.fillRect(-.019, -.01, .004, .03); x.fillRect(.015, -.01, .004, .03); } });
  const coin = (z, g) => { const m = mk(S.U, { w: .007, h: .007, z, col: '#8a7a5e', trans: .3, shadow: false, ppm: 9000, finish: { rim: .8, under: .4 }, draw: c => { c.beginPath(); c.arc(0, 0, .0026, 0, TAU); c.fill(); }, glowDraw: c => { c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, .0026, 0, TAU); c.fill(); }, glow: 2, glowCol: '#ffe4a8', glowRes: .5 }); glowK(m, g); S.add(m); return m; };
  const c0 = coin(ZT + .0012, .25); c0.position.set(TBX, tableY + .0028, ZT + .0012);
  const fan = [0, 1, 2, 3].map(i => coin(ZT + .0006 - i * .0001, 0));
  const Wt = witness(S, { front: '#120f0c' }, { u: .0022, z: ZT + .006 });
  const bnd = band(S);
  return { S, update(t) {
    const m = H.mitad, c = H.cuatro;
    const dz = eio(seg(t, c - .5, c + 1.2)), z = lerp(.43, .37, dz) + lerp(.03, 0, eio(seg(t, E.T0, m))), d = z - ZT, cx = lerp(-.002, .002, dz);
    const cy = lerp(camY(G, .7, d), camY(tableY, .58, d), dz);
    aim(S.cam, [cx, cy, z, cx, cy, ZT], t, { hand: .0003 });
    const up = ss(seg(t, H.l12 - .2, H.l12 + .3));
    Zq.set({ x: -.014, y: G + .006 + up * .0006, a: lerp(.1, .55, env(t, H.l12 + .2, H.l13 + 2.6, .4, .4)) }); arm2(Zq).rotation.z = .1;
    J.set({ x: .05, y: G + .006, a: .08 }); J.g.scale.x = -1;
    const lit = ss(seg(t, m - .05, m + .5)); glowK(halfL, lit * .95); glowK(halfR, .04);
    fan.forEach((f, i) => { const a = c + i * .25, p = back(seg(t, a, a + .3), 1.2), ang = (-.75 + i * .5); f.visible = t > a - .02;
      f.position.set(TBX + Math.sin(ang) * .011 * p, tableY + .0028 + Math.cos(ang) * .0045 * p, f.position.z); glowK(f, .9 * ss(seg(t, a + .1, a + .35))); });
    const follow = clamp((t - c) / 1.1);
    const look = t < m - .2 ? .5 : t < c - .3 ? lerp(-.9, .9, ss(seg(t, m, m + 1.2))) : lerp(-.2, 1, follow);
    Wt.set({ x: -.044, y: G + .0035, look, blink: blinkAt(t, 3.0, .7), k: .8 + .3 * lit });
    setL(S, .01, G + .03, .07, 1.5 + .3 * lit, '#ffd9a0'); S.key.intensity = .9;
    bnd(.45);
    this._f = t < m - .2 ? fsOf(S, ZP) : t < c - .5 ? lerp(fsOf(S, ZP), fsOf(S, ZG2), ss(seg(t, m - .2, m + .4))) : lerp(fsOf(S, ZG2), fsOf(S, ZT), ss(seg(t, c - .5, c)));
  }, post() { return { focus: this._f, aper: 3.2, maxCoc: 7, bloom: blo(.38, 1.0) }; }, grade() { return goldGrade({ vig: .5, expo: .95 }); } };
}

// P10 «Hoy llegó la salvación a esta casa»: outside at nightfall, Zaqueo's house in a street of Jericó; its lamp lights: first the door,
// then the windows one by one, and warm light spills on the street over a few still silhouettes. Clawd sits on the threshold of the house
// opposite (foreground), looking at the windows; his glow rises with them. Slow dolly back.
export function P10(E) {
  const { H } = E;
  const S = stage({ ...LIGHT.dark, amb: .2, key: .7 });
  const sky = S.add(skyPanel({ w: 1.6, h: 1.4, y: .15, z: Z.sky, stops: [[0, '#1e1c1c'], [.5, '#3e3a35'], [.8, '#5a5248'], [1, '#4a443c']], ppm: 900 }));
  city(S, { z: Z.city, col: '#232226', base: G + .035, seed: 8, hmax: .05 });
  ground(S, { z: Z.far, col: '#1d1c20', base: G + .03, amp: .002, trans: .15 });
  const ho = house(S, { x: .006, y: G + .008, z: -.12, w: .085, h: .058, col: '#1f1d1f', doorX: -.006, win: [[-.028, .036], [-.012, .044], [.016, .044], [.03, .036]] });
  ground(S, { z: -.117, col: '#17161a', base: G + .008, amp: .001, trans: .05 });
  const spill = glow(.11, .03, '#ffcf7a', 1.6); spill.position.set(.0, G + .004, -.115); S.add(spill);
  const sil = crowdFigs(S, { n: 4, x0: -.075, x1: .085, y: G + .002, h: .042, z: -.108, col: '#0f0e10', seed: 52, skip: [[-.03, .04]] });
  ground(S, { z: Z.near, col: '#0e0d10', base: G - .012, amp: .0015, trans: .04 });
  lay(S, { w: .06, h: .02, x: -.055, y: G - .022, z: Z.near + .006, col: '#141316', trans: .04, ppm: 5000, finish: { rim: .6, under: .3 }, draw: x => { x.fillRect(-.03, -.01, .06, .02); x.fillRect(-.03, .009, .06, .0016); } });
  const Wt = witness(S, { front: '#0b0a0c' }, { u: .0024, z: Z.near + .009 });
  Wt.mound.visible = false;
  const bnd = band(S);
  return { S, update(t) {
    const k = eio(seg(t, E.T0, E.T0 + E.dur + .3)), z = lerp(.4, .47, k), d = z - Z.tree, cy = camY(G, .66, d);
    aim(S.cam, [-.006, cy, z, -.006, cy, Z.tree], t, { hand: .0003 });
    const s = H.salvacion, ons = [s + .2, H.salvw - .25, H.salvw + .15, H.casa2 - .25, H.casa2 + .1];
    const sw = ons.map(a => ss(seg(t, a, a + .3)));
    glowK(ho.door, 1.2 * sw[0]); ho.wins.forEach((m, i) => glowK(m, 1.3 * sw[i + 1])); ho.shut(0);
    const tot = sw.reduce((a, b) => a + b, 0) / 5;
    spill.userData.set(1.2 * tot); setL(S, .006, G + .03, .12 + .08 * tot, .5 + .9 * tot, '#ffd79a');
    for (const f of sil) tint(f.m, mixc('#0f0e10', '#2a2118', tot));
    Wt.set({ x: -.052, y: G - .012, look: .75, blink: blinkAt(t, 3.4, .6), k: .6 + .6 * tot });
    sky.material.color.setScalar(.9 + .2 * tot); bnd(.4);
    this._f = fsOf(S, -.12);
  }, post() { return { focus: this._f, aper: 2, maxCoc: 4, bloom: blo(.4, .95) }; }, grade() { return goldGrade({ vig: .55, sat: .95, expo: .95 }); } };
}

// P11 «Vino a buscar y salvar lo perdido»: from the lit houses the camera rises over the flat roofs of Jericó (two sheets, lit windows) to
// the sycamore at the edge of the street, its crown now gold against the light. Clawd is seen climbing back up to his branch.
export function P11(E) {
  const P = PAL.gold;
  const S = stage({ ...LIGHT.gold, amb: .34 }); const Wd = treeWorld(S, PAL.dusk);
  Wd.paint(PAL.dusk, PAL.gold, .7); Wd.rows.forEach(m => { m.visible = false; }); Wd.sky.material.color.setScalar(1.5);
  Wd.bands.forEach((b, i) => { b.open(.04 + i * .004, .055 + i * .004, .003, .06); b.tint(P.band[i]); });
  for (const [z, base, col, seed] of [[Z.near + .004, G + .012, '#1d1712', 61], [Z.front + .004, G - .012, '#120e0b', 62]]) {
    const Rr = mulberry(seed), bx = []; let u = -.2; while (u < .2) { const w = .03 + Rr() * .03; bx.push([u, w, base + Rr() * .016, Rr(), Rr()]); u += w * .95; }
    const draw = (c, win) => { for (const [a, w, h, r1, r2] of bx) { if (!win) { c.fillRect(a, -.3, w, h + .3); c.fillRect(a + w * .1, h, w * .2, .003); } else { if (r1 < .6) c.fillRect(a + w * .25, h - .014, .004, .005); if (r2 < .6) c.fillRect(a + w * .6, h - .014, .004, .005); } } };
    lay(S, { w: .5, h: .4, y: -.05, z, col, trans: .05, ppm: 2600, finish: { rim: .7, rimPx: 4, under: .3 }, draw: c => { c.translate(0, .05); draw(c, false); },
      glowDraw: c => { c.translate(0, .05); c.fillStyle = '#fff'; draw(c, true); }, glow: 2.4, glowCol: '#ffcf7a', glowRes: .4 });
  }
  const C = clawd(S.U, { u: .0024, z: Z.wit, glow: .6 }); S.scene.add(C.g);
  const bnd = band(S);
  return { S, update(t) {
    const up = eio(seg(t, E.T0, E.T0 + E.dur + .2)), z = .5, d = z - Z.tree, cy = lerp(camY(G - .01, .6, d), camY(YB, .52, d), up), cx = lerp(.02, .004, up);
    aim(S.cam, [cx, cy, z, cx, cy, Z.tree], t, { hand: .0003 });
    const cl = eio(seg(t, E.T0 + .1, E.T0 + E.dur - .3));
    C.set({ x: lerp(TX + .02, CX0 - .004, ss(seg(t, E.T0 + E.dur - .7, E.T0 + E.dur))), y: lerp(G + .02, sitY(YB, .0024), cl), aL: (1 - cl) * (1.8 + .6 * Math.sin(t * 6)), aR: (1 - cl) * (1.8 - .6 * Math.sin(t * 6)), walk: t * 6, stride: .4 * (1 - cl), look: -.5, blink: blinkAt(t, 3.1, .3), k: 1 });
    setL(S, .0, .05, .3, 1.35); beam(S, -.004, -.05, 1.2, Math.PI / 2, .03, .2); bnd(.5);
    this._f = fsOf(S, Z.tree);
  }, post() { return { focus: this._f, aper: 2, maxCoc: 4, bloom: blo(.42, .98) }; }, grade() { return goldGrade(); } };
}

// P12 echo of P1 in gold: the same branch and frame, the crown gold and translucent, Zaqueo's place empty, the street calm below and his
// house lit in the distance. Clawd big in the foreground on the branch; on the question he turns to the camera and the nearest leaves part
// toward the viewer, the same corridor of light as the climax. Slow dolly in.
export function P12(E) {
  const { H } = E, P = PAL.gold;
  const S = stage({ ...LIGHT.gold, light: [.0, .03, -.15], lightR: .28 }); const Wd = treeWorld(S, PAL.dusk);
  Wd.paint(PAL.dusk, PAL.gold, .75); Wd.sky.material.color.setScalar(1.25); Wd.rowsAt(H, 1e3); Wd.rows.forEach((m, i) => { m.position.x += .06; tint(m, mixc(PAL.gold.rows[i], '#000000', .2)); });
  Wd.bands.forEach((b, i) => { b.open(.045 + i * .004, .075 + i * .004, .003, .06); b.tint(P.band[i]); });
  const hs = glow(.04, .03, '#ffcf7a', 1.4); hs.position.set(-.05, G + .045, Z.city + .01); hs.userData.set(1.1); S.add(hs);
  const near = [-1, 1].map(s => { const R = mulberry(s > 0 ? 91 : 92), pts = []; for (let i = 0; i < 24; i++) pts.push([s * (.035 + R() * .07), -.05 + R() * .16, .014]);
    return lay(S, { w: .26, h: .26, x: 0, y: .02, z: Z.front + .012, col: '#c9a46a', trans: .6, ppm: 2200, shadow: false, finish: { rim: .5, rimPx: 4, under: .25 }, draw: x => { x.translate(0, -.02); leafMass(x, R, pts, [.008, .013], .05); } }); });
  const C = clawd(S.U, { u: .0034, z: Z.wit + .006, glow: .6 }); S.scene.add(C.g);
  const cor = corridor(.05, .11); cor.position.set(-.004, .003, Z.light); cor.userData.set(1.1, 1); S.add(cor);
  const bnd = band(S);
  return { S, update(t) {
    const k = eio(seg(t, E.T0, E.T0 + E.dur + .2)), z = lerp(.5, .45, k), d = z - Z.tree, cy = camY(YB, .5, d);
    aim(S.cam, [.012, cy, z, .012, cy, Z.tree], t, { hand: .0003 });
    const turn = ss(seg(t, H.pregunta + .05, H.pregunta + .5)), part = eio(seg(t, H.llamaria - .1, H.llamaria + 1.1));
    near.forEach((m, i) => { const s = i ? 1 : -1; m.position.x = s * .05 * part; m.position.z = Z.front + .012 + .02 * part; m.rotation.z = -s * .1 * part; });
    C.set({ x: .036, y: sitY(YB, .0034), look: lerp(-.8, 0, turn), walk: t * 2, stride: .2 * (1 - turn), blink: blinkAt(t, 3.4, .2), k: 1.05 });
    setL(S, .0, .03, .28, 1.3 + .3 * part); beam(S, -.004, -.05, 1.3 + .6 * part, Math.PI / 2, .03, .25); bnd(.55);
    this._f = fsOf(S, Z.wit);
  }, post() { return { focus: this._f, aper: 2.4, maxCoc: 5, bloom: blo(.42, .98) }; }, grade() { return goldGrade(); } };
}
