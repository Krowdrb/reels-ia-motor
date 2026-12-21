// Paper puppets: Clawd (a paper redraw of the pixel mascot, jointed), human silhouettes, the ship, the ark (side, front, section), dove, rain, the bow of light. Rotation only, like paper on a stick.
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
    // lookY: eyes up (+) / down (-); back: seen from behind (no eyes)
    set({ x = 0, y = 0, rot = 0, aL = 0, aR = 0, walk = 0, stride = 0, look = 0, lookY = 0, blink = 1, k = 1, s = 1, tuck = 0, back = false }) {
      g.position.x = x; g.position.y = y - tuck * 2 * u * s; g.rotation.z = rot; g.scale.setScalar(s);
      // a 2x2 nub looks the same turned 90°, so raising an arm lifts the nub up the side of the body (above the head when fully raised) with a small outward tilt
      const lift = a => Math.min(Math.max(a, 0) / 2.2, 1.15) * 4.6 * u;
      armL.position.y = 5 * u + lift(aL); armR.position.y = 5 * u + lift(aR);
      armL.rotation.z = -Math.min(aL, 2.4) * .3; armR.rotation.z = Math.min(aR, 2.4) * .3;
      legs.forEach((l, i) => { l.rotation.z = Math.sin(walk + i * Math.PI) * stride; });
      for (const [e, cx] of [[eyeL, -3.5], [eyeR, 3.5]]) { e.position.x = (cx + look * .9) * u; e.position.y = (7 + lookY * .8) * u; e.scale.y = Math.max(.12, blink); e.visible = !back; }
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

// —————————————————— The ark (Genesis 6:14-16): a long wooden box with a low roof, three decks, a window above, a door in the side ——————————————————
const ppmFor = (w, ppm) => ppm || Math.min(3200, 3400 / w);
// Side view. Origin at the middle of the keel line. L length, h hull height to the eaves, rh roof rise.
// built 0..1: planking up to built*h, bare ribs above (no roof). door [x as fraction of L, width / h, height / h]; win [x as fraction of L, length as fraction of L].
// scaffold 0..1: poles and planks in front (lanterns hang on it). Returns { g, hull, inner, door, scaf, levels, doorAt }
export function ark(U, { L = .5, h = .05, rh = h * .2, z = -.09, col = '#5e4f44', inner = '#f2cf98', built = 1, ppm, door = [.22, .3, .42], win = [-.05, .3], scaffold = 0, lanterns = 0, glow = 1.2, seed = 3, scafCol = '#0e0a08' } = {}) {
  const g = new THREE.Group(); g.position.z = z; const R = mulberry(seed);
  const pad = h * .06, Hc = h + rh + pad * 2, Wc = L + h * .3, P = ppmFor(Wc, ppm), sw = Math.max(h * .0045, 1.6 / P), strake = h / 12;
  const top = built >= 1 ? h : built * h, sill = h * .1;
  const dx = door[0] * L, dw = door[1] * h, dh = door[2] * h, wx = win[0] * L, wl = win[1] * L, wy0 = h - h * .13, wy1 = h - h * .04;
  const hull = mk(U, { w: Wc, h: Hc, y: Hc / 2 - pad, z: 0, col, trans: .12, ppm: P, finish: { rim: .55, rimPx: 4 }, draw: x => {
    x.translate(0, -(Hc / 2 - pad)); const r = h * .04;
    x.beginPath(); x.moveTo(-L / 2 + r, 0); x.lineTo(L / 2 - r, 0); x.quadraticCurveTo(L / 2, 0, L / 2, r); x.lineTo(L / 2, top); x.lineTo(-L / 2, top); x.lineTo(-L / 2, r); x.quadraticCurveTo(-L / 2, 0, -L / 2 + r, 0); x.fill();
    if (built < 1) {   // the work in progress: a few strakes running ahead, bare ribs, a top beam over part of the length
      for (let k = 0; k < 3; k++) x.fillRect(-L / 2, top + k * strake, L * (.75 - .22 * k + R() * .1), strake * .96);
      const n = Math.round(L / (h * .16)), rw = h * .022;
      for (let i = 0; i <= n; i++) { const xi = -L / 2 + i * L / n; x.fillRect(xi - rw / 2, top, rw, h - top + h * .01); }
      x.fillRect(-L / 2, h - h * .02, L * .55, h * .025);
    } else {
      x.fillStyle = '#7d7d7d'; const o = h * .08;   // the low roof
      x.beginPath(); x.moveTo(-L / 2 - o, h); x.lineTo(-L / 2 + rh * 2.4, h + rh); x.lineTo(L / 2 - rh * 2.4, h + rh); x.lineTo(L / 2 + o, h); x.closePath(); x.fill();
      x.fillStyle = PAPER;
    }
    x.fillStyle = '#6e6e6e'; for (const f of [1 / 3, 2 / 3]) if (f * h < top) x.fillRect(-L / 2, f * h - h * .012, L, h * .024);   // deck wales
    cut(x, () => {
      for (let j = 1; j * strake < top - strake * .3; j++) { x.fillRect(-L / 2, j * strake - sw / 2, L, sw); const off = (j % 3) * h * .31; for (let xj = -L / 2 + off + h * .2; xj < L / 2 - h * .1; xj += h * .93) x.fillRect(xj - sw / 2, (j - 1) * strake, sw, strake); }
      if (built >= 1) x.fillRect(wx - wl / 2, wy0, wl, wy1 - wy0);
      if (dh > 0 && sill + dh < top) x.fillRect(dx - dw / 2, sill, dw, dh);
      if (built >= 1) for (let xs = -L / 2 - h * .05; xs < L / 2 + h * .05; xs += h * .12) x.fillRect(xs, h + rh * .25, sw, rh * .6);   // roof boards
    });
    if (built >= 1) { x.fillStyle = PAPER; for (let xr = wx - wl / 2 + wl / 14; xr < wx + wl / 2 - wl / 30; xr += wl / 14) x.fillRect(xr - h * .006, wy0, h * .012, wy1 - wy0); }   // window mullions
  } });
  const hi = top * .97;   // the inner light only fills the planked part (never shows between bare ribs)
  const inner_ = mk(U, { w: L * .99, h: hi, y: hi / 2 + top * .015, z: -.0025, col: inner, trans: .3, shadow: false, recv: false, ppm: P * .5, finish: { rim: 0, under: 0 }, draw: x => x.fillRect(-L / 2, -hi / 2, L, hi),
    glowDraw: x => { x.translate(0, -hi / 2 - top * .015); x.fillStyle = '#1c1c1c'; x.fillRect(-L / 2, 0, L, top); x.fillStyle = '#fff'; if (built >= 1) x.fillRect(wx - wl / 2 - h * .02, wy0 - h * .02, wl + h * .04, wy1 - wy0 + h * .04); if (dh > 0) x.fillRect(dx - dw / 2 - h * .02, sill, dw + h * .04, dh + h * .02); }, glow, glowCol: '#ffc77a', glowRes: .25 });
  const doorM = dh > 0 ? mk(U, { w: dw, h: dh, ax: -dw / 2, x: dx, y: sill + dh / 2, z: .0012, col, trans: .1, ppm: P, finish: { rim: .55 }, draw: x => {
    x.fillRect(-dw / 2, -dh / 2, dw, dh); x.fillStyle = '#6a6a6a'; for (let k = 1; k < 5; k++) x.fillRect(-dw / 2 + k * dw / 5 - sw / 2, -dh / 2, sw, dh); x.fillRect(-dw / 2, dh * .25, dw, dh * .06); x.fillRect(-dw / 2, -dh * .3, dw, dh * .06);
  } }) : null;
  g.add(hull, inner_); if (doorM) g.add(doorM);
  const levels = [.3, .56, .82].map(f => f * h * Math.max(scaffold, .01) * 1.15);
  let scaf = null;
  if (scaffold > 0) {
    const sh = scaffold * h * 1.2, pt = h * .012;
    scaf = mk(U, { w: L + h * .3, h: sh + h * .05, y: (sh + h * .05) / 2 - h * .02, z: .008, col: scafCol, trans: .04, ppm: P, finish: { rim: .5, rimPx: 3 }, draw: x => {
      x.translate(0, -((sh + h * .05) / 2 - h * .02));
      const n = Math.round(L / (h * .42));
      for (let i = 0; i <= n; i++) { const xi = -L / 2 + i * L / n; x.fillRect(xi - pt / 2, 0, pt, sh); if (i < n) { x.save(); x.lineWidth = pt * .6; x.strokeStyle = PAPER; x.beginPath(); x.moveTo(xi, levels[0]); x.lineTo(xi + L / n, levels[1]); x.stroke(); x.restore(); } }
      for (const lv of levels) x.fillRect(-L / 2 - h * .05, lv - pt * .8, L + h * .1, pt * 1.6);
      for (let k = 0; k < lanterns; k++) { const xi = -L / 2 + (k + .5) * L / lanterns, lv = levels[k % 3]; x.fillRect(xi - pt * .15, lv - h * .05, pt * .3, h * .05); x.fillRect(xi - h * .013, lv - h * .085, h * .026, h * .036); }
    }, glowDraw: lanterns ? x => { x.translate(0, -((sh + h * .05) / 2 - h * .02)); x.fillStyle = '#fff'; for (let k = 0; k < lanterns; k++) { const xi = -L / 2 + (k + .5) * L / lanterns, lv = levels[k % 3]; x.beginPath(); x.arc(xi, lv - h * .067, h * .02, 0, 7); x.fill(); } } : undefined, glow: 3, glowCol: '#ffb862', glowRes: .4 });
    g.add(scaf);
  }
  return { g, hull, inner: inner_, door: doorM, scaf, levels, doorAt: { x: dx, y: sill, w: dw, h: dh }, win: { x: wx, y: wy0, l: wl } };
}

// Front (end) view: 50 by 30 cubits, a low gable, the window high under it. Origin at the middle of the keel line. Returns { g, face, inner, winY }
export function arkFront(U, { w = .1, h = .06, rh = h * .22, z = -.09, col = '#5e4f44', inner = '#f2cf98', ppm, glow = 1.6, winW = .26 } = {}) {
  const g = new THREE.Group(); g.position.z = z;
  const pad = h * .06, Hc = h + rh + pad * 2, Wc = w * 1.25, P = ppmFor(Wc, ppm || 4200), sw = Math.max(h * .006, 1.6 / P), strake = h / 12, o = w * .07;
  const wy0 = h - h * .2, wy1 = h - h * .06, ww = w * winW;
  const face = mk(U, { w: Wc, h: Hc, y: Hc / 2 - pad, z: 0, col, trans: .12, ppm: P, finish: { rim: .6, rimPx: 4 }, draw: x => {
    x.translate(0, -(Hc / 2 - pad)); const r = h * .05;
    x.beginPath(); x.moveTo(-w / 2 + r, 0); x.lineTo(w / 2 - r, 0); x.quadraticCurveTo(w / 2, 0, w / 2, r); x.lineTo(w / 2, h); x.lineTo(-w / 2, h); x.lineTo(-w / 2, r); x.quadraticCurveTo(-w / 2, 0, -w / 2 + r, 0); x.fill();
    x.fillStyle = '#7d7d7d'; x.beginPath(); x.moveTo(-w / 2 - o, h - h * .01); x.lineTo(0, h + rh); x.lineTo(w / 2 + o, h - h * .01); x.closePath(); x.fill();
    x.fillStyle = '#6a6a6a'; for (const f of [1 / 3, 2 / 3]) x.fillRect(-w / 2, f * h - h * .014, w, h * .028); x.fillRect(-w / 2, 0, h * .04, h); x.fillRect(w / 2 - h * .04, 0, h * .04, h);
    cut(x, () => {
      for (let j = 1; j * strake < h - strake * .3; j++) { x.fillRect(-w / 2, j * strake - sw / 2, w, sw); const off = (j % 2) * w * .22; for (let xj = -w / 2 + off + w * .15; xj < w / 2 - w * .05; xj += w * .45) x.fillRect(xj - sw / 2, (j - 1) * strake, sw, strake); }
      x.fillRect(-ww / 2, wy0, ww, wy1 - wy0);
    });
    x.fillStyle = PAPER; for (const f of [-1 / 6, 1 / 6]) x.fillRect(f * ww - h * .007, wy0, h * .014, wy1 - wy0);
  } });
  const inn = mk(U, { w: w * .98, h: h * .96, y: h * .5, z: -.003, col: inner, trans: .3, shadow: false, recv: false, ppm: P * .4, finish: { rim: 0, under: 0 }, draw: x => x.fillRect(-w / 2, -h / 2, w, h),
    glowDraw: x => { x.fillStyle = '#1a1a1a'; x.fillRect(-w / 2, -h / 2, w, h); x.fillStyle = '#fff'; x.fillRect(-ww / 2 - h * .02, wy0 - h / 2 - h * .02, ww + h * .04, wy1 - wy0 + h * .04); }, glow, glowCol: '#ffc77a', glowRes: .3 });
  g.add(face, inn);
  return { g, face, inner: inn, winY: [wy0, wy1], winW: ww };
}

// Cut-away: the ark as a lamp, three decks seen in section, each lit by its own sheet. The right end is the stern wall. Origin at the middle of the keel line.
// Returns { g, frame, floors[3], winGlow, doorGlow, floorY[3], fh, win:{x,y,w,h} }
export function arkSection(U, { W = .36, h = .13, rh = .035, z = -.09, col = '#241b14', ppm } = {}) {
  const g = new THREE.Group(); g.position.z = z;
  const dt = h * .055, fh = (h - 4 * dt) / 3, wallT = h * .06, P = ppmFor(W, ppm || 3600), pad = h * .05, Hc = h + rh + pad * 2;
  const floorY = [0, 1, 2].map(i => dt + i * (fh + dt));
  const win = { x: W / 2 - rh * 2.6, y: h + rh * .18, w: rh * 1.15, h: rh * .62 };
  const frame = mk(U, { w: W + h * .2, h: Hc, y: Hc / 2 - pad, z: 0, col, trans: .1, ppm: P, finish: { rim: .6, rimPx: 4 }, draw: x => {
    x.translate(0, -(Hc / 2 - pad));
    x.fillRect(-W / 2 - h * .1, 0, W + h * .1, h);
    x.beginPath(); x.moveTo(-W / 2 - h * .1, h); x.lineTo(-W / 2 - h * .1, h + rh); x.lineTo(W / 2 - rh * 1.4, h + rh); x.lineTo(W / 2 + h * .06, h); x.closePath(); x.fill();
    cut(x, () => { for (const y0 of floorY) x.fillRect(-W / 2 - h * .2, y0, W + h * .2 - wallT, fh); x.fillRect(win.x - win.w / 2, win.y, win.w, win.h); });
    x.fillStyle = PAPER; const n = 6;
    for (const y0 of floorY) for (let i = 1; i < n; i++) { const xi = -W / 2 + i * W / n; x.fillRect(xi - h * .009, y0, h * .018, fh); x.fillRect(xi - h * .04, y0 + fh - h * .02, h * .08, h * .012); }   // posts and brackets between the rooms
  } });
  const floors = floorY.map((y0, i) => mk(U, { w: W, h: fh + dt, x: 0, y: y0 + fh / 2, z: -.004, col: '#e7cf9e', trans: .9, shadow: false, recv: true, ppm: P * .5, finish: { rim: 0, under: .3 },
    draw: x => { x.fillRect(-W / 2, -fh / 2 - dt / 2, W, fh + dt); x.fillStyle = '#7a7a7a'; for (let k = 0; k < 14; k++) x.fillRect(-W / 2 + k * W / 14, -fh / 2, h * .004, fh); x.fillRect(-W / 2, -fh * .1, W, h * .004); },
    glowDraw: x => { const gr = x.createLinearGradient(0, fh / 2, 0, -fh / 2); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#8a8a8a'); x.fillStyle = gr; x.fillRect(-W / 2, -fh / 2 - dt / 2, W, fh + dt); }, glow: 1.3, glowCol: '#ffd08a', glowRes: .3 }));
  const winGlow = mk(U, { w: win.w * 1.3, h: win.h * 1.3, x: win.x, y: win.y + win.h / 2, z: -.006, col: '#f4dcae', trans: .9, shadow: false, recv: false, finish: { rim: 0, under: 0 }, draw: x => x.fillRect(-win.w * .65, -win.h * .65, win.w * 1.3, win.h * 1.3),
    glowDraw: x => { x.fillStyle = '#fff'; x.fillRect(-win.w * .65, -win.h * .65, win.w * 1.3, win.h * 1.3); }, glow: 2.2, glowCol: '#ffe0a0', glowRes: .3 });
  const dW = fh * .5, dH = fh * .8, dX = W / 2 - wallT - dW * .9;
  const doorGlow = mk(U, { w: dW, h: dH, x: dX, y: floorY[0] + dH / 2, z: -.0035, col: '#fff0cc', trans: .9, shadow: false, recv: false, finish: { rim: .3, under: .2 }, draw: x => x.fillRect(-dW / 2, -dH / 2, dW, dH),
    glowDraw: x => { x.fillStyle = '#fff'; x.fillRect(-dW / 2, -dH / 2, dW, dH); }, glow: 2.6, glowCol: '#ffe2a8', glowRes: .3 });
  g.add(frame, ...floors, winGlow, doorGlow);
  return { g, frame, floors, winGlow, doorGlow, floorY, fh, win };
}

// Ladder: origin at the foot, centred
export function ladder(U, { h = .1, w = .012, z = -.08, col = '#120d09' } = {}) {
  return mk(U, { w: w * 1.4, h: h * 1.02, y: h / 2, z, col, trans: .05, ppm: 3600, finish: { rim: .5, rimPx: 3 }, draw: x => {
    const t = w * .12; x.fillRect(-w / 2 - t / 2, -h / 2, t, h); x.fillRect(w / 2 - t / 2, -h / 2, t, h);
    for (let y = -h / 2 + w * .6; y < h / 2 - w * .2; y += w * .75) x.fillRect(-w / 2, y - t * .4, w, t * .8);
  } });
}

// Lantern on a stand: origin at the foot; glows warm
export function lantern(U, { h = .02, z = -.06, k = 2.6 } = {}) {
  return mk(U, { w: h * .7, h: h * 1.05, y: h / 2, z, col: '#120c08', trans: .05, shadow: false, ppm: 6000, finish: { rim: .4 }, draw: x => {
    x.fillRect(-h * .02, -h / 2, h * .04, h * .6); x.fillRect(-h * .14, h * .08, h * .28, h * .3); x.beginPath(); x.moveTo(-h * .16, h * .38); x.lineTo(0, h * .5); x.lineTo(h * .16, h * .38); x.fill();
  }, glowDraw: x => { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(0, h * .23, h * .1, h * .13, 0, 0, 7); x.fill(); }, glow: k, glowCol: '#ffb862', glowRes: .5 });
}

// Dove, side view facing -x (dir 1) or +x (dir -1): body + two wings that rotate at the shoulder + an olive leaf in the beak. Origin at the body centre.
export function dove(U, { s = .02, z = -.07, col = '#f1eadc', leaf = '#9a9f68', dir = 1 } = {}) {
  const g = new THREE.Group(); g.position.z = z; const d = -dir;
  const P = 9000;
  const body = mk(U, { w: s * 1.8, h: s * .8, z: 0, col, trans: .75, shadow: false, recv: false, ppm: P, finish: { rim: .5, rimPx: 3 }, draw: x => {
    x.scale(d, 1); x.beginPath(); x.ellipse(0, 0, s * .42, s * .17, -.08, 0, 7); x.fill();
    x.beginPath(); x.arc(s * .42, s * .1, s * .12, 0, 7); x.fill();
    x.beginPath(); x.moveTo(s * .52, s * .13); x.lineTo(s * .64, s * .08); x.lineTo(s * .52, s * .06); x.fill();
    x.beginPath(); x.moveTo(-s * .3, s * .02); x.lineTo(-s * .78, s * .14); x.lineTo(-s * .8, -s * .06); x.lineTo(-s * .3, -s * .1); x.closePath(); x.fill();
  } });
  const leafM = mk(U, { w: s * .4, h: s * .3, x: d * s * .7, y: s * .05, z: .0004, col: leaf, trans: .6, shadow: false, recv: false, ppm: P, finish: { rim: .3 }, draw: x => {
    x.scale(d, 1); x.beginPath(); x.ellipse(s * .05, -s * .02, s * .13, s * .045, -.5, 0, 7); x.fill(); x.fillRect(-s * .1, s * .03, s * .08, s * .012);
  } });
  const wing = (dz, c) => mk(U, { w: s * 1.4, h: s * 1.4, ax: 0, ay: 0, x: d * s * .02, y: s * .06, z: dz, col: c, trans: .8, shadow: false, recv: false, ppm: P, finish: { rim: .5, rimPx: 3 }, draw: x => {
    x.scale(d, 1); x.beginPath(); x.moveTo(s * .12, 0); x.quadraticCurveTo(s * .05, s * .4, -s * .25, s * .62); x.lineTo(-s * .38, s * .55); x.lineTo(-s * .42, s * .42); x.lineTo(-s * .45, s * .3); x.quadraticCurveTo(-s * .3, s * .1, -s * .2, -s * .02); x.closePath(); x.fill();
  } });
  const wNear = wing(.0006, col), wFar = wing(-.0006, '#bdb3a2');
  g.add(wFar, body, leafM, wNear);
  return { g, set({ x = 0, y = 0, flap = 0, rot = 0 }) { g.position.x = x; g.position.y = y; g.rotation.z = rot; wNear.rotation.z = d * flap; wFar.rotation.z = d * flap * .8 - d * .2; } };
}

// Rain: thin paper strips on one sheet two tiles tall; move it with set(t) and it recycles seamlessly. w×h is the area to cover.
export function rain(U, { w = .3, h = .3, z = -.05, n = 160, len = .02, lw = .0004, col = '#aebfdc', slant = .25, seed = 4, speed = .6, x = 0, y = 0 } = {}) {
  const m = mk(U, { w: w * 1.2, h: h * 2, z, col, trans: 0, shadow: false, recv: false, ppm: Math.min(1600, 3000 / h), finish: { rim: 0, under: 0, grain: false }, draw: c => {
    const G = mulberry(seed); c.lineWidth = lw; c.lineCap = 'round';
    for (let i = 0; i < n; i++) { const a = (G() - .5) * w * 1.2, b = G() * h, l = len * (.6 + G() * .8); for (const bb of [b, b - h]) { c.beginPath(); c.moveTo(a, bb); c.lineTo(a - l * slant, bb - l); c.stroke(); } }
  } });
  m.position.set(x, y + h / 2, z);
  m.userData.set = t => { m.position.y = y + h / 2 - ((t * speed) % h); m.position.x = x + ((t * speed * slant) % (w * .1)) * 0; };
  return m;
}

// The bow in the clouds (9:13): seven translucent bands, upper half-annuli centred at (cx, cy). set(i, k) grows band i from its left foot (k 0..1).
export function bowBands(U, { R = .09, cx = 0, cy = 0, z = -.13, bw = .0042, gap = .0006, glow = 1.1, cols = ['#f6c48e', '#f8d68f', '#f9e6a6', '#f7eccb', '#f3d0c4', '#e4c6d8', '#d4c8e2'] } = {}) {
  const bands = cols.map((c, i) => {
    const ro = R - i * (bw + gap), ri = ro - bw, P = Math.min(4000, 3000 / ro);
    const m = mk(U, { w: ro * 2.04, h: ro * 1.02, x: cx, y: cy + ro * .5, z: z + i * .0003, col: c, trans: .95, shadow: false, recv: false, ppm: P, finish: { rim: .25, under: .1 }, draw: x => {
      x.translate(0, -ro * .5); x.beginPath(); x.arc(0, 0, ro, 0, Math.PI); x.arc(0, 0, ri, Math.PI, 0, true); x.closePath(); x.fill();
    }, glowDraw: x => { x.translate(0, -ro * .5); x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, ro, 0, Math.PI); x.arc(0, 0, ri, Math.PI, 0, true); x.closePath(); x.fill(); }, glow, glowCol: c, glowRes: .3 });
    m.userData.r = (ro + ri) / 2; m.visible = false; return m;
  });
  return { bands, set(i, k) { const m = bands[i], r = m.userData.r; m.visible = k > .001; m.material.userData.u.uClip.value.set(cx - r, cy, k * 2.15 * r, 0); } };
}

// Mountain line: base + gaussian peaks + a little roughness; fills below
export function ridgeFill(x, { x0, x1, base, peaks, rough = .002, ph = 0 }) {
  x.beginPath(); x.moveTo(x0, -2);
  for (let u = x0; u <= x1 + .001; u += .001) { let y = base; for (const [px, ph_, pw] of peaks) y += ph_ * Math.exp(-(((u - px) / pw) ** 2)); y += rough * (Math.sin(u * 160 + ph) + .5 * Math.sin(u * 410 + ph * 2)); x.lineTo(u, y); }
  x.lineTo(x1, -2); x.closePath(); x.fill();
}

// —————————————————— Las medidas (Génesis 6, 1 Reyes 6, Deuteronomio 3, Daniel 3, Éxodo 25) ——————————————————
const grey = v => { const h = Math.round(v).toString(16).padStart(2, '0'); return '#' + h + h + h; };
// A stretch of the ark's side wall. Origin at its bottom-left corner. strake = plank height
export function hullWall(U, { w = 1, h = .7, z = -.1, col = '#4a4250', strake = .022, ppm = 2600, trans = .16, seed = 5, roof = true, seam = 1, shadow = true } = {}) {
  const rh = roof ? h * .06 : 0, H = h + rh, R = mulberry(seed), lw = Math.max(.0006 * seam, 1.4 / ppm);
  const m = mk(U, { w, h: H, ax: -w / 2, ay: -H / 2, col, trans, ppm, shadow, finish: { rim: .6, rimPx: 4 }, draw: x => {
    x.translate(-w / 2, -H / 2);
    for (let j = 0; j * strake < h; j++) {
      let px = -R() * strake * 9;
      while (px < w) { const pl = strake * (8 + R() * 5); x.fillStyle = grey(126 + R() * 40); x.fillRect(px, j * strake, pl, strake * 1.02); x.fillStyle = grey(66); x.fillRect(px, j * strake, lw, strake); for (const q of [.12, pl / strake - .12]) for (const v of [.3, .7]) { x.beginPath(); x.arc(px + q * strake, (j + v) * strake, strake * .035, 0, 7); x.fill(); } px += pl; }
      x.fillStyle = grey(58); x.fillRect(0, j * strake, w, lw * 1.3); x.fillStyle = grey(178); x.fillRect(0, (j + 1) * strake - lw * 1.6, w, lw * .8);
    }
    for (const f of [1 / 3, 2 / 3]) { x.fillStyle = grey(176); x.fillRect(0, f * h, w, strake * .7); x.fillStyle = grey(52); x.fillRect(0, f * h - lw * 2, w, lw * 2); }
    x.fillStyle = grey(110); x.fillRect(0, 0, strake * .5, h);
    if (roof) { x.fillStyle = grey(120); x.fillRect(0, h, w, rh); x.fillStyle = grey(190); x.fillRect(0, h, w, rh * .18); }
  } });
  m.position.z = z; return m;
}
// Horizontal floor sheet (seen from above); slab > 0 draws paving
export function floorPlane(U, { w = 2, len = 3, x = 0, y = 0, z = -1, col = '#1a2036', trans = .05, ppm = 700, slab = 0, seed = 2 } = {}) {
  const R = mulberry(seed);
  const m = mk(U, { w, h: len, col, trans, ppm, shadow: false, finish: { rim: 0, under: 0 }, draw: c => {
    c.fillRect(-w / 2, -len / 2, w, len);
    if (slab) for (let a = -w / 2, i = 0; a < w / 2; a += slab, i++) for (let b = -len / 2 - (i % 2) * slab * .5; b < len / 2; b += slab) { c.fillStyle = grey(128 + R() * 36); c.fillRect(a, b, slab * .97, slab * .97); c.fillStyle = grey(70); c.fillRect(a + slab * .97, b, slab * .03, slab); c.fillRect(a, b + slab * .97, slab, slab * .03); }
  } });
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); return m;
}
// Solomon's house, front (20 by 30 cubits): origin at the middle of the base. The doorway is a hole; the light sheet stands behind it.
export function templeFront(U, { w = .324, h = .486, z = -.7, col = '#a79a86', ppm = 2400, glow = 1.5 } = {}) {
  const g = new THREE.Group(); g.position.z = z; const R = mulberry(8), W = w * 1.3, st = h * .05;
  const face = mk(U, { w: W, h: h * 1.04, y: h * .5, z: 0, col, trans: .22, ppm, finish: { rim: .7, rimPx: 4 }, draw: x => {
    x.translate(0, -h * .5);
    for (let i = 0; i < 4; i++) { x.fillStyle = grey(150 - i * 8); const e = .62 - i * .03; x.fillRect(-w * e, i * st / 4, w * 2 * e, st / 4); x.fillStyle = grey(200); x.fillRect(-w * e, (i + 1) * st / 4 - .0012, w * 2 * e, .0012); }
    const rows = 26, rhh = (h * .95 - st) / rows;
    for (let j = 0; j < rows; j++) { let px = -w / 2 - (j % 2) * w * .05; while (px < w / 2) { const a = Math.max(px, -w / 2), b = Math.min(px + w * .1, w / 2); x.fillStyle = grey(138 + R() * 26); x.fillRect(a, st + j * rhh, b - a - .0009, rhh - .0009); px += w * .1; } }
    x.fillStyle = grey(184); x.fillRect(-w * .54, h * .93, w * 1.08, h * .03); x.fillRect(-w * .52, h * .96, w * 1.04, h * .018); x.fillRect(-w * .5, h * .74, w, h * .012);
    x.fillStyle = grey(120); x.fillRect(-w * .31, st, w * .62, h * .66);           // the porch recess
    x.fillStyle = grey(190); x.fillRect(-w * .33, st, w * .02, h * .68); x.fillRect(w * .31, st, w * .02, h * .68); x.fillRect(-w * .33, st + h * .66, w * .66, h * .02);
    cut(x, () => { x.fillRect(-w * .135, st, w * .27, h * .5); for (let i = -4; i <= 4; i++) x.fillRect(i * w * .1 - w * .012, h * .8, w * .024, h * .09); });
  } });
  const inn = mk(U, { w: w, h: h * .95, y: h * .5, z: -.01, col: '#f1cf86', trans: .5, shadow: false, recv: false, ppm: 900, finish: { rim: 0, under: 0 }, draw: x => x.fillRect(-w / 2, -h * .47, w, h * .94),
    glowDraw: x => { const q = x.createLinearGradient(0, h * .1, 0, -h * .45); q.addColorStop(0, '#8a8a8a'); q.addColorStop(1, '#ffffff'); x.fillStyle = q; x.fillRect(-w / 2, -h * .47, w, h * .94); }, glow, glowCol: '#ffc866', glowRes: .4 });
  // Jachin and Boaz: 18 cubits plus a 5-cubit capital (7:15-16)
  const ph = h * 18 / 30, pw = w * .075;
  const pil = [-1, 1].map(s => mk(U, { w: pw * 2, h: ph * 1.32, x: s * w * .235, y: st + ph * .64, z: .03, col: '#7d6a40', trans: .1, ppm: 3000, finish: { rim: .8, rimPx: 4 }, draw: x => {
    x.translate(0, -ph * .64); x.fillRect(-pw * .75, 0, pw * 1.5, ph * .03); x.fillStyle = grey(140); x.fillRect(-pw / 2, 0, pw, ph); x.fillStyle = grey(196); x.fillRect(-pw * .3, 0, pw * .14, ph); x.fillStyle = grey(92); x.fillRect(pw * .22, 0, pw * .28, ph);
    x.fillStyle = PAPER; x.beginPath(); x.moveTo(-pw * .5, ph); x.bezierCurveTo(-pw * .95, ph * 1.05, -pw * .9, ph * 1.2, -pw * .8, ph * 1.25); x.lineTo(pw * .8, ph * 1.25); x.bezierCurveTo(pw * .9, ph * 1.2, pw * .95, ph * 1.05, pw * .5, ph); x.closePath(); x.fill();
    x.fillStyle = grey(84); for (const v of [1.04, 1.12]) for (let i = -3; i <= 3; i++) { x.beginPath(); x.arc(i * pw * .2, ph * v, pw * .06, 0, 7); x.fill(); } } }));
  g.add(face, inn, ...pil); return { g, face, inn, pil, step: st };
}
// Side silhouettes at one scale (m = metres of paper per real metre): the house (60 cubits, 27 m) and the ark (300 cubits, 135 m) in five equal stretches
export function templeSide(U, { m = .0011, z = -.1, col = '#cdb98e', glow = 1 } = {}) {
  const L = 27 * m, h = 13.5 * m;
  const f = x => { x.fillRect(-L / 2, 0, L, h); };
  return mk(U, { w: L * 1.12, h: h * 1.1, ay: -h * .5, z, col, trans: .5, ppm: 12000, finish: { rim: .8, rimPx: 3 }, draw: x => {
    x.translate(0, -h * .5); x.fillStyle = grey(150); f(x); x.fillStyle = grey(190); x.fillRect(-L / 2 - L * .015, h * .93, L * 1.03, h * .07); x.fillStyle = grey(110); x.fillRect(-L / 2, 0, L * .02, h * .93); x.fillRect(-L / 2, h * .3, L, h * .012); x.fillRect(-L / 2, h * .6, L, h * .012);
    x.fillStyle = grey(60); for (let i = 1; i < 10; i++) x.fillRect(-L / 2 + i * L / 10 - L * .006, h * .68, L * .012, h * .14);
  }, glowDraw: x => { x.translate(0, -h * .5); x.fillStyle = '#5a5a5a'; f(x); x.fillStyle = '#fff'; for (let i = 1; i < 10; i++) x.fillRect(-L / 2 + i * L / 10 - L * .01, h * .66, L * .02, h * .18); }, glow, glowCol: '#ffd284', glowRes: .5 });
}
export function arkFive(U, { m = .0011, z = -.12, col = '#2c3154' } = {}) {   // origin at the bottom-left corner
  const g = new THREE.Group(), L = 135 * m, h = 13.5 * m, s = L / 5; g.position.z = z;
  const parts = [0, 1, 2, 3, 4].map(i => mk(U, { w: s * 1.01, h: h * 1.16, x: (i + .5) * s, y: h * .55, z: 0, col, trans: .3, ppm: 10000, shadow: false, recv: false, finish: { rim: .7, rimPx: 3 }, draw: x => {
    x.translate(0, -h * .55); x.fillRect(-s * .505, 0, s * 1.01, h); x.fillStyle = grey(120);
    x.beginPath(); x.moveTo(-s / 2 - (i ? 0 : 0), h); x.lineTo(-s / 2 + (i ? 0 : h * .25), h * 1.1); x.lineTo(s / 2 - (i < 4 ? 0 : h * .25), h * 1.1); x.lineTo(s / 2, h); x.closePath(); x.fill();
    x.fillStyle = grey(74); for (let j = 1; j < 8; j++) x.fillRect(-s / 2, j * h / 8, s, h * .012); x.fillStyle = grey(190); for (const f of [1 / 3, 2 / 3]) x.fillRect(-s / 2, f * h, s, h * .03); if (i) { x.fillStyle = grey(70); x.fillRect(-s / 2 - s * .005, 0, s * .012, h); }
  }, glowDraw: x => { x.translate(0, -h * .55); x.fillStyle = '#8a8a8a'; x.fillRect(-s / 2, 0, s, h * 1.1); x.fillStyle = '#fff'; for (let k = 0; k < 4; k++) x.fillRect(-s / 2 + (k + .5) * s / 4 - s * .06, h * .76, s * .12, h * .12); }, glow: 0, glowCol: '#ffc46a', glowRes: .5 }));
  g.add(...parts); return { g, parts, L, h, s };
}
// Og's iron bed (9 by 4 cubits), a real box of paper: origin on the floor at its centre; the long axis is local x, the headboard at +x. m = paper metres per real metre
export function ironBed(U, { m = .036, col = '#59606e', cloth = '#3b2430' } = {}) {
  const g = new THREE.Group(), L = 4.05 * m, W = 1.8 * m, dk = .82 * m, hb = 2.1 * m, fb = 1.35 * m, P = 9000, t = .11 * m, fin = { rim: .85, rimPx: 4, under: .45, rimCol: 'rgba(214,228,255,.85)' };
  const rivets = (x, a, b, y, n, r) => { x.fillStyle = grey(206); for (let i = 0; i < n; i++) { x.beginPath(); x.arc(a + (b - a) * (i + .5) / n, y, r, 0, 7); x.fill(); } x.fillStyle = PAPER; };
  const side = z => { const s = mk(U, { w: L + t * 2, h: dk * 1.2, y: dk * .55, z, col, trans: .06, ppm: P, finish: fin, draw: x => {
    x.translate(0, -dk * .55); x.fillRect(-L / 2, dk * .66, L, dk * .34); x.fillRect(-L / 2, dk * .2, L, dk * .07);
    for (let i = 0; i <= 4; i++) x.fillRect(-L / 2 + i * (L - t) / 4, 0, t, dk);
    x.lineWidth = t * .4; for (let i = 0; i < 4; i++) { const a = -L / 2 + i * (L - t) / 4 + t, b = a + (L - t) / 4 - t; x.beginPath(); x.moveTo(a, dk * .27); x.lineTo(b, dk * .66); x.moveTo(b, dk * .27); x.lineTo(a, dk * .66); x.stroke(); }
    x.fillStyle = grey(96); x.fillRect(-L / 2, dk * .8, L, dk * .03); rivets(x, -L / 2, L / 2, dk * .9, 26, .012 * m);
  } }); return s; };
  const end = (x0, H, ry, dz) => { const e = mk(U, { w: W + t * 2, h: H * 1.12, y: H * .55, x: 0, z: 0, col, trans: .06, ppm: P, finish: fin, draw: x => {
    x.translate(0, -H * .55); for (const s of [-1, 1]) { x.fillRect(s * W / 2 - t * .7, 0, t * 1.4, H); x.beginPath(); x.arc(s * W / 2, H + t * .4, t * .85, 0, 7); x.fill(); }
    x.fillRect(-W / 2, H * .9, W, t); x.fillRect(-W / 2, dk * .66, W, dk * .34); x.fillRect(-W / 2, dk * .2, W, dk * .07);
    for (let i = 1; i < 8; i++) x.fillRect(-W / 2 + i * W / 8 - t * .22, dk, t * .44, H * .9 - dk);
    x.fillRect(-W / 2, dk + (H * .9 - dk) * .5, W, t * .6); rivets(x, -W / 2, W / 2, dk * .84, 11, .012 * m);
  } }); e.position.x = x0; e.rotation.y = ry; return e; };
  const front = side(W / 2), back = side(-W / 2);
  const deck = mk(U, { w: L, h: W, col: cloth, trans: .1, ppm: 7000, finish: { rim: 0, under: 0 }, draw: x => {   // the empty bedding
    x.fillStyle = grey(140); x.fillRect(-L / 2, -W / 2, L, W); x.fillStyle = grey(170); x.fillRect(-L / 2, -W / 2, L * .7, W);
    x.fillStyle = grey(118); for (let i = 0; i < 9; i++) x.fillRect(-L / 2 + L * .03 + i * L * .075, -W / 2, L * .008, W); x.fillStyle = grey(200); x.fillRect(L * .2, -W / 2, L * .02, W);
  } }); deck.rotation.x = -Math.PI / 2; deck.position.y = dk * 1.02;
  const pil = mk(U, { w: W * .8, h: .3 * m, y: dk + .15 * m, col: '#7c6f72', trans: .15, ppm: P, finish: { rim: .6 }, draw: x => { x.beginPath(); x.roundRect(-W * .36, -.13 * m, W * .72, .26 * m, .1 * m); x.fill(); } }); pil.position.x = L / 2 - .42 * m; pil.rotation.y = -Math.PI / 2;
  // an end seen from the foot side (-x) needs its front face toward -x
  const foot = end(-L / 2, fb, -Math.PI / 2), head = end(L / 2, hb, -Math.PI / 2);
  g.add(back, head, deck, pil, front, foot); return { g, L, W, dk, hb, front, foot, head, deck, metal: [front, back, foot, head] };
}
// The image on the plain of Dura: 60 by 6 cubits, pedestal included. Sober, frontal, hands folded. Origin at the base centre. H = total height
export function goldImage(U, { H = .972, z = -1.6, col = '#b59443', ppm = 2600, glow = 0 } = {}) {
  const w = H * .1, b = H * .38, f = H - b, bands = 9;
  const body = x => {
    x.translate(0, b); x.scale(f, f);   // the figure in units of its own height; |x| <= .08
    x.beginPath(); x.moveTo(-.062, .0); x.lineTo(-.05, .5); x.lineTo(-.075, .62); x.quadraticCurveTo(-.08, .79, -.055, .815); x.lineTo(-.02, .835); x.lineTo(.02, .835); x.lineTo(.055, .815); x.quadraticCurveTo(.08, .79, .075, .62); x.lineTo(.05, .5); x.lineTo(.062, 0); x.closePath(); x.fill();
    x.beginPath(); x.ellipse(0, .89, .036, .05, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(-.04, .905); x.lineTo(-.03, .985); x.quadraticCurveTo(0, 1.005, .03, .985); x.lineTo(.04, .905); x.closePath(); x.fill();
  };
  const m = mk(U, { w: w * 1.3, h: H * 1.02, ay: -H / 2, z, col, trans: .12, ppm, finish: { rim: .9, rimPx: 4, under: .4, rimCol: 'rgba(255,244,205,.9)' }, draw: x => {
    x.translate(0, -H / 2);
    x.fillStyle = grey(150); x.fillRect(-w * .5, 0, w, b * .12); x.fillStyle = grey(138); x.fillRect(-w * .46, b * .12, w * .92, b * .8); x.fillStyle = grey(176); x.fillRect(-w * .5, b * .92, w, b * .08);
    x.fillStyle = grey(98); for (const v of [.3, .5, .7]) x.fillRect(-w * .46, b * v, w * .92, H * .0018); x.fillRect(-w * .36, b * .2, H * .0018, b * .66); x.fillRect(w * .36, b * .2, H * .0018, b * .66);
    x.fillStyle = PAPER; x.save(); body(x);
    x.fillStyle = grey(112); x.beginPath(); x.moveTo(.012, 0); x.lineTo(.012, .5); x.lineTo(.05, .5); x.lineTo(.062, 0); x.closePath(); x.fill();          // the shaded side of the robe
    x.strokeStyle = grey(96); x.lineWidth = .004; for (const a of [-.036, -.018, 0]) { x.beginPath(); x.moveTo(a * 1.15, .03); x.lineTo(a, .48); x.stroke(); }
    x.fillStyle = grey(182); x.fillRect(-.052, .49, .104, .022); x.fillRect(-.062, .0, .124, .016);
    x.strokeStyle = grey(190); x.lineWidth = .026; x.lineCap = 'round'; x.beginPath(); x.moveTo(-.06, .75); x.lineTo(-.056, .635); x.lineTo(.008, .655); x.moveTo(.06, .75); x.lineTo(.056, .635); x.lineTo(-.004, .64); x.stroke();
    x.strokeStyle = grey(96); x.lineWidth = .003; x.beginPath(); x.moveTo(-.045, .62); x.lineTo(.02, .64); x.stroke();
    x.fillStyle = grey(116); x.beginPath(); x.moveTo(-.027, .875); x.lineTo(-.024, .8); x.lineTo(.024, .8); x.lineTo(.027, .875); x.closePath(); x.fill();     // squared beard
    x.fillStyle = grey(196); x.fillRect(-.041, .905, .082, .012); x.restore();
  }, glowDraw: x => { x.translate(0, -H / 2); x.fillStyle = '#fff'; x.fillRect(-w * .5, 0, w, b); body(x); }, glow, glowCol: '#ffd873', glowRes: .3 });
  return { m, H, w, b, bands };
}
// The ark of the covenant: 2½ by 1½ by 1½ cubits; crown moulding, rings, poles, and over the lid two cherubim face to face with their wings stretched over it. Origin at the middle of its base. s = length
export function covenant(U, { s = .0495, z = -.11, col = '#dcb552', glow = .5, ppm = 12000 } = {}) {
  const g = new THREE.Group(); g.position.z = z; const h = s * .6, P = ppm, fin = { rim: .95, rimPx: 4, under: .4, rimCol: 'rgba(255,250,225,.95)' };
  const pole = (dz, y) => mk(U, { w: s * 1.86, h: s * .07, y, z: dz, col: '#c79a3c', trans: .2, ppm: P, finish: fin, draw: x => { x.beginPath(); x.roundRect(-s * .9, -s * .022, s * 1.8, s * .044, s * .02); x.fill(); for (const k of [-1, 1]) { x.fillStyle = grey(200); x.fillRect(k * s * .87 - s * .022, -s * .03, s * .044, s * .06); } } });
  const chest = mk(U, { w: s * 1.12, h: h * 1.16, y: h * .5, z: 0, col, trans: .3, ppm: P, finish: fin, draw: x => {
    x.translate(0, -h * .5); for (const k of [-1, 1]) x.fillRect(k * s * .44 - s * .03, 0, s * .06, h * .1);
    x.fillStyle = grey(150); x.fillRect(-s * .5, h * .08, s, h * .84); x.fillStyle = grey(186); x.fillRect(-s * .5, h * .08, s, h * .06); x.fillRect(-s * .5, h * .08, s * .05, h * .84); x.fillRect(s * .45, h * .08, s * .05, h * .84); x.fillRect(-s * .025, h * .08, s * .05, h * .84);
    x.fillStyle = grey(118); for (const k of [-1, 1]) x.fillRect(k * s * .24 - s * .17, h * .22, s * .34, h * .56); x.fillStyle = grey(168); for (const k of [-1, 1]) x.fillRect(k * s * .24 - s * .145, h * .27, s * .29, h * .46);
    x.fillStyle = grey(204); x.fillRect(-s * .53, h * .9, s * 1.06, h * .1); for (let i = 0; i < 27; i++) { x.beginPath(); x.arc(-s * .52 + i * s * .04, h * 1.005, s * .014, 0, 7); x.fill(); }
    x.strokeStyle = grey(210); x.lineWidth = s * .012; for (const k of [-1, 1]) { x.beginPath(); x.arc(k * s * .4, h * .76, s * .038, 0, 7); x.stroke(); }
  }, glowDraw: x => { x.translate(0, -h * .5); x.fillStyle = '#6a6a6a'; x.fillRect(-s * .5, h * .08, s, h * .84); x.fillStyle = '#fff'; x.fillRect(-s * .53, h * .9, s * 1.06, h * .1); }, glow, glowCol: '#ffd06a', glowRes: .4 });
  const ch = h * .86;
  const cher = mk(U, { w: s * 1.1, h: ch * 1.1, y: h + ch * .52, z: -.0006, col: '#e6c062', trans: .3, ppm: P, finish: fin, draw: x => {
    x.translate(0, -ch * .52); x.scale(ch, ch);
    x.fillStyle = grey(190); x.fillRect(-.5 * s / ch, 0, s / ch, .05);
    for (const k of [-1, 1]) { x.save(); x.scale(k, 1); x.translate(-.47 * s / ch, 0);
      const wing = (g, dx, dy, k) => {   // a long wing from the shoulder, arched up and stretched toward the centre, with a scalloped trailing edge
        x.fillStyle = grey(g); x.beginPath(); x.moveTo(.2 + dx, .5 + dy); x.bezierCurveTo(.16 + dx, .86 + dy, .42 + dx, 1.0 + dy, .92 * k + dx, .86 + dy);
        for (const [cx_, cy_, ex, ey] of [[.84, .8, .74, .8], [.7, .7, .6, .73], [.56, .62, .47, .65], [.42, .54, .33, .56]]) x.quadraticCurveTo(cx_ * k + dx, cy_ + dy, ex * k + dx, ey + dy);
        x.closePath(); x.fill(); x.strokeStyle = grey(g - 62); x.lineWidth = .014;
        for (const [ex, ey] of [[.74, .81], [.6, .74], [.47, .66]]) { x.beginPath(); x.moveTo(.27 + dx, .66 + dy); x.quadraticCurveTo(.4 + dx, .84 + dy, ex * k + dx, ey + dy); x.stroke(); } };
      wing(138, -.06, .05, .93);                                                    // the far wing
      x.fillStyle = grey(176);                                                      // kneeling, robed, facing the centre
      x.beginPath(); x.moveTo(-.02, .04); x.bezierCurveTo(.0, .2, .08, .3, .12, .5); x.quadraticCurveTo(.2, .6, .29, .54); x.bezierCurveTo(.33, .42, .36, .32, .47, .24); x.lineTo(.5, .04); x.closePath(); x.fill();
      x.strokeStyle = grey(112); x.lineWidth = .014; x.beginPath(); x.moveTo(.22, .5); x.quadraticCurveTo(.2, .28, .1, .08); x.moveTo(.3, .36); x.quadraticCurveTo(.3, .2, .36, .08); x.stroke();
      wing(204, 0, 0, 1);                                                           // the near wing, over the lid
      x.fillStyle = grey(150); x.beginPath(); x.ellipse(.345, .56, .075, .088, -.5, 0, 7); x.fill(); x.strokeStyle = grey(80); x.lineWidth = .012; x.stroke();   // head bowed toward the lid
      x.restore(); }
  }, glowDraw: x => { x.fillStyle = '#7a7a7a'; x.fillRect(-s * .55, -ch * .55, s * 1.1, ch * 1.1); }, glow: glow * .8, glowCol: '#ffd06a', glowRes: .3 });
  const pB = pole(-.012, h * .8), pF = pole(.0012, h * .74);
  g.add(pB, cher, chest, pF); return { g, h, ch, s, top: h + ch * .55, glowers: [chest, cher] };
}
// Hanging curtain, one half; origin at its outer upper corner. side -1 left / 1 right. Folds are drawn; the inner edge is soft and scalloped
export function curtain(U, { w = .16, h = .5, z = -.06, col = '#22336c', side = -1, seed = 1, trans = .4 } = {}) {
  const R = mulberry(seed);
  return mk(U, { w, h, ax: side * w / 2, ay: h / 2, z, col, trans, ppm: 2600, finish: { rim: .3, under: .3 }, draw: x => {
    x.beginPath(); x.moveTo(side * w / 2, h / 2); x.lineTo(side * w / 2, -h / 2); x.lineTo(-side * w * .47, -h / 2); for (let y = -h / 2; y <= h / 2; y += .01) x.lineTo(-side * (w * .475 + Math.sin(y * 34 + seed) * w * .012), y); x.closePath(); x.fill();
    x.save(); x.globalCompositeOperation = 'source-atop'; let a = -w / 2; while (a < w / 2) { const f = .008 + R() * .009, q = x.createLinearGradient(a, 0, a + f, 0); q.addColorStop(0, grey(84)); q.addColorStop(.45, grey(178)); q.addColorStop(1, grey(100)); x.fillStyle = q; x.fillRect(a, -h / 2, f * 1.03, h); a += f; }
    x.restore();
  } });
}
// Date palm silhouette; origin at the foot
export function palm(U, { h = .29, z = -1.4, col = '#1c1a26', lean = .06, trans = .05 } = {}) {
  return mk(U, { w: h * .9, h: h * 1.15, ay: -h * .5, z, col, trans, ppm: 2200, shadow: false, finish: { rim: .5 }, draw: x => {
    x.translate(0, -h * .5); x.scale(h, h); x.lineCap = 'round'; x.beginPath(); x.moveTo(-.028, 0); x.quadraticCurveTo(lean * .2 - .018, .5, lean - .012, .86); x.lineTo(lean + .012, .86); x.quadraticCurveTo(lean * .2 + .02, .5, .028, 0); x.closePath(); x.fill();
    for (const a of [-2.9, -2.45, -2.0, -1.57, -1.1, -.7, -.25, .15, 3.3]) { const l = .34, dx = Math.cos(a) * l, dy = -Math.sin(a) * l * .62; x.beginPath(); x.moveTo(lean, .86); x.quadraticCurveTo(lean + dx * .55, .9 + dy * 1.1 + .05, lean + dx, .86 + dy - .09); x.quadraticCurveTo(lean + dx * .5, .85 + dy * .8, lean, .84); x.closePath(); x.fill(); }
  } });
}
