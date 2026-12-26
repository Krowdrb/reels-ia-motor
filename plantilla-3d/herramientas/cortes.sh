# cortes.sh SLUG : hoja con el primer cuadro después de cada corte (Clawd suele quedar cortado ahí)
AQUI=$(cd "$(dirname "$0")" && pwd); s=$1; cd ~/lemo-opuscar/films/$s; T=$(python3 -c "
import json,re
L=json.load(open('timeline.json'))['L'];s=open('src/shots.js').read();s=s[s.index('const C='):s.index(',DUR]')]
print(*['%.2f'%(L[i]['at']+L[i]['dur']+float(x)+.04) for i,x in re.findall(r\"E\('(l\d+)'\)\+([.\d]+)\",s)])"); bash $AQUI/hoja.sh $s $T
