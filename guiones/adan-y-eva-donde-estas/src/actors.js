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


// —— Adán y Eva (Génesis 3) ——
// A thin backlit outline behind a silhouette: the same drawing stamped in 12 directions, emissive. Starts switched off.
function edgeOf(U, o, draw, d, col) {
  const sil = x => { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; x.save(); x.translate(Math.cos(a) * d, Math.sin(a) * d); draw(x); x.restore(); } };
  const m = mk(U, { ...o, w: o.w + d * 4, h: o.h + d * 4, z: (o.z || 0) - .0004, col: '#000000', trans: 0, shadow: false, recv: false, finish: { rim: 0, under: 0, grain: false },
    draw: sil, glowDraw: x => { x.fillStyle = '#fff'; x.strokeStyle = '#fff'; sil(x); }, glow: 1.4, glowCol: col, glowRes: .7 });
  m.material.userData.u.uGlowLit.value = 0; m.visible = false; return m;
}
// Serene silhouettes with no face and no anatomy, in units of the standing height, origin at the feet. Profile poses face +x.
// kneel: crouched among the leaves (only ever seen from the shoulders up); stand: upright profile; front: facing (or with the back to) the camera.
const PP = {
  kneel: { hd: [.05, .745], body(x) {
    x.beginPath(); x.moveTo(-.28, 0); x.bezierCurveTo(-.29, .14, -.24, .33, -.15, .5); x.quadraticCurveTo(-.11, .62, -.02, .645); x.lineTo(.07, .645); x.quadraticCurveTo(.14, .61, .14, .5); x.bezierCurveTo(.14, .35, .2, .2, .25, 0); x.closePath(); x.fill();
    x.fillRect(.01, .6, .07, .1);
  } },
  stand: { hd: [.03, .905], sh: .82, body(x) {
    x.beginPath(); x.moveTo(-.13, 0); x.bezierCurveTo(-.15, .3, -.15, .55, -.12, .7); x.quadraticCurveTo(-.1, .8, -.02, .82); x.lineTo(.07, .82); x.quadraticCurveTo(.14, .78, .13, .68); x.bezierCurveTo(.15, .45, .15, .25, .14, 0); x.closePath(); x.fill();
    x.fillRect(-.005, .78, .065, .08);
  }, robe(x) {
    x.beginPath(); x.moveTo(-.04, .84); x.quadraticCurveTo(-.14, .82, -.155, .7); x.bezierCurveTo(-.19, .47, -.23, .22, -.25, -.005); x.lineTo(.24, -.005); x.bezierCurveTo(.21, .25, .18, .48, .155, .7); x.quadraticCurveTo(.15, .81, .085, .84); x.closePath(); x.fill();
  } },
  front: { hd: [0, .9], sh: .8, body(x) {
    x.beginPath(); x.moveTo(-.1, 0); x.bezierCurveTo(-.12, .3, -.15, .55, -.15, .7); x.quadraticCurveTo(-.15, .79, -.07, .81); x.lineTo(.07, .81); x.quadraticCurveTo(.15, .79, .15, .7); x.bezierCurveTo(.15, .55, .12, .3, .1, 0); x.closePath(); x.fill();
    x.fillRect(-.035, .76, .07, .1);
  }, robe(x) {
    x.beginPath(); x.moveTo(-.06, .83); x.quadraticCurveTo(-.17, .81, -.18, .7); x.bezierCurveTo(-.2, .47, -.22, .22, -.235, -.005); x.lineTo(.235, -.005); x.bezierCurveTo(.22, .22, .2, .47, .18, .7); x.quadraticCurveTo(.17, .81, .06, .83); x.closePath(); x.fill();
  } },
};
function headHair(x, pose, hair) {
  const [hx, hy] = PP[pose].hd;
  x.beginPath(); x.ellipse(hx, hy, .08, .09, 0, 0, 7); x.fill();
  if (pose === 'front') {
    if (hair === 'long') { for (const s of [-1, 1]) { x.beginPath(); x.moveTo(hx, hy + .095); x.quadraticCurveTo(hx + s * .1, hy + .08, hx + s * .1, hy - .05); x.bezierCurveTo(hx + s * .11, hy - .14, hx + s * .14, hy - .22, hx + s * .15, hy - .27); x.lineTo(hx + s * .07, hy - .2); x.lineTo(hx + s * .05, hy - .02); x.closePath(); x.fill(); } }
    else { x.beginPath(); x.ellipse(hx, hy + .03, .088, .07, 0, 0, 7); x.fill(); }
    return;
  }
  if (hair === 'long') {   // hair down the back to below the shoulders
    x.beginPath(); x.moveTo(hx + .065, hy + .055); x.quadraticCurveTo(hx - .01, hy + .13, hx - .085, hy + .04); x.bezierCurveTo(hx - .13, hy - .07, hx - .14, hy - .2, hx - .13, hy - .31);
    x.lineTo(hx - .05, hy - .24); x.lineTo(hx - .01, hy - .03); x.closePath(); x.fill();
  } else { x.beginPath(); x.ellipse(hx - .02, hy + .025, .088, .072, .35, 0, 7); x.fill(); }
}
export function person(U, { h = .085, z = -.16, col = '#0c0e1a', pose = 'kneel', hair = 'short', rim = .5, edge = '#f4ecd8', tunic = false, robeCol = '#9a6e34' } = {}) {
  const g = new THREE.Group(); g.position.z = z;
  const W = h * .7, H_ = h * 1.08, y0 = H_ / 2 - h * .02;
  const fin = { rim, rimPx: 3, under: .2, rimCol: `rgba(236,228,255,${rim})` };
  const drawAll = x => { x.translate(0, -y0); x.scale(h, h); PP[pose].body(x); headHair(x, pose, hair); };
  const o = { w: W, h: H_, y: y0 };
  const body = mk(U, { ...o, z: 0, col, trans: .05, finish: fin, draw: drawAll });
  const eg = edgeOf(U, { ...o, z: 0 }, drawAll, h * .008, edge);
  g.add(body, eg);
  let robe = null; const P = PP[pose];
  if (tunic && P.robe) {
    const R0 = mulb(31), seams = x => {   // stitched seams: a line down each side, a hem, a neckline, short stitches
      x.lineWidth = .012; x.lineCap = 'round';
      for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * .11 + (pose === 'stand' ? .03 : 0), .78); x.bezierCurveTo(s * .14, .5, s * .17, .25, s * .19, .03); x.stroke(); }
      x.beginPath(); x.moveTo(-.22, .05); x.quadraticCurveTo(0, .065, .22, .05); x.stroke();
      x.beginPath(); x.moveTo(-.06, .815); x.quadraticCurveTo(.01, .76, .08, .815); x.stroke();
      x.lineWidth = .007; for (let i = 0; i < 26; i++) { const yy = .08 + R0() * .7, xx = (R0() - .5) * .3 * (1 - yy * .4); x.beginPath(); x.moveTo(xx - .012, yy); x.lineTo(xx + .012, yy + .004); x.stroke(); }
    };
    robe = mk(U, { ...o, z: .0008, col: robeCol, trans: .28, shadow: false, finish: { rim: .55, rimPx: 3, under: .25, rimCol: 'rgba(255,226,150,.6)' },
      draw: x => { x.translate(0, -y0); x.scale(h, h); P.robe(x); cut(x, () => { x.globalAlpha = .55; seams(x); }); },
      glowDraw: x => { x.translate(0, -y0); x.scale(h, h); x.fillStyle = 'rgba(255,255,255,.1)'; P.robe(x); x.strokeStyle = '#fff'; seams(x); }, glow: 1.2, glowCol: '#ffd88a', glowRes: .6 });
    robe.material.userData.u.uGlowLit.value = 0;
    g.add(robe);
  }
  const shY = (P.sh ?? .64) * h + h * .03;
  return { g, body, edge: eg, robe, h,
    color(c, k = 1) { tint(body, c, k); },
    lit(v, c) { eg.material.userData.u.uGlowLit.value = v; eg.visible = v > .003; if (c) eg.material.emissive.set(c); },
    // dress p 0..1: the tunic is drawn from the shoulders to the feet (a lit drawing edge runs down with it); glow = the seams and fibre lit
    dress(p, glow = 0) {
      if (!robe) return; const u = robe.material.userData.u, s = g.scale.y, top = g.position.y + shY * s, len = (shY + h * .03) * s, R = .6;
      robe.visible = p > .002;
      u.uClip.value.set(g.position.x, top - p * len + R, R, 0);
      const fy = top - p * len; u.uGY.value.set(fy, h * .03 * s, 0, p < .999 ? 1 : 0);
      u.uGlowLit.value = p < .999 ? 1.6 : glow;
    },
    set({ x = 0, y = 0, rot = 0, s = 1, dir = 1 }) { g.position.x = x; g.position.y = y; g.rotation.z = rot; g.scale.set(s * dir, s, s); } };
}
function mulb(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// Leaves on a stem, origin at the bottom of the stem, pointing up (+y). kind: broad | fig | palm. Thin vein slits cut through, so the light passes.
export function leafDraw(kind, L, seed = 1) {
  const s = L * .22, R = mulb(seed);
  const blade = x => {
    x.fillRect(-L * .012, 0, L * .024, s + L * .1);   // the stem
    if (kind === 'fig') {
      const c = [0, s + L * .42];
      x.beginPath(); x.ellipse(c[0], c[1], L * .2, L * .2, 0, 0, 7); x.fill();
      for (const [a, l, w] of [[1.5708, .5, .17], [.75, .36, .13], [2.39, .36, .13], [-.05, .27, .1], [3.19, .27, .1]]) {
        const cx = c[0] + Math.cos(a) * L * l * .55, cy = c[1] + Math.sin(a) * L * l * .55;
        x.beginPath(); x.ellipse(cx, cy, L * l * .52, L * w, a, 0, 7); x.fill();
      }
    } else if (kind === 'palm') {
      x.lineWidth = L * .02; x.beginPath(); x.moveTo(0, s); x.quadraticCurveTo(L * .05, s + L * .5, L * .12, s + L); x.stroke();
      for (let i = 0; i < 16; i++) {
        const k = (i + .5) / 16, px = L * .12 * k * k, py = s + L * k, ll = L * (.32 - .2 * k) * (1 - .15 * R());
        for (const sd of [-1, 1]) { x.beginPath(); x.ellipse(px + sd * ll * .45, py + ll * .25, ll * .5, L * .022, sd * .55, 0, 7); x.fill(); }
      }
    } else {
      const w = L * .22;
      x.beginPath(); x.moveTo(0, s); x.bezierCurveTo(w * 1.6, s + L * .2, w * 1.1, s + L * .75, 0, s + L); x.bezierCurveTo(-w * 1.1, s + L * .75, -w * 1.6, s + L * .2, 0, s); x.fill();
    }
  };
  const veins = x => {
    x.lineCap = 'round';
    if (kind === 'palm') return;
    if (kind === 'fig') {
      const c = [0, s + L * .42]; x.lineWidth = L * .012;
      for (const [a, l] of [[1.5708, .78], [.75, .52], [2.39, .52], [-.05, .38], [3.19, .38]]) { x.beginPath(); x.moveTo(c[0] + Math.cos(a) * L * .04, c[1] + Math.sin(a) * L * .04); x.lineTo(c[0] + Math.cos(a) * L * l * .9, c[1] + Math.sin(a) * L * l * .9); x.stroke(); }
      return;
    }
    x.lineWidth = L * .012; x.beginPath(); x.moveTo(0, s + L * .1); x.lineTo(0, s + L * .86); x.stroke();
    x.lineWidth = L * .008;
    for (let i = 0; i < 6; i++) { const yy = s + L * (.18 + i * .11); for (const sd of [-1, 1]) { x.beginPath(); x.moveTo(sd * L * .025, yy); x.quadraticCurveTo(sd * L * .1, yy + L * .05, sd * L * (.17 - i * .015), yy + L * .1); x.stroke(); } }
  };
  return { blade, veins, w: kind === 'palm' ? L * .9 : kind === 'fig' ? L * .95 : L * .62, h: s + L * 1.06 };
}
export function leaf(U, { kind = 'broad', L = .05, col = '#1e2238', trans = .1, z = -.1, seed = 1, rim = .4, glow = 0, glowCol = '#ffe4a8', shadow = true } = {}) {
  const D = leafDraw(kind, L, seed), w = D.w, hh = D.h;
  const m = mk(U, { w, h: hh, y: hh / 2, ay: -hh / 2, z, col, trans, shadow, ppm: Math.min(5200, 1400 / Math.max(w, hh)), finish: { rim, rimPx: 3, under: .3, rimCol: `rgba(240,232,255,${rim})` },
    draw: x => { x.translate(0, -hh / 2); D.blade(x); cut(x, () => D.veins(x)); },
    glowDraw: glow ? x => { x.translate(0, -hh / 2); x.fillStyle = '#fff'; x.strokeStyle = '#fff'; D.blade(x); } : undefined, glow, glowCol, glowRes: .3 });
  if (glow) m.material.userData.u.uGlowLit.value = 0;
  return m;
}
