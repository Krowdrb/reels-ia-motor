"""La visita en Mamre (Génesis 18:1–15): original score + foley + narration from timeline.json -> out/mix.wav. Run with the library's .venv python.
G Phrygian (desert colour) until silence 2; on «¿Hay para Dios…?» it opens into G major. ~72 bpm as a grid, no drums.
A contrabass pedal on G from 0 s and a 4-note flute motif (ney colour); on «corrió» the harp starts in eighths (the run), violas pulse, a soft
timpani step in the oaks. The bow: a long cello chord, the flute is silent. Bread and calf: the harp faster, violin pizzicato.
Under the oak: celesta (glockenspiel samples) and slow harp. TWO REAL SILENCES (music, foley and voice all off; room tone only):
after «los vio comer» (silence 1) and after «¿Por qué se ha reído Sara?» (silence 2). The score grows to the climax at l13:
timpani D3 + G2, harp arpeggio in G major, violins and celesta crescendo, horn on «difícil». After it the strings do not go down
(the light does not go out). The end: harp alone and the flute motif of the start, now in major. The voice stays clean."""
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
S.seed(18); rng = np.random.default_rng(18)
def db(x): return 10 ** (x / 20)
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
def env_lin(pts): xs, ys = zip(*pts); return np.interp(tt, xs, ys)
shot = {a: b for a, b, _ in TL['SHOTS']}
S1a, S1b = H['silencio1'], H['l08']        # silence 1: after «los vio comer», until «Preguntaron…»
S2a, S2b = H['silencio2'], H['l13']        # silence 2: after «¿Por qué se ha reído Sara?», until «¿Hay para Dios…?»
Q = H['enciende']                          # «Dios»: the tent lights
B = .83                                    # one beat at ~72 bpm
ev = []
def n(t, inst, p, d, v, pan=0., **k): ev.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **k))
MOTIF = ['D5', 'Eb5', 'D5', 'C5']; MOTIF_MAJ = ['D5', 'E5', 'D5', 'B4']

# ——— the hook (S1): bass pedal on G, the flute motif; on «corrió» the harp in eighths ———
n(.02, 'contrabass', 'G1', shot['S3'] + .3, .22, 0, attack=.5, release=.4)
for j, p in enumerate(MOTIF): n(.35 + j * .38, 'flute', p, .5 if j < 3 else 1.1, .2, .2, attack=.06, release=.3)
run_pat = ['G3', 'D4', 'Ab3', 'D4', 'Bb3', 'D4', 'C4', 'D4']
t0 = H['corre'] - .05
for j in range(int((shot['S3'] - t0) / (B / 2))): n(t0 + j * B / 2, 'harp', run_pat[j % 8], 1.0, .24, -.2 + .05 * (j % 4))
# ——— the oaks (S2): violas pulse, a soft timpani step ———
for j in range(int((shot['S3'] - shot['S2']) / B)): n(shot['S2'] + j * B, 'violas', 'D3' if j % 2 else 'G3', B * .6, .1, .15, attack=.03, release=.1)
n(shot['S2'] + .1, 'timpani', 'G2', 1.2, .18, 0)
# ——— the bow (S3): one long cello chord, the flute silent ———
for p, v, pan in [('G2', .14, -.2), ('D3', .12, .1), ('Bb3', .1, .25)]: n(shot['S3'] + .05, 'cellos', p, shot['S4'] - shot['S3'] + .2, v, pan, attack=.7, release=.4)
n(shot['S3'] + .05, 'contrabass', 'G1', shot['S4'] - shot['S3'], .16, 0, attack=.6, release=.3)
n(H['agua'], 'harp', 'D5', 2.0, .18, .3)
# ——— bread and calf (S4): harp faster, violin pizzicato (the film accelerates) ———
t0 = shot['S4']
for j in range(int((shot['S5'] - t0) / (B / 3))): n(t0 + j * B / 3, 'harp', run_pat[(j * 3) % 8], .8, .22, .2 - .05 * (j % 4))
for j in range(int((shot['S5'] - t0) / B)): n(t0 + j * B, 'violins_pizz', ['G4', 'D5', 'Bb4', 'C5'][j % 4], .4, .2, -.25)
n(t0, 'contrabass', 'G1', shot['S5'] - t0, .16, 0, attack=.2, release=.2)
# ——— under the oak (S5): celesta and slow harp; a short flute phrase on «comer»; everything stops dead at silence 1 ———
for j, p in enumerate(['G5', 'D6', 'Bb5', 'C6']): n(shot['S5'] + .1 + j * B, 'celesta', p, 1.6, .16, .2 - .1 * j)
for j, p in enumerate(['G3', 'D4', 'Bb3']): n(shot['S5'] + .2 + j * B * 1.2, 'harp', p, 2.0, .2, -.15)
for j, p in enumerate(MOTIF[:3]): n(H['comer'] - .1 + j * .3, 'flute', p, .45 if j < 2 else .6, .16, .2, attack=.05, release=.08)
n(shot['S5'], 'violas', 'D3', S1a - shot['S5'] - .02, .08, -.1, attack=.8, release=.03)
# ——— question and promise (S6–S7): long violas on G; one horn note on «hijo»; a shimmer of celesta ———
a = S1b
for p, v, i, pan in [('G1', .16, 'contrabass', 0), ('G3', .1, 'violas', -.15), ('D4', .09, 'violas', .15)]: n(a + .05, i, p, shot['S8'] - a + .3, v, pan, attack=.9, release=.5)
n(H['hijo'] - .1, 'horn', 'D4', 1.8, .16, 0, attack=.3, release=.6)
for j, p in enumerate(['D6', 'G6', 'Bb6']): n(H['hijo'] - .4 + j * .12, 'celesta', p, 1.8, .12, -.2 + .2 * j)
# ——— behind the door (S8): harp alone, loose notes; a cello drone ———
n(shot['S8'], 'cellos', 'G2', S2a - shot['S8'] - .02, .1, 0, attack=.8, release=.03)
for j, (dt, p) in enumerate([(.2, 'Bb3'), (1.4, 'D4'), (2.3, 'Ab3'), (3.4, 'G3')]): n(shot['S8'] + dt, 'harp', p, 2.0, .18, .15 - .1 * j)
# ——— «¿Por qué…?» (S9): a viola line, cut dead on «reído» (silence 2) ———
for j, p in enumerate(['D4', 'Eb4', 'D4']): n(shot['S9'] + .2 + j * .55, 'violas', p, .55, .1, .1, attack=.1, release=.03)
# ——— the climax (S10): timpani, harp arpeggio in G major, violins and celesta growing, horn on «difícil» ———
n(Q - .05, 'timpani', 'D3', 2.5, .42, 0); n(Q + .02, 'timpani', 'G2', 2.5, .3, 0)
for j, p in enumerate(['G2', 'B2', 'D3', 'G3', 'B3', 'D4', 'G4', 'B4', 'D5', 'G5']): n(Q + j * .06, 'harp', p, 2.8, .32, -.3 + j * .06)
end_str = DUR - .2
for p, v, i, pan in [('G1', .32, 'contrabass', 0), ('G2', .3, 'cellos', -.3), ('D3', .28, 'violas', -.1), ('B3', .27, 'violas', .1), ('D4', .26, 'violins', .2), ('G4', .26, 'violins', .3)]:
    n(Q, i, p, end_str - Q, v, pan, attack=.9, release=1.2)
for j, p in enumerate(['G5', 'B5', 'D6', 'G6']): n(Q + .1 + j * .35, 'celesta', p, 2.4, .22 + .03 * j, -.3 + .2 * j)
n(H['l13'] + 1.6, 'horn', 'D4', 2.4, .24, 0, attack=.4, release=1.0)
n(H['l13'] + 1.6, 'horn', 'G3', 2.4, .18, 0, attack=.4, release=1.0)
# ——— «No me reí» (S11): strings stay (above); a harp note on each line ———
n(H['l14'] + .05, 'harp', 'B4', 2.0, .2, .2); n(H['l15'] + .05, 'harp', 'D5', 2.0, .2, -.2)
# ——— the end (S12): harp alone and the flute motif of the start, now in major ———
for j, p in enumerate(MOTIF_MAJ): n(H['promesa'] + .3 + j * .38, 'flute', p, .55 if j < 3 else 1.6, .2, .2, attack=.05, release=.4)
for j, p in enumerate(['G3', 'B3', 'D4', 'G4', 'B4']): n(H['cta'] + .1 + j * .45, 'harp', p, 2.4, .22, .25 - .1 * j)
n(H['escribe'], 'celesta', 'G6', 2.0, .14, .2)

music = S.render(ev, dur=DUR + 1); music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]
music = S.room(music, size=.6, mix=.24); music = np.pad(music, ((0, max(0, N - len(music))), (0, 0)))[:N]
quiet = env_lin([(0, 1), (S1a - .05, 1), (S1a + .06, 0), (S1b - .04, 0), (S1b, 1), (S2a - .05, 1), (S2a + .06, 0), (S2b - .04, 0), (S2b, 1), (DUR + 1, 1)])
music *= quiet[:, None]

# ——— foley (synthesised) ———
fx = np.zeros((N, 2))
def paper(d=.6): return norm(bp(noise(d), 1400, 7000) * np.sin(np.pi * t_(d) / d) ** 1.5)
def cloth(d=.6): return norm(lp(bp(noise(d), 300, 3000), 2200) * np.sin(np.pi * t_(d) / d) ** 2)
def shimmer(d=1.4, f0=1500, up=.35):
    x = t_(d); s = sum(np.sin(2 * np.pi * f0 * m * (1 + up * x / d) * x + m) / m for m in (1, 1.5, 2, 3)) * np.sin(np.pi * x / d) ** 2 * np.exp(-x / d); return norm(s)
def step(lo=120, hi=1400): d = .14; x = t_(d); return norm(bp(noise(d), lo, hi) * np.exp(-x / .025))
def thud(): d = .2; x = t_(d); return norm(lp(noise(d), 300) * np.exp(-x / .04))
def water(d=1.2):
    x = t_(d); s = np.zeros_like(x)
    for _ in range(int(d * 40)): c = rng.uniform(0, d * .9); f = rng.uniform(900, 3000); s += np.where(x > c, np.sin(2 * np.pi * f * (1 + 2 * (x - c)) * (x - c)) * np.exp(-(x - c) / .01), 0)
    return norm(hp(s + .3 * bp(noise(d), 1500, 6000), 400) * np.sin(np.pi * x / d) ** .5)
def moo(d=.9): x = t_(d); f = 110 + 20 * np.sin(np.pi * x / d); return norm(lp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * x / d) ** 2, 600))
def bird(f=3200, d=.25): x = t_(d); return norm(np.sin(2 * np.pi * (f + 900 * np.sin(2 * np.pi * 14 * x)) * x) * np.sin(np.pi * x / d) ** 2)
def wood(): d = .12; x = t_(d); return norm(bp(noise(d), 400, 2500) * np.exp(-x / .02) + .5 * np.sin(2 * np.pi * 420 * x) * np.exp(-x / .03))
# heat: thin cicadas + air that trembles (muffled inside the tent; off at the silences)
cic = bp(noise(DUR + 1), 4500, 7500)[:N] * (.55 + .45 * np.abs(np.sin(2 * np.pi * tt * 11)) ** 3)
heat = bp(noise(DUR + 1), 200, 1200)[:N] * (.6 + .4 * np.sin(2 * np.pi * tt / 3.1))
inside = env_lin([(0, .25), (shot['S2'] - .2, .25), (shot['S2'], 1), (shot['S8'] - .1, 1), (shot['S8'], .2), (shot['S9'], .2), (shot['S9'] + .2, 1), (DUR + 1, 1)])
amb_env = env_lin([(0, .8), (shot['S5'], .8), (shot['S5'] + .4, .45), (S2a, .45), (Q, 0), (Q + .8, .25), (shot['S12'] - .6, .2), (shot['S12'], 0), (DUR + 1, 0)])
add(fx, cic * amb_env * inside * db(-42), 0, 1, .2); add(fx, heat * amb_env * db(-40), 0, 1, -.1)
# the title paper, the door cloth, the staff, sandal steps (Abraham long, Clawd short and twice as fast)
add(fx, paper(.6), H['titulo'] + .05, db(-38), 0); add(fx, cloth(.5), .1, db(-40), -.1)
add(fx, thud(), H['levanta'] + .1, db(-36), 0)
for j in range(int((shot['S3'] - H['corre']) / .32)): add(fx, step(), H['corre'] + j * .32, db(-38), .1 * (-1) ** j)
for j in range(int((shot['S3'] - H['corre'] - .3) / .17)): add(fx, step(300, 2400), H['corre'] + .3 + j * .17, db(-44), -.2)
# the bow: knees on the ground; water into the basin
add(fx, thud(), shot['S3'] + .1, db(-34), 0); add(fx, water(1.3), H['agua'] - .35, db(-34), .2)
# bread and calf: two dull kneading blows, a distant low moo, the fence when Clawd hangs
add(fx, thud(), H['sara1'], db(-38), -.3); add(fx, thud(), H['sara1'] + .45, db(-38), -.3)
add(fx, moo(), H['becerro'] - .3, db(-40), .4); add(fx, wood(), H['becerro'] + .15, db(-38), .2)
for j in range(int((H['becerro'] - shot['S4']) / .32)): add(fx, step(), shot['S4'] + .1 + j * .32, db(-40), .1)
# under the oak: leaves on «comer», the cloth spread, a clay bowl
leaves = hp(bp(noise(DUR + 1), 1200, 6000)[:N], 900) * (.5 + .5 * np.sin(2 * np.pi * tt * .9))
add(fx, leaves * env_lin([(0, 0), (shot['S5'], 0), (H['comer'] - .3, .9), (S1a - .2, .6), (S1a, 0), (DUR + 1, 0)]) * db(-40), 0, 1, -.2)
add(fx, cloth(.7), shot['S5'] + .2, db(-40), .1); add(fx, wood(), shot['S5'] + .9, db(-44), .2)
# the promise: a soft shimmer as the three lights grow together
add(fx, shimmer(1.8, 1300), H['hijo'] - .6, db(-36), .2)
# behind the door: cloth that moves; one short breath of Sara on «se rió» (no laughter)
add(fx, cloth(.8), shot['S8'] + .3, db(-40), -.2)
br = norm(bp(noise(.35), 400, 2500) * np.sin(np.pi * t_(.35) / .35) ** 3); add(fx, br, H['rio'], db(-40), -.2)
# the climax: one paper crackle per cloth that lights (4, staggered), a long shimmer
for j in range(4): add(fx, paper(.5), Q - .1 + j * .35, db(-34), -.3 + .2 * j)
add(fx, shimmer(3.4, 900), Q, db(-30), 0)
add(fx, cloth(.6), H['l14'] - .1, db(-38), 0); add(fx, step(), H['l14'] + .3, db(-42), 0)
# evening: wind and birds come in under the end of S11 (J-cut); Clawd's little step when he turns
eve = lp(bp(noise(DUR + 1), 200, 1200), 900)[:N]
add(fx, eve * env_lin([(0, 0), (shot['S12'] - .6, 0), (shot['S12'], .5), (DUR + 1, .4)]) * db(-40), 0, 1, -.1)
for tb, f in [(shot['S12'] - .3, 3400), (shot['S12'] + 1.4, 2900), (H['cta'] + .9, 3600), (H['escribe'] - .3, 3100)]: add(fx, bird(f), tb, db(-42), .4)
add(fx, step(300, 2400), H['cta'] + .05, db(-42), -.1)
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
# the score grows to the climax: low at the start, up for the runs, down under the oak and in the tent, up on «Dios», stays
music *= db(env_lin([(0, -3), (shot['S2'], -1), (shot['S5'], -3), (S1b, -2), (shot['S8'], -3), (S2a, -2), (Q - .1, 1), (Q + .6, 4.5), (shot['S11'], 3), (shot['S12'], 2), (shot['S12'] + 1.5, 0), (DUR + 1, 0)]))[:, None]
mix = music + fx * db(-1) + vo[:, None]
mix = np.stack([limit(mix[:, c], .89) for c in (0, 1)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix[:int(DUR * SR)].astype(np.float32), SR)
def seg_db(a, b): x = mix[int(a * SR):int(b * SR)]; return 20 * np.log10(rms(x))
print('mix done', DUR, 'instruments', sorted({e['inst'] for e in ev}))
print(f'silence 1 {S1a + .12:.2f}-{S1b - .06:.2f}: {seg_db(S1a + .12, S1b - .06):.1f} dB   silence 2 {S2a + .12:.2f}-{S2b - .06:.2f}: {seg_db(S2a + .12, S2b - .06):.1f} dB')
print(f'act1 {seg_db(1, 11):.1f} dB   middle {seg_db(S1b, S2a):.1f} dB   climax {seg_db(Q, Q + 1.8):.1f} dB   whole {seg_db(0, DUR):.1f} dB')
print('credits:'); print(S.credits(sorted({e['inst'] for e in ev})))
