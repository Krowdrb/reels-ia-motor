// Cover: the instant of P8 — the light has come back from behind and the tunics are half drawn on the two (gold from the shoulders, fading
// down into the dusk), the fig leaves falling; Clawd big in front on the left, between two leaves, looking at the light. God is only light.
import * as THREE from 'three';
import { Pipe } from '../src/post.js';
import { stage, aim } from '../src/stage.js';
import { burst } from '../src/paper.js';
import { leaf, tint } from '../src/actors.js';
import { eden, couple, clump, bank, witness, PAL, Z, G, SIL, mixc } from '../src/shots.js';

const Q = new URLSearchParams(location.search), SSAA = +(Q.get('ssaa') || 2), W = 1080, H = 1920;
window.DUR = 1;
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.setPixelRatio(SSAA); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const pipe = new Pipe(renderer, W, H, SSAA);
await Promise.all([document.fonts.load('900 40px Cinzel', '¿É'), document.fonts.load('800 40px Cinzel', 'A'), document.fonts.load('italic 500 40px Playfair', 'Génesis')]);

const S = stage({ fov: 26 });
const Gd = eden(S);
Gd.paint('cold', 'gold', [1, .85, .55]); Gd.gold(.9, .95); Gd.dim(.95); Gd.lantern([1, .85, .45]);
const C2 = couple(S, { pose: 'front', tunic: true });
C2.A.set({ x: .017, y: G }); C2.E.set({ x: -.017, y: G });
const hedge = clump(S, { x: 0, y: G - .024, z: Z.mid + .014, n: 13, L: .046, a0: -1.1, a1: 1.1, kinds: ['broad', 'palm', 'broad', 'fig'], col: '#2a2420', trans: .12, seed: 53, spread: .14 });
hedge.update(0, null, { still: 1 });
const figs = [0, 1].map(i => { const m = leaf(S.U, { kind: 'fig', L: .034, col: '#3a3044', trans: .25, z: Z.mid + .008, seed: 90 + i, rim: .6 }); S.add(m); return m; });
figs[0].position.set(.03, G + .006, figs[0].position.z); figs[0].rotation.z = -.7;
figs[1].position.set(-.03, G - .004, figs[1].position.z); figs[1].rotation.z = .9;
const near = clump(S, { x: -.045, y: -.085, z: Z.near + .036, n: 5, L: .055, a0: -.7, a1: .6, kinds: ['broad', 'fig', 'palm'], col: '#18140f', trans: .05, seed: 57, spread: .07 });
near.update(0, null, { still: 1 });
bank(S, { z: Z.near + .04, col: PAL.gold[4], top: u => -.068 + .004 * Math.sin(u * 50) + .004 * Math.sin(u * 13), w: .7, seed: 22 });
const halo = burst(.16, .2, '#ffe2a8'); halo.position.set(0, G - .02, Z.mid - .03); halo.userData.set(.7); S.add(halo);
S.key.color.set('#ffe6c0'); S.key.intensity = .9; S.amb.color.set('#8a7660'); S.amb.intensity = .34;
S.U.uLight.value.set(0, .03, 0); S.U.uLightR.value = .18; S.U.uLit.value = 1.15; S.U.uLightCol.value.set('#ffe2a8'); S.U.uFloor.value = .42;
const z = .29, d = z - Z.mid, cy = .045 - (.5 - .44) * .4617 * d;
aim(S.cam, [0, cy, z, 0, cy, Z.mid], 0, { hand: 0 });
C2.both.forEach(P => { P.dress(.6, 0); P.lit(.65, '#ffe6b0'); P.color(SIL.gold); });
const Wt = witness(S, { u: .0027, z: Z.near + .03, col: '#18140f' }); Wt.paint('#18140f');
Wt.place(.25, .755, { look: .55, aL: .4, blink: 1, k: 1 });

window.render = () => {
  pipe.shot(S.scene, S.cam, { focus: S.cam.position.z - Z.mid, aper: 2, maxCoc: 4, bloom: { strength: .45, radius: .6, threshold: .95 } }, pipe.rtA);
  pipe.final({ vig: .45, sat: 1.02, lift: [.012, .006, 0], gain: [1.04, 1, .94] });
};
window.READY = true;
