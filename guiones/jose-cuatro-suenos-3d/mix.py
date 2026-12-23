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
C=[0,E('l1')+.2,F('l2',.66),E('l2')+.25,E('l3')+.2,E('l4')+.45,F('l5',.70),E('l5')+.25,E('l6')+.25,E('l7')+.4,E('l8')+.3,DUR];d=lambda i,k:C[i]+(C[i+1]-C[i])*k
def sueno(t,k=0):                             # el motivo del sueño: cuatro notas que suben
    for j,p in enumerate([['E5','G5','B5','D6'],['E5','G5','B5','C6'],['G5','B5','D6','E6'],['B5','D6','E6','G6']][k]):n(t+j*.16,'celesta',p,2.0,.42,-.2+j*.13);n(t+j*.16,'harp',p[:-1]+str(int(p[-1])-1),2.2,.34,.2-j*.1)
# 1 el sueño (mi menor, quieto)
pad(0,C[1]+.1,[('contrabass','E2',.34),('cellos','B2',.32),('violas','G3',.30),('violins','F#4',.18)],.05,.5);sueno(.25);arp('harp',1.1,C[1]-.1,['E3','B3','G4','B3','F#4','B3'],.33,.32);mel('clarinet',1.3,C[1],[('B3',1),('E4',1),('G4',1.5),('F#4',1),('D4',.7),('E4',1.6)],.32)
# 2 primer sueño, y la recibe
pad(C[1],C[2]+.1,[('cellos','C3',.32),('violas','G3',.30),('violins','E4',.26)],.3,.4);sueno(C[1]+.1,0);pad(C[2],C[3]+.1,[('contrabass','G2',.38),('cellos','D3',.36),('violas','B3',.32),('violins','D5',.24)],.1,.4);roll(C[2],['G3','D4','G4','B4','D5'],.05,.42)
# 3 segundo: huye
pad(C[3],d(3,.45),[('cellos','C3',.30),('violas','E3',.28)],.2,.3);sueno(C[3]+.05,1);pad(d(3,.45),C[4]+.1,[('contrabass','E2',.44),('cellos','A#2',.34),('violas','E3',.32),('violins_trem','G4',.22)],.15,.3)
for j,t in enumerate(np.arange(d(3,.45),C[4],.24)):n(t,'cellos_spic',['E2','E2','G2','E2','A#2','E2'][j%6],.2,.5,-.2)
# 4 de noche -> silencio
pad(C[4],E('l4'),[('contrabass','E2',.42),('cellos','B2',.36),('violas','G3',.32)],.1,.3)
for j,t in enumerate(np.arange(C[4],E('l4')-.05,.24)):n(t,'cellos_spic',['E2','B2','G2','B2'][j%4],.2,.46,-.2)
mel('horn',C[4]+.1,E('l4'),[('E3',1),('G3',1),('B3',2)],.36);SIL.append((E('l4')+.03,C[5]+.10))
# 5 tercero: vuelve
pad(C[5]+.05,C[6]+.1,[('contrabass','A2',.34),('cellos','E3',.32),('violas','C4',.28)],.3,.4);sueno(C[5]+.12,2);mel('oboe',C[5]+.9,C[6],[('E4',1),('A4',1),('C5',1.4)],.32)
pad(C[6],C[7]+.1,[('contrabass','D2',.38),('cellos','A2',.34),('violas','F#3',.32),('violins','A4',.26)],.08,.4);arp('violins_pizz',C[6]+.02,C[7],['D4','A4','F#4','A4'],.18,.5,.3)
# 6 cuarto: Nazaret
sueno(C[7]+.02,3);pad(C[7],C[8]+.1,[('contrabass','G2',.38),('cellos','D3',.36),('violas','B3',.34),('violins','D5',.26)],.2,.5);arp('harp',C[7]+.8,C[8]-.1,['G3','D4','B4','D4'],.24,.36);mel('flute',C[7]+.9,C[8],[('B4',1),('D5',1),('G5',1.6)],.34)
# 7 huellas: clímax
tH=F('l7',.56);pad(C[8],tH,[('cellos','E3',.30),('violas','B3',.28),('violins','G4',.22)],.3,.3);n(tH,'timpani','G2',2.8,.75);pad(tH,C[9]+.2,[('contrabass','G2',.60),('cellos','D3',.52),('cellos','G3',.48),('violas','B3',.46),('violas','D4',.44),('violins','G4',.44),('violins','B4',.44),('violins','G5',.40),('horn','D4',.46)],.08,.6);roll(tH-.04,['G3','B3','D4','G4','B4','D5','G5','B5','D6'],.045,.54)
mel('violins',tH+.15,C[9]+.1,[('D5',1),('G5',1.3),('B5',1.8)],.46)
# 8 a salvo
pad(C[9],C[10]+.1,[('contrabass','C2',.40),('cellos','G2',.38),('violas','E4',.34),('violins','G4',.32)],.2,.5);arp('harp',C[9]+.05,C[10]-.1,['C3','G3','E4','G4','C5','G4'],.26,.40);mel('flute',C[9]+.2,C[10],[('E5',1),('G5',1),('D5',1),('E5',1),('G5',2)],.36)
# 9 otra vez el sueño
pad(C[10],DUR+.2,[('cellos','B2',.30),('violas','G3',.28),('violins','D4',.20)],.4,.5);sueno(C[10]+.25,0);arp('harp',C[10]+1.1,DUR-.2,['E3','B3','G4','B3'],.33,.32)
DYN=[(0,1),(C[2],.95),(C[3],.9),(d(3,.5),1.05),(C[4],1.1),(C[5],.8),(C[6],1),(C[8],.95),(C[8]+.2,.75),(tH-.05,.85),(tH,1.35),(C[9]-.1,1.2),(C[9]+.2,.95),(C[10],.85),(DUR-.3,.85),(DUR+.01,.6)]
bed(wind(),[(0,.15),(C[2],.4),(C[4],1.3),(C[5],.8),(C[8],1.2),(C[9],.4),(C[9]+.2,.1),(DUR+.01,.15)],-38);cric(0,C[2],-42);cric(C[3],C[5],-40)
fire(0,C[2],-37);fire(d(3,.45),C[4],-31);fire(C[10],DUR,-38);shimmer(0,C[1],-37,46);shimmer(C[1],C[2],-34,30);shimmer(C[3],d(3,.45),-35,24);shimmer(C[5],C[6],-36,24);shimmer(tH,C[9],-34,40);shimmer(d(10,.3),DUR,-37,26)
foot(C[2],d(2,.7),.3,-27);foot(C[4],C[5]-.2,.34,-22);foot(C[4]+.09,C[5]-.2,.36,-25,.25);steps(C[4],C[5]-.2,.17,-29);foot(C[6],C[8],.33,-25);steps(C[6],C[8],.17,-30);foot(C[8],C[9],.42,-34)
for t in(d(3,.42),):fxa(whoosh(.8),t,-24)
for j,t in enumerate(np.arange(C[9]+.15,C[10]-.3,.75)):q=.42;fxa(bp(noise(q),900,5200)*np.sin(np.pi*t_(q)/q)**1.5,t,-28-(j%2)*3,-.25)   # cepillo sobre la madera
baa(d(7,.5),-37,-.5,350)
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
