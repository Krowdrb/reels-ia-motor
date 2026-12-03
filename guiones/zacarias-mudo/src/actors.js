// Paper puppets: Clawd (a paper redraw of the pixel mascot, jointed), veiled human silhouettes, an olive tree. Rotation only, like paper on a stick.
import * as THREE from 'three';
import { sheet } from './paper.js';
import { mulberry } from './lib.js';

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
    x.beginPath(); x.moveTo(.05, .89); x.lineTo(.135, .775); x.lineTo(.02, .81); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(-.09, .98); x.quadraticCurveTo(-.15, .9, -.14, .74); x.lineTo(-.03, .86); x.closePath(); x.fill();
  } },
  sit: { sh: [.0, .52], draw(x) {
    x.beginPath(); x.moveTo(-.27, 0); x.bezierCurveTo(-.32, .2, -.27, .42, -.13, .56); x.quadraticCurveTo(-.03, .63, .05, .56); x.bezierCurveTo(.1, .42, .3, .37, .36, .27); x.lineTo(.38, 0); x.closePath(); x.fill();
    x.beginPath(); x.arc(.075, .63, .092, 0, 7); x.fill();
    x.beginPath(); x.moveTo(.11, .615); x.lineTo(.2, .505); x.lineTo(.08, .54); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(-.03, .71); x.quadraticCurveTo(-.1, .63, -.09, .47); x.lineTo(.04, .58); x.closePath(); x.fill();
  } },
  // Zacarías: an old priest standing, long tunic and a simple wrapped headcloth (no high-priest ornaments)
  priest: { sh: [.01, .74], draw(x) {
    POSES.stand.draw(x);
    x.beginPath(); x.ellipse(.008, .968, .1, .052, -.12, 0, 7); x.fill();
    x.beginPath(); x.moveTo(-.2, 0); x.lineTo(-.23, .03); x.lineTo(.24, .03); x.lineTo(.21, 0); x.closePath(); x.fill();
  } },
  // the same priest seated
  psit: { sh: [.0, .52], draw(x) {
    POSES.sit.draw(x);
    x.beginPath(); x.ellipse(.068, .695, .1, .052, -.12, 0, 7); x.fill();
  } },
  // Cuatro sueños: a man asleep sitting up, chin on the chest (the head dropped forward and down, no face)
  doze: { sh: [.0, .5], draw(x) {
    x.beginPath(); x.moveTo(-.27, 0); x.bezierCurveTo(-.32, .2, -.27, .42, -.13, .55); x.quadraticCurveTo(-.03, .61, .06, .53); x.bezierCurveTo(.1, .42, .3, .37, .36, .27); x.lineTo(.38, 0); x.closePath(); x.fill();
    x.beginPath(); x.arc(.105, .575, .09, 0, 7); x.fill();
    x.beginPath(); x.moveTo(-.04, .6); x.quadraticCurveTo(-.08, .55, -.08, .46); x.lineTo(.05, .55); x.closePath(); x.fill();
  } },
  // a veiled woman carrying a small child in her arms (a bundle with a small head at her shoulder)
  carry: { sh: [.01, .72], draw(x) {
    POSES.veiled.draw(x);
    x.beginPath(); x.ellipse(.15, .56, .1, .075, -.5, 0, 7); x.fill();
    x.beginPath(); x.arc(.15, .69, .05, 0, 7); x.fill();
  } },
  // María y el ángel: an older veiled woman seated, a little stooped, the hand in the lap (Elisabet, far away)
  osit: { sh: [.02, .47], draw(x) {
    x.beginPath(); x.moveTo(-.27, 0); x.bezierCurveTo(-.33, .2, -.29, .4, -.14, .53); x.quadraticCurveTo(-.02, .6, .08, .52); x.bezierCurveTo(.12, .42, .3, .37, .36, .27); x.lineTo(.38, 0); x.closePath(); x.fill();
    x.beginPath(); x.arc(.1, .575, .082, 0, 7); x.fill();
    x.beginPath(); x.moveTo(.16, .6); x.quadraticCurveTo(.02, .73, -.1, .6); x.quadraticCurveTo(-.22, .42, -.31, .1); x.lineTo(-.18, .28); x.lineTo(-.03, .54); x.closePath(); x.fill();
  } },
  // a veiled woman seated; the mantle falls down her back
  vsit: { sh: [.0, .5], draw(x) {
    x.beginPath(); x.moveTo(-.27, 0); x.bezierCurveTo(-.32, .2, -.27, .42, -.13, .56); x.quadraticCurveTo(-.03, .63, .05, .56); x.bezierCurveTo(.1, .42, .3, .37, .36, .27); x.lineTo(.38, 0); x.closePath(); x.fill();
    x.beginPath(); x.arc(.07, .62, .085, 0, 7); x.fill();
    x.beginPath(); x.moveTo(.13, .66); x.quadraticCurveTo(-.02, .77, -.1, .64); x.quadraticCurveTo(-.2, .45, -.3, .12); x.lineTo(-.18, .3); x.lineTo(-.05, .58); x.closePath(); x.fill();
  } },
  // a small child standing: a short body, a large head
  child: { sh: [.02, .6], draw(x) {
    x.beginPath(); x.moveTo(-.17, 0); x.bezierCurveTo(-.2, .22, -.15, .45, -.11, .6); x.quadraticCurveTo(-.06, .68, .04, .68); x.quadraticCurveTo(.12, .65, .13, .55); x.bezierCurveTo(.16, .38, .2, .2, .2, 0); x.closePath(); x.fill();
    x.beginPath(); x.arc(.02, .82, .15, 0, 7); x.fill();
  } },
  // a woman with a mantle over the head that falls down the back; a long robe (Juan 19:25: only silhouettes, no features, no colour)
  veiled: { sh: [.01, .73], draw(x) {
    x.beginPath(); x.moveTo(-.22, 0); x.bezierCurveTo(-.22, .26, -.17, .52, -.13, .68); x.quadraticCurveTo(-.11, .79, -.03, .81); x.lineTo(.05, .81);
    x.quadraticCurveTo(.13, .77, .13, .66); x.bezierCurveTo(.15, .45, .2, .22, .22, 0); x.closePath(); x.fill();
    x.beginPath(); x.arc(.015, .9, .088, 0, 7); x.fill();
    x.beginPath(); x.moveTo(.1, .925); x.lineTo(.124, .884); x.lineTo(.096, .872); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(.06, 1.0); x.quadraticCurveTo(-.08, 1.02, -.12, .88); x.quadraticCurveTo(-.17, .7, -.22, .42); x.lineTo(-.12, .5); x.lineTo(-.04, .8); x.closePath(); x.fill();
  } },
  kneel: { sh: [.02, .58], draw(x) {
    x.beginPath(); x.moveTo(-.3, 0); x.bezierCurveTo(-.3, .13, -.24, .32, -.15, .5); x.quadraticCurveTo(-.11, .62, -.02, .65); x.lineTo(.06, .65); x.quadraticCurveTo(.13, .61, .13, .5); x.bezierCurveTo(.13, .35, .2, .2, .26, 0); x.closePath(); x.fill();
    x.beginPath(); x.arc(.04, .745, .092, 0, 7); x.fill();
    x.beginPath(); x.moveTo(.075, .73); x.lineTo(.16, .62); x.lineTo(.05, .65); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(-.07, .82); x.quadraticCurveTo(-.13, .74, -.12, .58); x.lineTo(0, .7); x.closePath(); x.fill();
  } },
};
export function human(U, { h = .085, z = -.085, col = '#07101a', pose = 'stand', trans = .05, rim = .6, two = false, edge = null, noArm = false } = {}) {
  const g = new THREE.Group(); g.position.z = z; const P = POSES[pose], W = h * 1.1, H_ = h * 1.12;
  const finish = { rim, rimPx: 4, under: .2, rimCol: `rgba(255,226,170,${rim})` };
  const body = mk(U, { w: W, h: H_, y: H_ / 2 - h * .03, z: 0, col, trans, finish, draw: x => { x.translate(0, -H_ / 2 + h * .03); x.scale(h, h); P.draw(x); } });
  const aw = h * .078, al = h * .37;
  const mkArm = dz => mk(U, { w: aw * 1.6, h: al * 1.25, x: P.sh[0] * h, y: P.sh[1] * h - al / 2, ay: al / 2, z: dz, col, trans, shadow: false, recv: false, finish,
    draw: x => { x.beginPath(); x.moveTo(-aw * .55, al / 2); x.lineTo(aw * .55, al / 2); x.lineTo(aw * .33, -al / 2); x.lineTo(-aw * .33, -al / 2); x.closePath(); x.fill(); x.beginPath(); x.arc(0, al / 2, aw * .55, 0, 7); x.fill(); x.beginPath(); x.ellipse(0, -al / 2, aw * .42, aw * .62, 0, 0, 7); x.fill(); } });
  const arm = mkArm(.0005), arm2 = two ? mkArm(-.0005) : null;
  g.add(body, arm); if (arm2) g.add(arm2); if (noArm) arm.visible = false;
  // edge: a backlit rim. The same silhouette, dilated, behind the body; only its outline shows. lit(v) turns it on (0..1+)
  let rimM = null;
  if (edge) {
    const d = h * .009, sil = x => { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; x.save(); x.translate(Math.cos(a) * d, Math.sin(a) * d); x.scale(h, h); P.draw(x); x.restore(); } };
    rimM = mk(U, { w: W * 1.08, h: H_ * 1.06, y: H_ / 2 - h * .03, z: -.0007, col: '#000000', trans: 0, shadow: false, recv: false, finish: { rim: 0, under: 0, grain: false },
      draw: x => { x.translate(0, -H_ / 2 + h * .03); sil(x); }, glowDraw: x => { x.fillStyle = '#fff'; x.translate(0, -H_ / 2 + h * .03); sil(x); }, glow: 1.5, glowCol: edge, glowRes: .7 });
    rimM.material.userData.u.uGlowLit.value = 0; g.add(rimM);
  }
  return { g, body, arm, rimM,
    lit(v, col) { if (!rimM) return; rimM.material.userData.u.uGlowLit.value = v; rimM.visible = v > .002; if (col) rimM.material.emissive.set(col); },
    set({ x = 0, y = 0, rot = 0, a = 0, s = 1 }) { g.position.x = x; g.position.y = y; g.rotation.z = rot; g.scale.setScalar(s); arm.rotation.z = a; if (arm2) arm2.rotation.z = a * .97; } };
}

// Top line of a wave sheet: sum of peaked sines; fills everything below it
export function waveFill(x, { x0, x1, base, amp, len, ph = 0, peak = 1.6 }) {
  x.beginPath(); x.moveTo(x0, -2);
  for (let u = x0; u <= x1 + .001; u += .001) { const a = (Math.sin(u / len * 6.283 + ph) + 1) / 2, b = Math.sin(u / (len * .47) * 6.283 + ph * 1.7); x.lineTo(u, base + amp * (Math.pow(a, peak) + b * .12)); }
  x.lineTo(x1, -2); x.closePath(); x.fill();
}

// An olive tree: twisted trunk and a crown of leaf clusters. Origin at the foot.
export function olive(U, { h = .09, z = -.12, col = '#22355a', trans = .35, rim = .45, seed = 3, lean = 0 } = {}) {
  const R = mulberry(seed), blobs = [];
  for (let i = 0; i < 26; i++) { const a = R() * 6.283, r = Math.sqrt(R()); blobs.push([lean * h * .5 + Math.cos(a) * r * h * .48, h * .78 + Math.sin(a) * r * h * .22, h * (.05 + R() * .07), h * (.025 + R() * .03), (R() - .5) * 1.2]); }
  return mk(U, { w: h * 1.3, h: h * 1.1, y: h * .55, z, col, trans, ppm: 2600, finish: { rim, rimPx: 4, under: .3 }, draw: x => {
    x.translate(0, -h * .55);
    x.beginPath(); x.moveTo(-h * .07, 0); x.bezierCurveTo(-h * .02, h * .2, -h * .12, h * .4, lean * h * .3 - h * .03, h * .7); x.lineTo(lean * h * .3 + h * .04, h * .7);
    x.bezierCurveTo(h * .0, h * .45, h * .09, h * .25, h * .08, 0); x.closePath(); x.fill();
    x.lineWidth = h * .022; x.lineCap = 'round';
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(lean * h * .3, h * .62); x.quadraticCurveTo(s * h * .2, h * .7, s * h * .34 + lean * h * .3, h * .8); x.stroke(); }
    for (const [bx, by, rx, ry, a] of blobs) { x.beginPath(); x.ellipse(bx, by, rx, ry, a, 0, 6.283); x.fill(); }
  } });
}


// María y el ángel: a young veiled woman seated on the ground, serene, in profile facing +x (no features). Two pieces that overlap at the hip,
// so the torso can bow or lift without the robe tilting off the ground: lower (the folded legs and the lap) and upper (torso, head, veil),
// which turns on a pivot at the hip. edge: a backlit contour behind both (only the outline of the union shows). h = standing height.
export function veiledSeated(U, { h = .085, z = -.12, col = '#070a18', trans = .05, rim = .5, edge = '#ffe2b0' } = {}) {
  const g = new THREE.Group(); g.position.z = z;
  const finish = { rim, rimPx: 4, under: .2, rimCol: `rgba(255,226,170,${rim})` };
  const PV = [0, .24];
  const lowerP = x => { x.beginPath(); x.moveTo(-.27, 0); x.bezierCurveTo(-.28, .12, -.25, .24, -.18, .33); x.lineTo(.1, .35); x.bezierCurveTo(.16, .27, .24, .24, .31, .19); x.quadraticCurveTo(.375, .13, .355, 0); x.closePath(); x.fill(); };
  const upperP = x => {
    x.beginPath(); x.moveTo(-.235, .18); x.bezierCurveTo(-.2, .36, -.15, .5, -.105, .57); x.quadraticCurveTo(-.075, .695, .02, .708); x.quadraticCurveTo(.1, .714, .118, .642);
    x.lineTo(.098, .6); x.quadraticCurveTo(.088, .535, .062, .52); x.quadraticCurveTo(.098, .46, .11, .385); x.bezierCurveTo(.118, .31, .14, .26, .165, .2); x.closePath(); x.fill();
    x.beginPath(); x.arc(.047, .6, .056, 0, 7); x.fill();
  };
  const W = h * 1.0, H_ = h * .8;
  const sheetOf = (draw, dz, o = {}) => mk(U, { w: W, h: H_, x: (o.cx || 0) * h, y: (o.cy || .38) * h, ax: (o.ax || 0) * h, ay: (o.ay || 0) * h, z: dz, col, trans, finish, shadow: o.shadow ?? true, recv: o.recv ?? true, ...o.extra,
    draw: x => { x.translate(-(o.cx || 0) * h, -(o.cy || .38) * h); x.scale(h, h); draw(x); } });
  const upper = new THREE.Group(); upper.position.set(PV[0] * h, PV[1] * h, 0);
  const up = sheetOf(upperP, 0, { cy: .4, cx: 0 }); up.position.x -= PV[0] * h; up.position.y -= PV[1] * h; upper.add(up);
  const low = sheetOf(lowerP, .0003, { cy: .2 });
  // the arm: from the shoulder, inside the upper piece, rotating
  const aw = h * .07, al = h * .3, sh = [.03, .47];
  const arm = mk(U, { w: aw * 1.6, h: al * 1.25, x: (sh[0] - PV[0]) * h, y: (sh[1] - PV[1]) * h - al / 2, ay: al / 2, z: .0006, col, trans, shadow: false, recv: false, finish,
    draw: x => { x.beginPath(); x.moveTo(-aw * .55, al / 2); x.lineTo(aw * .55, al / 2); x.lineTo(aw * .33, -al / 2); x.lineTo(-aw * .33, -al / 2); x.closePath(); x.fill(); x.beginPath(); x.arc(0, al / 2, aw * .55, 0, 7); x.fill(); x.beginPath(); x.ellipse(0, -al / 2, aw * .42, aw * .6, 0, 0, 7); x.fill(); } });
  upper.add(arm);
  g.add(upper, low);
  // backlit contour: dilated silhouettes behind (one for each piece; the upper one turns with the torso)
  const d = h * .006, dil = (P, x) => { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; x.save(); x.translate(Math.cos(a) * d / h, Math.sin(a) * d / h); P(x); x.restore(); } };
  const rimOf = (P, cy) => mk(U, { w: W * 1.06, h: H_ * 1.06, y: cy * h, z: -.0008, col: '#000000', trans: 0, shadow: false, recv: false, finish: { rim: 0, under: 0, grain: false },
    draw: x => { x.translate(0, -cy * h); x.scale(h, h); dil(P, x); }, glowDraw: x => { x.fillStyle = '#fff'; x.translate(0, -cy * h); x.scale(h, h); dil(P, x); }, glow: 1.5, glowCol: edge, glowRes: .7 });
  const rimU = rimOf(upperP, .4); rimU.position.x -= PV[0] * h; rimU.position.y -= PV[1] * h; upper.add(rimU);
  const rimL = rimOf(lowerP, .2); g.add(rimL);
  const rims = [rimU, rimL];
  return { g, upper, low, arm,
    lit(v, c) { for (const r of rims) { r.material.userData.u.uGlowLit.value = v; r.visible = v > .002; if (c) r.material.emissive.set(c); } },
    // bow > 0 bends forward (toward the way she faces), < 0 lifts the head; a = arm (0 hanging, + forward); flip = face −x
    set({ x = 0, y = 0, bow = 0, a = .5, s = 1, flip = false }) { g.position.x = x; g.position.y = y; g.scale.set(flip ? -s : s, s, s); upper.rotation.z = -bow; arm.rotation.z = a; } };
}
