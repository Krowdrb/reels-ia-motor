# x118.sh SLUG : hoja con la voz 18 % más larga, un cuadro por plano y los lados de los cortes
AQUI=$(cd "$(dirname "$0")" && pwd); s=$1; cd ~/lemo-opuscar/films/$s; cp voices/dur.json /tmp/d_$s.json
python3 -c "
import json;p='voices/dur.json';d=json.load(open(p));json.dump({k:v*1.18 for k,v in d.items()},open(p,'w'))"; python3 tools/timeline.py
T=$(python3 -c "
import json;t=json.load(open('timeline.json'));L=t['L'];o=[0]
for v in L.values():o+=[v['at']+v['dur']*.45,v['at']+v['dur']*.97]
print(*['%.2f'%x for x in o+[t['DUR']]])")
bash $AQUI/hoja.sh $s $T; cp out/hoja.jpg /tmp/$s-118.jpg; cp /tmp/d_$s.json voices/dur.json; python3 tools/timeline.py
