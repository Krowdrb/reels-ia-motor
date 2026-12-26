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
# ---------- música y efectos: Zaqueo ----------
C=[0,E('l1')+.2,E('l2')+.2,E('l3')+.2,E('l4')+.3,E('l5')+.40,E('l6')+.35,E('l7')+.25,E('l8')+.2,E('l9')+.35,E('l10')+.3,DUR]
SIL=[(E('l5')+.10,F('l6',0)-.04),(E('l9')+.12,F('l10',0)-.04)]
# 1 en la rama: la mayor, curioso y cálido
pad(0,C[1]+.05,[('contrabass','A2',.36),('cellos','E3',.34),('violas','C#4',.32),('violins','A4',.22)],.05,.4);roll(0,['A3','C#4','E4','A4','C#5'],.05,.46);arp('violins_pizz',.45,C[1]-.05,['A4','C#5','E5','C#5','B4','C#5'],.22,.42,.3);mel('clarinet',.6,C[1],[('E4',1),('A4',1.2),('B4',.6),('C#5',1.2),('B4',1.6)],.42)
# 2 la mesa de los impuestos: fa sostenido menor, pesado
pad(C[1],C[2]+.05,[('contrabass','F#2',.42),('cellos','C#3',.38),('violas','A3',.32)],.08,.3);arp('cellos_pizz',C[1]+.03,C[2]-.05,['F#2','C#3','A2','C#3'],.30,.55,.4);mel('bassoon',C[1]+.12,C[2],[('F#3',1),('G#3',.6),('A3',1),('C#4',1),('B3',.7),('A3',.7),('G#3',1.5)],.46)
# 3 no alcanza a ver: saltitos
pad(C[2],C[3]+.05,[('cellos','D3',.30),('violas','F#4',.26)],.1,.3);arp('violins_pizz',C[2]+.02,C[3]-.05,['D4','A4','F#4','D5','A4','F#4'],.17,.46,.25);mel('flute',C[2]+.1,C[3],[('A4',.6),('D5',.6),('A4',.6),('F#5',1),('E5',.8),('D5',.8),('B4',1.4)],.40)
# 4 corre y sube: escala que trepa
tk=C[3]+(C[4]-C[3])*.44
for j,t in enumerate(np.arange(C[3]+.02,tk,.13)):n(t,'violins_spic',['E4','F#4','G#4','B4'][j%4],.12,.46)
ES=['E4','F#4','G#4','A4','B4','C#5','D#5','E5','F#5','G#5'];q=(C[4]-.25-tk)/len(ES)
for j,p in enumerate(ES):n(tk+j*q,'harp',p,.9,.40+.015*j);n(tk+j*q,'violins_pizz',p,.3,.40)
pad(C[3],C[4]+.05,[('contrabass','E2',.40),('cellos','B2',.36),('violas','G#3',.32)],.05,.3)
# 5 se detuvo: todo se queda quieto
t5=F('l5',.45);pad(C[4],E('l5')+.10,[('cellos','F#2',.34),('violas','C#4',.32),('violins','A4',.26)],.25,.12);mel('oboe',C[4]+.1,E('l5')+.05,[('C#5',1),('B4',.8),('A4',1.6)],.34);n(t5,'celesta','E6',1.4,.24)
# 6 «Zaqueo, baja»: clímax
t6=F('l6',0);tb=F('l6',.42);n(t6,'timpani','D2',2.6,.60);pad(t6,C[6]+.05,[('contrabass','D2',.50),('cellos','A2',.48),('cellos','D3',.44),('violas','F#4',.44),('violins','A4',.40),('horn','D4',.46)],.08,.35);roll(t6,['D3','F#3','A3','D4','F#4','A4'],.045,.54);pad(tb,C[6]+.05,[('violins','D5',.46),('horn','F#4',.42)],.06,.4);mel('violins',tb+.05,C[6]+.05,[('F#5',1),('E5',.6),('A5',1.8)],.46)
# 7 baja feliz; murmullo debajo
pad(C[6],C[7]+.05,[('contrabass','A2',.38),('cellos','E3',.34),('violas','C#4',.32),('violins','A4',.24)],.08,.3);arp('violins_pizz',C[6]+.02,C[7]-.05,['A4','E5','C#5','E5'],.17,.44,.25);mel('flute',C[6]+.05,C[7],[('C#5',.7),('E5',.7),('A5',1.2),('G#5',.6),('F#5',.6),('E5',1.4)],.42)
# 8 la mitad para los pobres
pad(C[7],C[8]+.05,[('cellos','F#2',.36),('cellos','C#3',.32),('violas','A3',.32),('violins','E4',.24)],.2,.35);mel('horn',C[7]+.15,C[8],[('A3',1),('C#4',.8),('E4',1.2),('D4',.7),('C#4',1.4)],.40);arp('harp',C[7]+.1,C[8]-.05,['F#3','C#4','A4','C#4'],.27,.30)
# 9 cuatro columnas: cuatro acordes que suben
a9=F('l9',.18);b9=F('l9',.98);q=(b9-a9)/4
for j,(bs,ch) in enumerate([('D2',['A3','D4','F#4']),('E2',['B3','E4','G#4']),('F#2',['C#4','F#4','A4']),('A2',['E4','A4','C#5'])]):
    t=a9+j*q;n(t,'contrabass',bs,q*1.05,.46+.03*j,attack=.04,release=.2);n(t,'cellos',bs.replace('2','3'),q*1.05,.42+.03*j,attack=.04,release=.2)
    for p in ch:n(t,'violas' if j<2 else 'violins',p,q*1.05 if j<3 else E('l9')+.12-t,.34+.04*j,attack=.04,release=.15);n(t,'harp',p,1.6,.42+.03*j)
pad(C[8],a9+.05,[('cellos','A2',.34),('violas','E4',.30)],.1,.2)
# 10 la salvación llegó a esta casa
t10=F('l10',0);pad(t10,C[10]+.05,[('contrabass','D2',.46),('cellos','A2',.44),('violas','F#4',.42),('violins','A4',.38),('violins','D5',.36),('horn','D4',.40)],.25,.45);n(t10+.1,'timpani','D2',2.4,.42);roll(t10+.05,['D3','A3','D4','F#4','A4','D5'],.06,.48);mel('violins',t10+.25,C[10],[('F#5',1),('A5',1.3),('G5',.7),('F#5',1),('E5',1.6)],.42)
# 11 la rama espera
pad(C[10],DUR+.2,[('cellos','E3',.32),('violas','G#3',.30),('violins','D5',.18)],.2,.5);arp('violins_pizz',C[10]+.1,DUR-.25,['E4','B4','G#4','B4'],.22,.36,.3);mel('clarinet',C[10]+.2,DUR,[('B4',1),('D5',.7),('C#5',.7),('B4',1.6)],.36)
DYN=[(0,1.05),(C[1],1),(C[2],1),(C[3],.95),(C[4],1.05),(C[4]+.1,.8),(E('l5'),.7),(t6-.03,1),(t6,1.30),(tb,1.40),(C[6],1.05),(C[7],.95),(C[7]+.2,.8),(C[8],.9),(b9,1.20),(t10,1.05),(C[10],1.05),(C[10]+.2,.85),(DUR-.2,1),(DUR+.01,.8)]
murm=bp(noise(DUR+1),200,1000)[:N]*(.5+.5*np.sin(2*np.pi*tt*2.3)*np.sin(2*np.pi*tt*3.7+1));bed(murm+1e-6,[(0,.6),(C[1],.7),(C[2],1),(C[3],.8),(t5-.1,.7),(t5+.3,.12),(t6,.05),(C[6],.1),(C[6]+.3,1.3),(C[7]-.05,1.3),(C[7]+.05,.05),(C[9],.05),(C[10]-.05,.2),(C[10]+.1,.5),(DUR+.01,.6)],-31);bed(wind(),[(0,.7),(C[1],.4),(C[7]-.05,.4),(C[7]+.05,.05),(C[9],.1),(C[10],.5),(DUR+.01,.7)],-39)
def coin(t,g,p=.2,f=3100.):
    q=.22;x=t_(q);fxa((np.sin(2*np.pi*f*x)+.6*np.sin(2*np.pi*f*1.51*x)+.35*np.sin(2*np.pi*f*2.13*x))*np.exp(-x/.045),t,g,p)
for t in np.arange(C[1]+.1,C[2]-.1,.31):coin(t+rng.random()*.1,-31-rng.random()*5,.25,2700+900*rng.random())
for j in range(26):coin(a9+(b9-a9)*j/26,-27-rng.random()*3,-.3+.6*j/26,2500+45*j)
for t in np.arange(C[7]+.6,C[8]-.1,.42):coin(t,-33,.3,2600+700*rng.random())
foot(C[3]+.02,tk,.17,-23);steps(C[3]+.02,tk,.14,-31);fxa(creak(1.0),tk+.05,-27,.3);fxa(creak(1.0),C[4]-.35,-29,.1);foot(C[4],t5,.42,-27);foot(C[6],C[7],.34,-26);steps(C[6],C[6]+(C[7]-C[6])*.55,.18,-32)
for j,t in enumerate(np.arange(C[2]+.15,C[3]-.2,1.0134/2)):q=.16;fxa(bp(noise(q),150,900)*env_exp(q,.04),t,-27,.15*(1 if j%2 else -1))
hoj=bp(noise(DUR+1),1800,6500)[:N]*(.5+.5*np.sin(2*np.pi*tt*.8)*np.sin(2*np.pi*tt*2.1));bed(hoj+1e-6,[(0,.8),(C[1]-.02,.8),(C[1]+.05,0),(tk,0),(tk+.2,1.4),(C[4],.8),(C[6]-.05,.7),(C[6]+.1,.1),(C[7],0),(C[10]-.02,0),(C[10]+.05,.8),(DUR+.01,.8)],-41);fire(C[7],C[9],-38)
shimmer(t6,C[6]+.2,-32,60);shimmer(t10,C[10],-34,44);shimmer(0,C[1],-41,14)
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
