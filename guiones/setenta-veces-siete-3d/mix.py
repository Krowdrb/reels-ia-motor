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
C=[0,E('l1')+.2,E('l2')+.2,F('l4',-.05),E('l4')+.2,E('l5')+.3,E('l6')+.2,E('l7')+.45,E('l8')+.3,DUR];d=lambda i,k:C[i]+(C[i+1]-C[i])*k
def coin(t,g,p=0.,f=3200):                   # una moneda
    q=.35;x=t_(q);fxa((np.sin(2*np.pi*f*x)+.6*np.sin(2*np.pi*f*1.52*x)+.35*np.sin(2*np.pi*f*2.31*x))*np.exp(-x/.07),t,g,p)
def coins(a,b,g,k):
    for i in range(k):coin(a+rng.random()*(b-a),g-rng.random()*8,rng.uniform(-.6,.6),rng.uniform(2400,5200))
# 1 el salón: do menor solemne
pad(0,C[1]+.1,[('contrabass','C2',.44),('cellos','G2',.40),('cellos','C3',.36),('violas','D#3',.34),('violins','G4',.22)],.05,.5);n(.02,'timpani','C3',2.2,.55);mel('horn',.25,C[1]-.1,[('C4',1),('D#4',1),('G4',1.4),('F4',.8),('D#4',.8),('D4',1.6)],.42);arp('harp',.3,C[1]-.1,['C3','G3','D#4','G3'],.30,.32)
# 2 la pregunta junto al lago
pad(C[1],C[2]+.1,[('cellos','G#2',.32),('violas','D#4',.28),('violins','C5',.22)],.3,.5);arp('harp',C[1]+.05,C[2]-.1,['G#3','D#4','C5','D#4'],.28,.36);mel('oboe',C[1]+.3,C[2],[('C5',1),('D#5',1.2),('D5',.8),('C5',1.6)],.32)
# 3 setenta veces siete: se abre
tJ=F('l3',.40);pad(C[2],tJ,[('violas','D#4',.24),('violins','A#4',.20)],.3,.3);pad(tJ,C[3]+.1,[('contrabass','D#2',.44),('cellos','A#2',.40),('violas','G3',.36),('violins','D#5',.34),('violins','G4',.32),('horn','A#3',.34)],.15,.5);roll(tJ,['D#3','A#3','D#4','G4','A#4','D#5','G5'],.055,.48);arp('celesta',tJ+.4,C[3]-.1,['D#6','A#5','G5','A#5','D#6','G6'],.13,.22,.9)
# 4 la súplica
pad(C[3]+.05,C[4]+.1,[('contrabass','C2',.34),('cellos','G2',.32),('violas','D#3',.28)],.3,.4);mel('cellos',C[3]+.3,C[4],[('G3',1),('G#3',1),('G3',1),('F3',1),('D#3',1),('D3',1.6)],.38);arp('harp',C[3]+.2,C[4]-.1,['C3','G3','C4'],.42,.28)
# 5 la compasión: clímax en mi bemol mayor
tA=F('l5',.50);pad(C[4],tA,[('cellos','G#2',.30),('violas','C4',.28),('violins','D#4',.22)],.2,.3);n(tA,'timpani','D#3',2.8,.8);pad(tA,C[5]+.15,[('contrabass','D#2',.60),('cellos','A#2',.52),('cellos','D#3',.48),('violas','G3',.46),('violas','A#3',.44),('violins','D#5',.46),('violins','G4',.44),('violins','G5',.40),('horn','A#3',.46)],.08,.5);roll(tA-.04,['D#3','G3','A#3','D#4','G4','A#4','D#5','G5','A#5','D#6'],.045,.55);mel('violins',tA+.15,C[5]+.05,[('A#4',1),('D#5',1.2),('G5',1.6)],.46)
# 6 la calle: ligera, y se tuerce
pad(C[5]+.05,d(5,.42),[('cellos','C3',.30),('violas','G3',.28)],.1,.3);arp('violins_pizz',C[5]+.03,d(5,.42),['C4','G4','D#4','G4'],.18,.5,.3);pad(d(5,.42),C[6]+.1,[('contrabass','C2',.40),('cellos','F#2',.34),('violas','C3',.32),('violins_trem','D#4',.20)],.12,.3)
for j,t in enumerate(np.arange(d(5,.42),C[6],.25)):n(t,'cellos_spic',['C2','C2','D#2','C2'][j%4],.2,.5,-.2)
# 7 la cárcel -> silencio
tR=F('l7',.72);pad(C[6],tR,[('contrabass','C2',.40),('cellos','F#2',.32)],.1,.1);n(tR,'timpani','C3',2.0,.7);SIL.append((E('l7')+.10,C[7]+.12))
# 8 el rey pregunta
pad(C[7]+.1,C[8]+.1,[('contrabass','G#1',.38),('cellos','D#3',.34),('violas','C4',.30),('violins','G4',.22)],.4,.5);mel('horn',C[7]+.3,C[8],[('C4',1),('D#4',1),('G#4',1.6),('G4',1.6)],.38)
# 9 la puerta se abre
pad(C[8]+.05,DUR+.3,[('contrabass','D#2',.44),('cellos','A#2',.40),('violas','G3',.36),('violins','D#5',.30),('violins','A#4',.28)],.5,.5);roll(d(8,.15),['D#3','A#3','D#4','G4','A#4','D#5','G5'],.08,.46);mel('flute',d(8,.25),DUR,[('G5',1),('A#5',1.2),('G5',1.6)],.34)
DYN=[(0,1.1),(C[1],1),(C[1]+.2,.85),(tJ-.05,.85),(tJ,1.1),(C[3],.9),(C[4],.85),(tA-.05,.9),(tA,1.35),(C[5]-.1,1.2),(C[5]+.1,.9),(C[6],1.05),(C[7],.9),(C[8],1),(DUR-.3,1.15),(DUR+.01,.8)]
agua=bp(noise(DUR+1),250,1600)[:N]*(.45+.55*np.sin(2*np.pi*tt/3.3)**2)
bed(agua,[(0,0),(C[1]-.02,0),(C[1]+.15,1),(C[3]-.1,1),(C[3]+.1,0),(DUR+.01,0)],-35);bed(wind(),[(0,.1),(C[5],.1),(C[5]+.1,.7),(C[6],.6),(C[6]+.1,.2),(DUR+.01,.1)],-41)
fire(0,C[1],-39);fire(C[3],C[5],-40);fire(C[6],C[7],-36);fire(C[7],C[8],-40)
coins(.05,1.0,-33,14);coins(1.4,C[1],-40,10);shimmer(tJ,C[3],-34,50);coins(tA,C[5],-29,46);shimmer(tA+.1,C[5],-33,60);fxa(whoosh(1.0),tA-.4,-24)
foot(C[5],d(5,.42),.30,-26)
for j in range(9):coin(C[5]+.15+j*.09,-33-j*.5,.0,2100+rng.random()*300)
fxa(creak(),F('l7',.30),-19,.1);fxa(thump(1.,75),tR,-11,.05);q_=.6;x_=t_(q_);fxa((np.sin(2*np.pi*410*x_)+.7*np.sin(2*np.pi*655*x_)+.5*np.sin(2*np.pi*1130*x_))*np.exp(-x_/.14),tR+.01,-20,.1)
fxa(creak(),d(8,.12),-20,-.1);fxa(creak(),d(8,.30),-23,-.1);shimmer(d(8,.35),DUR-.05,-35,30)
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
