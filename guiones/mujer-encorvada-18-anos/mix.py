"""Sin ver el cielo (Lucas 13:10–17): original score + foley + narration from timeline.json -> out/mix.wav. Run with the library's .venv python.
A dorian on the floor of the synagogue (contrabass drone in A from 0 s, slow low cellos, sparse harp, a 4-note descending flute phrase on
«enderezarse»); after silence 1 one celesta note on «Él la ve», long violas on «Mujer»; the violas are cut on the contact of the hands.
Two real silences of music AND voice (and foley): after «Ella no puede enderezarse» and after «Pone las manos sobre ella».
Climax in A major on «se endereza»: first the long paper slide of her back, then timpani A2, a rising harp arpeggio following the tilt,
violins and celesta growing, four ascending shimmers (one per wall sheet), horn on «glorificando a Dios». Then the score settles in A major
(never darkened under the head of the synagogue): six harp pulses on the six columns, harp + flute for the ox and the donkey, a swell on
«desatada», a soft tutti for the joy, and at the end the flute phrase of the start, now rising and in major. The voice stays clean (high-pass
and gentle compression only, no effects), always above the music. Loudness to −14 LUFS is done by mux."""
import sys, os, json
import numpy as np, soundfile as sf, soxr
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB') or os.path.abspath(os.path.join(HERE, '../..'))
sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR, add, bp, lp, hp, noise, brown, norm, t_, limit
from scipy.ndimage import uniform_filter1d, maximum_filter1d

TL = json.load(open(os.path.join(HERE, 'timeline.json'), encoding='utf-8'))
H, L, DUR = TL['HIT'], TL['L'], TL['DUR']
N = int(DUR * SR) + SR
tt = np.arange(N) / SR
S.seed(13); rng = np.random.default_rng(13)
def db(x): return 10 ** (x / 20)
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
def env_lin(pts): xs, ys = zip(*pts); return np.interp(tt, xs, ys)
shot = {a: b for a, b, _ in TL['SHOTS']}
S1a, S1b = H['silencio1'], H['l05']        # silence 1: after «enderezarse», until «Él la ve»
S2a, S2b = H['silencio2'], H['l08']        # silence 2: after «sobre ella», until «Al instante»
A, GL = H['endereza'], H['gloria']
ev = []
def n(t, inst, p, d, v, pan=0., **k): ev.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **k))
PHRASE = ['E4', 'D4', 'C4', 'A3']; PHRASE_UP = ['A3', 'C#4', 'E4', 'A4']

# ——— the floor (S1–S4): drone in A from 0, slow low cellos, a low harp note on «Dieciocho» and another on «sábado» ———
n(.02, 'contrabass', 'A1', S1a + .02, .24, 0, attack=.8, release=.03)
n(.6, 'cellos', 'E2', S1a - .6, .12, -.15, attack=1.6, release=.03)
n(3.2, 'cellos', 'D3', S1a - 3.2, .09, .15, attack=1.4, release=.03)
n(.22, 'harp', 'A2', 3.0, .3, -.1); n(H['l02'] + 1.25, 'harp', 'E3', 2.6, .26, .1)
for j, (t0, p) in enumerate([(H['l03'] + .2, 'C4'), (H['l03'] + 1.2, 'A3'), (shot['S3'] + .3, 'D4')]): n(t0, 'harp', p, 2.2, .2, -.2 + .15 * j)
for j, p in enumerate(PHRASE): n(H['l04'] + .55 + j * .34, 'flute', p, .5 if j < 3 else 1.1, .2, .2, attack=.06, release=.25)
# ——— the call (S5): first sound after silence 1 is the voice with one celesta note; violas long on «Mujer» ———
n(S1b + .02, 'celesta', 'E6', 2.4, .22, .2)
n(H['llama'], 'harp', 'A3', 2.2, .2, -.1)
for p, v, pan in [('A3', .12, -.15), ('E4', .1, .15), ('C4', .09, 0)]: n(H['mujer'] - .05, 'violas', p, H['manos'] + 1.35 - H['mujer'], v, pan, attack=1.0, release=.05)
n(H['mujer'], 'contrabass', 'A1', H['manos'] + 1.35 - H['mujer'], .16, 0, attack=1.0, release=.05)
n(H['manos'] + .2, 'harp', 'D4', 2.0, .16, .1)
# ——— the climax (S7): after silence 2 → the paper slide (foley), then timpani A2, the harp rising with the tilt, violins and celesta growing,
# the horn on «glorificando a Dios» ———
n(A - .02, 'timpani', 'A2', 3.0, .38, 0)
for j, p in enumerate(['A2', 'C#3', 'E3', 'A3', 'C#4', 'E4', 'A4', 'C#5', 'E5', 'A5', 'C#6', 'E6']): n(A + .05 + j * .17, 'harp', p, 2.6, .3 + .01 * j, -.35 + j * .06)
for p, v, i, pan in [('A1', .3, 'contrabass', 0), ('A2', .28, 'cellos', -.3), ('E3', .24, 'violas', -.1), ('C#4', .24, 'violas', .1), ('E4', .22, 'violins', .2), ('A4', .22, 'violins', .3)]:
    n(A + .1, i, p, shot['S8'] - A + 1.2, v, pan, attack=1.4, release=1.4)
for j, p in enumerate(['A5', 'C#6', 'E6', 'A6']): n(GL - .2 + j * .3, 'celesta', p, 2.4, .2 + .03 * j, -.3 + .2 * j)
n(GL, 'horn', 'E4', 2.2, .26, 0, attack=.35, release=1.2)
n(GL + .3, 'violins', 'C#5', 2.0, .18, .2, attack=.6, release=1.2)
# ——— the head of the synagogue (S8): violas and cellos in A major, no melody, not darkened; six harp pulses, one per column ———
a = shot['S8'] + .6
for p, v, i in [('A2', .14, 'cellos'), ('E3', .12, 'violas'), ('C#4', .1, 'violas')]: n(a, i, p, shot['S9'] - a + .4, v, 0, attack=1.4, release=.8)
for j in range(6): n(H['seis'] + j * .16, 'harp', ['A3', 'C#4', 'E4', 'A4', 'C#5', 'E5'][j], 1.8, .2, -.3 + .12 * j)
# ——— the ox and the donkey (S9): harp alone and a short flute ———
a = shot['S9']
for j, p in enumerate(['E4', 'A4', 'C#5', 'B4']): n(a + .2 + j * .7, 'harp', p, 2.0, .2, .15)
for j, (p, d) in enumerate([('E5', .4), ('C#5', .4), ('A4', 1.0)]): n(H['buey'] + .1 + j * .34, 'flute', p, d, .16, .25, attack=.05, release=.25)
# ——— the daughter of Abraham (S10): violins and cellos, a swell on «desatada» ———
a = shot['S10']
for p, v, i, pan in [('A2', .16, 'cellos', -.2), ('E3', .14, 'cellos', -.1), ('C#4', .13, 'violins', .1), ('E4', .13, 'violins', .2)]: n(a + .1, i, p, H['desatada'] - a + 1.6, v, pan, attack=1.0, release=1.0)
for p, v, i in [('A4', .2, 'violins'), ('E4', .18, 'violas'), ('A1', .2, 'contrabass')]: n(H['desatada'] - .15, i, p, 2.2, v, 0, attack=.5, release=1.2)
n(H['desatada'], 'celesta', 'A6', 2.0, .18, .2); n(H['atada'], 'harp', 'D4', 1.8, .14, -.1)
# ——— joy (S11): a soft tutti (no loud horn) and harp ———
a = shot['S11']
for p, v, i, pan in [('A1', .2, 'contrabass', 0), ('A2', .18, 'cellos', -.2), ('E3', .16, 'violas', -.1), ('A3', .16, 'violas', .1), ('C#4', .15, 'violins', .2), ('E4', .15, 'violins', .3)]:
    n(H['alegria'] - .2, i, p, shot['S12'] - H['alegria'] + 1.4, v, pan, attack=.8, release=1.4)
for j, p in enumerate(['A3', 'E4', 'A4', 'C#5', 'E5', 'A5']): n(H['alegria'] - .1 + j * .09, 'harp', p, 2.2, .24, -.3 + .12 * j)
n(a + .2, 'harp', 'C#4', 2.0, .16, 0)
# ——— the end (S12): harp alone; the flute phrase of the start, now rising and in major ———
a = shot['S12'] + .3
for p, v, i in [('A1', .12, 'contrabass'), ('E2', .1, 'cellos')]: n(a, i, p, DUR - a, v, 0, attack=1.4, release=1.4)
for j, p in enumerate(PHRASE_UP): n(H['leccion'] + .7 + j * .3, 'flute', p, .45 if j < 3 else 1.6, .18, .2, attack=.05, release=.4)
for j, p in enumerate(['A3', 'C#4', 'E4', 'A4']): n(H['cta'] + .3 + j * .45, 'harp', p, 2.4, .22, .25 - .1 * j)
n(H['cta'] + 2.2, 'celesta', 'A6', 2.0, .12, .2)

music = S.render(ev, dur=DUR + 1); music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]
music = S.room(music, size=.62, mix=.26); music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]
quiet = env_lin([(0, 1), (S1a - .05, 1), (S1a + .08, 0), (S1b - .04, 0), (S1b, 1), (S2a - .05, 1), (S2a + .08, 0), (S2b - .03, 0), (S2b, 1), (DUR + 1, 1)])
music *= quiet[:, None]

# ——— foley (synthesised) ———
fx = np.zeros((N, 2))
def paper(d=.6): return norm(bp(noise(d), 1400, 7000) * np.sin(np.pi * t_(d) / d) ** 1.5)
def slide(d=1.1):   # the long slide of paper: her back turning on the hip
    x = t_(d); return norm(bp(noise(d), 900, 6500) * np.sin(np.pi * x / d) ** .8 * (1 + .35 * np.sin(2 * np.pi * 7 * x)))
def cloth(d=.6): return norm(lp(bp(noise(d), 300, 3000), 2200) * np.sin(np.pi * t_(d) / d) ** 2)
def shimmer(d=1.4, f0=1500, up=.35):
    x = t_(d); s = sum(np.sin(2 * np.pi * f0 * m * (1 + up * x / d) * x + m) / m for m in (1, 1.5, 2, 3)) * np.sin(np.pi * x / d) ** 2 * np.exp(-x / d); return norm(s)
def click(): d = .05; x = t_(d); return norm(bp(noise(d), 2000, 8000) * np.exp(-x / .006))
def step(): d = .16; x = t_(d); return norm(bp(noise(d), 120, 1200) * np.exp(-x / .03))
def sandal(): d = .3; x = t_(d); return norm(bp(noise(d), 400, 4000) * np.sin(np.pi * x / d) ** 3)
def bird(f=3200, d=.25): x = t_(d); return norm(np.sin(2 * np.pi * (f + 900 * np.sin(2 * np.pi * 14 * x)) * x) * np.sin(np.pi * x / d) ** 2)
def moo(d=1.1): x = t_(d); f = 95 + 20 * np.sin(np.pi * x / d); return norm(lp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * x / d) ** 1.5, 600))
def bray(d=.9):
    x = t_(d); f = np.where((x * 3.2) % 1 < .5, 420, 260); return norm(bp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 300, 2500) * np.sin(np.pi * x / d))
def creak(d=.5): x = t_(d); return norm(bp(np.sign(np.sin(2 * np.pi * (70 + 30 * np.sin(x * 9)) * x)), 300, 1500) * np.sin(np.pi * x / d))
# the stone room: a far reading murmur (no words) under the first shots, emptier in S4
mur = lp(bp(noise(DUR + 1), 140, 800), 650)[:N] * (.6 + .4 * np.sin(2 * np.pi * tt * 2.3) * np.sin(2 * np.pi * tt * .7))
add(fx, mur * env_lin([(0, .5), (shot['S4'], .5), (shot['S4'] + .5, .2), (S1a, 0), (shot['S8'], 0), (shot['S8'] + .5, .5), (shot['S9'] + .3, .3), (shot['S10'], 0), (DUR + 1, 0)]) * db(-36), 0, 1, 0)
add(fx, sandal(), .7, db(-36), -.2); add(fx, cloth(.8), 1.6, db(-38), .1)
add(fx, paper(.6), H['titulo'] + .05, db(-38), 0)
add(fx, cloth(.7), H['manto'] - .1, db(-35), .4)
for j in range(4): add(fx, paper(.35), shot['S3'] + .1 + j * .32, db(-42), -.3 + .2 * j)
add(fx, step(), H['l04'] + .4, db(-36), -.1)
add(fx, cloth(.6), H['llama'] - .2, db(-38), .2)
# the climax: the slide first, four ascending shimmers (one per wall sheet), the click of the light, a long shimmer over the cut (L-cut)
add(fx, slide(1.1), A - .4, db(-27), -.05)
for j in range(4): add(fx, shimmer(.9, 900 + 250 * j, .5), GL + j * .35, db(-36), -.3 + .2 * j)
add(fx, click(), GL + .3, db(-36), .1)
add(fx, shimmer(3.0, 800, .2), GL + 1.0, db(-33), 0)
wind = bp(noise(DUR + 1), 900, 4000)[:N] * (.6 + .4 * np.sin(2 * np.pi * tt / 3.7))
add(fx, wind * env_lin([(0, 0), (GL, 0), (GL + .8, .5), (shot['S8'] + 1, .2), (shot['S9'], 0), (DUR + 1, 0)]) * db(-44), 0, 1, .3)
# the head of the synagogue: his step, the paper of his hand
add(fx, step(), H['jefe'] + .2, db(-38), .2); add(fx, paper(.3), H['jefe'] + .6, db(-42), .2)
# ox and donkey (J-cut under the end of S8), water at the trough, the rope creak
add(fx, moo(1.2), shot['S9'] - .5, db(-35), -.3); add(fx, bray(.9), H['buey'] + .9, db(-39), .3)
water = bp(noise(DUR + 1), 1500, 6000)[:N] * (rng.random(N) > .9993).astype(float)
water = uniform_filter1d(water, 40) * 30
add(fx, water * env_lin([(0, 0), (shot['S9'], 0), (shot['S9'] + .4, .5), (shot['S10'], .3), (shot['S10'] + .4, 0), (DUR + 1, 0)]) * db(-36), 0, 1, -.1)
add(fx, creak(.6), H['l13'] + .2, db(-38), -.2)
add(fx, shimmer(1.2, 1200, .3), H['desatada'], db(-36), 0)
# joy: far voices without words, cloth of the mantles as the arms rise
joy = lp(bp(noise(DUR + 1), 250, 2200), 1800)[:N] * (.5 + .5 * np.abs(np.sin(2 * np.pi * tt * 1.7)))
add(fx, joy * env_lin([(0, 0), (H['alegria'] - .2, 0), (H['alegria'] + .5, .6), (shot['S12'], .3), (shot['S12'] + 1, 0), (DUR + 1, 0)]) * db(-40), 0, 1, 0)
for j in range(3): add(fx, cloth(.5), H['alegria'] + .05 * j + .1, db(-38), -.3 + .3 * j)
# the end: calm room, birds outside the window, Clawd's little step as he turns
for tb, f in [(shot['S12'] + .4, 3400), (H['leccion'] + 1.4, 2900), (H['cta'] + 1.8, 3600)]: add(fx, bird(f), tb, db(-42), .4)
add(fx, paper(.25), H['cta'] + 1.0, db(-40), .2)
fx *= quiet[:, None]
tone = lp(brown(DUR + 1), 260)[:N]; tone *= db(-64) / rms(tone)       # room tone only: the silences stay real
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
music *= db(-21) / rms(music[np.abs(music).sum(1) > 1e-5])
speak = uniform_filter1d(maximum_filter1d(act.astype(float), int(.25 * SR)), int(.25 * SR))
mid = np.stack([bp(music[:, c], 300, 4000) for c in (0, 1)], 1)
music = music * db(-6 * speak)[:, None] - mid * (1 - db(-3)) * speak[:, None]
# the score grows to the climax: low on the floor, lowest before the healing, up on «se endereza», settles, a last lift for the joy
music *= db(env_lin([(0, -3), (S1b, -2), (S2a, -1), (A - .1, 1), (A + .6, 4.5), (shot['S8'], 2.5), (shot['S8'] + 1.5, -1), (shot['S10'], 0), (H['desatada'], 2), (H['alegria'], 2.5), (shot['S12'] + 1.5, 0), (DUR + 1, 0)]))[:, None]
mix = music + fx * db(-1) + vo[:, None]
mix = np.stack([limit(mix[:, c], .89) for c in (0, 1)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix[:int(DUR * SR)].astype(np.float32), SR)
def seg_db(a, b): x = mix[int(a * SR):int(b * SR)]; return 20 * np.log10(rms(x))
print('mix done', DUR, 'instruments', sorted({e['inst'] for e in ev}))
s1, s2 = seg_db(S1a + .12, S1b - .05), seg_db(S2a + .12, S2b - .05)
print(f'silence 1 {S1a + .12:.2f}-{S1b - .05:.2f}: {s1:.1f} dB   silence 2 {S2a + .12:.2f}-{S2b - .05:.2f}: {s2:.1f} dB   ' + ('OK (< -40 dB)' if max(s1, s2) < -40 else 'NOT SILENT'))
print(f'floor {seg_db(.5, S1a):.1f} dB   call {seg_db(S1b, S2a):.1f} dB   climax {seg_db(A, A + 2):.1f} dB   middle {seg_db(shot["S8"], shot["S11"]):.1f} dB   whole {seg_db(0, DUR):.1f} dB')
mus_v = 20 * np.log10(rms(music[speak > .5])); vo_v = 20 * np.log10(rms(vo[speak > .5]))
print(f'voice {vo_v:.1f} dB vs music under voice {mus_v:.1f} dB')
print('credits:'); print(S.credits(sorted({e['inst'] for e in ev})))
