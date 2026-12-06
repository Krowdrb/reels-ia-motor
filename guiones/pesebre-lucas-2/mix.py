"""El pesebre: original score (harp, strings, flute, celesta as music box) + foley + narration from timeline.json -> out/mix.wav. Run with the library's .venv python.
Two real silences (before "Lucas no los nombra" and before the angel's light): music and foley go to zero, only room tone stays (about -50 dB)."""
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
end = lambda i: L[i]['at'] + L[i]['dur']
ev = []
def n(t, inst, p, d, v, pan=0., **k): ev.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **k))
BT = 60 / 72 / 2   # an eighth at 72 bpm
MOTIF = ['D6', 'B5', 'G5', 'A5']   # the music-box motif (celesta), G major
def motif(t0, v=.3, notes=MOTIF, step_=BT * 1.5, pan=.15):
    for j, p in enumerate(notes): n(t0 + j * step_, 'celesta', p, 2.4, v * (1 - .08 * j), pan)

# ——— P1 the dark manger: music box from 0.0, a soft harp and a low string bed ———
motif(0.0, .3); motif(2.5, .26, ['D6', 'B5', 'A5', 'G5'])
for p, v, i in [('G2', .16, 'cellos'), ('D3', .13, 'violas')]: n(0.05, i, p, shot['P2'] + .8, v, 0, attack=1.2, release=1.0)
for tn, p in [(.6, 'G3'), (1.5, 'D4'), (H['acuesta'], 'B3'), (3.3, 'G4')]: n(tn, 'harp', p, 2.4, .26, -.2)
# ——— P2–P3 Bethlehem and the inn: harp eighths (G–Em–C–D); a celesta note on each count ———
CH = [['G2', 'D3', 'G3', 'B3'], ['E2', 'B2', 'E3', 'G3'], ['C3', 'G3', 'C4', 'E4'], ['D3', 'A3', 'D4', 'F#4']]
a, b = shot['P2'], H['buey'] - .1; k = 0; tc = a
while tc < b:
    ch = CH[int((tc - a) // (BT * 8)) % 4]; n(tc, 'harp', ch[[0, 1, 2, 3, 2, 1, 2, 3][k % 8]], 1.0, .24 + .04 * (k % 2 == 0), -.15); tc += BT; k += 1
for tn, p in [(H['tres'] + .5, 'G6'), (H['una'], 'D6'), (H['dos'], 'E6'), (H['deprisa'], 'G6')]: n(tn, 'celesta', p, 2.6, .34, .2)
# ——— P4 searching: the harp stays on one note, then stops before the first silence ———
tc = H['buey'] - .1
while tc < H['sil1'] - .4: n(tc, 'harp', 'D4', 1.2, .2, -.1); tc += BT * 2
# ——— after silence 1: a low bed under "Lucas no los nombra" ———
n(H['nombra'] + .05, 'cellos', 'G2', shot['P5'] - H['nombra'] + .5, .15, 0, attack=.8, release=.8)
# ——— P5 Isaiah: reed flute alone, another key (E dorian), over a viola drone ———
a = shot['P5']
n(a, 'violas', 'E3', shot['P6'] - a + .3, .16, -.1, attack=1.0, release=.8); n(a, 'cellos', 'B2', shot['P6'] - a + .3, .13, .1, attack=1.0, release=.8)
mel = [('B4', 1.2), ('C#5', .6), ('D5', .6), ('E5', 1.6), ('D5', .6), ('B4', .6), ('A4', 1.2), ('B4', 2.0)]
tc = a + .4
for p, d in mel: n(tc, 'flute', p, d * .95, .3, .25, attack=.07); tc += d
# ——— P6 tradition: the music box returns with soft strings ———
a = shot['P6']
motif(a + .5, .28); motif(H['trad'] + .3 + 1.3, .22, ['G5', 'B5', 'D6'], BT * 2)
for p, v, i in [('G2', .16, 'cellos'), ('D3', .15, 'violas'), ('B3', .14, 'violas'), ('G4', .12, 'violins')]: n(a, i, p, shot['P7'] - a + .6, v, 0, attack=1.0, release=.8)
# ——— P7 the field: low pastoral flute, long notes, until the second silence ———
a = shot['P7']; tc = a + .3
for p, d in [('D4', 1.6), ('G4', 1.0), ('E4', 1.5)]:
    if tc + d < H['sil2'] - .3: n(tc, 'flute', p, d, .26, -.2, attack=.15)
    tc += d
n(a, 'contrabass', 'G1', H['sil2'] - a - .2, .16, 0, attack=.8, release=.3)
# ——— P8 the light: celesta opens upward, high strings ———
X = H['luz']
for j, p in enumerate(['G5', 'B5', 'D6', 'G6', 'B6', 'D7']): n(X + .05 + j * .09, 'celesta', p, 2.4, .3, -.2 + j * .08)
for p, v, i in [('D5', .2, 'violins'), ('G5', .18, 'violins'), ('B4', .18, 'violas'), ('G3', .16, 'cellos')]: n(X + .1, i, p, shot['P9'] - X + .4, v, 0, attack=.7, release=.5)
# ——— P9 "deprisa": fast harp, hand-drum strokes ———
a, b = shot['P9'], shot['P10'] + .6; tc = a; k = 0
while tc < b: n(tc, 'harp', ['G3', 'B3', 'D4', 'G4', 'D4', 'B3'][k % 6], .7, .3, .1); tc += BT / 2; k += 1
tc = a
while tc < H['halla'] - .3: n(tc, 'frame_drum', 'large', None, .4 + .1 * (tc - a), 0); tc += BT * 2
# ——— P10 CLIMAX on "lo hallaron": strings, flute and celesta; the music box motif in full ———
a = shot['P10']
for p, v, i in [('G2', .2, 'cellos'), ('D3', .2, 'violas'), ('G3', .22, 'violas'), ('B3', .22, 'violins')]: n(a, i, p, H['halla'] - a + .2, v, 0, attack=.8, release=.2)
X = H['halla']
for p, v, i, pan in [('G1', .36, 'contrabass', 0), ('G2', .4, 'cellos', -.3), ('D3', .38, 'violas', -.1), ('G3', .38, 'violas', .1), ('B3', .38, 'violins', .2), ('D4', .38, 'violins', .3), ('G4', .36, 'violins', .25)]:
    n(X, i, p, 4.2, v, pan, attack=.12, release=2.0)
for j, p in enumerate(['G2', 'D3', 'G3', 'B3', 'D4', 'G4', 'B4', 'D5', 'G5']): n(X - .34 + j * .04, 'harp', p, 2.4, .4, .15)
n(X + .1, 'flute', 'D5', 2.6, .32, .25, attack=.2); n(X + 1.4, 'flute', 'B4', 2.0, .28, .25, attack=.2)
motif(X + .25, .42)
# ——— P11–P12 gold: harp and music box, the P1 motif resolved; last chord held to the end ———
a = shot['P11'] + .2
for j, p in enumerate(['G2', 'D3', 'G3', 'B3', 'D4', 'G4']): n(a + j * .13, 'harp', p, 3.6, .3, -.2 + j * .08)
for p, v, i in [('G2', .15, 'cellos'), ('D3', .14, 'violas'), ('B3', .13, 'violins')]: n(a, i, p, DUR - a + .5, v, 0, attack=1.4, release=1.4)
motif(shot['P12'] + .1, .26, ['D6', 'B5', 'A5', 'G5'])
for j, p in enumerate(['B4', 'A4', 'G4']): n(H['cta'] + .3 + j * .7, 'harp', p, 2.4, .26, .25)
n(H['cta'] + 2.6, 'celesta', 'G6', DUR - H['cta'] - 2.4, .3, .2)

music = S.render(ev, dur=DUR + 1); music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]
music = S.room(music, size=.5, mix=.22); music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]

# ——— foley ———
fx = np.zeros((N, 2))
def paper(d=.6): return norm(bp(noise(d), 1400, 7000) * np.sin(np.pi * t_(d) / d) ** 1.5)
def straw(d=.5): x = noise(d) * (rng.random(int(round(d * SR))) < .04); return norm(bp(x, 2000, 8000) * np.sin(np.pi * t_(d) / d))
def shimmer(d=1.4, f0=1500):
    x = t_(d); s = sum(np.sin(2 * np.pi * f0 * m * (1 + .25 * x / d) * x + m) / m for m in (1, 1.5, 2, 3)) * np.sin(np.pi * x / d) ** 2 * np.exp(-x / d); return norm(s)
def moo(d=1.1):
    x = t_(d); f = 120 - 25 * x / d; ph = 2 * np.pi * np.cumsum(f) / SR
    s = sum(np.sin(m * ph) / m for m in range(1, 9)); return norm(lp(s, 700) * np.sin(np.pi * x / d) ** .7 * np.minimum(1, x / .1))
def hoof(v=1.): d = .09; return norm(bp(noise(d), 300, 2500) * env_exp(d, .015)) * v
def bell(f=1900, v=1.): d = .5; x = t_(d); return norm((np.sin(2 * np.pi * f * x) + .4 * np.sin(2 * np.pi * f * 2.76 * x)) * env_exp(d, .12)) * v
def crackle(d):
    x = np.zeros(int(round(d * SR))); idx = rng.integers(0, len(x), int(d * 14)); x[idx] = rng.standard_normal(len(idx)); return bp(x, 800, 6000)
def click_(v=1.): d = .03; return norm(bp(noise(d), 1500, 5000) * env_exp(d, .004)) * v
def breath(d=1.6): return norm(lp(brown(d), 500) * np.sin(np.pi * t_(d) / d) ** 2)

add(fx, paper(.7), .3, db(-33), .1)                              # the title strip grows
add(fx, straw(.8), H['acuesta'] - .5, db(-30), .1)               # the child laid in the straw
stall = lp(brown(DUR + 1), 300)[:N]                               # animals breathing far off, stone room
add(fx, stall * env_lin([(0, 1), (shot['P2'] + .3, 0), (DUR + 1, 0)]) * db(-40), 0, 1, 0)
town = bp(noise(DUR + 1), 250, 1800)[:N] * (.5 + .5 * np.abs(np.sin(2 * np.pi * tt * 1.7)) * np.abs(np.sin(2 * np.pi * tt * .43)))   # murmur inside the inn (J-cut over P2→P3)
add(fx, town * env_lin([(0, 0), (shot['P3'] - 1.2, 0), (shot['P3'] - .2, .8), (shot['P4'], .8), (shot['P4'] + .5, 0), (DUR + 1, 0)]) * db(-36), 0, 1, .2)
for tn in np.arange(shot['P2'] + .1, shot['P3'] - .1, .37): add(fx, step(.5), tn, db(-36), -.1)
for tn in np.arange(shot['P4'] + .2, H['sil1'] - .35, .38): add(fx, step(.45), tn, db(-37), .1)
add(fx, straw(.6), shot['P4'] + .5, db(-35), .2)
wind = bp(noise(DUR + 1), 250, 1500)[:N] * (.6 + .4 * np.sin(2 * np.pi * tt / 3.7))
add(fx, wind * env_lin([(0, 0), (shot['P5'] - .3, 0), (shot['P5'] + .4, .7), (shot['P6'] - .2, .7), (shot['P6'] + .3, 0), (shot['P9'] - .1, 0), (shot['P9'], 1), (shot['P10'] + .2, 1), (shot['P10'] + .6, 0), (DUR + 1, 0)]) * db(-31), 0, 1, -.1)
for tn in np.arange(shot['P5'], H['dueno'], .42): add(fx, hoof(), tn, db(-34), -.2)
for tn in np.arange(H['l07b'] - .9, H['senor'], .38): add(fx, hoof(.8), tn, db(-36), .3)
add(fx, moo(1.1), H['dueno'] - .1, db(-30), -.2)
a6 = H['trad'] + .3
for tn, pan in [(a6 + .3, -.3), (a6 + .9, .3)]: add(fx, whoosh(1.0, .7), tn, db(-33), pan); add(fx, paper(.8), tn + .1, db(-31), pan)
for tn, pan in [(a6 + 1.3, -.3), (a6 + 1.9, .3)]: add(fx, thump(.25), tn, db(-32), pan); add(fx, paper(.2), tn, db(-33), pan)
# field: crickets, sheep bells, fire; they enter in P6 (J-cut) and are cut by the second silence
crick = bp(noise(DUR + 1), 4200, 6500)[:N] * (np.sin(2 * np.pi * tt * 28) > .3) * (np.sin(2 * np.pi * tt * .9) > -.2)
add(fx, crick * env_lin([(0, 0), (shot['P7'] - 1.0, 0), (shot['P7'] - .2, .8), (H['sil2'] - .15, .8), (H['sil2'] + .05, 0), (DUR + 1, 0)]) * db(-40), 0, 1, .3)
fire = np.zeros(N); fire[:] = crackle(DUR + 1)[:N]
add(fx, fire * env_lin([(0, 0), (shot['P7'], 0), (shot['P7'] + .3, 1), (H['sil2'] - .15, 1), (H['sil2'] + .05, 0), (DUR + 1, 0)]) * db(-38), 0, 1, 0)
for tn, f, pan in [(shot['P7'] - .6, 1900, .3), (shot['P7'] + 1.1, 2300, -.3), (shot['P7'] + 2.4, 2100, .2)]:
    if tn < H['sil2'] - .4: add(fx, bell(f), tn, db(-38), pan)
# the angel's light: the first sound after silence 2, the most important sound of the film (L-cut over P9)
add(fx, click_(), H['luz'], db(-30), 0); add(fx, shimmer(3.2, 1300), H['luz'] + .02, db(-27), 0); add(fx, shimmer(2.6, 900), H['luz'] + .3, db(-31), 0)
for tn in np.arange(shot['P9'], shot['P10'] + .3, .2): add(fx, step(.7), tn, db(-33), rng.uniform(-.3, .3))
for j in range(3): add(fx, paper(.6), H['halla'] + j * .25, db(-27), [-.3, .3, 0][j])
add(fx, whoosh(1.3, .8), H['halla'] + .1, db(-27), 0); add(fx, bell(2600), H['halla'] + .6, db(-30), .1)
add(fx, breath(1.8), shot['P11'] + .6, db(-36), -.3); add(fx, breath(1.6), shot['P11'] + 2.6, db(-37), .3); add(fx, straw(.5), shot['P11'] + 1.5, db(-38), 0)
add(fx, paper(.25), H['cta'] + .15, db(-35), 0)                  # Clawd turns

# ——— the two silences: music and foley out; only room tone remains ———
s1a, s1b = H['sil1'] - .15, H['nombra'] - .03
s2a, s2b = H['sil2'] - .1, H['luz'] - .01
quiet = env_lin([(0, 1), (s1a - .25, 1), (s1a, 0), (s1b, 0), (s1b + .15, 1), (s2a - .25, 1), (s2a, 0), (s2b, 0), (s2b + .01, 1), (DUR + 1, 1)])
music *= quiet[:, None]; fx *= quiet[:, None]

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
music *= db(-24) / rms(music[np.abs(music).sum(1) > 1e-5])
# the score grows toward the climax: quieter at the start, full on "lo hallaron"
music *= env_lin([(0, db(-3)), (shot['P7'], db(-2)), (H['halla'] - .5, db(0)), (H['halla'], db(2)), (H['halla'] + 3, db(1)), (DUR + 1, db(-1))])[:, None]
speak = uniform_filter1d(maximum_filter1d(act.astype(float), int(.25 * SR)), int(.25 * SR))
mid = np.stack([bp(music[:, c], 300, 4000) for c in (0, 1)], 1)
music = music * db(-5.5 * speak)[:, None] - mid * (1 - db(-3)) * speak[:, None]
room = np.stack([lp(brown(DUR + 1), 400)[:N], lp(brown(DUR + 1), 400)[:N]], 1); room *= db(-52) / rms(room)
mix = music + fx * db(-1) + vo[:, None] + room
mix = np.stack([limit(mix[:, c], .89) for c in (0, 1)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix[:int(DUR * SR)].astype(np.float32), SR)
def seg_db(a, b): x = mix[int(a * SR):int(b * SR)]; return 20 * np.log10(rms(x))
print('mix done', DUR, 'instruments', sorted({e['inst'] for e in ev}))
print('silence 1 %.1f dB (%.2f–%.2f s), silence 2 %.1f dB (%.2f–%.2f s)' % (seg_db(s1a + .1, s1b - .05), s1a, s1b, seg_db(s2a + .1, s2b - .05), s2a, s2b))
print('credits:'); print(S.credits(sorted({e['inst'] for e in ev})))
