# guarda.sh SLUG "mensaje" : copia al motor y lo pone en pendientes (las frases antes que las historias de fecha posterior; ver ORDEN)
s=$1; M=~/reels-ia-motor; D=$M/guiones/$s; rm -rf $D; cp -r ~/lemo-opuscar/films/$s $D; rm -rf $D/out $D/cover/out $D/voz_tmp
cp ~/fab/cubos.js $M/plantilla-3d/src/cubos.js; mkdir -p $M/plantilla-3d/herramientas/frases/pelis; cp ~/fab/*.py ~/fab/*.sh $M/plantilla-3d/herramientas/frases/; cp ~/fab/pelis/* $M/plantilla-3d/herramientas/frases/pelis/
cd $M; git pull -q --rebase --autostash; python3 ~/fab/orden.py $s; git add -A; git commit -qm "$2

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_019HMFNhr6Pu6LXYFuquwKjL"; git push -q; git status -sb | head -1; grep -v '^#' pendientes.txt
