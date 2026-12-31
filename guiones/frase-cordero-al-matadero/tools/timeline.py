"""El único reloj de la película: duración real de cada frase + pausas -> timeline.json (L, DUR, subs) y subtitulos.srt.
Los planos (src/shots.js) y la música (mix.py) leen L, así que todo se acomoda si la voz cambia."""
import json, os
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pausa después, [(subtítulo con *palabras clave* y | para saltar de línea, inicio, fin)])  inicio y fin: fracción de la frase
SCRIPT = [
    ('l1', 0.45, [('Un hombre leyó|esta frase *en su carro*', 0.0, 0.514), ('y *no la entendió*.', 0.514, 0.75), ('¿*De quién* hablaba?', 0.75, 1)]),
    ('l2', 0.45, [('Venía de *Etiopía*,|y leía al profeta *Isaías*.', 0.0, 1)]),
    ('l3', 0.4, [('Como *cordero*|fue llevado al *matadero*,', 0.0, 1)]),
    ('l4', 0.65, [('y *no abrió* su boca.', 0.0, 1)]),
    ('l5', 0.5, [('*Felipe* corrió hasta el carro:|¿entiendes *lo que lees*?', 0.0, 1)]),
    ('l6', 0.5, [('¿Y cómo voy a entender,|si *nadie me explica*?', 0.0, 1)]),
    ('l7', 0.6, [('Entonces *Felipe* subió,', 0.0, 0.524), ('y le habló de *Jesús*.', 0.524, 1)]),
    ('l8', 0.4, [('Está en *Isaías* cincuenta y tres,', 0.0, 0.653), ('y en *Hechos* ocho.', 0.653, 1)]),
    ('l9', 0.8, [('¿Quién *te explicó* a ti|la Biblia por primera vez?', 0.0, 1)]),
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
