"""Getsemaní: tres veces (Mateo 26:36–46): original score + foley + narration from timeline.json -> out/mix.wav. Run with the library's .venv python.
E phrygian in the night (E F G A B C D), opening into E major on «Levantaos». Tempo free, no drums except one frame-drum stroke on «vamos».
Only the installed CC0 libraries (VS Chamber Orchestra CE and VCSL): a LOW CLARINET is the voice of the prayer; a plucked STRUMSTICK (folk
dulcimer, VCSL) plays the lute part the treatment gives to the nylon guitar; violas, cellos and contrabass hold a very low pedal; the BOWED
VIBRAPHONE stands in for the glass harp (the treatment's fallback) and is only the light; the harp joins the light in the climax.
The number motif («las mismas palabras»): the clarinet plays the same three notes E–F–E (long–short–long) under «pase de mí esta copa», under
«hágase tu voluntad» and under «por tercera vez», identical each time; a fourth time in E major (E–F#–E) by violas and glass in the climax; one
last time on the clarinet in E major at the end. ONE low pluck under «una hora». Three plucks as the three heads fall on «dormidos».
Two real silences of music AND foley (room tone only): after «la carne es débil» and after «con las mismas palabras». The voice stays clean.
The score grows from the first prayer to the climax and settles at the end. The mix is set to about −14 LUFS (mux.sh does the final two-pass)."""
import sys, os, json, subprocess, re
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
S.seed(26); rng = np.random.default_rng(26)
def db(x): return 10 ** (x / 20)
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
def env_lin(pts): xs, ys = zip(*pts); return np.interp(tt, xs, ys)
shot = {a: b for a, b, _ in TL['SHOTS']}
S1a, S1b = H['silencio1'], H['l11']          # silence 1: after «la carne es débil», until «Otra vez oró»
S2a, S2b = H['silencio2'], H['l14']          # silence 2: after «las mismas palabras», until «Levantaos»
V = H['vamos']
ev = []
def n(t, inst, p, d, v, pan=0., **k): ev.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **k))
LUTE = 'strumstick'
def prayer(t0, notes=('E4', 'F4', 'E4'), inst='clarinet', v=.36, pan=-.1):   # the same three notes, same tempo, every time
    for (p, a, d) in zip(notes, (0, 1.05, 1.5), (1.15, .5, 1.6)): n(t0 + a, inst, p, d, v, pan, attack=.12, release=.5)
def pedal(a, b, v=.16, notes=(('E2', 'cellos'), ('E2', 'contrabass')), rel=.5):
    for j, (p, i) in enumerate(notes): n(a, i, p, max(.3, b - a), v * (1 - .2 * j), .1 - .2 * j, attack=1.0, release=rel)

# ——— the hook (S1): low pedal from 0; three plucks, one per head that falls on «dormidos» ———
pedal(.02, shot['S3'] + .3)
for i, p in enumerate(['B3', 'A3', 'E3']): n(H['dormidos'] + i * .25 + .05, LUTE, p, 1.8, .34, .25 - .1 * i)
# ——— the three (S2): a short slow phrase on the lute ———
a = shot['S2'] + .3
for j, (p, d) in enumerate([('E4', 0), ('F4', .55), ('G4', 1.0), ('E4', 1.8), ('D4', 2.5)]): n(a + d, LUTE, p, 1.6, .26, -.15)
# ——— «Velad conmigo» (S3): the pedal steps down a half tone in passing ———
pedal(shot['S3'], H['pidio'] + .2, .15, (('D#2', 'cellos'), ('E2', 'contrabass')), rel=.3)
pedal(H['pidio'] + .1, shot['S5'] + .4, .15)
# ——— the first prayer (S4): the clarinet phrase under «pase de mí esta copa»; muted violas ———
prayer(H['l06'] - .25)
n(H['l05'] + .4, 'violas', 'B3', shot['S5'] - H['l05'], .08, .2, attack=1.6, release=.8)
n(H['l07'], 'violas', 'G3', shot['S5'] - H['l07'] + .2, .07, -.2, attack=1.4, release=.8)
# ——— «Volvió» (S5): one low pluck under «una hora»; the pedal alone through S6, stopping before silence 1 ———
pedal(shot['S5'], S1a - .1, .15, rel=.1)
n(H['hora'] - .05, LUTE, 'E3', 2.4, .4, 0)
# ——— «hágase» (S7): the first thing after silence 1 is the clarinet phrase, with the voice; warm violas ———
prayer(S1b + .02)
n(S1b + .4, 'violas', 'G#3', shot['S8'] - S1b + .3, .08, .2, attack=1.4, release=.6)
pedal(S1b + .2, S2a - .1, .14, rel=.1)
# ——— «por tercera vez» (S8): a slow lute pulse while he goes and comes back; the clarinet phrase a third time, identical ———
for j in range(4): n(shot['S8'] + .2 + j * .55, LUTE, ['E3', 'B3', 'E3', 'B3'][j], 1.4, .24, .2)
prayer(H['tercera'] - .1)
n(H['tercera'], 'violas', 'B3', S2a - H['tercera'], .09, -.2, attack=1.2, release=.08)
# ——— the climax (S9): after silence 2 the mantle and the voice come first; on «vamos» one frame-drum stroke and the phrase in E MAJOR by violas
# and glass (bowed vibraphone), low, under the voice; four rising glass notes, one per layer that lights; a harp sweep ———
n(V - .02, 'frame_drum', 'large', 2.5, .7, 0)
for p, v, i, pan in [('E2', .3, 'contrabass', 0), ('E3', .28, 'cellos', -.25), ('B3', .26, 'violas', -.1), ('G#4', .24, 'violas', .15)]:
    n(V, i, p, shot['S11'] - V + 1.5, v, pan, attack=.5, release=1.6)
prayer(V + .15, ('E5', 'F#5', 'E5'), 'vibraphone_bowed', .42, .2)
prayer(V + .15, ('E4', 'F#4', 'E4'), 'violas', .22, -.2)
for j, p in enumerate(['B4', 'E5', 'G#5', 'B5']): n(V + j * .35, 'vibraphone_bowed', p, 2.4, .3, -.3 + .2 * j)
for j, p in enumerate(['E3', 'B3', 'E4', 'G#4', 'B4', 'E5', 'G#5', 'B5']): n(V + .1 + j * .06, 'harp', p, 2.6, .3, -.3 + j * .08)
# ——— the lesson (S10): violas and glass hold E major; the lute repeats its opening phrase, now in major ———
a = shot['S10'] + .3
for j, (p, d) in enumerate([('E4', 0), ('F#4', .55), ('G#4', 1.0), ('E4', 1.8), ('B3', 2.5)]): n(a + d, LUTE, p, 1.6, .26, -.15)
n(shot['S10'], 'vibraphone_bowed', 'B4', 3.4, .16, .25, attack=.8, release=1.2)
# ——— the end (S11): the clarinet says the phrase one last time, in E major, and stays ———
for p, v, i in [('E2', .15, 'contrabass'), ('B2', .13, 'cellos'), ('G#3', .1, 'violas')]: n(shot['S11'], i, p, DUR - shot['S11'] + .5, v, 0, attack=1.2, release=1.4)
prayer(H['cta'] + .2, ('E4', 'F#4', 'E4'), 'clarinet', .3)
n(H['cta'] + 1.9, 'harp', 'E5', 2.4, .2, .25)

music = S.render(ev, dur=DUR + 1); music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]
music = S.room(music, size=.55, mix=.22); music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]
# the two silences: everything goes to zero (after the reverb, so no tail is left)
quiet = env_lin([(0, 1), (S1a - .05, 1), (S1a + .12, 0), (S1b - .04, 0), (S1b, 1), (S2a - .05, 1), (S2a + .12, 0), (S2b - .04, 0), (S2b, 1), (DUR + 1, 1)])
music *= quiet[:, None]

# ——— foley (synthesised) ———
fx = np.zeros((N, 2))
def paper(d=.6): return norm(bp(noise(d), 1400, 7000) * np.sin(np.pi * t_(d) / d) ** 1.5)
def cloth(d=.6): return norm(lp(bp(noise(d), 300, 3000), 2200) * np.sin(np.pi * t_(d) / d) ** 2)
def step(): d = .16; x = t_(d); return norm(bp(noise(d), 120, 1800) * np.exp(-x / .03) + .3 * bp(noise(d), 1500, 5000) * np.exp(-x / .01))
def knees(): d = .35; x = t_(d); return norm(lp(bp(noise(d), 80, 900), 600) * np.exp(-x / .08))
def shimmer(d=1.4, f0=1500, up=.35):
    x = t_(d); s = sum(np.sin(2 * np.pi * f0 * m * (1 + up * x / d) * x + m) / m for m in (1, 1.5, 2, 3)) * np.sin(np.pi * x / d) ** 2 * np.exp(-x / d); return norm(s)
def tick(): d = .06; x = t_(d); return norm(bp(noise(d), 2000, 8000) * np.exp(-x / .006))
def flick(d=.5): return norm(lp(bp(noise(d), 150, 900), 600) * np.sin(np.pi * t_(d) / d) ** 2)
def crickets(d, seed=1):
    r = np.random.default_rng(seed); x = np.arange(int(d * SR)) / SR; out = np.zeros(len(x))
    for k in range(3):
        f = 4200 + 500 * k; per = .7 + .25 * k; ph = r.random() * per
        out += np.sin(2 * np.pi * f * x) * (((x + ph) % per) < .18) * (np.sin(2 * np.pi * 32 * x) > 0) * (.6 + .4 * r.random())
    return lp(out, 7000)
def breath(d):   # slow sleeping breath, very low
    x = np.arange(int(d * SR)) / SR; b = lp(bp(noise(d), 200, 1200), 800)[:len(x)] * (np.sin(2 * np.pi * x / 3.6) ** 2); return b / (np.abs(b).max() + 1e-9)
cr = crickets(DUR + 1)[:N]; cr /= np.abs(cr).max()
add(fx, cr * env_lin([(0, .8), (shot['S4'], .8), (shot['S4'] + .6, .4), (shot['S5'] - .4, .4), (H['l08'] - .3, .8), (shot['S6'], .5), (S1a, .5), (S1a + .1, 0), (S1b, 0), (S1b + .4, .35),
                       (S2a, .35), (S2a + .1, 0), (S2b, 0), (shot['S11'], 0), (shot['S11'] + .8, .5), (DUR + 1, .5)]) * db(-40), 0, 1, .2)
leaves = bp(noise(DUR + 1), 900, 5000)[:N]; leaves = leaves / (np.abs(leaves).max() + 1e-9) * (.5 + .5 * np.sin(2 * np.pi * tt / 3.1) ** 2)
add(fx, leaves * env_lin([(0, .5), (shot['S3'], .5), (H['pidio'], .8), (shot['S4'], .4), (S1a, .3), (S1a + .1, 0), (S1b, 0), (shot['S8'], .3), (shot['S8'] + 1, .7), (S2a, .5), (S2a + .1, 0),
                          (S2b, 0), (V + 1.5, 0), (shot['S10'], .5), (DUR + 1, .4)]) * db(-36), 0, 1, -.2)
add(fx, paper(.6), H['titulo'] + .05, db(-36), .2)                                   # the title strip grows
for i in range(3): add(fx, cloth(.4), H['dormidos'] + i * .25, db(-40), -.2 + .1 * i)  # the three heads fall
for i, tn in enumerate([H['l03'] + 1.72, H['l03'] + 2.12, H['l03'] + 2.62]): add(fx, tick(), tn, db(-46), -.2 + .15 * i)
for j in range(5): add(fx, step(), H['pidio'] + .15 + j * .38, db(-34 - 2 * j), -.3)  # steps going away, over the cut (L-cut)
add(fx, knees(), H['cae'] - .2, db(-36), -.3); add(fx, cloth(.8), H['cae'], db(-37), -.3)
add(fx, shimmer(2.4, 1200, .1), H['l06'], db(-44), -.3)
for j in range(4): add(fx, step(), shot['S5'] - .3 + j * .4, db(-40 + 2 * j), -.3)    # steps arriving (J-cut)
add(fx, flick(.5), H['hora'], db(-40), 0)                                             # the wick goes down
add(fx, breath(S1a - shot['S6']), shot['S6'], db(-48), .1)                            # sleeping breath, very low
add(fx, flick(.6), H['debil'] - .1, db(-38), .1)                                      # the flame shrinks to an ember
add(fx, knees(), S1b + .1, db(-38), -.3); add(fx, shimmer(1.6, 1400, .15), H['hagase'], db(-40), -.3)
for j in range(6): add(fx, step(), shot['S8'] + .4 + j * .3 + (.6 if j > 2 else 0), db(-44), -.2 + .1 * j)
add(fx, knees(), H['tercera'] + .7, db(-40), -.3)
add(fx, cloth(.9), S2b - .02, db(-33), -.2)                                           # after silence 2: the mantle as he rises, with the voice
for j in range(4): add(fx, shimmer(1.2, 1500 * 2 ** (j / 5)), V + j * .35, db(-36), -.3 + .2 * j); add(fx, tick(), V + j * .35, db(-42), -.3 + .2 * j)
add(fx, shimmer(3.2, 950), V + 1.2, db(-35), 0)                                       # the long shimmer runs over the cut (L-cut)
add(fx, cloth(.7), V + .4, db(-40), .2)                                               # the three lift their heads
add(fx, paper(.3), H['cta'] + .3, db(-42), .3)                                        # Clawd turns his head
fx *= quiet[:, None]
tone = lp(brown(DUR + 1), 260)[:N]; tone *= db(-66) / rms(tone)                      # room tone only: the silences stay real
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
music *= db(-24) / rms(music[np.abs(music).sum(1) > 1e-5])
speak = uniform_filter1d(maximum_filter1d(act.astype(float), int(.25 * SR)), int(.25 * SR))
mid = np.stack([bp(music[:, c], 300, 4000) for c in (0, 1)], 1)
music = music * db(-5.5 * speak)[:, None] - mid * (1 - db(-3)) * speak[:, None]
# the score grows from the first prayer to the climax and settles at the end
music *= db(env_lin([(0, -3), (shot['S4'], -2.5), (S1a, -1.5), (S1b, -1), (shot['S8'], 0), (S2a, .5), (V - .1, 1), (V + .4, 4), (shot['S10'] + 1, 2.5), (shot['S11'] + 1, 0), (DUR + 1, -.5)]))[:, None]
mix = music + fx * db(-1) + vo[:, None]

# ——— master to about −14 LUFS (measured with ffmpeg's ebur128), then a soft ceiling at −1.5 dBFS ———
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
out = os.path.join(HERE, 'out', 'mix.wav')
def lufs(x):
    sf.write(out, x[:int(DUR * SR)].astype(np.float32), SR)
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', out, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1])
for _ in range(2):
    mix *= db(-14 - lufs(mix))
    mix = np.stack([limit(mix[:, c], db(-1.5)) for c in (0, 1)], 1)
I_ = lufs(mix)
def seg_db(a, b): x = mix[int(a * SR):int(b * SR)]; return 20 * np.log10(rms(x))
print('mix done', DUR, 'LUFS', I_, 'instruments', sorted({e['inst'] for e in ev}))
print(f'silence 1 {S1a + .15:.2f}-{S1b - .1:.2f}: {seg_db(S1a + .15, S1b - .1):.1f} dB   silence 2 {S2a + .15:.2f}-{S2b - .1:.2f}: {seg_db(S2a + .15, S2b - .1):.1f} dB')
print(f'hook {seg_db(0, 5):.1f} dB   prayer {seg_db(shot["S4"], shot["S5"]):.1f} dB   climax {seg_db(V, V + 1.8):.1f} dB   whole {seg_db(0, DUR):.1f} dB')
print('credits:'); print(S.credits(sorted({e['inst'] for e in ev})))
