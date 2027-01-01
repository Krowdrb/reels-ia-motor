"""Graba en la laptop SOLO la voz de Camila de las películas de pendientes.txt y la sube a reels-ia-videos/voces/SLUG.zip.
   python grabar_voces.py CARPETA_MOTOR CARPETA_LEMO        (lo llama 4-grabar-voces.bat)
No renderiza, no toca las carpetas de trabajo y se puede repetir: salta las voces que ya están subidas y no cambiaron."""
import hashlib, json, os, shutil, subprocess, sys, tempfile, zipfile
motor, lib = map(os.path.abspath, sys.argv[1:3])
def git(*a, cwd=motor, ok=True):
    r = subprocess.run(['git', *a], cwd=cwd, capture_output=True)
    if ok and r.returncode: raise SystemExit('ERROR de git: ' + r.stderr.decode('utf-8', 'replace').strip()[-400:])
    return r
ver = lambda p: git('show', 'origin/main:' + p).stdout
if not shutil.which('ffmpeg'):                       # ffmpeg puede estar dentro de la carpeta de los reels
    for raiz, ds, fs in os.walk(os.path.dirname(lib)):
        ds[:] = [d for d in ds if d not in ('node_modules', '.git', 'films', 'instruments')]
        if 'ffmpeg.exe' in fs: os.environ['PATH'] = raiz + os.pathsep + os.environ['PATH']; break
    else: raise SystemExit('ERROR: no encuentro ffmpeg')
print('Buscando la lista de videos...', flush=True); git('fetch', '-q', 'origin', 'main')
slugs = [l.split()[0] for l in ver('pendientes.txt').decode('utf-8').splitlines() if l.strip() and not l.startswith('#')]
hermano = os.path.join(os.path.dirname(motor), 'reels-ia-videos')
r = git('remote', 'get-url', 'origin', cwd=hermano, ok=False) if os.path.isdir(os.path.join(hermano, '.git')) else None
url = r.stdout.decode().strip() if r and not r.returncode else git('remote', 'get-url', 'origin').stdout.decode().strip().replace('reels-ia-motor', 'reels-ia-videos')
tmp = tempfile.mkdtemp(prefix='voces_'); rep = os.path.join(tmp, 'videos'); herr = os.path.join(tmp, 'laptop'); os.makedirs(herr)
for f in ('voz.py', 'voz.json'): open(os.path.join(herr, f), 'wb').write(ver('laptop/' + f))
git('clone', '-q', '--depth', '1', '--filter=blob:none', '--no-checkout', url, rep, cwd=tmp)   # copia aparte y ligera: no baja los MP4
git('sparse-checkout', 'set', '--no-cone', '/voces/', cwd=rep); git('checkout', '-q', 'main', cwd=rep)
dest = os.path.join(rep, 'voces'); os.makedirs(dest, exist_ok=True); cfg = open(os.path.join(herr, 'voz.json'), 'rb').read()
hechas, mal = 0, []
def subir(n):
    git('add', '--sparse', 'voces', cwd=rep)
    if not git('diff', '--cached', '--quiet', cwd=rep, ok=False).returncode: return
    git('-c', 'user.name=Render laptop', '-c', 'user.email=render@laptop.local', 'commit', '-qm', f'Voces de Camila: {n}', cwd=rep)
    for i in range(4):
        if not git('push', '-q', 'origin', 'HEAD:main', cwd=rep, ok=False).returncode: return
        git('-c', 'user.name=Render laptop', '-c', 'user.email=render@laptop.local', 'pull', '-q', '--rebase', 'origin', 'main', cwd=rep, ok=False)
    raise SystemExit('ERROR: no se pudieron subir las voces. Revisa el internet y vuelve a ejecutar.')
for i, s in enumerate(slugs, 1):
    lineas = ver(f'guiones/{s}/voices/lines.json'); sello = hashlib.sha256(lineas + cfg).hexdigest()[:16]; z = os.path.join(dest, s + '.zip')
    if os.path.exists(z):
        with zipfile.ZipFile(z) as q:
            if q.comment.decode() == sello: print(f'[{i}/{len(slugs)}] {s}: ya estaba'); continue
    print(f'[{i}/{len(slugs)}] {s}', flush=True); v = os.path.join(tmp, 'f', s, 'voices'); os.makedirs(v); open(os.path.join(v, 'lines.json'), 'wb').write(lineas)
    r = subprocess.run([sys.executable, '-X', 'utf8', os.path.join(herr, 'voz.py'), os.path.dirname(v), lib], capture_output=True, text=True, encoding='utf-8', errors='replace'); print(r.stdout.rstrip() or r.stderr[-300:], flush=True)
    ids = [l['id'] for l in json.loads(lineas)]; fs = [x + '.wav' for x in ids] + ['dur.json']
    if any(not os.path.exists(os.path.join(v, f)) for f in fs): mal.append(s); continue
    with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as q:
        for f in fs: q.write(os.path.join(v, f), f)
        q.comment = sello.encode()
    hechas += 1
    if hechas % 6 == 0: subir(f'{hechas} listas')
subir(f'{hechas} en total')
def borra(f, p, e): os.chmod(p, 0o700); f(p)
try: shutil.rmtree(tmp, onerror=borra)
except Exception: pass
print(f'\nLISTO: {len(slugs) - len(mal)} de {len(slugs)} voces subidas.')
if mal: print('Faltaron (vuelve a ejecutar este archivo): ' + ', '.join(mal)); sys.exit(1)
