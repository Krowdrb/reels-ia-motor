"""El único reloj de la película: duración real de cada frase + pausas -> timeline.json (L, DUR, subs) y subtitulos.srt.
Los planos (src/shots.js) y la música (mix.py) leen L, así que todo se acomoda si la voz cambia."""
import json, os
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pausa después, [(subtítulo con *palabras clave* y | para saltar de línea, inicio, fin)])  inicio y fin: fracción de la frase
SCRIPT = [
    ('l1', 0.45, [('*Zaqueo* prometió devolver|*cuatro veces* lo robado.', 0, 0.6), ('¿Sabes qué|*lo hizo cambiar*?', 0.6, 1)]),
    ('l2', 0.45, [('Era *rico*,|cobraba *impuestos*,', 0, 0.52), ('y todos lo llamaban|*pecador*.', 0.52, 1)]),
    ('l3', 0.45, [('Quería *ver a Jesús*,', 0, 0.34), ('pero era *bajito*,|y la gente lo tapaba.', 0.34, 1)]),
    ('l4', 0.55, [('Entonces corrió,|y *se subió a un árbol*.', 0, 1)]),
    ('l5', 0.75, [('*Jesús se detuvo*,|y miró hacia arriba.', 0, 1)]),
    ('l6', 0.6, [('*Zaqueo*, baja.', 0, 0.42), ('Hoy me quedo|en *tu casa*.', 0.42, 1)]),
    ('l7', 0.5, [('Él bajó *feliz*,|y la gente murmuraba.', 0, 1)]),
    ('l8', 0.4, [('Y dijo: doy *la mitad*|de lo que tengo', 0, 0.66), ('a *los pobres*.', 0.66, 1)]),
    ('l9', 0.65, [('Y si robé, devuelvo|*cuatro veces más*.', 0, 1)]),
    ('l10', 0.55, [('Hoy llegó *la salvación*|a esta casa,', 0, 0.7), ('dijo Jesús.', 0.7, 1)]),
    ('l11', 0.9, [('¿Desde *qué árbol*|te está llamando a ti?', 0, 1)]),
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
