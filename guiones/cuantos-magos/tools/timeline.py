"""El único reloj de la película: duración real de cada frase + pausas -> timeline.json (L, DUR, subs) y subtitulos.srt.
Los planos (src/shots.js) y la música (mix.py) leen L, así que todo se acomoda si la voz cambia."""
import json, os
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pausa después, [(subtítulo con *palabras clave* y | para saltar de línea, inicio, fin)])  inicio y fin: fracción de la frase
SCRIPT = [
    ('l1', 0.45, [('Todos cuentan|*tres magos*.', 0, 0.46), ('Pero, ¿sabes cuántos|dice la *Biblia*?', 0.46, 1)]),
    ('l2', 0.45, [('Mateo solo escribe|que venían de *Oriente*,', 0, 0.58), ('porque vieron|una *estrella*.', 0.58, 1)]),
    ('l3', 0.45, [('En *Jerusalén*|preguntaron', 0, 0.46), ('por el *rey*|que había nacido.', 0.46, 1)]),
    ('l4', 0.7, [('Y la *estrella*|fue delante de ellos,', 0, 0.54), ('hasta detenerse|sobre *una casa*.', 0.54, 1)]),
    ('l5', 0.5, [('Allí vieron al *niño*|con María.', 0, 0.62), ('Y *se arrodillaron*.', 0.62, 1)]),
    ('l6', 0.5, [('Abrieron sus *tesoros*:', 0, 0.45), ('*oro*, *incienso*,|y *mirra*.', 0.45, 1)]),
    ('l7', 0.55, [('*Tres regalos*.', 0, 0.17), ('De ahí viene|la idea de *los tres*.', 0.17, 0.53), ('Pero cuántos eran,|*Mateo no lo dice*.', 0.53, 1)]),
    ('l8', 0.9, [('Y tú, ¿qué|le *regalarías* hoy?', 0, 1)]),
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
