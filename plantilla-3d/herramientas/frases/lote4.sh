cd ~/fab
sh hoja.sh frase-gota-en-el-oceano >/dev/null 2>&1; cp ~/lemo-opuscar/films/frase-gota-en-el-oceano/out/hoja.jpg /tmp/q/ho-g.jpg; echo HOJA
for s in frase-cordero-al-matadero frase-cosechar-lo-que-se-siembra; do echo "== $s"; sh cierre.sh $s 2>&1 | grep -E "I:|distintos|rror"; done
bash ~/reels-ia-motor/plantilla-3d/herramientas/hoja.sh frase-cordero-al-matadero 5 6 8 17 24 >/dev/null 2>&1; cp ~/lemo-opuscar/films/frase-cordero-al-matadero/out/hoja.jpg /tmp/q/ho-c.jpg
echo LISTO
