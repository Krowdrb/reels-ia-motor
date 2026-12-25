"""El único reloj de la película: duración real de cada frase + pausas -> timeline.json (L, DUR, subs) y subtitulos.srt.
Los planos (src/shots.js) y la música (mix.py) leen L, así que todo se acomoda si la voz cambia."""
import json, os
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pausa después, [(subtítulo con *palabras clave* y | para saltar de línea, inicio, fin)])  inicio y fin: fracción de la frase
SCRIPT = [
    ('l1', 0.45, [('*Elías* mojó la leña', 0, 0.23), ('con *doce cántaros*|de agua,', 0.23, 0.51), ('antes de|*pedir fuego*.', 0.51, 0.76), ('¿Sabes *por qué*?', 0.76, 1)]),
    ('l2', 0.5, [('En el *Carmelo*|estaba solo,', 0, 0.36), ('frente a *450*|profetas de Baal.', 0.36, 1)]),
    ('l3', 0.75, [('Ellos clamaron desde|la *mañana* hasta la *tarde*.', 0, 0.64), ('Y *nadie* respondió.', 0.64, 1)]),
    ('l4', 0.5, [('Entonces Elías|levantó un altar', 0, 0.40), ('con *doce piedras*,', 0.40, 0.66), ('y cavó|una *zanja*.', 0.66, 1)]),
    ('l5', 0.7, [('*Cuatro* cántaros.', 0, 0.30), ('*Otra vez*.', 0.30, 0.49), ('Y *otra vez*.', 0.49, 0.69), ('El agua llenó|la *zanja*.', 0.69, 1)]),
    ('l6', 0.75, [('Luego oró:', 0, 0.36), ('*respóndeme*, Señor.', 0.36, 1)]),
    ('l7', 0.5, [('Y cayó *fuego*|del cielo.', 0, 0.32), ('Quemó la leña,|las *piedras*,', 0.32, 0.65), ('y hasta|secó *el agua*.', 0.65, 1)]),
    ('l8', 0.6, [('Así, *nadie*|pudo dudar', 0, 0.48), ('de *quién*|había respondido.', 0.48, 1)]),
    ('l9', 0.9, [('Y tú, ¿qué le estás|*pidiendo*?', 0, 1)]),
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
