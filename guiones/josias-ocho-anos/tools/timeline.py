"""The one timeline: voice durations + pauses -> line starts, hits, shots, subtitle cues. Writes timeline.json and subtitulos.srt."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); F = os.path.dirname(HERE)
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
ref = json.load(open(os.path.join(F, 'voices', 'dur_ref.json'), encoding='utf-8')); k = lambda i: dur[i] / ref[i]   # moments inside a line scale with the real voice
# (id, pause after, subtitle with *keywords*)
SCRIPT = [
    ('l01', 0.2, '*Josías* fue rey a los *ocho años*. ¿Y sabes *quién empezó más joven*?'),
    ('l02', 0.3, 'Estoy junto a *su trono*, en Jerusalén.'),
    ('l03', 0.3, 'Él *no* fue el más joven.'),
    ('l04', 0.2, 'Un niño, *Joás*, empezó a los *siete*.'),
    ('l05', 0.4, 'Lo habían *escondido* seis años en el *templo*.'),
    ('l06', 0.4, '*Manasés* empezó a los *doce*, e hizo lo malo.'),
    ('l07', 1.3, 'Pero el niño de ocho *hizo lo recto*.'),
    ('l08', 0.1, 'Ya tiene *veintiséis*. Manda reparar el *templo*,'),
    ('l09', 0.35, 'y allí hallan el *libro de la Ley*.'),
    ('l10', 1.3, 'Se lo leen… y el rey *rasga sus vestidos*.'),
    ('l11', 0.1, 'Reúne a *todo el pueblo*, del menor al mayor,'),
    ('l12', 0.4, 'y lo lee *en voz alta*.'),
    ('l13', 0.4, 'Dios no miró su edad. Miró *su corazón*.'),
    ('l14', 1.2, '¿A *qué edad* empezaste tú a *escucharlo*?'),
]
t = .2; L = {}; H = {}
for i, p, s in SCRIPT:
    L[i] = {'at': round(t, 3), 'dur': dur[i]}; H[i] = round(t, 3); t += dur[i] + p
DUR = round(t, 2)
e = lambda i: H[i] + dur[i]
TITLE = {'top': 'El rey de ocho años', 'sub': '2 Reyes 22', 'in': .1, 'out': 3.4}
H.update(no=round(H['l03'] + .35 * k('l03'), 3), apaga=round(H['l06'] + 1.55 * k('l06'), 3), recto=round(H['l07'] + 1.2 * k('l07'), 3), s1=round(e('l07'), 3), libro=round(H['l09'] + .55 * k('l09'), 3),
         rasga=round(H['l10'] + 1.35 * k('l10'), 3), s2=round(e('l10'), 3), lee=round(H['l12'] + .1 * k('l12'), 3), corazon=round(H['l13'] + 1.25 * k('l13'), 3), pregunta=H['l14'])
SHOTS = [['S1', 0, 'cut'], ['S2', H['l03'] - .15, 'cut'], ['S3', H['l04'] - .25, 'dissolve'], ['S4', H['l05'] - .2, 'cut'],
         ['S5', H['l06'] - .3, 'dissolve'], ['S6', H['l07'] - .2, 'cut'], ['S7', H['l08'] - .15, 'cut'], ['S8', H['l09'] - .1, 'cut'],
         ['S9', H['l10'] - .25, 'dissolve'], ['S10', H['l11'] - .12, 'cut'], ['S11', H['l12'] - .12, 'cut'], ['S12', H['corazon'] - .3, 'dissolve']]
SHOTS = [[a, round(b, 3), c] for a, b, c in SHOTS]
cues = []
for n, (i, p, s) in enumerate(SCRIPT):
    t0 = L[i]['at']; nxt = L[SCRIPT[n + 1][0]]['at'] if n + 1 < len(SCRIPT) else DUR
    t1 = nxt if n + 1 == len(SCRIPT) else min(nxt - .06, max(t0 + dur[i] + .55, t0 + 1.8))
    cues.append({'t0': round(t0 - .05, 3), 't1': round(t1, 3), 'text': s})
json.dump({'DUR': DUR, 'TITLE': TITLE, 'L': L, 'HIT': H, 'SHOTS': SHOTS, 'cues': cues}, open(os.path.join(F, 'timeline.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
def ts(x): h, m = int(x // 3600), int(x % 3600 // 60); return f'{h:02}:{m:02}:{x % 60:06.3f}'.replace('.', ',')
with open(os.path.join(F, 'subtitulos.srt'), 'w', encoding='utf-8') as f:
    for n, c in enumerate(cues, 1): f.write(f"{n}\n{ts(c['t0'])} --> {ts(c['t1'])}\n{c['text'].replace('*', '')}\n\n")
print('DUR', DUR, 'shots', [(a, b) for a, b, _ in SHOTS])
