"""La red que no se rompió (Juan 21:1–14): original score + foley + narration from timeline.json -> out/mix.wav. Run with the library's .venv python.
A barcarola in 6/8 (the rocking of the boat): the harp rocks D–A–D, low strings hold a D pedal, the flute sings the long line, the celesta is only the light.
D dorian in the night; it opens into D major at the climax (the F natural of the night becomes F sharp). The net motif: three descending harp notes (A–G–F)
while the net is empty («y nada», and cut off entering silence 1); at the climax it rises (F#–G–A) in the celesta, one note per sheet that lights up.
A frame drum only in the rush (S4–S7). The music grows from the night to the climax («ciento cincuenta y tres peces grandes»), the count in S10 is a music box
(celesta) that speeds up and stops on «no se rompió», and the end settles in D major. Two real silences: after «a la derecha» (silence 1, the net sinking
under the water) and after «brasas, un pez y pan» (silence 2, Pedro still with the rope): everything stops, only room tone. Soft waves throughout.
The voice stays clean (no reverb, no effects). Mastering to −14 LUFS is done by mux."""
import sys, os, json
import numpy as np, soundfile as sf, soxr
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB') or os.path.abspath(os.path.join(HERE, '../..'))
sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR, add, bp, lp, hp, noise, brown, norm, t_, thump, creak, limit
from scipy.ndimage import uniform_filter1d, maximum_filter1d

TL = json.load(open(os.path.join(HERE, 'timeline.json'), encoding='utf-8'))
H, L, DUR = TL['HIT'], TL['L'], TL['DUR']
N = int(DUR * SR) + SR
tt = np.arange(N) / SR
S.seed(21); rng = np.random.default_rng(21)
def db(x): return 10 ** (x / 20)
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
def env_lin(pts): xs, ys = zip(*pts); return np.interp(tt, xs, ys)
shot = {a: b for a, b, _ in TL['SHOTS']}
S1a, S1b = H['silencio1'], H['l06']        # silence 1: after «a la derecha», until «No podían sacarla»
S2a, S2b = H['silencio2'], H['l11']        # silence 2: after «brasas, un pez y pan», until «Pedro sacó la red»
TI, C2, NR = H['tira'], H['cifra2'], H['norompio']
LITS = [C2 - .8, C2 - .4, C2]              # the three sheets of the net light up (S9)
ev = []
def n(t, inst, p, d, v, pan=0., **k): ev.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **k))
def rock(a, b, bar, notes, v=.26, pan=-.2, inst='harp'):   # the 6/8 rocking: six eighths a bar
    tc, k = a, 0; e = bar / 6
    while tc < b - .05: n(tc, inst, notes[k % len(notes)], e * 3.2, v * (1.15 if k % 6 in (0, 3) else .8), pan + .1 * ((k % 3) - 1)); tc += e; k += 1

DOR = ['D3', 'A3', 'D4', 'F4', 'D4', 'A3']        # D dorian: F natural
MAJ = ['D3', 'A3', 'D4', 'F#4', 'D4', 'A3']       # D major: F sharp

# ——— S1–S2 the night: harp rocking (♩. = 50, a bar of 1.2 s), D pedal; the descending motif on «y nada»; a high celesta harmonic on the number (the dawn line) ———
rock(0.02, S1a - .25, 1.2, DOR, v=.24)
n(.02, 'contrabass', 'D2', shot['S3'] + .2, .2, 0, attack=1.2, release=.6); n(.4, 'cellos', 'A2', shot['S3'], .12, .2, attack=1.4, release=.6)
for j, p in enumerate(['A4', 'G4', 'F4']): n(H['nada'] + .05 + j * .4, 'harp', p, 2.4, .34, .25)
n(H['cifra'] + .05, 'celesta', 'A6', 2.6, .22, -.3); n(H['cifra'] + .45, 'celesta', 'D7', 2.6, .16, -.35)
tc = shot['S2'] + .3
for p, d in [('D5', 1.2), ('E5', .6), ('F5', .6), ('E5', 1.2), ('D5', 1.6)]: n(tc, 'flute', p, d * .95, .2, -.15, attack=.15, release=.4); tc += d
n(H['orilla'] + .35, 'celesta', 'A5', 2.2, .16, -.3)          # the figure on the shore: one small light
# ——— S3 «a la derecha»: the bass rises a semitone (D → E flat), the motif comes back and is cut off by silence 1 ———
n(shot['S3'], 'cellos', 'Eb3', S1a - shot['S3'], .16, -.1, attack=.3, release=.05); n(shot['S3'], 'contrabass', 'Eb2', S1a - shot['S3'], .2, 0, attack=.3, release=.05)
n(H['lanza'] - .1, 'violins_trem', 'Bb4', S1a - H['lanza'] + .1, .1, .25, attack=.2, release=.05)
for j, p in enumerate(['A4', 'G4']): n(S1a - .55 + j * .35, 'harp', p, 1.0, .3, .25)
# ——— S4–S7 the rush (♩. = 66): frame drum, faster harp, strings; «¡Es el Señor!» a held chord and two celesta notes ———
a, b = S1b + .55, shot['S8']
rock(a, b - .2, .909, DOR, v=.26, pan=-.15)
k = 0; tc = a
while tc < b - .3: n(tc, 'frame_drum', 'large' if k % 2 == 0 else 'large_muted', .6, .3 if k % 2 == 0 else .18, -.1); tc += .909 / 2; k += 1
n(S1b + .05, 'contrabass', 'D2', H['senor'] - S1b, .22, 0, attack=.1, release=.4); n(S1b + .2, 'cellos', 'F3', H['senor'] - S1b, .13, .2, attack=.3, release=.4)
for p, v, i, pan in [('D2', .2, 'contrabass', 0), ('A2', .16, 'cellos', -.2), ('F3', .13, 'violas', .1), ('A3', .12, 'violas', -.1), ('D4', .12, 'violins', .2)]:
    n(H['senor'] - .05, i, p, shot['S6'] - H['senor'] + .6, v, pan, attack=.4, release=.6)
n(H['senor'] + .5, 'celesta', 'D6', 2.2, .24, .2); n(H['senor'] + .9, 'celesta', 'A6', 2.2, .2, -.2)
n(shot['S6'], 'contrabass', 'Eb2', shot['S7'] - shot['S6'], .18, 0, attack=.3, release=.3)
n(shot['S7'], 'contrabass', 'D2', shot['S8'] - shot['S7'] + .5, .2, 0, attack=.4, release=.6); n(shot['S7'], 'cellos', 'A2', shot['S8'] - shot['S7'] + .5, .13, .2, attack=.6, release=.6)
tc = shot['S7'] + .2
for p, d in [('A4', .45), ('D5', .45), ('E5', .45), ('F5', .9), ('E5', .45), ('D5', 1.0)]: n(tc, 'flute', p, d * .95, .22, -.15, attack=.08, release=.3); tc += d
# ——— S8 the shore: the music gathers to the harp alone, slow; it stops dead at silence 2 ———
rock(shot['S8'] + .1, S2a - .3, 1.2, DOR, v=.22, pan=-.2)
n(shot['S8'], 'contrabass', 'D2', S2a - shot['S8'] - .1, .15, 0, attack=.6, release=.05)
# ——— S9 the climax: after the silence the rope creaks first; three rising celesta notes (F#–G–A), one per sheet; D major in the strings, soft; a harp sweep ———
for tn, p in zip(LITS, ['F#6', 'G6', 'A6']): n(tn, 'celesta', p, 2.8, .36, .3)
for tn, p in zip(LITS, ['F#5', 'G5', 'A5']): n(tn + .02, 'harp', p, 2.4, .26, -.2)
for p, v, i, pan in [('D2', .32, 'contrabass', 0), ('A2', .26, 'cellos', -.25), ('D3', .26, 'cellos', .15), ('F#3', .24, 'violas', -.1), ('A3', .22, 'violas', .1), ('D4', .24, 'violins', .2), ('F#4', .22, 'violins', -.2), ('A4', .2, 'violins', .3)]:
    n(C2 - .15, i, p, shot['S11'] - C2 + .8, v, pan, attack=1.0, release=1.2)
for j, p in enumerate(['D3', 'F#3', 'A3', 'D4', 'F#4', 'A4', 'D5', 'F#5', 'A5', 'D6']): n(C2 - .3 + j * .045, 'harp', p, 2.6, .3, -.3 + j * .06)
n(TI + .45, 'contrabass', 'A1', C2 - TI - .5, .16, 0, attack=.6, release=.2)
# ——— S10 the count: a music box (celesta), loose notes that speed up while Clawd counts and stop on «no se rompió» ———
tc, gap, k = shot['S10'] + .05, .26, 0
while tc < NR + 1.1:
    n(tc, 'celesta', ['D6', 'F#6', 'A6', 'E6', 'G6', 'B6', 'F#6', 'A6', 'D7'][k % 9], 1.2, .2, .3 - .06 * (k % 5)); tc += gap; gap = max(.09, gap * .9); k += 1
n(NR + 1.25, 'celesta', 'D7', 3.0, .26, 0)
# ——— S11 «Venid, comed»: the harp rocking now in D major, slow ———
rock(shot['S11'] + .2, shot['S12'] + .2, 1.2, MAJ, v=.22, pan=-.15)
n(shot['S11'], 'contrabass', 'D2', DUR - shot['S11'], .15, 0, attack=1.0, release=1.4); n(shot['S11'] + .3, 'cellos', 'A2', DUR - shot['S11'] - .3, .1, .2, attack=1.2, release=1.4)
# ——— S12 the echo: the flute and the harp sing the motif rising (F#–G–A) and it opens on D major ———
rock(shot['S12'] + .2, DUR - 1.2, 1.2, MAJ, v=.2, pan=-.15)
tc = shot['S12'] + .4
for p, d in [('F#5', .6), ('G5', .6), ('A5', 1.2), ('D6', .6), ('A5', .6), ('F#5', 1.2), ('E5', .6), ('D5', 2.4)]: n(tc, 'flute', p, d * .95, .22, -.15, attack=.1, release=.5); tc += d
for p, v, i, pan in [('F#3', .1, 'violas', -.1), ('A3', .09, 'violas', .1), ('D4', .1, 'violins', .2), ('F#4', .08, 'violins', -.2)]: n(shot['S12'] + .3, i, p, DUR - shot['S12'], v, pan, attack=1.5, release=1.6)
for j, p in enumerate(['F#4', 'G4', 'A4']): n(H['pregunta'] + .15 + j * .4, 'harp', p, 2.4, .26, .25)
n(H['pregunta'] + 1.5, 'celesta', 'D6', 2.6, .18, -.1)

music = S.render(ev, dur=DUR + 1); music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]
music = S.room(music, size=.6, mix=.24); music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]
# the two silences: everything goes to zero (after the reverb, so no tail is left)
quiet = env_lin([(0, 1), (S1a - .12, 1), (S1a + .04, 0), (S1b - .03, 0), (S1b, 1), (S2a - .12, 1), (S2a + .04, 0), (S2b - .05, 0), (S2b - .02, 1), (DUR + 1, 1)])
music *= quiet[:, None]

# ——— foley and ambience (synthesised) ———
fx = np.zeros((N, 2))
def paper(d=.6): return norm(bp(noise(d), 1400, 7000) * np.sin(np.pi * t_(d) / d) ** 1.5)
def slide(d=1.2): x = t_(d); return norm(bp(noise(d), 500, 3000) * np.sin(np.pi * x / d) ** 1.2 * (1 + .25 * np.sin(2 * np.pi * 3 * x)))
def cloth(d=.6): return norm(lp(bp(noise(d), 300, 3000), 2200) * np.sin(np.pi * t_(d) / d) ** 2)
def drip(f=1800): d = .18; x = t_(d); return norm(np.sin(2 * np.pi * np.cumsum(f * (1 + 1.2 * np.exp(-x / .02))) / SR) * np.exp(-x / .04) * np.minimum(1, x / .002))
def splash(d=.9, lo=300, hi=5000): x = t_(d); return norm(bp(noise(d), lo, hi) * np.exp(-x / (d * .25)) * np.minimum(1, x / .01))
def swish(d=.6): x = t_(d); return norm(bp(noise(d), 800, 5000) * np.sin(np.pi * x / d) ** 2)
def flap(): d = .07; x = t_(d); return norm(bp(noise(d), 900, 4000) * np.exp(-x / .015))
def stepw(v=1.): d = .14; x = t_(d); return norm(lp(noise(d), 1400) * np.exp(-x / .03) + .4 * bp(noise(d), 2000, 6000) * np.exp(-x / .01)) * v
def crackle(d):
    m = int(d * SR); x = np.zeros(m); idx = rng.integers(0, m, int(d * 45)); x[idx] = rng.uniform(-1, 1, len(idx)); return norm(bp(x, 900, 6000))
def shimmer(d=1.4, f0=1500):
    x = t_(d); s = sum(np.sin(2 * np.pi * f0 * m * (1 + .35 * x / d) * x + m) / m for m in (1, 1.5, 2, 3)) * np.sin(np.pi * x / d) ** 2 * np.exp(-x / d); return norm(s)
def gull(d=.5):
    x = t_(d); f = 1900 + 700 * np.sin(np.pi * x / d) - 600 * x / d; return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * x / d) ** 2 * (1 + .3 * np.sin(2 * np.pi * 30 * x)))
# soft waves: lapping water against the hull and on the sand (slow swells), with a little night wind
wav = lp(bp(noise(DUR + 1), 150, 1800), 1200)[:N] * (.55 + .45 * np.sin(2 * np.pi * tt / 3.1) ** 2) * (.8 + .2 * np.sin(2 * np.pi * tt / 1.7 + 1))
add(fx, wav * env_lin([(0, .7), (S1a, .8), (S1b, 1.1), (shot['S8'], .9), (shot['S9'], .7), (shot['S10'], .5), (DUR + 1, .6)]) * db(-30), 0, 1, .1)
add(fx, np.roll(wav, 30000) * db(-34), 0, 1, -.3)
wind = bp(noise(DUR + 1), 250, 1500)[:N] * (.6 + .4 * np.sin(2 * np.pi * tt / 5.3))
add(fx, wind * env_lin([(0, 1), (shot['S3'], .6), (shot['S5'], .3), (DUR + 1, .4)]) * db(-40), 0, 1, -.1)
# S1: the title strip grows; drops from the empty net; the boat creaks
add(fx, paper(.6), .3, db(-36), 0)
for j in range(6): add(fx, drip(1500 + 300 * (j % 3)), .7 + j * .43 + (j // 3) * .2, db(-36), -.2 + .1 * (j % 3))
for tn in [1.2, 3.6, 6.1, 8.9]: add(fx, creak(1.), tn, db(-36), .2)
# S2: a card tick for the stars going out (very low), cloth as the heads turn
for j in range(5): add(fx, drip(3200), shot['S2'] + .4 + j * .5, db(-46), .3 - .15 * j)
add(fx, cloth(.7), H['orilla'] + .45, db(-38), 0); add(fx, cloth(.5), H['noreconocen'] + .2, db(-40), .2)
# S3: the net whistles through the air and slaps the water wide
add(fx, swish(.6), H['lanza'] - .05, db(-30), .1); add(fx, splash(1.0, 250, 4000), H['lanza'] + .62, db(-27), 0)
# after silence 1, the first sound: the dull blow of the net going taut and the long creak of the rope; then fish
add(fx, thump(1., 60), S1b - .02, db(-22), 0)
for j in range(3): add(fx, creak(1.), S1b + .1 + j * .2, db(-30), -.2 + .2 * j)
for j in range(18): add(fx, flap(), S1b + .2 + j * .09 + rng.random() * .05, db(-38), rng.uniform(-.6, .6))
for j in range(4): add(fx, creak(1.), H['l06'] + 1.1 + j * .35, db(-34), .3)
# S5: cloth as the disciple stands
add(fx, cloth(.5), H['senor'] - .1, db(-34), -.2)
# S6: the tug of the garment, the wood as he jumps, the big splash, strokes
add(fx, cloth(.35), H['cine'] + .5, db(-32), -.1); add(fx, thump(.8, 110), H['salto'] + .12, db(-30), -.2)
add(fx, splash(1.2, 200, 5000), H['salto'] + .6, db(-24), -.3)
for j in range(5): add(fx, splash(.3, 400, 3000), H['salto'] + 1.2 + j * .42, db(-38), -.4)
# S7: the taut rope at the stern, the hull cutting water; the crackle of the embers comes in at the end, under l09 (J-cut); first gulls
for j in range(4): add(fx, creak(1.), shot['S7'] + .3 + j * .8, db(-35), .3)
add(fx, splash(3.0, 500, 2500) * .5, shot['S7'], db(-34), 0)
dc = S2a - H['l09b'] + .3; add(fx, crackle(dc) * np.minimum(1, t_(dc)[:int(dc * SR)] / 1.5), H['l09b'], db(-34), -.2)
for tn in [shot['S7'] + 1.5, shot['S8'] + .6, shot['S10'] + .4, shot['S11'] + 1.4, shot['S12'] + 1.2, H['pregunta'] + 1.4]: add(fx, gull(.5), tn, db(-40), rng.choice([-.4, .4]))
# S8: wet steps of Pedro, the keel scraping the sand, Clawd's little hop
for j in range(5): add(fx, stepw(), shot['S8'] + .3 + j * .4, db(-36), -.3)
add(fx, slide(.9), shot['S8'] + .4, db(-36), .35); add(fx, paper(.2), H['l10'] + .9, db(-40), .2)
# S9 after silence 2: the rope creaks first, then the net drags over the sand, fish flap, the fibre crackles as each sheet lights; a long shimmer (L-cut over S10)
for j in range(3): add(fx, creak(1.), S2b - .02 + j * .16, db(-26), -.2)
add(fx, slide(1.6), TI + .35, db(-28), .1)
for j in range(20): add(fx, flap(), TI + .6 + j * .07 + rng.random() * .04, db(-36), rng.uniform(-.5, .5))
for tn in LITS: add(fx, crackle(.5) * np.exp(-t_(.5)[:int(.5 * SR)] / .2), tn, db(-34), .1)
add(fx, shimmer(3.4, 1000), C2 - .2, db(-30), 0)
# S10: tiny steps of Clawd, faster; a long paper rub as the light runs round the edge
tc, gap = shot['S10'] + .05, .2
while tc < NR + 1.15: add(fx, stepw(.5), tc, db(-42), .2); tc += gap; gap = max(.09, gap * .9)
add(fx, slide(1.1), NR + .1, db(-34), -.1)
# S11: the embers, the bread broken; S12: the drops, now lit; a paper sound as Clawd turns his head
add(fx, crackle(shot['S12'] - shot['S11'] + 1), shot['S11'], db(-38), -.2)
add(fx, paper(.3), H['comed'] - .1, db(-34), -.2)
for j in range(3): add(fx, drip(1700 + 250 * j), shot['S12'] + 1.0 + j * .9, db(-38), .1)
add(fx, paper(.25), H['pregunta'] + .3, db(-40), .2)
fx *= quiet[:, None]
tone = lp(brown(DUR + 1), 260)[:N]; tone *= db(-64) / rms(tone)   # room tone only: the silences stay real
fx += np.stack([tone, np.roll(tone, 977)], 1)

# ——— voice (clean: high-pass + gentle compression only) ———
vo = np.zeros(N)
for i, l in L.items():
    w, sr = sf.read(os.path.join(HERE, 'voices', i + '.wav'), dtype='float32')
    if w.ndim > 1: w = w.mean(1)
    w = soxr.resample(w, sr, SR); s = int(l['at'] * SR); vo[s:s + len(w)] += w[:N - s]
vo = hp(vo, 80)
def comp(x, thr_db=-24, ratio=3.):
    e = np.sqrt(uniform_filter1d(x ** 2, int(.02 * SR)) + 1e-12); ed = 20 * np.log10(e)
    gdb = np.where(ed > thr_db, (thr_db - ed) * (1 - 1 / ratio), 0); gdb = uniform_filter1d(gdb, int(.01 * SR)); return x * db(gdb)
vo = comp(vo); act = np.abs(vo) > 1e-4; vo *= db(-18) / rms(vo[act])
music *= db(-24) / rms(music[np.abs(music).sum(1) > 1e-5])
speak = uniform_filter1d(maximum_filter1d(act.astype(float), int(.25 * SR)), int(.25 * SR))
mid = np.stack([bp(music[:, c], 300, 4000) for c in (0, 1)], 1)
music = music * db(-6 * speak)[:, None] - mid * (1 - db(-3)) * speak[:, None]
# the score grows from the night to the climax and settles at the end
music *= db(env_lin([(0, -2), (shot['S2'], -3), (shot['S3'], -1.5), (S1a, -1), (S1b, 0), (shot['S5'], .5), (shot['S7'], 1), (shot['S8'], -1), (S2a, -1), (S2b, 0), (LITS[0], 1.5), (C2, 3.5), (shot['S10'], 3), (NR + 1.3, 2), (shot['S11'], 0), (shot['S12'], .5), (DUR + 1, 1)]))[:, None]
mix = music + fx * db(-1) + vo[:, None]
mix = np.stack([limit(mix[:, c], .89) for c in (0, 1)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix[:int(DUR * SR)].astype(np.float32), SR)
def seg_db(a, b): x = mix[int(a * SR):int(b * SR)]; return 20 * np.log10(rms(x))
print('mix done', DUR, 'instruments', sorted({e['inst'] for e in ev}))
print(f'silence 1 {S1a + .15:.2f}-{S1b - .1:.2f}: {seg_db(S1a + .15, S1b - .1):.1f} dB   silence 2 {S2a + .15:.2f}-{S2b - .1:.2f}: {seg_db(S2a + .15, S2b - .1):.1f} dB')
for nm, (a, b) in {'s1': (S1a + .15, S1b - .1), 's2': (S2a + .15, S2b - .1)}.items():
    print(nm, 'loudest 100 ms window:', f"{max(seg_db(x, x + .1) for x in np.arange(a, b - .1, .05)):.1f} dB")
print(f'night {seg_db(0, shot["S3"]):.1f} dB   rush {seg_db(S1b, shot["S8"]):.1f} dB   climax {seg_db(C2 - .5, C2 + 1.5):.1f} dB   whole {seg_db(0, DUR):.1f} dB')
print('credits:'); print(S.credits(sorted({e['inst'] for e in ev})))
