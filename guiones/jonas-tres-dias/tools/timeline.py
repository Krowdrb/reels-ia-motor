"""El único reloj de la película: duración real de cada frase + pausas -> timeline.json (L, DUR, subs) y subtitulos.srt.
Los planos (src/shots.js) y la música (mix.py) leen L, así que todo se acomoda si la voz cambia."""
import json, os
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pausa después, [(subtítulo con *palabras clave* y | para saltar de línea, inicio, fin)])  inicio y fin: fracción de la frase
SCRIPT = [
    ('l1', 0.45, [('*Jonás* pasó *tres días*|dentro de un pez.', 0, 0.52), ('¿Sabes qué le dijo Dios|*al salir*?', 0.52, 1)]),
    ('l2', 0.45, [('Antes lo había enviado|a *Nínive*,', 0, 0.48), ('y él *huyó* en barco|al otro lado.', 0.48, 1)]),
    ('l3', 0.45, [('Vino una *tormenta*|enorme,', 0, 0.52), ('y Jonás *dormía* abajo.', 0.52, 1)]),
    ('l4', 0.55, [('«*Láncenme al mar*»,|les dijo.', 0, 0.55), ('Y el mar *se calmó*.', 0.55, 1)]),
    ('l5', 0.75, [('*Un gran pez*|se lo tragó.', 0, 1)]),
    ('l6', 0.65, [('Desde allí adentro,|*Jonás oró*.', 0, 1)]),
    ('l7', 0.75, [('*Tres días* después,', 0, 0.42), ('el pez lo dejó|*en tierra*.', 0.42, 1)]),
    ('l8', 0.6, [('Y Dios le repitió|*lo mismo*:', 0, 0.48), ('«Levántate,|y *ve a Nínive*».', 0.48, 1)]),
    ('l9', 0.55, [('*Esta vez fue*,', 0, 0.38), ('y la ciudad entera|*cambió*.', 0.38, 1)]),
    ('l10', 0.9, [('¿Qué te está pidiendo Dios|por *segunda vez*?', 0, 1)]),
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
