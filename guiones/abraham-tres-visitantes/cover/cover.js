// Cover: the instant of S1 a little later. From inside the tent, the dark frame of the door; Abraham already out of the threshold, mid-run,
// his contour burning white; ahead, in the white haze, the three figures of light. Clawd large in front, low left, running after him.
// The hook sits on the dark awning at the top; the bottom 20 % is the dark floor (empty).
import * as THREE from 'three';
import { Pipe } from '../src/post.js';
import { aim } from '../src/stage.js';
import { _S1, camY, G } from '../src/shots.js';

const Q = new URLSearchParams(location.search), SSAA = +(Q.get('ssaa') || 2), W = 1080, H = 1920;
window.DUR = 1;
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.setPixelRatio(SSAA); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const pipe = new Pipe(renderer, W, H, SSAA);
await Promise.all([document.fonts.load('900 40px Cinzel', 'AÑOS'), document.fonts.load('800 40px Cinzel', 'A'), document.fonts.load('italic 500 40px Playfair', 'Génesis')]);
const TL = await (await fetch('../timeline.json')).json();

const E = { H: { ...TL.HIT, titulo: 99 }, T0: 0, dur: TL.SHOTS[1][1], cu: .0032 };
const sh = _S1(E);
const t = 3.3;
sh.update(t);
const d = .44, cx = .0, cy = camY(G, .71, d);
aim(sh.S.cam, [cx, cy, -.05 + d, cx, cy, -.05], 0, { hand: 0 });
sh.C.g.position.z = -.041;
sh.C.set({ x: -.027, y: G - .002, walk: .4, stride: .25, aL: .6, aR: .4, look: 1, k: 1.1 });
[.009, .022, .035].forEach((x, i) => sh.F[i].set({ x, y: G, k: .6, s: .9 }));
sh.Arun.set({ x: -.009, y: G - .002, rot: -.12, a: 1.1 });
const U = sh.S.U; U.uLight.value.set(.008, G + .03, -.1); U.uLightR.value = .06; U.uLit.value = 1.0;

window.render = () => {
  pipe.shot(sh.S.scene, sh.S.cam, { focus: sh.S.cam.position.z + .05, aper: 3, maxCoc: 3, bloom: { strength: .3, radius: .6, threshold: 1.1 } }, pipe.rtA);
  pipe.final({ vig: .5, sat: 1, contrast: .12, lift: [.006, .003, .012], gain: [1.02, 1, .98] });
};
window.READY = true;
