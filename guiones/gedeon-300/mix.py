"""Gedeón: 32.000… y 300 (Jueces 7): original score + foley + narration from timeline.json -> out/mix.wav. Run with the library's .venv python.
D minor (dorian colour) until silence 2; D major from the broken jars to the end. «The orchestra also subtracts»: a full string chord for the
multitude, one section leaves with each subtraction, one harp counts the three hundred, one flute holds; at the jars horn + timpani and everything
back at once. Two real silences (music, foley and reverb tails gated to zero; only room tone far below −45 dB): after l07 and after l11.
The voice (ef_dora) has no effects: level only. −14 LUFS is done by mux."""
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
S.seed(7); rng = np.random.default_rng(7)
def db(x): return 10 ** (x / 20)
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
def env_lin(pts): xs, ys = zip(*pts); return np.interp(tt, xs, ys)
shot = {a: b for a, b, _ in TL['SHOTS']}
S1a, S1b = H['silencio1'], H['l08']          # silence 1 (after «…trescientos»)
S2a, S2b = H['silencio2'], H['l12']          # silence 2 (after «…Madián»)
R = H['rompen']
ev = []
def n(t, inst, p, d, v, pan=0., **k): ev.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **k))

# ——— P1–P2 the multitude: a full, low D minor string chord; a 3-note harp motif that falls ———
first_out = H['vuelven']                      # violins leave with the first rows, violas a moment later, cellos at «Aún son muchos»… end, basses at the row
for p, v in [('D2', .26), ('A2', .2)]: n(.05, 'contrabass', p, shot['P5'] + .4, v, 0, attack=.6, release=.8)
for p, v in [('D3', .22), ('F3', .18), ('A3', .18)]: n(.05, 'cellos', p, shot['P5'] - .05, v, -.15, attack=.6, release=.8)
for p, v in [('F3', .18), ('A3', .16), ('D4', .16)]: n(.05, 'violas', p, first_out + .9, v, .1, attack=.6, release=.7)
for p, v in [('A4', .15), ('D5', .14), ('F5', .12)]: n(.05, 'violins', p, first_out + .2, v, .2, attack=.7, release=.6)
for t0 in [H['l01'] + .3, H['l02'] + .2]:
    for j, p in enumerate(['A4', 'F4', 'D4']): n(t0 + j * .26, 'harp', p, 1.8, .3, -.2)
# ——— P5 the row: contrabass pedal + plucked harp ———
a, b = shot['P5'], S1a - .2
n(a, 'contrabass', 'D2', b - a, .22, 0, attack=.3, release=.25)
for j, tc in enumerate(np.arange(a + .2, H['l07'] - .1, .55)): n(tc, 'harp', ['D3', 'A3'][j % 2], .9, .22, -.1)
# ——— P6 the count: one harp note per man Clawd points at, rising ———
counts = [H['l07'] + .55 + j * .38 for j in range(4)]
for j, (tc, p) in enumerate(zip(counts + [H['trescientos']], ['D4', 'E4', 'F4', 'G4', 'A4'])): n(tc, 'harp', p, 1.2, .32 + .02 * j, -.2 + .1 * j)
# ——— silence 1 ——— then one celesta note as the light falls; a lone flute ———
n(S1b + .3, 'celesta', 'A5', 2.4, .32, .1)
for j, (p, d) in enumerate([('D5', 1.0), ('E5', .5), ('F5', 1.4)]): n(S1b + .6 + [0, 1.0, 1.5][j], 'flute', p, d * .95, .24, .2, attack=.1)
# ——— P8 the night: contrabass low and slow cello pizzicato (short harp-like plucks via cellos with short dur) ———
a, b = shot['P8'], S2a - .3
n(a, 'contrabass', 'D2', b - a, .2, 0, attack=.8, release=.3)
for j, tc in enumerate(np.arange(a + .3, shot['P9'], .83)): n(tc, 'cellos', ['D3', 'A2', 'F3', 'A2'][j % 4], .22, .2, -.1, attack=.01, release=.12)
# ——— P9 the valley: a still viola chord, almost inaudible, cut before silence 2 ———
for p, v in [('A3', .12), ('D4', .11), ('E4', .1)]: n(shot['P9'], 'violas', p, b - shot['P9'], v, 0, attack=.8, release=.2)
# ——— silence 2 ——— P10: the horn on «trompetas»; on «rompen» timpani + the whole orchestra back at once in D major ———
for p, v in [('D3', .42), ('A3', .36)]: n(H['trompetas'] - .05, 'french_horn', p, 2.6, v, -.1, attack=.12, release=.8)
n(R, 'timpani', 'D3', 2.2, .62, 0); n(R + .42, 'timpani', 'D3', 1.6, .4, 0); n(R + .83, 'timpani', 'A2', 1.6, .34, 0)
end10 = shot['P11'] + .6
for p, v in [('D2', .4), ('A2', .32)]: n(R, 'contrabass', p, end10 - R, v, 0, attack=.05, release=1.2)
for p, v in [('D3', .36), ('A3', .32)]: n(R, 'cellos', p, end10 - R, v, -.25, attack=.05, release=1.2)
for p, v in [('F#3', .3), ('D4', .3)]: n(R, 'violas', p, end10 - R, v, .1, attack=.05, release=1.2)
for p, v in [('A4', .3), ('D5', .3), ('F#5', .26)]: n(R, 'violins', p, end10 - R, v, .25, attack=.06, release=1.4)
for j, p in enumerate(['D3', 'F#3', 'A3', 'D4', 'F#4', 'A4', 'D5', 'F#5', 'A5', 'D6']): n(R + .02 + j * .06, 'harp', p, 2.2, .4, -.3 + j * .06)
for j, p in enumerate(['D6', 'F#6', 'A6', 'D7']): n(H['l13'] + j * .22, 'celesta', p, 2.2, .3, .2)
for p, v in [('D4', .34), ('F#4', .3)]: n(R + .02, 'french_horn', p, 2.8, v, .1, attack=.1, release=1.2)
# ——— P11 the camp flees: sustained strings in D major, no percussion ———
a, b = shot['P11'], shot['P12'] + 1.0
for p, v, i in [('D2', .26, 'contrabass'), ('A2', .24, 'cellos'), ('F#3', .2, 'violas'), ('A4', .18, 'violins'), ('D5', .16, 'violins')]: n(a, i, p, b - a, v, 0, attack=.5, release=1.2)
# ——— P12 end: the 3-note motif now rising and resolved, harp + flute, closing on the tonic ———
a = shot['P12'] + .3
for j, p in enumerate(['D4', 'F#4', 'A4']): n(a + j * .3, 'harp', p, 2.2, .32, -.2)
for j, p in enumerate(['D4', 'F#4', 'A4']): n(H['l16'] + .2 + j * .3, 'harp', p, 2.2, .3, -.2)
for j, (p, d) in enumerate([('F#5', .8), ('E5', .8), ('D5', 2.6)]): n(H['l17'] - .1 + j * .82, 'flute', p, d, .24, .2, attack=.08)
for j, p in enumerate(['D3', 'A3', 'D4', 'F#4', 'A4', 'D5']): n(H['l17'] + 1.3 + j * .1, 'harp', p, 3.0, .3, -.2 + j * .08)
for p, v, i in [('D3', .2, 'cellos'), ('A3', .17, 'violas'), ('F#4', .14, 'violins')]: n(a, i, p, DUR - a, v, 0, attack=1.2, release=1.2)

music = S.render(ev, dur=DUR + 1); music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]
music = S.room(music, size=.55, mix=.22); music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]
# the music grows to the jars
music *= env_lin([(0, .95), (shot['P5'], .8), (shot['P8'], .7), (S2a, .7), (R - .05, .7), (R, 1.35), (shot['P11'], 1.1), (DUR + 1, .95)])[:, None]
gate = env_lin([(0, 1), (S1a - .25, 1), (S1a + .05, 0), (S1b - .02, 0), (S1b + .15, 1), (S2a - .3, 1), (S2a + .05, 0), (S2b - .02, 0), (S2b + .05, 1), (DUR + 1, 1)])
music *= gate[:, None]

# ——— foley ———
fx = np.zeros((N, 2))
def paper(d=.6): return norm(bp(noise(d), 1400, 7000) * np.sin(np.pi * t_(d) / d) ** 1.5)
def shimmer(d=1.4, f0=1500):
    x = t_(d); s = sum(np.sin(2 * np.pi * f0 * m * (1 + .2 * x / d) * x + m) / m for m in (1, 1.5, 2, 3)) * np.sin(np.pi * x / d) ** 2 * np.exp(-x / d); return norm(s)
def crackle(d):
    x = noise(d); c = (rng.random(len(x)) > .9993).astype(float); return norm(bp(np.convolve(c, np.exp(-np.arange(200) / 30), 'same') * np.sign(x), 1500, 7000))
def clay(v=1.):   # one jar breaking: a hollow knock + a short crack of grit
    d = .35; x = t_(d); return norm(np.sin(2 * np.pi * 210 * x) * env_exp(d, .03) + .5 * np.sin(2 * np.pi * 530 * x) * env_exp(d, .02) + bp(noise(d), 1200, 6000) * env_exp(d, .05) * .9) * v
def sip(d=.25): return norm(bp(noise(d), 800, 4000) * np.sin(np.pi * t_(d) / d) ** 2)
def splash(d=.4): return norm(bp(noise(d), 500, 6000) * np.minimum(1, t_(d) / .01) * np.exp(-t_(d) / .1))
def hiss(d=.5): x = t_(d); return norm(bp(noise(d), 2500, 9000) * np.sin(np.pi * x / d) ** 1.2)
crowd = lp(brown(DUR + 1), 500)[:N] * (.7 + .3 * np.sin(2 * np.pi * tt * 1.3))           # murmur of a multitude, no words
add(fx, crowd * env_lin([(0, 1), (H['vuelven'] - .2, 1), (H['vuelven'] + 2.0, .45), (shot['P5'], .3), (S1a - .3, .25), (S1a, 0), (DUR + 1, 0)]) * db(-28), 0, 1, 0)
water = bp(noise(DUR + 1), 300, 2500)[:N] * (.8 + .2 * np.sin(2 * np.pi * tt * 3))
add(fx, water * env_lin([(0, .35), (shot['P4'] + .4, .4), (shot['P5'], .9), (S1a - .2, .8), (S1a, 0), (S1b, 0), (S1b + .3, .3), (shot['P8'], 0), (DUR + 1, 0)]) * db(-33), 0, 1, .1)
add(fx, water * env_lin([(0, 0), (shot['P12'] - .5, 0), (shot['P12'] + .4, .4), (DUR + 1, .4)]) * db(-35), 0, 1, -.1)
birds = np.zeros(N)
for k in range(10):
    t0 = (H['vuelven'] + .5 + k * .55) if k < 5 else (shot['P12'] - .3 + (k - 5) * 1.3)
    d = .12; x = t_(d); ch = np.sin(2 * np.pi * (2600 + 900 * np.sin(np.pi * x / d)) * x) * np.sin(np.pi * x / d) ** 2
    s = int(t0 * SR); birds[s:s + len(ch)] += ch[:max(0, N - s)]
add(fx, birds * db(-38), 0, 1, .3)
add(fx, paper(.6), .3, db(-33), 0)                                                              # the paper title
for j in range(int(2.1 / .23)): add(fx, step(.3), .1 + j * .23, db(-36), -.2)                  # Clawd's little steps
add(fx, shimmer(1.6, 1300), H['l02'] + .1, db(-30), .1); add(fx, shimmer(1.2, 1300), H['l05'], db(-32), .1)
for i in range(5): add(fx, paper(.5), H['vuelven'] - .15 + i * .38, db(-30), [-.3, .3, -.15, .15, 0][i])   # one paper rustle per row that leaves
for i in range(6): add(fx, thump(.3, 90), shot['P5'] + .3 + i * .33, db(-36), -.3 + i * .1)                # knees on gravel
add(fx, sip(), shot['P6'] + .7, db(-30), 0); add(fx, splash(.4), shot['P6'] + 1.0, db(-34), 0)
add(fx, crackle(1.4), H['l10'] - .2, db(-34), 0); add(fx, thump(.4, 140), H['l10'] + .3, db(-32), 0)          # torch into the jar
crick = (np.sin(2 * np.pi * 4300 * tt) * (np.sin(2 * np.pi * 14 * tt) > .6) * (np.sin(2 * np.pi * .9 * tt) > 0))
night = bp(noise(DUR + 1), 150, 900)[:N]
add(fx, (crick * .5 + night) * env_lin([(0, 0), (shot['P8'] - .1, 0), (shot['P8'] + .2, .8), (S2a - .4, .7), (S2a - .05, 0), (DUR + 1, 0)]) * db(-36), 0, 1, 0)
add(fx, clay(1.), R, db(-22), 0)                                                                # the one jar
for i in range(160): add(fx, clay(.5 + .5 * rng.random()), R + rng.random() * .07, db(-34), rng.random() * 1.6 - .8)   # hundreds at once, wide
add(fx, whoosh(.9), R + .02, db(-26), 0)
add(fx, crackle(DUR + 1)[:N] * env_lin([(0, 0), (R, 0), (R + .2, 1), (shot['P12'], .5), (shot['P12'] + .6, 0), (DUR + 1, 0)]), 0, db(-33), 0)
rum = lp(brown(DUR + 1), 250)[:N]
add(fx, rum * env_lin([(0, 0), (H['l14'] + .8, 0), (H['huye'], .8), (shot['P12'] + .4, 0), (DUR + 1, 0)]) * db(-32), 0, 1, -.6)   # a far confused rumble going left
for i in range(6): add(fx, hiss(.4), H['l14'] + .4 + i * .3, db(-38), -.3 + i * .1)                   # embers going out
add(fx, step(.6), H['pregunta'] - .2, db(-32), .1)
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
mix += (bp(noise(DUR + 1), 200, 2000)[:N] * db(-62))[:, None]   # room tone far below −45 dB
mix = np.stack([limit(mix[:, c], .89) for c in (0, 1)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
mix = mix[:int(DUR * SR)]
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
for nm, a, b in [('silencio1', S1a + .1, S1b - .05), ('silencio2', S2a + .1, S2b - .05)]:
    seg_ = mix[int(a * SR):int(b * SR)]; print(nm, f'{a:.2f}-{b:.2f}s', f'{20 * np.log10(rms(seg_)):.1f} dBFS RMS')
print('mix done', DUR, 'instruments', sorted({e['inst'] for e in ev}))
print('credits:'); print(S.credits(sorted({e['inst'] for e in ev})))
