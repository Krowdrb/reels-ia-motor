"""El único reloj de la película: duración real de cada frase + pausas -> timeline.json (L, DUR, subs) y subtitulos.srt.
Los planos (src/shots.js) y la música (mix.py) leen L, así que todo se acomoda si la voz cambia."""
import json, os
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pausa después, [(subtítulo con *palabras clave* y | para saltar de línea, inicio, fin)])  inicio y fin: fracción de la frase
SCRIPT = [
    ('l1', 0.45, [('Un gobernador|se lavó *las manos*', 0.0, 0.431), ('hace *dos mil años*.', 0.431, 0.681), ('¿Por qué|*lo repites tú*?', 0.681, 1)]),
    ('l2', 0.35, [('Se llamaba|*Poncio Pilato*.', 0.0, 1)]),
    ('l3', 0.5, [('Tenía delante a *Jesús*,', 0.0, 0.407), ('y no encontraba en él|*nada malo*.', 0.407, 1)]),
    ('l4', 0.45, [('Pero la multitud|gritaba *cada vez más*.', 0.0, 1)]),
    ('l5', 0.7, [('Entonces pidió *agua*,', 0.0, 0.351), ('y se lavó las manos|*delante de todos*.', 0.351, 1)]),
    ('l6', 0.6, [('*Soy inocente*, dijo.', 0.0, 0.594), ('Y *lo entregó*.', 0.594, 1)]),
    ('l7', 0.5, [('El agua limpió *sus manos*.', 0.0, 0.446), ('La decisión|siguió siendo *suya*.', 0.446, 1)]),
    ('l8', 0.4, [('Está en *Mateo*|veintisiete, veinticuatro.', 0.0, 1)]),
    ('l9', 0.7, [('¿Alguna vez|te lavaste *las manos*?', 0.0, 0.673), ('Escribe *sí* o *no*.', 0.673, 1)]),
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
