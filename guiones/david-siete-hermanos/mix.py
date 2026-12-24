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
# ---------- música y efectos: David ----------
C=[0,E('l1')+.2,E('l2')+.22,E('l3')+.22,E('l4')+.3,E('l5')+.42,E('l6')+.25,E('l7')+.30,E('l8')+.32,DUR]
SIL=[(E('l5')+.10,F('l6',0)-.06)]
# 1 siete hermanos: sol mayor, una nota que baja por cada «no»
pad(0,C[1]+.05,[('contrabass','G2',.36),('cellos','D3',.34),('violas','B3',.30),('violins','G4',.24)],.05,.5);roll(0,['G3','D4','G4','B4','D5'],.06,.46)
T0,T1=F('l1',.10),F('l1',.62)
for i in range(7):t=T0+(T1-T0)*i/7+.1;n(t,'harp',['D5','C5','B4','A4','G4','F#4','E4'][i],1.3,.44,-.3+.1*i);n(t,'cellos',['G3','G3','E3','E3','C3','C3','A2'][i],.32,.30,attack=.03,release=.15)
mel('oboe',F('l1',.62),C[1],[('E4',1),('G4',1),('A4',1.8)],.34)
# 2 el camino a Belén
pad(C[1],C[2]+.05,[('contrabass','C2',.34),('cellos','G2',.34),('violas','E4',.30),('violins','G4',.24)],.12,.35);arp('harp',C[1]+.05,C[2]-.05,['C3','G3','E4','G3','D4','G3'],.24,.32,1.2);mel('flute',C[1]+.15,C[2],[('G4',1),('C5',1),('D5',.6),('E5',1.4),('D5',.6),('C5',1.4)],.38)
# 3 el mayor: marcha noble
pad(C[2],C[3]+.05,[('contrabass','E2',.44),('cellos','B2',.40),('violas','G3',.36),('horn','E4',.40)],.07,.3);mel('horn',C[2]+.05,C[3],[('B3',1),('E4',1),('G4',1.6),('F#4',.6),('E4',1.2)],.46)
for j,t in enumerate(np.arange(C[2]+.05,F('l3',.62),.46)):n(t,'timpani','E2' if j%2==0 else 'B2',.6,.44)
# 4 Dios habla: luz
tG=F('l4',.10);n(tG,'timpani','C2',2.2,.42);pad(tG,C[4]+.1,[('contrabass','C2',.34),('cellos','G3',.34),('violas','D4',.32),('violins','E5',.24)],.35,.5);roll(F('l4',.60),['C4','E4','G4','B4','D5','G5'],.07,.46);mel('violins',F('l4',.64),C[4],[('D5',1),('G5',1.6)],.34);mel('celesta',F('l4',.64),C[4],[('G5',1),('B5',1),('D6',1.4)],.30)
# 5 uno por uno: siete pasos
q5=E('l5')+.1-C[4];pad(C[4],E('l5')+.12,[('cellos','A2',.32),('violas','E3',.30)],.1,.2)
for i in range(7):t=C[4]+q5*(i*.128+.12)/1.12;n(t,'violins_pizz',['E5','D5','C5','B4','A4','G4','E4'][i],.5,.52,.4-.12*i);n(t,'cellos','A2',.18,.44,attack=.02,release=.1)
# 6 el menor: el vuelo al monte
tV=F('l6',.40);pad(C[5]+.05,tV,[('cellos','D3',.28),('violas','A3',.26)],.15,.3);mel('clarinet',C[5]+.1,tV,[('A4',1),('B4',1),('A4',1.4)],.32)
pad(tV,C[6]+.05,[('contrabass','G2',.38),('cellos','D3',.36),('violas','B3',.34),('violins','D5',.32)],.3,.4);arp('harp',tV,C[6]-.05,['G3','B3','D4','G4','B4','D5','G5','D5'],.16,.34,1.4);mel('flute',tV+.15,C[6],[('B4',1),('D5',1),('G5',1.6),('F#5',.6),('D5',1.4)],.44)
# 7 llega David
tE=F('l7',.50);pad(C[6],tE,[('contrabass','E2',.34),('cellos','B2',.34),('violas','G3',.32)],.1,.3);arp('violins_pizz',C[6],tE-.05,['E4','G4','B4','G4'],.17,.44,.3)
n(tE,'timpani','C2',2.0,.50);pad(tE,C[7]+.05,[('contrabass','C2',.42),('cellos','G2',.40),('violas','E4',.38),('violins','G4',.34),('horn','C4',.36)],.15,.3);mel('violins',tE+.1,C[7],[('E5',1),('G5',1.6)],.38)
# 8 la unción: clímax
tS=F('l8',.10);roll(C[7],['D3','A3','D4','F#4','A4','C5'],.05,.46);n(tS,'timpani','G2',2.6,.74);pad(tS,C[8]+.2,[('contrabass','G2',.56),('cellos','D3',.52),('cellos','G3',.46),('violas','B3',.44),('violas','D4',.42),('violins','G4',.44),('violins','B5',.38),('horn','D4',.46)],.08,.6);roll(tS,['G2','D3','G3','B3','D4','G4','B4','D5','G5'],.05,.54);mel('violins',tS+.12,C[8]+.1,[('D5',1),('G5',1.3),('B5',1.2),('A5',.7),('G5',1),('A5',.8),('B5',1.8)],.44)
# 9 vuelve al comienzo
pad(C[8],DUR+.2,[('cellos','D3',.30),('violas','A3',.28),('violins','F#4',.22)],.25,.5);arp('harp',C[8]+.05,DUR-.1,['D3','A3','F#4','A3'],.24,.30,1.0);mel('flute',C[8]+.3,DUR,[('A4',1),('D5',1),('E5',.8),('D5',2)],.32)
DYN=[(0,1.05),(C[1],.95),(C[2],1),(C[2]+.1,1.12),(C[3],1),(C[3]+.15,.75),(F('l4',.6),.9),(C[4],.9),(C[5],.8),(tV,.95),(C[6]-.1,1.15),(C[6]+.1,.9),(tE,1.1),(C[7],1.0),(tS,1.38),(C[8]-.1,1.25),(C[8]+.2,.82),(DUR-.3,.95),(DUR+.01,.7)]
bed(wind(),[(0,.7),(C[3],.6),(tG,1.3),(C[4],.7),(tV,.8),(tV+.5,1.6),(C[6],.9),(DUR+.01,.7)],-38)
def ave(t,g,p):                                # pajarillo
    for j in range(3):q=.09;x=t_(q);fxa(np.sin(2*np.pi*np.cumsum(3100+900*np.sin(np.pi*x/q)+j*160)/SR)*np.sin(np.pi*x/q),t+j*.13,g,p)
for t,p in((.5,-.5),(2.6,.5),(C[1]+.6,.4),(C[2]+1.2,-.6),(C[4]+.5,.6),(C[6]+.4,-.4),(C[8]+.8,.5)):ave(t,-35,p)
foot(C[1],C[2],.40,-26,.05);steps(C[1],C[2],.18,-32);foot(C[4],E('l5'),.19,-27,.1);foot(C[6],F('l7',.50),.20,-28);baa(F('l6',.76),-29,.4,330);baa(F('l6',.95),-31,-.4,410);baa(F('l3',.05),-40,-.6,360)
fxa(bp(noise(1.2),200,1400)*np.sin(np.pi*t_(1.2)/1.2)**2,tV+.1,-25);q=1.1;x=t_(q);fxa(bp(noise(q),700,2600)*np.sin(np.pi*x/q)*(.6+.4*np.sin(2*np.pi*9*x)),F('l8',.24),-34)
shimmer(tG,F('l4',.6),-33,36);shimmer(F('l4',.62),C[4],-33,30);shimmer(tE,C[7],-32,40);shimmer(tS,C[8],-30,80);shimmer(F('l9',.5),DUR,-36,30)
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
