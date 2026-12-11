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

// —— Cántaros y figuras de túnica (de Elías en el Carmelo) + Gedeón (Jueces 7) ——
// Cántaro (side view): narrow neck, two handles, round belly. Units of its height, origin at the base centre.
export function jarDraw(x, s) {
  x.beginPath(); x.moveTo(-.15 * s, 0); x.bezierCurveTo(-.44 * s, .16 * s, -.46 * s, .56 * s, -.17 * s, .72 * s); x.lineTo(-.1 * s, .84 * s);
  x.lineTo(-.15 * s, .95 * s); x.lineTo(.15 * s, .95 * s); x.lineTo(.1 * s, .84 * s); x.lineTo(.17 * s, .72 * s);
  x.bezierCurveTo(.46 * s, .56 * s, .44 * s, .16 * s, .15 * s, 0); x.closePath(); x.fill();
  x.lineWidth = .05 * s; x.lineCap = 'round';
  for (const k of [-1, 1]) { x.beginPath(); x.moveTo(k * .1 * s, .87 * s); x.bezierCurveTo(k * .34 * s, .9 * s, k * .36 * s, .7 * s, k * .29 * s, .6 * s); x.stroke(); }
}
// A jar sheet; the mesh origin is the base centre (it tips over a pivot on its base)
export function jar(U, { h = .022, z = -.06, col = '#4a4c55', trans = .12, rim = .5, glow = 0, glowCol = '#ffe4a8', ppm = 6000 } = {}) {
  const W = h * 1.05, Hc = h * 1.06, ay = -Hc / 2 + h * .01;
  const draw = x => { x.translate(0, ay); jarDraw(x, h); };
  return mk(U, { w: W, h: Hc, ay, z, col, trans, ppm, finish: { rim, rimPx: 4, under: .3 }, draw,
    glowDraw: glow ? x => { x.fillStyle = '#fff'; x.strokeStyle = '#fff'; draw(x); } : undefined, glow, glowCol, glowRes: .3 });
}
// Robed figures in units of the standing height, origin at the feet. robe: standing, facing the viewer or in profile (both read the same);
// arms: the two raised forearms of a praying figure (drawn on their own sheet behind the bodies, so they can rise from behind the shoulders);
// bow: kneeling with the forehead to the ground, facing +x (1 Reyes 18:39).
export const FIG = {
  robe(x, v = 0) {
    x.beginPath(); x.moveTo(-.2 - v * .02, 0); x.bezierCurveTo(-.19, .28, -.17, .55, -.14, .7); x.quadraticCurveTo(-.12, .79, -.04, .8); x.lineTo(.04, .8);
    x.quadraticCurveTo(.12, .79, .14, .7); x.bezierCurveTo(.17, .55, .19, .28, .2 + v * .02, 0); x.closePath(); x.fill();
    x.beginPath(); x.ellipse(0, .885, .075, .088, 0, 0, 7); x.fill(); x.fillRect(-.035, .76, .07, .08);
  },
  arms(x) {
    x.lineCap = 'round'; x.lineWidth = .065;
    for (const k of [-1, 1]) { x.beginPath(); x.moveTo(k * .1, .7); x.quadraticCurveTo(k * .19, .86, k * .2, 1.06); x.stroke(); x.beginPath(); x.ellipse(k * .205, 1.1, .035, .05, 0, 0, 7); x.fill(); }
  },
  kneelbow(x) {   // kneeling, torso bowed forward, head lowered but clear of the shoulders, forearms on the ground (facing +x)
    x.beginPath(); x.moveTo(-.3, 0); x.bezierCurveTo(-.33, .18, -.24, .42, -.06, .5); x.quadraticCurveTo(.07, .55, .13, .45); x.bezierCurveTo(.16, .3, .22, .12, .28, 0); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(.04, .5); x.lineTo(.16, .5); x.lineTo(.2, .42); x.lineTo(.08, .4); x.closePath(); x.fill();
    x.beginPath(); x.ellipse(.21, .5, .082, .088, -.5, 0, 7); x.fill();
    x.beginPath(); x.moveTo(.06, .4); x.quadraticCurveTo(.22, .22, .38, .03); x.lineTo(.44, 0); x.lineTo(.36, 0); x.quadraticCurveTo(.2, .2, .02, .34); x.closePath(); x.fill();
  },
  bow(x) {
    x.beginPath(); x.moveTo(-.34, 0); x.bezierCurveTo(-.36, .14, -.3, .3, -.16, .36); x.bezierCurveTo(-.02, .41, .14, .34, .22, .2);
    x.quadraticCurveTo(.26, .12, .3, .1); x.lineTo(.3, 0); x.closePath(); x.fill();
    x.beginPath(); x.ellipse(.33, .075, .075, .07, -.4, 0, 7); x.fill();
    x.beginPath(); x.moveTo(.16, .22); x.quadraticCurveTo(.3, .14, .44, .02); x.lineTo(.4, 0); x.quadraticCurveTo(.28, .1, .12, .18); x.closePath(); x.fill();
  },
};

// —— Gedeón (Jueces 7) ——
// Crouching (not kneeling) figure, facing +x, units of standing height, origin at the feet; no arms (they are separate, jointed sheets)
FIG.crouch = x => {
  x.beginPath(); x.moveTo(-.2, 0); x.bezierCurveTo(-.25, .12, -.22, .3, -.14, .42); x.quadraticCurveTo(-.09, .54, .01, .55); x.lineTo(.07, .54);
  x.quadraticCurveTo(.14, .5, .14, .42); x.lineTo(.25, .33); x.quadraticCurveTo(.28, .28, .25, .2); x.lineTo(.21, 0); x.closePath(); x.fill();
  x.beginPath(); x.ellipse(.07, .635, .08, .088, -.2, 0, 7); x.fill(); x.fillRect(.03, .52, .07, .08);
  x.beginPath(); x.moveTo(-.02, .7); x.quadraticCurveTo(-.08, .62, -.07, .5); x.lineTo(.04, .6); x.closePath(); x.fill();   // the hood falling behind
};
// Ram's horn (shofar), mouthpiece at the origin, bell toward +x and up; units of its length
export function hornDraw(x, L) {
  x.beginPath(); x.moveTo(0, -.025 * L); x.quadraticCurveTo(.5 * L, -.07 * L, .86 * L, -.13 * L); x.lineTo(1.0 * L, -.2 * L); x.lineTo(1.02 * L, .14 * L);
  x.lineTo(.88 * L, .08 * L); x.quadraticCurveTo(.5 * L, .05 * L, 0, .025 * L); x.closePath(); x.fill();
}
// A jar in two halves of paper split by a jagged crack; each half pivots on its outer base corner (so it can fall away to its side)
export function jarHalves(U, { h = .016, z = -.06, col = '#3a3640', trans = .12, ppm = 9000 } = {}) {
  const W = h * 1.05, Hc = h * 1.06, crack = [[.02, .97], [-.05, .8], [.06, .62], [-.04, .45], [.05, .28], [-.02, .12], [.03, -.02]];
  const half = s => {
    const ax = s * .3 * h, ay = -Hc / 2 + h * .01;
    return mk(U, { w: W, h: Hc, ax, ay, z, col, trans, ppm, finish: { rim: .55, rimPx: 4, under: .3 }, draw: x => {
      x.translate(0, ay); x.save(); x.beginPath();
      x.moveTo(s * .6 * h, -.05 * h); crack.slice().reverse().forEach(([a, b]) => x.lineTo(a * h, b * h)); x.lineTo(s * .6 * h, 1.05 * h); x.closePath(); x.clip();
      jarDraw(x, h); x.restore();
    } });
  };
  return { L: half(-1), R: half(1), h };
}
// Open hand (palm, four fingers and the thumb), wrist at the origin, fingers toward -y; s = hand length
export function handDraw(x, s, open = 1) {
  x.beginPath(); x.ellipse(0, -.35 * s, .22 * s, .3 * s, 0, 0, 7); x.fill();
  x.lineCap = 'round'; x.lineWidth = .1 * s;
  for (let i = 0; i < 4; i++) { const a = (-.25 + i * .17) * open, l = .45 * s; x.beginPath(); x.moveTo((i - 1.5) * .1 * s, -.55 * s); x.lineTo((i - 1.5) * .1 * s + Math.sin(a) * l, -.55 * s - Math.cos(a) * l * (.35 + .65 * open)); x.stroke(); }
  x.beginPath(); x.moveTo(.18 * s, -.3 * s); x.lineTo(.18 * s + .3 * s * open, -.42 * s); x.stroke();
}
