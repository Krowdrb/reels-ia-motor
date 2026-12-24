"""El único reloj de la película: duración real de cada frase + pausas -> timeline.json (L, DUR, subs) y subtitulos.srt.
Los planos (src/shots.js) y la música (mix.py) leen L, así que todo se acomoda si la voz cambia."""
import json, os
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pausa después, [(subtítulo con *palabras clave* y | para saltar de línea, inicio, fin)])  inicio y fin: fracción de la frase
SCRIPT = [
    ('l1', 0.45, [('*Seis tinajas* de agua', 0, 0.3), ('salvaron|*esta boda*.', 0.3, 0.53), ('¿Sabes quiénes|lo supieron *primero*?', 0.53, 1)]),
    ('l2', 0.45, [('Era una fiesta|en *Caná*.', 0, 0.42), ('*Jesús* estaba invitado,|con su *madre*.', 0.42, 1)]),
    ('l3', 0.75, [('Y en plena *boda*,', 0, 0.45), ('se acabó|*el vino*.', 0.45, 1)]),
    ('l4', 0.45, [('*María* les dijo|a los sirvientes:', 0, 0.52), ('hagan *todo*|lo que él les diga.', 0.52, 1)]),
    ('l5', 0.45, [('Jesús mandó|*llenar* las tinajas.', 0, 0.5), ('Y las llenaron|*hasta el borde*.', 0.5, 1)]),
    ('l6', 0.75, [('Luego les pidió|llevarle *un poco*', 0, 0.6), ('al *encargado*.', 0.6, 1)]),
    ('l7', 0.55, [('Él *lo probó*.', 0, 0.28), ('Ya no era *agua*.', 0.28, 0.6), ('Era el *mejor vino*.', 0.6, 1)]),
    ('l8', 0.55, [('El encargado *no sabía*|de dónde venía.', 0, 0.64), ('Los *sirvientes*, sí.', 0.64, 1)]),
    ('l9', 0.9, [('¿Qué tinaja *vacía*', 0, 0.46), ('le llevarías hoy|a *Jesús*?', 0.46, 1)]),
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
