"""El único reloj de la película: duración real de cada frase + pausas -> timeline.json (L, DUR, subs) y subtitulos.srt.
Los planos (src/shots.js) y la música (mix.py) leen L, así que todo se acomoda si la voz cambia."""
import json, os
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pausa después, [(subtítulo con *palabras clave* y | para saltar de línea, inicio, fin)])  inicio y fin: fracción de la frase
SCRIPT = [
    ('l1', 0.45, [('*Una semilla*|para mover *una montaña*.', 0.0, 0.648), ('¿De qué *tamaño* era?', 0.648, 1)]),
    ('l2', 0.45, [('Los discípulos|no habían podido ayudar', 0.0, 0.633), ('a un *muchacho enfermo*.', 0.633, 1)]),
    ('l3', 0.5, [('¿Por qué *no pudimos*?,', 0.0, 0.477), ('le preguntaron a *Jesús*.', 0.477, 1)]),
    ('l4', 0.5, [('Él habló de un *grano|de mostaza*.', 0.0, 0.561), ('Casi *no se ve*|en la mano.', 0.561, 1)]),
    ('l5', 0.55, [('Con una fe|*así de pequeña*, dijo,', 0.0, 1)]),
    ('l6', 0.7, [('le dirán a *este monte*:|pásate de aquí allá.', 0.0, 0.782), ('Y *se pasará*.', 0.782, 1)]),
    ('l7', 0.5, [('No pidió una fe *enorme*.', 0.0, 0.434), ('Pidió una fe|como *esa semilla*.', 0.434, 1)]),
    ('l8', 0.4, [('Está en *Mateo*|diecisiete, veinte.', 0.0, 1)]),
    ('l9', 0.8, [('¿Qué *montaña*|tienes hoy delante?', 0.0, 1)]),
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
