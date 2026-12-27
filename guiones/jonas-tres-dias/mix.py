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
# ---------- música y efectos: Jonás ----------
C=[0,E('l1')+.2,E('l2')+.2,F('l3',.53),E('l3')+.2,F('l4',.55),E('l4')+.3,E('l5')+.35,E('l6')+.35,E('l7')+.45,E('l8')+.3,E('l9')+.3,DUR]
SIL=[(E('l5')+.12,F('l6',0)-.04),(E('l7')+.12,F('l8',0)-.04)]
# 1 el salto: amplio y luminoso, con la pregunta en el aire
roll(0,['D3','A3','D4','F#4','A4','D5'],.045,.52);n(0,'timpani','D2',2.4,.46);pad(0,C[1]+.05,[('contrabass','D2',.44),('cellos','A2',.40),('violas','F#4',.36),('violins','A4',.34),('horn','D4',.34)],.05,.4);mel('horn',.35,F('l1',.55),[('A3',.6),('D4',1),('E4',.6),('F#4',1.2),('A4',1.6)],.42);mel('flute',F('l1',.55),C[1],[('F#5',1),('E5',.7),('D5',.7),('E5',1.8)],.38);arp('harp',.9,C[1]-.05,['D3','A3','F#4','A3','E4','A3'],.24,.32)
# 2 huye: remos y viento, ligero pero en menor
pad(C[1],C[2]+.05,[('contrabass','B2',.36),('cellos','F#3',.34),('violas','D4',.30)],.08,.3);arp('cellos_pizz',C[1]+.02,C[2]-.05,['B2','F#3','D3','F#3'],.23,.52,.35);mel('clarinet',C[1]+.12,C[2],[('F#4',1),('B4',1),('C#5',.6),('D5',1.2),('C#5',.7),('A4',.7),('B4',1.6)],.44)
# 3 tormenta
def tor(a,b,B,v=.55):
    pad(a,b+.04,[('contrabass',B,v),('cellos',B.replace('1','2').replace('2','3'),v),('horn','F#3',v*.8)],.04,.15)
    for j,t in enumerate(np.arange(a,b-.05,.115)):n(t,'violins_spic',['B4','C#5','D5','C#5','F#5','D5'][j%6],.11,.44+.1*(j%3==0));n(t,'cellos','B2' if j%4<3 else 'C3',.10,.36)
n(C[2],'timpani','B1',2.2,.70);n(C[2]+.62,'timpani','B1',1.4,.55);tor(C[2],C[3],'B2')
# 4 la bodega: todo queda lejos
pad(C[3],C[4]+.05,[('contrabass','B1',.34),('cellos','F#2',.30)],.10,.25);mel('bassoon',C[3]+.1,C[4],[('D3',1),('C#3',1),('B2',1.6)],.36);n(C[3]+.35,'celesta','F#5',1.2,.20)
# 5 «láncenme al mar»
n(C[4],'timpani','B1',1.8,.62);tor(C[4],C[5],'B2',.50);mel('horn',C[4]+.1,C[5],[('B3',1),('D4',1),('F#4',1.6)],.46)
# 6 calma
T0=F('l4',.60);n(T0-.1,'timpani','G2',2.0,.50);pad(C[5],C[6]+.05,[('contrabass','G2',.38),('cellos','D3',.34),('violas','B3',.30),('violins','F#4',.26)],.35,.4);roll(T0+.5,['G3','B3','D4','F#4','A4'],.09,.34);mel('flute',T0+.55,C[6],[('D5',1),('B4',1.4)],.32)
# 7 el gran pez
tc=F('l5',.92);pad(C[6],E('l5')+.12,[('contrabass','E2',.46),('cellos','B2',.44),('cellos','G3',.36),('violas','C4',.32)],.15,.10)
for j,t in enumerate(np.arange(C[6]+.05,tc,.21)):n(t,'cellos_pizz',['E2','F2'][j%2],.25,.44+.02*j)
n(tc,'timpani','E2',1.0,.68);n(tc,'contrabass','E1',.5,.6,release=.1)
# 8 la oración: una sola voz y luego la luz
t6=F('l6',0);tl=F('l6',.45);mel('cellos',t6,tl+.1,[('B2',1),('D3',1),('E3',1.3)],.42);pad(tl,C[8]+.05,[('contrabass','G2',.34),('cellos','D3',.36),('violas','B3',.36),('violins','G4',.32)],.25,.5);mel('violins',tl+.1,C[8],[('D5',1),('B4',.7),('E5',1.2),('D5',1.6)],.38);arp('harp',tl,C[8],['G3','D4','B4','D4'],.20,.34);n(tl+.15,'celesta','D6',1.5,.26)
# 9 en tierra: amanecer
pad(C[8],E('l7')+.12,[('contrabass','D2',.42),('cellos','A2',.40),('violas','F#4',.36),('violins','A4',.32),('horn','D4',.36)],.15,.12);mel('violins',C[8]+.15,E('l7')+.1,[('A4',.7),('D5',.8),('E5',.6),('F#5',1.4),('A5',1.4)],.42);arp('violins_pizz',C[8]+.05,E('l7'),['D4','A4','F#4','A4'],.19,.40,.25)
# 10 la segunda vez: clímax
t8=F('l8',0);tb=F('l8',.50);n(t8,'timpani','D2',2.6,.55);pad(t8,tb+.05,[('contrabass','B1',.44),('cellos','F#2',.42),('violas','D4',.40),('violins','F#4',.36),('horn','B3',.40)],.15,.3);roll(t8,['B2','F#3','B3','D4','F#4'],.06,.46);pad(tb,C[10]+.05,[('contrabass','D2',.52),('cellos','A2',.50),('violas','F#4',.46),('violins','D5',.46),('violins','A4',.42),('horn','F#4',.48)],.06,.4);n(tb,'timpani','D2',2.6,.62);roll(tb,['D3','A3','D4','F#4','A4','D5'],.045,.54);mel('violins',tb+.05,C[10],[('F#5',1),('A5',1.4),('G5',.6),('F#5',.6),('A5',1.6)],.46)
# 11 Nínive: marcha y coro de cuerdas
pad(C[10],C[11]+.05,[('contrabass','G2',.44),('cellos','D3',.42),('violas','B3',.38),('violins','D5',.36),('horn','G4',.38)],.08,.35);tq=F('l9',.46)
for j,t in enumerate(np.arange(C[10]+.02,tq,.30)):n(t,'timpani','G2',.4,.36);n(t,'cellos_pizz',['G2','D3'][j%2],.3,.5)
for j,p in enumerate(['G3','B3','D4','G4','A4','B4','D5','F#5','A5']):n(tq+j*.075,'harp',p,1.6,.36+.015*j)
mel('horn',C[10]+.1,C[11],[('D4',.7),('G4',1),('A4',.6),('B4',1.4),('A4',1.4)],.46)
# 12 el mar otra vez: queda abierta sobre la dominante y enlaza con el salto
pad(C[11],DUR+.2,[('contrabass','A2',.32),('cellos','E3',.32),('violas','C#4',.28),('violins','A4',.24)],.2,.5);arp('harp',C[11]+.05,DUR-.7,['A3','E4','C#5','E4'],.26,.32);mel('flute',C[11]+.2,DUR-.3,[('E5',1),('F#5',.6),('E5',.6),('C#5',1),('B4',1.6)],.38);arp('violins',DUR-.75,DUR-.02,['A4','B4','C#5','E5'],.17,.34,.2)
DYN=[(0,1.1),(C[1],1),(C[2]-.02,.9),(C[2],1.15),(C[3]-.02,1.15),(C[3]+.05,.65),(C[4]-.02,.65),(C[4],1.1),(C[5],1.1),(C[5]+.3,.85),(C[6],.85),(tc-.2,1.05),(tc,1.3),(E('l5')+.1,.9),(t6,.65),(tl,.8),(C[8],1.05),(E('l7'),1.15),(t8,1.0),(tb-.03,1.05),(tb,1.4),(C[10],1.2),(C[11],1.1),(C[11]+.3,.8),(DUR-.6,.9),(DUR+.01,1.1)]
ola=bp(brown(DUR+1),120,1400)[:N]*(.55+.45*np.sin(2*np.pi*tt/2.7));z=.03
bed(ola,[(0,1),(C[1],1),(C[2]-.02,.9),(C[2]+.02,2.4),(C[3]-.02,2.4),(C[3]+.02,.35),(C[4]-.02,.35),(C[4]+.02,2.4),(T0+.2,2.2),(T0+1.3,.7),(C[6]-.05,.6),(C[6]+.05,0),(C[8]-.05,0),(C[8]+.05,.9),(C[10]-.05,.8),(C[10]+.02,0),(C[11]-.02,0),(C[11]+.05,1),(DUR+.01,1)],-31)
llu=hp(noise(DUR+1),2500)[:N];bed(llu,[(0,0),(C[2]-.05,0),(C[2],1),(C[3]-.02,1),(C[3]+.02,.10),(C[4]-.02,.10),(C[4]+.02,1),(T0+.3,1),(T0+1.2,0),(DUR+.01,0)],-34);bed(wind(),[(0,.3),(C[1],.6),(C[2],2),(C[3],2),(C[3]+.03,.3),(C[4],.3),(C[4]+.03,2),(T0+.3,1.6),(T0+1.3,.2),(C[6],.1),(C[8],0),(C[8]+.2,.4),(DUR+.01,.4)],-35)
agu=lp(brown(DUR+1),260)[:N]*(.7+.3*np.sin(2*np.pi*tt*.6));bed(agu+1e-7,[(0,0),(C[6]-.05,0),(C[6]+.05,1),(C[7],1),(C[7]+.1,.8),(C[8]-.05,.8),(C[8]+.05,0),(DUR+.01,0)],-27)
def tru(t,g):d=2.6;fxa(lp(brown(d),220)*np.exp(-t_(d)/.8)*(1-np.exp(-t_(d)/.03)),t,g)
def chof(t,g,d=1.4,p=0.):x=t_(d);fxa(bp(noise(d),250,5200)*np.exp(-x/.32)*(1-np.exp(-x/.03)),t,g,p)
tru(C[2]+.02,-17);tru(C[2]+.95,-20);tru(C[4]+.25,-19);chof(0,-23,1.6,-.4);chof(2.75,-20,1.8,.4);chof(T0-.3,-20,1.3,.1);chof(F('l7',.38),-24,1.2,-.2);chof(DUR-.55,-25,.55,-.4)
for t in(C[1]+.3,C[1]+1.7,C[3]+.15,C[3]+1.0,C[4]+.4):fxa(creak(1.0),t,-29,.2)
for k in range(26):                             # burbujas
    q=.09;x=t_(q);f0=rng.uniform(380,900);fxa(np.sin(2*np.pi*(f0*x+f0*3*x*x))*np.sin(np.pi*x/q),C[6]+rng.random()*(C[7]-C[6]),-33-rng.random()*6,rng.uniform(-.6,.6))
fxa(thump(1.0,48),tc,-15);fxa(whoosh(.7),tc-.55,-24)
for k,t in enumerate(np.arange(C[7]+.1,tl+.2,.86)):fxa(thump(1.0,42),t,-27);fxa(thump(1.0,38),t+.24,-31)
shimmer(tl,C[8],-35,46);shimmer(t8,C[10],-33,64);shimmer(C[8],C[8]+1.4,-39,18);foot(C[10],C[10]+(C[11]-C[10])*.62,.36,-26);steps(C[10],C[10]+(C[11]-C[10])*.58,.17,-32)
for k in range(26):d=.12;fxa(bp(noise(d),150,900)*env_exp(d,.04),tq+rng.random()*1.0,-31-rng.random()*5,rng.uniform(-.7,.7))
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
