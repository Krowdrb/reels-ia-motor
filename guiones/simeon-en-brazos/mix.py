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
C=[0,E('l1')+.2,E('l2')+.25,E('l3')+.25,E('l4')+.25,E('l5')+.35,E('l6')+.30,E('l7')+.35,E('l8')+.3,DUR];d=lambda i,k:C[i]+(C[i+1]-C[i])*k
# 1 en el templo: la mayor, abierto y contenido
pad(0,C[1]+.1,[('contrabass','A2',.38),('cellos','E3',.36),('violas','C#4',.32),('violins','A4',.24)],.05,.5);roll(0,['A3','E4','A4','C#5','E5'],.06,.44);arp('harp',.7,C[1]-.1,['A3','E4','C#5','E4','B4','E4'],.31,.34);mel('horn',.9,C[1]-.1,[('E3',1),('A3',1.4),('C#4',1),('B3',.8),('A3',1.6)],.38)
# 2 esperar: fa sostenido menor, los días giran
pad(C[1],C[2]+.1,[('contrabass','F#2',.32),('cellos','C#3',.30),('violas','A3',.28)],.3,.4);arp('harp',C[1]+.05,C[2]-.1,['F#3','C#4','A4','C#4'],.2,.38);mel('oboe',C[1]+.2,C[2],[('C#5',1),('B4',.6),('A4',1),('F#4',2)],.32)
for j,t in enumerate(np.arange(C[1]+.1,C[2]-.1,.4)):fxa(np.sin(2*np.pi*(1500 if j%2 else 1900)*t_(.03))*env_exp(.03,.006),t,-36,.3)
# 3 la promesa
pad(C[2],C[3]+.1,[('contrabass','D2',.36),('cellos','A2',.34),('violas','F#3',.32),('violins','D5',.24)],.5,.5);roll(C[2]+.15,['D3','A3','D4','F#4','A4','D5'],.08,.42);mel('flute',C[2]+.6,C[3],[('A4',1),('D5',1),('E5',1),('F#5',1.6),('E5',1.4)],.34);mel('celesta',C[2]+1.2,C[3],[('D6',1),('A5',1),('F#6',1.5)],.24)
# 4 subir al templo
pad(C[3],C[4]+.1,[('cellos','E3',.36),('violas','B3',.34),('violins','G#4',.28)],.15,.4);arp('violins_pizz',C[3]+.03,C[4]-.1,['E4','G#4','B4','E5','B4','G#4'],.18,.5,.3);mel('horn',C[3]+.1,C[4],[('B3',1),('E4',1),('G#4',1.8)],.40)
# 5 la familia: tema tierno
pad(C[4],C[5]+.05,[('contrabass','A2',.32),('cellos','E3',.32),('violas','C#4',.30),('violins','E4',.22)],.2,.4);arp('harp',C[4]+.05,C[5]-.2,['A3','C#4','E4','A4','E4','C#4'],.27,.38);mel('clarinet',C[4]+.25,C[5]-.2,[('E4',1),('A4',1.2),('C#5',1),('B4',1),('A4',.8),('F#4',1),('E4',2)],.34);SIL.append((E('l5')+.05,F('l6',0)-.04))
# 6 en sus brazos
tB=F('l6',.42);pad(F('l6',0),tB,[('violins','E5',.18),('violas','A3',.20)],.3,.3);roll(tB,['D3','A3','D4','F#4','A4','D5','F#5'],.07,.46);pad(tB,C[6]+.1,[('contrabass','D2',.42),('cellos','A2',.38),('violas','F#3',.36),('violins','D5',.30),('violins','A4',.28)],.3,.4)
# 7 mis ojos han visto: clímax
tS=F('l7',.26);n(tS,'timpani','A2',2.8,.78);pad(tS,C[7]+.2,[('contrabass','A2',.60),('cellos','E3',.52),('cellos','A3',.48),('violas','C#4',.46),('violas','E4',.44),('violins','A4',.46),('violins','C#5',.44),('violins','A5',.42),('horn','E4',.46)],.08,.6);roll(tS-.04,['A3','C#4','E4','A4','C#5','E5','A5','C#6','E6'],.045,.55);mel('violins',tS+.15,C[7]+.1,[('E5',1),('A5',1.3),('C#6',1.8)],.44)
# 8 un bebé: todo se recoge
pad(C[7]+.1,F('l8',.6),[('cellos','F#3',.30),('violas','C#4',.28)],.3,.3);tV=F('l8',.62);pad(tV,C[8]+.1,[('cellos','D3',.30),('violas','A3',.28),('violins','F#4',.24)],.25,.4);mel('celesta',tV,C[8]+.3,[('F#5',1),('A5',1),('D6',1.6)],.38);arp('harp',tV,C[8],['D4','A4','F#4','A4'],.26,.34)
# 9 cierre
pad(C[8],DUR+.2,[('cellos','E3',.30),('violas','C#4',.28),('violins','A4',.22)],.3,.5);arp('harp',C[8]+.1,DUR-.2,['A3','E4','C#5','E4'],.31,.32);mel('flute',C[8]+.3,DUR,[('E5',1),('C#5',1),('B4',2)],.30)
DYN=[(0,1.05),(C[1],1),(C[1]+.2,.8),(C[2],.85),(C[3],1),(C[4],.9),(C[5],.8),(tB,1),(tS-.05,1.05),(tS,1.35),(C[7]-.1,1.25),(C[7]+.2,.75),(C[8],.85),(DUR-.3,.9),(DUR+.01,.6)]
murm=bp(noise(DUR+1),250,1000)[:N]*(.5+.5*np.sin(2*np.pi*tt*2.3)*np.sin(2*np.pi*tt*3.7+1))
bed(murm,[(0,.8),(C[1],.8),(C[1]+.1,.02),(C[3],.02),(C[3]+.1,1),(C[5]-.1,1.1),(C[5]+.4,.25),(tS,.3),(C[7],.5),(DUR+.01,.6)],-40)
bed(wind(),[(0,.1),(C[1],.1),(C[1]+.1,1),(C[3],.9),(C[3]+.1,.2),(DUR+.01,.1)],-41);cric(C[2],C[3],-41);fire(C[1],C[3],-39);shimmer(0,C[1],-37,34);shimmer(C[2]+.1,C[3],-35,34);shimmer(tB,tS,-35,30);shimmer(tS,C[7],-32,60);shimmer(tV,DUR,-36,40)
foot(C[3],C[4],.30,-25);steps(C[3],C[4],.16,-29);foot(C[4],d(4,.95),.34,-28);foot(C[4]+.1,d(4,.95),.37,-30,.2)
def coo(tc,g,p=0):q=.5;x=t_(q);f=430+45*np.sin(np.pi*x/q)+9*np.sin(2*np.pi*24*x);fxa(np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*x/q)**1.3,tc,g,p)
coo(F('l5',.72),-27,.2);coo(F('l5',.88),-29,.25)
for t in np.arange(C[6]+.05,C[6]+1.9,.30):q=.15;fxa(bp(noise(q),250,2400)*np.sin(np.pi*t_(q)/q)**2,t,-28-3*(t-C[6]),.2)
q_=.4;fxa(bp(noise(q_),600,3600)*np.sin(np.pi*t_(q_)/q_)**2,F('l6',.2),-30,0)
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
