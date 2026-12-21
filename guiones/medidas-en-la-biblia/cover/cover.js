// Cover: Og's empty iron bed (9 cubits) fills the width of the stone hall; Clawd, half a metre tall, stands lit in front of it. Same paper engine, same scale as S6. The lower 20 % stays dark floor.
import * as THREE from 'three';
import { Pipe } from '../src/post.js';
import { stage } from '../src/stage.js';
import { clawd } from '../src/actors.js';
import { hall, frame, footShade, halo } from '../src/shots.js';

const Q = new URLSearchParams(location.search), SSAA = +(Q.get('ssaa') || 2), W = 1080, H = 1920;
window.DUR = 1;
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.setPixelRatio(SSAA); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const pipe = new Pipe(renderer, W, H, SSAA);
await Promise.all([document.fonts.load('900 40px Cinzel', 'GIGANTE'), document.fonts.load('800 40px Cinzel', 'CAMA DE')]);

const S = stage({ light: [.02, .06, -.3], lightR: .16, lightCol: '#c8d4f4', key: 1.3, keyCol: '#eef0ff', amb: .46, ambCol: '#9aa2ba', floor: .16 });
const R = hall(S, { bedYaw: .5, bx: .008, bz: -.05, win: false }); R.rim.intensity = 2.0;
const C = clawd(S.U, { u: .0019, z: .062, glow: .5 }); S.scene.add(C.g);
C.set({ x: -.026, y: 0, look: .7, lookY: 1, aL: 0, aR: 1.5, k: 1 });
const pool = halo(S, .06, '#ffc890', { x: -.026, y: .001, z: .062, k: .35 }); pool.rotation.x = -Math.PI / 2;
const shade = footShade(S, .85, .74);
frame(S, 0, [.0, .075, .665], 0, .062, { f: .7, hand: 0 }); shade();
S.key.position.set(0, .42, .36); S.key.target.position.set(0, .02, -.03);

window.render = () => {
  pipe.shot(S.scene, S.cam, { focus: S.cam.position.z - .03, aper: 2, maxCoc: 3, bloom: { strength: .36, radius: .6, threshold: 1.0 } }, pipe.rtA);
  pipe.final({ vig: .5, sat: 1.02, contrast: .16 });
};
window.READY = true;
