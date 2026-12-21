// Paper puppets: Clawd (a paper redraw of the pixel mascot, jointed), human silhouettes, sheep, the manger. Rotation only, like paper on a stick.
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
    // armL/armR radians (raised = positive away from the body), walk = phase, look -1..1 (sideways), up 0..1 (eyes raised), blink 0 shut..1 open, k = self glow
    set({ x = 0, y = 0, rot = 0, aL = 0, aR = 0, walk = 0, stride = 0, look = 0, up = 0, blink = 1, k = 1, s = 1, tuck = 0 }) {
      g.position.x = x; g.position.y = y - tuck * 2 * u * s; g.rotation.z = rot; g.scale.setScalar(s);
      armL.rotation.z = -aL * .55; armR.rotation.z = aR * .55;   // scaled so a raised arm stays beside the body instead of swinging behind it
      legs.forEach((l, i) => { l.rotation.z = Math.sin(walk + i * Math.PI) * stride; });
      for (const [e, cx] of [[eyeL, -3.5], [eyeR, 3.5]]) { e.position.x = (cx + look * .9) * u; e.position.y = (7 + up * .55) * u; e.scale.y = Math.max(.12, blink); }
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
  kneel: { sh: [.02, .58], draw(x) {
    x.beginPath(); x.moveTo(-.3, 0); x.bezierCurveTo(-.3, .13, -.24, .32, -.15, .5); x.quadraticCurveTo(-.11, .62, -.02, .65); x.lineTo(.06, .65); x.quadraticCurveTo(.13, .61, .13, .5); x.bezierCurveTo(.13, .35, .2, .2, .26, 0); x.closePath(); x.fill();
    x.beginPath(); x.arc(.04, .745, .092, 0, 7); x.fill();
    x.beginPath(); x.moveTo(.075, .73); x.lineTo(.16, .62); x.lineTo(.05, .65); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(-.07, .82); x.quadraticCurveTo(-.13, .74, -.12, .58); x.lineTo(0, .7); x.closePath(); x.fill();
  } },
  // Nacimiento: María, a mantle over the head that falls down the back; standing and kneeling (no features)
  veiled: { sh: [.01, .73], draw(x) {
    x.beginPath(); x.moveTo(-.22, 0); x.bezierCurveTo(-.22, .26, -.17, .52, -.13, .68); x.quadraticCurveTo(-.11, .79, -.03, .81); x.lineTo(.05, .81);
    x.quadraticCurveTo(.13, .77, .13, .66); x.bezierCurveTo(.15, .45, .2, .22, .22, 0); x.closePath(); x.fill();
    x.beginPath(); x.arc(.015, .9, .088, 0, 7); x.fill();
    x.beginPath(); x.moveTo(.06, 1.0); x.quadraticCurveTo(-.08, 1.02, -.12, .88); x.quadraticCurveTo(-.17, .7, -.22, .42); x.lineTo(-.12, .5); x.lineTo(-.04, .8); x.closePath(); x.fill();
  } },
  kveil: { sh: [.03, .57], draw(x) {
    x.beginPath(); x.moveTo(-.32, 0); x.bezierCurveTo(-.31, .15, -.25, .34, -.15, .5); x.quadraticCurveTo(-.11, .62, -.02, .65); x.lineTo(.06, .65); x.quadraticCurveTo(.13, .61, .13, .5); x.bezierCurveTo(.14, .33, .22, .18, .28, 0); x.closePath(); x.fill();
    x.beginPath(); x.arc(.06, .735, .085, 0, 7); x.fill(); x.fillRect(-.04, .6, .13, .1);
    x.beginPath(); x.moveTo(.11, .815); x.quadraticCurveTo(-.03, .87, -.1, .74); x.quadraticCurveTo(-.2, .5, -.3, .2); x.lineTo(-.14, .3); x.lineTo(-.02, .62); x.closePath(); x.fill();
  } },
  // a shepherd running, two cut-outs that alternate with each step
  runA: { sh: [.06, .72], draw(x) { RUN(x, .3, -.32); } },
  runB: { sh: [.06, .72], draw(x) { RUN(x, .1, -.1); } },
};
const RUN = (x, a, b) => {
  x.beginPath(); x.moveTo(-.2, .3); x.bezierCurveTo(-.17, .5, -.1, .62, -.07, .7); x.quadraticCurveTo(-.04, .79, .03, .8); x.lineTo(.1, .8); x.quadraticCurveTo(.17, .76, .16, .65); x.bezierCurveTo(.17, .5, .19, .4, .2, .27); x.closePath(); x.fill();
  x.lineWidth = .075; x.lineCap = 'round'; x.lineJoin = 'round';
  x.beginPath(); x.moveTo(.08, .34); x.lineTo(a * .8 + .06, .22); x.lineTo(a, .035); x.stroke(); x.beginPath(); x.moveTo(-.06, .34); x.lineTo(b * .5, .2); x.lineTo(b - .06, .07); x.stroke();
  x.beginPath(); x.arc(.09, .89, .09, 0, 7); x.fill();
  x.beginPath(); x.moveTo(.0, .97); x.quadraticCurveTo(-.09, .9, -.12, .76); x.lineTo(.03, .82); x.closePath(); x.fill();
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
  // f = 1 faces +x, f = -1 faces -x (mirrored)
  return { g, body, arm, set({ x = 0, y = 0, rot = 0, a = 0, s = 1, f = 1 }) { g.position.x = x; g.position.y = y; g.rotation.z = rot * f; g.scale.set(s * f, s, s); arm.rotation.z = a; if (arm2) arm2.rotation.z = a * .97; } };
}

// Top line of a wave sheet: sum of peaked sines; fills everything below it
export function waveFill(x, { x0, x1, base, amp, len, ph = 0, peak = 1.6 }) {
  x.beginPath(); x.moveTo(x0, -2);
  for (let u = x0; u <= x1 + .001; u += .001) { const a = (Math.sin(u / len * 6.283 + ph) + 1) / 2, b = Math.sin(u / (len * .47) * 6.283 + ph * 1.7); x.lineTo(u, base + amp * (Math.pow(a, peak) + b * .12)); }
  x.lineTo(x1, -2); x.closePath(); x.fill();
}

// —— Nativity pieces: side-view silhouettes, rotation only. Origin under the feet; h = height at the withers; f = 1 faces +x, -1 faces -x ——
// Sheep: one sheet, a woolly cloud on thin legs, small head
export function oveja(U, { h = .03, z = -.09, col = '#0a1222', trans = .1, rim = .55, seed = 1 } = {}) {
  const g = new THREE.Group(); g.position.z = z;
  const finish = { rim, rimPx: 4, under: .2, rimCol: `rgba(255,232,190,${rim})` };
  const m = mk(U, { w: 1.3 * h, h: 1.1 * h, y: .5 * h, z: 0, col, trans, finish, draw: x => {
    x.translate(0, -.5 * h); x.scale(h, h);
    for (const [a, b, r] of [[-.3, .55, .17], [-.15, .66, .19], [.05, .67, .19], [.22, .58, .17], [-.06, .48, .2], [.14, .47, .17], [-.33, .66, .12], [.0, .74, .12]]) { x.beginPath(); x.arc(a + (seed % 3) * .01, b, r, 0, 7); x.fill(); }
    x.beginPath(); x.ellipse(.42, .62, .11, .065, -.5, 0, 7); x.fill();
    x.beginPath(); x.ellipse(.34, .7, .05, .025, .5, 0, 7); x.fill();
    for (const cx of [-.25, -.15, .13, .23]) x.fillRect(cx - .022, 0, .044, .42);
  } });
  g.add(m);
  return { g, m, set({ x = 0, y = 0, rot = 0, s = 1, f = 1 }) { g.position.x = x; g.position.y = y; g.rotation.z = rot * f; g.scale.set(s * f, s, s); } };
}
// Manger: a wooden feeding trough on crossed legs, straw on top (straw glows a little); the child is a separate swaddled sheet (pale linen, faceless)
export function pesebre(U, { w = .04, z = -.08, col = '#0b0f1c', straw = '#c9a35a', glow = .6 } = {}) {
  const g = new THREE.Group(); g.position.z = z;
  const top = .5 * w, R = mulberryLite(5);
  const box = mk(U, { w: w * 1.3, h: w * .8, y: w * .3, z: 0, col, trans: .06, finish: { rim: .6, rimPx: 4 }, draw: x => {
    x.translate(0, -w * .3);
    x.beginPath(); x.moveTo(-w * .5, top); x.lineTo(w * .5, top); x.lineTo(w * .4, top - w * .3); x.lineTo(-w * .4, top - w * .3); x.closePath(); x.fill();
    x.lineWidth = w * .06; x.lineCap = 'round';
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * w * .44, top - w * .28); x.lineTo(s * w * .26, 0); x.moveTo(s * w * .26, top - w * .28); x.lineTo(s * w * .46, 0); x.stroke(); }
    cut(x, () => { x.lineWidth = w * .012; for (const yy of [top - w * .1, top - w * .2]) { x.beginPath(); x.moveTo(-w * .44, yy); x.lineTo(w * .44, yy); x.stroke(); } });
  } });
  const strawM = mk(U, { w: w * 1.2, h: w * .3, y: top + w * .02, z: -.0004, col: straw, trans: .5, shadow: false, finish: { rim: .3 }, draw: x => {
    x.lineWidth = w * .012; x.lineCap = 'round';
    x.beginPath(); x.ellipse(0, -w * .02, w * .5, w * .05, 0, 0, 7); x.fill();
    for (let i = 0; i < 46; i++) { const a = (R() - .5) * w * .95, l = w * (.05 + R() * .09), an = (R() - .5) * 1.6; x.beginPath(); x.moveTo(a, -w * .03); x.lineTo(a + Math.sin(an) * l, -w * .03 + Math.cos(an) * l); x.stroke(); }
  }, glowDraw: x => { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(0, 0, w * .5, w * .08, 0, 0, 7); x.fill(); }, glow, glowCol: '#ffb862' });
  const L = w * .55;
  const nino = mk(U, { w: L * 1.15, h: L * .5, z: .0006, col: '#e8dcc2', trans: .7, shadow: false, recv: false, finish: { rim: .4, under: .25 }, draw: x => {
    x.beginPath(); x.ellipse(-L * .08, 0, L * .4, L * .14, 0, 0, 7); x.fill();
    x.beginPath(); x.arc(L * .36, L * .03, L * .13, 0, 7); x.fill();
    cut(x, () => { x.lineWidth = L * .018; for (const k of [-.3, -.12, .06]) { x.beginPath(); x.moveTo(L * k, -L * .14); x.quadraticCurveTo(L * (k + .06), 0, L * (k + .02), L * .14); x.stroke(); } });
  }, glowDraw: x => { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(0, 0, L * .5, L * .18, 0, 0, 7); x.fill(); }, glow: .35, glowCol: '#ffe2b0' });
  nino.position.set(0, top + w * .05, .0006);
  g.add(box, strawM, nino);
  return { g, box, straw: strawM, nino, top: top + w * .05,
    set({ x = 0, y = 0, k = 1, nk = 1 }) { g.position.x = x; g.position.y = y; strawM.material.emissiveIntensity = glow * k; nino.material.emissiveIntensity = .35 * nk; } };
}
function mulberryLite(seed) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
