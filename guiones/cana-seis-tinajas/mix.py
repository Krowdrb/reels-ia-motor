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
# ---------- música y efectos: Caná ----------
C=[0,E('l1')+.2,E('l2')+.22,E('l3')+.42,E('l4')+.22,E('l5')+.25,E('l6')+.45,F('l7',.285),E('l7')+.32,E('l8')+.3,DUR]
SIL=[(E('l3')+.06,F('l4',0)-.06),(E('l6')+.08,F('l7',0)-.05)]
def pand(a,b,st,g):                            # pandero de fiesta
    for j,t in enumerate(np.arange(a,b-.05,st/2)):
        if j%4==0:d=.22;fxa(np.sin(2*np.pi*np.cumsum(92+70*np.exp(-t_(d)/.02))/SR)*env_exp(d,.06),t,g,-.15)
        if j%4 in(2,3) or j%8==1:d=.09;fxa(hp(noise(d),4200)*env_exp(d,.022),t,g-7-(j%4==3)*3,.2)
B=.42
# 1 seis tinajas: re mayor, danza
pad(0,C[1]+.05,[('contrabass','D2',.38),('cellos','A2',.34),('violas','F#3',.32),('violins','D4',.26)],.05,.4);roll(0,['D3','A3','D4','F#4','A4','D5'],.05,.46);arp('harp',.6,C[1]-.1,['D3','A3','F#4','A3','E4','A3'],B/2,.32,1.0);mel('flute',.7,C[1],[('A5',1),('B5',.5),('A5',.5),('F#5',1),('E5',.5),('F#5',.5),('D5',1.6)],.34)
# 2 la fiesta
for a,b,c in((C[1],(C[1]+C[2])/2,['D2','D3','F#3','A3']),((C[1]+C[2])/2,C[2]+.05,['G2','D3','G3','B3'])):pad(a,b,[('contrabass',c[0],.40),('cellos',c[1],.36),('violas',c[2],.34),('violins',c[3],.30)],.06,.25)
arp('violins_pizz',C[1],C[2]-.05,['D4','F#4','A4','F#4','B4','A4'],B/2,.46,.3);mel('oboe',C[1]+.1,C[2],[('D5',1),('E5',.5),('F#5',.5),('A5',1),('G5',.5),('F#5',.5),('E5',1),('D5',1.4)],.40)
# 3 se acaba el vino: la danza se apaga
tL=F('l3',.45);arp('violins_pizz',C[2],tL,['D4','F#4','A4','F#4'],B/2,.40,.3);pad(C[2],tL+.1,[('cellos','D3',.32),('violas','A3',.30)],.06,.3);pad(tL,E('l3')+.1,[('contrabass','B1',.30),('cellos','F#2',.30),('violas','D3',.26)],.1,.12);n(F('l3',.62),'celesta','F#5',.9,.40)
# 4 María
pad(C[3]+.1,C[4]+.05,[('cellos','G2',.30),('violas','D3',.28),('violins','B3',.20)],.3,.4);mel('clarinet',C[3]+.2,C[4],[('B4',1),('D5',1.2),('C#5',.6),('B4',1),('A4',1.6)],.36);arp('harp',C[3]+.15,C[4],['G3','D4','B4','D4'],.32,.28)
# 5 llenar: el agua sube nota a nota
T0,T1=F('l5',.12),F('l5',.96)
pad(C[4],C[5]+.05,[('contrabass','A1',.34),('cellos','E3',.32),('violas','C#4',.30)],.15,.4)
for j,p in enumerate(['A3','C#4','E4','F#4','A4','B4','C#5','E5','F#5','A5']):n(T0+(T1-T0)*j/9,'harp',p,1.6,.36+.02*j,-.2+.05*j)
mel('violins',C[4]+.2,C[5],[('E4',1),('F#4',1),('A4',1),('C#5',1.6)],.30)
# 6 llevarlo
pad(C[5],E('l6')+.1,[('cellos','B2',.30),('violas','F#3',.28)],.2,.2);arp('cellos',C[5]+.1,E('l6')+.05,['B2','D3','F#3','D3'],B/2,.30,.2);mel('oboe',C[5]+.2,E('l6')+.05,[('F#4',1),('B4',1),('C#5',1),('D5',1.4)],.32)
# 7 lo probó y clímax
n(F('l7',.02),'celesta','A5',1.2,.34);n(F('l7',.14),'celesta','D6',1.4,.34);tS=C[7]
n(tS,'timpani','D2',2.6,.72);pad(tS,C[8]+.1,[('contrabass','D2',.54),('cellos','A2',.50),('cellos','D3',.46),('violas','F#3',.44),('violas','A3',.42),('violins','D4',.42),('violins','F#5',.38),('horn','A3',.46)],.07,.5);roll(tS-.03,['D2','A2','D3','F#3','A3','D4','F#4','A4','D5'],.045,.56);mel('violins',tS+.1,C[8]+.1,[('A4',1),('D5',1.2),('F#5',1),('E5',.7),('F#5',1.8)],.44)
for j in range(6):n(tS+.05+j*(C[8]-tS)*.11,'celesta',['D5','F#5','A5','B5','D6','F#6'][j],1.2,.36,.1*j-.2)
# 8 el secreto de los sirvientes
pad(C[8],C[9]+.05,[('contrabass','G2',.32),('cellos','D3',.32),('violas','B3',.30),('violins','G4',.24)],.2,.4);mel('flute',F('l8',.05),C[9],[('D5',1),('B4',1),('D5',.8),('E5',1),('F#5',1.8)],.34);arp('violins_pizz',F('l8',.62),C[9],['G4','B4','D5','B4'],B/2,.40,.3)
# 9 vuelve al comienzo
pad(C[9],DUR+.2,[('cellos','A2',.30),('violas','E3',.28),('violins','C#4',.22)],.2,.5);arp('harp',C[9]+.05,DUR-.1,['A3','E4','C#5','E4'],B/2,.30,1.0);mel('flute',C[9]+.3,DUR,[('E5',1),('C#5',1),('A5',2)],.30)
DYN=[(0,1.05),(C[1],1),(C[1]+.1,1.15),(C[2],1.1),(tL,.95),(tL+.2,.65),(C[3],.7),(C[4],.85),(T1,1.1),(C[5],.9),(C[6],.8),(tS,1.38),(C[8]-.1,1.25),(C[8]+.2,.85),(C[9],.85),(DUR-.3,.95),(DUR+.01,.7)]
pand(0,C[2],B,-27);pand(C[2],tL,B,-28);pand(F('l8',.62),DUR,B,-31)
mur=sum(bp(noise(DUR+1),f,f*2.1)[:N]*(.6+.4*np.sin(2*np.pi*tt*r+f)) for f,r in((260,.9),(420,1.3),(700,1.7)))
bed(mur,[(0,1),(C[2],1),(tL,.7),(E('l3'),.25),(C[4],.35),(C[6],.5),(tS,.5),(C[8]+.1,1),(DUR+.01,1)],-37);bed(wind(),[(0,.3),(DUR+.01,.3)],-46)
agu=bp(noise(DUR+1),500,3600)[:N]*(.6+.4*np.sin(2*np.pi*tt*7.3)*np.sin(2*np.pi*tt*3.1));bed(agu+1e-6,[(0,.10),(C[1],.10),(C[1]+.05,0),(T0-.05,0),(T0+.1,1),(T1-.1,.9),(T1+.1,0),(DUR+.01,0)],-28)
for t in np.arange(T0,T1,.11):q=.10;fxa(np.sin(2*np.pi*np.cumsum(420+500*(t-T0)/(T1-T0)+260*t_(q)/q)/SR)*env_exp(q,.03),t+rng.random()*.05,-31-rng.random()*5,rng.uniform(-.2,.3))
q=.16;fxa(np.sin(2*np.pi*np.cumsum(900+900*np.exp(-t_(q)/.02))/SR)*env_exp(q,.045),F('l3',.52)+.52,-21,.1)
steps(C[4]+.25,C[4]+(C[5]-C[4])*.85,.19,-32);steps(C[5],C[5]+(C[6]-C[5])*.9,.17,-31);foot(C[5],C[5]+(C[6]-C[5])*.88,.34,-27)
steps(tS+(C[8]-tS)*.45,C[8],.22,-31);shimmer(tS,C[8],-30,70);shimmer(C[8],C[9],-38,20);shimmer(0,C[1],-38,26);shimmer(C[9],DUR,-38,20)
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
