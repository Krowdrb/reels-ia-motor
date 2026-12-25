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
# ---------- música y efectos: otro camino ----------
C=[0,E('l1')+.2,E('l2')+.2,E('l3')+.25,E('l4')+.25,E('l5')+.45,E('l6')+.3,E('l7')+.28,E('l8')+.3,DUR]
SIL=[(E('l3')+.08,F('l4',0)-.05),(E('l5')+.30,F('l6',0)-.02)]
def cas(a,b,st,g):                             # cascabeles de los camellos
    for j,t in enumerate(np.arange(a,b-.05,st)):d=.16;x=t_(d);fxa(sum(np.sin(2*np.pi*f*x) for f in(3400,4270,5350))*env_exp(d,.035),t,g-(j%2)*4,.3*(-1)**j)
def tamb(a,b,st,g):
    for j,t in enumerate(np.arange(a,b-.05,st)):
        if j%4 in(0,2,3):d=.24;fxa(np.sin(2*np.pi*np.cumsum((84 if j%4==0 else 118)+60*np.exp(-t_(d)/.02))/SR)*env_exp(d,.06),t,g-(j%4!=0)*4,-.12)
# 1 la terraza: re menor, una espera
pad(0,C[1]+.05,[('contrabass','D2',.42),('cellos','A2',.38),('violas','F3',.32),('violins','D4',.22)],.05,.4);roll(0,['D3','A3','D4','F4','A4'],.05,.46);arp('harp',.45,C[1]-.05,['D3','A3','F4','A3','E4','A3'],.24,.32,1.0);mel('horn',.5,C[1],[('A3',1),('D4',1.2),('F4',.8),('E4',1),('C#4',1.6)],.38)
# 2 el rey se turba
tT=F('l2',.68);pad(C[1],tT,[('contrabass','A#1',.38),('cellos','F2',.34),('violas','D4',.28)],.1,.2);arp('violins_pizz',C[1]+.05,tT,['D4','F4','A#4','F4'],.20,.36,.3);n(tT,'timpani','A2',1.6,.62);pad(tT,C[2]+.05,[('contrabass','A1',.46),('cellos','E3',.42),('violas','A#3',.38),('violins','C#5',.30)],.04,.25)
# 3 en secreto: pizzicato y clarinete, casi un susurro
pad(C[2],E('l3')+.05,[('contrabass','D2',.30),('cellos','A2',.26),('violas','E3',.20)],.3,.15);arp('violins_pizz',C[2]+.05,E('l3')-.1,['D4','E4','F4','A4','G#4','F4','E4','C#4'],.26,.30,.3);mel('clarinet',F('l3',.10),F('l3',.66),[('F4',1),('E4',.6),('D4',.8),('G#4',1),('A4',1.6)],.32);n(F('l3',.68),'timpani','D2',1.8,.34)
# 4 la estrella: re mayor
pad(F('l4',0),C[4]+.05,[('contrabass','D2',.36),('cellos','A2',.36),('violas','F#3',.34),('violins','A4',.28)],.2,.4);arp('harp',C[3]+.35,C[4],['D4','A4','F#4','A4','D5','A4'],.15,.34,1.1);mel('violins',C[3]+.4,C[4],[('F#4',1),('A4',1),('D5',1.4),('E5',.8),('F#5',1.4)],.36);n(F('l4',.55),'celesta','D6',1.6,.42);n(F('l4',.55)+.12,'celesta','A6',1.4,.34)
# 5 la casa: íntimo
pad(C[4],E('l5')+.30,[('cellos','G2',.32),('violas','D4',.30),('violins','B4',.24)],.3,.3);mel('flute',C[4]+.15,E('l5')+.2,[('D5',1),('B4',.7),('D5',.7),('G5',1.5),('F#5',1.2)],.36);arp('celesta',C[4]+.2,E('l5'),['D5','G5','B5','G5'],.30,.24,1.)
# 6 el sueño: una luz que avisa
pad(F('l6',0),F('l6',.58),[('violins','E5',.22),('violas','B3',.26)],.4,.3);arp('celesta',F('l6',.05),F('l6',.58),['B5','E6','G5','E6'],.22,.30,1.2);tV=F('l6',.60);n(tV,'timpani','C2',2.0,.44);pad(tV,C[6]+.05,[('contrabass','C2',.42),('cellos','G2',.40),('violas','E4',.36),('violins','G4',.30)],.1,.4)
# 7 otro camino: clímax que se abre
tO=F('l7',.50);pad(C[6],tO,[('contrabass','G2',.42),('cellos','D3',.42),('violas','B3',.38),('violins','D5',.32)],.1,.3);arp('cellos',C[6]+.02,tO,['G2','D3','G3','B3'],.16,.38,.25)
n(tO,'timpani','D2',2.4,.72);pad(tO,C[7]+.1,[('contrabass','D2',.52),('cellos','A2',.50),('cellos','D3',.44),('violas','F#4',.44),('violins','A4',.42),('violins','D5',.38),('horn','A3',.46)],.06,.4);roll(tO-.03,['D3','A3','D4','F#4','A4','D5','F#5'],.04,.54)
# 8 la cresta de oro: melodía entera
m8=(C[7]+C[8])/2;pad(C[7],m8,[('contrabass','B1',.44),('cellos','F#3',.42),('violas','D4',.40),('horn','F#3',.36)],.1,.3);pad(m8,C[8]+.05,[('contrabass','G2',.46),('cellos','D3',.44),('violas','B3',.40),('horn','G3',.40)],.1,.4);mel('violins',C[7]+.02,C[8]+.05,[('F#5',1.2),('E5',.6),('D5',1),('B4',.8),('D5',.8),('G5',1.6),('F#5',1.2)],.48);arp('harp',C[7],C[8],['D4','F#4','B4','F#4','G4','B4','D5','B4'],.16,.36,1.)
# 9 vuelve la terraza
pad(C[8],DUR+.2,[('contrabass','A1',.36),('cellos','E3',.32),('violas','C#4',.28)],.2,.5);arp('harp',C[8]+.1,DUR-.1,['A3','E4','C#4','E4'],.24,.30,1.);mel('horn',C[8]+.2,DUR,[('E4',1),('D4',.8),('C#4',1.8)],.32)
DYN=[(0,1.05),(C[1],1),(tT,1.15),(C[2],.8),(E('l3'),.85),(F('l4',0),.95),(C[4],.85),(F('l6',0),.7),(tV,.95),(C[6],1.05),(tO-.04,1.1),(tO,1.38),(C[7],1.25),(C[8]-.1,1.2),(C[8]+.15,.85),(DUR-.2,.95),(DUR+.01,.75)]
fire(0,C[1],-37);fire(C[1],C[2],-36);fire(C[2],E('l3')+.2,-30);fire(C[5],C[6],-31);fire(C[8],DUR,-37)
bed(wind(),[(0,.8),(C[1]-.02,.8),(C[1]+.08,0),(C[3],0),(C[3]+.2,.6),(C[4],.2),(C[5]+.1,.6),(C[6],.8),(C[8],1),(C[8]+.1,.8),(DUR+.01,.8)],-37);cric(C[3]+.3,C[4],-44);cric(C[5]+.1,C[6],-42)
fxa(creak(.6),F('l2',.42),-30,0);foot(F('l2',.50),F('l2',.72),.22,-24,0);steps(C[2]+.25,C[2]+1.0,.16,-32,.0)
murm=bp(noise(DUR+1),260,900)[:N]*(.5+.5*np.sin(2*np.pi*tt*2.1)*np.sin(2*np.pi*tt*3.3+1));bed(murm+1e-6,[(0,0),(tT-.3,0),(tT+.1,1),(C[2],.8),(C[2]+.1,0),(DUR+.01,0)],-37)
tamb(C[6],C[8],.32,-24);cas(C[3]+.3,F('l4',.8),.40,-41);cas(C[6],C[8],.32,-38);foot(C[3]+.3,F('l4',.8),.40,-31);foot(C[6],C[8],.38,-30);steps(C[7],F('l8',.45),.17,-32)
q=.6;fxa(bp(noise(q),200,1200)*np.sin(np.pi*t_(q)/q)**.8,C[4]+.15,-28)
shimmer(F('l4',.5),E('l4')+.2,-32,40);shimmer(F('l6',.05),E('l6'),-34,46);shimmer(tO,C[8],-35,50);shimmer(0,C[1],-41,14)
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
