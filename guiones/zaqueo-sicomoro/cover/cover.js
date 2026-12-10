// Cover: the instant of P6 — the corridor of light open between the leaf bands, from the foot of the trunk up to the branch; Zaqueo on the
// branch, in profile, lit, looking down; Jesús small at the foot of the trunk, head raised; Clawd big in front on a low branch, lit by the
// edge of the corridor, his glow on, looking up at Zaqueo. Same paper engine and pieces as the film; God is only light.
// The brightest part stays below and right of the title; the lower 20 % is street and roots in shadow (the apps' buttons go there).
import * as THREE from 'three';
import { Pipe } from '../src/post.js';
import { stage, aim } from '../src/stage.js';
import { mk, clawd } from '../src/actors.js';
import { presentSet, PAL, G, YB, JX, ZX, TX, Z, mixc, sitY } from '../src/shots.js';

const Q = new URLSearchParams(location.search), SSAA = +(Q.get('ssaa') || 2), W = 1080, H = 1920;
window.DUR = 1;
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.setPixelRatio(SSAA); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const pipe = new Pipe(renderer, W, H, SSAA);
await Promise.all([document.fonts.load('900 40px Cinzel', '¿ÁÓ'), document.fonts.load('800 40px Cinzel', 'A')]);

const HIT = { detiene: 3.79 };
const S = stage({ light: [-.004, -.01, -.15], lightR: .2, lightCol: '#ffe2a8', key: 1.2, keyCol: '#ffe6bc', amb: .26, ambCol: '#a08a6a', floor: .3 });
const T = presentSet(S, PAL.dusk, HIT);
T.Wd.paint(PAL.dark, PAL.gold, .35); T.Wd.sky.material.color.setScalar(.85);
T.Wd.bands.forEach((b, i) => { b.open(.035 + i * .004, .05 + i * .004, .003, .06); b.tint(mixc(PAL.dark.band[i], PAL.gold.band[i], .42 + i * .04)); });
T.J.set({ x: JX, y: G, rot: -.1, a: .05 }); T.J.g.scale.x = -1;
T.Zq.set({ x: ZX, y: YB, a: 2.95 }); T.Zq.g.children[2].rotation.z = 2.0;
T.cor.position.set(-.004, -.024, Z.jesus - .0015); T.cor.userData.set(1.7, 1); T.halo.userData.set(1.3);
T.C.g.visible = false;
S.U.uBeamO.value.set(-.004, -.05, 2.2); S.U.uBeamD.value.set(Math.PI / 2, .03, .2);
// a low branch in front, and Clawd sitting on it
const LZ = -.066, LY = G + .022, CXc = -.052;
S.add(mk(S.U, { w: .14, h: .03, x: -.06, y: LY - .004, z: LZ - .002, col: '#3a2e22', trans: .05, ppm: 4000, finish: { rim: 1, rimPx: 5, under: .35, rimCol: 'rgba(255,220,150,1)' }, draw: x => {
  x.lineCap = 'round'; x.lineWidth = .011; x.beginPath(); x.moveTo(-.075, -.008); x.quadraticCurveTo(-.01, .006, .05, .004); x.stroke(); } }));
const C = clawd(S.U, { u: .0042, z: LZ, glow: .7 }); S.scene.add(C.g);
C.set({ x: CXc, y: sitY(LY, .0042), look: .7, rot: -.04, aR: .6, k: 1.3 });
const cz = .63, CXa = -.03, cy = YB - (.5 - .42) * .4617 * (cz - Z.tree);
aim(S.cam, [CXa, cy, cz, CXa, cy, Z.tree], 0, { hand: 0 });

window.render = () => {
  pipe.shot(S.scene, S.cam, { focus: S.cam.position.z - Z.zaq, aper: 1.6, maxCoc: 3, bloom: { strength: .45, radius: .6, threshold: .95 } }, pipe.rtA);
  pipe.final({ vig: .45, sat: 1.02, contrast: .1, lift: [.008, .005, 0], gain: [1.04, 1, .93] });
};
window.READY = true;
