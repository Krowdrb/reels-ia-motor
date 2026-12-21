// Paper puppets: Clawd (a paper redraw of the pixel mascot, jointed), human silhouettes, the ship. Rotation only, like paper on a stick.
import * as THREE from 'three';
import { sheet } from './paper.js';
import { mulberry, TAU, lerp } from './lib.js';

export const PAPER = '#9a9a9a', BASE = new THREE.Color(PAPER).r;
export const tint = (m, hex, k = 1) => m.material.color.set(hex).multiplyScalar(k / BASE);
export const cut = (x, fn) => { x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; x.strokeStyle = '#000'; fn(); x.restore(); };
export const CLAY = '#D97757';

export function mk(U, o) {
  const m = sheet({ U, ...o, draw: (x, k) => { x.fillStyle = PAPER; x.strokeStyle = PAPER; o.draw(x, k); } });
  if (o.col) tint(m, o.col, o.tk ?? 1);
  return m;
}

// Clawd: origin under the feet, u = side of one pixel cell
export function clawd(U, { u = .0024, z = -.056, glow = .55 } = {}) {
  const g = new THREE.Group(); g.position.z = z;
  const block = (cw, ch, cx, cy, col, dz, o = {}) => {
    const w = cw * u, h = ch * u, m = u * .06;
    const mesh = sheet({
      U, w: w + u * .3, h: h + u * .3, x: cx * u, y: cy * u, z: dz, ax: (o.ax || 0) * u, ay: (o.ay || 0) * u, trans: .5, shadow: o.shadow ?? false, recv: false, ppm: 9000,
      finish: { rim: .5, under: .35, rimPx: 4, underPx: 4, grainA: .5 },
      draw: x => { x.fillStyle = PAPER; x.fillRect(-w / 2 + m, -h / 2 + m, w - 2 * m, h - 2 * m); },
      glowDraw: o.noGlow ? undefined : x => { x.fillStyle = '#fff'; x.fillRect(-w / 2, -h / 2, w, h); }, glow: o.noGlow ? 0 : glow, glowCol: CLAY, glowRes: .2,
    });
    tint(mesh, col); g.add(mesh); return mesh;
  };
  const body = block(12, 8, 0, 6, CLAY, 0, { shadow: true });
  const armL = block(2, 2, -7, 5, CLAY, -.0004, { ax: 1 }), armR = block(2, 2, 7, 5, CLAY, -.0004, { ax: -1 });
  const legs = [-4.5, -2.5, 2.5, 4.5].map(cx => block(1, 2, cx, 1, CLAY, -.0004, { ay: 1 }));
  const eyeL = block(1, 2, -3.5, 7, '#1a120d', .0004, { noGlow: true }), eyeR = block(1, 2, 3.5, 7, '#1a120d', .0004, { noGlow: true });
  const glowMeshes = [body, armL, armR, ...legs];
  return {
    g, body, armL, armR, legs, eyeL, eyeR,
    // armL/armR radians (raised = positive away from the body), walk = phase, look -1..1, blink 0 shut..1 open, k = self glow
    set({ x = 0, y = 0, rot = 0, aL = 0, aR = 0, walk = 0, stride = 0, look = 0, blink = 1, k = 1, s = 1, tuck = 0 }) {
      g.position.x = x; g.position.y = y - tuck * 2 * u * s; g.rotation.z = rot; g.scale.setScalar(s);
      armL.rotation.z = -aL * .55; armR.rotation.z = aR * .55;   // scaled so a raised arm stays beside the body instead of swinging behind it
      legs.forEach((l, i) => { l.rotation.z = Math.sin(walk + i * Math.PI) * stride; });
      for (const [e, cx] of [[eyeL, -3.5], [eyeR, 3.5]]) { e.position.x = (cx + look * .9) * u; e.scale.y = Math.max(.12, blink); }
      for (const m of glowMeshes) m.material.emissiveIntensity = glow * k;
    },
  };
}

// Human silhouette, side view, facing +x. h = standing height. Pose: stand | sit | kneel. Rotating arm at the shoulder.
const POSES = {
  stand: { sh: [.01, .74], draw(x) {
    x.beginPath(); x.moveTo(-.18, 0); x.bezierCurveTo(-.21, .26, -.17, .52, -.13, .68); x.quadraticCurveTo(-.11, .79, -.03, .81); x.lineTo(.05, .81);
    x.quadraticCurveTo(.13, .77, .13, .66); x.bezierCurveTo(.15, .45, .21, .22, .21, 0); x.closePath(); x.fill();
    x.beginPath(); x.arc(.015, .905, .092, 0, 7); x.fill();
    x.beginPath(); x.moveTo(.1, .925); x.lineTo(.136, .876); x.lineTo(.098, .866); x.closePath(); x.fill();   // a small nose, no features
    x.beginPath(); x.moveTo(.03, 1.0); x.quadraticCurveTo(-.085, 1.0, -.1, .89); x.quadraticCurveTo(-.108, .82, -.122, .735); x.lineTo(-.02, .79); x.closePath(); x.fill();   // short head cloth
    x.fillRect(-.05, .76, .1, .12); x.beginPath(); x.moveTo(.1, .85); x.quadraticCurveTo(.118, .8, .1, .7); x.quadraticCurveTo(.06, .72, -.02, .76); x.lineTo(0, .88); x.closePath(); x.fill();   // neck and beard
  } },
  sit: { sh: [.0, .52], draw(x) {
    x.beginPath(); x.moveTo(-.27, 0); x.bezierCurveTo(-.32, .2, -.27, .42, -.13, .56); x.quadraticCurveTo(-.03, .63, .05, .56); x.bezierCurveTo(.1, .42, .3, .37, .36, .27); x.lineTo(.38, 0); x.closePath(); x.fill();
    x.beginPath(); x.arc(.075, .63, .092, 0, 7); x.fill();
    x.beginPath(); x.moveTo(.16, .655); x.lineTo(.188, .61); x.lineTo(.158, .597); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(.09, .725); x.quadraticCurveTo(-.03, .725, -.05, .6); x.quadraticCurveTo(-.08, .5, -.11, .4); x.lineTo(.02, .52); x.closePath(); x.fill();
  } },
  kneel: { sh: [.02, .58], draw(x) {
    x.beginPath(); x.moveTo(-.3, 0); x.bezierCurveTo(-.3, .13, -.24, .32, -.15, .5); x.quadraticCurveTo(-.11, .62, -.02, .65); x.lineTo(.06, .65); x.quadraticCurveTo(.13, .61, .13, .5); x.bezierCurveTo(.13, .35, .2, .2, .26, 0); x.closePath(); x.fill();
    x.beginPath(); x.arc(.04, .745, .092, 0, 7); x.fill();
    x.beginPath(); x.moveTo(.075, .73); x.lineTo(.16, .62); x.lineTo(.05, .65); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(-.07, .82); x.quadraticCurveTo(-.13, .74, -.12, .58); x.lineTo(0, .7); x.closePath(); x.fill();
  } },
};
export function human(U, { h = .085, z = -.085, col = '#07101a', pose = 'stand', trans = .05, rim = .6, two = false } = {}) {
  const g = new THREE.Group(); g.position.z = z; const P = POSES[pose], W = h * 1.1, H_ = h * 1.12;
  const finish = { rim, rimPx: 4, under: .2, rimCol: `rgba(255,226,170,${rim})` };
  const body = mk(U, { w: W, h: H_, y: H_ / 2 - h * .03, z: 0, col, trans, finish, draw: x => { x.translate(0, -H_ / 2 + h * .03); x.scale(h, h); P.draw(x); } });
  const aw = h * .078, al = h * .37;
  const mkArm = dz => mk(U, { w: aw * 1.6, h: al * 1.25, x: P.sh[0] * h, y: P.sh[1] * h - al / 2, ay: al / 2, z: dz, col, trans, shadow: false, recv: false, finish,
    draw: x => { x.beginPath(); x.moveTo(-aw * .55, al / 2); x.lineTo(aw * .55, al / 2); x.lineTo(aw * .33, -al / 2); x.lineTo(-aw * .33, -al / 2); x.closePath(); x.fill(); x.beginPath(); x.arc(0, al / 2, aw * .55, 0, 7); x.fill(); x.beginPath(); x.ellipse(0, -al / 2, aw * .42, aw * .62, 0, 0, 7); x.fill(); } });
  const arm = mkArm(.0005), arm2 = two ? mkArm(-.0005) : null;
  g.add(body, arm); if (arm2) g.add(arm2);
  return { g, body, arm, set({ x = 0, y = 0, rot = 0, a = 0, s = 1 }) { g.position.x = x; g.position.y = y; g.rotation.z = rot; g.scale.setScalar(s); arm.rotation.z = a; if (arm2) arm2.rotation.z = a * .97; } };
}

// Ship: origin on the deck line at midships; L = hull length
export function ship(U, { L = .13, z = -.075, col = '#0a1422', sail = '#2a3a52', furled = false } = {}) {
  const g = new THREE.Group(); g.position.z = z; const H_ = L * .3;
  const hull = mk(U, { w: L * 1.2, h: H_ * 1.4, y: -H_ * .5, z: 0, col, trans: .05, finish: { rim: .55 }, draw: x => {
    x.save(); x.translate(0, H_ * .5);
    x.beginPath(); x.moveTo(-L * .55, H_ * .28); x.quadraticCurveTo(-L * .46, -H_ * .02, -L * .4, 0); x.lineTo(L * .4, 0); x.quadraticCurveTo(L * .48, 0, L * .57, H_ * .36);
    x.quadraticCurveTo(L * .44, -H_ * .72, L * .3, -H_ * .78); x.lineTo(-L * .32, -H_ * .78); x.quadraticCurveTo(-L * .47, -H_ * .55, -L * .55, H_ * .28); x.closePath(); x.fill(); x.restore();
    cut(x, () => { for (let i = -5; i <= 5; i++) { x.fillRect(i * L * .068 - L * .008, H_ * .08, L * .016, H_ * .03); } });
  } });
  const mast = mk(U, { w: L * .9, h: L * 1.05, y: L * .5, z: -.0035, col: '#101c2e', trans: .08, shadow: true, finish: { rim: .4 }, draw: x => {
    x.fillRect(-L * .009, -L * .5, L * .018, L); x.fillRect(-L * .33, L * .3, L * .66, L * .012);
  } });
  const sh = mk(U, { w: L * .78, h: L * .7, y: L * .5, z: -.003, col: sail, trans: .35, finish: { rim: .3 }, draw: x => {
    if (furled) { x.beginPath(); x.ellipse(0, L * .285, L * .31, L * .022, 0, 0, 7); x.fill(); return; }
    x.beginPath(); x.moveTo(-L * .32, L * .29); x.lineTo(L * .32, L * .29); x.quadraticCurveTo(L * .42, -L * .05, L * .3, -L * .28); x.quadraticCurveTo(0, -L * .2, -L * .3, -L * .28); x.quadraticCurveTo(-L * .2, 0, -L * .32, L * .29); x.closePath(); x.fill();
  } });
  g.add(hull, sh, mast);
  return { g, hull, mast, sail: sh };
}

// Top line of a wave sheet: sum of peaked sines; fills everything below it
export function waveFill(x, { x0, x1, base, amp, len, ph = 0, peak = 1.6 }) {
  x.beginPath(); x.moveTo(x0, -2);
  for (let u = x0; u <= x1 + .001; u += .001) { const a = (Math.sin(u / len * 6.283 + ph) + 1) / 2, b = Math.sin(u / (len * .47) * 6.283 + ph * 1.7); x.lineTo(u, base + amp * (Math.pow(a, peak) + b * .12)); }
  x.lineTo(x1, -2); x.closePath(); x.fill();
}

// —— Jesús a los 12 años: pilgrims (bundle, staff, child on the shoulders), tents, Jerusalem, colonnades, paper screens ——
// A pilgrim: a standing silhouette plus optional bundle on the back, staff in the front hand, a child sitting on the shoulders
export function pilgrim(U, { h = .07, z = -.085, col = '#120f1e', rim = .5, bundle = false, staff = false, child = false, two = false } = {}) {
  const P = human(U, { h, z, col, rim, two });
  const finish = { rim, rimPx: 4, under: .2, rimCol: `rgba(255,226,170,${rim})` };
  if (bundle) P.g.add(mk(U, { w: h * .32, h: h * .34, x: -h * .17, y: h * .6, z: -.0006, col, trans: .05, finish, draw: x => { x.beginPath(); x.ellipse(0, 0, h * .13, h * .15, .3, 0, 7); x.fill(); x.fillRect(-h * .02, h * .1, h * .04, h * .05); } }));
  if (staff) P.g.add(mk(U, { w: h * .05, h: h * 1.12, x: h * .19, y: h * .53, z: .0009, col, trans: .05, shadow: false, finish, draw: x => { x.fillRect(-h * .011, -h * .56, h * .022, h * 1.12); } }));
  let kid = null;
  if (child) { kid = human(U, { h: h * .46, z: .0003, col, rim, pose: 'sit' }); kid.g.position.set(-h * .05, h * .8, .0003); P.g.add(kid.g); }
  const set0 = P.set;
  P.set = o => { set0(o); if (kid) { kid.g.position.set(-h * .05, h * .8, .0003); kid.arm.rotation.z = .6; } if (staff) P.arm.rotation.z = .5; };
  return P;
}

// A tent of dark cloth, origin at the middle of its base; the doorway is its own sheet (dark when unlit, warm light when lit)
export function tent(U, { w = .05, h = .04, z = -.09, col = '#1a2448', door = '#ffb862', k = 1, rim = .45 } = {}) {
  const g = new THREE.Group(); g.position.z = z;
  const body = mk(U, { w: w * 1.1, h: h * 1.15, y: h * .55, col, trans: .12, finish: { rim, rimPx: 4 }, draw: x => {
    x.translate(0, -h * .55);
    x.beginPath(); x.moveTo(-w * .5, 0); x.quadraticCurveTo(-w * .36, h * .5, -w * .06, h * .93); x.lineTo(0, h * 1.06); x.lineTo(w * .06, h * .93); x.quadraticCurveTo(w * .36, h * .5, w * .5, 0); x.closePath(); x.fill();
    x.fillRect(-w * .52, -h * .01, w * .08, h * .03); x.fillRect(w * .44, -h * .01, w * .08, h * .03);
  } });
  const dshape = c => { c.beginPath(); c.moveTo(-w * .14, 0); c.quadraticCurveTo(-w * .07, h * .36, 0, h * .6); c.quadraticCurveTo(w * .07, h * .36, w * .14, 0); c.closePath(); c.fill(); };
  const dr = mk(U, { w: w * .32, h: h * .64, y: h * .31, z: .0004, col: '#1a120c', trans: 0, shadow: false, recv: false, finish: { rim: 0, under: 0 },
    draw: c => { c.translate(0, -h * .31); dshape(c); }, glowDraw: c => { c.fillStyle = '#fff'; c.translate(0, -h * .31); dshape(c); }, glow: 2.6 * k, glowCol: door, glowRes: .6 });
  dr.material.userData.u.uGlowLit.value = 0;
  g.add(body, dr);
  return { g, body, door: dr, light(v) { dr.material.userData.u.uGlowLit.value = v; } };
}

// Jerusalem on its hill, origin at the foot of the hill; s = scale. The temple (top) has its own window; the houses' windows come in 3 groups
export function jerusalem(U, { s = 1, z = -.17, col = '#4a4468', win = '#ffc46a', k = 1 } = {}) {
  const g = new THREE.Group(); g.position.z = z; const R = mulberry(23), q = v => v * s;
  const houses = [];
  for (let i = 0; i < 16; i++) { const hx = -.052 + i * .0068 + (R() - .5) * .002; if (Math.abs(hx) < .013) continue; houses.push([hx, .031 + .012 * Math.exp(-hx * hx / .0012) + R() * .006, .005 + R() * .003]); }
  const top = u => .03 * Math.exp(-u * u / .0026);
  const hill = mk(U, { w: q(.24), h: q(.1), y: q(.04), col, trans: .25, ppm: 3000 / Math.max(.6, s * .7), finish: { rim: .45 }, draw: x => {
    x.scale(s, s); x.translate(0, -.04);
    x.beginPath(); x.moveTo(-.12, -.01); for (let u = -.12; u <= .12; u += .002) x.lineTo(u, top(u) - .004 + .002 * Math.sin(u * 300)); x.lineTo(.12, -.01); x.closePath(); x.fill();
    x.fillRect(-.062, .016, .124, .014); for (let u = -.062; u < .062; u += .0045) x.fillRect(u, .03, .0026, .003);   // wall and crenels
    x.fillRect(-.068, .014, .01, .024); x.fillRect(.058, .014, .01, .024);   // corner towers
    for (const [hx, hy, hw] of houses) x.fillRect(hx - hw / 2, .028, hw, hy - .028);
    x.fillRect(-.018, .044, .036, .006); x.fillRect(-.011, .05, .022, .016); x.fillRect(-.006, .066, .012, .004);   // the temple: platform, house, roof
  } });
  g.add(hill);
  const winSheet = (pts, sz, glow) => {
    const draw = c => { c.scale(s, s); c.translate(0, -.04); for (const [wx, wy, ww, wh] of pts) c.fillRect(wx - ww / 2, wy - wh / 2, ww, wh); };
    const m = mk(U, { w: q(.24), h: q(.1), y: q(.04), z: .0004, col: '#140f0a', trans: 0, shadow: false, recv: false, ppm: 3000 / Math.max(.6, s * .7), finish: { rim: 0, under: 0 },
      draw, glowDraw: c => { c.fillStyle = '#fff'; draw(c); }, glow: glow * k, glowCol: win, glowRes: .6 });
    m.material.userData.u.uGlowLit.value = 0; g.add(m); return m;
  };
  const temple = winSheet([[0, .058, .006, .009]], 1, 3.4);
  const groups = [0, 1, 2].map(j => winSheet(houses.filter((_, i) => i % 3 === j).map(([hx, hy]) => [hx, hy - .005, .0022, .003]), 1, 2.6));
  return { g, hill, temple, groups, light(kt, ks = [0, 0, 0]) { temple.material.userData.u.uGlowLit.value = kt; groups.forEach((m, i) => { m.material.userData.u.uGlowLit.value = ks[i] ?? 0; }); } };
}

// A row of columns with a lintel (one layer); xs = column centres
export function colonnade(U, { xs, y0, y1, cw = .012, z, col, trans = .12, lintel = .014, w = 1, ppm = 2600, finish = { rim: .5 } }) {
  const cy = (y0 + y1) / 2 + lintel / 2, hh = y1 - y0 + lintel + .004;
  return mk(U, { w, h: hh, y: cy, z, col, trans, ppm, finish, draw: x => {
    x.translate(0, -cy);
    for (const cx of xs) {
      x.fillRect(cx - cw * .8, y0, cw * 1.6, cw * .6); x.fillRect(cx - cw * .5, y0, cw, y1 - y0);
      x.fillRect(cx - cw * .8, y1 - cw * .7, cw * 1.6, cw * .7);
      x.fillStyle = '#7e7e7e'; for (let k = 1; k < 4; k++) x.fillRect(cx - cw * .5 + k * cw * .25 - cw * .03, y0 + cw * .8, cw * .06, y1 - y0 - cw * 1.6); x.fillStyle = '#9a9a9a';   // flutes
    }
    if (lintel) x.fillRect(-w / 2, y1, w, lintel);
  } });
}

// One leaf of a lattice screen (a paper door). Pivot (origin) on its outer edge; side = -1 left leaf, +1 right leaf. Rotate with rotation.y.
export function leaf(U, { W = .07, y0 = -.06, y1 = .2, z = -.05, side = -1, col = '#2a2720', rim = .55, trans = .3, seed = 1 }) {
  const hh = y1 - y0, cy = (y0 + y1) / 2;
  const m = mk(U, { w: W, h: hh, x: -side * W / 2, y: cy, ax: side * W / 2, z, col, trans, ppm: 2400, finish: { rim, rimPx: 5, under: .35 }, draw: x => {
    x.fillRect(-W / 2, -hh / 2, W, hh);
    cut(x, () => {
      const nx = 3, ny = Math.round(hh / (W / nx * 1.25)), cw = W / nx, ch = hh / ny;
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
        const cx = -W / 2 + (i + .5) * cw, cy2 = -hh / 2 + (j + .5) * ch;
        x.beginPath(); x.moveTo(cx, cy2 + ch * .36); x.lineTo(cx + cw * .32, cy2); x.lineTo(cx, cy2 - ch * .36); x.lineTo(cx - cw * .32, cy2); x.closePath(); x.fill();
      }
    });
  } });
  return m;
}
// Rolled scroll seen from the side: a cream rod with two knobbed ends. Origin at its centre.
export function scrollRoll(U, { len = .02, r = .0026, z = 0, col = '#d9c9a0', glow = 0 } = {}) {
  const draw = x => { x.beginPath(); x.roundRect(-len / 2, -r, len, 2 * r, r * .5); x.fill(); for (const s of [-1, 1]) { x.beginPath(); x.roundRect(s * len / 2 - r * .45, -r * 1.35, r * .9, r * 2.7, r * .3); x.fill(); } };
  return mk(U, { w: len + r * 2, h: r * 3, z, col, trans: .45, shadow: false, recv: false, ppm: 9000, finish: { rim: .5, under: .4, rimPx: 3 },
    draw: x => { draw(x); cut(x, () => { x.lineWidth = r * .18; for (const f of [-.25, .1, .32]) { x.beginPath(); x.moveTo(-len / 2 + len * (.5 + f), -r); x.lineTo(-len / 2 + len * (.5 + f) + r * .3, r); x.stroke(); } }); },
    glowDraw: glow ? x => { x.fillStyle = '#fff'; draw(x); } : undefined, glow, glowCol: '#ffd88a', glowRes: .3 });
}
// Open scroll held flat to the camera: a translucent leaf between two rolled rods; it is lit from behind through the fibre (no letters)
export function scrollOpen(U, { w = .05, h = .02, z = 0, col = '#efe2bd' } = {}) {
  const r = h * .16;
  const m = mk(U, { w: w + r * 4, h: h * 1.5, z, col, trans: .95, shadow: false, recv: false, ppm: 7000, finish: { rim: .45, under: .3 },
    draw: x => { x.fillRect(-w / 2, -h / 2, w, h); for (const s of [-1, 1]) { x.beginPath(); x.roundRect(s * w / 2 - r, -h * .62, 2 * r, h * 1.24, r * .7); x.fill(); } },
    glowDraw: x => { const g = x.createRadialGradient(0, 0, 0, 0, 0, w * .62); g.addColorStop(0, '#fff'); g.addColorStop(1, '#fff6'); x.fillStyle = g; x.fillRect(-w / 2, -h / 2, w, h); }, glow: 0, glowCol: '#ffd27a', glowRes: .3 });
  return m;
}
// Oil lamp: a clay oval with a spout and a handle; the flame is a separate emissive leaf that flickers and can go out. Origin under the base.
export function oilLamp(U, { s = .03, z = -.06, col = '#4a3a2a', flameCol = '#ffc27a' } = {}) {
  const g = new THREE.Group(); g.position.z = z;
  const body = mk(U, { w: s * 1.5, h: s * .6, y: s * .2, z: 0, col, trans: .1, ppm: 8000, finish: { rim: .55, under: .35 }, draw: x => {
    x.beginPath(); x.ellipse(-s * .08, -s * .03, s * .36, s * .17, 0, 0, TAU); x.fill();
    x.beginPath(); x.moveTo(s * .15, s * .08); x.quadraticCurveTo(s * .42, s * .1, s * .55, s * .07); x.quadraticCurveTo(s * .58, s * .02, s * .5, -s * .02); x.quadraticCurveTo(s * .3, -s * .07, s * .12, -s * .1); x.closePath(); x.fill();
    x.lineWidth = s * .06; x.beginPath(); x.arc(-s * .46, s * .0, s * .1, Math.PI * .45, Math.PI * 1.55); x.stroke();
    x.fillRect(-s * .2, -s * .3, s * .26, s * .14);
  } });
  const flame = mk(U, { w: s * .34, h: s * .62, ax: 0, ay: -s * .26, x: s * .52, y: s * .55, z: .0008, col: '#ffe2a6', trans: .9, shadow: false, recv: false, ppm: 9000, finish: { rim: 0, under: 0 },
    draw: x => { x.beginPath(); x.moveTo(0, -s * .26); x.bezierCurveTo(s * .16, -s * .2, s * .1, s * .05, 0, s * .3); x.bezierCurveTo(-s * .1, s * .05, -s * .16, -s * .2, 0, -s * .26); x.fill(); },
    glowDraw: x => { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(0, -s * .26); x.bezierCurveTo(s * .16, -s * .2, s * .1, s * .05, 0, s * .3); x.bezierCurveTo(-s * .1, s * .05, -s * .16, -s * .2, 0, -s * .26); x.fill(); }, glow: 3, glowCol: flameCol, glowRes: .5 });
  g.add(body, flame);
  // tip = world-space offset of the flame (for the backlight centre)
  return { g, body, flame, tip: [s * .52, s * .65], set(k = 1, t = 0) {
    const f = 1 + Math.sin(t * 13) * .06 + Math.sin(t * 7.3 + 1) * .05;
    flame.visible = k > .01; flame.scale.set(.6 + .4 * k, (.35 + .65 * k) * f, 1); flame.rotation.z = Math.sin(t * 5.1) * .06 * k;
    flame.material.emissiveIntensity = 3 * k * f; flame.material.userData.u.uGlowLit.value = 1;
  } };
}

// —— Josías: throne, child king (front), adult king with a mantle that tears, crowd rows, masonry ——
// Crown: a separate gold leaf of three soft points. w = width; origin at the middle of its lower edge
export function crown(U, { w = .008, z = .0008, col = '#c9a050' } = {}) {
  return mk(U, { w: w * 1.2, h: w * .8, y: w * .3, z, col, trans: .3, shadow: false, recv: false, ppm: 14000, finish: { rim: .7, rimPx: 3, under: .3 }, draw: x => {
    x.translate(0, -w * .3); x.beginPath(); x.moveTo(-w * .46, 0); x.lineTo(-w * .5, w * .46); x.lineTo(-w * .24, w * .24); x.lineTo(0, w * .56); x.lineTo(w * .24, w * .24); x.lineTo(w * .5, w * .46); x.lineTo(w * .46, 0); x.closePath(); x.fill();
  } });
}
// put a crown on a side-view human()
export function crowned(U, P, h, pose = 'stand', col) { const [hx, hy] = { stand: [.0, .945], sit: [.06, .67], kneel: [.04, .79] }[pose]; const c = crown(U, { w: h * .17, col }); c.position.x += hx * h; c.position.y += hy * h; P.g.add(c); P.crown = c; return P; }

// Throne seen from the front, origin at the middle of its base. seatY = where one sits
export function throne(U, { w = .052, h = .078, z = -.106, col = '#8d7d66' } = {}) {
  const g = new THREE.Group(); g.position.z = z; const fin = { rim: .65, rimPx: 4, under: .35 }, seatY = h * .37;
  const back = mk(U, { w: w * 1.1, h: h * 1.12, y: h * .54, z: 0, col, trans: .4, ppm: 7000, finish: fin, draw: x => {
    x.translate(0, -h * .54); const a = w * .34, top = h * .74;
    x.fillRect(-a, 0, 2 * a, top); x.beginPath(); x.ellipse(0, top, a, h * .24, 0, 0, Math.PI); x.fill();
    for (const s of [-1, 1]) { x.fillRect(s * w * .38 - w * .04, 0, w * .08, h * .84); x.beginPath(); x.arc(s * w * .38, h * .87, w * .06, 0, TAU); x.fill(); }
    cut(x, () => {
      x.lineWidth = w * .016; x.beginPath(); x.moveTo(-a * .8, h * .3); x.lineTo(-a * .8, top); x.ellipse(0, top, a * .8, h * .185, 0, Math.PI, 0, true); x.lineTo(a * .8, h * .3); x.stroke();
      for (let i = 0; i < 7; i++) { const t = Math.PI * (i + .5) / 7; x.beginPath(); x.arc(Math.cos(t) * a * .6, top + Math.sin(t) * h * .13, w * .02, 0, TAU); x.fill(); }
    });
  } });
  const seat = mk(U, { w: w * .9, h: seatY * 1.1, y: seatY * .5, z: .003, col, tk: .72, trans: .12, ppm: 7000, finish: fin, draw: x => {
    x.fillRect(-w * .4, -seatY * .5, w * .8, seatY); cut(x, () => { for (let i = -2; i <= 2; i++) x.fillRect(i * w * .13 - w * .035, -seatY * .36, w * .07, w * .006); });
  } });
  const arms = [-1, 1].map(s => mk(U, { w: w * .22, h: h * .62, x: s * w * .43, y: h * .3, z: .0075, col, tk: .9, trans: .15, ppm: 7000, finish: fin, draw: x => {
    x.fillRect(-w * .055, -h * .3, w * .11, h * .54); x.beginPath(); x.arc(0, h * .24, w * .085, 0, TAU); x.fill(); x.fillRect(-w * .08, -h * .3, w * .16, h * .04); cut(x, () => { x.beginPath(); x.arc(0, h * .24, w * .025, 0, TAU); x.fill(); });
  } }));
  g.add(back, seat, ...arms); const all = [[back, 1], [seat, .72], [arms[0], .9], [arms[1], .9]];
  return { g, seatY, back, tint: hex => all.forEach(([m, k]) => tint(m, hex, k)) };
}

// A child sitting, from the front: origin on the seat line; the two legs hang free and swing. h = standing height
export function childFront(U, { h = .042, z = .0045, col = '#070a16', rim = .6, crownCol } = {}) {
  const g = new THREE.Group(); g.position.z = z; const fin = { rim, rimPx: 4, under: .2, rimCol: `rgba(255,226,170,${rim})` };
  const legs = [-1, 1].map(s => { const L = h * .3; const m = mk(U, { w: h * .16, h: L * 1.2, x: s * h * .075, y: -L * .42, ay: L * .5, z: .0002, col, trans: .05, shadow: false, ppm: 12000, finish: fin, draw: x => { x.beginPath(); x.roundRect(-h * .04, -L * .42, h * .08, L * .95, h * .03); x.fill(); x.beginPath(); x.ellipse(s * h * .012, -L * .45, h * .058, h * .032, 0, 0, TAU); x.fill(); } }); g.add(m); return m; });
  const body = mk(U, { w: h * .6, h: h * .82, y: h * .26, z: .0006, col, trans: .05, ppm: 12000, finish: fin, draw: x => {
    x.translate(0, -h * .26); x.scale(h, h);
    x.beginPath(); x.moveTo(-.19, -.07); x.quadraticCurveTo(-.23, .08, -.17, .24); x.quadraticCurveTo(-.15, .35, -.05, .37); x.lineTo(.05, .37); x.quadraticCurveTo(.15, .35, .17, .24); x.quadraticCurveTo(.23, .08, .19, -.07); x.quadraticCurveTo(0, -.11, -.19, -.07); x.closePath(); x.fill();
    x.fillRect(-.04, .33, .08, .08); x.beginPath(); x.ellipse(0, .485, .1, .112, 0, 0, TAU); x.fill();
    for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * .102, .475, .02, .028, 0, 0, TAU); x.fill(); }   // small ears
    x.beginPath(); x.moveTo(-.108, .5); x.bezierCurveTo(-.12, .64, .12, .64, .108, .5); x.quadraticCurveTo(0, .56, -.108, .5); x.closePath(); x.fill();   // short hair
    x.strokeStyle = '#d8d8d8'; x.lineWidth = .007; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * .115, .24); x.quadraticCurveTo(s * .13, .1, s * .06, .05); x.stroke(); }   // folded arms, only a cut line
  } });
  const cr = crown(U, { w: h * .2, z: .0012, col: crownCol }); cr.position.y += h * .575; g.add(body, cr);
  return { g, body, legs, crown: cr, set({ x = 0, y = 0, rot = 0, s = 1, swing = 0, t = 0 }) { g.position.x = x; g.position.y = y; g.rotation.z = rot; g.scale.setScalar(s); legs.forEach((l, i) => { l.rotation.z = Math.sin(t * 3.4 + i * 2.2) * swing; }); },
    tint(hex) { tint(body, hex); legs.forEach(l => tint(l, hex)); } };
}

// The adult king from the front. Mantle = two leaves that share one jagged edge: closed they are one sheet, torn they part. Origin at the feet
export function kingFront(U, { h = .08, z = -.09, col = '#0a0c18', mantle = '#3a477a', tunic = '#e2d6b6', rim = .65 } = {}) {
  const g = new THREE.Group(); g.position.z = z; const fin = { rim, rimPx: 4, under: .3, rimCol: `rgba(255,226,170,${rim})` };
  const body = mk(U, { w: h * .5, h: h * .84, y: h * .4, z: 0, col: tunic, trans: .25, ppm: 9000, finish: fin, draw: x => { x.translate(0, -h * .4); x.scale(h, h); x.beginPath(); x.moveTo(-.17, 0); x.lineTo(-.13, .74); x.quadraticCurveTo(-.1, .8, 0, .8); x.quadraticCurveTo(.1, .8, .13, .74); x.lineTo(.17, 0); x.closePath(); x.fill(); x.fillStyle = '#6c6c6c'; for (const a of [-.07, .0, .07]) x.fillRect(a - .003, .04, .006, .42); x.fillRect(-.14, .46, .28, .03); } });
  const head = mk(U, { w: h * .3, h: h * .36, y: h * .87, ay: -h * .1, z: .0014, col, trans: .05, ppm: 12000, finish: fin, draw: x => { x.scale(h, h); x.beginPath(); x.ellipse(0, .035, .076, .09, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-.078, .06); x.bezierCurveTo(-.1, .0, -.09, -.05, -.115, -.085); x.quadraticCurveTo(-.06, -.09, -.045, -.07); x.quadraticCurveTo(-.03, -.135, 0, -.15); x.quadraticCurveTo(.03, -.135, .045, -.07); x.quadraticCurveTo(.06, -.09, .115, -.085); x.bezierCurveTo(.09, -.05, .1, .0, .078, .06); x.bezierCurveTo(.07, .15, -.07, .15, -.078, .06); x.closePath(); x.fill(); } });
  const cr = crown(U, { w: h * .155, z: .002 }); cr.position.y += 0; const headG = new THREE.Group(); headG.position.y = h * .77; head.position.y -= h * .77; cr.position.y += h * .185; headG.add(head, cr);
  const R = mulberry(5), jag = []; for (let y = .8; y > .0; y -= .055) jag.push([(jag.length % 2 ? 1 : -1) * (.012 + R() * .02), y]); jag.push([0, .015]);
  const half = s => mk(U, { w: h * .36, h: h * .86, x: s * h * .13, y: h * .4, ax: s * h * .0, ay: h * .37, z: .0008 + (s > 0 ? .0002 : 0), col: mantle, trans: .2, ppm: 9000, finish: { ...fin, rim: .5 }, draw: x => { x.translate(-s * h * .13, -h * .4); x.scale(h, h); x.beginPath(); jag.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.lineTo(s * .25, .015); x.bezierCurveTo(s * .25, .3, s * .2, .55, s * .175, .7); x.quadraticCurveTo(s * .15, .8, s * .03, .815); x.closePath(); x.fill(); } });
  const whole = mk(U, { w: h * .56, h: h * .86, y: h * .4, z: .0012, col: mantle, trans: .2, ppm: 9000, finish: { ...fin, rim: .5 }, draw: x => { x.translate(0, -h * .4); x.scale(h, h); x.beginPath(); x.moveTo(-.25, .015); x.bezierCurveTo(-.25, .3, -.2, .55, -.175, .7); x.quadraticCurveTo(-.15, .8, -.03, .815); x.lineTo(.03, .815); x.quadraticCurveTo(.15, .8, .175, .7); x.bezierCurveTo(.2, .55, .25, .3, .25, .015); x.closePath(); x.fill(); x.fillStyle = '#7c7c7c'; for (const a of [-.13, -.05, .06, .14]) { x.beginPath(); x.moveTo(a * .6, .66); x.lineTo(a * 1.25 - .004, .03); x.lineTo(a * 1.25 + .004, .03); x.closePath(); x.fill(); } } });
  const mL = half(-1), mR = half(1), base = [mL.position.x, mR.position.x], al = h * .33, aw = h * .085;
  const arm = s => mk(U, { w: aw * 1.8, h: al * 1.25, x: s * h * .15, y: h * .72 - al / 2, ay: al / 2, z: .0024, col, trans: .05, shadow: false, recv: false, ppm: 12000, finish: fin, draw: x => { x.beginPath(); x.moveTo(-aw * .6, al / 2); x.lineTo(aw * .6, al / 2); x.lineTo(aw * .42, -al / 2); x.lineTo(-aw * .42, -al / 2); x.closePath(); x.fill(); x.beginPath(); x.arc(0, al / 2, aw * .6, 0, TAU); x.fill(); x.beginPath(); x.ellipse(0, -al / 2, aw * .42, aw * .55, 0, 0, TAU); x.fill(); } });
  const aL = arm(-1), aR = arm(1); g.add(body, whole, mL, mR, headG, aL, aR);
  // torn 0..1; hold 0..1 = hands together at the chest; bow = head inclined
  return { g, mL, mR, body, headG, set({ x = 0, y = 0, torn = 0, hold = .9, bow = 0 }) {
    g.position.x = x; g.position.y = y; whole.visible = torn < .015; mL.visible = mR.visible = !whole.visible; mL.rotation.z = -.2 * torn; mR.rotation.z = .2 * torn; mL.position.x = base[0] - .05 * h * torn; mR.position.x = base[1] + .05 * h * torn;
    aL.rotation.z = lerp(-.1, 1.0, hold); aR.rotation.z = -lerp(-.1, 1.0, hold); headG.rotation.z = -.1 * bow; headG.position.y = h * (.77 - .03 * bow);
  } };
}

// One row of people seen from behind (one sheet): ps = [[x, height, kind]] kind 0 bare head, 1 veil
export function crowdRow(U, { ps, z, col, w = .24, base = -.06, rim = .55 }) {
  const H_ = .1;
  return mk(U, { w, h: H_, y: base + H_ / 2 - .036, z, col, trans: .1, ppm: 5200, finish: { rim, rimPx: 4, under: .25, rimCol: `rgba(255,226,170,${rim})` }, draw: x => {
    x.translate(0, -H_ / 2 + .036);
    for (const [px, h, kind] of ps) {
      const kid = h < .034, hr = kid ? .125 : .092, hy = kid ? .86 : .9; x.save(); x.translate(px, 0); x.scale(h, h);
      x.beginPath(); x.moveTo(-.21, -2); x.lineTo(-.21, 0); x.bezierCurveTo(-.21, .3, -.19, .5, -.15, .66); x.quadraticCurveTo(-.12, .78, -.03, .8); x.lineTo(.03, .8); x.quadraticCurveTo(.12, .78, .15, .66); x.bezierCurveTo(.19, .5, .21, .3, .21, 0); x.lineTo(.21, -2); x.closePath(); x.fill();
      x.beginPath(); x.arc(0, hy, hr, 0, TAU); x.fill();
      if (kind) { x.beginPath(); x.moveTo(0, hy + hr * 1.12); x.bezierCurveTo(-hr * 1.5, hy + hr, -hr * 1.3, hy - hr, -hr * 1.75, .6); x.lineTo(hr * 1.75, .6); x.bezierCurveTo(hr * 1.3, hy - hr, hr * 1.5, hy + hr, 0, hy + hr * 1.12); x.fill(); }
      x.restore();
    }
  } });
}

// Half of a masonry wall with a toothed inner edge (the two halves interlock). side -1 left, +1 right
export function masonry(U, { side = -1, z = -.1, col = '#6a5c48', w = .16, y0 = -.09, y1 = .14, rh = .0165, seed = 1, trans = .25 }) {
  const hh = y1 - y0, cy = (y0 + y1) / 2, T = .007;
  return mk(U, { w: w + 2 * T, h: hh, x: side * w / 2, y: cy, z, col, trans, ppm: 3600, finish: { rim: .55, rimPx: 4, under: .4 }, draw: x => {
    x.translate(-side * w / 2, -cy); const R = mulberry(seed); let i = 0;
    for (let y = y0; y < y1; y += rh, i++) {
      const e = (i % 2 ? T : -T); x.fillStyle = '#9a9a9a'; if (side < 0) x.fillRect(-w - T, y, w + T + e, rh); else x.fillRect(e, y, w + T - e, rh);
      for (let u = e + side * (.018 + R() * .012); Math.abs(u) < w; u += side * (.022 + R() * .014)) { x.fillStyle = '#6f6f6f'; x.fillRect(u - .0004, y, .0008, rh); x.fillStyle = ['#9a9a9a', '#8f8f8f', '#a6a6a6'][Math.floor(R() * 3)]; x.fillRect(u + (side > 0 ? .0004 : -.0154), y + .0006, .015, rh - .0012); }
      x.fillStyle = '#6a6a6a'; if (side < 0) x.fillRect(-w - T, y, w + T + e, .0007); else x.fillRect(e, y, w + T - e, .0007);
    }
  } });
}

// A child standing, from the front: short tunic, two legs, round head. Origin at the feet. walk swings the legs a little
export function childStand(U, { h = .044, z = -.1, col = '#070a16', rim = .85, king = false, crownCol } = {}) {
  const g = new THREE.Group(); g.position.z = z; const fin = { rim, rimPx: 4, under: .2, rimCol: `rgba(255,226,170,${rim})` };
  const legs = [-1, 1].map(s => { const m = mk(U, { w: h * .2, h: h * .36, x: s * h * .065, y: h * .15, ay: h * .15, z: -.0002, col, trans: .05, shadow: false, ppm: 12000, finish: fin, draw: x => { x.fillRect(-h * .036, -h * .14, h * .072, h * .31); x.beginPath(); x.ellipse(s * h * .014, -h * .137, h * .056, h * .026, 0, 0, TAU); x.fill(); } }); g.add(m); return m; });
  const body = mk(U, { w: h * .6, h: h * .9, y: h * .6, z: 0, col, trans: .05, ppm: 12000, finish: fin, draw: x => { x.translate(0, -h * .6); x.scale(h, h);
    x.beginPath(); x.moveTo(-.19, .24); x.quadraticCurveTo(-.15, .42, -.125, .58); x.quadraticCurveTo(-.11, .69, -.045, .7); x.lineTo(.045, .7); x.quadraticCurveTo(.11, .69, .125, .58); x.quadraticCurveTo(.15, .42, .19, .24); x.quadraticCurveTo(0, .2, -.19, .24); x.closePath(); x.fill();
    x.lineWidth = .062; x.lineCap = 'round'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * .1, .64); x.quadraticCurveTo(s * .185, .52, s * .19, .4); x.stroke(); }
    x.fillRect(-.036, .67, .072, .08); x.beginPath(); x.ellipse(0, .835, .104, .114, 0, 0, TAU); x.fill(); for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * .106, .825, .02, .028, 0, 0, TAU); x.fill(); }
    x.beginPath(); x.moveTo(-.112, .85); x.bezierCurveTo(-.125, .995, .125, .995, .112, .85); x.closePath(); x.fill();
  } }); g.add(body);
  if (king) { const c = crown(U, { w: h * .2, col: crownCol }); c.position.y += h * .93; g.add(c); }
  return { g, body, set({ x = 0, y = 0, walk = 0, stride = 0, rot = 0 }) { g.position.x = x; g.position.y = y + Math.abs(Math.sin(walk)) * stride * .003; g.rotation.z = rot; legs.forEach((l, i) => { l.rotation.z = Math.sin(walk + i * Math.PI) * stride; }); } };
}
// A child sitting on the floor with the knees drawn up, side view facing +x. Origin on the floor
export function childFloor(U, { h = .05, z = -.1, col = '#060917', rim = .9 } = {}) {
  const fin = { rim, rimPx: 4, under: .2, rimCol: `rgba(255,226,170,${rim})` };
  return mk(U, { w: h * .8, h: h * .8, y: h * .36, z, col, trans: .05, ppm: 12000, finish: fin, draw: x => { x.translate(0, -h * .36); x.scale(h, h);
    x.beginPath(); x.moveTo(-.2, 0); x.bezierCurveTo(-.25, .12, -.2, .32, -.08, .395); x.quadraticCurveTo(.0, .42, .03, .36); x.quadraticCurveTo(.02, .2, .06, .1); x.lineTo(.06, 0); x.closePath(); x.fill();   // back
    x.lineWidth = .088; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(-.08, .06); x.lineTo(.13, .25); x.lineTo(.2, .045); x.stroke(); x.beginPath(); x.ellipse(.235, .026, .062, .028, 0, 0, TAU); x.fill();   // knee, shin, foot
    x.lineWidth = .055; x.beginPath(); x.moveTo(-.05, .34); x.lineTo(.06, .2); x.lineTo(.17, .19); x.stroke();   // arm around the knee
    x.beginPath(); x.ellipse(.015, .515, .104, .112, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(.112, .53); x.lineTo(.136, .492); x.lineTo(.108, .482); x.closePath(); x.fill(); x.beginPath(); x.ellipse(-.02, .54, .112, .1, .3, 0, TAU); x.fill(); x.fillRect(-.03, .36, .07, .07);   // head, nose, short hair
  } });
}
