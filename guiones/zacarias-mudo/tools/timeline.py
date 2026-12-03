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
# (id, pause after, subtitle with *keywords*). Silencios reales: tras l04 (antes de Gabriel) y tras l15 (antes de «Juan es su nombre»).
SCRIPT = [
    ('l01', .1, '*Zacarías* entró al templo hablando…'), ('l02', .35, 'y salió *mudo*.'),
    ('l03', .2, 'Yo lo vi ofrecer *incienso*.'), ('l04', 1.5, 'Él y *Elisabet*: justos, ancianos; ella, *estéril*.'),
    ('l05', .25, 'A la derecha del altar, *un ángel*:'), ('l06', .05, '«Tendrás *un hijo*,'),
    ('l07', .35, 'y lo llamarás *Juan*».'), ('l08', .3, 'Preguntó: «*¿Cómo sabré esto?* Soy viejo».'),
    ('l09', .05, '«Soy *Gabriel*. Por no creer,'), ('l10', .4, 'quedarás *mudo* hasta que se cumpla».'),
    ('l11', .25, 'Afuera esperaban. Salió… haciendo *señas*.'), ('l12', .3, 'Elisabet concibió; se ocultó *cinco meses*.'),
    ('l13', .1, 'Al *octavo día*, querían llamarlo Zacarías.'), ('l14', .25, 'Ella dijo: «Se llamará *Juan*».'),
    ('l15', 1.5, 'Pidió una *tablilla*…'), ('l16', .2, 'y escribió: «*Juan es su nombre*».'),
    ('l17', .4, 'Al instante habló, *bendiciendo a Dios*.'), ('l18', .45, 'Dudó… y *Dios cumplió*.'),
    ('l19', .2, '¿Sigues *esperando* algo de Dios?'), ('l20', .8, 'Escribe *AMÉN*.'),
]
t = .2; L = {}; H = {}
for i, p, s in SCRIPT:
    L[i] = {'at': round(t, 3), 'dur': dur[i]}; H[i] = round(t, 3); t += dur[i] + p
DUR = round(t, 2)
e = lambda i: H[i] + dur[i]
# Momentos clave (offsets de palabra medidos sobre la voz real por energía)
H.update(titulo=.2, titulo_out=2.75, mudo=round(H['l02'] + .6, 3), silencio1=round(e('l04'), 3), raya=round(H['l05'] - .15, 3), angel=round(H['l05'] + 1.27, 3),
         hijo=round(H['l06'] + .6, 3), juan1=round(H['l07'] + .85, 3), pregunta=round(H['l08'] + .59, 3), viejo=round(H['l08'] + 1.32, 3),
         gabriel=round(H['l09'] + .05, 3), cierra=round(H['l10'] + .6, 3), salio=round(H['l11'] + 1.0, 3), meses=round(H['l12'] + 1.7, 3),
         octavo=H['l13'], zac=round(H['l13'] + 1.9, 3), juan_ella=round(H['l14'] + 1.39, 3), silencio2=round(e('l15'), 3), escribe=H['l16'],
         nombre=round(H['l16'] + .85, 3), quema=round(H['l16'] + .95, 3), boca=round(H['l17'] + .57, 3), bendice=round(H['l17'] + 1.08, 3),
         leccion=H['l18'], cta=H['l19'], amen=H['l20'])
# P1..P12 del TREATMENT -> S1..S12 (main.js: 'cut' | 'dissolve'). El silencio 1 abre S4 (lugar santo quieto antes de la raya);
# el silencio 2 queda dentro de S11 (la tablilla).
SHOTS = [['S1', 0, 'cut'], ['S2', H['l03'] - .25, 'dissolve'], ['S3', H['l04'] - .2, 'dissolve'], ['S4', e('l04') + .1, 'cut'],
         ['S5', H['l06'] - .15, 'cut'], ['S6', H['l08'] - .15, 'cut'], ['S7', H['l09'] - .15, 'cut'], ['S8', H['l11'] - .15, 'cut'],
         ['S9', H['l12'] - .2, 'dissolve'], ['S10', H['l13'] - .2, 'dissolve'], ['S11', H['l15'] - .15, 'cut'], ['S12', H['l18'] - .25, 'dissolve']]
SHOTS = [[a, round(b, 3), c] for a, b, c in SHOTS]
cues = []
for n, (i, p, s) in enumerate(SCRIPT):
    t0 = L[i]['at']; nxt = L[SCRIPT[n + 1][0]]['at'] if n + 1 < len(SCRIPT) else DUR
    t1 = nxt if n + 1 == len(SCRIPT) else min(nxt - .04, max(t0 + dur[i] + .55, t0 + 1.8))
    cues.append({'t0': round(max(0, t0 - .05), 3), 't1': round(t1, 3), 'text': s})
json.dump({'DUR': DUR, 'L': L, 'HIT': H, 'SHOTS': SHOTS, 'cues': cues}, open(os.path.join(F, 'timeline.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
def ts(x): h, m = int(x // 3600), int(x % 3600 // 60); return f'{h:02}:{m:02}:{x % 60:06.3f}'.replace('.', ',')
with open(os.path.join(F, 'subtitulos.srt'), 'w', encoding='utf-8') as f:
    for n, c in enumerate(cues, 1): f.write(f"{n}\n{ts(c['t0'])} --> {ts(c['t1'])}\n{c['text'].replace('*', '')}\n\n")
print('DUR', DUR, 'shots', [(a, b) for a, b, _ in SHOTS])
