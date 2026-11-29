// The shots of "La red que no se rompió" (Juan 21:1–14). Each: { S, update(t), post(), grade() }; t in film seconds.
// Screen direction is fixed: the shore is always on the LEFT, the bow points left, the right side of the boat faces the camera.
// The net is the clock: empty against the stars, thrown, sunk, full, dragged, pulled ashore in three sheets that light up mesh by mesh, counted, hung.
// Jesús is a serene, featureless silhouette on the shore; God is only the light of the dawn. Clawd is the only clay-coloured thing: always to one side,
// never touching the net, never speaking to anyone. Colour: blue night → slate violet / mauve → gold. No gold light ever touches a blue sheet.
import * as THREE from 'three';
import { skyPanel, text, burst } from './paper.js';
import { stage, aim } from './stage.js';
import { mulberry, seg, ss, eio, eo, ei, lerp, clamp, TAU } from './lib.js';
import { mk, cut, tint, clawd, human, ship, waveFill, net, school, coals, rope, drops } from './actors.js';

const blo = (s = .34, th = 1.1) => ({ strength: s, radius: .6, threshold: th });
const lay = (S, o) => S.add(mk(S.U, o));
const col3 = c => new THREE.Color(c);
export const mixc = (a, b, p) => '#' + col3(a).lerp(col3(b), clamp(p)).getHexString();
const setL = (S, x, y, r, lit, c) => { S.U.uLight.value.x = x; S.U.uLight.value.y = y; S.U.uLightR.value = r; S.U.uLit.value = lit; if (c) S.U.uLightCol.value.set(c); };
const fsOf = (S, z) => S.cam.position.z - z;
const bob = (t, f, a, p = 0) => Math.sin(t * f + p) * a;
const slowBlink = (t, per = 4.2, ph = 0) => 1 - .92 * Math.max(0, 1 - Math.abs(((t + ph) % per) - .18) / .18);
const blinkAt = (t, per = 3.3, ph = 0) => 1 - .9 * Math.max(0, 1 - Math.abs(((t + ph) % per) - .1) / .1);
// camera height that puts world height gy at fraction f of the frame from the top, for a level camera at distance d
export const camY = (gy, f, d) => gy - (.5 - f) * .4617 * d;
export const face = (A, dir) => { A.g.scale.x = Math.abs(A.g.scale.x) * (dir < 0 ? -1 : 1); };   // silhouettes face +x; dir -1 = toward the shore

// —— the world ——
export const G = -.03, YH = -.014, BZ = -.09, DY = G + .008;   // water level at the boat, horizon (top of the far water), boat depth, deck line
// groups: 0 front, 1 near, 2 mid, 3 far water, 4 shore, 5 hills
export const PAL = {
  night: ['#050a18', '#0b1530', '#14224a', '#24386a', '#2a3c68', '#3e5688'],
  dawn: ['#0a0812', '#1a1628', '#2a2440', '#3a3450', '#463c5a', '#6a5f84'],
  morn: ['#120c16', '#241c2c', '#3a3046', '#4e4258', '#5e4e62', '#8a7488'],
  gold: ['#1a1008', '#2a1e18', '#4a3a3c', '#6e5a5c', '#6a5444', '#c9a57c'],
};
export const SKY = {
  night: [[0, '#02040f'], [.3, '#050b22'], [.44, '#0a1430'], [.5, '#132048'], [.56, '#0a1430'], [1, '#050a18']],
  dawn: [[0, '#0e0c22'], [.3, '#1c1838'], [.43, '#2c2a4c'], [.485, '#5a5078'], [.5, '#8a7a92'], [.56, '#3a3450'], [1, '#1a1628']],
  morn: [[0, '#5e5072'], [.28, '#8e7a90'], [.42, '#bba3a8'], [.49, '#dcc3b4'], [.5, '#ecd5be'], [.56, '#8a7488'], [1, '#4e4258']],
  gold: [[0, '#cfae7c'], [.3, '#e8cf9e'], [.44, '#f3dcae'], [.49, '#fbe9c6'], [.5, '#fff1d6'], [.56, '#c9a57c'], [1, '#6e5a5c']],
  cover: [[0, '#1c1626'], [.3, '#2c2236'], [.42, '#3a2c40'], [.455, '#6a5468'], [.475, '#b8957c'], [.49, '#ecd0a4'], [.5, '#fff0d0'], [.56, '#c9a57c'], [1, '#6e5a5c']],
};
export const RIM = { night: 'rgba(200,214,255,.45)', dawn: 'rgba(230,214,240,.45)', morn: 'rgba(255,232,220,.5)', gold: 'rgba(255,236,200,.55)' };
const SIL = '#050812', SILM = '#0e0a12';
export const SILW = '#1c1208';

// a sheet whose top is a wave line at world height `base`; band = thickness (fills to the bottom when 0)
export function wave(S, z, col, base, amp, len, ph, tr = .08, o = {}) {
  const w = o.w || 1.4, ox = o.x || 0, band = o.band || 0, hh = band ? band + amp * 2 + .01 : .6;
  return lay(S, { w, h: hh, x: ox, y: base - hh / 2 + amp, z, col, trans: tr, ppm: o.ppm || Math.min(2600, 4200 / w), shadow: o.shadow ?? true, finish: { rim: o.rim ?? .45, rimCol: o.rimCol, under: .3 }, draw: x => {
    x.translate(-ox, -(base - hh / 2 + amp));
    if (!band) { waveFill(x, { x0: ox - w / 2, x1: ox + w / 2, base, amp, len, ph, peak: o.peak ?? 1.4 }); return; }
    x.beginPath(); const yb = base - band;
    for (let u = ox - w / 2; u <= ox + w / 2 + .001; u += .001) { const a = (Math.sin(u / len * 6.283 + ph) + 1) / 2, b = Math.sin(u / (len * .47) * 6.283 + ph * 1.7); x.lineTo(u, base + amp * (Math.pow(a, o.peak ?? 1.4) + b * .12)); }
    for (let u = ox + w / 2; u >= ox - w / 2 - .001; u -= .001) x.lineTo(u, yb + amp * .6 * Math.sin(u / (len * .7) * 6.283 + ph * 2.3));
    x.closePath(); x.fill();
  } });
}
// the skies: one panel per name, the first opaque, the others fading in over it
export function skies(S, names, o = {}) {
  const ms = names.map((n, i) => {
    const m = skyPanel({ w: 3.4, h: 2.4, y: YH + (o.dy || 0), z: -.98 + i * .004, stops: SKY[n], stars: n === 'night' ? 420 : 0, starMinY: .03, seed: 9 });
    if (i) { m.material.transparent = true; m.material.opacity = 0; m.material.depthWrite = false; }
    S.add(m); return m;
  });
  return { ms, set(ops, k = 1) { ms.forEach((m, i) => { if (i) { m.material.opacity = ops[i] ?? 0; m.visible = (ops[i] ?? 0) > .002; } m.material.color.setScalar(k); }); } };
}
const hillY = x => YH + .004 + .05 * Math.exp(-(((x + .34) / .2) ** 2)) + .026 * Math.exp(-(((x + .1) / .13) ** 2)) + .016 * Math.exp(-(((x - .32) / .26) ** 2)) + .0025 * Math.sin(x * 47) + .0015 * Math.sin(x * 113);
// the lake: hills (higher on the left, the shore side), the far water, a strip of beach on the left, mid waves, near waves, the dark front waves
// o.xs: where the beach ends (its right edge); o.deep: near and front waves are bands (for the shot that goes under the water)
export function lake(S, o = {}) {
  const P = PAL[o.pal || 'night'], rc = RIM[o.pal || 'night'];
  const hills = lay(S, { w: 2.6, h: .5, y: YH - .2, z: -.62, col: P[5], trans: .4, ppm: 1600, finish: { rim: .45, rimCol: rc }, draw: c => {
    c.translate(0, -(YH - .2)); c.beginPath(); c.moveTo(-1.3, YH - .45); for (let u = -1.3; u <= 1.3; u += .003) c.lineTo(u, hillY(u)); c.lineTo(1.3, YH - .45); c.closePath(); c.fill(); } });
  const far = wave(S, -.4, P[3], YH - .0015, .0012, .07, .5, .25, { w: 2, rim: .35, rimCol: rc });
  const xs = o.xs ?? -.09;
  const shoreY = u => u < xs - .05 ? YH + .0045 + .001 * Math.sin(u * 60) : YH + .0045 - (u - (xs - .05)) * .14;
  const shore = lay(S, { w: 1.2, h: .3, x: xs - .6, y: YH - .15, z: -.38, col: P[4], trans: .15, ppm: 2400, finish: { rim: .5, rimPx: 4, rimCol: rc, under: .3 }, draw: c => {
    c.translate(-(xs - .6), -(YH - .15)); c.beginPath(); c.moveTo(xs - 1.2, YH - .3); for (let u = xs - 1.2; u <= xs + .001; u += .0015) c.lineTo(u, shoreY(u)); c.lineTo(xs, YH - .3); c.closePath(); c.fill(); } });
  const deep = !!o.deep;
  const mid = wave(S, -.2, P[2], G + .008, .0028, .06, 2.2, .18, { w: 1.6, rim: .45, rimCol: rc });
  const near = wave(S, -.065, P[1], G - .005, .0045, .075, 1.1, .08, { w: 1, rim: .45, rimCol: rc, band: deep ? .018 : 0 });
  const front = wave(S, -.03, P[0], o.frontY ?? G - .02, .007, .1, 3.3, .03, { w: .8, peak: 2, rim: .3, rimCol: rc, band: deep ? .012 : 0 });
  const L = [[front, 0], [near, 1], [mid, 2], [far, 3], [shore, 4], [hills, 5]];
  const WW = [[front, .006, .9, 0], [near, .004, .75, 1], [mid, .002, .6, 2]];
  const base = WW.map(([m]) => [m.position.x, m.position.y]);
  return { hills, far, shore, mid, near, front, L, xs, shoreTop: YH + .0045,
    paint(pA, pB, p = [0, 0, 0, 0, 0, 0], k = [1, 1, 1, 1, 1, 1]) { for (const [m, gi] of L) tint(m, mixc(PAL[pA][gi], PAL[pB][gi], typeof p === 'number' ? p : (p[gi] ?? 0)), lerp(.04, 1, k[gi] ?? 1)); },
    move(t, k = 1) { WW.forEach(([m, a, f, p], i) => { m.position.x = base[i][0] + bob(t, f, a * k, p); m.position.y = base[i][1] + bob(t, f * 1.3, a * .12 * k, p + 1); }); },
  };
}

// soft radial glow (light outside the paper: the dawn line, the rays under the water)
export function glow(w, h, col = '#ffd79a', pw = 2) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({
    uniforms: { col: { value: new THREE.Color(col) }, k: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vUv; uniform vec3 col; uniform float k; void main(){ float a = pow(max(0., 1. - length((vUv - .5) * 2.)), ${pw.toFixed(1)}); gl_FragColor = vec4(col * a * k, 1.); }`,
  }));
  m.renderOrder = 10; m.userData.set = k => { m.material.uniforms.k.value = k; m.visible = k > .002; }; return m;
}
// a darker band at the bottom of the frame, held in front of the camera, so the subtitles read on bright pictures
export function band(S) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    uniforms: { k: { value: 0 }, col: { value: new THREE.Color('#0a0604') } }, transparent: true, depthWrite: false, depthTest: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 vUv; uniform float k; uniform vec3 col; void main(){ float a = k * (1. - smoothstep(.2, .33, vUv.y)); gl_FragColor = vec4(col, a); }',
  }));
  m.renderOrder = 40; S.scene.add(m);
  const dd = .05, fw = new THREE.Vector3();
  return (k, c) => {
    m.visible = k > .002; m.material.uniforms.k.value = k; if (c) m.material.uniforms.col.value.set(c);
    S.cam.updateMatrixWorld(); S.cam.getWorldDirection(fw);
    m.position.copy(S.cam.position).addScaledVector(fw, dd); m.quaternion.copy(S.cam.quaternion);
    m.scale.set(.26 * dd * 1.1, .4617 * dd * 1.05, 1);
  };
}
// the paper title strip (only at the start), held in front of the camera, high in the dark sky, above the net
function titleStrip(S, T) {
  const W = .118, Hh = .064;
  const m = lay(S, { w: W, h: Hh, y: .088, z: -.03, col: '#e3d3b0', trans: .35, shadow: false, recv: false, ppm: 9000, finish: { rim: .3, under: .2 }, draw: x => {
    x.beginPath(); x.roundRect(-W / 2 + .001, -Hh / 2 + .001, W - .002, Hh - .002, .002); x.fill();
    cut(x, () => {
      text(x, 'LA RED QUE', 0, .0175, .0108, 'Cinzel', { weight: 800, fill: '#000' });
      text(x, 'NO SE ROMPIÓ', 0, .0028, .0108, 'Cinzel', { weight: 800, fill: '#000' });
      x.fillRect(-W * .16, -.0068, W * .32, .0005);
      text(x, 'Juan 21:1–14', 0, -.0175, .0086, 'Playfair', { weight: 'italic 500', fill: '#000' });
    });
  }, glowDraw: x => { x.fillStyle = '#fff'; x.fillRect(-W / 2, -Hh / 2, W, Hh); }, glow: .45, glowCol: '#e3d3b0', glowRes: .2 });
  m.material.transparent = true; m.material.alphaTest = .02; m.material.alphaToCoverage = false; m.material.needsUpdate = true;
  const fw = new THREE.Vector3(), up = new THREE.Vector3();
  return (t, S) => {
    const reveal = ss(seg(t, T.in, T.in + .55)), op = 1 - ss(seg(t, T.out - .45, T.out));
    const dd = .4; S.cam.updateMatrixWorld(); S.cam.getWorldDirection(fw); up.set(0, 1, 0).applyQuaternion(S.cam.quaternion);
    const ts = dd / .55 * .9 * (1 + .025 * reveal);
    m.scale.setScalar(ts); m.quaternion.copy(S.cam.quaternion);
    m.position.copy(S.cam.position).addScaledVector(fw, dd).addScaledVector(up, .4617 * dd * .34);
    m.material.userData.u.uClip.value.set(m.position.x, m.position.y, .075 * reveal * ts, 0); m.material.opacity = op; m.visible = reveal > .002 && op > .003;
  };
}

const nightGrade = (o = {}) => ({ vig: .5, sat: .95, lift: [.004, .003, .02], gain: [1.0, 1, 1.02], ...o });
export const warmGrade = (w = 1, o = {}) => ({ vig: lerp(.5, .42, w), sat: lerp(.95, 1.04, w), lift: [lerp(.006, .012, w), lerp(.003, .004, w), lerp(.016, 0, w)], gain: [lerp(1, 1.05, w), 1, lerp(1, .93, w)], ...o });

// —— the boat: a fishing boat (no mast), six disciples seated, Pedro standing, Clawd on the right gunwale (the stern side). Local coordinates on the deck line.
const SEATS = [-.062, -.044, -.024, .012, .03, .05], SEATH = [.046, .043, .048, .044, .047, .043];
export function boat(S, o = {}) {
  const L = o.L ?? .16, sc = L / .16;
  const sh = ship(S.U, { L, z: o.z ?? BZ, col: o.hull || '#070c18', furled: true }); sh.mast.visible = sh.sail.visible = false;
  sh.g.position.set(o.x ?? 0, o.y ?? DY, o.z ?? BZ); S.scene.add(sh.g);
  const col = o.col || SIL, edge = o.edge || '#b8c4f0';
  const seated = SEATS.slice(0, o.n ?? 6).map((x, i) => { const A = human(S.U, { h: SEATH[i] * sc, z: -.003 - (i % 2) * .0006, pose: 'sit', col, rim: .5, edge }); sh.g.add(A.g); A.g.position.z = -.003 - (i % 2) * .0006; A.set({ x: x * sc, y: -.0085 * sc }); face(A, i < 3 ? 1 : -1); return A; });
  let Pe = null;
  if (o.pedro) { Pe = human(S.U, { h: .064 * sc, z: -.0045, pose: o.pedro, col, rim: .55, edge, two: o.pedro === 'front' }); sh.g.add(Pe.g); Pe.g.position.z = -.0045; }
  const C = clawd(S.U, { u: o.u ?? .0022, z: .002, glow: .5 }); sh.g.add(C.g); C.g.position.z = .002;
  const all = Pe ? [...seated, Pe] : seated;
  return { sh, g: sh.g, seated, Pe, C, L, sc,
    lit(v, c) { for (const A of all) A.lit(v, c); },
    rock(t, a = .012, f = .9, dy = .0016) { sh.g.rotation.z = bob(t, f, a) + (o.list || 0); sh.g.position.y = (o.y ?? DY) + bob(t, f * .85, dy, 1); },
  };
}
// Clawd seated on the gunwale (local boat coordinates): legs hanging in front of the hull
const onRail = (B, x) => ({ x, y: .0055 * B.sc - .002, tuck: .3 });

// S1 the empty net (the hook). Blue night without a moon, only stars. Pedro stands in the boat and lifts the empty net against the sky with both arms;
// the stars pass through its meshes; three drops fall. Seated behind, the heads of the others. Clawd on the right gunwale looks up at the net.
// On «y nada» Pedro lets his arms drop a hand's breadth. On «ciento cincuenta y tres» a pale line of dawn opens on the horizon, on the left. Low angle, slow push-in.
export function S1(E) {
  const { H } = E;
  const S = stage({ light: [-.02, .06, -.4], lightR: .12, lightCol: '#9fb4e0', key: 1.0, keyCol: '#9fb4e0', amb: .34, ambCol: '#4a5a98', floor: .3 });
  skies(S, ['night']); const W = lake(S, { pal: 'night', xs: -.2 }); W.paint('night', 'night');
  const dawn = glow(.5, .035, '#f0d2a8', 1.6); dawn.position.set(-.16, YH + .012, -.7); S.add(dawn);
  const B = boat(S, { pedro: 'front', x: .0, u: .0023 });
  const N = net(S.U, { W: .054, Hh: .044, sag: .006, z: -.008, col: '#8a90a8', fishN: 0, seed: 3 }); B.g.add(N.g); N.g.position.z = -.008;
  const D = drops(S.U, { n: 3, z: -.006, col: '#dfe6ff' }); D.forEach(m => B.g.add(m));
  const title = titleStrip(S, { in: .25, out: H.title_out });
  const end = E.T0 + E.dur, PX = -.012;
  return { S, update(t) {
    const k = eio(seg(t, 0, end + .3));
    const cz = lerp(.31, .28, k), d = cz - BZ, cx = lerp(.005, .007, k), cy = camY(.012, .46, d);
    aim(S.cam, [cx, cy - .012, cz, cx, cy + .006, BZ], t, { hand: .0004 });
    W.move(t, .8); B.rock(t, .01, .8);
    const drop = ss(seg(t, H.nada - .1, H.nada + .35)) * .55;   // the arms drop a hand's breadth on «y nada»
    const lift = eo(seg(t, -.2, .5));
    const a = lerp(2.2, 2.85, lift) - .35 * drop;
    B.Pe.set({ x: PX, y: -.0045, a, a2: -a });
    // the net hangs from the hands, behind Pedro
    const hy = .064 * (.735 + .37 * Math.max(.3, -Math.cos(a)) * .98) - .0045, sway = bob(t, 1.1, .015);
    N.set({ x: PX + .0005, y: hy + .002 - .0015 * drop, rot: sway, s: 1, strings: .06, k: .9 });
    D.forEach((m, i) => { const per = 1.3, ph = (t + i * .43) % per, p = ph / per; m.position.set(PX - .018 + i * .017, hy - .046 - p * .05, -.006); m.scale.setScalar(1 - .5 * p); m.visible = p < .95; m.material.userData.u.uGlowLit.value = .7 * (1 - p); });
    B.seated.forEach((A, i) => A.set({ x: SEATS[i], y: -.0085 + bob(t, .7, .0004, i) })); B.seated[4].g.visible = B.seated[5].g.visible = false;
    B.lit(.22);
    const lk = ss(seg(t, H.nada, H.nada + .5));
    B.C.set({ ...onRail(B, .03), rot: lerp(.16, .05, lk), look: lerp(-.55, -.25, lk), aL: .25, blink: slowBlink(t, 4.1, 1.6), k: .9 });
    dawn.userData.set(.7 * eo(seg(t, H.cifra - .1, H.cifra + 1.2)));
    dawn.scale.x = lerp(.2, 1, eo(seg(t, H.cifra - .1, H.cifra + 1.4)));
    setL(S, -.02, .06, .14, .9, '#9fb4e0');
    title(t, S);
    this._f = fsOf(S, BZ - .005);
  }, post() { return { focus: this._f, aper: 6, maxCoc: 5, bloom: blo(.38, 1.0) }; }, grade() { return nightGrade(); } };
}

// S2 the night passes; someone on the shore. A fixed wide shot of the whole boat with the seven; only the light changes: the stars go out, the sky goes
// from blue to slate violet to dawn. On «alguien en la orilla» a small standing silhouette on the strip of beach on the left; rack focus from the boat to it.
// On «no lo reconocieron», heads that turn and look at each other. Clawd, in the stern, lifts his head toward the left with the others, not before.
export function S2(E) {
  const { H } = E;
  const S = stage({ light: [-.1, .04, -.5], lightR: .3, lightCol: '#9fb4e0', key: 1.0, keyCol: '#9fb4e0', amb: .34, ambCol: '#4a5a98', floor: .3 });
  const sk = skies(S, ['night', 'dawn']); const W = lake(S, { pal: 'night', xs: -.055 });
  const dawn = glow(.6, .05, '#f0d2a8', 1.6); dawn.position.set(-.2, YH + .014, -.7); S.add(dawn);
  const B = boat(S, { pedro: 'stand', x: .0, u: .0019 });
  const J = human(S.U, { h: .046, z: -.383, pose: 'front', col: '#0a0812', rim: .4, edge: '#e8d4c8', noArm: true, fadeable: true }); S.scene.add(J.g);
  const T0 = E.T0, OR = H.orilla + .35, NR = H.noreconocen;
  return { S, update(t) {
    const cz = .62, d = cz - BZ, cx = -.012, cy = camY(DY, .64, d);
    aim(S.cam, [cx, cy, cz, cx, cy + .004, BZ], t, { hand: .00025 });
    const n = ss(seg(t, T0 - .2, H.l05 - .2));            // night → dawn
    sk.set([1, n], lerp(1, 1.05, n));
    W.paint('night', 'dawn', [n * .8, n * .85, n * .9, n, n, n], [1, 1, 1, 1, lerp(.85, 1, n), lerp(.8, 1, n)]);
    W.move(t, .6); B.rock(t, .008, .7);
    dawn.userData.set(lerp(.55, 1.0, n)); dawn.scale.x = lerp(.6, 1.3, n);
    setL(S, -.1, .04, .3, lerp(.8, 1.0, n), mixc('#9fb4e0', '#c8b8d8', n));
    S.key.color.copy(col3('#9fb4e0').lerp(col3('#c0b0d0'), n)); S.amb.color.copy(col3('#4a5a98').lerp(col3('#5a4e7a'), n));
    const app = ss(seg(t, OR - .2, OR + .5));
    J.fade(app); J.lit(.25 + .3 * n, '#e8d4c8'); J.set({ x: W.xs - .045, y: W.shoreTop - .0005 }); J.g.visible = app > .003;
    // the heads turn toward the shore at «alguien en la orilla», then look at each other at «no lo reconocieron»
    B.seated.forEach((A, i) => {
      const turn = t > OR + .1 + i * .07, back = t > NR + .15 + (i % 3) * .12 && t < NR + .9 + (i % 2) * .3 && i % 2 === 1;
      A.set({ x: SEATS[i], y: -.0085 + bob(t, .6, .0003, i) }); face(A, back ? 1 : (turn ? -1 : (i < 3 ? 1 : -1)));
    });
    B.Pe.set({ x: -.004, y: -.0045, a: .1 }); face(B.Pe, t > OR ? -1 : 1);
    B.lit(lerp(.15, .3, n), mixc('#b8c4f0', '#e0d0e0', n));
    const lk = ss(seg(t, OR + .15, OR + .6));
    B.C.set({ ...onRail(B, .066), look: lerp(.1, -.9, lk), rot: lerp(0, .1, lk), blink: slowBlink(t, 3.9, .5), k: .85 });
    this._f = lerp(fsOf(S, BZ), fsOf(S, -.38), ss(seg(t, OR, OR + .9)));
  }, post() { return { focus: this._f, aper: 7, maxCoc: 6, bloom: blo(.36, 1.0) }; }, grade() { return nightGrade({ lift: [.006, .003, .016] }); } };
}

// —— under the water (S3 end and S4): the rays, the dark deep, a few bubbles ——
function underwater(S) {
  const deep = skyPanel({ w: 1.2, h: .6, y: G - .012 - .3, z: -.15, stops: [[0, '#1a3360'], [.12, '#0f2244'], [.45, '#0b1a3a'], [1, '#04091a']] }); S.add(deep);
  const rays = [[-.04, .3], [.03, -.2], [.075, .1]].map(([x, r]) => { const m = glow(.03, .22, '#9fb4e0', 1.2); m.position.set(x, G - .1, -.12); m.rotation.z = r; S.add(m); return m; });
  const Q = mulberry(6), bub = Array.from({ length: 4 }, (_, i) => { const r = .0012 + Q() * .001; const m = lay(S, { w: r * 2.4, h: r * 2.4, z: -.05, col: '#9fb4e0', trans: .7, shadow: false, recv: false, ppm: 12000, finish: { rim: .6, under: 0 }, draw: x => { x.lineWidth = r * .35; x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); } }); m.userData.ph = Q(); m.userData.x0 = (Q() - .5) * .08; return m; });
  return { deep, rays, bub, set(t, k = 1) { rays.forEach((m, i) => m.userData.set(k * (.16 + .05 * Math.sin(t * .9 + i * 2)))); bub.forEach((m, i) => { const p = ((t * .35 + m.userData.ph) % 1); m.position.set(.03 + m.userData.x0 + .004 * Math.sin(t * 2 + i), lerp(G - .13, G - .02, p), -.05); }); } };
}

// S3 «Echad la red a la derecha»: medium on Pedro and another disciple on the right side; anticipation (they turn back) and the throw: the net opens
// into a fan, comes toward the camera across the front sheets and falls into the water in the foreground. Silence 1: a tilt down through the water line:
// under the water, deep blue, cold rays; the net sinks slowly, open, EMPTY; above, at the water line, the hull and Clawd's head over the gunwale.
export function S3(E) {
  const { H } = E;
  const S = stage({ light: [-.04, .05, -.4], lightR: .2, lightCol: '#b8a8d0', key: 1.0, keyCol: '#b8b0d8', amb: .34, ambCol: '#544c80', floor: .3 });
  skies(S, ['dawn']); const W = lake(S, { pal: 'dawn', xs: -.2, deep: true }); W.paint('dawn', 'dawn');
  const U = underwater(S);
  const dawn = glow(.6, .05, '#f0d2a8', 1.6); dawn.position.set(-.2, YH + .014, -.7); S.add(dawn); dawn.userData.set(1);
  const B = boat(S, { pedro: 'stand', x: .02, u: .0024, col: SILM, edge: '#e0d0e0' });
  const Ot = human(S.U, { h: .06, z: -.0042, pose: 'stand', col: SILM, rim: .55, edge: '#e0d0e0' }); B.g.add(Ot.g); Ot.g.position.z = -.0042;
  B.seated[3].g.visible = B.seated[4].g.visible = B.seated[5].g.visible = false;
  const N = net(S.U, { W: .066, Hh: .05, sag: .007, z: -.06, col: '#8a8aa0', fishN: 0, seed: 3 }); S.scene.add(N.g);
  const bnd = band(S);
  const A = H.lanza - .55, L0 = H.lanza, S1 = H.silencio1, splash = drops(S.U, { n: 5, z: -.035, col: '#c8c8e8' }); splash.forEach(m => S.add(m));
  return { S, update(t) {
    const dn = eio(seg(t, S1 + .05, S1 + 1.1)), cz = .31, d = cz - BZ;
    const cx = .03, cy = lerp(camY(DY, .58, d), G - .047, dn);
    aim(S.cam, [cx, cy, cz, cx, cy - .004 * dn, BZ], t, { hand: lerp(.0004, .00008, dn) });
    W.move(t, .7); B.rock(t, .009, .8); U.set(t, dn);
    // anticipation: both turn their bodies back, then throw forward (toward the camera, over the right side)
    const ant = ss(seg(t, A, A + .4)) * (1 - ss(seg(t, L0 - .05, L0 + .1))), thr = eo(seg(t, L0 - .05, L0 + .25));
    const arm = lerp(.2, -1.0, ant) + 2.4 * thr * (1 - .6 * ss(seg(t, L0 + .4, L0 + 1)));
    B.Pe.set({ x: -.022, y: -.0045, a: arm, rot: .1 * ant - .08 * thr }); Ot.set({ x: .006, y: -.0045, a: arm * .9, rot: .08 * ant - .06 * thr }); face(Ot, -1);
    B.seated.forEach((Sd, i) => Sd.set({ x: SEATS[i], y: -.0085 }));
    B.lit(.35, '#e0d0e0'); Ot.lit(.35, '#e0d0e0');
    // the net: held (folded small) → a fan toward the camera → falls into the water in front → sinks, open and empty (silence 1)
    const fly = seg(t, L0, L0 + .7), fall = ss(seg(t, L0 + .55, S1 + .2)), sink = seg(t, S1, S1 + 1.6);
    const bx = B.g.position.x, by = B.g.position.y;
    if (t < L0) N.set({ x: bx + .012, y: by + .03 - .02 * ant, z: BZ - .002, s: .35, rot: .3, strings: .04, k: .6 });
    else if (t < S1 + .2) N.set({ x: lerp(bx + .012, bx + .006, fly), y: lerp(by + .03, G + .018, eo(fly)) - .02 * fall, z: lerp(BZ - .002, -.05, eo(fly)), s: lerp(.35, 1.05, eo(fly)), sy: lerp(.35, .7, eo(fly)) * (1 - .3 * fall), rot: lerp(.3, -.05, fly), strings: .04, k: .7 });
    else N.set({ x: bx + .006 + .004 * Math.sin(t), y: lerp(G - .03, G - .075, eo(sink)), z: -.056, s: lerp(1.0, 1.08, sink), sy: lerp(.85, 1.0, eo(sink)), rot: bob(t, .8, .03), strings: .03, k: .55 });
    tint(N.lat, t > S1 + .1 ? '#5a6890' : '#8a8aa0', .9);
    splash.forEach((m, i) => { const p = seg(t, L0 + .65, L0 + 1.2); const a = -1.2 + i * .6; m.position.set(bx + .006 + Math.cos(a + 1.57) * .025 * p, G - .015 + Math.sin(Math.PI * p) * .018 * (1 - Math.abs(i - 2) * .2), -.034); m.visible = p > 0 && p < 1; m.material.userData.u.uGlowLit.value = .5; });
    // Clawd leans back as the net passes, then looks over the edge (only his head and arms above the gunwale)
    const back = ss(seg(t, L0 - .1, L0 + .2)) * (1 - ss(seg(t, L0 + .5, L0 + .8))), peek = ss(seg(t, L0 + .7, S1 + .4));
    const r = onRail(B, .03);
    B.C.set({ x: r.x - .004 * back, y: lerp(r.y, -.009, peek), rot: .15 * back - .18 * peek, aL: lerp(.2, .95, peek), aR: lerp(.2, .95, peek), look: lerp(-.3, -.6, peek), blink: t > S1 ? 1 : slowBlink(t, 3.7, .2), k: .85, tuck: .3 * (1 - peek) });
    B.C.g.position.z = lerp(.002, -.0012, ss(seg(t, L0 + .75, L0 + .9)));
    bnd(.7 * (1 - dn));
    this._f = lerp(fsOf(S, BZ), fsOf(S, -.056), dn); this._dn = dn;
  }, post() { return { focus: this._f, aper: 6, maxCoc: 5, bloom: blo(.32, 1.05) }; }, grade() { return nightGrade({ expo: lerp(1, .95, this._dn) }); } };
}

// S4 the net fills: first frame after the silence, the net goes taut with a jolt (its edges jump). From the sides come schools of paper fish (pale
// silver, three depths) and fill the meshes. Tilt back up: the boat heels to the right; the disciples pull on the rope leaning back and the net does not rise.
// Clawd holds on to the gunwale with both arms (the boat, never the rope) and looks at the taut net.
export function S4(E) {
  const { H } = E;
  const S = stage({ light: [-.04, .05, -.4], lightR: .2, lightCol: '#b8a8d0', key: 1.0, keyCol: '#b8b0d8', amb: .34, ambCol: '#544c80', floor: .3 });
  skies(S, ['dawn']); const W = lake(S, { pal: 'dawn', xs: -.2, deep: true }); W.paint('dawn', 'dawn');
  const U = underwater(S);
  const dawn = glow(.6, .05, '#f0d2a8', 1.6); dawn.position.set(-.2, YH + .014, -.7); S.add(dawn); dawn.userData.set(1);
  const B = boat(S, { pedro: 'stand', x: .02, u: .0022, col: SILM, edge: '#e0d0e0' });
  const Ot = human(S.U, { h: .06, z: -.0042, pose: 'stand', col: SILM, rim: .55, edge: '#e0d0e0' }); B.g.add(Ot.g); Ot.g.position.z = -.0042;
  B.seated[3].g.visible = B.seated[4].g.visible = B.seated[5].g.visible = false;
  const N = net(S.U, { W: .066, Hh: .05, sag: .007, z: -.056, col: '#5a6890', fishN: 51, fishCol: '#bcc6d8', seed: 3 }); S.scene.add(N.g);
  const schs = [[-1, -.0565, 5], [1, -.058, 6], [-1, -.062, 7]].map(([sg, z, sd]) => ({ sg, s: S.add(school(S.U, { n: 12, w: .06, h: .026, z, seed: sd })) }));
  const R = rope(S.U, { z: -.058, col: '#8a8aa0' }); S.add(R.m);
  const bnd = band(S);
  const TN = H.tensa, UP = TN + .9;
  return { S, update(t) {
    const up = eio(seg(t, UP, UP + 1.3)), cz = .31, d = cz - BZ;
    const cx = .03, cy = lerp(G - .047, camY(DY, .56, d), up);
    aim(S.cam, [cx, cy, cz, cx, cy, BZ], t, { hand: lerp(.0002, .0006, up) });
    W.move(t, 1.2); U.set(t, 1 - up);
    const heel = ss(seg(t, TN, TN + .5));
    B.rock(t, .006, 1.4); B.g.rotation.z += -.07 * heel; B.g.position.y -= .003 * heel;
    // the jolt: the net jumps taut, then the fish come in from both sides and fill it
    const jolt = t < TN ? 0 : Math.exp(-(t - TN) * 5) * Math.sin((t - TN) * 30);
    const fill = ss(seg(t, TN + .1, TN + 1.0));
    N.set({ x: .036, y: G - .072 - .002 * fill + .003 * jolt, s: 1.08 + .03 * jolt, sy: 1 - .04 * jolt, rot: .02 * jolt - .05 * heel, fill, strings: .03, k: .6, lit: 0 });
    schs.forEach(({ sg, s }, i) => { const p = eo(seg(t, TN + .05 + i * .1, TN + .9 + i * .1)); s.position.set(.036 + sg * lerp(.11, .0, p), G - .1 + i * .008, s.position.z); s.visible = p < .97; });
    // the rope from the gunwale to the net (taut); the two pull leaning back
    const pull = ss(seg(t, TN + .2, TN + .5)), ten = Math.sin(t * 7) * .02 * pull;
    const lean = .3 * pull + ten;
    B.Pe.set({ x: -.026, y: -.0045, a: 1.1 * pull + .2, rot: lean }); Ot.set({ x: .0, y: -.0045, a: 1.0 * pull + .2, rot: lean * .9 }); face(B.Pe, 1); face(Ot, 1);
    B.g.updateMatrixWorld(); const hand = new THREE.Vector3(.012, .03, 0).applyMatrix4(B.g.matrixWorld);
    R.set([hand.x, hand.y], [.036 - .028, G - .072]); R.m.visible = pull > .01;
    B.seated.forEach((Sd, i) => Sd.set({ x: SEATS[i], y: -.0085 }));
    B.lit(.35, '#e0d0e0'); Ot.lit(.35, '#e0d0e0');
    const hold = ss(seg(t, TN + .05, TN + .3));
    const r = onRail(B, .032);
    B.C.set({ x: r.x, y: lerp(-.009, r.y, ss(seg(t, UP - .2, UP + .4))), aL: lerp(.95, 1.25, hold), aR: lerp(.95, 1.25, hold), rot: lerp(-.18, .05, ss(seg(t, UP, UP + .6))), look: -.5, blink: slowBlink(t, 3.5, 1.1), k: .9 });
    B.C.g.position.z = t < UP + .1 ? -.0012 : .002;
    bnd(.7 * up);
    this._f = lerp(fsOf(S, -.056), fsOf(S, BZ), up);
  }, post() { return { focus: this._f, aper: 6, maxCoc: 5, bloom: blo(.32, 1.05) }; }, grade() { return nightGrade(); } };
}

// S5 «¡Es el Señor!»: in the heeled boat, the beloved disciple rises and stretches his arm toward the shore; Pedro, in front, turns his head. Far away, the
// figure on the shore with a warm dawn edge. Rack focus from the disciple (in front) to the shore. Mauve morning (the blue has gone before the warmth comes).
export function S5(E) {
  const { H } = E;
  const S = stage({ light: [-.12, .02, -.5], lightR: .35, lightCol: '#ffd9a6', key: 1.1, keyCol: '#f0d8d0', amb: .38, ambCol: '#8a7488', floor: .32 });
  skies(S, ['morn']); const W = lake(S, { pal: 'morn', xs: -.03 }); W.paint('morn', 'morn');
  const sun = glow(.4, .07, '#ffd9a6', 1.5); sun.position.set(-.26, YH + .02, -.7); S.add(sun); sun.userData.set(.9);
  const B = boat(S, { pedro: 'stand', x: .01, u: .0022, col: SILM, edge: '#ffe2c0', list: -.03 });
  B.seated[1].g.visible = B.seated[3].g.visible = B.seated[4].g.visible = B.seated[5].g.visible = false;
  const Dm = human(S.U, { h: .058, z: -.0035, pose: 'stand', col: SILM, rim: .6, edge: '#ffe2c0' }); B.g.add(Dm.g); Dm.g.position.z = -.0035;
  const J = human(S.U, { h: .05, z: -.383, pose: 'front', col: '#160e14', rim: .5, edge: '#ffe2b0', noArm: true }); S.scene.add(J.g);
  const bnd = band(S);
  const SE = H.senor;
  return { S, update(t) {
    const k = eio(seg(t, E.T0, E.T0 + E.dur)), cz = lerp(.38, .39, k), d = cz - BZ, cx = lerp(-.008, -.014, k), cy = camY(DY, .62, d);
    aim(S.cam, [cx, cy, cz, cx - .004, cy + .003, BZ], t, { hand: .0005 });
    W.move(t, .9); B.rock(t, .008, 1.0);
    const rise = ss(seg(t, SE - .1, SE + .3)), point = eo(seg(t, SE + .25, SE + .7));
    Dm.set({ x: -.044, y: -.0045 - .016 * (1 - rise), a: lerp(.2, 1.55, point), rot: -.05 * point }); face(Dm, -1); Dm.g.scale.y = lerp(.7, 1, rise);
    const turn = t > SE + .75;
    B.Pe.set({ x: .006, y: -.0045, a: .3 + bob(t, 1.3, .05), rot: turn ? -.04 : .02 }); face(B.Pe, turn ? -1 : 1);
    B.seated.forEach((Sd, i) => { Sd.set({ x: SEATS[i], y: -.0085 }); if (t > SE + .9 + i * .08) face(Sd, -1); });
    B.lit(.5, '#ffe2c0'); Dm.lit(lerp(.4, .8, point), '#ffe2c0');
    J.set({ x: W.xs - .04, y: W.shoreTop - .0005 }); J.lit(.9, '#ffe2b0');
    const lk = ss(seg(t, SE + .8, SE + 1.3));
    B.C.set({ ...onRail(B, .016), look: lerp(0, -.95, lk), rot: lerp(-.03, .06, lk), blink: slowBlink(t, 4.0, .9), k: .85 });
    setL(S, -.12, .02, .35, 1.0, '#ffd9a6');
    bnd(.65);
    this._f = lerp(fsOf(S, BZ - .004), fsOf(S, -.38), ss(seg(t, SE + .6, SE + 1.3)));
  }, post() { return { focus: this._f, aper: 8, maxCoc: 7, bloom: blo(.36, 1.0) }; }, grade() { return warmGrade(.35); } };
}

// S6 Pedro jumps: he girds his garment (both hands to the waist, a tug), anticipation (he crouches on the gunwale) and jumps to the left; he enters the water
// in a fan of paper drops; then only his head and one arm moving toward the shore between waves. The boat stays in frame on the right. A fast lateral move
// to the left with the front waves running. Clawd in the boat, arms up in surprise; he stays in the boat.
export function S6(E) {
  const { H } = E;
  const S = stage({ light: [-.12, .02, -.5], lightR: .35, lightCol: '#ffd9a6', key: 1.1, keyCol: '#f0d8d0', amb: .38, ambCol: '#8a7488', floor: .32 });
  skies(S, ['morn']); const W = lake(S, { pal: 'morn', xs: -.2 }); W.paint('morn', 'morn');
  const sun = glow(.4, .07, '#ffd9a6', 1.5); sun.position.set(-.28, YH + .02, -.7); S.add(sun); sun.userData.set(.9);
  const B = boat(S, { x: .02, u: .0022, col: SILM, edge: '#ffe2c0', list: -.02 }); B.seated[1].g.visible = B.seated[2].g.visible = false;
  const Pe = human(S.U, { h: .064, z: BZ - .002, pose: 'stand', col: SILM, rim: .6, edge: '#ffe2c0' }); S.scene.add(Pe.g);
  const Pk = human(S.U, { h: .064, z: BZ - .002, pose: 'kneel', col: SILM, rim: .6, edge: '#ffe2c0' }); S.scene.add(Pk.g);
  const spl = drops(S.U, { n: 7, z: -.06, col: '#f0e0e0', r: .0013 }); spl.forEach(m => S.add(m));
  const bnd = band(S);
  const CI = H.cine, SA = H.salto, JU = SA + .15, IN = JU + .45;
  return { S, update(t) {
    const tr = eio(seg(t, SA - .2, E.T0 + E.dur + .2)), cz = .45, d = cz - BZ, cx = lerp(.012, -.046, tr), cy = camY(DY, .62, d);
    aim(S.cam, [cx, cy, cz, cx, cy + .002, BZ], t, { hand: .0007 });
    W.move(t, 1.1); B.rock(t, .01, 1.1);
    W.front.position.x += -.05 * tr; W.near.position.x += -.02 * tr;   // the front waves run (parallax)
    B.seated.forEach((Sd, i) => { Sd.set({ x: SEATS[i], y: -.0085 }); face(Sd, -1); }); B.lit(.5, '#ffe2c0');
    const bx = B.g.position.x, by = B.g.position.y;
    // gird (hands to the waist, a tug) → crouch on the bow gunwale → jump (an arc to the left) → water → swim (head and one arm)
    const gird = ss(seg(t, CI + .1, CI + .5)) * (1 - ss(seg(t, CI + .9, CI + 1.2))), tug = Math.max(0, Math.sin(seg(t, CI + .5, CI + .8) * Math.PI));
    const walk = ss(seg(t, CI + 1.0, SA - .25)), crouch = t > SA - .3 && t < JU;
    const jp = seg(t, JU, IN), swim = seg(t, IN, IN + 3);
    let px = lerp(bx - .02, bx - .062, walk), py = by - .0045 + .004 * walk, prot = 0;
    if (t >= JU) { px = lerp(bx - .062, bx - .08, eo(jp)); py = lerp(by - .0045 + .004, G - .045, ei(jp)) + Math.sin(Math.PI * jp) * .03; prot = lerp(0, .9, jp); }
    if (t >= IN) { px = bx - .08 - .016 * swim; py = G - .044 + bob(t, 6, .0012); prot = .3; }
    Pe.g.visible = !crouch; Pk.g.visible = crouch;
    Pe.g.position.z = t >= JU + .1 ? -.074 : BZ - .002;
    Pe.set({ x: px, y: py - .0015 * tug, rot: prot, a: t >= IN ? (t * 7.5) % TAU : (t >= JU ? 2.6 : lerp(.2, -.35, gird) + .3 * tug) }); face(Pe, -1);
    Pk.set({ x: px, y: py, a: -.6 }); face(Pk, -1);
    Pe.lit(t >= IN ? .4 : .7, '#ffe2c0'); Pk.lit(.7, '#ffe2c0');
    spl.forEach((m, i) => { const p = seg(t, IN - .05, IN + .55), a = (i / 6) * Math.PI; m.position.set(bx - .085 + Math.cos(a) * .028 * p, G - .012 + Math.sin(a) * .03 * Math.sin(Math.PI * p), -.06); m.visible = p > 0 && p < 1; m.material.userData.u.uGlowLit.value = .6; });
    const sur = ss(seg(t, JU - .05, JU + .2));
    B.C.set({ ...onRail(B, -.03), aL: lerp(.2, 2.0, sur) + bob(t, 9, .1) * sur, aR: lerp(.2, 2.0, sur) - bob(t, 9, .1) * sur, look: lerp(-.3, -1, sur), blink: slowBlink(t, 3.4, .4), k: .95 });
    bnd(.65);
    this._f = fsOf(S, BZ);
  }, post() { return { focus: this._f, aper: 7, maxCoc: 6, bloom: blo(.36, 1.0) }; }, grade() { return warmGrade(.4); } };
}

// S7 «a unos doscientos codos»: beside the boat, which moves left dragging the full net under the water line (its bulk and the taut rope at the stern).
// The shore, on a far sheet, comes nearer and grows by parallax: the distance made of layers. Clawd seated in the stern near the rope (never touching it).
export function S7(E) {
  const { H } = E;
  const S = stage({ light: [-.12, .02, -.5], lightR: .35, lightCol: '#ffd9a6', key: 1.1, keyCol: '#f0d8d0', amb: .38, ambCol: '#8a7488', floor: .32 });
  const sk = skies(S, ['morn', 'gold']); const W = lake(S, { pal: 'morn', xs: .0 }); W.paint('morn', 'morn');
  const sun = glow(.4, .07, '#ffd9a6', 1.5); sun.position.set(-.3, YH + .02, -.7); S.add(sun); sun.userData.set(.9);
  const B = boat(S, { x: 0, u: .0024, col: SILM, edge: '#ffe2c0', n: 6 });
  const J = human(S.U, { h: .05, z: -.383, pose: 'front', col: '#160e14', rim: .5, edge: '#ffe2b0', noArm: true }); S.scene.add(J.g);
  const fire = glow(.012, .01, '#ffe0a0', 1.5); S.add(fire);
  const N = net(S.U, { W: .07, Hh: .012, sag: .003, z: -.05, col: '#7a6a78', fishN: 51, fishCol: '#8a7c90', seed: 8 }); S.scene.add(N.g);
  const R = rope(S.U, { z: -.052, col: '#6a5a70' }); S.add(R.m);
  const bnd = band(S);
  const T0 = E.T0, v = .018;
  return { S, update(t) {
    const p = t - T0, bx = -v * p;
    const cz = .42, d = cz - BZ, cx = bx + .03, cy = camY(DY, .62, d);
    aim(S.cam, [cx, cy, cz, cx, cy + .002, BZ], t, { hand: .0005 });
    W.move(t, 1.0);
    B.g.position.x = bx; B.rock(t, .009, 1.2);
    // the shore comes nearer: its sheet moves toward the camera and slides right as the boat goes left
    const app = eio(seg(t, T0, T0 + E.dur + .3));
    W.shore.position.z = lerp(-.44, -.33, app); W.shore.position.x = (W.xs - .6) + lerp(-.05, .01, app) + bx * .6;
    const sz = W.shore.position.z, sx = W.shore.position.x + .6;
    J.g.position.z = sz - .002; J.set({ x: sx - .04, y: W.shoreTop - .0005 }); J.lit(.9, '#ffe2b0');
    fire.position.set(sx - .055, W.shoreTop + .002, sz - .001); fire.userData.set(.5 + .1 * Math.sin(t * 9));
    // the net dragged behind the stern, half under the front waves
    N.set({ x: bx + .072, y: G + .005 + bob(t, 1.3, .0008), s: 1, rot: .04, fill: 1, lit: 0, k: .6, fishK: .55 });
    B.g.updateMatrixWorld(); const st = new THREE.Vector3(.075, .006, 0).applyMatrix4(B.g.matrixWorld);
    R.set([st.x, st.y], [bx + .072 - .035, G + .004]);
    B.seated.forEach((Sd, i) => { Sd.set({ x: SEATS[i], y: -.0085, a: .9 + bob(t, 3, .25, i) }); face(Sd, -1); }); B.lit(.5, '#ffe2c0');
    B.C.set({ ...onRail(B, .052), look: -.85, rot: .04, blink: slowBlink(t, 3.8, 1.4), k: .9 });
    const gw = ss(seg(t, H.l09b, E.T0 + E.dur + .3)); sk.set([1, gw * .6]);
    bnd(.65);
    this._f = fsOf(S, BZ);
  }, post() { return { focus: this._f, aper: 7, maxCoc: 6, bloom: blo(.36, 1.0) }; }, grade() { return warmGrade(.5); } };
}

// —— the beach (S8–S12): the lake behind, the wet sand, the dry sand where the fire is, the dark umber front (the subtitle band) ——
export const SY = G - .004, SZ = -.1;   // the sand where the fire and the figures are
export function beach(S, o = {}) {
  const pal = o.pal || 'gold', P = PAL[pal], rc = RIM[pal];
  const hills = lay(S, { w: 2.6, h: .5, y: YH - .2, z: -.62, col: P[5], trans: .4, ppm: 1600, finish: { rim: .45, rimCol: rc }, draw: c => {
    c.translate(0, -(YH - .2)); c.beginPath(); c.moveTo(-1.3, YH - .45); for (let u = -1.3; u <= 1.3; u += .003) c.lineTo(u, hillY(-u * .8 + .1) - .008); c.lineTo(1.3, YH - .45); c.closePath(); c.fill(); } });
  const far = wave(S, -.4, P[3], YH - .0015, .0012, .07, .5, .25, { w: 2, rim: .35, rimCol: rc });
  const mid = wave(S, -.2, P[2], G + .009, .0024, .06, 2.2, .2, { w: 1.6, rim: .5, rimCol: rc });
  const wet = wave(S, -.135, o.wet || '#2a1e18', G + .0035, .0012, .09, .7, .06, { w: 1.2, rim: .55, rimCol: rc, peak: 1 });
  const sand = wave(S, SZ - .004, o.sand || '#3a2a1e', SY, .0015, .14, 1.9, .05, { w: 1, rim: .5, rimCol: rc, peak: 1 });
  const front = wave(S, -.035, P[0], o.frontY ?? G - .03, .005, .12, 4.1, .02, { w: .8, peak: 1.2, rim: .3, rimCol: rc });
  return { hills, far, mid, wet, sand, front, L: [[front, 0], [mid, 2], [far, 3], [hills, 5]],
    paint(pA, pB, p = 0, k = [1, 1, 1, 1, 1, 1]) { for (const [m, gi] of this.L) tint(m, mixc(PAL[pA][gi], PAL[pB][gi], p), lerp(.04, 1, k[gi] ?? 1)); },
    move(t) { mid.position.x = bob(t, .5, .002); },
  };
}

// S8 «En tierra: brasas, un pez y pan»: a crane down from the dawn sky to the shore: the small fire (cream embers, one fish on top, a loaf beside); next
// to it, standing, the silhouette of Jesús, serene, with a warm edge. Pedro comes out of the water, dripping, at the back on the left; the boat touches
// the sand on the right. Clawd, small, in the boat; he gets down onto the sand and stays by it. The crackle of the embers comes in under l09 (J-cut).
export function S8(E) {
  const { H } = E;
  const S = stage({ light: [0, .05, -.6], lightR: .4, lightCol: '#ffd88f', key: 1.2, keyCol: '#ffe8c8', amb: .42, ambCol: '#b89a80', floor: .4 });
  const sk = skies(S, ['morn', 'gold']); const Bc = beach(S, { pal: 'gold' }); Bc.paint('morn', 'gold', .6);
  const sun = glow(.5, .12, '#ffd88f', 1.6); sun.position.set(-.05, YH + .015, -.7); S.add(sun);
  const F = coals(S.U, { s: .03, z: SZ + .004 }); S.scene.add(F.g);
  const J = human(S.U, { h: .066, z: SZ - .001, pose: 'front', col: SILW, rim: .6, edge: '#ffd9a0', noArm: true }); S.scene.add(J.g);
  const Pe = human(S.U, { h: .052, z: -.17, pose: 'stand', col: SILW, rim: .6, edge: '#ffd9a0' }); S.scene.add(Pe.g);
  wave(S, -.165, '#5e4c50', G + .0062, .0016, .05, 1.3, .2, { w: .3, x: -.06, rim: .5, rimCol: RIM.gold });   // the water around Pedro's legs
  const B = boat(S, { x: .045, z: -.125, L: .11, u: .0018, col: SILW, edge: '#ffd9a0', n: 6, y: G + .006 });
  const dr = drops(S.U, { n: 3, z: -.168, col: '#fff0d0', r: .0008 }); dr.forEach(m => S.add(m));
  const bnd = band(S);
  const T0 = E.T0, end = T0 + E.dur;
  return { S, update(t) {
    const cr = eio(seg(t, T0 - .2, H.l10 + 1.2)), cz = .42, d = cz - SZ, cx = -.004, cy = lerp(.085, camY(SY, .62, d), cr);
    aim(S.cam, [cx, cy, cz, cx, cy + lerp(.03, .004, cr), SZ], t, { hand: .0004 });
    const gw = ss(seg(t, T0, end)); sk.set([1, .6 + .4 * gw]); Bc.paint('morn', 'gold', .6 + .4 * gw); Bc.move(t);
    sun.userData.set(.8 + .3 * gw);
    F.set(-.012, SY, t, 1); J.set({ x: -.034, y: SY }); J.lit(1.0, '#ffd9a0');
    // Pedro wades out of the water at the back on the left
    const w = seg(t, T0, end + .5), px = lerp(-.075, -.058, w), wy = lerp(G - .012, G + .0035, eo(w));
    Pe.set({ x: px, y: wy + Math.abs(Math.sin(t * 6)) * .0006, a: Math.sin(t * 6) * .3, rot: -.04 }); face(Pe, 1); Pe.lit(.8, '#ffd9a0');
    dr.forEach((m, i) => { const p = ((t * 1.2 + i * .33) % 1); m.position.set(px + (i - 1) * .006, wy + .04 - p * .03, -.168); m.visible = p < .9; m.material.userData.u.uGlowLit.value = .5; });
    B.g.rotation.z = .02; B.seated.forEach((Sd, i) => { Sd.set({ x: SEATS[i], y: -.0085 }); face(Sd, -1); }); B.lit(.6, '#ffd9a0');
    // Clawd hops down from the boat onto the sand and stays by it
    const hop = seg(t, H.l10 + .6, H.l10 + 1.2), hy = Math.sin(Math.PI * hop) * .01;
    if (hop <= 0) B.C.set({ ...onRail(B, -.005), look: -.8, blink: slowBlink(t, 3.3, .2), k: .85 });
    else { const byw = B.g.position.y; B.C.g.position.z = .015; B.C.set({ x: lerp(-.005, -.035, ss(hop)), y: lerp(.004, SY - byw + .001, ss(hop)) + hy, aL: 1.2 * Math.sin(Math.PI * hop), aR: 1.2 * Math.sin(Math.PI * hop), look: -.8, k: .85 }); }
    bnd(.65);
    this._f = fsOf(S, SZ);
  }, post() { return { focus: this._f, aper: 6, maxCoc: 5, bloom: blo(.36, 1.0) }; }, grade() { return warmGrade(1); } };
}

// —— the net in three sheets: three copies of the lattice at three depths, half a mesh apart; 51 fish in each = exactly 153 ——
export const NZ = [-.078, -.07, -.062];
export function triNet(S, o = {}) {
  return NZ.map((z, i) => { const N = net(S.U, { W: o.W ?? .074, Hh: o.Hh ?? .054, sag: .008, cell: .0074, z: (o.z ?? 0) + z, col: '#cdbf9f', fishN: 51, fishCol: '#bcc6d8', off: [0, .5, .25][i], seed: 11 + i }); S.scene.add(N.g); return N; });
}

// S9 the signature shot, the climax. Silence 2: Pedro on the wet sand, with the rope of the net in both hands; the net, still in the water, a dark bulk.
// Nobody moves. Then Pedro pulls (anticipation backward, the tug, a step back) and the net comes out of the water onto the sand: three lattice sheets
// that, as they tighten, separate in depth (the front one comes down and nearer, the back one goes up), and every mesh lights up back to front, 0.4 s a sheet,
// a fish in each, silver → cream gold. On «ciento cincuenta y tres peces grandes» the front sheet lights up whole. One burst of the dawn sun behind the back sheet.
// Clawd low on the right, out of the net, above the subtitle band: one step back as the net comes out; in the light his outline turns gold; then still.
export function S9(E) {
  const { H } = E;
  const S = stage({ light: [.01, .03, -.3], lightR: .25, lightCol: '#ffd88f', key: 1.2, keyCol: '#ffe8c8', amb: .42, ambCol: '#b89a80', floor: .4 });
  skies(S, ['gold']); const Bc = beach(S, { pal: 'gold', frontY: G - .036 }); Bc.paint('gold', 'gold');
  const sun = burst(.5, .4, '#ffd88f'); sun.position.set(.01, YH - .01, -.3); S.add(sun);
  const N3 = triNet(S);
  wave(S, -.058, '#2e2016', G + .001, .0012, .13, 2.6, .05, { w: .7, rim: .5, rimCol: RIM.gold, peak: 1 });   // the wet sand in front of the water: hides the net while it is in the water
  const Pe = human(S.U, { h: .066, z: -.054, pose: 'stand', col: SILW, rim: .7, edge: '#ffd9a0' }); S.scene.add(Pe.g);
  const R = rope(S.U, { z: -.0545, col: '#cdbf9f', w: .001 }); S.add(R.m);
  const C = clawd(S.U, { u: .0019, z: -.045, glow: .5 }); S.scene.add(C.g);
  const bnd = band(S);
  const TI = H.tira, C2 = H.cifra2, LITS = [C2 - .8, C2 - .4, C2];
  return { S, update(t) {
    const pin = eio(seg(t, TI, C2 + .2)), cz = lerp(.31, .29, pin), cx = .004, cy = lerp(.004, .008, pin);
    aim(S.cam, [cx, cy - .01, cz, cx, cy + .004, -.07], t, { hand: lerp(.00004, .0004, ss(seg(t, TI, TI + .3))) });
    Bc.move(t);
    // Pedro: still (silence 2) → anticipation (leans back further) → the tug and a step back → holds
    const ant = ss(seg(t, TI, TI + .3)), tug = eo(seg(t, TI + .3, TI + .7)), step = ss(seg(t, TI + .35, TI + .9)), out = eio(seg(t, TI + .3, C2 - .6));
    const px = -.018 - .007 * step, lean = .1 + .1 * ant + .08 * tug - .07 * ss(seg(t, C2, C2 + .6));
    Pe.set({ x: px, y: G + .0005, rot: lean, a: 1.25 - .25 * tug }); face(Pe, 1); Pe.lit(.6 + .6 * ss(seg(t, LITS[0], C2 + .3)), '#ffd9a0');
    // the three sheets rise out of the water and separate in depth
    const sep = eo(seg(t, TI + .5, C2 - .3));
    N3.forEach((N, i) => {
      const yTop = lerp(G - .006 - i * .002, [.079, .071, .063][i], out), z = NZ[i] + [-.006, 0, .007][i] * sep, s = 1 + [-.02, 0, .03][i] * sep;
      const lit = ss(seg(t, LITS[i], LITS[i] + .45)), full = i === 2 ? ss(seg(t, C2 - .05, C2 + .3)) : lit;
      N.set({ x: .008 + [-.004, 0, .004][i] * sep, y: yTop, z, s, fill: 1, lit: full * [.7, .85, 1][i], strings: .15 * full, k: lerp(.55, 1.05, full), fishK: lerp(.5, 1, full), rot: [.01, 0, -.012][i] * sep });
    });
    const sunK = ss(seg(t, LITS[0] - .1, LITS[0] + .5)); sun.userData.set(.9 * sunK);
    setL(S, .01, .03, lerp(.15, .3, sunK), lerp(.8, 1.4, sunK), '#ffd88f');
    // the rope from Pedro's hands to the front sheet
    Pe.g.updateMatrixWorld(); const ar = Pe.arm.rotation.z, hd = new THREE.Vector3(.066 * .37 * Math.sin(ar), .066 * (.74 - .37 * Math.cos(ar)), 0).applyMatrix4(Pe.g.matrixWorld);
    const ny = N3[2].g.position.y; R.set([hd.x, hd.y], [N3[2].g.position.x - .03, ny - .004]);
    // Clawd: one step back as the net comes out; the light gilds him; then still
    const bk = ss(seg(t, TI + .6, TI + 1.1));
    C.set({ x: .024 + .005 * bk, y: G + .009, look: -.55, rot: .06 * bk, walk: bk > 0 && bk < 1 ? t * 12 : 0, stride: bk > 0 && bk < 1 ? .4 : 0, blink: t < TI ? 1 : slowBlink(t, 3.6, .8), k: lerp(.8, 1.25, sunK) });
    bnd(.65);
    this._f = fsOf(S, -.065); this._k = sunK;
  }, post() { return { focus: this._f, aper: 5, maxCoc: 4, bloom: blo(lerp(.34, .42, this._k), lerp(1.05, .95, this._k)) }; }, grade() { return warmGrade(1, { expo: lerp(1, .95, this._k) }); } };
}

// S10 «Y la red no se rompió»: from above, on the sand: the net laid out, its three sheets one over another, every knot whole; 153 fish drawn for real
// (51 a sheet). Clawd walks along its lower edge, moving his head mesh by mesh, faster and faster; on «no se rompió» a line of light runs along the
// whole border of the net without a cut. The net in the upper two thirds; below, dark wet sand. A slow pan following Clawd.
export function S10(E) {
  const { H } = E;
  const S = stage({ light: [0, .03, -.2], lightR: .2, lightCol: '#ffe6b8', key: 1.25, keyCol: '#ffe8c8', amb: .45, ambCol: '#b89a80', floor: .35 });
  S.add(skyPanel({ w: .8, h: .8, y: 0, z: -.12, stops: [[0, '#2a2018'], [.3, '#4a3c30'], [.5, '#544436'], [.66, '#3a2c22'], [.7, '#1a1008'], [1, '#120a06']], gain: 1 }));
  const Q = mulberry(21);
  lay(S, { w: .4, h: .3, y: .02, z: -.115, col: '#5a4a3c', trans: .2, shadow: false, ppm: 3000, finish: { rim: .3 }, draw: c => { c.translate(0, -.02); for (let i = 0; i < 70; i++) { c.beginPath(); c.ellipse((Q() - .5) * .4, (Q() - .5) * .3, .002 + Q() * .004, .001 + Q() * .002, Q() * 3, 0, TAU); c.fill(); } } });   // pebbles
  lay(S, { w: .5, h: .2, y: -.142, z: -.07, col: '#1a1008', trans: .03, ppm: 2000, finish: { rim: .5, rimCol: RIM.gold }, draw: c => { c.translate(0, .142); waveFill(c, { x0: -.25, x1: .25, base: -.042, amp: .004, len: .09, ph: 1.2, peak: 1 }); } });   // dark wet sand
  const N3 = triNet(S, { z: -.025 });
  const C = clawd(S.U, { u: .0019, z: -.06, glow: .5 }); S.scene.add(C.g);
  const bnd = band(S);
  const T0 = E.T0, NR = H.norompio, stop = NR + 1.25;
  return { S, update(t) {
    const p = seg(t, T0, stop), cx = lerp(-.006, .008, eio(p)), cz = .29, cy = .01;
    aim(S.cam, [cx, cy, cz, cx, cy, -.09], t, { hand: .0003 });
    N3.forEach((N, i) => N.set({ x: [-.003, .001, .004][i], y: [.071, .068, .065][i], z: NZ[i] - .025, fill: 1, lit: [.75, .85, 1][i], strings: .15, k: 1.05, fishK: 1, edge: i === 2 ? eio(seg(t, NR + .1, NR + 1.1)) : 0, edgeK: .75 }));
    // Clawd counts: he walks along the lower edge, his head nodding once a mesh, faster and faster; he stops at the end
    const wp = clamp((t - T0) / (stop - T0)), sp = 1 + 2.2 * wp, walking = t < stop;
    const x = lerp(-.032, .03, ei(wp) * .45 + wp * .55);
    C.set({ x, y: -.022, walk: walking ? t * 12 * sp : 0, stride: walking ? .42 : 0, rot: walking ? .07 * Math.sin(t * 9 * sp) : 0, look: walking ? -.1 : lerp(.2, -.3, ss(seg(t, stop, stop + .4))), blink: slowBlink(t, 3.2, .4), k: .9 });
    bnd(.4);
    this._f = fsOf(S, -.07);
  }, post() { return { focus: this._f, aper: 4, maxCoc: 3, bloom: blo(.4, .98) }; }, grade() { return warmGrade(1); } };
}

// S11 «Venid, comed»: by the fire, the silhouette of Jesús takes the bread and stretches his arm toward the disciples (21:13); the seven, seated on the
// sand in a half circle, in silhouette with a gold edge. Clawd seated apart, on the right, by the boat; his glow lowered. A slow lateral dolly round the fire.
export function S11(E) {
  const { H } = E;
  const S = stage({ light: [-.02, .04, -.5], lightR: .4, lightCol: '#ffd88f', key: 1.25, keyCol: '#ffe8c8', amb: .45, ambCol: '#c8a07a', floor: .42 });
  skies(S, ['gold']); const Bc = beach(S, { pal: 'gold' }); Bc.paint('gold', 'gold');
  const sun = glow(.5, .12, '#ffd88f', 1.6); sun.position.set(-.05, YH + .015, -.7); S.add(sun); sun.userData.set(1.1);
  const F = coals(S.U, { s: .026, z: SZ + .006 }); S.scene.add(F.g);
  const J = human(S.U, { h: .064, z: SZ, pose: 'stand', col: SILW, rim: .7, edge: '#ffd9a0' }); S.scene.add(J.g);
  const SX = [[-.004, SZ + .008, .04], [.01, SZ + .009, .038], [.024, SZ + .01, .04], [.004, SZ - .01, .036], [.017, SZ - .011, .037], [.03, SZ - .012, .035], [-.009, SZ - .012, .036]];
  const D = SX.map(([x, z, h]) => { const A = human(S.U, { h, z, pose: 'sit', col: SILW, rim: .7, edge: '#ffd9a0' }); S.scene.add(A.g); A.set({ x, y: SY - .001 }); face(A, -1); return A; });
  const B = boat(S, { x: .085, z: -.13, L: .11, u: .0019, col: SILW, edge: '#ffd9a0', n: 0, y: G + .006 }); B.C.g.visible = false;
  const C = clawd(S.U, { u: .0017, z: SZ + .012, glow: .25 }); S.scene.add(C.g);
  const bnd = band(S);
  const T0 = E.T0, CO = H.comed;
  return { S, update(t) {
    const k = eio(seg(t, T0 - .3, T0 + E.dur + .3)), cz = .44, d = cz - SZ, cx = lerp(.0, .01, k), cy = camY(SY, .62, d);
    aim(S.cam, [cx, cy, cz, cx - .006, cy + .004, SZ], t, { hand: .0003 });
    Bc.move(t); F.set(-.026, SY, t, 1);
    const off = eio(seg(t, CO - .2, CO + .6)) * (1 - .3 * ss(seg(t, CO + 2.2, CO + 3)));
    J.set({ x: -.046, y: SY, a: lerp(.15, 1.3, off), rot: -.03 * off }); J.lit(1.0, '#ffd9a0');
    D.forEach((A, i) => { A.set({ x: SX[i][0], y: SY - .001, a: .2 + .25 * ss(seg(t, CO + .8 + i * .12, CO + 1.3 + i * .12)) }); A.lit(.8, '#ffd9a0'); });
    B.g.rotation.z = .02;
    C.set({ x: .052, y: SY - .002, look: -.7, blink: slowBlink(t, 4.4, .6), k: .55, tuck: .2 });
    bnd(.65);
    this._f = fsOf(S, SZ);
  }, post() { return { focus: this._f, aper: 6, maxCoc: 5, bloom: blo(.36, 1.0) }; }, grade() { return warmGrade(1); } };
}

// S12 the echo: the framing of S1 in gold. Low angle: the full net hung to dry on two stakes, at the height where Pedro lifted the empty one; every mesh with
// its fish alight; behind, the whole sky of dawn. Far behind, small, the disciples and Jesús by the fire. Clawd seated at the foot of the net, on the right,
// where he sat on the gunwale in S1, looking up at it. On l15 he turns his head to the camera, slowly; one blink. The same push-in as S1, then a slow pull-out.
export function S12(E) {
  const { H } = E;
  const S = stage({ light: [.0, .05, -.4], lightR: .35, lightCol: '#ffd88f', key: 1.3, keyCol: '#ffe8c8', amb: .46, ambCol: '#c8a07a', floor: .45 });
  skies(S, ['gold']); const Bc = beach(S, { pal: 'gold', frontY: G - .04 }); Bc.paint('gold', 'gold');
  const sun = burst(.6, .4, '#ffd88f'); sun.position.set(-.01, YH - .01, -.35); S.add(sun); sun.userData.set(.55);
  const fire = coals(S.U, { s: .012, z: -.2 }); S.scene.add(fire.g);
  [[-.07, .036], [-.05, .03], [-.04, .031], [-.028, .03], [.04, .03], [.05, .031], [.062, .029], [.074, .03]].forEach(([x, h], i) => { const A = human(S.U, { h, z: -.202, pose: i === 0 ? 'stand' : 'sit', col: SILW, rim: .6, edge: '#ffd9a0' }); S.scene.add(A.g); A.set({ x, y: G + .006 }); face(A, x < 0 ? 1 : -1); A.lit(.6, '#ffd9a0'); });
  const N3 = triNet(S, { z: .0 });
  const stake = x => lay(S, { w: .006, h: .1, x, y: .029, z: -.06, col: '#1c1208', trans: .05, ppm: 6000, finish: { rim: .6, rimPx: 3 }, draw: c => { c.beginPath(); c.moveTo(-.0018, -.05); c.lineTo(.0018, -.05); c.lineTo(.0014, .05); c.lineTo(-.0014, .05); c.closePath(); c.fill(); } });
  stake(-.027); stake(.043);
  const C = clawd(S.U, { u: .0022, z: -.048, glow: .5 }); S.scene.add(C.g);
  const bnd = band(S);
  const T0 = E.T0, Q = H.pregunta;
  return { S, update(t) {
    const pin = eio(seg(t, T0 - .3, Q)), po = eio(seg(t, Q + .3, T0 + E.dur + .5));
    const cz = lerp(.35, .32, pin) + .05 * po, cx = .006, cy = lerp(.0, .004, pin) - .004 * po;
    aim(S.cam, [cx, cy - .012, cz, cx, cy + .006, -.07], t, { hand: .0003 });
    Bc.move(t); fire.set(-.006, G + .006, t, 1);
    N3.forEach((N, i) => N.set({ x: .008 + [-.004, 0, .004][i], y: [.074, .07, .066][i], z: NZ[i], fill: 1, lit: [.7, .85, 1][i] * (.92 + .08 * Math.sin(t * 2 + i)), strings: .15, k: 1.05, fishK: 1, rot: bob(t, .7, .004, i) }));
    const turn = ss(seg(t, Q + .25, Q + 1.1));
    C.set({ x: .028, y: G + .006, look: lerp(-.5, 0, turn), blink: t > Q + 1.2 ? blinkAt(t, 3.0, .2) : slowBlink(t, 4.5, .8), k: 1 });
    bnd(.6);
    this._f = lerp(fsOf(S, -.07), fsOf(S, -.048), turn);
  }, post() { return { focus: this._f, aper: 5, maxCoc: 4, bloom: blo(.4, .98) }; }, grade() { return warmGrade(1); } };
}
