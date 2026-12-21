"""The one timeline: voice durations + pauses -> line starts, hits, shots, subtitle cues. Writes timeline.json and subtitulos.srt."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); F = os.path.dirname(HERE)
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
ref = json.load(open(os.path.join(F, 'voices', 'dur_ref.json'), encoding='utf-8')); k = lambda i: dur[i] / ref[i]   # moments inside a line scale with the real voice
# (id, pause after, subtitle with *keywords*)
SCRIPT = [
    ('l01', .1, '¿Por qué Dios le quitó *casi todo su ejército* a *Gedeón*?'), ('l02', .3, '*32.000 hombres*. Y Dios dice: *son demasiados*.'),
    ('l03', .15, 'Quien tenga *miedo*, que se vuelva.'), ('l04', .3, 'Se quedan *diez mil*.'),
    ('l05', .2, '«*Aún son muchos*.»'), ('l06', .25, 'Casi todos beben *de rodillas*.'),
    ('l07', 1.4, 'Yo cuento los que beben *con la mano*: *trescientos*.'), ('l08', .4, 'Dios dice: con estos *trescientos*.'),
    ('l09', .05, 'Cada uno lleva una *trompeta*'), ('l10', .3, 'y un *cántaro* con una *antorcha* dentro.'),
    ('l11', 1.4, '*Medianoche*. Abajo, el campamento de *Madián*.'), ('l12', .2, 'Tocan trompetas… y *rompen los cántaros*.'),
    ('l13', .3, '*Trescientas luces* a la vez.'), ('l14', .4, 'Cada uno *en su puesto*. El campamento *huye*.'),
    ('l15', .4, 'Para que nadie dijera: «*mi mano me salvó*».'), ('l16', .35, 'Con *poco* se ve *quién salva*.'),
    ('l17', 1.2, '*¿Hoy sientes* que tienes *poco*?'),
]
t = .2; L = {}; H = {}
for i, p, s in SCRIPT:
    L[i] = {'at': round(t, 3), 'dur': dur[i]}; H[i] = round(t, 3); t += dur[i] + p
DUR = round(t, 2)
e = lambda i: H[i] + dur[i]
# Momentos clave mínimos (el animador los afina sobre la voz real)
H.update(titulo=.3, titulo_out=3.4, vuelven=round(H['l03'] + 1.2 * k('l03'), 3), silencio1=round(e('l07'), 3), trescientos=round(H['l07'] + 1.95 * k('l07'), 3),
         silencio2=round(e('l11'), 3), trompetas=round(H['l12'] + .4 * k('l12'), 3), rompen=round(H['l12'] + 1.25 * k('l12'), 3), huye=round(H['l14'] + 1.6 * k('l14'), 3), pregunta=H['l17'])
# Planos (12, numeración P1–P12 del TREATMENT): P1 el manantial lleno · P2 «son demasiados» · P3 primera resta · P4 «Aún son muchos» ·
# P5 la fila en el agua · P6 la cuenta · P7 silencio 1 y «con estos trescientos» · P8 la noche, los cántaros · P9 el valle (silencio 2) ·
# P10 los cántaros se rompen (firma) · P11 el campamento huye · P12 eco de P1 en oro
SHOTS = [['P1', 0, 'cut'], ['P2', H['l02'] - .2, 'cut'], ['P3', H['l03'] - .2, 'dissolve'], ['P4', H['l05'] - .15, 'cut'], ['P5', H['l06'] - .2, 'dissolve'],
         ['P6', H['l07'] - .1, 'cut'], ['P7', H['silencio1'], 'cut'], ['P8', H['l09'] - .3, 'cut'], ['P9', H['l11'] - .2, 'dissolve'],
         ['P10', H['l12'] - .1, 'cut'], ['P11', H['l14'] - .2, 'dissolve'], ['P12', H['l15'] - .3, 'dissolve']]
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
