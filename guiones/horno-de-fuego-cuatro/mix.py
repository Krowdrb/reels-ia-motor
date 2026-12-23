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
# ---------- música y efectos: el horno ----------
C=[0,E('l1')+.2,E('l2')+.2,E('l3')+.25,E('l4')+.3,E('l5')+.3,E('l6')+.45,E('l7')+.28,E('l8')+.35,E('l9')+.3,DUR];d=lambda i,k:C[i]+(C[i+1]-C[i])*k
T0=F('l3',.42);t4=F('l7',.42)
SIL=[(E('l3')+.12,F('l4',0)-.02),(E('l6')+.10,F('l7',0)-.03)]
# 1 el horno: la menor, amenaza y misterio
pad(0,C[1]+.1,[('contrabass','A1',.46),('cellos','E3',.40),('violas','C4',.34)],.05,.4);n(0,'timpani','A2',2.0,.62);arp('cellos',.35,C[1]-.1,['A2','E3','A3','E3'],.24,.38,.3);mel('horn',.6,C[1]-.1,[('A3',1),('C4',1),('E4',1.4),('D4',.8),('E4',1.6)],.42);mel('celesta',F('l1',.82),C[1]+.2,[('E6',1),('A6',1.4)],.34)
# 2 la estatua: enorme y pomposa
pad(C[1],C[2]+.05,[('contrabass','D2',.50),('cellos','A2',.46),('violas','F#3',.42),('violins','D5',.36),('horn','A3',.42)],.08,.3);mel('horn',C[1]+.05,C[2],[('D4',1),('A3',.7),('D4',.7),('F#4',1),('A4',1.8)],.50);n(C[1]+.02,'timpani','D2',1.6,.60);n(d(1,.5),'timpani','A2',1.2,.5)
# 3 la música que todos obedecen
for j,t in enumerate(np.arange(C[2]+.02,T0+.9,.235)):n(t,'horn',['D4','D4','F#4','A4','F#4','D4','E4','A3'][j%8],.20,.48,-.1,attack=.03,release=.10);n(t,'harp',['D3','A3','D4','F#4'][j%4],.6,.40,.2)
for t in np.arange(C[2]+.02,E('l3'),.47):n(t,'timpani','D2',.6,.44)
pad(C[2],E('l3')+.1,[('contrabass','D2',.38),('cellos','A2',.36),('violas','F#3',.32)],.08,.15)
# 4 menos tres: una sola nota
pad(F('l4',.0),C[4]+.05,[('violins','A4',.22),('violas','D4',.24)],.5,.4);roll(F('l4',.55),['D3','A3','D4','E4','A4'],.09,.40)
# 5 y si no: firme y sereno
pad(C[4],C[5]+.05,[('contrabass','D2',.34),('cellos','A2',.34),('violas','F3',.30)],.3,.4);mel('clarinet',C[4]+.2,F('l5',.52),[('A4',1),('D5',1.2),('C5',.8),('A4',1.4)],.34);tY=F('l5',.55);roll(tY,['D3','A3','D4','F#4','A4'],.05,.44);pad(tY,C[5]+.05,[('cellos','D3',.38),('violas','A3',.34),('violins','F#4',.30),('horn','D4',.34)],.15,.4)
# 6 siete veces más: siete golpes que suben
h0=F('l6',.04);hd=L['l6']['dur']*.50/7
for j in range(7):n(h0+j*hd,'timpani',['A1','A1','B1','C2','D2','E2','F2'][j],.8,.42+.05*j);n(h0+j*hd,'cellos',['A2','B2','C3','D3','E3','F3','G#3'][j],hd*1.05,.38+.03*j,attack=.03,release=.12);n(h0+j*hd,'violins',['A4','B4','C5','D5','E5','F5','G#5'][j],hd*1.05,.24+.04*j,attack=.04,release=.12)
tE=h0+7*hd;pad(tE,E('l6')+.12,[('contrabass','E2',.50),('cellos','B2',.46),('violas','G#3',.42),('violins','E5',.36),('horn','E4',.40)],.05,.2)
# 7 el rey se levanta: asombro
pad(F('l7',0),t4,[('cellos','A2',.30),('violas','E3',.28),('violins','C5',.18)],.2,.2)
for t in np.arange(F('l7',.02),t4,.13):n(t,'violas','E4',.11,.26,attack=.01,release=.05)
n(t4,'timpani','A2',2.6,.72);pad(t4,C[7]+.1,[('contrabass','A2',.50),('cellos','E3',.46),('cellos','A3',.42),('violas','C#4',.42),('violins','E5',.40),('violins','A5',.36),('horn','E4',.42)],.06,.5);roll(t4-.03,['A2','E3','A3','C#4','E4','A4','C#5','E5','A5'],.045,.54);mel('violins',t4+.3,C[7]+.1,[('A4',1),('C#5',1),('E5',1.6)],.38)
# 8 ninguno se quemaba: luz suspendida
pad(C[7],C[8]+.1,[('contrabass','D2',.44),('cellos','A2',.42),('violas','F#3',.40),('violins','D5',.38),('violins','A5',.32)],.2,.5);arp('celesta',C[7]+.1,C[8],['A5','D6','F#6','E6','D6','A5'],.25,.32,.8);mel('violins',C[7]+.2,C[8]+.1,[('F#5',1),('A5',1.2),('B5',.8),('A5',1.6)],.40)
# 9 salen: amanecer
pad(C[8],C[9]+.05,[('contrabass','G2',.40),('cellos','D3',.40),('violas','B3',.38),('violins','G4',.32),('horn','D4',.34)],.12,.5);arp('harp',C[8]+.05,C[9]-.05,['G3','D4','G4','B4','D5','B4'],.19,.40);mel('flute',C[8]+.2,C[9],[('D5',1),('G5',1.3),('A5',.8),('B5',1.6)],.36)
# 10 vuelve al horno
pad(C[9],DUR+.2,[('contrabass','A1',.36),('cellos','E3',.32),('violas','C4',.28)],.25,.5);arp('cellos',C[9]+.2,DUR-.2,['A2','E3','A3','E3'],.24,.26,.3);mel('horn',C[9]+.3,DUR,[('E4',1),('D4',1),('E4',1.8)],.30)
DYN=[(0,1.05),(C[1],1),(C[1]+.1,1.15),(C[2],1.1),(E('l3'),1.05),(F('l4',0),.8),(C[4],.8),(tY,.9),(C[5],.9),(h0,.9),(tE,1.3),(E('l6'),1.2),(F('l7',0),.8),(t4-.05,.9),(t4,1.38),(C[7],1.2),(C[8],1.05),(C[9],.95),(C[9]+.2,.85),(DUR-.3,.95),(DUR+.01,.65)]
br=lp(noise(DUR+1),240)[:N]*(.8+.2*np.sin(2*np.pi*tt*.7));HO=[(0,1),(C[1]-.02,1),(C[1]+.06,0),(C[5]-.05,0),(C[5]+.1,.55),(tE,1.7),(E('l6')+.2,1.4),(C[7],1.1),(C[7]+.1,.75),(C[8],.7),(d(8,.6),.3),(C[9]-.02,.3),(C[9]+.1,1),(DUR+.01,1)]
bed(br,HO,-29);bed(bp(noise(DUR+1),500,3200)[:N]*(.6+.4*np.sin(2*np.pi*tt*2.3)*np.sin(2*np.pi*tt*3.9)),HO,-41);fire(0,C[1],-28);fire(C[5],C[9],-27);fire(C[9],DUR,-28)
bed(wind(),[(0,0),(C[1],0),(C[1]+.1,.7),(C[4],1),(C[5],.6),(C[5]+.05,0),(DUR+.01,0)],-40)
for j in range(6):   # la multitud se arrodilla por filas
    q=.32;fxa(bp(noise(q),150,1100)*np.sin(np.pi*t_(q)/q)**.8,T0+j*L['l3']['dur']*.10+.12,-20,-.4+.16*j)
q=1.0;fxa(lp(noise(q),700)*np.sin(np.pi*t_(q)/q)**1.2,tE-.75,-17);foot(F('l6',.58),E('l6')+.2,.30,-24)
foot(F('l7',.08),F('l7',.24),.16,-24,.3);fxa(thump(1.0,60),F('l7',.10),-20,.3)
foot(C[8]+.05,d(8,.72),.30,-26);foot(C[8]+.12,d(8,.72),.32,-28,.2);steps(d(8,.58),d(8,.9),.15,-31)
shimmer(F('l1',.8),C[1],-34,20);shimmer(t4,C[8],-32,80);shimmer(C[8],C[9],-37,30)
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
