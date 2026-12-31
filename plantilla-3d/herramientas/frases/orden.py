import sys
O="frase-lavarse-las-manos frase-fruto-prohibido frase-ojo-por-ojo frase-chivo-expiatorio cuantos-magos frase-mover-montanas magos-otro-camino frase-lobos-piel-oveja elias-doce-cantaros-3d frase-sudor-de-tu-frente josue-sol-detente frase-leche-y-miel moises-tres-vidas frase-nada-nuevo-bajo-el-sol bautismo-de-jesus frase-cordero-al-matadero zaqueo-cuatro-veces frase-cosechar-lo-que-se-siembra jonas-tres-dias frase-gota-en-el-oceano".split()
p='pendientes.txt';L=open(p).read().splitlines();h=[l for l in L if l.startswith('#')];b=[l for l in L if l.strip() and not l.startswith('#')]
for s in sys.argv[1:]:
    if s not in [x.split()[0] for x in b]:b.append(s)
b.sort(key=lambda l:O.index(l.split()[0]) if l.split()[0] in O else 99);open(p,'w').write('\n'.join(h+b)+'\n')
