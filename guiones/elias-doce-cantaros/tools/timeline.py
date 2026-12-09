"""The one timeline: voice durations + pauses -> line starts, hits, shots, subtitle cues. Writes timeline.json and subtitulos.srt."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); F = os.path.dirname(HERE)
dur = json.load(open(os.path.join(F, 'voices', 'dur.json'), encoding='utf-8'))
# (id, pause after, subtitle with *keywords*)
SCRIPT = [
    ('l01', .1, '*Elías* manda echar *agua* sobre el altar, frente a mí.'), ('l02', .15, '*Cuatro cántaros*. *Otra vez*. Y otra vez.'),
    ('l03', .3, 'Yo cuento *doce*… y todavía *no hay fuego*.'), ('l04', .05, 'Esta mañana: *cuatrocientos cincuenta* profetas de Baal…'),
    ('l05', .3, 'contra *él solo*.'), ('l06', .2, 'Clamaron a Baal *hasta la tarde*.'),
    ('l07', 1.45, '*Nadie respondió*.'), ('l08', .05, 'Entonces Elías rehízo el altar con *doce piedras*'),
    ('l09', .3, 'y cavó una *zanja* alrededor.'), ('l10', .35, 'El *agua* llena la *zanja*.'),
    ('l11', .1, '*Elías ora*:'), ('l12', 1.45, '«*Respóndeme*, Señor, respóndeme.»'),
    ('l13', .15, 'Y *cayó fuego* de Dios.'), ('l14', .4, 'Consumió la ofrenda, la leña, las piedras, el polvo… y *lamió el agua*.'),
    ('l15', .4, 'El pueblo se postró: «*¡El Señor es Dios!*»'), ('l16', .35, 'Tanta agua… para que nadie dudara de *quién respondió*.'),
    ('l17', 1.0, '*¿Cuántos cántaros* habrías echado *tú*?'),
]
t = .2; L = {}; H = {}
for i, p, s in SCRIPT:
    L[i] = {'at': round(t, 3), 'dur': dur[i]}; H[i] = round(t, 3); t += dur[i] + p
DUR = round(t, 2)
e = lambda i: H[i] + dur[i]
# Momentos clave mínimos (el animador los afina sobre la voz real)
H.update(titulo=.3, titulo_out=3.6, silencio1=round(e('l07'), 3), silencio2=round(e('l12'), 3), pregunta=H['l17'])
# palabras dentro de las líneas (medidas sobre la envolvente de la voz real)
for k, (i, dt) in dict(otra1=('l02', .95), otra2=('l02', 1.55), doce=('l03', .55), nofuego=('l03', 1.9), cuatro=('l04', .9), piedras=('l08', 2.0), zanja=('l09', .65),
                       cayo=('l13', .15), fuegow=('l13', .62), ofrenda=('l14', .6), lena=('l14', 1.2), piedras2=('l14', 1.5), polvo=('l14', 2.1), lamio=('l14', 2.85),
                       postro=('l15', .7), dios=('l15', 1.25)).items(): H[k] = round(H[i] + dt, 3)
H['fuego'] = H['fuegow']
# Planos (12, numeración P1–P12 del TREATMENT): P1 agua sobre el altar · P2 «Yo cuento doce» · P3 450 frente a uno · P4 hasta la tarde ·
# P5 «Nadie respondió» (silencio 1) · P6 doce piedras y zanja · P7 el agua llena la zanja · P8 Elías ora (silencio 2) · P9 cae el fuego (firma) ·
# P10 consumió… y lamió el agua · P11 el pueblo se postró · P12 eco de P2 en oro
SHOTS = [['P1', 0, 'cut'], ['P2', H['l03'] - .2, 'cut'], ['P3', H['l04'] - .2, 'dissolve'], ['P4', H['l06'] - .2, 'dissolve'], ['P5', H['l07'] - .1, 'cut'],
         ['P6', H['l08'] - .2, 'dissolve'], ['P7', H['l10'] - .2, 'dissolve'], ['P8', H['l11'] - .2, 'dissolve'], ['P9', H['l13'] - .05, 'cut'],
         ['P10', H['l14'] - .1, 'cut'], ['P11', H['l15'] - .2, 'dissolve'], ['P12', H['l16'] - .3, 'dissolve']]
SHOTS = [[a, round(b, 3), c] for a, b, c in SHOTS]
cues = []
for n, (i, p, s) in enumerate(SCRIPT):
    t0 = L[i]['at']; nxt = L[SCRIPT[n + 1][0]]['at'] if n + 1 < len(SCRIPT) else DUR + .2
    t1 = nxt if n + 1 == len(SCRIPT) else min(nxt - .04, max(t0 + dur[i] + .55, t0 + 1.8))
    cues.append({'t0': round(t0 - .05, 3), 't1': round(t1, 3), 'text': s})
json.dump({'DUR': DUR, 'L': L, 'HIT': H, 'SHOTS': SHOTS, 'cues': cues}, open(os.path.join(F, 'timeline.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
def ts(x): h, m = int(x // 3600), int(x % 3600 // 60); return f'{h:02}:{m:02}:{x % 60:06.3f}'.replace('.', ',')
with open(os.path.join(F, 'subtitulos.srt'), 'w', encoding='utf-8') as f:
    for n, c in enumerate(cues, 1): f.write(f"{n}\n{ts(c['t0'])} --> {ts(c['t1'])}\n{c['text'].replace('*', '')}\n\n")
print('DUR', DUR, 'shots', [(a, b) for a, b, _ in SHOTS])
