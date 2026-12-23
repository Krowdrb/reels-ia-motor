"""El único reloj de la película: duración real de cada frase + pausas -> timeline.json (L, DUR, subs) y subtitulos.srt.
Los planos (src/shots.js) y la música (mix.py) leen L, así que todo se acomoda si la voz cambia."""
import json, os
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pausa después, [(subtítulo con *palabras clave* y | para saltar de línea, inicio, fin)])  inicio y fin: fracción de la frase
SCRIPT = [
    ('l1', 0.4, [('José tuvo|*cuatro sueños*,', 0, 0.3), ('y la Biblia no guarda|*ni una palabra* suya.', 0.3, 0.76), ('¿Sabes *qué hizo*?', 0.76, 1)]),
    ('l2', 0.45, [('Primero: *no temas*|recibir a María.', 0, 0.67), ('Y *la recibió*.', 0.67, 1)]),
    ('l3', 0.4, [('Segundo:|*huye a Egipto*,', 0, 0.48), ('porque *Herodes*|busca al niño.', 0.48, 1)]),
    ('l4', 0.75, [('*Se levantó*,', 0, 0.42), ('y se fue *de noche*.', 0.42, 1)]),
    ('l5', 0.45, [('Tercero: *vuelve*|a la tierra de Israel.', 0, 0.72), ('Y *volvió*.', 0.72, 1)]),
    ('l6', 0.45, [('Cuarto: *un aviso*.', 0, 0.46), ('Y los llevó|a *Nazaret*.', 0.46, 1)]),
    ('l7', 0.65, [('José no dejó|discursos.', 0, 0.58), ('*Dejó huellas*.', 0.58, 1)]),
    ('l8', 0.55, [('*Cuatro veces*|se levantó,', 0, 0.46), ('y el niño|estuvo *a salvo*.', 0.46, 1)]),
    ('l9', 0.9, [('¿Qué te está|pidiendo *Dios*', 0, 0.6), ('que hagas *hoy*?', 0.6, 1)]),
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
