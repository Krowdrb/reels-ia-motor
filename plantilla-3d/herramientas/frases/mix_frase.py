# ---------- música: notas por plano ----------
# MUS y FXS vienen de musica.json: acordes por plano, giro (plano del silencio previo), timbres y efectos
MU=json.load(open(os.path.join(HERE,'musica.json'),encoding='utf-8'));IDS=list(L);PL=MU['planos'];C=[0]
for p in PL[:-1]:C.append(E(p['id'])+p.get('pad',.2))
C.append(DUR);G=MU['giro'];SIL=[(C[G]-.42,C[G]-.02)]
NOT=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];mid=lambda m:NOT[m%12]+str(m//12-1);R0=MU['raiz'];ESC=dict(menor=[0,2,3,5,7,8,10],mayor=[0,2,4,5,7,9,11],dorico=[0,2,3,5,7,9,10])[MU['modo']]
g=lambda i,o=0:R0+12*o+12*(i//7)+ESC[i%7]
AR,ME,AC=MU['arpegio'],MU['melodia'],MU['paso'];mr=np.random.default_rng(MU['semilla']);DYN=[(0,1.05)]
MOT=[[int(x) for x in mr.permutation([0,2,4,5,7])[:4]] for _ in range(3)]
for j,p in enumerate(PL):
    a,b=C[j],C[j+1];ac=p['ac'];fu=p.get('fu',.8);tr=[ac,ac+2,ac+4]
    pad(a,b+.05,[('contrabass',mid(g(ac,-2)),.40*fu+.08),('cellos',mid(g(ac+4,-2) if j%2 else g(ac,-1)),.36*fu+.08),('violas',mid(g(tr[1],0)),.32*fu+.06)]+([('violins',mid(g(tr[2],0)),.30*fu)] if fu>.6 else [])+([('horn',mid(g(ac,0)),.40),('violins',mid(g(ac,1)),.40)] if fu>1.05 else []),.12 if j else .05,.4)
    arp(AR,a+.04,b-.06,[mid(g(x,0)) for x in(tr[0],tr[2],tr[1]+7,tr[2])],AC*(1 if fu>.6 else 1.6),.32+.12*fu,.4 if 'pizz' in AR else 1.3)
    if p.get('mel',1):
        m=MOT[j%3];mel(ME if j%2==0 else MU['melodia2'],a+.12,b,[(mid(g(ac+m[0],0)),1),(mid(g(ac+m[1],0)),.7),(mid(g(ac+m[2],0)),1.1),(mid(g(ac+(2 if j<len(PL)-1 else 0),0)),1.7)],.32+.10*fu)
    if j==0 or j==G:roll(a,[mid(g(x,-1)) for x in(ac,ac+2,ac+4,ac+7,ac+9)],.05,.5)
    if j==G:n(a,'timpani',mid(g(ac,-2)),2.4,.5)
    DYN+=[(a+.02,.85+.35*fu),(max(a+.03,b-.02),.85+.35*fu)]
DYN.append((DUR+.01,.9))
def loc(x):return F(x[0],x[1]) if isinstance(x,list) else (C[min(x,len(C)-1)] if isinstance(x,int) else x)
def tramo(x,a,b,g):bed(x+1e-6,[(0,1 if a<.02 else 0)]+([(max(.001,a-.05),0),(a+.1,1)] if a>=.02 else [])+[(max(a+.15,b-.1),1),(b+.05,0),(DUR+.2,0)],g)
def murm():return bp(noise(DUR+1),200,1100)[:N]*(.5+.5*np.sin(2*np.pi*tt*2.3)*np.sin(2*np.pi*tt*3.7+1))
def agu():return bp(noise(DUR+1),500,4200)[:N]*(.55+.45*np.sin(2*np.pi*tt*.7)*np.sin(2*np.pi*tt*1.9))
for f in MU['fx']:
    k,a,b=f[0],loc(f[1]),loc(f[2]) if len(f)>2 else 0;G_=f[3] if len(f)>3 else None
    if k=='gente':tramo(murm(),a,b,G_ or -31)
    elif k=='agua':tramo(agu(),a,b,G_ or -34)
    elif k=='viento':tramo(wind(),a,b,G_ or -38)
    elif k=='grillos':cric(a,b,G_ or -42)
    elif k=='fuego':fire(a,b,G_ or -30)
    elif k=='pasos':foot(a,b,.36,G_ or -27)
    elif k=='brillo':shimmer(a,b,G_ or -34,44)
    elif k=='oveja':baa(a,G_ or -27,.2,330)
    elif k=='chivo':baa(a,G_ or -26,.2,250)
    elif k=='golpe':fxa(thump(.7),a,-19)
    elif k=='temblor':tramo(lp(noise(DUR+1),120)[:N]*(.7+.3*np.sin(2*np.pi*tt*7)),a,b,G_ or -24)
    elif k=='gota':
        q=.35;x=t_(q);fxa(np.sin(2*np.pi*(900*x+1500*x*x))*np.exp(-x/.07),a,-20)
    elif k=='bloques':
        for t in np.arange(a,b,.16):q=.07;fxa(bp(noise(q),300,1800)*env_exp(q,.015),t,-26-rng.random()*5,rng.uniform(-.4,.4))
