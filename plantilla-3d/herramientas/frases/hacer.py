"""hacer.py SLUG : arma films/SLUG desde ~/fab/pelis/SLUG.py (datos) y SLUG.js (escenas)."""
import sys,os,json,re,shutil,runpy
H=os.path.expanduser('~');R=H+'/reels-ia-motor/';s=sys.argv[1];d=f'{H}/lemo-opuscar/films/{s}';D=runpy.run_path(f'{H}/fab/pelis/{s}.py')
ref=R+'guiones/josue-sol-detente/'
if not os.path.exists(d):
    shutil.copytree(R+'plantilla-3d',d,ignore=shutil.ignore_patterns('GUIA-3D.md','ejemplo-aldea.js','herramientas','arca.js','*.wav','dur.json','subtitulos.srt','timeline.json'))
lim=lambda x:re.sub(r'\s+',' ',x.replace('//',' ').replace('|',' ').replace('*','')).strip()
G=D['guion'];ln=[];rows=''
for i,(tx,pa,*r) in enumerate(G,1):
    ln.append(dict(id=f'l{i}',text=lim(tx),voice='ef_dora',speed=.95,lang='es-419',**({'rate':r[0]} if r and r[0] else {})))
    ch=[c.strip() for c in tx.split('//')];n=[len(lim(c)) for c in ch];t=sum(n);a=0;S=[]
    for c,k in zip(ch,n):S.append((re.sub(r'\s*\|\s*','|',c),round(a/t,3),round((a+k)/t,3) if a+k<t else 1));a+=k
    rows+=f"    ('l{i}', {pa}, {S!r}),\n"
json.dump(ln,open(d+'/voices/lines.json','w'),ensure_ascii=False,indent=1)
x=open(ref+'tools/timeline.py').read();a=x.index('SCRIPT = [');b=x.index(']\nt = .15');open(d+'/tools/timeline.py','w').write(x[:a]+'SCRIPT = [\n'+rows+x[b:])
for p in('index.html','cover/index.html'):open(d+'/'+p,'w').write(re.sub('<title>.*?</title>',f"<title>{D['titulo']}</title>",open(ref+p).read()))
shutil.copy(ref+'build.sh',d+'/build.sh');shutil.copy(H+'/fab/cubos.js',d+'/src/cubos.js');shutil.copy(R+'plantilla-3d/src/kit3d.js',d+'/src/kit3d.js')
js=open(f'{H}/fab/pelis/{s}.js').read();open(d+'/src/shots.js','w').write(js)
pl=[];ids=re.findall(r"\{id:'(l\d+)'(?:,pad:([.\d]+))?",js)
for (i,pd),m in zip(ids,D['musica']['planos']):pl.append({'id':i,**({'pad':float(pd)} if pd else {}),**m})
assert len(pl)==len(ids)==len(D['musica']['planos']),(len(ids),len(D['musica']['planos']))
json.dump({**D['musica'],'planos':pl},open(d+'/musica.json','w'),ensure_ascii=False,indent=1)
hq=R+'plantilla-3d/herramientas/';open(d+'/mix.py','w').write(open(hq+'mix_inicio.py').read().rstrip()+'\n'+open(H+'/fab/mix_frase.py').read()+open(hq+'mix_final.py').read())
c=open(ref+'cover/cover.js').read().replace('{shots,OY}','{shots}').replace('OY.fill(120);','');c=re.sub(r"const LINEAS=.*?;\n",'const LINEAS='+json.dumps(D['portada'],ensure_ascii=False)+';\n',c).replace('TL.L.l7.at+TL.L.l7.dur*.97',D['cover_t']).replace('let y=610',f"let y={D.get('cover_y',330)}");c=re.sub(r'let y=\d+',f"let y={D.get('cover_y',330)}",c);open(d+'/cover/cover.js','w').write(c)
open(d+'/CREDITS','w').write(open(ref+'CREDITS').read().replace('Josué y el sol que se detuvo (Josué 10:6–14).',f"{D['titulo']} ({D['ref']}). Estilo cubos, piezas originales."))
open(d+'/descripcion.txt','w').write(D['desc'].strip()+'\n')
open(d+'/TREATMENT.md','w').write(f"# {D['titulo']} · {D['ref']}\nSerie «Frases de la Biblia», estilo cubos (kit `src/cubos.js`).\n\n{D['trat'].strip()}\n\n## Guion\n"+'\n'.join('- '+l['text'] for l in ln)+'\n')
print(s,sum(len(l['text'].split()) for l in ln),'palabras; título',len(D['desc'].strip().split(chr(10))[0]))
