// The twelve shots of «12 cántaros… y fuego» (1 Reyes 18:19–39). Each: { S, update(t), post(), grade() }; t in film seconds.
// One slope of Mount Carmel in paper layers: the grey afternoon of the drought (lead sky, slate earth) → near black in the prayer → gold,
// and once the gold is lit it never goes out. God is never a figure: only a column of white-gold light that comes down through the
// cloud sheets, and fire that is light (never red or orange). Elías, the two who pour, the prophets of Baal and the people are serene
// silhouettes with no face. Clawd is the only clay-coloured thing: a witness who counts, never touches the altar, the water or the jars.
import * as THREE from 'three';
import { skyPanel, moon, text, burst } from './paper.js';
import { stage, aim } from './stage.js';
import { mulberry, seg, ss, eio, lerp, clamp, back, TAU } from './lib.js';
import { mk, cut, tint, clawd, human, waveFill, jar, FIG } from './actors.js';

const blo = (s = .34, th = 1.1) => ({ strength: s, radius: .6, threshold: th });
const lay = (S, o) => S.add(mk(S.U, o));
const col3 = c => new THREE.Color(c);
export const mixc = (a, b, p) => '#' + col3(a).lerp(col3(b), clamp(p)).getHexString();
const setL = (S, x, y, r, lit, c) => { S.U.uLight.value.x = x; S.U.uLight.value.y = y; S.U.uLightR.value = r; S.U.uLit.value = lit; if (c) S.U.uLightCol.value.set(c); };
const fsOf = (S, z) => S.cam.position.z - z;
const bob = (t, f, a, p = 0) => Math.sin(t * f + p) * a;
const blinkAt = (t, per = 3.6, ph = 0) => 1 - .9 * Math.max(0, 1 - Math.abs(((t + ph) % per) - .1) / .1);
const env = (t, a, b, fi = .15, fo = .2) => Math.min(ss(seg(t, a, a + fi)), 1 - ss(seg(t, b - fo, b)));
// level camera: the height that puts world height gy at fraction f of the frame from the top, at distance d
const camY = (gy, f, d) => gy - (.5 - f) * .4617 * d;
const clip = (m, x, y, r, mode = 0) => m.material.userData.u.uClip.value.set(x, y, r, mode);
const glowK = (m, k) => { m.material.userData.u.uGlowLit.value = k; };
// world height at frame fraction fy (from the top) at depth z, for the current level camera
const fyY = (S, z, fy) => S.cam.position.y + (.5 - fy) * .4617 * (S.cam.position.z - z);

// —— the world ——
export const Z = { sky: -.22, cl: -.2, ridge: -.17, far: -.15, back: -.125, alt: -.1, mid: -.1, near: -.08, wit: -.07, front: -.055 };
export const G = -.05;   // the ground line at the altar's depth
export const PAL = {
  dusk: { sky: [[0, '#5f626c'], [.35, '#8a8d97'], [.62, '#a7a9b2'], [.8, '#b9bbc2'], [1, '#8f929b']], cloud: ['#9a9da6', '#8b8e98', '#7b7e89', '#6b6f7c', '#5c5f6b'],
    ridge: '#6b6f7c', far: '#4a4d58', back: '#3c3f4a', ground: '#24262e', near: '#181a21', front: '#0d0f14', stone: '#4a4d58', wood: '#2a2c33', sil: '#0b0c11', jar: '#757882' },
  morn: { sky: [[0, '#9ea2ad'], [.4, '#c3c6cd'], [.7, '#d4d6dc'], [1, '#c8cbd2']], cloud: ['#c9ccd3', '#bec1c9', '#b1b5be', '#a4a8b2', '#979ba6'],
    ridge: '#868b98', far: '#6c717e', back: '#555a67', ground: '#383b45', near: '#23252d', front: '#111318', stone: '#5c606c', wood: '#33363e', sil: '#14161d', jar: '#62656e' },
  dark: { sky: [[0, '#08080b'], [.35, '#15161b'], [.62, '#2a2b33'], [.78, '#3a3b44'], [1, '#2a2b33']], cloud: ['#2e2f37', '#292a31', '#24252c', '#1f2027', '#1a1b21'],
    ridge: '#24252c', far: '#1b1c22', back: '#15161b', ground: '#0f1014', near: '#0b0c0f', front: '#07070a', stone: '#2a2b33', wood: '#1d1e23', sil: '#040406', jar: '#2c2d33' },
  gold: { sky: [[0, '#8a7350'], [.3, '#c9ab76'], [.55, '#f1dca6'], [.75, '#fff1c4'], [1, '#e8c27a']], cloud: ['#f6e6b8', '#ecd6a2', '#ddc18a', '#c9aa74', '#b79a6c'],
    ridge: '#a88e66', far: '#7c6a4e', back: '#5e4f3a', ground: '#3e3428', near: '#262019', front: '#141218', stone: '#8c7656', wood: '#4a3c2c', sil: '#1a140e', jar: '#c9a46a' },
};
const LIGHT = {
  dusk: { light: [0, .06, -.15], lightR: .26, lightCol: '#e6e2da', key: 1.15, keyCol: '#e8e6e2', amb: .36, ambCol: '#9aa0ae', floor: .45 },
  morn: { light: [.02, .1, -.15], lightR: .3, lightCol: '#f1efe6', key: 1.35, keyCol: '#f3f1ea', amb: .46, ambCol: '#b2b8c6', floor: .55 },
  dark: { light: [0, .03, -.15], lightR: .22, lightCol: '#a09e9a', key: .6, keyCol: '#a8a8b0', amb: .14, ambCol: '#5c6070', floor: .2 },
  gold: { light: [0, .0, -.15], lightR: .3, lightCol: '#ffe2a8', key: 1.5, keyCol: '#ffe6bc', amb: .42, ambCol: '#c8a87c', floor: .5 },
};
const greyGrade = (o = {}) => ({ vig: .45, sat: .85, contrast: .12, lift: [.004, .004, .008], gain: [1.0, 1.0, 1.0], ...o });
const goldGrade = (o = {}) => ({ vig: .38, sat: 1.02, contrast: .1, lift: [.01, .006, 0], gain: [1.04, 1, .93], ...o });

// a ground sheet whose top line is a gentle wave at world height `base`; fills everything below down to y = -.42
function ground(S, { z, col, base, amp = .004, len = .2, ph = 0, trans = .05, w = 1.4, x0 = 0, cracks = 0, seed = 1, rim = .45, peak = 1.2 }) {
  const yt = base + amp * 2 + .01, yb = -.42, cy = (yt + yb) / 2;
  return lay(S, { w, h: yt - yb, x: x0, y: cy, z, col, trans, ppm: 1700, finish: { rim, rimPx: 3, under: .2 }, draw: x => {
    x.translate(0, -cy); waveFill(x, { x0: -w / 2, x1: w / 2, base, amp, len, ph, peak });
    if (cracks) cut(x, () => { const R = mulberry(seed); x.lineWidth = .0006; for (let i = 0; i < cracks; i++) { let px = (R() - .5) * w * .5, py = base - .004 - R() * .05; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 4; k++) { px += (R() - .5) * .012; py -= R() * .004; x.lineTo(px, py); } x.stroke(); } });
  } });
}
// a band of cut cloud, in two halves meeting at cx, so it can part; i = 0 is the highest (and farthest)
function cloudBand(S, { i, cx = 0, yb, hh = .07, z, col, trans }) {
  const W = .42;
  const half = s => {
    const R = mulberry(31 + i * 13 + (s > 0 ? 5 : 0));
    return lay(S, { w: W + .04, h: hh + .05, x: cx + s * W / 2, y: yb + hh / 2, z: z + (s > 0 ? .0006 : 0), col, trans, ppm: 1500, shadow: false, finish: { rim: .5, rimPx: 4, under: .25 }, draw: x => {
      const inner = -s * (W / 2 + .008), outer = s * (W / 2 + .02), lo = Math.min(inner, outer), hi = Math.max(inner, outer);
      x.fillRect(lo, -hh / 2 + .008, hi - lo, hh - .016);
      for (let u = lo; u <= hi; u += .011) { const r = .009 + R() * .012; x.beginPath(); x.arc(u, -hh / 2 + .006 + r * .2, r, 0, TAU); x.fill(); const r2 = .008 + R() * .01; x.beginPath(); x.arc(u + .005, hh / 2 - .008 - r2 * .3, r2, 0, TAU); x.fill(); }
      for (let v = -hh / 2 + .01; v <= hh / 2 - .01; v += .012) { const r = .006 + R() * .007; x.beginPath(); x.arc(inner + s * r * .4, v, r, 0, TAU); x.fill(); }
    } });
  };
  const L = half(-1), R_ = half(1);
  return { L, R: R_, cx, open(k, lift = 0) { L.position.x = cx - W / 2 - k; R_.position.x = cx + W / 2 + k; L.position.y = R_.position.y = yb + hh / 2 + lift; } };
}
// the whole slope: sky, five cloud bands, ridge, far ground, back ground, the ground the figures stand on, near ground, front strip
export function world(S, P, o = {}) {
  const sky = S.add(skyPanel({ w: 1.6, h: 1.4, y: .15, z: Z.sky, stops: P.sky, ppm: 900 }));
  const clouds = [];
  for (let i = 0; i < 5; i++) clouds.push(cloudBand(S, { i, cx: o.cx ?? 0, yb: (o.cy ?? .17) - i * .03, z: Z.cl + i * .004, col: P.cloud[i], trans: .62 - i * .08 }));
  const ridge = ground(S, { z: Z.ridge, col: P.ridge, base: o.ridge ?? .0, amp: .02, len: .34, ph: 1.7, trans: .45, peak: 2 });
  const far = ground(S, { z: Z.far, col: P.far, base: G + .022, amp: .006, len: .26, ph: .4, trans: .25 });
  const back = ground(S, { z: Z.back, col: P.back, base: G + .008, amp: .003, len: .3, ph: 2.2, trans: .12 });
  const gnd = ground(S, { z: Z.mid - .012, col: P.ground, base: G + .001, amp: .0015, len: .25, ph: 1, trans: .06, cracks: 30, seed: 4 });
  const near = ground(S, { z: Z.near - .004, col: P.near, base: G - .016, amp: .002, len: .2, ph: 3, trans: .04, cracks: 20, seed: 7 });
  const front = ground(S, { z: Z.front, col: P.front, base: o.front ?? G - .03, amp: .003, len: .3, ph: .7, trans: .02 });
  const W = { sky, clouds, ridge, far, back, gnd, near, front };
  W.paint = (Q, R2, k) => {   // blend palette Q → R2 by k
    const c = a => mixc(Q[a], R2[a], k);
    tint(ridge, c('ridge')); tint(far, c('far')); tint(back, c('back')); tint(gnd, c('ground')); tint(near, c('near')); tint(front, c('front'));
    clouds.forEach((b, i) => { const cc = mixc(Q.cloud[i], R2.cloud[i], k); tint(b.L, cc); tint(b.R, cc); });
  };
  return W;
}

// —— the altar (front view): twelve stones (5 + 4 + 3), five logs, the offering (a dark shape, no anatomy), the trench as an ellipse in two
// halves (back half behind the stones, front half in front), the water in the trench (revealed by a growing circle), the wet streaks ——
export function altar(S, P, { x = 0, y = G, z = Z.alt, s = 1, trench = true, water = 0 } = {}) {
  const R = mulberry(17), sw = .0112 * s, sh = .0076 * s, stones = [], rows = [5, 4, 3];
  rows.forEach((n, r) => {
    for (let i = 0; i < n; i++) {
      const px = x + (i - (n - 1) / 2) * sw * 1.02 + (R() - .5) * sw * .08, py = y + (r + .5) * sh * .94, w = sw * (.96 + R() * .08), h = sh * (.9 + R() * .14);
      const pts = []; for (let j = 0; j < 9; j++) { const a = j / 9 * TAU; pts.push([Math.cos(a) * w * (.47 + R() * .05), Math.sin(a) * h * (.45 + R() * .06)]); }
      const path = c => { c.beginPath(); pts.forEach(([a, b], j) => j ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); c.fill(); };
      const st = mk(S.U, { w: w * 1.1, h: h * 1.15, x: px, y: py, z: z + (r % 2) * .0006 + i * .0001, col: mixc(P.stone, '#000000', R() * .25), trans: .1, ppm: 9000, finish: { rim: .55, rimPx: 4, under: .4 }, draw: path,
        glowDraw: c => { c.fillStyle = '#fff'; path(c); }, glow: 2.2, glowCol: '#ffe9b8', glowRes: .4 });
      glowK(st, 0); S.add(st); stones.push({ m: st, x: px, y: py, r });
    }
  });
  const top = y + 3 * sh * .94;
  const logs = [];
  for (let j = 0; j < 5; j++) {
    const L = sw * (1.5 + R() * .9), th = sh * .3, a = (R() - .5) * .25;
    const m = mk(S.U, { w: L * 1.1, h: th * 2.2, x: x + (j - 2) * sw * .45 + (R() - .5) * sw * .2, y: top + th * (.6 + j * .55), z: z + .0012 + j * .0001, col: P.wood, trans: .08, ppm: 9000, finish: { rim: .5, rimPx: 3, under: .35 },
      draw: c => { c.beginPath(); c.roundRect(-L / 2, -th / 2, L, th, th / 2); c.fill(); },
      glowDraw: c => { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-L / 2, -th / 2, L, th, th / 2); c.fill(); }, glow: 2.4, glowCol: '#fff1c4', glowRes: .4 });
    m.rotation.z = a; glowK(m, 0); S.add(m); logs.push(m);
  }
  const offTop = top + sh * 1.6;
  const offering = mk(S.U, { w: sw * 2.6, h: sh * 1.2, x, y: offTop - sh * .45, z: z + .0022, col: P.sil, trans: .05, ppm: 8000, finish: { rim: .5, rimPx: 4, under: .3 }, draw: c => {
    c.beginPath(); c.moveTo(-sw * 1.15, -sh * .55); c.bezierCurveTo(-sw * 1.2, -sh * .05, -sw * .6, sh * .38, 0, sh * .36); c.bezierCurveTo(sw * .7, sh * .36, sw * 1.2, -sh * .05, sw * 1.15, -sh * .55); c.closePath(); c.fill();
  }, glowDraw: c => { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, -sh * .1, sw * 1.15, sh * .65, 0, 0, TAU); c.fill(); }, glow: 3, glowCol: '#fff8e6', glowRes: .4 });
  glowK(offering, 0); S.add(offering);
  const rx = .047 * s, ry = .0072 * s, cy = y - .0012 * s, lw = .0034 * s;
  const arc = (a0, a1, dz, col, wid, tr, glow = 0) => {
    const stroke = c => { c.lineWidth = wid; c.lineCap = 'round'; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, a0, a1); c.stroke(); };
    const m = mk(S.U, { w: rx * 2 + .01 * s, h: ry * 2 + .01 * s, x, y: cy, z: z + dz, col, trans: tr, shadow: false, ppm: 7000, finish: { rim: .3, rimPx: 3, under: .2 }, draw: stroke,
      glowDraw: glow ? c => { c.strokeStyle = '#fff'; stroke(c); } : undefined, glow, glowCol: '#e9f1f8', glowRes: .5 });
    S.add(m); return m;
  };
  const dark = mixc(P.ground, '#000000', .45);
  const tr = trench ? [arc(0, Math.PI, -.003, dark, lw, .05), arc(Math.PI, TAU, .0042, dark, lw, .05)] : [];
  const wat = trench ? [arc(0, Math.PI, -.0028, '#7f8d9c', lw * .7, .55, .18), arc(Math.PI, TAU, .0044, '#93a1b0', lw * .7, .55, .18)] : [];
  // the wet altar: thin bright streaks running down over the stones (revealed from the top)
  const streak = mk(S.U, { w: sw * 6, h: sh * 4, x, y: y + sh * 1.4, z: z + .0026, col: '#8e9aa8', trans: .35, shadow: false, ppm: 8000, finish: { rim: 0, under: 0, grain: false }, draw: c => {
    const G2 = mulberry(5); c.lineCap = 'round';
    for (let i = 0; i < 14; i++) { const v = G2(), top_ = sh * (1.35 - Math.floor(v * 3) * .94), half = sw * [2.4, 1.9, 1.4][Math.floor(v * 3)], px = (G2() - .5) * 2 * half * .9, l = sh * (.5 + G2() * 1.2); c.lineWidth = sh * (.05 + G2() * .04); c.beginPath(); c.moveTo(px, top_); c.quadraticCurveTo(px + (G2() - .5) * sw * .2, top_ - l * .5, px + (G2() - .5) * sw * .15, top_ - l); c.stroke(); }
  } });
  S.add(streak);
  const A = { stones, logs, offering, trench: tr, water: wat, streak, x, y, top, offTop, rx, ry, cy, s, sh };
  A.fill = (k, from = -1) => { for (const m of wat) { clip(m, x + from * rx * 1.05, cy, k * rx * 2.3, 0); m.visible = k > .002; } };       // water spreads from one end
  A.drink = (k, from = 1) => { for (const m of wat) { clip(m, x + from * rx * 1.05, cy, k * rx * 2.3, 1); m.visible = k < .998; } };     // a front of light eats it
  A.wet = k => { clip(streak, x, top, k * sh * 5, 0); streak.visible = k > .002; };
  A.fill(water); A.wet(water);
  return A;
}

// a row of jars along x (groups of four with a gap)
function jarRow(S, P, { x0, y, z, h = .016, gap = .019, ggap = .01, glow = 0, n = 12 }) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const m = jar(S.U, { h, z: z + (i % 2) * .0005, col: mixc(P.jar, '#000000', (i * 37 % 10) / 40), glow, glowCol: '#ffe4a8' }); S.add(m);
    const px = x0 + i * gap + Math.floor(i / 4) * ggap; m.position.set(px, y, m.position.z); m.rotation.z = ((i * 53) % 7 - 3) * .012;
    out.push({ m, x: px });
  }
  return out;
}

// crowd of robed figures: rows from front (r = 0) to back, each row one sheet; arms (optional) on a sheet just behind each row
function crowd(S, P, { rows, seed = 3, arms = false, cols }) {
  const R = mulberry(seed), out = [];
  rows.forEach((o, r) => {
    const fig = []; for (let i = 0; i < o.n; i++) { const u = o.x0 + (o.x1 - o.x0) * (i + .5 + (R() - .5) * .5) / o.n, hh = o.h * (.9 + R() * .18); fig.push([u, hh, R()]); }
    const w = o.x1 - o.x0 + o.h, cx = (o.x0 + o.x1) / 2, hgt = o.h * 1.4, cy = o.y + hgt / 2 - o.h * .05;
    const col = cols ? cols[r] : mixc(P.sil, P.back, r / (rows.length + 1));
    const fin = { rim: .5, rimPx: 3, under: .25 };
    const body = lay(S, { w, h: hgt, x: cx, y: cy, z: o.z, col, trans: .06, ppm: o.ppm || 4200, finish: fin, draw: x => { x.translate(-cx, -cy); for (const [u, hh, v] of fig) { x.save(); x.translate(u, o.y); x.scale(hh, hh); FIG.robe(x, v); x.restore(); } } });
    let arm = null;
    if (arms) arm = lay(S, { w, h: hgt, x: cx, y: cy, z: o.z - .0009, col, trans: .06, shadow: false, ppm: o.ppm || 4200, finish: fin, draw: x => { x.translate(-cx, -cy); for (const [u, hh] of fig) { x.save(); x.translate(u, o.y); x.scale(hh, hh); FIG.arms(x); x.restore(); } } });
    out.push({ body, arm, cy, h: o.h });
  });
  return { rows: out, lift(k) { for (const r of out) if (r.arm) r.arm.position.y = r.cy - (1 - k) * r.h * .55; } };
}

// column of light from the sky: white core, gold edge, analytic soft edges; reach 0..1 = how far down it has come
export function column(w, h, core = '#fff8e6', edge = '#ffd98a') {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({
    uniforms: { c0: { value: col3(core) }, c1: { value: col3(edge) }, k: { value: 0 }, reach: { value: 0 }, wid: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vUv; uniform vec3 c0, c1; uniform float k, reach, wid;
      void main(){ float dx = (vUv.x - .5) * 2. / wid; float core = exp(-dx*dx/.02), edge = exp(-dx*dx/.16);
        float y = 1. - vUv.y; float front = smoothstep(reach + .001, reach - .06, y); float top = smoothstep(1., .8, vUv.y);
        vec3 c = c1 * edge * .8 + c0 * core * 1.6; gl_FragColor = vec4(c * k * front * top, 1.); }`,
  }));
  m.renderOrder = 9; m.userData.set = (k, reach, wid = 1) => { const u = m.material.uniforms; u.k.value = k; u.reach.value = reach; u.wid.value = wid; m.visible = k > .002; }; return m;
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
  return k => {
    m.visible = k > .002; m.material.uniforms.k.value = k;
    S.cam.updateMatrixWorld(); S.cam.getWorldDirection(fw);
    m.position.copy(S.cam.position).addScaledVector(fw, dd); m.quaternion.copy(S.cam.quaternion); m.scale.set(.26 * dd * 1.1, .4617 * dd * 1.05, 1);
  };
}
// luminous paper dust rising (1 Reyes 18:38, «y el polvo»)
function dust(S, n = 160) {
  const R = mulberry(23), geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), seeds = [];
  for (let i = 0; i < n; i++) seeds.push([R(), R(), R(), R()]);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color: col3('#fff1c4').multiplyScalar(1.6), size: .0018, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  const p = new THREE.Points(geo, mat); p.renderOrder = 11; p.frustumCulled = false; S.scene.add(p);
  return (srcs, t, z) => {   // srcs: [[x, y, t0]]
    let vis = false;
    for (let i = 0; i < n; i++) {
      const [a, b, c, d] = seeds[i], s = srcs[i % srcs.length], age = t - s[2] - d * .3;
      if (age < 0 || age > 1.8) { pos[i * 3] = 0; pos[i * 3 + 1] = -9; pos[i * 3 + 2] = z; continue; }
      vis = true;
      pos[i * 3] = s[0] + (a - .5) * .01 + Math.sin(age * 3 + c * 6) * .002; pos[i * 3 + 1] = s[1] + age * (.012 + b * .02); pos[i * 3 + 2] = z + (c - .5) * .006;
    }
    geo.attributes.position.needsUpdate = true; p.visible = vis;
  };
}

// the paper title (only at the start): a strip of warm paper lit from behind, deckled edges, letters cut through. Held in front of the camera.
function titleStrip(S, T) {
  const W = .17, Hh = .056, R0 = mulberry(77), edge = []; for (let i = 0; i <= 60; i++) edge.push((R0() - .5) * .0018);
  const torn = x => {
    x.beginPath(); x.moveTo(-W / 2 + .001, -Hh / 2 + .001);
    for (let i = 0; i <= 60; i++) x.lineTo(-W / 2 + W * i / 60, -Hh / 2 + .0012 + edge[i]);
    for (let i = 0; i <= 12; i++) x.lineTo(W / 2 - .0012 + edge[(i * 5) % 61] * .7, -Hh / 2 + Hh * i / 12);
    for (let i = 60; i >= 0; i--) x.lineTo(-W / 2 + W * i / 60, Hh / 2 - .0012 - edge[60 - i]);
    for (let i = 12; i >= 0; i--) x.lineTo(-W / 2 + .0012 - edge[(i * 7) % 61] * .7, -Hh / 2 + Hh * i / 12);
    x.closePath(); x.fill();
  };
  const ink = (x, f) => { text(x, 'EL MONTE CARMELO', 0, .0072, .0124, 'Cinzel', { weight: 800, fill: f }); text(x, '1 Reyes 18', 0, -.0142, .0124, 'Playfair', { weight: 'italic 600', fill: f }); };
  const m = lay(S, { w: W, h: Hh + .03, z: -.03, col: '#ece4d0', trans: .35, shadow: false, recv: false, ppm: 7000, finish: { rim: .35, under: .25, grainA: .9 }, draw: x => {
    torn(x); x.fillRect(-W * .34 - .0002, Hh / 2 - .002, .0004, .017); x.fillRect(W * .34 - .0002, Hh / 2 - .002, .0004, .017); ink(x, '#1a1612');
  }, glowDraw: x => { x.fillStyle = '#fff'; torn(x); x.globalCompositeOperation = 'destination-out'; ink(x, '#000'); }, glow: .35, glowCol: '#fff4dc', glowRes: .5 });
  m.material.transparent = true; m.material.alphaTest = .02; m.material.alphaToCoverage = false; m.material.needsUpdate = true;
  const fw = new THREE.Vector3(), up = new THREE.Vector3();
  return t => {
    const reveal = ss(seg(t, T.in, T.in + .6)), op = 1 - ss(seg(t, T.out - .45, T.out));
    const dd = .2; S.cam.updateMatrixWorld(); S.cam.getWorldDirection(fw); up.set(0, 1, 0).applyQuaternion(S.cam.quaternion);
    const ts = dd * .26 * .7 / W * (1 + .03 * reveal);
    m.scale.setScalar(ts); m.quaternion.copy(S.cam.quaternion); m.rotateZ(-.015 + .005 * Math.sin(t * 1.1));
    m.position.copy(S.cam.position).addScaledVector(fw, dd).addScaledVector(up, .4617 * dd * .33);
    clip(m, m.position.x, m.position.y, .1 * reveal * ts, 0); m.material.opacity = op; m.visible = reveal > .002 && op > .003;
  };
}

// a person who pours: standing silhouette, one arm forward holding a jar that tips over (dir = +1 faces +x, -1 faces -x)
function pourer(S, P, { x, y = G, z, h = .052, dir = 1, jh = .015 }) {
  const F = human(S.U, { h, z, col: P.sil }); S.scene.add(F.g);
  const J = jar(S.U, { h: jh, z: .0012, col: '#8a8d96', rim: .7 }); F.g.add(J);
  const al = h * .37, sh = [.01 * h, .74 * h];
  return { F, J, set(p) {   // p: 0 (jar held upright) .. 1 (tipped over, pouring)
    const a = lerp(1.15, 1.75, p); F.set({ x, y, a }); F.g.scale.x = dir;
    const hx = sh[0] + Math.sin(a) * al, hy = sh[1] - Math.cos(a) * al;
    J.position.set(hx - jh * .05, hy - jh * .45, .0012); J.rotation.z = -lerp(.2, 2.05, p);
  }, mouth() { F.g.updateMatrixWorld(true); return new THREE.Vector3(0, jh * .95, 0).applyMatrix4(J.matrixWorld); } };
}
// a ribbon of water from a point to a point (drawn once), revealed from its start
function ribbon(S, a, b, z, wid = .0016) {
  const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2, w = Math.abs(a.x - b.x) + .02, h = Math.abs(a.y - b.y) + .02;
  const path = (x, dx = 0) => { x.beginPath(); x.moveTo(a.x + dx * .3, a.y); x.bezierCurveTo(a.x + (b.x - a.x) * .45 + dx, a.y + .002, b.x + dx * .4, b.y + (a.y - b.y) * .55, b.x + dx * .6, b.y); x.stroke(); };
  return lay(S, { w, h, x: cx, y: cy, z, col: '#aab6c3', trans: .6, shadow: false, ppm: 7000, finish: { rim: .3, under: 0, grain: false }, draw: x => {
    x.translate(-cx, -cy); x.lineCap = 'round';
    for (const [dw, dx] of [[wid, 0], [wid * .35, wid * .9]]) { x.lineWidth = dw; path(x, dx); }
    const R = mulberry(9); for (let i = 0; i < 10; i++) { x.beginPath(); x.arc(b.x + (R() - .5) * .012, b.y + R() * .004, .0007 + R() * .0006, 0, TAU); x.fill(); }
  }, glowDraw: x => { x.translate(-cx, -cy); x.strokeStyle = '#fff'; x.lineWidth = wid * .6; path(x); }, glow: .2, glowCol: '#e9f1f8' });
}
// Clawd with a small mound of earth at his feet (so the feet sit in the ground)
function witness(S, P, { u = .0026, z = Z.wit, glow = .5 } = {}) {
  const C = clawd(S.U, { u, z, glow }); S.scene.add(C.g);
  const mound = lay(S, { w: u * 22, h: u * 4, z: z + .0015, col: P.front, trans: .03, shadow: false, ppm: 6000, finish: { rim: .35 }, draw: x => { x.beginPath(); x.moveTo(-u * 11, -u * 2); x.bezierCurveTo(-u * 7, u * .3, u * 7, u * .3, u * 11, -u * 2); x.closePath(); x.fill(); } });
  return { C, mound, set(o) { C.set(o); const s = o.s ?? 1; mound.position.set(o.x ?? 0, (o.y ?? 0) - u * .9 * s - (o.tuck ?? 0) * 2 * u * s, z + .0015); mound.scale.setScalar(s); } };
}

// ———————————————————————————— the shots ————————————————————————————

// P1 the water on the altar: dusk; Elías sends with an arm out; two without names tip jars; the row of empty jars grows by Clawd. Title.
export function P1(E) {
  const { H } = E, P = PAL.dusk;
  const S = stage(LIGHT.dusk); world(S, P, { cx: .012 });
  const A = altar(S, P, { x: .014, water: 0, s: 1.15 });
  const el = human(S.U, { h: .056, z: Z.mid + .002, col: P.sil }); S.scene.add(el.g);
  const p1 = pourer(S, P, { x: .05, z: Z.mid + .001, dir: -1, h: .052 }), p2 = pourer(S, P, { x: .062, z: Z.mid - .004, dir: -1, h: .05 });
  p1.set(1); p2.set(1);
  const m1 = p1.mouth(), m2 = p2.mouth();
  const rb = [ribbon(S, m1, new THREE.Vector3(m1.x - .004, A.offTop - .002, 0), Z.mid + .0035), ribbon(S, m2, new THREE.Vector3(m2.x - .006, A.offTop - .003, 0), Z.mid + .0032, .0013)];
  const row = jarRow(S, P, { x0: -.017, y: G - .021, z: Z.near + .003, h: .0105, gap: .0078, ggap: .0055 });
  const Wt = witness(S, P, { u: .0024 });
  const title = titleStrip(S, { in: H.titulo, out: H.titulo_out });
  const groups = [H.l02 + .15, H.otra1, H.otra2];
  const pours = [[.45, H.l02 - .15], [H.l02 + .35, H.otra1 - .1], [H.otra1 + .2, H.otra2 + .25]];
  return { S, update(t) {
    const k = eio(seg(t, 0, E.T0 + E.dur + .4)), z = lerp(.45, .4, k), d = z - Z.mid, cy = camY(G, .6, d);
    aim(S.cam, [.006, cy, z, .006, cy, Z.mid], t, { hand: .0004 });
    let p = 0;
    for (const [a, b] of pours) p = Math.max(p, Math.min(ss(seg(t, a, a + .35)), 1 - ss(seg(t, b - .2, b + .15))));
    p1.set(p); p2.set(clamp(p * 1.05 - .05));
    rb.forEach((m, i) => { const on = p > .85, o = i ? m2 : m1; m.visible = on; clip(m, o.x, o.y, on ? .06 * ss((p - .85) / .15) : 0); });
    A.wet(ss(seg(t, .9, 2.6))); A.fill(0);
    el.set({ x: -.028, y: G, a: lerp(.5, 1.35, ss(seg(t, .25, .9))) });
    row.forEach((j, i) => { const g = groups[Math.floor(i / 4)] + (i % 4) * .07, r = seg(t, g, g + .3); j.m.position.y = G - .021 - (1 - back(r, 1.4)) * .016; j.m.visible = t > g - .02; });
    const gest = groups.reduce((a, g) => Math.max(a, env(t, g - .05, g + .55)), 0);
    const lookJ = groups.reduce((a, g) => Math.max(a, env(t, g - .1, g + .7)), 0);
    Wt.set({ x: -.034, y: G - .0225, aR: .8 * gest, look: lerp(.7, .9, lookJ), blink: blinkAt(t, 3.3, .4), k: .9 });
    setL(S, .01, .06, .26, 1); title(t);
    this._f = fsOf(S, Z.mid);
  }, post() { return { focus: this._f, aper: 2.4, maxCoc: 5, bloom: blo(.3, 1.1) }; }, grade() { return greyGrade(); } };
}

// P2 «Yo cuento doce…»: lateral travel along the twelve empty jars (three groups of four); behind, soft, the altar dripping. No spark.
export function P2(E) {
  const { H } = E, P = PAL.dusk;
  const S = stage(LIGHT.dusk); world(S, P, { cx: .05 });
  const A = altar(S, P, { x: .095, z: Z.alt, water: 0, s: 1.15 });
  const row = jarRow(S, P, { x0: -.1, y: G - .028, z: Z.near + .012, h: .017, gap: .0175, ggap: .009 });
  const last = row[11].x;
  const Wt = witness(S, P, { u: .0022, z: Z.near + .016 });
  return { S, update(t) {
    const k = eio(seg(t, E.T0 - .2, H.doce + .6)), x = lerp(-.06, last + .004, k), z = .4 + Z.near, d = z - Z.near, cy = camY(G - .028, .64, d);
    aim(S.cam, [x, cy, z, x, cy, Z.near], t, { hand: .0003 });
    const up = ss(seg(t, H.nofuego - .7, H.nofuego - .3)), dn = ss(seg(t, H.nofuego + .25, H.nofuego + .7));
    Wt.set({ x: last + .02, y: G - .0285, look: lerp(-.7, lerp(.3, .8, dn), up), rot: .05 * up * (1 - dn), aR: .7 * env(t, H.doce - .15, H.doce + .55), blink: blinkAt(t, 3.1, .9), k: .9 });
    A.wet(1); setL(S, x + .04, .06, .26, 1);
    this._f = lerp(fsOf(S, Z.near), fsOf(S, Z.alt), ss(seg(t, H.nofuego - .3, H.nofuego + .3)));
  }, post() { return { focus: this._f, aper: 5, maxCoc: 9, bloom: blo(.28, 1.1) }; }, grade() { return greyGrade(); } };
}

// P3 memory: the same slope in the morning (colder, paler). A multitude of prophets of Baal in five rows on the left, one man alone on the
// right, empty earth between. Dolly back + crane up, revealing the multitude on «cuatrocientos cincuenta». Clawd small behind Elías.
export function P3(E) {
  const { H } = E, P = PAL.morn;
  const S = stage(LIGHT.morn); world(S, P, { cx: 0, cy: .2 });
  crowd(S, P, { rows: [{ n: 26, x0: -.2, x1: .2, y: G + .021, h: .016, z: Z.far + .004, ppm: 3000 }], seed: 9, cols: ['#5a5f6c'] });
  crowd(S, P, { seed: 5, rows: [
    { n: 8, x0: -.115, x1: -.03, y: G, h: .048, z: Z.mid + .004 },
    { n: 11, x0: -.125, x1: -.035, y: G + .005, h: .041, z: Z.mid - .006 },
    { n: 14, x0: -.135, x1: -.04, y: G + .01, h: .035, z: Z.mid - .014 },
    { n: 17, x0: -.145, x1: -.045, y: G + .0145, h: .029, z: Z.back + .004 },
    { n: 21, x0: -.155, x1: -.05, y: G + .019, h: .024, z: Z.back - .006, ppm: 3200 },
  ], cols: ['#1a1c24', '#262933', '#323642', '#3f4350', '#4b4f5c'] });
  const el = human(S.U, { h: .052, z: Z.mid + .004, col: '#14161d' }); S.scene.add(el.g);
  const Wt = witness(S, P, { u: .0018, z: Z.mid + .012 });
  return { S, update(t) {
    const k = eio(seg(t, E.T0, H.cuatro + .5)), z = lerp(.24, .58, k), d = z - Z.mid;
    const x = lerp(.04, -.014, k), cy = camY(G, .62, d) + .006 * k;
    aim(S.cam, [x, cy, z, x, cy - .003 * k, Z.mid], t, { hand: .0004 });
    el.set({ x: .035, y: G, a: .25 }); el.g.scale.x = -1;
    Wt.set({ x: .058, y: G - .0005, look: -.8, blink: blinkAt(t, 3.6, .2), k: .75 });
    setL(S, .03, .1, .3, 1);
    this._f = fsOf(S, Z.mid);
  }, post() { return { focus: this._f, aper: 2, maxCoc: 4, bloom: blo(.25, 1.15) }; }, grade() { return greyGrade({ sat: .72, lift: [.01, .012, .02], gain: [.98, 1, 1.03] }); } };
}

// the Baal altar and the prophets around it (P4, P5): a mound of stones with wood and a dark shape on it; rows of serene figures
function baalSet(S, P) {
  const A = altar(S, P, { x: -.025, z: Z.alt, trench: false });
  A.streak.visible = false;
  const C = crowd(S, P, { seed: 12, arms: true, rows: [
    { n: 4, x0: -.098, x1: -.06, y: G, h: .044, z: Z.mid + .006 },
    { n: 2, x0: .004, x1: .022, y: G, h: .044, z: Z.mid + .0062 },
    { n: 13, x0: -.12, x1: .06, y: G + .006, h: .037, z: Z.mid - .009 },
    { n: 16, x0: -.14, x1: .08, y: G + .012, h: .03, z: Z.back + .004, ppm: 3200 },
  ], cols: ['#191b22', '#191b22', '#272a33', '#353946'] });
  const rock = lay(S, { w: .03, h: .016, x: .046, y: G - .0035, z: Z.mid + .012, col: P.stone, trans: .1, finish: { rim: .5 }, draw: x => { x.beginPath(); x.ellipse(0, 0, .012, .006, 0, 0, TAU); x.fill(); } });
  return { A, C, rock };
}
// P4 they called on Baal until the afternoon: locked frame, only the light moves — the sun crosses from right to left, the shadows turn.
export function P4(E) {
  const { H } = E, P = PAL.morn;
  const S = stage({ ...LIGHT.morn, keyPos: [.2, .3, .3] }); const Wd = world(S, P, { cx: -.025, cy: .2 });
  const sun = moon({ r: .011, x: .1, y: .2, z: Z.sky + .01, gain: 1.6, core: '#fffdf4', mid: '#f6f2e4', edge: '#e8e2cc', halo: 7, haloGain: .4, haloCol: '#f1efe6' }); S.scene.add(sun);
  const B = baalSet(S, P);
  const Wt = witness(S, P, { u: .0022, z: Z.mid + .014 });
  return { S, update(t) {
    const d = .5 - Z.mid, cy = camY(G, .62, d); aim(S.cam, [-.012, cy, .5, -.012, cy, Z.mid], t, { hand: .0003 });
    const k = seg(t, E.T0 - .2, E.T0 + E.dur + .3), a = lerp(.35, Math.PI - .35, k);
    sun.position.set(-.012 + Math.cos(a) * .07, cy + .07 + Math.sin(a) * .035, Z.sky + .01);
    S.key.position.set(Math.cos(a) * .4, .25 + Math.sin(a) * .1, .3);
    setL(S, sun.position.x * .7, .1, .3, lerp(1.05, .8, k), mixc('#f1efe6', '#c8c4bc', k));
    Wd.sky.material.color.setScalar(lerp(1.05, .8, k)); Wd.paint(PAL.morn, PAL.dusk, k * .6);
    B.C.lift(.55 + .45 * Math.sin((t - E.T0) * 2.4));
    Wt.set({ x: .045, y: G + .002, tuck: .45, look: lerp(-.7, -.2, ss(seg(t, H.l06 + 1, H.l06 + 1.6))), blink: blinkAt(t, 3.0, .5), k: .75 });
    this._f = fsOf(S, Z.mid);
  }, post() { return { focus: this._f, aper: 2, maxCoc: 4, bloom: blo(.25, 1.15) }; }, grade() { return greyGrade({ sat: .72, lift: [.01, .012, .02] }); } };
}
// P5 «Nadie respondió» and silence 1: the same frame; the arms come down, the wood stays cold, the clouds thicken, the light drops.
export function P5(E) {
  const { H } = E, P = PAL.dusk;
  const S = stage({ ...LIGHT.dusk, keyPos: [-.35, .28, .3] }); const Wd = world(S, P, { cx: -.025, cy: .2 });
  const B = baalSet(S, P);
  const Wt = witness(S, P, { u: .0022, z: Z.mid + .014 });
  return { S, update(t) {
    const d = .5 - Z.mid, cy = camY(G, .62, d); aim(S.cam, [-.012, cy, .5, -.012, cy, Z.mid], t, { hand: .0002 });
    const dn = ss(seg(t, H.l07, H.l07 + .8)), dk = ss(seg(t, H.l07 + .3, H.silencio1));
    B.C.lift(.6 * (1 - dn));
    Wd.clouds.forEach((c, i) => c.open(0, -.012 * dk * (1 + i * .3)));
    setL(S, -.05, .1, .26, lerp(.9, .6, dk)); S.key.intensity = lerp(1.05, .75, dk); S.amb.intensity = lerp(.36, .26, dk);
    Wd.sky.material.color.setScalar(lerp(.85, .68, dk));
    Wt.set({ x: .045, y: G + .002, tuck: .45, look: -.2, blink: 1, k: .7 });
    this._dk = dk; this._f = fsOf(S, Z.mid);
  }, post() { return { focus: this._f, aper: 2, maxCoc: 4, bloom: blo(.22, 1.2) }; }, grade() { return greyGrade({ expo: lerp(1.05, .92, this._dk) }); } };
}

// P6 twelve stones and the trench, seen from above like a craftsman sees a sheet: scattered stones of the ruined altar slide into place one
// by one on «doce piedras», the wood on top; then a ring of trench is cut around (it grows by angle with the voice). Elías is only his long
// shadow crossing the sheet. Clawd crouched on the edge, looking, never touching.
export function P6(E) {
  const { H } = E, P = PAL.dusk;
  const S = stage({ ...LIGHT.dusk, keyPos: [-.25, .2, .35], keyTarget: [0, 0, -.12], light: [0, 0, -.15], lightR: .2 });
  const R = mulberry(41), ZG = -.13, CY = .02;
  S.add(skyPanel({ w: .7, h: .9, z: -.14, stops: [[0, '#4a4740'], [1, '#55514a']] }));
  lay(S, { w: .5, h: .6, z: ZG, col: '#6a655c', trans: .3, ppm: 1600, finish: { rim: 0, under: 0 }, draw: x => {
    x.fillRect(-.25, -.3, .5, .6);
    cut(x, () => { x.lineWidth = .0007; for (let i = 0; i < 80; i++) { let px = (R() - .5) * .3, py = (R() - .5) * .4; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 5; k++) { px += (R() - .5) * .016; py += (R() - .5) * .016; x.lineTo(px, py); } x.stroke(); } });
  } });
  const shadow = lay(S, { w: .2, h: .03, z: ZG + .0005, col: '#2b2d34', trans: 0, shadow: false, recv: false, finish: { rim: 0, under: 0, grain: false }, draw: x => { x.beginPath(); x.moveTo(-.1, -.006); x.quadraticCurveTo(-.02, -.01, .06, -.004); x.lineTo(.075, 0); x.arc(.082, 0, .008, Math.PI, -Math.PI); x.lineTo(.06, .005); x.quadraticCurveTo(-.02, .012, -.1, .006); x.closePath(); x.fill(); } });
  const sw = .0095, pos = []; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; pos.push([Math.cos(a) * sw * 1.45, CY + Math.sin(a) * sw * 1.45]); } for (let i = 0; i < 4; i++) { const a = (i + .5) / 4 * TAU; pos.push([Math.cos(a) * sw * .55, CY + Math.sin(a) * sw * .55]); }
  const stones = pos.map(([px, py], i) => {
    const pts = []; for (let j = 0; j < 9; j++) { const a = j / 9 * TAU; pts.push([Math.cos(a) * sw * (.46 + R() * .05), Math.sin(a) * sw * (.46 + R() * .05)]); }
    const m = lay(S, { w: sw * 1.1, h: sw * 1.1, z: ZG + .003 + i * .0001, col: mixc('#e2dccf', '#bdb5a6', R()), trans: .25, ppm: 8000, finish: { rim: .8, rimPx: 5, under: .55 }, draw: c => { c.beginPath(); pts.forEach(([a, b], j) => j ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); c.fill(); } });
    const a = R() * TAU, rr = .026 + R() * .012; return { m, x0: px * .6 + Math.cos(a) * rr, y0: CY + Math.sin(a) * rr * .9, r0: (R() - .5) * 2, x1: px, y1: py, r1: (R() - .5) * .15 };
  });
  const logs = [0, 1, 2, 3].map(j => { const m = lay(S, { w: .045, h: .006, z: ZG + .0055 + j * .0002, col: '#5a4532', trans: .12, ppm: 8000, finish: { rim: .7, under: .45 }, draw: c => { c.beginPath(); c.roundRect(-.02, -.0022, .04, .0044, .002); c.fill(); } }); m.rotation.z = [.2, -.15, .5, -.45][j]; m.position.set((j - 1.5) * .004, CY + (j - 1.5) * .005, m.position.z); return m; });
  const segs = []; const NS = 44, RR = .026;
  for (let i = 0; i < NS; i++) { const a = Math.PI / 2 - i / NS * TAU; segs.push(lay(S, { w: .008, h: .008, x: Math.cos(a) * RR, y: CY + Math.sin(a) * RR * .92, z: ZG + .001, col: '#1c1a17', trans: 0, shadow: false, ppm: 6000, finish: { rim: 0, under: .5 }, draw: c => { c.beginPath(); c.arc(0, 0, .0034, 0, TAU); c.fill(); } })); }
  const Wt = witness(S, { ...P, front: '#5a554d' }, { u: .0016, z: ZG + .012 });
  return { S, update(t) {
    const k = seg(t, E.T0, E.T0 + E.dur + .5), z = lerp(.16, .15, k), cyy = .006;
    aim(S.cam, [0, cyy, z, 0, cyy + .004 * k, ZG], t, { hand: .0003 });
    const t0 = H.l08 + .3;
    stones.forEach((s, i) => { const r = eio(seg(t, t0 + i * .1, t0 + i * .1 + .35)); s.m.position.x = lerp(s.x0, s.x1, r); s.m.position.y = lerp(s.y0, s.y1, r); s.m.rotation.z = lerp(s.r0, s.r1, r); });
    logs.forEach((m, j) => { const a = H.zanja + .2 + j * .12, r = ss(seg(t, a, a + .25)); m.visible = r > .01; m.scale.setScalar(.6 + .4 * r); });
    const g = clamp((t - H.zanja + .3) / (H.l10 - H.zanja + .1)); segs.forEach((m, i) => { m.visible = i / NS < g; });
    shadow.visible = false;
    Wt.set({ x: .021, y: -.017, tuck: .4, look: lerp(-.9, -.4, Math.sin(t * 2.2) * .5 + .5), blink: blinkAt(t, 3.2), k: .85 });
    setL(S, 0, .02, .22, 1.3, '#f1e6d2'); S.key.intensity = 1.9; S.amb.intensity = .5;
    this._f = fsOf(S, ZG);
  }, post() { return { focus: this._f, aper: 1.2, maxCoc: 3, bloom: blo(.25, 1.15) }; }, grade() { return greyGrade(); } };
}

// P7 the water fills the trench: back to the present, dusk; low frame on the ground; the water runs along the cut and fills it.
export function P7(E) {
  const { H } = E, P = PAL.dusk;
  const S = stage(LIGHT.dusk); world(S, P, { cx: .0, cy: .17 });
  const A = altar(S, P, { x: 0, z: Z.alt, water: 0, s: 1.1 }); A.wet(1);
  const el = human(S.U, { h: .056, z: Z.mid - .004, col: P.sil }); S.scene.add(el.g); el.set({ x: -.034, y: G + .002, a: .4 });
  const Wt = witness(S, P, { u: .002, z: Z.near + .008 });
  const refl = lay(S, { w: .03, h: .006, z: Z.alt + .0046, col: '#d97757', trans: .5, shadow: false, recv: false, finish: { rim: 0, under: 0 }, draw: x => { x.beginPath(); x.ellipse(0, 0, .009, .0014, 0, 0, TAU); x.fill(); }, glowDraw: x => { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(0, 0, .009, .0014, 0, 0, TAU); x.fill(); }, glow: .5, glowCol: '#d97757' });
  return { S, update(t) {
    const k = eio(seg(t, E.T0, E.T0 + E.dur + .2)), z = lerp(.34, .31, k), d = z - Z.alt;
    const cy = camY(G, lerp(.58, .6, k), d);
    aim(S.cam, [.004, cy + .004, z, .004, cy, Z.alt], t, { hand: .0003 });
    const f = eio(seg(t, H.l10 - .1, H.l10 + 1.4)); A.fill(f, 1);
    refl.visible = f > .4; refl.position.set(.032 + bob(t, 7, .0004), A.cy - A.ry * .95, Z.alt + .0046); refl.scale.x = 1 + bob(t, 9, .06);
    Wt.set({ x: .033, y: A.cy - A.ry - .012, tuck: .5, look: -.7, blink: blinkAt(t, 2.9, .3), k: .9 });
    setL(S, 0, .04, .24, .95);
    this._f = fsOf(S, Z.alt);
  }, post() { return { focus: this._f, aper: 3, maxCoc: 7, bloom: blo(.3, 1.1) }; }, grade() { return greyGrade(); } };
}

// P8 Elías prays and silence 2: the darkest sky; Elías in profile at the altar, head up, an arm raised half-way; the people a band of still
// heads behind. Clawd still and aside, his glow at its lowest. In the silence nothing moves.
export function P8(E) {
  const { H } = E, P = PAL.dark;
  const S = stage(LIGHT.dark); world(S, P, { cx: 0, cy: .19, ridge: -.04 });
  const A = altar(S, P, { x: 0, z: Z.alt, water: 1, s: 1.1 }); A.wet(1);
  crowd(S, P, { seed: 21, rows: [{ n: 22, x0: -.12, x1: .14, y: G + .009, h: .022, z: Z.back + .002, ppm: 3200 }], cols: ['#16171c'] });
  const el = human(S.U, { h: .066, z: Z.mid + .004, col: '#030304', rim: 1, two: true }); S.scene.add(el.g);
  const Wt = witness(S, P, { u: .0022, z: Z.near + .004 });
  return { S, update(t) {
    const k = eio(seg(t, E.T0, H.silencio2)), z = lerp(.4, .34, k), d = z - Z.mid, cy = camY(G, .62, d);
    aim(S.cam, [0, cy, z, 0, cy, Z.mid], t, { hand: t > H.silencio2 ? 0 : .0003 });
    el.set({ x: -.042, y: G, a: lerp(.6, 1.95, ss(seg(t, H.l11 - .1, H.l12 + .4))) });
    Wt.set({ x: .038, y: G - .02, look: -.5, blink: 1, k: .25 });
    setL(S, .0, .04, .22, .8);
    this._f = fsOf(S, Z.mid);
  }, post() { return { focus: this._f, aper: 2.6, maxCoc: 5, bloom: blo(.2, 1.2) }; }, grade() { return greyGrade({ vig: .6 }); } };
}

// P9 signature shot: the cloud sheets part from the top down and a column of white-gold light goes through the whole stack to the altar.
// Crane down with the light. On «fuego» it touches the wood: one burst. Clawd still at the right; the light reaches him and he does not move.
export function P9(E) {
  const { H } = E, P = PAL.dark;
  const S = stage({ ...LIGHT.dark, lightR: .14 }); const Wd = world(S, P, { cx: 0, cy: .19 });
  const A = altar(S, P, { x: 0, z: Z.alt, water: 1 }); A.wet(1);
  const el = human(S.U, { h: .066, z: Z.mid + .004, col: '#030304', rim: .9, two: true }); S.scene.add(el.g); el.set({ x: -.046, y: G, a: 1.95 });
  const Wt = witness(S, P, { u: .0022, z: Z.near + .004 });
  const col = column(.05, .34); col.position.set(0, A.offTop + .17, Z.alt - .006); S.add(col);
  const halo = glow(.09, .09, '#ffe2a8'); halo.position.set(0, A.offTop, Z.alt + .006); S.add(halo);
  const bst = burst(.1, .07, '#fff1c4'); bst.position.set(0, A.top + .031, Z.alt + .007); S.add(bst);
  return { S, update(t) {
    const c = H.cayo, fw = H.fuegow;
    const k = eio(seg(t, c - .1, fw + .45)), z = .4, d = z - Z.mid;
    const cy = lerp(.15, camY(G, .6, d), k);
    aim(S.cam, [0, cy, z, 0, cy + lerp(.03, 0, k), Z.mid], t, { hand: .0003 });
    Wd.clouds.forEach((b, i) => { const o = eio(seg(t, c + i * .14, c + i * .14 + .5)); b.open(o * (.03 + i * .012), o * .006); const lit = ss(seg(t, c + i * .14, c + i * .14 + .3)); const cc = mixc(P.cloud[i], PAL.gold.cloud[i], lit); tint(b.L, cc); tint(b.R, cc); });
    const reach = eio(seg(t, c + .05, fw + .15)), on = ss(seg(t, c, c + .3));
    col.userData.set(on * 1.6, reach, lerp(.6, 1, reach));
    const hit = ss(seg(t, fw + .05, fw + .25));
    bst.userData.set(hit * (1.5 - .5 * ss(seg(t, fw + .3, fw + 1)))); halo.userData.set(hit * 1.2);
    for (const m of A.logs) glowK(m, hit * .8); glowK(A.offering, hit * .6);
    S.U.uBeamO.value.set(0, .3, on * 2.5); S.U.uBeamD.value.set(-Math.PI / 2, .025, .5);
    const g = ss(seg(t, c, fw + .4)); Wd.paint(PAL.dark, PAL.gold, g * .55); Wd.sky.material.color.setScalar(lerp(1, 2.2, g));
    setL(S, 0, A.top, lerp(.12, .2, hit), lerp(.55, 1.6, g), mixc('#8e8c88', '#ffe2a8', g)); S.key.intensity = lerp(.5, 1.4, g); S.key.color.set(mixc('#a8a8b0', '#ffe6bc', g));
    Wt.set({ x: .04, y: G - .02, look: -.5, blink: 1, k: lerp(.25, 1, ss(seg(t, fw, fw + .5))) });
    this._g = g; this._f = fsOf(S, Z.mid);
  }, post() { return { focus: this._f, aper: 2.2, maxCoc: 5, bloom: blo(lerp(.2, .5, this._g), lerp(1.2, .95, this._g)) }; }, grade() { return { ...greyGrade({ vig: .55 }), sat: lerp(.85, 1, this._g) }; } };
}

// P10 «Consumió… y lamió el agua»: the offering goes white and fades; each log lights and goes out in light; the twelve stones burn one by
// one and come apart into rising luminous dust; on «lamió el agua» a front of light runs round the trench and un-writes the water, with a veil
// of vapour. A dry gold ring is left. Locked, then a dolly back.
export function P10(E) {
  const { H } = E;
  const S = stage({ ...LIGHT.gold, lightR: .16 }); const Wd = world(S, PAL.dark, { cx: 0, cy: .19 }); Wd.paint(PAL.dark, PAL.gold, .6);
  Wd.clouds.forEach((b, i) => b.open(.03 + i * .012, .006));
  Wd.sky.material.color.setScalar(2);
  const A = altar(S, PAL.dark, { x: 0, z: Z.alt, water: 1 }); A.wet(1);
  const el = human(S.U, { h: .066, z: Z.mid + .004, col: '#0c0906', rim: .9, two: true }); S.scene.add(el.g); el.set({ x: -.046, y: G, a: 1.7 });
  const Wt = witness(S, PAL.gold, { u: .0022, z: Z.near + .004 });
  const col = column(.05, .34); col.position.set(0, A.offTop + .17, Z.alt - .006); S.add(col);
  const halo = glow(.11, .09, '#ffe2a8'); halo.position.set(0, A.top, Z.alt + .006); S.add(halo);
  const vap = glow(.07, .03, '#f6efe0', 1.5); S.add(vap);
  const front = glow(.016, .016, '#fff8e6', 1.2); S.add(front);
  const dst = dust(S, 220), bnd = band(S);
  return { S, update(t) {
    const k = eio(seg(t, H.polvo, E.T0 + E.dur + .3)), z = lerp(.37, .44, k), d = z - Z.alt, cy = camY(G, .56, d);
    aim(S.cam, [0, cy, z, 0, cy, Z.alt], t, { hand: .0003 });
    const fade = 1 - ss(seg(t, H.lamio + .4, E.T0 + E.dur));
    col.userData.set(1.3 * (.4 + .6 * fade), 1, 1);
    const of = ss(seg(t, H.ofrenda - .1, H.ofrenda + .25)); glowK(A.offering, .6 + of * 1.4); A.offering.visible = t < H.ofrenda + .55; A.offering.scale.setScalar(1 - .5 * ss(seg(t, H.ofrenda + .2, H.ofrenda + .55)));
    A.logs.forEach((m, j) => { const a = H.lena + j * .07; glowK(m, .8 + 1.4 * ss(seg(t, a - .1, a + .1))); m.visible = t < a + .4; });
    const srcs = [];
    A.stones.forEach((s, i) => { const a = H.piedras2 + (11 - i) * .055; glowK(s.m, 1.6 * ss(seg(t, a - .1, a + .1))); s.m.visible = t < a + .35; s.m.scale.setScalar(1 - .4 * ss(seg(t, a + .1, a + .35))); srcs.push([s.x, s.y, a + .15]); });
    dst(srcs, t, Z.alt + .004);
    const dr = eio(seg(t, H.lamio, H.lamio + 1.1)); A.drink(dr, 1); A.wet(1 - ss(seg(t, H.piedras2, H.polvo)));
    const ang = dr * TAU; front.position.set(A.rx * Math.cos(ang), A.cy - A.ry * Math.sin(ang), Z.alt + .006); front.userData.set(dr > 0 && dr < 1 ? 1.4 : 0);
    vap.position.set(0, A.cy + .004 + dr * .01, Z.alt + .008); vap.userData.set(1.1 * Math.sin(Math.PI * dr));
    const gr = ss(seg(t, H.lamio + .2, H.lamio + 1.3));
    for (const m of A.trench) tint(m, mixc('#0a0b0e', '#e8c27a', gr));
    halo.userData.set(1.1 * (.5 + .5 * fade));
    setL(S, 0, A.top, .2, 1.5, '#ffe2a8'); S.key.intensity = 1.4;
    Wt.set({ x: .036, y: Math.max(G - .02, fyY(S, Z.near + .004, .66)), look: lerp(-.5, -.9, ss(seg(t, H.lamio, H.lamio + .4))), blink: lerp(1, .55, ss(seg(t, H.lamio, H.lamio + .4))), k: 1 });
    bnd(.55);
    this._f = fsOf(S, Z.alt);
  }, post() { return { focus: this._f, aper: 2.4, maxCoc: 5, bloom: blo(.45, .95) }; }, grade() { return goldGrade(); } };
}

// P11 the people fell on their faces: wide shot in gold; four rows kneel in a wave from the front to the back, toward the light; the altar is a
// gold ember; Elías standing aside, small. Clawd in front on the left bows his head (he does not kneel). Dolly back + slight crane up.
export function P11(E) {
  const { H } = E, P = PAL.gold, AX = .03;
  const S = stage(LIGHT.gold); const Wd = world(S, P, { cx: AX, cy: .2 }); Wd.clouds.forEach((b, i) => b.open(.05 + i * .015, .006));
  Wd.sky.material.color.setScalar(1.15);
  const ember = glow(.1, .05, '#ffd98a'); ember.position.set(AX, G + .004, Z.alt + .004); S.add(ember);
  const ring = lay(S, { w: .1, h: .02, x: AX, y: G - .001, z: Z.alt + .003, col: '#e8c27a', trans: .5, shadow: false, finish: { rim: .3 }, draw: x => { x.lineWidth = .003; x.beginPath(); x.ellipse(0, 0, .042, .006, 0, 0, TAU); x.stroke(); }, glowDraw: x => { x.strokeStyle = '#fff'; x.lineWidth = .003; x.beginPath(); x.ellipse(0, 0, .042, .006, 0, 0, TAU); x.stroke(); }, glow: 1.2, glowCol: '#ffd98a' });
  const el = human(S.U, { h: .05, z: Z.mid - .002, col: '#2a2016', rim: .8 }); S.scene.add(el.g);
  const R = mulberry(61), figs = [];
  const rows = [{ n: 3, x0: -.036, x1: .014, y: G - .006, h: .042, z: Z.near + .002, col: '#1c140c' }, { n: 4, x0: -.05, x1: .016, y: G, h: .036, z: Z.mid + .006, col: '#2c2012' },
    { n: 6, x0: -.07, x1: .02, y: G + .006, h: .029, z: Z.back + .004, col: '#45341c' }];
  const fin = { rim: .9, rimPx: 4, under: .25, rimCol: 'rgba(255,230,180,.9)' };
  rows.forEach((o, r) => { for (let i = 0; i < o.n; i++) {
    const u = o.x0 + (o.x1 - o.x0) * (i + .5 + (R() - .5) * .15) / o.n + (o.n > 3 ? (r % 2) * .006 : 0), hh = o.h * (.94 + R() * .1), v = R();
    const st = lay(S, { w: hh * .55, h: hh * 1.05, x: u, y: o.y + hh * .5, z: o.z + i * .00005, col: o.col, trans: .06, ppm: 6000, finish: fin, draw: x => { x.translate(0, -hh * .5); x.scale(hh, hh); FIG.robe(x, v); } });
    const bw = lay(S, { w: hh * .9, h: hh * .7, x: u, y: o.y + hh * .32, z: o.z + i * .00005, col: o.col, trans: .06, ppm: 6000, finish: fin, draw: x => { x.translate(0, -hh * .32); x.scale(hh, hh); FIG.kneelbow(x); } });
    bw.visible = false; figs.push({ st, bw, r, i, n: o.n, y: o.y + hh * .32 });
  } });
  const Wt = witness(S, P, { u: .0021, z: Z.wit + .004 });
  const bnd = band(S);
  return { S, update(t) {
    const k = eio(seg(t, E.T0, E.T0 + E.dur + .5)), z = lerp(.42, .48, k), d = z - Z.mid, cy = camY(G, lerp(.58, .6, k), d) + .004 * k;
    aim(S.cam, [-.006, cy, z, -.006, cy, Z.mid], t, { hand: .0004 });
    el.set({ x: AX + .016, y: G + .001, a: .3 }); el.g.scale.x = -1;
    for (const f of figs) { const a = H.l15 + .2 + f.r * .14 + (f.i / f.n) * .1, on = t > a; f.st.visible = !on; f.bw.visible = on; f.bw.position.y = f.y + (on ? 1 - ss(seg(t, a, a + .25)) : 0) * .003; }
    ember.userData.set(1.4 + .2 * Math.sin(t * 5)); glowK(ring, 1);
    const bow = ss(seg(t, H.postro, H.postro + .6));
    Wt.set({ x: -.046, y: fyY(S, Z.wit + .004, .69), rot: -.07 * bow, look: lerp(.8, .5, bow), blink: lerp(1, .35, bow), tuck: .15 * bow, k: 1 });
    setL(S, AX, .02, .3, 1.3); bnd(.6);
    this._f = fsOf(S, Z.mid);
  }, post() { return { focus: this._f, aper: 2, maxCoc: 4, bloom: blo(.4, 1.0) }; }, grade() { return goldGrade(); } };
}

// P12 echo of P2 in gold: the same twelve jars with gold edges, the clay translucent with the light from the altar; dry gold ground; open
// sky. The same lateral travel to the last jar, then a slow dolly in; on the question Clawd turns to the camera.
export function P12(E) {
  const { H } = E, P = PAL.gold;
  const S = stage({ ...LIGHT.gold, light: [.06, .0, -.15], lightR: .25 }); const Wd = world(S, P, { cx: .05, cy: .21 }); Wd.clouds.forEach((b, i) => b.open(.06 + i * .015, .006));
  Wd.sky.material.color.setScalar(1.05);
  const ember = glow(.12, .06, '#ffd98a'); ember.position.set(.07, G + .004, Z.alt + .004); S.add(ember);
  const row = jarRow(S, { ...P, jar: '#b08a52' }, { x0: -.1, y: G - .028, z: Z.near + .012, h: .017, gap: .0175, ggap: .009, glow: .9 });
  row.forEach(j => glowK(j.m, .6));
  const last = row[11].x;
  const Wt = witness(S, P, { u: .0025, z: Z.near + .018 });
  const bnd = band(S);
  return { S, update(t) {
    const k = eio(seg(t, E.T0, H.l16 + 2.4)), x = lerp(-.05, last + .01, k), dz = eio(seg(t, H.l16 + 2.2, E.T0 + E.dur));
    const z = Z.near + lerp(.42, .36, dz), d = z - Z.near, cy = camY(G - .028, .64, d);
    aim(S.cam, [x, cy, z, x, cy, Z.near], t, { hand: .0003 });
    const turn = ss(seg(t, H.pregunta - .15, H.pregunta + .35));
    Wt.set({ x: last + .025, y: G - .0285, look: lerp(.75, 0, turn), blink: blinkAt(t, 3.4, .2), k: 1 });
    ember.userData.set(1.2); bnd(.75);
    this._f = fsOf(S, Z.near);
  }, post() { return { focus: this._f, aper: 4, maxCoc: 8, bloom: blo(.38, 1.0) }; }, grade() { return goldGrade(); } };
}
