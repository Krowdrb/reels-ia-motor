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
C=[0,E('l1')+.2,E('l2')+.3,E('l3')+.25,E('l4')+.25,E('l5')+.25,E('l6')+.45,E('l7')+.3,E('l8')+.4,DUR];d=lambda i,k:C[i]+(C[i+1]-C[i])*k
tM=d(2,.40);tG=d(5,.66)
def drum(a,b,st,g=-24,f=88):
    for j,t in enumerate(np.arange(a,b-.05,st)):
        if j%4 in(0,2,3):fxa(thump(.7,f if j%4==0 else f*1.45),t,g-(0 if j%4==0 else 6),-.1 if j%2 else .1)
# 1 el campamento: re mayor abierto, pandero y arpa
pad(0,C[1]+.1,[('contrabass','D2',.42),('cellos','A2',.38),('violas','F#3',.34),('violins','A4',.26)],.04,.5);roll(0,['D3','A3','D4','F#4','A4','D5'],.045,.45)
arp('harp',.35,C[1]-.1,['D4','A4','F#4','D5','A4','E5'],.235,.36);mel('flute',.5,C[1]-.1,[('A4',1),('D5',1),('E5',1),('F#5',1.6),('E5',.7),('D5',1.4)],.38);drum(.0,C[1],.235)
# 2 hambre: re menor, casi vacío -> silencio
pad(C[1],E('l2')-.05,[('contrabass','D2',.34),('cellos','A2',.30),('violas','F3',.26)],.4,.4);mel('clarinet',C[1]+.3,E('l2'),[('D4',1.4),('F4',1),('E4',1),('C4',.8),('D4',2)],.32);SIL.append((E('l2')+.03,C[2]+.12))
# 3 el rocío se levanta
pad(C[2]+.1,tM,[('violins','A4',.20),('violas','E4',.20)],.6,.4);pad(tM,C[3]+.1,[('contrabass','G2',.40),('cellos','D3',.38),('violas','B3',.36),('violins','G4',.32),('violins','D5',.28)],.4,.5)
arp('harp',C[2]+.3,tM,['A4','E5','B4'],.36,.24);roll(tM,['G3','B3','D4','G4','B4','D5','G5'],.06,.46);arp('celesta',tM+.3,C[3]-.1,['D6','B5','G5','A5','D6','G6'],.17,.24,1.);mel('horn',tM+.25,C[3],[('D4',1),('G4',1.2),('B4',1.6)],.36)
# 4 ¿qué es esto?
pad(C[3],C[4]+.1,[('cellos','E3',.26),('violas','G3',.26),('violins','B4',.20)],.3,.4);mel('oboe',C[3]+.1,F('l4',.55),[('E4',1),('G4',1),('B4',1),('A4',1.8)],.32);roll(F('l4',.62),['A3','D4','F#4','A4','D5'],.05,.42)
# 5 cada uno lo de un día: danza
pad(C[4],C[5]+.05,[('contrabass','D2',.40),('cellos','D3',.36),('violas','A3',.34),('violins','F#4',.28)],.05,.3);arp('violins_pizz',C[4]+.02,C[5]-.1,['D4','F#4','A4','F#4','G4','B4','A4','F#4'],.2,.5,.3);mel('flute',C[4]+.2,C[5]-.1,[('F#5',1),('G5',.5),('F#5',.5),('E5',1),('D5',1),('A5',2)],.36);drum(C[4],C[5]-.1,.2)
# 6 guardarlo: tensión, y los gusanos
pad(C[5],tG,[('contrabass','E2',.30),('cellos','A#2',.28),('violas','E3',.22)],.5,.4);arp('cellos_pizz',C[5]+.2,tG,['E2','E2','F2','E2'],.42,.4,.5);pad(tG,E('l6'),[('cellos','A#2',.34),('violas','E3',.32),('violins_trem','A#4',.22)],.2,.3);SIL.append((E('l6')+.02,C[6]+.10))
# 7 el doble y el descanso
pad(C[6]+.05,C[7]+.1,[('contrabass','G2',.38),('cellos','D3',.36),('violas','B3',.32),('violins','D5',.24)],.3,.5);arp('harp',C[6]+.15,C[7]-.1,['G3','D4','B4','D5','B4','D4'],.27,.36);mel('clarinet',C[6]+.3,C[7],[('B4',1),('D5',1),('A4',1),('G4',2)],.32);roll(d(6,.30),['D4','G4','B4','D5'],.05,.4)
# 8 la marcha: clímax
n(C[7],'timpani','D3',2.6,.8);pad(C[7],C[8]+.2,[('contrabass','D2',.62),('cellos','A2',.52),('cellos','D3',.5),('violas','F#3',.46),('violas','A3',.44),('violins','D5',.44),('violins','A5',.36),('horn','D4',.44)],.08,.6);roll(C[7]-.05,['D3','A3','D4','F#4','A4','D5','F#5','A5','D6'],.045,.55)
mel('violins',C[7]+.1,C[8]+.1,[('A4',1),('D5',1.4),('F#5',1.2),('E5',1),('D5',1.6)],.46);drum(C[7],C[8],.27,-20,74)
# 9 otra mañana: vuelve el principio
pad(C[8],DUR+.2,[('cellos','D3',.32),('violas','A3',.30),('violins','F#4',.24)],.4,.5);arp('harp',C[8]+.2,DUR-.2,['D4','A4','F#4','D5'],.3,.30);mel('flute',C[8]+.25,DUR,[('A4',1),('D5',1),('E5',2)],.32)
DYN=[(0,1.1),(C[1],1.05),(C[1]+.2,.8),(C[2],.7),(tM-.1,.8),(tM,1.05),(C[3]+.2,.85),(C[4],1),(C[5],.95),(C[5]+.1,.75),(C[6],.85),(C[7]-.1,.95),(C[7],1.35),(C[8]-.1,1.3),(C[8]+.2,.85),(DUR-.3,.9),(DUR+.01,.6)]
bed(wind(),[(0,.3),(C[1],.3),(C[1]+.2,1.3),(C[2],.8),(C[3],.3),(C[5],.2),(C[6],.3),(C[7],1.2),(C[8],.5),(DUR+.01,.3)],-37)
murm=lambda:bp(noise(DUR+1),250,900)[:N]*(.5+.5*np.sin(2*np.pi*tt*2.3)*np.sin(2*np.pi*tt*3.7+1))
bed(murm(),[(0,1),(C[1],1),(C[1]+.1,.05),(C[4],.05),(C[4]+.1,1.2),(C[5],1.2),(C[5]+.1,.02),(C[7],.1),(C[7]+.1,1),(C[8],.6),(DUR+.01,.5)],-40)
for t in(.3,.75):n_=.2;fxa(bp(noise(n_),2500,9000)*env_exp(n_,.04),t,-30,.2)
fxa(thump(.7,140),d(1,.66),-18,.1);d_=.5;fxa(lp(noise(d_),900)*env_exp(d_,.15),d(1,.7),-28,.2)
fxa(whoosh(1.2),tM-.6,-25);shimmer(tM,C[3],-31,60);shimmer(d(8,.35),DUR-.1,-34,30);steps(C[4],d(4,.65),.15,-28);foot(C[4],C[5],.33,-28);foot(C[7],C[8],.27,-24);foot(C[7]+.11,C[8],.31,-26,.3)
cric(C[5],d(5,.5),-42);fire(C[5],C[6],-36);x_=np.cumsum(rng.standard_normal(int(.5*SR)));fxa(bp(noise(.4),500,2600)*env_exp(.4,.12),d(5,.60),-22,0)
for k in range(26):q=.05;fxa(bp(noise(q),1200,5200)*np.sin(np.pi*t_(q)/q)**2,tG+.03+k*.05,-29-rng.random()*6,rng.uniform(-.25,.25))
for t in(d(6,.24),d(6,.44)):fxa(thump(.8,120),t,-20,.2)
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
