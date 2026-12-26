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
# ---------- música y efectos: Moisés ----------
C=[0,E('l1')+.2,E('l2')+.2,E('l3')+.25,E('l4')+.25,E('l5')+.45,E('l6')+.35,E('l7')+.3,E('l8')+.3,E('l9')+.25,DUR]
SIL=[(E('l5')+.12,F('l6',0)-.04),(E('l8')+.10,F('l9',0)-.04)]
# 1 el Nebo: sol mayor, amplio, con pregunta
pad(0,C[1]+.05,[('contrabass','G2',.42),('cellos','D3',.38),('violas','B3',.34),('violins','G4',.26),('horn','D4',.30)],.05,.45);roll(0,['G3','B3','D4','G4','B4'],.055,.48);mel('horn',.5,C[1],[('D4',1),('G4',1.4),('A4',.7),('B4',1.2),('A4',1.6)],.42);arp('harp',.6,C[1]-.05,['G3','D4','B4','D4'],.27,.28)
# 2 la casa del faraón: solemne, modo frigio, con pulso
pad(C[1],C[2]+.05,[('contrabass','E2',.44),('cellos','B2',.40),('violas','G#3',.34),('violins','E4',.24)],.08,.35);mel('oboe',C[1]+.15,C[2],[('E4',1),('F4',.6),('G#4',1),('A4',.7),('G#4',.7),('F4',.7),('E4',1.5)],.42)
for j,t in enumerate(np.arange(C[1]+.02,C[2]-.1,.48)):n(t,'timpani','E2' if j%2==0 else 'B2',.7,.44);n(t+.24,'harp',['E4','B4','G#4','B4'][j%4],.8,.32)
# 3 la huida: re menor, corriendo
for j,t in enumerate(np.arange(C[2]+.02,C[3]-.05,.16)):n(t,'cellos',['D3','D3','F3','D3','E3','D3','A2','D3'][j%8],.14,.46,attack=.01,release=.06)
pad(C[2],C[3]+.05,[('contrabass','D2',.46),('violas','F3',.34),('violins_trem','A4',.24)],.05,.3);mel('horn',C[2]+.2,C[3],[('D4',1),('F4',.8),('E4',.8),('D4',1.6)],.40);n(C[2],'timpani','D2',1.4,.6)
# 4 el pastor: fa mayor, flauta sola
pad(C[3],C[4]+.05,[('cellos','F2',.30),('violas','C4',.26),('violins','A4',.16)],.35,.45);arp('harp',C[3]+.05,C[4]-.05,['F3','C4','A4','C4','G4','C4'],.26,.30);mel('flute',C[3]+.1,C[4],[('A4',1),('C5',1),('D5',.6),('C5',.8),('A4',.8),('G4',.8),('A4',1.6)],.42)
# 5 la zarza: misterio que crece
tZ=F('l5',.30);pad(C[4],E('l5')+.12,[('contrabass','D2',.34),('cellos','A2',.34),('violas','E4',.30)],.3,.12);pad(tZ,E('l5')+.12,[('violins_trem','F#4',.30),('violins','A4',.26)],.5,.12);arp('celesta',tZ,E('l5')+.05,['A4','E5','F#5','A5'],.17,.30,1.0)
# 6 su nombre: clímax en re mayor
t6=F('l6',0);tM=F('l6',.58);pad(t6,C[6]+.05,[('contrabass','D2',.46),('cellos','A2',.44),('cellos','D3',.42),('violas','F#4',.40),('violins','A4',.36)],.25,.35);n(tM,'timpani','D2',3,.70);roll(tM-.02,['D3','F#3','A3','D4','F#4','A4','D5'],.04,.56);pad(tM,C[6]+.1,[('violins','D5',.46),('horn','D4',.50),('horn','A3',.42)],.05,.5);mel('violins',tM+.1,C[6]+.05,[('F#5',1),('A5',1.8)],.46)
# 7 ochenta años: todo se abre, en calma
pad(C[6],C[7]+.05,[('contrabass','B1',.36),('cellos','F#3',.34),('violas','D4',.32),('violins','F#4',.24)],.15,.35);mel('flute',C[6]+.1,C[7],[('F#5',1),('E5',.7),('D5',1.6)],.36)
# 8 todo un pueblo: marcha luminosa
pad(C[7],E('l8')+.12,[('contrabass','G2',.50),('cellos','D3',.46),('violas','B3',.42),('violins','G4',.38),('horn','G3',.42)],.08,.12);mel('horn',C[7]+.05,E('l8')+.1,[('G4',1),('B4',.8),('D5',1.4),('C5',.7),('B4',.8),('A4',1),('B4',1.6)],.50)
for j,t in enumerate(np.arange(C[7]+.02,E('l8')-.05,.26)):n(t,'cellos',['G2','D3','G3','D3'][j%4],.2,.44,attack=.01,release=.08);n(t,'violins_pizz',['G4','B4','D5','B4'][j%4],.25,.36)
for t in np.arange(C[7]+.02,E('l8'),.52):n(t,'timpani','G2',.6,.42)
# 9 no era tarde
t9=F('l9',0);pad(t9,C[9]+.05,[('contrabass','E2',.40),('cellos','B2',.38),('violas','G4',.36),('violins','B4',.34),('horn','E4',.34)],.25,.45);roll(t9+.05,['E3','B3','E4','G4','B4','E5'],.06,.46);mel('violins',t9+.2,C[9],[('G5',1),('F#5',.7),('E5',1.6)],.40)
# 10 el Nebo otra vez
pad(C[9],DUR+.2,[('contrabass','D2',.36),('cellos','A2',.34),('violas','F#4',.30),('violins','C5',.18)],.2,.5);arp('harp',C[9]+.1,DUR-.15,['D3','A3','F#4','A3'],.27,.30);mel('horn',C[9]+.2,DUR,[('A4',1),('C5',.8),('B4',.7),('A4',1.6)],.36)
DYN=[(0,1.08),(C[1],1),(C[2]-.05,1),(C[2]+.05,1.15),(C[3],.9),(C[3]+.2,.75),(C[4],.75),(tZ,.8),(E('l5'),1.05),(t6,.85),(tM-.04,1),(tM,1.42),(C[6],1.2),(C[6]+.4,.8),(C[7],1.05),(E('l8'),1.25),(t9,1.0),(C[9],1.0),(C[9]+.2,.85),(DUR-.2,1),(DUR+.01,.8)]
bed(wind(),[(0,.8),(C[1]-.02,.8),(C[1]+.05,.1),(C[2]-.02,.1),(C[2]+.05,1.4),(C[3],1.0),(C[3]+.1,.5),(C[4],.5),(E('l5'),.7),(t6,.3),(C[7],.4),(C[7]+.1,.8),(DUR+.01,.8)],-36);cric(C[4],E('l5'),-44);cric(C[6],C[7],-44)
agu=bp(noise(DUR+1),300,1800)[:N]*(.6+.4*np.sin(2*np.pi*tt*.6));bed(agu,[(0,0),(C[1]-.02,0),(C[1]+.05,1),(C[2]-.05,1),(C[2]+.05,0),(DUR+.01,0)],-40)
fu=lp(noise(DUR+1),500)[:N]*(.7+.3*np.sin(2*np.pi*tt*7+np.sin(tt*3)));bed(fu,[(0,0),(C[4]-.02,0),(C[4]+.1,.8),(E('l5'),1),(tM-.05,.9),(tM+.1,1.5),(C[6]+.2,.8),(C[7]-.05,.5),(C[7]+.05,0),(DUR+.01,0)],-32);fire(C[4],C[7],-31);fire(C[1],C[2],-38)
foot(C[1],C[1]+(C[2]-C[1])*.66,.42,-27);foot(C[2]+.03,C[3],.21,-22);steps(C[2]+.03,C[3],.15,-31);foot(C[3],C[4],.55,-28);steps(C[3],C[4],.24,-34);foot(C[4],C[4]+(C[5]-C[4])*.7,.5,-27)
baa(C[3]+.5,-26,.35,430);baa(C[3]+1.7,-30,-.4,520);baa(C[4]-.8,-32,.2,390)
for v in(0,.08,.17):foot(C[7]+v,C[8],.36,-24-4*v,(-.3,.2,.4)[int(v*12)%3])
q=2.6;fxa(lp(noise(q),150)*np.exp(-t_(q)/.9),tM,-14);shimmer(tM,C[6]+.3,-31,70);shimmer(tZ,E('l5'),-38,24);shimmer(t9,C[9],-34,36);shimmer(0,C[1],-40,16)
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
