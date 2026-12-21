"""La noche en que no hubo lugar (Lucas 2:1-20): original score + foley + narration from timeline.json -> out/mix.wav. Run with the library's .venv python.
E minor, sparse, until silence 2; E major from the sky that opens to the end. One four-note question (E-G-F#-B, it never closes) on the harp in the dark;
the horn answers it in the climax and the flute closes it on the tonic when the door opens. Two real silences (music, foley and tails gated to zero;
only room tone far below -45 dB): after l04, the closed door, and after l10, the angel gone. Voice ef_dora: level only. -14 LUFS is done by mux."""
import sys, os, json
import numpy as np, soundfile as sf, soxr
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB') or os.path.abspath(os.path.join(HERE, '../..'))
sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR, add, bp, lp, noise, brown, norm, t_, env_exp, whoosh, thump, step, limit
from scipy.ndimage import uniform_filter1d, maximum_filter1d

TL = json.load(open(os.path.join(HERE, 'timeline.json'), encoding='utf-8'))
H, L, DUR = TL['HIT'], TL['L'], TL['DUR']
N = int(DUR * SR) + SR
tt = np.arange(N) / SR
S.seed(12); rng = np.random.default_rng(24)
def db(x): return 10 ** (x / 20)
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
def env_lin(pts): xs, ys = zip(*pts); return np.interp(tt, xs, ys)
shot = {a: b for a, b, _ in TL['SHOTS']}
S1a, S1b = H['sil1'], H['l05'] - .02
S2a, S2b = H['sil2'], H['cielo']
X = H['cielo']
ev = []
def n(t, inst, p, d, v, pan=0., **k): ev.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **k))
def pad(t0, t1, ch, atk=.9, rel=.9):
    for inst, p, v in ch: n(t0, inst, p, t1 - t0, v, {'contrabass': 0, 'cellos': -.2, 'violas': .1, 'violins': .25, 'french_horn': -.1}[inst], attack=atk, release=rel)
Q4 = ['E4', 'G4', 'F#4', 'B3']   # the question

# P1-P2 the road: a low E, the question on the harp, walking plucks
pad(.03, shot['P3'] + .4, [('contrabass', 'E2', .2), ('cellos', 'B2', .17)], .7, .8)
for j, p in enumerate(Q4): n(.1 + j * .52, 'harp', p, 2.4, .34, -.2)
for j, tc in enumerate(np.arange(shot['P2'] + .15, shot['P3'] - .1, .56)): n(tc, 'harp', ['E3', 'B3', 'G3', 'B3', 'C3', 'G3', 'D3', 'A3'][j % 8], 1.4, .25, -.15)
pad(H['l03'] - .1, shot['P3'] + .5, [('violas', 'G3', .15), ('violas', 'E4', .13)], .9, .8)
# P3 the door: one viola note and a bare fifth, cut by the silence
pad(shot['P3'] + .1, S1a, [('violas', 'B3', .18), ('cellos', 'E3', .16)], .4, .2)
for j, p in enumerate(Q4[2:]): n(H['l04'] + .2 + j * .6, 'harp', p, 1.2, .28, -.2)
# after silence 1: one celesta note = one light; then a lullaby third on the harp and a flute above
n(H['luz'], 'celesta', 'B5', 2.8, .4, .1); n(H['luz'] + .75, 'celesta', 'G5', 2.6, .28, .15)
pad(H['l05'] + .4, shot['P6'] + .5, [('cellos', 'C3', .15), ('violas', 'G3', .15), ('violas', 'E4', .13)], 1.1, .9)
for j, tc in enumerate(np.arange(shot['P5'] + .1, shot['P6'] - .2, .47)): n(tc, 'harp', ['C4', 'E4', 'G4'][j % 3], 1.8, .25, -.15)
for j, (p, d) in enumerate([('B4', .9), ('G4', .5), ('A4', .9), ('E4', 1.3)]): n(shot['P5'] + .35 + [0, .9, 1.4, 2.2][j], 'flute', p, d, .22, .2, attack=.1)
# P6 the field: open fifth, low flute; at the glory the strings bloom, still minor
pad(shot['P6'] + .1, H['gloria'] + .1, [('contrabass', 'A1', .16), ('cellos', 'E3', .16)], .8, .4)
for j, (p, d) in enumerate([('E4', .9), ('A4', .6), ('B4', 1.0)]): n(H['l07'] + .2 + [0, .8, 1.4][j], 'flute', p, d, .24, -.2, attack=.12)
g = H['gloria']
for j, p in enumerate(['A3', 'E4', 'A4', 'B4', 'E5', 'A5', 'B5', 'E6']): n(g + j * .07, 'harp', p, 2.6, .34, -.3 + j * .08)
pad(g, shot['P7'] + .3, [('contrabass', 'A1', .3), ('cellos', 'A2', .26), ('violas', 'E4', .26), ('violins', 'B4', .24), ('violins', 'E5', .22)], .35, .7)
# P7 the angel: high, still strings; a celesta note on «Salvador», the light over Bethlehem
pad(shot['P7'], S2a, [('cellos', 'C3', .18), ('violas', 'G4', .18), ('violins', 'B4', .17), ('violins', 'E5', .15)], .5, .25)
for j, p in enumerate(['E5', 'G5', 'B5']): n(H['l10'] + .1 + j * .3, 'harp', p, 1.6, .24, .1)
n(H['salvador'], 'celesta', 'E6', 1.0, .36, -.2)
# P8 CLIMAX in E major: timpani + full strings as the first sheet parts; one rising harp run per sheet; the horn answers the question
e8 = shot['P9'] + .5
n(X, 'timpani', 'E3', 2.4, .55); n(X + 1.2, 'timpani', 'B2', 2.0, .4)
pad(X, e8, [('contrabass', 'E2', .42), ('cellos', 'E3', .36), ('cellos', 'B3', .32), ('violas', 'G#3', .32), ('violas', 'E4', .32), ('violins', 'B4', .32), ('violins', 'E5', .32), ('violins', 'G#5', .28)], .16, 1.0)
for i in range(5):
    for j, p in enumerate([['E3', 'B3', 'E4'], ['G#3', 'E4', 'G#4'], ['B3', 'G#4', 'B4'], ['E4', 'B4', 'E5'], ['G#4', 'E5', 'G#5']][i]): n(X + .1 + i * .24 + j * .07, 'harp', p, 2.4, .36, -.35 + .17 * i)
for j, (p, d) in enumerate([('E4', .7), ('G#4', .6), ('B4', 1.6)]): n(X + .15 + [0, .65, 1.2][j], 'french_horn', p, d, .44, -.1, attack=.08, release=.6)
for i in range(12): n(X + .7 + i * .16, 'celesta', ['E6', 'B5', 'G#6', 'E6', 'B6', 'G#6'][i % 6], 1.6, .24, -.6 + 1.2 * rng.random())
# P9 they run: quick harp, light timpani; P10 they find him: everything rests on one soft chord
for j, tc in enumerate(np.arange(shot['P9'], shot['P10'] - .05, .155)): n(tc, 'harp', ['A3', 'C#4', 'E4', 'A4', 'E4', 'C#4'][j % 6], .8, .32, .1)
for tc in np.arange(shot['P9'], shot['P10'] - .2, .31): n(tc, 'timpani', 'A2', .3, .2)
pad(shot['P10'] - .05, shot['P11'] + .9, [('cellos', 'A2', .24), ('violas', 'E4', .22), ('violins', 'C#5', .2), ('violins', 'B4', .16)], .3, .9); n(shot['P10'] + .05, 'celesta', 'C#6', 2.2, .34, .1)
# P11 the same door: the question again, alone; as the leaves turn, the flute closes it on E
for j, p in enumerate(Q4): n(H['l13'] + .05 + j * .42, 'harp', p, 2.0, .3, -.2)
o = H['abre']
pad(o, DUR, [('contrabass', 'E2', .22), ('cellos', 'B2', .2), ('violas', 'G#3', .2), ('violas', 'E4', .17), ('violins', 'B4', .16)], .8, 1.1)
for j, p in enumerate(['E3', 'B3', 'E4', 'G#4', 'B4', 'E5', 'G#5']): n(o + .1 + j * .12, 'harp', p, 3.2, .34, -.3 + j * .09)
for j, (p, d) in enumerate([('E5', .9), ('G#5', .9), ('F#5', .9), ('E5', 3.0)]): n(H['l14'] + .5 + j * .92, 'flute', p, d, .26, .2, attack=.09)
for j, p in enumerate(['E4', 'G#4', 'B4', 'E5']): n(H['l15'] + .9 + j * .36, 'harp', p, 2.8, .3, -.15)
n(H['fin'] + .1, 'celesta', 'E6', 1.4, .3, .15)

def fit(x): return np.pad(x, ((0, max(0, N - len(x))), (0, 0)))[:N]
music = fit(S.room(fit(S.render(ev, dur=DUR + 1)), size=.6, mix=.24))
music *= env_lin([(0, .85), (shot['P3'], .8), (H['l05'], .72), (g - .1, .85), (g + .4, 1.0), (shot['P7'], .85), (X - .02, .85), (X, 2.1), (shot['P9'], 1.5), (shot['P10'], .95), (o, .9), (o + 1, 1.05), (DUR + 1, .95)])[:, None]
gate = env_lin([(0, 1), (S1a - .22, 1), (S1a + .04, 0), (S1b - .02, 0), (S1b + .06, 1), (S2a - .25, 1), (S2a + .04, 0), (S2b - .02, 0), (S2b + .02, 1), (DUR + 1, 1)])
music *= gate[:, None]

# ——— foley (synthesised) ———
fx = np.zeros((N, 2))
def paper(d=.6): return norm(bp(noise(d), 1400, 7000) * np.sin(np.pi * t_(d) / d) ** 1.5)
def straw(d=.5): x = noise(d); return norm(bp(x * (rng.random(len(x)) < .05), 2000, 8000) * np.sin(np.pi * t_(d) / d))
def shimmer(d=1.4, f0=1500): x = t_(d); return norm(sum(np.sin(2 * np.pi * f0 * m * (1 + .2 * x / d) * x + m) / m for m in (1, 1.5, 2, 3)) * np.sin(np.pi * x / d) ** 2 * np.exp(-x / d))
def bell(f, d=.5): x = t_(d); return norm((np.sin(2 * np.pi * f * x) + .4 * np.sin(2 * np.pi * f * 2.76 * x)) * env_exp(d, .12))
def knock(): d = .22; x = t_(d); return norm(np.sin(2 * np.pi * 170 * x) * env_exp(d, .03) + .5 * np.sin(2 * np.pi * 410 * x) * env_exp(d, .015) + .3 * bp(noise(d), 600, 2500) * env_exp(d, .01))
def creak(d=1.1): x = t_(d); f = 95 + 60 * (x / d) + 6 * np.sin(2 * np.pi * 3 * x); s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (rng.random(len(x)) * .4 + .6); return norm(bp(s, 350, 1800) * np.sin(np.pi * x / d) ** 1.4)
def bed(x, pts, g, pan=0.): add(fx, x[:N] * env_lin(pts) * db(g), 0, 1, pan)
wind = bp(noise(DUR + 1), 200, 1100)[:N] * (.65 + .35 * np.sin(2 * np.pi * tt / 3.9))
bed(wind, [(0, .8), (shot['P3'], .7), (S1a - .1, .5), (S1a, 0), (S1b, 0), (shot['P5'], .3), (shot['P6'], .8), (g, .5), (g + .6, 0), (shot['P9'] - .05, 0), (shot['P9'], 1), (shot['P10'], .1), (shot['P11'], .35), (o + 1, 0), (DUR + 1, 0)], -36)
town = bp(noise(DUR + 1), 250, 1600)[:N] * (.5 + .5 * np.abs(np.sin(2 * np.pi * tt * 1.7) * np.sin(2 * np.pi * tt * .43)))
bed(town, [(0, .7), (shot['P2'], .5), (shot['P2'] + .6, 0), (shot['P3'] - .2, 0), (shot['P3'] + .3, 1), (S1a - .05, .9), (S1a, 0), (DUR + 1, 0)], -36, .2)
crick = (np.sin(2 * np.pi * 4300 * tt) * (np.sin(2 * np.pi * 14 * tt) > .6) * (np.sin(2 * np.pi * .9 * tt) > 0))
bed(crick, [(0, 0), (shot['P6'], 0), (shot['P6'] + .5, .8), (g - .05, .8), (g + .1, 0), (DUR + 1, 0)], -46, .3)
add(fx, paper(.6), .02, db(-33), 0)
for tc in np.arange(.1, shot['P3'] - .2, .38): add(fx, step(.4), tc, db(-36), -.2 + .1 * rng.random())
for tc in (H['l04'] - .12, H['l04'] + .08, H['l04'] + .28): add(fx, knock(), tc, db(-27), -.1)                     # José at the door
add(fx, shimmer(2.0, 1250), H['luz'], db(-29), .1)                                                             # the small light
for i in range(3): add(fx, paper(.32), H['l06'] + .12 + i * .32, db(-33), .1)                                    # three strips of linen
add(fx, straw(.8), H['acuesta'] + .35, db(-29), .1)
for tc, f, p in [(H['l07'] - .1, 1900, -.4), (H['l07'] + .9, 2300, .4), (H['l07'] + 1.8, 2100, -.2)]: add(fx, bell(f), tc, db(-37), p)
for i in range(3): add(fx, shimmer(1.8, 1000 + 250 * i), g + i * .22, db(-29 - i), [-.3, .3, 0][i])
add(fx, shimmer(2.4, 900), shot['P7'] + .1, db(-33), .1); add(fx, shimmer(.8, 2000), H['salvador'], db(-33), -.3)
for i in range(5): add(fx, paper(1.0), X + i * .24, db(-25), [-.4, .4, -.2, .2, 0][i]); add(fx, whoosh(.9, .8), X + .05 + i * .24, db(-30), [.4, -.4, .2, -.2, 0][i])   # five skies
for i in range(26): add(fx, bell(1500 + 2200 * rng.random(), .7), X + .5 + 2.0 * rng.random(), db(-41), 1.6 * rng.random() - .8)     # the multitude, a scatter of glass
for tc in np.arange(shot['P9'], shot['P10'] - .05, .15): add(fx, step(.7), tc, db(-31), rng.uniform(-.3, .3))
add(fx, straw(.5), shot['P10'] + .1, db(-34), .3)
add(fx, thump(.25, 120), o - .08, db(-31), 0); add(fx, creak(1.1), o + .02, db(-34), 0); add(fx, whoosh(1.4, .7), o + .15, db(-32), 0); add(fx, shimmer(2.4, 1100), o + .3, db(-32), 0)
fx *= gate[:, None]

# ——— voice ———
vo = np.zeros(N)
for i, l in L.items():
    w, sr = sf.read(os.path.join(HERE, 'voices', i + '.wav'), dtype='float32')
    if w.ndim > 1: w = w.mean(1)
    w = soxr.resample(w, sr, SR); s = int(l['at'] * SR); vo[s:s + len(w)] += w[:N - s]
act = np.abs(vo) > 1e-4; vo *= db(-18) / rms(vo[act])
music *= db(-25) / rms(music[np.abs(music).sum(1) > 1e-5])
speak = uniform_filter1d(maximum_filter1d(act.astype(float), int(.25 * SR)), int(.25 * SR))
music = music * db(-6 * speak)[:, None]
mix = music + fx + vo[:, None] + (bp(noise(DUR + 1), 200, 2000)[:N] * db(-62))[:, None]
mix = np.stack([limit(mix[:, c], .89) for c in (0, 1)], 1)[:int(DUR * SR)]
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
def lev(a, b): return 20 * np.log10(rms(mix[int(a * SR):int(b * SR)]))
print('silence 1 %.2f-%.2f s: %.1f dBFS RMS' % (S1a, S1b, lev(S1a + .1, S1b - .05))); print('silence 2 %.2f-%.2f s: %.1f dBFS RMS' % (S2a, S2b, lev(S2a + .1, S2b - .05)))
print('shots dB', {k: round(float(lev(v, min(v + 1.4, DUR))), 1) for k, v in shot.items()}, 'voice/music', round(float(20 * np.log10(rms(vo[act]) / rms(music[act]))), 1), 'peak', round(float(np.abs(mix).max()), 2))
print('mix done', DUR, sorted({e['inst'] for e in ev})); print(S.credits(sorted({e['inst'] for e in ev})))
