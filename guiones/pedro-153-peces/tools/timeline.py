"""The one timeline: voice durations + pauses -> line starts, hits, shots, subtitle cues. Writes timeline.json and subtitulos.srt (La red que no se rompió, Juan 21:1–14)."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); F = os.path.dirname(HERE)
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pause after, subtitle with *keywords*). 108 words in 20 lines; no line starts with J.
# Real silences (TREATMENT.md §2 and §7): after l05 (silence 1, the empty net sinking underwater) and after l10 (silence 2, Pedro still with the rope).
SCRIPT = [
    ('l01', .1, '*Pedro* pescó *toda la noche*… y *nada*.'), ('l02', .4, 'Luego, *153 peces*.'),
    ('l03', .15, 'Yo iba en *esa barca*.'),
    ('l04', .1, 'Al *alba*, alguien en la orilla…'), ('l04b', .3, '*no lo reconocieron*.'),
    ('l05', 1.5, 'Echad la red *a la derecha*.'),
    ('l06', .25, 'No podían sacarla, de *tantos peces*.'),
    ('l07', .2, 'El discípulo amado: *¡Es el Señor!*'),
    ('l08', .05, '*Pedro* se ciñó la ropa'), ('l08b', .25, 'y se echó *al agua*.'),
    ('l09', .05, 'Los otros vinieron *en la barca*,'), ('l09b', .25, 'a unos *200 codos*.'),
    ('l10', 1.5, 'En tierra: *brasas*, un pez y *pan*.'),
    ('l11', .1, '*Pedro* sacó la red:'), ('l11b', .25, '*153 peces grandes*.'),
    ('l12', .45, 'Y la red *no se rompió*.'),
    ('l13', .2, '*Venid, comed*.'), ('l13b', .35, 'Era la *tercera vez*, ya resucitado.'),
    ('l14', .4, 'La noche *vacía* no fue *el final*.'),
    ('l15', 2.4, '¿Tu red: *vacía* o *llena*?'),
]
t = .25; L = {}; H = {}
for i, p, s in SCRIPT:
    L[i] = {'at': round(t, 3), 'dur': dur[i]}; H[i] = round(t, 3); t += dur[i] + p
DUR = round(t, 2)
e = lambda i: H[i] + dur[i]
# key moments for shots.js / mix.py (the animator tunes these)
H.update(title_out=3.8, nada=round(H['l01'] + .78 * dur['l01'], 3), cifra=round(H['l02'] + .25 * dur['l02'], 3), barca=H['l03'],
         orilla=H['l04'], noreconocen=H['l04b'], derecha=H['l05'], lanza=round(H['l05'] + .6 * dur['l05'], 3), silencio1=round(e('l05'), 3),
         tensa=H['l06'], senor=H['l07'], cine=H['l08'], salto=H['l08b'], codos=H['l09b'], brasas=H['l10'], silencio2=round(e('l10'), 3),
         tira=H['l11'], cifra2=H['l11b'], norompio=H['l12'], comed=H['l13'], tercera=H['l13b'], leccion=H['l14'], pregunta=H['l15'])
# P1..P12 of TREATMENT.md §5 as S1..S12 (main.js knows 'cut' and 'dissolve'). S3 ends with the tilt underwater (silence 1);
# S9 opens on silence 2 (Pedro still with the rope) and then pulls the net; the last shot (the echo) starts on the lesson.
SHOTS = [['S1', 0, 'cut'], ['S2', H['l03'] - .15, 'dissolve'], ['S3', H['l05'] - .15, 'cut'], ['S4', H['l06'] - .1, 'cut'],
         ['S5', H['l07'] - .15, 'cut'], ['S6', H['l08'] - .1, 'cut'], ['S7', H['l09'] - .15, 'cut'], ['S8', H['l10'] - .25, 'dissolve'],
         ['S9', e('l10') + .2, 'cut'], ['S10', H['l12'] - .2, 'cut'], ['S11', H['l13'] - .25, 'dissolve'], ['S12', H['l14'] - .2, 'dissolve']]
SHOTS = [[a, round(b, 3), c] for a, b, c in SHOTS]
cues = []
for n, (i, p, s) in enumerate(SCRIPT):
    t0 = L[i]['at']; nxt = L[SCRIPT[n + 1][0]]['at'] if n + 1 < len(SCRIPT) else DUR
    t1 = nxt if n + 1 == len(SCRIPT) else min(nxt - .04, max(t0 + dur[i] + .55, t0 + 1.8))
    if p >= 1.4: t1 = min(t1, t0 + dur[i] + .3)  # no subtitle during the two silences
    cues.append({'t0': round(max(0, t0 - .05), 3), 't1': round(t1, 3), 'text': s})
cues[-1]['t1'] = DUR  # the CTA stays until the end
json.dump({'DUR': DUR, 'L': L, 'HIT': H, 'SHOTS': SHOTS, 'cues': cues}, open(os.path.join(F, 'timeline.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
def ts(x): h, m = int(x // 3600), int(x % 3600 // 60); return f'{h:02}:{m:02}:{x % 60:06.3f}'.replace('.', ',')
with open(os.path.join(F, 'subtitulos.srt'), 'w', encoding='utf-8') as f:
    for n, c in enumerate(cues, 1): f.write(f"{n}\n{ts(c['t0'])} --> {ts(c['t1'])}\n{c['text'].replace('*', '')}\n\n")
print('DUR', DUR, 'cifra', H['cifra'], 'shots', [(a, b) for a, b, _ in SHOTS])
if DUR > 45: print('AVISO: pasa de 45 s; bajar pausas cortas (.45/.40 -> .25) y luego quitar l03 (no acelerar la voz ni tocar los dos silencios, mínimo 1,3 s)')
