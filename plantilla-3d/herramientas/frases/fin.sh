# fin.sh SLUG [voz] : arma, voz, reloj
s=$1; cd ~/lemo-opuscar; .venv/bin/python ~/fab/hacer.py $s || exit 1
if [ "$2" = voz ] || [ ! -f films/$s/voices/dur.json ]; then .venv/bin/python core/tts/tts.py films/$s/voices/lines.json films/$s/voices 2>&1 | tail -2; fi
.venv/bin/python films/$s/tools/timeline.py
