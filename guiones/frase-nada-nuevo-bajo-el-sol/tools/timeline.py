"""El único reloj de la película: duración real de cada frase + pausas -> timeline.json (L, DUR, subs) y subtitulos.srt.
Los planos (src/shots.js) y la música (mix.py) leen L, así que todo se acomoda si la voz cambia."""
import json, os
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pausa después, [(subtítulo con *palabras clave* y | para saltar de línea, inicio, fin)])  inicio y fin: fracción de la frase
SCRIPT = [
    ('l1', 0.45, [('*Nada nuevo bajo el sol*|tiene más de *dos mil años*.', 0.0, 0.653), ('¿Quién estaba|*tan cansado*?', 0.653, 1)]),
    ('l2', 0.45, [('Un hombre que|lo había *probado todo*.', 0.0, 1)]),
    ('l3', 0.5, [('En la Biblia|lo llaman *el Predicador*.', 0.0, 1)]),
    ('l4', 0.5, [('Miró *el sol*: sale, se pone,|y vuelve a salir.', 0.0, 1)]),
    ('l5', 0.65, [('Miró *los ríos*: corren al mar,', 0.0, 0.547), ('y el mar *nunca se llena*.', 0.547, 1)]),
    ('l6', 0.45, [('Y escribió: *lo que fue*,|eso mismo *será*.', 0.0, 1)]),
    ('l7', 0.6, [('No hay *nada nuevo*|debajo del sol.', 0.0, 1)]),
    ('l8', 0.4, [('Está en *Eclesiastés*|uno, nueve.', 0.0, 1)]),
    ('l9', 0.8, [('¿Qué se repite *siempre*|en tu vida?', 0.0, 1)]),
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
