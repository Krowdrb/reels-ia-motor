// Cover: the hook. A very small king on a very large throne, backlit by the tall window; Clawd, large, stands beside it.
import * as THREE from 'three';
import { Pipe } from '../src/post.js';
import { stage, aim } from '../src/stage.js';
import { skyPanel } from '../src/paper.js';
import { mk, cut, clawd, colonnade, throne, childFront, waveFill } from '../src/actors.js';

const Q = new URLSearchParams(location.search), SSAA = +(Q.get('ssaa') || 2), W = 1080, H = 1920;
window.DUR = 1;
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.setPixelRatio(SSAA); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const pipe = new Pipe(renderer, W, H, SSAA);
await Promise.all([document.fonts.load('900 40px Cinzel', 'NIÑO REY'), document.fonts.load('800 40px Cinzel', 'EL')]);

const S = stage({ light: [-.02, -.01, -.1], lightR: .13, lightCol: '#ffd890', key: 1.15, keyCol: '#ffe8c8', amb: .34, ambCol: '#7a80b0', floor: .25 }), lay = o => S.add(mk(S.U, o)), G = -.062, X = -.024;
S.add(skyPanel({ w: .4, h: .4, z: -.2, stops: [[0, '#ffe0a0'], [.6, '#ffd48a'], [1, '#e8a860']] }));
lay({ w: .6, h: .44, y: .1, z: -.165, col: '#3c4270', trans: .4, ppm: 3000, finish: { rim: .45 }, draw: x => { x.translate(0, -.1); x.fillRect(-.3, -.12, .6, .44); x.fillStyle = '#828282'; for (let y = G; y < .32; y += .016) x.fillRect(-.3, y, .6, .0007);
  cut(x, () => { x.fillRect(X - .038, G - .01, .076, .076); x.beginPath(); x.ellipse(X, G + .066, .038, .033, 0, 0, 7); x.fill(); }); x.fillStyle = '#9a9a9a'; for (const s of [-1, 1]) x.fillRect(X + s * .013 - .0006, G, .0012, .11); for (const y of [-.025, .006]) x.fillRect(X - .038, y, .076, .0011); } });
S.add(colonnade(S.U, { xs: [X - .062, X + .064], y0: G - .006, y1: .16, cw: .011, z: -.135, col: '#4e5588', trans: .3, w: .6, ppm: 3000 }));
for (const [w, y, z] of [[.092, .012, -.112], [.112, .008, -.098], [.6, .004, -.088]]) lay({ w, h: .06, x: w > .5 ? 0 : X, y: G + y - .03, z, col: '#5a4c5e', trans: .12, ppm: 3000, finish: { rim: .7, rimPx: 4, under: .3 }, draw: x => x.fillRect(-w / 2, -.03, w, .06) });
const T = throne(S.U, { w: .062, h: .084, col: '#a5865a' }); T.g.position.set(X, G + .012, -.106); S.scene.add(T.g);
const K = childFront(S.U, { h: .046, z: -.1015, col: '#080a16', rim: .85, crownCol: '#f0bc50' }); S.scene.add(K.g); K.set({ x: X, y: G + .012 + T.seatY + .0032, swing: .25, t: .5 });
const C = clawd(S.U, { u: .0036, z: -.06, glow: .5 }); S.scene.add(C.g); C.set({ x: .035, y: G - .007, look: -.9, aL: 1.0, aR: .2, k: 1.15 });
lay({ w: .6, h: .4, y: -.2, z: -.045, col: '#070811', trans: .02, ppm: 1800, finish: { rim: .4 }, draw: x => { x.translate(0, .2); waveFill(x, { x0: -.3, x1: .3, base: G - .02, amp: .003, len: .3, ph: 2, peak: 1.3 }); } });
aim(S.cam, [0, -.002, .5, 0, -.002, -.08], 0, { hand: 0 });

window.render = () => { pipe.shot(S.scene, S.cam, { focus: S.cam.position.z + .09, aper: 5, maxCoc: 4, bloom: { strength: .36, radius: .6, threshold: 1.05 } }, pipe.rtA); pipe.final({ vig: .48, sat: 1.05 }); };
window.READY = true;
