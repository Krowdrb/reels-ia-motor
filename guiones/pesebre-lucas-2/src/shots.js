// The twelve shots of "El pesebre" (Lucas 2:7, 12, 16; Isaías 1:3). Each: { S, update(t), post(), grade() }; t in film seconds.
// God and the angel are only ever light. Mary, Joseph, the child and the shepherds are serene silhouettes. Clawd watches and counts; he never touches the child.
import * as THREE from 'three';
import { skyPanel, moon, setMoon, text, burst } from './paper.js';
import { stage, aim } from './stage.js';
import { mulberry, seg, ss, eio, eo, lerp, clamp, vnoise, TAU } from './lib.js';
import { mk, cut, tint, clawd, human, waveFill, buey, asno, oveja, pesebre } from './actors.js';

const blo = (s = .34, th = 1.1) => ({ strength: s, radius: .6, threshold: th });
const lay = (S, o) => S.add(mk(S.U, o));
const col3 = c => new THREE.Color(c);
const mixHex = (a, b, k) => '#' + col3(a).lerp(col3(b), clamp(k)).getHexString();
const setL = (S, x, y, r, lit, c) => { S.U.uLight.value.x = x; S.U.uLight.value.y = y; S.U.uLightR.value = r; S.U.uLit.value = lit; if (c) S.U.uLightCol.value.copy(c); };
const bob = (t, f, a, p = 0) => Math.sin(t * f + p) * a;
const fsOf = (S, z) => S.cam.position.z - z;
const blinkAt = (t, ph = 0, per = 3.3) => 1 - .9 * Math.max(0, 1 - Math.abs(((t + ph) % per) - .1) / .1);
// camera height that puts world height gy (at depth zt) at fraction fr of the frame from the bottom (level camera)
const camY = (gy, cz, zt, fr = .32) => camY0(gy, cz, zt, fr + .04);
const camY0 = (gy, cz, zt, fr) => gy + .4617 * (cz - zt) * (.5 - fr);

// —— palettes of the shelter: night (P1), slate (P4/P6), gold (P10–P12) ——
export const NIGHT = { back: '#2a3568', mid: '#10173a', f0: '#151b30', f1: '#10152a', f2: '#0a0f22', f3: '#070a18', fac: '#05081a', band: '#020309', fig: '#04060e' };
export const SLATE = { back: '#2a3350', mid: '#1d2440', f0: '#1a2138', f1: '#141a30', f2: '#0d1224', f3: '#080a14', fac: '#06081a', band: '#020309', fig: '#04060e' };
export const GOLD = { back: '#f6d79a', mid: '#d8a860', f0: '#9a7240', f1: '#7a5a30', f2: '#4a3420', f3: '#2e2012', fac: '#1c140a', band: '#0b0703', fig: '#1a0f06' };
const GY = { back: -.05, mid: -.055, front: -.0625 };   // ground heights: animals, people & manger, Clawd

// —— the shelter: three walls cut as left/right halves (so they can part, like the ribs of the Jonah film), floors with straw, a hanging lantern ——
export function refugio(S, o = {}) {
  const P = { ...NIGHT, ...(o.pal || {}) };
  const sky = skyPanel({ w: .9, h: 1, z: -.17, stops: [[0, '#03050f'], [.6, '#0a1030'], [1, '#18214a']], stars: 220, starMinY: -.2 }); S.add(sky);
  const glow = skyPanel({ w: .9, h: 1, z: -.165, gain: 1, stops: [[0, '#fff6d8'], [.45, '#ffd487'], [1, '#ffb260']] }); S.add(glow); glow.visible = false;
  const halves = (z, key, trans, ppm, drawAll, fin) => {
    const mkH = s => mk(S.U, { w: .32, h: .6, x: s * .16, y: 0, z, col: P[key], trans, ppm, shadow: true, finish: fin || { rim: .5, rimPx: 4, under: .35 }, draw: x => { x.translate(-s * .16, 0); drawAll(x); } });
    const L = mkH(-1), R = mkH(1); S.add(L, R); return { L, R, x0: .16, key };
  };
  const back = halves(-.13, 'back', .9, 2600, x => {
    x.fillRect(-.32, -.3, .64, .6);
    cut(x, () => {
      x.lineWidth = .0007;
      for (let r = 0; r < 40; r++) { const y = -.12 + r * .012; x.beginPath(); x.moveTo(-.32, y); x.lineTo(.32, y); x.stroke(); for (let c = -16; c < 16; c++) { const xx = c * .022 + (r % 2) * .011; x.beginPath(); x.moveTo(xx, y); x.lineTo(xx, y + .012); x.stroke(); } }
      x.beginPath(); x.rect(.024, .05, .012, .014); x.ellipse(.03, .064, .006, .006, 0, 0, TAU); x.fill();
    });
  }, { rim: .2, under: .2 });
  const mid = halves(-.105, 'mid', .45, 3000, x => {
    x.fillRect(-.32, -.3, .64, .6);
    cut(x, () => { x.beginPath(); x.rect(-.085, -.3, .17, .33); x.fill(); x.beginPath(); x.ellipse(0, .03, .085, .06, 0, 0, TAU); x.fill(); });
  });
  const floor = (z, key, top, ph, trans, tufts) => lay(S, { w: .7, h: .3, y: -.15, z, col: P[key], trans, ppm: 3000, finish: { rim: .45 }, draw: x => {
    x.translate(0, .15); x.beginPath(); x.moveTo(-.35, -.3);
    for (let u = -.35; u <= .35; u += .002) x.lineTo(u, top + .0012 * Math.sin(u * 90 + ph) + .0006 * Math.sin(u * 260 + ph) + (tufts ? tufts(u) : 0));
    x.lineTo(.35, -.3); x.closePath(); x.fill();
    const R = mulberry(7 + ph * 3); x.lineWidth = .0005; x.strokeStyle = x.fillStyle;
    for (let i = 0; i < 260; i++) { const a = (R() - .5) * .7, l = .002 + R() * .004, an = (R() - .5) * 1.4; x.beginPath(); x.moveTo(a, top - .0005); x.lineTo(a + Math.sin(an) * l, top + Math.cos(an) * l); x.stroke(); }
  } });
  const pile = u => .009 * Math.exp(-((u + .085) ** 2) / .0004) + .009 * Math.exp(-((u - .095) ** 2) / .0004);
  const f0 = floor(-.102, 'f0', GY.back, 1, .2, pile), f1 = floor(-.095, 'f1', GY.mid, 2.3, .12), f2 = floor(-.075, 'f2', -.0605, .7, .06), f3 = floor(-.045, 'f3', -.068, 3.1, .04);
  const fac = halves(-.035, 'fac', .05, 2600, x => {
    x.fillRect(-.32, -.3, .64, .6);
    cut(x, () => { x.beginPath(); x.rect(-.072, -.3, .144, .33); x.fill(); x.beginPath(); x.ellipse(0, .03, .072, .07, 0, 0, TAU); x.fill(); });
  }, { rim: .6, rimPx: 5, under: .3 });
  const band = lay(S, { w: .7, h: .3, y: -.15, z: -.03, col: P.band, trans: .02, ppm: 1600, draw: x => { x.translate(0, .15); waveFill(x, { x0: -.35, x1: .35, base: -.08, amp: .002, len: .2, ph: 2, peak: 1 }); } });
  const rope = lay(S, { w: .004, h: .06, x: -.03, y: .07, z: -.1, col: '#05070f', trans: 0, shadow: false, recv: false, ppm: 4000, finish: { rim: 0, under: 0 }, draw: x => x.fillRect(-.0003, -.03, .0006, .06) });
  const lamp = moon({ r: .0032, x: -.03, y: .04, z: -.099, gain: 2.4, core: '#fff1c9', mid: '#ffc77a', edge: '#ff9a40', halo: 9, haloGain: .6 }); S.scene.add(lamp);
  const sets = [[back.L, 'back'], [back.R, 'back'], [mid.L, 'mid'], [mid.R, 'mid'], [fac.L, 'fac'], [fac.R, 'fac'], [f0, 'f0'], [f1, 'f1'], [f2, 'f2'], [f3, 'f3'], [band, 'band']];
  return {
    sky, glow, back, mid, fac, f0, f1, f2, f3, band, lamp, rope, P,
    open(ks) { [back, mid, fac].forEach((h, i) => { const k = ks[i] ?? 0; h.L.position.x = -h.x0 - k; h.R.position.x = h.x0 + k; }); },
    tone(k, from = P) { for (const [m, key] of sets) tint(m, mixHex(from[key], GOLD[key], k)); },
    light(k) { setMoon(lamp, k); },
  };
}

// —— the people and the manger in the shelter. Positions are shared so P1 and P11 frame the same picture ——
export const POS = { maria: [-.021, -.088], jose: [.05, -.092], manger: [.013, -.085], ox: [-.036, -.099], ass: [.058, -.099], clawd: [-.047, -.06] };
export function nativity(S, o = {}) {
  const fc = o.col || '#04060e', rim = o.rim ?? .6;
  const M = human(S.U, { h: .08, z: POS.maria[1], pose: 'kneel', col: fc, rim, two: true }); S.scene.add(M.g);
  const J = human(S.U, { h: .088, z: POS.jose[1], pose: 'stand', col: fc, rim }); S.scene.add(J.g);
  const Pm = pesebre(S.U, { w: .042, z: POS.manger[1], col: fc, glow: o.glow ?? .7 }); S.scene.add(Pm.g);
  const ox = buey(S.U, { h: .04, z: POS.ox[1], col: fc, rim }), as = asno(S.U, { h: .042, z: POS.ass[1], col: fc, rim });
  const stick = (b, h) => { const s = mk(S.U, { w: .004, h: .08, y: -.03, z: -.0006, col: fc, trans: 0, shadow: false, ppm: 4000, finish: { rim: .3 }, draw: x => x.fillRect(-.0006, -.04, .0012, .08) }); s.position.y = .3 * h - .04; b.g.add(s); return s; };
  const sticks = [stick(ox, .04), stick(as, .042)]; sticks.forEach(s => { s.visible = !!o.sticks; });
  S.scene.add(ox.g, as.g); ox.g.visible = as.g.visible = !!o.animals;
  const mx = POS.maria[0], my = GY.mid;
  const res = {
    M, J, Pm, ox, as,
    // k 0→1: Mary lowers the child from her arms into the straw
    place(k = 1, t = 0) {
      const a = lerp(1.3, .78, ss(k)) + bob(t, .8, .02);
      M.set({ x: mx, y: my, a });
      const sh = [mx + .02 * .08, my + .58 * .08], hx = sh[0] + .37 * .08 * Math.sin(a), hy = sh[1] - .37 * .08 * Math.cos(a);
      const q = eio(k);
      Pm.set({ x: POS.manger[0], y: GY.mid });
      Pm.nino.position.x = lerp(hx - POS.manger[0] + .006, 0, q); Pm.nino.position.y = lerp(hy - GY.mid + .004, Pm.top, q); Pm.nino.rotation.z = lerp(.25, 0, q);
    },
    still(t, { aJ = .45, oxN = .5, asN = .55, oxX = POS.ox[0], asX = POS.ass[0] } = {}) {
      J.set({ x: POS.jose[0], y: GY.mid, a: aJ + bob(t, .7, .03), f: -1 });
      ox.set({ x: oxX, y: GY.back, nod: oxN + bob(t, .6, .04) }); as.set({ x: asX, y: GY.back, nod: asN + bob(t, .5, .04, 1), f: -1 });
    },
  };
  res.place(1); res.still(0);
  return res;
}

// —— title strip: "EL PESEBRE / Lucas 2", grows from its edge, follows the camera; only at the start ——
function titleCard(S) {
  const m = lay(S, { w: .118, h: .05, y: .088, z: -.03, col: '#e7d4a8', trans: .35, shadow: false, recv: false, finish: { rim: .3, under: .2 }, draw: x => {
    x.beginPath(); x.roundRect(-.058, -.024, .116, .048, .002); x.fill();
    cut(x, () => { text(x, 'EL PESEBRE', 0, .0058, .0128, 'Cinzel', { weight: 800, fill: '#000' }); text(x, 'Lucas 2', 0, -.0118, .0098, 'Playfair', { weight: 'italic 500', fill: '#000' }); });
  }, glowDraw: x => { x.fillStyle = '#fff'; x.fillRect(-.06, -.026, .12, .052); }, glow: .55, glowCol: '#e7d4a8', glowRes: .2 });
  return (reveal, fr = .33) => {
    const cz = S.cam.position.z + .03, ts = cz / .55 * .78; m.scale.setScalar(ts); m.position.x = S.cam.position.x; m.position.y = S.cam.position.y + .4617 * cz * fr;
    m.material.userData.u.uClip.value.set(m.position.x, m.position.y, .085 * reveal * ts, 0); m.visible = reveal > .002;
  };
}

// P1 the manger in the dark: one lantern; Mary lays the child in the straw; the title grows; Clawd looks at the child, then at us on "¿Por qué?"
export function P1(E) {
  const { H } = E, end = E.T0 + E.dur;
  const S = stage({ light: [-.03, .04, -.1], lightR: .06, lightCol: '#ffb862', key: .7, keyCol: '#ffd8a8', keyPos: [-.03, .3, .3], amb: .16, ambCol: '#5a6aa8', floor: .05 });
  const R = refugio(S, { pal: NIGHT });
  const N = nativity(S);
  const C = clawd(S.U, { u: .0021, z: POS.clawd[1] }); S.scene.add(C.g);
  const title = titleCard(S);
  return { S, update(t) {
    const cz = lerp(.47, .415, eio(seg(t, 0, end))), cx = lerp(-.012, -.008, seg(t, 0, end)), cy = camY(GY.mid, cz, -.085, .34);
    aim(S.cam, [cx, cy, cz, cx, cy, -.08], t);
    N.place(seg(t, -.6, H.acuesta), t); N.still(t);
    const fl = .92 + .08 * vnoise(t * 7); R.light(fl); setL(S, -.01, .03, .13, 1.25 * fl);
    const look = t < H.porque - .1 ? .85 : t < H.l03 + .2 ? lerp(.85, 0, ss(seg(t, H.porque - .1, H.porque + .15))) : lerp(0, .85, ss(seg(t, H.l03 + .2, H.l03 + .5)));
    C.set({ x: POS.clawd[0], y: GY.front, look, blink: blinkAt(t, .7), k: 1.25 });
    title(ss(seg(t, .3, .9)) * (1 - ss(seg(t, end - .35, end + .2))));
    this._f = fsOf(S, -.08);
  }, post() { return { focus: this._f, aper: 9, maxCoc: 7, bloom: blo(.45, .95) }; }, grade() { return { vig: .55, sat: 1.05 }; } };
}

// —— Bethlehem at night: rows of flat-roofed houses with lit windows ——
function houses(S, { z, col, seed, base, hmin, hmax, glow = 1.5, n = .45, x0 = -.7, x1 = .7, trans = .2 }) {
  const R = mulberry(seed), B = [];
  for (let x = x0; x < x1;) { const w = .026 + R() * .03, h = hmin + R() * (hmax - hmin); B.push([x, w, h, R() < .3, R()]); x += w + (R() < .25 ? .006 : -.001); }
  const W = x1 - x0, cx = (x0 + x1) / 2, cy = base + (hmax + .06) / 2 - .02;
  return lay(S, { w: W, h: hmax + .06, x: cx, y: cy, z, col, trans, ppm: 2400, finish: { rim: .5 }, draw: x => {
    x.translate(-cx, -cy);
    for (const [bx, w, h, dome] of B) {
      x.fillRect(bx, base - .02, w, h + .02); x.fillRect(bx - .001, base + h, w + .002, .002);
      if (dome) { x.beginPath(); x.ellipse(bx + w / 2, base + h + .002, w * .22, w * .2, 0, 0, Math.PI); x.fill(); }
    }
  }, glowDraw: x => {
    x.translate(-cx, -cy); const G = mulberry(seed + 9);
    for (const [bx, w, h] of B) {
      const rows = Math.max(1, Math.floor(h / .02));
      for (let r = 0; r < rows; r++) for (let c = 0; c < 2; c++) if (G() < n) { const wx = bx + w * (.22 + c * .4), wy = base + .006 + r * .02; x.fillStyle = '#fff'; x.fillRect(wx, wy, w * .17, .008); }
    }
  }, glow, glowCol: '#ffc070' });
}
const nightSky = (S, o = {}) => S.add(skyPanel({ w: o.w || 1.4, h: 1, z: -.17, stops: o.stops || [[0, '#05091c'], [.5, '#0d1638'], [.85, '#1c2852'], [1, '#26335f']], stars: o.stars ?? 300, starMinY: o.starMinY ?? -.02, seed: o.seed || 5 }));

// P2 Bethlehem: lateral travel with parallax; Clawd walks the street, raises his arm on "tres veces"
export function P2(E) {
  const { H } = E, end = E.T0 + E.dur;
  const S = stage({ light: [0, .1, -.1], lightR: .35, lightCol: '#8fa4e0', key: .95, keyCol: '#c8d4ff', amb: .3, ambCol: '#5a6aa8', floor: .35 });
  nightSky(S);
  houses(S, { z: -.14, col: '#4a5f94', seed: 3, base: -.03, hmin: .02, hmax: .05, glow: 1.2, n: .35, trans: .45 });
  houses(S, { z: -.11, col: '#1c2852', seed: 8, base: -.045, hmin: .03, hmax: .07, glow: 1.5, n: .4 });
  houses(S, { z: -.08, col: '#0b1230', seed: 13, base: -.058, hmin: .035, hmax: .09, glow: 1.7, n: .35, trans: .08 });
  lay(S, { w: 1.4, h: .3, y: -.15, z: -.05, col: '#080c1e', trans: .04, ppm: 1600, finish: { rim: .5 }, draw: x => { x.translate(0, .15); waveFill(x, { x0: -.7, x1: .7, base: -.068, amp: .002, len: .2, ph: 1, peak: 1 }); } });
  lay(S, { w: 1.4, h: .3, y: -.15, z: -.03, col: '#020309', trans: .02, ppm: 1400, draw: x => { x.translate(0, .15); waveFill(x, { x0: -.7, x1: .7, base: -.082, amp: .003, len: .3, ph: 2, peak: 1 }); } });
  const C = clawd(S.U, { u: .0024, z: -.058 }); S.scene.add(C.g);
  return { S, update(t) {
    const k = seg(t, E.T0 - .6, end), cx = lerp(-.05, .07, k), cz = .5, cy = camY(-.066, cz, -.058, .33);
    aim(S.cam, [cx, cy, cz, cx, cy, -.08], t);
    const px = cx + lerp(-.022, .006, k), w = t * 8.5;
    const arm = ss(seg(t, H.tres + .1, H.tres + .45)) * (1 - ss(seg(t, H.tres + 1.4, H.tres + 1.8)));
    C.set({ x: px, y: -.0655 + Math.abs(Math.sin(w)) * .0012, walk: w, stride: .45, aR: arm * 1.8, aL: .15 * Math.sin(w), look: .7, blink: blinkAt(t), k: 1.1 });
    setL(S, cx, .1, .35, 1);
    this._f = fsOf(S, -.058);
  }, post() { return { focus: this._f, aper: 8, maxCoc: 7, bloom: blo(.4, 1.0) }; }, grade() { return { vig: .45 }; } };
}

// P3 the inn full: lit windows full of people; Joseph and Mary look at it from the street. No innkeeper, no closing door.
export function P3(E) {
  const { H } = E, end = E.T0 + E.dur;
  const S = stage({ light: [.04, .03, -.1], lightR: .14, lightCol: '#ffc070', key: .9, keyCol: '#c8d4ff', amb: .26, ambCol: '#5a6aa8', floor: .22 });
  nightSky(S, { stars: 200 });
  houses(S, { z: -.14, col: '#4a5f94', seed: 21, base: -.03, hmin: .02, hmax: .05, glow: 1.1, n: .3, trans: .45 });
  const bx = .04, bw = .13, bh = .118, base = -.06;
  lay(S, { w: .2, h: .2, x: bx, y: base + .09, z: -.11, col: '#1c2852', trans: .15, ppm: 3200, finish: { rim: .55 }, draw: x => {
    x.translate(0, -.09);
    x.fillRect(-bw / 2, -.01, bw, bh + .01); x.fillRect(-bw / 2 - .003, bh, bw + .006, .004); x.fillRect(-bw / 2 + .01, bh + .004, .016, .012);
    x.fillRect(-bw / 2 - .02, -.01, .02, .06);
    cut(x, () => { x.beginPath(); x.rect(-.009, -.01, .018, .024); x.ellipse(0, .014, .009, .008, 0, 0, TAU); x.fill(); });
  }, glowDraw: x => {
    x.translate(0, -.09);
    const R = mulberry(31);
    for (const [r, cs] of [[0, [-.045, .03]], [1, [-.045, -.008, .03]]]) for (const c of cs) {
      const wx = c, wy = .042 + r * .04, ww = .022, wh = .024;
      x.fillStyle = '#fff'; x.fillRect(wx - ww / 2, wy, ww, wh);
      x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000';
      const n = 2 + Math.floor(R() * 2);
      for (let i = 0; i < n; i++) { const px = wx - ww / 2 + ww * (i + .5) / n + (R() - .5) * .003, hh = wh * (.35 + R() * .25); x.beginPath(); x.arc(px, wy + hh, .0032, 0, TAU); x.fill(); x.beginPath(); x.ellipse(px, wy, .005, hh - .002, 0, 0, Math.PI); x.fill(); x.fillRect(px - .005, wy, .01, .001); }
      x.restore();
    }
  }, glow: 2.0, glowCol: '#ffc070', glowRes: .4 });
  lay(S, { w: 1, h: .3, y: -.15, z: -.095, col: '#141a36', trans: .06, ppm: 1600, finish: { rim: .45 }, draw: x => { x.translate(0, .15); waveFill(x, { x0: -.5, x1: .5, base: -.058, amp: .0015, len: .2, ph: 1, peak: 1 }); } });
  lay(S, { w: 1, h: .3, y: -.15, z: -.05, col: '#070a18', trans: .04, ppm: 1600, finish: { rim: .5 }, draw: x => { x.translate(0, .15); waveFill(x, { x0: -.5, x1: .5, base: -.068, amp: .002, len: .2, ph: 3, peak: 1 }); } });
  lay(S, { w: 1, h: .3, y: -.15, z: -.03, col: '#020309', trans: .02, ppm: 1400, draw: x => { x.translate(0, .15); waveFill(x, { x0: -.5, x1: .5, base: -.083, amp: .003, len: .3, ph: 2, peak: 1 }); } });
  const J = human(S.U, { h: .088, z: -.08, col: '#04060e', rim: .7 }), M = human(S.U, { h: .08, z: -.084, col: '#04060e', rim: .7 }); S.scene.add(J.g, M.g);
  const C = clawd(S.U, { u: .0022, z: -.06 }); S.scene.add(C.g);
  return { S, update(t) {
    const k = eio(seg(t, E.T0, end)), cz = lerp(.53, .48, k), cx = .004, cy = camY(-.06, cz, -.08, .33);
    aim(S.cam, [cx, cy, cz, cx, cy, -.08], t);
    J.set({ x: -.032, y: -.0595, a: .25 + bob(t, .7, .03) }); M.set({ x: .024, y: -.0595, a: .55 + bob(t, .8, .03, 1) });
    const up = ss(seg(t, E.T0 + .2, E.T0 + .9));
    const arm = ss(seg(t, H.una - .05, H.una + .3)) * (1 - ss(seg(t, H.una + 1.2, H.una + 2.2)));
    C.set({ x: -.054, y: -.0655, look: lerp(.3, .95, up) + bob(t, 1.3, .1), up: up * (1 - arm * .3), aL: arm * 1.2, blink: blinkAt(t, 1.1), k: 1.1 });
    setL(S, bx, .03, .14, 1);
    this._f = fsOf(S, -.08);
  }, post() { return { focus: this._f, aper: 8, maxCoc: 7, bloom: blo(.45, .95) }; }, grade() { return { vig: .45 }; } };
}

// P4 the shelter, searching: Clawd walks to the empty corner; first silence; rack focus from the corner to the manger on "Lucas no los nombra"
export function P4(E) {
  const { H } = E, end = E.T0 + E.dur;
  const S = stage({ light: [0, .03, -.1], lightR: .12, lightCol: '#ffc98a', key: .8, keyCol: '#d8dcff', amb: .2, ambCol: '#6a78b0', floor: .14 });
  const R = refugio(S, { pal: SLATE });
  const N = nativity(S);
  const C = clawd(S.U, { u: .0021, z: POS.clawd[1] }); S.scene.add(C.g);
  return { S, update(t) {
    const w = eio(seg(t, E.T0 + .1, H.sil1 - .2)), cx = lerp(-.006, .018, w), cz = lerp(.49, .47, seg(t, E.T0, end)), cy = camY(GY.mid, cz, -.085, .33);
    aim(S.cam, [cx, cy, cz, cx, cy, -.08], t);
    N.place(1); N.still(t);
    R.light(.95 + .05 * vnoise(t * 6)); setL(S, -.01, .03, .13, .95);
    const walking = t < H.sil1 - .2, ph = t * 8;
    const look = walking ? .8 : (t < H.sil1 + .5 ? 1 : (t < H.sil1 + 1.0 ? -.3 : 1));
    C.set({ x: lerp(POS.clawd[0], .052, w), y: GY.front + (walking ? Math.abs(Math.sin(ph)) * .001 : 0), walk: walking ? ph : 0, stride: walking ? .4 : 0, look, blink: blinkAt(t, .2, 2.9), k: 1.1 });
    const rf = ss(seg(t, H.nombra - .35, H.nombra + .35));
    this._f = lerp(fsOf(S, -.06), fsOf(S, -.085), rf);
  }, post() { return { focus: this._f, aper: 13, maxCoc: 9, bloom: blo(.4, 1.0) }; }, grade() { return { vig: .5 }; } };
}

// P5 Isaiah's picture, another place: violet-grey hills; the ox walks to its owner, the donkey to its master's stone manger; Clawd on the fence
export function P5(E) {
  const { H } = E, end = E.T0 + E.dur;
  const S = stage({ light: [.02, .08, -.1], lightR: .3, lightCol: '#e8d8f0', key: 1.3, keyCol: '#f0e4ff', amb: .38, ambCol: '#8a7eaa', floor: .45 });
  S.add(skyPanel({ w: 1.2, h: 1, z: -.17, stops: [[0, '#6a5e8a'], [.55, '#b8a8c8'], [1, '#d6c8dc']] }));
  const hill = (z, col, base, amp, len, ph, tr) => lay(S, { w: 1.2, h: .3, y: -.15, z, col, trans: tr, ppm: 2200, finish: { rim: .5 }, draw: x => { x.translate(0, .15); waveFill(x, { x0: -.6, x1: .6, base, amp, len, ph, peak: 1.3 }); } });
  hill(-.15, '#9a8cb4', -.01, .02, .3, 1, .7); hill(-.13, '#7a6e96', -.03, .016, .22, 2.4, .5);
  hill(-.105, '#3c3456', -.052, .004, .3, .6, .15);
  lay(S, { w: .12, h: .05, x: .035, y: -.04, z: -.088, col: '#141020', trans: .05, ppm: 3200, finish: { rim: .55 }, draw: x => {
    for (const px of [-.05, -.017, .017, .05]) x.fillRect(px - .0015, -.02, .003, .044);
    x.fillRect(-.056, .013, .112, .0028); x.fillRect(-.056, .0, .112, .0024);
  } });
  lay(S, { w: .04, h: .03, x: .1, y: -.048, z: -.092, col: '#2a2440', trans: .06, ppm: 3200, finish: { rim: .55 }, draw: x => { x.beginPath(); x.moveTo(-.016, .006); x.lineTo(.016, .006); x.lineTo(.014, -.008); x.lineTo(-.014, -.008); x.closePath(); x.fill(); cut(x, () => { x.fillRect(-.013, .003, .026, .004); }); } });
  const D = human(S.U, { h: .084, z: -.09, col: '#141020', rim: .6 }); S.scene.add(D.g);
  const ox = buey(S.U, { h: .04, z: -.094, col: '#141020', rim: .6 }), as = asno(S.U, { h: .042, z: -.097, col: '#141020', rim: .6 }); S.scene.add(ox.g, as.g);
  hill(-.075, '#241c36', -.06, .002, .25, 3, .06);
  hill(-.03, '#141020', -.082, .004, .3, 1.7, .03);
  const C = clawd(S.U, { u: .0022, z: -.084 }); S.scene.add(C.g);
  return { S, update(t) {
    const k = eio(seg(t, E.T0 + .2, end - .3)), cx = lerp(-.022, .07, k), cz = .5, cy = camY(-.055, cz, -.09, .3);
    aim(S.cam, [cx, cy, cz, cx, cy, -.08], t, { hand: .0004 });
    const ko = eio(seg(t, E.T0 - .3, H.dueno)), oxW = ko < 1;
    ox.set({ x: lerp(.05, -.026, ko), y: -.052 + (oxW ? Math.abs(Math.sin(t * 5)) * .0007 : 0), rot: oxW ? bob(t, 5, .012) : 0, nod: lerp(.1, .45, ss(seg(t, H.dueno - .3, H.dueno + .4))) + bob(t, .9, .03), f: -1 });
    D.set({ x: -.054, y: -.0545, a: lerp(.3, 1.1, ss(seg(t, H.dueno - .2, H.dueno + .5))) });
    const ka = eio(seg(t, H.l07b - .9, H.senor)), asW = ka < 1;
    as.set({ x: lerp(.2, .132, ka), y: -.05 + (asW ? Math.abs(Math.sin(t * 5.5)) * .0007 : 0), rot: asW ? bob(t, 5.5, .012) : 0, nod: lerp(.15, .85, ss(seg(t, H.senor - .3, H.senor + .5))), f: -1 });
    C.set({ x: .035, y: -.0302, look: lerp(-.9, .9, ss(seg(t, H.dueno + .3, H.senor - .2))), tuck: .45, blink: blinkAt(t, .5), k: .9 });
    setL(S, cx, .08, .3, 1);
    this._f = fsOf(S, -.09);
  }, post() { return { focus: this._f, aper: 7, maxCoc: 6, bloom: blo(.3, 1.15) }; }, grade() { return { vig: .38, sat: .95 }; } };
}

// P6 tradition places them: the ox and the donkey slide in from the edges like paper pieces on sticks; the light rises one step; dolly out
export function P6(E) {
  const { H } = E, end = E.T0 + E.dur;
  const S = stage({ light: [0, .03, -.1], lightR: .14, lightCol: '#ffc98a', key: .9, keyCol: '#e8e0ff', amb: .22, ambCol: '#7a80b0', floor: .16 });
  const R = refugio(S, { pal: SLATE });
  const N = nativity(S, { animals: true, sticks: true });
  const C = clawd(S.U, { u: .0021, z: POS.clawd[1] }); S.scene.add(C.g);
  return { S, update(t) {
    const cz = lerp(.45, .52, eio(seg(t, E.T0, end))), cx = lerp(.012, .006, seg(t, E.T0, end)), cy = camY(GY.mid, cz, -.085, .33);
    aim(S.cam, [cx, cy, cz, cx, cy, -.08], t);
    const a = H.trad + .3, ko = eio(seg(t, a, a + 1.3)), ka = eio(seg(t, a + .6, a + 1.9));
    const sx = POS.ox[0] - .14, ax = POS.ass[0] + .14;
    N.place(1); N.still(t, { oxX: lerp(sx, POS.ox[0], ko), asX: lerp(ax, POS.ass[0], ka), oxN: lerp(.1, .5, ss(seg(t, a + 1.2, a + 2))), asN: lerp(.1, .55, ss(seg(t, a + 1.8, a + 2.6))) });
    N.ox.g.position.y += (1 - ko) * .002 * Math.abs(Math.sin(t * 9)); N.as.g.position.y += (1 - ka) * .002 * Math.abs(Math.sin(t * 9));
    const up = ss(seg(t, a + 1.0, a + 2.4));
    R.tone(up * .22); R.light(1 + .3 * up); setL(S, -.01, .03, lerp(.13, .2, up), lerp(.95, 1.3, up));
    const step = ss(seg(t, a + .9, a + 1.4));
    C.set({ x: lerp(.052, .03, step), y: GY.front, walk: step * 6, stride: step < 1 && step > 0 ? .4 : 0, look: lerp(1, -.6, ss(seg(t, a + 1.2, a + 2))), blink: blinkAt(t, .4), k: 1.1 });
    this._f = fsOf(S, -.09);
  }, post() { return { focus: this._f, aper: 8, maxCoc: 7, bloom: blo(.42, 1.0) }; }, grade() { return { vig: .48 }; } };
}

// —— the shepherds' field: the darkest night; sheep, three shepherds round a small fire ——
function campo(S) {
  const sky = nightSky(S, { stops: [[0, '#020309'], [.6, '#060a1c'], [1, '#141c3a']], stars: 380, starMinY: -.05, seed: 9 });
  const hill = (z, col, base, amp, len, ph, tr) => lay(S, { w: 1, h: .3, y: -.15, z, col, trans: tr, ppm: 2200, finish: { rim: .45 }, draw: x => { x.translate(0, .15); waveFill(x, { x0: -.5, x1: .5, base, amp, len, ph, peak: 1.3 }); } });
  const h1 = hill(-.15, '#1c2650', -.012, .02, .26, 1, .6), h2 = hill(-.13, '#141c44', -.032, .014, .2, 2.2, .4);
  const sheep = [];
  const sh = (x, y, z, s, f, seed) => { const q = oveja(S.U, { h: .026 * s, z, col: '#0a1124', seed }); S.scene.add(q.g); q.set({ x, y, f }); sheep.push(q); };
  sh(-.075, -.047, -.112, 1, 1, 1); sh(.07, -.046, -.112, .95, -1, 2); sh(.105, -.047, -.112, .9, 1, 4);
  const h3 = hill(-.105, '#0e1430', -.05, .004, .3, .6, .25);
  sh(-.05, -.0545, -.1, 1.05, 1, 3); sh(.075, -.0545, -.1, 1, -1, 5);
  const h4 = hill(-.095, '#060918', -.0575, .002, .25, 3, .06);
  const flame = x => { x.beginPath(); x.moveTo(-.005, -.006); x.quadraticCurveTo(-.004, .002, -.001, .008); x.quadraticCurveTo(0, .002, .002, .005); x.quadraticCurveTo(.004, 0, .005, -.006); x.closePath(); x.fill(); };
  const fire = lay(S, { w: .016, h: .02, x: .006, y: -.052, z: -.088, col: '#3a1a08', trans: 0, shadow: false, recv: false, ppm: 6000, finish: { rim: 0, under: 0 }, draw: x => { flame(x); x.fillRect(-.007, -.0075, .014, .0018); }, glowDraw: x => { x.fillStyle = '#fff'; flame(x); }, glow: 3, glowCol: '#ff9a40', glowRes: 1 });
  const ember = moon({ r: .0016, x: .006, y: -.0555, z: -.087, gain: 1.6, core: '#fff1c9', mid: '#ffb060', edge: '#ff7a30', halo: 14, haloGain: .5, haloCol: '#ff9a50' }); S.scene.add(ember);
  const mkS = (pose, x, z, f, h) => { const p = human(S.U, { h, z, pose, col: '#03050c', rim: .55 }); S.scene.add(p.g); return { p, x, f }; };
  const spots = [[-.028, -.09, 1, .074], [.036, -.091, -1, .072], [.012, -.094, -1, .068]];
  const sit = spots.map(([x, z, f, h]) => mkS('sit', x, z, f, h)), kneel = spots.map(([x, z, f, h]) => mkS('kneel', x, z, f, h));
  const h5 = hill(-.07, '#04060f', -.064, .0025, .3, 1.4, .04);
  hill(-.035, '#010206', -.08, .004, .35, 2.6, .02);
  return {
    sky, hills: [h1, h2, h3, h4, h5], sheep, fire, ember,
    pose(k, t) { for (const [arr, on] of [[sit, k < .5], [kneel, k >= .5]]) arr.forEach((s, i) => { s.p.g.visible = on; s.p.set({ x: s.x, y: -.0575, f: s.f, a: (k >= .5 ? lerp(.6, 2.2, ss((k - .5) * 2)) : .55) + bob(t, .7, .03, i) }); }); },
    fireK(k, t) { const f = k * (.85 + .15 * vnoise(t * 11)); fire.material.userData.u.uGlowLit.value = f; fire.scale.set(1, .6 + .4 * f, 1); setMoon(ember, f); },
  };
}

// P7 the field: darkest night; second silence: the fire sinks, the camera tilts up to the black sky, Clawd looks up
export function P7(E) {
  const { H } = E, end = E.T0 + E.dur;
  const S = stage({ light: [.006, -.04, -.1], lightR: .05, lightCol: '#ff9a50', key: .6, keyCol: '#a0b0e0', amb: .2, ambCol: '#4a5a90', floor: .06 });
  const F = campo(S);
  const C = clawd(S.U, { u: .0021, z: -.072 }); S.scene.add(C.g);
  const moonC = col3('#7a8cd0');
  return { S, update(t) {
    const s2 = H.sil2, tilt = eio(seg(t, s2 - .3, end + .2)), cz = lerp(.5, .48, seg(t, E.T0, end)), cy = camY(-.0575, cz, -.09, .33);
    aim(S.cam, [0, cy, cz, 0, cy + tilt * .022, -.08], t, { hand: .0004 });
    const fk = lerp(1, .3, ss(seg(t, s2 - .2, s2 + .9))); F.fireK(fk, t); F.pose(0, t);
    setL(S, .0, .0, .22, lerp(1, .7, 1 - fk), moonC); S.key.intensity = lerp(.6, .45, 1 - fk);
    const up = ss(seg(t, s2 + .1, s2 + .8));
    C.set({ x: -.046, y: -.0642, tuck: .5, look: lerp(.7, .2, up), up, blink: blinkAt(t, .3, 3.7), k: lerp(1, .8, up) });
    this._f = fsOf(S, -.085);
  }, post() { return { focus: this._f, aper: 8, maxCoc: 7, bloom: blo(.45, .95) }; }, grade() { return { vig: .6 }; } };
}

// P8 the angel's light: only light. A column comes down and lights the upper layers; the shepherds sit → kneel; Clawd shields his eyes
export function P8(E) {
  const { H } = E, end = E.T0 + E.dur;
  const S = stage({ light: [.0, .1, -.1], lightR: .1, lightCol: '#fff1c9', key: .45, keyCol: '#a0b0e0', amb: .1, ambCol: '#4a5a90', floor: .06 });
  const F = campo(S);
  const C = clawd(S.U, { u: .0021, z: -.072 }); S.scene.add(C.g);
  const ray = burst(.3, .42, '#ffe2a8'); ray.rotation.z = Math.PI; ray.position.set(.004, .2, -.1); S.add(ray);
  const warm = col3('#fff1c9');
  return { S, update(t) {
    const L0 = H.luz, k = ss(seg(t, L0, L0 + 1.1)), cz = lerp(.48, .465, seg(t, end - 1.2, end)), cy = camY(-.0575, cz, -.09, .34) + .004;
    aim(S.cam, [0, cy, cz, 0, cy + .006, -.08], t, { hand: .0003 });
    ray.userData.set(lerp(0, 1.25, k));
    F.sky.material.color.setScalar(lerp(1, 2.6, k));
    [['#1c2650', '#d8b878'], ['#141c44', '#8a6a48'], ['#0e1430', '#3a2c2a']].forEach(([a, b], i) => tint(F.hills[i], mixHex(a, b, k * (1 - i * .25))));
    setL(S, .0, lerp(.0, .06, k), lerp(.22, .26, k), lerp(.7, 1.6, k), col3('#7a8cd0').lerp(warm, k));
    S.key.intensity = lerp(.45, 1.3, k); S.key.color.copy(col3('#a0b0e0').lerp(warm, k)); S.amb.intensity = lerp(.1, .22, k);
    F.fireK(.3 * (1 - k * .5), t); F.pose(seg(t, L0 + .45, L0 + 1.4), t);
    const sh = ss(seg(t, L0 + .05, L0 + .3)) * (1 - ss(seg(t, H.l10 + .7, H.l10 + 1.6)));
    C.set({ x: -.046, y: -.0642, tuck: .5 * (1 - sh * .5), aL: sh * 2.2, look: .2, up: 1 - sh, blink: lerp(1, .2, sh), k: 1 });
    this._k = k; this._f = fsOf(S, -.085);
  }, post() { return { focus: this._f, aper: 8, maxCoc: 7, bloom: blo(lerp(.45, .6, this._k), lerp(.95, .85, this._k)) }; }, grade() { return { vig: .5, sat: 1.05 }; } };
}

// P9 "deprisa": the fastest shot; tracking with the shepherds across the hills toward Bethlehem; Clawd runs behind the last one
export function P9(E) {
  const S = stage({ light: [0, .12, -.1], lightR: .3, lightCol: '#ffe2b0', key: 1.0, keyCol: '#e0d8ff', amb: .26, ambCol: '#5a6aa8', floor: .3 });
  nightSky(S, { w: 2, stops: [[0, '#4a3c52'], [.35, '#141c3a'], [1, '#1c2852']], stars: 260 });
  houses(S, { z: -.15, col: '#2a3560', seed: 41, base: -.028, hmin: .012, hmax: .03, glow: 1.4, n: .4, x0: -.2, x1: .6, trans: .4 });
  const hill = (z, col, base, amp, len, ph, tr) => lay(S, { w: 2, h: .3, x: .5, y: -.15, z, col, trans: tr, ppm: 1600, finish: { rim: .5 }, draw: x => { x.translate(-.5, .15); waveFill(x, { x0: -.5, x1: 1.5, base, amp, len, ph, peak: 1.3 }); } });
  hill(-.12, '#141c3a', -.04, .012, .15, 1, .3);
  hill(-.1, '#0a1028', -.058, .003, .2, 2, .1);
  const P = [0, 1, 2].map(i => { const p = human(S.U, { h: .074 - i * .002, z: -.085 - i * .002, col: '#03050c', rim: .65 }); S.scene.add(p.g); return p; });
  const C = clawd(S.U, { u: .0021, z: -.07 }); S.scene.add(C.g);
  hill(-.06, '#050816', -.066, .003, .14, 3, .04);
  hill(-.035, '#010206', -.078, .006, .09, .4, .02);
  return { S, update(t) {
    const u = t - E.T0, cx = .02 + u * .085, cz = .5, cy = camY(-.0585, cz, -.085, .34);
    aim(S.cam, [cx, cy, cz, cx, cy, -.08], t, { hand: .0012, handF: 2 });
    P.forEach((p, i) => { const ph = t * 13 + i * 2.1; p.set({ x: cx + .056 - i * .033, y: -.0585 + Math.abs(Math.sin(ph)) * .0018, a: .9 + Math.sin(ph) * .6, rot: -.09 }); });
    const w = t * 16; C.set({ x: cx - .047, y: -.0655 + Math.abs(Math.sin(w)) * .002, walk: w, stride: .7, aL: .5 + .4 * Math.sin(w), aR: .5 - .4 * Math.sin(w), look: .9, rot: -.06, k: 1.1 });
    setL(S, cx, .12, .3, 1);
    this._f = fsOf(S, -.085);
  }, post() { return { focus: this._f, aper: 7, maxCoc: 7, bloom: blo(.4, 1.0) }; }, grade() { return { vig: .42 }; } };
}

// P10 SIGNATURE: the shepherds reach the shelter; on "lo hallaron" its paper walls part, layer by layer, and the light from the field pours through to the manger
export function P10(E) {
  const { H } = E, end = E.T0 + E.dur;
  const S = stage({ light: [0, .03, -.1], lightR: .14, lightCol: '#ffc98a', key: 1.0, keyCol: '#e8e0ff', amb: .22, ambCol: '#7a80b0', floor: .16 });
  const R = refugio(S, { pal: SLATE });
  const N = nativity(S, { animals: true });
  const sp = [[-.052, -.066, 1, .072], [.068, -.067, -1, .07]].map(([x, z, f, h]) => { const st = human(S.U, { h, z, pose: 'stand', col: '#04060e', rim: .7 }), kn = human(S.U, { h, z, pose: 'kneel', col: '#04060e', rim: .7 }); S.scene.add(st.g, kn.g); return { st, kn, x, f }; });
  const C = clawd(S.U, { u: .0022, z: -.055 }); S.scene.add(C.g);
  const gold = col3('#ffd79a'), cool = col3('#ffc98a');
  return { S, update(t) {
    const a = H.halla, o = i => eio(seg(t, a + i * .25, a + 1.0 + i * .25)) * .2;
    R.open([o(2), o(1), o(0)]);
    const wash = ss(seg(t, a + .1, a + 1.3));
    R.glow.visible = wash > .001; R.glow.material.color.setScalar(.1 + 1.1 * wash); R.sky.visible = wash < .999;
    R.tone(.22 + .78 * wash, SLATE); R.light(1.2 + wash);
    const cz = lerp(.56, .43, eio(seg(t, E.T0, end))), cx = .006, cy = camY(GY.mid, cz, -.085, .33);
    aim(S.cam, [cx, cy, cz, cx, cy, -.08], t, { hand: .0004 });
    N.place(1); N.still(t);
    for (const n of [N.M, N.J, N.ox, N.as]) for (const c of n.g.children) tint(c, mixHex('#04060e', '#1a0f06', wash));
    const arrive = eo(seg(t, E.T0, a - .1)), kneel = t > a + .5;
    sp.forEach((s, i) => { const x = lerp(s.x - s.f * .05, s.x, arrive), ph = t * 11 + i; s.st.g.visible = !kneel; s.kn.g.visible = kneel; s.st.set({ x, y: -.0625 + (arrive < 1 ? Math.abs(Math.sin(ph)) * .0015 : 0), a: arrive < 1 ? .8 + Math.sin(ph) * .5 : .3, f: s.f }); s.kn.set({ x, y: -.0625, a: lerp(.8, 2.1, ss(seg(t, a + .5, a + 1.3))), f: s.f }); });
    const cw = eo(seg(t, E.T0, a - .2)), ph = t * 12;
    C.set({ x: lerp(-.08, -.027, cw), y: -.0655 + (cw < 1 ? Math.abs(Math.sin(ph)) * .0012 : 0), walk: cw < 1 ? ph : 0, stride: cw < 1 ? .5 : 0, look: .9, blink: t > a + .6 ? blinkAt(t, 0, 1.6) * .9 : 1, k: lerp(1.1, .6, wash) });
    setL(S, .002, .02, lerp(.14, .5, wash), lerp(1, 1.8, wash), cool.clone().lerp(gold, wash));
    S.key.intensity = lerp(1, 1.6, wash); S.amb.intensity = lerp(.22, .26, wash); S.amb.color.copy(col3('#7a80b0').lerp(col3('#c0a080'), wash));
    this._w = wash; this._f = fsOf(S, -.085);
  }, post() { return { focus: this._f, aper: 8, maxCoc: 8, bloom: blo(.4, 1.0) }; }, grade() { return { vig: lerp(.5, .32, this._w), sat: 1.05 }; } };
}

// the shelter all in gold (P11, P12, cover): same frame as P1, everyone present
export function goldShelter(S, o = {}) {
  const R = refugio(S, { pal: GOLD }); R.tone(1, GOLD); R.sky.visible = false; R.glow.visible = true; R.open(o.open || [0, 0, 0]); R.light(2);
  const N = nativity(S, { animals: true, col: '#1a0f06', rim: .85, glow: 1.2 });
  const sp = [[-.06, -.068, 1, .07], [.072, -.069, -1, .068]].map(([x, z, f, h]) => { const p = human(S.U, { h, z, pose: 'kneel', col: '#140b04', rim: .85 }); S.scene.add(p.g); p.set({ x, y: -.0625, a: .9, f }); return p; });
  return { R, N, sp };
}
export const goldStage = () => stage({ light: [.01, .03, -.1], lightR: .3, lightCol: '#ffd79a', key: 1.6, keyCol: '#ffe0b0', amb: .24, ambCol: '#c0a080', floor: .24 });

// P11 everything in gold: the echo of P1, slow dolly out (the film's breath)
export function P11(E) {
  const end = E.T0 + E.dur;
  const S = goldStage();
  const G = goldShelter(S);
  const C = clawd(S.U, { u: .0021, z: POS.clawd[1], glow: .4 }); S.scene.add(C.g);
  return { S, update(t) {
    const cz = lerp(.42, .5, eio(seg(t, E.T0, end))), cx = -.008, cy = camY(GY.mid, cz, -.085, .34);
    aim(S.cam, [cx, cy, cz, cx, cy, -.08], t, { hand: .0003 });
    G.N.place(1, t); G.N.still(t); G.sp.forEach((p, i) => { p.arm.rotation.z = .9 + bob(t, .6, .04, i); });
    C.set({ x: POS.clawd[0], y: GY.front, look: .85, blink: blinkAt(t, .9, 3.6), k: .8 });
    this._f = fsOf(S, -.085);
  }, post() { return { focus: this._f, aper: 8, maxCoc: 7, bloom: blo(.38, 1.05) }; }, grade() { return { vig: .32, sat: 1.06 }; } };
}

// P12 Clawd to camera: the golden manger out of focus behind; arms open at mid height on the question; holds to the end
export function P12(E) {
  const { H } = E, end = E.T0 + E.dur;
  const S = goldStage();
  const G = goldShelter(S);
  const C = clawd(S.U, { u: .0034, z: -.05, glow: .3 }); S.scene.add(C.g);
  return { S, update(t) {
    const cz = lerp(.33, .315, seg(t, E.T0, end)), cx = -.002, cy = camY(GY.front, cz, -.05, .3);
    aim(S.cam, [cx, cy, cz, cx, cy, -.08], t, { hand: .0004 });
    G.N.place(1, t); G.N.still(t);
    const open = ss(seg(t, H.cta + .2, H.cta + .8));
    C.set({ x: -.002, y: GY.front, look: lerp(.5, 0, ss(seg(t, E.T0, E.T0 + .6))), aL: open * .9, aR: open * .9, blink: blinkAt(t - E.T0, .5, 2.8), k: 1 });
    this._f = fsOf(S, -.05);
  }, post() { return { focus: this._f, aper: 14, maxCoc: 11, bloom: blo(.36, 1.05) }; }, grade() { return { vig: .32 }; } };
}
