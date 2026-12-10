"""Zaqueo y el sicómoro (Lucas 19:1–10): original score + foley + narration from timeline.json -> out/mix.wav. Run with the library's .venv python.
A Dorian (bustle, curiosity, a little urgency) until silence 2, with a turn to D minor on the murmur; the call (P6) opens the first D major
chord and the murmur darkens it again; D major from the promise to the end. Harp, flute (as a reed pipe), celesta, strings, horn, timpani.
Motif: three notes going UP by step in the flute (the climb); at the end they come DOWN, resolved in D major. The score grows to the climax.
Two real silences (music, foley and reverb tails gated to zero, only a breath of room tone far below −45 dB): silencio1 (after «Ahora Jesús
levanta la mirada») and silencio2 (after «Se hospeda con un pecador»). The voice (ef_dora) has no effects: level only. −14 LUFS is done by mux."""
import sys, os, json
import numpy as np, soundfile as sf, soxr
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB') or os.path.abspath(os.path.join(HERE, '../..'))
sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR, add, bp, lp, hp, noise, brown, norm, t_, env_exp, thump, step, limit
from scipy.ndimage import uniform_filter1d, maximum_filter1d

TL = json.load(open(os.path.join(HERE, 'timeline.json'), encoding='utf-8'))
H, L, DUR = TL['HIT'], TL['L'], TL['DUR']
N = int(DUR * SR) + SR
tt = np.arange(N) / SR
S.seed(19); rng = np.random.default_rng(19)
def db(x): return 10 ** (x / 20)
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
def env_lin(pts): xs, ys = zip(*pts); return np.interp(tt, xs, ys)
shot = {a: b for a, b, _ in TL['SHOTS']}
S1a, S1b = H['silencio1'], H['l07']          # silence 1
S2a, S2b = H['silencio2'], H['l12']          # silence 2
ev = []
def n(t, inst, p, d, v, pan=0., **k): ev.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **k))

# ——— P1–P2 hook (~84 bpm): harp ostinato of quavers in A Dorian over a contrabass A; the 3-note flute motif rises with each pull ———
beat = 60 / 84 / 2; pat = ['A3', 'E4', 'C4', 'E4', 'A3', 'F#4', 'D4', 'F#4']
tc, k = .1, 0
while tc < H['detiene'] - .05: n(tc, 'harp', pat[k % 8], .9, .24 + .03 * (k % 2 == 0), -.2); tc += beat; k += 1
for p, pan in [('D4', -.2), ('E4', .1), ('A4', .2)]: n(H['detiene'], 'harp', p, 2.4, .28, pan)   # the ostinato stops on a suspended chord
n(.05, 'contrabass', 'A1', shot['P3'] + .3, .24, 0, attack=.6, release=.8)
for t0, m in zip([.35, H['trepa'] - .05, H['rama'] - .1], [['A4', 'B4', 'C5'], ['B4', 'C5', 'D5'], ['C5', 'D5', 'E5']]):
    for j, p in enumerate(m): n(t0 + j * .13, 'flute', p, .3, .26, .2, attack=.03)
# ——— P3 memory: thin, a long cello chord; a loose celesta note over the coins ———
a, b = shot['P3'], shot['P4'] + .2
for p, v in [('A2', .2), ('E3', .17), ('C4', .13)]: n(a, 'cellos', p, b - a, v, -.15, attack=1.0, release=.5)
n(H['rico'] + .1, 'celesta', 'E6', 1.6, .24, .3); n(H['tapa'], 'celesta', 'C6', 1.4, .18, .3)
# ——— P4 runs and climbs: harp + violas accelerando; the motif higher on each stretch of the climb ———
a, b = shot['P4'], shot['P5'] + .1
tc, k, bt = a, 0, .3
while tc < b - .1: n(tc, 'harp', ['A3', 'C4', 'E4', 'G4', 'A4', 'G4', 'E4', 'C4'][k % 8], .6, .27, -.2); n(tc, 'violas', ['A3', 'E4'][k % 2], bt * .9, .14, .2); tc += bt; bt = max(.16, bt * .93); k += 1
for t0, m in zip([a + 1.0, a + 1.35, a + 1.7], [['E5', 'F#5', 'G5'], ['F#5', 'G5', 'A5'], ['G5', 'A5', 'B5']]):
    for i, p in enumerate(m): n(t0 + i * .1, 'flute', p, .25, .26, .2, attack=.03)
# ——— P5 looks up: a very low viola pedal on D that dies before silence 1 ———
for i in ['violas', 'contrabass']: n(shot['P5'] + .1, i, 'D3' if i == 'violas' else 'D2', S1a - shot['P5'] - .4, .16, 0, attack=.6, release=.5)
# ——— (silence 1) P6 the call: soft timpani on «Zaqueo»; a D major harp arpeggio from the bottom up (the bands opening); violins + celesta
# crescendo; horn on «casa» ———
X = H['nombre']
n(X, 'timpani', 'D3', 2.0, .32, 0)
for j, p in enumerate(['D3', 'A3', 'D4', 'F#4', 'A4', 'D5', 'F#5', 'A5', 'D6']): n(X + .08 + j * .2, 'harp', p, 2.2, .32 + .015 * j, -.3 + j * .07)
for p, v in [('D4', .22), ('F#4', .22), ('A4', .22), ('D5', .2)]: n(X + .3, 'violins', p, shot['P7'] - X + .4, v, .1, attack=1.8, release=1.0)
for j, p in enumerate(['A5', 'D6', 'F#6', 'A6']): n(X + 1.2 + j * .3, 'celesta', p, 2.0, .26, .25)
for p, v, i in [('D2', .3, 'contrabass'), ('D3', .28, 'cellos'), ('A3', .24, 'violas')]: n(X + .2, i, p, shot['P7'] - X + .4, v, 0, attack=1.0, release=1.0)
for p, v in [('A3', .34), ('D4', .3), ('F#4', .26)]: n(H['casa'] - .05, 'french_horn', p, 2.8, v, -.1, attack=.25, release=1.2)
# ——— P7 comes down: the motif DOWN in the flute, quick; harp in D major ———
for j, p in enumerate(['F#5', 'E5', 'D5']): n(H['deprisa'] + .05 + j * .14, 'flute', p, .3 if j < 2 else .9, .28, .2, attack=.03)
for j, p in enumerate(['D4', 'F#4', 'A4', 'D5', 'A4', 'F#4']): n(H['recibio'] - .2 + j * .22, 'harp', p, 1.4, .28, -.2)
# ——— P8 the murmur: cellos and violas on a still D minor chord; it stops before silence 2 ———
a, b = shot['P8'] + .2, S2a - .2
for p, v, i in [('D3', .18, 'cellos'), ('A3', .15, 'violas'), ('F4', .12, 'violas')]: n(a, i, p, b - a, v, 0, attack=.8, release=.3)
# ——— P9 the promise: harp in D major, unhurried; on «cuatro veces» four rising celesta notes, one per coin ———
a = S2b + .1
for j, p in enumerate(['D3', 'A3', 'D4', 'F#4', 'A3', 'D4', 'F#4', 'A4', 'G3', 'D4', 'G4', 'B4', 'A3', 'E4', 'A4', 'C#5']): n(a + j * .36, 'harp', p, 1.6, .26, -.2)
n(H['mitad'], 'celesta', 'A5', 2.0, .24, .2)
for i, p in enumerate(['D6', 'F#6', 'A6', 'D7']): n(H['cuatro'] + i * .25 + .02, 'celesta', p, 1.8, .3, -.15 + i * .1)
for p, v, i in [('D3', .15, 'cellos'), ('A3', .13, 'violas')]: n(a, i, p, shot['P10'] - a + .4, v, 0, attack=1.2, release=.8)
# ——— P10 the house lights: violins + horn on an open D major; harp ———
a = shot['P10']
for p, v, i in [('D4', .24, 'violins'), ('A4', .22, 'violins'), ('D3', .3, 'french_horn'), ('A3', .28, 'french_horn'), ('D2', .24, 'contrabass')]: n(a + .2, i, p, shot['P11'] - a + .6, v, 0, attack=.7, release=1.2)
for j, p in enumerate(['D4', 'F#4', 'A4', 'D5', 'F#5']): n(H['salvacion'] + .2 + j * .4, 'harp', p, 2.0, .28, .15)
# ——— P11 the lost: cellos and violas held; a long flute ———
a = shot['P11']
for p, v, i in [('D3', .22, 'cellos'), ('A3', .2, 'violas'), ('F#4', .14, 'violins')]: n(a, i, p, DUR - a, v, 0, attack=1.2, release=1.4)
for j, (p, d) in enumerate([('A4', 1.0), ('B4', .5), ('A4', 1.2)]): n(a + .3 + [0, 1.0, 1.5][j], 'flute', p, d * .95, .24, .2, attack=.1)
# ——— P12 end: the 3-note motif, now resolved (down) in D major, harp + flute, closing on the tonic ———
a = shot['P12'] + .2
for j, p in enumerate(['F#5', 'E5', 'D5']): n(a + j * .45, 'flute', p, .45 if j < 2 else 2.0, .26, .2, attack=.06)
for j, p in enumerate(['D3', 'A3', 'D4', 'F#4', 'A4', 'D5']): n(H['pregunta'] + .9 + j * .1, 'harp', p, 2.4, .3, -.2 + j * .08)

music = S.render(ev, dur=DUR + 1); music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]
music = S.room(music, size=.5, mix=.22); music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]
# the score grows to the call (P6) and stays warm after it (the voice stays on top through the ducking below)
music *= env_lin([(0, .75), (shot['P3'], .6), (shot['P4'], .8), (S1a, .7), (S1b, 1.0), (H['casa'], 1.3), (shot['P8'], .85), (S2b, .9), (shot['P10'], 1.1), (DUR + 1, 1.0)])[:, None]
# the two silences: everything but the room tone falls to zero (the gate is after the reverb)
gate = env_lin([(0, 1), (S1a - .25, 1), (S1a + .05, 0), (S1b - .02, 0), (S1b + .05, 1), (S2a - .3, 1), (S2a + .05, 0), (S2b - .02, 0), (S2b + .05, 1), (DUR + 1, 1)])
music *= gate[:, None]

# ——— foley ———
fx = np.zeros((N, 2))
def paper(d=.6): return norm(bp(noise(d), 1400, 7000) * np.sin(np.pi * t_(d) / d) ** 1.5)
def bark(d=.25): x = t_(d); return norm(bp(noise(d), 700, 4000) * np.sin(np.pi * x / d) * (.6 + .4 * np.sin(2 * np.pi * 40 * x)))   # cardboard rubbed on bark
def crk(d=.3): x = t_(d); return norm(bp(np.sign(np.sin(2 * np.pi * (80 + 40 * np.sin(x * 11)) * x)), 300, 1500) * np.sin(np.pi * x / d))
def coin(v=1.):
    d = .25; x = t_(d); return norm(sum(np.sin(2 * np.pi * f * x) * env_exp(d, .05 / (i + 1)) for i, f in enumerate([2300, 3700, 5200])) + hp(noise(d), 4000) * env_exp(d, .004) * .5) * v
def shimmer(d=1.4, f0=1500):
    x = t_(d); s = sum(np.sin(2 * np.pi * f0 * m * (1 + .2 * x / d) * x + m) / m for m in (1, 1.5, 2, 3)) * np.sin(np.pi * x / d) ** 2 * np.exp(-x / d); return norm(s)
def door(v=1.): d = .5; x = t_(d); return norm(lp(brown(d), 300)[:len(x)] * env_exp(d, .07) + np.sin(2 * np.pi * 95 * x) * env_exp(d, .05) * .6) * v
def click(): d = .04; return norm(hp(noise(d), 2500) * env_exp(d, .005))
crowd = lp(brown(DUR + 1), 500)[:N] * (.7 + .3 * np.sin(2 * np.pi * tt * 1.3)) + bp(noise(DUR + 1), 300, 1800)[:N] * .25   # the crowd of Jericó, no words
add(fx, crowd * env_lin([(0, .9), (H['detiene'], .7), (shot['P3'], .9), (shot['P4'], .4), (shot['P5'], .45), (H['levanta'], .45), (H['levanta'] + .5, .05), (S1a, 0),
                         (shot['P7'], 0), (shot['P7'] + .4, .4), (shot['P8'], .5), (H['l10'] + .3, 1.0), (S2a - .4, .6), (S2a, 0), (shot['P10'], 0), (shot['P10'] + .5, .25), (shot['P11'] + 1, 0), (DUR + 1, 0)]) * db(-30), 0, 1, -.1)
wind = bp(noise(DUR + 1), 200, 1500)[:N] * (.6 + .4 * np.sin(2 * np.pi * tt / 4.3))
add(fx, wind * env_lin([(0, .5), (S1a - .2, .4), (S1a, 0), (S1b, 0), (S1b + .3, .6), (shot['P8'], .3), (S2a, 0), (shot['P11'] - .3, 0), (shot['P11'] + .3, .8), (DUR + 1, .6)]) * db(-34), 0, 1, .1)
add(fx, paper(.6), .3, db(-34), .2)                                                                         # the paper title
for t0 in [.35, H['trepa'] - .05, H['rama'] - .1]: add(fx, bark(.3), t0, db(-29), -.15); add(fx, crk(.25), t0 + .2, db(-33), -.1)
add(fx, paper(.4), H['rama'] + .25, db(-33), .2)                                                            # Clawd shifts on the branch
for i in range(3): add(fx, coin(.7), H['rico'] + i * .09, db(-33), -.3)                                    # coins on the toll table
add(fx, step(.6), H['tapa'] - .1, db(-34), -.1)
for i in range(6): add(fx, step(.7), shot['P4'] + .1 + i * .16, db(-33), -.3 + i * .1)                     # running steps
for i in range(3): add(fx, bark(.25), shot['P4'] + 1.0 + i * .33, db(-30), -.1); add(fx, bark(.2), shot['P4'] + .7 + i * .3, db(-33), .2)
add(fx, paper(.5), H['levanta'], db(-36), 0)                                                                # cloth as Jesús lifts his head
for j in range(6): add(fx, paper(.4), H['nombre'] + .08 + j * .3, db(-29), [-.3, .3, -.2, .2, -.1, .1][j])  # one rustle per band opening
add(fx, shimmer(2.6, 1100), H['nombre'] + .9, db(-29), 0)
add(fx, bark(.5), H['deprisa'] + .05, db(-28), -.1); add(fx, thump(.6, 70), H['deprisa'] + .6, db(-27), 0); add(fx, paper(.4), H['recibio'], db(-33), .1)
for i in range(4): add(fx, step(.45), shot['P8'] + .3 + i * .45, db(-36), .2)
add(fx, door(.9), H['pecador'] + .5, db(-28), .3)                                                            # the door far away, just before silence 2
add(fx, paper(.4), S2b + .05, db(-34), -.1)                                                                 # cloth as Zaqueo stands
add(fx, shimmer(1.2, 1300), H['mitad'] + .05, db(-32), -.1)
for i in range(4): add(fx, coin(.9), H['cuatro'] + i * .25 + .05, db(-29), -.15 + i * .1)                   # four coins
for a_ in [H['salvacion'] + .2, H['salvw'] - .25, H['salvw'] + .15, H['casa2'] - .25, H['casa2'] + .1]: add(fx, click(), a_, db(-34), .1); add(fx, shimmer(.9, 1700), a_ + .02, db(-36), .1)
for i in range(3): add(fx, bark(.22), shot['P11'] + .2 + i * .6, db(-34), -.1)
add(fx, paper(1.0), H['llamaria'] - .1, db(-31), 0); add(fx, step(.4), H['pregunta'] + .05, db(-36), .1)
fx *= gate[:, None]

# ——— voice (ef_dora, no effects: level only) ———
vo = np.zeros(N)
for i, l in L.items():
    w, sr = sf.read(os.path.join(HERE, 'voices', i + '.wav'), dtype='float32')
    if w.ndim > 1: w = w.mean(1)
    w = soxr.resample(w, sr, SR); s = int(l['at'] * SR); vo[s:s + len(w)] += w[:N - s]
act = np.abs(vo) > 1e-4; vo *= db(-18) / rms(vo[act])
music *= db(-24) / rms(music[np.abs(music).sum(1) > 1e-5])
speak = uniform_filter1d(maximum_filter1d(act.astype(float), int(.25 * SR)), int(.25 * SR))
music = music * db(-6 * speak)[:, None]
mix = music + fx + vo[:, None]
mix += (bp(noise(DUR + 1), 200, 2000)[:N] * db(-62))[:, None]   # room tone: a breath of air far below −45 dB
mix = np.stack([limit(mix[:, c], .89) for c in (0, 1)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
mix = mix[:int(DUR * SR)]
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
for nm, a, b in [('silencio1', S1a + .1, S1b - .05), ('silencio2', S2a + .1, S2b - .05)]:
    seg_ = mix[int(a * SR):int(b * SR)]; print(nm, f'{a:.2f}-{b:.2f}s', f'{20 * np.log10(rms(seg_)):.1f} dBFS RMS', f'peak {20 * np.log10(np.abs(seg_).max() + 1e-12):.1f} dBFS')
print('mix done', DUR, 'instruments', sorted({e['inst'] for e in ev}))
print('credits:'); print(S.credits(sorted({e['inst'] for e in ev})))
