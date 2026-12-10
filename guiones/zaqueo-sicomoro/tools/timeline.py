"""The one timeline: voice durations + pauses -> line starts, hits, shots, subtitle cues. Writes timeline.json and subtitulos.srt."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); F = os.path.dirname(HERE)
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pause after, subtitle with *keywords*)  — Lucas 19:1–10, 100 palabras, 16 líneas
SCRIPT = [
    ('l01', .05, '*Zaqueo* trepa hasta *mi rama* para ver a Jesús…'), ('l02', .35, 'y Jesús *se detiene* justo *debajo*.'),
    ('l03', .05, 'Es *rico*, jefe de publicanos, pero *bajito*:'), ('l04', .2, 'la *multitud* lo tapa.'),
    ('l05', .35, 'Por eso subió a este *sicómoro*.'), ('l06', 1.3, 'Ahora Jesús *levanta la mirada*.'),
    ('l07', .1, '«*Zaqueo*, *baja* enseguida.'), ('l08', .4, '*Hoy* tengo que quedarme *en tu casa*.»'),
    ('l09', .25, 'Bajó *deprisa* y lo recibió *con alegría*.'), ('l10', .05, 'Todos *murmuran*:'),
    ('l11', 1.3, '«Se hospeda con un *pecador*.»'), ('l12', .15, 'Zaqueo: «*La mitad* de mis bienes, para *los pobres*.'),
    ('l13', .4, 'Y si defraudé a alguien, le devuelvo *cuatro veces*.»'), ('l14', .3, 'Y Jesús: «Hoy llegó *la salvación* a *esta casa*.»'),
    ('l15', .4, 'Vino a *buscar y salvar* lo *perdido*.'), ('l16', 1.0, '¿Cómo te *llamaría* a *ti*?'),
]
t = .2; L = {}; H = {}
for i, p, s in SCRIPT:
    L[i] = {'at': round(t, 3), 'dur': dur[i]}; H[i] = round(t, 3); t += dur[i] + p
DUR = round(t, 2)
e = lambda i: H[i] + dur[i]
# Momentos clave (medidos sobre la envolvente de la voz real: pausas internas de cada línea)
H.update(titulo=.3, titulo_out=3.6, silencio1=round(e('l06'), 3), silencio2=round(e('l11'), 3),
         nombre=H['l07'], mitad=H['l12'], cuatro=H['l13'], salvacion=H['l14'], pregunta=H['l16'])
for k, (i, dt) in dict(trepa=('l01', .66), rama=('l01', 1.1), detiene=('l02', .98), rico=('l03', .3), bajito=('l03', 1.81), tapa=('l04', .9),
                       sicomoro=('l05', 1.12), levanta=('l06', .37), mirada=('l06', 1.12), baja=('l07', .62), casa=('l08', 1.5), deprisa=('l09', .22),
                       recibio=('l09', 1.0), alegria=('l09', 1.8), pecador=('l11', .95), mitadw=('l12', .85), pobres=('l12', 1.95), cuatrow=('l13', 2.1),
                       salvw=('l14', 1.25), casa2=('l14', 2.15), perdido=('l15', 1.55), llamaria=('l16', .38)).items(): H[k] = round(H[i] + dt, 3)
H['mitad'], H['cuatro'] = H['mitadw'], H['cuatrow']
# Planos (12, numeración P1–P12 del TREATMENT): P1 la rama · P2 Jesús se detiene debajo · P3 recuerdo: rico, publicanos, bajito ·
# P4 corre y sube · P5 levanta la mirada (silencio 1) · P6 el nombre abre la copa (firma) · P7 baja deprisa · P8 todos murmuran (silencio 2) ·
# P9 la mitad y cuatro veces · P10 la casa se enciende · P11 lo perdido · P12 eco de P1 en oro
SHOTS = [['P1', 0, 'cut'], ['P2', H['l02'] - .1, 'cut'], ['P3', H['l03'] - .2, 'dissolve'], ['P4', H['l05'] - .2, 'dissolve'], ['P5', H['l06'] - .2, 'dissolve'],
         ['P6', H['l07'] - .05, 'cut'], ['P7', H['l09'] - .2, 'cut'], ['P8', H['l10'] - .2, 'dissolve'], ['P9', H['l12'] - .2, 'dissolve'],
         ['P10', H['l14'] - .2, 'dissolve'], ['P11', H['l15'] - .2, 'dissolve'], ['P12', H['l16'] - .3, 'dissolve']]
SHOTS = [[a, round(b, 3), c] for a, b, c in SHOTS]
cues = []
for n, (i, p, s) in enumerate(SCRIPT):
    t0 = L[i]['at']; nxt = L[SCRIPT[n + 1][0]]['at'] if n + 1 < len(SCRIPT) else DUR + .2
    t1 = nxt if n + 1 == len(SCRIPT) else min(nxt - .04, max(t0 + dur[i] + .55, t0 + 1.8))
    cues.append({'t0': round(max(0, t0 - .05), 3), 't1': round(t1, 3), 'text': s})
json.dump({'DUR': DUR, 'L': L, 'HIT': H, 'SHOTS': SHOTS, 'cues': cues}, open(os.path.join(F, 'timeline.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
def ts(x): h, m = int(x // 3600), int(x % 3600 // 60); return f'{h:02}:{m:02}:{x % 60:06.3f}'.replace('.', ',')
with open(os.path.join(F, 'subtitulos.srt'), 'w', encoding='utf-8') as f:
    for n, c in enumerate(cues, 1): f.write(f"{n}\n{ts(c['t0'])} --> {ts(c['t1'])}\n{c['text'].replace('*', '')}\n\n")
print('DUR', DUR, 'shots', [(a, b) for a, b, _ in SHOTS])
