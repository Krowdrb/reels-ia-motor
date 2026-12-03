"""Zacarías (Lucas 1:5–25, 57–66): original score + foley + narration from timeline.json -> out/mix.wav. Run with the library's .venv python.
D minor (modal) in the temple; on «Juan es su nombre» it opens into D major. Tempo free, no drums. A contrabass drone in D from 0 s; sparse harp;
the flute says a 4-note phrase on «mudo» (and again in major at the end); celesta (glockenspiel samples) only for the light; violas long.
On «Gabriel» one horn note; on «mudo» everything is cut but the drone (the film goes silent with him). Two real silences of music AND voice:
after «ella, estéril» (before the angel) and after «Pidió una tablilla» (before «Juan es su nombre»; only the stylus on the wax after the first half).
Climax: timpani D3, harp arpeggio in D major, violins and celesta growing, horn on «bendiciendo». The voice stays clean."""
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
S.seed(19); rng = np.random.default_rng(19)
def db(x): return 10 ** (x / 20)
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
def env_lin(pts): xs, ys = zip(*pts); return np.interp(tt, xs, ys)
shot = {a: b for a, b, _ in TL['SHOTS']}
S1a, S1b = H['silencio1'], H['raya']        # silence 1: after «estéril», until the line of light opens
S2a, S2b = H['silencio2'], H['escribe']     # silence 2: after «Pidió una tablilla», until «y escribió»
Q = H['quema']                              # the name: the smoke burns
ev = []
def n(t, inst, p, d, v, pan=0., **k): ev.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **k))
PHRASE = ['A4', 'F4', 'E4', 'D4']; PHRASE_MAJ = ['A4', 'F#4', 'E4', 'D4']

# ——— the temple (S1–S2): drone from 0, sparse harp; flute phrase on «mudo» ———
n(.02, 'contrabass', 'D2', S1a + .03, .22, 0, attack=.6, release=.03)
n(.3, 'cellos', 'A2', S1a - .3, .12, .15, attack=1.2, release=.03)
for j, (tt0, p) in enumerate([(.25, 'D4'), (1.4, 'A3'), (4.1, 'F4'), (5.0, 'D4')]): n(tt0, 'harp', p, 2.4, .26, -.2 + .1 * j)
for j, p in enumerate(PHRASE): n(H['mudo'] - .1 + j * .32, 'flute', p, .5 if j < 3 else 1.4, .22, .2, attack=.05, release=.3)
# ——— outside (S3): violas come in; harp continues; all stops dead at silence 1 ———
a = shot['S3']
n(a + .2, 'violas', 'F3', S1a - a - .17, .1, -.15, attack=1.0, release=.03)
n(a + .5, 'violas', 'A3', S1a - a - .47, .08, .2, attack=1.2, release=.03)
for j, p in enumerate(['A3', 'D4', 'E4', 'F4']): n(a + .4 + j * .6, 'harp', p, 2.0, .22, .2 - .1 * j)
# ——— the light (S4–S6): first sound after the silence = celesta rising + harp; long violas; strings warm under the promise ———
for j, p in enumerate(['D5', 'F5', 'A5', 'D6', 'E6']): n(S1b + j * .1, 'celesta', p, 2.4, .24, -.3 + .15 * j)
for j, p in enumerate(['D3', 'A3', 'D4', 'F4', 'A4']): n(S1b + .05 + j * .07, 'harp', p, 2.2, .26, -.2 + j * .08)
a, b = S1b, shot['S7']
for p, v, i, pan in [('D2', .2, 'contrabass', 0), ('A2', .13, 'cellos', -.2), ('F3', .11, 'violas', .1), ('A3', .1, 'violas', .2)]: n(a + .1, i, p, b - a + .2, v, pan, attack=1.0, release=.4)
n(H['hijo'] - .05, 'harp', 'F5', 2.4, .24, .25); n(H['juan1'] - .05, 'harp', 'A5', 2.6, .26, -.2); n(H['juan1'], 'celesta', 'D6', 2.2, .18, .2)
n(H['pregunta'] - .1, 'harp', 'E4', 2.4, .24, 0); n(H['viejo'], 'cellos', 'Bb2', 1.6, .1, -.1, attack=.4, release=.4)
# ——— «Soy Gabriel» (S7): horn alone, one note; strings; on «mudo» everything is cut but the drone ———
C_ = H['cierra']
n(H['gabriel'], 'horn', 'A3', C_ - H['gabriel'] + .05, .2, 0, attack=.3, release=.05)
for p, v, i, pan in [('D3', .14, 'cellos', -.2), ('A3', .12, 'violas', .1), ('D4', .1, 'violins', .2)]: n(shot['S7'], i, p, C_ - shot['S7'] + .03, v, pan, attack=.6, release=.03)
# the drone that stays (the film goes mute with him), until silence 2
n(shot['S7'] + .1, 'contrabass', 'D2', S2a - shot['S7'] - .05, .2, 0, attack=.8, release=.05)
# ——— the silence (S8–S10): drone + one harp note per shot; a viola phrase on «Juan» ———
for k, p in [('S8', 'A3'), ('S9', 'D4'), ('S10', 'F4')]: n(shot[k] + .15, 'harp', p, 2.6, .22, .15)
n(H['meses'] - .1, 'harp', 'E4', 2.4, .18, -.2)
for j, p in enumerate(['D4', 'E4', 'F4', 'A4']): n(H['juan_ella'] - .1 + j * .3, 'violas', p, .4 if j < 3 else 1.2, .12, .1, attack=.08, release=.2)
n(shot['S11'] + .1, 'harp', 'A3', 2.0, .2, 0)
# ——— the climax (S11): after silence 2, on «Juan es su nombre»: timpani D3, harp arpeggio in D major, violins and celesta growing ———
n(Q - .05, 'timpani', 'D3', 3.0, .4, 0)
for j, p in enumerate(['D3', 'F#3', 'A3', 'D4', 'F#4', 'A4', 'D5', 'F#5', 'A5', 'D6']): n(Q + j * .06, 'harp', p, 2.8, .34, -.3 + j * .06)
for p, v, i, pan in [('D2', .32, 'contrabass', 0), ('D3', .3, 'cellos', -.3), ('A3', .28, 'violas', -.1), ('F#4', .28, 'violas', .1), ('A4', .26, 'violins', .2), ('D5', .26, 'violins', .3)]:
    n(Q, i, p, shot['S12'] - Q + 1.4, v, pan, attack=.9, release=1.6)
for j, p in enumerate(['D6', 'F#6', 'A6', 'D7']): n(Q + .1 + j * .35, 'celesta', p, 2.6, .24 + .03 * j, -.3 + .2 * j)
n(H['bendice'], 'horn', 'D4', 2.4, .22, 0, attack=.4, release=1.2)
n(H['bendice'] + .2, 'violins', 'F#5', 2.0, .18, .2, attack=.6, release=1.2)
# ——— the end (S12): harp alone and the flute phrase of the start, now in major ———
a = shot['S12'] + .3
for p, v, i in [('D2', .14, 'contrabass'), ('A2', .12, 'cellos'), ('F#3', .1, 'violas')]: n(a, i, p, DUR - a, v, 0, attack=1.4, release=1.4)
for j, p in enumerate(PHRASE_MAJ): n(H['leccion'] + .9 + j * .36, 'flute', p, .55 if j < 3 else 1.8, .2, .2, attack=.05, release=.4)
for j, p in enumerate(['D4', 'F#4', 'A4', 'D5']): n(H['cta'] + .2 + j * .5, 'harp', p, 2.4, .24, .25 - .1 * j)
n(H['amen'], 'celesta', 'D6', 2.0, .14, .2)

music = S.render(ev, dur=DUR + 1); music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]
music = S.room(music, size=.6, mix=.24); music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]
quiet = env_lin([(0, 1), (S1a - .05, 1), (S1a + .08, 0), (S1b - .04, 0), (S1b, 1), (S2a - .05, 1), (S2a + .08, 0), (S2b - .04, 0), (S2b, 1), (DUR + 1, 1)])
music *= quiet[:, None]

# ——— foley (synthesised) ———
fx = np.zeros((N, 2))
def paper(d=.6): return norm(bp(noise(d), 1400, 7000) * np.sin(np.pi * t_(d) / d) ** 1.5)
def cloth(d=.6): return norm(lp(bp(noise(d), 300, 3000), 2200) * np.sin(np.pi * t_(d) / d) ** 2)
def shimmer(d=1.4, f0=1500, up=.35):
    x = t_(d); s = sum(np.sin(2 * np.pi * f0 * m * (1 + up * x / d) * x + m) / m for m in (1, 1.5, 2, 3)) * np.sin(np.pi * x / d) ** 2 * np.exp(-x / d); return norm(s)
def chain(d=.5):   # small chains of the censer
    x = t_(d); s = np.zeros_like(x)
    for k in range(9): c = rng.uniform(0, d * .8); s += np.where(x > c, np.sin(2 * np.pi * rng.uniform(3500, 6500) * (x - c)) * np.exp(-(x - c) / .012), 0)
    return norm(hp(s, 2500))
def crackle(d):    # embers
    s = np.zeros(int(d * SR))
    for _ in range(int(d * 14)): i = rng.integers(0, len(s) - 400); s[i:i + 400] += rng.normal(0, 1, 400) * np.exp(-np.arange(400) / 60) * rng.uniform(.3, 1)
    return norm(bp(s, 1500, 7000))
def scratch(d=1.):  # the stylus on the wax
    x = t_(d); return norm(bp(noise(d), 2500, 8000) * (np.abs(np.sin(2 * np.pi * 5.5 * x)) ** 3) * np.sin(np.pi * x / d) ** .5)
def burn(d=.6):     # paper catching in a hole
    x = t_(d); return norm(bp(noise(d), 800, 6000) * (1 - np.exp(-x / .02)) * np.exp(-x / (d * .5)) * (1 + .6 * (rng.random(len(x)) > .985)))
def step(): d = .16; x = t_(d); return norm(bp(noise(d), 120, 1200) * np.exp(-x / .03))
def bird(f=3200, d=.25): x = t_(d); return norm(np.sin(2 * np.pi * (f + 900 * np.sin(2 * np.pi * 14 * x)) * x) * np.sin(np.pi * x / d) ** 2)
# temple: embers + censer chains (S1–S2, S4 until the silence)
emb = np.zeros(N); c = crackle(DUR + 1); emb[:len(c)] = c[:N]
add(fx, emb * env_lin([(0, .5), (shot['S3'] - .3, .5), (shot['S3'] + .2, 0), (shot['S4'] - .1, .3), (S1a, 0), (DUR + 1, 0)]) * db(-36), 0, 1, .1)
add(fx, chain(.5), .4, db(-38), -.2); add(fx, chain(.4), 3.9, db(-40), .2)
add(fx, paper(.6), H['titulo'] + .05, db(-38), 0)
# prayer murmur outside (J-cut under the end of S2), hill wind on «Elisabet»
mur = lp(bp(noise(DUR + 1), 150, 900), 700)[:N] * (.6 + .4 * np.sin(2 * np.pi * tt * 2.7) * np.sin(2 * np.pi * tt * .9))
add(fx, mur * env_lin([(0, 0), (shot['S3'] - .5, 0), (shot['S3'], .8), (S1a - .15, .7), (S1a, 0), (shot['S8'] - .4, 0), (shot['S8'], .7), (shot['S9'] - .1, .5), (shot['S9'] + .3, 0), (DUR + 1, 0)]) * db(-34), 0, 1, 0)
wind = bp(noise(DUR + 1), 220, 1500)[:N] * (.6 + .4 * np.sin(2 * np.pi * tt / 4.4))
add(fx, wind * env_lin([(0, 0), (H['l04'], 0), (H['l04'] + .5, .6), (S1a - .1, .5), (S1a, 0), (shot['S9'], 0), (shot['S9'] + .4, .5), (shot['S10'], .2), (shot['S11'], 0), (DUR + 1, 0)]) * db(-38), 0, 1, -.2)
# the line of light: shimmer up; Zacarías steps back
add(fx, shimmer(2.0, 1300), S1b, db(-32), .3); add(fx, step(), H['raya'] + .4, db(-36), -.1)
add(fx, cloth(.6), H['pregunta'] - .3, db(-38), 0)
add(fx, shimmer(1.4, 1800, -.4), C_, db(-34), .2)                       # the line closes
add(fx, cloth(.5), H['salio'], db(-36), 0); add(fx, cloth(.4), H['salio'] + .6, db(-38), .1)
for j in range(5): add(fx, shimmer(.55, 900, .1), shot['S9'] + .2 + j * .55, db(-44), 0)   # five swells of daylight
add(fx, cloth(.7), H['juan_ella'] - .1, db(-38), 0)
# silence 2: the first half true silence, then only the stylus
for j in range(5): add(fx, burn(.7), Q + j * .3, db(-34), -.3 + .15 * j)
add(fx, shimmer(3.2, 900), Q + .2, db(-30), 0)
add(fx, cloth(.8), H['boca'] - .1, db(-36), 0)
# morning: wind and birds come in under the end of S11 (J-cut)
mor = lp(bp(noise(DUR + 1), 200, 1200), 900)[:N]
add(fx, mor * env_lin([(0, 0), (shot['S12'] - .6, 0), (shot['S12'], .5), (DUR + 1, .4)]) * db(-40), 0, 1, -.1)
for tb, f in [(shot['S12'] - .3, 3400), (shot['S12'] + 1.1, 2900), (H['cta'] + .6, 3600), (H['amen'] - .2, 3100)]: add(fx, bird(f), tb, db(-42), .4)
add(fx, paper(.3), H['cta'] + .1, db(-42), .2)                         # Clawd turns
fx *= quiet[:, None]
add(fx, scratch(.9), S2a + .55, db(-30), .1)   # silence 2: the first half true silence, then only the stylus on the wax (after the mute)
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
music *= db(-25) / rms(music[np.abs(music).sum(1) > 1e-5])
speak = uniform_filter1d(maximum_filter1d(act.astype(float), int(.25 * SR)), int(.25 * SR))
mid = np.stack([bp(music[:, c], 300, 4000) for c in (0, 1)], 1)
music = music * db(-6 * speak)[:, None] - mid * (1 - db(-3)) * speak[:, None]
# the score grows to the climax: low in the temple, lower in the mute middle, up on the name, settles at the end
music *= db(env_lin([(0, -2), (S1b, -1), (C_, 0), (C_ + .5, -3), (S2a, -3), (Q - .1, 1), (Q + .5, 4.5), (shot['S12'], 3), (shot['S12'] + 1.5, 0), (DUR + 1, 0)]))[:, None]
mix = music + fx * db(-1) + vo[:, None]
mix = np.stack([limit(mix[:, c], .89) for c in (0, 1)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix[:int(DUR * SR)].astype(np.float32), SR)
def seg_db(a, b): x = mix[int(a * SR):int(b * SR)]; return 20 * np.log10(rms(x))
print('mix done', DUR, 'instruments', sorted({e['inst'] for e in ev}))
print(f'silence 1 {S1a + .15:.2f}-{S1b - .1:.2f}: {seg_db(S1a + .15, S1b - .1):.1f} dB   silence 2 (true part) {S2a + .15:.2f}-{S2a + .5:.2f}: {seg_db(S2a + .15, S2a + .5):.1f} dB   music-only in silence 2: {20 * np.log10(rms(music[int((S2a + .15) * SR):int((S2b - .1) * SR)])):.1f} dB')
print(f'act1 {seg_db(1, 8):.1f} dB   middle {seg_db(shot["S8"], shot["S11"]):.1f} dB   climax {seg_db(Q, Q + 1.8):.1f} dB   whole {seg_db(0, DUR):.1f} dB')
print('credits:'); print(S.credits(sorted({e['inst'] for e in ev})))
