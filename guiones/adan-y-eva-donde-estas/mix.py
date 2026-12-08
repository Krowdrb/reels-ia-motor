"""¿Dónde estás? (Génesis 3): original score from free samples (harp, strings, flute, celesta, horn, timpani) + foley + clean narration
from timeline.json -> out/mix.wav. D dorian (dusk) until silence 2, D major from the clothing to the end. Two real silences (music, foley and
reverb tails gated to zero): silencio1 (after «Oí tu voz…») and silencio2 (after «…y polvo»). The voice has no effects. −14 LUFS is done by mux."""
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
S.seed(11); rng = np.random.default_rng(5)
def db(x): return 10 ** (x / 20)
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
def env_lin(pts): xs, ys = zip(*pts); return np.interp(tt, xs, ys)
shot = {a: b for a, b, _ in TL['SHOTS']}
S1a, S1b = H['silencio1'], H['l08']          # silence 1
S2a, S2b = H['silencio2'], H['l11']          # silence 2
ev = []
def n(t, inst, p, d, v, pan=0., **k): ev.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **k))

# ——— P1: the question. A low D pedal, a three-note flute motif that rises and stays open on «¿Dónde estás tú?» ———
n(.1, 'contrabass', 'D2', shot['P3'] + .3, .22, 0, attack=1.6, release=1.0)
for tn, p, d in [(.9, 'A4', .8), (1.75, 'B4', .8), (2.6, 'D5', 1.0), (H['donde'] - .1, 'E5', 1.6)]: n(tn, 'flute', p, d, .28, .2, attack=.1)
n(H['donde'], 'celesta', 'E6', 2.0, .22, .3)
# ——— P2–P3: harp arpeggios in D dorian, violas pulsing; a celesta shimmer runs with the wave ———
C_ = [['D3', 'A3', 'D4', 'F4'], ['C3', 'G3', 'C4', 'E4'], ['Bb2', 'F3', 'Bb3', 'D4'], ['C3', 'G3', 'C4', 'E4']]
a, b, beat, k, tc = shot['P2'], shot['P4'] + .3, .455, 0, shot['P2']
while tc < b:
    ch = C_[int((tc - a) // (beat * 8)) % 4]; n(tc, 'harp', ch[[0, 1, 2, 3, 2, 1, 2, 3][k % 8]], 1.2, .26, -.2); tc += beat; k += 1
for p in ['D3', 'A3']: n(a, 'violas', p, b - a, .17, .1, attack=.8, release=.6)
for j, p in enumerate(['A6', 'G6', 'E6', 'D6', 'C6', 'A5']): n(shot['P3'] + .3 + j * .35, 'celesta', p, 1.4, .18, .5 - j * .2)
# ——— P4: the memory: cellos alone, one long chord ———
for p, v in [('D2', .24), ('A2', .2), ('F3', .16)]: n(shot['P4'] + .1, 'cellos', p, shot['P5'] - shot['P4'] + .6, v, 0, attack=.9, release=.8)
# ——— P5: fig leaves — short harp and flute ———
for j, p in enumerate(['D4', 'F4', 'A4']): n(H['higuera'] - .1 + j * .12, 'harp', p, 1.6, .28, .1)
n(H['higuera'] + .2, 'flute', 'G4', 1.0, .24, .2, attack=.08)
n(shot['P5'], 'contrabass', 'D2', S1a - shot['P5'] - .2, .18, 0, attack=.6, release=.3)
# ——— P6 after silence 1: violas in D minor, very low ———
for p in ['D3', 'F3', 'A3']: n(S1b + .05, 'violas', p, shot['P7'] - S1b + .4, .16, 0, attack=1.0, release=.6)
# ——— P7: one long note going down per hard word; timpani on «dolor» ———
for tn, p in [(H['dolor'], 'D3'), (H['espinos'], 'C3'), (H['sudor'], 'Bb2'), (H['polvo'], 'A2')]:
    n(tn, 'cellos', p, S2a - tn - .1, .26, -.1, attack=.15, release=.15); n(tn, 'contrabass', {'D3': 'D2', 'C3': 'C2', 'Bb2': 'Bb1', 'A2': 'A1'}[p], S2a - tn - .1, .2, .1, attack=.15, release=.15)
n(H['dolor'], 'timpani', 'D3', 2.0, .32, 0)
# ——— P8 the climax: soft timpani on «Dios»; harp in D major; violins and celesta rising; horn on «los vistió» ———
X = S2b
n(X + .02, 'timpani', 'D3', 2.2, .26, 0)
for j, p in enumerate(['D3', 'A3', 'D4', 'F#4', 'A4', 'D5', 'F#5', 'A5']): n(X + .1 + j * .09, 'harp', p, 2.4, .34, -.3 + j * .08)
for p, v, i in [('D3', .2, 'cellos'), ('A3', .2, 'violas'), ('D4', .22, 'violins'), ('F#4', .22, 'violins'), ('A4', .24, 'violins')]: n(X + .3, i, p, shot['P9'] - X + .8, v, 0, attack=2.2, release=1.2)
for j, p in enumerate(['A5', 'D6', 'F#6', 'A6']): n(H['tunicas'] + j * .3, 'celesta', p, 1.8, .24 + .03 * j, .2)
for p in ['D3', 'A3', 'F#4']: n(H['vistio'], 'french_horn', p, 3.2, .3, 0, attack=.35, release=1.6)
for j, p in enumerate(['D4', 'F#4', 'A4', 'D5', 'F#5', 'A5', 'D6']): n(H['vistio'] - .25 + j * .05, 'harp', p, 2.4, .36, .1)
# ——— P9 to the east: walking pulse in violas and harp; the flute motif of P1, now resolved ———
a, b = shot['P9'], shot['P10']
for j in range(int((b - a) / .455) + 1): n(a + j * .455, 'harp', ['D3', 'A3', 'F#3', 'A3'][j % 4], 1.0, .24, -.2)
n(a, 'violas', 'A3', b - a + .4, .17, .1, attack=.6, release=.5)
for tn, p, d in [(a + .5, 'A4', .8), (a + 1.3, 'B4', .8), (a + 2.1, 'D5', 1.6)]: n(tn, 'flute', p, d, .26, .2, attack=.1)
# ——— P10 the guarded way: cellos and horn, one long chord; celesta very low ———
a, b = shot['P10'], shot['P11']
for p, v, i in [('D2', .22, 'contrabass'), ('A2', .22, 'cellos'), ('D3', .2, 'cellos'), ('A3', .22, 'french_horn'), ('F#4', .16, 'violins')]: n(a + .1, i, p, b - a + .4, v, 0, attack=1.0, release=1.0)
for j, p in enumerate(['F#6', 'E6', 'D6', 'A5']): n(H['vida'] - .6 + j * .45, 'celesta', p, 1.6, .16, .3)
# ——— P11: strings held in D major, not going down ———
a = shot['P11']
for p, v, i in [('D3', .2, 'cellos'), ('A3', .18, 'violas'), ('D4', .18, 'violins'), ('F#4', .18, 'violins')]: n(a + .1, i, p, shot['P12'] - a + 1.2, v, 0, attack=.9, release=1.2)
# ——— P12: harp alone and the flute motif in major, closing on the tonic ———
a = shot['P12'] + .3
for j, p in enumerate(['D3', 'A3', 'D4', 'F#4', 'A4', 'D5']): n(a + j * .14, 'harp', p, 3.6, .3, -.2 + j * .08)
for tn, p, d in [(H['tu'] + .2, 'A4', .7), (H['tu'] + .9, 'B4', .7), (H['tu'] + 1.6, 'C#5', .7), (H['amen'] + .3, 'D5', 2.4)]: n(tn, 'flute', p, d, .26, .2, attack=.1)
n(H['amen'] + .3, 'cellos', 'D3', DUR - H['amen'], .16, 0, attack=.6, release=.8)
n(DUR - 1.4, 'harp', 'D4', 2.0, .26, 0); n(DUR - 1.3, 'celesta', 'D6', 1.6, .2, .2)

music = S.render(ev, dur=DUR + 1); music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]
music = S.room(music, size=.55, mix=.22); music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]
# the two silences: everything but the room tone falls to zero (the gate is after the reverb)
gate = env_lin([(0, 1), (S1a - .25, 1), (S1a + .05, 0), (S1b - .02, 0), (S1b + .25, 1), (S2a - .3, 1), (S2a + .05, 0), (S2b - .02, 0), (S2b + .1, 1), (DUR + 1, 1)])
music *= gate[:, None]
# ——— foley ———
fx = np.zeros((N, 2))
def paper(d=.6): return norm(bp(noise(d), 1400, 7000) * np.sin(np.pi * t_(d) / d) ** 1.5)
def rustle(d=.8): x = t_(d); return norm(bp(noise(d), 900, 6000) * np.sin(np.pi * x / d) ** 2 * (.6 + .4 * np.sin(2 * np.pi * 9 * x)))
def shimmer(d=1.4, f0=1500):
    x = t_(d); s = sum(np.sin(2 * np.pi * f0 * m * (1 + .2 * x / d) * x + m) / m for m in (1, 1.5, 2, 3)) * np.sin(np.pi * x / d) ** 2 * np.exp(-x / d); return norm(s)
def cricket(d=.18): x = t_(d); return norm(np.sin(2 * np.pi * 4300 * x) * (np.sin(2 * np.pi * 45 * x) > .2) * np.sin(np.pi * x / d))
breeze = bp(noise(DUR + 1), 300, 2600)[:N] * (.55 + .45 * np.sin(2 * np.pi * tt / 3.7) ** 2)
add(fx, breeze * env_lin([(0, .5), (shot['P3'], .7), (shot['P3'] + 1.5, 1), (shot['P4'], .35), (shot['P5'], .6), (S1a - .2, .5), (S1a, 0), (S1b + .2, .25), (shot['P7'], .2),
                          (H['dolor'], .1), (S2a, 0), (S2b + .3, 0), (S2b + 1.5, .6), (shot['P9'], .5), (shot['P11'], .5), (shot['P11'] + .5, .9), (DUR + 1, .7)]) * db(-31), 0, 1, -.1)
wind = bp(noise(DUR + 1), 120, 900)[:N]
add(fx, wind * env_lin([(0, 0), (H['dolor'], 0), (H['dolor'] + .3, .8), (S2a - .2, .8), (S2a, 0), (shot['P9'] - .6, 0), (shot['P9'], .7), (shot['P11'], .6), (shot['P12'], .3), (DUR + 1, .3)]) * db(-33), 0, 1, .1)
for tn in np.arange(.5, shot['P4'], .83): add(fx, cricket(), tn + rng.random() * .3, db(-40), .5 - rng.random())
for tn in np.arange(shot['P12'] + .5, DUR - .3, .9): add(fx, cricket(), tn + rng.random() * .3, db(-41), .5 - rng.random())
add(fx, paper(.6), .3, db(-33), 0)                                                              # the paper title
for j in range(5): add(fx, rustle(.7), .6 + j * .55, db(-33), .6 - j * .3)                       # leaves leaning as the light passes
add(fx, shimmer(1.6, 1300), H['donde'] - .2, db(-36), .2)
add(fx, paper(.25), H['hojas'] - .3, db(-30), -.2)                                               # the stem Clawd holds
for j in range(7): add(fx, rustle(.6), shot['P3'] + j * .38, db(-31), .7 - j * .23)               # the chain of crowns
add(fx, thump(.4, 90) * .5, shot['P4'] + .8, db(-34), -.2)                                        # a branch creaks once
for j in range(2): add(fx, paper(.45), H['higuera'] - .15 + j * .18, db(-29), [-.2, .2][j])       # two leaves rise
add(fx, rustle(.3), S1b + 1.0, db(-35), .1)
add(fx, paper(.7), H['espinos'], db(-28), 0); add(fx, norm(lp(brown(.7), 500) * np.sin(np.pi * t_(.7) / .7)), H['sudor'], db(-30), 0)
add(fx, norm(bp(noise(1.0), 500, 3000) * np.sin(np.pi * t_(1.0)) ** 2), H['polvo'], db(-34), -.1)
add(fx, shimmer(2.2, 1100), S2b + .02, db(-31), 0)
for j in range(5): add(fx, paper(.4), H['dios'] + .15 + j * .35, db(-31), -.4 + j * .2)             # each layer lighting
for j in range(2): add(fx, paper(1.1), H['tunicas'] - .1 + j * .15, db(-30), [.2, -.2][j])          # the tunics drawn
for j in range(2): add(fx, rustle(.5), H['tunicas'] + .6 + j * .25, db(-33), [.3, -.3][j])          # fig leaves falling
for tn in np.arange(shot['P9'] + .2, shot['P10'] - .1, .37): add(fx, step(.6), tn, db(-33), .1)
for tn in np.arange(shot['P9'] + .35, shot['P10'] - .1, .27): add(fx, step(.35), tn, db(-37), -.3)
hum = lp(brown(DUR + 1), 260)[:N] * (.7 + .3 * np.sin(2 * np.pi * tt * 2.3))
add(fx, hum * env_lin([(0, 0), (shot['P10'], 0), (shot['P10'] + .5, 1), (shot['P11'] - .2, 1), (shot['P11'] + .3, 0), (DUR + 1, 0)]) * db(-32), 0, 1, 0)
for tn in np.arange(shot['P10'] + .5, shot['P11'], 2.0): add(fx, whoosh(.6), tn, db(-32), .3 * np.sin(tn))
add(fx, paper(.4), H['tu'] - 1.6, db(-30), -.2)
fx *= gate[:, None]

# ——— voice (no effects; level only) ———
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
# room tone in the silences: a breath of air far below −45 dB
mix += (bp(noise(DUR + 1), 200, 2000)[:N] * db(-62))[:, None]
mix = np.stack([limit(mix[:, c], .89) for c in (0, 1)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix[:int(DUR * SR)].astype(np.float32), SR)
print('mix done', DUR, 'instruments', sorted({e['inst'] for e in ev}))
print('credits:'); print(S.credits(sorted({e['inst'] for e in ev})))
