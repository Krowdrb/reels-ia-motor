"""El único reloj de la película: duración real de cada frase + pausas -> timeline.json (L, DUR, subs) y subtitulos.srt.
Los planos (src/shots.js) y la música (mix.py) leen L, así que todo se acomoda si la voz cambia."""
import json, os
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pausa después, [(subtítulo con *palabras clave* y | para saltar de línea, inicio, fin)])  inicio y fin: fracción de la frase
SCRIPT = [
    ('l1', 0.4, [('La *primera cuna*|de Jesús', 0, 0.36), ('fue un *comedero*|de animales.', 0.36, 0.74), ('¿Sabes *por qué*?', 0.74, 1)]),
    ('l2', 0.4, [('*María y José*', 0, 0.36), ('llegan a *Belén*|por un censo.', 0.36, 1)]),
    ('l3', 0.75, [('Pero en el mesón', 0, 0.42), ('*no hay lugar*|para ellos.', 0.42, 1)]),
    ('l4', 0.55, [('Esa noche|*nace Jesús*.', 0, 0.31), ('María lo envuelve|en pañales', 0.31, 0.64), ('y lo acuesta|en *el pesebre*.', 0.64, 1)]),
    ('l5', 0.45, [('Cerca, *la gloria|del Señor*', 0, 0.46), ('rodea de luz|a unos *pastores*.', 0.46, 1)]),
    ('l6', 0.65, [('*No teman*:', 0, 0.27), ('hoy les ha nacido|*un Salvador*.', 0.27, 1)]),
    ('l7', 0.55, [('*Corren*…', 0, 0.36), ('y *lo encuentran*.', 0.36, 1)]),
    ('l8', 0.55, [('En el mesón|*no hubo lugar*.', 0, 0.6), ('¿Y en *tu casa*?', 0.6, 1)]),
    ('l9', 0.85, [('Si esta noche|le *abres la puerta*,', 0, 0.62), ('escribe *amén*.', 0.62, 1)]),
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
