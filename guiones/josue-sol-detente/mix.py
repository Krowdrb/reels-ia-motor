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
# ---------- música y efectos: Josué ----------
C=[0,E('l1')+.2,E('l2')+.25,E('l3')+.3,E('l4')+.25,E('l5')+.4,E('l6')+.5,E('l7')+.35,E('l8')+.3,DUR]
SIL=[(E('l2')+.12,F('l3',0)-.04),(E('l6')+.06,F('l7',0)-.02)]
def cuerno(a,g,q=1.3,f0=233.):                 # cuerno de carnero
    x=t_(q);f=f0*(1+.03*np.sin(2*np.pi*5.2*x)*np.clip(x/.5,0,1))*np.where(x<.18,.75,1.);ph=2*np.pi*np.cumsum(f)/SR;y=sum(np.sin(ph*h)/h**1.1 for h in range(1,9));fxa(lp(y,1900)*np.clip(np.minimum(x/.06,(q-x)/.35),0,1),a,g,-.25)
# 1 la loma: re, heroico y abierto
pad(0,C[1]+.05,[('contrabass','D2',.44),('cellos','A2',.40),('violas','F#3',.36),('violins','D4',.26),('horn','A3',.34)],.05,.4);roll(0,['D3','A3','D4','F#4','A4'],.05,.48);mel('horn',.5,C[1],[('D4',1),('A4',1.4),('G4',.6),('F#4',.8),('E4',.8),('A4',1.8)],.44);arp('cellos',.4,C[1]-.05,['D3','A3','D4','A3'],.20,.30,.25)
# 2 Gabaón rodeada: re menor, acoso
pad(C[1],E('l2')+.12,[('contrabass','D2',.42),('cellos','A2',.38),('violas','F3',.34),('violins','C#5',.20)],.1,.2)
for j,t in enumerate(np.arange(C[1]+.02,E('l2')-.1,.30)):n(t,'cellos',['D2','D2','D#2','D2'][j%4],.18,.46,attack=.01,release=.08)
mel('oboe',C[1]+.3,E('l2')+.05,[('A4',1),('A#4',.8),('A4',.7),('F4',1),('E4',1.5)],.36)
# 3 no tengas miedo
pad(F('l3',0),C[3]+.05,[('cellos','G2',.34),('violas','D4',.32),('violins','B4',.28)],.3,.4);tM=F('l3',.50);roll(tM,['G3','D4','G4','B4','D5'],.06,.46);n(tM,'celesta','G5',1.6,.36);mel('flute',tM+.05,C[3],[('D5',1),('G5',1.6)],.34)
# 4 toda la noche: marcha
for j,t in enumerate(np.arange(C[3]+.02,C[4]-.05,.255)):n(t,'cellos',['E2','B2','E3','B2'][j%4],.2,.44,attack=.01,release=.08);n(t,'violins_pizz',['E4','G4','B4','G4'][j%4],.25,.32)
pad(C[3],C[4]+.05,[('contrabass','E2',.42),('violas','G3',.34)],.1,.25);mel('horn',C[3]+.1,C[4],[('E3',1),('G3',.7),('B3',1.5)],.40)
# 5 de repente
tR=F('l5',.02);n(tR,'timpani','C2',1.6,.72);pad(tR,C[5]+.05,[('contrabass','C2',.50),('cellos','G2',.46),('violas','E4',.42),('violins','G4',.38),('horn','C4',.46)],.04,.35)
for j,t in enumerate(np.arange(tR+.2,E('l5'),.175)):n(t,'violins',['G4','C5','E5','G5','E5','C5'][j%6],.15,.36,attack=.01,release=.06)
mel('horn',F('l5',.36),C[5],[('C4',.6),('E4',.6),('G4',1.4),('A4',1)],.48)
# 6 delante de todos: la música se queda quieta y sube
pad(C[5],F('l6',.72),[('contrabass','A1',.32),('cellos','E3',.30),('violas','A3',.28)],.3,.3);mel('clarinet',C[5]+.2,F('l6',.70),[('E4',1),('F#4',.8),('A4',1),('B4',1.4)],.34);tS=F('l6',.73);n(tS,'timpani','A1',1.4,.46);pad(tS,E('l6')+.10,[('contrabass','A1',.44),('cellos','E3',.44),('violas','C#4',.40),('violins','A4',.36),('violins','E5',.32)],.08,.12)
# 7 el sol se detuvo: clímax
t7=F('l7',.02);n(t7,'timpani','D2',3.2,.84);pad(t7,C[7]+.1,[('contrabass','D2',.58),('cellos','A2',.52),('cellos','D3',.48),('violas','F#4',.46),('violins','A4',.44),('violins','D5',.44),('horn','D4',.52)],.05,.5);roll(t7-.02,['D2','A2','D3','F#3','A3','D4','F#4','A4','D5'],.035,.58);mel('violins',t7+.5,C[7]+.05,[('A4',1),('D5',1),('F#5',1.8)],.48);arp('celesta',t7+.3,C[7],['D5','A5','F#5','A5'],.24,.32,1.2)
# 8 nunca hubo otro día así
pad(C[7],F('l8',.52),[('contrabass','B1',.40),('cellos','F#3',.38),('violas','D4',.36),('violins','B4',.28)],.15,.35);mel('flute',C[7]+.05,F('l8',.52),[('F#5',1),('E5',.7),('D5',1),('B4',1.4)],.36)
pad(F('l8',.52),C[8]+.05,[('contrabass','G2',.46),('cellos','D3',.44),('violas','B3',.42),('violins','G4',.38),('horn','B3',.38)],.15,.45);mel('violins',F('l8',.54),C[8],[('D5',1),('G5',1.4),('F#5',.7),('E5',.8),('D5',1.6)],.44);arp('harp',F('l8',.52),C[8],['G3','D4','G4','B4','D5','B4'],.18,.36,1.1)
# 9 otra vez la loma
pad(C[8],DUR+.2,[('contrabass','A1',.36),('cellos','E3',.34),('violas','C#4',.30)],.2,.5);arp('cellos',C[8]+.1,DUR-.1,['A2','E3','A3','E3'],.20,.28,.25);mel('horn',C[8]+.15,DUR,[('E4',1),('G4',.8),('A4',1.8)],.36)
DYN=[(0,1.08),(C[1],1),(E('l2'),1.0),(F('l3',0),.75),(C[3],.95),(C[4],1.05),(tR,1.25),(C[5],1),(C[5]+.2,.75),(tS,.95),(t7-.04,1),(t7,1.42),(C[7],1.15),(F('l8',.5),.95),(F('l8',.7),1.2),(C[8],1),(C[8]+.15,.88),(DUR-.2,1),(DUR+.01,.8)]
bed(wind(),[(0,.7),(C[1],.6),(C[2],.5),(C[3],.7),(C[4],.6),(C[5],.9),(E('l6'),1.3),(t7,.4),(E('l7'),.3),(C[8],.7),(DUR+.01,.7)],-36);cric(C[2]+.1,C[3],-43);fire(C[1],C[2],-31);fire(C[2],C[4],-35)
for v in(0,.08,.17):foot(C[3]+v,C[4],.36,-24-4*v,(-.3,.2,.4)[int(v*12)%3])
cuerno(tR-.02,-17);cuerno(tR+.55,-24,1.0,262.)
murm=bp(noise(DUR+1),200,1000)[:N]*(.5+.5*np.sin(2*np.pi*tt*2.3)*np.sin(2*np.pi*tt*3.7+1));bed(murm+1e-6,[(0,.2),(C[1],.4),(C[2]-.05,.4),(C[2]+.1,0),(C[4]-.02,0),(tR+.2,1.5),(C[5],.6),(C[5]+.4,.35),(E('l6'),.2),(E('l6')+.1,0),(t7+.6,.3),(DUR+.01,.2)],-31)
g_=1.8;fxa(lp(noise(g_),420)*np.sin(np.pi*t_(g_)/g_)**.7*(.7+.3*np.sin(2*np.pi*9*t_(g_))),tR+.15,-20)
q=2.6;fxa(lp(noise(q),150)*np.exp(-t_(q)/.9),t7,-13);shimmer(t7,C[7],-32,70);shimmer(tM,C[3],-34,30);shimmer(F('l8',.5),C[8],-36,34);shimmer(0,C[1],-40,16)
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
