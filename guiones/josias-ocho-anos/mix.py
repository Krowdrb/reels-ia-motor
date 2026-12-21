"""El rey de ocho años (2 Reyes 22): original score (celesta, harp, strings, flute, horn, frame drum) + foley + narration from timeline.json -> out/mix.wav.
Two real silences (< -40 dB) before the turns. Run with the library's .venv python."""
import sys, os, json
import numpy as np, soundfile as sf, soxr
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB') or os.path.abspath(os.path.join(HERE, '../..'))
sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR, add, bp, lp, hp, noise, brown, norm, t_, env_exp, whoosh, thump, limit
from scipy.ndimage import uniform_filter1d, maximum_filter1d

TL = json.load(open(os.path.join(HERE, 'timeline.json'), encoding='utf-8'))
H, L, DUR = TL['HIT'], TL['L'], TL['DUR']
N = int(DUR * SR) + SR
tt = np.arange(N) / SR
S.seed(22); rng = np.random.default_rng(8)
def db(x): return 10 ** (x / 20)
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
def env_lin(pts): xs, ys = zip(*pts); return np.interp(tt, xs, ys)
shot = {a: b for a, b, _ in TL['SHOTS']}
S1_, S2_ = H['s1'], H['s2']                       # ends of l07 and l10: the two silences start here
Q1 = (S1_ + .12, H['l08'] - .06)                  # silence 1 (music, foley and voice all out)
Q2 = (S2_ + .12, H['l11'] - .06)                  # silence 2
ev = []
def n(t, inst, p, d, v, pan=0., **k): ev.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **k))
def pad(t0, t1, ps, v=.2, a=.6, r=.5):
    for (i, p), pan in zip(ps, [0, -.2, .15, .25, -.1, .1]): n(t0, i, p, max(.4, t1 - t0 + .2), v, pan, attack=a, release=r)
B = 60 / 80
# The theme of the small king: five notes, G minor when we meet him, G major when he comes back in gold
THEME = [('D5', 0), ('G5', 1), ('A5', 1.5), ('Bb5', 2), ('F5', 3.5), ('G5', 4)]
def theme(t0, inst='celesta', v=.32, major=False, k=1., upto=9):
    for p, b in THEME[:upto]:
        if major: p = {'Bb5': 'B5', 'F5': 'F#5'}.get(p, p)
        n(t0 + b * B * k, inst, p, 1.6, v, .15)

# ——— S1-S2: a large dark room, a small tune ———
pad(.02, shot['S3'], [('contrabass', 'G2'), ('cellos', 'D3')], .2, 1.0, .8)
theme(.15); theme(H['l02'] + .5, upto=4)
for tn, p in [(.1, 'G3'), (.85, 'D4'), (2.4, 'Bb3'), (3.2, 'F4'), (4.0, 'D4')]: n(tn, 'harp', p, 2.0, .26, -.25)
n(H['no'], 'harp', 'Eb3', 1.6, .34, -.2); n(H['no'], 'contrabass', 'Eb2', 1.0, .26, 0, attack=.1, release=.5)
# ——— S3-S4: Joás hidden: tremulous strings, six soft celesta notes for six years ———
pad(shot['S3'], shot['S4'], [('cellos', 'C3'), ('violas', 'G3'), ('violas', 'Eb4')], .17, .5)
pad(shot['S4'], shot['S5'], [('cellos', 'G2'), ('violas', 'D4'), ('violins', 'Bb4')], .15, .4)
for tn, p in [(H['l04'] + .2, 'G4'), (H['l04'] + 1.3, 'C5')]: n(tn, 'harp', p, 1.6, .28, .2)
for j, p in enumerate(['D6', 'Bb5', 'G5', 'D6', 'Bb5', 'G5']): n(H['l05'] + .02 + j * .4, 'celesta', p, 1.4, .24 - .012 * j, -.2 + .08 * j)
# ——— S5: Manasés: low, cold, no melody ———
pad(shot['S5'], shot['S6'], [('contrabass', 'Eb2'), ('cellos', 'Bb2'), ('cellos', 'Gb3')], .27, .35, .25)
n(H['l06'] + .1, 'timpani', 'Eb3', 1.6, .34, 0); n(H['apaga'], 'timpani', 'D3', 1.8, .44, 0); n(H['apaga'] + .3, 'frame_drum', 'large', None, .3, -.1)
# ——— S6: he did what was right: the tune turns to major and stops short of its last note: silence 1 ———
a = shot['S6']; pad(a, S1_ - .05, [('contrabass', 'G2'), ('cellos', 'D3'), ('violas', 'B3'), ('violins', 'D4'), ('violins', 'G4')], .24, .4, .15)
theme(H['l07'] + .05, 'flute', .32, True, .62, 5); theme(H['l07'] + .05, 'celesta', .24, True, .62, 5)
for j, p in enumerate(['G3', 'B3', 'D4', 'G4']): n(a + .15 + j * .09, 'harp', p, 1.6, .32, -.2)
# ——— S7-S8: work: frame drum and plucked harp in C, then the find: everything thins to one held chord ———
a, b = shot['S7'] + .1, shot['S8']; CH = [['C3', 'G3', 'E4', 'G4'], ['D3', 'A3', 'F#4', 'A4']]; tc = a; k = 0
while tc < b - .05:
    ch = CH[int((tc - a) // (2 * B)) % 2]; n(tc, 'harp', ch[[0, 2, 1, 3][k % 4]], .8, .34, -.2 + .1 * (k % 4)); n(tc, 'frame_drum', 'large' if k % 4 == 0 else 'small', None, .34 if k % 4 == 0 else .2, .05); tc += B / 2; k += 1
pad(a, a + 2 * B, [('contrabass', 'C2'), ('cellos', 'C3'), ('violas', 'G3')], .23, .1); pad(a + 2 * B, b, [('contrabass', 'D2'), ('cellos', 'D3'), ('violas', 'A3')], .24, .1)
n(a + B, 'french_horn', 'E4', 1.2, .22, .1, attack=.15); n(a + 2 * B, 'french_horn', 'F#4', 1.2, .24, .1, attack=.15)
pad(b, shot['S9'], [('cellos', 'E3'), ('violas', 'B3'), ('violins', 'E4'), ('violins', 'G4')], .17, .5)
for j, p in enumerate(['E4', 'G4', 'B4', 'E5', 'B5', 'E6']): n(H['libro'] - .2 + j * .07, 'harp' if j < 4 else 'celesta', p, 2.0, .3, .1)
# ——— S9: the reading; the tear stops the music ———
pad(shot['S9'], H['rasga'], [('cellos', 'C3'), ('violas', 'G3'), ('violas', 'Eb4')], .2, .4, .12)
n(H['l10'] + .1, 'harp', 'C4', 1.5, .28, -.2); n(H['l10'] + .75, 'harp', 'Eb4', 1.2, .28, -.1)
n(H['rasga'], 'timpani', 'C3', 1.1, .4, 0); pad(H['rasga'] + .1, S2_ - .1, [('contrabass', 'C2'), ('cellos', 'G2')], .2, .2, .12)
# ——— S10: all the people: steps of the frame drum, horns rising ———
a = H['l11']; X = H['lee']; tc = a; k = 0
while tc < X - .1: n(tc, 'frame_drum', 'large' if k % 2 == 0 else 'small', None, .26 + .03 * k, -.1 + .04 * k); tc += B / 2; k += 1
pad(a, X, [('contrabass', 'D2'), ('cellos', 'D3'), ('violas', 'A3'), ('violins', 'D4')], .26, .8, .2)
for j, p in enumerate(['A3', 'C4', 'D4', 'E4']): n(a + .3 + j * .55, 'french_horn', p, .7, .22 + .04 * j, .1, attack=.1)
# ——— S11: the reading aloud, the screens open: full G major, the theme whole at last ———
for p, v, i, pan in [('G2', .42, 'contrabass', 0), ('G2', .4, 'cellos', -.3), ('D3', .4, 'cellos', -.2), ('B3', .4, 'violas', 0), ('D4', .38, 'violas', .1), ('G4', .42, 'violins', .2), ('B4', .4, 'violins', .3), ('D5', .36, 'violins', .25)]: n(X, i, p, 3.4, v, pan, attack=.1, release=1.2)
for p in ['G3', 'D4', 'G4']: n(X + .05, 'french_horn', p, 3.0, .34, 0, attack=.25, release=1.0)
n(X, 'timpani', 'G2', 2.4, .5, 0)
for j, p in enumerate(['G3', 'B3', 'D4', 'G4', 'B4', 'D5', 'G5', 'B5', 'D6']): n(X - .32 + j * .04, 'harp', p, 2.2, .42, .15)
theme(X + .25, 'flute', .34, True, .75); theme(X + .25, 'celesta', .3, True, .75)
# ——— S12: the same tune as the first second, now in gold; the last note waits for the question ———
a = H['corazon']; pad(a, H['l14'] - .1, [('cellos', 'C3'), ('violas', 'G3'), ('violins', 'E4')], .17, .6, .6); pad(H['l14'] - .1, DUR, [('contrabass', 'G2'), ('cellos', 'D3'), ('violas', 'B3'), ('violins', 'D4')], .15, .9, 1.0)
for j, p in enumerate(['C4', 'E4', 'G4', 'B4']): n(a + .1 + j * .16, 'harp', p, 2.2, .28, -.2)
for tn, p in [(H['l14'] + .2, 'D5'), (H['l14'] + .95, 'G5'), (H['l14'] + 1.3, 'A5'), (H['l14'] + 2.15, 'B5'), (H['l14'] + 2.5, 'G5')]: n(tn, 'celesta', p, 2.2, .28, .15)
n(H['l14'] + 2.15, 'harp', 'G3', 2.0, .26, -.2); n(H['l14'] + 2.3, 'harp', 'D4', 2.0, .24, -.1)

music = S.render(ev, dur=DUR + 1); music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]
music = S.room(music, size=.6, mix=.22); music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]

# ——— foley (all synthesised) ———
fx = np.zeros((N, 2))
def paper(d=.6): return norm(bp(noise(d), 1400, 7000) * np.sin(np.pi * t_(d) / d) ** 1.5)
def crackle(d, dens=18, f0=2500):
    x = np.zeros(int(d * SR)); k = rng.random(len(x)) < dens / SR; x[k] = rng.standard_normal(k.sum()) * (.4 + rng.random(k.sum()))
    return norm(bp(np.convolve(x, np.exp(-np.arange(int(.004 * SR)) / (.0008 * SR)), 'same'), f0 * .4, f0 * 2.5))
def shimmer(d=1.4, f0=1500):
    x = t_(d); s = sum(np.sin(2 * np.pi * f0 * m * (1 + .25 * x / d) * x + m) / m for m in (1, 1.5, 2, 3)) * np.sin(np.pi * x / d) ** 2 * np.exp(-x / d); return norm(s)
def chisel(v=1.):
    d = .12; x = t_(d); return norm(hp(noise(d), 2000) * env_exp(d, .006) + np.sin(2 * np.pi * 3100 * x) * env_exp(d, .015) * .6 + lp(noise(d), 400) * env_exp(d, .02) * .4) * v
def tick(v=1.):
    d = .05; x = t_(d); return norm(np.sin(2 * np.pi * 2600 * x) * env_exp(d, .006) + hp(noise(d), 3000) * env_exp(d, .002) * .5) * v
def chirp(v=1.):
    d = .16; x = t_(d); f = 3200 + 1800 * np.sin(np.pi * x / d); return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * x / d) ** 2) * v
def puff(d=.35): return norm(lp(noise(d), 900) * np.sin(np.pi * t_(d) / d) ** 2 * np.exp(-t_(d) / .12))
def rip(d=.55):   # cloth tearing: a run of dense tiny snaps whose pitch falls
    x = np.zeros(int(d * SR)); u = np.arange(len(x)) / len(x); k = rng.random(len(x)) < (900 * (.4 + u)) / SR; x[k] = rng.standard_normal(k.sum()); return norm(bp(np.convolve(x, np.exp(-np.arange(60) / 14.), 'same') + noise(d)[:len(x)] * .12, 700, 5200) * np.sin(np.pi * u ** .6) ** .8)
def stone(d=.7): return norm(bp(brown(d), 90, 900) * (.6 + .4 * np.sin(2 * np.pi * 17 * t_(d))) * np.sin(np.pi * t_(d) / d) ** .7)
def step(): return norm(lp(noise(.12), 600) * env_exp(.12, .025))
room = lp(brown(DUR + 1), 260)[:N]; add(fx, room * db(-45), 0, 1, 0)
add(fx, paper(.6), .12, db(-32), .1)
for j in range(5): add(fx, step(), .1 + j * .24, db(-36), .5 - .06 * j)
add(fx, shimmer(1.4, 900), H['l02'] + .1, db(-40), .2)
add(fx, stone(1.0), H['l04'] - .05, db(-34), -.1)
for tn in (H['apaga'], H['apaga'] + .3): add(fx, puff(.35), tn, db(-28), -.2 if tn == H['apaga'] else .3)
add(fx, thump(1, 55), H['apaga'] + .95, db(-31), 0); add(fx, shimmer(1.5, 1200), H['recto'] - .4, db(-37), .2)
for j, tn in enumerate(np.arange(shot['S7'] + .1, shot['S8'] - .1, .31)): add(fx, chisel(), tn + rng.random() * .05, db(-32 if j % 3 else -29), .3 - .15 * (j % 4))
for j in range(3): add(fx, stone(.75), H['l09'] + j * .22, db(-28), [-.3, .3, 0][j])
add(fx, shimmer(1.6, 1500), H['libro'] - .1, db(-34), 0); add(fx, paper(.6), H['l10'] - .1, db(-34), -.3)
add(fx, rip(.6), H['rasga'] + .06, db(-24), .1)
for j in range(22): add(fx, step(), H['l11'] + .02 + j * .1 + rng.random() * .05, db(-35 + min(5, j * .3)), rng.random() * 1.2 - .6)
for j in range(3): add(fx, paper(.6), H['lee'] + j * .22, db(-29), [-.4, .4, 0][j])
add(fx, whoosh(1.3), H['lee'] - .1, db(-29), 0); add(fx, shimmer(2.2, 800), H['lee'] + .1, db(-31), 0); add(fx, shimmer(1.4, 1300), H['corazon'], db(-37), 0)

# ——— voice ———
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
music *= db(-25) / rms(music[np.abs(music).sum(1) > 1e-5])
arc = env_lin([(0, .85), (shot['S3'], .8), (shot['S6'], 1.0), (S1_, 1.1), (H['l08'], 1.05), (H['rasga'], .9), (H['l11'], 1.0), (H['lee'] - .1, 1.15), (H['lee'], 1.6), (H['corazon'] - .4, 1.4), (H['corazon'] + .4, .95), (DUR + 1, .9)])   # the score grows to the climax
music *= arc[:, None]
speak = uniform_filter1d(maximum_filter1d(act.astype(float), int(.25 * SR)), int(.25 * SR))
mid = np.stack([bp(music[:, c], 300, 4000) for c in (0, 1)], 1)
music = music * db(-6 * speak)[:, None] - mid * (1 - db(-3)) * speak[:, None]
# the two silences: music and foley drop out completely (fast fade), only the room tone stays, far under -40 dB
gate = env_lin([(0, 1), (Q1[0] - .1, 1), (Q1[0], 0), (Q1[1], 0), (Q1[1] + .02, 1), (Q2[0] - .15, 1), (Q2[0], 0), (Q2[1], 0), (Q2[1] + .02, 1), (DUR + 1, 1)])
bed = np.stack([lp(brown(DUR + 1), 200)[:N]] * 2, 1) * db(-58)
mix = (music + fx * db(-1)) * gate[:, None] + vo[:, None] + bed * (1 - gate[:, None])
mix = np.stack([limit(mix[:, c], .89) for c in (0, 1)], 1)
mix = mix[:int(DUR * SR)]
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
def seg_db(a, b): x = mix[int(a * SR):int(b * SR)]; return 20 * np.log10(rms(x))
print('mix done', DUR, 'instruments', sorted({e['inst'] for e in ev}))
print('silence 1 %.2f–%.2f: %.1f dB | silence 2 %.2f–%.2f: %.1f dB | whole: %.1f dB' % (Q1[0], Q1[1], seg_db(*Q1), Q2[0], Q2[1], seg_db(*Q2), seg_db(0, DUR)))
print('credits:'); print(S.credits(sorted({e['inst'] for e in ev})))
