"""The one timeline: voice durations + pauses -> line starts, hits, shots, subtitle cues. Writes timeline.json and subtitulos.srt."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); F = os.path.dirname(HERE)
DJ = os.path.join(F, 'voices', 'dur.json')
if os.path.exists(DJ):
    dur = json.load(open(DJ, encoding='utf-8'))
else:  # sin voces todavía: estimación (~.34 s por palabra + .15 por línea) solo para poder ejecutar; se rehace con dur.json real
    lines = json.load(open(os.path.join(F, 'voices', 'lines.json'), encoding='utf-8'))
    dur = {l['id']: round(.15 + .34 * len(l['text'].split()), 3) for l in lines}
    print('AVISO: voices/dur.json no existe; duraciones estimadas')
# (id, pause after, subtitle with *keywords*). Silencios reales (~1,45 s, sin música ni foley, <= -45 dB):
# silencio 1 tras l07 («Oí tu voz…», antes de «y tuve miedo») y silencio 2 tras l10 («…y polvo», antes de las túnicas).
SCRIPT = [
    ('l01', .1, '*Adán y Eva* *se escondieron* entre los árboles…'), ('l02', .45, 'y Dios llamó: «*¿Dónde estás tú?*»'),
    ('l03', .2, 'Yo estaba entre las *hojas*.'), ('l04', .3, 'Su voz pasaba con la *brisa de la tarde*.'),
    ('l05', .05, '*Los dos* habían comido del *árbol prohibido*'), ('l06', .45, 'y se cubrieron con *hojas de higuera*.'),
    ('l07', 1.45, 'Adán respondió: «*Oí tu voz*…'), ('l08', .35, 'y *tuve miedo*, y *me escondí*».'),
    ('l09', .05, 'Hubo *palabras duras*:'), ('l10', 1.45, '*dolor*, *espinos*, sudor… y *polvo*.'),
    ('l11', .1, 'Dios mismo les hizo *túnicas de pieles*…'), ('l12', .4, 'y *los vistió*.'),
    ('l13', .3, 'Los sacó del huerto, *hacia el este*.'), ('l14', .05, '*Querubines* y una *espada encendida*'),
    ('l15', .45, 'guardaban el camino al *árbol de la vida*.'), ('l16', .45, 'Se escondieron… y Él *los buscó* y *los vistió*.'),
    ('l17', .3, '¿Y tú, *dónde estás hoy*?'), ('l18', .7, 'Escribe *AMÉN* si hoy le *respondes*.'),
]
t = .2; L = {}; H = {}
for i, p, s in SCRIPT:
    L[i] = {'at': round(t, 3), 'dur': dur[i]}; H[i] = round(t, 3); t += dur[i] + p
DUR = round(t, 2)
e = lambda i: H[i] + dur[i]
# Momentos clave sobre la voz real (posiciones de palabra medidas por los huecos de energía de cada wav)
H.update(titulo=.3, titulo_out=3.6, escondieron=round(H['l01'] + .8, 3), donde=round(H['l02'] + .8, 3), hojas=round(H['l03'] + 1.0, 3), brisa=round(H['l04'] + 1.05, 3),
         hueco=round(H['l05'] + 1.3, 3), higuera=round(H['l06'] + 1.3, 3), oi=round(H['l07'] + 1.02, 3), silencio1=round(e('l07'), 3), miedo=round(H['l08'] + .35, 3),
         duras=H['l09'], dolor=H['l10'], espinos=round(H['l10'] + .45, 3), sudor=round(H['l10'] + .95, 3), polvo=round(H['l10'] + 1.62, 3),
         silencio2=round(e('l10'), 3), dios=H['l11'], tunicas=round(H['l11'] + 1.22, 3), vistio=round(H['l12'] + .25, 3), este=round(H['l13'] + 1.5, 3),
         querubines=H['l14'], espada=round(H['l14'] + 1.1, 3), vida=round(H['l15'] + 1.75, 3), busco=round(H['l16'] + 1.6, 3), tu=H['l17'], amen=H['l18'])
# Planos (12): P1 el escondite · P2 «Yo estaba entre las hojas» · P3 la brisa de la tarde · P4 el árbol (recuerdo) · P5 hojas de higuera ·
# P6 «Oí tu voz… (silencio 1) y tuve miedo» · P7 palabras duras (silencio 2) · P8 Dios los viste (firma) · P9 hacia el este ·
# P10 el camino guardado · P11 «Él los buscó y los vistió» · P12 eco del primero, en oro
SHOTS = [['P1', 0, 'cut'], ['P2', H['l03'] - .2, 'cut'], ['P3', H['l04'] - .25, 'dissolve'], ['P4', H['l05'] - .2, 'dissolve'], ['P5', H['l06'] - .15, 'dissolve'],
         ['P6', H['l07'] - .25, 'cut'], ['P7', H['l09'] - .2, 'dissolve'], ['P8', H['l11'] - .1, 'cut'], ['P9', H['l13'] - .3, 'dissolve'],
         ['P10', H['l14'] - .15, 'dissolve'], ['P11', H['l16'] - .3, 'dissolve'], ['P12', H['l17'] - .35, 'dissolve']]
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
