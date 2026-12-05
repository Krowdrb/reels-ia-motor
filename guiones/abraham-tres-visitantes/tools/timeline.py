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
# (id, pause after, subtitle with *keywords*). Silencios reales: tras l07 (antes de «¿Dónde está Sara?» y la promesa) y tras l12 (tras «¿Por qué se ha reído Sara?»).
SCRIPT = [
    ('l01', .05, '*Abraham*, con *noventa y nueve años*,'), ('l02', .3, '*corrió* hacia *tres desconocidos*.'),
    ('l03', .2, 'Yo estaba con él, a su *puerta*.'), ('l04', .3, 'Se postró y les ofreció *agua*.'),
    ('l05', .05, 'Pidió *panes* a Sara'), ('l06', .25, 'y *corrió* por un *becerro*.'),
    ('l07', 1.5, '*De pie*, bajo el árbol, los vio comer.'), ('l08', .3, 'Preguntaron: «*¿Dónde está Sara?*»'),
    ('l09', .3, '«El año que viene, Sara tendrá *un hijo*».'), ('l10', .05, 'Tras la puerta, Sara *se rió* por dentro:'),
    ('l11', .3, 'tenía *noventa años*.'), ('l12', 1.5, '«¿Por qué *se ha reído* Sara?'),
    ('l13', .4, '*¿Hay para Dios alguna cosa difícil?*»'), ('l14', .1, 'Con *miedo*, negó: «No me reí».'),
    ('l15', .4, '«Sí, *te has reído*».'), ('l16', .3, '*Corrió a servir*… y oyó *la promesa*.'),
    ('l17', .2, '¿Le confías a Dios *lo difícil*?'), ('l18', .7, 'Escribe *AMÉN*.'),
]
t = .2; L = {}; H = {}
for i, p, s in SCRIPT:
    L[i] = {'at': round(t, 3), 'dur': dur[i]}; H[i] = round(t, 3); t += dur[i] + p
DUR = round(t, 2)
e = lambda i: H[i] + dur[i]
# Momentos clave, sobre la voz real (posiciones de palabra estimadas dentro de cada línea)
H.update(titulo=.3, levanta=round(H['l01'] + .95, 3), corre=round(H['l02'] + .05, 3), agua=round(H['l04'] + 1.45, 3), sara1=round(H['l05'] + .75, 3),
         becerro=round(H['l06'] + .85, 3), comer=round(H['l07'] + 1.6, 3), donde=round(H['l08'] + .85, 3), hijo=round(H['l09'] + 1.6, 3),
         rio=round(H['l10'] + 1.45, 3), noventa=round(H['l11'] + .3, 3), enciende=round(H['l13'] + .45, 3), nome=round(H['l14'] + 1.1, 3), reido=H['l15'],
         promesa=round(H['l16'] + 1.6, 3), cta=H['l17'], escribe=H['l18'], silencio1=round(e('l07'), 3), silencio2=round(e('l12'), 3))
# Planos (12): S1 puerta desde dentro · S2 encinar · S3 se postra · S4 panes y becerro · S5 bajo el árbol (silencio 1) · S6 «¿Dónde está Sara?» ·
# S7 la promesa · S8 detrás de la puerta · S9 «¿Por qué se ha reído…?» (silencio 2) · S10 la tienda se enciende · S11 «No me reí» · S12 contraplano en oro
SHOTS = [['S1', 0, 'cut'], ['S2', H['l03'] - .25, 'cut'], ['S3', H['l04'] - .2, 'dissolve'], ['S4', H['l05'] - .12, 'cut'], ['S5', H['l07'] - .15, 'dissolve'],
         ['S6', e('l07') + 1.25, 'cut'], ['S7', H['l09'] - .2, 'dissolve'], ['S8', H['l10'] - .3, 'cut'], ['S9', H['l12'] - .3, 'cut'], ['S10', H['l13'] - .12, 'cut'],
         ['S11', H['l14'] - .3, 'dissolve'], ['S12', H['l16'] - .3, 'dissolve']]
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
