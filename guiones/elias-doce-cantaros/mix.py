"""12 cántaros… y fuego (1 Reyes 18:19–39): original score + foley + narration from timeline.json -> out/mix.wav. Run with the library's .venv python.
D Phrygian (drought, waiting, tension without fear) until silence 2; D major from the fire to the end. The score grows to the climax of the fire.
Two real silences (music, foley and reverb tails gated to zero, only a breath of room tone far below −45 dB): silencio1 (after «Nadie respondió»)
and silencio2 (after the prayer «Respóndeme, Señor, respóndeme»). The voice (ef_dora) has no effects: level only. −14 LUFS is done by mux."""
import sys, os, json
import numpy as np, soundfile as sf, soxr
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB') or os.path.abspath(os.path.join(HERE, '../..'))
sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR, add, bp, lp, hp, noise, brown, norm, t_, env_exp, whoosh, thump, step, limit
from scipy.ndimage import uniform_filter1d, maximum_filter1d

TL = json.load(open(os.path.join(HERE, 'timeline.json'), encoding='utf-8'))
H, L, DUR = TL['HIT'], TL['L'], TL['DUR']
N = int(DUR * SR) + SR
tt = np.arange(N) / SR
S.seed(18); rng = np.random.default_rng(18)
def db(x): return 10 ** (x / 20)
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
def env_lin(pts): xs, ys = zip(*pts); return np.interp(tt, xs, ys)
shot = {a: b for a, b, _ in TL['SHOTS']}
S1a, S1b = H['silencio1'], H['l08']          # silence 1
S2a, S2b = H['silencio2'], H['l13']          # silence 2
ev = []
def n(t, inst, p, d, v, pan=0., **k): ev.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **k))

# ——— P1–P2 hook: contrabass pedal on D; a 4-note harp motif, three times (one per round of jars), each a little tenser; unresolved ———
n(.05, 'contrabass', 'D2', shot['P3'] + .3, .26, 0, attack=.8, release=.8)
motifs = [['D4', 'Eb4', 'F4', 'G4'], ['D4', 'Eb4', 'G4', 'A4'], ['D4', 'Eb4', 'A4', 'Bb4']]
for m, t0 in zip(motifs, [H['l01'] + .35, H['l02'] + .05, H['otra1'] + .05]):
    for j, p in enumerate(m): n(t0 + j * .2, 'harp', p, 1.6, .3 + .03 * j, -.2)
n(H['nofuego'] - .2, 'harp', 'Eb4', 2.2, .26, .2); n(H['nofuego'] - .2, 'cellos', 'Eb3', 1.8, .16, 0, attack=.4, release=.6)
# ——— P3 memory: a long filtered cello chord; violas enter on «cuatrocientos cincuenta» ———
a, b = shot['P3'], shot['P4'] + .3
for p, v in [('D3', .22), ('A3', .18)]: n(a, 'cellos', p, b - a, v, -.15, attack=1.0, release=.6)
for p, v in [('F3', .18), ('C4', .16)]: n(H['cuatro'], 'violas', p, b - H['cuatro'], v, .15, attack=.6, release=.6)
# ——— P4 until the afternoon: a repetitive viola pulse in D Phrygian that does not move ———
a, b = shot['P4'], S1a - .3
tc = a; k = 0
while tc < b:
    n(tc, 'violas', ['D4', 'Eb4'][k % 2], .75, .2, .1); tc += .86; k += 1
n(a, 'contrabass', 'D2', b - a, .2, 0, attack=.5, release=.3)
# ——— (silence 1) P6 twelve stones: one plucked harp note per stone (ascending), over the contrabass ———
scale = ['D3', 'Eb3', 'F3', 'G3', 'A3', 'Bb3', 'C4', 'D4', 'Eb4', 'F4', 'G4', 'A4']
t0 = H['l08'] + .3
for i, p in enumerate(scale): n(t0 + i * .1 + .3, 'harp', p, 1.2, .26 + .01 * i, -.3 + i * .05)
n(S1b, 'contrabass', 'D2', shot['P8'] - S1b + .5, .2, 0, attack=.6, release=.6)
# ——— P7 the trench: a lone flute, long ———
for j, (p, d) in enumerate([('A4', 1.1), ('Bb4', .6), ('A4', 1.4)]): n(shot['P7'] + .1 + [0, 1.1, 1.7][j], 'flute', p, d * .95, .26, .2, attack=.1)
# ——— P8 the prayer: a still viola + cello chord, very low; it stops before silence 2 ———
a, b = shot['P8'], S2a - .2
for p, v, i in [('D3', .16, 'cellos'), ('A3', .14, 'violas'), ('Eb4', .12, 'violas')]: n(a, i, p, b - a, v, 0, attack=.8, release=.3)
# ——— P9 the fire: timpani on «cayó»; a D major harp arpeggio from the top down (following the light); violins + celesta crescendo; horn on «fuego» ———
X = H['cayo']
n(X, 'timpani', 'D3', 2.0, .5, 0); n(X + .55, 'timpani', 'D3', 1.6, .34, 0)
for j, p in enumerate(['D6', 'A5', 'F#5', 'D5', 'A4', 'F#4', 'D4', 'A3', 'D3']): n(X + .02 + j * .07, 'harp', p, 2.2, .42, .2 - j * .04)
for p, v in [('D4', .3), ('F#4', .3), ('A4', .3), ('D5', .28)]: n(X, 'violins', p, shot['P11'] - X, v, .1, attack=.9, release=1.2)
for j, p in enumerate(['D6', 'F#6', 'A6', 'D7']): n(X + .3 + j * .25, 'celesta', p, 2.4, .3, .25)
for p, v, i, pan in [('D2', .38, 'contrabass', 0), ('D3', .36, 'cellos', -.3), ('A3', .32, 'violas', -.1)]: n(X, i, p, shot['P11'] - X + .4, v, pan, attack=.4, release=1.4)
for p, v in [('A3', .36), ('D4', .32)]: n(H['fuegow'], 'french_horn', p, 3.2, v, -.1, attack=.25, release=1.4)
# ——— P10 consumed: loose celesta notes on «piedras» (the P6 motif reversed, descending) ———
for j, p in enumerate(['A6', 'F#6', 'D6', 'A5', 'F#5', 'D5']): n(H['piedras2'] + j * .12, 'celesta', p, 1.8, .26, -.2 + j * .08)
# ——— P11 the people bow: horn + cellos in an open chord; harp ———
a = shot['P11']
for p, v, i in [('D3', .3, 'french_horn'), ('A3', .28, 'french_horn'), ('D3', .26, 'cellos'), ('A2', .22, 'contrabass')]: n(a, i, p, shot['P12'] - a + 1.2, v, 0, attack=.6, release=1.4)
for j, p in enumerate(['D4', 'F#4', 'A4', 'D5']): n(H['postro'] + j * .14, 'harp', p, 2.4, .32, .15)
# ——— P12 end: the 4-note motif of P1, now resolved in D major, harp + flute, closing on the tonic ———
a = shot['P12'] + .4
for j, p in enumerate(['D4', 'E4', 'F#4', 'A4']): n(a + j * .3, 'harp', p, 2.0, .32, -.2)
for j, (p, d) in enumerate([('A4', .8), ('F#4', .8), ('E4', .8), ('D4', 2.6)]): n(H['l17'] - 1.6 + j * .82, 'flute', p, d, .26, .2, attack=.08)
for j, p in enumerate(['D3', 'A3', 'D4', 'F#4', 'A4', 'D5']): n(H['l17'] + .9 + j * .1, 'harp', p, 3.0, .3, -.2 + j * .08)
for p, v, i in [('D3', .2, 'cellos'), ('A3', .17, 'violas'), ('F#4', .14, 'violins')]: n(a, i, p, DUR - a, v, 0, attack=1.2, release=1.2)

music = S.render(ev, dur=DUR + 1); music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]
music = S.room(music, size=.55, mix=.22); music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]
# the music grows to the fire: a slow level ramp (the voice stays on top through the ducking below)
music *= env_lin([(0, .8), (shot['P8'], .7), (S2a, .7), (H['cayo'], 1.25), (shot['P11'], 1.1), (DUR + 1, .95)])[:, None]
# the two silences: everything but the room tone falls to zero (the gate is after the reverb)
gate = env_lin([(0, 1), (S1a - .25, 1), (S1a + .05, 0), (S1b - .02, 0), (S1b + .2, 1), (S2a - .3, 1), (S2a + .05, 0), (S2b - .02, 0), (S2b + .05, 1), (DUR + 1, 1)])
music *= gate[:, None]

# ——— foley ———
fx = np.zeros((N, 2))
def paper(d=.6): return norm(bp(noise(d), 1400, 7000) * np.sin(np.pi * t_(d) / d) ** 1.5)
def pour(d=1.2): x = t_(d); return norm(bp(noise(d), 600, 5000) * np.minimum(1, x / .08) * np.minimum(1, (d - x) / .2) * (.75 + .25 * np.sin(2 * np.pi * 13 * x)))
def splash(d=.5): return norm(bp(noise(d), 500, 6000) * np.minimum(1, t_(d) / .01) * np.exp(-t_(d) / .12))
def clay(v=1.):   # an empty jar set down: a hollow cardboard knock
    d = .3; x = t_(d); return norm(np.sin(2 * np.pi * 180 * x) * env_exp(d, .05) + .6 * np.sin(2 * np.pi * 410 * x) * env_exp(d, .03) + lp(noise(d), 900) * env_exp(d, .01) * .4) * v
def shimmer(d=1.4, f0=1500):
    x = t_(d); s = sum(np.sin(2 * np.pi * f0 * m * (1 + .2 * x / d) * x + m) / m for m in (1, 1.5, 2, 3)) * np.sin(np.pi * x / d) ** 2 * np.exp(-x / d); return norm(s)
def crackle(d):
    x = noise(d); c = (rng.random(len(x)) > .9993).astype(float); return norm(bp(np.convolve(c, np.exp(-np.arange(200) / 30), 'same') * np.sign(x), 1500, 7000))
def spark(): d = .12; return norm(hp(noise(d), 3000) * env_exp(d, .015))
def hiss(d=1.2): x = t_(d); return norm(bp(noise(d), 2500, 9000) * np.sin(np.pi * x / d) ** 1.2)
wind = bp(noise(DUR + 1), 200, 1500)[:N] * (.6 + .4 * np.sin(2 * np.pi * tt / 4.3))
add(fx, wind * env_lin([(0, .8), (shot['P3'], .6), (shot['P4'], .7), (S1a - .2, .6), (S1a, 0), (S1b, 0), (S1b + .4, .4), (shot['P7'], .5), (shot['P8'], .35), (S2a - .5, 0), (S2b, 0),
                        (shot['P11'], 0), (shot['P12'], .3), (DUR + 1, .35)]) * db(-31), 0, 1, -.1)
crowd = lp(brown(DUR + 1), 400)[:N] * (.7 + .3 * np.sin(2 * np.pi * tt * 1.1))           # a low murmur of the multitude, far
add(fx, crowd * env_lin([(0, 0), (shot['P3'], 0), (H['cuatro'], .6), (shot['P4'], .5), (shot['P4'] + .5, 1), (S1a - .4, .6), (S1a, 0), (DUR + 1, 0)]) * db(-33), 0, 1, -.2)
clamor = bp(noise(DUR + 1), 250, 900)[:N] * (np.sin(2 * np.pi * tt / 1.25) ** 2)            # distant rhythmic calling with no words
add(fx, clamor * env_lin([(0, 0), (shot['P4'] - .6, 0), (shot['P4'] + .4, 1), (H['l07'], .6), (H['l07'] + .5, 0), (DUR + 1, 0)]) * db(-36), 0, 1, -.3)
add(fx, paper(.6), .3, db(-33), 0)                                                              # the paper title
for a_, b_ in [(.6, H['l02'] - .3), (H['l02'] + .5, H['otra1'] - .2), (H['otra1'] + .35, H['otra2'] + .2)]:
    add(fx, pour(b_ - a_), a_, db(-27), .15); add(fx, splash(.5), a_ + .15, db(-31), 0)
for g in [H['l02'] + .15, H['otra1'], H['otra2']]:
    for j in range(4): add(fx, clay(.8), g + j * .07 + .25, db(-30), -.3 + j * .05)
for i in range(12): add(fx, thump(.5, 110), H['l08'] + .3 + i * .1 + .3, db(-30), -.3 + i * .05)   # a cardboard knock per stone
add(fx, paper(1.2), H['zanja'] - .2, db(-31), .1)                                                # the trench cut
water = bp(noise(DUR + 1), 300, 2500)[:N] * (.8 + .2 * np.sin(2 * np.pi * tt * 3))
add(fx, water * env_lin([(0, 0), (shot['P7'] - .5, 0), (H['l10'], .9), (shot['P8'] - .2, .7), (shot['P8'] + .3, 0), (DUR + 1, 0)]) * db(-31), 0, 1, 0)
for j in range(5): add(fx, paper(.35), H['cayo'] + j * .14, db(-29), [-.3, .3, -.15, .15, 0][j])  # one rustle per cloud sheet opening
add(fx, shimmer(2.6, 1100), S2b + .02, db(-27), 0); add(fx, whoosh(.9), H['fuegow'] - .2, db(-25), 0); add(fx, thump(.9, 55), H['fuegow'] + .08, db(-20), 0)
add(fx, crackle(DUR + 1)[:N] * env_lin([(0, 0), (H['fuegow'], 0), (H['fuegow'] + .3, 1), (shot['P11'], .6), (shot['P12'], .2), (DUR + 1, .15)]), 0, db(-33), 0)
for i in range(12): add(fx, spark(), H['piedras2'] + (11 - i) * .055 + .1, db(-33), -.3 + i * .05)
add(fx, norm(bp(noise(1.0), 500, 3000) * np.sin(np.pi * t_(1.0)) ** 2), H['polvo'], db(-33), 0)
add(fx, hiss(1.4), H['lamio'], db(-27), .3); add(fx, hiss(1.0), H['lamio'] + .5, db(-30), -.3)
for j in range(4): add(fx, paper(.5), H['postro'] + j * .22, db(-30), -.3 + j * .2)              # cloth rustle as the rows kneel
add(fx, lp(brown(2.0), 300) * np.sin(np.pi * t_(2.0) / 2.0), H['postro'], db(-31), 0)              # one low murmur of the people (L-cut)
add(fx, step(.6), H['pregunta'] - .2, db(-32), .1); add(fx, clay(.5), shot['P12'] + 1.4, db(-34), .3)
fx *= gate[:, None]

# ——— voice (ef_dora, no effects: level only) ———
vo = np.zeros(N)
for i, l in L.items():
    w, sr = sf.read(os.path.join(HERE, 'voices', i + '.wav'), dtype='float32')
    if w.ndim > 1: w = w.mean(1)
    w = soxr.resample(w, sr, SR); s = int(l['at'] * SR); vo[s:s + len(w)] += w[:N - s]
act = np.abs(vo) > 1e-4; vo *= db(-18) / rms(vo[act])
music *= db(-25) / rms(music[np.abs(music).sum(1) > 1e-5])
speak = uniform_filter1d(maximum_filter1d(act.astype(float), int(.25 * SR)), int(.25 * SR))
music = music * db(-6 * speak)[:, None]
mix = music + fx + vo[:, None]
mix += (bp(noise(DUR + 1), 200, 2000)[:N] * db(-62))[:, None]   # room tone: a breath of air far below −45 dB
mix = np.stack([limit(mix[:, c], .89) for c in (0, 1)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
mix = mix[:int(DUR * SR)]
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
for nm, a, b in [('silencio1', S1a + .1, S1b - .05), ('silencio2', S2a + .1, S2b - .05)]:
    seg_ = mix[int(a * SR):int(b * SR)]; print(nm, f'{a:.2f}-{b:.2f}s', f'{20 * np.log10(rms(seg_)):.1f} dBFS RMS')
print('mix done', DUR, 'instruments', sorted({e['inst'] for e in ev}))
print('credits:'); print(S.credits(sorted({e['inst'] for e in ev})))
