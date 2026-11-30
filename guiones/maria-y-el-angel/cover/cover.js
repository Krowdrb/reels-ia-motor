// Cover: the instant of S4. The room in indigo, the door open at the left and the column of light standing in the doorway, its light across the floor
// to María, seated and veiled, in profile, her head lifted toward the light. Clawd large in front, low right (above the bottom 20 %), three-quarters
// toward the light, his glow low. The hook sits on the dark upper wall and roof; the column stays to one side, never behind the letters.
import * as THREE from 'three';
import { Pipe } from '../src/post.js';
import { stage, aim } from '../src/stage.js';
import { room, maria, witness, PAL, G, camY, DOOR, MZ, NIGHT_IN } from '../src/shots.js';

const Q = new URLSearchParams(location.search), SSAA = +(Q.get('ssaa') || 2), W = 1080, H = 1920;
window.DUR = 1;
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.setPixelRatio(SSAA); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const pipe = new Pipe(renderer, W, H, SSAA);
await Promise.all([document.fonts.load('900 40px Cinzel', 'ÍA'), document.fonts.load('800 40px Cinzel', 'A'), document.fonts.load('italic 500 40px Playfair', 'Lucas')]);

const S = stage({ ...NIGHT_IN, key: 1.4 });
const R = room(S);
R.paint(PAL.night, PAL.warm, 0, [1, 1, 1, 1, .8, 1], [0, .55, .7, .8, .6, .4]);
R.door(1); R.light(1.3); R.floorLine.userData.set(1.1); R.lamp(.9, 0); R.lean(.15);
const L = S.U; L.uLight.value.set(DOOR.x, G + .04, -.2); L.uLightR.value = .17; L.uLit.value = 1.6; L.uLightCol.value.set('#ffe6c0');
const M = maria(S); M.put({ x: -.002, rot: -.07, a: .55 }); M.rim(1.4);
const C = witness(S, { u: .0029, z: -.072, glow: .5 });
C.set({ x: .036, y: G - .004, look: -.75, k: .55, aL: 0, aR: 0 });
const d = .5, cx = .011, cy = camY(G, .735, d);
aim(S.cam, [cx, cy, MZ + d, cx, cy, MZ], 0, { hand: 0 });

window.render = () => {
  pipe.shot(S.scene, S.cam, { focus: S.cam.position.z + .1, aper: 5, maxCoc: 4, bloom: { strength: .45, radius: .6, threshold: .95 } }, pipe.rtA);
  pipe.final({ vig: .5, sat: 1.04 });
};
window.READY = true;
