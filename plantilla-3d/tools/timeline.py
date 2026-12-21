"""El único reloj de la película: duración real de cada frase + pausas -> timeline.json (L, DUR, subs) y subtitulos.srt.
Los planos (src/shots.js) y la música (mix.py) leen L, así que todo se acomoda si la voz cambia."""
import json, os
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pausa después, [(subtítulo con *palabras clave* y | para saltar de línea, inicio, fin)])  inicio y fin: fracción de la frase
SCRIPT = [
    ('l1', .35, [('Llovió *cuarenta días*.', 0, .30), ('¿Pero sabes|*cuánto tiempo*', .30, .62), ('estuvo *Noé*|dentro del arca?', .62, 1)]),
    ('l2', .45, [('Las aguas cubrieron|la tierra', 0, .52), ('*ciento cincuenta días*.', .52, 1)]),
    ('l3', .50, [('Noé *esperó*…', 0, .36), ('y soltó *una paloma*.', .36, 1)]),
    ('l4', .45, [('Y volvió con', 0, .40), ('una *hoja de olivo*.', .40, 1)]),
    ('l5', .65, [('Pero *no salió*…', 0, .36), ('hasta que *Dios*|le dijo: *sal*.', .36, 1)]),
    ('l6', .60, [('*Un año*|*y diez días*.', 0, 1)]),
    ('l7', .90, [('¿Cuánto llevas', 0, .38), ('*esperando tú*?', .38, 1)]),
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
