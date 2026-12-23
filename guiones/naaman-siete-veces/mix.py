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
# ---------- música y efectos: Naamán ----------
C=[0,E('l1')+.2,E('l2')+.25,E('l3')+.25,E('l4')+.25,E('l5')+.3,E('l6')+.25,E('l7')+.40,E('l8')+.45,E('l9')+.35,DUR];d=lambda i,k:C[i]+(C[i+1]-C[i])*k
T1=F('l8',.36);T2=C[8]-.06;dt=(T2-T1)/7;tS=F('l9',.02)
SIL=[(E('l7')+.05,F('l8',0)-.05)]
# 1 el río: fa mayor, agua y arpa
pad(0,C[1]+.1,[('contrabass','F2',.36),('cellos','C3',.34),('violas','A3',.32),('violins','F4',.24)],.05,.5);roll(0,['F3','C4','F4','A4','C5'],.06,.44);arp('harp',.7,C[1]-.1,['F3','C4','A4','C4','G4','C4'],.27,.34);mel('flute',.8,C[1]-.1,[('C5',1),('F5',1.4),('E5',.7),('D5',1),('C5',1.6)],.34)
# 2 el general: marcha noble que se apaga
tL=F('l2',.62);pad(C[1],tL,[('contrabass','D2',.46),('cellos','A2',.42),('violas','F3',.38),('horn','D4',.40)],.08,.25);mel('horn',C[1]+.05,tL,[('D4',1),('F4',1),('A4',1.6),('G4',.8)],.46)
for j,t in enumerate(np.arange(C[1]+.05,tL-.05,.5)):n(t,'timpani','D2' if j%2==0 else 'A2',.7,.46)
pad(tL,C[2]+.1,[('cellos','D3',.28),('violas','G#3',.24)],.2,.4);mel('oboe',tL+.1,C[2],[('F4',1),('E4',1.6)],.32)
# 3 la muchacha: pequeña luz de noche
pad(C[2],C[3]+.05,[('cellos','G2',.28),('violas','D4',.26),('violins','A#4',.18)],.3,.4);mel('celesta',C[2]+.2,C[3],[('D5',1),('G5',1),('A5',.8),('A#5',1.2),('A5',1),('D5',1.4)],.36);arp('harp',C[2]+.1,C[3],['G3','D4','A#4','D4'],.30,.30)
# 4 la caravana: trote
pad(C[3],C[4]+.05,[('contrabass','C2',.40),('cellos','G2',.38),('violas','E4',.32),('violins','G4',.26)],.1,.35);arp('violins_pizz',C[3]+.03,C[4]-.05,['C4','G4','E4','G4','C5','G4'],.165,.55,.3);mel('horn',C[3]+.1,C[4],[('G3',1),('C4',1),('E4',1),('G4',1.6)],.42)
# 5 la puerta: el mensaje
pad(C[4],C[5]+.05,[('contrabass','A1',.32),('cellos','E3',.30),('violas','C4',.28)],.2,.4);arp('cellos',C[4]+.1,F('l5',.36),['A2','C3','E3'],.30,.32,.3);mel('clarinet',F('l5',.40),C[5],[('E4',1),('A4',1),('B4',.8),('C5',1.4),('B4',.8),('G4',1),('A4',1.6)],.36)
# 6 el enojo
pad(C[5],C[6]+.05,[('contrabass','D2',.46),('cellos','G#2',.42),('violas','F3',.38)],.06,.35)
for j,t in enumerate(np.arange(C[5]+.05,C[6]-.1,.30)):n(t,'cellos',['D3','D3','F3','D3'][j%4],.16,.50,attack=.02,release=.08)
n(F('l6',.45),'timpani','D2',1.8,.62)
# 7 los siervos: calma
pad(C[6],E('l7')+.1,[('cellos','D3',.30),('violas','A3',.28),('violins','F4',.20)],.35,.3);mel('oboe',C[6]+.25,E('l7')+.05,[('A4',1),('D5',1.2),('C5',.8),('A4',1),('G4',1),('A4',1.6)],.34)
# 8 siete veces: una nota más alta en cada inmersión
pad(F('l8',0),T1,[('cellos','C3',.30),('violas','G3',.28)],.3,.3);S7=['F4','G4','A4','A#4','C5','D5','E5'];B7=['F2','C3','D3','A#2','F2','G2','C3']
for j in range(7):
    t=T1+j*dt;n(t,'harp',S7[j],1.6,.50+.03*j,.1);n(t,'celesta',S7[j].replace('4','5') if '4' in S7[j] else S7[j][0]+'6',1.2,.28+.03*j,.2);n(t,'cellos',B7[j],dt*1.05,.34+.03*j,attack=.05,release=.2);n(t,'violins',S7[j],dt*1.05,.24+.035*j,.28,attack=.06,release=.2)
# 9 la piel de un niño: clímax en fa mayor
n(tS,'timpani','F2',2.6,.75);pad(tS,C[9]+.2,[('contrabass','F2',.56),('cellos','C3',.52),('cellos','F3',.46),('violas','A3',.44),('violas','C4',.42),('violins','F4',.44),('violins','A5',.40),('horn','C4',.46)],.08,.6);roll(tS-.03,['F2','C3','F3','A3','C4','F4','A4','C5','F5'],.045,.55);mel('violins',tS+.12,C[9]+.1,[('C5',1),('F5',1.3),('A5',1),('G5',.8),('A5',1.8)],.44)
# 10 vuelve al río
pad(C[9],DUR+.2,[('cellos','C3',.30),('violas','E4',.26),('violins','G4',.20)],.3,.5);arp('harp',C[9]+.1,DUR-.2,['C4','G4','E4','G4'],.27,.32);mel('flute',C[9]+.3,DUR,[('G4',1),('C5',1),('E5',2)],.30)
DYN=[(0,1.05),(C[1],1),(C[1]+.1,1.15),(tL,1.0),(tL+.2,.7),(C[3],.8),(C[3]+.1,1.05),(C[4],.95),(C[5],.85),(C[5]+.1,1.15),(C[6],1),(C[6]+.2,.72),(T1,.9),(T2,1.15),(tS,1.38),(C[9]-.1,1.25),(C[9]+.2,.8),(DUR-.3,.9),(DUR+.01,.6)]
agu=bp(noise(DUR+1),350,2600)[:N]*(.62+.38*np.sin(2*np.pi*tt*.9)*np.sin(2*np.pi*tt*1.7+1))
bed(agu,[(0,1),(C[1]-.02,1),(C[1]+.05,0),(C[7]-.05,0),(C[7]+.1,1),(DUR+.01,1)],-35);bed(wind(),[(0,.1),(C[3],.1),(C[3]+.1,.8),(C[5],.5),(C[5]+.1,1.2),(C[6],.8),(C[7],.4),(C[7]+.1,.1),(DUR+.01,.1)],-38);cric(C[2],C[3],-42);fire(C[2],C[3],-37)
def splash(t,g,p=.15):
    q=.55;x=t_(q);fxa(bp(noise(q),500,5200)*(np.exp(-x/.11)*(1-np.exp(-x/.006))),t,g,p);fxa(np.sin(2*np.pi*np.cumsum(260+420*np.exp(-x/.05))/SR)*np.exp(-x/.07),t+.02,g-6,p)
splash(.62,-20);splash(1.42,-24)
for j in range(7):splash(T1+j*dt+.02,-21-(j%2)*1.5)
splash(tS+.05,-17)
for t in np.arange(C[3],C[4],.135):q=.07;fxa(bp(noise(q),160,1300)*env_exp(q,.016)+np.sin(2*np.pi*150*t_(q))*env_exp(q,.02)*2,t+rng.random()*.02,-25-rng.random()*4,.25)
for t in np.arange(C[3]+.1,C[4],.62):fxa(creak(1.0),t,-33,.3)
foot(C[1],d(1,.60),.36,-25);foot(C[5]+.05,F('l6',.72),.27,-23);steps(C[1],d(1,.58),.18,-31);steps(C[3],C[4],.16,-32)
fxa(creak(1.0),F('l5',.28),-24,-.2);foot(F('l5',.30),F('l5',.46),.22,-29,-.2)
shimmer(tS,C[9],-31,64);shimmer(C[9],DUR,-37,24);shimmer(0,C[1],-39,24)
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
