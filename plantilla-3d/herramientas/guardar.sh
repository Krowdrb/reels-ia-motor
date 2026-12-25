# save.sh SLUG "mensaje": guarda la película en el motor y la agrega a pendientes.txt
s=$1; M=~/reels-ia-motor; D=$M/guiones/$s; rm -rf $D; cp -r ~/lemo-opuscar/films/$s $D; rm -rf $D/out $D/cover/out $D/voz_tmp $D/src/__pycache__
cd $M; grep -qx "$s" pendientes.txt || { tail -c1 pendientes.txt | read -r _ || echo >> pendientes.txt; echo "$s" >> pendientes.txt; }
git add -A; git commit -qm "$2

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_019HMFNiVBaapWm6BEDPcmKh"; git pull -q --rebase; git push -q; git log --oneline | head -2; cat pendientes.txt | grep -v '^#'
