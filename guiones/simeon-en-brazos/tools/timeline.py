"""El único reloj de la película: duración real de cada frase + pausas -> timeline.json (L, DUR, subs) y subtitulos.srt.
Los planos (src/shots.js) y la música (mix.py) leen L, así que todo se acomoda si la voz cambia."""
import json, os
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pausa después, [(subtítulo con *palabras clave* y | para saltar de línea, inicio, fin)])  inicio y fin: fracción de la frase
SCRIPT = [
    ('l1', 0.4, [('Jesús tenía unos|*cuarenta días*', 0, 0.36), ('cuando un hombre dijo:|ya puedo *morir en paz*.', 0.36, 0.82), ('¿Sabes *por qué*?', 0.82, 1)]),
    ('l2', 0.45, [('Se llamaba|*Simeón*.', 0, 0.44), ('Era justo,|y *esperaba*.', 0.44, 1)]),
    ('l3', 0.45, [('*El Espíritu Santo*|le había prometido', 0, 0.5), ('que no moriría|sin ver *al Mesías*.', 0.5, 1)]),
    ('l4', 0.45, [('*Ese día*, el Espíritu', 0, 0.52), ('lo llevó *al templo*.', 0.52, 1)]),
    ('l5', 0.65, [('Entre la gente venían|*María y José*,', 0, 0.44), ('con *un niño*', 0.44, 0.62), ('y una ofrenda sencilla:|*dos aves*.', 0.62, 1)]),
    ('l6', 0.55, [('Simeón lo tomó', 0, 0.46), ('*en sus brazos*.', 0.46, 1)]),
    ('l7', 0.65, [('Y dijo:', 0, 0.2), ('mis ojos han visto|*tu salvación*.', 0.2, 1)]),
    ('l8', 0.55, [('No vio un ejército|ni un trono.', 0, 0.62), ('*Vio un bebé*.', 0.62, 1)]),
    ('l9', 0.9, [('¿Y tú, qué estás', 0, 0.5), ('*esperando ver*?', 0.5, 1)]),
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
