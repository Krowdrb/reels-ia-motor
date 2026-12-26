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
# ---------- música y efectos: el Bautismo ----------
C=[0,E('l1')+.2,E('l2')+.2,E('l3')+.25,E('l4')+.25,E('l5')+.25,E('l6')+.25,E('l7')+.62,E('l8')+.3,E('l9')+.3,E('l10')+.4,DUR]
SIL=[(E('l3')+.10,F('l4',0)-.04),(E('l7')+.30,F('l8',0)-.02)]
# 1 el río: re mayor, sereno, con la pregunta en el aire
pad(0,C[1]+.05,[('contrabass','D2',.38),('cellos','A2',.36),('violas','F#3',.32),('violins','D4',.24)],.05,.45);roll(0,['D3','A3','D4','F#4','A4'],.055,.46);arp('harp',.55,C[1]-.05,['D3','A3','F#4','A3','E4','A3'],.25,.28);mel('flute',.7,C[1],[('A4',1),('D5',1.4),('E5',.7),('F#5',1.2),('E5',1.8)],.40)
# 2 la gente llega: paso alegre
pad(C[1],C[2]+.05,[('contrabass','G2',.38),('cellos','D3',.34),('violas','B3',.30)],.1,.35);arp('violins_pizz',C[1]+.03,C[2]-.05,['G4','B4','D5','B4'],.20,.44,.3);mel('clarinet',C[1]+.1,C[2],[('D4',1),('G4',1),('A4',.7),('B4',1.2),('A4',.7),('G4',1.4)],.40)
# 3 Juan: voz en el desierto
pad(C[2],E('l3')+.12,[('contrabass','B1',.40),('cellos','F#2',.38),('violas','D4',.32),('horn','F#3',.32)],.1,.12);mel('horn',C[2]+.15,E('l3')+.05,[('F#3',1),('B3',1),('C#4',.6),('D4',1.6),('C#4',1.2)],.44)
# 4 llega Jesús
t4=F('l4',0);pad(t4,C[4]+.05,[('cellos','G2',.32),('violas','D4',.32),('violins','B4',.28)],.35,.4);roll(t4,['G3','B3','D4','G4','B4'],.07,.40);mel('oboe',t4+.25,C[4],[('D5',1),('E5',.7),('F#5',1),('G5',1.6)],.36)
# 5 Juan se resiste; 6 la respuesta
pad(C[4],C[5]+.05,[('contrabass','E2',.36),('cellos','B2',.34),('violas','G3',.32),('violins','E4',.20)],.15,.35);mel('clarinet',C[4]+.2,C[5],[('B4',1),('A4',.7),('G4',1),('F#4',1.4)],.36)
pad(C[5],C[6]+.05,[('cellos','A2',.34),('violas','E4',.32),('violins','C#5',.24)],.25,.4);mel('flute',C[5]+.15,C[6],[('E5',1),('F#5',.8),('A5',1.4),('G5',.7),('E5',1.4)],.36);arp('harp',C[5]+.1,C[6],['A3','E4','A4','E4'],.30,.26)
# 7 el agua: todo baja
pad(C[6],E('l7')+.32,[('contrabass','A1',.40),('cellos','E2',.36),('violas','A3',.28)],.2,.15);n(F('l7',.5),'timpani','A1',2.0,.36)
# 8 el cielo se abre: clímax
t8=F('l8',.36);pad(F('l8',0),t8+.1,[('violins_trem','A4',.30),('violas','E4',.32),('cellos','A2',.34)],.25,.2)
n(t8,'timpani','D2',3.2,.80);pad(t8,C[8]+.05,[('contrabass','D2',.58),('cellos','A2',.52),('cellos','D3',.48),('violas','F#4',.46),('violins','A4',.44),('violins','D5',.46),('horn','D4',.52),('horn','A3',.42)],.06,.4);roll(t8-.02,['D2','A2','D3','F#3','A3','D4','F#4','A4','D5'],.035,.58);mel('violins',t8+.25,C[8],[('F#5',1),('A5',1.8)],.48)
# 9 la paloma: flauta que desciende
pad(C[8],C[9]+.05,[('contrabass','G2',.42),('cellos','D3',.42),('violas','B3',.40),('violins','G4',.36)],.15,.4);mel('flute',C[8]+.05,C[9],[('D6',.8),('B5',.8),('A5',.7),('G5',.8),('F#5',.7),('D5',1.6)],.42);arp('celesta',C[8]+.05,C[9]-.05,['D6','B5','G5','D5'],.17,.26,1.0)
# 10 la voz
tv=F('l10',.38);pad(C[9],tv,[('cellos','E3',.36),('violas','A3',.34),('violins','C#5',.28)],.2,.25);n(tv,'timpani','D2',2.6,.62);pad(tv,C[10]+.1,[('contrabass','D2',.54),('cellos','A2',.50),('violas','F#4',.46),('violins','D5',.46),('horn','F#4',.46),('horn','D4',.44)],.10,.55);roll(tv,['D3','F#3','A3','D4','F#4','A4','D5'],.05,.52);mel('violins',tv+.2,C[10]+.05,[('A5',1),('F#5',.7),('D5',1.6)],.44)
# 11 la orilla otra vez
pad(C[10],DUR+.2,[('cellos','A2',.34),('violas','E4',.30),('violins','C#5',.20)],.25,.5);arp('harp',C[10]+.1,DUR-.15,['A3','E4','A4','E4'],.26,.30);mel('flute',C[10]+.25,DUR,[('E5',1),('F#5',.8),('A5',1.8)],.34)
DYN=[(0,1.05),(C[1],1),(C[2],1),(E('l3'),1.05),(t4,.85),(C[4],.85),(C[5],.85),(C[6],.85),(E('l7'),.75),(F('l8',0),.7),(t8-.04,1),(t8,1.42),(C[8],1.15),(C[8]+.3,.9),(C[9],.9),(tv-.04,.95),(tv,1.32),(C[10],1.05),(C[10]+.2,.8),(DUR-.2,.95),(DUR+.01,.75)]
agu=bp(noise(DUR+1),350,2600)[:N]*(.62+.38*np.sin(2*np.pi*tt*.9)*np.sin(2*np.pi*tt*1.7+1));bed(agu,[(0,1),(C[2],.9),(C[2]+.1,.5),(C[3],.8),(C[6],1),(E('l7'),1.2),(t8,.6),(C[10],.8),(DUR+.01,1)],-35);bed(wind(),[(0,.2),(C[4],.3),(C[4]+.2,.9),(E('l7'),.9),(t8,.4),(DUR+.01,.2)],-38)
murm=bp(noise(DUR+1),200,1000)[:N]*(.5+.5*np.sin(2*np.pi*tt*2.3)*np.sin(2*np.pi*tt*3.7+1));bed(murm+1e-6,[(0,.2),(C[1],.2),(C[1]+.1,1),(C[2],1),(C[2]+.3,.3),(C[3],.2),(C[3]+.1,.1),(DUR+.01,.05)],-33)
def splash(t,g,p=.15):
    q=.55;x=t_(q);fxa(bp(noise(q),500,5200)*(np.exp(-x/.11)*(1-np.exp(-x/.006))),t,g,p);fxa(np.sin(2*np.pi*np.cumsum(260+420*np.exp(-x/.05))/SR)*np.exp(-x/.07),t+.02,g-6,p)
splash(.35,-26);splash(F('l2',.64),-20,.1);splash(F('l2',.64)+.75,-23,.1);splash(F('l7',.62),-21);splash(F('l8',.03),-16);splash(F('l8',.20),-21)
x=t_(1.6);fxa(bp(noise(1.6),900,6000)*np.exp(-x/.5)*(rng.random(len(x))<.25),F('l8',.10),-28,.15)
foot(C[3]+.05,C[3]+(C[4]-C[3])*.75,.45,-27,.2);steps(C[3],C[3]+(C[4]-C[3])*.6,.18,-34)
q=2.8;fxa(lp(noise(q),150)*np.exp(-t_(q)/1.0),t8,-13);fxa(lp(noise(2.4),130)*np.exp(-t_(2.4)/.9),tv,-16)
for t in np.arange(C[8]+.05,C[9],.385):q=.20;fxa(bp(noise(q),250,1800)*np.sin(np.pi*t_(q)/q)**2,t,-25,.2)
shimmer(t8,C[8]+.3,-31,70);shimmer(C[8],C[9],-36,26);shimmer(tv,C[10],-32,54);shimmer(0,C[1],-40,16)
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
