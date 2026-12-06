"""The one timeline: voice durations + pauses -> line starts, hits, shots, subtitle cues. Writes timeline.json and jonas-clawd.srt."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); F = os.path.dirname(HERE)
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pause after, subtitle with *keywords*)
SCRIPT = [
    ('l01', .30, 'María acostó a *Jesús* en un *pesebre*.'), ('l02', .35, 'Un *comedero*. ¿Por qué?'),
    ('l03', .20, 'Lucas lo cuenta *tres veces*.'), ('l03b', .35, '*Cuéntalas* conmigo.'),
    ('l04', .40, '*Una*: no había lugar *en el mesón*.'),
    ('l05', 1.30, '¿Y el *buey* y la *mula*?'),  # silencio 1: rincón vacío del refugio
    ('l06', .40, 'Lucas *no los nombra*.'),
    ('l07', .25, 'Vienen de *Isaías*: el buey conoce a su dueño,'), ('l07b', .40, 'y el asno, *el pesebre de su señor*.'),
    ('l08', .45, 'Desde antiguo, la *tradición* los puso aquí.'),
    ('l09', 1.50, '*Dos*: el ángel dio a los pastores *una señal*:'),  # silencio 2: campo antes de la luz
    ('l10', .40, 'un niño envuelto en pañales, acostado *en un pesebre*.'),
    ('l11', 1.20, '*Tres*: fueron deprisa… y *lo hallaron*.'),  # clímax
    ('l12', .45, 'Dios se dejó *encontrar* en lo *sencillo*.'),
    ('l13', 2.40, 'En tu casa, ¿quién pone al niño *en el pesebre*?'),  # CTA de una palabra, dura hasta el final
]
t = .45; L = {}; H = {}
for i, p, s in SCRIPT:
    L[i] = {'at': round(t, 3), 'dur': dur[i]}; H[i] = round(t, 3); t += dur[i] + p
DUR = round(t, 2)
e = lambda i: H[i] + dur[i]
# moments the picture and the score lock to (animator): acuesta = the child touches the straw; sil1/sil2 = the two real silences; luz = the angel's light; halla = "lo hallaron" (walls part)
H.update(acuesta=round(H['l01'] + dur['l01'] * .8, 3), porque=round(H['l02'] + dur['l02'] * .55, 3), tres=H['l03'], una=H['l04'], buey=H['l05'], sil1=round(e('l05') + .1, 3), nombra=H['l06'],
         dueno=round(H['l07'] + dur['l07'] * .6, 3), senor=round(H['l07b'] + dur['l07b'] * .55, 3), trad=H['l08'], dos=H['l09'], sil2=round(e('l09') + .1, 3), luz=round(H['l10'] - .35, 3),
         deprisa=H['l11'], halla=round(H['l11'] + dur['l11'] * .7, 3), final=H['l12'], cta=H['l13'])
SHOTS = [['P1', 0, 'cut'], ['P2', H['l03'] - .35, 'dissolve'], ['P3', H['l04'] - .3, 'dissolve'], ['P4', H['l05'] - .45, 'dissolve'], ['P5', H['l07'] - .35, 'dissolve'], ['P6', H['l08'] - .35, 'dissolve'],
         ['P7', H['l09'] - .4, 'dissolve'], ['P8', H['luz'] - .05, 'cut'], ['P9', H['l11'] - .1, 'cut'], ['P10', H['halla'] - 1.0, 'cut'], ['P11', H['l12'] - .45, 'dissolve'], ['P12', H['l13'] - .35, 'dissolve']]
SHOTS = [[a, round(b, 3), c] for a, b, c in SHOTS]
cues = []
for n, (i, p, s) in enumerate(SCRIPT):
    t0 = L[i]['at']; nxt = L[SCRIPT[n + 1][0]]['at'] if n + 1 < len(SCRIPT) else DUR - .7
    t1 = nxt if n + 1 == len(SCRIPT) else min(nxt - .04, max(t0 + dur[i] + .55, t0 + 1.8))
    cues.append({'t0': round(t0 - .05, 3), 't1': round(t1, 3), 'text': s})
json.dump({'DUR': DUR, 'L': L, 'HIT': H, 'SHOTS': SHOTS, 'cues': cues}, open(os.path.join(F, 'timeline.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
def ts(x): h, m = int(x // 3600), int(x % 3600 // 60); return f'{h:02}:{m:02}:{x % 60:06.3f}'.replace('.', ',')
with open(os.path.join(F, 'subtitulos.srt'), 'w', encoding='utf-8') as f:
    for n, c in enumerate(cues, 1): f.write(f"{n}\n{ts(c['t0'])} --> {ts(c['t1'])}\n{c['text'].replace('*', '')}\n\n")
print('DUR', DUR, 'shots', [(a, b) for a, b, _ in SHOTS])
