"""El único reloj de la película: duración real de cada frase + pausas -> timeline.json (L, DUR, subs) y subtitulos.srt.
Los planos (src/shots.js) y la música (mix.py) leen L, así que todo se acomoda si la voz cambia."""
import json, os
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pausa después, [(subtítulo con *palabras clave* y | para saltar de línea, inicio, fin)])  inicio y fin: fracción de la frase
SCRIPT = [
    ('l1', 0.45, [('Israel lloró|*veinte años*.', 0, 0.34), ('¿Sabes qué nombre|le puso *Samuel*', 0.34, 0.76), ('a *esta piedra*?', 0.76, 1)]),
    ('l2', 0.45, [('El pueblo se había|*alejado de Dios*,', 0, 0.62), ('y quería *volver*.', 0.62, 1)]),
    ('l3', 0.45, [('Samuel los reunió|en *Mizpa*,', 0, 0.6), ('y *oraron juntos*.', 0.6, 1)]),
    ('l4', 0.5, [('Entonces llegó|el *ejército enemigo*.', 0, 0.6), ('Y tuvieron *miedo*.', 0.6, 1)]),
    ('l5', 0.75, [('Samuel no dejó|de *orar*.', 0, 0.48), ('*Clamó a Dios*|por ellos.', 0.48, 1)]),
    ('l6', 0.75, [('Y el cielo *tronó*.', 0, 1)]),
    ('l7', 0.45, [('El enemigo|se *confundió*, y huyó.', 0, 1)]),
    ('l8', 0.45, [('Entonces Samuel|levantó *una piedra*,', 0, 0.6), ('y la llamó|*Ebenezer*.', 0.6, 1)]),
    ('l9', 0.65, [('Significa:', 0, 0.28), ('*hasta aquí*|nos ayudó *Dios*.', 0.28, 1)]),
    ('l10', 0.9, [('¿Hasta dónde|te ayudó *a ti*', 0, 0.66), ('*este año*?', 0.66, 1)]),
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
