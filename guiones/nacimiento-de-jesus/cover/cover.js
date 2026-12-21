// Cover «NO HABÍA LUGAR»: Clawd big in the foreground, in the dark, looking at the shelter where one small light has come on: the manger, Mary and Joseph.
// Same paper engine and the same shelter as the film (P4). The child is only a small bundle of light. The lower 20 % is dark, empty ground.
import * as THREE from 'three';
import { Pipe } from '../src/post.js';
import { stage, aim } from '../src/stage.js';
import { clawd } from '../src/actors.js';
import { shelter, glow, camY, SH, G } from '../src/shots.js';

const Q = new URLSearchParams(location.search), SSAA = +(Q.get('ssaa') || 2), W = 1080, H = 1920;
window.DUR = 1;
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.setPixelRatio(SSAA); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const pipe = new Pipe(renderer, W, H, SSAA);
await Promise.all([document.fonts.load('900 40px Cinzel', 'LUGAR'), document.fonts.load('800 40px Cinzel', 'HABÍA')]);

const S = stage({ light: [0, 0, -.1], lightR: .12, lightCol: '#ffd08a', key: .6, keyCol: '#b8c4f4', amb: .42, ambCol: '#5a6ab0', floor: .06 });
const N = shelter(S); N.tone(.16); N.light(1, 0); S.U.uLightR.value = .12;
N.M.set({ x: SH.maria, y: G, a: .95 }); N.J.set({ x: SH.jose, y: G, a: .5, f: -1 }); N.P.nino.position.y = N.P.top;
const wide = glow(.34, .3, '#ffc878', 2); wide.position.set(SH.manger, G + .03, -.125); wide.userData.set(.35); S.add(wide);
const cx = -.026, cz = .66, cy = camY(G, cz + .085, .345); aim(S.cam, [cx, cy, cz, cx, cy, -.08], 0, { hand: 0 });
// Clawd near the camera on the left; his feet at 25 % from the bottom
const ZC = .2, d = cz - ZC, C = clawd(S.U, { u: .0029, z: ZC, glow: .62 }); S.scene.add(C.g);
C.set({ x: cx - .26 * d * .21, y: cy - .4617 * d * .25, look: .95, up: .25, k: 1 });

window.render = () => {
  pipe.shot(S.scene, S.cam, { focus: d + .12, aper: 2.5, maxCoc: 4 * SSAA / 2, bloom: { strength: .46, radius: .6, threshold: .92 } }, pipe.rtA);
  pipe.final({ vig: .5, sat: 1.05 });
};
window.READY = true;
