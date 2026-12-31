"""El único reloj de la película: duración real de cada frase + pausas -> timeline.json (L, DUR, subs) y subtitulos.srt.
Los planos (src/shots.js) y la música (mix.py) leen L, así que todo se acomoda si la voz cambia."""
import json, os
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pausa después, [(subtítulo con *palabras clave* y | para saltar de línea, inicio, fin)])  inicio y fin: fracción de la frase
SCRIPT = [
    ('l1', 0.45, [('*Un solo hombre*|escuchó esta frase primero.', 0.0, 0.712), ('¿Sabes *quién* fue?', 0.712, 1)]),
    ('l2', 0.45, [('*Adán*. Vivía en un huerto|lleno de árboles.', 0.0, 1)]),
    ('l3', 0.5, [('Y ya *trabajaba* ahí:|lo cultivaba y lo cuidaba.', 0.0, 1)]),
    ('l4', 0.65, [('Pero después|de comer *el fruto*,', 0.0, 0.721), ('*todo cambió*.', 0.721, 1)]),
    ('l5', 0.45, [('La tierra le daría|*espinos* y *cardos*.', 0.0, 1)]),
    ('l6', 0.65, [('Y Dios le dijo:|con el *sudor de tu rostro*', 0.0, 0.732), ('comerás *el pan*.', 0.732, 1)]),
    ('l7', 0.45, [('Unas Biblias|dicen *rostro*;', 0.0, 0.578), ('otras dicen *frente*.', 0.578, 1)]),
    ('l8', 0.4, [('Está en *Génesis*|tres, diecinueve.', 0.0, 1)]),
    ('l9', 0.8, [('¿Qué te has ganado tú|con el *sudor de tu frente*?', 0.0, 1)]),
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
