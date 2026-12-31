"""El único reloj de la película: duración real de cada frase + pausas -> timeline.json (L, DUR, subs) y subtitulos.srt.
Los planos (src/shots.js) y la música (mix.py) leen L, así que todo se acomoda si la voz cambia."""
import json, os
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pausa después, [(subtítulo con *palabras clave* y | para saltar de línea, inicio, fin)])  inicio y fin: fracción de la frase
SCRIPT = [
    ('l1', 0.45, [('*Una gota en el océano*|no está en la Biblia.', 0.0, 0.573), ('Pero hay *otra gota*.|¿Dónde caía?', 0.573, 1)]),
    ('l2', 0.45, [('El pueblo de *Israel*|estaba lejos de su casa,', 0.0, 0.688), ('y se sentía *pequeño*.', 0.688, 1)]),
    ('l3', 0.45, [('Entonces|el profeta *Isaías* escribió:', 0.0, 1)]),
    ('l4', 0.65, [('las *naciones* son|como la *gota*', 0.0, 0.604), ('que cae de *un cubo*.', 0.604, 1)]),
    ('l5', 0.5, [('Como *polvo*|en una balanza.', 0.0, 1)]),
    ('l6', 0.45, [('No decía que *tú*|fueras poca cosa.', 0.0, 1)]),
    ('l7', 0.6, [('Decía que lo que *te asusta*', 0.0, 0.553), ('es pequeño|para *Dios*.', 0.553, 1)]),
    ('l8', 0.4, [('Está en *Isaías*|cuarenta, quince.', 0.0, 1)]),
    ('l9', 0.8, [('¿Qué *gota*|te parece hoy *un océano*?', 0.0, 1)]),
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
