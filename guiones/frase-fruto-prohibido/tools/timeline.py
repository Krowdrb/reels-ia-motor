"""El único reloj de la película: duración real de cada frase + pausas -> timeline.json (L, DUR, subs) y subtitulos.srt.
Los planos (src/shots.js) y la música (mix.py) leen L, así que todo se acomoda si la voz cambia."""
import json, os
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pausa después, [(subtítulo con *palabras clave* y | para saltar de línea, inicio, fin)])  inicio y fin: fracción de la frase
SCRIPT = [
    ('l1', 0.45, [('El *fruto prohibido*|no era una *manzana*.', 0.0, 0.679), ('¿Entonces|*qué era*?', 0.679, 1)]),
    ('l2', 0.6, [('La Biblia *nunca lo dice*.', 0.0, 1)]),
    ('l3', 0.45, [('Dios les dio|*los árboles* del huerto.', 0.0, 0.679), ('Todos, *menos uno*.', 0.679, 1)]),
    ('l4', 0.5, [('Y *justo ese*|fue el que miraron.', 0.0, 1)]),
    ('l5', 0.7, [('*Eva* comió,', 0.0, 0.385), ('y le dio a *Adán*.', 0.385, 1)]),
    ('l6', 0.6, [('Se les *abrieron los ojos*,', 0.0, 0.595), ('y *se escondieron*.', 0.595, 1)]),
    ('l7', 0.5, [('La *manzana* llegó|siglos después,', 0.0, 0.681), ('en *los cuadros*.', 0.681, 1)]),
    ('l8', 0.8, [('¿Qué *te tienta más*,', 0.0, 0.388), ('solo porque|*no puedes tenerlo*?', 0.388, 1)]),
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
