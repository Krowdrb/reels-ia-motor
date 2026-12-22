AQUI=$(cd "$(dirname "$0")" && pwd); s=$1; cd ~/lemo-opuscar/films/$s; T=$(python3 -c "
import json;t=json.load(open('timeline.json'));L=t['L'];o=[0]
for v in L.values():o+=[v['at']+v['dur']*.42,v['at']+v['dur']*.97]
print(*['%.2f'%x for x in o+[t['DUR']]])"); bash $AQUI/hoja.sh $s $T
