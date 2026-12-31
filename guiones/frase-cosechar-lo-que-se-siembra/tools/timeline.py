"""El único reloj de la película: duración real de cada frase + pausas -> timeline.json (L, DUR, subs) y subtitulos.srt.
Los planos (src/shots.js) y la música (mix.py) leen L, así que todo se acomoda si la voz cambia."""
import json, os
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pausa después, [(subtítulo con *palabras clave* y | para saltar de línea, inicio, fin)])  inicio y fin: fracción de la frase
SCRIPT = [
    ('l1', 0.45, [('*Una semilla* puede|darte *cien*.', 0.0, 0.475), ('¿Y si la que sembraste|era *mala*?', 0.475, 1)]),
    ('l2', 0.45, [('*Pablo* lo escribió|en una carta', 0.0, 0.536), ('a las iglesias de *Galacia*:', 0.536, 1)]),
    ('l3', 0.6, [('lo que cada uno *siembre*,|eso va a *cosechar*.', 0.0, 1)]),
    ('l4', 0.5, [('Nadie siembra *espinos*|y recoge *trigo*.', 0.0, 1)]),
    ('l5', 0.6, [('Pero casi nadie recuerda|*lo que sigue*:', 0.0, 1)]),
    ('l6', 0.4, [('no nos cansemos|de *hacer el bien*,', 0.0, 1)]),
    ('l7', 0.6, [('porque *a su tiempo*|vamos a *cosechar*.', 0.0, 1)]),
    ('l8', 0.4, [('Está en *Gálatas* seis,', 0.0, 0.525), ('del siete al nueve.', 0.525, 1)]),
    ('l9', 0.8, [('¿Qué estás *sembrando*|tú hoy?', 0.0, 1)]),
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
