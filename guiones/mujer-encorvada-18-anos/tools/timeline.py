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
# (id, pause after, subtitle with *keywords*). Silencios del TREATMENT: tras l04 (silencio 1, la sombra entra en la luz)
# y tras l07 (silencio 2, las manos; lo primero después es «se endereza»). Ninguna línea empieza por J.
SCRIPT = [
    ('l01', .1, '*18 años* encorvada…'), ('l02', .3, 'y *Jesús* la llamó en *sábado*.'),
    ('l03', .15, 'Yo miro *el suelo* con ella.'), ('l04', 1.1, 'Ella no puede *enderezarse*.'),
    ('l05', .1, 'Él la *ve*. La *llama*:'), ('l06', .3, '«Mujer, eres *libre* de tu enfermedad».'),
    ('l07', 1.2, 'Pone las *manos* sobre ella…'), ('l08', .5, 'Al instante *se endereza*… *glorificando a Dios*.'),
    ('l09', .1, 'El *jefe de la sinagoga*, indignado, dice a la gente:'), ('l10', .1, '«Hay *seis días* para trabajar.'),
    ('l11', .35, 'Vengan a ser *sanados* esos días, no en sábado».'), ('l12', .05, 'Él responde: «¿No desatan en sábado su *buey* o *asno*'),
    ('l13', .2, 'para llevarlo *a beber*?'), ('l14', .05, '¿Y esta *hija de Abraham*, atada *18 años*,'),
    ('l15', .45, 'no debía ser *desatada*?».'), ('l16', .2, 'Sus adversarios se *avergüenzan*.'),
    ('l17', .45, 'La gente se *alegra*.'), ('l18', .4, 'Él *la vio*.'),
    ('l19', 2.0, '¿Tú también miras *el suelo*?'),
]
t = .2; L = {}; H = {}
for i, p, s in SCRIPT:
    L[i] = {'at': round(t, 3), 'dur': dur[i]}; H[i] = round(t, 3); t += dur[i] + p
DUR = round(t, 2)
e = lambda i: H[i] + dur[i]
# Momentos clave medidos sobre la voz real (energía de cada wav: huecos entre palabras).
H.update(titulo=.2, titulo_out=3.0, manto=round(H['l02'] + .25, 3), silencio1=round(e('l04'), 3), sombra=round(e('l04') + .2, 3),
         llama=round(H['l05'] + .55, 3), mujer=H['l06'], manos=H['l07'], silencio2=round(e('l07'), 3),
         endereza=round(H['l08'] + .56, 3), gloria=round(H['l08'] + 1.47, 3),
         jefe=H['l09'], seis=round(H['l10'] + .2, 3), buey=round(H['l12'] + 2.1, 3), hija=round(H['l14'] + .3, 3), atada=round(H['l14'] + 1.5, 3),
         desatada=round(H['l15'] + .6, 3), verguenza=H['l16'], alegria=H['l17'], leccion=H['l18'], cta=H['l19'])
# P1..P12 del TREATMENT -> S1..S12 (main.js: 'cut' | 'dissolve'). S3 (Él enseña) va entre «con ella» y «Ella no puede»; S4 lleva el silencio 1;
# S6 lleva el silencio 2 y S7 entra justo antes de «Al instante se endereza» (el primer sonido tras el silencio es el papel de su espalda).
SHOTS = [['S1', 0, 'cut'], ['S2', H['l03'] - .25, 'dissolve'], ['S3', H['l03'] + .95, 'cut'], ['S4', H['l04'] + .75, 'cut'],
         ['S5', H['l05'] - .15, 'cut'], ['S6', H['l07'] - .15, 'cut'], ['S7', H['l08'] - .12, 'cut'], ['S8', H['l09'] - .12, 'cut'],
         ['S9', H['l12'] - .15, 'dissolve'], ['S10', H['l14'] - .2, 'dissolve'], ['S11', H['l16'] - .2, 'dissolve'], ['S12', H['l18'] - .3, 'dissolve']]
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
