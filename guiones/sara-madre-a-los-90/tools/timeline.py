"""El único reloj de la película: duración real de cada frase + pausas -> timeline.json (L, DUR, subs) y subtitulos.srt.
Los planos (src/shots.js) y la música (mix.py) leen L, así que todo se acomoda si la voz cambia."""
import json, os
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pausa después, [(subtítulo con *palabras clave* y | para saltar de línea, inicio, fin)])  inicio y fin: fracción de la frase
SCRIPT = [
    ('l1', 0.4, [('*Sara* tenía|*noventa años*', 0, 0.29), ('y todavía|no era *madre*.', 0.29, 0.54), ('¿Sabes *por qué*|su hijo se llamó *risa*?', 0.54, 1)]),
    ('l2', 0.45, [('*Dios* le prometió|un hijo a *Abraham*.', 0, 0.55), ('Él se postró…', 0.55, 0.79), ('y *se rio*.', 0.79, 1)]),
    ('l3', 0.45, [('*Sara* lo oyó|en la tienda,', 0, 0.52), ('y también *se rio*.', 0.52, 1)]),
    ('l4', 0.75, [('Para ellos,', 0, 0.32), ('ya era|*demasiado tarde*.', 0.32, 1)]),
    ('l5', 0.55, [('Pero *Dios cumplió*', 0, 0.5), ('lo que había dicho.', 0.5, 1)]),
    ('l6', 0.5, [('*Al año siguiente*,', 0, 0.38), ('Sara tenía a *su hijo*|en brazos.', 0.38, 1)]),
    ('l7', 0.5, [('Lo llamaron *Isaac*,', 0, 0.45), ('que significa: *él ríe*.', 0.45, 1)]),
    ('l8', 0.65, [('Y *Sara* dijo:', 0, 0.36), ('Dios me ha|*hecho reír*.', 0.36, 1)]),
    ('l9', 0.9, [('¿Qué *promesa*', 0, 0.42), ('sigues esperando *tú*?', 0.42, 1)]),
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
