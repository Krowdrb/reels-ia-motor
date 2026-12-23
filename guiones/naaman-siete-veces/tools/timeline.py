"""El único reloj de la película: duración real de cada frase + pausas -> timeline.json (L, DUR, subs) y subtitulos.srt.
Los planos (src/shots.js) y la música (mix.py) leen L, así que todo se acomoda si la voz cambia."""
import json, os
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pausa después, [(subtítulo con *palabras clave* y | para saltar de línea, inicio, fin)])  inicio y fin: fracción de la frase
SCRIPT = [
    ('l1', 0.45, [('*Naamán* se metió', 0, 0.27), ('*siete veces*|en este río.', 0.27, 0.6), ('¿Sabes por qué|*casi se va*?', 0.6, 1)]),
    ('l2', 0.45, [('Era un *general*|que ganaba batallas,', 0, 0.62), ('pero tenía *lepra*.', 0.62, 1)]),
    ('l3', 0.45, [('Una *muchacha cautiva*|habló', 0, 0.5), ('de un *profeta*|en Israel.', 0.5, 1)]),
    ('l4', 0.45, [('Él llegó con|*caballos*, *carros*,', 0, 0.62), ('y mucha *plata*.', 0.62, 1)]),
    ('l5', 0.5, [('Pero Eliseo|*ni salió* a verlo.', 0, 0.38), ('Le mandó decir:|*lávate siete veces*', 0.38, 0.78), ('en el *Jordán*.', 0.78, 1)]),
    ('l6', 0.45, [('Naamán *se enojó*.', 0, 0.44), ('Esperaba|*algo grande*.', 0.44, 1)]),
    ('l7', 0.7, [('Sus siervos|le dijeron:', 0, 0.4), ('si fuera *difícil*,|¿no lo harías?', 0.4, 1)]),
    ('l8', 0.65, [('Entonces *bajó*.', 0, 0.38), ('Y se metió|*siete veces*.', 0.38, 1)]),
    ('l9', 0.65, [('Su piel quedó', 0, 0.42), ('como la de *un niño*.', 0.42, 1)]),
    ('l10', 0.9, [('¿Qué cosa *sencilla*', 0, 0.48), ('te está costando|*hacer*?', 0.48, 1)]),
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
