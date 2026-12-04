// Paper puppets: Clawd (a paper redraw of the pixel mascot, jointed), human silhouettes, the ship. Rotation only, like paper on a stick.
import * as THREE from 'three';
import { sheet } from './paper.js';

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
    x.beginPath(); x.moveTo(-.06, .78); x.lineTo(.07, .78); x.lineTo(.09, .86); x.lineTo(-.05, .9); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(-.09, .98); x.quadraticCurveTo(-.15, .9, -.14, .74); x.lineTo(-.03, .86); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(-.14, .74); x.lineTo(-.09, .98); x.lineTo(.0, .995); x.lineTo(.02, .8); x.closePath(); x.fill();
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

// —— La mujer encorvada (Lucas 13:10–17) ——
// A standing figure in two pieces that overlap at the hip, side view facing +x, no features: lower (robe from the hip to the ground) and
// upper (torso, head, veil or headcloth, two arms), which turns on a pivot at the hip. bend 1 = doubled over (~1.25 rad, back almost level,
// head low but clear of the body), 0 = upright, < 0 = leaning back a little (face lifted). The arms are hinged at the shoulder and, by default,
// hang plumb whatever the bend (gravity); a / a2 lift them forward (2.2 ≈ raised up and open). Rotation only, like paper on a stick.
// head: 'veil' (the woman), 'cloth' (the head of the synagogue and the elders), 'bare'. edge: a backlit outline (lit(v) turns it on).
export function bender(U, { h = .085, z = -.1, col = '#07091a', trans = .05, rim = .55, head = 'veil', edge = '#cdd8ff' } = {}) {
  const g = new THREE.Group(); g.position.z = z;
  const finish = { rim, rimPx: 4, under: .2, rimCol: `rgba(255,226,170,${rim})` };
  const PV = [0, .48], SH = [.0, .745];
  const lowerP = x => { x.beginPath(); x.ellipse(-.005, .47, .145, .09, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(-.2, 0); x.bezierCurveTo(-.2, .2, -.16, .38, -.14, .53); x.lineTo(.12, .53); x.bezierCurveTo(.15, .36, .19, .18, .21, 0); x.closePath(); x.fill(); };
  const NK = [.01, .8];   // the neck pivot: the head hangs a little further than the back when she is bent, and lifts when she looks up
  const upperP = x => {
    x.beginPath(); x.moveTo(-.14, .5); x.bezierCurveTo(-.15, .55, -.14, .62, -.13, .68); x.quadraticCurveTo(-.11, .79, -.03, .81); x.lineTo(.05, .81);
    x.quadraticCurveTo(.13, .77, .13, .66); x.bezierCurveTo(.135, .56, .13, .52, .13, .5); x.closePath(); x.fill();
    x.beginPath(); x.ellipse(-.005, .49, .137, .075, 0, 0, 7); x.fill();
    x.fillRect(-.05, .76, .12, .07);
    if (head === 'veil') { x.beginPath(); x.moveTo(-.04, .84); x.quadraticCurveTo(-.16, .8, -.165, .5); x.lineTo(-.12, .46); x.lineTo(-.02, .78); x.closePath(); x.fill(); }
    if (head === 'cloth') { x.beginPath(); x.moveTo(-.05, .84); x.quadraticCurveTo(-.12, .8, -.12, .7); x.lineTo(-.05, .78); x.closePath(); x.fill(); }
  };
  const headP = x => {
    x.beginPath(); x.arc(.02, .905, .088, 0, 7); x.fill();
    x.fillRect(-.05, .77, .12, .1);
    if (head === 'veil') { x.beginPath(); x.moveTo(.105, .935); x.quadraticCurveTo(.095, 1.015, .01, 1.01); x.quadraticCurveTo(-.11, 1.0, -.13, .86); x.lineTo(-.06, .78); x.lineTo(.04, .82); x.closePath(); x.fill(); }
    if (head === 'cloth') { x.beginPath(); x.ellipse(.012, .965, .1, .05, -.12, 0, 7); x.fill(); x.beginPath(); x.moveTo(-.06, .95); x.quadraticCurveTo(-.13, .85, -.11, .76); x.lineTo(-.04, .82); x.closePath(); x.fill(); }
  };
  const W = h * 1.0, HU = h * .75, HL = h * .62, WH_ = h * .4, HH = h * .36;
  const sheetOf = (draw, w, hh, cy, dz, cx = 0) => mk(U, { w, h: hh, x: cx * h, y: cy * h, z: dz, col, trans, finish, draw: x => { x.translate(-cx * h, -cy * h); x.scale(h, h); draw(x); } });
  const upper = new THREE.Group(); upper.position.set(PV[0] * h, PV[1] * h, 0);
  const up = sheetOf(upperP, W, HU, .62, 0); up.position.x -= PV[0] * h; up.position.y -= PV[1] * h; upper.add(up);
  const headG = new THREE.Group(); headG.position.set((NK[0] - PV[0]) * h, (NK[1] - PV[1]) * h, 0); upper.add(headG);
  const hd = sheetOf(headP, WH_, HH, .9, .0002, .0); hd.position.x -= NK[0] * h; hd.position.y -= NK[1] * h; headG.add(hd);
  const low = sheetOf(lowerP, W, HL, .27, .0003);
  const aw = h * .075, al = h * .36;
  const mkArm = dz => { const m = mk(U, { w: aw * 1.6, h: al * 1.25, x: 0, y: -al / 2, ay: al / 2, z: dz, col, trans, shadow: false, recv: false, finish,
    draw: x => { x.beginPath(); x.moveTo(-aw * .55, al / 2); x.lineTo(aw * .55, al / 2); x.lineTo(aw * .33, -al / 2); x.lineTo(-aw * .33, -al / 2); x.closePath(); x.fill(); x.beginPath(); x.arc(0, al / 2, aw * .55, 0, 7); x.fill(); x.beginPath(); x.ellipse(0, -al / 2, aw * .42, aw * .6, 0, 0, 7); x.fill(); } });
    const pv = new THREE.Group(); pv.position.set((SH[0] - PV[0]) * h, (SH[1] - PV[1]) * h, 0); pv.add(m); upper.add(pv); return pv; };
  const arm = mkArm(.0006), arm2 = mkArm(-.0006);
  g.add(upper, low);
  let rims = [];
  if (edge) {
    const d = h * .007, dil = (P, x) => { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; x.save(); x.translate(Math.cos(a) * d / h, Math.sin(a) * d / h); P(x); x.restore(); } };
    const rimOf = (P, w, hh, cy, cx = 0) => mk(U, { w: w * 1.08, h: hh * 1.08, x: cx * h, y: cy * h, z: -.0009, col: '#000000', trans: 0, shadow: false, recv: false, finish: { rim: 0, under: 0, grain: false },
      draw: x => { x.translate(-cx * h, -cy * h); x.scale(h, h); dil(P, x); }, glowDraw: x => { x.fillStyle = '#fff'; x.translate(-cx * h, -cy * h); x.scale(h, h); dil(P, x); }, glow: 1.5, glowCol: edge, glowRes: .6 });
    const rU = rimOf(upperP, W, HU, .62); rU.position.x -= PV[0] * h; rU.position.y -= PV[1] * h; upper.add(rU);
    const rH = rimOf(headP, WH_, HH, .9); rH.position.x -= NK[0] * h; rH.position.y -= NK[1] * h; headG.add(rH);
    const rL = rimOf(lowerP, W, HL, .27); g.add(rL); rims = [rU, rH, rL];
  }
  const B = 1.25;
  return { g, upper, low, arm, arm2, h,
    lit(v, c) { for (const r of rims) { r.material.userData.u.uGlowLit.value = v; r.visible = v > .002; if (c) r.material.emissive.set(c); } },
    tint(c) { for (const m of [up, hd, low, arm.children[0], arm2.children[0]]) tint(m, c); },
    // where the head is (world, relative to the group origin, unscaled), for framing
    headAt(bend) { const th = bend * B, r = (.905 - PV[1]) * h; return [PV[0] * h + Math.sin(th) * r, PV[1] * h + Math.cos(th) * r]; },
    set({ x = 0, y = 0, bend = 0, a = 0, a2 = null, s = 1, flip = false, rot = 0, plumb = 1 }) {
      g.position.x = x; g.position.y = y; g.scale.set(flip ? -s : s, s, s); g.rotation.z = rot;
      const th = bend * B; upper.rotation.z = -th; headG.rotation.z = -bend * .5;
      arm.rotation.z = th * plumb + a; arm2.rotation.z = th * plumb + (a2 ?? a * .92);
    } };
}

// An ox and a donkey, side view facing +x, origin at the hooves (centre). L = body length. No features beyond the silhouette.
export function ox(U, { L = .05, z = -.3, col = '#2a2418', trans = .2, rim = .45 } = {}) {
  const H_ = L * 1.1;
  return mk(U, { w: L * 1.7, h: H_ * 1.2, y: H_ * .55, z, col, trans, ppm: 4000, finish: { rim, rimPx: 3, under: .3 }, draw: x => {
    x.translate(0, -H_ * .55); x.scale(L, L);
    x.beginPath(); x.moveTo(-.5, .42); x.bezierCurveTo(-.52, .7, -.4, .82, -.1, .8); x.quadraticCurveTo(.15, .9, .32, .82); x.lineTo(.48, .78);
    x.quadraticCurveTo(.6, .74, .66, .62); x.lineTo(.74, .5); x.quadraticCurveTo(.76, .44, .7, .42); x.lineTo(.55, .5); x.quadraticCurveTo(.42, .45, .4, .4);
    x.lineTo(.36, .36); x.quadraticCurveTo(0, .3, -.44, .36); x.closePath(); x.fill();
    for (const lx of [-.42, -.32, .26, .36]) x.fillRect(lx - .035, 0, .07, .42);
    x.beginPath(); x.moveTo(.56, .74); x.quadraticCurveTo(.62, .9, .54, .96); x.quadraticCurveTo(.6, .86, .52, .76); x.closePath(); x.fill();   // horn
    x.beginPath(); x.moveTo(-.49, .66); x.quadraticCurveTo(-.58, .45, -.55, .3); x.lineTo(-.52, .3); x.quadraticCurveTo(-.54, .5, -.47, .62); x.closePath(); x.fill();   // tail
  } });
}
export function donkey(U, { L = .04, z = -.3, col = '#2a2418', trans = .2, rim = .45 } = {}) {
  const H_ = L * 1.4;
  return mk(U, { w: L * 1.7, h: H_ * 1.2, y: H_ * .55, z, col, trans, ppm: 4400, finish: { rim, rimPx: 3, under: .3 }, draw: x => {
    x.translate(0, -H_ * .55); x.scale(L, L);
    x.beginPath(); x.moveTo(-.46, .5); x.bezierCurveTo(-.48, .72, -.3, .76, 0, .74); x.lineTo(.3, .74); x.quadraticCurveTo(.4, .8, .46, .98);
    x.lineTo(.58, 1.02); x.quadraticCurveTo(.68, .96, .7, .86); x.lineTo(.68, .82); x.lineTo(.56, .86); x.quadraticCurveTo(.48, .7, .4, .5);
    x.quadraticCurveTo(0, .44, -.42, .46); x.closePath(); x.fill();
    for (const lx of [-.38, -.3, .26, .34]) x.fillRect(lx - .028, 0, .056, .5);
    for (const [ex, a] of [[.5, -.25], [.56, -.1]]) { x.beginPath(); x.ellipse(ex, 1.1, .03, .13, a, 0, 7); x.fill(); }   // long ears
    x.beginPath(); x.moveTo(-.45, .68); x.quadraticCurveTo(-.55, .5, -.52, .36); x.lineTo(-.49, .36); x.quadraticCurveTo(-.5, .5, -.43, .64); x.closePath(); x.fill();
  } });
}
