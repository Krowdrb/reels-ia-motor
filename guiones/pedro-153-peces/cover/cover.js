// Cover: the instant of S9. Dawn on the shore of the lake; Pedro, leaning back, pulls the rope; the full net comes out of the water in three lit sheets,
// a cream-gold fish in every mesh; behind it the dawn. Clawd big in front, lower left (above the bottom 20 %), three-quarter toward the net, amazed, not
// touching it. The high sky is darkened to a deep mauve so the cream letters read; the net and the sun stay below the letters. No subtitles.
import * as THREE from 'three';
import { Pipe } from '../src/post.js';
import { stage, aim } from '../src/stage.js';
import { burst } from '../src/paper.js';
import { clawd, human, rope } from '../src/actors.js';
import { skies, beach, triNet, wave, face, NZ, G, YH, RIM, SILW } from '../src/shots.js';

const Q = new URLSearchParams(location.search), SSAA = +(Q.get('ssaa') || 2), W = 1080, H = 1920;
window.DUR = 1;
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.setPixelRatio(SSAA); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const pipe = new Pipe(renderer, W, H, SSAA);
await Promise.all([document.fonts.load('900 40px Cinzel', 'ÓA'), document.fonts.load('800 40px Cinzel', 'A')]);

const S = stage({ light: [.012, -.005, -.3], lightR: .3, lightCol: '#ffd88f', key: 1.2, keyCol: '#ffe8c8', amb: .4, ambCol: '#a08478', floor: .35 });
skies(S, ['cover']); const Bc = beach(S, { pal: 'gold', frontY: G - .04 }); Bc.paint('morn', 'gold', .75);
const sun = burst(.5, .36, '#ffd88f'); sun.position.set(.014, YH - .012, -.3); sun.userData.set(.85); S.add(sun);
const N3 = triNet(S, { z: .0 });
N3.forEach((N, i) => N.set({ x: .014 + [-.005, 0, .005][i], y: [.024, .018, .012][i], z: NZ[i] + [-.006, 0, .007][i], s: 1 + [-.02, 0, .03][i], fill: 1, lit: [.75, .9, 1][i], strings: .15, k: 1.05, fishK: 1, rot: [.012, 0, -.014][i] }));
wave(S, -.058, '#2e2016', G - .006, .0012, .13, 2.6, .05, { w: .7, rim: .5, rimCol: RIM.gold, peak: 1 });
const Pe = human(S.U, { h: .062, z: -.054, pose: 'stand', col: SILW, rim: .7, edge: '#ffd9a0' }); S.scene.add(Pe.g);
Pe.set({ x: -.044, y: G - .004, rot: .26, a: 1.0 }); face(Pe, 1); Pe.lit(1.1, '#ffd9a0');
const R = rope(S.U, { z: -.0545, col: '#e8dcc0', w: .001 }); S.add(R.m);
Pe.g.updateMatrixWorld(); const ar = Pe.arm.rotation.z, hd = new THREE.Vector3(.062 * .37 * Math.sin(ar), .062 * (.74 - .37 * Math.cos(ar)), 0).applyMatrix4(Pe.g.matrixWorld);
R.set([hd.x, hd.y], [N3[2].g.position.x - .03, N3[2].g.position.y - .004]);
const C = clawd(S.U, { u: .0032, z: -.04, glow: .5 }); S.scene.add(C.g);
C.set({ x: -.034, y: G - .02, look: .7, aL: .5, aR: 1.25, rot: -.04, blink: 1, k: 1.1 });
// the camera: low, the net in the middle band, the dark mauve sky above it for the hook
const cz = .45; aim(S.cam, [-.003, -.004, cz, -.003, .002, -.07], 0, { hand: 0 });
S.U.uLit.value = 1.3;

window.render = () => {
  pipe.shot(S.scene, S.cam, { focus: cz + .055, aper: 2, maxCoc: 1.5, bloom: { strength: .42, radius: .6, threshold: .95 } }, pipe.rtA);
  pipe.final({ vig: .45, sat: 1.04, lift: [.008, .003, .012], gain: [1.04, 1, .96] });
};
window.READY = true;
