// Cover: the column of white-gold light coming down between the parted clouds and touching the soaked altar; the trench water shining gold;
// Elías small, in profile, an arm raised; Clawd big in front on the left, by the row of empty jars, lit by the light, looking up.
// Same paper engine and pieces as the film; God is only light. The lower 20 % stays dark earth (the apps' buttons go there).
import * as THREE from 'three';
import { Pipe } from '../src/post.js';
import { stage, aim } from '../src/stage.js';
import { burst } from '../src/paper.js';
import { clawd, human, jar, tint } from '../src/actors.js';
import { world, altar, column, glow, PAL, Z, G, mixc } from '../src/shots.js';

const Q = new URLSearchParams(location.search), SSAA = +(Q.get('ssaa') || 2), W = 1080, H = 1920;
window.DUR = 1;
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.setPixelRatio(SSAA); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const pipe = new Pipe(renderer, W, H, SSAA);
await Promise.all([document.fonts.load('900 40px Cinzel', 'ÁN'), document.fonts.load('800 40px Cinzel', 'A')]);

const AX = .036, CX = .006, CZ = .48, D = CZ - Z.mid;
const CY = G - (.5 - .63) * .4617 * D;
const fx = (z, f) => CX + (f - .5) * .26 * (CZ - z), fy = (z, f) => CY + (.5 - f) * .4617 * (CZ - z);
const S = stage({ light: [AX, G + .02, -.15], lightR: .16, lightCol: '#ffe2a8', key: 1.3, keyCol: '#ffe6bc', amb: .2, ambCol: '#8a8070', floor: .25 });
const Wd = world(S, PAL.dark, { cx: AX, cy: .17, ridge: -.025 });
Wd.paint(PAL.dark, PAL.gold, .3); Wd.sky.material.color.setRGB(1.9, 1.5, 1.0);
Wd.clouds.forEach((b, i) => { b.open(.003 + i * .003, 0); const c = mixc(PAL.dark.cloud[i], PAL.gold.cloud[i], .1 + i * .08); tint(b.L, c); tint(b.R, c); });
const A = altar(S, PAL.dark, { x: AX, z: Z.alt, water: 1, s: 1.05 }); A.wet(1);
for (const m of A.water) tint(m, '#e8c27a');
for (const m of A.water) m.material.userData.u.uGlowLit.value = 5;
A.streak.visible = false;
for (const m of A.logs) m.material.userData.u.uGlowLit.value = .9;
A.offering.material.userData.u.uGlowLit.value = .8;
const el = human(S.U, { h: .05, z: Z.mid + .004, col: '#0a0806', rim: 1, two: true }); S.scene.add(el.g); el.set({ x: AX - .05, y: G, a: 2.0 });
const colH = fy(Z.alt, .42) - A.offTop; const col = column(.055, colH); col.position.set(AX, A.offTop + colH / 2, Z.alt - .006); col.userData.set(2.3, 1, 1); S.add(col);
const halo = glow(.11, .08, '#ffe2a8'); halo.position.set(AX, A.offTop, Z.alt + .006); halo.userData.set(1.3); S.add(halo);
const bst = burst(.11, .07, '#fff1c4'); bst.position.set(AX, A.top + .03, Z.alt + .007); bst.userData.set(1.1); S.add(bst);
S.U.uBeamO.value.set(AX, .2, 2.2); S.U.uBeamD.value.set(-Math.PI / 2, .03, .5);
// the row of empty jars beside Clawd, lit on their right side
const CZW = Z.wit + .006, cyW = fy(CZW, .77);
for (let i = 0; i < 6; i++) { const m = jar(S.U, { h: .015, z: CZW - .004, col: '#7a6e5e', rim: .9 }); S.add(m); m.position.set(fx(CZW, .43) + i * .0155 + Math.floor(i / 4) * .006, cyW + .001, m.position.z); }
const C = clawd(S.U, { u: .003, z: CZW, glow: .7 }); S.scene.add(C.g);
C.set({ x: fx(CZW, .25), y: cyW, look: .85, rot: .05, aR: .5, k: 1.3 });
aim(S.cam, [CX, CY, CZ, CX, CY, Z.mid], 0, { hand: 0 });

window.render = () => {
  pipe.shot(S.scene, S.cam, { focus: S.cam.position.z - Z.mid, aper: 1.6, maxCoc: 3, bloom: { strength: .45, radius: .6, threshold: .95 } }, pipe.rtA);
  pipe.final({ vig: .45, sat: 1.02, contrast: .1, lift: [.006, .004, 0], gain: [1.04, 1, .93] });
};
window.READY = true;
