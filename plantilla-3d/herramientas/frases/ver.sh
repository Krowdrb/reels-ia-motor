cd ~/lemo-opuscar/films/$1; python3 -c "
from PIL import Image
a=Image.open('out/hoja.jpg');b=Image.open('$1.jpg').resize((432,768));o=Image.new('RGB',(a.width+432,a.height));o.paste(a,(0,0));o.paste(b,(a.width,0));o.save('/tmp/q/h.jpg')"
