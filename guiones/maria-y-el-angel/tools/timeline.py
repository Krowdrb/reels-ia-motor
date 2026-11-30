"""The one timeline: voice durations + pauses -> line starts, hits, shots, subtitle cues. Writes timeline.json and subtitulos.srt."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); F = os.path.dirname(HERE)
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pause after, subtitle with *keywords*). Silencios reales: tras l06 («Ella se turbó») y tras l13 («nada imposible»).
SCRIPT = [
    ('l01', .1, '*María* recibió a un *ángel*…'), ('l02', .4, 'y le hizo *una sola pregunta*.'),
    ('l03', .25, 'Yo estaba en su casa de *Nazaret*.'), ('l04', .3, 'Ella, comprometida con *José*.'),
    ('l05', .35, 'Entró *Gabriel*: el Señor está *contigo*.'), ('l06', 1.5, 'Ella se *turbó*.'),
    ('l07', .1, '*No temas*, María: tendrás un *hijo*'), ('l08', .3, 'y le pondrás por nombre *Jesús*.'),
    ('l09', .4, '*Reinará* sobre la casa de *Jacob*.'), ('l10', .35, 'Su *única pregunta*: ¿cómo será esto?'),
    ('l11', .3, 'El *Espíritu Santo* vendrá sobre ti.'), ('l12', .1, '*Elisabet*, la que llamaban *estéril*,'),
    ('l12b', .3, 'ya está en su *sexto mes*.'), ('l13', 1.5, 'Para Dios no hay *nada imposible*.'),
    ('l14', .2, 'He aquí la *sierva del Señor*;'), ('l14b', .5, '*hágase* conforme a tu *palabra*.'),
    ('l15', .45, 'Y el ángel *se fue*.'), ('l16', .4, 'Preguntar no es *decir que no*.'),
    ('l17', 1.0, '¿Tú qué le *responderías*?'),
]
t = .45; L = {}; H = {}
for i, p, s in SCRIPT:
    L[i] = {'at': round(t, 3), 'dur': dur[i]}; H[i] = round(t, 3); t += dur[i] + p
DUR = round(t, 2)
e = lambda i: H[i] + dur[i]
# Momentos clave de María y el ángel
H.update(titulo=.25, titulo_out=3.6, rendija=round(H['l01'] + .6, 3), pregunta=round(H['l02'] + .9, 3), alza=round(H['l02'] + .3, 3),
         entra=round(H['l05'] + .15, 3), contigo=round(H['l05'] + 1.2, 3), turbo=round(H['l06'] + .1, 3),
         silencio1=round(e('l06'), 3), temas=H['l07'], siempre=round(H['l09'] + .7, 3), unica=round(H['l10'] + .3, 3), viene=H['l11'],
         elisabet=H['l12'], sexto=round(H['l12b'] + .7, 3), imposible=round(H['l13'] + 1.2, 3), silencio2=round(e('l13'), 3),
         sierva=H['l14'], hagase=round(H['l14b'] + .1, 3), sefue=H['l15'], cta=H['l17'])
# P1..P12 del TREATMENT -> S1..S12 (P10 en dos: S10 Elisabet a lo lejos, S10b de vuelta a María)
SHOTS = [['S1', 0, 'cut'], ['S2', H['l02'] - .1, 'cut'], ['S3', H['l03'] - .2, 'dissolve'], ['S4', H['l05'] - .15, 'dissolve'],
         ['S5', H['l06'] - .1, 'cut'], ['S6', H['l07'] - .1, 'cut'], ['S7', H['l08'] - .15, 'dissolve'], ['S8', H['l10'] - .2, 'cut'],
         ['S9', H['l11'] - .15, 'dissolve'], ['S10', H['l12'] - .2, 'dissolve'], ['S10b', H['l13'] - .1, 'cut'], ['S11', H['l14'] - .25, 'cut'],
         ['S12', H['l15'] - .2, 'dissolve']]
SHOTS = [[a, round(b, 3), c] for a, b, c in SHOTS]
cues = []
for n, (i, p, s) in enumerate(SCRIPT):
    t0 = L[i]['at']; nxt = L[SCRIPT[n + 1][0]]['at'] if n + 1 < len(SCRIPT) else DUR
    # before a silence (pause >= 1 s) the subtitle leaves .25 s after the voice, so the silence stays empty; the last one (CTA) lasts to the end
    t1 = DUR if n + 1 == len(SCRIPT) else (t0 + dur[i] + .25 if p >= 1 else min(nxt - .04, max(t0 + dur[i] + .55, t0 + 1.8)))
    cues.append({'t0': round(t0 - .05, 3), 't1': round(t1, 3), 'text': s})
json.dump({'DUR': DUR, 'L': L, 'HIT': H, 'SHOTS': SHOTS, 'cues': cues}, open(os.path.join(F, 'timeline.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
def ts(x): h, m = int(x // 3600), int(x % 3600 // 60); return f'{h:02}:{m:02}:{x % 60:06.3f}'.replace('.', ',')
with open(os.path.join(F, 'subtitulos.srt'), 'w', encoding='utf-8') as f:
    for n, c in enumerate(cues, 1): f.write(f"{n}\n{ts(c['t0'])} --> {ts(c['t1'])}\n{c['text'].replace('*', '')}\n\n")
print('DUR', DUR, 'shots', [(a, b) for a, b, _ in SHOTS])
