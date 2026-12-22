# fin.sh SLUG : mezcla, volumen, portada
cd ~/lemo-opuscar; s=$1; .venv/bin/python films/$s/tools/timeline.py; .venv/bin/python films/$s/mix.py
ffmpeg -hide_banner -i films/$s/out/mix.wav -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
LEMO_ANGLE=swiftshader node core/render/still.mjs films/$s/cover 0 --size 1080x1920 --out films/$s/cover/out 2>&1 | grep -v "GPU\|note\]"; cp films/$s/cover/out/t_0.jpg films/$s/$s.jpg
