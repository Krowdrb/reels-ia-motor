// Paper puppets: Clawd (a paper redraw of the pixel mascot, jointed), human silhouettes, the ship. Rotation only, like paper on a stick.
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
  // —— La Transfiguración ——
  // a man seen from the front (or from behind: the silhouette is the same), arms inside the robe. No features. Used for Jesús and for Pedro from behind.
  front: { sh: [.135, .735], sh2: -.135, draw(x) {
    x.beginPath(); x.moveTo(-.19, 0); x.bezierCurveTo(-.2, .24, -.17, .5, -.15, .66); x.quadraticCurveTo(-.14, .755, -.06, .77); x.lineTo(-.035, .79);
    x.lineTo(.035, .79); x.lineTo(.06, .77); x.quadraticCurveTo(.14, .755, .15, .66); x.bezierCurveTo(.17, .5, .2, .24, .19, 0); x.closePath(); x.fill();
    x.fillRect(-.032, .76, .064, .06);
    x.beginPath(); x.ellipse(0, .875, .078, .09, 0, 0, 7); x.fill();
  } },
  // a man kneeling, seen from behind: a low mound of robe, the shoulders, the head
  backkneel: { sh: [0, .5], draw(x) {
    x.beginPath(); x.moveTo(-.25, 0); x.bezierCurveTo(-.26, .14, -.2, .32, -.15, .44); x.quadraticCurveTo(-.13, .51, -.05, .52); x.lineTo(.05, .52);
    x.quadraticCurveTo(.13, .51, .15, .44); x.bezierCurveTo(.2, .32, .26, .14, .25, 0); x.closePath(); x.fill();
    x.fillRect(-.03, .5, .06, .06);
    x.beginPath(); x.ellipse(0, .62, .077, .088, 0, 0, 7); x.fill();
  } },
  // a man in a long robe with a mantle over the shoulders (Moisés, Elías): no veil, no attributes; side view facing +x
  mantle: { sh: [.01, .74], draw(x) {
    x.beginPath(); x.moveTo(-.24, 0); x.bezierCurveTo(-.24, .26, -.19, .52, -.14, .68); x.quadraticCurveTo(-.11, .79, -.03, .81); x.lineTo(.05, .81);
    x.quadraticCurveTo(.13, .77, .13, .66); x.bezierCurveTo(.15, .45, .21, .22, .23, 0); x.closePath(); x.fill();
    x.beginPath(); x.arc(.015, .905, .092, 0, 7); x.fill();
    x.beginPath(); x.moveTo(.05, .89); x.lineTo(.135, .775); x.lineTo(.02, .81); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(-.07, .83); x.quadraticCurveTo(-.2, .78, -.22, .6); x.quadraticCurveTo(-.28, .3, -.29, .04); x.lineTo(-.2, .1); x.lineTo(-.12, .6); x.closePath(); x.fill();
  } },
  // fallen on the face (Mt 17:6): on the knees, the back bent down, the head low by the ground but clear of it; side view facing +x
  bow: { sh: [.12, .3], draw(x) {
    x.beginPath(); x.moveTo(-.32, 0); x.bezierCurveTo(-.35, .16, -.28, .31, -.16, .33); x.bezierCurveTo(-.04, .35, .08, .27, .14, .18); x.quadraticCurveTo(.17, .12, .15, .07);
    x.lineTo(.4, .035); x.lineTo(.4, 0); x.closePath(); x.fill();
    x.beginPath(); x.ellipse(.245, .155, .087, .082, -.2, 0, 7); x.fill();
  } },
  kneel: { sh: [.02, .58], draw(x) {
    x.beginPath(); x.moveTo(-.3, 0); x.bezierCurveTo(-.3, .13, -.24, .32, -.15, .5); x.quadraticCurveTo(-.11, .62, -.02, .65); x.lineTo(.06, .65); x.quadraticCurveTo(.13, .61, .13, .5); x.bezierCurveTo(.13, .35, .2, .2, .26, 0); x.closePath(); x.fill();
    x.beginPath(); x.arc(.04, .745, .092, 0, 7); x.fill();
    x.beginPath(); x.moveTo(.075, .73); x.lineTo(.16, .62); x.lineTo(.05, .65); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(-.07, .82); x.quadraticCurveTo(-.13, .74, -.12, .58); x.lineTo(0, .7); x.closePath(); x.fill();
  } },
};
export function human(U, { h = .085, z = -.085, col = '#07101a', pose = 'stand', trans = .05, rim = .6, two = false, edge = null, noArm = false, fadeable = false } = {}) {
  const g = new THREE.Group(); g.position.z = z; const P = POSES[pose], W = h * 1.1, H_ = h * 1.12;
  const finish = { rim, rimPx: 4, under: .2, rimCol: `rgba(255,226,170,${rim})` };
  const body = mk(U, { w: W, h: H_, y: H_ / 2 - h * .03, z: 0, col, trans, finish, draw: x => { x.translate(0, -H_ / 2 + h * .03); x.scale(h, h); P.draw(x); } });
  const aw = h * .078, al = h * .37;
  const mkArm = (dz, sx = P.sh[0]) => mk(U, { w: aw * 1.6, h: al * 1.25, x: sx * h, y: P.sh[1] * h - al / 2, ay: al / 2, z: dz, col, trans, shadow: false, recv: false, finish,
    draw: x => { x.beginPath(); x.moveTo(-aw * .55, al / 2); x.lineTo(aw * .55, al / 2); x.lineTo(aw * .33, -al / 2); x.lineTo(-aw * .33, -al / 2); x.closePath(); x.fill(); x.beginPath(); x.arc(0, al / 2, aw * .55, 0, 7); x.fill(); x.beginPath(); x.ellipse(0, -al / 2, aw * .42, aw * .62, 0, 0, 7); x.fill(); } });
  const arm = mkArm(.0005), arm2 = two ? mkArm(-.0005, P.sh2 ?? P.sh[0]) : null;
  g.add(body, arm); if (arm2) g.add(arm2); if (noArm) arm.visible = false;
  // edge: a backlit rim. The same silhouette, dilated, behind the body; only its outline shows. lit(v) turns it on (0..1+)
  let rimM = null;
  if (edge) {
    const d = h * .009, sil = x => { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; x.save(); x.translate(Math.cos(a) * d, Math.sin(a) * d); x.scale(h, h); P.draw(x); x.restore(); } };
    rimM = mk(U, { w: W * 1.08, h: H_ * 1.06, y: H_ / 2 - h * .03, z: -.0007, col: '#000000', trans: 0, shadow: false, recv: false, finish: { rim: 0, under: 0, grain: false },
      draw: x => { x.translate(0, -H_ / 2 + h * .03); sil(x); }, glowDraw: x => { x.fillStyle = '#fff'; x.translate(0, -H_ / 2 + h * .03); sil(x); }, glow: 1.5, glowCol: edge, glowRes: .7 });
    rimM.material.userData.u.uGlowLit.value = 0; g.add(rimM);
  }
  // fadeable: the body and arms can fade in/out (opacity) instead of the hard alpha test; they cast no shadow
  const mats = [body, arm, arm2].filter(Boolean);
  if (fadeable) for (const m of mats) { m.material.alphaTest = .02; m.material.alphaToCoverage = false; m.material.transparent = true; m.castShadow = false; m.material.needsUpdate = true; }
  return { g, body, arm, arm2, rimM,
    fade(v) { for (const m of mats) { m.material.opacity = v; m.visible = v > .003 && !(m === arm && noArm); } },
    lit(v, col) { if (!rimM) return; rimM.material.userData.u.uGlowLit.value = v; rimM.visible = v > .002; if (col) rimM.material.emissive.set(col); },
    set({ x = 0, y = 0, rot = 0, a = 0, a2 = null, s = 1 }) { g.position.x = x; g.position.y = y; g.rotation.z = rot; g.scale.setScalar(s); arm.rotation.z = a; if (arm2) arm2.rotation.z = a2 ?? a * .97; } };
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


// —— Getsemaní (Mateo 26:36–46) ——
// A thin backlit outline behind a silhouette: the same drawing stamped in 12 directions, emissive. Returned mesh starts switched off.
function edgeOf(U, o, draw, d, col) {
  const sil = x => { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; x.save(); x.translate(Math.cos(a) * d, Math.sin(a) * d); draw(x); x.restore(); } };
  const m = mk(U, { ...o, w: o.w + d * 4, h: o.h + d * 4, z: (o.z || 0) - .0004, col: '#000000', trans: 0, shadow: false, recv: false, finish: { rim: 0, under: 0, grain: false },
    draw: sil, glowDraw: x => { x.fillStyle = '#fff'; x.strokeStyle = '#fff'; sil(x); }, glow: 1.4, glowCol: col, glowRes: .7 });
  m.material.userData.u.uGlowLit.value = 0; m.visible = false; return m;
}
// A disciple seated on the ground, side view facing +x, origin at the seat. The head is its own piece hinged at the neck, so it can drop onto the
// chest when he falls asleep (sleep 0..1) and lift again; it always stays visible. beard: Pedro's short beard. No features.
export function sitter(U, { h = .05, z = -.075, col = '#060a18', rim = .45, edge = '#c8d4ff', beard = false, hood = 0 } = {}) {
  const g = new THREE.Group(); g.position.z = z;
  const fin = { rim, rimPx: 3, under: .2, rimCol: `rgba(214,222,255,${rim})` };
  const bodyD = x => {   // knees drawn up, the mantle over the shoulders; the neck at N
    x.beginPath(); x.moveTo(-.24, 0); x.bezierCurveTo(-.28, .2, -.2, .42, -.1, .5); x.quadraticCurveTo(-.04, .545, .02, .52);
    x.bezierCurveTo(.06, .45, .07, .36, .1, .3); x.quadraticCurveTo(.2, .33, .3, .36); x.quadraticCurveTo(.365, .35, .36, .28);
    x.bezierCurveTo(.36, .18, .38, .08, .4, .03); x.lineTo(.47, 0); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(-.03, .53); x.quadraticCurveTo(-.15, .5, -.17 - hood, .3); x.lineTo(-.1, .38); x.closePath(); x.fill();   // the mantle falling down the back
  };
  const N = [.0, .525];
  const headD = x => {
    x.beginPath(); x.arc(.035, .085, .078, 0, 7); x.fill();
    x.fillRect(-.02, -.01, .05, .05);   // the neck
    x.beginPath(); x.moveTo(-.035, .14); x.quadraticCurveTo(-.085, .07, -.06, -.01); x.lineTo(.0, .02); x.closePath(); x.fill();   // the mantle over the back of the head
    if (beard) { x.beginPath(); x.moveTo(.085, .05); x.quadraticCurveTo(.125, .005, .095, -.03); x.lineTo(.02, .0); x.closePath(); x.fill(); }
  };
  const bo = { w: h * .86, h: h * .76, x: h * .07, y: h * .33 }, bdraw = x => { x.translate(-.07 * h, -.33 * h); x.scale(h, h); bodyD(x); };
  const body = mk(U, { ...bo, z: 0, col, trans: .05, finish: fin, draw: bdraw });
  const ho = { w: h * .34, h: h * .36, x: h * (N[0] + .02), y: h * (N[1] + .07), ax: -.02 * h, ay: -.07 * h }, hdraw = x => { x.translate(-.02 * h, -.07 * h); x.scale(h, h); headD(x); };
  const head = mk(U, { ...ho, z: .0003, col, trans: .05, finish: fin, draw: hdraw });
  g.add(body, head);
  let eB = null, eH = null;
  if (edge) {
    eB = edgeOf(U, { ...bo, z: 0 }, bdraw, h * .007, edge); g.add(eB);
    eH = edgeOf(U, { ...ho, z: .0003 }, hdraw, h * .007, edge); g.add(eH);
  }
  return { g, body, head,
    lit(v, c) { for (const m of [eB, eH]) if (m) { m.material.userData.u.uGlowLit.value = v; m.visible = v > .003; if (c) m.material.emissive.set(c); } },
    color(c, k = 1) { tint(body, c, k); tint(head, c, k); },
    set({ x = 0, y = 0, sleep = 0, nod = 0, dir = 1, s = 1 }) {
      g.position.x = x; g.position.y = y; g.scale.set(s * dir, s, s);
      const a = -(sleep * .78 + nod * .14); head.rotation.z = a; if (eH) eH.rotation.z = a;
    } };
}

// Jesús: a jointed paper silhouette (robe in segments) so the pose can pass smoothly between standing, kneeling upright and fallen on the face.
// Chain from the toes on the ground: shin → thigh → torso → head, arm at the shoulder. Each segment is drawn along +x from its pivot; angles are world
// angles in radians (facing +x). Serene, no face, no halo; the head is always clear of the body.
export const JPOSE = {
  stand: { a1: 1.5708, a2: 1.5708, a3: 1.58, ah: 1.42, aa: -1.3 },
  kneel: { a1: 0, a2: 1.6, a3: 1.52, ah: 1.12, aa: -1.25 },
  prost: { a1: 0, a2: 1.2, a3: -.22, ah: -.55, aa: -.32 },
  walk: { a1: 1.5708, a2: 1.5708, a3: 1.54, ah: 1.32, aa: -1.4 },
};
export const blendPose = (A, B, k) => Object.fromEntries(Object.keys(A).map(n => [n, A[n] + (B[n] - A[n]) * k]));
export function jesus(U, { h = .05, z = -.25, col = '#060a18', rim = .5, rimCol = '214,222,255' } = {}) {
  const root = new THREE.Group(); root.position.z = z;
  const flip = new THREE.Group(); root.add(flip);
  const fin = { rim, rimPx: 3, under: .2, rimCol: `rgba(${rimCol},${rim})` };
  const L1 = .27, L2 = .26, L3 = .31, LA = .35;
  const part = (L, w0, w1, dz, extra) => {
    const g = new THREE.Group(), W = Math.max(w0, w1);
    const m = mk(U, { w: (L + W + .3) * h, h: (W + .5) * h, x: L * h / 2, ax: -L * h / 2, z: dz, col, trans: .05, finish: fin, draw: x => {
      x.scale(h, h); x.translate(-L / 2, 0);
      x.beginPath(); x.moveTo(0, -w0 / 2); x.lineTo(L, -w1 / 2); x.lineTo(L, w1 / 2); x.lineTo(0, w0 / 2); x.closePath(); x.fill();
      x.beginPath(); x.arc(0, 0, w0 / 2, 0, 7); x.fill(); x.beginPath(); x.arc(L, 0, w1 / 2, 0, 7); x.fill();
      if (extra) extra(x);
    } });
    m.position.x = 0; g.add(m); return { g, m };
  };
  const shin = part(L1, .27, .17, 0, x => { x.beginPath(); x.moveTo(-.01, -.17); x.lineTo(.1, -.12); x.lineTo(.1, .12); x.lineTo(-.01, .17); x.closePath(); x.fill(); });   // the hem flares at the foot end
  const thigh = part(L2, .17, .17, .0002);
  const torso = part(L3, .17, .26, .0004, x => { x.fillRect(L3, -.028, .08, .056); x.beginPath(); x.moveTo(L3 + .01, .06); x.quadraticCurveTo(L3 * .5, .2, -.08, .2); x.lineTo(-.02, .02); x.closePath(); x.fill(); });   // with the neck and the mantle down the back   // with the neck
  const head = part(.1, .0, .0, .0006, x => {
    x.beginPath(); x.arc(.1, 0, .07, 0, 7); x.fill();
    x.beginPath(); x.ellipse(.075, .025, .085, .055, .15, 0, 7); x.fill();   // the hair at the back of the head, down to the neck
    x.beginPath(); x.moveTo(.08, -.06); x.lineTo(.02, -.085); x.lineTo(.05, -.03); x.closePath(); x.fill();                                    // the beard, a small point forward
  });
  const arm = part(LA, .08, .065, .0008);
  flip.add(shin.g); shin.g.add(thigh.g); thigh.g.position.x = L1 * h; thigh.g.add(torso.g); torso.g.position.x = L2 * h;
  torso.g.add(head.g); head.g.position.x = (L3 + .02) * h; torso.g.add(arm.g); arm.g.position.set((L3 - .03) * h, 0, 0);
  const meshes = [shin.m, thigh.m, torso.m, head.m, arm.m];
  return { g: root, meshes,
    color(c, k = 1) { for (const m of meshes) tint(m, c, k); },
    rimc(c) { /* rim is baked */ },
    // p: pose angles; x,y = the toes on the ground; dir = facing (+1 right, -1 left)
    set({ x = 0, y = 0, p = JPOSE.stand, dir = 1, s = 1 }) {
      root.position.x = x; root.position.y = y; flip.scale.set(dir * s, s, s);
      shin.g.rotation.z = p.a1; thigh.g.rotation.z = p.a2 - p.a1; torso.g.rotation.z = p.a3 - p.a2; head.g.rotation.z = p.ah - p.a3; arm.g.rotation.z = p.aa - p.a3;
    } };
}

// A small clay oil lamp with its flame. Origin at its foot. light(v): 1 full flame, .5 half, .1 an ember, 0 out.
export function lamp(U, { s = .008, z = -.05, col = '#0a0806' } = {}) {
  const g = new THREE.Group(); g.position.z = z;
  const body = mk(U, { w: s * 1.6, h: s * .7, y: s * .2, col, trans: .05, finish: { rim: .4, rimPx: 3 }, draw: x => {
    x.beginPath(); x.ellipse(-s * .1, .0, s * .5, s * .2, 0, 0, 7); x.fill();
    x.beginPath(); x.moveTo(s * .25, s * .1); x.quadraticCurveTo(s * .55, s * .12, s * .68, s * .17); x.lineTo(s * .62, -s * .05); x.lineTo(s * .2, -s * .1); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(-s * .6, s * .02); x.quadraticCurveTo(-s * .75, s * .15, -s * .62, s * .2); x.lineTo(-s * .5, s * .06); x.closePath(); x.fill();
    x.fillRect(-s * .25, -s * .3, s * .3, s * .14);
  } });
  const fl = x => { x.beginPath(); x.moveTo(0, s * .55); x.quadraticCurveTo(s * .14, s * .12, s * .07, -s * .06); x.quadraticCurveTo(0, -s * .12, -s * .07, -s * .06); x.quadraticCurveTo(-s * .14, s * .12, 0, s * .55); x.fill(); };
  const flame = mk(U, { w: s * .5, h: s * .8, ax: 0, ay: -s * .12, x: s * .66, y: s * .52, z: .0003, col: '#3a1a08', trans: 0, shadow: false, recv: false, finish: { rim: 0, under: 0, grain: false },
    draw: fl, glowDraw: x => { x.fillStyle = '#fff'; fl(x); }, glow: 4, glowCol: '#ffb862', glowRes: .8 });
  g.add(body, flame);
  return { g, flame, light(v, t = 0) {
    const fk = 1 + .06 * Math.sin(t * 13) + .04 * Math.sin(t * 7.3);
    flame.scale.set(lerpN(.45, 1, v), lerpN(.25, 1, v) * fk, 1); flame.visible = v > .01;
    flame.material.userData.u.uGlowLit.value = v < .3 ? .5 + v : v;
    flame.material.emissive.set(v < .3 ? '#c8642e' : '#ffb862');
  } };
}
const lerpN = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
