// The twelve shots of "La noche en que no hubo lugar" (Lucas 2:1-20). Each: { S, update(t), post(), grade() }; t in film seconds.
// God, his glory and the angel are only ever light. Mary, Joseph and the shepherds are dark serene silhouettes; the child is a small swaddled bundle, no face.
// No ox, no donkey, no wise men, no innkeeper: Luke does not name them. Clawd is a witness: still, to one side, he touches nothing.
// Two pictures carry the film: a DOOR (closed in P3, open in P11-P12) and a SKY of paper that opens sheet by sheet (P8, the signature).
import * as THREE from 'three';
import { skyPanel, text } from './paper.js';
import { stage, aim } from './stage.js';
import { mulberry, seg, ss, eio, eo, lerp, clamp, vnoise, TAU } from './lib.js';
import { mk, cut, tint, clawd, human, waveFill, oveja, pesebre } from './actors.js';

const SSAA = +(new URLSearchParams(location.search).get('ssaa') || 2);
const blo = (s = .34, th = 1.1) => ({ strength: s, radius: .6, threshold: th });
const lay = (S, o) => S.add(mk(S.U, o));
export const col3 = c => new THREE.Color(c);
export const mixc = (a, b, p) => '#' + col3(a).lerp(col3(b), clamp(p)).getHexString();
const setL = (S, x, y, r, lit, c) => { S.U.uLight.value.x = x; S.U.uLight.value.y = y; S.U.uLightR.value = r; S.U.uLit.value = lit; if (c) S.U.uLightCol.value.set(c); };
const bob = (t, f, a, p = 0) => Math.sin(t * f + p) * a;
const fsOf = (S, z) => S.cam.position.z - z;
const blinkAt = (t, ph = 0, per = 3.6) => 1 - .9 * Math.max(0, 1 - Math.abs(((t + ph) % per) - .12) / .12);
// level-camera height that puts world height gy (at distance d) at fraction f of the frame from the bottom
export const camY = (gy, d, f = .36) => gy + .4617 * d * (.5 - f);
export const G = -.06;
const person = (S, o) => { const p = human(S.U, { col: '#04060e', rim: .7, ...o }); S.scene.add(p.g); return p; };
const witness = (S, u, z, glow) => { const c = clawd(S.U, { u, z, glow }); S.scene.add(c.g); return c; };
const staff = (S, p, h, x = .2) => { const m = mk(S.U, { w: .006, h: h * 1.15, x: x * h, y: h * .52, z: .0008, col: '#04060e', trans: .02, shadow: false, recv: false, ppm: 6000, finish: { rim: .6 }, draw: c => { c.lineWidth = .0011; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -h * .53); c.lineTo(0, h * .53); c.stroke(); } }); p.g.add(m); return m; };

// —— light (additive, analytic edges) ——
const LV = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
const lightMat = (col, body, extra = {}) => new THREE.ShaderMaterial({ uniforms: { col: { value: col3(col) }, k: { value: 0 }, ...extra }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: LV, fragmentShader: `varying vec2 vUv; uniform vec3 col; uniform float k${Object.keys(extra).map(e => ', ' + e).join('')}; void main(){ float a; ${body} gl_FragColor = vec4(col * max(a, 0.) * k, 1.); }` });
const lightMesh = (w, h, mat) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.renderOrder = 10; m.userData.set = (k, e) => { mat.uniforms.k.value = k; if (e) for (const q in e) mat.uniforms[q].value = e[q]; m.visible = k > .002; }; return m; };
export const glow = (w, h, col = '#ffd79a', pw = 2) => lightMesh(w, h, lightMat(col, `a = pow(max(0., 1. - length((vUv - .5) * 2.)), ${pw.toFixed(1)});`));
// the angel: a tall still column of light, bright core, soft sides, dissolving at the foot
const column = (w, h, col = '#fff1cf') => lightMesh(w, h, lightMat(col, `float dx = abs(vUv.x - .5) * 2.; float wd = mix(.34, .2, vUv.y); a = exp(-dx*dx/(wd*wd)) * .75 + exp(-dx*dx/(wd*wd*.1)) * .8 * smoothstep(.1, .5, vUv.y) * (1. - smoothstep(.55, .95, vUv.y) * .5);
  a *= smoothstep(.0, .16, vUv.y) * (1. - smoothstep(.8, 1., vUv.y)) * (1. - smoothstep(.75, 1., dx)); a *= smoothstep(reach - .12, reach + .02, vUv.y);`, { reach: { value: 0 } }));
// light spilling from a doorway over the ground: starts w0 wide at the top, widens downward and fades before the subtitle band
const spill = (w, h, col = '#ffe0a0') => lightMesh(w, h, lightMat(col, `float d = 1. - vUv.y, dx = abs(vUv.x - .5) * 2.; float wd = mix(.36, .8, d); a = (1. - smoothstep(wd * .8, wd, dx)) * pow(clamp(1. - d, 0., 1.), 1.6);`));
// points of light. a → b while p goes 0 → 1 with a delay per point
export function lights(S, pts, { size = .005, c0 = '#fff4da', c1 = '#ffd27a', core = 1.5, halo = .7 } = {}) {
  const n = pts.length, geo = new THREE.BufferGeometry(), A = new Float32Array(n * 3), B = new Float32Array(n * 3), D = new Float32Array(n * 3);
  pts.forEach((p, i) => { A.set(p.a, i * 3); B.set(p.b || p.a, i * 3); D.set([p.d ?? 0, p.s ?? 1, i * 2.39], i * 3); });
  geo.setAttribute('position', new THREE.BufferAttribute(A, 3)); geo.setAttribute('aB', new THREE.BufferAttribute(B, 3)); geo.setAttribute('aD', new THREE.BufferAttribute(D, 3));
  const mat = new THREE.ShaderMaterial({ uniforms: { k: { value: 1 }, p: { value: 1 }, uT: { value: 0 }, proj: { value: 1000 }, size: { value: size }, c0: { value: col3(c0) }, c1: { value: col3(c1) }, cK: { value: core }, hK: { value: halo } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 aB, aD; uniform float uT, proj, size, k, p; varying float vA;
      void main(){ float q = clamp((p - aD.x) / (1.0001 - aD.x), 0., 1.); float e = 1. - pow(1. - q, 3.); vec3 P = mix(position, aB, e); P.y += .0016 * sin(uT * 1.3 + aD.z) * e; P.x += .0012 * sin(uT * .9 + aD.z * 1.7) * e;
        vec4 mv = modelViewMatrix * vec4(P, 1.); gl_Position = projectionMatrix * mv; float fl = 1. + .1 * sin(3.3 * uT + aD.z);
        vA = k * fl * smoothstep(0., .12, q); gl_PointSize = min(90. * proj / 1920., max(1.5, size * aD.y * proj / -mv.z)); }`,
    fragmentShader: `uniform vec3 c0, c1; uniform float cK, hK; varying float vA; void main(){ vec2 d = gl_PointCoord - .5; float r = length(d) * 2.; if (r > 1. || vA < .001) discard;
      gl_FragColor = vec4((c0 * exp(-r * r * 26.) * cK + c1 * pow(max(0., 1. - r), 2.4) * hK) * vA, 1.); }` });
  const m = new THREE.Points(geo, mat); m.frustumCulled = false; m.renderOrder = 12; S.scene.add(m);
  return { m, set(t, k = 1, p = 1) { const u = mat.uniforms; u.uT.value = t; u.k.value = k; u.p.value = p; u.proj.value = 1920 * SSAA / (2 * Math.tan(S.cam.fov * Math.PI / 360)); m.visible = k > .001; } };
}

// —— land and sky ——
const ground = (S, z, col, base, amp, len, ph, tr = .08, o = {}) => { const w = o.w || 1.2, ox = o.x || 0, cy = base - .25 + amp * 1.25 + .002; return lay(S, { w, h: .5, x: ox, y: cy, z, col, trans: tr, ppm: o.ppm || Math.min(2400, 3600 / w), finish: { rim: o.rim ?? .45 }, draw: x => { x.translate(-ox, -cy); waveFill(x, { x0: ox - w / 2, x1: ox + w / 2, base, amp, len, ph, peak: o.peak ?? 1.3 }); } }); };
const nightSky = (S, o = {}) => S.add(skyPanel({ w: o.w || 1.8, h: o.h || 1.4, y: o.y ?? .1, z: o.z ?? -.6, stops: o.stops || [[0, '#050920'], [.35, '#0d1740'], [.55, '#1f2f66'], [.62, '#33467f'], [1, '#0a1026']], stars: o.stars ?? 320, starMinY: .02, seed: o.seed || 5 }));
// a terrace of flat-roofed houses climbing a hill: hill(x) = height of the ground
function houses(S, { z, col, seed, hill, hmin, hmax, glow: gl = 1.8, n = .5, x0 = -.5, x1 = .5, trans = .2, yb, gh = .5, sc = 1 }) {
  const R = mulberry(seed), B = []; for (let x = x0; x < x1;) { const w = (.022 + R() * .024) * sc, h = hmin + R() * (hmax - hmin); B.push([x, w, h, R(), hill(x + w / 2)]); x += w * (R() < .3 ? 1.2 : .92); }
  const W = x1 - x0, cx = (x0 + x1) / 2, cy = yb + .1;
  return lay(S, { w: W, h: gh, x: cx, y: cy, z, col, trans, ppm: Math.min(3000, 3400 / W), finish: { rim: .5, rimPx: 3 }, draw: x => {
    x.translate(-cx, -cy); x.beginPath(); x.moveTo(x0, cy - gh / 2); for (let u = x0; u <= x1; u += .005) x.lineTo(u, hill(u)); x.lineTo(x1, cy - gh / 2); x.closePath(); x.fill();
    for (const [bx, w, h, r, y] of B) { x.fillRect(bx, y - .03, w, h + .03); x.fillRect(bx - .0008, y + h, w + .0016, .0018); if (r < .2) { x.beginPath(); x.ellipse(bx + w / 2, y + h + .001, w * .26, w * .24, 0, 0, Math.PI); x.fill(); } }
  }, glowDraw: x => { x.translate(-cx, -cy); x.fillStyle = '#fff'; const Q = mulberry(seed + 9);
    for (const [bx, w, h, , y] of B) for (let r = 0; r < Math.max(1, Math.floor(h / .017)); r++) for (let c = 0; c < 2; c++) if (Q() < n) x.fillRect(bx + w * (.2 + c * .4), y + h - .012 - r * .016, w * .16, .0068); }, glow: gl, glowCol: '#ffc678', glowRes: .6 });
}

// —— the title: a strip of warm paper, lit from behind, held in front of the camera; only in P1 ——
function titleStrip(S) {
  const W = .142, Hh = .058;
  const m = lay(S, { w: W, h: Hh, z: -.03, col: '#ead9b0', trans: .35, shadow: false, recv: false, ppm: 8000, finish: { rim: .3, under: .2 }, draw: x => {
    const R = mulberry(4), e = () => (R() - .5) * .0009; x.beginPath(); x.moveTo(-W / 2 + .001, -Hh / 2 + .001);
    for (let i = 0; i <= 50; i++) x.lineTo(-W / 2 + .001 + (W - .002) * i / 50, -Hh / 2 + .0014 + e()); for (let i = 50; i >= 0; i--) x.lineTo(-W / 2 + .001 + (W - .002) * i / 50, Hh / 2 - .0014 + e()); x.closePath(); x.fill();
    x.fillStyle = '#1b1320'; const T = (s, y, z, f, w) => text(x, s, 0, y, z, f, { weight: w, fill: '#1b1320' });
    T('LA NOCHE EN QUE', .0162, .0118, 'Cinzel', 800); T('NO HUBO LUGAR', .0018, .0136, 'Cinzel', 800); T('Lucas 2', -.0163, .0108, 'Playfair', 'italic 600');
  }, glowDraw: x => { x.fillStyle = '#fff'; x.fillRect(-W / 2, -Hh / 2, W, Hh); x.globalCompositeOperation = 'destination-out'; const T = (s, y, z, f, w) => text(x, s, 0, y, z, f, { weight: w, fill: '#000' });
    T('LA NOCHE EN QUE', .0162, .0118, 'Cinzel', 800); T('NO HUBO LUGAR', .0018, .0136, 'Cinzel', 800); T('Lucas 2', -.0163, .0108, 'Playfair', 'italic 600'); }, glow: .42, glowCol: '#ead9b0', glowRes: .6 });
  return (t, a, b) => { const r = ss(seg(t, a, a + .4)) * (1 - ss(seg(t, b - .3, b))), d = S.cam.position.z + .03, s = d / .6; m.scale.setScalar(s); m.position.x = S.cam.position.x; m.position.y = S.cam.position.y + .4617 * d * .315;
    m.material.userData.u.uClip.value.set(m.position.x, m.position.y, .085 * s * r, 0); m.visible = r > .003; };
}

// P1 Bethlehem at night, every window lit. The camera comes down from the roofs to the road where Mary and Joseph arrive, tired, small. Clawd walks behind.
export function P1(E) {
  const S = stage({ light: [0, .06, -.2], lightR: .3, lightCol: '#a8b8f0', key: 1.0, keyCol: '#c8d4ff', amb: .34, ambCol: '#5a6aa8', floor: .35 });
  nightSky(S, { seed: 3 });
  const g = (c, w, a, b) => x => b + a * Math.exp(-((x - c) ** 2) / w);
  const H1 = houses(S, { z: -.42, col: '#6a7fbc', seed: 5, hill: g(.05, .03, .11, -.01), hmin: .014, hmax: .032, n: .42, x0: -.42, x1: .42, yb: -.05, trans: .4, glow: 1.5 });
  const H2 = houses(S, { z: -.31, col: '#4257a0', seed: 18, hill: g(.07, .02, .075, -.03), hmin: .018, hmax: .042, n: .5, x0: -.36, x1: .36, yb: -.06, trans: .2 });
  const H3 = houses(S, { z: -.21, col: '#2e3f80', seed: 33, hill: g(.11, .008, .035, -.055), hmin: .02, hmax: .05, n: .5, x0: -.3, x1: .3, yb: -.08, trans: .1, glow: 2 });
  ground(S, -.12, '#26346c', G + .001, .002, .24, 1, .12); ground(S, -.05, '#0a0e24', G - .013, .002, .2, 2, .04); ground(S, -.02, '#020309', G - .034, .003, .2, .5, .02);
  const J = person(S, { h: .074, z: -.09 }), M = person(S, { h: .067, z: -.094, pose: 'veiled' }); staff(S, J, .074); const back = glow(.17, .16, '#9fb0f0', 1.5); S.add(back);
  const C = witness(S, .0021, -.065), T = titleStrip(S), end = E.T0 + E.dur;
  return { S, update(t) {
    const k = eo(seg(t, -.1, end + .5)), cz = lerp(.62, .5, k), d = cz + .09, cy = lerp(camY(G, d, .325), camY(G, d, .36), k);
    aim(S.cam, [lerp(.02, 0, k), cy, cz, lerp(.02, 0, k), cy, -.1], t);
    const w = t * 5.5, walk = lerp(.004, .03, seg(t, 0, end + .4));
    J.set({ x: walk + .012, y: G + Math.abs(Math.sin(w)) * .0008, rot: -.03, a: .55 + bob(t, 5.5, .1) }); M.set({ x: walk - .022, y: G + Math.abs(Math.sin(w + 1)) * .0007, rot: -.05, a: .35 + bob(t, 5.5, .08, 1) });
    back.position.set(walk - .004, G + .042, -.115); back.userData.set(.34); C.set({ x: walk - .052, y: G - .0055 + Math.abs(Math.sin(t * 9)) * .001, walk: t * 9, stride: .4, look: .8, up: .4, blink: blinkAt(t, .6), k: 1.1 });
    for (const [h, i] of [[H1, 0], [H2, 1], [H3, 2]]) h.material.userData.u.uGlowLit.value = .9 + .1 * vnoise(t * 5 + i * 9);
    T(t, .02, end + .12); this._f = fsOf(S, -.09);
  }, post() { return { focus: this._f, aper: 7, maxCoc: 5, bloom: blo(.42, .98) }; }, grade() { return { vig: .5 }; } };
}

// P2 the census: far ridges crossed by lines of tiny lanterns, everybody on the move (l02); the camera sinks to the road where the three walk (l03)
export function P2(E) {
  const { H } = E, end = E.T0 + E.dur;
  const S = stage({ light: [0, .05, -.2], lightR: .4, lightCol: '#b8b0e8', key: 1.05, keyCol: '#d4d0ff', amb: .36, ambCol: '#6a68a8', floor: .4 });
  nightSky(S, { w: 2.4, stops: [[0, '#070820'], [.36, '#1a1a48'], [.5, '#4a3f78'], [.565, '#8a6a92'], [.6, '#5a4a80'], [1, '#0a0a20']], stars: 260, seed: 8 });
  const R = [[-.45, '#6a63a0', .035, .035, .42, 1.2, .5], [-.34, '#494680', .0, .028, .3, 2.6, .35], [-.24, '#2f2f60', -.03, .02, .24, .4, .2]];
  R.forEach(([z, c, b, a, l, p, tr]) => ground(S, z, c, b, a, l, p, tr, { w: 1.6, ppm: 2000 }));
  const top = ([, , b, a, l, p]) => u => { const q = (Math.sin(u / l * TAU + p) + 1) / 2, r = Math.sin(u / (l * .47) * TAU + p * 1.7); return b + a * (Math.pow(q, 1.3) + r * .12); };
  const Q = mulberry(6), files = R.map((r, i) => { const f = top(r), n = [34, 26, 16][i]; const g = lights(S, [...Array(n).keys()].map(j => { const x = -.4 + .8 * (j + Q() * .5) / n; return { a: [x, f(x) + .0045, r[0] + .003], s: .8 + Q() * .5 }; }), { size: [.0075, .009, .011][i], core: 1.7, halo: .55 }); return g; });
  ground(S, -.12, '#191a3c', G + .001, .002, .22, 2, .06); ground(S, -.05, '#0a0a1c', G - .013, .003, .16, 2, .04, { rim: .3 }); ground(S, -.02, '#030309', G - .034, .004, .14, .5, .02);
  const J = person(S, { h: .084, z: -.09 }), M = person(S, { h: .076, z: -.094, pose: 'veiled' }); staff(S, J, .084);
  const lamp = glow(.05, .05, '#ffcf86', 2), lp = lights(S, [{ a: [0, 0, 0] }], { size: .014, core: 2, halo: .9 }); S.add(lamp);
  const C = witness(S, .0022, -.07);
  return { S, update(t) {
    const k = eio(seg(t, H.l03 - .75, H.l03 + .7)), u = t - E.T0, cx = u * .012, cz = lerp(.7, .48, k), d = cz + .09, cy = lerp(camY(G, d, .335), camY(G, d, .36), k);
    aim(S.cam, [cx, cy, cz, cx, cy, -.1], t);
    files.forEach((f, i) => { f.m.position.x = u * [.004, .006, .008][i] * (i % 2 ? -1 : 1); f.set(t, .95); });
    const w = t * 6, x = cx + lerp(-.012, 0, seg(t, E.T0, end));
    J.set({ x: x + .026, y: G + Math.abs(Math.sin(w)) * .001, rot: -.04, a: .8 + bob(t, 6, .06) }); M.set({ x: x - .008, y: G + Math.abs(Math.sin(w + 1)) * .0009, rot: -.05, a: .3 + bob(t, 6, .1, 1) });
    const lx = x + .026 + .084 * .31, ly = G + .038; lp.m.position.set(lx, ly, -.088); lp.set(t, 1); lamp.position.set(lx, ly, -.087); lamp.userData.set(.55);
    C.set({ x: x - .042, y: G - .005 + Math.abs(Math.sin(t * 10)) * .0011, walk: t * 10, stride: .45, look: t > H.l03 + 1.1 && t < H.l03 + 2.1 ? .1 : .8, aR: .12 * Math.sin(t * 10), blink: blinkAt(t, 1.2), k: 1.1 });
    this._f = fsOf(S, -.09);
  }, post() { return { focus: this._f, aper: 7, maxCoc: 5, bloom: blo(.42, .98) }; }, grade() { return { vig: .46 }; } };
}

// —— THE DOOR: a wall of adobe with one arched double door, two high windows; behind it a room of nested paper arches ending in light ——
// c 0 = night, 1 = gold. leaves(k) turns the two leaves on their hinges, inward.
export const DW = .056, DH = .092, DZ = -.12;
const DPAL = { sky: '#ffffff', wall: ['#465aa6', '#8f7656'], roof: ['#33438a', '#6b5742'], leaf: ['#1a2248', '#4a3828'], g1: ['#26326a', '#4e3f30'], g2: ['#0a0e24', '#1d150e'], g3: ['#020309', '#080503'] };
export function door(S, o = {}) {
  nightSky(S, { seed: 12, ...(o.sky || {}) });
  const far = houses(S, { z: -.38, col: '#3a4c84', seed: 61, hill: () => .02, hmin: .02, hmax: .06, n: .4, x0: -.36, x1: .36, yb: -.05, trans: .35, glow: 1.6 });
  const arch = (x, w, h, y = G) => { x.beginPath(); x.moveTo(-w / 2, y - .02); x.lineTo(-w / 2, y + h - w / 2); x.arc(0, y + h - w / 2, w / 2, Math.PI, 0, true); x.lineTo(w / 2, y - .02); x.closePath(); };
  const back = S.add(skyPanel({ w: .16, h: .2, y: G + .07, z: -.27, gain: 0, stops: [[0, '#ffe2a6'], [.5, '#fff3d2'], [1, '#ffd894']] }));
  const rooms = [[-.235, '#f3cf8c', .036, .066], [-.2, '#d9a965', .044, .076], [-.165, '#a87a48', .051, .085]].map(([z, c, w, h]) => { const m = lay(S, { w: .16, h: .2, y: G + .07, z, col: c, trans: .5, ppm: 3600, shadow: false, finish: { rim: .6, rimPx: 4 }, draw: x => { x.translate(0, -(G + .07)); x.fillRect(-.08, G - .03, .16, .2); cut(x, () => { arch(x, w, h, G + .012); x.fill(); }); } }); return m; });
  rooms.forEach((m, i) => { m.userData.c = ['#f3cf8c', '#d9a965', '#a87a48'][i]; });
  const floorIn = lay(S, { w: .16, h: .05, y: G - .012, z: -.19, col: '#c99a5c', trans: .4, shadow: false, ppm: 3000, finish: { rim: .5 }, draw: x => x.fillRect(-.08, -.025, .16, .05 * .56) });
  // two windows: a lit pane behind the wall
  const WN = [[-.052, G + .112], [.052, G + .112]], panes = WN.map(([x, y]) => lay(S, { w: .026, h: .032, x, y, z: DZ - .006, col: '#20140a', trans: .05, shadow: false, recv: false, ppm: 4000, finish: { rim: 0, under: 0 }, draw: c => c.fillRect(-.013, -.016, .026, .032), glowDraw: c => { const g = c.createLinearGradient(0, .016, 0, -.016); g.addColorStop(0, '#999'); g.addColorStop(1, '#fff'); c.fillStyle = g; c.fillRect(-.013, -.016, .026, .032); }, glow: 1.7, glowCol: '#ffc270' }));
  const seam = lay(S, { w: DW * 1.02, h: DH * 1.05, y: G + DH / 2, z: DZ - .008, col: '#20140a', trans: .05, shadow: false, recv: false, ppm: 3000, finish: { rim: 0, under: 0 }, draw: c => c.fillRect(-DW / 2, -DH / 2, DW, DH), glowDraw: c => { c.fillStyle = '#fff'; c.fillRect(-DW / 2, -DH / 2, DW, DH); }, glow: 2.6, glowCol: '#ffc270', glowRes: .3 });
  const WT = G + .168;
  const wall = lay(S, { w: .34, h: .26, y: G + .09, z: DZ, col: DPAL.wall[0], trans: .22, ppm: 6200, finish: { rim: .5, rimPx: 5, under: .4, underPx: 5 }, draw: x => {
    x.translate(0, -(G + .09)); x.fillRect(-.115, G - .03, .23, WT - G + .03); x.fillRect(-.119, WT, .238, .006);
    x.fillRect(-.17, G - .03, .06, .115); x.fillRect(.11, G - .03, .06, .135);
    { const R = mulberry(15); x.lineWidth = .0005; x.strokeStyle = '#7c7c7c'; for (let i = 0; i < 34; i++) { const a = (R() - .5) * .22, b = G + R() * .16; if (Math.abs(a) < DW * .72 && b < G + DH + .01) continue; x.beginPath(); x.moveTo(a, b); x.lineTo(a + .004 + R() * .008, b + (R() - .5) * .001); x.stroke(); } }
    cut(x, () => { arch(x, DW, DH); x.fill(); for (const [wx, wy] of WN) x.fillRect(wx - .0095, wy - .0125, .019, .025); });
  } });
  const frame = lay(S, { w: DW + .03, h: DH + .03, y: G + DH / 2 + .004, z: DZ + .0025, col: DPAL.roof[0], trans: .06, ppm: 6500, finish: { rim: .6, rimPx: 5 }, draw: x => { x.translate(0, -(G + DH / 2 + .004)); arch(x, DW + .015, DH + .0075); x.fill(); cut(x, () => { arch(x, DW, DH); x.fill(); }); } });
  const leaf = s => lay(S, { w: DW / 2 + .002, h: DH + .004, x: s * DW / 4, y: G + DH / 2, ax: s * (DW / 4), z: DZ - .003, col: DPAL.leaf[0], trans: .05, ppm: 8000, finish: { rim: .55, rimPx: 4, under: .4 }, draw: x => {
    x.translate(-s * DW / 4, -(G + DH / 2)); x.save(); arch(x, DW - .0014, DH - .0011); x.clip(); x.fillRect(s > 0 ? .0006 : -DW / 2, G + .003, DW / 2 - .0006, DH); x.restore();
    { x.strokeStyle = '#4c4c4c'; x.lineWidth = .0007; for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(s * DW / 8 * i, G + .004); x.lineTo(s * DW / 8 * i, G + DH - .008 - i * .002); x.stroke(); } x.beginPath(); x.arc(s * .0052, G + .042, .0024, 0, TAU); x.lineWidth = .0009; x.strokeStyle = '#dcdcdc'; x.stroke(); }
  } });
  const L = leaf(-1), Rr = leaf(1);
  const g1 = ground(S, -.095, DPAL.g1[0], G + .0008, .0008, .2, 1, .06, { rim: .5 }), g2 = ground(S, -.045, DPAL.g2[0], G - .014, .002, .22, 2.4, .04, { rim: .35 }), g3 = ground(S, -.02, DPAL.g3[0], G - .034, .003, .2, .5, .02, { rim: .2 });
  const sp = spill(.15, .036, '#ffdc98'); sp.position.set(0, G - .0165, -.044); S.add(sp);
  const halo = glow(.24, .26, '#ffdf9f', 1.8); halo.position.set(0, G + .05, DZ + .004); S.add(halo);
  return { panes, L, R: Rr, back, wall, far,
    tone(c) { tint(wall, mixc(...DPAL.wall, c)); tint(frame, mixc(...DPAL.roof, c)); tint(L, mixc(...DPAL.leaf, c)); tint(Rr, mixc(...DPAL.leaf, c)); tint(g1, mixc(...DPAL.g1, c)); tint(g2, mixc(...DPAL.g2, c)); tint(g3, mixc(...DPAL.g3, c)); tint(far, mixc('#3a4c84', '#a88458', c)); },
    win(a, b = a) { panes[0].material.userData.u.uGlowLit.value = a; panes[1].material.userData.u.uGlowLit.value = b; }, seam(k) { seam.material.userData.u.uGlowLit.value = k; },
    leaves(k) { L.rotation.y = k * 1.28; Rr.rotation.y = -k * 1.28; },
    inside(k) { seam.visible = k <= .01; back.material.color.setScalar(.92 * k); back.visible = floorIn.visible = k > .01; for (const m of rooms) { tint(m, m.userData.c, k); m.visible = k > .01; } tint(floorIn, '#c99a5c', k); halo.userData.set(.3 * k); sp.userData.set(.62 * k); } };
}

// P3 the inn: the closed door, light under it and in the windows, José's hand raised. Silence 1: the windows go dark, one and then the other; the light under the door dies.
export function P3(E) {
  const { H } = E, end = E.T0 + E.dur, S = stage({ light: [0, .0, -.12], lightR: .12, lightCol: '#ffc678', key: 1.1, keyCol: '#c8d4ff', amb: .34, ambCol: '#5a6aa8', floor: .2 });
  const D = door(S); D.inside(0); D.leaves(0); D.tone(0);
  const J = person(S, { h: .076, z: -.085 }), M = person(S, { h: .069, z: -.089, pose: 'veiled' }), C = witness(S, .0021, -.07);
  return { S, update(t) {
    const cz = lerp(.49, .54, eio(seg(t, E.T0, end))), d = cz + .085, cy = camY(G, d, .36); aim(S.cam, [-.008, cy, cz, -.008, cy, -.1], t);
    const a = 1 - ss(seg(t, H.apaga, H.apaga + .12)), b = 1 - ss(seg(t, H.apaga + .16, H.apaga + .28)), c = 1 - ss(seg(t, H.apaga + .3, H.apaga + .48));
    D.win(a, b); D.seam(c); setL(S, 0, .0, .12, .25 + .75 * (a + b + c) / 3);
    const hand = lerp(1.75, .25, ss(seg(t, H.l04 + .9, H.sil1 + .15))), kn = t < H.l04 + .5 ? .12 * Math.max(0, Math.sin(t * 16)) : 0;
    J.set({ x: -.035, y: G - .001, a: hand + kn }); M.set({ x: -.06, y: G - .001, a: .3 + bob(t, .8, .03), rot: -.02 });
    C.set({ x: .044, y: G - .006, look: lerp(-.85, -.5, seg(t, H.sil1, end)), tuck: .1, blink: blinkAt(t, .3), k: lerp(.75, 1.05, c) });
    this._f = fsOf(S, -.09);
  }, post() { return { focus: this._f, aper: 6, maxCoc: 4, bloom: blo(.42, .95) }; }, grade() { return { vig: .55 }; } };
}

// —— the shelter: a poor lean-to of poles and thatch against the hill, open to the night ——
export const SH = { maria: -.015, manger: .015, jose: .046, z: -.085 };
export const SPAL = { hill: ['#16204a', '#b58a54'], hill2: ['#0f1638', '#8a6540'], back: ['#1c2450', '#786c62'], roof: ['#0c1128', '#33281e'], f0: ['#101734', '#564638'], f1: ['#070a18', '#2a1c10'], f2: ['#020309', '#0a0604'] };
export function shelter(S, o = {}) {
  const sky = nightSky(S, { seed: 21, stars: 420, ...(o.sky || {}) });
  const h1 = ground(S, -.4, SPAL.hill[0], .03, .05, .5, 2.4, .4, { rim: .4 }), h2 = ground(S, -.3, SPAL.hill2[0], -.02, .03, .36, .6, .25, { rim: .4 });
  const rl = x => G + .1 - .16 * x;   // the slanting roof line
  const back = lay(S, { w: .19, h: .16, y: G + .06, z: -.135, col: SPAL.back[0], trans: .55, ppm: 5000, finish: { rim: .3, under: .3 }, draw: x => {
    x.translate(0, -(G + .06)); x.beginPath(); x.moveTo(-.076, G - .015); x.lineTo(-.076, rl(-.076)); x.lineTo(.076, rl(.076)); x.lineTo(.076, G - .015); x.closePath(); x.fill();
    cut(x, () => { const R = mulberry(3); x.lineWidth = .0009; for (let u = -.066; u < .076; u += .0098) { x.beginPath(); x.moveTo(u + (R() - .5) * .002, G - .015); x.lineTo(u + (R() - .5) * .003, rl(u) - .006); x.stroke(); } });
  } });
  const roof = lay(S, { w: .23, h: .19, y: G + .06, z: -.062, col: SPAL.roof[0], trans: .08, ppm: 5000, finish: { rim: .6, rimPx: 5 }, draw: x => {
    x.translate(0, -(G + .06)); x.beginPath(); x.moveTo(-.093, rl(-.093) + .002); x.lineTo(-.09, rl(-.09) + .013); x.lineTo(.09, rl(.09) + .013); x.lineTo(.093, rl(.093) + .001);
    const R = mulberry(8); for (let u = .093; u > -.093; u -= .0016) x.lineTo(u, rl(u) - .001 - R() * .0055); x.closePath(); x.fill();
    for (const px of [-.0735, .0735]) { x.beginPath(); x.moveTo(px - .0017, G - .012); x.lineTo(px - .0013, rl(px) + .004); x.lineTo(px + .0014, rl(px) + .004); x.lineTo(px + .0017, G - .012); x.closePath(); x.fill(); }
    x.lineWidth = .0022; x.lineCap = 'round'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * .0735, rl(s * .0735) - .02); x.lineTo(s * .057, rl(s * .057)); x.stroke(); }
  } });
  const hay = (z, col, top, tr, n, l, w = .8) => lay(S, { w, h: .3, y: top - .14, z, col, trans: tr, ppm: Math.min(4000, 3400 / w), finish: { rim: .45 }, draw: x => {
    x.translate(0, -(top - .14)); waveFill(x, { x0: -w / 2, x1: w / 2, base: top, amp: .001, len: .11, ph: z * 90, peak: 1 }); const R = mulberry(Math.round(-z * 900) + 2); x.lineWidth = .00045;
    for (let i = 0; i < n; i++) { const a = (R() - .5) * Math.min(w, .4), q = l * (.4 + R() * .6), an = (R() - .5) * 1.7; x.beginPath(); x.moveTo(a, top - .0005); x.lineTo(a + Math.sin(an) * q, top + Math.cos(an) * q); x.stroke(); } } });
  const f0 = hay(-.1, SPAL.f0[0], G + .001, .12, 240, .005), f1 = hay(-.05, SPAL.f1[0], G - .0115, .05, 200, .006), f2 = hay(-.02, SPAL.f2[0], G - .032, .02, 100, .006);
  const M = person(S, { h: .074, z: SH.z - .003, pose: 'kveil', two: true, col: o.col || '#05060e', rim: .8 }), J = person(S, { h: .084, z: SH.z - .008, col: o.col || '#05060e', rim: .8 }); staff(S, J, .084);
  const P = pesebre(S.U, { w: .036, z: SH.z, col: '#120d12', glow: .75 }); S.scene.add(P.g);
  const g1 = glow(.17, .17, '#ffcf86', 2.2), g2 = glow(.06, .05, '#fff0c8', 2); g1.position.set(SH.manger, G + .022, SH.z - .012); g2.position.set(SH.manger, G + .022, SH.z + .002); S.add(g1, g2);
  return { sky, M, J, P, roof, back,
    tone(c) { for (const [m, k] of [[h1, 'hill'], [h2, 'hill2'], [back, 'back'], [roof, 'roof'], [f0, 'f0'], [f1, 'f1'], [f2, 'f2']]) tint(m, mixc(...SPAL[k], c)); },
    light(k, t = 0) { const f = k * (.96 + .04 * vnoise(t * 5)); g1.userData.set(.62 * f); g2.userData.set(.75 * f); P.set({ x: SH.manger, y: G, k: .03 + .97 * k, nk: 1.5 * k }); setL(S, SH.manger, G + .025, .03 + .07 * k, 1.9 * f, '#ffd08a'); },
  };
}

// P4 after the inn, the dark. A shelter hardly seen under the stars; at «nace Jesús» one small light comes on, low, and the paper around it wakes.
export function P4(E) {
  const { H } = E, end = E.T0 + E.dur, S = stage({ light: [0, 0, -.1], lightR: .05, lightCol: '#ffd08a', key: .34, keyCol: '#a8b8f0', amb: .3, ambCol: '#4a5a98', floor: .015 });
  const N = shelter(S); N.J.set({ x: SH.jose, y: G, a: .5, f: -1 }); N.P.nino.position.y = N.P.top;
  ground(S, .06, '#04060f', G - .021, .012, .3, 4.0, .02, { rim: .35, w: .9 });
  const C = witness(S, .0021, .075, .6);
  return { S, update(t) {
    const k = ss(seg(t, H.luz, H.luz + 1.0)), cz = lerp(.76, .66, eio(seg(t, E.T0 - .2, end + .4))), cy = camY(G, cz + .085, .41); aim(S.cam, [0, cy, cz, 0, cy, -.08], t, { hand: .0004 });
    N.light(k, t); S.amb.intensity = lerp(.3, .36, k); N.M.set({ x: SH.maria, y: G, a: .95 + bob(t, .8, .02) });
    const dC = cz - .075; C.set({ x: -.043 * (dC / .5), y: cy - .4617 * dC * .145, look: .85, up: .2, blink: blinkAt(t, 2.2), k: lerp(.55, 1, k) });
    this._f = fsOf(S, SH.z);
  }, post() { return { focus: this._f, aper: 5, maxCoc: 3, bloom: blo(.5, .9) }; }, grade() { return { vig: .5 }; } };
}

// P5 close, by the manger's own light: strips of linen close round the bundle one after another (paper), then Mary lays him in the straw
export function P5(E) {
  const { H } = E, end = E.T0 + E.dur, S = stage({ light: [0, 0, -.1], lightR: .1, lightCol: '#ffd08a', key: .7, keyCol: '#ffe2b8', amb: .3, ambCol: '#6a70a8', floor: .05 });
  const N = shelter(S); N.tone(.3); const Lb = .036 * .55, nz = N.P.nino;
  const wraps = [-.3, -.02, .24].map((c, i) => { const m = mk(S.U, { w: Lb * .34, h: Lb * .36, x: c * Lb - .08 * Lb, y: 0, z: .0003 + i * .0001, col: '#fff4dc', trans: .6, shadow: false, recv: false, ppm: 14000, finish: { rim: .5, under: .5, rimPx: 3 }, draw: x => { const r = .147 * Lb; x.beginPath(); x.moveTo(-.12 * Lb, -r); x.lineTo(.02 * Lb, -r); x.lineTo(.12 * Lb, r); x.lineTo(-.02 * Lb, r); x.closePath(); x.fill(); } }); nz.add(m); return m; });
  const C = witness(S, .0018, -.07, .5);
  return { S, update(t) {
    const q = eio(seg(t, H.acuesta - .15, H.acuesta + .85)), cz = lerp(.385, .425, eio(seg(t, E.T0, end))), d = cz + .085, cx = lerp(-.001, .001, q), cy = camY(G, d, .37);
    aim(S.cam, [cx, cy, cz, cx, cy, -.08], t, { hand: .0004 }); N.light(.95, t);
    const a = lerp(1.42, .92, q), hx = SH.maria + .074 * (.03 + .37 * Math.sin(a)), hy = G + .074 * (.57 - .37 * Math.cos(a));
    N.M.set({ x: SH.maria, y: G, a: a + bob(t, 1.1, .012), rot: -.03 * q }); N.J.set({ x: .043, y: G, a: .35 + bob(t, .7, .02), f: -1 });
    nz.position.x = lerp(hx + .003 - SH.manger, 0, q); nz.position.y = lerp(hy - G + .0035, N.P.top, q); nz.rotation.z = lerp(.2, 0, q);
    wraps.forEach((m, i) => { const w = eo(seg(t, H.l06 + .15 + i * .32, H.l06 + .6 + i * .32)); m.visible = w > .01; m.scale.set(1, Math.max(.01, w), 1); m.position.y = (1 - w) * .147 * Lb; });
    C.set({ x: -.044, y: G - .006, look: .85, blink: blinkAt(t, .9), k: .8 }); this._f = fsOf(S, SH.z);
  }, post() { return { focus: this._f, aper: 6, maxCoc: 5, bloom: blo(.36, 1.0) }; }, grade() { return { vig: .5, sat: 1.03 }; } };
}

// —— the shepherds' field, blue and wide; Bethlehem a few lights on the far hill ——
const FPAL = [['#33457f', '#e8c98c'], ['#22315f', '#c39c62'], ['#152046', '#86663f'], ['#1a2654', '#4c3823'], ['#070a18', '#1c130b'], ['#020309', '#080503']];
function field(S, o = {}) {
  const sky = nightSky(S, { seed: 31, stars: 420, stops: [[0, '#060b26'], [.36, '#122052'], [.53, '#2f4688'], [.585, '#5a74b4'], [.64, '#26376a'], [1, '#0a1026']] });
  const hs = [ground(S, -.44, FPAL[0][0], .012, .04, .5, .6, .4, { rim: .4 }), ground(S, -.34, FPAL[1][0], -.018, .028, .38, 2.6, .25, { rim: .4 }), ground(S, -.22, FPAL[2][0], -.045, .014, .3, 1.2, .12)];
  const Q = mulberry(4), bel = lights(S, [...Array(13).keys()].map(i => ({ a: [-.125 + i * .0075 + Q() * .004, .046 + Q() * .012 - Math.abs(i - 6) * .0012, -.43], s: .7 + Q() * .6 })), { size: .008, core: 1.2, halo: .4 });
  const sheep = (o.sheep || [[-.062, -.21, 1, 2], [-.02, -.205, -1, 1], [.05, -.21, 1, 4], [.088, -.2, -1, 5]]).map(([x, z, f, s], i) => { const q = oveja(S.U, { h: .027, z, col: '#8e9cc8', trans: .2, rim: .7, seed: s }); S.scene.add(q.g); return { q, x, z, f, i }; });
  hs.push(ground(S, -.19, FPAL[3][0], G + .004, .005, .26, 3.4, .08), ground(S, -.055, FPAL[4][0], G - .011, .003, .24, 1.6, .04, { rim: .4 }), ground(S, -.02, FPAL[5][0], G - .033, .004, .22, .4, .02, { rim: .2 }));
  return { sky, hs, bel, sheep,
    flock(t, c = 0) { for (const s of sheep) { s.q.set({ x: s.x + bob(t, .3, .002, s.i), y: G + .012 + (s.i % 2) * .004, f: s.f, rot: bob(t, .7, .012, s.i * 2) }); tint(s.q.m, mixc('#8e9cc8', '#fff0cf', c)); } },
    tone(c) { hs.forEach((m, i) => tint(m, mixc(...FPAL[i], c * [.75, .85, 1, 1, 1, 1][i]))); sky.material.color.set('#ffffff').lerp(col3('#ffd9a0'), c * .8).multiplyScalar(1 + .5 * c); } };
}
// P6 the field: drifting with the flock; then, at once, the glory: rings of light close round the shepherds (l08)
export function P6(E) {
  const { H } = E, end = E.T0 + E.dur, S = stage({ light: [0, 0, -.1], lightR: .4, lightCol: '#a8c0ff', key: 1.0, keyCol: '#c8d8ff', amb: .4, ambCol: '#6078c0', floor: .4 });
  const F = field(S), A = person(S, { h: .072, z: -.1, pose: 'sit' }), B = person(S, { h: .08, z: -.104 }), D = person(S, { h: .07, z: -.098, pose: 'sit' }); staff(S, B, .08);
  const ringMat = w => lightMat('#ffe6ae', `float r = length((vUv - .5) * 2.); a = exp(-(r - rad) * (r - rad) / ${w}) * (1. - smoothstep(.9, 1., r));`, { rad: { value: .9 } });
  const rings = [0, 1, 2].map(i => { const m = lightMesh(.34, .34, ringMat('.0075')); m.position.set(.006, G + .042, -.15 - i * .004); S.add(m); return m; });
  const floorRing = lightMesh(.26, .26, ringMat('.006')); floorRing.rotation.x = -1.33; floorRing.position.set(.006, G + .001, -.1); S.add(floorRing);
  const dome = glow(.26, .32, '#ffdf9c', 1.7); dome.position.set(-.002, G + .055, -.12); S.add(dome); const C = witness(S, .002, -.07);
  return { S, update(t) {
    const u = seg(t, E.T0, end), k = ss(seg(t, H.gloria, H.gloria + .7)), cx = lerp(-.006, .004, eo(seg(t, E.T0, H.l08 + .4))), cz = lerp(.5, .55, u), cy = camY(G, cz + .1, .36); aim(S.cam, [cx, cy, cz, cx, cy, -.1], t);
    F.flock(t, k); F.tone(k * .75); F.bel.set(t, 1 - k * .5); setL(S, 0, .0, lerp(.4, .22, k), lerp(1, 1.5, k)); S.U.uLightCol.value.set('#a8c0ff').lerp(col3('#ffe2a8'), k); S.key.color.set('#c8d8ff').lerp(col3('#ffe6b8'), k); S.key.intensity = lerp(1, 1.5, k); S.amb.color.set('#6078c0').lerp(col3('#b89870'), k);
    rings.forEach((m, i) => { const q = eo(seg(t, H.gloria + i * .24, H.gloria + 1.2 + i * .24)); m.userData.set(ss(seg(t, H.gloria + i * .24, H.gloria + .4 + i * .24)) * (.5 - i * .1) * (.94 + .06 * Math.sin(t * 1.8 + i)), { rad: lerp(.12, .36 + i * .17, q) }); });
    floorRing.userData.set(.6 * k, { rad: lerp(.66, .4, eo(seg(t, H.gloria, H.gloria + 1.1))) }); dome.userData.set(.4 * k);
    const st = ss(seg(t, H.gloria + .1, H.gloria + .5)); A.set({ x: -.026, y: G - .001, a: lerp(.7, 1.5, st) }); B.set({ x: .008, y: G - .001, a: lerp(.5, 1.9, st), f: -1 }); D.set({ x: .039, y: G - .001, a: lerp(.6, 1.6, st), f: -1 });
    C.set({ x: -.05, y: G - .0065, look: .8, up: st, tuck: .25, blink: blinkAt(t, .2) * lerp(1, .8, st), k: lerp(1, .7, k) }); this._k = k; this._f = fsOf(S, -.1);
  }, post() { return { focus: this._f, aper: 6, maxCoc: 4, bloom: blo(.38, 1.0) }; }, grade() { return { vig: .42 }; } };
}

// P7 the angel: only a still column of light. The shepherds kneel; at «Salvador» one light answers on the far hill of Bethlehem. Silence 2: the column rises and is gone; all look up.
export function P7(E) {
  const { H } = E, end = E.T0 + E.dur, S = stage({ light: [.02, .02, -.12], lightR: .16, lightCol: '#ffecc0', key: .8, keyCol: '#ffe8c0', amb: .28, ambCol: '#7078b0', floor: .12 });
  const F = field(S, { sheep: [[-.075, -.21, 1, 2], [-.045, -.205, 1, 1], [.078, -.2, -1, 5]] }), A = person(S, { h: .078, z: -.09, pose: 'kneel' }), B = person(S, { h: .076, z: -.097, pose: 'kneel' });
  const X = .026, col = column(.12, .34); col.position.set(X, G + .175, -.105); S.add(col); const halo = glow(.36, .4, '#ffe2a4', 1.6); halo.position.set(X, G + .09, -.13); S.add(halo); const pool = glow(.13, .022, '#ffe8b8', 1.6); pool.position.set(X, G + .002, -.054); S.add(pool);
  const one = lights(S, [{ a: [-.083, .0495, -.42] }], { size: .024, core: 2, halo: .7 }), C = witness(S, .002, -.075);
  return { S, update(t) {
    const go = ss(seg(t, H.sil2 + .1, H.sil2 + .85)), k = 1 - go, near = eio(seg(t, H.l10 - .3, H.l10 + .7)), up = eio(seg(t, H.sil2 + .1, end + .3)), cz = lerp(.55, .485, near), cy = camY(G, cz + .09, .36); aim(S.cam, [.002, cy, cz, .002, cy + up * .03, -.09], t, { hand: .0003 });
    const br = .93 + .07 * Math.sin(t * 1.7); col.userData.set(.95 * br * (1 - go * .55), { reach: go * 1.1 }); halo.userData.set(.34 * k * br); pool.userData.set(.5 * k); F.flock(t, k); F.tone(.5 * k); setL(S, X, .02, .2, .35 + 1.25 * k); S.key.intensity = .5 + .6 * k; F.bel.set(t, 1);
    one.set(t, ss(seg(t, H.salvador - .1, H.salvador + .35)));
    const c = ss(seg(t, E.T0 + .2, E.T0 + 1.1)); A.set({ x: -.012, y: G - .001, a: lerp(1.9, .7, c), rot: -.04 + .1 * go }); B.set({ x: -.04, y: G - .001, a: lerp(1.6, .6, c), rot: -.05 + .1 * go });
    C.set({ x: .051, y: G - .006, look: lerp(-.8, -.3, up), up, tuck: .2, blink: blinkAt(t, 1.4), k: lerp(1, .7, k) }); this._k = k; this._f = fsOf(S, -.09);
  }, post() { return { focus: this._f, aper: 6, maxCoc: 4, bloom: blo(.42, .95) }; }, grade() { return { vig: .5 }; } };
}

// P8 THE CLIMAX. The night itself is made of sheets: five skies of paper part from the horizon up, one behind another, each warmer, and out of the last one come the lights, a multitude.
const SKY5 = [['#22327a', '#2c2c60'], ['#2c3478', '#4c3c68'], ['#3c3c74', '#74546a'], ['#544c76', '#a0785c'], ['#6a5a78', '#cda364']];
export function paperSky(S) {
  const Zs = [-.14, -.175, -.21, -.245, -.28], piv = G - .02;
  const gold = S.add(skyPanel({ w: 1.2, h: 1.2, y: .1, z: -.36, stops: [[0, '#f6d38e'], [.4, '#ffe7b4'], [.62, '#f6cf88'], [1, '#d8a058']] }));
  const leaves = Zs.map((z, i) => [-1, 1].map(s => {
    const R = mulberry(50 + i * 7 + (s > 0 ? 3 : 0)), bumps = []; for (let y = -.06; y < .62; y += .026 + R() * .02) bumps.push([y, .012 + R() * .013]);
    const stars = [...Array(60).keys()].map(() => [R() * .24, R() * .4, .0004 + R() * R() * .0009]);
    const w = .46, h = .78, m = lay(S, { w, h, x: s * w / 2 - s * .012, y: piv + .27, z: z + (s > 0 ? .001 : 0), ax: -s * w / 2 + s * .012, ay: -.27, col: SKY5[i][0], trans: .5, ppm: 2300, finish: { rim: .5, rimPx: 4, under: .35, underPx: 4 }, draw: x => {
      x.translate(-s * w / 2 + s * .012, -.27); const wav = y => .01 * Math.sin(y * 14 + i * 1.3);
      x.beginPath(); x.moveTo(s * .4, -.12); x.lineTo(wav(-.12) - s * .004, -.12); for (let y = -.12; y < .66; y += .01) x.lineTo(wav(y) - s * .004, y); x.lineTo(s * .45, .66); x.lineTo(s * .45, -.12); x.closePath(); x.fill();
      for (const [y, r] of bumps) { x.beginPath(); x.arc(wav(y) + s * (r * .45), y, r, 0, TAU); x.fill(); }
      }, glowDraw: i ? undefined : x => { x.translate(-s * w / 2 + s * .012, -.27); x.fillStyle = '#fff'; for (const [a, b, r] of stars) { x.beginPath(); x.arc(s * (.02 + a), .06 + b, r * 1.3, 0, TAU); x.fill(); } }, glow: 1.5, glowCol: '#dfe6ff', glowRes: 1 }); return m; }));
  return { gold, leaves,
    // open: function i → 0..1; wash 0..1 = warmth
    set(open, wash) { leaves.forEach((p, i) => { const k = open(i), a = [.62, .5, .385, .275, .17][i] * k; p[0].rotation.z = a; p[1].rotation.z = -a; p[0].position.x = -.012 * 0 - .012 * k; p[1].position.x = .012 * k; p.forEach(m => tint(m, mixc(...SKY5[i], wash), 1 + .15 * wash)); if (!i) p.forEach(m => { m.material.userData.u.uGlowLit.value = 1 - wash; }); }); } };
}
export const swarm = (n = 460, seed = 9) => { const R = mulberry(seed), out = []; for (let i = 0; i < n; i++) { const a = (R() - .5) * 2.1, r = .07 + Math.pow(R(), .75) * .25, z = lerp(-.3, .08, Math.pow(R(), 1.5)); out.push({ a: [(R() - .5) * .02, G + .06 + R() * .16, -.33], b: [Math.sin(a) * r * 1.05, G + .045 + Math.cos(a) * r, z], d: R() * .5, s: .55 + R() * R() * 1.5 }); } return out; };
export function P8(E) {
  const { H } = E, end = E.T0 + E.dur, S = stage({ light: [0, .06, -.2], lightR: .2, lightCol: '#ffe6b0', key: .9, keyCol: '#c8d4ff', amb: .36, ambCol: '#6070b0', floor: .3 });
  const K = paperSky(S), Sw = lights(S, swarm(), { size: .0125, core: 2.2, halo: .75 });
  const g0 = ground(S, -.11, FPAL[3][0], G + .002, .006, .3, 3.4, .08), g1 = ground(S, -.055, FPAL[4][0], G - .011, .003, .24, 1.6, .04), g2 = ground(S, -.02, FPAL[5][0], G - .033, .004, .22, .4, .02, { rim: .2 });
  const P = [[-.018, 'kneel', 1, .06], [.012, 'stand', 1, .066], [.044, 'kneel', -1, .06]].map(([x, pose, f, h], i) => ({ p: person(S, { h, z: -.09 - i * .002, pose }), x, f, i })), C = witness(S, .002, -.065), bg = glow(.5, .6, '#ffe0a0', 1.6); bg.position.set(0, G + .1, -.13); S.add(bg);
  return { S, update(t) {
    const o = i => eio(seg(t, H.cielo + i * .24, H.cielo + 1.0 + i * .24)), wash = ss(seg(t, H.cielo + .1, H.cielo + 1.7)), out = seg(t, H.cielo + .12, H.cielo + 2.5);
    const cz = lerp(.48, .55, eio(seg(t, H.cielo, end))), cy = camY(G, cz + .09, .35); aim(S.cam, [0, cy, cz, 0, cy + lerp(.03, .006, ss(seg(t, E.T0, H.cielo + 1))), -.1], t, { hand: .0004 });
    K.set(o, wash); Sw.set(t, 1.05, out); bg.userData.set(.14 * wash); setL(S, 0, .06, lerp(.2, .34, wash), lerp(.6, 1.35, wash)); S.key.color.set('#c8d4ff').lerp(col3('#ffe6b8'), wash); S.key.intensity = lerp(.9, 1.3, wash); S.amb.color.set('#6070b0').lerp(col3('#b89c78'), wash);
    [g0, g1, g2].forEach((m, i) => tint(m, mixc(...FPAL[3 + i], wash))); P.forEach(({ p, x, f, i }) => p.set({ x, y: G - .001, f, a: lerp(.6, 2.45 - i * .12, ss(seg(t, H.cielo + .4 + i * .12, H.cielo + 1.3 + i * .12))) }));
    C.set({ x: -.05, y: G - .006, look: lerp(.2, .5, wash), up: 1, tuck: .15, blink: blinkAt(t, .4), k: lerp(1, .65, wash) }); this._f = fsOf(S, -.09); this._w = wash;
  }, post() { return { focus: this._f, aper: 5, maxCoc: 4, bloom: blo(lerp(.36, .44, this._w), 1.0) }; }, grade() { return { vig: lerp(.5, .32, this._w), sat: 1.05 }; } };
}

// P9 they run: the fastest shot, legs of paper, cloaks forward, the lit town ahead; the last lights still in the sky
export function P9(E) {
  const S = stage({ light: [.1, .05, -.2], lightR: .3, lightCol: '#ffdca0', key: 1.1, keyCol: '#f0dcd0', amb: .36, ambCol: '#8078a8', floor: .35 });
  nightSky(S, { w: 2.4, seed: 14, stops: [[0, '#241d48'], [.36, '#4a3a68'], [.52, '#a8788a'], [.58, '#f0c48a'], [.64, '#a87a78'], [1, '#0e0a1c']] });
  houses(S, { z: -.4, col: '#6e5a86', seed: 44, hill: x => .015 + .06 * Math.exp(-((x - .16) ** 2) / .012), hmin: .012, hmax: .03, n: .5, x0: -.4, x1: .5, yb: -.05, trans: .4, glow: 2 });
  const Sw = lights(S, swarm(90, 3).map(p => ({ a: [p.b[0], p.b[1] + .05, -.36], s: p.s })), { size: .008, core: 1.3, halo: .45 });
  ground(S, -.24, '#473a66', -.036, .016, .22, 1, .15, { w: 1.4 }); ground(S, -.13, '#241c3a', G + .001, .003, .16, 2, .06, { w: 1.4 });
  const P = [0, 1, 2].map(i => { const h = .071 - i * .002, z = -.09 - i * .003; return ['runA', 'runB'].map(pose => person(S, { h, z, pose })); }), C = witness(S, .0021, -.068);
  ground(S, -.045, '#0e0a18', G - .014, .003, .1, 3, .04, { w: 1.4 }); ground(S, -.02, '#040308', G - .034, .006, .08, .4, .02, { w: 1.4, rim: .2 });
  return { S, update(t) {
    const u = t - E.T0, cx = u * .11, cz = .5, cy = camY(G, cz + .09, .36); aim(S.cam, [cx, cy, cz, cx, cy, -.09], t, { hand: .0014, handF: 2 }); setL(S, cx + .05, .05, .3, 1); Sw.m.position.x = cx * .8; Sw.set(t, .8);
    P.forEach((v, i) => { const ph = t * 6.5 + i * .37, on = Math.floor(ph) % 2; v.forEach((p, j) => { p.g.visible = j === on; p.set({ x: cx + .03 - i * .027, y: G + Math.abs(Math.sin(ph * Math.PI)) * .003, rot: -.1, a: .9 + Math.sin(ph * Math.PI) * .7 }); }); });
    const w = t * 17; C.set({ x: cx - .054, y: G - .005 + Math.abs(Math.sin(w)) * .002, walk: w, stride: .7, aL: .4 + .3 * Math.sin(w), aR: .4 - .3 * Math.sin(w), look: .9, rot: -.05, k: 1 }); this._f = fsOf(S, -.09);
  }, post() { return { focus: this._f, aper: 6, maxCoc: 5, bloom: blo(.38, 1.0) }; }, grade() { return { vig: .42 }; } };
}

// P10 they find him: the shelter in gold, everything at rest. The shepherds kneel on the right, Clawd is still on the left, farther than anyone.
export function P10(E) {
  const { H } = E, end = E.T0 + E.dur + .6, S = stage({ light: [0, 0, -.1], lightR: .2, lightCol: '#ffd89a', key: 1.0, keyCol: '#ffe2b8', amb: .3, ambCol: '#a08c88', floor: .12 });
  const N = shelter(S, { sky: { stops: [[0, '#2a2450'], [.4, '#5a4870'], [.56, '#d8a878'], [.62, '#f0c890'], [1, '#2a1c18']] } }); N.tone(.72); N.P.nino.position.y = N.P.top;
  const A = person(S, { h: .07, z: -.074, pose: 'kneel', rim: .85 }), B = person(S, { h: .076, z: -.079, rim: .85 }); staff(S, B, .076, -.2); const C = witness(S, .0018, -.066, .4);
  return { S, update(t) {
    const cz = lerp(.46, .53, eo(seg(t, E.T0, end))), cx = .002, cy = camY(G, cz + .085, .36); aim(S.cam, [cx, cy, cz, cx, cy, -.08], t, { hand: .0003 }); N.light(1.05, t); S.U.uLightR.value = .19;
    N.M.set({ x: SH.maria - .004, y: G, a: .8 + bob(t, .8, .02) }); N.J.set({ x: -.036, y: G, a: .3, f: 1 }); const k = eo(seg(t, E.T0 - .1, E.T0 + .6));
    A.set({ x: .041, y: G - .003, a: lerp(1.6, .75, k), f: -1 }); B.set({ x: lerp(.072, .06, k), y: G - .002, a: lerp(.9, .5, k), f: -1 });
    C.set({ x: -.053, y: G - .007, look: .85, tuck: .2, blink: blinkAt(t, 1.1), k: .85 }); this._f = fsOf(S, SH.z);
  }, post() { return { focus: this._f, aper: 6, maxCoc: 4, bloom: blo(.36, 1.02) }; }, grade() { return { vig: .42, sat: 1.05 }; } };
}

// the gold house: a small manger of light deep inside the open door
function homeLight(S) { const P = pesebre(S.U, { w: .025, z: -.158, col: '#2a180c', glow: 1 }); S.scene.add(P.g); P.set({ x: 0, y: G + .0145, k: 1, nk: 1.6 }); const g = glow(.07, .07, '#fff2cc', 2); g.position.set(0, G + .027, -.157); S.add(g); return { P, set(k) { P.g.visible = k > .02; g.userData.set(.3 * k); } }; }
// P11 the echo of P3: same frame, same closed door, nobody waiting. On «puede haberlo en tu casa» the two leaves turn and the light comes out.
export function P11(E) {
  const { H } = E, end = E.T0 + E.dur, S = stage({ light: [0, -.01, -.12], lightR: .14, lightCol: '#ffd89a', key: 1.1, keyCol: '#c8d4ff', amb: .34, ambCol: '#5a6aa8', floor: .16 });
  const D = door(S), I = homeLight(S), C = witness(S, .0021, -.07);
  return { S, update(t) {
    const cz = lerp(.54, .48, eio(seg(t, E.T0, end))), cx = lerp(-.008, 0, eio(seg(t, E.T0, end))), cy = camY(G, cz + .085, .36); aim(S.cam, [cx, cy, cz, cx, cy, -.1], t);
    const s = ss(seg(t, H.abre - .55, H.abre - .05)), k = eio(seg(t, H.abre, H.abre + 1.25)), c = ss(seg(t, H.abre + .1, H.abre + 1.5)); D.leaves(k); D.seam(s * (1 - ss(seg(t, H.abre, H.abre + .12)))); D.inside(s < .98 ? 0 : Math.max(.85, c)); D.tone(.85 * c); D.win(c, c); I.set(k);
    setL(S, 0, -.01, lerp(.14, .22, c), .25 + 1.2 * c); S.key.color.set('#c8d4ff').lerp(col3('#ffe0b0'), c); S.amb.color.set('#5a6aa8').lerp(col3('#a89078'), c);
    C.set({ x: .044, y: G - .006, look: -.85, tuck: .1, blink: blinkAt(t, .5), k: lerp(1.05, .8, c) }); this._f = fsOf(S, -.09);
  }, post() { return { focus: this._f, aper: 6, maxCoc: 4, bloom: blo(.38, 1.0) }; }, grade() { return { vig: .48 }; } };
}
// P12 the camera draws back: the open house, the town alight, a few of the lights still over the roof; Clawd beside the door, small and still, turns to us
export function P12(E) {
  const { H } = E, end = E.T0 + E.dur, S = stage({ light: [0, 0, -.12], lightR: .26, lightCol: '#ffd89a', key: 1.3, keyCol: '#ffe0b0', amb: .34, ambCol: '#a89078', floor: .3 });
  const D = door(S, { sky: { seed: 12, stars: 200, stops: [[0, '#2a2450'], [.36, '#5c4a78'], [.5, '#c09080'], [.58, '#f4cc90'], [1, '#2a1c18']] } }), I = homeLight(S), C = witness(S, .0027, -.03, .45); D.leaves(1); D.inside(1); D.tone(.85); D.win(1); D.seam(0); I.set(1);
  const Q = mulberry(6), Sw = lights(S, [...Array(130).keys()].map(() => { const x = (Q() - .5) * .42, y = .09 + Math.pow(Q(), .8) * .26; return { a: [x * .9, y - .05, -.3], b: [x, y, -.3], s: .5 + Q() * Q() * 1.3, d: Q() * .4 }; }), { size: .013, core: 1.9, halo: .6 });
  return { S, update(t) {
    const k = eio(seg(t, E.T0 - .2, end - .4)), cz = lerp(.5, .84, k), d = cz + .1, cx = lerp(.0, .008, k), cy = camY(G, d, .375); aim(S.cam, [cx, cy, cz, cx, cy, -.1], t, { hand: .0003 }); Sw.set(t, .95, seg(t, E.T0 - .6, end));
    C.set({ x: lerp(.042, .058, k), y: G - .0125, look: lerp(-.8, 0, ss(seg(t, H.l15 + .5, H.l15 + 1.0))), blink: blinkAt(t, 1.9), aL: .5 * ss(seg(t, H.l15 + .7, H.l15 + 1.2)), k: .9 }); this._f = fsOf(S, -.08);
  }, post() { return { focus: this._f, aper: 5, maxCoc: 4, bloom: blo(.36, 1.02) }; }, grade() { return { vig: .4, sat: 1.05 }; } };
}
