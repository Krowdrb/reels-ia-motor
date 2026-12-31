# cierre.sh SLUG : arma, mezcla, portada, repetible
s=$1; sh ~/fab/fin.sh $s; bash ~/reels-ia-motor/plantilla-3d/herramientas/mezcla-y-portada.sh $s 2>&1 | grep -vE "ms$"; cd ~/lemo-opuscar; [ -n "$2" ] || LEMO_ANGLE=swiftshader node repetible.mjs films/$s 2>&1 | grep -E "distintos|rror"
