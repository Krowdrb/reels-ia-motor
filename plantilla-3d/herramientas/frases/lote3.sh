cd ~/fab
for s in frase-cosechar-lo-que-se-siembra frase-gota-en-el-oceano; do echo "== $s"; sh hoja.sh $s voz 2>&1 | tail -2; cp ~/lemo-opuscar/films/$s/out/hoja.jpg /tmp/q/ho-$s.jpg; done
sh cierre.sh frase-sudor-de-tu-frente rapido >/dev/null 2>&1; echo LISTO
