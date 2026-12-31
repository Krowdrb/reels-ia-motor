"""El único reloj de la película: duración real de cada frase + pausas -> timeline.json (L, DUR, subs) y subtitulos.srt.
Los planos (src/shots.js) y la música (mix.py) leen L, así que todo se acomoda si la voz cambia."""
import json, os
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pausa después, [(subtítulo con *palabras clave* y | para saltar de línea, inicio, fin)])  inicio y fin: fracción de la frase
SCRIPT = [
    ('l1', 0.45, [('*Leche y miel* aparece|unas *veinte veces*', 0.0, 0.528), ('en la Biblia.', 0.528, 0.708), ('¿Eran *ríos de verdad*?', 0.708, 1)]),
    ('l2', 0.45, [('*Moisés* cuidaba ovejas|en el desierto.', 0.0, 1)]),
    ('l3', 0.65, [('Vio una *zarza* que ardía,', 0.0, 0.6), ('y *no se quemaba*.', 0.6, 1)]),
    ('l4', 0.55, [('Desde ahí, *Dios* le habló|de una tierra *buena y ancha*.', 0.0, 1)]),
    ('l5', 0.4, [('*Leche*, porque había pasto|para los rebaños.', 0.0, 1)]),
    ('l6', 0.5, [('*Miel*, porque había|flores y frutos.', 0.0, 1)]),
    ('l7', 0.55, [('No eran ríos.', 0.0, 0.232), ('Era una forma de decir:|*aquí no falta nada*.', 0.232, 1)]),
    ('l8', 0.4, [('Está en *Éxodo*|tres, ocho.', 0.0, 1)]),
    ('l9', 0.8, [('¿Cuál es *tu tierra|prometida*?', 0.0, 1)]),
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
