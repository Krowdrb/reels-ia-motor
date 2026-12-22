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
C=[0,E('l1')+.2,E('l2')+.2,E('l3')+.45,F('l4',.315),E('l4')+.3,E('l5')+.2,E('l6')+.4,F('l7',.40),E('l7')+.3,DUR]
tG=C[5]+(C[6]-C[5])*.30;tP=F('l9',.10)
# 1 el pesebre: nana en sol menor (arpa y celesta)
pad(0,C[1]+.1,[('contrabass','G2',.36),('cellos','D3',.34),('violas','A#3',.30)],.05,.5)
arp('harp',.0,C[1]-.1,['G3','D4','A#4','D5','A#4','D4'],.27,.42);mel('celesta',.55,C[1]-.2,[('D6',1),('A#5',1),('C6',1),('A5',2)],.34)
# 2 el camino: paso de cuerdas en pizzicato
pad(C[1],C[2]+.1,[('cellos','D#3',.32),('violas','G3',.30),('violins','A#4',.22)],.3,.5);arp('cellos_pizz',C[1]+.05,C[2]-.1,['D#2','A#2','G2','A#2'],.34,.5,.4);mel('oboe',C[1]+.2,C[2],[('G4',1),('A#4',1),('D5',2),('C5',1.4)],.32)
# 3 la puerta cerrada -> silencio
pad(C[2],E('l3')-.1,[('contrabass','D2',.42),('cellos','A2',.36),('violas','F#3',.28),('violas','C4',.24)],.3,.4)
for j in range(3):fxa(thump(.8,150),C[2]+.10+j*.21,-17,-.1)
SIL.append((E('l3')+.02,C[3]+.12))
# 4 nace: una sola luz, sol mayor muy suave
pad(C[3]+.1,C[4]+.1,[('violins','D5',.20),('violas','G3',.22)],.5,.4);roll(F('l4',.17),['G3','D4','G4','B4','D5','G5'],.07,.40)
pad(C[4],C[5]+.1,[('cellos','G2',.30),('cellos','D3',.28),('violas','B3',.28),('violins','G4',.22)],.4,.5);arp('harp',C[4]+.1,C[5]-.1,['G3','B3','D4','G4','D4','B3'],.29,.32);mel('flute',C[4]+.2,C[5]-.1,[('D5',1),('G5',1.5),('F#5',.7),('E5',1),('D5',2)],.32)
# 5 el campo: quietud y, de golpe, la gloria
pad(C[5],tG-.05,[('cellos','E3',.24),('violas','B3',.20)],.3,.15)
n(tG,'timpani','C3',2.4,.55);pad(tG,C[6]+.15,[('contrabass','C2',.52),('cellos','G2',.46),('violas','E4',.42),('violins','G4',.42),('violins','C5',.38),('horn','G3',.36)],.10,.5);roll(tG-.02,['C3','G3','C4','E4','G4','C5','E5','G5','C6'],.04,.5)
# 6 «les ha nacido un Salvador»: clímax
tS=F('l6',.62);pad(C[6],tS,[('contrabass','D2',.42),('cellos','A2',.40),('violas','F#4',.36),('violins','A4',.34),('violins','D5',.32)],.15,.3)
n(tS,'timpani','G2',2.6,.8);pad(tS,C[7]+.2,[('contrabass','G2',.62),('cellos','D3',.54),('cellos','G3',.5),('violas','B3',.48),('violas','D4',.46),('violins','G4',.48),('violins','B4',.48),('violins','G5',.42),('horn','D4',.46)],.06,.6);roll(tS-.03,['G3','B3','D4','G4','B4','D5','G5','B5','D6','G6'],.04,.55)
# 7-8 corren y lo encuentran
arp('violins_spic',C[7],C[8]-.02,['G4','B4','D5','B4'],.135,.5,.2);pad(C[7],C[8],[('cellos','C3',.4),('violas','E4',.36)],.05,.25)
pad(C[8],C[9]+.1,[('contrabass','G2',.40),('cellos','D3',.38),('violas','B3',.34),('violins','D5',.30)],.15,.4);mel('horn',C[8]+.05,C[9],[('D4',1),('G4',2)],.40)
# 9 la misma puerta: pregunta, y se abre
pad(C[9],E('l8')+.05,[('cellos','E3',.28),('violas','G3',.26),('violins','B4',.18)],.3,.3);SIL.append((E('l8')+.03,tP-.04))
pad(tP,DUR+.3,[('contrabass','G2',.48),('cellos','D3',.44),('violas','B3',.40),('violas','D4',.36),('violins','G4',.38),('violins','D5',.32)],.25,.8);roll(tP,['G3','D4','G4','B4','D5','G5','B5'],.06,.46);arp('harp',tP+.6,DUR-.5,['G3','D4','B4','D5','B4','D4'],.27,.34);mel('flute',tP+.3,DUR-.1,[('D5',1),('G5',1.5),('B5',1.2),('A5',.8),('G5',2)],.34);mel('celesta',DUR-1.3,DUR,[('D6',1),('A#5',.0001),('B5',1.2)],.3)
DYN=[(0,.95),(C[2],.9),(C[4],.75),(tG-.1,.7),(tG,1.2),(tS-.05,1.0),(tS,1.35),(C[7]+.2,1.1),(C[9],.8),(tP,.95),(DUR-.4,1.1),(DUR+.01,.4)]
cric(0,C[1],-44);cric(C[5],tG+.2,-40);bed(wind(),[(0,.3),(C[1],.4),(C[1]+.2,1),(C[2],.8),(C[5],.5),(C[7],1),(C[9],.4),(DUR+.01,.3)],-40)
fire(C[2],C[3],-33);fire(C[9],DUR,-34);foot(C[1],C[2],.36,-27);steps(C[1],C[2],.17,-30);foot(C[7],C[8],.15,-22);foot(C[7]+.07,C[8],.17,-25,.3);steps(C[7],C[8],.10,-27)
for t in(.35,1.1,1.9):d=.25;fxa(bp(noise(d),2500,9000)*np.sin(np.pi*t_(d)/d)**2,t,-32,-.2)          # paja
for t in(F('l4',.42),F('l4',.52),F('l4',.72)):d=.3;fxa(bp(noise(d),700,4000)*np.sin(np.pi*t_(d)/d)**2,t,-31,0)   # tela
baa(C[5]+.35,-33,-.5,330);baa(C[8]+.35,-35,.5,390);fxa(whoosh(.9),tG-.35,-21);shimmer(tG,C[7],-33,90);shimmer(F('l4',.17),F('l4',.3)+.6,-36,18);fxa(creak(),tP,-21,-.2);fxa(creak(),tP+.35,-23,.2);shimmer(tP+.4,DUR-.3,-37,30)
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
