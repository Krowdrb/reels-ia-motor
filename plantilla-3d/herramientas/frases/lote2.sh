cd ~/fab
for s in frase-lobos-piel-oveja frase-leche-y-miel; do echo "== $s"; sh cierre.sh $s 2>&1 | grep -E "I:|distintos|rror"; done
for s in frase-nada-nuevo-bajo-el-sol frase-cordero-al-matadero; do echo "== $s"; sh hoja.sh $s >/dev/null 2>&1; cp ~/lemo-opuscar/films/$s/out/hoja.jpg /tmp/q/ho-$s.jpg; sh cierre.sh $s 2>&1 | grep -E "I:|distintos|rror"; done
echo LISTO
