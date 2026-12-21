// The twelve shots of «Las medidas en la Biblia». Each: { S, update(t), post(), grade() }; t in film seconds.
// One idea: SCALE. Clawd stands about half a metre tall in every set; everything else is drawn to its real size next to him.
// (1 cubit ≈ 45 cm: ark 135 × 13.5 m, house 27 × 9 × 13.5 m, bed 4.05 × 1.8 m, image 27 × 2.7 m, ark of the covenant 1.12 × 0.67 m.)
import * as THREE from 'three';
import { skyPanel, moon, text, burst } from './paper.js';
import { stage, aim } from './stage.js';
import { mulberry, seg, ss, eio, eo, lerp, clamp, vnoise, TAU } from './lib.js';
import { mk, cut, tint, clawd, human, waveFill, ridgeFill, lantern, hullWall, floorPlane, templeFront, templeSide, arkFive, ironBed, goldImage, covenant, curtain, palm } from './actors.js';

const blo = (s = .34, th = 1.1) => ({ strength: s, radius: .6, threshold: th });
const lay = (S, o) => S.add(mk(S.U, o));
const col3 = c => new THREE.Color(c);
const mixHex = (a, b, k) => '#' + col3(a).lerp(col3(b), clamp(k)).getHexString();
const setL = (S, x, y, r, lit, c) => { S.U.uLight.value.x = x; S.U.uLight.value.y = y; S.U.uLightR.value = r; S.U.uLit.value = lit; if (c) S.U.uLightCol.value.copy(typeof c === 'string' ? col3(c) : c); };
const bob = (t, f, a, p = 0) => Math.sin(t * f + p) * a;
const blinkAt = (t, ph = 0, per = 3.1) => 1 - .9 * Math.max(0, 1 - Math.abs(((t + ph) % per) - .1) / .1);
const keyAt = (S, x, y, z, dy = .4, dz = .36) => { S.key.position.set(x, y + dy, z + dz); S.key.target.position.set(x, y, z - .03); };
// Camera at c, tilted so that the point (Py, Pz) sits at the height f of the frame (0 top, 1 bottom)
export function frame(S, t, c, Py, Pz, { f = .69, fov = 26, yaw = 0, hand = .0005 } = {}) {
  const p = Math.atan2(Py - c[1], c[2] - Pz) + Math.atan((2 * f - 1) * Math.tan(fov * Math.PI / 360));
  aim(S.cam, [...c, c[0] + Math.sin(yaw), c[1] + Math.tan(p), c[2] - Math.cos(yaw)], t, { hand, fov });
  S.cam.updateMatrixWorld();
}
const sky = (S, o) => { const m = skyPanel(o); m.material.fog = false; S.add(m); return m; };
// A round soft light (additive)
export function halo(S, r, col = '#ffcf86', o = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * r * (o.sx || 1), 2 * r), new THREE.ShaderMaterial({ uniforms: { col: { value: col3(col) }, k: { value: o.k ?? 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 v; void main(){ v = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 v; uniform vec3 col; uniform float k; void main(){ float a = pow(max(0., 1. - length(v)), 2.4); gl_FragColor = vec4(col * a * k, 1.); }' }));
  m.renderOrder = 9; m.position.set(o.x || 0, o.y || 0, o.z || 0); m.userData.set = k => { m.material.uniforms.k.value = k; }; S.scene.add(m); return m;
}
// The dark band under the subtitles: a soft shade tied to the camera, below the feet line
export function footShade(S, k = .8, from = .7) {
  const c = document.createElement('canvas'); c.width = 4; c.height = 256; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, 'rgba(4,5,10,0)'); g.addColorStop(.3, `rgba(4,5,10,${k * .8})`); g.addColorStop(1, `rgba(4,5,10,${k})`); x.fillStyle = g; x.fillRect(0, 0, 4, 256);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false, fog: false })); m.renderOrder = 30;
  S.scene.add(S.cam); S.cam.add(m);
  return () => { const D = .06, H = 2 * D * Math.tan(S.cam.fov * Math.PI / 360), h = H * (1 - from); m.scale.set(H * .5625 * 1.1, h, 1); m.position.set(0, -H / 2 + h / 2, -D); };
}
// A ground / hill sheet whose drawn top edge sits at world height `top`
export function land(S, { z, col, top, amp = .004, len = .2, ph = 0, w = 1, x = 0, trans = .04, rim = .5, ppm = 2000, h = .4, peak = 1.3 }) {
  const yc = top - h / 2 + .02;
  return lay(S, { w, h, x, y: yc, z, col, trans, ppm, finish: { rim }, draw: c => { c.translate(0, -yc); waveFill(c, { x0: -w / 2, x1: w / 2, base: top - amp * .5, amp, len, ph, peak }); } });
}
export function hills(S, { z, col, base, peaks, w = 1, x = 0, trans = .1, rim = .5, ppm = 2000, rough = .0015, ph = 0, h = .5 }) {
  const top = base + Math.max(0, ...peaks.map(q => q[1])) + .01, yc = top - h / 2;
  return lay(S, { w, h, x, y: yc, z, col, trans, ppm, finish: { rim }, draw: c => { c.translate(0, -yc); ridgeFill(c, { x0: -w / 2, x1: w / 2, base, peaks, rough, ph }); } });
}
// Gold dust in the light
function motes(S, n, box, col = '#ffe2a0', size = .0016, seed = 4) {
  const R = mulberry(seed), p = new Float32Array(n * 3), b = []; for (let i = 0; i < n; i++) b.push([R(), R(), R(), R()]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ color: col, size, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); m.renderOrder = 11; m.frustumCulled = false; S.scene.add(m);
  return (t, k) => { m.material.opacity = k; for (let i = 0; i < n; i++) { const [a, c, d, e] = b[i]; p[i * 3] = box[0] + (a - .5) * box[3] + bob(t, .5 + e, .003, i); p[i * 3 + 1] = box[1] + (((c + t * .03 * (.5 + e)) % 1) - .5) * box[4]; p[i * 3 + 2] = box[2] + (d - .5) * box[5]; } g.attributes.position.needsUpdate = true; };
}
const NIGHT = [[0, '#060b20'], [.42, '#111c44'], [.62, '#283a70'], [.75, '#3d5890'], [1, '#26345e']];

// —— S1 the hook: the foot of a wall of planks that leaves the frame; far to the left a small gold spark (the promise); the paper title ——
export function S1(E) {
  const { H } = E;
  const S = stage({ light: [.03, .06, -.1], lightR: .26, lightCol: '#d6d2e6', key: 1.7, keyCol: '#f4ecec', amb: .6, ambCol: '#8e98c4', floor: .4 });
  sky(S, { w: 1.6, h: 1.4, y: .1, z: -.3, stops: NIGHT, stars: 150, starMinY: -.05, seed: 9 });
  land(S, { z: -.24, col: '#2f4078', top: -.034, amp: .016, len: .3, ph: 2.2, trans: .5, w: 1.2 });
  const hull = hullWall(S.U, { w: .5, h: .7, z: -.11, strake: .022, ppm: 2600, seam: 1.1, col: '#83705f', trans: .34 }); hull.position.set(-.026, -.056, -.11); S.add(hull);
  const spark = halo(S, .03, '#ffc65a', { x: -.062, y: -.021, z: -.2 }), core = halo(S, .006, '#fff0c0', { x: -.062, y: -.021, z: -.199 });
  const chest = covenant(S.U, { s: .009, z: -.201, glow: 2.2 }); chest.g.position.set(-.062, -.026, -.201); S.scene.add(chest.g);
  land(S, { z: -.075, col: '#18213f', top: -.05, amp: .003, len: .15, ph: 2, w: .8 });
  const lan = lantern(S.U, { h: .02, z: -.07 }); lan.position.set(.047, -.05, -.07); S.add(lan); halo(S, .035, '#ffb862', { x: .047, y: -.036, z: -.068, k: .5 });
  const C = clawd(S.U, { u: .0026, z: -.056 }); S.scene.add(C.g);
  land(S, { z: -.03, col: '#04060c', top: -.066, amp: .005, len: .12, ph: 4, w: .6, ppm: 1800 });
  const shade = footShade(S, .7);
  const title = mk(S.U, { w: .118, h: .056, z: 0, col: '#e7d4a8', trans: .35, shadow: false, recv: false, finish: { rim: .3, under: .2 }, draw: x => {
    x.beginPath(); x.roundRect(-.0585, -.0275, .117, .055, .002); x.fill();
    cut(x, () => { text(x, 'LAS MEDIDAS', 0, .0152, .0132, 'Cinzel', { weight: 800, fill: '#000' }); text(x, 'EN LA BIBLIA', 0, -.0004, .0126, 'Cinzel', { weight: 800, fill: '#000' }); text(x, 'Génesis 6:15', 0, -.0165, .0098, 'Playfair', { weight: 'italic 600', fill: '#000' }); });
  }, glowDraw: x => { x.fillStyle = '#fff'; x.fillRect(-.06, -.03, .12, .06); }, glow: .55, glowCol: '#e7d4a8', glowRes: .2 });
  S.cam.add(title); S.layers.push(title);
  const wp = new THREE.Vector3();
  return { S, update(t) {
    const k = eio(seg(t, -.8, 3.6)), z = lerp(.44, .56, k);
    frame(S, t, [lerp(.012, -.006, k), -.03, z], -.05, -.056, { f: .69 }); shade();
    keyAt(S, .02, -.04, -.056);
    const g = (.75 + .25 * Math.sin(t * 2.6)) * ss(seg(t, .1, 1.0));
    spark.userData.set(1.5 * g); core.userData.set(2.4 * g);
    const up = ss(seg(t, 1.9, 2.4));
    C.set({ x: .008, y: -.049 + Math.abs(bob(t, 3.2, .0006)), look: lerp(-.7, .4, up), lookY: up, aR: lerp(0, .5, up), blink: blinkAt(t, .4), k: 1.1 });
    lan.material.emissiveIntensity = 2.6 * (.92 + .08 * vnoise(t * 7));
    const D = z + .056, ts = D / .6, reveal = ss(seg(t, .02, .4)) * (1 - ss(seg(t, H.titulo_fin - .4, H.titulo_fin)));
    title.scale.setScalar(ts); title.position.set(0, .4617 * D / 2 * .5, -D); title.visible = reveal > .002;
    S.cam.updateMatrixWorld(); title.getWorldPosition(wp); title.material.userData.u.uClip.value.set(wp.x, wp.y, .085 * reveal * ts, 0);
    this._f = D;
  }, post() { return { focus: this._f, aper: 6, maxCoc: 5, bloom: blo(.42, 1.0) }; }, grade() { return { vig: .45, sat: 1.05 }; } };
}

// —— S2 from the ground, looking up: the wall climbs to the stars; Clawd opens his arms: «mira dónde estoy» ——
export function S2(E) {
  const { H } = E;
  const S = stage({ light: [.1, .35, -.7], lightR: .6, lightCol: '#d6d2e6', key: 1.5, keyCol: '#f4ecec', amb: .85, ambCol: '#8e98c4', floor: .6 });
  sky(S, { w: 5, h: 4, y: .9, z: -2.2, stops: [[0, '#0a1233'], [.45, '#1a2a5e'], [.75, '#3d5890'], [1, '#26345e']], stars: 260, seed: 12, ppm: 500 });
  const mo = moon({ r: .06, x: -.5, y: .95, z: -2.1, gain: 1.6, halo: 6, haloGain: .4 }); S.scene.add(mo); mo.traverse(o => { if (o.material) o.material.fog = false; });
  hills(S, { z: -1.7, col: '#2a3a70', base: -.05, peaks: [[-.7, .22, .3], [.2, .12, .4]], w: 3, h: .6, trans: .3, ppm: 700 });
  const hull = hullWall(S.U, { w: 1.5, h: .7, z: -.72, strake: .028, ppm: 2000, seam: 1.9, col: '#83705f', trans: .5 }); hull.position.set(-.15, 0, -.72); S.add(hull);
  S.add(floorPlane(S.U, { w: 3, len: 2.4, z: -.9, col: '#1b2546', trans: .1 }));
  const N = human(S.U, { h: .088, z: -.62, col: '#060914', rim: .8 }); S.scene.add(N.g);
  halo(S, .1, '#ffb862', { x: .075, y: .06, z: -.63, k: .55 }); const lan = lantern(S.U, { h: .07, z: -.61 }); lan.position.set(.075, 0, -.61); S.add(lan);
  halo(S, .09, '#ffb862', { x: .17, y: .36, z: -.7, k: .35 });
  const C = clawd(S.U, { u: .0026, z: 0 }); S.scene.add(C.g);
  const warm = new THREE.PointLight('#ffc07a', .5, 1.1, 1); warm.position.set(.09, .12, -.5); S.scene.add(warm);
  const fill = new THREE.DirectionalLight('#c4cdf0', .9); fill.position.set(-.5, .6, 1); S.scene.add(fill);
  const shade = footShade(S, .75);
  return { S, update(t) {
    const k = eio(seg(t, E.T0 - .3, E.T0 + E.dur + .3));
    frame(S, t, [lerp(-.035, .01, k), .022, lerp(.27, .36, k)], 0, 0, { f: .69, fov: lerp(46, 58, k) }); shade();
    keyAt(S, 0, 0, 0);
    const op = ss(seg(t, H.l02 + .5, H.l02 + 1.0));
    C.set({ x: -.012, y: 0, aL: op * 1.9 + bob(t, 3, .06), aR: op * 1.9 - bob(t, 3, .06), look: .2, lookY: ss(seg(t, H.l02 + 1.4, H.l02 + 1.9)), blink: blinkAt(t, .2), k: 1.1 });
    N.set({ x: .13, y: 0, a: 1.0 + Math.max(0, Math.sin(t * 5)) * .8 }); N.g.scale.x = -1;
    this._f = S.cam.position.z;
  }, post() { return { focus: this._f, aper: 1.2, maxCoc: 3, bloom: blo(.36, 1.0) }; }, grade() { return { vig: .45, sat: 1.05 }; } };
}

// —— S3 the length: the wall runs away to its vanishing point, 135 metres; Clawd walks beside it and the wall never ends ——
export function S3(E) {
  const S = stage({ light: [0, .3, -.1], lightR: .9, lightCol: '#dcd6e4', key: 1.4, keyCol: '#f4ecec', amb: 1.1, ambCol: '#98a2cc', floor: .7 });
  S.scene.fog = new THREE.Fog('#4a5f98', 1.2, 10);
  sky(S, { w: 14, h: 9, y: 2.6, z: -10, stops: [[0, '#0b1434'], [.5, '#22336a'], [.72, '#4a5f98'], [1, '#4a5f98']], stars: 260, starMinY: -1, seed: 12, ppm: 200 });
  const far = hullWall(S.U, { w: 6.3, h: .7, strake: .035, ppm: 600, trans: .45, seam: 2.2, shadow: false, col: '#8a7564' }); far.rotation.y = -Math.PI / 2; far.position.set(.05, 0, -6.4); S.add(far);
  const near = hullWall(S.U, { w: 1.5, h: .7, strake: .035, ppm: 1900, trans: .45, seam: 1.4, seed: 6, shadow: false, col: '#8a7564' }); near.rotation.y = -Math.PI / 2; near.position.set(.05, 0, -.1); S.add(near);
  S.add(floorPlane(S.U, { w: 6, len: 11, x: 0, z: -4.2, col: '#223056', trans: .2, ppm: 250 }));
  const folk = [[-1.1, .088, 1], [-2.0, .082, -1], [-3.3, .088, 1]].map(([z, h, d], i) => { const p = human(S.U, { h, z, col: '#070a16', rim: .8 }); S.scene.add(p.g); p.d = d; p.x = [-.035, -.01, -.05][i]; return p; });
  const lans = [-.45, -1.3, -2.2, -3.2, -4.3, -5.4].map((z, i) => { const q = halo(S, .16, '#ffb45e', { x: .0485, y: .13, z, k: .8, sx: 1.6 }); q.rotation.y = -Math.PI / 2; return halo(S, .01 + i * .005, '#fff0c8', { x: .038, y: .13, z: z + .002, k: 2 }); });
  const C = clawd(S.U, { u: .0024, z: -.056 }); S.scene.add(C.g);
  const shade = footShade(S, .8);
  return { S, update(t) {
    const w = seg(t, E.T0, E.T0 + E.dur), cz = lerp(.2, .72, w * .65 + .35 * eio(w)), C_z = cz - .55, walk = 1;
    frame(S, t, [.0, .05, cz], 0, C_z, { f: .69, yaw: .06 }); shade();
    keyAt(S, 0, 0, C_z);
    C.g.position.z = C_z;
    C.set({ x: .016, y: Math.abs(Math.sin(t * 9)) * .0012, walk: t * 9, stride: .5 * walk, look: .8, lookY: .3 + .5 * Math.sin(t * 1.4), aL: .25, aR: .25, blink: blinkAt(t, .5), k: 1.1 });
    folk.forEach((p, i) => { p.set({ x: p.x, y: 0, a: .4 + Math.max(0, Math.sin(t * 5 + i * 2)) * .8 }); p.g.scale.x = p.d; });
    lans.forEach((l, i) => l.userData.set(2 * (.85 + .15 * vnoise(t * 6 + i * 5))));
    this._f = .55;
  }, post() { return { focus: this._f, aper: 1.6, maxCoc: 3, bloom: blo(.36, 1.0) }; }, grade() { return { vig: .42, sat: 1.05 }; } };
}

// —— S4 Solomon's house from the front: thirty cubits up, two bronze pillars, light in the doorway ——
export function S4(E) {
  const S = stage({ light: [0, .2, -.7], lightR: .45, lightCol: '#e6cfae', key: 1.5, keyCol: '#fff0dc', amb: .5, ambCol: '#8f86b4', floor: .4 });
  S.scene.fog = new THREE.Fog('#5b4f7c', 1.6, 6);
  sky(S, { w: 5, h: 4, y: .7, z: -2.6, stops: [[0, '#0e1236'], [.45, '#2d2a5e'], [.7, '#6a5688'], [.82, '#a3809a'], [1, '#6a5688']], stars: 200, starMinY: -.1, seed: 4, ppm: 400 });
  hills(S, { z: -2, col: '#3c3a68', base: 0, peaks: [[-.6, .2, .3], [.55, .16, .35]], w: 3, h: .6, trans: .3, ppm: 700 });
  const T = templeFront(S.U, { z: -.75 }); T.g.position.set(.012, 0, -.75); S.scene.add(T.g);
  S.add(floorPlane(S.U, { w: 2.4, len: 2.6, z: -.6, col: '#5a5068', trans: .06, ppm: 900, slab: .045 }));
  const door = halo(S, .15, '#ffc866', { x: .012, y: .14, z: -.72, k: .55, sx: .7 });
  const folk = [[-.115, .06, 1], [.135, .058, -1], [.158, .062, -1]].map(([x, h, d]) => { const p = human(S.U, { h, z: -.62, col: '#0d0a18', rim: .8 }); S.scene.add(p.g); p.set({ x, y: 0, a: .3 }); p.g.scale.x = d; return p; });
  const spill = halo(S, .1, '#ffc866', { x: .012, y: .002, z: -.5, k: .5, sx: 1.2 }); spill.rotation.x = -Math.PI / 2;
  const fill = new THREE.DirectionalLight('#ffe2c0', .55); fill.position.set(-.8, .9, 1); S.scene.add(fill);
  const C = clawd(S.U, { u: .0018, z: 0 }); S.scene.add(C.g);
  const shade = footShade(S, .8);
  return { S, update(t) {
    const k = eio(seg(t, E.T0, E.T0 + E.dur + .3));
    frame(S, t, [lerp(-.02, .006, k), .045, lerp(.98, .8, k)], 0, 0, { f: .69 }); shade();
    keyAt(S, 0, 0, 0);
    const lit = ss(seg(t, E.T0, E.T0 + 1.4)); T.inn.material.emissiveIntensity = lerp(.7, 1.7, lit); door.userData.set(lerp(.2, .6, lit) * (.94 + .06 * vnoise(t * 5)));
    const w = seg(t, E.T0 - .2, E.T0 + 1.6), xs = lerp(-.075, -.034, w), mv = w > 0 && w < 1 ? 1 : 0;
    C.set({ x: xs, y: Math.abs(Math.sin(t * 10)) * .0009 * mv, walk: t * 10, stride: .5 * mv, look: .5, lookY: 1 - .7 * mv, aR: (1 - mv) * .5, blink: blinkAt(t, .8), k: 1.1 });
    this._f = S.cam.position.z;
  }, post() { return { focus: this._f, aper: 2, maxCoc: 2.5, bloom: blo(.4, 1.0) }; }, grade() { return { vig: .42, sat: 1.03 }; } };
}

// —— S5 the same scale, side by side: the house on its terrace; the camera pulls out and the ark behind it takes five stretches, lit one by one ——
export function S5(E) {
  const { H } = E;
  const S = stage({ light: [-.02, .03, -.1], lightR: .2, lightCol: '#d8b8c0', key: 1.2, keyCol: '#fff0dc', amb: .5, ambCol: '#8f86b4', floor: .4 });
  sky(S, { w: 1.4, h: 1.2, y: .06, z: -.2, stops: [[0, '#10143a'], [.35, '#2f2c62'], [.5, '#76608e'], [.57, '#c39aa0'], [.63, '#8a6c92'], [1, '#3a3260']], stars: 130, starMinY: .06, seed: 6 });
  const R0 = mulberry(5);
  for (const [z, y, c, sd] of [[-.19, .092, '#6d5f94', 1], [-.18, .068, '#8d7598', 2]]) lay(S, { w: .7, h: .05, x: sd * .03, y, z, col: c, trans: .7, shadow: false, ppm: 1800, finish: { rim: .6 }, draw: x => { const R = mulberry(sd); for (let i = 0; i < 26; i++) { x.beginPath(); x.ellipse((R() - .5) * .66, (R() - .5) * .018, .02 + R() * .035, .003 + R() * .006, 0, 0, TAU); x.fill(); } } });
  const Y = .006, X0 = -.0755, A = arkFive(S.U, { m: .00112, z: -.12 }); A.g.position.set(X0, Y, -.12); S.scene.add(A.g);
  halo(S, .11, '#f0b8a0', { x: 0, y: Y + .004, z: -.15, k: .7, sx: 1.5 });
  land(S, { z: -.116, col: '#3a3566', top: Y + .0005, amp: .0008, len: .2, trans: .3, w: .9, ppm: 3000 });
  land(S, { z: -.104, col: '#2b2750', top: Y - .021, amp: .0012, len: .13, ph: 1, trans: .2, w: .9, ppm: 3000 });
  const T = templeSide(S.U, { m: .00112, z: -.101, glow: .9 }); T.position.set(X0 + A.s / 2, Y - .0215, -.101); S.add(T); halo(S, .022, '#ffcf80', { x: X0 + A.s / 2, y: Y - .014, z: -.1, k: .4 });
  const G = new THREE.Group(); S.scene.add(G);
  const ledge = land(S, { z: 0, col: '#0a0a1a', top: 0, amp: .004, len: .16, ph: 3.4, w: .5, h: .3, rim: .7 }); G.add(ledge);
  const C = clawd(S.U, { u: .0024, z: .002 }); G.add(C.g);
  const shade = footShade(S, .6, .74);
  return { S, update(t) {
    const k = eio(seg(t, H.l05 - .1, H.l05 + 1.5)), cz = lerp(.3, .55, k), cx = lerp(X0 + A.s * .75, 0, k), cy = lerp(-.006, -.02, k);
    aim(S.cam, [cx, cy, cz, cx, cy, -.1], t, { hand: .0004 }); shade();
    const d = lerp(.33, .5, k), hh = 2 * d * Math.tan(13 * Math.PI / 180); G.position.set(cx, cy - .185 * hh, cz - d); G.scale.setScalar(d / .5);
    keyAt(S, cx, G.position.y, G.position.z);
    A.parts.forEach((m, i) => { const q = ss(seg(t, H.cinco + i * .24, H.cinco + .22 + i * .24)); m.material.emissiveIntensity = 1.15 * q; tint(m, mixHex('#2c3154', '#a8875c', q)); });
    const n = clamp((t - H.cinco) / 1.2);
    C.set({ x: -.026, y: .0015, look: lerp(-.6, 1, n), lookY: .7, aR: ss(seg(t, H.cinco, H.cinco + .3)) * 1.5, blink: blinkAt(t, .1), k: 1.05 });
    this._f = d;
  }, post() { return { focus: this._f, aper: 2.5, maxCoc: 2.5, bloom: blo(.4, 1.0) }; }, grade() { return { vig: .4, sat: 1.04 }; } };
}

// —— Og's hall: cold stone, one high window. Used by S6, S7 and the cover ——
export function hall(S, { bedYaw = .61, bx = .004, bz = -.06, wallZ = -.34, win = true } = {}) {
  lay(S, { w: 1.2, h: .7, y: .3, z: wallZ, col: '#6b6f7e', trans: .4, ppm: 1800, finish: { rim: 0, under: 0 }, draw: x => {
    x.fillStyle = '#2c2c2c'; x.fillRect(-.6, -.35, 1.2, .7); const R = mulberry(3), bh = .038; for (let j = 0; j * bh < .72; j++) for (let a = -.6 - (j % 2) * .04; a < .6; a += .08) { const v = Math.round(118 + R() * 44).toString(16); x.fillStyle = '#' + v + v + v; x.fillRect(a, -.35 + j * bh, .0786, bh - .0014); }
    if (!win) return;
    cut(x, () => { x.beginPath(); x.roundRect(-.028, -.13, .056, .115, [0, 0, .028, .028]); x.fill(); });
    x.fillStyle = '#9a9a9a'; for (const q of [-.0095, .0095]) x.fillRect(q - .0012, -.13, .0024, .115);
  } });
  const out = sky(S, { w: .072, h: .13, y: .222, z: wallZ - .03, stops: [[0, '#dfe9ff'], [1, '#b9caf0']], gain: 1.5 });
  const beam = burst(.34, .5, '#b9ccf4'); beam.rotation.z = Math.PI; beam.position.set(0, .28, wallZ + .01); S.scene.add(beam); beam.userData.set(.55);
  S.add(floorPlane(S.U, { w: 1.4, len: 1.2, z: .1, col: '#4a4e5e', trans: .06, ppm: 1600, slab: .05 }));
  const B = ironBed(S.U, { col: '#8a909c', cloth: '#5a3440' }); B.g.position.set(bx, 0, bz); B.g.rotation.y = bedYaw; S.scene.add(B.g);
  const pool = halo(S, .16, '#a9bdf0', { x: bx, y: .001, z: bz, k: .3 }); pool.rotation.x = -Math.PI / 2;
  const rim = new THREE.DirectionalLight('#dfe6ff', 1.7); rim.position.set(-.5, .7, .5); S.scene.add(rim);
  return { B, beam, pool, rim, out };
}
// —— S6 Clawd by one iron leg; the camera rises and backs away until the whole empty bed is seen ——
export function S6(E) {
  const { H } = E;
  const S = stage({ light: [0, .16, -.3], lightR: .22, lightCol: '#b4c6f2', key: 1.3, keyCol: '#e6eeff', amb: .5, ambCol: '#9aa2ba', floor: .3 });
  const R = hall(S), C = clawd(S.U, { u: .0018, z: .05 }); S.scene.add(C.g);
  const shade = footShade(S, .8, .72);
  return { S, update(t) {
    const k = eio(seg(t, E.T0 + .5, H.l06 + 2.1));
    frame(S, t, [lerp(-.03, .002, k), lerp(.018, .1, k), lerp(.36, .69, k)], 0, .05, { f: lerp(.66, .67, k) }); shade();
    keyAt(S, 0, .02, 0); setL(S, 0, .16, .22, 1);
    C.set({ x: -.022, y: 0, look: .7, lookY: lerp(1, .5, k), aR: ss(seg(t, H.l06 + .3, H.l06 + .7)) * .9, aL: 0, blink: blinkAt(t, .4), k: 1.1 });
    this._f = S.cam.position.z - .02;
  }, post() { return { focus: this._f, aper: 3, maxCoc: 3.5, bloom: blo(.36, 1.0) }; }, grade() { return { vig: .5, sat: 1.0 }; } };
}
// —— S7 from the foot, high: four metres of iron run away from us; a gleam travels their whole length ——
export function S7(E) {
  const { H } = E;
  const S = stage({ light: [0, .16, -.3], lightR: .24, lightCol: '#b4c6f2', key: 1.2, keyCol: '#e6eeff', amb: .4, ambCol: '#9aa2ba', floor: .3 });
  const R = hall(S, { bedYaw: Math.PI / 2, bx: .014, bz: -.03, wallZ: -.3 }), C = clawd(S.U, { u: .0018, z: .05 }); S.scene.add(C.g);
  const gleam = new THREE.PointLight('#fff0d0', .1, .2, 1); S.scene.add(gleam); const gh = halo(S, .02, '#dfe8ff', { k: 0 }); gh.material.depthTest = false;
  const shade = footShade(S, .8, .74);
  return { S, update(t) {
    const k = eio(seg(t, E.T0 - .4, E.T0 + E.dur + .3));
    frame(S, t, [lerp(-.03, .012, k), lerp(.2, .27, k), lerp(.44, .5, k)], 0, .05, { f: .665 }); shade();
    keyAt(S, .01, .02, -.02);
    const g = eio(seg(t, H.hierro + .1, H.hierro + 1.9)), gz = lerp(.05, -.11, g), on = Math.sin(Math.PI * clamp(g * .96 + .02));
    gleam.position.set(.014, .07, gz); gleam.intensity = .16 * on; gh.position.set(.014 + .034, .034, gz); gh.userData.set(.8 * on);
    C.g.rotation.x = -.3;
    C.set({ x: -.045, y: 0, look: lerp(.8, .4, g), lookY: lerp(-.2, 1, g), blink: blinkAt(t, .9), aR: ss(seg(t, H.l07 + 1.0, H.l07 + 1.4)) * 1.2, k: 1.1 });
    this._f = Math.hypot(S.cam.position.z - .02, S.cam.position.y);
  }, post() { return { focus: this._f, aper: 3, maxCoc: 3, bloom: blo(.38, 1.0) }; }, grade() { return { vig: .5, sat: 1.0 }; } };
}

// —— the plain of Dura at dusk ——
function dura(S, z, { palms = true, H = 9, near = 1.9 } = {}) {
  S.scene.fog = new THREE.Fog('#7c97a0', 2, 9);
  const sk = sky(S, { w: 14, h: H, y: .06 + .26 * H, z: -7, stops: [[0, '#0b1a36'], [.4, '#1f3a5c'], [.62, '#4f7488'], [.74, '#9db0a8'], [.78, '#b4baa4'], [1, '#6f8890']], stars: 160, starMinY: 1.0, seed: 3, ppm: 1800 / H });
  // the far walls of the city: only a silhouette on the horizon
  lay(S, { w: 7, h: .5, y: .2, z: -6, col: '#5b7480', trans: .2, shadow: false, ppm: 500, finish: { rim: .4 }, draw: x => { x.fillRect(-3.5, -.25, 7, .3); for (let i = -8; i <= 8; i++) { x.fillRect(i * .42 - .07, -.25, .14, .42); for (let j = -1; j <= 1; j++) x.fillRect(i * .42 + j * .05 - .015, .15, .03, .05); } } });
  S.add(floorPlane(S.U, { w: 9, len: 9, z: near - 4.5, col: '#5a6a68', trans: .12, ppm: 200 }));
  if (palms) for (const [x, dz, h, l] of [[-.52, -.5, .3, .08], [-.4, -.9, .27, -.05], [.46, -.35, .28, -.07], [.6, -.9, .31, .05]]) { const p = palm(S.U, { h, z: z + dz, lean: l, col: '#16222a' }); p.position.set(x, 0, z + dz); S.add(p); }
  return sk;
}
// —— S8 Clawd walks backwards from the pedestal and the camera climbs with his eyes: base, robe, face, sixty cubits ——
export function S8(E) {
  const S = stage({ light: [0, .6, -1.6], lightR: .8, lightCol: '#ffe2a0', key: 1.4, keyCol: '#fff2dc', amb: .6, ambCol: '#7f9ab0', floor: .4 });
  dura(S, -1.6);
  const I = goldImage(S.U, { z: -1.6, glow: .35 }); I.m.position.set(.03, 0, -1.6); S.add(I.m);
  const back = halo(S, .75, '#c9b070', { x: .03, y: .62, z: -1.75, k: .3 });
  const sun = new THREE.DirectionalLight('#fff0c8', 1.5); sun.position.set(-1, 1.1, 1.2); S.scene.add(sun);
  const C = clawd(S.U, { u: .0018, z: 0 }); S.scene.add(C.g);
  const shade = footShade(S, .8);
  return { S, update(t) {
    const w = eio(seg(t, E.T0 - .2, E.T0 + E.dur - .35)), Cz = lerp(-1.18, .32, w), mv = w > .01 && w < .985 ? 1 : 0;
    frame(S, t, [lerp(.0, .012, w), .032, Cz + .5], 0, Cz, { f: .69, fov: 40 }); shade();
    keyAt(S, 0, 0, Cz); C.g.position.z = Cz;
    C.set({ x: lerp(-.03, -.042, w), y: Math.abs(Math.sin(t * 13)) * .0009 * mv, walk: t * 13, stride: .5 * mv, back: true, aL: .2, aR: .2 + ss(seg(w, .8, 1)) * .9, k: 1.1 });
    I.m.material.emissiveIntensity = lerp(.25, .5, w);
    this._f = .5;
  }, post() { return { focus: this._f, aper: .9, maxCoc: 2, bloom: blo(.36, 1.0) }; }, grade() { return { vig: .4, sat: 1.0 }; } };
}
// —— S9 from below, wide: nine steps of light climb the image like nine floors. Then the first silence: the light leaves it, and a small gold spark waits low on the horizon ——
export function S9(E) {
  const { H } = E;
  const S = stage({ light: [0, .5, -.3], lightR: .8, lightCol: '#ffe2a0', key: 1.3, keyCol: '#fff2dc', amb: .5, ambCol: '#7f9ab0', floor: .4 });
  const sk = dura(S, -.6, { H: 24, near: .2 });
  const I = goldImage(S.U, { z: -.3, glow: 1.2 }); I.m.position.set(.02, 0, -.3); S.add(I.m); const u = I.m.material.userData.u;
  const sun = new THREE.DirectionalLight('#fff0c8', 1.2); sun.position.set(-1, 1.1, 1.2); S.scene.add(sun);
  land(S, { z: .247, col: '#0c1418', top: .061, amp: .003, len: .16, ph: 1.8, w: .7, h: .7, rim: .8, ppm: 2400 });
  const spark = halo(S, .05, '#ffc65a', { x: .115, y: .098, z: .1, k: 0 }), core = halo(S, .009, '#fff0c0', { x: .115, y: .098, z: .101, k: 0 });
  const C = clawd(S.U, { u: .0021, z: .25 }); S.scene.add(C.g);
  const shade = footShade(S, .8);
  return { S, update(t) {
    const k = seg(t, E.T0, H.silencio1), out = ss(seg(t, H.silencio1 + .05, H.silencio1 + .75));
    frame(S, t, [lerp(-.012, .008, eio(k)), .03, lerp(.615, .6, k)], .06, .25, { f: .69, fov: 62 }); shade();
    keyAt(S, 0, .06, .25);
    const n = clamp((t - H.nueve) / .17, 0, 9), st = Math.floor(n), e = Math.min(9, st + ss((n - st) * 1.6));
    u.uGY.value.set((e - .5) * I.H / 9, I.H / 14, .42, 1); I.m.material.emissiveIntensity = 1.25 * (1 - out) * ss(seg(t, H.nueve - .1, H.nueve));
    S.amb.intensity = lerp(.5, .16, out); S.key.intensity = lerp(1.3, .75, out); sun.intensity = lerp(1.2, .08, out); sk.material.color.setScalar(lerp(1, .32, out)); S.U.uLit.value = lerp(1, .2, out);
    S.scene.fog.color.set(mixHex('#7c97a0', '#22303c', out));
    const g = ss(seg(t, H.silencio1 + .5, H.silencio1 + 1.0)); spark.userData.set(1.3 * g); core.userData.set(2.2 * g);
    C.set({ x: -.04, y: .0615, back: out < .5, look: lerp(0, 1, out), lookY: 0, aL: .2, aR: .2, k: lerp(1.1, .85, out) });
    this._f = .35;
  }, post() { return { focus: this._f, aper: .7, maxCoc: 2, bloom: blo(.4, 1.0) }; }, grade() { return { vig: .42, sat: 1.0 }; } };
}

// —— S10 the climax: three veils (blue, purple, scarlet) gather away one after another, the light comes through, and what was behind them is small. The second silence happens here ——
export function S10(E) {
  const { H } = E;
  const S = stage({ light: [.012, 0, -.1], lightR: .06, lightCol: '#ffd98e', key: .7, keyCol: '#ffeccc', amb: .22, ambCol: '#6a6f98', floor: .08 });
  const wall = lay(S, { w: .6, h: .5, x: .012, y: .06, z: -.2, col: '#92692e', trans: .5, ppm: 1800, finish: { rim: 0, under: 0 }, draw: x => { const R = mulberry(4); for (let a = -.3; a < .3; a += .024) { const v = Math.round(134 + R() * 28).toString(16); x.fillStyle = '#' + v + v + v; x.fillRect(a, -.25, .0232, .5); x.fillStyle = '#d0d0d0'; x.fillRect(a + .001, -.25, .0012, .5); } } });
  const GY = -.05, cx = .024;
  const back = halo(S, .13, '#ffcf70', { x: cx, y: -.005, z: -.19, k: 0 }), hot = halo(S, .055, '#fff2cc', { x: cx, y: .012, z: -.135, k: 0 });
  const beam = burst(.13, .3, '#ffe6a8'); beam.rotation.z = Math.PI; beam.position.set(cx, .16, -.14); S.scene.add(beam);
  lay(S, { w: .5, h: .1, x: cx, y: GY - .038, z: -.103, col: '#5c4424', trans: .12, ppm: 3000, finish: { rim: .9, rimPx: 4 }, draw: x => { x.fillRect(-.25, -.05, .5, .1); x.fillStyle = '#6a6a6a'; x.fillRect(-.25, .036, .5, .0016); } });
  const A = covenant(S.U, { s: .0495, z: -.108, glow: .3, col: '#e2b64a' }); A.g.position.set(cx, GY + .012, -.099); S.scene.add(A.g);
  const dust = motes(S, 70, [cx, .02, -.09, .12, .16, .03]);
  const V = [[-.062, '#27417e', .066, 1], [-.074, '#5a3474', .061, 7], [-.086, '#8a2a34', .056, 3]].map(([z, c, open, sd], i) => { const w = .19, mkc = s => { const m = curtain(S.U, { w, z, col: c, side: s, seed: sd + (s > 0 ? 20 : 0), trans: .45 }); m.position.set(cx + s * (w - .003), .22, z); S.add(m); return m; }; return { L: mkc(-1), R: mkc(1), w, open, i }; });
  const slit = halo(S, .02, '#ffdf98', { x: cx, y: 0, z: -.06, k: 0 }); slit.scale.set(.25, 5.5, 1);
  land(S, { z: -.052, col: '#0d0b16', top: GY - .002, amp: .001, len: .3, w: .6, rim: .8, ppm: 2400 });
  const C = clawd(S.U, { u: .0021, z: -.046 }); S.scene.add(C.g);
  const shade = footShade(S, .75, .72);
  return { S, update(t) {
    const k = eio(seg(t, H.abre - .2, H.silencio2 + .1)), sil = ss(seg(t, H.silencio2, H.silencio2 + .7));
    frame(S, t, [0, .004, lerp(.68, .57, k) - .012 * seg(t, H.silencio2, H.l12)], GY - .002, -.046, { f: .685, hand: .0003 }); shade();
    keyAt(S, -.02, GY, -.046);
    let open = 0;
    V.forEach(v => { const o = eio(seg(t, H.abre + v.i * .42, H.abre + 1.25 + v.i * .42)); open += o / 3; const sx = 1 - (v.open - .003) / v.w * o - .012 * Math.sin(t * 1.1 + v.i) * (1 - o) * .4; v.L.scale.x = v.R.scale.x = sx; });
    const inner = ss(seg(open, .25, 1));
    slit.userData.set(.9 * ss(seg(t, E.T0 + .3, H.abre)) * (1 - ss(seg(open, .05, .4))));
    back.userData.set(.12 + .5 * inner + .35 * sil); hot.userData.set(.22 * inner + .22 * sil); beam.userData.set(.1 + .65 * inner + .5 * sil);
    A.glowers.forEach(m => { m.material.emissiveIntensity = .28 + .2 * inner + .15 * sil; });
    setL(S, cx, .01, lerp(.05, .17, inner) + .04 * sil, lerp(.9, 1.25, inner) + .25 * sil);
    S.key.intensity = lerp(.7, 1.15, inner); S.amb.intensity = lerp(.22, .36, inner);
    dust(t, .75 * inner);
    C.set({ x: -.0535, y: GY - .0015, look: .9, lookY: .15, tuck: .12 * sil, blink: blinkAt(t, .7, 3.6), k: lerp(.85, 1.1, inner) });
    this._f = S.cam.position.z + .1;
  }, post() { return { focus: this._f, aper: 3, maxCoc: 3, bloom: blo(.42, 1.0) }; }, grade() { return { vig: .5, sat: 1.05 }; } };
}

// —— The end, in gold: the giants as pale silhouettes at one scale (ark, house, image; the bed nearer), and the small ark shining on its knoll ——
export function goldEnd(S, { cx = .012 } = {}) {
  sky(S, { w: 1.2, h: 1, y: .06, z: -.24, stops: [[0, '#8a6a34'], [.3, '#c39a4e'], [.48, '#ecc877'], [.6, '#fbe4a8'], [1, '#e8c67a']] });
  const m = .0033, K = [];
  const sil = (o, a) => { const q = lay(S, { shadow: false, recv: false, trans: .5, finish: { rim: .5 }, ...o }); K.push([q, o.col, a]); return q; };
  const hz = '#efcf88';
  sil({ w: .5, h: .06, x: .15, y: .019, z: -.2, col: '#a98444', ppm: 2600, draw: x => { const h = 13.5 * m, b = -.03; x.beginPath(); x.moveTo(-.223, b); x.lineTo(.223, b); x.lineTo(.223, b + h); x.lineTo(.205, b + h * 1.1); x.lineTo(-.205, b + h * 1.1); x.lineTo(-.223, b + h); x.closePath(); x.fill(); x.fillStyle = '#707070'; for (let i = 1; i < 7; i++) x.fillRect(-.223, b + i * h / 7, .446, .0005); } }, hz);
  land(S, { z: -.19, col: '#b08a48', top: -.008, amp: .006, len: .22, ph: 1, trans: .5, w: .9 });
  sil({ w: .05, h: .055, x: -.054, y: .012, z: -.17, col: '#9a7638', ppm: 6000, draw: x => { const w = 9 * m, h = 13.5 * m, b = -.0225; x.fillRect(-w * .6, b, w * 1.2, h * .05); x.fillRect(-w / 2, b, w, h); x.fillRect(-w * .54, b + h * .93, w * 1.08, h * .05); cut(x, () => { x.fillRect(-w * .13, b + h * .05, w * .26, h * .5); }); x.fillStyle = '#6e6e6e'; for (const s of [-1, 1]) x.fillRect(s * w * .25 - w * .04, b + h * .05, w * .08, h * .7); } }, hz);
  const I = goldImage(S.U, { H: 27 * m, z: -.17, col: '#94702f', ppm: 9000 }); I.m.position.set(.062, -.012, -.17); I.m.castShadow = false; S.add(I.m); I.m.material.userData.u.uTrans.value = .5; K.push([I.m, '#94702f', hz]);
  land(S, { z: -.15, col: '#8a672f', top: -.019, amp: .006, len: .16, ph: 3, trans: .35, w: .9 });
  const B = ironBed(S.U, { m: .0085, col: '#6e5128', cloth: '#7a5a2c' }); B.g.position.set(.058, -.042, -.13); B.g.rotation.y = .5; S.scene.add(B.g); for (const q of B.metal) { q.material.userData.u.uTrans.value = .4; K.push([q, '#6e5128', '#c9a55e']); }
  hills(S, { z: -.108, col: '#5d4220', base: -.05, peaks: [[cx, .02, .045], [.11, .012, .04], [-.12, .014, .04]], w: .6, h: .3, trans: .2, rough: .0004, ppm: 3000 });
  const back = halo(S, .075, '#ffe9b0', { x: cx, y: -.016, z: -.118, k: .6 }), hot = halo(S, .03, '#fff6dc', { x: cx, y: -.01, z: -.112, k: .5 });
  const A = covenant(S.U, { s: .028, z: -.106, glow: .9, col: '#f0cc6a' }); A.g.position.set(cx, -.0312, -.106); S.scene.add(A.g);
  return { K, I, B, A, back, hot, fade: k => { for (const [q, a, b] of K) tint(q, mixHex(a, b, k)); } };
}
// —— S11 «lo más grande que vi no fue lo más importante»: the giants pale into the haze, the small ark brightens ——
export function S11(E) {
  const { H } = E;
  const S = stage({ light: [.012, -.01, -.1], lightR: .13, lightCol: '#ffe2a0', key: 1.1, keyCol: '#fff0d0', amb: .42, ambCol: '#b89a70', floor: .45 });
  const G = goldEnd(S), dust = motes(S, 60, [.012, .0, -.09, .16, .16, .05]);
  land(S, { z: -.05, col: '#150f0a', top: -.052, amp: .004, len: .17, ph: 2.6, w: .6, rim: .9, ppm: 2400 });
  const C = clawd(S.U, { u: .0024, z: -.046 }); S.scene.add(C.g);
  const shade = footShade(S, .75, .72);
  return { S, update(t) {
    const k = eio(seg(t, E.T0, H.pequena + 1.1)), p = ss(seg(t, H.pequena - .3, H.pequena + .7));
    frame(S, t, [lerp(.0, .0, k), .006, lerp(.62, .5, k)], -.052, -.046, { f: .685 }); shade();
    keyAt(S, -.02, -.05, -.046);
    G.fade(.62 * p); G.back.userData.set(lerp(.25, .65, p)); G.hot.userData.set(lerp(.1, .4, p)); G.A.glowers.forEach(m => { m.material.emissiveIntensity = lerp(.4, .75, p); });
    setL(S, .012, -.01, .13, lerp(.9, 1.25, p)); dust(t, .6 * p);
    C.set({ x: -.043, y: -.0505, look: lerp(.2, 1, p), lookY: lerp(1, .1, p), blink: blinkAt(t, .2), k: 1.05 });
    this._f = S.cam.position.z + .08;
  }, post() { return { focus: this._f, aper: 5, maxCoc: 3.5, bloom: blo(.38, 1.05) }; }, grade() { return { vig: .36 }; } };
}
// —— S12 the question: Clawd turns to us, one arm for «sí», the other for «no»; behind him the small ark keeps shining ——
export function S12(E) {
  const { H } = E;
  const S = stage({ light: [.03, -.01, -.1], lightR: .13, lightCol: '#ffe2a0', key: 1.15, keyCol: '#fff0d0', amb: .44, ambCol: '#b89a70', floor: .45 });
  const G = goldEnd(S, { cx: .034 }), dust = motes(S, 60, [.03, .0, -.09, .16, .16, .05]); G.fade(.62); G.B.g.visible = false;
  land(S, { z: -.05, col: '#150f0a', top: -.052, amp: .004, len: .17, ph: 2.6, w: .6, rim: .9, ppm: 2400 });
  const C = clawd(S.U, { u: .003, z: -.044, glow: .45 }); S.scene.add(C.g);
  const shade = footShade(S, .75, .72);
  return { S, update(t) {
    const k = seg(t, E.T0, E.T0 + E.dur);
    frame(S, t, [lerp(.006, -.002, k), .0, lerp(.47, .435, eio(k))], -.052, -.044, { f: .685 }); shade();
    keyAt(S, -.02, -.05, -.044);
    const si = ss(seg(t, H.escribe + .4, H.escribe + .6)), no = ss(seg(t, H.escribe + .8, H.escribe + 1.0)), q = ss(seg(t, H.l13 + .1, H.l13 + .4)) * (1 - ss(seg(t, H.l13 + 1.7, H.l13 + 2.0)));
    G.back.userData.set(.6 + .1 * Math.sin(t * 2.2)); G.hot.userData.set(.35 + .1 * Math.sin(t * 2.2)); G.A.glowers.forEach(m => { m.material.emissiveIntensity = .75; });
    dust(t, .6);
    C.set({ x: -.021, y: -.0505 + Math.abs(bob(t, 2.6, .0006)), look: lerp(.8, 0, ss(seg(t, E.T0 + .25, E.T0 + .6))), rot: bob(t, 2, .015), aR: q * .9 + si * (1.9 + bob(t, 7, .15)), aL: q * .9 + no * (1.9 - bob(t, 7, .15)), blink: blinkAt(t, .3, 2.4), k: 1 });
    this._f = S.cam.position.z + .046;
  }, post() { return { focus: this._f, aper: 6, maxCoc: 4, bloom: blo(.38, 1.05) }; }, grade() { return { vig: .34 }; } };
}
