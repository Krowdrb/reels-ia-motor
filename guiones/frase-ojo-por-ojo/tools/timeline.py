"""El único reloj de la película: duración real de cada frase + pausas -> timeline.json (L, DUR, subs) y subtitulos.srt.
Los planos (src/shots.js) y la música (mix.py) leen L, así que todo se acomoda si la voz cambia."""
import json, os
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pausa después, [(subtítulo con *palabras clave* y | para saltar de línea, inicio, fin)])  inicio y fin: fracción de la frase
SCRIPT = [
    ('l1', 0.45, [('*Ojo por ojo*|no era una orden de *venganza*.', 0.0, 0.661), ('Era *otra cosa*. ¿Cuál?', 0.661, 1)]),
    ('l2', 0.5, [('Mucho antes,|un hombre llamado *Lamec*', 0.0, 0.522), ('presumía de *matar*|por una herida.', 0.522, 1)]),
    ('l3', 0.35, [('La ley de Moisés|puso *un límite*:', 0.0, 1)]),
    ('l4', 0.6, [('ojo por ojo,|diente por diente.', 0.0, 0.674), ('*No más* que eso.', 0.674, 1)]),
    ('l5', 0.5, [('Siglos después,|en un monte,', 0.0, 0.583), ('*Jesús* fue *más lejos*.', 0.583, 1)]),
    ('l6', 0.7, [('A quien te golpee|en una mejilla,', 0.0, 0.6), ('ponle *también la otra*.', 0.6, 1)]),
    ('l7', 0.45, [('Está en *Éxodo* veintiuno', 0.0, 0.575), ('y en *Mateo* cinco.', 0.575, 1)]),
    ('l8', 0.8, [('¿Qué te cuesta más:|*cobrar* o *perdonar*?', 0.0, 1)]),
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
