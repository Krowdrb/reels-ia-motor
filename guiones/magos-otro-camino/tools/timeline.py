"""El único reloj de la película: duración real de cada frase + pausas -> timeline.json (L, DUR, subs) y subtitulos.srt.
Los planos (src/shots.js) y la música (mix.py) leen L, así que todo se acomoda si la voz cambia."""
import json, os
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pausa después, [(subtítulo con *palabras clave* y | para saltar de línea, inicio, fin)])  inicio y fin: fracción de la frase
SCRIPT = [
    ('l1', 0.45, [('*Herodes* esperó|a los magos,', 0, 0.36), ('y *nunca volvieron*.', 0.36, 0.60), ('¿Sabes qué|los *detuvo*?', 0.60, 1)]),
    ('l2', 0.45, [('El rey supo que|buscaban a un *niño*,', 0, 0.68), ('y *se turbó*.', 0.68, 1)]),
    ('l3', 0.5, [('Los llamó|*en secreto*,', 0, 0.21), ('y les pidió algo:', 0.21, 0.38), ('cuando lo encuentren,|*avísenme*.', 0.38, 0.67), ('Yo también|quiero *adorarlo*.', 0.67, 1)]),
    ('l4', 0.45, [('Ellos siguieron|la *estrella*,', 0, 0.50), ('y encontraron|al *niño*.', 0.50, 1)]),
    ('l5', 0.85, [('*Se arrodillaron*,', 0, 0.36), ('y le dieron *lo mejor*|que traían.', 0.36, 1)]),
    ('l6', 0.6, [('Pero *en sueños*|recibieron un aviso:', 0, 0.58), ('*no vuelvan*|a Herodes.', 0.58, 1)]),
    ('l7', 0.55, [('Y regresaron|a su tierra', 0, 0.50), ('por *otro camino*.', 0.50, 1)]),
    ('l8', 0.55, [('Después de encontrar|a *Jesús*,', 0, 0.50), ('ya no siguieron|la *misma ruta*.', 0.50, 1)]),
    ('l9', 0.9, [('Y tú, ¿qué *camino*|necesitas cambiar?', 0, 1)]),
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
