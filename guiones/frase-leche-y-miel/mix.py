"""Música, efectos y voz de la película -> out/mix.wav. Todo cuelga de los tiempos de timeline.json."""
import sys,os,json,numpy as np,soundfile as sf,soxr
HERE=os.path.dirname(os.path.abspath(__file__));LIB=os.environ.get('LIB') or os.path.dirname(os.path.dirname(HERE));sys.path.insert(0,LIB)
from core.audio import sampler as S
from core.audio.sfx import SR,add,bp,lp,hp,noise,brown,norm,t_,env_exp,whoosh,creak,thump,limit
from scipy.ndimage import uniform_filter1d as U,maximum_filter1d as MX
T=json.load(open(os.path.join(HERE,'timeline.json'),encoding='utf-8'));L=T['L'];DUR=T['DUR'];N=int(DUR*SR);tt=np.arange(N)/SR;S.seed(9);rng=np.random.default_rng(8);db=lambda x:10**(x/20)
E=lambda i:L[i]['at']+L[i]['dur'];F=lambda i,f:L[i]['at']+L[i]['dur']*f
env=lambda p:np.interp(tt,*zip(*p));rms=lambda x:np.sqrt(np.mean(x**2)+1e-12);ev=[]
def n(t,i,p,d,v,pan=0.,**k):
    if t<DUR-.05:ev.append(dict(t=max(0,t),inst=i,pitch=p,dur=max(.05,d),vel=v,pan=pan,**k))
PAN=dict(contrabass=0,cellos=-.2,violas=.12,violins=.28,horn=-.1,flute=.2,oboe=.15,clarinet=-.15)
def pad(a,b,ch,at=.5,re=.6):
    for i,p,v in ch:n(a,i,p,b-a,v,PAN.get(i,0),attack=at,release=re)
def mel(i,a,b,notes,v=.4,at=.07,re=.45):      # notas = [(nota, peso)]: la frase se reparte entre a y b
    w=sum(x[1] for x in notes);t=a
    for p,d in notes:
        d=d/w*(b-a)
        if p:n(t,i,p,d*1.02,v,PAN.get(i,.1),attack=at,release=re)
        t+=d
def arp(i,a,b,ps,st,v=.34,d=1.6):
    for j,t in enumerate(np.arange(a,b-.05,st)):n(t,i,ps[j%len(ps)],d,v*(1 if j%len(ps)==0 else .82),.25*np.sin(j*.9))
def roll(a,ps,st=.055,v=.42,d=2.6):
    for j,p in enumerate(ps):n(a+j*st,'harp',p,d,v,-.3+j*.6/len(ps))
fit=lambda x:np.pad(x,((0,max(0,N-len(x))),(0,0)))[:N];fx=np.zeros((N,2))
def bed(x,p,g,pan=0.):x=x[:N];add(fx,x*env(p)*db(g)/rms(x),0,1,pan)
def fxa(x,t,g,pan=0.):
    if 0<=t<DUR-.05:add(fx,norm(x),t,db(g),pan)
def steps(a,b,st,g,f=210,pan=.1):             # pasitos de Clawd
    for k,t in enumerate(np.arange(a,b,st)):d=.06;fxa(np.sin(2*np.pi*(f+30*(k%2))*t_(d))*env_exp(d,.012),t,g,pan)
def foot(a,b,st,g,pan=-.1):                   # pasos en tierra
    for k,t in enumerate(np.arange(a,b,st)):d=.13;fxa(bp(noise(d),180,1500)*env_exp(d,.03),t,g-(k%2)*2,pan)
def cric(a,b,g):                              # grillos
    x=np.zeros(N)
    for f,r,s in((4200,.62,0),(3700,.87,.3)):x+=np.sin(2*np.pi*f*tt)*(np.sin(2*np.pi*28*tt)>0)*((tt/r+s)%1<.32)*.6
    bed(x+1e-6,[(0,0),(max(.001,a),0),(a+.3,1),(b-.3,1),(b,0),(DUR+.01,0)] if a>.01 else [(0,1),(b-.3,1),(b,0),(DUR+.01,0)],g,.3)
def fire(a,b,g):                              # crepitar
    for t in np.arange(a,b,.09):
        if rng.random()<.6:d=.03;fxa(bp(noise(d),900,6000)*env_exp(d,.006),t+rng.random()*.05,g-rng.random()*8,rng.uniform(-.3,.3))
def baa(tc,g,p,f0):
    d=.62;x=t_(d);f=f0*(1+.03*np.sin(2*np.pi*11*x)-.08*x/d);ph=2*np.pi*np.cumsum(f)/SR;y=sum(np.sin(ph*h)/h**.7 for h in range(1,14));fxa(bp(y,450,2600)*(.6+.4*np.sin(2*np.pi*11*x))*np.sin(np.pi*x/d)**.6,tc,g,p)
def shimmer(a,b,g,k=40,lo=2200,hi=5200):      # brillo de luz
    for i in range(k):
        d=.5;x=t_(d);fxa(np.sin(2*np.pi*rng.uniform(lo,hi)*x)*np.exp(-x/.12)*(1-np.exp(-x/.004)),a+rng.random()*(b-a),g-rng.random()*6,rng.uniform(-.8,.8))
wind=lambda:bp(noise(DUR+1),180,900)[:N]*(.6+.4*np.sin(2*np.pi*tt/3.1+1))
SIL=[]                                        # silencios reales: (inicio, fin)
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
# ---------- mezcla ----------
mu=S.render(ev,dur=DUR+1);mu=fit(S.room(fit(mu),size=.7,mix=.28));mu*=env(DYN)[:,None]
def hush(x,k):
    for a,b in SIL:x*=env([(0,1),(max(.001,a-.10),1),(a+.12,k),(b-.05,k),(b,1),(DUR+.01,1)])[:,None]
    return x
mu=hush(mu,.03);fx=hush(fx,.30);vo=np.zeros(N)
for i in L:
    w,sr=sf.read(os.path.join(HERE,'voices',i+'.wav'),dtype='float32');w=soxr.resample(w,sr,SR);w=w/rms(w[np.abs(w)>.01]);k=int(L[i]['at']*SR);e=min(N,k+len(w));vo[k:e]+=w[:e-k]
act=np.abs(vo)>1e-3;vo*=db(-17)/rms(vo[act]);vs=S.room(np.stack([vo,vo],1),size=.35,mix=.08)[:N]
sp=U(MX(act.astype(float),int(.2*SR)),int(.2*SR));mu*=db(-21)/rms(mu);mu*=db(-6.5*sp)[:,None];fx*=db(-5*sp)[:,None]
for i in L:                                   # la voz siempre queda al menos 9 dB por encima
    a,b=int(L[i]['at']*SR),int(E(i)*SR);r=20*np.log10(rms(vs[a:b])/rms((mu+fx)[a:b]))
    if r<9:
        g=np.ones(N);g[a:b]=db(r-9);g=U(g,int(.18*SR))[:,None];mu*=g;fx*=g
mx=(mu+fx+vs)*env([(0,1),(DUR-.12,1),(DUR,0)])[:,None];mx=np.stack([limit(mx[:,c],.89) for c in(0,1)],1);os.makedirs(os.path.join(HERE,'out'),exist_ok=True);sf.write(os.path.join(HERE,'out','mix.wav'),mx,SR);print('mezcla lista',DUR)
for i in L:
    a,b=int(L[i]['at']*SR),int(E(i)*SR);print(i,'voz-fondo dB',round(20*np.log10(rms(vs[a:b])/rms((mu+fx)[a:b])),1))
