"""The one timeline: voice durations + pauses -> line starts, hits, shots, subtitle cues. Writes timeline.json and subtitulos.srt."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); F = os.path.dirname(HERE)
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pause after, subtitle with *keywords*)
SCRIPT = [
    ('l01', 0.2, '¿Sabías que *lo más santo* de Israel medía *apenas un metro*?'),
    ('l02', 0.3, 'Pero antes, mira dónde estoy: junto al *arca de Noé*.'),
    ('l03', 0.4, '*Trescientos codos*: unos *135 metros*.'),
    ('l04', 0.2, 'El *templo de Salomón* medía *sesenta codos*.'),
    ('l05', 0.4, 'El arca era *cinco veces* más larga.'),
    ('l06', 0.25, 'Esta es la *cama de Og*, el último de los *gigantes*.'),
    ('l07', 0.4, 'De *hierro*. Nueve codos: unos *cuatro metros*.'),
    ('l08', 0.2, 'La *estatua de oro* de Nabucodonosor: *sesenta codos* de alto.'),
    ('l09', 1.3, 'Como un edificio de *nueve pisos*.'),
    ('l10', 0.4, '¿Y el *arca del pacto*?'),
    ('l11', 1.3, 'Dos codos y medio. *Poco más de un metro*.'),
    ('l12', 0.45, 'Lo *más grande* que vi no fue lo *más importante*.'),
    ('l13', 0.2, '¿Conocías alguna de estas *medidas*?'),
    ('l14', 1.2, 'Escribe *SÍ* o *NO*.'),
]
t = .2; L = {}; H = {}
for i, p, s in SCRIPT:
    L[i] = {'at': round(t, 3), 'dur': dur[i]}; H[i] = round(t, 3); t += dur[i] + p
DUR = round(t, 2)
e = lambda i: H[i] + dur[i]
# silencio1/2: start of each real silence (it ends when the next line starts). cinco: the five stretches of the ark; nueve: the nine bands of light; abre: the veils open
H.update(titulo_fin=3.1, cinco=round(H['l05'] + .45, 3), hierro=H['l07'], nueve=round(H['l09'] + .1, 3), silencio1=round(e('l09'), 3),
         abre=round(H['l10'] + .15, 3), silencio2=round(e('l11'), 3), pequena=round(H['l12'] + 1.45, 3), escribe=H['l14'])
SHOTS = [['S1', 0, 'cut'], ['S2', H['l02'] - .12, 'cut'], ['S3', H['l03'] - .12, 'cut'], ['S4', H['l04'] - .3, 'dissolve'], ['S5', H['l05'] - .12, 'cut'],
         ['S6', H['l06'] - .3, 'dissolve'], ['S7', H['l07'] - .12, 'cut'], ['S8', H['l08'] - .12, 'cut'], ['S9', H['l09'] - .1, 'cut'],
         ['S10', H['l10'] - .55, 'dissolve'], ['S11', H['l12'] - .3, 'dissolve'], ['S12', H['l13'] - .3, 'dissolve']]
SHOTS = [[a, round(b, 3), c] for a, b, c in SHOTS]
cues = []
for n, (i, p, s) in enumerate(SCRIPT):
    t0 = L[i]['at']; nxt = L[SCRIPT[n + 1][0]]['at'] if n + 1 < len(SCRIPT) else DUR
    t1 = nxt if n + 1 == len(SCRIPT) else min(nxt - .04, max(t0 + dur[i] + .55, t0 + 1.8))
    cues.append({'t0': round(t0 - .05, 3), 't1': round(t1, 3), 'text': s})
json.dump({'DUR': DUR, 'L': L, 'HIT': H, 'SHOTS': SHOTS, 'cues': cues}, open(os.path.join(F, 'timeline.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
def ts(x): h, m = int(x // 3600), int(x % 3600 // 60); return f'{h:02}:{m:02}:{x % 60:06.3f}'.replace('.', ',')
with open(os.path.join(F, 'subtitulos.srt'), 'w', encoding='utf-8') as f:
    for n, c in enumerate(cues, 1): f.write(f"{n}\n{ts(c['t0'])} --> {ts(c['t1'])}\n{c['text'].replace('*', '')}\n\n")
print('DUR', DUR, 'shots', [(a, b) for a, b, _ in SHOTS])
