"""María y el ángel (Lucas 1:26–38): original score + foley + narration from timeline.json -> out/mix.wav. Run with the library's .venv python.
D dorian in the dark house, opening into D major on «hágase». Tempo free, no drums. The qanún of the treatment (María's voice) is not in the
installed samples: a plucked zither (đàn tranh, a close relative of the qanún) plays it, short and in the middle register. The harp is the light,
low strings hold the pedal, the glockenspiel (celesta) gives the glass bells only in moments of light. The number motif: the zither plays SIX soft
notes when the slit lights up at the start and the same six under «ya está en su sexto mes»; ONE harp note under «una sola pregunta» and «su única
pregunta». Two real silences of music AND voice: after «Ella se turbó» and after «Para Dios no hay nada imposible». The voice stays clean."""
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
S.seed(11); rng = np.random.default_rng(11)
def db(x): return 10 ** (x / 20)
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
def env_lin(pts): xs, ys = zip(*pts); return np.interp(tt, xs, ys)
shot = {a: b for a, b, _ in TL['SHOTS']}
S1a, S1b = H['silencio1'], H['temas']      # silence 1: after «Ella se turbó», until «No temas»
S2a, S2b = H['silencio2'], H['sierva']     # silence 2: after «nada imposible», until «He aquí la sierva»
X = H['hagase']                             # the roof opens
E_ = H['entra']                             # the light comes in
ev = []
def n(t, inst, p, d, v, pan=0., **k): ev.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **k))
QANUN = 'dan_tranh'                          # stand-in for the qanún (plucked zither)
SIX = ['A3', 'D4', 'E4', 'F4', 'E4', 'D4']   # the number motif, dorian
SIX_MAJ = ['A3', 'D4', 'E4', 'F#4', 'E4', 'D4']
def six(t0, notes=SIX, gap=.19, v=.3, pan=-.2):
    for j, p in enumerate(notes): n(t0 + j * gap, QANUN, p, 1.6, v * (1 - .05 * j), pan)

# ——— the dark house (S1–S2): low muted pedal from 0; six zither notes as the slit lights; one harp note on «una sola pregunta» ———
n(.02, 'contrabass', 'D2', shot['S3'] + .4, .2, 0, attack=.9, release=.6)
n(.02, 'cellos', 'A2', shot['S3'] + .4, .12, .15, attack=1.3, release=.6)
six(H['rendija'] - .05)
n(H['pregunta'] - .25, 'harp', 'A4', 3.0, .3, .25)
# ——— Nazaret outside (S3): the zither in a short slow phrase ———
a, b = shot['S3'], shot['S4']
n(a, 'contrabass', 'D2', b - a + .5, .18, 0, attack=.6, release=.6); n(a + .3, 'violas', 'A3', b - a, .08, .2, attack=1.4, release=.6)
for j, p in enumerate(['D4', 'F4', 'E4', 'C4', 'D4']): n(a + .4 + [0, .5, 1.0, 1.9, 2.4][j], QANUN, p, 1.6, .26, -.2)
# ——— the light comes in (S4): a rising harp, warm strings, one glass bell per layer that warms ———
for j, p in enumerate(['D3', 'A3', 'D4', 'E4', 'F4', 'A4', 'D5']): n(E_ - .2 + j * .09, 'harp', p, 2.2, .3, -.2 + j * .06)
for p, v, i, pan in [('D2', .2, 'contrabass', 0), ('A2', .15, 'cellos', -.2), ('F3', .13, 'violas', .1), ('A3', .11, 'violins', .2)]: n(E_, i, p, shot['S5'] - E_ + .3, v, pan, attack=.8, release=.4)
for j, p in enumerate(['D6', 'F6', 'A6', 'D7']): n(E_ + .1 + j * .14, 'celesta', p, 2.2, .22, .25 - .15 * j)
n(H['contigo'], 'harp', 'F5', 2.4, .24, .25)
# ——— «Ella se turbó» (S5): the music falls to the pedal alone, which stops before silence 1 ———
n(shot['S5'], 'contrabass', 'D2', S1a - shot['S5'] + .05, .2, 0, attack=.2, release=.05)
n(shot['S5'] + .2, 'cellos', 'A2', S1a - shot['S5'] - .1, .1, .1, attack=.6, release=.05)
# ——— «No temas» (S6): the first thing after the silence is one harp note, with the voice ———
n(S1b - .02, 'harp', 'D5', 3.0, .3, .2)
a, b = S1b + .3, shot['S8']
for p, v, i, pan in [('D2', .18, 'contrabass', 0), ('A2', .14, 'cellos', -.2), ('D4', .1, 'violas', .15)]: n(a, i, p, b - a + .3, v, pan, attack=1.4, release=.5)
# ——— a son, his name, his reign (S7): zither and harp together, a phrase that climbs; a glass bell per rafter ———
a = shot['S7'] + .2
for j, (p, q) in enumerate([('D4', 'A3'), ('E4', 'C4'), ('F4', 'D4'), ('G4', 'E4'), ('A4', 'F4'), ('C5', 'A4'), ('D5', 'A4')]):
    n(a + j * .55, QANUN, p, 1.4, .26, -.2); n(a + j * .55 + .27, 'harp', q, 1.6, .2, .2)
for j, p in enumerate(['A5', 'C6', 'D6', 'E6', 'F6', 'A6']): n(H['siempre'] + j * .18, 'celesta', p, 1.8, .15, -.25 + j * .1)
# ——— the question (S8): one long harp note ———
n(H['unica'] - .05, 'harp', 'A4', 3.4, .32, 0)
n(shot['S8'], 'contrabass', 'D2', shot['S10'] - shot['S8'] + .3, .17, 0, attack=.8, release=.6)
# ——— «vendrá sobre ti» (S9): high strings, very soft, not growing over the voice ———
a, b = shot['S9'], shot['S10'] + .4
for p, v, i, pan in [('A4', .09, 'violins', .2), ('D5', .08, 'violins', -.2), ('F4', .08, 'violas', 0)]: n(a + .2, i, p, b - a, v, pan, attack=1.6, release=.8)
# ——— Elisabet (S10): six zither notes on «su sexto mes»; the pedal rises half a tone; it grows into «nada imposible» and stops dead at silence 2 ———
six(H['sexto'] - .3, v=.32)
a = shot['S10']
n(a, 'contrabass', 'D2', H['l12b'] - a, .18, 0, attack=.6, release=.3)
a2 = H['l12b']
for p, v, i, pan in [('Eb2', .22, 'contrabass', 0), ('Bb2', .16, 'cellos', -.2), ('G3', .14, 'violas', .1), ('Bb3', .12, 'violins', .2)]: n(a2, i, p, H['l13'] - a2 + .1, v, pan, attack=.9, release=.1)
for p, v, i, pan in [('D2', .26, 'contrabass', 0), ('A2', .2, 'cellos', -.2), ('D4', .18, 'violas', .1), ('F4', .17, 'violins', .2), ('A4', .15, 'violins', .25)]: n(H['l13'], i, p, S2a - H['l13'] + .03, v, pan, attack=.6, release=.03)
for j, p in enumerate(['D4', 'F4', 'A4', 'D5', 'F5', 'A5']): n(H['imposible'] - .45 + j * .08, 'harp', p, 1.6, .3, -.2 + j * .08)
# ——— the climax (S11): after silence 2 the veil and the voice come first; on «hágase» three glass bells rising (the three lids) and the strings
# enter in D major, low, under the voice; a harp glissando ———
for i, p in enumerate(['D6', 'F#6', 'A6']): n(X + i * .4 + .05, 'celesta', p, 2.6, .3, -.3 + .3 * i)
for p, v, i, pan in [('D2', .36, 'contrabass', 0), ('D3', .34, 'cellos', -.3), ('A3', .32, 'violas', -.1), ('F#4', .32, 'violas', .1), ('A4', .3, 'violins', .2), ('D5', .3, 'violins', .3)]:
    n(X - .05, i, p, shot['S12'] - X + 1.4, v, pan, attack=.5, release=1.6)
for j, p in enumerate(['D3', 'F#3', 'A3', 'D4', 'F#4', 'A4', 'D5', 'F#5', 'A5', 'D6']): n(X + .2 + j * .05, 'harp', p, 2.6, .34, -.3 + j * .06)
n(X + 1.3, 'horn', 'A3', 2.6, .16, 0, attack=.8, release=1.4)
# ——— the end (S12): the zither repeats the opening phrase, now in D major, with the harp ———
a = shot['S12'] + .4
for p, v, i in [('D2', .15, 'contrabass'), ('A2', .14, 'cellos'), ('F#3', .12, 'violas'), ('D4', .1, 'violins')]: n(a, i, p, DUR - a, v, 0, attack=1.4, release=1.4)
six(H['l16'] - .1, SIX_MAJ, gap=.24, v=.28)
for j, p in enumerate(['A4', 'F#4', 'D4']): n(H['cta'] + .3 + j * .55, 'harp', p, 2.4, .26, .25)
n(H['cta'] + 1.4, 'celesta', 'D6', 2.4, .16, .2)

music = S.render(ev, dur=DUR + 1); music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]
music = S.room(music, size=.55, mix=.24); music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]
# the two silences: everything goes to zero (after the reverb, so no tail is left)
quiet = env_lin([(0, 1), (S1a - .1, 1), (S1a + .05, 0), (S1b - .04, 0), (S1b, 1), (S2a - .1, 1), (S2a + .05, 0), (S2b - .04, 0), (S2b, 1), (DUR + 1, 1)])
music *= quiet[:, None]

# ——— foley (synthesised) ———
fx = np.zeros((N, 2))
def paper(d=.6): return norm(bp(noise(d), 1400, 7000) * np.sin(np.pi * t_(d) / d) ** 1.5)
def cloth(d=.6): return norm(lp(bp(noise(d), 300, 3000), 2200) * np.sin(np.pi * t_(d) / d) ** 2)
def slide(d=.7): return norm(bp(noise(d), 200, 2200) * np.sin(np.pi * t_(d) / d) ** .8 * (1 + .25 * np.sin(2 * np.pi * 23 * t_(d))))   # a heavy card plank sliding
def shimmer(d=1.4, f0=1500, up=.35):
    x = t_(d); s = sum(np.sin(2 * np.pi * f0 * m * (1 + up * x / d) * x + m) / m for m in (1, 1.5, 2, 3)) * np.sin(np.pi * x / d) ** 2 * np.exp(-x / d); return norm(s)
def chime(f=2400, d=1.2): x = t_(d); return norm((np.sin(2 * np.pi * f * x) + .4 * np.sin(2 * np.pi * f * 2.76 * x)) * np.exp(-x / (d * .35)) * np.minimum(1, x / .003))
def soft_on(): d = .12; x = t_(d); return norm(bp(noise(d), 600, 3000) * np.exp(-x / .01) + .4 * np.sin(2 * np.pi * 180 * x) * np.exp(-x / .03))
def knock(v=1.): d = .14; x = t_(d); return norm(bp(noise(d), 200, 1600) * np.exp(-x / .015) + .7 * np.sin(2 * np.pi * 140 * x) * np.exp(-x / .04)) * v
def creak(d=.6): x = t_(d); return norm(bp(np.sign(np.sin(2 * np.pi * (60 + 20 * np.sin(x * 5)) * x)), 200, 1100) * np.sin(np.pi * x / d) ** 2)
def flick(d=.5): return norm(lp(bp(noise(d), 150, 900), 600) * np.sin(np.pi * t_(d) / d) ** 2)   # the flame in a draught
def coo(d=.9):   # a dove, far
    x = t_(d); f = 430 + 40 * np.sin(np.pi * x / d)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * (np.sin(np.pi * np.clip(x / (d * .45), 0, 1)) ** 2 + .7 * np.sin(np.pi * np.clip((x - d * .5) / (d * .5), 0, 1)) ** 2)
    return norm(lp(s, 1400))
def rooster(d=1.3):
    x = t_(d); f = np.interp(x, [0, .15, .5, 1.0, d], [600, 900, 820, 760, 500]); ph = 2 * np.pi * np.cumsum(f) / SR
    return norm(bp((np.sin(ph) + .4 * np.sin(2 * ph)) * np.sin(np.pi * x / d) ** .7, 400, 3000))
# night wind through the slit (S1–S3), low; it drops when the door opens; cold again at «se turbó»; hills wind through the door (S10)
wind = bp(noise(DUR + 1), 220, 1500)[:N] * (.6 + .4 * np.sin(2 * np.pi * tt / 4.4))
add(fx, wind * env_lin([(0, .5), (H['rendija'], .7), (shot['S3'], .9), (shot['S4'], .6), (E_, .5), (E_ + .6, .1), (H['turbo'], .1), (H['turbo'] + .6, .45), (S1a - .2, .3), (S1a, 0), (shot['S10'], 0), (shot['S10'] + .5, .45), (shot['S10b'], .1), (S2a - .3, 0), (DUR + 1, 0)]) * db(-34), 0, 1, .15)
leaves = bp(noise(DUR + 1), 1800, 6000)[:N] * (.5 + .5 * np.sin(2 * np.pi * tt / 2.3) ** 2)   # olive leaves on the hill (J-cut under «Yo estaba»)
add(fx, leaves * env_lin([(0, 0), (H['l03'] - .5, 0), (H['l03'] - .1, .6), (shot['S4'] - .2, .6), (shot['S4'] + .3, 0), (DUR + 1, 0)]) * db(-42), 0, 1, -.2)
add(fx, creak(.6), .6, db(-40), -.2)                                   # the house creaks in the dark
add(fx, paper(.6), H['titulo'] + .05, db(-37), 0)                     # the title strip grows
add(fx, shimmer(1.2, 2000), H['rendija'] - .2, db(-36), -.3)           # the slit lights
add(fx, flick(.5), H['alza'] - .1, db(-38), -.1)                      # the flame leans toward the slit
add(fx, cloth(.5), H['alza'], db(-40), .1)
# the light comes in: the plank slides, a soft switch and a shimmer, one glass tick per layer that warms
add(fx, slide(.75), E_ - .2, db(-30), -.3); add(fx, soft_on(), E_ + .05, db(-36), -.3); add(fx, shimmer(1.8, 1300), E_ + .05, db(-33), -.2)
for j in range(4): add(fx, chime(2600 * 2 ** (j / 5), .9), E_ + .1 + j * .14, db(-42), .2 - .1 * j)
add(fx, cloth(.7), H['turbo'], db(-35), 0)                             # the veil draws in
add(fx, flick(.4), S1b + .25, db(-40), -.2)                            # the wick comes back up
for j in range(6): add(fx, chime(2200 * 2 ** (j / 6), .8), H['siempre'] + j * .18, db(-45), -.25 + j * .1)
add(fx, cloth(.6), H['unica'] - .1, db(-38), 0)                       # she lifts her head
add(fx, shimmer(2.6, 1100, .1), H['viene'] + .1, db(-34), 0)          # the lines of light come down slowly
add(fx, shimmer(1.4, 1600), H['imposible'] - .3, db(-35), -.2)         # the column at its height
add(fx, cloth(.8), S2b - .03, db(-33), 0)                              # after silence 2: the veil as she bows, with the voice
for i in range(3): add(fx, paper(.7), X + i * .4, db(-30), -.3 + .3 * i); add(fx, knock(.5), X + i * .4 + .02, db(-38), -.3 + .3 * i)
for i in range(3): add(fx, chime(1800 * 2 ** (i / 3), 1.6), X + i * .4 + .06, db(-36), -.3 + .3 * i)
add(fx, shimmer(3.4, 900), X + .5, db(-30), 0)                         # the long shimmer runs over the cut (L-cut)
# morning: doves and a far rooster come in before «Y el ángel se fue» (J-cut); a falling shimmer as the column goes out; three soft knocks as the lids come down
add(fx, coo(.9), shot['S12'] - .4, db(-40), .4); add(fx, coo(.8), H['l16'] + .3, db(-41), -.3); add(fx, rooster(1.3), H['sefue'] + 1.2, db(-46), .5)
add(fx, shimmer(1.6, 1800, -.3), H['sefue'] + .1, db(-35), -.3)
for i in range(3): add(fx, knock(.6), H['sefue'] + .3 + (2 - i) * .3 + .5, db(-38), .2 - .2 * i)
add(fx, lp(bp(brown(DUR + 1), 150, 900), 700)[:N] * env_lin([(0, 0), (shot['S12'] - .3, 0), (shot['S12'] + .3, .4), (DUR + 1, .35)]), 0, db(-42), -.1)
add(fx, paper(.3), H['cta'] + .1, db(-42), .2)                         # Clawd turns his head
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
music *= db(-25) / rms(music[np.abs(music).sum(1) > 1e-5])
speak = uniform_filter1d(maximum_filter1d(act.astype(float), int(.25 * SR)), int(.25 * SR))
mid = np.stack([bp(music[:, c], 300, 4000) for c in (0, 1)], 1)
music = music * db(-6 * speak)[:, None] - mid * (1 - db(-3)) * speak[:, None]
# the score grows from the light's entrance to the climax («hágase») and settles at the end
music *= db(env_lin([(0, -3), (E_, -2), (S1a, -3), (S1b, -2), (shot['S7'], -1), (shot['S10'], 0), (S2a, 1.5), (S2b, 1), (X - .1, 1.5), (X + .4, 4.5), (shot['S12'], 3), (shot['S12'] + 1.5, 0), (DUR + 1, 0)]))[:, None]
mix = music + fx * db(-1) + vo[:, None]
mix = np.stack([limit(mix[:, c], .89) for c in (0, 1)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix[:int(DUR * SR)].astype(np.float32), SR)
def seg_db(a, b): x = mix[int(a * SR):int(b * SR)]; return 20 * np.log10(rms(x))
print('mix done', DUR, 'instruments', sorted({e['inst'] for e in ev}))
print(f'silence 1 {S1a + .15:.2f}-{S1b - .1:.2f}: {seg_db(S1a + .15, S1b - .1):.1f} dB   silence 2 {S2a + .15:.2f}-{S2b - .1:.2f}: {seg_db(S2a + .15, S2b - .1):.1f} dB')
print(f'act1 {seg_db(2, 10):.1f} dB   middle {seg_db(shot["S7"], shot["S10"]):.1f} dB   climax {seg_db(X, X + 1.8):.1f} dB   whole {seg_db(0, DUR):.1f} dB')
print('credits:'); print(S.credits(sorted({e['inst'] for e in ev})))
