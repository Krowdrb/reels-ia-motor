// Cover: the instant of P10: the ring of 300 lights around the dark valley, the night sheets already lit warm; on the crest, men standing with the
// torch in one hand and the horn up in the other, the broken jar halves at their feet. Clawd big in front on the left, crouched by a jar just split
// in two, lit from the front by its torch, looking at the ring. Same paper engine and pieces as the film. The lower 20 % stays dark crest.
import * as THREE from 'three';
import { Pipe } from '../src/post.js';
import { stage, aim } from '../src/stage.js';
import { clawd, mk, jarHalves } from '../src/actors.js';
import { valley, lamps, glow, bearer, PAL, ZV } from '../src/shots.js';

const Q = new URLSearchParams(location.search), SSAA = +(Q.get('ssaa') || 2), W = 1080, H = 1920;
window.DUR = 1;
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.setPixelRatio(SSAA); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const pipe = new Pipe(renderer, W, H, SSAA);
await Promise.all([document.fonts.load('900 40px Cinzel', '0Y'), document.fonts.load('800 40px Cinzel', 'A')]);

const S = stage({ light: [0, .01, -.25], lightR: .3, lightCol: '#ffd598', key: 1.1, keyCol: '#ffe2b8', amb: .34, ambCol: '#c8a87c', floor: .4 });
const V = valley(S, PAL.night); V.paint(.8);
V.sky.material.color.set('#c9a070').multiplyScalar(.55);   // the sky stays dark behind the letters
aim(S.cam, [0, .17, .78, 0, .01, -.2], 0, { hand: 0 });
S.cam.updateMatrixWorld();
const at = (fx, fy, z) => { const v = new THREE.Vector3(fx * 2 - 1, 1 - fy * 2, .5).unproject(S.cam), o = S.cam.position, k = (z - o.z) / (v.z - o.z); return new THREE.Vector3(o.x + (v.x - o.x) * k, o.y + (v.y - o.y) * k, z); };
const men = [];
for (let i = 0; i < 7; i++) { const b = bearer(S, { x: -.105 + i * .034, y: -.002, z: ZV.men + (i % 2) * .0008, h: .05, col: PAL.lit.sil }); b.set({ aH: 2.1, br: 1, lit: 1 }); men.push(b); }
lamps(S, V.ring.filter(p => p.z < -.07), { size: .0085, core: 1.6, halo: .8 }).set(0, 1.15);
lamps(S, V.embers, { size: .0045, c0: '#d09a6a', c1: '#6a4a32', core: .7, halo: .6 }).set(0, .8);
const big = glow(.5, .3, '#ffcf86', 1.6); big.position.set(0, .02, -.2); big.userData.set(.5); S.add(big);
// foreground: a dark rock ledge close to the camera, Clawd crouched on it beside a jar just split, its torch burning
const ZC = .3, u = .0032, g = at(.33, .78, ZC);
S.add(mk(S.U, { w: .4, h: .2, x: g.x, y: g.y - .1 + .0005, z: ZC + .004, col: '#100c0a', trans: .03, finish: { rim: .6, rimPx: 4 }, draw: c => { c.beginPath(); c.moveTo(-.2, -.1); c.lineTo(-.2, .096); for (let x = -.2; x <= .2; x += .004) c.lineTo(x, .098 + .0012 * Math.sin(x * 300)); c.lineTo(.2, -.1); c.closePath(); c.fill(); } }));
const C = clawd(S.U, { u, z: ZC, glow: .7 }); S.scene.add(C.g);
C.set({ x: g.x, y: g.y, tuck: .3, look: .45, rot: -.03, aR: .25, k: 1.3 });
const jx = g.x + u * 15, J = jarHalves(S.U, { h: .022, z: ZC - .001, col: '#9a7650' }); S.add(J.L); S.add(J.R);
J.L.position.set(jx - .0066 - .004, g.y - .001, ZC - .001); J.L.rotation.z = 1.25; J.R.position.set(jx + .0066 + .004, g.y - .001, ZC - .001); J.R.rotation.z = -1.3;
const fl = mk(S.U, { w: .008, h: .016, x: jx, y: g.y + .007, z: ZC - .0005, col: '#fff1d0', trans: .9, shadow: false, recv: false, finish: { rim: 0, under: 0, grain: false },
  draw: c => { c.beginPath(); c.moveTo(0, -.007); c.bezierCurveTo(.004, -.003, .003, .003, 0, .008); c.bezierCurveTo(-.003, .003, -.004, -.003, 0, -.007); c.fill(); },
  glowDraw: c => { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, 0, .0028, .0065, 0, 0, 7); c.fill(); }, glow: 3, glowCol: '#ffe6b0' }); S.add(fl);
const stick = mk(S.U, { w: .003, h: .01, x: jx, y: g.y - .002, z: ZC - .0004, col: '#1a1410', trans: .05, finish: { rim: .4 }, draw: c => c.fillRect(-.0007, -.005, .0014, .01) }); S.add(stick);
const fg = glow(.05, .05, '#ffd27a', 2); fg.position.set(jx, g.y + .006, ZC + .002); fg.userData.set(1.1); S.add(fg);
S.U.uLight.value.set(0, .01, -.25);

window.render = () => {
  pipe.shot(S.scene, S.cam, { focus: S.cam.position.z - ZC, aper: 1.2, maxCoc: 4, bloom: { strength: .45, radius: .6, threshold: .9 } }, pipe.rtA);
  pipe.final({ vig: .5, sat: 1.02, contrast: .1, lift: [.006, .004, 0], gain: [1.04, 1, .92] });
};
window.READY = true;
