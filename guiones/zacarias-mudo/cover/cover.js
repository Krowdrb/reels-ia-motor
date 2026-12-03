// Cover: the instant of S5. The holy place in violet; to the right of the altar the line of light cuts every layer; Zacarías in profile before it,
// the edge of his face in gold; the smoke lit from behind. Clawd large in front, low left (above the bottom 20 %), looking toward the light.
// The hook sits on the dark veil at the top; the line of light stays to the right, never behind the letters.
import * as THREE from 'three';
import { Pipe } from '../src/post.js';
import { stage } from '../src/stage.js';
import { aim } from '../src/stage.js';
import { sanctuary, zacarias, witness, TEMPLE, G, ZX, ZZ, RX, camY } from '../src/shots.js';

const Q = new URLSearchParams(location.search), SSAA = +(Q.get('ssaa') || 2), W = 1080, H = 1920;
window.DUR = 1;
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.setPixelRatio(SSAA); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const pipe = new Pipe(renderer, W, H, SSAA);
await Promise.all([document.fonts.load('900 40px Cinzel', 'MUDO'), document.fonts.load('800 40px Cinzel', 'A'), document.fonts.load('italic 500 40px Playfair', 'Lucas')]);

const S = stage({ ...TEMPLE, light: [RX, G + .1, -.12], lightR: .18, lightCol: '#fff0d0' });
const R = sanctuary(S);
R.smoke(3.0); R.lamps(.9, 0); R.coals(.6, 0); R.gabriel([1, 1, 1, 1, 1], 1.1); R.warm(.8);
const L = S.U; L.uLight.value.set(RX, G + .1, -.12); L.uLightR.value = .18; L.uLit.value = 1.8;
const Z = zacarias(S); Z.set({ x: ZX + .01, y: G, a: .45, rot: .02 }); Z.lit(1.7, '#ffe6b0');
const C = witness(S, { u: .0031, z: -.084, glow: .5 });
C.set({ x: -.027, y: G, look: .8, k: .7 });
const d = .5, cx = -.002, cy = camY(G, .76, d);
aim(S.cam, [cx, cy, ZZ + d, cx, cy, ZZ], 0, { hand: 0 });

window.render = () => {
  pipe.shot(S.scene, S.cam, { focus: S.cam.position.z - ZZ, aper: 5, maxCoc: 4, bloom: { strength: .45, radius: .6, threshold: .95 } }, pipe.rtA);
  pipe.final({ vig: .5, sat: .98, lift: [.004, 0, .02], gain: [1.02, .98, 1.02] });
};
window.READY = true;
