"""Crea films/SLUG desde la plantilla: lines.json, timeline.py, títulos, créditos, descripción y portada.
Uso: importa nueva() y llama a nueva(slug, título, referencia, guion, créditos, descripción, líneas de portada, momento de portada, y).
guion = [(frase, pausa, [(subtítulo, inicio, fin)], rate o '')]. No toca src/ ni mix.py si la película ya existe."""
import os,json,shutil,re
M=os.path.expanduser('~')
R=M+'/reels-ia-motor/';F=M+'/lemo-opuscar/films/'
def nueva(slug,titulo,ref,guion,credit,desc,portada,cover_t,cover_y=610):
    d=F+slug
    if not os.path.exists(d):
        shutil.copytree(R+'plantilla-3d',d,ignore=shutil.ignore_patterns('GUIA-3D.md','ejemplo-aldea.js','herramientas','arca.js','*.wav','dur.json'))
    json.dump([dict(id=f'l{i+1}',text=g[0],voice='ef_dora',speed=.95,lang='es-419',**({'rate':g[3]} if g[3] else {})) for i,g in enumerate(guion)],open(d+'/voices/lines.json','w'),ensure_ascii=False,indent=1)
    s=open(R+'guiones/josue-sol-detente/tools/timeline.py').read()
    a=s.index('SCRIPT = [');b=s.index(']\nt = .15')
    rows=''.join(f"    ('l{i+1}', {g[1]}, {g[2]!r}),\n" for i,g in enumerate(guion))
    open(d+'/tools/timeline.py','w').write(s[:a]+'SCRIPT = [\n'+rows+s[b:])
    for p in('index.html','cover/index.html'):
        x=open(R+'guiones/josue-sol-detente/'+p).read();open(d+'/'+p,'w').write(re.sub('<title>.*?</title>',f'<title>{titulo}</title>',x))
    open(d+'/CREDITS','w').write(open(R+'guiones/josue-sol-detente/CREDITS').read().replace('Josué y el sol que se detuvo (Josué 10:6–14).',credit))
    open(d+'/descripcion.txt','w').write(desc)
    x=open(R+'guiones/josue-sol-detente/cover/cover.js').read()
    x=re.sub(r"const LINEAS=.*?;\n",'const LINEAS='+json.dumps(portada,ensure_ascii=False)+';\n',x).replace('TL.L.l7.at+TL.L.l7.dur*.97',cover_t).replace('let y=610',f'let y={cover_y}')
    open(d+'/cover/cover.js','w').write(x)
    shutil.copy(R+'guiones/josue-sol-detente/build.sh',d+'/build.sh')
    print(slug,sum(len(g[0].split()) for g in guion),'palabras; título',len(desc.split('\n')[0]))
