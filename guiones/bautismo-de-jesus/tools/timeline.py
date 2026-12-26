"""El único reloj de la película: duración real de cada frase + pausas -> timeline.json (L, DUR, subs) y subtitulos.srt.
Los planos (src/shots.js) y la música (mix.py) leen L, así que todo se acomoda si la voz cambia."""
import json, os
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pausa después, [(subtítulo con *palabras clave* y | para saltar de línea, inicio, fin)])  inicio y fin: fracción de la frase
SCRIPT = [
    ('l1', 0.45, [('*Jesús* tenía|unos *treinta años*', 0, 0.32), ('cuando entró|en *este río*.', 0.32, 0.6), ('¿Sabes por qué|*Juan no quería*?', 0.6, 1)]),
    ('l2', 0.45, [('Al *Jordán* llegaba|mucha gente,', 0, 0.6), ('y *Juan* la bautizaba.', 0.6, 1)]),
    ('l3', 0.5, [('Decía:', 0, 0.2), ('detrás de mí viene uno|*más poderoso que yo*.', 0.2, 1)]),
    ('l4', 0.5, [('Y un día *llegó Jesús*,|desde Galilea.', 0, 1)]),
    ('l5', 0.5, [('Juan le dijo:', 0, 0.28), ('*yo* necesito|que *tú* me bautices.', 0.28, 1)]),
    ('l6', 0.5, [('Jesús respondió:', 0, 0.32), ('*déjalo así* por ahora.', 0.32, 0.68), ('Y Juan *aceptó*.', 0.68, 1)]),
    ('l7', 0.95, [('Jesús *entró en el agua*.', 0, 1)]),
    ('l8', 0.55, [('Y al salir,|*el cielo se abrió*.', 0, 1)]),
    ('l9', 0.6, [('El *Espíritu de Dios* bajó|como una paloma.', 0, 1)]),
    ('l10', 0.7, [('Y *una voz* dijo:', 0, 0.38), ('este es *mi Hijo amado*.', 0.38, 1)]),
    ('l11', 0.9, [('Si llegara hoy|a *tu orilla*,', 0, 0.55), ('¿qué *le dirías*?', 0.55, 1)]),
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
