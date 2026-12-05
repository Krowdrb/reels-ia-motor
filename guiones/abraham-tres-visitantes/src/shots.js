// The twelve shots of «La visita en Mamre» (Génesis 18:1–15). Each: { S, update(t), post(), grade() }; t in film seconds.
// Two runs and one stillness. Noon is white heat and lilac haze (never orange); the gold is kept for the tent that lights from inside.
// The three visitors are three identical figures of light (no face, no wings, no hands); God is never drawn as a person.
// Abraham (old, beard, staff) and Sara (veiled) are dark, serene silhouettes. Clawd is a witness in every frame, always on Abraham's side,
// never near the figures of light, never touching the food; in the solemn moments he stays still to one side.
import * as THREE from 'three';
import { skyPanel, text } from './paper.js';
import { stage, aim } from './stage.js';
import { mulberry, seg, ss, eio, eo, ei, lerp, clamp, back, TAU } from './lib.js';
import { mk, cut, tint, clawd, human, lightFig } from './actors.js';

const blo = (s = .34, th = 1.05) => ({ strength: Math.min(s, .5), radius: .6, threshold: th });
const lay = (S, o) => S.add(mk(S.U, o));
const col3 = c => new THREE.Color(c);
export const mixc = (a, b, p) => '#' + col3(a).lerp(col3(b), clamp(p)).getHexString();
const setL = (S, x, y, r, lit, c) => { S.U.uLight.value.x = x; S.U.uLight.value.y = y; S.U.uLightR.value = r; S.U.uLit.value = lit; if (c) S.U.uLightCol.value.set(c); };
const fsOf = (S, z) => S.cam.position.z - z;
const bob = (t, f, a, p = 0) => Math.sin(t * f + p) * a;
const blinkAt = (t, per = 3.3, ph = 0) => 1 - .9 * Math.max(0, 1 - Math.abs(((t + ph) % per) - .1) / .1);
export const camY = (gy, f, d) => gy - (.5 - f) * .4617 * d;     // camera height that puts world height gy at fraction f from the top, at distance d
export const G = -.06;                                            // the ground line

// —— palettes ——
export const PAL = {
  noon: { sky: [[0, '#c9c3cf'], [.45, '#ddd7d6'], [1, '#e8e2da']], far: '#9a95ab', far2: '#bdb6c8', haze: '#d9d1e2', oak: '#3a3550', oakFar: '#8f8aa0', ground: '#bdb6c6',
    front: '#120f1e', fig: '#0e0b18', tent: '#2a2140', inner: '#3a2f58' },
  gold: { sky: [[0, '#5a5060'], [.45, '#8a7c74'], [1, '#b4a282']], far: '#6e6258', far2: '#857660', haze: '#a8977a', oak: '#4a4250', oakFar: '#7a6e5c', ground: '#8a7c68',
    front: '#14121f', fig: '#120e16', tent: '#3a2e3e', inner: '#ffd98a' },
};
export const NOON_ST = { light: [0, .12, -.15], lightR: .4, lightCol: '#fff4e4', key: 1.5, keyCol: '#fff8ee', keyPos: [-.02, .5, .12], keyTarget: [0, -.06, -.1], keyAngle: .62, amb: .5, ambCol: '#cbc4d8', floor: .38, shadowR: 4 };
export const GOLD_ST = { ...NOON_ST, lightCol: '#ffe4b0', keyCol: '#ffe8c4', ambCol: '#b8a28a', key: 1.2, amb: .4, floor: .22 };
const WARM = [.012, .007, 0];
const G_NOON = { vig: .42, sat: .95, contrast: .12, lift: WARM, gain: [1.02, 1, .97] };
const G_IN = { vig: .5, sat: 1, contrast: .12, lift: [.006, .003, .012], gain: [1.02, 1, .98] };
const G_GOLD = { vig: .5, sat: 1.02, contrast: .28, expo: .9, lift: [0, 0, 0], gain: [1.04, 1, .93] };

// —— light (additive, analytic edges) ——
export function soft(w, h, col = '#fff3dc', { wx = .6, px = 2, wy = .9, py = 6 } = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({
    uniforms: { col: { value: new THREE.Color(col) }, k: { value: 0 }, reach: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vUv; uniform vec3 col; uniform float k, reach; void main(){
      float dx = abs(vUv.x - .5) * 2., dy = abs(vUv.y - .5) * 2.;
      float a = exp(-pow(dx / ${wx.toFixed(3)}, ${px.toFixed(1)}) * 2.5) * exp(-pow(dy / ${wy.toFixed(3)}, ${py.toFixed(1)}) * 2.5);
      a *= (1. - smoothstep(.8, 1., dx)) * (1. - smoothstep(.85, 1., dy));
      float r = smoothstep(reach + .02, reach - .18, vUv.y);
      gl_FragColor = vec4(col * a * k * r, 1.); }`,
  }));
  m.renderOrder = 10; m.userData.set = (k, reach = 1) => { m.material.uniforms.k.value = k; m.material.uniforms.reach.value = reach; m.visible = k > .002; }; return m;
}
export function glow(w, h, col = '#ffd79a', pw = 2) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({
    uniforms: { col: { value: new THREE.Color(col) }, k: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vUv; uniform vec3 col; uniform float k; void main(){ float a = pow(max(0., 1. - length((vUv - .5) * 2.)), ${pw.toFixed(1)}); gl_FragColor = vec4(col * a * k, 1.); }`,
  }));
  m.renderOrder = 10; m.userData.set = k => { m.material.uniforms.k.value = k; m.visible = k > .002; }; return m;
}
// a flat shadow image (normal blending): soft dark silhouettes cast on a lit cloth
export function shadowSheet(S, { w, h, x = 0, y = 0, z, col = '#1a1428', op = .5, draw }) {
  const c = document.createElement('canvas'), ppm = 2600; c.width = Math.ceil(w * ppm); c.height = Math.ceil(h * ppm);
  const g = c.getContext('2d'); g.filter = 'blur(5px)'; g.setTransform(ppm, 0, 0, -ppm, c.width / 2, c.height / 2); g.fillStyle = '#fff'; draw(g);
  const tx = new THREE.CanvasTexture(c);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col, alphaMap: tx, transparent: true, opacity: op, depthWrite: false }));
  m.position.set(x, y, z); S.scene.add(m); return m;
}

// —— land: o.top(u) gives the world-space top line; filled down to o.bottom (a drawn edge, never a rectangle) ——
function land(S, o) {
  const y1 = o.ymax ?? .1, y0 = o.bottom ?? -.4, cy = (y1 + y0) / 2, w = o.w ?? 1.2, cx = o.x || 0;
  return lay(S, { w, h: y1 - y0, x: cx, y: cy, z: o.z, col: o.col, trans: o.trans ?? .1, ppm: o.ppm ?? 1700, shadow: o.shadow ?? false, recv: o.recv ?? true, finish: o.finish ?? { rim: .45 }, draw: x => {
    x.translate(-cx, -cy); x.beginPath(); x.moveTo(cx - w / 2, y0); for (let u = cx - w / 2; u <= cx + w / 2 + 1e-6; u += .0015) x.lineTo(u, o.top(u)); x.lineTo(cx + w / 2, y0); x.closePath(); x.fill(); o.more?.(x);
  } });
}
const wav = (u, a, f, p) => a * Math.sin(u * f + p);
// a band of heat haze: a wavy strip (top and bottom edges both wave)
function haze(S, { z, y, th = .008, col, trans = .75, seed = 1, w = 1.4 }) {
  const R = mulberry(seed), p1 = R() * 6, p2 = R() * 6;
  return lay(S, { w, h: th * 3, y, z, col, trans, ppm: 1500, shadow: false, recv: false, finish: { rim: .25, under: .1 }, draw: x => {
    x.beginPath(); x.moveTo(-w / 2, -th * .5);
    for (let u = -w / 2; u <= w / 2; u += .002) x.lineTo(u, th * .5 + wav(u, th * .35, 38, p1) + wav(u, th * .2, 97, p2));
    for (let u = w / 2; u >= -w / 2; u -= .002) x.lineTo(u, -th * .5 + wav(u, th * .3, 44, p2) + wav(u, th * .15, 121, p1));
    x.closePath(); x.fill();
  } });
}
// an oak of Mamre: trunk, branches, a wide lumpy crown with small leaf-shaped gaps (slivers, never round). Origin at the base (x, y).
export function oak(S, { x, z, h = .1, col, trans = .12, seed = 3, holes = 60, spread = 1, ppm = 3000, y = G }) {
  const R = mulberry(seed), W = h * 1.35 * spread, crown = [];
  for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU; crown.push([Math.cos(a) * W * .36 * (.6 + R() * .4), h * .74 + Math.sin(a) * h * .16 * (.6 + R() * .4), h * (.1 + R() * .07)]); }
  for (let i = 0; i < 7; i++) crown.push([(R() - .5) * W * .5, h * (.68 + R() * .12), h * (.14 + R() * .06)]);
  const H_ = h * 1.08, cy = H_ / 2;
  return lay(S, { w: W * 1.25, h: H_, x, y: y + cy, z, col, trans, ppm, shadow: false, finish: { rim: .45 }, draw: c => {
    c.translate(0, -cy);
    c.beginPath(); c.moveTo(-h * .055, 0); c.quadraticCurveTo(-h * .025, h * .3, -h * .05, h * .6); c.lineTo(h * .05, h * .62); c.quadraticCurveTo(h * .03, h * .3, h * .065, 0); c.closePath(); c.fill();
    c.lineCap = 'round'; c.lineWidth = h * .028;
    for (const [bx, by] of [[-W * .28, h * .7], [W * .3, h * .72], [-W * .1, h * .85], [W * .12, h * .82]]) { c.beginPath(); c.moveTo(0, h * .42); c.quadraticCurveTo(bx * .4, h * .6, bx, by); c.stroke(); }
    for (const [cx, cyy, r] of crown) { c.beginPath(); c.ellipse(cx, cyy, r * 1.25, r, 0, 0, TAU); c.fill(); }
    cut(c, () => { for (let i = 0; i < holes; i++) { const b = crown[Math.floor(R() * crown.length)], a = R() * TAU, rr = R() * b[2] * .8;
      c.beginPath(); c.ellipse(b[0] + Math.cos(a) * rr * 1.2, b[1] + Math.sin(a) * rr, h * (.008 + R() * .012), h * (.0022 + R() * .002), R() * 3, 0, TAU); c.fill(); } });
  } });
}
// the plain of Mamre: sky, far hills with small oaks, haze bands, the far and near ground, and the dark front (under the subtitles)
export function mamre(S, P, o = {}) {
  const R = mulberry(o.seed || 4), bumps = [...Array(26)].map(() => [(R() - .5) * 1.1, .006 + R() * .008, .006 + R() * .006]);
  const sky = S.add(skyPanel({ w: 2, h: 1, y: .2, z: -.3, gain: o.skyGain ?? 1, stops: P.sky }));
  const far = land(S, { z: -.26, col: P.far, trans: .55, ymax: .1, top: u => G + .022 + wav(u, .004, 9, 1) + bumps.reduce((s, [bx, bh, bw]) => s + bh * Math.exp(-(((u - bx) / bw) ** 2)), 0), w: 1.6 });
  const hz = [haze(S, { z: -.24, y: G + .028, col: P.haze, seed: 2, w: 1.6 }), haze(S, { z: -.21, y: G + .012, col: P.haze, seed: 5, th: .006, w: 1.6 })];
  const far2 = land(S, { z: -.19, col: P.far2, trans: .4, top: u => G + .006 + wav(u, .0025, 14, 2) + wav(u, .001, 41, 1), w: 1.4 });
  const hz2 = haze(S, { z: -.17, y: G + .004, col: P.haze, seed: 9, th: .005, trans: .8, w: 1.4 });
  const ground = land(S, { z: o.groundZ ?? -.13, col: P.ground, trans: .2, top: u => G + .0015 + wav(u, .0012, 23, .4) + wav(u, .0006, 71, 2), w: 1.2, finish: { rim: .35 } });
  const front = land(S, { z: o.frontZ ?? -.035, col: P.front, trans: .03, top: o.frontTop || (u => G - .006 + wav(u, .002, 31, 1.2) + wav(u, .001, 83, .3)), w: 1.0, finish: { rim: .5 } });
  const hazes = [...hz, hz2];
  return { sky, far, far2, ground, front, hazes,
    drift(t, k = 1) { hazes.forEach((h, i) => { h.position.x = k * (t * (.004 + i * .002) * (i % 2 ? -1 : 1) + bob(t, .7 + i * .3, .002, i)); }); },
    paint(Q, p) { tint(far, mixc(P.far, Q.far, p)); tint(far2, mixc(P.far2, Q.far2, p)); hazes.forEach(h => tint(h, mixc(P.haze, Q.haze, p))); tint(ground, mixc(P.ground, Q.ground, p)); },
  };
}

// a dark row of oak crowns behind the visitors, so the figures of light read against shade (Mamre's grove)
function grove(S, { z = -.16, col = '#4a4560', top = .085, seed = 3, x = 0, w = .9 } = {}) {
  const R = mulberry(seed), b = [...Array(30)].map(() => [(R() - .5) * .8, .012 + R() * .02, .012 + R() * .014]);
  return land(S, { z, col, trans: .25, top: u => G + top * .55 + b.reduce((s, [bx, bh, bw]) => Math.max(s, bh * Math.exp(-(((u - bx) / bw) ** 2)) * 2), 0) + .003 * Math.sin(u * 90), x, w, ymax: .2, finish: { rim: .4 } });
}
// —— the tent from outside: four sheets of goat-hair cloth (the inner wall seen through the door, the middle panel, the side panels, the roof),
// each with its own seams. light([k1..k3]) turns each sheet to translucent gold from inside out; the seams burn brightest. Origin at the base centre.
export function tentOut(S, { x = 0, z = -.13, w = .14, h = .07, col = '#2a2140', inner = '#3a2f58', door = .2, closed = false } = {}) {
  const g = new THREE.Group(); g.position.set(x, G, z); S.scene.add(g);
  const dw = w * door, dh = h * .66;
  const roof = u => { const a = Math.abs(u) / (w * .5); return h * (a < .1 ? 1 - a * .8 : a < .55 ? .92 - (a - .1) * .32 + .06 * Math.sin((a - .1) / .45 * Math.PI) : .82 - (a - .55) * .62); };
  const outline = c => { c.beginPath(); c.moveTo(-w * .5, 0); for (let u = -w * .5; u <= w * .5 + 1e-6; u += w / 120) c.lineTo(u, roof(u)); c.lineTo(w * .5, 0); c.closePath(); };
  const doorPath = c => { c.beginPath(); c.moveTo(-dw / 2, 0); c.lineTo(-dw / 2, dh * .9); c.quadraticCurveTo(0, dh * 1.08, dw / 2, dh * .9); c.lineTo(dw / 2, 0); c.closePath(); };
  const seams = (c, x0, x1, n) => { c.fillStyle = '#fff'; for (let i = 1; i < n; i++) { const u = lerp(x0, x1, i / n); c.fillRect(u - w * .0035, 0, w * .007, h * 1.1); } };
  const ppm = Math.min(5000, 700 / w);
  const mkL = (dz, clip, n, glowA = .32) => {
    const m = mk(S.U, { w: w * 1.06, h: h * 1.1, y: h * .55, z: dz, col, trans: .12, ppm, shadow: dz > .002, finish: { rim: .5, under: .3 }, draw: c => {
      c.translate(0, -h * .55); c.save(); clip(c); c.clip(); outline(c); c.fill(); c.restore(); cut(c, () => { doorPath(c); c.fill(); });
    }, glowDraw: c => { c.translate(0, -h * .55); c.save(); clip(c); c.clip(); outline(c); c.clip(); c.fillStyle = `rgba(255,255,255,${glowA * .3})`; c.fillRect(-w, 0, w * 2, h * 1.2); seams(c, -w * .5, w * .5, n); c.restore();
      c.save(); c.strokeStyle = '#fff'; c.lineWidth = w * .012; doorPath(c); c.stroke(); c.restore(); }, glow: 2.4, glowCol: '#ffd98a', glowRes: .5 });
    m.material.userData.u.uGlowLit.value = 0; g.add(m); return m;
  };
  // L0: the inner wall seen through the door (a lit panel behind the opening)
  const L0 = mk(S.U, { w: dw * 1.5, h: dh * 1.2, y: dh * .55, z: -.008, col: inner, trans: .3, ppm: Math.min(5000, 400 / dw), shadow: false, finish: { rim: 0, under: 0 },
    draw: c => c.fillRect(-dw * .75, -dh * .6, dw * 1.5, dh * 1.2), glowDraw: c => { c.fillStyle = '#fff'; c.fillRect(-dw * .75, -dh * .6, dw * 1.5, dh * 1.2); }, glow: 2, glowCol: '#ffe6b0', glowRes: .3 });
  L0.material.userData.u.uGlowLit.value = 0; g.add(L0);
  const L1 = mkL(0, c => c.rect(-w * .24, -1, w * .48, 2), 4);
  const L2 = mkL(.0016, c => { c.rect(-w * .6, -1, w * .38, 2); c.rect(w * .22, -1, w * .38, 2); }, 9);
  const L3 = mkL(.0032, c => { c.moveTo(-w, h * .64); for (let u = -w * .6; u <= w * .6; u += w / 60) c.lineTo(u, h * .64 + h * .035 * Math.abs(Math.sin(u / w * 18))); c.lineTo(w, h * .64); c.lineTo(w, 2); c.lineTo(-w, 2); c.closePath(); }, 12, .4);
  // guy ropes and stakes, the front flaps of the door (tied back), and an optional closed flap
  const ropes = mk(S.U, { w: w * 1.5, h: h * 1.1, y: h * .5, z: .004, col: '#100d1a', trans: .05, shadow: false, ppm: Math.min(4000, 600 / w), finish: { rim: .3 }, draw: c => {
    c.translate(0, -h * .5); c.lineWidth = h * .012; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * w * .36, roof(s * w * .36) * .97); c.lineTo(s * w * .66, 0); c.stroke(); c.beginPath(); c.moveTo(s * w * .12, roof(s * w * .12) * .98); c.lineTo(s * w * .3, -h * .01); c.stroke(); c.fillRect(s * w * .66 - h * .01, -h * .02, h * .02, h * .05); }
  } });
  g.add(ropes);
  const flapPath = (c, s) => { c.beginPath(); c.moveTo(s * dw * .5, dh * .95); c.lineTo(s * dw * .82, dh * .95); c.quadraticCurveTo(s * dw * .78, dh * .4, s * dw * .62, 0); c.lineTo(s * dw * .5, 0); c.closePath(); };
  const flaps = mk(S.U, { w: dw * 2, h: dh * 1.1, y: dh * .5, z: .0045, col, trans: .1, shadow: false, ppm: Math.min(5000, 500 / dw), finish: { rim: .55, under: .3 }, draw: c => { c.translate(0, -dh * .5); flapPath(c, -1); c.fill(); flapPath(c, 1); c.fill(); } });
  g.add(flaps);
  let shut = null;
  if (closed) { shut = mk(S.U, { w: dw * 1.15, h: dh * 1.05, y: dh * .5, z: .0038, col: '#1d1730', trans: .15, shadow: false, ppm: Math.min(5000, 500 / dw), finish: { rim: .5, under: .3 }, draw: c => { c.translate(0, -dh * .5); doorPath(c); c.fill(); } }); g.add(shut); }
  const layers = [L1, L2, L3];
  const lit = col3('#ffd98a');
  return { g, L0, L1, L2, L3, flaps, shut, dw, dh, w, h, roof,
    inner(k, c = '#ffe6b0') { L0.material.userData.u.uGlowLit.value = k; L0.material.emissive.set(c); },
    light(ks) { layers.forEach((m, i) => { const k = clamp(ks[i] || 0); m.material.userData.u.uGlowLit.value = k; m.material.userData.u.uTrans.value = lerp(.12, .35, k); tint(m, '#' + col3(col).lerp(lit, k * .3).getHexString()); });
      const kf = clamp(ks[2] || 0); tint(flaps, '#' + col3(col).lerp(lit, kf * .6).getHexString()); flaps.material.userData.u.uTrans.value = lerp(.1, .8, kf); },
  };
}

// —— props ——
function jar(S, { x, z, s = .016, col = '#3b3440' }) {
  const m = mk(S.U, { w: s * 1.2, h: s * 1.5, ax: 0, ay: -s * .7, x, y: G + s * .7, z, col, trans: .08, ppm: 6000, finish: { rim: .5 }, draw: c => {
    c.translate(0, -s * .7); c.beginPath(); c.moveTo(-s * .12, s * 1.38); c.lineTo(s * .12, s * 1.38); c.quadraticCurveTo(s * .1, s * 1.2, s * .3, s * 1.05); c.bezierCurveTo(s * .55, s * .8, s * .5, s * .2, s * .2, 0);
    c.lineTo(-s * .2, 0); c.bezierCurveTo(-s * .5, s * .2, -s * .55, s * .8, -s * .3, s * 1.05); c.quadraticCurveTo(-s * .1, s * 1.2, -s * .12, s * 1.38); c.closePath(); c.fill();
  } });
  return S.add(m);
}
function basin(S, { x, z, w = .02, col = '#3b3440' }) {
  return lay(S, { w: w * 1.1, h: w * .4, x, y: G + w * .16, z, col, trans: .08, ppm: 6000, finish: { rim: .5 }, draw: c => { c.beginPath(); c.moveTo(-w * .5, w * .14); c.lineTo(w * .5, w * .14); c.quadraticCurveTo(w * .4, -w * .16, 0, -w * .16); c.quadraticCurveTo(-w * .4, -w * .16, -w * .5, w * .14); c.closePath(); c.fill(); } });
}
// the meal on a cloth: a low cloth, round flat breads, a dish and a bowl (dark clay grey, never terracotta)
export function meal(S, { x, z, w = .05 }) {
  const cloth = lay(S, { w: w * 1.1, h: w * .12, x, y: G + w * .02, z, col: '#d8cfc4', trans: .4, ppm: 5000, finish: { rim: .4 }, draw: c => { c.beginPath(); c.moveTo(-w * .5, -w * .04); c.lineTo(w * .5, -w * .04); c.lineTo(w * .45, w * .015); c.lineTo(-w * .45, w * .015); c.closePath(); c.fill(); } });
  const food = lay(S, { w: w * 1.1, h: w * .25, x, y: G + w * .07, z: z + .002, col: '#4a4048', trans: .1, ppm: 5000, finish: { rim: .5 }, draw: c => {
    c.translate(0, -w * .05);
    for (const bx of [-.3, -.17]) { c.beginPath(); c.ellipse(bx * w, w * .045, w * .07, w * .028, 0, 0, TAU); c.fill(); }
    c.beginPath(); c.moveTo(-w * .02, w * .03); c.lineTo(w * .16, w * .03); c.quadraticCurveTo(w * .14, w * .085, w * .07, w * .09); c.quadraticCurveTo(0, w * .085, -w * .02, w * .03); c.fill();
    c.beginPath(); c.moveTo(w * .22, w * .03); c.lineTo(w * .34, w * .03); c.lineTo(w * .36, w * .1); c.lineTo(w * .2, w * .1); c.closePath(); c.fill();
  } });
  return { cloth, food };
}
// the corral: a fence of poles, three head of cattle and a small calf (side views, the heads visible)
function corral(S, { x, z, w = .1 }) {
  const beast = (c, cx, s, f = 1) => {
    c.save(); c.translate(cx, G); c.scale(f * s, s);
    c.beginPath(); c.ellipse(0, .55, .42, .2, 0, 0, TAU); c.fill();
    for (const lx of [-.32, -.2, .22, .32]) c.fillRect(lx - .03, 0, .06, .5);
    c.beginPath(); c.moveTo(.32, .66); c.quadraticCurveTo(.5, .78, .62, .6); c.lineTo(.62, .48); c.quadraticCurveTo(.5, .46, .38, .5); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(.5, .72); c.quadraticCurveTo(.55, .85, .6, .82); c.lineTo(.55, .7); c.fill();
    c.lineWidth = .035; c.beginPath(); c.moveTo(-.42, .6); c.quadraticCurveTo(-.5, .45, -.47, .28); c.stroke();
    c.restore();
  };
  const herd = lay(S, { w: w * 1.3, h: .06, x, y: G + .02, z: z - .012, col: '#4a4456', trans: .1, ppm: 3500, finish: { rim: .45 }, draw: c => {
    c.translate(-x, -(G + .02)); beast(c, x - w * .3, .032, 1); beast(c, x + w * .02, .03, -1); beast(c, x + w * .32, .031, 1);
  } });
  const calf = lay(S, { w: .04, h: .04, x: x + w * .12, y: G + .015, z: z - .006, col: '#3a3446', trans: .1, ppm: 6000, finish: { rim: .55 }, draw: c => { c.translate(-(x + w * .12), -(G + .015)); beast(c, x + w * .12, .02, -1); } });
  const fence = lay(S, { w: w * 1.2, h: .04, x, y: G + .012, z, col: '#1c1826', trans: .05, ppm: 4000, finish: { rim: .5 }, draw: c => {
    c.translate(-x, -(G + .012)); for (let i = 0; i <= 8; i++) { const px = x - w * .55 + i * w * 1.1 / 8; c.fillRect(px - .0012, G - .002, .0024, .024 + (i % 2) * .002); }
    c.fillRect(x - w * .57, G + .016, w * 1.14, .0022); c.fillRect(x - w * .57, G + .007, w * 1.14, .002);
  } });
  return { herd, calf, fence, railY: G + .017 };
}

// —— the cast ——
export const ABRAHAM = (S, o = {}) => { const A = human(S.U, { h: .072, z: -.085, pose: 'old', col: '#0e0b18', rim: .7, staff: true, beard: true, ...o }); S.scene.add(A.g); return A; };
export const SARA = (S, o = {}) => { const A = human(S.U, { h: .066, z: -.1, pose: 'sit', col: '#0e0b18', rim: .6, veil: true, ...o }); S.scene.add(A.g); return A; };
export const CLAWD = (S, o = {}) => { const C = clawd(S.U, { u: .0026, z: -.065, glow: .45, ...o }); S.scene.add(C.g); return C; };
export const THREE_FIGS = (S, { xs, z = -.12, h = .075, pose = 'stand', y = G }) => xs.map(x => { const F = lightFig(S.U, { h, z, pose }); S.scene.add(F.g); F.set({ x, y }); return F; });
const runY = (t, f = 9, a = .0012) => Math.abs(Math.sin(t * f)) * a;

// —— the paper title: a cream strip hung on two threads, cut-out letters; it drops in, sways, and is pulled up. Placed relative to the camera,
// just in front of the layer zFront, scaled so it always spans the same part of the frame. ——
function titleHang(S, { t0, t1, zFront, fy = .1, span = .78 }) {
  const W = .1, Hh = .036, th = .1;
  const m = lay(S, { w: W, h: Hh + th, ax: 0, ay: (Hh + th) / 2, z: 0, col: '#eadcc0', trans: .45, shadow: false, recv: false, ppm: 10000, finish: { rim: .35, under: .25 }, draw: x => {
    x.translate(0, -th / 2);
    x.beginPath(); x.moveTo(-W / 2 + .001, -Hh / 2); x.lineTo(W / 2 - .001, -Hh / 2); x.lineTo(W / 2 - .0005, Hh / 2); x.lineTo(-W / 2 + .0005, Hh / 2); x.closePath(); x.fill();
    x.fillRect(-W * .36 - .0002, Hh / 2 - .001, .0004, th + .002); x.fillRect(W * .36 - .0002, Hh / 2 - .001, .0004, th + .002);
    cut(x, () => {
      text(x, 'LA VISITA EN MAMRE', 0, .0052, .0084, 'Cinzel', { weight: 800, fill: '#000' });
      x.fillRect(-.012, -.0016, .024, .0004);
      text(x, 'Génesis 18:1–15', 0, -.0094, .0076, 'Playfair', { weight: 'italic 600', fill: '#000' });
    });
  }, glowDraw: x => { x.fillStyle = '#fff'; x.translate(0, -th / 2); x.fillRect(-W / 2, -Hh / 2, W, Hh); }, glow: .35, glowCol: '#f3e4c4', glowRes: .2 });
  const plate = mk(S.U, { w: W * .96, h: Hh * .9, x: 0, y: -th - Hh / 2 + (Hh + th) / 2, z: -.0004, col: '#1c1530', trans: .05, shadow: false, recv: false, ppm: 3000, finish: { rim: 0, under: 0 }, draw: x => x.fillRect(-W * .48, -Hh * .45, W * .96, Hh * .9) });
  plate.position.set(0, -th - Hh / 2, -.0004); m.add(plate);
  return t => {
    const c = S.cam.position, d = c.z - zFront - .004, hh = .4617 * d / 2, s = d * .26 * span / W;
    m.scale.setScalar(s);
    const drop = back(seg(t, t0, t0 + .75), 1.3), up = ei(seg(t, t1 - .5, t1));
    const yfin = c.y + hh * (1 - 2 * fy) + th * s, ystart = c.y + hh + (th + Hh) * s + .003;
    m.position.set(c.x, lerp(ystart, yfin, drop) + up * (ystart - yfin), c.z - d);
    m.rotation.z = bob(t, 2.6, .05) * Math.exp(-Math.max(0, t - t0 - .5) * .9) + bob(t, 1.3, .006);
    m.visible = t > t0 && t < t1;
  };
}

// —— a dark gradient over the subtitle band, held in front of the camera ——
function bandShade(S) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    uniforms: { k: { value: .6 }, col: { value: new THREE.Color('#07050f') } }, transparent: true, depthWrite: false, depthTest: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 vUv; uniform float k; uniform vec3 col; void main(){ float a = k * smoothstep(0., .6, 1. - vUv.y); gl_FragColor = vec4(col, a); }',
  }));
  m.renderOrder = 50; m.frustumCulled = false; S.scene.add(m);
  const fw = new THREE.Vector3(), up = new THREE.Vector3();
  return k => {
    const dd = .03; S.cam.updateMatrixWorld(); S.cam.getWorldDirection(fw); up.set(0, 1, 0).applyQuaternion(S.cam.quaternion);
    const vh = .4617 * dd, bh = vh * .34;
    m.scale.set(.26 * dd * 1.1, bh, 1); m.quaternion.copy(S.cam.quaternion);
    m.position.copy(S.cam.position).addScaledVector(fw, dd).addScaledVector(up, -vh / 2 + bh / 2);
    m.material.uniforms.k.value = k; m.visible = k > .01;
  };
}
const withBand = (fn, k) => E => { const s = fn(E); const sh = bandShade(s.S); const u = s.update; s.update = function (t) { u.call(this, t); sh(typeof k === 'function' ? k(t, E) : k); }; return s; };
// a level camera at distance d from depth zf, x = cx, ground line at fraction f from the top
const cam = (S, t, { cx, d, zf, f = .66, lift = 0, o = {} }) => { const cy = camY(G, f, d); aim(S.cam, [cx, cy, zf + d, cx, cy + lift, zf], t, { hand: .0003, ...o }); };

// ======================================================================================================================
// S1 the hook: the door of the tent seen from inside. Dark cloth, the white noon outside, haze, three figures of light far off.
// Abraham sits on the threshold, lifts his head, rises on his staff and runs out into the light; Clawd fans himself beside him, starts, and runs after.
const DOOR1 = { x: .004, w: .056, h: .07, z: -.05 };
export function _S1(E) {
  const { H } = E;
  const P = PAL.noon, S = stage({ ...NOON_ST, light: [DOOR1.x, G + .03, -.1], lightR: .07, floor: .18, amb: .35, key: 1.0 });
  const M = mamre(S, P, { groundZ: -.12, frontZ: -.09, frontTop: () => G - .03 });
  oak(S, { x: .03, z: -.23, h: .1, col: '#6e6884', seed: 6, trans: .3 });
  const F = THREE_FIGS(S, { xs: [.012, .028, .044], z: -.2, h: .05 });
  // the inside: the front wall with the door cut out, its seams, the door flaps, the poles, the awning, the floor
  const wall = lay(S, { w: .5, h: .5, y: .1, z: DOOR1.z, col: '#241b3e', trans: .35, ppm: 1400, finish: { rim: .55, under: .4 }, draw: c => {
    c.translate(0, -.1); c.fillRect(-.25, -.25, .5, .5);
    for (let i = -6; i <= 6; i++) { const u = DOOR1.x + i * .024; if (Math.abs(u - DOOR1.x) < DOOR1.w * .55) continue; cut(c, () => c.fillRect(u - .0004, -.25, .0008, .5)); }
    cut(c, () => { c.beginPath(); c.moveTo(DOOR1.x - DOOR1.w / 2, G - .02); c.lineTo(DOOR1.x - DOOR1.w / 2, G + DOOR1.h * .9); c.quadraticCurveTo(DOOR1.x, G + DOOR1.h * 1.08, DOOR1.x + DOOR1.w / 2, G + DOOR1.h * .9); c.lineTo(DOOR1.x + DOOR1.w / 2, G - .02); c.closePath(); c.fill(); });
  } });
  const flapL = lay(S, { w: .04, h: .1, x: DOOR1.x - DOOR1.w / 2 - .004, y: G + .045, z: DOOR1.z + .004, col: '#1a1430', trans: .25, ppm: 4000, finish: { rim: .6, under: .3 }, draw: c => {
    c.beginPath(); c.moveTo(-.02, .05); c.lineTo(.016, .05); c.quadraticCurveTo(.004, .0, .012, -.05); c.lineTo(-.02, -.05); c.closePath(); c.fill(); } });
  const flapR = lay(S, { w: .04, h: .1, x: DOOR1.x + DOOR1.w / 2 + .004, y: G + .045, z: DOOR1.z + .004, col: '#1a1430', trans: .25, ppm: 4000, finish: { rim: .6, under: .3 }, draw: c => {
    c.beginPath(); c.moveTo(.02, .05); c.lineTo(-.016, .05); c.quadraticCurveTo(-.004, .0, -.012, -.05); c.lineTo(.02, -.05); c.closePath(); c.fill(); } });
  const awn = lay(S, { w: .5, h: .2, y: G + .165, z: -.036, col: '#0d0a1a', trans: .1, ppm: 1600, finish: { rim: .55, under: .4 }, draw: c => {
    c.beginPath(); c.moveTo(-.25, .1); c.lineTo(.25, .1); c.lineTo(.25, -.07);
    for (let u = .25; u >= -.25; u -= .003) c.lineTo(u, -.088 + .006 * Math.abs(Math.sin(u * 60)) + .002 * Math.sin(u * 230)); c.closePath(); c.fill(); } });
  const floor = land(S, { z: -.042, col: '#0d0a1a', trans: .05, top: u => G - .005 + wav(u, .0012, 40, 1), w: .6, finish: { rim: .4 } });
  // the cast
  const Asit = ABRAHAM(S, { pose: 'sit', h: .048, z: -.046, staff: false });
  const Ast = ABRAHAM(S, { z: -.046, h: .048 });
  const Arun = ABRAHAM(S, { pose: 'run', z: -.046, h: .048, staff: false });
  const C = CLAWD(S, { u: E.cu ?? .0022, z: -.041 });
  const title = titleHang(S, { t0: H.titulo, t1: H.l02 + 1.6, zFront: -.034, fy: .05 });
  const up = H.levanta, run = H.corre, white = col3('#e8e2ee'), dark = col3('#0e0b18');
  return { S, C, Arun, F, update(t) {
    const d = lerp(.36, .325, eio(seg(t, 0, E.T0 + E.dur + .3))), cx = lerp(-.012, -.004, eio(seg(t, 0, E.dur)));
    cam(S, t, { cx, d, zf: DOOR1.z, f: .62 });
    M.drift(t);
    // Abraham: sits (head lifts on his name) → rises on the staff → runs out, the contour burning white
    const lift = ss(seg(t, .25, .8)), standing = t >= up, running = t >= run;
    Asit.g.visible = !standing; Ast.g.visible = standing && !running; Arun.g.visible = running;
    Asit.set({ x: DOOR1.x - .017, y: G - .003, rot: lerp(.08, -.04, lift), a: .5 });
    const rise = eo(seg(t, up, up + .45));
    Ast.set({ x: DOOR1.x - .014 + rise * .002, y: G - .003 - .006 * (1 - rise), rot: lerp(.1, .02, rise), a: lerp(.6, .25, rise) });
    const r = seg(t, run, E.T0 + E.dur), rz = lerp(-.046, -.15, eio(r) * .9 + r * .1), rx = DOOR1.x - .012 + r * .02;
    Arun.g.position.z = rz; Arun.set({ x: rx, y: G - .003 + runY(t, 10, .0016), rot: -.12 + bob(t, 10, .03), a: .6 + bob(t, 10, .7) });
    const burn = ss(seg(t, run + .25, run + 1.2)); Arun.tint('#' + dark.clone().lerp(white, burn * .75).getHexString());
    // Clawd: fans himself, starts when Abraham rises, then runs after him toward the door
    const start = seg(t, up - .05, up + .25), jump = Math.sin(Math.PI * start) * .006;
    const go = seg(t, run + .2, E.T0 + E.dur), moving = go > 0 && go < 1;
    const fan = t < up ? 1.3 + Math.sin(t * 13) * .45 : 0;
    C.g.position.z = lerp(-.041, -.07, eio(go));
    const cxw = lerp(-.026, DOOR1.x - .002, eio(go));
    C.set({ x: cxw, y: G - .004 + jump + (moving ? runY(t, 13, .0014) : 0), aR: fan, aL: start > 0 && start < 1 ? 1.6 : 0, walk: t * 14, stride: moving ? .5 : 0,
      look: t < up ? lerp(.3, .9, lift) : 1, blink: blinkAt(t, 2.8, .6), k: 1 });
    F.forEach(f => f.set({ x: f.g.position.x, y: G, k: lerp(.55, .8, ss(seg(t, run - .4, run + 1))) }));
    setL(S, DOOR1.x - .03, G + .03, lerp(.05, .07, seg(t, 0, E.dur)), 1.1, '#fff1dc');
    title(t);
    this._f = fsOf(S, -.046);
  }, post() { return { focus: this._f, aper: 4, maxCoc: 4, bloom: blo(.42, 1.0) }; }, grade() { return G_IN; } };
}

// S2 the oaks at noon: a lateral travel at Abraham's pace; the tent dark on the left, big oaks frame the edges, the haze barely moves.
function _S2(E) {
  const P = PAL.noon, S = stage(NOON_ST);
  const M = mamre(S, P);
  tentOut(S, { x: -.11, z: -.16, w: .12, h: .055, col: P.tent });
  oak(S, { x: -.03, z: -.17, h: .085, col: P.oakFar, seed: 4, trans: .3 }); oak(S, { x: .09, z: -.18, h: .09, col: P.oakFar, seed: 7, trans: .3 });
  oak(S, { x: -.088, z: -.045, h: .16, col: '#15121f', seed: 11, spread: .8, ppm: 2200 }); oak(S, { x: .118, z: -.045, h: .17, col: '#15121f', seed: 13, spread: .8, ppm: 2200 });
  const F = THREE_FIGS(S, { xs: [.12, .137, .154], z: -.2, h: .05 });
  const A = ABRAHAM(S, { pose: 'run', z: -.085, h: .066, staff: false });
  const C = CLAWD(S, { u: .0024, z: -.072 });
  return { S, update(t) {
    const k = seg(t, E.T0, E.T0 + E.dur), ax = lerp(-.04, .07, k);
    cam(S, t, { cx: ax - .008, d: .5, zf: -.085, f: .66 });
    M.drift(t, .4);
    A.set({ x: ax, y: G + runY(t, 10, .0016), rot: -.1 + bob(t, 10, .03), a: .6 + bob(t, 10, .7) });
    C.set({ x: ax - .036, y: G + runY(t, 18, .0018), walk: t * 18, stride: .55, look: .9, aL: .3 + bob(t, 18, .2), aR: .3 - bob(t, 18, .2), blink: blinkAt(t, 3.1, .2), k: 1 });
    F.forEach(f => f.set({ x: f.g.position.x, y: G, k: .9 }));
    this._f = fsOf(S, -.08);
  }, post() { return { focus: this._f, aper: 5, maxCoc: 5, bloom: blo(.35, 1.05) }; }, grade() { return G_NOON; } };
}

// S3 he bows down: a low fixed frame from behind Abraham; the three figures of light stand above him and draw a white edge on his back.
// On «agua» a thin falling line of light into the basin at their feet. Clawd stops dead behind him, still.
function _S3(E) {
  const { H } = E;
  const P = PAL.noon, S = stage({ ...NOON_ST, light: [-.04, G + .12, -.14], lightR: .2 });
  const M = mamre(S, P);
  oak(S, { x: .05, z: -.16, h: .2, col: '#2c283c', seed: 17, holes: 70, spread: 1.1, ppm: 2400, trans: .15 });
  grove(S, { z: -.15 });
  const F = THREE_FIGS(S, { xs: [.026, .052, .078], z: -.125, h: .085 });
  const halo = glow(.14, .16, '#fff2d6', 1.6); halo.position.set(.054, G + .045, -.13); S.add(halo);
  const A = ABRAHAM(S, { pose: 'bow', z: -.09, h: .078, staff: false, rim: .95, rimCol: 'rgba(255,248,230,.95)' });
  const C = CLAWD(S, { u: .002, z: -.075 });
  const J = jar(S, { x: .058, z: -.112, s: .012 }); basin(S, { x: .066, z: -.108, w: .015 });
  const water = soft(.004, .016, '#fff4dc', { wx: .5, wy: .95, py: 3 }); water.position.set(.064, G + .011, -.109); S.add(water);
  return { S, update(t) {
    const d = .6, cx = .021, cy = camY(G, .7, d);
    aim(S.cam, [cx, cy - .006, -.09 + d, cx, cy + .004, -.09], t, { hand: .0002 });
    M.drift(t, .3);
    const bowIn = eo(seg(t, E.T0 - .1, E.T0 + .5));
    A.set({ x: -.006, y: G - .001 + (1 - bowIn) * .004, a: 1.25 });
    C.set({ x: -.04, y: G, look: .9, blink: 1, k: .25 });
    const aq = ss(seg(t, H.agua - .2, H.agua + .4));
    J.rotation.z = lerp(0, -.5, aq); water.userData.set(aq * 1.4, aq);
    const lk = lerp(.6, .85, ss(seg(t, E.T0, E.T0 + E.dur)));
    F.forEach(f => f.set({ x: f.g.position.x, y: G, k: lk })); halo.userData.set(0);
    this._f = fsOf(S, -.1);
  }, post() { return { focus: this._f, aper: 5, maxCoc: 5, bloom: blo(.3, 1.1) }; }, grade() { return G_NOON; } };
}

// S4 bread and calf: one long sheet with two places. Left, the tent lit inside and Sara kneading; right, the corral. Pan left → right with a rack focus.
// Abraham runs from the tent to the corral; Clawd runs after him and hangs from the fence, panting. He touches nothing.
function _S4(E) {
  const { H } = E;
  const P = PAL.noon, S = stage(NOON_ST);
  const M = mamre(S, P);
  const T = tentOut(S, { x: -.075, z: -.13, w: .12, h: .068, col: P.tent, inner: '#6a5a86', door: .3 });
  const Sa = SARA(S, { z: -.1335, h: .036, two: true });
  lay(S, { w: .02, h: .008, x: -.058, y: G + .003, z: -.1325, col: '#2a2236', trans: .1, ppm: 8000, finish: { rim: .5 }, draw: c => { c.beginPath(); c.moveTo(-.009, .003); c.lineTo(.009, .003); c.lineTo(.006, -.003); c.lineTo(-.006, -.003); c.closePath(); c.fill(); } });
  corral(S, { x: .095, z: -.1, w: .09 });
  const A = ABRAHAM(S, { pose: 'run', z: -.105, h: .066, staff: false });
  const C = CLAWD(S, { u: .0024, z: -.088 });
  oak(S, { x: .02, z: -.19, h: .1, col: P.oakFar, seed: 5, trans: .3 });
  return { S, update(t) {
    const k = eio(seg(t, E.T0, E.T0 + E.dur));
    cam(S, t, { cx: lerp(-.062, .082, eio(seg(t, H.sara1 + .15, E.T0 + E.dur))), d: .5, zf: -.1, f: .66 });
    M.drift(t, .4);
    T.inner(1.1, '#fff0d6');
    const kn = Math.sin(t * 7);
    Sa.set({ x: -.071, y: G, rot: .06 + kn * .02, a: 1.0 + kn * .2, a2: .9 - kn * .2 });
    const r = seg(t, E.T0, H.becerro + .2), ax = lerp(-.05, .105, eio(r)), arrived = r >= 1;
    A.set({ x: ax, y: G + (arrived ? 0 : runY(t, 10, .0016)), rot: arrived ? -.05 : -.1 + bob(t, 10, .03), a: arrived ? .8 : .6 + bob(t, 10, .7) });
    const cr = seg(t, H.sara1 + .1, H.becerro + .1), cxw = lerp(-.104, .058, eio(cr)), on = cr >= 1, hang = ss(seg(t, H.becerro + .1, H.becerro + .35));
    C.set({ x: cxw, y: G + (on ? hang * .004 : runY(t, 16, .0016)), walk: t * 16, stride: on ? 0 : .5, aL: on ? 2.3 * hang : .3, aR: on ? 2.3 * hang : .3,
      look: on ? .6 : .9, blink: blinkAt(t, 2.6, .9), k: 1, s: 1 + (on ? .02 * Math.sin(t * 14) : 0) });
    this._f = lerp(fsOf(S, -.13), fsOf(S, -.1), ss(seg(t, H.sara1 + .4, H.becerro)));
  }, post() { return { focus: this._f, aper: 7, maxCoc: 6, bloom: blo(.32, 1.05) }; }, grade() { return G_NOON; } };
}

// S5 under the oak: the crown fills the top half; the three figures of light sit around a cloth with bread, a dish and a bowl;
// Abraham stands beside them on his staff; Clawd sits among the roots on Abraham's side. Slow dolly back; in the silence, everything stops.
function _S5(E) {
  const { H } = E;
  const P = PAL.noon, S = stage({ ...NOON_ST, light: [.01, G + .1, -.14], lightR: .3 });
  const M = mamre(S, P);
  const tree = oak(S, { x: -.01, z: -.14, h: .24, col: '#1c1a2c', seed: 21, holes: 120, spread: 1.15, ppm: 2200, trans: .15 });
  land(S, { z: -.075, col: '#16131f', trans: .05, top: u => G - .004 + .006 * Math.exp(-(((u + .05) / .02) ** 2)) + .002 * Math.sin(u * 140), w: .5, finish: { rim: .5 } });
  const F = THREE_FIGS(S, { xs: [.0, .022, .044], z: -.112, h: .062, pose: 'sit' });
  meal(S, { x: .022, z: -.098, w: .05 });
  const A = ABRAHAM(S, { z: -.095, h: .07 });
  const C = CLAWD(S, { u: .0024, z: -.07 });
  const s1 = H.silencio1, still = t => (t > s1 ? s1 : t);
  return { S, update(t) {
    const tm = still(t), k = eio(seg(tm, E.T0, s1)), d = lerp(.54, .6, k);
    cam(S, t, { cx: 0, d, zf: -.1, f: .66, o: { hand: t > s1 ? 0 : .0003 } });
    M.drift(tm, .4);
    const wind = ss(seg(tm, H.comer - .3, H.comer + .2)) * (1 - ss(seg(t, s1 - .2, s1 + .1)));
    tree.rotation.z = bob(tm, 3.1, .004) * wind; tree.position.x = -.01 + bob(tm, 2.3, .0008) * wind;
    A.set({ x: -.022, y: G, a: .3 });
    C.set({ x: -.048, y: G - .002, look: .9, blink: t > s1 ? 1 : blinkAt(t, 3.6, .3), k: .5, tuck: .3 });
    const kk = lerp(.75, .6, ss(seg(t, s1, s1 + .6)));
    F.forEach(f => f.set({ x: f.g.position.x, y: G, k: kk }));
    setL(S, .01, G + .1, .3, lerp(1, .85, ss(seg(t, s1, s1 + .6))));
    this._f = fsOf(S, -.1);
  }, post() { return { focus: this._f, aper: 5, maxCoc: 5, bloom: blo(.38, 1.0) }; }, grade() { return G_NOON; } };
}

// S6 «¿Dónde está Sara?»: from the meal back across the clearing to the tent; rack focus from the cloth to the tent door on «Sara». Clawd turns his head.
function _S6(E) {
  const { H } = E;
  const P = PAL.noon, S = stage(NOON_ST);
  const M = mamre(S, P);
  const T = tentOut(S, { x: .012, z: -.2, w: .13, h: .062, col: P.tent });
  oak(S, { x: -.07, z: -.06, h: .2, col: '#15121f', seed: 31, spread: .7, ppm: 2200, holes: 90 });
  meal(S, { x: .02, z: -.055, w: .05 });
  const A = ABRAHAM(S, { z: -.085, h: .07 });
  const C = CLAWD(S, { u: .0024, z: -.068 });
  return { S, update(t) {
    const k = eio(seg(t, E.T0, E.T0 + E.dur));
    cam(S, t, { cx: lerp(-.002, .004, k), d: lerp(.44, .42, k), zf: -.085, f: .64 });
    M.drift(t, .4);
    A.set({ x: .034, y: G, a: .3 });
    const turn = ss(seg(t, H.donde - .3, H.donde + .3));
    C.set({ x: -.022, y: G, look: lerp(.8, .1, turn), blink: blinkAt(t, 3.2, .5), k: .9 });
    T.inner(0);
    this._f = lerp(fsOf(S, -.06), fsOf(S, -.2), ss(seg(t, H.donde - .2, H.donde + .5)));
  }, post() { return { focus: this._f, aper: 9, maxCoc: 8, bloom: blo(.32, 1.05) }; }, grade() { return G_NOON; } };
}

// S7 the promise: Abraham in profile before the three figures; their light grows together (none more than another) and draws white on his beard and staff.
function _S7(E) {
  const { H } = E;
  const P = PAL.noon, S = stage({ ...NOON_ST, light: [.04, G + .05, -.14], lightR: .22 });
  const M = mamre(S, P);
  oak(S, { x: .06, z: -.17, h: .2, col: '#2c283c', seed: 19, holes: 70, spread: 1.1, ppm: 2400, trans: .15 });
  grove(S, { z: -.16, seed: 5 });
  const F = THREE_FIGS(S, { xs: [.028, .056, .084], z: -.14, h: .078 });
  const halo = glow(.16, .16, '#fff2d6', 1.6); halo.position.set(.055, G + .045, -.145); S.add(halo);
  const A = ABRAHAM(S, { z: -.095, h: .074, rim: .95, rimCol: 'rgba(255,250,236,.95)' });
  const C = CLAWD(S, { u: .0022, z: -.065 });
  return { S, update(t) {
    const k = eio(seg(t, E.T0, E.T0 + E.dur));
    cam(S, t, { cx: .022, d: lerp(.56, .5, k), zf: -.09, f: .66 });
    M.drift(t, .3);
    A.set({ x: .002, y: G, a: .28 });
    C.set({ x: -.02, y: G, look: .7, blink: 1, k: .25 });
    const g = lerp(.55, 1, ss(seg(t, H.hijo - .6, H.hijo + .4)));
    F.forEach(f => f.set({ x: f.g.position.x, y: G, k: g })); halo.userData.set(0);
    setL(S, -.04, G + .12, .2, .9);
    this._f = fsOf(S, -.095);
  }, post() { return { focus: this._f, aper: 5, maxCoc: 5, bloom: blo(.3, 1.1) }; }, grade() { return G_NOON; } };
}

// S8 behind the door: inside the tent, the side wall is a screen lit by noon; on it, the soft shadows of Abraham and the three visitors.
// Sara sits in the half-dark by the door; on «se rió» her head goes down and her shoulders move once, a hand near her mouth. No sound, no grimace.
// Clawd, small, on the other side of the centre pole, watches the shadows, not her.
function _S8(E) {
  const { H } = E;
  const S = stage({ light: [.0, G + .05, -.14], lightR: .2, lightCol: '#fff2dc', key: .7, keyCol: '#efe6ff', amb: .3, ambCol: '#6a5c8a', floor: .25, shadowR: 4 });
  S.add(skyPanel({ w: 1, h: 1, y: .1, z: -.2, gain: 1, stops: [[0, '#3a2f58'], [1, '#2a2140']] }));
  lay(S, { w: .4, h: .3, y: G + .06, z: -.14, col: '#5a4c80', trans: .95, ppm: 1600, shadow: false, finish: { rim: 0, under: 0 }, draw: c => { c.fillRect(-.2, -.15, .4, .3); } });
  lay(S, { w: .4, h: .3, y: G + .06, z: -.139, col: '#2a2140', trans: .3, ppm: 1600, shadow: false, finish: { rim: .3 }, draw: c => { for (let i = -8; i <= 8; i++) c.fillRect(i * .022 - .0007, -.15, .0014, .3); } });
  const sh = shadowSheet(S, { w: .2, h: .12, x: .04, y: G + .045, z: -.1385, col: '#1a1230', op: .72, draw: c => {
    const fig = (cx, s) => { c.beginPath(); c.moveTo(cx - .17 * s, -.05); c.bezierCurveTo(cx - .15 * s, -.05 + .3 * s, cx - .15 * s, -.05 + .55 * s, cx - .15 * s, -.05 + .7 * s); c.quadraticCurveTo(cx, -.05 + .84 * s, cx + .15 * s, -.05 + .7 * s); c.bezierCurveTo(cx + .15 * s, -.05 + .5 * s, cx + .17 * s, -.05 + .3 * s, cx + .2 * s, -.05); c.closePath(); c.fill(); c.beginPath(); c.ellipse(cx, -.05 + .9 * s, .07 * s, .085 * s, 0, 0, TAU); c.fill(); };
    fig(.0, .085); fig(.026, .085); fig(.052, .085);
    const ax = -.035, s = .085; c.beginPath(); c.moveTo(ax - .19 * s, -.05); c.bezierCurveTo(ax - .22 * s, -.05 + .3 * s, ax - .2 * s, -.05 + .5 * s, ax - .14 * s, -.05 + .66 * s); c.quadraticCurveTo(ax - .1 * s, -.05 + .8 * s, ax + .05 * s, -.05 + .8 * s);
    c.quadraticCurveTo(ax + .14 * s, -.05 + .74 * s, ax + .13 * s, -.05 + .62 * s); c.bezierCurveTo(ax + .15 * s, -.05 + .4 * s, ax + .21 * s, -.05 + .2 * s, ax + .21 * s, -.05); c.closePath(); c.fill();
    c.beginPath(); c.arc(ax + .05 * s, -.05 + .875 * s, .09 * s, 0, TAU); c.fill(); c.fillRect(ax + .23 * s, -.05, .025 * s, 1.0 * s);
  } });
  lay(S, { w: .4, h: .2, y: G + .16, z: -.07, col: '#0d0a1a', trans: .1, ppm: 1600, finish: { rim: .5, under: .4 }, draw: c => {
    c.beginPath(); c.moveTo(-.2, .1); c.lineTo(.2, .1); c.lineTo(.2, -.05); for (let u = .2; u >= -.2; u -= .003) c.lineTo(u, -.07 + .02 * Math.cos(u * 22) ** 2 + .002 * Math.sin(u * 200)); c.closePath(); c.fill(); } });
  lay(S, { w: .2, h: .3, x: -.14, y: G + .06, z: -.12, col: '#1a1430', trans: .3, ppm: 1800, finish: { rim: .55, under: .3 }, draw: c => { c.fillRect(-.1, -.15, .2, .3); cut(c, () => c.fillRect(.07, -.065, .012, .13)); } });
  const slit = soft(.018, .15, '#fff2d8', { wx: .45, wy: .9, py: 4 }); slit.position.set(-.064, G + .06, -.119); S.add(slit);
  lay(S, { w: .01, h: .3, x: .004, y: G + .1, z: -.085, col: '#0b0814', trans: .05, ppm: 3000, finish: { rim: .55 }, draw: c => c.fillRect(-.0035, -.15, .007, .3) });
  land(S, { z: -.05, col: '#0d0a1a', trans: .05, top: u => G - .004 + wav(u, .001, 40, 1), w: .5, finish: { rim: .4 } });
  land(S, { z: -.1, col: '#2a2140', trans: .15, top: () => G + .001, w: .4, finish: { rim: .3 } });
  const Sa = SARA(S, { z: -.092, h: .062, two: true, rim: .9, rimCol: 'rgba(235,220,255,.9)' });
  const C = CLAWD(S, { u: .0019, z: -.078 });
  return { S, update(t) {
    const k = eio(seg(t, E.T0, E.T0 + E.dur));
    cam(S, t, { cx: lerp(.006, .004, k), d: lerp(.42, .39, k), zf: -.092, f: .64 });
    const laugh = seg(t, H.rio - .1, H.rio + .9), head = ss(seg(t, H.rio - .1, H.rio + .3)) * (1 - .6 * ss(seg(t, H.rio + 1.4, H.rio + 2.2))), hand = ss(seg(t, H.rio - .1, H.rio + .3)) * (1 - ss(seg(t, H.rio + .9, H.rio + 1.4)));
    const sh1 = Math.sin(Math.PI * clamp(laugh * 2)) * .0012 * (laugh < .5 ? 1 : 0);
    const age = ss(seg(t, H.noventa - .2, H.noventa + .6));
    Sa.set({ x: -.016, y: G + .001 + sh1, rot: -.04 - head * .1 - age * .06, a: lerp(.45, 1.95, hand), a2: .45 });
    C.set({ x: .026, y: G + .001, look: .4, blink: blinkAt(t, 3.4, 1.1), k: .5 });
    slit.userData.set(.9);
    sh.position.x = .04 + bob(t, .9, .0012);
    this._f = fsOf(S, -.092);
  }, post() { return { focus: this._f, aper: 6, maxCoc: 5, bloom: blo(.38, 1.0) }; }, grade() { return G_IN; } };
}

// S9 «¿Por qué se ha reído Sara?»: outside, Abraham turns his head to the tent; the figures at the right. Pan from the figures to the tent;
// silence 2: the tent alone, the door shut, nothing moves. Clawd beside the door, outside, still.
function _S9(E) {
  const { H } = E;
  const P = PAL.noon, S = stage(NOON_ST);
  const M = mamre(S, P);
  tentOut(S, { x: -.042, z: -.135, w: .13, h: .075, col: P.tent, closed: true });
  grove(S, { z: -.15, seed: 7, x: .2, w: .3 });
  const F = THREE_FIGS(S, { xs: [.07, .09, .11], z: -.125, h: .062 });
  const A = ABRAHAM(S, { z: -.098, h: .07 });
  const C = CLAWD(S, { u: .0024, z: -.075 });
  const s2 = H.silencio2, still = t => (t > s2 ? s2 : t);
  return { S, update(t) {
    const tm = still(t), k = eio(seg(tm, E.T0 + .2, s2 - .1));
    cam(S, t, { cx: lerp(.05, -.02, k), d: .56, zf: -.1, f: .66, o: { hand: t > s2 ? 0 : .0003 } });
    M.drift(tm, .4);
    const turn = ss(seg(tm, H.l12 + .1, H.l12 + .6));
    A.set({ x: .03, y: G, a: .3, flip: turn > .5, rot: (turn > .5 ? 1 : -1) * .02 * Math.sin(Math.PI * turn) });
    C.set({ x: .008, y: G, look: -.8, blink: t > s2 ? 1 : blinkAt(t, 3.3, .4), k: .25 });
    F.forEach(f => f.set({ x: f.g.position.x, y: G, k: .7 }));
    this._f = fsOf(S, -.1);
  }, post() { return { focus: this._f, aper: 5, maxCoc: 5, bloom: blo(.32, 1.05) }; }, grade() { return G_NOON; } };
}

// S10 signature shot: «¿Hay para Dios alguna cosa difícil?». The light is born inside the tent: the inner wall turns gold, then each cloth outward
// (.35 s apart) and the seams open into lines of light; the tent is a lantern. The light reaches the ground and the oak; the haze turns pale gold.
// Dolly back from the door to the whole grove. Clawd still to one side of the door; his own glow rises with the last sheet.
function _S10(E) {
  const { H } = E;
  const P = PAL.noon, Q = PAL.gold, S = stage({ ...NOON_ST, light: [0, G + .03, -.14], lightR: .08 });
  const M = mamre(S, P);
  const T = tentOut(S, { x: 0, z: -.135, w: .14, h: .074, col: P.tent });
  const tree = oak(S, { x: .095, z: -.16, h: .16, col: '#2a2638', seed: 21, holes: 160, ppm: 2400, trans: .25 });
  const lantern = glow(.34, .24, '#ffd98a', 1.8); lantern.position.set(0, G + .04, -.137); S.add(lantern);
  const rays = [-.045, -.022, 0, .022, .045].map(x => { const r = soft(.008, .09, '#fff1c4', { wx: .45, wy: .95, py: 3 }); r.position.set(x, G + .07 + .045, -.13); S.add(r); return r; });
  const A = ABRAHAM(S, { z: -.1, h: .07 });
  const C = CLAWD(S, { u: .0021, z: -.085 });
  const a = H.enciende;
  return { S, update(t) {
    const st = i => eio(seg(t, a + i * .35, a + .8 + i * .35));
    const k0 = ss(seg(t, a - .15, a + .5)), ks = [st(1), st(2), st(3)];
    T.inner(lerp(0, 2.2, k0), '#ffe2a0'); T.light(ks);
    const all = ks[2];
    rays.forEach((r, i) => r.userData.set(all * (.8 + .2 * Math.sin(t * 2 + i)), ss(seg(t, a + 1.2 + i * .06, a + 2.0 + i * .06))));
    lantern.userData.set(lerp(0, .15, ss(seg(t, a + .2, a + 1.6))));
    M.paint(Q, all * .9); tint(tree, mixc('#2a2638', '#5a4e48', all));
    M.sky.material.color.set(mixc('#ffffff', '#8a7c70', all));
    const k = eio(seg(t, a - .3, E.T0 + E.dur + .2)), d = lerp(.36, .66, k);
    cam(S, t, { cx: lerp(-.012, .01, k), d, zf: -.135, f: lerp(.6, .64, k) });
    M.drift(t, .3 * (1 - all));
    A.set({ x: .045, y: G, a: .3, flip: true });
    C.set({ x: -.02, y: G, look: .6, blink: 1, k: lerp(.25, 1, all) });
    setL(S, 0, G + .03, lerp(.06, .12, all), lerp(.9, 1.3, all), mixc('#fff4e4', '#ffd98a', all));
    S.key.color.set(mixc('#fff8ee', '#ffe2b0', all));
    this._w = all; this._f = fsOf(S, -.12);
  }, post() { return { focus: this._f, aper: 4, maxCoc: 4, bloom: blo(lerp(.3, .38, this._w), 1.05) }; }, grade() { return { ...G_GOLD, gain: [1.04, 1, lerp(.97, .93, this._w)] }; } };
}

// S11 «No me reí»: Sara at the lit door, half out, head low (fear), a hand half raised; Abraham turned to her. The light does not go down.
function _S11(E) {
  const { H } = E;
  const Q = PAL.gold, S = stage({ ...GOLD_ST, light: [-.004, G + .03, -.14], lightR: .14, lightCol: '#ffd98a' });
  const M = mamre(S, Q);
  const T = tentOut(S, { x: -.004, z: -.135, w: .2, h: .1, col: Q.tent, door: .2 });
  const lantern = glow(.4, .3, '#ffd98a', 1.8); lantern.position.set(0, G + .05, -.137); S.add(lantern);
  const Sa = human(S.U, { h: .06, z: -.128, pose: 'stand', col: '#120e16', rim: .9, veil: true, rimCol: 'rgba(255,230,170,.9)' }); S.scene.add(Sa.g);
  const A = ABRAHAM(S, { z: -.1, h: .074, col: '#120e16', rim: .9, rimCol: 'rgba(255,230,170,.9)' });
  const C = CLAWD(S, { u: .0024, z: -.08 });
  return { S, update(t) {
    const k = eio(seg(t, E.T0, E.T0 + E.dur));
    const d = .5, cy = camY(G, .66, d) - .006 * k;
    aim(S.cam, [-.002, cy, -.12 + d, -.002, cy - .004 * k, -.12], t, { hand: .0003 });
    M.drift(t, .2);
    T.inner(1.5, '#ffe2a0'); T.light([.6, .55, .45]); lantern.userData.set(0); M.sky.material.color.set('#a89a90');
    const fear = ss(seg(t, H.l14 - .1, H.l14 + .6));
    Sa.set({ x: -.006, y: G, rot: -.05 - .08 * fear, a: lerp(.3, 1.3, ss(seg(t, H.nome - .3, H.nome + .2))) });
    A.set({ x: .04, y: G, a: .3, flip: true, rot: .02 * ss(seg(t, H.reido - .2, H.reido + .3)) });
    C.set({ x: -.04, y: G, look: .5, blink: blinkAt(t, 3.6, .2), k: .9, tuck: .3 });
    setL(S, -.004, G + .03, .1, .8, '#ffd98a');
    this._f = fsOf(S, -.12);
  }, post() { return { focus: this._f, aper: 5, maxCoc: 5, bloom: blo(.32, 1.05) }; }, grade() { return G_GOLD; } };
}

// S12 the reverse of the first shot, in gold: from outside, the door of the tent lit from inside; Abraham in the threshold on his staff;
// Sara a warm shadow behind the cloth; the oaks in cream and gold. Dolly in → Clawd in front; on the question he turns to the camera.
export function goldDoor(S) {
  const Q = PAL.gold, M = mamre(S, Q);
  const T = tentOut(S, { x: .01, z: -.16, w: .17, h: .085, col: Q.tent, door: .22 });
  const lantern = glow(.36, .26, '#ffd98a', 1.8); lantern.position.set(.01, G + .04, -.162); S.add(lantern);
  oak(S, { x: -.1, z: -.18, h: .13, col: '#6c6150', seed: 8, trans: .35 }); oak(S, { x: .12, z: -.185, h: .12, col: '#7a6e5a', seed: 9, trans: .35 });
  shadowSheet(S, { w: .04, h: .06, x: -.024, y: G + .028, z: -.1595, col: '#5a3e2a', op: .45, draw: c => { c.beginPath(); c.moveTo(-.01, -.028); c.quadraticCurveTo(-.014, .0, -.008, .014); c.quadraticCurveTo(-.002, .024, .004, .024); c.quadraticCurveTo(.009, .02, .01, .01); c.quadraticCurveTo(.012, -.01, .012, -.028); c.closePath(); c.fill(); } });
  T.inner(1.5, '#ffe2a0'); T.light([.6, .52, .42]); lantern.userData.set(0); M.sky.material.color.set('#a89a90');
  return { M, T };
}
function _S12(E) {
  const { H } = E;
  const S = stage({ ...GOLD_ST, light: [.0, G + .03, -.16], lightR: .1, lightCol: '#ffd98a' });
  const { M } = goldDoor(S);
  const A = ABRAHAM(S, { z: -.152, h: .062, col: '#120e16', rim: .9, rimCol: 'rgba(255,230,170,.9)' });
  const C = CLAWD(S, { u: .003, z: -.07 });
  return { S, update(t) {
    const k = eio(seg(t, E.T0, H.cta - .2));
    cam(S, t, { cx: lerp(.0, -.01, k), d: lerp(.6, .42, k), zf: -.11, f: .66 });
    M.drift(t, .25);
    A.set({ x: .016, y: G, a: .25 });
    const turn = eio(seg(t, H.cta - .1, H.cta + .5)), w = H.escribe, wave = t > w ? Math.sin((t - w) * 8) * .4 : 0;
    C.set({ x: -.03, y: G, look: lerp(.9, 0, turn), aR: t > w - .1 ? 1.8 + wave : 0, blink: blinkAt(t, 2.7, .4), k: 1 });
    this._f = lerp(fsOf(S, -.152), fsOf(S, -.07), ss(seg(t, H.cta - .6, H.cta + .3)));
  }, post() { return { focus: this._f, aper: 6, maxCoc: 6, bloom: blo(.32, 1.05) }; }, grade() { return G_GOLD; } };
}

export const S1 = withBand(_S1, .5), S2 = withBand(_S2, .75), S3 = withBand(_S3, .75), S4 = withBand(_S4, .75), S5 = withBand(_S5, .75), S6 = withBand(_S6, .75),
  S7 = withBand(_S7, .75), S8 = withBand(_S8, .55), S9 = withBand(_S9, .75), S10 = withBand(_S10, .9), S11 = withBand(_S11, .92), S12 = withBand(_S12, .92);
