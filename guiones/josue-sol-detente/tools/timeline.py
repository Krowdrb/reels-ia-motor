"""El único reloj de la película: duración real de cada frase + pausas -> timeline.json (L, DUR, subs) y subtitulos.srt.
Los planos (src/shots.js) y la música (mix.py) leen L, así que todo se acomoda si la voz cambia."""
import json, os
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pausa después, [(subtítulo con *palabras clave* y | para saltar de línea, inicio, fin)])  inicio y fin: fracción de la frase
SCRIPT = [
    ('l1', 0.45, [('*Josué* tenía|*cinco reyes* en contra,', 0, 0.42), ('y le pidió a Dios|algo *imposible*.', 0.42, 0.80), ('¿Sabes *qué*?', 0.80, 1)]),
    ('l2', 0.5, [('*Gabaón* estaba rodeada,|y le pidió ayuda:', 0, 0.62), ('*no nos abandones*.', 0.62, 1)]),
    ('l3', 0.6, [('Dios le dijo a Josué:', 0, 0.50), ('*no tengas miedo*.', 0.50, 1)]),
    ('l4', 0.5, [('Y él caminó|*toda la noche*', 0, 0.68), ('para llegar.', 0.68, 1)]),
    ('l5', 0.7, [('Llegó *de repente*,', 0, 0.36), ('y los *cinco ejércitos*|huyeron.', 0.36, 1)]),
    ('l6', 0.85, [('Entonces Josué|habló con *Dios*,', 0, 0.36), ('delante de todos, y dijo:', 0.36, 0.72), ('*sol, detente*.', 0.72, 1)]),
    ('l7', 0.65, [('Y *el sol se detuvo*|en medio del cielo,', 0, 0.60), ('casi *un día entero*.', 0.60, 1)]),
    ('l8', 0.6, [('*Nunca* hubo|otro día así,', 0, 0.36), ('dice el texto:', 0.36, 0.52), ('Dios escuchó *la voz*|de un hombre.', 0.52, 1)]),
    ('l9', 0.9, [('Y tú, ¿qué *imposible*|le vas a pedir?', 0, 1)]),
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
