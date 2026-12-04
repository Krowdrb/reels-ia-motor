// The twelve shots of "Sin ver el cielo" (Lucas 13:10–17). Each: { S, update(t), post(), grade() }; t in film seconds.
// A synagogue of Galilee in paper: stone floor (a horizontal sheet), stone benches, six columns, a low reading table, the back wall with one high
// latticed window. Until the woman stands up (≈15.4 s) the camera never looks above the eyes of a bent person: floor, feet, hems, and the light
// of the window only as a patch on the floor. On «se endereza» the camera rises for the first time and follows the light up to the window; the
// wall turns translucent layer by layer and everything goes from cold blue to gold. God is only light. Jesús, the woman, the head of the
// synagogue and the people are serene dark silhouettes with a backlit rim (no faces). Clawd is a witness: bent beside her until the healing,
// still and to one side during it, upright from S8. Only the opening title is text; subtitles are drawn by main.js.
import * as THREE from 'three';
import { skyPanel, text, burst } from './paper.js';
import { stage, aim } from './stage.js';
import { mulberry, seg, ss, eio, eo, lerp, clamp } from './lib.js';
import { mk, cut, tint, clawd, human, bender, ox, donkey } from './actors.js';

const blo = (s = .34, th = 1.1) => ({ strength: s, radius: .6, threshold: th });
const lay = (S, o) => S.add(mk(S.U, o));
const col3 = c => new THREE.Color(c);
const mixc = (a, b, p) => '#' + col3(a).lerp(col3(b), clamp(p)).getHexString();
const setL = (S, x, y, r, lit, c) => { S.U.uLight.value.x = x; S.U.uLight.value.y = y; S.U.uLightR.value = r; S.U.uLit.value = lit; if (c) S.U.uLightCol.value.set(c); };
const fsOf = (S, z) => S.cam.position.z - z;
const slowBlink = (t, per = 4.2, ph = 0) => 1 - .92 * Math.max(0, 1 - Math.abs(((t + ph) % per) - .18) / .18);
const bob = (t, f, a, p = 0) => Math.sin(t * f + p) * a;
export const G = -.06;                       // the floor line
export const WX = .03, WY = G + .29, WZ = -.26, WW = .05, WH = .072;   // the high window (centre, size) in the back wall
export const PX = .042, PZ = -.095;           // the patch of light on the floor (centre)
const COLX = [-.15, -.09, -.03, .03, .09, .15], COLZ = -.215;
// colour ladder: [cold, gold]
export const PAL = {
  wall: ['#36406a', '#c9b48a'], wall2: ['#2c3560', '#8d7d62'], cols: ['#222a52', '#5c5244'], bench: ['#1c2346', '#2e2820'], floor: ['#252d52', '#3a3226'],
  front: ['#06081a', '#14121f'], patch: ['#aab4d4', '#ffe7b0'], fig: ['#07091a', '#0d0a12'], rim: ['#cdd8ff', '#ffe2b0'], cool: '#2c3348',
};
const P = (k, p) => mixc(PAL[k][0], PAL[k][1], p);

// —— light (additive, analytic edges) ——
export function soft(w, h, col = '#fff3dc', { wx = .6, px = 2, wy = .9, py = 6 } = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({
    uniforms: { col: { value: new THREE.Color(col) }, k: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vUv; uniform vec3 col; uniform float k; void main(){
      float dx = abs(vUv.x - .5) * 2., dy = abs(vUv.y - .5) * 2.;
      float a = exp(-pow(dx / ${wx.toFixed(3)}, ${px.toFixed(1)}) * 2.5) * exp(-pow(dy / ${wy.toFixed(3)}, ${py.toFixed(1)}) * 2.5);
      a *= (1. - smoothstep(.8, 1., dx)) * (1. - smoothstep(.85, 1., dy));
      gl_FragColor = vec4(col * a * k, 1.); }`,
  }));
  m.renderOrder = 10; m.userData.set = k => { m.material.uniforms.k.value = k; m.visible = k > .002; }; return m;
}
// the shaft of light from the window down to the patch on the floor: a quad between two world segments, soft at the sides, brighter near the floor.
// set(k, open): open scales its width (the shaft narrows on «atada», opens on «desatada»)
function shaft(S, { top = [WX, WY - WH * .35, WZ + .004], bot = [PX, G + .001, PZ], wt = WW * .8, wb = .07, col = '#cfd8f0' } = {}) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(12), uv = new Float32Array([0, 1, 1, 1, 0, 0, 1, 0]);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex([0, 2, 1, 1, 2, 3]);
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    uniforms: { col: { value: new THREE.Color(col) }, k: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vUv; uniform vec3 col; uniform float k; void main(){
      float dx = abs(vUv.x - .5) * 2.; float a = exp(-pow(dx / .7, 2.) * 2.2) * (1. - smoothstep(.85, 1., dx));
      float l = .35 + .65 * smoothstep(1., .1, vUv.y); a *= l * smoothstep(1., .96, vUv.y) * smoothstep(0., .03, vUv.y);
      gl_FragColor = vec4(col * a * k, 1.); }`,
  }));
  m.renderOrder = 9; m.frustumCulled = false; S.scene.add(m);
  const set = (k, open = 1) => {
    const p = [[top[0] - wt / 2 * open, top[1], top[2]], [top[0] + wt / 2 * open, top[1], top[2]], [bot[0] - wb / 2 * open, bot[1], bot[2]], [bot[0] + wb / 2 * open, bot[1], bot[2]]];
    p.flat().forEach((v, i) => { pos[i] = v; }); geo.attributes.position.needsUpdate = true;
    m.material.uniforms.k.value = k; m.visible = k > .002;
  };
  set(0); return { m, set, col: c => m.material.uniforms.col.value.set(c) };
}

// the lattice of the window: four openings (2 × 2) in a frame; the same shape, stretched and skewed, is the patch on the floor
const lattice = (x, w, h, sk = 0) => {
  const m = w * .09, gw = (w - 3 * m) / 2, gh = (h - 3 * m) / 2;
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const x0 = -w / 2 + m + i * (gw + m), y0 = -h / 2 + m + j * (gh + m), s0 = sk * (y0 / h), s1 = sk * ((y0 + gh) / h);
    x.beginPath(); x.moveTo(x0 + s0, y0); x.lineTo(x0 + gw + s0, y0); x.lineTo(x0 + gw + s1, y0 + gh);
    if (j === 1) x.quadraticCurveTo(x0 + gw / 2 + s1, y0 + gh + gw * .55, x0 + s1, y0 + gh); else x.lineTo(x0 + s1, y0 + gh);
    x.closePath(); x.fill();
  }
};
// a flat sheet lying on the floor (canvas +y → world −z, i.e. away from the camera)
const flat = (m, x, z, y = G) => { m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); return m; };
// a standing shadow lying on the floor, feet at the origin, head toward the camera (+z)
const shadowSheet = (S, len = .2, wid = .05, col = '#020308') => lay(S, { w: wid * 1.2, h: len, col, trans: 0, shadow: false, recv: false, ppm: 2400, finish: { rim: 0, under: 0, grain: false }, draw: x => {
  x.translate(0, -len / 2); x.scale(wid, len); x.beginPath(); x.moveTo(-.2, 0); x.bezierCurveTo(-.25, .3, -.2, .6, -.14, .8); x.quadraticCurveTo(-.1, .88, 0, .88); x.quadraticCurveTo(.12, .88, .14, .8); x.bezierCurveTo(.2, .6, .25, .3, .2, 0); x.closePath(); x.fill(); x.beginPath(); x.ellipse(0, .935, .1, .055, 0, 0, 7); x.fill();
} });
const lieDown = (m, x, z, len) => { m.rotation.set(-Math.PI / 2, 0, Math.PI); m.position.set(x, G + .0008, z + len / 2); return m; };   // feet at z, head toward the camera

// —— the synagogue. o.door: an open door in the back wall (S9). Returns handles + warm(p) (0 cold … 1 gold) ——
export function synagogue(S, o = {}) {
  const R = mulberry(5);
  // behind the window: the sky (its colour/brightness set per frame)
  const sky = skyPanel({ w: .16, h: .2, x: WX, y: WY, z: WZ - .03, gain: 1, stops: [[0, '#ffffff'], [.6, '#fff4e0'], [1, '#ffe6c0']] }); S.add(sky);
  S.add(skyPanel({ w: 3, h: 1.6, y: .2, z: o.door ? -.6 : WZ - .04, stops: [[0, '#05060f'], [1, '#05060f']] }));
  const DX = -.025, DW = .062, DH = .105;   // the door
  const holes = (x, grow = 0) => {
    x.beginPath(); x.roundRect(WX - WW / 2 - grow, WY - WH / 2 - grow, WW + 2 * grow, WH + 2 * grow, [WW * .5 + grow, WW * .5 + grow, 0, 0]); x.fill();
    if (o.door) { x.beginPath(); x.roundRect(DX - DW / 2 - grow, G - .01, DW + 2 * grow, DH + .01 + grow, [DW * .5, DW * .5, 0, 0]); x.fill(); }
  };
  // three wall sheets, back to front; the front ones have larger openings (the depth of the wall) and stone courses
  const wallZ = [WZ, WZ + .012, WZ + .024];
  const walls = wallZ.map((z, i) => lay(S, { w: 1.4, h: .7, y: G + .3, z, col: i ? PAL.wall2[0] : PAL.wall[0], trans: .05, ppm: 1500, shadow: i === 2, finish: { rim: .3, under: .3, rimPx: 3 }, draw: x => {
    x.translate(0, -(G + .3));
    x.fillRect(-.7, G - .05, 1.4, .7);
    if (i === 0) { cut(x, () => holes(x)); return; }
    cut(x, () => { holes(x, .006 * i); for (let r = 0; r < 18; r++) { const y = G + .02 + r * .026 + i * .006; for (let c = -14; c < 14; c++) { if (R() < .6) continue; x.fillRect(c * .05 + (r % 2) * .025 + R() * .01, y, .044, .0012); } } });
  } }));
  // the window lattice (a dark frame with the four openings cut)
  const latt = lay(S, { w: WW + .02, h: WH + .03, x: WX, y: WY, z: WZ + .002, col: '#0a0c18', trans: .05, ppm: 6000, shadow: false, finish: { rim: .4, rimPx: 3 }, draw: x => {
    x.beginPath(); x.roundRect(-WW / 2 - .004, -WH / 2 - .004, WW + .008, WH + .008, [WW * .5 + .004, WW * .5 + .004, 0, 0]); x.fill(); cut(x, () => lattice(x, WW, WH));
  } });
  // six columns with capitals and an architrave
  const cols = lay(S, { w: 1.0, h: .3, y: G + .14, z: COLZ, col: PAL.cols[0], trans: .05, ppm: 2400, finish: { rim: .5, rimPx: 4, under: .35 }, draw: x => {
    x.translate(0, -(G + .14));
    for (const cx of COLX) { x.fillRect(cx - .008, G, .016, .19); x.fillRect(cx - .012, G, .024, .006); x.fillRect(cx - .013, G + .186, .026, .008); x.fillRect(cx - .011, G + .182, .022, .004); }
    x.fillRect(-.5, G + .194, 1, .016); x.fillRect(-.5, G + .212, 1, .004);
  } });
  // stone benches (two steps) at both sides of the aisle; the reading table
  const bench = (x0, x1, z, col, tr = .05) => lay(S, { w: x1 - x0 + .02, h: .05, x: (x0 + x1) / 2, y: G + .015, z, col, trans: tr, ppm: 2600, finish: { rim: .45, rimPx: 3, under: .3 }, draw: x => {
    const w = x1 - x0; x.translate(0, -.015); x.fillRect(-w / 2, -.005, w, .018); x.fillRect(-w / 2 + (x0 < 0 ? 0 : .012), .013, w - .012, .014);
  } });
  const benches = [bench(-.45, -.075, -.165, PAL.bench[0]), bench(.14, .45, -.165, PAL.bench[0])];
  const TX = .095, TZ = -.19;
  const table = lay(S, { w: .06, h: .05, x: TX, y: G + .02, z: TZ, col: PAL.cols[0], trans: .05, ppm: 5000, finish: { rim: .55, rimPx: 4, under: .35 }, draw: x => {
    x.translate(0, -.02); x.fillRect(-.022, .026, .044, .005); x.fillRect(-.02, 0, .004, .026); x.fillRect(.016, 0, .004, .026); x.fillRect(-.02, .008, .04, .002);
    x.beginPath(); x.moveTo(-.016, .031); x.lineTo(.016, .031); x.lineTo(.012, .036); x.lineTo(-.012, .036); x.closePath(); x.fill();   // a scroll lying on it (no letters)
  } });
  // the floor: a horizontal sheet of stone slabs (joints cut through) and a crack
  const floor = flat(lay(S, { w: 1.2, h: .34, col: PAL.floor[0], trans: .04, ppm: 1600, shadow: false, recv: true, finish: { rim: .2, under: .2, rimPx: 2 }, draw: x => {
    x.fillRect(-.6, -.17, 1.2, .34);
    cut(x, () => { const Q = mulberry(3); for (let r = 0; r < 9; r++) { const y = -.17 + r * .04 + Q() * .004; x.fillRect(-.6, y, 1.2, .0011); for (let c = 0; c < 26; c++) x.fillRect(-.6 + c * .05 + (r % 2) * .025 + Q() * .008, y, .0011, .04); }
      x.beginPath(); x.moveTo(-.07, .07); x.lineTo(-.04, .066); x.lineTo(-.02, .072); x.lineTo(.01, .066); x.lineTo(.0, .0675); x.lineTo(-.02, .0745); x.lineTo(-.04, .068); x.lineTo(-.07, .072); x.closePath(); x.fill(); });
  } }), 0, -.1);
  // the patch of light: the window's lattice, skewed and stretched along the floor
  const patch = flat(lay(S, { w: .11, h: .12, col: '#06070c', trans: 0, shadow: false, recv: false, ppm: 3000, finish: { rim: 0, under: 0, grain: false },
    draw: x => lattice(x, .052, .08, .012), glowDraw: x => { x.fillStyle = '#fff'; lattice(x, .052, .08, .012); }, glow: 1, glowCol: '#ffffff', glowRes: .8 }), PX, PZ, G + .0004);
  const front = lay(S, { w: 1.4, h: .1, y: G - .06, z: -.02, col: PAL.front[0], trans: .02, ppm: 1400, finish: { rim: .3 }, draw: x => { x.fillRect(-.7, -.05, 1.4, .1); } });
  const shf = shaft(S);
  const halo = burst(.24, .3, '#ffd79a'); halo.rotation.z = Math.PI; halo.position.set(WX, WY + .1, WZ - .02); S.add(halo); halo.userData.set(0);
  const Y = {
    sky, walls, latt, cols, benches, table, floor, patch, front, shaft: shf, halo,
    // p: 0 cold … 1 gold
    warm(p) {
      tint(walls[0], P('wall', p)); tint(walls[1], P('wall2', p)); tint(walls[2], P('wall2', p * .9)); tint(cols, P('cols', p)); tint(table, P('cols', p));
      benches.forEach(b => tint(b, P('bench', p))); tint(floor, P('floor', p)); tint(front, P('front', p)); tint(latt, mixc('#0a0c18', '#1a140c', p));
      patch.material.emissive.set(P('patch', p)); shf.col(mixc('#b8c4e6', '#ffe0a0', p));
      sky.material.color.set(mixc('#8b9ac4', '#ffd98a', p)).multiplyScalar(lerp(.9, 2.6, p));
    },
    // patch brightness, shaft brightness, shaft/patch width
    light(pk, sk = 0, open = 1) { patch.material.userData.u.uGlowLit.value = pk; patch.scale.x = Math.max(.05, open); shf.set(sk, open); },
    // a wall sheet turned translucent (0..1)
    glass(i, v) { walls[i].material.userData.u.uTrans.value = lerp(.05, .6, v); },
  };
  Y.warm(o.p ?? 0); Y.light(1, 0);
  return Y;
}
// the woman (bent / upright), Jesús, Clawd
export const woman = (S, o = {}) => { const W = bender(S.U, { h: o.h ?? .085, z: o.z ?? -.11, col: o.col || PAL.fig[0], head: 'veil', edge: o.edge || PAL.rim[0] }); S.scene.add(W.g); W.lit(o.lit ?? .3); return W; };
export const jesus = (S, o = {}) => { const J = human(S.U, { h: o.h ?? .09, z: o.z ?? -.2, col: o.col || PAL.fig[0], pose: 'stand', two: o.two ?? true, rim: .55, edge: o.edge || PAL.rim[0] }); S.scene.add(J.g); J.lit(o.lit ?? .3); return J; };
export const witness = (S, o = {}) => { const C = clawd(S.U, { u: o.u ?? .0024, z: o.z ?? -.12, glow: o.glow ?? .5 }); S.scene.add(C.g); return C; };
const flipX = (F, f) => { F.g.scale.x = (f ? -1 : 1) * Math.abs(F.g.scale.x); };

// —— camera-attached things: a mesh held at distance D in front of the camera, at fraction fy from the top of the frame ——
const _fw = new THREE.Vector3(), _up = new THREE.Vector3(), _rt = new THREE.Vector3();
function hold(S, m, D, fy, fx = .5) {
  S.cam.updateMatrixWorld(); S.cam.getWorldDirection(_fw); _up.set(0, 1, 0).applyQuaternion(S.cam.quaternion); _rt.set(1, 0, 0).applyQuaternion(S.cam.quaternion);
  const vh = 2 * Math.tan(THREE.MathUtils.degToRad(S.cam.fov / 2)) * D, vw = vh * S.cam.aspect;
  m.quaternion.copy(S.cam.quaternion); m.position.copy(S.cam.position).addScaledVector(_fw, D).addScaledVector(_up, vh * (.5 - fy)).addScaledVector(_rt, vw * (fx - .5));
  return vh;
}
// the paper title (only at the start): a strip of paper hanging on two threads from above the frame, high in the frame, over the dark stones
function titleStrip(S, T) {
  const W = .17, Hh = .07, TH = .16, CY = -TH / 2, R0 = mulberry(77), D = .06;
  const edge = []; for (let i = 0; i <= 60; i++) edge.push((R0() - .5) * .0018);
  const torn = x => {
    x.beginPath(); x.moveTo(-W / 2 + .001, CY - Hh / 2 + .001);
    for (let i = 0; i <= 60; i++) x.lineTo(-W / 2 + W * i / 60, CY - Hh / 2 + .0012 + edge[i]);
    for (let i = 0; i <= 12; i++) x.lineTo(W / 2 - .0012 + edge[(i * 5) % 61] * .7, CY - Hh / 2 + Hh * i / 12);
    for (let i = 60; i >= 0; i--) x.lineTo(-W / 2 + W * i / 60, CY + Hh / 2 - .0012 - edge[60 - i]);
    for (let i = 12; i >= 0; i--) x.lineTo(-W / 2 + .0012 - edge[(i * 7) % 61] * .7, CY - Hh / 2 + Hh * i / 12);
    x.closePath(); x.fill();
  };
  const m = mk(S.U, { w: W + .004, h: Hh + TH + .01, ay: CY, z: 0, col: '#e9dcbd', trans: .55, shadow: false, recv: false, ppm: 9000, finish: { rim: .35, under: .25, grainA: .9 }, draw: x => {
    torn(x);
    x.fillRect(-W * .36 - .0003, CY + Hh / 2 - .003, .0006, TH); x.fillRect(W * .36 - .0003, CY + Hh / 2 - .003, .0006, TH);   // the threads
    cut(x, () => {
      text(x, 'SIN VER EL CIELO', 0, CY + .009, .0158, 'Cinzel', { weight: 800, fill: '#000' });
      text(x, 'Lucas 13:10–17', 0, CY - .016, .0112, 'Playfair', { weight: 'italic 500', fill: '#000' });
    });
  }, glowDraw: x => { x.fillStyle = '#fff'; torn(x); }, glow: .5, glowCol: '#ffe6b8', glowRes: .25 });
  m.material.transparent = true; m.material.alphaTest = .02; m.material.alphaToCoverage = false; m.material.needsUpdate = true; m.renderOrder = 20;
  const g = new THREE.Group(); g.add(m); S.scene.add(g);
  return t => {
    const reveal = ss(seg(t, T.in, T.in + .55)), op = 1 - ss(seg(t, T.out - .45, T.out));
    const vh = hold(S, g, D, .2);
    m.scale.setScalar(.8 * vh * S.cam.aspect / W); m.rotation.z = .012 * Math.sin(t * 1.3);
    m.position.set(0, (1 - eio(reveal)) * vh * .3, 0);
    m.visible = reveal > .002 && op > .01; m.material.userData.u.uGlowLit.value = op; m.material.opacity = op;
  };
}
// a dark gradient over the subtitle band, held in front of the camera
function bandShade(S) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    uniforms: { k: { value: .6 }, col: { value: new THREE.Color('#04050c') } }, transparent: true, depthWrite: false, depthTest: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 vUv; uniform float k; uniform vec3 col; void main(){ float a = k * smoothstep(0., .4, 1. - vUv.y); gl_FragColor = vec4(col, a); }',
  }));
  m.renderOrder = 50; m.frustumCulled = false; S.scene.add(m);
  return k => { const vh = hold(S, m, .03, 1 - .34 / 2); m.scale.set(vh * S.cam.aspect * 1.1, vh * .34, 1); m.material.uniforms.k.value = k; m.visible = k > .01; };
}
// Clawd framing check: his bounding box in frame fractions (x from the left, y from the top), kept on window.__cl for tools/check.mjs
const _b = new THREE.Box3(), _v = new THREE.Vector3();
function frameOf(S, obj) {
  S.cam.updateMatrixWorld(); obj.updateMatrixWorld(true);
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  obj.traverse(o => { if (!o.isMesh || !o.visible || o.material.isShaderMaterial) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); _b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
    for (let i = 0; i < 8; i++) { _v.set(i & 1 ? _b.max.x : _b.min.x, i & 2 ? _b.max.y : _b.min.y, i & 4 ? _b.max.z : _b.min.z).project(S.cam); x0 = Math.min(x0, _v.x); x1 = Math.max(x1, _v.x); y0 = Math.min(y0, _v.y); y1 = Math.max(y1, _v.y); } });
  return { l: +((x0 + 1) / 2).toFixed(3), r: +((x1 + 1) / 2).toFixed(3), top: +((1 - y1) / 2).toFixed(3), bot: +((1 - y0) / 2).toFixed(3) };
}
const withBand = (fn, k) => E => {
  const s = fn(E); const sh = bandShade(s.S); const u = s.update;
  s.update = function (t) { u.call(this, t); sh(typeof k === 'function' ? k(t, E) : k); if (s.C) window.__cl = { t, id: fn.name, ...frameOf(s.S, s.C.g) }; };
  return s;
};
const coldGrade = (o = {}) => ({ vig: .5, sat: .95, lift: [.004, .002, .022], gain: [1.0, .99, 1.04], ...o });
const warmGrade = (o = {}) => ({ vig: .42, sat: 1.04, ...o });
const COLD = { light: [WX, G + .1, -.2], lightR: .16, lightCol: '#9fb0dc', key: .9, keyCol: '#aab4e0', amb: .3, ambCol: '#4a5590', floor: .25, keyPos: [-.05, .3, .25], keyTarget: [0, G, -.12] };
const GOLD = { light: [WX, G + .12, -.2], lightR: .22, lightCol: '#ffd79a', key: 1.4, keyCol: '#ffe2b8', amb: .32, ambCol: '#a08a70', floor: .32, keyPos: [-.05, .3, .25], keyTarget: [0, G, -.12] };
const bentClawd = (C, o = {}) => C.set({ tuck: 1, rot: -.15, look: .5, k: 1, ...o });

// S1 «Dieciocho años encorvada… y Jesús la llamó en sábado»: the floor seen from above, slow push-in toward the patch; the woman bent in profile,
// Clawd bent beside her; on «Jesús» the hem of a dark mantle comes in on the right at floor level and stops. Title 0.2–3.0 s.
function _S1(E) {
  const { H } = E;
  const S = stage(COLD);
  const Y = synagogue(S), W = woman(S), C = witness(S, { u: .0021, z: -.15 });
  const hem = jesus(S, { h: .12, z: -.04, lit: .3 });
  const title = titleStrip(S, { in: H.titulo, out: H.titulo_out });
  return { S, C, update(t) {
    const k = eio(seg(t, 0, E.dur + .3));
    aim(S.cam, [lerp(-.008, -.002, k), G + lerp(.3, .26, k), lerp(.42, .36, k), lerp(-.004, .002, k), G + .015, -.1], t, { hand: .0003 });
    Y.light(.9 + .1 * Math.sin(t * .7));
    W.set({ x: -.028, y: G, bend: 1, a: .05 + bob(t, .6, .02) });
    bentClawd(C, { x: -.05, y: G, look: lerp(.2, .7, ss(seg(t, .5, 2.5))), blink: slowBlink(t, 4.4, 1) });
    const m = eo(seg(t, H.manto - .2, H.manto + .9)); hem.set({ x: lerp(.13, .064, m), y: G, a: .05 }); flipX(hem, true);
    title(t);
    this._f = fsOf(S, -.1);
  }, post() { return { focus: this._f, aper: 6, maxCoc: 5, bloom: blo(.35, 1.0) }; }, grade() { return coldGrade(); } };
}

// S2 «Yo miro el suelo con ella»: a low side insert, her head and shoulder and, lower and nearer, Clawd; rack focus from the crack in the floor to them
function _S2(E) {
  const S = stage(COLD);
  const Y = synagogue(S), W = woman(S, { lit: .6 }), C = witness(S, { u: .0018, z: -.092 });
  return { S, C, update(t) {
    const k = seg(t, E.T0, E.T0 + E.dur);
    aim(S.cam, [lerp(-.012, -.006, k), G + .07, .2, lerp(-.01, -.005, k), G + .024, -.1], t, { hand: .0002 });
    Y.light(.9);
    W.set({ x: -.035, y: G, bend: 1, a: .04 });
    const bl = Math.max(0, 1 - Math.abs(t - (E.T0 + .7)) / .22);
    bentClawd(C, { x: -.03, y: G, look: .6, blink: 1 - .95 * bl });
    this._f = lerp(fsOf(S, -.07), fsOf(S, -.1), ss(seg(t, E.T0 + .1, E.T0 + .8)));
  }, post() { return { focus: this._f, aper: 10, maxCoc: 8, bloom: blo(.3, 1.1) }; }, grade() { return coldGrade(); } };
}

// S3 (Él enseña): a lateral travelling at floor level, front bench and the feet of the seated people (almost black, fast), columns cut at
// half height (slow); far away, Jesús standing by the reading table with a scroll. Clawd's edge looks in from the left, bent.
function _S3(E) {
  const S = stage({ ...COLD, light: [.09, G + .08, -.2] });
  const Y = synagogue(S);
  const J = jesus(S, { h: .068, z: -.2, two: false, lit: .9 });
  lay(S, { w: .5, h: .06, x: .02, y: G - .01, z: .1, col: '#04050e', trans: .02, ppm: 3000, finish: { rim: .35, rimPx: 3 }, draw: x => {   // the near bench: feet and hems of the seated
    const Q = mulberry(8); x.translate(-.02, .01); x.fillRect(-.25, -.03, .5, .022);
    for (let u = -.22; u < .25; u += .045 + Q() * .015) { const w = .02 + Q() * .008, hb = -.008 + Q() * .006, top = .03;
      x.beginPath(); x.moveTo(u - w / 2, top); x.lineTo(u + w / 2, top); x.quadraticCurveTo(u + w / 2 + .002, hb + .004, u + w / 2 - .001, hb); x.lineTo(u - w / 2 + .002, hb + .001); x.closePath(); x.fill();
      x.beginPath(); x.ellipse(u + w * .25, -.008, .007, .0028, 0, 0, 7); x.fill(); x.fillRect(u - .002, -.009, .005, hb + .01); } } });
  Y.front.position.y = G - .05;
    const C = witness(S, { u: .0019, z: -.06 });
  return { S, C, update(t) {
    const k = eio(seg(t, E.T0 - .3, E.T0 + E.dur + .2)), cx = lerp(-.025, .02, k);
    aim(S.cam, [cx, G + .04, .32, cx + .01, G + .03, -.2], t, { hand: .0003 });
    Y.light(1.2); setL(S, .05, G + .07, .26, 1.7); S.key.intensity = 1.3; S.amb.intensity = .45;
    J.set({ x: .055, y: G, a: .9 }); flipX(J, true);
    bentClawd(C, { x: cx - .012 - .004 * k, y: G, look: .8, walk: t * 7, stride: .25 });
    this._f = fsOf(S, -.2);
  }, post() { return { focus: this._f, aper: 7, maxCoc: 7, bloom: blo(.3, 1.1) }; }, grade() { return coldGrade(); } };
}

// S4 «Ella no puede enderezarse» + silence 1: the woman alone in the aisle, the dark high wall cut by the frame; slow dolly back, then locked.
// In the silence a standing shadow comes into the patch of light in front of her and stops. Clawd beside her, bent, his glow goes down.
function _S4(E) {
  const { H } = E;
  const S = stage(COLD);
  const Y = synagogue(S), W = woman(S), C = witness(S);
  const sh = shadowSheet(S, .16, .05);
  return { S, C, update(t) {
    const k = eio(seg(t, E.T0, H.silencio1));
    aim(S.cam, [-.01, G + .13, lerp(.41, .47, k), -.005, G + .045, -.11], t, { hand: t > H.silencio1 ? 0 : .0003 });
    Y.light(.95);
    W.set({ x: -.03, y: G, bend: 1, a: .04 });
    const q = ss(seg(t, H.silencio1, H.silencio1 + .4));
    bentClawd(C, { x: -.055, y: G, look: .6, k: lerp(1, .3, q), blink: 1 });
    const s = eo(seg(t, H.sombra, H.sombra + .55)); lieDown(sh, lerp(PX + .13, PX + .0, s), PZ - .05, .16); sh.visible = s > 0;
    this._f = fsOf(S, -.11);
  }, post() { return { focus: this._f, aper: 6, maxCoc: 5, bloom: blo(.3, 1.05) }; }, grade() { return coldGrade({ vig: .58 }); } };
}

// S5 «Él la ve. La llama: Mujer, eres libre de tu enfermedad»: reverse shot at the height of her eyes. Far down the aisle Jesús standing, whole;
// he turns to her and opens his hand (calling, not touching). On «Mujer» rack focus and a short dolly in to her in the foreground; she turns her
// head a little toward the voice. Clawd at the lower left, bent, out of focus; his eyes go from her to him.
function _S5(E) {
  const { H } = E;
  const S = stage({ ...COLD, light: [.03, G + .08, -.2], lightR: .2 });
  const Y = synagogue(S);
  const J = jesus(S, { h: .085, z: -.2, lit: .8 });
  const W = woman(S, { z: -.035, h: .085, lit: .35 }), C = witness(S, { u: .0019, z: -.045 });
  return { S, C, update(t) {
    const m = ss(seg(t, H.mujer - .1, H.mujer + 1.2));
    aim(S.cam, [lerp(-.004, -.012, m), G + .05, lerp(.42, .38, m), lerp(.004, -.008, m), G + .04, -.12], t, { hand: .0003 });
    Y.light(.95);
    const call = ss(seg(t, H.llama - .1, H.llama + .5));
    J.set({ x: .045, y: G, a: lerp(.05, 1.1, call) }); flipX(J, true);
    W.set({ x: -.03, y: G, bend: lerp(1, .9, ss(seg(t, H.mujer + .3, H.mujer + 1.2))), a: .04 });
    bentClawd(C, { x: -.036, y: G, look: lerp(-.2, .9, ss(seg(t, H.llama - .3, H.llama + .3))) });
    this._f = lerp(fsOf(S, -.2), fsOf(S, -.035), m);
  }, post() { return { focus: this._f, aper: 9, maxCoc: 8, bloom: blo(.32, 1.05) }; }, grade() { return coldGrade(); } };
}

// S6 «Pone las manos sobre ella…» + silence 2: profile, medium close, locked. Both arms of Jesús come down and rest on her back and shoulder.
// In the silence nothing moves. Clawd still, bent, to the left and a little further away; glow at .25, no arms, no blink.
function _S6(E) {
  const { H } = E;
  const S = stage({ ...COLD, light: [.02, G + .1, -.2], lightR: .18 });
  const Y = synagogue(S);
  const W = woman(S, { z: -.11, lit: .6 });
  const J = jesus(S, { h: .088, z: -.105, lit: .6 });
  const C = witness(S, { u: .0018, z: -.085 });
  return { S, C, update(t) {
    aim(S.cam, [.006, G + .075, .46, .008, G + .045, -.11], t, { hand: t > H.silencio2 ? 0 : .0002 });
    Y.light(.95);
    W.set({ x: -.028, y: G, bend: 1, a: .04 });
    const d = ss(seg(t, H.manos + .1, H.manos + 1.4));
    J.set({ x: .055, y: G, a: lerp(.1, 1.45, d) }); flipX(J, true);
    bentClawd(C, { x: -.046, y: G, look: .6, k: .25, blink: 1 });
    this._f = fsOf(S, -.11);
  }, post() { return { focus: this._f, aper: 7, maxCoc: 6, bloom: blo(.3, 1.05) }; }, grade() { return coldGrade({ vig: .55 }); } };
}

// S7 signature shot «Al instante se endereza… glorificando a Dios»: her back turns on the hip (anticipation, 0.9 s to upright, head and mantle
// settle after). The camera rises with her for the first time: tilt and crane up from the patch, along the shaft, up the wall to the high
// window. On «glorificando» the wall sheets turn translucent back to front (0.35 s each) with a warm tint, the sky behind the lattice lights
// up gold, one burst behind the window. She ends standing in the shaft, face lifted, arms a little open. Clawd stays still, bent, lower left,
// out of the shaft; only his eyes rise halfway through.
function _S7(E) {
  const { H } = E;
  const S = stage(COLD);
  const Y = synagogue(S), W = woman(S, { lit: .6 }), C = witness(S, { u: .0022, z: -.2 });
  const cold = col3('#9fb0dc'), gold = col3('#ffd79a');
  const c0 = [-.024, G + .16, .26, -.02, G + .03, -.11], c1 = [-.008, G + .03, .78, .012, G + .1, -.22];
  return { S, C, update(t) {
    const A = H.endereza;
    const ant = ss(seg(t, A - .35, A - .05)) * (1 - ss(seg(t, A - .05, A + .1)));
    const up = eio(seg(t, A, A + .9)), settle = Math.sin(clamp(seg(t, A + .85, A + 1.35)) * Math.PI) * .06;
    const bend = 1 + .03 * ant - 1.12 * up + settle;
    const raise = ss(seg(t, H.gloria - .2, H.gloria + .7));
    W.set({ x: -.02, y: G, bend: Math.max(-.12, bend), a: lerp(.04, 1.8, raise), a2: lerp(.04, 1.2, raise) });
    W.lit(lerp(.6, 1.2, raise), mixc(PAL.rim[0], PAL.rim[1], up));
    const c = eio(seg(t, A + .05, E.T0 + E.dur - .1));
    aim(S.cam, c0.map((v, i) => lerp(v, c1[i], c)), t, { hand: .0002 });
    const g = H.gloria, gl = i => ss(seg(t, g + i * .35, g + .35 + i * .35));
    Y.glass(0, gl(0)); Y.glass(1, gl(1)); Y.glass(2, gl(2));
    const p = Math.max(ss(seg(t, A, g + .3)) * .45, ss(seg(t, g, g + 1.2)));
    Y.warm(p); Y.light(lerp(.95, 1.6, p), lerp(.25, 1.1, up) * lerp(.8, 1.2, p));
    Y.halo.userData.set(ss(seg(t, g + .3, g + 1.3)) * .9);
    setL(S, WX, lerp(G + .1, WY - .05, c), lerp(.16, .3, p), lerp(1, 1.6, p), '#' + cold.clone().lerp(gold, p).getHexString());
    S.key.intensity = lerp(.9, 1.4, p); S.key.color.copy(col3('#aab4e0').lerp(col3('#ffe2b8'), p)); S.amb.color.copy(col3('#4a5590').lerp(col3('#a08a70'), p));
    bentClawd(C, { x: -.048, y: G, look: lerp(.6, .3, up), k: .25, blink: 1 });
    C.eyeL.position.y = C.eyeR.position.y = (7 + .8 * ss(seg(t, A + .6, A + 1.2))) * .0022;
    this._p = p; this._f = fsOf(S, -.11);
  }, post() { return { focus: this._f, aper: 6, maxCoc: 5, bloom: blo(lerp(.3, .5, this._p), 1.0) }; }, grade() { return this._p > .5 ? warmGrade() : coldGrade({ sat: lerp(.95, 1.04, this._p) }); } };
}

// S8 «El jefe de la sinagoga, indignado, dice a la gente: Hay seis días para trabajar. Vengan… no en sábado»: for the first time the camera is at
// the height of a standing person. The head of the synagogue by the reading table, facing the people (not Jesús), a hand open at half height,
// sober, a colder grey-blue. On «seis días» the camera pulls back along the six columns while gold light falls between them, one shaft after
// another; then it travels to the woman standing in the light. Clawd, upright, seated among the people on the near bench; his eyes go column to column.
function _S8(E) {
  const { H } = E;
  const S = stage({ ...GOLD, light: [0, G + .12, -.2], lightR: .3 });
  const Y = synagogue(S, { p: 1 }); Y.walls.forEach((w, i) => Y.glass(i, .7));
  const shafts = [-.12, -.06, 0, .06, .12, .18].map(x => { const m = soft(.03, .21, '#ffd99a', { wx: .5, wy: .95, py: 4 }); m.position.set(x, G + .1, COLZ + .006); S.add(m); return m; });
  const jefe = bender(S.U, { h: .09, z: -.16, col: PAL.cool, head: 'cloth', edge: '#ffe2b0' }); S.scene.add(jefe.g); jefe.lit(.6);
  [-.2, -.14, -.26].forEach(x => { const p = human(S.U, { h: .08, z: -.07, col: '#120e14', pose: 'sit', rim: .5 }); S.scene.add(p.g); p.set({ x, y: G + .01, a: .5 }); });
  lay(S, { w: .3, h: .03, x: -.2, y: G + .002, z: -.068, col: '#18141c', trans: .05, ppm: 2400, finish: { rim: .45 }, draw: x => x.fillRect(-.15, -.012, .3, .022) });
  const W = woman(S, { z: -.18, h: .08, col: '#0d0a12', edge: PAL.rim[1], lit: 1.1 });
  const C = witness(S, { u: .0018, z: -.066 });
  return { S, C, update(t) {
    const s0 = H.seis, k = eio(seg(t, s0 - .1, H.l11 + .6)), k2 = eio(seg(t, H.l11 + .2, E.T0 + E.dur));
    const cx = lerp(.05, .015, k) + lerp(0, .15, k2), cz = lerp(.34, .72, k) - lerp(0, .3, k2);
    aim(S.cam, [cx, G + .075, cz, cx, G + .045, -.15], t, { hand: .0003 });
    Y.light(1.3, .7);
    jefe.set({ x: .082, y: G, bend: .04, a: lerp(.3, .95, ss(seg(t, H.jefe + .4, H.jefe + 1.2))) + bob(t, 1.3, .03), flip: true });
    shafts.forEach((m, i) => m.userData.set(ss(seg(t, s0 + i * .16, s0 + .3 + i * .16)) * .55));
    W.set({ x: .19, y: G, bend: -.08, a: .35, a2: .45 });
    const cnt = clamp((t - s0) / 1.1), lk = t < s0 ? .4 : lerp(-1, 1, cnt);
    C.set({ x: cx - .024, y: G + .008, look: t > H.l11 + .2 ? .9 : lk, blink: slowBlink(t, 3.6), k: .9 });
    this._f = lerp(fsOf(S, -.16), fsOf(S, -.2), k);
  }, post() { return { focus: this._f, aper: 6, maxCoc: 5, bloom: blo(.4, 1.0) }; }, grade() { return warmGrade(); } };
}

// S9 «Él responde: ¿no desatan en sábado su buey o asno para llevarlo a beber?»: Jesús standing, facing the room, an open hand. In the back
// wall the open door (a frame in the frame): far away, in the courtyard, an ox and a donkey tied to a post beside a trough. Nobody unties them.
// Dolly in toward the door. Clawd on the threshold, his back to the room, looking out; the animals and he at the same scale.
function _S9(E) {
  const { H } = E;
  const S = stage({ ...GOLD, light: [-.025, G + .05, -.3], lightR: .2 });
  const Y = synagogue(S, { door: true, p: 1 }); Y.walls.forEach((w, i) => Y.glass(i, .35)); Y.light(1.2, .5); Y.cols.visible = false;
  S.add(skyPanel({ w: .5, h: .3, x: -.025, y: G + .12, z: -.42, gain: .95, stops: [[0, '#e8b878'], [.6, '#f3cf94'], [1, '#f7dcae']] }));
  lay(S, { w: .5, h: .06, x: -.025, y: G - .012, z: -.37, col: '#8a6a40', trans: .3, ppm: 2400, finish: { rim: .4 }, draw: x => { x.beginPath(); x.moveTo(-.25, -.03); x.lineTo(-.25, .02); for (let u = -.25; u <= .25; u += .005) x.lineTo(u, .02 + .003 * Math.sin(u * 50)); x.lineTo(.25, -.03); x.closePath(); x.fill(); } });
  lay(S, { w: .02, h: .07, x: -.022, y: G + .02, z: -.35, col: '#3a2c1c', trans: .1, ppm: 6000, finish: { rim: .4 }, draw: x => { x.fillRect(-.0018, -.035, .0036, .05); x.fillRect(-.004, .012, .008, .003); } });
  lay(S, { w: .05, h: .02, x: -.005, y: G - .002, z: -.345, col: '#3a2c1c', trans: .1, ppm: 6000, finish: { rim: .4 }, draw: x => { x.beginPath(); x.moveTo(-.018, .006); x.lineTo(.018, .006); x.lineTo(.014, -.006); x.lineTo(-.014, -.006); x.closePath(); x.fill(); } });
  const O = ox(S.U, { L: .03, z: -.352, col: '#1e160e', trans: .05 }); O.position.set(-.044, G - .003 + .03 * 1.1 * .55, -.352);
  const D = donkey(S.U, { L: .023, z: -.356, col: '#2a1e12', trans: .05 }); D.position.set(-.002, G - .003 + .023 * 1.4 * .55, -.356); D.scale.x = -1; S.add(O, D);
  lay(S, { w: .08, h: .03, x: -.022, y: G + .02, z: -.349, col: '#2a2014', trans: 0, shadow: false, recv: false, ppm: 8000, finish: { rim: 0, under: 0 }, draw: x => {
    x.lineWidth = .0005; x.beginPath(); x.moveTo(0, .008); x.quadraticCurveTo(-.006, .0, -.012, .002); x.stroke(); x.beginPath(); x.moveTo(0, .008); x.quadraticCurveTo(.008, .0, .016, .006); x.stroke();
  } });
  const J = jesus(S, { h: .095, z: -.07, edge: PAL.rim[1], lit: .9, col: '#0d0a12' });
  const C = witness(S, { u: .0017, z: -.24 });
  return { S, C, update(t) {
    const k = eio(seg(t, E.T0, E.T0 + E.dur + .3));
    aim(S.cam, [lerp(.03, .01, k), G + .06, lerp(.45, .34, k), lerp(.01, -.01, k), G + .055, -.3], t, { hand: .0003 });
    J.set({ x: .05, y: G, a: lerp(.3, .75, ss(seg(t, H.l12 + .3, H.l12 + 1.2))) }); flipX(J, true);
    C.set({ x: -.034, y: G, look: 0, k: .9 }); C.eyeL.visible = C.eyeR.visible = false;
    this._f = lerp(fsOf(S, -.07), fsOf(S, -.3), ss(seg(t, H.buey - .8, H.buey)));
  }, post() { return { focus: this._f, aper: 6, maxCoc: 6, bloom: blo(.38, 1.05) }; }, grade() { return warmGrade(); } };
}

// S10 «¿Y esta hija de Abraham, atada dieciocho años, no debía ser desatada?»: she stands in the gold shaft, in profile, face lifted to the
// window; Jesús beside her, an open hand toward her (not touching). On «atada» the shaft narrows to half for a moment; on «desatada» it opens
// fully, from the lattice to the floor. Slow dolly in. Clawd lower left, upright, looking up at her; still.
function _S10(E) {
  const { H } = E;
  const S = stage({ ...GOLD, light: [WX, G + .14, -.2], lightR: .26 });
  const Y = synagogue(S, { p: 1 }); Y.walls.forEach((w, i) => Y.glass(i, .7));
  const W = woman(S, { z: -.1, edge: PAL.rim[1], lit: 1.1, col: '#0d0a12' });
  const J = jesus(S, { h: .09, z: -.115, edge: PAL.rim[1], lit: .8, col: '#0d0a12' });
  const C = witness(S, { u: .0022, z: -.09 });
  return { S, C, update(t) {
    const k = eio(seg(t, E.T0, E.T0 + E.dur + .3));
    aim(S.cam, [.032, G + .07, lerp(.5, .43, k), .035, G + .058, -.12], t, { hand: .0003 });
    const n = ss(seg(t, H.atada - .1, H.atada + .25)) * (1 - ss(seg(t, H.atada + .7, H.desatada))), o = ss(seg(t, H.desatada - .1, H.desatada + .5));
    const open = lerp(.8, .5, n) + .45 * o;
    Y.light(1.3 + .4 * o, 1.0 + .3 * o, open); Y.halo.userData.set(.5 + .5 * o);
    W.set({ x: .025, y: G, bend: -.12, a: .3, a2: .5 });
    J.set({ x: .08, y: G, a: .6 }); flipX(J, true);
    C.set({ x: -.012, y: G, look: .7, k: 1, blink: slowBlink(t, 4, .5) });
    C.eyeL.position.y = C.eyeR.position.y = 7.6 * .0022;
    this._f = fsOf(S, -.1);
  }, post() { return { focus: this._f, aper: 6, maxCoc: 5, bloom: blo(.45, 1.0) }; }, grade() { return warmGrade(); } };
}

// S11 «Sus adversarios se avergüenzan. La gente se alegra»: the whole synagogue in gold; crane down from the window to the room. Beside the
// table, in a colder sheet, the head of the synagogue and two more lower their heads (no caricature); on the benches the people turn to each
// other and lift their arms. In the centre the woman standing in the shaft. Clawd on the near bench among the people, upright, glow at 1.
function _S11(E) {
  const { H } = E;
  const S = stage({ ...GOLD, light: [WX, G + .16, -.2], lightR: .32 });
  const Y = synagogue(S, { p: 1 }); Y.walls.forEach((w, i) => Y.glass(i, .7)); Y.light(1.5, 1.1); Y.halo.userData.set(.6);
  const AX = [.07, .093, .116];
  const adv = AX.map((x, i) => { const b = bender(S.U, { h: .082 - i * .003, z: -.175 + (i % 2) * .006, col: PAL.cool, head: 'cloth', edge: '#ffe2b0' }); S.scene.add(b.g); b.lit(.45); return b; });
  const ppl = [[-.07, -.16, 0], [-.11, -.16, 1], [-.15, -.16, 0], [.16, -.16, 1], [-.1, -.06, 0], [-.075, -.06, 1]].map(([x, z, f]) => {
    const p = human(S.U, { h: .075, z, col: '#120e14', pose: 'sit', rim: .5, two: true }); S.scene.add(p.g); return { p, x, f }; });
  [-.07, .14].forEach(x => lay(S, { w: .14, h: .03, x, y: G + .002, z: -.065, col: '#18141c', trans: .05, ppm: 2400, finish: { rim: .45 }, draw: c => c.fillRect(-.07, -.012, .14, .022) }));
  const W = woman(S, { z: -.1, edge: PAL.rim[1], lit: 1.1, col: '#0d0a12', h: .08 });
  const C = witness(S, { u: .0019, z: -.168 });
  return { S, C, update(t) {
    const k = eio(seg(t, E.T0 - .2, H.l17 + .4));
    aim(S.cam, [.02, lerp(G + .14, G + .09, k), .6, .025, lerp(G + .105, G + .075, k), -.15], t, { hand: .0003 });
    const bow = ss(seg(t, H.verguenza + .2, H.verguenza + 1.2));
    adv.forEach((b, i) => b.set({ x: AX[i], y: G, bend: bow * (.32 + i * .04), a: .05, flip: i === 0 }));
    const joy = ss(seg(t, H.alegria - .1, H.alegria + .6));
    ppl.forEach(({ p, x, f }, i) => { p.set({ x, y: G + .011, a: lerp(.4, 1.55 + .12 * Math.sin(i), joy) + joy * bob(t, 3 + i * .3, .08, i) }); flipX(p, f); });
    W.set({ x: .03, y: G, bend: -.1, a: 1.8, a2: 1.2 });
    C.set({ x: -.035, y: G + .02, look: lerp(.5, -.3, joy), k: 1, aL: joy * .8, aR: joy * .8, blink: slowBlink(t, 3.4) });
    this._f = fsOf(S, -.1);
  }, post() { return { focus: this._f, aper: 5, maxCoc: 4, bloom: blo(.45, 1.0) }; }, grade() { return warmGrade(); } };
}

// S12 «Él la vio. ¿Tú también miras el suelo?»: the frame of S1, now gold: the floor from above and the lattice patch, and in it the long shadow
// of the woman standing. On «Él la vio» the camera tilts up, free now, to her standing against the light. Clawd big in the foreground lower
// right: on the question he looks down at the floor, then turns to the camera.
function _S12(E) {
  const { H } = E;
  const S = stage({ ...GOLD, light: [WX, G + .12, -.2], lightR: .3 });
  const Y = synagogue(S, { p: 1 }); Y.walls.forEach((w, i) => Y.glass(i, .7)); Y.halo.userData.set(.6);
  const W = woman(S, { z: -.1, edge: PAL.rim[1], lit: 1.0, col: '#0d0a12' });
  const sh = shadowSheet(S, .13, .04, '#0a0604');
  const C = witness(S, { u: .003, z: .0 });
  return { S, C, update(t) {
    const tl = eio(seg(t, H.leccion - .1, H.leccion + 1.4));
    aim(S.cam, [.0, lerp(G + .2, G + .037, tl), .38, lerp(.0, -.004, tl), lerp(G - .005, G + .042, tl), lerp(-.1, -.14, tl)], t, { hand: .0003 });
    Y.light(1.5, lerp(.5, 1.0, tl)); setL(S, WX, G + .12, .3, 1.5);
    W.set({ x: .036, y: G, bend: -.08, a: .35, a2: .5 });
    lieDown(sh, .038, -.1, .13);
    const down = ss(seg(t, H.cta, H.cta + .3)) * (1 - ss(seg(t, H.cta + 1.0, H.cta + 1.4)));
    const turn = ss(seg(t, H.cta + 1.0, H.cta + 1.5)), bl = Math.max(0, 1 - Math.abs(t - (H.cta + 2.1)) / .12);
    C.set({ x: -.014, y: G, look: lerp(.6, 0, turn) * (1 - down) + down * .2, tuck: .25 * down, k: 1, blink: 1 - .92 * bl });
    C.eyeL.position.y = C.eyeR.position.y = (7 - 1.2 * down) * .003;
    this._f = fsOf(S, -.03);
  }, post() { return { focus: this._f, aper: 7, maxCoc: 7, bloom: blo(.4, 1.05) }; }, grade() { return warmGrade({ vig: .38 }); } };
}

export const S1 = withBand(_S1, .7), S2 = withBand(_S2, .75), S3 = withBand(_S3, .7), S4 = withBand(_S4, .75), S5 = withBand(_S5, .75), S6 = withBand(_S6, .8),
  S7 = withBand(_S7, .85), S8 = withBand(_S8, .9), S9 = withBand(_S9, .9), S10 = withBand(_S10, .92), S11 = withBand(_S11, .9), S12 = withBand(_S12, .9);
