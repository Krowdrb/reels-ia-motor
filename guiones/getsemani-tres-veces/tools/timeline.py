"""The one timeline: voice durations + pauses -> line starts, hits, shots, subtitle cues. Writes timeline.json and subtitulos.srt."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); F = os.path.dirname(HERE)
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pause after, subtitle with *keywords*). Silencios reales: tras l10 («la carne es débil») y tras l13 (tercera oración).
SCRIPT = [
    ('l01', .1, '*Tres veces* oró *Jesús* en Getsemaní…'), ('l02', .4, 'y tres veces los encontró *dormidos*.'),
    ('l03', .3, 'Yo estaba entre los olivos con *Pedro, Jacobo y Juan*.'), ('l04', .3, '*Velad conmigo*, les pidió.'),
    ('l05', .15, 'Cayó *sobre su rostro* y oró:'), ('l06', .15, 'Padre, si es posible, pase de mí *esta copa*;'),
    ('l07', .45, 'pero no sea como yo quiero, sino *como tú*.'), ('l08', .25, 'Volvió… y *dormían*.'),
    ('l09', .25, '¿No habéis podido velar conmigo *una hora*?'), ('l10', 1.5, 'El espíritu está dispuesto, pero *la carne es débil*.'),
    ('l11', .4, 'Otra vez oró: *hágase tu voluntad*.'), ('l12', .3, 'Otra vez *dormían*.'),
    ('l13', 1.5, 'Oró *por tercera vez*, con *las mismas palabras*.'), ('l14', .6, '*Levantaos, vamos*.'),
    ('l15', .5, 'Ellos durmieron. Él dijo: *hágase tu voluntad*.'), ('l16', 1.0, '¿Y tú qué le dices hoy: *pase… o hágase*?'),
]
t = .25; L = {}; H = {}
for i, p, s in SCRIPT:
    L[i] = {'at': round(t, 3), 'dur': dur[i]}; H[i] = round(t, 3); t += dur[i] + p
DUR = round(t, 2)
e = lambda i: H[i] + dur[i]
# Momentos clave de Getsemaní (palabra dentro de la línea, medida a oído sobre la voz)
H.update(titulo=.25, titulo_out=3.8, dormidos=round(H['l02'] + 1.55, 3), nombres=round(H['l03'] + 1.72, 3), pidio=round(H['l04'] + .7, 3),
         cae=round(H['l05'] + .25, 3), copa=round(H['l06'] + 1.5, 3), comotu=round(H['l07'] + 1.7, 3), volvio=H['l08'],
         hora=round(H['l09'] + 1.8, 3), debil=round(H['l10'] + 2.2, 3), silencio1=round(e('l10'), 3), hagase=round(H['l11'] + .95, 3),
         otra=H['l12'], tercera=H['l13'], silencio2=round(e('l13'), 3), levanta=H['l14'], vamos=round(H['l14'] + .75, 3), leccion=H['l15'], cta=H['l16'])
# P1..P11 del TREATMENT -> S1..S11 (main.js: 'cut' | 'dissolve'). El silencio 1 queda dentro de S6 (Pedro y la brasa), el silencio 2 dentro de S8
# (la roca con Jesús de rodillas). S3 -> S4 es corte: la grúa de S4 arranca en la luna. S9 (el huerto que se enciende) entra en «Levantaos».
SHOTS = [['S1', 0, 'cut'], ['S2', H['l03'] - .2, 'cut'], ['S3', H['l04'] - .15, 'cut'], ['S4', H['l05'] - .2, 'cut'],
         ['S5', H['l08'] - .15, 'cut'], ['S6', H['l10'] - .1, 'cut'], ['S7', H['l11'] - .1, 'dissolve'], ['S8', H['l12'] - .15, 'cut'],
         ['S9', H['l14'] - .1, 'cut'], ['S10', H['l15'] - .2, 'dissolve'], ['S11', H['l16'] - .3, 'dissolve']]
SHOTS = [[a, round(b, 3), c] for a, b, c in SHOTS]
cues = []
for n, (i, p, s) in enumerate(SCRIPT):
    t0 = L[i]['at']; nxt = L[SCRIPT[n + 1][0]]['at'] if n + 1 < len(SCRIPT) else DUR
    # before a silence (pause >= 1 s) the subtitle leaves .25 s after the voice, so the silence stays empty; the last one (CTA) lasts to the end
    t1 = DUR if n + 1 == len(SCRIPT) else (t0 + dur[i] + .25 if p >= 1 else min(nxt - .04, max(t0 + dur[i] + .55, t0 + 1.8)))
    cues.append({'t0': round(max(0, t0 - .05), 3), 't1': round(t1, 3), 'text': s})
json.dump({'DUR': DUR, 'L': L, 'HIT': H, 'SHOTS': SHOTS, 'cues': cues}, open(os.path.join(F, 'timeline.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
def ts(x): h, m = int(x // 3600), int(x % 3600 // 60); return f'{h:02}:{m:02}:{x % 60:06.3f}'.replace('.', ',')
with open(os.path.join(F, 'subtitulos.srt'), 'w', encoding='utf-8') as f:
    for n, c in enumerate(cues, 1): f.write(f"{n}\n{ts(c['t0'])} --> {ts(c['t1'])}\n{c['text'].replace('*', '')}\n\n")
print('DUR', DUR, 'shots', [(a, b) for a, b, _ in SHOTS])
if DUR > 45: print('AVISO: pasa de 45 s')
