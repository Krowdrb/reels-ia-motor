# chk.sh SLUG tiempos...  -> hoja
cd ~/lemo-opuscar; s=$1; shift; rm -f films/$s/out/t_*.jpg
LEMO_ANGLE=swiftshader node core/render/still.mjs films/$s "$@" --size 1080x1920 --out films/$s/out 2>&1 | grep -v "GPU stall\|note\]\|ms$"
cd films/$s/out; python3 - "$@" <<P
import sys;from PIL import Image
ts=sys.argv[1:];im=[Image.open(f't_{t}.jpg').resize((432,768)) for t in ts];c=min(5,len(im));r=-(-len(im)//c)
o=Image.new('RGB',(432*c,768*r))
for i,m in enumerate(im):o.paste(m,(i%c*432,i//c*768))
o.save('hoja.jpg',quality=88)
P
