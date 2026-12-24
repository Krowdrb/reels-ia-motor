"""El único reloj de la película: duración real de cada frase + pausas -> timeline.json (L, DUR, subs) y subtitulos.srt.
Los planos (src/shots.js) y la música (mix.py) leen L, así que todo se acomoda si la voz cambia."""
import json, os
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pausa después, [(subtítulo con *palabras clave* y | para saltar de línea, inicio, fin)])  inicio y fin: fracción de la frase
SCRIPT = [
    ('l1', 0.45, [('Dios dijo que *no*|a *siete hermanos*.', 0, 0.55), ('¿Sabes a quién|*nadie llamó*?', 0.55, 1)]),
    ('l2', 0.45, [('El profeta *Samuel*|llegó a Belén', 0, 0.56), ('para ungir|a *un rey*.', 0.56, 1)]),
    ('l3', 0.45, [('Vio al *mayor*,|tan alto,', 0, 0.6), ('y pensó: *es él*.', 0.6, 1)]),
    ('l4', 0.55, [('Pero *Dios* le dijo:', 0, 0.3), ('tú miras|la *apariencia*.', 0.3, 0.64), ('Yo miro|*el corazón*.', 0.64, 1)]),
    ('l5', 0.75, [('*Uno por uno*|pasaron los siete.', 0, 0.62), ('Y *ninguno* era.', 0.62, 1)]),
    ('l6', 0.45, [('¿No tienes|*más hijos*?', 0, 0.3), ('Falta *el menor*,|dijo su padre.', 0.3, 0.68), ('Está con las *ovejas*.', 0.68, 1)]),
    ('l7', 0.55, [('Entonces trajeron|a *David*.', 0, 0.5), ('Y Dios dijo:|*es él*.', 0.5, 1)]),
    ('l8', 0.55, [('Samuel lo *ungió*|con aceite,', 0, 0.5), ('delante de todos|*sus hermanos*.', 0.5, 1)]),
    ('l9', 0.9, [('¿Sientes que|*nadie te ve*?', 0, 0.55), ('*Dios* sí te mira.', 0.55, 1)]),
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
