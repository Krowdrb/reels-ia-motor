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
C=[0,E('l1')+.2,E('l2')+.25,E('l3')+.25,E('l4')+.5,E('l5')+.3,E('l6')+.25,E('l7')+.25,E('l8')+.4,DUR];d=lambda i,k:C[i]+(C[i+1]-C[i])*k
# risas de Clawd y risas suaves: pequeños saltos de tono, sin voz humana
def ji(t,k=5,g=-27,f=520,pan=0.):
    for j in range(k):q=.09;x=t_(q);fxa(np.sin(2*np.pi*(f*(1.12-.05*j)*x-260*x*x))*np.sin(np.pi*x/q)**1.2,t+j*.115,g-j*1.2,pan)
# 1 la cuna vacía: canción de cuna en fa menor, 3/4
pad(0,C[1]+.1,[('contrabass','F2',.36),('cellos','C3',.34),('violas','G#3',.30)],.05,.5);arp('harp',0,C[1]-.1,['F3','C4','G#4','C4','G#4','C4'],.30,.42);mel('celesta',.6,C[1]-.1,[('C6',1.5),('G#5',.5),('F5',1),('G5',1),('G#5',.5),('C6',2)],.32)
# 2 la promesa, y la risa
pad(C[1],C[2]+.1,[('contrabass','C#2',.40),('cellos','G#2',.36),('violas','F3',.34),('violins','C5',.26)],.4,.5);roll(C[1]+.05,['C#3','G#3','C#4','F4','G#4','C5'],.07,.44);mel('horn',C[1]+.3,F('l2',.55),[('G#3',1),('C#4',1),('F4',1.6)],.36);mel('clarinet_stac',F('l2',.78),F('l2',1.05),[('F5',1),('D#5',1),('C5',1),('G#4',1)],.42,.01,.1)
# 3 Sara también
pad(C[2],C[3]+.05,[('cellos','G#2',.28),('violas','D#4',.26),('violins','C5',.20)],.3,.4);arp('violins_pizz',C[2]+.1,C[3]-.2,['G#3','D#4','C4','D#4'],.24,.48,.3);mel('oboe',C[2]+.15,F('l3',.52),[('C5',1),('D#5',1),('C5',1.5)],.30);mel('flute_stac',F('l3',.56),E('l3'),[('G#5',1),('F5',1),('D#5',1),('C5',1)],.40,.01,.1)
# 4 demasiado tarde: se apaga
pad(C[3],E('l4')-.05,[('contrabass','F2',.32),('cellos','C3',.28),('violas','G#3',.22)],.4,.4);mel('cellos',C[3]+.2,E('l4'),[('C4',1),('A#3',1),('G#3',1),('F3',2)],.34);SIL.append((E('l4')+.03,F('l5',0)-.02))
# 5 Dios cumplió: fa mayor, el amanecer. Clímax
tA=F('l5',.02);tB=F('l5',.34);pad(tA,tB,[('violins','C5',.26),('violas','F4',.26)],.2,.3);n(tB,'timpani','F2',2.8,.8)
pad(tB,C[5]+.3,[('contrabass','F2',.60),('cellos','C3',.52),('cellos','F3',.48),('violas','A3',.46),('violas','C4',.44),('violins','F4',.46),('violins','A4',.44),('violins','F5',.42),('horn','C4',.46)],.10,.6);roll(tB-.04,['F3','A3','C4','F4','A4','C5','F5','A5','C6','F6'],.045,.56);mel('violins',tB+.2,C[5]+.1,[('C5',1),('F5',1.2),('A5',1.8)],.46)
# 6 en brazos
pad(C[5],C[6]+.1,[('contrabass','A#1',.36),('cellos','F3',.34),('violas','D4',.32),('violins','F4',.28)],.25,.5);arp('harp',C[5]+.05,C[6]-.1,['A#2','F3','D4','F4','D4','F3'],.29,.38);mel('flute',C[5]+.15,C[6],[('F5',1.5),('D5',.5),('C5',1),('D5',1),('F5',2)],.36)
# 7 Isaac: la misma nana, ahora en mayor
pad(C[6],C[7]+.1,[('contrabass','F2',.34),('cellos','C3',.32),('violas','A3',.30)],.2,.4);arp('harp',C[6],C[7]-.1,['F3','C4','A4','C4','A4','C4'],.28,.42);mel('celesta',C[6]+.2,C[7]-.1,[('C6',1.5),('A5',.5),('F5',1),('G5',1),('A5',.5),('C6',2)],.36)
# 8 todos ríen: danza
pad(C[7],C[8]+.1,[('contrabass','C2',.44),('cellos','G2',.40),('violas','E4',.36),('violins','G4',.34)],.08,.4);tR=F('l8',.58);pad(tR,C[8]+.2,[('contrabass','F2',.46),('cellos','C3',.42),('violas','A3',.40),('violins','C5',.38),('horn','F3',.36)],.08,.5);arp('violins_pizz',C[7]+.05,C[8]-.1,['F4','A4','C5','A4','G4','C5'],.17,.52,.3);roll(tR,['F3','C4','F4','A4','C5','F5','A5'],.05,.5);mel('flute',tR,C[8],[('C6',1),('A5',.5),('F5',.5),('G5',1),('A5',1.5)],.40)
for j,t in enumerate(np.arange(C[7],C[8]-.1,.34)):fxa(thump(.7,92 if j%2==0 else 130),t,-24-(j%2)*5,-.1)
# 9 la cuna de nuevo
pad(C[8]+.1,DUR+.2,[('cellos','C3',.30),('violas','A3',.28),('violins','F4',.20)],.4,.5);arp('harp',C[8]+.1,DUR-.2,['F3','C4','A4','C4','G#4','C4'],.30,.36);mel('celesta',C[8]+.4,DUR,[('C6',1.5),('A5',.5),('F5',1),('G5',1.5)],.30)
DYN=[(0,1),(C[1],.95),(C[2],.8),(C[3],.8),(E('l4'),.6),(tA,.7),(tB-.05,.95),(tB,1.35),(C[5]-.1,1.2),(C[5]+.2,.9),(C[6],.9),(C[7],1),(tR,1.2),(C[8],1),(C[8]+.3,.8),(DUR-.3,.85),(DUR+.01,.6)]
bed(wind(),[(0,.4),(C[1],.4),(C[2],.3),(C[3],.4),(C[3]+.3,1.5),(C[4],1.2),(tB,.6),(C[5],.3),(DUR+.01,.35)],-38)
cric(C[1],C[2],-41);baa(1.2,-35,-.5,330);baa(d(7,.12),-34,.5,390);baa(d(8,.4),-37,-.5,350)
w=2*np.pi/2.4                                 # la cuna cruje al ritmo en que se mece
for a,b in((0,C[1]),(C[6],C[7]),(C[8],DUR)):
    for t in np.arange(a+.3,b-.2,1.2):fxa(creak(),t,-34,.2)
shimmer(C[1]+.1,F('l2',.5),-36,24);fxa(whoosh(1.3),tB-.6,-23);shimmer(tB,C[5],-32,80);shimmer(F('l7',.62),C[7],-36,24);shimmer(tR,C[8],-34,40)
q_=.3;fxa(bp(noise(q_),300,1800)*env_exp(q_,.08),F('l2',.62),-24,-.2);ji(F('l2',.86),4,-27,330,-.2);ji(F('l3',.62),4,-28,560,.2);ji(F('l7',.72),5,-28,880,0);ji(tR+.05,5,-28,620,-.3);ji(tR+.3,5,-29,480,.35);ji(tR+.55,4,-29,780,.05)
steps(d(5,.3),d(5,.75),.17,-31);steps(tR,C[8]-.2,.2,-29)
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
