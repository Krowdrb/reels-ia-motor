// Cover: the instant of S5. The cold synagogue seen from low; the woman bent in profile, the lattice patch of light on the floor in front of
// her face; far away and out of focus, Jesús standing with his hand open toward her; Clawd big in the foreground, bent like her, looking at the
// same floor, his glow on. Same paper engine as the film; God is only light. The hook text is HTML (index.html), over the dark wall.
import * as THREE from 'three';
import { Pipe } from '../src/post.js';
import { stage, aim } from '../src/stage.js';
import { synagogue, woman, jesus, witness, G, WX } from '../src/shots.js';

const Q = new URLSearchParams(location.search), SSAA = +(Q.get('ssaa') || 2), W = 1080, H = 1920;
window.DUR = 1;
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.setPixelRatio(SSAA); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const pipe = new Pipe(renderer, W, H, SSAA);
await Promise.all([document.fonts.load('900 40px Cinzel', 'AÑOS'), document.fonts.load('800 40px Cinzel', 'MIRANDO')]);

const S = stage({ light: [.05, G + .05, -.2], lightR: .16, lightCol: '#9fb0dc', key: .95, keyCol: '#aab4e0', amb: .3, ambCol: '#4a5590', floor: .22, keyPos: [-.05, .3, .3], keyTarget: [0, G, -.1] });
const Y = synagogue(S); Y.patch.position.x = .058; Y.patch.position.z = -.07; Y.light(1.25, 0);
const J = jesus(S, { h: .075, z: -.205, lit: .9 }); J.set({ x: .09, y: G, a: 1.3 }); Y.table.visible = false; J.g.scale.x = -1;
const Wm = woman(S, { z: -.075, lit: .55 }); Wm.set({ x: .016, y: G, bend: 1, a: .04 });
const C = witness(S, { u: .0029, z: .0, glow: .6 }); C.set({ x: -.026, y: G, tuck: 1, rot: -.15, look: .7, k: 1.2 });
aim(S.cam, [.014, G + .045, .5, .018, G + .06, -.1], 0, { hand: 0 });

window.render = () => {
  pipe.shot(S.scene, S.cam, { focus: S.cam.position.z + .03, aper: 10, maxCoc: 8, bloom: { strength: .38, radius: .6, threshold: 1.0 } }, pipe.rtA);
  pipe.final({ vig: .5, sat: .96, lift: [.004, .002, .022], gain: [1.0, .99, 1.04] });
};
window.READY = true;
