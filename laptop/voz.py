"""Pone la voz elegida por el dueño (Camila, Perú) en una película, justo antes del render en la laptop.
   python voz.py CARPETA_PELICULA CARPETA_LEMO
Lee voices/lines.json (campo opcional "rate" por línea, p. ej. "-10%") y laptop/voz.json (voz y ritmo por defecto).
Si el servicio de voz no responde, deja la voz de respaldo que ya trae la película y el render sigue."""
import json, os, shutil, subprocess, sys
film, lib = map(os.path.abspath, sys.argv[1:3])
cfg = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'voz.json'), encoding='utf-8'))
v = os.path.join(film, 'voices'); tmp = os.path.join(film, 'voz_tmp')
def respaldo(m): print('   AVISO: ' + m + '. Uso la voz de respaldo.'); shutil.rmtree(tmp, ignore_errors=True); sys.exit(0)
lines = json.load(open(os.path.join(v, 'lines.json'), encoding='utf-8'))
os.makedirs(tmp, exist_ok=True)
out = [{'id': l['id'], 'text': l['text'], 'say': l.get('say', l['text']), 'voice': l.get('edge', cfg['voz']), 'rate': l.get('rate', cfg['rate'])} for l in lines]
json.dump(out, open(os.path.join(tmp, 'lines.json'), 'w', encoding='utf-8'), ensure_ascii=False)
r = subprocess.run([sys.executable, '-X', 'utf8', os.path.join(lib, 'core', 'tts', 'tts_zh.py'), os.path.join(tmp, 'lines.json'), tmp], capture_output=True, text=True, encoding='utf-8', errors='replace')
if r.returncode: respaldo('no se pudo generar la voz (' + (r.stderr.strip().splitlines() or ['sin detalle'])[0][:160] + ')')
dur = json.load(open(os.path.join(tmp, 'dur.json'), encoding='utf-8'))
ids = [l['id'] for l in lines]
if any(not (.3 < dur.get(i, 0) < 20) for i in ids): respaldo('alguna frase salió vacía o rara')
M = 'highpass=f=70,equalizer=f=200:t=q:w=1:g=1.5,acompressor=threshold=-22dB:ratio=2.5:attack=8:release=120:makeup=2'
for i in ids:   # limpieza suave, sin efectos
    q = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(tmp, i + '.wav'), '-af', M, '-ar', '24000', '-ac', '1', os.path.join(tmp, i + '_m.wav')])
    if q.returncode: respaldo('ffmpeg no pudo limpiar la voz')
for i in ids: shutil.copyfile(os.path.join(tmp, i + '_m.wav'), os.path.join(v, i + '.wav'))
shutil.copyfile(os.path.join(tmp, 'dur.json'), os.path.join(v, 'dur.json'))
shutil.rmtree(tmp, ignore_errors=True)
print('   voz: ' + cfg['voz'] + f' ({len(ids)} frases, {sum(dur.values()):.1f} s hablados)')
