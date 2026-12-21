"""Las medidas en la Biblia: original score + foley + narration from timeline.json -> out/mix.wav. Run with the library's .venv python.
«The bigger the thing, the lower the note; the holy one is a single harp.» D dorian low strings for the giants (each one adds weight: contrabass,
horn, timpani), five harp notes for the five stretches of the ark, nine rising steps for the nine floors; real silence 1 (after l09); one harp and
one flute for the small ark while the veils open; real silence 2 (after l11); D major to the end. The voice (ef_dora) has no effects: level only.
−14 LUFS is done by mux."""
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
S1a, S1b = H['silencio1'], H['l10']          # silence 1 (after «…nueve pisos»)
S2a, S2b = H['silencio2'], H['l12']          # silence 2 (after «…un metro»)
ev = []
def n(t, inst, p, d, v, pan=0., **k): ev.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **k))
def chord(a, b, notes, at=.5, rel=.7):
    for p, v, i, pan in notes: n(a, i, p, b - a, v, pan, attack=at, release=rel)

# ——— P1 the promise: one celesta glint over a low pedal ———
for j, p in enumerate(['A5', 'D6', 'F#6']): n(.25 + j * .16, 'celesta', p, 2.0, .26, -.5)
chord(.02, shot['S4'] + .3, [('D2', .26, 'contrabass', 0), ('A2', .2, 'cellos', -.2)], .25)
# ——— P2–P3 the hull: strings pile up; a slow harp walk that follows the length ———
n(shot['S2'], 'timpani', 'D3', 1.8, .34, 0)
chord(shot['S2'], shot['S4'] + .3, [('D3', .2, 'cellos', -.15), ('F3', .17, 'violas', .1), ('A3', .16, 'violas', .15)])
for j, p in enumerate(['D4', 'E4', 'F4', 'A4', 'G4', 'F4', 'E4', 'D4']): n(shot['S3'] + .1 + j * .4, 'harp', p, 1.2, .26, -.3 + .08 * j)
# ——— P4 the house: horn and open fifths ———
chord(shot['S4'], shot['S6'] + .2, [('G2', .24, 'contrabass', 0), ('D3', .2, 'cellos', -.15), ('B3', .16, 'violas', .1), ('D4', .13, 'violins', .2)])
for p, v in [('G3', .28), ('D4', .24)]: n(H['l04'], 'french_horn', p, 2.2, v, -.1, attack=.15, release=.8)
# ——— P5 five stretches, five notes ———
for i, p in enumerate(['D4', 'E4', 'G4', 'A4', 'D5']): n(H['cinco'] + i * .24, 'harp', p, 1.8, .4, -.4 + .2 * i); n(H['cinco'] + i * .24, 'celesta', p, 1.2, .2, -.4 + .2 * i)
# ——— P6–P7 the bed: cold, almost empty; low D and a minor second that resolves ———
chord(shot['S6'], shot['S8'] + .1, [('D2', .26, 'contrabass', 0), ('A2', .18, 'cellos', -.1)], .4)
n(shot['S6'] + .1, 'timpani', 'D3', 1.8, .3, 0); n(shot['S7'], 'timpani', 'A2', 1.8, .34, 0)
for p, t0, d in [('F4', H['l06'] + .3, 1.3), ('E4', H['l06'] + 1.6, 1.3), ('D4', H['l07'] + .1, 2.2)]: n(t0, 'violas', p, d, .17, .15, attack=.25, release=.4)
# ——— P8 the image rises: brass and strings climb with the camera ———
b9 = S1a - .02
chord(shot['S8'], b9, [('D2', .32, 'contrabass', 0), ('D3', .26, 'cellos', -.2), ('A3', .22, 'violas', .1), ('F4', .18, 'violins', .25)], .5, .12)
for j, p in enumerate(['D3', 'F3', 'A3']): n(H['l08'] + j * .85, 'french_horn', p, 1.6, .3 + .04 * j, -.1, attack=.12, release=.4)
n(shot['S8'], 'timpani', 'D3', 1.8, .42, 0)
# ——— P9 nine steps ———
for i, p in enumerate(['D3', 'F3', 'A3', 'C4', 'D4', 'F4', 'A4', 'C5', 'D5']): n(H['nueve'] + i * .17, 'harp', p, .5, .34 + .015 * i, -.3 + .07 * i)
n(H['nueve'], 'timpani', 'D3', 1.0, .44, 0)
# ——— silence 1 ——— P10 one harp, one flute; a single low string breath as the last veil gathers away ———
for j, p in enumerate(['D5', 'A5', 'F#5']): n(H['abre'] + .1 + j * .62, 'harp', p, 1.8, .3, .1)
b = S2a - .02
for p, t0, d in [('A4', H['abre'] + .7, .9), ('F#5', H['abre'] + 1.6, b - H['abre'] - 1.6)]: n(t0, 'flute', p, d, .24, .15, attack=.12, release=.15)
chord(H['l11'] - .5, b, [('D3', .16, 'cellos', -.1), ('A3', .14, 'violas', .1), ('F#4', .12, 'violins', .2)], .7, .15)
# ——— silence 2 ——— P11–P12 gold: D major, warm and near ———
e0 = S2b + .02
for j, p in enumerate(['D3', 'A3', 'D4', 'F#4', 'A4', 'D5']): n(e0 + j * .07, 'harp', p, 2.6, .36, -.3 + j * .1)
chord(e0, shot['S12'] + .4, [('D2', .24, 'contrabass', 0), ('A2', .22, 'cellos', -.2), ('F#3', .2, 'violas', .1), ('D4', .18, 'violins', .2)], .35)
for j, p in enumerate(['A5', 'D6', 'F#6']): n(H['pequena'] + j * .16, 'celesta', p, 2.2, .28, .15)   # the glint of the first second, now nearer
chord(shot['S12'] + .1, H['l14'] - .05, [('G2', .22, 'contrabass', 0), ('D3', .2, 'cellos', -.2), ('B3', .17, 'violas', .1), ('G4', .15, 'violins', .2)], .4)
chord(H['l14'] - .1, DUR, [('D2', .24, 'contrabass', 0), ('A2', .22, 'cellos', -.2), ('F#3', .19, 'violas', .1), ('A4', .16, 'violins', .2)], .3, 1.0)
for j, (p, d) in enumerate([('F#5', .7), ('G5', .7), ('A5', 1.4)]): n(H['l13'] + .1 + j * .72, 'flute', p, d, .22, .2, attack=.08)
for j, p in enumerate(['D4', 'F#4', 'A4', 'D5', 'F#5']): n(H['l14'] + .9 + j * .1, 'harp', p, 2.4, .3, -.2 + j * .1)

music = S.render(ev, dur=DUR + 1); music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]
music = S.room(music, size=.55, mix=.22); music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]
music *= env_lin([(0, .9), (shot['S2'], 1), (shot['S6'], .85), (shot['S8'], 1.1), (S1a, 1.25), (S1b, .75), (S2a, .85), (S2b, 1.05), (DUR + 1, 1)])[:, None]
gate = env_lin([(0, 1), (S1a - .05, 1), (S1a + .12, 0), (S1b - .02, 0), (S1b + .1, 1), (S2a - .05, 1), (S2a + .12, 0), (S2b - .02, 0), (S2b + .05, 1), (DUR - .5, 1), (DUR, 0), (DUR + 1, 0)])
music *= gate[:, None]

# ——— foley ———
fx = np.zeros((N, 2))
def paper(d=.6): return norm(bp(noise(d), 1400, 7000) * np.sin(np.pi * t_(d) / d) ** 1.5)
def shimmer(d=1.4, f0=1500):
    x = t_(d); s = sum(np.sin(2 * np.pi * f0 * m * (1 + .2 * x / d) * x + m) / m for m in (1, 1.5, 2, 3)) * np.sin(np.pi * x / d) ** 2 * np.exp(-x / d); return norm(s)
def iron(d=1.6):   # a struck iron bar, soft
    x = t_(d); return norm(sum(np.sin(2 * np.pi * f * x) * np.exp(-x / tau) / (i + 1) for i, (f, tau) in enumerate([(220, .5), (607, .35), (1190, .22), (1966, .12)])))
def cloth(d=1.3): return norm(bp(noise(d), 500, 3200) * np.sin(np.pi * t_(d) / d) ** 1.3)
def creak(d=.7): x = t_(d); f = 150 + 40 * np.sin(2 * np.pi * 1.3 * x); return norm(bp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (.5 + .5 * rng.random(len(x))), 300, 1600) * np.sin(np.pi * x / d) ** 2)
night = bp(noise(DUR + 1), 150, 900)[:N]; wind = bp(noise(DUR + 1), 200, 700)[:N] * (.7 + .3 * np.sin(2 * np.pi * tt * .23))
crick = np.sin(2 * np.pi * 4300 * tt) * (np.sin(2 * np.pi * 14 * tt) > .6) * (np.sin(2 * np.pi * .9 * tt) > 0)
add(fx, (crick * .4 + night) * env_lin([(0, .8), (shot['S4'], .8), (shot['S4'] + .6, 0), (DUR + 1, 0)]) * db(-37), 0, 1, 0)
add(fx, wind * env_lin([(0, 0), (shot['S8'] - .05, 0), (shot['S8'] + .3, 1), (S1a, .8), (S1a + .1, 0), (DUR + 1, 0)]) * db(-32), 0, 1, .1)
add(fx, paper(.5), .05, db(-31), 0); add(fx, paper(.4), H['titulo_fin'] - .4, db(-34), 0)          # the paper title
add(fx, shimmer(1.6, 1400), .3, db(-33), -.5)
for t0, p in [(shot['S2'] + .5, .3), (shot['S3'] + 1.1, .4), (shot['S3'] + 2.2, -.2)]: add(fx, creak(), t0, db(-36), p)   # timber
for j in range(int((shot['S4'] - shot['S3']) / .35)): add(fx, step(.3), shot['S3'] + .1 + j * .35, db(-36), 0)
for j in range(5): add(fx, step(.35), shot['S4'] + .1 + j * .31, db(-36), -.3)
add(fx, whoosh(1.2), shot['S5'] + .1, db(-32), 0)
for i in range(5): add(fx, paper(.22), H['cinco'] + i * .24 - .04, db(-33), -.4 + .2 * i)
add(fx, iron(1.8), shot['S6'] + .5, db(-32), -.2); add(fx, iron(1.4), H['l07'] + .2, db(-30), .1)
add(fx, whoosh(1.7), H['hierro'] + .2, db(-36), .2)
for j in range(12): add(fx, step(.3), shot['S8'] + .1 + j * .24, db(-37), -.2)
add(fx, whoosh(2.4), shot['S8'] + .3, db(-33), 0)
for i in range(9): add(fx, thump(.2, 120 + 14 * i), H['nueve'] + i * .17, db(-33), 0)
for i in range(3): add(fx, cloth(), H['abre'] + i * .42, db(-29), [-.4, .4, 0][i])               # the three veils
add(fx, shimmer(1.8, 1300), H['abre'] + 1.5, db(-32), .1)
add(fx, shimmer(1.8, 1300), H['pequena'], db(-32), .1); add(fx, paper(.6), shot['S11'] + .35, db(-36), 0)
add(fx, step(.5), H['l14'] + .45, db(-33), .2); add(fx, step(.5), H['l14'] + .85, db(-33), -.2)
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
