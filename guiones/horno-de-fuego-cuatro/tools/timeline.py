"""El único reloj de la película: duración real de cada frase + pausas -> timeline.json (L, DUR, subs) y subtitulos.srt.
Los planos (src/shots.js) y la música (mix.py) leen L, así que todo se acomoda si la voz cambia."""
import json, os
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pausa después, [(subtítulo con *palabras clave* y | para saltar de línea, inicio, fin)])  inicio y fin: fracción de la frase
SCRIPT = [
    ('l1', 0.45, [('Echaron a *tres hombres*|a este horno.', 0, 0.54), ('¿Por qué el rey|contó *cuatro*?', 0.54, 1)]),
    ('l2', 0.4, [('Nabucodonosor hizo', 0, 0.36), ('una *estatua de oro*|de *27 metros*.', 0.36, 1)]),
    ('l3', 0.45, [('Cuando sonaba|*la música*,', 0, 0.46), ('todos *se arrodillaban*.', 0.46, 1)]),
    ('l4', 0.55, [('Todos, menos *tres*.', 0, 1)]),
    ('l5', 0.55, [('Le dijeron al rey:|*nuestro Dios*', 0, 0.34), ('*puede librarnos*.', 0.34, 0.54), ('*Y si no*, tampoco|la adoraremos.', 0.54, 1)]),
    ('l6', 0.75, [('Calentaron el horno|*siete veces más*,', 0, 0.58), ('y los echaron *atados*.', 0.58, 1)]),
    ('l7', 0.5, [('Pero el rey|*se levantó*, asustado:', 0, 0.42), ('veo *cuatro*, *sueltos*,', 0.42, 0.72), ('en medio del fuego.', 0.72, 1)]),
    ('l8', 0.6, [('Y ninguno *se quemaba*.', 0, 1)]),
    ('l9', 0.5, [('*Salieron*, y ni siquiera', 0, 0.52), ('*olían a humo*.', 0.52, 1)]),
    ('l10', 0.9, [('¿Qué *fuego*|estás cruzando *tú*?', 0, 1)]),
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
