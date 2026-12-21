#!/bin/sh
# Rebuild the film (Git Bash on Windows, or Linux). Voices must already be in voices/.
# Optional: WORKERS=2 LEMO_ANGLE=swiftshader on a machine without a GPU.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
NAME=$(basename "$HERE")
LIB=${LIB:-$(cd "$HERE/../.." && pwd)}
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
cd "$LIB"
PY="$LIB/.venv/Scripts/python.exe"; [ -x "$PY" ] || PY="$LIB/.venv/bin/python"
"$PY" -X utf8 "$HERE/tools/timeline.py"
node core/render/video.mjs "$HERE" --fps 30 --size 1080x1920 --workers "${WORKERS:-3}" --out "$HERE/out/video.mp4"
"$PY" -X utf8 "$HERE/mix.py"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/$NAME.mp4" 30 0
# Aligera el archivo si pasa de 45 MB (el 3D pesa mucho y GitHub recomienda menos de 50 MB)
F="$HERE/$NAME.mp4"
if [ "$(wc -c < "$F")" -gt 45000000 ]; then
  ffmpeg -y -loglevel error -i "$F" -c:v libx264 -preset medium -crf 21 -maxrate 10M -bufsize 20M -c:a copy -movflags +faststart "$HERE/out/ligero.mp4" && mv "$HERE/out/ligero.mp4" "$F"
fi
