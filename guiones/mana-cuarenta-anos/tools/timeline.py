"""El único reloj de la película: duración real de cada frase + pausas -> timeline.json (L, DUR, subs) y subtitulos.srt.
Los planos (src/shots.js) y la música (mix.py) leen L, así que todo se acomoda si la voz cambia."""
import json, os
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pausa después, [(subtítulo con *palabras clave* y | para saltar de línea, inicio, fin)])  inicio y fin: fracción de la frase
SCRIPT = [
    ('l1', 0.4, [('Israel comió *maná*', 0, 0.29), ('*cuarenta años*.', 0.29, 0.5), ('¿Sabes *qué pasaba*|si lo guardabas?', 0.5, 1)]),
    ('l2', 0.5, [('En el *desierto*|no había pan,', 0, 0.52), ('y el pueblo|tenía *hambre*.', 0.52, 1)]),
    ('l3', 0.45, [('Una mañana, cuando|se levantó *el rocío*,', 0, 0.58), ('el suelo quedó|*cubierto*.', 0.58, 1)]),
    ('l4', 0.45, [('Preguntaron:|*¿qué es esto?*', 0, 0.55), ('Y lo llamaron|*maná*.', 0.55, 1)]),
    ('l5', 0.45, [('Cada uno recogía|lo de *un día*,', 0, 0.56), ('y *a nadie*|le faltaba.', 0.56, 1)]),
    ('l6', 0.7, [('Pero si *lo guardaban*,', 0, 0.48), ('amanecía con|*gusanos*.', 0.48, 1)]),
    ('l7', 0.5, [('Solo el *sexto día*|recogían *el doble*,', 0, 0.56), ('para descansar|*el séptimo*.', 0.56, 1)]),
    ('l8', 0.65, [('*Dios* les enseñaba|a *confiar*,', 0, 0.55), ('*un día*|a la vez.', 0.55, 1)]),
    ('l9', 0.9, [('¿Qué te preocupa', 0, 0.45), ('*hoy* de *mañana*?', 0.45, 1)]),
]
t = .15; L = {}; subs = []
for i, p, cs in SCRIPT:
    d = dur[i]; L[i] = {'at': round(t, 3), 'dur': d}
    for x, a, b in cs: subs.append({'a': round(max(0, t + d * a - .03), 3), 'b': round(t + d * b + (p * .8 if b == 1 else -.03), 3), 'lines': x.split('|')})
    t += d + p
DUR = round(t, 2)
json.dump({'DUR': DUR, 'L': L, 'subs': subs}, open(os.path.join(F, 'timeline.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
def ts(x): return f'{int(x // 3600):02}:{int(x % 3600 // 60):02}:{x % 60:06.3f}'.replace('.', ',')
with open(os.path.join(F, 'subtitulos.srt'), 'w', encoding='utf-8') as f:
    for n, s in enumerate(subs, 1): f.write(f"{n}\n{ts(s['a'])} --> {ts(s['b'])}\n{' '.join(s['lines']).replace('*', '')}\n\n")
print('DUR', DUR)
