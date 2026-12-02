// Cover: the instant of P5 seen closer. The rock in the middle layer with Jesús on his knees in profile, serene, no face, under the moon's light
// that begins to warm; the moon big behind, to the left (beside the letters, never behind them). Below, against the olive, the three asleep, seated,
// heads fallen but visible. Clawd big in front, lower right (above the bottom 20 %), on his root, three-quarter toward the rock, the only one awake.
// The hook sits on the dark sky above. No subtitles.
import * as THREE from 'three';
import { Pipe } from '../src/post.js';
import { stage, aim } from '../src/stage.js';
import { garden, G, DX, ROCK, Z, MCOL, mixc, SIL } from '../src/shots.js';
import { human } from '../src/actors.js';

const Q = new URLSearchParams(location.search), SSAA = +(Q.get('ssaa') || 2), W = 1080, H = 1920;
window.DUR = 1;
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.setPixelRatio(SSAA); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const pipe = new Pipe(renderer, W, H, SSAA);
await Promise.all([document.fonts.load('900 40px Cinzel', 'ÓA'), document.fonts.load('800 40px Cinzel', 'A')]);

const S = stage({ fov: 26 });
const Gd = garden(S, { u: .0025, jh: .046 });
Gd.paint('n2', 'n2w', [0, .2, .6, 0, 0]);
Gd.moonAt(1, mixc(MCOL.silver, MCOL.warm, .5), 1.1); Gd.mo.position.set(-.098, .095, Z.moon); Gd.mo.scale.setScalar(.027);
S.key.color.set('#b8c6ee'); S.key.intensity = 1.0; S.amb.color.set('#4a5a98'); S.amb.intensity = .4;
S.U.uLight.value.set(-.1, .085, 0); S.U.uLightR.value = .35; S.U.uLit.value = 1.0; S.U.uLightCol.value.set('#d8d8f0'); S.U.uFloor.value = .35;
Gd.lantern([.25, .2, 0, 0, 0]);
Gd.J.g.visible = false;
const Kn = human(S.U, { h: .05, z: Z.mid + .003, pose: 'kneel', col: SIL.night, rim: .6, two: true }); S.scene.add(Kn.g);
Kn.set({ x: ROCK.x + .002, y: ROCK.y - .0004, a: .55 }); Kn.g.scale.x = -1;
Gd.beam.userData.set(.22, '#f0e6d4');
Gd.D.forEach((A, i) => { A.set({ x: DX[i], y: G, dir: -1, sleep: 1 }); A.lit(.12, '#c8d4ff'); });
Gd.C.g.position.z = Z.front + .04;
Gd.C.set({ x: .023, y: G + .0005, tuck: .2, look: -.6, rot: .02, blink: 1, k: .8 });
Gd.LP.light(.5, 0); Gd.lampHalo.userData.set(.3);
const cz = .36; aim(S.cam, [-.004, .0023, cz, -.004, .0043, Z.mid], 0, { hand: 0 });

window.render = () => {
  pipe.shot(S.scene, S.cam, { focus: cz - Z.front, aper: 1, maxCoc: 1.5, bloom: { strength: .4, radius: .6, threshold: 1.0 } }, pipe.rtA);
  pipe.final({ vig: .5, sat: .98, lift: [.004, .004, .02], gain: [1, 1, 1.03] });
};
window.READY = true;
