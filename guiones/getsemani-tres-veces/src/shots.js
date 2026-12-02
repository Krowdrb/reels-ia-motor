// The shots of "Getsemaní: tres veces" (Mateo 26:36–46). Each: { S, update(t), post(), grade() }; t in film seconds.
// One garden, two fixed places at two depths: below and in front, the big olive with Pedro, Jacobo and Juan and Clawd on its root; above, in the
// middle layer, the low rock where Jesús prays. The moon is the clock (three positions, silver → warm → gold). God is only light: the moon and its
// soft light on the rock. Jesús is a serene silhouette with no face. Clawd is the only clay-coloured thing, always on his root to the right, still
// while Jesús prays. Nothing opens or slides: in the climax the olives turn from opaque paper into lit paper, layer by layer, back to front.
import * as THREE from 'three';
import { skyPanel, moon, text } from './paper.js';
import { stage, aim } from './stage.js';
import { mulberry, seg, ss, eio, eo, lerp, clamp, TAU } from './lib.js';
import { mk, cut, tint, clawd, human, sitter, jesus, JPOSE, blendPose, lamp } from './actors.js';

const blo = (s = .34, th = 1.1) => ({ strength: s, radius: .6, threshold: th });
const lay = (S, o) => S.add(mk(S.U, o));
const col3 = c => new THREE.Color(c);
export const mixc = (a, b, p) => '#' + col3(a).lerp(col3(b), clamp(p)).getHexString();
const setL = (S, x, y, r, lit, c) => { S.U.uLight.value.x = x; S.U.uLight.value.y = y; S.U.uLightR.value = r; S.U.uLit.value = lit; if (c) S.U.uLightCol.value.set(c); };
const fsOf = (S, z) => S.cam.position.z - z;
const bob = (t, f, a, p = 0) => Math.sin(t * f + p) * a;
const blinkAt = (t, per = 3.6, ph = 0) => 1 - .9 * Math.max(0, 1 - Math.abs(((t + ph) % per) - .1) / .1);
const env = (t, a, b, fi = .3, fo = .3) => Math.min(seg(t, a, a + fi), 1 - seg(t, b - fo, b));

// —— the world ——
export const Z = { sky: -.95, moon: -.88, hills: -.62, far: -.46, mid: -.26, front: -.08, ground: -.03 };
export const G = -.05;                               // the ground under the big olive (the seat line)
export const ROCK = { x: -.05, y: .021 };            // the top of the rock in the middle layer
export const DX = [-.034, -.02, -.006];              // Pedro, Jacobo, Juan (seated against the olive, facing the rock on the left)
export const CX = .026;                              // Clawd, on the root to the right of the three
export const MOON = [[-.085, .232, .019], [-.09, .17, .022], [-.08, .1, .027]];   // high, middle, low behind the last crowns (x, y, r)
export const MCOL = { silver: '#e6ecff', warm: '#f2ead6', gold: '#ffd98c' };
// palettes, back to front: hills, far olives, middle layer with the rock, big olive, ground in front
export const PAL = {
  n1: ['#2c3a66', '#4e6496', '#2c3c68', '#0b1024', '#05070f'],
  n1b: ['#2a3862', '#4a5f90', '#26345e', '#0b1024', '#05070f'],
  n2: ['#283660', '#45598a', '#222f57', '#090d1e', '#05070f'],
  n2w: ['#2e3660', '#4c5a86', '#5b5672', '#0a0d1e', '#05070f'],
  n3: ['#2a3458', '#3f4f7c', '#1e2a50', '#080b1a', '#05070f'],
  gold: ['#d8b27a', '#e6bf7e', '#a97e52', '#4a3424', '#120c08'],
  gold2: ['#dcb47c', '#e2b878', '#9c744c', '#4a3424', '#140d08'],
};
export const SIL = { night: '#04060f', gold: '#1a1008' };
const SKY = {
  night: [[0, '#04071a'], [.3, '#080f2c'], [.48, '#0e1838'], [.56, '#162250'], [.62, '#0c1434'], [1, '#070b20']],
  gold: [[0, '#4a2c1c'], [.3, '#8a5a36'], [.48, '#c08850'], [.56, '#dca468'], [.62, '#c89058'], [1, '#7a4c2c']],
};
// soft radial glow (light outside the paper: the halo of the moon, its light on the rock, the lamp)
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
    uniforms: { k: { value: 0 }, col: { value: new THREE.Color('#0a0604') } }, transparent: true, depthWrite: false, depthTest: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 vUv; uniform float k; uniform vec3 col; void main(){ float a = k * (1. - smoothstep(.17, .34, vUv.y)); gl_FragColor = vec4(col, a); }',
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
// the paper title (only at the start): a big strip of warm paper lit from behind, with torn edges, hanging from two threads in the sky to the right of
// the moon, far from the rock. The letters are cut through the paper. Held in front of the camera, so the push-in never cuts it.
function titleStrip(S, T) {
  const W = .118, Hh = .05, R0 = mulberry(77);
  const edge = []; for (let i = 0; i <= 60; i++) edge.push((R0() - .5) * .0016);
  const torn = x => {   // a strip with deckled edges
    x.beginPath(); x.moveTo(-W / 2 + .001, -Hh / 2 + .001);
    for (let i = 0; i <= 60; i++) x.lineTo(-W / 2 + W * i / 60, -Hh / 2 + .0012 + edge[i]);
    for (let i = 0; i <= 12; i++) x.lineTo(W / 2 - .0012 + edge[(i * 5) % 61] * .7, -Hh / 2 + Hh * i / 12);
    for (let i = 60; i >= 0; i--) x.lineTo(-W / 2 + W * i / 60, Hh / 2 - .0012 - edge[60 - i]);
    for (let i = 12; i >= 0; i--) x.lineTo(-W / 2 + .0012 - edge[(i * 7) % 61] * .7, -Hh / 2 + Hh * i / 12);
    x.closePath(); x.fill();
  };
  const m = lay(S, { w: W, h: Hh + .03, z: -.03, col: '#efe0bd', trans: .7, shadow: false, recv: false, ppm: 9000, finish: { rim: .35, under: .25, grainA: .9 }, draw: x => {
    torn(x);
    x.fillRect(-W * .34 - .0002, Hh / 2 - .002, .0004, .017); x.fillRect(W * .34 - .0002, Hh / 2 - .002, .0004, .017);   // the threads
    cut(x, () => {
      text(x, 'GETSEMANÍ', 0, .0058, .0175, 'Cinzel', { weight: 800, fill: '#000' });
      text(x, 'Mateo 26:36–46', 0, -.0142, .0098, 'Playfair', { weight: 'italic 500', fill: '#000' });
    });
  }, glowDraw: x => { x.fillStyle = '#fff'; torn(x); }, glow: .9, glowCol: '#ffe6b8', glowRes: .25 });
  m.material.transparent = true; m.material.alphaTest = .02; m.material.alphaToCoverage = false; m.material.needsUpdate = true;
  const fw = new THREE.Vector3(), up = new THREE.Vector3(), rt = new THREE.Vector3();
  return (t) => {
    const reveal = ss(seg(t, T.in, T.in + .6)), op = 1 - ss(seg(t, T.out - .45, T.out));
    const dd = .2; S.cam.updateMatrixWorld(); S.cam.getWorldDirection(fw); up.set(0, 1, 0).applyQuaternion(S.cam.quaternion); rt.set(1, 0, 0).applyQuaternion(S.cam.quaternion);
    const ts = dd * .26 * .56 / W * (1 + .03 * reveal);   // over half the frame width
    m.scale.setScalar(ts); m.quaternion.copy(S.cam.quaternion); m.rotateZ(.025 + .006 * Math.sin(t * 1.1));
    m.position.copy(S.cam.position).addScaledVector(fw, dd).addScaledVector(up, .4617 * dd * .335).addScaledVector(rt, .26 * dd * .19);
    m.material.userData.u.uClip.value.set(m.position.x, m.position.y, .075 * reveal * ts, 0); m.material.opacity = op; m.visible = reveal > .002 && op > .003;
  };
}

// —— olive trees: a twisted trunk of two strands, branches, a crown of leaf clusters pierced with thin leaf slits (the openwork); the emissive map
// holds the leaves, so the crown can light up from inside in the climax ——
function treeSpec(seed, cx, base, h, lean = 0, wide = 1) {
  const R = mulberry(seed), sx = cx + lean * h * .35, sy = base + h * .58;
  const blobs = [], holes = [], leaves = [], br = [], clumps = [];
  // the crown: a ring of clumps (each a bunch of small round leaf masses), denser in the middle, ragged at the edge
  const nC = 14 + Math.round(6 * wide);
  for (let i = 0; i < nC; i++) { const a = i / nC * TAU + (R() - .5) * .5, r = .45 + R() * .55; clumps.push([sx + Math.cos(a) * r * h * .42 * wide, sy + h * .2 + Math.sin(a) * r * h * .17 + (Math.sin(a) > 0 ? h * .03 : 0)]); }
  for (let i = 0; i < 6; i++) clumps.push([sx + (R() - .5) * h * .45 * wide, sy + h * .2 + (R() - .5) * h * .14]);
  for (const [qx, qy] of clumps) { const n = 5 + Math.floor(R() * 4); for (let j = 0; j < n; j++) { const rr = h * (.03 + R() * .035); blobs.push([qx + (R() - .5) * h * .1, qy + (R() - .4) * h * .07, rr, rr * (.75 + R() * .2), (R() - .5) * .8]); } }
  for (let i = 0; i < 90; i++) { const [qx, qy] = clumps[Math.floor(R() * clumps.length)]; holes.push([qx + (R() - .5) * h * .11, qy + (R() - .5) * h * .07, h * (.007 + R() * .008), h * (.0022 + R() * .0016), (R() - .5) * 1.6]); }
  for (let i = 0; i < 220; i++) { const [qx, qy] = clumps[Math.floor(R() * clumps.length)]; leaves.push([qx + (R() - .5) * h * .13, qy + (R() - .5) * h * .09, h * (.011 + R() * .01), h * (.0035 + R() * .003), (R() - .5) * 1.6]); }
  for (const [qx, qy] of clumps.slice(0, nC)) if (R() < .55) br.push([qx, qy - h * .02, h * (.012 + R() * .008)]);
  return { cx, base, h, lean, sx, sy, blobs, holes, leaves, br };
}
function drawTree(x, T) {
  const { cx, base, h, lean, sx, sy } = T, tw = h * .065;
  x.beginPath(); x.moveTo(cx - tw * 2, base - .02);
  x.bezierCurveTo(cx - tw * .2, base + h * .2, cx - tw * 2 + lean * h * .2, base + h * .38, sx - tw * .8, sy + h * .02);
  x.lineTo(sx + tw * .5, sy + h * .02);
  x.bezierCurveTo(cx + tw * 1.4 + lean * h * .15, base + h * .4, cx - tw * .3, base + h * .2, cx + tw * 2.1, base - .02); x.closePath(); x.fill();
  x.lineCap = 'round';
  for (const [bx, by, lw] of T.br) { x.lineWidth = lw; x.beginPath(); x.moveTo(sx, sy); x.quadraticCurveTo((sx + bx) / 2, sy + h * .015, bx, by); x.stroke(); }
  for (const [bx, by, rx, ry, a] of T.blobs) { x.beginPath(); x.ellipse(bx, by, rx, ry, a, 0, TAU); x.fill(); }
}
function cutTree(x, T) {
  const { cx, base, h } = T;
  for (const [bx, by, rx, ry, a] of T.holes) { x.beginPath(); x.ellipse(bx, by, rx, ry, a, 0, TAU); x.fill(); }
  x.beginPath(); x.ellipse(cx - h * .005, base + h * .3, h * .012, h * .06, .25, 0, TAU); x.fill();   // the gap between the two strands of the trunk
}
function glowTree(x, T) { x.fillStyle = '#fff'; for (const [bx, by, rx, ry, a] of T.leaves) { x.beginPath(); x.ellipse(bx, by, rx, ry, a, 0, TAU); x.fill(); } }

// one sheet: a ground line (fills below) + trees + extra shapes. top(u) = ground height
function grove(S, { z, col, w = 1.4, x0 = 0, top, trees = [], trans = .08, rim = .45, rimCol = 'rgba(206,218,255,.45)', extra, cutExtra, glowExtra, ppm = 2200, yb = -.32 }) {
  const specs = trees.map(t => treeSpec(...t));
  let yt = -1; for (let u = x0 - w / 2; u <= x0 + w / 2; u += .01) yt = Math.max(yt, top(u));
  for (const T of specs) yt = Math.max(yt, T.sy + T.h * .45);
  yt += .01;
  const Hh = yt - yb, cy = (yt + yb) / 2;
  const m = lay(S, { w, h: Hh, x: x0, y: cy, z, col, trans, ppm: Math.min(ppm, 6000 / Math.max(w, Hh)), finish: { rim, rimPx: 4, rimCol, under: .3 }, draw: x => {
    x.translate(-x0, -cy);
    x.beginPath(); x.moveTo(x0 - w / 2, yb); for (let u = x0 - w / 2; u <= x0 + w / 2 + .0005; u += .0008) x.lineTo(u, top(u)); x.lineTo(x0 + w / 2, yb); x.closePath(); x.fill();
    for (const T of specs) drawTree(x, T);
    if (extra) extra(x);
    cut(x, () => { for (const T of specs) cutTree(x, T); if (cutExtra) cutExtra(x); });
  }, glowDraw: x => { x.translate(-x0, -cy); for (const T of specs) glowTree(x, T); if (glowExtra) glowExtra(x); }, glow: 1.2, glowCol: '#ffe2a8', glowRes: .5 });
  m.material.userData.u.uGlowLit.value = 0;
  return m;
}
const grassTop = (base, a, ph) => u => base + a * (Math.sin(u * 37 + ph) * .5 + Math.sin(u * 91 + ph * 2) * .3);
function blades(x, R, x0, x1, base, n, hmax) { x.lineCap = 'round'; for (let i = 0; i < n; i++) { const u = x0 + R() * (x1 - x0), hh = hmax * (.3 + R() * .7), lean = (R() - .5) * hmax * .6; x.lineWidth = hmax * .06; x.beginPath(); x.moveTo(u, base - .002); x.quadraticCurveTo(u + lean * .3, base + hh * .6, u + lean, base + hh); x.stroke(); } }

// —— the garden: everything, built for one shot. o.u: Clawd's size; o.jh: Jesús' height on the rock; o.lx / o.ls: the lamp ——
export function garden(S, o = {}) {
  const sky = ['night', 'gold'].map((n, i) => {
    const m = skyPanel({ w: 1.6, h: 1.3, y: .12, z: Z.sky + i * .004, stops: SKY[n], stars: n === 'night' ? 260 : 0, starMinY: .0, seed: 7 });
    if (i) { m.material.transparent = true; m.material.opacity = 0; m.material.depthWrite = false; }
    S.add(m); return m;
  });
  const mo = moon({ r: 1, x: 0, y: 0, z: Z.moon, gain: 1.6, core: '#ffffff', mid: '#f6f6f6', edge: '#e4e4e4', halo: 6, haloGain: .4 });
  S.scene.add(mo); for (const m of [mo.userData.disc, mo.userData.halo]) m.material.depthWrite = false;
  sky.forEach(m => { m.renderOrder = -1; });
  const mburst = glow(.3, .3, '#fff0d0', 2.2); mburst.position.z = Z.moon - .005; S.add(mburst);
  // far hills (the three torch points live on the right, far from the rock)
  const hills = grove(S, { z: Z.hills, col: PAL.n1[0], w: 1.8, top: u => .055 + .02 * Math.exp(-(((u - .12) / .14) ** 2)) + .012 * Math.exp(-(((u + .2) / .2) ** 2)) + .002 * Math.sin(u * 40), trans: .3, ppm: 1400,
    trees: [[31, -.3, .05, .04, .1], [32, .3, .06, .045, -.1]] });
  const TORCH = [[.1, .0752], [.112, .0758], [.121, .0748]];
  const torches = TORCH.map(([tx, ty]) => { const g = glow(.006, .006, '#ffb862', 1.5); g.position.set(tx, ty, Z.hills + .01); S.add(g); return g; });
  // far olives (a row of crowns, light blue)
  const far = grove(S, { z: Z.far, col: PAL.n1[1], w: 1.4, top: u => .022 + .006 * Math.sin(u * 9 + 1) + .002 * Math.sin(u * 50), trans: .1, ppm: 2000,
    trees: [[11, -.32, .02, .075, .1], [12, -.19, .022, .068, -.15], [13, .0, .024, .062, .1, .9], [14, .07, .023, .07, -.1], [15, .19, .02, .078, .12], [16, .31, .022, .07, -.1]] });
  // the middle layer: the slope with the low rock, two olives
  const rockP = x => { x.save(); x.translate(ROCK.x + .04, 0); x.beginPath(); x.moveTo(-.078, -.002); x.bezierCurveTo(-.074, .01, -.066, .018, -.056, .0205); x.lineTo(-.046, .0218); x.lineTo(-.036, .0208); x.lineTo(-.027, .0212); x.bezierCurveTo(-.016, .019, -.01, .01, -.003, -.002); x.closePath(); x.fill(); x.restore(); };
  const mid = grove(S, { z: Z.mid, col: PAL.n1[2], w: 1.2, top: u => .003 + .004 * Math.sin(u * 14 + .5) + .001 * Math.sin(u * 77), trans: .06, ppm: 2600,
    trees: [[21, -.17, .0, .085, .15, 1.1], [22, .03, .003, .07, -.1, .8]], extra: x => { blades(x, mulberry(5), -.3, .3, .003, 120, .006); } });
  const rock = lay(S, { w: .09, h: .04, x: ROCK.x, y: .005, z: Z.mid + .001, col: '#56669a', trans: .1, ppm: 6000, finish: { rim: .8, rimPx: 5, rimCol: 'rgba(225,232,255,.8)', under: .3 }, draw: x => { x.translate(-ROCK.x, -.005); rockP(x); } });
  // the big olive in front: the trunk rising behind the three, the crown to the upper right; the root where Clawd sits; the ground under them
  const front = grove(S, { z: Z.front, col: PAL.n1[3], w: .6, top: u => G + .0012 * Math.sin(u * 60) + (u > CX - .02 && u < CX + .022 ? .0035 * Math.sin((u - CX + .02) / .042 * Math.PI) : 0), trans: .04, ppm: 3600,
    trees: [[41, -.02, G, .1, 1.05, .85]], extra: x => { const R = mulberry(8); blades(x, R, -.2, .2, G, 90, .004); x.lineWidth = .004; x.beginPath(); x.moveTo(-.03, G + .002); x.quadraticCurveTo(0, G + .006, CX + .02, G + .001); x.stroke(); } });
  const ground = grove(S, { z: Z.ground, col: PAL.n1[4], w: .4, top: grassTop(G - .007, .0012, 1.3), trans: .02, ppm: 3600, extra: x => blades(x, mulberry(3), -.2, .2, G - .007, 120, .005) });
  const L = [hills, far, mid, front, ground];
  const ROCKC = { n: '#56669a', w: '#6a6078', g: '#b08a5e' };
  // figures
  const D = [0, 1, 2].map(i => { const A = sitter(S.U, { h: [.047, .044, .043][i], z: Z.front + .005 + i * .0006, beard: i === 0, hood: [.0, .03, .01][i] }); S.scene.add(A.g); return A; });
  const J = jesus(S.U, { h: o.jh ?? .038, z: Z.mid + .003 }); S.scene.add(J.g);
  const C = clawd(S.U, { u: o.u ?? .0022, z: Z.front + .012, glow: .45 }); S.scene.add(C.g);
  const LP = lamp(S.U, { s: o.ls ?? .0062, z: Z.front + .03 }); S.scene.add(LP.g); LP.g.position.set(o.lx ?? -.016, G - .0035, Z.front + .03);
  const lampHalo = glow(.03, .03, '#ffb862', 2.4); lampHalo.position.set(LP.g.position.x + .004, G + .002, Z.front + .031); S.add(lampHalo);
  const beam = glow(.06, .05, '#dfe6fb', 2.2); beam.position.set(ROCK.x - .002, ROCK.y + .006, Z.mid + .0018); beam.rotation.z = -.35; S.add(beam);
  for (const A of D) A.color(SIL.night); J.color(SIL.night);
  const api = { rock, ROCKC, sky, mo, mburst, L, hills, far, mid, front, ground, D, J, C, LP, lampHalo, beam, torches,
    // palette: per layer mix of two palettes (p: number or array of 5)
    paint(A, B, p = 0, k = [1, 1, 1, 1, 1]) { L.forEach((m, i) => tint(m, mixc(PAL[A][i], PAL[B][i], typeof p === 'number' ? p : p[i]), k[i] ?? 1)); const q = typeof p === 'number' ? p : p[2], rc = n => n.startsWith('gold') ? ROCKC.g : n === 'n2w' ? ROCKC.w : ROCKC.n; tint(rock, mixc(rc(A), rc(B), q)); },
    skyGold(v, k = 1) { sky[1].material.opacity = v; sky[1].visible = v > .002; sky[0].material.color.setScalar(k); sky[1].material.color.setScalar(k); },
    moonAt(p, col = MCOL.silver, k = 1) {
      const i = Math.min(1, Math.floor(p)), f = ss(p - i), a = MOON[i], b = MOON[Math.min(2, i + 1)];
      const x = lerp(a[0], b[0], f), y = lerp(a[1], b[1], f), r = lerp(a[2], b[2], f);
      mo.position.set(x, y, Z.moon); mo.scale.setScalar(r);
      mo.userData.disc.material.color.set(col).multiplyScalar(1.7 * k); mo.userData.halo.material.color.set(col).multiplyScalar(.42 * k);
      mburst.position.x = x; mburst.position.y = y;
      return [x, y];
    },
    // the light through the leaves: trans (paper becomes lamp) and the leaves' own glow, per layer [hills, far, mid, front, ground]
    lantern(v) { L.forEach((m, i) => { const k = v[i] ?? 0; m.material.userData.u.uTrans.value = lerp([.45, .28, .1, .04, .02][i], [.75, .72, .62, .45, .05][i], k); m.material.userData.u.uGlowLit.value = k * [.5, .9, .8, .7, 0][i]; }); },
    figures(c, k = 1) { for (const A of D) A.color(c, k); J.color(c, k); },
    torch(v) { torches.forEach((g, i) => g.userData.set(v * (1.4 + .3 * Math.sin(i * 2 + v * 9)))); },
  };
  api.lantern([0, 0, 0, 0, 0]); api.torch(0); beam.userData.set(0); mburst.userData.set(0);
  return api;
}
// Jesús standing near the camera: the mantle silhouette (serene, no face); dir flips the paper
function standJ(S, h, z) { const A = human(S.U, { h, z, pose: 'mantle', col: SIL.night, rim: .5 }); S.scene.add(A.g); return { A, set({ x, y, dir = 1, a = .1 }) { A.set({ x, y, a }); A.g.scale.x = dir; } }; }
// Clawd, small and still, at the foot of the little olive right of the rock (prayer shots); looks toward the rock
const onMid = (Gd, x, o = {}) => { Gd.C.g.position.z = Z.mid + .006; Gd.C.set({ x, y: .003 + .004 * Math.sin(x * 14 + .5) + .001 * Math.sin(x * 77) - .0004, tuck: .25, look: -.8, blink: 1, k: .45, ...o }); };
// Clawd on his root (feet on the root's crown)
const onRoot = (o = {}) => ({ x: CX, y: G + .0034, tuck: .25, ...o });
const nightGrade = (o = {}) => ({ vig: .5, sat: .95, lift: [.004, .004, .022], gain: [.98, 1, 1.04], ...o });
const warmGrade = (w = 1, o = {}) => ({ vig: lerp(.5, .42, w), sat: lerp(.95, 1.04, w), lift: [lerp(.004, .012, w), lerp(.004, .004, w), lerp(.022, 0, w)], gain: [lerp(.98, 1.05, w), 1, lerp(1.04, .93, w)], ...o });
// night lighting: cool key from above, blue ambient, the backlight behind the moon
function night(S, mx, my, k = 1) {
  S.key.color.set('#b8c6ee'); S.key.intensity = .95 * k; S.amb.color.set('#4a5a98'); S.amb.intensity = .36 * k;
  setL(S, mx, my, .3, .8 * k, '#b8c8f0'); S.U.uFloor.value = .35;
}
// level camera: the height that puts world height gy at fraction f of the frame from the top, at distance d
export const camY = (gy, f, d) => gy - (.5 - f) * .4617 * d;
// the reference wide frame (P1, P9, P11): the rock upper left, the three lower right, the moon high left
export const WIDE = { x: -.004, y: -.001, z: .44 };

// S1 the hook: the garden in indigo under the high moon. Jesús fallen on his face on the rock; below, the three against the olive, Clawd on his root.
// On «dormidos» the three heads fall, one after another. The paper title grows in the sky to the right of the moon. Slow push-in toward the rock.
export function S1(E) {
  const { H } = E;
  const S = stage({ fov: 26 }); const Gd = garden(S, { u: .0022 }); Gd.paint('n1', 'n1');
  const title = titleStrip(S, { in: H.titulo, out: H.titulo_out });
  return { S, update(t) {
    const k = eio(seg(t, 0, E.T0 + E.dur + .4));
    aim(S.cam, [lerp(WIDE.x, -.009, k), lerp(WIDE.y, .002, k), lerp(WIDE.z, .405, k), lerp(WIDE.x, -.012, k), lerp(WIDE.y, .004, k), Z.mid], t, { hand: .0004 });
    const [mx, my] = Gd.moonAt(0, MCOL.silver, 1); night(S, mx, my);
    Gd.J.set({ x: ROCK.x + .016, y: ROCK.y, p: JPOSE.prost, dir: -1 });
    Gd.beam.userData.set(.12 + .02 * Math.sin(t * 1.3), MCOL.silver);
    Gd.D.forEach((A, i) => { const s = eio(seg(t, H.dormidos + i * .25, H.dormidos + i * .25 + .45)); A.set({ x: DX[i], y: G, dir: -1, sleep: s, nod: (1 - s) * bob(t, .8, .3, i) }); A.lit(.08, '#b8c8ff'); });
    const lk = ss(seg(t, H.dormidos + .2, H.dormidos + .9));
    Gd.C.set(onRoot({ look: lerp(-.75, -.4, lk), rot: lerp(.02, .06, lk), blink: blinkAt(t, 3.7, 1.2), k: .8 }));
    Gd.LP.light(1, t); Gd.lampHalo.userData.set(.5);
    title(t);
    this._f = fsOf(S, lerp(Z.front, Z.mid, .45));
  }, post() { return { focus: this._f, aper: 1, maxCoc: 2, bloom: blo(.4, 1.0) }; }, grade() { return nightGrade(); } };
}

// S2 Pedro, Jacobo y Juan: before the sleep. The three awake, heads up toward the left; a slow lateral dolly to the right; the rim of each one lights
// for a moment on his name; the dolly ends on Clawd, who blinks. Grass in front passes faster (parallax).
export function S2(E) {
  const { H } = E;
  const S = stage({ fov: 26 }); const Gd = garden(S, { u: .0024 }); Gd.paint('n1', 'n1');
  const R = mulberry(12);
  lay(S, { w: .2, h: .03, y: G - .02, z: .005, col: '#020308', trans: .02, ppm: 5000, finish: { rim: .3 }, draw: x => { x.translate(0, -(G - .02)); x.fillRect(-.1, G - .035, .2, .012); blades(x, R, -.1, .1, G - .024, 70, .009); } });
  const names = [H.l03 + 1.72, H.l03 + 2.12, H.l03 + 2.62];
  return { S, update(t) {
    const k = eio(seg(t, E.T0, E.T0 + E.dur + .2));
    const cz = lerp(.33, .31, k), d = cz - Z.front, cx = lerp(-.004, .002, k), cy = camY(G, .69, d);
    aim(S.cam, [cx, cy, cz, cx, cy + .002, Z.front], t, { hand: .0003 });
    const [mx, my] = Gd.moonAt(0); night(S, mx, my);
    Gd.J.set({ x: ROCK.x + .016, y: ROCK.y, p: JPOSE.prost, dir: -1 });
    Gd.D.forEach((A, i) => { const fl = Math.exp(-(((t - names[i]) / .22) ** 2)); A.set({ x: DX[i], y: G, dir: -1, sleep: 0, nod: -.4 + bob(t, .7, .15, i) }); A.lit(.08 + .55 * fl + .06 * (t > names[i]), '#d8e0ff'); });
    const arrive = ss(seg(t, E.T0 + E.dur - 1.1, E.T0 + E.dur - .5));
    Gd.C.set(onRoot({ look: -.7, blink: 1 - .9 * Math.exp(-(((t - (E.T0 + E.dur - .5)) / .07) ** 2)), k: .8 + .15 * arrive }));
    Gd.LP.light(1, t); Gd.lampHalo.userData.set(.5);
    this._f = fsOf(S, Z.front);
  }, post() { return { focus: this._f, aper: 3, maxCoc: 5, bloom: blo(.38, 1.0) }; }, grade() { return nightGrade(); } };
}

// S3 «Velad conmigo»: Jesús standing in front on the left, facing the three; on «les pidió» he turns and walks away to the rock (into the middle
// layer, a smooth step back in depth). Rack focus from him to the three, then to the rock. The moonlight on him cools.
export function S3(E) {
  const { H } = E;
  const S = stage({ fov: 26 }); const Gd = garden(S, { u: .002 }); Gd.paint('n1', 'n1b', [0, 0, .5, 0, 0]);
  const Jn = standJ(S, .056, Z.front + .016); Gd.J.g.visible = false;
  const turn = H.l04 + .7;
  return { S, update(t) {
    const cz = .4, d = cz - Z.front, cx = -.014, cy = camY(G, .71, d);
    aim(S.cam, [cx, cy, cz, cx, cy + .002, Z.front], t, { hand: .0003 });
    const [mx, my] = Gd.moonAt(0); night(S, mx, my);
    const w = eio(seg(t, turn + .1, turn + 1.4)), tn = seg(t, turn - .1, turn + .2);
    const dir = Math.cos(Math.PI * tn);   // paper turning: the figure flattens and flips
    const z = lerp(Z.front + .016, Z.mid + .004, w), x = lerp(-.058, ROCK.x + .004, w), y = lerp(G, ROCK.y, ss(w));
    Jn.A.g.position.z = z;
    Jn.set({ x, y: y + Math.abs(Math.sin(t * 7)) * .0006 * (w > 0 && w < 1), a: .1 + .5 * ss(seg(t, H.l04, H.l04 + .4)) * (1 - tn), dir: Math.abs(dir) < .08 ? Math.sign(dir || 1) * .08 : dir });
    Gd.D.forEach((A, i) => { A.set({ x: DX[i], y: G, dir: -1, sleep: 0, nod: -.35 + .1 * w + bob(t, .7, .1, i) }); A.lit(.08, '#c8d4ff'); });
    Gd.C.set(onRoot({ look: -.8, blink: 1, k: .8 }));
    Gd.LP.light(1, t); Gd.lampHalo.userData.set(.5);
    this._f = lerp(fsOf(S, Z.front + .016), lerp(fsOf(S, Z.front), fsOf(S, Z.mid), ss(seg(t, turn + .6, turn + 1.5))), ss(seg(t, H.l04 + .3, H.l04 + .9)));
  }, post() { return { focus: this._f, aper: 4, maxCoc: 6, bloom: blo(.38, 1.0) }; }, grade() { return nightGrade(); } };
}

// S4 the first prayer: the cup. The camera comes down like a crane from the moon to the rock. Jesús kneels, bends and falls on his face, his head
// always clear. The moon's light rests on him softly (no drawn ray); on «pase de mí esta copa» it trembles a little, on «sino como tú» it is still.
export function S4(E) {
  const { H } = E;
  const S = stage({ fov: 26 }); const Gd = garden(S, { u: .0011 }); Gd.paint('n1b', 'n1b');
  const T0 = E.T0, fall = H.l05 + .25;
  return { S, update(t) {
    const k = eio(seg(t, T0, H.l05 + 1.6)), pi = ss(seg(t, H.l07, H.l07 + 2.4));
    const cz = lerp(.3, .2, pi * .6 + k * .4), cx = lerp(-.075, -.034, k), cy = lerp(.2, .036, k);
    aim(S.cam, [cx, cy, cz, cx, cy + lerp(.02, .002, k), Z.mid], t, { hand: .0003 });
    const [mx, my] = Gd.moonAt(0); night(S, mx, my);
    const p1 = eio(seg(t, fall - .5, fall + .1)), p2 = eio(seg(t, fall + .1, fall + .9));
    Gd.J.set({ x: ROCK.x + .016, y: ROCK.y, p: blendPose(blendPose(JPOSE.stand, JPOSE.kneel, p1), JPOSE.prost, p2), dir: -1 });
    const fl = env(t, H.copa - .6, H.comotu - .6) * (.06 * Math.sin(t * 9) + .04 * Math.sin(t * 5.3)) * (1 - ss(seg(t, H.comotu - .8, H.comotu)));
    Gd.beam.userData.set(lerp(.15, .42, ss(seg(t, fall, fall + 1.2))) + fl, MCOL.silver);
    Gd.D.forEach((A, i) => A.set({ x: DX[i], y: G, dir: -1, sleep: ss(seg(t, H.l06 + i * .4, H.l06 + i * .4 + .8)) }));
    onMid(Gd, -.0095);
    Gd.LP.light(1, t); Gd.lampHalo.userData.set(.45);
    this._f = fsOf(S, Z.mid);
  }, post() { return { focus: this._f, aper: 2.4, maxCoc: 5, bloom: blo(.42, 1.0) }; }, grade() { return nightGrade(); } };
}

// S5 «Volvió… y dormían»: the big olive again, fixed, only light. Jesús, standing, comes in from the left and stops before the three, who sleep sitting
// with their heads on their chests. In the sky the moon has come down one step. On «una hora» the lamp drops to half. Clawd lowers his glow.
export function S5(E) {
  const { H } = E;
  const S = stage({ fov: 26 }); const Gd = garden(S, { u: .0022 }); Gd.paint('n2', 'n2');
  const Jn = standJ(S, .054, Z.front + .01); Gd.J.g.visible = false;
  const T0 = E.T0, arr = H.l08 + .6;
  return { S, update(t) {
    const cz = .46, d = cz - Z.front, cx = -.02, cy = camY(G, .71, d);
    aim(S.cam, [cx, cy, cz, cx, cy + .004, Z.front], t, { hand: .0003 });
    const [mx, my] = Gd.moonAt(1); night(S, mx, my, .95);
    const w = eo(seg(t, T0 - .3, arr));
    Jn.set({ x: lerp(-.12, -.06, w), y: G + Math.abs(Math.sin(t * 7)) * .0006 * (w < 1), a: .1, dir: 1 });
    Gd.D.forEach((A, i) => { A.set({ x: DX[i], y: G, dir: -1, sleep: 1, nod: bob(t, .5, .08, i * 2) }); A.lit(.07, '#c8d4ff'); });
    const low = ss(seg(t, arr - .3, arr + .5));
    Gd.C.set(onRoot({ look: lerp(-.6, -.8, low), tuck: .25 + .25 * low, blink: blinkAt(t, 4.2, .4), k: lerp(1, .55, low) }));
    const half = ss(seg(t, H.hora - .2, H.hora + .5)); Gd.LP.light(lerp(1, .5, half), t); Gd.lampHalo.userData.set(lerp(.5, .28, half));
    this._f = fsOf(S, Z.front);
  }, post() { return { focus: this._f, aper: 2, maxCoc: 4, bloom: blo(.4, 1.0) }; }, grade() { return nightGrade(); } };
}

// S6 the spirit and the flesh: close profile of Pedro asleep; behind him, out of focus, Jesús standing. Rack focus from Jesús to Pedro and the lamp.
// On «la carne es débil» the lamp in front shrinks to an ember. Then silence 1: everything still.
export function S6(E) {
  const { H } = E;
  const S = stage({ fov: 26 }); const Gd = garden(S, { u: .002, lx: -.02, ls: .005 }); Gd.paint('n2', 'n2');
  const Jn = standJ(S, .056, -.17); Gd.J.g.visible = false;
  return { S, update(t) {
    const k = eio(seg(t, E.T0, E.T0 + E.dur));
    const cz = lerp(.25, .235, k), d = cz - Z.front, cx = .005, cy = camY(G, .71, d);
    aim(S.cam, [cx, cy, cz, cx, cy + .001, Z.front], t, { hand: .00015 });
    const [mx, my] = Gd.moonAt(1); night(S, mx, my, .9);
    Jn.set({ x: -.036, y: G + .01, a: .05, dir: 1 });
    const sink = ss(seg(t, H.debil - .4, H.debil + .6));
    Gd.D.forEach((A, i) => { A.set({ x: DX[i], y: G, dir: -1, sleep: 1 + .18 * sink, nod: bob(t, .45, .05) * (t < H.silencio1) }); A.lit(.07, '#c8d4ff'); });
    Gd.C.set(onRoot({ look: -.7, k: .5 }));
    const e = ss(seg(t, H.debil - .2, H.debil + .7)); Gd.LP.light(lerp(.5, .1, e), t * (1 - .8 * e)); Gd.lampHalo.userData.set(lerp(.28, .08, e));
    const rf = ss(seg(t, H.l10 + .2, H.l10 + 1.3));
    this._f = lerp(fsOf(S, -.17), fsOf(S, Z.front + .006), rf);
  }, post() { return { focus: this._f, aper: 2.2, maxCoc: 9, bloom: blo(.4, 1.0) }; }, grade() { return nightGrade({ vig: .58 }); } };
}

// S7 the second prayer: «hágase». On the rock, now on his knees, upright, head a little bowed, hands together low. Profile, slow push-in.
// On «hágase tu voluntad» the moonlight passes from silver to a first warmth (the rock and the middle layer warm with it) and stays.
export function S7(E) {
  const { H } = E;
  const S = stage({ fov: 26 }); const Gd = garden(S, { u: .0009, jh: .036 });
  const Kn = human(S.U, { h: .042, z: Z.mid + .003, pose: 'kneel', col: SIL.night, rim: .55, two: true }); S.scene.add(Kn.g); Gd.J.g.visible = false;
  return { S, update(t) {
    const k = eio(seg(t, E.T0, E.T0 + E.dur + .3));
    const cz = lerp(.065, .035, k), cx = -.04, cy = ROCK.y + .014;
    aim(S.cam, [cx, cy, cz, cx, cy + .002, Z.mid], t, { hand: .0002 });
    const w = ss(seg(t, H.hagase - .2, H.hagase + 1.2));
    const [mx, my] = Gd.moonAt(1, mixc(MCOL.silver, MCOL.warm, w)); night(S, mx, my, .95);
    S.U.uLightCol.value.set(mixc('#b8c8f0', '#e8d8c0', w));
    Gd.paint('n2', 'n2w', [0, w * .3, w, 0, 0]);
    Kn.set({ x: ROCK.x + .001, y: ROCK.y - .0004, a: .55 }); Kn.g.scale.x = -1;
    Gd.beam.userData.set(lerp(.14, .2, w), mixc('#dfe6fb', '#f4e6c8', w));
    Gd.D.forEach((A, i) => A.set({ x: DX[i], y: G, dir: -1, sleep: 1 }));
    onMid(Gd, -.0085, { look: -.9, k: .4 });
    Gd.LP.light(.1, t);
    this._f = fsOf(S, Z.mid);
    this._w = w;
  }, post() { return { focus: this._f, aper: 2, maxCoc: 5, bloom: blo(.42, 1.0) }; }, grade() { return warmGrade(this._w * .15); } };
}

// S8 «Otra vez dormían; por tercera vez»: the whole garden in depth, fixed, only light and a crossing figure. The moon comes down to its third place
// behind the last crowns while Jesús goes to the three (small, along the middle layer), finds them asleep and returns; on «por tercera vez» he kneels
// in the same place and the same posture. Short tilt up toward the rock at the end; silence 2.
export function S8(E) {
  const { H } = E;
  const S = stage({ fov: 26 }); const Gd = garden(S, { u: .0018 });
  const T0 = E.T0;
  const up1 = T0 + .05, go = T0 + .35, there = T0 + 1.15, back = T0 + 1.55, home = H.tercera + .45, kn = home + .45;
  return { S, update(t) {
    const tl = ss(seg(t, H.silencio2 - 1.2, H.silencio2 + .8));
    const cz = lerp(.43, .4, tl), cx = -.01, cy = lerp(-.002, .01, tl);
    aim(S.cam, [cx, cy, cz, cx, cy + lerp(.002, .006, tl), Z.mid], t, { hand: .0003 });
    const mp = 1 + eio(seg(t, T0, H.tercera + .3));
    const wm = ss(seg(t, T0, H.tercera + .3));
    const [mx, my] = Gd.moonAt(mp, MCOL.warm); night(S, mx, my, .95);
    Gd.paint('n2w', 'n3', [wm, wm, ss(seg(t, T0, T0 + 1.5)), wm, 0]);
    // the walk: rise, go right along the middle layer, stop above the three, come back, kneel
    const p = eio(seg(t, go, there)) - eio(seg(t, back, home));
    const x = lerp(ROCK.x + .012, .006, p);
    const walking = (t > go && t < there) || (t > back && t < home);
    const dir = t < back - .1 ? 1 : -1;
    const pose = t < kn - .5 ? blendPose(JPOSE.kneel, JPOSE.walk, eio(seg(t, up1, go))) : blendPose(JPOSE.walk, JPOSE.kneel, eio(seg(t, kn - .5, kn)));
    const hy = x < ROCK.x + .028 ? ROCK.y : lerp(ROCK.y, .005, ss(seg(x, ROCK.x + .028, ROCK.x + .05)));
    Gd.J.set({ x, y: hy + (walking ? Math.abs(Math.sin(t * 8)) * .0004 : 0), p: t > there && t < back ? { ...pose, ah: 1.05 } : pose, dir: t >= kn - .5 ? -1 : dir });
    Gd.beam.userData.set(.42 * (1 - ss(seg(t, go - .2, go + .3))) + .45 * ss(seg(t, kn - .3, kn + .6)), '#f4e6c8');
    Gd.D.forEach((A, i) => A.set({ x: DX[i], y: G, dir: -1, sleep: 1 }));
    const lk = Math.exp(-(((t - (there + back) / 2) / .5) ** 2));
    Gd.C.set(onRoot({ look: lerp(-.8, -.35, lk), rot: .04 * lk, blink: 1, k: .5 }));
    Gd.LP.light(.1, t);
    this._f = fsOf(S, lerp(Z.mid, Z.front, .2));
  }, post() { return { focus: this._f, aper: 1.6, maxCoc: 3, bloom: blo(.4, 1.0) }; }, grade() { return nightGrade(); } };
}

// S9 the signature shot: the garden turns into a lantern. The wide frame of S1. On «Levantaos» Jesús rises on the rock and turns to the three, serene.
// On «vamos» the moon turns from silver to gold and the olives light from inside: the paper becomes translucent and the openwork of the leaves glows,
// back to front, .35 s a layer, each layer warmed frame by frame. One glow behind the moon. The three lift their heads. Far away, three tiny warm
// points (torches, unnamed). Clawd is completely still. Short crane up at the end.
export const LAYER_T = H => [H.vamos, H.vamos + .35, H.vamos + .7, H.vamos + 1.05, H.vamos + 1.4];   // sky+hills, far olives, middle, big olive, ground
export function lanternAt(Gd, t, H) {
  const T = LAYER_T(H), k = T.map(a => ss(seg(t, a, a + .55)));
  Gd.lantern(k);
  Gd.paint('n3', 'gold', k);
  Gd.skyGold(k[0]);
  const gm = ss(seg(t, H.vamos - .1, H.vamos + .5));
  const [mx, my] = Gd.moonAt(2, mixc(MCOL.warm, MCOL.gold, gm), lerp(1, 1.25, gm));
  Gd.mburst.userData.set(.55 * gm * (1 + .25 * Math.exp(-(((t - H.vamos - .4) / .3) ** 2))), '#fff0d0'); Gd.mburst.scale.setScalar(lerp(.5, 1, gm));
  Gd.torch(ss(seg(t, H.vamos + .6, H.vamos + 1.4)) * .9);
  return { k, gm, mx, my };
}
function goldLight(S, mx, my, g) {
  S.key.color.set(mixc('#b8c6ee', '#ffe2b0', g)); S.key.intensity = lerp(.95, 1.25, g); S.amb.color.set(mixc('#4a5a98', '#a08060', g)); S.amb.intensity = lerp(.36, .42, g);
  setL(S, mx, my, lerp(.3, .55, g), lerp(.8, 1.35, g), mixc('#b8c8f0', '#ffd99a', g)); S.U.uFloor.value = lerp(.35, .5, g);
}
export function S9(E) {
  const { H } = E;
  const S = stage({ fov: 26 }); const Gd = garden(S, { u: .002 });
  const bd = band(S);
  const r0 = H.levanta + .05, r1 = H.levanta + .95;
  return { S, update(t) {
    const cr = ss(seg(t, H.vamos + .3, E.T0 + E.dur + .3));
    aim(S.cam, [WIDE.x, WIDE.y + .008 * cr, WIDE.z - .004 * cr, WIDE.x, WIDE.y + .012 * cr, Z.mid], t, { hand: .0003 });
    const L = lanternAt(Gd, t, H); goldLight(S, L.mx, L.my, L.k[2]);
    Gd.figures(mixc(SIL.night, SIL.gold, L.k[2]));
    const r = eio(seg(t, r0, r1)), tn = seg(t, r0 + .25, r0 + .65), dir = -Math.cos(Math.PI * tn);
    Gd.J.set({ x: ROCK.x + .012 - .008 * r, y: ROCK.y, p: blendPose(JPOSE.kneel, JPOSE.stand, r), dir: Math.abs(dir) < .08 ? Math.sign(dir || 1) * .08 : dir });
    Gd.beam.userData.set(lerp(.45, .25, L.gm), mixc('#f2ead6', '#ffe2a8', L.gm));
    Gd.D.forEach((A, i) => { A.set({ x: DX[i], y: G, dir: -1, sleep: 1 - eio(seg(t, H.vamos + .3 + i * .2, H.vamos + .9 + i * .2)) }); A.lit(.08 + .17 * L.k[3], mixc('#c8d4ff', '#ffd9a0', L.k[3])); });
    Gd.C.set(onRoot({ look: -.75, blink: 1, k: .6 }));
    Gd.LP.light(.1, t);
    bd(.55 * L.k[1]);
    this._f = fsOf(S, lerp(Z.front, Z.mid, .25)); this._g = L.k[1];
  }, post() { return { focus: this._f, aper: 2.2, maxCoc: 3, bloom: blo(lerp(.4, .5, this._g), lerp(1.0, .9, this._g)) }; }, grade() { return warmGrade(this._g); } };
}

// S10 «Él dijo: hágase tu voluntad»: Jesús standing on the rock, in profile, in gold; behind him the low golden moon and the lit crowns. The camera
// tilts slowly down from the rock to the three, who look at him, awake. At the end of the tilt Clawd, already whole in frame on his root on the right,
// fades in, still, looking at Jesús (never cut by the frame or the subtitle band).
export function S10(E) {
  const { H } = E;
  const S = stage({ fov: 26 }); const Gd = garden(S, { u: .0022 });
  const bd = band(S);
  const Js = standJ(S, .042, Z.mid + .003); Gd.J.g.visible = false;
  const T1 = E.T0 + E.dur, in0 = T1 - .95, in1 = T1 - .45;
  return { S, update(t) {
    const k = eio(seg(t, E.T0 + .3, E.T0 + E.dur - .5));
    const cz = lerp(.27, .33, k), cx = lerp(ROCK.x + .012, -.003, k), cy = lerp(.04, camY(G, .7, .33 - Z.front), k);
    aim(S.cam, [cx, cy, cz, cx, cy + .003, Z.mid], t, { hand: .0003 });
    const L = lanternAt(Gd, Math.max(t, H.vamos + 3), H); goldLight(S, L.mx, L.my, 1);
    Gd.paint('gold', 'gold2', ss(seg(t, E.T0, E.T0 + 2)));
    Gd.figures(SIL.gold);
    Js.set({ x: ROCK.x + .006, y: ROCK.y - .0005, a: .05, dir: 1 }); tint(Js.A.body, SIL.gold); tint(Js.A.arm, SIL.gold);
    Gd.beam.userData.set(.22, '#ffe2a8');
    Gd.D.forEach((A, i) => { A.set({ x: DX[i], y: G, dir: -1, sleep: 0, nod: -.45 }); A.lit(.25, '#ffd9a0'); });
    Gd.C.set(onRoot({ look: -.8, blink: 1, k: .6 }));   // already on his root; he fades in only once the tilt has him whole in frame, above the subtitles
    { const v = ss(seg(t, in0, in1)); for (const m of Gd.C.g.children) { if (!m.material.transparent) m.material.needsUpdate = true; m.material.transparent = true; m.material.opacity = v; m.material.alphaTest = .02; m.material.alphaToCoverage = false; m.castShadow = false; } Gd.C.g.visible = v > .003; }
    Gd.LP.light(1, t); Gd.lampHalo.userData.set(.45);
    bd(.6);
    this._f = lerp(fsOf(S, Z.mid), fsOf(S, Z.front), ss(seg(t, E.T0 + 1, E.T0 + E.dur - .5)));
  }, post() { return { focus: this._f, aper: 2.4, maxCoc: 5, bloom: blo(.5, .9) }; }, grade() { return warmGrade(1); } };
}

// S11 echo and question: the frame of S1, now in gold: the low golden moon, the lit olives, Jesús standing on the rock, the three with their heads up,
// the lamp lit again. Slow pull-out; on the question, rack focus to Clawd in front on the right, who slowly turns his head to the camera and blinks.
export function S11(E) {
  const { H } = E;
  const S = stage({ fov: 26 }); const Gd = garden(S, { u: .0028 });
  const bd = band(S);
  const Js = standJ(S, .042, Z.mid + .003); Gd.J.g.visible = false;
  return { S, update(t) {
    const k = eio(seg(t, E.T0, E.T0 + E.dur));
    aim(S.cam, [lerp(WIDE.x + .004, WIDE.x + .002, k), WIDE.y + .002, lerp(WIDE.z - .03, WIDE.z, k), WIDE.x + .002, WIDE.y + .004, Z.mid], t, { hand: .0003 });
    const L = lanternAt(Gd, H.vamos + 3, H); goldLight(S, L.mx, L.my, 1);
    Gd.paint('gold2', 'gold2');
    Gd.figures(SIL.gold);
    Js.set({ x: ROCK.x + .006, y: ROCK.y - .0005, a: .05, dir: 1 }); tint(Js.A.body, SIL.gold); tint(Js.A.arm, SIL.gold);
    Gd.beam.userData.set(.2, '#ffe2a8');
    Gd.D.forEach((A, i) => { A.set({ x: DX[i], y: G, dir: -1, sleep: 0, nod: -.4 + bob(t, .5, .05, i) }); A.lit(.25, '#ffd9a0'); });
    const turn = ss(seg(t, H.cta + .3, H.cta + 1.2));
    Gd.C.g.position.z = Z.front + .03;
    Gd.C.set(onRoot({ x: CX + .004, y: G + .0005, tuck: .2, look: lerp(-.75, 0, turn), rot: lerp(.03, 0, turn), blink: 1 - .9 * Math.exp(-(((t - (H.cta + 1.5)) / .08) ** 2)), k: .75 }));
    Gd.LP.light(1, t); Gd.lampHalo.userData.set(.5);
    bd(.6);
    const rf = ss(seg(t, H.cta - .2, H.cta + .8));
    this._f = lerp(fsOf(S, lerp(Z.front, Z.mid, .3)), fsOf(S, Z.front + .03), rf); this._a = lerp(2.2, 3.4, rf);
  }, post() { return { focus: this._f, aper: this._a, maxCoc: 5, bloom: blo(.5, .9) }; }, grade() { return warmGrade(1); } };
}
