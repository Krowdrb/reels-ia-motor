// The twelve shots of "Zacarías: mudo hasta que escribió un nombre" (Lucas 1:5–25, 57–66). Each: { S, update(t), post(), grade() }; t in film seconds.
// The holy place: the altar of incense, the lampstand, the table, the veil, violet smoke. Gabriel is only a vertical line of light standing
// to the right of the altar, cut through every layer (no body, no face, no wings); God is only light. Zacarías, Elisabet, the relatives and the
// people are dark, serene silhouettes with a backlit rim. Clawd is a witness, always to one side and smaller. From «mudo» a band of violet smoke
// hangs in the upper third of every shot; on «Juan es su nombre» it burns from inside in holes of light, layer by layer, and the gold comes through.
// Colour: indigo / violet → gold. No orange or terracotta grounds (Clawd is the only strong warm accent).
import * as THREE from 'three';
import { skyPanel, text } from './paper.js';
import { stage, aim } from './stage.js';
import { mulberry, seg, ss, eio, lerp, clamp, TAU } from './lib.js';
import { mk, cut, tint, clawd, human, veiledSeated, waveFill } from './actors.js';

const blo = (s = .34, th = 1.1) => ({ strength: s, radius: .6, threshold: th });
const lay = (S, o) => S.add(mk(S.U, o));
const col3 = c => new THREE.Color(c);
const mixc = (a, b, p) => '#' + col3(a).lerp(col3(b), clamp(p)).getHexString();
const setL = (S, x, y, r, lit, c) => { S.U.uLight.value.x = x; S.U.uLight.value.y = y; S.U.uLightR.value = r; S.U.uLit.value = lit; if (c) S.U.uLightCol.value.set(c); };
const fsOf = (S, z) => S.cam.position.z - z;
const slowBlink = (t, per = 4.2, ph = 0) => 1 - .92 * Math.max(0, 1 - Math.abs(((t + ph) % per) - .18) / .18);
const bob = (t, f, a, p = 0) => Math.sin(t * f + p) * a;
// camera height that puts world height gy at fraction f of the frame from the top, for a level camera at distance d
export const camY = (gy, f, d) => gy - (.5 - f) * .4617 * d;
export const G = -.06;   // the floor line
export { mixc };
const camAt = (S, t, cx, f, d, zr, o = {}) => { const cy = camY(G, f, d) + (o.dy || 0); aim(S.cam, [cx, cy, zr + d, cx, cy, zr], t, { hand: .0003, ...o }); };

// —— light (additive, analytic edges) ——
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

// —— smoke: wavy ribbons of violet paper. A sheet can carry holes that burn (world-space circles with a glowing ember ring) ——
function ribbon(x, { x0, x1, y, amp = .01, len = .12, ph = 0, th = .012, curl = .004 }) {
  const P = [], N = 140;
  for (let i = 0; i <= N; i++) {
    const u = i / N, px = lerp(x0, x1, u), w = th * Math.pow(Math.sin(Math.PI * u), .55) * (.7 + .3 * Math.sin(u * 17 + ph));
    P.push([px, y + amp * Math.sin(px / len * TAU + ph) + curl * Math.sin(px / len * 2.3 * TAU + ph * 1.3), w]);
  }
  x.beginPath(); x.moveTo(P[0][0], P[0][1]);
  for (const [px, cy, w] of P) x.lineTo(px, cy + w / 2);
  for (let i = P.length - 1; i >= 0; i--) x.lineTo(P[i][0], P[i][1] - P[i][2] / 2);
  x.closePath(); x.fill();
}
function wisp(x, { x0, y0, y1, amp = .006, len = .06, ph = 0, th = .006 }) {   // a vertical curl of smoke rising from a point
  const P = [], N = 100;
  for (let i = 0; i <= N; i++) { const u = i / N, py = lerp(y0, y1, u), w = th * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.15 + .04)), .7) * (.4 + .9 * u); P.push([x0 + amp * u * Math.sin(py / len * TAU + ph) * (1 + u), py, w]); }
  x.beginPath(); x.moveTo(P[0][0], P[0][1]);
  for (const [px, py, w] of P) x.lineTo(px + w / 2, py);
  for (let i = P.length - 1; i >= 0; i--) x.lineTo(P[i][0] - P[i][2] / 2, P[i][1]);
  x.closePath(); x.fill();
}
function holey(mesh, n = 7) {
  const mat = mesh.material, ob = mat.onBeforeCompile, ck = mat.customProgramCacheKey;
  const HV = [...Array(n)].map(() => new THREE.Vector4(0, 0, 0, .004)); mesh.userData.holes = HV;
  mat.onBeforeCompile = s => {
    ob(s); s.uniforms.uHoles = { value: HV }; s.uniforms.uEmber = { value: new THREE.Color('#ffc060') };
    s.fragmentShader = s.fragmentShader.replace('uniform vec4 uClip, uGY, uGR;', `uniform vec4 uClip, uGY, uGR; uniform vec4 uHoles[${n}]; uniform vec3 uEmber;`)
      .replace('{ float cd = length(vWP.xy - uClip.xy)', `float hring = 0.;
        for (int i = 0; i < ${n}; i++) { vec4 hh = uHoles[i]; if (hh.z <= 0.) continue;
          float dd = length((vWP.xy - hh.xy) * vec2(1., 1.25)) - hh.z + (texture2D(tCloud, vMapUv * 4.).r - .5) * hh.z * .9;
          if (dd < 0.) discard; hring = max(hring, exp(-dd * dd / (hh.w * hh.w))); }
        { float cd = length(vWP.xy - uClip.xy)`)
      .replace('totalEmissiveRadiance *= uGlowLit;', 'totalEmissiveRadiance *= uGlowLit; totalEmissiveRadiance += uEmber * hring * 2.6;');
  };
  mat.customProgramCacheKey = () => ck() + 'holes' + n;
  return mesh;
}
// a smoke sheet of horizontal ribbons spread between y0 and y1 (world), x0..x1
function smokeSheet(S, { z, col, y0, y1, x0 = -.4, x1 = .4, n = 4, seed = 1, th = .014, trans = .6, holes = 0, amp = .01 }) {
  const R = mulberry(seed), cy = (y0 + y1) / 2, w = x1 - x0, h = y1 - y0 + .06, cx = (x0 + x1) / 2;
  const bands = [...Array(n)].map((_, i) => ({ x0: x0 + R() * w * .2, x1: x1 - R() * w * .2, y: lerp(y0, y1, (i + .3 + R() * .4) / n), amp: amp * (.6 + R() * .8), len: .09 + R() * .1, ph: R() * 6, th: th * (.6 + R() * .8), curl: .003 + R() * .004 }));
  const m = lay(S, { w, h, x: cx, y: cy, z, col, trans, shadow: false, recv: true, ppm: Math.min(2600, 2600 / Math.max(w, h)), finish: { rim: .35, rimPx: 3, under: .2, rimCol: 'rgba(230,215,255,.35)' },
    draw: x => { x.translate(-cx, -cy); for (const b of bands) ribbon(x, b); } });
  if (holes) holey(m, holes);
  m.userData.base = [cx, cy]; m.userData.col = col; return m;
}

// —— Gabriel: a vertical line of light standing at x, one strip in front of each layer (z), revealed back→front; plus the panel behind the veil slit ——
function raya(S, x, zs, { y = G + .36, h = .72, col = '#fff2d8' } = {}) {
  const strips = zs.map((z, i) => { const w = .004 + .0035 * (zs.length - 1 - i); const m = soft(w * 3.2, h, col, { wx: .4, px: 2, wy: .98, py: 10, core: 1.3, cw: .14 }); m.position.set(x, y, z + .0015); S.add(m); return m; });
  const foot = glow(.12, .045, '#ffe6b8', 1.6); foot.position.set(x, G + .002, zs[zs.length - 1] + .002); S.add(foot);
  const halo = glow(.16, .5, '#ffe2b0', 2.2); halo.position.set(x, y, zs[0] - .004); S.add(halo);
  // open: per strip 0..1 (width); k: brightness
  return { strips, foot, halo, set(open, k = 1) { strips.forEach((m, i) => { const o = open[i] ?? 0; m.scale.x = Math.max(.001, o); m.userData.set(k * 1.2 * Math.min(1, o * 3)); }); const mo = Math.max(...open); foot.userData.set(.6 * k * mo); halo.userData.set(.22 * k * mo); } };
}
const stag = (t, a, n = 4, dl = .14, len = .5) => [...Array(n).keys()].map(i => ss(seg(t, a + i * dl, a + len + i * dl)));

// —— the holy place ——
export const VZ = -.22, AX = .008, AZ = -.108, ZX = -.026, ZZ = -.118, RX = .05, CLX = -.05, CLZ = -.094;
const RZS = [-.214, -.19, -.16, -.126, -.088];   // the line of light cuts these layers (back → front)
const SMK = ['#5a4a8e', '#4c3f80', '#3b2f6a', '#2e2558'], SMKW = ['#7a68a8', '#6a5a98', '#6a5a98', '#4a3f78'];
export const TEMPLE = { light: [AX, G + .05, AZ], lightR: .09, lightCol: '#ffcf8a', key: 1.0, keyCol: '#9ea4e8', amb: .34, ambCol: '#4a4a9e', floor: .22 };
export function sanctuary(S, o = {}) {
  const panel = skyPanel({ w: .06, h: 1, x: RX, y: .3, z: VZ - .01, gain: 0, stops: [[0, '#fff6e2'], [1, '#fff1d2']] }); S.add(panel);
  S.add(skyPanel({ w: 1.6, h: 1.4, y: .2, z: VZ - .02, stops: [[0, '#0a0818'], [1, '#0a0818']] }));
  // the veil: a back sheet and a front drape of pleats, both with the thin slit at RX
  lay(S, { w: 1.1, h: .7, y: G + .28, z: VZ, col: '#2a2150', trans: .35, ppm: 1800, finish: { rim: .2, under: .25 }, draw: x => {
    x.fillRect(-.55, -.35, 1.1, .7); cut(x, () => x.fillRect(RX - .0016, -.35, .0032, .7));
  } });
  const R0 = mulberry(4);
  lay(S, { w: 1.1, h: .7, y: G + .28, z: VZ + .006, col: '#3a2e6a', trans: .4, ppm: 1800, finish: { rim: .35, rimPx: 3, under: .35 }, draw: x => {
    x.translate(0, -(G + .28));
    for (let u = -.55; u < .55; u += .024) { if (Math.abs(u + .012 - RX) < .016) continue; const w = .01 + R0() * .006; x.beginPath(); x.moveTo(u, G + .62); x.bezierCurveTo(u + .004, G + .3, u - .003, G + .1, u + .002, G - .08); x.lineTo(u + w + .002, G - .08); x.bezierCurveTo(u + w - .002, G + .1, u + w + .004, G + .3, u + w, G + .62); x.closePath(); x.fill(); }
    x.fillRect(-.55, G + .2, 1.1, .4);
    cut(x, () => x.fillRect(RX - .0016, G - .1, .0032, .8));
  } });
  const smokeFar = [smokeSheet(S, { z: -.2, col: SMK[0], y0: G + .1, y1: G + .34, n: 5, seed: 3, th: .02 }), smokeSheet(S, { z: -.185, col: SMK[1], y0: G + .13, y1: G + .3, n: 4, seed: 7, th: .018 })];
  ground(S, -.205, '#1d1840', G + .002, .0006, .2, 1.7, .05, { w: 1.2, rim: .25 });
  // the lampstand (seven lamps) at the left and the table at the right
  const LX = -.092, LZ = -.168, lampY = G + .082;
  const lampsP = [-3, -2, -1, 0, 1, 2, 3].map(i => [LX + i * .0105, lampY + (i === 0 ? .004 : 0)]);
  lay(S, { w: .1, h: .11, x: LX, y: G + .045, z: LZ, col: '#4a3c5a', trans: .08, ppm: 4400, finish: { rim: .55, rimPx: 4, rimCol: 'rgba(255,214,150,.55)', under: .35 }, draw: x => {
    x.translate(-LX, -(G + .045)); x.lineCap = 'round';
    x.beginPath(); x.moveTo(LX - .018, G); x.lineTo(LX + .018, G); x.lineTo(LX + .006, G + .012); x.lineTo(LX - .006, G + .012); x.closePath(); x.fill();
    x.fillRect(LX - .0018, G + .01, .0036, lampY - G - .008);
    x.lineWidth = .0028; for (const r of [.0105, .021, .0315]) { x.beginPath(); x.arc(LX, lampY - .002, r, Math.PI, TAU); x.stroke(); }
    for (const [px, py] of lampsP) { x.beginPath(); x.ellipse(px, py, .0035, .0018, 0, 0, TAU); x.fill(); }
  } });
  const flames = lay(S, { w: .1, h: .02, x: LX, y: lampY + .006, z: LZ + .0006, col: '#3a1a08', trans: 0, shadow: false, recv: false, ppm: 6000, finish: { rim: 0, under: 0, grain: false },
    draw: x => { x.translate(-LX, -(lampY + .006)); for (const [px, py] of lampsP) { x.beginPath(); x.ellipse(px, py + .0045, .0014, .0032, 0, 0, TAU); x.fill(); } },
    glowDraw: x => { x.translate(-LX, -(lampY + .006)); x.fillStyle = '#fff'; for (const [px, py] of lampsP) { x.beginPath(); x.ellipse(px, py + .0045, .0016, .0036, 0, 0, TAU); x.fill(); } }, glow: 3.2, glowCol: '#ffcf7a', glowRes: .9 });
  const lampGlow = glow(.11, .05, '#ffcf7a', 1.8); lampGlow.position.set(LX, lampY + .006, LZ - .002); S.add(lampGlow);
  const TX = .096, TZ = -.168;
  lay(S, { w: .07, h: .06, x: TX, y: G + .022, z: TZ, col: '#463a58', trans: .08, ppm: 4400, finish: { rim: .55, rimPx: 4, rimCol: 'rgba(255,214,150,.5)', under: .35 }, draw: x => {
    x.translate(-TX, -(G + .022));
    x.fillRect(TX - .026, G + .026, .052, .004); x.fillRect(TX - .024, G, .003, .026); x.fillRect(TX + .021, G, .003, .026); x.fillRect(TX - .024, G + .008, .048, .002);
    for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { x.beginPath(); x.ellipse(TX + s * .012, G + .032 + k * .0042, .008, .0024, 0, 0, TAU); x.fill(); }
  } });
  // the altar of incense: square body, horns at the corners, a crown; embers on top
  const altar = lay(S, { w: .05, h: .06, x: AX, y: G + .026, z: AZ, col: '#a8873e', tk: .62, trans: .06, ppm: 5200, finish: { rim: .6, rimPx: 4, rimCol: 'rgba(255,226,170,.6)', under: .4 }, draw: x => {
    x.translate(-AX, -(G + .026));
    x.fillRect(AX - .017, G, .034, .004); x.fillRect(AX - .015, G + .004, .03, .036); x.fillRect(AX - .018, G + .038, .036, .004); x.fillRect(AX - .016, G + .042, .032, .003);
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(AX + s * .016, G + .045); x.quadraticCurveTo(AX + s * .019, G + .05, AX + s * .0175, G + .053); x.lineTo(AX + s * .0125, G + .045); x.closePath(); x.fill(); }
    cut(x, () => { x.fillRect(AX - .011, G + .012, .022, .001); x.fillRect(AX - .011, G + .03, .022, .001); });
  } });
  const embers = lay(S, { w: .03, h: .01, x: AX, y: G + .047, z: AZ + .0008, col: '#2a0e06', trans: 0, shadow: false, recv: false, ppm: 7000, finish: { rim: 0, under: 0, grain: false },
    draw: x => { const Q = mulberry(9); for (let i = 0; i < 14; i++) { x.beginPath(); x.ellipse((Q() - .5) * .024, (Q() - .3) * .003, .0018 + Q() * .002, .0012 + Q() * .001, 0, 0, TAU); x.fill(); } },
    glowDraw: x => { const Q = mulberry(9); x.fillStyle = '#fff'; for (let i = 0; i < 14; i++) { x.beginPath(); x.ellipse((Q() - .5) * .024, (Q() - .3) * .003, .002 + Q() * .002, .0014 + Q() * .001, 0, 0, TAU); x.fill(); } }, glow: 3, glowCol: '#ff9c48', glowRes: .9 });
  const emberGlow = glow(.07, .05, '#ffb260', 1.6); emberGlow.position.set(AX, G + .05, AZ + .001); S.add(emberGlow);
  // the smoke that rises from the altar: three curls (they scroll upward and sway)
  const curls = [0, 1, 2].map(i => lay(S, { w: .06, h: .3, x: AX, y: G + .2, z: AZ - .002 - i * .006, col: ['#7a68b0', '#6a5aa2', '#5c4e96'][i], trans: .7, shadow: false, recv: false, ppm: 3000, finish: { rim: .3, rimPx: 3, under: .1 },
    draw: x => { x.translate(0, -.15); wisp(x, { x0: (i - 1) * .004, y0: 0, y1: .3, amp: .007 + i * .002, len: .05 + i * .012, ph: i * 2, th: .005 + i * .0015 }); } }));
  // nearer smoke: a sheet behind Zacarías and one in front, high (upper third)
  const smokeMid = smokeSheet(S, { z: -.15, col: SMK[2], y0: G + .12, y1: G + .3, n: 4, seed: 11, th: .018, trans: .55 });
  const smokeNear = smokeSheet(S, { z: -.074, col: SMK[3], y0: G + .125, y1: G + .26, n: 3, seed: 17, th: .015, trans: .5 });
  ground(S, -.062, '#07061a', G - .012, .0025, .14, .4, .02, { w: 1.4, peak: 2, rim: .25 });
  const ray = raya(S, RX, RZS);
  const smokes = [...smokeFar, smokeMid, smokeNear];
  const R = {
    panel, altar, embers, flames, curls, smokes, ray,
    smoke(t, still = 0) {
      const v = 1 - still;
      curls.forEach((m, i) => { m.position.y = G + .2 + ((t * .012 * v + i * .03) % .04) - .02; m.position.x = AX + Math.sin(t * .7 + i) * .002 * v; m.rotation.z = Math.sin(t * .5 + i * 2) * .03 * v; });
      smokes.forEach((m, i) => { const [cx, cy] = m.userData.base; m.position.x = cx + Math.sin(t * .23 + i * 1.7) * .012 * v; m.position.y = cy + Math.sin(t * .31 + i) * .004 * v + (t % 50) * .0012 * v; });
    },
    warm(p) { smokes.forEach((m, i) => tint(m, mixc(SMK[i], SMKW[i], p))); },
    lamps(v, t) { const f = v * (.9 + .1 * Math.sin(t * 19) * Math.sin(t * 6.1)); flames.material.userData.u.uGlowLit.value = f; lampGlow.userData.set(.35 * f); },
    coals(v, t) { const f = v * (.85 + .15 * Math.sin(t * 9) * Math.sin(t * 3.3)); embers.material.userData.u.uGlowLit.value = f; emberGlow.userData.set(.4 * f); },
    gabriel(open, k) { ray.set(open, k); panel.material.color.setScalar(4 * k * (open[0] ?? 0)); },
  };
  R.gabriel([0, 0, 0, 0, 0], 0);
  return R;
}
// Zacarías (priest); faces +x
export function zacarias(S, o = {}) { const Z = human(S.U, { h: o.h ?? .088, z: o.z ?? ZZ, col: o.col || '#0a0818', pose: o.pose || 'priest', rim: .55, two: o.two ?? false, edge: '#ffe2b0' }); S.scene.add(Z.g); Z.lit(0); return Z; }
export function witness(S, o = {}) { const C = clawd(S.U, { u: o.u ?? .0022, z: o.z ?? CLZ, glow: o.glow ?? .5 }); S.scene.add(C.g); return C; }
const flipX = (P, f) => { P.g.scale.x = (f ? -1 : 1) * Math.abs(P.g.scale.x); };
const coldGrade = (o = {}) => ({ vig: .5, sat: .96, lift: [.004, 0, .02], gain: [1.02, .98, 1.02], ...o });
const warmGrade = (o = {}) => ({ vig: .44, sat: 1.02, ...o });

// the paper title (only at the start): a strip of paper hanging on two threads from above the frame, centred, held in front of the camera,
// high in the frame (over the dark veil, above Zacarías' head); it sways a little.
function titleStrip(S, T) {
  const W = .17, Hh = .078, TH = .16, CY = -TH / 2, R0 = mulberry(77), TZ = -.066;
  const edge = []; for (let i = 0; i <= 60; i++) edge.push((R0() - .5) * .0018);
  const torn = x => {
    x.beginPath(); x.moveTo(-W / 2 + .001, CY - Hh / 2 + .001);
    for (let i = 0; i <= 60; i++) x.lineTo(-W / 2 + W * i / 60, CY - Hh / 2 + .0012 + edge[i]);
    for (let i = 0; i <= 12; i++) x.lineTo(W / 2 - .0012 + edge[(i * 5) % 61] * .7, CY - Hh / 2 + Hh * i / 12);
    for (let i = 60; i >= 0; i--) x.lineTo(-W / 2 + W * i / 60, CY + Hh / 2 - .0012 - edge[60 - i]);
    for (let i = 12; i >= 0; i--) x.lineTo(-W / 2 + .0012 - edge[(i * 7) % 61] * .7, CY - Hh / 2 + Hh * i / 12);
    x.closePath(); x.fill();
  };
  const m = lay(S, { w: W + .004, h: Hh + TH + .01, ay: CY, z: TZ, col: '#efe0bd', trans: .55, shadow: false, recv: false, ppm: 9000, finish: { rim: .35, under: .25, grainA: .9 }, draw: x => {
    torn(x);
    x.fillRect(-W * .36 - .0003, CY + Hh / 2 - .003, .0006, TH); x.fillRect(W * .36 - .0003, CY + Hh / 2 - .003, .0006, TH);   // the threads
    cut(x, () => {
      text(x, 'MUDO HASTA QUE', 0, CY + .022, .0128, 'Cinzel', { weight: 800, fill: '#000' });
      text(x, 'ESCRIBIÓ UN NOMBRE', 0, CY + .0035, .0128, 'Cinzel', { weight: 800, fill: '#000' });
      text(x, 'Lucas 1:5–25, 57–66', 0, CY - .022, .0105, 'Playfair', { weight: 'italic 500', fill: '#000' });
    });
  }, glowDraw: x => { x.fillStyle = '#fff'; torn(x); }, glow: .6, glowCol: '#ffe6b8', glowRes: .25 });
  m.material.transparent = true; m.material.alphaTest = .02; m.material.alphaToCoverage = false; m.material.needsUpdate = true;
  return (t) => {
    const reveal = ss(seg(t, T.in, T.in + .55)), op = 1 - ss(seg(t, T.out - .45, T.out));
    const D = S.cam.position.z - TZ, ts = .82 * .26 * D / W;
    m.scale.setScalar(ts); m.rotation.z = .012 * Math.sin(t * 1.3);
    m.position.x = S.cam.position.x; m.position.y = S.cam.position.y + .4617 * D * (.5 - .2) + (1 - eio(reveal)) * .4617 * D * .2;
    m.material.userData.u.uClip.value.set(0, 0, 100, 0); m.visible = reveal > .002 && op > .01; m.material.userData.u.uGlowLit.value = op;
    m.material.opacity = op;
  };
}
// the band of smoke that hangs from «mudo» until the name: four violet sheets placed relative to the camera (upper third), optionally with holes
const HANG = ['#4a3c84', '#3e3274', '#33295f', '#2a2150'];
function hangingSmoke(S, { holes = 0, zs = [-.07, -.1, -.14, -.19] } = {}) {
  const sheets = zs.map((z, i) => smokeSheet(S, { z, col: HANG[i], y0: -.03, y1: .03, x0: -.25, x1: .25, n: 3, seed: 31 + i * 5, th: .028 - i * .003, trans: .65, holes, amp: .008 }));
  return {
    sheets,
    // band centred at fraction f from the top; drop 0..1 lowers it from above the frame
    place(t, f = .2, drop = 1) {
      sheets.forEach((m, i) => { const D = S.cam.position.z - m.position.z, vh = .4617 * D; m.position.x = S.cam.position.x + Math.sin(t * .2 + i * 1.9) * .01 * D; m.position.y = S.cam.position.y + vh * (.5 - f) + (1 - drop) * vh * .45 + Math.sin(t * .3 + i) * .002 * D; m.scale.setScalar(D / .5); });
    },
  };
}

// S1 «Zacarías entró al templo hablando… y salió mudo»: medium, slow dolly in through the smoke; Clawd at the foot of the altar follows a curl
// with his eyes, then on «mudo» looks at the camera. Title strip 0.2–2.75 s.
function _S1(E) {
  const { H } = E;
  const S = stage(TEMPLE);
  const R = sanctuary(S), Z = zacarias(S), C = witness(S);
  const title = titleStrip(S, { in: H.titulo, out: H.titulo_out });
  return { S, update(t) {
    const k = eio(seg(t, 0, E.dur + .4)); camAt(S, t, -.018, .7, lerp(.56, .47, k), ZZ);
    R.smoke(t); R.lamps(1, t); R.coals(1, t);
    setL(S, AX, G + .06, .1, 1.1, '#ffcf8a');
    Z.set({ x: ZX, y: G, a: 1.05 + bob(t, .8, .03) }); Z.lit(.55, '#ffd9a0');
    const look = lerp(-.2, .7, ss(seg(t, .3, 2.2))), toCam = ss(seg(t, H.mudo - .1, H.mudo + .25)) * (1 - ss(seg(t, H.mudo + .9, H.mudo + 1.3)));
    C.set({ x: CLX, y: G, look: lerp(look, 0, toCam), blink: slowBlink(t, 3.8, 1), k: 1 });
    title(t);
    this._f = fsOf(S, ZZ);
  }, post() { return { focus: this._f, aper: 7, maxCoc: 6, bloom: blo(.4, 1.0) }; }, grade() { return coldGrade(); } };
}

// S2 «Yo lo vi ofrecer incienso»: the whole holy place; dolly back. The man alone, Clawd tiny by the altar.
function _S2(E) {
  const { H } = E;
  const S = stage(TEMPLE);
  const R = sanctuary(S), Z = zacarias(S), C = witness(S, { u: .002 });
  return { S, update(t) {
    const k = eio(seg(t, E.T0 - .3, E.T0 + E.dur + .5)); camAt(S, t, -.004, .7, lerp(.74, .9, k), ZZ);
    R.smoke(t); R.lamps(1, t); R.coals(1.1, t);
    setL(S, AX, G + .06, .12, 1.15, '#ffcf8a');
    Z.set({ x: ZX, y: G, a: lerp(1.05, 1.25, ss(seg(t, H.l03 + .5, H.l03 + 1.3))) }); Z.lit(.5, '#ffd9a0');
    C.set({ x: CLX, y: G, look: .6, blink: slowBlink(t, 4.4, 2), k: .8, tuck: .15 });
    this._f = fsOf(S, ZZ);
  }, post() { return { focus: this._f, aper: 5, maxCoc: 5, bloom: blo(.4, 1.0) }; }, grade() { return coldGrade(); } };
}

// S3 «Él y Elisabet: justos, ancianos; ella, estéril»: outside at dusk. In front, the people in the court praying (arms a little raised);
// at the left the temple facade with its lit door, where Clawd peeks out; far away on the hills, a small house and Elisabet seated at its door.
// Rack focus from the people to the far house on «Elisabet»; a slight tilt down.
function _S3(E) {
  const { H } = E;
  const S = stage({ light: [-.06, G + .03, -.16], lightR: .08, lightCol: '#ffd89a', key: .9, keyCol: '#a8b0f0', amb: .4, ambCol: '#5560b0', floor: .35 });
  S.add(skyPanel({ w: 2.4, h: 2, y: .4, z: -.9, stops: [[0, '#0c0e2a'], [.35, '#1a1d48'], [.55, '#3e4478'], [.68, '#6a6498'], [1, '#141634']], stars: 160, starMinY: .1, seed: 6 }));
  ground(S, -.7, '#3e4478', G + .2, .04, .5, 1.2, .4, { w: 2.2, rim: .4, rimCol: 'rgba(210,205,255,.45)' });
  ground(S, -.55, '#2f3466', G + .13, .025, .35, 3.1, .3, { w: 1.8, rim: .4, rimCol: 'rgba(210,205,255,.4)' });
  // the far house on the hill, with Elisabet seated at its door
  const HX = .1, HY = G + .118, HZ = -.54;
  lay(S, { w: .06, h: .04, x: HX, y: HY + .014, z: HZ + .002, col: '#1c2050', trans: .1, ppm: 4000, finish: { rim: .5, rimCol: 'rgba(210,205,255,.5)' }, draw: x => { x.fillRect(-.022, -.016, .044, .026); x.fillRect(-.024, .01, .048, .003); cut(x, () => x.fillRect(-.016, -.016, .008, .014)); } });
  const door = glow(.02, .03, '#ffcf8a', 1.4); door.position.set(HX - .012, HY + .005, HZ + .001); S.add(door); door.userData.set(.8);
  const El = human(S.U, { h: .03, z: HZ + .006, pose: 'osit', col: '#0e1030', rim: .7, edge: '#ffe2b0' }); S.scene.add(El.g); El.set({ x: HX + .002, y: HY - .002, a: .4 }); El.lit(.8);
  ground(S, -.4, '#1f2350', G + .06, .012, .25, .7, .2, { w: 1.4, rim: .4, rimCol: 'rgba(210,205,255,.4)' });
  // the temple: facade with a lit door at the left
  const TX = -.046, TZ = -.17, DW = .032, DH = .05;
  lay(S, { w: DW + .004, h: DH + .004, x: TX, y: G + DH / 2, z: TZ - .006, col: '#ffd89a', trans: 0, shadow: false, recv: false, ppm: 3000, finish: { rim: 0, under: 0, grain: false }, draw: x => x.fillRect(-.02, -.03, .04, .06), glowDraw: x => { x.fillStyle = '#fff'; x.fillRect(-.02, -.03, .04, .06); }, glow: 2.2, glowCol: '#ffd89a' });
  const C = witness(S, { u: .0024, z: -.094, glow: .55 });
  lay(S, { w: .2, h: .2, x: TX - .02, y: G + .08, z: TZ, col: '#141634', trans: .08, ppm: 3200, finish: { rim: .55, rimPx: 4, rimCol: 'rgba(255,214,160,.5)', under: .35 }, draw: x => {
    x.translate(-(TX - .02), -(G + .08));
    x.fillRect(TX - .11, G - .02, .155, .165);
    for (let i = 0; i < 6; i++) x.fillRect(TX - .108 + i * .026, G + .145, .016, .006);
    cut(x, () => x.fillRect(TX - DW / 2, G - .02, DW, DH + .02));
  } });
  const doorSpill = glow(.09, .03, '#ffd89a', 1.5); doorSpill.position.set(TX + .01, G + .001, -.15); S.add(doorSpill); doorSpill.userData.set(.7);
  ground(S, -.15, '#191b40', G + .001, .001, .2, 1.1, .06, { w: 1.2, rim: .3 });
  // the people praying, in rows, facing the temple
  const Q = mulberry(14), people = [];
  for (const [x, z, h, a] of [[.012, -.118, .07, 1.9], [.036, -.122, .074, 2.1], [.06, -.12, .068, 1.7], [.084, -.124, .072, 2.0], [.022, -.1, .078, 2.2], [.048, -.098, .076, 1.8], [.074, -.1, .08, 2.05]]) {
    const P = human(S.U, { h, z, col: '#090a1c', rim: .6, two: true, edge: '#ffe2b0', pose: Q() < .35 ? 'veiled' : 'stand' }); S.scene.add(P.g); people.push([P, x, a, Q() * 6]);
  }
  ground(S, -.07, '#08091a', G - .013, .003, .14, 2.2, .02, { w: 1.4, peak: 2, rim: .22 });
  return { S, update(t) {
    const k = eio(seg(t, E.T0 - .2, E.T0 + E.dur + .4));
    camAt(S, t, lerp(.016, .02, k), lerp(.69, .72, k), .64, -.12, { dy: lerp(.008, 0, k) });
    for (const [P, x, a, p] of people) { P.set({ x, y: G, a: a + bob(t, .7, .06, p) }); flipX(P, true); P.lit(.55); }
    setL(S, TX, G + .03, .09, 1.1, '#ffd89a');
    C.set({ x: -.016, y: G, look: lerp(-.6, .8, ss(seg(t, H.l04 + .1, H.l04 + .9))), blink: slowBlink(t, 3.4, .3), k: .9 });
    const rf = ss(seg(t, H.l04 + .1, H.l04 + .9));
    this._f = lerp(fsOf(S, -.11), fsOf(S, HZ), rf);
  }, post() { return { focus: this._f, aper: 9, maxCoc: 7, bloom: blo(.38, 1.0) }; }, grade() { return coldGrade({ vig: .46 }); } };
}

// S4 silence 1, then «A la derecha del altar, un ángel»: the frame of S1, wider, locked. In the silence the smoke stops and the coals go down;
// Clawd's own glow goes down. Then a vertical line of light opens to the right of the altar, back to front through every layer; Zacarías steps
// back half a step and lowers his arm. Clawd still.
function _S4(E) {
  const { H } = E;
  const S = stage(TEMPLE);
  const R = sanctuary(S), Z = zacarias(S), C = witness(S);
  return { S, update(t) {
    camAt(S, t, .004, .7, .66, ZZ, { hand: .0001 });
    const sil = ss(seg(t, H.silencio1 - .1, H.silencio1 + .5)), op = stag(t, H.raya, 5, .1, .45), on = op[4];
    R.smoke(H.silencio1 + (t - H.silencio1) * (1 - sil)); R.lamps(lerp(1, .55, sil) + .3 * on, t); R.coals(lerp(1, .3, sil), t);
    R.gabriel(op, 1); R.warm(on * .5);
    setL(S, lerp(AX, RX, on), lerp(G + .06, G + .1, on), lerp(.1, .16, on), lerp(1.1, 1.7, on) * lerp(1, .8, sil * (1 - on)), mixc('#ffcf8a', '#fff0d0', on));
    S.key.intensity = lerp(1, .8, sil) + .4 * on;
    const back = eio(seg(t, H.raya + .3, H.raya + 1.1));
    Z.set({ x: ZX - .006 * back, y: G, a: lerp(1.05, .35, back), rot: .02 * back }); Z.lit(lerp(.45, 1.3, on), mixc('#ffd9a0', '#fff0d0', on));
    C.set({ x: CLX, y: G, look: .2, blink: 1, k: lerp(1, .25, sil) });
    this._f = fsOf(S, ZZ);
  }, post() { return { focus: this._f, aper: 5, maxCoc: 5, bloom: blo(.45, .95) }; }, grade() { return coldGrade(); } };
}

// S5 «Tendrás un hijo, y lo llamarás Juan»: medium of Zacarías in profile before the line of light, a gold edge on his face; the smoke near
// him warms (violet → lilac). Slow dolly in. Clawd low left, still, looking up.
function _S5(E) {
  const { H } = E;
  const S = stage({ ...TEMPLE, light: [RX, G + .1, -.12], lightR: .16, lightCol: '#fff0d0' });
  const R = sanctuary(S), Z = zacarias(S), C = witness(S, { u: .0021, z: -.09 });
  return { S, update(t) {
    const k = eio(seg(t, E.T0 - .2, E.T0 + E.dur + .3)); camAt(S, t, lerp(.008, .012, k), .68, lerp(.48, .43, k), ZZ);
    R.smoke(t * .5); R.lamps(.85, t); R.coals(.5, t); R.gabriel([1, 1, 1, 1, 1], 1 + .1 * Math.sin(t * 2.3));
    const warm = ss(seg(t, H.hijo - .3, H.juan1 + .5)); R.warm(.5 + .5 * warm);
    setL(S, RX, G + .1, lerp(.15, .2, warm), 1.8, '#fff0d0');
    Z.set({ x: ZX + .008, y: G, a: .35 + .15 * ss(seg(t, H.juan1 - .2, H.juan1 + .4)), rot: .02 }); Z.lit(lerp(1.2, 1.7, warm), '#ffe6b0');
    C.set({ x: -.024, y: G, look: .7, blink: 1, k: .3 });
    this._f = fsOf(S, ZZ);
  }, post() { return { focus: this._f, aper: 7, maxCoc: 6, bloom: blo(.45, .95) }; }, grade() { return coldGrade({ vig: .48 }); } };
}

// S6 «Preguntó: ¿Cómo sabré esto? Soy viejo»: closer; Zacarías turns to the light and lifts his open hand (a question), then lets it fall.
// Short dolly back. Clawd behind the base of the altar, out of focus; only his eyes go from the man to the light.
function _S6(E) {
  const { H } = E;
  const S = stage({ ...TEMPLE, light: [RX, G + .1, -.12], lightR: .16, lightCol: '#fff0d0' });
  const R = sanctuary(S), Z = zacarias(S), C = witness(S, { u: .002, z: -.1 });
  return { S, update(t) {
    const k = eio(seg(t, E.T0, E.T0 + E.dur + .3)); camAt(S, t, -.004, .72, lerp(.4, .43, k), ZZ);
    R.smoke(t * .5); R.lamps(.85, t); R.coals(.5, t); R.gabriel([1, 1, 1, 1, 1], 1.05); R.warm(1);
    setL(S, RX, G + .1, .2, 1.8, '#fff0d0');
    const up = eio(seg(t, H.pregunta - .35, H.pregunta + .2)), down = eio(seg(t, H.viejo + .1, H.viejo + .8));
    Z.set({ x: -.004, y: G, a: lerp(.4, 2.2, up * (1 - down)) + (1 - down) * up * bob(t, 3, .04), rot: .02 - .015 * up * (1 - down) }); Z.lit(1.6, '#ffe6b0');
    const eyes = lerp(-.6, .9, ss(seg(t, H.pregunta + .3, H.pregunta + .7)));
    C.set({ x: -.036, y: G, look: eyes, blink: 1, k: .3 });
    this._f = fsOf(S, ZZ);
  }, post() { return { focus: this._f, aper: 9, maxCoc: 8, bloom: blo(.45, .95) }; }, grade() { return coldGrade({ vig: .5 }); } };
}

// S7 «Soy Gabriel. Por no creer, quedarás mudo hasta que se cumpla»: on «Gabriel» the line is at its brightest and the camera pulls back and
// tilts up a little: the line is taller than the holy place. On «mudo» it closes front to back and the place goes back to indigo; a band of
// violet smoke comes down and stays hanging in the upper third (until the name). Clawd low left, still; his glow comes up a little after.
function _S7(E) {
  const { H } = E;
  const S = stage({ ...TEMPLE, light: [RX, G + .1, -.12], lightR: .16, lightCol: '#fff0d0' });
  const R = sanctuary(S), Z = zacarias(S), C = witness(S);
  const hang = hangingSmoke(S);
  return { S, update(t) {
    const out = eio(seg(t, H.gabriel - .1, H.gabriel + 1.6)), back = eio(seg(t, H.cierra + .2, H.cierra + 1.4));
    camAt(S, t, lerp(.006, .002, out), lerp(.7, .73, out * (1 - back)), lerp(.5, .84, out) - .06 * back, ZZ);
    const cl = [4, 3, 2, 1, 0].map(i => 1 - ss(seg(t, H.cierra + (4 - i) * .09, H.cierra + .35 + (4 - i) * .09)));   // cl[0] = front strip, closes first
    const pk = 1 + .35 * ss(seg(t, H.gabriel - .1, H.gabriel + .3)) * (1 - ss(seg(t, H.gabriel + .8, H.gabriel + 1.6)));
    R.smoke(t * .5); R.lamps(lerp(.85, .5, back), t); R.coals(lerp(.5, .3, back), t);
    R.gabriel([cl[4], cl[3], cl[2], cl[1], cl[0]], pk);
    const on = Math.max(...cl); R.warm(on);
    setL(S, lerp(AX, RX, on), lerp(G + .05, G + .1, on), lerp(.08, .2, on), lerp(.8, 1.9, on), mixc('#ffcf8a', '#fff0d0', on));
    S.key.intensity = lerp(.8, 1.3, on);
    hang.place(t, .2, ss(seg(t, H.cierra + .2, H.cierra + 1.5)));
    Z.set({ x: ZX - .004, y: G, a: .3, rot: .015 }); Z.lit(lerp(.4, 1.5, on), mixc('#ffd9a0', '#fff0d0', on));
    C.set({ x: CLX, y: G, look: .5, blink: 1, k: lerp(.25, .4, 1 - on) });
    this._f = fsOf(S, ZZ);
  }, post() { return { focus: this._f, aper: 5, maxCoc: 5, bloom: blo(.45, .95) }; }, grade() { return coldGrade(); } };
}

// S8 «Afuera esperaban. Salió… haciendo señas»: from inside the temple, the door frame in front (frame within the frame); Zacarías in the threshold
// against the evening court, making signs with both arms; beyond, the people turn to look at him. Crane down to the threshold. Clawd among the
// people of the court, on tiptoe.
function _S8(E) {
  const { H } = E;
  const S = stage({ light: [0, G + .05, -.2], lightR: .14, lightCol: '#c8c0ff', key: .8, keyCol: '#a8b0f0', amb: .36, ambCol: '#5058a8', floor: .4 });
  S.add(skyPanel({ w: 2, h: 1.6, y: .3, z: -.7, stops: [[0, '#0e1030'], [.42, '#262a60'], [.6, '#4e5090'], [.75, '#7a70a8'], [1, '#1a1c44']], stars: 120, starMinY: .15, seed: 8 }));
  lay(S, { w: 1.2, h: .2, y: G + .04, z: -.32, col: '#262a55', trans: .25, ppm: 2000, finish: { rim: .4, rimCol: 'rgba(210,205,255,.4)' }, draw: x => {
    x.translate(0, -(G + .04)); x.fillRect(-.6, G - .06, 1.2, .07); x.fillRect(-.6, G + .085, 1.2, .012); for (let u = -.6; u < .6; u += .03) x.fillRect(u, G, .008, .09);
  } });
  ground(S, -.26, '#1d2048', G + .003, .001, .2, .3, .06, { w: 1.4, rim: .3 });
  const Q = mulberry(21), people = [];
  for (const [x, z, h] of [[-.064, -.205, .066], [-.034, -.21, .07], [.004, -.212, .068], [.062, -.206, .066], [-.078, -.175, .074], [-.048, -.172, .072], [.07, -.175, .07]]) {
    const P = human(S.U, { h, z, col: '#0a0b20', rim: .6, edge: '#ffe2b0', pose: Q() < .4 ? 'veiled' : 'stand' }); S.scene.add(P.g); people.push([P, x, Q() * 6, x < -.004]);
  }
  const C = witness(S, { u: .0021, z: -.19 });
  const Z = zacarias(S, { z: -.11, two: true });
  lay(S, { w: .14, h: .02, y: G - .006, z: -.105, col: '#2a2a55', trans: .1, ppm: 4000, finish: { rim: .55, rimCol: 'rgba(220,210,255,.5)' }, draw: x => x.fillRect(-.07, -.008, .14, .012) });
  lay(S, { w: .8, h: .8, y: G + .1, z: -.075, col: '#0a0818', trans: .06, ppm: 1600, finish: { rim: .5, rimPx: 4, rimCol: 'rgba(200,190,255,.45)', under: .3 }, draw: x => {
    x.translate(0, -(G + .1)); x.fillRect(-.4, G - .3, .8, .8);
    cut(x, () => { x.fillRect(-.062, G - .02, .124, .145); });
  } });
  lay(S, { w: .16, h: .01, y: G + .126, z: -.073, col: '#2a2150', trans: .1, ppm: 4000, finish: { rim: .6, rimCol: 'rgba(220,200,255,.5)' }, draw: x => x.fillRect(-.075, -.004, .15, .006) });
  const hang = hangingSmoke(S, { zs: [-.06, -.09, -.13, -.18] });
  ground(S, -.058, '#06051a', G - .02, .002, .14, 1.4, .02, { w: 1.4, peak: 2, rim: .2 });
  return { S, update(t) {
    const k = eio(seg(t, E.T0 - .2, E.T0 + 1.6));
    camAt(S, t, 0, .7, .46, -.11, { dy: lerp(.035, 0, k) });
    const sign = ss(seg(t, H.salio - .2, H.salio + .3));
    Z.set({ x: -.004 + .004 * ss(seg(t, E.T0, H.salio)), y: G, a: lerp(.25, 1.6 + .5 * Math.sin(t * 4.2), sign) }); Z.lit(.9, '#ffe2b0');
    if (Z.g.children[2]) Z.g.children[2].rotation.z = lerp(.25, 1.2 + .5 * Math.sin(t * 4.2 + 1.8), sign);
    const turn = ss(seg(t, H.l11 + .3, H.salio));
    for (const [P, x, p, left] of people) { P.set({ x, y: G, a: .15 + .1 * turn * Math.sin(t + p) }); flipX(P, turn > .5 ? !left : left); P.lit(.65); }
    setL(S, 0, G + .05, .14, 1.1, '#c8c0ff');
    C.set({ x: .036, y: G + Math.max(0, Math.sin(t * 3.2)) * .002, look: -.5, blink: slowBlink(t, 3.2, .5), k: .7 });
    hang.place(t, .09);
    this._f = fsOf(S, -.11);
  }, post() { return { focus: this._f, aper: 6, maxCoc: 5, bloom: blo(.35, 1.05) }; }, grade() { return coldGrade({ vig: .45 }); } };
}

// —— the house in the hill country ——
const HZ = -.2, WIN = { x: .0, y: G + .08, w: .036, h: .04 };
export const PAL = {
  night: { wall: '#1d2246', floor: '#141a36', front: '#06081a', chest: '#141a38', sky: '#0a1030' },
  day: { wall: '#4a4268', floor: '#3a3356', front: '#0b0a18', chest: '#2e2a48', sky: '#d9c9a4' },
  lilac: { wall: '#6e6488', floor: '#4e4668', front: '#0b0a18', chest: '#3a3356', sky: '#e7d9b4' },
  gold: { wall: '#d9c08c', floor: '#8a7656', front: '#14121f', chest: '#6c6150', sky: '#ffe9b8' },
};
function house(S, pal = PAL.night, o = {}) {
  const L = [];
  const sky = skyPanel({ w: .2, h: .2, x: WIN.x, y: WIN.y, z: HZ - .02, stops: [[0, '#ffffff'], [1, '#ffffff']] }); S.add(sky);
  const back = skyPanel({ w: 1.6, h: 1.4, y: .2, z: HZ - .05, stops: [[0, '#06061a'], [1, '#06061a']] }); S.add(back);
  const gold = skyPanel({ w: 1.6, h: 1.4, y: .2, z: HZ - .045, stops: [[0, '#fff2cc'], [.5, '#ffe2a2'], [1, '#f2c880']] }); gold.material.transparent = true; gold.material.opacity = 0; gold.visible = false; S.add(gold);
  const wall = lay(S, { w: .9, h: .3, y: G + .08, z: HZ, col: pal.wall, trans: .3, ppm: 2200, finish: { rim: .4, under: .3 }, draw: x => {
    x.translate(0, -(G + .08)); x.beginPath(); x.moveTo(-.45, G - .08);
    for (let u = -.45; u <= .45; u += .006) x.lineTo(u, G + .16 + .0012 * Math.sin(u * 210) + .0008 * Math.sin(u * 530));
    x.lineTo(.45, G - .08); x.closePath(); x.fill();
    cut(x, () => { x.beginPath(); x.moveTo(WIN.x - WIN.w / 2, WIN.y - WIN.h / 2); x.lineTo(WIN.x + WIN.w / 2, WIN.y - WIN.h / 2); x.lineTo(WIN.x + WIN.w / 2, WIN.y + WIN.h / 2 - .008); x.quadraticCurveTo(WIN.x, WIN.y + WIN.h / 2 + .006, WIN.x - WIN.w / 2, WIN.y + WIN.h / 2 - .008); x.closePath(); x.fill();
      if (o.door) x.fillRect(o.door[0] - .015, G - .01, .03, .07); });
  } }); L.push([wall, 'wall']);
  const sill = lay(S, { w: .1, h: .006, x: WIN.x + .016, y: WIN.y - WIN.h / 2 - .002, z: HZ + .004, col: pal.chest, trans: .1, ppm: 5000, finish: { rim: .55 }, draw: x => x.fillRect(-.046, -.0025, .092, .004) }); L.push([sill, 'chest']);
  const floor = ground(S, -.17, pal.floor, G + .001, .0008, .2, 1.7, .05, { rim: .3, w: 1 }); L.push([floor, 'floor']);
  const front = ground(S, -.06, pal.front, G - .014, .003, .14, .4, .02, { w: 1.4, peak: 2, rim: .2 }); L.push([front, 'front']);
  const winGlow = glow(.1, .08, '#ffe6b0', 1.6); winGlow.position.set(WIN.x, WIN.y, HZ + .006); S.add(winGlow);
  const R = {
    L, sky, back, gold, wall, winGlow,
    paint(A, B, p = 0, k = 1, pg = null) { for (const [m, key] of L) tint(m, mixc(A[key], B[key], pg ? pg[key] ?? p : p), k); sky.material.color.set(mixc(A.sky, B.sky, p)); },
  };
  R.paint(pal, pal, 0);
  return R;
}
function lamp(S, x, z) {
  const fl = c => { c.beginPath(); c.moveTo(0, .0042); c.quadraticCurveTo(.0022, -.0008, .0011, -.0032); c.quadraticCurveTo(0, -.0042, -.0011, -.0032); c.quadraticCurveTo(-.0022, -.0008, 0, .0042); c.fill(); };
  lay(S, { w: .016, h: .008, x, y: G + .0025, z, col: '#0d1028', trans: .03, shadow: false, ppm: 6000, finish: { rim: .5 }, draw: c => { c.beginPath(); c.moveTo(-.006, .0005); c.quadraticCurveTo(-.005, -.003, 0, -.003); c.quadraticCurveTo(.005, -.003, .0065, .001); c.lineTo(.004, .0015); c.quadraticCurveTo(0, .002, -.006, .0005); c.fill(); } });
  const flame = lay(S, { w: .006, h: .009, x: x + .004, y: G + .0075, z: z + .0003, col: '#3a1a08', trans: 0, shadow: false, recv: false, finish: { rim: 0, under: 0, grain: false }, draw: fl, glowDraw: c => { c.fillStyle = '#fff'; fl(c); }, glow: 4, glowCol: '#ffb862', glowRes: .8 });
  const pool = glow(.06, .05, '#ffb862', 1.9); pool.position.set(x + .004, G + .012, z - .002); S.add(pool);
  return (v, t) => { const f = v * (.88 + .12 * Math.sin(t * 23) * Math.sin(t * 7.3)); flame.material.userData.u.uGlowLit.value = f; flame.visible = v > .01; pool.userData.set(.4 * f); };
}
// Elisabet seated, old, veiled; faces +x unless flip. Optional child in her arms (a small wrapped bundle, no face)
export function elisabet(S, o = {}) {
  const E = veiledSeated(S.U, { h: o.h ?? .084, z: o.z ?? -.13, col: '#0a0a1c', rim: .5, edge: '#ffe2b0' }); S.scene.add(E.g);
  if (o.child) { const h = o.h ?? .084; const b = mk(S.U, { w: h * .3, h: h * .2, x: h * .1, y: h * .17, z: .0009, col: '#1a1838', trans: .1, shadow: false, recv: false, finish: { rim: .7, rimPx: 4, rimCol: 'rgba(255,230,190,.7)' }, draw: x => { x.beginPath(); x.ellipse(0, 0, h * .11, h * .05, .25, 0, TAU); x.fill(); x.beginPath(); x.arc(h * .1, h * .035, h * .035, 0, TAU); x.fill(); } }); E.upper.add(b); E.child = b; }
  return E;
}

// S9 «Elisabet concibió; se ocultó cinco meses»: inside the house at night: Elisabet seated by the lamp, Zacarías seated across, silent.
// The window passes five times from night to day and back. Locked off; only the light changes. Clawd sits on the window sill.
function _S9(E) {
  const { H } = E;
  const S = stage({ light: [WIN.x, WIN.y, HZ], lightR: .07, lightCol: '#9fb0f0', key: .8, keyCol: '#9ea4e8', amb: .36, ambCol: '#4a50a0', floor: .3 });
  const R = house(S, PAL.night);
  const lampF = lamp(S, -.012, -.11);
  const El = elisabet(S, { z: -.13 }), Z = zacarias(S, { pose: 'psit', z: -.128 });
  const C = witness(S, { u: .002, z: HZ + .006 });
  const hang = hangingSmoke(S, { zs: [-.07, -.1, -.145, -.18] });
  const t0 = H.l12 + .1, per = (E.T0 + E.dur - t0 - .1) / 5;
  return { S, update(t) {
    camAt(S, t, .0, .68, .46, -.13, { hand: .0002 });
    const ph = (t - t0) / per, day = t >= t0 && ph < 5 ? Math.pow(Math.sin(Math.PI * (ph % 1)), 2) : 0;
    R.paint(PAL.night, PAL.day, day * .35);
    R.sky.material.color.set(mixc(PAL.night.sky, '#ffe6b0', day)); R.winGlow.userData.set(.15 + .7 * day);
    setL(S, WIN.x, WIN.y, lerp(.07, .14, day), lerp(.9, 1.6, day), mixc('#9fb0f0', '#ffe6b0', day));
    lampF(1 - .5 * day, t);
    El.set({ x: -.034, y: G - .001, bow: .12, a: .45 }); El.lit(.5 + .5 * day);
    Z.set({ x: .042, y: G, a: .5 }); flipX(Z, true); Z.lit(.5 + .5 * day);
    C.set({ x: WIN.x + .036, y: WIN.y - WIN.h / 2 + .0008, look: lerp(-.7, .7, (Math.sin(t * .6) + 1) / 2), blink: slowBlink(t, 3.6, 1), k: .7 + .5 * day });
    hang.place(t, .1);
    this._f = fsOf(S, -.13);
  }, post() { return { focus: this._f, aper: 5, maxCoc: 5, bloom: blo(.4, 1.0) }; }, grade() { return coldGrade({ vig: .48 }); } };
}

// S10 «Al octavo día, querían llamarlo Zacarías. Ella dijo: se llamará Juan»: the same house by day, lilac and cream; four relatives standing,
// one with his arm toward Zacarías; Elisabet seated with the child lifts her head on «Juan». Pan from the relatives to Elisabet.
// Clawd at the door, behind a relative's legs; he peeks out when she speaks.
function _S10(E) {
  const { H } = E;
  const DX = .088;
  const S = stage({ light: [WIN.x, WIN.y, HZ], lightR: .16, lightCol: '#ffe6c0', key: 1.3, keyCol: '#e8dcff', amb: .5, ambCol: '#8a80b8', floor: .45 });
  const R = house(S, PAL.lilac, { door: [DX] });
  const dglow = glow(.05, .08, '#ffe6c0', 1.5); dglow.position.set(DX, G + .03, HZ + .004); S.add(dglow); dglow.userData.set(.5);
  const El = elisabet(S, { z: -.135, child: true }), Z = zacarias(S, { pose: 'psit', z: -.13 });
  const rel = [[.03, -.12, .084, 'stand'], [.047, -.126, .08, 'veiled'], [.064, -.115, .086, 'stand'], [.084, -.122, .082, 'veiled']].map(([x, z, h, pose]) => { const P = human(S.U, { h, z, pose, col: '#0b0a1c', rim: .6, edge: '#ffe2b0' }); S.scene.add(P.g); return [P, x]; });
  const C = witness(S, { u: .002, z: -.106 });
  const hang = hangingSmoke(S, { zs: [-.07, -.1, -.145, -.18] });
  return { S, update(t) {
    const p = eio(seg(t, H.l14 - .3, H.l14 + .9));
    camAt(S, t, lerp(.036, .012, p), .7, .6, -.13);
    setL(S, lerp(.05, -.02, p), WIN.y, .2, 1.35, '#ffe6c0');
    const point = ss(seg(t, H.zac - .6, H.zac)) * (1 - ss(seg(t, H.juan_ella - .2, H.juan_ella + .4)));
    rel.forEach(([P, x], i) => { P.set({ x, y: G, a: i === 0 ? lerp(.2, 1.5, point) : .15 + .05 * Math.sin(t + i) }); flipX(P, true); P.lit(.75); });
    const lift = eio(seg(t, H.juan_ella - .3, H.juan_ella + .4));
    El.set({ x: -.03, y: G - .001, bow: lerp(.18, -.06, lift), a: .7 }); El.lit(lerp(.6, 1.1, lift));
    Z.set({ x: .004, y: G, a: .4 }); Z.lit(.7);
    const peek = ss(seg(t, H.l14 - .1, H.l14 + .4));
    C.set({ x: .056 + .008 * peek, y: G, look: lerp(-.3, -1, peek), blink: slowBlink(t, 3.7, .2), k: .8 });
    hang.place(t, .11);
    this._f = fsOf(S, -.13);
  }, post() { return { focus: this._f, aper: 5, maxCoc: 5, bloom: blo(.36, 1.05) }; }, grade() { return warmGrade({ vig: .44 }); } };
}

// S11 the signature shot: the tablet. Zacarías seated; a wooden tablet in his hands, seen from behind (no letters). Insert of hands and tablet;
// silence 2 (only the stylus); dolly back to a medium. On «Juan es su nombre» the line of light reopens behind the tablet and the violet smoke
// that hung since «mudo» burns from inside in holes of light, front layer to back, 0.35 s apart; the gold comes through the whole stack.
// On «habló» Zacarías lifts his head and both arms. Clawd still, beside the tablet on a chest, until the name; then his glow comes back and he looks up.
function _S11(E) {
  const { H } = E;
  const S = stage({ light: [.0, G + .06, -.15], lightR: .1, lightCol: '#c8b8ff', key: 1.0, keyCol: '#c8c0f0', amb: .42, ambCol: '#6a60a8', floor: .35 });
  const R = house(S, PAL.lilac);
  const ZXs = -.012, El = elisabet(S, { z: -.14, h: .082, child: true });
  const Z = zacarias(S, { pose: 'psit', z: -.12, two: true });
  const TBX = ZXs + .034, TBY = G + .045;
  const tab = lay(S, { w: .03, h: .024, x: TBX, y: TBY, z: -.1185, col: '#5a4636', trans: .05, ppm: 9000, finish: { rim: .8, rimPx: 5, rimCol: 'rgba(255,226,170,.8)', under: .4 }, draw: x => { x.beginPath(); x.roundRect(-.012, -.0095, .024, .019, .0012); x.fill(); cut(x, () => { x.fillRect(-.0095, -.007, .019, .0006); x.fillRect(-.0095, .0064, .019, .0006); }); } });
  tab.rotation.z = .12;
  const sty = lay(S, { w: .004, h: .02, x: TBX + .008, y: TBY + .012, z: -.118, col: '#14101e', trans: .05, shadow: false, ppm: 9000, finish: { rim: .5 }, draw: x => { x.fillRect(-.0006, -.009, .0012, .018); } });
  const C = witness(S, { u: .002, z: -.152 });
  const chest = lay(S, { w: .05, h: .03, x: .044, y: G + .01, z: -.156, col: '#3a3356', trans: .06, ppm: 5000, finish: { rim: .5 }, draw: x => { x.fillRect(-.022, -.01, .044, .021); } });
  const ray = raya(S, TBX + .004, [-.19, -.16, -.13, -.1]);
  const hang = hangingSmoke(S, { holes: 7, zs: [-.07, -.1, -.14, -.18] });
  const HQ = mulberry(77), holeSeeds = hang.sheets.map(() => [...Array(7)].map((_, j) => [(j / 6 - .5) * .95 + (HQ() - .5) * .08, (HQ() - .5) * .6, .7 + HQ() * .6, HQ() * .25]));
  const burst = glow(.5, .4, '#ffe2a6', 1.4); burst.position.set(TBX, G + .12, -.2); S.add(burst);
  return { S, update(t) {
    const pull = eio(seg(t, H.silencio2 + .4, H.nombre + 1.2));
    const d = lerp(.44, .56, pull), cx = lerp(.01, .012, pull), f = lerp(.7, .68, pull);
    camAt(S, t, cx, f, d, -.12, { hand: .00025 });
    const q = H.quema, gold = ss(seg(t, q + .2, q + 2.0)), lay3 = [0, 1, 2, 3].map(i => ss(seg(t, q + i * .35, q + .9 + i * .35)));
    hang.place(t, lerp(.1, .16, pull));
    hang.sheets.forEach((m, i) => { const D = S.cam.position.z - m.position.z, vw = .26 * D; m.userData.holes.forEach((hv, j) => { const [hx, hy, r, dl] = holeSeeds[i][j]; const g = ss(seg(t, q + i * .35 + dl, q + i * .35 + dl + 1.1)); hv.set(S.cam.position.x + hx * vw, m.position.y + hy * .05 * (D / .5), g * r * .045 * (D / .5), .0035 * (D / .5)); }); tint(m, mixc(HANG[i], '#9a80b8', lay3[i] * .6)); });
    ray.set([lay3[3], lay3[2], lay3[1], lay3[0]], 1.2);
    burst.userData.set(.35 * gold);
    R.gold.material.opacity = gold; R.gold.visible = gold > .002; R.back.material.color.setScalar(1 - gold);
    R.paint(PAL.lilac, PAL.gold, 0, 1, { wall: lay3[3], floor: lay3[2], chest: lay3[2], front: 0 });
    R.sky.material.color.set(mixc(PAL.lilac.sky, PAL.gold.sky, gold));
    tint(chest, mixc('#3a3356', '#8a7656', lay3[2]));
    setL(S, lerp(0, TBX, gold), lerp(G + .06, G + .1, gold), lerp(.1, .3, gold), lerp(1.0, 2.2, gold), mixc('#c8b8ff', '#ffe8c0', gold));
    S.key.intensity = lerp(1, 1.8, gold); S.key.color.set(mixc('#c8c0f0', '#fff0d0', gold)); S.amb.color.set(mixc('#6a60a8', '#c8b090', gold));
    const write = t > H.silencio2 - .2 && t < H.nombre + .1 ? 1 : 0, up = eio(seg(t, H.boca - .2, H.boca + .7));
    Z.set({ x: ZXs, y: G, a: lerp(1.15, 2.5, up), rot: .1 * up }); Z.lit(lerp(.6, 1.7, gold), mixc('#ffe2b0', '#fff0d0', gold));
    if (Z.g.children[2]) Z.g.children[2].rotation.z = lerp(1.0, 2.45, up);
    tab.visible = up < .5; sty.visible = up < .5;
    sty.position.set(TBX + .006 + .003 * Math.sin(t * 7) * write, TBY + .009 + .0015 * Math.sin(t * 11) * write, -.118);
    El.set({ x: .07, y: G - .001, bow: lerp(.1, -.05, gold), a: .7, flip: true }); El.lit(lerp(.6, 1.4, gold));
    C.set({ x: .044, y: G + .021, look: lerp(-.8, -.3, gold), blink: gold > .5 ? slowBlink(t, 3.5, .2) : 1, k: lerp(.25, 1, gold) });
    this._f = fsOf(S, -.12); this._g = gold;
  }, post() { return { focus: this._f, aper: 6, maxCoc: 6, bloom: blo(lerp(.4, .55, this._g), lerp(1.0, .9, this._g)) }; }, grade() { return warmGrade({ vig: lerp(.48, .4, this._g), sat: 1.03 }); } };
}

// S12 the end in gold: outside the house in the morning, hills of cream and pale gold, a clear sky; strips of golden smoke rise and go (echo of S1).
// At the door, out of focus, Zacarías and Elisabet with the child. Clawd in the threshold, in front; he turns to the camera for the question.
function _S12(E) {
  const { H } = E;
  const S = stage({ light: [.02, G + .1, -.3], lightR: .3, lightCol: '#ffe8c0', key: 1.6, keyCol: '#fff0d8', amb: .55, ambCol: '#b0a0c0', floor: .5 });
  S.add(skyPanel({ w: 2.4, h: 2, y: .4, z: -.9, stops: [[0, '#b8c4e8'], [.35, '#e8e0e0'], [.55, '#fbe8c0'], [.7, '#ffe2a8'], [1, '#e8c890']] }));
  ground(S, -.7, '#b7a47c', G + .17, .035, .5, 2.2, .45, { w: 2.2, rim: .45, rimCol: 'rgba(255,240,210,.5)' });
  const gs = [0, 1, 2, 3].map(i => smokeSheet(S, { z: -.5 + i * .06, col: ['#f3e4b8', '#ead49c', '#e2c88a', '#d8bc7c'][i], y0: G + .12 + i * .02, y1: G + .3, x0: -.35, x1: .35, n: 3, seed: 51 + i, th: .014, trans: .7 }));
  ground(S, -.45, '#9a8a68', G + .1, .02, .3, .9, .3, { w: 1.8, rim: .45, rimCol: 'rgba(255,240,210,.5)' });
  ground(S, -.3, '#7c6e58', G + .045, .012, .25, 2.6, .2, { w: 1.6, rim: .4, rimCol: 'rgba(255,240,210,.45)' });
  const HX = .03, HZ2 = -.17;
  lay(S, { w: .16, h: .1, x: HX, y: G + .04, z: HZ2, col: '#6c6150', trans: .2, ppm: 3600, finish: { rim: .55, rimCol: 'rgba(255,240,210,.55)', under: .35 }, draw: x => {
    x.translate(-HX, -(G + .04)); x.fillRect(HX - .07, G - .01, .14, .085); x.fillRect(HX - .073, G + .075, .146, .005);
    for (let u = HX - .07; u < HX + .07; u += .011) x.fillRect(u, G + .08, .005, .003);
    cut(x, () => { x.fillRect(HX - .016, G - .01, .032, .062); x.fillRect(HX + .035, G + .04, .016, .014); });
  } });
  S.add(skyPanel({ w: .06, h: .08, x: HX, y: G + .03, z: HZ2 - .01, stops: [[0, '#3a3044'], [1, '#2a2236']] }));
  const Z = zacarias(S, { z: HZ2 - .004, h: .056 }), El = human(S.U, { h: .054, z: HZ2 - .005, pose: 'carry', col: '#14121f', rim: .6, edge: '#ffe2b0' }); S.scene.add(El.g);
  ground(S, -.12, '#4a4238', G + .001, .001, .2, 1.1, .05, { w: 1.2, rim: .35 });
  const C = witness(S, { u: .003, z: -.1, glow: .55 });
  ground(S, -.06, '#14121f', G - .014, .003, .14, 2.2, .02, { w: 1.4, peak: 2, rim: .2 });
  return { S, update(t) {
    const po = eio(seg(t, E.T0, H.cta - .3)), tc = eio(seg(t, H.cta - .5, H.cta + .9));
    const d0 = lerp(.46, .58, po), d = lerp(d0, .42, tc), cx = lerp(.02, -.006, tc);
    camAt(S, t, cx, .7, d, -.12);
    gs.forEach((m, i) => { const [bx, by] = m.userData.base; m.position.y = by + ((t * .01 + i * .02) % .06); m.position.x = bx + Math.sin(t * .3 + i) * .01; });
    setL(S, .02, G + .1, .3, 1.5, '#ffe8c0');
    Z.set({ x: HX + .006, y: G, a: .3 }); flipX(Z, true); Z.lit(.6);
    El.set({ x: HX - .008, y: G, a: .3 }); El.lit(.6);
    const turn = eio(seg(t, H.cta - .2, H.cta + .7)), bl = Math.max(0, 1 - Math.abs(t - (H.cta + 1.2)) / .12);
    C.set({ x: -.008, y: G, look: lerp(.7, 0, turn), blink: 1 - .92 * bl, k: 1 });
    this._f = lerp(fsOf(S, -.12), fsOf(S, -.1), tc);
  }, post() { return { focus: this._f, aper: 7, maxCoc: 7, bloom: blo(.4, 1.05) }; }, grade() { return { vig: .38, sat: 1.03 }; } };
}

// —— a dark gradient over the subtitle band, held in front of the camera (so light, the line of Gabriel or a gold floor never sit behind the text) ——
function bandShade(S) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    uniforms: { k: { value: .6 }, col: { value: new THREE.Color('#05040f') } }, transparent: true, depthWrite: false, depthTest: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 vUv; uniform float k; uniform vec3 col; void main(){ float a = k * smoothstep(0., .55, 1. - vUv.y); gl_FragColor = vec4(col, a); }',
  }));
  m.renderOrder = 50; m.frustumCulled = false; S.scene.add(m);
  const fw = new THREE.Vector3(), up = new THREE.Vector3();
  return k => {
    const dd = .03; S.cam.updateMatrixWorld(); S.cam.getWorldDirection(fw); up.set(0, 1, 0).applyQuaternion(S.cam.quaternion);
    const vh = .4617 * dd, bh = vh * .36;   // the lowest 36 % of the frame
    m.scale.set(.26 * dd * 1.1, bh, 1); m.quaternion.copy(S.cam.quaternion);
    m.position.copy(S.cam.position).addScaledVector(fw, dd).addScaledVector(up, -vh / 2 + bh / 2);
    m.material.uniforms.k.value = k; m.visible = k > .01;
  };
}
const withBand = (fn, k) => E => { const s = fn(E); const sh = bandShade(s.S); const u = s.update; s.update = function (t) { u.call(this, t); sh(typeof k === 'function' ? k(t, E) : k); }; return s; };
export const S1 = withBand(_S1, .55), S2 = withBand(_S2, .55), S3 = withBand(_S3, .6), S4 = withBand(_S4, .8), S5 = withBand(_S5, .85), S6 = withBand(_S6, .88),
  S7 = withBand(_S7, .85), S8 = withBand(_S8, .6), S9 = withBand(_S9, .55), S10 = withBand(_S10, .65), S11 = withBand(_S11, .85), S12 = withBand(_S12, .85);
