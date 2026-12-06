// Cover: «¿El buey y la mula?» — Clawd big in front, looking at the golden manger; Mary kneeling behind; the ox and the donkey at the sides; light from above. God is only light.
import * as THREE from 'three';
import { Pipe } from '../src/post.js';
import { stage, aim } from '../src/stage.js';
import { burst } from '../src/paper.js';
import { clawd } from '../src/actors.js';
import { refugio, nativity, NIGHT, POS } from '../src/shots.js';

const Q = new URLSearchParams(location.search), SSAA = +(Q.get('ssaa') || 2), W = 1080, H = 1920;
window.DUR = 1;
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.setPixelRatio(SSAA); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const pipe = new Pipe(renderer, W, H, SSAA);
await Promise.all([document.fonts.load('900 40px Cinzel', '¿ÍA'), document.fonts.load('800 40px Cinzel', 'A')]);

const S = stage({ light: [.012, -.01, -.1], lightR: .1, lightCol: '#ffd79a', key: 1.2, keyCol: '#ffe0b0', amb: .2, ambCol: '#8a86a8', floor: .1 });
const R = refugio(S, { pal: NIGHT }); R.tone(.32); R.light(1.6);
const N = nativity(S, { animals: true, col: '#05050a', rim: .9, glow: 1.6 });
N.place(1); N.still(0, { oxX: -.072, oxN: .35 });
const C = clawd(S.U, { u: .0033, z: -.05, glow: .4 }); S.scene.add(C.g);
C.set({ x: -.026, y: -.0625, look: .9, aL: 0, aR: 0, k: 1 });
const ray = burst(.16, .3, '#ffd79a'); ray.rotation.z = Math.PI; ray.position.set(.013, .16, -.09); ray.userData.set(.9); S.add(ray);
const cz = .45, cy = -.0625 + .4617 * (cz + .05) * (.5 - .27);
aim(S.cam, [-.004, cy, cz, -.004, cy, -.08], 0, { hand: 0 });

window.render = () => {
  pipe.shot(S.scene, S.cam, { focus: S.cam.position.z + .07, aper: 6, maxCoc: 5, bloom: { strength: .42, radius: .6, threshold: 1.0 } }, pipe.rtA);
  pipe.final({ vig: .5, sat: 1.06 });
};
window.READY = true;
