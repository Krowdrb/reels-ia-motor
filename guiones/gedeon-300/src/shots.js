// The twelve shots of «Gedeón: 32.000… y 300» (Jueces 7:1–8, 16–21). Each: { S, update(t), post(), grade() }; t in film seconds.
// The film is a subtraction: a hill full of paper men at the spring of Harod empties layer by layer, a long row kneels at the water and a few
// drink from the hand, then night, three hundred jars break at once and the light goes through every layer of the dark. Colour goes from a
// dull dawn to near black (grey-violet, never blue) to gold; when the lights come on every night sheet is tinted warm in the same frame, so gold
// over dark never turns green. God is only a pale light. Gedeón and the men are serene silhouettes with no face; no battle, nobody hurt.
// Clawd is the only clay-coloured thing: a witness who walks, looks and counts beside the row, never drinks, never carries a jar.
import * as THREE from 'three';
import { skyPanel, text } from './paper.js';
import { stage, aim } from './stage.js';
import { mulberry, seg, ss, eio, lerp, clamp, TAU } from './lib.js';
import { mk, tint, clawd, human, waveFill, jarDraw, jarHalves, hornDraw, handDraw, FIG } from './actors.js';

const SSAA = +(new URLSearchParams(location.search).get('ssaa') || 2);
const blo = (s = .34, th = 1.1) => ({ strength: s, radius: .6, threshold: th });
const lay = (S, o) => S.add(mk(S.U, o));
const col3 = c => new THREE.Color(c);
export const mixc = (a, b, p) => '#' + col3(a).lerp(col3(b), clamp(p)).getHexString();
const setL = (S, x, y, r, lit, c) => { S.U.uLight.value.x = x; S.U.uLight.value.y = y; S.U.uLightR.value = r; S.U.uLit.value = lit; if (c) S.U.uLightCol.value.set(c); };
const fsOf = (S, z) => S.cam.position.z - z;
const blinkAt = (t, per = 3.6, ph = 0) => 1 - .9 * Math.max(0, 1 - Math.abs(((t + ph) % per) - .1) / .1);
const env = (t, a, b, fi = .15, fo = .2) => Math.min(ss(seg(t, a, a + fi)), 1 - ss(seg(t, b - fo, b)));
const camY = (gy, f, d) => gy - (.5 - f) * .4617 * d;       // level camera: world height gy at frame fraction f (from the top), at distance d
const clip = (m, x, y, r, mode = 0) => m.material.userData.u.uClip.value.set(x, y, r, mode);
const glowK = (m, k) => { m.material.userData.u.uGlowLit.value = k; };
const transK = (m, k) => { m.material.userData.u.uTrans.value = k; };
const ei = t => Math.pow(clamp(t), 2.2);
const hop = (t, f, a) => Math.abs(Math.sin(t * f)) * a;   // a little hop per step
const look = (S, p, q, t, hand = .0003) => aim(S.cam, [...p, ...q], t, { hand });   // camera that may tilt

// —— palettes: dull dawn at Harod, the same a step lighter at the water, grey-violet night, warm-lit night, gold dawn ——
export const PAL = {
  dawn: { sky: [[0, '#4f535e'], [.4, '#7d818c'], [.7, '#9a9c9f'], [.84, '#b8b5ad'], [1, '#8f8e8a']], hill: '#8a8e98', far: '#7c808a',
    crowd: ['#15171d', '#262932', '#363a45', '#464a56', '#555965', '#636773', '#70747f'], terr: '#1d1f26', terrFar: '#7a7e88', water: '#a9b1b9', bank: '#121419', front: '#0b0c10', stone: '#262830', sil: '#101218' },
  day: { sky: [[0, '#646873'], [.4, '#8e929c'], [.7, '#aaacae'], [.84, '#c6c3bb'], [1, '#a2a19c']], hill: '#969aa3', far: '#8a8e97',
    crowd: ['#191b21', '#2e313a', '#40444f', '#525662', '#626672', '#71757f', '#7e828c'], terr: '#22242b', terrFar: '#868a94', water: '#b4bcc4', bank: '#15171c', front: '#0d0e12', stone: '#2c2e36', sil: '#14161c' },
  night: { sky: [[0, '#08080c'], [.4, '#14131b'], [.72, '#2a2735'], [1, '#1e1c27']], ridge: '#3a3644', hills: ['#34303e', '#2b2834', '#23202b', '#1b1922', '#141219'],
    floor: '#0a090e', front: '#08080b', sil: '#040406', jar: '#3a3640', tent: '#0c0b10' },
  lit: { sky: [[0, '#1a140f'], [.45, '#4a3a28'], [.75, '#7a6040'], [1, '#5a4630']], ridge: '#a8865a', hills: ['#9a7a50', '#866a44', '#6e5638', '#57442e', '#3b2f24'],
    floor: '#3b2f24', front: '#141218', sil: '#120f0c', jar: '#5a4632', tent: '#2a2018' },
  gold: { sky: [[0, '#8a6f4a'], [.35, '#c9a46a'], [.62, '#e9c88a'], [.8, '#f6e2b0'], [1, '#d9b47a']], hill: '#a8865a', far: '#8f7350',
    crowd: ['#141218', '#1c1712', '#2a2117'], terr: '#1a1511', terrFar: '#6e5638', water: '#a8865a', bank: '#16120e', front: '#100d0b', stone: '#3a2f24', sil: '#141218' },
};
const LIGHT = {
  dawn: { light: [0, .05, -.25], lightR: .3, lightCol: '#e6e2da', key: 1.5, keyCol: '#e8e6e2', amb: .48, ambCol: '#9a9ea8', floor: .45 },
  day: { light: [0, .05, -.25], lightR: .34, lightCol: '#efede6', key: 1.3, keyCol: '#f1efea', amb: .45, ambCol: '#a8acb6', floor: .55 },
  night: { light: [0, .02, -.25], lightR: .2, lightCol: '#8e8a98', key: .7, keyCol: '#a6a2b2', amb: .16, ambCol: '#5e5a6c', floor: .18 },
  gold: { light: [0, .02, -.25], lightR: .34, lightCol: '#ffe2a8', key: 1.4, keyCol: '#ffe6bc', amb: .42, ambCol: '#c8a87c', floor: .5 },
};
const greyGrade = (o = {}) => ({ vig: .45, sat: .82, contrast: .12, lift: [.004, .004, .006], gain: [1.0, 1.0, 1.0], ...o });
const nightGrade = (o = {}) => ({ vig: .55, sat: .8, contrast: .12, lift: [.004, .003, .006], gain: [1.0, .99, 1.0], ...o });
const goldGrade = (o = {}) => ({ vig: .4, sat: 1.02, contrast: .1, lift: [.01, .006, 0], gain: [1.04, 1, .92], ...o });

// —— shared pieces ——
// a ground sheet with a drawn top line (a wave, or any function fn(x) in world units), filled down to y = -.5
function ground(S, { z, col, base = 0, amp = .004, len = .2, ph = 0, trans = .05, w = 1.4, x0 = 0, rim = .45, peak = 1.2, ppm = 1700, fn, top }) {
  const yt = top ?? base + amp * 2 + .06, yb = -.5, cy = (yt + yb) / 2;
  return lay(S, { w, h: yt - yb, x: x0, y: cy, z, col, trans, ppm, finish: { rim, rimPx: 3, under: .2 }, draw: x => {
    x.translate(-x0, -cy);
    if (fn) { x.beginPath(); x.moveTo(x0 - w / 2, -1); for (let u = x0 - w / 2; u <= x0 + w / 2 + 1e-4; u += .001) x.lineTo(u, fn(u)); x.lineTo(x0 + w / 2, -1); x.closePath(); x.fill(); }
    else waveFill(x, { x0: x0 - w / 2, x1: x0 + w / 2, base, amp, len, ph, peak });
  } });
}
// column of light (God's light): pale core, soft edges; reach 0..1 = how far down it has come. Rotate the mesh for an oblique beam.
export function column(w, h, core = '#f2efe6', edge = '#d8d6ce') {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({
    uniforms: { c0: { value: col3(core) }, c1: { value: col3(edge) }, k: { value: 0 }, reach: { value: 0 }, wid: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vUv; uniform vec3 c0, c1; uniform float k, reach, wid;
      void main(){ float dx = (vUv.x - .5) * 2. / wid; float core = exp(-dx*dx/.03), edge = exp(-dx*dx/.2);
        float y = 1. - vUv.y; float front = smoothstep(reach + .001, reach - .08, y); float top = smoothstep(1., .75, vUv.y); float bot = smoothstep(0., .08, vUv.y);
        vec3 c = c1 * edge * .7 + c0 * core * 1.1; gl_FragColor = vec4(c * k * front * top * bot, 1.); }`,
  }));
  m.renderOrder = 9; m.userData.set = (k, reach, wid = 1) => { const u = m.material.uniforms; u.k.value = k; u.reach.value = reach; u.wid.value = wid; m.visible = k > .002; }; return m;
}
// put an oblique beam (rotation th, CCW; th < 0 leans its top to the right) so that its lower end lands on (tx, ty)
const beamAt = (m, h, th, tx, ty, z) => { m.rotation.z = th; m.position.set(tx - Math.sin(th) * h / 2, ty + Math.cos(th) * h / 2, z); };
// soft radial glow (light outside the paper)
export function glow(w, h, col = '#ffd79a', pw = 2) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({
    uniforms: { col: { value: col3(col) }, k: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vUv; uniform vec3 col; uniform float k; void main(){ float a = pow(max(0., 1. - length((vUv - .5) * 2.)), ${pw.toFixed(1)}); gl_FragColor = vec4(col * a * k, 1.); }`,
  }));
  m.renderOrder = 10; m.userData.set = (k, c) => { m.material.uniforms.k.value = k; if (c) m.material.uniforms.col.value.set(c); m.visible = k > .002; }; return m;
}
// a darker band at the bottom of the frame, held in front of the camera, so the subtitles read on bright pictures
export function band(S) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    uniforms: { k: { value: 0 }, col: { value: col3('#0c0a0e') } }, transparent: true, depthWrite: false, depthTest: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 vUv; uniform float k; uniform vec3 col; void main(){ float a = k * (1. - smoothstep(.17, .36, vUv.y)); gl_FragColor = vec4(col, a); }',
  }));
  m.renderOrder = 40; S.scene.add(m);
  const dd = .02, fw = new THREE.Vector3();
  return k => {
    m.visible = k > .002; m.material.uniforms.k.value = k;
    S.cam.updateMatrixWorld(); S.cam.getWorldDirection(fw);
    m.position.copy(S.cam.position).addScaledVector(fw, dd); m.quaternion.copy(S.cam.quaternion); m.scale.set(.26 * dd * 1.1, .4617 * dd * 1.05, 1);
  };
}
// many small flames as one point cloud: each point has a phase, a size, a time it lights (on) and a time it goes out (off).
// Flicker 1 + .06·sin(7.3t)·sin(3.1t) with its own phase; k = global level. All with the same `on` light in the same frame.
export function lamps(S, pts, { size = .005, c0 = '#fff4da', c1 = '#ffd27a', core = 1.5, halo = .7 } = {}) {
  const n = pts.length, geo = new THREE.BufferGeometry(), P_ = new Float32Array(n * 3), ph = new Float32Array(n), sz = new Float32Array(n), on = new Float32Array(n), off = new Float32Array(n);
  pts.forEach((p, i) => { P_[i * 3] = p.x; P_[i * 3 + 1] = p.y; P_[i * 3 + 2] = p.z; ph[i] = p.ph ?? i * 2.39; sz[i] = p.s ?? 1; on[i] = p.on ?? -99; off[i] = p.off ?? 999; });
  geo.setAttribute('position', new THREE.BufferAttribute(P_, 3)); geo.setAttribute('aPh', new THREE.BufferAttribute(ph, 1)); geo.setAttribute('aS', new THREE.BufferAttribute(sz, 1));
  geo.setAttribute('aOn', new THREE.BufferAttribute(on, 1)); geo.setAttribute('aOff', new THREE.BufferAttribute(off, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { k: { value: 1 }, uT: { value: 0 }, proj: { value: 1000 }, size: { value: size }, c0: { value: col3(c0) }, c1: { value: col3(c1) }, cK: { value: core }, hK: { value: halo } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float aPh, aS, aOn, aOff; uniform float uT, proj, size, k; varying float vA;
      void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv;
        float on = step(aOn, uT) * (1. - smoothstep(aOff, aOff + .3, uT));
        float fl = 1. + .06 * sin(7.3 * uT + aPh) * sin(3.1 * uT + aPh * 1.7) + .04 * sin(13. * uT + aPh * 3.);
        vA = k * on * fl; gl_PointSize = max(1.5, size * aS * proj / -mv.z); }`,
    fragmentShader: `uniform vec3 c0, c1; uniform float cK, hK; varying float vA;
      void main(){ vec2 d = gl_PointCoord - .5; d.y *= .8; float r = length(d) * 2.; if (r > 1. || vA < .001) discard;
        float core = exp(-r * r * 30.), halo = pow(1. - r, 2.4);
        gl_FragColor = vec4((c0 * core * cK + c1 * halo * hK) * vA, 1.); }`,
  });
  const m = new THREE.Points(geo, mat); m.frustumCulled = false; m.renderOrder = 12; S.scene.add(m);
  return { m, set(t, k = 1) { const u = mat.uniforms; u.uT.value = t; u.k.value = k; u.proj.value = 1920 * SSAA / (2 * Math.tan(S.cam.fov * Math.PI / 360)); m.visible = k > .001; } };
}
// the paper title (only at the start): a strip of warm paper lit from behind, deckled edges, letters cut through. Held in front of the camera.
function titleStrip(S, T) {
  const W = .19, Hh = .056, R0 = mulberry(77), edge = []; for (let i = 0; i <= 60; i++) edge.push((R0() - .5) * .0018);
  const torn = x => {
    x.beginPath(); x.moveTo(-W / 2 + .001, -Hh / 2 + .001);
    for (let i = 0; i <= 60; i++) x.lineTo(-W / 2 + W * i / 60, -Hh / 2 + .0012 + edge[i]);
    for (let i = 0; i <= 12; i++) x.lineTo(W / 2 - .0012 + edge[(i * 5) % 61] * .7, -Hh / 2 + Hh * i / 12);
    for (let i = 60; i >= 0; i--) x.lineTo(-W / 2 + W * i / 60, Hh / 2 - .0012 - edge[60 - i]);
    for (let i = 12; i >= 0; i--) x.lineTo(-W / 2 + .0012 - edge[(i * 7) % 61] * .7, -Hh / 2 + Hh * i / 12);
    x.closePath(); x.fill();
  };
  const ink = (x, f) => { text(x, 'LA FUENTE DE HAROD', 0, .0072, .0118, 'Cinzel', { weight: 800, fill: f }); text(x, 'Jueces 7', 0, -.0142, .0124, 'Playfair', { weight: 'italic 600', fill: f }); };
  const m = lay(S, { w: W, h: Hh + .03, z: -.03, col: '#ece4d0', trans: .35, shadow: false, recv: false, ppm: 7000, finish: { rim: .35, under: .25, grainA: .9 }, draw: x => {
    torn(x); x.fillRect(-W * .34 - .0002, Hh / 2 - .002, .0004, .017); x.fillRect(W * .34 - .0002, Hh / 2 - .002, .0004, .017); ink(x, '#1a1612');
  }, glowDraw: x => { x.fillStyle = '#fff'; torn(x); x.globalCompositeOperation = 'destination-out'; ink(x, '#000'); }, glow: .35, glowCol: '#fff4dc', glowRes: .5 });
  m.material.transparent = true; m.material.alphaTest = .02; m.material.alphaToCoverage = false; m.material.needsUpdate = true;
  const fw = new THREE.Vector3(), up = new THREE.Vector3();
  return t => {
    const reveal = ss(seg(t, T.in, T.in + .6)), op = 1 - ss(seg(t, T.out - .45, T.out));
    const dd = .2; S.cam.updateMatrixWorld(); S.cam.getWorldDirection(fw); up.set(0, 1, 0).applyQuaternion(S.cam.quaternion);
    const ts = dd * .26 * .72 / W * (1 + .03 * reveal);
    m.scale.setScalar(ts); m.quaternion.copy(S.cam.quaternion); m.rotateZ(-.015 + .005 * Math.sin(t * 1.1));
    m.position.copy(S.cam.position).addScaledVector(fw, dd).addScaledVector(up, .4617 * dd * .335);
    clip(m, m.position.x, m.position.y, .11 * reveal * ts, 0); m.material.opacity = op; m.visible = reveal > .002 && op > .003;
  };
}
// Clawd with a small lump of ground at his feet (so the feet sit on the stone / the earth)
function witness(S, { u = .0024, z, glow: gl = .55, col = '#121419' } = {}) {
  const C = clawd(S.U, { u, z, glow: gl }); S.scene.add(C.g);
  const mound = lay(S, { w: u * 22, h: u * 4, z: z + .0015, col, trans: .03, shadow: false, ppm: 6000, finish: { rim: .35 }, draw: x => { x.beginPath(); x.moveTo(-u * 11, -u * 2); x.bezierCurveTo(-u * 7, u * .3, u * 7, u * .3, u * 11, -u * 2); x.closePath(); x.fill(); } });
  return { C, mound, u, set(o) { C.set(o); const s = o.s ?? 1; mound.position.set(o.x ?? 0, (o.y ?? 0) - u * .9 * s - (o.tuck ?? 0) * 2 * u * s, z + .0015); mound.scale.setScalar(s); mound.visible = o.mound ?? true; } };
}

// —— the spring of Harod (P1–P4, P12): sky, a far hill, seven terraces each carrying one row of the multitude, the water, the bank, the front stones ——
export const G = -.05;
export const ZH = { sky: -.42, hill: -.3, gid: -.0615, water: -.066, bank: -.06, clawd: -.052, front: -.045 };
export const STONE = -.035;   // Clawd's stone on the bank (P1, P3, P12)
export const GX = .012;       // Gedeón's stone in the water
export const rowZ = r => -.075 - r * .022, rowY = r => G + r * .02, rowH = r => .042 * (1 - r * .06);
// one row of the multitude: one sheet, two staggered lines of robed figures shoulder to shoulder (the heads of the back line show between)
export function crowdRow(S, { n, x0, x1, y, h, z, col, seed, ppm = 3600, gap = 0, trans = .06 }) {
  const R = mulberry(seed), figs = [];
  for (let line = 1; line >= 0; line--) for (let i = 0; i < n; i++) {
    const u = x0 + (x1 - x0) * (i + .5 + line * .5 + (R() - .5) * .35) / n, hh = h * (.88 + R() * .2) * (line ? .97 : 1), v = R();
    if (gap && R() < gap) continue;
    figs.push([u, y + line * h * .14, hh, v]);
  }
  const w = x1 - x0 + h, cx = (x0 + x1) / 2, hgt = h * 1.5, cy = y + hgt / 2 - h * .05;
  const m = lay(S, { w, h: hgt, x: cx, y: cy, z, col, trans, ppm, finish: { rim: .55, rimPx: 3, under: .25 }, draw: x => { x.translate(-cx, -cy); for (const [u, yy, hh, v] of figs) { x.save(); x.translate(u, yy); x.scale(hh, hh); FIG.robe(x, v); x.restore(); } } });
  m.userData.y0 = cy; return m;
}
export function harod(S, P, o = {}) {
  const nr = o.rows ?? 7;
  const sky = S.add(skyPanel({ w: 1.8, h: 1.4, y: .2, z: ZH.sky, stops: P.sky, ppm: 800 }));
  const hill = ground(S, { z: ZH.hill, col: P.hill, base: G + .175, amp: .012, len: .5, ph: 1.2, trans: .4, peak: 1.6 });
  const far = ground(S, { z: ZH.hill + .03, col: P.far, base: G + .158, amp: .006, len: .3, ph: .2, trans: .3 });
  let farCrowd = null;
  if (o.far) farCrowd = crowdRow(S, { n: 60, x0: -.3, x1: .3, y: G + .158, h: .014, z: ZH.hill + .028, col: mixc(P.crowd[6], P.far, .5), seed: 90, ppm: 2600 });
  const terr = [], rows = [];
  for (let r = 0; r < 7; r++) {
    const c = mixc(P.terr, P.terrFar, (r + .6) / 7);
    terr.push(ground(S, { z: rowZ(r) + .006, col: c, base: rowY(r) + .0012, amp: .0012, len: .17, ph: r * 1.3, trans: .06 + r * .03, rim: .5 }));
    if (r < nr) { const h = rowH(r), sp = h * .42; rows.push(crowdRow(S, { n: Math.round(.46 / sp), x0: -.23, x1: .23, y: rowY(r), h, z: rowZ(r), col: P.crowd[Math.min(r, P.crowd.length - 1)], seed: 11 + r * 7 })); }
  }
  const water = lay(S, { w: 1.2, h: .03, y: G - .007, z: ZH.water, col: P.water, trans: .35, ppm: 1800, finish: { rim: .6, rimPx: 3, under: .1 }, draw: x => {
    x.beginPath(); x.moveTo(-.6, .004); for (let u = -.6; u <= .6; u += .002) x.lineTo(u, .0035 + Math.sin(u * 90) * .0004); for (let u = .6; u >= -.6; u -= .002) x.lineTo(u, -.0045 + Math.sin(u * 70 + 1) * .0006); x.closePath(); x.fill();
  }, glowDraw: x => { x.fillStyle = '#fff'; x.fillRect(-.6, -.001, 1.2, .0035); }, glow: .12, glowCol: '#e9f1f8', shadow: false, recv: false });
  const bank = ground(S, { z: ZH.bank, col: P.bank, base: G - .0108, amp: .0012, len: .05, ph: .4, trans: .04, rim: .4 });
  const front = ground(S, { z: ZH.front, col: P.front, base: G - .021, amp: .003, len: .09, ph: 2.1, trans: .02, rim: .3 });
  const W = { sky, hill, far, farCrowd, terr, rows, water, bank, front };
  W.paint = (Q, R2, k) => {
    tint(hill, mixc(Q.hill, R2.hill, k)); tint(far, mixc(Q.far, R2.far, k));
    terr.forEach((m, r) => tint(m, mixc(mixc(Q.terr, Q.terrFar, r / 6), mixc(R2.terr, R2.terrFar, r / 6), k)));
    rows.forEach((m, r) => tint(m, mixc(Q.crowd[Math.min(r, Q.crowd.length - 1)], R2.crowd[Math.min(r, R2.crowd.length - 1)], k)));
  };
  return W;
}
// Gedeón: a robed standing figure facing us, with a mantle; the head is its own sheet so it can turn (flip) and bow
function gideon(S, { x, y, z, h = .05, col = '#0c0d12', rim = .7 }) {
  const fin = { rim, rimPx: 4, under: .25 };
  lay(S, { w: h * .7, h: h * .95, x, y: y + h * .45, z, col, trans: .05, ppm: 9000, finish: fin, draw: c => {
    c.translate(0, -h * .45); c.scale(h, h);
    c.beginPath(); c.moveTo(-.22, 0); c.bezierCurveTo(-.24, .3, -.22, .55, -.18, .7); c.quadraticCurveTo(-.15, .8, -.05, .81); c.lineTo(.05, .81); c.quadraticCurveTo(.15, .8, .18, .7);
    c.bezierCurveTo(.22, .55, .24, .3, .22, 0); c.closePath(); c.fill(); c.fillRect(-.035, .76, .07, .08);
  } });
  const head = lay(S, { w: h * .26, h: h * .26, x, y: y + h * .885, z: z + .0004, col, trans: .05, ppm: 9000, finish: fin, draw: c => {
    c.scale(h, h); c.beginPath(); c.ellipse(0, 0, .072, .086, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(.06, .02); c.lineTo(.09, -.012); c.lineTo(.06, -.02); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-.075, .07); c.quadraticCurveTo(-.11, -.02, -.09, -.1); c.lineTo(-.04, -.04); c.closePath(); c.fill();
  } });
  return { head, set({ turn = 1, bow = 0 } = {}) { head.scale.x = turn; head.rotation.z = -bow * turn; head.position.y = y + h * (.885 - .015 * Math.abs(bow)); } };
}
const stoneAt = (S, P, x) => lay(S, { w: .03, h: .014, x, y: G - .007, z: ZH.gid + .0035, col: P.stone, trans: .08, finish: { rim: .55 }, draw: c => { c.beginPath(); c.moveTo(-.014, -.007); c.bezierCurveTo(-.013, .006, .012, .007, .014, -.007); c.closePath(); c.fill(); } });

// —— the water line (P5–P7): sky, hill, the waiting multitude far, two back rows of kneelers, the main row (one sheet per man), water, near bank ——
const ZW = { sky: -.42, hill: -.3, wait: -.2, k2: -.115, k1: -.095, line: -.075, water: -.068, bank: -.058, clawd: -.054, front: -.046 };
// a man crouching (not kneeling) with a two-joint arm that brings the water to his mouth: p = 0 hand in the water .. 1 hand at the mouth
function cupper(S, { x, y, z, h, col }) {
  const g = new THREE.Group(); g.position.set(x, y, z); S.scene.add(g);
  const fin = { rim: .6, rimPx: 4, under: .25 };
  const body = mk(S.U, { w: h * .6, h: h * .8, y: h * .36, col, trans: .05, ppm: 9000, finish: fin, draw: c => { c.translate(0, -h * .36); c.scale(h, h); FIG.crouch(c); } });
  g.add(body);
  const aw = h * .065, L1 = h * .2, L2 = h * .2;
  const seg_ = (L, hand) => mk(S.U, { w: aw * 3, h: L * 1.4, y: -L / 2, ay: L / 2, col, trans: .05, shadow: false, recv: false, ppm: 9000, finish: fin, draw: c => {
    c.beginPath(); c.roundRect(-aw / 2, -L / 2 - aw * .3, aw, L + aw * .3, aw / 2); c.fill();
    if (hand) { c.beginPath(); c.ellipse(aw * .15, -L / 2 - aw * .25, aw * .75, aw * .55, .3, 0, TAU); c.fill(); }
  } });
  const up = seg_(L1, false); up.position.set(h * .04, h * .5, .0004); g.add(up);
  const fo = seg_(L2, true); fo.position.set(0, -L1, .0002); up.add(fo);
  const drops = [0, 1, 2].map(() => { const m = mk(S.U, { w: h * .04, h: h * .05, z: z + .001, col: '#c9d0d6', trans: .6, shadow: false, recv: false, ppm: 9000, finish: { rim: .4, under: 0, grain: false }, draw: c => { c.beginPath(); c.ellipse(0, 0, h * .012, h * .017, 0, 0, TAU); c.fill(); } }); S.scene.add(m); m.visible = false; return m; });
  const hand = new THREE.Vector3();
  return { g, body, up, fo, drops, h, set(p, t = 0, tUp = -9) {
    up.rotation.z = lerp(.55, 1.5, p); fo.rotation.z = lerp(.15, 2.05, p);
    g.updateMatrixWorld(true); hand.set(0, -L2, 0).applyMatrix4(fo.matrixWorld);
    drops.forEach((m, i) => { const a = t - tUp - i * .12; m.visible = a > 0 && a < .45 && p > .3; m.position.set(hand.x + (i - 1) * h * .03, hand.y - a * a * 1.2 - h * .03, z + .001); });
  } };
}
function kneeler(S, { x, y, z, h, col }) {
  return lay(S, { w: h * .95, h: h * .62, x, y: y + h * .28, z, col, trans: .05, ppm: 8000, finish: { rim: .55, rimPx: 4, under: .25 }, draw: c => { c.translate(0, -h * .28); c.scale(h, h); FIG.kneelbow(c); } });
}
function kneelRow(S, { n, x0, x1, y, h, z, col, seed }) {
  const R = mulberry(seed), figs = []; for (let i = 0; i < n; i++) figs.push([x0 + (x1 - x0) * (i + .5 + (R() - .5) * .3) / n, h * (.9 + R() * .15)]);
  const cx = (x0 + x1) / 2, w = x1 - x0 + h, hg = h * .7, cy = y + hg / 2 - h * .03;
  return lay(S, { w, h: hg, x: cx, y: cy, z, col, trans: .06, ppm: 4000, finish: { rim: .5, rimPx: 3, under: .25 }, draw: c => { c.translate(-cx, -cy); for (const [u, hh] of figs) { c.save(); c.translate(u, y); c.scale(hh, hh); FIG.kneelbow(c); c.restore(); } } });
}
export function shore(S, P) {
  const sky = S.add(skyPanel({ w: 1.8, h: 1.4, y: .2, z: ZW.sky, stops: P.sky, ppm: 800 }));
  ground(S, { z: ZW.hill, col: P.hill, base: G + .085, amp: .012, len: .45, ph: 2.2, trans: .4, peak: 1.6 });
  ground(S, { z: ZW.wait + .012, col: P.far, base: G + .042, amp: .004, len: .3, ph: .9, trans: .3 });
  crowdRow(S, { n: 50, x0: -.45, x1: .3, y: G + .042, h: .026, z: ZW.wait, col: P.crowd[5], seed: 71, ppm: 2800 });
  ground(S, { z: ZW.wait + .02, col: mixc(P.terr, P.terrFar, .6), base: G + .018, amp: .002, len: .2, ph: 2, trans: .1 });
  const k2 = kneelRow(S, { n: 20, x0: -.45, x1: .3, y: G + .018, h: .04, z: ZW.k2, col: P.crowd[4], seed: 72 });
  ground(S, { z: ZW.k1 + .008, col: mixc(P.terr, P.terrFar, .45), base: G + .008, amp: .0015, len: .2, ph: 1, trans: .08 });
  const k1 = kneelRow(S, { n: 16, x0: -.45, x1: .3, y: G + .008, h: .05, z: ZW.k1, col: P.crowd[2], seed: 73 });
  ground(S, { z: ZW.line + .004, col: P.terr, base: G + .0012, amp: .001, len: .15, ph: 3, trans: .05 });
  const water = lay(S, { w: 1.2, h: .04, y: G - .009, z: ZW.water, col: P.water, trans: .35, ppm: 1800, finish: { rim: .6, rimPx: 3, under: .1 }, draw: x => {
    x.beginPath(); x.moveTo(-.6, .004); for (let u = -.6; u <= .6; u += .002) x.lineTo(u, .0062 + Math.sin(u * 90) * .0004); for (let u = .6; u >= -.6; u -= .002) x.lineTo(u, -.0105 + Math.sin(u * 60 + 1) * .0008); x.closePath(); x.fill();
  }, glowDraw: x => { x.fillStyle = '#fff'; x.fillRect(-.6, -.002, 1.2, .007); }, glow: .12, glowCol: '#e9f1f8', shadow: false, recv: false });
  const bank = ground(S, { z: ZW.bank, col: P.bank, base: G - .021, amp: .0012, len: .05, ph: .4, trans: .04, rim: .4 });
  const front = ground(S, { z: ZW.front, col: P.front, base: G - .03, amp: .0035, len: .07, ph: 2.1, trans: .02, rim: .3 });
  // the main row: kneelers, with a man who drinks from his hand here and there
  const R = mulberry(5), men = [], CUP = [4, 7, 9, 12, 14];
  for (let i = 0; i < 30; i++) {
    const x = -.42 + i * .028 + (R() - .5) * .005, h = .062 * (.94 + R() * .1), col = mixc(P.sil, P.crowd[0], R() * .4);
    if (CUP.includes(i)) { const c = cupper(S, { x, y: G, z: ZW.line + (i % 2) * .0006, h, col }); c.set(1); men.push({ i, x, cup: c }); }
    else men.push({ i, x, m: kneeler(S, { x, y: G, z: ZW.line + (i % 2) * .0006, h, col }) });
  }
  return { sky, k1, k2, water, bank, front, men, cups: men.filter(m => m.cup) };
}

// —— the night valley (P9–P11, cover): sky, far ridge, terrain sheets in a bowl that rises toward the back, tents on the valley floor,
// the near crest where the men stand, a ring of 300 lamp points in three arcs around the valley ——
export const ZV = { sky: -.7, ridge: -.42, crest: -.05, men: -.058, clawd: -.046 };
export const RING = { cx: 0, cz: -.2, rx: .115, rz: .14 };
const qOf = z => clamp((RING.cz + RING.rz - z) / (2 * RING.rz));   // 0 at the front arc .. 1 at the back arc
const rhoOf = (x, z) => Math.hypot((x - RING.cx) / RING.rx, (z - RING.cz) / RING.rz);
const rimY = z => .052 * qOf(z);
export const terrY = (x, z) => rimY(z) - .026 * (1 - ss(clamp((rhoOf(x, z) - .45) / .55))) + .002 * Math.sin(x * 60 + z * 40);
export function valley(S, P) {
  const sky = S.add(skyPanel({ w: 3, h: 2.2, y: .3, z: ZV.sky, stops: P.sky, ppm: 500, stars: 260, seed: 4, starMinY: .05 }));
  const ridge = ground(S, { z: ZV.ridge, col: P.ridge, base: .075, amp: .02, len: .5, ph: .8, trans: .3, peak: 1.6, w: 2 });
  const ZK = [-.36, -.31, -.27, -.23, -.19, -.15, -.115, -.085];
  const jOf = k => Math.min(4, Math.floor(k * .6));
  const hills = ZK.map((z, k) => ground(S, { z, col: P.hills[jOf(k)], fn: u => terrY(u, z), top: .07, trans: .22 + .08 * (ZK.length - k) / ZK.length, w: 1.6, ppm: 1500 }));
  // tents on the floor: each terrain depth inside the ring has its own tent sheet just behind it (so tents can slide away behind the walls)
  const R = mulberry(19), tents = [], embers = [];
  ZK.forEach((z, k) => {
    if (z > -.1 || z < -.33) return;
    const half = RING.rx * Math.sqrt(Math.max(0, 1 - ((z - RING.cz) / RING.rz) ** 2)) * .8, list = [];
    for (let u = -half; u < half; u += .011 + R() * .008) { const w = .007 + R() * .005; list.push([u, w, w * (.8 + R() * .35)]); if (R() < .55) embers.push({ x: u + w * .1, y: terrY(u, z) + .0012, z: z - .0016, ph: R() * 9, s: .6 + R() * .5, k }); }
    const m = lay(S, { w: 1, h: .12, y: 0, z: z - .003, col: P.tent, trans: .1, ppm: 2600, finish: { rim: .45, rimPx: 3, under: .2 }, draw: c => {
      for (const [u, w, hh] of list) { const b = terrY(u, z) - .004; c.beginPath(); c.moveTo(u - w / 2, b); c.lineTo(u - w * .42, b + hh * .55); c.lineTo(u, b + hh + .004); c.lineTo(u + w * .42, b + hh * .55); c.lineTo(u + w / 2, b); c.closePath(); c.fill(); c.fillRect(u - .0002, b + hh, .0004, .003); }
    } });
    tents.push(m);
  });
  const crest = ground(S, { z: ZV.crest, col: P.front, base: -.001, amp: .0016, len: .09, ph: 1.3, trans: .03, rim: .5, w: 1.6 });
  // the ring: 300 points in three arcs (three companies), two ranks; the front arc stands on the near crest
  const ring = [], R2 = mulberry(33), gaps = [Math.PI * .5, Math.PI * (.5 + 2 / 3), Math.PI * (.5 + 4 / 3)];
  while (ring.length < 300) {
    const a = R2() * TAU; if (gaps.some(g => Math.abs(((a - g + 3 * Math.PI) % TAU) - Math.PI) < .13)) continue;
    const rr = 1 + (R2() - .5) * .06, x = RING.cx + Math.cos(a) * RING.rx * rr, z = RING.cz + Math.sin(a) * RING.rz * rr;
    ring.push({ x, y: (z > -.075 ? -.001 : terrY(x, z)) + .007 + R2() * .002, z, ph: R2() * 20, s: .8 + R2() * .4 });
  }
  return { sky, ridge, hills, tents, embers, crest, ring,
    paint(k, Q = PAL.night, R_ = PAL.lit) {
      hills.forEach((m, i) => { const j = jOf(i); tint(m, mixc(Q.hills[j], R_.hills[j], k)); transK(m, lerp(.25, .6, k)); });
      tint(ridge, mixc(Q.ridge, R_.ridge, k)); transK(ridge, lerp(.3, .7, k)); tents.forEach(m => { tint(m, mixc(Q.tent, R_.tent, k)); transK(m, lerp(.1, .35, k)); });
      tint(crest, mixc(Q.front, R_.front, k)); transK(crest, lerp(.03, .2, k));
    } };
}
// a man in profile (facing +x when dir = 1): the jar hangs from one hand, the ram's horn is in the other. The jar is in two halves (it breaks);
// a torch flame inside shows only as a glow at the mouth until the jar breaks.
export function bearer(S, { x, y, z, h = .05, col = '#040406', dir = 1, pose = 'stand', jarCol = '#26232c' }) {
  const F = human(S.U, { h, z, col, pose, two: true, rim: .95 }); S.scene.add(F.g); F.g.scale.x = dir;
  const jh = h * .3, J = jarHalves(S.U, { h: jh, z: z + .0012, col: jarCol }); S.add(J.L); S.add(J.R);
  const horn = lay(S, { w: h * .4, h: h * .24, ax: -h * .17, ay: 0, z: z - .0008, col, trans: .05, shadow: false, ppm: 9000, finish: { rim: .55, rimPx: 3, under: .2 }, draw: c => { c.translate(-h * .17, 0); hornDraw(c, h * .3); } });
  const flame = lay(S, { w: jh * .5, h: jh * .9, z: z + .0006, col: '#fff1d0', trans: .9, shadow: false, recv: false, ppm: 9000, finish: { rim: 0, under: 0, grain: false }, draw: c => {
    c.beginPath(); c.moveTo(0, -jh * .4); c.bezierCurveTo(jh * .2, -jh * .2, jh * .14, jh * .15, 0, jh * .42); c.bezierCurveTo(-jh * .14, jh * .15, -jh * .2, -jh * .2, 0, -jh * .4); c.fill();
  }, glowDraw: c => { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, -jh * .05, jh * .16, jh * .36, 0, 0, TAU); c.fill(); }, glow: 3, glowCol: '#ffe6b0' });
  const halo = glow(h * .7, h * .7, '#ffd27a', 2.2); S.add(halo);
  const al = h * .37, sh = pose === 'kneel' ? [.02 * h, .58 * h] : [.01 * h, .74 * h];
  const st = { aJ: .25, aH: .35, br: 0, lit: 0, mouth: .15 };
  const hand = a => [x + dir * (sh[0] + Math.sin(a) * al), y + sh[1] - Math.cos(a) * al];
  const arm2 = F.g.children[2];
  return { F, J, horn, flame, halo, h, jh, set(o = {}) {
    Object.assign(st, o);
    F.g.position.set(x, y, z); F.arm.rotation.z = st.aJ; arm2.rotation.z = st.aH;
    const [jx, jy] = hand(st.aJ), [hx, hy] = hand(st.aH);
    const b = st.br, fall = b * b * jh * 1.6;
    J.L.position.set(jx - jh * .3, jy - jh * .95 - fall, z + .0012); J.L.rotation.z = b * 1.1;
    J.R.position.set(jx + jh * .3, jy - jh * .95 - fall * .9, z + .0012); J.R.rotation.z = -b * 1.25;
    J.L.visible = J.R.visible = b < .98;
    horn.position.set(hx, hy, z + .0016); horn.rotation.z = dir * lerp(-.5, 1.05, clamp((st.aH - .35) / 1.75)); horn.scale.x = dir;
    flame.position.set(jx, jy - jh * .3 + jh * .45 * b, z + .0006); flame.scale.setScalar(.5 + .5 * b); glowK(flame, st.lit * (.15 + .85 * b));
    flame.visible = st.lit > .01 && b > .05;
    halo.position.set(jx, jy - jh * .1 * (1 - b), z + .004); halo.userData.set(st.lit * (st.mouth * .5 * (1 - b) + 1.1 * b));
  }, mouth() { const [jx, jy] = hand(st.aJ); return [jx, jy - jh * .02]; } };
}

// ———————————————————————————— the shots ————————————————————————————

// P1 the spring full: dull dawn; seven terraces of men shoulder to shoulder cover the hill to the horizon; lateral travel with parallax.
// Clawd walks along the bank from the left, raising his head one side and the other to see where the people end; he stops on his stone.
export function P1(E) {
  const { H } = E, P = PAL.dawn;
  const S = stage(LIGHT.dawn); harod(S, P, { far: true });
  const gd = gideon(S, { x: GX + .045, y: G - .002, z: ZH.gid, h: .046, col: '#0d0e13' });
  const Wt = witness(S, { u: .0022, z: ZH.clawd, col: P.stone });
  const title = titleStrip(S, { in: H.titulo, out: H.titulo_out });
  return { S, update(t) {
    const k = eio(seg(t, 0, E.T0 + E.dur + .3)), x = lerp(-.05, -.028, k), z = .52, d = z - ZH.clawd, cy = camY(G - .011, .665, d);
    aim(S.cam, [x, cy, z, x, cy, ZH.clawd], t, { hand: .0004 });
    const w = ss(seg(t, 0, 2.1)), cx = lerp(-.07, STONE, w), walking = 1 - ss(seg(t, 1.9, 2.2));
    Wt.set({ x: cx, y: G - .0105 + hop(t, 6.5, .0012) * walking, walk: t * 13, stride: .4 * walking, look: Math.sin(t * 3.1) * .9, rot: .07 * Math.sin(t * 3.1 + .6), blink: blinkAt(t, 3.1, .4), k: .9 });
    gd.set({ turn: -1 });
    setL(S, x, .07, .3, .85); title(t);
    this._f = fsOf(S, ZH.clawd);
  }, post() { return { focus: this._f, aper: 1.4, maxCoc: 3, bloom: blo(.26, 1.15) }; }, grade() { return greyGrade(); } };
}

// P2 «Son demasiados»: Gedeón on a stone at the water, the multitude behind out of focus. A pale light comes down obliquely between the clouds
// and settles on him (no figure). Low angle; slow crane up following the light. Clawd at the foot of the stone follows the light with his eyes.
const BH = .26, TH = -.42;
export function P2(E) {
  const { H } = E, P = PAL.dawn;
  const S = stage({ ...LIGHT.dawn, amb: .34 }); harod(S, P, { rows: 5 });
  stoneAt(S, P, GX);
  const gd = gideon(S, { x: GX, y: G - .0015, z: ZH.gid, h: .05, col: '#0b0c10', rim: .8 });
  const Wt = witness(S, { u: .0019, z: ZH.clawd, col: P.stone });
  const bm = column(.04, BH); S.add(bm);
  const halo = glow(.05, .05, '#f2efe6'); halo.position.set(GX, G + .045, ZH.gid - .004); S.add(halo);
  return { S, update(t) {
    const k = eio(seg(t, E.T0, E.T0 + E.dur + .2)), z = .32, x = GX - .014;
    const cy = camY(G - .011, lerp(.64, .685, k), z - ZH.clawd), ly = cy + lerp(.014, .004, k);
    aim(S.cam, [x, cy, z, x, ly, ZH.gid], t, { hand: .0003 });
    const on = ss(seg(t, H.l02 - .05, H.l02 + .5)), reach = eio(seg(t, H.l02, H.l02 + 1.1));
    beamAt(bm, BH, TH, GX, G + .04, ZH.gid - .006); bm.userData.set(on * .9, reach, .8);
    const land = ss(seg(t, H.l02 + .8, H.l02 + 1.3)); halo.userData.set(land * .55);
    S.U.uBeamO.value.set(GX + .09, G + .25, on * 1.4 * reach); S.U.uBeamD.value.set(Math.atan2(-.2, -.09), .03, .4);
    gd.set({ turn: 1, bow: -.25 * land });
    Wt.set({ x: GX - .032, y: G - .0105, look: lerp(.6, .95, reach), rot: lerp(-.08, -.03, reach), blink: blinkAt(t, 3.3, .7), k: .9 });
    setL(S, GX, .08, .3, .8);
    this._f = fsOf(S, ZH.gid);
  }, post() { return { focus: this._f, aper: 3.2, maxCoc: 7, bloom: blo(.3, 1.05) }; }, grade() { return greyGrade(); } };
}

// P3 the first subtraction: back to the wide frame; on «que se vuelva» the back rows slide down behind their terraces, one after another, and
// each time the dawn light gets through and the hill clears. Slow dolly back. Clawd small, sitting on his stone, turns his head after them.
export function P3(E) {
  const { H } = E, P = PAL.dawn;
  const S = stage(LIGHT.dawn); const Wd = harod(S, P, { far: true });
  const Wt = witness(S, { u: .0018, z: ZH.clawd, col: P.stone });
  const T = [6, 5, 4, 3, 2].map((r, i) => [r, H.vuelven - .15 + i * .38]);
  return { S, update(t) {
    const k = eio(seg(t, E.T0, E.T0 + E.dur + .3)), z = lerp(.52, .62, k), d = z - ZH.clawd, x = -.012, cy = camY(G - .011, .66, d);
    aim(S.cam, [x, cy, z, x, cy, ZH.clawd], t, { hand: .0003 });
    let gone = 0;
    for (const [r, a] of T) { const p = eio(seg(t, a, a + .55)); Wd.rows[r].position.y = Wd.rows[r].userData.y0 - p * rowH(r) * 1.25; Wd.rows[r].visible = p < .999; gone += p; }
    { const p = eio(seg(t, H.vuelven - .5, H.vuelven + .1)); Wd.farCrowd.position.y = Wd.farCrowd.userData.y0 - p * .02; Wd.farCrowd.visible = p < .999; }
    const g = gone / 5;
    Wd.sky.material.color.setScalar(lerp(1, 1.25, g)); Wd.paint(PAL.dawn, PAL.day, g * .8);
    setL(S, x, .08, lerp(.3, .4, g), lerp(.85, 1.35, g)); S.amb.intensity = lerp(.38, .48, g);
    let cur = 0; for (const [, a] of T) if (t > a - .1) cur++;
    Wt.set({ x: STONE - .012, y: G - .0105, tuck: .45, look: lerp(.2, -.6, cur / 5) + .15 * Math.sin(t * 4), rot: .05 * Math.sin(t * 2), blink: blinkAt(t, 3.4, .1), k: .85 });
    this._g = g; this._f = fsOf(S, ZH.clawd);
  }, post() { return { focus: this._f, aper: 1.2, maxCoc: 3, bloom: blo(.26, 1.15) }; }, grade() { return greyGrade({ expo: lerp(1, 1.06, this._g) }); } };
}

// P4 «Aún son muchos»: the ten thousand on the shore (two rows); the pale light touches Gedeón again and he turns his head toward the water.
// Locked; only the light changes; tilt down at the end toward the water. Clawd beside him, a few steps back, also looks at the water.
export function P4(E) {
  const { H } = E, P = PAL.day;
  const S = stage(LIGHT.day); const Wd = harod(S, P, { rows: 2 }); Wd.paint(PAL.dawn, PAL.day, .8);
  stoneAt(S, P, GX);
  const gd = gideon(S, { x: GX, y: G - .0015, z: ZH.gid, h: .05, col: '#0d0e13', rim: .8 });
  const Wt = witness(S, { u: .0021, z: ZH.clawd, col: P.stone });
  const bm = column(.04, BH); S.add(bm);
  const halo = glow(.05, .05, '#f2efe6'); halo.position.set(GX, G + .045, ZH.gid - .004); S.add(halo);
  return { S, update(t) {
    const tl = ss(seg(t, E.T0 + E.dur - .55, E.T0 + E.dur + .15)), z = .42, x = GX - .016, cy = camY(G - .011, .68, z - ZH.clawd);
    aim(S.cam, [x, cy, z, x, cy - .03 * tl, ZH.gid], t, { hand: .0003 });
    const on = ss(seg(t, H.l05 - .1, H.l05 + .35));
    beamAt(bm, BH, TH, GX, G + .04, ZH.gid - .006); bm.userData.set(on * .85, 1, .8);
    halo.userData.set(on * .5);
    S.U.uBeamO.value.set(GX + .09, G + .25, on * 1.3); S.U.uBeamD.value.set(Math.atan2(-.2, -.09), .03, .4);
    const tr = ss(seg(t, H.l05 + .3, H.l05 + .45)), dn = ss(seg(t, H.l05 + .3, H.l05 + .9));
    gd.set({ turn: tr > .5 ? -1 : 1, bow: .3 * ss(seg(t, H.l05 + .4, H.l05 + .9)) });
    Wt.set({ x: GX - .036, y: G - .0105, look: lerp(.4, -.2, dn), rot: -.04 * dn, blink: blinkAt(t, 3, .9), k: .9 });
    setL(S, x, .08, .34, 1.1);
    this._f = fsOf(S, ZH.gid);
  }, post() { return { focus: this._f, aper: 2.2, maxCoc: 5, bloom: blo(.28, 1.1) }; }, grade() { return greyGrade(); } };
}

// P5 the row in the water: low, almost at the level of the spring; a long row along the bank, nearly all on their knees, bent to the water.
// Tracking along the row (the stones in front pass fast). Clawd walks on the near bank, level with the row, never touching the water.
export function P5(E) {
  const P = PAL.day;
  const S = stage(LIGHT.day); const Wd = shore(S, P);
  const Wt = witness(S, { u: .0022, z: ZW.clawd, col: P.bank });
  return { S, update(t) {
    const k = eio(seg(t, E.T0 - .4, E.T0 + E.dur + .4)), x = lerp(-.29, -.22, k), z = .38, d = z - ZW.clawd, cy = camY(G - .021, .68, d);
    aim(S.cam, [x, cy, z, x, cy, ZW.line], t, { hand: .0003 });
    Wt.set({ x: x - .024, y: G - .0205 + hop(t, 6.5, .001), walk: t * 13, stride: .35, look: .55 + .2 * Math.sin(t * 2), rot: .03 * Math.sin(t * 6.5), blink: blinkAt(t, 2.8, .3), k: .9 });
    Wd.cups.forEach((c, j) => c.cup.set(.06 + .05 * Math.sin(t * 2 + j)));
    setL(S, x, .07, .34, 1.1);
    this._f = fsOf(S, ZW.line);
  }, post() { return { focus: this._f, aper: 2.4, maxCoc: 5, bloom: blo(.28, 1.1) }; }, grade() { return greyGrade(); } };
}

// P6 «Yo cuento los que beben con la mano»: close on one man who crouches without kneeling and brings the water to his mouth with his hand
// (drops fall); then pull back along the row: here and there the same gesture among many kneeling. Clawd stands on the bank and counts each
// with a short arm gesture, his head following the row; he does not touch anyone. On «trescientos» the last one lowers his hand.
export function P6(E) {
  const { H } = E, P = PAL.day;
  const S = stage(LIGHT.day); const Wd = shore(S, P);
  const [Cm1, C0, C1, C2, C3] = Wd.cups;
  const Wt = witness(S, { u: .0024, z: ZW.clawd, col: P.bank });
  const counts = [0, 1, 2, 3].map(j => H.l07 + .55 + j * .38);
  return { S, update(t) {
    const k = eio(seg(t, H.l07 + .4, H.trescientos + .3)), z = lerp(.27, .4, k);
    const x = lerp(C0.x + .008, -.15, k), cy = camY(G - .021, .69, z - ZW.clawd);
    aim(S.cam, [x, cy, z, x, cy, ZW.line], t, { hand: .0003 });
    C0.cup.set(eio(seg(t, E.T0 + .15, E.T0 + .9)), t, E.T0 + .45);
    [C1, C2, C3, Cm1].forEach((c, j) => { const a = counts[Math.min(j + 1, 3)] - .35; c.cup.set(eio(seg(t, a, a + .5)) * (j === 2 ? 1 - eio(seg(t, H.trescientos, H.trescientos + .45)) : 1), t, a + .2); });
    let g = 0; for (const a of counts) g = Math.max(g, env(t, a - .05, a + .35, .1, .15));
    Wt.set({ x: x - .027, y: G - .0205, aR: .85 * g, look: lerp(.85, .1, seg(t, counts[0] - .3, counts[3] + .2)), blink: blinkAt(t, 3.2, .5), k: .9 });
    setL(S, x, .07, .34, 1.1);
    this._f = fsOf(S, ZW.line);
  }, post() { return { focus: this._f, aper: 3, maxCoc: 6, bloom: blo(.28, 1.1) }; }, grade() { return greyGrade(); } };
}

// P7 silence 1 and «con estos trescientos»: the same general frame of the row, nothing moves in the silence. On «Dios dice» the pale light
// falls on the bank; the men who drank from the hand get a lit edge; the kneeling row goes down one step of light (never black). Locked, then
// a slow dolly in. Clawd at the end of the row, still; the light stays one step away from him.
export function P7(E) {
  const { H } = E, P = PAL.day;
  const S = stage(LIGHT.day); const Wd = shore(S, P);
  Wd.cups.forEach(c => c.cup.set(1));
  const Wt = witness(S, { u: .0022, z: ZW.clawd, col: P.bank });
  const BH7 = .3, bm = column(.11, BH7); S.add(bm);
  return { S, update(t) {
    const k = eio(seg(t, H.l08, E.T0 + E.dur + .3)), x = -.13, z = lerp(.44, .39, k), cy = camY(G - .021, .68, z - ZW.clawd);
    aim(S.cam, [x, cy, z, x, cy, ZW.line], t, { hand: t < H.l08 ? 0 : .0003 });
    const on = ss(seg(t, H.l08 - .05, H.l08 + .6)), lit = ss(seg(t, H.l08 + .2, H.l08 + 1.1));
    beamAt(bm, BH7, -.12, x + .006, G + .02, ZW.k1 - .01); bm.userData.set(on * .7, eio(seg(t, H.l08, H.l08 + .9)), 1);
    for (const m of Wd.men) { if (m.cup) { tint(m.cup.body, mixc('#16181f', '#3a3d47', lit)); tint(m.cup.up, mixc('#16181f', '#3a3d47', lit)); tint(m.cup.fo, mixc('#16181f', '#3a3d47', lit)); } else tint(m.m, mixc('#16181f', '#0d0e12', lit)); }
    S.U.uBeamO.value.set(x + .04, G + .3, on * 1.6); S.U.uBeamD.value.set(Math.atan2(-.3, -.04), .05, .5);
    Wt.set({ x: x - .045, y: G - .0205, look: lerp(.5, .75, lit), blink: t > H.silencio1 && t < H.l08 ? 1 : blinkAt(t, 3.4, .2), k: .85 });
    setL(S, x, .07, .34, lerp(1.1, .95, lit));
    this._f = fsOf(S, ZW.line);
  }, post() { return { focus: this._f, aper: 2.4, maxCoc: 5, bloom: blo(.3, 1.05) }; }, grade() { return greyGrade(); } };
}

// P8 the night, the jars: close on a man's hand-held jar; a torch goes down into it and the light only shows at the mouth; in the other hand
// a ram's horn. Then the row climbs the slope, each with a jar and a horn: a line of mouths barely lit. Crane up and back following the row.
// Clawd walks behind the last man, carrying nothing.
export function P8(E) {
  const { H } = E, P = PAL.night;
  const S = stage({ ...LIGHT.night, light: [.05, .06, -.3], lightR: .3 });
  S.add(skyPanel({ w: 2, h: 1.6, y: .3, z: -.6, stops: [[0, '#0a0a0f'], [.35, '#1c1a25'], [.6, '#36323f'], [1, '#2a2733']], ppm: 600, stars: 220, seed: 8, starMinY: .1, gain: 1.2 }));
  const slope = u => -.06 + .3 * (u + .1);
  ground(S, { z: -.4, col: P.ridge, base: -.03, amp: .02, len: .4, ph: 2, trans: .25, w: 2 });
  ground(S, { z: -.2, col: P.hills[0], fn: u => slope(u) * .5 - .035, top: .3, trans: .12, w: 1.2 });
  ground(S, { z: -.075, col: P.hills[3], fn: u => slope(u) + .002 * Math.sin(u * 80), top: .3, trans: .05, w: 1.2 });
  ground(S, { z: -.04, col: P.front, fn: u => slope(u) - .05 + .003 * Math.sin(u * 50), top: .3, trans: .02, w: 1.2 });
  const men = [];
  for (let i = 0; i < 12; i++) { const x = -.07 + i * .028, b = bearer(S, { x, y: slope(x) - .001, z: -.08 + (i % 2) * .0008, h: .055, col: P.sil, jarCol: P.jar }); b.set({ lit: 1, mouth: .25 }); men.push(b); }
  const lead = men[0];
  const torch = lay(S, { w: .006, h: .026, z: -.0805, col: '#1a1410', trans: .05, ppm: 9000, finish: { rim: .4 }, draw: c => { c.fillRect(-.0012, -.013, .0024, .026); } });
  const tflame = glow(.016, .02, '#ffd27a', 1.8); S.add(tflame);
  const Lm = lamps(S, men.slice(1).map((b, i) => { const [mx, my] = b.mouth(); return { x: mx, y: my, z: -.078, ph: i * 3.1 }; }), { size: .007, c0: '#e8b864', c1: '#a87a3a', core: .8, halo: .5 });
  const Wt = witness(S, { u: .0026, z: -.07, col: P.front });
  return { S, update(t) {
    const k = eio(seg(t, H.l10 + .6, E.T0 + E.dur + .3));
    const [jx, jy] = lead.mouth();
    const cx = lerp(jx - .014, .0, k), cyy = lerp(jy - .01, .0, k), z = lerp(.24, .6, k);
    aim(S.cam, [cx, cyy + .015 * k, z, cx, cyy, -.08], t, { hand: .0003 });
    const dn = eio(seg(t, E.T0 + .2, H.l10 + .3)), ty = lerp(jy + .05, jy - .006, dn);
    torch.position.set(jx, ty, -.0805); torch.visible = dn < .995;
    tflame.position.set(jx, ty + .015, -.079); tflame.userData.set(lerp(1.1, 0, ss(seg(dn, .75, 1))));
    lead.set({ lit: ss(seg(dn, .7, 1)), mouth: .3 });
    Lm.set(t, ss(seg(t, H.l10 - .2, H.l10 + .6)) * .9);
    const wk = seg(t, H.l10 + .4, E.T0 + E.dur + .3), wx = lerp(jx - .03, -.046, wk), moving = wk > 0 && wk < 1 ? 1 : 0;
    Wt.set({ x: wx, y: slope(wx) - .002 + hop(t, 6, .0012) * moving, rot: .08, walk: t * 12, stride: .35 * moving, look: .7, blink: blinkAt(t, 3.2, .1), k: .7 });
    setL(S, cx + .05, .08, .3, .6);
    this._f = fsOf(S, -.08);
  }, post() { return { focus: this._f, aper: 2.2, maxCoc: 5, bloom: blo(.4, .9) }; }, grade() { return nightGrade(); } };
}

// the men on the near crest (P9–P11): nine, in a row
function crestMen(S, P, o = {}) {
  const men = [], R = mulberry(4);
  for (let i = 0; i < 7; i++) { const x = -.105 + i * .034 + (R() - .5) * .004; men.push(bearer(S, { x, y: -.002, z: ZV.men + (i % 2) * .0008, h: o.h ?? .05, col: P.sil, pose: o.pose ?? 'stand', jarCol: P.jar })); }
  return men;
}
// P9 «Medianoche. Abajo, el campamento de Madián» and silence 2: from the crest, the valley: many tents in layers lost in the dark, faint embers,
// no soldiers. In front the crest with the men crouched in a row, the jars dark. In the silence the lowest light of the film, and the gold
// mouths go out (covered with the hand). Tilt down from the crest to the valley, locked in the silence. Clawd crouched at the right, looking.
export function P9(E) {
  const { H } = E, P = PAL.night;
  const S = stage({ ...LIGHT.night, light: [0, .0, -.25], lightR: .25 }); const V = valley(S, P);
  const men = crestMen(S, P, { pose: 'kneel', h: .048 });
  const Em = lamps(S, V.embers.map(e => ({ ...e })), { size: .0045, c0: '#d09a6a', c1: '#6a4a32', core: .7, halo: .6 });
  const Rg = lamps(S, V.ring.filter(p => p.z < -.075).map(p => ({ ...p })), { size: .006, c0: '#e8b864', c1: '#a87a3a', core: .6, halo: .4 });
  const Wt = witness(S, { u: .0024, z: ZV.clawd, col: P.front });
  return { S, update(t) {
    const tl = eio(seg(t, E.T0, H.silencio2 - .2));
    look(S, [.01, .075, .4], [.01, lerp(.026, .012, tl), -.2], t, t > H.silencio2 ? 0 : .0003);
    const sil = ss(seg(t, H.silencio2 - .3, H.silencio2 + .5));
    men.forEach((b, i) => b.set({ aJ: .55, aH: .2, lit: 1 - ss(seg(t, H.silencio2 - .2 + i * .05, H.silencio2 + .3 + i * .05)), mouth: .3 }));
    Em.set(t, lerp(1, .55, sil)); Rg.set(t, .35 * (1 - sil));
    S.key.intensity = lerp(.55, .42, sil); S.amb.intensity = lerp(.16, .12, sil);
    V.sky.material.color.setScalar(lerp(1, .8, sil));
    Wt.set({ x: .05, y: -.003, tuck: .35, look: -.5, rot: .04, blink: t > H.silencio2 ? 1 : blinkAt(t, 3.6, .4), k: lerp(.55, .3, sil) });
    setL(S, 0, -.01, .22, lerp(.55, .4, sil));
    this._s = sil; this._f = fsOf(S, ZV.men);
  }, post() { return { focus: this._f, aper: 1.6, maxCoc: 4, bloom: blo(.35, .95) }; }, grade() { return nightGrade({ expo: lerp(1, .9, this._s) }); } };
}

// P10 signature shot: close on one jar beside Clawd. On «tocan las trompetas» the horns go up; on «rompen» the jar splits in two halves that fall
// away and the torch shows; in the same frame every jar breaks and the 300 lights come on at once (no stagger). The light goes through every night
// layer at the same time: each sheet turns from opaque to translucent and warm in one stroke. A long dolly back with a crane up reveals the ring
// of lights in three arcs around the dark valley. Clawd crouched by the first jar, never touching; on «trescientas luces» he raises his head.
export function P10(E) {
  const { H } = E, P = PAL.night;
  const S = stage({ ...LIGHT.night, light: [0, .0, -.25], lightR: .25 }); const V = valley(S, P);
  const men = crestMen(S, P);
  const J0 = men[4], [j0x] = J0.mouth();
  const Em = lamps(S, V.embers.map(e => ({ ...e })), { size: .0045, c0: '#d09a6a', c1: '#6a4a32', core: .7, halo: .6 });
  const Rg = lamps(S, V.ring.filter(p => p.z < -.07).map(p => ({ ...p, on: H.rompen })), { size: .0085, c0: '#fff4da', c1: '#ffd27a', core: 1.6, halo: .8 });
  const big = glow(.5, .3, '#ffcf86', 1.6); big.position.set(0, .02, -.2); S.add(big);
  const Wt = witness(S, { u: .0028, z: ZV.clawd, col: P.front });
  const bnd = band(S);
  return { S, update(t) {
    const r = H.rompen, k = eio(seg(t, r + .1, H.l13 + 1.5));
    const p0 = [j0x - .012, .018, .3], q0 = [j0x - .012, .014, -.06], p1 = [0, .17, .78], q1 = [0, .005, -.2];
    look(S, p0.map((v, i) => lerp(v, p1[i], k)), q0.map((v, i) => lerp(v, q1[i], k)), t, .0003);
    const hu = eio(seg(t, H.trompetas - .1, H.trompetas + .5)), br = ss(seg(t, r, r + .5)), on = t >= r ? 1 : 0;
    men.forEach(b => b.set({ aH: lerp(.35, 2.1, hu), aJ: .25, br, lit: 1, mouth: t < r ? .12 : 0 }));
    Em.set(t, lerp(.5, .9, on)); Rg.set(t, on * 1.1);
    V.paint(on * lerp(1, .85, ss(seg(t, r, r + 1)))); V.sky.material.color.set(mixc('#ffffff', '#ffd8a0', on)).multiplyScalar(lerp(.8, 1.5, on));
    big.userData.set(on * .55 * (1 + .04 * Math.sin(t * 7)));
    S.U.uLightCol.value.set(on ? '#ffd598' : '#8e8a98'); setL(S, 0, .01, on ? .3 : .22, on ? 1.7 : .4);
    S.key.intensity = on ? 1.1 : .45; S.key.color.set(on ? '#ffe2b8' : '#a6a2b2'); S.amb.intensity = on ? .38 : .12; S.amb.color.set(on ? '#c8a87c' : '#5e5a6c');
    const up = ss(seg(t, H.l13 - .1, H.l13 + .5));
    Wt.set({ x: j0x - .028, y: -.003, tuck: .35 * (1 - up), look: lerp(.5, .1, up), rot: lerp(.03, -.05, up), blink: t < r ? 1 : blinkAt(t, 3.2, .2), k: on ? 1 : .35 });
    bnd(.45 * on);
    this._on = on; this._f = fsOf(S, ZV.men);
  }, post() { return { focus: this._f, aper: lerp(2, 1, this._on), maxCoc: 4, bloom: blo(this._on ? .5 : .3, this._on ? .9 : 1) }; },
  grade() { return this._on ? goldGrade({ vig: .45 }) : nightGrade({ expo: .9 }); } };
}

// P11 «Cada uno en su puesto. El campamento huye.»: the valley from the ring: the lights do not move. Below, the embers go out one by one and the
// tent sheets slide out of frame to the left into the dark; the valley is left empty inside the ring. No running figures, no weapons. Locked,
// only the light changes. Clawd on the crest, standing between two lights, still like them.
export function P11(E) {
  const { H } = E;
  const S = stage({ ...LIGHT.gold, light: [0, .01, -.25], lightR: .3, lightCol: '#ffd598' }); const V = valley(S, PAL.night); V.paint(.85);
  V.sky.material.color.set('#ffd8a0').multiplyScalar(1.4);
  const men = crestMen(S, PAL.lit); men.forEach(b => b.set({ aH: 2.1, br: 1, lit: 1 }));
  const R3 = mulberry(8);
  const Em = lamps(S, V.embers.map(e => ({ ...e, off: H.l14 + .3 + R3() * (H.huye - H.l14) })), { size: .0045, c0: '#d09a6a', c1: '#6a4a32', core: .7, halo: .6 });
  const Rg = lamps(S, V.ring.filter(p => p.z < -.07).map(p => ({ ...p })), { size: .0085, c0: '#fff4da', c1: '#ffd27a', core: 1.6, halo: .8 });
  const big = glow(.5, .3, '#ffcf86', 1.6); big.position.set(0, .02, -.2); S.add(big);
  const Wt = witness(S, { u: .0028, z: ZV.clawd, col: PAL.lit.front, glow: .6 });
  const bnd = band(S);
  return { S, update(t) {
    look(S, [0, .17, .78], [0, .005, -.2], t, .0002);
    V.tents.forEach((m, i) => { const a = H.huye - .3 + i * .12, p = ei(seg(t, a, a + 1.1)); m.position.x = -p * .3; m.visible = p < .999; });
    Em.set(t, .9); Rg.set(t, 1);
    big.userData.set(.42 * (1 + .04 * Math.sin(t * 7)));
    setL(S, 0, .01, .3, 1.5); S.key.intensity = 1.05; S.amb.intensity = .36; S.amb.color.set('#c8a87c');
    Wt.set({ x: men[4].mouth()[0] - .017, y: -.003, look: .15, blink: blinkAt(t, 3.5, .6), k: 1 });
    bnd(.4);
    this._f = fsOf(S, ZV.men);
  }, post() { return { focus: this._f, aper: 1, maxCoc: 3, bloom: blo(.45, .9) }; }, grade() { return goldGrade({ vig: .45 }); } };
}

// P12 echo of P1 in gold: the same frontal frame of the spring at dawn, gold now: only the three hundred, standing in a row with gaps, the broken
// jars at their feet; between each silhouette the light comes in. On «mi mano me salvó» a man in front opens his empty hand against the light.
// On the question Clawd turns to the camera. Locked, then a slow dolly in to a medium shot of Clawd (camera y lowered so he stays off the subtitles).
export function P12(E) {
  const { H } = E, P = PAL.gold;
  const S = stage({ ...LIGHT.gold, light: [-.01, .02, -.25], lightR: .3 }); const Wd = harod(S, P, { rows: 0 });
  Wd.sky.material.color.setScalar(1.05);
  const R = mulberry(21);
  for (let i = 0; i < 9; i++) {
    const x = -.105 + i * .025 + (R() - .5) * .006, h = .034 * (.95 + R() * .08), v = R();
    lay(S, { w: h * .55, h: h * 1.05, x, y: G + h * .5, z: rowZ(0) + i * .00005, col: P.sil, trans: .05, ppm: 7000, finish: { rim: .9, rimPx: 4, under: .25, rimCol: 'rgba(255,230,180,.9)' }, draw: c => { c.translate(0, -h * .5); c.scale(h, h); FIG.robe(c, v); } });
    for (const s of [-1, 1]) { const sh = lay(S, { w: .009, h: .008, x: x + s * h * .2, y: G + .0015, z: rowZ(0) + .004, col: '#3a2f24', trans: .1, ppm: 9000, finish: { rim: .6 }, draw: c => { c.save(); c.beginPath(); c.rect(s < 0 ? -.01 : 0, -.01, .01, .02); c.clip(); c.translate(0, -.0035); jarDraw(c, .007); c.restore(); } }); sh.rotation.z = s * 1.2; }
  }
  crowdRow(S, { n: 14, x0: -.2, x1: .2, y: rowY(1), h: rowH(1), z: rowZ(1), col: '#2a2117', seed: 44, gap: .45 });
  const man = human(S.U, { h: .046, z: ZH.bank - .001, col: '#100c0a', rim: .9 }); S.scene.add(man.g);
  const hand = mk(S.U, { w: .012, h: .014, z: .0002, col: '#100c0a', trans: .05, shadow: false, recv: false, ppm: 9000, finish: { rim: .9, rimPx: 3 }, draw: c => handDraw(c, .007, 1) });
  man.arm.add(hand); hand.position.set(0, -.046 * .37, .0003);
  const Wt = witness(S, { u: .0034, z: ZH.clawd, col: P.stone, glow: .6 });
  const sun = glow(.3, .3, '#fff0c8', 1.4); sun.position.set(0, G + .06, ZH.hill + .02); S.add(sun);
  const bnd = band(S);
  return { S, update(t) {
    const dz = eio(seg(t, H.l16 + .2, E.T0 + E.dur)), z = lerp(.4, .34, dz), d = z - ZH.clawd;
    const x = lerp(-.022, STONE + .012, dz), cy = camY(G - .011, lerp(.665, .7, dz), d);
    aim(S.cam, [x, cy, z, x, cy, ZH.clawd], t, { hand: .0003 });
    const op = ss(seg(t, H.l15 + 1.2, H.l15 + 1.9));
    man.set({ x: .002, y: G - .0108, a: lerp(.25, 1.45, op) }); man.g.scale.x = -1;
    hand.scale.setScalar(.6 + .4 * op); hand.rotation.z = lerp(0, .5, op);
    const turn = ss(seg(t, H.pregunta - .15, H.pregunta + .35)), lm = ss(seg(t, H.l15 + 1.1, H.l15 + 1.7)) * (1 - ss(seg(t, H.l16, H.l16 + .6)));
    Wt.set({ x: STONE, y: G - .0105, look: turn > 0 ? lerp(.3, 0, turn) : lerp(.3, .8, lm), rot: -.03 * lm, blink: blinkAt(t, 3.4, .2), k: 1 });
    sun.userData.set(.9);
    setL(S, -.01, .03, .3, 1.35); bnd(.62);
    this._f = fsOf(S, ZH.clawd);
  }, post() { return { focus: this._f, aper: 1.6, maxCoc: 4, bloom: blo(.38, 1.0) }; }, grade() { return goldGrade(); } };
}
