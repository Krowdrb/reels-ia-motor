// The twelve shots of "El rey de ocho años" (2 Reyes 22–23; Joás 11; Manasés 21). Each: { S, update(t), post(), grade() }; t in film seconds.
// God is only ever light. Everyone is a calm dark silhouette; Clawd is the only clay-coloured thing and only watches. Dark → gold.
import * as THREE from 'three';
import { skyPanel, text, burst } from './paper.js';
import { stage, aim } from './stage.js';
import { mulberry, seg, ss, eio, eo, lerp, clamp, TAU } from './lib.js';
import { mk, cut, tint, clawd, human, waveFill, colonnade, leaf, scrollRoll, scrollOpen, oilLamp, throne, childFront, kingFront, crowned, crowdRow, masonry, childStand, childFloor } from './actors.js';

const blo = (s = .34, th = 1.1) => ({ strength: s, radius: .6, threshold: th });
const lay = (S, o) => S.add(mk(S.U, o));
const col3 = c => new THREE.Color(c);
const mixc = (a, b, p) => '#' + col3(a).lerp(col3(b), clamp(p)).getHexString();
const setL = (S, x, y, r, lit, c) => { S.U.uLight.value.x = x; S.U.uLight.value.y = y; S.U.uLightR.value = r; S.U.uLit.value = lit; if (c) S.U.uLightCol.value.copy(typeof c === 'string' ? col3(c) : c); };
const fsOf = (S, z) => S.cam.position.z - z;
const blinkAt = (t, per = 3.3, ph = 0) => 1 - .9 * Math.max(0, 1 - Math.abs(((t + ph) % per) - .1) / .1);
const G = -.06;   // floor line of the figures
const camY = (gy, f, d) => gy - (.5 - f) * .4617 * d;   // puts height gy at fraction f of the frame from the top
const shot = (S, cx, cy, d, t, hand = .0003) => aim(S.cam, [cx, cy, -.08 + d, cx, cy, -.08], t, { hand });
const ground = (S, z, col, base, amp, len, ph, tr = .08, o = {}) => { const w = o.w || 1; return lay(S, { w, h: .5, y: -.2, z, col, trans: tr, ppm: 2200, finish: { rim: o.rim ?? .45 }, draw: x => { x.translate(0, .2); waveFill(x, { x0: -w / 2, x1: w / 2, base, amp, len, ph, peak: 1.3 }); } }); };
const additive = (w, h, col, frag, extra = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ uniforms: { col: { value: col3(col) }, k: { value: 0 }, ...extra }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 vUv; uniform vec3 col; uniform float k;' + frag })); m.renderOrder = 10; m.userData.set = k => { m.material.uniforms.k.value = k; }; return m; };
// soft pool of light
const glow = (w, h, col = '#ffd79a', pw = 2) => additive(w, h, col, `void main(){ float a = pow(max(0., 1. - length((vUv - .5) * 2.)), ${pw.toFixed(1)}); gl_FragColor = vec4(col * a * k, 1.); }`);
// a shaft of light whose origin is its upper end; ang tilts it (radians, 0 = straight down); widens downwards
const shaft = (S, { x, y, z, w, h, ang = 0, col = '#ffe2a8' }) => { const m = additive(w, h, col, `void main(){ float v = 1. - vUv.y; float u = (vUv.x - .5) / (.5 * (.35 + .65 * v)); float a = exp(-u*u*2.6) * smoothstep(1., .82, abs(u)) * smoothstep(0., .06, v) * smoothstep(1., .55, v); gl_FragColor = vec4(col * a * k, 1.); }`); m.geometry.translate(0, -h / 2, 0); m.position.set(x, y, z); m.rotation.z = ang; S.add(m); return m; };
// dust in the light: a few drifting specks
const motes = (S, n, w, h, z, seed, col = '#ffe9c0') => { const R = mulberry(seed), g = new THREE.BufferGeometry(), P = new Float32Array(n * 3), b = []; for (let i = 0; i < n; i++) b.push([(R() - .5) * w, (R() - .5) * h, R() * 6, .3 + R()]); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color: col, size: .0011, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); m.frustumCulled = false; m.renderOrder = 11; S.add(m); return { m, set(t, k, x, y) { b.forEach(([a, c, p, v], i) => { P[i * 3] = x + a + Math.sin(t * .5 * v + p) * .004; P[i * 3 + 1] = y + ((c + h / 2 - t * .004 * v) % h + h) % h - h / 2; P[i * 3 + 2] = z; }); g.attributes.position.needsUpdate = true; m.material.opacity = k; } }; };

// —— the throne hall: a tall window behind the throne, columns, steps. Same room in four lights ——
const DIM = { win: '#aab6da', wall: '#474d74', cols: '#5c6390', floor: '#33385c', step: '#50557e', throne: '#8c7f70', front: '#080b1a', lc: '#a8b6e6' };
const COLD = { win: '#52658c', wall: '#343d55', cols: '#434e6a', floor: '#232b3e', step: '#364058', throne: '#66718a', front: '#05070f', lc: '#7f94bc' };
const WARM = { win: '#ffe6b4', wall: '#86764e', cols: '#a8915c', floor: '#4a3a22', step: '#64502e', throne: '#c49c5a', front: '#17100a', lc: '#ffdca0' };
const GOLD = { win: '#fff2cc', wall: '#bc9c5a', cols: '#dcb868', floor: '#5e4522', step: '#7c5e30', throne: '#b98d48', front: '#1c1208', lc: '#ffdf9c' };
const FIG = '#070a16', FIGW = '#140d08';
function hall(S, P, { cx = -.014, seat = true } = {}) {
  const win = S.add(skyPanel({ w: 1, h: .8, z: -.2, stops: [[0, '#ffffff'], [.5, '#ffffff'], [1, '#c8c8c8']] }));
  const arch = (x, ax, w, y0, y1) => { x.fillRect(ax - w / 2, y0, w, y1 - y0); x.beginPath(); x.arc(ax, y1, w / 2, 0, TAU); x.fill(); };
  const wall = lay(S, { w: .8, h: .46, y: .12, z: -.165, col: P.wall, trans: .4, ppm: 2600, finish: { rim: .4 }, draw: x => {
    x.translate(0, -.12); x.fillRect(-.4, -.11, .8, .46); x.fillStyle = '#828282'; for (let y = G; y < .34; y += .016) x.fillRect(-.4, y, .8, .0007);
    cut(x, () => { arch(x, cx, .068, G - .01, .034); for (const s of [-1, 1]) arch(x, cx + s * .125, .024, -.012, .03); });
    x.fillStyle = '#9a9a9a'; for (const s of [-1, 1]) x.fillRect(cx + s * .011 - .0006, G, .0012, .13); for (const y of [-.02, .012, .044]) x.fillRect(cx - .034, y, .068, .0011);   // lattice of the great window
  } });
  const cols = colonnade(S.U, { xs: [cx - .13, cx - .058, cx + .058, cx + .13], y0: G - .006, y1: .15, cw: .011, z: -.135, col: P.cols, trans: .3, w: .8, ppm: 2600 }); S.add(cols);
  const floor = ground(S, -.12, P.floor, G + .001, .0006, .2, 1, .12, { rim: .35 });
  const steps = [[.082, .012, -.112], [.098, .008, -.098], [.7, .004, -.09]].map(([w, y, z], i) => lay(S, { w, h: .05, x: cx, y: G + y - .025, z, col: P.step, trans: .12, ppm: w > .5 ? 2400 : 4000, finish: { rim: .6, rimPx: 4, under: .3 }, draw: x => x.fillRect(-w / 2, -.025, w, .05) }));
  const T = throne(S.U, { col: P.throne }); T.g.position.set(cx, G + .012, -.106); S.scene.add(T.g);
  const front = ground(S, -.045, P.front, G - .019, .003, .3, .6, .02, { rim: .3 });
  const recolor = (A, B, k) => { tint(wall, mixc(A.wall, B.wall, k)); tint(cols, mixc(A.cols, B.cols, k)); tint(floor, mixc(A.floor, B.floor, k)); steps.forEach(s => tint(s, mixc(A.step, B.step, k))); T.tint(mixc(A.throne, B.throne, k)); tint(front, mixc(A.front, B.front, k)); win.material.color.set(mixc(A.win, B.win, k)); };
  recolor(P, P, 0);
  return { win, wall, cols, floor, steps, T, front, recolor, cx, seat: [cx, G + .012 + T.seatY + .0032] };
}
const hallStage = P => stage({ light: [-.014, .01, -.1], lightR: .16, lightCol: P.lc, key: 1.0, keyCol: '#e6e2f0', amb: .34, ambCol: '#7a86b8', floor: .28 });

// the paper title strip, held in front of the camera
function titleStrip(S, T) {
  const W = .128, Hh = .05, m = lay(S, { w: W, h: Hh, y: .088, z: -.03, col: '#e7d4a8', trans: .35, shadow: false, recv: false, ppm: 9000, finish: { rim: .3, under: .2 }, draw: x => {
    x.beginPath(); x.roundRect(-W / 2 + .001, -Hh / 2 + .001, W - .002, Hh - .002, .002); x.fill();
    cut(x, () => { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.font = '800 100px Cinzel'; const k = Math.min(.0135, .115 / (x.measureText(T.top).width / 100)); x.restore();
      text(x, T.top, 0, .0062, k, 'Cinzel', { weight: 800, fill: '#000' }); text(x, T.sub, 0, -.0125, .0105, 'Playfair', { weight: 'italic 500', fill: '#000' }); });
  }, glowDraw: x => { x.fillStyle = '#fff'; x.fillRect(-W / 2, -Hh / 2, W, Hh); }, glow: .55, glowCol: '#e7d4a8', glowRes: .2 });
  const bk = lay(S, { w: W, h: Hh, z: -.032, col: '#0b0d1c', trans: 0, shadow: false, recv: false, ppm: 3000, finish: { rim: 0, under: 0 }, draw: x => x.fillRect(-W / 2 + .002, -Hh / 2 + .002, W - .004, Hh - .004) });
  return t => { const r = ss(seg(t, T.in, T.in + .4)) * (1 - ss(seg(t, T.out - .4, T.out))), cz = S.cam.position.z + .03, k = cz / .55; m.scale.setScalar(k); m.position.x = S.cam.position.x; m.position.y = S.cam.position.y + .4617 * cz / 2 * .6; m.material.userData.u.uClip.value.set(m.position.x, m.position.y, .085 * r * k, 0); m.visible = r > .002; bk.scale.copy(m.scale); bk.position.x = m.position.x; bk.position.y = m.position.y; bk.material.userData.u.uClip.value.copy(m.material.userData.u.uClip.value); bk.visible = m.visible; };
}

// S1 the hook: a very small king on a very large throne; Clawd walks up to the foot of it
export function S1(E) {
  const { H } = E, S = hallStage(DIM), R = hall(S, DIM), K = childFront(S.U, { h: .042, z: R.T.g.position.z + .0045, col: FIG, rim: .75 }); S.scene.add(K.g);
  const C = clawd(S.U, { u: .0026, z: -.062 }); S.scene.add(C.g);
  const sh = shaft(S, { x: .079, y: .175, z: -.1045, w: .08, h: .3, ang: -.42, col: '#b9c6f0' }), D = motes(S, 40, .1, .14, -.09, 4, '#cfd8f8'), title = titleStrip(S, E.TITLE);
  return { S, update(t) {
    const k = eio(seg(t, H.l02 - .3, H.l03 + .1)), d = lerp(lerp(.645, .625, seg(t, 0, H.l02)), .5, k), cx = lerp(.004, .008, k); shot(S, cx, camY(G, .64, d), d, t);
    const w = eo(seg(t, -.5, 1.5)), up = ss(seg(t, H.l02 - .1, H.l02 + .5));
    K.set({ x: R.seat[0], y: R.seat[1], swing: .22, t, rot: Math.sin(t * .9) * .015 });
    C.set({ x: lerp(.075, .043, w), y: G - .004, walk: t * 13, stride: .38 * (1 - seg(t, 1.2, 1.5)), look: -.9, blink: blinkAt(t, 3.1, .6), aL: .75 * up * (1 - .6 * ss(seg(t, H.l02 + 1.3, H.l02 + 1.9))), k: 1.1 });
    const L = ss(seg(t, H.l02 - .2, H.l02 + 1)); sh.userData.set(lerp(.1, .3, L)); D.set(t, .35 * L, .01, .0); setL(S, R.cx, .01, .16, lerp(.85, 1.25, L)); S.key.intensity = lerp(.95, 1.25, L);
    title(t); this._f = fsOf(S, -.09);
  }, post() { return { focus: this._f, aper: 5, maxCoc: 4, bloom: blo(.36, 1.05) }; }, grade() { return { vig: .48 }; } };
}

// S2 the small feet do not reach the step; Clawd shakes his head: no, he was not the youngest
export function S2(E) {
  const { H } = E, S = hallStage(DIM), R = hall(S, DIM), K = childFront(S.U, { h: .042, z: R.T.g.position.z + .0045, col: FIG, rim: .8 }); S.scene.add(K.g);
  const C = clawd(S.U, { u: .0024, z: -.066 }); S.scene.add(C.g);
  const sh = shaft(S, { x: .079, y: .175, z: -.1045, w: .08, h: .3, ang: -.42, col: '#b9c6f0' });
  return { S, update(t) {
    const d = lerp(.405, .385, seg(t, E.T0, E.T0 + E.dur + .4)), cx = .005; shot(S, cx, camY(G, .665, d), d, t, .0002);
    K.set({ x: R.seat[0], y: R.seat[1], swing: .3, t });
    const no = seg(t, H.no - .12, H.no + .5); C.set({ x: .029, y: G - .003, look: no > 0 && no < 1 ? Math.sin(no * TAU * 1.5) : lerp(-.8, 0, seg(t, H.no - .4, H.no - .15)), rot: Math.sin(no * TAU * 1.5) * .04 * (1 - no), blink: blinkAt(t, 3.6, 1.2), k: 1.1 });
    const dim = ss(seg(t, H.no, H.no + .5)); sh.userData.set(.3 * (1 - dim)); setL(S, R.cx, .01, .15, lerp(1.25, .6, dim)); S.key.intensity = lerp(1.25, .7, dim); this._f = fsOf(S, -.095);
  }, post() { return { focus: this._f, aper: 7, maxCoc: 5, bloom: blo(.36, 1.05) }; }, grade() { return { vig: .5 }; } };
}

// S3 Joás, seven years old: the temple by night, a narrow door half open and a small figure in it
export function S3(E) {
  const { H } = E, S = stage({ light: [.02, -.03, -.1], lightR: .11, lightCol: '#ffcf8c', key: .8, keyCol: '#a8b8e8', amb: .3, ambCol: '#5a6aa8', floor: .2 });
  const back = S.add(skyPanel({ w: .3, h: .3, y: -.01, z: -.19, stops: [[0, '#ffd890'], [1, '#e8a860']] }));
  const X = .02, dw = .04, wall = lay(S, { w: .7, h: .4, y: .09, z: -.15, col: '#2a3462', trans: .5, ppm: 2800, finish: { rim: .45 }, draw: x => { x.translate(0, -.09); x.fillRect(-.35, -.11, .7, .4); x.fillStyle = '#828282'; for (let y = G, i = 0; y < .29; y += .015, i++) { x.fillRect(-.35, y, .7, .0008); for (let u = -.35 + (i % 2) * .014; u < .35; u += .028) x.fillRect(u, y, .0008, .015); } cut(x, () => { x.fillRect(X - dw / 2, G - .004, dw, .076); x.beginPath(); x.arc(X, G + .072, dw / 2, 0, TAU); x.fill(); }); } });
  const door = leaf(S.U, { W: dw, y0: G - .002, y1: G + .08, z: -.147, side: -1, col: '#1a2146', trans: .2 }); door.position.x = X - dw / 2; S.add(door);
  S.add(colonnade(S.U, { xs: [-.115, -.062, .068, .12], y0: G - .006, y1: .13, cw: .013, z: -.115, col: '#222b56', trans: .12, w: .6, ppm: 3000 }));
  ground(S, -.13, '#1b2348', G + .001, .0006, .2, 1, .3); ground(S, -.1, '#151b3a', G - .005, .0008, .2, 1, .1); ground(S, -.045, '#070a18', G - .02, .003, .3, .6, .02, { rim: .3 });
  const J = childStand(S.U, { h: .046, z: -.126, col: FIG }); S.scene.add(J.g);
  const pool = glow(.1, .024, '#ffc27a'); pool.position.set(X, G - .001, -.099); S.add(pool);
  const C = clawd(S.U, { u: .0023, z: -.08 }); S.scene.add(C.g);
  return { S, update(t) {
    const k = seg(t, E.T0 - .3, E.T0 + E.dur + .3), d = lerp(.52, .46, k), cx = lerp(-.022, .002, eio(k)); shot(S, cx, camY(G, .64, d), d, t);
    const op = eio(seg(t, H.l04 - .1, H.l04 + 1.1)); door.rotation.y = -lerp(.35, 1.45, op); pool.userData.set(lerp(.12, .5, op)); setL(S, X, -.02, .11, lerp(.5, 1.2, op));
    const w = eo(seg(t, H.l04 + .1, H.l04 + 1.7)); J.set({ x: X + lerp(.012, .001, w), y: G + .002, walk: t * 8, stride: .22 * (1 - seg(t, H.l04 + .9, H.l04 + 1.5)) });
    C.set({ x: -.036, y: G - .008, look: .9, blink: blinkAt(t, 3.2, .4), k: 1.05 }); this._f = fsOf(S, -.12);
  }, post() { return { focus: this._f, aper: 5, maxCoc: 4, bloom: blo(.4, 1.0) }; }, grade() { return { vig: .52 }; } };
}

// S4 six years hidden: a small stone chamber; a single thread of light crosses it again and again; the child sits still
export function S4(E) {
  const { H } = E, S = stage({ light: [.0, -.03, -.1], lightR: .07, lightCol: '#ffdca8', key: .55, keyCol: '#a8b8e8', amb: .2, ambCol: '#5a6aa8', floor: .1 });
  const brick = (z, col, tr, hole, seed) => lay(S, { w: .5, h: .4, y: .06, z, col, trans: tr, ppm: 3200, finish: { rim: .6, rimPx: 4, under: .4 }, draw: x => { x.translate(0, -.06); x.fillRect(-.25, -.14, .5, .4); const R = mulberry(seed); x.fillStyle = '#7a7a7a'; for (let y = -.14, i = 0; y < .26; y += .0135, i++) { x.fillRect(-.25, y, .5, .0008); for (let u = -.25 + R() * .02; u < .25; u += .018 + R() * .014) x.fillRect(u, y, .0008, .0135); } if (hole) cut(x, () => hole(x)); } });
  const slit = [.044, .058]; S.add(skyPanel({ w: .1, h: .1, x: slit[0], y: slit[1], z: -.17, stops: [[0, '#fff0cc'], [1, '#ffd890']], gain: 1.5 }));
  brick(-.15, '#333c66', .55, x => x.fillRect(slit[0] - .0022, slit[1] - .012, .0044, .024), 3);
  ground(S, -.125, '#1e264a', G + .001, .0006, .2, 1, .12, { rim: .4 });
  // stored jars, the quiet things of a storeroom
  for (const [jx, s, z] of [[.044, .034, -.118], [.062, .028, -.112], [.03, .024, -.114]]) lay(S, { w: s, h: s * 1.1, x: jx, y: G + s * .5, z, col: '#3e4876', trans: .12, ppm: 6000, finish: { rim: .9, under: .35 }, draw: x => { x.translate(0, -s * .5); x.beginPath(); x.moveTo(-s * .15, 0); x.bezierCurveTo(-s * .44, s * .16, -s * .46, s * .56, -s * .17, s * .72); x.lineTo(-s * .12, s * .84); x.lineTo(-s * .16, s * .95); x.lineTo(s * .16, s * .95); x.lineTo(s * .12, s * .84); x.lineTo(s * .17, s * .72); x.bezierCurveTo(s * .46, s * .56, s * .44, s * .16, s * .15, 0); x.closePath(); x.fill(); } });
  const J = childFloor(S.U, { h: .054, z: -.1 }); J.position.x = -.004; J.position.y += G - .003; S.add(J);
  const side = z => s => lay(S, { w: .14, h: .4, x: s * (z > -.07 ? .122 : .128), y: .06, z, col: z > -.07 ? '#0b0f22' : '#161d3c', trans: .05, ppm: 2600, finish: { rim: .55, rimPx: 4 }, draw: x => { const R = mulberry(s + 9); for (let y = -.2; y < .2; y += .02) { const e = R() * .008; if (s < 0) x.fillRect(-.07, y, .13 + e, .0202); else x.fillRect(-.06 - e, y, .13 + e, .0202); } } });
  [-1, 1].forEach(side(-.088)); [-1, 1].forEach(side(-.05));
  ground(S, -.045, '#05070f', G - .02, .003, .3, .6, .02, { rim: .3 });
  const back = glow(.08, .08, '#b88f58', 1.6); back.position.set(.004, G + .03, -.122); S.add(back);   // the little light that the wall gives back, behind the child
  const th = shaft(S, { x: slit[0], y: slit[1], z: -.096, w: .012, h: .19, col: '#ffe6b0' }), D = motes(S, 46, .06, .1, -.092, 7), pool = glow(.03, .008, '#ffdf9c'); S.add(pool);
  const C = clawd(S.U, { u: .0019, z: -.082, glow: .5 }); S.scene.add(C.g);
  return { S, update(t) {
    const k = seg(t, E.T0, E.T0 + E.dur + .5), d = lerp(.5, .43, eio(k)); shot(S, .0, camY(G, .64, d), d, t, .0002);
    const p = seg(t, E.T0 - .2, H.l05 + 2.4), x = lerp(-.008, .034, .5 - .5 * Math.cos(TAU * 1.5 * p)), pulse = .75 + .25 * Math.cos(TAU * 6 * p);   // six soft pulses: six years
    const cz = S.cam.position.z, f = (cz + .0965) / (cz + .17), ox = S.cam.position.x + (slit[0] - S.cam.position.x) * f, oy = S.cam.position.y + (slit[1] - .01 - S.cam.position.y) * f;   // the thread starts at the slit as the camera sees it
    th.position.set(ox, oy, -.0965); th.rotation.z = Math.atan2(x - ox, oy - G); th.scale.y = Math.hypot(x - ox, oy - G) / .172; th.userData.set(1.0 * pulse); pool.position.set(x, G + .001, -.095); pool.userData.set(.8 * pulse); D.set(t, .5 * pulse, -.002, -.015);
    const near = Math.exp(-Math.pow((x - .0) / .018, 2)); back.userData.set(.22 + .22 * near); setL(S, x * .6, -.03, .07, .65 + .55 * near);
    C.set({ x: -.036, y: G - .009, look: .85, blink: blinkAt(t, 3.3, .8), tuck: .25, k: lerp(.75, .95, near) }); this._f = fsOf(S, -.1);
  }, post() { return { focus: this._f, aper: 6, maxCoc: 5, bloom: blo(.42, .98) }; }, grade() { return { vig: .55 }; } };
}

// a standing lamp beside the throne
const standLamp = (S, x, s = .02) => { const y = G + .043; lay(S, { w: .012, h: .05, x: x, y: G + .021, z: -.0885, col: '#7c869e', trans: .1, ppm: 6000, finish: { rim: .6 }, draw: c => { c.fillRect(-.0009, -.02, .0018, .04); c.fillRect(-.0045, -.022, .009, .003); c.fillRect(-.005, .019, .01, .002); } }); const l = oilLamp(S.U, { s, z: -.088, col: '#8a94ac' }); l.g.position.set(x - s * .1, y + s * .26, -.088); S.scene.add(l.g); return l; };
// S5 Manasés, twelve: the same room, cold. The lamps go out, the window closes, Clawd draws back
export function S5(E) {
  const { H } = E, S = hallStage(COLD), R = hall(S, COLD), K = childFront(S.U, { h: .057, z: R.T.g.position.z + .0045, col: '#04060d', rim: .55, crownCol: '#8a8f9c' }); S.scene.add(K.g);
  const lamps = [standLamp(S, R.cx - .039), standLamp(S, R.cx + .046)];
  const C = clawd(S.U, { u: .0022, z: -.062 }); S.scene.add(C.g);
  const shut = [-1, 1].map(s => lay(S, { w: .042, h: .15, x: 0, y: .0, z: -.172, col: '#0c1120', trans: .1, ppm: 3000, finish: { rim: .4 }, draw: x => x.fillRect(-.021, -.075, .042, .15) }));
  return { S, update(t) {
    const d = lerp(.53, .6, eio(seg(t, E.T0, E.T0 + E.dur))); shot(S, .001, camY(G, .64, d), d, t, .0002);
    const off = i => 1 - ss(seg(t, H.apaga + i * .3, H.apaga + i * .3 + .35)), o0 = off(0), o1 = off(1), dark = ss(seg(t, H.apaga, H.apaga + 1));
    lamps[0].set(o0, t); lamps[1].set(o1, t + 3); shut.forEach((m, i) => { m.position.x = R.cx + (i ? 1 : -1) * lerp(.062, .0155, eio(seg(t, H.apaga - .2, H.apaga + 1.0))); });
    R.win.material.color.set(mixc(COLD.win, '#1c2438', dark)); K.set({ x: R.seat[0], y: R.seat[1] - .001, rot: .05, swing: 0, t }); setL(S, R.cx, 0, .15, lerp(1.15, .65, dark), COLD.lc); S.key.intensity = lerp(1.15, .85, dark); S.key.color.set('#b8c8e8'); S.amb.intensity = lerp(.44, .38, dark);
    const bk = ss(seg(t, H.apaga + .1, H.apaga + .8)); C.set({ x: lerp(.043, .05, bk), y: G - .004, walk: t * 12, stride: .3 * Math.sin(Math.PI * bk), look: -.9, tuck: .35 * bk, blink: blinkAt(t, 2.9, .3), k: lerp(1, .7, dark) }); this._d = dark; this._f = fsOf(S, -.095);
  }, post() { return { focus: this._f, aper: 5, maxCoc: 4, bloom: blo(.36, 1.0) }; }, grade() { return { vig: .52, sat: lerp(.9, .72, this._d), gain: [.95, 1, 1.08] }; } };
}

// S6 back to Josías: the room warms; he has come down from the throne and stands in the light. Silence 1 lives here
export function S6(E) {
  const { H } = E, S = hallStage(WARM), R = hall(S, DIM), K = childStand(S.U, { h: .047, z: -.086, col: FIGW, king: true, crownCol: '#e8bc60' }); S.scene.add(K.g);
  const C = clawd(S.U, { u: .0022, z: -.064 }); S.scene.add(C.g);
  const sh = shaft(S, { x: .08, y: .115, z: -.0868, w: .06, h: .22, ang: -.36, col: '#ffdf9c' }), D = motes(S, 60, .09, .13, -.08, 3), pool = glow(.07, .016, '#ffdf9c'); pool.position.set(.013, G + .003, -.0866); S.add(pool);
  return { S, update(t) {
    const q = ss(seg(t, H.l07 - .1, H.l07 + 1.1)), d = lerp(.55, .44, eio(seg(t, E.T0, H.s1 + .5))), cx = lerp(.0, -.003, q); shot(S, cx, camY(G, .64, d), d, t, t > H.s1 ? .0001 : .0003);
    R.recolor(DIM, WARM, q); setL(S, .0, .01, lerp(.14, .24, q), lerp(.7, 1.2, q), mixc(DIM.lc, WARM.lc, q)); S.key.intensity = lerp(.7, 1.35, q); S.key.color.set(mixc('#c8d0f0', '#ffeccc', q)); S.amb.color.set(mixc('#7a86b8', '#b8a078', q)); S.amb.intensity = lerp(.3, .42, q); S.U.uFloor.value = lerp(.2, .4, q);
    const r = ss(seg(t, H.recto - .4, H.recto + .5)); sh.userData.set(.12 * q + .5 * r); pool.userData.set(.5 * r); D.set(t, .5 * r, .015, -.01);
    const w = eo(seg(t, E.T0 - .2, H.recto)); K.set({ x: lerp(-.01, .012, w), y: G + .0036, walk: t * 8, stride: .22 * (1 - seg(t, H.recto - .6, H.recto - .1)) });
    C.set({ x: -.0335, y: G - .004, look: .9, blink: t > H.s1 ? blinkAt(t, 9, 0) : blinkAt(t, 3.4, 1), k: 1.05 }); this._f = fsOf(S, -.086);
  }, post() { return { focus: this._f, aper: 6, maxCoc: 5, bloom: blo(.36, 1.05) }; }, grade() { return { vig: .42 }; } };
}

// S7 twenty-six: the temple under repair, scaffolds, stones going up; the grown king points, Clawd looks up
export function S7(E) {
  const S = stage({ light: [.02, .05, -.1], lightR: .3, lightCol: '#ffe2ac', key: 1.45, keyCol: '#fff0d6', amb: .42, ambCol: '#c0b090', floor: .5 });
  S.add(skyPanel({ w: 1.2, h: .9, y: .08, z: -.2, stops: [[0, '#b7ac94'], [.45, '#ecd9a8'], [.75, '#fbe9bc'], [1, '#e2c58c']] }));
  const fac = lay(S, { w: .22, h: .24, x: .02, y: G + .11, z: -.15, col: '#a08c62', trans: .35, ppm: 4200, finish: { rim: .55, under: .35 }, draw: x => { x.translate(0, -.11);
    x.fillRect(-.075, -.01, .15, .09); x.fillRect(-.075, .08, .05, .016); x.fillRect(-.075, .096, .03, .012); x.fillRect(.02, .08, .055, .024); x.fillRect(.045, .104, .03, .014); x.fillRect(-.0165, .08, .036, .008);   // unfinished top edge
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#7c7c7c'; for (let y = 0, i = 0; y < .118; y += .0118, i++) { for (let u = -.075 + (i % 2) * .008; u < .075; u += .017) x.fillRect(u, y, .0006, .0118); x.fillRect(-.075, y, .15, .0006); }
    x.globalCompositeOperation = 'source-over'; cut(x, () => { x.fillRect(-.014, -.01, .028, .056); x.beginPath(); x.arc(0, .046, .014, 0, TAU); x.fill(); for (const s of [-1, 1]) x.fillRect(s * .045 - .004, .04, .008, .018); }); } });
  const sc = lay(S, { w: .2, h: .2, x: .02, y: G + .08, z: -.138, col: '#5c4a2a', trans: .1, ppm: 5000, finish: { rim: .5 }, draw: x => { x.translate(0, -.08); for (const u of [-.082, -.05, -.02, .02, .05, .082]) x.fillRect(u - .0008, -.01, .0016, .135); for (const y of [.032, .066, .1]) x.fillRect(-.088, y, .176, .002); x.lineWidth = .001; for (const [a, b, c, e] of [[-.082, .002, -.05, .032], [.05, .032, .082, .002], [-.05, .068, -.02, .1], [.02, .1, .05, .068]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(c, e); x.stroke(); } } });
  const wk = [[-.02, .102, 0], [.044, .034, 1], [-.062, .068, 0], [.034, .068, 1]].map(([x, y, f], i) => { const m = human(S.U, { h: .024, z: -.134, col: '#33260f', rim: .5 }); S.scene.add(m.g); return { m, x: x + .02, y: G + y, f, i }; });
  const rope = lay(S, { w: .003, h: .2, x: .0, y: 0, z: -.1315, col: '#4a3a1e', trans: .1, ppm: 6000, shadow: false, finish: { rim: .3 }, draw: x => x.fillRect(-.0005, -.1, .001, .2) });
  const blk = lay(S, { w: .018, h: .014, z: -.131, col: '#c8b080', trans: .25, ppm: 8000, finish: { rim: .6, under: .4 }, draw: x => x.fillRect(-.0085, -.006, .017, .012) });
  ground(S, -.12, '#7a6438', G + .001, .0014, .16, 1, .15); ground(S, -.1, '#5a4826', G - .004, .002, .24, 2, .1);
  for (const [bx, by] of [[.052, 0], [.064, 0], [.058, .0095]]) lay(S, { w: .013, h: .011, x: bx, y: G + by, z: -.097, col: '#a8925e', trans: .2, ppm: 8000, finish: { rim: .6, under: .4 }, draw: x => x.fillRect(-.0058, -.0046, .0116, .0092) });
  ground(S, -.045, '#17100a', G - .019, .003, .3, .6, .02, { rim: .35 });
  const K = crowned(S.U, human(S.U, { h: .076, z: -.086, col: FIGW, rim: .8 }), .076); S.scene.add(K.g);
  const C = clawd(S.U, { u: .0024, z: -.064, glow: .45 }); S.scene.add(C.g);
  return { S, update(t) {
    const k = seg(t, E.T0 - .2, E.T0 + E.dur + .2), d = lerp(.52, .56, k), cx = lerp(-.006, .014, eio(k)); shot(S, cx, camY(G, .64, d) + .004 * k, d, t);
    wk.forEach(({ m, x, y, f, i }) => { m.set({ x: x + Math.sin(t * .9 + i) * .002, y, a: 1.0 + Math.sin(t * 6 + i * 1.9) * .55 }); if (f) m.g.scale.x = -1; });
    const up = seg(t, E.T0, E.T0 + E.dur + .3), y = lerp(-.045, .03, eio(up)); blk.position.set(.02 + Math.sin(t * 2.2) * .001, y, -.131); blk.rotation.z = Math.sin(t * 2.2) * .03; rope.position.set(.02, y + .105, -.1315);
    K.set({ x: -.024, y: G - .003, a: lerp(.2, 1.75, ss(seg(t, E.T0 + 1.05, E.T0 + 1.7))) });
    C.set({ x: .042, y: G - .005, look: lerp(-.8, .3, ss(seg(t, E.T0 + 1.2, E.T0 + 1.7))), blink: blinkAt(t, 3.1, .4), k: 1 }); setL(S, lerp(-.03, .05, k), .05, .3, 1.1); this._f = fsOf(S, -.095);
  }, post() { return { focus: this._f, aper: 5, maxCoc: 4, bloom: blo(.3, 1.15) }; }, grade() { return { vig: .4 }; } };
}

// S8 the find: three sheets of masonry slide apart like teeth; behind the last one, in a niche, the scroll
export function S8(E) {
  const { H } = E, S = stage({ light: [0, -.01, -.1], lightR: .1, lightCol: '#ffd890', key: 1.0, keyCol: '#ffe8c8', amb: .3, ambCol: '#a08c70', floor: .25 });
  const NY = -.006; S.add(skyPanel({ w: .5, h: .4, z: -.18, stops: [[0, '#241a10'], [1, '#3a2a18']] }));
  const halo = glow(.13, .13, '#ffcf80', 1.5); halo.position.set(0, NY, -.17); S.add(halo);
  lay(S, { w: .5, h: .36, y: .03, z: -.155, col: '#7a6238', trans: .5, ppm: 3000, finish: { rim: .7, rimPx: 5 }, draw: x => { x.fillRect(-.25, -.18, .5, .36); cut(x, () => { x.beginPath(); x.roundRect(-.026, NY - .03 - .018, .052, .04, [.001, .001, .018, .018]); x.fill(); }); } });
  const roll = scrollRoll(S.U, { len: .036, r: .0052, z: -.15, col: '#ecd9a8', glow: .5 }); roll.position.set(0, NY - .0125, -.15); S.add(roll);
  const Z = [-.142, -.124, -.106], CO = ['#8a7044', '#6c5636', '#4c3c26'], W = Z.map((z, i) => [-1, 1].map(side => { const m = masonry(S.U, { side, z, col: CO[i], seed: i * 3 + side + 5 }); S.add(m); return m; }));
  ground(S, -.09, '#33271a', G - .004, .0012, .2, 1, .08); ground(S, -.045, '#120c07', G - .02, .003, .3, .6, .02, { rim: .3 });
  const P = human(S.U, { h: .078, z: -.082, col: '#100a06', rim: .85 }); S.scene.add(P.g);
  const rays = [-.5, -.18, .16, .48].map((a, i) => { const m = shaft(S, { x: 0, y: NY - .01, z: -.1, w: .03, h: .15, ang: Math.PI + a * 1.5, col: '#ffd890' }); return m; });
  const C = clawd(S.U, { u: .0024, z: -.066 }); S.scene.add(C.g);
  return { S, update(t) {
    const d = lerp(.51, .45, eio(seg(t, E.T0, E.T0 + E.dur + .5))); shot(S, 0, camY(G, .655, d), d, t);
    W.forEach((p, i) => { const o = eio(seg(t, H.l09 + .0 + (2 - i) * .22, H.l09 + .75 + (2 - i) * .22)); p.forEach((m, j) => { m.position.x = (j ? 1 : -1) * (.08 + o * lerp(.026, .036, i / 2)); }); });
    const l = ss(seg(t, H.libro - .1, H.libro + .8)); halo.userData.set(.55 * l); rays.forEach((m, i) => m.userData.set(.2 * l * (.8 + .2 * Math.sin(t * 1.7 + i * 2)))); roll.material.emissiveIntensity = .06 + .3 * l; setL(S, 0, NY, lerp(.05, .13, l), lerp(.6, 1.3, l)); S.key.intensity = lerp(.95, 1.25, l);
    P.set({ x: -.043, y: G - .006, a: lerp(.25, 1.2, ss(seg(t, H.l09 + .1, H.l09 + .9))) }); C.set({ x: .034, y: G - .007, look: -.8, lookY: 1, aL: .7 * ss(seg(t, H.libro, H.libro + .4)), blink: t > H.libro - .2 && t < H.libro ? .15 : 1, k: 1.05 }); this._f = fsOf(S, lerp(-.09, -.145, l));
  }, post() { return { focus: this._f, aper: 5, maxCoc: 4, bloom: blo(.38, 1.02) }; }, grade() { return { vig: .5 }; } };
}

// S9 they read it to him and he tears his mantle; silence 2: nothing moves but the light, which draws in
export function S9(E) {
  const { H } = E, S = hallStage(WARM), DUSK = { win: '#e0b888', wall: '#6c5e82', cols: '#84749a', floor: '#2e2740', step: '#40375a', throne: '#8e7660', front: '#0b0812', lc: '#ffcf98' }, cx0 = .008, R = hall(S, DUSK, { cx: cx0 });
  const K = kingFront(S.U, { h: .08, z: -.084 }); S.scene.add(K.g);
  const Sh = human(S.U, { h: .07, z: -.082, col: '#0a0812', rim: .8, two: true }); S.scene.add(Sh.g);
  const bk = scrollOpen(S.U, { w: .022, h: .0105 }); bk.position.set(-.0215, G + .036, -.0805); S.add(bk);
  const C = clawd(S.U, { u: .0019, z: -.062 }); S.scene.add(C.g);
  const spot = glow(.12, .14, '#ffcf90', 1.7); spot.position.set(cx0, G + .05, -.1); S.add(spot);
  return { S, update(t) {
    const d = lerp(lerp(.54, .5, seg(t, E.T0, H.rasga)), .465, eio(seg(t, H.rasga - .1, H.s2 + 1.1))), cx = lerp(-.0, .0005, seg(t, H.rasga, H.s2 + 1)); shot(S, cx, camY(G, .645, d), d, t, t > H.s2 ? .0001 : .0003);
    const tr = eo(seg(t, H.rasga + .08, H.rasga + .65)), hold = lerp(lerp(.45, .66, ss(seg(t, H.rasga - .55, H.rasga - .05))), .12, tr);
    K.set({ x: cx0, y: G, torn: tr, hold, bow: ss(seg(t, H.rasga + .4, H.s2 + .3)) });
    Sh.set({ x: -.04, y: G - .002, a: 1.0 }); const q = ss(seg(t, H.s2 - .1, H.s2 + 1.0));
    bk.material.emissiveIntensity = lerp(.3, .5, q); setL(S, lerp(cx0, -.0, q), lerp(.0, -.02, q), lerp(.18, .07, q), lerp(1.15, 1.0, q), DUSK.lc); S.key.intensity = lerp(1.15, .75, q); S.key.color.set('#f4dcd0'); S.amb.color.set('#9080a8'); S.amb.intensity = lerp(.36, .24, q); spot.userData.set(lerp(.16, .3, q));
    C.set({ x: .0405, y: G - .006, look: -.8, blink: t > H.s2 ? 1 : blinkAt(t, 3.7, .2), tuck: .25, k: lerp(1, .8, q) }); this._f = fsOf(S, -.083);
  }, post() { return { focus: this._f, aper: 6, maxCoc: 5, bloom: blo(.38, 1.02) }; }, grade() { return { vig: .5 }; } };
}

// —— the assembly: the court of the temple, the king on a step beside a column, three paper screens closed behind him, the people in rows ——
const EVE = { wall: '#3a3a66', cols: '#4a4a7c', step: '#383862', floor: '#24244a', front: '#090a18', doors: ['#2c2d56', '#353664', '#404274'], rows: ['#4c5094', '#373b76', '#232654'] };
const LIT = { wall: '#c8a660', cols: '#e6c274', step: '#8a6a36', floor: '#6a4e26', front: '#1c1208', doors: ['#ecc878', '#deb464', '#caa052'], rows: ['#5a3f1c', '#3e2a12', '#261908'] };
const DW = .044;
function assembly(S) {
  const back = S.add(skyPanel({ w: .5, h: .5, y: .04, z: -.26, stops: [[0, '#fff0c4'], [.5, '#fff7de'], [1, '#ffdc94']], gain: 1.25 }));
  const y1 = G + .15, wall = lay(S, { w: .8, h: .46, y: .12, z: -.13, col: EVE.wall, trans: .4, ppm: 2600, finish: { rim: .45 }, draw: x => { x.translate(0, -.12); x.fillRect(-.4, -.11, .8, .46); x.fillStyle = '#828282'; for (let y = G, i = 0; y < .34; y += .016, i++) { x.fillRect(-.4, y, .8, .0007); for (let u = -.4 + (i % 2) * .015; u < .4; u += .03) x.fillRect(u, y, .0007, .016); } cut(x, () => { x.fillRect(-DW, G - .004, 2 * DW, y1 - G - .03); x.beginPath(); x.ellipse(0, y1 - .034, DW, .034, 0, 0, TAU); x.fill(); }); } });
  const Zd = [-.204, -.191, -.178], doors = Zd.map((z, i) => [-1, 1].map(side => { const m = leaf(S.U, { W: DW + .008, y0: G - .004, y1: y1 + .016, z, side, col: EVE.doors[i], trans: .45 }); m.position.x = side * (DW + .008); S.add(m); return m; }));
  const cols = colonnade(S.U, { xs: [-.125, -.063, .063, .125], y0: G - .006, y1: .125, cw: .013, z: -.118, col: EVE.cols, trans: .3, w: .8, ppm: 2800 }); S.add(cols);
  const floor = ground(S, -.115, EVE.floor, G + .001, .0006, .2, 1, .12, { rim: .35 });
  const steps = [[.07, .02, -.108], [.09, .012, -.104], [.11, .005, -.1]].map(([w, y, z]) => lay(S, { w, h: .06, y: G + y - .03, z, col: EVE.step, trans: .12, ppm: 4000, finish: { rim: .65, rimPx: 4 }, draw: x => x.fillRect(-w / 2, -.03, w, .06) }));
  const K = kingFront(S.U, { h: .07, z: -.107, rim: .8 }); S.scene.add(K.g);
  const bk = scrollOpen(S.U, { w: .026, h: .0125 }); S.add(bk);
  // from the smallest to the greatest: each row climbs from the children in the middle to the grown men at the sides
  const mkRow = (z, base, seed, h0, h1, step, w) => { const Rr = mulberry(seed); return [-1, 1].map(side => { const ps = []; for (let i = 0, u = step * .5; u < w; u += step * (.9 + Rr() * .25), i++) ps.push([side * (u - .08) , lerp(h0, h1, clamp(u / .066)) * (.95 + Rr() * .1), Rr() < .5 ? 1 : 0]); const m = crowdRow(S.U, { ps, z, col: '#111', w: .2, base }); m.userData.x0 = side * .08; S.add(m); return m; }); };
  const rows = [mkRow(-.094, G - .003, 2, .026, .046, .0135, .15), mkRow(-.082, G - .009, 6, .024, .046, .015, .15), mkRow(-.07, G - .017, 11, .022, .047, .0165, .15)];
  const front = ground(S, -.045, EVE.front, G - .024, .003, .3, .6, .02, { rim: .3 });
  const recolor = k => { tint(wall, mixc(EVE.wall, LIT.wall, k)); tint(cols, mixc(EVE.cols, LIT.cols, k)); steps.forEach(s => tint(s, mixc(EVE.step, LIT.step, k))); tint(floor, mixc(EVE.floor, LIT.floor, k)); tint(front, mixc(EVE.front, LIT.front, k)); doors.forEach((p, i) => p.forEach(m => tint(m, mixc(EVE.doors[i], LIT.doors[i], k), 1 + .5 * k))); rows.forEach((p, i) => p.forEach(m => tint(m, mixc(EVE.rows[i], LIT.rows[i], k)))); };
  recolor(0);
  const place = (k, t) => rows.forEach((p, i) => p.forEach((m, j) => { const e = eo(seg(k, i * .12, .76 + i * .12)); m.position.x = m.userData.x0 + (j ? 1 : -1) * (1 - e) * .13; m.position.y = m.userData.y0 + (e < 1 ? Math.abs(Math.sin(t * 7 + i * 2 + j)) * .0012 : 0); }));
  rows.forEach(p => p.forEach(m => { m.userData.y0 = m.position.y; }));
  const open = ks => doors.forEach((p, i) => p.forEach((m, j) => { m.rotation.y = (j ? 1 : -1) * [.88, 1.04, 1.2][i] * ks[i]; }));
  const king = (lift, t) => { K.set({ x: 0, y: G + .02, hold: lerp(.62, .74, lift), bow: .8 * (1 - lift) }); bk.position.set(0, G + .02 + lerp(.036, .041, lift), -.1035); };
  return { back, doors, K, bk, rows, recolor, place, open, king };
}
const asmStage = () => stage({ light: [0, .0, -.1], lightR: .16, lightCol: '#a8aee0', key: 1.05, keyCol: '#dcdcf4', amb: .36, ambCol: '#7a80b8', floor: .3 });

// S10 all the people, small and great, come in from both sides and fill the court
export function S10(E) {
  const { H } = E, S = asmStage(), A = assembly(S), C = clawd(S.U, { u: .0021, z: -.06 }); S.scene.add(C.g);
  return { S, update(t) {
    const k = seg(t, E.T0, E.T0 + E.dur + .2), d = lerp(.54, .6, eio(k)); shot(S, 0, camY(G, .62, d), d, t);
    A.place(seg(t, E.T0 - .5, E.T0 + 2.1), t); A.open([0, 0, 0]); A.king(0, t); A.bk.material.emissiveIntensity = .35 + .15 * k; setL(S, 0, .0, .16, lerp(.8, 1.05, k));
    const w = eo(seg(t, E.T0 - .7, E.T0 + 1.3)); C.set({ x: lerp(.085, .042, w), y: G - .015, walk: t * 13, stride: .36 * (1 - seg(t, E.T0 + 1.1, E.T0 + 1.5)), look: -.8, blink: blinkAt(t, 3.3, .1), k: 1.1 }); this._f = fsOf(S, -.095);
  }, post() { return { focus: this._f, aper: 4, maxCoc: 4, bloom: blo(.36, 1.05) }; }, grade() { return { vig: .48 }; } };
}

// S11 signature: he reads aloud, and the screens open one after another behind the scroll; the light goes through every layer and through the people
export function S11(E) {
  const { H } = E, S = asmStage(), A = assembly(S), C = clawd(S.U, { u: .0021, z: -.06 }); S.scene.add(C.g);
  const halo = glow(.2, .2, '#ffdf9c', 1.7); halo.position.set(0, .012, -.112); S.add(halo);
  const rays = [-1.25, -.8, -.4, 0, .4, .8, 1.25].map(a => shaft(S, { x: 0, y: -.004, z: -.1095, w: .034, h: .24, ang: Math.PI + a, col: '#ffd890' }));
  const low = [-.62, -.3, .02, .32, .64].map(a => shaft(S, { x: 0, y: -.044, z: -.068, w: .024, h: .05, ang: a * 1.5, col: '#ffcf80' }));   // the light between the heads
  return { S, update(t) {
    const a = H.lee, ks = [2, 1, 0].map(i => eio(seg(t, a + i * .22, a + i * .22 + .8))); A.open(ks);
    const w = ss(seg(t, a + .2, a + 1.5)), d = lerp(.55, .47, eio(seg(t, E.T0, a + 2.2))); shot(S, 0, camY(G, .62, d), d, t);
    A.place(1, t); A.king(ss(seg(t, a - .1, a + .5)), t); A.recolor(w); A.bk.material.emissiveIntensity = lerp(.45, .6, ss(seg(t, a, a + .5)));
    halo.userData.set(.16 * w); rays.forEach((r, i) => r.userData.set(.2 * w * (.75 + .25 * Math.sin(t * 1.6 + i * 1.7)))); low.forEach((r, i) => r.userData.set(.2 * w * (.8 + .2 * Math.sin(t * 1.3 + i))));
    A.back.material.color.setScalar(lerp(.9, .95, w)).multiply(col3(mixc('#ffffff', '#ffecc4', w))); setL(S, 0, .0, lerp(.16, .3, w), lerp(1.05, 1.35, w), mixc('#a8aee0', '#ffdc98', w)); S.key.intensity = lerp(1.05, 1.5, w); S.key.color.set(mixc('#dcdcf4', '#ffeccc', w)); S.amb.color.set(mixc('#7a80b8', '#c8a878', w)); S.U.uFloor.value = lerp(.3, .48, w);
    C.set({ x: .04, y: G - .015, look: -.7, blink: t > a + .3 && t < a + .5 ? .2 : 1, k: lerp(1.1, 1.0, w) }); this._w = w; this._f = fsOf(S, -.1);
  }, post() { return { focus: this._f, aper: 4, maxCoc: 4, bloom: blo(lerp(.36, .3, this._w), 1.08) }; }, grade() { return { vig: lerp(.48, .36, this._w) }; } };
}

// S12 echo of S1 in gold: the same small king on the same large throne; the light rests on his chest; Clawd turns to us with the question
export function S12(E) {
  const { H } = E, S = hallStage(GOLD), R = hall(S, GOLD), K = childFront(S.U, { h: .042, z: R.T.g.position.z + .0045, col: FIGW, rim: .85, crownCol: '#a87418' }); S.scene.add(K.g);
  S.key.color.set('#ffeed0'); S.amb.color.set('#c8ac7c'); S.U.uFloor.value = .5;
  const C = clawd(S.U, { u: .0027, z: -.06, glow: .45 }); S.scene.add(C.g);
  const sh = shaft(S, { x: R.cx, y: .13, z: -.1046, w: .075, h: .2, col: '#ffe6a8' }), chest = glow(.017, .017, '#ffb03c', 1.7); chest.position.set(R.seat[0], R.seat[1] + .042 * .24, -.0985); S.add(chest); const D = motes(S, 70, .12, .16, -.09, 9);
  return { S, update(t) {
    const k = eio(seg(t, H.l14 - .5, H.l14 + 1.5)), d = lerp(lerp(.485, .46, seg(t, E.T0, H.l14)), .55, k), cx = lerp(.003, .008, k); shot(S, cx, camY(G, lerp(.655, .64, k), d), d, t);
    const h = ss(seg(t, H.corazon, H.corazon + .8)); sh.userData.set(.16 + .22 * h); chest.userData.set(.8 * h * (.92 + .08 * Math.sin(t * 4))); D.set(t, .4, 0, 0); setL(S, R.cx, .01, .28, 1.0 + .1 * h); S.key.intensity = 1.35; S.amb.intensity = .4;
    K.set({ x: R.seat[0], y: R.seat[1], swing: .18, t });
    const w = eo(seg(t, H.l14 - .7, H.l14 + .5)), turn = ss(seg(t, H.pregunta + .3, H.pregunta + .8)), op = ss(seg(t, H.pregunta + .6, H.pregunta + 1.2));
    C.set({ x: .037 + .003 * w, y: G - .006 + .003 * Math.sin(Math.PI * seg(t, H.pregunta + .3, H.pregunta + .65)), walk: t * 12, stride: .2 * Math.sin(Math.PI * seg(t, H.l14 - .7, H.l14 + .3)), look: lerp(-.9, 0, turn), aR: op * 1.1 + op * .06 * Math.sin(t * 2.4), aL: .15 * op, blink: t > H.pregunta + .3 && t < H.pregunta + .5 ? .15 : blinkAt(t, 2.8, .5), k: 1.05 }); this._f = fsOf(S, -.09);
  }, post() { return { focus: this._f, aper: 4, maxCoc: 4, bloom: blo(.34, 1.12) }; }, grade() { return { vig: .34 }; } };
}
