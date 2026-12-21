"""The one timeline: voice durations + pauses -> line starts, hits, shots, subtitle cues. Writes timeline.json and subtitulos.srt."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); F = os.path.dirname(HERE)
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
ref = json.load(open(os.path.join(F, 'voices', 'dur_ref.json'), encoding='utf-8')); k = lambda i: dur[i] / ref[i]   # moments inside a line scale with the real voice
# (id, pause after, subtitle with *keywords*)
SCRIPT = [
    ('l01', 0.3, '¿Sabes por qué a *Jesús* lo acostaron en un *pesebre*?'),
    ('l02', 0.15, '*María* y *José* van a *Belén*, por un *censo*.'),
    ('l03', 0.35, 'Vienen desde *Nazaret*, y yo camino con ellos.'),
    ('l04', 1.3, 'En el mesón *no hay sitio*.'),
    ('l05', 0.4, 'Y esta noche, *nace Jesús*.'),
    ('l06', 0.4, 'María lo envuelve en *pañales* y lo acuesta en un *pesebre*.'),
    ('l07', 0.25, 'Afuera, unos *pastores* cuidan sus ovejas.'),
    ('l08', 0.35, 'De pronto, la *gloria del Señor* los rodea de *luz*.'),
    ('l09', 0.2, 'El ángel les dice: *no teman*.'),
    ('l10', 1.3, 'Hoy les ha nacido un *Salvador*.'),
    ('l11', 0.4, 'Y una *multitud del cielo* alaba: *¡gloria a Dios!*'),
    ('l12', 0.4, 'Los pastores corren… y *lo encuentran*.'),
    ('l13', 0.2, 'No hubo lugar en el *mesón*.'),
    ('l14', 0.35, 'Esta noche puede haberlo *en tu casa*.'),
    ('l15', 1.3, 'Si le abres la puerta, escribe *AMÉN*.'),
]
t = .2; L = {}; H = {}
for i, p, s in SCRIPT:
    L[i] = {'at': round(t, 3), 'dur': dur[i]}; H[i] = round(t, 3); t += dur[i] + p
DUR = round(t, 2)
e = lambda i: H[i] + dur[i]
H.update(sil1=round(e('l04'), 3), apaga=round(e('l04') + .1, 3), luz=round(H['l05'] + .25 * k('l05'), 3), acuesta=round(H['l06'] + 1.55 * k('l06'), 3), gloria=round(H['l08'] + .1 * k('l08'), 3),
         salvador=round(H['l10'] + 1.05 * k('l10'), 3), sil2=round(e('l10'), 3), cielo=round(H['l11'] - .05, 3), hallan=round(H['l12'] + .95 * k('l12'), 3), abre=round(H['l14'] + .15 * k('l14'), 3), fin=round(e('l15'), 3))
# P1 Belén de ventanas encendidas · P2 el camino y los caminantes del censo · P3 la puerta del mesón (silencio 1) · P4 una luz pequeña: nace ·
# P5 pañales y pesebre · P6 el campo, la gloria los rodea · P7 el ángel, solo luz (silencio 2) · P8 el cielo se abre lámina a lámina (clímax) ·
# P9 corren · P10 lo encuentran · P11 la misma puerta se abre · P12 la casa abierta, en oro
SHOTS = [['P1', 0, 'cut'], ['P2', H['l02'] - .1, 'dissolve'], ['P3', H['l04'] - .25, 'dissolve'], ['P4', H['sil1'] + .88, 'cut'], ['P5', H['l06'] - .2, 'dissolve'], ['P6', H['l07'] - .3, 'dissolve'],
         ['P7', H['l09'] - .15, 'cut'], ['P8', H['l11'] - .5, 'cut'], ['P9', H['l12'] - .35, 'cut'], ['P10', H['hallan'] - .2, 'cut'], ['P11', H['l13'] - .25, 'dissolve'], ['P12', H['l15'] - .3, 'dissolve']]
SHOTS = [[a, round(b, 3), c] for a, b, c in SHOTS]
cues = []
for n, (i, p, s) in enumerate(SCRIPT):
    t0 = L[i]['at']; nxt = L[SCRIPT[n + 1][0]]['at'] if n + 1 < len(SCRIPT) else DUR + .2
    t1 = nxt if n + 1 == len(SCRIPT) else min(nxt - .04, max(t0 + dur[i] + .55, t0 + 1.8))
    cues.append({'t0': round(t0 - .05, 3), 't1': round(t1, 3), 'text': s})
json.dump({'DUR': DUR, 'L': L, 'HIT': H, 'SHOTS': SHOTS, 'cues': cues}, open(os.path.join(F, 'timeline.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
def ts(x): h, m = int(x // 3600), int(x % 3600 // 60); return f'{h:02}:{m:02}:{x % 60:06.3f}'.replace('.', ',')
with open(os.path.join(F, 'subtitulos.srt'), 'w', encoding='utf-8') as f:
    for n, c in enumerate(cues, 1): f.write(f"{n}\n{ts(c['t0'])} --> {ts(c['t1'])}\n{c['text'].replace('*', '')}\n\n")
print('DUR', DUR, 'shots', [(a, b) for a, b, _ in SHOTS])
