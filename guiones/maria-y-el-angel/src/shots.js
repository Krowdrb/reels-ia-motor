// The shots of "María y el ángel" (Lucas 1:26–38). Each: { S, update(t), post(), grade() }; t in film seconds.
// One room of adobe in Nazaret, one base frame, like a paper lantern that does not move. Gabriel is only a column of light standing
// in the doorway (no body, no face, no wings); God and the Holy Spirit are only light (the slit, the column, the thin lines from the roof,
// the sky that turns gold). María is a dark, serene, veiled silhouette. Clawd sits on the crossbar of a standing loom, to one side,
// smaller than María and never between her and the light; his only gesture is that his own glow goes down when the light comes in.
// Signature shot: the roof, three sheets at three depths, lifts like three lids from front to back on a hinge at the left. Colour: indigo → gold.
import * as THREE from 'three';
import { skyPanel, text, burst } from './paper.js';
import { stage, aim } from './stage.js';
import { mulberry, seg, ss, eio, eo, lerp, clamp, TAU } from './lib.js';
import { mk, cut, tint, clawd, human, veiledSeated, waveFill, olive } from './actors.js';

const blo = (s = .34, th = 1.1) => ({ strength: s, radius: .6, threshold: th });
const lay = (S, o) => S.add(mk(S.U, o));
const col3 = c => new THREE.Color(c);
const mixc = (a, b, p) => '#' + col3(a).lerp(col3(b), clamp(p)).getHexString();
const setL = (S, x, y, r, lit, c) => { S.U.uLight.value.x = x; S.U.uLight.value.y = y; S.U.uLightR.value = r; S.U.uLit.value = lit; if (c) S.U.uLightCol.value.set(c); };
const fsOf = (S, z) => S.cam.position.z - z;
const slowBlink = (t, per = 4.2, ph = 0) => 1 - .92 * Math.max(0, 1 - Math.abs(((t + ph) % per) - .18) / .18);
// camera height that puts world height gy at fraction f of the frame from the top, for a level camera at distance d
const camY = (gy, f, d) => gy - (.5 - f) * .4617 * d;
export const G = -.06;   // the floor line
export { camY, mixc };

// —— light (additive, analytic edges: no texture, no hard canto) ——
// a soft rectangle of light: separable falloff; reach 0..1 reveals it from the top down (the thin lines that come down from the roof)
export function soft(w, h, col = '#fff3dc', { wx = .6, px = 2, wy = .9, py = 6, core = 0, cw = .22 } = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({
    uniforms: { col: { value: new THREE.Color(col) }, k: { value: 0 }, reach: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vUv; uniform vec3 col; uniform float k, reach; void main(){
      float dx = abs(vUv.x - .5) * 2., dy = abs(vUv.y - .5) * 2.;
      float a = exp(-pow(dx / ${wx.toFixed(3)}, ${px.toFixed(1)}) * 2.5) * exp(-pow(dy / ${wy.toFixed(3)}, ${py.toFixed(1)}) * 2.5);
      a *= (1. - smoothstep(.8, 1., dx)) * (1. - smoothstep(.85, 1., dy));
      float c = exp(-pow(dx / ${cw.toFixed(3)}, 2.) * 2.5) * ${core.toFixed(2)} * a;
      float r = smoothstep(reach + .02, reach - .18, 1. - vUv.y);
      gl_FragColor = vec4(col * (a + c) * k * r, 1.); }`,
  }));
  m.renderOrder = 10; m.userData.set = (k, reach = 1) => { m.material.uniforms.k.value = k; m.material.uniforms.reach.value = reach; m.visible = k > .002; }; return m;
}
// soft radial glow
export function glow(w, h, col = '#ffd79a', pw = 2) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({
    uniforms: { col: { value: new THREE.Color(col) }, k: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vUv; uniform vec3 col; uniform float k; void main(){ float a = pow(max(0., 1. - length((vUv - .5) * 2.)), ${pw.toFixed(1)}); gl_FragColor = vec4(col * a * k, 1.); }`,
  }));
  m.renderOrder = 10; m.userData.set = k => { m.material.uniforms.k.value = k; m.visible = k > .002; }; return m;
}
// a ground sheet whose top is a soft wave at world height `base`
const ground = (S, z, col, base, amp, len, ph, tr = .08, o = {}) => { const w = o.w || 1.2, ox = o.x || 0; return lay(S, { w, h: .5, x: ox, y: base - .25, z, col, trans: tr, ppm: o.ppm || Math.min(2400, 4000 / w), finish: { rim: o.rim ?? .45, rimCol: o.rimCol }, draw: x => { x.translate(-ox, -(base - .25)); waveFill(x, { x0: ox - w / 2, x1: ox + w / 2, base, amp, len, ph, peak: o.peak ?? 1.3 }); } }); };

// —— the room ——
export const BZ = -.2, DOOR = { x: -.055, w: .03, h: .075 };
export const MX = .006, MZ = -.12, MH = .085;                          // María on the mat
export const LOOM = { x0: .034, x1: .072, bar: G + .03, top: G + .092, z: -.106 };
export const CX = .053, CY = LOOM.bar + .0012, CZ = -.1, CU = .0022;   // Clawd on the low crossbar of the loom
const LP = [-.038, G + .002, -.078];                                    // the oil lamp
const WALLTOP = G + .135, PIV = -.17;
export const PAL = {
  night: { out: '#3b4a78', wall: '#232c55', shelf: '#1a2246', r0: '#1b2346', r1: '#151c3a', r2: '#10162e', floor: '#141b36', mat: '#26305a', loom: '#1c2547', warp: '#2e3a66', lampb: '#0d1228', front: '#060914', door: '#1a2142' },
  cold: { out: '#2a3460', wall: '#161d3e', shelf: '#11173a', r0: '#121836', r1: '#0e132c', r2: '#0b1024', floor: '#0d1228', mat: '#182044', loom: '#121a38', warp: '#1e2850', lampb: '#080b1c', front: '#04060e', door: '#11173a' },
  warm: { out: '#4e4c7a', wall: '#5e5274', shelf: '#463c5c', r0: '#3a3150', r1: '#2f2944', r2: '#272238', floor: '#3a3048', mat: '#5a4c66', loom: '#4a3f5e', warp: '#7a6a80', lampb: '#1e1828', front: '#0a0a14', door: '#3a3048' },
  gold: { out: '#f6dfb0', wall: '#f3dcb0', shelf: '#c9a47a', r0: '#b89462', r1: '#9a7a52', r2: '#806446', floor: '#5e4436', mat: '#7a5c44', loom: '#c9a47a', warp: '#e8c890', lampb: '#2a1a10', front: '#140d0a', door: '#8a6a48' },
  day: { out: '#e8cf9a', wall: '#f0d9a8', shelf: '#b89462', r0: '#b08c5c', r1: '#94744c', r2: '#7c603e', floor: '#6b5640', mat: '#7a6046', loom: '#b89462', warp: '#dcc08c', lampb: '#3a2410', front: '#1c1208', door: '#8a6a44' },
};

export function room(S) {
  const L = [];
  const add = (m, key, gi) => { L.push([m, key, gi]); return m; };
  const night = skyPanel({ w: 1.6, h: 1.2, y: .1, z: -.46, stops: [[0, '#060a1c'], [.42, '#0f1a3a'], [.58, '#1e2c55'], [1, '#0a1022']], stars: 180, starMinY: -.1, seed: 4 }); S.add(night);
  const gold = skyPanel({ w: 1.6, h: 1.2, y: .1, z: -.45, stops: [[0, '#fff3d2'], [.45, '#ffe2a6'], [.6, '#f6cf8a'], [1, '#e8b878']] });
  gold.material.transparent = true; gold.material.opacity = 0; gold.material.depthWrite = false; S.add(gold);
  // outside the door: a low hill of Galilea
  add(ground(S, -.35, PAL.night.out, G + .022, .012, .2, 1.3, .35, { w: 1, rim: .4, rimCol: 'rgba(200,210,255,.4)' }), 'out', 5);
  // the column of light in the doorway, just behind the wall (the wall and the door hide all but the opening)
  const colm = soft(DOOR.w * 1.15, DOOR.h * 1.35, '#fff3dc', { wx: .62, px: 2.4, wy: .95, py: 8, core: 1.1, cw: .2 }); colm.position.set(DOOR.x, G + DOOR.h * .55, BZ - .008); S.add(colm);
  const halo = glow(.09, .12, '#ffe6b8', 1.6); halo.position.set(DOOR.x, G + .035, BZ - .02); S.add(halo);
  // the back wall with the doorway
  const wallM = add(lay(S, { w: .6, h: .22, y: G + .03, z: BZ, col: PAL.night.wall, trans: .3, ppm: 2600, finish: { rim: .3, under: .3 }, draw: c => {
    c.translate(0, -(G + .03)); c.beginPath(); c.moveTo(-.3, G - .08);
    for (let u = -.3; u <= .3; u += .006) c.lineTo(u, WALLTOP + .0012 * Math.sin(u * 210) + .0008 * Math.sin(u * 530));
    c.lineTo(.3, G - .08); c.closePath(); c.fill();
    cut(c, () => c.fillRect(DOOR.x - DOOR.w / 2, G - .01, DOOR.w, DOOR.h + .01));
  } }), 'wall', 4);
  // on the wall: a lintel over the door, a peg shelf with two jars, a hanging cloth (no window that lights up)
  add(lay(S, { w: .3, h: .12, y: G + .07, z: BZ + .003, col: PAL.night.shelf, trans: .1, ppm: 3600, finish: { rim: .45, under: .3 }, draw: c => {
    c.translate(0, -(G + .07));
    c.fillRect(DOOR.x - DOOR.w / 2 - .005, G + DOOR.h, DOOR.w + .01, .006);
    c.fillRect(.012, G + .108, .05, .0035);
    c.beginPath(); c.ellipse(.022, G + .119, .0065, .0085, 0, 0, TAU); c.fill(); c.fillRect(.0195, G + .126, .005, .004);
    c.beginPath(); c.ellipse(.041, G + .117, .005, .0065, 0, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(-.022, G + .1); c.lineTo(-.008, G + .1); c.lineTo(-.01, G + .072); c.quadraticCurveTo(-.015, G + .068, -.02, G + .072); c.closePath(); c.fill();
    c.fillRect(-.024, G + .1, .018, .003);
  } }), 'shelf', 4);
  // the door of planks: slides to the left; a thin slit on its right side lets the light through while it is shut
  const doorM = add(lay(S, { w: DOOR.w, h: DOOR.h + .004, x: DOOR.x - .0009, y: G + DOOR.h / 2, z: BZ + .005, col: PAL.night.door, trans: .08, ppm: 5200, finish: { rim: .5, rimPx: 3, under: .35 }, draw: c => {
    c.fillRect(-DOOR.w / 2, -DOOR.h / 2 - .002, DOOR.w - .0012, DOOR.h + .004);
    c.fillRect(-DOOR.w / 2, DOOR.h * .25, DOOR.w - .0012, .003); c.fillRect(-DOOR.w / 2, -DOOR.h * .3, DOOR.w - .0012, .003);
  } }), 'door', 4);
  const slit = soft(.006, DOOR.h * 1.05, '#fff1d2', { wx: .35, px: 2, wy: .95, py: 8, core: 1.2, cw: .12 }); slit.position.set(DOOR.x + DOOR.w / 2 - .0014, G + DOOR.h / 2, BZ + .007); S.add(slit);
  const spill = glow(.11, .1, '#ffe2b0', 1.5); spill.position.set(DOOR.x + .006, G + .035, BZ + .009); S.add(spill);
  // the roof: three lids at three depths (beams, branches, mud), each on a hinge at the far left
  const lid = (i, z, key, yb, draw, glowDraw) => {
    const W = .36, Hh = .26, cxw = PIV + W / 2, cyw = yb + Hh / 2;
    const m = add(lay(S, { w: W, h: Hh, x: cxw, y: cyw, ax: -W / 2, ay: -Hh / 2, z, col: PAL.night[key], trans: .12 + i * .05, ppm: 2800, finish: { rim: .5, rimPx: 4, under: .4 },
      draw: c => { c.translate(-cxw, -cyw); draw(c); }, glowDraw: glowDraw ? c => { c.translate(-cxw, -cyw); c.fillStyle = '#fff'; c.strokeStyle = '#fff'; glowDraw(c); } : undefined, glow: 1.1, glowCol: '#ffdca0', glowRes: .6 }), key, 4);
    if (glowDraw) m.material.userData.u.uGlowLit.value = 0;
    return m;
  };
  const ends = [-.07, -.042, -.014, .014, .042, .07];
  const r2 = lid(2, -.19, 'r2', WALLTOP - .004, c => {   // mud: solid, with a ragged lower edge
    c.beginPath(); c.moveTo(PIV, WALLTOP + .3); c.lineTo(PIV, WALLTOP - .002);
    for (let u = PIV; u <= PIV + .36; u += .004) c.lineTo(u, WALLTOP - .002 + .0025 * Math.sin(u * 160) + .0015 * Math.sin(u * 470)); c.lineTo(PIV + .36, WALLTOP + .3); c.closePath(); c.fill();
  });
  const r1 = lid(1, -.18, 'r1', WALLTOP - .008, c => {   // branches: woven sticks with gaps
    const Q = mulberry(17); c.lineCap = 'round';
    c.fillRect(PIV, WALLTOP - .006, .36, .006);
    for (let i = 0; i < 90; i++) { const x0 = PIV + Q() * .36, y0 = WALLTOP - .004 + Q() * .2, a = (Q() - .5) * .5; c.lineWidth = .0022 + Q() * .002; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + Math.cos(a) * .06, y0 + Math.sin(a) * .06); c.stroke(); }
    c.fillRect(PIV, WALLTOP + .02, .36, .25);
    cut(c, () => { for (let i = 0; i < 26; i++) { c.beginPath(); c.ellipse(PIV + Q() * .36, WALLTOP + .022 + Q() * .2, .002 + Q() * .004, .0012 + Q() * .002, (Q() - .5), 0, TAU); c.fill(); } });
  });
  const r0 = lid(0, -.17, 'r0', WALLTOP - .012, c => {   // beams: a cross beam with the round ends of six rafters
    c.fillRect(PIV, WALLTOP - .012, .36, .012);
    for (const u of ends) { c.beginPath(); c.arc(u, WALLTOP - .006, .0062, 0, TAU); c.fill(); }
    c.fillRect(PIV, WALLTOP + .006, .36, .25);
    cut(c, () => { for (let i = 0; i < 7; i++) c.fillRect(-.084 + i * .028, WALLTOP + .008, .009, .24); });
  }, c => { c.fillRect(PIV, WALLTOP - .0124, .36, .0011); });
  const lids = [r0, r1, r2];
  // floor, mat, the loom, the lamp and the jar, the dark front
  const floorM = add(ground(S, -.13, PAL.night.floor, G + .001, .0008, .2, 1.7, .05, { rim: .3, w: .8 }), 'floor', 2);
  add(lay(S, { w: .08, h: .008, x: MX - .002, y: G, z: MZ - .003, col: PAL.night.mat, trans: .05, ppm: 4400, finish: { rim: .45 }, draw: c => { c.fillRect(-.037, -.0022, .074, .0044); for (let u = -.036; u < .036; u += .006) c.fillRect(u, -.0028, .0012, .0056); } }), 'mat', 1);
  const LW = LOOM.x1 - LOOM.x0, LCX = (LOOM.x0 + LOOM.x1) / 2, LH = LOOM.top - LOOM.bar;
  const warpM = add(lay(S, { w: LW + .004, h: LH, x: LCX, y: (LOOM.top + LOOM.bar) / 2, z: LOOM.z - .0015, col: PAL.night.warp, trans: .35, shadow: false, ppm: 6000, finish: { rim: .2, under: 0 }, draw: c => {
    c.lineWidth = .00045; for (let i = 0; i < 22; i++) { const u = -LW / 2 + .003 + i * (LW - .006) / 21; c.beginPath(); c.moveTo(u, -LH / 2); c.lineTo(u, LH / 2); c.stroke(); }
    c.fillRect(-LW / 2, LH / 2 - .02, LW, .012);   // a little cloth already woven at the top
  } }), 'warp', 1);
  const loomM = add(lay(S, { w: LW + .012, h: LOOM.top - G + .012, x: LCX, y: (LOOM.top + G) / 2, z: LOOM.z, col: PAL.night.loom, trans: .05, ppm: 4400, finish: { rim: .55, rimPx: 4, under: .35 }, draw: c => {
    c.translate(-LCX, -(LOOM.top + G) / 2);
    for (const px of [LOOM.x0, LOOM.x1]) c.fillRect(px - .0022, G - .004, .0044, LOOM.top - G + .01);
    c.fillRect(LOOM.x0 - .005, LOOM.bar - .004, LW + .01, .004); c.fillRect(LOOM.x0 - .005, LOOM.top - .002, LW + .01, .0045);
    for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(LOOM.x0 + .006 + i * .009, LOOM.bar - .009, .0025, .004, 0, 0, TAU); c.fill(); c.fillRect(LOOM.x0 + .0055 + i * .009, LOOM.bar - .006, .001, .004); }   // loom weights
  } }), 'loom', 1);
  add(lay(S, { w: .02, h: .022, x: .027, y: G + .009, z: -.09, col: PAL.night.lampb, trans: .03, ppm: 5000, finish: { rim: .5, under: .3 }, draw: c => {   // the jar
    c.beginPath(); c.moveTo(-.003, .01); c.lineTo(.003, .01); c.quadraticCurveTo(.002, .006, .007, .002); c.quadraticCurveTo(.009, -.006, .004, -.01); c.lineTo(-.004, -.01); c.quadraticCurveTo(-.009, -.006, -.007, .002); c.quadraticCurveTo(-.002, .006, -.003, .01); c.fill();
    c.fillRect(-.004, .0095, .008, .0016);
  } }), 'lampb', 1);
  add(lay(S, { w: .014, h: .008, x: LP[0], y: LP[1] + .0025, z: LP[2], col: PAL.night.lampb, trans: .03, shadow: false, ppm: 6000, finish: { rim: .5 }, draw: c => {
    c.beginPath(); c.moveTo(-.006, .0005); c.quadraticCurveTo(-.005, -.003, 0, -.003); c.quadraticCurveTo(.005, -.003, .0065, .001); c.lineTo(.004, .0015); c.quadraticCurveTo(0, .002, -.006, .0005); c.fill();
  } }), 'lampb', 1);
  const fl = c => { c.beginPath(); c.moveTo(0, .0042); c.quadraticCurveTo(.0022, -.0008, .0011, -.0032); c.quadraticCurveTo(0, -.0042, -.0011, -.0032); c.quadraticCurveTo(-.0022, -.0008, 0, .0042); c.fill(); };
  const flame = lay(S, { w: .006, h: .009, x: LP[0] + .004, y: LP[1] + .0075, z: LP[2] + .0003, col: '#3a1a08', trans: 0, shadow: false, recv: false, finish: { rim: 0, under: 0, grain: false }, draw: fl, glowDraw: c => { c.fillStyle = '#fff'; fl(c); }, glow: 4, glowCol: '#ffb862', glowRes: .8 });
  flame.geometry.translate(0, .003, 0); flame.position.y -= .003;   // pivot at the wick, so it can lean
  const pool = glow(.05, .04, '#ffb862', 1.9); pool.position.set(LP[0] + .004, LP[1] + .012, LP[2] - .002); S.add(pool);
  const pl = new THREE.PointLight('#ffb070', 0, 0, 2); pl.position.set(LP[0] + .004, LP[1] + .02, LP[2] + .01); S.scene.add(pl);
  const floorLine = soft(.075, .004, '#ffe6b8', { wx: .9, px: 3, wy: .6, py: 2 }); floorLine.position.set(DOOR.x + .036, G + .0006, -.128); S.add(floorLine);
  const frontM = add(ground(S, -.045, PAL.night.front, G - .015, .003, .14, .4, .02, { w: 1.2, peak: 2, rim: .2 }), 'front', 0);
  // thin lines of light from the roof (P9): appear from the top down
  const lines = [-.046, -.03, -.013, .004, .019].map((x, i) => { const m = soft(.0045, .13, '#ffe9c0', { wx: .5, px: 2, wy: 1, py: 2, core: .6, cw: .2 }); m.position.set(x, WALLTOP - .067, -.15 + i * .001); m.rotation.z = -.06; S.add(m); return m; });
  const ray = burst(.34, .3, '#fff0d0'); ray.rotation.z = Math.PI; ray.position.set(-.005, WALLTOP + .12, -.3); S.add(ray);
  const R = {
    night, gold, wallM, doorM, floorM, frontM, lids, warpM, loomM, flame, pool, pl, colm, halo, slit, spill, floorLine, lines, ray, L,
    // colour of each layer between two palettes; k = brightness per group (0 front … 5 outside); pg = mix per group (staggered warming)
    paint(A, B, p = 0, k = [1, 1, 1, 1, 1, 1], pg = null) { for (const [m, key, gi] of L) tint(m, mixc(A[key], B[key], pg ? pg[gi] ?? p : p), lerp(.03, 1, k[gi] ?? 1)); },
    sky(g, kn = 1) { gold.material.opacity = clamp(g); gold.visible = g > .002; night.material.color.setScalar(kn); },
    lamp(v, t) { const f = v * (.88 + .12 * Math.sin(t * 23) * Math.sin(t * 7.3)); flame.material.userData.u.uGlowLit.value = f; flame.visible = v > .01; flame.scale.setScalar(lerp(.35, 1, clamp(v))); pool.userData.set(.35 * f); pl.intensity = .006 * f; },
    lean(a) { flame.rotation.z = a; },   // the flame leans toward the door (a > 0 = to the left)
    door(open) { doorM.position.x = DOOR.x - .0009 - open * (DOOR.w + .002); },
    // the light in the doorway: k brightness, wd width (1 = full, → 0 a line), shut = the door is shut (only the slit shows)
    light(k, wd = 1, shut = 0) { colm.userData.set(k * 1.25); colm.scale.x = Math.max(.02, wd); halo.userData.set(k * .25 * (1 - shut * .8)); slit.userData.set(k * shut * 1.4); spill.userData.set(k * .5 * (1 - shut)); },
    lids(a) { lids.forEach((m, i) => { m.rotation.z = a[i] ?? 0; }); },
    rafters(r) { const u = lids[0].material.userData.u; u.uGlowLit.value = r > .001 ? 1 : 0; u.uGR.value.set(PIV, WALLTOP - .006, r, 1); },
  };
  R.light(0); R.door(0); R.lids([0, 0, 0]); R.rafters(0); R.sky(0); lines.forEach(m => m.userData.set(0)); ray.userData.set(0); floorLine.userData.set(0);
  return R;
}

// the paper title strip (only at the start), held in front of the camera, high on the frame (on the dark roof, far from the slit)
function titleStrip(S, T) {
  const W = .152, Hh = .05;
  const m = lay(S, { w: W, h: Hh, y: .088, z: -.03, col: '#e7d4a8', trans: .35, shadow: false, recv: false, ppm: 9000, finish: { rim: .3, under: .2 }, draw: x => {
    x.beginPath(); x.roundRect(-W / 2 + .001, -Hh / 2 + .001, W - .002, Hh - .002, .002); x.fill();
    cut(x, () => {
      text(x, 'MARÍA Y EL ÁNGEL', 0, .0062, .0112, 'Cinzel', { weight: 800, fill: '#000' });
      text(x, 'Lucas 1:26–38', 0, -.0124, .0092, 'Playfair', { weight: 'italic 500', fill: '#000' });
    });
  }, glowDraw: x => { x.fillStyle = '#fff'; x.fillRect(-W / 2, -Hh / 2, W, Hh); }, glow: .5, glowCol: '#e7d4a8', glowRes: .2 });
  m.material.userData.u.uClip.value.set(0, .088, 0, 0);
  return (t, S) => {
    const reveal = ss(seg(t, T.in, T.in + .55)) * (1 - ss(seg(t, T.out - .4, T.out)));
    const cz = S.cam.position.z + .03, ts = cz / .78; m.scale.setScalar(ts); m.position.x = S.cam.position.x; m.position.y = S.cam.position.y + .4617 * cz / 2 * .64;
    m.material.userData.u.uClip.value.set(m.position.x, m.position.y, .1 * reveal * ts, 0); m.visible = reveal > .002;
  };
}

// —— the cast ——
export const NIGHT_IN = { light: [DOOR.x, G + .04, BZ], lightR: .05, lightCol: '#8fa4e0', key: 1.2, keyCol: '#aebcf0', amb: .4, ambCol: '#5a6aa8', floor: .25 };
export function maria(S, o = {}) {
  const M = veiledSeated(S.U, { h: MH, z: MZ, col: '#070a18', rim: .5, edge: '#ffe2b0', ...o }); S.scene.add(M.g);
  M.put = ({ x = MX, y = G - .001, rot = 0, a = .55 } = {}) => M.set({ x, y, bow: rot * 1.8, a, flip: true });   // she faces the door (to the left)
  M.rim = v => M.lit(.3 * v);   // the backlit contour: kept low, never a halo
  M.put(); M.rim(0); return M;
}
export function witness(S, o = {}) { const C = clawd(S.U, { u: o.u ?? CU, z: o.z ?? CZ, glow: o.glow ?? .5 }); S.scene.add(C.g); return C; }
function inRoom(E, o = {}) {
  const S = stage({ ...NIGHT_IN, ...(o.stage || {}) });
  const R = room(S), M = maria(S), C = o.noClawd ? null : witness(S, o.clawd);
  return { S, R, M, C };
}
const coldGrade = (o = {}) => ({ vig: .5, sat: .95, lift: [0, .004, .02], gain: [1.0, 1, 1.0], ...o });
const warmGrade = (o = {}) => ({ vig: .46, sat: 1.02, ...o });
const wideCam = (S, t, d, cx = .004, f = .68, o = {}) => { const cy = camY(G, f, d); aim(S.cam, [cx, cy, MZ + d, cx, cy, MZ], t, { hand: .0003, ...o }); };
const warmIn = (t, H) => ss(seg(t, H.entra - .1, H.entra + .9));
const stag = (t, a, n = 4, dl = .14, len = .5) => [...Array(n).keys()].map(i => ss(seg(t, a + i * dl, a + len + i * dl)));

// S1 the dark house: María seated, head low; Clawd on the loom. After «María recibió…» the slit of the door lights up, top to bottom,
// and draws a line on the floor to her feet. Title. Slow push-in.
export function S1(E) {
  const { H } = E;
  const { S, R, M, C } = inRoom(E);
  R.paint(PAL.night, PAL.night, 0);
  const title = titleStrip(S, { in: H.titulo, out: H.titulo_out });
  return { S, update(t) {
    const k = eio(seg(t, 0, E.T0 + E.dur + .5)), d = lerp(.74, .66, k);
    wideCam(S, t, d, lerp(.0, .004, k));
    const sl = ss(seg(t, H.rendija - .25, H.rendija + .5)), sy = lerp(.05, 1, eo(seg(t, H.rendija - .25, H.rendija + .35)));
    R.lamp(.9, t); R.light(sl * .9, 1, 1); R.slit.scale.y = sy; R.slit.position.y = G + DOOR.h * (1 - .525 * sy);
    R.floorLine.userData.set(sl * .55); R.lean(sl * .25);
    setL(S, DOOR.x, G + .04, lerp(.04, .07, sl), lerp(.8, 1, sl), '#a8b8f0');
    M.put({ rot: .1, a: .55 }); M.rim(sl * .4);
    C.set({ x: CX, y: CY, look: lerp(-.5, -1, ss(seg(t, H.rendija, H.rendija + .4))), blink: slowBlink(t, 4.4, 2.1), k: .9 });
    title(t, S);
    this._f = fsOf(S, MZ);
  }, post() { return { focus: this._f, aper: 6, maxCoc: 5, bloom: blo(.4, 1.0) }; }, grade() { return coldGrade(); } };
}

// S2 «una sola pregunta»: medium of María; rack focus from the lamp (in front) to María, who lifts her head toward the door; the flame leans to the slit.
export function S2(E) {
  const { H } = E;
  const { S, R, M, C } = inRoom(E);
  R.paint(PAL.night, PAL.night, 0);
  const title = titleStrip(S, { in: H.titulo, out: H.titulo_out });
  return { S, update(t) {
    const k = eio(seg(t, E.T0 - .3, E.T0 + E.dur + .3)), d = lerp(.46, .44, k), cx = lerp(.02, .021, k), cy = camY(G, .7, d) + .002;
    aim(S.cam, [cx, cy, MZ + d, cx, cy, MZ], t, { hand: .0003 });
    R.lamp(1, t); R.light(.9, 1, 1); R.floorLine.userData.set(.55); R.lean(.35 + .08 * Math.sin(t * 3));
    setL(S, DOOR.x, G + .04, .07, 1, '#a8b8f0');
    const dip = ss(seg(t, H.alza - .25, H.alza)) * (1 - ss(seg(t, H.alza, H.alza + .3))), up = eio(seg(t, H.alza, H.alza + 1.1));
    M.put({ rot: lerp(.1, -.05, up) + dip * .03, y: G - .001 - dip * .0012, a: .55 }); M.rim(lerp(.4, .8, up));
    C.set({ x: CX, y: CY, look: -1, blink: slowBlink(t, 4.4, 2.1), k: .9 });
    title(t, S);
    this._f = lerp(fsOf(S, -.09), fsOf(S, MZ), ss(seg(t, E.T0 + .15, H.pregunta)));
  }, post() { return { focus: this._f, aper: 11, maxCoc: 9, bloom: blo(.4, 1.0) }; }, grade() { return coldGrade(); } };
}

// S3 Nazaret from outside: a slow push-in from a sky of small stars through the layers (the house stays above the subtitle band) (far hills of Galilea, olive terraces,
// flat roofs without lights) to the house in front. At its door the column of light stands in the threshold and lights the earth;
// in the small window, Clawd's clay contour on the loom: he is inside.
const HOUSE = { x: .0, w: .15, h: .072, z: -.12, door: [-.03, .024, .052], win: [.036, G + .046, .038, .026] };
export function S3(E) {
  const S = stage({ light: [HOUSE.door[0], G + .03, -.12], lightR: .05, lightCol: '#ffe6c0', key: 1.0, keyCol: '#aebcf0', amb: .34, ambCol: '#5a6aa8', floor: .3 });
  S.add(skyPanel({ w: 2.4, h: 2.4, y: .35, z: -.95, stops: [[0, '#03061a'], [.3, '#081030'], [.48, '#0b1230'], [.56, '#1c2a52'], [1, '#070c1c']], stars: 420, starMinY: -.1, seed: 9 }));
  // Nazaret climbs a hillside: the far layers sit higher, so they show above the house
  ground(S, -.6, '#4b5f8f', G + .17, .035, .55, 1.7, .45, { w: 2, rim: .45, rimCol: 'rgba(200,210,255,.45)' });
  ground(S, -.45, '#33456f', G + .115, .018, .3, .4, .3, { w: 1.6, rim: .4, rimCol: 'rgba(200,210,255,.4)' });
  [-.3, -.21, -.12, -.03, .06, .15, .26].forEach((x, i) => { const m = olive(S.U, { h: .04 + (i % 3) * .008, z: -.43 - i * .0004, col: '#2b3a63', trans: .2, seed: 40 + i, lean: i % 2 ? .25 : -.2 }); m.position.x = x; m.position.y += G + .108 + .018 * Math.sin(x / .3 * 6.283 + .4); S.add(m); });
  const Q = mulberry(5), hs = [];
  for (let i = 0; i < 18; i++) { const bx = -.4 + i * .046 + (Q() - .5) * .02, bw = .024 + Q() * .02, bh = .016 + Q() * .018, by = G + .055 + .012 * Math.sin(i * 1.3); hs.push([bx, bw, bh, by]); }
  lay(S, { w: 1, h: .24, y: G - .02, z: -.28, col: '#1e2a4e', trans: .12, ppm: 2400, finish: { rim: .45, rimCol: 'rgba(200,214,255,.45)' }, draw: c => {
    c.translate(0, -(G - .02)); c.beginPath(); c.moveTo(-.5, G - .14); for (let u = -.5; u <= .5; u += .01) c.lineTo(u, G + .052 + .012 * Math.sin(u * 9)); c.lineTo(.5, G - .14); c.closePath(); c.fill();
    for (const [bx, bw, bh, by] of hs) { c.fillRect(bx - bw / 2, by - .01, bw, bh + .01); c.fillRect(bx - bw / 2 - .001, by + bh, bw + .002, .0016); }
  } });
  ground(S, -.18, '#141b36', G + .012, .004, .2, 2.2, .06, { w: 1.2, rim: .3 });
  const [dx, dw, dh] = HOUSE.door, [wx, wy, ww, wh] = HOUSE.win;
  const inner = lay(S, { w: HOUSE.w * .96, h: HOUSE.h * .9, x: HOUSE.x, y: G + HOUSE.h * .45, z: HOUSE.z - .02, col: '#2a1a14', trans: .1, shadow: false, recv: false, ppm: 3000, finish: { rim: 0, under: 0 }, draw: c => c.fillRect(-HOUSE.w * .48, -HOUSE.h * .45, HOUSE.w * .96, HOUSE.h * .9),
    glowDraw: c => { const gx = HOUSE.win[0] - HOUSE.x - .008, gy = HOUSE.win[1] - G - HOUSE.h * .45 - .006, g = c.createRadialGradient(gx, gy, 0, gx, gy, .032); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(gx - .04, gy - .04, .08, .08); }, glow: .45, glowCol: '#ff9a50', glowRes: .4 });
  // inside the window: a corner of the loom and Clawd
  lay(S, { w: .05, h: .04, x: wx, y: wy - .004, z: HOUSE.z - .012, col: '#1e130d', trans: .05, shadow: false, ppm: 6000, finish: { rim: .4 }, draw: c => { c.fillRect(-.025, -.0125, .05, .0022); c.fillRect(-.0195, -.02, .0022, .04); c.fillRect(.0175, -.02, .0022, .04); } });
  const C = clawd(S.U, { u: .0018, z: HOUSE.z - .009, glow: .6 }); S.scene.add(C.g);
  lay(S, { w: HOUSE.w + .012, h: HOUSE.h + .016, x: HOUSE.x, y: G + HOUSE.h / 2, z: HOUSE.z, col: '#0b1124', trans: .06, ppm: 4000, finish: { rim: .55, rimPx: 4, rimCol: 'rgba(200,214,255,.5)', under: .35 }, draw: c => {
    c.translate(-HOUSE.x, -(G + HOUSE.h / 2));
    c.fillRect(HOUSE.x - HOUSE.w / 2, G - .004, HOUSE.w, HOUSE.h + .004); c.fillRect(HOUSE.x - HOUSE.w / 2 - .003, G + HOUSE.h, HOUSE.w + .006, .004);
    for (let u = HOUSE.x - HOUSE.w / 2; u < HOUSE.x + HOUSE.w / 2; u += .011) c.fillRect(u, G + HOUSE.h + .004, .005, .003);
    cut(c, () => { c.fillRect(dx - dw / 2, G - .004, dw, dh + .004); c.beginPath(); c.moveTo(wx - ww / 2, wy - wh / 2); c.lineTo(wx + ww / 2, wy - wh / 2); c.lineTo(wx + ww / 2 - .002, wy + wh / 2 - .004); c.quadraticCurveTo(wx, wy + wh / 2 + .003, wx - ww / 2 + .002, wy + wh / 2 - .004); c.closePath(); c.fill(); });
    c.fillRect(wx - ww / 2 - .004, wy - wh / 2 - .003, ww + .008, .003);   // the sill
  } });
  const step = lay(S, { w: .05, h: .008, x: dx, y: G + .001, z: HOUSE.z + .004, col: '#121a32', trans: .04, ppm: 4400, finish: { rim: .5 }, draw: c => c.fillRect(-.02, -.003, .04, .005) });
  tint(step, mixc('#121a32', '#e9d2a8', .45));
  const colm = soft(.022, .068, '#fff3dc', { wx: .55, px: 2.4, wy: .95, py: 5, core: 1.1, cw: .2 }); colm.position.set(dx, G + .031, HOUSE.z + .008); S.add(colm);
  const earth = glow(.06, .012, '#e9d2a8', 1.6); earth.position.set(dx, G + .001, HOUSE.z + .006); S.add(earth);
  ground(S, -.06, '#070b18', G - .012, .004, .14, .4, .02, { w: 1.4, peak: 2, rim: .22 });
  return { S, update(t) {
    const k = eio(seg(t, E.T0 - .3, E.T0 + E.dur + .3)), d = lerp(1.15, .6, k), cx = lerp(-.006, .002, k);
    const cy = camY(G, .69, d) + lerp(.03, 0, k);
    aim(S.cam, [cx, cy, HOUSE.z + d, cx, cy, HOUSE.z], t, { hand: .0003 });
    const pulse = .92 + .08 * Math.sin(t * 2.1);
    const rise = 1;
    colm.userData.set(lerp(.35, 1, rise) * pulse); earth.userData.set(lerp(.2, .6, rise) * pulse);
    setL(S, dx, G + .03, .06, 1.1, '#ffe6c0');
    C.set({ x: wx + .002, y: wy - wh / 2 + .0008, look: -.6, blink: slowBlink(t, 3.6, 1), k: 1.1 });
    this._f = fsOf(S, HOUSE.z);
  }, post() { return { focus: this._f, aper: 6, maxCoc: 5, bloom: blo(.42, 1.0) }; }, grade() { return coldGrade(); } };
}

// S4 «Entró… el Señor está contigo»: the frame of S1. The door slides to the left; the column stands in the doorway; the room warms from the
// door inward (staggered tint), Clawd's glow goes down and he tucks a little. On «contigo» the column rises one step. Locked off; a small push-in at the end.
export function S4(E) {
  const { H } = E;
  const { S, R, M, C } = inRoom(E);
  return { S, update(t) {
    const d = lerp(.66, .62, eio(seg(t, H.contigo, E.T0 + E.dur + .4)));
    wideCam(S, t, d, .002, .68, { hand: .0002 });
    const op = eio(seg(t, H.entra - .2, H.entra + .55)), w = warmIn(t, H), up = ss(seg(t, H.contigo - .2, H.contigo + .4));
    R.door(op); R.light(lerp(.9, 1.05, w) + .25 * up, 1, 1 - op);
    const [a, b, c, e] = stag(t, H.entra + .05, 4, .14, .5);   // wall first, then floor, then mat and loom, then the front
    R.paint(PAL.night, PAL.warm, 0, [1, 1, 1, 1, 1, 1], [e * .6, c, b, b, a, a]);
    R.floorLine.userData.set(lerp(.55, .9, w)); R.lamp(.9, t); R.lean(.3 * (1 - w));
    setL(S, DOOR.x, G + .04, lerp(.07, .16, w) + .02 * up, lerp(1, 1.5, w), mixc('#a8b8f0', '#ffe6c0', w));
    S.key.intensity = lerp(1.2, 1.5, w);
    M.put({ rot: -.05, a: .55 }); M.rim(lerp(.8, 1.4, w));
    const low = ss(seg(t, H.entra, H.entra + .7));
    C.set({ x: CX, y: CY, look: -1, blink: slowBlink(t, 4.1, .4), k: lerp(1, .45, low), tuck: .3 * low });
    this._f = fsOf(S, MZ);
  }, post() { return { focus: this._f, aper: 6, maxCoc: 5, bloom: blo(.45, .95) }; }, grade() { return warmGrade(); } };
}

// S5 «Ella se turbó»: medium close; María bows, gathers her arms, the torso draws in; the flame shrinks; one step colder. Then the first silence: all still.
export function S5(E) {
  const { H } = E;
  const { S, R, M, C } = inRoom(E);
  return { S, update(t) {
    const k = eio(seg(t, E.T0, H.silencio1)), d = lerp(.45, .42, k), cx = .022, cy = camY(G, .7, d) + lerp(.006, 0, k);
    const still = t > H.silencio1 + .15, tt = still ? H.silencio1 + .15 : t;
    aim(S.cam, [cx, cy, MZ + d, cx, cy, MZ], tt, { hand: .0002 });
    const tb = eio(seg(t, H.turbo - .1, H.turbo + .7)), cold = ss(seg(t, H.turbo, H.turbo + .8));
    R.door(1); R.light(lerp(1.3, 1.05, cold), 1, 0);
    R.paint(PAL.warm, PAL.cold, cold * .45);
    R.floorLine.userData.set(lerp(.9, .6, cold)); R.lamp(lerp(.9, .4, cold), tt);
    setL(S, DOOR.x, G + .04, lerp(.16, .11, cold), lerp(1.5, 1.15, cold), mixc('#ffe6c0', '#c8c8e8', cold * .5));
    M.put({ rot: lerp(-.05, .16, tb), y: G - .001 - .0015 * tb, a: lerp(.55, .15, tb) }); M.rim(lerp(1.4, .7, cold));
    C.set({ x: CX, y: CY, look: -1, blink: still ? 1 : slowBlink(t, 4.3, .9), k: .45, tuck: .3 });
    this._f = fsOf(S, MZ);
  }, post() { return { focus: this._f, aper: 8, maxCoc: 6, bloom: blo(.42, .98) }; }, grade() { return coldGrade({ vig: .55 }); } };
}

// S6 «No temas, María»: two-shot, María in front and the light behind; rack focus from María to the column. The column softens (warmer)
// and its light reaches the mat along the floor; the flame comes back; she lowers her gathered arms.
export function S6(E) {
  const { H } = E;
  const { S, R, M, C } = inRoom(E);
  return { S, update(t) {
    const k = eio(seg(t, E.T0, E.T0 + E.dur + .3)), d = lerp(.5, .47, k), cx = lerp(.014, .015, k), cy = camY(G, .69, d) + .004;
    aim(S.cam, [cx, cy, MZ + d, cx - .004, cy, MZ], t, { hand: .0003 });
    const w = ss(seg(t, H.temas + .1, H.temas + 1.4));
    R.door(1); R.light(lerp(1.05, 1.15, w), 1, 0); R.colm.material.uniforms.col.value.set(mixc('#fff3dc', '#ffe0a8', w));
    R.paint(PAL.cold, PAL.warm, lerp(.55, 1, w));
    R.floorLine.userData.set(lerp(.6, 1.2, w)); R.floorLine.scale.x = lerp(.8, 1.1, w); R.lamp(lerp(.4, 1, w), t);
    setL(S, DOOR.x, G + .035, lerp(.11, .18, w), lerp(1.15, 1.6, w), mixc('#e0d8e8', '#ffe2b0', w));
    M.put({ rot: lerp(.16, .1, w), y: G - .0025 + .0015 * w, a: lerp(.15, .55, ss(seg(t, H.temas + .5, H.temas + 1.6))) }); M.rim(lerp(.7, 1.2, w));
    C.set({ x: CX, y: CY, look: lerp(-.6, -1, w), blink: slowBlink(t, 4.0, .2), k: .45, tuck: .3 });
    this._f = lerp(fsOf(S, MZ), fsOf(S, BZ), ss(seg(t, H.temas + .3, H.temas + 1.5)));
  }, post() { return { focus: this._f, aper: 12, maxCoc: 9, bloom: blo(.45, .95) }; }, grade() { return warmGrade(); } };
}

// S7 a son, his name, his reign: a slow lateral dolly along the room toward the loom, with parallax (lamp and jar in front, wall behind).
// The light runs along the adobe wall up to the beams; on «Reinará» the ends of the rafters light at the rim one after another, to the right.
export function S7(E) {
  const { H } = E;
  const { S, R, M, C } = inRoom(E);
  return { S, update(t) {
    const k = eio(seg(t, E.T0 - .2, E.T0 + E.dur + .4)), d = .48, cx = lerp(.013, .042, k), cy = lerp(camY(G, .7, d), G + .047, ss(seg(t, H.l09 - .6, H.siempre + .6)));
    aim(S.cam, [cx, cy, MZ + d, cx, cy + .004, MZ], t, { hand: .0003 });
    R.door(1); R.light(1.15); R.floorLine.userData.set(1.1); R.lamp(1, t);
    const lx = lerp(DOOR.x, .05, ss(seg(t, E.T0 + .2, H.siempre + .8)));
    setL(S, lx, lerp(G + .04, WALLTOP - .02, ss(seg(t, H.l09 - .5, H.siempre))), .1, 1.5, '#ffe2b0');
    R.rafters(lerp(0, .3, ss(seg(t, H.siempre - .5, H.siempre + 1.3))));
    const g4 = .3 * ss(seg(t, H.siempre - .3, H.siempre + 1.2));
    R.paint(PAL.warm, PAL.gold, 0, [1, 1, 1, 1, 1, 1], [0, .1 * k, .1 * k, .1 * k, g4, 0]);
    M.put({ rot: .08, a: .55 }); M.rim(1.2);
    const up = ss(seg(t, H.siempre - .3, H.siempre + .9));
    C.set({ x: CX, y: CY, rot: -.06 * up, look: lerp(-1, -.4, up), blink: slowBlink(t, 3.9, .7), k: .5, tuck: .2 });
    this._f = lerp(fsOf(S, MZ), fsOf(S, CZ), k);
  }, post() { return { focus: this._f, aper: 7, maxCoc: 6, bloom: blo(.45, .95) }; }, grade() { return warmGrade(); } };
}

// S8 «Su única pregunta»: closer on María in profile; slow push-in. She lifts her head and looks at the light, serene; her veil's contour catches the light once.
export function S8(E) {
  const { H } = E;
  const { S, R, M, C } = inRoom(E);
  R.paint(PAL.warm, PAL.warm, 0);
  return { S, update(t) {
    const k = eio(seg(t, E.T0, E.T0 + E.dur + .3)), d = lerp(.47, .42, k), cx = lerp(.021, .023, k), cy = camY(G, .71, d) - .004;
    aim(S.cam, [cx, cy, MZ + d, cx, cy, MZ], t, { hand: .0003 });
    R.door(1); R.light(1.2); R.floorLine.userData.set(1.1); R.lamp(1, t);
    setL(S, DOOR.x, G + .045, .16, 1.55, '#ffe2b0');
    const up = eio(seg(t, H.unica - .2, H.unica + .9)), q = ss(seg(t, H.unica + .3, H.unica + .5)) * (1 - ss(seg(t, H.unica + 1.2, H.unica + 2)));
    M.put({ rot: lerp(.08, -.07, up), a: .55 }); M.rim(1.2 + .8 * q);
    C.set({ x: CX, y: CY, look: -1, blink: slowBlink(t, 4.7, 1.5), k: .45, tuck: .25 });
    this._f = fsOf(S, MZ);
  }, post() { return { focus: this._f, aper: 9, maxCoc: 8, bloom: blo(.45, .95) }; }, grade() { return warmGrade({ vig: .55 }); } };
}

// S9 «vendrá sobre ti»: from the column, tilt up to the beams: through the cracks of the roof thin lines of light come down slowly through the air. Nothing else.
export function S9(E) {
  const { H } = E;
  const { S, R, M, C } = inRoom(E);
  return { S, update(t) {
    const k = eio(seg(t, E.T0 - .2, E.T0 + E.dur + .3)), d = lerp(.5, .52, k), cx = .013;
    const cy = lerp(camY(G, .6, .5), camY(G, .72, .52), k);
    aim(S.cam, [cx, cy - .006 * k, MZ + d, cx, cy, MZ], t, { hand: .0003 });
    R.door(1); R.light(lerp(1.15, .55, ss(seg(t, H.viene, H.viene + 1.4)))); R.floorLine.userData.set(1); R.lamp(.95, t); R.rafters(.3);
    R.lines.forEach((m, i) => { const a = H.viene + .1 + i * .18; m.userData.set(.9 * ss(seg(t, a, a + .6)), eo(seg(t, a, a + 1.6))); });
    const v = ss(seg(t, H.viene, H.viene + 1.5));
    setL(S, lerp(DOOR.x, -.01, v), lerp(G + .045, WALLTOP, v), lerp(.14, .2, v), 1.5, '#ffe6c0');
    R.paint(PAL.warm, PAL.gold, 0, [1, 1, 1, 1, 1, 1], [0, .05 * v, .08 * v, .1 * v, .25 * v, 0]);
    M.put({ rot: -.06, a: .55 }); M.rim(1.2);
    C.set({ x: CX, y: CY, rot: -.05 * k, look: -.5, blink: slowBlink(t, 4.2, .5), k: .45, tuck: .2 });
    this._f = fsOf(S, -.15);
  }, post() { return { focus: this._f, aper: 6, maxCoc: 5, bloom: blo(.5, .92) }; }, grade() { return warmGrade(); } };
}

// S10 Elisabet, her sixth month: from inside, through the open door: rack focus from the jambs to far away, where on a far sheet of hills
// another small house has its door, and an older veiled woman sits there, a little stooped, with a warm rim. No pointing, no gesture.
export function S10(E) {
  const { H } = E;
  const S = stage({ light: [0, G + .03, -.42], lightR: .12, lightCol: '#ffd9a0', key: .9, keyCol: '#c8c0e8', amb: .3, ambCol: '#6a6aa8', floor: .35 });
  S.add(skyPanel({ w: 1.6, h: 1.2, y: .1, z: -.9, stops: [[0, '#0b0e26'], [.38, '#161a3a'], [.48, '#33355a'], [.53, '#6a5e7a'], [.58, '#3a3656'], [1, '#141a34']], stars: 200, starMinY: .03, seed: 13 }));
  ground(S, -.75, '#4a4d6e', G + .045, .02, .4, 1.1, .45, { w: 1.4, rim: .45, rimCol: 'rgba(255,225,190,.45)' });
  [-.13, -.08, .08, .13].forEach((x, i) => { const m = olive(S.U, { h: .035 + (i % 2) * .008, z: -.55 - i * .0004, col: '#34365a', trans: .2, seed: 60 + i, lean: i % 2 ? .2 : -.2 }); m.position.x = x; m.position.y += G + .022; S.add(m); });
  ground(S, -.54, '#3a3c5e', G + .024, .006, .3, 2.4, .3, { w: 1.2, rim: .45, rimCol: 'rgba(255,225,190,.45)' });
  // Elisabet's house far away: a flat roof, a warm lit doorway, and she stands in it, veiled, a little stooped, against the light (head clear)
  const EZ = -.42, ex = .006, eb = G + .014, DW = .03, DH = .058;
  ground(S, EZ - .01, '#2e3052', eb + .001, .003, .3, .7, .2, { w: 1, rim: .45, rimCol: 'rgba(255,225,190,.5)' });
  lay(S, { w: .1, h: .08, x: ex, y: eb + .035, z: EZ, col: '#24263f', trans: .1, ppm: 4000, finish: { rim: .55, rimCol: 'rgba(255,217,160,.6)' }, draw: c => {
    c.fillRect(-.045, -.035, .09, .066); c.fillRect(-.047, .031, .094, .004);
    cut(c, () => c.fillRect(-DW / 2, -.035, DW, DH));
  } });
  const dglow = lay(S, { w: DW, h: DH, x: ex, y: eb + DH / 2, z: EZ - .003, col: '#6a3a18', trans: .1, shadow: false, recv: false, ppm: 4000, finish: { rim: 0, under: 0 }, draw: c => c.fillRect(-DW / 2, -DH / 2, DW, DH),
    glowDraw: c => { const g = c.createRadialGradient(0, -.004, 0, 0, -.004, .04); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,.35)'); c.fillStyle = g; c.fillRect(-DW / 2, -DH / 2, DW, DH); }, glow: 1.3, glowCol: '#ffc878', glowRes: .5 });
  const El = human(S.U, { h: .046, z: EZ - .001, pose: 'veiled', col: '#0a0a16', rim: .5 }); S.scene.add(El.g);
  El.set({ x: ex - .001, y: eb, rot: .06, a: .25 });
  const pool = glow(.07, .02, '#ffc878', 1.6); pool.position.set(ex, eb + .001, EZ + .004); S.add(pool);
  ground(S, -.25, '#222440', G - .004, .004, .2, .9, .15, { w: 1, rim: .4, rimCol: 'rgba(255,225,190,.4)' });
  // the doorway of María's house, from inside: jambs, lintel, threshold, warmed by the light at the left; Clawd stands on the threshold, in profile, looking far away
  const FZ = -.06, OW = .056, OH = .078;
  lay(S, { w: .3, h: .3, y: G + .03, z: FZ, col: '#4a3f5e', trans: .15, ppm: 2600, finish: { rim: .6, rimPx: 5, rimCol: 'rgba(255,226,180,.6)', under: .4 }, draw: c => {
    c.translate(0, -(G + .03)); c.fillRect(-.15, G - .12, .3, .3);
    cut(c, () => c.fillRect(-OW / 2, G - .002, OW, OH));
  } });
  lay(S, { w: .3, h: .1, y: G - .05, z: FZ + .01, col: '#0a0a14', trans: .02, ppm: 2400, finish: { rim: .3 }, draw: c => { c.translate(0, .05); waveFill(c, { x0: -.15, x1: .15, base: -.0055, amp: .001, len: .1, ph: 1, peak: 1 }); } });
  const spill = glow(.05, .14, '#ffe2b0', 1.4); spill.position.set(-OW / 2 - .004, G + .04, FZ + .006); S.add(spill);
  const C = clawd(S.U, { u: .0019, z: FZ + .014, glow: .45 }); S.scene.add(C.g);
  return { S, update(t) {
    const k = eio(seg(t, E.T0, E.T0 + E.dur + .3)), d = lerp(.45, .41, k), cx = lerp(-.006, -.003, k), cy = camY(G, .68, d);
    aim(S.cam, [cx, cy, FZ + d, cx, cy, FZ], t, { hand: .0003 });
    const r = ss(seg(t, E.T0 + .3, H.l12 + 1.4)), sx = ss(seg(t, H.sexto - .3, H.sexto + .5));
    spill.userData.set(.45); dglow.material.userData.u.uGlowLit.value = .85 + .35 * sx; pool.userData.set(.5 + .3 * sx);
    C.set({ x: -OW / 2 + .004, y: G - .0045, look: .9, blink: slowBlink(t, 4.5, 1.2), k: .6 });
    this._f = lerp(fsOf(S, FZ + .014), fsOf(S, EZ), r);
  }, post() { return { focus: this._f, aper: 8, maxCoc: 7, bloom: blo(.42, 1.0) }; }, grade() { return warmGrade({ vig: .5 }); } };
}

// S10b back to María: on «nada imposible» the column reaches its maximum. Then the second silence: María alone with the light, all still; Clawd still at the edge.
export function S10b(E) {
  const { H } = E;
  const { S, R, M, C } = inRoom(E);
  return { S, update(t) {
    const still = t > H.silencio2 + .1, tt = still ? H.silencio2 + .1 : t;
    const d = lerp(.52, .5, eio(seg(t, E.T0, H.silencio2))), cx = .012, cy = camY(G, .69, d);
    aim(S.cam, [cx, cy, MZ + d, cx, cy, MZ], tt, { hand: .0002 });
    const mx = ss(seg(t, H.imposible - .4, H.imposible + .4));
    R.door(1); R.light(1.15 + .45 * mx, 1 + .08 * mx); R.floorLine.userData.set(1.1 + .3 * mx); R.lamp(1, tt);
    R.paint(PAL.warm, PAL.gold, .12 * mx);
    setL(S, DOOR.x, G + .04, lerp(.16, .22, mx), lerp(1.5, 1.8, mx), '#ffe6c0');
    M.put({ rot: -.06, a: .55 }); M.rim(1.2 + .3 * mx);
    C.set({ x: CX, y: CY, look: -1, blink: still ? 1 : slowBlink(t, 4.6, .3), k: .4, tuck: .2 });
    this._f = fsOf(S, MZ);
  }, post() { return { focus: this._f, aper: 6, maxCoc: 5, bloom: blo(.5, .92) }; }, grade() { return warmGrade(); } };
}

// S11 signature shot, the climax: the frame of S1, locked off. On «He aquí la sierva del Señor» María bows her head and torso slowly, seated.
// On «hágase» the roof, three sheets at three depths, lifts like three lids from front to back on a hinge at the left; behind, the sky goes from indigo
// to gold and the light falls top to bottom through the whole stack; each layer warms frame by frame. One burst above the roof. Clawd completely still.
export function S11(E) {
  const { H } = E;
  const { S, R, M, C } = inRoom(E, { stage: { key: 1.4 } });
  return { S, update(t) {
    const h = H.hagase, o = i => eio(seg(t, h + i * .4, h + .65 + i * .4)) * 1.12;
    R.lids([o(0), o(1), o(2)]);
    const sky = ss(seg(t, h + .2, h + 1.5)), fall = [0, 1, 2, 3, 4, 5].map(g => { const dl = (4 - Math.min(g, 4)) * .16; return ss(seg(t, h + .5 + dl, h + 1.5 + dl)); });
    R.sky(sky, lerp(1, .2, sky));
    R.paint(PAL.warm, PAL.gold, 0, [1, 1, 1, 1, 1, 1], [fall[0] * .6, fall[1], fall[2], fall[3], fall[4], sky]);
    R.ray.userData.set(1.1 * ss(seg(t, h + .4, h + 1.6)));
    R.door(1); R.light(1.4 - .3 * sky); R.floorLine.userData.set(1.1); R.lamp(1 - .5 * sky, t);
    setL(S, lerp(DOOR.x, 0, sky), lerp(G + .04, WALLTOP, sky), lerp(.18, .42, sky), lerp(1.6, 2.1, sky), mixc('#ffe6c0', '#fff0d0', sky));
    S.key.intensity = lerp(1.4, 2.2, sky); S.key.color.set(mixc('#aebcf0', '#fff0d0', sky)); S.amb.intensity = lerp(.4, .55, sky); S.amb.color.set(mixc('#5a6aa8', '#c8a888', sky));
    const bow = eio(seg(t, H.sierva + .1, H.sierva + 1.4));
    M.put({ rot: lerp(-.06, .2, bow), y: G - .001 - .0012 * bow, a: lerp(.55, .2, bow) }); M.rim(lerp(1.3, 1.7, sky));
    C.set({ x: CX, y: CY, look: -1, blink: 1, k: .3, tuck: .2 });
    wideCam(S, t, lerp(.68, .64, eio(seg(t, H.l14b + .9, E.T0 + E.dur + .3))), .003, .68, { hand: 0 });
    this._f = fsOf(S, MZ); this._s = sky;
  }, post() { return { focus: this._f, aper: 6, maxCoc: 5, bloom: blo(lerp(.45, .55, this._s), lerp(.95, .9, this._s)) }; }, grade() { return warmGrade({ vig: lerp(.46, .4, this._s), sat: 1.04 }); } };
}

// S12 «Y el ángel se fue» — echo of S1: the column narrows to a line and goes out; the lids come down, back to front. But the room is no longer indigo:
// through the open door comes the golden morning. María seated, head high. Pull-out; then the camera goes to Clawd, who turns his head to the camera, slowly, one blink.
export function S12(E) {
  const { H } = E;
  const { S, R, M, C } = inRoom(E, { stage: { key: 1.9, keyCol: '#fff0d0', amb: .55, ambCol: '#c8a888', lightCol: '#ffd88f' } });
  return { S, update(t) {
    const f = H.sefue, cl = i => 1.12 * (1 - eio(seg(t, f + .3 + (2 - i) * .3, f + .8 + (2 - i) * .3)));
    R.lids([cl(0), cl(1), cl(2)]);
    const gone = ss(seg(t, f + .1, f + 1.3)), day = ss(seg(t, f + .6, f + 2.2));
    R.light(1.2 * (1 - gone), lerp(1, .03, eo(seg(t, f, f + 1.1)))); R.door(1);
    R.sky(1, .2); R.ray.userData.set(.6 * (1 - gone));
    R.paint(PAL.gold, PAL.day, day);
    R.floorLine.userData.set(lerp(1, .35, gone)); R.floorLine.material.uniforms.col.value.set('#ffd88f'); R.lamp(.4 * (1 - day), t);
    R.halo.userData.set(.25 * day); R.halo.material.uniforms.col.value.set('#ffd88f');
    setL(S, DOOR.x, G + .04, lerp(.3, .26, day), lerp(1.9, 1.6, day), '#ffd88f');
    M.put({ rot: -.05, a: .55 }); M.rim(lerp(1.5, .8, day));
    // camera: pull-out from the S1 frame, then toward Clawd on the loom (in front, at the right)
    const po = eio(seg(t, E.T0, H.l16)), tc = eio(seg(t, H.l16 + .4, H.cta + .3)), d0 = lerp(.62, .7, po);
    const d = lerp(d0, .36, tc), cx = lerp(.003, .044, tc), cy = lerp(camY(G, .68, d0), camY(G, .72, .36), tc);
    aim(S.cam, [cx, cy, MZ + d, cx, cy, MZ], t, { hand: .0003 });
    const turn = eio(seg(t, H.cta - .2, H.cta + .9)), bl = Math.max(0, 1 - Math.abs(t - (H.cta + 1.3)) / .12);
    C.set({ x: CX, y: CY, look: lerp(lerp(-.7, -1, gone), 0, turn), blink: 1 - .92 * bl, k: lerp(.35, .7, day) });
    this._f = lerp(fsOf(S, MZ), fsOf(S, CZ), tc);
  }, post() { return { focus: this._f, aper: 8, maxCoc: 7, bloom: blo(.4, 1.05) }; }, grade() { return { vig: .36, sat: 1.04 }; } };
}
