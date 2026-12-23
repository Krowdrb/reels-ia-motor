"""El único reloj de la película: duración real de cada frase + pausas -> timeline.json (L, DUR, subs) y subtitulos.srt.
Los planos (src/shots.js) y la música (mix.py) leen L, así que todo se acomoda si la voz cambia."""
import json, os
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pausa después, [(subtítulo con *palabras clave* y | para saltar de línea, inicio, fin)])  inicio y fin: fracción de la frase
SCRIPT = [
    ('l1', 0.4, [('Un hombre debía|*diez mil talentos*,', 0, 0.38), ('y el rey se lo|*perdonó todo*.', 0.38, 0.68), ('¿Sabes *qué hizo*|al salir?', 0.68, 1)]),
    ('l2', 0.45, [('*Pedro* le preguntó|a Jesús:', 0, 0.46), ('¿perdono hasta|*siete veces*?', 0.46, 1)]),
    ('l3', 0.65, [('Y él le respondió:', 0, 0.42), ('hasta *setenta|veces siete*.', 0.42, 1)]),
    ('l4', 0.45, [('Y contó *esta historia*.', 0, 0.3), ('El siervo|*no podía pagar*,', 0.3, 0.58), ('y de rodillas|pidió *paciencia*.', 0.58, 1)]),
    ('l5', 0.5, [('El rey tuvo|*compasión*,', 0, 0.46), ('y le perdonó|*toda la deuda*.', 0.46, 1)]),
    ('l6', 0.4, [('Pero *al salir*,', 0, 0.3), ('encontró a uno que|le debía *cien monedas*.', 0.3, 1)]),
    ('l7', 0.75, [('Y lo mandó|*a la cárcel*.', 0, 1)]),
    ('l8', 0.55, [('*El rey* le dijo:', 0, 0.28), ('¿no debías *perdonar*,|como yo te perdoné?', 0.28, 1)]),
    ('l9', 0.9, [('¿A quién te falta', 0, 0.55), ('*perdonar*?', 0.55, 1)]),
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
