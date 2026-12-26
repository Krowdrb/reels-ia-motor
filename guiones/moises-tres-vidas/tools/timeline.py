"""El único reloj de la película: duración real de cada frase + pausas -> timeline.json (L, DUR, subs) y subtitulos.srt.
Los planos (src/shots.js) y la música (mix.py) leen L, así que todo se acomoda si la voz cambia."""
import json, os
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pausa después, [(subtítulo con *palabras clave* y | para saltar de línea, inicio, fin)])  inicio y fin: fracción de la frase
SCRIPT = [
    ('l1', 0.45, [('*Moisés* vivió|*ciento veinte años*.', 0, 0.52), ('¿Sabes *a qué edad*|lo llamó Dios?', 0.52, 1)]),
    ('l2', 0.45, [('Los *primeros cuarenta*', 0, 0.38), ('creció en Egipto,|en *la casa del faraón*.', 0.38, 1)]),
    ('l3', 0.5, [('Un día *mató a un hombre*', 0, 0.42), ('por defender a otro,|y *huyó*.', 0.42, 1)]),
    ('l4', 0.5, [('Los *siguientes cuarenta*,', 0, 0.46), ('cuidó *ovejas*|en el desierto.', 0.46, 1)]),
    ('l5', 0.75, [('Hasta que vio|una *zarza* que ardía,', 0, 0.62), ('y *no se consumía*.', 0.62, 1)]),
    ('l6', 0.6, [('Y Dios lo llamó|por *su nombre*:', 0, 0.56), ('*Moisés, Moisés*.', 0.56, 1)]),
    ('l7', 0.6, [('Ya tenía *ochenta años*.', 0, 1)]),
    ('l8', 0.55, [('Y los *últimos cuarenta*,', 0, 0.33), ('caminó con|*todo un pueblo*,', 0.33, 0.64), ('hacia la|*tierra prometida*.', 0.64, 1)]),
    ('l9', 0.5, [('Para Dios,|*no era tarde*.', 0, 1)]),
    ('l10', 0.9, [('Y tú, ¿para qué crees|que *ya es tarde*?', 0, 1)]),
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
