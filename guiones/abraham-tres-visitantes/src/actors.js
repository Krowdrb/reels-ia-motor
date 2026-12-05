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

// Human silhouette, side view, facing +x. h = standing height. Poses: stand | sit | kneel | run | bow (prostrate) | sitv (seated, veiled).
// Options: veil (a mantle over the head and down the back), staff (a walking staff held in front), beard (a short beard under the chin). Rotating arm(s) at the shoulder.
function hood(x, hx, hy, r = .09) {
  x.beginPath(); x.moveTo(hx + r * .75, hy + r * .55); x.quadraticCurveTo(hx + r * .1, hy + r * 1.45, hx - r * .95, hy + r * .55);
  x.quadraticCurveTo(hx - r * 1.55, hy - r * .6, hx - r * 1.7, hy - r * 2.4); x.lineTo(hx - r * .6, hy - r * 1.4); x.quadraticCurveTo(hx - r * .3, hy - r * .4, hx, hy); x.closePath(); x.fill();
}
const POSES = {
  stand: { sh: [.01, .74], hd: [.015, .905], draw(x, w) {
    x.beginPath(); x.moveTo(-.18, 0); x.bezierCurveTo(-.21, .26, -.17, .52, -.13, .68); x.quadraticCurveTo(-.11, .79, -.03, .81); x.lineTo(.05, .81);
    x.quadraticCurveTo(.13, .77, .13, .66); x.bezierCurveTo(.15, .45, .21, .22, .21, 0); x.closePath(); x.fill();
    x.beginPath(); x.arc(.015, .905, .092, 0, 7); x.fill();
    x.beginPath(); x.moveTo(.1, .925); x.lineTo(.124, .884); x.lineTo(.096, .872); x.closePath(); x.fill();
    if (!w) hood(x, .015, .905);
  } },
  // an old man standing, the back a little rounded, the head forward
  old: { sh: [.02, .72], hd: [.05, .875], draw(x) {
    x.beginPath(); x.moveTo(-.19, 0); x.bezierCurveTo(-.22, .26, -.2, .5, -.16, .64); x.quadraticCurveTo(-.12, .8, -.0, .8); x.lineTo(.06, .79);
    x.quadraticCurveTo(.14, .74, .13, .64); x.bezierCurveTo(.15, .45, .21, .22, .21, 0); x.closePath(); x.fill();
    x.beginPath(); x.arc(.05, .875, .09, 0, 7); x.fill();
    x.beginPath(); x.moveTo(.133, .9); x.lineTo(.158, .858); x.lineTo(.13, .846); x.closePath(); x.fill();
    hood(x, .05, .875);
  } },
  sit: { sh: [.0, .52], hd: [.075, .63], draw(x, w) {
    x.beginPath(); x.moveTo(-.27, 0); x.bezierCurveTo(-.32, .2, -.27, .42, -.13, .56); x.quadraticCurveTo(-.03, .63, .05, .56); x.bezierCurveTo(.1, .42, .3, .37, .36, .27); x.lineTo(.38, 0); x.closePath(); x.fill();
    x.beginPath(); x.arc(.075, .63, .092, 0, 7); x.fill();
    x.beginPath(); x.moveTo(.16, .65); x.lineTo(.184, .61); x.lineTo(.156, .598); x.closePath(); x.fill();
    if (!w) hood(x, .075, .63);
  } },
  kneel: { sh: [.02, .58], hd: [.04, .745], draw(x) {
    x.beginPath(); x.moveTo(-.3, 0); x.bezierCurveTo(-.3, .13, -.24, .32, -.15, .5); x.quadraticCurveTo(-.11, .62, -.02, .65); x.lineTo(.06, .65); x.quadraticCurveTo(.13, .61, .13, .5); x.bezierCurveTo(.13, .35, .2, .2, .26, 0); x.closePath(); x.fill();
    x.beginPath(); x.arc(.04, .745, .092, 0, 7); x.fill();
    x.beginPath(); x.moveTo(.125, .765); x.lineTo(.149, .724); x.lineTo(.121, .712); x.closePath(); x.fill();
  } },
  // running: the robe lifted, one leg forward and one back, the body leaning into the run
  run: { sh: [.05, .72], hd: [.085, .885], draw(x) {
    x.beginPath(); x.moveTo(-.2, .3); x.bezierCurveTo(-.18, .48, -.14, .6, -.09, .7); x.quadraticCurveTo(-.05, .79, .03, .8); x.lineTo(.1, .79);
    x.quadraticCurveTo(.18, .74, .18, .64); x.bezierCurveTo(.19, .5, .22, .38, .24, .28); x.quadraticCurveTo(.02, .24, -.2, .3); x.closePath(); x.fill();
    x.beginPath(); x.arc(.085, .885, .09, 0, 7); x.fill();
    x.beginPath(); x.moveTo(.168, .91); x.lineTo(.192, .868); x.lineTo(.164, .856); x.closePath(); x.fill();
    hood(x, .085, .885);
    x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = .075;
    x.beginPath(); x.moveTo(.1, .3); x.lineTo(.2, .16); x.lineTo(.28, .035); x.stroke();
    x.beginPath(); x.moveTo(-.08, .3); x.lineTo(-.19, .15); x.lineTo(-.33, .08); x.stroke();
    x.beginPath(); x.ellipse(.31, .025, .06, .028, 0, 0, 7); x.fill();
    x.beginPath(); x.ellipse(-.36, .07, .055, .026, .5, 0, 7); x.fill();
  } },
  // prostrate: on the knees, the back rounded, the forehead toward the ground in front (the head stays visible)
  bow: { sh: [.1, .36], hd: [.3, .16], draw(x) {
    x.beginPath(); x.moveTo(-.4, 0); x.lineTo(.1, 0); x.quadraticCurveTo(.2, .1, .22, .22); x.quadraticCurveTo(.16, .4, -.02, .46);
    x.bezierCurveTo(-.18, .5, -.32, .44, -.37, .3); x.quadraticCurveTo(-.42, .15, -.4, 0); x.closePath(); x.fill();
    x.beginPath(); x.arc(.3, .17, .085, 0, 7); x.fill();
    x.beginPath(); x.moveTo(.18, .32); x.quadraticCurveTo(.3, .32, .37, .23); x.lineTo(.26, .18); x.lineTo(.2, .24); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(.36, .11); x.quadraticCurveTo(.4, .04, .33, .05); x.lineTo(.29, .1); x.closePath(); x.fill();
    x.fillRect(.34, 0, .14, .03);
  } },
};
// Mantle over the head and down the back (the woman); drawn in the figure's unit space around the head centre
function mantle(x, [hx, hy], skirt = true) {
  x.beginPath(); x.moveTo(hx + .075, hy + .035); x.quadraticCurveTo(hx + .05, hy + .125, hx - .035, hy + .118); x.quadraticCurveTo(hx - .125, hy + .1, hx - .16, hy - .04);
  x.bezierCurveTo(hx - .2, hy - .25, hx - .23, hy - .55, hx - .25, Math.max(0, hy - .86)); x.lineTo(hx - .15, Math.max(0, hy - .86)); x.bezierCurveTo(hx - .15, hy - .5, hx - .12, hy - .25, hx - .06, hy - .1); x.closePath(); x.fill();
  if (skirt) { x.beginPath(); x.moveTo(-.2, 0); x.quadraticCurveTo(-.24, .12, -.2, .3); x.lineTo(.2, .3); x.quadraticCurveTo(.26, .12, .25, 0); x.closePath(); x.fill(); }
}
// staff: a long walking staff held in front; beard: a short beard under the chin, from the head centre
function staffBeard(x, P, staff, beard) {
  const [hx, hy] = P.hd;
  if (staff) { const sx = hx + .2; x.beginPath(); x.moveTo(sx, 0); x.lineTo(sx + .03, 0); x.lineTo(sx + .012, hy + .12); x.lineTo(sx - .016, hy + .12); x.closePath(); x.fill(); }
  if (beard) { x.beginPath(); x.moveTo(hx - .015, hy - .045); x.quadraticCurveTo(hx + .075, hy - .055, hx + .072, hy - .1); x.quadraticCurveTo(hx + .045, hy - .2, hx + .005, hy - .18); x.lineTo(hx - .035, hy - .1); x.closePath(); x.fill(); }
}
export function human(U, { h = .085, z = -.085, col = '#07101a', pose = 'stand', trans = .05, rim = .6, two = false, veil = false, staff = false, beard = false, rimCol = null } = {}) {
  const g = new THREE.Group(); g.position.z = z; const P = POSES[pose], W = h * 1.25, H_ = h * 1.14;
  const finish = { rim, rimPx: 4, under: .2, rimCol: rimCol || `rgba(255,236,200,${rim})` };
  const body = mk(U, { w: W, h: H_, y: H_ / 2 - h * .03, z: 0, col, trans, finish, draw: x => { x.translate(0, -H_ / 2 + h * .03); x.scale(h, h); P.draw(x, veil); if (veil) mantle(x, P.hd, pose === 'stand'); staffBeard(x, P, staff, beard); } });
  const aw = h * .078, al = h * .37;
  const mkArm = dz => mk(U, { w: aw * 1.6, h: al * 1.25, x: P.sh[0] * h, y: P.sh[1] * h - al / 2, ay: al / 2, z: dz, col, trans, shadow: false, recv: false, finish,
    draw: x => { x.beginPath(); x.moveTo(-aw * .55, al / 2); x.lineTo(aw * .55, al / 2); x.lineTo(aw * .33, -al / 2); x.lineTo(-aw * .33, -al / 2); x.closePath(); x.fill(); x.beginPath(); x.arc(0, al / 2, aw * .55, 0, 7); x.fill(); x.beginPath(); x.ellipse(0, -al / 2, aw * .42, aw * .62, 0, 0, 7); x.fill(); } });
  const arm = mkArm(.0005), arm2 = two ? mkArm(-.0005) : null;
  g.add(body, arm); if (arm2) g.add(arm2);
  const parts = [body, arm, arm2].filter(Boolean);
  // flip: face -x; a2: the second arm's own angle; col: re-tint the whole figure (the contour "burns" toward the light)
  return { g, body, arm, arm2, al, parts,
    tint(c, k = 1) { for (const m of parts) tint(m, c, k); },
    set({ x = 0, y = 0, rot = 0, a = 0, a2 = null, s = 1, flip = false }) { g.position.x = x; g.position.y = y; g.rotation.z = rot; g.scale.set(flip ? -s : s, s, s); arm.rotation.z = a; if (arm2) arm2.rotation.z = a2 ?? a * .97; } };
}

// A figure of light: a tall robed shape seen from the front, no face, no wings, no hands. Three of these are always identical.
// pose: stand | sit. Origin at the base. set({ k }) scales its light (paper glow + soft halo).
export function lightFig(U, { h = .08, z = -.12, pose = 'stand', col = '#fff3dc', edge = '#ffe7b0', glow = 1.0 } = {}) {
  const g = new THREE.Group(); g.position.z = z;
  const shape = (x, s = 1) => {
    x.save(); x.scale(h * s, h * s);
    if (pose === 'stand') {
      x.beginPath(); x.moveTo(-.2, 0); x.bezierCurveTo(-.17, .3, -.15, .55, -.15, .7); x.quadraticCurveTo(-.15, .8, -.06, .81); x.lineTo(.06, .81); x.quadraticCurveTo(.15, .8, .15, .7);
      x.bezierCurveTo(.15, .55, .17, .3, .2, 0); x.closePath(); x.fill();
      x.beginPath(); x.ellipse(0, .9, .074, .088, 0, 0, 7); x.fill();
      x.beginPath(); x.moveTo(-.045, .78); x.lineTo(.045, .78); x.lineTo(.035, .85); x.lineTo(-.035, .85); x.closePath(); x.fill();
    } else {
      x.beginPath(); x.moveTo(-.3, 0); x.bezierCurveTo(-.27, .16, -.2, .3, -.15, .44); x.quadraticCurveTo(-.14, .54, -.06, .55); x.lineTo(.06, .55); x.quadraticCurveTo(.14, .54, .15, .44);
      x.bezierCurveTo(.2, .3, .27, .16, .3, 0); x.closePath(); x.fill();
      x.beginPath(); x.ellipse(0, .64, .074, .088, 0, 0, 7); x.fill();
      x.beginPath(); x.moveTo(-.045, .52); x.lineTo(.045, .52); x.lineTo(.035, .59); x.lineTo(-.035, .59); x.closePath(); x.fill();
    }
    x.restore();
  };
  const top = pose === 'stand' ? h * 1.0 : h * .74;
  const body = mk(U, { w: h * .7, h: top * 1.06, y: top * .5, z: 0, col, tk: .8, trans: .4, shadow: false, recv: false, ppm: 6000, finish: { rim: .9, rimPx: 5, under: .05, rimCol: 'rgba(255,240,205,.9)' },
    draw: x => { x.translate(0, -top * .5); shape(x); }, glowDraw: x => { x.fillStyle = '#fff'; x.translate(0, -top * .5); shape(x); }, glow, glowCol: edge, glowRes: .4 });
  g.add(body);
  return { g, body, set({ x = 0, y = 0, k = 1, s = 1 } = {}) { g.position.x = x; g.position.y = y; g.scale.setScalar(s); body.material.userData.u.uGlowLit.value = k; } };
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
